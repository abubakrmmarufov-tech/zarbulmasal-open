import { chooseLanguage, citedRecord, defaultModel, parseRequest, plan } from "./catalog.mjs"
import { mcpNames } from "./protocol.mjs"

const messages = {
  en: "The open collection has no matching evidence for this question. Try Rudaki, Bukhara, Saʿdi, or a glossary word from either poem.",
  tg: "Дар маҷмӯаи боз барои ин савол далели мувофиқ нест. Дар бораи Рӯдакӣ, Бухоро, Саъдӣ ё вожае аз ду шеър бипурсед.",
  fa: "در مجموعهٔ باز شاهدی برای این پرسش پیدا نشد. دربارهٔ رودکی، بخارا، سعدی یا واژه‌ای از دو شعر بپرسید.",
  ru: "В открытой коллекции нет подходящих источников. Спросите о Рудаки, Бухаре, Саади или о слове из одного из двух стихотворений."
}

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
  const { requested, matches, focus, usedContext } = plan(query, { previous })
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
    usedContext: usedContext && found.length ? true : undefined,
    missing: requested.filter(kind => !found.some(record => record.kind === kind)),
    message: found.length ? undefined : messages[lang]
  }) }
}

export function sendCatalogCompletion(res, body, result) {
  const payload = { id: "catalog", created: Math.floor(Date.now() / 1000), model: defaultModel }
  const { calls, content } = result
  if (body.stream !== true) {
    const message = calls ? { role: "assistant", content: null, tool_calls: calls.map(({ index, ...item }) => item) }
      : { role: "assistant", content }
    res.setHeader("Content-Type", "application/json; charset=utf-8")
    return res.end(JSON.stringify({ ...payload, object: "chat.completion",
      choices: [{ index: 0, message, finish_reason: calls ? "tool_calls" : "stop" }] }))
  }
  const chunk = (delta, finish_reason = null) => `data: ${JSON.stringify({
    ...payload, object: "chat.completion.chunk", choices: [{ index: 0, delta, finish_reason }]
  })}\n\n`
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8")
  res.setHeader("X-Nsdeploy-LLM-Route", "mock")
  res.write(chunk(calls ? { role: "assistant", tool_calls: calls } : { role: "assistant", content }))
  res.end(chunk({}, calls ? "tool_calls" : "stop") + "data: [DONE]\n\n")
}
