import assert from "node:assert/strict"
import { once } from "node:events"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { chromium } from "playwright-core"
import axe from "axe-core"
import { makeServer } from "../../src/server.mjs"
import { guidePrompt } from "../../src/catalog.mjs"
import { privateContext, sentinel, teacherServer } from "./teacher.mjs"

const officialRuntime = process.env.OFFICIAL_RUNTIME
if (!officialRuntime) throw new Error("Set OFFICIAL_RUNTIME to the official contest-start browser runtime folder.")
const output = resolve(process.env.SCREENSHOT_DIR || ".local/screenshots")
await mkdir(output, { recursive: true })
const bound = []
const proof = { everydayQuestions: [], followUps: {}, recovery: {}, phone: {}, keyboard: {}, interoperability: {} }
async function start(server) {
  await once(server.listen(0, "127.0.0.1"), "listening")
  bound.push(server)
  return `http://127.0.0.1:${server.address().port}`
}
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE ||
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : undefined), headless: true })
async function accessibility(page, label) {
  const results = await page.evaluate(async source => {
    // Inject Playwright's test dependency into an isolated QA page context.
    ;(0, eval)(source)
    const result = await globalThis.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })
    return result.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target) }))
  }, axe.source)
  assert.deepEqual(results, [], label)
}

async function ask(page, question) {
  await page.locator("#question").fill(question)
  await page.getByRole("button", { name: "Ask the guide" }).click()
  await page.getByText("Reading complete.", { exact: true }).waitFor()
  return page.locator("#answer article h4").allTextContents()
}

