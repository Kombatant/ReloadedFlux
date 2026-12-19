import { Button } from "@arco-design/web-react"
import { IconClose, IconSearch } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"

import EmptyState from "@/components/ui/EmptyState"
import { polyglotState } from "@/hooks/useLanguage"
import { clearFilters, contentState } from "@/store/contentState"
import { formatShortDay } from "@/utils/date"

/**
 * The empty list under an active search or date filter: names what was looked
 * for and offers the way out, instead of the "all caught up" / blank list a
 * filtered-out list used to show. `isEnd`: the same, as Stream's footer after
 * the last result ("End of results" rather than "You're all caught up").
 */
const SearchEmptyState = ({ isEnd = false }) => {
  const { filterDate, filterString } = useStore(contentState)
  const { polyglot } = useStore(polyglotState)

  let title = polyglot.t("search.no_results_date_title", { date: formatShortDay(filterDate) })
  if (isEnd) {
    title = polyglot.t("search.end_of_results")
  } else if (filterString) {
    title = polyglot.t("search.no_results_title", { query: filterString })
  }

  return (
    <EmptyState
      icon={<IconSearch />}
      title={title}
      actions={
        <Button icon={<IconClose />} type="primary" onClick={clearFilters}>
          {polyglot.t(
            filterString && filterDate
              ? "search.clear_all"
              : filterString
                ? "search.clear_search"
                : "search.clear_date_filter",
          )}
        </Button>
      }
      description={
        isEnd
          ? null
          : polyglot.t(
              filterString ? "search.no_results_description" : "search.no_results_date_description",
            )
      }
    />
  )
}

export default SearchEmptyState
