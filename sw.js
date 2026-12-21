const CACHE_NAME = "osta-koshary-v20261221ap";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/i18n.js",
  "./js/config.js",
  "./js/audio.js",
  "./js/particles.js",
  "./js/counter.js",
  "./js/customers.js",
  "./js/helpers.js",
  "./js/supply.js",
  "./js/events.js",
  "./js/features.js",
  "./js/expansion.js",
  "./js/super_features.js",
  "./js/shop.js",
  "./js/coop.js",
  "./js/ads.js",
  "./js/game.js",
  "./music.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
