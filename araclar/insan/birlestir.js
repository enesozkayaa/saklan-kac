// =============================================================
// KAHRAMANI BİRLEŞTİR: parçalar → vücut ölçüsü → tek ağ (kemik ağırlıkları, görünmeyen iç yüzler atılır,
// yumuşak gölge, orta ve uzak modeller) → sıkıştırılmış veri
// =============================================================
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const K = require('./dikis.js'), { Y, B, V, kis, yumusak, kolT, aynala, DEPO, PI } = K, { TIP } = require('./tipler.js'), { kaba } = require('./kaba.js'), C0 = require('./cadi.js'), J = B.J;
const EKK = ['sup', 'bone1', 'bone2', 'pesL', 'pesR', 'havlu', 'fiyonk', 'kon1', 'kon2', 'kon3', 'sol1', 'sol2', 'sag1', 'sag2', 'ens1', 'ens2', 'et0', 'et1', 'et2', 'et3', 'et4', 'et5', 'salL', 'salR', 'salA', 'kurd'];
const KEM = [...B.KEMIK, 'is1L', 'is2L', 'dg1L', 'dg2L', 'bpL', 'is1R', 'is2R', 'dg1R', 'dg2R', 'bpR', 'kolTL', 'kolTR', ...EKK], KN = Object.fromEntries(KEM.map((k, i) => [k, i]));
const ay = p => [-p[0], p[1], p[2]], KEP = { is1: B.elD(0.088, 0.030, -0.002), is2: B.elD(0.126, 0.034, 0.010), dg1: B.elD(0.0885, -0.009, -0.002), dg2: B.elD(0.1285, -0.011, 0.010), bp: B.elD(0.044, 0.050, 0.018) };
const sagAd = k => (typeof k === 'string' ? k.replace(/L$/, 'R') : k && k.map(([a, w]) => [a.replace(/L$/, 'R'), w]));

