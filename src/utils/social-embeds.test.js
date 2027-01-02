/* eslint-disable import/extensions */
import assert from "node:assert/strict"
import test from "node:test"

import { parseInstagramAttribution } from "./social-embeds.js"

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
