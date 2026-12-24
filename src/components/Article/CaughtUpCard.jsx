import { Button } from "@arco-design/web-react"
import {
  IconArrowRight,
  IconCheck,
  IconEye,
  IconFolder,
  IconRefresh,
} from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import { useMemo } from "react"

import EmptyState from "@/components/ui/EmptyState"
import FeedIcon from "@/components/ui/FeedIcon"
import useContentContext from "@/hooks/useContentContext"
import { polyglotState } from "@/hooks/useLanguage"
import useScreenWidth from "@/hooks/useScreenWidth"
import { contentState, filteredEntriesState } from "@/store/contentState"
import { categoriesState, feedsState } from "@/store/dataState"
import { hotkeysState } from "@/store/hotkeysState"
import { settingsState, updateSettings } from "@/store/settingsState"
import { upNextState } from "@/store/upNextState"
import formatHotkey from "@/utils/hotkey-label"

import "./CaughtUpCard.css"

const useSourceTitle = () => {
  const { infoFrom, infoId } = useStore(contentState)
  const feeds = useStore(feedsState)
  const categories = useStore(categoriesState)

  return useMemo(() => {
    const sources = { category: categories, feed: feeds }[infoFrom]
    return sources?.find((source) => source.id === Number(infoId))?.title ?? null
  }, [categories, feeds, infoFrom, infoId])
}

const UpNextRow = ({ hotkey, isPrimary, source }) => {
  const { polyglot } = useStore(polyglotState)
  const { openSource } = useContentContext()
  const unreadLabel = polyglot.t("article_list.up_next_unread", source.unreadCount)

  return (
    <button
      className={isPrimary ? "up-next-row is-primary" : "up-next-row"}
      type="button"
      onClick={() => openSource(source.path)}
    >
      {source.feed ? (
        <FeedIcon className="up-next-row-icon" feed={source.feed} />
      ) : (
        <IconFolder aria-hidden="true" className="up-next-row-icon" />
      )}
      <span className="up-next-row-text">
        <span className="up-next-row-title">
          {isPrimary
            ? polyglot.t("article_list.up_next_continue", { title: source.title })
            : source.title}
        </span>
        {isPrimary ? (
          <span className="up-next-row-detail">
            {[unreadLabel, source.feedTitles.join(", ")].filter(Boolean).join(" · ")}
          </span>
        ) : null}
      </span>
      {isPrimary ? null : (
        <span aria-label={unreadLabel} className="up-next-row-count">
          {source.unreadCount}
        </span>
      )}
      {hotkey ? (
        <kbd aria-hidden="true" className="up-next-row-hotkey">
          {hotkey}
        </kbd>
      ) : null}
    </button>
  )
}

/**
 * The end of a list, in both layouts: says whether everything here is read and
 * leads on to the next source with unread entries. The first suggestion is also
 * what the "next unread article" hotkey opens once the list has none left.
 *
 * `compact` is the Classic list column's version.
 */
const CaughtUpCard = ({ compact = false, info }) => {
  const { infoFrom } = useStore(contentState)
  const filteredEntries = useStore(filteredEntriesState)
  const { showStatus } = useStore(settingsState)
  const hotkeys = useStore(hotkeysState)
  const upNext = useStore(upNextState)
  const { polyglot } = useStore(polyglotState)
  const { isBelowMedium } = useScreenWidth()
  const { openSource } = useContentContext()
  const sourceTitle = useSourceTitle()

  // Reaching the end is not the same as reading everything: the list can be
  // scrolled past, and entries can be kept unread.
  const unreadLeft = filteredEntries.filter((entry) => entry.status === "unread").length
  const isReadingList = !["starred", "history"].includes(infoFrom)
  const isCaughtUp = isReadingList && unreadLeft === 0
  const canShowRead = showStatus === "unread" && ["feed", "category"].includes(infoFrom)
  const hasUpNext = upNext.length > 0

  let description = null
  if (isCaughtUp) {
    description = sourceTitle
      ? polyglot.t("article_list.stream_end_read_everything_in", { title: sourceTitle })
      : polyglot.t("article_list.stream_end_read_everything")
  } else if (isReadingList) {
    description = polyglot.t("article_list.end_unread_left", unreadLeft)
  }

  const refreshList = () =>
    globalThis.dispatchEvent(
      new CustomEvent("reloadedflux:refresh", { detail: { from: info.from, id: info.id } }),
    )

  // With somewhere to go next, that is the one primary action.
  const showReadType = hasUpNext ? "text" : "primary"
  const refreshType = hasUpNext ? "text" : canShowRead ? "secondary" : "primary"

  return (
    <EmptyState
      className={compact ? "caught-up-card caught-up-card--compact" : "caught-up-card"}
      description={description}
      icon={<IconCheck />}
      tone={isCaughtUp ? "success" : "neutral"}
      footer={
        <>
          {hasUpNext ? (
            <div className="up-next">
              {upNext.map((source, index) => (
                <UpNextRow
                  key={source.path}
                  isPrimary={index === 0}
                  source={source}
                  hotkey={
                    index === 0 && !isBelowMedium
                      ? formatHotkey(hotkeys.navigateToNextUnreadArticle)
                      : null
                  }
                />
              ))}
            </div>
          ) : null}
          <div className="app-empty-state-actions caught-up-card-actions">
            {canShowRead ? (
              <Button
                icon={<IconEye />}
                size={compact ? "small" : "default"}
                type={showReadType}
                onClick={() => updateSettings({ showStatus: "all" })}
              >
                {polyglot.t("article_list.stream_end_show_read")}
              </Button>
            ) : null}
            <Button
              icon={<IconRefresh />}
              size={compact ? "small" : "default"}
              type={refreshType}
              onClick={refreshList}
            >
              {polyglot.t("article_list.stream_end_refresh")}
            </Button>
          </div>
          {hasUpNext || infoFrom === "all" ? null : (
            <Button className="caught-up-card-link" type="text" onClick={() => openSource("/all")}>
              {polyglot.t("article_list.stream_end_see_all")}
              <IconArrowRight />
            </Button>
          )}
        </>
      }
      title={polyglot.t(
        isCaughtUp ? "article_list.stream_end_caught_up" : "article_list.stream_end_reached_end",
      )}
    />
  )
}

export default CaughtUpCard
