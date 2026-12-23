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
| Make a list | “Which poets were born in Shiraz?”, “poets of the 14th century”, “who came first”: compares places and years of the people in the collection | `src/lists.mjs`, `data/lives.mjs` |
| Search by meaning | For questions that name nothing | `src/search.mjs` |

The first step that is sure of its answer decides. The later ones are not used.

## Search by meaning

- **A thesaurus in four languages** (`data/thesaurus.mjs`) maps words to 165 shared ideas: “friend”, «дӯст», «دوست» and «друг» are one idea.
- **Subject headings** (`data/subjects.mjs`) say what a record is about, even if its text uses other words.
- **Word stems** connect the other forms of a word.
- **Words without a topic** (`data/empty-words.mjs`), such as “please”, «лутфан» or «пожалуйста», are left out of the comparison.
- Each match counts more if the idea is rare in the collection and if it appears in a title rather than in a description.

The best record is shown only if a confidence model agrees. The model is a logistic regression with six features and a bias: the score, the share of the question that the record explains, the unexplained remainder, the number of matches, whether the kind of record fits, and a second opinion. The second opinion compares the spelling of the question with each record by groups of three letters (`src/trigrams.mjs`). It never chooses a record alone. The seven numbers were fitted on practice questions and stand in `src/search.mjs`. `evaluation/src/fit-confidence.mjs` repeats the fit. No neural network or language model was trained or is used.

Some rules refuse regardless of the score: a poet known to be outside the collection, a year or a place that no record mentions, a quoted title that no record contains, and a fact that the named record does not state.

## Evaluation

Version 0.4 was measured on 200 new questions in four languages. A separate AI agent wrote them from the catalog without seeing the program. The search was frozen first, the file was locked by its hash, and each system ran once on the same 50 records. A question counts as correct when every required record is returned and no unrelated one, or when nothing is returned for a question that the collection cannot answer.

| System | Correct (95% interval) | Answered (137) | Refused (63) | Precision |
|---|---|---|---|---|
| **Version 0.4** | **165 = 82.5%** (76.6–87.1) | 112 = 81.8% | 53 = 84.1% | 98.1% |
| Rules of version 0.3 | 164 = 82.0% (76.1–86.7) | 111 = 81.0% | 53 = 84.1% | 97.5% |
| Character trigrams | 116 = 58.0% (51.1–64.6) | 87 = 63.5% | 29 = 46.0% | 91.7% |
| BM25 | 111 = 55.5% (48.6–62.2) | 72 = 52.6% | 39 = 61.9% | 82.7% |
| Title match | 93 = 46.5% (39.7–53.4) | 47 = 34.3% | 46 = 73.0% | 100% |
| Rules of version 0.2 | 89 = 44.5% (37.8–51.4) | 29 = 21.2% | 60 = 95.2% | 83.9% |

**The search changes of version 0.4 brought no measurable gain.** It handled three questions that the rules of version 0.3 missed and missed two that they handled (exact McNemar test, p = 1.0). On the 1,239 practice questions version 0.4 scores 95.2%. That figure only shows that it was tuned on them.

Tajik questions: 54 of 60. Tajik and Persian typed without the right keyboard: 21 of 24.

The weakest point is a question about a known subject whose answer no record holds, such as “How tall is Ismoil Somoni’s mausoleum in Bukhara?”. Version 0.4 refused 17 of 24 of these and showed a record for the other seven.

The labels come from one AI agent, which marked 22 of them as uncertain; without those the result is 146 of 178 (82.0%). No native speaker has checked the questions. Any later version of the search needs a new sealed test. All questions and results are in the [evaluation folder](../evaluation/README.md).

## Known limits

- The collection is small. Most questions about Tajik literature are outside it, and the right result is a refusal.
- The thesaurus is written by hand. An unusual synonym can lead to a refusal although a record exists.
- Questions that need a list of several records often return only some of them.
- The guide does not reason. It cannot compare styles or explain a poem beyond what the record says.
- The Tajik, Persian and Russian texts were written with AI assistance and await review by a native-speaking specialist.
