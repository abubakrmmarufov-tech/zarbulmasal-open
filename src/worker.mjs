import { httpServerHandler } from "cloudflare:node"
import { makeServer, siteHeaders } from "./server.mjs"

const node = httpServerHandler(makeServer({
  requestOrigin: req => req.headers["x-zarbulmasal-origin"],
  clientAddress: req => req.headers["cf-connecting-ip"] || req.socket.remoteAddress
}))

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const path = url.pathname
    if (["GET", "HEAD"].includes(request.method) &&
        (path === "/" || path === "/zarbulmasal" || path === "/index.html" || path.startsWith("/runtime/"))) {
      if (path === "/" || path === "/zarbulmasal") url.pathname = "/index.html"
      const response = await env.ASSETS.fetch(new Request(url, request))
      const headers = new Headers(response.headers)
      for (const [header, value] of Object.entries(siteHeaders)) headers.set(header, value)
      if (path.startsWith("/runtime/")) headers.set("Access-Control-Allow-Origin", "*")
      return new Response(response.body, { status: response.status, headers })
    }
    const headers = new Headers(request.headers)
    // The Worker sets its own origin from Cloudflare's request URL. Incoming
    // copies of this internal header cannot alter the advertised endpoints.
    headers.set("x-zarbulmasal-origin", url.origin)
    return node.fetch(new Request(request, { headers }), env, ctx)
  }
}
