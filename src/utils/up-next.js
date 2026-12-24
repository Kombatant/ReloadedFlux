const MAX_SUGGESTIONS = 3
const MAX_FEED_TITLES = 3

const sumUnread = (feeds) => feeds.reduce((total, feed) => total + feed.unreadCount, 0)

/** Items after `currentId` first, then the ones before it: "next", wrapping around. */
const rotateAfter = (items, currentId) => {
  const index = items.findIndex((item) => item.id === currentId)
  return index === -1 ? items : [...items.slice(index + 1), ...items.slice(0, index)]
}

/**
 * Where to read next once a list is done: the following sources that still have
 * unread entries, in sidebar order. A feed continues with the rest of its
 * category before moving on; a category (or a view such as Today) continues
 * with categories.
 */
const getUpNext = ({ categories, feedsGroupedById, infoFrom, infoId }) => {
  const currentId = Number(infoId)
  const currentCategoryId =
    infoFrom === "category"
      ? currentId
      : infoFrom === "feed"
        ? categories.find(({ id }) => feedsGroupedById[id]?.some((feed) => feed.id === currentId))
            ?.id
        : null

  const siblingFeeds =
    infoFrom === "feed" ? rotateAfter(feedsGroupedById[currentCategoryId] ?? [], currentId) : []

  const feedSuggestions = siblingFeeds
    .filter((feed) => feed.unreadCount > 0)
    .map((feed) => ({
      feed,
      feedTitles: [],
      path: `/feed/${feed.id}`,
      title: feed.title,
      unreadCount: feed.unreadCount,
    }))

  const categorySuggestions = rotateAfter(categories, currentCategoryId).flatMap((category) => {
    const unreadFeeds = (feedsGroupedById[category.id] ?? []).filter((feed) => feed.unreadCount > 0)
    return unreadFeeds.length === 0
      ? []
      : [
          {
            feed: null,
            feedTitles: unreadFeeds.slice(0, MAX_FEED_TITLES).map((feed) => feed.title),
            path: `/category/${category.id}`,
            title: category.title,
            unreadCount: sumUnread(unreadFeeds),
          },
        ]
  })

  return [...feedSuggestions, ...categorySuggestions].slice(0, MAX_SUGGESTIONS)
}

export default getUpNext
