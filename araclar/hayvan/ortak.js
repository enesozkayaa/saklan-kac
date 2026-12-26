// =============================================================
// HAYVAN ATÖLYESİ - ortak araçlar (Sahte Haydut oyunumuzdan) (Node; oyunla gelmez)
// dilim(): yandan görünüş çizgilerinden (üst/alt ya da ön/arka hat) gövde alanı kurar
// tutam(): yele/kuyruk telleri · izgara(): örtü gibi yüzeyler · kayis(): kemer/koşum · paketle(): sıkıştırma
// =============================================================
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const Y = require('./yontu.js'), { smin, smax, kis, yumusak, V, rkoni, kapsul, kure, elips, kutu } = Y;
const DEPO = process.env.HAYVAN_DEPO || path.join(os.tmpdir(), 'saklankac-hayvan'); if (!fs.existsSync(DEPO)) fs.mkdirSync(DEPO, { recursive: true });

// ---------- Dilimli gövde ----------
// Anahtar: { T:[y,z], B:[y,z], w: yarı genişlik, k: alt taraf daha geniş (+) / dar (-), p: köşelilik (2 = elips), x: yana kayma }
function dilim(K, o = {}) {
  const n = o.ara ?? 5, S = [], al = i => K[Math.max(0, Math.min(K.length - 1, i))];
  const cr = (i, t, f) => { const a = f(al(i - 1)), b = f(al(i)), c = f(al(i + 1)), d = f(al(i + 2)); return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t); };
  const kes = (i, t) => { const T = [cr(i, t, q => q.T[0]), cr(i, t, q => q.T[1])], B = [cr(i, t, q => q.B[0]), cr(i, t, q => q.B[1])], a = Math.hypot(T[0] - B[0], T[1] - B[1]) / 2; return { my: (T[0] + B[0]) / 2, mz: (T[1] + B[1]) / 2, dy: (T[0] - B[0]) / (2 * a), dz: (T[1] - B[1]) / (2 * a), a, w: cr(i, t, q => q.w), k: cr(i, t, q => q.k || 0), p: cr(i, t, q => q.p || 2), x: cr(i, t, q => q.x || 0), T, B }; };
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < n; j++) S.push(kes(i, j / n)); S.push(kes(K.length - 2, 1));
  const M = S.length; S.forEach((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(M - 1, i + 1)], gy = b.my - a.my, gz = b.mz - a.mz; s.ny = -s.dz; s.nz = s.dy; if (s.ny * gy + s.nz * gz < 0) { s.ny = -s.ny; s.nz = -s.nz; } });
  const A = k => Float64Array.from(S, s => s[k]), my = A('my'), mz = A('mz'), dy = A('dy'), dz = A('dz'), a = A('a'), w = A('w'), kk = A('k'), pp = A('p'), xx = A('x'), ny = A('ny'), nz = A('nz'), r = o.yuvarlak ?? 0.02;
  const duz = (i, y, z) => (y - my[i]) * ny[i] + (z - mz[i]) * nz[i];
  function kesit(i, t, x, y, z) {
    const j = Math.min(M - 1, i + 1), q = 1 - t, aa = a[i] * q + a[j] * t, e = ((y - my[i] * q - my[j] * t) * (dy[i] * q + dy[j] * t) + (z - mz[i] * q - mz[j] * t) * (dz[i] * q + dz[j] * t)) / aa, X = x - xx[i] * q - xx[j] * t, p = pp[i] * q + pp[j] * t;
    const W = Math.max(1e-4, (w[i] * q + w[j] * t) * (1 - (kk[i] * q + kk[j] * t) * kis(e, -1.15, 1.15))), u = Math.abs(X / W), v = Math.abs(e);
    if (p === 2) { const k0 = Math.hypot(u, v), k1 = Math.hypot(u / W, v / aa); return k1 < 1e-9 ? -Math.min(W, aa) : k0 * (k0 - 1) / k1; }
    const k0 = Math.pow(Math.pow(u, p) + Math.pow(v, p), 1 / p); if (k0 < 1e-6) return -Math.min(W, aa); const g = Math.pow(k0, 1 - p) * Math.hypot(Math.pow(u, p - 1) / W, Math.pow(v, p - 1) / aa); return (k0 - 1) / Math.max(g, 1e-6);
  }
  const f = (x, y, z) => {
    let s0 = duz(0, y, z), en = 1e9; const b0 = -s0; if (s0 < 0) en = kesit(0, 0, x, y, z);
    for (let i = 0; i < M - 1; i++) { const s1 = duz(i + 1, y, z); if (s0 >= 0 && s1 < 0) { const d = kesit(i, s0 / (s0 - s1), x, y, z); if (d < en) en = d; } s0 = s1; }
    if (s0 >= 0) { const d = kesit(M - 1, 0, x, y, z); if (d < en) en = d; }
    const s = Math.max(b0, s0); if (s > -r) { const u = en + r, v = s + r; return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0)) - r; } return en;
  };
  // eksen boyunca yer: 0 … K.length-1 (kemik ağırlıkları için)
  f.param = (y, z) => { let s0 = duz(0, y, z); if (s0 < 0) return 0; let en = -1, ed = 1e9; for (let i = 0; i < M - 1; i++) { const s1 = duz(i + 1, y, z); if (s0 >= 0 && s1 < 0) { const t = s0 / (s0 - s1), d = Math.hypot(y - my[i] * (1 - t) - my[i + 1] * t, z - mz[i] * (1 - t) - mz[i + 1] * t); if (d < ed) { ed = d; en = (i + t) / n; } } s0 = s1; } return en < 0 ? K.length - 1 : en; };
  f.ust = t => { const i = Math.min(K.length - 2, Math.floor(t)), s = kes(i, t - i); return [0, s.T[0], s.T[1]]; }; f.alt = t => { const i = Math.min(K.length - 2, Math.floor(t)), s = kes(i, t - i); return [0, s.B[0], s.B[1]]; };
  return f;
}
// x yönünde yassılt: cx çevresinde s kat
const yassi = (f, cx, s) => (x, y, z) => f(cx + (x - cx) * s, y, z) / Math.max(1, s);
// kalınlığı değişen çizgi
function cizgi(P, R, k = 0.004) { const l = []; for (let i = 0; i < P.length - 1; i++) l.push(rkoni(P[i], P[i + 1], R[i], R[i + 1])); return (x, y, z) => { let d = l[0](x, y, z); for (let i = 1; i < l.length; i++) d = k ? smin(d, l[i](x, y, z), k) : Math.min(d, l[i](x, y, z)); return d; }; }
// Kulak: içi oyuk yaprak. K0 kök, e uzanış, o ağzın baktığı yön, L boy, R en geniş yarıçap
function kulak(K0, e, o, L, R, kal = 0.0075) {
  e = V.n(e); o = V.n(V.c(o, V.s(e, V.d(o, e)))); const n = V.x(e, o), t = [0, 0.16, 0.38, 0.62, 0.84, 1], r = [0.60, 0.86, 1, 0.80, 0.44, 0.12];
  const p = (q, kay, geri) => t.map((v, i) => V.t(V.t(K0, V.s(e, v * L * q)), V.s(o, kay + geri * v * v * L)));
  const dis = cizgi(p(1, 0, 0.05), r.map(v => v * R), 0.006), ic = cizgi(p(0.97, R * 0.62, 0.05).map((q, i) => (i === 0 ? V.t(q, V.s(e, L * 0.14)) : q)), r.map((v, i) => Math.max(0.0015, v * R - kal * (i > 3 ? 0.7 : 1))), 0.006);
  return { dis, f: (x, y, z) => smax(dis(x, y, z), -ic(x, y, z), 0.004), n };
}

