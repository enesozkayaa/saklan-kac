// =============================================================
// KİLER KEDİSİ - tekir ev kedisi: kısa burun, sivri kulak, iri dik bebekli göz, ince uzun kuyruk, beyaz çorap ve gerdan, çıngıraklı tasma. +z yönüne bakar.
// Kümes Soygunu oyunumuzun hayvan atölyesiyle yontulur; oyunda ölçeği hayvan.js TIPLER içindeki "ol" verir.
// 'sansar' asıl model (iskelet adı atölyeden kaldı); 'sansarT' üst üste çizilen kürk katmanları (uv.y = tüy boyu, uv.x = bacak payı: orada tüy aşağı akar).
// =============================================================
const O = require('./ortak.js'), { smin, smax, kis, yumusak, V, rkoni, kapsul, kure, elips, dilim, cizgi } = O, KNO = O.KNO;
const JB = [0.432, 0.366], A = V.n([0, -0.14, 0.990]), B = V.n([0, 0.990, 0.14]);
const H = (u, v, x = 0) => [x, JB[0] + A[1] * u + B[1] * v, JB[1] + A[2] * u + B[2] * v], hYon = (x, u, v) => V.n([x, A[1] * u + B[1] * v, A[2] * u + B[2] * v]), hUV = (y, z) => [(y - JB[0]) * A[1] + (z - JB[1]) * A[2], (y - JB[0]) * B[1] + (z - JB[1]) * B[2]], eB = (u, v, x, r) => elips(H(u, v, x), r, [A, B]);

// ---------- Gövde ----------
const govdeP = dilim([
  [-0.408, 0.322, 0.268, 0.028, 0], [-0.388, 0.350, 0.236, 0.055, 0], [-0.345, 0.376, 0.203, 0.081, 0], [-0.275, 0.395, 0.184, 0.093, 0.03], [-0.185, 0.404, 0.166, 0.099, 0.08], [-0.085, 0.400, 0.154, 0.102, 0.12],
  [0.005, 0.393, 0.150, 0.102, 0.12], [0.085, 0.385, 0.150, 0.100, 0.10], [0.155, 0.372, 0.157, 0.092, 0.08], [0.215, 0.365, 0.180, 0.080, 0.04], [0.262, 0.349, 0.214, 0.060, 0], [0.292, 0.322, 0.252, 0.034, 0],
].map(([z, t, b, w, k]) => ({ T: [t, z], B: [b, z], w, k, p: 2.1 })), { yuvarlak: 0.022 });
const boyunP = dilim([[[0.376, 0.115], [0.170, 0.262], 0.083, 0.05], [[0.398, 0.178], [0.218, 0.300], 0.078, 0.04], [[0.430, 0.236], [0.268, 0.332], 0.073, 0.03], [[0.466, 0.290], [0.318, 0.360], 0.069, 0.02], [[0.496, 0.338], [0.356, 0.388], 0.066, 0]].map(([T, Q, w, k]) => ({ T, B: Q, w, k })), { yuvarlak: 0.018 });
const kas = {
  sirt: cizgi([[0, 0.388, -0.28], [0, 0.394, -0.14], [0, 0.382, 0.02], [0, 0.368, 0.16]], [0.014, 0.014, 0.014, 0.016]), kurek: elips([0.063, 0.312, 0.148], [0.030, 0.070, 0.045], [[0, 0.86, -0.50]]), omuz: elips([0.066, 0.256, 0.200], [0.030, 0.044, 0.034]), kol: elips([0.079, 0.224, 0.134], [0.026, 0.046, 0.040]),
  gogus: elips([0.028, 0.226, 0.240], [0.034, 0.055, 0.036]), sagri: elips([0.047, 0.345, -0.296], [0.045, 0.046, 0.082]), but: elips([0.071, 0.270, -0.268], [0.036, 0.078, 0.066]), diz: elips([0.083, 0.212, -0.196], [0.021, 0.026, 0.024]),
};
const bacak = L => dilim(L.map(([y, a, b, x, w, p]) => ({ T: [y, a], B: [y, b], x, w, p: p || 2 })), { yuvarlak: 0.006 });
const onP = bacak([[0.315, 0.225, 0.085, 0.065, 0.040], [0.270, 0.213, 0.082, 0.075, 0.041], [0.230, 0.196, 0.080, 0.081, 0.039], [0.195, 0.181, 0.083, 0.084, 0.035], [0.160, 0.173, 0.099, 0.085, 0.0295], [0.125, 0.172, 0.113, 0.085, 0.0255], [0.095, 0.175, 0.121, 0.085, 0.0245], [0.070, 0.181, 0.127, 0.085, 0.0255], [0.048, 0.189, 0.132, 0.085, 0.0275], [0.030, 0.193, 0.136, 0.085, 0.0285]]);
const arkaP = bacak([[0.335, -0.165, -0.395, 0.060, 0.048], [0.290, -0.148, -0.398, 0.073, 0.050], [0.250, -0.142, -0.390, 0.081, 0.047], [0.215, -0.152, -0.378, 0.084, 0.041], [0.180, -0.188, -0.370, 0.084, 0.033], [0.150, -0.236, -0.377, 0.083, 0.0270], [0.122, -0.283, -0.387, 0.082, 0.0240], [0.100, -0.308, -0.391, 0.082, 0.0245], [0.080, -0.311, -0.379, 0.082, 0.0235], [0.060, -0.302, -0.363, 0.082, 0.0245], [0.044, -0.290, -0.354, 0.082, 0.0270], [0.030, -0.286, -0.350, 0.082, 0.0280]]);
// beş parmaklı pati
const PAR = [[-0.0232, 0.0075, 0.96], [-0.0080, 0.0205, 1.06], [0.0080, 0.0205, 1.06], [0.0232, 0.0075, 0.96]];
const pati = (x, z, s = 1) => { const L = PAR.map(([dx, dz, k]) => elips([x + dx * s, 0.0118 * k, z + dz * s], [0.0084 * k * s, 0.0118 * k, 0.0205 * k * s])), t = elips([x, 0.0165, z - 0.014 * s], [0.0290 * s, 0.0170, 0.0290 * s]); return (a, b, c) => { let d = t(a, b, c); for (const p of L) d = smin(d, p(a, b, c), 0.0045); return d; }; };
const PO = [0.085, 0.172, 1.0], PA = [0.082, -0.300, 0.98], patiO = pati(...PO), patiA = pati(...PA);
const kemO = elips([0.085, 0.202, 0.093], [0.013, 0.018, 0.013]), hockA = elips([0.082, 0.108, -0.388], [0.010, 0.017, 0.009]), olukA = kapsul([0.100, 0.150, -0.338], [0.098, 0.118, -0.362], 0.003);

