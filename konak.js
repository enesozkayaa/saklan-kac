// =============================================================
// SaklanKaç - CADI KONAĞI: altı moloz taş, üstü ahşap karkaslı; kuleli, saatli, bodrumlu iki katlı konak.
// Duvarlar, döşemeler, tavanlar, merdivenler burada; mobilyalar mobilya.js'te, bahçe avlu.js'te.
// Bütün ölçüler esyalar.js'teki çarpışma kutularıyla aynıdır: ne görünüyorsa katıdır.
// =============================================================

const Konak = (() => {
  const T = THREE, PI = Math.PI, H = Harita, { sin, cos, min, max, abs, round, floor } = Math;
  const { Kalem, Torba, parcala, zar } = Alet, { torna, kure, silindir, yer, boru, uzat, halka, egrit } = Sekil;
  const X = 24, Z = 18, DX = 24.4, DZ = 18.4, T1 = H.KAT1_ALT, K1 = H.KAT1, T2 = H.CATI_ALT, DAM = H.CATI, BY = H.BODRUM, B = H.BOD;
  const MES = '#4b3a2c', MES2 = '#3a2c21', TAS = ['#a79d8b', '#b1a793', '#9c9382', '#aea08a', '#94897a'], KEPENK = '#5d4a63';
  const tasR = () => TAS[floor(zar() * TAS.length)];

  // Kapı ve pencere boşlukları (dünya x ya da z'si boyunca): esyalar.js'teki duvarlarla aynı
  const ACIK = {
    on: [[-2.5, 2.5, 0, 4.2, 'kapi'], [3.8, 7, 1.4, 4], [-2.5, 2.5, 7, 10.8, 'balkon'], [-17, -13, 8.5, 11], [13, 17, 8.5, 11]],
    arka: [[-12.5, -9.5, 8.6, 11], [15, 18.5, 8.5, 11]], sol: [[6.8, 9.2, 3.2, 5.6], [5, 9, 8.5, 11]], sag: [[11.5, 14.5, 2.4, 5], [-2, 2, 8.5, 11], [10, 13, 8.5, 11]],
  };
  // d / i: dünya ekseninden yüzün kendi x'ine geçiş yönü (dış, iç)
  const YUZ = {
    on: { dis: k => k.ic(0, 0, DZ, 0), ic: k => k.ic(0, 0, Z, PI), L: DX, Li: X, d: 1, i: -1 }, arka: { dis: k => k.ic(0, 0, -DZ, PI), ic: k => k.ic(0, 0, -Z, 0), L: DX, Li: X, d: -1, i: 1 },
    sol: { dis: k => k.ic(-DX, 0, 0, -PI / 2), ic: k => k.ic(-X, 0, 0, PI / 2), L: DZ, Li: Z, d: 1, i: -1 }, sag: { dis: k => k.ic(DX, 0, 0, PI / 2), ic: k => k.ic(X, 0, 0, -PI / 2), L: DZ, Li: Z, d: -1, i: 1 },
  };
  const bosluk = (ad, s) => ACIK[ad].map(([a, b, c, d, tur]) => ({ t1: min(s * a, s * b), t2: max(s * a, s * b), y1: c, y2: d, tur }));
  const doldur = (F, m, t0, t1, y0, y1, bos, renk, o = {}) => { for (const [a, b, c, d] of parcala(t0, t1, y0, y1, bos)) { const n = max(1, round((b - a) / (o.en || 5))); for (let i = 0; i < n; i++) F.q(m, [a + (b - a) * i / n, c, o.z || 0], [(b - a) / n, 0, 0], [0, d - c, 0], renk, { uvx: a + (b - a) * i / n + (o.u || 0), uvy: c, oyna: o.oyna ?? 0 }); } };
  // yatay yüzeyler: yukarı bakan (zemin) ve aşağı bakan (tavan); delik: [[x0, x1, z0, z1]]
  const del = L => L.map(d => ({ t1: d[0], t2: d[1], y1: d[2], y2: d[3] }));
  const zemin = (k, m, y, x0, x1, z0, z1, delik, renk, o = {}) => { for (const [a, b, c, d] of parcala(x0, x1, z0, z1, del(delik))) { const n = max(1, round((b - a) / 8)), q = max(1, round((d - c) / 8)); for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const p = a + (b - a) * i / n, s = d - (d - c) * j / q; k.q(m, [p, y, s], [(b - a) / n, 0, 0], [0, 0, -(d - c) / q], renk, { uvx: p, uvy: -s, oyna: o.oyna ?? 0 }); } } };
  const tavan = (k, m, y, x0, x1, z0, z1, delik, renk) => { for (const [a, b, c, d] of parcala(x0, x1, z0, z1, del(delik))) k.q(m, [a, y, c], [b - a, 0, 0], [0, 0, d - c], renk, { uvx: a, uvy: c, oyna: 0, cevir: true }); };
  // boşluğun içi (duvar kalınlığı): F dış yüzde, d derinlik
  const sove = (F, b, m, r, d = 0.4) => { const w = b.t2 - b.t1, h = b.y2 - b.y1; F.q(m, [b.t1, b.y1, 0], [0, 0, -d], [0, h, 0], r).q(m, [b.t2, b.y1, -d], [0, 0, d], [0, h, 0], r).q(m, [b.t1, b.y2, -d], [w, 0, 0], [0, 0, d], r); if (b.y1 > 0.1) F.q(m, [b.t1, b.y1, 0], [w, 0, 0], [0, 0, -d], r); };

  // ================= Dış cephe =================
  function disCephe(k, ad) {
    const Y = YUZ[ad], F = Y.dis(k), L = Y.L, bs = bosluk(ad, Y.d), u = ad.length * 3.7;
    doldur(F, 'moloz', -L, L, 0, T1 - 0.05, bs, '#ffffff', { en: 2.7, u }); doldur(F, 'kirec', -L, L, K1, T2, bs, '#d9ccb0', { en: 3.4, u });
    doldur(F, 'tugla', -L, L, T2, DAM + 1, [], '#c9b8a8', { en: 3.0, u });
    // subasman: iki sıra iri kesme taş (0,22 m dışarıda)
    for (const [a, b] of parcala(-L + 0.45, L - 0.45, 0, 1, bs.filter(q => q.tur === 'kapi').map(q => ({ ...q, t1: q.t1 - 0.02, t2: q.t2 + 0.02 })))) for (let s = 0; s < 2; s++) for (let t = a - (s ? 0.35 : 0); t < b - 0.02;) { let w = 0.85 + zar() * 0.75; if (b - t - w < 0.4) w = b - t; const p = max(t, a), q = t + w - p; if (q > 0.05) F.k('tas', p + q / 2, s * 0.5, 0.105, q - 0.014, 0.488, 0.23 + zar() * 0.012, tasR(), 0.035, { oyna: 0.10 }); t += w; }
    // köşe taşları: 0,9 × 0,9 iri bloklar, üst üste
    if (ad === 'on' || ad === 'arka') [-1, 1].forEach(s => { for (let i = 0; i < 27; i++) { const e = i % 2 ? 0.90 : 0.80, g = i % 2 ? 0.80 : 0.90; F.k('tas', s * L, i * 0.487, 0, e, 0.475, g, tasR(), 0.035, { oyna: 0.12 }); } });
    // taş örgünün hatılları, kat silmesi, üst katın ahşap karkası
    const kiris = (y, h, z = 0.03, d = 0.12, pay = 0.14) => { for (const [a, b] of parcala(-L + 0.4, L - 0.4, y, y + h, bs.map(q => ({ ...q, t1: q.t1 - pay, t2: q.t2 + pay })))) for (let t = a; t < b - 0.02;) { const w = b - t < 5 ? b - t : 3 + zar() * 1.8; F.k('tahta', t + w / 2, y, z, w - 0.006, h, d, MES, 0.014, { oyna: 0.12 }); t += w; } };
    kiris(2.55, 0.14, 0.005); kiris(4.75, 0.14, 0.005); kiris(T1 - 0.05, 0.24, 0.05, 0.16, 0); kiris(T1 + 0.22, 0.22, 0.03, 0.13, 0); kiris(8.28, 0.17, 0.01, 0.12, 0.05); kiris(11.05, 0.17, 0.01, 0.12, 0.05); kiris(T2 - 0.24, 0.24, 0.04, 0.16, 0);
    for (let t = -L + 0.9; t < L - 0.5; t += 0.62) F.k('tahta', t, T1 - 0.02, 0.10, 0.14, 0.16, 0.12, MES2, 0.012, { oyna: 0.15 });      // döşeme kirişlerinin uçları
    { const ust = bs.filter(q => q.y1 > 6), kenar = new Set(); ust.forEach(q => { kenar.add(q.t1 - 0.12); kenar.add(q.t2 + 0.12); }); const D = [-L + 0.62, ...kenar, L - 0.62].sort((a, b) => a - b), dik = []; for (let i = 0; i < D.length - 1; i++) { dik.push(D[i]); if (ust.some(q => abs(q.t1 - 0.12 - D[i]) < 0.01)) continue; const n = round((D[i + 1] - D[i]) / 2.15); for (let j = 1; j < n; j++) dik.push(D[i] + (D[i + 1] - D[i]) * j / n); } dik.push(D[D.length - 1]);
      dik.forEach((t, i) => { F.k('tahta', t, K1 + 0.02, 0.01, 0.18, T2 - K1 - 0.24, 0.12, MES, 0.014, { oyna: 0.12 }); const s = dik[i + 1]; if (s && s - t > 1.4 && s - t < 2.7 && !ust.some(q => q.t1 < s && q.t2 > t)) { if (i % 3 === 0) { F.cubuk('tahta', [t + 0.09, K1 + 0.03, 0.008], [s - 0.09, 8.28, 0.008], 0.15, 0.10, MES, 0.012); F.cubuk('tahta', [s - 0.09, 11.22, 0.006], [t + 0.09, 12.76, 0.006], 0.15, 0.10, MES, 0.012); } else if (i % 3 === 1) F.cubuk('tahta', [s - 0.09, K1 + 0.03, 0.008], [t + 0.09, 8.28, 0.008], 0.15, 0.10, MES, 0.012); } }); }
    // çatı kornişi: taş konsollar ve silme, parapetin harpuştası
    for (let t = -L + 0.7; t < L - 0.5; t += 0.78) F.k('tas', t, T2 - 0.02, 0.10, 0.20, 0.24, 0.22, '#a39886', 0.03, { oyna: 0.1 }); for (let t = -L + 0.45; t < L - 0.46;) { const w = min(L - 0.45 - t, 1.3 + zar() * 0.5); F.k('tas', t + w / 2, T2 + 0.20, 0.09, w - 0.012, 0.15, 0.30, tasR(), 0.03).k('tas', t + w / 2, DAM + 0.99, -0.15, w - 0.012, 0.11, 0.44, tasR(), 0.03); t += w; }
    { const G = F.ic(0, 0, -0.3, PI); doldur(G, 'tugla', -L + 0.3, L - 0.3, DAM, DAM + 1, [], '#bfae9e', { en: 3, u }); }
    bs.forEach(b => { sove(F, b, b.y1 < 6 ? 'moloz' : 'kirec', b.y1 < 6 ? '#e9e2d6' : '#d8ccb4'); if (b.tur === 'kapi') anaKapi(F, b); else pencere(F, b); });
  }
  // açık duran pencere: taş söve, meşe kasa, iki yanda duvara yatmış kepenkler
  function pencere(F, b) {
    const w = b.t2 - b.t1, cx = (b.t1 + b.t2) / 2, h = b.y2 - b.y1, bal = b.tur === 'balkon', tasli = b.y1 < 6;
    [-1, 1].forEach(s => F.k('tahta', cx + s * (w / 2 - 0.05), b.y1, -0.2, 0.10, h, 0.34, MES, 0.012)); F.k('tahta', cx, b.y2 - 0.10, -0.2, w - 0.2, 0.10, 0.34, MES, 0.012); if (!bal) F.k('tahta', cx, b.y1, -0.2, w - 0.2, 0.06, 0.40, MES, 0.012);
    if (tasli) { [-1, 1].forEach(s => { for (let i = 0, y = b.y1; y < b.y2 - 0.05; i++) { const g = min(b.y2 - y, 0.42 + zar() * 0.1); F.k('tas', cx + s * (w / 2 + (i % 2 ? 0.13 : 0.18)), y, 0.0, i % 2 ? 0.26 : 0.36, g - 0.008, 0.14, tasR(), 0.022); y += g; } }); const n = 7; for (let i = 0; i < n; i++) { const e = (w + 0.6) / n, x = cx - (w + 0.6) / 2 + (i + 0.5) * e, k = i === 3; F.k('tas', x, b.y2 - (k ? 0.04 : 0), 0.01, e - 0.01, 0.40 + (k ? 0.10 : 0), k ? 0.24 : 0.18, tasR(), 0.026, { rz: (3 - i) * 0.035 }); } }
    else F.k('tahta', cx, b.y2, 0.03, w + 0.5, 0.22, 0.20, MES2, 0.018).k('tahta', cx, b.y2 + 0.22, 0.05, w + 0.7, 0.05, 0.26, MES2, 0.012);
    if (!bal) F.k('tas', cx, b.y1 - 0.13, 0.05, w + 0.36, 0.13, 0.26, '#bdb29d', 0.024);
    const kw = 0.70; [-1, 1].forEach(s => { const G = F.ic(cx + s * (w / 2 + 0.03), b.y1 + 0.03, 0.075, -s * 0.05), H2 = h - 0.08; [0.05, kw - 0.05].forEach(x => G.k('boyali', s * x, 0, 0, 0.10, H2, 0.042, KEPENK, 0.008)); [0, H2 / 2 - 0.05, H2 - 0.10].forEach(y => G.k('boyali', s * kw / 2, y, 0, kw - 0.2, 0.10, 0.040, KEPENK, 0.008)); for (let y = 0.13; y < H2 - 0.13; y += 0.075) if (abs(y - H2 / 2) > 0.08) G.k('boyali', s * kw / 2, y, 0, kw - 0.19, 0.012, 0.055, KEPENK, 0.003, { rx: 0.62, oyna: 0.14 }); [0.24, H2 - 0.30].forEach(y => G.k('demir', s * 0.20, y, 0.028, 0.38, 0.045, 0.010, '#37322e', 0.004)); });
  }
  // ana kapı: kemer taşları, demir kuşaklı iki koca kanat dışarı açık
  function anaKapi(F, b) {
    [-1, 1].forEach(s => { for (let i = 0; i < 9; i++) F.k('tas', s * 2.76, i * 0.468, 0.17, i % 2 ? 0.50 : 0.46, 0.458, i % 2 ? 0.36 : 0.33, tasR(), 0.035, { oyna: 0.10 }); F.k('tas', s * 2.76, 4.20, 0.20, 0.62, 0.16, 0.46, '#b9ae99', 0.03); });
    const n = 11; for (let i = 0; i < n; i++) { const a = (i - 5) / 5, k = i === 5; F.k('tas', a * 2.76, 4.36 + (k ? -0.03 : 0), 0.17, 0.545, 0.56 + (k ? 0.16 : 0), k ? 0.46 : 0.35, tasR(), 0.035, { rz: -a * 0.10, oyna: 0.1 }); } F.k('tas', 0, 4.98, 0.10, 6.3, 0.10, 0.34, '#a89d89', 0.025);
    F.g('tas', kure([0.17, 0.20, 0.10], 14, 10), yer(0, 4.68, 0.40), '#8f8676').g('demir', halka(0.13, 0.017, 20, 7), yer(0, 4.56, 0.47, PI / 2), '#4a423a');
    F.k('tas', 0, 0, 0.75, 6.4, 0.155, 1.5, '#a59a87', 0.05, { oyna: 0.03 }); F.k('tas', 0, -0.02, -0.2, 5, 0.035, 0.42, '#988d7b', 0.01);
    [-1, 1].forEach(s => { const G = F.ic(s * 2.56, 0.03, 0.36, -PI / 2 * 1), W = 2.27, H2 = 4.14, n = 8;      // kanadın x'i dışarı doğru
      for (let i = 0; i < n; i++) G.k('tahta', (i + 0.5) * W / n, 0, 0, W / n - 0.006, H2, 0.075, '#5b412c', 0.010, { oyna: 0.16 });
      [0.35, 1.55, 2.75, 3.75].forEach(y => { G.k('tahta', W / 2, y - 0.02, s * 0.045, W - 0.08, 0.17, 0.034, '#4c3524', 0.010); [-1, 1].forEach(q => { G.k('demir', W * 0.46, y + 0.02, q * (q === s ? 0.066 : 0.043), W * 0.90, 0.075, 0.012, '#3b3630', 0.005); for (let i = 0; i < 6; i++) G.g('demir', kure([0.022, 0.022, 0.014], 8, 5), yer(0.14 + i * 0.36, y + 0.057, q * (q === s ? 0.074 : 0.050)), '#4a433b'); }); G.g('demir', silindir(0.035, 0.035, 0.22, 10), yer(0.0, y - 0.05, 0), '#35302b'); });
      [-1, 1].forEach(q => { G.g('demir', kure([0.09, 0.11, 0.03], 14, 8), yer(W - 0.26, 1.98, q * 0.05), '#463e36').g('demir', halka(0.10, 0.014, 22, 7), yer(W - 0.26, 1.88, q * 0.085, PI / 2), '#5a5046'); }); });
  }

  // ================= Kuleler, alınlık, baca =================
  function kule(k, x, z, h, no) {
    const F = k.ic(x, 0, z), r = 1.38, S = 20, tas = (y0, y1, r0, r1, m, c) => F.g(m, torna([[r0, y0], [r1, y1]], S, { uvR: r0 }), null, c, { oyna: 0.02 });
    F.g('tas', torna([[0.34, 10.05], [0.62, 10.35], [0.66, 10.6], [0.95, 10.8], [1.0, 11.05], [1.34, 11.28], [1.46, 11.32], [1.46, 11.5], [1.38, 11.54]], S), null, '#a69b88'); tas(11.5, h - 0.2, r, r, 'moloz', '#efe8dc');
    F.g('tas', torna([[1.38, h - 0.46], [1.47, h - 0.40], [1.47, h - 0.28], [1.38, h - 0.26]], S), null, '#b0a591'); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; F.k('tahta', sin(a) * 1.50, h - 0.20, cos(a) * 1.50, 0.10, 0.12, 0.42, MES2, 0.012, { ry: a }); }
    // sivri, hafifçe eğri külah: sıra sıra arduvaz
    const kh = 3.6, e = (no % 2 ? -1 : 1) * 0.42, n = 22, eg = (X0, Y0, Z0) => { const t = max(0, (Y0 - h) / kh); return [X0 + e * t * t, Y0, Z0 + e * 0.5 * t * t * t]; };
    for (let i = 0; i < n; i++) { const t = i / n, R = 1.78 * Math.pow(1 - t, 0.92) + 0.02, R2 = 1.78 * Math.pow(max(0, 1 - (i + 1.35) / n), 0.92) + 0.015, y = h - 0.14 + t * kh, ad = max(7, round(R * 13)); for (let j = 0; j < ad; j++) { const a = (j + (i % 2) * 0.5) / ad * PI * 2 + zar() * 0.03, w = PI * 2 * R / ad * 0.97, dy = kh / n * 1.35, m = floor(zar() * 4); const g = uzat([[-w / 2, 0.02], [-w * 0.3, 0], [w * 0.3, 0], [w / 2, 0.02], [w / 2 * R2 / R, dy], [-w / 2 * R2 / R, dy]], 0.022, 0, { az: 1 }); const [ox, , oz] = eg(0, y, 0); F.g('kiremit', g, yer(ox + sin(a) * R, y, oz + cos(a) * R, -Math.atan2(R - R2, dy), a), ['#4d5262', '#434858', '#585a68', '#3e4350'][m], { oyna: 0.12 }); } }
    F.g('demir', egrit(torna([[0.06, h + kh - 0.25], [0.075, h + kh - 0.1], [0.03, h + kh], [0.10, h + kh + 0.10], [0.11, h + kh + 0.17], [0.03, h + kh + 0.26], [0.014, h + kh + 0.9], [0, h + kh + 0.95]], 10), eg), null, '#3a3a3e');
    // dar kule pencereleri: içeriden sızan ışık
    for (let i = 0; i < 3; i++) { const a = [PI * 0.25, 0, PI * 0.5][i] + [0, PI * 1.5, PI, PI * 0.5][no], y = h - 2.35, G = F.ic(sin(a) * (r - 0.02), y, cos(a) * (r - 0.02), a); G.k('tas', 0, -0.10, 0.03, 0.62, 0.10, 0.16, '#b5aa95', 0.02).k('is_kara', 0, 0, 0.005, 0.40, 1.02, 0.03, '#ffffff', 0); kulePen.push(new T.Matrix4().copy(G.M).multiply(yer(0, 0.51, 0.024))); [-1, 1].forEach(s => G.k('tas', s * 0.25, 0, 0.03, 0.11, 1.0, 0.12, '#a89d88', 0.02)); G.k('tas', 0, 1.0, 0.03, 0.62, 0.15, 0.14, '#b0a590', 0.03).k('demir', 0, 0, 0.045, 0.016, 1.0, 0.016, '#2c2926', 0); [0.33, 0.66].forEach(q => G.k('demir', 0, q, 0.045, 0.40, 0.014, 0.014, '#2c2926', 0)); }
  }
  const kulePen = [];
  function alinlik(k) {
    const F = k.ic(0, 0, 18.25), uc = 18.0, yn = 14.4, W = 3.5; [1, -1].forEach(s => { const G = s > 0 ? F.ic(0, 0, 0.16) : F.ic(0, 0, -0.16, PI); G.ucgen('kirec', [-W, yn, 0], [W, yn, 0], [0, uc, 0], '#e2d6be', { oyna: 0 }); });
    [-1, 1].forEach(s => { F.cubuk('tahta', [s * (W + 0.12), yn - 0.08, 0], [0, uc + 0.10, 0], 0.22, 0.46, MES2, 0.02); }); F.k('tahta', 0, yn - 0.02, 0, 2 * W, 0.2, 0.40, MES, 0.02).k('tahta', 0, yn + 0.18, 0.15, 0.17, 0.62, 0.06, MES, 0.012);
    F.g('tas', torna([[1.0, -0.06], [1.17, -0.06], [1.20, 0.02], [1.15, 0.10], [1.02, 0.12], [0.98, 0.04]], 44), yer(0, 15.85, 0.16, PI / 2), '#c3b79f'); F.g('ipirinc', halka(0.965, 0.025, 44, 8), yer(0, 15.85, 0.27, PI / 2), '#a8843c');
    F.g('demir', torna([[0.05, 0], [0.06, 0.12], [0.02, 0.2], [0.02, 0.9], [0, 0.95]], 8), yer(0, uc + 0.08, 0), '#33302e');
  }
  function kadran() {      // saatin yüzü: kemik rengi, Roma rakamları, gece içeriden aydınlanır
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = Sekil.rastgele(5); const g = x.createRadialGradient(n / 2, n / 2, 20, n / 2, n / 2, n / 2); g.addColorStop(0, '#f6ecd0'); g.addColorStop(0.75, '#eadcb6'); g.addColorStop(1, '#c4ad7c'); x.fillStyle = g; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.fill();
    x.translate(n / 2, n / 2); x.strokeStyle = '#2b1d12'; x.lineWidth = 5; [248, 178].forEach(q => { x.beginPath(); x.arc(0, 0, q, 0, 7); x.stroke(); }); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * PI / 30); x.fillStyle = '#2b1d12'; x.fillRect(-(i % 5 ? 1.5 : 5), -246, i % 5 ? 3 : 10, i % 5 ? 10 : 18); x.restore(); }
    x.fillStyle = '#2b1d12'; x.font = 'bold 48px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { x.save(); x.rotate(i * PI / 6); x.translate(0, -204); x.fillText(t, 0, 0); x.restore(); });
    x.font = 'italic 30px Georgia'; x.fillText('Cadılar Saati', 0, 74); x.beginPath(); x.arc(0, -78, 34, 0.6, 5.4); x.arc(14, -78, 26, 5.1, 0.9, true); x.fill(); for (let i = 0; i < 380; i++) { x.fillStyle = `rgba(70,45,20,${r() * 0.10})`; x.beginPath(); x.arc((r() - 0.5) * n, (r() - 0.5) * n, r() * 14, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const saat = { g: null, akrep: null, yelkovan: null, m: null };
  function saatKur(scene) {
    const g = saat.g = new T.Group(); g.name = 'saat'; g.position.set(0, 15.85, 18.25 + 0.20); const t = kadran(); saat.m = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new T.Color(1, 0.82, 0.5), emissiveIntensity: 0.25, roughness: 0.6 }); saat.m.defines = { ...saat.m.defines, ZACIK: 1 };
    const y = new T.Mesh(new T.CircleGeometry(0.96, 48), saat.m); y.receiveShadow = true; g.add(y); const km = new T.MeshStandardMaterial({ color: 0x15110e, roughness: 0.5, metalness: 0.6 }); km.defines = { ...km.defines, ZACIK: 1 };
    const kol = (L, w) => { const s = uzat([[-w * 0.4, -0.12], [w * 0.4, -0.12], [w, L * 0.55], [w * 0.35, L * 0.62], [0, L], [-w * 0.35, L * 0.62], [-w, L * 0.55]], 0.014, 0.003); const m = new T.Mesh(s, km); m.castShadow = true; return m; }; saat.akrep = kol(0.52, 0.055); saat.yelkovan = kol(0.80, 0.036); saat.akrep.position.z = 0.03; saat.yelkovan.position.z = 0.05; g.add(saat.akrep, saat.yelkovan); const p = new T.Mesh(kure([0.05, 0.05, 0.03], 12, 8), km); p.position.z = 0.06; g.add(p); scene.add(g);
  }
  // kalan süre: yelkovan her turda bir devir atar, tam on ikide tur biter
  function saatAyarla(oran) { if (!saat.g) return; saat.yelkovan.rotation.z = oran * PI * 2; saat.akrep.rotation.z = oran * PI / 6; }

  function catiUstu(k) {
    zemin(k, 'saltasi', DAM, -DX + 0.3, DX - 0.3, -DZ + 0.3, DZ - 0.3, [H.CATI_DELIK, [-2, 2, -DZ, -16.6]], '#a59c8e');
    // bacanın çatıdaki bölümü: tuğla gövde, taş şapka, iki toprak külah
    const F = k.ic(0, 0, -17.3), w = 4, d = 1.4, h = 2.6; [[0, d / 2, 0, w], [0, -d / 2, PI, w], [w / 2, 0, PI / 2, d], [-w / 2, 0, -PI / 2, d]].forEach(([x, z, a, e]) => doldur(F.ic(x, 0, z, a), 'tugla', -e / 2, e / 2, DAM - 0.1, DAM + h - 0.1, [], '#d3bfae', { u: x + z, en: 2 })); F.k('tas', 0, DAM + h - 0.12, 0, w + 0.24, 0.13, d + 0.22, '#a89d8a', 0.03).k('tas', 0, DAM, 0, w + 0.14, 0.14, d + 0.12, '#998e7c', 0.03);
    [-1.05, 1.05].forEach(x => F.g('kiremit', torna([[0.20, 0], [0.30, 0], [0.31, 0.06], [0.25, 0.12], [0.21, 0.52], [0.27, 0.60], [0.27, 0.68], [0.20, 0.68], [0.17, 0.2]], 18), yer(x, DAM + h, 0), '#b06a48'));
    // kapağın çevresi
    { const [a, b, c, d2] = H.CATI_DELIK; [[(a + b) / 2, c - 0.08, b - a + 0.32, 0.16], [(a + b) / 2, d2 + 0.08, b - a + 0.32, 0.16], [a - 0.08, (c + d2) / 2, 0.16, d2 - c], [b + 0.08, (c + d2) / 2, 0.16, d2 - c]].forEach(q => k.k('tahta', q[0], DAM - 0.42, q[1], q[2], 0.50, q[3], MES, 0.015)); }
  }

  // ================= İç mekân =================
  const ICR = { m: '#eadfc6', sol: '#8c7a8e', orta: '#c3b491', sag: '#8a9a8c' };
  function icCephe(k, ad) {
    const Y = YUZ[ad], F = Y.ic(k), L = Y.Li, bs = bosluk(ad, Y.i), u = ad.length * 2.3;
    // mutfak: dizde taş, üstü kireç sıva, dikmeler
    doldur(F, 'imoloz', -L, L, 0, 1.12, bs, '#e6dccb', { en: 3, u }); doldur(F, 'isiva', -L, L, 1.12, T1, bs, ICR.m, { en: 4, u }); for (const [a, b] of parcala(-L, L, 1.10, 1.24, bs)) F.k('icila', (a + b) / 2, 1.10, 0.025, b - a, 0.13, 0.07, '#6b4a30', 0.012);
    for (const [a, b] of parcala(-L, L, 6.02, 6.30, bs)) F.k('icila', (a + b) / 2, 6.04, 0.05, b - a, 0.26, 0.10, '#5a3f2a', 0.014);
    for (let t = -L + 0.12; t <= L; t += (2 * L - 0.24) / (L > 20 ? 10 : 8)) if (!bs.some(q => q.y1 < 6 && t > q.t1 - 0.16 && t < q.t2 + 0.16)) F.k('icila', t, 1.2, 0.02, 0.22, T1 - 1.3, 0.09, '#5f432c', 0.014);
    // üst kat: ahşap lambri + yıllanmış sıva; her odanın kendi rengi
    const dilim = L > 20 ? [[-24, -5.85, Y.i > 0 ? 'sol' : 'sag'], [-6, 6, 'orta'], [5.85, 24, Y.i > 0 ? 'sag' : 'sol']] : [[-18, 18, ad]];
    dilim.forEach(([a, b, o]) => { doldur(F, 'isiva', a, b, K1 + 1.1, T2, bs, ICR[o], { en: 4, u: u + 5 }); lambri(F, a, b, bs); }); bs.forEach(b => icKasa(F, b));
  }
  function lambri(F, a, b, bs, c = '#5e4430') {
    for (const [p, q] of parcala(a, b, K1, K1 + 1.1, bs)) { F.q('icila', [p, K1, 0.012], [q - p, 0, 0], [0, 1.06, 0], '#4d3625', { cevir: false, oyna: 0 }).k('icila', (p + q) / 2, K1, 0.024, q - p, 0.17, 0.046, c, 0.008).k('icila', (p + q) / 2, K1 + 1.02, 0.03, q - p, 0.08, 0.075, c, 0.014); const n = max(1, round((q - p) / 0.82)); for (let i = 0; i <= n; i++) F.k('icila', min(q - 0.045, max(p + 0.045, p + (q - p) * i / n)), K1 + 0.17, 0.02, 0.09, 0.85, 0.036, c, 0.006); for (let i = 0; i < n; i++) F.k('icila', p + (q - p) * (i + 0.5) / n, K1 + 0.29, 0.014, (q - p) / n - 0.24, 0.60, 0.022, '#6b4e36', 0.010); }
  }
  const icKasa = (F, b) => { const w = b.t2 - b.t1, cx = (b.t1 + b.t2) / 2, h = b.y2 - b.y1; if (b.tur === 'kapi') { [-1, 1].forEach(s => F.k('icila', cx + s * (w / 2 + 0.12), 0, 0.03, 0.24, h + 0.02, 0.12, '#5a3f2a', 0.016)); F.k('icila', cx, h, 0.04, w + 0.6, 0.30, 0.15, '#51371f', 0.02); return; } [-1, 1].forEach(s => F.k('icila', cx + s * (w / 2 + 0.06), b.y1 - 0.02, 0.02, 0.14, h + 0.10, 0.06, '#664a32', 0.010)); F.k('icila', cx, b.y2, 0.025, w + 0.34, 0.15, 0.07, '#664a32', 0.012); if (b.y1 > 0.1 && b.tur !== 'balkon') F.k('icila', cx, b.y1 - 0.06, 0.05, w + 0.40, 0.06, 0.16, '#6e5036', 0.014); };
  // üst katın ara duvarları: iki yüzü, kapı boşlukları
  function araDuvar(k) {
    [-1, 1].forEach(s => { const bs0 = [[-1.5, 1.5, K1, 10.5], [10, 13, K1, 10.5]]; [[s * 5.85, -s, 'orta'], [s * 6.15, s, s < 0 ? 'sol' : 'sag']].forEach(([x, yon, o]) => { const F = k.ic(x, 0, 0, yon > 0 ? PI / 2 : -PI / 2), g = yon > 0 ? -1 : 1, bs = bs0.map(([a, b, c, d]) => ({ t1: min(g * a, g * b), t2: max(g * a, g * b), y1: c, y2: d })); doldur(F, 'isiva', -Z, Z, K1 + 1.1, T2, bs, ICR[o], { en: 4, u: x }); lambri(F, -Z, Z, bs); bs.forEach(b => { sove(F, b, 'icila', '#5a4029', 0.15); const w = b.t2 - b.t1, cx = (b.t1 + b.t2) / 2, h = b.y2 - b.y1; [-1, 1].forEach(q => F.k('icila', cx + q * (w / 2 + 0.07), K1, 0.03, 0.18, h + 0.02, 0.07, '#5a4029', 0.012).k('icila', cx + q * (w / 2 + 0.07), K1, 0.04, 0.22, 0.26, 0.09, '#523921', 0.014)); F.k('icila', cx, b.y2, 0.035, w + 0.42, 0.20, 0.09, '#523921', 0.016).k('icila', cx, b.y2 + 0.20, 0.05, w + 0.56, 0.05, 0.13, '#5a4029', 0.012); }); }); });
  }
  function icYapi(k) {
    // mutfak zemini: yıllarca basılmaktan parlamış iri taşlar; üst katta tahta döşeme
    zemin(k, 'isaltasi', 0, -X, X, -Z, Z, [H.BOD_DELIK], '#a89d8d'); H.DIREK.forEach(([x, z]) => { k.k('itas', x, 0, z, 0.50, 0.30, 0.50, '#9d9382', 0.05).k('icila', x, 0.28, z, 0.36, T1 - 0.74, 0.36, '#5b412b', 0.04, { oyna: 0.05 }).k('icila', x, T1 - 0.74, z, 0.46, 0.10, 0.46, '#4e3622', 0.02).k('icila', x, T1 - 0.64, z, 0.42, 0.20, 0.90, '#543b26', 0.04); });
    [-8, 8].forEach(x => { for (let z = -18; z < 17.9; z += 6) k.k('icila', x, T1 - 0.46, z + 3, 0.33, 0.36, 5.994, '#5b412b', 0.02); });
    tavan(k, 'itahta', T1, -X, X, -Z, Z, H.UST_DELIK, '#8d6f50'); const ud = del(H.UST_DELIK); for (let z = -17.5; z < 17.9; z += 0.875) for (const [a, b] of parcala(-X, X, z - 0.07, z + 0.07, ud.map(q => ({ ...q, t1: q.t1 - 0.1, t2: q.t2 + 0.1, y1: q.y1 - 0.12, y2: q.y2 + 0.12 }))).filter((q, i, A) => A.findIndex(r => abs(r[0] - q[0]) < 0.01) === i)) { const D = [a, ...[-8, 8].filter(x => x > a && x < b), b]; for (let i = 0; i < D.length - 1; i++) k.k('icila', (D[i] + D[i + 1]) / 2, T1 - 0.12, z, D[i + 1] - D[i] - 0.01, 0.125, 0.13, '#67492f', 0.010, { oyna: 0.12 }); }
    tavan(k, 'itahta', T2, -X, X, -Z, Z, [H.CATI_DELIK], '#7f644a'); for (let x = -23.4; x < 23.9; x += 0.9) if (abs(abs(x) - 6) > 0.25) for (const [a, b] of [[-18, -9.16], [-8.84, 8.84], [9.16, 18]]) { if (x > 15.8 && x < 18.2 && a < -14 && b > -14) continue; k.k('icila', x, T2 - 0.12, (a + b) / 2, 0.12, 0.125, b - a, '#5c4129', 0.010, { oyna: 0.12 }); }
    [-9, 9].forEach(z => [[-24, -6.15], [-5.85, 5.85], [6.15, 24]].forEach(([a, b]) => k.k('icila', (a + b) / 2, T2 - 0.42, z, b - a, 0.32, 0.31, '#52391f', 0.02)));
    // üst katın döşemesi: delikler çevresinde tek tek tahtalar
    const [o1, o2] = H.UST_DELIK; [[-24, o2[0], -18, 18], [o2[0], o2[1], -18, o2[2]], [o2[0], o2[1], o2[3], 18], [o2[1], -6.15, -18, 18], [-6.15, o1[0], -18, 18], [o1[0], o1[1], -18, o1[2]], [o1[0], o1[1], o1[3], 18], [o1[1], 6.15, -18, 18], [6.15, 24, -18, 18]].forEach(([a, b, c, d], i) => Alet.doseme(k, K1, a, b, c, d, i < 4 ? '#8a6544' : i < 8 ? '#93704e' : '#6f5138', 'idoseme', 0.21));
    [o1, o2].forEach(([a, b, c, d], i) => { [[(a + b) / 2, c, b - a, 0], [(a + b) / 2, d, b - a, PI], [a, (c + d) / 2, d - c, PI / 2], [b, (c + d) / 2, d - c, -PI / 2]].forEach(([x, z, w, ry]) => { const F = k.ic(x, 0, z, ry); F.k('icila', 0, T1 - 0.02, 0.012, w, K1 - T1 + 0.03, 0.024, '#5a4029', 0.006); }); });
    { const F = k.ic(0, 0, 0); H.CATI_DELIK && [[17, -14, 2, 0], [17, -12, 2, PI], [16, -13, 2, PI / 2], [18, -13, 2, -PI / 2]].forEach(([x, z, w, ry]) => F.ic(x, 0, z, ry).k('icila', 0, T2 - 0.02, 0.012, w, 0.46, 0.024, '#5a4029', 0.006)); }
    // çatıya çıkan merdiven
    { const F = k.ic(17, K1, -13.95, 0, 0.0), h = DAM - K1 + 0.25; [-0.42, 0.42].forEach(x => F.cubuk('icila', [x, 0, 0.95], [x, h, 0.08], 0.09, 0.055, '#6b4c32', 0.01)); for (let i = 1; i < 20; i++) { const t = i / 20; F.cubuk('icila', [-0.42, h * t, 0.95 - 0.87 * t], [0.42, h * t, 0.95 - 0.87 * t], 0.045, 0.032, '#7a5a3c', 0.008); } }
    // baca gövdesi (üst kat)
    { const F = k.ic(0, 0, -17.3); [[0, 0.7, 0, 4], [2, 0, PI / 2, 1.4], [-2, 0, -PI / 2, 1.4]].forEach(([x, z, a, e]) => doldur(F.ic(x, 0, z, a), 'itugla', -e / 2, e / 2, K1, T2, [], '#cdb29c', { u: x, en: 2 })); F.k('itas', 0, K1, 0, 4.16, 0.22, 1.52, '#8f8574', 0.03).k('icila', 0, K1 + 1.5, 0.75, 4.3, 0.12, 0.20, '#4d3521', 0.02); }
    bodrum(k);
  }
  function bodrum(k) {
    const y0 = BY, y1 = -0.4; zemin(k, 'isaltasi', y0, B.x0, B.x1, B.z0, B.z1, [], '#7f786c'); tavan(k, 'itahta', y1, B.x0, B.x1, B.z0, B.z1, [H.BOD_DELIK], '#5b4634');
    [[(B.x0 + B.x1) / 2, B.z0, 0, B.x1 - B.x0], [(B.x0 + B.x1) / 2, B.z1, PI, B.x1 - B.x0], [B.x0, (B.z0 + B.z1) / 2, PI / 2, B.z1 - B.z0], [B.x1, (B.z0 + B.z1) / 2, -PI / 2, B.z1 - B.z0]].forEach(([x, z, a, w], i) => { const F = k.ic(x, 0, z, a); doldur(F, 'imoloz', -w / 2, w / 2, y0, y1, [], '#b9ad9b', { en: 3, u: i * 5 });
      // kör kemerler: duvara gömülü taş kaburgalar (rafların arkasında kalan taşlar konmaz, yoksa raf tahtasından dışarı çıkar)
      const rf = [[-8, -3, 3], [-1, 6, 3.6], [-14, -4, 3.6]][i], arka = (lx, y) => { if (!rf) return false; const c = i === 0 ? x + lx : i === 1 ? x - lx : z - lx; return c > rf[0] - 0.22 && c < rf[1] + 0.22 && y < y0 + rf[2] - 0.05; };
      const n = round(w / 6); for (let j = 0; j < n; j++) { const c = -w / 2 + (j + 0.5) * w / n, R = w / n * 0.40; for (let q = 0; q < 13; q++) { const t = PI * (q + 0.5) / 13; if (!arka(c + cos(t) * R, y0 + 2.2 + sin(t) * R * 0.78)) F.k('itas', c + cos(t) * R, y0 + 2.2 + sin(t) * R * 0.78 - 0.14, 0.02, PI * R / 13 + 0.02, 0.28, 0.07, tasR(), 0.02, { rz: t - PI / 2 }); } [-1, 1].forEach(s => { for (let q = 0; q < 5; q++) if (!arka(c + s * R, y0 + q * 0.44 + 0.2)) F.k('itas', c + s * R, y0 + q * 0.44, 0.02, q % 2 ? 0.34 : 0.28, 0.43, 0.07, tasR(), 0.02); }); } });
    // merdiven boşluğunun taş kenarları
    { const [a, b, c, d] = H.BOD_DELIK; [[(a + b) / 2, c, b - a, 0], [(a + b) / 2, d, b - a, PI], [a, (c + d) / 2, d - c, PI / 2], [b, (c + d) / 2, d - c, -PI / 2]].forEach(([x, z, w, ry]) => k.ic(x, 0, z, ry).k('itas', 0, -0.42, 0.012, w, 0.43, 0.024, '#8f8676', 0.01)); }
  }
  // balkon: konsollar, tahta döşeme
  function balkon(k) {
    for (let i = 0; i < 26; i++) k.k('tahta', 0, K1 - 0.06, 18.45 + (i + 0.5) * 0.098, 8, 0.058, 0.093, '#75603f', 0.006, { oyna: 0.14 }); [-3.4, -1.15, 1.15, 3.4].forEach(x => k.k('tahta', x, T1, 19.7, 0.20, 0.34, 2.6, MES, 0.02)); k.k('tahta', 0, T1 + 0.02, 20.92, 8, 0.36, 0.14, MES, 0.02);
    [-3.4, 3.4].forEach(x => { const P = []; for (let i = 0; i <= 8; i++) { const a = PI / 2 * i / 8; P.push([x, T1 - 1.35 + sin(a) * 1.35, 18.46 + (1 - cos(a)) * 1.35]); } k.g('tahta', boru(P, 0.085, { seg: 8, adim: 12 }), null, MES2); });
  }

  // ================= Kurulum =================
  // Bölgeler: içerinin odaları, cepheler, çatı, bahçe parçaları ayrı takımlar olur (görünmeyen hiç çizilmesin)
  const bolge = (x, y, z) => {
    if (y < -0.39 && z < 4.1) return 'bod'; const ic = abs(x) < DX - 0.02 && abs(z) < DZ - 0.02;
    if (ic) return y >= DAM - 0.02 ? 'cati' : y > T1 + 0.2 ? 'u' + (x < -6 ? 's' : x > 6 ? 'g' : 'o') + (z < 0 ? 0 : 1) : 'm' + (x < -8 ? 0 : x < 8 ? 1 : 2) + (z < 0 ? 0 : 1);
    if (abs(x) < 26.3 && abs(z) < 21.3 && y > -0.2) return y > 13 && abs(x) < 23 ? 'cati' : z > DZ - 0.05 && abs(x) < 25.9 ? 'don' : z < -DZ + 0.05 && abs(x) < 25.9 ? 'dar' : x < 0 ? 'dso' : 'dsa';
    return 'b' + (x < -14 ? 0 : x < 14 ? 1 : 2) + (z < 0 ? 0 : z < 27 ? 1 : 2);
  };
  let grup = null, M = {}; const TAKIM = {}, LAMBA = [];
  function kur(scene) {
    M = Alet.malzemeler(); const t = new Torba(), k = new Kalem(t); ['on', 'arka', 'sol', 'sag'].forEach(a => { disCephe(k, a); icCephe(k, a); });
    [[-24.4, 18.4, 17.4], [24.4, 18.4, 17.4], [24.4, -18.4, 16], [-24.4, -18.4, 16]].forEach(([x, z, h], i) => kule(k, x, z, h, i)); alinlik(k); catiUstu(k); icYapi(k); araDuvar(k); balkon(k);
    if (typeof Mobilya !== 'undefined') Mobilya.kur(k, scene, LAMBA); if (typeof Avlu !== 'undefined') Avlu.kur(k, scene, LAMBA); if (typeof Dekor !== 'undefined') Dekor.kur(k, ACIK);
    grup = new T.Group(); grup.name = 'konak'; grup.userData.sabit = 1; t.bitir(grup, M, { bol: bolge }); scene.add(grup); for (const c of grup.children) { TAKIM[c.name] = c; const b = c.userData.kutu = new T.Box3(); c.children.forEach(m => { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); }); }
    { const g = new T.PlaneGeometry(0.36, 0.98), m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.35, 0.5), toneMapped: false }), kulePen.length); kulePen.forEach((q, i) => m.setMatrixAt(i, q)); m.name = 'kulePen'; m.frustumCulled = false; scene.add(m); kulePenM = m; }
    saatKur(scene); golgeKabugu(scene);
  }
  // Yalnız gölge düşüren kabuk: taşıyıcı duvarların ve döşemelerin içinden geçer, ek yerlerinden güneş sızmaz
  function golgeKabugu(scene) {
    const Y = new Set(['tugla', 'siva', 'tahtaZemin', 'tasZemin', 'cati']), P = [], I = []; for (const q of H.KUTULAR) { if (!Y.has(q.m) || abs(q.x0 + q.x1) / 2 > 25 || abs(q.z0 + q.z1) / 2 > 19) continue; const a = [q.x0, q.y0, q.z0], b = [q.x1, q.y1, q.z1], e = [0, 1, 2].map(i => b[i] - a[i]), ince = e.indexOf(min(...e)); if (e[ince] > 1.2) continue; for (let i = 0; i < 3; i++) { const s = i === ince ? min(0.07, e[i] / 2 - 0.02) : -0.07; a[i] += s; b[i] -= s; }
      const n = P.length / 3; for (let i = 0; i < 8; i++) P.push(i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]); [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5].forEach(v => I.push(n + v)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, shadowSide: T.DoubleSide })), G = new T.Group(); m.castShadow = true; m.layers.mask = 1 << Gorsel.GK; m.matrixAutoUpdate = false; G.name = 'golgeKabugu'; G.userData.sabit = 1; G.add(m); scene.add(G);
  }
  // Bahçenin ışık haritası (192 m × 192 m): kırmızı = göğü ne kadar görür, mavi = geceleyin yanan lambalar
  function isikHaritasi() {
    const n = 768, o = 192 / n, D = new Uint8Array(n * n * 4), lam = H.SUS_HEDEF.filter(s => s.tip === 'direkFener' || (s.tip === 'fener' && (abs(s.x) > 24.4 || abs(s.z) > 18.4))).map(s => [s.x, s.z, s.tip === 'fener' ? 1.15 : 1]);
    const kutuUz = (x, z, a, b, c, d) => Math.hypot(max(a - x, 0, x - b), max(c - z, 0, z - d));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * o - 96, z = (j + 0.5) * o - 96, k = (j * n + i) * 4; if (abs(x) > 52 || z < -34 || z > 56) { D[k] = D[k + 1] = 255; continue; }
      let r = 1 - 0.42 * Math.exp(-kutuUz(x, z, -DX, DX, -DZ, DZ) / 2.2); const ic = (a, b, c, d, v, yum = 0.9) => { const m = min(x - a, b - x, z - c, d - z); if (m > -yum) r = min(r, 1 + (v - 1) * min(1, max(0, (m + yum) / (2 * yum)))); };
      ic(-2.6, 2.6, 37, 41.7, 0.16); ic(26, 33.8, 28, 36, 0.34, 1.6); ic(-37.9, -28.1, 0.1, 11.9, 0.86); if (x > -7.3 && x < -4.7 && z > 35 && z < 37) r = min(r, 0.75); const m2 = Math.hypot(x - H.MESE.x, z - H.MESE.z); if (m2 < 4.5) r = min(r, 0.62 + 0.085 * m2);
      let l = 0; for (const [a, b, g] of lam) { const d2 = (x - a) ** 2 + (z - b) ** 2; if (d2 < 130) l += g * 2.4 / (d2 + 3.2) * (1 - d2 / 130); } D[k] = round(255 * Math.sqrt(max(0, r))); D[k + 1] = 255; D[k + 2] = round(255 * Math.sqrt(min(1, l))); D[k + 3] = 0; }
    const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  let kulePenM = null;
  // Bölünmüş takım (Alet.Torba): hal 0 gizli (yalnız gölgesi) · 1 yakın (ayrıntılı) · 2 uzak (sade)
  function takim(g, hal) { const u = g.userData; if (u.hal === hal) return; u.hal = hal; const G5 = 1 << Gorsel.GK, go = u.golgesiz ? 0 : G5; for (const o of u.H) o.layers.mask = hal ? 1 : go; for (const o of u.U) o.layers.mask = hal === 2 ? 1 : go; for (const o of u.N) o.layers.mask = hal === 1 ? 1 : 0; }
  return { kur, takim, isikHaritasi, TAKIM, ACIK, LAMBA, doldur, zemin, tavan, sove, tasR, MES, MES2, saat, saatAyarla, bolge, gece(v) { if (kulePenM) kulePenM.material.color.setRGB(0.35 + 2.4 * v, 0.2 + 1.3 * v, 0.08 + 0.5 * v); if (saat.m) saat.m.emissiveIntensity = 0.12 + 0.95 * v; }, get grup() { return grup; }, calilar(r) { if (typeof Avlu !== 'undefined') Avlu.calilar(r); } };
})();
