import { persistentAtom } from "@nanostores/persistent"
import { computed } from "nanostores"

import { hasNotificationPermission } from "@/utils/browser-notifications"

import { authState } from "./authState"

const parseObject = (str) => {
  const value = JSON.parse(str)
  return value && typeof value === "object" && !Array.isArray(value) ? value : {}
}

// Miniflux has no per-feed field for this and the browser permission is local
// anyway, so the choice lives in this browser: { [server]: feedId[] }. Keyed by
// server because feed ids mean nothing on another one.
const feedIdsByServerState = persistentAtom(
  "feedNotifications",
  {},
  { encode: JSON.stringify, decode: parseObject },
)

export const notificationFeedIdsState = computed(
  [feedIdsByServerState, authState],
  (feedIdsByServer, { server }) => feedIdsByServer[server] ?? [],
)

const isFeedNotificationEnabled = (feedId) =>
  notificationFeedIdsState.get().includes(Number(feedId))

/** Whether notifications for the feed really show up, permission included. */
export const areFeedNotificationsOn = (feedId) =>
  isFeedNotificationEnabled(feedId) && hasNotificationPermission()

export const setFeedNotificationEnabled = (feedId, enabled) => {
  const id = Number(feedId)
  if (isFeedNotificationEnabled(id) === enabled) {
    return
  }

  const feedIds = notificationFeedIdsState.get()
  feedIdsByServerState.set({
    ...feedIdsByServerState.get(),
    [authState.get().server]: enabled
      ? [...feedIds, id]
      : feedIds.filter((feedId) => feedId !== id),
  })
}

// Newest entry already looked at: { server, entryId, checkedAt }. Persisted so a
// reload, or another tab taking over the checks, continues where they stopped.
export const notificationCursorState = persistentAtom("feedNotificationCursor", null, {
  encode: JSON.stringify,
  decode: JSON.parse,
})