// ================= Kemik ağırlıkları =================
const burgu = (L, x, y, z) => { const o = []; for (const [k, w] of L) { if (k === 'kolL' || k === 'kolR') { const f = yumusak(0.03, 0.24, kolT(x, y, z)); o.push([k, w * (1 - f)], ['kolT' + k[3], w * f]); } else o.push([k, w]); } return o; };
const bed = (x, y, z, o) => burgu(B.agirlik(x, y, z, o).map(([k, w]) => [B.KEMIK[k], w]), x, y, z);
const dortle = L => { const t = {}; L.forEach(([k, w]) => { if (w > 0.002) t[k] = (t[k] || 0) + w; }); const l = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((q, e) => q + e[1], 0) || 1; return l.map(([k, w]) => [k, w / s]); };
const KOLK = /^(kol|on|el)/, BACK = /^(uyluk|baldir|ayak|parmak)/;
// zincir: t 0..1 → [baş, kemikler…] arasında yumuşak paylaşım
const zincir = (bas, L, t) => { const n = L.length, q = kis(t, 0, 1) * n, o = []; let i = Math.min(n - 1, Math.floor(q)), f = q - i; f = f * f * (3 - 2 * f); const onc = i ? L[i - 1] : bas; o.push([onc, 1 - f], [L[i], f]); return o; };
const koniT = (x, y, z) => { let e = 9, b = 0; const F = C0.koni.F; for (let i = 0; i < F.length; i++) { const p = F[i][0], d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; if (d < e) { e = d; b = i; } } return b / (F.length - 1); };
function agirlikF(k, ad, sag) {
  if (sag) k = sagAd(k); if (Array.isArray(k)) return () => k;
  switch (k) {
    case 'yuz': return (x, y, z) => bed(x, y, z, { kolYok: 1 });
    case 'sal': return (x, y, z) => { const L = bed(x, y, z, { elYok: 1 }).filter(([q]) => !BACK.test(q)), kl = L.reduce((t, [q, w]) => t + (KOLK.test(q) ? w : 0), 0), g = dortle(L.map(([q, w]) => (KOLK.test(q) ? [q, w * 0.62] : [q, w])).concat([['gogus', 0.38 * kl]])), u = z < -0.04 ? yumusak(1.30, 1.10, y) : yumusak(1.27, 1.14, y) * yumusak(0.25, 0.18, Math.abs(x)), e = z < -0.04 ? 'salA' : x > 0 ? 'salL' : 'salR'; return dortle([...g.map(([q, w]) => [q, w * (1 - 0.8 * u)]), [e, 0.8 * u]]); };
    case 'sac': return (x, y, z) => { const t = yumusak(1.66, 1.36, y), a = Math.atan2(x, z + 0.012), ar = yumusak(1.85, 2.35, Math.abs(a)), yan = x > 0 ? ['sol1', 'sol2'] : ['sag1', 'sag2']; return dortle([...zincir('bas', yan, t).map(([q, w]) => [q, w * (1 - ar)]), ...zincir('bas', ['ens1', 'ens2'], t).map(([q, w]) => [q, w * ar])]); };
    case 'siper': return () => [['bas', 1]];
    case 'koni': return (x, y, z) => zincir('bas', ['kon1', 'kon2', 'kon3'], yumusak(0.10, 0.98, koniT(x, y, z)));
    case 'bone': return (x, y) => zincir('bas', ['bone1', 'bone2'], yumusak(1.805, 2.02, y));
    case 'havlu': return (x, y) => dortle([['bel', yumusak(1.02, 1.12, y)], ['havlu', 1 - yumusak(1.02, 1.12, y)]]);
    case 'onluk': return (x, y) => { const f = yumusak(1.02, 0.70, y), l = yumusak(-0.09, 0.09, x); return dortle([['kalca', (1 - f) * yumusak(1.16, 1.02, y)], ['bel', (1 - f) * (1 - yumusak(1.16, 1.02, y))], ['pesL', f * l], ['pesR', f * (1 - l)]]); };
    case 'fiyonk': return (x, y, z) => { const f = yumusak(1.115, 1.03, y); return dortle([['bel', 1 - f], ['fiyonk', f]]); };
    case 'kurd': return (x, y, z) => { const f = yumusak(1.752, 1.66, y); return dortle([['bas', 1 - f], ['kurd', f]]); };
    case 'ayakkabi': return (x, y, z) => { const s = x > 0 ? 'L' : 'R', a = yumusak(0.150, 0.075, y - z * 0.10), p = yumusak(0.070, 0.115, z) * a; return dortle([['baldir' + s, 1 - a], ['ayak' + s, a - p], ['parmak' + s, p]]); };
    case 'pant': return (x, y, z) => bed(x, y, z, { elYok: 1, kolYok: 1 }).map(([q, w]) => [q.replace(/^(ayak|parmak)/, 'baldir'), w]);
    case undefined: return (x, y, z) => bed(x, y, z, { elYok: 1 });
    default: if (KN[k] === undefined) throw new Error('kemik yok: ' + k); return () => [[k, 1]];
  }
}
// kumaşın uçuşma payı (0..1): gölgelendirici bu kadar dalgalandırır
function ucus(ad, k, mal, x, y, z, m, i) {
  if (ad === 'etek_cadi') return yumusak(0.35, 1, m.U[i * 2 + 1] / 0.62); if (ad === 'sal_cadi') return mal === 'sacak' ? 0.9 : mal === 'ana' ? 0.6 * yumusak(1.32, 1.08, y) : 0; if (ad === 'sac_cadi') return 0.7 * yumusak(1.62, 1.32, y);
  if (ad === 'sapka_cadi') return mal === 'fiyonk' ? yumusak(1.75, 1.60, y) : k === 'siper' ? 0.28 * yumusak(0.13, 0.21, Math.hypot(x, z)) : 0; if (ad === 'onluk') return 0.8 * yumusak(0.95, 0.45, y); if (ad === 'havlu_asci') return 0.6 * yumusak(1.0, 0.8, y); if (mal === 'fiyonk') return yumusak(1.10, 0.92, y); if (ad === 'fular_asci') return 0.4 * yumusak(1.46, 1.38, y) * (z > 0 ? 1 : 0); if (ad === 'bone_asci') return 0.15 * yumusak(1.85, 2.0, y); return 0;
}
// Kol ile gövde arasındaki kumaş: ağırlıklar ağ üstünde yayılır → kol oynayınca yırtılmaz, esner
const DIRSEK = (x, y, z) => { if (x < 0.22) return 0.75 * yumusak(1.02, 1.12, y) * yumusak(1.44, 1.34, y) * yumusak(0.13, 0.18, x); const t = kolT(x, y, z); return 0.75 * yumusak(0.13, 0.20, t) * yumusak(0.46, 0.38, t); };
function agirlikYay(m, w, F) {
  const n = w.length, g = new Int32Array(n), M = new Map(); let u = 0; for (let i = 0; i < n; i++) { const k = Math.round(m.P[i * 3] * 1e4) + ',' + Math.round(m.P[i * 3 + 1] * 1e4) + ',' + Math.round(m.P[i * 3 + 2] * 1e4); let q = M.get(k); if (q === undefined) { q = u++; M.set(k, q); } g[i] = q; }
  const ad = [...new Set(w.flatMap(l => l.map(e => e[0])))], no = Object.fromEntries(ad.map((a, i) => [a, i])), S = ad.length, f = new Float64Array(u), kom = Array.from({ length: u }, () => new Set()); let A = new Float64Array(u * S);
  for (let i = 0; i < n; i++) { const q = g[i], x = Math.abs(m.P[i * 3]), y = m.P[i * 3 + 1]; for (let a = 0; a < S; a++) A[q * S + a] = 0; w[i].forEach(([k, v]) => { A[q * S + no[k]] = v; }); f[q] = F(x, y, m.P[i * 3 + 2]); }
  for (let t = 0; t < m.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = g[m.I[t + e]], b = g[m.I[t + (e + 1) % 3]]; if (a !== b) { kom[a].add(b); kom[b].add(a); } }
  for (let t = 0; t < 16; t++) { const Y2 = A.slice(); for (let q = 0; q < u; q++) { if (!f[q] || !kom[q].size) continue; for (let a = 0; a < S; a++) { let s = 0; for (const v of kom[q]) s += A[v * S + a]; Y2[q * S + a] = A[q * S + a] * (1 - f[q]) + f[q] * s / kom[q].size; } } A = Y2; }
  for (let i = 0; i < n; i++) if (f[g[i]]) w[i] = dortle(ad.map((a, j) => [a, A[g[i] * S + j]]));
}
// giysilerin gerçek uçları (örtülen yüzler atılınca oluşan kesikler sayılmaz)
function kenarlar(h) {
  const n = h.VP.length, g = new Int32Array(n), M = new Map(); let m = 0; for (let i = 0; i < n; i++) { const k = h.VP[i] + ',' + Math.round(h.P[i * 3] * 2e4) + ',' + Math.round(h.P[i * 3 + 1] * 2e4) + ',' + Math.round(h.P[i * 3 + 2] * 2e4); let q = M.get(k); if (q === undefined) { q = m++; M.set(k, q); } g[i] = q; }
  const s = new Map(), u = new Uint8Array(m); for (let t = 0; t < h.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = g[h.I[t + e]], b = g[h.I[t + (e + 1) % 3]]; if (a === b) continue; const k = Math.min(a, b) * m + Math.max(a, b); s.set(k, (s.get(k) || 0) + 1); } s.forEach((v, k) => { if (v === 1) { u[Math.floor(k / m)] = 1; u[k % m] = 1; } }); h.KE = Uint8Array.from({ length: n }, (_, i) => u[g[i]]);
}

