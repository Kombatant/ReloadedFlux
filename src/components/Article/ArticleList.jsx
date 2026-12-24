import { Divider } from "@arco-design/web-react"
import { useStore } from "@nanostores/react"
import { throttle } from "lodash-es"
import { forwardRef, useEffect, useMemo } from "react"
import { useInView } from "react-intersection-observer"
import SimpleBar from "simplebar-react"
import { Virtualizer } from "virtua"

import FadeTransition from "@/components/ui/FadeTransition"
import LoadMore from "@/components/ui/LoadMore"
import Ripple from "@/components/ui/Ripple"
import useLoadMore from "@/hooks/useLoadMore"
import { contentState, filteredEntriesState, hasActiveFiltersState } from "@/store/contentState"
import { isListAtEndState } from "@/store/upNextState"

import ArticleCard from "./ArticleCard"
import CaughtUpCard from "./CaughtUpCard"
import LoadingCards from "./LoadingCards"
import SearchEmptyState from "./SearchEmptyState"

import "./ArticleList.css"

const LoadMoreComponent = ({ getEntries }) => {
  const { isArticleListReady, loadMoreVisible } = useStore(contentState)
  const { loadingMore, handleLoadMore } = useLoadMore()
  const { ref: loadMoreRef, inView } = useInView()

  useEffect(() => {
    if (loadMoreVisible && inView && isArticleListReady && !loadingMore) {
      void handleLoadMore(getEntries)
    }
  }, [loadMoreVisible, inView, isArticleListReady, loadingMore, handleLoadMore, getEntries])

  return (
    isArticleListReady &&
    loadMoreVisible && (
      <LoadMore ref={loadMoreRef} loading={loadingMore} onLoad={() => handleLoadMore(getEntries)} />
    )
  )
}

const ArticleList = forwardRef(
  ({ getEntries, handleEntryClick, info, cardsRef, virtualizerRef }, ref) => {
    const { isArticleListReady, loadMoreVisible } = useStore(contentState)
    const filteredEntries = useStore(filteredEntriesState)
    const hasActiveFilters = useStore(hasActiveFiltersState)
    const isListAtEnd = useStore(isListAtEndState)

    const { loadingMore, handleLoadMore } = useLoadMore()
    const canLoadMore = loadMoreVisible && isArticleListReady && !loadingMore

    const checkAndLoadMore = useMemo(
      () =>
        throttle((element) => {
          if (!canLoadMore) {
            return
          }

          const threshold = element.scrollHeight * 0.8
          const scrolledDistance = element.scrollTop + element.clientHeight
          if (scrolledDistance >= threshold) {
            handleLoadMore(getEntries)
          }
        }, 200),
      [canLoadMore, handleLoadMore, getEntries],
    )

    return (
      <SimpleBar ref={ref} className="entry-list" scrollableNodeProps={{ ref: cardsRef }}>
        <LoadingCards />
        {isArticleListReady && (
          <FadeTransition y={20}>
            <Virtualizer
              ref={virtualizerRef}
              overscan={10}
              scrollRef={cardsRef}
              onScroll={() => {
                const element = cardsRef.current
                if (element) {
                  checkAndLoadMore(element)
                }
              }}
            >
              {filteredEntries.map((entry, index) => (
                <div key={entry.id}>
                  <ArticleCard entry={entry} handleEntryClick={handleEntryClick}>
                    <Ripple color="var(--color-text-4)" duration={1000} />
                  </ArticleCard>
                  {index < filteredEntries.length - 1 && (
                    <Divider
                      style={{
                        margin: "8px 0",
                        borderBottom: "1px solid var(--color-border-2)",
                      }}
                    />
                  )}
                </div>
              ))}
            </Virtualizer>
          </FadeTransition>
        )}
        {isArticleListReady && hasActiveFilters && filteredEntries.length === 0 ? (
          <div className="entry-list-empty">
            <SearchEmptyState />
          </div>
        ) : null}
        <LoadMoreComponent getEntries={getEntries} />
        {isListAtEnd ? <CaughtUpCard compact info={info} /> : null}
      </SimpleBar>
    )
  },
)
ArticleList.displayName = "ArticleList"

export default ArticleList
