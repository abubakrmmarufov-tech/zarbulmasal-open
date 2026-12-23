// Word handling shared by the search: one spelling per word in every script.
const cyrillicFold = { ӯ: "у", ӣ: "и", й: "и", ҷ: "ч", ҳ: "х", ғ: "г", қ: "к", ё: "е", э: "е", ъ: "", ь: "" }

export const normalize = value => value.toLowerCase().normalize("NFKC")
  .replace(/[يى]/gu, "ی").replace(/ك/gu, "ک").replace(/[ۀة]/gu, "ه").replace(/[أإٱ]/gu, "ا")
  .replace(/\p{Script=Arabic}[\p{M}]+/gu, part => part[0]).replace(/ـ/gu, "").replace(/ضرب[\s\u200c]*المثل/gu, "مثل")
  .replace(/[۰-۹]/gu, digit => String(digit.charCodeAt(0) - 0x6f0)).replace(/[٠-٩]/gu, digit => String(digit.charCodeAt(0) - 0x660))
  .replace(/(\d)[ ,٬\u00a0\u202f](?=\d{3}(?!\d))/gu, "$1")

// Folding makes ӯ and у, or ҷ and ч, the same letter, so a question typed on a Russian keyboard
// and the standard spelling meet in the middle.
export const fold = word => {
  const plain = word.normalize("NFD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC")
  return /\p{Script=Cyrillic}/u.test(plain)
    ? [...plain.replaceAll("дж", "ч")].map(letter => cyrillicFold[letter] ?? letter).join("")
    : plain.replaceAll("آ", "ا").replaceAll("‌", "")
}

export const words = value => (normalize(value).replace(/(\p{L})['’ʿʾʻ`](?=\p{L})/gu, "$1")
  .match(/[\p{L}\p{M}\p{N}]+/gu) || []).map(fold)

const endings = {
  latin: ["ings", "ing", "ies", "ed", "es", "s"],
  arabic: ["هایی", "های", "ها", "شان", "ان", "ند", "ی", "ش", "م"],
  cyrillic: ["хояшон", "хоро", "хои", "ашон", "ами", "ями", "ого", "его", "ому", "ему", "ыми", "ими", "анд", "ест", "хо", "ро", "аш",
    "он", "ах", "ях", "ов", "ев", "ои", "еи", "ии", "ыи", "ая", "яя", "ое", "ее", "ые", "ие", "ую", "юю", "ом", "ем", "ам", "ям",
    "а", "я", "о", "е", "ы", "и", "у", "ю"]
}
const shortest = { latin: 3, arabic: 3, cyrillic: 3 }

export function stem(word) {
  const script = /\p{Script=Cyrillic}/u.test(word) ? "cyrillic" : /\p{Script=Arabic}/u.test(word) ? "arabic" : "latin"
  let result = word
  for (let round = 0; round < (script === "latin" ? 1 : 2); round++) {
    const ending = endings[script].find(item => result.endsWith(item) && result.length - item.length >= shortest[script] + (item === "ان" ? 1 : 0))
    if (!ending) break
    result = result.slice(0, -ending.length)
  }
  return result
}

// One question passes the same text through several rules, so the latest results are kept.
export function remembered(compute, size = 60) {
  const results = new Map()
  return text => {
    if (!results.has(text)) {
      if (results.size >= size) results.delete(results.keys().next().value)
      results.set(text, compute(text))
    }
    return results.get(text)
  }
}
