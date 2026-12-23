import assert from "node:assert/strict"
import { test } from "node:test"
import { chooseLanguage, plan } from "../src/catalog.mjs"
import { closestSentence } from "../src/evidence.mjs"
import { catalogCompletion } from "../src/inference.mjs"
import { records } from "../data/corpus.mjs"
import { sentences } from "../src/sentences.mjs"

const byId = new Map(records.map(record => [record.id, record]))
const ids = query => plan(query).matches.map(record => record.id)
const has = (query, id) => assert.ok(ids(query).includes(id), `${query} → ${ids(query).join(", ") || "nothing"}`)

// Runs the whole conversation without a network: the guide asks its specialists, then answers.
function lesson(question) {
  const messages = [{ role: "user", content: question }]
  const specialists = ["poets", "poems", "proverbs", "glossary", "history", "books"].map(kind => ({ function: { name: `${kind}_specialist` } }))
  for (let turn = 0; turn < 4; turn++) {
    const { calls, content } = catalogCompletion({ messages, tools: specialists })
    if (content) return JSON.parse(content)
    messages.push({ role: "assistant", content: null, tool_calls: calls })
    for (const call of calls) {
      const records = /\[records=([^\]]*)\]/u.exec(JSON.parse(call.function.arguments).request)[1].split(",").map(id => ({ id }))
      messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify({ schema: "zarbulmasal.lesson.v1", records }) })
    }
  }
  throw new Error("The guide did not finish.")
}

test("a question in other words finds the record by its meaning, in every language", () => {
  has("A saying about working together", "one-hand")
  has("мақол дар бораи сарфакорӣ", "drop-by-drop")
  has("Пословица о дружбе", "friend-in-need")
  has("ضرب‌المثلی دربارهٔ دوستی", "friend-in-need")
  has("What does Rumi’s reed complain about?", "reed-song")
})
test("a missing fact, an unknown name or another subject is refused with its reason", () => {
  for (const [query, why] of [
    ["How many children did Rudaki have?", "fact"], ["Who was Attar?", "outside"], ["Who was Shakespeare?", "unknown"], ["What is the capital of Canada?", "unknown"], ["hello", "greeting"]
  ]) {
    const { matches, why: reason } = plan(query)
    assert.deepEqual(matches, [], query)
    assert.match(reason, new RegExp(`^${why}`, "u"), query)
  }
})
test("a refusal names the reason, the nearest records and a sentence for the reader", () => {
  const { records, reason, near, message } = lesson("How many children did Rudaki have?")
  assert.deepEqual([records, reason, near], [[], "fact", ["rudaki"]])
  assert.match(message, /Rudaki/)
})
test("a wrong author is corrected instead of repeated", () => {
  const answer = lesson("When did Hafez write the Golestan?")
  assert.deepEqual(answer.correction, { work: "golestan", author: "saadi", claimed: "hafez" })
  assert.match(answer.message, /Sa.di/)
  assert.ok(answer.records.some(record => record.id === "saadi"))
  assert.equal(lesson("Who wrote the Golestan?").correction, undefined)
})
test("browsing one kind of record lists all of it", () => {
  assert.equal(ids("Show me the proverbs").length, 6)
  assert.equal(ids("Мақолҳоро нишон диҳед").length, 6)
})
test("a question that spells a name in another alphabet is answered in its own language", () => {
  assert.equal(chooseLanguage("Что значит «гавҳар»?"), "ru")
  assert.equal(chooseLanguage("What does ҷӯй mean?"), "en")
  assert.equal(chooseLanguage("رودکی که بود؟"), "fa")
  assert.equal(chooseLanguage("Мақол дар бораи дӯстӣ"), "tg")
})
test("sentences split without breaking abbreviations of names or losing text", () => {
  for (const record of byId.values()) for (const text of Object.values(record.description)) assert.equal(sentences(text).join(" "), text.replace(/\s+/gu, " ").trim())
})
test("the marked sentence is the one that answers the question", () => {
  const text = byId.get("rudaki").description.en
  const marked = (query, lang = "en", id = "rudaki") => sentences(byId.get(id).description[lang])[closestSentence(query, byId.get(id).description[lang])]
  assert.match(marked("When did Rudaki die?"), /858–941/)
  assert.match(marked("Where is Rudaki buried?"), /Panjrud/)
  assert.match(marked("Who found the grave of Rudaki?"), /Ayni/)
  assert.match(marked("Ҳофиз дар куҷо таваллуд шудааст?", "tg", "hafez"), /дар Шероз таваллуд/)
  assert.match(marked("Где похоронен Айни?", "ru", "ayni"), /похоронен/)
  assert.match(marked("فردوسی کی درگذشت؟", "fa", "ferdowsi"), /درگذشت/)
  assert.equal(closestSentence("Rudaki", text), -1)
})

test("where and when are different questions", () => {
  for (const query of ["Where was Kamol Khujandi born?", "Где родился Камол?", "Камоли Хуҷандӣ дар куҷо таваллуд шудааст?"]) assert.deepEqual(ids(query), ["kamol"], query)
  assert.equal(plan("When was Saadi born?").why, "fact:birth")
  assert.equal(plan("Where was Saadi born?").why, "fact:birthPlace")
  assert.equal(plan("Where was Bedil born?").why, "fact:birthPlace")
})
test("a wrong author is corrected in every kind of question", () => {
  for (const query of ["Оё «Сафарнома»-ро Ҷомӣ навиштааст?", "Did Jomi write the Safarnama?", "Правда ли, что «Гулистан» написал Рудаки?", "«Банӣ Одам»-ро Ҳофиз гуфтааст?", "Разве «Бахаристан» не Хайям написал?"]) assert(plan(query).correction, query)
})
test("two names in a comparison bring both records", () => {
  for (const query of ["Кто жил раньше, Саади или Хафиз?", "Who lived earlier, Saadi or Hafez?", "سعدی زودتر زندگی می‌کرد یا حافظ؟"]) assert.deepEqual(ids(query).sort(), ["hafez", "saadi"], query)
  assert.deepEqual(ids("«Шоҳнома» дарозтар аст ё «Маснавӣ»?").sort(), ["masnavi", "shahnama"])
})
test("a date that only the writer or the book holds is still found", () => {
  assert(ids("سرودن شاهنامه چند سال طول کشید؟").includes("ferdowsi"))
  assert.equal(ids("When was Bani Adam written?")[0], "golestan")
  assert.equal(plan("When did Rudaki write the Muliyan poem?").why, "fact:written")
})
