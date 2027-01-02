/* eslint-disable import/extensions */
/**
 * Loads Instagram post media through a third-party mirror site.
 *
 * Instagram refuses to be framed, and so do the mirrors in practice: a browser
 * asking one for /reel/<id>/ is redirected straight to instagram.com, as only
 * chat-app crawlers get the mirror's own page. What does work is the media
 * endpoints that page points to, shared by every InstaFix-based mirror:
 *   /videos/<id>/<n>  redirects to the nth item's MP4, or its JPEG for a photo
 *   /images/<id>/<n>  redirects to the nth item's JPEG
 */

import { resolveEmbedOrigin } from "./embed-origin.js"
import { loadImage, loadVideo } from "./media-mirrors.js"

// zzinstagram.com only routes crawlers to other mirrors and has no media
// endpoints itself; the links it hands out point at eeinstagram.com.
const MIRROR_MEDIA_HOSTS = { "zzinstagram.com": "eeinstagram.com" }

// Instagram's own limit for a carousel post
const MAX_POST_ITEMS = 20

export const normalizeMirrorOrigin = (address) => resolveEmbedOrigin(address, MIRROR_MEDIA_HOSTS)

export const getInstagramMirrorOrigin = ({ instagramMirror, instagramMirrorUrl }) => {
  if (!instagramMirror || instagramMirror === "off") {
    return null
  }
  return normalizeMirrorOrigin(instagramMirror === "custom" ? instagramMirrorUrl : instagramMirror)
}

export const buildInstagramMediaUrl = (origin, kind, shortcode, position) =>
  `${origin}/${kind}/${shortcode}/${position}`

// See media-mirrors.js for the shape; null means no mirror is set.
export const createInstagramSource = ({ match, permalink }, settings) => {
  const origin = getInstagramMirrorOrigin(settings)
  if (!origin) {
    return null
  }

  const { shortcode } = match.groups
  const isReel = /\/reels?\//.test(permalink)

  return {
    aspectRatio: isReel ? 9 / 16 : 4 / 5,
    key: `${origin}/${shortcode}`,
    loadItem: async ({ position, signal }) => {
      const video = await loadVideo(
        buildInstagramMediaUrl(origin, "videos", shortcode, position),
        signal,
      )
      if (video || signal.aborted) {
        return video
      }
      return loadImage(buildInstagramMediaUrl(origin, "images", shortcode, position), signal)
    },
    maxItems: isReel ? 1 : MAX_POST_ITEMS,
  }
}
