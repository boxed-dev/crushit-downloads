const version = '133d67445263e66c'
const assets = ["assets/app-icon-BzgBEXm3.svg","assets/browserAll-vpxMxqQZ.js","assets/index-BDhC91vd.css","assets/index-D9BMxUG9.css","assets/index-DHWO5ePD.js","assets/index-Dokg2mqs.js","assets/lilita-one-latin-400-normal-87r-Z-Re.woff2","assets/lilita-one-latin-400-normal-DXkechA3.woff","assets/logo-Kt1itu-x.svg","assets/nunito-cyrillic-ext-wght-normal-D4X5GqEv.woff2","assets/nunito-cyrillic-wght-normal-CY6AOgYE.woff2","assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2","assets/nunito-latin-wght-normal-BzFMHfZw.woff2","assets/nunito-vietnamese-wght-normal-U01xdrZh.woff2","assets/pip-Bj-ko4ed.mp3","assets/promo-hrpYbimT.html","assets/webworkerAll-CeA-MuCv.js","classic.html","font-licenses.txt","index.html","logo.svg","pip.svg","star.svg"]
// The web build prepends the exact list of public game files and a content hash.
const root = self.registration.scope
const prefix = 'crushit-assets-' + root + '-'
const current = prefix + version
// Some hosts redirect /index.html to /. A redirected cache response is
// invalid for a navigation, so cache the canonical root directly.
const urls = new Set(assets.map((file) => file === 'index.html' ? root : new URL(file, root).href))
const entry = new URL('index.html', root).href
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current)
      const requests = Array.from(urls, (url) => new Request(url, { cache: 'reload' }))
      await cache.addAll(requests)
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== current) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === entry ? root : url.href
  if (!urls.has(key)) return
  event.respondWith(
    (async () => {
      const cached = await caches.match(key, { cacheName: current })
      if (!cached) return fetch(request)
      if (key !== root) return cached
      // Prefer fresh HTML but start the cached game if the host fails or stalls.
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 500)
      try {
        const live = await fetch(request, { signal: controller.signal, cache: 'no-cache' })
        return live.ok ? live : cached
      } catch {
        return cached
      } finally {
        clearTimeout(timer)
      }
    })(),
  )
})
