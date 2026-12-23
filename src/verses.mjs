// Recognizes a verse or a proverb typed from memory, in any of its four languages and spellings:
// “in qofilai umr ajab meguzarad” is Khayyam's caravan.
import { records } from "../data/corpus.mjs"
import { furtherLines } from "../data/lines.mjs"
import { soundKeys } from "./tajik-input.mjs"
import { stem, words } from "./words.mjs"

const fewestWords = 3
const enough = 0.75
const enoughOfLongLine = 0.65 // five words or more

const texts = records.flatMap(record => [...Object.values(record.excerpt || {}), ...(furtherLines[record.id] || []).flat()].map(text => {
  const all = words(text)
  return { record, stems: new Set(all.map(stem)), sounds: new Set(all.flatMap(soundKeys)) }
}))

const quotation = /[«“"„]([^«»“”„"]{8,})[»”“"]/gu

// A line in quotation marks is looked up without the words around it.
export function rememberedVerse(query) {
  for (const [, quote] of query.matchAll(quotation)) {
    const found = findVerse(quote)
    if (found) return found
  }
  return findVerse(query)
}

function findVerse(query) {
  const typed = [...new Set(words(query))]
  if (typed.length < fewestWords) return undefined
  const latin = typed.every(word => /^[a-z0-9]+$/u.test(word))
  const scored = texts.map(({ record, stems, sounds }) => {
    const known = typed.filter(word => stems.has(stem(word)) || (latin && soundKeys(word).some(key => sounds.has(key))))
    return { record, share: known.length / typed.length, known: known.length, long: known.filter(word => word.length > 3).length }
  }).filter(item => item.known >= fewestWords && item.long >= 2 && item.share >= (typed.length > 4 ? enoughOfLongLine : enough))
  return scored.sort((a, b) => b.share - a.share || b.known - a.known)[0]?.record
}
