// Which of the four reading languages an answer should use.
import { records } from "../data/corpus.mjs"
import { restoreTajik } from "./tajik-input.mjs"
import { normalize } from "./words.mjs"

const requested = {
  en: /\b(?:in|into|to) english\b|(?:ба|бо)(?: забони)? англисӣ|به (?:زبان )?انگلیسی|по-английски|на английск(?:ом|ий)/u,
  tg: /\b(?:in|into|to) tajik\b|(?:ба|бо)(?: забони)? тоҷикӣ|به (?:زبان )?تاجیکی|по-таджикски|на таджикск(?:ом|ий)/u,
  fa: /\b(?:in|into|to) (?:persian|farsi)\b|(?:ба|бо)(?: забони)? форсӣ|به (?:زبان )?فارسی|по-персидски|на персидск(?:ом|ий)/u,
  ru: /\b(?:in|into|to) russian\b|(?:ба|бо)(?: забони)? русӣ|به (?:زبان )?روسی|по-русски|на русск(?:ом|ий)/u
}
// “How do you say it in Tajik?” is a question about Tajik words; “Explain it in Tajik” asks for a Tajik answer.
const asksToAnswer = /\b(?:answer|explain|tell|show|reply|read|write|describe|translate|please|and)\b|ҷавоб|шарҳ|фаҳмон|нишон|гӯ|нақл|тарҷума кун|ترجمه کن|переведи|پاسخ|جواب|توضیح|بگو|بده|نشان|شرح|ответ|объясн|расскаж|покаж|опиш|дай|пожалуйста|переведи/u
const shortRequest = 4

const quoted = /[«“"„‘][^»”"“’]*[»”"“’]/gu
const russianWords = /(?<!\p{L})(?:кто|что|чём|чем|чего|как|какой|какая|какое|какие|каким|каком|где|когда|почему|зачем|сколько|чьё|чей|чья|это|для|про|из|на|о|об|и|в|с|у|он|она|его|её|их|или|мне|есть|ли|был|была|расскажи|объясни|покажи|стихи|слово|означает|значит)(?!\p{L})|[ыщ]/giu
const tajikWords = /(?<!\p{L})(?:кӣ|ки|кист|чӣ|чи|чист|буд|аст|ва|аз|дар|ба|барои|бораи|ин|он|кадом|кай|куҷо|кучо|чаро|чанд|дорад|дошт|маъно\p{L}*|маънӣ|шеър\p{L}*|шеър|байти?|мақол\p{L}*|калима\p{L}*|китоб\p{L}*|шоир\p{L}*|кунед|деҳ|диҳед)(?!\p{L})|[ӯӣҷҳғқ]/giu
const persianChat = /\b(?:bood|bovad|chie|kie|chiye|kiye|chieh|kieh|koja|ro|ke|key|az ki|mi\w+|yek\w*|baraye|darbare\w*|darbareye|tamoom|kard[eh]+|neveshte|umad|beshno|ney|male|ast\?|\w+ye)\b|\w-(?:ye|e)\b|\b(?:sher|shere|kalame)\b/giu
const tajikChat = /\b(?:bud|dar kujo|kujo|kadom|baroi|borai|chi tavr|yak\w*|me[bdgkmnrsx]\w+|oyad|muliyon|sheri|kitobi|shoir\w*|kalimai|chist|kist|navisht\w*|va)\b/giu
const count = (text, pattern) => (text.match(pattern) || []).length

function byScript(text) {
  const letters = { arabic: count(text, /\p{Script=Arabic}/gu), cyrillic: count(text, /\p{Script=Cyrillic}/gu), latin: count(text, /\p{Script=Latin}/gu) }
  return Object.entries(letters).sort((a, b) => b[1] - a[1])[0]
}

const collectionWords = Object.fromEntries(["tg", "ru"].map(lang => [lang, new Set(records.flatMap(record =>
  normalize([record.title[lang], record.description[lang], record.excerpt?.[lang] || ""].join(" ")).match(/[\p{L}\p{M}]+/gu)))]))
const russianRequest = /(?<!\p{L})(?:объясн|расскаж|покаж|опиш|переведи|найди|что |кто |какой |какая |почему |сколько )/u

function cyrillicLanguage(text, query) {
  if (russianRequest.test(text)) return "ru"
  const russian = count(text, russianWords), tajik = count(text, tajikWords)
  if (russian !== tajik) return russian > tajik ? "ru" : "tg"
  if (restoreTajik(query)) return "tg"
  // A single word such as “дарё” or “дружба”: the texts of the collection show which language uses it.
  const known = lang => (text.match(/[\p{L}\p{M}]+/gu) || []).filter(word => collectionWords[lang].has(word)).length
  return known("tg") > known("ru") || /(?<!\p{L})салом(?!\p{L})/u.test(text) ? "tg" : "ru"
}

function latinLanguage(text, query) {
  const persian = count(text, persianChat), tajik = count(text, tajikChat), restored = restoreTajik(query)
  if (/\b(?:the|what|who|whose|which|where|when|why|how|is|are|was|were|does|did|of|about|tell|show|me|my|please|a|an)\b(?!['’ʿ])/u.test(text)) return "en"
  if (persian > tajik && (restored || persian > 1)) return "fa"
  return restored?.isTajik || (restored && tajik) ? "tg" : "en"
}

export function chooseLanguage(query) {
  const text = normalize(query)
  const outside = text.replace(quoted, " ")
  const size = (text.match(/[\p{L}\p{M}-]+/gu) || []).length
  const explicit = Object.entries(requested).find(([, pattern]) => pattern.test(outside))
  if (explicit && !/^(?:как|how) /u.test(outside.trim()) && (size <= shortRequest || asksToAnswer.test(outside))) return explicit[0]
  const [script, letters] = byScript(outside)
  if (!letters) return byScript(text)[0] === "arabic" ? "fa" : "en"
  if (script === "arabic") return "fa"
  return script === "cyrillic" ? cyrillicLanguage(outside, query) : latinLanguage(outside, query)
}
