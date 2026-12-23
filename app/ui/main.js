import { records } from "../../data/corpus.mjs"
import { chooseWord, coupletView, settleCouplets, watchCouplets } from "./couplet.js"
import { direction, languages, strings } from "./strings.js"
import { askHash, extend, trailIn } from "./trail.js"
import { answerView, byId, languageChoice, poetChoice, poets, recordView, samplesView, shelfView } from "./view.js"

const element = id => document.getElementById(id)
const form = element("ask"), question = element("question"), problem = element("problem"), status = element("status")
const answer = element("answer"), reader = element("reader"), featured = element("featured")
const loadGuide = () => import("./guide.js")

const remembered = () => { try { return localStorage.getItem("language") } catch { return null } }
const preferred = () => [remembered(), ...navigator.languages.map(tag => tag.slice(0, 2))].find(tag => languages.includes(tag)) || "en"

let language = document.documentElement.lang
let verse = poets[0].id
let current // the answer on the page: { result, lang, guide, trail }

// Interface language

function applyLanguage(next) {
  language = next
  const t = strings[language]
  document.documentElement.lang = language
  document.documentElement.dir = direction(language)
  for (const item of document.querySelectorAll("[data-t]")) item.textContent = t[item.dataset.t]
  question.placeholder = current ? t.followPlaceholder : t.placeholder
  fitQuestion()
  element("interface-language").innerHTML = languageChoice("interface-language", language, t.interfaceLanguage)
  element("samples").innerHTML = samplesView(language)
  element("collection-lede").textContent = t.collectionLede(records.length)
  element("shelves").innerHTML = shelfView(language).join("")
  element("poets").innerHTML = poetChoice(language, verse).join("")
  showVerse(verse)
  if (current) renderAnswer(language)
  if (reader.open) openRecord(reader.dataset.record)
}

element("interface-language").addEventListener("change", event => {
  try { localStorage.setItem("language", event.target.value) } catch { /* private browsing: the choice lasts for this visit */ }
  applyLanguage(event.target.value)
  element("interface-language").querySelector(":checked").focus({ preventScroll: true })
})

// The couplet in two alphabets

function showVerse(id) {
  verse = id
  featured.innerHTML = coupletView(id, language)
  chooseWord(featured.firstElementChild, "0-0", { lang: language })
}
element("poets").addEventListener("change", event => showVerse(event.target.value))
watchCouplets(document, () => language)
new ResizeObserver(() => settleCouplets(document, language)).observe(document.body)
document.fonts.addEventListener("loadingdone", () => settleCouplets(document, language))

// The address of the page

const pageHash = () => current ? askHash(current.trail) : ""
const address = hash => location.pathname + hash

// Records in the reader

function openRecord(id) {
  if (!byId.has(id)) return
  reader.dataset.record = id
  element("reader-body").innerHTML = recordView(id, language, { heading: "h2" })
  element("reader-body").querySelector("h2").id = "reader-title"
  if (!reader.open) reader.showModal()
  reader.scrollTop = 0
  settleCouplets(reader, language)
}
// “Back” closes a record that was opened from this page.
const closeReader = () => {
  if (history.state?.reader) return history.back()
  reader.close()
  history.replaceState(null, "", address(pageHash()))
}
document.addEventListener("click", event => {
  const link = event.target.closest("[data-open]")
  if (link && !event.metaKey && !event.ctrlKey) {
    event.preventDefault()
    if (reader.open) history.replaceState(history.state, "", link.hash)
    else history.pushState({ reader: true }, "", link.hash)
    openRecord(link.dataset.open)
  }
  if (event.target.closest("[data-close]") || event.target === reader) closeReader()
})
reader.addEventListener("cancel", event => { event.preventDefault(); closeReader() })

// Questions and answers

const mostMarked = 3

function renderAnswer(lang) {
  const { result, guide } = current
  const { lesson } = result
  current.lang = lang
  const message = lesson.records.length ? lesson.correction && guide.correctionText(lesson.correction, lang)
    : guide.refusalText({ why: lesson.reason, about: lesson.near }, lang)
  // A lesson or a list is read whole, so only short answers mark a sentence.
  const marks = lesson.records.map(({ id }) => lesson.records.length > mostMarked ? -1 : guide.closestSentence(result.question, byId.get(id).description[lang]))
  answer.lang = lang
  answer.dir = direction(lang)
  answer.innerHTML = answerView(result, lang, { message, marks })
  settleCouplets(answer, lang)
}

function showAnswer(result, guide, trail) {
  current = { result, guide, trail }
  document.body.classList.add("answered")
  answer.hidden = false
  renderAnswer(result.lesson.language)
  question.value = ""
  question.placeholder = strings[language].followPlaceholder
  fitQuestion()
  status.textContent = answer.querySelector(".answer-meta").textContent
  element("answer-title").focus({ preventScroll: true })
  scrollTo({ top: 0, behavior: "instant" })
}

