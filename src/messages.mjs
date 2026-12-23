// What the guide says when it finds nothing, or when a question names the wrong author.
import { records } from "../data/corpus.mjs"

const byId = new Map(records.map(record => [record.id, record]))
const title = (id, lang) => (byId.get(id)?.title[lang] || "").replace(/\s*\(.*\)$/u, "")
// A title that has quotation marks of its own, «Тоҷикон»-и Бобоҷон Ғафуров, gets no second pair.
const quoted = (id, lang) => {
  const name = title(id, lang)
  return /[«“"]/u.test(name) ? name : lang === "en" ? `“${name}”` : `«${name}»`
}

const refusals = {
  greeting: {
    en: "Hello! Ask about a poet, a poem, a proverb, a book or a single word.",
    tg: "Салом! Дар бораи шоир, шеър, мақол, китоб ё калимае бипурсед.",
    fa: "سلام! دربارهٔ یک شاعر، شعر، ضرب‌المثل، کتاب یا واژه بپرسید.",
    ru: "Здравствуйте! Спросите о поэте, стихотворении, пословице, книге или отдельном слове."
  },
  fact: {
    en: name => `The collection has a record on ${name}, but it does not answer this question.`,
    tg: name => `Дар маҷмӯа дар бораи ${name} маълумот ҳаст, аммо ҷавоби ин савол дар он нест.`,
    fa: name => `در مجموعه دربارهٔ ${name} مطلبی هست، اما پاسخ این پرسش در آن نیست.`,
    ru: name => `В коллекции есть запись ${name}, но ответа на этот вопрос в ней нет.`
  },
  outside: {
    en: "This person or work is not in the collection yet.",
    tg: "Ин шахс ё асар ҳанӯз дар маҷмӯа нест.",
    fa: "این شخص یا اثر هنوز در مجموعه نیست.",
    ru: "Этого человека или произведения в коллекции пока нет."
  },
  topic: {
    en: "The collection has nothing on this topic.",
    tg: "Дар маҷмӯа дар ин мавзӯъ чизе ёфт нашуд.",
    fa: "در مجموعه چیزی دربارهٔ این موضوع پیدا نشد.",
    ru: "На эту тему в коллекции ничего нет."
  },
  unknown: {
    en: "The collection has no reliable answer to this question.",
    tg: "Дар маҷмӯа барои ин савол ҷавоби боэътимод нест.",
    fa: "در مجموعه پاسخ قابل اعتمادی برای این پرسش نیست.",
    ru: "В коллекции нет надёжного ответа на этот вопрос."
  }
}
const corrections = {
  en: (work, author, claimed) => `${work} is by ${author}, not by ${claimed}.`,
  tg: (work, author, claimed) => `${work} асари ${author} аст, на асари ${claimed}.`,
  fa: (work, author, claimed) => `${work} از ${author} است، نه از ${claimed}.`,
  ru: (work, author, claimed) => `Автор ${work} — ${author}, а не ${claimed}.`
}

export function refusalText({ why = "unknown", about = [] }, lang) {
  const reason = why.split(":")[0]
  if (reason === "fact" || (reason === "work" && about.length) || (reason === "unknown" && about.length)) return refusals.fact[lang](quoted(about[0], lang))
  return (refusals[reason === "work" ? "outside" : reason] || refusals.unknown)[lang]
}

export const correctionText = ({ work, author, claimed }, lang) =>
  corrections[lang](quoted(work, lang), title(author, lang), title(claimed, lang))
