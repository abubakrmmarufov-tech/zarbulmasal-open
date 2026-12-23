import { test } from "node:test"
import assert from "node:assert/strict"
import { judge, summarize, wilson } from "../src/metrics.mjs"
import { mcnemar } from "../src/compare.mjs"

const ask = { id: "a", category: "A", lang: "en", required: ["x"], acceptable: ["y"] }
const refuse = { id: "c", category: "C", lang: "en", required: [], acceptable: [] }

test("an answer needs every required record and nothing outside the allowed list", () => {
  assert.equal(judge(ask, ["x"]).success, true)
  assert.equal(judge(ask, ["x", "y"]).success, true)
  assert.equal(judge(ask, ["y"]).success, false)
  assert.deepEqual(judge(ask, ["x", "z"]).wrong, ["z"])
  assert.equal(judge(ask, ["x", "z"]).success, false)
})
test("an unanswerable question succeeds only when nothing is returned", () => {
  assert.equal(judge(refuse, []).success, true)
  assert.equal(judge(refuse, ["x"]).success, false)
})
test("balanced score averages answering and refusing", () => {
  assert.equal(summarize([ask, refuse], [["x"], ["x"]]).balanced, 0.5)
  assert.equal(summarize([ask, refuse], [[], []]).balanced, 0.5)
  assert.equal(summarize([ask, refuse], [["x"], []]).balanced, 1)
})
test("Wilson interval matches a published value (8 of 10: 0.490 to 0.943)", () => {
  const [low, high] = wilson(8, 10)
  assert.ok(Math.abs(low - 0.490) < 0.001 && Math.abs(high - 0.943) < 0.001)
})
test("exact McNemar test matches hand calculation", () => {
  assert.equal(mcnemar(0, 9), 2 / 512)
  assert.equal(mcnemar(0, 0), 1)
  assert.equal(mcnemar(5, 5), 1)
})
