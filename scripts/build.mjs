// Builds dist/: one page with its styles inside, hashed files that browsers may keep for a year,
// and the public runtime for other hosts. Run by “npm start”, “npm test” and the deployment.
import { createHash } from "node:crypto"
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { gzipSync } from "node:zlib"
import { build, transform } from "esbuild"
import { records } from "../data/corpus.mjs"
import { lasting, pageHeaders, siteHeaders } from "../src/headers.mjs"

const root = new URL("../", import.meta.url), app = new URL("app/", root), dist = new URL("dist/", root)
const path = url => decodeURIComponent(url.pathname)
const digest = data => createHash("sha256").update(data).digest("hex").slice(0, 8)
const { coupletView } = await import("../app/ui/couplet.js")
const { languageChoice, poetChoice, poets, samplesView, shelfView } = await import("../app/ui/view.js")
const { strings } = await import("../app/ui/strings.js")

await rm(dist, { recursive: true, force: true })
await mkdir(new URL("static/", dist), { recursive: true })

// Fonts and pictures
const names = new Map(), inlined = new Map()
const smallPicture = 600 // bytes: a picture used by the styles costs less inside them than as a request
for (const folder of ["fonts", "assets"]) for (const file of await readdir(new URL(folder + "/", app))) {
  if (file.endsWith(".txt")) continue
  const data = await readFile(new URL(`${folder}/${file}`, app))
  if (file.endsWith(".svg") && data.length < smallPicture) {
    inlined.set(`/${folder}/${file}`, `data:image/svg+xml;base64,${data.toString("base64")}`)
    continue
  }
  const hashed = file.replace(/(\.\w+)$/u, `.${digest(data)}$1`)
  names.set(`/${folder}/${file}`, `/static/${hashed}`)
  await writeFile(new URL(`static/${hashed}`, dist), data)
}
const hashedLinks = text => [...inlined, ...names].reduce((result, [from, to]) => result.replaceAll(from, to), text)

// Scripts. Inside the page the agent runtime talks to local-network.js instead of the server.
const localRuntime = {
  name: "local-runtime",
  setup({ onLoad }) {
    onLoad({ filter: /app.runtime.*\.m?js$/ }, async ({ path: file }) => {
      const code = await readFile(file, "utf8")
      return { loader: "js", contents: /\bfetch\(/u.test(code) ? `import { localFetch as fetch } from ${JSON.stringify(path(new URL("local-network.js", app)))};\n${code}` : code }
    })
  }
}
const scripts = await build({
  entryPoints: [path(new URL("ui/main.js", app))], outdir: path(new URL("static/", dist)), entryNames: "[name].[hash]", chunkNames: "[name].[hash]",
  bundle: true, splitting: true, format: "esm", minify: true, target: "es2022", charset: "utf8", metafile: true, plugins: [localRuntime], logLevel: "warning",
  absWorkingDir: path(root)
})
const outputs = Object.entries(scripts.metafile.outputs)
const publicName = file => "/" + file.replace(/^dist\//u, "")
const main = publicName(outputs.find(([, output]) => output.entryPoint === "app/ui/main.js")[0])
const others = outputs.map(([file]) => publicName(file)).filter(file => file !== main)
// The search is only needed once a question is asked, so it gives way to the text, fonts and picture.
const later = publicName(outputs.find(([, output]) => output.entryPoint === "app/ui/guide.js")[0])

// The page
const styles = hashedLinks((await transform(await readFile(new URL("style.css", app), "utf8"), { loader: "css", minify: true, target: "es2022" })).code.trim())
const firstFonts = ["/fonts/brygada-latin.woff2", "/fonts/golos-latin.woff2"].map(file => names.get(file))
const fill = {
  head: [
    ...firstFonts.map(file => `<link rel="preload" as="font" type="font/woff2" href="${file}" crossorigin>`),
    `<script type="module" src="${main}"></script>`,
    ...others.map(file => `<link rel="modulepreload" href="${file}"${file === later ? ' fetchpriority="low"' : ""}>`),
    `<style>${styles}</style>`
  ].join("\n  "),
  languages: languageChoice("interface-language", "en", strings.en.interfaceLanguage),
  samples: samplesView("en"),
  poets: poetChoice("en", poets[0].id).join(""),
  couplet: coupletView(poets[0].id, "en"),
  count: strings.en.collectionLede(records.length),
  shelves: shelfView("en").join("")
}
const page = hashedLinks(await readFile(new URL("index.html", app), "utf8")).replace(/<!--build:(\w+)-->/gu, (_, key) => fill[key])
  .replace(/>\s+</gu, "> <").replace(/\s{2,}/gu, " ")
const manifest = hashedLinks(await readFile(new URL("site.webmanifest", app), "utf8"))

const kept = [main, ...others, ...[...names.values()].filter(file => !/icon-512|\.webp$/u.test(file)), "/site.webmanifest"]
const worker = (await readFile(new URL("sw.js", app), "utf8")).replace("__VERSION__", digest(page + kept.join())).replace("__FILES__", JSON.stringify(kept))
const headerBlock = (route, headers) => `${route}\n${Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`).join("\n")}\n`
const { "Content-Security-Policy": pagePolicy, "Cache-Control": pageCache } = pageHeaders(page)
const { "Content-Security-Policy": filePolicy, ...common } = siteHeaders

await writeFile(new URL("index.html", dist), page)
await writeFile(new URL("sw.js", dist), worker)
await writeFile(new URL("site.webmanifest", dist), manifest)
await writeFile(new URL("_headers", dist), [
  headerBlock("/*", common),
  headerBlock("/", { "Content-Security-Policy": pagePolicy, "Cache-Control": pageCache }),
  headerBlock("/static/*", { "Content-Security-Policy": filePolicy, "Cache-Control": lasting }),
  headerBlock("/runtime/*", { "Content-Security-Policy": filePolicy, "Access-Control-Allow-Origin": "*" }),
  headerBlock("/sw.js", { "Content-Security-Policy": filePolicy, "Cache-Control": "no-cache" })
].join("\n"))
await cp(new URL("runtime/", app), new URL("runtime/", dist), { recursive: true })

const size = async file => gzipSync(await readFile(new URL("." + file, dist))).length
const sizes = await Promise.all(["/index.html", main, ...others].map(async file => `${file} ${await size(file)}`))
console.log(`Built dist/ (compressed bytes): ${sizes.join(", ")}`)
