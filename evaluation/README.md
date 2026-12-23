# Evaluation of Zarbulmasal Open

This folder measures how often the guide picks the right records, and how often it refuses when it should.
It was made on 23 December 2026 with Claude Code (Claude Opus 5.6).

## Result of version 0.3 (sealed test, 140 questions, run once)

| System | Handled correctly | 95% interval | Answered (96) | Refused (44) | Precision | Balanced |
|---|---|---|---|---|---|---|
| **Zarbulmasal Open 0.3** | **118 = 84.3%** | 77.4–89.4 | 75 = 78.1% | 43 = 97.7% | 95.1% | 88.4 |
| Rules of version 0.2, same collection | 68 = 48.6% | 40.4–56.8 | 29 = 30.2% | 39 = 88.6% | 85.5% | 61.5 |
| Character trigrams | 66 = 47.1% | 39.1–55.4 | 49 = 51.0% | 17 = 38.6% | 86.4% | 44.8 |
| BM25 | 66 = 47.1% | 39.1–55.4 | 40 = 41.7% | 26 = 59.1% | 81.4% | 50.4 |
| Title match | 49 = 35.0% | 27.6–43.2 | 17 = 17.7% | 32 = 72.7% | 100% | 45.2 |

- Against the rules of version 0.2: 52 gained, 2 lost. Against BM25: 60 gained, 8 lost. Against character trigrams: 61 gained, 9 lost. Exact McNemar test, each p < 0.001, not corrected for several comparisons.
- Tajik questions: 38 of 43. Tajik and Persian typed without the right keyboard (B1 and B2): 17 of 18.
- The 22 failures: 13 unnecessary refusals, 8 wrong or incomplete selections, 1 answer that should have been a refusal (V104).

| Group | Questions | 0.3 | 0.2 rules | Trigrams | BM25 | Title |
|---|---|---|---|---|---|---|
| **A** standard spelling | 36 | 27 | 9 | 31 | 26 | 4 |
| **B1** Tajik on a Russian keyboard | 10 | 10 | 3 | 9 | 5 | 1 |
| **B2** Latin letters | 8 | 7 | 1 | 2 | 1 | 2 |
| **B3** Persian spelling variants | 4 | 3 | 1 | 0 | 1 | 1 |
| **B4** mixed scripts | 6 | 5 | 5 | 2 | 2 | 3 |
| **C** subject not in the collection | 24 | 24 | 24 | 16 | 19 | 24 |
| **D** subject known, fact missing | 16 | 15 | 12 | 1 | 7 | 6 |
| **E** two or more records needed | 16 | 12 | 5 | 0 | 0 | 3 |
| **F** second step of a conversation | 20 | 15 | 8 | 5 | 5 | 5 |

## Three sealed tests

| Test | Questions | Version | Correct | File |
|---|---|---|---|---|
| First, collection of 16 records | 120 | 0.2 (0.1.0: 54.2%) | 61.7% | `data/blind-test.jsonl` |
| Second, collection of 42 records | 160 | first build of 0.3 | 86.9% | `data/sealed-v0.3.jsonl` |
| **Third, collection of 42 records** | 140 | **final 0.3** | **84.3%** | `data/sealed-v0.3-final.jsonl` |

The errors of each test were read and used to improve the program. A test can therefore measure only one version, and the next version needs new questions. The three tests have different questions and are not directly comparable.

A separate AI agent wrote each test. It saw the catalog and never the program. Each file was locked by its SHA-256 hash before any system ran on it. `data/FROZEN.txt` holds the hashes, the times and the rules that were fixed before the last run. The instructions that the writing agents received are in `data/`.

Practice questions are kept apart: the four `data/dev-v0.3-*.jsonl` files hold 644 questions. They served to improve the program, to fit the confidence model and to tune the baselines. Version 0.3 scores 94.7% on them (`results/practice-v0.3.txt`).

## How an answer is judged

- **Answerable question:** correct when every required record is returned and no unrelated one.
- **Unanswerable question:** correct when nothing is returned.
- **Precision:** share of the records returned for answerable questions that belong in the answer.
- **Balanced:** mean of two shares, questions with all required records found and correct refusals.
- **Conversation:** the guide remembers its own answer to the first question. A baseline has no memory, so it searches for both questions joined together.
- Intervals are Wilson 95% intervals.

The test judges which records are chosen. It does not judge the quality of the translations or whether a lesson helps a pupil.

Each line of a question file has `id`, `category`, `lang`, `script`, `query`, `required` (records that must be returned), `acceptable` (records that may also be returned) and `note`. Conversations also have `first`.

## Repeat it

You need Node.js 22 or newer and a copy of version 0.3 of the program. Nothing has to be installed. Run these from this folder and replace `<v0.3>` with the path of the copy. In the public repository this folder is called `evaluation`, so `<v0.3>` is `..`.

```bash
npm test
```

```bash
D=data/dev-v0.3; node src/run.mjs --repo "<v0.3>" --name v0.3 --dev $D-everyday.jsonl,$D-new-questions.jsonl,$D-new-questions-2.jsonl,$D-old-questions.jsonl --data data/sealed-v0.3-final.jsonl --out results/my-v0.3.json
```

The result is deterministic. `results/sealed-final-v0.3.json` holds the stored one.

**Rules of version 0.2.** This comparison uses the unchanged `src` folder of version 0.2 with the `data` folder of version 0.3. Put both into one folder and run the same command on it. To make version 0.2, check out commit `9b604dc` of the public repository and apply `zarbulmasal-open-v0.2.patch`.

**Licence.** The code is under MIT and the question sets are under CC BY 4.0, like the rest of the project.

**The website.** `src/site-parity.mjs <address> results/sealed-final-v0.3.json` opens a site in Chrome, asks all 140 questions inside the page and compares the records. On 23 December 2026 the public site with version 0.3 selected the same records for 140 of 140 questions. The median answer time was 3 ms, and the page sent no request while it answered (`results/site-parity-v0.3.txt`).

## Limits

1. One AI agent wrote and labelled each sealed test. No native speaker and no second annotator has checked the questions.
2. The author agent marked 19 of the 140 labels as uncertain (list in `src/compare.mjs`). Without them version 0.3 scores 103 of 121 = 85.1%.
3. The collection has 42 records. The figures say nothing about a large collection.
4. On plain questions in standard spelling (group A), character trigrams do better than version 0.3: 31 against 27 of 36.
5. All three sealed tests have now been seen. Any later version needs a **new** sealed test.
