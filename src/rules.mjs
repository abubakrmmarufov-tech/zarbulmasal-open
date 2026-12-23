// The rules of the first release: follow-up questions, lessons that ask for several kinds of
// material, browsing and questions sent to one specialist.
import { kinds, records } from "../data/corpus.mjs"
import { namesOf } from "../data/names.mjs"
import { normalize, remembered } from "./words.mjs"

export const terms = {
  poets: /\bpoets?\b|biograph|teach me about|who (?:was|is)|\b(?:born|died|die|lived|live)\b|шоир|зиндаг[иӣ]|к[иӣ]\s+(?:буд|аст)|кист|شاعر|زندگی|(?:که|کی)\s+(?:بود|است)|کیست|биограф|поэт|кто так/u,
  poems: /\b(?:poems?|poetry|verses?|couplets?|ghazals?|quatrains?|rubai\w*)\b|opening line|шеър|байт|ғазал|рубоӣ|рубоиёт|شعر|بیت|غزل|رباعی|стих|газел|рубаи|четверостиш/u,
  proverbs: /proverb|saying|мақол|зарбулмасал|مثل|пословиц/u,
  history: /history|story behind|historical|background|court|capital|samanid|таърих|дарбор|пойтахт|تاریخ|دربار(?!ه)|دلیل سرودن|двор|истори|саманид|литературн/u,
  glossary: /glossary|translate the|difficult words|defin|meaning of|words? (?:in|mean)|(?:and|about|explain) the words\b|калима|луғат|тарҷума|ترجمه|واژه|словар|перев|означа/u,
  books: /\b(?:books?|editions?|bibliography|reading)\b|read more|where (?:can|should|do) i (?:read|find)|further read|китоб|нашр|کتاب|چاپ|книг|изда/u
}
export const authorship = /(?:which|what) (?:poet|writer|author) (?:wrote|said|composed)|(?:кадом|чӣ) (?:шоир|нависанда|адиб)\p{L}* (?:онро |инро )?(?:навишт|гуфт|суруд|эҷод)|(?:کدام|چه) (?:شاعر|نویسنده)\p{L}* (?:نوشت|گفته|گفت|سرود)|как(?:ой|ому) (?:поэт|писател|автор)\p{L}* (?:написал|сочинил|создал|принадлеж)|who (?:wrote|composed|authored)|written by whom|who (?:is|was) (?:the|its) (?:author|writer|poet)(?! of (?:a|an|this week))|муаллиф|к[иӣ].*(?:навишт|суруд|гуфтааст|эҷод кард)|(?:шоир|нависанда)(?:аш| он| ин)? к[иӣ]|(?:چه کسی|کی).*(?:نوشت|سرود|گفته)|(?:شاعر|نویسنده|سراینده)(?:\s?\u200c?اش|ش| آن| این)? (?:کیست|که بود|چه کسی)|кто (?:\p{L}+ )?(?:написал|сочинил|создал|автор)|(?:^|\s)автор(?! статьи)/u
export const referencesRecentSubject = /\b(?:it|its|he|him|his|she|her|they|their|that|this)\b|^(?:and|also)\b|read more\b|more about\b|the words\b|words mean\b|\bӯ|дар бораи он|این شعر|آن را|آن شعر|что это|этом|этого|он написал/u
// The same answer in another language: “And in Russian?”, “Инро ба англисӣ тарҷума кун”.
const languages = {
  en: "(?:english|tajik|persian|farsi|russian)", tg: "(?:забони )?(?:англисӣ|тоҷикӣ|форсӣ|русӣ)",
  fa: "(?:زبان )?(?:انگلیسی|تاجیکی|فارسی|روسی)", ru: "по-(?:английски|таджикски|персидски|русски)"
}
// “How do you say it in Russian?”, “به روسی چه می‌گویند؟”
const sayItIn = new RegExp(`^(?:and |also |а |ва |و |ҳам |هم )?(?:how (?:do|would) (?:you|we|they) say (?:it|this|that) in ${languages.en}|what is (?:it|this|that) in ${languages.en}` +
  `|(?:ин |инро |онро )?(?:ба|бо) ${languages.tg} (?:чӣ|чӣ хел|чӣ тавр|чӣ гуна) (?:мешавад|мегӯянд|гуфта мешавад|мегӯем)` +
  `|(?:این |این را |آن را )?(?:به|در) ${languages.fa} (?:چه|چی|چطور|چگونه) (?:می\\s?\u200c?)?(?:گویند|شود|شه|گن|گوییم)` +
  `|(?:این را |آن را )?به ${languages.fa} هم (?:بگو|بگویید|بنویس|بنویسید|نشان بده|نشان دهید)|(?:инро |онро )?(?:ба|бо) ${languages.tg} ҳам (?:гӯ|гӯй|гӯед|бигӯ|бигӯед|нишон деҳ|нишон диҳед|нависед)` +
  `|как (?:это |его |её )?(?:будет |сказать |звучит |говорят )?(?:это )?${languages.ru}(?: будет| звучит)?)[?.!؟]*$`, "u")
