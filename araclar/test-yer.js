// Kılıklar ve yer bulma testi: node araclar/test-yer.js
const H = require('../esyalar.js');
let hata = 0; const bekle = (k, ad) => { if (!k) hata++; console.log(k ? 'tamam:' : 'HATA:', ad); };
const rs = H.rastgele(77), E = H.uret(5), T = H.TURLER, no = H.TUR_NO, uzak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// 1) Açık duran dolap kapakları başka bir şeyin içine girmiyor
{
  const K = H.KUTULAR, kotu = [];
  for (const a of K) if (/Kapak$/.test(a.m)) for (const b of K) { if (a === b || a.mob === b.mob) continue; const o = ['x', 'y', 'z'].map(e => Math.min(a[e + '1'], b[e + '1']) - Math.max(a[e + '0'], b[e + '0'])); if (Math.min(...o) > 0.02) kotu.push(a.m + ' > ' + (b.mob === undefined ? b.m : H.MOB[b.mob].tip)); }
  bekle(!kotu.length, 'dolap kapakları merdivene, duvara, başka mobilyaya girmiyor' + (kotu.length ? ': ' + kotu.join(', ') : ''));
}
// Haritada rastgele, içinde durulabilen bir yer. nerede: 'ev' | 'bahce' | 'bodrum'
function bosYer(nerede, r = H.R_CADI, boy = H.BOY_CADI, yuk = 0) {
  for (;;) {
    const x = nerede === 'bahce' ? -36 + rs() * 72 : nerede === 'bodrum' ? -14 + rs() * 20 : -23 + rs() * 46, z = nerede === 'bahce' ? 20 + rs() * 22 : nerede === 'bodrum' ? -15 + rs() * 17 : -17 + rs() * 34;
    const y0 = nerede === 'bodrum' ? H.BODRUM : nerede === 'ev' && rs() < 0.4 ? H.KAT1 : 0, y = H.zeminBul(E, x, z, y0 + 0.4), yy = y + rs() * yuk;
    if (!H.carpar(x, z, r, yy + 0.02, boy, E.esyalar)) return { x, y: yy, z };
  }
}
// 2) Aşçı, eşya olmuş cadıya gerçek eşyaya çarptığı gibi çarpar
{
  const R = H.R_ASCI, B = H.BOY_ASCI; let ayni = 0, say = 0, durdu = 0;
  for (const e of E.esyalar.filter(e => e.y === 0 && e.z > 20 && !T[e.t].duvar).slice(0, 24)) {
    const HY = { esyalar: E.esyalar.filter(q => q !== e) }, sahte = [H.kilik(e.t, e.x, e.y, e.z, 's')], a = rs() * 6.283;
    let g = { x: e.x + Math.sin(a) * 2, z: e.z + Math.cos(a) * 2 }, s = { ...g }; const dx = -Math.sin(a) * 0.1, dz = -Math.cos(a) * 0.1;
    for (let i = 0; i < 40; i++) { g = H.yurut(E, g.x, g.z, g.x + dx, g.z + dz, 0, R, B); s = H.yurut(HY, s.x, s.z, s.x + dx, s.z + dz, 0, R, B, sahte); }
    say++; if (Math.hypot(g.x - s.x, g.z - s.z) < 0.05 && Math.abs(g.zemin - s.zemin) < 0.01) ayni++;
  }
  bekle(say > 8 && ayni === say, `gerçek eşyayla sahte eşya aynı duruyor (${ayni} / ${say})`);
  const f = H.kilik(no.fici, 0, 0, 28, 'f'); let p = { x: 0, z: 25 }; for (let i = 0; i < 60; i++) p = H.yurut(E, p.x, p.z, p.x, p.z + 0.1, 0, R, B, [f]); durdu = 28 - p.z;
  bekle(Math.abs(durdu - T[no.fici].r - R) < 0.03, `aşçı fıçı olmuş cadının içinden geçemiyor (${durdu.toFixed(2)} m önünde durdu)`);
  bekle(!H.kilik(no.tablo, 0, 1, 0) && !H.kilik(no.pencere, 0, 1, 0), 'duvardaki tablo ve pencere gerçeği gibi kimseye çarpmıyor');
}
// 3) Dibinde (içinde) eşya beliren oyuncu sıkışmıyor, duvardan da geçmiyor
{
  const R = H.R_ASCI, B = H.BOY_ASCI; let takildi = 0, duvarda = 0, enUzun = 0; const N = 500;
  for (let i = 0; i < N; i++) {
    const p = bosYer(['ev', 'bahce', 'bodrum'][i % 3], R, B), t = Math.floor(rs() * T.length), a = rs() * 6.283, u = rs() * 0.6, k = H.kilik(t, p.x + Math.sin(a) * u, p.y, p.z + Math.cos(a) * u, 'k'); if (!k) continue;
    let x = p.x, z = p.z, y = p.y, s = 0; const yon = Math.atan2(p.x - k.x, p.z - k.z) + (rs() - 0.5);
    for (; s < 4; s += 1 / 60) {      // dışarı doğru yürümeye çalışıyor, ilerleyemezse biraz yana döner
      const b = yon + Math.sin(s * 5) * s * 0.9, h = H.yurut(E, x, z, x + Math.sin(b) * 0.1, z + Math.cos(b) * 0.1, y, R, B, [k], 1 / 60); if (H.carpar(h.x, h.z, R - 0.09, y + 0.32, B - 0.4)) duvarda++; x = h.x; z = h.z;
      if (Math.hypot(x - k.x, z - k.z) > k.r + R - 0.02) break;
    }
    if (s >= 4) takildi++; else enUzun = Math.max(enUzun, s);
  }
  bekle(takildi === 0, `dibinde eşya beliren aşçı sıkışmıyor (${N} deneme, takılan ${takildi}, en uzun çıkış ${enUzun.toFixed(1)} sn)`); bekle(duvarda === 0, 'itilirken duvarın ya da mobilyanın içine girmiyor (' + duvarda + ')');
}
// 4) E: her şekle bulunduğu yerde dönüşebiliyor · R: boş yerde kopya her zaman çıkıyor
{
  const gecerli = (t, q) => T[t].duvar ? true : !H.carpar(q.x, q.z, Math.max(0.03, T[t].r * 0.88), q.y + 0.03, T[t].h - 0.06, E.esyalar);
  for (const [nerede, ad] of [['ev', 'evin içi'], ['bahce', 'bahçe'], ['bodrum', 'bodrum']]) {
    const ek = {}; let bozuk = 0, uz = 0, n = 0;
    for (let t = 0; t < T.length; t++) for (let i = 0; i < 24; i++) {
      const p = bosYer(nerede, H.R_CADI, H.BOY_CADI, 1.6), q = H.kilikYeri(E, t, p.x, p.y, p.z, { yon: rs() * 6.283, boy: H.BOY_CADI }); n++;
      if (q.neden) { (ek[t] = ek[t] || []).push(q.neden); continue; } if (!gecerli(t, q)) bozuk++; uz = Math.max(uz, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z));
    }
    const kucuk = Object.keys(ek).filter(t => T[t].r < 0.6 && T[t].h < 2.2 && !T[t].duvar);
    console.log(`  ${ad}: olmayanlar:`, Object.entries(ek).map(([t, L]) => `${T[t].ad} ${L.length}/24 (${[...new Set(L)]})`).join(', ') || 'yok');
    bekle(bozuk === 0 && uz <= 8.01, `${ad}: bulunan yerlerin hepsi boş ve yakın (${n} deneme, bozuk ${bozuk}, en uzak ${uz.toFixed(1)} m)`); bekle(!kucuk.length, `${ad}: her küçük eşyaya olduğu yerde dönüşülüyor`);
  }
  let olmadi = 0, dip = 0; const N = 600;
  for (let i = 0; i < N; i++) { const t = E.esyalar[Math.floor(rs() * E.esyalar.length)].t, r = H.govde(t).r, p = bosYer(i % 2 ? 'bahce' : 'ev', r, T[t].h), q = H.kilikYeri({ esyalar: E.esyalar.concat(H.kilik(t, p.x, p.y, p.z, 'ben') || []) }, t, p.x, p.y, p.z, { yon: rs() * 6.283, boy: T[t].h, bas: r + T[t].r + 0.25, son: r + T[t].r + 4 }); if (q.neden) olmadi++; else if (uzak(p, q) < r + T[t].r - 0.02 && Math.abs(q.y - p.y) < T[t].h) dip++; }
  bekle(olmadi === 0, `R: eşyayken etrafa kopya her zaman konuyor (${N} deneme, olmayan ${olmadi})`); bekle(dip === 0, 'kopya sahibinin içine konmuyor (' + dip + ')');
}
console.log(hata ? hata + ' HATA' : 'HEPSİ TAMAM');
