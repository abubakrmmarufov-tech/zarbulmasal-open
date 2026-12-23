// Usage: node src/live-parity.mjs https://zarbulmasal-open.jomistudio.workers.dev results/blind-v0.1.0.json data/blind-test.jsonl
// Asks the public site to plan every question and checks that it selects the same records as the evaluated local code.
// One request per question, paced below the public limit of 180 requests a minute.
import { readFile } from "node:fs/promises"
import { parse } from "./metrics.mjs"

const [origin, resultFile, dataFile] = process.argv.slice(2)
const kinds = ["poets", "poems", "proverbs", "history", "glossary", "books"]
const tools = kinds.map(kind => ({ type: "function", function: { name: `${kind}_specialist`, parameters: { type: "object" } } }))
const report = JSON.parse(await readFile(resultFile, "utf8"))
const expected = report.results[`Zarbulmasal Open ${report.evaluated}`].rows
const items = parse(await readFile(dataFile, "utf8"))
const pause = ms => new Promise(done => setTimeout(done, ms))

async function ask(query) {
  const start = performance.now()
  const response = await fetch(`${origin}/v1/chat/completions`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "zarbul-catalog-v1", stream: false, tools, messages: [{ role: "user", content: query }] })
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`)
  const { message } = (await response.json()).choices[0]
  const ids = (message.tool_calls || []).flatMap(call => /\[records=([^\]]*)\]/.exec(call.function.arguments)?.[1].split(",") || [])
  return { ids, ms: performance.now() - start }
}

let same = 0
const times = [], different = []
for (const [i, item] of items.entries()) {
  const { ids, ms } = await ask(item.query)
  times.push(ms)
  const want = [...expected[i].returned].sort().join(), got = [...new Set(ids)].sort().join()
  if (want === got) same++; else different.push(`${item.id} local [${want}] live [${got}]`)
  await pause(Math.max(0, 380 - ms))
}
times.sort((a, b) => a - b)
console.log(`${origin} against ${report.evaluated}: ${same}/${items.length} questions select the same records`)
console.log(`round trip per planning request: median ${times[times.length >> 1].toFixed(0)} ms, 95th percentile ${times[Math.floor(times.length * .95)].toFixed(0)} ms`)
different.forEach(line => console.log("  " + line))
