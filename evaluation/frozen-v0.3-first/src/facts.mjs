import { holdsTerm } from "./search.mjs"
import { fold } from "./words.mjs"

// Questions about one precise fact. A record answers such a question only if it declares the fact
// in `covers`. Otherwise the guide says that the collection does not hold it, instead of showing
// a page that looks like an answer.
const patterns = {
  family: /\b(?:wife|wives|husband|children(?! of adam)|sons?(?! of adam)|daughters?|father(?! of (?:[a-z]+ ){0,2}(?:poe|literature|verse|language))|mother(?! tongue)|parents|married|brothers?|sisters?)\b|фарзанд(?!они одам)|(?:^|\s)(?:зани|ҳамсар|падар(?!и (?:шеър|назм|адаб|забон))|модар|писар|духтар|оилаи|бародар)|فرزند(?!ان آدم)|همسر|پدرش|مادرش|نام (?:پدر|مادر)|(?:^|\s)(?:زن|پسر|دختر|برادر) |(?<!\p{L})(?:жен[аыу](?!\p{L})|муж(?!\p{L})|дет(?:и|ей)(?!\p{L}| адама)|сын|доч(?:ь|ер|к)|от(?:ец|ца|цом)(?! (?:\p{L}+ ){0,2}(?:поэз|литератур|стих))|мать|матер(?:и|ью|ей)(?!\p{L})|женат|брат(?!\p{L}))/u,
  grave: /\b(?:tomb|grave|buried|mausoleum|burial)\b|қабр|мақбара|оромгоҳ|дафн|мазор|آرامگاه|مقبره|مزار|به خاک|دفن|قبر|могил|похорон|мавзоле|гробниц/u,
  population: /\bpopulation\b|how many (?:people|inhabitants)|аҳолӣ|ҷамъият|جمعیت|населени/u,
  price: /\b(?:price|cost|costs|how much is|(?:can|to|where|i|we) buy)\b|(?<!\p{L})нарх|қимат(?!и)|чанд пул|قیمت|چند تومان|(?<!\p{L})цен[ауы](?!\p{L})|стоит(?! (?:ли|прочит|почит))|купить/u,
  translator: /\b(?:translator|who (?:first )?translated|translated by|(?:did|has) [^?]{1,100} translate)\b|(?:тарҷума(?:ро)? (?:кардааст|карда|кард|шуда|шудааст))|тарҷумон|ترجمه (?:کرد|شده|کرده)|مترجم|переводчик|перев[её]л|переведен/u,
  adaptation: /\b(?:film|movie|opera|cartoon|adapt\w*|on stage|stage (?:play|version)|(?:a|any|the|school|theat\w+) plays?|game)\b|филм|синамо|(?<!\p{L})опера(?!ц)|мултфилм|فیلم|سینما|اپرا|کارتون|фильм|экраниз|мультфильм|постав/u,
  reign: /(?:last|first) (?:samanid|ruler|king|emir)|\b(?:reign|throne|dynasty (?:fall|end|begin))\b|when did (?:the )?samanid|(?<!пой)тахт|охирин (?:амир|ҳоким|шоҳ)|суқут|салтанат|(?<!پای)تخت|آخرین (?:پادشاه|امیر|حاکم)|سقوط|سلطنت|последн(?:им|ий|его) (?:правител|эмир|цар)|престол|(?<!\p{L})правил(?!ь|а(?!\p{L})|о)|пад(?:ени|ла|ение)/u,
  cause: /cause of death|how did .{1,30} die\b|why did .{1,30} die\b|what did .{1,30} die of|от чего (?:умер|скончал)|причин\p{L}* смерт|как умер|сабаби (?:марг|вафот)|аз чӣ (?:вафот|мурд)|علت (?:مرگ|درگذشت)|چگونه (?:درگذشت|مرد)/u,
  manuscript: /\b(?:museum|manuscript (?:kept|held|preserved)|oldest (?:copy|manuscript))\b|осорхона|дастнавис(?:и)? .{0,20}(?:куҷо|нигоҳ)|موزه|نسخهٔ? خطی|музе|рукопис/u,
  firstRecorded: /first (?:recorded|written down|attested)|бори аввал|نخستین بار|اولین بار|впервые/u,
  birth: /\b(?:born|birth(?:day|date|place)?)\b|таваллуд|зодрӯз|зода шуд|زاده شد|متولد|تولد|زادروز|زادگاه|родил|рожд[её]н/u,
  exact: /\b(?:exact (?:date|day|time|month)|time of day|(?:what|which) (?:month|day))\b|рӯзи аниқ|санаи аниқ|кадом рӯз|кадом моҳ|روز دقیق|تاریخ دقیق|کدام (?:روز|ماه)|точн\p{L}* (?:дат|день|врем)|какого числа|какой день|в каком месяце/u,
  death: /\b(?:die|died|death)\b|вафот|даргузашт|фавт|مرگ|درگذشت|وفات|фот шуд|умер|скончал|смерт/u,
  age: /how old|\b(?:his|her|their|what|which|whose|'s) age\b|\bage (?:at|did|was|when|of [^?]{1,40}(?:when|at))\b|how (?:many years|long) did .{1,40} live|чандсола|чанд сол умр|چند سال(?:ه| زندگی| عمر)|چندساله|сколько лет (?:прожил|жил|было)|возраст/u,
  duration: /how (?:many years|long) (?:did|was|were)|(?:чанд|чӣ қадар) сол|چند سال|сколько (?:лет|времени)|как долго/u,
  count: /$^/u
}

// “How many couplets”: the counted thing itself has to be in the record.
const counted = /(?:how many|сколько(?: всего)?|(?:^|\s)чанд(?:то)?|(?:^|\s)چند)\s+([\p{L}\p{M}]+)/u
const units = /^(?:years?|times?|лет|раз|времени|сол\p{L}*|бор|маротиба|سال\p{L}*|بار|people|inhabitants|children|стоит)$/u
export function countedThing(normalized) {
  const thing = counted.exec(normalized)?.[1]
  return thing && !units.test(thing) ? thing : undefined
}

export function askedFacts(normalized) {
  const asked = Object.keys(patterns).filter(name => name === "count" ? countedThing(normalized) : patterns[name].test(normalized))
  // “How many years did he live” is about age, not about how long a work took.
  return asked.includes("age") ? asked.filter(name => name !== "duration") : asked
}

// The same pattern, up to the end of the last word: “вафот” takes all of “вафоташ”.
export const wholeWords = pattern => new RegExp(`(?:${pattern.source})[\\p{L}\\p{M}]*`, "gu")
// The question without the words that ask for a fact.
export const withoutFacts = normalized => askedFacts(normalized).reduce((text, name) => name === "count" ? text : text.replace(wholeWords(patterns[name]), " "), normalized)

// The first asked fact that none of the named records declares.
export function missingFact(normalized, named) {
  if (!named.length) return undefined
  const thing = countedThing(normalized)
  return askedFacts(normalized).find(fact => fact === "count"
    ? !named.some(record => record.covers?.includes("count") && holdsTerm(record, fold(thing)))
    : !named.some(record => record.covers?.includes(fact)))
}
