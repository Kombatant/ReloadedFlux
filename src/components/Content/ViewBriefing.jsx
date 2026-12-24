import { Button } from "@arco-design/web-react"
import { useStore } from "@nanostores/react"

import DoubleCheck from "@/components/icons/DoubleCheck"
import FeedIcon from "@/components/ui/FeedIcon"
import useClassicKeyHandlers from "@/hooks/useClassicKeyHandlers"
import useContentContext from "@/hooks/useContentContext"
import { polyglotState } from "@/hooks/useLanguage"
import useMarkListRead, { OLDER_THAN_ACTIONS } from "@/hooks/useMarkListRead"
import { contentState, filteredEntriesState } from "@/store/contentState"
import {
  categoriesState,
  dataState,
  feedsGroupedByIdState,
  filteredFeedsState,
} from "@/store/dataState"
import { hotkeysState } from "@/store/hotkeysState"
import { settingsState, updateSettings } from "@/store/settingsState"
import summarizeEntries from "@/utils/briefing"
import confirmAction from "@/utils/confirm"
import { generateRelativeTime, get24HoursAgoTimestamp } from "@/utils/date"
import formatHotkey from "@/utils/hotkey-label"

import "./ViewBriefing.css"

const MAX_FEED_ROWS = 6
const MARK_OLDER_ACTION = OLDER_THAN_ACTIONS.find(({ key }) => key === "older-3-days")

/** 160 -> "2 hr 40 min", in the app's language. */
const formatMinutes = (totalMinutes, language) => {
  const format = (value, unit) =>
    new Intl.NumberFormat(language, { style: "unit", unit, unitDisplay: "short" }).format(value)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  return [
    hours > 0 && format(hours, "hour"),
    (minutes > 0 || hours === 0) && format(minutes, "minute"),
  ]
    .filter(Boolean)
    .join(" ")
}

const useBriefing = (info) => {
  const { loadMoreVisible } = useStore(contentState)
  const entries = useStore(filteredEntriesState)
  const { unreadTodayCount } = useStore(dataState)
  const { orderBy, orderDirection } = useStore(settingsState)
  const allFeeds = useStore(filteredFeedsState)
  const feedsGroupedById = useStore(feedsGroupedByIdState)

  const summary = summarizeEntries({
    dateField: orderBy === "published_at" ? "published_at" : "created_at",
    entries,
    isComplete: !loadMoreVisible,
    isNewestFirst: orderDirection === "desc",
    since: get24HoursAgoTimestamp() * 1000,
  })

  // Feed counts come from the server's counters where they match the view.
  // Today only counts part of each feed, so there they come from its entries.
  let feeds = []
  switch (info.from) {
    case "all": {
      feeds = allFeeds
      break
    }
    case "category": {
      feeds = feedsGroupedById[Number(info.id)] ?? []
      break
    }
    case "feed": {
      feeds = allFeeds.filter((feed) => feed.id === Number(info.id))
      break
    }
    case "today": {
      feeds = allFeeds.map((feed) => ({
        ...feed,
        unreadCount: summary.unreadByFeed?.get(feed.id) ?? 0,
      }))
      break
    }
  }

  const unreadFeeds = feeds
    .filter((feed) => feed.unreadCount > 0)
    .toSorted((a, b) => b.unreadCount - a.unreadCount)

  return {
    ...summary,
    // The sidebar's Today count covers every feed, however much is loaded.
    newCount: info.from === "all" ? unreadTodayCount : summary.newCount,
    unreadFeeds,
    unreadTotal:
      info.from === "today"
        ? unreadTodayCount
        : unreadFeeds.reduce((total, feed) => total + feed.unreadCount, 0),
  }
}

const useViewTitle = (info) => {
  const { polyglot } = useStore(polyglotState)
  const categories = useStore(categoriesState)
  const feeds = useStore(filteredFeedsState)

  const sources = { category: categories, feed: feeds }[info.from]
  return sources
    ? sources.find((source) => source.id === Number(info.id))?.title
    : polyglot.t(`sidebar.${info.from}`)
}

/**
 * Classic's reading pane while no article is open: what is waiting in the
 * current view and the ways into it. Reads only what the app already loaded.
 */
