// Finds a record by meaning when the question names nothing directly.
// The question and the records meet on shared ideas (data/thesaurus.mjs) and word stems.
// A match counts only if it explains enough of the question, so an unknown topic is refused.
import { records } from "../data/corpus.mjs"
import { namesOf } from "../data/names.mjs"
import { subjects } from "../data/subjects.mjs"
import { concepts, outsideNames } from "../data/thesaurus.mjs"
import { fold, normalize, stem, words } from "./words.mjs"
import { soundKeys } from "./tajik-input.mjs"

const lookupTables = (() => {
  const exact = new Map(), prefixes = new Map()
  const add = (map, key, id) => map.set(key, [...(map.get(key) || []), id])
  for (const [id, forms] of concepts) for (const form of forms) {
    const open = form.endsWith("*")
    const key = fold(normalize(open ? form.slice(0, -1) : form))
    add(open ? prefixes : exact, key, id)
  }
  return { exact, prefixes }
})()

export function ideas(word) {
  const found = new Set(lookupTables.exact.get(word) || [])
  for (let size = word.length; size >= 2; size--) for (const id of lookupTables.prefixes.get(word.slice(0, size)) || []) found.add(id)
  return [...found]
}

// Words that carry no topic: question words, helpers and polite phrases in four languages.
const emptyWords = words(`a an the and or of in on at by to for from with about as is are was were be been being am do does did done has have had can could will would shall
  should may might must i you he she it we they me him her us them my your his its our their this that these those there here who whom whose which what when where why how
  tell show give say says said explain describe please want need read find looking look any some such many much more most very also just only even still really actually than then so if
  not no yes ok hello hi thanks someone something anyone kind sort type name named called call know known teach teaches taught message materials pronounce pronounced pronunciation spell spelled spelling does another other else besides one ones two between into out up over all own once being long
  come comes came go goes use used uses make makes made get got take takes let like mean means meaning meant refer refers title english tajik persian russian farsi
  чи чӣ ки кӣ кист чист кадом куҷо куҷост кай чаро чанд чӣ чигуна гуна тавр тарз хел аз ба бо бе то дар бар барои бораи он ин ки ва ё ҳам на аст буд бошад ҳаст ҳастанд буданд мебошад
  мешавад шавад шуд шуда шудааст кард карда кардааст кардаанд мекунад мекунанд мекард кун кунед намо намоед нишон деҳ диҳед бигӯ бигӯед гӯ гӯй гӯед мегӯянд мегӯяд гуфт гуфтааст шарҳ нақл маълумот маълумоти
  мухтасар лутфан мехоҳам хоҳам донам метавон метавонед мумкин худ худи ӯ вай онҳо мо ман шумо маъно маънои маънояш маънӣ яъне омада омадааст меояд доранд дорад дошт дигар ҳар ҳама бисёр хеле низ як ду
  оё магар инро онро ӯро вайро хонда навишта номи ном дорам чист чистанд ягон кас касе чизе ро меомӯзад меомӯзонад паём паёми мавод бештар муфассал боз
  چه چی چیست کیست که کی کدام کجا کجاست چرا چند چگونه چطور جور از به با بی تا در بر برای درباره مورد این آن و یا هم نه است بود باشد هست هستند بودند می نمی شود شد شده
  کرد کرده کند کنند کن کنید بده بدهید دهید بگو بگویید گفت گوید گویند توضیح شرح معرفی نشان لطفا لطفاً خواهم بدانم خود او وی آنها ما من شما معنی معنای یعنی منظور آمده دارد دارند داشت دیگر هر همه بسیار خیلی نیز فقط یک دو
  را ها های ای ی نام کسی چیزی آیا رو چیه کیه آموزد درس درسی پیام بیشتر
  что кто кого кому кем чей какой какая какое какие каком какой какую каким каких где куда откуда когда почему зачем как сколько ли и или а но да нет не ни в во на с со из изо от до для по о об обо при про за под над к ко у
  это этот эта эти этого этой этом тот та те то том был была было были есть быть будет является мне меня я ты вы он она оно они его её ее их им ей него неё нее нему нём нем ней них нам мы свой свои так такой такая такое такие таких также учит учат чему материал материалы материалов подробнее подробно больше имеет называют называется называли тоже только ещё еще уже очень
  разве неужели правда расскажи расскажите объясни объясните покажи покажите опиши скажи скажите назови пожалуйста хочу узнать можно найти прочитать читать почитать читается читают пишется пишут произносится произношение стоит значит означает означают значение говорится говорят переводится сказать другой другие другую другое один одна одно одну одной два чём чем
  hello hi hey salom salaam salam thanks happen happens happened occurred event events s t ve re ll d m cant dont didnt doesnt isnt wont told someone everyone nobody nothing anything everything something without within while during before after again always never often sometimes maybe perhaps
  get gets getting got done doing made keep kept put set seem seems seemed become became turn turned start starts started stop help helped show shown shows ask asked asks answer answers tell telling talk talks talking
  good better best bad nice great big little lot lots bit few several enough each every both either neither own same new different total totally quite rather pretty right wrong sure fine ok okay yeah please thank
  back down off out away around through across along near far here there where today tomorrow yesterday now later soon ago still yet already once twice time times day days era period age ages
  granny grandma grandpa grandfather grandmother mum mom dad kids kid homework essay presentation report article project recommend suggest suitable fit fits need needed looking
  connection connected connect relationship related relation link links linked compare comparison compared difference different differ similar same between versus understand understanding help helps
  bring brings quote quoted cite mention mentions mentioned appear appears contain contains include includes included important importance famous interesting interested short briefly brief simple simply
  modelled modeled based example examples please could student students pupil lesson class teacher school homework grade learn learning curious wondering wonder heard hear think thought idea ideas main first
  true false belong belongs really difficult hard thing things people person way ways part parts really exactly according original full whole entire line lines
  дуруст нодуруст рост тааллуқ душвор мушкил робита алоқа алоқаманд фарқ фарқи фарқият муқоиса монанд монандӣ овардааст оварда овардаанд истифода бурда кор корбурд фаҳмидан фаҳмонда мефаҳмонад донистан донам муҳим машҳур маъруф мухтасар кӯтоҳ сода
  мисол дарс дарси хонанда хонандагон донишҷӯ омӯзгор муаллим синф мактаб савол ҷавоб имрӯз аслан асли асосӣ асосии пурра зикр ёфта меравад рафтааст сухан гап баён тасвир
  درست نادرست متعلق دشوار سخت رابطه ارتباط مرتبط فرق تفاوت تفاوتی مقایسه شبیه شباهت آورده آورد استفاده کار فهمیدن فهم کمک مهم مشهور معروف کوتاه ساده مختصر مثال درس دانش‌آموز دانشجو معلم کلاس مدرسه سوال جواب امروز اصلی کامل ذکر سخن بیان تصویر
  دارید داریم اینکه اینها آنکه چنین چنان همین همان سپس بعد قبل جا جای چیز آدم‌ها نوع گونه مردم فرد
  время времена времени эпоху эпоха эпохи период раз день дня сегодня завтра вчера теперь сейчас потом затем снова всегда никогда иногда часто может быть можете могу нужно надо нужен нужна должен
  хороший хорошая лучше лучший большой большая маленький новый старый целый целая целое целиком много мало больше меньше более менее самый самая самое самые каждый все весь всё вся всего всем
  дедушка бабушка сын сыну дочь дочери друг-иностранец ребёнок ребенку говорил говорила говорили говорит говорят сказал сказала сказали спросил спросила звучит получится получается выходит посоветуй подскажите подскажи помоги ищу
  дома где-то кто-то что-то как-то какой-нибудь какая-нибудь какое-нибудь кажется наверное вроде
  замон замони замонҳо давр давра даврони вақт вақте гоҳ гоҳе ҳамеша ҳанӯз баъд баъди пеш пеши пас боз акнун дирӯз фардо рӯз рӯзе маро маҳз маълум мехоҳанд мехоҳем медонед медонӣ медиҳад медиҳанд мегӯед гуфтанд гуфтан
  нависед хонед хондан хонам чунин чунон инро онро инҳо касоне бояд шояд балки агар зеро чунки лекин вале аммо ҳатто қариб нав хуб беҳтар беҳтарин калон хурд чандин бештар камтар лозим даркор тавсия маслиҳат писарам духтарам бобоям бибиям
  салом ассалому алейкум раҳмат ташаккур рӯй дод ҳодиса воқеа гуногун ҷустан меҷӯям меҷӯем яке дигаре ду се панҷ ёбед диҳед расонед
  زمان دوره دوران عهد وقت وقتی گاه همیشه هنوز پس پیش باز اکنون الان دیروز فردا امروزه روز روزی من مرا چون اگر زیرا چونکه ولی اما حتی تقریبا خوب بهتر بهترین بزرگ کوچک چندین بیشتر کمتر لازم باید شاید
  سلام ممنون لطفا اتفاق افتاد رخ داد رسید رساند رسیده میکرد میکرده میکند میکنند میشود میشد میزیست میگوید میگویند میخواهم میتوان میتوانم میدهد خواندن بخوانم بخوانیم پیدا مناسب پیشنهاد توصیه پسرم دخترم پدربزرگم مادربزرگم
  привет здравствуйте спасибо произошло случилось событие события прославился прославилась прославилось прославлен славится славился славилась
  связь связаны связан связано связана отношение отношения сравни сравните сравнить сравнение разница отличие отличается похож похожи различие понять понимать помогает помогите использует используется упоминается упомянут встречается
  содержит входит важен важна важно знаменит известен известна известно известный интересно коротко кратко просто пример урок урока ученик студент учитель школа класс вопрос ответ сегодня главный основной полный полностью целиком перевод переведите переведи
  строка строки строку думаю интересует дайте дай привести приведите приведи посоветуйте именно вообще свое своё откуда пришло взялось правда неправда под именем имени принадлежит принадлежат принадлежало сложные сложных трудные трудных непонятные
  ki kist chi chist ast bud ba bo az dar va ro ra in on un kadom kujo kuja chand chera chaguna chie kie kiye chiye yani ya'ne yane mani manish manoi mano maano she sher ye e
  кардан будан шудан гуфтан хондан навиштан додан доштан омадан рафтан کردن بودن شدن گفتن داشتن دادن
  meaning in dar borai darborai dar bora baroi mikard mekard mekunad kard karde karda kardast shud shudaast shode hast hastand digar man mo ma shumo shoma ro az to too tu tuye`)
