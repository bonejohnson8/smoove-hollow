// host.py replaces the release hashes when packaging the web directory.
const prefix = 'smoove-hollow:/picture-show/:'
const cacheName = prefix + '%RELEASE%'
const shell = %SHELL%
const root = new URL(self.registration.scope)
const urlFor = file => new URL(file, root).href

async function verified(file) {
  // Reuse initial page downloads from the HTTP cache whenever possible.
  // Check their bytes before writing the atomically versioned offline copy.
  for (const cache of ['force-cache', 'reload']) {
    const response = await fetch(urlFor(file), {cache, redirect: 'error'})
    if (!response.ok || response.status !== 200) continue
    const bytes = await response.clone().arrayBuffer()
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
    const hex = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('')
    if (shell[file] === hex) return response
  }
  throw Error('Incomplete game update for ' + file)
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (root.pathname !== '/picture-show/') throw Error('Unexpected service worker scope')
    const entries = await Promise.all(Object.keys(shell).map(async file =>
      [urlFor(file), await verified(file)]))
    const cache = await caches.open(cacheName)
    await Promise.all(entries.map(([url, response]) => cache.put(url, response)))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const old of await caches.keys()) {
      if (old.startsWith(prefix) && old !== cacheName) await caches.delete(old)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('Range')) return
  const url = new URL(request.url)
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname) || url.search) return
  const file = url.pathname.slice(root.pathname.length) || 'index.html'
  if (!Object.hasOwn(shell, file)) return
  // Online visits always validate the current release. Limit offline fallback
  // to the public static files pinned above. TV, arcade and video stay native.
  event.respondWith(fetch(request, {cache: 'no-cache'}).catch(async () => {
    const cache = await caches.open(cacheName)
    return await cache.match(urlFor(file)) || Response.error()
  }))
})