// ================= Işın ızgarası =================
class Isin {
  constructor(P, I, h = 0.03) { this.P = P; this.I = I; this.h = h; const H = this.H = new Map(); for (let t = 0; t < I.length / 3; t++) { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) { const v = P[I[t * 3 + k] * 3 + e]; if (v < lo[e]) lo[e] = v; if (v > hi[e]) hi[e] = v; } const a = lo.map(v => Math.floor(v / h)), b = hi.map(v => Math.floor(v / h)); for (let i = a[0]; i <= b[0]; i++) for (let j = a[1]; j <= b[1]; j++) for (let l = a[2]; l <= b[2]; l++) { const q = (i + 200) * 160000 + (j + 200) * 400 + l + 200; const L = H.get(q); if (L) L.push(t); else H.set(q, [t]); } } this.gor = new Int32Array(I.length / 3).fill(-1); this.no = 0; }
  // en yakın çarpma: kabul(t, uzaklık, u, v) doğruysa sayılır
  at(o, d, en, kabul) { const { P, I, h, H, gor } = this, no = ++this.no; let iyi = en, bul = -1, bu = 0, bv = 0; const n = Math.ceil(en / (h * 0.5)); let son = -1; for (let s = 0; s <= n; s++) { const f = Math.min(en, s * h * 0.5); if (f > iyi + h) break; const ci = Math.floor((o[0] + d[0] * f) / h), cj = Math.floor((o[1] + d[1] * f) / h), cl = Math.floor((o[2] + d[2] * f) / h), q = (ci + 200) * 160000 + (cj + 200) * 400 + cl + 200; if (q === son) continue; son = q; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { if (Math.abs(a) + Math.abs(b) + Math.abs(c) > 1) continue; const L = H.get(q + a * 160000 + b * 400 + c); if (!L) continue; for (const t of L) { if (gor[t] === no) continue; gor[t] = no; const A = I[t * 3] * 3, B2 = I[t * 3 + 1] * 3, C = I[t * 3 + 2] * 3, e1x = P[B2] - P[A], e1y = P[B2 + 1] - P[A + 1], e1z = P[B2 + 2] - P[A + 2], e2x = P[C] - P[A], e2y = P[C + 1] - P[A + 1], e2z = P[C + 2] - P[A + 2], px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue; const id = 1 / det, tx = o[0] - P[A], ty = o[1] - P[A + 1], tz = o[2] - P[A + 2], u = (tx * px + ty * py + tz * pz) * id; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * id; if (v < 0 || u + v > 1) continue; const w = (e2x * qx + e2y * qy + e2z * qz) * id; if (w > 1e-5 && w < iyi && (!kabul || kabul(t, w, u, v))) { iyi = w; bul = t; bu = u; bv = v; } } } } return bul < 0 ? null : [bul, iyi, bu, bv]; }
}
const teget = n => { const a = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = V.n(V.x(a, n)); return [u, V.x(n, u)]; };

