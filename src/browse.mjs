// Requests that need no search: “show me all proverbs”, “ҳамаи шоирон”, “hello”.
import { normalize, words } from "./words.mjs"

const filler = new Set(words(`show list browse give name see me all the your every collection of tajik persian classical in have you which what are there do
  нишон деҳ диҳед ҳама ҳамаи рӯйхат рӯйхати дода метавонед тоҷикӣ тоҷикон форсӣ кадом
  نشان بده دهید همه همهٔ تمام فهرست لیست تاجیکی فارسی را از
  покажи покажите список все всех всё дай дайте какие есть у вас таджикские персидские классические`))
const kindWords = {
  poets: "poets шоирон шоирҳо شاعران شاعرها поэты поэтов",
  poems: "poems poetry verses couplets шеърҳо ашъор байтҳо шеърҳоро شعرها اشعار ابیات стихи стихов стихотворения стихотворений",
  proverbs: "proverbs sayings мақолҳо зарбулмасалҳо мақолҳоро мақолу مثل‌ها ضرب‌المثل‌ها ضرب‌المثلها امثال пословицы пословиц поговорки",
  history: "history таърих تاریخ история историю",
  glossary: "glossary words dictionary луғат калимаҳо вожаҳо واژه‌ها واژگان لغات словарь слова слов",
  books: "books китобҳо асарҳо китобҳоро کتاب‌ها کتابها آثار книги книг"
}
const plain = word => word.replace(/\u200c/gu, "")
const kindOf = new Map(Object.entries(kindWords).flatMap(([kind, list]) => normalize(list).split(/\s+/u).flatMap(item => [item, plain(item), ...words(item)]).map(word => [word, kind])))
const longestRequest = 8

// The one kind of record that a browsing request asks for.
export function browsedKind(query) {
  const asked = normalize(query).replace(/(?<=ضرب) (?=المثل)/gu, "").match(/[\p{L}\p{M}\u200c]+/gu) || []
  if (!asked.length || asked.length > longestRequest) return undefined
  const kinds = asked.map(word => kindOf.get(plain(word)))
  const others = asked.filter((word, i) => !kinds[i] && !words(word).every(part => filler.has(part)))
  const found = [...new Set(kinds.filter(Boolean))]
  return found.length === 1 && !others.length ? found[0] : undefined
}

const greeting = /^(?:hello|hi|hey|good (?:morning|evening|day)|help|start|test|thanks?|thank you|sal[ao]+m|salaam|assalom\p{L}*|салом|ассалом\p{L}*|субҳ ба хайр|рӯз ба хайр|раҳмат|ташаккур|سلام|درود|ممنون|متشکرم|کمک|привет|здравствуй(?:те)?|добрый (?:день|вечер)|спасибо|помощь)(?!\p{L})/u
// These are about the guide itself only when nothing else is in the question: “What is this poem about?” is about the poem.
const site = "(?: (?:site|website|page|app|project|guide|сайт|сомона|саҳифа|барнома|проект|سایت|صفحه|برنامه))?"
const abilities = new RegExp(`^(?:what (?:can|do) you (?:do|know)(?: for me)?|how (?:does|do) (?:this|it|you)${site} work|who are you|what is this${site}|(?:ту |шумо )?чӣ кор(?:ҳо)? карда метавон\\p{L}*|ту кистӣ|шумо кистед|ин чист|ин сомона чист|(?:تو |شما )?چه کار(?:ی|هایی)? (?:می.{0,20}|بلدی)|تو کیستی|شما کیستید|این${site} چیست|что (?:ты умеешь|вы умеете)|кто (?:ты|вы)(?: такой| такая| такие)?|что это(?: за)?${site}|как это работает)[\\s?!.؟]*$`, "u")
export const isGreeting = query => {
  const text = normalize(query).trim()
  return abilities.test(text) || (greeting.test(text) && (text.match(/[\p{L}\p{M}]+/gu) || []).length <= 3)
}
