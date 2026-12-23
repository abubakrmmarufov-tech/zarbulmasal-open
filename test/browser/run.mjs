// The site in a real browser: questions, follow-ups, history, languages, keyboard, phone, offline and accessibility.
import assert from "node:assert/strict"
import { once } from "node:events"
import { mkdir } from "node:fs/promises"
import { resolve } from "node:path"
import axe from "axe-core"
import { chromium } from "playwright-core"
import { records } from "../../data/corpus.mjs"
import { makeServer } from "../../src/server.mjs"
import { launch } from "./browser.mjs"

const output = resolve(process.env.SCREENSHOT_DIR || ".local/screenshots")
await mkdir(output, { recursive: true })
const server = process.env.APP_ORIGIN ? undefined : makeServer()
if (server) await once(server.listen(0, "127.0.0.1"), "listening")
const app = server ? `http://localhost:${server.address().port}` : new URL(process.env.APP_ORIGIN).origin
const browser = await launch(chromium)
const desktopSize = { width: 1280, height: 800 }, phoneSize = { width: 390, height: 844 }

async function open({ path = "/", locale = "en-US", viewport = desktopSize, ...options } = {}) {
  const context = await browser.newContext({ viewport, locale, serviceWorkers: "block", ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.problems = []
  page.on("pageerror", error => page.problems.push(error.message))
  page.on("console", message => { if (message.type() === "error") page.problems.push(message.text()) })
  await page.goto(app + path)
  return page
}
const shown = page => page.$$eval("#answer .records .record", items => items.map(item => item.dataset.record))
const settled = page => page.waitForFunction(() => document.querySelector("#answer-title") && !document.querySelector("[aria-busy]"))
async function ask(page, question) {
  await page.evaluate(() => document.querySelector("#answer-title")?.removeAttribute("id"))
  await page.fill("#question", question)
  await page.click("#ask .primary")
  await settled(page)
  return shown(page)
}
async function accessible(page, label) {
  const violations = await page.evaluate(async source => {
    // Runs the test dependency inside an isolated page of the test browser.
    ;(0, eval)(source)
    const { violations } = await globalThis.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })
    return violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(node => node.target.join(" ")) }))
  }, axe.source)
  assert.deepEqual(violations, [], label)
}
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

