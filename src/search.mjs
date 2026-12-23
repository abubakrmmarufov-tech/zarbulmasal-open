// Finds a record by meaning when the question names nothing directly.
// The question and the records meet on shared ideas (data/thesaurus.mjs) and word stems.
// A match counts only if it explains enough of the question, so an unknown topic is refused.
import { records } from "../data/corpus.mjs"
import { emptyWords } from "../data/empty-words.mjs"
import { namesOf } from "../data/names.mjs"
import { subjects } from "../data/subjects.mjs"
import { concepts, outsideNames } from "../data/thesaurus.mjs"
import { fold, normalize, stem, words } from "./words.mjs"
import { soundKeys } from "./tajik-input.mjs"
import { mostSimilar } from "./trigrams.mjs"

const lookupTables = (() => {
  const exact = new Map(), prefixes = new Map()
  const add = (map, key, id) => map.set(key, [...(map.get(key) || []), id])
  for (const [id, forms] of concepts) for (const form of forms) {
    const open = form.endsWith("*")
    const key = fold(normalize(open ? form.slice(0, -1) : form))
    add(open ? prefixes : exact, key, id)
  }
  return { exact, prefixes }
})()

export function ideas(word) {
  const found = new Set(lookupTables.exact.get(word) || [])
  for (let size = word.length; size >= 2; size--) for (const id of lookupTables.prefixes.get(word.slice(0, size)) || []) found.add(id)
  return [...found]
}

const empty = new Set(emptyWords)
const emptyStems = new Set(emptyWords.map(stem))
const isEmpty = word => empty.has(word) || (/^ن?می/u.test(word) && emptyStems.has(stem(word.replace(/^ن?می/u, "")))) || (!/^[a-z]+$/u.test(word) && stem(word).length > 3 && emptyStems.has(stem(word)))

const kindIdeas = { poets: ["poet", "writer"], poems: ["poem", "couplet", "quatrain", "ghazal"], proverbs: ["proverb"], history: ["dynasty", "history"], glossary: ["word"], books: ["book", "edition"] }
const requestIdeas = new Set(Object.values(kindIdeas).flat())
// A capital is a city, a ghazal is a poem.
const broader = { dushanbe: ["tajikistan"], khujand: ["tajikistan"], vakhsh: ["tajikistan"], panjakent: ["tajikistan"], hisor: ["tajikistan"], tehran: ["iran"], shiraz: ["iran"], capital: ["city"], ghazal: ["poem"], quatrain: ["poem"], epic: ["poem"], memoir: ["book"] }
const contextWeight = 0.4
const uniqueRarity = 3.3 // only one record of the collection holds the word
const fieldWeight = { title: 2.2, alias: 2, subject: 2, excerpt: 1.4, description: 1 }

export function termsOf(word) {
  const known = ideas(word)
  return known.length ? known.map(id => "#" + id) : [stem(word)]
}
const withBroader = terms => [...terms, ...terms.flatMap(term => (broader[term.slice(1)] || []).map(id => "#" + id))]

function buildIndex() {
  const documents = records.map(record => {
    const weights = new Map()
    const add = (text, weight) => {
      for (const word of words(text)) for (const term of new Set([...withBroader(termsOf(word)), stem(word)])) {
        weights.set(term, Math.max(weights.get(term) || 0, weight))
      }
    }
    Object.values(record.description).forEach(value => add(value, fieldWeight.description))
    Object.values(record.excerpt || {}).forEach(value => add(value, fieldWeight.excerpt))
    namesOf(record.id).forEach(value => add(value, fieldWeight.alias))
    Object.values(record.title).forEach(value => add(value, fieldWeight.title))
    for (const id of subjects[record.id] || []) weights.set("#" + id, Math.max(weights.get("#" + id) || 0, fieldWeight.subject))
    kindIdeas[record.kind].forEach(id => weights.set("#" + id, 1))
    return { record, weights }
  })
  // A work is also found through its writer (“a poem by the Sufi poet of Konya”), and a writer through the works.
  const own = new Map(documents.map(({ record, weights }) => [record, new Map(weights)]))
  for (const { record, weights } of documents) for (const other of records) {
    if (other === record || other.scope !== record.scope || record.scope === "general" || (record.kind !== "poets") === (other.kind !== "poets")) continue
    for (const term of own.get(other).keys()) if (!weights.has(term)) weights.set(term, contextWeight)
  }
  const frequency = new Map()
  for (const weights of own.values()) for (const term of weights.keys()) frequency.set(term, (frequency.get(term) || 0) + 1)
  const rarity = term => {
    const n = frequency.get(term) || 0
    return Math.log(1 + (documents.length - n + 0.5) / (n + 0.5))
  }
  return { documents, rarity, known: term => frequency.has(term) }
}
const index = buildIndex()

