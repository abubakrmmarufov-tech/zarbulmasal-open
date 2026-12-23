// Fits the small confidence model of v0.3: should the best search result be shown, or should the question be refused?
// Logistic regression on 6 features, trained only on practice questions that name no record directly.
// Usage: node src/fit-confidence.mjs --repo <v0.3 checkout>
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL, fileURLToPath } from "node:url"
const repo = resolve(process.argv[process.argv.indexOf("--repo") + 1])
const root = fileURLToPath(new URL("..", import.meta.url))
const load = path => import(pathToFileURL(resolve(repo, path)).href)
const [{ rank, features, outsideName }, { namedRecords }, { restoreTajik }] = await Promise.all([load("src/search.mjs"), load("src/rules.mjs"), load("src/tajik-input.mjs")])
const lines = (await Promise.all(["dev-v0.3-old-questions", "dev-v0.3-new-questions", "dev-v0.3-new-questions-2", "dev-v0.3-everyday"].map(name => readFile(resolve(root, `data/${name}.jsonl`), "utf8")))).join("\n")
const rows = lines.split("\n").filter(Boolean).map(line => JSON.parse(line)).flatMap(item => {
  const restored = restoreTajik(item.query)
  if (namedRecords(item.query).length || (restored && namedRecords(restored.text).length) || outsideName(item.query)) return []
  const ranked = rank(item.query, { chat: Boolean(restored) })
  return ranked.length ? [{ item, x: features(ranked), y: item.required.includes(ranked[0].record.id) ? 1 : 0, top: ranked[0].record.id }] : []
})
const sigmoid = value => 1 / (1 + Math.exp(-value))
const predict = (model, x) => sigmoid(x.reduce((sum, value, i) => sum + value * model.weights[i], model.bias))
function fit(data, l2 = 0.02, steps = 6000, rate = 0.3) {
  let model = { bias: 0, weights: data[0].x.map(() => 0) }
  for (let step = 0; step < steps; step++) {
    const errors = data.map(({ x, y }) => predict(model, x) - y)
    model = { bias: model.bias - rate * errors.reduce((a, b) => a + b, 0) / data.length,
      weights: model.weights.map((w, j) => w - rate * (errors.reduce((sum, e, i) => sum + e * data[i].x[j], 0) / data.length + l2 * w)) }
  }
  return model
}
const folds = 5
const held = rows.flatMap((_, i) => i < folds ? [i] : []).flatMap(k => {
  const model = fit(rows.filter((_, i) => i % folds !== k))
  return rows.filter((_, i) => i % folds === k).map(row => ({ ...row, p: predict(model, row.x) }))
})
const quality = threshold => ({ threshold, right: held.filter(row => (row.p >= threshold) === Boolean(row.y)).length, wrongShown: held.filter(row => row.p >= threshold && !row.y).length, missed: held.filter(row => row.p < threshold && row.y).length })
console.log("questions", rows.length, "positive", rows.filter(row => row.y).length)
for (const t of [0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65]) console.log("cross-validated", quality(t))
const model = fit(rows), round = value => +value.toFixed(3)
console.log(JSON.stringify({ bias: round(model.bias), weights: model.weights.map(round) }))
if (process.argv.includes("--show")) for (const row of held.filter(row => (row.p >= 0.5) !== Boolean(row.y))) console.log(row.item.id, row.p.toFixed(2), row.y ? "missed" : "shown wrongly", row.item.query, "→", row.top, "| want", row.item.required.join("+") || "-", row.x.map(v => v.toFixed(2)).join(" "))