export const forLanguageOnly = { test: text => sayItIn.test(text) || languageRequest.test(text) }
const languageRequest = /^(?:and |also |please |now |а |ва |лутфан |و |لطفا )*(?:(?:(?:say|show|repeat|translate|explain|read) (?:it|that|this) )?(?:in|into|to) (?:english|tajik|persian|farsi|russian)|(?:инро |онро )?(?:ба|бо) (?:забони )?(?:англисӣ|тоҷикӣ|форсӣ|русӣ)(?: (?:тарҷума|нишон|шарҳ|такрор)?\s?(?:кун|кунед|гӯ|гӯй|гӯед|бигӯ|деҳ|диҳед))?|(?:این را |آن را )?به (?:زبان )?(?:انگلیسی|تاجیکی|فارسی|روسی)(?: (?:ترجمه|تکرار)?\s?(?:کن|کنید|بگو|بگویید))?|(?:(?:переведи|повтори|скажи|покажи|объясни)(?:те)? )?(?:это |его |её )?(?:по-(?:английски|таджикски|персидски|русски)|на (?:английск|таджикск|персидск|русск)(?:ом|ий)(?: язык(?:е)?)?))(?:[,،]?\s+(?:please|пожалуйста|лутфан|لطفا))?[?.!؟]*$/u
const biographicalPrecision = /\b(?:exact (?:date|day|time|month)|time of day|(?:what|which) (?:month|day))\b/u
const birthOrDeath = /\b(?:born|birth|died|die|death)\b/u
const translatorIdentity = /\b(?:who (?:translated|is the translator)|translator of|(?:did|has) [^?]{1,100} translate)\b/u
const survivingWork = /\b(?:writing|works?|poetry)\b[^?!.]{0,60}\b(?:surviv\w*|still (?:with us|available|extant)|remain\w*|(?:been|was|were) lost)\b/u
const poemTopic = /\b(?:poems?|verses?|couplets?)\b[^?!.]{0,105}?\babout\s+([^?!.]+)[?!.]*$/u

// Russian and Tajik add endings to names: Хафиза, Фирдавсиро, Бухаре.
const nameEndings = name => {
  // Persian ezafe: یادداشتهای عینی, شاهنامه‌ی فردوسی.
  if (/\p{Script=Arabic}$/u.test(name)) return name.trim().length > 3 ? [name, name + "ی"] : [name]
  if (!/\p{Script=Cyrillic}$/u.test(name)) return [name]
  const base = name.slice(0, -1)
  if (/а$/u.test(name)) return [name, name + "ро", ...["ы", "у", "е", "ой", "и"].map(end => base + end)]
  if (/й$/u.test(name)) return [name, name + "ро", ...["и", "я", "ю", "ем", "е"].map(end => base + end)]
  if (/[аеёиоуыэюяӣӯ]$/u.test(name)) return [name, name + "ро"]
  return [name, ...["ро", "и", "а", "у", "ом", "е", "ам", "он"].map(end => name + end)]
}

