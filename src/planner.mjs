// Decides which records answer a question, or why none does.
// Order: what is named → which fact, word or kind of material is asked for → otherwise search by meaning.
import { kinds, records } from "../data/corpus.mjs"
import { namesOf } from "../data/names.mjs"
import { idioms } from "../data/thesaurus.mjs"
import { browsedKind, isGreeting } from "./browse.mjs"
import { askedFacts, countedThing, missingFact, missingInFound } from "./facts.mjs"
import { authorship, catalog, coordinatedRecords, forLanguageOnly, index, namedRecords, phrase, planCoordinated, referencesRecentSubject, terms, tokens } from "./rules.mjs"
import { followUp } from "./follow-up.mjs"
import { listed } from "./lists.mjs"
import { bestMatches, holdsTerm, isWeak, outsideName, questionTerms, rank, unknownNames, wordsMeaning, yearsMissing } from "./search.mjs"
import { isChat, restoreTajik } from "./tajik-input.mjs"
import { rememberedVerse } from "./verses.mjs"
import { fold, normalize } from "./words.mjs"

const clearLead = 1.2 // a linked record has to fit the question clearly better than the named one
const nothing = (why, about = []) => ({ requested: [], matches: [], why, about: about.map(record => record.id) })
const answer = list => {
  const matches = [...new Set(list)]
  return { requested: kinds.filter(kind => matches.some(record => record.kind === kind)), matches, focus: matches[0].id, usedContext: false }
}
const linked = (a, b) => a.related?.includes(b.id) || b.related?.includes(a.id)
const sameWriter = (a, b) => a.scope === b.scope && a.scope !== "general"
const writerOf = record => records.find(item => item.kind === "poets" && sameWriter(item, record))

