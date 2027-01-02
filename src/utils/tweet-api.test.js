/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import { createDefaultSettings, sanitizeSettings } from "./settings-transfer/settings-config.js"
import { getTwitterProxyOrigin, normalizeTweetResponse } from "./tweet-api.js"

const getOrigin = (twitterProxy, twitterProxyUrl = "") =>
  getTwitterProxyOrigin({ twitterProxy, twitterProxyUrl })

test("getTwitterProxyOrigin calls the API host of a public proxy", () => {
  assert.equal(getOrigin("off", "https://api.example.com"), null)
  assert.equal(getOrigin("fxtwitter.com"), "https://api.fxtwitter.com")
  assert.equal(getOrigin("vxtwitter.com"), "https://api.vxtwitter.com")
  assert.equal(getOrigin("custom", "www.fxtwitter.com"), "https://api.fxtwitter.com")
  assert.equal(getOrigin("custom", "https://api.example.com/"), "https://api.example.com")
  assert.equal(getOrigin("custom"), null)
})

test("tweets keep loading through FxTwitter for settings saved before the choice", () => {
  const defaults = createDefaultSettings("en-CA")
  assert.equal(sanitizeSettings({}, defaults).twitterProxy, "fxtwitter.com")
  assert.equal(sanitizeSettings({ twitterProxy: "nope" }, defaults).twitterProxy, "fxtwitter.com")
  assert.equal(sanitizeSettings({ twitterProxy: "off" }, defaults).twitterProxy, "off")
})

test("normalizeTweetResponse reads FxTwitter and vxTwitter answers alike", () => {
  const fx = normalizeTweetResponse({
    code: 200,
    tweet: {
      author: {
        avatar_url: "https://pbs.twimg.com/profile_images/1/a_200x200.jpg",
        name: "Jack",
        screen_name: "jack",
      },
      created_at: "Tue Mar 21 20:50:14 +0000 2006",
      created_timestamp: 1_142_974_214,
      likes: 3,
      media: {
        photos: [{ height: 2, url: "https://pbs.twimg.com/media/p.jpg", width: 1 }],
        videos: [
          {
            format: "video/mp4",
            thumbnail_url: "https://pbs.twimg.com/t.jpg",
            type: "gif",
            url: "https://video.twimg.com/v.mp4",
          },
        ],
      },
      replies: 1,
      retweets: 2,
      text: "hi",
      url: "https://x.com/jack/status/20",
    },
  })
  const vx = normalizeTweetResponse({
    date: "Tue Mar 21 20:50:14 +0000 2006",
    date_epoch: 1_142_974_214,
    likes: 3,
    media_extended: [
      { size: { height: 2, width: 1 }, type: "image", url: "https://pbs.twimg.com/media/p.jpg" },
      {
        thumbnail_url: "https://pbs.twimg.com/t.jpg",
        type: "gif",
        url: "https://video.twimg.com/v.mp4",
      },
    ],
    replies: 1,
    retweets: 2,
    text: "hi",
    tweetID: "20",
    tweetURL: "https://x.com/jack/status/20",
    user_name: "Jack",
    user_profile_image_url: "https://pbs.twimg.com/profile_images/1/a_normal.jpg",
    user_screen_name: "jack",
  })

  assert.deepEqual(vx, fx)
})

test("normalizeTweetResponse rejects an answer without a tweet", () => {
  assert.throws(() => normalizeTweetResponse({ code: 404, message: "NOT_FOUND" }))
  assert.throws(() => normalizeTweetResponse(null))
})
