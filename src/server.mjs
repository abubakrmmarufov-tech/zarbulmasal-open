import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { kinds, languages, records, sources } from "../data/corpus.mjs"
import { couplets } from "../data/couplets.mjs"
import { defaultModel, networkName } from "./catalog.mjs"
import { lasting, pageHeaders, siteHeaders } from "./headers.mjs"
import { catalogCompletion, completionReply } from "./inference.mjs"
import { runMcp } from "./mcp.mjs"
import { publicFiles } from "./protocol.mjs"
import { version } from "./version.mjs"

const appRoot = fileURLToPath(new URL("../dist", import.meta.url))
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".avif": "image/avif", ".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8"
}

const loopback = new Set(["localhost", "127.0.0.1", "[::1]"])
const loopbackListeners = new Set(["127.0.0.1", "::1"])

function localOrigin({ address, port }) {
  return `http://${address === "::1" ? "[::1]" : "127.0.0.1"}:${port}`
}

function originFromEnv(value) {
  const url = new URL(value)
  if (!(url.protocol === "https:" || (url.protocol === "http:" && loopback.has(url.hostname))) ||
    url.href !== url.origin + "/") throw new Error("PUBLIC_ORIGIN must be a canonical HTTPS origin or loopback HTTP origin.")
  return url.origin
}

function providerFromEnv(env) {
  if (!env.LLM_BASE_URL && !env.LLM_MODEL && !env.LLM_API_KEY) return undefined
  const base = new URL(env.LLM_BASE_URL || "")
  if (!(base.protocol === "https:" || (base.protocol === "http:" && loopback.has(base.hostname))) ||
      base.username || base.password || base.search || base.hash || !env.LLM_MODEL) {
    throw new Error("Configure a trusted LLM_BASE_URL and LLM_MODEL.")
  }
  return { url: base.href.replace(/\/$/, "") + "/chat/completions", model: env.LLM_MODEL, key: env.LLM_API_KEY }
}

const corpus = { version, kinds, languages, sources, records, couplets }
function sendJson(res, code, value, method = "GET") {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" })
  res.end(method === "HEAD" ? undefined : JSON.stringify(value))
}

async function readInput(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) {
    throw Object.assign(new Error("Expected application/json."), { status: 415 })
  }
  const maxBytes = 196608
  if (Number(req.headers["content-length"]) > maxBytes) {
    throw Object.assign(new Error("Request is too large."), { status: 413 })
  }
  const buffer = []
  let total = 0
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    total += part.length
    if (total > maxBytes) {
      req.resume()
      throw Object.assign(new Error("Request is too large."), { status: 413 })
    }
    buffer.push(part)
  }
  try {
    return JSON.parse(Buffer.concat(buffer))
  } catch {
    throw Object.assign(new Error("Malformed JSON."), { status: 400 })
  }
}

function validateInference(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 64 ||
      body.messages.some(item => !item || typeof item !== "object" || !["system", "user", "assistant", "tool"].includes(item.role)) ||
      (body.tools !== undefined && (!Array.isArray(body.tools) || body.tools.length > 20 ||
        body.tools.some(tool => tool?.type !== "function" || typeof tool.function?.name !== "string")))) {
    throw Object.assign(new Error("Invalid chat-completions request."), { status: 400 })
  }
}

function makeLimiter(limit, maxConcurrent, windowMs = 60000) {
  let active = 0
  const clients = new Map()
  return key => {
    const now = Date.now()
    for (const [client, entry] of clients) if (entry.until <= now) clients.delete(client)
    if (active >= maxConcurrent || clients.size >= 2048) return null
    const entry = clients.get(key) || { count: 0, until: now + windowMs }
    if (entry.count >= limit) return null
    entry.count++
    active++
    clients.set(key, entry)
    return () => { active-- }
  }
}

async function sendProvider(req, res, body, provider) {
  const abort = new AbortController()
  const onClose = () => abort.abort()
  res.once("close", onClose)
  try {
    const upstream = await fetch(provider.url, {
      method: "POST", redirect: "error",
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(25000)]),
      headers: {
        "Content-Type": "application/json",
        ...(provider.key ? { Authorization: `Bearer ${provider.key}` } : {})
      },
      body: JSON.stringify({
        model: provider.model, messages: body.messages, tools: body.tools,
        ...(body.tools?.length ? { tool_choice: "auto" } : {}),
        stream: body.stream === true, max_tokens: 3000
      })
    })
    if (!upstream.ok || !upstream.body) {
      return sendJson(res, 502, { error: "Configured inference provider is unavailable." }, req.method)
    }
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json")
    for await (const chunk of upstream.body) res.write(chunk)
    res.end()
  } finally {
    res.off("close", onClose)
  }
}

// The file for a requested path, or nothing when the path is not valid text.
function fileFor(page) {
  try {
    const path = decodeURIComponent(page)
    return path.includes("\0") ? undefined : resolve(appRoot, "." + path)
  } catch { return undefined }
}