// ================= Vücut ölçüsü: kemik başına çarpıtma =================
function carpit(T) {
  const o = { gov: [1, 1], omuz: 1, kol: 1, on: 1, el: 1, bacak: 1, baldir: 1, ayak: 1, boyun: 1, bas: 1, gobek: 0, ...T.olcu }, M = {}, JY = {}; if (!T.kadin) { o.omuz *= 0.955; o.kol *= 0.96; }
  // M[k]: { S: 3x3, j: eski eklem, y: yeni eklem, R }
  const cap = (d, r) => { const m = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(r * ((i === j ? 1 : 0) - d[i] * d[j]) + d[i] * d[j]); return m; }, kos = (a, b, c) => [a, 0, 0, 0, b, 0, 0, 0, c], koy = (k, j, y, S) => { M[k] = { S, j, y }; JY[k] = y; };
  const [sx, sz] = o.gov, kx = sx * 0.5 + o.bacak * 0.5, kz = sz * 0.6 + o.bacak * 0.4, ek = (p, a, b) => [p[0] * a, p[1], p[2] * b];
  koy('kalca', J.kalca, J.kalca, kos(kx, 1, kz)); koy('bel', J.bel, ek(J.bel, sx, sz), kos(sx, 1, sz)); koy('gogus', J.gogus, ek(J.gogus, sx, sz), kos(sx, 1, sz)); koy('boyun', J.boyun, ek(J.boyun, 1, sz), kos(o.boyun, 1, o.boyun)); koy('bas', J.bas, J.bas, kos(o.bas, o.bas, o.bas)); 
  for (const k of ['bone1', 'bone2', 'kon1', 'kon2', 'kon3', 'sol1', 'sol2', 'sag1', 'sag2', 'ens1', 'ens2', 'kurd']) koy(k, J.bas, J.bas, kos(o.bas, o.bas, o.bas)); for (const k of ['pesL', 'pesR', 'havlu', 'fiyonk', 'salL', 'salR', 'salA']) koy(k, J.bel, ek(J.bel, sx, sz), kos(sx, 1, sz));
  for (const s of ['L', 'R']) {
    const c = p => (s === 'L' ? p : ay(p)), os = [J.omuz[0] * o.omuz, J.omuz[1], J.omuz[2] * sz], kay = V.c(os, J.omuz), k2 = (ad, j, S) => koy(ad + s, c(j), c(V.t(j, kay)), S), kd = c(B.kolY), od = c(B.onY);
    koy('kopru' + s, c(J.kopru), c([J.kopru[0] * o.omuz, J.kopru[1], J.kopru[2] * sz]), kos(o.omuz, 1, sz)); k2('kol', J.omuz, cap(kd, o.kol)); k2('kolT', J.omuz, cap(kd, o.kol)); k2('on', J.dirsek, cap(od, o.on)); k2('onT', J.dirsek, cap(od, o.on)); k2('el', J.elBilek, kos(o.el, o.el, o.el));
    const el = V.t(J.elBilek, kay); for (const p of ['is1', 'is2', 'dg1', 'dg2', 'bp']) koy(p + s, c(KEP[p]), c(V.t(el, V.s(V.c(KEP[p], J.elBilek), o.el))), kos(o.el, o.el, o.el));
    const ux = J.uyluk[0] * kx, bk = V.c([ux, J.uyluk[1], J.uyluk[2]], J.uyluk); koy('uyluk' + s, c(J.uyluk), c([ux, J.uyluk[1], J.uyluk[2]]), kos(o.bacak, 1, o.bacak)); const dy = V.t(J.diz, bk); koy('baldir' + s, c(J.diz), c(dy), kos(o.baldir, 1, o.baldir));
    // topuklu ayakkabı: ayak öne eğilir, taban yere düz basar
    const by = V.t(J.bilek, bk), eg = 0, cs = Math.cos(eg) * o.ayak, sn = Math.sin(eg) * o.ayak, RA = [o.ayak, 0, 0, 0, cs, -sn, 0, sn, cs]; koy('ayak' + s, c(J.bilek), c(by), RA); const pf = V.c(J.parmak, J.bilek), py = V.t(by, [pf[0] * o.ayak, pf[1] * cs - pf[2] * sn, pf[1] * sn + pf[2] * cs]); koy('parmak' + s, c(J.parmak), c(py), kos(o.ayak, o.ayak, o.ayak));
  }
  const uyg = (m, p) => { const x = p[0] - m.j[0], y = p[1] - m.j[1], z = p[2] - m.j[2], S = m.S; return [m.y[0] + S[0] * x + S[1] * y + S[2] * z, m.y[1] + S[3] * x + S[4] * y + S[5] * z, m.y[2] + S[6] * x + S[7] * y + S[8] * z]; };
  return { M, JY, o, uyg };
}
function ters3(m) { const [a, b, c, d, e, f, g, h, i] = m, D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g); return [(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D, (f * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f) / D, (d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D]; }

// ================= Üçgen listesi sadeleştirme (köşe üretmez, dikişleri kaynatıp geri açar) =================
function seyrek({ P, N, U, KE }, I0, hedef, W, esnek = 1) {
  const kim = new Map(), g = new Map(), uy = []; for (const i of I0) { if (g.has(i)) continue; const k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4); let q = kim.get(k); if (q === undefined) { q = uy.length; kim.set(k, q); uy.push([]); } g.set(i, q); uy[q].push(i); }
  const Q = new Float64Array(uy.length * 3); uy.forEach((l, q) => { for (let e = 0; e < 3; e++) Q[q * 3 + e] = P[l[0] * 3 + e]; }); const I = [], as = []; for (let t = 0; t < I0.length; t += 3) { const a = g.get(I0[t]), b = g.get(I0[t + 1]), c = g.get(I0[t + 2]); if (a === b || b === c || a === c) continue; I.push(a, b, c); as.push(t); }
  // kaba: köşe izini tutmak için üçgen sırası korunmaz → her yeni üçgende köşeye en uygun eş seçilir
  const r = kaba(Q, I, hedef, { W, esnek, asil: q => uy[q].some(i => KE[i]), nor: (q, m) => { let en = -1; for (const i of uy[q]) en = Math.max(en, N[i * 3] * m[0] + N[i * 3 + 1] * m[1] + N[i * 3 + 2] * m[2]); return en; } }), J2 = []; for (let t = 0; t < r.length; t += 3) { const p = [r[t], r[t + 1], r[t + 2]].map(q => [Q[q * 3], Q[q * 3 + 1], Q[q * 3 + 2]]), n = V.n(V.x(V.c(p[1], p[0]), V.c(p[2], p[0]))); const sec = []; for (let e = 0; e < 3; e++) { const l = uy[r[t + e]]; let en = l[0], ed = 1e9; for (const v of l) { let d = 1 - (N[v * 3] * n[0] + N[v * 3 + 1] * n[1] + N[v * 3 + 2] * n[2]); if (sec.length) { const o = sec[0], uz = V.l(V.c(p[e], p[0])), du = Math.hypot(U[v * 2] - U[o * 2], U[v * 2 + 1] - U[o * 2 + 1]); d += Math.max(0, du / (uz + 0.01) - 1.5) * 2; } if (d < ed) { ed = d; en = v; } } sec.push(en); } J2.push(...sec); }
  return J2;
}


