// The sentence of a record that is closest to the question, so that the reader sees the answer at once.
import { namedRecords } from "./rules.mjs"
import { meaningOf } from "./search.mjs"
import { sentences } from "./sentences.mjs"
import { normalize } from "./words.mjs"

const clearLead = 1.25

// Returns the position of that sentence, or -1 when no sentence stands out.
export function closestSentence(query, text) {
  const parts = sentences(text)
  if (parts.length < 2) return -1
  // The names in the question are in every sentence of the record, so only the other words count.
  const asked = namedRecords(query).reduce((rest, { matched }) => rest.replaceAll(matched, "  "), ` ${normalize(query).match(/[\p{L}\p{M}\p{N}]+/gu)?.join("  ") || ""} `)
  const scores = parts.map(part => meaningOf(asked, part))
  const [best, next] = [...scores].sort((a, b) => b - a)
  return best > 0 && best >= next * clearLead ? scores.indexOf(best) : -1
}
