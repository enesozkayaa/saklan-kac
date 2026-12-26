// =============================================================
// SaklanKaç - İKİ KAHRAMAN: süpürgeli CADI (saklanan) ve uçan halılı AŞÇI (avcı)
// insan-veri.js'teki sıkıştırılmış modelleri açar (yontan: araclar/insan/), yüzleri boyar, kumaş-saç-ten gölgelendiricisini
// kurar ve oynatır: süpürgede yatma, büyü, ıslık, irkilme; halıda denge, domates fırlatma, savurma, sersemleme, sevinç.
// Pelerin gerçek kumaş benzetimidir; saç, şapka ucu, etek, şal, önlük yaylı kemiklerle ve rüzgârla dalgalanır.
// Kişi +z yönüne bakar; solu +x. Taban y = 0.
//   Insan.hazirla(scene, ilerle) → söz;  k = Insan.yap('cadi' | 'asci', renk);  Insan.guncelle(k, dt, d)
//   d: { hiz, dikey, donus, bakis, at, atAlt, vurul, islik, buyu, sersem, sevinc, uzak }
// =============================================================
const Insan = (() => {
  const T = THREE, V = InsanVeri, { sin, cos, sqrt, abs, min, max, PI, atan2, hypot, exp, floor, random, pow } = Math, KN = Object.fromEntries(V.kemik.map((k, i) => [k, i])), NK = V.kemik.length;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, acf = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; }, uyku = () => new Promise(r => setTimeout(r, 0));
  const rast = t => { let r = t >>> 0; return () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; }; };

  // ================= Modeli aç =================
  const sis = async (H, ham) => (typeof DecompressionStream !== 'undefined' ? new Uint8Array(await new Response(new Blob([H]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : Hayvan.ic.sis(H, 0, ham));
  // köşe verisi: konum, normal, uv, zR (renk + gölge), zM (kenara uzaklık, uçuşma), zX (doku, desen, kat, pürüz), kemikler
  async function ac(k) {
    const s = atob(V.v[k.v]), H = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) H[i] = s.charCodeAt(i); V.v[k.v] = null;
    const D = await sis(H, k.ham), n = k.n; let o = 0;
    const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), U = new Float32Array(n * 2), R = new Uint8Array(n * 4), M = new Uint8Array(n * 4), X = new Uint8Array(n * 4), K = new Uint8Array(n * 4), W = new Uint8Array(n * 4);
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; });
    const ox = new Int16Array(n); fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - abs(x) - abs(y); if (z < 0) { const a = (1 - abs(y)) * (x < 0 ? -1 : 1), b = (1 - abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) K[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; }
    for (let i = 0; i < n; i++) R[i * 4 + 3] = min(255, D[o + i] * 4 + 3); o += n;
    for (let e = 0; e < 2; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = min(255, Math.round(D[o + i] * 8.226)); o += n; }
    for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1500; });
    const t = k.l.reduce((a, b) => a + b, 0) * 3, I = new Uint32Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    let i = 0; for (const [say, mi] of k.b) { const [r, d, s2, p, kat] = k.mt[mi]; for (let e = i + say; i < e; i++) { R[i * 4] = r >> 16; R[i * 4 + 1] = (r >> 8) & 255; R[i * 4 + 2] = r & 255; X[i * 4] = d; X[i * 4 + 1] = s2; X[i * 4 + 2] = kat; X[i * 4 + 3] = p; } }
    const L = []; let y = 0; for (const l of k.l) { L.push(I.subarray(y, y + l * 3)); y += l * 3; } return { n, P, N, U, R, M, X, K, W, L };
  }

  // ================= Dokular: bütün kumaşlar tek dizi dokuda =================
  const KATMAN = ['kumas', 'in_yun', 'deri', 'sac', 'ten', 'metal', 'ahsap', 'orgu', 'in_kece', 'saman', 'havlu'], NKT = KATMAN.length;
  const DS = { duz: 0, ten: 1, goz: 2, sac: 3, metal: 4, ceket: 5, kazayagi: 6, onluk: 7, oyuncu: 8, havlu: 9, corap: 10, sal: 11, sacak: 12, elbise: 13, sapka: 14, deri: 15, cam: 16, tuy: 17, pelerin: 18, cali: 19, dal: 20, hali: 21, bakir: 22, bone: 23, etek: 24, kirpik: 25, telsac: 26 };
  const U = { zDokR: { value: null }, zDokN: { value: null }, zOlc: { value: new Float32Array(NKT).fill(0.2) }, zOrt: { value: Array.from({ length: NKT }, () => new T.Vector3(1, 1, 1)) } };
  let bn = 0, RB = null, NB = null;
  function dokuKatman(i) {
    const s = Doku.pisir(KATMAN[i]), n = bn, ren = Gorsel.ren, eski = ren.getRenderTarget(), kop = Gorsel.gecis('varying vec2 vUv; uniform sampler2D t; void main() { gl_FragColor = texture2D( t, vUv ); }', { t: { value: null } }), top = n * n * 4;
    for (const [tx, B, renk] of [[s.map, RB, 1], [s.normalMap, NB, 0]]) { const h = new T.WebGLRenderTarget(n, n, { depthBuffer: false, type: T.UnsignedByteType, colorSpace: renk ? T.SRGBColorSpace : T.NoColorSpace, generateMipmaps: false, minFilter: T.LinearFilter }); kop.uniforms.t.value = tx; Gorsel.gec(kop, h); ren.readRenderTargetPixels(h, 0, 0, n, n, B.subarray(i * top, (i + 1) * top)); h.dispose(); }
    ren.setRenderTarget(eski); kop.dispose(); const o = [0, 0, 0]; let say = 0; for (let q = i * top; q < (i + 1) * top; q += 52) { for (let e = 0; e < 3; e++) o[e] += (RB[q + e] / 255) ** 2.2; say++; } U.zOrt.value[i].set(max(0.03, o[0] / say), max(0.03, o[1] / say), max(0.03, o[2] / say)); U.zOlc.value[i] = s.olcek;
  }
  function dokuBitir() { const an = min(Gorsel.dokun ? 2 : 6, Gorsel.ren.capabilities.getMaxAnisotropy()), yap = (B, renk) => { const t = new T.DataArrayTexture(B, bn, bn, NKT); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.colorSpace = renk ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; return t; }; U.zDokR.value = yap(RB, 1); U.zDokN.value = yap(NB, 0); RB = NB = null; }

  // ================= YÜZ BOYASI =================
  // Önden izdüşüm: x −0,10…0,10, y 1,57…1,77 (bağlama duruşu). Renk + pürüz bir dokuda, kırışık-gözenek normali ötekinde.
  const YX = 0.2, YY0 = 1.57;
  const gozSinir = o => { const xi = -0.0152, xo = 0.0146, Hu = o.ust ?? 0.0054, Hl = o.alt ?? 0.0052, eg = o.egim ?? 0.0012; return t => { const c = -0.0014 + (eg + 0.0014) * t; return [xi + (xo - xi) * t, c + Hu * pow(sin(PI * pow(t, 0.86)), 0.70), c - Hl * pow(sin(PI * pow(t, 1.16)), 0.80)]; }; };
  const dudak = o => { const W = 0.0262 * (o.en ?? 1), K = o.kose ?? 0, k = o.kalin ?? 1, t = x => kis(x / W, 0, 1), ym = x => 1.6320 - 0.0009 * exp(-((x / 0.0042) ** 2)) + 0.0006 * sin(PI * t(x)) + K * pow(min(1.25, x / W), 2.4); return { W, ym, yu: x => ym(x) + k * (o.ustK ?? 1) * 0.0072 * pow(1 - pow(t(x), 1.9), 0.85) * (1 - 0.17 * exp(-((x / 0.0026) ** 2))) + 0.0005 * exp(-(((x - 0.0050) / 0.0022) ** 2)), yl: x => ym(x) - k * 0.0090 * pow(1 - pow(t(x), 2.2), 0.80) }; };
  async function yuzBoya(ad) {
    const n = Gorsel.dokun ? 512 : 1024, cad = ad === 'cadi', y0 = V.yuz[ad], G = y0.goz, E = y0.gr / 0.0121, R = rast(cad ? 77 : 55), s = n / YX, px = x => (x + 0.1) * s, py = y => (YY0 + YX - y) * s, tuv = () => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const [cr, c] = tuv(), [ch, h] = tuv(), [cp, p] = tuv(), taban = cad ? [211, 166, 138] : [207, 149, 114], rgb = (r, a) => `rgba(${r[0] | 0},${r[1] | 0},${r[2] | 0},${a})`;
    c.fillStyle = rgb(taban, 1); c.fillRect(0, 0, n, n); h.fillStyle = 'rgb(128,128,128)'; h.fillRect(0, 0, n, n); p.fillStyle = 'rgb(134,134,134)'; p.fillRect(0, 0, n, n);
    const leke = (g, x, y, rx, ry, r, a, don = 0) => { g.save(); g.translate(px(x), py(y)); g.rotate(-don); g.scale(rx * s, ry * s); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb(r, a)); q.addColorStop(0.45, rgb(r, a * 0.62)); q.addColorStop(1, rgb(r, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }, iki = f => { f(1); f(-1); };
    const cizgi = (g, L, en, r, a, uc = 1) => { g.lineCap = 'round'; g.lineJoin = 'round'; const m = L.length - 1, N = 14, P = []; for (let i = 0; i <= N; i++) { const q = i / N * m, k = min(m - 1, floor(q)), t = q - k, a0 = L[max(0, k - 1)], b = L[k], d = L[k + 1], e = L[min(m, k + 2)]; P.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a0[j]) * t + (2 * a0[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a0[j] - 3 * d[j] + e[j]) * t * t * t))); } for (let i = 0; i < N; i++) { const w = uc ? pow(sin(PI * (i + 0.8) / (N + 0.6)), 0.7) : 1; g.strokeStyle = rgb(r, a * (0.35 + 0.65 * w)); g.lineWidth = max(0.7, en * s * (0.3 + 0.7 * w)); g.beginPath(); g.moveTo(px(P[i][0]), py(P[i][1])); g.lineTo(px(P[i + 1][0]), py(P[i + 1][1])); g.stroke(); } };
    // renk bölgeleri
    const kiz = cad ? [205, 112, 98] : [188, 86, 62], sar = cad ? [222, 184, 150] : [218, 168, 124], mor = cad ? [150, 98, 104] : [128, 72, 62];
    leke(c, 0, 1.745, 0.062, 0.030, sar, 0.55); leke(c, 0, 1.600, 0.034, 0.020, sar, 0.35); iki(t => { leke(c, 0.043 * t, 1.6630, 0.027, 0.022, kiz, cad ? 0.52 : 0.62); leke(c, 0.036 * t, 1.6700, 0.015, 0.011, kiz, 0.30); leke(c, G[0] * t, G[1] + 0.006, 0.0235, 0.0145, mor, 0.42); leke(c, G[0] * t, G[1] - 0.0125, 0.0205, 0.0070, mor, cad ? 0.42 : 0.46); leke(c, 0.0165 * t, G[1], 0.0085, 0.0115, mor, 0.42); leke(c, 0.076 * t, 1.690, 0.018, 0.034, kiz, 0.50); leke(c, 0.0120 * t, 1.6590, 0.0085, 0.0095, kiz, 0.50); leke(c, 0.0075 * t, 1.6510, 0.0052, 0.0050, [96, 40, 32], 0.55); }); leke(c, 0, y0.burunY || 1.664, 0.0135, 0.0125, kiz, cad ? 0.50 : 0.72); leke(c, 0, 1.690, 0.008, 0.018, sar, 0.40); leke(c, 0, 1.6150, 0.020, 0.0050, mor, 0.30);
    // küçük renk dalgaları: canlı ten
    for (let i = 0; i < 2600; i++) { const r = R(), k = [kiz, sar, mor, [250, 226, 200], [140, 90, 62]][floor(R() * 5)]; leke(c, (R() - 0.5) * 0.2, YY0 + R() * 0.2, 0.0008 + 0.0050 * r * r, 0.0008 + 0.0046 * r * r, k, 0.05 + 0.09 * R()); } await uyku();
    const ben = cad ? 70 : 26; for (let i = 0; i < ben; i++) { const q = R(), x = (R() - 0.5) * 0.15, y = 1.60 + R() * 0.16; leke(c, x, y, 0.0006 + 0.0016 * q, 0.0006 + 0.0012 * q, [138, 88, 58], 0.20 + 0.22 * R(), R() * 3); }
    // kılcal damarlar
    for (let i = 0; i < (cad ? 34 : 80); i++) { const t = R() < 0.5 ? 1 : -1, bur = R() < 0.4, x = bur ? (R() - 0.5) * 0.024 : (0.030 + R() * 0.028) * t, y = bur ? 1.656 + R() * 0.018 : 1.652 + R() * 0.022, a = R() * 6.3, L = [[x, y]]; for (let j = 1; j < 4; j++) L.push([L[j - 1][0] + cos(a + (R() - 0.5) * 1.8) * 0.0022, L[j - 1][1] + sin(a + (R() - 0.5) * 1.8) * 0.0018]); cizgi(c, L, 0.00028, [172, 48, 44], 0.26); }
    // kırışıklar: renkte ince koyu, yükseklikte oluk + kenar kabarığı
    const yas = cad ? 1 : 0.72, kir = (L, en, g = 1) => { const a = L.map(q => [q[0] + (R() - 0.5) * 0.0010, q[1] + (R() - 0.5) * 0.0008]), kay = d2 => a.map(q => [q[0], q[1] + d2]); cizgi(h, a, en * 3.4, [96, 96, 96], 0.30 * g * yas); cizgi(h, kay(en * 1.5), en * 1.3, [178, 178, 178], 0.26 * g * yas); cizgi(h, kay(-en * 1.5), en * 1.3, [170, 170, 170], 0.22 * g * yas); cizgi(h, a, en, [34, 34, 34], 0.60 * g * yas); cizgi(c, a, en * 1.7, mor, 0.24 * g * yas); cizgi(c, a, en * 0.7, [104, 56, 44], 0.34 * g * yas); };
    for (const [y, w, g] of [[1.7325, 0.040, 0.55], [1.7395, 0.046, 0.9], [1.7470, 0.048, 1], [1.7545, 0.044, 0.8]]) kir([[-w, y - 0.004], [-w * 0.5, y + 0.0012], [0, y - 0.0010], [w * 0.5, y + 0.0014], [w, y - 0.004]], 0.00065, g * 0.9);
    iki(t => {
      const q = L => L.map(([x, y]) => [x * t, y]), gx = G[0], gy = G[1]; kir(q([[0.0062, 1.7065], [0.0070, 1.7140], [0.0060, 1.7225]]), 0.00075, 0.9);
      for (const [x, y, g] of [[0.0665, 0.0100, 0.8], [0.0690, 0.0035, 1], [0.0680, -0.0035, 1], [0.0640, -0.0100, 0.9], [0.0590, -0.0150, 0.6]]) kir(q([[gx + 0.0195 * E, gy + y * 0.22], [gx + 0.026, gy + y * 0.55], [x, gy + y]]), 0.00055, g);
      kir(q([[0.0175, gy - 0.0075 * E], [0.0250, gy - 0.0120 * E], [0.0350, gy - 0.0128 * E], [0.0450, gy - 0.0085 * E]]), 0.00060, 0.95); kir(q([[0.0170, gy - 0.0100 * E], [0.0230, gy - 0.0165 * E], [0.0330, gy - 0.0190 * E], [0.0430, gy - 0.0165 * E]]), 0.00080, 0.85); kir(q([[0.0220, gy - 0.0100 * E], [0.0300, gy - 0.0108 * E], [0.0390, gy - 0.0085 * E]]), 0.00035, 0.6);
      const mw = 0.0262 * (y0.o.dudak.en ?? 1); kir(q([[0.0182, 1.6665], [0.0255, 1.6550], [mw + 0.0062, 1.6425], [mw + 0.0092, 1.6290], [mw + 0.0078, 1.6180]]), 0.00095, 1.0); kir(q([[mw + 0.0024, 1.6310], [mw + 0.0042, 1.6225], [mw + 0.0030, 1.6120]]), 0.00065, 0.85); kir(q([[mw + 0.0165, 1.6560], [mw + 0.0205, 1.6420], [mw + 0.0185, 1.6260]]), 0.00060, 0.55); kir(q([[0.0055, 1.6965], [0.0100, 1.7000], [0.0145, 1.6990]]), 0.00045, 0.6);
      if (cad) for (let i = 0; i < 6; i++) { const x = 0.0035 + i * 0.0036; kir(q([[x, 1.6412 - i * 0.0004], [x * 1.05, 1.6455], [x * 1.08, 1.6490]]), 0.00034, 0.62); }
      kir(q([[0.050, 1.6480], [0.058, 1.6400], [0.060, 1.6300]]), 0.00055, 0.4);
    }); await uyku();
    // dudaklar
    const S = dudak(y0.o.dudak), ruj = cad ? [170, 76, 78] : [168, 88, 74], yol2 = (f1, f2) => { const g = new Path2D(); for (let i = -40; i <= 40; i++) { const x = i / 40 * S.W; g[i === -40 ? 'moveTo' : 'lineTo'](px(x), py(f1(abs(x)))); } for (let i = 40; i >= -40; i--) { const x = i / 40 * S.W; g.lineTo(px(x), py(f2(abs(x)))); } g.closePath(); return g; };
    for (const [bu, a] of [[0.0010, 0.22], [0.0005, 0.30], [0, 0.42]]) { c.fillStyle = rgb(ruj, a); c.fill(yol2(x => S.yu(x) + bu, x => S.yl(x) - bu)); } c.fillStyle = rgb([150, 58, 60], 0.22); c.fill(yol2(S.yu, S.ym)); p.fillStyle = 'rgba(92,92,92,0.75)'; p.fill(yol2(S.yu, S.yl)); for (let i = 0; i < 64; i++) { const x = (R() - 0.5) * 2 * S.W * 0.94, a = abs(x), u = R() < 0.42, y1 = S.ym(a), y2 = u ? S.yu(a) : S.yl(a); cizgi(h, [[x, y1], [x * 1.01, (y1 + y2) / 2], [x * 1.03, y2]], 0.00030, [70, 70, 70], 0.42); cizgi(c, [[x, y1], [x * 1.03, y2]], 0.00026, [128, 44, 48], 0.22); } leke(c, 0, S.yl(0) + 0.0040, 0.0120, 0.0024, [226, 138, 132], 0.34);
    for (const [w, a] of [[0.0016, 0.35], [0.0008, 0.75]]) { c.strokeStyle = rgb([64, 18, 20], a); c.lineWidth = w * s; c.beginPath(); for (let i = -40; i <= 40; i++) { const x = i / 40 * S.W * 1.02; c[i === -40 ? 'moveTo' : 'lineTo'](px(x), py(S.ym(abs(x)))); } c.stroke(); }
    // göz çevresi: kirpik dibi, kapak kenarı, iç köşe
    const sn = gozSinir(y0.o.goz), kap = (t, k, o = 0) => { const L = []; for (let i = 0; i <= 12; i++) { const q = sn(i / 12); L.push([(G[0] + q[0] * E) * t, G[1] + (q[k] + o) * E]); } return L; }; iki(t => { cizgi(c, kap(t, 1, 0.0008), 0.0024, cad ? [92, 52, 54] : [84, 46, 38], 0.60, 0); cizgi(c, kap(t, 1, 0.0002), 0.0012, [28, 16, 14], cad ? 0.95 : 0.8, 0); cizgi(c, kap(t, 2, -0.0006), 0.0020, [186, 92, 86], 0.50, 0); cizgi(c, kap(t, 2, -0.0002), 0.0008, [70, 34, 30], 0.55, 0); leke(c, (G[0] - 0.0142 * E) * t, G[1] - 0.0014, 0.0032, 0.0028, [196, 92, 88], 0.85); cizgi(h, kap(t, 1, 0.0032), 0.0011, [52, 52, 52], 0.55, 0); cizgi(c, kap(t, 1, 0.0032), 0.0012, mor, 0.40, 0); if (cad) leke(c, (G[0] + 0.002) * t, G[1] + 0.0085, 0.017, 0.0055, [112, 78, 118], 0.42); });
    // kaş teli dipleri
    const kr = cad ? [120, 114, 108] : [44, 30, 22]; iki(t => { for (let i = 0; i < (cad ? 150 : 300); i++) { const a = R(), x = 0.008 + a * 0.044, y = (cad ? 1.7135 + 0.0080 * sin(min(1, x / 0.048) * PI * 0.70) : 1.7098 + 0.0125 * sin(min(1, x / 0.050) * PI * 0.62)) - 0.10 * max(0, x - 0.041) + (R() - 0.5) * (cad ? 0.0048 : 0.0078) * (1 - 0.4 * a), e = 0.9 - 1.1 * a + (R() - 0.5) * 0.5, l = 0.0042 + 0.0035 * R(); cizgi(c, [[x * t, y], [(x + cos(e) * l * 0.6) * t, y + sin(e) * l * 0.6], [(x + cos(e - 0.5) * l) * t, y + sin(e - 0.5) * l * 0.9]], 0.00036, kr, 0.62); } });
    // sakal gölgesi (aşçı) ve kısa kıllar
    if (!cad) { iki(t => { leke(c, 0.036 * t, 1.618, 0.034, 0.030, [96, 78, 74], 0.36); leke(c, 0.058 * t, 1.640, 0.018, 0.034, [96, 78, 74], 0.30); }); leke(c, 0, 1.600, 0.034, 0.022, [96, 78, 74], 0.42); leke(c, 0, 1.645, 0.026, 0.007, [96, 78, 74], 0.30); for (let i = 0; i < 5200; i++) { const x = (R() - 0.5) * 0.17, a = abs(x), y = 1.572 + R() * 0.092, siz = a < S.W + 0.004 ? (y > 1.6405 ? y < 1.6530 : y < 1.6215) : y < 1.612 + (a - 0.030) * 1.15; if (!siz) continue; const l = 0.0009 + 0.0010 * R(); cizgi(c, [[x, y], [x + (R() - 0.5) * 0.0008, y - l]], 0.00026, [38, 28, 26], 0.42); } } await uyku();
    if (cad) { const bx = 0.0225, by = 1.6480; leke(c, bx, by, 0.0024, 0.0022, [92, 52, 38], 0.9); leke(c, bx, by, 0.0015, 0.0014, [70, 38, 30], 0.9); leke(h, bx, by, 0.0026, 0.0024, [235, 235, 235], 0.9); }
    // gözenekler, ince doku
    for (let i = 0; i < 9000; i++) { const x = (R() - 0.5) * 0.19, y = YY0 + R() * 0.2, a = abs(x), yog = exp(-((a / 0.022) ** 2) - (((y - 1.668) / 0.030) ** 2)) + 0.8 * exp(-(((a - 0.040) / 0.016) ** 2) - (((y - 1.662) / 0.018) ** 2)) + 0.18; if (R() > yog) continue; const r = (0.00020 + 0.00028 * R()) * s; h.fillStyle = `rgba(70,70,70,${0.20 + 0.25 * R()})`; h.beginPath(); h.arc(px(x), py(y), r, 0, 7); h.fill(); if (R() < 0.35) { c.fillStyle = rgb([120, 66, 50], 0.16); c.beginPath(); c.arc(px(x), py(y), r, 0, 7); c.fill(); } } await uyku();
    leke(p, 0, 1.745, 0.05, 0.022, [96, 96, 96], 0.6); leke(p, 0, 1.675, 0.012, 0.024, [84, 84, 84], 0.75); iki(t => { leke(p, 0.040 * t, 1.672, 0.018, 0.012, [104, 104, 104], 0.5); leke(p, G[0] * t, G[1] - 0.001, 0.018, 0.010, [96, 96, 96], 0.6); }); leke(p, 0, 1.600, 0.018, 0.012, [104, 104, 104], 0.5);
    // yükseklik → normal; pürüz normalin mavisinde
    const H = h.getImageData(0, 0, n, n).data, Q = p.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 4), C = c.getImageData(0, 0, n, n).data, al = (x, y) => H[(min(n - 1, max(0, y)) * n + min(n - 1, max(0, x))) * 4], K = 0.036 * n / 1024 * 1.0; for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = (al(x + 1, y) - al(x - 1, y)) * K, b = (al(x, y + 1) - al(x, y - 1)) * K; o[i] = kis(128 - a * 60, 0, 255); o[i + 1] = kis(128 + b * 60, 0, 255); o[i + 2] = Q[i]; o[i + 3] = 255; } if (y % 256 === 255) await uyku(); }
    const doku = (B, renk) => { const t = new T.DataTexture(B, n, n, T.RGBAFormat, T.UnsignedByteType); t.colorSpace = renk ? T.SRGBColorSpace : T.NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = min(8, Gorsel.ren.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; }; return { r: doku(new Uint8Array(C.buffer.slice(0)), 1), n: doku(o, 0), taban };
  }

  // ================= Gölgelendirici =================
  // Kişinin değerleri kemik dokusunda durur (16×32): 0–243 kemikler, 256+ göz, renk, rüzgâr, halı; 272+ pelerinin düğümleri (10×11)
  const KP = 256, KC = 272, PU = 8, PV = 9, OKU = /* glsl */`
#ifdef ZISK
vec4 zKisi( int i ) { return texelFetch( boneTexture, ivec2( i & 15, i >> 4 ), 0 ); }
#else
uniform vec3 zEsR; vec4 zKisi( int i ) { return i == ${KP + 1} ? vec4( zEsR, 0.35 ) : i == ${KP + 2} ? vec4( 1.0, 0.0, 1.0, 0.0 ) : vec4( 0.0, 0.0, 0.0, 1.0 ); }
#endif`;
  const SEKIL = /* glsl */`
#ifdef ZISK
// halı: önden arkaya yürüyen dalga; ayakların altı çöker, önü kıvrılır, arkası sarkar (insan.js → haliY ile aynı)
float zHali( vec2 p ) {
	vec4 a = zKisi( ${KP + 7} ), f = zKisi( ${KP + 6} ); float u = p.y / 0.75, v = p.x / 0.5, k = 0.22 + 0.78 * u * u;
	float y = a.x * ( 0.026 * sin( p.y * 6.2 + a.y ) * k + 0.012 * sin( p.y * 10.5 + p.x * 3.4 + a.y * 1.63 ) * ( 0.3 + 0.7 * abs( u ) ) + 0.020 * v * v * sin( p.y * 4.3 + a.y * 1.21 + sign( p.x ) * 0.7 ) );
	y += a.z * smoothstep( 0.52, 1.0, u ) * ( 0.085 + 0.02 * v * v ) - a.w * smoothstep( 0.48, 1.0, - u ) * 0.075 - 0.022 * v * v * v * v;
	vec2 l = p - f.xy, r = p - f.zw; return 0.105 + y * ( 1.0 - 0.55 * exp( - dot( l, l ) * 30.0 ) - 0.55 * exp( - dot( r, r ) * 30.0 ) ) - 0.010 * exp( - dot( l, l ) * 70.0 ) - 0.010 * exp( - dot( r, r ) * 70.0 );
}
vec4 zCr( float t ) { float a = t * t, b = a * t; return 0.5 * vec4( - t + 2.0 * a - b, 2.0 - 5.0 * a + 3.0 * b, t + 4.0 * a - 3.0 * b, b - a ); }
vec4 zCt( float t ) { float a = t * t; return 0.5 * vec4( - 1.0 + 4.0 * t - 3.0 * a, - 10.0 * t + 9.0 * a, 1.0 + 8.0 * t - 9.0 * a, 3.0 * a - 2.0 * t ); }
void zSekil( inout vec3 p, inout vec3 n ) {
	float s = zX.y;
	if ( s > 17.5 && s < 18.5 ) {      // pelerin: benzetim düğümlerinden geçen yumuşak yüzey + ince kırmalar
		vec2 q = position.xy; float x = min( q.x, 0.9999 ) * ${PU - 1}.0, y = min( q.y, 0.9999 ) * ${PV - 1}.0; int ix = int( x ), iy = int( y ); vec4 a = zCr( x - float( ix ) ), b = zCr( y - float( iy ) ), c = zCt( x - float( ix ) ), d = zCt( y - float( iy ) ); vec3 P = vec3( 0.0 ), A = P, B = P;
		for ( int j = 0; j < 4; j ++ ) { int o = ${KC} + ( iy + j ) * ${PU + 2} + ix; vec3 k0 = zKisi( o ).xyz, k1 = zKisi( o + 1 ).xyz, k2 = zKisi( o + 2 ).xyz, k3 = zKisi( o + 3 ).xyz, r = k0 * a.x + k1 * a.y + k2 * a.z + k3 * a.w; P += r * b[ j ]; B += r * d[ j ]; A += ( k0 * c.x + k1 * c.y + k2 * c.z + k3 * c.w ) * b[ j ]; }
		vec3 N = normalize( cross( B, A ) + vec3( 0.0, 0.0, - 1e-6 ) ); float g = q.x * 34.6 + 0.7 * sin( q.y * 3.1 + q.x * 5.0 ), gn = ( 0.0045 + 0.0085 * smoothstep( 0.05, 0.6, q.y ) ) * ( 0.65 + 0.35 * sin( q.x * 11.0 + 1.0 ) ); P += N * gn * sin( g ); A += N * gn * cos( g ) * 34.6 / ${PU - 1}.0; N = normalize( cross( B, A ) + vec3( 0.0, 0.0, - 1e-6 ) ); p = P + N * position.z; n = N;
	} else if ( s > 20.5 && s < 21.5 ) {
		float h = zHali( position.xz ), e = 0.012, hx = ( zHali( position.xz + vec2( e, 0.0 ) ) - h ) / e, hz = ( zHali( position.xz + vec2( 0.0, e ) ) - h ) / e; vec3 N = normalize( vec3( - hx, 1.0, - hz ) ); p = vec3( position.x, h, position.z ) + N * position.y; n = normalize( n + vec3( - hx, 0.0, - hz ) * n.y );
	} else if ( zM.y > 0.004 && s != 1.0 && s != 27.0 && s != 22.0 ) {      // rüzgârda çırpınan etek ucu, saç, önlük, püskül
		vec4 w = zKisi( ${KP + 4} ); float t = zKisi( ${KP + 2} ).w, f = zM.y; vec3 k = position; float a = sin( k.x * 21.0 + k.y * 13.0 + k.z * 25.0 - t * 7.5 ) * 0.62 + sin( k.x * 43.0 - k.y * 27.0 + k.z * 31.0 - t * 13.1 ) * 0.38; p += ( normal * a * ( 0.0022 + 0.0125 * w.w ) + w.xyz * ( 0.35 + 0.35 * a ) * 0.022 ) * f;
	}
}
#endif`;
  const ON_V = 'attribute vec4 zR, zM, zX; varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;' + OKU + SEKIL;
  // vB: ayakta duran bağlama gövdesindeki yer (yüz, ceket, elbise desenleri orada tanımlı)
  const GOV_V = /* glsl */`
	vR = vec4( pow( zR.rgb, vec3( 2.2 ) ), zR.a ); vM = zM; vX = zX; vU = uv; vB = position;
	{ vec4 zo = zKisi( ${KP + 2} ); vB = vec3( position.x * zo.x, position.y * zo.x + zo.y, position.z * zo.x ); if ( zX.y > 0.5 && zX.y < 3.5 ) vB = ( vB - vec3( 0.0, 1.590, -0.004 ) ) / zo.z + vec3( 0.0, 1.590, -0.004 ); }
`;
  // üst katman derinlikte biraz öne alınır: alttaki kumaş arasından görünmez
  const KAT_V = /* glsl */`#include <project_vertex>
	{ vec4 zkq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - zX.z * 0.0009 / max( length( mvPosition.xyz ), 0.2 ) ), 1.0 ); gl_Position.z = zkq.z / zkq.w * gl_Position.w; }`;
  const ON_F = /* glsl */`
precision highp sampler2DArray;
varying vec4 vR, vM; varying vec3 vB; varying vec2 vU; flat varying vec4 vX;
uniform sampler2DArray zDokR, zDokN; uniform float zOlc[ ${NKT} ]; uniform vec3 zOrt[ ${NKT} ]; uniform sampler2D zGurultu; uniform vec3 zToz;
#ifdef ZTEN
uniform sampler2D zYuzR, zYuzN; uniform float zErkek;
#else
uniform sampler2D zHaliR;
#endif
#ifdef ZISK
uniform highp sampler2D boneTexture;
#endif
${OKU}
float zCz( float d, float w ) { float a = fwidth( d ) + 1e-5; return ( 1.0 - smoothstep( w - a, w + a, abs( d ) ) ) * min( 1.0, w / a * 1.4 ); }
float zIc( float d ) { float a = fwidth( d ) + 1e-5; return smoothstep( a, - a, d ); }
float zDk( float d, float s ) { float f = fwidth( s ) / 0.0040, k = smoothstep( 0.72, 0.60, abs( fract( s / 0.0040 ) * 2.0 - 1.0 ) ); return zCz( d, 0.00055 ) * mix( k, 0.7, clamp( f * 2.0, 0.0, 1.0 ) ); }
// kalın el dikişi (yama kenarı)
float zDi( float d, float s ) { float f = fwidth( s ) / 0.011, k = smoothstep( 0.62, 0.50, abs( fract( s / 0.011 ) * 2.0 - 1.0 ) ); return zCz( d, 0.0011 ) * mix( k, 0.55, clamp( f * 2.0, 0.0, 1.0 ) ); }
float zKutu( vec2 p, vec2 b ) { vec2 q = abs( p ) - b; return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ); }
float zRas( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec2 zDn( vec2 p, float a ) { float c = cos( a ), s = sin( a ); return vec2( c * p.x + s * p.y, c * p.y - s * p.x ); }
float zO = 1.0;
// yama: p merkeze göre (m), b yarı boy, desen no → rengi değiştirir, kenarını diker
void zYama( vec2 p, float a, vec2 b, int d, vec3 r, float g, inout vec3 c, inout float o ) {
	p = zDn( p, a ); p += 0.0028 * vec2( sin( p.y * 110.0 ), sin( p.x * 90.0 ) ); float u = zKutu( p, b ) - 0.004, k = zIc( u ); if ( u > 0.012 ) return; vec3 q = r; float w = clamp( fwidth( p.x ) * 260.0 + fwidth( p.y ) * 260.0 - 0.3, 0.0, 1.0 );
	if ( d == 1 ) { vec2 e = fract( p / 0.016 ); q *= mix( ( 1.0 - 0.42 * step( 0.5, e.x ) ) * ( 1.0 - 0.42 * step( 0.5, e.y ) ), 0.62, w ); } else if ( d == 2 ) { vec2 e = fract( p / 0.013 + vec2( 0.0, 0.5 * step( 0.5, fract( p.x / 0.026 ) ) ) ) - 0.5; q = mix( q, vec3( 0.62, 0.55, 0.42 ), mix( smoothstep( 0.24, 0.17, length( e ) ), 0.12, w ) * 0.85 ); } else if ( d == 3 ) q *= mix( 0.66 + 0.5 * step( 0.5, fract( ( p.x + p.y ) / 0.009 ) ), 0.9, w );
	c = mix( c, q * ( 0.75 + 0.5 * g ), k ); o *= 1.0 - 0.45 * zCz( u - 0.0010, 0.0016 ); c = mix( c, vec3( 0.52, 0.43, 0.28 ), 0.85 * zDi( u + 0.0050, abs( p.x ) / b.x > abs( p.y ) / b.y ? p.y : p.x ) );
}
`;
  const GOV_F = /* glsl */`
	vec4 zk0 = zKisi( ${KP} ), zk1 = zKisi( ${KP + 1} );
	if ( zk0.w < 0.995 ) { float zg = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ); if ( zg >= zk0.w ) discard; }
	int zD = int( vX.x + 0.5 ), zS = int( vX.y + 0.5 ); float zPz = vX.w / 100.0; vec2 zq = vU / zOlc[ zD ]; if ( zD == 0 ) zq *= 3.0; if ( zD == 1 ) zq *= 2.2; if ( zD == 2 ) zq *= 2.6; if ( zD == 7 ) zq *= 1.7; if ( zD == 8 ) zq *= 1.5; if ( zD == 10 ) zq *= 1.6; if ( zD == 6 ) zq *= 3.0;
	vec4 zA = texture( zDokR, vec3( zq, vX.x ) ), zN = texture( zDokN, vec3( zq, vX.x ) );
	vec3 zc = vR.rgb, zd = zA.rgb / zOrt[ zD ], zpar = vec3( 0.0 ); zd = mix( vec3( dot( zd, vec3( 0.3333 ) ) ), zd, 0.45 ); if ( zD < 2 ) zd = mix( vec3( 1.0 ), zd, 0.45 ); if ( zD == 10 ) zd = mix( vec3( 1.0 ), zd, 0.55 ); float zp = zA.a, zm = 0.0, zNg = zD == 0 ? 0.12 : zD == 1 ? 0.24 : zD == 7 ? 0.8 : zD == 8 ? 0.5 : 1.0, zTuy = zD == 1 || zD == 7 || zD == 8 ? 0.9 : zD == 0 || zD == 10 ? 0.35 : 0.0; vec2 ze = vec2( 0.0 );
	zO = mix( zS == 1 || zS == 27 ? 0.58 : 0.24, 1.0, vR.a ) * mix( 1.0, zN.b, 0.8 ); float zDD = vM.x * 0.04, zyz = abs( vB.x ); vec4 zGr1 = texture2D( zGurultu, vB.xy * 1.6 + vB.z * vec2( 1.3, 0.9 ) ), zGr2 = texture2D( zGurultu, vB.zy * 6.0 + vB.x * vec2( 5.0, 3.0 ) );
	#ifdef ZTEN
	zd = mix( vec3( 1.0 ), zd, 0.55 ); zp = 0.46 + 0.16 * ( zA.a - 0.5 ); zNg = 0.75; zTuy = 0.0;
	if ( zS == 2 ) {
		// ---------- göz ----------
		vec4 zk3 = zKisi( ${KP + 3} ), zk5 = zKisi( ${KP + 5} ); vec3 zg = normalize( vec3( zyz, vB.yz ) - zk5.xyz ); float zgr = length( zg.xy - vec2( zk0.y * sign( vB.x ), zk0.z ) - vec2( -0.012, -0.012 ) ) * 0.91;
		vec3 zak = mix( vec3( 0.74, 0.70, 0.66 ), vec3( 0.62, 0.34, 0.28 ), smoothstep( 0.42, 0.95, abs( zg.x ) ) * 0.60 + zk3.w * 0.10 ); { float zdm = texture2D( zGurultu, vec2( zg.x * 0.9, zg.y * 2.6 ) ).b; zak = mix( zak, vec3( 0.58, 0.18, 0.14 ), smoothstep( 0.60, 0.75, zdm ) * smoothstep( 0.42, 0.8, abs( zg.x ) ) * 0.35 ); }
		float zaci = atan( zg.y - zk0.z, zg.x - zk0.y * sign( vB.x ) ), zcz = texture2D( zGurultu, vec2( zaci * 1.9, zgr * 0.35 ) ).b, zcz2 = texture2D( zGurultu, vec2( zaci * 4.1, zgr * 0.22 + 0.4 ) ).b;
		vec3 zir = zk3.rgb * ( 0.42 + 1.5 * zcz * zcz2 * 1.6 ) * ( 0.70 + 0.85 * smoothstep( 0.20, 0.42, zgr ) ); zir = mix( zir, zir * vec3( 1.5, 1.05, 0.5 ), smoothstep( 0.30, 0.19, zgr ) * 0.7 ); zir = mix( zir, zir * 0.16, smoothstep( 0.375, 0.465, zgr ) ); zir = mix( vec3( 0.003 ), zir, smoothstep( 0.165, 0.190, zgr ) );
		vec3 zgz = mix( zir, zak, smoothstep( 0.445, 0.495, zgr ) ); float zyl = step( 0.6, zk3.w ), zust2 = mix( mix( 0.62, 0.43, zyl ), -0.62, zk0.x ) - 0.24 * zg.x * zg.x, zalt2 = mix( -0.62, -0.47, zyl ) + 0.16 * zg.x * zg.x;
		zgz *= 1.0 - 0.62 * smoothstep( zust2 - 0.50, zust2, zg.y ); float zkp = max( smoothstep( zust2 - 0.015, zust2 + 0.015, zg.y ), smoothstep( zalt2 + 0.015, zalt2 - 0.015, zg.y ) ), zkr = smoothstep( 0.11, 0.0, abs( zg.y - zust2 - 0.02 ) );
		zc = mix( zgz, vec3( 0.40, 0.215, 0.155 ) * ( 1.0 - 0.90 * zkr ), zkp ); zp = mix( 0.045, 0.60, zkp ); zd = vec3( 1.0 ); zNg = 0.0; zO = mix( 0.72, 1.0, vR.a );
	} else {
		float zyx = 0.0; vec2 zyu = vec2( ( vU.x + 0.1 ) * 5.0, ( ${YY0 + YX} - vU.y ) * 5.0 );
		if ( zS == 1 ) zyx = smoothstep( 0.0745, 0.0600, zyz ) * smoothstep( 1.578, 1.592, vB.y ) * smoothstep( 1.766, 1.755, vB.y ) * smoothstep( 0.0, 0.028, vB.z );
		// gövde teni: dalgalı renk, kızarık kulak ve eklem, damar
		zc *= mix( vec3( 1.0 ), vec3( 0.90, 0.78, 0.74 ), smoothstep( 0.35, 0.72, zGr1.g ) * 0.55 ); zc = mix( zc, zc * vec3( 1.06, 0.74, 0.68 ), 0.32 * smoothstep( 0.52, 0.8, zGr2.r ) ); if ( zS == 1 ) { float zkl = smoothstep( 0.070, 0.082, zyz ) * smoothstep( 1.63, 1.66, vB.y ) * smoothstep( 1.74, 1.71, vB.y ) * smoothstep( 0.02, 0.0, vB.z ); zc = mix( zc, zc * vec3( 1.10, 0.62, 0.56 ), zkl * 0.75 ); zc *= mix( vec3( 1.0 ), vec3( 0.86, 0.80, 0.80 ), smoothstep( 1.585, 1.55, vB.y ) * 0.6 ); }
		if ( zyx > 0.0 ) { vec4 zyr = texture2D( zYuzR, zyu ), zyn = texture2D( zYuzN, zyu ); zc = mix( zc, zyr.rgb, zyx ); zp = mix( zp, zyn.b * 0.98, zyx ); vec2 zeg = ( zyn.xy * 2.0 - 1.0 ) * zyx; zeg *= -1.0; ze = zeg * 1.15; zNg *= 1.0 - 0.45 * zyx; }
		if ( zS == 27 ) {
			float zey = vM.x; zc = mix( zc, zc * vec3( 1.05, 0.70, 0.64 ), smoothstep( 0.60, 0.80, zey ) * 0.35 );
			if ( zErkek > 0.5 ) { float zkl = texture2D( zGurultu, vec2( vU.x * 30.0 + vU.y * 5.0, vU.y * 7.0 ) ).b; zc *= 1.0 - 0.55 * smoothstep( 0.62, 0.78, zkl ) * smoothstep( 0.45, 0.10, zey ); }
			else {      // cadının parmaksız eldiveni: örgü, lastikli kenar
				float zel = min( ( 0.870 - zey ) * 0.16, ( 0.58 - vM.y ) * 0.08 ), zek = zIc( - zel ); if ( zek > 0.0 ) { vec2 zou = vU / vec2( 0.0052, 0.0044 ); float zor = abs( fract( zou.x ) - 0.5 ) * 2.0, zoy = fract( zou.y + zor * 0.5 ), zow = clamp( ( fwidth( zou.x ) + fwidth( zou.y ) ) * 1.1 - 0.2, 0.0, 1.0 ), zog = mix( smoothstep( 0.0, 0.35, zoy ) * smoothstep( 1.0, 0.65, zoy ) * ( 0.55 + 0.45 * sin( zor * 3.14 ) ), 0.62, zow ); zc = mix( zc, vec3( 0.062, 0.040, 0.075 ) * ( 0.45 + 0.95 * zog ) * ( 0.8 + 0.5 * zGr2.g ), zek ); zp = mix( zp, 0.92, zek ); zO *= 1.0 - 0.35 * zek * ( 1.0 - zog ); zTuy = zek; } zO *= 1.0 - 0.45 * zCz( zel + 0.0008, 0.0012 );
			}
		}
	}
	#else
	if ( zS == 3 || zS == 26 ) {
		// ---------- saç, bıyık, kaş ----------
		float zka = zS == 26 ? texture2D( zGurultu, vec2( vU.x * 34.0, vU.y * 0.9 ) ).b * 0.6 + texture2D( zGurultu, vec2( vU.x * 83.0 + 0.3, vU.y * 2.1 ) ).g * 0.4 - 0.545 + 0.05 * vM.x : vM.x * 1.55 - ( 1.0 - zN.a ) * 0.85; if ( zka < 0.0 ) discard;
		zd = pow( zd, vec3( 0.80 ) ); zp = mix( 0.36, 0.58, 1.0 - zN.a ) + 0.06; zNg = 1.05; zO *= mix( 0.50, 1.0, zN.a ); float zkt = zRas( vec2( floor( vU.x * 700.0 ), floor( vU.x * 91.0 ) ) ), zkm = texture2D( zGurultu, vec2( vU.x * 9.0, vU.y * 0.55 ) ).g; zc *= 0.70 + 0.42 * zkt + 0.30 * ( zkm - 0.5 ); zc = mix( zc, zc * vec3( 0.42, 0.38, 0.36 ), smoothstep( 0.56, 0.72, zkm ) * 0.55 * step( 0.12, vR.r ) );
	} else if ( zS == 4 ) { zm = 1.0; zp = clamp( zA.a * zPz * 0.62, 0.12, 0.9 ); zd = mix( vec3( 1.0 ), zd, 0.55 ); zPz = 1.0; zc *= mix( 1.0, 0.50, smoothstep( 0.52, 0.75, zGr2.g ) * 0.6 ); }
	else if ( zS == 5 ) {
		// ---------- aşçı ceketi: çift sıra düğme, kapak kenarı, un ve sos ----------
		float zkol = step( 0.215, zyz ) * step( 0.86, vB.y ), zon = step( 0.02, vB.z ) * ( 1.0 - zkol ); zc *= 0.90 + 0.12 * zGr1.g; float zfx = vB.x + 0.094 - 0.018 * smoothstep( 1.30, 1.46, vB.y ); zO *= 1.0 - 0.62 * zon * zCz( zfx, 0.0015 ); zc *= 1.0 - 0.30 * zon * zDk( zfx - 0.0060, vB.y ); zc *= 1.0 - 0.22 * zDk( zDD - 0.0110, vU.x + vU.y ); zO *= 1.0 - 0.22 * zCz( zDD - 0.0135, 0.0012 );
		float zlk = smoothstep( 0.60, 0.76, zGr2.g * 0.65 + zGr1.r * 0.45 ); zc = mix( zc, zc * vec3( 0.86, 0.74, 0.55 ), zlk * 0.55 * smoothstep( 1.42, 1.12, vB.y ) ); vec2 zsp = vec2( vB.x - 0.052, vB.y - 1.205 ); float zsl = smoothstep( 0.0135, 0.0095, length( zsp * vec2( 1.0, 0.72 ) ) + ( zGr2.r - 0.5 ) * 0.012 ) + smoothstep( 0.0046, 0.0030, length( zsp - vec2( 0.018, -0.021 ) ) ) + smoothstep( 0.0036, 0.0022, length( zsp - vec2( -0.012, -0.030 ) ) ); zc = mix( zc, vec3( 0.40, 0.095, 0.030 ), clamp( zsl, 0.0, 1.0 ) * 0.62 * zon );
	} else if ( zS == 6 ) {      // kazayağı pantolon: gerçek dokuma sırası (4 koyu 4 açık çözgü ve atkı, 2/2 dimi)
		vec2 zt = vU / 0.0024, zi = floor( zt ); float zw = clamp( ( fwidth( zt.x ) + fwidth( zt.y ) ) * 0.75 - 0.15, 0.0, 1.0 ), zcg = step( 4.0, mod( zi.x, 8.0 ) ), zat = step( 4.0, mod( zi.y, 8.0 ) ), zus = step( 2.0, mod( zi.x + zi.y, 4.0 ) ), zsk = mix( mix( mix( zcg, zat, zus ), 0.5 * ( zcg + zat ), zw ), 0.5, clamp( ( fwidth( zt.x ) + fwidth( zt.y ) ) * 0.14 - 0.25, 0.0, 1.0 ) ); zc *= mix( vec3( 0.050, 0.052, 0.060 ), vec3( 0.92 ), zsk ); zc *= 0.82 + 0.34 * zGr1.g; zO *= 1.0 - 0.30 * zCz( zyz - 0.128, 0.0012 ) * step( vB.y, 0.80 );
	} else if ( zS == 7 ) {      // önlük: etek ucunda oyuncu renginde iki şerit
		zc *= 0.90 + 0.12 * zGr1.g; float zs1 = zCz( vU.y - 0.600, 0.0170 ), zs2 = zCz( vU.y - 0.632, 0.0045 ); zc = mix( zc, zk1.rgb * 0.92, clamp( zs1 + zs2, 0.0, 1.0 ) * 0.94 ); zc *= 1.0 - 0.26 * zDk( zDD - 0.0085, vU.x + vU.y ); zO *= 1.0 - 0.25 * zCz( zDD - 0.0110, 0.0012 );
		float zlk = smoothstep( 0.56, 0.74, zGr2.g * 0.6 + zGr1.b * 0.5 ); zc = mix( zc, zc * vec3( 0.88, 0.74, 0.52 ), zlk * 0.60 ); vec2 zel = vec2( vU.x - 0.60, vU.y - 0.22 ); float zis = smoothstep( 0.055, 0.020, length( zel * vec2( 1.0, 0.62 ) ) + ( zGr2.r - 0.5 ) * 0.05 ); zc = mix( zc, zc * vec3( 0.70, 0.50, 0.32 ), zis * 0.55 );
		vec2 zcp = vec2( abs( vU.x - 0.46 ) - 0.0, vU.y - 0.30 ); float zck = zKutu( zcp, vec2( 0.105, 0.075 ) ); zc *= 1.0 - 0.30 * zDk( zck + 0.0030, vU.x + vU.y ); zO *= 1.0 - 0.30 * zCz( zck, 0.0014 );
	} else if ( zS == 8 ) { zc *= zk1.rgb * 1.32; zc *= 0.82 + 0.32 * zGr2.g; zc *= 1.0 - 0.28 * zDk( zDD - 0.0055, vU.x + vU.y ); zO *= 1.0 - 0.18 * smoothstep( 0.004, 0.0, zDD ); }
	else if ( zS == 9 ) { zc *= 0.88 + 0.16 * zGr2.g; float zs = zCz( vU.y - 0.300, 0.0075 ) + zCz( vU.y - 0.318, 0.0025 ) + zCz( vU.y - 0.282, 0.0025 ); zc = mix( zc, vec3( 0.035, 0.085, 0.190 ), clamp( zs, 0.0, 1.0 ) * 0.86 ); zNg = 0.45; }
	else if ( zS == 10 ) {      // çizgili örgü çorap
		float zs = vU.y / 0.052, zw = fwidth( zs ) + 0.015, zk = smoothstep( - zw, zw, abs( fract( zs ) - 0.5 ) - 0.25 ); zc = mix( zc * 0.92, vec3( 0.046, 0.022, 0.062 ), zk ); vec2 zou = vU / vec2( 0.0048, 0.0042 ); float zor = abs( fract( zou.x ) - 0.5 ) * 2.0, zoy = fract( zou.y + zor * 0.5 ), zow = clamp( ( fwidth( zou.x ) + fwidth( zou.y ) ) * 1.1 - 0.2, 0.0, 1.0 ), zog = mix( smoothstep( 0.0, 0.35, zoy ) * smoothstep( 1.0, 0.65, zoy ) * ( 0.55 + 0.45 * sin( zor * 3.14 ) ), 0.66, zow ); zc *= 0.55 + 0.72 * zog; zO *= mix( 0.78, 1.0, zog ); zd = vec3( 1.0 ); zNg = 0.15; zc *= 0.80 + 0.36 * zGr2.g;
	} else if ( zS == 11 || zS == 12 ) {      // tığ işi şal ve püskülleri
		if ( zS == 12 ) { float zt = vU.x / 0.0105, zf = abs( fract( zt ) - 0.5 ) * 2.0, zuz = 0.034 + 0.016 * zRas( vec2( floor( zt ), 3.0 ) ); if ( vU.y > 0.0045 && ( zf > mix( 0.52, 0.80, smoothstep( 0.010, 0.040, vU.y ) ) - 0.30 * texture2D( zGurultu, vec2( vU.x * 60.0, vU.y * 5.0 ) ).b || vU.y > zuz ) ) discard; zc *= zk1.rgb * 1.25 * ( 0.62 + 0.55 * ( 1.0 - zf ) ); zO *= mix( 1.0, 0.75, zf ); }
		else {
			vec2 zou = vU / vec2( 0.0150, 0.0135 ); zou.x += 0.5 * step( 0.5, fract( zou.y * 0.5 ) ); vec2 zof = fract( zou ) - 0.5; float zow = clamp( ( fwidth( zou.x ) + fwidth( zou.y ) ) * 1.1 - 0.2, 0.0, 1.0 ), zyp = mix( smoothstep( 0.05, 0.42, length( zof * vec2( 1.0, 1.15 ) ) ) * smoothstep( 0.62, 0.46, length( zof ) ), 0.55, zow ); float zbn = fract( vU.y / 0.090 ), zbk = smoothstep( 0.02, 0.0, abs( zbn - 0.5 ) - 0.20 ); vec3 zr1 = zk1.rgb * 1.18, zr2 = mix( zk1.rgb * 0.42, vec3( 0.055, 0.040, 0.050 ), 0.45 ); zc *= mix( zr2, zr1, zbk ); zc = mix( zc, vec3( 0.50, 0.42, 0.30 ) * vR.rgb, smoothstep( 0.012, 0.0, abs( zbn - 0.5 ) - 0.012 ) * 0.85 ); zc *= 0.50 + 0.85 * zyp; zO *= mix( 0.62, 1.0, zyp ); zc *= 0.80 + 0.36 * zGr2.g;
			ze = zof * ( 1.0 - zow ) * 1.1; zYama( vU - vec2( 0.355, 0.255 ), 0.25, vec2( 0.034, 0.030 ), 1, vec3( 0.20, 0.050, 0.035 ), zGr2.r, zc, zO ); zYama( vU - vec2( 1.120, 0.235 ), -0.35, vec2( 0.032, 0.036 ), 2, vec3( 0.035, 0.050, 0.110 ), zGr2.g, zc, zO ); zYama( vU - vec2( 0.700, 0.300 ), 0.12, vec2( 0.040, 0.034 ), 3, vec3( 0.17, 0.12, 0.060 ), zGr2.r, zc, zO );
		}
	} else if ( zS == 13 ) {      // elbise: önü bağcıklı korsaj, dirsekte yama
		float zkol = step( 0.200, zyz ) * step( 0.86, vB.y ), zon = step( 0.02, vB.z ) * ( 1.0 - zkol ); zc *= 0.74 + 0.52 * zGr1.g; float zbg = zon * smoothstep( 1.385, 1.375, vB.y ) * step( 1.04, vB.y ); vec2 zl = vec2( zyz, vB.y ); float zpl = zIc( zyz - 0.021 ); zc = mix( zc, vec3( 0.30, 0.25, 0.185 ) * ( 0.75 + 0.3 * zGr2.g ), zbg * zpl ); zO *= 1.0 - 0.55 * zbg * zCz( zyz - 0.0215, 0.0016 );
		float zlf = fract( vB.y / 0.026 ), zcp = min( abs( zyz / 0.021 - zlf ), abs( zyz / 0.021 - ( 1.0 - zlf ) ) ); zc = mix( zc, vec3( 0.045, 0.028, 0.020 ), zbg * zpl * smoothstep( 0.13, 0.08, zcp ) ); zc = mix( zc, vec3( 0.52, 0.38, 0.14 ), zbg * smoothstep( 0.0030, 0.0022, length( vec2( zyz - 0.0265, ( abs( zlf - 0.5 ) - 0.5 ) * 0.026 ) ) ) * 0.9 );
		zO *= 1.0 - 0.32 * zon * zCz( zyz - 0.074 - 0.10 * ( vB.y - 1.10 ), 0.0013 ); zc *= 1.0 - 0.28 * zDk( zDD - 0.0070, vU.x + vU.y ); zc = mix( zc, zc * 1.7 + 0.010, smoothstep( 0.0035, 0.0, zDD ) * 0.6 );
	} else if ( zS == 24 ) {      // etek: yamalı kalın yün, ucunda ay-yıldız işlemeli şerit, çamur
		zc *= 0.72 + 0.55 * zGr1.g; float zu = vU.x, zv = vU.y; zYama( vec2( zu - 0.34, zv - 0.33 ), 0.18, vec2( 0.050, 0.044 ), 1, vec3( 0.115, 0.060, 0.030 ), zGr2.r, zc, zO ); zYama( vec2( zu - 0.92, zv - 0.24 ), -0.22, vec2( 0.040, 0.050 ), 3, vec3( 0.030, 0.062, 0.052 ), zGr2.g, zc, zO ); zYama( vec2( zu - 1.52, zv - 0.36 ), 0.30, vec2( 0.055, 0.042 ), 2, vec3( 0.090, 0.022, 0.026 ), zGr2.r, zc, zO ); zYama( vec2( zu - 2.08, zv - 0.27 ), -0.10, vec2( 0.044, 0.046 ), 1, vec3( 0.050, 0.050, 0.095 ), zGr2.g, zc, zO );
		float zsr = zIc( abs( zv - 0.565 ) - 0.0225 ); zc = mix( zc, vec3( 0.020, 0.013, 0.030 ), zsr * 0.92 ); vec2 zy = vec2( fract( zu / 0.060 ) - 0.5, ( zv - 0.565 ) / 0.060 ); float zcf = mod( floor( zu / 0.060 ), 2.0 ), zay = max( length( zy ) - 0.215, 0.185 - length( zy - vec2( 0.085, 0.03 ) ) ), zya = atan( zy.y, zy.x ), zyl = length( zy ) - 0.105 - 0.075 * cos( zya * 5.0 + 1.57 ), zis = zIc( zcf < 0.5 ? zay : zyl ), zsw = clamp( fwidth( zu ) * 220.0, 0.0, 1.0 ); zis = max( mix( zis, 0.16, zsw ) * zsr, zCz( abs( zv - 0.565 ) - 0.0205, 0.0014 ) ); zc = mix( zc, vec3( 0.52, 0.34, 0.095 ) * ( 0.65 + 0.5 * zN.a ), zis * 0.90 ); zp = mix( zp, 0.42, zis );
		zc = mix( zc, zToz * 0.42, smoothstep( 0.54, 0.63, zv + ( zGr2.g - 0.5 ) * 0.10 ) * 0.42 ); zO *= 1.0 - 0.25 * zCz( abs( fract( zu / 0.40 ) - 0.5 ) * 0.40, 0.0013 );
	} else if ( zS == 14 ) {      // keçe şapka: aşınmış kıvrımlar, güve yeniği, dikişli yama
		zc *= 0.72 + 0.60 * zGr1.g; zc = mix( zc, zc * 1.75 + 0.012, smoothstep( 0.62, 0.95, vR.a ) * smoothstep( 0.42, 0.70, zGr2.g ) * 0.55 ); zc = mix( zc, zc * 1.5 + 0.010, smoothstep( 0.0060, 0.0, zDD ) * 0.7 ); zc = mix( zc, vec3( 0.32, 0.26, 0.18 ), 0.8 * zDi( zDD - 0.0105, vU.x ) ); if ( zDD < 0.012 && texture2D( zGurultu, vU * vec2( 6.5, 9.0 ) ).b * 0.024 > 0.0172 + zDD ) discard; if ( vU.y > 0.12 && vX.z > 6.5 && vB.y > 1.80 ) zYama( vU - vec2( 0.335, 0.265 ), 0.35, vec2( 0.030, 0.026 ), 1, vec3( 0.16, 0.085, 0.040 ), zGr2.r, zc, zO );
	} else if ( zS == 15 ) { float zy2 = smoothstep( 0.35, 0.75, zGr2.g ), zkn = smoothstep( 0.0030, 0.0, zDD ); zc *= 0.80 + 0.45 * zy2; zc = mix( zc, zc * 1.7 + 0.012, zN.a * 0.45 ); zc *= 1.0 - 0.45 * zkn; zc = mix( zc, vec3( 0.42, 0.30, 0.17 ), zDk( zDD - 0.0070, vU.x + vU.y ) * 0.70 ); zp = zA.a * mix( 0.86, 1.10, zy2 ); }
	else if ( zS == 16 ) { float zk = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); zc *= 0.55 + 0.6 * zk; zpar = vec3( 0.05, 0.55, 0.16 ) * ( 0.22 + 0.25 * zGr2.g ) * ( 1.0 - 0.6 * zk ); zp = 0.07; zd = vec3( 1.0 ); zNg = 0.0; }
	else if ( zS == 17 ) {      // karga tüyü
		float zs = vU.x * 2.0 - 1.0, zb = vU.y * 34.0 + abs( zs ) * 9.0, zkn = smoothstep( 0.0, 0.12, vU.y ) * sqrt( max( 0.0, 1.0 - pow( vU.y, 3.0 ) ) ); if ( abs( zs ) > zkn * ( 0.86 + 0.14 * step( 0.18, fract( zb * 0.23 + 0.3 * zRas( vec2( floor( zb * 0.23 ), 1.0 ) ) ) ) ) ) discard; float zm2 = zCz( zs, 0.045 ); zc = vec3( 0.010, 0.012, 0.018 ) * ( 0.7 + 0.6 * sin( zb * 6.28 ) * ( 1.0 - clamp( fwidth( zb ), 0.0, 1.0 ) ) ) + vec3( 0.004, 0.018, 0.026 ) * smoothstep( 0.2, 0.9, zGr2.g ); zc = mix( zc, vec3( 0.16, 0.13, 0.10 ), zm2 ); zp = 0.34; zd = vec3( 1.0 ); zNg = 0.3;
	} else if ( zS == 18 ) {      // pelerin: dışı koyu yün, astarı oyuncu renginde ipek
		if ( gl_FrontFacing ) { zc *= 0.70 + 0.62 * texture2D( zGurultu, vU * vec2( 1.1, 0.9 ) ).g; float zkn = min( min( vU.x, 1.30 - vU.x ), 1.02 - vU.y ); zc = mix( zc, vec3( 0.24, 0.17, 0.055 ), 0.75 * zCz( zkn - 0.018, 0.0040 ) ); zc = mix( zc, vec3( 0.24, 0.17, 0.055 ), 0.75 * zCz( zkn - 0.029, 0.0013 ) ); zc = mix( zc, zToz * 0.36, smoothstep( 0.10, 0.0, 1.02 - vU.y + ( zGr2.g - 0.5 ) * 0.08 ) * 0.40 ); }
		else { zTuy = 0.0; zN = vec4( 0.5, 0.5, 1.0, 1.0 ); zd = vec3( 1.0 ); vec2 zy = fract( vU / vec2( 0.090, 0.104 ) + vec2( 0.5 * step( 0.5, fract( vU.y / 0.208 ) ), 0.0 ) ) - 0.5; zy.x *= 0.865; float zay = max( length( zy ) - 0.25, 0.215 - length( zy - vec2( 0.095, 0.02 ) ) ), zya = atan( zy.y - 0.0, zy.x - 0.12 ), zyl = length( zy - vec2( 0.12, 0.0 ) ) - 0.052 - 0.028 * cos( zya * 5.0 ), zds = max( zIc( zay ), zIc( zyl ) ); zc = zk1.rgb * ( 0.80 + 0.34 * zds ) * ( 0.86 + 0.24 * zGr1.g ); zp = mix( 0.50, 0.33, zds ); zO *= 0.86; }
	} else if ( zS == 19 ) {      // süpürgenin çalıları
		float zs = vU.x, ztn = 1.0; if ( vM.z > 0.75 ) { if ( abs( zs ) > 1.0 - 0.6 * smoothstep( 0.6, 1.0, vM.x ) ) discard; } else { float zka = step( 0.25, vM.z ), zt = vU.x * mix( 3.4, 4.6, zka ) + 0.16 * sin( vU.y * 21.0 + 1.7 * floor( vU.x * 4.0 ) ), zi = floor( zt ), zf = abs( fract( zt ) - 0.5 ) * 2.0, zr = zRas( vec2( zi + 31.0, floor( vR.r * 900.0 ) ) ); if ( zka > 0.5 && ( zf > 0.84 - 0.45 * smoothstep( 0.35, 1.0, vM.x ) - 0.12 * zr || vM.x > 0.66 + 0.34 * zr ) ) discard; zs = ( fract( zt ) - 0.5 ) * 1.7; ztn = ( 0.50 + 0.85 * zr ) * ( 1.0 - 0.55 * smoothstep( 0.55, 1.0, zf ) ); } ze = vec2( 0.0 ); normal = normalize( normal + normalize( dFdx( - vViewPosition ) * dFdx( zs ) + dFdy( - vViewPosition ) * dFdy( zs ) + 1e-7 ) * zs * 0.9 * faceDirection ); zc *= 0.60 + 0.75 * texture2D( zGurultu, vec2( vU.x * 0.05 + vR.g * 9.0, vU.y * 2.6 ) ).b; zc *= ztn * mix( 0.45, 1.0, vR.a ); zd = vec3( 1.0 ); zNg = 0.0; zp = 0.78;
	} else if ( zS == 20 ) {      // budaklı dal: kabuğu yer yer soyulmuş, tutulan yeri parlamış
		float zkb = smoothstep( 0.46, 0.58, texture2D( zGurultu, vec2( vU.x * 2.2, vU.y * 0.75 ) ).g + 0.10 * ( texture2D( zGurultu, vec2( vU.x * 9.0, vU.y * 4.0 ) ).r - 0.5 ) ), zcz = texture2D( zGurultu, vec2( vU.x * 7.0, vU.y * 0.9 ) ).b; vec3 zod = vec3( 0.245, 0.142, 0.070 ) * ( 0.55 + 0.85 * zcz ); zc = mix( zod, vec3( 0.066, 0.045, 0.031 ) * ( 0.5 + 1.1 * zGr2.g ), zkb ); float ztt = smoothstep( 0.30, 0.0, abs( vM.z - 0.5 ) ); zp = mix( mix( 0.52, 0.30, ztt ), 0.90, zkb ); zO *= mix( 1.0, 0.72, zCz( zkb - 0.5, 0.30 ) ); zd = mix( vec3( 1.0 ), zd, 0.35 ); zNg = 0.6 + 0.5 * zkb;
	} else if ( zS == 21 ) {      // uçan halı: düğümlü dokuma, sırmalı kenar
		vec4 zh = texture2D( zHaliR, vU ); vec3 zhr = zh.rgb; zhr = mix( zhr, zk1.rgb * ( 0.35 + 1.05 * dot( zh.rgb, vec3( 0.3333 ) ) * 2.0 ), zh.a < 0.75 ? smoothstep( 0.70, 0.45, zh.a ) : 0.0 ); if ( vM.z > 0.5 ) { float zt = vU.x * 118.0, zf = abs( fract( zt ) - 0.5 ) * 2.0; float zuz = vM.x; if ( zf > mix( 0.86, 0.60, zuz ) - 0.30 * zRas( vec2( floor( zt ), 5.0 ) ) * zuz ) discard; zhr = vec3( 0.52, 0.43, 0.28 ) * ( 0.55 + 0.6 * ( 1.0 - zf ) ) * ( 0.8 + 0.4 * zRas( vec2( floor( zt ), 2.0 ) ) ); }
		vec2 zdg = vU * vec2( 230.0, 345.0 ); float zdw = clamp( ( fwidth( zdg.x ) + fwidth( zdg.y ) ) * 0.8 - 0.2, 0.0, 1.0 ), zdy = mix( 0.55 + 0.45 * sin( zdg.x * 6.283 ) * sin( zdg.y * 6.283 ), 0.62, zdw ); zc = zhr * ( 0.62 + 0.52 * zdy ) * ( 0.80 + 0.36 * texture2D( zGurultu, vU * vec2( 1.3, 1.9 ) ).g ); zd = vec3( 1.0 ); float zsm = smoothstep( 0.80, 0.95, zh.a ) * ( 1.0 - step( 0.5, vM.z ) ); zm = zsm * 0.55; zp = mix( 0.93, 0.40, zsm ); if ( ! gl_FrontFacing ) { zc = mix( vec3( dot( zc, vec3( 0.333 ) ) ), zc, 0.55 ) * 0.62; zm = 0.0; zp = 0.95; } zNg = 0.0; zTuy = 0.8; zpar = zk1.rgb * zsm * 0.10 * zk1.w;
	} else if ( zS == 22 ) {      // dövme bakır kepçe; haznesinde büyü
		vec2 zh = vU / 0.0085; vec2 zhi = floor( zh ), zhf = fract( zh ) - 0.5; vec2 zhk = ( vec2( zRas( zhi ), zRas( zhi + 7.3 ) ) - 0.5 ) * 0.4; float zhw = clamp( ( fwidth( zh.x ) + fwidth( zh.y ) ) - 0.2, 0.0, 1.0 ); ze = ( zhf - zhk ) * 0.55 * ( 1.0 - zhw ) * ( 1.0 - vM.x * 0.7 ); zm = 1.0; zc *= 0.82 + 0.35 * zGr2.g; zc = mix( zc, vec3( 0.075, 0.115, 0.095 ), smoothstep( 0.62, 0.80, zGr2.r ) * 0.35 ); zp = 0.24 + 0.16 * zGr2.g; zd = vec3( 1.0 ); zNg = 0.0; float zpr = vM.z; vec3 zbr = mix( vec3( 1.0, 0.46, 0.12 ), zk1.rgb, 0.45 ); zpar = zbr * zpr * ( 0.35 + 2.6 * zk1.w ) * ( 0.65 + 0.7 * texture2D( zGurultu, vB.xz * 3.0 + zKisi( ${KP + 2} ).w * vec2( 0.21, 0.13 ) ).g );
	} else if ( zS == 23 ) { zc *= 0.90 + 0.12 * zGr1.g; zc *= 1.0 - 0.20 * zDk( zDD - 0.0070, vU.x + vU.y ); zO *= 0.92; }
	else { zc *= 0.84 + 0.30 * zGr2.g; zc *= 1.0 - 0.22 * zDk( zDD - 0.0060, vU.x + vU.y ); }
	#endif
	// kumaşın tüyü: sıyırma açısında yumuşak parlaklık
	if ( zTuy > 0.0 ) { float zk = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ); zc *= 1.0 + zk * zk * zk * 0.85 * zTuy; }
	{ float zl = dot( zc, vec3( 0.2126, 0.7152, 0.0722 ) ); zc = mix( vec3( zl ), zc, zS == 13 || zS == 14 || zS == 24 || ( zS == 18 && gl_FrontFacing ) ? 0.60 : 0.90 ); }
	zc *= zd; if ( zNg > 0.0 || ze != vec2( 0.0 ) ) { vec3 za1 = dFdx( - vViewPosition ), za2 = dFdy( - vViewPosition ); vec2 zu1 = dFdx( vU ), zu2 = dFdy( vU ); vec3 zq1 = cross( za2, normal ), zq0 = cross( normal, za1 ), zTn = zq1 * zu1.x + zq0 * zu2.x, zBn = zq1 * zu1.y + zq0 * zu2.y; float zdt = max( dot( zTn, zTn ), dot( zBn, zBn ) ); if ( zdt > 0.0 ) { float zsk = inversesqrt( zdt ); vec2 zm2 = ( zN.xy * 2.0 - 1.0 ) * zNg * faceDirection; normal = normalize( normal + zTn * zsk * zm2.x + zBn * zsk * zm2.y ); if ( ze != vec2( 0.0 ) ) normal = normalize( normal - normalize( zTn * zsk + 1e-4 ) * ze.x * 0.7 - normalize( zBn * zsk + 1e-4 ) * ze.y * 0.7 ); } }
	{ float zr = zk1.w; }
	diffuseColor.rgb = max( zc, vec3( 0.0012 ) ); roughnessFactor = clamp( zp * zPz, 0.045, 1.0 ); metalnessFactor = zm; totalEmissiveRadiance += zpar;
`;
  const AO_F = /* glsl */`#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= zO; reflectedLight.indirectSpecular *= zO * zO; reflectedLight.directDiffuse *= mix( 1.0, zO, 0.40 ); reflectedLight.directSpecular *= mix( 1.0, zO, 0.7 );`;
  const maller = {}, yuzU = {};
  // ad: 'giysi' (iskeletli) | 'ten-cadi', 'ten-asci' (iskeletli, yakında) | 'esya-RRGGBB' (iskeletsiz: yere düşen şapka, süpürge, kepçe)
  function mal(ad) {
    if (maller[ad]) return maller[ad]; const ten = ad.startsWith('ten'), es = ad.startsWith('esya'), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: ten ? T.FrontSide : T.DoubleSide }); m.name = 'insan-' + ad; m.defines = { ...m.defines }; if (!es) m.defines.ZISK = 1; if (ten) m.defines.ZTEN = 1; m.userData.paylasimli = true;
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, U, ten ? yuzU[ad.slice(4)] : es ? { zEsR: { value: new T.Color('#' + ad.slice(5)) } } : null);
      sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\n' + ON_V).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 zYer = position;\n#ifdef ZISK\nzSekil( zYer, objectNormal );\n#endif').replace('#include <begin_vertex>', 'vec3 transformed = zYer;' + GOV_V).replace('#include <project_vertex>', KAT_V);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + ON_F).replace('#include <lights_physical_fragment>', GOV_F + '\n#include <lights_physical_fragment>\n\tmaterial.specularF90 = zS == 3 || zS == 26 ? 0.20 : zS == 1 || zS == 27 ? 0.75 : zS == 2 || zS == 4 || zS == 16 || zS == 22 || zS == 20 ? 1.0 : zD == 2 ? 0.7 : 0.35;').replace('#include <aomap_fragment>', AO_F);
      // iki taraflı kumaş: yüzün sarımına değil köşe normaline bakılır (kat kenarlarında ışık sızmaz); pelerin ve halının gerçekten iki yüzü var
      if (!ten) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); float faceDirection = ( vX.y > 17.5 && vX.y < 18.5 ) || ( vX.y > 20.5 && vX.y < 21.5 ) ? ( gl_FrontFacing ? 1.0 : -1.0 ) : dot( normal, normalize( vViewPosition ) ) < -0.28 ? -1.0 : 1.0; normal *= faceDirection; vec3 nonPerturbedNormal = normal;');
    };
    m.customProgramCacheKey = () => 'insan-' + (ten ? 'ten' : es ? 'esya' : ad); return (maller[ad] = m);
  }
  // gölge ağı biraz içeride durur: kumaşın üstünde kendi gölgesinden çizgiler oluşmaz
  let golgeM = null;
  function golgeMal() { if (golgeM) return golgeM; const m = golgeM = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.defines = { ZISK: 1 }; m.userData.paylasimli = true; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>\nattribute vec4 zM, zX;' + OKU + SEKIL).replace('#include <begin_vertex>', 'vec3 transformed = position, zNn = normal; zSekil( transformed, zNn ); if ( zX.y < 17.5 || zX.y > 21.5 ) transformed -= normal * 0.0110;'); }; m.customProgramCacheKey = () => 'insan-golge'; return m; }

  // ================= Yer tutmayan parçalar: süpürge, pelerin, saç telleri, halı, kepçe (yükleme sırasında örülür) =================
  const BIRIM = NK;      // hep yerinde duran kemik (pelerin benzetimi zaten kişinin uzayında)
  const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  // L: düğümler → [yer, teğet] (0..1)
  const yolYap = L => t => { const m = L.length - 1, q = kis(t, 0, 1) * m, k = min(m - 1, floor(q)), f = q - k, al = i => L[kis(i, 0, m)], p = [0, 1, 2].map(e => cr(al(k - 1)[e], al(k)[e], al(k + 1)[e], al(k + 2)[e], f)), g = min(1, f + 0.02), h = max(0, f - 0.02), u = [0, 1, 2].map(e => cr(al(k - 1)[e], al(k)[e], al(k + 1)[e], al(k + 2)[e], g) - cr(al(k - 1)[e], al(k)[e], al(k + 1)[e], al(k + 2)[e], h)), l = hypot(...u) || 1; return [p, u.map(v => v / l)]; };
  const xx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], bir = a => { const l = hypot(...a) || 1; return a.map(v => v / l); }, top3 = (...L) => L.reduce((a, [v, k]) => [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k], [0, 0, 0]);
  function orucu() {
    const o = { P: [], N: [], U: [], R: [], M: [], X: [], K: [], W: [], n: 0, L: [[], [], []], renk: [128, 128, 128], d: 0, s: 0, p: 100, kat: 0, kem: [[0, 1]], lod: [0, 1, 2] };
    o.boya = (r, d, s, p = 1, kat = 0) => { o.renk = [parseInt(r.slice(1, 3), 16), parseInt(r.slice(3, 5), 16), parseInt(r.slice(5, 7), 16)]; o.d = d; o.s = DS[s]; o.p = Math.round(p * 100); o.kat = kat; return o; };
    o.kose = (p, n, u, ao = 1, m = [1, 0, 0], kem = o.kem, ton = 1) => { o.P.push(p[0], p[1], p[2]); o.N.push(n[0] * 32767, n[1] * 32767, n[2] * 32767, 0); o.U.push(u[0], u[1]); o.R.push(min(255, o.renk[0] * ton), min(255, o.renk[1] * ton), min(255, o.renk[2] * ton), ao * 255); o.M.push(kis(m[0], 0, 1) * 255, kis(m[1], 0, 1) * 255, kis(m[2], 0, 1) * 255, 0); o.X.push(o.d, o.s, o.kat, o.p); for (let e = 0; e < 4; e++) { const k = kem[e]; o.K.push(k ? k[0] : 0); o.W.push(k ? Math.round(k[1] * 255) : 0); } return o.n++; };
    o.uc = (a, b, c) => { for (const l of o.lod) o.L[l].push(a, b, c); };
    // ızgara: f(i, j) → köşe no; ters: sarım yönü
    o.izgara = (nu, nv, f, ters = 0) => { const q = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) q.push(f(i / nu, j / nv, i, j)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = q[j * (nu + 1) + i], b = q[j * (nu + 1) + i + 1], c = q[(j + 1) * (nu + 1) + i], d = q[(j + 1) * (nu + 1) + i + 1]; if (ters) { o.uc(a, c, b); o.uc(b, c, d); } else { o.uc(a, b, c); o.uc(b, d, c); } } };
    // yol boyunca boru; r(t, açı) yarıçap
    o.boru = (yol, nt, na, r, u, m = () => [1, 0, 0], ao = () => 1, ton = () => 1) => { let y0 = null; const C = []; for (let j = 0; j <= nt; j++) { const [p, t] = yol(j / nt); let a = y0 ? top3([y0, 1], [t, -(y0[0] * t[0] + y0[1] * t[1] + y0[2] * t[2])]) : xx(t, abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); a = bir(a); y0 = a; C.push([p, t, a, xx(t, a)]); }
      o.izgara(na, nt, (i, j, ii, jj) => { const [p, t, a, b] = C[jj], q = i * 2 * PI, e = 0.02, rr = r(j, q), dq = (r(j, q + e) - rr) / e, dt = (r(min(1, j + 0.01), q) - r(max(0, j - 0.01), q)) / 0.02, ya = top3([a, cos(q)], [b, sin(q)]), te = top3([a, -sin(q)], [b, cos(q)]), uz = 0.0001 + (nt > 1 ? hypot(...top3([C[min(nt, jj + 1)][0], 1], [C[max(0, jj - 1)][0], -1])) / ((min(nt, jj + 1) - max(0, jj - 1)) / nt) : 1); return o.kose(top3([p, 1], [ya, rr]), bir(top3([ya, 1], [te, -dq / max(rr, 1e-4)], [t, -dt / uz])), u(i, j), ao(j, q), m(j, q), o.kem, ton(j, q)); }, 0); };
    return o;
  }
  const SUP = [[0, 0.402, -0.46], [0.002, 0.424, -0.26], [-0.003, 0.432, 0], [0.004, 0.440, 0.26], [-0.004, 0.462, 0.52], [0.005, 0.498, 0.78], [0, 0.545, 1.00]], SUPY = yolYap(SUP);
  function supurge(o, kem) {
    const R = rast(71), BUD = Array.from({ length: 9 }, (_, i) => [0.20 + 0.085 * i + 0.03 * R(), R() * 6.28, 0.0035 + 0.0055 * R()]);
    const yr = (t, a) => { let r = 0.0225 + 0.0016 * sin(t * 23 + a) + 0.0011 * sin(t * 51 + a * 2 + 1) - 0.0035 * yum(0.90, 1, t); for (const [bt, ba, bg] of BUD) { const da = acf(a - ba); r += bg * exp(-(((t - bt) / 0.012) ** 2) - ((da / 0.75) ** 2)) - 0.3 * bg * exp(-(((t - bt) / 0.030) ** 2)); } return r; };
    o.kem = kem; o.boya('#6b4a2e', 6, 'dal', 1, 0); for (const [l, nt, na] of [[0, 36, 9], [1, 18, 6], [2, 9, 5]]) { o.lod = [l]; o.boru(SUPY, nt, na, yr, (i, j) => [i * 0.145, j * 1.47], (j) => [1, 0, kis(0.5 + (SUPY(j)[0][2] - 0.42) * 1.1, 0, 1)], (j) => 0.55 + 0.45 * yum(0.16, 0.30, j)); const [p, t] = SUPY(1), a = bir(xx(t, [0, 1, 0])), b = xx(t, a), m = o.kose(top3([p, 1], [t, 0.004]), t, [0, 0], 1, [1, 0, 1], kem, 1.5), h = []; for (let i = 0; i <= na; i++) { const q = i / na * 2 * PI, r = yr(1, q) * 0.985; h.push(o.kose(top3([p, 1], [a, cos(q) * r], [b, sin(q) * r]), t, [cos(q) * 0.02, sin(q) * 0.02], 1, [1, 0, 1], kem, 1.45)); } for (let i = 0; i < na; i++) o.uc(m, h[i], h[i + 1]); }
    // çalı demeti: iç gövde + saçaklı kartlar + tek tek dallar
    const bag = [0, 0.4155, -0.335], ek = bir([0, -0.095, -1]), yx = [1, 0, 0], yy = bir(xx(ek, yx)), DB = 0.50, yar = t => 0.036 + 0.004 * sin(t * 9) + 0.085 * pow(yum(0.0, 0.62, t), 0.9) - 0.026 * yum(0.62, 1, t), yer = (t, a, q) => { const r = yar(t) * q; return top3([bag, 1], [ek, t * DB - 0.075], [yx, cos(a) * r * 1.06], [yy, sin(a) * r * 0.92], [[0, -1, 0], 0.040 * t * t]); };
    o.boya('#8d6f45', 0, 'cali', 1, 0); for (const [l, na, nt] of [[0, 16, 8], [1, 11, 5], [2, 7, 3]]) { o.lod = [l]; o.izgara(na, nt, (i, j) => { const a = i * 2 * PI, t = j * 0.90, q = l === 2 ? 0.98 : 0.86, son = j > 0.999, n = son ? bir(top3([yx, cos(a) * 0.25], [yy, sin(a) * 0.25], [ek, 1])) : bir(top3([yx, cos(a)], [yy, sin(a)], [ek, -0.12 + 0.5 * yum(0.7, 1, j)])); return o.kose(yer(son ? 0.97 : t, a, son ? 0.03 : q * (1 - 0.12 * yum(0.7, 1, j))), n, [i * 9, t * 0.5], son ? 0.62 : 0.42 + 0.30 * j, [j, 0.1 * j, 0], kem, son ? 1.05 : 0.70); }, 1); }
    for (const [L, say, gen, nt] of [[[0, 1], 30, 0.0170, 5], [[2], 9, 0.034, 2]]) { o.lod = L; for (let k = 0; k < say; k++) { const a0 = k * 2.39996 + R(), bo = 0.88 + 0.20 * R(), da = (R() - 0.5) * 0.5, tn = 0.75 + 0.45 * R(), q = 0.94 + 0.12 * R(), al = R(); o.izgara(2, nt, (i, j) => { const t = j * bo, w = (i - 0.5) * 2 * gen * (0.45 + 0.75 * j) / max(0.02, yar(t)), a = a0 + da * j + w, n = bir(top3([yx, cos(a)], [yy, sin(a)], [ek, 0.1])); return o.kose(yer(t, a, q), n, [(i - 0.5) * 2 + al * 0.001, t * 0.5], 0.55 + 0.45 * yum(0, 0.4, j), [j, 0.35 * j, 0.5], kem, tn); }, 1); } }
    o.lod = [0]; for (let k = 0; k < 104; k++) { const a0 = R() * 6.28, bo = 0.80 + 0.36 * R(), da = (R() - 0.5) * 0.7, tn = 0.60 + 0.75 * R(), q0 = 0.90, q1 = 0.95 + 0.26 * R() * R(), kv = (R() - 0.5) * 0.02, gen = 0.0012 + 0.0011 * R(), yk = (R() - 0.5) * 2; o.izgara(1, 4, (i, j) => { const t = j * bo, a = a0 + da * j * j, p = yer(t, a, kar(q0, q1, j)), n = bir(top3([yx, cos(a)], [yy, sin(a)])), s = bir(top3([xx(ek, n), 1], [n, yk * 0.5])); return o.kose(top3([p, 1], [s, (i - 0.5) * 2 * gen * (1.25 - 0.5 * j)], [n, kv * sin(j * 5)]), n, [(i - 0.5) * 2, t * 0.5], 0.7 + 0.3 * j, [j, 0.55 * j, 1], kem, tn); }, 1); }
    // sicim sargısı
    o.boya('#b39a68', 0, 'duz', 1.1, 2); for (const [L, na, nh] of [[[0], 13, 4], [[1], 9, 3]]) { o.lod = L; for (const [t, s, e] of [[0.070, 4, 0.0], [0.150, 3, 0.4]]) for (let k = 0; k < s; k++) o.izgara(na, nh, (i, j) => { const a = i * 2 * PI + e, b = j * 2 * PI, tt = t + k * 0.0115 + 0.004 * sin(a * 1 + k * 2 + e), n = top3([yx, cos(a)], [yy, sin(a)]), p = yer(tt, a, 1.02), q = 0.0032; return o.kose(top3([p, 1], [n, cos(b) * q], [ek, sin(b) * q]), bir(top3([n, cos(b)], [ek, sin(b)])), [i * 0.25, j * 0.02], 0.75, [1, 0, 0], kem, 0.85 + 0.2 * sin(a * 30)); }, 0); }
    o.lod = [0, 1, 2];
  }
  // bakır kepçe: H avuçtaki çerçeve { p: avuç, a: parmak yönü, t: başparmak yönü (sap boyunca), n: avuç içi yönü }
  const KEPB = 0.335;
  function kepce(o, kem, H, L0 = [0, 1, 2]) {
    const { p, a, t, n } = H, e = top3([a, 0.10], [n, -0.12]), yol = yolYap([top3([p, 1], [t, -0.128], [a, 0.022]), top3([p, 1], [t, -0.142], [a, 0.006]), top3([p, 1], [t, -0.118]), top3([p, 1], [t, -0.06]), top3([p, 1], [t, 0.02]), top3([p, 1], [t, 0.12], [e, 0.02]), top3([p, 1], [t, 0.22], [e, 0.05]), top3([p, 1], [t, KEPB - 0.052], [a, -0.018])]); o.kem = kem;
    const hz = top3([p, 1], [t, KEPB], [a, 0.004]), ag = bir(top3([a, 1], [t, 0.10])), u1 = bir(xx(ag, t)), u2 = xx(ag, u1);
    for (const [l, nt, na, ns, nr] of [[0, 20, 8, 20, 6], [1, 9, 5, 12, 4], [2, 4, 3, 8, 3]]) { if (!L0.includes(l)) continue; o.lod = [l]; o.boya('#8a5f3c', 6, 'dal', 0.8, 3); o.boru(q => yol(0.10 + q * 0.42), max(2, nt >> 1), na, (q, w) => 0.0098 + 0.0016 * sin(q * PI) + 0.0008 * cos(w * 2), (i, j) => [i * 0.06, j * 0.16 + 0.3], () => [1, 0, 0.5]); o.boya('#d07a45', 5, 'bakir', 1, 3); o.boru(yol, nt, na, (q, w) => 0.0050 + 0.0030 * abs(cos(w)) + 0.004 * yum(0.86, 1, q) - 0.001 * yum(0.1, 0, q), (i, j) => [i * 0.04, j * 0.48], () => [0.5, 0, 0]);
      // hazne: dış yüz, iç yüz (ışıyan), ağız kenarı
      const R = 0.050, D = 0.040; for (const ic of [0, 1]) o.izgara(ns, nr, (i, j) => { const w = i * 2 * PI, q = j * PI / 2, r = sin(q) * (ic ? R - 0.0025 : R), d = -cos(q) * (ic ? D - 0.0025 : D), yn = top3([u1, cos(w)], [u2, sin(w)]), c = bir(top3([yn, sin(q) / R], [ag, -cos(q) / D])); return o.kose(top3([hz, 1], [yn, r], [ag, d]), ic ? c.map(v => -v) : c, [i * 0.31, j * 0.075], ic ? 0.45 + 0.55 * j : 1, [0, 0, ic ? 1 - 0.75 * j * j : 0], kem, 1); }, ic ? 0 : 1);
      if (l < 2) o.izgara(ns, 4, (i, j) => { const w = i * 2 * PI, b = j * 2 * PI, yn = top3([u1, cos(w)], [u2, sin(w)]), q = 0.0032; return o.kose(top3([hz, 1], [yn, R - 0.001 + cos(b) * q], [ag, sin(b) * q]), bir(top3([yn, cos(b)], [ag, sin(b)])), [i * 0.31, j * 0.02], 1, [1, 0, 0], kem, 1.1); }, 0); }
    o.lod = [0, 1, 2]; return hz;
  }
  function pelerin(o) { o.kem = [[BIRIM, 1]]; o.boya('#29232b', 1, 'pelerin', 1, 1); for (const [l, a, b] of [[0, 24, 24], [1, 13, 12], [2, 7, 7]]) { o.lod = [l]; o.izgara(a, b, (u, v) => o.kose([u, v, 0], [0, 0, -1], [u * 1.30, v * 1.02], 0.62 + 0.38 * yum(0.0, 0.25, v), [1, 0, 0]), 1); } o.lod = [0, 1, 2]; }
  function hali(o, kem) {
    o.kem = kem; o.boya('#ffffff', 1, 'hali', 1, 0); for (const [l, a, b] of [[0, 22, 36], [1, 12, 18], [2, 6, 9]]) { o.lod = [l]; o.izgara(a, b, (u, v) => o.kose([0.5 - u, 0.004, 0.75 - v * 1.5], [0, 1, 0], [u, v], 1, [1, 0, 0]), 1);
      for (const s of [1, -1]) o.izgara(a, l === 2 ? 1 : 3, (u, v) => o.kose([0.5 - u + (v * 0.004) * sin(u * 90), -0.050 * v * v, s * (0.75 + 0.082 * v)], [0, 1, 0], [u, s > 0 ? 0.004 : 0.996], 1, [v, 0, 1]), s > 0 ? 0 : 1);
      if (l < 2) for (const s of [1, -1]) o.izgara(2, b, (u, v) => { const w = u * PI, y = cos(w), x = sin(w); return o.kose([s * (0.5 + x * 0.0045), y * 0.0060, 0.75 - v * 1.5], [s * x, y, 0], [s > 0 ? 0.004 : 0.996, v], 1, [1, 0, 0]); }, s > 0 ? 1 : 0); }
    o.lod = [0, 1, 2];
  }
  // ---------- Halının deseni: göbekli, köşeli, su kenarlı; alfa 0,40 oyuncu rengi · 0,78 dokuma · 1 altın sırma ----------
  async function haliCiz() {
    const w = Gorsel.dokun ? 384 : 640, h = w * 1.5 | 0, tuv = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); }, c = tuv(), m = tuv(), R = rast(9), S = w / 100, OYR = 'rgb(102,102,102)', DOK = 'rgb(199,199,199)', ALT = 'rgb(255,255,255)'; m.fillStyle = DOK; m.fillRect(0, 0, w, h); c.fillStyle = '#5c0f16'; c.fillRect(0, 0, w, h);
    const iki = (f, r, a) => { c.fillStyle = r; m.fillStyle = a || DOK; f(c); f(m); }, kut = (x, y, a, b, r, al) => iki(g => g.fillRect(x * S, y * S, a * S, b * S), r, al), cok = (cx, cy, n, f, r, al) => iki(g => { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, [q, k] = f(a, i); g[i ? 'lineTo' : 'moveTo']((cx + cos(a) * q * (k || 1)) * S, (cy + sin(a) * q) * S); } g.closePath(); g.fill(); }, r, al), cic = (x, y, r, a = '#d9c9a0', b = '#9c2c22') => { cok(x, y, 40, t => [r * (0.72 + 0.28 * cos(t * 6))], a); cok(x, y, 30, t => [r * 0.52 * (0.75 + 0.25 * cos(t * 6 + 3.14))], b); cok(x, y, 12, () => [r * 0.2], '#e2b84d'); }, yap = (x, y, a, r, ren = '#3f5a3c') => { iki(g => { g.save(); g.translate(x * S, y * S); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.5 * S, -r * 0.42 * S, r * S, 0); g.quadraticCurveTo(r * 0.5 * S, r * 0.42 * S, 0, 0); g.fill(); g.restore(); }, ren); };
    // kenarlar: sırma, koyu zemin, oyuncu renginde su
    kut(0, 0, 100, 150, '#b98a2e', ALT); kut(2.0, 2.0, 96, 146, '#1c1a2c'); kut(3.6, 3.6, 92.8, 142.8, '#c9b98f'); kut(4.6, 4.6, 90.8, 140.8, '#8f8f8f', OYR); kut(16.4, 16.4, 67.2, 117.2, '#c9b98f'); kut(17.6, 17.6, 64.8, 114.8, '#b98a2e', ALT); kut(18.8, 18.8, 62.4, 112.4, '#1f2340'); kut(23.2, 23.2, 53.6, 103.6, '#c9b98f'); kut(24.0, 24.0, 52, 102, '#6a1218');
    const cev = (d, n, f) => { const W = 100 - 2 * d, H = 150 - 2 * d, L = 2 * (W + H); for (let i = 0; i < n; i++) { let q = (i + 0.5) / n * L, x, y, a; if (q < W) { x = d + q; y = d; a = 0; } else if ((q -= W) < H) { x = 100 - d; y = d + q; a = PI / 2; } else if ((q -= H) < W) { x = 100 - d - q; y = 150 - d; a = PI; } else { q -= W; x = d; y = 150 - d - q; a = -PI / 2; } f(x, y, a, i); } };
    // su kenarı: kıvrık dal + çiçek
    for (const g of [c]) { g.strokeStyle = '#3a3a3a'; g.lineWidth = 0.75 * S; g.beginPath(); cev(10.4, 220, (x, y, a, i) => { const s = sin(i / 220 * 2 * PI * 22) * 2.7, X = x - sin(a) * s, Y = y + cos(a) * s; g[i ? 'lineTo' : 'moveTo'](X * S, Y * S); }); g.closePath(); g.stroke(); } cev(10.4, 44, (x, y, a, i) => { const s = i % 2 ? 2.4 : -2.4, X = x - sin(a) * s, Y = y + cos(a) * s; if (i % 2) cic(X, Y, 2.9, '#e6d9b4', '#7d1f1b'); else { yap(X, Y, a + 0.7, 4.2, '#2f3f31'); yap(X, Y, a + 2.5, 4.2, '#2f3f31'); cic(X, Y, 1.9, '#d6b25c', '#22264a'); } }); cev(21.0, 66, (x, y, a, i) => { cok(x, y, 4, () => [1.35], i % 2 ? '#c99a3a' : '#a93a2c'); cok(x, y, 4, () => [0.6], '#e8dcb8'); }); cev(3.0, 130, (x, y, a, i) => { if (i % 2) kut(x - 0.45, y - 0.45, 0.9, 0.9, '#d8c9a0'); });
    // zemin: serpme çiçekler, köşebentler, göbek
    for (let i = 0; i < 90; i++) { const x = 26 + R() * 48, y = 26 + R() * 98; if (hypot(x - 50, (y - 75) / 1.45) < 21) continue; yap(x, y, R() * 6.28, 2.4 + R() * 1.6, '#2f4632'); cic(x, y, 0.9 + R() * 0.9, ['#d9c08a', '#c7743c', '#8ea2b8'][floor(R() * 3)], '#3a0c12'); }
    for (const [x, y] of [[24, 24], [76, 24], [24, 126], [76, 126]]) iki(g => { g.save(); g.beginPath(); g.rect(24 * S, 24 * S, 52 * S, 102 * S); g.clip(); g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 2 * PI, r = 15.5 + 1.8 * cos(a * 12); g[i ? 'lineTo' : 'moveTo']((x + cos(a) * r) * S, (y + sin(a) * r * 1.15) * S); } g.fill(); g.restore(); }, '#1f2340'); for (const [x, y] of [[29, 30], [71, 30], [29, 120], [71, 120]]) cic(x, y, 4.0, '#d9c08a', '#9c2c22');
    const gb = (r, k, d, ren, al) => cok(50, 75, 220, a => [r * (1 + d * cos(a * 16)) * (1 + 0.42 * pow(abs(sin(a)), 5)), 0.74 / (1 + 0.10 * pow(abs(sin(a)), 5))], ren, al); gb(28.5, 0, 0.05, '#c9b98f'); gb(27.2, 0, 0.05, '#1f2340'); gb(21.5, 0, 0.06, '#b98a2e', ALT); gb(20.4, 0, 0.06, '#8a1a1c'); gb(13.0, 0, 0.08, '#8f8f8f', OYR); gb(8.6, 0, 0.10, '#e3d5ae'); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; cic(50 + cos(a) * 17.4 * 0.76, 75 + sin(a) * 17.4 * (1 + 0.40 * pow(abs(sin(a)), 5)), 1.8, i % 2 ? '#e2c46a' : '#d9c9a0', '#22264a'); } cic(50, 75, 5.4, '#d6b25c', '#8a1a1c'); for (const s of [-1, 1]) { yap(50, 75 + s * 41, s * PI / 2, 6, '#c99a3a'); cic(50, 75 + s * 40, 2.8); } await uyku();
    // dokuma sırası (abraj), aşınma, iplik taneleri
    const C = c.getImageData(0, 0, w, h).data, M = m.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h * 4); let ab = 0; for (let y = 0; y < h; y++) { ab = ab * 0.93 + (R() - 0.5) * 0.028; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = 1 + ab + (R() - 0.5) * 0.16; for (let e = 0; e < 3; e++) o[i + e] = kis(C[i + e] * k, 0, 255); o[i + 3] = M[i]; } }
    const t = new T.DataTexture(o, w, h, T.RGBAFormat, T.UnsignedByteType); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = min(8, Gorsel.ren.capabilities.getMaxAnisotropy()); t.needsUpdate = true; U.zHaliR = { value: t };
  }

  // ================= İskelet =================
  const KALCA = KN.kalca, BEL = KN.bel, GOGUS = KN.gogus, BOYUN = KN.boyun, BAS = KN.bas, SUPK = KN.sup, KOPRU = [KN.kopruL, KN.kopruR], KOL = [KN.kolL, KN.kolR], ON = [KN.onL, KN.onR], EL = [KN.elL, KN.elR], UYL = [KN.uylukL, KN.uylukR], BAL = [KN.baldirL, KN.baldirR], AYA = [KN.ayakL, KN.ayakR], PAR = [KN.parmakL, KN.parmakR], ONT = [KN.onTL, KN.onTR], P1 = [KN.is1L, KN.is1R], KOLT = [KN.kolTL, KN.kolTR];
  function euler(o, i, yaw, pit, rol) {
    const cy = cos(yaw), sy = sin(yaw), cx = cos(pit), sx = sin(pit), cz = cos(rol), sz = sin(rol), b0 = sy * sx, b2 = cy * sx;
    o[i] = cy * cz + b0 * sz; o[i + 1] = b0 * cz - cy * sz; o[i + 2] = sy * cx; o[i + 3] = cx * sz; o[i + 4] = cx * cz; o[i + 5] = -sx; o[i + 6] = b2 * sz - sy * cz; o[i + 7] = sy * sz + b2 * cz; o[i + 8] = cy * cx;
  }
  // o = A·B  (o, B ile aynı dizi olabilir ama aynı yer olmamalı)
  function carp(o, i, A, a, B, b) { for (let r = 0; r < 3; r++) { const x = A[a + r * 3], y = A[a + r * 3 + 1], z = A[a + r * 3 + 2], p = x * B[b] + y * B[b + 3] + z * B[b + 6], q = x * B[b + 1] + y * B[b + 4] + z * B[b + 7], s = x * B[b + 2] + y * B[b + 5] + z * B[b + 8]; o[i + r * 3] = p; o[i + r * 3 + 1] = q; o[i + r * 3 + 2] = s; } }
  function eksen(o, i, x, y, z, a) { const c = cos(a), s = sin(a), t = 1 - c; o[i] = t * x * x + c; o[i + 1] = t * x * y - s * z; o[i + 2] = t * x * z + s * y; o[i + 3] = t * x * y + s * z; o[i + 4] = t * y * y + c; o[i + 5] = t * y * z - s * x; o[i + 6] = t * x * z - s * y; o[i + 7] = t * y * z + s * x; o[i + 8] = t * z * z + c; }
  // bağlama çerçevesi: [yön, menteşe, dik]  (menteşe yöne dik hale getirilir)
  function cerceve(dx, dy, dz, hx, hy, hz) { let l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hypot(hx, hy, hz) || 1; hx /= l; hy /= l; hz /= l; return Float64Array.of(dx, dy, dz, hx, hy, hz, dy * hz - dz * hy, dz * hx - dx * hz, dx * hy - dy * hx); }
  // R = yeni çerçeve · eski çerçeveᵀ
  function yonla(o, i, C, dx, dy, dz, hx, hy, hz) {
    let l = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1e-9); dx *= l; dy *= l; dz *= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hx * hx + hy * hy + hz * hz;
    if (l < 1e-10) { hx = abs(dy) < 0.9 ? 0 : 1; hy = abs(dy) < 0.9 ? 1 : 0; hz = 0; const q = dx * hx + dy * hy; hx -= dx * q; hy -= dy * q; hz -= dz * q; l = hx * hx + hy * hy + hz * hz; }
    l = 1 / sqrt(l); hx *= l; hy *= l; hz *= l; const nx = dy * hz - dz * hy, ny = dz * hx - dx * hz, nz = dx * hy - dy * hx;
    for (let e = 0; e < 3; e++) { const a = C[e], b = C[3 + e], c = C[6 + e]; o[i + e] = dx * a + hx * b + nx * c; o[i + 3 + e] = dy * a + hy * b + ny * c; o[i + 6 + e] = dz * a + hz * b + nz * c; }
  }
  const TA = new Float64Array(9), TB = new Float64Array(9);
  function cocuk(k, c, a) { const J = k.t.J, R = k.R, P = k.P, i = a * 9, x = J[c * 3] - J[a * 3], y = J[c * 3 + 1] - J[a * 3 + 1], z = J[c * 3 + 2] - J[a * 3 + 2]; P[c * 3] = P[a * 3] + R[i] * x + R[i + 1] * y + R[i + 2] * z; P[c * 3 + 1] = P[a * 3 + 1] + R[i + 3] * x + R[i + 4] * y + R[i + 5] * z; P[c * 3 + 2] = P[a * 3 + 2] + R[i + 6] * x + R[i + 7] * y + R[i + 8] * z; }
  function kop(k, c, a) { const R = k.R; for (let e = 0; e < 9; e++) R[c * 9 + e] = R[a * 9 + e]; }
  // a kemiğinin (bağlama uzayındaki) bir noktası / yönü şimdi nerede?
  function nokta(k, a, x, y, z, o, i = 0) { const J = k.t.J, R = k.R, P = k.P, q = a * 9; x -= J[a * 3]; y -= J[a * 3 + 1]; z -= J[a * 3 + 2]; o[i] = P[a * 3] + R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = P[a * 3 + 1] + R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = P[a * 3 + 2] + R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }
  function yonu(k, a, x, y, z, o, i = 0) { const R = k.R, q = a * 9; o[i] = R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }

  // ---------- Bacak (aşçı): bilek yeri, ayak yönü; ayak halının eğimine uyar ----------
  function bacak(k, i, ax, ay, az, yon, eg, rl, splay) {
    const t = k.t, P = k.P, R = k.R, u = UYL[i], sg = i ? -1 : 1; cocuk(k, u, KALCA); const hx = P[u * 3], hy = P[u * 3 + 1], hz = P[u * 3 + 2], a = t.Lb1, b = t.Lb2; let nx = ax - hx, ny = ay - hy, nz = az - hz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; d = kis(d, abs(a - b) + 0.05, (a + b) * 0.9992);
    const py = atan2(R[KALCA * 9 + 2], R[KALCA * 9 + 8]), ya = py + acf(yon - py) * 0.6 + sg * splay; let mx = sin(ya), my = 0, mz = cos(ya), q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), kx = hx + nx * x + mx * h, ky = hy + ny * x + my * h, kz = hz + nz * x + mz * h, ex = hx + nx * d, ey = hy + ny * d, ez = hz + nz * d, bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx, g = BAL[i], f = AYA[i], p = PAR[i];
    yonla(R, u * 9, t.C.uy[i], kx - hx, ky - hy, kz - hz, bx, by, bz); P[g * 3] = kx; P[g * 3 + 1] = ky; P[g * 3 + 2] = kz; yonla(R, g * 9, t.C.ba[i], ex - kx, ey - ky, ez - kz, bx, by, bz);
    P[f * 3] = ex; P[f * 3 + 1] = ey; P[f * 3 + 2] = ez; euler(TA, 0, yon, eg, rl); carp(R, f * 9, R, SUPK * 9, TA, 0); cocuk(k, p, f); kop(k, p, f);
  }
  // ---------- Kol: H = [bilek yeri 0-2, parmak yönü 3-5, başparmak yönü 6-8, dirsek 9, yumruk 10, işaret 11, başparmak 12, omuz 13], kişinin uzayında ----------
  function kolCoz(k, y, H) {
    const t = k.t, P = k.P, R = k.R, sg = y ? -1 : 1, kp = KOPRU[y], kl = KOL[y], on = ON[y], e = EL[y], G = GOGUS * 9; let wx = H[0], wy = H[1], wz = H[2]; cocuk(k, kp, GOGUS); kop(k, kp, GOGUS); cocuk(k, kl, kp);
    // köprücük: kol kalkınca omuz da kalkar, öne uzanınca öne gelir
    let sx = P[kl * 3], sy = P[kl * 3 + 1], sz = P[kl * 3 + 2], nx = wx - sx, ny = wy - sy, nz = wz - sz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; const yu = (R[G + 1] * nx + R[G + 4] * ny + R[G + 7] * nz) / d, il = (R[G + 2] * nx + R[G + 5] * ny + R[G + 8] * nz) / d, uz = yum(0.75, 1.0, d / (t.Lk1 + t.Lk2)), kal = yum(-0.35, 1, yu) * 0.38 - yum(0.35, 0.95, -yu) * 0.17 + H[13], one = il * (0.06 + 0.22 * uz);
    euler(TA, 0, -sg * one, 0, sg * kal); carp(R, kp * 9, R, G, TA, 0); cocuk(k, kl, kp); sx = P[kl * 3]; sy = P[kl * 3 + 1]; sz = P[kl * 3 + 2];
    nx = wx - sx; ny = wy - sy; nz = wz - sz; d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; const a = t.Lk1, b = t.Lk2; k.uzan = max(k.uzan, d - (a + b) * 0.9985); d = kis(d, abs(a - b) + 0.10, (a + b) * 0.9985);
    // dirsek nereye: arkaya, aşağı, biraz dışa (göğse göre); dirsek dönüşü eklenir
    let lx = sg * 0.42, ly = -0.72, lz = -0.55; if (yu > 0.2) { lx += sg * 0.55 * yu; ly += 0.35 * yu; lz -= 0.2 * yu; } let mx = R[G] * lx + R[G + 1] * ly + R[G + 2] * lz, my = R[G + 3] * lx + R[G + 4] * ly + R[G + 5] * lz, mz = R[G + 6] * lx + R[G + 7] * ly + R[G + 8] * lz, q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    let bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx; const dn = H[9] * 1.6 * sg; if (dn) { const c = cos(dn), s = sin(dn); mx = mx * c - bx * s; my = my * c - by * s; mz = mz * c - bz * s; bx = my * nz - mz * ny; by = mz * nx - mx * nz; bz = mx * ny - my * nx; }
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), ux = (nx * x + mx * h) / a, uy = (ny * x + my * h) / a, uz2 = (nz * x + mz * h) / a, ex = sx + ux * a, ey = sy + uy * a, ez = sz + uz2 * a; wx = sx + nx * d; wy = sy + ny * d; wz = sz + nz * d; const fx = (wx - ex) / b, fy = (wy - ey) / b, fz = (wz - ez) / b;
    // omuz başı az burulur, dirsek tam burulur (kol "sarılmış şeker" gibi olmasın)
    const C = t.C.kol[y], u0 = R[G] * C[0] + R[G + 1] * C[1] + R[G + 2] * C[2], u1 = R[G + 3] * C[0] + R[G + 4] * C[1] + R[G + 5] * C[2], u2 = R[G + 6] * C[0] + R[G + 7] * C[1] + R[G + 8] * C[2], h0 = R[G] * C[3] + R[G + 1] * C[4] + R[G + 2] * C[5], h1 = R[G + 3] * C[3] + R[G + 4] * C[4] + R[G + 5] * C[5], h2 = R[G + 6] * C[3] + R[G + 7] * C[4] + R[G + 8] * C[5], c = max(-0.96, u0 * ux + u1 * uy + u2 * uz2), k0 = u1 * uz2 - u2 * uy, k1 = u2 * ux - u0 * uz2, k2 = u0 * uy - u1 * ux, v0 = k1 * h2 - k2 * h1, v1 = k2 * h0 - k0 * h2, v2 = k0 * h1 - k1 * h0, g = 1 / (1 + c), s0 = h0 + v0 + (k1 * v2 - k2 * v1) * g, s1 = h1 + v1 + (k2 * v0 - k0 * v2) * g, s2 = h2 + v2 + (k0 * v1 - k1 * v0) * g;
    yonla(R, kl * 9, C, ux, uy, uz2, s0 * 0.62 + bx * 0.38, s1 * 0.62 + by * 0.38, s2 * 0.62 + bz * 0.38); const q2 = KOLT[y]; yonla(R, q2 * 9, C, ux, uy, uz2, s0 * 0.35 + bx * 0.65, s1 * 0.35 + by * 0.65, s2 * 0.35 + bz * 0.65); P[q2 * 3] = sx; P[q2 * 3 + 1] = sy; P[q2 * 3 + 2] = sz;
    P[on * 3] = ex; P[on * 3 + 1] = ey; P[on * 3 + 2] = ez; yonla(R, on * 9, t.C.on[y], fx, fy, fz, bx, by, bz);
    // el: bilek 70 dereceden çok kırılmaz
    let ax = H[3], ay = H[4], az = H[5]; q = 1 / (sqrt(ax * ax + ay * ay + az * az) || 1e-6); ax *= q; ay *= q; az *= q; const ic = ax * fx + ay * fy + az * fz; if (ic < 0.40) { const w = (0.40 - ic) * 1.05; ax += fx * w; ay += fy * w; az += fz * w; }
    P[e * 3] = wx; P[e * 3 + 1] = wy; P[e * 3 + 2] = wz; const E9 = e * 9, Cl = t.C.el[y], w = ONT[y]; yonla(R, E9, Cl, ax, ay, az, H[6], H[7], H[8]); P[w * 3] = ex; P[w * 3 + 1] = ey; P[w * 3 + 2] = ez;
    yonla(R, w * 9, t.C.ont[y], fx, fy, fz, R[E9] * Cl[3] + R[E9 + 1] * Cl[4] + R[E9 + 2] * Cl[5], R[E9 + 3] * Cl[3] + R[E9 + 4] * Cl[4] + R[E9 + 5] * Cl[5], R[E9 + 6] * Cl[3] + R[E9 + 7] * Cl[4] + R[E9 + 8] * Cl[5]);
  }
  function parmaklar(k, y, yk, is, bp) {
    const e = EL[y], p = P1[y], A = k.t.AX[y], R = k.R, C = k.t.C.el[y], sg = y ? -1 : 1;
    for (let q = 0; q < 2; q++) { const c = q ? yk : is, b1 = p + q * 2, b2 = b1 + 1; cocuk(k, b1, e); eksen(TA, 0, A[0], A[1], A[2], (c * 1.45 - 0.12) * sg); carp(R, b1 * 9, R, e * 9, TA, 0); cocuk(k, b2, b1); eksen(TA, 0, A[0], A[1], A[2], (c * 1.75 - 0.10) * sg); carp(R, b2 * 9, R, b1 * 9, TA, 0); }
    const b = p + 4; cocuk(k, b, e); eksen(TA, 0, C[0] * 0.80 - C[3] * 0.60, C[1] * 0.80 - C[4] * 0.60, C[2] * 0.80 - C[5] * 0.60, sg * (bp * 0.95 - 0.10)); carp(R, b * 9, R, e * 9, TA, 0);
  }

  // ================= Yaylı kemikler: şapka ucu, saç, etek, şal, önlük, havlu, bone =================
  // p ana kemik · yn 1 yukarı duran, −1 sarkan · yr rüzgâr, ey eylemsizlik payı · f titreşim (rad/sn) · z sönüm · yc yerçekimi (ana kemik yatınca dik durma) · sınırlar [öne, arkaya, yana]
  const Yy = (ad, p, yn, yr, ey, f, z, yc, on, ar, ya) => ({ b: KN[ad], p: KN[p], yn, yr, ey, f, z, yc, on, ar, ya });
  const YAY = {
    cadi: [Yy('kon1', 'bas', 1, 0.010, 0.006, 11, 0.32, 0, 0.18, 0.10, 0.16), Yy('kon2', 'kon1', 1, 0.030, 0.014, 9, 0.26, 0.10, 0.42, 0.30, 0.40), Yy('kon3', 'kon2', 1, 0.050, 0.026, 8, 0.20, 0.18, 0.70, 0.60, 0.70), Yy('kurd', 'bas', -1, 0.110, 0.030, 8, 0.24, 0.8, 0.35, 1.45, 0.8),
      Yy('sol1', 'bas', -1, 0.050, 0.014, 8, 0.32, 0.75, 0.55, 0.85, 0.34), Yy('sol2', 'sol1', -1, 0.070, 0.022, 7, 0.26, 0.35, 0.40, 0.85, 0.42), Yy('sag1', 'bas', -1, 0.050, 0.014, 8.3, 0.32, 0.75, 0.55, 0.85, 0.34), Yy('sag2', 'sag1', -1, 0.070, 0.022, 7.2, 0.26, 0.35, 0.40, 0.85, 0.42), Yy('ens1', 'bas', -1, 0.050, 0.014, 8, 0.32, 0.75, 0.30, 0.85, 0.34), Yy('ens2', 'ens1', -1, 0.080, 0.022, 7, 0.26, 0.3, 0.12, 1.0, 0.42),
      ...[0, 1, 2, 3, 4, 5].map(i => Yy('et' + i, 'sup', -1, 0.026, 0.012, 6.5 + i * 0.13, 0.28, 0.35, i === 0 || i === 1 || i === 5 ? 0.05 : 0.12, i === 0 || i === 1 || i === 5 ? 0.10 : 0.34, 0.16)), Yy('salL', 'gogus', -1, 0.040, 0.016, 8, 0.28, 0.85, 0.75, 0.10, 0.32), Yy('salR', 'gogus', -1, 0.040, 0.016, 8.4, 0.28, 0.85, 0.75, 0.10, 0.32), Yy('salA', 'gogus', -1, 0.040, 0.016, 7.6, 0.28, 0.3, 0.02, 0.50, 0.30)],
    asci: [Yy('bone1', 'bas', 1, 0.007, 0.008, 11, 0.24, 0.05, 0.14, 0.14, 0.14), Yy('bone2', 'bone1', 1, 0.016, 0.016, 9, 0.20, 0.10, 0.26, 0.30, 0.28), Yy('pesL', 'bel', -1, 0.040, 0.016, 6.5, 0.24, 0.9, 0.95, 0.10, 0.18), Yy('pesR', 'bel', -1, 0.040, 0.016, 6.8, 0.24, 0.9, 0.95, 0.10, 0.18), Yy('havlu', 'bel', -1, 0.050, 0.020, 7, 0.22, 0.9, 0.30, 0.65, 0.22), Yy('fiyonk', 'bel', -1, 0.080, 0.030, 7.5, 0.20, 0.8, 0.10, 1.05, 0.5)],
  };
  // k.yr: kişinin uzayında görünür rüzgâr (m/sn), k.iv: ivme; açılar ana kemiğe göre
  function yaylar(k, dt) {
    const L = YAY[k.tip], R = k.R, S = k.yay, n = max(1, min(4, Math.ceil(dt * 70))), h = dt / n, W = k.yr, A = k.iv, t = k.t0;
    for (let i = 0; i < L.length; i++) {
      const y = L[i], q = i * 4, a = y.p * 9, gu = 0.5 * sin(t * (2.3 + i * 0.37) + i * 1.9) + 0.35 * sin(t * (5.1 + i * 0.21) + i), wg = 1 + 0.35 * gu, hz = hypot(W[0], W[1], W[2]);
      // ana kemiğin öne/yana yatıklığı (yerçekimi sarkanı dik tutar)
      const ep = atan2(R[a + 7], R[a + 4]), er = atan2(R[a + 3], hypot(R[a + 4], R[a + 7])), et = y.b >= KN.et0 && y.b <= KN.et5 ? (y.b - KN.et0) * PI / 3 : -1; let dx = (W[0] * wg * y.yr - A[0] * y.ey), dz = (W[2] * wg * y.yr - A[2] * y.ey) + 0.012 * gu * (0.4 + 0.2 * hz); const kab = kis(W[1] * 0.045 + A[1] * -0.006, -0.10, 0.42);
      let hp, hr; if (y.yn > 0) { hp = dz + ep * y.yc; hr = -dx + er * y.yc; } else { hp = -dz - ep * y.yc; hr = dx - er * y.yc; if (et >= 0) { hp -= kab * cos(et); hr += kab * sin(et); } else if (W[1] > 0.5) hp += kab * 0.8 * (y.on > y.ar ? -1 : 1); }
      if (y.b === KN.pesL || y.b === KN.pesR) { const u = UYL[y.b === KN.pesL ? 0 : 1] * 9; hp = min(hp, atan2(R[u + 7], R[u + 4]) - ep - 0.06); } const p0 = y.yn > 0 ? -y.ar : -y.on, p1 = y.yn > 0 ? y.on : y.ar; hp = kis(hp, p0, p1); hr = kis(hr, -y.ya, y.ya); const w2 = y.f * y.f, c = 2 * y.z * y.f;
      for (let s = 0; s < n; s++) { S[q + 2] += ((hp - S[q]) * w2 - S[q + 2] * c) * h; S[q + 3] += ((hr - S[q + 1]) * w2 - S[q + 3] * c) * h; S[q] += S[q + 2] * h; S[q + 1] += S[q + 3] * h; } if (S[q] < p0 - 0.06) { S[q] = p0 - 0.06; S[q + 2] *= -0.3; } else if (S[q] > p1 + 0.10) { S[q] = p1 + 0.10; S[q + 2] *= -0.3; } S[q + 1] = kis(S[q + 1], -y.ya * 1.25, y.ya * 1.25);
      euler(TA, 0, 0, S[q], S[q + 1]); carp(R, y.b * 9, R, a, TA, 0); cocuk(k, y.b, y.p);
    }
  }

  // ================= Pelerin: gerçek kumaş benzetimi (konum tabanlı, kişinin uzayında) =================
  const PN = PU * PV, PEL_BOY = 1.02;
  const pelYer = (u, o, i, J) => { const a = u * 1.88, s = sin(a), c = cos(a); o[i] = s * 0.142; o[i + 1] = 0.962 - 0.030 * s * s - (abs(u) > 0.75 ? (abs(u) - 0.75) * 0.05 : 0); o[i + 2] = -c * 0.092 - 0.006; };
  function pelKur(k) {
    const p = k.pel = { x: new Float64Array(PN * 3), o: new Float64Array(PN * 3), b: [], h: 0 }, w = Float64Array.from({ length: PV }, (_, j) => kar(0.66, 1.30, pow(j / (PV - 1), 0.8)) / (PU - 1)), dy = PEL_BOY / (PV - 1), id = (i, j) => j * PU + i;
    for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { if (i < PU - 1) p.b.push([id(i, j), id(i + 1, j), w[j], 0.9]); if (j < PV - 1) { p.b.push([id(i, j), id(i, j + 1), hypot(dy, abs(w[j + 1] - w[j]) * abs(i - (PU - 1) / 2)), 1]); if (i < PU - 1) { const a = (w[j] + w[j + 1]) / 2, q = hypot(a, dy); p.b.push([id(i, j), id(i + 1, j + 1), q, 0.35], [id(i + 1, j), id(i, j + 1), q, 0.35]); } } if (j < PV - 2) p.b.push([id(i, j), id(i, j + 2), 2 * dy, 0.10]); if (i < PU - 2) p.b.push([id(i, j), id(i + 2, j), 2 * w[j], 0.06]); }
    const c = [0, 0, 0]; for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { pelYer(1 - 2 * i / (PU - 1), c, 0); const v = j / (PV - 1), q = id(i, j) * 3; nokta(k, GOGUS, c[0] * (1 + 0.8 * v), c[1], c[2] - 0.10 * v, c); p.x[q] = c[0]; p.x[q + 1] = c[1] - v * 0.80; p.x[q + 2] = c[2] - v * 0.25; } p.o.set(p.x);
  }
  const _q = [0, 0, 0], KPS = new Float64Array(9 * 8);
  function pelerinOyna(k, dt) {
    const p = k.pel, x = p.x, o = p.o, W = k.yr, A = k.iv, wd = k.don, HS = 1 / 80; p.h = min(p.h + dt, 0.06); if (p.h < HS * 0.5) { pelYaz(k); return; }
    // çarpışma: [a, b, yarıçap a, yarıçap b] kapsüller
    const C = KPS, J = k.t.J, kp = (n, b1, a, b2, b, r1, r2) => { nokta(k, b1, a[0], a[1], a[2], C, n * 8); nokta(k, b2, b[0], b[1], b[2], C, n * 8 + 3); C[n * 8 + 6] = r1; C[n * 8 + 7] = r2; };
    kp(0, GOGUS, [0.045, 0.875, -0.005], BEL, [0.030, 0.62, 0.005], 0.112, 0.108); kp(1, GOGUS, [-0.045, 0.875, -0.005], BEL, [-0.030, 0.62, 0.005], 0.112, 0.108); kp(2, KALCA, [0, 0.52, -0.01], KALCA, [0, 0.40, 0.03], 0.158, 0.185); kp(3, SUPK, [0, 0.42, -0.12], SUPK, [0, 0.385, -0.80], 0.040, 0.115); kp(4, GOGUS, [0.135, 0.930, 0], GOGUS, [-0.135, 0.930, 0], 0.062, 0.062); kp(5, BAS, [0, 1.10, -0.03], GOGUS, [0, 0.98, -0.055], 0.085, 0.062);
    for (let y = 0; y < 2; y++) { const a = KOL[y] * 3, b = ON[y] * 3, e = EL[y] * 3, n = (6 + y) * 8; for (let q = 0; q < 3; q++) { C[n + q] = k.P[a + q]; C[n + 3 + q] = k.P[b + q]; } C[n + 6] = 0.062; C[n + 7] = 0.052; } kp(8, SUPK, [0, 0.42, -0.05], SUPK, [0, 0.44, 0.40], 0.034, 0.034);
    const h2 = HS * HS, t0 = k.t0, sg = hypot(W[0], W[1], W[2]), tb = 0.30 + 0.20 * sg; let ad = 0;
    while (p.h >= HS * 0.5 && ad++ < 5) {
      p.h -= HS; const t = t0 + ad * HS;
      for (let i = 0; i < PU; i++) { const q = i * 3; pelYer(1 - 2 * i / (PU - 1), _q, 0); nokta(k, GOGUS, _q[0], _q[1], _q[2], _q); for (let e = 0; e < 3; e++) { o[q + e] = x[q + e]; x[q + e] = _q[e]; } }
      for (let j = 1; j < PV; j++) for (let i = 0; i < PU; i++) {
        const q = (j * PU + i) * 3, l = (j * PU + max(0, i - 1)) * 3, r = (j * PU + min(PU - 1, i + 1)) * 3, u = ((j - 1) * PU + i) * 3, d = (min(PV - 1, j + 1) * PU + i) * 3, ax = x[r] - x[l], ay = x[r + 1] - x[l + 1], az = x[r + 2] - x[l + 2], bx = x[d] - x[u], by = x[d + 1] - x[u + 1], bz = x[d + 2] - x[u + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1e-6); nx *= nl; ny *= nl; nz *= nl;
        const vx = (x[q] - o[q]) / HS, vy = (x[q + 1] - o[q + 1]) / HS, vz = (x[q + 2] - o[q + 2]) / HS, f1 = t * 3.1 + x[q] * 4.0 + x[q + 1] * 3.2, f2 = t * 5.3 - x[q + 1] * 6.5 + i * 0.8, rx = W[0] - wd * x[q + 2] + tb * (0.7 * sin(f1) + 0.5 * sin(f2 * 1.3 + 1)) - vx, ry = W[1] + tb * 0.45 * sin(f2) - vy, rz = W[2] + wd * x[q] + tb * (0.6 * sin(f2 + 2) + 0.5 * sin(f1 * 0.8)) - vz, dn = (rx * nx + ry * ny + rz * nz) * 4.6;
        const gx = kis(nx * dn + rx * 0.62 - A[0] * 0.55, -60, 60), gy = kis(ny * dn + ry * 0.62 - 7.4 - A[1] * 0.45, -60, 60), gz = kis(nz * dn + rz * 0.62 - A[2] * 0.55, -60, 60); const sx = kis((x[q] - o[q]) * 0.988, -0.09, 0.09), sy = kis((x[q + 1] - o[q + 1]) * 0.988, -0.09, 0.09), sz = kis((x[q + 2] - o[q + 2]) * 0.988, -0.09, 0.09); o[q] = x[q]; o[q + 1] = x[q + 1]; o[q + 2] = x[q + 2]; x[q] += sx + gx * h2; x[q + 1] += sy + gy * h2; x[q + 2] += sz + gz * h2;
      }
      for (let it = 0; it < 5; it++) {
        for (const [a, b, L, s] of p.b) { const i = a * 3, j = b * 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, wa = a < PU ? 0 : 1, wb = b < PU ? 0 : 1; if (!wa && !wb) continue; const g = (l - L) / l * s / (wa + wb) * (l < L ? 0.55 : 1); if (wa) { x[i] += dx * g; x[i + 1] += dy * g; x[i + 2] += dz * g; } if (wb) { x[j] -= dx * g; x[j + 1] -= dy * g; x[j + 2] -= dz * g; } }
        if (it === 1 || it === 4) for (let i = PU; i < PN; i++) { const q = i * 3; for (let n = 0; n < 9; n++) { const c = n * 8, ax = C[c], ay = C[c + 1], az = C[c + 2], bx = C[c + 3] - ax, by = C[c + 4] - ay, bz = C[c + 5] - az, px = x[q] - ax, py = x[q + 1] - ay, pz = x[q + 2] - az, u = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1), ex = px - bx * u, ey = py - by * u, ez = pz - bz * u, l = sqrt(ex * ex + ey * ey + ez * ez) || 1e-6, r = C[c + 6] + (C[c + 7] - C[c + 6]) * u + 0.010; if (l < r) { const g = (r - l) / l; x[q] += ex * g; x[q + 1] += ey * g; x[q + 2] += ez * g; o[q] += (x[q] - o[q]) * 0.25; o[q + 1] += (x[q + 1] - o[q + 1]) * 0.25; o[q + 2] += (x[q + 2] - o[q + 2]) * 0.25; } } }
      }
    }
    pelYaz(k);
  }
  // düğümler dokuya: kenarların dışına birer sıra uzatılır
  function pelYaz(k) {
    const x = k.pel.x, B = k.isk.boneMatrices, al = (i, j, e) => x[(j * PU + i) * 3 + e], S = PU + 2;
    for (let j = -1; j <= PV; j++) for (let i = -1; i <= PU; i++) { const a = kis(i, 0, PU - 1), b = kis(j, 0, PV - 1), a2 = i < 0 ? 1 : i >= PU ? PU - 2 : a, b2 = j < 0 ? 1 : j >= PV ? PV - 2 : b, o = (KC + (j + 1) * S + i + 1) * 4; for (let e = 0; e < 3; e++) B[o + e] = a2 !== a || b2 !== b ? 2 * al(a, b, e) - al(a2, b2, e) : al(a, b, e); }
  }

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