const stopWords = new Set(("a an and about are as at be behind by can could did die do does for find from give had has have he her him his how i in is it its me more of on or please read relate related say she show someone tell than that the their them then there they this to us want was we were what when where which who will with word words would you your meaning mean means explain wrote authored composed poem poems poetry poet poets proverb proverbs history glossary books book bibliography story title english persian farsi tajik russian capital s work works known know written " +
  "чӣ ки дар аз ба ва ин он як аст буд кист чиро бораи калима китоб шеър тоҷикӣ фаҳмонед " +
  "چه چی چیست کیست در و از به که است این آن یک را برای درباره معنی یعنی کنید بگو شعر کتاب " +
  "что кто какой про это в на кто такой такая где по о об и за из как книга стих стихотворение слово " +
  // The same “tell me”, “explain” and “show me” requests that English already ignores.
  "маъно маънои маънояш яъне кай навишта шудааст маълумот маълумоте деҳ диҳед деҳед гӯй гӯед бигӯ бигӯед нақл кун кунед шарҳ нишон хонед робита доранд лутфан ман маро мо ба бо " +
  "رابطه ارتباط دارند توضیح بده بدهید دهید شرح معرفی بگویید نشان لطفا لطفاً من مرا می خواهم بدانم با ی ای درباره " +
  "расскажи расскажите объясни объясните покажи покажите рассказывает рассказывается чём чем мне пожалуйста хочу узнать его её их связь связаны " +
  "relation relationship connection connected"
).split(/\s+/u))

export const tokens = value => normalize(value).normalize("NFD")
  .replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC")
  .match(/[\p{L}\p{M}\p{N}]+/gu) || []
export const phrase = value => " " + tokens(value).join(" ") + " "
export const significant = words => [...new Set(words)].filter(word => word.length > 1 && !stopWords.has(word))
export const catalog = new Map(records.map(record => [record.id, record]))

export const index = records.map(record => {
  const names = record.kind === "glossary" ? [] : Object.values(record.title)
  const phrases = [...names, ...namesOf(record.id)].flatMap(name => {
    return nameEndings(phrase(name).trimEnd()).map(form => form + " ")
  })
  return {
    record,
    names: [...new Set(phrases)],
    vocabulary: new Set(tokens([...Object.values(record.title), ...Object.values(record.description),
      ...Object.values(record.excerpt || {}), ...namesOf(record.id)].join(" ")))
  }
})

// Persian titles are often typed as two words (شاه نامه for شاهنامه).
function splitTitle(name, words) {
  const title = name.trim()
  if (title.length < 6 || !/^\p{Script=Arabic}+$/u.test(title)) return undefined
  const at = words.findIndex((word, i) => word + words[i + 1] === title)
  return at < 0 ? undefined : ` ${words[at]} ${words[at + 1]} `
}

// Latin spellings of one name differ mostly in vowels: safarname, safarnāma, safarnameh.
const looseKey = word => word.replace(/kh|x/gu, "h").replace(/gh|q/gu, "g").replace(/ow|oo|ou|w|v/gu, "u").replace(/ee|y/gu, "i").replace(/o/gu, "u").replace(/e/gu, "a")
  .replace(/(.)\1+/gu, "$1").replace(/ah?$/u, "")
const looseNames = index.filter(({ record }) => record.kind !== "glossary").flatMap(({ record, names }) => names.map(name => name.trim()).filter(name => /^[a-z]{6,}$/u.test(name)).map(name => [looseKey(name), record]))
const looseMatch = (record, words) => words.map(word => /^[a-z]{6,}$/u.test(word) && looseNames.some(([key, owner]) => owner === record && key.length >= 5 && key === looseKey(word)) ? ` ${word} ` : undefined).find(Boolean)

export const namedRecords = remembered(query => {
  const searched = phrase(query)
  const words = tokens(query)
  const found = index.flatMap(({record, names}) => {
    const matched = names.filter(name => searched.includes(name)).sort((a, b) => b.length - a.length)[0] ||
      names.map(name => splitTitle(name, words)).find(Boolean) || looseMatch(record, words)
    return matched ? [{record, matched}] : []
  }).sort((a, b) => b.matched.length - a.matched.length)
  // “ҷӯи” inside the title “Бӯи ҷӯи Мӯлиён” is part of the title, so it does not name the glossary word.
  return found.flatMap(({record, matched}, i) => {
    const rest = found.slice(0, i).reduce((text, longer) => longer.matched.length > matched.length && longer.matched.includes(matched) ? text.replaceAll(longer.matched, "  ") : text, searched)
    if (rest.includes(matched)) return [{record, matched}]
    const elsewhere = index.find(item => item.record === record).names.find(name => rest.includes(name))
    return elsewhere ? [{record, matched: elsewhere}] : []
  })
})

