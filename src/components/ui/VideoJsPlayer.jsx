import { useStore } from "@nanostores/react"
import { Audio, AudioPlayer, NeutralAudioSkin } from "@videojs/react/audio"
import { I18nProvider } from "@videojs/react/i18n"
import { NeutralVideoSkin, Video, VideoPlayer } from "@videojs/react/video"
import { lazy, Suspense, useCallback, useRef } from "react"

import { saveEnclosureProgression } from "@/apis"
import { mediaPlayerState, updateMediaPlayerState } from "@/store/mediaPlayerState"
import { settingsState } from "@/store/settingsState"
import { MEDIA_TYPES } from "@/utils/media-type"
import "@videojs/react/audio/neutral-skin.css"
import "@videojs/react/video/neutral-skin.css"

const PROGRESSION_SAVE_INTERVAL_S = 10

// hls.js is large, so only fetch it for articles that contain a stream.
const HlsVideo = lazy(async () => {
  try {
    const { HlsJsVideo } = await import("@videojs/react/media/hlsjs-video")
    return { default: HlsJsVideo }
  } catch (error) {
    console.error("Failed to load HLS support:", error)
    return { default: Video }
  }
})

// Restores and saves the volume, speed and (for enclosures) playback position.
const useMediaPersistence = (enclosure) => {
  const isRestoredRef = useRef(false)
  const lastSavedTimeRef = useRef(0)

  const saveProgression = ({ currentTarget }) => {
    if (!enclosure || !isRestoredRef.current) {
      return
    }
    lastSavedTimeRef.current = currentTarget.currentTime
    saveEnclosureProgression(enclosure.id, Math.floor(currentTarget.currentTime))
  }

  // Loading a source resets the playback rate, so restore only once it is in.
  const restore = useCallback(
    (media) => {
      if (isRestoredRef.current) {
        return
      }
      const { volume, muted, playbackRate } = mediaPlayerState.get()
      media.volume = volume
      media.muted = muted
      media.playbackRate = playbackRate
      if (enclosure?.media_progression) {
        media.currentTime = enclosure.media_progression
        lastSavedTimeRef.current = enclosure.media_progression
      }
      isRestoredRef.current = true
    },
    [enclosure],
  )

  // React drops events fired before the element is committed, which happens
  // when cached metadata arrives while Suspense is still holding the player.
  const ref = useCallback(
    (media) => {
      if (media?.readyState >= HTMLMediaElement.HAVE_METADATA) {
        restore(media)
      }
    },
    [restore],
  )

  return {
    ref,
    onLoadedMetadata: ({ currentTarget }) => restore(currentTarget),
    onVolumeChange: ({ currentTarget }) => {
      if (isRestoredRef.current) {
        updateMediaPlayerState({ volume: currentTarget.volume, muted: currentTarget.muted })
      }
    },
    onRateChange: ({ currentTarget }) => {
      if (isRestoredRef.current) {
        updateMediaPlayerState({ playbackRate: currentTarget.playbackRate })
      }
    },
    onTimeUpdate: (event) => {
      const elapsed = event.currentTarget.currentTime - lastSavedTimeRef.current
      if (elapsed >= PROGRESSION_SAVE_INTERVAL_S) {
        saveProgression(event)
      }
    },
    onPause: saveProgression,
    onEnded: saveProgression,
  }
}

const VideoJsPlayer = ({ enclosure, mediaType, poster, src }) => {
  const { language } = useStore(settingsState)
  const mediaProps = { ...useMediaPersistence(enclosure), preload: "metadata", src }

  if (mediaType === MEDIA_TYPES.AUDIO) {
    return (
      <I18nProvider locale={language}>
        {poster && <img alt="" className="media-player-cover" src={poster} />}
        <AudioPlayer>
          <NeutralAudioSkin>
            <Audio {...mediaProps} />
          </NeutralAudioSkin>
        </AudioPlayer>
      </I18nProvider>
    )
  }

  const Media = mediaType === MEDIA_TYPES.HLS ? HlsVideo : Video

  return (
    <I18nProvider locale={language}>
      <VideoPlayer poster={poster}>
        <NeutralVideoSkin>
          <Suspense fallback={null}>
            <Media playsInline {...mediaProps} />
          </Suspense>
        </NeutralVideoSkin>
      </VideoPlayer>
    </I18nProvider>
  )
}

export default VideoJsPlayer
