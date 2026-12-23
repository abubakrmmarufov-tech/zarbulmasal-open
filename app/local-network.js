// The agent network inside the page. The runtime speaks the same protocols as on the public
// endpoints (network file, chat completions, MCP), but the replies come from this module,
// so a question never leaves the device and needs no round trip.
import { catalogCompletion, completionReply } from "../src/inference.mjs"
import { runMcp } from "../src/mcp.mjs"
import { publicFiles } from "../src/protocol.mjs"

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } })

export async function localFetch(input, init = {}) {
  const url = new URL(typeof input === "string" ? input : input.url, location.origin)
  const files = publicFiles(url.origin)
  if (files.has(url.pathname)) return json(files.get(url.pathname))
  if (url.pathname === "/v1/chat/completions") {
    const body = JSON.parse(init.body)
    const { type, route, text } = completionReply(body, catalogCompletion(body))
    return new Response(text, { headers: { "content-type": type, ...(route ? { "X-Nsdeploy-LLM-Route": route } : {}) } })
  }
  const scope = /^\/(?:([a-z]+)\/)?mcp$/u.exec(url.pathname)
  if (scope) {
    const reply = runMcp(JSON.parse(init.body), scope[1])
    return reply ? json(reply) : new Response(null, { status: 202 })
  }
  return json({ error: "Not found." }, 404)
}
