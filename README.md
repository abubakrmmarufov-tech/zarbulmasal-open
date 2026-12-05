# Zarbulmasal Open

Read a Tajik or Persian literary text across scripts, trace its sources, and let an independent educational agent assemble a cited lesson. The first collection follows Rudaki’s Muliyan couplet into Tajik proverbs, vocabulary, and Samanid Bukhara. It also includes a reading of Saʿdi and bibliographic leads.

[Open the live reading room](https://zarbulmasal-open.jomistudio.workers.dev/) · [Import URL](https://zarbulmasal-open.jomistudio.workers.dev/zarbulmasal) · [Published manifest](https://zarbulmasal-open.jomistudio.workers.dev/agent-manifest.json). The site needs no login or model key.

## Run locally

Requires Node.js 22 or newer. The server has no production npm dependencies.

```sh
npm start
```

Open [the reading room](http://127.0.0.1:4177) and select **The Rudaki lesson**, then **Ask the guide**. You can also ask an everyday question, such as “Who wrote the Golestan?” Beside the answer heading, select **Ask a follow-up** to continue the current topic. **Start over** clears the reading session. On phones the page scrolls to the answer automatically.

The default service uses a deterministic catalog inference adapter. It matches questions against titles, aliases and content, selects published tools through the OpenAI-compatible streaming interface, and assembles source records without a provider account or model charge. It supports the subjects in the collection. Each displayed record is resolved again against the published catalog before rendering.

| Surface | Local address |
|---|---|
| Importable network | [http://127.0.0.1:4177/zarbulmasal](http://127.0.0.1:4177/zarbulmasal) |
| Discovery | [agent-manifest.json](http://127.0.0.1:4177/agent-manifest.json), [links.json](http://127.0.0.1:4177/links.json) |
| Portable agent graph | [zarbulmasal.network.json](http://127.0.0.1:4177/zarbulmasal.network.json) |
| Browser execution | [runtime/index.js](http://127.0.0.1:4177/runtime/index.js) |
| Direct retrieval API | `POST /mcp` for all six tools, or `POST /{domain}/mcp` for a single domain |
| Source catalog | [catalog.json](http://127.0.0.1:4177/catalog.json) |

## Architecture

```mermaid
flowchart LR
  A[Zarbulmasal reading room] --> B[Browser runtime]
  P[Independent classroom agent] --> C[Portable network]
  C --> B
  B --> D[Cultural guide]
  D --> E[Poetry, poets, proverbs, history, glossary and books specialists]
  E --> F[Read-only MCP with scoped endpoints]
  F --> G[Allowlisted corpus and source catalog]
  B --> H[Caller-selected inference router]
  F --> D
  D --> I[Cited records and visible activity]
```

The import URL’s last segment is the network name. A caller derives the publisher’s manifest URL, finds the exact network entry, and fetches its resolved JSON over CORS. The agents run in the caller’s browser. The Zarbulmasal server serves the source records via MCP. A caller may use its own compatible model and credential. The peer manifest cannot choose the caller’s inference router. The network declares no private-context allow rules.

## Reproduce interoperability

```sh
npm ci
npm test
npm run audit:corpus
```

Download the [contest-start release archive](https://codeload.github.com/cognizant-ai-labs/agentic-web/tar.gz/e4a8727d5c6807233b8976f28494bbdac7bc1c6e) into its own folder. Pass the absolute path to `skills/agentify-website/runtime` within that checkout to the browser suite.

```sh
OFFICIAL_RUNTIME=/absolute/path/to/official/skills/agentify-website/runtime npm run test:browser
```

This suite starts a separate classroom site on another origin and loads the official runtime directly from that checkout. The classroom caller uses a separate tool-capable, deterministic fixture router and a synthetic test key. Its evidence includes exact discovery, consent, actual agent and MCP requests, four returned domains, and network inspection for keys and private context. It also checks everyday questions, follow-ups, topic reset, the phone result jump, RTL, keyboard operation and accessibility. On macOS the suite defaults to Chrome in Applications. Use `BROWSER_EXECUTABLE` to override the browser path. Screenshots and a JSON record of the observed results go to `.local/screenshots/` by default. The baseline Rudaki lesson returns seven records through four specialist MCP tools. The suite also checks that blocked and malformed partner responses fail closed.

To repeat the same browser journeys against the public Worker from a clean checkout:

```sh
APP_ORIGIN=https://zarbulmasal-open.jomistudio.workers.dev \
OFFICIAL_RUNTIME=/absolute/path/to/official/skills/agentify-website/runtime npm run test:browser
```

For a manual demo, run `OFFICIAL_RUNTIME=/absolute/path/to/official/skills/agentify-website/runtime npm run demo:peer`. Open the printed classroom URL, select **Run the lesson**, review the destination and question, then choose **Allow once**. The fixture prints the cited lesson returned by the network.

To check what a current partner sees, run the [upstream partner checker](https://github.com/cognizant-ai-labs/agentic-web/blob/973af218c654c3da30b013b7361a5f002bad2f94/skills/agentify-website/scripts/check_partner.mjs) from its checkout against the import URL. The upstream runtime bundled in this project comes from `ffae6f28aeb936b8ed05708c0b88a411736d1f34` with documented defensive changes. See [the verification matrix](docs/requirements.md).

## Host after release approval

Use a Node.js service with an HTTPS reverse proxy, a stable canonical URL and free browser access throughout judging. Set `NODE_ENV=production`, `PUBLIC_ORIGIN=https://your-host.example`, and the platform’s `PORT`. Set `HOST=0.0.0.0` if the platform requires it. The canonical origin determines the MCP and inference URLs in discovery responses. Provide HTTPS at the ingress and preserve CORS, streaming and the response headers. Use `/health` as the readiness URL. Deploy only on an approved account and origin.

For Cloudflare Workers, the pinned development and deployment commands are:

```sh
npx --yes wrangler@4.171.0 dev --ip 127.0.0.1 --port 4188
npx --yes wrangler@4.171.0 deploy
```

Wrangler serves the public browser assets from `app/`. The Worker forwards discovery, catalog, MCP and inference requests to the same handler as the Node local server. The HTTPS deployment origin is used for its discovery URLs. The configuration uses no premium binding, custom domain, or model provider.

The default catalog adapter requires no model budget. For direct loopback development only, an operator may set `LLM_BASE_URL`, `LLM_MODEL` and, if needed, `LLM_API_KEY` for an authorized tool-capable router. Production rejects configured provider settings. Leave these variables unset on the public service. The independent caller fixture verifies HTTP and tool flow. No external provider was evaluated for the public release.

Before publishing an approved update, test the release inventory, run a Wrangler dry run, and identify the current rollback target with `wrangler deployments list`. Deploy from a clean checkout of the approved public revision. Verify `/health`, the browser journeys above and the public partner checker. If a regression blocks the site, run `wrangler rollback <previous-version-id>` in the Worker project and repeat the public checks. Keep the Worker URL serving HTTPS with no login or inference account through the official judging period.


## Contribute

Add or revise independently cleared records in `data/corpus.mjs`, cite the evidence and assign a rights category. Run `node scripts/corpus-manifest.mjs`, then the corpus, unit and browser checks. Keep source evidence specific enough for a reader to verify the relevant claims. Cite a text edition for a poem and distinguish the historical narrative from editorial interpretation. Never add private app assets, full books, credentials, modern third-party translations, or private extraction inputs.

Project code is prepared under [MIT](LICENSE), the bundled runtime under [Apache-2.0](app/runtime/LICENSE.txt), and the corpus and visual assets have [separate attribution and terms](docs/attribution.md). The original Flutter product is a separate project and supplied no code or dataset to this release candidate.
