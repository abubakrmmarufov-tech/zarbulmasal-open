// Keeps the site usable without a connection. The build fills in the version and the file list.
const version = "__VERSION__"
const files = __FILES__
const slowNetwork = 3000

addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(["/", ...files])).then(() => skipWaiting()))
})
addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(name => name !== version).map(name => caches.delete(name)))).then(() => clients.claim()))
})

async function page(request) {
  const saved = await caches.match("/")
  const fresh = fetch(request)
  if (!saved) return fresh
  const wait = new Promise(resolve => { setTimeout(() => resolve(saved), slowNetwork) })
  return Promise.race([fresh.then(response => response.ok ? response : saved).catch(() => saved), wait])
}

addEventListener("fetch", event => {
  const url = new URL(event.request.url)
  if (event.request.method !== "GET" || url.origin !== location.origin) return
  if (event.request.mode === "navigate" && (url.pathname === "/" || url.pathname === "/zarbulmasal")) event.respondWith(page(event.request))
  else if (files.includes(url.pathname)) event.respondWith(caches.match(url.pathname).then(saved => saved || fetch(event.request)))
})
