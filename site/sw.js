// Keeps a copy so the page opens without the internet. A newer version is fetched quietly and used on the next visit.
const NAME = 'subtitle-translator-1';
const fresh = async () => { const r = await fetch('/', { cache: 'no-cache' }); if (r.ok && !r.redirected && (r.headers.get('content-type') || '').includes('text/html')) await (await caches.open(NAME)).put('/', r.clone()); return r; };
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(fresh()); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.mode !== 'navigate' || u.origin !== location.origin || !/^\/(index\.html|(?!feedback|documentary|404)[^/.]*)$/.test(u.pathname)) return; // only the app itself, in any language: the feedback page is its own
  e.respondWith((async () => { const kept = await (await caches.open(NAME)).match('/'), next = fresh(); if (!kept) return next; e.waitUntil(next.catch(() => {})); return kept; })());
});