// Her parça kendi payını korur: tiplerdeki pay: [yakın, orta, uzak]
const payi = p => p.pay || [0.6, 0.25, 0.07];
function parcaSeyrek(h, L, ham, liste, kd, W, esnek) {
  const g = new Map(), o = []; for (let t = 0; t < liste.length; t += 3) { const q = h.VP[liste[t]]; let l = g.get(q); if (!l) g.set(q, l = []); l.push(liste[t], liste[t + 1], liste[t + 2]); }
  g.forEach((l, q) => { const n0 = ham.get(q), hd = Math.max(Math.ceil(n0 * payi(L[q])[kd - 1]), Math.min(n0, [0, 40, 16, 6][kd])), r = hd >= l.length / 3 ? l : seyrek(h, l, hd, W, esnek); for (const i of r) o.push(i); }); return o;
}
// ================= Bir kahraman =================
function topBirlestir(P0) {   // [{m, ...}] → tek dizi (parça sınırlarıyla)
  const n = P0.reduce((t, p) => t + p.m.P.length / 3, 0), r = { P: new Float64Array(n * 3), N: new Float64Array(n * 3), A: new Float64Array(n), U: new Float64Array(n * 2), D: new Float64Array(n), F: new Float64Array(n), W: new Array(n), I: [], TP: [], VP: new Int32Array(n) }; let o = 0;
  P0.forEach((p, q) => { const m = p.m, k = m.P.length / 3; r.P.set(m.P, o * 3); r.N.set(m.N, o * 3); r.A.set(m.A, o); r.U.set(m.U, o * 2); r.D.set(m.D, o); r.F.set(p.F, o); for (let i = 0; i < k; i++) { r.W[o + i] = p.w[i]; r.VP[o + i] = q; } for (let i = 0; i < m.I.length; i += 3) { r.I.push(m.I[i] + o, m.I[i + 1] + o, m.I[i + 2] + o); r.TP.push(q); } o += k; }); return r;
}
function parcalari(T) {
  const L = [], C = carpit(T), tr = Object.fromEntries(Object.entries(C.M).map(([k, m]) => [k, ters3(m.S)]));
  T.parca.forEach(([ad, mal, kat, ek = {}]) => K.al(ad).forEach(p => {
    const mt = mal[p.mal]; if (!mt) throw new Error(T.ad + ' ' + ad + ' malzeme yok: ' + p.mal); const m = { ...p.m, P: Float64Array.from(p.m.P), N: Float64Array.from(p.m.N) }, sag = !!m.sag, n = m.P.length / 3; if (!m.D) m.D = new Float64Array(n).fill(9); const elF = ad === 'el' || ad === 'el_kol' ? new Float64Array(n) : null; if (elF) for (let i = 0; i < n; i++) { const q = [Math.abs(m.P[i * 3]) - J.elBilek[0], m.P[i * 3 + 1] - J.elBilek[1], m.P[i * 3 + 2] - J.elBilek[2]]; m.D[i] = kis((V.d(q, B.elA) + 0.04) / 0.16, 0, 1) * 0.04; elF[i] = kis(V.d(q, B.elT) / 0.08, 0, 1); } const kk = ad === 'onluk' ? 'onluk' : p.mal === 'fiyonk' ? (ad === 'sapka_cadi' ? 'kurd' : 'fiyonk') : p.k, F = agirlikF(kk, ad, sag), w = new Array(n), Fl = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2]; w[i] = m.K && m.K[i] ? dortle(m.K[i]) : dortle(F(x, y, z)); Fl[i] = elF ? elF[i] : ucus(ad, p.k, p.mal, x, y, z, m, i); }
    if ((ad === 'ceket_asci' || ad === 'elbise_cadi') && !p.k) agirlikYay(m, w, DIRSEK);
    if (!m.son) for (let i = 0; i < n; i++) { const q = [0, 0, 0], v = [0, 0, 0], P = [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]], N = [m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]]; for (const [k, a] of w[i]) { const M = C.M[k], u = C.uyg(M, P), t = tr[k]; for (let e = 0; e < 3; e++) { q[e] += a * u[e]; v[e] += a * (t[e] * N[0] + t[3 + e] * N[1] + t[6 + e] * N[2]); } } const l = Math.hypot(...v) || 1; for (let e = 0; e < 3; e++) { m.P[i * 3 + e] = q[e]; m.N[i * 3 + e] = v[e] / l; } }
    L.push({ ad, m, w, F: Fl, mt, kat, az: ek.az || 0, pay: ek.pay, k: p.k, mal: p.mal, deri: mt.s === 1 || mt.s === 2 || mt.s === 27, it: ek.it !== 0 && mt.s !== 1 && mt.s !== 27, ortmez: [3, 12, 16, 17].includes(mt.s) || kat >= 6, gizlenmez: kat >= 6 || mt.s === 2 || ad === 'corap_cadi' || ad === 'bot_cadi' || ad === 'etek_cadi' });
  }));
  // son ölçü: ölçek + dikey kayma (cadıda süpürgedeki yer, aşçıda taban yerde)
  let y0 = T.y0; if (y0 === undefined) { y0 = 9; for (const p of L) if (p.ad === T.taban) for (let i = 1; i < p.m.P.length; i += 3) y0 = Math.min(y0, p.m.P[i]); }
  const s = T.s; for (const p of L) if (!p.m.son) for (let i = 0; i < p.m.P.length; i += 3) { p.m.P[i] *= s; p.m.P[i + 1] = (p.m.P[i + 1] - y0) * s; p.m.P[i + 2] *= s; }
  const son = q => [q[0] * s, (q[1] - y0) * s, q[2] * s], bs = C.o.bas, basa = q => son([J.bas[0] + (q[0] - J.bas[0]) * bs, J.bas[1] + (q[1] - J.bas[1]) * bs, J.bas[2] + (q[2] - J.bas[2]) * bs]), JS = {}; for (const k of KEM) JS[k] = son(C.JY[k] || J.bas);
  const ek = { bone1: basa([0.004, 1.82, -0.012]), bone2: basa([0.020, 1.91, -0.020]), kon1: basa(C0.koni.F[8][0]), kon2: basa(C0.koni.F[24][0]), kon3: basa(C0.koni.F[41][0]), sol1: basa([0.085, 1.66, 0.020]), sol2: basa([0.095, 1.52, 0.045]), sag1: basa([-0.085, 1.66, 0.020]), sag2: basa([-0.095, 1.52, 0.045]), ens1: basa([0, 1.66, -0.105]), ens2: basa([0, 1.50, -0.128]), kurd: basa([0.140, 1.750, -0.080]), pesL: son([0.10, 1.02, 0.16]), pesR: son([-0.10, 1.02, 0.16]), havlu: son([0.235, 1.12, 0.10]), fiyonk: son([0, 1.115, -0.17]), salL: son([0.10, 1.27, 0.13]), salR: son([-0.10, 1.27, 0.13]), salA: son([0, 1.30, -0.14]) }; for (let i = 0; i < 6; i++) { const a = i * PI / 3; ek['et' + i] = [Math.sin(a) * 0.155, 0.500, Math.cos(a) * 0.140]; } Object.assign(JS, ek);
  JS.sup = T.binici ? [0, 0.43, 0] : [0, 0, 0]; if (T.binici) for (const y of ['L', 'R']) { const c = q => (y === 'L' ? q : ay(q)); JS['uyluk' + y] = c(C0.BAC.H); JS['baldir' + y] = c(C0.BAC.K); JS['ayak' + y] = c(C0.BAC.A); JS['parmak' + y] = c(C0.BAC.P); }
  return { L, JS, y0, bs };
}

