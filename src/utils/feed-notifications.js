const MAX_BODY_LENGTH = 200
const MAX_LISTED_TITLES = 5

const truncate = (text, maxLength) =>
  text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text

const resolveImageUrl = (source, baseUrl) => {
  if (!source) {
    return null
  }

  try {
    return new URL(source, baseUrl).href
  } catch {
    return null
  }
}

/** Unread entries of the given feeds as [{ feed, entries }], newest entry first. */
export const groupEntriesByFeed = (entries, feedIds) => {
  const enabledFeedIds = new Set(feedIds)
  const groups = new Map()

  for (const entry of entries.toSorted((a, b) => b.id - a.id)) {
    const { feed, status } = entry
    if (status !== "unread" || !enabledFeedIds.has(feed.id)) {
      continue
    }

    if (!groups.has(feed.id)) {
      groups.set(feed.id, { feed, entries: [] })
    }
    groups.get(feed.id).entries.push(entry)
  }

  return [...groups.values()]
}

/**
 * Title and options for one feed's notification: a preview of the entry when
 * there is one, a list of entry titles when there are several. Entries must
 * have been through parseCoverImage. `data` tells the click handlers where to go.
 */
export const buildFeedNotification = ({ feed, entries }, { icon, supportsImage, t }) => {
  const [entry] = entries
  const tag = `feed-${feed.id}-${entry.id}`

  if (entries.length > 1) {
    const lines = entries.slice(0, MAX_LISTED_TITLES).map(({ title }) => `• ${title}`)
    const remaining = entries.length - lines.length
    if (remaining > 0) {
      lines.push(t("notifications.more_entries", { count: remaining }))
    }

    return {
      title: t("notifications.new_entries", { feed: feed.title, count: entries.length }),
      options: {
        body: lines.join("\n"),
        data: { feedId: feed.id, path: `/feed/${feed.id}` },
        icon,
        tag,
      },
    }
  }

  const image = resolveImageUrl(entry.coverSource, entry.url)
  const body = [feed.title, truncate(entry.previewText ?? "", MAX_BODY_LENGTH)]

  return {
    title: entry.title || feed.title,
    options: {
      body: body.filter(Boolean).join("\n"),
      data: {
        entryId: entry.id,
        feedId: feed.id,
        path: `/feed/${feed.id}/entry/${entry.id}`,
      },
      // Browsers without large images still show the picture, in the icon's place.
      icon: supportsImage ? icon : (image ?? icon),
      ...(supportsImage && image ? { image } : {}),
      tag,
    },
  }
}
