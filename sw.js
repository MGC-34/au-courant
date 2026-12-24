/* Copie de l'appli gardée sur l'appareil pour fonctionner sans internet.
   VERSION et FICHIERS sont remplis par outils/construire_web.py. Une mise à jour prend effet à la réouverture de l'appli. */
const VERSION = "aucourant-80521d26c833", FICHIERS = ["./", "index.html", "style.css", "secours.js", "langue.js", "symboles.js", "labos.js", "lecons.js", "lecons.en.js", "circuit.js", "pieces.js", "cartes.js", "moteur3d.js", "pieces3d.js", "atelier.js", "app.js", "manifest.webmanifest", "icone-192.png", "icone-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: "reload" }))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("aucourant-") && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const q = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(VERSION).then(async c => {
    const m = await c.match(q, { ignoreSearch: true }); if (m) return m;
    /* Un autre site du même domaine a pu vider le cache : on le reconstitue. */
    const r = await fetch(q); if (r.ok) e.waitUntil(c.put(q, r.clone())); return r;
  }));
});
