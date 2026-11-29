/* Service worker — Mariage Éric & Bénédicte */
var CACHE = 'mariage-eb-v1';
var RESSOURCES = [
  './',
  './index.html',
  './admin.html',
  './manifest.webmanifest',
  './icone_192.png',
  './icone_512.png'
];
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) { return c.addAll(RESSOURCES); }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(cles) {
    return Promise.all(cles.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  /* hors-ligne : cache d'abord pour les documents, réseau d'abord pour le reste */
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(function() { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(copie) {
      return copie || fetch(e.request).then(function(rep) {
        if (rep.ok && new URL(e.request.url).origin === location.origin) {
          var clone = rep.clone();
          caches.open(CACHE).then(function(c) { c.put(e.request, clone); });
        }
        return rep;
      }).catch(function() { return copie; });
    })
  );
});
