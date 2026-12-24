/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import getUpNext from "./up-next.js"

const feed = (id, unreadCount) => ({ id, title: `Feed ${id}`, unreadCount })
const categories = [
  { id: 1, title: "Linux" },
  { id: 2, title: "News" },
  { id: 3, title: "Science" },
  { id: 4, title: "Tech" },
]
const feedsGroupedById = {
  1: [feed(10, 5), feed(11, 0), feed(12, 6)],
  2: [feed(20, 0)],
  4: [feed(40, 1), feed(41, 2), feed(42, 0), feed(43, 4)],
}
const paths = (infoFrom, infoId) =>
  getUpNext({ categories, feedsGroupedById, infoFrom, infoId }).map(({ path }) => path)

test("a category continues with the next categories that have unread, wrapping around", () => {
  assert.deepEqual(paths("category", 1), ["/category/4"])
  assert.deepEqual(paths("category", "4"), ["/category/1"])
})

test("a feed continues inside its category first, then with other categories", () => {
  assert.deepEqual(paths("feed", 41), ["/feed/43", "/feed/40", "/category/1"])
  assert.deepEqual(paths("feed", 20), ["/category/4", "/category/1"])
})

test("views continue with the first categories in sidebar order", () => {
  assert.deepEqual(paths("today", null), ["/category/1", "/category/4"])
})

test("category suggestions carry their unread total and feeds with unread", () => {
  const [linux] = getUpNext({ categories, feedsGroupedById, infoFrom: "all", infoId: null })
  assert.equal(linux.unreadCount, 11)
  assert.deepEqual(linux.feedTitles, ["Feed 10", "Feed 12"])
})

test("nothing is suggested when everything is read", () => {
  assert.deepEqual(
    getUpNext({ categories, feedsGroupedById: {}, infoFrom: "category", infoId: 1 }),
    [],
  )
})
