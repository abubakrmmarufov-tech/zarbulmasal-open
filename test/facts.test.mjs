import assert from "node:assert/strict"
import { test } from "node:test"
import { plan } from "../src/catalog.mjs"

const ask = (query, options) => plan(query, options)
const ids = (query, options) => ask(query, options).matches.map(record => record.id)
const has = (query, id) => assert.ok(ids(query).includes(id), `${query} → ${ids(query).join(", ") || "nothing"}`)
const refuses = query => assert.deepEqual(ids(query), [], query)
const after = (first, query) => {
  const { focus, matches } = ask(first)
  return ids(query, { previous: { focus, records: matches.map(record => record.id) } })
}

test("birth, death and burial places are answered", () => {
  has("Рӯдакӣ дар кадом деҳа таваллуд шудааст?", "rudaki")
  has("آرامگاه سعدی کجاست؟", "saadi")
  has("Где похоронен Садриддин Айни?", "ayni")
  has("Кто нашёл могилу Рудаки?", "rudaki")
})
test("who built a tomb, when it was built and other missing facts are refused", () => {
  refuses("آرامگاه خیام را چه کسی طراحی کرده است؟")
  refuses("آرامگاه سعدی در چه سالی ساخته شد؟")
  refuses("Was Rudaki really blind from birth?")
  refuses("سعدی دقیقاً در چه روزی درگذشت؟")
  refuses("Кто разработал латинский алфавит для таджикского языка?")
  refuses("How many letters were in the Latin alphabet used for Tajik in the 1930s?")
  refuses("پایتخت تاجیکستان کجاست؟")
})
test("a poem that the collection does not hold is refused, the poet is still answered", () => {
  refuses("Can you show me a poem by Bedil?")
  refuses("Шеъри «Модар»-и Лоиқ Шералиро нишон деҳ.")
  refuses("شعر مولانا دربارهٔ نوروز را دارید؟")
  has("Расскажите о поэзии Бедиля", "bedil")
  has("Кто такой Мирзо Турсунзаде?", "tursunzoda")
})
test("a request for a proverb is never answered with another kind of record", () => {
  refuses("a proverb about money")
  refuses("мақол дар бораи модар")
})
test("the new records are found", () => {
  has("Наврӯз чист?", "navruz")
  has("What is the currency of Tajikistan named after?", "ismoil-somoni")
  has("Кто написал книгу «Таджики»?", "tojikon")
  has("Which music is performed with singers, lutes and flutes in Bukhara?", "shashmaqom")
})
test("how many times and how long are found in the book that tells it", () => {
  has("how many times did Nasir Khusraw go to Mecca", "safarnama")
})
test("a follow-up about a work, a capital or a word finds the linked record", () => {
  assert.ok(after("فردوسی که بود؟", "کتابش چند بیت دارد؟").includes("shahnama"))
  assert.ok(after("Расскажите о Руми.", "А сколько бейтов в его главной поэме?").includes("masnavi"))
  assert.ok(after("سامانیان چه خدمتی به ادبیات فارسی کردند؟", "پایتخت‌شان کجا بود؟").includes("bukhara"))
  assert.ok(after("Калимаи «най» чӣ маъно дорад?", "Он дар кадом шеър омадааст?").includes("reed-song"))
  assert.ok(after("«قطره قطره دریا گردد» یعنی چه؟", "به روسی چه می‌گویند؟").includes("drop-by-drop"))
})
test("another line of a quoted poem finds the poem", () => {
  assert.deepEqual(ids("«Чу узве ба дард оварад рӯзгор» — аввали ин шеър чӣ буд?"), ["bani-adam"])
  assert.deepEqual(ids("هر کسی کو دور ماند از اصل خویش"), ["reed-song"])
})
test("a word that a record explains is found although it has no entry of its own", () => {
  has("«دریا» در تاجیکستان یعنی رود یا دریا؟", "drop-by-drop")
  assert.deepEqual(ids("Is a nay a plant or a musical instrument?"), ["word-nay"])
  assert.deepEqual(ids("نی گیاه است یا ساز؟"), ["word-nay"])
})
test("what two poets say about one subject needs their poems", () => {
  const found = ids("Compare what Ferdowsi and Nasir Khusraw say about knowledge")
  assert.ok(found.includes("knowledge-couplet") && found.includes("tree-of-knowledge"), found.join())
})

test("a long run of repeated letters cannot hold the page", () => {
  for (const unit of ["мусиқ", "оҳанг", "кӣ алифбо ", "кай ", "who "]) {
    const start = performance.now()
    ask(unit.repeat(1400).slice(0, 1390))
    assert.ok(performance.now() - start < 1000, unit)
  }
})
