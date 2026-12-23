// Questions whose answer is a list: “Which poets were born in Tajikistan?”, “Поэты XIV века”,
// “Which poems mention Bukhara?”. People are chosen by data/lives.mjs, poems by the words of their own record.
import { records } from "../data/corpus.mjs"
import { countryOf, lives } from "../data/lives.mjs"
import { askedFacts } from "./facts.mjs"
import { ideas, isWeak, questionTerms, termsOf } from "./search.mjs"
import { fold, normalize, words } from "./words.mjs"

const byId = new Map(records.map(record => [record.id, record]))
const poetCue = /\b(?:poets?|writers?|authors?)\b|шоир|адиб|нависанда|شاعر|نویسنده|سراینده|поэт|писател/u
const personCue = /\bwho\b|(?:^|\s)(?:кӣ|киҳо|кист|кистанд|کی|кто|кого)(?!\p{L})|چه کس/u
const residence = /\b(?:lived?|living|settled|worked)\b|зист|зиндагӣ|муқим|زیست|زندگی|ساکن|(?<!\p{L})жил|посел/u
const negation = /\b(?:not|never|except|outside)\b|n't\b|на(?:шуда|буда|карда|зист)|(?:^|\s)(?:не|кроме|вне|ғайр|جز|غیر)(?!\p{L})|за пределами|берун аз|(?:خارج|بیرون) از|نشده|نکرده|نبود/u
const mentions = /\b(?:mention|name|contain|speak|talk|connect|link)|зикр|ёд|номи|робита|вобаста|(?:^|\s)نام|یاد|پیوند|ذکر|упомина|упомянут|связан|встреча|звучит/u
const poemCue = /\b(?:poems?|verses?|couplets?|ghazals?|lines?)\b|шеър|байт|ғазал|мисраъ|شعر|بیت|غزل|стих|бейт|газел|строк/u
const classical = /classic|классик|классич|کلاسیک/u
const modern = /modern (?:tajik |persian )?(?:poet|writer)|современн\p{L}+ (?:таджикск\p{L}+ )?(?:поэт|писател)|(?:шоир|адиб|нависанда)\p{L}* (?:муосир|навин)|(?:شاعر|نویسنده)\p{L}*(?: \p{L}+)? معاصر/u
const modernAge = 1800
const adulthood = 20
const fewestYears = 15 // of adult life that make somebody a poet “of” a century

const places = new Set([...Object.values(countryOf), ...Object.keys(countryOf), ...Object.values(lives).flatMap(life => Object.values(life).filter(Array.isArray).flat())])
// Words that say where or when in other words, or praise: “in what is now Tajikistan”, “the great poets”.
const fillerIdeas = new Set(["modern", "city", "village", "state", "master", "important", "tajik", "persian", "poet", "writer", "born", "die", "live", "tomb", "tajikistan"].map(id => "#" + id))
const fillerWords = new Set(words(`now today's present territory land area region country countries modern classical classic century centuries native natives came
  ҳудуд ҳудуди қаламрав қаламрави хок хоки сарзамин кишвар имрӯза классик классикон классикӣ аҳли мансуб садаи садсола
  قلمرو سرزمین خاک کشور منطقه امروزی کنونی کلاسیک اهل قرن سده
  территории территория земле земли страны стране нынешнего нынешней нынешнем современного современной современном классических классические классиков родом уроженцы век века веке`))

function centuryOf(text) {
  const found = words(text).flatMap(ideas).find(id => /^century\d+$/u.test(id))
  if (found) return Number(found.slice(7))
  const digits = /(\d{1,2})(?:-?(?:th|st|nd|rd|го|м|й|ум|юм))?[\s-]?(?:centur|аср|век|столет)|(?:аср|қарн|сада|قرن|سده)\p{L}*\s?(\d{1,2})(?!\d)/u.exec(text)
  return digits ? Number(digits[1] || digits[2]) : undefined
}
const placesIn = text => words(text).flatMap(ideas).filter(id => places.has(id))

// What a part of the question says about a person: “was born” looks at the place and year of birth, and so on.
const birth = { roles: ["bornIn", "from"], year: "born" }, death = { roles: ["diedIn"], year: "died" }
const grave = { roles: ["buriedIn"] }, home = { roles: ["livedIn", "diedIn"] }, origin = { roles: ["bornIn", "from", "livedIn"] }
function verbOf(text) {
  const facts = askedFacts(text)
  if (facts.includes("grave")) return grave
  if (facts.includes("death") || facts.includes("deathPlace")) return death
  if (facts.includes("birth") || facts.includes("birthPlace")) return birth
  return residence.test(text) ? home : undefined
}

const joint = /\s*[,،;]\s*|\s(?:and|or|but|ва|ё|و|یا|и|или|а|но)\s/u
const others = /\b(?:another|the other)\b|дигар|دیگر|(?<!\p{L})друг(?:ой|ая|ие)/u
const between = /\bbetween\b|(?<!\p{L})(?:байни|между)(?!\p{L})|(?<!\p{L})بین(?!\p{L})/u
const before = /\b(?:before|prior to|earlier than)\b|(?:пеш|қабл) аз|(?:قبل|پیش) از|(?<!\p{L})(?:до|раньше|прежде)(?!\p{L})/u
const after = /\b(?:after|later than)\b|(?:пас|баъд) аз|(?:پس|بعد) از|(?<!\p{L})(?:после|позже|позднее)(?!\p{L})/u
// “from Iran to Dushanbe” speaks of a move, and the list of lives does not hold those.
const journey = /\bto \p{L}+ from\b|\bfrom \p{L}+ to\b|(?<!\p{L})(?:аз \p{L}+ ба|از \p{L}+ به|из \p{L}+ (?:в|на))(?!\p{L})/u
// “Поэты XX века, родившиеся в Иране”: the century is when they lived, not when they were born.
const poetsOfCentury = /(?:poets?|writers?|authors?|шоир\p{L}*|адиб\p{L}*|нависанда\p{L}*|شاعر\p{L}*|نویسند\p{L}*|поэт\p{L}*|писател\p{L}*) (?:(?:of|from|in|the|در|дар) )*(?:\S+ )?(?:centur|аср|қарн|сада|قرن|سده|век|столет)|centur\p{L}* (?:\p{L}+ ){0,2}(?:poets?|writers?|authors?)\b/u

