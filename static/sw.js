/* Service worker ya Daftari Langu: inaiwezesha app kufanya kazi bila intaneti. */
const VERSION = "daftari-v18";
const SHELL = [
  "/",
  "/privacy",
  "/manifest.webmanifest",
  "/static/style.css",
  "/static/app.js",
  "/static/media.js",
  "/static/rich.js",
  "/static/backgrounds.js",
  "/static/export.js",
  "/static/icon-192.png",
  "/static/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function remember(request, response) {
  if (response && response.ok) {
    const copy = response.clone();
    caches.open(VERSION).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Mtandao kwanza kwa kila kitu (kurasa, JS, CSS) ili toleo jipya lisichanganyike
  // na faili za zamani; hifadhi inatumika tu ukiwa nje ya mtandao.
  event.respondWith(
    fetch(req)
      .then((res) => remember(req, res))
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("/") : undefined)))
  );
});

// Gusa arifa ya kikumbusho: fungua app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if ("focus" in c) return c.focus();
      return self.clients.openWindow("/");
    })
  );
});
