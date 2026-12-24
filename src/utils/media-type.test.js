/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import { getMediaType, MEDIA_TYPES } from "./media-type.js"

test("a declared MIME type wins over the file extension", () => {
  assert.equal(getMediaType("https://a.test/file.mp4", "audio/mpeg"), MEDIA_TYPES.AUDIO)
  assert.equal(getMediaType("https://a.test/x", "application/x-mpegURL"), MEDIA_TYPES.HLS)
  assert.equal(getMediaType("https://a.test/x", "application/vnd.apple.mpegurl"), MEDIA_TYPES.HLS)
})

test("the extension is used when there is no usable MIME type", () => {
  assert.equal(getMediaType("https://a.test/playlist.m3u8"), MEDIA_TYPES.HLS)
  assert.equal(getMediaType("https://a.test/clip.webm"), MEDIA_TYPES.VIDEO)
  assert.equal(getMediaType("https://a.test/show.mp3", "application/octet-stream"), "audio")
})

test("query strings and fragments do not hide the extension", () => {
  assert.equal(getMediaType("https://a.test/show.MP3?token=a.b"), MEDIA_TYPES.AUDIO)
  assert.equal(getMediaType("https://a.test/playlist.m3u8#t=10"), MEDIA_TYPES.HLS)
})

test("unknown sources are treated as video", () => {
  assert.equal(getMediaType("https://a.test/stream"), MEDIA_TYPES.VIDEO)
})
