import { chooseLanguage, citedRecord, defaultModel, parseRequest, plan } from "./catalog.mjs"
import { correctionText, refusalText } from "./messages.mjs"
import { mcpNames } from "./protocol.mjs"

function call(name, args, index) {
  return { index, id: `call_${name}_${index}`, type: "function",
    function: { name, arguments: JSON.stringify(args) } }
}

export function extractToolResult(value) {
  try {
    const result = JSON.parse(value)
    return typeof result.text === "string" ? JSON.parse(result.text) : result
  } catch {
    return null
  }
}

function priorReading(conversation, userIndex) {
  for (const message of conversation.slice(0, userIndex).reverse()) {
    if (message.role !== "assistant") continue
    const lesson = extractToolResult(message.content)
    if (lesson?.schema !== "zarbulmasal.lesson.v1" || typeof lesson.focus !== "string" ||
        !Array.isArray(lesson.records) || !lesson.records.length) continue
    return { focus: lesson.focus, records: lesson.records.map(record => record?.id) }
  }
  return undefined
}

export function catalogCompletion(body) {
  const conversation = body.messages
  const userIndex = conversation.findLastIndex(item => item.role === "user")
  const raw = conversation[userIndex]?.content
  if (typeof raw !== "string" || raw.length > 1400) throw new Error("Invalid question.")
  const { query, lang: selectedLanguage } = parseRequest(raw)
  const tools = new Set((body.tools || []).map(tool => tool.function?.name))
  const returns = conversation.slice(userIndex + 1).filter(item => item.role === "tool")
  const lookupName = Object.values(mcpNames).map(name => "mcp_" + name).find(name => tools.has(name))
  const matchedResults = returns.map(item => extractToolResult(item.content)).filter(Boolean)
  if (!returns.length && lookupName) return { calls: [call(lookupName, {
    query: raw.slice(0, 1200), lang: chooseLanguage(query, selectedLanguage)
  }, 0)] }
  if (lookupName && matchedResults.length) return { content: JSON.stringify(matchedResults[0]) }

  const previous = priorReading(conversation, userIndex)
  const planned = plan(query, { previous })
  const { requested, matches, focus, correction } = planned
  // A refusal can lean on the last answer too: “Where is he buried?” names nobody by itself.
  const alone = previous && !matches.length ? plan(query) : undefined
  const usedContext = planned.usedContext || Boolean(alone && (alone.why !== planned.why || String(alone.about) !== String(planned.about)))
  const lang = chooseLanguage(query, selectedLanguage)
  const available = requested.filter(kind => tools.has(kind + "_specialist") && matches.some(record => record.kind === kind))
  if (!returns.length && available.length) {
    return { calls: available.map((kind, index) => {
      const ids = matches.filter(record => record.kind === kind).map(record => record.id)
      const header = `[lang=${lang}][records=${ids.join(",")}] `
      return call(kind + "_specialist", { request: header + query.slice(0, 1200 - header.length) }, index)
    }) }
  }
  const returned = new Set(matchedResults.flatMap(result => Array.isArray(result.records) ? result.records : [])
    .map(record => record?.id))
  const found = matches.filter(record => returned.has(record.id)).map(record => citedRecord(record, lang))
  return { content: JSON.stringify({
    schema: "zarbulmasal.lesson.v1",
    language: lang,
    records: found,
    focus: found.length ? focus : undefined,
    usedContext: usedContext || undefined,
    missing: requested.filter(kind => !found.some(record => record.kind === kind)),
    reason: found.length ? undefined : planned.why?.split(":")[0] || "unknown",
    // The nearest records of a question that they do not answer.
    near: found.length || !planned.about?.length ? undefined : planned.about,
    // “X is by A, not by B”: the record ids behind that sentence.
    correction: found.length ? correction : undefined,
    message: found.length ? correction && correctionText(correction, lang) : refusalText(planned, lang)
  }) }
}

// The OpenAI-compatible reply: one JSON object, or a stream of two events.
export function completionReply(body, { calls, content }, created = Math.floor(Date.now() / 1000)) {
  const payload = { id: "catalog", created, model: defaultModel }
  const finish = calls ? "tool_calls" : "stop"
  if (body.stream !== true) {
    const message = calls ? { role: "assistant", content: null, tool_calls: calls.map(({ index, ...item }) => item) }
      : { role: "assistant", content }
    return { type: "application/json; charset=utf-8", text: JSON.stringify({ ...payload, object: "chat.completion",
      choices: [{ index: 0, message, finish_reason: finish }] }) }
  }
  const chunk = (delta, finish_reason = null) => `data: ${JSON.stringify({
    ...payload, object: "chat.completion.chunk", choices: [{ index: 0, delta, finish_reason }]
  })}\n\n`
  return { type: "text/event-stream; charset=utf-8", route: "mock",
    text: chunk(calls ? { role: "assistant", tool_calls: calls } : { role: "assistant", content }) + chunk({}, finish) + "data: [DONE]\n\n" }
}
