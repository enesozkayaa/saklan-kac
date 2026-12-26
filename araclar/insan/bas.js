// =============================================================
// KAFA YONTUSU: göz kapağı, burun kanadı, dudak, gülüş çizgisi, kulak kıvrımı… hepsi uzaklık alanı (SDF)
// Ölçüler metre; +z ön, +x karakterin solu. İki yüz de aynı işlevden, farklı ölçülerle çıkar.
// Dudak ve göz sınırı işlevleri (agizSekil, gozAc) yüz boyasıyla (insan.js) aynı sayılarla çalışır.
// =============================================================
const Y = require('./yontu.js'), B = require('./beden.js'), { smin, smax, kis, yumusak, V, rkoni, kure, elips } = Y;
const GOZ = [0.0318, 1.6955, 0.0705], GR = 0.0121;
const g3 = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], e = (z - c[2]) / r[2], t = a * a + b * b + e * e; return t > 9 ? 0 : Math.exp(-t); };
// denetim noktalarından yumuşak eğri (Catmull-Rom); son sütun yarıçap
function egri(P, n = 4) { const L = [], m = P.length - 1; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const t = j / n, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; L.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } L.push(P[m]); return L; }
// noktalar arası yuvarlak boru: [[x,y,z,r], …]
function yol(L, k = 0.004) { const P = []; for (let i = 0; i + 1 < L.length; i++) P.push(rkoni(L[i], L[i + 1], L[i][3], L[i + 1][3])); return (x, y, z) => { let d = P[0](x, y, z); for (let i = 1; i < P.length; i++) d = smin(d, P[i](x, y, z), k); return d; }; }
// çizgiye uzaklık (yarıçapsız) + yol boyunca konum
function cizgiD(L) { return (x, y, z) => { let en = 9, t = 0; for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1), d = Math.hypot(px - bx * h, py - by * h, pz - bz * h); if (d < en) { en = d; t = (i + h) / (L.length - 1); } } return [en, t]; }; }

// ---------- Göz açıklığı (önden, metre): eksi = açıklığın içi ----------
function gozAc(o) {
  const xi = -0.0152, xo = 0.0146, Hu = o.ust ?? 0.0054, Hl = o.alt ?? 0.0052, eg = o.egim ?? 0.0012;
  return (dx, dy) => { const t = (dx - xi) / (xo - xi); if (t <= 0) return Math.hypot(dx - xi, dy + 0.0014); if (t >= 1) return Math.hypot(dx - xo, dy - eg); const c = -0.0014 + (eg + 0.0014) * t, u = c + Hu * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.86)), 0.70), a = c - Hl * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.16)), 0.80); return Math.max(dy - u, a - dy); };
}
// ---------- Ağız: dudak sınırları (x ≥ 0): üst kenar, birleşme çizgisi, alt kenar ----------
function agizSekil(o) {
  const W = 0.0262 * (o.en ?? 1), K = o.kose ?? 0, k = o.kalin ?? 1, y0 = 1.6320;
  const t = x => kis(x / W, 0, 1), ym = x => y0 - 0.0009 * Math.exp(-((x / 0.0042) ** 2)) + 0.0006 * Math.sin(Math.PI * t(x)) + K * Math.pow(Math.min(1.25, x / W), 2.4);
  return { W, ym, yu: x => ym(x) + k * (o.ustK ?? 1) * 0.0072 * Math.pow(1 - Math.pow(t(x), 1.9), 0.85) * (1 - 0.17 * Math.exp(-((x / 0.0026) ** 2))) + 0.0005 * Math.exp(-(((x - 0.0050) / 0.0022) ** 2)), yl: x => ym(x) - k * 0.0090 * Math.pow(1 - Math.pow(t(x), 2.2), 0.80) };
}
function dudakYuk(S, k) {      // dudakların kabarıklığı (m)
  const Au = 0.0033 * k, Al = 0.0043 * k;
  return (x, y) => { const t = kis(x / S.W, 0, 1), th = Math.pow(1 - t * t, 0.6), m = S.ym(x), u = S.yu(x), l = S.yl(x); if (y >= m) { const s = (y - m) / Math.max(1e-5, u - m); return Au * th * (s <= 1 ? 0.42 + 0.58 * Math.sin(Math.PI * (1 - s) * 0.72) : 0.42 * Math.exp(-(y - u) / 0.0028)); } const s = (m - y) / Math.max(1e-5, m - l); return Al * th * (s <= 1 ? 0.30 + 0.70 * Math.sin(Math.PI * (1 - s) * 0.70) : 0.30 * Math.exp(-(l - y) / 0.0030)); };
}

