import { Engine } from "./runtime/engine.js"
import { TraceBus } from "./runtime/trace.js"

const element = id => document.getElementById(id)
const form = element("question-form")
const question = element("question")
const language = element("language")
const status = element("status")
const button = element("ask")
const output = element("reading-output")
const answerTitle = element("answer-title")
const followUp = element("follow-up")
const reset = element("reset-reading")
const originalPlaceholder = question.placeholder
const activity = element("activity")
const answer = element("answer")
const cards = element("cards")
const filters = element("filters")
const edition = element("edition-language")
const labels = {
  poets: "Poets", poems: "Poetry", proverbs: "Proverbs", history: "History", glossary: "Glossary", books: "Books"
}
const langLabels = { tg: "Тоҷикӣ", fa: "فارسی", en: "English", ru: "Русский" }
const excerptLabels = {
  tg: "Tajik Cyrillic rendering", fa: "Classical Persian text", en: "Project’s English reading translation", ru: "Project’s Russian reading translation"
}

function node(tag, content, className) {
  const item = document.createElement(tag)
  if (content) item.textContent = content
  if (className) item.className = className
  return item
}

function setLanguage(item, lang) {
  item.lang = lang
  item.dir = lang === "fa" ? "rtl" : "ltr"
}

function excerptView(record, lang) {
  const languages = Object.keys(record.excerpt || {})
  if (!languages.length) return []
  const tabs = node("div", "", "script-tabs")
  tabs.setAttribute("role", "group")
  tabs.setAttribute("aria-label", "Excerpt language")
  const quote = node("blockquote")
  const caption = node("p", "", "excerpt-label")
  let selected = languages.includes(lang) ? lang : languages[0]
  function render() {
    quote.textContent = record.excerpt[selected]
    setLanguage(quote, selected)
    caption.textContent = record.rights === "traditional-short-expression" ? "Traditional Tajik wording" : excerptLabels[selected]
    for (const button of tabs.children) button.setAttribute("aria-pressed", String(button.dataset.lang === selected))
  }
  for (const script of ["tg", "fa", "en", "ru"].filter(key => languages.includes(key))) {
    const button = node("button", langLabels[script])
    button.type = "button"
    button.dataset.lang = script
    setLanguage(button, script)
    button.addEventListener("click", () => { selected = script; render() })
    tabs.append(button)
  }
  render()
  return languages.length > 1 ? [tabs, caption, quote] : [caption, quote]
}

function recordView(record, lang, catalog, isShelf = false) {
  const article = node("article", "", "record")
  if (isShelf) article.id = "record-" + record.id
  const category = node("p", labels[record.kind], "record-kind")
  const heading = node(isShelf ? "h3" : "h4", record.title[lang])
  heading.classList.add("record-title")
  const body = node("p", record.description[lang])
  setLanguage(heading, lang)
  setLanguage(body, lang)
  const citations = node("details")
  const list = node("ul")
  for (const id of record.refs) {
    const source = catalog.sources[id]
    const link = node("a", source.label)
    link.href = source.url
    const line = node("li")
    line.append(link)
    list.append(line)
  }
  citations.append(node("summary", `Sources (${record.refs.length})`), list)
  article.append(category, heading, ...excerptView(record, lang), body, citations)
  return article
}