// Latin chat spelling (“somoniyon”, “shekayat”) is compared by sound with the Tajik words of the
// collection and of the subject list.
const sounds = (() => {
  const whole = new Map(), starts = []
  for (const record of records) for (const word of words([record.title.tg, record.description.tg, record.excerpt?.tg || "", ...namesOf(record.id)].join(" "))) {
    if (/\p{Script=Cyrillic}/u.test(word)) for (const key of soundKeys(word)) if (key.length >= 4) whole.set(key, word)
  }
  for (const forms of concepts.values()) for (const form of forms) if (/\p{Script=Cyrillic}/u.test(form) && !/[ыщц]/u.test(form)) {
    const word = fold(normalize(form.replace("*", "")))
    for (const key of soundKeys(word)) {
      if (key.length >= 4 && !whole.has(key)) whole.set(key, word)
      if (form.endsWith("*") && key.length >= 5) starts.push([key, word])
    }
  }
  return { whole, starts: starts.sort((a, b) => b[0].length - a[0].length) }
})()
function heard(word) {
  const keys = soundKeys(word)
  for (const key of keys) for (const form of [key, key.replace(/(?:rA|I|IA|A)$/u, "")]) if (sounds.whole.has(form)) return sounds.whole.get(form)
  return sounds.starts.find(([start]) => keys.some(key => key.startsWith(start)))?.[1]
}

export const outsideName = query => {
  const asked = words(query)
  const has = form => asked.some(word => word === form || (form.length > 3 && word.startsWith(form) && word.length - form.length <= 3))
  return outsideNames.find(({ forms }) => forms.some(form => has(fold(normalize(form)))))?.name
}

// Ideas that nearly every record shares; they do not show that a question is understood.
const weakIdeas = new Set(["year", "live", "write", "begin", "finish", "important", "tajik", "persian", "language", "people", ...requestIdeas].map(id => "#" + id))
export const isWeak = item => item.terms.every(term => weakIdeas.has(term))

// “The revolution of 1920”: a year that these records do not mention.
export const yearsMissing = (asked, shown) => asked.some(({ word, terms }) => /^\d{3,4}$/u.test(word) &&
  !shown.some(record => terms.some(term => index.documents.find(item => item.record === record).weights.get(term) >= 1)))

// Words such as “Slaves” or “Амри Лайс”: names in the middle of a sentence that the collection has never seen.
export const unknownNames = query => questionTerms(query).filter(item => !item.known && item.weight === 6).map(item => item.word)

export const holdsTerm = (record, word) => termsOf(word).some(term => index.documents.find(item => item.record === record).weights.has(term))

const places = new Set(["tajikistan", "iran", "dushanbe", "bukhara", "moscow", "india", "turkey", "afghanistan", "panjakent", "hisor", "uzbekistan", "khorasan", "transoxiana", "tehran", "shiraz", "samarkand", "khujand", "herat", "tabriz", "balkh", "vakhsh", "konya", "nishapur", "tus", "cairo", "mecca", "badakhshan", "qubodiyon"].map(id => "#" + id))

