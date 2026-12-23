import assert from "node:assert/strict"
import test from "node:test"
import { askHash, extend, trailIn } from "../app/ui/trail.js"

test("a long conversation keeps the question that named its subject", () => {
  const trail = ["b", "c", "d", "e", "f", "g", "h"].reduce(extend, ["Who was Rumi?"])
  assert.deepEqual(trail, ["Who was Rumi?", "d", "e", "f", "g", "h"])
  assert.deepEqual(trailIn(askHash(trail)), trail) // the address and the page agree
})
test("an address carries any text and survives damage", () => {
  const trail = ["Рӯдакӣ кӣ буд?", "50% & more = #1?"]
  assert.deepEqual(trailIn(askHash(trail)), trail)
  assert.deepEqual(trailIn("#ask=%E0%A4%A"), [])
  assert.deepEqual(trailIn("#record-rudaki"), [])
  const [cut] = trailIn(`#ask=${encodeURIComponent("a".repeat(999) + "🙂")}`)
  assert.doesNotThrow(() => askHash([cut]))
})