// “born in Tajikistan and died in Iran” makes two conditions, “born in Shiraz or Konya” one with two places.
function conditionsOf(text) {
  const start = { list: [], verbs: [], places: [], centuries: [] }
  const { list, places: found, centuries } = text.split(joint).reduce((state, part) => {
    const verb = verbOf(part), century = centuryOf(part)
    const held = { places: [...state.places, ...placesIn(part)], centuries: [...state.centuries, ...(century ? [century] : [])] }
    if (!held.places.length && !held.centuries.length) return { ...state, verbs: verb ? [...state.verbs, verb] : state.verbs }
    if (verb) return { ...start, list: [...state.list, ...[...state.verbs, verb].map(item => ({ verb: item, ...held }))] }
    const last = state.list.at(-1)
    if (!last) return { ...state, ...held }
    return { ...state, list: [...state.list.slice(0, -1), { ...last, places: [...last.places, ...held.places], centuries: [...last.centuries, ...held.centuries] }] }
  }, start)
  return list.length || (!found.length && !centuries.length) ? list : [{ verb: residence.test(text) ? home : origin, places: found, centuries }]
}

const isIn = (life, roles, place) => roles.some(role => life[role]?.some(item => item === place || countryOf[item] === place))
function livedWhen(life, year, centuries, text) {
  const [first, last] = [(Math.min(...centuries) - 1) * 100, Math.max(...centuries) * 100]
  const start = life.born ?? life.died - 70 // the birth of Saadi is not known
  if (year) {
    if (!life[year]) return false
    if (before.test(text)) return life[year] <= first
    if (after.test(text)) return life[year] > last
    return centuries.some(century => Math.ceil(life[year] / 100) === century) || (between.test(text) && life[year] > first && life[year] <= last)
  }
  if (before.test(text)) return life.died <= first
  if (after.test(text)) return start + adulthood > last
  const adultYears = (from, to) => Math.min(life.died, to) - Math.max(start + adulthood, from)
  return between.test(text) ? adultYears(first, last) >= fewestYears : centuries.some(century => adultYears((century - 1) * 100, century * 100) >= fewestYears)
}

// The people for a question about places and centuries. Undefined when the question asks for something else.
function peopleFor(text) {
  const onlyPoets = poetCue.test(text)
  if (!onlyPoets && !personCue.test(text)) return undefined
  // Any other subject in the question (“… who wrote about wine”) belongs to the search.
  const rest = questionTerms(text).filter(item => !isWeak(item) && !item.terms.some(term => fillerIdeas.has(term) || places.has(term.slice(1)) || /^#century/u.test(term)) &&
    !fillerWords.has(item.word) && !negation.test(item.word) && !/^\d+$/u.test(item.word))
  const conditions = rest.length || journey.test(text) ? [] : conditionsOf(text)
  if (!conditions.length) return undefined
  if (negation.test(text)) return []
  const ofCentury = poetsOfCentury.test(text)
  const meets = (life, { verb, places: asked, centuries }) => (!asked.length || asked.some(place => isIn(life, verb.roles, place))) &&
    (!centuries.length || livedWhen(life, ofCentury ? undefined : verb.year, centuries, text))
  return Object.entries(lives).filter(([id, life]) => (!onlyPoets || byId.get(id).kind === "poets") &&
    (others.test(text) ? conditions.some(item => meets(life, item)) : conditions.every(item => meets(life, item))) &&
    (!classical.test(text) || life.died < modernAge) && (!modern.test(text) || life.died > modernAge)).map(([id]) => byId.get(id))
}

const poemTerms = new Map(records.filter(record => record.kind === "poems").map(record =>
  [record, new Set([...Object.values(record.excerpt), ...Object.values(record.description)].flatMap(words).flatMap(termsOf))]))
function poemsWith(text) {
  if (!poemCue.test(text) || !mentions.test(text) || negation.test(text)) return []
  const wanted = questionTerms(text.replace(new RegExp(`(?:${mentions.source})\\p{L}*`, "gu"), " ")).filter(item => !isWeak(item))
  if (!wanted.length || wanted.length > 2) return []
  const own = ({ word, terms }) => [...termsOf(word), ...terms.filter(term => !countryOf[term.slice(1)])]
  return [...poemTerms].filter(([, terms]) => wanted.every(item => own(item).some(term => terms.has(term)))).map(([record]) => record)
}

// The records for a list question. An empty list means that the question was understood and nobody fits,
// undefined that it is not a question of this kind.
export function listed(query, named) {
  const text = normalize(query)
  if (named.some(record => record.kind !== "history" || lives[record.id])) return undefined
  const people = peopleFor(text)
  if (people) return people
  const poems = poemsWith(text)
  return poems.length > 1 ? poems : undefined
}
