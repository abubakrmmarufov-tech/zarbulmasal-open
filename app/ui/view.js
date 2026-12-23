// Turns records and answers into markup. The build uses the same functions to prepare the first page.
import { couplets } from "../../data/couplets.mjs"
import { records, sources } from "../../data/corpus.mjs"
import { sentences } from "../../src/sentences.mjs"
import { coupletView } from "./couplet.js"
import { html } from "./html.js"
import { direction, languageNames, languages, persianDigits, strings } from "./strings.js"

export const byId = new Map(records.map(record => [record.id, record]))
export const shelfOrder = ["poets", "poems", "proverbs", "glossary", "history", "books"]
export const poets = Object.keys(couplets).map(id => ({ id, poet: records.find(record => record.kind === "poets" && record.scope === byId.get(id).scope) }))

// A title is repeated in the other alphabet: Persian script for Tajik readers, Tajik for everyone else.
const twin = lang => lang === "tg" ? "fa" : "tg"
const inLanguage = (lang, text) => html`<bdi lang="${lang}" dir="${direction(lang)}">${text}</bdi>`
const shortName = (record, lang) => record.title[lang].replace(/\s*\(.*\)$/u, "")

const markedText = (text, position) => sentences(text).map((part, i) => i === position ? html`<mark>${part}</mark> ` : `${part} `)

export function recordView(id, lang, { heading = "h3", marked = -1 } = {}) {
  const record = byId.get(id), t = strings[lang]
  const translation = record.excerpt?.[lang]
  const related = (record.related || []).filter(item => byId.has(item))
  const title = html`${inLanguage(lang, record.title[lang].replace(/-(?=\p{L})/gu, "-\u2060"))}` // “al-Din” stays on one line
  return html`<article class="record" data-record="${id}">
    <header>
      <p class="kind">${t.kind[record.kind]}</p>
      ${heading === "h2" ? html`<h2>${title}</h2>` : html`<h3>${title}</h3>`}
      ${record.kind === "proverbs" ? "" : html`<p class="twin">${inLanguage(twin(lang), record.title[twin(lang)])}</p>`}
    </header>
    ${couplets[id] ? coupletView(id, lang) : ""}
    ${record.rights === "traditional-short-expression" && lang !== "tg" ? html`<blockquote class="proverb" lang="tg" dir="ltr">${record.excerpt.tg}</blockquote>` : ""}
    ${couplets[id] && (lang === "en" || lang === "ru") ? html`<figure class="translation"><blockquote>${translation.split("\n").map(part => html`<span>${part}</span> `)}</blockquote><figcaption>${t.translation}</figcaption></figure>` : ""}
    <p class="description">${markedText(record.description[lang], marked)}</p>
    <div class="record-foot">
      <p class="sources"><span class="label">${t.sources}</span> ${record.refs.map(ref => html`<a href="${sources[ref].url}" rel="noopener">${sources[ref].label}</a>`)}</p>
      ${related.length ? html`<p class="related"><span class="label">${t.seeAlso}</span> ${related.map(item => recordLink(item, lang))}</p>` : ""}
    </div>
  </article>`
}

export const recordLink = (id, lang) => html`<a href="#record-${id}" data-open="${id}">${inLanguage(lang, shortName(byId.get(id), lang))}</a>`

export const shelfView = lang => shelfOrder.map(kind => {
  const items = records.filter(record => record.kind === kind)
  return html`<section class="shelf" aria-labelledby="shelf-${kind}">
    <h3 id="shelf-${kind}">${strings[lang].kinds[kind]} <span class="count">${lang === "fa" ? persianDigits(items.length) : items.length}</span></h3>
    <ul>${items.map(record => html`<li><a href="#record-${record.id}" data-open="${record.id}">
      <span class="entry">${inLanguage(lang, record.title[lang])}</span> <span class="entry-twin">${inLanguage(twin(lang), record.title[twin(lang)])}</span></a></li>`)}</ul>
  </section>`
})

export const poetChoice = (lang, chosen) => poets.map(({ id, poet }) => html`<label class="choice"><input type="radio" name="verse" value="${id}"${id === chosen ? html` checked` : ""}><span>${shortName(poet, lang)}</span></label>`)

export const languageChoice = (name, chosen, label) => html`<fieldset class="languages"><legend class="sr-only">${label}</legend>${languages.map(lang =>
  html`<label lang="${lang}"><input type="radio" name="${name}" value="${lang}"${lang === chosen ? html` checked` : ""}><span>${languageNames[lang]}</span></label>`)}</fieldset>`

export const samplesView = (lang, exclude) => {
  const t = strings[lang]
  return html`${t.samples.filter(sample => sample !== exclude).map(sample => html`<button type="button" class="chip" data-question="${sample}">${sample}</button> `)}<button type="button" class="chip" data-question="${t.lessonQuestion}">${t.lesson}</button>`
}

export function answerView({ lesson, question, specialists, ms }, lang, { message, marks }) {
  const t = strings[lang], ids = lesson.records.map(record => record.id).filter(id => byId.has(id))
  const near = (lesson.near || []).filter(id => byId.has(id))
  const names = specialists.map(kind => t.kinds[kind]).join(lang === "fa" ? "، " : ", ")
  return html`
    <h2 id="answer-title" tabindex="-1"><span class="sr-only">${t.answer}: </span><bdi dir="auto">${question}</bdi></h2>
    <div class="answer-head">
      <p class="answer-meta">${ids.length ? t.found(ids.length, ms) : t.refused}</p>
      <p class="read-in"><span class="label">${t.answerLanguage}</span> ${languages.map(item => html`<button type="button" lang="${item}" data-read="${item}" aria-pressed="${item === lang}">${languageNames[item]}</button> `)}</p>
    </div>
    ${message ? html`<p class="message">${message}</p>` : ""}
    <div class="records">${ids.map((id, i) => recordView(id, lang, { marked: marks[i] }))}</div>
    ${near.length ? html`<div class="nearest"><h3>${t.nearest}</h3>${near.map(id => recordView(id, lang))}</div>` : ""}
    ${!ids.length ? html`<div class="retry"><h3>${t.tryThese}</h3><div class="chips">${samplesView(lang, question)}</div></div>` : ""}
    <div class="answer-foot">
      <details><summary>${t.how}</summary><p>${ids.length ? t.howFound(names) : t.howRefused}${marks.some(mark => mark >= 0) ? ` ${t.highlighted}` : ""}</p></details>
      <div class="chips"><button type="button" class="quiet" data-share>${t.copyLink}</button> <button type="button" class="quiet" data-restart>${t.startOver}</button></div>
    </div>`
}
