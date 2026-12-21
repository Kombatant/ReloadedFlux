import { useStore } from "@nanostores/react"
import { useCallback, useEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router"

import { getEntriesAfter, getFeedIcon, getLatestEntryId } from "@/apis"
import useAppData from "@/hooks/useAppData"
import { polyglotState } from "@/hooks/useLanguage"
import { authState } from "@/store/authState"
import { contentState, setActiveContent } from "@/store/contentState"
import { feedIconsState } from "@/store/feedIconsState"
import { notificationCursorState, notificationFeedIdsState } from "@/store/feedNotificationsState"
import { settingsState } from "@/store/settingsState"
import isValidAuth from "@/utils/auth"
import {
  areLargeImagesSupported,
  areNotificationsSupported,
  hasNotificationPermission,
  showBrowserNotification,
} from "@/utils/browser-notifications"
import { buildFeedNotification, groupEntriesByFeed } from "@/utils/feed-notifications"
import { parseCoverImage } from "@/utils/images"

const LOCK_NAME = "reloadedflux:feed-notifications"
const APP_ICON_URL = `${import.meta.env.BASE_URL}logo192.png`

const abortableSleep = (ms, signal) =>
  new Promise((resolve) => {
    if (signal.aborted) {
      resolve()
      return
    }

    const finish = () => {
      clearTimeout(timer)
      signal.removeEventListener("abort", finish)
      resolve()
    }
    const timer = setTimeout(finish, ms)
    signal.addEventListener("abort", finish)
  })

const getIconUrl = async (feed) => {
  const { external_icon_id: externalIconId, icon_id: iconId } = feed.icon ?? {}
  const loadedUrl = feedIconsState.get()[iconId]?.url
  if (loadedUrl) {
    return loadedUrl
  }
  if (externalIconId) {
    return `${authState.get().server}/feed/icon/${externalIconId}`
  }
  if (!iconId) {
    return APP_ICON_URL
  }

  try {
    const { data } = await getFeedIcon(iconId)
    return `data:${data}`
  } catch {
    return APP_ICON_URL
  }
}

const notifyAboutEntries = async (entries, onClick) => {
  const { polyglot } = polyglotState.get()

  for (const { feed, entries: feedEntries } of groupEntriesByFeed(
    entries,
    notificationFeedIdsState.get(),
  )) {
    const notification = buildFeedNotification(
      { feed, entries: feedEntries.map((entry) => parseCoverImage(entry)) },
      {
        icon: await getIconUrl(feed),
        supportsImage: areLargeImagesSupported(),
        t: (key, options) => polyglot.t(key, options),
      },
    )
    await showBrowserNotification(notification, onClick)
  }
}

// Continue from a recent check (page reload, another tab closing). An older one
// means the app was closed: start over instead of announcing the whole backlog.
const getRecentCursor = (server, intervalMs) => {
  const cursor = notificationCursorState.get()
  const isRecent = cursor?.server === server && Date.now() - cursor.checkedAt < 2 * intervalMs
  return isRecent ? cursor.entryId : null
}

const runChecks = async ({ intervalMs, onClick, server, signal }) => {
  let lastEntryId = getRecentCursor(server, intervalMs)

  while (!signal.aborted) {
    try {
      if (hasNotificationPermission()) {
        const isFirstCheck = lastEntryId === null
        const entries = isFirstCheck ? [] : await getEntriesAfter(lastEntryId)
        const newestId = isFirstCheck ? await getLatestEntryId() : entries.at(-1)?.id
        if (signal.aborted) {
          return
        }

        // Saved before notifying, so a failure there is not repeated every check
        lastEntryId = newestId ?? lastEntryId
        notificationCursorState.set({ server, entryId: lastEntryId, checkedAt: Date.now() })
        await notifyAboutEntries(entries, onClick)
      } else {
        lastEntryId = null
      }
    } catch (error) {
      console.error("Failed to check for new entries:", error)
    }

    await abortableSleep(intervalMs, signal)
  }
}

/**
 * Checks Miniflux for new entries while the app is open and shows a browser
 * notification for each feed that has them turned on.
 */
const useFeedNotifications = () => {
  const auth = useStore(authState)
  const { notificationCheckMinutes } = useStore(settingsState)
  const hasNotificationFeeds = useStore(notificationFeedIdsState).length > 0
  const { fetchFeedRelatedData } = useAppData()

  const navigate = useNavigate()
  const { key: locationKey } = useLocation()
  const openedTargetRef = useRef(null)

  const openTarget = useCallback(
    ({ entryId, feedId, path }) => {
      const { infoFrom, infoId } = contentState.get()
      const isCurrentFeed = infoFrom === "feed" && Number(infoId) === feedId
      openedTargetRef.current = { entryId, feedId, isCurrentFeed }
      navigate(path, { state: { fromNotification: true } })
    },
    [navigate],
  )

  // Runs once the navigation has been rendered. Opening another feed loads its
  // list anyway, but the one already on screen has to be told to reload: its
  // list predates the entries the notification is about.
  useEffect(() => {
    const target = openedTargetRef.current
    if (!target) {
      return
    }

    openedTargetRef.current = null
    if (target.isCurrentFeed) {
      setActiveContent(null)
      globalThis.dispatchEvent(
        new CustomEvent("reloadedflux:refresh", {
          detail: { from: "feed", id: target.feedId, entryId: target.entryId },
        }),
      )
    } else {
      fetchFeedRelatedData()
    }
  }, [locationKey, fetchFeedRelatedData])

  useEffect(() => {
    const handleMessage = ({ data }) => {
      if (data?.type === "reloadedflux:notification-click") {
        openTarget(data.target)
      }
    }

    navigator.serviceWorker?.addEventListener("message", handleMessage)
    return () => navigator.serviceWorker?.removeEventListener("message", handleMessage)
  }, [openTarget])

  const { server } = auth
  const isActive = hasNotificationFeeds && !!isValidAuth(auth) && areNotificationsSupported()
  const intervalMs = notificationCheckMinutes * 60_000

  useEffect(() => {
    if (!isActive) {
      return
    }

    const controller = new AbortController()
    const { signal } = controller

    // The lock keeps several open tabs from announcing the same entries. The
    // others wait for it and take over when the tab holding it closes.
    navigator.locks
      .request(LOCK_NAME, { signal }, () =>
        runChecks({ intervalMs, onClick: openTarget, server, signal }),
      )
      .catch((error) => {
        if (!signal.aborted) {
          console.error("Feed notifications stopped:", error)
        }
      })

    return () => controller.abort()
  }, [intervalMs, isActive, openTarget, server])
}

export default useFeedNotifications
