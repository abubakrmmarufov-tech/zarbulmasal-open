// Usage: node src/site-parity.mjs <site address> results/sealed-final-v0.3.json   (needs Google Chrome and playwright-core)
// From version 0.3 on, the site answers inside the page. This check opens the site in Chrome, asks every question of the
// sealed test there, step by step for conversations, and compares the records with the evaluated local result.
import { createRequire } from "node:module"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"

const [origin, resultFile] = process.argv.slice(2)
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_FROM || "package.json"))("playwright-core")
const report = JSON.parse(await readFile(resultFile, "utf8"))
const rows = report.results[`Zarbulmasal Open ${report.evaluated}`].rows
const browser = await chromium.launch(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : { channel: "chrome" })
const page = await browser.newPage()
const sent = []
await page.goto(origin, { waitUntil: "networkidle" })
page.on("request", request => sent.push(request.url()))
const answers = await page.evaluate(async list => {
  const files = [...document.querySelectorAll('link[rel="modulepreload"]')].map(link => link.href)
  const guide = await import(files.find(file => file.includes("/guide.")))
  const out = []
  for (const { first, query } of list) {
    guide.forget()
    if (first) await guide.askGuide(first)
    const start = performance.now()
    const { lesson } = await guide.askGuide(query)
    out.push({ ids: lesson.records.map(record => record.id), ms: performance.now() - start })
  }
  return out
}, rows.map(({ item }) => ({ first: item.first, query: item.query })))
const version = await (await fetch(new URL("/health", origin))).json()
await browser.close()

const key = ids => [...new Set(ids)].sort().join()
const different = rows.filter((row, i) => key(row.returned) !== key(answers[i].ids))
const times = answers.map(answer => answer.ms).sort((a, b) => a - b)
console.log(`${new URL(origin).origin} (version ${version.version}) against ${report.evaluated}: ${rows.length - different.length}/${rows.length} questions select the same records`)
console.log(`answer time inside the page: median ${times[times.length >> 1].toFixed(0)} ms, 95th percentile ${times[Math.floor(times.length * .95)].toFixed(0)} ms`)
console.log(`requests sent to any server while answering: ${sent.length}`)
different.forEach(row => console.log(`  ${row.item.id} local [${key(row.returned)}] site [${key(answers[rows.indexOf(row)].ids)}]`))
