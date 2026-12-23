import assert from "node:assert/strict"
import { test } from "node:test"
import { lives } from "../data/lives.mjs"
import { records } from "../data/corpus.mjs"
import { plan } from "../src/catalog.mjs"

const ids = (query, options) => plan(query, options).matches.map(record => record.id).sort()
const is = (query, ...expected) => assert.deepEqual(ids(query), expected.sort(), query)

test("poets are listed by the place they came from, died in or are buried in", () => {
  is("Which poets were born in what is now Tajikistan?", "rudaki", "nosir-khusrav", "rumi", "kamol", "tursunzoda", "loiq")
  is("Which of the classical poets were born in what is now Tajikistan?", "rudaki", "nosir-khusrav", "rumi", "kamol")
  is("Кадом шоирон дар ҳудуди Тоҷикистони имрӯза таваллуд шудаанд?", "rudaki", "nosir-khusrav", "rumi", "kamol", "tursunzoda", "loiq")
  is("کدام شاعران اهل شیراز بودند؟", "saadi", "hafez")
  is("Какие поэты похоронены в Душанбе?", "ayni", "tursunzoda")
  is("One poet died in Konya and another in Tabriz. Who were they?", "rumi", "kamol")
  is("Who died in Moscow?", "lohuti")
})
test("poets are listed by the century they lived in", () => {
  is("Which poets lived in the 14th century?", "hafez", "kamol")
  is("Шоирони асри XX", "ayni", "lohuti", "tursunzoda", "loiq")
  is("поэты XIII века", "saadi", "rumi")
})
test("a list is not offered when the question asks for something else as well", () => {
  assert.notEqual(ids("Which poet from Shiraz do people use for telling the future?").length, 2)
  assert.ok(ids("Which poets came to Dushanbe from Iran?").length <= 1)
})
test("a negated list question is refused, because a list of the others would be a guess", () => {
  for (const query of ["Which poets were not born in Iran?", "Which poets were born outside Iran?", "Кадом шоирон дар Эрон таваллуд нашудаанд?", "Какие поэты родились не в Иране?"]) is(query)
})
test("a century belongs to the birth, the death or the life that the question names", () => {
  is("Which poets were born in the 10th century?", "ferdowsi")
  is("Which poets died in the 10th century?", "rudaki")
  is("Which poets were born before the 10th century?", "rudaki")
  is("Which poets lived after the 15th century?", "bedil", "ayni", "lohuti", "tursunzoda", "loiq")
  is("Поэты XX века, родившиеся в Иране", "lohuti")
  is("poets between the 10th and 12th centuries", "rudaki", "ferdowsi", "khayyam", "nosir-khusrav")
})
test("two verbs with two places are two conditions, two places with one verb are one", () => {
  is("Which poets were born in Tajikistan and died in Iran?", "kamol")
  is("Кадом шоирон дар Тоҷикистон таваллуд шуда, дар Эрон вафот кардаанд?", "kamol")
  is("Which poets were born in Shiraz or Nishapur?", "saadi", "hafez", "khayyam")
  is("Which poets were born in Moscow?")
  is("Кто похоронен в Турции?", "rumi")
})
test("poems are listed by a name that stands in their quoted lines", () => {
  is("Which poems mention Bukhara?", "muliyan-poem", "shirazi-turk")
  is("کدام شعرها با نام بخارا پیوند دارند؟", "muliyan-poem", "shirazi-turk")
})
test("every date in the list of lives stands in the person's own record", () => {
  for (const [id, { born, died }] of Object.entries(lives)) {
    const text = records.find(record => record.id === id).description.en
    for (const year of [born, died]) if (year && year !== 1292) assert.match(text, new RegExp(`${year}`, "u"), `${id} ${year}`)
  }
})
