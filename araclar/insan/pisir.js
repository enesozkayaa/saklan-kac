// =============================================================
// CADI ve AŞÇI modellerini üretir → ../../insan-veri.js
//   node araclar/insan/pisir.js            : eksik/eskimiş her şey
//   node araclar/insan/pisir.js p bone eli : yalnız bu parçalar (ve bunlara bağlı olanlar) + iki kahraman
//   node araclar/insan/pisir.js t 0        : yalnız birleştirme (0 cadı, 1 aşçı)
//   node araclar/insan/pisir.js y a b …    : yalnız parçaları yont, birleştirme
// Parçalar ayrı işlemlerde aynı anda yontulur, sonra kahramanlar birleştirilir (birlestir.js)
// =============================================================
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const DEPO = path.join(__dirname, 'pisen'), parcalar = () => { const o = {}; for (const d of ['./bati.js', './asci.js', './cadi.js']) if (fs.existsSync(path.join(__dirname, d))) { const m = require(d); Object.assign(o, m.parca); } return o; };
const BAG = {}; for (const d of ['./asci.js', './cadi.js']) if (fs.existsSync(path.join(__dirname, d))) Object.assign(BAG, require(d).BAG || {});
const kos = a => new Promise(ok => { const t = Date.now(), c = spawn(process.execPath, ['--max-old-space-size=3000', __filename, ...a], { stdio: ['ignore', 'pipe', 'pipe'] }); let s = ''; c.stdout.on('data', d => { s += d; }); c.stderr.on('data', d => { s += d; }); c.on('close', k => { console.log((k ? 'HATA ' : '') + a.slice(1).join(' ').padEnd(16), ((Date.now() - t) / 1000).toFixed(1) + ' sn', s.trim().slice(0, k ? 1500 : 500)); ok(!k); }); });
async function ana() {
  const T0 = Date.now(), [kip, ...ist] = process.argv.slice(2), parca = parcalar(), N = Math.max(4, Math.min(14, os.cpus().length - 5)), TIP = kip === 'y' ? [] : require('./tipler.js').TIP;
  const gerek = new Set(kip === 'y' ? ist : []); const ekle = a => { if (gerek.has(a) && kip !== 'y') return; gerek.add(a); (BAG[a] || []).forEach(ekle); }; TIP.forEach(t => t.parca.forEach(p => ekle(p[0]))); for (const a of gerek) if (!parca[a]) throw new Error('parça yok: ' + a);
  const is_ = kip === 'p' || kip === 'y' ? new Set(ist) : kip === 't' ? new Set() : new Set([...gerek].filter(a => !fs.existsSync(path.join(DEPO, a + '.v8')))); if (kip === 'p') for (let d = 0; d < 3; d++) for (const [a, b] of Object.entries(BAG)) if (gerek.has(a) && b.some(q => is_.has(q))) is_.add(a);
  const biten = new Set(), bozuk = new Set(), bekle = new Set(is_); let calisan = 0; await new Promise(son => { const bak = () => { if (!bekle.size && !calisan) return son(); for (const a of bekle) { if (calisan >= N) break; if ((BAG[a] || []).some(q => bekle.has(q) || (is_.has(q) && !biten.has(q)))) continue; bekle.delete(a); calisan++; kos(['parca', a]).then(ok => { calisan--; biten.add(a); if (!ok) bozuk.add(a); bak(); }); } }; bak(); });
  if (bozuk.size) { console.log('bozuk parçalar:', [...bozuk].join(' ')); process.exit(1); } if (kip === 'y') return;
  await Promise.all((kip === 't' ? ist.map(Number) : TIP.map((_, i) => i)).map(i => kos(['tip', String(i)]))); require('./birlestir.js').topla(); console.log('toplam', ((Date.now() - T0) / 1000).toFixed(1), 'sn');
}
if (require.main === module) {
  const [a, b] = process.argv.slice(2);
  if (a === 'parca') { const K = require('./bati-ortak.js'), L = parcalar()[b](); K.yaz(b, L); console.log(L.map(p => p.mal + ':' + p.m.I.length / 3 + (p.m.P.some(v => !isFinite(v)) || p.m.N.some(v => !isFinite(v)) ? ' NaN!' : '')).join(' ')); }
  else if (a === 'tip') require('./birlestir.js').tip(+b); else ana();
}