const cues = {
  poems: /\b(?:poems?|poetry|verses?|couplets?|ghazals?|quatrains?|rubai\w*|lines?)\b|шеър|байт|ғазал|рубоӣ|рубоиёт|мисраъ|شعر|بیت|غزل|رباعی|مصر[اع]|стих|бейт|газел|рубаи|четверостиш|двустиш|строк/u,
  books: /\b(?:books?|memoirs?|travelogue|which works?|what works?)\b|read more|further reading|where (?:can|should|do) i (?:read|find)|китоб|асар(?!и)|کتاب|книг|произведени|мемуар|асар(?:и|ҳои) [^?]{3,80} (?:чӣ ном|номаш)/u,
  proverbs: /proverb|saying|мақол|зарбулмасал|(?:^|\s)مثل(?!ا)|пословиц|поговорк/u,
  glossary: /\b(?:difficult|hard|key|these|its|the) words\b|words (?:in|of|mean)|калимаҳо|вожаҳо|луғат|واژه\s?‌?ها|(?:کلمات|لغات|واژگان) (?:دشوار|سخت|آن|این)|(?:трудн\p{L}*|эти|все|ключев\p{L}*) слов|слова (?:в|из)|значени\p{L}* слов(?!а)/u
}
// “What did he write?”
const asksWhatWasWritten = /what (?:did|has|else did) .{2,30} (?:write|written|compose)|(?:^|\s)чӣ(?:ҳо)? (?:навишт|эҷод)|(?:چه|چی) (?:نوشت|سرود|آثار|کتاب‌هایی)|что (?:ещё |еще )?(?:он |она )?(?:написал|сочинил)|что (?:\p{L}+ )?(?:написал|сочинил)|кадом (?:асар|китоб|шеър)\p{L}* (?:навишт|эҷод|гуфта)|чӣ асар\p{L}* (?:навишт|эҷод)|(?:چه|کدام) (?:کتاب|اثر|آثار)\p{L}* (?:را )?(?:نوشت|دارد)|какие (?:произведения|книги|стихи|поэмы) (?:он |она )?(?:написал|сочинил|создал)|(?:which|what) (?:books?|works?|poems?) did (?:he|she) (?:write|compose)/u
// “Another proverb”, “ещё одно стихотворение”, “боз як мақол”: the next record of that kind.
const asksForAnother = /\b(?:another|one more|next)\b|(?:^|\s)(?:боз|дигар|دیگر|ещё|еще|друг(?:ой|ую|ое)|следующ\p{L}+)(?!\p{L})/u
const asksForMaterial = /\b(?:which|what|show|read|recite|give|share|explain|teach|find)\b|кадом|нишон|хон|шарҳ|фаҳмон|деҳ|диҳед|کدام|نشان|بخوان|توضیح|شرح|بده|как(?:ой|ая|ое|ие)|покаж|прочита|объясн|дай|приведи|найди/u
const whoTheyWere = /^who (?:were|are) |кистанд|кӣ буданд|چه کسانی بودند|кто такие/u
// The only president in these records is the first one of the Academy of Sciences.
const headOfState = text => /president|президент|رئیس\s?جمهور/u.test(text) && !/first|academy|аввалин|нахустин|якум|академи|перв|اولین|نخستین|فرهنگستان/u.test(text)
// “What do Ferdowsi and Nasir Khusraw say about knowledge?”: their own lines say it.
const whatIsSaid = [
  /\bwhat (?:do|does|did) [^?]*?(?:say|think|write|believe) (?:about|on|of) ([^?!.]+)|\bwhat [^?]*? (?:say|says|said) (?:about|on) ([^?!.]+)/u,
  /(?:дар бораи|дар хусуси) ([^?!.]+?) чӣ (?:мегӯ|гуфт|навишт|андеша)/u,
  /(?:درباره|در مورد)(?:\s?ی)? ([^?!.؟]+?) چه (?:می\s?\u200c?گو|گفت|نوشت|نظر)/u,
  /\bhow (?:do|does|did)?\s?[^?]*? (?:praise|describe|treat|view|see|speak of|write about)s? ([^?!.]+)/u,
  /что [^?]*?(?:говор|пис|сказа|дума)\p{L}* (?<!\p{L})(?:об|обо|о|про) ([^?!.]+)|что [^?]*?(?<!\p{L})(?:об|о) ([\p{L} ]+?) (?:говор|пис|сказа|дума)/u
]
const saidAbout = text => whatIsSaid.map(pattern => pattern.exec(text)).filter(Boolean).flatMap(match => match.slice(1).filter(Boolean))[0]
const singleWord = /\b(?:words?|mean|means|meaning|term|stand for)\b|калима|вожа|луғат|маъно|маънӣ|واژه|کلمه|لغت|معنی|معنا|منظور|یعنی|слов|означа|значит|значен|перевод|переводит|понимать|\b(?:kalima|kalame|vozha|ya'?ni|ma'?n[io])/u
// “How do you say ‘knowledge’ in Tajik?”: the word is found by its meaning.
const sayInTajik = /\b(?:translate|say)\s+[“"'‘]?([\p{L}\p{M}]+)[”"'’]?\s+(?:in|into|to)\s+(?:tajik|persian|farsi)|(?:по-таджикски|на таджикский(?: язык)?)\s+(?:будет\s+)?[«"]?([\p{L}\p{M}]+)|(?:тарҷумаи|калимаи)\s+[«"]?([\p{L}\p{M}]+)[»"]?\s+(?:ба|бо)\s+(?:забони\s+)?тоҷикӣ/gu
const edition = /\b(?:edition|edited|editor|published)\b|нашр|чоп|چاپ|منتشر|издан|издал|опубликов/u
const asksForWork = /\b(?:book|poem|work|epic|masterpiece|memoir)|китоб|асар|достон|маснав|کتاب|اثر|آثار|منظومه|مثنوی|книг|поэм|произведен|сочинен/u
const otherWriting = /\b(?:novel|novella|(?:a|any|the|which|what) play)\b|(?:^|\s)(?:роман|повесть|пьес)|рӯмон|қиссаи|رمان|نمایشنامه/u
const whose = /шеъри кист|муаллифи|شعر (?:کیست|از کیست)|سرودهٔ? کیست|чь[её] (?:это )?стих|whose (?:poem|verse|book)/u
const namedOften = (text, record) => namesOf(record.id).map(normalize).filter(name => name.length > 3).some(name => text.split(name).length > 2)
const conjoined = query => coordinatedRecords(query).length > 1
const asksWriter = /\b(?:poets?|musician|writer|author)\b|\bwho\b|шоир|кӣ (?:буд|аст)|шоире|شاعر|چه کسی|поэт|(?:^|\s)кто(?!\p{L})|писател/u
const aboutPerson = /who (?:is|was)|tell me about|biograph|introduce|кӣ буд|кӣ аст|кист|дар бораи|зиндагӣ|که بود|کیست|درباره|معرفی|زندگی|кто так|расскаж|биограф/u

// “A poem about spring”: the words after “about” have to be found in the record.
const topicRequests = [
  /(?:poems?|verses?|couplets?|proverbs?|sayings?|ghazals?|lines?)\b[^?!.]{0,60}?\b(?:about|on|praising|describing)\s+([^?!.]+)/u,
  /(?:шеър|байт|мақол|зарбулмасал|рубоӣ|ғазал)\p{L}*[\s:,–—-][^?!.]{0,40}?(?:дар бораи|дар мавзӯи|дар васфи|доир ба|оид ба)\s+([^?!.]+)/u,
  /(?:شعر|بیت|مثل|رباعی|غزل)\p{L}*[\s:,–—-][^?!.؟]{0,40}?(?:درباره|در باره|در مورد|در وصف)(?:\s?ی)?\s+([^?!.؟]+)/u,
  /\bbooks?\b[^?!.]{0,40}?\b(?:about|on)\s+([^?!.]+)/u,
  /китоб\p{L}*[\s:,–—-][^?!.]{0,40}?(?:дар бораи|оид ба|доир ба)\s+([^?!.]+)/u,
  /کتاب\p{L}*[\s:,–—-][^?!.؟]{0,40}?(?:درباره|در مورد)(?:\s?ی)?\s+([^?!.؟]+)/u,
  /книг\p{L}*[\s:,–—-][^?!.]{0,40}?(?<!\p{L})(?:об|обо|о|про)\s+([^?!.]+)/u,
  /дар бораи\s+([^?!.]+?)\s+(?:ягон\s+|кадом\s+|чӣ\s+)?(?:шеър|мақол|зарбулмасал|рубоӣ|ғазал)/u,
  /(?:درباره|در مورد)(?:\s?ی)?\s+([^?!.؟]+?)\s+(?:چه\s+|کدام\s+)?(?:شعر|مثل|رباعی|غزل)/u,
  /(?<!\p{L})(?:об|обо|о|про)\s+([^?!.]+?)\s+(?:есть|какие|какая|какое|нужн\p{L}+|найд\p{L}+)\s[^?!.]{0,30}?(?:стих|пословиц|поговорк|рубаи|газел)/u,
  /(?:стих|пословиц|поговорк|бейт|рубаи|газел|поэм|четверостиш|двустиш)\p{L}*[\s:,–—-][^?!.]{0,40}?(?<!\p{L})(?:об|обо|о|про)\s+([^?!.]+)/u,
  /\b(?:she'?ri?|bayti?|maqoli?|zarbulmasali?|ruboii?|ghazali?)\s[^?!.]{0,40}?dar ?bora'?i\s+([^?!.]+)/u
]
// “… about knowledge could my students compare”: the topic ends where the sentence goes on.
const topicEnd = /\s(?:could|can|should|would|might|must|which|who|that)\s.*$/u
const topicOf = text => topicRequests.map(pattern => pattern.exec(text)?.[1]).find(Boolean)?.replace(topicEnd, "")

const folded = value => ` ${tokens(value).map(fold).join(" ")} `
const quotedWords = text => [...text.matchAll(/[«“"„‘(]\s*([\p{L}\p{M}'’ʿ]+)\s*[»”"“’)]/gu)].map(match => folded(match[1]))

// A quoted line or title that no record contains: “Смерть ростовщика”.
const unknownQuote = (query, chat, needed = authorship.test(normalize(query)) ? 0.95 : 0.6) => [...query.matchAll(/[«“"„](.{4,}?)[»”"“]/gu)].map(match => match[1])
  .some(quote => tokens(quote).length > 1 && !namedRecords(quote).length && !(rank(quote, { chat })[0]?.coverage >= needed))

// «Модар»: a title of one word, asked for as a poem or a book of a named writer who has no such record.
function unknownTitle(query, text, works) {
  if (!works.length || works.some(work => work.kind !== "poets") || singleWord.test(text)) return false
  const wantsIt = poemItself.test(text) || askedFacts(text).includes("written")
  return (wantsIt || cues.books.test(text)) && quotedWords(query).some(word => !index.some(({ names }) => names.some(name => folded(name) === word)) &&
    (wantsIt || !works.some(work => holdsTerm(work, word.trim()))))
}

// Words that a description explains in quotation marks: «дарё» in “Drop by drop, a river forms”.
const explainedWords = new Map(records.filter(record => record.kind !== "glossary").flatMap(record =>
  Object.values(record.description).flatMap(quotedWords).map(word => [word, record])))

// “Is a nay a plant or an instrument?”: the glossary word itself is the subject.
function definedWord(text, named, chat) {
  const words = named.filter(({ record }) => record.kind === "glossary")
  if (words.length !== 1 || named.length > 1 || cues.poems.test(text) || cues.proverbs.test(text)) return undefined
  const [{ record, matched }] = words
  const ranked = rank(phrase(text).replaceAll(matched, "  "), { chat })
  const own = ranked.find(item => item.record === record)
  return own?.coverage >= 0.6 && own.score >= ranked[0].score * 0.5 ? record : undefined
}

// A question about one word is answered by that word and by the poem it comes from.
function wordAnswer(text, named, works) {
  if (!singleWord.test(text) && !quotedWords(text).length && !text.match(sayInTajik)) return []
  const quoted = quotedWords(text)
  const isTitle = word => named.some(({ record }) => record.kind !== "glossary" && namesOf(record.id).some(name => folded(name) === word))
  const inQuotes = index.filter(({ record, names }) => record.kind === "glossary" && !quoted.some(isTitle) && names.some(name => quoted.includes(folded(name)))).map(({ record }) => record)
  const words = inQuotes.length ? [...inQuotes] : singleWord.test(text) ? named.filter(({ record }) => record.kind === "glossary").map(({ record }) => record) : []
  if (!words.length) {
    const meant = [...text.matchAll(sayInTajik), ...text.matchAll(/(?:words? for|and|слов\p{L}* для)\s+[«“"„‘']?\s*([\p{L}\p{M}]+)|[«“"„‘']([\p{L}\p{M}]+)[»”"“’']/gu)].flatMap(match => wordsMeaning(match.slice(1).find(Boolean)))
    words.push(...meant)
  }
  if (!words.length) {
    const explained = works.length ? undefined : explainedWords.get(quoted[0])
    return explained ? [explained] : []
  }
  const poems = works.filter(record => record.kind === "poems")
  const source = works.some(record => record.kind !== "poems") || cues.poems.test(text)
    ? records.filter(record => record.kind === "poems" && words.some(word => linked(record, word)) && (!works.length || works.some(work => sameWriter(work, record)))) : []
  return [...words, ...(poems.length ? poems : source)]
}

// Records that belong to the named writer or work and were asked for by kind: “his book”, “a poem by Hafez”.
function requestedMaterial(text, rest, works, topic, topicRecord, chat) {
  const added = []
  const missingKind = kind => !works.some(work => work.kind === kind)
  if (edition.test(text)) added.push(...records.filter(record => record.kind === "books" && record.rights === "bibliographic-facts" && works.some(work => linked(work, record)) && holdsTerm(record, "edition")))
  const wrote = asksWhatWasWritten.test(text) && !works.some(work => work.kind === "poems" || work.kind === "books")
  const said = saidAbout(text)
  if (said) added.push(...rank(said, { chat, only: "poems" }).filter(item => item.strong && item.coverage >= 0.45 && works.some(work => work.kind === "poets" && sameWriter(work, item.record))).map(item => item.record))
  const wantsAll = wrote && !cues.poems.test(text) && !cues.books.test(text)
  for (const kind of ["poems", "books"]) {
    if ((added.length && !wrote) || (!cues[kind].test(text) && !wantsAll) || (kind === "poems" && !missingKind(kind))) continue
    const candidates = records.filter(record => record.kind === kind && !works.includes(record) &&
      works.some(work => work.kind === "poets" && sameWriter(work, record) && !works.some(other => other.kind === kind && sameWriter(other, record))))
    // “Rumi's poem about Navruz”: his poem has to be tied to that record.
    const about = kind === "poems" && topicRecord && works.some(work => work.kind === "poets")
    if (about) {
      const fitting = candidates.filter(record => linked(record, topicRecord))
      if (!fitting.length) return null
      added.push(...fitting)
    } else if (kind === "poems" && topic && missingKind("poems") && candidates.length) {
      const about = rank(topic, { chat, only: kind }).filter(item => candidates.includes(item.record) && item.coverage > 0.3)
      if (!about.length) return null
      added.push(...about.map(item => item.record))
    } else added.push(...candidates)
  }
  for (const kind of ["proverbs", "glossary"]) {
    if (!cues[kind].test(text) || !missingKind(kind)) continue
    const candidates = records.filter(record => record.kind === kind && [...works, ...added].some(work => linked(work, record)))
    const asked = rank(rest, { chat, only: kind }).filter(item => candidates.includes(item.record) && item.strong).map(item => item.record)
    added.push(...(asked.length ? asked : candidates))
  }
  return added
}

// “Who lived earlier, Saadi or Hafez?”, “«Шоҳнома» дарозтар аст ё «Маснавӣ»?”: both records are needed.
const compares = /\b(?:earlier|later|older|younger|longer|shorter|bigger|larger|before|after|first|than|both|compare|differ\w*|apart)\b|(?:пештар|дертар|кӯҳантар|калонтар|хурдтар|дарозтар|кӯтоҳтар|қадимтар|ҷавонтар|фарқ|муқоиса)|(?:زودتر|دیرتر|قدیمی\s?‌?تر|بزرگ\s?‌?تر|کوچک\s?‌?تر|بلندتر|طولانی\s?‌?تر|کوتاه\s?‌?تر|پیش\s?‌?تر|مقایسه|فرق|تفاوت)|раньше|позже|старше|младше|моложе|древнее|длиннее|короче|больше|меньше|сравн|отлича|разниц|различ/u
const isPair = works => works.length === 2 && works[0].kind === works[1].kind

// “A poem by Bedil”, “a poem about Navruz”: the collection describes them but quotes no such poem.
const poemItself = /\b(?:poems?|verses?|couplets?|ghazals?|quatrains?)\b|(?<!\p{L})(?:шеър|байт|ғазал|рубоӣ|мисраъ)|شعر|بیت|غزل|رباعی|(?<!\p{L})(?:стих|бейт|газел|рубаи|четверостиш)/u
const describes = /\b(?:about|describe|discuss)\b|дар бора|чӣ гуна|درباره|چگونه|расскаж|(?<!\p{L})(?:о|об|про) /u
function wantsMissingText(text, works, topic, leftover) {
  if (!poemItself.test(text) || authorship.test(text)) return false
  const held = work => records.some(record => record.kind === "poems" && (sameWriter(work, record) || linked(work, record)))
  if (works.some(work => work.kind === "poems" || work.kind === "books" || held(work))) return false
  return Boolean(topic) || (!describes.test(text) && leftover.every(isWeak))
}

// “Which book is this from?”: the poem's own book is part of the answer.
const fromWhichBook = /(?:from|in) (?:which|what) (?:book|work)|(?:which|what) (?:book|work) [^?]*\bfrom\b|(?:аз|дар) кадом (?:китоб|асар)|(?:از|در) کدام (?:کتاب|اثر)|(?:из|в) как(?:ой|ого) (?:книг|произведени)|\b(?:kodoom|kodum|kadom|kudom) (?:ketab|kitob)/u

function worksAnswer(text, query, named, works, chat) {
  if (isPair(works) && compares.test(text) && !saidAbout(text)) return answer(works)
  const facts = askedFacts(text).filter(fact => fact !== "written") // a date of writing goes with the author
  const holders = facts.length ? works.filter(record => facts.some(fact => record.covers?.includes(fact))) : []
  if (holders.length) return answer(holders)

  const rest = named.reduce((value, { matched }) => value.replaceAll(matched, "  "), phrase(text))
  const near = rank(rest, { chat }).filter(({ record, coverage, score }) => coverage >= 0.6 && score >= 2.5 && !works.includes(record) &&
    works.some(work => linked(work, record) || sameWriter(work, record)))
  const own = Math.max(0, ...rank(rest, { chat }).filter(({ record }) => works.includes(record)).map(item => item.score))
  const nearest = near[0] && near[0].score > own * clearLead ? [near[0].record] : []

  const topic = topicOf(text)
  const subjectOfTopic = topic && works.find(record => namedRecords(topic).some(item => item.record === record))
  // “Has most of Rudaki’s poetry been lost?”: Rudaki’s own record explains every other word, so no poem is needed.
  const complete = !asksForMaterial.test(text) && !asksWhatWasWritten.test(text) && rank(rest, { chat }).some(({ record, coverage }) => works.includes(record) && coverage > 0.9)
  const material = complete ? [] : requestedMaterial(text, rest, works, subjectOfTopic ? undefined : topic, subjectOfTopic?.kind === "poets" ? undefined : subjectOfTopic, chat)
  if (material === null) return nothing("topic", works)
  if (!material.length && !facts.length && wantsMissingText(text, works, topic, questionTerms(rest, chat))) return nothing(topic ? "topic" : "fact:text", works)
  // “Bukhara and the poet who served there”: a place or a dynasty leads to its writer.
  const people = works.every(work => work.kind === "history") && asksWriter.test(text) && !whoTheyWere.test(text) ? works.map(writerOf).filter(Boolean) : []

  // Words that the collection has never seen, and nothing else in the question that these records explain:
  // “Which car did Rudaki drive?” The name alone is not an answer.
  const shown = [...works, ...nearest, ...material]
  const leftover = questionTerms(rest, chat)
  const unseen = leftover.filter(item => !item.known)
  const explained = Math.max(0, ...rank(leftover.filter(item => !isWeak(item)).map(item => item.word).join(" "), { chat }).filter(({ record }) => shown.includes(record)).map(item => item.coverage))
  if (yearsMissing(leftover, shown)) return nothing("unknown", works)
  // “Did Rudaki visit London?”: a name that no record mentions.
  if (!chat && !material.length && unknownNames(query).length && !people.length) return nothing("unknown", works)
  // “What do people mean when they answer ‘ba chashm’?”: the quoted phrase itself is the question.
  const quotesName = named.length === 1 && (singleWord.test(text) || cues.poems.test(text) || ["poems", "proverbs"].includes(works[0].kind)) &&
    [...query.matchAll(/[«“"„]([^«»”“"]+)[»”“"]/gu)].some(match => folded(match[1]).includes(folded(named[0].matched)))
  if (!chat && unseen.length && !people.length && !quotesName) {
    if (unseen.length > (material.length ? 2 : 0) && (explained === 0 || (unseen.length > 1 && explained < 0.3))) return nothing("unknown", works)
    // “In which quarter of Herat did Jomi live?”: the very thing that is asked for is unknown.
    const asked = /(?:which|what|кадом|کدام|(?:^|\s)как(?:ой|ая|ое|ие|ую|ом|их))\s+([\p{L}\p{M}]+)/u.exec(text)?.[1]
    if (asked && !material.length && unseen.some(item => item.word === fold(asked))) return nothing("unknown", works)
  }

  // “Did Rudaki write Bani Adam?”: the real author, and the real book if a book is asked about, set it right.
  const written = works.filter(record => record.kind === "poems" || record.kind === "books")
  const writers = works.filter(record => record.kind === "poets")
  const claimed = writers.filter(writer => written.length === 1 && !sameWriter(writer, written[0]))
  const wrong = written.length === 1 && claimed.length === writers.length && writerOf(written[0]) && !conjoined(query) ? claimed : []
  const disputed = wrong.length > 0 || (written.length > 1 && written.some(work => work.kind === "poems" && written.some(book => book.kind === "books" && !sameWriter(work, book))))
  const truth = written.length && (authorship.test(text) || whose.test(text) || disputed) ? written.map(writerOf).filter(Boolean) : []
  const home = (disputed && cues.books.test(text)) || fromWhichBook.test(text) ? records.filter(record => record.kind === "books" && written.some(work => work.kind === "poems" && linked(work, record))) : []
  const extra = disputed || truth.length || material.length ? [] : nearest
  // The mistaken writer is left out, unless the question also asks about that writer.
  const kept = works.filter(record => !wrong.includes(record) || namedOften(text, record))
  // What was asked for comes first: “a poem by Rudaki”, then Rudaki.
  const lead = aboutPerson.test(text) ? [] : [...people, ...material, ...extra]
  const result = answer([...lead, ...kept, ...people, ...material, ...extra, ...truth, ...home])
  return wrong.length ? { ...result, correction: { work: written[0].id, author: writerOf(written[0]).id, claimed: wrong[0].id } } : result
}

// The words around a quoted line may ask who wrote it, or for a fact that nobody recorded.
function verseAnswer(text, verse) {
  const around = text.replace(/[«“"„][^«»”“"]+[»”“"]/gu, " ")
  const missing = around === text ? undefined : missingFact(around, [verse])
  if (missing) return nothing(`fact:${missing}`, [verse])
  const writer = authorship.test(around) ? writerOf(verse) : undefined
  return answer(writer ? [verse, writer] : [verse])
}

const withNamed = (result, works) => {
  const matches = [...new Set([...works, ...result.matches])]
  return { ...result, matches, requested: kinds.filter(kind => matches.some(record => record.kind === kind)), focus: result.focus || matches[0].id }
}

function planOnce(query, options, chat) {
  const { only, previous } = options
  const text = normalize(query.trim())
  const named = namedRecords(query)
  const works = named.map(({ record }) => record).filter(record => record.kind !== "glossary")
  const prior = catalog.get(previous?.focus)
  const { subject, empty } = named.length ? {} : followUp(text, previous)
  const refers = Boolean(prior) && !works.length && (Boolean(subject) || referencesRecentSubject.test(text))

  const another = prior && !named.length && asksForAnother.test(text) ? kinds.find(kind => cues[kind]?.test(text)) : undefined
  if (another && !questionTerms(text, chat).some(item => !isWeak(item))) {
    const list = records.filter(record => record.kind === another)
    return { ...answer([list[(list.indexOf(prior) + 1) % list.length]]), usedContext: true }
  }

  // “Which poets were born in Tajikistan?”, “Which poems mention Bukhara?”
  const list = refers ? undefined : listed(query, works)
  if (list) return list.length ? answer(list) : nothing("unknown")

  if (unknownTitle(query, text, works)) return nothing("work", works)
  const pair = isPair(works) && compares.test(text)
  const missing = pair ? undefined : missingFact(text, works.length ? works : refers ? [subject || prior] : [])
  if (missing) {
    // “How long was Nasir Khusraw's journey?”: his book holds the fact that his own record does not.
    const rest = named.reduce((value, { matched }) => value.replaceAll(matched, "  "), phrase(text))
    const holder = rank(rest, { chat }).find(({ record, strong, coverage, hits }) => ((strong && coverage >= 0.6) || (hits > 0 && coverage >= 0.4 && record.kind === "books")) && record.covers?.includes(missing) && works.some(work => sameWriter(work, record)) &&
      !(missing === "written" && holdsTerm(record, "edition") && !edition.test(text)))
    if (holder) return answer([holder.record, ...works])
    // “When was Bani Adam written?”: the poem has no date of its own, the book that holds it has one.
    const home = missing === "written" && works.length ? records.find(record => record.kind === "books" && record.covers?.includes("written") && works.some(work => work.kind === "poems" && linked(work, record) && sameWriter(work, record))) : undefined
    if (home) return answer([home, ...works])
    // “How many years did the Shahnama take?”: the record of its writer knows.
    const work = subject || (missing === "duration" && works.length === 1 ? works[0] : undefined)
    const writer = work && writerOf(work)
    if (writer?.covers?.includes(missing)) return { ...answer([writer, work]), focus: work.id, usedContext: Boolean(subject) }
    // “Who was Ferdowsi?” → “How many couplets does his book have?”: the book knows what the poet's record does not.
    const about = works[0] || subject || prior
    const counts = missing === "count" || missing === "duration" || missing === "times"
    const own = (counts || cues.books.test(text)) && records.find(record => record.kind === "books" && record !== about && sameWriter(record, about) && record.covers?.includes(missing) && asksForWork.test(text) &&
      (missing !== "count" || holdsTerm(record, fold(countedThing(text)))))
    if (own) return { ...answer([own, about]), usedContext: refers }
  }
  if (missing) return nothing(`fact:${missing}`, works.length ? works : [subject || prior])
  const verse = works.length ? undefined : rememberedVerse(query)
  if (verse) return verseAnswer(text, verse)
  if (unknownQuote(query, chat) || (works.length && otherWriting.test(text) && !works.some(work => work.kind === "books"))) return nothing("work", works)
  // Two or more names that the collection has never seen: the question is about somebody else.
  if (works.length && (options.strangers || 0) > 1) return nothing("unknown", works)
  if (headOfState(text)) return nothing("unknown", works)
  const outside = works.length ? undefined : outsideName(query)
  if (outside) return nothing(`outside:${outside}`)

  const rules = planCoordinated(query, subject ? { ...options, previous: { ...previous, focus: subject.id } } : options)
  if (rules.usedContext && rules.matches.length && (!subject || rules.requested.length > 1 || forLanguageOnly.test(text))) return rules
  // The question is answered as if it had named the record that it points at.
  if (subject && !(rules.usedContext && !rules.matches.length)) {
    // “What does nay mean?” → “In which poem does it stand?”
    const source = subject.kind === "glossary" && cues.poems.test(text) ? records.filter(record => record.kind === "poems" && linked(subject, record)) : []
    if (source.length) return { ...answer(source), usedContext: true }
    const result = worksAnswer(text, query, [], [subject], chat)
    return result.matches.length ? { ...result, focus: subject.id, usedContext: true } : result
  }
  if (refers) return rules
  // “Who wrote it?” with nothing before it.
  if (empty) return nothing("unknown")
  const word = wordAnswer(text, named, works)
  if (word.length) return answer(word)
  const defined = works.length ? undefined : definedWord(text, named, chat)
  if (defined) return answer([defined])
  // “The word «ватан»” is not in the glossary, and a poem on that subject would not explain it.
  const asksOneWord = quotedWords(text).length === 1 || (!cues.poems.test(text) && !cues.proverbs.test(text) && questionTerms(text, chat).filter(item => !isWeak(item)).length === 1)
  if (!named.length && singleWord.test(text) && asksOneWord) return nothing("unknown")
  // Lessons that ask for several kinds of material at once, and plain browsing.
  const lesson = ["poems", "proverbs", "glossary"].every(kind => cues[kind].test(text))
  if (lesson && rules.matches.length) return withNamed(rules, works)
  if (rules.requested.length > 3 && !(chat && works.length)) return rules
  if (works.length) return worksAnswer(text, query, named, works, chat)

  const found = bestMatches(query, { only, chat, topic: topicOf(text) })
  const lacking = missingInFound(text, found)
  if (lacking) return nothing(`fact:${lacking}`, found)
  if (found.length) return answer(found)
  return named.length || (!chat && rules.matches.length > 1 && rules.requested.length > 1) ? rules : nothing("unknown")
}

const plainWords = query => idioms.reduce((text, [pattern, word]) => text.replace(pattern, word), query)

function planTyped(query, options) {
  const restored = restoreTajik(query)
  const chat = isChat(query)
  // Standard spelling is used at once when it names something more than the typed text does.
  if (restored && namedRecords(restored.text).length > namedRecords(query).length) {
    const result = planOnce(restored.text, options, chat)
    if (result.matches.length || result.why !== "unknown") return result
  }
  // “ki navishtaast?”, “u kay vafot kard?”: a follow-up is easier to see in standard spelling.
  if (restored && chat && followUp(normalize(restored.text), options.previous).refers) return planOnce(restored.text, options, chat)
  const oneLatinWord = /^\s*[a-z']{4,}\s*[?!.]?\s*$/iu.test(query)
  const typed = planOnce(query, options, chat || oneLatinWord)
  if (typed.matches.length || !restored || (typed.why && typed.why !== "unknown")) return typed
  const result = planOnce(restored.text, options, chat)
  return result.matches.length || result.why !== "unknown" ? result : typed
}

// “I am a tourist in Dushanbe: what is the poet from Kermanshah known for?”: when the whole text is not
// understood, the sentence that asks is tried without what was said around it.
function askedSentence(query) {
  const parts = query.split(/(?<=[.!?؟:;؛])\s+(?=[«“"\p{L}])/u).map(part => part.trim()).filter(part => tokens(part).length > 2)
  return parts.length > 1 ? parts.find(part => /[?؟]$/u.test(part)) : undefined
}

export function plan(query, options = {}) {
  if (isGreeting(query)) return nothing("greeting")
  const kind = browsedKind(query)
  if (kind && (!options.only || options.only === kind)) return { ...answer(records.filter(record => record.kind === kind)), requested: [kind] }
  const strangers = unknownNames(query).length, whole = planTyped(plainWords(query), { ...options, strangers })
  const sentence = whole.why === "unknown" && !strangers ? askedSentence(query) : undefined
  const alone = sentence && planTyped(plainWords(sentence), { ...options, strangers })
  const result = alone?.matches.length ? alone : whole
  if (!options.only || !result.matches.length) return result
  const matches = result.matches.filter(record => record.kind === options.only)
  if (matches.length) return { ...result, matches, requested: [options.only] }
  const rules = planCoordinated(query, options)
  return rules.matches.length ? rules : { ...nothing("unknown"), requested: [options.only] }
}