function searchKind(kind, words) {
  if (!words.length) return []
  return index.filter(item => item.record.kind === kind).map(({record, vocabulary}) => ({
    record,
    hits: words.filter(word => vocabulary.has(word)).length
  })).filter(item => item.hits >= Math.max(1, Math.ceil(words.length * .67)))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3).map(item => item.record)
}

function domainMatches(kind, subject, named, words, browse) {
  const exact = named.map(item => item.record).filter(record => record.kind === kind)
  if (exact.length) return exact
  if (subject) {
    if (subject.kind === kind) return [subject]
    const linked = records.filter(record => record.kind === kind &&
      (subject.related?.includes(record.id) || record.related?.includes(subject.id)))
    if (linked.length) return linked
    return subject.scope === "general" ? [] : records.filter(record => record.kind === kind && record.scope === subject.scope)
  }
  return browse ? records.filter(record => record.kind === kind) : searchKind(kind, words)
}

function planSpelled(query, { previous, only } = {}) {
  const normalized = normalize(query.trim())
  const named = namedRecords(normalized)
  const whoWrote = authorship.test(normalized)
  const explicit = named.find(({record}) => record.kind !== "glossary") || named[0]
  const prior = catalog.get(previous?.focus)
  const repeat = prior && forLanguageOnly.test(normalized)
  if (repeat) {
    const matches = (previous.records || []).map(id => catalog.get(id)).filter(Boolean)
    const relevant = matches.length ? matches : [prior]
    return { requested: kinds.filter(kind => relevant.some(record => record.kind === kind)),
      matches: relevant, focus: prior.id, usedContext: true }
  }

  const requested = kinds.filter(kind => terms[kind].test(normalized))
  const queryWords = significant(tokens(normalized))
  // Removing the names lets a bare title or a question such as “What's Bani Adam
  // about?” open its record without turning an unrelated claim into a match.
  const unnamed = named.reduce((value, item) => value.replaceAll(item.matched, " "), phrase(normalized))
  const extraWords = significant(tokens(unnamed))
  const bareTitle = explicit && !extraWords.length
  const browse = /^(?:(?:show|list|browse)(?: me)? (?:the )?)?(?:poets|poems|proverbs|history|glossary|books)[?.!]?$/u.test(normalized)
  const scopedFollowUp = !browse && !explicit && prior && (referencesRecentSubject.test(normalized) ||
    (requested.length > 0 && queryWords.length === 0))
  const subject = explicit?.record || (scopedFollowUp ? prior : undefined)

  if (subject?.kind === "poets" && biographicalPrecision.test(normalized) && birthOrDeath.test(normalized)) {
    return { requested: only ? [only] : ["poets"], matches: [] }
  }
  if (subject?.kind === "poets" && survivingWork.test(normalized) && !requested.includes("poets")) {
    if (requested.length === 1 && requested[0] === "poems" && !/\b(?:read|show|quote)\b/u.test(normalized)) requested.pop()
    requested.push("poets")
  }

  const namedWork = named.find(({record}) => record.kind === "poems" || record.kind === "books")?.record
  const namedPoet = named.find(({record}) => record.kind === "poets")?.record
  const work = namedWork || (subject?.kind === "poems" || subject?.kind === "books" ? subject : undefined)
  if (work && translatorIdentity.test(normalized)) {
    return { requested: only ? [only] : [work.kind], matches: [] }
  }
  const topic = requested.includes("poems") && !whoWrote ? poemTopic.exec(normalized)?.[1] : undefined
  const topicWords = topic ? significant(tokens(topic)) : []
  const relevantPoems = topicWords.length ? new Set(searchKind("poems", topicWords)
    .filter(record => namedWork?.kind === "poems" ? record.id === namedWork.id : !subject || record.scope === subject.scope)
    .map(record => record.id)) : null
  if (relevantPoems?.size === 0 && requested.length === 1) {
    return { requested: only ? [only] : ["poems"], matches: [] }
  }
  const author = work && records.find(record => record.kind === "poets" && record.scope === work.scope)
  const inconsistentAttribution = author && namedPoet && author.id !== namedPoet.id
  if (work && (whoWrote || inconsistentAttribution)) {
    const matches = author ? [work, author] : [work]
    const relevant = only ? matches.filter(record => record.kind === only) : matches
    return { requested: kinds.filter(kind => relevant.some(record => record.kind === kind)),
      matches: relevant, focus: work.id, usedContext: Boolean(scopedFollowUp) }
  }

  if (!requested.includes("glossary") && named.some(({record}) => record.kind === "glossary") &&
      (bareTitle || /\b(?:mean|word)\b|чӣ|معنی|значит/u.test(normalized))) {
    requested.push("glossary")
  }
  if (subject && !requested.length && (bareTitle || scopedFollowUp)) requested.push(subject.kind)
  const relatedToPoem = subject && (subject.kind === "poems" || records.some(record =>
    record.kind === "poems" && record.related?.includes(subject.id)))
  if (relatedToPoem && scopedFollowUp && /story behind|background/u.test(normalized) &&
      !requested.includes("poems")) requested.push("poems")
  if (browse && !requested.length) requested.push(normalized.replace(/^(?:show|list|browse)(?: me)? (?:the )?|[?.!]$/gu, ""))

  const domains = only ? [only] : requested.length ? requested : kinds
  const allowSubject = Boolean(requested.length || bareTitle || scopedFollowUp)
  const matches = domains.flatMap(kind => {
    const found = domainMatches(kind, allowSubject ? subject : undefined, allowSubject ? named : [],
      explicit && !allowSubject ? extraWords : queryWords, browse)
    return kind === "poems" && relevantPoems ? found.filter(record => relevantPoems.has(record.id)) : found
  })
  const routed = only || requested.length ? domains : kinds.filter(kind => matches.some(record => record.kind === kind))
  return {
    requested: kinds.filter(kind => routed.includes(kind)),
    matches,
    focus: matches.length ? (allowSubject ? subject?.id : undefined) || matches[0].id : undefined,
    usedContext: Boolean(scopedFollowUp && matches.length)
  }
}

