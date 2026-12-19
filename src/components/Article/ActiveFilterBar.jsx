import { IconClose, IconFilter } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"

import { polyglotState } from "@/hooks/useLanguage"
import {
  clearFilters,
  contentState,
  filteredEntriesState,
  setFilterDate,
  setFilterString,
} from "@/store/contentState"
import { formatShortDay } from "@/utils/date"

import "./ActiveFilterBar.css"

const SEARCH_TYPE_KEYS = {
  author: "search.type_author",
  content: "search.type_content",
  title: "search.type_title",
}

const FilterChip = ({ label, value, onRemove }) => {
  const { polyglot } = useStore(polyglotState)

  return (
    <span className="active-filter-chip">
      <span className="active-filter-chip-label">{label}</span>
      <span className="active-filter-chip-value">{value}</span>
      <button
        aria-label={polyglot.t("search.remove_filter", { label })}
        className="active-filter-chip-remove"
        type="button"
        onClick={onRemove}
      >
        <IconClose />
      </button>
    </span>
  )
}

/**
 * The tinted strip under the toolbar while a search or date filter is on:
 * "3 results · [Title doomsday ✕] · [Date Dec 18 ✕] … Clear search". It's
 * the one place every active filter shows, so a filtered list never looks
 * like the whole list.
 */
const ActiveFilterBar = () => {
  const { filterDate, filterString, filterType, isArticleListReady, loadMoreVisible } =
    useStore(contentState)
  const filteredEntries = useStore(filteredEntriesState)
  const { polyglot } = useStore(polyglotState)

  if (!filterString && !filterDate) {
    return null
  }

  const resultCount = filteredEntries.length
  // More pages on the server: what's loaded is a floor, not the total.
  const countLabel = isArticleListReady
    ? loadMoreVisible
      ? polyglot.t("search.results_at_least", { count: resultCount })
      : polyglot.t("search.results", { smart_count: resultCount })
    : polyglot.t("search.searching")

  let clearLabel = polyglot.t("search.clear_date")
  if (filterString && filterDate) {
    clearLabel = polyglot.t("search.clear_all")
  } else if (filterString) {
    clearLabel = polyglot.t("search.clear_search")
  }

  return (
    <div className="active-filter-bar-wrap">
      <div aria-live="polite" className="active-filter-bar" role="status">
        <IconFilter aria-hidden="true" className="active-filter-bar-icon" />
        <span className="active-filter-bar-count">{countLabel}</span>
        <div className="active-filter-bar-chips">
          {filterString ? (
            <FilterChip
              label={polyglot.t(SEARCH_TYPE_KEYS[filterType] ?? SEARCH_TYPE_KEYS.title)}
              value={filterString}
              onRemove={() => setFilterString("")}
            />
          ) : null}
          {filterDate ? (
            <FilterChip
              label={polyglot.t("search.date")}
              value={formatShortDay(filterDate)}
              onRemove={() => setFilterDate(null)}
            />
          ) : null}
        </div>
        <button className="active-filter-bar-clear" type="button" onClick={clearFilters}>
          {clearLabel}
        </button>
      </div>
    </div>
  )
}

export default ActiveFilterBar
