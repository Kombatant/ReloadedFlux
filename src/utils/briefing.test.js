/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import summarizeEntries from "./briefing.js"

const HOUR = 60 * 60 * 1000
const now = Date.parse("2026-12-24T12:00:00Z")
const since = now - 24 * HOUR
const entry = (hoursAgo, feedId, status = "unread") => ({
  feed: { id: feedId },
  published_at: new Date(now - hoursAgo * HOUR).toISOString(),
  reading_time: 5,
  status,
})
const summarize = (entries, options) =>
  summarizeEntries({
    dateField: "published_at",
    entries,
    isComplete: true,
    isNewestFirst: true,
    since,
    ...options,
  })

test("a fully loaded list yields every figure, counting unread only", () => {
  const entries = [entry(1, 1), entry(2, 2, "read"), entry(30, 1), entry(90, 2)]
  const summary = summarize(entries)
  assert.equal(summary.newCount, 1)
  assert.equal(summary.oldestEntry, entries[3])
  assert.equal(summary.readingMinutes, 15)
  assert.deepEqual(
    [...summary.unreadByFeed],
    [
      [1, 2],
      [2, 1],
    ],
  )
})

test("a partly loaded list only yields what its order guarantees", () => {
  const isComplete = false
  const recentOnly = summarize([entry(1, 1), entry(5, 1)], { isComplete })
  assert.equal(recentOnly.newCount, null)
  assert.equal(recentOnly.oldestEntry, null)
  assert.equal(recentOnly.readingMinutes, null)
  assert.equal(recentOnly.unreadByFeed, null)

  assert.equal(summarize([entry(1, 1), entry(30, 1)], { isComplete }).newCount, 1)

  const oldestFirst = [entry(90, 1), entry(30, 1)]
  const summary = summarize(oldestFirst, { isComplete, isNewestFirst: false })
  assert.equal(summary.newCount, null)
  assert.equal(summary.oldestEntry, oldestFirst[0])
})

test("an empty or fully read list has no oldest entry", () => {
  assert.equal(summarize([]).oldestEntry, null)
  assert.equal(summarize([]).newCount, 0)
  assert.equal(summarize([entry(1, 1, "read")]).oldestEntry, null)
})
