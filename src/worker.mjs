import { httpServerHandler } from "cloudflare:node"
import { pageHeaders } from "./headers.mjs"
import { networkName } from "./catalog.mjs"
import { makeServer } from "./server.mjs"

const node = httpServerHandler(makeServer({
  requestOrigin: req => req.headers["x-zarbulmasal-origin"],
  clientAddress: req => req.headers["cf-connecting-ip"] || req.socket.remoteAddress
}))

// Cloudflare serves the files in dist/ before this Worker runs, with the headers in dist/_headers.
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (["GET", "HEAD"].includes(request.method) && url.pathname === `/${networkName}`) {
      const page = await env.ASSETS.fetch(new Request(new URL("/", url), { method: "GET" }))
      const html = await page.text()
      return new Response(request.method === "HEAD" ? null : html, { status: page.status, headers: { "Content-Type": "text/html; charset=utf-8", ...pageHeaders(html) } })
    }
    const headers = new Headers(request.headers)
    // The Worker sets its own origin from Cloudflare's request URL. Incoming
    // copies of this internal header cannot alter the advertised endpoints.
    headers.set("x-zarbulmasal-origin", url.origin)
    return node.fetch(new Request(request, { headers }), env, ctx)
  }
}