// ---------- Ağ yardımcıları ----------
const bos = () => ({ P: [], N: [], U: [], M: [], A: [], W: [], I: [] });
// Ağ m'yi hedefe ekle. ek: { maske(p,i)→[g,b,a], uv(p,i)→[u,v], agirlik(p,i)→[[kemik,ağırlık]…] }
function kat(h, m, ek) {
  const b = h.P.length / 3, n = m.P.length / 3; for (let i = 0; i < n; i++) { const p = [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]], nr = [m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]]; h.P.push(...p); h.N.push(...nr); h.A.push(m.A ? m.A[i] : 1); h.M.push(...ek.maske(p, i, nr)); h.U.push(...(m.U ? [m.U[i * 2], m.U[i * 2 + 1]] : ek.uv ? ek.uv(p, i, nr) : [0, 0])); h.W.push(ek.agirlik(p, i)); }
  const I = []; for (const v of m.I) I.push(b + v); return I;
}
// Yele / kuyruk tutamı: nok = orta çizgi, gen = genişlikler, nrm = dışa bakan yönler
function tutam(h, nok, gen, nrm, o) {
  const b = h.P.length / 3, n = nok.length, I = [];
  for (let i = 0; i < n; i++) { const a = nok[Math.max(0, i - 1)], c = nok[Math.min(n - 1, i + 1)], t = V.n(V.c(c, a)), N = V.n(nrm[i]), s = V.n(V.x(t, N)); for (const q of [-1, 1]) { h.P.push(...V.t(nok[i], V.s(s, q * gen[i] / 2))); h.N.push(...V.n(V.t(N, V.s(s, q * 0.55)))); h.A.push(o.golge ? o.golge(i / (n - 1)) : 1); h.M.push(o.ton ?? 128, Math.round((o.rnd ?? 0) * 255), o.tur ?? 160); h.U.push(q > 0 ? 1 : 0, (o.v0 ?? 0) + (1 - (o.v0 ?? 0)) * i / (n - 1)); h.W.push(typeof o.agirlik === 'function' ? o.agirlik(nok[i], i / (n - 1)) : o.agirlik); } }
  for (let i = 0; i < n - 1; i++) { const a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return I;
}
// f(i,j) → nokta; nu×nv gözlü yüzey (normaller komşulardan). kalin > 0: kenarları aşağı kıvrılır
function izgara(nu, nv, f, o = {}) {
  const P = [], N = [], U = [], I = [], id = (i, j) => i * (nv + 1) + j; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); U.push(...(o.uv ? o.uv(i / nu, j / nv) : [i / nu, j / nv])); }
  const al = (i, j) => { const q = id(Math.max(0, Math.min(nu, i)), Math.max(0, Math.min(nv, j))) * 3; return [P[q], P[q + 1], P[q + 2]]; };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const n = V.n(V.x(V.c(al(i + 1, j), al(i - 1, j)), V.c(al(i, j + 1), al(i, j - 1)))); N.push(...(o.ters ? V.s(n, -1) : n)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); if (o.ters) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); }
  return { P, N, U, I };
}
const yakinlas = (f, p, uz, tur = 5) => { for (let t = 0; t < tur; t++) { const g = Y.egim(f, ...p, 0.003), l2 = V.d(g, g) || 1, k = (f(...p) - uz) / l2; p = V.c(p, V.s(g, kis(k, -0.05, 0.05))); } return p; };
// Kayış: yol noktaları yüzeye oturtulur; en: genişlik, kal: kalınlık, uz: deriden yükseklik
function kayis(f, yol, en, kal, uz, adim = 12, o = {}) {
  const egr = []; const cr = (i, t) => [0, 1, 2].map(e => { const g = k => yol[o.kapali ? (k + yol.length) % yol.length : Math.max(0, Math.min(yol.length - 1, k))][e], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t); });
  const pr = o.kapali ? yol.length : yol.length - 1; for (let i = 0; i <= adim; i++) { const q = i / adim * pr, k = Math.min(pr - 1, Math.floor(q)); egr.push(f ? yakinlas(f, cr(k, q - k), uz) : cr(k, q - k)); }
  const P = [], N = [], U = [], I = []; let boy = 0; const n = egr.length;
  egr.forEach((p, i) => { const a = egr[i ? i - 1 : (o.kapali ? n - 2 : 0)], c = egr[i < n - 1 ? i + 1 : (o.kapali ? 1 : n - 1)], t = V.n(V.c(c, a)); let nr = f ? V.n(Y.egim(f, ...p, 0.004)) : V.n(typeof o.nrm === 'function' ? o.nrm(p, i / adim) : o.nrm || [1, 0, 0]); const s = V.n(V.x(t, nr)); nr = V.x(s, t); if (i) boy += V.l(V.c(p, egr[i - 1])); const w = (typeof en === 'function' ? en(i / adim) : en) / 2, k = kal;
    [[-w, 0, -1, 0.25], [-w * 0.92, k, -0.5, 1], [w * 0.92, k, 0.5, 1], [w, 0, 1, 0.25]].forEach(([u, v, nu, nv], j) => { P.push(...V.t(p, V.t(V.s(s, u), V.s(nr, v)))); N.push(...V.n(V.t(V.s(s, nu), V.s(nr, nv)))); U.push(u, boy); }); });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j, b = a + 4; I.push(a, a + 1, b, b, a + 1, b + 1); }
  return { P, N, U, I, yol: egr };
}
// Göz küresi kapağı: c merkez, n bakış yönü, e yatay eksen, R yarıçap ; irisR, bebek: [yatay, dikey]
function gozAg(c, n, e, R, o = {}) {
  n = V.n(n); e = V.n(V.c(e, V.s(n, V.d(e, n)))); const g = V.x(n, e), h = o.halka ?? 7, s = o.dilim ?? 14, P = [], N = [], I = [], M = [], en = o.aci ?? 1.75;
  for (let i = 0; i <= h; i++) { const a = en * i / h; for (let j = 0; j < s; j++) { const b = j / s * Math.PI * 2, d = V.t(V.s(n, Math.cos(a)), V.t(V.s(e, Math.sin(a) * Math.cos(b)), V.s(g, Math.sin(a) * Math.sin(b)))); P.push(...V.t(c, V.s(d, R))); N.push(...d); const iq = Math.hypot(Math.sin(a) * Math.cos(b) / (o.bebek?.[0] ?? 0.42), Math.sin(a) * Math.sin(b) / (o.bebek?.[1] ?? 0.2)); M.push([Math.round(255 * yumusak(o.iris ?? 0.95, (o.iris ?? 0.95) - 0.18, a)), Math.round(255 * (i === 0 ? 1 : yumusak(1.25, 0.75, iq)))]); } }
  for (let i = 0; i < h; i++) for (let j = 0; j < s; j++) { const a = i * s + j, b = i * s + (j + 1) % s, d = a + s, f = b + s; if (i) I.push(a, d, b); I.push(b, d, f); }
  return { P, N, I, M };
}

