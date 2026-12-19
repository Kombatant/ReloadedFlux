import { filterByQuery, parseQuery } from "./kmp"

const escapeRegExp = (text) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)

/**
 * The regex source that marks a query's matches in a title: its include terms
 * and quoted phrases (never the -excluded ones), longest first so a phrase
 * wins over a word inside it. Empty when there is nothing to mark.
 */
export const buildHighlightSource = (query) => {
  if (!query?.trim()) {
    return ""
  }
  const { includeTerms } = parseQuery(query)
  return [...new Set(includeTerms.map((term) => term.trim()).filter(Boolean))]
    .toSorted((a, b) => b.length - a.length)
    .map((term) => escapeRegExp(term))
    .join("|")
}

export const includesIgnoreCase = (text, searchText) => {
  return text.toLowerCase().includes(searchText.toLowerCase())
}

export const filterEntries = (entries, filterType, filterString) => {
  if (!filterString || entries.length === 0) {
    return entries
  }
  return filterByQuery(entries, filterString, [filterType])
}
