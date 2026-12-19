import { useStore } from "@nanostores/react"
import { useRef } from "react"

import { markDuplicatesAsRead } from "@/hooks/useEntryActions"
import {
  contentState,
  setEntriesWithDeduplication,
  setIsArticleListReady,
  setLoadMoreVisible,
  setTotal,
} from "@/store/contentState"
import {
  setHistoryCount,
  setStarredCount,
  setUnreadInfo,
  setUnreadStarredCount,
  setUnreadTodayCount,
} from "@/store/dataState"
import { settingsState } from "@/store/settingsState"
import { parseCoverImage } from "@/utils/images"
import { extractBasicSearchTerms } from "@/utils/kmp"

const handleResponses = (response) => {
  if (response?.total >= 0) {
    const articles = response.entries.map((entry) => parseCoverImage(entry))
    markDuplicatesAsRead(setEntriesWithDeduplication(articles))
    setTotal(response.total)
    setLoadMoreVisible(articles.length < response.total)
  }
}

const useArticleList = (info) => {
  const { filterDate, filterString } = useStore(contentState)
  const { showStatus } = useStore(settingsState)

  const isLoading = useRef(false)

  const fetchArticleList = async (getEntries) => {
    if (isLoading.current) {
      return
    }

    isLoading.current = true
    setIsArticleListReady(false)

    try {
      let response

      // Build filter params with search query
      // Extract basic search terms
      const filterParams = {}
      const basicSearchTerms = extractBasicSearchTerms(filterString)
      if (basicSearchTerms) {
        filterParams.search = basicSearchTerms
      }

      response = await getEntries(showStatus === "unread" ? "unread" : null, false, filterParams)

      // A filtered response's total is the match count, not the list's: only
      // unfiltered fetches may update the sidebar counts.
      if (!filterDate && !filterString) {
        switch (info.from) {
          case "feed": {
            if (showStatus === "unread") {
              setUnreadInfo((prev) => ({
                ...prev,
                [Number(info.id)]: response.total,
              }))
            }
            break
          }
          case "history": {
            setHistoryCount(response.total)
            break
          }
          case "starred": {
            if (showStatus === "unread") {
              setUnreadStarredCount(response.total)
            } else {
              setStarredCount(response.total)
            }
            break
          }
          case "today": {
            if (showStatus === "unread") {
              setUnreadTodayCount(response.total)
            }
            break
          }
        }
      }

      handleResponses(response)
    } catch (error) {
      console.error("Error fetching articles:", error)
    } finally {
      isLoading.current = false
      setIsArticleListReady(true)
    }
  }

  return { fetchArticleList }
}

export default useArticleList
