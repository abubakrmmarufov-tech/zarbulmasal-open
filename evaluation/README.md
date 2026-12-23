# Evaluation of Zarbulmasal Open

This folder measures how often the guide picks the right records, and how often it refuses when it should.
It was made on 23 December 2026 with Claude Code (Claude Opus 5.6).

## Result of version 0.4 (sealed test, 200 questions, run once)

All systems searched the same collection of 50 records.

| System | Handled correctly | 95% interval | Answered (137) | Refused (63) | Precision | Balanced |
|---|---|---|---|---|---|---|
| **Zarbulmasal Open 0.4** | **165 = 82.5%** | 76.6–87.1 | 112 = 81.8% | 53 = 84.1% | 98.1% | 82.9 |
| Rules of version 0.3 | 164 = 82.0% | 76.1–86.7 | 111 = 81.0% | 53 = 84.1% | 97.5% | 82.6 |
| Character trigrams | 116 = 58.0% | 51.1–64.6 | 87 = 63.5% | 29 = 46.0% | 91.7% | 54.8 |
| BM25 | 111 = 55.5% | 48.6–62.2 | 72 = 52.6% | 39 = 61.9% | 82.7% | 57.2 |
| Title match | 93 = 46.5% | 39.7–53.4 | 47 = 34.3% | 46 = 73.0% | 100% | 53.7 |
| Rules of version 0.2 | 89 = 44.5% | 37.8–51.4 | 29 = 21.2% | 60 = 95.2% | 83.9% | 58.2 |

- **Versions 0.4 and 0.3 are level.** Version 0.4 gained 3 questions and lost 2 (p = 1.0). The rule fixed before the run asked for more correct answers than version 0.3, and one more question meets it. This is not evidence of a better search. What version 0.4 adds is eight records, corrected texts and a fix for a slow text pattern.
- Against the rules of version 0.2: 86 gained, 10 lost. Against BM25: 66 gained, 12 lost. Against character trigrams: 63 gained, 14 lost. Exact McNemar test, each p < 0.001, not corrected for several comparisons.
- Tajik questions: 54 of 60. Tajik and Persian typed without the right keyboard (B1 and B2): 21 of 24.
- The 35 failures: 15 unnecessary refusals, 10 wrong or incomplete selections, 10 answers that should have been refusals. They are listed in `results/sealed-v0.4-by-v0.4.txt`.

| Group | Questions | 0.4 | 0.3 rules | 0.2 rules | Trigrams | BM25 | Title |
|---|---|---|---|---|---|---|---|
| **A** standard spelling | 56 | 51 | 51 | 13 | 42 | 38 | 14 |
| **B1** Tajik on a Russian keyboard | 12 | 11 | 11 | 3 | 10 | 6 | 5 |
| **B2** Latin letters | 12 | 10 | 10 | 2 | 5 | 2 | 3 |
| **B3** Persian spelling variants | 6 | 5 | 5 | 3 | 6 | 4 | 1 |
| **B4** mixed scripts | 6 | 6 | 6 | 1 | 4 | 6 | 5 |
| **C** subject not in the collection | 32 | 31 | 31 | 32 | 25 | 27 | 32 |
| **D** subject known, fact missing | 24 | 17 | 16 | 23 | 4 | 12 | 13 |
| **E** two or more records needed | 20 | 12 | 12 | 3 | 2 | 4 | 6 |
| **F** second step of a conversation | 32 | 22 | 22 | 9 | 18 | 12 | 14 |

## Four sealed tests

| Test | Questions | Version | Correct | File |
|---|---|---|---|---|
| First, collection of 16 records | 120 | 0.2 (0.1.0: 54.2%) | 61.7% | `data/blind-test.jsonl` |
| Second, collection of 42 records | 160 | first build of 0.3 | 86.9% | `data/sealed-v0.3.jsonl` |
| Third, collection of 42 records | 140 | final 0.3 | 84.3% | `data/sealed-v0.3-final.jsonl` |
| **Fourth, collection of 50 records** | 200 | **0.4** | **82.5%** | `data/sealed-v0.4.jsonl` |

The errors of each test were read and used to improve the program. A test can therefore measure only one version, and the next version needs new questions. The four tests have different questions and are not directly comparable. In the third test the rules of version 0.2 reached 48.6% and character trigrams and BM25 47.1% each (`results/sealed-final-comparison.txt`).

A separate AI agent wrote each test. It saw the catalog and never the program. Each file was locked by its SHA-256 hash before any system ran on it. `data/FROZEN.txt` holds the hashes, the times and the rules that were fixed before the runs. The instructions that the writing agents received are in `data/`.

Practice questions are kept apart: `data/dev-v0.4.jsonl` holds 1,239 questions, among them nearly all questions of the first three tests. They served to improve the program, to fit the confidence model and to tune the baselines. Version 0.4 scores 95.2% on them (`results/practice-v0.4.txt`), far above its result on new questions.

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

You need Node.js 22 or newer and version 0.4 of the program. Nothing has to be installed. Run these from this folder and replace `<v0.4>` with the path of the program. In the public repository this folder is called `evaluation`, so `<v0.4>` is `..`.

```bash
npm test
```

```bash
node src/run.mjs --repo "<v0.4>" --name v0.4 --dev data/dev-v0.4.jsonl --data data/sealed-v0.4.jsonl --out results/my-v0.4.json --verbose yes
```

The result is deterministic. `results/sealed-v0.4-by-v0.4.json` holds the stored one.

**Rules of versions 0.3 and 0.2.** These comparisons use the unchanged `src` folder of the older version with the `data` folder of version 0.4. Put both into one folder and run the same command on it. Version 0.3 is commit `318649b` of the public repository. To make version 0.2, check out commit `9b604dc` and apply `zarbulmasal-open-v0.2.patch`.

**Confidence model.** `node src/fit-confidence.mjs --repo "<v0.4>"` repeats the fit and prints the numbers that stand in `src/search.mjs`.

**Licence.** The code is under MIT and the question sets are under CC BY 4.0, like the rest of the project.

**The website.** `src/site-parity.mjs <address> results/sealed-v0.4-by-v0.4.json` opens a site in Chrome, asks all test questions inside the page and compares the records with the stored result. On 24 December 2026 the public site with version 0.4 selected the same records for 200 of 200 questions. The median answer time was 2 ms, and the page sent no request while it answered (`results/site-parity-v0.4.txt`).

## Limits

1. One AI agent wrote and labelled each sealed test. No native speaker and no second annotator has checked the questions.
2. The author agent marked 22 of the 200 labels as uncertain, with reasons (`data/sealed-v0.4-uncertain.json`). Without them version 0.4 and the rules of version 0.3 both score 146 of 178 = 82.0%.
3. The collection has 50 records. The figures say nothing about a large collection.
4. Refusing is harder than in the third test. When the subject is known but the fact is missing (group D), version 0.4 showed a record for 7 of 24 questions.
5. Four of the 200 questions happen to be worded exactly like practice questions (Y018, Y072, Y109, Y130). Without them version 0.4 scores 161 of 196 = 82.1% and the rules of version 0.3 score 160 of 196 = 81.6%.
6. All four sealed tests have now been seen. Any later version needs a **new** sealed test.
