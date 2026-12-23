// Conversations: what “he”, “it”, “ӯ”, “ин”, “او” and “это” point at, in four languages and in chat spelling.
import assert from "node:assert/strict"
import test from "node:test"
import { chooseLanguage, plan } from "../src/catalog.mjs"

const after = (focus, query) => plan(query, { previous: { focus, records: [focus] } })
const ids = result => result.matches.map(record => record.id)

test("the writer of the last poem is found in every language", () => {
  for (const query of ["Who wrote it?", "Who is the author?", "Кто это написал?", "А кто автор?", "Онро кӣ навиштааст?", "Муаллифаш кист?",
    "چه کسی آن را نوشت؟", "نویسنده‌اش کیست؟", "ki navishtaast?"]) assert(ids(after("bani-adam", query)).includes("saadi"), query)
})
test("the meaning of the last poem is found in every language", () => {
  for (const query of ["What is this poem about?", "What does it teach?", "О чём это стихотворение?", "Что это значит?", "Ин дар бораи чист?", "Маънояш чист?",
    "معنی آن چیست؟", "دربارهٔ چیست؟"]) assert.deepEqual(ids(after("bani-adam", query)), ["bani-adam"], query)
})
test("“he” is the poet, also after a question about the book", () => {
  for (const query of ["When did he die?", "Когда он умер?", "Ӯ кай вафот кард?", "او کی درگذشت؟", "u kay vafot kard?"]) assert.deepEqual(ids(after("rudaki", query)), ["rudaki"], query)
  for (const query of ["Read me his poem", "Покажи его стихи", "Шеърашро нишон деҳ", "شعرش را بخوان"]) assert(ids(after("rudaki", query)).includes("muliyan-poem"), query)
  assert.deepEqual(ids(after("safarnama", "u ki bud?")), ["nosir-khusrav"])
})
test("a fact that is missing stays missing in a follow-up", () => {
  for (const query of ["Where is he buried?", "Где он похоронен?", "Қабри ӯ дар куҷост?", "آرامگاه او کجاست؟"]) {
    assert.equal(after("bedil", query).why, "fact:grave", query)
    assert.deepEqual(ids(after("rudaki", query)), ["rudaki"], query)
  }
})
test("a new subject does not lean on the last answer", () => {
  for (const query of ["Is it going to rain?", "Who wrote Hamlet?", "Кто автор «Войны и мира»?", "Кто президент?", "Обу ҳаво чӣ хел аст?", "چه کسی هملت را نوشت؟"]) assert.deepEqual(ids(after("bani-adam", query)), [], query)
  assert.deepEqual(ids(after("rudaki", "Who was Saadi?")), ["saadi"])
})
test("the last answer can be repeated in another language, and another record of its kind can be asked for", () => {
  for (const [query, lang] of [["Translate it into Russian", "ru"], ["Инро ба англисӣ тарҷума кун", "en"], ["Переведи это на английский", "en"], ["این را به انگلیسی ترجمه کن", "en"], ["А по-таджикски?", "tg"]]) {
    assert.deepEqual(ids(after("one-hand", query)), ["one-hand"], query)
    assert.equal(chooseLanguage(query), lang, query)
  }
  for (const query of ["Another proverb please", "Ещё одну пословицу", "Боз як мақол нишон деҳ"]) assert.deepEqual(ids(after("one-hand", query)), ["drop-by-drop"], query)
})
test("without an earlier answer such questions are not guessed", () => {
  for (const query of ["Who wrote it?", "Кто автор?", "Кӣ навиштааст?", "Кай вафот кардааст?", "Маънояш чист?"]) assert.deepEqual(ids(plan(query)), [], query)
})
test("part of a word is not mistaken for a question about family, price or the guide", () => {
  for (const [query, first] of [["Как понимать стихотворение «Бани Адам»?", "bani-adam"], ["Какие материалы есть о Рудаки?", "rudaki"], ["What is this book by Nasir Khusraw?", "safarnama"],
    ["What role did Rudaki play at the court?", "rudaki"], ["رودکی چه کار می‌کرد؟", "rudaki"], ["What does the poem Bani Adam teach?", "bani-adam"]]) assert.equal(ids(plan(query))[0], first, query)
  assert.equal(plan("Who was Rudaki's father?").why, "fact:family")
  for (const query of ["What is this site?", "Who are you?", "Шумо чӣ кор карда метавонед?", "что ты умеешь?"]) assert.equal(plan(query).why, "greeting", query)
})
test("“What did he write?” shows the works", () => {
  for (const query of ["What did Saadi write?", "Что написал Саади?", "Саъдӣ чӣ навиштааст?", "سعدی چه نوشت؟"]) assert.deepEqual(ids(plan(query)).slice(0, 2).sort(), ["bani-adam", "golestan"], query)
})