const ViewBriefing = ({ classicVirtualizerRef, info, markAllAsRead }) => {
  const { total } = useStore(contentState)
  const entries = useStore(filteredEntriesState)
  const hotkeys = useStore(hotkeysState)
  const { polyglot } = useStore(polyglotState)
  const { aiProvider, language, orderDirection, showDetailedRelativeTime } = useStore(settingsState)
  const { openSource } = useContentContext()
  const { navigateToNextArticle, showHotkeysSettings } = useClassicKeyHandlers({
    classicVirtualizerRef,
  })
  const { markOlderThanRead } = useMarkListRead({ info, markAllAsRead })
  const title = useViewTitle(info)
  const { newCount, oldestEntry, readingMinutes, unreadFeeds, unreadTotal } = useBriefing(info)

  // Starred and History are not about unread, so they get no unread figures.
  const isReadingList = !["starred", "history"].includes(info.from)
  const hasUnread = isReadingList && unreadTotal > 0

  let heading = polyglot.t("briefing.articles", total)
  if (isReadingList) {
    heading = hasUnread
      ? polyglot.t("briefing.unread_articles", unreadTotal)
      : polyglot.t("article_list.stream_end_caught_up")
  }

  const stats = hasUnread
    ? [
        { label: polyglot.t("briefing.new_articles"), value: newCount },
        {
          label: polyglot.t("briefing.estimated_reading"),
          value: readingMinutes ? formatMinutes(readingMinutes, language) : null,
        },
        {
          label: polyglot.t("briefing.feeds_with_unread", unreadFeeds.length),
          value: info.from === "feed" || unreadFeeds.length === 0 ? null : unreadFeeds.length,
        },
      ].filter(({ value }) => value !== null)
    : []

  const isNewestFirst = orderDirection === "desc"
  const canMarkOlder =
    hasUnread &&
    info.from !== "today" &&
    (!oldestEntry || Date.parse(oldestEntry.published_at) / 1000 < MARK_OLDER_ACTION.getCutoff())

  const confirmMarkOlder = () =>
    confirmAction({
      title: polyglot.t(MARK_OLDER_ACTION.confirmKey),
      onOk: () => markOlderThanRead(MARK_OLDER_ACTION),
    })

  const startHotkey = formatHotkey(hotkeys.navigateToNextArticle)
  const shortcuts = [
    { keys: hotkeys.navigateToNextArticle, label: polyglot.t("article_card.next_tooltip") },
    { keys: hotkeys.navigateToPreviousArticle, label: polyglot.t("article_card.previous_tooltip") },
    { keys: hotkeys.toggleReadStatus, label: polyglot.t("article_card.mark_as_read_tooltip") },
    { keys: hotkeys.toggleStarStatus, label: polyglot.t("article_card.star_tooltip") },
    { keys: hotkeys.openLinkExternally, label: polyglot.t("article_card.open_original_label") },
    aiProvider === "none"
      ? null
      : { keys: hotkeys.summarizeContent, label: polyglot.t("article_card.summarize_label") },
  ].filter((shortcut) => shortcut && formatHotkey(shortcut.keys))

  return (
    <div className="view-briefing">
      <div className="view-briefing-kicker">{title}</div>
      <h2 className="view-briefing-heading">{heading}</h2>
      {hasUnread && oldestEntry ? (
        <p className="view-briefing-summary">
          {polyglot.t("briefing.oldest_unread", {
            feed: oldestEntry.feed.title,
            time: generateRelativeTime(oldestEntry.published_at, showDetailedRelativeTime),
          })}
        </p>
      ) : null}

      {stats.length > 0 ? (
        <dl className="view-briefing-stats">
          {stats.map(({ label, value }) => (
            <div key={label} className="view-briefing-stat">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {hasUnread && unreadFeeds.length > 1 ? (
        <div className="view-briefing-feeds">
          {unreadFeeds.slice(0, MAX_FEED_ROWS).map((feed) => (
            <button
              key={feed.id}
              className="view-briefing-feed"
              type="button"
              onClick={() => openSource(`/feed/${feed.id}`)}
            >
              <FeedIcon className="view-briefing-feed-icon" feed={feed} />
              <span className="view-briefing-feed-title">{feed.title}</span>
              <span aria-hidden="true" className="view-briefing-feed-track">
                <span
                  style={{ width: `${(feed.unreadCount / unreadFeeds[0].unreadCount) * 100}%` }}
                />
              </span>
              <span className="view-briefing-feed-count">{feed.unreadCount}</span>
            </button>
          ))}
        </div>
      ) : null}

      {entries.length > 0 ? (
        <div className="view-briefing-actions">
          <Button type="primary" onClick={navigateToNextArticle}>
            {polyglot.t("briefing.start_reading")}
            {startHotkey ? (
              <kbd aria-hidden="true" className="view-briefing-key">
                {startHotkey}
              </kbd>
            ) : null}
          </Button>
          <Button
            onClick={() => updateSettings({ orderDirection: isNewestFirst ? "asc" : "desc" })}
          >
            {polyglot.t(
              isNewestFirst
                ? "article_list.sort_direction_asc"
                : "article_list.sort_direction_desc",
            )}
          </Button>
          {canMarkOlder ? (
            <Button icon={<DoubleCheck />} onClick={confirmMarkOlder}>
              {polyglot.t("briefing.mark_older_read")}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="view-briefing-shortcuts">
        {shortcuts.map(({ keys, label }) => (
          <span key={label}>
            <kbd className="view-briefing-key">{formatHotkey(keys)}</kbd> {label}
          </span>
        ))}
        <button className="app-inline-action" type="button" onClick={showHotkeysSettings}>
          <kbd className="view-briefing-key">{formatHotkey(hotkeys.showHotkeysSettings)}</kbd>{" "}
          {polyglot.t("settings.hotkeys")}
        </button>
      </div>
    </div>
  )
}

export default ViewBriefing