const conjunction = / (?:and|ва|و|и) /u

// “Rudaki and Bukhara” names two records. The planner follows one subject, so the second
// name is added when a conjunction stands between the two names.
export function coordinatedRecords(query) {
  const text = phrase(normalize(query))
  const placed = namedRecords(query).filter(({record}) => record.kind !== "glossary")
    .map(({record, matched}) => ({ record, start: text.indexOf(matched), end: text.indexOf(matched) + matched.length }))
    .sort((a, b) => a.start - b.start)
  const joined = placed.flatMap((item, i) => {
    const next = placed[i + 1]
    return next && next.start >= item.end - 1 && conjunction.test(` ${text.slice(item.end - 1, next.start + 1)} `)
      ? [item.record, next.record] : []
  })
  return [...new Set(joined)]
}

export function planCoordinated(query, options) {
  const base = planSpelled(query, options)
  const normalized = normalize(query)
  if (authorship.test(normalized) || biographicalPrecision.test(normalized) || translatorIdentity.test(normalized)) return base
  const joined = coordinatedRecords(query).filter(record => !options?.only || record.kind === options.only)
  // Words left over after the names and the request (“bitcoin”, “weather”) mean the question
  // asks for something the names alone do not answer, so a refusal stands.
  const rest = namedRecords(query).reduce((text, {matched}) => text.replaceAll(matched, "  "), phrase(normalized))
  if (!joined.length || (!base.matches.length && significant(tokens(rest)).length)) return base
  const matches = [...new Set([...base.matches, ...joined])]
  return { ...base, matches, focus: base.focus || matches[0].id,
    requested: kinds.filter(kind => base.requested.includes(kind) || joined.some(record => record.kind === kind)) }
}

