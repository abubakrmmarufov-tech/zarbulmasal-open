// Replays the 32 question cases (36 turns) from the project's 6 December audit against a checkout.
// Usage: node src/regression-32.mjs --repo <checkout> --cases <folder with the three audit JSON files>
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
const arg = name => process.argv[process.argv.indexOf(name) + 1]
const { plan, chooseLanguage } = await import(pathToFileURL(resolve(arg("--repo"), "src/catalog.mjs")).href)
let turns = 0, cases = 0, failed = 0
for (const file of ["development-eval.json", "held-out.json", "held-out-round-2.json"]) {
  for (const item of JSON.parse(await readFile(resolve(arg("--cases"), file), "utf8"))) {
    cases++
    let previous
    for (const turn of item.turns) {
      turns++
      const result = plan(turn.question, { previous })
      const ids = [...new Set(result.matches.map(record => record.id))]
      const need = turn.require || turn.mismatchOrCorrect?.require || []
      const none = turn.limitOrNoMatch || turn.noMatch || turn.empty
      const problems = [
        ...need.filter(id => !ids.includes(id)).map(id => `missing ${id}`),
        ...(turn.exclude || []).filter(id => ids.includes(id)).map(id => `unwanted ${id}`),
        ...(none && ids.length ? [`should abstain, got ${ids}`] : []),
        ...(turn.language && chooseLanguage(turn.question, turn.selectLanguage) !== turn.language ? [`language ${chooseLanguage(turn.question, turn.selectLanguage)}`] : [])
      ]
      if (problems.length) { failed++; console.log(item.id, JSON.stringify(turn.question), problems.join("; ")) }
      if (ids.length) previous = { focus: result.focus, records: ids }
    }
  }
}
console.log(`${cases} cases, ${turns} turns, ${turns - failed} turns pass`)