const empty = new Set(emptyWords)
const emptyStems = new Set(emptyWords.map(stem))
const isEmpty = word => empty.has(word) || (/^ن?می/u.test(word) && emptyStems.has(stem(word.replace(/^ن?می/u, "")))) || (!/^[a-z]+$/u.test(word) && stem(word).length > 3 && emptyStems.has(stem(word)))

const kindIdeas = { poets: ["poet", "writer"], poems: ["poem", "couplet", "quatrain", "ghazal"], proverbs: ["proverb"], history: ["dynasty", "history"], glossary: ["word"], books: ["book", "edition"] }
const requestIdeas = new Set(Object.values(kindIdeas).flat())
// A capital is a city, a ghazal is a poem.
const broader = { dushanbe: ["tajikistan"], khujand: ["tajikistan"], vakhsh: ["tajikistan"], tehran: ["iran"], shiraz: ["iran"], capital: ["city"], ghazal: ["poem"], quatrain: ["poem"], epic: ["poem"], memoir: ["book"] }
const contextWeight = 0.4
const uniqueRarity = 3.3 // only one record of the collection holds the word
const fieldWeight = { title: 2.2, alias: 2, subject: 2, excerpt: 1.4, description: 1 }

function termsOf(word) {
  const known = ideas(word)
  return known.length ? known.map(id => "#" + id) : [stem(word)]
}
const withBroader = terms => [...terms, ...terms.flatMap(term => (broader[term.slice(1)] || []).map(id => "#" + id))]