// The guide remembers the conversation, so it takes one question at a time. The page follows the newest
// request: a question, “Back”, a link or a new start. Older ones finish quietly and change nothing on it.
let newest = 0
let queue = Promise.resolve()
let base = [] // the questions behind the last answer that the guide remembers

function run(work) {
  const mine = ++newest, isNewest = () => mine === newest
  form.setAttribute("aria-busy", "true")
  status.textContent = strings[language].working
  queue = queue.then(async () => {
    try { await work(await loadGuide(), isNewest) } catch (error) {
      console.error(error)
      if (isNewest()) {
        problem.textContent = strings[language].failed
        status.textContent = ""
      }
    } finally {
      if (isNewest()) form.removeAttribute("aria-busy")
    }
  })
  return queue
}

async function answerTo(guide, text) {
  const result = await guide.askGuide(text)
  const trail = result.lesson.usedContext ? extend(base, text) : [text]
  if (result.lesson.records.length) base = trail
  return { result, trail }
}

function ask(text) {
  problem.textContent = text ? "" : strings[language].empty
  if (!text) {
    question.setAttribute("aria-invalid", "true")
    return question.focus()
  }
  return run(async (guide, isNewest) => {
    const { result, trail } = await answerTo(guide, text)
    if (!isNewest()) return
    if (askHash(trail) !== location.hash) history.pushState(null, "", address(askHash(trail)))
    showAnswer(result, guide, trail)
  })
}

// Opens an answer from its address: a shared link, or “Back” and “Forward”.
const replay = trail => run(async (guide, isNewest) => {
  forget(guide)
  let result
  for (const text of trail) if (isNewest()) ({ result } = await answerTo(guide, text))
  if (isNewest()) showAnswer(result, guide, trail)
})
const forget = guide => {
  guide.forget()
  base = []
}

// Empty, the box follows the interface language; with text in it, the direction of the text.
function fitQuestion() {
  question.dir = question.value ? "auto" : direction(language)
  question.style.height = "auto"
  question.style.height = `${question.scrollHeight}px`
}
form.addEventListener("submit", event => { event.preventDefault(); void ask(question.value.trim()) })
question.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit() }
})
question.addEventListener("input", () => { fitQuestion(); problem.textContent = ""; question.removeAttribute("aria-invalid") })
document.addEventListener("click", event => {
  const sample = event.target.closest("[data-question]")
  if (sample) void ask(sample.dataset.question)
})
answer.addEventListener("click", event => {
  const chosen = event.target.closest("[data-read]")
  if (chosen) {
    renderAnswer(chosen.dataset.read)
    answer.querySelector(`[data-read="${chosen.dataset.read}"]`).focus({ preventScroll: true })
  }
  if (event.target.closest("[data-restart]")) {
    history.pushState(null, "", address(""))
    restart()
    question.focus()
  }
})

function restart() {
  void run(forget)
  status.textContent = ""
  current = undefined
  answer.hidden = true
  answer.replaceChildren()
  document.body.classList.remove("answered")
  question.placeholder = strings[language].placeholder
}

// Copying addresses and links

async function copyText(text, button, message) {
  try { await navigator.clipboard.writeText(text) } catch {
    status.textContent = strings[language].failed
    return button.previousElementSibling?.select?.() // the address stays selected for copying by hand
  }
  const label = button.textContent
  button.textContent = message
  status.textContent = message
  setTimeout(() => { button.textContent = label }, 1600)
}
document.addEventListener("click", event => {
  const copy = event.target.closest("[data-copy]"), share = event.target.closest("[data-share]")
  if (copy) void copyText(element(copy.dataset.copy).value, copy, strings[language].copied)
  if (share) void copyText(location.origin + address(pageHash()), share, strings[current.lang].copied)
})
for (const input of document.querySelectorAll("[data-path]")) input.value = location.origin + input.dataset.path

// First visit, links to a record or a question, and offline use

function followHash() {
  const { hash } = location, trail = trailIn(hash)
  const record = /^#record-([a-z0-9-]+)$/u.exec(hash)?.[1]
  if (record) return openRecord(record)
  if (reader.open) reader.close()
  if (trail.length && askHash(trail) !== pageHash()) void replay(trail)
  else if (!hash && (current || form.hasAttribute("aria-busy"))) restart()
}
addEventListener("popstate", followHash)
if (preferred() !== language) applyLanguage(preferred())
else settleCouplets(document, language)
followHash()
void loadGuide()
if ("serviceWorker" in navigator && location.protocol === "https:") void navigator.serviceWorker.register("/sw.js").catch(() => { /* the site works without it */ })
