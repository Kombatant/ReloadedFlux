import { useEffect } from "react"

import { settingsState } from "@/store/settingsState"

const TEXT_SETTINGS = ["articleWidth", "fontFamily", "fontSize", "titleAlignment"]

const TEXT_BLOCKS = "h1, h2, h3, h4, h5, h6, p, li, pre, blockquote, figure, table"

// Layout settles over a few frames (the Stream virtualizer re-measures its
// cards); stop once the text has stayed put this long, or at the cap.
const STABLE_FRAMES = 12
const MAX_FRAMES = 90

// An aligned card rests just below the top of the list.
const TOP_GAP_PX = 40

const getPointY = ({ element, fraction }) => {
  const { height, top } = element.getBoundingClientRect()
  return top + height * fraction
}

// The point being read, as a position within a block so that it survives the
// block itself growing or shrinking.
const findReadingPoint = (scrollElement, articleSelector) => {
  const listTop = scrollElement.getBoundingClientRect().top
  const readingLine = listTop + TOP_GAP_PX
  const article = [...scrollElement.querySelectorAll(articleSelector)].findLast(
    (element) => element.getBoundingClientRect().top <= readingLine,
  )
  if (!article) {
    return null
  }

  if (article.getBoundingClientRect().top >= listTop) {
    return { element: article, fraction: 0 }
  }

  const element =
    [...article.querySelectorAll(TEXT_BLOCKS)].find(
      (block) => block.getBoundingClientRect().bottom > readingLine,
    ) ?? article
  const { height, top } = element.getBoundingClientRect()
  return { element, fraction: height > 0 ? Math.max(0, (readingLine - top) / height) : 0 }
}

/**
 * Text settings resize everything above the text being read, which would push it
 * out of view. Holds that text where it was while the layout settles.
 */
const useTextSettingsAnchor = (scrollElementRef, articleSelector) => {
  useEffect(() => {
    let anchor = null
    let frame = 0
    let frameCount = 0
    let stableCount = 0

    const stop = () => {
      cancelAnimationFrame(frame)
      anchor = null
    }

    const hold = () => {
      const scrollElement = scrollElementRef.current
      if (!scrollElement || !anchor?.element.isConnected) {
        stop()
        return
      }

      const shift = getPointY(anchor) - anchor.y
      if (Math.abs(shift) >= 1) {
        scrollElement.scrollBy({ behavior: "instant", top: shift })
        stableCount = 0
      } else {
        stableCount += 1
      }

      frameCount += 1
      if (stableCount >= STABLE_FRAMES || frameCount >= MAX_FRAMES) {
        stop()
        return
      }
      frame = requestAnimationFrame(hold)
    }

    // Store listeners run before React renders the change, so positions read
    // here are still the ones the reader sees. During a drag, the first one
    // stays in force until the layout has settled.
    const unlisten = settingsState.listen((settings, previous) => {
      if (TEXT_SETTINGS.every((name) => settings[name] === previous[name])) {
        return
      }

      const scrollElement = scrollElementRef.current
      if (!anchor && scrollElement) {
        const point = findReadingPoint(scrollElement, articleSelector)
        anchor = point && { ...point, y: getPointY(point) }
      }
      if (!anchor) {
        return
      }

      frameCount = 0
      stableCount = 0
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(hold)
    })

    // The reader scrolling takes over.
    const stopOnScroll = ({ target }) => {
      if (scrollElementRef.current?.contains(target)) {
        stop()
      }
    }
    document.addEventListener("wheel", stopOnScroll, { passive: true })
    document.addEventListener("touchmove", stopOnScroll, { passive: true })

    return () => {
      stop()
      unlisten()
      document.removeEventListener("wheel", stopOnScroll)
      document.removeEventListener("touchmove", stopOnScroll)
    }
  }, [articleSelector, scrollElementRef])
}

export default useTextSettingsAnchor
