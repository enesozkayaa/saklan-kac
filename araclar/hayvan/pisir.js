// Hayvan modellerini üretir → ../../hayvan-veri.js   (çalıştır: node araclar/hayvan/pisir.js [kedi])
const path = require('path'), fs = require('fs'), O = require('./ortak.js');
const D = ['kedi'].filter(a => fs.existsSync(path.join(__dirname, a + '.js'))), ist = process.argv.slice(2), M = {};
D.forEach(a => { M[a] = require('./' + a + '.js'); }); const t0 = Date.now();
if (ist[0] !== 'topla') (ist.length ? ist : D).forEach(a => { console.log('—', a); M[a].yap(); });
const yv = v => (Array.isArray(v) ? v.map(yv) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, yv(q)])) : typeof v === 'number' ? +v.toFixed(5) : v), isk = {}; D.forEach(a => { if (M[a].iskelet) isk.sansar = M[a].iskelet; });
O.topla(path.join(__dirname, '..', '..', 'hayvan-veri.js'), yv({ kemik: O.KEMIK, ata: O.ATA, ...isk })); console.log('toplam', ((Date.now() - t0) / 1000).toFixed(1), 'sn');
