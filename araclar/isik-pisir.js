// =============================================================
// Evin içindeki ışığı önceden hesaplar (yol izleme): pencereden giren gökyüzü, içeri vuran güneşin duvarlardan sekmesi, lambalar.
// Kullanım: node araclar/isik-pisir.js <gok.json> [örnek=1024] [işçi=18]   →  ../isik-veri.js
// gok.json: deneme sayfasında gokOku() ile alınır. Duvar, mobilya, pencere ya da lamba yerleri değişirse yeniden çalıştırılır.
// =============================================================
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const vm = require('vm'), _c = { console, Math }; vm.createContext(_c); vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'esyalar.js'), 'utf8') + ';this.H = Harita;', _c); const H = _c.H, T1 = H.KAT1_ALT, K1 = H.KAT1, T2 = H.CATI_ALT;
const LN = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
// ahşabın kızıllığı kendi sıcak grisine doğru azalır (d = kalan pay)
const SD = (h, d = 0.8) => { const c = LN(h), l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; return [1.05, 1.0, 0.90].map((k, i) => l * k + (c[i] - l * k) * d); };
const IZGARA = { n: [64, 48, 22], o: [-23.6, -17.6, -4.5], h: [0.75, 0.75, 0.8] };      // x, z, y; ara duvarlar iki örneğin arasına düşer

// ---------- Sahne: oyunun çarpışma kutuları ----------
const K = [];      // [x1,y1,z1,x2,y2,z2, renk|null, gecirgenlik]
const kutu = (x1, y1, z1, x2, y2, z2, renk = null, gec = 0) => K.push([x1, y1, z1, x2, y2, z2, renk, gec]);
const MR = { ahsap: SD('#7a5836'), ahsapUst: SD('#93693f'), ahsapKapak: SD('#6f6250'), koyu: SD('#4f3522'), koyuUst: SD('#5f4128'), mor: LN('#54425f'), morUst: SD('#7a5a42'), morKapak: LN('#54425f'), yesil: LN('#5b755f'), yesilKapak: LN('#5b755f'), kirmizi: LN('#83392c'), kirmiziKapak: LN('#83392c'), buz: LN('#bccacc'), buzKapak: LN('#bccacc'), tas: LN('#978d7c'), tasKoyu: LN('#7f776a'), sandalye: SD('#7a5836'), kasa: SD('#86683f'), odun: SD('#7a5f3e'), toprak: LN('#5a4532'), siva: null, tugla: null };
H.KUTULAR.forEach(q => { if (q.m === 'cim' || q.x1 < -27 || q.x0 > 27 || q.z1 < -22 || q.z0 > 22 || q.y1 < -5.6) return; const tip = q.mob != null ? H.MOB[q.mob].tip : null, ic = Math.abs(q.x0 + q.x1) < 48 && Math.abs(q.z0 + q.z1) < 36; let r = null; if (tip) r = tip === 'firin' && q.m === 'tugla' ? LN('#a07058') : tip === 'somine' && q.m === 'koyu' ? SD('#5a3d25') : MR[q.m] || null; else if (q.m === 'kasa' || q.m === 'odun') r = MR[q.m]; else if (q.m === 'yok' && ic) r = SD('#5b412b'); kutu(q.x0, q.y0, q.z0, q.x1, q.y1, q.z1, r); });
kutu(-1.55, 0, -6.55, 1.55, 1.12, -3.45, LN('#3a3633')); kutu(-1.9, 0, -5.8, 1.9, 1.12, -4.2, LN('#3a3633'));      // kazan

