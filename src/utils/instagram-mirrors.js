/**
 * Loads Instagram post media through a third-party mirror site.
 *
 * Instagram refuses to be framed, and so do the mirrors in practice: a browser
 * asking one for /reel/<id>/ is redirected straight to instagram.com, as only
 * chat-app crawlers get the mirror's own page. What does work is the media
 * endpoints that page points to, shared by every InstaFix-based mirror:
 *   /videos/<id>/<n>  redirects to the nth item's MP4, or its JPEG for a photo
 *   /images/<id>/<n>  redirects to the nth item's JPEG
 * The redirects carry no CORS headers, so the media has to be loaded (and its
 * kind discovered) through <video> and <img> elements rather than fetch().
 */

// zzinstagram.com only routes crawlers to other mirrors and has no media
// endpoints itself; the links it hands out point at eeinstagram.com.
const MIRROR_MEDIA_HOSTS = { "zzinstagram.com": "eeinstagram.com" }

// Instagram's own limit for a carousel post
export const MAX_POST_ITEMS = 20

const LOAD_TIMEOUT_MS = 20_000

/**
 * Accepts a bare host ("www.zzinstagram.com") or a URL ("http://localhost:3000/").
 * Returns the origin to load media from, or null when it is not usable.
 */
export const normalizeMirrorOrigin = (address) => {
  const trimmed = (address ?? "").trim()
  if (!trimmed) {
    return null
  }

  let url
  try {
    url = new URL(/^[a-z][\d+.a-z-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null
  }

  const mediaHost = MIRROR_MEDIA_HOSTS[url.hostname.replace(/^www\./, "")]
  return mediaHost ? `https://${mediaHost}` : url.origin
}

export const getInstagramMirrorOrigin = ({ instagramMirror, instagramMirrorUrl }) => {
  if (!instagramMirror || instagramMirror === "off") {
    return null
  }
  return normalizeMirrorOrigin(instagramMirror === "custom" ? instagramMirrorUrl : instagramMirror)
}

export const buildInstagramMediaUrl = (origin, kind, shortcode, position) =>
  `${origin}/${kind}/${shortcode}/${position}`

// Resolves to the media's { width, height }, or null when it will not load.
const measureMedia = (element, { loadedEvent, signal, src, toSize }) =>
  new Promise((resolve) => {
    const settle = (size) => {
      clearTimeout(timeout)
      signal.removeEventListener("abort", handleFailure)
      element.removeEventListener(loadedEvent, handleLoaded)
      element.removeEventListener("error", handleFailure)
      // Stop a detached element from downloading any further
      element.removeAttribute("src")
      element.load?.()
      resolve(size)
    }
    const handleLoaded = () => settle(toSize(element))
    const handleFailure = () => settle(null)
    const timeout = setTimeout(handleFailure, LOAD_TIMEOUT_MS)

    signal.addEventListener("abort", handleFailure)
    element.addEventListener(loadedEvent, handleLoaded)
    element.addEventListener("error", handleFailure)
    element.src = src
  })

/**
 * Find out what a post's nth item (from 1) is. Resolves to
 * { height, src, type: "image" | "video", width }, or null past the last item
 * or when the mirror cannot serve the post.
 */
export const loadInstagramItem = async ({ origin, position, shortcode, signal }) => {
  const videoSrc = buildInstagramMediaUrl(origin, "videos", shortcode, position)
  const video = document.createElement("video")
  video.preload = "metadata"
  const videoSize = await measureMedia(video, {
    loadedEvent: "loadedmetadata",
    signal,
    src: videoSrc,
    toSize: ({ videoHeight, videoWidth }) => ({ height: videoHeight, width: videoWidth }),
  })

  if (videoSize) {
    return { ...videoSize, src: videoSrc, type: "video" }
  }
  if (signal.aborted) {
    return null
  }

  const imageSrc = buildInstagramMediaUrl(origin, "images", shortcode, position)
  const imageSize = await measureMedia(new Image(), {
    loadedEvent: "load",
    signal,
    src: imageSrc,
    toSize: ({ naturalHeight, naturalWidth }) => ({ height: naturalHeight, width: naturalWidth }),
  })

  return imageSize && { ...imageSize, src: imageSrc, type: "image" }
}

// Stream cards unmount as they scroll away. Remembering what a post turned out
// to hold lets it come back at its final height instead of loading again.
const postCache = new Map()

const EMPTY_POST = { isComplete: false, isUnavailable: false, items: [] }

const getPostKey = (origin, shortcode) => `${origin}/${shortcode}`

export const getCachedInstagramPost = (origin, shortcode) =>
  postCache.get(getPostKey(origin, shortcode)) ?? EMPTY_POST

export const cacheInstagramPost = (origin, shortcode, post) =>
  postCache.set(getPostKey(origin, shortcode), post)