export function makeServer({ origin, provider, requestOrigin = () => origin, clientAddress = req => req.socket.remoteAddress } = {}) {
  const inferenceSlot = makeLimiter(provider ? 80 : 180, provider ? 5 : 24)
  const mcpSlot = makeLimiter(240, 32)
  const server = createServer(async (req, res) => {
    for (const [header, value] of Object.entries(siteHeaders)) res.setHeader(header, value)
    res.setHeader("Cache-Control", "no-store")
    let release
    try {
      const base = requestOrigin(req) || localOrigin(server.address())
      const path = new URL(req.url, base).pathname
      const baseUrl = new URL(base)
      const localProvider = provider && loopbackListeners.has(server.address()?.address) &&
        loopback.has(baseUrl.hostname) && req.headers.host === baseUrl.host ? provider : undefined
      const files = publicFiles(base, localProvider)
      const toolScope = kinds.find(kind => path === `/${kind}/mcp`)
      const toolEndpoint = path === "/mcp" || Boolean(toolScope)
      const routerEndpoint = path === "/v1/chat/completions"
      if (files.has(path) || path.startsWith("/runtime/") || toolEndpoint || (!provider && routerEndpoint)) {
        res.setHeader("Access-Control-Allow-Origin", "*")
        res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS")
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, MCP-Protocol-Version, Mcp-Session-Id")
        res.setHeader("Access-Control-Expose-Headers", "X-Nsdeploy-LLM-Route")
      }
      if (req.method === "OPTIONS" && res.hasHeader("Access-Control-Allow-Origin")) {
        res.writeHead(204)
        return res.end()
      }
      if (toolEndpoint || routerEndpoint) {
        if (req.method !== "POST") {
          res.setHeader("Allow", "POST, OPTIONS")
          return sendJson(res, 405, { error: "Use POST." }, req.method)
        }
        if (routerEndpoint && provider && (!localProvider || (req.headers.origin && req.headers.origin !== base))) {
          return sendJson(res, 403, { error: "The configured provider is for direct loopback development only." })
        }
        release = (toolEndpoint ? mcpSlot : inferenceSlot)(clientAddress(req))
        if (!release) {
          res.setHeader("Retry-After", "60")
          return sendJson(res, 429, { error: "Request limit reached." })
        }
        const body = await readInput(req)
        if (toolEndpoint) {
          const result = runMcp(body, toolScope)
          if (result) return sendJson(res, 200, result)
          res.writeHead(202)
          return res.end()
        }
        validateInference(body)
        if (localProvider) return await sendProvider(req, res, body, localProvider)
        try {
          const reply = completionReply(body, catalogCompletion(body))
          res.setHeader("Content-Type", reply.type)
          if (reply.route) res.setHeader("X-Nsdeploy-LLM-Route", reply.route)
          return res.end(reply.text)
        } catch {
          return sendJson(res, 400, { error: "Question must be text of at most 1400 characters." })
        }
      }
      if (!["GET", "HEAD"].includes(req.method)) return sendJson(res, 405, { error: "Use GET or HEAD." }, req.method)
      if (files.has(path)) return sendJson(res, 200, files.get(path), req.method)
      if (path === "/catalog.json") return sendJson(res, 200, corpus, req.method)
      if (path === "/health") return sendJson(res, 200, { network: networkName, version, model: localProvider?.model || defaultModel }, req.method)
      const page = path === "/" || path === `/${networkName}` ? "/index.html" : path
      const filename = fileFor(page)
      if (!filename) return sendJson(res, 404, { error: "Not found." }, req.method)
      const type = types[extname(filename)]
      if (!filename.startsWith(appRoot + sep) || !type) return sendJson(res, 404, { error: "Not found." }, req.method)
      const data = await readFile(filename).catch(error => {
        if (!["ENOENT", "EISDIR"].includes(error.code)) throw error
        return null
      })
      if (!data) return sendJson(res, 404, { error: "Not found." }, req.method)
      if (page === "/index.html") for (const [header, value] of Object.entries(pageHeaders(data.toString()))) res.setHeader(header, value)
      if (path.startsWith("/static/")) res.setHeader("Cache-Control", lasting)
      res.writeHead(200, { "Content-Type": type, "Content-Length": data.length })
      res.end(req.method === "HEAD" ? undefined : data)
    } catch (error) {
      if (res.headersSent) return res.destroy()
      sendJson(res, error.status || 502, { error: error.status ? error.message : "Service unavailable." }, req.method)
    } finally {
      release?.()
    }
  })
  server.requestTimeout = 35000
  server.headersTimeout = 10000
  return server
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { HOST = "127.0.0.1", PORT = "4177", PUBLIC_ORIGIN } = process.env
  const production = process.env.NODE_ENV === "production"
  if (production && !PUBLIC_ORIGIN) throw new Error("Set PUBLIC_ORIGIN for production.")
  const origin = PUBLIC_ORIGIN && originFromEnv(PUBLIC_ORIGIN)
  if (production && !origin.startsWith("https:")) throw new Error("Production requires an HTTPS PUBLIC_ORIGIN.")
  const provider = providerFromEnv(process.env)
  if (provider && (production || !(loopback.has(HOST) || loopbackListeners.has(HOST)) ||
    (origin && !loopback.has(new URL(origin).hostname)))) {
    throw new Error("The configured provider is for direct loopback development only. Remove the LLM_* settings for deployment.")
  }
  const server = makeServer({ origin, provider })
  server.listen(Number(PORT), HOST, () => console.log(`Zarbulmasal Open: ${origin || localOrigin(server.address())}`))
}
