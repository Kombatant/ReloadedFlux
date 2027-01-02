/**
 * Fetch tweet data through a third-party proxy's JSON API.
 *
 * X blocks framing and its unofficial embed endpoint is unreliable, but
 * FxTwitter and vxTwitter expose the tweet as CORS-enabled JSON
 * (access-control-allow-origin: *), so the post can be fetched and rendered
 * natively instead of iframed.
 *
 * Note this is their api.* host, not the site itself: the HTML sites
 * User-Agent-sniff and redirect browsers to x.com, so only the API is usable
 * from the client.
 */

// eslint-disable-next-line import/extensions
import { resolveEmbedOrigin } from "./embed-origin.js"

const PROXY_API_HOSTS = {
  "fixupx.com": "api.fxtwitter.com",
  "fixvx.com": "api.vxtwitter.com",
  "fxtwitter.com": "api.fxtwitter.com",
  "vxtwitter.com": "api.vxtwitter.com",
}

const REQUEST_TIMEOUT_MS = 10_000

// Tweets are immutable, so a fetched result stays valid for the session. Shared
// across cards so the same tweet quoted twice is fetched once.
const tweetCache = new Map()

const normalizeMedia = (media) => {
  if (!media) {
    return { photos: [], videos: [] }
  }

  return {
    photos: (media.photos ?? []).map((photo) => ({
      height: photo.height,
      url: photo.url,
      width: photo.width,
    })),
    videos: (media.videos ?? []).map((video) => ({
      format: video.format,
      poster: video.thumbnail_url,
      type: video.type,
      url: video.url,
    })),
  }
}

const normalizeFxTweet = (tweet) => ({
  author: {
    avatarUrl: tweet.author?.avatar_url ?? null,
    name: tweet.author?.name ?? null,
    screenName: tweet.author?.screen_name ?? null,
  },
  createdAt: tweet.created_at ?? null,
  createdTimestamp: tweet.created_timestamp ?? null,
  likes: tweet.likes ?? 0,
  media: normalizeMedia(tweet.media),
  replies: tweet.replies ?? 0,
  retweets: tweet.retweets ?? 0,
  text: tweet.text ?? "",
  url: tweet.url ?? null,
  views: tweet.views ?? null,
})

// vxTwitter reports the 48px avatar, too small for a card
const enlargeAvatar = (url) => url?.replace(/_normal(\.\w+)$/, "_200x200$1") ?? null

const normalizeVxTweet = (tweet) => {
  const media = tweet.media_extended ?? []

  return {
    author: {
      avatarUrl: enlargeAvatar(tweet.user_profile_image_url),
      name: tweet.user_name ?? null,
      screenName: tweet.user_screen_name ?? null,
    },
    createdAt: tweet.date ?? null,
    createdTimestamp: tweet.date_epoch ?? null,
    likes: tweet.likes ?? 0,
    media: {
      photos: media
        .filter(({ type }) => type === "image")
        .map(({ size, url }) => ({ height: size?.height, url, width: size?.width })),
      // GIFs are served as looping MP4s
      videos: media
        .filter(({ type }) => type === "video" || type === "gif")
        .map(({ thumbnail_url, type, url }) => ({
          format: "video/mp4",
          poster: thumbnail_url,
          type,
          url,
        })),
    },
    replies: tweet.replies ?? 0,
    retweets: tweet.retweets ?? 0,
    text: tweet.text ?? "",
    url: tweet.tweetURL ?? null,
    views: null,
  }
}

/**
 * Both proxies take the same path but answer differently. Going by the answer
 * rather than the host lets a custom proxy run either one.
 */
export const normalizeTweetResponse = (payload) => {
  if (payload?.code === 200 && payload.tweet) {
    return normalizeFxTweet(payload.tweet)
  }
  if (payload?.tweetID) {
    return normalizeVxTweet(payload)
  }
  throw new Error(`The Twitter proxy returned no tweet (code ${payload?.code})`)
}

export const getTwitterProxyOrigin = ({ twitterProxy, twitterProxyUrl }) => {
  if (!twitterProxy || twitterProxy === "off") {
    return null
  }
  return resolveEmbedOrigin(
    twitterProxy === "custom" ? twitterProxyUrl : twitterProxy,
    PROXY_API_HOSTS,
  )
}

export const fetchTweet = async (origin, handle, id) => {
  const cacheKey = `${origin}/${handle}/${id}`

  const cached = tweetCache.get(cacheKey)
  if (cached) {
    return cached
  }

  const request = (async () => {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch(`${origin}/${handle}/status/${id}`, {
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new Error(`The Twitter proxy responded ${response.status}`)
      }

      return normalizeTweetResponse(await response.json())
    } finally {
      clearTimeout(timeoutId)
    }
  })()

  // Cache the promise so concurrent cards share one request; drop it on failure
  // so a transient error can be retried.
  tweetCache.set(cacheKey, request)
  request.catch(() => tweetCache.delete(cacheKey))

  return request
}

export default fetchTweet
