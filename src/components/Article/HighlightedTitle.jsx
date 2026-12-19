import { useStore } from "@nanostores/react"
import { memo, useMemo } from "react"

import { titleHighlightSourceState } from "@/store/contentState"

import "./HighlightedTitle.css"

/**
 * A card title with the active search's terms marked. Renders the plain text
 * when no search is active, so cards pay nothing outside a search.
 */
const HighlightedTitle = memo(({ text }) => {
  const source = useStore(titleHighlightSourceState)

  const parts = useMemo(() => {
    if (!source || !text) {
      return null
    }
    // The capture group keeps the matches in split()'s output at odd indexes.
    return text.split(new RegExp(`(${source})`, "i"))
  }, [source, text])

  if (!parts || parts.length === 1) {
    return text
  }

  return parts.map((part, index) =>
    // Parts are positional and never reorder, so the index is a stable key.
    index % 2 === 1 ? (
      <mark key={index} className="search-highlight">
        {part}
      </mark>
    ) : (
      part
    ),
  )
})
HighlightedTitle.displayName = "HighlightedTitle"

export default HighlightedTitle
