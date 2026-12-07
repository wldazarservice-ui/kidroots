// Mokalibo — Service worker (mode hors-ligne)
// - Installation : met en cache la page, le manifest et tous les assets Vite references par index.html
// - Navigation : reseau d'abord, repli sur la page en cache si hors-ligne
// - /assets/* (fichiers hashes) : cache d'abord
// - Autres ressources meme origine : cache puis mise a jour en arriere-plan
// Les requetes Firebase / traduction (autres origines) ne sont jamais interceptees.

const CACHE = 'mokalibo-v4'
const SHELL = ['/', '/index.html', '/manifest.json', '/favicon.svg', '/icon-192.png', '/icon-512.png']
const FONT_HOSTS = [] // polices auto-hebergees

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll(SHELL)
    // Recupere les bundles JS/CSS hashes references par index.html
    try {
      const html = await (await fetch('/index.html', { cache: 'no-store' })).text()
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
      await cache.addAll([...new Set(assets)])
    } catch (e) {
      // pas bloquant : les assets seront mis en cache a la premiere requete
    }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    await self.clients.claim()
  })())
})

// Pages statiques (mentions legales...) : mises en cache sous leur propre adresse,
// pour ne jamais remplacer la page de l'app.
const isAppPage = (url) => url.pathname === '/' || url.pathname === '/index.html'

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  const url = new URL(request.url)
  const key = isAppPage(url) ? '/' : url.pathname
  try {
    const res = await fetch(request)
    if (res.ok && !res.redirected) cache.put(key, res.clone())
    return res
  } catch (e) {
    return (await cache.match(key)) || (await cache.match('/')) || (await cache.match('/index.html')) || Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok) cache.put(request, res.clone())
  return res
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE)
  const hit = await cache.match(request)
  const update = fetch(request)
    .then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(request, res.clone())
      return res
    })
    .catch(() => hit)
  return hit || update
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const sameOrigin = url.origin === self.location.origin
  if (sameOrigin && url.pathname.startsWith('/api/')) return // donnees du serveur : jamais en cache (ex. indices du jour)

  if (request.mode === 'navigate' && sameOrigin) {
    event.respondWith(networkFirst(request))
  } else if (sameOrigin && url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request))
  } else if (sameOrigin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request))
  }
})