// ---------- Kulak: kendi düzleminde (a öne, b yukarı, c dışa) ----------
function kulak(o = {}) {
  const s = o.boy ?? 1, M = o.yer || [0.0765, 1.6865, -0.0070], u = V.n([0.05, 1, -0.24]), n0 = V.n([Math.cos(o.ac ?? 0.42), 0.02, -Math.sin(o.ac ?? 0.42)]), f = V.n(V.x(u, n0)), n = V.x(f, u);
  const mm = L => L.map(p => p.map(v => v * 1e-3)), hel = yol(egri(mm([[4, 1, -1.5, 1.4], [10.0, 9, 0.6, 2.0], [10, 20, 2.0, 2.3], [3, 29, 3.0, 2.6], [-7, 29.5, 3.8, 2.7], [-14.5, 21, 4.6, 2.6], [-17, 9, 5.0, 2.4], [-15.5, -4, 4.2, 2.1], [-11, -14.5, 2.8, 2.1], [-5, -22, 1.4, 2.4]]), 3), 0.0008);
  const anti = yol(egri(mm([[2.5, -13.5, 2.0, 2.4], [-5, -10, 2.4, 2.3], [-9.2, -1, 2.8, 2.4], [-7.8, 9, 2.4, 2.3], [-2, 17, 1.2, 1.9], [4, 21.5, 0.4, 1.3]]), 3), 0.0008), anti2 = yol(egri(mm([[-7.5, 9, 2.2, 2.0], [0, 12.0, 0.8, 1.7], [7, 12.5, -0.4, 1.1]]), 3), 0.0008);
  const yap = elips([-0.0025, 0.006, 0.0000], [0.0150, 0.0260, 0.0032]), lob = elips([0.0005, -0.0230, 0.0008], [0.0076, 0.0088, 0.0038]), kon = elips([0.0015, -0.0030, 0.0042], [0.0082, 0.0115, 0.0078]), tra = elips([0.0098, -0.0050, 0.0018], [0.0036, 0.0062, 0.0036]), kok = elips([0.004, 0.002, -0.0065], [0.0115, 0.0230, 0.0075]);
  return (x, y, z) => { const p0 = (x - M[0]) / s, p1 = (y - M[1]) / s, p2 = (z - M[2]) / s, a = -(p0 * f[0] + p1 * f[1] + p2 * f[2]), b = p0 * u[0] + p1 * u[1] + p2 * u[2], c = p0 * n[0] + p1 * n[1] + p2 * n[2]; if (a * a + b * b + c * c > 0.0030) return Math.sqrt(a * a + b * b + c * c) - 0.040; let d = smin(yap(a, b, c - 0.10 * Math.max(0, -a)), lob(a, b, c), 0.007); d = smin(d, kok(a, b, c), 0.006); d = smax(d, -kon(a, b, c), 0.0035); d = smin(d, hel(a, b, c), 0.0024); d = smin(d, smin(anti(a, b, c), anti2(a, b, c), 0.003), 0.0032); d = smin(d, tra(a, b, c), 0.0034); return d * s; };
}