// ---------- Baş ----------
const F = u => (u < 0.090 ? u : 0.090 + (u - 0.090) * 0.69) - (u > 0.12 ? 0.0345 : 0);
const basP = dilim([[-0.036, 0.040, -0.052, 0.050, 0, 2], [-0.006, 0.060, -0.068, 0.070, 0, 2.1], [0.026, 0.0705, -0.073, 0.081, 0, 2.2], [0.054, 0.0695, -0.0715, 0.083, 0, 2.2], [0.076, 0.0600, -0.0670, 0.0755, 0, 2.2], [0.093, 0.0440, -0.0620, 0.0600, 0.03, 2.2], [0.107, 0.0270, -0.0575, 0.0470, 0.05, 2.3], [0.119, 0.0150, -0.0520, 0.0375, 0.05, 2.3], [0.129, 0.0070, -0.0445, 0.0290, 0.02, 2.2], [0.1365, -0.0035, -0.0300, 0.0160, 0, 2]]
  .map(([u, t, b, w, k, p]) => ({ T: H(u, t).slice(1), B: H(u, b).slice(1), w, k, p })), { yuvarlak: 0.010 });
const GR = 0.0192, gN = hYon(0.42, 0.90, 0.15), GOZ = V.c(O.yakinlas(basP, H(0.0850, 0.0170, 0.0465), 0.0006), V.s(gN, GR * 0.60)), gE = V.n(V.c(hYon(-0.88, 0.42, -0.30), V.s(gN, V.d(hYon(-0.88, 0.42, -0.30), gN)))), gG = V.x(gN, gE);
// kulak: dik üçgen, önü oyuk; kökü geniş
const kulY = V.n([0.33, 0.94, -0.03]), kulN = V.n(V.c([0.40, 0.02, 0.91], V.s(kulY, V.d([0.40, 0.02, 0.91], kulY)))), kulX = V.x(kulY, kulN), KLK = H(0.004, 0.050, 0.0475), KL = 0.082, KR = 0.0345, KT = [0, 0.2, 0.4, 0.6, 0.8, 1], KRR = [1, 0.94, 0.79, 0.58, 0.33, 0.06], krr = t => { const q = kis(t, 0, 1) * 5, i = Math.min(4, Math.floor(q)); return KRR[i] + (KRR[i + 1] - KRR[i]) * (q - i); };
const kulNok = (kay, geri) => KT.map((v, i) => V.t(V.t(KLK, V.s(kulY, v * KL)), V.s(kulN, kay * KRR[i] + geri * v * v * KL))), kulDis = cizgi(kulNok(0, 0.05), KRR.map(v => v * KR), 0.004), kulIc = cizgi(kulNok(KR * 0.60, 0.05).map((q, i) => (i === 0 ? V.t(q, V.s(kulY, KL * 0.10)) : q)), KRR.map(v => Math.max(0.0012, v * KR - 0.0042)), 0.004), kulKok = elips(V.t(KLK, V.s(kulY, 0.002)), [0.0370, 0.0160, 0.0230], [kulY, kulN]), kulCep = () => 1;
const kulP = (x, y, z) => smax(kulDis(x, y, z), -kulIc(x, y, z), 0.0025);
const AV = -0.0335;      // ağız çizgisi
const bs = {
  elma: eB(0.038, -0.030, 0.056, [0.034, 0.045, 0.040]), kas: cizgi([H(0.056, 0.061, 0.016), H(0.077, 0.0510, 0.033), H(0.080, 0.0360, 0.0560)], [0.0075, 0.0078, 0.0055]), oluk: kapsul(H(0.070, 0.076, 0), H(0.098, 0.050, 0), 0.0045), cukur: eB(0.0960, 0.0040, 0.0470, [0.010, 0.013, 0.011]),
  kapak: kure(GOZ, GR + 0.0034), acik: elips(V.t(GOZ, V.s(gN, 0.0118)), [0.0142, 0.0176, 0.0240], [gE, gN]),
  dudak: eB(0.1150, -0.0235, 0.0182, [0.0180, 0.0190, 0.0165]), burun: eB(0.1335, -0.0040, 0, [0.0112, 0.0080, 0.0082]), delik: cizgi([H(0.1412, -0.0056, 0.0038), H(0.1392, -0.0058, 0.0076), H(0.1345, -0.0074, 0.0102)], [0.0016, 0.0020, 0.0011]), yarik: kapsul(H(0.1395, -0.0112, 0), H(0.1335, -0.0300, 0), 0.0010),
  cene: eB(0.1000, -0.0480, 0, [0.0185, 0.0270, 0.0105]), agizB: (() => { const c = H(0.1080, AV), h = [0.0350, 0.0009, 0.0235]; return (x, y, z) => { const p = [y - c[1], z - c[2]], a = Math.abs(p[0] * A[1] + p[1] * A[2]) - h[0], b = Math.abs(p[0] * B[1] + p[1] * B[2]) - h[1], d = Math.abs(x) - h[2]; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)); }; })(), bosluk: eB(0.0990, AV, 0, [0.0160, 0.0270, 0.0050]),
};
function basAlan(x, y, z) {
  let d = basP(x, y, z); d = smin(d, bs.elma(x, y, z), 0.020); d = smax(d, -bs.oluk(x, y, z), 0.012); d = smax(d, -bs.cukur(x, y, z), 0.012); d = smin(d, bs.kas(x, y, z), 0.011); d = smin(d, bs.dudak(x, y, z), 0.009); d = smin(d, bs.cene(x, y, z), 0.009); d = smin(d, bs.burun(x, y, z), 0.0040); d = smax(d, -bs.yarik(x, y, z), 0.0018); d = smax(d, -bs.delik(x, y, z), 0.0016);
  d = smax(d, -bs.agizB(x, y, z), 0.0016); d = smax(d, -bs.bosluk(x, y, z), 0.002); d = smin(d, bs.kapak(x, y, z), 0.0050); d = smax(d, -bs.acik(x, y, z), 0.0015); d = smin(d, kulKok(x, y, z), 0.010); d = smin(d, kulP(x, y, z), 0.0050); return smax(d, -kulCep(x, y, z), 0.006);
}
// ---------- Kuyruk ----------
const KN = 24, kuyY = O.egriNok([[0, 0.338, -0.372], [0, 0.350, -0.455], [0, 0.340, -0.555], [0, 0.313, -0.665], [0, 0.288, -0.780], [0, 0.279, -0.890], [0, 0.287, -0.985]], KN), kuyR = [0.0235, 0.0205, 0.0190, 0.0182, 0.0176, 0.0165, 0.0105], kuyrukK = cizgi(kuyY, kuyY.map((_, i) => { const q = i / KN * 6, k = Math.min(5, Math.floor(q)); return kuyR[k] + (kuyR[k + 1] - kuyR[k]) * (q - k); }), 0.006);
function sansar(x0, y, z) {
  const x = Math.abs(x0); let d = govdeP(x, y, z); d = smin(d, kas.sirt(x, y, z), 0.022);
  if (z > -0.05) { d = smin(d, kas.kurek(x, y, z), 0.026); d = smin(d, kas.gogus(x, y, z), 0.024); d = smin(d, kas.kol(x, y, z), 0.022); } if (z < 0.0) { d = smin(d, kas.sagri(x, y, z), 0.026); d = smin(d, kas.but(x, y, z), 0.026); d = smin(d, kas.diz(x, y, z), 0.018); }
  if (z > 0.04 && y > 0.12) { d = smin(d, boyunP(x, y, z), 0.058); d = smin(d, kas.omuz(x, y, z), 0.024); }
  if (y < 0.38 && z > -0.02 && z < 0.32) { d = smin(d, onP(x, y, z), 0.018); d = smin(d, kemO(x, y, z), 0.011); if (y < 0.10) d = smin(d, patiO(x, y, z), 0.007); } if (y < 0.42 && z < -0.04) { d = smin(d, arkaP(x, y, z), 0.019); if (y < 0.26) { d = smin(d, hockA(x, y, z), 0.008); d = smax(d, -olukA(x, y, z), 0.009); } if (y < 0.10) d = smin(d, patiA(x, y, z), 0.007); }
  if (z < -0.30) d = smin(d, kuyrukK(x, y, z), 0.016); if (z > 0.27 && y > 0.30) d = smin(d, basAlan(x, y, z), 0.011); return d;
}
const J = { govde: [0, 0.312, -0.285], bel: [0, 0.338, -0.150], gogus: [0, 0.336, 0.030], boyun1: [0, 0.318, 0.190], boyun2: [0, 0.346, 0.262], boyun3: [0, 0.390, 0.320], bas: [0, ...JB], cene: H(0.050, -0.040), kulakL: V.t(KLK, V.s(kulY, -0.004)), kapakL: GOZ, kolL: [0.060, 0.305, 0.158], onkolL: [0.083, 0.190, 0.122], elL: [0.085, 0.084, 0.148], bilekL: [0.085, 0.040, 0.157], toynakL: [0.085, 0.018, 0.176], uylukL: [0.064, 0.294, -0.282], baldirL: [0.084, 0.208, -0.200], incikL: [0.082, 0.104, -0.350], topukL: [0.082, 0.042, -0.321], tabanL: [0.082, 0.018, -0.296], dil: H(0.070, AV - 0.004) };
[0, 4, 8, 12, 16, 20].forEach((i, k) => { J['kuyruk' + (k + 1)] = kuyY[i]; });
const duzl = (y, z, a, b) => { const n = V.n([0, b[1] - a[1], b[2] - a[2]]); return (y - a[1]) * n[1] + (z - a[2]) * n[2]; };
const kuyT = (y, z) => { let en = 0, ed = 9; kuyY.forEach((p, i) => { const q = Math.hypot(y - p[1], z - p[2]); if (q < ed) { ed = q; en = i; } }); if (en > 0 && en < KN) { const a = kuyY[en], t = V.n(V.c(kuyY[en + 1], kuyY[en - 1])), h = V.l(V.c(kuyY[en + 1], kuyY[en - 1])) / 2; en += kis(((y - a[1]) * t[1] + (z - a[2]) * t[2]) / h, -0.5, 0.5); } return en; };
function kuyrukW(y, z) { const t = kuyT(y, z), g = [0, 4, 8, 12, 16, 20].map((m, k) => (k ? yumusak(m - 1.9, m + 1.9, t) : 1)), r = {}; let ust = 1; for (let k = 0; k < 6; k++) { const s = k < 5 ? g[k + 1] : 0; r['kuyruk' + (k + 1)] = ust * (1 - s); ust *= s; } return r; }
const basA = (u, v) => yumusak(-0.024, 0.024, u + 0.30 * v) * yumusak(-0.140, -0.098, v) * yumusak(-0.12, -0.06, u);
const agirlik = O.agirlikYap({
  J, hUV, boyunP, bas: basA, boyunMu: (y, z) => z > 0.10 && y > 0.17, boyunN: [0.4, 1.5, 1.4, 2.4, 2.4, 3.4],
  kulak: (x, y, z) => yumusak(0.008, 0.0, kulDis(x, y, z)) * yumusak(-0.004, 0.012, V.d(V.c([x, y, z], KLK), kulY)), kapak: (x, y, z) => { const q = V.c([x, y, z], GOZ); return yumusak(0.0272, 0.0228, V.l(q)) * yumusak(-0.0022, 0.0010, V.d(q, gG)) * yumusak(-0.001, 0.005, V.d(q, gN)); }, cene: (u, v) => yumusak(0.0006, -0.0006, v - AV + 0.022 * yumusak(0.084, 0.030, u)) * yumusak(0.028, 0.074, u),
  orta: -0.06, on: { x: [0.012, 0.058], y: [0.318, 0.205], z: [0.022, 0.092, 0.262, 0.196], alt: 0.138, d: [0.206, 0.172], e: [0.096, 0.073], t: [0.050, 0.032] }, arka: { x: [0.012, 0.056], y: [0.338, 0.215], z: [-0.080, -0.180], alt: 0.142, d: [-0.026, 0.022], dn: [-0.996, -0.087], e: [-0.017, 0.015], en: [-0.972, -0.236], t: [0.050, 0.032] }, tk: 0.007, tac: [() => 0.026, () => 0.026],
  kuyruk: (x, y, z) => (z < -0.345 && y > 0.18 ? yumusak(0.012, -0.003, kuyrukK(x, y, z)) * yumusak(-0.006, 0.040, duzl(y, z, kuyY[0], kuyY[2])) : 0), kuyrukW, govde: [-0.235, -0.075, -0.075, 0.075],
});

