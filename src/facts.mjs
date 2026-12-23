import { holdsTerm } from "./search.mjs"
import { fold } from "./words.mjs"

// Questions about one precise fact. A record answers such a question only if it declares the fact
// in `covers`. Otherwise the guide says that the collection does not hold it, instead of showing
// a page that looks like an answer.
const patterns = {
  family: /\b(?:wife|wives|husband|children(?! of adam)|sons?(?! of adam)|daughters?|father(?! of (?:[a-z]+ ){0,2}(?:poe|literature|verse|language))|mother(?! tongue)|parents|married|brothers?|sisters?)\b|фарзанд(?!они одам)|(?:^|\s)(?:зани|ҳамсар|падар(?!и (?:шеър|назм|адаб|забон))|модар(?!ӣ|и забон)|писар|духтар|оилаи|бародар)|فرزند(?!ان آدم)|همسر|پدرش|مادرش|نام (?:پدر|مادر)|(?:^|\s)(?:زن|پسر|دختر|برادر) |(?<!\p{L})(?:жен[аыу](?!\p{L})|муж(?!\p{L})|дет(?:и|ей)(?!\p{L}| адама)|сын|доч(?:ь|ер|к)|от(?:ец|ца|цом)(?! (?:\p{L}+ ){0,2}(?:поэз|литератур|стих))|мать|матер(?:и|ью|ей)(?!\p{L})|женат|брат(?!\p{L}))/u,
  grave: /\b(?:tomb|grave|buried|mausoleum|burial)\b|қабр|мақбара|оромгоҳ|дафн|мазор|آرامگاه|مقبره|مزار|به خاک|دفن|قبر|могил|похорон|мавзоле|гробниц/u,
  builder: /(?:who|when|which architect)\b[^?]{0,120}\b(?:designed|built|build|constructed|erected)\b|\barchitect\b|(?:кӣ|кай|кадом меъмор)(?!\p{L})[^?]{0,120}(?:сохт|бунёд)|(?:сохта|бунёд) шуд|меъмор(?!ӣ)|(?:چه کسی|کی|کدام معمار|چه سالی|چه وقت)[^؟]{0,120}(?:ساخت|طراحی|بنا)|معمار(?!ی)|(?:кто|когда|каком году)[^?]{0,120}(?:построил|построен|спроектир|возв[её][лд])|архитектор(?!\p{L}*н)/u,
  finder: /\bwho\b[^?]{0,120}\b(?:found|discovered|located|identified)\b(?! (?:the )?(?:state|dynasty|academy))|кӣ(?!\p{L})[^?]{0,120}(?:ёфт|кашф|пайдо|муайян)|(?:چه کسی|کی)[^؟]{0,120}(?:یافت|پیدا|کشف)|кто[^?]{0,120}(?:наш[её]л|обнаружил|открыл|установил)/u,
  maker: /\b(?:who|which scholar)\b[^?]{0,120}\b(?:developed|invented|created|designed|introduced|devised)\b[^?]{0,120}\b(?:alphabet|script)|(?:алифбо|хат)[^?]{0,120}кӣ(?!\p{L})[^?]{0,120}(?:сохт|таҳия|ихтироъ|эҷод)|кӣ(?!\p{L})[^?]{0,120}(?:алифбо|хат)[^?]{0,120}(?:сохт|таҳия|ихтироъ|эҷод)|چه کسی[^؟]{0,120}(?:الفبا|خط)[^؟]{0,120}(?:ساخت|ایجاد|اختراع|طراحی)|кто[^?]{0,120}(?:разработал|созда|придума|изобр|вв[её]л)[^?]{0,120}(?:алфавит|письмен|азбук)/u,
  times: /\bhow (?:many times|often)\b|чанд (?:бор|маротиба|дафъа)|چند (?:بار|مرتبه|دفعه)|сколько раз/u,
  population: /\bpopulation\b|how many (?:people|inhabitants)|аҳолӣ|ҷамъият|جمعیت|населени/u,
  price: /\b(?:price|cost|costs|how much is|(?:can|to|where|i|we) buy)\b|(?<!\p{L})нарх|қимат(?!и)|чанд пул|قیمت|چند تومان|(?<!\p{L})цен[ауы](?!\p{L})|стоит(?! (?:ли|прочит|почит))|купить/u,
  translator: /\b(?:translator|who (?:made|did) the [^?]{0,30}translation|who (?:first )?translated|translated by|(?:did|has) [^?]{1,100} translate)\b|(?:тарҷума(?:ро)? (?:кардааст|карда|кард|шуда|шудааст))|тарҷумон|ترجمه (?:کرد|شده|کرده)|مترجم|переводчик|перев[её]л|переведен/u,
  adaptation: /\b(?:film|movie|opera|cartoon|adapt\w*|on stage|stage (?:play|version)|(?:a|any|the|school|theat\w+) plays?|game)\b|филм|синамо|(?<!\p{L})опера(?!ц)|мултфилм|فیلم|سینما|اپرا|کارتون|фильм|экраниз|мультфильм|постав/u,
  reign: /(?:last|first) (?:samanid|ruler|king|emir)|\b(?:reign|throne|dynasty (?:fall|end|begin))\b|when did (?:the )?samanid|(?<!пой)тахт|охирин (?:амир|ҳоким|шоҳ)|суқут|аз байн рафт|барҳам хӯрд|салтанат|(?<!پای)تخت|آخرین (?:پادشاه|امیر|حاکم)|سقوط|سلطنت|последн(?:им|ий|его) (?:правител|эмир|цар)|престол|(?<!\p{L})правил(?!ь|а(?!\p{L})|о)|пад(?:ени|ла|ение)/u,
  cause: /cause of death|how did .{1,30} die\b|why did .{1,30} die\b|what did .{1,30} die of|от чего (?:умер|скончал)|причин\p{L}* смерт|как умер|сабаби (?:марг|вафот)|аз чӣ (?:вафот|мурд)|علت (?:مرگ|درگذشت)|چگونه (?:درگذشت|مرد)/u,
  manuscript: /\b(?:museum|manuscript (?:kept|held|preserved)|oldest (?:copy|manuscript))\b|осорхона|дастнавис(?:и)? .{0,20}(?:куҷо|нигоҳ)|موزه|نسخهٔ? خطی|музе|рукопис/u,
  teacher: /\b(?:teachers?|pupils?|students?|disciples?|taught)\b|шогирд|устоди \p{L}+ (?:к[иӣ]|чӣ)|устодаш|شاگرد|(?:استاد|مرشد|پیر) [^؟]{2,40} (?:که|کی|چه)|استادش|(?:устод|пир|муршид)(?:у \p{L}+)?и [^?]{2,40} к[иӣ](?!\p{L})|учител|ученик|наставник/u,
  instrument: /(?:what|which) (?:musical )?instrument|кадом соз|чӣ соз|چه ساز|کدام ساز|как(?:ой|ом) (?:музыкальн\p{L}+ )?инструмент|на ч[её]м играл/u,
  dedication: /dedicat|тақдим кард|ба номи кӣ|تقدیم|пос?вя[тщ]/u,
  firstRecorded: /first (?:recorded|written down|attested)|who first (?:recorded|wrote|said)|кто (?:первым|первый)|кӣ (?:аввал|бори аввал|нахустин)|бори аввал|نخستین بار|اولین بار|впервые/u,
  written: /when (?:did|was|were) [^?]{2,60} (?:write|wrote|written|compose|composed|finish|finished|complete|completed|published)\b|(?:what|which) year [^?]{2,60} (?:write|written|composed|finished|completed|published)\b|(?:^|\s)(?:кай|кадом сол\p{L}*|дар кадом сол) [^?]{0,60}(?:навишт|эҷод|анҷом|тамом|нашр)|(?:کی|چه سالی) [^؟]{0,60}(?:نوشت|سرود|پایان|تمام|منتشر)|(?:когда|в каком году) [^?]{0,60}(?:написа|сочин|создан|создал|законч|заверш|издан|опублик)/u,
  birth: /\b(?:born|(?<!(?:from|since) )birth(?:day|date|place)?)\b|(?<!(?:аз|азбаски) )таваллуд|зодрӯз|зода шуд|زاده شد|متولد|تولد|زادروز|زادگاه|родил|(?<!от )рожд[её]н/u,
  exact: /\b(?:exact (?:date|day|time|month)|time of day|(?:what|which) (?:month|day))\b|рӯзи аниқ|санаи аниқ|кадом рӯз|кадом моҳ|чӣ рӯз|روز دقیق|تاریخ دقیق|دقیقا|چه (?:روز|ماه)|کدام (?:روز|ماه)|точн\p{L}* (?:дат|день|врем)|какого числа|какой день|в каком месяце/u,
  death: /\b(?:die|died|death)\b|вафот|даргузашт|фавт|مرگ|درگذشت|وفات|фот шуд|умер|скончал|смерт/u,
  age: /how old|\b(?:his|her|their|what|which|whose|'s) age\b|\bage (?:at|did|was|when|of [^?]{1,40}(?:when|at))\b|how (?:many years|long) did .{1,40} live|чандсола|чанд сол умр|چند سال(?:ه| زندگی| عمر)|چندساله|сколько лет (?:прожил|жил|было)|возраст/u,
  duration: /how (?:many years|long) (?:did|was|were)|(?:чанд|чӣ қадар) сол|\bchand (?:sol|saa?l)\b|چند سال|сколько (?:лет|времени)|как долго/u,
  award: /\b(?:award(?:s|ed)?|prizes?|medals?)\b|(?:when|year) [^?]{0,120}\b(?:title of|honou?red)\b|ҷоиза|мукофот|(?:кай|кадом сол) [^?]{0,120}унвон|جایزه|(?:(?<!\p{L})کی|چه سالی) [^؟]{0,120}(?:لقب|عنوان)|преми[юяией]|награ[дж]|(?:когда|году) [^?]{0,120}звани/u,
  composer: /who (?:composed|wrote) the (?:music|melody|tune)|\bcomposer\b|(?:муаллифи|кӣ) [^?]{0,120}(?:оҳанг|мусиқ)|(?:оҳанг|мусиқ)[^?]{0,120} кӣ(?!\p{L})|оҳангсоз|آهنگ\s?\u200c?ساز|(?:آهنگ|موسیقی) [^؟]{0,120}(?:چه کسی|(?<!\p{L})کی(?!\p{L}))|композитор|кто [^?]{0,120}(?:музыку|мелодию)/u,
  health: /\b(?:blind|deaf|illness|disease)\b|(?<!\p{L})(?:кӯр|нобино|бемор)(?!\p{L})|نابینا|(?<!\p{L})کور(?!\p{L})|بیماری|(?<!\p{L})слеп(?:ой|ым|от)|болел/u,
  names: /(?:first|нахустин|аввалин|якумин|نخستین|اولین|перв\p{L}+) (?:published )?(?:collection|book|маҷмӯа|китоб|девон|مجموعه|کتاب|сборник|книг)\p{L}*|names? of (?:the|all|his|her|its) (?:two|three|four|five|six|seven|eight|nine|ten)|(?:what are|name|list) the (?:three|four|five|six|seven|eight|nine|ten)\b|ном(?:и|ҳои) (?:ҳар )?(?:се|чор|панҷ|шаш|ҳафт|ҳашт)|نام\p{L}*(?:\s?\u200c?های)? (?:هر )?(?:سه|چهار|پنج|شش|هفت|هشت)|какие (?:три|четыре|пять|шесть|семь|восемь)|назов\p{L}* (?:все )?(?:три|четыре|пять|шесть|семь)|как называются/u,
  metre: /\b(?:met(?:re|er)|rhyme scheme)\b|(?<!\p{L})(?:вазн|арӯз|баҳри арӯз)|(?<!\p{L})وزن|عروض|(?:стихотворн\p{L}+|каким|какой) размер/u,
  departure: /(?:set out|depart(?:ed)?|leave|left) (?:from|on)|(?:from (?:which|what)|which|what) (?:city|town) [^?]{0,120}(?:set out|start|depart|leave)|аз кадом (?:шаҳр|ҷо)\p{L}* (?:ба роҳ|ба сафар|сафар)|از کدام (?:شهر|جا) [^؟]{0,120}(?:راه|حرکت|آغاز)|(?:из какого|откуда) [^?]{0,120}(?:отправил|выехал|начал)/u,
  count: /$^/u
}

// “How many couplets”: the counted thing itself has to be in the record.
const counted = /(?:how many|сколько(?: всего)?|(?:^|\s)чанд(?:то)?|(?:^|\s)چند)\s+([\p{L}\p{M}]+)/u
const units = /^(?:years?|times?|лет|раз|времени|сол\p{L}*|sol|sal|saal|bor|бор|маротиба|سال\p{L}*|بار|people|inhabitants|children|стоит)$/u
export function countedThing(normalized) {
  const thing = counted.exec(normalized)?.[1]
  return thing && !units.test(thing) ? thing : undefined
}
// No record counts the letters of an alphabet; “letters” would otherwise match “script”.
const neverCounted = /^(?:letters?|ҳарф|حرف|حروف|букв)/u

const where = /\bwhere\b|(?:what|which) (?:city|town|village|region|country|place)|(?:in|at) which|куҷо|кадом (?:шаҳр|деҳа|вилоят|кишвар|ҷо)|کجا|کدام (?:شهر|روستا|کشور|ناحیه)|(?:^|\s)(?:где|откуда)(?!\p{L})|как(?:ом|ой) (?:город|сел|област|стран|мест)|birthplace|зодгоҳ|زادگاه/u
const when = /\bwhen\b|what (?:year|date)|(?:^|\s)кай(?!\p{L})|кадом сол|چه سال|(?:^|\s)کی(?!\p{L})|چه زمان|(?:^|\s)когда(?!\p{L})|каком году/u
const placeOf = { birth: "birthPlace", death: "deathPlace" }

export function askedFacts(normalized) {
  const named = Object.keys(patterns).filter(name => name === "count" ? countedThing(normalized) : patterns[name].test(normalized))
  // “Where was he born?” is about a place, “When was he born?” about a date.
  const asked = where.test(normalized) && !when.test(normalized) ? named.map(name => placeOf[name] || name) : named
  // “How many years did he live” is about age, not about how long a work took.
  return asked.includes("age") ? asked.filter(name => name !== "duration") : asked
}

// The same pattern, up to the end of the last word: “вафот” takes all of “вафоташ”.
export const wholeWords = pattern => new RegExp(`(?:${pattern.source})[\\p{L}\\p{M}]*`, "gu")
// The question without the words that ask for a fact.
export const withoutFacts = normalized => Object.keys(patterns).reduce((text, name) => name === "count" ? text : text.replace(wholeWords(patterns[name]), " "), normalized)

// Facts that a record found by meaning must declare too: “Who developed the Latin alphabet for Tajik?”
const strictFacts = new Set(["award", "metre", "translator", "composer", "health", "names", "age", "maker", "builder", "finder", "count", "times", "exact", "population"])
export const missingInFound = (normalized, found) => {
  const missing = missingFact(normalized, found)
  return strictFacts.has(missing) ? missing : undefined
}

// The first asked fact that none of the named records declares.
export function missingFact(normalized, named) {
  if (!named.length) return undefined
  const thing = countedThing(normalized)
  return askedFacts(normalized).find(fact => fact === "count"
    ? neverCounted.test(thing) || !named.some(record => record.covers?.includes("count") && holdsTerm(record, fold(thing)))
    : !named.some(record => record.covers?.includes(fact) || (where.test(normalized) && record.covers?.includes(placeOf[fact]))))
}
