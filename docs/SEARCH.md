# How the search works

The guide returns records from the collection. It never writes new text about literature. This page explains how a question finds its record and when the guide refuses.

## Steps

| Step | What it does | Code |
|---|---|---|
| Normalize | Unifies Unicode forms, Arabic and Persian letters, half-spaces and letter case | `src/words.mjs` |
| Restore Tajik | “рудаки”, “rudaki”, “hofiz”: compares spellings by sound with the names and words of the collection | `src/tajik-input.mjs` |
| Recognize names | People, works, places and words in four languages with common spellings | `data/names.mjs`, `src/catalog.mjs` |
| Link a follow-up | “he”, “ӯ”, “او”, “он”, a missing subject, “in Persian”, “another proverb” | `src/follow-up.mjs` |
| Find the asked fact | Birth, death, author, price, burial place and so on. A record lists the facts that it states in `covers` | `src/facts.mjs` |
| Recognize a verse | A line typed from memory in any of its languages | `src/verses.mjs` |
| Choose records | Rules for named works, words, comparisons, false attributions and lessons | `src/planner.mjs`, `src/rules.mjs` |
| Search by meaning | For questions that name nothing | `src/search.mjs` |

The first step that is sure of its answer decides. The later ones are not used.

## Search by meaning

- **A thesaurus in four languages** (`data/thesaurus.mjs`) maps words to shared ideas: “friend”, «дӯст», «دوست» and «друг» are one idea.
- **Subject headings** (`data/subjects.mjs`) say what a record is about, even if its text uses other words.
- **Word stems** connect the other forms of a word.
- Each match counts more if the idea is rare in the collection and if it appears in a title rather than in a description.

The best record is shown only if a confidence model agrees. The model is a logistic regression with six features and a bias: the score, the share of the question that the record explains, the unexplained remainder, the number of matches, the distance to the second record, and whether the kind of record fits. Its seven numbers were fitted on practice questions and stand in `src/search.mjs`. No neural network or language model was trained or is used.

Some rules refuse regardless of the score: a poet known to be outside the collection, a year or a place that no record mentions, a quoted title that no record contains, and a fact that the named record does not state.

## Evaluation

Version 0.3 was measured on 140 new questions in four languages. A separate AI agent wrote them from the catalog without seeing the program. The search was frozen first, the file was locked by its hash, and each system ran once. A question counts as correct when every required record is returned and no unrelated one, or when nothing is returned for a question that the collection cannot answer.

| System | Correct (95% interval) | Answered (96) | Refused (44) | Precision |
|---|---|---|---|---|
| **Version 0.3** | **118 = 84.3%** (77.4–89.4) | 75 = 78.1% | 43 = 97.7% | 95.1% |
| Rules of version 0.2, same collection | 68 = 48.6% (40.4–56.8) | 29 = 30.2% | 39 = 88.6% | 85.5% |
| Character trigrams | 66 = 47.1% (39.1–55.4) | 49 = 51.0% | 17 = 38.6% | 86.4% |
| BM25 | 66 = 47.1% (39.1–55.4) | 40 = 41.7% | 26 = 59.1% | 81.4% |
| Title match | 49 = 35.0% (27.6–43.2) | 17 = 17.7% | 32 = 72.7% | 100% |

Tajik questions: 38 of 43. Tajik and Persian typed without the right keyboard: 17 of 18. On the 644 practice questions the score is 94.7%, so familiar wording is still easier.

The labels come from one AI agent, which marked 19 of them as uncertain; without those the result is 103 of 121 (85.1%). No native speaker has checked the questions. Any later version of the search needs a new sealed test. All questions and results are in the [evaluation folder](../evaluation/README.md).

## Known limits

- The collection is small. Most questions about Tajik literature are outside it, and the right result is a refusal.
- The thesaurus is written by hand. An unusual synonym can lead to a refusal although a record exists.
- Questions that need a list of several records often return only some of them.
- The guide does not reason. It cannot compare styles or explain a poem beyond what the record says.
- The Tajik, Persian and Russian texts were written with AI assistance and await review by a native-speaking specialist.
