// Usage: node src/compare.mjs results/blind-v0.1.0.json results/blind-v0.2.json
// Paired comparison on the same questions: exact McNemar test, plus a check that leaves out labels their author marked as uncertain.
import { readFile } from "node:fs/promises"
import { wilson } from "./metrics.mjs"

// The author of the test for version 0.4 stored the doubtful labels with a reason in data/sealed-v0.4-uncertain.json.
const listed = await readFile(new URL("../data/sealed-v0.4-uncertain.json", import.meta.url), "utf8").then(JSON.parse, () => ({}))
const UNCERTAIN = new Set([...Object.keys(listed), "T042", "T062", "T090", "T105", "T110", "T111",
  "V009", "V035", "V056", "V060", "V062", "V063", "V092", "V094", "V104", "V106", "V107", "V110", "V114", "V115", "V117", "V120", "V122", "V127", "V137"])
const files = process.argv.slice(2)

// Two-sided exact McNemar p-value: a = only the first is right, b = only the second is right.
export function mcnemar(a, b) {
  const n = a + b
  if (!n) return 1
  let tail = 0, term = 0.5 ** n
  for (let k = 0; k <= Math.min(a, b); k++) { tail += term; term *= (n - k) / (k + 1) }
  return Math.min(1, 2 * tail)
}

const show = value => (100 * value).toFixed(1)
if (files.length === 2) {
  const [first, second] = await Promise.all(files.map(async file => JSON.parse(await readFile(file, "utf8"))))
  const own = report => report.results[`Zarbulmasal Open ${report.evaluated}`].rows
  const target = own(second)
  const others = { [`Zarbulmasal Open ${first.evaluated}`]: own(first), ...Object.fromEntries(Object.entries(second.results)
    .filter(([name]) => !name.startsWith("Zarbulmasal")).map(([name, value]) => [name, value.rows])) }
  console.log(`${second.evaluated} against each other system, ${target.length} questions, whole-question success`)
  for (const [name, rows] of Object.entries(others)) {
    const gained = target.filter((row, i) => row.success && !rows[i].success)
    const lost = target.filter((row, i) => !row.success && rows[i].success)
    console.log(`  vs ${name.padEnd(26)} gained ${gained.length}  lost ${lost.length}  p = ${mcnemar(lost.length, gained.length).toFixed(4)}`)
    if (name.startsWith("Zarbulmasal")) console.log(`     gained: ${gained.map(row => row.item.id + " " + row.item.category + " " + row.item.lang).join(", ")}\n     lost: ${lost.map(row => row.item.id).join(", ") || "none"}`)
  }
  console.log("\nWithout the labels their author marked as uncertain")
  for (const [name, rows] of Object.entries({ [`Zarbulmasal Open ${second.evaluated}`]: target, ...others })) {
    const kept = rows.filter(row => !UNCERTAIN.has(row.item.id)), hits = kept.filter(row => row.success).length
    console.log(`  ${name.padEnd(30)} ${hits}/${kept.length} = ${show(hits / kept.length)}% [${wilson(hits, kept.length).map(show).join(", ")}]`)
  }
  console.log("\nTajik questions only, and spelling groups B1+B2 (Tajik and Persian typed without the right keyboard)")
  for (const [name, rows] of Object.entries({ [`Zarbulmasal Open ${second.evaluated}`]: target, ...others })) {
    const part = test => { const list = rows.filter(row => test(row.item)), hits = list.filter(row => row.success).length
      return `${hits}/${list.length} = ${show(hits / list.length)}% [${wilson(hits, list.length).map(show).join(", ")}]` }
    console.log(`  ${name.padEnd(30)} tg ${part(item => item.lang === "tg")}   B1+B2 ${part(item => /B[12]/.test(item.category))}`)
  }
  console.log("\nHow failures split, per system: answerable with nothing returned / wrong or partial record / unanswerable but answered")
  for (const [name, rows] of Object.entries({ [`Zarbulmasal Open ${second.evaluated}`]: target, ...others })) {
    const bad = rows.filter(row => !row.success), need = bad.filter(row => row.item.required.length)
    console.log(`  ${name.padEnd(30)} ${need.filter(row => !row.returned.length).length} / ${need.filter(row => row.returned.length).length} / ${bad.length - need.length}`)
  }
}