// Üst katmanın dışına taşan alt kumaş içeri çekilir: hiçbir giysi ötekinin içinden çıkmaz
function altla(h, L) {
  const is_ = new Isin(h.P, h.I), n = h.P.length / 3, kat = L.map(p => (p.it ? p.kat : -1)), PAY = 0.0040, it = new Float64Array(n), un = t => { const [a, b, c] = [0, 1, 2].map(e => h.I[t * 3 + e] * 3), P = h.P; return V.n(V.x([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]])); }; let say = 0;
  for (let i = 0; i < n; i++) { const p = L[h.VP[i]]; if (!p.it) continue; const N = [h.N[i * 3], h.N[i * 3 + 1], h.N[i * 3 + 2]], P = [h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]], uy = t => kat[h.TP[t]] > p.kat && Math.abs(V.d(un(t), N)) > 0.30 && V.d([h.N[h.I[t * 3] * 3], h.N[h.I[t * 3] * 3 + 1], h.N[h.I[t * 3] * 3 + 2]], N) > 0.25;
    let c = is_.at(V.t(P, V.s(N, 0.0004)), V.s(N, -1), p.k === 'pant' || p.k === 'ayakkabi' ? 0.028 : 0.045, uy); if (c) { it[i] = c[1] + PAY; say++; continue; } c = is_.at(V.c(P, V.s(N, 0.0004)), N, PAY, uy); if (c) it[i] = PAY - c[1]; }
  // itme komşulara yumuşak yayılır (aynı yerdeki köşeler birlikte)
  const kay = new Map(), g = new Int32Array(n); let m = 0; for (let i = 0; i < n; i++) { const a = h.VP[i] + ',' + Math.round(h.P[i * 3] * 2e4) + ',' + Math.round(h.P[i * 3 + 1] * 2e4) + ',' + Math.round(h.P[i * 3 + 2] * 2e4); let q = kay.get(a); if (q === undefined) { q = m++; kay.set(a, q); } g[i] = q; } let D = new Float64Array(m); for (let i = 0; i < n; i++) D[g[i]] = Math.max(D[g[i]], it[i]); const T0 = D.slice();
  for (let t = 0; t < 3; t++) { const S = new Float64Array(m), K2 = new Float64Array(m); for (let q = 0; q < h.I.length; q += 3) for (let e = 0; e < 3; e++) { const a = g[h.I[q + e]], b = g[h.I[q + (e + 1) % 3]]; S[a] += D[b]; K2[a]++; S[b] += D[a]; K2[b]++; } for (let q = 0; q < m; q++) if (K2[q]) D[q] = Math.max(T0[q], 0.62 * S[q] / K2[q] + 0.30 * D[q]); }
  const deri = t => L[h.TP[t]].deri && L[h.TP[t]].mt.s !== 2; for (let i = 0; i < n; i++) { const q = g[i], d = D[q]; if (d < 0.0006 || L[h.VP[i]].deri) continue; const N = [h.N[i * 3], h.N[i * 3 + 1], h.N[i * 3 + 2]], c = is_.at(V.t([h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]], V.s(N, 0.0004)), V.s(N, -1), d + 0.004, deri); if (c) D[q] = Math.min(D[q], Math.max(0, c[1] - 0.0028)); }      // derinin altına inmez
  const oy = new Uint8Array(m); for (let i = 0; i < n; i++) { const d = D[g[i]]; if (d < 0.0006) continue; oy[g[i]] = 1; for (let e = 0; e < 3; e++) h.P[i * 3 + e] -= h.N[i * 3 + e] * d; } const NN = new Float64Array(m * 3); for (let q = 0; q < h.I.length; q += 3) { const [a, b, c] = [0, 1, 2].map(e => h.I[q + e] * 3), P = h.P, v = V.x([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]); for (const j of [a, b, c]) for (let e = 0; e < 3; e++) NN[g[j / 3] * 3 + e] += v[e]; }
  for (let i = 0; i < n; i++) { if (!oy[g[i]]) continue; let v = V.n([NN[g[i] * 3], NN[g[i] * 3 + 1], NN[g[i] * 3 + 2]]), N = [h.N[i * 3], h.N[i * 3 + 1], h.N[i * 3 + 2]]; if (V.d(v, N) < 0) v = V.s(v, -1); v = V.n(V.t(V.s(v, 0.6), V.s(N, 0.4))); if (V.d(v, N) > 0.2) for (let e = 0; e < 3; e++) h.N[i * 3 + e] = v[e]; } return say;
}
// Üstteki kıyafetin tamamen örttüğü iç yüzler çizilmesin
function gizliAt(h, L, uzunEtek) {
  // kol kalkınca delik kalmasın: koldaki kumaşı yalnız aynı koldaki kumaş örter, gövdedekini yalnız gövdedeki
  const kolda = Uint8Array.from({ length: h.P.length / 3 }, (_, i) => (h.W[i].reduce((t, [k, w]) => t + (/^(kol|on|el|is\d|dg\d|bp)/.test(k) ? w : 0), 0) > 0.5 ? (h.P[i * 3] > 0 ? 1 : 2) : 0));   // üstteki kıyafetin tamamen örttüğü iç yüzler çizilmesin
  const is_ = new Isin(h.P, h.I), n = h.P.length / 3, giz = new Uint8Array(n), kat = L.map(p => (p.ortmez ? -1 : p.kat)); let say = 0;
  for (let i = 0; i < n; i++) { const q = h.VP[i], p = L[q];  if (p.gizlenmez) continue; const N = [h.N[i * 3], h.N[i * 3 + 1], h.N[i * 3 + 2]], P = [h.P[i * 3], h.P[i * 3 + 1], h.P[i * 3 + 2]], [a, b] = teget(N); let ok = true; const uz = 0.095, eg = 0.75, py = 0.016; for (const [s, t] of [[0, 0], [eg, 0], [-eg, 0], [0, eg], [0, -eg]]) { const d = V.n(V.t(N, V.t(V.s(a, s), V.s(b, t)))), c = is_.at(V.c(P, V.s(N, 0.001)), d, uz * (s || t ? 1.35 : 1), (t2, w, u, v) => kat[h.TP[t2]] > p.kat && kolda[h.I[t2 * 3]] === kolda[i] && h.D[h.I[t2 * 3]] * (1 - u - v) + h.D[h.I[t2 * 3 + 1]] * u + h.D[h.I[t2 * 3 + 2]] * v > py); if (!c) { ok = false; break; } } if (ok) giz[i] = 1; }
  const I = [], TP = []; for (let t = 0; t < h.TP.length; t++) { if (giz[h.I[t * 3]] && giz[h.I[t * 3 + 1]] && giz[h.I[t * 3 + 2]]) { say++; continue; } I.push(h.I[t * 3], h.I[t * 3 + 1], h.I[t * 3 + 2]); TP.push(h.TP[t]); } h.I = I; h.TP = TP; return say;
}
function tip(no) {
  const T = TIP[no], { L, JS, y0, bs } = parcalari(T), h = topBirlestir(L), ham = (kenarlar(h), h.TP.length), itilen = altla(h, L) + altla(h, L), atilan = gizliAt(h, L), n = h.P.length / 3;
  // çevre gölgesi: şapka siperi, yaka altı, şal kenarı, koltuk altı
  { const is_ = new Isin(h.P, h.I), YN = []; for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, r = Math.sqrt(u), a = i * 2.39996; YN.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]); } const kul = new Uint8Array(n); h.I.forEach(i => { kul[i] = 1; }); for (let i = 0; i < n; i++) { if (!kul[i] || L[h.VP[i]].mt.s === 2) continue; const N = [h.N[i * 3], h.N[i * 3 + 1], h.N[i * 3 + 2]], P = [h.P[i * 3] + N[0] * 0.003, h.P[i * 3 + 1] + N[1] * 0.003, h.P[i * 3 + 2] + N[2] * 0.003], [a, b] = teget(N); let t = 0; for (const d of YN) { const c = is_.at(P, V.t(V.s(N, d[2]), V.t(V.s(a, d[0]), V.s(b, d[1]))), 0.16, (t2, w) => w > 0.0015 && !(w < 0.020 && L[h.TP[t2]].kat > L[h.VP[i]].kat && L[h.TP[t2]].kat < 6)); if (c) t += 1 - (c[1] / 0.16) ** 0.7 * 0.8; } h.A[i] *= 1 - 0.78 * t / YN.length; } }
  // listeler: [ten yakın][giysi yakın][orta][uzak] — her biri bir öncekinden seyreltilir: köşeler ortak, geçişte sıçrama olmaz
  const sec = f => { const o = []; for (let t = 0; t < h.TP.length; t++) if (f(L[h.TP[t]])) o.push(h.I[t * 3], h.I[t * 3 + 1], h.I[t * 3 + 2]); return o; }, ten0 = sec(p => p.deri), giy0 = sec(p => !p.deri), oran = {}; h.TP.forEach(q => { const a = L[q].ad; oran[a] = (oran[a] || 0) + 1; });
  const BB = JS.bas, yuz = (x, y, z) => y > BB[1] && z > BB[2] + 0.02 && Math.abs(x) < 0.09, azsiz = (l, f) => { const o = []; for (let t = 0; t < l.length; t += 3) if (f(L[h.VP[l[t]]])) o.push(l[t], l[t + 1], l[t + 2]); return o; };
  const ham3 = new Map(), W5 = (x, y, z) => (yuz(x, y, z) ? 4 : 1); for (const l of [ten0, giy0]) for (let t = 0; t < l.length; t += 3) { const q = h.VP[l[t]]; ham3.set(q, (ham3.get(q) || 0) + 1); }
  const ten = parcaSeyrek(h, L, ham3, ten0, 1, W5, 1), giy = parcaSeyrek(h, L, ham3, giy0, 1, W5, 1), ort = parcaSeyrek(h, L, ham3, azsiz([...ten, ...giy], p => p.az !== 1), 2, W5, 1), uzk = parcaSeyrek(h, L, ham3, azsiz(ort, p => !p.az), 3, W5, 2), r3 = p => p.map(v => +v.toFixed(4));
  const cikti = paketle(T.ad, h, L, [ten, giy, ort, uzk], { ad: T.ad, s: T.s, y0: +y0.toFixed(5), bs, q: 0.00020, J: KEM.map(k => r3(JS[k])) });
  console.log(T.ad, 'ham', ham, 'itilen', itilen, 'atılan', atilan, '| ten', ten.length / 3, 'giysi', giy.length / 3, 'orta', ort.length / 3, 'uzak', uzk.length / 3, 'köşe', cikti.n, cikti.kb + ' KB |', Object.entries(oran).map(([a, v]) => a + ':' + v).join(' '));
}
// ================= Paketleme =================
const zig = v => (v << 1) ^ (v >> 31);
function paketle(ad, h, L, listeler, ek) {
  const sira = [], y = new Int32Array(h.P.length / 3).fill(-1); listeler.forEach(l => l.forEach(i => { if (y[i] < 0) { y[i] = sira.length; sira.push(i); } })); const n = sira.length, duz = [], duzlem = d => { const a = Buffer.alloc(d.length), c = Buffer.alloc(d.length); for (let i = 0; i < d.length; i++) { a[i] = d[i] & 255; c[i] = (d[i] >> 8) & 255; } duz.push(a, c); }, fark = f => { let o = 0; const r = new Array(n); for (let i = 0; i < n; i++) { const v = f(sira[i]); r[i] = zig(v - o); o = v; } duzlem(r); }, bayt = f => duz.push(Buffer.from(Uint8Array.from({ length: n }, (_, i) => f(sira[i]))));
  const lo = [9, 9, 9]; sira.forEach(i => { for (let e = 0; e < 3; e++) lo[e] = Math.min(lo[e], h.P[i * 3 + e]); }); const q = ek.q || 0.00016; for (let e = 0; e < 3; e++) fark(i => Math.round((h.P[i * 3 + e] - lo[e]) / q));
  const okt = i => { let x = h.N[i * 3], yy = h.N[i * 3 + 1], z = h.N[i * 3 + 2]; const s = Math.abs(x) + Math.abs(yy) + Math.abs(z) || 1; x /= s; yy /= s; if (z < 0) { const a = (1 - Math.abs(yy)) * (x < 0 ? -1 : 1), c = (1 - Math.abs(x)) * (yy < 0 ? -1 : 1); x = a; yy = c; } return [Math.round(x * 255), Math.round(yy * 255)]; }; fark(i => okt(i)[0]); fark(i => okt(i)[1]);
  if (h.W[0]) { const kw = new Map(); sira.forEach(i => { const w = h.W[i].map(([k, v]) => [KN[k], Math.round(v * 50)]).filter(e => e[1] > 0).sort((a, b) => a[0] - b[0]); let t = w.reduce((s, e) => s + e[1], 0), b = 0; w.forEach((e, j) => { if (e[1] > w[b][1]) b = j; }); w[b][1] += 50 - t; kw.set(i, w); }); for (let e = 0; e < 4; e++) bayt(i => kw.get(i)[e]?.[0] ?? 0); for (let e = 1; e < 4; e++) bayt(i => kw.get(i)[e]?.[1] ?? 0); }
  bayt(i => Math.round(kis(h.A[i], 0, 1) * 63)); bayt(i => Math.round(kis(h.D[i] / 0.04, 0, 1) * 31)); bayt(i => Math.round(kis(h.F[i], 0, 1) * 31));
  fark(i => Math.round(h.U[i * 2] * 1500)); fark(i => Math.round(h.U[i * 2 + 1] * 1500));
  let ust = 0; const kod = []; listeler.forEach(l => l.forEach(i => { const v = y[i], c = ust - v; if (c === 0) ust++; else if (c < 0) throw new Error('sıra bozuk'); kod.push(c); })); duzlem(kod);
  // malzeme aralıkları (köşeler parça sırasıyla geldiği için kısa)
  const b = []; for (let i = 0; i < n; i++) { const p = h.VP[sira[i]]; if (!b.length || b[b.length - 1][2] !== p) b.push([i, 0, p]); b[b.length - 1][1]++; } const mt = [], mi = new Map(), B2 = b.map(([, k, p]) => { const m = L[p].mt, a = [parseInt(m.r.slice(1), 16), m.d, m.s, Math.round(m.p * 100), L[p].kat], s = a.join(); if (!mi.has(s)) { mi.set(s, mt.length); mt.push(a); } return [k, mi.get(s)]; });
  const ham = Buffer.concat(duz), veri = zlib.deflateRawSync(ham, { level: 9, memLevel: 9 }), kayit = { ...ek, n, l: listeler.map(l => l.length / 3), lo: lo.map(v => +v.toFixed(5)), q, mt, b: B2, ham: ham.length }; fs.writeFileSync(path.join(DEPO, ad + '.json'), JSON.stringify(kayit)); fs.writeFileSync(path.join(DEPO, ad + '.def'), veri); return { n, kb: (veri.length / 1024).toFixed(0) };
}