// ---------- Kafa ----------
function kafa(o) {
  const c = { genis: 1, yuzEn: 0, yanak: [0.0400, 1.6500, 0.0430, 0.0240, 0.0280, 0.0230], elmacik: [0.0180, 0.0140, 0.0180], cene: [1, 0, 0], gidi: 0, kas: 1, torba: 0.5, gulus: 0.5, sakak: 0.5, avurt: 0, ...o }, bn = { en: 1, sirt: [[1.7035, 0.0765, 0.0066], [1.6875, 0.0880, 0.0062], [1.6750, 0.0945, 0.0072], [1.6645, 0.0995, 0.0095]], kanat: 1, kanatY: 0, ...(o.burun || {}) }, dd = { kalin: 1, en: 1, kose: 0, ...(o.dudak || {}) }, gz = o.goz || {};
  const [cw, ch, cz, cy = 1] = c.cene, f = c.yuzEn, E = gz.boy ?? 1, GC = [GOZ[0], GOZ[1], GOZ[2] - (E - 1) * 0.0105], R = GR * E;
  // kafatası ve yüz kütlesi
  const kt = elips([0, 1.7250, -0.0130], [0.0760 * c.genis, 0.0880, 0.0965]), art = elips([0, 1.705, -0.045], [0.0690 * c.genis, 0.0720, 0.0660]), alin = elips([0, 1.7370, 0.0245], [0.0620 * c.genis, 0.0540, 0.0600]), yuz = elips([0, 1.6640, 0.0230], [0.0580 + f, 0.0780, 0.0600]);
  const cen = rkoni([0.0140 * cw, 1.6005 + ch, 0.0640 + cz], [0.0520 * cw + f * 0.6, 1.6340, 0.0020], 0.0200, 0.0190), cenO = elips([0, 1.5990 + ch, 0.0705 + cz], [0.0210 * cw, 0.0160, 0.0180]), cenP = elips([0.0070 * cw * cy, 1.5985 + ch, 0.0805 + cz], [0.0100, 0.0095, 0.0085]), alt = elips([0, 1.6170, 0.0220], [0.0440 + f, 0.0220, 0.0420]);
  const elm = elips([0.0470 + f * 0.6, 1.6760, 0.0540], c.elmacik, [[-0.35, 1, -0.2]]), gid = c.gidi ? elips([0, 1.5900 - 0.004 * c.gidi, 0.0260], [0.0500, 0.0150 + 0.008 * c.gidi, 0.0470], [[0, 1, -0.25]]) : null;
  // kaş kemiği, göz çukuru, üst kapak katı, alt torba
  const kq = 0.72 + 0.28 * c.kas, kasK = yol(egri([[0.0050, 1.7105, 0.0810, 0.0074], [0.0190, 1.7135, 0.0790, 0.0086 * kq], [0.0350, 1.7150, 0.0720, 0.0086 * kq], [0.0490, 1.7105, 0.0590, 0.0080]], 3), 0.003);
  const cuk = elips([GC[0] - 0.0010, GC[1] + 0.0005, 0.0905], [0.0205, 0.0140, 0.0170]), hY = gz.kat ?? 0, hood = yol(egri([[0.0185, 1.7070 + hY * 0.3, 0.0778, 0.0048], [0.0290, 1.7100 + hY, 0.0765, 0.0064], [0.0400, 1.7092 + hY * 1.3, 0.0708, 0.0066], [0.0490, 1.7030 + hY * 1.6, 0.0615, 0.0056]], 3), 0.002);
  const tr = c.torba, torb = yol(egri([[0.0195, 1.6866, 0.0765, 0.0028], [0.0290, 1.6832, 0.0768, 0.0044], [0.0395, 1.6840, 0.0712, 0.0046], [0.0480, 1.6885, 0.0628, 0.0034]], 3), 0.002), torC = cizgiD(egri([[0.0160, 1.6870, 0.0835], [0.0230, 1.6790, 0.0840], [0.0330, 1.6755, 0.0800], [0.0440, 1.6795, 0.0720]], 3));
  const ac = gozAc(gz), kar = elips([GC[0] - 0.0136 * E, GC[1] - 0.0016, GC[2] + 0.0040], [0.0024, 0.0022, 0.0022]);
  // burun
  const be = bn.en, ka = bn.kanat, bs = bn.sirt, [uy, uz] = bs[3], sirt = yol(egri(bs.map(([y, z, r]) => [0, y, z, r]), 3), 0.003), yanB = rkoni([0.0045, 1.6960, 0.0755], [0.0088 * be, 1.6675, 0.0850], 0.0062, 0.0088), ky = 1.6600 + bn.kanatY;
  const kn = elips([0.0116 * be, ky, 0.0890], [0.0062 * ka, 0.0072 * ka, 0.0108], [[0.12, 1, 0.10], [0.34, 0, 1]]), ucY = elips([0.0046 * be, uy - 0.0004, uz + 0.0016], [0.0062 * be, 0.0068, 0.0066]);
  const kolm = rkoni([0, uy - 0.0062, uz + 0.0016], [0, 1.6530, 0.0905], 0.0038, 0.0042), del = elips([0.0064 * be, ky - 0.0085, 0.0915], [0.0030 * be, 0.0052, 0.0056], [[0.30, 1, 0.10], [-0.25, 0, 1]]);
  const kivC = cizgiD(egri([[0.0146 * be, ky + 0.0085, 0.0900], [0.0190 * be, ky + 0.0040, 0.0850], [0.0192 * be, ky - 0.0035, 0.0830], [0.0145 * be, ky - 0.0078, 0.0855]], 3));
  // ağız
  const S = agizSekil(dd), dY = dudakYuk(S, dd.kalin), agz = elips([0, 1.6340, 0.0600], [0.0420, 0.0290, 0.0285]), mod = elips([S.W + 0.0075, 1.6320 + dd.kose, 0.0650], [0.0075, 0.0115, 0.0085]);
  const nl0 = S.W + 0.0070, nlC = cizgiD(egri([[0.0185 * be, ky + 0.0060, 0.0840], [0.0268, 1.6530, 0.0830], [nl0 - 0.0006, 1.6410, 0.0770], [nl0 + 0.0022, 1.6290, 0.0700], [nl0 + 0.0008, 1.6170, 0.0660]], 3)), gl = c.gulus, yY = c.yanak, yan = elips([yY[0], yY[1], yY[2]], [yY[3], yY[4], yY[5]]), malar = elips([0.0355 + f * 0.3, 1.6640, 0.0610], [0.0195, 0.0165, 0.0165 + 0.004 * gl], [[-0.45, 1, 0.1]]);
  const kul = kulak(o.kulak), boy = B.boyunP, bk = o.boyun ?? 1, asim = o.asim ?? 0.0010;
  const F = (x0, y, z) => {
    const xs = x0 + asim * Math.sin((y - 1.60) * 26) + asim * 0.6 * Math.sin(z * 40), sol = x0 >= 0 ? 1 : -1, x = Math.sqrt(xs * xs + 2.2e-6);
    let d = smin(kt(x, y, z), art(x, y, z), 0.05); d = smin(d, alin(x, y, z), 0.05);
    d = smin(d, yuz(x, y, z), 0.045); d = smin(d, alt(x, y, z), 0.03); d = smin(d, cen(x, y, z), 0.028); d = smin(d, cenO(x, y, z), 0.018); d = smin(d, cenP(x, y, z), 0.016); d = smin(d, elm(x, y, z), 0.026); d = smin(d, yan(x, y, z), 0.028); if (gid) d = smin(d, gid(x, y, z), 0.016);
    d += 0.0065 * c.sakak * g3(x, y, z, [0.070, 1.717, 0.040], [0.022, 0.030, 0.026]) + 0.0060 * c.avurt * g3(x, y, z, [0.052, 1.640, 0.040], [0.020, 0.020, 0.030]);
    if (z > 0.030 && y > 1.585 && y < 1.755) {
      d = smin(d, agz(x, y, z), 0.026); d = smin(d, kasK(x, y, z), 0.014); d = smax(d, -cuk(x, y, z), 0.0140); d += 0.0022 * g3(x, y, z, [0.0150, 1.6965, 0.080], [0.0050, 0.0080, 0.010]);
      // burun
      let b = smin(sirt(x, y, z), yanB(x, y, z), 0.010); b = smin(b, ucY(x, y, z), 0.006); b = smin(b, kn(x, y, z), 0.0085); b = smin(b, kolm(x, y, z), 0.0045); d = smin(d, b, 0.0100);
      const [kv, kt2] = kivC(x, y, z); d += 0.0015 * Math.exp(-((kv / 0.0022) ** 2)) * Math.sin(Math.PI * kis(0.12 + 0.80 * kt2, 0, 1));
      // yanak yastığı ve gülüş çizgisi
      const [nl, nt] = nlC(x, y, z), g1 = Math.sin(Math.PI * kis(nt * 0.84 + 0.10, 0, 1)); d = smin(d, malar(x, y, z), 0.018 - 0.006 * gl); d += (0.0005 + 0.0020 * gl) * g1 * Math.exp(-((nl / (0.0028 + 0.0012 * gl)) ** 2));
      // ağız: dudak kabarığı, birleşme çizgisi, köşe, dudak altı çukuru, burun altı oluğu
      if (z > 0.055 && y > 1.600 && y < 1.660) {
        d = smin(d, mod(x, y, z), 0.014); const ym = S.ym(x); d -= dY(x, y); const wx = kis((S.W + 0.0030 - x) / 0.006, 0, 1), ay = y - ym; d += 0.0036 * wx * Math.exp(-((ay / 0.00135) ** 2)); d += 0.0016 * Math.exp(-(((x - S.W - 0.0004) / 0.0024) ** 2) - (((y - S.ym(S.W)) / 0.0030) ** 2));
        d += 0.0030 * Math.exp(-((x / 0.0150) ** 2) - (((y - 1.6165 - ch * 0.4) / 0.0042) ** 2)); d += yumusak(1.6545, 1.6510, y) * yumusak(1.6385, 1.6410, y) * (0.0011 * Math.exp(-((x / 0.0024) ** 2)) - 0.0009 * Math.exp(-(((x - 0.0050) / 0.0019) ** 2)));
      }
      // gözler: kapak kabuğu, katlar, açıklık
      const dx = (x - GC[0]) / E, dy = (y - GC[1]) / E, dz = z - GC[2], rad = Math.hypot(x - GC[0], y - GC[1], dz); if (Math.abs(dx) < 0.034 && Math.abs(dy) < 0.034) {
        d = smin(d, rad - (R + 0.0022), 0.0060); if (tr > 0) d = smin(d, torb(x, y, z) + 0.0018 * (1 - tr), 0.0050); d = smin(d, hood(x, y, z) + (gz.kapak ?? 0), 0.0026 + (gz.yumusak ?? 0) * 0.004);
        const [tc] = torC(x, y, z); d += (0.0005 + 0.0010 * tr) * Math.exp(-((tc / 0.0032) ** 2));
        const s = ac(dx, dy) * E; d = smax(d, -Math.max(s, R - 0.0004 - rad, GC[2] + 0.0004 - z), 0.0016); d = smin(d, kar(x, y, z), 0.0014);
      }
      d = smax(d, -del(x, y, z), 0.0018);
    }
    if (z < 0.030) d = smin(d, kul(x, y, z), 0.0055);
    if (y < 1.70) d = smin(d, boy(x / bk, y, (z + 0.02) / bk - 0.02) * bk + Math.max(0, y - 1.585) ** 2 * 13, 0.022 + 0.008 * c.gidi);
    if (o.ek) d = o.ek(d, x, y, z, sol, smin, smax);
    return d;
  };
  F.goz = GC; F.gozR = R; F.agiz = S; F.ac = ac; F.E = E; return F;
}

