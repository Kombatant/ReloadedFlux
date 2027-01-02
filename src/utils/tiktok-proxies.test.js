/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import { createDefaultSettings, sanitizeSettings } from "./settings-transfer/settings-config.js"
import { buildTikTokVideoUrl, createTikTokSource } from "./tiktok-proxies.js"

const buildUrl = (tiktokProxy, tiktokProxyUrl = "") =>
  buildTikTokVideoUrl({ tiktokProxy, tiktokProxyUrl }, "42")

test("buildTikTokVideoUrl follows each proxy's own path", () => {
  assert.equal(buildUrl("tikwm.com"), "https://www.tikwm.com/video/media/play/42.mp4")
  assert.equal(buildUrl("tnktok.com"), "https://offload.tnktok.com/generate/video/42")
  assert.equal(buildUrl("custom", "fx.example.com"), "https://fx.example.com/generate/video/42")
  assert.equal(
    buildUrl("custom", "https://tikwm.com/"),
    "https://www.tikwm.com/video/media/play/42.mp4",
  )
})

test("TikTok's own player is used without a usable proxy", () => {
  const embed = { match: { groups: { id: "42" } } }
  const defaults = createDefaultSettings("en-CA")

  assert.equal(buildUrl("off", "fx.example.com"), null)
  assert.equal(buildUrl("custom"), null)
  assert.equal(createTikTokSource(embed, defaults), null)
  assert.equal(createTikTokSource(embed, sanitizeSettings({ tiktokProxy: "x" }, defaults)), null)
})
