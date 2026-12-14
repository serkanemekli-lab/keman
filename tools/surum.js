#!/usr/bin/env node
/*
 * Keman Yolculuğu — çevrimdışı önbellek dosyasını (sw.js) üretir.
 *
 * Uygulamanın dosyalarından bir parmak izi (sürüm) hesaplar ve sw.js’i
 * baştan yazar. Telefon ya da tarayıcı, sw.js değişince yeni sürümü
 * arka planda indirir ve bir sonraki açılışta kullanır.
 *
 * Her değişiklikten sonra, göndermeden (commit) önce çalıştır:
 *   node tools/surum.js
 *   node tools/surum.js --check   (yalnızca sw.js güncel mi diye bakar)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
// Önbelleğe girecek dosyalar (sw.js’e göre göreli yollar)
const TOP = ['index.html', 'manifest.webmanifest', 'gizlilik.html'];
const DIRS = { css: /\.css$/, js: /\.js$/, vendor: /\.js$/, fonts: /\.woff2$/, assets: /\.(png|svg)$/ };

function walk(dir, re) {
  const out = [];
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = dir + '/' + e.name;
    if (e.isDirectory()) out.push(...walk(rel, re));
    else if (re.test(e.name)) out.push(rel);
  }
  return out;
}

const files = TOP.filter(f => fs.existsSync(path.join(ROOT, f)));
for (const d of Object.keys(DIRS)) if (fs.existsSync(path.join(ROOT, d))) files.push(...walk(d, DIRS[d]));
files.sort();

// Metin dosyalarında satır sonları (Windows’ta CRLF, depoda LF) parmak izini değiştirmesin
const TEXT = /\.(html|js|css|webmanifest|svg|txt|json)$/;
const hash = crypto.createHash('sha256');
for (const f of files) {
  const data = fs.readFileSync(path.join(ROOT, f));
  hash.update(f);
  hash.update(TEXT.test(f) ? data.toString('utf8').replace(/\r\n/g, '\n') : data);
}
const version = 'ky-' + hash.digest('hex').slice(0, 12);

const sw = `/* Keman Yolculuğu — çevrimdışı çalışma (service worker)
 * BU DOSYA tools/surum.js İLE ÜRETİLİR; elle değiştirme. Uygulamada bir şey
 * değiştirince “node tools/surum.js” çalıştır ki telefonlar yeni sürümü alsın. */
'use strict';
const VERSION = '${version}';
// Aynı alan adında başka uygulamalar da olabilir (ör. serkanemekli-lab.github.io altındaki öbür siteler):
// önbellek adı bu uygulamanın yolunu içerir ki kimse ötekinin önbelleğini silmesin.
const SCOPE = new URL(self.registration.scope).pathname;
const CACHE = VERSION + '@' + SCOPE;
const FILES = ${JSON.stringify(['./'].concat(files), null, 2)};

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
`;

const swPath = path.join(ROOT, 'sw.js');
const old = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8').replace(/\r\n/g, '\n') : '';
if (process.argv.includes('--check')) {
  if (old !== sw) { console.error('sw.js güncel değil: node tools/surum.js çalıştır.'); process.exit(1); }
  console.log('sw.js güncel (' + version + ').');
  process.exit(0);
}
if (old !== sw) fs.writeFileSync(swPath, sw);
console.log((old === sw ? 'Değişiklik yok: ' : 'sw.js yazıldı: ') + version + ' · ' + files.length + ' dosya');
