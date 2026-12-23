# Query-set guidelines (blind author)

You are writing a test set of user questions for a small, source-cited catalog of Tajik and Persian
literature. The only material you may look at is `catalog.json` in this folder. Do NOT look for, open or
infer the retrieval code, tests, README, website or any earlier question list. Do not search other folders.

The catalog has 16 records (id, kind, title/description in en, tg = Tajik Cyrillic, fa = Persian, ru, some with
an excerpt). A system receives one free-text question and returns zero or more record IDs. If the catalog has no
evidence for the question it should return nothing (abstain).

Write exactly 120 questions as JSON Lines in `blind-test.jsonl`, one object per line:

{"id":"T001","category":"A","lang":"tg","script":"cyrl","query":"...","required":["id"],"acceptable":["id"],"note":"short reason"}

- `required`: records that must be returned for the answer to count as found. Use the smallest honest set.
- `acceptable`: extra records a reasonable librarian would not object to. Everything else counts as wrong.
- For questions that must be refused, both lists are empty.
- `lang` is the language of the question (en, tg, fa, ru). `script` is latn, cyrl, arab or mixed.
- `note` in English, under 15 words.

Categories and counts:

A. 32 answerable questions in standard spelling: 8 each in en, tg, fa, ru. Spread them over all 16 records and all
   six kinds. Vary the wording like real students, teachers and readers: direct, indirect, by theme, by quoted line,
   by title. Do not simply copy titles into a template.
B. 32 answerable questions with script or spelling variation:
   - B1 (10): Tajik typed on a Russian keyboard, without the letters ӯ ӣ ҷ ҳ ғ қ (people substitute у и ч/дж х г к).
   - B2 (8): Tajik or Persian words typed in Latin letters the way people really chat (several schemes).
   - B3 (6): Persian text with Arabic code points (ي ك), missing half-spaces, or common spelling variants.
   - B4 (8): mixed script: the question is in one language and the name or word is in another script.
   Put the sub-label in `category` as "B1", "B2", "B3", "B4".
C. 28 out-of-catalog questions, 7 per language: other poets and works (for example Hafez, Khayyam, Ayni, Jomi, Lohuti,
   Tursunzoda), other history, other proverbs or words, and a few unrelated topics (weather, sport, homework).
   They must be plausible things to ask a Tajik literature site. Both lists empty.
D. 16 near-miss questions, 4 per language: the subject IS in the catalog but the requested fact is NOT in any record
   (for example an exact birth day, a wife's name, a number of verses, a film adaptation, a poem on a topic that is not
   there). Check the record text first. Both lists empty.
E. 12 composite questions, 3 per language: need two or more records (poet plus poem, poem plus vocabulary, history plus
   poet, a false attribution that the records can correct). List every needed record in `required`.

Write natural, correct Tajik, Persian and Russian. Do not make questions easier or harder on purpose. When finished,
validate that every line parses, ids are unique (T001 to T120), all record IDs exist and counts match. Do not run any
retrieval system.
