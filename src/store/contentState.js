import { atom, computed, map } from "nanostores"

import removeDuplicateEntries from "@/utils/deduplicate"
import { extractHeadings } from "@/utils/dom"
import { buildHighlightSource, filterEntries } from "@/utils/filter"
import createSetter from "@/utils/nanostores"
import compareVersions from "@/utils/version"

import {
  dataState,
  feedsGroupedByIdState,
  hiddenFeedIdSetState,
  unreadTotalState,
} from "./dataState"
import { getSettings, settingsState } from "./settingsState"

const defaultValue = {
  activeContent: null, // 当前打开的文章
  entries: [], // 接口返回的所有文章
  filterDate: null, // 搜索日期
  filterString: "", // 搜索文本
  filterType: "title", // title | content | author
  infoFrom: getSettings("homePage"), // all | today | starred | history
  infoId: null, // feed 或 category 的 id
  isArticleListReady: false, // 文章列表是否加载完成
  isArticleLoading: false, // 文章是否正在加载
  loadMoreVisible: false, // 加载更多元素可见性
  total: 0, // 接口返回文章总数原始值，不受接口返回数据长度限制
}

export const contentState = map(defaultValue)

// Ids of entries with a content fetch in flight. Kept outside contentState so
// list resets don't drop it while a request is still running.
export const fetchingContentIdsState = atom(new Set())

export const setContentFetching = (entryId, isFetching) => {
  const ids = new Set(fetchingContentIdsState.get())
  if (isFetching) {
    ids.add(entryId)
  } else {
    ids.delete(entryId)
  }
  fetchingContentIdsState.set(ids)
}

// Ids of entries with an AI summary in flight, shared so a summary started by
// the hotkey shows the same spinner as one started from a button.
export const summarizingContentIdsState = atom(new Set())

export const setContentSummarizing = (entryId, isSummarizing) => {
  const ids = new Set(summarizingContentIdsState.get())
  if (isSummarizing) {
    ids.add(entryId)
  } else {
    ids.delete(entryId)
  }
  summarizingContentIdsState.set(ids)
}

export const articleHeadingsState = computed([contentState], (content) => {
  const { activeContent } = content
  if (!activeContent?.content) {
    return []
  }
  return extractHeadings(activeContent.content)
})

export const filteredEntriesState = computed(
  [contentState, dataState, hiddenFeedIdSetState, settingsState],
  (content, data, hiddenFeedIds, settings) => {
    const { entries, filterString, filterType, infoFrom } = content
    const filteredEntries = filterEntries(entries, filterType, filterString)

    const { version } = data
    const { showHiddenFeeds } = settings
    const isValidFilter = !["starred", "history"].includes(infoFrom)
    const isVisible = (entry) =>
      compareVersions(version, "2.2.0") >= 0 || showHiddenFeeds || !hiddenFeedIds.has(entry.feed.id)

    return isValidFilter ? filteredEntries.filter((entry) => isVisible(entry)) : filteredEntries
  },
)

// Regex source for marking search matches in card titles. A string, so the
// cards that subscribe only re-render when the query itself changes. Author
// searches match the byline, not the title, so they mark nothing.
export const titleHighlightSourceState = computed(contentState, ({ filterString, filterType }) =>
  filterType === "author" ? "" : buildHighlightSource(filterString),
)

export const hasActiveFiltersState = computed(
  contentState,
  ({ filterDate, filterString }) => !!filterString || !!filterDate,
)

export const dynamicCountState = computed(
  [contentState, dataState, unreadTotalState, settingsState, feedsGroupedByIdState],
  (content, data, unreadTotal, settings, feedsGroupedById) => {
    const { infoFrom, total } = content
    const { showStatus } = settings
    const { unreadStarredCount, unreadTodayCount, historyCount, starredCount, unreadInfo } = data

    if (infoFrom === "starred") {
      return showStatus === "unread" ? unreadStarredCount : starredCount
    }

    if (infoFrom === "history") {
      return historyCount
    }

    if (showStatus === "unread") {
      switch (infoFrom) {
        case "all": {
          return unreadTotal
        }
        case "today": {
          return unreadTodayCount
        }
        case "feed": {
          const id = content.infoId
          if (id) {
            return unreadInfo[id] || 0
          }
          return total
        }
        case "category": {
          const id = content.infoId
          if (id) {
            const feedsInCategory = feedsGroupedById[Number(id)] ?? []
            return feedsInCategory.reduce((acc, feed) => acc + (unreadInfo[feed.id] || 0), 0)
          }
          return total
        }
      }
    }

    return total
  },
)

export const activeEntryIndexState = computed(
  [contentState, filteredEntriesState],
  (content, filteredEntries) => {
    const { activeContent } = content
    if (!activeContent) {
      return -1
    }
    return filteredEntries.findIndex((entry) => entry.id === activeContent.id)
  },
)

export const prevContentState = computed(
  [activeEntryIndexState, filteredEntriesState],
  (activeEntryIndex, filteredEntries) => {
    return filteredEntries[activeEntryIndex - 1]
  },
)

export const nextContentState = computed(
  [activeEntryIndexState, filteredEntriesState],
  (activeEntryIndex, filteredEntries) => {
    return filteredEntries[activeEntryIndex + 1]
  },
)

export const setActiveContent = createSetter(contentState, "activeContent")
export const setEntries = createSetter(contentState, "entries")
export const setFilterDate = createSetter(contentState, "filterDate")
export const setFilterString = createSetter(contentState, "filterString")
export const setFilterType = createSetter(contentState, "filterType")
export const setInfoFrom = createSetter(contentState, "infoFrom")
export const setInfoId = createSetter(contentState, "infoId")
export const setIsArticleListReady = createSetter(contentState, "isArticleListReady")
export const setIsArticleLoading = createSetter(contentState, "isArticleLoading")
export const setLoadMoreVisible = createSetter(contentState, "loadMoreVisible")
export const setTotal = createSetter(contentState, "total")
export const resetContent = () => contentState.set(defaultValue)

/** Drop the search and the date filter together (filter bar, no-results state, Esc). */
export const clearFilters = () => {
  setFilterString("")
  setFilterDate(null)
}

// Entries setter function with deduplication capability.
// Returns the entries that were dropped as duplicates so the caller can mark
// them as read; doing that here would require importing the api and hook
// layers, which import this module in turn.
export const setEntriesWithDeduplication = (newEntries) => {
  const { infoFrom } = contentState.get()
  const { removeDuplicates } = settingsState.get()

  // Skip deduplication when disabled or for specific sources (starred/history)
  if (removeDuplicates === "none" || ["starred", "history"].includes(infoFrom)) {
    setEntries(newEntries)
    return []
  }

  // Apply deduplication based on selected strategy and update entries
  const { entries: deduplicatedEntries, duplicates } = removeDuplicateEntries(
    newEntries,
    removeDuplicates,
  )
  setEntries(deduplicatedEntries)
  return duplicates
}