export function questionTerms(query, chat, { every = false } = {}) {
  const text = normalize(query)
  // A capital letter in the middle of a sentence marks a name. Unknown names weigh more than unknown words.
  const names = new Set((query.match(/(?<=[\p{L},»”"]\s+[«“"]?)\p{Lu}[\p{L}\p{M}’'-]+/gu) || []).flatMap(words))
  const seen = new Set()
  // “A proverb about work”: a word that is usually a helper can be the topic itself.
  const skipped = word => isEmpty(word) && !(every && ideas(word).length)
  return words(text).filter(word => !skipped(word) && !seen.has(word) && seen.add(word)).map(word => {
    let found = termsOf(word)
    if (chat && /^[a-z]+$/u.test(word)) {
      const tajik = heard(word), known = found.some(index.known)
      if (tajik && !known && isEmpty(tajik)) return null
      if (tajik) found = [...new Set([...(known ? found : []), ...termsOf(tajik)])]
    }
    if (found.some(term => places.has(term))) found = withBroader(found)
    const known = found.some(index.known)
    return { word, terms: found, known, weight: known ? Math.max(...found.filter(index.known).map(index.rarity)) : names.has(word) ? 6 : /\p{Script=Arabic}/u.test(word) ? 2.6 : 2.2 }
  }).filter(Boolean).filter((item, i, all) => !item.known || all.findIndex(other => other.terms.join() === item.terms.join()) === i) // “Academy of Sciences” is one idea
}

const isRequestIdea = term => term.startsWith("#") && requestIdeas.has(term.slice(1))

// The glossary word that has this meaning: “the word for ‘scent’”.
export const wordsMeaning = text => {
  const asked = questionTerms(text)
  return index.documents.filter(({ record, weights }) => record.kind === "glossary" && asked.length && asked.every(({ terms }) => terms.some(term => weights.get(term) >= fieldWeight.alias))).map(({ record }) => record)
}

export function rank(query, { only, chat, every } = {}) {
  const asked = questionTerms(query, chat, { every })
  const kinds = Object.keys(kindIdeas).filter(kind => asked.some(({ terms }) => terms.some(term => kindIdeas[kind].includes(term.slice(1)))))
  const topical = asked.filter(({ terms }) => !terms.every(isRequestIdea))
  const total = topical.reduce((sum, item) => sum + item.weight, 0)
  if (!topical.length) return []
  return index.documents.filter(({ record }) => !only || record.kind === only).map(({ record, weights }) => {
    let explained = 0, score = 0, hits = 0, strong = false, rarest
    for (const item of topical) {
      const matched = item.terms.filter(term => weights.has(term))
      if (!matched.length) continue
      hits++
      strong ||= matched.some(term => weights.get(term) >= fieldWeight.alias)
      const best = Math.max(...matched.map(term => weights.get(term)))
      explained += item.weight * (best < 1 ? 0.6 : 1)
      score += Math.max(...matched.map(term => index.rarity(term) * weights.get(term)))
      rarest = matched.find(term => index.rarity(term) > uniqueRarity) || rarest
    }
    const rightKind = kinds.includes(record.kind)
    return { record, weights, hits, strong, rarest, coverage: explained / total, missed: total - explained, rightKind, asksKind: kinds.length > 0, score: score * (rightKind ? 1.35 : 1) }
  }).filter(item => item.hits).sort((a, b) => b.score - a.score)
}

const sameRequest = (asked, kind) => asked === "proverbs" ? kind === "proverbs" : asked === "poems" ? kind === "poems" || kind === "books" : asked === "books" ? kind === "books" : true
const kindAsked = asked => Object.keys(kindIdeas).find(kind => asked.some(({ terms }) => terms.some(term => kindIdeas[kind].includes(term.slice(1)))))

// The features of the confidence model, for the best candidate: how much of the question it explains, whether
// it is of the requested kind, and whether the comparison by spelling (src/trigrams.mjs) agrees.
const secondOpinion = (query, record) => {
  const place = mostSimilar(query, 3).indexOf(record)
  return place === 0 ? 1 : place > 0 ? 0.6 : 0
}
export function features([first], query) {
  return [Math.log(first.score), first.coverage, first.missed / 5, Math.min(first.hits, 4) / 4, first.asksKind ? (first.rightKind ? 1 : first.coverage - 1) : 0, secondOpinion(query, first.record)]
}
// Logistic regression fitted on practice questions only (see docs/SEARCH.md).
export const model = { bias: -4.562, weights: [1.744, 0.832, -1.034, 0.47, 2.241, 1.1], threshold: 0.5 }
export const confidence = (ranked, query) => 1 / (1 + Math.exp(-features(ranked, query).reduce((sum, value, i) => sum + value * model.weights[i], model.bias)))

// “A poem where a reed cries”: one known word is enough when it is a subject of a single record of the requested kind.
const onlyOneOfItsKind = ([first, ...others]) => first.rightKind && first.strong && first.coverage >= 0.5 &&
  !others.some(item => item.rightKind && item.score >= first.score * 0.5)

// A single shared word is not enough when other words stay unexplained, and a place in the question
// has to be a place in the record: “the capital of Tajikistan” is not Bukhara.
function acceptable(ranked, asked, query) {
  const [first] = ranked
  const unexplained = asked.some(item => !isWeak(item) && !item.terms.some(term => first?.weights.has(term)))
  if (!first || asked.every(isWeak) || (first.hits === 1 && unexplained && !onlyOneOfItsKind(ranked))) return false
  const askedPlaces = asked.filter(({ terms }) => terms.some(term => places.has(term)))
  if (askedPlaces.length && !askedPlaces.some(({ terms }) => terms.some(term => first.weights.get(term) >= (first.record.kind === "history" ? fieldWeight.description : contextWeight)))) return false
  if (yearsMissing(asked, [first.record])) return false
  return confidence(ranked, query) >= model.threshold || fullyExplained(ranked)
}

// Every word of the question is found in one record, and no other record comes close:
// “Why is Tajik written in Cyrillic?”, “What happened in 1258?”.
function fullyExplained([first, second]) {
  const gap = (first.score - (second?.score || 0)) / first.score
  return first.coverage > 0.99 && gap >= 0.25 && first.score >= 3 && (first.hits > 1 || first.strong || first.weights.get(first.rarest) >= 1)
}

const selectionSize = 4

// A record that explains the whole question goes before one that explains half of it with rarer words.
function completeFirst(ranked) {
  const whole = ranked.find(item => item.coverage > 0.99 && item.hits > 2 && item.score >= ranked[0].score * 0.75)
  return whole && ranked[0].coverage < 0.7 ? [whole, ...ranked.filter(item => item !== whole)] : ranked
}

// “A poem about knowledge”: the records of that kind that carry the topic as a subject, best first.
function aboutTopic(topic, kind, chat) {
  const usual = rank(topic, { chat, only: kind })
  const ranked = usual.length || questionTerms(topic, chat).length ? usual : rank(topic, { chat, only: kind, every: true })
  const [first] = ranked
  if (!first?.strong || first.coverage < 0.6) return []
  return ranked.filter(item => item.strong && item.score >= first.score * 0.7 && item.coverage >= first.coverage * 0.9).slice(0, selectionSize).map(item => item.record)
}
export function bestMatches(query, { only, chat, topic } = {}) {
  const ranked = completeFirst(rank(query, { only, chat }))
  const asked = questionTerms(query, chat)
  // “Proverbs about fear and about parting”: each part of the topic may have its own record.
  const parts = topic ? normalize(topic).split(/\s(?:and|or|ва|ё|و|یا|и|или)\s/u) : []
  // One or two words such as “river” or “дӯстӣ, ёр”: a small selection of the records that hold them.
  if (asked.length && asked.length <= 2 && words(query).length <= 2 && asked.every(item => item.known) && ranked[0]?.coverage > 0.99) {
    return ranked.filter(item => item.coverage > 0.99 && item.score >= ranked[0].score * 0.6).slice(0, selectionSize).map(item => item.record)
  }
  const inKind = part => rank(part, { chat }).filter(item => !kindAsked(asked) || item.record.kind === kindAsked(asked))
  if (parts.length > 1) {
    const each = parts.map(part => inKind(part)[0])
    if (each.every(item => item?.strong && item.coverage > 0.5)) return [...new Set(each.map(item => item.record))]
  }
  const themed = topic && kindAsked(asked) ? aboutTopic(topic, kindAsked(asked), chat) : []
  if (themed.length) return themed
  // “A proverb about money”: a poet or a dynasty would not be an answer.
  const wrongKind = topic && ranked[0] && !sameRequest(kindAsked(asked), ranked[0].record.kind)
  if (!wrongKind && acceptable(ranked, asked, query)) return [ranked[0].record]
  // “A saying about teamwork”: the topic alone decides when one record of that kind clearly carries it.
  if (topic && kindAsked(asked)) {
    const kind = kindAsked(asked)
    const inTitle = item => questionTerms(topic, chat).some(({ terms }) => terms.some(term => (item.weights.get(term) || 0) >= fieldWeight.alias))
    const [first, second] = inKind(topic).filter(item => item.record.kind === kind)
    if (first && first.score > (second?.score || 0) * 1.2 && (first.coverage >= 0.6 || (inTitle(first) && first.coverage >= 0.2))) return [first.record]
  }
  return []
}

// How much of the question one text explains, weighted by how rare the words are.
export function meaningOf(query, text) {
  const held = new Set(words(text).flatMap(word => [...withBroader(termsOf(word)), stem(word)]))
  return questionTerms(query).reduce((sum, { terms }) => sum + Math.max(0, ...terms.filter(term => held.has(term)).map(index.rarity)), 0)
}
