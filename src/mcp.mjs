import { kinds } from "../data/corpus.mjs"
import { lookup, networkName } from "./catalog.mjs"
import { mcpNames, mcpTools } from "./protocol.mjs"
import { version } from "./version.mjs"

const supported = new Set(["2025-03-26", "2025-06-18", "2025-11-25"])
const info = { name: networkName, version }

export function runMcp(message, scope) {
  const id = message?.id ?? null
  const error = (code, text) => ({ jsonrpc: "2.0", id, error: { code, message: text } })
  const reply = result => ({ jsonrpc: "2.0", id, result })
  if (message?.jsonrpc !== "2.0" || typeof message.method !== "string" ||
      (message.id !== undefined && !["number", "string"].includes(typeof message.id))) {
    return error(-32600, "Invalid Request")
  }
  if (message.id === undefined) return null
  if (message.method === "initialize") return reply({
    protocolVersion: supported.has(message.params?.protocolVersion) ? message.params.protocolVersion : "2025-03-26",
    serverInfo: info, capabilities: { tools: { listChanged: false } }
  })
  if (message.method === "ping") return reply({})
  if (message.method === "tools/list") return reply({ tools: scope ? mcpTools.filter(tool => tool.name === mcpNames[scope]) : mcpTools })
  if (message.method !== "tools/call") return error(-32601, "Method not found")
  const kind = kinds.find(kind => (!scope || kind === scope) && mcpNames[kind] === message.params?.name)
  const args = message.params?.arguments
  if (!kind || !args || typeof args !== "object" || Array.isArray(args) ||
      Object.keys(args).some(key => key !== "query" && key !== "lang")) {
    return error(-32602, "Unknown tool or invalid arguments")
  }
  try {
    const result = lookup(kind, args)
    return reply({ structuredContent: result, content: [{ type: "text", text: JSON.stringify(result) }], isError: false })
  } catch {
    return error(-32602, "Invalid query or language")
  }
}
