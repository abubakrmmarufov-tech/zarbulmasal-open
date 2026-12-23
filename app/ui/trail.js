// The questions that led to an answer. A follow-up such as “Who wrote it?” means nothing alone,
// so its address carries the question that named the subject and the latest ones after it.
const longest = 6
const mostLetters = 1000

const short = list => list.length > longest ? [list[0], ...list.slice(1 - longest)] : list
export const extend = (base, text) => short([...base, text])
export const askHash = trail => trail.length ? `#${trail.map(text => `ask=${encodeURIComponent(text)}`).join("&")}` : ""

export function trailIn(hash) {
  if (!hash.startsWith("#ask=")) return []
  try {
    return short(hash.slice(1).split("&").map(part => decodeURIComponent(part.replace(/^ask=/u, "")).trim()
      .slice(0, mostLetters).replace(/[\uD800-\uDBFF]$/u, "")).filter(Boolean)) // a cut must not split an emoji
  } catch { return [] } // a broken link opens the plain page
}