// ---------- Boya: koyu (tekir çizgiler, alındaki M, kuyruk halkaları) ve krem (çene, gerdan, karın, çoraplar) ----------
const kulKenar = (x, y, z) => { const q = V.c([x, y, z], KLK), t = V.d(q, kulY) / KL; return Math.max(kis(t, 0, 1) * 1.02, Math.abs(V.d(q, kulX)) / (KR * krr(t) + 1e-3)); };
const cizik = (f, k = 0.35) => yumusak(k, k + 0.42, Math.sin(f)), dal = (x, y, z) => 0.9 * Math.sin(y * 21 + z * 6) + 0.5 * Math.sin(z * 37 + x * 25) + 0.35 * Math.sin(y * 61 - z * 19);
function maske([x0, y, z], i, n = [0, 0, 1]) {
  const x = Math.abs(x0), [u, v] = hUV(y, z); let nk = 0, ak = 0;
  if (z > 0.33 && y > 0.33 && u > -0.03) {      // yüz
    const g = V.l(V.c([x, y, z], GOZ)), kl = kulDis(x, y, z), kc = kulKenar(x, y, z);
    const alin = yumusak(0.018, 0.034, v) * yumusak(0.100, 0.082, u), m = cizik(x * 330 + 1.35 + 0.6 * Math.sin(u * 60), 0.30) * alin * yumusak(0.066, 0.050, x), yanak = cizik(v * 175 + u * 46 + 0.9, 0.35) * yumusak(0.050, 0.062, x) * yumusak(0.082, 0.062, u) * yumusak(0.012, -0.006, v);
    nk = Math.max(0.85 * m, 0.75 * yanak, 0.55 * yumusak(0.0300, 0.0235, g) * yumusak(-0.004, 0.010, v), 0.60 * cizik(v * 150 + 0.4, 0.55) * yumusak(0.030, 0.020, x) * yumusak(0.086, 0.100, u) * yumusak(0.000, 0.012, v));
    ak = Math.max(yumusak(-0.006, -0.018, v) * yumusak(0.066, 0.094, u), yumusak(AV + 0.012, AV - 0.006, v) * yumusak(0.0, 0.035, u + 0.02), 0.72 * yumusak(0.0310, 0.0250, g) * yumusak(0.010, -0.006, v - 0.013)); nk *= 1 - ak; { const rk = 0.96 * yumusak(0.0250, 0.0214, g); nk = Math.max(nk, rk); ak *= 1 - rk; }      // göz kenarı: ince koyu sürme
    if (kl < 0.004) { ak = V.d(n, kulN) > 0.25 ? 0.55 * yumusak(0.60, 0.95, kc) : 0; nk = V.d(n, kulN) > 0.25 ? 0.05 : 0.30 + 0.45 * yumusak(0.70, 1.0, V.d(V.c([x, y, z], KLK), kulY) / KL); }
  } else if (z < -0.385 && kuyrukK(x, y, z) < 0.02) { const t = kuyT(y, z); nk = Math.max(0.95 * cizik(t * 1.75 + 0.3, 0.05), yumusak(20.5, 22, t)); }
  else {
    const f = z * 47 + dal(x, y, z), g = 0.90 * cizik(f, 0.20) * yumusak(0.022, 0.050, x) * yumusak(0.165, 0.205, y), sirt = 0.90 * yumusak(0.017, 0.006, Math.abs(x + 0.004 * Math.sin(z * 30))) * yumusak(0.350, 0.375, y), bac = 0.80 * cizik(y * 128 + z * 14 + 0.7 * Math.sin(z * 50), 0.35) * yumusak(0.225, 0.185, y) * yumusak(0.075, 0.105, y);
    nk = Math.max(g, sirt, bac);
  }
  if (z > 0.09 && y < 0.44 && u < 0.10) { const on = n[1] * -0.42 + n[2] * 0.90, gn = 0.056 + 0.016 * yumusak(0.40, 0.28, y) + 0.006 * Math.sin(y * 70), g = yumusak(gn + 0.012, gn - 0.008, x) * yumusak(-0.10, 0.30, on) * yumusak(0.150, 0.182, y); ak = Math.max(ak, g); nk *= 1 - g; }
  if (z < 0.33) { const kar = yumusak(0.205, 0.172, y + 0.006 * Math.sin(z * 60)) * yumusak(-0.35, -0.75, n[1]) * (y > 0.13 ? 1 : 0), cor = yumusak(0.072 + 0.010 * Math.sin(z * 90 + x * 40), 0.056, y); ak = Math.max(ak, kar, cor); nk *= 1 - Math.max(kar, cor); }
  return [Math.round(kis(nk, 0, 1) * 255), Math.round(kis(ak, 0, 1) * 255), 0];
}
// çıplak deri: burun, ağız kenarı, göz kapağı, taban, kulak içi
function uvm([x0, y, z], i, n = [0, 0, 1]) {
  const x = Math.abs(x0), [u] = hUV(y, z); let dr = 0;
  if (z > 0.40 && y > 0.33) dr = Math.max(yumusak(0.0026, 0.0004, bs.burun(x, y, z)) * (u > 0.124 ? 1 : 0), 0.8 * yumusak(0.0013, 0.0003, bs.agizB(x, y, z)) * (u > 0.080 ? 1 : 0));
  if (kulDis(x, y, z) < 0.004 && V.d(n, kulN) > 0.2 && y > 0.44) dr = Math.max(dr, 0.88 * yumusak(0.94, 0.55, kulKenar(x, y, z))); if (y < 0.006) dr = Math.max(dr, 0.85); return [0, dr];
}
// tüy boyu (1 = 3 cm): yüz ve patiler kısa; ense, but arkası, kuyruk uzun
const TC = [0, 0.386, 0.300], TN = V.n([0, 0.46, 0.89]);
const yazmaAlti = (x, y, z) => 1 - 0.72 * yumusak(0.022, 0.010, Math.abs(V.d(V.c([0, y, z], TC), TN)));      // tasmanın altında tüy yatık
const tuyBoy = (p, i, n) => tuyBoy0(p, i, n) * (p[2] > -0.01 && p[2] < 0.38 ? yazmaAlti(Math.abs(p[0]), p[1], p[2]) : 1);
function tuyBoy0([x0, y, z], i, n = [0, 0, 1]) {
  const x = Math.abs(x0), [u, v] = hUV(y, z);
  if (z > 0.34 && y > 0.33 && basA(u, v) > 0.35) {
    const g = V.l(V.c([x, y, z], GOZ)), kl = kulP(x, y, z); if (kl < 0.0035 && V.d(V.c([x, y, z], KLK), kulY) > 0.008) return V.d(n, kulN) > 0.2 ? 0.05 + 0.16 * yumusak(0.020, 0.008, V.d(V.c([x, y, z], KLK), kulY)) : 0.12; const ab = kis(0.090 + 0.56 * yumusak(0.088, -0.010, u) + 0.24 * yumusak(0.005, -0.040, v) * yumusak(0.110, 0.045, u), 0, 0.85);
    return ab * yumusak(0.0200, 0.0262, g) * yumusak(0.0010, 0.0060, bs.burun(x, y, z)) * yumusak(0.0002, 0.0040, bs.agizB(x, y, z));
  }
  if (z < -0.380 && kuyrukK(x, y, z) < 0.012) { const t = kuyT(y, z); return 0.62 + 0.10 * yumusak(0, 6, t) - 0.18 * yumusak(19, 24, t); }
  if (y < 0.150) return 0.07 + 0.20 * yumusak(0.045, 0.150, y); const e = yumusak(0.13, 0.30, z) * yumusak(0.25, 0.36, y);
  return kis(0.56 + 0.20 * e + 0.22 * yumusak(-0.27, -0.38, z) + 0.14 * yumusak(0.36, 0.40, y) + 0.10 * yumusak(0.20, 0.17, y), 0, 1.2) * yumusak(0.110, 0.225, y) + 0.27 * yumusak(0.225, 0.150, y);
}
// tüyün aktığı yön: 0 geriye, 1 aşağıya (bacaklar, göğüs önü)
const akis = ([x0, y, z]) => { const x = Math.abs(x0), [u, v] = hUV(y, z); if (basA(u, v) > 0.35 || z < -0.38) return 0; return Math.max(yumusak(0.235, 0.165, y) * yumusak(0.03, 0.06, x), 0.6 * yumusak(0.19, 0.27, z) * yumusak(0.36, 0.28, y)); };

