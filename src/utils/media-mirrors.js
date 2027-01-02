/**
 * Helpers for showing a post's photos and videos from a third-party mirror.
 *
 * The mirrors redirect to the platform's media without CORS headers, so the
 * media has to be loaded (and its kind discovered) through <video> and <img>
 * elements rather than fetch().
 *
 * Each platform describes a post on a mirror as a source:
 *   key          identifies the post on that mirror
 *   aspectRatio  of the frame until the first item is known
 *   maxItems     a post can hold
 *   loadItem     ({ position, signal }) resolves to the nth item (from 1) as
 *                { height, src, type: "image" | "video", width }, or to null
 *                past the last one or when the mirror cannot serve the post
 */

const LOAD_TIMEOUT_MS = 20_000

// Resolves to what toItem makes of the loaded element, or null on failure.
const loadMedia = (element, { loadedEvent, signal, src, toItem }) =>
  new Promise((resolve) => {
    const settle = (item) => {
      clearTimeout(timeout)
      signal.removeEventListener("abort", handleFailure)
      element.removeEventListener(loadedEvent, handleLoaded)
      element.removeEventListener("error", handleFailure)
      // Stop a detached element from downloading any further
      element.removeAttribute("src")
      element.load?.()
      resolve(item)
    }
    const handleLoaded = () => settle(toItem(element))
    const handleFailure = () => settle(null)
    const timeout = setTimeout(handleFailure, LOAD_TIMEOUT_MS)

    signal.addEventListener("abort", handleFailure)
    element.addEventListener(loadedEvent, handleLoaded)
    element.addEventListener("error", handleFailure)
    element.src = src
  })

export const loadVideo = (src, signal) => {
  const video = document.createElement("video")
  video.preload = "metadata"

  return loadMedia(video, {
    loadedEvent: "loadedmetadata",
    signal,
    src,
    // No width means a codec the browser lacks: it would play as sound only
    toItem: ({ videoHeight, videoWidth }) =>
      videoWidth > 0 ? { height: videoHeight, src, type: "video", width: videoWidth } : null,
  })
}

export const loadImage = (src, signal) =>
  loadMedia(new Image(), {
    loadedEvent: "load",
    signal,
    src,
    toItem: ({ naturalHeight, naturalWidth }) => ({
      height: naturalHeight,
      src,
      type: "image",
      width: naturalWidth,
    }),
  })

// Stream cards unmount as they scroll away. Remembering what a post turned out
// to hold lets it come back at its final height instead of loading again.
const postCache = new Map()

const EMPTY_POST = { isComplete: false, isUnavailable: false, items: [] }

export const getCachedPost = (key) => postCache.get(key) ?? EMPTY_POST

export const cachePost = (key, post) => postCache.set(key, post)
