// =============================================================
// SaklanKaç - servis çalışanı (ana ekrana ekleme + çevrimdışı kopya)
// Oyunu güncelleyip yüklerken ONBELLEK numarasını 1 artır (oyun.js SURUM ile aynı).
// =============================================================

const ONBELLEK = 'saklan-kac-v10';
const DOSYALAR = [
  './', 'index.html', 'style.css',
  'gorsel.js', 'doku.js', 'doku-koy.js', 'gok.js', 'sekil.js', 'esyalar.js', 'fizik.js', 'alet.js',
  'agac.js', 'isik-veri.js', 'isik.js', 'esya3b.js', 'insan-veri.js', 'insan.js', 'hayvan-veri.js', 'hayvan.js',
  'kedi.js', 'cayir.js', 'mobilya.js', 'avlu.js', 'dekor.js', 'konak.js', 'efekt.js', 'motor.js',
  'ag.js', 'ses.js', 'sahne.js', 'oyun.js',
  'manifest.webmanifest', 'ikonlar/ikon-192.png', 'ikonlar/ikon-512.png',
];

self.addEventListener('install', olay => {
  olay.waitUntil(caches.open(ONBELLEK).then(o => o.addAll(DOSYALAR.map(d => new Request(d, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', olay => {
  olay.waitUntil(caches.keys().then(adlar => Promise.all(adlar.filter(a => a.startsWith('saklan-kac-') && a !== ONBELLEK).map(a => caches.delete(a)))));
  self.clients.claim();
});
// Önce internet (en yeni sürüm), olmazsa kayıtlı kopya
self.addEventListener('fetch', olay => {
  if (olay.request.method !== 'GET') return;
  const url = new URL(olay.request.url), kapsam = new URL(self.registration.scope);
  const ayniSite = url.origin === kapsam.origin && url.pathname.startsWith(kapsam.pathname);
  olay.respondWith(
    (ayniSite ? fetch(olay.request.url, { cache: 'no-cache' }) : fetch(olay.request))
      .then(cevap => { if (cevap.ok && ayniSite) { const k = cevap.clone(); caches.open(ONBELLEK).then(o => o.put(olay.request, k)); } return cevap; })
      .catch(() => caches.match(olay.request)),
  );
});
