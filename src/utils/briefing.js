/**
 * What the loaded entries say about a list's unread articles. The list may be
 * only its first pages, so every figure that would need the rest is `null`
 * rather than a wrong number.
 *
 * @param entries        loaded entries, in list order
 * @param isComplete     whether every page is loaded
 * @param isNewestFirst  list order
 * @param dateField      the date the list is ordered by
 * @param since          entries dated after this (ms) count as new
 */
const summarizeEntries = ({ entries, isComplete, isNewestFirst, dateField, since }) => {
  const getTime = (entry) => Date.parse(entry[dateField])
  const unread = entries.filter((entry) => entry.status === "unread")

  // Newest first, the new ones are all loaded once the list runs past `since`.
  const lastEntry = entries.at(-1)
  const hasAllNew = isComplete || (isNewestFirst && lastEntry && getTime(lastEntry) < since)
  const hasOldest = isComplete || !isNewestFirst

  const unreadByFeed = new Map()
  let readingMinutes = 0
  let oldestEntry = null
  for (const entry of unread) {
    if (!oldestEntry || getTime(entry) < getTime(oldestEntry)) {
      oldestEntry = entry
    }
    readingMinutes += entry.reading_time ?? 0
    unreadByFeed.set(entry.feed.id, (unreadByFeed.get(entry.feed.id) ?? 0) + 1)
  }

  return {
    newCount: hasAllNew ? unread.filter((entry) => getTime(entry) >= since).length : null,
    oldestEntry: hasOldest ? oldestEntry : null,
    readingMinutes: isComplete ? readingMinutes : null,
    unreadByFeed: isComplete ? unreadByFeed : null,
  }
}

export default summarizeEntries
