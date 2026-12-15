// Stranica i podaci: prvo internet, pa sacuvana kopija. Slike: prvo sacuvana kopija.
const CACHE = "moje-serije-v1";
const SHELL = ["./", "data.js?v=2", "manifest.webmanifest", "img/logo.png", "img/icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("moje-serije-") && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.includes("/img/")) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.status === 200) c.put(req, res.clone()); return res;
    }));
    return;
  }
  const key = req.mode === "navigate" ? "./" : req;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      const res = await fetch(url.href, {cache: "no-cache"});
      if (res.status === 200) c.put(key, res.clone());
      return res;
    } catch (err) { return (await c.match(key)) || Response.error(); }
  }));
});
