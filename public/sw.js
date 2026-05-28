// Minimal service worker for Nukta.Shop
// - Caches the app shell on install
// - Network-first for HTML/API (falls back to cache when offline)
// - Cache-first for static assets

const CACHE = "nukta-shell-v1";
const SHELL = ["/", "/products", "/cart", "/support", "/manifest.json", "/icon-192.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Skip admin + api/admin: never cache
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/admin")) return;

  // Network-first for navigations + API
  if (req.mode === "navigate" || url.pathname.startsWith("/api")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/")))
    );
    return;
  }

  // Cache-first for static assets
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }))
  );
});
