const CACHE_NAME = "gamer-place-shell-v0.35.0";
const APP_SHELL = ["./", "./index.html", "./styles/app.css", "./src/app.js", "./src/core/storage.js", "./src/core/validation.js", "./src/core/library.js", "./src/core/profile.js", "./src/core/history.js", "./src/core/ranks.js", "./src/core/catalog.js", "./src/core/smart-sync.js", "./src/core/scan-map.js", "./src/core/scan-ocr.js", "./src/core/assistant.js", "./src/core/auth.js", "./src/core/auth-config.js", "./src/core/cloud-preview.js", "./src/core/cloud-mapping.js", "./src/core/cloud-game-id-storage.js", "./src/core/cloud-game-ids.js", "./manifest.webmanifest", "./assets/gamer-place-icon.svg", "./assets/gamer-place-world.svg", "./assets/art-urban-ops.svg", "./assets/art-racing.svg", "./assets/art-fantasy.svg"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("gamer-place-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy)); }
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); }
    return response;
  })));
});
