export const parse = text => text.split("\n").filter(Boolean).map(line => JSON.parse(line))
export const isAnswerable = item => item.required.length > 0

// found: every required record is returned. clean: nothing outside required or acceptable is returned.
export function judge(item, returned) {
  const allowed = new Set([...item.required, ...item.acceptable])
  const wrong = returned.filter(id => !allowed.has(id))
  if (!isAnswerable(item)) return { found: null, clean: null, success: returned.length === 0, wrong }
  const found = item.required.every(id => returned.includes(id))
  return { found, clean: wrong.length === 0, success: found && wrong.length === 0, wrong }
}

// Wilson 95% score interval, suitable for small samples.
export function wilson(hits, n, z = 1.96) {
  if (!n) return [0, 0]
  const p = hits / n
  const d = 1 + z * z / n
  const mid = p + z * z / (2 * n)
  const spread = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
  return [(mid - spread) / d, (mid + spread) / d]
}

export function summarize(items, outputs) {
  const rows = items.map((item, i) => ({ item, returned: outputs[i], ...judge(item, outputs[i]) }))
  const rate = (list, key) => {
    const hits = list.filter(row => row[key]).length
    return { hits, n: list.length, rate: list.length ? hits / list.length : null, ci: wilson(hits, list.length) }
  }
  const answerable = rows.filter(row => isAnswerable(row.item))
  const refuse = rows.filter(row => !isAnswerable(row.item))
  const shown = answerable.flatMap(row => row.returned)
  const wrongShown = answerable.reduce((sum, row) => sum + row.wrong.length, 0)
  const group = key => Object.fromEntries([...new Set(rows.map(row => row.item[key]))].sort()
    .map(value => [value, rate(rows.filter(row => row.item[key] === value), "success")]))
  const found = rate(answerable, "found")
  const abstained = rate(refuse, "success")
  return {
    success: rate(rows, "success"), found, cleanAndFound: rate(answerable, "success"), abstained,
    abstainedOutOfCatalog: rate(refuse.filter(row => row.item.category === "C"), "success"),
    abstainedNearMiss: rate(refuse.filter(row => row.item.category === "D"), "success"),
    recordPrecision: shown.length ? (shown.length - wrongShown) / shown.length : null,
    balanced: (found.rate + abstained.rate) / 2,
    byCategory: group("category"), byLanguage: group("lang"), rows
  }
}