function topla() {
  const v = [], T = {}; let top = 0; TIP.forEach(t => { const f = path.join(DEPO, t.ad); if (!fs.existsSync(f + '.json')) return; const k = JSON.parse(fs.readFileSync(f + '.json')), b = fs.readFileSync(f + '.def'); k.v = v.length; v.push(b.toString('base64')); top += b.length; T[t.ad] = k; });
  // yüz boyasının ölçüleri (ayakta duruştaki yüz → modeldeki yer)
  const BS = require('./bas.js'), yz = {}; for (const [ad, o] of [['cadi', BS.CADI], ['asci', BS.ASCI]]) { const f = BS.kafa(o); yz[ad] = { goz: f.goz.map(q => +q.toFixed(5)), gr: +f.gozR.toFixed(5), o: { goz: o.goz, dudak: o.dudak } }; }
  const js = '// Bu dosya elle yazılmaz: araclar/insan/pisir.js üretir (cadı ve aşçının modelleri). Açan: insan.js\nconst InsanVeri = ' + JSON.stringify({ kemik: KEM, tip: T, yuz: yz }) + ';\nInsanVeri.v = ' + JSON.stringify(v) + ';\n'; fs.writeFileSync(path.join(__dirname, '..', '..', 'insan-veri.js'), js); console.log('insan-veri.js', (js.length / 1024).toFixed(0) + ' KB');
}
module.exports = { tip, topla, KEM, KN };
