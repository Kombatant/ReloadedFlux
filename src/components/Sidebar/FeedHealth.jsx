import { Dropdown } from "@arco-design/web-react"
import { IconDelete, IconEdit, IconRefresh } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import { useEffect, useRef, useState } from "react"

import WarningTriangle from "@/components/icons/WarningTriangle"
import CustomTooltip from "@/components/ui/CustomTooltip"
import IconButton from "@/components/ui/IconButton"
import { polyglotState } from "@/hooks/useLanguage"
import useModalToggle from "@/hooks/useModalToggle"
import { failingFeedsState } from "@/store/dataState"
import { generateRelativeTime } from "@/utils/date"

import "./FeedHealth.css"

// Miniflux reports a feed it has never checked with the zero date.
const hasBeenChecked = (feed) => new Date(feed.checked_at).getFullYear() > 1970

/** How many of a category's feeds are failing, so it shows while collapsed. */
export const CategoryFeedErrors = ({ count }) => {
  const { polyglot } = useStore(polyglotState)
  const label = polyglot.t("feed_health.failing", { smart_count: count })

  return (
    <CustomTooltip mini content={label}>
      <span aria-label={label} className="category-feed-errors" role="img">
        <WarningTriangle />
        {count}
      </span>
    </CustomTooltip>
  )
}

const FailingFeed = ({ feed, isBusy, isRetrying, onDelete, onEdit, onRetry }) => {
  const { polyglot } = useStore(polyglotState)
  const details = [
    polyglot.t("feed_health.failed_checks", { smart_count: feed.parsing_error_count }),
  ]
  if (hasBeenChecked(feed)) {
    details.push(
      polyglot.t("feed_health.last_checked", { time: generateRelativeTime(feed.checked_at) }),
    )
  }

  return (
    <li className="feed-health-item">
      <div className="feed-health-item-text">
        <div className="feed-health-item-title">
          {feed.title} <span>· {feed.category.title}</span>
        </div>
        {feed.parsing_error_message && (
          <div className="feed-health-item-message">{feed.parsing_error_message}</div>
        )}
        <div className="feed-health-item-details">{details.join(" · ")}</div>
      </div>
      <div className="feed-health-item-actions">
        <IconButton
          disabled={isBusy}
          icon={<IconRefresh />}
          label={polyglot.t("feed_health.retry")}
          loading={isRetrying}
          size="sm"
          onClick={() => onRetry(feed)}
        />
        <IconButton
          icon={<IconEdit />}
          label={polyglot.t("sidebar.context_menu.edit_feed")}
          size="sm"
          onClick={() => onEdit(feed)}
        />
        <IconButton
          danger
          icon={<IconDelete />}
          label={polyglot.t("sidebar.context_menu.delete_feed")}
          size="sm"
          onClick={() => onDelete(feed)}
        />
      </div>
    </li>
  )
}

const FeedHealthPanel = ({ children, label, onClose }) => {
  const panelRef = useRef(null)

  // The panel is a portal at the end of the page, out of Tab's reach otherwise.
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true })
  }, [])

  const handleKeyDown = (event) => {
    event.stopPropagation()
    if (event.key === "Escape") {
      onClose()
    }
  }

  return (
    <div
      ref={panelRef}
      aria-label={label}
      className="feed-health-panel"
      role="dialog"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}

/**
 * "Needs attention" at the end of the feed list: which feeds stopped updating,
 * why, and what to do about it. Absent while every feed is fine.
 */
const FeedHealth = ({ onDeleteFeed, onEditFeed, onRefreshFeed, onRefreshFeeds }) => {
  const { polyglot } = useStore(polyglotState)
  const failingFeeds = useStore(failingFeedsState)
  const { setSettingsModalVisible, setSettingsTabsActiveTab } = useModalToggle()

  const triggerRef = useRef(null)
  const [visible, setVisible] = useState(false)
  // A feed id, "all", or null.
  const [retrying, setRetrying] = useState(null)

  if (failingFeeds.length === 0) {
    // Otherwise the next failure would bring the panel back by itself.
    if (visible) {
      setVisible(false)
    }
    return null
  }

  const title = polyglot.t("feed_health.title")

  const retry = async (target, refresh) => {
    setRetrying(target)
    try {
      await refresh()
    } finally {
      setRetrying(null)
    }
  }

  // Dialogs open over the page, not over an open panel.
  const closeAnd = (action) => (feed) => {
    setVisible(false)
    action(feed)
  }

  const openSubscriptions = () => {
    setVisible(false)
    setSettingsTabsActiveTab("subscriptions")
    setSettingsModalVisible(true)
  }

  const panel = (
    <FeedHealthPanel
      label={title}
      onClose={() => {
        setVisible(false)
        triggerRef.current?.focus()
      }}
    >
      <div className="feed-health-header">
        <strong>{polyglot.t("feed_health.failing", { smart_count: failingFeeds.length })}</strong>
        <div>{polyglot.t("feed_health.hint")}</div>
      </div>
      <ul className="feed-health-list">
        {failingFeeds.map((feed) => (
          <FailingFeed
            key={feed.id}
            feed={feed}
            isBusy={retrying !== null}
            isRetrying={retrying === feed.id}
            onDelete={closeAnd(onDeleteFeed)}
            onEdit={closeAnd(onEditFeed)}
            onRetry={() => retry(feed.id, () => onRefreshFeed(feed))}
          />
        ))}
      </ul>
      <div className="feed-health-footer">
        <button
          className="app-inline-action"
          disabled={retrying !== null}
          type="button"
          onClick={() => retry("all", () => onRefreshFeeds(failingFeeds))}
        >
          {polyglot.t("feed_health.retry_all")}
        </button>
        <button className="app-inline-action" type="button" onClick={openSubscriptions}>
          {polyglot.t("feed_health.open_subscriptions")}
        </button>
      </div>
    </FeedHealthPanel>
  )

  return (
    <Dropdown
      droplist={panel}
      // On phones the sidebar is a drawer, which would clip the wider panel.
      getPopupContainer={() => document.body}
      popupVisible={visible}
      position="tl"
      trigger="click"
      onVisibleChange={setVisible}
    >
      <button
        ref={triggerRef}
        aria-expanded={visible}
        aria-haspopup="dialog"
        className="feed-health-row"
        type="button"
      >
        <WarningTriangle className="feed-health-row-icon" />
        <span className="feed-health-row-label">{title}</span>
        <span className="feed-health-row-count">{failingFeeds.length}</span>
      </button>
    </Dropdown>
  )
}

export default FeedHealth
