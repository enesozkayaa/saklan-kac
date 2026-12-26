
  // ================= Kahramanın değişmez verisi: eklemler, çerçeveler, ağ =================
  const tipler = {};
  // saç ve bıyığın üstüne ince tel kabuğu: kenarları yumuşak, teller ayrı ayrı görünür
  function kabuk(o, m, I, renk, off) {
    const yeni = new Map(), r = [renk >> 16, (renk >> 8) & 255, renk & 255]; o.boya('#' + renk.toString(16).padStart(6, '0'), 3, 'telsac', 0.85, 7); o.lod = [0];
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 4; if (m.X[a + 1] !== DS.sac || m.R[a] !== r[0] || m.R[a + 1] !== r[1] || m.R[a + 2] !== r[2]) continue; o.uc(...[0, 1, 2].map(e => { const i = I[t + e]; let j = yeni.get(i); if (j === undefined) { const n = [0, 1, 2].map(x => m.N[i * 4 + x] / 32767); j = o.kose([0, 1, 2].map(x => m.P[i * 3 + x] + n[x] * off), n, [m.U[i * 2] + 0.013, m.U[i * 2 + 1]], m.R[i * 4 + 3] / 255, [m.M[i * 4] / 255, min(1, m.M[i * 4 + 1] / 255 + 0.05), 0], [0, 1, 2, 3].map(x => [m.K[i * 4 + x], m.W[i * 4 + x] / 255]), 1.06); yeni.set(i, j); } return j; })); } o.lod = [0, 1, 2];
  }
  // cadının alnından iki yana ayrılan perçem: başın yüzeyini izleyen tutamlar
  function percem(o, m, v) {
    const f = (x, y) => [x * v.bs * v.s, ((y - 1.590) * v.bs + 1.590 - v.y0) * v.s], N = []; for (let i = 0; i < m.n; i++) if (m.X[i * 4 + 1] === DS.ten && m.P[i * 3 + 2] > 0) N.push(i * 3); const yz = (x, y) => { let a = 1e-9, z = 0, en = 9, ez = 0; for (const i of N) { const d = (m.P[i] - x) ** 2 + (m.P[i + 1] - y) ** 2, w = exp(-d / 3e-5); a += w; z += w * m.P[i + 2]; if (d < en) { en = d; ez = m.P[i + 2]; } } return a > 0.05 ? z / a : ez; }, R = rast(5);
    o.kem = [[BAS, 1]]; o.boya('#a8a49e', 3, 'sac', 0.85, 6); o.lod = [0, 1]; for (const g of [1, -1]) for (let i = 0; i < 6; i++) { const n = R(), L = [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => { const p = f(g * (0.002 + 0.0050 * i + pow(u, 0.85) * (0.083 - 0.0055 * i)), 1.786 - 0.002 * i - pow(u, 1.55 + 0.12 * i) * (0.082 + 0.009 * i) + 0.002 * sin(u * 7 + n * 6)); return [p[0], p[1], yz(p[0], p[1]) + 0.0035 + 0.0030 * sin(PI * u) + 0.0012 * (i % 2)]; }); o.boru(yolYap(L), 7, 5, (t, a) => 0.0064 * (0.30 + 0.70 * sin(PI * min(1, t * 0.95 + 0.14))) * (1 + 0.20 * cos(a * 2)), (q, j) => [q * 0.034 + i * 0.05, j * 0.12], () => [1, 0.02, 0], j => 0.62 + 0.38 * yum(0, 0.3, j), () => 0.86 + 0.22 * n); } o.lod = [0, 1, 2];
  }
  function agKur(m, o) {
    const n = m.n + o.n, g = new T.BufferGeometry(), kat = (A, B, boy, Tip) => { const r = new Tip(n * boy); r.set(A, 0); r.set(B, m.n * boy); return r; }, at = (ad, A, B, boy, Tip, nor = false) => g.setAttribute(ad, new T.BufferAttribute(kat(A, B, boy, Tip), boy, nor));
    at('position', m.P, o.P, 3, Float32Array); at('normal', m.N, o.N, 4, Int16Array, true); at('uv', m.U, o.U, 2, Float32Array); at('zR', m.R, o.R, 4, Uint8Array, true); at('zM', m.M, o.M, 4, Uint8Array, true); at('zX', m.X, o.X, 4, Uint8Array); at('skinIndex', m.K, o.K, 4, Uint8Array); at('skinWeight', m.W, o.W, 4, Uint8Array, true);
    const L = [[m.L[0]], [m.L[1], o.L[0]], [m.L[2], o.L[1]], [m.L[3], o.L[2]]], top = L.flat().reduce((a, l) => a + l.length, 0), I = new (n < 65536 ? Uint16Array : Uint32Array)(top), ar = []; let y = 0; L.forEach(q => { const b = y; q.forEach((l, e) => { const ek = e ? m.n : 0; for (let i = 0; i < l.length; i++) I[y++] = l[i] + ek; }); ar.push([b, y - b]); }); g.setIndex(new T.BufferAttribute(I, 1)); g.userData.aralik = ar; g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.9, 0), 1.7); g.boundingBox = new T.Box3(new T.Vector3(-1, -0.1, -1), new T.Vector3(1, 2.2, 1.2)); return g;
  }
  async function tipKur(ad) {
    const v = V.tip[ad], cad = ad === 'cadi', J = new Float64Array((NK + 1) * 3); v.J.forEach((p, i) => { J[i * 3] = p[0]; J[i * 3 + 1] = p[1]; J[i * 3 + 2] = p[2]; });
    const d = (a, b) => [J[b * 3] - J[a * 3], J[b * 3 + 1] - J[a * 3 + 1], J[b * 3 + 2] - J[a * 3 + 2]], uz = a => hypot(...a), t = { ad, J, v, s: v.s, C: { kol: [], on: [], ont: [], el: [], uy: [], ba: [] }, AX: [] };
    for (let y = 0; y < 2; y++) {
      const u = d(KOL[y], ON[y]), f = d(ON[y], EL[y]), h = xx(u, f); t.C.kol.push(cerceve(...u, ...h)); t.C.on.push(cerceve(...f, ...h)); t.C.ont.push(cerceve(...f, 0, 0, 1)); t.C.el.push(cerceve(...f, 0, 0, 1)); const c = t.C.el[y]; t.AX.push(Float64Array.of(-c[3], -c[4], -c[5]));
      const a = d(UYL[y], BAL[y]), b = d(BAL[y], AYA[y]); t.C.uy.push(cerceve(...a, 1, 0, 0)); t.C.ba.push(cerceve(...b, 1, 0, 0)); if (!y) { t.Lk1 = uz(u); t.Lk2 = uz(f); t.Lb1 = uz(a); t.Lb2 = uz(b); }
    }
    t.es = uz(d(EL[0], P1[0])) / 0.0930; t.AV = [0, 1].map(y => { const c = t.C.el[y], sg = y ? -1 : 1; return [0, 1, 2].map(e => J[EL[y] * 3 + e] + (c[e] * 0.066 + c[6 + e] * 0.0245 * sg) * t.es); });
    const m = await ac(v), o = orucu(); await uyku(); if (!cad) for (let i = 0; i < m.n; i++) { const y = m.P[i * 3 + 1]; if (m.X[i * 4 + 1] === DS.oyuncu && y > 0.98 && y < 1.13 && m.P[i * 3 + 2] > -0.09) for (let e = 0; e < 3; e += 2) m.P[i * 3 + e] -= m.N[i * 4 + e] / 32767 * 0.003; } if (cad) { supurge(o, [[SUPK, 1]]); pelerin(o); kabuk(o, m, m.L[2], 0xaaa6a0, 0.0050); percem(o, m, v); const c = t.C.el[1]; t.uc = [0, 1, 2].map(e => J[EL[1] * 3 + e] + c[e] * 0.17 * t.es); } else { hali(o, [[SUPK, 1]]); const c = t.C.el[1]; t.uc = kepce(o, [[EL[1], 1]], { p: t.AV[1], a: [c[0], c[1], c[2]], t: [c[3], c[4], c[5]], n: [-c[6], -c[7], -c[8]] }); kabuk(o, m, m.L[2], 0x45311f, 0.0016); }
    t.m = m; t.geo = agKur(m, o); await uyku(); return (tipler[ad] = t);
  }

  // ================= Kişi =================
  class Iskelet { constructor() { this.boneMatrices = new Float32Array(2048); const t = this.boneTexture = new T.DataTexture(this.boneMatrices, 16, 32, T.RGBAFormat, T.FloatType); t.needsUpdate = true; this.boneTextureSize = 16; this.bones = []; this.boneInverses = []; this.frame = -1; } update() { } dispose() { this.boneTexture.dispose(); } }
  const _c = new T.Color(), YOK = () => { }; let sahne = null; const uyeler = new Set();
  function yap(tip, renk = 0xb8322a) {
    const t = tipler[tip]; if (!t) throw new Error('Insan: önce hazirla() bitmeli (' + tip + ')'); const g = new T.Group(), G = t.geo, A = G.userData.aralik, k = {
      g, tip, t, isk: new Iskelet(), kure: new T.Sphere(new T.Vector3(0, 0.9, 0), 1.75), lod: 0, R: new Float64Array((NK + 1) * 9), P: new Float64Array((NK + 1) * 3), yay: new Float64Array(40 * 4), yr: [0, 0, 0], iv: [0, 0, 0], v: 0, yan: 0, vy: 0, don: 0, ilk: true, px: 0, py: 0, pz: 0, pyon: 0, t0: random() * 60, uzan: -1, gor: 1,
      sp: 0, sr: 0, hf: random() * 6, cok: 0.045, cokV: 0, tAt: -1, tAlt: -1, tVur: -1, tIs: -1, tBu: -1, vurE: 0, serE: 0, sevE: 0, gec: 1, HA: new Float64Array(14), HA0: new Float64Array(14), H: [new Float64Array(14), new Float64Array(14)], kirp: 0, kirpT: random() * 3, gozX: 0, gozY: 0, gozT: 0, gX: 0, gY: 0, bakY: 0, bakP: 0, bosY: 0, bosP: 0, bosT: 0, parla: 0, ayak: [0.135, 0.115, -0.150, -0.135], uc: new T.Vector3() };
    for (let i = 0; i <= NK; i++) { k.R[i * 9] = k.R[i * 9 + 4] = k.R[i * 9 + 8] = 1; for (let e = 0; e < 3; e++) k.P[i * 3 + e] = t.J[i * 3 + e]; }
    const B = k.isk.boneMatrices, y = V.yuz[tip], q = (i, a, b, c, d) => { B[i * 4] = a; B[i * 4 + 1] = b; B[i * 4 + 2] = c; B[i * 4 + 3] = d; }; q(KP, 0, 0, 0, 1); q(KP + 2, 1 / t.s, t.v.y0, t.v.bs, 0); _c.set(tip === 'cadi' ? '#5f8f4e' : '#5a3a20'); q(KP + 3, _c.r, _c.g, _c.b, tip === 'cadi' ? 0.7 : 0.5); q(KP + 5, y.goz[0], y.goz[1], y.goz[2], y.gr); q(BIRIM * 4, 1, 0, 0, 0); q(BIRIM * 4 + 1, 0, 1, 0, 0); q(BIRIM * 4 + 2, 0, 0, 1, 0); q(BIRIM * 4 + 3, 0, 0, 0, 1); renkVer(k, renk);
    const ag = (m0, ad) => { const m = new T.SkinnedMesh(G, m0); m.name = 'insan-' + ad; m.skeleton = k.isk; m.bindMode = 'detached'; m.matrixAutoUpdate = false; m.updateMatrixWorld = T.Object3D.prototype.updateMatrixWorld; m.raycast = YOK; m.boundingSphere = k.kure; m.boundingBox = G.boundingBox; return m; };
    const gv = k.govde = ag(mal('giysi'), tip), tn = k.ten = ag(mal('ten-' + tip), tip + '-ten'); gv.castShadow = gv.receiveShadow = tn.receiveShadow = true; gv.customDepthMaterial = golgeMal(); gv.onBeforeRender = () => { const a = A[k.lod + 1]; G.setDrawRange(a[0], a[1]); }; tn.onBeforeRender = () => { G.setDrawRange(A[0][0], A[0][1]); }; gv.onBeforeShadow = () => { const a = A[k.lod === 0 ? 2 : 3]; G.setDrawRange(a[0], a[1]); };
    g.name = tip; g.add(gv, tn); if (sahne) sahne.add(g); uyeler.add(k); guncelle(k, 1 / 60, {}); if (tip === 'cadi') { pelKur(k); for (let i = 0; i < 40; i++) pelerinOyna(k, 1 / 40); yaz(k); } return k;
  }
  const renkVer = (k, renk) => { _c.set(renk); const B = k.isk.boneMatrices, i = (KP + 1) * 4; B[i] = _c.r; B[i + 1] = _c.g; B[i + 2] = _c.b; k.renk = renk; k.isk.boneTexture.needsUpdate = true; };
  const saydam = (k, v) => { k.gor = kis(v, 0, 1); k.isk.boneMatrices[KP * 4 + 3] = k.gor; k.isk.boneTexture.needsUpdate = true; k.govde.visible = k.gor > 0.01; k.ten.visible = k.gor > 0.01 && k.lod === 0; k.govde.castShadow = k.gor > 0.35; };
  function yokEt(k) { k.g.removeFromParent(); k.isk.dispose(); uyeler.delete(k); }

  // ---------- Girdi: hız, dönüş, ivme (ışınlanmaya dayanıklı) ----------
  function girdi(k, dt, d) {
    const p = k.g.position, yon = k.g.rotation.y; if (k.ilk) { k.px = p.x; k.py = p.y; k.pz = p.z; k.pyon = yon; k.ilk = false; }
    const s = sin(yon), c = cos(yon), ax = (p.x - k.px) / dt, ay = (p.y - k.py) / dt, az = (p.z - k.pz) / dt, isin = hypot(ax, ay, az) > 45; k.px = p.x; k.py = p.y; k.pz = p.z; let on = isin ? k.v : ax * s + az * c, yan = isin ? k.yan : ax * c - az * s, dik = isin ? 0 : ay, don = acf(yon - k.pyon) / dt; k.pyon = yon;
    if (d.hiz !== undefined) { const h = hypot(on, yan); if (h > 0.4 && !isin) { on *= abs(d.hiz) / h; yan *= abs(d.hiz) / h; } else { on = d.hiz; yan = 0; } } if (d.yan !== undefined) yan = d.yan; if (d.dikey !== undefined) dik = d.dikey; if (d.donus !== undefined) don = d.donus;
    const f = 1 - exp(-dt * 7), v0 = k.v, y0 = k.yan, d0 = k.vy, g = 1 - exp(-dt * 11), iv = k.iv; k.v += (kis(on, -14, 14) - k.v) * f; k.yan += (kis(yan, -14, 14) - k.yan) * f; k.vy += (kis(dik, -12, 12) - k.vy) * f; k.don += (kis(don, -5, 5) - k.don) * (1 - exp(-dt * 8));
    iv[0] += (kis((k.yan - y0) / dt + k.v * k.don, -25, 25) - iv[0]) * g; iv[1] += (kis((k.vy - d0) / dt, -25, 25) - iv[1]) * g; iv[2] += (kis((k.v - v0) / dt - k.yan * k.don, -25, 25) - iv[2]) * g; k.yr[0] = -k.yan; k.yr[1] = -k.vy; k.yr[2] = -k.v;
    // tetikler
    const say = (ad, bas, son) => { if (bas) { if (k[ad] >= 0 || k.gec < 1) { k.HA0.set(k.HA); k.gec = 0; } k[ad] = 0; } else if (k[ad] >= 0) { k[ad] += dt; if (k[ad] > son) k[ad] = -1; } }; k.gec = min(1, k.gec + dt / 0.09); say('tAt', d.at, 0.62); say('tAlt', d.atAlt, 0.80); say('tIs', d.islik, 1.30); say('tBu', d.buyu, 1.05); if (d.vurul) k.tVur = 0; else if (k.tVur >= 0) { k.tVur += dt; if (k.tVur > 0.9) k.tVur = -1; } k.vurE = k.tVur < 0 ? 0 : exp(-k.tVur * 4.2) * yum(0, 0.04, k.tVur + 0.02);
    const yak = (ad, h, hz) => { k[ad] += (h - k[ad]) * (1 - exp(-dt * hz)); }; yak('serE', d.sersem ? 1 : 0, 6); yak('sevE', d.sevinc ? 1 : 0, 7);
    // bakış: istenen yön + dönüşe önden bakma + boşken etrafı süzme
    k.bosT -= dt; if (k.bosT < 0) { k.bosT = 1.4 + random() * 3.2; const w = random() < 0.35 ? 0 : 1; k.bosY = w * (random() - 0.5) * 0.95; k.bosP = w * (random() - 0.5) * 0.24; } const dur = 1 - yum(0.5, 3, hypot(k.v, k.yan)) * 0.75; yak('bakY', kis((d.bakisYan || 0) + kis(k.don * 0.20, -0.45, 0.45) + k.bosY * dur, -1.15, 1.15), 5); yak('bakP', kis(-(d.bakis || 0) * 0.85 + k.bosP * dur, -0.85, 0.75), 7);
    k.gozT -= dt; if (k.gozT < 0) { k.gozT = 0.35 + random() * 1.6; k.gX = kis(k.bosY * dur * 0.35 + (random() - 0.5) * 0.24, -0.30, 0.30); k.gY = (random() - 0.5) * 0.12; } k.gozX += (k.gX - k.gozX) * (1 - exp(-dt * 38)); k.gozY += (k.gY - k.gozY) * (1 - exp(-dt * 38));
    k.kirpT -= dt; if (k.kirpT < -0.17) k.kirpT = 1.4 + random() * 3.8; let kr = k.kirpT < 0 ? sin(kis(-k.kirpT / 0.17, 0, 1) * PI) : 0; kr = max(kr, k.vurE * 0.95, k.serE * (0.72 + 0.28 * sin(k.t0 * 3.1)), k.sevE * 0.30, k.tIs >= 0 ? 0.35 * yum(0.1, 0.3, k.tIs) * yum(1.2, 0.95, k.tIs) : 0); k.kirp = kr; k.parla += ((d.at || d.buyu || k.tAt >= 0 && k.tAt < 0.3 || k.tBu >= 0 && k.tBu < 0.6 ? 1 : 0.32 + 0.10 * sin(k.t0 * 2.2)) - k.parla) * (1 - exp(-dt * 9));
  }

  // ---------- Anahtar kareler: [an, değerler…]; aralar yumuşak eğri ----------
  function ornek(K, t, o) { const m = K.length; if (t <= K[0][0]) { for (let e = 0; e < o.length; e++) o[e] = K[0][e + 1]; return o; } if (t >= K[m - 1][0]) { for (let e = 0; e < o.length; e++) o[e] = K[m - 1][e + 1]; return o; } let i = 0; while (t > K[i + 1][0]) i++; const b = K[i], c = K[i + 1], a = K[i - 1], d = K[i + 2], h = c[0] - b[0], u = (t - b[0]) / h, u2 = u * u, u3 = u2 * u; for (let e = 1; e <= o.length; e++) { const mb = a ? (c[e] - a[e]) / (c[0] - a[0]) * h : 0, mc = d ? (d[e] - b[e]) / (d[0] - b[0]) * h : 0; o[e - 1] = (2 * u3 - 3 * u2 + 1) * b[e] + (u3 - 2 * u2 + u) * mb + (3 * u2 - 2 * u3) * c[e] + (u3 - u2) * mc; } return o; }
  const _p = new Float64Array(14), _g = new Float64Array(5), _h = new Float64Array(14);
  // K: bağlama duruşundaki (a kemiğine göre) el pozu → kişinin uzayına
  function pozdan(k, a, K, o) { nokta(k, a, K[0], K[1], K[2], o, 0); yonu(k, a, K[3], K[4], K[5], o, 3); yonu(k, a, K[6], K[7], K[8], o, 6); for (let e = 9; e < 14; e++) o[e] = K[e]; return o; }
  const kat = (o, b, w) => { for (let e = 0; e < 14; e++) o[e] += (b[e] - o[e]) * w; };
  // omurga: her kemik [dönüş, öne, yana] açılarını kişinin uzayında alır
  const omur = (k, c, a, y, p, r) => { if (a >= 0) cocuk(k, c, a); euler(k.R, c * 9, y, p, r); };
  //                     yer                 parmak yönü          başparmak yönü       dirsek yumruk işaret bşp omuz
  const AT = [[0.00, -0.33, 1.34, 0.06, 0.00, 0.85, 0.45, 0.10, 0.45, -0.80, 0.30, 1, 1, 0.9, 0.05], [0.085, -0.37, 1.50, -0.15, 0.00, 0.90, -0.15, 0.10, 0.15, -0.95, 0.45, 1, 1, 0.9, 0.10], [0.170, -0.17, 1.52, 0.37, 0.10, 0.15, 0.98, 0.05, 0.98, -0.10, 0.25, 1, 1, 0.9, 0.12], [0.240, 0.00, 1.21, 0.36, 0.35, -0.72, 0.58, 0.10, 0.60, 0.78, 0.15, 1, 1, 0.9, 0.05], [0.360, 0.02, 1.04, 0.27, 0.45, -0.80, 0.35, 0.20, 0.45, 0.86, 0.10, 1, 1, 0.9, 0]], ATG = [[0, -0.12, 0.00, 0, -0.05, 0], [0.085, -0.62, -0.14, 0.05, -0.22, 0], [0.170, 0.22, 0.20, -0.04, 0.10, 0], [0.240, 0.44, 0.30, -0.06, 0.18, 0], [0.360, 0.34, 0.22, -0.03, 0.12, 0], [0.62, 0, 0, 0, 0, 0]], ATS = [[0, 0.33, 1.12, 0.26, -0.1, -0.2, 0.95, -0.5, 0.6, 0.2, 0.1, 0.4, 0.4, 0.3, 0], [0.085, 0.24, 1.32, 0.40, -0.1, 0.25, 0.95, -0.6, 0.6, 0, 0.2, 0.25, 0.15, 0.2, 0.05], [0.190, 0.34, 1.12, 0.06, 0.2, -0.4, 0.9, -0.5, 0.7, 0.2, 0.3, 0.6, 0.6, 0.5, 0], [0.360, 0.38, 1.05, 0.05, 0.3, -0.6, 0.7, -0.6, 0.5, 0.4, 0.2, 0.5, 0.5, 0.4, 0]];
  const ALT = [[0, 0.36, 1.02, 0.02, 0.05, -0.7, 0.6, 1, 0, 0, 0.1, 0.9, 0.9, 0.7, 0], [0.13, 0.34, 1.00, -0.27, 0.05, -0.75, -0.62, 1, 0, 0, 0.2, 0.9, 0.9, 0.7, 0], [0.275, 0.18, 1.20, 0.42, -0.05, 0.38, 0.92, 1, 0.1, 0, 0, 0.55, 0.55, 0.4, 0.05], [0.36, 0.14, 1.45, 0.38, -0.12, 0.85, 0.50, 1, 0.1, 0.1, 0.1, 0.05, 0.05, 0.1, 0.12], [0.52, 0.22, 1.36, 0.36, 0.05, 0.60, 0.75, 0.9, 0.3, 0, 0.1, 0.25, 0.2, 0.2, 0.05]], ALTG = [[0, 0.05, 0.05, 0, 0.02, 0], [0.13, 0.42, 0.16, 0.03, 0.16, 0], [0.275, -0.26, 0.10, -0.03, -0.12, 0], [0.36, -0.36, 0.02, -0.04, -0.14, 0], [0.52, -0.22, 0.02, -0.02, -0.06, 0], [0.80, 0, 0, 0, 0, 0]];
  const BUYU = [[0, -0.19, 0.84, 0.20, 0.25, 0.20, 0.94, 0.9, 0.3, -0.2, 0.2, 0.6, 0.5, 0.4, 0], [0.16, -0.28, 1.09, -0.05, -0.15, 0.93, -0.22, 0.92, 0.12, 0.35, 0.35, 0.18, 0.05, 0.1, 0.08], [0.32, -0.09, 1.03, 0.40, 0.10, 0.42, 0.90, 0.95, -0.12, 0, 0.1, 0.10, 0, 0.05, 0.08], [0.50, -0.27, 1.05, 0.33, -0.35, 0.52, 0.78, 0.9, 0.4, 0.1, 0.3, 0.22, 0.05, 0.15, 0.05], [0.78, -0.24, 0.86, 0.25, -0.05, 0.05, 1, 0.9, 0.25, 0, 0.2, 0.45, 0.4, 0.3, 0]], BUYUG = [[0, 0, 0, 0, 0, 0], [0.16, -0.34, -0.20, 0.06, 0, 0], [0.32, 0.30, 0.10, -0.05, 0, 0], [0.50, 0.12, 0.02, 0.04, 0, 0], [0.90, 0, 0, 0, 0, 0]];

  // ================= CADI =================
  const GRA = [[-0.34, -0.873, 0.225], [0.34, -0.873, 0.225]], GRT = [0, 0.25, 0.97];
  function cadiOyna(k, dt, d) {
    const J = k.t.J, R = k.R, P = k.P, t = k.t0, v = k.v, vn = yum(0.4, 8, abs(v)), A = k.iv, yk = h => 1 - exp(-dt * h), ir = k.vurE, se = k.serE, sv = k.sevE, q1 = sin(t * 1.9), q2 = sin(t * 1.9 + 0.9), q3 = sin(t * 1.13 + 2);
    k.sp += (kis(v * 0.030 + A[2] * 0.010 - k.vy * 0.075, -0.52, 0.45) - k.sp) * yk(5); k.sr += (kis(-k.don * (0.12 + 0.020 * abs(v)) - k.yan * 0.050, -0.62, 0.62) - k.sr) * yk(5);
    const sp = k.sp + 0.022 * q2 + 0.10 * ir * sin(t * 23) + 0.05 * sv * sin(t * 9), sr = k.sr + 0.028 * q3 + 0.26 * ir * sin(t * 17) + 0.15 * se * sin(t * 2.6), sy = -k.sr * 0.10 + 0.16 * ir * sin(t * 19 + 1) + 0.10 * se * sin(t * 1.7), S = SUPK * 3; euler(R, SUPK * 9, sy, sp, sr); P[S] = 0.014 * sin(t * 0.8) - 0.03 * k.sr; P[S + 1] = J[S + 1] + 0.055 + 0.028 * q1 + 0.010 * sin(t * 3.1 + 1) - 0.06 * ir + 0.03 * sv * abs(sin(t * 7)); P[S + 2] = 0;
    // omurga: hızlanınca süpürgeye yatar; büyüde geriye alıp savurur
    const L = kar(0.47, 0.84, vn) + kis(A[2] * 0.012, -0.14, 0.15) - 0.22 * sv - 0.10 * se, ne = 0.012 * sin(t * 1.5); _g.fill(0); if (k.tBu >= 0) ornek(BUYUG, k.tBu, _g); const is = k.tIs < 0 ? 0 : yum(0, 0.22, k.tIs) * yum(1.30, 1.05, k.tIs), uf = is * yum(0.30, 0.42, k.tIs), gy = _g[0] - 0.10 * is, gp = _g[1] - 0.34 * ir * cos(k.tVur * 9) - 0.10 * is + 0.10 * uf + ne, gr = _g[2] + 0.18 * ir + 0.10 * se * sin(t * 2.1 + 1) + 0.03 * sin(t * 0.7);
    nokta(k, SUPK, 0, J[KALCA * 3 + 1], 0, P, KALCA * 3); euler(R, KALCA * 9, sy + gy * 0.15, sp + L * 0.30, sr * 0.95); omur(k, BEL, KALCA, sy + gy * 0.45, sp * 0.9 + L * 0.66 + gp * 0.4, sr * 0.8 + gr * 0.4); omur(k, GOGUS, BEL, sy + gy, sp * 0.85 + L + gp, sr * 0.62 + gr);
    const by = k.bakY + sy * 0.5 + gy * 0.35 + 0.14 * is, bp = k.bakP + sp * 0.25 + 0.06 + 0.10 * vn - 0.30 * ir + 0.16 * se * (1 + sin(t * 1.9)) - 0.06 * is - 0.16 * sv, br = sr * 0.25 + gr * 0.4 - k.don * 0.05 + 0.22 * se * sin(t * 2.3) + 0.03 * sin(t * 0.9) - 0.10 * is, cp = sp * 0.85 + L + gp; omur(k, BOYUN, GOGUS, kar(sy + gy, by, 0.45), kar(cp, bp, 0.46), kar(sr * 0.62 + gr, br, 0.5)); omur(k, BAS, BOYUN, by, max(bp, cp - 1.05), br);
    // bacaklar süpürgenin iki yanında; hızda geriye savrulur, boşta sallanır
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, s = 0.055 * sin(t * 1.7 + i * 1.6) * (1 - 0.6 * vn) + 0.12 * ir * sin(t * 15 + i * 2), a = UYL[i], b = BAL[i], c = AYA[i], e = PAR[i], w = kis(A[2] * 0.012, -0.12, 0.2); omur(k, a, KALCA, sy, sp + 0.05 * vn + s * 0.35, sr * 0.9 + g * 0.02 * vn); omur(k, b, a, sy, sp + 0.40 * vn + s + w, sr * 0.8); omur(k, c, b, sy, sp + 0.36 + 0.45 * vn + s * 1.5 + w, sr * 0.8); cocuk(k, e, c); kop(k, e, c); }
    // eller sapta
    for (let y = 0; y < 2; y++) {
      const H = k.H[y], g = y ? -1 : 1, z = y ? kar(0.200, 0.41, vn) : kar(0.295, 0.52, vn), [q, tg] = SUPY((z + 0.46) / 1.46), a = GRA[y], n = xx(a, GRT).map(e => e * g), es = k.t.es, w = [0, 1, 2].map(e => q[e] - (a[e] * 0.066 + n[e] * 0.034) * es); nokta(k, SUPK, w[0], w[1], w[2], H, 0); yonu(k, SUPK, a[0], a[1], a[2], H, 3); yonu(k, SUPK, GRT[0], GRT[1], GRT[2], H, 6); H[9] = 0.10 + 0.30 * vn; H[10] = 0.80; H[11] = 0.78; H[12] = 0.70; H[13] = 0.02 + 0.10 * ir;
      if (y) { let e = 0; if (sv > 0.01) { const u = sin(t * 13) * 0.045; _p.set([-0.25, 1.33 + u, 0.05, 0.03, 0.96, 0.22, 0.6, 0.1, -0.8, 0.3, 1, 1, 0.8, 0.12]); pozdan(k, GOGUS, _p, k.HA); e = sv; } if (is > 0 && k.tIs >= 0) { _p.set([-0.074, 1.019, 0.168, 0.55, 0.68, -0.50, -0.1, 0.60, 0.78, 0.02, 0.92, 0.30, 0.25, 0.03]); pozdan(k, BAS, _p, k.HA); e = is; } if (k.tBu >= 0) { ornek(BUYU, k.tBu, _p); pozdan(k, GOGUS, _p, k.HA); e = yum(0, 0.10, k.tBu) * yum(1.05, 0.78, k.tBu); } if (k.gec < 1) { _h.set(k.HA0); kat(_h, k.HA, yum(0, 1, k.gec)); k.HA.set(_h); e = max(e, 1 - k.gec); } if (e > 0) kat(H, k.HA, e); }
      kolCoz(k, y, H); parmaklar(k, y, H[10], H[11], H[12]);
    }
  }

  // ================= AŞÇI =================
  // gölgelendiricideki zHali ile aynı
  function haliY(k, x, z) { const B = k.isk.boneMatrices, a = (KP + 7) * 4, f = k.ayak, u = z / 0.75, v = x / 0.5, g = 0.22 + 0.78 * u * u; let y = B[a] * (0.026 * sin(z * 6.2 + B[a + 1]) * g + 0.012 * sin(z * 10.5 + x * 3.4 + B[a + 1] * 1.63) * (0.3 + 0.7 * abs(u)) + 0.020 * v * v * sin(z * 4.3 + B[a + 1] * 1.21 + (x > 0 ? 0.7 : x < 0 ? -0.7 : 0))); y += B[a + 2] * yum(0.52, 1, u) * (0.085 + 0.02 * v * v) - B[a + 3] * yum(0.48, 1, -u) * 0.075 - 0.022 * v * v * v * v; const l = (x - f[0]) ** 2 + (z - f[1]) ** 2, r = (x - f[2]) ** 2 + (z - f[3]) ** 2; return 0.105 + y * (1 - 0.55 * exp(-l * 30) - 0.55 * exp(-r * 30)) - 0.010 * exp(-l * 70) - 0.010 * exp(-r * 70); }
  function asciOyna(k, dt, d) {
    const J = k.t.J, R = k.R, P = k.P, t = k.t0, v = k.v, vn = yum(0.4, 8, abs(v)), A = k.iv, yk = h => 1 - exp(-dt * h), ir = k.vurE, se = k.serE, sv = k.sevE, B = k.isk.boneMatrices, a7 = (KP + 7) * 4, a6 = (KP + 6) * 4;
    k.sp += (kis(v * 0.017 + A[2] * 0.012 - k.vy * 0.060, -0.36, 0.32) - k.sp) * yk(5); k.sr += (kis(-k.don * (0.10 + 0.018 * abs(v)) - k.yan * 0.040, -0.50, 0.50) - k.sr) * yk(5); k.hf += dt * (2.7 + abs(v) * 1.5 + abs(k.vy) * 0.6); B[a7] = 0.95 + 0.45 * vn + 0.5 * ir + 0.35 * sv; B[a7 + 1] = k.hf % (200 * PI); B[a7 + 2] = kis(0.35 + 0.50 * vn + k.vy * 0.07, 0, 1.2); B[a7 + 3] = kis(0.75 - 0.35 * vn + k.vy * 0.10, 0, 1.4); for (let e = 0; e < 4; e++) B[a6 + e] = k.ayak[e];
    const sp = k.sp + 0.018 * sin(t * 1.7 + 0.8) + 0.05 * ir * sin(t * 19), sr = k.sr + 0.022 * sin(t * 1.1) + 0.14 * ir * sin(t * 15) + 0.10 * se * sin(t * 2.0), S = SUPK * 3; euler(R, SUPK * 9, -k.sr * 0.08, sp, sr); P[S] = 0; P[S + 1] = 0.022 * sin(t * 1.7) + 0.008 * sin(t * 2.9 + 1) - 0.05 * ir + 0.03 * sv * abs(sin(t * 7.2)); P[S + 2] = 0;
    // dizler: yükselirken çöker, inerken hafifler; sevinçte yaylanır
    { const h = 0.042 + 0.055 * vn + kis(A[1] * 0.010, -0.03, 0.09) + 0.06 * ir + 0.05 * se + sv * (0.035 + 0.045 * sin(t * 14.4)) + (k.tAt >= 0 ? 0.030 * yum(0, 0.1, k.tAt) * yum(0.6, 0.25, k.tAt) : 0); k.cokV += ((h - k.cok) * 260 - k.cokV * 22) * dt; k.cok = kis(k.cok + k.cokV * dt, 0.004, 0.22); }
    _g.fill(0); if (k.tAt >= 0) ornek(ATG, k.tAt, _g); if (k.tAlt >= 0) { const g = new Float64Array(5); ornek(ALTG, k.tAlt, g); for (let e = 0; e < 5; e++) _g[e] += g[e]; }
    const sal = sin(t * 0.83) * (1 - 0.6 * vn), L = 0.045 + 0.030 * kis(v, -4, 9) + kis(A[2] * 0.014, -0.16, 0.18) - k.sp * 0.30, rl = sr * 0.52, gy = _g[0] + 0.07 * sin(t * 0.6), gp = _g[1] - 0.30 * ir * cos(k.tVur * 9) + 0.20 * se - 0.12 * sv + 0.010 * sin(t * 1.5), gr = _g[2] + 0.12 * ir + 0.12 * se * sin(t * 2.3) + 0.06 * sv * sin(t * 7.2), hy = haliY(k, -0.01, 0), ky = -0.10 + _g[3];
    nokta(k, SUPK, -0.010 + 0.022 * sal + 0.03 * se * sin(t * 2.3), hy, -0.012 + 0.02 * se * cos(t * 2.3), _p); { const h = J[KALCA * 3 + 1] - k.cok, ur = sr * 0.60 - 0.02 * sal, up = sp * 0.35; P[KALCA * 3] = _p[0] - sin(ur) * h; P[KALCA * 3 + 1] = _p[1] + cos(ur) * cos(up) * h; P[KALCA * 3 + 2] = _p[2] + sin(up) * h - 0.16 * (L + gp * 0.5) - 0.25 * max(0, k.cok - 0.04); }
    euler(R, KALCA * 9, ky, L * 0.45 + 0.8 * max(0, k.cok - 0.04), rl + 0.030 * sal); omur(k, BEL, KALCA, ky * 0.5 + gy * 0.45, L * 0.70 + gp * 0.45 + 0.3 * k.cok, rl * 0.8 + gr * 0.4 - 0.015 * sal); omur(k, GOGUS, BEL, gy, L + gp, rl * 0.6 + gr - 0.03 * sal);
    const by = k.bakY + gy * 0.30, bp = k.bakP + 0.05 + 0.05 * vn - 0.26 * ir + 0.22 * se - 0.20 * sv + (k.tAt >= 0 ? 0.05 : 0), br = rl * 0.3 + gr * 0.3 - k.don * 0.05 + 0.22 * se * sin(t * 2.1 + 1) + 0.03 * sin(t * 0.9); omur(k, BOYUN, GOGUS, kar(gy, by, 0.45), kar(L + gp, bp, 0.45), kar(rl * 0.6 + gr, br, 0.5)); omur(k, BAS, BOYUN, by, bp, br);
    for (let i = 0; i < 2; i++) { const x = k.ayak[i * 2], z = k.ayak[i * 2 + 1], eg = -Math.atan((haliY(k, x, z + 0.11) - haliY(k, x, z - 0.05)) / 0.16) * 0.8, w = (haliY(k, x + 0.04, z) - haliY(k, x - 0.04, z)) / 0.08; nokta(k, SUPK, x, haliY(k, x, z) + J[AYA[0] * 3 + 1] + 0.004, z, _p); bacak(k, i, _p[0], _p[1], _p[2], i ? -0.46 : 0.26, eg, Math.atan(w) * 0.6, 0.10); }
    // kollar: sağda kepçe hazır bekler, sol el denge kurar; hızda ve dönüşte açılır
    const dn = kis(k.don * 0.5, -1, 1), n1 = 0.014 * sin(t * 1.3), n2 = 0.016 * sin(t * 1.7 + 2);
    for (let y = 0; y < 2; y++) {
      const H = k.H[y]; if (!y) _p.set([kar(0.355, 0.450, vn) + n2, kar(1.05, 1.17, vn) - 0.10 * dn + n1, kar(0.190, 0.03, vn) + n2, kar(0.10, 0.65, vn), kar(-0.45, -0.30, vn), kar(0.88, 0.45, vn), -0.62, kar(0.45, 0.60, vn), 0.35, 0.15, 0.38, 0.30, 0.30, 0.02]); else _p.set([kar(-0.300, -0.390, vn) + n1, kar(1.10, 1.13, vn) + 0.10 * dn + n2, kar(0.255, 0.16, vn), kar(0.22, 0.02, vn), 0.02, 0.97, -0.12, 0.97, kar(0.10, 0.25, vn), 0.12, 1, 1, 0.9, 0]); pozdan(k, GOGUS, _p, H);
      if (sv > 0.01) { const u = 0.05 * sin(t * 14.4 + (y ? 0 : 0.6)); _p.set(y ? [-0.30, 1.40 + u * 1.5, 0.34, 0.04, 0.80, -0.50, 0.1, 0.55, 0.80, 0.04, 1, 1, 0.9, 0.05] : [0.27, 1.38 + u * 1.5, 0.35, -0.06, 0.97, 0.15, -0.6, 0.05, -0.8, 0.04, 1, 1, 0.8, 0.05]); pozdan(k, GOGUS, _p, _h); kat(H, _h, sv); }
      if (se > 0.01) { if (y) { _p.set([-0.37, 1.00 + n1, 0.09, -0.10, -0.55, 0.83, -0.1, 0.8, 0.5, 0.1, 1, 1, 0.9, 0]); pozdan(k, GOGUS, _p, _h); } else { const c = 0.010 * cos(t * 13), s = 0.012 * sin(t * 13); _p.set([0.076 + c, 1.552 + s, 0.132, -0.50, 0.86, -0.10, 0.80, 0.50, 0.10, 0.25, 0.82, 0.78, 0.6, 0.08]); pozdan(k, BAS, _p, _h); } kat(H, _h, se); }
      let e = 0; if (k.tAt >= 0) { if (y) { ornek(AT, k.tAt, _p); pozdan(k, GOGUS, _p, k.HA); e = yum(0, 0.05, k.tAt) * yum(0.62, 0.36, k.tAt); if (k.gec < 1) { _h.set(k.HA0); kat(_h, k.HA, yum(0, 1, k.gec)); k.HA.set(_h); e = 1; } kat(H, k.HA, e); } else if (k.tAlt < 0) { ornek(ATS, k.tAt, _p); pozdan(k, GOGUS, _p, _h); kat(H, _h, 0.85 * yum(0, 0.06, k.tAt) * yum(0.62, 0.36, k.tAt)); } }
      if (!y && k.tAlt >= 0) { ornek(ALT, k.tAlt, _p); pozdan(k, GOGUS, _p, _h); kat(H, _h, yum(0, 0.07, k.tAlt) * yum(0.80, 0.52, k.tAlt)); }
      kolCoz(k, y, H); parmaklar(k, y, H[10], H[11], H[12]);
    }
  }

  // ================= Güncelle, dokuya yaz =================
  function yaz(k) {
    const B = k.isk.boneMatrices, R = k.R, P = k.P, J = k.t.J; for (let b = 0; b < NK; b++) { const r = b * 9, p = b * 3, o = b * 16, x = J[p], y = J[p + 1], z = J[p + 2]; B[o] = R[r]; B[o + 1] = R[r + 3]; B[o + 2] = R[r + 6]; B[o + 4] = R[r + 1]; B[o + 5] = R[r + 4]; B[o + 6] = R[r + 7]; B[o + 8] = R[r + 2]; B[o + 9] = R[r + 5]; B[o + 10] = R[r + 8]; B[o + 12] = P[p] - (R[r] * x + R[r + 1] * y + R[r + 2] * z); B[o + 13] = P[p + 1] - (R[r + 3] * x + R[r + 4] * y + R[r + 5] * z); B[o + 14] = P[p + 2] - (R[r + 6] * x + R[r + 7] * y + R[r + 8] * z); B[o + 15] = 1; }
    let o = KP * 4; B[o] = k.kirp; B[o + 1] = k.gozX; B[o + 2] = k.gozY; B[o + 3] = k.gor; B[o + 7] = k.parla; B[o + 11] = k.t0 % 1000; o = (KP + 4) * 4; const W = k.yr, h = hypot(W[0], W[1], W[2]), q = h > 1e-3 ? min(1, h / 6) / h : 0; B[o] = W[0] * q; B[o + 1] = W[1] * q; B[o + 2] = W[2] * q; B[o + 3] = min(1, h / 8 + 0.10); k.isk.boneTexture.needsUpdate = true;
  }
  const ESIK = [8.5, 20];
  function guncelle(k, dt, d = {}) {
    dt = kis(dt || 0, 0, 0.05); if (dt < 1e-5) return; k.t0 += dt; girdi(k, dt, d); if (d.uzak !== undefined) { const u = d.uzak * (Gorsel.dokun ? 1.5 : 1), l = k.lod, e = i => ESIK[i] * (l > i ? 0.92 : 1.05); k.lod = u < e(0) ? 0 : u < e(1) ? 1 : 2; } k.ten.visible = k.lod === 0 && k.gor > 0.01; k.uzan = -1;
    if (k.tip === 'cadi') cadiOyna(k, dt, d); else asciOyna(k, dt, d); yaylar(k, dt); if (k.pel) pelerinOyna(k, dt); yaz(k);
  }
  // atan / büyü yapan el: aşçıda kepçenin haznesi (alttan atışta sol avuç), cadıda sağ elin parmak ucu — dünya konumu
  function elYeri(k, v) { const t = k.t, s = k.tAlt >= 0 && k.tip === 'asci', u = s ? t.AV[0] : t.uc; nokta(k, s ? EL[0] : EL[1], u[0], u[1], u[2], _p); k.g.updateWorldMatrix(true, false); return v.set(_p[0], _p[1], _p[2]).applyMatrix4(k.g.matrixWorld); }

  // ================= Yere düşen parçalar =================
  const esyaD = {};
  function esyaG(ad) {
    if (esyaD[ad]) return esyaD[ad]; const o = orucu(); o.lod = [0];
    if (ad === 'supurge') { supurge(o, [[0, 1]]); } else if (ad === 'kepce') kepce(o, [[0, 1]], { p: [0, 0, 0], a: [0, 1, 0], t: [0, 0, 1], n: [1, 0, 0] }, [0]);
    else { const m = tipler[ad === 'sapka' ? 'cadi' : 'asci'].m, y = new Map(); for (let t = 0; t < m.L[1].length; t += 3) { if (m.X[m.L[1][t] * 4 + 2] !== 7) continue; o.L[0].push(...[0, 1, 2].map(e => { const i = m.L[1][t + e]; let j = y.get(i); if (j === undefined) { j = o.n++; y.set(i, j); for (let x = 0; x < 3; x++) o.P.push(m.P[i * 3 + x]); for (let x = 0; x < 4; x++) { o.N.push(m.N[i * 4 + x]); o.R.push(m.R[i * 4 + x]); o.M.push(m.M[i * 4 + x]); o.X.push(m.X[i * 4 + x]); } o.U.push(m.U[i * 2], m.U[i * 2 + 1]); } return j; })); } }
    const g = new T.BufferGeometry(), lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < o.P.length; i++) { lo[i % 3] = min(lo[i % 3], o.P[i]); hi[i % 3] = max(hi[i % 3], o.P[i]); } for (let i = 0; i < o.P.length; i += 3) { o.P[i] -= (lo[0] + hi[0]) / 2; o.P[i + 1] -= lo[1]; o.P[i + 2] -= (lo[2] + hi[2]) / 2; }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(o.P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(o.N), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(o.U), 2)); g.setAttribute('zR', new T.BufferAttribute(new Uint8Array(o.R), 4, true)); g.setAttribute('zM', new T.BufferAttribute(new Uint8Array(o.M), 4, true)); g.setAttribute('zX', new T.BufferAttribute(new Uint8Array(o.X), 4)); g.setIndex(o.L[0]); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.paylasimli = true; return (esyaD[ad] = g);
  }
  function esya(ad, renk = 0xb8322a) { const m = new T.Mesh(esyaG(ad), mal('esya-' + _c.set(renk).getHexString())); m.name = 'insan-' + ad; m.castShadow = m.receiveShadow = true; return m; }

  // ================= Hazırlık (bir kez, yükleme ekranında) =================
  let hazirS = null;
  function hazirla(scene, ilerle = () => { }) {
    if (scene) sahne = scene; return hazirS || (hazirS = (async () => {
      const n = NKT + 6; let a = 0; const adim = async () => { ilerle(++a / n); await uyku(); }; if (!Gorsel.ORTAK.zGurultu.value) Doku.gurultuKur(); bn = Gorsel.dokun ? 256 : 512; RB = new Uint8Array(bn * bn * 4 * NKT); NB = new Uint8Array(bn * bn * 4 * NKT); for (let i = 0; i < NKT; i++) { dokuKatman(i); await adim(); } dokuBitir(); await haliCiz(); await adim();
      for (const ad of ['cadi', 'asci']) { const y = await yuzBoya(ad); yuzU[ad] = { zYuzR: { value: y.r }, zYuzN: { value: y.n }, zErkek: { value: ad === 'asci' ? 1 : 0 } }; await adim(); await tipKur(ad); await adim(); } ilerle(1);
    })());
  }
  return { hazirla, yap, guncelle, elYeri, renkVer, saydam, yokEt, esya, uyeler, ic: { V, tipler, mal, haliY, KN } };
})();