const YK = 1.34, AY = y => (y <= 0.03 ? y : y < 0.20 ? 0.03 + (y - 0.03) * YK : y + 0.17 * (YK - 1)), AZ = z => (z > 0.08 ? z - 0.036 : z < -0.20 ? z : -0.20 + (z + 0.20) * (0.244 / 0.28));
const SON = p => [p[0], AY(p[1]), AZ(p[2])];
function bicim(h) { for (let i = 0; i < h.P.length; i += 3) { const y = h.P[i + 1], z = h.P[i + 2], ky = y > 0.03 && y < 0.20 ? YK : 1, kz = z > -0.20 && z < 0.08 ? 0.244 / 0.28 : 1; h.P[i + 1] = AY(y); h.P[i + 2] = AZ(z); const n = V.n([h.N[i], h.N[i + 1] / ky, h.N[i + 2] / kz]); h.N[i] = n[0]; h.N[i + 1] = n[1]; h.N[i + 2] = n[2]; } return h; }
function yap() {
  const hz = process.env.HIZLI ? 1.6 : 1, h = O.bos(), ek = { maske, uv: (p, i, n) => [tuyBoy(p, i, n), uvm(p, i, n)[1]], agirlik }, kes = (y, z) => (z - 0.350) * 0.97 + (y - 0.42) * 0.20, bas = () => O.say({ bas: 1 }, KNO), cn = () => O.say({ cene: 1 }, KNO), r = O.rastgele(77);
  const g = O.yont(sansar, [[-0.15, -0.006, -1.02], [0.15, 0.60, 0.44]], 0.0044 * hz, 6200, { eps: 0.0014, ao: [0.006, 0.014, 0.034, 0.075], ayikla: c => kes(c[1], c[2]) < 0.006, agirlik: (x, y, z) => (y < 0.045 ? 7 : y < 0.16 ? 2.2 : z < -0.42 ? 0.7 : 1) });
  const b = O.yont(sansar, [[-0.125, 0.33, 0.27], [0.125, 0.60, 0.56]], 0.0022 * hz, 7200, { eps: 0.0007, ao: [0.003, 0.007, 0.016, 0.038], ayikla: c => kes(c[1], c[2]) > -0.002, agirlik: (x, y, z) => { const q = V.l(V.c([Math.abs(x), y, z], GOZ)), [u] = hUV(y, z); return q < 0.029 ? 16 : u > 0.122 ? 9 : u > 0.078 ? 3.5 : kulDis(Math.abs(x), y, z) < 0.004 ? 2.4 : 1; } });
  const Ig = O.kat(h, g, ek), Ib = O.kat(h, b, ek), Iz = [], Id = [], It0 = [];
  for (const s of [1, -1]) { const a = O.gozAg([GOZ[0] * s, GOZ[1], GOZ[2]], [gN[0] * s, gN[1], gN[2]], [gE[0] * s, gE[1], gE[2]], GR, { iris: 1.16, bebek: [0.34, 0.80], halka: 14, dilim: 28 }); Iz.push(...O.kat(h, a, { maske: (p, i) => [...a.M[i], 80], agirlik: bas })); }
  const koni = (a, c, r0, ag, ton, yan = 5) => { const m = O.boru([a, V.t(a, V.s(V.c(c, a), 0.55)), V.t(a, V.s(V.c(c, a), 0.98)), c], [r0, r0 * 0.72, r0 * 0.18, 0.0001], yan); Id.push(...O.kat(h, m, { maske: () => [ton, 0, 55], agirlik: ag })); };
  for (const s of [1, -1]) {
    koni(H(F(0.1880), AV + 0.0030, 0.0112 * s), H(F(0.1900), AV - 0.0105, 0.0120 * s), 0.0025, bas, 0, 6); koni(H(F(0.1920), AV - 0.0035, 0.0088 * s), H(F(0.1945), AV + 0.0075, 0.0096 * s), 0.0022, cn, 0, 6);
    for (let i = 0; i < 3; i++) { koni(H(F(0.1965) - i * 0.0012, AV + 0.0015, (0.0014 + i * 0.0026) * s), H(F(0.1972) - i * 0.0012, AV - 0.0030, (0.0014 + i * 0.0026) * s), 0.0013, bas, 0, 4); koni(H(F(0.1945) - i * 0.0012, AV - 0.0030, (0.0013 + i * 0.0024) * s), H(F(0.1952) - i * 0.0012, AV + 0.0014, (0.0013 + i * 0.0024) * s), 0.0012, cn, 0, 4); }
    for (let i = 0; i < 4; i++) { const u = F(0.170) - i * 0.0105, x = (0.0175 + i * 0.0042) * s; koni(H(u, AV + 0.0030, x), H(u - 0.002, AV - 0.0052, x), 0.0032, bas, 0, 4); koni(H(u - 0.005, AV - 0.0034, x * 0.94), H(u - 0.006, AV + 0.0034, x * 0.94), 0.0030, cn, 0, 4); }
    // bıyıklar: dudak yastığından yana ve geriye uzun, ince teller; kaş ve yanakta birer ikişer
    const tel = (u, v, x, yon, boy, egr) => { const p0 = O.yakinlas((a, b2, c) => basAlan(Math.abs(a), b2, c), H(u, v, x * s), -0.001), d = hYon(yon[0] * s, yon[1], yon[2]), N = []; for (let i = 0; i <= 5; i++) { const q = i / 5; N.push(V.t(V.t(p0, V.s(d, boy * q)), V.t(V.s(A, -egr * q * q * boy), V.s(B, -0.30 * egr * q * q * boy)))); } const m = O.boru(N, q => 0.00095 * (1 - q * 0.86), 3); It0.push(...O.kat(h, m, { maske: () => [Math.round(r() * 70), 0, 55], agirlik: bas })); };
    for (let sr = 0; sr < 4; sr++) for (let k = 0; k < 4 - (sr > 2 ? 1 : 0); k++) tel(0.1235 - k * 0.0072 - sr * 0.001, -0.0125 - sr * 0.0052, 0.024 + k * 0.0024, [0.80 + 0.06 * k, 0.34 - 0.20 * k, 0.16 - sr * 0.17], 0.098 + k * 0.0150 + r() * 0.016, 0.30 + r() * 0.14);
    tel(0.074, 0.050, 0.034, [0.45, 0.25, 0.80], 0.052, 0.5); tel(0.068, 0.053, 0.030, [0.40, 0.10, 0.88], 0.046, 0.5); tel(0.052, -0.030, 0.070, [0.90, -0.10, -0.30], 0.050, 0.5);
  }
  // dil
  const yolD = [[0.068, AV - 0.0040], [0.084, AV - 0.0030], [0.099, AV - 0.0022], [0.110, AV - 0.0018], [0.118, AV - 0.0030], [0.122, AV - 0.0050]], genD = [0.0100, 0.0115, 0.0112, 0.0100, 0.0078, 0.0030], P = [], N = [], I = [], U = [], ns = yolD.length;
  yolD.forEach(([u, v], i) => { const a = yolD[Math.max(0, i - 1)], c = yolD[Math.min(ns - 1, i + 1)], t = V.n([0, c[1] - a[1], c[0] - a[0]]), nv = t[2], nu = -t[1]; for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2, cx = Math.cos(q) * genD[i], cv = Math.sin(q) * 0.0022 - 0.0016 * (1 - Math.pow(Math.cos(q), 2)) * (Math.sin(q) > 0 ? 1 : 0); P.push(...H(u + nu * cv, v + nv * cv, cx)); N.push(...hYon(Math.cos(q) * 0.5, nu * Math.sin(q), nv * Math.sin(q))); U.push(cx, i * 0.02); } });
  for (let i = 0; i < ns - 1; i++) for (let k = 0; k < 8; k++) { const a = i * 8 + k, c = i * 8 + (k + 1) % 8; I.push(a, c, a + 8, c, c + 8, a + 8); }
  Id.push(...O.kat(h, { P, N, I, U }, { maske: () => [0, 255, 55], agirlik: () => [[36, 1]] }));
  // tasma (sahibinin renginde) ve pirinç çıngırak
  const omur = p => agirlik([0, p[1], p[2]]), hal = []; { const X = [1, 0, 0], Y2 = V.n(V.x(TN, X)); for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + i / 40 * Math.PI * 2, d = V.t(V.s(X, Math.cos(a)), V.s(Y2, Math.sin(a))); let q = 0.02; for (let k = 0; k < 60; k++) { const e = 0.0035 - sansar(...V.t(TC, V.s(d, q))); if (Math.abs(e) < 2e-4) break; q += kis(e, -0.01, 0.02) * 0.9; } hal.push(V.t(TC, V.s(d, q))); } }
  const Tas = O.kat(h, O.kayis(sansar, hal, 0.0170, 0.0040, 0.0060, 64, { kapali: true }), { maske: () => [128, 128, 217], agirlik: omur }), on = hal.reduce((a, b) => (b[2] - b[1] * 0.5 > a[2] - a[1] * 0.5 ? b : a)), cn0 = V.t(on, [-on[0], -0.0190, 0.0080]);
  { const L = [], R = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI, ek = Math.abs(i - 6) < 1 ? 1.07 : 1; L.push(V.t(cn0, [0, Math.cos(a) * 0.0150, 0])); R.push(Math.max(0.0003, Math.sin(a) * 0.0150 * ek)); } Tas.push(...O.kat(h, O.boru(L, R, 18, { uv: 0.01 }), { maske: () => [230, 200, 230], agirlik: omur })); const hk = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2; hk.push(V.t(cn0, [Math.cos(a) * 0.0052, 0.0175 + Math.sin(a) * 0.0052, 0])); } Tas.push(...O.kat(h, O.boru(hk, hk.map(() => 0.0016), 6, { uv: 0.01 }), { maske: () => [220, 190, 230], agirlik: omur })); Tas.push(...O.kat(h, O.boru([V.t(cn0, [-0.0105, -0.0098, 0.0022]), V.t(cn0, [0, -0.0132, 0.0076]), V.t(cn0, [0.0105, -0.0098, 0.0022])], [0.0011, 0.0016, 0.0011], 5, { uv: 0.01 }), { maske: () => [10, 20, 230], agirlik: omur })); }
  bicim(h); O.paketle('sansar', h, [[...Ig, ...Ib, ...Iz, ...Id, ...It0, ...Tas], [...O.seyrek(h, Ig, 1900), ...O.seyrek(h, Ib, 1700), ...O.seyrek(h, Iz, 90), ...O.seyrek(h, Id, 160), ...O.seyrek(h, Tas, 260)], [...O.seyrek(h, Ig, 420), ...O.seyrek(h, Ib, 260)]]);
  // kürk katmanı ağı
  const t = O.bos(), k = O.yont(sansar, [[-0.15, 0.004, -1.02], [0.15, 0.60, 0.56]], 0.0058 * hz, 4400, { eps: 0.0014, ao: [0.006, 0.014, 0.034, 0.075], ayikla: c => tuyBoy(c) > 0.03, agirlik: (x, y, z) => (z > 0.36 && y > 0.33 ? 3.2 : 1) }), It = O.kat(t, k, { maske, uv: (p, i, n) => [akis(p), tuyBoy(p, i, n)], agirlik }); bicim(t); O.paketle('sansarT', t, [It, O.seyrek(t, It, 1700)]);
}
const JS = Object.fromEntries(Object.entries(J).map(([k, p]) => [k, SON(p)]));
module.exports = { yap, bicim, SON, sansar, agirlik, maske, H, V, J, A, B, hYon, hUV, GOZ, kuyY, boyunP, govdeP, basAlan, iskelet: { J: JS, kemik: [...O.KEMIK, 'dil', 'kuyruk5', 'kuyruk6'], ata: [...O.ATA, 7, 35, 37], goz: { e: gE, n: gN } } };
if (require.main === module) yap();