const scenarios = {
  async "questions, follow-ups and refusals"() {
    const page = await open(), requests = []
    page.on("request", request => { if (!/\/mark\.\w+\.svg$/u.test(request.url())) requests.push(request.url()) }) // Chrome looks at the tab icon again
    assert.deepEqual(await ask(page, "Who wrote the Golestan?"), ["golestan", "saadi"])
    assert.deepEqual((await ask(page, "Рудаки ки буд?")), ["rudaki"])
    assert.equal(await page.getAttribute("#answer", "lang"), "tg")
    await ask(page, "What is Bani Adam about?")
    assert((await ask(page, "Who wrote it?")).includes("saadi"))
    assert.match(page.url(), /#ask=What.*&ask=Who/u)
    await ask(page, "And in Russian?")
    assert.equal(await page.getAttribute("#answer", "lang"), "ru")
    assert.deepEqual(await ask(page, "Who was Rudaki’s teacher?"), [])
    assert.match(await page.textContent(".message"), /Rudaki/)
    assert.equal(await page.locator(".nearest .record").count(), 1)
    await ask(page, "When did Hafez write the Golestan?")
    assert.match(await page.textContent(".message"), /Sa.di/)
    assert.deepEqual(requests, [], "A question must not cause any network request")
    await page.fill("#question", "  ")
    await page.click("#ask .primary")
    assert.equal(await page.getAttribute("#question", "aria-invalid"), "true")
    assert.deepEqual(page.problems, [])
  },
  async "Back, Forward, shared links and starting over"() {
    const page = await open()
    await ask(page, "Who was Rudaki?")
    await ask(page, "A proverb about fear")
    await page.goBack(); await page.waitForFunction(() => document.querySelector("#answer .record")?.dataset.record === "rudaki")
    await page.goForward(); await page.waitForFunction(() => document.querySelector("#answer .record")?.dataset.record === "four-eyes")
    await page.click('#answer [data-restart]')
    assert.equal(await page.isVisible("#answer"), false)
    assert.equal(await page.evaluate(() => document.activeElement.id), "question")
    await page.goBack(); await settled(page)
    const shared = await open({ path: "/#ask=What%20is%20Bani%20Adam%20about%3F&ask=Who%20wrote%20it%3F" })
    await settled(shared)
    assert((await shown(shared)).includes("saadi"))
    assert.deepEqual([...page.problems, ...shared.problems], [])
  },
  async "long conversations and quick changes of mind"() {
    const page = await open()
    await ask(page, "Кто такой Рудаки?")
    assert.deepEqual(await ask(page, "Какая погода в Париже?"), [])
    assert((await ask(page, "Прочитай его стихи")).includes("muliyan-poem"))
    await page.reload(); await settled(page)
    assert((await shown(page)).includes("muliyan-poem"), "The address holds the question that named Rudaki")
    await ask(page, "Когда он умер?")
    await page.click('#answer [data-open]'); await page.goBack()
    assert.deepEqual(await shown(page), ["rudaki"], "Closing a record keeps the answer")
    assert.deepEqual(await ask(page, "Кто был его учителем?"), [])
    assert.equal(await page.locator(".nearest .record").count(), 1)
    await page.reload(); await settled(page)
    assert.equal(await page.locator(".nearest .record").count(), 1, "A refusal is the same from its address")

    const send = questions => page.evaluate(list => { for (const text of list) {
      document.querySelector("#question").value = text; document.querySelector("#ask").requestSubmit() } }, questions)
    await send(["Who was Saadi?", "A proverb about fear"])
    await page.waitForFunction(() => document.querySelector("#answer .records .record")?.dataset.record === "four-eyes" && !document.querySelector("[aria-busy]"))
    await page.evaluate(() => { document.querySelector("#question").value = "Who was Rumi?"; document.querySelector("#ask").requestSubmit(); document.querySelector("#answer [data-restart]").click() })
    await page.waitForFunction(() => !document.querySelector("[aria-busy]"))
    assert.equal(await page.isVisible("#answer"), false, "Starting over wins over a question that is still running")
    assert.deepEqual(page.problems, [])
  },
  async "collection, reader and the two alphabets"() {
    const page = await open()
    assert.equal(await page.locator("#shelves [data-open]").count(), records.length)
    await page.click('#shelves [data-open="shahnama"]')
    assert.equal(await page.getAttribute("#reader .record", "data-record"), "shahnama")
    await page.goBack()
    assert.equal(await page.isVisible("#reader"), false)
    await page.click('#shelves [data-open="reed-song"]')
    await page.click("#reader [data-word='0-2']")
    assert.match(await page.textContent("#reader .gloss"), /reed/)
    await page.keyboard.press("Escape")
    assert.equal(await page.isVisible("#reader"), false)
    await page.check('#poets input[value="shirazi-turk"]')
    await page.click('#featured button[data-word="0-0"]')
    await page.keyboard.press("ArrowRight")
    assert.equal(await page.getAttribute("#featured .word.chosen", "data-word"), "0-1")
    assert.equal(await page.locator("#featured .word.chosen").count(), 2)
    assert.deepEqual(page.problems, [])
  },
  async "each interface language, on a desktop and on a phone"() {
    await Promise.all(["en", "tg", "fa", "ru"].flatMap(lang => [desktopSize, phoneSize].map(async viewport => {
      const page = await open({ locale: lang, viewport })
      assert.equal(await page.getAttribute("html", "lang"), lang)
      assert.equal(await page.getAttribute("html", "dir"), lang === "fa" ? "rtl" : "ltr")
      const name = `${lang}-${viewport === phoneSize ? "phone" : "desktop"}`
      await page.evaluate(() => document.fonts.ready)
      assert(await fits(page), name)
      await page.screenshot({ path: resolve(output, `${name}.png`), animations: "disabled" })
      await page.click("#samples .chip:last-child")
      await settled(page)
      assert.equal((await shown(page)).length, 7, `lesson, ${name}`)
      assert(await fits(page), `lesson, ${name}`)
      await page.screenshot({ path: resolve(output, `${name}-lesson.png`), animations: "disabled" })
      assert.deepEqual(page.problems, [], name)
    })))
  },
  async "accessibility scans"() {
    const [home, answer, refusal, reader, phone] = await Promise.all([open(), open({ path: "/#ask=Who%20was%20Rudaki%3F" }), open({ path: "/#ask=Who%20was%20Lohuti%3F" }), open({ path: "/#record-reed-song" }), open({ locale: "fa", viewport: phoneSize, path: "/#ask=%D8%B1%D9%88%D8%AF%DA%A9%DB%8C%20%DA%A9%D9%87%20%D8%A8%D9%88%D8%AF%D8%9F" })])
    await Promise.all([answer, refusal, phone].map(settled))
    await reader.waitForSelector("#reader[open]")
    await Promise.all(Object.entries({ home, answer, refusal, reader, phone }).map(([label, page]) => accessible(page, label)))
  },
  async "keyboard only"() {
    const page = await open({ reducedMotion: "reduce" })
    await page.keyboard.press("Tab")
    assert.match(await page.evaluate(() => document.activeElement.textContent), /Skip/)
    await page.keyboard.press("Enter")
    assert.equal(await page.evaluate(() => document.activeElement.id), "question")
    await page.keyboard.type("Who wrote the Golestan?")
    await page.keyboard.press("Enter")
    await settled(page)
    assert.equal(await page.evaluate(() => document.activeElement.id), "answer-title")
  },
  async "offline after the first visit"() {
    const context = await browser.newContext({ viewport: desktopSize, locale: "en-US" }), page = await context.newPage()
    await page.goto(app)
    await page.evaluate(() => navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready))
    await page.waitForFunction(() => navigator.serviceWorker.controller)
    await context.setOffline(true)
    await page.reload()
    assert.deepEqual(await ask(page, "Who was Rudaki?"), ["rudaki"])
  }
}
try {
  const results = await Promise.allSettled(Object.entries(scenarios).map(async ([name, run]) => {
    const started = performance.now()
    await run()
    return `✔ ${name} (${Math.round(performance.now() - started)} ms)`
  }))
  results.forEach(({ status, value, reason }, i) => console.log(status === "fulfilled" ? value : `✖ ${Object.keys(scenarios)[i]}\n${reason.stack}`))
  if (results.some(({ status }) => status === "rejected")) process.exitCode = 1
} finally {
  await browser.close()
  server?.close()
}
