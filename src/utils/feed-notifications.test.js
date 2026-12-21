/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import { buildFeedNotification, groupEntriesByFeed } from "./feed-notifications.js"

const feedA = { id: 1, title: "Feed A" }
const feedB = { id: 2, title: "Feed B" }

const makeEntry = (id, feed, overrides = {}) => ({
  id,
  feed,
  status: "unread",
  title: `Entry ${id}`,
  url: "https://example.com/posts/1",
  previewText: "Some text",
  ...overrides,
})

const context = {
  icon: "icon.png",
  supportsImage: true,
  t: (key, { feed = "", count }) => `${key}|${feed}|${count}`,
}

test("groupEntriesByFeed keeps unread entries of enabled feeds, newest first", () => {
  const groups = groupEntriesByFeed(
    [
      makeEntry(10, feedA),
      makeEntry(11, feedB),
      makeEntry(12, feedA),
      makeEntry(13, feedA, { status: "read" }),
    ],
    [1],
  )

  assert.equal(groups.length, 1)
  assert.equal(groups[0].feed, feedA)
  assert.deepEqual(
    groups[0].entries.map(({ id }) => id),
    [12, 10],
  )
})

test("a single entry previews its title, text and picture and opens the entry", () => {
  const entry = makeEntry(10, feedA, { coverSource: "/cover.jpg" })
  const { title, options } = buildFeedNotification({ feed: feedA, entries: [entry] }, context)

  assert.equal(title, "Entry 10")
  assert.equal(options.body, "Feed A\nSome text")
  assert.equal(options.image, "https://example.com/cover.jpg")
  assert.equal(options.icon, "icon.png")
  assert.equal(options.data.path, "/feed/1/entry/10")
})

test("the picture replaces the icon where large images are unsupported", () => {
  const entry = makeEntry(10, feedA, { coverSource: "https://cdn.example.com/a.jpg" })
  const { options } = buildFeedNotification(
    { feed: feedA, entries: [entry] },
    { ...context, supportsImage: false },
  )

  assert.equal(options.icon, "https://cdn.example.com/a.jpg")
  assert.equal("image" in options, false)
})

test("long text is truncated and missing text or picture is left out", () => {
  const long = makeEntry(10, feedA, { previewText: "x".repeat(500) })
  const bare = makeEntry(11, feedA, { previewText: "", title: "" })

  const longBody = buildFeedNotification({ feed: feedA, entries: [long] }, context).options.body
  assert.equal(longBody, `Feed A\n${"x".repeat(200)}…`)

  const { title, options } = buildFeedNotification({ feed: feedA, entries: [bare] }, context)
  assert.equal(title, "Feed A")
  assert.equal(options.body, "Feed A")
  assert.equal("image" in options, false)
})

test("several entries list their titles and open the feed", () => {
  const entries = [17, 16, 15, 14, 13, 12, 11].map((id) => makeEntry(id, feedA))
  const { title, options } = buildFeedNotification({ feed: feedA, entries }, context)

  assert.equal(title, "notifications.new_entries|Feed A|7")
  assert.deepEqual(options.body.split("\n"), [
    "• Entry 17",
    "• Entry 16",
    "• Entry 15",
    "• Entry 14",
    "• Entry 13",
    "notifications.more_entries||2",
  ])
  assert.equal(options.data.path, "/feed/1")
  assert.equal(options.data.entryId, undefined)
})
