// Restores standard Tajik spelling in questions typed without a Tajik keyboard.
// Two everyday habits are covered: Russian-keyboard Cyrillic (ҷӯй → чуй, Рӯдакӣ → Рудаки)
// and Latin chat spelling (Rudaki ki bud?). Both are compared through one sound key.
// The planner tries the restored text first only when it names more records than the typed text does.
// Otherwise it is used when the typed text found nothing.
import { records } from "../data/corpus.mjs"
import { otherNames } from "../data/names.mjs"
import { remembered } from "./words.mjs"

// Words that show the question itself is Tajik or colloquial Persian, in standard spelling.
const functionWords = ("кӣ кист чӣ чист буд аст ва аз дар бо ба бораи барои ин кадом кай куҷо чаро чанд дорад дошт " +
  "маъно маънои маънояш яъне шеър шеъри шеърро байт байти мақол мақоли зарбулмасал зарбулмасали калима калимаи вожа вожаи луғат " +
  "шоир шоири китоб китоби асар таърих таърихи дарбор дарбори пойтахт зиндагӣ зиндагии навиштааст навишта шудааст навишт суруд " +
  "тарҷума тарҷумаи хон гӯй деҳ нишон фаҳмон маълумот нақл шарҳ ӯ ӯро онро инро вафот кард муаллифаш шеърашро ҷилд боб куҷост қабри оромгоҳи мақбараи зодгоҳи таваллуд марги меравад гуфтааст гуфт дорам доред мехоҳам лозим лутфан").split(" ")
