import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { resolve, sep } from "node:path"

export const sentinel = "local-fixture-only-key"
export const privateContext = "local-fixture-private-field"

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Independent classroom caller</title>
<h1>Classroom caller</h1><p>Discover and run the cultural network using the contest-start browser runtime.</p>
<button id="run">Run the lesson</button><button id="decline">Run and decline the partner</button>
<dialog id="consent"><form method="dialog"><h2>Allow this partner?</h2>
<p id="destination"></p><button value="decline" autofocus>Decline</button> <button value="allow">Allow once</button></form></dialog>
<pre id="result"></pre>
<script type="module">
import {Engine} from "/runtime/engine.js";
import {TraceBus} from "/runtime/trace.js";
const result = document.querySelector("#result");
const dialog = document.querySelector("#consent");
function askVisitor(info) {
  document.querySelector("#destination").textContent =
    "The browser will load " + info.peerOrigin + " and its published tools may receive this question: " + info.requestText;
  dialog.returnValue = "decline";
  dialog.showModal();
  return new Promise(resolve => dialog.addEventListener("close", () => resolve(dialog.returnValue), {once:true}));
}
window.runTeacher = async (request, consent = "allow") => {
  const trace = new TraceBus();
  const engine = new Engine({originUrl:location.origin, byokKey:"${sentinel}", trace});
  const approvals = [];
  engine.onConsent = async info => { approvals.push({kind:info.kind, destination:info.peerOrigin}); return consent === "ask" ? askVisitor(info) : consent };
  await engine.loadTop();
  const text = await engine.run(request, {slyData:{privateNote:"${privateContext}"}});
  return {text, approvals, agents:trace.events.filter(event=>event.kind==="agent" && event.phase==="end").map(event=>event.agent),
    remote:trace.events.filter(event=>event.kind==="remote_fetch" && event.phase==="end").map(event=>event.status)};
};
const sample = "Teach me about Rudaki, explain a poem, find a related Tajik proverb, and translate the difficult words.";
document.querySelector("#run").onclick = async () => { result.textContent = (await window.runTeacher(sample,"ask")).text };
document.querySelector("#decline").onclick = async () => { result.textContent = (await window.runTeacher(sample,"decline")).text };
</script>`

function unwrap(value) {
  try {
    const parsed = JSON.parse(value)
    return typeof parsed.text === "string" ? unwrap(parsed.text) : parsed
  } catch {
    return value
  }
}

// Independent scripted inference used only in this fixture. Tool names and JSON
// Schema come from the published network through the runtime's own discovery.
function complete(messages, tools) {
  const index = messages.findLastIndex(message => message.role === "user")
  const prior = messages.slice(index + 1).filter(message => message.role === "tool")
  const request = messages[index].content
  if (!prior.length && tools.length) {
    const matching = tools.filter(tool => /poem|glossary|proverb|poet/.test(tool.function.name))
    return {
      tool_calls: (matching.length ? matching : tools).map(({ function: fn }, index) => {
        const args = fn.parameters.properties.query ? { query: request, lang: "en" } : { request }
        return { index, id: `independent_${index}`, type: "function", function: { name: fn.name, arguments: JSON.stringify(args) } }
      })
    }
  }
  const collected = prior.map(message => unwrap(message.content))
  if (collected.length === 1 && (collected[0].records || typeof collected[0] === "string")) {
    return { content: typeof collected[0] === "string" ? collected[0] : JSON.stringify(collected[0]) }
  }
  return { content: JSON.stringify({
    schema: "zarbulmasal.lesson.v1", language: "en",
    records: collected.flatMap(item => item.records || [])
  }) }
}

function postReply(res, body) {
  const delta = complete(body.messages, body.tools || [])
  const message = (delta, reason) => `data: ${JSON.stringify({ model: "classroom-tool-model",
    choices: [{ index: 0, delta, finish_reason: reason }] })}\n\n`
  res.setHeader("Content-Type", "text/event-stream")
  res.end(message(delta, null) + message({}, delta.tool_calls ? "tool_calls" : "stop") + "data: [DONE]\n\n")
}

export function teacherServer({ target, officialRuntime, allowTarget = true }) {
  const routerCalls = []
  const targetUrl = new URL(target)
  const server = createServer(async (req, res) => {
    const origin = `http://127.0.0.1:${server.address().port}`
    const path = new URL(req.url, origin).pathname
    if (path === "/") {
      res.setHeader("Content-Type", "text/html; charset=utf-8")
      return res.end(html)
    }
    if (path === "/agent-manifest.json") {
      res.setHeader("Content-Type", "application/json")
      return res.end(JSON.stringify({
        networks: [{ name: "teacher", hocon: "teacher.network.json", front_man: "teacher" }],
        llm_router: { base_url: origin + "/v1", byok_router: origin + "/v1" },
        peer_policy: { mode: "closed" }, allowed_peers: allowTarget ? [targetUrl.origin] : []
      }))
    }
    if (path === "/teacher.network.json") {
      res.setHeader("Content-Type", "application/json")
      return res.end(JSON.stringify({
        llm_config: { model_name: "classroom-tool-model" },
        tools: [{ name: "teacher", instructions: "Delegate the teaching question to the available public network.",
          function: { description: "Prepare a lesson for a classroom." }, tools: [target] }]
      }))
    }
    if (path === "/links.json") {
      res.setHeader("Content-Type", "application/json")
      return res.end(JSON.stringify({ version: 1, networks: {} }))
    }
    if (path === "/v1/chat/completions") {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const body = Buffer.concat(chunks).toString()
      routerCalls.push({ authorization: req.headers.authorization, body })
      return postReply(res, JSON.parse(body))
    }
    if (path.startsWith("/runtime/") && /\.(js|mjs)$/.test(path)) {
      const filename = resolve(officialRuntime, path.slice("/runtime/".length))
      if (filename.startsWith(resolve(officialRuntime) + sep)) {
        const data = await readFile(filename).catch(() => null)
        if (data) {
          res.setHeader("Content-Type", "text/javascript")
          return res.end(data)
        }
      }
    }
    res.writeHead(404)
    res.end()
  })
  return { server, routerCalls }
}
