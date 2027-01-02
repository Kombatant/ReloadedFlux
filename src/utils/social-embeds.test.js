/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import {
  buildEmbedUrl,
  buildHandle,
  isBlueskyEmbedLink,
  matchSocialEmbed,
  parseInstagramAttribution,
} from "./social-embeds.js"

const parse = (text) => parseInstagramAttribution(text)

test("parseInstagramAttribution drops boilerplate that also occurs in the handle", () => {
  assert.deepEqual(parse("A post shared by Bobby Finn (@itsbobbyfinn)"), {
    handle: "itsbobbyfinn",
    name: "Bobby Finn",
  })
  assert.deepEqual(parse("Ein Beitrag geteilt von Ana (@vonnie_ana)"), {
    handle: "vonnie_ana",
    name: "Ana",
  })
})

test("parseInstagramAttribution keeps lowercase names found in the handle", () => {
  assert.equal(parse("A post shared by bobby finn (@itsbobbyfinn)").name, "bobby finn")
  assert.equal(parse("A post shared by bobby finn (@finn_bobby)").name, "bobby finn")
})

test("parseInstagramAttribution handles missing names and handles", () => {
  assert.deepEqual(parse("A post shared by (@sydney_sweeney)"), {
    handle: "sydney_sweeney",
    name: null,
  })
  assert.equal(parse("View this post on Instagram"), null)
})

test("isBlueskyEmbedLink tells the embed snippet from a cited post", () => {
  const post = "https://bsky.app/profile/did:plc:abc/post/3n4s"
  assert.equal(isBlueskyEmbedLink(`${post}?ref_src=embed`), true)
  assert.equal(isBlueskyEmbedLink(`${post}?lang=el&ref_src=embed`), true)
  assert.equal(isBlueskyEmbedLink(post), false)
})

test("Bluesky embeds are addressed by DID", async (context) => {
  const requests = []
  context.mock.method(globalThis, "fetch", async (url) => {
    requests.push(url)
    return Response.json(url.endsWith("=bsky.app") ? { did: "did:plc:abc" } : { error: "No" })
  })
  const embedUrl =
    "https://embed.bsky.app/embed/did:plc:abc/app.bsky.feed.post/3n4s?id=1&colorMode=light"

  const byDid = matchSocialEmbed("https://bsky.app/profile/did:plc:abc/post/3n4s?ref_src=embed")
  assert.equal(await buildEmbedUrl(byDid), embedUrl)
  assert.equal(buildHandle(byDid), null)
  assert.equal(requests.length, 0)

  const byHandle = matchSocialEmbed("https://bsky.app/profile/bsky.app/post/3n4s")
  assert.equal(await buildEmbedUrl(byHandle), embedUrl)
  assert.equal(buildHandle(byHandle), "bsky.app")

  const unknown = matchSocialEmbed("https://bsky.app/profile/gone.example/post/3n4s")
  await assert.rejects(async () => buildEmbedUrl(unknown))
})
