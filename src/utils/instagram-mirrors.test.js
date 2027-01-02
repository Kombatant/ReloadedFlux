/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import {
  buildInstagramMediaUrl,
  getInstagramMirrorOrigin,
  normalizeMirrorOrigin,
} from "./instagram-mirrors.js"

test("normalizeMirrorOrigin accepts bare hosts and URLs", () => {
  assert.equal(normalizeMirrorOrigin("eeinstagram.com"), "https://eeinstagram.com")
  assert.equal(
    normalizeMirrorOrigin("  https://fix.example.com/reel/abc/ "),
    "https://fix.example.com",
  )
  assert.equal(normalizeMirrorOrigin("http://localhost:3000/"), "http://localhost:3000")
  assert.equal(normalizeMirrorOrigin("localhost:3000"), "https://localhost:3000")
})

test("normalizeMirrorOrigin sends zzinstagram.com to the host serving its media", () => {
  assert.equal(normalizeMirrorOrigin("zzinstagram.com"), "https://eeinstagram.com")
  assert.equal(normalizeMirrorOrigin("https://www.zzinstagram.com/"), "https://eeinstagram.com")
})

test("normalizeMirrorOrigin rejects unusable addresses", () => {
  for (const address of ["", "\t", null, undefined, "ftp://example.com", "not a host"]) {
    assert.equal(normalizeMirrorOrigin(address), null)
  }
})

test("getInstagramMirrorOrigin follows the selected mirror", () => {
  const instagramMirrorUrl = "https://fix.example.com"
  assert.equal(getInstagramMirrorOrigin({ instagramMirror: "off", instagramMirrorUrl }), null)
  assert.equal(
    getInstagramMirrorOrigin({ instagramMirror: "zzinstagram.com", instagramMirrorUrl }),
    "https://eeinstagram.com",
  )
  assert.equal(
    getInstagramMirrorOrigin({ instagramMirror: "uuinstagram.com", instagramMirrorUrl }),
    "https://uuinstagram.com",
  )
  assert.equal(
    getInstagramMirrorOrigin({ instagramMirror: "custom", instagramMirrorUrl }),
    "https://fix.example.com",
  )
  assert.equal(
    getInstagramMirrorOrigin({ instagramMirror: "custom", instagramMirrorUrl: "" }),
    null,
  )
})

test("buildInstagramMediaUrl targets one item of a post", () => {
  assert.equal(
    buildInstagramMediaUrl("https://eeinstagram.com", "videos", "DgiFzouCyRv", 1),
    "https://eeinstagram.com/videos/DgiFzouCyRv/1",
  )
})
