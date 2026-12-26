// =============================================================
// SaklanKaç - FİZİK: gerçek katı cisim hesabı.
// Domates yiyen eşya itilir, devrilir, yuvarlanır, raftan düşer, yanındakine çarpar; cam, porselen, toprak kap düşünce kırılır.
// Yerçekimi 9,81 m/s²; sekme, sürtünme, dönme ve uyuma vardır. Duvarlar ve mobilyalar esyalar.js'teki kutulardır.
// Eşyaların hareketini "ev" (odayı açan) hesaplar, herkese yollar; kırık parçalar gibi süsleri her ekran kendi hesaplar.
// Node'da da çalışır (testler için).
// =============================================================

const Fizik = (() => {
  const Hr = typeof Harita !== 'undefined' ? Harita : require('./esyalar.js'), { sqrt, abs, min, max, hypot, sin, cos, floor, PI } = Math;
  const G = 9.81, ALT = 1 / 120, kis = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ================= 1) Dünyanın katı şekilleri =================
  // Yüzeyin cinsi: ses, iz ve toz bunu kullanır
  const CINS = { tugla: 'tas', tas: 'tas', tasZemin: 'tas', tasKoyu: 'tas', siva: 'siva', cati: 'tas', buz: 'metal', buzKapak: 'metal', metal: 'metal', kazan: 'metal', cim: 'cim', cam: 'cam', toprak: 'toprak', agac: 'agac' };
  const S = [], HUC = 4, X0 = Hr.SINIR.x0 - 2, Z0 = Hr.SINIR.z0 - 2, NX = Math.ceil((Hr.SINIR.x1 - Hr.SINIR.x0 + 4) / HUC), NZ = Math.ceil((Hr.SINIR.z1 - Hr.SINIR.z0 + 4) / HUC), izgara = Array.from({ length: NX * NZ }, () => []);
  const evde = (x, z) => x > Hr.EV.x0 && x < Hr.EV.x1 && z > Hr.EV.z0 && z < Hr.EV.z1;
  function koy(s) { S.push(s); const h = (v, o, n) => kis(floor((v - o) / HUC), 0, n - 1), P = 0.9; for (let j = h(s.z1 - P, Z0, NZ); j <= h(s.z2 + P, Z0, NZ); j++) for (let i = h(s.x1 - P, X0, NX); i <= h(s.x2 + P, X0, NX); i++) izgara[j * NX + i].push(s); }
  Hr.KUTULAR.forEach(k => { const x = (k.x0 + k.x1) / 2, z = (k.z0 + k.z1) / 2; koy({ k: 0, x1: k.x0, x2: k.x1, y1: k.y0, y2: k.y1, z1: k.z0, z2: k.z1, tur: CINS[k.m] || (k.m === 'yok' && (!evde(x, z) || k.y0 > 12) ? 'tas' : 'tahta') }); });
  Hr.DAIRELER.forEach(d => koy({ k: 1, x: d.x, z: d.z, r: d.r, x1: d.x - d.r, x2: d.x + d.r, z1: d.z - d.r, z2: d.z + d.r, y1: d.y0, y2: d.y1, tur: d.m === 'yok' ? (d.y0 > 2 && d.r > 1.5 && d.y1 < 9 || d.y1 < 1.3 ? 'yaprak' : 'tas') : CINS[d.m] || 'tahta' }));
  const hucre = (x, z) => { const i = floor((x - X0) / HUC), j = floor((z - Z0) / HUC); return i < 0 || j < 0 || i >= NX || j >= NZ ? null : izgara[j * NX + i]; };
  // (x, z)'de, y yüksekliğindeki bir şeyin altındaki yer
  function yerY(x, z, y) { const L = hucre(x, z); let e = Hr.SINIR.y0; if (L) for (const s of L) { if (s.y2 > y + 0.06 || s.y2 < e || s.tur === 'yaprak') continue; if (s.k ? (x - s.x) ** 2 + (z - s.z) ** 2 < s.r * s.r : x > s.x1 && x < s.x2 && z > s.z1 && z < s.z2) e = s.y2; } return e; }
  // Basılan yerin cinsi: 'cim' | 'toprak' | 'tas' | 'tahta' | 'kumas' (halı)
  const HALI = [[-9, 4.3, 3.8, 2.5, 0], [0, 14.2, 1.1, 2.7, 0], [12, 9.4, 2.2, 1.4, 0], [15.7, -4.4, 2.3, 0.7, 0], [0, 6.4, 2.8, 2, 7], [0, 14.4, 1, 2.2, 7], [-17.4, -12.6, 2.1, 1.5, 7], [-11, 7.6, 1.8, 1.1, 7], [12.6, -4.2, 2.1, 0.8, 7], [15.2, 5.2, 1.7, 1.1, 7]];
  function zeminTur(x, z, y = 0) {
    if (evde(x, z) || y < -0.5) { for (const h of HALI) if (abs(x - h[0]) < h[2] && abs(z - h[1]) < h[3] && abs(y - h[4]) < 0.3) return 'kumas'; return y > 13 ? 'tas' : y > 6.5 ? 'tahta' : 'tas'; }
    if (y > 6.5) return y > 13 ? 'tas' : 'tahta'; if (abs(x) < 2.7 && z > 18 || typeof Doga !== 'undefined' && Doga.dolu && Doga.dolu(x, z) < 0.35) return 'toprak'; return 'cim';
  }

  // ================= 2) Eşyaların fizik özellikleri =================
  // [kütle (kg), biçim, malzeme, kırılma hızı (m/s)] · biçim: 's' silindir · 'k' küre · [a, b] kutu (yarı en, yarı derinlik)
  const OZ = {
    elma: [0.2, 'k', 'sebze'], havuc: [0.3, 's', 'sebze'], peynir: [4, 's', 'sebze'], ekmek: [0.8, [0.21, 0.13], 'kumas'], kavanoz: [0.6, 's', 'cam', 3.3], tencere: [2.2, 's', 'metal'], caydanlik: [1.2, 's', 'metal'], kupa: [0.35, 's', 'porselen', 3.2], iksir: [0.5, 's', 'cam', 3.3], mum: [0.3, 's', 'sebze'],
    kitap: [2.5, [0.19, 0.14], 'tahta'], kabak: [3.5, 'k', 'sebze', 5.2], lahana: [1.2, 'k', 'sebze'], sepet: [2.2, 's', 'saman'], mantar: [0.3, 's', 'sebze'], testi: [2, 's', 'toprak', 3.4], baykus: [2.4, 's', 'toprak', 3.4], cuval: [12, 's', 'kumas'], fici: [15, 's', 'tahta'], sandik: [12, [0.42, 0.29], 'tahta'],
    tabure: [3.5, 's', 'tahta'], kazancik: [9, 's', 'metal'], sut: [0.8, 's', 'cam', 3.3], tabak: [2.2, 's', 'porselen', 3.2], kase: [0.5, 's', 'porselen', 3.2], tuzluk: [0.15, 's', 'cam', 3.3], but: [2.6, 'k', 'kumas'], yumurta: [0.06, 'k', 'yumurta', 2.0], cicek: [2, 's', 'toprak', 3.4], kurabiye: [1.1, 's', 'porselen', 3.2],
    kafatasi: [0.5, 'k', 'porselen', 4.2], kristal: [1.6, 's', 'cam', 3.3], sulama: [1.4, 's', 'metal'], kova: [1.2, 's', 'metal'], cuce: [2.4, 's', 'toprak', 3.4], saman: [13, [0.5, 0.29], 'saman'], sarap: [1.2, 's', 'cam', 3.3], fener: [1.3, 's', 'metal'], yastik: [0.6, [0.24, 0.17], 'kumas'], ayi: [0.5, 's', 'kumas'],
    saat: [0.6, 's', 'metal'], sapka: [0.25, 's', 'kumas'], sandalye: [4.5, 's', 'tahta'], kasa: [9, [0.5, 0.5], 'tahta'], supurge: [0.8, 's', 'tahta'], tablo: [3, 's', 'tahta'], kanepe: [46, [0.8, 0.42], 'kumas'], piyano: [95, [0.72, 0.32], 'tahta'], buyukSaat: [55, [0.3, 0.2], 'tahta'], heykel: [130, 's', 'tas'], buyukSaksi: [42, 's', 'toprak'], elArabasi: [13, 's', 'metal'],
  };
  const MALZ = { cam: [0.18, 0.42], porselen: [0.16, 0.45], toprak: [0.14, 0.55], metal: [0.28, 0.40], tahta: [0.22, 0.52], kumas: [0.04, 0.75], sebze: [0.26, 0.55], yumurta: [0.05, 0.5], saman: [0.06, 0.75], tas: [0.10, 0.6] };
  const onb = [];
  function oz(t) {
    if (onb[t]) return onb[t]; const T = Hr.TURLER[t], q = OZ[T.k] || [T.r * T.r * T.h * 160 + 0.5, 's', 'tahta'], [m, bic, mal, kir] = q, { r, h } = T, kure = bic === 'k', kutu = Array.isArray(bic), hm = kure ? h / 2 : h * (T.k === 'sise' ? 0.4 : 0.44), nok = [];
    let I; if (kure) { const R = min(r, h / 2); nok.push([0, 0, 0, R]); if (h / 2 - r > 0.02) [-1, 1].forEach(s => nok.push([0, s * (h / 2 - r * 0.8), 0, r * 0.8])); if (r - h / 2 > 0.02) for (let i = 0; i < 8; i++) nok.push([cos(i * PI / 4) * (r - R * 0.8), 0, sin(i * PI / 4) * (r - R * 0.8), R * 0.8]); I = [0.4 * r * r, 0.4 * r * r, 0.4 * r * r]; }
    else if (kutu) { const [a, b] = bic, ro = min(0.025, h * 0.15, b * 0.3); for (const y of h > a * 1.4 ? [ro, h / 2, h - ro] : [ro, h - ro]) for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) nok.push([x * (a - ro), y - hm, z * (b - ro), ro]); I = [(h * h + 4 * b * b) / 12, (4 * a * a + 4 * b * b) / 12, (4 * a * a + h * h) / 12]; }
    else { const ro = min(0.22 * r, 0.12 * h, 0.06), n = r > 0.3 ? 12 : 10; for (const y of h > r * 3.2 ? [ro, h * 0.36, h * 0.68, h - ro] : h > r * 1.6 ? [ro, h / 2, h - ro] : [ro, h - ro]) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; nok.push([cos(a) * (r - ro), y - hm, sin(a) * (r - ro), ro]); } I = [(3 * r * r + h * h) / 12, r * r / 2, (3 * r * r + h * h) / 12]; }
    const [se, sf] = MALZ[mal]; return onb[t] = { m, mal, kir: kir || 0, kure, hm, nok, I: I.map(v => 1 / max(1e-5, v)), cap: hypot(kutu ? hypot(...bic) : r, max(hm, h - hm)) + 0.02, r, h, se, sf, n: kis(Math.ceil(h / (1.5 * r)), 1, 4) };
  }

  // ================= 3) Tek cismin hesabı =================
  let jx = 0, jy = 0, jz = 0, YX = 0, YY = 0, YZ = 0, darbe = 0, darT = '', dx0 = 0, dy0 = 0, dz0 = 0;
  function matris(B) { const { qx: x, qy: y, qz: z, qw: w, R } = B; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w); R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w); R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y); }
  function tersI(B, x, y, z) { const R = B.R, I = B.I, a = (R[0] * x + R[3] * y + R[6] * z) * I[0], b = (R[1] * x + R[4] * y + R[7] * z) * I[1], c = (R[2] * x + R[5] * y + R[8] * z) * I[2]; jx = R[0] * a + R[1] * b + R[2] * c; jy = R[3] * a + R[4] * b + R[5] * c; jz = R[6] * a + R[7] * b + R[8] * c; }
  // Değme noktasında itme. Karşıdaki B2 yoksa sabit yüzeydir (hızı YX, YY, YZ). r: ağırlık merkezinden noktaya, n: karşıdan bize doğru
  function itme(B, B2, rx, ry, rz, nx, ny, nz, derin, tur) {
    const ia = 1 / B.kt, ib = B2 ? 1 / B2.kt : 0; let sx = 0, sy = 0, sz = 0; if (B2) { sx = B.px + rx - B2.px; sy = B.py + ry - B2.py; sz = B.pz + rz - B2.pz; }
    const p = max(0, derin - 0.0015) * 0.42 / (ia + ib); B.px += nx * p * ia; B.py += ny * p * ia; B.pz += nz * p * ia; if (B2) { B2.px -= nx * p * ib; B2.py -= ny * p * ib; B2.pz -= nz * p * ib; }
    const hizX = () => B.vx + B.wy * rz - B.wz * ry - (B2 ? B2.vx + B2.wy * sz - B2.wz * sy : YX), hizY = () => B.vy + B.wz * rx - B.wx * rz - (B2 ? B2.vy + B2.wz * sx - B2.wx * sz : YY), hizZ = () => B.vz + B.wx * ry - B.wy * rx - (B2 ? B2.vz + B2.wx * sy - B2.wy * sx : YZ);
    let ux = hizX(), uy = hizY(), uz = hizZ(); const vn = ux * nx + uy * ny + uz * nz; if (vn >= 0) return 0;
    const kat = (C, i, ax, ay, az, dx, dy, dz) => { tersI(C, ay * dz - az * dy, az * dx - ax * dz, ax * dy - ay * dx); return i * (1 + (jy * az - jz * ay) * dx + (jz * ax - jx * az) * dy + (jx * ay - jy * ax) * dz); };
    const uygula = (dx, dy, dz, j) => { tersI(B, ry * dz - rz * dy, rz * dx - rx * dz, rx * dy - ry * dx); let q = j * ia; B.vx += dx * q; B.vy += dy * q; B.vz += dz * q; B.wx += jx * q; B.wy += jy * q; B.wz += jz * q; if (B2) { tersI(B2, sy * dz - sz * dy, sz * dx - sx * dz, sx * dy - sy * dx); q = j * ib; B2.vx -= dx * q; B2.vy -= dy * q; B2.vz -= dz * q; B2.wx -= jx * q; B2.wy -= jy * q; B2.wz -= jz * q; } };
    const se = vn < -0.6 ? (tur === 'kumas' || tur === 'saman' || tur === 'yaprak' || tur === 'cim' ? B.se * 0.4 : B.se) : 0, K = kat(B, ia, rx, ry, rz, nx, ny, nz) + (B2 ? kat(B2, ib, sx, sy, sz, nx, ny, nz) : 0), j = -(1 + se) * vn / K; uygula(nx, ny, nz, j);
    if (-vn > darbe) { darbe = -vn; darT = tur; dx0 = B.px + rx; dy0 = B.py + ry; dz0 = B.pz + rz; }
    ux = hizX(); uy = hizY(); uz = hizZ(); const q = ux * nx + uy * ny + uz * nz; ux -= q * nx; uy -= q * ny; uz -= q * nz; const vt = sqrt(ux * ux + uy * uy + uz * uz); if (vt > 1e-5) { ux /= vt; uy /= vt; uz /= vt; const Kt = kat(B, ia, rx, ry, rz, ux, uy, uz) + (B2 ? kat(B2, ib, sx, sy, sz, ux, uy, uz) : 0); uygula(ux, uy, uz, -min(vt / Kt, B.sf * j)); }
    return -vn;
  }
  // Küre biçimli bir köşe (x, y, z, r) ile şeklin en yakın noktası: { nx, ny, nz, derin } ya da null
  const D0 = { nx: 0, ny: 0, nz: 0, derin: 0 };
  function deg(s, x, y, z, r) {
    if (y - r > s.y2 || y + r < s.y1) return null; let qx, qy, qz;
    if (s.k) { const ux = x - s.x, uz = z - s.z, l = hypot(ux, uz) || 1e-5; if (l > s.r + r) return null; if (l < s.r && y > s.y1 && y < s.y2) { const yan = s.r - l, ust = s.y2 - y, alt = y - s.y1; if (ust < yan * 1.4 && ust < alt) { D0.nx = 0; D0.ny = 1; D0.nz = 0; D0.derin = ust + r; } else if (alt < yan * 0.5) { D0.nx = 0; D0.ny = -1; D0.nz = 0; D0.derin = alt + r; } else { D0.nx = ux / l; D0.ny = 0; D0.nz = uz / l; D0.derin = yan + r; } return D0; } const k = min(1, s.r / l); qx = s.x + ux * k; qz = s.z + uz * k; qy = kis(y, s.y1, s.y2); }
    else { if (x + r < s.x1 || x - r > s.x2 || z + r < s.z1 || z - r > s.z2) return null; if (x > s.x1 && x < s.x2 && z > s.z1 && z < s.z2 && y > s.y1 && y < s.y2) { const a = x - s.x1, b = s.x2 - x, c = z - s.z1, d = s.z2 - z, e = (y - s.y1) * 1.5, f = (s.y2 - y) * 0.7, m = min(a, b, c, d, e, f); D0.nx = D0.ny = D0.nz = 0; if (m === f) { D0.ny = 1; D0.derin = s.y2 - y + r; } else if (m === e) { D0.ny = -1; D0.derin = y - s.y1 + r; } else if (m === a) { D0.nx = -1; D0.derin = a + r; } else if (m === b) { D0.nx = 1; D0.derin = b + r; } else if (m === c) { D0.nz = -1; D0.derin = c + r; } else { D0.nz = 1; D0.derin = d + r; } return D0; } qx = kis(x, s.x1, s.x2); qy = kis(y, s.y1, s.y2); qz = kis(z, s.z1, s.z2); }
    const ax = x - qx, ay = y - qy, az = z - qz, l2 = ax * ax + ay * ay + az * az; if (l2 >= r * r) return null; const l = sqrt(l2); if (l < 1e-6) { D0.nx = 0; D0.ny = 1; D0.nz = 0; } else { D0.nx = ax / l; D0.ny = ay / l; D0.nz = az / l; } D0.derin = r - l; return D0;
  }
  function yurut(B, h) {      // hız ve yer
    B.vy -= G * h; const sv = 1 - B.hava * h, sw = 1 - (B.hava + 0.10) * h; B.vx *= sv; B.vy *= sv; B.vz *= sv; B.wx *= sw; B.wy *= sw; B.wz *= sw; const hz = hypot(B.vx, B.vy, B.vz); if (hz > 20) { const k = 20 / hz; B.vx *= k; B.vy *= k; B.vz *= k; }
    B.px += B.vx * h; B.py += B.vy * h; B.pz += B.vz * h; let wl = hypot(B.wx, B.wy, B.wz); if (wl > 38) { const k = 38 / wl; B.wx *= k; B.wy *= k; B.wz *= k; wl = 38; }
    if (wl > 1e-5) { const a = wl * h * 0.5, s = sin(a) / wl, x = B.wx * s, y = B.wy * s, z = B.wz * s, w = cos(a), { qx, qy, qz, qw } = B, nx = w * qx + x * qw + y * qz - z * qy, ny = w * qy - x * qz + y * qw + z * qx, nz = w * qz + x * qy - y * qx + z * qw, nw = w * qw - x * qx - y * qy - z * qz, l = 1 / hypot(nx, ny, nz, nw); B.qx = nx * l; B.qy = ny * l; B.qz = nz * l; B.qw = nw * l; } matris(B);
  }
  // Duran ya da yatan eşyanın çarpışma silindirleri. Dik duruyorsa null (eşyanın kendisi yeter)
  function parcala(e, O = oz(e.t)) {
    const q = e.q; if (!q) return null; const [x, y, z, w] = q, ux = 2 * (x * y - z * w), uy = 1 - 2 * (x * x + z * z), uz = 2 * (y * z + x * w), { r, h } = O;
    if (O.kure) return [{ x: e.x + ux * h / 2, z: e.z + uz * h / 2, y: e.y + uy * h / 2 - min(r, h / 2), r: r * 0.96, h: 2 * min(r, h / 2) }];
    if (uy > 0.97) return null; if (uy < -0.97) return [{ x: e.x + ux * h / 2, z: e.z + uz * h / 2, y: e.y - h, r, h }];
    const L = [], n = O.n, yt = hypot(ux, uz); for (let i = 0; i < n; i++) { const t = h * (i + 0.5) / n, hy = abs(uy) * h / (2 * n) + r * yt; L.push({ x: e.x + ux * t, z: e.z + uz * t, y: e.y + uy * t - hy, h: 2 * hy, r: max(r * (0.55 + 0.45 * abs(uy)), min(r, yt * h / (2 * n))) }); } return L;
  }
  const yon2q = a => [0, sin(a / 2), 0, cos(a / 2)];

  // ================= 4) Eşyalar dünyası =================
  // esyalar: haritadaki eşyaların listesi (yerleri burada güncellenir). o: { kirildi(e, hiz, x, y, z, B), carpti(e, hiz, x, y, z, tur) }
  function dunya(esyalar = [], o = {}) {
    const canli = [], uste = new Map(); let kisiler = [];
    function cisim(e) {
      if (e.B) return e.B; const O = oz(e.t), q = e.q || yon2q(e.yon || 0), B = { e, O, qx: q[0], qy: q[1], qz: q[2], qw: q[3], px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, R: new Float64Array(9), I: O.I, nok: O.nok, kt: O.m, se: O.se, sf: O.sf, hava: O.mal === 'kumas' ? 0.5 : 0.08, cap: O.cap, dur: 0, t: 0, y0: e.y, x0: e.x, z0: e.z, ustu: null };
      matris(B); B.px = e.x + B.R[1] * O.hm; B.py = e.y + B.R[4] * O.hm; B.pz = e.z + B.R[7] * O.hm; e.B = B; canli.push(B);
      // üstünde ya da dayalı duranlar: bu eşya yerinden oynayınca onlar da düşer
      B.ustu = esyalar.filter(q2 => q2 !== e && !q2.B && abs(q2.y - e.y) < 3 && q2.y > e.y - 0.05 && hypot(q2.x - e.x, q2.z - e.z) < e.r + q2.r + 0.03 && (q2.y > e.y + 0.05 || q2.q)); return B;
    }
    // Serbest parça (kırık cam, düşen şapka…): { x, y, z (ağırlık merkezi), q, v, w, nok: [[x, y, z, r]…], yari: [a, b, c], kutle, sekme, surtunme, hava, omur, yaz(B), bitince(B), carpinca(hız, x, y, z, B) }
    function serbest(p) { const [a, b, c] = p.yari || [0.05, 0.05, 0.05], q = p.q || [0, 0, 0, 1], v = p.v || [0, 0, 0], w = p.w || [0, 0, 0], B = { p, qx: q[0], qy: q[1], qz: q[2], qw: q[3], px: p.x, py: p.y, pz: p.z, vx: v[0], vy: v[1], vz: v[2], wx: w[0], wy: w[1], wz: w[2], R: new Float64Array(9), I: [3 / (b * b + c * c), 3 / (a * a + c * c), 3 / (a * a + b * b)], nok: p.nok || [[-a, -b, -c, 0.004], [a, -b, -c, 0.004], [-a, b, -c, 0.004], [a, b, -c, 0.004], [-a, -b, c, 0.004], [a, -b, c, 0.004], [-a, b, c, 0.004], [a, b, c, 0.004]], kt: p.kutle ?? 0.1, se: p.sekme ?? 0.25, sf: p.surtunme ?? 0.55, hava: p.hava ?? 0.15, cap: hypot(a, b, c) + 0.02, dur: 0, t: 0, omur: p.omur ?? 20 }; matris(B); canli.push(B); return B; }
    function esitle(B) { const e = B.e, O = B.O; if (!e) return; e.x = B.px - B.R[1] * O.hm; e.y = B.py - B.R[4] * O.hm; e.z = B.pz - B.R[7] * O.hm; e.q = [B.qx, B.qy, B.qz, B.qw]; e.p = parcala(e, O); }
    function vur(e, x, y, z, dx, dy, dz, guc = 6.4) { const B = cisim(e), k = guc * (B.O.kir ? 0.64 : 1) / (1 + B.kt * 0.32); B.dur = 0; B.t = 0; B.vx += dx * k; B.vy += dy * k * 0.6 + k * 0.30; B.vz += dz * k; const rx = kis(x - B.px, -B.cap, B.cap), ry = kis(y - B.py, -B.cap, B.cap), rz = kis(z - B.pz, -B.cap, B.cap); tersI(B, ry * dz - rz * dy, rz * dx - rx * dz, rx * dy - ry * dx); const w = hypot(jx, jy, jz) * k * 0.7, s = w > 14 ? 14 / w * 0.7 * k : 0.7 * k; B.wx += jx * s; B.wy += jy * s; B.wz += jz * s; return B; }
    function patlat(x, y, z, R, guc = 7) { let n = 0; for (const e of esyalar.slice()) { const O = oz(e.t), ox = e.x - x, oy = e.y + O.hm - y + 0.3, oz_ = e.z - z, l = hypot(ox, oy, oz_); if (l > R || O.m > 60) continue; const B = cisim(e), k = guc * (1 - l / R) / (1 + O.m * 0.16), q = 1 / max(0.25, l); B.dur = 0; B.t = 0; B.vx += ox * q * k; B.vy += (max(0, oy * q) * 0.4 + 0.55) * k; B.vz += oz_ * q * k; B.wx += oz_ * q * k * 1.6; B.wz -= ox * q * k * 1.6; B.wy += (Math.random() - 0.5) * k; n++; } for (const B of canli) if (!B.e) { const ox = B.px - x, oy = B.py - y + 0.3, oz_ = B.pz - z, l = hypot(ox, oy, oz_); if (l < R) { const k = guc * 0.7 * (1 - l / R) / max(0.2, l); B.dur = 0; B.uyku = false; B.vx += ox * k; B.vy += oy * k + guc * 0.2; B.vz += oz_ * k; } } return n; }
    const komsu = [], sabit = []; const _s = { k: 1, x: 0, z: 0, r: 0, y1: 0, y2: 0 };
    function kirMi(B, hz) { const O = B.O; return O && O.kir && hz > O.kir; }
    function temas(B, h) {
      const { R, nok } = B; let deg_ = 0; darbe = 0;
      for (let i = 0; i < nok.length; i++) {
        const k = nok[i], rx = R[0] * k[0] + R[1] * k[1] + R[2] * k[2], ry = R[3] * k[0] + R[4] * k[1] + R[5] * k[2], rz = R[6] * k[0] + R[7] * k[1] + R[8] * k[2], r = k[3];
        for (const s of B.sabit) { const d = deg(s, B.px + rx, B.py + ry, B.pz + rz, r); if (!d) continue; if (d.ny > 0.5) deg_++; itme(B, null, rx - d.nx * r, ry - d.ny * r, rz - d.nz * r, d.nx, d.ny, d.nz, min(0.10, d.derin), s.tur); }
        if (B.py + ry - r < Hr.SINIR.y0) { deg_++; itme(B, null, rx, ry - r, rz, 0, 1, 0, min(0.1, Hr.SINIR.y0 - B.py - ry + r), 'tas'); }
        for (const e of B.komsu) {
          if (e.gitti) continue; const N = e.B, L = N && N.par || e.p; let i2 = 0; for (;;) { const c = L ? L[i2] : e; if (!c) break; _s.x = c.x; _s.z = c.z; _s.r = c.r; _s.y1 = c.y; _s.y2 = c.y + c.h; const d = deg(_s, B.px + rx, B.py + ry, B.pz + rz, r);
            if (d) { const { nx, ny, nz } = d, de = min(0.06, d.derin); if (ny > 0.5) deg_++; let N2 = e.B; if (!N2) { const vn = (B.vx + B.wy * rz - B.wz * ry) * nx + (B.vy + B.wz * rx - B.wx * rz) * ny + (B.vz + B.wx * ry - B.wy * rx) * nz; if (-vn * B.kt / (B.kt + oz(e.t).m) > (ny > 0.7 ? 0.9 : 0.16)) { N2 = cisim(e); hazirla(N2); } } const hz = itme(B, N2 || null, rx - nx * r, ry - ny * r, rz - nz * r, nx, ny, nz, de, OZ[Hr.TURLER[e.t].k]?.[2] || 'tahta'); if (N2 && hz > 0.8) { N2.dur = 0; if (kirMi(N2, hz * min(1.4, 0.5 + B.kt / N2.kt * 0.5))) N2.kirHiz = hz; } break; } if (!L) break; i2++; }
        }
        for (const c of kisiler) { if (hypot(B.px - c.x, B.pz - c.z) > B.cap + c.r + 0.2) continue; _s.x = c.x; _s.z = c.z; _s.r = c.r; _s.y1 = c.y; _s.y2 = c.y + c.h; const d = deg(_s, B.px + rx, B.py + ry, B.pz + rz, r); if (d) { YX = c.vx || 0; YZ = c.vz || 0; itme(B, null, rx - d.nx * r, ry - d.ny * r, rz - d.nz * r, d.nx, d.ny, d.nz, min(0.05, d.derin), 'kumas'); YX = YZ = 0; } }
      }
      B.hiz2 = hypot(B.vx, B.vy, B.vz); if (deg_) { const k = 1 - (B.O?.kure ? 1.1 : 2.4) * h; B.wx *= k; B.wy *= k; B.wz *= k; if (B.O?.kure) { const f = 1 - 0.45 * h; B.vx *= f; B.vz *= f; } }
      if (darbe > 0.7) { const hz = darbe, x = dx0, y = dy0, z = dz0, t = darT; if (B.e) { if (kirMi(B, hz)) B.kirHiz = hz; else if (B.t - (B.sesT ?? -1) > 0.09) { B.sesT = B.t; o.carpti?.(B.e, hz, x, y, z, t); } } else if (B.t - (B.sesT ?? -1) > 0.12) { B.sesT = B.t; B.p.carpinca?.(hz, x, y, z, B); } }
      if (deg_ && B.hiz2 < 0.09 && hypot(B.wx, B.wy, B.wz) < 0.35) B.dur += h; else B.dur = max(0, B.dur - h * 2);
    }
    // Bu karede cismin değebileceği duvarlar ve eşyalar
    function hazirla(B) {
      const c = B.cap + 0.10 + hypot(B.vx, B.vy, B.vz) * 0.06, L = hucre(B.px, B.pz); B.sabit = L ? L.filter(s => B.px + c > s.x1 && B.px - c < s.x2 && B.pz + c > s.z1 && B.pz - c < s.z2 && B.py + c > s.y1 && B.py - c < s.y2 && s.tur !== 'yaprak') : [];
      B.komsu = B.e ? esyalar.filter(e => { if (e === B.e || e.gitti) return false; const O = oz(e.t), w = c + O.cap; return abs(e.x - B.px) < w + 0.3 && abs(e.z - B.pz) < w + 0.3 && abs(e.y + O.h / 2 - B.py) < w + 0.3 && (e.B ? e.B.no === undefined || e.B.no < (B.no ?? 1e9) || true : true); }) : [];
    }
    function guncelle(dt, kisi = []) {
      if (!canli.length) return []; kisiler = kisi; const n = max(1, Math.round(dt / ALT)), h = dt / n, oynayan = []; for (const B of canli) if (!B.uyku) hazirla(B);
      for (let i = 0; i < n; i++) { for (let k = 0; k < canli.length; k++) { const B = canli[k]; if (B.uyku) continue; yurut(B, h); if (B.e) { B.par = null; const e = B.e; e.x = B.px - B.R[1] * B.O.hm; e.y = B.py - B.R[4] * B.O.hm; e.z = B.pz - B.R[7] * B.O.hm; if (B.R[4] < 0.97 || B.O.kure) { e.q = [B.qx, B.qy, B.qz, B.qw]; B.par = parcala(e, B.O); } e.p = B.par; } } for (let k = 0; k < canli.length; k++) { const B = canli[k]; if (!B.uyku) { if (!B.sabit) hazirla(B); temas(B, h); } } }
      for (let i = canli.length - 1; i >= 0; i--) {
        const B = canli[i], e = B.e; B.t += dt; if (!e) { if (B.uyku) { if (B.t > B.omur) { canli.splice(i, 1); B.p.bitince?.(B); } continue; } if (B.dur > 0.3 || B.t > 9) B.uyku = true; B.p.yaz?.(B); if (B.t > B.omur || B.py < Hr.SINIR.y0 - 2) { canli.splice(i, 1); B.p.bitince?.(B); } continue; }
        if (B.kirHiz) { e.gitti = true; const j = esyalar.indexOf(e); if (j >= 0) esyalar.splice(j, 1); canli.splice(i, 1); e.B = null; (B.ustu || []).forEach(q => { if (!q.gitti && !q.B) cisim(q); }); o.kirildi?.(e, B.kirHiz, B.px, B.py, B.pz, B); continue; }
        if (B.ustu && hypot(e.x - B.x0, e.y - B.y0, e.z - B.z0) > 0.05) { B.ustu.forEach(q => { if (!q.gitti && !q.B) cisim(q); }); B.ustu = null; }
        if (![B.px, B.py, B.pz, B.qx, B.qw].every(Number.isFinite) || B.py < Hr.SINIR.y0 - 1 || abs(B.px) > 60 || abs(B.pz) > 60) { e.x = B.x0; e.y = B.y0; e.z = B.z0; e.q = null; e.p = null; e.B = null; canli.splice(i, 1); oynayan.push(e); continue; }
        esitle(B); oynayan.push(e); if (B.dur > 0.30 || B.t > 14 && B.hiz2 < 0.6 || B.t > 25) { if (B.R[4] > 0.992) { const y = Math.atan2(2 * (B.qx * B.qz + B.qy * B.qw), 1 - 2 * (B.qx * B.qx + B.qy * B.qy)); e.q = B.O.kure ? e.q : yon2q(y); e.yon = y; if (!B.O.kure) e.p = null; } e.B = null; canli.splice(i, 1); e.durdu = true; }
      }
      return oynayan;
    }
    return { canli, cisim, serbest, vur, patlat, guncelle, temizle() { canli.splice(0).forEach(B => { if (B.e) B.e.B = null; else B.p.bitince?.(B); }); } };
  }

  // ================= 5) Görüntü için ışın: duvar, zemin ve mobilya =================
  // { x, y, z, nx, ny, nz, tur, t } ya da null
  function isin(ox, oy, oz_, dx, dy, dz, menzil = 60, H = null) { const r = Hr.isin(H, [ox, oy, oz_], [dx, dy, dz], menzil); if (r.tip === 'bos' || r.tip === 'duvar') return null; const n = Hr.yuzeyYonu(r, [dx, dy, dz]), [x, y, z] = r.nokta; return { x, y, z, nx: n[0], ny: n[1], nz: n[2], t: r.t, tur: r.tip === 'esya' ? oz(r.ref.t).mal : n[1] > 0.7 && y - yerY(x, z, y) < 0.05 && (abs(y) < 0.05 || abs(y - Hr.KAT1) < 0.05) ? zeminTur(x, z, y) : CINS[r.ref?.m] || 'tahta' }; }
  // Bir turda uçan cismin yolu: hedefe tam ulaşan atış hızı
  function atisHizi(x, y, z, hx, hy, hz, hiz) { const ux = hx - x, uy = hy - y, uz = hz - z, t = max(0.02, hypot(ux, uy, uz) / hiz); return [ux / t, uy / t + G * t / 2, uz / t, t]; }
  return { G, oz, OZ, dunya, parcala, yon2q, yerY, evde, zeminTur, isin, atisHizi, kur() { }, SEKILLER: S, hucre };
})();

if (typeof module !== 'undefined') module.exports = Fizik;