let catalog
const catalogById = new Map()
let filter = "all"
function renderShelf() {
  if (!catalog) return
  const shown = catalog.records.filter(record => filter === "all" || record.kind === filter)
  cards.replaceChildren(...shown.map(record => recordView(record, edition.value, catalog, true)))
  for (const button of filters.children) button.setAttribute("aria-pressed", String(button.dataset.filter === filter))
  element("collection-status").textContent = `${shown.length} records shown.`
}
const catalogReady = fetch("/catalog.json").then(response => {
  if (!response.ok) throw new Error("Catalog unavailable")
  return response.json()
}).then(data => {
  catalog = data
  for (const record of catalog.records) catalogById.set(record.id, record)
  for (const kind of ["all", ...catalog.kinds]) {
    const button = node("button", kind === "all" ? "All records" : labels[kind])
    button.type = "button"
    button.dataset.filter = kind
    button.addEventListener("click", () => { filter = kind; renderShelf() })
    filters.append(button)
  }
  edition.addEventListener("change", renderShelf)
  renderShelf()
  function revealRecord() {
    if (!/^#record-[a-z-]+$/.test(location.hash)) return
    if (filter !== "all") { filter = "all"; renderShelf() }
    document.querySelector(location.hash)?.scrollIntoView()
  }
  window.addEventListener("hashchange", revealRecord)
  revealRecord()
  return true
}).catch(() => {
  element("collection-status").classList.remove("sr-only")
  element("collection-status").textContent = "The collection is temporarily unavailable. Reload the page to try again."
  return false
})

const trace = new TraceBus()
const engine = new Engine({ originUrl: location.origin, trace })
let guideReady
function loadGuide() {
  guideReady ??= engine.loadTop().then(({ manifest }) => {
    const href = new URL(manifest.networks[0].name, location.origin + "/")
    element("endpoint").value = href.href
    return true
  }).catch(() => {
    guideReady = undefined
    return false
  })
  return guideReady
}
void loadGuide()
element("copy").addEventListener("click", async () => {
  const endpoint = element("endpoint")
  if (!endpoint.value) return
  try {
    await navigator.clipboard.writeText(endpoint.value)
    element("copy-status").textContent = "Network URL copied."
  } catch {
    endpoint.select()
    element("copy-status").textContent = "Copy the selected URL with your browser’s copy command."
  }
})
for (const button of document.querySelectorAll("[data-question]")) {
  button.addEventListener("click", () => {
    question.value = button.dataset.question
    clearQuestionFeedback()
    question.focus()
  })
}

function clearQuestionFeedback() {
  question.removeAttribute("aria-invalid")
  if (!button.disabled) status.textContent = ""
}

function focusQuestion() {
  question.focus({ preventScroll: true })
  question.scrollIntoView({ block: "center", behavior: "instant" })
}

function updateTopic(record, language) {
  const topic = element("context-topic")
  topic.textContent = record?.title[language] || ""
  setLanguage(topic, language)
  element("reading-context").hidden = !record
  followUp.hidden = !record
  question.placeholder = record ? "Ask a follow-up or start a new topic" : originalPlaceholder
}

question.addEventListener("input", clearQuestionFeedback)
followUp.addEventListener("click", focusQuestion)
reset.addEventListener("click", () => {
  engine.resetHistory()
  updateTopic(undefined, "en")
  output.hidden = true
  question.value = ""
  clearQuestionFeedback()
  focusQuestion()
})

function showAnswer(raw) {
  const candidate = raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1")
  let lesson
  try { lesson = JSON.parse(candidate) } catch { /* checked below */ }
  if (lesson?.schema !== "zarbulmasal.lesson.v1" || !catalog?.languages.includes(lesson.language) || !Array.isArray(lesson.records)) {
    answer.replaceChildren(node("p", "The guide couldn’t verify this answer. Try a more specific question or browse the collection."))
    element("answer-count").textContent = "No verified result"
    return false
  }
  const lang = lesson.language
  const ids = new Set(lesson.records.map(item => item?.id))
  const order = ["poets", "poems", "proverbs", "glossary", "history", "books"]
  const results = catalog.records.filter(record => ids.has(record.id)).sort((left, right) =>
    order.indexOf(left.kind) - order.indexOf(right.kind))
  answer.replaceChildren(...results.map(record => recordView(record, lang, catalog)))
  element("answer-count").textContent = results.length
    ? `${results.length} cited ${results.length === 1 ? "record" : "records"}` : "No matching records"
  if (!results.length) {
    const emptyMessages = {
      en: "The collection has no matching evidence. Try Rudaki, Saʿdi, Bukhara, or a glossary word from either poem.",
      tg: "Дар маҷмӯа далели мувофиқ нест. Дар бораи Рӯдакӣ, Саъдӣ, Бухоро ё вожае аз ду шеър бипурсед.",
      fa: "در مجموعه شاهدی برای این پرسش پیدا نشد. دربارهٔ رودکی، سعدی، بخارا یا واژه‌ای از دو شعر بپرسید.",
      ru: "В коллекции нет подходящих источников. Спросите о Рудаки, Саади, Бухаре или о слове из одного из двух стихотворений."
    }
    const empty = node("p", emptyMessages[lang])
    setLanguage(empty, lang)
    const browse = node("a", "Browse the collection")
    browse.href = "#collection"
    answer.append(empty, browse)
  } else {
    updateTopic(catalogById.get(lesson.focus) || results[0], lang)
    if (Array.isArray(lesson.missing) && lesson.missing.some(kind => labels[kind])) {
      answer.append(node("p", `No matching records in: ${lesson.missing.map(kind => labels[kind]).filter(Boolean).join(", ")}.`))
    }
  }
  return true
}

function showActivity(after) {
  const entries = trace.events.slice(after)
  const names = new Set()
  for (const event of entries) {
    if (event.kind !== "agent" || event.phase !== "end" || event.status !== "ok") continue
    const kind = event.agent?.replace(/_specialist$/, "")
    if (labels[kind]) names.add(labels[kind] + " specialist")
  }
  const completed = entries.some(event => event.kind === "agent" && event.agent === "cultural_guide" &&
    event.phase === "end" && event.status === "ok")
  activity.replaceChildren(
    ...[...names].map(name => node("li", name)),
    ...(completed ? [node("li", "The guide combined the results")] : [])
  )
  if (!activity.children.length) activity.append(node("li", "No specialist call completed."))
  element("activity-count").textContent = names.size ? `${names.size} consulted` : ""
}

form.addEventListener("submit", async event => {
  event.preventDefault()
  const request = question.value.trim()
  if (button.disabled) return
  if (!request) {
    question.setAttribute("aria-invalid", "true")
    status.textContent = "Enter a question first."
    question.focus()
    return
  }
  button.disabled = true
  reset.disabled = true
  form.setAttribute("aria-busy", "true")
  status.textContent = "The guide is checking the collection."
  const start = trace.events.length
  try {
    if (!(await catalogReady)) {
      status.textContent = "Reload the page to try the collection again."
      return
    }
    if (!(await loadGuide()) && !(await loadGuide())) throw new Error("Guide unavailable")
    const task = language.value === "auto" ? request
      : `[lang=${language.value}] ${request}`
    const result = await engine.runTurn(task)
    const verified = showAnswer(result.text)
    showActivity(start)
    element("asked-question").textContent = request
    output.hidden = false
    status.textContent = verified ? "Reading complete." : "The guide returned an unverified result."
    if (verified && question.value.trim() === request) question.value = ""
    answerTitle.focus({ preventScroll: true })
    const heading = answerTitle.getBoundingClientRect()
    if (matchMedia("(max-width: 690px)").matches || heading.top < 0 || heading.bottom > innerHeight) {
      answerTitle.scrollIntoView({ block: "start", behavior: "instant" })
    }
  } catch {
    status.textContent = "The guide couldn’t answer. Try again or browse the collection."
  } finally {
    button.disabled = false
    reset.disabled = false
    form.removeAttribute("aria-busy")
    trace.events.length = 0
    trace.spans.clear()
  }
})
button.disabled = false
