const CACHE = "ailaly-static-v2";
const BASE = new URL("./", self.registration.scope);
const APP_SHELL = ["./", "index.html", "styles.css", "app.js", "config.js", "manifest.webmanifest", "privacy.html", "ailaly-icon.jpg", "icons/ailaly-192.png", "icons/ailaly-512.png"].map(path => new URL(path, BASE).href);
const APP_SHELL_PATHS = new Set(APP_SHELL.map(path => new URL(path).pathname));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  const basePath = BASE.pathname;
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search || !url.pathname.startsWith(basePath) || !APP_SHELL_PATHS.has(url.pathname)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  }).catch(async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") return caches.match(new URL("index.html", BASE).href);
    return new Response("Offline", { status: 503, statusText: "Offline" });
  }));
});