const english = /\b(?:the|what|who|whose|which|where|when|why|how|is|are|was|were|do|does|did|of|about|tell|show|me|my|and|for|with|please|a|an)\b(?!['’ʿ])/iu
// “in” and “on” are English prepositions, but in chat spelling they are also ин (“this”) and он (“that”).
const unclearEnglish = /\b(?:in|on)\b/iu
const chatWord = /\b(?:az|dar|ki|kist|chi|chist|chiye|kiye|kadom|kudom|kujost|kojast|kojost|mano|qabri|aramgahe?|oromgohi|navishtaast|bud|ast|ba|va|baroi|borai|misra'?|she'?ri?|maqoli?|kay|key|koja|kujo|chon|chun|ney|nay|hame|yani|ya'ne)\b/iu

const russian = /(?<!\p{L})(?:кто|что|чём|чем|как|какой|какая|какие|каким|где|когда|почему|это|для|про|из|на|о|об|и|в|с|она|его|её|или|мне|расскажи|объясни|покажи)(?!\p{L})/iu

const latinDigraphs = [["shch", "š"], ["sh", "š"], ["ch", "č"], ["kh", "h"], ["gh", "g"], ["zh", "z"],
  ["oo", "U"], ["ou", "U"], ["ee", "I"], ["aa", "A"], ["yo", "IA"], ["yu", "IU"], ["ya", "IA"]]
const latin = { a: "A", e: "I", i: "I", u: "U", y: "I", j: "č", q: "k", x: "h", w: "v", c: "k" }
const cyrillic = { а: "A", о: "A", у: "U", ӯ: "U", и: "I", ӣ: "I", й: "I", е: "I", э: "I", ы: "I", ё: "IA", я: "IA", ю: "IU",
  ҷ: "č", ч: "č", ш: "š", щ: "š", х: "h", ҳ: "h", ғ: "g", г: "g", қ: "k", к: "k", ж: "z", з: "z", ц: "s", ъ: "", ь: "",
  б: "b", п: "p", т: "t", д: "d", р: "r", с: "s", ф: "f", л: "l", м: "m", н: "n", в: "v" }

const collapse = key => key.replace(/([AIU])\1+/gu, "$1")
const cyrillicKey = word => collapse([...word.replaceAll("дж", "ч")].map(letter => cyrillic[letter] ?? letter).join(""))
// A plain Cyrillic key keeps every vowel distinct, so short words such as ҷӯй are only
// matched by their exact keyboard substitution (чуй) and never by a similar sound (чой).
const keyboardKey = word => [...word.replaceAll("дж", "ч")].map(letter =>
  ({ ӯ: "у", ӣ: "и", й: "и", ҷ: "ч", ҳ: "х", ғ: "г", қ: "к", ё: "е", э: "е", ъ: "", ь: "" })[letter] ?? letter).join("")

// Latin “o” stands for Tajik о or ӯ/у, so a word with it has several possible keys.
function latinKeys(word) {
  let text = word
  for (const [from, to] of latinDigraphs) text = text.replaceAll(from, to)
  let keys = [""]
  for (const [i, letter] of [...text].entries()) {
    // “shahname”, “golestane”: a Persian reader writes the last “a” as “e”.
    const options = letter === "o" ? ["A", "U"] : letter === "e" && i === text.length - 1 ? ["I", "A"] : [latin[letter] ?? letter]
    keys = keys.flatMap(key => options.map(option => key + option)).slice(0, 32)
  }
  return [...new Set(keys.map(collapse))]
}

// How a word sounds, whatever alphabet it was typed in.
export const soundKeys = word => /^[a-z]+$/u.test(word) ? latinKeys(word) : /\p{Script=Cyrillic}/u.test(word) ? [cyrillicKey(word)] : []

const normalize = text => text.toLowerCase().normalize("NFKC")
const isLatin = word => /^[a-zāīūēōšžčğ]+$/u.test(word)
const plainLatin = text => text.normalize("NFD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC")
const split = text => plainLatin(normalize(text)).replace(/(\p{L})['’ʿʾ`](?=\p{L})/gu, "$1").match(/[\p{L}\p{M}\p{N}]+/gu) || []

const minimumSoundKey = 5
const titleWords = records.flatMap(record => split(`${record.title.tg} ${record.excerpt?.tg || ""}`))
const vocabulary = [...functionWords.map(word => ({ word, isFunction: true })), ...titleWords.map(word => ({ word }))]
  .map(item => ({ ...item, sound: cyrillicKey(item.word), keyboard: keyboardKey(item.word) }))
// A quoted line stands for its title. A name is replaced only by its own standard spelling,
// because the longer title could add words such as “пойтахт” that were never asked about.
const quotedLines = records.flatMap(record => (record.excerpt?.tg?.split("\n") || [])
  .map(line => ({ text: record.title.tg, words: split(line) })))
const spelledNames = [...records.map(record => record.title.tg), ...Object.values(otherNames).flatMap(names => names.tg)]
  .map(name => ({ text: name, words: split(name) }))
const names = [...quotedLines, ...spelledNames]
  .map(name => ({ ...name, sound: name.words.map(cyrillicKey), keyboard: name.words.map(keyboardKey) }))
  .sort((a, b) => b.words.length - a.words.length || b.sound.join("").length - a.sound.join("").length)

const withoutSuffix = (key, target) => key === target || key === target + "I" || key === target + "и" ||
  key === target + "rA" || key === target + "ро"

function matchesName(name, tokens, start) {
  if (start + name.words.length > tokens.length) return false
  const last = name.words.length - 1
  const latinName = tokens.slice(start, start + name.words.length).some(token => isLatin(token.word))
  if (latinName && name.sound.join("").length < minimumSoundKey) return false
  return name.words.every((_, offset) => {
    const token = tokens[start + offset]
    const equal = offset === last ? withoutSuffix : (key, target) => key === target
    return isLatin(token.word) ? token.keys.some(key => equal(key, name.sound[offset]))
      : equal(keyboardKey(token.word), name.keyboard[offset])
  })
}

// Returns the question in standard Tajik spelling, or null when the text gives no sign
// of being Tajik typed on another keyboard.
export const restoreTajik = remembered(query => {
  const words = split(query)
  if (!words.length || words.some(word => /\p{Script=Arabic}/u.test(word))) return null
  if (russian.test(query) || (words.some(isLatin) && (english.test(query) || (unclearEnglish.test(query) && !chatWord.test(query))))) return null
  const tokens = words.map(word => ({ word, keys: isLatin(word) ? latinKeys(word) : [] }))
  const result = []
  let functionHits = 0
  let nameHits = 0
  for (let i = 0; i < tokens.length;) {
    const name = names.find(candidate => matchesName(candidate, tokens, i))
    if (name) {
      result.push(name.text)
      nameHits += name.words.length
      i += name.words.length
      continue
    }
    const { word, keys } = tokens[i]
    const known = vocabulary.find(item => isLatin(word) ? keys.includes(item.sound) : keyboardKey(word) === item.keyboard)
    if (known?.isFunction) functionHits++
    result.push(known?.word || word)
    i++
  }
  const isTajik = functionHits > 1 || (functionHits === 1 && nameHits > 0)
  return isTajik || nameHits > 1 ? { text: result.join(" "), isTajik } : null
})

// True for Tajik or Persian typed in Latin letters. Unknown words are normal in such spelling.
export const isChat = query => split(query).some(isLatin) && !english.test(query) && (chatWord.test(query) || Boolean(restoreTajik(query)))
