import assert from "node:assert/strict"
import test from "node:test"
import { couplets } from "../data/couplets.mjs"
import { records } from "../data/corpus.mjs"

const poems = records.filter(record => record.kind === "poems")

test("every poem has a word-by-word couplet that rebuilds its excerpt in both scripts", () => {
  assert.deepEqual(Object.keys(couplets).sort(), poems.map(record => record.id).sort())
  for (const { id, excerpt } of poems) for (const lang of ["tg", "fa"]) {
    assert.equal(couplets[id].map(line => line.map(word => word[lang]).join(" ")).join("\n"), excerpt[lang], `${id} ${lang}`)
  }
})

test("every word of a couplet has a meaning in English and Russian", () => {
  for (const [id, lines] of Object.entries(couplets)) for (const word of lines.flat()) {
    for (const lang of ["tg", "fa", "en", "ru"]) {
      assert(word[lang]?.trim(), `${id}: ${JSON.stringify(word)}`)
      assert.equal(word[lang].normalize("NFC"), word[lang])
    }
  }
})
