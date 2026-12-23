# Zarbulmasal Open

Ask about Tajik and Persian literature in Tajik, Persian, Russian or English. The site answers from a small, cited collection: 50 records about poets, poems, proverbs, words, history and books, linked to 67 sources. If the collection has no answer, it says so and shows the closest records.

[Open the site](https://zarbulmasal-open.zarbulmasal-open.workers.dev/). No account, key or payment is needed.

- **You don’t need a Tajik keyboard.** “Рудаки ки буд?” and “Rudaki ki bud?” work like «Рӯдакӣ кӣ буд?».
- **It answers follow-ups.** After “Who was Rumi?” you can ask “Where did he die?” or “Translate it into Tajik”.
- **It corrects a wrong attribution.** “Did Rudaki write Bani Adam?” gets “by Saadi, not by Rudaki”, with the source.
- **One verse, two alphabets.** Select a word in Tajik Cyrillic and see the same word in Persian script.
- **Questions stay on the device.** The guide runs in the browser and also works offline after the first visit.
- **Other agents can use it.** The same guide is published as an importable agent network with read-only MCP tools.

No language model is called. The answers are the records themselves, so the site cannot invent a poem or a source. The records can still contain mistakes: translations and word meanings were written with AI assistance and await review by a native-speaking specialist.

## Run it

Node.js 22 or newer. The site has no production dependencies. The build uses esbuild.

```sh
npm ci
npm start
```

Open http://127.0.0.1:4177.

## How an answer is found

1. The question is normalized. Tajik typed without special letters or in Latin letters is restored.
2. Names of people and works are recognized in four languages, and a follow-up is linked to the last answer.
3. Rules decide what is asked for: a fact, a word, a kind of record, a comparison or a remembered verse.
4. If nothing is named, a search by meaning ranks the records. A small logistic regression model decides whether the best match is good enough to show.
5. If the requested fact is not in the records, the answer is a refusal, not a guess.

[How the search works](docs/SEARCH.md) describes each step, the evaluation and the known limits.

## Evaluation

A separate AI agent wrote 200 test questions without seeing the program. They were locked before the run, and each system ran once on the same 50 records.

| System | Correct (95% interval) | Correct refusals |
|---|---|---|
| **Version 0.4** | **82.5%** (76.6–87.1) | 53 of 63 |
| Rules of version 0.3 | 82.0% (76.1–86.7) | 53 of 63 |
| Character trigrams | 58.0% (51.1–64.6) | 29 of 63 |
| BM25 | 55.5% (48.6–62.2) | 39 of 63 |
| Title match | 46.5% (39.7–53.4) | 46 of 63 |
| Rules of version 0.2 | 44.5% (37.8–51.4) | 60 of 63 |

Version 0.4 is one question ahead of the rules of version 0.3, which is no measurable difference. It adds eight records, corrected texts and list questions, but it does not choose records better.

No native speaker has checked the questions yet, and the collection is small. The [evaluation folder](evaluation/README.md) holds all questions, results, limits and the commands to repeat the test.

## Architecture

```mermaid
flowchart LR
  A[Reading room in the browser] --> D[Cultural guide]
  P[Another website's agent] -->|imports the network| D
  D --> E[Six specialists: poets, poems, proverbs, history, glossary, books]
  E --> F[Read-only catalog tools]
  F --> G[50 records with sources]
  D --> I[Cited answer or a refusal]
```

On the site, the guide, the specialists and the tools all run inside the page. For an agent on another website, the tools run on the server through MCP.

| Address | Content |
|---|---|
| `/zarbulmasal` | Import URL of the agent network |
| `/agent-manifest.json`, `/links.json` | Discovery |
| `/zarbulmasal.network.json` | The portable agent network |
| `/mcp`, `/{kind}/mcp` | Read-only tools, all together or for one kind of record |
| `/catalog.json` | All records and sources |
| `/runtime/index.js` | Browser runtime for other hosts |

The network asks for no private context and offers no action that writes data. The calling website chooses its own model and keeps its own key.

## Test it

```sh
npm test              # search, answers, follow-ups, server, records
npm run audit:corpus  # every record has sources, rights and four languages
npm run test:browser  # the site in Chrome: questions, history, languages, phone, keyboard, accessibility, offline
```

The browser tests use Google Chrome. Set `BROWSER_EXECUTABLE` to use another Chromium browser, and `APP_ORIGIN` to test a deployed site:

```sh
APP_ORIGIN=https://zarbulmasal-open.zarbulmasal-open.workers.dev npm run test:browser
```

A second suite starts a separate classroom website and lets its agent discover, approve and call the network. `npm run test:peer` uses the modified runtime in this repository. To use the original one, download the [upstream release](https://codeload.github.com/cognizant-ai-labs/agentic-web/tar.gz/e4a8727d5c6807233b8976f28494bbdac7bc1c6e) and pass its folder:

```sh
OFFICIAL_RUNTIME=/absolute/path/to/skills/agentify-website/runtime npm run test:peer
```

`npm run demo:peer` opens the same classroom for a manual demonstration.

## Publish it

**Cloudflare Workers.** `npx wrangler@4 deploy` builds `dist/` and publishes it with the Worker in `src/worker.mjs`. To go back, run `npx wrangler@4 rollback`.

**Node.js server.** Set `NODE_ENV=production`, `PUBLIC_ORIGIN=https://your-host.example` and `PORT` behind an HTTPS proxy. `/health` reports whether the server is ready.

For local development only, `LLM_BASE_URL`, `LLM_MODEL` and `LLM_API_KEY` can send the server's inference address to another model. Production refuses these settings. This path was not tested with a real provider.

## Add a record

1. Add it to `data/classics.mjs`, `data/heritage.mjs` or `data/corpus.mjs` with a title and description in four languages, at least one source and a rights category.
2. List in `covers` the facts that the text really states. The guide refuses questions about facts that are not listed.
3. Add names and spellings to `data/names.mjs` and themes to `data/subjects.mjs`.
4. Run `node scripts/corpus-manifest.mjs`, then the tests.

Do not add full books, modern translations by other people, private material or keys.

## Licences

The code is under [MIT](LICENSE). The agent runtime in `app/runtime` comes from Cognizant AI Lab and is under [Apache-2.0](app/runtime/LICENSE.txt), with changes marked in the files. The fonts are under the [SIL Open Font License](app/fonts/LICENSE.txt). Records, translations and pictures have their own terms: see [credits](docs/attribution.md).

This project is separate from the author's Flutter app and contains none of its code or data.
