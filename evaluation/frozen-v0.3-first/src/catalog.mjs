import { kinds, languages, records, sources } from "../data/corpus.mjs"
import { chooseLanguage as detectLanguage } from "./language.mjs"
import { plan } from "./planner.mjs"

export { plan }
export const networkName = "zarbulmasal"
export const defaultModel = "zarbul-catalog-v1"
export const guidePrompt = "Teach me about Rudaki, explain a poem, find a related Tajik proverb, and translate the difficult words."

export const label = {
  poets: "Poets", poems: "Poetry", proverbs: "Proverbs", history: "History",
  glossary: "Glossary", books: "Books"
}

const catalog = new Map(records.map(record => [record.id, record]))

export const chooseLanguage = (query, requested) => languages.includes(requested) ? requested : detectLanguage(query)

// Specialist requests use the existing public query string. A selection is
// bounded to catalog IDs and the specialist can only return its own domain.
export function parseRequest(request) {
  const lang = /^\[lang=(en|tg|fa|ru)\]\s*/u.exec(request)
  const raw = request.slice(lang?.[0].length || 0)
  const selection = /^\[records=([a-z0-9,-]{1,360})\]\s*/u.exec(raw)
  const query = raw.slice(selection?.[0].length || 0).trim()
  return { query, lang: lang?.[1], selection: selection?.[1].split(",") }
}

export function citedRecord(record, language) {
  return {
    id: record.id, kind: record.kind, title: record.title[language], description: record.description[language],
    excerpt: record.excerpt || {}, related: record.related || [], rights: record.rights,
    citations: record.refs.map(ref => ({ id: ref, ...sources[ref] }))
  }
}

export function lookup(kind, { query, lang }) {
  if (typeof query !== "string" || !query.trim() || query.length > 1200 ||
      (lang !== undefined && !languages.includes(lang))) throw new Error("Provide a query of 1–1200 characters and an optional valid language.")
  const request = parseRequest(query)
  const language = chooseLanguage(request.query, lang || request.lang)
  const matches = request.selection
    ? [...new Set(request.selection)].map(id => catalog.get(id)).filter(record => record?.kind === kind)
    : plan(request.query, { only: kind }).matches
  return {
    kind, language,
    records: matches.map(record => citedRecord(record, language))
  }
}