const time = []
try {
  const app = process.env.APP_ORIGIN ? new URL(process.env.APP_ORIGIN).origin : await start(makeServer())
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1060 } })
  const errors = []
  desktop.on("pageerror", e => errors.push(e.message))
  await desktop.goto(app)
  await desktop.locator("#cards article").first().waitFor()
  assert.equal(await desktop.locator("#cards article").count(), 16)
  await accessibility(desktop, "desktop landing WCAG scan")
  await desktop.screenshot({ path: resolve(output, "reading-room-desktop.png"), animations: "disabled" })
  await desktop.getByRole("button", { name: "The Rudaki lesson" }).click()
  const startAt = performance.now()
  await desktop.getByRole("button", { name: "Ask the guide" }).click()
  await desktop.getByText("Reading complete.", { exact: true }).waitFor()
  time.push(performance.now() - startAt)
  assert.equal(await desktop.locator("#answer article").count(), 7)
  assert.match(await desktop.locator("#activity").innerText(), /Poetry specialist/)
  assert.match(await desktop.locator("#activity").innerText(), /Proverbs specialist/)
  assert.match(await desktop.locator("#activity-count").innerText(), /4 consulted/)
  const poem = desktop.locator("#answer article").filter({ hasText: "The scent of the Muliyan stream" })
  await poem.getByRole("button", { name: "فارسی" }).click()
  assert.equal(await poem.locator("blockquote").getAttribute("dir"), "rtl")
  await poem.getByText("Sources (3)").click()
  await poem.getByRole("link", { name: /Ganjoor/ }).waitFor()
  await poem.getByText("Classical Persian text").waitFor()
  await accessibility(desktop, "desktop cited response WCAG scan")
  await desktop.locator("#reading-room").screenshot({ path: resolve(output, "rudaki-cited-lesson.png"), animations: "disabled" })
  for (const [prompt, lang, expected] of [
    ["شعر رودکی را توضیح بده", "auto", "fa"],
    ["Шеъри Рӯдакиро фаҳмонед", "auto", "tg"],
    ["Who was Saʿdi?", "ru", "ru"]
  ]) {
    await desktop.locator("#question").fill(prompt)
    await desktop.locator("#language").selectOption(lang)
    const started = performance.now()
    await desktop.getByRole("button", { name: "Ask the guide" }).click()
    await desktop.locator(`#answer article h4[lang=${expected}]`).first().waitFor()
    time.push(performance.now() - started)
  }
  for (const [prompt, expected] of [
    ["Who was Rudaki?", "Rudaki"],
    ["Who wrote the Golestan?", "Saʿdi of Shiraz"],
    ["What is Bani Adam about?", "The children of Adam"],
    ["What does jūy mean?", "jūy · stream"],
    ["Show me a Tajik proverb about forgetting someone.", "Out of sight, out of mind"],
    ["Where can I read more by Rudaki?", "Saʿid Nafisi’s edition of Rudaki"],
    ["بنی آدم درباره چیست؟", "بنی آدم"],
    ["Кто написал Гулистан?", "Гулистан"]
  ]) {
    await desktop.locator("#language").selectOption("auto")
    const records = await ask(desktop, prompt)
    assert(records.includes(expected), prompt + ": " + records.join(", "))
    proof.everydayQuestions.push({ prompt, records })
  }
  await ask(desktop, "What is Bani Adam about?")
  assert.match(await desktop.locator("#reading-context").innerText(), /The children of Adam/)
  await desktop.getByRole("button", { name: "Ask a follow-up" }).click()
  assert.equal(await desktop.evaluate(() => document.activeElement.id), "question")
  proof.followUps.author = await ask(desktop, "Who wrote it?")
  assert(proof.followUps.author.includes("Saʿdi of Shiraz"))
  proof.followUps.russian = await ask(desktop, "And in Russian?")
  assert(proof.followUps.russian.includes("Саади Ширази"))
  assert.equal(await desktop.locator("#answer h4").first().getAttribute("lang"), "ru")
  await desktop.screenshot({ path: resolve(output, "follow-up-in-russian.png"), animations: "disabled" })
  await ask(desktop, "What does jūy mean?")
  proof.followUps.context = await ask(desktop, "Tell me the story behind it.")
  assert(proof.followUps.context.includes("The scent of the Muliyan stream"))
  proof.followUps.outsideCollection = await ask(desktop, "What is the capital of Canada?")
  assert.deepEqual(proof.followUps.outsideCollection, [])
  await desktop.getByRole("link", { name: "Browse the collection" }).waitFor()
  await desktop.getByRole("button", { name: "Start over" }).click()
  assert.equal(await desktop.locator("#reading-output").isVisible(), false)
  assert.equal(await desktop.locator("#reading-context").isVisible(), false)
  proof.followUps.afterReset = await ask(desktop, "Who wrote it?")
  assert.deepEqual(proof.followUps.afterReset, [])
  await desktop.getByRole("link", { name: "Browse the collection" }).waitFor()
  await desktop.locator("#question").fill("   ")
  await desktop.getByRole("button", { name: "Ask the guide" }).click()
  await desktop.getByText("Enter a question first.").waitFor()
  assert.equal(await desktop.locator("#question").getAttribute("aria-invalid"), "true")
  await desktop.locator("#question").fill("Who was Shakespeare?")
  await desktop.locator("#language").selectOption("en")
  await desktop.getByRole("button", { name: "Ask the guide" }).click()
  await desktop.getByText("The collection has no matching evidence.", { exact: false }).waitFor()
  assert.equal(await desktop.locator("#answer article").count(), 0)
  assert.deepEqual(errors, [])
  const recovery = await browser.newPage()
  let discoveryAttempts = 0
  try {
    await recovery.route(`${app}/agent-manifest.json`, async route => {
      discoveryAttempts++
      if (discoveryAttempts > 1) return route.continue()
      await route.fulfill({ status: 503, body: "Discovery temporarily unavailable" })
    })
    await recovery.goto(app)
    await recovery.locator("#cards article").first().waitFor()
    const records = await ask(recovery, "Who was Rudaki?")
    assert.deepEqual(records, ["Rudaki"])
    assert.equal(discoveryAttempts, 2)
    proof.recovery = { discoveryAttempts, records }
  } finally {
    await recovery.close()
  }
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1, hasTouch: true })
  await mobile.goto(app)
  await mobile.locator("#cards article").first().waitFor()
  assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await accessibility(mobile, "mobile WCAG scan")
  await mobile.screenshot({ path: resolve(output, "reading-room-mobile.png"), animations: "disabled" })
  await mobile.getByRole("link", { name: /Open the reading room/ }).tap()
  await mobile.getByRole("button", { name: "The Rudaki lesson" }).tap()
  await mobile.getByRole("button", { name: "Ask the guide" }).tap()
  await mobile.getByText("Reading complete.", { exact: true }).waitFor()
  proof.phone = await mobile.locator("#answer-title").evaluate(title => ({
    top: Math.round(title.getBoundingClientRect().top), viewport: innerHeight,
    focused: document.activeElement === title, scrollY: Math.round(scrollY)
  }))
  assert(proof.phone.focused && proof.phone.top >= 0 && proof.phone.top < 120, JSON.stringify(proof.phone))
  await mobile.screenshot({ path: resolve(output, "phone-answer-jump.png"), animations: "disabled" })
  await accessibility(mobile, "mobile completed lesson WCAG scan")
  await mobile.getByRole("button", { name: "Ask a follow-up" }).tap()
  assert.equal(await mobile.evaluate(() => document.activeElement.id), "question")
  proof.phone.followUp = await ask(mobile, "What do the words mean?")
  assert.equal(proof.phone.followUp.length, 4)
  await mobile.locator("#edition-language").selectOption("fa")
  await mobile.getByRole("button", { name: "Poetry", exact: true }).click()
  assert.equal(await mobile.locator("#cards article").count(), 2)
  assert.equal(await mobile.locator("#cards article h3").first().getAttribute("dir"), "rtl")
  assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

  const keyboard = await browser.newPage({ viewport: { width: 768, height: 1024 }, reducedMotion: "reduce" })
  const catalog = Promise.withResolvers()
  const catalogUrl = `${app}/catalog.json`
  await keyboard.route(catalogUrl, async route => {
    await catalog.promise
    await route.continue()
  })
  try {
    await Promise.all([keyboard.waitForRequest(catalogUrl), keyboard.goto(app, { waitUntil: "domcontentloaded" })])
    await keyboard.locator("#ask:enabled").waitFor()
    await keyboard.keyboard.press("Tab")
    assert.match(await keyboard.evaluate(() => document.activeElement.textContent), /Skip to content/)
    await keyboard.keyboard.press("Enter")
    for (let tab = 0; tab < 8; tab++) {
      await keyboard.keyboard.press("Tab")
      if (await keyboard.evaluate(() => document.activeElement.id === "question")) break
    }
    assert.equal(await keyboard.evaluate(() => document.activeElement.id), "question")
    await keyboard.keyboard.type("Who wrote the Golestan?")
    await keyboard.keyboard.press("Tab")
    await keyboard.keyboard.press("Tab")
    assert.equal(await keyboard.evaluate(() => document.activeElement.id), "ask")
    await keyboard.keyboard.press("Enter")
    await keyboard.getByText("The guide is checking the collection.", { exact: true }).waitFor()
    assert.equal(new URL(keyboard.url()).search, "")
  } finally {
    catalog.resolve()
  }
  await keyboard.getByText("Reading complete.", { exact: true }).waitFor()
  proof.keyboard = { submittedWhileCatalogWasLoading: true, focus: await keyboard.evaluate(() => document.activeElement.id),
    records: await keyboard.locator("#answer h4").allTextContents()}
  assert.equal(proof.keyboard.focus, "answer-title")
  assert(proof.keyboard.records.includes("Saʿdi of Shiraz"))
  assert(await keyboard.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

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
  proof.interoperability = {
    caller: teacherOrigin, publisher: app, approved: result.approvals.length,
    publisherRequestsAfterDecline: 0, records: JSON.parse(result.text).records.map(({id, kind}) => ({id, kind})),
    tools: contacts.filter(request => request.postData()?.includes("tools/call")).map(request => request.postDataJSON().params.name),
    callerRouterRequests: teacher.routerCalls.length,
    publisherRequestsWithCredentials: 0
  }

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
  const peerFailures = {}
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
      peerFailures[label] = failure.text
    } finally { await peerPage.unroute(graphUrl, intercept) }
  }
  proof.interoperability.failures = peerFailures
  await writeFile(resolve(output, "journey-proof.json"), JSON.stringify(proof, null, 2) + "\n")
  console.log("Browser scenarios passed: desktop lesson, eight everyday questions, contextual and language follow-ups, reset, blank and unsupported questions, discovery recovery, phone jump and RTL, keyboard on a slow load, independent discovery and invocation, consent and policy denial, exact-name mismatch, malformed graph and blocked graph request.")
  console.log("Four WCAG axe scans reported zero violations.")
  console.log(`Four local browser runs: ${time.map(value => Math.round(value) + " ms").join(", ")}.`)
  console.log(`Screenshots: ${output}`)
} finally {
  await browser.close()
  await Promise.all(bound.map(server => new Promise(resolve => server.close(resolve))))
}
