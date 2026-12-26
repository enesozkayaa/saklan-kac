// Yontuya hızlı bakış: alanı ağa çevirip araclar/cikti/onizle.bin'e yazar (deneme-insan.html?kip=yontu gösterir)
//   node araclar/insan/onizle.js bas asci cadi      : iki kafa yan yana (sadeleştirmeden)
//   node araclar/insan/onizle.js parca <ad> <ad>…   : pişmiş parçalar
const fs = require('fs'), path = require('path'), Y = require('./yontu.js'), CIK = path.join(__dirname, '..', 'cikti');
function yaz(L, ad = 'onizle') {      // L: [{ m:{P,N,I,A?}, renk, x }]
  fs.mkdirSync(CIK, { recursive: true }); const bas = [], par = []; let o = 0; const ek = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); par.push(b); const y = o; o += b.length; if (o % 4) { par.push(Buffer.alloc(4 - o % 4)); o += 4 - o % 4; } return y; };
  for (const { m, renk = '#c98f6e', x = 0, tur = 'ten' } of L) { const n = m.P.length / 3, P = Float32Array.from(m.P); for (let i = 0; i < n; i++) P[i * 3] += x; bas.push({ n, t: m.I.length, renk, tur, p: ek(P), no: ek(Float32Array.from(m.N)), a: m.A ? ek(Float32Array.from(m.A)) : -1, u: m.U ? ek(Float32Array.from(m.U)) : -1, i: ek(Uint32Array.from(m.I)) }); }
  fs.writeFileSync(path.join(CIK, ad + '.json'), JSON.stringify(bas)); fs.writeFileSync(path.join(CIK, ad + '.bin'), Buffer.concat(par));
}
module.exports = { yaz };
if (require.main === module) {
  const [kip, ...ad] = process.argv.slice(2), t0 = Date.now(), L = [];
  if (kip === 'bas') {
    const BS = require('./bas.js'), h = +(process.env.H || 0.0014), B = require('./beden.js');
    ad.forEach((a, k) => {
      const f = BS.kafa(a === 'asci' ? BS.ASCI : BS.CADI), GZ = f.goz, GR = f.gozR; let m = Y.orgu(f, [[-0.115, 1.50, -0.13], [0.115, 1.84, 0.13]], h, { pay: 1.5 }); Y.oturt(m, f, 1, h); Y.normaller(m, f, 0.0007); Y.karartma(m, f, [0.004, 0.010, 0.022, 0.045]); const x = (k - (ad.length - 1) / 2) * 0.26; L.push({ m, x, renk: a === 'asci' ? '#c9906c' : '#d9ab8e' });
      for (const s of [1, -1]) { const c = [GZ[0] * s, GZ[1], GZ[2]], g = Y.orgu(Y.kure(c, GR), [c.map(v => v - 0.016), c.map(v => v + 0.016)], 0.0012); Y.normaller(g, Y.kure(c, GR)); L.push({ m: g, x, renk: '#ffffff', tur: 'goz' }); }
    });
  } else if (kip === 'parca') { const K = require('./bati-ortak.js'), R = { ten: '#c9906c', goz: '#ffffff', ana: '#d8d2c4' }, AD = { sac_cadi: '#8d8a86', kas_cadi: '#7d7a76', sapka_cadi: '#33293a', kurdele: '#7a2a8a', toka: '#c9a24a', tuy: '#151515', biyik: '#4a3626', kas: '#4a3626', sac: '#55463a', pant: '#4a4c55', ayakkabi: '#26221f', bot: '#3a2a20', fular: '#b3202a', bag: '#b3202a', dugme: '#caa23e', etek: '#3a3040', sal: '#7a2a5a', supurge: '#8a6a40', corap: '#aaa' }; ad.forEach(a => K.oku(a).forEach(p => { const t = p.mal === 'ten' ? 'ten' : p.mal === 'goz' ? 'goz' : 'kumas', r = R[p.mal === 'ana' ? '' : p.mal] || Object.entries(AD).find(([k]) => a.startsWith(k) || p.mal.startsWith(k))?.[1] || R.ana; if (p.mal === 'goz') { const c = [0.0318, 1.6955, 0]; } L.push({ m: process.env.INCE && p.m.ince ? p.m.ince : p.m, renk: r, tur: t }); })); }
  yaz(L); console.log(L.map(p => p.m.I.length / 3).join(' '), ((Date.now() - t0) / 1000).toFixed(1) + ' sn');
}
