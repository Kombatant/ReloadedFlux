export const MEDIA_TYPES = {
  HLS: "hls",
  VIDEO: "video",
  AUDIO: "audio",
}

const EXTENSION_TYPES = {
  m3u8: MEDIA_TYPES.HLS,
  mp3: MEDIA_TYPES.AUDIO,
  ogg: MEDIA_TYPES.AUDIO,
  wav: MEDIA_TYPES.AUDIO,
}

const getExtension = (src) => {
  const [pathname] = src.split(/[#?]/)
  return pathname.split(".").pop().toLowerCase()
}

export const getMediaType = (src, mimeType = "") => {
  const normalizedType = mimeType.toLowerCase()

  if (normalizedType.includes("mpegurl")) {
    return MEDIA_TYPES.HLS
  }
  if (normalizedType.startsWith("video/")) {
    return MEDIA_TYPES.VIDEO
  }
  if (normalizedType.startsWith("audio/")) {
    return MEDIA_TYPES.AUDIO
  }

  return EXTENSION_TYPES[getExtension(src)] ?? MEDIA_TYPES.VIDEO
}