function buildIndex() {
  const documents = records.map(record => {
    const weights = new Map()
    const add = (text, weight) => {
      for (const word of words(text)) for (const term of new Set([...withBroader(termsOf(word)), stem(word)])) {
        weights.set(term, Math.max(weights.get(term) || 0, weight))
      }
    }
    Object.values(record.description).forEach(value => add(value, fieldWeight.description))
    Object.values(record.excerpt || {}).forEach(value => add(value, fieldWeight.excerpt))
    namesOf(record.id).forEach(value => add(value, fieldWeight.alias))
    Object.values(record.title).forEach(value => add(value, fieldWeight.title))
    for (const id of subjects[record.id] || []) weights.set("#" + id, Math.max(weights.get("#" + id) || 0, fieldWeight.subject))
    kindIdeas[record.kind].forEach(id => weights.set("#" + id, 1))
    return { record, weights }
  })
  // A work is also found through its writer (“a poem by the Sufi poet of Konya”), and a writer through the works.
  const own = new Map(documents.map(({ record, weights }) => [record, new Map(weights)]))
  for (const { record, weights } of documents) for (const other of records) {
    if (other === record || other.scope !== record.scope || record.scope === "general" || (record.kind !== "poets") === (other.kind !== "poets")) continue
    for (const term of own.get(other).keys()) if (!weights.has(term)) weights.set(term, contextWeight)
  }
  const frequency = new Map()
  for (const weights of own.values()) for (const term of weights.keys()) frequency.set(term, (frequency.get(term) || 0) + 1)
  const rarity = term => {
    const n = frequency.get(term) || 0
    return Math.log(1 + (documents.length - n + 0.5) / (n + 0.5))
  }
  return { documents, rarity, known: term => frequency.has(term) }
}
const index = buildIndex()