// ---------- Alan → hazır ağ ----------
function yont(f, sinir, h, hedef, o = {}) {
  const t0 = Date.now(); let m = Y.orgu(f, sinir, h, { pay: o.pay ?? 1.6 }); const ilk = m.I.length / 3; if (o.ayikla) m = Y.ayikla(m, o.ayikla); m = Y.sadelestir(m, hedef, o.agirlik); Y.oturt(m, f, 2, h * 0.5); Y.normaller(m, f, o.eps ?? 0.003); Y.karartma(m, f, o.ao ?? [0.015, 0.04, 0.09, 0.17]); console.log('   yont', ilk, '→', m.I.length / 3, 'üçgen', Date.now() - t0, 'ms'); return m;
}
const say = (d, k) => { const l = Object.entries(d).filter(e => e[1] > 0.003).sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((q, e) => q + e[1], 0) || 1; return l.map(([a, v]) => [k[a], v / t]); };

// ---------- Dört ayaklı kemik ağırlıkları (inek, köpek; at kendi işlevini kullanır) ----------
const altta = (y, alt, z) => z + (1 - z) * yumusak(alt + 0.012, alt - 0.012, y);
function agirlikYap(Q) {
  const J = Q.J, dz = (y, z, j, n) => (y - j[1]) * n[0] + (z - j[2]) * n[1];
  return p => {
    const x0 = p[0], y = p[1], z = p[2], s = x0 >= 0 ? 'L' : 'R', x = Math.abs(x0), w = {}, ek = (k, v) => { if (v > 0.002) w[k] = (w[k] || 0) + v; }, [u, v] = Q.hUV(y, z), hb = Q.bas(u, v, x, y, z);
    if (hb > 0) { const kl = Q.kulak(x, y, z), kp = Q.kapak(x, y, z), cn = Q.cene(u, v, x); ek('kulak' + s, hb * kl); ek('kapak' + s, hb * (1 - kl) * kp); ek('cene', hb * (1 - kl) * (1 - kp) * cn); ek('bas', hb * (1 - kl) * (1 - kp) * (1 - cn)); }
    const kalan = 1 - hb; if (kalan > 0.002) {
      const t = Q.boyunMu(y, z) ? Q.boyunP.param(y, z) : 0, b = Q.boyunN, n1 = yumusak(b[0], b[1], t), n2 = yumusak(b[2], b[3], t), n3 = yumusak(b[4], b[5], t), ba = n1 * kalan; ek('boyun1', ba * (1 - n2)); ek('boyun2', ba * n2 * (1 - n3)); ek('boyun3', ba * n2 * n3); const g = kalan - ba;
      if (g > 0.002) {
        const O1 = Q.on, A1 = Q.arka, L = z > Q.orta ? yumusak(O1.x[0], O1.x[1], x) * yumusak(O1.y[0], O1.y[1], y) * altta(y, O1.alt, yumusak(O1.z[0], O1.z[1], z) * yumusak(O1.z[2], O1.z[3], z)) : 0, D = z < Q.orta ? yumusak(A1.x[0], A1.x[1], x) * yumusak(A1.y[0], A1.y[1], y) * altta(y, A1.alt, yumusak(A1.z[0], A1.z[1], z)) : 0; let kl = g;
        if (L > 0) { const a = yumusak(O1.d[0], O1.d[1], y + (z - J.onkolL[2]) * 0.18), b2 = yumusak(O1.e[0], O1.e[1], y), c = yumusak(O1.t[0], O1.t[1], y), t2 = yumusak(Q.tk, -Q.tk * 0.35, y - Q.tac[0](z)), q = g * L; kl -= q; ek('kol' + s, q * (1 - a)); ek('onkol' + s, q * a * (1 - b2)); ek('el' + s, q * a * b2 * (1 - c)); ek('bilek' + s, q * a * b2 * c * (1 - t2)); ek('toynak' + s, q * a * b2 * c * t2); }
        if (D > 0) { const a = yumusak(A1.d[0], A1.d[1], dz(y, z, J.baldirL, A1.dn)), b2 = yumusak(A1.e[0], A1.e[1], dz(y, z, J.incikL, A1.en)), c = yumusak(A1.t[0], A1.t[1], y), t2 = yumusak(Q.tk, -Q.tk * 0.35, y - Q.tac[1](z)), q = g * D; kl -= q; ek('uyluk' + s, q * (1 - a)); ek('baldir' + s, q * a * (1 - b2)); ek('incik' + s, q * a * b2 * (1 - c)); ek('topuk' + s, q * a * b2 * c * (1 - t2)); ek('taban' + s, q * a * b2 * c * t2); }
        if (kl > 0.002) { const kd = Q.kuyruk(x, y, z); if (kd > 0) Object.entries(Q.kuyrukW(y, z)).forEach(([k, v2]) => ek(k, kl * kd * v2)); kl *= 1 - kd; const a = yumusak(Q.govde[0], Q.govde[1], z), b2 = yumusak(Q.govde[2], Q.govde[3], z); ek('govde', kl * (1 - a)); ek('bel', kl * a * (1 - b2)); ek('gogus', kl * a * b2); }
      }
    }
    return say(w, KNO);
  };
}
// aynadaki ağ (sağ taraf)
const ayna = m => ({ ...m, P: Array.from(m.P, (v, i) => (i % 3 === 0 ? -v : v)), N: Array.from(m.N, (v, i) => (i % 3 === 0 ? -v : v)), I: Array.from(m.I, (v, i) => m.I[i - i % 3 + [0, 2, 1][i % 3]]) });
// Boru: yol noktaları, yarıçaplar ; uv: [çevre, boy]
function boru(yol, R, yan = 8, o = {}) {
  const P = [], N = [], I = [], U = [], n = yol.length; let boy = 0, a = null; yol.forEach((p, i) => { const t = V.n(V.c(yol[Math.min(n - 1, i + 1)], yol[Math.max(0, i - 1)])); a = a ? V.n(V.c(a, V.s(t, V.d(a, t)))) : V.n(V.x(t, Math.abs(t[1]) > 0.85 ? [0, 0, 1] : [0, 1, 0])); const b = V.x(t, a); if (i) boy += V.l(V.c(p, yol[i - 1])); const r = typeof R === 'function' ? R(i / (n - 1)) : R[i]; for (let j = 0; j < yan; j++) { const q = j / yan * Math.PI * 2, d = V.t(V.s(a, Math.cos(q)), V.s(b, Math.sin(q))); P.push(...V.t(p, V.s(d, r))); N.push(...d); U.push(q * (o.uv ?? 0.03), boy); } });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < yan; j++) { const A = i * yan + j, B = i * yan + (j + 1) % yan; I.push(A, B, A + yan, B, B + yan, A + yan); } return { P, N, I, U };
}
const egriNok = (L, n) => { const c = []; for (let i = 0; i <= n; i++) { const q = i / n * (L.length - 1), k = Math.min(L.length - 2, Math.floor(q)), t = q - k, g = j => L[Math.max(0, Math.min(L.length - 1, j))]; c.push([0, 1, 2].map(e => { const a = g(k - 1)[e], b = g(k)[e], d2 = g(k + 1)[e], f = g(k + 2)[e]; return 0.5 * ((2 * b) + (-a + d2) * t + (2 * a - 5 * b + 4 * d2 - f) * t * t + (-a + 3 * b - 3 * d2 + f) * t * t * t); })); } return c; };

