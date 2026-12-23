// Runs one question through the seven agents and reports what they did.
import { closestSentence } from "../../src/evidence.mjs"
import { correctionText, refusalText } from "../../src/messages.mjs"
import { Engine } from "../runtime/engine.js"
import { TraceBus } from "../runtime/trace.js"

const trace = new TraceBus()
const engine = new Engine({ originUrl: location.origin, trace })
let ready

const specialists = events => [...new Set(events
  .filter(event => event.kind === "agent" && event.phase === "end" && event.status === "ok" && event.agent?.endsWith("_specialist"))
  .map(event => event.agent.replace(/_specialist$/u, "")))]

export async function askGuide(question) {
  ready ??= engine.loadTop()
  await ready
  const started = performance.now()
  try {
    const { text } = await engine.runTurn(question)
    const lesson = JSON.parse(text)
    if (lesson.schema !== "zarbulmasal.lesson.v1" || !Array.isArray(lesson.records)) throw new Error("Unexpected answer.")
    return { lesson, question, specialists: specialists(trace.events), ms: Math.max(1, Math.round(performance.now() - started)) }
  } finally {
    trace.events.length = 0
    trace.spans.clear()
  }
}

export const forget = () => engine.resetHistory()
export { closestSentence, correctionText, refusalText }
