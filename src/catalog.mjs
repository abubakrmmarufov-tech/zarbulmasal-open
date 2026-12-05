import { kinds, languages, records, sources } from "../data/corpus.mjs"

export const networkName = "zarbulmasal"
export const defaultModel = "zarbul-catalog-v1"
export const guidePrompt = "Teach me about Rudaki, explain a poem, find a related Tajik proverb, and translate the difficult words."

export const label = {
  poets: "Poets", poems: "Poetry", proverbs: "Proverbs", history: "History",
  glossary: "Glossary", books: "Books"
}

const terms = {
  poets: /\bpoets?\b|biograph|teach me about|who (?:was|is)|\b(?:born|died|die|lived|live)\b|шоир|зиндаг[иӣ]|к[иӣ]\s+(?:буд|аст)|кист|شاعر|زندگی|(?:که|کی)\s+(?:بود|است)|کیست|биограф|поэт|кто так/u,
  poems: /\b(?:poems?|poetry|verses?|couplets?)\b|opening line|шеър|байт|شعر|بیت|стих/u,
  proverbs: /proverb|saying|мақол|зарбулмасал|مثل|пословиц/u,
  history: /history|story behind|historical|background|court|capital|samanid|таърих|дарбор|пойтахт|تاریخ|دربار(?!ه)|دلیل سرودن|двор|истори|саманид|литературн/u,
  glossary: /glossary|translate the|difficult words|defin|meaning of|words? (?:in|mean)|(?:and|about|explain) the words\b|калима|луғат|тарҷума|ترجمه|واژه|словар|перев|означа/u,
  books: /\b(?:books?|editions?|bibliography|reading)\b|read more|where (?:can|should|do) i (?:read|find)|further read|китоб|нашр|کتاب|چاپ|книг|изда/u
}
const authorship = /who (?:wrote|composed|authored)|written by whom|муаллиф|к[иӣ].*(?:навишт|суруд)|(?:چه کسی|کی).*(?:نوشت|سرود)|кто (?:написал|сочинил|автор)/u
const languageRequests = {
  en: /in english|ба англисӣ|به انگلیسی|по-английски/u,
  tg: /in tajik|ба тоҷикӣ|به تاجیکی|по-таджикски/u,
  fa: /in (?:persian|farsi)|ба форсӣ|به فارسی|по-персидски/u,
  ru: /in russian|ба русӣ|به روسی|по-русски|на русском/u
}
const referencesRecentSubject = /\b(?:it|its|he|him|his|she|her|they|their|that|this)\b|^(?:and|also)\b|read more\b|more about\b|the words\b|words mean\b|\bӯ|дар бораи он|این شعر|آن را|آن شعر|что это|этом|этого|он написал/u
const forLanguageOnly = /^(?:and\s+|also\s+|please\s+)?(?:(?:say|show|repeat) (?:it|that) )?(?:in (?:english|tajik|persian|farsi|russian)|ба (?:англисӣ|тоҷикӣ|форсӣ|русӣ)|به (?:انگلیسی|تاجیکی|فارسی|روسی)|по-(?:английски|таджикски|персидски|русски)|на русском)(?:[,،]?\s+please)?[?.!؟]*$/u
const biographicalPrecision = /\b(?:exact (?:date|day|time|month)|time of day|(?:what|which) (?:month|day))\b/u
const birthOrDeath = /\b(?:born|birth|died|die|death)\b/u
const translatorIdentity = /\b(?:who (?:translated|is the translator)|translator of|(?:did|has) [^?]{1,100} translate)\b/u
const survivingWork = /\b(?:writing|works?|poetry)\b[^?!.]{0,60}\b(?:surviv\w*|still (?:with us|available|extant)|remain\w*|(?:been|was|were) lost)\b/u
const poemTopic = /\b(?:poems?|verses?|couplets?)\b[^?!.]{0,105}?\babout\s+([^?!.]+)[?!.]*$/u

const aliases = {
  rudaki: ["rudaky", "rudagi", "рӯдакиро"],
  saadi: ["saadi", "sa'di", "sadi", "saʿdi", "саъдӣ", "саъди", "саъдиро", "саади", "سعدی"],
  "muliyan-poem": ["muliyan", "mulian", "mooliyan", "мӯлиён", "مولیان"],
  "bani-adam": ["bani adam", "beni adam", "бани одам", "human beings are members of one another"],
  golestan: ["gulistan", "gulestan", "golestān", "гулистана"],
  shahnama: ["shahnama", "shahnameh", "shahname", "book of kings", "ferdowsi", "фирдавсӣ", "فردوسی", "фирдоуси"],
  samanids: ["samanid", "samanids", "samanid court", "сомониён", "سامانیان", "саманиды", "саманидов", "саманидах", "саманидами",
    "саманидская династия", "саманидской династии", "саманидскую династию"],
  bukhara: ["bukhara", "bukhoro", "бухоро", "бухара", "бухаре", "بخارا"],
  "rudaki-edition": ["said nafisi", "sa'id nafisi", "saʿid nafisi"],
  "word-buy": ["būy", "booy", "бӯй", "буи", "запах", "بو"],
  "word-juy": ["juy", "jūy", "jooy", "ҷӯй", "ҷӯи", "ручей", "جوی"],
  "word-yod": ["yad", "yod", "yād", "ёд", "память", "یاد"],
  "word-yor": ["yor", "yār", "ёр", "یار"],
  "word-gawhar": ["gawhar", "gohar", "гавҳар", "گوهر", "jewel"],
  "out-of-sight": ["out of sight", "аз чашм дур", "دور از چشم", "с глаз долой", "forget", "forgetting", "forgotten"],
  "four-eyes": ["four eyes", "тарсончак", "чор чашм", "у страха глаза велики", "fear makes the wolf bigger"]
}

