import assert from "node:assert/strict"
import { test } from "node:test"
import { chooseLanguage, plan } from "../src/catalog.mjs"
import { restoreTajik } from "../src/tajik-input.mjs"

const ids = query => [...new Set(plan(query).matches.map(record => record.id))]

test("Tajik typed on a Russian keyboard reaches the same records as standard spelling", () => {
  assert.deepEqual(ids("Рудаки ки буд?"), ids("Рӯдакӣ кӣ буд?"))
  assert.deepEqual(ids("Буи чуи Мулиён ояд хаме"), ["muliyan-poem"])
  assert.deepEqual(ids("калимаи гавхар чи маъно дорад?"), ["word-gawhar"])
  assert.deepEqual(ids("китоби Шохнома дар бораи чист?"), ["shahnama"])
  assert.deepEqual(ids("маънои калимаи чуй дар шеъри Мулиён"), ids("маънои калимаи ҷӯй дар шеъри Мӯлиён"))
  assert.ok(ids("маънои калимаи чуй дар шеъри Мулиён").includes("word-juy"))
})
test("Tajik and Persian typed in Latin letters reach catalog records", () => {
  assert.deepEqual(ids("Rudaki ki bud?"), ["rudaki"])
  assert.deepEqual(ids("Bui jui Muliyon oyad hame"), ["muliyan-poem"])
  assert.deepEqual(ids("Az chashm dur, az dil dur ya'ne chi?"), ["out-of-sight"])
  assert.deepEqual(ids("Shohnoma kitobi kist?"), ["shahnama"])
  assert.deepEqual(ids("Saadi Shirazi ki bood?"), ["saadi"])
})
test("a restored question is answered in Tajik", () => {
  assert.equal(chooseLanguage("Рудаки ки буд?"), "tg")
  assert.equal(chooseLanguage("Rudaki ki bud?"), "tg")
  assert.equal(chooseLanguage("Кто такой Рудаки?"), "ru")
  assert.equal(chooseLanguage("Who was Rudaki?"), "en")
})
test("ordinary English and Russian words are not turned into Tajik glossary words", () => {
  assert.deepEqual(ids("Tell me about joy"), ["caravan-of-life"]) // the poem on joy, not the word ҷӯй
  for (const query of ["The boy next door", "Who was Attar of Nishapur?", "a bud in my yard"]) {
    assert.equal(restoreTajik(query), null, query)
    assert.deepEqual(ids(query), [], query)
  }
  for (const query of ["Кто такой Бозор Собир?", "Какая погода в Душанбе?", "Аттор ки буд?", "Gulrukhsor ki bud?", "Сотим Улуғзода ки буд?", "Зимистон кай меояд?"]) {
    assert.deepEqual(ids(query), [], query)
  }
})
test("requests to explain or tell work in each reading language", () => {
  assert.deepEqual(ids("О чём рассказывает «Гулистан»?"), ["golestan"])
  assert.deepEqual(ids("درباره ی گلستان سعدی توضیح بده"), ["golestan", "saadi"])
  assert.deepEqual(ids("Расскажи о Саади"), ["saadi"])
  assert.deepEqual(ids("Дар бораи «Гулистон» нақл кунед"), ["golestan"])
})
test("two catalog names joined by a conjunction return both records", () => {
  assert.deepEqual(ids("Рӯдакӣ ва Бухоро чӣ робита доранд?").sort(), ["bukhara", "rudaki"])
  assert.deepEqual(ids("Tell me about Rudaki and read me his Muliyan poem.").sort(), ["muliyan-poem", "rudaki"])
  assert.deepEqual(ids("Расскажи о Саади и его книге «Гулистан».").sort(), ["golestan", "saadi"])
})
test("a word inside a title does not replace the titled poem, and a word is answered with its poem", () => {
  for (const title of ["Бӯи ҷӯи Мӯлиён", "Бӯйи ҷӯйи Мӯлиён"]) { // both spellings are in use
    assert.deepEqual(ids(title), ["muliyan-poem"])
    assert.deepEqual(ids(`What does ҷӯй mean in ${title}?`), ["word-juy", "muliyan-poem"])
  }
})
test("a Persian title typed as two words still names the book, and a question about its writer adds the writer", () => {
  assert.deepEqual(ids("شاه نامه را چه کسی سروده است؟"), ["shahnama", "ferdowsi"])
})
test("restoration never changes a question that already found records", () => {
  const typed = "Шеъри Рӯдакиро фаҳмонед"
  assert.deepEqual(ids(typed), ["muliyan-poem", "rudaki"])
})
test("neither restoration nor a conjunction weakens a refusal", () => {
  for (const query of ["Бухоро обу ҳаво чӣ гуна аст", "Нархи нон дар Бухоро чанд аст", "What did Rudaki and Saadi say about bitcoin",
    "Did Rudaki and Saadi visit London", "Rudaki and Bukhara weather"]) assert.deepEqual(ids(query), [], query)
})
test("Latin “dar borai” reads as “дар бораи” and “он” may open a Tajik question", () => {
  assert.deepEqual(ids("Maqol dar borai chashm"), ids("Мақол дар бораи чашм"))
  assert.deepEqual(ids("Он калимаи гавхар чи маъно дорад"), ["word-gawhar"])
})
test("one accidental Tajik-looking word does not switch an English answer to Tajik", () => {
  for (const query of ["Tai chi classes", "Bud Light price", "Dar es Salaam hotels", "Az Alkmaar score"]) assert.equal(chooseLanguage(query), "en", query)
})
