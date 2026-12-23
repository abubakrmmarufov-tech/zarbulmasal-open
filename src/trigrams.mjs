// Similarity by spelling: every record and the question are compared by the three-letter pieces of their words.
// It knows nothing about meaning. The search uses it as a second opinion on its best result.
import { records } from "../data/corpus.mjs"
import { words } from "./words.mjs"

const piecesOf = text => words(text).flatMap(word => {
  const padded = `_${word}_`
  return Array.from({ length: padded.length - 2 }, (_, i) => padded.slice(i, i + 3))
})
const countsOf = list => list.reduce((counts, item) => counts.set(item, (counts.get(item) || 0) + 1), new Map())

const counted = records.map(({ title, description, excerpt = {} }) => countsOf(piecesOf([title, description, excerpt].flatMap(texts => Object.values(texts)).join(" "))))
const holders = countsOf(counted.flatMap(counts => [...counts.keys()]))
const vectorOf = counts => new Map([...counts].map(([piece, n]) => [piece, (1 + Math.log(n)) * (Math.log((records.length + 1) / ((holders.get(piece) || 0) + 1)) + 1)]))
const lengthOf = vector => Math.hypot(...vector.values())
const vectors = counted.map(vectorOf), lengths = vectors.map(lengthOf)

// The records whose spelling is closest to the question, best first.
export function mostSimilar(query, size) {
  const asked = vectorOf(countsOf(piecesOf(query)))
  return records.map((record, i) => ({ record, score: [...asked].reduce((sum, [piece, value]) => sum + value * (vectors[i].get(piece) || 0), 0) / lengths[i] }))
    .filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, size).map(({ record }) => record)
}
