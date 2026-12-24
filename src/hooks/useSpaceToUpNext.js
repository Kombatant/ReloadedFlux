import { useEffect, useEffectEvent } from "react"

import useOpenUpNext from "@/hooks/useOpenUpNext"
import { contentState, filteredEntriesState } from "@/store/contentState"
import { isAnyPopupOpen } from "@/utils/popups"

const INTERACTIVE_SELECTOR =
  "a, button, input, textarea, select, video, audio, [contenteditable], [role='button'], [role='menuitem']"

const isScrolledToEnd = (element) =>
  element.scrollTop + element.clientHeight >= element.scrollHeight - 2

/**
 * Space pages through an article natively. Once the list's last article has
 * nothing left to scroll, the next press continues with the up-next source.
 * `getScrollElement` returns the element Space is scrolling.
 */
const useSpaceToUpNext = (getScrollElement) => {
  const openUpNext = useOpenUpNext()

  const handleKeyDown = useEffectEvent((event) => {
    const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
    if (event.key !== " " || hasModifier || event.repeat || event.defaultPrevented) {
      return
    }
    if (event.target.closest?.(INTERACTIVE_SELECTOR) || isAnyPopupOpen()) {
      return
    }

    const entries = filteredEntriesState.get()
    const { activeContent } = contentState.get()
    const isOnLastEntry = entries.length === 0 || entries.at(-1).id === activeContent?.id
    const scrollElement = getScrollElement()

    if (isOnLastEntry && scrollElement && isScrolledToEnd(scrollElement) && openUpNext()) {
      event.preventDefault()
    }
  })

  useEffect(() => {
    const listener = (event) => handleKeyDown(event)
    document.addEventListener("keydown", listener)
    return () => document.removeEventListener("keydown", listener)
  }, [])
}

export default useSpaceToUpNext
