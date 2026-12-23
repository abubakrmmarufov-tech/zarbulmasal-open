import assert from "node:assert/strict"
import { readFile, writeFile } from "node:fs/promises"
import { kinds, languages, records, sources } from "../data/corpus.mjs"

export function validateCorpus() {
  const ids = new Set()
  const rights = new Set(["new-editorial", "bibliographic-facts", "public-domain-original", "traditional-short-expression"])
  const allowedHosts = new Set(["www.iranicaonline.org", "ganjoor.net", "www.msu.tj", "persianlanguageonline.com",
    "izar.tj", "omuzgor-gazeta.tj", "vajehyab.com", "www.loc.gov", "whc.unesco.org", "ci.nii.ac.jp", "asia-archive.si.edu",
    "shahnameh.fitzmuseum.cam.ac.uk", "collections.agakhanmuseum.org", "mathshistory.st-andrews.ac.uk", "dpul.princeton.edu", "iis.ac.uk",
    "www.dar-al-masnavi.org", "www.ebsco.com", "khovar.tj", "www.mvd.tj", "expo.uoregon.edu", "donish.org", "kumitaizabon.tj",
    "www.omniglot.com", "ucentralasia.org", "ovozitojik.uz", "www.ktb.gov.tr", "www.golha.co.uk", "academics.hamilton.edu",
    "nbt.tj", "ich.unesco.org"])
  const counts = Object.fromEntries(kinds.map(kind => [kind, 0]))
  for (const source of Object.values(sources)) {
    const url = new URL(source.url)
    assert.equal(url.protocol, "https:")
    assert(!url.username && !url.password, "Source links must not contain credentials.")
    assert(allowedHosts.has(url.hostname), `Source is outside the release allowlist: ${url.hostname}`)
    assert(source.label.trim())
  }
  for (const record of records) {
    assert.match(record.id, /^[a-z0-9-]+$/)
    assert(!ids.has(record.id), `Duplicate ID ${record.id}`)
    ids.add(record.id)
    assert(kinds.includes(record.kind) && rights.has(record.rights))
    counts[record.kind]++
    assert(record.refs.length && new Set(record.refs).size === record.refs.length &&
      record.refs.every(ref => Object.hasOwn(sources, ref)), `Missing or duplicate citation: ${record.id}`)
    for (const key of languages) {
      assert(record.title[key]?.trim() && record.description[key]?.trim(), `Incomplete ${key} reading for ${record.id}`)
    }
    for (const value of [...Object.values(record.title), ...Object.values(record.description), ...Object.values(record.excerpt || {})]) {
      assert.equal(value.normalize("NFC"), value, `Non-NFC text in ${record.id}`)
    }
    if (record.rights === "public-domain-original") {
      assert(record.excerpt.fa && record.excerpt.en && record.excerpt.tg && record.excerpt.ru)
    }
    if (record.rights === "traditional-short-expression") {
      assert.deepEqual(Object.keys(record.excerpt), ["tg"], "Only the attested Tajik wording is reproduced as an excerpt.")
    }
    if (record.kind === "books") assert(!record.excerpt, "Books are metadata-only.")
  }
  for (const record of records) {
    for (const related of record.related || []) assert(ids.has(related), `Broken relation: ${related}`)
  }
  return {
    version: 2, policy: "Independent source allowlist. No private application data is copied.",
    release: {
      factualMetadata: "No copyright is claimed in underlying facts or bibliographic metadata.",
      projectEditorialText: "CC BY 4.0, where the project can grant rights; excludes cited source content.",
      editorialLicenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      attribution: "Zarbulmasal Open and the sources identified in each record",
      languageNote: "Project editorial copy and translations were AI-assisted and source-checked."
    },
    counts, sources,
    records: records.map(({ id, kind, rights, refs, excerpt }) => ({
      id, kind, rights, refs, languages, excerptLanguages: languages.filter(lang => excerpt?.[lang]),
      excerptUse: Object.fromEntries(languages.filter(lang => excerpt?.[lang]).map(lang => [lang,
        rights === "traditional-short-expression" ? "attested traditional wording" :
          lang === "fa" ? "classical public-domain text" :
            lang === "tg" ? "Tajik Cyrillic rendering of the classical text" : "CC BY 4.0 project reading translation where rights subsist"
      ]))
    })),
    excluded: ["Private app database and assets", "Modern translations and annotations", "Book full texts",
      "Textbook scans", "Portraits, covers and audio from the private app"]
  }
}

if (process.argv[1]?.endsWith("/corpus-manifest.mjs")) {
  const file = new URL("../data/release-manifest.json", import.meta.url)
  const current = JSON.stringify(validateCorpus(), null, 2) + "\n"
  if (process.argv.includes("--check")) assert.equal(await readFile(file, "utf8"), current, "Run node scripts/corpus-manifest.mjs")
  else await writeFile(file, current)
  console.log(`Corpus manifest verified for ${records.length} records.`)
}
