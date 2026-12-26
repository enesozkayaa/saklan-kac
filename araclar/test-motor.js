// Motor testi: node araclar/test-motor.js
const H = require('../esyalar.js'), M = require('../motor.js');
const gelen = [];
let hata = 0; const bekle = (k, ad) => { if (!k) { hata++; console.log('HATA:', ad); } else console.log('tamam:', ad); };
const olaylar = () => gelen.filter(m => m.o).flatMap(m => m.o);
const H1 = H.uret(123), H2 = H.uret(123);
bekle(JSON.stringify(H1.esyalar) === JSON.stringify(H2.esyalar), 'aynı tohum aynı harita');
const adimlar = (n) => { for (let i = 0; i < n; i++) M.adim(0.05); };
const nisan = (avci, x, y, z) => { const o = [avci.x, avci.y + 1.5, avci.z]; return { o, d: [x - o[0], y - o[1], z - o[2]] }; };

for (const ayar of [{ mod: 'elenme', can: 2 }, { mod: 'donusum', can: 1 }]) {
  gelen.length = 0;
  M.baslat([{ id: 'a', ad: 'A' }, { id: 'b', ad: 'B' }, { id: 'c', ad: 'C' }], { ...ayar, saklan: 10, ara: 60, tur: 2, avci: 1, donusum: 0 }, { herkese: m => gelen.push(m) }, { elle: true });
  const S = M.M;
  const avci = S.oyuncular.find(p => p.takim === 'avci'), sak = S.oyuncular.filter(p => p.takim === 'saklanan');
  bekle(sak.length === 2, 'iki saklanan');
  M.girdi(sak[0].id, { tip: 'k', x: 0, z: 22, h: 1, y: 0 });
  M.girdi(sak[0].id, { tip: 'yerles', t: H.TUR_NO.tablo, x: 0, h: 0, z: 24, y: 0 });
  adimlar(1);
  bekle(sak[0].tur === H.TUR_NO.tablo, 'yerleşme (tabloya dönüşme)');
  M.girdi(sak[1].id, { tip: 'yerles', t: 1, x: 0, h: 0, z: 0, y: 0 }); adimlar(20);
  M.girdi(sak[1].id, { tip: 'cadi' }); adimlar(1);
  bekle(sak[1].tur === -1, 'cadıya geri dönme');
  M.girdi(sak[1].id, { tip: 'yerles', t: 1, x: 35, h: 0, z: 0, y: 0 }); adimlar(1);
  bekle(sak[1].tur === -1, 'uzağa yerleşme reddedildi');
  adimlar(210);
  bekle(S.faz === 'ara', 'av başladı');
  const q = sak[0];
  M.girdi(q.id, { tip: 'k', x: 1.5, z: 30, h: 0, y: 0 });
  M.girdi(avci.id, { tip: 'k', x: -2, z: 30, h: 0, y: 0 });
  M.girdi(avci.id, { tip: 'iksir', x: q.x + 1, h: 0, z: q.z }); adimlar(25);
  const iks = olaylar().filter(o => o[0] === 'iksir').pop();
  bekle(iks && iks[5] === 1, 'iksir saklananı sezdi');
  const g = H.govde(q.tur);
  const vurus = () => { M.girdi(avci.id, { tip: 'at', ...nisan(avci, q.x, q.y + g.h / 2, q.z) }); adimlar(12); };
  const enerji0 = avci.enerji;
  vurus();
  console.log('  atış', JSON.stringify(olaylar().filter(o => o[0] === 'at').pop()), 'can', q.can, 'enerji', enerji0.toFixed(1), '→', avci.enerji.toFixed(1));
  if (ayar.can === 2) { bekle(q.can === 1, 'domates isabet, can düştü'); vurus(); }
  bekle(ayar.mod === 'elenme' ? q.takim === 'izle' : q.takim === 'avci', 'yakalandı → ' + ayar.mod);
  bekle(avci.puan === 2, 'avcıya 2 puan');
  const e = S.H.esyalar.find(x => {
    if (x.sert || x.y !== 0 || x.z < 20) return false;
    const o = [x.x - 2, 1.5, x.z], d0 = [2, x.y + x.h / 2 - 1.5, 0], L = Math.hypot(...d0);
    const r = H.isin(S.H, o, d0.map(v => v / L), 30, [], true); if (r.tip !== 'esya' || r.ref !== x) return false;
    const yol = H.firlat(S.H, x, 1, 0, () => 0.5); const son = yol[yol.length - 1]; return son[0] !== x.x || son[2] !== x.z;
  });
  if (e) {
    const once = [e.x, e.z];
    M.girdi(avci.id, { tip: 'k', x: e.x - 2, z: e.z, h: 0, y: 0 });
    M.girdi(avci.id, { tip: 'at', ...nisan(avci, e.x, e.y + e.h / 2, e.z) }); adimlar(12);
    const oynadi = gelen.some(m => m.e && m.e.some(p => p[0] === e.id)), kir = olaylar().some(o => o[0] === 'kir' && o[1] === e.id);
    bekle((oynadi && (e.x !== once[0] || e.z !== once[1])) || kir, 'vurulan eşya fizikle oynadı (' + H.TURLER[e.t].k + (kir ? ', kırıldı' : ', ' + Math.hypot(e.x - once[0], e.z - once[1]).toFixed(2) + ' m') + ')');
    const son = gelen.filter(m => m.e).flatMap(m => m.e).filter(p => p[0] === e.id).pop(); if (son && !kir) { const kpy = M.pozOku({ t: e.t }, son); bekle(Math.hypot(kpy.x - e.x, kpy.y - e.y, kpy.z - e.z) < 0.6, 'yollanan yer okunuyor'); }
  } else console.log('  (yakında eşya yok, fırlatma testi atlandı)');
  avci.enerji = 100; let atilan = 0;
  for (let i = 0; i < 20; i++) { const n0 = olaylar().filter(o => o[0] === 'at').length; M.girdi(avci.id, { tip: 'at', o: [avci.x, 1.5, avci.z], d: [0, 0, 1] }); adimlar(5); if (olaylar().filter(o => o[0] === 'at').length > n0) atilan++; }
  bekle(atilan > 6 && atilan < 20, `fırlatma barı bitiyor (${atilan} atış)`);
  M.girdi(sak[1].id, { tip: 'k', x: 'abc', z: NaN, h: Infinity, y: null });
  bekle(Number.isFinite(sak[1].x) && Number.isFinite(sak[1].y), 'kötü sayılar süzüldü');
  for (let i = 0; i < 6000 && S.faz !== 'bitti'; i++) M.adim(0.05);
  bekle(!!gelen.find(m => m.tip === 'bitti'), 'oyun bitti');
}
gelen.length = 0;
M.baslat([{ id: 'a', ad: 'A' }, { id: 'b', ad: 'B' }, { id: 'c', ad: 'C' }], { saklan: 10, ara: 200, donusum: 1, avci: 1 }, { herkese: m => gelen.push(m) }, { elle: true });
for (let i = 0; i < 200 + 1220; i++) M.adim(0.05);
const zd = olaylar().filter(o => o[0] === 'zorDon');
bekle(zd.length === 1 && zd[0][1].length === 2, 'her dakika rastgele dönüşüm');
const d = gelen.filter(m => m.tip === 'd' && m.dn).pop();
bekle(d && d.dn > 0 && d.dn <= 60, 'kalan süre ekrana gidiyor (' + (d && d.dn) + ')');
gelen.length = 0;
M.baslat([{ id: 'a', ad: 'A' }, { id: 'b', ad: 'B' }], {}, { herkese: m => gelen.push(m) }, { elle: true });
M.cikis('b'); adimlar(400);
bekle(gelen.some(m => m.tip === 'bitti'), 'tek kişi kalınca oyun biter');
// ---------- Aletler ve büyüler ----------
{
  gelen.length = 0; M.baslat([{ id: 'a', ad: 'A' }, { id: 'b', ad: 'B' }, { id: 'c', ad: 'C' }], { saklan: 10, ara: 400, donusum: 0, avci: 1, can: 3, tur: 6 }, { herkese: m => gelen.push(m) }, { elle: true });
  const S = M.M, av = S.oyuncular.find(p => p.takim === 'avci'), [q, r] = S.oyuncular.filter(p => p.takim === 'saklanan'), sn = n => adimlar(Math.round(n * 20)), son = ad => olaylar().filter(o => o[0] === ad).pop(), say = ad => olaylar().filter(o => o[0] === ad).length;
  const yer = (p, x, z, h = 0) => { M.girdi(p.id, { tip: 'k', x, z, h, y: 0 }); }, bakar = (p, x, y, z, boy = 1.5) => { const o = [p.x, p.y + boy, p.z]; return { o, d: [x - o[0], y - o[1], z - o[2]] }; };
  sn(10.5); bekle(S.faz === 'ara', 'aletler: av başladı');
  const kull = (p, a, c, i, bk) => { M.girdi(p.id, { tip: 'sec', a, c }); p.aCd = [0, 0]; M.girdi(p.id, { tip: 'alet', i, ...bk }); };
  yer(av, 0, 24); yer(q, 5, 26); yer(r, -30, 5); adimlar(2); q.tur = H.TUR_NO.fici; r.tur = H.TUR_NO.kova;
  kull(av, ['un', 'cakil'], [], 0, bakar(av, 5, 0.4, 26)); sn(1.5); bekle(say('un') === 1 && q.unlu > 0 && !(r.unlu > 0), 'un bombası yakındaki cadıyı unladı'); sn(2.6); bekle(son('hapsu')?.[1] === q.no, 'unlanan cadı hapşırdı');
  yer(av, 4, 26.5, 1); adimlar(2); const can0 = q.can; kull(av, ['un', 'cakil'], [], 1, bakar(av, 5, 0.4, 26)); sn(0.7); bekle(say('cakil') === 1 && q.can === can0 - 1, 'halı çakılışı dibindeki cadının canını yaktı'); M.girdi(av.id, { tip: 'alet', i: 1, ...bakar(av, 5, 0.4, 26) }); sn(0.7); bekle(say('cakil') === 1, 'beklemeden ikinci kez kullanılamıyor');
  yer(av, 0, 24); adimlar(2); kull(av, ['sarimsak', 'kedi'], [], 0, bakar(av, 1, 0, 28)); sn(1.5); const tz = son('tuzak'); bekle(!!tz, 'sarımsak kuruldu'); yer(q, tz[2] + 0.3, tz[4]); adimlar(2); bekle(q.sersem > 0 && say('tuzakGit') === 1, 'tuzağa basan cadı sersemledi');
  yer(q, 6, 30); adimlar(1); kull(av, ['sarimsak', 'kedi'], [], 1, bakar(av, 3, 0, 28)); sn(6); const kd = S.kediler[0]; bekle(kd && Math.hypot(kd.x - q.x, kd.z - q.z) < 3 && say('miyav') > 1, 'kedi cadının yanına gidip miyavladı'); sn(13); bekle(!S.kediler.length && say('kediGit') === 1, 'kedi süresi dolunca gitti');
  yer(q, 5, 26); yer(av, 0, 26); adimlar(2); q.tur = -1; kull(q, [], ['mantar', 'ag'], 0, bakar(q, 0, 1, 26, 0.9)); sn(1.5); bekle(av.uyku > 0 && say('mantar') === 1, 'uyku mantarı aşçıyı uyuttu'); const at0 = say('at'); M.girdi(av.id, { tip: 'at', ...bakar(av, 5, 1, 26) }); adimlar(1); bekle(say('at') === at0, 'uyuyan aşçı domates atamıyor'); sn(4);
  kull(q, [], ['mantar', 'ag'], 1, bakar(q, 0, 1, 26, 0.9)); sn(1); bekle(av.agli > 0 && say('ag') === 1, 'örümcek ağı aşçıyı yavaşlattı');
  yer(q, 0, 3); adimlar(2); const e0 = [q.x, q.y, q.z]; kull(q, [], ['degis', 'ses'], 0, bakar(q, 0, 0, 9)); adimlar(2); const dg = son('degis'); bekle(dg && Math.hypot(q.x - e0[0], q.z - e0[2], q.y - e0[1]) > 3 && q.tur >= 0, 'yer değiştir: haritadaki eşyayla yer değişti'); const esy = S.H.esyalar.find(e => e.id === dg[11]); sn(1); bekle(!esy || Math.hypot(esy.x - e0[0], esy.z - e0[2]) < 2, 'eşya cadının eski yerine geldi');
  M.girdi(q.id, { tip: 'kopya', t: H.TUR_NO.kova, x: q.x + 1.2, h: q.y, z: q.z, y: 0 }); adimlar(2); if (S.kopyalar.length) { const k = { ...S.kopyalar[0] }; kull(q, [], ['degis', 'ses'], 0, bakar(q, 0, 0, 9)); adimlar(2); bekle(Math.hypot(q.x - k.x, q.z - k.z) < 0.1, 'kopyasıyla yer değişti'); }
  kull(q, [], ['degis', 'ses'], 1, bakar(q, 20, 1, 3)); adimlar(2); bekle(say('sahteSes') === 1, 'vantrilok sesi');
  S.oyuncular.forEach(p => { p.aCd = [0, 0]; }); const n0 = say('alet'); S.ayar.alet = false; M.girdi(q.id, { tip: 'alet', i: 1, ...bakar(q, 20, 1, 3) }); adimlar(2); bekle(say('alet') === n0, 'ayardan kapatınca alet çalışmıyor');
  const sa = new Set(); for (let i = 0; i < 40000 && S.faz !== 'bitti'; i++) M.adim(0.05); gelen.filter(m => m.tip === 'tur').forEach(m => sa.add(m.saat)); bekle(sa.size === 5 && gelen.find(m => m.tip === 'tur').saat === 'aksam', 'her tur başka saat: ' + [...sa].join(', '));
  const by = gelen.filter(m => m.tip === 'd').map(m => JSON.stringify(m).length); console.log('  ileti ortalama', Math.round(by.reduce((a, b) => a + b, 0) / by.length), 'bayt, en büyük', Math.max(...by));
}
console.log(hata ? hata + ' HATA' : 'HEPSİ TAMAM');