// Latin chat spelling (“somoniyon”, “shekayat”) is compared by sound with the Tajik words of the
// collection and of the subject list.
const sounds = (() => {
  const whole = new Map(), starts = []
  for (const record of records) for (const word of words([record.title.tg, record.description.tg, record.excerpt?.tg || "", ...namesOf(record.id)].join(" "))) {
    if (/\p{Script=Cyrillic}/u.test(word)) for (const key of soundKeys(word)) if (key.length >= 4) whole.set(key, word)
  }
  for (const forms of concepts.values()) for (const form of forms) if (/\p{Script=Cyrillic}/u.test(form) && !/[ыщц]/u.test(form)) {
    const word = fold(normalize(form.replace("*", "")))
    for (const key of soundKeys(word)) {
      if (key.length >= 4 && !whole.has(key)) whole.set(key, word)
      if (form.endsWith("*") && key.length >= 5) starts.push([key, word])
    }
  }
  return { whole, starts: starts.sort((a, b) => b[0].length - a[0].length) }
})()
function heard(word) {
  const keys = soundKeys(word)
  for (const key of keys) for (const form of [key, key.replace(/(?:rA|I|IA|A)$/u, "")]) if (sounds.whole.has(form)) return sounds.whole.get(form)
  return sounds.starts.find(([start]) => keys.some(key => key.startsWith(start)))?.[1]
}

export const outsideName = query => {
  const asked = words(query)
  const has = form => asked.some(word => word === form || (form.length > 3 && word.startsWith(form) && word.length - form.length <= 3))
  return outsideNames.find(({ forms }) => forms.some(form => has(fold(normalize(form)))))?.name
}

// Ideas that nearly every record shares; they do not show that a question is understood.
const weakIdeas = new Set(["year", "live", "write", "begin", "finish", "important", "tajik", "persian", "language", "people", ...requestIdeas].map(id => "#" + id))
export const isWeak = item => item.terms.every(term => weakIdeas.has(term))

// “The revolution of 1920”: a year that these records do not mention.
export const yearsMissing = (asked, shown) => asked.some(({ word, terms }) => /^\d{3,4}$/u.test(word) &&
  !shown.some(record => terms.some(term => index.documents.find(item => item.record === record).weights.get(term) >= 1)))

// Words such as “Slaves” or “Амри Лайс”: names in the middle of a sentence that the collection has never seen.
export const unknownNames = query => questionTerms(query).filter(item => !item.known && item.weight === 6).map(item => item.word)

export const holdsTerm = (record, word) => termsOf(word).some(term => index.documents.find(item => item.record === record).weights.has(term))

const places = new Set(["tajikistan", "iran", "dushanbe", "khorasan", "transoxiana", "tehran", "shiraz", "samarkand", "khujand", "herat", "tabriz", "balkh", "vakhsh", "konya", "nishapur", "tus", "cairo", "mecca", "badakhshan", "qubodiyon"].map(id => "#" + id))

