// =============================================================
// SERBEST DİKİŞ: düz levha ya da boru gibi kesilen kumaş (önlük, havlu, etek, şapka) → benzetim → sade ağ
// Kıl-saç tutamları da burada: yol boyunca taranmış, uçta incelen yontu.
// =============================================================
const K = require('./bati-ortak.js'), { Y, B, Ku, V, kis, yumusak, smin, smax, rkoni, yakin, tasi, kivir, kenarAlan, dKoy, izgara, PI } = K;

// f(u,v) → ince ızgara ağ; kapali: u çevrimi (son sütun ilkine bağlı)
function levha(f, nu, nv, o = {}) {
  const P = [], U = [], I = [], w = o.kapali ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) { P.push(...f(i / nu, j / nv)); U.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w; if ((i + j) % 2) I.push(a, b, c, b, d, c); else I.push(a, b, d, a, d, c); }
  if (o.ters) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } return { P: Float64Array.from(P), I: Uint32Array.from(I), U: Float64Array.from(U), kapali: !!o.kapali };
}
// ince ağın (u,v) değerlerini sade ağa taşır: yerel düzlemde en küçük kareler
function uvTasi(s, ince, U, kapali, boy) {
  const ara = yakin(ince.P, 0.02), n = s.P.length / 3, R0 = new Float64Array(n * 3); const ku = kapali ? 3 : 2, al = v => (kapali ? [Math.cos(2 * PI * U[v * 2]), Math.sin(2 * PI * U[v * 2]), U[v * 2 + 1]] : [U[v * 2], U[v * 2 + 1]]);
  for (let i = 0; i < n; i++) {
    const p = [s.P[i * 3], s.P[i * 3 + 1], s.P[i * 3 + 2]], N = [s.N[i * 3], s.N[i * 3 + 1], s.N[i * 3 + 2]], a = V.n(V.x(Math.abs(N[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], N)), b = V.x(N, a); let L = []; for (let R = 0.014; L.length < 5 && R < 0.12; R *= 1.6) { L = []; ara(...p, R, (v, d) => { const nn = ince.N[v * 3] * N[0] + ince.N[v * 3 + 1] * N[1] + ince.N[v * 3 + 2] * N[2]; if (nn > 0.0) L.push([v, Math.exp(-d / (R * R) * 3)]); }); }
    if (!L.length) { R0.set(kapali ? [1, 0, 0] : [0, 0], i * 3); continue; }
    const M = [0, 0, 0, 0, 0, 0], T = Array.from({ length: ku }, () => [0, 0, 0]); for (const [v, w] of L) { const q = [ince.P[v * 3] - p[0], ince.P[v * 3 + 1] - p[1], ince.P[v * 3 + 2] - p[2]], x = V.d(q, a), y = V.d(q, b), g = al(v); M[0] += w; M[1] += w * x; M[2] += w * y; M[3] += w * x * x + 1e-9; M[4] += w * x * y; M[5] += w * y * y + 1e-9; g.forEach((c, k) => { T[k][0] += w * c; T[k][1] += w * x * c; T[k][2] += w * y * c; }); }
    const [A, Bq, C, D, E, F] = M, d0 = D * F - E * E, d1 = Bq * F - E * C, d2 = Bq * E - D * C, det = A * d0 - Bq * d1 + C * d2; for (let k = 0; k < ku; k++) { const t = T[k]; R0[i * 3 + k] = Math.abs(det) > 1e-18 && L.length > 4 ? (t[0] * d0 - Bq * (t[1] * F - E * t[2]) + C * (t[1] * E - D * t[2])) / det : t[0] / A; }
  }
  const [bu, bv] = boy; s.U = new Float64Array(n * 2); if (!kapali) { for (let i = 0; i < n; i++) { s.U[i * 2] = R0[i * 3] * bu; s.U[i * 2 + 1] = R0[i * 3 + 1] * bv; } return s; }
  // çevrim: dikişe gelen köşeler ikilenir
  const P = Array.from(s.P), N = Array.from(s.N), A = Array.from(s.A), Q = [], I = Array.from(s.I), cift = new Map(); for (let i = 0; i < n; i++) { let u = Math.atan2(R0[i * 3 + 1], R0[i * 3]) / (2 * PI); if (u < 0) u += 1; Q.push(u * bu, R0[i * 3 + 2] * bv); }
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]], u = v.map(i => Q[i * 2] / bu), en = Math.max(...u); if (en - Math.min(...u) < 0.5) continue; v.forEach((i, e) => { if (u[e] > 0.5) return; let j = cift.get(i); if (j === undefined) { j = P.length / 3; P.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); N.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); A.push(A[i]); Q.push(Q[i * 2] + bu, Q[i * 2 + 1]); cift.set(i, j); } I[t + e] = j; }); }
  return { ...s, P: Float64Array.from(P), N: Float64Array.from(N), A: Float64Array.from(A), U: Float64Array.from(Q), I: Uint32Array.from(I) };
}
// m0: levha; o: { sim, engel, hedef, agr, r, golge, yumusat, boy:[uM, vM], pay, ic, son }
function dik(m0, o) {
  let m = o.sim === null ? m0 : Ku.dusur(m0, o.engel, { bosluk: 0.006, ...(o.sim || {}) }); m = Ku.yumusat(m, o.yumusat ?? 1, 0.45); if (o.son) m = o.son(m);
  const ince = Y.agNormal({ P: m.P, I: m.I }), kd = kenarAlan(ince); let s = Y.sadelestir({ P: m.P, I: m.I }, o.hedef || 1500, o.agr); tasi(s, ince, o.r || 0.012, o.golge ?? 1); s = uvTasi(s, ince, m0.U, m0.kapali, o.boy || [1, 1]);
  if (o.pay !== 0) s = kivir(s, o.pay || 0.004, o.ic || 0.012); dKoy(s, kd); s.ince = { P: ince.P, N: ince.N, I: ince.I }; return s;
}
// ağların dışına taşan gövde: ince ağlara uzaklık ızgarası (işaretli, yaklaşık) → üst kumaşın engeli
function agIzgara(L, sinir, h = 0.009) { const yz = K.yuzey(L); return Ku.izgara((x, y, z) => { const [d] = yz(x, y, z); return kis(d, -0.05, 0.2); }, sinir, h); }

