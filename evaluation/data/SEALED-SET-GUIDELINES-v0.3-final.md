# Second sealed test, version 0.3 final: rules for the author

You are writing a test set of user questions for a small, source-cited catalog of Tajik and Persian literature.
The only material you may look at is `catalog.json` in this folder. Do NOT look for, open or infer the retrieval
code, its tests, a README, a website, or any earlier question list. Do not search other folders.

The catalog has 42 records: id, kind, title and description in en, tg (Tajik Cyrillic), fa (Persian) and ru, some
with an excerpt. A system receives one free-text question and returns zero or more record IDs. If the catalog has no
evidence for the question, it should return nothing.

Write exactly 140 questions as JSON Lines in `sealed-v0.3-final.jsonl`, one object per line:

{"id":"V001","category":"A","lang":"tg","script":"cyrl","query":"...","required":["id"],"acceptable":["id"],"note":"short reason"}

- `required`: records that must be returned for the answer to count as found. Use the smallest honest set.
- `acceptable`: extra records a reasonable librarian would not object to. Everything else counts as wrong.
- For questions that must be refused, both lists are empty.
- `lang` is the language of the question (en, tg, fa, ru). `script` is latn, cyrl, arab or mixed.
- `note` in English, under 15 words.

Categories and counts:

A. 36 answerable questions in standard spelling: 9 each in en, tg, fa, ru. Spread them over as many of the 42 records
   as you can and over all six kinds. Vary the wording like real students, teachers and readers: direct, indirect, by
   theme, by a line remembered from a poem, by title, by a fact. Do not copy titles into a template.
B. 28 answerable questions with script or spelling variation:
   - B1 (10): Tajik typed on a Russian keyboard, without the letters ӯ ӣ ҷ ҳ ғ қ.
   - B2 (8): Tajik or Persian words typed in Latin letters the way people really chat (several schemes).
   - B3 (4): Persian text with Arabic code points (ي ك), missing half-spaces, or common spelling variants.
   - B4 (6): mixed script: the question is in one language and the name or word is in another script.
C. 24 out-of-catalog questions, 6 per language: other poets, works, history, proverbs or words that this catalog does
   not hold, and a few unrelated topics. Plausible things to ask a Tajik literature site. Both lists empty.
D. 16 near-miss questions, 4 per language: the subject IS in the catalog but the requested fact is NOT in any record.
   Check the record text first. Both lists empty.
E. 16 composite questions, 4 per language: they need two or more records, or contain a false attribution that the
   records can correct. List every needed record in `required`.
   Put the sub-label of B in `category` itself: "B1", "B2", "B3" or "B4".
F. 20 two-step conversations, 5 per language. Add a field `first` with the opening question, which names its subject
   clearly. `query` is what the same person types next, in the way people really continue: with a pronoun, with a
   missing subject, by asking for another language, for the author, for a date, for a poem by that person, and so on.
   About 16 are answerable from the records; 4 ask for a fact that no record holds (both lists empty). `required` and
   `acceptable` describe the answer to `query` only.

Write natural, correct Tajik, Persian and Russian. Do not make questions easier or harder on purpose. When finished,
validate with a small script that every line parses, ids are unique (V001 to V140), all record IDs exist and counts
match. Do not run any retrieval system.
