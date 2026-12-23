// Another site's agent finds this network, asks for consent and calls it, with the official runtime.
import { fileURLToPath } from "node:url"
import assert from "node:assert/strict"
import { once } from "node:events"
import { chromium } from "playwright-core"
import { makeServer } from "../../src/server.mjs"
import { guidePrompt } from "../../src/catalog.mjs"
import { launch } from "./browser.mjs"
import { privateContext, sentinel, teacherServer } from "./teacher.mjs"

// The original runtime if its folder is given, otherwise the modified copy in this repository.
const officialRuntime = process.env.OFFICIAL_RUNTIME || fileURLToPath(new URL("../../app/runtime", import.meta.url))
const bound = []
async function start(server) {
  await once(server.listen(0, "127.0.0.1"), "listening")
  bound.push(server)
  return `http://127.0.0.1:${server.address().port}`
}
const browser = await launch(chromium)
try {
  const app = process.env.APP_ORIGIN ? new URL(process.env.APP_ORIGIN).origin : await start(makeServer())
  const teacher = teacherServer({ target: app + "/zarbulmasal", officialRuntime })
  const teacherOrigin = await start(teacher.server)
  const peerPage = await browser.newPage()
  const contacts = []
  peerPage.on("request", req => { if (req.url().startsWith(app + "/")) contacts.push(req) })
  await peerPage.goto(teacherOrigin)
  await peerPage.waitForFunction(() => typeof window.runTeacher === "function")
  await peerPage.getByRole("button", { name: "Run the lesson", exact: true }).click()
  await peerPage.getByRole("dialog").waitFor()
  assert.match(await peerPage.locator("#destination").innerText(), /browser will load/)
  assert.equal(contacts.length, 0)
  await peerPage.getByRole("button", { name: "Decline", exact: true }).click()
  await peerPage.waitForFunction(() => document.querySelector("#result").textContent.includes("declined"))
  assert.equal(contacts.length, 0)
  const declined = await peerPage.evaluate(prompt => window.runTeacher(prompt, "decline"), guidePrompt)
  assert.equal(declined.approvals.length, 1)
  assert.equal(contacts.length, 0, "Declined peer must receive no request")
  const result = await peerPage.evaluate(prompt => window.runTeacher(prompt), guidePrompt)
  assert.deepEqual(result.remote, ["ok"])
  assert(result.approvals.some(item => item.kind === "network"))
  for (const agent of ["teacher", "cultural_guide", "poets_specialist", "poems_specialist", "proverbs_specialist", "glossary_specialist"]) {
    assert(result.agents.includes(agent), agent)
  }
  assert.deepEqual(new Set(JSON.parse(result.text).records.map(record => record.kind)),
    new Set(["poets", "poems", "proverbs", "glossary"]))
  assert(contacts.some(req => req.url().endsWith("/agent-manifest.json")))
  assert(contacts.some(req => req.url().endsWith("/glossary/mcp") && req.postData()?.includes("tools/call")))
  for (const req of contacts) {
    assert.equal((await req.allHeaders()).authorization, undefined, req.url())
    assert(!req.postData()?.includes(privateContext))
    assert(!req.postData()?.includes(sentinel))
    assert(!req.url().includes("/v1/"))
  }
  assert(teacher.routerCalls.every(call => call.authorization === `Bearer ${sentinel}`))
  assert(teacher.routerCalls.every(call => !call.body.includes(privateContext) && !call.body.includes(sentinel)))
  assert(teacher.routerCalls.length > 5)
  const tools = contacts.filter(request => request.postData()?.includes("tools/call")).map(request => request.postDataJSON().params.name)

  const wrong = teacherServer({ target: app + "/missing", officialRuntime })
  await peerPage.goto(await start(wrong.server))
  await peerPage.waitForFunction(() => typeof window.runTeacher === "function")
  const missing = await peerPage.evaluate(prompt => window.runTeacher(prompt), guidePrompt)
  assert.deepEqual(missing.remote, ["error"])
  assert.match(missing.text, /No published network named 'missing'/)

  const denied = teacherServer({ target: app + "/zarbulmasal", officialRuntime, allowTarget: false })
  await peerPage.goto(await start(denied.server))
  await peerPage.waitForFunction(() => typeof window.runTeacher === "function")
  const previousContacts = contacts.length
  const deniedResult = await peerPage.evaluate(prompt => window.runTeacher(prompt), guidePrompt)
  assert.equal(previousContacts, contacts.length)
  assert.match(deniedResult.text, /allowed_peers/)

  const graphUrl = `${app}/zarbulmasal.network.json`
  for (const [label, intercept, expected] of [
    ["malformed graph", route => route.fulfill({ status: 200, body: "unreadable graph",
      contentType: "application/json", headers: { "access-control-allow-origin": "*" } }), /(?:HOCON|JSON) parse error|Unexpected token/i],
    ["blocked graph request", route => route.abort("failed"), /failed to fetch|networkerror|load failed/i]
  ]) {
    await peerPage.route(graphUrl, intercept)
    try {
      await peerPage.goto(teacherOrigin)
      await peerPage.waitForFunction(() => typeof window.runTeacher === "function")
      const failure = await peerPage.evaluate(prompt => window.runTeacher(prompt), guidePrompt)
      assert.deepEqual(failure.remote, ["error"], label)
      assert.match(failure.text, expected, label)
      assert.deepEqual(failure.agents, ["teacher"], label)
    } finally { await peerPage.unroute(graphUrl, intercept) }
  }
  console.log(`Peer scenarios passed: discovery, consent, refusal, policy denial, wrong name, broken and blocked network file. Tools called: ${tools.join(", ")}.`)
} finally {
  await browser.close()
  await Promise.all(bound.map(server => new Promise(resolve => server.close(resolve))))
}
