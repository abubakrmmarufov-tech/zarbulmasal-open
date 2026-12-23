// A couplet in two alphabets. Choosing a word marks its twin and draws a line between the two.
import { couplets } from "../../data/couplets.mjs"
import { html } from "./html.js"

const bare = word => word.replace(/^[«"“(]+|[»"”).,:;!?،؛]+$/gu, "")
// Tajik and Persian readers know the word itself, so they see a meaning in the other two languages.
const meaning = (word, lang) => lang === "en" ? word.en : lang === "ru" ? word.ru : lang === "tg" ? `${word.ru} · ${word.en}` : word.en

const wordsOf = (words, lang, row) => words.map((word, column) => {
  const key = `${row}-${column}`
  return lang === "tg"
    ? html`<button type="button" class="word" data-word="${key}" tabindex="${key === "0-0" ? 0 : -1}">${word.tg}</button> `
    : html`<span class="word" data-word="${key}">${word.fa}</span> `
})
const longLine = 44
const isLong = lines => lines.some(words => words.map(word => word.tg).join(" ").length > longLine)

// Each Tajik line stands above the same line in Persian script, so the thread runs only through the gap between them.
export const coupletView = (id, lang) => html`<div class="couplet${isLong(couplets[id]) ? " long" : ""}" data-couplet="${id}"><div class="couplet-body">
    <div class="verse">${couplets[id].map((words, row) => html`
      <p class="line-tg" lang="tg" dir="ltr">${wordsOf(words, "tg", row)}</p>
      <p class="line-fa" lang="fa" dir="rtl">${wordsOf(words, "fa", row)}</p>`)}
      <svg class="thread" aria-hidden="true"><path/></svg>
    </div>
    <p class="gloss" aria-live="polite">${glossView(id, "0-0", lang)}</p>
  </div></div>`

function glossView(id, key, lang) {
  const [row, column] = key.split("-").map(Number)
  const word = couplets[id][row][column]
  return html`<bdi lang="tg">${bare(word.tg)}</bdi> <bdi lang="fa" class="gloss-fa">${bare(word.fa)}</bdi> <span class="gloss-meaning" dir="ltr">${meaning(word, lang)}</span>`
}

function drawThread(couplet, from, to) {
  const box = couplet.querySelector(".verse").getBoundingClientRect()
  const [a, b] = [from.getBoundingClientRect(), to.getBoundingClientRect()]
  const [x1, y1, x2, y2] = [a.left + a.width / 2 - box.left, a.bottom - box.top, b.left + b.width / 2 - box.left, b.top - box.top]
  const middle = (y1 + y2) / 2
  // On a narrow screen a line can break. The thread would then cross the words below, so the marking is enough.
  const clear = from.offsetTop === from.parentElement.lastElementChild.offsetTop && to.offsetTop === to.parentElement.firstElementChild.offsetTop
  couplet.querySelector(".thread path").setAttribute("d", clear ? `M${x1} ${y1}C${x1} ${middle} ${x1} ${middle} ${(x1 + x2) / 2} ${middle}S${x2} ${middle} ${x2} ${y2}` : "")
}

export function chooseWord(couplet, key, { lang, focus = false }) {
  const twins = couplet.querySelectorAll(`[data-word="${key}"]`)
  if (twins.length !== 2) return
  for (const word of couplet.querySelectorAll(".word")) {
    word.classList.toggle("chosen", word.dataset.word === key)
    if (word.tagName === "BUTTON") {
      word.tabIndex = word.dataset.word === key ? 0 : -1
      word.setAttribute("aria-pressed", String(word.dataset.word === key))
    }
  }
  couplet.querySelector(".gloss").innerHTML = glossView(couplet.dataset.couplet, key, lang)
  drawThread(couplet, ...twins)
  if (focus) twins[0].focus({ preventScroll: true })
}

const chosenKey = couplet => couplet.querySelector(".word.chosen")?.dataset.word || "0-0"

// One tab stop per couplet; the arrow keys move between its words.
export function watchCouplets(root, currentLanguage) {
  const pick = event => {
    const word = event.target.closest?.(".word")
    const couplet = word?.closest(".couplet")
    if (couplet && word.dataset.word !== chosenKey(couplet)) chooseWord(couplet, word.dataset.word, { lang: currentLanguage() })
  }
  root.addEventListener("click", pick)
  root.addEventListener("pointerover", event => { if (event.pointerType === "mouse") pick(event) })
  root.addEventListener("focusin", pick)
  root.addEventListener("keydown", event => {
    const couplet = event.target.closest?.(".word")?.closest(".couplet")
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!couplet || !step) return
    event.preventDefault()
    const keys = [...couplet.querySelectorAll("button.word")].map(word => word.dataset.word)
    chooseWord(couplet, keys[(keys.indexOf(chosenKey(couplet)) + step + keys.length) % keys.length], { lang: currentLanguage(), focus: true })
  })
}

export const settleCouplets = (root, lang) => {
  for (const couplet of root.querySelectorAll(".couplet")) {
    if (!couplet.offsetParent) continue
    const chosen = couplet.querySelectorAll(".word.chosen")
    // A new size moves only the thread. Writing the meaning again would make a screen reader repeat it.
    if (chosen.length === 2) drawThread(couplet, ...chosen)
    else chooseWord(couplet, "0-0", { lang })
  }
}
