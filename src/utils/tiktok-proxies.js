/* eslint-disable import/extensions */
/**
 * Loads TikTok videos through a third-party proxy.
 *
 * TikTok's own player can be framed, but refuses some connections and then only
 * offers to open TikTok. The proxies serve the video file itself:
 *   tikwm.com            /video/media/play/<id>.mp4
 *   fxTikTok (tnktok.com, or a server of your own)  /generate/video/<id>
 */
import { resolveEmbedOrigin } from "./embed-origin.js"
import { loadVideo } from "./media-mirrors.js"

const TIKWM_ORIGIN = "https://www.tikwm.com"

const PROXY_MEDIA_HOSTS = {
  "tikwm.com": "www.tikwm.com",
  "tnktok.com": "offload.tnktok.com",
}

export const buildTikTokVideoUrl = ({ tiktokProxy, tiktokProxyUrl }, id) => {
  if (!tiktokProxy || tiktokProxy === "off") {
    return null
  }

  const origin = resolveEmbedOrigin(
    tiktokProxy === "custom" ? tiktokProxyUrl : tiktokProxy,
    PROXY_MEDIA_HOSTS,
  )
  if (!origin) {
    return null
  }

  return origin === TIKWM_ORIGIN
    ? `${origin}/video/media/play/${id}.mp4`
    : `${origin}/generate/video/${id}`
}

// See media-mirrors.js for the shape; null means TikTok's own player is used.
export const createTikTokSource = (embed, settings) => {
  const videoUrl = buildTikTokVideoUrl(settings, embed.match.groups.id)

  return (
    videoUrl && {
      aspectRatio: 9 / 16,
      key: videoUrl,
      loadItem: ({ signal }) => loadVideo(videoUrl, signal),
      maxItems: 1,
    }
  )
}
