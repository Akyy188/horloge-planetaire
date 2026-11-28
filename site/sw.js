/* Horloge planétaire — mise hors connexion. VERSION est remplacée à chaque construction. */
const VERSION = 'horloge-5857c03ba1';
const FICHIERS = ["./", "astronomy.js", "confort.css", "confort.js", "duo.css", "duo.js", "fond.css", "fond.js", "icone-180.png", "icone-192.png", "icone-512.png", "importer.js", "index.html", "manifest.json", "mobile.css", "pratiques.css", "pratiques.js", "profils.css", "profils.js", "serveur.js", "voyage.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(l => Promise.all(l.filter(k => k !== VERSION && k !== 'externe').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {            // l'application : du cache, mise à jour à la version suivante
    e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
  } else if (/fonts\.(googleapis|gstatic)\.com|apod\.nasa\.gov|images-assets\.nasa\.gov/.test(u.host)) {
    e.respondWith(caches.open('externe').then(async c => {     // polices et image NASA : réseau, sinon la dernière gardée
      try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }
      catch (err) { const r = await c.match(e.request); if (r) return r; throw err; }
    }));
  }
});
