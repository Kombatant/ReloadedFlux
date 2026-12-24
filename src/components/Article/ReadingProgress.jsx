import { useEffect, useRef } from "react"

import "./ReadingProgress.css"

/**
 * A thin line showing how far the open article is scrolled. It writes the
 * transform straight to the element, so scrolling never re-renders React.
 * `entryId` restarts it for the next article.
 */
const ReadingProgress = ({ entryId, scrollElementRef }) => {
  const barRef = useRef(null)

  useEffect(() => {
    const scrollElement = scrollElementRef.current
    const bar = barRef.current
    if (!scrollElement || !bar) {
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const range = scrollElement.scrollHeight - scrollElement.clientHeight
      const progress = range > 1 ? Math.min(1, scrollElement.scrollTop / range) : 0
      bar.style.transform = `scaleX(${progress})`
    }
    const scheduleUpdate = () => {
      frame ||= requestAnimationFrame(update)
    }

    // Images that load late change the length without a scroll event.
    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(scrollElement)
    if (scrollElement.firstElementChild) {
      observer.observe(scrollElement.firstElementChild)
    }
    scrollElement.addEventListener("scroll", scheduleUpdate, { passive: true })
    scheduleUpdate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scrollElement.removeEventListener("scroll", scheduleUpdate)
    }
  }, [entryId, scrollElementRef])

  return (
    <div aria-hidden="true" className="reading-progress">
      <div ref={barRef} className="reading-progress-bar" />
    </div>
  )
}

export default ReadingProgress