// ---------- İki kahramanın yüzü ----------
const ASCI = { genis: 1.02, yuzEn: 0.0050, yanak: [0.0450, 1.6480, 0.0450, 0.0265, 0.0300, 0.0250], elmacik: [0.0205, 0.0155, 0.0195], cene: [1.10, 0.0010, 0.0005], gidi: 1.0, kas: 1.45, torba: 0.80, gulus: 0.85, sakak: 0.25, boyun: 1.10,
  burun: { en: 1.22, sirt: [[1.7030, 0.0770, 0.0074], [1.6880, 0.0885, 0.0074], [1.6760, 0.0955, 0.0088], [1.6655, 0.1015, 0.0116]], kanat: 1.16 }, dudak: { kalin: 1.0, en: 1.06, kose: 0.0014, ustK: 0.8 }, goz: { boy: 1.06, ust: 0.0052, alt: 0.0052, egim: 0.0000, kat: -0.0004 }, kulak: { boy: 1.08, ac: 0.50, yer: [0.0835, 1.6865, -0.0070] }, asim: 0.0011 };
const CADI = { genis: 0.955, yuzEn: -0.0055, yanak: [0.0375, 1.6440, 0.0400, 0.0190, 0.0250, 0.0195], elmacik: [0.0215, 0.0125, 0.0190], cene: [0.62, -0.0045, 0.0060, 0.3], gidi: 0, kas: 0.10, torba: 0.55, gulus: 0.62, sakak: 0.7, avurt: 0.8, boyun: 0.76,
  burun: { en: 0.90, sirt: [[1.7030, 0.0785, 0.0055], [1.6890, 0.0965, 0.0056], [1.6740, 0.1050, 0.0061], [1.6575, 0.1095, 0.0076]], kanat: 1.02, kanatY: 0.0016 }, dudak: { kalin: 1.08, en: 1.02, kose: 0.0028 }, goz: { boy: 1.13, ust: 0.0062, alt: 0.0053, egim: 0.0022, kat: 0.0022 }, kulak: { boy: 1.0, ac: 0.40 }, asim: 0.0013 };

module.exports = { kafa, kulak, gozAc, agizSekil, yol, egri, cizgiD, g3, ASCI, CADI, GOZ, GR };
