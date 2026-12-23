// Usage: node src/run.mjs --repo <zarbulmasal-open checkout> --name v0.1.0 --data data/blind-test.jsonl --out results/file.json
// Baseline thresholds are chosen on the practice questions only and then applied unchanged to the chosen data file.
// Practice questions: data/dev.jsonl for v0.1.0 and v0.2; for v0.3 pass --dev with the four dev-v0.3 files, separated by commas.
import { readFile, writeFile } from "node:fs/promises"
import { createHash } from "node:crypto"
import { resolve } from "node:path"
import { pathToFileURL, fileURLToPath } from "node:url"
import { bm25, titleMatch, trigramCosine } from "./baselines.mjs"
import { parse, summarize } from "./metrics.mjs"

const args = Object.fromEntries(process.argv.slice(2).join("\n").split(/^--/m).filter(Boolean)
  .map(part => part.trim().split("\n")).map(([key, ...value]) => [key, value.join(" ")]))
const root = fileURLToPath(new URL("..", import.meta.url))
const repo = resolve(args.repo)
const load = path => import(pathToFileURL(resolve(repo, path)).href)
const [{ plan, lookup, chooseLanguage }, { records }] = await Promise.all([load("src/catalog.mjs"), load("data/corpus.mjs")])
const dev = (await Promise.all((args.dev || "data/dev.jsonl").split(",").map(file => readFile(resolve(root, file), "utf8")))).flatMap(parse)
const dataPath = resolve(root, args.data)
const raw = await readFile(dataPath, "utf8")
const items = parse(raw)

const unique = list => [...new Set(list)]
// A two-step conversation has a `first` question. The guide remembers its own answer to it, as on the site.
// A baseline has no memory, so it searches for both questions joined together.
const memory = first => {
  const { matches, focus } = plan(first)
  return matches.length ? { focus, records: matches.map(record => record.id) } : undefined
}
const system = (query, first) => unique(plan(query, first ? { previous: memory(first) } : {}).matches.map(record => record.id))
const run = (search, list) => summarize(list, list.map(item => search === system || !item.first ? search(item.query, item.first) : search(`${item.first} ${item.query}`)))

function tune(make, thresholds) {
  let best
  for (const top of [1, 3, 5]) for (const threshold of thresholds) {
    const value = run(make(records, { threshold, top }), dev).success.rate
    if (!best || value > best.value) best = { value, options: { threshold, top } }
  }
  return best.options
}
const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4))
const bmOptions = tune(bm25, range(0, 14, 0.5))
const triOptions = tune(trigramCosine, range(0, 0.6, 0.01))

const systems = {
  "Title match": titleMatch(records),
  [`BM25`]: bm25(records, bmOptions),
  [`Character trigrams`]: trigramCosine(records, triOptions),
  [`Zarbulmasal Open ${args.name}`]: system
}
const results = Object.fromEntries(Object.entries(systems).map(([name, search]) => [name, run(search, items)]))

// Structural checks on the evaluated system: every record it returns must carry resolvable catalog citations.
let citationsChecked = 0, citationsValid = 0, languageRight = 0
for (const item of items) {
  if (chooseLanguage(item.query) === item.lang) languageRight++
  for (const id of system(item.query, item.first)) {
    const record = records.find(entry => entry.id === id)
    const cited = lookup(record.kind, { query: `[records=${id}] ${item.query}` }).records.find(entry => entry.id === id)
    citationsChecked++
    if (cited?.citations.length && cited.citations.every(ref => ref.label && ref.url?.startsWith("https://"))) citationsValid++
  }
}
const report = {
  evaluated: args.name, repo: args.commit || null, data: args.data,
  dataSha256: createHash("sha256").update(raw).digest("hex"), questions: items.length, node: process.version,
  tunedOnDev: { bm25: bmOptions, trigrams: triOptions },
  citations: { returned: citationsChecked, valid: citationsValid }, questionLanguage: { right: languageRight, n: items.length },
  results
}
if (args.out) await writeFile(resolve(root, args.out), JSON.stringify(report, null, 1) + "\n")

const pct = value => value === null ? "  –  " : (100 * value).toFixed(1).padStart(5)
console.log(`${args.data} · ${items.length} questions · sha256 ${report.dataSha256.slice(0, 12)}`)
for (const [name, r] of Object.entries(results)) {
  console.log(`${name.padEnd(28)} success ${pct(r.success.rate)} found ${pct(r.found.rate)} abstain C ${pct(r.abstainedOutOfCatalog.rate)} D ${pct(r.abstainedNearMiss.rate)} precision ${pct(r.recordPrecision)} balanced ${pct(r.balanced)}`)
  console.log("   " + Object.entries(r.byCategory).map(([k, v]) => `${k} ${v.hits}/${v.n}`).join("  ") + "   |  " + Object.entries(r.byLanguage).map(([k, v]) => `${k} ${v.hits}/${v.n}`).join("  "))
}
console.log("citations", report.citations, "language", report.questionLanguage, JSON.stringify(report.tunedOnDev))
if (args.verbose === "yes" || args.verbose === "") for (const row of results[`Zarbulmasal Open ${args.name}`].rows.filter(row => !row.success)) {
  console.log(`  ✗ ${row.item.id} ${row.item.category} ${row.item.lang} «${row.item.first ? row.item.first + " » " : ""}${row.item.query}» need [${row.item.required}] got [${row.returned}] wrong [${row.wrong}]`)
}