// Kurdele: orta çizgi + her noktada en yönü; hafif bombeli
function kurdele(o) { const n = o.n || 16, Q = K.egri(o.yol, n), G = K.egri(o.yan, n).map(V.n), en = typeof o.en === 'function' ? o.en : () => o.en, bo = o.bombe ?? 0.12, dg = o.dalga || (() => 0); return izgara((u, v) => { const q = kis(v, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, p = V.k(Q[i], Q[i + 1], f), g = V.n(V.k(G[i], G[i + 1], f)), t = V.n(V.c(Q[i + 1], Q[i])), nr = V.x(g, t), w = en(v), s = (u - 0.5) * w; return V.t(p, V.t(V.s(g, s), V.s(nr, bo * w * (0.25 - (u - 0.5) ** 2) * 2 + dg(u, v)))); }, o.nu || 4, n, { e: 0.3, kal: o.kal || 0, kivir: o.kivir || [0, 1, 1, 1], uv: (u, v) => [u * (o.uen || 0.04), v * (o.uboy || 0.2)], ao: o.ao, dis: o.dis }); }
// Gövde çevresine sarılan bant: açıya göre yüzeye oturur, gergin kumaş gibi çukura girmez
function sargi(o) { const N = 96, R = [], yz = o.yz, mer = o.mer || [0, 0]; for (let k = 0; k < (o.nv || 4) + 1; k++) { const v = k / (o.nv || 4), L = []; for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, s = Math.sin(a), c = Math.cos(a), y = o.y(a, v); let r = o.r0 || 0.30; for (let j = 0; j < 40; j++) { const [dd] = yz(mer[0] + s * r, y, mer[1] + c * r); if (dd < 0.0006) break; r -= Math.max(0.0008, Math.min(0.03, dd * 0.6)); } L.push(r); } for (let t = 0; t < 6; t++) { const M = L.slice(); for (let i = 0; i < N; i++) M[i] = Math.max(L[i], (L[(i + 1) % N] + L[(i + N - 1) % N]) / 2); for (let i = 0; i < N; i++) L[i] = M[i]; } R.push(L); }
  return (u, v) => { const q = ((u % 1) + 1) % 1 * N, i = Math.floor(q) % N, f = q - Math.floor(q), w = kis(v, 0, 1) * (o.nv || 4), k = Math.min((o.nv || 4) - 1, Math.floor(w)), g = w - k, al = kk => R[kk][i] * (1 - f) + R[kk][(i + 1) % N] * f, r = al(k) * (1 - g) + al(k + 1) * g + o.off(u, v), a = u * 2 * PI; return [mer[0] + Math.sin(a) * r, o.y(a, v), mer[1] + Math.cos(a) * r]; }; }
