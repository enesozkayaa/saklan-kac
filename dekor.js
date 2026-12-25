// =============================================================
// SaklanKaç - EV SÜSLERİ: halılar, kilimler, perdeler, duvar halıları, sarımsak ve biber hevenkleri, bakır tava askısı.
// Hevenklerin ve askının yerleri esyalar.js'teki Harita.ASKI ile aynıdır (onlar da katıdır).
// =============================================================

const Dekor = (() => {
  const T = THREE, PI = Math.PI, H = Harita, { sin, cos, min, max, abs, round } = Math, { zar, cy } = Alet, { torna, boru, halka, yer, kure } = Sekil;
  const DEMIR = '#37322d', PIRINC = '#a8823c';
  const bakla = Sekil.azEkle(halka(0.020, 0.0052, 6, 12), () => halka(0.020, 0.0052, 3, 7));
  // zincir: baklalar bir yatık bir dik
  function zincir(k, x, y0, y1, z, m = 'idemir') { const n = max(1, round((y1 - y0) / 0.046)); for (let i = 0; i < n; i++) k.g(m, bakla, yer(x, y0 + (i + 0.5) * (y1 - y0) / n, z, 0, i % 2 ? PI / 2 : 0, 0, [0.8, 1.42, 0.8]), DEMIR, { oyna: 0.03 }); }

  // ---------- Halı ve kilimler ----------
  function halilar(k) {
    const K1 = H.KAT1 + 0.004;
    [['hali', -9, 4.3, 7.6, 5.0, 0.004], ['kilim1', 0, 14.2, 2.3, 5.4, 0.004], ['kilim2', 12, 9.4, 4.4, 2.9, 0.004], ['kilim3', 15.7, -4.4, 4.6, 1.5, 0.004, 0], ['kilim2', -3.5, 7.6, 3.4, 1.5, 0.004, 0.06], ['kilim1', -19.6, 7.2, 1.7, 3.0, 0.004, -0.05],
      ['hali', 0, 6.4, 5.6, 4.0, K1], ['kilim1', 0, 14.4, 2.0, 4.4, K1], ['hali', -17.4, -12.6, 4.2, 3.0, K1, 0.03], ['kilim3', -11, 7.6, 3.6, 2.3, K1, -0.04], ['kilim2', 12.6, -4.2, 4.2, 1.7, K1], ['kilim1', 15.2, 5.2, 3.4, 2.3, K1, 0.05]]
      .forEach(([ad, x, z, w, d, y, ry = 0]) => Alet.kilim(k, ad, x, z, w, d, y, ry));
  }

  // ---------- Perdeler ----------
  const IC = { on: k => [k.ic(0, 0, 18, PI), -1], arka: k => [k.ic(0, 0, -18, 0), 1], sol: k => [k.ic(-24, 0, 0, PI / 2), -1], sag: k => [k.ic(24, 0, 0, -PI / 2), 1] };
  function perdeler(k, ACIK) {
    const R = { on: '#7a2f3a', arka: '#4b3a6b', sol: '#6d5a2c', sag: '#37584a' };
    for (const yon in ACIK) { const [F, s] = IC[yon](k); for (const [a, b, y1, y2, tur] of ACIK[yon]) {
      if (tur === 'kapi') continue; const t1 = min(s * a, s * b), t2 = max(s * a, s * b), w = t2 - t1, ust = y2 + 0.20, zem = y1 > 6.5 ? H.KAT1 : 0, alt = y1 - zem < 1.7 && y1 > 6.5 ? zem + 0.04 : y1 - 0.32, en = min(1.25, w * 0.30 + 0.22), G = F.ic(0, 0, 0.115);
      G.g('ipirinc', boru([[t1 - 0.42, ust, 0], [t2 + 0.42, ust, 0]], 0.017, { seg: 8, adim: 2 }), null, PIRINC); [t1 - 0.44, t2 + 0.44].forEach(x => G.g('ipirinc', kure(0.034, 12, 8), yer(x, ust, 0), PIRINC)); [t1 - 0.30, t2 + 0.30].forEach(x => G.cubuk('ipirinc', [x, ust, 0], [x, ust, -0.115], 0.014, 0.014, PIRINC, 0));
      [[t1 - 0.34 + en / 2, 1], [t2 + 0.34 - en / 2, -1]].forEach(([x, yan]) => { Alet.perde(G, x, alt, en, ust - 0.03 - alt, R[yon], -yan); const n = round(en / 0.12); for (let i = 0; i < n; i++) G.g('ipirinc', bakla, yer(x - en / 2 + (i + 0.5) * en / n, ust, 0, 0, PI / 2, 0, 1.25), PIRINC); });
    } }
  }

  // ---------- Duvar halıları ----------
  function duvarHali(k, ad, x, y, z, ry, w, h) {      // y: üst kenar
    const F = k.ic(x, y, z, ry); F.g('icila', boru([[-w / 2 - 0.12, 0.03, 0.045], [w / 2 + 0.12, 0.03, 0.045]], 0.020, { seg: 8, adim: 2 }), null, '#5b3f28'); [-1, 1].forEach(s => F.g('ipirinc', kure(0.032, 12, 8), yer(s * (w / 2 + 0.14), 0.03, 0.045), PIRINC));
    const U = Alet.RES[ad], n = 14, m = 10, P = [], N = [], UV = [], I = [], tek = [0, 0, 1, 1], u4 = ad === 'hali' ? null : U; if (ad === 'hali') { Alet.resim(F, 'hali', 0, -h / 2, 0.02, w, h, ''); }
    else { for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / m; P.push((u - 0.5) * w, -h * (1 - v), 0.030 + 0.012 * sin(u * 17) * (1 - v) + 0.010 * sin(u * 5 + 1) * (1 - v)); N.push(0, 0, 1); UV.push((u4 || tek)[0] + u * (u4 || tek)[2], (u4 || tek)[1] + v * (u4 || tek)[3]); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); } const g = Sekil.geoYap(P, N, UV, I); g.computeVertexNormals(); F.g('iresim', g, null, [0.80, 0.80, 0.80]); }
    const q = round(w / 0.07); for (let i = 0; i < q; i++) F.k('ikumas', -w / 2 + (i + 0.5) * w / q, -h - 0.11, 0.03, 0.022, 0.12, 0.010, '#c9b88c', 0, { rz: (zar() - 0.5) * 0.25 });
  }

  // ---------- Hevenkler: sarımsak, kırmızı biber, soğan ----------
  const DIS = torna([[0, 0], [0.016, 0.004], [0.036, 0.022], [0.038, 0.040], [0.022, 0.058], [0.008, 0.078], [0, 0.082]], 10), SOGAN = torna([[0, 0], [0.024, 0.006], [0.046, 0.034], [0.040, 0.060], [0.016, 0.078], [0.006, 0.106], [0, 0.108]], 12), BIBER = boru([[0, 0, 0], [0.004, -0.045, 0.004], [0.014, -0.090, 0.002], [0.030, -0.125, 0]], [0.013, 0.0145, 0.010, 0.002], { seg: 7, adim: 8 });
  function hevenk(k, x, y, z, tur) {      // y: üst uç
    const L = 0.78; k.g('icuval', boru([[x, y, z], [x + 0.008, y - L * 0.5, z], [x, y - L, z]], 0.007, { seg: 5, adim: 6 }), null, '#8d7647'); const n = tur === 1 ? 44 : 16;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.4, r = tur === 1 ? 0.022 : 0.040, py = y - 0.10 - t * (L - 0.12), ex = x + cos(a) * r, ez = z + sin(a) * r; if (tur === 1) k.g('imeyve', BIBER, yer(ex, py, ez, 0, -a, 0.35 + zar() * 0.3, 0.9 + zar() * 0.35), ['#8e1a12', '#a3241a', '#741610'][i % 3]); else k.g('imeyve', tur ? SOGAN : DIS, yer(ex, py, ez, 0, -a, -0.9 - zar() * 0.4, 1 + zar() * 0.25), tur ? ['#a8653a', '#b87848', '#8f5130'][i % 3] : ['#e3dccb', '#d8cdb8', '#cbbfae'][i % 3]); }
    k.g('icuval', torna([[0, 0], [0.02, 0.01], [0.026, 0.05], [0.012, 0.08], [0, 0.085]], 8), yer(x, y - 0.06, z), '#a08a58');
  }

  // ---------- Bakır tava askısı ----------
  function askilik(k) {
    const { x0, x1, y, z } = H.ASKILIK; k.g('idemir', boru([[x0 - 0.05, y + 0.11, z], [x0 - 0.10, y + 0.05, z], [x0, y, z], [x1, y, z], [x1 + 0.10, y + 0.05, z], [x1 + 0.05, y + 0.11, z]], 0.016, { seg: 8, adim: 40 }), null, DEMIR); [x0 + 0.45, x1 - 0.45].forEach(x => { zincir(k, x, y + 0.02, H.KAT1_ALT, z); k.g('idemir', halka(0.03, 0.008, 6, 14), yer(x, y, z, 0, PI / 2, 0), DEMIR); });
    for (const s of H.SUS_HEDEF) if (s.tip === 'asiliTencere') k.g('idemir', boru([[s.x, y + 0.028, z - 0.012], [s.x, y + 0.036, z + 0.004], [s.x, y + 0.02, z + 0.026], [s.x, y - 0.04, z + 0.006], [s.x, y - 0.07, z - 0.012], [s.x, y - 0.055, z - 0.030]], 0.0055, { seg: 6, adim: 14 }), null, DEMIR);
  }

  function kur(k, ACIK) {
    halilar(k); perdeler(k, ACIK); askilik(k); H.ASKI.forEach(([x, z, tur]) => hevenk(k, x, H.KAT1_ALT - 0.45, z, tur));
    const K = H.KAT1; [['duvarhali', -5.85, K + 4.4, -13.6, PI / 2, 2.3, 2.9], ['hali', 5.85, K + 4.5, -5.0, -PI / 2, 1.9, 3.2], ['hali', -5.85, K + 4.5, 7.4, PI / 2, 1.9, 3.2], ['nakis', 5.85, K + 4.2, 6.6, -PI / 2, 2.0, 2.4], ['duvarhali', 23.99, 6.0, -14.8, -PI / 2, 2.2, 1.1], ['nakis', -23.99, 6.1, -10.2, PI / 2, 1.5, 1.2]].forEach(([ad, x, y, z, ry, w, h]) => duvarHali(k, ad, x, y, z, ry, w, h));
    // avizelerin tavandaki rozetleri
    for (const s of H.SUS_HEDEF) if (s.tip === 'avize') k.g('ipirinc', torna([[0, -0.07], [0.03, -0.06], [0.05, -0.025], [0.13, -0.012], [0.14, 0], [0, 0]], 20), yer(s.x, s.ip - 0.001, s.z), PIRINC);
  }
  return { kur, zincir, hevenk };
})();
