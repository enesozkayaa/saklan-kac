// =============================================================
// SaklanKaç - DOĞA: çimen, toprak patikalar, canlı ot, kır çiçekleri, konağı saran orman ve uzak tepeler.
// Hepsi kodla üretilir; ot bitmeyen yerler esyalar.js'teki çarpışma kutularından okunur.
// =============================================================

const Doga = (() => {
  const T = THREE, { floor, abs, min, max, hypot, sin, cos, sqrt, pow, PI } = Math, IKI = PI * 2;
  const { yer } = Sekil; let M = {};
  const E0 = Harita.EV, yerde = Harita.KUTULAR.filter(k => k.y0 < 0.3 && k.y1 > 0.04 && k.m !== 'cim' && (k.x1 < E0.x0 || k.x0 > E0.x1 || k.z1 < E0.z0 || k.z0 > E0.z1 - 0.01) && k.x1 - k.x0 < 40).map(k => ({ x1: k.x0, x2: k.x1, z1: k.z0, z2: k.z1, tur: k.m }));
  const D = { EV: { x1: E0.x0, x2: E0.x1, z1: E0.z0, z2: E0.z1 }, evIcinde: (x, z) => x > E0.x0 && x < E0.x1 && z > E0.z0 && z < E0.z1, misirda: () => false, KUTULAR: [yerde], DAIRELER: [Harita.DAIRELER.filter(d => d.y0 < 0.3 && d.y1 > 0.1 && d.m !== 'kazan' && !(d.m === 'yok' && d.z < 20)).map(d => ({ x: d.x, z: d.z, r: d.r, tur: d.m }))] };
  const KOY = [];
  const yum = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };

  // ---------- Yaprak, dal ve rüzgâr araçları (kardeş oyunun doğa modülünden) ----------
  const TAB = (() => { const r = Sekil.rastgele(77), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
  function g2(x, y) {
    const X = floor(x), Y = floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = X & 255, b = (X + 1) & 255, c = (Y & 255) << 8, d = ((Y + 1) & 255) << 8;
    const p = TAB[a + c], q = TAB[b + c], r = TAB[a + d], s = TAB[b + d]; return p + (q - p) * u + (r - p + (p - q - r + s) * u) * v;
  }
  // Dışarıda duran her şeyin listesi: sahne.js, evin içinden görünmeyenleri çizdirmez. r: yerdeki dikdörtgeni [x1, z1, x2, z2] (null: her yerde)
  // sabit: 1 gölgesi saklanır · 2 yakında her karede çizilir (rüzgârda sallanır), uzak haritada saklanır · 0 gölgesiz
  const DISARI = [];
  function disari(o, r, sabit) { if (sabit) o.userData.sabit = sabit; const e = { o, L: [o], r, uz: 0, acik: true }; DISARI.push(e); return e; }
  function kutu2(g) { g.computeBoundingBox(); const b = g.boundingBox; return [b.min.x, b.min.z, b.max.x, b.max.z]; }
  const bolge = (x, y, z) => x > 18 && x < 32 && z > -1 && z < 13.6 ? 'bo' + (x < 25 ? 0 : 1) + (z < 6.4 ? 0 : 1) : abs(x) > 56 || z > 58 || z < -62 ? 'uzak' : z < -11.5 ? (x < 0 ? 'kb' : 'kd') : z > 21 ? (x < 0 ? 'gb' : 'gd') : x < 0 ? 'b' : 'd';
  class Ag {
    constructor(ekBoy = 0) { this.p = []; this.n = []; this.u = []; this.c = []; this.e = []; this.eb = ekBoy; this.i = [[], [], [], []]; this.s = 0; }
    k(x, y, z, nx, ny, nz, u, v, r, g, b, e0 = 0, e1 = 0, e2 = 0) {
      this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(r, g, b);
      if (this.eb === 1) this.e.push(e0); else if (this.eb === 3) this.e.push(e0, e1, e2); return this.s++;
    }
    uc(kv, a, b, c) { this.i[kv].push(a, b, c); }
    // Yaprak/ot kartı: merkez, yarım en vektörü, yarım boy vektörü, doku karesi, ışık normali, renk, sallanma (alt, üst)
    kart(kv, x, y, z, ex, ey, ez, fx, fy, fz, uv, nx, ny, nz, r, g, b, s0, s1, yuvarla = 0.3, alt = 1) {
      const a = this.s, L = 1 / (hypot(ex, ey, ez) || 1), M = 1 / (hypot(fx, fy, fz) || 1), q = yuvarla;
      for (let i = 0; i < 4; i++) {
        const u = i === 1 || i === 2 ? 1 : -1, v = i > 1 ? 1 : -1; let mx = nx + (ex * L * u + fx * M * v) * q, my = ny + (ey * L * u + fy * M * v) * q, mz = nz + (ez * L * u + fz * M * v) * q; const l = 1 / (hypot(mx, my, mz) || 1);
        this.k(x + ex * u + fx * v, y + ey * u + fy * v, z + ez * u + fz * v, mx * l, my * l, mz * l, u > 0 ? uv[2] : uv[0], v > 0 ? uv[3] : uv[1], v > 0 ? r : r * alt, v > 0 ? g : g * alt, v > 0 ? b : b * alt, v > 0 ? s1 : s0);
      }
      this.i[kv].push(a, a + 1, a + 2, a, a + 2, a + 3);
    }
    geo(ad) {
      const g = new T.BufferGeometry(), I = this.i, say = I[0].length + I[1].length + I[2].length + I[3].length, d = this.s > 65535 ? new Uint32Array(say) : new Uint16Array(say); let o = 0; const kd = [];
      for (let k = 0; k < 4; k++) { d.set(I[k], o); o += I[k].length; kd.push(o); }
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3));
      if (this.eb) g.setAttribute(ad, new T.BufferAttribute(new Float32Array(this.e), this.eb));
      g.setIndex(new T.BufferAttribute(d, 1)); g.userData.kademe = kd; return g;
    }
  }
  // Dal / gövde: noktalar [x, y, z, yarıçap]; kok: dipte kök kabarması

  // ================= Zemin: çayır + çiğnenmiş toprak yollar =================
  const YOL = [[0, 19, 0, 37, 1.35], [0, 33, -6, 36, 0.6], [0, 26.5, 14, 32.4, 0.7], [14, 32.4, 27, 32, 0.85], [-28, 6, -25.8, 6.4, 0.75], [-25.8, 6.4, -25.6, 20.6, 0.6], [-25.6, 20.6, -1, 22.2, 0.75], [-25.8, 20.8, -32.4, 19.6, 0.55], [-13, 22.4, -13, 33.2, 0.55], [-21.2, 28, -4.6, 28, 0.6], [25.8, -19.6, 25.8, 21, 0.5], [0, 22.2, 25.8, 21, 0.6], [-25.8, -19.8, 25.8, -19.8, 0.45], [-13, 33.2, -7.6, 35.4, 0.5], [-26, 40, -31, 38, 0.3]];
  const ALAN = [[0, 20.2, 4.4, 1.5], [0, 39.3, 3.2, 2.7], [-6, 36, 1.9, 1.9], [30, 32, 4.4, 4.0], [-35, 19.5, 2.6, 2.0]];      // [x, z, yarım en, yarım boy]
  const yolUz = (x, z) => { let m = 99; for (const [a, b, c, d, r] of YOL) { const qx = x - a, qz = z - b, ex = c - a, ez = d - b, t = max(0, min(1, (qx * ex + qz * ez) / (ex * ex + ez * ez))); m = min(m, hypot(qx - ex * t, qz - ez * t) - r); } for (const [a, b, w, h] of ALAN) { const dx = abs(x - a) - w, dz = abs(z - b) - h; m = min(m, hypot(max(dx, 0), max(dz, 0)) + min(max(dx, dz), 0)); } return m; };
  const dolu = (x, z, p = 0.4) => D.evIcinde(x, z) || D.misirda(x, z) || D.KUTULAR[0].some(k => k.tur !== 'cit' && x > k.x1 - p && x < k.x2 + p && z > k.z1 - p && z < k.z2 + p) || D.DAIRELER[0].some(d => hypot(x - d.x, z - d.z) < d.r + p) ;
  function zeminGeo(x1, x2, z1, z2, n, y) { const P = [], N = [], U = [], C = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, z = z1 + (z2 - z1) * j / n; P.push(x, y, z); N.push(0, 1, 0); U.push(x, -z); C.push(1, 1, 1); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, c, b, b, c, d); } const g = Sekil.geoYap(P, N, U, I); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); return g; }
  // Tek harita, iki iş: R yol (1 = çıplak toprak), G ot boyu, B kuruluk. 120 × 120 m
  const HB = 120, HN = 512; let otHarita = null;
  function haritaYap() {
    const V = new Uint8Array(HN * HN * 4), px = HB / HN, duv = [[D.EV.x1, D.EV.z1, D.EV.x2, D.EV.z2], [-40.4, -22.4, -39.8, 44.4], [39.8, -22.4, 40.4, 44.4], [-40.4, 43.8, 40.4, 44.4], [-40.4, -22.4, 40.4, -21.8]], uz = (x, z, q) => hypot(max(q[0] - x, 0, x - q[2]), max(q[1] - z, 0, z - q[3]));
    for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
      const x = (i + 0.5) * px - HB / 2, z = (j + 0.5) * px - HB / 2, q = (j * HN + i) * 4, n1 = g2(x * 0.75 + 31, z * 0.75 + 17), n2 = g2(x * 2.3 + 5, z * 2.3 + 71), n3 = g2(x * 0.17 + 3, z * 0.17 + 9), m = yolUz(x, z) + (n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.5;
      const yol = 1 - yum(-0.35, 0.55, m), d = min(...duv.map(e => uz(x, z, e))); let boy = 0.13 + 0.17 * n3 + 0.10 * n1; if (hypot(x, z - 26) < 26) boy *= 0.72; boy += 0.36 * Math.exp(-d / 0.5) * (0.4 + n2); D.DAIRELER[0].forEach(e => { const u = hypot(x - e.x, z - e.z) - e.r; if (u < 1.6) boy += 0.34 * Math.exp(-max(0, u) / 0.35); }); if (abs(z) > 48 || abs(x) > 48) boy += 0.25 * n1; if (max(abs(x), abs(z)) > 33) boy *= 1.2;
      const ic = dolu(x, z, -0.02) && !D.misirda(x, z); boy = ic ? 0 : boy * (1 - yum(0.12, 0.70, yol)); if (max(abs(x), abs(z - 11)) > 46) boy *= 1.5; V[q] = yol * 255; V[q + 1] = min(255, boy * 255); V[q + 2] = 255 * min(1, max(0, 0.16 + (n3 - 0.45) * 1.3 + (n1 - 0.5) * 0.35)); V[q + 3] = 255;
    }
    const t = new T.DataTexture(V, HN, HN, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; t.userData.paylasimli = true; otHarita = { t, V, oku(x, z) { const i = floor((x + HB / 2) / px), j = floor((z + HB / 2) / px); if (i < 0 || j < 0 || i >= HN || j >= HN) return [0, 0.2, 0.3]; const q = (j * HN + i) * 4; return [V[q] / 255, V[q + 1] / 255, V[q + 2] / 255]; } }; return otHarita;
  }
  const HARITA = { value: null };
  function zemin(scene) {
    haritaYap(); HARITA.value = otHarita.t; const ekle = m => { const e = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { e?.call(m, sh, r); sh.uniforms.zOtH = HARITA; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D zOtH;'); }; m.defines.ZACIK = 1; return m; };
    const cim = M.cimen = ekle(Doku.mat('cayir', { kose: true, normal: 0.9, anahtar: 'kumescim', boya: '{ vec4 zc = texture2D( zGurultu, zdp.xz * 0.043 ), ze = texture2D( zGurultu, zdp.xz * 0.0113 + 0.3 ), zh = texture2D( zOtH, zdp.xz / 120.0 + 0.5 ); float zq = clamp( zh.b * 1.5 - 0.15 + ( zc.g - 0.5 ) * 0.5, 0.0, 1.0 ); diffuseColor.rgb *= mix( vec3( 0.88, 1.02, 0.95 ), vec3( 1.42, 1.16, 1.05 ), zq ) * ( 0.72 + 0.56 * ze.r ) * ( 0.80 + 0.40 * zc.r ); }' })); cim.defines.ZOTLU = 1;
    const top = M.toprakY = ekle(Doku.mat('yol', { kose: true, normal: 1, anahtar: 'kumesyol', boya: '{ vec2 p = zdp.xz; float m = texture2D( zOtH, p / 120.0 + 0.5 ).r; vec4 zc = texture2D( zGurultu, p * 0.09 ), ze = texture2D( zGurultu, p * 0.71 ), zf = texture2D( zGurultu, p * 0.017 ); m += ( ze.b - 0.5 ) * 0.42 + ( texture2D( zGurultu, p * 2.7 ).g - 0.5 ) * 0.30; diffuseColor.a = smoothstep( 0.30, 0.62, m ); diffuseColor.rgb *= ( 0.68 + 0.50 * zc.b ) * ( 0.82 + 0.36 * zf.r ); if ( diffuseColor.a < 0.02 ) discard; }' }));
    top.transparent = true; top.depthWrite = false; top.polygonOffset = true; top.polygonOffsetFactor = -2; top.polygonOffsetUnits = -2;
    const PG = [[-120, 120, -120, D.EV.z1 + 0.1, 8], [-120, 120, D.EV.z2 - 0.1, 120, 8], [-120, D.EV.x1 + 0.1, D.EV.z1 + 0.1, D.EV.z2 - 0.1, 4], [D.EV.x2 - 0.1, 120, D.EV.z1 + 0.1, D.EV.z2 - 0.1, 4]].map(q => zeminGeo(q[0], q[1], q[2], q[3], q[4], 0)), YP = new Sekil.Yapi(); PG.forEach(g => YP.ekle(g, null, null)); const a = new T.Mesh(YP.bitir(), cim); a.receiveShadow = true; a.matrixAutoUpdate = false; scene.add(a); disari(a, null, 0);
    // toprak yalnız yol olan 5 m'lik karelere serilir (ekranın kalanı boşuna boyanmasın)
    const P = [], N = [], U = [], C = [], I = [], K = 5; for (let x = -HB / 2; x < HB / 2; x += K) for (let z = -HB / 2; z < HB / 2; z += K) { let v = 0; for (let i = 0; i <= 10 && !v; i++) for (let j = 0; j <= 10; j++) if (otHarita.oku(min(59.9, x + i * K / 10), min(59.9, z + j * K / 10))[0] > 0.05) { v = 1; break; } if (!v) continue; const q = P.length / 3; [[0, K], [K, K], [K, 0], [0, 0]].forEach(([p, s]) => { P.push(x + p, 0.006, z + s); N.push(0, 1, 0); U.push(x + p, -z - s); C.push(1, 1, 1); }); I.push(q, q + 1, q + 2, q, q + 2, q + 3); }
    const g = Sekil.geoYap(P, N, U, I); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); const b = new T.Mesh(g, top); b.receiveShadow = true; b.matrixAutoUpdate = false; b.renderOrder = 1; scene.add(b); disari(b, null, 0); tepeler(scene);
  }
  // Uzaktaki tepeler: ekili tarlalar, çalı çitler, zeytinlikler, tepeye doğru orman
  const tepeY = (x, z) => { const R = hypot(x, z), q = max(0, (R - 96) / 480), t = Math.atan2(z, x); if (q <= 0) return -0.5; return -0.5 + 118 * pow(min(1, q), 1.55) * (0.22 + 1.25 * pow(g2(cos(t) * 2.7 + 9 + q * 0.6, sin(t) * 2.7 + 9 + q * 1.1), 1.2)) + 15 * yum(0, 0.35, q) * (g2(x * 0.021 + 7, z * 0.021 + 3) - 0.28) + 4 * min(1, q * 4) * g2(x * 0.06, z * 0.06); };
  const fr1 = v => v - floor(v), th = (x, y) => { let a = fr1(x * 0.1031), b = fr1(y * 0.1031), c = a; const q = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += q; b += q; c += q; return fr1((a + b) * c); }, tg = (x, y) => { const X = floor(x), Y = floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const p = th(X, Y), q = th(X + 1, Y), s = th(X, Y + 1), t = th(X + 1, Y + 1); return p + (q - p) * u + (s + (t - s) * u - p - (q - p) * u) * v; };
  const tarla = (x, z) => { const a = x + (tg(x * 0.02, z * 0.02) - 0.5) * 34, b = z + (tg(x * 0.02 + 40, z * 0.02 + 40) - 0.5) * 34, u = (a * 0.88 + b * 0.47) / 58, v = (b * 0.88 - a * 0.47) / 36, id = [floor(u), floor(v)], f = [u - id[0], v - id[1]]; return { id, f, h2: th(id[0] + 19, id[1] + 19), kn: min(min(f[0], 1 - f[0]) * 58, min(f[1], 1 - f[1]) * 36) }; };
  // Tepe ağaçlarının yere düşen gölgeleri: güneş yer değiştirince yeniden boyanır (640 × 640 m)
  const TGB = 640, TGOLGE = { value: null }, tgYon = new T.Vector3(); let tgKv = null, tgLeke = null;
  function tepeGolge() {
    const y = Gorsel.ORTAK.zGunYon.value; if (!TGOLGE.value || tgYon.distanceToSquared(y) < 1e-4 || !TEPEL.length) return; tgYon.copy(y); const n = tgKv.width, c = tgKv.getContext('2d'), o = n / TGB, cot = min(4.5, hypot(y.x, y.z) / max(0.08, y.y)), a = Math.atan2(-y.z, -y.x); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, n, n); c.globalCompositeOperation = 'lighter';
    for (const [ad, x, z, s] of TEPEL) { if (abs(x) > TGB / 2 || abs(z) > TGB / 2) continue; const v = Agac.turler[ad], h = v.ust * s, w = v.yan * s * 0.92, u = h * 0.56 * cot; c.setTransform(1, 0, 0, 1, (x + TGB / 2) * o, (z + TGB / 2) * o); c.rotate(a); c.drawImage(tgLeke, (u - w - h * 0.30 * cot) * o, -w * o, (w + h * 0.30 * cot) * 2 * o, w * 2 * o); } TGOLGE.value.needsUpdate = true;
  }
  function tepeler(scene) {
    tgKv = document.createElement('canvas'); tgKv.width = tgKv.height = Gorsel.A.doku >= 1024 ? 1024 : 512; tgLeke = document.createElement('canvas'); tgLeke.width = tgLeke.height = 64; { const c = tgLeke.getContext('2d'), g = c.createRadialGradient(32, 32, 6, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.62, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); } const tt = new T.CanvasTexture(tgKv); tt.flipY = false; tt.anisotropy = 4; TGOLGE.value = tt;
    const P = [], N = [], U = [], C = [], I = [], n = 160, k = 26; for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) { const t = i / n * IKI, q = pow(j / k, 1.5), R = 94 + q * 480, x = cos(t) * R, z = sin(t) * R, h = j ? tepeY(x, z) : -0.6; P.push(x, h, z); N.push(0, 1, 0); U.push(x, z); C.push(q, min(1, max(0, (h - 14) / 40)), 0); }
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + 1, r = p + n + 1, s = r + 1; I.push(p, q, r, q, s, r); } const g = Sekil.geoYap(P, N, U, I); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }); m.defines = { ...m.defines, ZACIK: 1, ZTAC: 1 }; m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); sh.uniforms.zTepeG = TGOLGE; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTp; uniform sampler2D zTepeG; float zTacG = 1.0; float th( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float tg( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( th( i ), th( i + vec2( 1, 0 ) ), f.x ), mix( th( i + vec2( 0, 1 ) ), th( i + vec2( 1, 1 ) ), f.x ), f.y ); }`)
        .replace('#include <color_fragment>', `
	{ vec2 p = vTp.xz + ( vec2( tg( vTp.xz * 0.02 ), tg( vTp.xz * 0.02 + 40.0 ) ) - 0.5 ) * 34.0; vec2 g = vec2( p.x * 0.88 + p.y * 0.47, p.y * 0.88 - p.x * 0.47 ) / vec2( 58.0, 36.0 ), id = floor( g ), f = fract( g ); id.x += 0.0; float h = th( id + 3.0 ), h2 = th( id + 19.0 ), n = tg( vTp.xz * 0.35 ), n2 = tg( vTp.xz * 0.055 + 9.0 );
	  vec3 c = h < 0.30 ? vec3( 0.40, 0.30, 0.115 ) : h < 0.52 ? vec3( 0.115, 0.150, 0.045 ) : h < 0.68 ? vec3( 0.185, 0.125, 0.078 ) : h < 0.86 ? vec3( 0.165, 0.180, 0.060 ) : vec3( 0.27, 0.235, 0.095 );
	  float cz = sin( ( h2 < 0.5 ? g.x * 58.0 : g.y * 36.0 ) * 2.6 ); c *= 1.0 + 0.10 * cz * smoothstep( 420.0, 120.0, length( vTp.xz ) ); c *= 0.80 + 0.36 * n + 0.12 * h2;
	  float kn = min( min( f.x, 1.0 - f.x ) * 58.0, min( f.y, 1.0 - f.y ) * 36.0 ), cit = smoothstep( 2.6, 1.2, kn + ( n - 0.5 ) * 2.6 ) * step( 0.25, th( id * 1.7 + floor( f * 5.0 ) ) ); c = mix( c, vec3( 0.045, 0.062, 0.022 ) * ( 0.6 + 0.8 * n ), cit );
	  float orm = smoothstep( 0.25, 0.60, vColor.g + ( n2 - 0.5 ) * 0.9 ); c = mix( c, vec3( 0.082, 0.088, 0.036 ) * ( 0.55 + 0.9 * n ) * ( 0.7 + 0.6 * n2 ), orm * 0.92 ); c = mix( c, vec3( 0.150, 0.165, 0.055 ) * ( 0.75 + 0.5 * n ), smoothstep( 0.012, 0.0, vColor.r ) );
	  vec2 zgk = vTp.xz / 640.0 + 0.5; float zgi = step( abs( zgk.x - 0.5 ), 0.499 ) * step( abs( zgk.y - 0.5 ), 0.499 ); zTacG = 1.0 - 0.90 * mix( orm * 0.55, texture2D( zTepeG, zgk ).r, zgi ); diffuseColor.rgb = c; }`);
    }; m.customProgramCacheKey = () => 'kumestepe'; const tp = new T.Mesh(g, m); tp.matrixAutoUpdate = false; tp.name = 'tepeler'; scene.add(tp); disari(tp, null, 0);
  }

  // ================= Canlı ot: oyuncunun çevresindeki halkalarda tek tek ot yaprakları, rüzgârda sallanır, basılınca yatar =================
  const BASAN = { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 0, 0)) }, OTKAM = { value: new T.Vector3() }, CUKUR = { value: Array.from({ length: 2 }, () => new T.Vector3()) };
  function otGeo(adet, seg, en, dag) {      // bir öbek: köşe = [yan(-1..1), yükseklik 0..1, yaprak no], her yaprağın kendi sabitleri var
    const P = [], A = [], B = [], I = [], r = Sekil.rastgele(77 + adet); for (let i = 0; i < adet; i++) { const a = r() * IKI, R = dag * sqrt(r()), q = [cos(a) * R, sin(a) * R, r() * IKI, r()], b0 = P.length / 3; for (let j = 0; j <= seg; j++) { const t = j / seg, w = en * (j === seg ? 0 : (1 - t * t * 0.75)); (j === seg ? [0] : [-1, 1]).forEach(s => { P.push(s * w, t, 0); A.push(...q); B.push(0.6 + r() * 0.0 + 0.4 * ((i * 7) % 5) / 4); }); } for (let j = 0; j < seg - 1; j++) { const p = b0 + j * 2; I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } const p = b0 + (seg - 1) * 2; I.push(p, p + 1, p + 2); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aY', new T.Float32BufferAttribute(A, 4)); g.setAttribute('aB', new T.Float32BufferAttribute(B, 1)); g.setIndex(I); return g;
  }
  const OT_V = `
	vec2 zhu = aH * zAra, zc = zhu + zAra * zSay * floor( ( zOtKam.xz - zhu ) / ( zAra * zSay ) + 0.5 ), zid = floor( zc / zAra + 0.5 ); vec3 zr = zot3( zid ); zc += ( zr.xy - 0.5 ) * zAra * 0.95;
	vec4 zm = texture2D( zOtH, ( zc + aY.xy ) / 120.0 + 0.5 ); float zuz = distance( zc, zOtKam.xz ), zR = zAra * zSay * 0.5, zdis = 1.0 - smoothstep( zR * 0.70, zR * 0.98, zuz ), zic = smoothstep( zIc.x, zIc.y, zuz );`;
  function otMat(o) {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.70, side: T.DoubleSide, envMapIntensity: 0.6 }); m.defines = { ...m.defines, ZACIK: 1, ZGECIR: '0.32' }; const u = { zAra: { value: o.ara }, zSay: { value: o.say }, zIc: { value: new T.Vector2(...o.ic) }, zOtH: HARITA, zOtKam: OTKAM, zBasan: BASAN, zCukur: CUKUR, zUz: { value: o.uz ?? 1 } };
    m.onBeforeCompile = sh => {
      Gorsel.ortakEkle(sh); Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aH; attribute vec4 aY; attribute float aB; varying vec3 vOt; uniform sampler2D zOtH; uniform vec3 zOtKam; uniform float zAra, zSay, zZaman, zUz; uniform vec2 zIc; uniform sampler2D zGurultu; uniform vec4 zRuzgar, zBasan[ 6 ]; uniform vec3 zCukur[ 2 ];
vec3 zot3( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yxz + 33.33 ); return fract( ( q.xxy + q.yzz ) * q.zyx ); }`)
        .replace('#include <beginnormal_vertex>', `${OT_V}
	float zf = fract( aY.w * 7.31 + zr.z * 3.7 ), zh = zm.g * ( 0.55 + 0.75 * zf ) * aB * zdis * zic, zky = step( fract( zf * 5.3 + zr.x ), zm.b * zm.b * 0.55 ); if ( zm.g < 0.03 ) zh = 0.0;
	float za = aY.z + zr.z * 6.28, zca = cos( za ), zsa = sin( za ); vec3 objectNormal = normalize( vec3( - zsa * 0.30 + ( zf - 0.5 ) * 0.3, 1.0, zca * 0.30 ) );`)
        .replace('#include <begin_vertex>', `
	float zt = position.y, zes = 0.55 + 0.45 * sin( zZaman * 0.43 + dot( zc, vec2( 0.073, 0.060 ) ) ) * sin( zZaman * 0.27 + dot( zc, vec2( 0.041, 0.034 ) ) + 1.3 ), zdg = sin( zZaman * 1.9 + dot( zc, vec2( 0.42, 0.34 ) ) );
	vec2 zeg = vec2( - zsa, zca ) * ( 0.18 + 0.55 * zf ) + zRuzgar.xy * zRuzgar.z * zes * ( 0.34 + 0.30 * zdg ) + vec2( sin( zZaman * 6.1 + zf * 31.0 ), cos( zZaman * 5.3 + zf * 17.0 ) ) * 0.035 * zRuzgar.z;
	vec2 zy = zc + aY.xy; float zbas = 0.0; for ( int i = 0; i < 6; i ++ ) { vec4 b = zBasan[ i ]; if ( b.w <= 0.0 ) continue; vec2 d = zy - b.xy; float l = length( d ), k = b.w * smoothstep( b.z, b.z * 0.35, l ); zeg += d / max( l, 0.05 ) * k * 2.3; zbas = max( zbas, k ); }
	float zb = min( length( zeg ), 2.6 ), zk = zt * zt; vec2 zyn = zeg / max( length( zeg ), 0.001 ); float zyk = zt * ( 1.0 - 0.30 * zb * zt * 0.6 ) * ( 1.0 - 0.45 * zbas );
	vec3 transformed = vec3( zy.x + zca * position.x * ( 0.75 + 0.5 * zf ) + zyn.x * zb * zk * zh * 0.62, zh * max( zyk, 0.06 * zt ), zy.y + zsa * position.x * ( 0.75 + 0.5 * zf ) + zyn.y * zb * zk * zh * 0.62 ); for ( int i = 0; i < 2; i ++ ) if ( distance( zy, zCukur[ i ].xy ) < zCukur[ i ].z ) zh = 0.0;
	if ( zh < 0.012 ) transformed = vec3( 0.0, -9.0, 0.0 );
	float zb2 = texture2D( zGurultu, zc * 0.0113 + 0.3 ).r; vec2 zg4 = texture2D( zGurultu, zc * 0.043 ).rg; float zq4 = clamp( zm.b * 1.5 - 0.15 + ( zg4.y - 0.5 ) * 0.5, 0.0, 1.0 );
	// yaprağın rengi altındaki çimenin rengidir: dibi gölgede, ucu ışıkta açık
	vec3 zci = vec3( 0.1304, 0.1651, 0.0291 ) * mix( vec3( 0.88, 1.02, 0.95 ), vec3( 1.42, 1.16, 1.05 ), zq4 ) * ( 0.72 + 0.56 * zb2 ) * ( 0.80 + 0.40 * zg4.x ), zye = zci * mix( vec3( 0.92, 1.0, 0.95 ), vec3( 1.45, 1.22, 1.55 ), zf * 0.7 + zr.x * 0.3 ), zku = mix( vec3( 0.40, 0.32, 0.15 ), vec3( 0.32, 0.28, 0.12 ), zr.y );
	vOt = mix( zye, zku, zky * 0.85 ) * mix( mix( 1.05, 0.55, zUz ), 1.85, pow( zt, 0.85 ) ) * ( 0.92 + 0.16 * zr.z );`)
        .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4( transformed, 1.0 ); gl_Position = projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4( transformed, 1.0 );').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize( ( viewMatrix * vec4( objectNormal, 0.0 ) ).xyz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOt;').replace('#include <color_fragment>', 'diffuseColor.rgb = vOt;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n\tmaterial.specularF90 = 0.16; material.specularColor *= 0.7;');
    }; m.customProgramCacheKey = () => 'kumesot'; m.userData.o = o; return m;
  }
  let otlarM = [], otBos = null;
  // Ot bitmeyen yerler (evin içi, yol, duvar dibi): öbeğin kaplayabileceği kadar genişletilmiş harita
  function otBosYap() { const V = otHarita.V, A = new Uint8Array(HN * HN), B = new Uint8Array(HN * HN), w = 4; for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) { let m = 0; for (let k = max(0, i - w); k <= min(HN - 1, i + w); k++) m = max(m, V[(j * HN + k) * 4 + 1]); A[j * HN + i] = m; } for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) { let m = 0; for (let k = max(0, j - w); k <= min(HN - 1, j + w); k++) m = max(m, A[k * HN + i]); B[j * HN + i] = m > 7 ? 1 : 0; } return B; }
  // Kameranın gördüğü öbekleri seçer. pl: görüş piramidinin yan düzlemleri [nx, ny, nz, d]
  function otSec(kam, pl) {
    Agac.sec(kam, pl); tepeGolge();
    const cx = kam.x, cz = kam.z; for (const m of otlarM) {
      if (m.layers.mask !== 1 || !m.visible) continue; const g = m.geometry, { ara, say, ic, H, aH } = g.userData.ot, S = ara * say, R2 = (S * 0.49) ** 2, i2 = ic > 0.6 ? (ic - 0.6) ** 2 : 0, pay = 0.55 + ara; let n = 0;
      for (let b = 0; b < say; b++) { const z0 = b * ara, z = z0 + S * floor((cz - z0) / S + 0.5), dz = z - cz; for (let a = 0; a < say; a++) { const x0 = a * ara, x = x0 + S * floor((cx - x0) / S + 0.5), dx = x - cx, u = dx * dx + dz * dz; if (u > R2 || u < i2) continue; const hx = floor((x + HB / 2) * HN / HB), hz = floor((z + HB / 2) * HN / HB); if (hx < 0 || hz < 0 || hx >= HN || hz >= HN || !otBos[hz * HN + hx]) continue; let k = 0; for (; k < 4; k++) { const p = pl[k]; if (p[0] * x + p[1] * 0.2 + p[2] * z + p[3] < -pay) break; } if (k < 4) continue; H[n * 2] = a; H[n * 2 + 1] = b; n++; } }
      g.instanceCount = n; aH.clearUpdateRanges(); if (n) { aH.addUpdateRange(0, n * 2); aH.needsUpdate = true; }
    }
    for (const q of CICEK) { if (q.m.layers.mask !== 1) continue; const D3 = q.m.instanceMatrix.array, L = q.L, uz2 = q.uz * q.uz; let n = 0; for (let i = 0; i < L.length; i += 3) { const x = L[i], z = L[i + 1], dx = x - cx, dz = z - cz; if (dx * dx + dz * dz > uz2) continue; let k = 0; for (; k < 4; k++) { const p = pl[k]; if (p[0] * x + p[1] * 0.2 + p[2] * z + p[3] < -0.5) break; } if (k < 4) continue; D3.set(q.M.subarray(L[i + 2], L[i + 2] + 16), n * 16); n++; } q.m.count = n; q.m.visible = n > 0; const im = q.m.instanceMatrix; im.clearUpdateRanges(); if (n) { im.addUpdateRange(0, n * 16); im.needsUpdate = true; } }
  }
  const CICEK = [];
  function canliOt(scene) {
    const q = Gorsel.A.ot; otlarM = []; if (q <= 0) return; const kur1 = (geo, mat, say) => { const H = new Float32Array(say * say * 2), aH = new T.InstancedBufferAttribute(H, 2); aH.setUsage(T.DynamicDrawUsage); geo.setAttribute('aH', aH); geo.instanceCount = 0; const u = mat.userData.o; geo.userData.ot = { ara: u.ara, say, ic: u.ic[0], H, aH }; const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.name = 'ot'; scene.add(m); disari(m, null, 0); otlarM.push(m); return m; };
    otBos ||= otBosYap();
    const o = sqrt(min(1.35, q / 0.8)), s1 = Math.round(46 * o), s2 = Math.round(58 * o), s3 = Math.round(54 * o);
    kur1(otGeo(15, 3, 0.0040, 0.16), otMat({ ara: 0.22, say: s1, ic: [-1, -0.5], uz: 1.0 }), s1); kur1(otGeo(13, 2, 0.0070, 0.27), otMat({ ara: 0.42, say: s2, ic: [s1 * 0.11 * 0.70, s1 * 0.11 * 1.0], uz: 0.55 }), s2); kur1(otGeo(11, 1, 0.017, 0.62), otMat({ ara: 1.05, say: s3, ic: [s2 * 0.21 * 0.70, s2 * 0.21 * 1.0], uz: 0.0 }), s3);
  }
  // Her karede: kameranın yeri ve otlara basanlar [x, z, yarıçap, güç]
  function guncelle(kam, basan) { OTKAM.value.copy(kam); if (basan) for (let i = 0; i < 6; i++) { const b = basan[i]; if (b) BASAN.value[i].set(b[0], b[1], b[2], b[3]); else BASAN.value[i].w = 0; } }

  // Kır çiçekleri: gelincik, papatya, peygamber çiçeği, düğün çiçeği. Öbek öbek
  function cicekler(scene, r) {
    const sap = [0.16, 0.22, 0.05], tur = [
      { renk: [0.62, 0.035, 0.020], n: 5, R: 0.034, eg: 0.55, orta: [0.02, 0.015, 0.02], h: 0.30 }, { renk: [0.80, 0.78, 0.72], n: 13, R: 0.026, eg: 0.12, orta: [0.62, 0.38, 0.03], h: 0.22 }, { renk: [0.10, 0.16, 0.62], n: 9, R: 0.021, eg: 0.5, orta: [0.12, 0.05, 0.30], h: 0.30 }, { renk: [0.72, 0.50, 0.03], n: 6, R: 0.020, eg: 0.6, orta: [0.55, 0.36, 0.02], h: 0.24 }];
    const N = Math.round(900 * min(1.3, max(0.35, Gorsel.A.ot)));
    tur.forEach((t, ti) => { const Y = new Sekil.Yapi({ agirlik: true }), kol = [0, 1].map(i => { const a = i * PI / 2, P = [], I = []; for (let j = 0; j <= 3; j++) { const u = j / 3; [-1, 1].forEach(s => P.push(cos(a) * s * 0.0022 + 0.03 * u * u, u * t.h, sin(a) * s * 0.0022)); } for (let j = 0; j < 3; j++) { const p = j * 2; I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } return Sekil.geoYap(P, P.map((_, i) => (i % 3 === 1 ? 1 : 0)), P.filter((_, i) => i % 3 !== 2), I); }); kol.forEach(g => Y.ekle(g, null, sap, { agirlik: (x, y) => y / t.h }));
      const P = [], Nn = [], I = [], C = []; for (let i = 0; i < t.n; i++) { const a = i / t.n * IKI, w = PI / t.n * 0.98, u = sin(t.eg), v = cos(t.eg), b = P.length / 3; [[0.12, 0], [0.62, -w], [1, -w * 0.45], [1, w * 0.45], [0.62, w]].forEach(([q, da]) => { P.push(0.03 + cos(a + da) * t.R * q * v, t.h + t.R * q * u, sin(a + da) * t.R * q * v); Nn.push(cos(a) * -u * 0.6, 0.9, sin(a) * -u * 0.6); }); I.push(b, b + 2, b + 1, b, b + 3, b + 2, b, b + 4, b + 3); } Y.ekle(Sekil.geoYap(P, Nn, P.filter((_, i) => i % 3 !== 2), I), null, t.renk, { agirlik: 1 }); Y.ekle(Sekil.kure([t.R * 0.26, t.R * 0.16, t.R * 0.26], 7, 5), new T.Matrix4().makeTranslation(0.03, t.h + t.R * 0.10, 0), t.orta, { agirlik: 1 });
      const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.62 }); m.defines = { ...m.defines, ZACIK: 1, ZGECIR: '0.5' }; m.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); sh.uniforms.zCukur = CUKUR; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float zAgirlik; uniform float zZaman; uniform vec4 zRuzgar; uniform vec3 zCukur[ 2 ];').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec2 q = instanceMatrix[ 3 ].xz; for ( int i = 0; i < 2; i ++ ) if ( distance( q, zCukur[ i ].xy ) < zCukur[ i ].z * 1.15 ) transformed *= 0.0; transformed.xz += ( zRuzgar.xy * ( 0.05 + 0.05 * sin( zZaman * 1.9 + dot( q, vec2( 0.42, 0.34 ) ) ) ) + vec2( sin( zZaman * 4.7 + q.x * 9.0 ), cos( zZaman * 4.1 + q.y * 9.0 ) ) * 0.008 ) * zAgirlik * zAgirlik * zRuzgar.z; }'); }; m.customProgramCacheKey = () => 'kumescicek';
      const L = []; for (let d = 0; d < N * 14 && L.length < N / (ti === 1 ? 1.6 : 3); d++) { const x = (r() - 0.5) * 104, z = (r() - 0.5) * 104; if (g2(x * 0.16 + ti * 23, z * 0.16 + ti * 11) < 0.60) continue; const h = otHarita.oku(x, z); if (h[0] > 0.12 || h[1] < 0.10 || dolu(x, z, 0.1)) continue; L.push([x, z, 0.75 + r() * 0.65]); }
      const q = new T.InstancedMesh(Y.bitir(), m, L.length), M4 = new T.Matrix4(); L.forEach(([x, z, s], i) => q.setMatrixAt(i, M4.copy(yer(x, 0, z, (r() - 0.5) * 0.25, r() * 6, (r() - 0.5) * 0.25, s)))); q.receiveShadow = true; q.frustumCulled = false; q.name = 'cicek'; q.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(q); disari(q, null, 0); if (L.length) CICEK.push({ m: q, M: q.instanceMatrix.array.slice(), L: L.flatMap(([x, z], i) => [x, z, i * 16]), uz: 30 }); });
  }

  const tonla = (r, oy = 0.14) => { const e = 1 + (r() - 0.5) * oy, f = (r() - 0.45) * oy * 0.8; return [e * (1 + f), e, e * (1 - f)]; };

  // Konağı saran orman: hemen çitin ardından başlar; arkada çamlar, önde meşe, ceviz ve kavaklar
  function agaclar(r) {
    const L = [], N = Math.round(560 * max(0.55, min(1.1, Gorsel.A.agac))), sig = (x, z, u) => !L.some(q => hypot(q[0] - x, q[1] - z) < u);
    for (let i = 0; i < N * 3 && L.length < N * 0.42; i++) { const a = r() * IKI, R = 46 + pow(r(), 0.75) * 44, x = cos(a) * R * 1.02, z = 11 + sin(a) * R * 0.92, q = r(), kz = z < -18; if (abs(x) < 44.5 && z > -26.5 && z < 48.5 || !sig(x, z, kz ? 4.0 : 5.2)) continue; L.push([x, z]); Agac.dik(kz ? (q < 0.52 ? 'cam' : q < 0.74 ? 'mese1' : q < 0.92 ? 'mese2' : 'ceviz1') : (q < 0.24 ? 'cam' : q < 0.50 ? 'mese1' : q < 0.68 ? 'ceviz1' : q < 0.92 ? 'mese2' : 'kavak1'), x, z, { s: 0.92 + r() * 0.52, a: r() * IKI, ton: tonla(r, 0.24) }); }
    for (let i = 0; i < 70; i++) { const y = floor(r() * 4), t = r(), o = 1.0 + r() * 2.6, [x, z] = y === 0 ? [-40 + 80 * t, 44 + o] : y === 1 ? [-40 + 80 * t, -22 - o] : y === 2 ? [-40 - o, -22 + 66 * t] : [40 + o, -22 + 66 * t]; Agac.dik(i % 2 ? 'cali1' : 'cali2', x, z, { s: 0.65 + r() * 0.75, a: r() * IKI, ton: tonla(r, 0.26) }); }
    tepeAgac(r);
  }
  // Tepelerdeki ağaçlar: yamaçta orman, tarla kenarlarında sıra ağaçlar ve kavaklar, düzlükte zeytinlikler. Hepsi agac.js'in uzak resimleri
  const TEPEL = []; function tepeAgac(r) {
    const k = max(0.35, min(1.15, Gorsel.A.agac)), H = new Set(), an = (x, z, u) => floor(x / u) + ',' + floor(z / u) + ',' + u, dik = (ad, x, z, s, ton) => { TEPEL.push([ad, x, z, s, ton]); };
    for (let i = 0, n = 0; i < 24000 && n < 2100 * k; i++) { const a = r() * IKI, R = 104 + 330 * r(), x = cos(a) * R, z = sin(a) * R, h = tepeY(x, z), o = yum(0.25, 0.60, min(1, max(0, (h - 14) / 40)) + (tg(x * 0.055 + 9, z * 0.055 + 9) - 0.5) * 0.9); if (r() > o) continue; const u = R < 190 ? 4 : R < 300 ? 5 : 6.5, q = an(x, z, u); if (H.has(q)) continue; H.add(q); n++; const c = r() < 0.12 + 0.7 * yum(26, 62, h); dik(c ? 'cam' : ['mese1', 'mese2', 'ceviz1'][floor(r() * 3)], x, z, 0.95 + r() * 0.55 + R * 0.0013, tonla(r, 0.30)); }
    for (let i = 0, n = 0; i < 16000 && n < 760 * k; i++) { const a = r() * IKI, R = 98 + 250 * r(), x = cos(a) * R, z = sin(a) * R, t = tarla(x, z); if (t.kn > 2.2 || th(t.id[0] * 1.7 + floor(t.f[0] * 5), t.id[1] * 1.7 + floor(t.f[1] * 5)) < 0.25) continue; const kv = th(t.id[0] + 41, t.id[1] + 41) > 0.72, u = kv ? 3.4 : 4.4, q = an(x, z, u); if (H.has(q) || r() < 0.25) continue; H.add(q); n++; dik(kv ? (r() < 0.6 ? 'kavak1' : 'kavak2') : ['mese1', 'mese2', 'ceviz1', 'elma'][floor(r() * 4)], x, z, kv ? 0.8 + r() * 0.5 : 0.42 + r() * 0.62, tonla(r, 0.30)); }
    for (let i = -34; i < 34; i++) for (let j = -34; j < 34; j++) { const x = (i + 0.5) * 7 + (r() - 0.5), z = (j + 0.5) * 7 + (r() - 0.5), R = hypot(x, z); if (R < 100 || R > 235) continue; const t = tarla(x, z); if (t.h2 < 0.80 || t.kn < 3.4 || r() < 0.10) continue; dik('elma', x, z, 0.60 + r() * 0.22, [0.98, 0.98, 1.25].map(v => v * (0.92 + r() * 0.16))); }
    TEPEL.sort((a, b) => hypot(a[1], a[2]) - hypot(b[1], b[2])); for (const [ad, x, z, s, ton] of TEPEL) Agac.dik(ad, x, z, { y: tepeY(x, z) - 0.15 * s, s, a: r() * IKI, ton, uzak: true });
  }
  function kur(scene) {
    Alet.malzemeler(); M = Alet.M; const r = Sekil.rastgele(515); if (!M.yaprak) { Agac.atlasYap(Gorsel.A.doku >= 1024 ? 512 : 256); M.yaprak = Agac.yaprakMat(); } M.kabukC ??= (() => { const m = Doku.mat('agackabuk', { kose: true }); m.defines.ZACIK = 1; return m; })();
    agaclar(r); if (typeof Konak !== 'undefined') Konak.calilar?.(r); Agac.kur(scene, disari); zemin(scene); cicekler(scene, r); canliOt(scene);
  }
  return { kur, dolu, g2, Ag, disari, kutu2, tonla, guncelle, otSec, DISARI, tepeY, cukur(i, x, z, r) { CUKUR.value[i].set(x, z, r); }, get otlar() { return otlarM; }, get harita() { return otHarita; } };
})();
