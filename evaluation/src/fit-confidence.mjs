// Fits the small confidence model of v0.4: should the best search result be shown, or should the question be refused?
// Logistic regression on 6 features, trained only on practice questions that name no record directly.
// Each set of practice questions is left out once, so its score comes from a model that never saw that set.
// Usage: node src/fit-confidence.mjs --repo <v0.4 checkout> [--show]
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL, fileURLToPath } from "node:url"
import { parse } from "./metrics.mjs"

const repo = resolve(process.argv[process.argv.indexOf("--repo") + 1])
const root = fileURLToPath(new URL("..", import.meta.url))
const load = path => import(pathToFileURL(resolve(repo, path)).href)
const [{ rank, features, outsideName }, { namedRecords }, { restoreTajik }] = await Promise.all(
  [load("src/search.mjs"), load("src/rules.mjs"), load("src/tajik-input.mjs")])

const rows = parse(await readFile(resolve(root, "data/dev-v0.4.jsonl"), "utf8")).flatMap(item => {
  const restored = restoreTajik(item.query)
  if (item.first || namedRecords(item.query).length || (restored && namedRecords(restored.text).length) || outsideName(item.query)) return []
  const ranked = rank(item.query, { chat: Boolean(restored) })
  if (!ranked.length) return []
  const top = ranked[0].record.id
  return [{ item, top, x: features(ranked, item.query), y: [...item.required, ...item.acceptable].includes(top) ? 1 : 0 }]
})
const sigmoid = value => 1 / (1 + Math.exp(-value))
const predict = (model, x) => sigmoid(x.reduce((sum, value, i) => sum + value * model.weights[i], model.bias))
function fit(data, l2 = 0.01, steps = 3000, rate = 0.5) {
  let model = { bias: 0, weights: data[0].x.map(() => 0) }
  for (let step = 0; step < steps; step++) {
    const errors = data.map(({ x, y }) => predict(model, x) - y)
    model = { bias: model.bias - rate * errors.reduce((a, b) => a + b, 0) / data.length,
      weights: model.weights.map((w, j) => w - rate * (errors.reduce((sum, e, i) => sum + e * data[i].x[j], 0) / data.length + l2 * w)) }
  }
  return model
}
const sets = [...new Set(rows.map(row => row.item.set))]
const held = sets.flatMap(set => {
  const model = fit(rows.filter(row => row.item.set !== set))
  return rows.filter(row => row.item.set === set).map(row => ({ ...row, p: predict(model, row.x) }))
})
const quality = threshold => ({ threshold, right: held.filter(row => (row.p >= threshold) === Boolean(row.y)).length,
  wronglyShown: held.filter(row => row.p >= threshold && !row.y).length, missed: held.filter(row => row.p < threshold && row.y).length })
console.log("questions", rows.length, "with a right first record", rows.filter(row => row.y).length)
for (const threshold of [0.4, 0.45, 0.5, 0.55, 0.6]) console.log("left-out sets", quality(threshold))
const model = fit(rows), round = value => +value.toFixed(3)
console.log(JSON.stringify({ bias: round(model.bias), weights: model.weights.map(round) }))
if (process.argv.includes("--show")) for (const row of held.filter(row => (row.p >= 0.5) !== Boolean(row.y)))
  console.log(row.item.set, row.item.id, row.p.toFixed(2), row.y ? "missed" : "shown wrongly", row.item.query, "→", row.top, "| want", row.item.required.join("+") || "-")
