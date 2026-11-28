// Trener Lambdina: instalacja i praca offline.
// Najpierw sieć (uczeń zawsze dostaje najnowszą wersję), bez sieci kopia z pamięci.
const PREFIX = "lambdin-";
const CACHE = PREFIX + "v1";
const CORE = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

// Pod tym samym adresem github.io działają też inne trenery, więc usuwamy tylko własne stare kopie.
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() =>
      caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? c.match("./") : Response.error())))
    )
  );
});