// ---------- Yüzey renkleri ----------
const R_ = { mDuvar: LN('#e3d6ba'), mTas: LN('#a89c88'), mZemin: LN('#8d8474'), mTavan: SD('#7c6046'), lam: SD('#5e4430'), sol: LN('#8c7a8e'), orta: LN('#c3b491'), sag: LN('#8a9a8c'), uZemin: SD('#86634a'), uTavan: SD('#735a42'), bDuvar: LN('#93887a'), bZemin: LN('#6f695e'), bTavan: SD('#52402f'), dam: LN('#a59c8e') }, DISD = [0.34, 0.30, 0.24], CIM = [0.105, 0.125, 0.045];
function renk(px, py, pz, eks, yon, k, c) {      // vurulan noktanın rengi: nokta hangi odaya bakıyorsa onun duvarı
  let r = K[k][6]; if (!r) { const x = px + (eks === 0 ? yon * 0.12 : 0), y = py + (eks === 1 ? yon * 0.12 : 0), z = pz + (eks === 2 ? yon * 0.12 : 0); r = DISD;
    if (y > 13.3) r = R_.dam; else if (Math.abs(x) < 24.05 && Math.abs(z) < 18.05) { if (y < -0.2) r = eks === 1 ? (yon > 0 ? R_.bZemin : R_.bTavan) : R_.bDuvar; else if (y < 6.8) r = eks === 1 ? (yon > 0 ? R_.mZemin : R_.mTavan) : py < 1.12 ? R_.mTas : R_.mDuvar; else r = eks === 1 ? (yon > 0 ? R_.uZemin : R_.uTavan) : py < K1 + 1.1 ? R_.lam : x < -6 ? R_.sol : x > 6 ? R_.sag : R_.orta; } }
  c[0] = r[0]; c[1] = r[1]; c[2] = r[2];
}

// ---------- Hızlı ışın-kutu ağacı ----------
const NK = K.length, B = new Float64Array(NK * 6), GEC = new Float64Array(NK); K.forEach((k, i) => { for (let j = 0; j < 6; j++) B[i * 6 + j] = k[j]; GEC[i] = k[7]; });
const sira = Array.from({ length: NK }, (_, i) => i), DU = [];      // düğüm: [kutu6, sol|-1, sağ, ilk, adet]
(function kur(a, b) { const d = DU.length, k = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; DU.push(null); for (let i = a; i < b; i++) for (let j = 0; j < 3; j++) { k[j] = Math.min(k[j], B[sira[i] * 6 + j]); k[j + 3] = Math.max(k[j + 3], B[sira[i] * 6 + j + 3]); }
  if (b - a <= 3) { DU[d] = [...k, -1, 0, a, b - a]; return d; } let e = 0; for (let j = 1; j < 3; j++) if (k[j + 3] - k[j] > k[e + 3] - k[e]) e = j; const L = sira.slice(a, b).sort((p, q) => B[p * 6 + e] + B[p * 6 + e + 3] - B[q * 6 + e] - B[q * 6 + e + 3]); for (let i = a; i < b; i++) sira[i] = L[i - a]; const m = (a + b) >> 1, s = kur(a, m), g = kur(m, b); DU[d] = [...k, s, g, 0, 0]; return d; })(0, NK);
