/* Offline support for the temple website.
   Network-first for same-origin GET requests (so updates are never hidden behind a stale cache),
   falling back to the last saved copy when the visitor is offline.
   API calls and the admin area are never cached. */
const CACHE = "dhabaleswara-v1";
const CORE = [
  "./", "index.html", "style.css", "script.js", "site-api.js", "data.js", "hero3d.js",
  "manifest.webmanifest", "images/logo-96.png", "images/logo-192.png", "images/temple-exterior.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/(api|admin|login|logout|h2-console)/.test(url.pathname)) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