// ---------- Elle çizilmiş kıvrımlar: ince ağ, çizgi boyunca sırt + çukur olarak itilir ----------
// L: [{ y: [[x,y,z]…], en: genişlik, h: yükseklik, us: sırtın baktığı yön }]  (noktalar yüzeye oturtulur)
function kivrimlar(m0, L) {
  const m = Y.agNormal({ P: Float64Array.from(m0.P), I: m0.I }), yz = K.yuzey([m]), n = m.P.length / 3, H = new Float64Array(n);
  for (const c of L) {
    const Q = K.egri(c.y, 10).map(p => K.oturt(yz, p, 0)), en = c.en, lo = [0, 1, 2].map(e => Math.min(...Q.map(q => q[0][e])) - en * 3), hi = [0, 1, 2].map(e => Math.max(...Q.map(q => q[0][e])) + en * 3), T = Q.map((q, i) => V.n(V.c(Q[Math.min(10, i + 1)][0], Q[Math.max(0, i - 1)][0])));
    for (let i = 0; i < n; i++) { const x = m.P[i * 3], y = m.P[i * 3 + 1], z = m.P[i * 3 + 2]; if (x < lo[0] || y < lo[1] || z < lo[2] || x > hi[0] || y > hi[1] || z > hi[2]) continue; let eb = 1e9, j = 0; for (let k = 0; k <= 10; k++) { const q = Q[k][0], dd = (x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2; if (dd < eb) { eb = dd; j = k; } }
      const q = Q[j], nr = [m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]]; if (V.d(nr, q[1]) < 0.2) continue; const v = V.c([x, y, z], q[0]), bo = V.d(v, T[j]), yan = V.n(V.x(q[1], T[j])), s = V.d(v, yan) * (c.us || 1), t = (j + kis(bo / 0.03, -0.5, 0.5)) / 10; if ((j === 0 && bo < -en) || (j === 10 && bo > en)) continue; const w = en * (0.55 + 0.45 * Math.sin(PI * kis(t, 0, 1))), g = Math.pow(Math.sin(PI * kis(0.04 + t * 0.92, 0, 1)), 0.8);
      H[i] += c.h * g * (Math.exp(-((s / w) ** 2)) - 0.62 * Math.exp(-(((s + 1.5 * w) / (w * 0.9)) ** 2)) - 0.30 * Math.exp(-(((s - 1.7 * w) / (w * 1.1)) ** 2))); }
  }
  for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) m.P[i * 3 + e] += m.N[i * 3 + e] * H[i]; return { ...m0, P: m.P };
}
// ---------- Kıl tutamı ----------
// y: [[x,y,z,r], …] denetim noktaları; oluk: { n: çevredeki tel sayısı, d: derinlik, bur: burulma }
function tutam(y, oluk = {}) {
  const n = oluk.adim || 5, Q = []; for (let i = 0; i + 1 < y.length; i++) for (let j = 0; j < n; j++) { const t = j / n, a = y[Math.max(0, i - 1)], b = y[i], c = y[i + 1], d = y[Math.min(y.length - 1, i + 2)]; Q.push(b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); } Q.push(y[y.length - 1]);
  const m = Q.length - 1, P = []; let us = oluk.us || [0, 1, 0]; const C = []; for (let i = 0; i <= m; i++) { const t = V.n(V.c(Q[Math.min(m, i + 1)], Q[Math.max(0, i - 1)])); us = V.n(V.c(us, V.s(t, V.d(us, t)))); C.push([us, V.x(t, us)]); if (i < m) P.push(rkoni(Q[i], Q[i + 1], Math.max(4e-4, Q[i][3]), Math.max(4e-4, Q[i + 1][3]))); }
  const lo = [0, 1, 2].map(e => Math.min(...Q.map(q => q[e] - q[3])) - 0.006), hi = [0, 1, 2].map(e => Math.max(...Q.map(q => q[e] + q[3])) + 0.006), no = oluk.n || 0, de = oluk.d || 0.0006, bu = oluk.bur || 0, fz = oluk.faz || 0;
  const f = (x, y, z) => {
    let kd = 0; for (let e = 0; e < 3; e++) { const v = [x, y, z][e], u = Math.max(lo[e] - v, v - hi[e], 0); kd += u * u; } if (kd > 1e-4) return Math.sqrt(kd); let d = 9, en = 0; for (let i = 0; i < m; i++) { const v = P[i](x, y, z); if (v < d) { d = v; en = i; } } if (!no || d > 0.004) return d;
    const a = Q[en], b = Q[en + 1], q = V.c([x, y, z], a), ab = V.c(b, a), h = kis(V.d(q, ab) / (V.d(ab, ab) || 1), 0, 1), of = V.c(q, V.s(ab, h)), an = Math.atan2(V.d(of, C[en][1]), V.d(of, C[en][0])), t = (en + h) / m; return d + de * (0.6 * Math.sin(an * no + t * bu + fz) + 0.4 * Math.sin(an * (no * 1.7 | 0) - t * bu * 1.6 + fz * 2.3 + 1.1)) * yumusak(0, 0.12, t);
  }; f.lo = lo; f.hi = hi;
  // yüzey noktasının tel üstündeki yeri: [uzaklık, açı, yol boyu, yarıçap]
  const uz = [0]; for (let i = 1; i <= m; i++) uz.push(uz[i - 1] + V.l(V.c(Q[i], Q[i - 1])));
  f.yer = p => { let d = 9, en = 0; for (let i = 0; i < m; i++) { const v = P[i](...p); if (v < d) { d = v; en = i; } } const a = Q[en], ab = V.c(Q[en + 1], a), q = V.c(p, a), h = kis(V.d(q, ab) / (V.d(ab, ab) || 1), 0, 1), of = V.c(q, V.s(ab, h)); return [d, Math.atan2(V.d(of, C[en][1]), V.d(of, C[en][0])), uz[en] + h * (uz[en + 1] - uz[en]), Math.max(0.0015, Q[en][3])]; }; return f;
}
// her üçgen en yakın tutama bağlanır; sınırdaki köşeler ikilenir
function telUV(m, L0) {
  const L = L0.filter(f => f.yer), n = m.P.length / 3, P = [], N = [], A = [], U = [], Dd = [], I = [], har = new Map(), yer = Array.from({ length: n }, () => new Map()), al = (i, k) => { let v = yer[i].get(k); if (!v) yer[i].set(k, v = L[k].yer([m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]])); return v; }, enY = [];
  for (let i = 0; i < n; i++) { let d = 9, b = 0; const p = [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]]; L.forEach((f, k) => { const v = f(...p); if (v < d) { d = v; b = k; } }); enY.push(b); }
  for (let t = 0; t < m.I.length; t += 3) { const v = [m.I[t], m.I[t + 1], m.I[t + 2]], s = v.map(i => enY[i]), k = s[0] === s[1] || s[0] === s[2] ? s[0] : s[1] === s[2] ? s[1] : s[0], q = v.map(i => al(i, k)); for (let e = 0; e < 3; e++) { const tur = Math.round((q[0][1] - q[e][1]) / (2 * PI)), key = v[e] + '|' + k + '|' + tur; let j = har.get(key); if (j === undefined) { j = P.length / 3; har.set(key, j); const i = v[e]; P.push(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]); N.push(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]); A.push(m.A[i]); Dd.push(m.D ? m.D[i] : 9); U.push((q[e][1] + tur * 2 * PI) * q[e][3] + k * 0.0371, q[e][2]); } I.push(j); } }
  return { P: Float64Array.from(P), N: Float64Array.from(N), A: Float64Array.from(A), U: Float64Array.from(U), D: Float64Array.from(Dd), I: Uint32Array.from(I) };
}
// tutamlar → ağ (saç/bıyık/kaş)
function kil(L, h, hedef, o = {}) { const k = o.k ?? 0.0012, f = (x, y, z) => { let d = L[0](x, y, z); for (let i = 1; i < L.length; i++) d = smin(d, L[i](x, y, z), k); return d; }, lo = [0, 1, 2].map(e => Math.min(...L.map(q => q.lo[e]))), hi = [0, 1, 2].map(e => Math.max(...L.map(q => q.hi[e]))); return telUV(K.sert(f, [lo, hi], h, hedef, { e: h * 0.45, kar: [0.002, 0.004, 0.008, 0.016], oturt: o.oturt, golge: o.golge, ...o }), L); }

module.exports = { ...K, levha, uvTasi, dik, agIzgara, kurdele, sargi, kivrimlar, tutam, kil };