const stopWords = new Set(("a an and about are as at be behind by can could did die do does for find from give had has have he her him his how i in is it its me more of on or please read relate related say she show someone tell than that the their them then there they this to us want was we were what when where which who will with word words would you your meaning mean means explain wrote authored composed poem poems poetry poet poets proverb proverbs history glossary books book bibliography story title english persian farsi tajik russian capital s work works known know written " +
  "чӣ ки дар аз ба ва ин он як аст буд кист чиро бораи калима китоб шеър тоҷикӣ фаҳмонед " +
  "چه چی چیست کیست در و از به که است این آن یک را برای درباره معنی یعنی کنید بگو شعر کتاب " +
  "что кто какой про это в на кто такой такая где по о об и за из как книга стих стихотворение слово"
).split(/\s+/u))

const normalize = value => value.toLowerCase().normalize("NFKC")
  .replace(/[يى]/gu, "ی").replace(/ك/gu, "ک").replace(/\p{Script=Arabic}[\p{M}]+/gu, part => part[0])
const tokens = value => normalize(value).normalize("NFD")
  .replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC")
  .match(/[\p{L}\p{M}\p{N}]+/gu) || []
const phrase = value => " " + tokens(value).join(" ") + " "
const significant = words => [...new Set(words)].filter(word => word.length > 1 && !stopWords.has(word))
const catalog = new Map(records.map(record => [record.id, record]))

const index = records.map(record => {
  const names = record.kind === "glossary" ? [] : Object.values(record.title)
  const phrases = [...names, ...(aliases[record.id] || [])].flatMap(name => {
    const exact = phrase(name)
    return /\p{Script=Cyrillic}$/u.test(exact.trimEnd()) ? [exact, exact.trimEnd() + "ро "] : [exact]
  })
  return {
    record,
    names: [...new Set(phrases)],
    vocabulary: new Set(tokens([...Object.values(record.title), ...Object.values(record.description),
      ...Object.values(record.excerpt || {}), ...(aliases[record.id] || [])].join(" ")))
  }
})

export function chooseLanguage(query, requested) {
  if (languages.includes(requested)) return requested
  const normalized = normalize(query)
  const explicit = Object.entries(languageRequests).find(([, pattern]) => pattern.test(normalized))
  if (explicit) return explicit[0]
  if ((normalized.match(/[a-z]/g) || []).length > (normalized.match(/[^\p{Script=Latin}\P{L}]/gu) || []).length) return "en"
  if (/\p{Script=Arabic}/u.test(normalized)) return "fa"
  if (/[ҷҳғӯқӣ]|\bтоҷик/u.test(normalized)) return "tg"
  if (/\p{Script=Cyrillic}/u.test(normalized)) return /шеър|рӯдак|молиён|мақол|китоб/u.test(normalized) ? "tg" : "ru"
  return "en"
}

function namedRecords(query) {
  const searched = phrase(query)
  return index.flatMap(({record, names}) => {
    const matched = names.filter(name => searched.includes(name)).sort((a, b) => b.length - a.length)[0]
    return matched ? [{record, matched}] : []
  }).sort((a, b) => b.matched.length - a.matched.length)
}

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

export function plan(query, { previous, only } = {}) {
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

// Specialist requests use the existing public query string. A selection is
// bounded to catalog IDs and the specialist can only return its own domain.
export function parseRequest(request) {
  const lang = /^\[lang=(en|tg|fa|ru)\]\s*/u.exec(request)
  const raw = request.slice(lang?.[0].length || 0)
  const selection = /^\[records=([a-z0-9,-]{1,360})\]\s*/u.exec(raw)
  const query = raw.slice(selection?.[0].length || 0).trim()
  return { query, lang: lang?.[1], selection: selection?.[1].split(",") }
}

export function citedRecord(record, language) {
  return {
    id: record.id, kind: record.kind, title: record.title[language], description: record.description[language],
    excerpt: record.excerpt || {}, related: record.related || [], rights: record.rights,
    citations: record.refs.map(ref => ({ id: ref, ...sources[ref] }))
  }
}

export function lookup(kind, { query, lang }) {
  if (typeof query !== "string" || !query.trim() || query.length > 1200 ||
      (lang !== undefined && !languages.includes(lang))) throw new Error("Provide a query of 1–1200 characters and an optional valid language.")
  const request = parseRequest(query)
  const language = chooseLanguage(request.query, lang || request.lang)
  const matches = request.selection
    ? [...new Set(request.selection)].map(id => catalog.get(id)).filter(record => record?.kind === kind)
    : plan(request.query, { only: kind }).matches
  return {
    kind, language,
    records: matches.map(record => citedRecord(record, language))
  }
}
