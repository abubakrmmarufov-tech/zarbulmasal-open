// Finds what a follow-up question points at: “Who wrote it?”, “Кто это написал?”, “Муаллифаш кист?”, “او کی درگذشت؟”
import { records } from "../data/corpus.mjs"
import { askedFacts, wholeWords, withoutFacts } from "./facts.mjs"
import { authorship, catalog } from "./rules.mjs"
import { questionTerms } from "./search.mjs"

const word = list => `(?<![\\p{L}\\p{M}])(?:${list})(?![\\p{L}\\p{M}])`
const person = new RegExp(`${word("he|him|his|she|her|hers|ӯ|ӯро|вай|вайро|او|وی|اوست|poet's")}|(?:^|\\s)у (?:кай|кӣ|ки|дар|чӣ|чи|чанд)(?!\\p{L})`, "u")
const thing = new RegExp(word("it|its|this|that|these|those|ин|инро|онро|این|آن|это|этот|эта|этом|этого|эту|этой"), "u")
const either = new RegExp(word("they|their|them|он|она|оно|его|её|ее|ему|ей|нём|нем|ней|него|неё|нее|нему|их|них|онҳо|آنها"), "u")
// “Муаллифаш”, “شعرش”: Tajik and Persian put “his” or “its” at the end of the word.
const ownedByPerson = /(?:^|\s)(?:ҳамсар|зан|падар|модар|писар|духтар|фарзанд|қабр|оромгоҳ|мақбара|зодгоҳ|шеър|ашъор|китоб|асар)(?:ҳо)?(?:й|я)?(?:аш|яш)(?:ро)?(?!\p{L})|(?:^|\s)(?:همسر|زن|پدر|مادر|پسر|دختر|فرزند|قبر|آرامگاه|مقبره|زادگاه|شعر|اشعار|کتاب|اثر|آثار)(?:\s?\u200c?ها)?(?:\s?\u200c?ی)?\s?\u200c?ا?ش(?!\p{L})|(?:کتاب|اثر|شعر|شاهکار) \p{L}+(?:ش|‌اش)(?!\p{L})|(?:китоб|асар|шеър)и \p{L}+аш(?!\p{L})/u
const ownedByThing = /(?:^|\s)(?:муаллиф|шоир|нависанда|маъно|маънӣ|мазмун|мавзӯъ|мавзӯ|забон|тарҷума|калима|пойтахт|шоирон|дарбор)(?:ҳо)?(?:й|я)?(?:аш|яш|ашон|яшон)(?:ро)?(?!\p{L})|(?:^|\s)(?:شاعر|نویسنده|سراینده|معنا|معنی|مضمون|موضوع|ترجمه|زبان|واژه|پایتخت|دربار)(?:\s?\u200c?ها)?(?:\s?\u200c?ی)?\s?\u200c?ا?ش(?:ان)?(?!\p{L})/u
const aboutPeople = new Set(["family", "grave", "birth", "birthPlace", "death", "deathPlace", "age", "cause"])
const meaning = /what (?:is|was)(?: (?:it|this|that|the (?:poem|book|verse|line)))? about|\bmean(?:s|ing)?\b|explain|дар бораи ч|маъно|маънӣ|шарҳ|мазмун|درباره(?:ی|ٔ)?\s?چ|معن[یا]|یعنی|شرح|توضیح|о чём|о чем|знач|смысл|объясн/u

const writing = new RegExp(word("who|wrote|write|written|compose|composed|authored|author|writer|books?|works?|poems?|(?:асар|китоб|کتاب|اثر|آثار|произведени|книг|муаллиф|навишт|суруд|гуфтааст|шоир|нависанда|نوشت|سرود|گفته|شاعر|نویسنده|سراینده|написал|сочинил|создал|автор)[\\p{L}\\p{M}]*"), "gu")

// Nothing in the question says what it is about: “Кто автор?”, “When did he die?”, “Дар бораи чист?”
const wrote = /\b(?:write|wrote)\b|навишт|эҷод кард|نوشت|سرود|написал|сочинил/u
const namesNothing = text => (askedFacts(text).length > 0 || wrote.test(text) || authorship.test(text) || meaning.test(text)) &&
  questionTerms(withoutFacts(text).replace(writing, " ").replace(wholeWords(meaning), " ")).length === 0

const poetOf = record => record.kind === "poets" ? record : records.find(item => item.kind === "poets" && item.scope === record.scope && record.scope !== "general")

// { refers: the question leans on an earlier answer, subject: the record it points at }
export function followUp(text, previous) {
  const mentions = [person, thing, either, ownedByPerson, ownedByThing].some(pattern => pattern.test(text))
  const refers = mentions || namesNothing(text)
  const prior = catalog.get(previous?.focus)
  if (!refers || !prior) return { refers, empty: refers && namesNothing(text) }
  const shown = (previous.records || []).map(id => catalog.get(id)).filter(Boolean)
  const wantsWork = authorship.test(text) || meaning.test(text) || ownedByThing.test(text) || (thing.test(text) && !person.test(text))
  const wantsPerson = !wantsWork && (person.test(text) || ownedByPerson.test(text) || askedFacts(text).some(fact => aboutPeople.has(fact)))
  const subject = wantsPerson ? poetOf(prior) || shown.find(record => record.kind === "poets") || prior
    : wantsWork && prior.kind === "poets" ? shown.find(record => record.kind === "poems" || record.kind === "books") || prior
    : prior
  return { refers, subject }
}
