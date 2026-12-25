// Yerel deneme sunucusu (oyunun parçası değil): node araclar/sunucu.mjs [port]
// Python sunucusundan farkı: dosyaları hiç önbelleğe aldırmaz, aynı anda çok sayfa yükleyebilir.
// Ayrıca POST /cikti/<ad> ile sayfadan gelen dosyayı (resim, veri) araclar/cikti/ klasörüne yazar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.argv[2] || 8784);
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', bin: 'application/octet-stream', wav: 'audio/wav', md: 'text/plain; charset=utf-8' };

http.createServer((istek, cevap) => {
  const yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
  if (istek.method === 'POST' && yol.startsWith('/cikti/')) {
    const ad = path.basename(yol); const klasor = path.join(KOK, 'araclar', 'cikti'); fs.mkdirSync(klasor, { recursive: true });
    const p = []; istek.on('data', d => p.push(d)); istek.on('end', () => { fs.writeFileSync(path.join(klasor, ad), Buffer.concat(p)); cevap.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); cevap.end('tamam'); }); return;
  }
  let dosya = path.join(KOK, yol); if (!dosya.startsWith(KOK)) { cevap.writeHead(403); return cevap.end(); }
  if (yol.endsWith('/')) dosya = path.join(dosya, 'index.html');
  fs.readFile(dosya, (e, veri) => {
    if (e) { cevap.writeHead(404); return cevap.end('yok'); }
    cevap.writeHead(200, { 'Content-Type': TUR[path.extname(dosya).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': veri.length }); cevap.end(veri);
  });
}).listen(PORT, '127.0.0.1', () => console.log('hazır: http://localhost:' + PORT));
