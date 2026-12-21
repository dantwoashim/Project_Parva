// Only the public app shell and bundled calendar are saved. Never cache API calls or CSV uploads.
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES))));
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith("parva-") && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (u.origin !== location.origin || r.method !== "GET") return;
  if (
    r.mode === "navigate" &&
    /^\/(?:$|(?:calendar|convert|holidays|festivals|audit|data|review)(?:\/|$))/.test(u.pathname)
  ) {
    e.respondWith(fetch(r).catch(() => caches.match("/index.html")));
    return;
  }
  if (FILES.includes(u.pathname)) e.respondWith(caches.match(u.pathname).then((hit) => hit || fetch(r)));
});
