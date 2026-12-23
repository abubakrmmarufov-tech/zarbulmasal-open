// The sentence of a record that is closest to the question, so that the reader sees the answer at once.
import { askedFacts } from "./facts.mjs"
import { namedRecords } from "./rules.mjs"
import { meaningOf } from "./search.mjs"
import { sentences } from "./sentences.mjs"
import { normalize } from "./words.mjs"

const clearLead = 1.25
const lifeSpan = /\((?:[^()\d]*)\d{3,4}\s?[–-]\s?\d{3,4}/u
const says = {
  birth: /\bborn\b|таваллуд|زاده شد|родил/u,
  death: /\bdied\b|даргузашт|درگذشت|умер/u,
  grave: /buried|\bgrave\b|mausoleum|\btomb\b|shrine|ба хок|мақбара|оромгоҳ|қабр|به خاک|آرامگاه|گور|похорон|мавзоле|могил|гробниц/u
}

// “When did Rudaki die?” is answered by “(about 858–941)”, “Where is he buried?” by the sentence about the grave.
function factSentence(facts, parts) {
  const first = test => parts.findIndex(test)
  if (facts.includes("finder")) return first(part => /credited|муайян кард|نسبت می‌دهند|установил/u.test(part))
  if (facts.includes("grave")) return first(part => says.grave.test(part))
  for (const [fact, base] of [["birthPlace", "birth"], ["deathPlace", "death"]]) if (facts.includes(fact)) return first(part => says[base].test(part))
  for (const fact of ["birth", "death"]) if (facts.includes(fact)) {
    const dated = first(part => says[fact].test(part) && /\d{3,4}/u.test(part))
    return dated >= 0 ? dated : first(part => lifeSpan.test(part))
  }
  return facts.includes("age") ? first(part => lifeSpan.test(part)) : -1
}

// Returns the position of that sentence, or -1 when no sentence stands out.
export function closestSentence(query, text) {
  const parts = sentences(text)
  if (parts.length < 2) return -1
  const fact = factSentence(askedFacts(normalize(query)), parts.map(normalize))
  if (fact >= 0) return fact
  // The names in the question are in every sentence of the record, so only the other words count.
  const asked = namedRecords(query).reduce((rest, { matched }) => rest.replaceAll(matched, "  "), ` ${normalize(query).match(/[\p{L}\p{M}\p{N}]+/gu)?.join("  ") || ""} `)
  const scores = parts.map(part => meaningOf(asked, part))
  const [best, next] = [...scores].sort((a, b) => b - a)
  return best > 0 && best >= next * clearLead ? scores.indexOf(best) : -1
}