const ND = DU.length, DB = new Float64Array(ND * 6), DS = new Int32Array(ND * 4); DU.forEach((d, i) => { for (let j = 0; j < 6; j++) DB[i * 6 + j] = d[j]; for (let j = 0; j < 4; j++) DS[i * 4 + j] = d[6 + j]; });
const yig = new Int32Array(64); let vK = -1, vE = 0, vY = 0;      // son vuruş: kutu, eksen, yön
function izle(ox, oy, oz, dx, dy, dz, atla) {      // en yakın kutu; dönüş t (yoksa 1e9)
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let t = 1e9, n = 0; vK = -1; yig[n++] = 0;
  while (n) { const d = yig[--n], b = d * 6; let a0 = (DB[b] - ox) * ix, a1 = (DB[b + 3] - ox) * ix, b0 = (DB[b + 1] - oy) * iy, b1 = (DB[b + 4] - oy) * iy, c0 = (DB[b + 2] - oz) * iz, c1 = (DB[b + 5] - oz) * iz; const g = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), c = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (c < 0 || g > c || g > t) continue;
    const s = d * 4; if (DS[s] >= 0) { yig[n++] = DS[s]; yig[n++] = DS[s + 1]; continue; }
    for (let i = DS[s + 2], son = i + DS[s + 3]; i < son; i++) { const k = sira[i]; if (k === atla) continue; const q = k * 6; a0 = (B[q] - ox) * ix; a1 = (B[q + 3] - ox) * ix; b0 = (B[q + 1] - oy) * iy; b1 = (B[q + 4] - oy) * iy; c0 = (B[q + 2] - oz) * iz; c1 = (B[q + 5] - oz) * iz; const A = Math.min(a0, a1), Bb = Math.min(b0, b1), Cc = Math.min(c0, c1), gi = Math.max(A, Bb, Cc), ci = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (gi > ci || ci < 0 || gi < 1e-5 || gi >= t) continue; t = gi; vK = k; if (gi === A) { vE = 0; vY = dx > 0 ? -1 : 1; } else if (gi === Bb) { vE = 1; vY = dy > 0 ? -1 : 1; } else { vE = 2; vY = dz > 0 ? -1 : 1; } } }
  return t;
}
function gecer(ox, oy, oz, dx, dy, dz, en) {      // gölge ışını: ne kadarı geçiyor (camlardan süzülerek)
  const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let n = 0, G = 1; yig[n++] = 0;
  while (n) { const d = yig[--n], b = d * 6; let a0 = (DB[b] - ox) * ix, a1 = (DB[b + 3] - ox) * ix, b0 = (DB[b + 1] - oy) * iy, b1 = (DB[b + 4] - oy) * iy, c0 = (DB[b + 2] - oz) * iz, c1 = (DB[b + 5] - oz) * iz; const g = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), c = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (c < 0 || g > c || g > en) continue;
    const s = d * 4; if (DS[s] >= 0) { yig[n++] = DS[s]; yig[n++] = DS[s + 1]; continue; }
    for (let i = DS[s + 2], son = i + DS[s + 3]; i < son; i++) { const k = sira[i], q = k * 6; a0 = (B[q] - ox) * ix; a1 = (B[q + 3] - ox) * ix; b0 = (B[q + 1] - oy) * iy; b1 = (B[q + 4] - oy) * iy; c0 = (B[q + 2] - oz) * iz; c1 = (B[q + 5] - oz) * iz; const gi = Math.max(Math.min(a0, a1), Math.min(b0, b1), Math.min(c0, c1)), ci = Math.min(Math.max(a0, a1), Math.max(b0, b1), Math.max(c0, c1)); if (gi > ci || ci < 1e-5 || gi > en || gi < -1e-6 && GEC[k] === 0 && ci < 2e-4) continue; if (gi < 1e-6 && ci < 1e-3) continue; G *= GEC[k]; if (G === 0) return 0; } }
  return G;
}
const icinde = (x, y, z) => { for (let k = 0; k < NK; k++) { const q = k * 6; if (GEC[k] === 0 && x > B[q] - 0.01 && x < B[q + 3] + 0.01 && y > B[q + 1] - 0.01 && y < B[q + 4] + 0.01 && z > B[q + 2] - 0.01 && z < B[q + 5] + 0.01) return true; } return false; };

const LAMBA = []; H.SUS_HEDEF.forEach(s => { if (Math.abs(s.x) > 24 || Math.abs(s.z) > 18) return; if (s.tip === 'fener') { const a = s.ry || 0, dx = Math.sin(a) * 0.32, dz = Math.cos(a) * 0.32; LAMBA.push({ x: s.x + dx, y: s.y + 0.35, z: s.z + dz, I: s.y < 0 ? 1.6 : 2.4 }); } if (s.tip === 'avize') LAMBA.push({ x: s.x, y: s.y + 0.55, z: s.z, I: s.y < 6 ? 7.5 : 5.0 }); });
LAMBA.push({ x: -4, y: -1.35, z: -6, I: 2.6 }, { x: 0, y: 0.85, z: -16.55, I: 9.0 }, { x: 18, y: 1.45, z: -14.25, I: 4.0 }, { x: 1.75, y: 0.32, z: -3.2, I: 0.7 }, { x: -1.75, y: 0.32, z: -6.8, I: 0.7 }); if (isMainThread) console.log('lamba', LAMBA.length);
const W3 = [0.30, 0.59, 0.11];

