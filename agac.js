// =============================================================
// Kümes Soygunu - AĞAÇLAR: meşe, ceviz, kavak, elma, çam ve çalılar.
//  1) Yapraklar gerçekten 3 boyutlu sürgünler olarak kurulup açılışta resme (renk + yüzey yönü) çevrilir.
//  2) Dallar, taçtaki ışığa doğru adım adım büyür: her ağacın iskeleti kendine özgüdür.
//  3) Gövde, kökler ve kalın dallar tek parça yüzeydir; birbirine yumuşakça karışır.
//  4) Güneşin yaprakların arasından ne kadar geçtiği altı yön için hesaplanır: tacın içi gölgeli, kenarı ışıklıdır.
//  5) Uzaktaki ağaçlar, aynı ağacın sekiz yandan çekilmiş ışıklandırılabilir resimleridir: tepelerde gerçek orman.
// =============================================================

const Agac = (() => {
  const T = THREE, { floor, ceil, round, abs, min, max, hypot, sin, cos, sqrt, pow, exp, atan2, PI } = Math, IKI = PI * 2;
  const kis = (x, a, b) => max(a, min(b, x)), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, ara = (a, b, t) => a + (b - a) * t;
  const boyla = v => { const l = 1 / (hypot(v[0], v[1], v[2]) || 1); return [v[0] * l, v[1] * l, v[2] * l]; }, capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const TAB = (() => { const r = Sekil.rastgele(911), t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = r(); return t; })(), hz = (x, y, z) => TAB[(x * 73 + y * 1931 + z * 3167) & 4095];
  function g3(x, y, z) { const X = floor(x), Y = floor(y), Z = floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const k = (a, b, c) => hz(X + a, Y + b, Z + c); return ara(ara(ara(k(0, 0, 0), k(1, 0, 0), u), ara(k(0, 1, 0), k(1, 1, 0), u), v), ara(ara(k(0, 0, 1), k(1, 0, 1), u), ara(k(0, 1, 1), k(1, 1, 1), u), v), w); }

  // ================= 1) Yaprak resimleri =================
  const KARE = { mese: 0, kavak: 1, elma: 2, ceviz: 3, asma: 4, cali: 5, sarmasik: 6, cam: 7, misir: 8, duz: 9, domates: 10, egrelti: 11 }, SUT = 4, SAT = 3;
  const UV = {}; for (const ad in KARE) { const k = KARE[ad], u = (k % SUT) / SUT, v = 1 - (floor(k / SUT) + 1) / SAT, e = 0.0015; UV[ad] = [u + e, v + e, u + 1 / SUT - e, v + 1 / SAT - e]; } { const d = UV.duz, m = [(d[0] + d[2]) / 2, (d[1] + d[3]) / 2]; UV.duz = [m[0] - 0.004, m[1] - 0.004, m[0] + 0.004, m[1] + 0.004]; }
  // yarım dış çizgi: [yan, boy] (boy 0 sap, 1 uç)
  const DIS = {
    mese: [[0, 0], [0.045, 0.06], [0.13, 0.12], [0.19, 0.19], [0.13, 0.25], [0.11, 0.28], [0.23, 0.35], [0.30, 0.425], [0.19, 0.475], [0.17, 0.50], [0.30, 0.575], [0.345, 0.655], [0.22, 0.69], [0.20, 0.72], [0.27, 0.785], [0.25, 0.855], [0.14, 0.885], [0.13, 0.91], [0.10, 0.97], [0, 1]],
    kavak: [[0, 0], [0.20, 0.015], [0.36, 0.08], [0.41, 0.19], [0.36, 0.36], [0.26, 0.54], [0.15, 0.73], [0.06, 0.89], [0, 1]],
    elma: [[0, 0], [0.10, 0.05], [0.20, 0.16], [0.265, 0.32], [0.275, 0.48], [0.23, 0.65], [0.14, 0.82], [0.05, 0.95], [0, 1]],
    ceviz: [[0, 0], [0.10, 0.06], [0.17, 0.20], [0.195, 0.38], [0.175, 0.58], [0.12, 0.77], [0.04, 0.94], [0, 1]],
    asma: [[0, 0], [0.16, -0.13], [0.33, -0.12], [0.44, 0.0], [0.38, 0.10], [0.36, 0.14], [0.56, 0.25], [0.60, 0.36], [0.42, 0.42], [0.33, 0.45], [0.42, 0.58], [0.38, 0.68], [0.20, 0.72], [0.10, 0.86], [0, 1]],
    cali: [[0, 0], [0.13, 0.10], [0.22, 0.30], [0.23, 0.50], [0.17, 0.72], [0.07, 0.92], [0, 1]],
    sarmasik: [[0, 0], [0.20, -0.10], [0.40, -0.02], [0.36, 0.14], [0.30, 0.24], [0.40, 0.40], [0.30, 0.50], [0.17, 0.66], [0, 1]],
    domates: [[0, 0], [0.14, 0.08], [0.24, 0.20], [0.18, 0.28], [0.28, 0.40], [0.20, 0.48], [0.24, 0.60], [0.14, 0.70], [0.12, 0.82], [0, 1]],
  };
  const DISN = {}; const disAl = ad => (DISN[ad] ??= (() => { const P = DIS[ad], S = [], n = P.length - 1, k = max(2, round(26 / n)); for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k, h = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); S.push([max(0, h(0)), h(1)]); } } S.push([0, 1]); return S; })());
  class Cizim {
    constructor() { this.p = []; this.n = []; this.y = []; this.c = []; this.i = []; this.s = 0; }
    k(p, n, w, t, z, tur, c) { this.p.push(...p); this.n.push(...n); this.y.push(w, t, z, tur); this.c.push(...c); return this.s++; }
    // a: sapın ucuna giden yön · n: üst yüzün yönü · boy · kat: orta damardan katlanma · kiv: ucunun sarkması
    yaprak(ad, p, a, n, boy, c, z, { kat = 0.30, kiv = 0.35, dal = 0.05, en = 1 } = {}) {
      a = boyla(a); let d = nokta(n, a); n = boyla([n[0] - a[0] * d, n[1] - a[1] * d, n[2] - a[2] * d]); const s = capraz(a, n), S = disAl(ad), N = S.length - 1, b0 = this.s;
      const F = (w, t) => boy * (kat * abs(w) - kiv * t * t * 0.5 + dal * sin(t * 15 + z * 40) * abs(w) * 2), yer = (w, t) => { const f = F(w, t); return [p[0] + a[0] * t * boy + s[0] * w * boy + n[0] * f, p[1] + a[1] * t * boy + s[1] * w * boy + n[1] * f, p[2] + a[2] * t * boy + s[2] * w * boy + n[2] * f]; };
      const nor = (w, t, y) => { const e = 0.02, ft = (F(w, t + e) - F(w, t - e)) / (2 * e * boy), fw = (F(w + y * e + y * 0.01, t) - F(w + y * 0.01, t)) / (e * boy) * y; return boyla([n[0] - a[0] * ft - s[0] * fw, n[1] - a[1] * ft - s[1] * fw, n[2] - a[2] * ft - s[2] * fw]); };
      for (const y of [-1, 1]) { const b = this.s; for (let i = 0; i <= N; i++) { const w = S[i][0] * en, t = S[i][1], tm = kis(i / N, 0, 1); this.k(yer(0, tm), nor(0, tm, y), 0, tm, z, 0, c); this.k(yer(w * y, t), nor(w * y, t, y), w * y, t, z, 0, c); } for (let i = 0; i < N; i++) { const q = b + i * 2; this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
      return b0;
    }
    // ince dal: kameraya dönük şerit yerine küçük prizma
    dal(P, r0, r1, c, tur = 1) { const n = P.length - 1; let o = [0, 0, 1]; const b = this.s; for (let i = 0; i <= n; i++) { const a = P[max(0, i - 1)], d = P[min(n, i + 1)], t = boyla([d[0] - a[0], d[1] - a[1], d[2] - a[2]]); const q = nokta(o, t); o = boyla([o[0] - t[0] * q, o[1] - t[1] * q, o[2] - t[2] * q]); const u = capraz(t, o), r = ara(r0, r1, i / n); for (let k = 0; k < 5; k++) { const e = k / 5 * IKI, x = cos(e), y = sin(e), m = [o[0] * x + u[0] * y, o[1] * x + u[1] * y, o[2] * x + u[2] * y]; this.k([P[i][0] + m[0] * r, P[i][1] + m[1] * r, P[i][2] + m[2] * r], m, k / 5, i / n, 0.5, tur, c); } } for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const p = b + i * 5 + k, q = b + i * 5 + (k + 1) % 5; this.i.push(p, q, p + 5, q, q + 5, p + 5); } }
    igne(p, d, l, g, c, z) { const s = boyla(capraz(d, [0, 0, 1])), b = this.s, n = boyla([s[0] * (z - 0.5), s[1] * (z - 0.5), 1]); this.k([p[0] - s[0] * g, p[1] - s[1] * g, p[2]], n, 0, 0, z, 2, c); this.k([p[0] + s[0] * g, p[1] + s[1] * g, p[2]], n, 1, 0, z, 2, c); this.k([p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], n, 0.5, 1, z, 2, c); this.i.push(b, b + 1, b + 2); }
    dort(x1, y1, x2, y2, c, tur) { const b = this.s, n = [0, 0, 1]; this.k([x1, y1, 0], n, 0, 0, 0.5, tur, c); this.k([x2, y1, 0], n, 1, 0, 0.5, tur, c); this.k([x2, y2, 0], n, 1, 1, 0.5, tur, c); this.k([x1, y2, 0], n, 0, 1, 0.5, tur, c); this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('aY', new T.Float32BufferAttribute(this.y, 4)); g.setAttribute('aR', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
  }
  // Kareler: −1..1; sürgünün sapı alt ortada (0, −1)
  const CIZ = {
    // ana sap + iki yana dallar; yapraklar sarmal dizilir. o: { ad, renk, boy, dal, yan, sik, uc, aci }
    surgun(C, r, o) {
      const ar = (a, b) => a + (b - a) * r(), DAL = o.dalR || [0.105, 0.080, 0.055], ana = t => [sin(t * 2.7 + 0.4) * 0.07 - 0.027, -1 + 1.62 * t, 0.10 * sin(t * 3.1)], A = []; for (let i = 0; i <= 12; i++) A.push(ana(i / 12)); C.dal(A, 0.020, 0.007, DAL);
      const Y = []; const yap = (p, d, u, k = 1) => { for (let q = 0; q < 7; q++) { const s = r() < 0.5 ? -1 : 1, e = capraz(d, [0, 0, 1]), a = boyla([d[0] * 0.55 + e[0] * s * ar(0.35, 1.1) + ar(-0.3, 0.3), d[1] * 0.55 + e[1] * s * ar(0.35, 1.1) + ar(-0.2, 0.3), ar(-0.45, 0.45)]), b = ar(...o.boy) * k, x = p[0] + a[0] * (b + (o.sap || 0)), y = p[1] + a[1] * (b + (o.sap || 0)); if (abs(x) > 0.95 || y > 0.95 || y < -0.97) continue; const n = boyla([ar(-0.65, 0.65), ar(-0.15, 0.75), ar(0.45, 1)]); let p0 = p; if (o.sap) { p0 = [p[0] + a[0] * o.sap, p[1] + a[1] * o.sap, p[2] + a[2] * o.sap]; C.dal([p, p0], 0.006, 0.004, [0.10, 0.12, 0.04]); } Y.push([p0, a, n, b]); break; } };
      for (let i = 0; i < o.dal; i++) { const t = 0.10 + 0.86 * i / (o.dal - 1), s = i % 2 ? 1 : -1, p = ana(t), e = s * ar(...o.aci) * (1 - t * 0.45), u = o.yan * ar(0.75, 1.1) * (1 - pow(t, 1.7) * 0.62) * (0.62 + 0.38 * min(1, t * 4)); let a = [sin(e), cos(e), ar(-0.35, 0.35)]; const P = [p]; let q = p; for (let j = 1; j <= 5; j++) { a = boyla([a[0], a[1] + 0.09, a[2] * 0.9 + ar(-0.08, 0.08)]); q = [q[0] + a[0] * u / 5, q[1] + a[1] * u / 5, q[2] + a[2] * u / 5]; P.push(q); } C.dal(P, 0.011, 0.005, DAL); const m = o.sik; for (let j = 0; j < m; j++) { const v = (j + 0.6) / m, k = v * 5, i0 = min(4, floor(k)), f = k - i0, w = [0, 1, 2].map(z => ara(P[i0][z], P[i0 + 1][z], f)); if (o.uc && v < o.uc && r() < 0.6) continue; yap(w, a, u, 0.72 + 0.28 * v); } for (let j = 0; j < (o.ucta ?? 3); j++) yap(P[5], a, u); }
      for (let j = 0; j < 6; j++) yap(ana(0.72 + 0.28 * j / 5), [0, 1, 0], 0.2);
      Y.forEach(([p, a, n, b]) => { const g = ar(0.80, 1.20), s = r(), c = o.renk.map((v, i) => v * g * (i === 0 ? 1 + (s - 0.5) * 0.35 : i === 2 ? 1 - (s - 0.5) * 0.3 : 1)); C.yaprak(o.ad, p, a, n, b, r() < (o.sari ?? 0.012) ? [0.20, 0.17, 0.034] : c, r(), { kat: ar(0.12, 0.42), kiv: ar(0.05, 0.55), dal: ar(0.02, 0.07) }); });
    },
    mese(C, r) { CIZ.surgun(C, r, { ad: 'mese', renk: [0.076, 0.118, 0.027], boy: [0.20, 0.30], dal: 12, yan: 0.84, sik: 6, uc: 0.30, ucta: 4, aci: [0.70, 1.25] }); },
    kavak(C, r) { CIZ.surgun(C, r, { ad: 'kavak', renk: [0.088, 0.132, 0.034], boy: [0.145, 0.215], dal: 13, yan: 0.70, sik: 6, ucta: 3, sap: 0.09, aci: [0.45, 0.95] }); },
    elma(C, r) { CIZ.surgun(C, r, { ad: 'elma', renk: [0.070, 0.112, 0.026], boy: [0.15, 0.235], dal: 14, yan: 0.80, sik: 7, ucta: 3, aci: [0.60, 1.25] }); },
    cali(C, r) { CIZ.surgun(C, r, { ad: 'cali', renk: [0.052, 0.088, 0.021], boy: [0.12, 0.19], dal: 16, yan: 0.84, sik: 9, ucta: 4, aci: [0.55, 1.45] }); CIZ.surgun(C, r, { ad: 'cali', renk: [0.060, 0.100, 0.023], boy: [0.12, 0.18], dal: 13, yan: 0.66, sik: 8, ucta: 3, aci: [0.35, 1.2] }); },
    ceviz(C, r) {      // tüysü yaprak: ortak sapta karşılıklı yaprakçıklar
      const ar = (a, b) => a + (b - a) * r(), ana = t => [sin(t * 2.4) * 0.06, -1 + 1.25 * t, 0.05 * sin(t * 3)]; const A = []; for (let i = 0; i <= 8; i++) A.push(ana(i / 8)); C.dal(A, 0.020, 0.011, [0.105, 0.085, 0.06]);
      const L = [[0.16, -1.25, 0.72], [0.24, 1.20, 0.76], [0.42, -1.02, 0.86], [0.52, 0.95, 0.86], [0.70, -0.72, 0.92], [0.78, 0.66, 0.90], [0.96, -0.22, 0.95], [1.0, 0.22, 0.86], [0.33, 0.62, 0.74], [0.60, -0.42, 0.78], [0.50, 0.10, 0.84]];
      L.forEach(([t, e, u], li) => { let p = ana(t), a = boyla([sin(e), cos(e), ar(-0.22, 0.32)]); const P = [p]; u *= 0.86; for (let j = 1; j <= 8; j++) { a = boyla([a[0] * 0.985, a[1] - 0.035 * abs(a[0]) + 0.01, a[2] - 0.02]); p = [p[0] + a[0] * u / 8, p[1] + a[1] * u / 8, p[2] + a[2] * u / 8]; P.push(p); } C.dal(P, 0.0085, 0.004, [0.12, 0.13, 0.045]); const g = ar(0.86, 1.14), c = [0.084 * g, 0.130 * g, 0.029 * g], ek = capraz(a, [0, 0, 1]); [3, 4.6, 6.2, 7.6].forEach((k, q) => { const i0 = floor(k), f = k - i0, w = [0, 1, 2].map(z => ara(P[i0][z], P[i0 + 1][z], f)); [-1, 1].forEach(s => { const d = boyla([a[0] * 0.60 + ek[0] * s, a[1] * 0.60 + ek[1] * s, ar(-0.25, 0.15)]), b = ar(0.235, 0.275) * (0.80 + 0.08 * q); if (abs(w[0] + d[0] * b) > 0.97 || w[1] + d[1] * b > 0.97) return; C.yaprak('ceviz', w, d, boyla([ar(-0.3, 0.3), ar(0.0, 0.4), 1]), b, c.map(v => v * ar(0.92, 1.08)), r(), { kat: 0.22, kiv: ar(0.15, 0.5) }); }); }); const uc = P[8]; if (abs(uc[0] + a[0] * 0.3) < 0.97 && uc[1] + a[1] * 0.3 < 0.97) C.yaprak('ceviz', uc, a, boyla([ar(-0.2, 0.2), 0.2, 1]), 0.29, c, r(), { kat: 0.22, kiv: 0.3 }); });
    },
    asma(C, r) { const ar = (a, b) => a + (b - a) * r(); C.dal([[0, -1, 0], [0.05, -0.5, 0], [-0.04, 0, 0.03], [0.02, 0.5, 0]], 0.020, 0.008, [0.12, 0.09, 0.05]); [[-0.12, -0.42, 2.5, 0.62], [0.16, -0.30, -2.3, 0.60], [-0.10, 0.0, 1.35, 0.74], [0.10, 0.12, -1.25, 0.72], [-0.02, 0.32, 0.45, 0.62], [0.05, 0.38, -0.5, 0.56], [0.0, -0.05, 0.1, 0.66]].forEach(([x, y, e, b], i) => { const a = [-sin(e), cos(e), ar(-0.15, 0.25)], p = [x * 1.1, y, i * 0.04]; C.dal([[0, y - 0.12, 0], p], 0.007, 0.005, [0.14, 0.13, 0.05]); const g = ar(0.85, 1.15); C.yaprak('asma', p, a, boyla([ar(-0.4, 0.4), ar(0, 0.4), 1]), b, [0.088 * g, 0.140 * g, 0.030 * g], r(), { kat: ar(-0.05, 0.22), kiv: ar(0.1, 0.4), dal: 0.06, en: 0.98 }); }); },
    sarmasik(C, r) { const ar = (a, b) => a + (b - a) * r(); for (let i = 0; i < 150; i++) { const e = r() * IKI, R = 0.80 * sqrt(r()), x = cos(e) * R, y = sin(e) * R, b = ar(0.20, 0.31), a = boyla([ar(-0.8, 0.8), -ar(0.3, 1), ar(-0.1, 0.3)]), g = ar(0.72, 1.25), t = i / 150; if (abs(x + a[0] * b) > 0.96 || abs(y + a[1] * b) > 0.96) continue; C.yaprak('sarmasik', [x, y, -0.35 + t * 0.7], a, boyla([ar(-0.45, 0.45), ar(-0.1, 0.55), 1]), b, [0.031 * g, 0.061 * g, 0.018 * g], r(), { kat: ar(0.02, 0.25), kiv: ar(0.1, 0.4), dal: 0.03 }); } },
    domates(C, r) { const ar = (a, b) => a + (b - a) * r(); C.dal([[0, -1, 0], [0.03, 0, 0.03], [-0.02, 0.7, 0]], 0.020, 0.010, [0.09, 0.13, 0.04]); for (let i = 0; i < 13; i++) { const t = i / 12, s = i % 2 ? 1 : -1, y = -0.75 + t * 1.35, e = s * ar(0.7, 1.25) * (1 - t * 0.6), d = boyla([sin(e), cos(e), ar(-0.2, 0.3)]); [0.18, 0.36].forEach((u, k) => { const p = [d[0] * u, y + d[1] * u, d[2] * u]; if (k) C.dal([[0, y, 0], p], 0.009, 0.006, [0.09, 0.13, 0.04]); const a = k ? d : boyla([d[0] + ar(-0.7, 0.7), d[1] + ar(-0.5, 0.5), 0.1]), b = ar(0.32, 0.46) * (k ? 1.1 : 0.8), g = ar(0.85, 1.15); if (abs(p[0] + a[0] * b) > 0.96 || p[1] + a[1] * b > 0.96) return; C.yaprak('domates', p, a, boyla([ar(-0.4, 0.4), 0.2, 1]), b, [0.058 * g, 0.100 * g, 0.026 * g], r(), { kat: 0.2, kiv: 0.5, dal: 0.09 }); }); } },
    cam(C, r) { const ar = (a, b) => a + (b - a) * r(), D = [[[0, -1, 0], [0.02, 0.62, 0]]]; for (let i = 0; i < 9; i++) { const t = i / 8, s = i % 2 ? 1 : -1, y = -0.72 + t * 1.15, e = s * ar(0.75, 1.05) * (1 - t * 0.35), u = 0.66 * (1 - t * 0.55) * ar(0.85, 1.1); D.push([[0, y, 0], [sin(e) * u, y + cos(e) * u, ar(-0.2, 0.2)]]); } D.forEach(([a, b], i) => { C.dal([a, b], i ? 0.012 : 0.022, 0.007, [0.10, 0.07, 0.045]); const L = hypot(b[0] - a[0], b[1] - a[1]), d = boyla([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), n = round(L * 150); for (let k = 0; k < n; k++) { const t = 0.10 + 0.92 * k / n, p = [ara(a[0], b[0], t), ara(a[1], b[1], t), ara(a[2], b[2], t)], q = (k % 2 ? 1 : -1) * ar(0.25, 0.95), z = ar(-0.5, 0.7), x = d[0] * cos(q) - d[1] * sin(q), y = d[0] * sin(q) + d[1] * cos(q), l = ar(0.17, 0.26), g = ar(0.7, 1.35); if (abs(p[0] + x * l) > 0.97 || p[1] + y * l > 0.97) continue; C.igne(p, boyla([x, y, z]), l, 0.0065, [0.034 * g, 0.056 * g, 0.022 * g], r()); } }); },
    egrelti(C, r) { const ar = (a, b) => a + (b - a) * r(), P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([sin(t * 1.5) * 0.10, -1 + 1.9 * t, 0.1 * sin(t * 3)]); } C.dal(P, 0.015, 0.004, [0.10, 0.12, 0.035]); for (let i = 3; i < 60; i++) { const t = i / 60, y = -1 + 1.9 * t, x0 = sin(t * 1.5) * 0.10, w = 0.70 * pow(sin(PI * min(1, 0.10 + t * 0.92)), 0.75) * (1 - t * 0.25); [-1, 1].forEach(s => { const e = s * (1.18 - t * 0.35), g = ar(0.85, 1.2), d = [sin(e), cos(e), ar(-0.1, 0.1)]; C.yaprak('ceviz', [x0, y, 0], d, boyla([0.15 * s, 0.2, 1]), max(0.05, w), [0.066 * g, 0.108 * g, 0.022 * g], r(), { kat: 0.15, kiv: 0.35, dal: 0.12, en: 0.52 }); }); } },
    misir(C) { C.dort(-1, -1, 1, 1, [0.105, 0.150, 0.034], 3); }, duz(C) { C.dort(-1, -1, 1, 1, [0.80, 0.80, 0.80], 4); },
  };
  const CIZ_V = 'attribute vec4 aY; attribute vec3 aR; varying vec4 vY; varying vec3 vR, vN; varying float vZ; void main() { vY = aY; vR = aR; vN = normal; vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
  const CIZ_F = /* glsl */`
varying vec4 vY; varying vec3 vR, vN; varying float vZ; uniform float zGec;
float h( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float g( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + 1.0 ), f.x ), f.y ); }
void main() {
	float w = abs( vY.x ), t = vY.y, z = vY.z; vec3 c = vR, n = normalize( vN ); float gec = 1.0, ao = mix( 0.50, 1.0, smoothstep( -0.45, 0.25, vZ ) ); bool ters = n.z < 0.0; if ( ters ) n = - n;
	if ( vY.w < 0.5 ) {      // yaprak: orta damar, yan damarlar, lekeler
		float ana = smoothstep( 0.020 * ( 1.25 - t ), 0.004, w ), s = ( t - w * 0.85 ) * 9.0, yan = smoothstep( 0.17, 0.02, abs( fract( s ) - 0.5 ) ) * smoothstep( 0.0, 0.03, w ) * ( 1.0 - smoothstep( 0.10, 0.42, w ) );
		float n1 = g( vec2( vY.x * 18.0 + z * 71.0, t * 14.0 ) ), n2 = g( vec2( vY.x * 60.0 + z * 31.0, t * 60.0 ) ); c *= ( 0.80 + 0.34 * n1 ) * ( 0.90 + 0.20 * n2 );
		c = mix( c, c * vec3( 1.9, 1.7, 1.5 ), ana * 0.75 + yan * 0.26 ); float kuru = smoothstep( 0.90, 0.99, h( vec2( z * 97.0, 3.0 ) ) ) * smoothstep( 0.35, 1.05, n1 * 0.75 + t * 0.55 ); c = mix( c, vec3( 0.15, 0.115, 0.036 ), kuru * 0.6 );
		if ( ters ) c = mix( c, vec3( dot( c, vec3( 0.33 ) ) ) * vec3( 1.25, 1.45, 0.95 ), 0.55 );
		n.xy += vec2( sign( vY.x ) * ( ana * 0.30 - yan * 0.16 * cos( s * 6.283 ) ), yan * 0.14 ) + ( vec2( g( vec2( vY.x, t ) * 26.0 + z * 13.0 ), g( vec2( vY.x, t ) * 26.0 + z * 53.0 ) ) - 0.5 ) * 0.30; gec = 1.0 - 0.45 * ana - 0.15 * yan;
	} else if ( vY.w < 1.5 ) { gec = 0.0; c *= 0.75 + 0.5 * g( vec2( vY.x * 9.0, t * 40.0 ) ); }
	else if ( vY.w < 2.5 ) { gec = 0.35; c *= 0.75 + 0.45 * t; }
	else if ( vY.w < 3.5 ) {      // mısır yaprağı: boyuna ince damarlar, açık renk kalın orta damar
		float d = abs( vY.x - 0.5 ) * 2.0, ana = smoothstep( 0.13, 0.03, d ), in1 = 0.5 + 0.5 * sin( vY.x * 150.0 ); c *= 0.86 + 0.16 * in1 + 0.30 * ( g( vec2( vY.x * 24.0, t * 3.0 ) ) - 0.5 ); c = mix( c, vec3( 0.26, 0.29, 0.14 ), ana * 0.75 ); c = mix( c, vec3( 0.17, 0.15, 0.05 ), smoothstep( 0.86, 1.0, d ) * 0.6 ); n = normalize( vec3( ( in1 - 0.5 ) * 0.25 + ( vY.x - 0.5 ) * 0.7 * ( 1.0 - ana ), 0.0, 1.0 ) ); gec = 1.0 - 0.5 * ana; ao = 1.0;
	} else { ao = 1.0; gec = 0.8; }
	n = normalize( n ); if ( zGec < 0.5 ) gl_FragColor = vec4( pow( max( c * mix( 0.60, 1.0, ao ), vec3( 0.0 ) ), vec3( 0.454545 ) ), 1.0 ); else gl_FragColor = vec4( n.xy * 0.5 + 0.5, gec, 1.0 );
}`;
  let atlas = null;
  function atlasYap(n) {
    const ren = Gorsel.ren, N2 = n * 2, W = n * SUT, H = n * SAT, rt = new T.WebGLRenderTarget(N2, N2, { samples: 4, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), kam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10), sah = new T.Scene(), m = new T.ShaderMaterial({ vertexShader: CIZ_V, fragmentShader: CIZ_F, uniforms: { zGec: { value: 0 } }, side: T.DoubleSide, toneMapped: false }); kam.position.z = 5;
    const c = new Uint8Array(W * H * 4), nn = new Uint8Array(W * H * 4), A = new Uint8Array(N2 * N2 * 4), B = new Uint8Array(N2 * N2 * 4), eskiR = new T.Color(), eskiA = ren.getClearAlpha(); ren.getClearColor(eskiR); ren.setClearColor(0, 0); const ot = ren.shadowMap.autoUpdate, ong = ren.shadowMap.needsUpdate; ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = false;
    for (const ad in KARE) {
      const C = new Cizim(); CIZ[ad](C, Sekil.rastgele(40 + KARE[ad] * 13)); const ms = new T.Mesh(C.geo(), m); ms.frustumCulled = false; sah.add(ms); [A, B].forEach((D, i) => { m.uniforms.zGec.value = i; ren.setRenderTarget(rt); ren.clear(); ren.render(sah, kam); ren.readRenderTargetPixels(rt, 0, 0, N2, N2, D); }); sah.remove(ms); ms.geometry.dispose();
      const k = KARE[ad], x0 = (k % SUT) * n, y0 = (SAT - 1 - floor(k / SUT)) * n; let R = 0, G = 0, Bm = 0, top = 0; for (let i = 0; i < A.length; i += 16) if (A[i + 3] > 200) { R += A[i]; G += A[i + 1]; Bm += A[i + 2]; top++; } R /= top || 1; G /= top || 1; Bm /= top || 1;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = ((y0 + j) * W + x0 + i) * 4, p = (j * 2 * N2 + i * 2) * 4, L = [p, p + 4, p + N2 * 4, p + N2 * 4 + 4]; let a = 0, r = 0, g = 0, b = 0, x = 0, y = 0, z = 0; for (const q of L) { a += A[q + 3]; r += A[q]; g += A[q + 1]; b += A[q + 2]; x += B[q]; y += B[q + 1]; z += B[q + 2]; } if (a > 24) { const u = 255 / a; c[o] = min(255, r * u); c[o + 1] = min(255, g * u); c[o + 2] = min(255, b * u); nn[o] = min(255, x * u); nn[o + 1] = min(255, y * u); nn[o + 2] = min(255, z * u); } else { c[o] = R; c[o + 1] = G; c[o + 2] = Bm; nn[o] = nn[o + 1] = 128; nn[o + 2] = 200; } c[o + 3] = nn[o + 3] = a / 4; }
    }
    ren.setRenderTarget(null); ren.setClearColor(eskiR, eskiA); ren.shadowMap.autoUpdate = ot; ren.shadowMap.needsUpdate = ong; rt.dispose(); m.dispose();
    const [Mc, Mn] = mipler(c, nn, W, H, n), yap = (L, renk) => { const t = new T.DataTexture(L[0].data, W, H, T.RGBAFormat); t.mipmaps = L; if (renk) t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.anisotropy = 4; t.needsUpdate = true; t.userData.paylasimli = true; return t; };
    return (atlas = { renk: yap(Mc, true), norm: yap(Mn, false), n });
  }
  // Küçülen resimlerde yaprakların kapladığı alan aynı kalsın (uzaktaki ağaç kelleşmesin); boş yerlerin rengi karışmasın
  function mipler(c, nn, W, H, n, ref = 107) {
    const Lc = [{ data: c, width: W, height: H }], Ln = [{ data: nn, width: W, height: H }], KN = SUT * SAT, kap = []; for (let q = 0; q < KN; q++) { const x0 = (q % SUT) * n, y0 = (SAT - 1 - floor(q / SUT)) * n; let k = 0, s = 0; for (let j = y0; j < y0 + n; j += 2) for (let i = x0; i < x0 + n; i += 2) { s++; if (c[(j * W + i) * 4 + 3] >= ref) k++; } kap.push(k / s); }
    let hc = c, hn = nn, w = W, h = H, m = n; while (m > 4) {
      const w2 = w >> 1, h2 = h >> 1, d = new Uint8Array(w2 * h2 * 4), e = new Uint8Array(w2 * h2 * 4); m >>= 1;
      for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) { const a = (j * 2 * w + i * 2) * 4, q1 = a + 4, q2 = a + w * 4, q3 = q2 + 4, A = hc[a + 3], B = hc[q1 + 3], C = hc[q2 + 3], D = hc[q3 + 3], S = A + B + C + D, p = (j * w2 + i) * 4; for (let q = 0; q < 3; q++) if (S > 8) { d[p + q] = (hc[a + q] * A + hc[q1 + q] * B + hc[q2 + q] * C + hc[q3 + q] * D) / S; e[p + q] = (hn[a + q] * A + hn[q1 + q] * B + hn[q2 + q] * C + hn[q3 + q] * D) / S; } else { d[p + q] = (hc[a + q] + hc[q1 + q] + hc[q2 + q] + hc[q3 + q]) / 4; e[p + q] = (hn[a + q] + hn[q1 + q] + hn[q2 + q] + hn[q3 + q]) / 4; } d[p + 3] = e[p + 3] = S / 4; }
      const o = d.slice(); for (let q = 0; q < KN; q++) { const x0 = (q % SUT) * m, y0 = (SAT - 1 - floor(q / SUT)) * m, S = new Uint32Array(256); for (let j = y0; j < y0 + m; j++) for (let i = x0; i < x0 + m; i++) S[d[(j * w2 + i) * 4 + 3]]++; let k = 0, u = 255; const hed = kap[q] * m * m; while (u > 1 && k < hed) k += S[u--]; const g = u >= 250 ? 1 : min(4, ref / max(1, u + 1)); for (let j = y0; j < y0 + m; j++) for (let i = x0; i < x0 + m; i++) { const p = (j * w2 + i) * 4 + 3; o[p] = min(255, d[p] * g); } }
      Lc.push({ data: o, width: w2, height: h2 }); Ln.push({ data: e, width: w2, height: h2 }); hc = d; hn = e; w = w2; h = h2;
    } return [Lc, Ln];
  }

  // ================= 2) İskelet: dallar taçtaki ışık noktalarına doğru büyür =================
  // Taç, iç içe birkaç yaprak kümesidir (aralarından gökyüzü görünür). kume: [x, y, z, rx, ry, rz]
  function kumeler(r, { n = 11, y = 5.5, rx = 3.4, ry = 2.3, k0 = 0.95, k1 = 1.5, ust = 0.95, alt = -0.45, yer = 0.66, ezik = 0.80, x = 0, z = 0 }) { const L = [[x, y, z, rx * 0.42, ry * 0.45, rx * 0.42]], d0 = r() * IKI; for (let i = 0; i < n; i++) { const w = ust - (ust - alt) * (i + 0.5) / n, q = sqrt(max(0, 1 - w * w)), a = d0 + i * 2.39996 + (r() - 0.5) * 0.8, u = yer * (0.86 + r() * 0.28), k = ara(k0, k1, r()); L.push([x + cos(a) * q * rx * u, y + w * ry * u * 1.1, z + sin(a) * q * rx * u, k, k * ezik, k]); } return L; }
  // o: { govde, dalY, r0 (dip yarıçapı), kume, nokta, ds, di, dk, yukari, carpik, egik, ilk, uc }
  function iskelet(r, o) {
    const X = [], Y = [], Z = [], U = [], CC = [], ekle = (x, y, z, u) => { X.push(x); Y.push(y); Z.push(z); U.push(u); CC.push(0); if (u >= 0) CC[u]++; return X.length - 1; };
    const { ds = 0.26, di = 3.0, dk = 0.60, yukari = 0.10, carpik = 0.35, dalY = 1.8 } = o, NK = o.nokta || 800, eg = o.egik || [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5], N0 = ceil((o.govde + 0.3) / ds), s1 = r() * 9, s2 = r() * 9, sap = o.sap ?? 0.07;
    let u = -1; for (let i = 0; i <= N0; i++) { const t = i / N0, y = -0.3 + (o.govde + 0.3) * t; u = ekle(eg[0] * t * t + sap * (g3(t * 3.1, s1, 1) - 0.5) * 2 * t, y, eg[1] * t * t + sap * (g3(t * 3.1, s2, 5) - 0.5) * 2 * t, u); }
    const govdeSon = u; (o.ilk || []).forEach(([yy, dx, dy, dz, n]) => { let k = 0; for (let i = 0; i <= govdeSon; i++) if (abs(Y[i] - yy) < abs(Y[k] - yy)) k = i; const d = boyla([dx, dy, dz]); for (let i = 0; i < n; i++) k = ekle(X[k] + d[0] * ds, Y[k] + d[1] * ds, Z[k] + d[2] * ds, k); });
    const yas = new Set(), yr = new Map(); (o.yol || []).forEach(({ P, dal }) => { let k = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = max(1, round(hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / ds)); for (let j = 1; j <= m; j++) { const t = j / m; k = ekle(ara(a[0], b[0], t), ara(a[1], b[1], t), ara(a[2], b[2], t), k); yr.set(k, ara(a[3], b[3], t)); if (Y[k] < dal) yas.add(k); } } });
    const A = new Float32Array(NK * 3), yak = new Int32Array(NK).fill(-1), uz = new Float32Array(NK).fill(1e9), ol = new Uint8Array(NK), hac = o.kume.map(k => k[3] * k[4] * k[5]), top = hac.reduce((a, b) => a + b, 0);
    for (let j = 0; j < NK; j++) { let q = r() * top, k = 0; while (k < hac.length - 1 && q > hac[k]) q -= hac[k++]; const K = o.kume[k], w = r() * 2 - 1, a = r() * IKI, s = sqrt(1 - w * w), R = pow(r(), 0.42); A[j * 3] = K[0] + cos(a) * s * R * K[3]; A[j * 3 + 1] = K[1] + w * R * K[4]; A[j * 3 + 2] = K[2] + sin(a) * s * R * K[5]; }
    const dk2 = dk * dk, di2 = di * di, bag = i => { if (Y[i] < dalY && i <= govdeSon || yas.has(i)) return; const x = X[i], y = Y[i], z = Z[i]; for (let j = 0; j < NK; j++) { if (ol[j]) continue; const a = A[j * 3] - x, b = A[j * 3 + 1] - y, c = A[j * 3 + 2] - z, d = a * a + b * b + c * c; if (d < uz[j]) { uz[j] = d; yak[j] = i; } if (d < dk2) ol[j] = 1; } };
    for (let i = 0; i < X.length; i++) bag(i);
    for (let tur = 0; tur < 150 && X.length < 6000; tur++) {
      const M = new Map(); let ey = -1, eu = 1e9; for (let j = 0; j < NK; j++) { if (ol[j]) continue; if (uz[j] < eu) { eu = uz[j]; ey = j; } if (uz[j] > di2) continue; const i = yak[j]; if (CC[i] > 3) { ol[j] = 1; continue; } let a = M.get(i); if (!a) M.set(i, a = [0, 0, 0]); const l = 1 / sqrt(uz[j]); a[0] += (A[j * 3] - X[i]) * l; a[1] += (A[j * 3 + 1] - Y[i]) * l; a[2] += (A[j * 3 + 2] - Z[i]) * l; }
      if (!M.size) { if (ey < 0) break; const i = yak[ey], l = 1 / sqrt(eu); if (CC[i] > 3) { ol[ey] = 1; continue; } M.set(i, [(A[ey * 3] - X[i]) * l, (A[ey * 3 + 1] - Y[i]) * l, (A[ey * 3 + 2] - Z[i]) * l]); }
      for (const [i, a] of M) { const p = U[i], d = boyla(a), t = p >= 0 ? boyla([X[i] - X[p], Y[i] - Y[p], Z[i] - Z[p]]) : [0, 1, 0], c = i <= govdeSon ? carpik * 0.5 : carpik, e = boyla([d[0] + t[0] * 0.45 + (r() - 0.5) * c, d[1] + t[1] * 0.45 + yukari + (r() - 0.5) * c, d[2] + t[2] * 0.45 + (r() - 0.5) * c]); bag(ekle(X[i] + e[0] * ds, Y[i] + e[1] * ds, Z[i] + e[2] * ds, i)); }
    }
    return bitir(X, Y, Z, U, govdeSon, o, yr);
  }
  // Kalınlıklar ve uzuvlar. Bir dalın kesiti, taşıdığı uçların payı kadardır; uçlara doğru iyice incelir
  function bitir(X, Y, Z, U, govdeSon, o, yr = null) {
    const n = X.length, C = Array.from({ length: n }, () => []); for (let i = 1; i < n; i++) C[U[i]].push(i);
    const R = new Float32Array(n), W = new Float32Array(n), ru = o.uc ?? 0.006; for (let i = n - 1; i >= 0; i--) { let q = 0; for (const c of C[i]) q += W[c]; W[i] = C[i].length ? q + 0.10 : 1; } const us = o.us ?? 0.50, t1 = min(1, 0.0078 / (o.r0 * pow(1 / W[0], us))); for (let i = 0; i < n; i++) R[i] = max(ru, o.r0 * pow(W[i] / W[0], us) * pow(t1, max(0, 1 - Math.log(W[i]) / Math.log(40)))); if (yr) for (const [i, q] of yr) R[i] = max(R[i], q);
    for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) if (C[i].length === 1 && i > 1) { const p = U[i], c = C[i][0]; X[i] = X[i] * 0.5 + (X[p] + X[c]) * 0.25; Y[i] = Y[i] * 0.5 + (Y[p] + Y[c]) * 0.25; Z[i] = Z[i] * 0.5 + (Z[p] + Z[c]) * 0.25; }
    // uzuvlar: hep en kalın çocukla sürer, diğerleri yeni dal açar
    const L = [], S = [[0, -1, 0]]; while (S.length) { const [bas, ust, der] = S.pop(), N = []; if (ust >= 0) N.push([X[ust], Y[ust], Z[ust], min(R[ust] * 0.92, R[bas] * 1.18), ust]); let i = bas; for (;;) { N.push([X[i], Y[i], Z[i], R[i], i]); if (!C[i].length) break; let k = C[i][0]; for (const c of C[i]) if (R[c] > R[k] && !(yr && i === 0 && yr.has(c))) k = c; if (yr && i === 0) for (const c of C[i]) if (!yr.has(c)) k = c; for (const c of C[i]) if (c !== k) S.push([c, i, der + 1]); i = k; } if (N.length > 1) L.push({ N, der, r: N[ust >= 0 ? 1 : 0][3] }); }
    return { X, Y, Z, U, C, R, n, L, govdeSon, kume: o.kume };
  }

  // Selvi kavağı: ince uzun gövde, dipten tepeye göğe uzanan sık dallar
  function kavakIsk(r, { H = 11.5, R = 1.15, r0 = 0.20, n = 52, dalY = 1.3 }) {
    const X = [], Y = [], Z = [], U = [], ekle = (x, y, z, u) => { X.push(x); Y.push(y); Z.push(z); U.push(u); return X.length - 1; }, ds = 0.27, N0 = ceil((H + 0.3) / ds), s1 = r() * 9, s2 = r() * 9; let u = -1; for (let i = 0; i <= N0; i++) { const t = i / N0; u = ekle((g3(t * 4, s1, 1) - 0.5) * 0.34 * t, -0.3 + (H + 0.3) * t, (g3(t * 4, s2, 5) - 0.5) * 0.34 * t, u); } const son = u;
    const dal = (k, d, L, A1) => { const m = max(2, round(L / ds)); for (let j = 1; j <= m; j++) { const t = j / m; d = boyla([d[0] * (1 - 0.16 * A1) + (r() - 0.5) * 0.12, d[1] + 0.13 * A1, d[2] * (1 - 0.16 * A1) + (r() - 0.5) * 0.12]); k = ekle(X[k] + d[0] * ds, Y[k] + d[1] * ds, Z[k] + d[2] * ds, k); if (A1 === 1 && j > 1 && j < m) for (let q = 0; q < 2; q++) if (r() < 0.80) { const a = r() * IKI, e = boyla([d[0] + cos(a) * 0.62, d[1] + 0.05, d[2] + sin(a) * 0.62]); dal(k, e, (0.40 + r() * 0.42) * (1 - t * 0.35), 0.7); } } };
    for (let i = 0; i < n; i++) { const t = pow((i + 0.5) / n, 0.9), y = dalY + (H - dalY - 0.4) * t, w = R * pow(sin(PI * min(1, 0.20 + t * 0.80)), 0.62), a = i * 2.39996 + (r() - 0.5) * 0.7, e = 0.72 + r() * 0.25; dal(min(son - 1, round((y + 0.3) / ds)), [cos(a) * sin(e), cos(e), sin(a) * sin(e)], max(0.5, w * (1.55 + r() * 0.6)), 1); }
    return bitir(X, Y, Z, U, son, { r0, us: 0.46, uc: 0.005 });
  }

  // ================= 3) Yaprak kartları ve tacın içindeki ışık =================
  // Her kart: dalın ucundan dışa uzanan bir sürgün. o: { adet, boy, kare, rY (en kalın yapraklı dal), ton, dik }
  function tac(I, r, o) {
    const K = [], ag = []; let top = 0; for (let i = I.govdeSon + 1; i < I.n; i++) { if (I.R[i] > o.rY) continue; const w = I.C[i].length ? 1 : 2.6; ag.push([i, w]); top += w; } let bx = 0, by = 0, bz = 0; for (const [i] of ag) { bx += I.X[i]; by += I.Y[i]; bz += I.Z[i]; } bx /= ag.length || 1; by /= ag.length || 1; bz /= ag.length || 1; let R = 0.1, Ry = 0.1; for (const [i] of ag) { R = max(R, hypot(I.X[i] - bx, I.Z[i] - bz)); Ry = max(Ry, abs(I.Y[i] - by)); }
    let bir = 0; for (const [i, w] of ag) {
      bir += w / top * o.adet; for (; bir >= 1; bir--) {
        const p = I.U[i], t = boyla([I.X[i] - I.X[p], I.Y[i] - I.Y[p], I.Z[i] - I.Z[p]]), d0 = boyla([(I.X[i] - bx) / R, (I.Y[i] - by) / Ry + 0.25, (I.Z[i] - bz) / R]), y = o.dik ?? 0.10, ds = o.disa ?? 0.55, rg = o.rast ?? 1.35, d = boyla([t[0] * 0.75 + d0[0] * ds + (r() - 0.5) * rg, t[1] * 0.75 + d0[1] * ds * 0.75 + y + (r() - 0.5) * rg * 0.8, t[2] * 0.75 + d0[2] * ds + (r() - 0.5) * rg]);
        let f = [d0[0] * 0.55 + (r() - 0.5) * 1.1, 0.80 + d0[1] * 0.3 + (r() - 0.5) * 0.5, d0[2] * 0.55 + (r() - 0.5) * 1.1]; const q = nokta(f, d); f = boyla([f[0] - d[0] * q, f[1] - d[1] * q, f[2] - d[2] * q]); const s = capraz(d, f), L = o.boy * (0.72 + r() * 0.56), g = 0.90 + r() * 0.20, h = (r() - 0.5) * 0.16, m = r() * 0.6;
        K.push({ p: [ara(I.X[i], I.X[p], m) - d[0] * L * 0.05, ara(I.Y[i], I.Y[p], m) - d[1] * L * 0.05, ara(I.Z[i], I.Z[p], m) - d[2] * L * 0.05], d, f, s, L, c: [o.ton[0] * g * (1 + h), o.ton[1] * g, o.ton[2] * g * (1 - h)], kare: o.kare, z: r(), sal: 0.35 + 0.65 * min(1, hypot((I.X[i] - bx) / R, (I.Y[i] - by) / Ry)) });
      }
    }
    isikHesapla(K, { bx, by, bz, R, Ry }, o.koyu ?? 1); return { K, orta: [bx, by, bz], R, Ry };
  }
  const YON6 = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
  // Yaprakların yoğunluk haritası; her kartın iki ucundan altı yöne doğru bakılıp güneşin ne kadarının geçtiği bulunur
  function isikHesapla(K, tc, koyu) {
    const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const k of K) for (let i = 0; i < 3; i++) { const e = k.p[i] + k.d[i] * k.L; B[i] = min(B[i], k.p[i], e); B[i + 3] = max(B[i + 3], k.p[i], e); } const h = max(0.24, (B[3] - B[0] + B[5] - B[2]) / 2 / 26), nx = ceil((B[3] - B[0]) / h) + 5, ny = ceil((B[4] - B[1]) / h) + 5, nz = ceil((B[5] - B[2]) / h) + 5, D = new Float32Array(nx * ny * nz), ox = B[0] - h * 2, oy = B[1] - h * 2, oz = B[2] - h * 2, no = (x, y, z) => kis(floor((x - ox) / h), 0, nx - 1) + nx * (kis(floor((y - oy) / h), 0, ny - 1) + ny * kis(floor((z - oz) / h), 0, nz - 1));
    for (const k of K) for (const t of [0.25, 0.55, 0.85]) D[no(k.p[0] + k.d[0] * k.L * t, k.p[1] + k.d[1] * k.L * t, k.p[2] + k.d[2] * k.L * t)] += k.L * k.L * 0.42 / 3 / (h * h * h);
    const E = new Float32Array(D.length); for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const i = x + nx * (y + ny * z); E[i] = D[i] * 0.34 + (D[i - 1] + D[i + 1] + D[i - nx] + D[i + nx] + D[i - nx * ny] + D[i + nx * ny]) * 0.11; }
    const bak = (p, u) => { let s = 0; for (const [a, b] of [[0, 0], [0.45, 0], [-0.22, 0.39], [-0.22, -0.39]]) { const y = abs(u[1]) > 0.5 ? [u[0] + a, u[1], u[2] + b] : [u[0] + (u[0] ? 0 : a), u[1] + b, u[2] + (u[2] ? 0 : a)], d = boyla(y); let t = 0; for (let i = 1; i <= 13; i++) { const m = h * (i * 0.95), x = p[0] + d[0] * m, q = p[1] + d[1] * m, z = p[2] + d[2] * m; if (x < ox || q < oy || z < oz || x > ox + nx * h || q > oy + ny * h || z > oz + nz * h) break; t += E[no(x, q, z)]; } s += exp(-t * h * 0.95 * 0.5 * koyu); } return s / 4; };
    const eg = p => { const a = no(p[0], p[1], p[2]), k = nx * ny, g = [E[max(0, a - 1)] - E[min(E.length - 1, a + 1)], E[max(0, a - nx)] - E[min(E.length - 1, a + nx)], E[max(0, a - k)] - E[min(E.length - 1, a + k)]], l = hypot(...g); return l > 1e-4 ? g.map(v => v / l) : [0, 1, 0]; };
    K.acik = p => { const o = YON6.map(u => bak(p, u)); return o[1] * 0.46 + (o[0] + o[2] + o[3] + o[5]) * 0.115 + o[4] * 0.08; };
    for (const k of K) { const a = k.p, b = [0, 1, 2].map(i => k.p[i] + k.d[i] * k.L * 0.9); k.o0 = YON6.map(u => bak(a, u)); k.o1 = YON6.map(u => bak(b, u)); const g = eg([0, 1, 2].map(i => k.p[i] + k.d[i] * k.L * 0.5)); k.n = boyla([g[0] * 0.75 + (b[0] - tc.bx) / tc.R * 0.55, g[1] * 0.75 + (b[1] - tc.by) / tc.Ry * 0.45 + 0.28, g[2] * 0.75 + (b[2] - tc.bz) / tc.R * 0.55]); }
  }
  // Kartlardan geometri. sec(i): bu kart alınsın mı · olc: büyütme · seg: boyuna dilim (2: kıvrık yaprak dalı)
  function kartGeo(K, sec = () => true, olc = 1, seg = 2) {
    const S = K.filter((_, i) => sec(i)), kv = (seg + 1) * 3, n = S.length * kv, P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Uint16Array(n * 2), C = new Uint8Array(n * 4), O1 = new Uint8Array(n * 4), O2 = new Uint8Array(n * 4), I = new (n > 65535 ? Uint32Array : Uint16Array)(S.length * seg * 12); let v = 0, q = 0;
    for (const k of S) {
      const L = k.L * olc, uv = UV[k.kare], b0 = v, ters = k.z > 0.5; for (let j = 0; j <= seg; j++) { const t = j / seg; for (let i = -1; i <= 1; i++) {
        const y = -L * (0.17 * t * t + 0.075 * i * i), a = i * L * 0.5, b = t * L - (olc - 1) * k.L * 0.30; for (let z = 0; z < 3; z++) P[v * 3 + z] = k.p[z] + k.s[z] * a + k.d[z] * b + k.f[z] * y; const m = boyla([0, 1, 2].map(z => k.n[z] + k.s[z] * i * 0.42 + k.d[z] * (t - 0.5) * 0.42)); for (let z = 0; z < 3; z++) { N[v * 4 + z] = round(m[z] * 127); C[v * 4 + z] = kis(round(k.c[z] / 1.6 * 255), 0, 255); O1[v * 4 + z] = round(255 * sqrt(ara(k.o0[z], k.o1[z], t))); O2[v * 4 + z] = round(255 * sqrt(ara(k.o0[z + 3], k.o1[z + 3], t))); }
        const u = (i + 1) / 2; U[v * 2] = round(65535 * ara(uv[0], uv[2], ters ? 1 - u : u)); U[v * 2 + 1] = round(65535 * ara(uv[1], uv[3], t)); C[v * 4 + 3] = 255; O1[v * 4 + 3] = round(255 * k.sal * (0.35 + 0.65 * t)); O2[v * 4 + 3] = round(255 * k.z); v++; } }
      for (let j = 0; j < seg; j++) for (let i = 0; i < 2; i++) { const a = b0 + j * 3 + i; I[q++] = a; I[q++] = a + 1; I[q++] = a + 4; I[q++] = a; I[q++] = a + 4; I[q++] = a + 3; }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('aOrt', new T.BufferAttribute(O1, 4, true)); g.setAttribute('aOrt2', new T.BufferAttribute(O2, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }

  // ================= 4) Gövde: kökler, gövde ve kalın dallar tek yüzey =================
  class Kabuk {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.s = 0; }
    k(x, y, z, nx, ny, nz, u, v, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(c[0], c[1], c[2]); return this.s++; }
    geo() { const n = this.s, g = new T.BufferGeometry(), N = new Int8Array(n * 4), C = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let z = 0; z < 3; z++) { N[i * 4 + z] = round(kis(this.n[i * 3 + z], -1, 1) * 127); C[i * 4 + z] = kis(round(this.c[i * 3 + z] * 255), 0, 255); } C[i * 4 + 3] = 255; } g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g; }
  }
  const DOKU_EN = 1.5, uvOl = r => { const n = max(1, round(IKI * r / DOKU_EN)); return [n * DOKU_EN, kis(n * DOKU_EN / (IKI * max(r, 0.01)), 0.7, 2.6)]; };
  // İnce dal: noktalar [x, y, z, r]
  function dalBoru(B, N, ken, renk) {
    let ox = 1, oy = 0, oz = 0, boyu = 0; const ilk = B.s, m = N.length, [en, vs] = uvOl(N[floor(m / 3)][3]);
    for (let i = 0; i < m; i++) { const a = N[max(0, i - 1)], b = N[min(m - 1, i + 1)], q = N[i], [tx, ty, tz] = boyla([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); let d = ox * tx + oy * ty + oz * tz; if (abs(d) > 0.95) { ox = 0; oy = 0; oz = 1; d = tz; } [ox, oy, oz] = boyla([ox - tx * d, oy - ty * d, oz - tz * d]); const px = ty * oz - tz * oy, py = tz * ox - tx * oz, pz = tx * oy - ty * ox, c = renk(q[0], q[1], q[2], q[3]); if (i) boyu += hypot(q[0] - N[i - 1][0], q[1] - N[i - 1][1], q[2] - N[i - 1][2]); for (let k = 0; k <= ken; k++) { const t = k / ken * IKI, x = cos(t), y = sin(t), nx = ox * x + px * y, ny = oy * x + py * y, nz = oz * x + pz * y; B.k(q[0] + nx * q[3], q[1] + ny * q[3], q[2] + nz * q[3], nx, ny, nz, k / ken * en, boyu * vs, c); } }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < ken; k++) { const a = ilk + i * (ken + 1) + k, b = a + ken + 1; B.i.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // UZ: uzuvlar [[x, y, z, r]…]; h: ızgara · k: karışma payı · oyuk: { f(x, y, z) → uzaklık (içi eksi) }
  function govdeAg(B, UZ, { h = 0.05, k = 0.12, gur = 0.05, yiv = 0.03, oyuk = null, icRenk = null, taban = -0.10, tavan = 99, renk, pay = 0.18, tohum = 0 }) {
    const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const u of UZ) for (const q of u) for (let i = 0; i < 3; i++) { b[i] = min(b[i], q[i] - q[3] - pay); b[i + 3] = max(b[i + 3], q[i] + q[3] + pay); } b[1] = max(b[1], taban - h * 2); b[4] = min(b[4], tavan); const ox = b[0], oy = b[1], oz = b[2], nx = ceil((b[3] - ox) / h) + 1, ny = ceil((b[4] - oy) / h) + 1, nz = ceil((b[5] - oz) / h) + 1, NN = nx * ny * nz, F = new Float32Array(NN).fill(9), G = new Uint8Array(NN), E = new Float32Array(NN).fill(9);
    UZ.forEach((u, li) => {
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const q of u) { const m = q[3] + pay + k; x0 = min(x0, q[0] - m); y0 = min(y0, q[1] - m); z0 = min(z0, q[2] - m); x1 = max(x1, q[0] + m); y1 = max(y1, q[1] + m); z1 = max(z1, q[2] + m); }
      const i0 = kis(floor((x0 - ox) / h), 0, nx - 1), i1 = kis(ceil((x1 - ox) / h), 0, nx - 1), j0 = kis(floor((y0 - oy) / h), 0, ny - 1), j1 = kis(ceil((y1 - oy) / h), 0, ny - 1), l0 = kis(floor((z0 - oz) / h), 0, nz - 1), l1 = kis(ceil((z1 - oz) / h), 0, nz - 1), SG = u.slice(1).map((q, i) => { const p = u[i], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2]; return [p[0], p[1], p[2], dx, dy, dz, 1 / (dx * dx + dy * dy + dz * dz + 1e-9), p[3], q[3] - p[3]]; });
      for (let l = l0; l <= l1; l++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ox + i * h, y = oy + j * h, z = oz + l * h; let d = 9; for (const s of SG) { const a = x - s[0], c = y - s[1], e = z - s[2]; let t = (a * s[3] + c * s[4] + e * s[5]) * s[6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const f = a - s[3] * t, g = c - s[4] * t, w = e - s[5] * t, v = sqrt(f * f + g * g + w * w) - s[7] - s[8] * t; if (v < d) d = v; } const o = i + nx * (j + ny * l); if (d < E[o]) { E[o] = d; G[o] = li; } const q = F[o], m = max(k - abs(q - d), 0) / k; F[o] = min(q, d) - m * m * k * 0.25; }
    });
    for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = i + nx * (j + ny * l); let d = F[o]; if (d < 0.40 && d > -0.40) { const x = ox + i * h, y = oy + j * h, z = oz + l * h; d += gur * (g3(x * 1.7 + tohum, y * 1.1, z * 1.7) - 0.5) * 2 + yiv * (g3(x * 7.0, y * 1.0 + tohum, z * 7.0) - 0.5) * 2 + yiv * 0.6 * (g3(x * 13.0, y * 2.6, z * 13.0 + tohum) - 0.5) * 2; } if (oyuk) { const e = -oyuk(ox + i * h, oy + j * h, oz + l * h), m = max(0.10 - abs(d - e), 0) / 0.10; d = max(d, e) + m * m * 0.025; } F[o] = d; }
    // yüzey ağı: işaret değişen her hücreye bir köşe
    const V = [], id = new Int32Array(NN).fill(-1), VG = [], bx = 1, by = nx, bz = nx * ny, KO = [0, bx, by, bx + by, bz, bx + bz, by + bz, bx + by + bz], KN = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], T3 = [];
    for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const o = i + nx * (j + ny * l); let m = 0; for (let q = 0; q < 8; q++) if (F[o + KO[q]] < 0) m |= 1 << q; if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, s = 0; for (const [p, q] of KN) { const a = F[o + KO[p]], c = F[o + KO[q]]; if (a < 0 === c < 0) continue; const t = a / (a - c); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; s++; } id[o] = V.length / 3; V.push(ox + (i + x / s) * h, oy + (j + y / s) * h, oz + (l + z / s) * h); VG.push(G[o]); }
    const dort = (a, c, d, e, t) => { if (a < 0 || c < 0 || d < 0 || e < 0) return; if (t) T3.push(a, c, d, a, d, e); else T3.push(a, d, c, a, e, d); };
    for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = i + nx * (j + ny * l), a = F[o] < 0; if (a !== F[o + bx] < 0) dort(id[o], id[o - by], id[o - by - bz], id[o - bz], a); if (a !== F[o + by] < 0) dort(id[o], id[o - bz], id[o - bx - bz], id[o - bx], a); if (a !== F[o + bz] < 0) dort(id[o], id[o - bx], id[o - bx - by], id[o - by], a); }
    const n = V.length / 3, NO = new Float32Array(n * 3); for (let q = 0; q < T3.length; q += 3) { const [a, c, d] = [T3[q] * 3, T3[q + 1] * 3, T3[q + 2] * 3], e = capraz([V[c] - V[a], V[c + 1] - V[a + 1], V[c + 2] - V[a + 2]], [V[d] - V[a], V[d + 1] - V[a + 1], V[d + 2] - V[a + 2]]); for (const w of [a, c, d]) { NO[w] += e[0]; NO[w + 1] += e[1]; NO[w + 2] += e[2]; } }
    // her üçgen, en yakın uzvun çevresine sarılan dokuyu alır
    const CR = UZ.map(u => { let o = [1, 0, 0], s = 0, R = 0; const S = []; for (let i = 0; i < u.length - 1; i++) { const p = u[i], q = u[i + 1], L = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1e-6, t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L, (q[2] - p[2]) / L]; let d = nokta(o, t); if (abs(d) > 0.95) { o = [0, 0, 1]; d = t[2]; } o = boyla([o[0] - t[0] * d, o[1] - t[1] * d, o[2] - t[2] * d]); S.push({ p, t, L, s, x: o, y: capraz(t, o) }); s += L; R += (p[3] + q[3]) / 2 * L; } return { S, uv: uvOl(R / s) }; });
    const kay = new Map(), kose = (v, li, a0) => { const x = V[v * 3], y = V[v * 3 + 1], z = V[v * 3 + 2]; let e = 1e9, A = 0, W = 0; for (const s of CR[li].S) { const q = [x - s.p[0], y - s.p[1], z - s.p[2]], t = kis(nokta(q, s.t), 0, s.L), d = hypot(q[0] - s.t[0] * t, q[1] - s.t[1] * t, q[2] - s.t[2] * t); if (d < e) { e = d; A = atan2(nokta(q, s.y), nokta(q, s.x)); W = s.s + t; } } if (a0 !== null) { if (A - a0 > PI) A -= IKI; else if (A - a0 < -PI) A += IKI; } const sar = A > PI ? 2 : A < -PI ? 0 : 1, key = v * 128 + li * 3 + sar; let i = kay.get(key), ick; if (i === undefined) { const [en, vs] = CR[li].uv, l = 1 / (hypot(NO[v * 3], NO[v * 3 + 1], NO[v * 3 + 2]) || 1); i = ick = icRenk && oyuk(x, y, z) < h * 0.9 ? icRenk(x, y, z) : null; i = B.k(x, y, z, NO[v * 3] * l, NO[v * 3 + 1] * l, NO[v * 3 + 2] * l, ick ? (x + z) * 1.35 : A / IKI * en, ick ? y * 0.16 : W * vs, ick || renk(x, y, z, 1)); kay.set(key, i); } return [i, A]; };
    for (let q = 0; q < T3.length; q += 3) { const li = VG[T3[q]], [a, A] = kose(T3[q], li, null), [c] = kose(T3[q + 1], li, A), [d] = kose(T3[q + 2], li, A); B.i.push(a, c, d); }
    return n;
  }

  // ================= 5) Malzemeler =================
  const IGN = 'fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) )';
  const SOL_F = `\n#ifdef ZSOL\n\t{ float zig = ${IGN}; if ( vSol >= 0.0 ? zig > vSol : zig <= - vSol ) discard; }\n#endif\n`;      // yakın ve uzak hâl arasında noktalı geçiş
  const YV_BAS = `
#ifdef ZORT
attribute vec4 aOrt, aOrt2;
#else
attribute float aSal;
#endif
#ifdef ZSOL
attribute float aSol; varying float vSol;
#endif
varying vec2 vTac; uniform float zZaman; uniform vec4 zRuzgar; uniform vec3 zGunYon;`;
  const YV = `
#ifdef ZSOL
	vSol = aSol;
#endif
	{ vec3 zwp = position; mat3 zmi = mat3( modelMatrix );
	#ifdef USE_INSTANCING
		zwp = ( instanceMatrix * vec4( position, 1.0 ) ).xyz; zmi = zmi * mat3( instanceMatrix );
	#endif
	zwp = ( modelMatrix * vec4( zwp, 1.0 ) ).xyz;
	#ifdef ZORT
		float zsal = aOrt.w; vec3 zl = normalize( transpose( zmi ) * zGunYon ), za = aOrt.xyz * aOrt.xyz, zb = aOrt2.xyz * aOrt2.xyz; vTac = vec2( dot( zl * zl, mix( zb, za, step( vec3( 0.0 ), zl ) ) ), 0.42 * ( za.y * 0.46 + ( za.x + za.z + zb.x + zb.z ) * 0.115 + zb.y * 0.08 ) + 0.58 * dot( normal * normal, mix( zb, za, step( vec3( 0.0 ), normal ) ) ) );
	#else
		float zsal = max( aSal, 0.0 ); vTac = vec2( 1.0 );
	#endif
	float zf = dot( zwp.xz, vec2( 0.21, 0.17 ) ), zes = 0.55 + 0.45 * sin( zZaman * 0.43 + zf * 0.35 ) * sin( zZaman * 0.27 + zf * 0.2 + 1.3 ), zg = zsal * zRuzgar.z * zes;
	vec3 zoy = vec3( zRuzgar.x, 0.0, zRuzgar.y ) * zg * ( 0.06 + 0.07 * sin( zZaman * 1.6 + zf * 2.0 + zwp.y * 0.4 ) + 0.035 * sin( zZaman * 3.1 + zf * 5.0 + zwp.y ) );
	zoy += vec3( 0.7, 0.45, -0.6 ) * ( sin( zZaman * 7.9 + dot( zwp, vec3( 5.1, 3.7, 4.3 ) ) ) * zg * 0.016 );
	transformed += ( transpose( zmi ) * zoy ) / max( dot( zmi[ 0 ], zmi[ 0 ] ), 0.0001 ); }
`;
  const katV = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>' + YV_BAS).replace('#include <begin_vertex>', '#include <begin_vertex>' + YV); };
  // ort: tacın içindeki hazır ışık · sol: uzaklık geçişi
  function yaprakMat({ ort = false, sol = false } = {}) {
    const m = new T.MeshStandardMaterial({ map: atlas.renk, alphaTest: 0.4, side: T.DoubleSide, vertexColors: true, roughness: 0.60, metalness: 0, envMapIntensity: 0.5 }); m.defines = { ...m.defines, ZACIK: 1, ZGECIR: 'zGecR' }; if (ort) { m.defines.ZORT = 1; m.defines.ZTAC = 1; } if (sol) m.defines.ZSOL = 1; m.alphaToCoverage = true;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); sh.uniforms.zNorm = { value: atlas.norm }; katV(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vTac; uniform sampler2D zNorm; float zAlfa = 1.0, zTacG = 1.0; vec3 zGecR = vec3( 0.0 );
#ifdef ZSOL
varying float vSol;
#endif`)
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + SOL_F)
        .replace('#include <color_fragment>', '\n#ifdef ZORT\n\tdiffuseColor.rgb *= vColor.rgb * 1.6;\n#else\n\tdiffuseColor.rgb *= vColor.rgb;\n#endif\n')
        .replace('#include <alphatest_fragment>', `{ float zyk = length( vViewPosition ); if ( zyk < 1.15 && ${IGN} > smoothstep( 0.45, 1.15, zyk ) ) discard; float za = diffuseColor.a; zAlfa = clamp( ( za - 0.42 ) / max( fwidth( za ), 0.001 ) + 0.5, 0.0, 1.0 ); if ( zAlfa < 0.04 ) discard; }`)
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
	{ vec3 zq0 = dFdx( - vViewPosition ), zq1 = dFdy( - vViewPosition ), zF = normalize( cross( zq0, zq1 ) ); vec2 zs0 = dFdx( vMapUv ), zs1 = dFdy( vMapUv ); if ( dot( zF, vViewPosition ) < 0.0 ) zF = - zF;
	  vec3 zp1 = cross( zq1, zF ), zp0 = cross( zF, zq0 ), zT = zp1 * zs0.x + zp0 * zs1.x, zB = zp1 * zs0.y + zp0 * zs1.y; float zd = max( dot( zT, zT ), dot( zB, zB ) ); zd = zd > 0.0 ? inversesqrt( zd ) : 0.0;
	  vec4 zNT = texture2D( zNorm, vMapUv ); vec2 zn = zNT.xy * 2.0 - 1.0; vec3 zyap = normalize( ( zT * zn.x + zB * zn.y ) * zd + zF * sqrt( max( 0.04, 1.0 - dot( zn, zn ) ) ) ), ztc = normalize( vNormal );
	  normal = normalize( mix( zyap, ztc, mix( 0.36, 0.72, smoothstep( 4.0, 34.0, length( vViewPosition ) ) ) ) ); nonPerturbedNormal = normal; zGecR = vec3( 1.05, 1.35, 0.42 ) * ( 0.80 * zNT.b ); zTacG = min( 1.0, vTac.x * 1.22 + 0.07 ); }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.specularF90 = 0.14;')
        .replace('#include <aomap_fragment>', `{ float zo = vTac.y; reflectedLight.indirectDiffuse *= zo * mix( vec3( 1.0 ), vec3( 0.95, 1.12, 0.70 ), 1.0 - zo ); reflectedLight.indirectSpecular *= zo * zo * 0.7; reflectedLight.directSpecular *= 0.32; }`)
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = zAlfa;');
    };
    m.customProgramCacheKey = () => 'agacyaprak' + ort + sol;
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: atlas.renk, alphaTest: 0.4, side: T.DoubleSide }); if (ort) d.defines = { ...d.defines, ZORT: 1 }; d.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); katV(sh); }; d.customProgramCacheKey = () => 'agacderin' + ort; m.userData.derin = d; return m;
  }
  let kabukM = null;
  function kabukMat() {
    if (kabukM) return kabukM; const m = Doku.mat('agackabuk', { kose: true, normal: 1.15, anahtar: 'agac', ekDerle: sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSol; varying float vSol;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvSol = aSol;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSol;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + SOL_F); } }); m.defines.ZACIK = 1; m.defines.ZSOL = 1; return (kabukM = m);
  }

  // ================= 6) Ağaç türleri =================
  // Kabuğun rengi: dipte yosun ve toprak, taçta gölge
  const kabukRenk = (ton, acik, bas = 1) => (x, y, z) => { const n = g3(x * 1.3 + 7, y * 0.9, z * 1.3), g = (0.80 + 0.34 * n) * (0.42 + 0.58 * acik([x, y, z])), yos = kis(1.15 - y * 0.75, 0, 1) * yum(0.42, 0.72, g3(x * 2.1, y * 1.7 + 9, z * 2.1)) * bas; return [ton[0] * g * (1 - 0.30 * yos), ton[1] * g * (1 - 0.02 * yos), ton[2] * g * (1 - 0.42 * yos)]; };
  function agacYap(ad, o) {
    const r = Sekil.rastgele(o.tohum), IO = o.isk(r), I = IO.L ? IO : iskelet(r, IO), t = tac(I, r, o.tac), acik = t.K.acik, renk = kabukRenk(o.kabuk || [0.62, 0.59, 0.55], acik), B0 = new Kabuk(), B1 = new Kabuk(), kes = o.kes ?? 0.055, UZ = [], G = I.L[0].N.map(q => q.slice(0, 4));
    if (o.govde) o.govde(G); else { const R = G[0][3]; for (const q of G) q[3] *= 1 + 0.28 * exp(-max(0, q[1]) / 0.28); const n = 5 + floor(r() * 2), a0 = r() * IKI; for (let i = 0; i < n; i++) { const a = a0 + i * IKI / n + (r() - 0.5) * 0.5, u = R * (1.7 + r() * 0.9); UZ.push([[cos(a) * R * 0.40, R * 1.55, sin(a) * R * 0.40, R * 0.50], [cos(a) * R * 0.92, R * 0.52, sin(a) * R * 0.92, R * 0.40], [cos(a + 0.10) * R * 1.42, R * 0.10, sin(a + 0.10) * R * 1.42, R * 0.28], [cos(a + 0.12) * u * 1.10, -R * 0.34, sin(a + 0.12) * u * 1.10, R * 0.20], [cos(a + 0.2) * u * 1.5, -R * 0.95, sin(a + 0.2) * u * 1.5, R * 0.10]]); } }
    if (o.ekUzuv) o.ekUzuv(UZ, r);
    const boru = (B, N, k) => dalBoru(B, N, k, renk);
    I.L.forEach((u, li) => { const N = li ? u.N.map(q => q.slice(0, 4)) : G; let c = N.length; while (c > 1 && N[c - 1][3] < kes) c--; if (u.der < 3 && c > 2 && N[1][3] > kes * 1.1) { if (li) { UZ.push(N.slice(0, c)); } else UZ.unshift(N.slice(0, c)); if (c < N.length - 1) boru(B0, N.slice(c - 2), N[c - 1][3] > 0.05 ? 9 : 7); } else if (N[1][3] > 0.0085 || N.length > 4) boru(B0, N.length > 7 ? N.filter((_, i) => i < 3 || i === N.length - 1 || i % 2 === 0) : N, N[1][3] > 0.045 ? 7 : N[1][3] > 0.018 ? 5 : 3); if (N[1][3] > (o.kes1 ?? 0.026)) { const M = []; let p = 0; for (let i = 0; i < N.length; i++) if (!i || i === N.length - 1 || i - p > (N[1][3] > 0.12 ? 1 : 2)) { M.push(N[i]); p = i; } boru(B1, M, N[1][3] > 0.12 ? 9 : N[1][3] > 0.05 ? 6 : 4); } });
    if (!o.ag0) { govdeAg(B0, UZ, { h: o.h ?? 0.056, k: o.karis ?? 0.15, gur: o.gur ?? 0.034, yiv: o.yiv ?? 0.020, oyuk: o.oyuk, icRenk: o.icRenk, renk, tohum: o.tohum % 17, taban: -0.12 }); }
    if (o.ag1) govdeAg(B1, UZ, { h: o.ag1, k: o.karis ?? 0.1, gur: o.gur ?? 0.03, yiv: 0, oyuk: o.oyuk, icRenk: o.icRenk, renk, taban: -0.12 }); else UZ.filter(u => u[u.length - 1][1] < 0).forEach(u => boru(B1, u, 5));
    let ust = 0, yan = 0, altY = 1e9; for (const k of t.K) { const e = [0, 1, 2].map(i => k.p[i] + k.d[i] * k.L); ust = max(ust, e[1], k.p[1]); altY = min(altY, e[1], k.p[1]); yan = max(yan, hypot(e[0], e[2]) + k.L * 0.15); }
    const k1 = o.tac.k1 ?? 2, k2 = o.tac.k2 ?? 8, V = { ad, kb: [B0.geo(), B1.geo()], yp: [kartGeo(t.K, undefined, 1, 2), kartGeo(t.K, i => i % k1 === 0, sqrt(k1) * 0.94, 1), kartGeo(t.K, i => i % k2 === 1, sqrt(k2) * 0.90, 1)], ust: ust + 0.2, yan: yan + 0.1, alt: altY, orta: t.orta, R: t.R + o.tac.boy * 0.45, Ry: t.Ry + o.tac.boy * 0.45, uzakYok: !!o.uzakYok, kart: t.K.length }; return V;
  }
  const camK = (r, H, R) => { const L = []; for (let i = 0; i < 26; i++) { const t = i / 25, y = H * (0.24 + 0.74 * t), q = R * pow(1 - t, 0.85) + 0.16, a = i * 2.39996 + r() * 0.5; L.push([cos(a) * q * 0.62, y, sin(a) * q * 0.62, q * 0.50 + 0.12, 0.28, q * 0.50 + 0.12]); } return L; };
  const cal = (r, R, H) => { const L = []; for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), q = i ? R * 0.50 : 0; L.push([cos(a) * q, H * (0.48 + (i % 3) * 0.10), sin(a) * q, R * (0.42 + r() * 0.2), H * 0.34, R * (0.42 + r() * 0.2)]); } return L; };
  const TURLER = {
    mese1: { tohum: 11, isk: r => ({ govde: 1.9, dalY: 1.6, r0: 0.37, nokta: 820, ds: 0.27, di: 3.2, dk: 0.64, yukari: 0.10, carpik: 0.46, kume: kumeler(r, { n: 14, y: 4.95, rx: 3.6, ry: 2.6, k0: 0.95, k1: 1.60, alt: -0.72 }) }), tac: { adet: 1250, boy: 0.94, kare: 'mese', rY: 0.020, ton: [1.02, 1.0, 0.95] } },
    mese2: { tohum: 29, isk: r => ({ govde: 2.3, dalY: 1.9, r0: 0.34, nokta: 800, ds: 0.27, di: 3.2, dk: 0.64, yukari: 0.14, carpik: 0.42, kume: kumeler(r, { n: 14, y: 5.8, rx: 3.0, ry: 3.2, k0: 0.9, k1: 1.5, alt: -0.76 }) }), tac: { adet: 1200, boy: 0.92, kare: 'mese', rY: 0.020, ton: [0.94, 1.0, 0.96] } },
    elma: { tohum: 47, isk: r => ({ govde: 1.35, dalY: 1.1, r0: 0.23, nokta: 640, ds: 0.22, di: 2.6, dk: 0.50, yukari: 0.06, carpik: 0.55, kume: kumeler(r, { n: 11, y: 3.3, rx: 2.5, ry: 1.6, k0: 0.75, k1: 1.15, alt: -0.60 }) }), tac: { adet: 1050, boy: 0.70, kare: 'elma', rY: 0.017, ton: [1.0, 1.0, 1.0] }, kabuk: [0.56, 0.52, 0.49] },
    ceviz1: { tohum: 61, isk: r => ({ govde: 2.2, dalY: 1.8, r0: 0.38, nokta: 780, ds: 0.30, di: 3.4, dk: 0.72, yukari: 0.12, carpik: 0.36, kume: kumeler(r, { n: 13, y: 5.5, rx: 3.8, ry: 2.9, k0: 1.05, k1: 1.75, alt: -0.70 }) }), tac: { adet: 1250, boy: 1.10, kare: 'ceviz', rY: 0.021, ton: [1.0, 1.0, 0.95] }, kabuk: [0.70, 0.69, 0.66] },
    kavak1: { tohum: 73, isk: r => kavakIsk(r, { H: 12.0, R: 1.20, r0: 0.21 }), tac: { adet: 1050, boy: 0.74, kare: 'kavak', rY: 0.016, ton: [1.0, 1.02, 0.92], dik: 0.42, disa: 0.18, rast: 0.85, koyu: 0.9 }, kabuk: [0.66, 0.66, 0.62] },
    kavak2: { tohum: 88, isk: r => kavakIsk(r, { H: 10.4, R: 1.42, r0: 0.19, n: 46, dalY: 1.5 }), tac: { adet: 980, boy: 0.76, kare: 'kavak', rY: 0.016, ton: [1.06, 1.0, 0.86], dik: 0.36, disa: 0.24, rast: 0.95, koyu: 0.9 }, kabuk: [0.66, 0.66, 0.62] },
    cam: { tohum: 97, isk: r => ({ govde: 9.2, dalY: 1.9, r0: 0.23, us: 0.46, nokta: 760, ds: 0.28, di: 2.4, dk: 0.52, yukari: -0.02, carpik: 0.20, sap: 0.05, kume: camK(r, 9.8, 2.15) }), tac: { adet: 1150, boy: 0.98, kare: 'cam', rY: 0.022, ton: [1.0, 1.0, 1.0], dik: 0.05, koyu: 1.2 }, kabuk: [0.62, 0.48, 0.38] },
    cali1: { tohum: 101, uzakYok: true, kes: 9, kes1: 0.012, ag0: true, isk: r => ({ govde: 0.24, dalY: 0.0, r0: 0.045, nokta: 260, ds: 0.10, di: 1.4, dk: 0.20, yukari: 0.10, carpik: 0.7, kume: cal(r, 0.72, 1.12) }), tac: { adet: 300, boy: 0.42, kare: 'cali', rY: 0.02, ton: [1.0, 1.0, 1.0], koyu: 0.75 } },
    cali2: { tohum: 113, uzakYok: true, kes: 9, kes1: 0.012, ag0: true, isk: r => ({ govde: 0.20, dalY: 0.0, r0: 0.04, nokta: 260, ds: 0.10, di: 1.4, dk: 0.20, yukari: 0.04, carpik: 0.8, kume: cal(r, 0.88, 0.92) }), tac: { adet: 310, boy: 0.42, kare: 'cali', rY: 0.02, ton: [1.12, 1.05, 0.88], koyu: 0.75 } },
  };
  // Yuvanın dibi oyuk dev meşesi: açıklık +z yönünde (içi eksi). Kovuk: x ±0,62 · y 0–1,45 · z −0,50'den dışarı
  const yuvaOyuk = (x, y, z) => { const b = 0.62 * (1 - 0.10 * max(0, y)), e = hypot((x + 0.05 * sin(y * 5)) / b, max(0, y - 0.35) / 1.10) - 1; return max(e * 0.62, -(z + 0.50), z - 3.2); };
  TURLER.yuva = { tohum: 5, h: 0.075, ag1: 0.17, karis: 0.34, gur: 0.085, yiv: 0.040, kes: 0.10, kes1: 0.05, oyuk: yuvaOyuk, kabuk: [0.60, 0.565, 0.52], icRenk: (x, y, z) => { const t = kis((1.05 - z) / 1.5, 0, 1), g = (1 - 0.74 * t * (0.75 + 0.25 * kis(y / 1.2, 0, 1))) * (0.74 + 0.52 * g3(x * 9 + 3, y * 1.6, z * 9)); return [g, 0.70 * g, 0.44 * g]; },
    isk: r => ({ govde: 3.7, dalY: 3.2, r0: 1.02, egik: [0.12, -0.10], sap: 0.05, nokta: 1900, ds: 0.36, di: 4.4, dk: 0.88, yukari: 0.10, carpik: 0.46, uc: 0.008, kume: kumeler(r, { n: 26, y: 8.3, rx: 7.4, ry: 3.7, k0: 1.45, k1: 2.35, alt: -0.52 }), ilk: Array.from({ length: 8 }, (_, i) => { const a = i * IKI / 8 + 0.35 + (r() - 0.5) * 0.4; return [2.5 + (i % 3) * 0.45, cos(a) * 0.95, 0.45 + (i % 2) * 0.45 + r() * 0.2, sin(a) * 0.95, 9]; }) }),
    tac: { adet: 3300, boy: 1.05, kare: 'mese', rY: 0.020, ton: [0.98, 1.0, 0.94], k1: 3, k2: 9 },
    govde(G) { const P = [[-0.4, 1.42], [0, 1.30], [0.5, 1.14], [1.5, 1.05], [2.7, 1.02], [3.4, 0.86], [3.8, 0.62], [9, 0]]; for (const q of G) { if (q[1] > 3.85) break; let i = 0; while (i < P.length - 2 && q[1] > P[i + 1][0]) i++; q[3] = max(q[3], ara(P[i][1], P[i + 1][1], kis((q[1] - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1))); } },
    ekUzuv(UZ, r) { for (let i = 0; i < 10; i++) { const a = PI / 2 + 0.80 + i * (IKI - 1.6) / 9 + (r() - 0.5) * 0.25, s = 0.8 + r() * 0.5, kv = (r() - 0.5) * 0.9, N = [[cos(a) * 0.55, 1.05, sin(a) * 0.55, 0.46]]; [[1.15, 0.42, 0.36], [1.60, 0.16, 0.27], [2.15, 0.03, 0.20], [2.75, -0.05, 0.14], [3.3, -0.12, 0.07]].forEach(([u, y, q], j) => { const b = a + kv * 0.16 * (j + 1) + sin(j * 1.9 + i) * 0.07, U = 1.0 + (u - 1.0) * s; N.push([cos(b) * U, y, sin(b) * U, q * (0.85 + 0.3 * s)]); }); UZ.push(N); } } };
  // Dama uzanan ceviz: aynı kökten çıkan ikinci gövde eve doğru yatmış; sansarlar üstünden dama tırmanır (dunya.js: AGAC_M)
  TURLER.dam = { tohum: 37, h: 0.052, karis: 0.18, gur: 0.035, yiv: 0.024, kabuk: [0.70, 0.69, 0.66],
    isk: r => ({ govde: 2.6, dalY: 2.1, r0: 0.50, nokta: 1500, ds: 0.32, di: 3.9, dk: 0.80, yukari: 0.12, carpik: 0.36, kume: [...kumeler(r, { n: 15, y: 7.6, rx: 4.3, ry: 3.4, k0: 1.2, k1: 1.9, alt: -0.62, x: -0.5, z: 0.5 }), [4.9, 9.8, -4.2, 1.6, 1.2, 1.6], [3.4, 9.0, -5.2, 1.4, 1.1, 1.4], [6.2, 10.0, -5.0, 1.3, 1.0, 1.3], [5.0, 8.6, -5.8, 1.3, 1.0, 1.3], [5.9, 11.0, -3.6, 1.2, 0.9, 1.2], [3.3, 10.4, -3.2, 1.3, 1.0, 1.3]],
      yol: [{ dal: 4.5, P: [[0, -0.30, 0, 0.50], [0.28, 0.02, -1.15, 0.38], [0.66, -0.12, -2.05, 0.36], [1.20, -0.30, -2.38, 0.34], [2.1, 1.00, -2.4, 0.285], [3.1, 2.66, -2.4, 0.255], [4.1, 4.32, -2.4, 0.225], [4.86, 5.62, -2.4, 0.17]] }] }), tac: { adet: 1900, boy: 1.12, kare: 'ceviz', rY: 0.021, ton: [1.0, 1.0, 0.95] },
    ekUzuv(UZ) { [-2.4, -1.5, -0.6, 2.6, 3.4].forEach((a, i) => { const x = 0.95, z = -2.35, u = 0.75 + (i % 3) * 0.22; UZ.push([[x + 0.15, 0.42, z, 0.20], [x + cos(a) * 0.34, 0.12, z + sin(a) * 0.34, 0.15], [x + cos(a + 0.1) * u, -0.08, z + sin(a + 0.1) * u, 0.10], [x + cos(a + 0.2) * u * 1.5, -0.30, z + sin(a + 0.2) * u * 1.5, 0.05]]); }); } };

  // ================= 7) Uzak ağaçlar: sekiz yandan çekilmiş, güneşe göre ışıklanan resimler =================
  const ACI = 8; let U = null;
  const PIS_V = `attribute vec4 aOrt, aOrt2; varying vec2 vU; varying vec3 vN, vC; varying float vO, vD; uniform float zYap, zYar;
void main() { vU = uv; vN = normalize( normalMatrix * normal ); vC = color.rgb; vec3 a = aOrt.xyz * aOrt.xyz, b = aOrt2.xyz * aOrt2.xyz; vO = zYap > 0.5 ? a.y * 0.46 + ( a.x + a.z + b.x + b.z ) * 0.115 + b.y * 0.08 : 0.75; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vD = ( p.z + 60.0 ) / zYar; gl_Position = projectionMatrix * p; }`;
  const PIS_F = `varying vec2 vU; varying vec3 vN, vC; varying float vO, vD; uniform sampler2D tR, tN; uniform float zYap, zGec;
void main() { vec3 n = normalize( vN ), c = vC * vec3( 0.24, 0.205, 0.165 ); if ( ! gl_FrontFacing ) n = - n; if ( zYap > 0.5 ) { vec4 r = texture2D( tR, vU ); if ( r.a < 0.45 ) discard; c = r.rgb * vC * 1.6; vec3 y = texture2D( tN, vU ).xyz; n = normalize( vN + vec3( y.xy * 2.0 - 1.0, 0.0 ) * 0.7 ); if ( n.z < 0.0 ) n.z = - n.z * 0.4; n = normalize( n ); }
	if ( zGec < 0.5 ) gl_FragColor = vec4( sqrt( clamp( c, 0.0, 1.0 ) ), 1.0 ); else gl_FragColor = vec4( n.xy * 0.5 + 0.5, vO, clamp( vD * 0.5 + 0.5, 0.0, 1.0 ) ); }`;
  function uzakPisir(V, px) {
    const ren = Gorsel.ren, S = V.length, W = px * ACI, H = px * S, son = [0, 1].map(() => new T.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true })), ara2 = new T.WebGLRenderTarget(W * 2, px * 2, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const m = [0, 1].map(y => new T.ShaderMaterial({ vertexShader: PIS_V, fragmentShader: PIS_F, vertexColors: true, side: T.DoubleSide, toneMapped: false, uniforms: { tR: { value: atlas.renk }, tN: { value: atlas.norm }, zYap: { value: y }, zGec: { value: 0 }, zYar: { value: 1 } } })), sah = new T.Scene(), kb = new T.Mesh(new T.BufferGeometry(), m[0]), yp = new T.Mesh(new T.BufferGeometry(), m[1]), kam = new T.OrthographicCamera(-1, 1, 1, 0, 1, 140), kop = Gorsel.gecis('varying vec2 vUv; uniform sampler2D t; void main() { gl_FragColor = texture2D( t, vUv ); }', { t: { value: ara2.texture } }); kb.frustumCulled = yp.frustumCulled = false; sah.add(kb, yp);
    const er = new T.Color(), ea = ren.getClearAlpha(); ren.getClearColor(er); ren.setClearColor(0, 0); const ot = ren.shadowMap.autoUpdate, ong = ren.shadowMap.needsUpdate; ren.shadowMap.autoUpdate = ren.shadowMap.needsUpdate = false;
    V.forEach((v, s) => { kb.geometry = v.kb[0]; yp.geometry = v.yp[0]; kam.left = -v.yan; kam.right = v.yan; kam.bottom = -0.05; kam.top = v.ust; kam.updateProjectionMatrix(); m.forEach(q => { q.uniforms.zYar.value = v.yan; });
      for (let g = 0; g < 2; g++) { m.forEach(q => { q.uniforms.zGec.value = g; }); ara2.scissorTest = false; ara2.viewport.set(0, 0, W * 2, px * 2); ren.setRenderTarget(ara2); ren.clear(); ren.autoClear = false; for (let i = 0; i < ACI; i++) { const a = i / ACI * IKI; kam.position.set(sin(a) * 60, 0, cos(a) * 60); kam.lookAt(0, 0, 0); kam.updateMatrixWorld(); ara2.viewport.set(i * px * 2, 0, px * 2, px * 2); ren.setRenderTarget(ara2); ren.render(sah, kam); } ren.autoClear = true;
        son[g].viewport.set(0, s * px, W, px); son[g].scissor.set(0, s * px, W, px); son[g].scissorTest = true; Gorsel.gec(kop, son[g]); } });
    ren.setRenderTarget(null); ren.setClearColor(er, ea); ren.shadowMap.autoUpdate = ot; ren.shadowMap.needsUpdate = ong; ara2.dispose(); m.forEach(q => q.dispose()); kop.dispose(); son.forEach(r => { r.texture.anisotropy = 2; r.texture.userData.paylasimli = true; }); return son;
  }
  function uzakMat(V, R) {
    const n = V.length, m = new T.MeshStandardMaterial({ roughness: 0.80, metalness: 0, envMapIntensity: 0.45, side: T.DoubleSide }); m.defines = { ...m.defines, ZACIK: 1, ZGECIR: 'zGecR', ZTAC: 1 }; m.alphaToCoverage = true; m.userData.u = { zUA: { value: R[0].texture }, zUB: { value: R[1].texture }, zUO: { value: V.map(v => new T.Vector4(v.yan, v.ust, v.orta[1], v.R)) }, zUP: { value: V.map(v => new T.Vector4(v.Ry, 0, 0, 0)) } };
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, m.userData.u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aYer, aEk; attribute vec3 aTon; uniform vec4 zUO[ ${n} ], zUP[ ${n} ]; uniform vec3 zGunYon; varying vec4 vUk; varying vec3 vGl, vTn; varying vec4 vPk; varying vec2 vFk; varying float vWk, vSol;`)
        .replace('#include <beginnormal_vertex>', `int zv = int( aEk.x + 0.5 ); vec4 zo = zUO[ zv ]; float zs = aYer.w; vec2 zF = normalize( cameraPosition.xz - aYer.xz ); vec3 zR = vec3( zF.y, 0.0, - zF.x ); vec3 objectNormal = vec3( zF.x, 0.0, zF.y );`)
        .replace('#include <begin_vertex>', `
	float zy = - 0.05 + ( zo.y + 0.05 ) * position.y; vec3 transformed = aYer.xyz + zR * ( position.x * zo.x * zs ) + vec3( 0.0, zy * zs, 0.0 );
	float za = fract( ( atan( zF.x, zF.y ) - aEk.y ) / 6.2831853 + 2.0 ) * ${ACI}.0, z0 = floor( za ); vWk = za - z0; z0 = mod( z0, ${ACI}.0 ); float z1 = mod( z0 + 1.0, ${ACI}.0 ), zu = 0.5 + position.x * 0.495, zvv = ( aEk.x + 0.004 + 0.992 * position.y ) / ${n}.0;
	vUk = vec4( ( z0 + zu ) / ${ACI}.0, zvv, ( z1 + zu ) / ${ACI}.0, zvv ); vFk = zF; vGl = vec3( dot( zGunYon, zR ), zGunYon.y, dot( zGunYon.xz, zF ) ); vPk = vec4( position.x * zo.x / zo.w, ( zy - zo.z ) / zUP[ zv ].x, zo.x / zo.w, zo.w / zUP[ zv ].x ); vTn = aTon; vSol = aEk.w;`)
        .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4( transformed, 1.0 ); gl_Position = projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4( transformed, 1.0 );').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize( ( viewMatrix * vec4( objectNormal, 0.0 ) ).xyz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D zUA, zUB; varying vec4 vUk; varying vec3 vGl, vTn; varying vec4 vPk; varying vec2 vFk; varying float vWk, vSol; float zAlfa = 1.0, zTacG = 1.0, zAo = 1.0; vec3 zGecR = vec3( 0.0 ), zNk = vec3( 0.0, 1.0, 0.0 );`)
        .replace('#include <color_fragment>', `{ float zig = ${IGN}; if ( vSol >= 0.0 ? zig > vSol : zig <= - vSol ) discard; vec2 zu = zig < smoothstep( 0.25, 0.75, vWk ) ? vUk.zw : vUk.xy, zdx = dFdx( vUk.xy ), zdy = dFdy( vUk.xy ); vec4 za = textureGrad( zUA, zu, zdx, zdy ); if ( za.a < 0.10 ) discard; vec4 zb = textureGrad( zUB, zu, zdx, zdy ) / za.a; vec3 zc = za.rgb / za.a; zc *= zc;
	zAlfa = smoothstep( 0.12, 0.62, za.a ); vec2 zn = zb.xy * 2.0 - 1.0; float zz = sqrt( max( 0.04, 1.0 - dot( zn, zn ) ) ); zNk = normalize( vec3( vFk.y, 0.0, - vFk.x ) * zn.x + vec3( 0.0, zn.y, 0.0 ) + vec3( vFk.x, 0.0, vFk.y ) * zz ); zAo = clamp( zb.z, 0.0, 1.0 );
	// taçtan geçen güneş: ışığın yaprakların içinde aldığı yol
	vec3 zp = vec3( vPk.x, vPk.y, ( zb.w * 2.0 - 1.0 ) * vPk.z ), zl = vGl * vec3( 1.0, vPk.w, 1.0 ); float zA = dot( zl, zl ), zB = dot( zp, zl ), zD = zB * zB - zA * ( dot( zp, zp ) - 1.0 ), zyol = zD > 0.0 ? max( 0.0, ( - zB + sqrt( zD ) ) / zA ) : 0.0; zTacG = min( 1.0, exp( - 1.55 * zyol ) * ( 0.45 + 0.95 * zAo ) );
	diffuseColor.rgb = zc * vTn; zGecR = vec3( 1.05, 1.35, 0.42 ) * 0.62; }`)
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( ( viewMatrix * vec4( zNk, 0.0 ) ).xyz ), nonPerturbedNormal = normal;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.specularF90 = 0.25;')
        .replace('#include <aomap_fragment>', '{ reflectedLight.indirectDiffuse *= zAo * mix( vec3( 1.0 ), vec3( 0.95, 1.12, 0.70 ), 1.0 - zAo ); reflectedLight.indirectSpecular *= zAo * zAo * 0.8; reflectedLight.directSpecular *= 0.5; }')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = zAlfa;');
    }; m.customProgramCacheKey = () => 'agacuzak' + n; return m;
  }

  // ================= 8) Yerleşim: her ağaç uzaklığına göre ayrıntılı, sade ya da resim olarak çizilir =================
  const YAKIN = [], TEPE = []; let VAR = {}, UVAR = [], takim = {}, uYakin = null, uTepe = null, sahne = null, YM = null;
  // ad: tür · uzak: hiç yaklaşılmayan ağaç (yalnız resim)
  function dik(ad, x, z, { y = 0, s = 1, a = 0, ton = [1, 1, 1], uzak = false } = {}) { const q = { ad, x, y, z, s, a, ton, M: Sekil.yer(x, y, z, 0, a, 0, s).elements.slice() }; (uzak ? TEPE : YAKIN).push(q); return q; }
  function dortlu(kap) { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, n] of [['aYer', 4], ['aEk', 4], ['aTon', 3]]) { const b = new T.InstancedBufferAttribute(new Float32Array(max(1, kap) * n), n); b.setUsage(T.DynamicDrawUsage); g.setAttribute(k, b); } g.instanceCount = 0; return g; }
  const dortYaz = (g, i, q, sol) => { const Y = g.attributes.aYer.array, E = g.attributes.aEk.array, C = g.attributes.aTon.array, v = UVAR.indexOf(VAR[q.ad]); Y[i * 4] = q.x; Y[i * 4 + 1] = q.y; Y[i * 4 + 2] = q.z; Y[i * 4 + 3] = q.s; E[i * 4] = v; E[i * 4 + 1] = q.a; E[i * 4 + 2] = 0; E[i * 4 + 3] = sol; C.set(q.ton, i * 3); };
  // Kurulumdan önce dik() çağrılmış olmalı. disari: sahne.js'in görünürlük listesine ekler
  function kur(scene, disari, ilerle) {
    sahne = scene; atlas || atlasYap(Gorsel.A.doku >= 1024 ? 512 : 256); const ads = [...new Set([...YAKIN, ...TEPE].map(q => q.ad))]; for (const ad of ads) VAR[ad] ??= agacYap(ad, TURLER[ad]); UVAR = ads.filter(ad => !VAR[ad].uzakYok).map(ad => VAR[ad]);
    U = uzakPisir(UVAR, Gorsel.A.doku >= 1024 ? 256 : 128); const um = uzakMat(UVAR, U), km = kabukMat(); YM = yaprakMat({ ort: true, sol: true });
    const M4 = new T.Matrix4(), renk = new T.Color(), ekle = (geo, mat, kap, ad, o = {}) => { const g = geo.clone(); g.attributes = { ...geo.attributes }; const sol = new T.InstancedBufferAttribute(new Float32Array(kap).fill(1), 1); sol.setUsage(T.DynamicDrawUsage); g.setAttribute('aSol', sol); const m = new T.InstancedMesh(g, mat, kap); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(kap * 3).fill(1), 3); m.name = ad; m.frustumCulled = false; m.castShadow = !!o.golge; m.receiveShadow = !o.golge; if (o.golge) { m.layers.mask = 1 << Gorsel.GK; if (mat === YM) m.customDepthMaterial = YM.userData.derin; } scene.add(m); return m; };
    for (const ad of ads) {
      const L = YAKIN.filter(q => q.ad === ad); if (!L.length) continue; const v = VAR[ad], n = L.length, t = takim[ad] = { L, v, kb: [], yp: [], n: [0, 0], gn: 0 };
      for (const s of [0, 1]) { t.kb[s] = ekle(v.kb[s], km, n * 2, 'agac-' + ad + '-kabuk' + s); t.yp[s] = ekle(v.yp[s], YM, n * 2, 'agac-' + ad + '-yaprak' + s); disari(t.kb[s], null, 0); disari(t.yp[s], null, 0); }
      // gölgeler: gövdeler ve uzak harita bir kez çizilip saklanır; yakındaki yapraklar rüzgârla kıpırdar
      t.gk = ekle(v.kb[1], km, n, 'agac-' + ad + '-gk', { golge: true }); t.gu = ekle(v.yp[2], YM, n, 'agac-' + ad + '-gu', { golge: true }); t.gy = ekle(v.yp[1], YM, n, 'agac-' + ad + '-gy', { golge: true }); t.gk.userData.sabit = 1; t.gu.userData.sabit = 3; L.forEach((q, i) => { M4.fromArray(q.M); t.gk.setMatrixAt(i, M4); t.gu.setMatrixAt(i, M4); }); t.gk.computeBoundingSphere(); t.gu.computeBoundingSphere(); t.gy.count = 0;
    }
    uYakin = new T.Mesh(dortlu(YAKIN.length * 2), um); uTepe = new T.Mesh(dortlu(TEPE.length), um); [uYakin, uTepe].forEach((m, i) => { m.frustumCulled = false; m.name = 'agac-uzak' + i; m.receiveShadow = false; m.castShadow = false; scene.add(m); disari(m, null, 0); });
    TEPE.forEach((q, i) => dortYaz(uTepe.geometry, i, q, 1)); uTepe.geometry.instanceCount = TEPE.length;
  }
  let sonT = 0;
  // Her karede: kameranın gördüğü ağaçları seç. pl: görüş piramidinin yan düzlemleri [nx, ny, nz, d]
  // Ağaç ayrıntı değiştirirken eski ve yeni hâli yarım saniyede iç içe erir.
  function sec(kam, pl) {
    if (!sahne) return; const sm = performance.now(), dt = min(0.1, (sm - sonT) / 1000); sonT = sm; const k = Gorsel.A.agac, u0 = k < 0.5 ? -9 : 15 * min(1.2, k), u1 = 42 * min(1.2, max(0.7, k)), g = uYakin.geometry; let nu = 0;
    for (const ad in takim) {
      const t = takim[ad], v = t.v, n = [0, 0]; let gn = 0;
      for (const q of t.L) {
        const dx = q.x - kam.x, dz = q.z - kam.z, u = hypot(dx, dz), R = v.yan * q.s; if (u < 24 + R) { t.gy.instanceMatrix.array.set(q.M, gn++ * 16); }
        const cy = q.y + v.ust * q.s * 0.5, yr = hypot(R, v.ust * q.s * 0.5); let i = 0; for (; i < pl.length; i++) { const p = pl[i]; if (p[0] * q.x + p[1] * cy + p[2] * q.z + p[3] < -yr) break; } if (i < pl.length) { q.l = -1; continue; }
        const d = max(0, u - R * 0.5) / max(0.8, q.s), l = q.l ?? -1, y = d < u0 + (l === 0 ? 0.8 : l > 0 ? -0.8 : 0) ? 0 : v.uzakYok || d < u1 + (l === 2 ? -1.5 : l >= 0 ? 1.5 : 0) ? 1 : 2; if (l < 0) { q.l = y; q.t = 1; } else if (y !== l) { if (q.t < 1 && y === q.e) q.t = 1 - q.t; else q.t = 0; q.e = l; q.l = y; } if (q.t < 1) q.t = min(1, q.t + dt / 0.5);
        const yaz = (s, sol) => { if (s === 2) return dortYaz(g, nu++, q, sol); const j = n[s]++; for (const m of [t.kb[s], t.yp[s]]) { m.instanceMatrix.array.set(q.M, j * 16); m.instanceColor.array.set(q.ton, j * 3); m.geometry.attributes.aSol.array[j] = sol; } };
        yaz(q.l, q.t); if (q.t < 1) yaz(q.e, -max(q.t, 0.0001));
      }
      for (const s of [0, 1]) for (const m of [t.kb[s], t.yp[s]]) { m.count = n[s]; m.visible = n[s] > 0; if (!n[s]) continue; for (const [a, b] of [[m.instanceMatrix, 16], [m.instanceColor, 3], [m.geometry.attributes.aSol, 1]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n[s] * b); a.needsUpdate = true; } }
      t.gy.count = gn; t.gy.visible = gn > 0; if (gn) { t.gy.instanceMatrix.clearUpdateRanges(); t.gy.instanceMatrix.addUpdateRange(0, gn * 16); t.gy.instanceMatrix.needsUpdate = true; }
    }
    g.instanceCount = nu; uYakin.visible = nu > 0; if (nu) for (const [a, b] of [['aYer', 4], ['aEk', 4], ['aTon', 3]]) { const x = g.attributes[a]; x.clearUpdateRanges(); x.addUpdateRange(0, nu * b); x.needsUpdate = true; }
  }
  // Ekran kartı kendini yenilerse uzak resimler yeniden çekilir
  function onar() { if (!U) return; const y = uzakPisir(UVAR, U[0].height / UVAR.length); const u = uYakin.material.userData.u; u.zUA.value = y[0].texture; u.zUB.value = y[1].texture; U = y; }
  return { kur, dik, sec, onar, atlasYap, yaprakMat, kabukMat, UV, TURLER, agacYap, yuvaOyuk, get atlas() { return atlas; }, get turler() { return VAR; }, get takim() { return takim; }, get uzakResim() { return U; }, get sayi() { return [YAKIN.length, TEPE.length]; } };
})();