export function questionTerms(query, chat, { every = false } = {}) {
  const text = normalize(query)
  // A capital letter in the middle of a sentence marks a name. Unknown names weigh more than unknown words.
  const names = new Set((query.match(/(?<=[\p{L},»”"]\s+[«“"]?)\p{Lu}[\p{L}\p{M}’'-]+/gu) || []).flatMap(words))
  const seen = new Set()
  // “A proverb about work”: a word that is usually a helper can be the topic itself.
  const skipped = word => isEmpty(word) && !(every && ideas(word).length)
  return words(text).filter(word => !skipped(word) && !seen.has(word) && seen.add(word)).map(word => {
    let found = termsOf(word)
    if (chat && /^[a-z]+$/u.test(word)) {
      const tajik = heard(word), known = found.some(index.known)
      if (tajik && !known && isEmpty(tajik)) return null
      if (tajik) found = [...new Set([...(known ? found : []), ...termsOf(tajik)])]
    }
    if (found.some(term => places.has(term))) found = withBroader(found)
    const known = found.some(index.known)
    return { word, terms: found, known, weight: known ? Math.max(...found.filter(index.known).map(index.rarity)) : names.has(word) ? 6 : /\p{Script=Arabic}/u.test(word) ? 2.6 : 2.2 }
  }).filter(Boolean).filter((item, i, all) => !item.known || all.findIndex(other => other.terms.join() === item.terms.join()) === i) // “Academy of Sciences” is one idea
}

const isRequestIdea = term => term.startsWith("#") && requestIdeas.has(term.slice(1))

// The glossary word that has this meaning: “the word for ‘scent’”.
export const wordsMeaning = text => {
  const asked = questionTerms(text)
  return index.documents.filter(({ record, weights }) => record.kind === "glossary" && asked.length && asked.every(({ terms }) => terms.some(term => weights.get(term) >= fieldWeight.alias))).map(({ record }) => record)
}

export function rank(query, { only, chat, every } = {}) {
  const asked = questionTerms(query, chat, { every })
  const kinds = Object.keys(kindIdeas).filter(kind => asked.some(({ terms }) => terms.some(term => kindIdeas[kind].includes(term.slice(1)))))
  const topical = asked.filter(({ terms }) => !terms.every(isRequestIdea))
  const total = topical.reduce((sum, item) => sum + item.weight, 0)
  if (!topical.length) return []
  return index.documents.filter(({ record }) => !only || record.kind === only).map(({ record, weights }) => {
    let explained = 0, score = 0, hits = 0, strong = false, rarest
    for (const item of topical) {
      const matched = item.terms.filter(term => weights.has(term))
      if (!matched.length) continue
      hits++
      strong ||= matched.some(term => weights.get(term) >= fieldWeight.alias)
      const best = Math.max(...matched.map(term => weights.get(term)))
      explained += item.weight * (best < 1 ? 0.6 : 1)
      score += Math.max(...matched.map(term => index.rarity(term) * weights.get(term)))
      rarest = matched.find(term => index.rarity(term) > uniqueRarity) || rarest
    }
    const rightKind = kinds.includes(record.kind)
    return { record, weights, hits, strong, rarest, coverage: explained / total, missed: total - explained, rightKind, asksKind: kinds.length > 0, score: score * (rightKind ? 1.35 : 1) }
  }).filter(item => item.hits).sort((a, b) => b.score - a.score)
}

const kindAsked = asked => Object.keys(kindIdeas).find(kind => asked.some(({ terms }) => terms.some(term => kindIdeas[kind].includes(term.slice(1)))))

// The features of the confidence model, for the best candidate.
export function features(ranked) {
  const [first, second] = ranked
  return [first.score / 10, first.coverage, first.missed / 5, Math.min(first.hits, 4) / 4, (first.score - (second?.score || 0)) / first.score, first.asksKind ? (first.rightKind ? 1 : first.coverage - 1) : 0]
}
// Logistic regression fitted on practice questions only (see docs/SEARCH.md).
export const model = { bias: -1.606, weights: [1.449, 1.236, -1.096, 0.529, 0.421, 1.443], threshold: 0.55 }
export const confidence = ranked => 1 / (1 + Math.exp(-features(ranked).reduce((sum, value, i) => sum + value * model.weights[i], model.bias)))

// “A poem where a reed cries”: one known word is enough when it is a subject of a single record of the requested kind.
const onlyOneOfItsKind = ([first, ...others]) => first.rightKind && first.strong && first.coverage >= 0.5 &&
  !others.some(item => item.rightKind && item.score >= first.score * 0.5)

// A single shared word is not enough when other words stay unexplained, and a place in the question
// has to be a place in the record: “the capital of Tajikistan” is not Bukhara.
function acceptable(ranked, asked) {
  const [first] = ranked
  if (!first || asked.every(isWeak) || (first.hits === 1 && first.missed > 0 && !onlyOneOfItsKind(ranked))) return false
  if (asked.some(({ terms }) => terms.some(term => places.has(term)) && !terms.some(term => first.weights.has(term)))) return false
  if (yearsMissing(asked, [first.record])) return false
  return confidence(ranked) >= model.threshold || fullyExplained(ranked)
}

// Every word of the question is found in one record, and no other record comes close:
// “Why is Tajik written in Cyrillic?”, “What happened in 1258?”.
function fullyExplained([first, second]) {
  const gap = (first.score - (second?.score || 0)) / first.score
  return first.coverage > 0.99 && gap >= 0.25 && first.score >= 3 && (first.hits > 1 || first.strong || first.weights.get(first.rarest) >= 1)
}

const selectionSize = 4

// A record that explains the whole question goes before one that explains half of it with rarer words.
function completeFirst(ranked) {
  const whole = ranked.find(item => item.coverage > 0.99 && item.hits > 2 && item.score >= ranked[0].score * 0.75)
  return whole && ranked[0].coverage < 0.7 ? [whole, ...ranked.filter(item => item !== whole)] : ranked
}

// “A poem about knowledge”: the records of that kind that carry the topic as a subject, best first.
function aboutTopic(topic, kind, chat) {
  const usual = rank(topic, { chat, only: kind })
  const ranked = usual.length || questionTerms(topic, chat).length ? usual : rank(topic, { chat, only: kind, every: true })
  const [first] = ranked
  if (!first?.strong || first.coverage < 0.6) return []
  return ranked.filter(item => item.strong && item.score >= first.score * 0.7 && item.coverage >= first.coverage * 0.9).slice(0, selectionSize).map(item => item.record)
}
export function bestMatches(query, { only, chat, topic } = {}) {
  const ranked = completeFirst(rank(query, { only, chat }))
  const asked = questionTerms(query, chat)
  // “Proverbs about fear and about parting”: each part of the topic may have its own record.
  const parts = topic ? normalize(topic).split(/\s(?:and|or|ва|ё|و|یا|и|или)\s/u) : []
  // One or two words such as “river” or “дӯстӣ, ёр”: a small selection of the records that hold them.
  if (asked.length && asked.length <= 2 && words(query).length <= 2 && asked.every(item => item.known) && ranked[0]?.coverage > 0.99) {
    return ranked.filter(item => item.coverage > 0.99 && item.score >= ranked[0].score * 0.6).slice(0, selectionSize).map(item => item.record)
  }
  const inKind = part => rank(part, { chat }).filter(item => !kindAsked(asked) || item.record.kind === kindAsked(asked))
  if (parts.length > 1) {
    const each = parts.map(part => inKind(part)[0])
    if (each.every(item => item && item.coverage > 0.5)) return [...new Set(each.map(item => item.record))]
  }
  const themed = topic && kindAsked(asked) ? aboutTopic(topic, kindAsked(asked), chat) : []
  if (themed.length) return themed
  if (acceptable(ranked, asked)) return [ranked[0].record]
  // “A saying about teamwork”: the topic alone decides when one record of that kind clearly carries it.
  if (topic && kindAsked(asked)) {
    const kind = kindAsked(asked)
    const inTitle = item => questionTerms(topic, chat).some(({ terms }) => terms.some(term => (item.weights.get(term) || 0) >= fieldWeight.alias))
    const [first, second] = inKind(topic).filter(item => item.record.kind === kind)
    if (first && first.score > (second?.score || 0) * 1.2 && (first.coverage >= 0.6 || (inTitle(first) && first.coverage >= 0.2))) return [first.record]
  }
  return []
}

// How much of the question one text explains, weighted by how rare the words are.
export function meaningOf(query, text) {
  const held = new Set(words(text).flatMap(word => [...withBroader(termsOf(word)), stem(word)]))
  return questionTerms(query).reduce((sum, { terms }) => sum + Math.max(0, ...terms.filter(term => held.has(term)).map(index.rarity)), 0)
}