// ---------- Paketleme ----------
// lod: [[üçgen listesi], …] (ilki en ayrıntılı). Köşeler ilk göründükleri sıraya dizilir, fark kodlanır, deflate'lenir.
const zig = v => (v << 1) ^ (v >> 31);
function paketle(ad, m, lod, ek = {}) {
  const n0 = m.P.length / 3, y = new Int32Array(n0).fill(-1), sira = []; lod.forEach(I => I.forEach(v => { if (y[v] < 0) { y[v] = sira.length; sira.push(v); } })); const n = sira.length; if (n > 65535) throw new Error('çok köşe');
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; sira.forEach(v => { for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], m.P[v * 3 + e]); hi[e] = Math.max(hi[e], m.P[v * 3 + e]); } });
  const boy = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), q = boy > 1 ? 0.00025 : boy > 0.4 ? 0.0001 : 0.00005, duz = [];
  const duzlem = d => { const a = Buffer.alloc(d.length), c = Buffer.alloc(d.length); d.forEach((v, i) => { a[i] = v & 255; c[i] = (v >> 8) & 255; }); duz.push(a, c); }, fark = f => { let o = 0; const r = new Array(n); for (let i = 0; i < n; i++) { const v = f(sira[i]); r[i] = zig(v - o); o = v; } duzlem(r); }, bayt = f => duz.push(Buffer.from(Uint8Array.from(sira, f)));
  for (let e = 0; e < 3; e++) fark(v => Math.round((m.P[v * 3 + e] - lo[e]) / q));
  const okt = v => { let x = m.N[v * 3], yy = m.N[v * 3 + 1], z = m.N[v * 3 + 2]; const s = Math.abs(x) + Math.abs(yy) + Math.abs(z) || 1; x /= s; yy /= s; if (z < 0) { const a = (1 - Math.abs(yy)) * (x < 0 ? -1 : 1), c = (1 - Math.abs(x)) * (yy < 0 ? -1 : 1); x = a; yy = c; } return [Math.round(x * 255), Math.round(yy * 255)]; }; fark(v => okt(v)[0]); fark(v => okt(v)[1]);
  const W = m.W.map(l => { const r = l.slice(0, 4), t = r.reduce((s, e) => s + e[1], 0) || 1, a = r.map(e => Math.round(e[1] / t * 50)); a[0] += 50 - a.reduce((s, v) => s + v, 0); return r.map((e, i) => [e[0], a[i]]); });
  for (let e = 0; e < 4; e++) bayt(v => (W[v][e] && W[v][e][1] ? W[v][e][0] : 0)); for (let e = 1; e < 4; e++) bayt(v => (W[v][e] ? W[v][e][1] : 0));
  bayt(v => Math.round(kis(m.A[v], 0, 1) * 63)); for (let e = 0; e < 3; e++) bayt(v => Math.round(kis(m.M[v * 3 + e], 0, 255)));
  for (let e = 0; e < 2; e++) fark(v => Math.round(kis(m.U[v * 2 + e], -30, 30) * 1024));
  let ust = 0; const kod = []; lod.forEach(I => I.forEach(v0 => { const v = y[v0], c = ust - v; if (c === 0) ust++; kod.push(c); })); duzlem(kod);
  const ham = Buffer.concat(duz), veri = zlib.deflateRawSync(ham, { level: 9, memLevel: 9 }), bas = { n, u: lod.map(I => I.length / 3), lo: lo.map(v => +v.toFixed(5)), hi: hi.map(v => +v.toFixed(5)), q, ham: ham.length, ...ek };
  fs.writeFileSync(path.join(DEPO, ad + '.json'), JSON.stringify(bas)); fs.writeFileSync(path.join(DEPO, ad + '.bin'), veri); console.log(ad.padEnd(10), 'köşe', n, 'üçgen', bas.u.join(' / '), (veri.length / 1024).toFixed(1) + ' KB'); return bas;
}
// Uzak modeller: aynı köşelerden seyrek liste (I: genel numaralı üçgenler)
function seyrek(h, I, hedef) {
  const yer = new Map(), ters = [], J = I.map(v => { let q = yer.get(v); if (q === undefined) { q = ters.length; yer.set(v, q); ters.push(v); } return q; }); const m = { P: Float64Array.from(ters.flatMap(v => [h.P[v * 3], h.P[v * 3 + 1], h.P[v * 3 + 2]])), N: Float64Array.from(ters.flatMap(v => [h.N[v * 3], h.N[v * 3 + 1], h.N[v * 3 + 2]])), I: Uint32Array.from(J) };
  return Y.uzakListe(m, Math.min(1, hedef / (I.length / 3))).map(v => ters[v]);
}
function topla(cikti, iskelet) {
  const D = {}, buf = []; let of = 0; fs.readdirSync(DEPO).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort().forEach(a => { const k = JSON.parse(fs.readFileSync(path.join(DEPO, a + '.json'))), b = fs.readFileSync(path.join(DEPO, a + '.bin')); D[a] = { ...k, of }; buf.push(b); of += b.length; });
  const js = '// Bu dosya elle yazılmaz: araclar/hayvan/pisir.js üretir (hayvan modelleri). Açan: hayvan.js\nconst HayvanVeri = ' + JSON.stringify({ iskelet, parca: D }) + ';\nHayvanVeri.b64 = "' + Buffer.concat(buf).toString('base64') + '";\n'; fs.writeFileSync(cikti, js); console.log(path.basename(cikti), (js.length / 1024).toFixed(0) + ' KB', Object.keys(D).join(' '));
}
const rastgele = (t = 1) => { let a = (t * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

// Dört ayaklıların ortak kemik sırası (hayvan.js aynı sırayı kullanır)
const KEMIK = ['govde', 'bel', 'gogus', 'boyun1', 'boyun2', 'boyun3', 'bas', 'cene', 'kulakL', 'kulakR', 'kapakL', 'kapakR',
  'kolL', 'onkolL', 'elL', 'bilekL', 'toynakL', 'kolR', 'onkolR', 'elR', 'bilekR', 'toynakR', 'uylukL', 'baldirL', 'incikL', 'topukL', 'tabanL', 'uylukR', 'baldirR', 'incikR', 'topukR', 'tabanR', 'kuyruk1', 'kuyruk2', 'kuyruk3', 'kuyruk4'];
const ATA = [-1, 0, 1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 2, 12, 13, 14, 15, 2, 17, 18, 19, 20, 0, 22, 23, 24, 25, 0, 27, 28, 29, 30, 0, 32, 33, 34];
const KNO = { ...Object.fromEntries(KEMIK.map((k, i) => [k, i])), dil: 36, kuyruk5: 37, kuyruk6: 38 };
module.exports = { ...Y, DEPO, dilim, yassi, cizgi, kulak, bos, kat, tutam, izgara, yakinlas, kayis, gozAg, yont, say, paketle, seyrek, topla, rastgele, agirlikYap, ayna, boru, egriNok, KEMIK, ATA, KNO };
