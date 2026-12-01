/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import { ExpirationPlugin } from 'workbox-expiration'
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'

declare const self: ServiceWorkerGlobalScope

self.skipWaiting()
clientsClaim()
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

// question images never change -> cache forever once seen (works offline)
registerRoute(
  ({ url }) => url.pathname.includes('/data/') && url.pathname.endsWith('.webp'),
  new CacheFirst({ cacheName: 'exam-images', plugins: [new ExpirationPlugin({ maxEntries: 6000 })] }),
)
// exam lists / answer keys: newest from the network, saved copy when offline
registerRoute(
  ({ url }) => url.pathname.includes('/data/') && url.pathname.endsWith('.json'),
  new NetworkFirst({ cacheName: 'exam-data', networkTimeoutSeconds: 4 }),
)
registerRoute(
  ({ url }) => url.origin.startsWith('https://fonts.g'),
  new CacheFirst({ cacheName: 'fonts', plugins: [new ExpirationPlugin({ maxEntries: 30 })] }),
)
