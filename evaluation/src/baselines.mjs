// Standard retrieval baselines over the same records and the same four-language text.
// Dependency-free so that a jury member can read and rerun every line.
const lower = text => text.normalize("NFKC").toLowerCase()
const words = text => lower(text).match(/[\p{L}\p{M}\p{N}]+/gu) || []
const grams = text => words(text).flatMap(word => {
  const padded = `_${word}_`
  return padded.length < 3 ? [padded] : Array.from({ length: padded.length - 2 }, (_, i) => padded.slice(i, i + 3))
})
const textOf = record => [...Object.values(record.title), ...Object.values(record.description),
  ...Object.values(record.excerpt || {})].join(" ")

export function titleMatch(records) {
  const names = records.map(record => ({ id: record.id, titles: Object.values(record.title).map(title => words(title).join(" ")) }))
  return query => {
    const text = ` ${words(query).join(" ")} `
    return names.filter(item => item.titles.some(title => text.includes(` ${title} `))).map(item => item.id)
  }
}

function ranked(records, score, { threshold, top }) {
  return query => records.map((record, i) => ({ id: record.id, score: score(query, i) }))
    .filter(item => item.score > 0 && item.score >= threshold)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, top).map(item => item.id)
}

function counts(list) {
  const map = new Map()
  for (const item of list) map.set(item, (map.get(item) || 0) + 1)
  return map
}

export function bm25(records, options, { k1 = 1.5, b = 0.75 } = {}) {
  const docs = records.map(record => words(textOf(record)))
  const tf = docs.map(counts)
  const average = docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length
  const idf = term => {
    const n = tf.filter(map => map.has(term)).length
    return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))
  }
  return ranked(records, (query, i) => [...new Set(words(query))].reduce((sum, term) => {
    const f = tf[i].get(term) || 0
    return f ? sum + idf(term) * f * (k1 + 1) / (f + k1 * (1 - b + b * docs[i].length / average)) : sum
  }, 0), options)
}

export function trigramCosine(records, options) {
  const tf = records.map(record => counts(grams(textOf(record))))
  const idf = gram => Math.log((records.length + 1) / (tf.filter(map => map.has(gram)).length + 1)) + 1
  const vector = map => new Map([...map].map(([gram, n]) => [gram, (1 + Math.log(n)) * idf(gram)]))
  const norm = vec => Math.sqrt([...vec.values()].reduce((sum, value) => sum + value * value, 0))
  const docs = tf.map(vector)
  const norms = docs.map(norm)
  const cache = new Map()
  return ranked(records, (query, i) => {
    if (!cache.has(query)) { const vec = vector(counts(grams(query))); cache.set(query, { vec, size: norm(vec) || 1 }) }
    const { vec, size } = cache.get(query)
    let dot = 0
    for (const [gram, value] of vec) dot += value * (docs[i].get(gram) || 0)
    return dot / (size * norms[i])
  }, options)
}
