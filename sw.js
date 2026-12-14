/* Keman Yolculuğu — çevrimdışı çalışma (service worker)
 * BU DOSYA tools/surum.js İLE ÜRETİLİR; elle değiştirme. Uygulamada bir şey
 * değiştirince “node tools/surum.js” çalıştır ki telefonlar yeni sürümü alsın. */
'use strict';
const VERSION = 'ky-0da1fff91068';
// Aynı alan adında başka uygulamalar da olabilir (ör. serkanemekli-lab.github.io altındaki öbür siteler):
// önbellek adı bu uygulamanın yolunu içerir ki kimse ötekinin önbelleğini silmesin.
const SCOPE = new URL(self.registration.scope).pathname;
const CACHE = VERSION + '@' + SCOPE;
const FILES = [
  "./",
  "assets/apple-touch-icon.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png",
  "assets/icon-maskable.svg",
  "assets/icon.svg",
  "css/app.css",
  "css/fonts.css",
  "fonts/bricolage-grotesque-latin-ext.woff2",
  "fonts/bricolage-grotesque-latin.woff2",
  "fonts/inter-latin-ext.woff2",
  "fonts/inter-latin.woff2",
  "gizlilik.html",
  "index.html",
  "js/app.js",
  "js/audio.js",
  "js/data/lessons.js",
  "js/data/pieces.js",
  "js/data/plan.js",
  "js/music.js",
  "js/pitch.js",
  "js/quiz.js",
  "js/score.js",
  "js/store.js",
  "js/tools.js",
  "js/util.js",
  "js/views.js",
  "js/widgets.js",
  "manifest.webmanifest",
  "vendor/abcjs-basic-min.js"
];

self.addEventListener('install', function (e) {
  // HTTP önbelleğini atla: yeni sürümün dosyaları eskileriyle karışmasın
  e.waitUntil(caches.open(CACHE)
    .then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys()
    .then(function (keys) { return Promise.all(keys.filter(function (k) { return k.indexOf('ky-') === 0 && k.slice(-SCOPE.length - 1) === '@' + SCOPE && k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});

// Önce önbellek (adresin sonundaki ?… önemsiz), yoksa internet
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(function (r) {
    return r || fetch(req).catch(function (err) {
      // internet yokken bilinmeyen bir adres açılırsa uygulamanın kendisini göster
      if (req.mode === 'navigate') return caches.match('./', { cacheName: CACHE });
      throw err;
    });
  }));
});
