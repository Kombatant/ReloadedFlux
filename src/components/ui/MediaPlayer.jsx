import { lazy, Suspense } from "react"

import { getMediaType, MEDIA_TYPES } from "@/utils/media-type"
import "./MediaPlayer.css"

// Shown when the player chunk cannot be loaded, so media stays playable.
const NativePlayer = ({ mediaType, poster, src }) =>
  mediaType === MEDIA_TYPES.AUDIO ? (
    <audio controls src={src} />
  ) : (
    <video controls playsInline poster={poster} src={src} />
  )

const VideoJsPlayer = lazy(async () => {
  try {
    return await import("./VideoJsPlayer")
  } catch (error) {
    console.error("Failed to load the media player:", error)
    return { default: NativePlayer }
  }
})

// The player's own shortcuts (j, k, m, f, arrows...) overlap the app's. Keep a
// key the player already handled from reaching the app's document listeners.
const stopHandledKey = (event) => {
  if (event.defaultPrevented) {
    event.stopPropagation()
  }
}

const MediaPlayer = ({ enclosure = null, poster, sourceType, src }) => {
  const mediaType = getMediaType(src, sourceType)

  return (
    <div className={`media-player media-player-${mediaType}`} onKeyDown={stopHandledKey}>
      <Suspense fallback={<div className="media-player-placeholder" />}>
        <VideoJsPlayer
          key={src}
          enclosure={enclosure}
          mediaType={mediaType}
          poster={poster || undefined}
          src={src}
        />
      </Suspense>
    </div>
  )
}

export default MediaPlayer