if (isMainThread) {
  const gok = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), ornek = +(process.argv[3] || 1024), saat = Object.keys(gok.saat).filter(a => a !== 'ogle'), [nx, nz, ny] = IZGARA.n, N = nx * ny * nz, is = Math.max(1, Math.min(+(process.argv[4] || 18), os.cpus().length - 2)), t0 = Date.now();
  const paylas = new SharedArrayBuffer(N * (saat.length * 6 + 5) * 4), sayac = new SharedArrayBuffer(4), R = new Float32Array(paylas); let biten = 0; console.log('kutu', NK, 'nokta', N, 'örnek', ornek, 'iş', is);
  for (let i = 0; i < is; i++) new Worker(__filename, { workerData: { gok, ornek, paylas, sayac, tohum: i + 1 } }).on('exit', () => { if (++biten === is) bitir(); }).on('error', e => { console.error(e); process.exit(1); });
  function bitir() {
    const g = saat.length * 6 + 5, ok = new Uint8Array(N); let ds = 0; for (let i = 0; i < N; i++) { ok[i] = R[i * g + g - 1] > 0 ? 1 : 0; if (!ok[i]) ds++; } const gecerli = ok.slice();
    // duvar/eşya içinde kalan noktalar: aynı oda tarafındaki komşularından doldurulur
    const cift = (a, b, p) => (a === p && b === p + 1) || (a === p + 1 && b === p), yan = (a, b, e, kat) => e === 0 ? !(kat > 14 && (cift(a, b, 23) || cift(a, b, 39))) : e === 1 ? true : !(cift(a, b, 5) || cift(a, b, 14));
    for (let tur = 0; tur < 12; tur++) { const yeni = []; for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { const i = (y * nz + z) * nx + x; if (ok[i]) continue; const t = new Float64Array(g - 1); let n = 0; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { const X = x + a, Z = z + b, Yy = y + c; if (X < 0 || Z < 0 || Yy < 0 || X >= nx || Z >= nz || Yy >= ny || (a && !yan(x, X, 0, y)) || (b && !yan(z, Z, 1, y)) || (c && !yan(y, Yy, 2, y))) return; const j = (Yy * nz + Z) * nx + X; if (!ok[j]) return; n++; for (let k = 0; k < g - 1; k++) t[k] += R[j * g + k]; }); if (n) yeni.push([i, t.map(v => v / n)]); } if (!yeni.length) break; yeni.forEach(([i, t]) => { for (let k = 0; k < g - 1; k++) R[i * g + k] = t[k]; ok[i] = 1; }); }
    // hafif pürüz giderme (duvarı aşmadan)
    const R2 = new Float32Array(R); for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { const i = (y * nz + z) * nx + x; for (let k = 0; k < g - 1; k++) { let t = R[i * g + k] * 3, n = 3; [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { const X = x + a, Z = z + b, Yy = y + c; if (X < 0 || Z < 0 || Yy < 0 || X >= nx || Z >= nz || Yy >= ny || (a && !yan(x, X, 0, y)) || (b && !yan(z, Z, 1, y)) || (c && !yan(y, Yy, 2, y))) return; t += R[((Yy * nz + Z) * nx + X) * g + k]; n++; }); R2[i * g + k] = t / n; } }
    const b64 = u => Buffer.from(u.buffer, u.byteOffset, u.length).toString('base64'), b8 = v => Math.max(0, Math.min(255, Math.round(v * 255))), icMi = i => gecerli[i] === 1, S = {}, ozet = {};
    const olcek = d => { const L = d.filter((v, i) => icMi(i)).sort((a, b) => a - b); return L[Math.floor(L.length * 0.998)] || 1; };
    saat.forEach((ad, s) => { const L = Array.from({ length: N }, (_, i) => (R2[i * g + s * 6] * W3[0] + R2[i * g + s * 6 + 1] * W3[1] + R2[i * g + s * 6 + 2] * W3[2]) / 4), k = olcek(L), A = new Uint8Array(N * 4), hx = nx / 2, hz = nz / 2, hy = ny / 2, Cr = new Uint8Array(hx * hz * hy * 3);
      for (let i = 0; i < N; i++) { const f = 4 * L[i] || 1; for (let j = 0; j < 3; j++) A[i * 4 + j] = b8(R2[i * g + s * 6 + 3 + j] / f * 0.5 + 0.5); A[i * 4 + 3] = b8(Math.sqrt(Math.min(1, L[i] / k))); }
      for (let y = 0; y < hy; y++) for (let z = 0; z < hz; z++) for (let x = 0; x < hx; x++) { const t = [0, 0, 0]; for (let q = 0; q < 8; q++) { const i = ((y * 2 + (q >> 2)) * nz + z * 2 + ((q >> 1) & 1)) * nx + x * 2 + (q & 1); for (let j = 0; j < 3; j++) t[j] += R2[i * g + s * 6 + j]; } const l = (t[0] * W3[0] + t[1] * W3[1] + t[2] * W3[2]) || 1; for (let j = 0; j < 3; j++) Cr[((y * hz + z) * hx + x) * 3 + j] = b8(t[j] / l / 3); }
      const ic = L.filter((v, i) => icMi(i)); ozet[ad] = { olcek: +k.toFixed(3), ort: +(ic.reduce((a, b) => a + b, 0) / ic.length).toFixed(3) }; S[ad] = { k: +k.toPrecision(5), a: b64(A), c: b64(Cr) }; });
    { const q = saat.length * 6, L = Array.from({ length: N }, (_, i) => R2[i * g + q] / 4), k = olcek(L), A = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const f = 4 * L[i] || 1; for (let j = 0; j < 3; j++) A[i * 4 + j] = b8(R2[i * g + q + 1 + j] / f * 0.5 + 0.5); A[i * 4 + 3] = b8(Math.sqrt(Math.min(1, L[i] / k))); } S.lamba = { k: +k.toPrecision(5), a: b64(A) }; ozet.lamba = +k.toFixed(3); }
    const y = path.join(__dirname, '..', 'isik-veri.js'); fs.writeFileSync(y, `// Evin içindeki ışık: araclar/isik-pisir.js hesapladı (elle değiştirme). Her nokta için: ışığın geldiği yön + şiddet, renk.\nconst ISIK_VERI = ${JSON.stringify({ ...IZGARA, saat: S })};\n`); console.log('katı nokta', ds, JSON.stringify(ozet), Math.round(fs.statSync(y).size / 1024) + ' KB', ((Date.now() - t0) / 1000).toFixed(1) + ' sn');
  }
} else {
  const { gok, ornek, paylas, sayac, tohum } = workerData, saat = Object.keys(gok.saat).filter(a => a !== 'ogle').map(a => gok.saat[a]), NS = saat.length, g = NS * 6 + 5, R = new Float32Array(paylas), S = new Int32Array(sayac), [nx, nz, ny] = IZGARA.n, N = nx * ny * nz, GW = gok.w, GH = gok.h, GR = saat.map(s => Float32Array.from(s.renk));
  let r0 = (tohum * 2654435761) >>> 0; const rnd = () => { r0 ^= r0 << 13; r0 >>>= 0; r0 ^= r0 >>> 17; r0 ^= r0 << 5; r0 >>>= 0; return r0 / 4294967296; };
  const gokI = (dx, dy, dz) => { let u = Math.floor((Math.atan2(dx, dz) / (2 * Math.PI) + 0.5) * GW), v = Math.floor(Math.sqrt(Math.max(0, Math.asin(Math.max(-1, Math.min(1, dy))) + 0.06) / (Math.PI / 2 + 0.06)) * GH); u = ((u % GW) + GW) % GW; v = Math.min(GH - 1, Math.max(1, v)); return (v * GW + u) * 3; };
  const c = [0, 0, 0], ph = new Float64Array(NS * 3), f = new Float64Array(NS * 3), Ls = new Float64Array(NS * 3), ALT = Math.PI * (3 - Math.sqrt(5));
  for (;;) {
    const i = Atomics.add(S, 0, 1); if (i >= N) break; const x = IZGARA.o[0] + (i % nx) * IZGARA.h[0], z = IZGARA.o[1] + (Math.floor(i / nx) % nz) * IZGARA.h[1], y = IZGARA.o[2] + Math.floor(i / nx / nz) * IZGARA.h[2]; if (icinde(x, y, z)) { R[i * g + g - 1] = 0; continue; }
    ph.fill(0); f.fill(0); let lp = 0, lx = 0, ly = 0, lz = 0; const a1 = rnd() * 6.283185, cz = rnd() * 2 - 1, sz = Math.sqrt(1 - cz * cz), a2 = rnd() * 6.283185, ux = Math.cos(a1) * sz, uy = cz, uz = Math.sin(a1) * sz, ca = Math.cos(a2), sa = Math.sin(a2), w = 4 * Math.PI / ornek;
    for (let s = 0; s < ornek; s++) {
      // küreye eşit yayılmış yönler, her noktada rastgele döndürülmüş
      const h = 1 - (2 * s + 1) / ornek, q = Math.sqrt(1 - h * h), an = s * ALT, vx = Math.cos(an) * q, vy = h, vz = Math.sin(an) * q, dt = (ux * vx + uy * vy + uz * vz) * (1 - ca); let dx = vx * ca + (uy * vz - uz * vy) * sa + ux * dt, dy = vy * ca + (uz * vx - ux * vz) * sa + uy * dt, dz = vz * ca + (ux * vy - uy * vx) * sa + uz * dt;
      const Dx = dx, Dy = dy, Dz = dz; let ox = x, oy = y, oz = z, t0 = 1, t1 = 1, t2 = 1, ll = 0; Ls.fill(0); let atla = -1;
      for (let b = 0, cam = 0; b < 7 && cam < 8;) {
        const t = izle(ox, oy, oz, dx, dy, dz, atla); let e, yn, k = vK, zemin = false; if (dy < 0 && oy > 0 && -oy / dy < t) { const q = -oy / dy, gx = ox + dx * q, gz = oz + dz * q; if (Math.abs(gx) > 24.4 || Math.abs(gz) > 18.4) zemin = true; }
        if (!zemin && k < 0) { const I = gokI(dx, dy, dz); for (let j = 0; j < NS; j++) { const G = GR[j]; Ls[j * 3] += t0 * G[I]; Ls[j * 3 + 1] += t1 * G[I + 1]; Ls[j * 3 + 2] += t2 * G[I + 2]; } break; }
        const T = zemin ? -oy / dy : t, hx = ox + dx * T, hy = oy + dy * T, hz = oz + dz * T; if (!zemin && GEC[k] > 0) { t0 *= GEC[k]; t1 *= GEC[k]; t2 *= GEC[k]; ox = hx; oy = hy; oz = hz; atla = k; cam++; continue; }
        if (zemin) { e = 1; yn = 1; c[0] = CIM[0]; c[1] = CIM[1]; c[2] = CIM[2]; } else { e = vE; yn = vY; renk(hx, hy, hz, e, yn, k, c); } atla = -1; const px = hx + (e === 0 ? yn * 1e-3 : 0), py = hy + (e === 1 ? yn * 1e-3 : 0), pz = hz + (e === 2 ? yn * 1e-3 : 0);
        t0 *= c[0]; t1 *= c[1]; t2 *= c[2];
        for (let j = 0; j < NS; j++) { const Y = saat[j].yon, G = saat[j].gunes, nl = (e === 0 ? Y[0] : e === 1 ? Y[1] : Y[2]) * yn; if (nl <= 0) continue; const v = gecer(px, py, pz, Y[0], Y[1], Y[2], 1e9); if (v > 0) { const m = v * nl / Math.PI; Ls[j * 3] += t0 * G[0] * m; Ls[j * 3 + 1] += t1 * G[1] * m; Ls[j * 3 + 2] += t2 * G[2] * m; } }
        if (px > -24.1 && px < 24.1 && pz > -18.1 && pz < 18.1 && py < T2) { const l = LAMBA[Math.floor(rnd() * LAMBA.length)], ax = l.x - px, ay = l.y - py, az = l.z - pz, d2 = ax * ax + ay * ay + az * az, d = Math.sqrt(d2), nl = (e === 0 ? ax : e === 1 ? ay : az) * yn / d; if (nl > 0) { const v = gecer(px, py, pz, ax / d, ay / d, az / d, d - 0.05); if (v > 0) ll += (t0 * 0.42 + t1 * 0.5 + t2 * 0.08) * l.I * LAMBA.length * nl * v / (d2 + 0.9) / Math.PI; } }
        b++; const mt = Math.max(t0, t1, t2); if (b > 2) { const p = Math.min(0.95, mt * 1.6); if (rnd() > p) break; t0 /= p; t1 /= p; t2 /= p; }
        const u1 = rnd(), u2 = rnd() * 6.283185, r = Math.sqrt(u1), nn = Math.sqrt(1 - u1) * yn, a = Math.cos(u2) * r, bb = Math.sin(u2) * r; if (e === 0) { dx = nn; dy = a; dz = bb; } else if (e === 1) { dx = a; dy = nn; dz = bb; } else { dx = a; dy = bb; dz = nn; } ox = px; oy = py; oz = pz;
      }
      for (let j = 0; j < NS; j++) { const A = Math.min(Ls[j * 3], 25) * w, Bb = Math.min(Ls[j * 3 + 1], 25) * w, Cc = Math.min(Ls[j * 3 + 2], 25) * w, L = A * W3[0] + Bb * W3[1] + Cc * W3[2]; ph[j * 3] += A; ph[j * 3 + 1] += Bb; ph[j * 3 + 2] += Cc; f[j * 3] += L * Dx; f[j * 3 + 1] += L * Dy; f[j * 3 + 2] += L * Dz; }
      const L = Math.min(ll, 6) * w; lp += L; lx += L * Dx; ly += L * Dy; lz += L * Dz;
    }
    for (const l of LAMBA) { const ax = l.x - x, ay = l.y - y, az = l.z - z, d2 = Math.max(0.02, ax * ax + ay * ay + az * az), d = Math.sqrt(d2), v = gecer(x, y, z, ax / d, ay / d, az / d, d - 0.05); if (v > 0) { const q = l.I * v / (d2 + 0.9);      // lambanın dibi patlamasın: yumuşak tepe
      lp += q; lx += q * ax / d; ly += q * ay / d; lz += q * az / d; } }
    const o = i * g; for (let j = 0; j < NS; j++) for (let q = 0; q < 3; q++) { R[o + j * 6 + q] = ph[j * 3 + q]; R[o + j * 6 + 3 + q] = f[j * 3 + q]; } R[o + NS * 6] = lp; R[o + NS * 6 + 1] = lx; R[o + NS * 6 + 2] = ly; R[o + NS * 6 + 3] = lz; R[o + g - 1] = 1;
  }
  parentPort.close();
}
