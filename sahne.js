// =============================================================
// SaklanKaç - SAHNE: ekranda görünen her şeyi bir araya getirir
// Konak, bahçe, eşyalar, cadılar, aşçılar, havada uçan domates, kırılan parçalar, sallanan lambalar, kedi, tuzak, ağ,
// günün saati ve hava, menüdeki gezinti. Kuralları bilmez; oyun.js ne derse onu gösterir.
// =============================================================

const Sahne = (() => {
  const T = THREE, H = Harita, { PI, sin, cos, min, max, hypot, abs, atan2, random, sqrt, floor, ceil, exp, round } = Math;
  const kis = (v, a, b) => (v < a ? a : v > b ? b : v), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, yak = (e, h, s, dt) => e + (h - e) * (1 - exp(-dt * s)), rn = a => (random() - 0.5) * 2 * a, rs = (a, b = 0) => b + random() * (a - b), sar = a => a - 2 * PI * round(a / (2 * PI));
  const RENKLER = [0xe84a3a, 0x3a8ae8, 0x4ac85a, 0xf0c02a, 0xb05ae8, 0xf08a2a, 0x2ac8c8, 0xe85aa8, 0x8a5a3a, 0xd8d8e8], RENK_AD = ['Kırmızı', 'Mavi', 'Yeşil', 'Sarı', 'Mor', 'Turuncu', 'Turkuaz', 'Pembe', 'Kahve', 'Beyaz'], hex = n => '#' + n.toString(16).padStart(6, '0');
  const SES = (ad, x, y, z, g) => { if (typeof Ses !== 'undefined' && Ses.yer) Ses.yer(ad, x, y, z, g); };
  const scene = new T.Scene(), kamera = new T.PerspectiveCamera(66, 1, 0.08, 2600), Y1 = new T.Vector3(0, 1, 0);
  const _v = new T.Vector3(), _v2 = new T.Vector3(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), _m2 = new T.Matrix4(), _e = new T.Euler(), _k = new T.Sphere();
  let hazirMi = false, SAAT = '', GECE = 0, YAG = 0, sn = 0, alisma = 0, kip = 'menu', karart = 1, gecK = 0, sarsK = 0, fovH = 66, fovE = 66, dusuk = 1;

  // ================= Yükleme =================
  const nefes = () => new Promise(r => { let b = false; const f = () => { if (!b) { b = true; setTimeout(r, 0); } }; requestAnimationFrame(f); setTimeout(f, 70); });
  async function hazirla(kanvas, ilerle = () => { }, saat = 'aksam') {
    const is = [
      ['Mumlar yakılıyor', 3, async p => { Gorsel.kur(kanvas); Doku.gurultuKur(); kamera.layers.set(0); scene.add(kamera); Gorsel.gunesKur(scene); Gok.kur(scene); p(0.3); await nefes(); Alet.malzemeler(); Isik.kur(); }],
      ['Kiler diziliyor', 7, p => Esya3B.hazirla(p)],
      ['Cadılar süpürgesine biniyor', 6, async p => { if (typeof Insan !== 'undefined') await Insan.hazirla(scene, p); }],
      ['Konak döşeniyor', 3, () => { Konak.kur(scene); }],
      ['Bahçe yeşeriyor', 5, async p => { Doga.kur(scene); p(0.7); await nefes(); Gorsel.ORTAK.zIsikH.value = Konak.isikHaritasi(); }],
      ['Kazan kaynıyor', 2, () => { Fizik.kur(); Efekt.kur(scene); if (typeof Kedi !== 'undefined') Kedi.kur(scene); scene.add(esyaG); bolKur(); duranKur(); suslerKur(); yarasaKur(); kaynaklar(); parcaD = Fizik.dunya([], {}); esyalarKur(H.uret(4242)); }],
      ['Gökyüzü boyanıyor', 6, async p => { const g = Gok.hazirla(saat); if (g) while (!g.adim(64)) { p(g.oran); await nefes(); } }],
      ['Son dokunuşlar', 10, async p => { isikAyarla(saat); await derle(v => p(v * 0.55)); saatAyarla(saat); await isit(v => p(0.55 + 0.45 * v)); }],
    ];
    const top = is.reduce((a, b) => a + b[1], 0); let v = 0; for (const [ad, w, f] of is) { ilerle(v / top, ad); await nefes(); const t0 = performance.now(); await f(p => ilerle((v + w * (p || 0)) / top, ad)); sureler.push([ad, Math.round(performance.now() - t0)]); v += w; } ilerle(1, 'Hazır'); hazirMi = true;
    Gorsel.onarinca(() => { Gok.unut(); setTimeout(() => saatAyarla(SAAT), 0); }); Gorsel.degisince(() => { Doga.otlar.forEach(m => { m.visible = Gorsel.A.ot > 0; }); kaliteBak(); if (!Gok.varMi(SAAT)) saatAyarla(SAAT); }); kaliteBak();
  }
  function kaliteBak() { dusuk = { dusuk: 0.5, orta: 0.72, yuksek: 1, ultra: 1.25 }[Gorsel.kalite] ?? 1; }
  async function derle(p) {
    const ren = Gorsel.ren; Gorsel.boyutla(false); kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); hepsiGor(); if (!ren.compileAsync) return; const L = [scene, Gorsel.ekSahne, Gorsel.kiranSahne].filter(Boolean); let bit = 0;
    for (const q of L) { ren.setRenderTarget(Gorsel.hedefler.ana || null); let is; try { is = ren.compileAsync(q, kamera); } catch (e) { /* */ } ren.setRenderTarget(null); await Promise.race([is, new Promise(r => setTimeout(r, 15000))]).catch(() => { }); p(++bit / L.length); await nefes(); }
  }
  async function isit(p) {
    const Y = [[[-6, 2, 3], [0, 1, -8]], [[-14, 2, -10], [-20, 1, -16]], [[14, 2, 8], [18, 1, -12]], [[0, 9, 8], [0, 7, -10]], [[-8, -3, -6], [0, -3, 0]], [[2, 2, 34], [0, 6, 18]], [[-10, 6, -21], [-20, 6, -18]]];
    for (let i = 0; i < Y.length; i++) { kamera.position.set(...Y[i][0]); kamera.lookAt(...Y[i][1]); kamera.updateMatrixWorld(); gorunurluk(); nesneCiz(); Efekt.guncelle(1 / 60, kamera); Gorsel.golgeYenile(); Gorsel.ciz(scene, kamera, 1 / 60); p((i + 1) / Y.length); await nefes(); }
  }

  // ================= Günün saati ve hava =================
  function isikAyarla(ad) {
    if (!Gok.SAATLER[ad]) ad = 'aksam'; SAAT = ad; GECE = { gece: 1, aksam: 0.45 }[ad] || 0; YAG = ad === 'yagmur' ? 1 : 0;
    scene.environment = Gok.ayarla(ad, [0.17, 0.19, 0.10]); Isik.saat(ad); lambaYaz(1); Gorsel.ORTAK.zLambaDis.value = GECE ? 0.3 + 0.7 * GECE : YAG * 0.35; Konak.gece(max(GECE, YAG * 0.6)); if (typeof Kedi !== 'undefined') Kedi.gece = GECE; Efekt.ortam({ ad, gece: GECE, yagmur: YAG });
  }
  function saatAyarla(ad) { isikAyarla(ad); Gorsel.kesinti(); yansit(); Gorsel.golgeYenile(); if (typeof Ses !== 'undefined') Ses.ortam?.({ saat: SAAT, gece: GECE, yagmur: YAG }); }
  // Oyunu takmadan: gökyüzünü her karede birkaç satır boyar; hazır olunca kararıp açılarak o saate geçer
  let gokIs = null, istenen = '';
  function saatHazirla(ad) { if (!hazirMi || !Gok.SAATLER[ad] || Gok.varMi(ad) || gokIs?.ad === ad) return; gokIs = Gok.hazirla(ad); if (gokIs) gokIs.ad = ad; }
  function saatIste(ad) { if (!Gok.SAATLER[ad]) return; istenen = ad; saatHazirla(ad); }
  function lambaYaz(k) { const l = Isik.lamba * k, L = Gorsel.ORTAK.zLamba.value; L.setRGB(l, l * 0.76, l * 0.50); }
  // Salonun ortasından çekilen küp fotoğraf: parlak yüzeyler pencereyi, ateşi ve lambayı yansıtır
  function yansit() {
    const p = new T.Vector3(-3, 2.2, 6); hepsiGor(); const gizle = [esyaG]; KIS.forEach(K => { for (const a in K.c) gizle.push(K.c[a].g); }); const t = Gorsel.yansimaCek(scene, p, gizle), L = Object.values(Alet.M); if (Mobilya.sivi.m) L.push(Mobilya.sivi.m);
    for (const m of L) if (m?.defines?.ZIC || m === Mobilya.sivi.m) { const ilk = !m.envMap; m.envMap = t; if (ilk) m.needsUpdate = true; } Gorsel.ORTAK.zYansO.value = max(0.05, Isik.aydinlik(p.x, p.y, p.z));
  }

  // ================= Görünürlük (hız) =================
  // Kat kat: bodrum · alt kat · üst kat · dışarısı. Katlar birbirini yalnız merdiven boşluklarından, dışarıyı pencerelerden görür.
  // Görülmeyen bölge çizilmez, gölgesi sürer.
  const evde = (x, z) => abs(x) < 24.2 && abs(z) < 18.2, katAd = (x, y, z) => (y < -0.3 ? 'b' : !evde(x, z) || y > 13.35 ? 'd' : y < 6.8 ? 'a' : 'u');
  const GECIS = [[-10.75, -8.9, 9], [0, -5, 15], [-20.25, 6.1, 9], [17, -13, 8]], KG = { a: true, u: true, b: true, d: true }, _fr = new T.Frustum(), _pm = new T.Matrix4(), DUZ = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const DELIK = [[H.BOD_DELIK, -0.4], [H.UST_DELIK[0], H.KAT1], [H.UST_DELIK[1], H.KAT1], [H.CATI_DELIK, H.CATI]].map(([[x0, x1, z0, z1], y]) => new T.Box3(new T.Vector3(x0, y - 0.45, z0), new T.Vector3(x1, y + 0.1, z1)));      // boşluk ekrandaysa öteki kat da çizilir
  let kamKat = 'd', BOL = [];
  function bolKur() { BOL = Object.entries(Konak.TAKIM).map(([ad, g]) => { const kat = ad === 'bod' ? 'b' : ad[0] === 'm' ? 'a' : ad[0] === 'u' ? 'u' : ad === 'cati' ? 'c' : 'd', bahce = ad[0] === 'b' && ad !== 'bod'; return { ad, g, b: g.userData.kutu, kat, bahce, es: kat === 'd' ? (bahce ? 15 : 20) : 13 }; }); }
  // plan üzerinde: kamera ile nokta arasına ev giriyor mu
  function evArada(px, pz, qx, qz) { let a = 0, b = 1; for (const [p, u, l, h] of [[px, qx - px, -23.8, 23.8], [pz, qz - pz, -17.8, 17.8]]) { if (abs(u) < 1e-6) { if (p < l || p > h) return false; continue; } const s = (l - p) / u, t = (h - p) / u; a = max(a, min(s, t)); b = min(b, max(s, t)); } return a < b; }
  const ardinda = (p, b) => evArada(p.x, p.z, b.min.x, b.min.z) && evArada(p.x, p.z, b.max.x, b.min.z) && evArada(p.x, p.z, b.min.x, b.max.z) && evArada(p.x, p.z, b.max.x, b.max.z);
  function hepsiGor() { for (const h in KG) KG[h] = true; for (const q of BOL) Konak.takim(q.g, 1); }
  function gorunurluk() {
    const p = kamera.position; _pm.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); kamKat = katAd(p.x, p.y, p.z); const y = i => hypot(p.x - GECIS[i][0], p.z - GECIS[i][1]) < GECIS[i][2] || _fr.intersectsBox(DELIK[i]), k = kamKat;
    for (const h in KG) KG[h] = h === k || (h === 'b' || k === 'b' ? (h === 'a' || k === 'a') && y(0) : h === 'd' || k === 'd' ? true : y(1) || y(2)); const cati = k === 'd' || k === 'u' && y(3);
    for (const q of BOL) {
      let v = (q.kat === 'c' ? cati : KG[q.kat]) && _fr.intersectsBox(q.b); if (v && q.bahce && k === 'd' && p.y < 8) v = !ardinda(p, q.b);
      const u = q.b.distanceToPoint(p); Konak.takim(q.g, !v ? 0 : u < q.es * dusuk + (q.g.userData.hal === 1 ? 1.2 : 0) ? 1 : 2);
    }
    Gorsel.golgeIc = k !== 'd' || abs(p.x) < 32 && abs(p.z) < 26;
    if (KG.d) { for (let i = 0; i < 4; i++) { const q = _fr.planes[i]; DUZ[i][0] = q.normal.x; DUZ[i][1] = q.normal.y; DUZ[i][2] = q.normal.z; DUZ[i][3] = q.constant; } Doga.otSec(p, DUZ); }
  }

  // ================= Eşyalar: her türün bütün örnekleri tek çizimde =================
  // Yakındaki ayrıntılı, uzaktaki sade modelle çizilir; güneş gören yerdekiler gölge düşürür. Kılığa giren cadı da aynı yoldan
  // çizildiği için gerçek eşyadan hiçbir farkı yoktur.
  // Çok uzakta ve gölgede kullanılan en sade model: aynı göze düşen köşeler tek köşede toplanır, köşe verisi ortak kalır
  function ozet(geo, R) {
    const p = geo.attributes.position, nm = geo.attributes.normal, yz = geo.attributes.aYuz, I0 = geo.index, n0 = I0.count / 3; if (n0 < 700) return geo; let son = null;
    for (const oran of [0.07, 0.10, 0.13, 0.16]) {
      const h = R * oran, G = new Map(), yn = new Int32Array(p.count).fill(-1), T0 = []; for (let i = 0; i < p.count; i++) { const x = nm.getX(i), y = nm.getY(i), z = nm.getZ(i), ax = abs(x), ay = abs(y), az = abs(z), yon = ax > ay && ax > az ? (x > 0 ? 0 : 1) : ay > az ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5, k = (((Math.round(p.getX(i) / h) + 2048) * 4096 + Math.round(p.getY(i) / h) + 2048) * 4096 + Math.round(p.getZ(i) / h) + 2048) * 6 + yon + (yz ? floor(yz.getX(i)) * 1e12 : 0); let g = G.get(k); if (g === undefined) { g = T0.length; G.set(k, g); T0.push([0, 0, 0, 0, -1, 1e9]); } const t = T0[g]; t[0] += p.getX(i); t[1] += p.getY(i); t[2] += p.getZ(i); t[3]++; yn[i] = g; }
      for (let i = 0; i < p.count; i++) { const t = T0[yn[i]], u = hypot(p.getX(i) - t[0] / t[3], p.getY(i) - t[1] / t[3], p.getZ(i) - t[2] / t[3]); if (u < t[5]) { t[5] = u; t[4] = i; } }
      const I = [], var_ = new Set(); for (let i = 0; i < n0 * 3; i += 3) { const a = yn[I0.getX(i)], b = yn[I0.getX(i + 1)], c = yn[I0.getX(i + 2)]; if (a === b || b === c || a === c) continue; const m = min(a, b, c), M = max(a, b, c), k = (m * 65536 + (a + b + c - m - M)) * 65536 + M; if (var_.has(k)) continue; var_.add(k); I.push(T0[a][4], T0[b][4], T0[c][4]); }
      const g = new T.BufferGeometry(); g.attributes = { ...geo.attributes }; g.setIndex(I); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData.paylasimli = true; son = g; if (I.length / 3 < max(500, n0 * 0.30)) break;
    } return son;
  }
  const TB = [], NES = [], esyaG = new T.Group(); esyaG.name = 'esyalar'; let nNo = 0;
  function tip(t) {
    if (TB[t]) return TB[t]; const P = Esya3B.parcalar(t), U = Esya3B.parcalar(t, true), kutu = new T.Box3(); for (const p of P) { if (!p.geo.boundingBox) p.geo.computeBoundingBox(); kutu.union(p.geo.boundingBox); }
    const c = kutu.getCenter(new T.Vector3()), b = kutu.getSize(new T.Vector3()); const R = b.length() / 2, Z = U.map(p => p.geo.attributes.aYuz ? { ...p, geo: ozet(p.geo, R) } : p); return (TB[t] = { t, P, U, Z, c, kutu, R, en: max(b.x, b.y, b.z), L: { y: [], u: [], z: [], g: [] }, D: {} });
  }
  // o: { golge }
  function nesneEkle(t, o = {}) { tip(t); const n = { no: ++nNo, t, v: 0, M: new Float32Array(16), x: 0, y: 0, z: 0, R: 1, kat: 'd', gor: true, golge: o.golge !== false }; NES.push(n); return n; }
  function nesneMat(n, m, ol = 1) { m.toArray(n.M); const b = TB[n.t]; _v.copy(b.c).applyMatrix4(m); n.x = _v.x; n.y = _v.y; n.z = _v.z; n.R = b.R * ol; n.kat = katAd(n.x, n.y, n.z); n.v++; return n; }
  function nesneKoy(n, x, y, z, q = 0, ol = 1) { if (typeof q === 'number') _q.setFromAxisAngle(Y1, q); else if (q.isQuaternion) _q.copy(q); else _q.set(q[0], q[1], q[2], q[3]); return nesneMat(n, _m.compose(_p.set(x, y, z), _q, _s.setScalar(ol)), ol); }
  function nesneSil(n) { zincirSil(n); const i = NES.indexOf(n); if (i >= 0) { NES[i] = NES[NES.length - 1]; NES.pop(); } }
  // Avize olmuş cadı ve avize kopyası da gerçekleri gibi tavandan zincirle sarkar
  function zincirSil(n) { if (!n.zin) return; scene.remove(n.zin); n.zin.traverse(m => m.geometry?.dispose()); n.zin = null; }
  function zincirle(n, x, y, z) {
    if (H.TURLER[n.t].k !== 'avize') return; const alt = y + H.TURLER[n.t].h, ust = H.tavanBul(x, z, alt), L = ust - alt; if (L < 0.06 || ust > H.SINIR.y1 - 0.1) { if (n.zin) n.zin.visible = false; return; }
    if (!n.zin || abs(L / n.zinL - 1) > 0.10) { zincirSil(n); const t = new Alet.Torba(), g = new T.Group(); Dekor.zincir(new Alet.Kalem(t), 0, -L, 0, 0); t.bitir(g, Alet.M); g.name = 'zincir'; scene.add(g); n.zin = g; n.zinL = L; }
    n.zin.visible = n.gor !== false; n.zin.scale.y = L / n.zinL; n.zin.position.set(x, ust, z);
  }
  function agYaz(b, alan, P, L, golge) {
    let d = b.D[alan]; const n = L.length; if (!n) { if (d && d.n) { d.n = 0; for (const m of d.M) m.visible = false; } return; }
    if (!d || d.kap < n) {
      if (d) for (const m of d.M) { esyaG.remove(m); m.dispose(); } const kap = max(6, ceil(n * 1.6)), a = new T.InstancedBufferAttribute(new Float32Array(kap * 16), 16); a.setUsage(T.DynamicDrawUsage); d = b.D[alan] = { kap, a, M: [], n: 0, iz: NaN };
      for (const p of P) { if (golge && !p.golge) continue; const m = new T.InstancedMesh(p.geo, p.mal, 1); m.instanceMatrix = a; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = !golge; m.castShadow = golge; if (golge) { m.layers.mask = 1 << Gorsel.GK; if (p.derin) m.customDepthMaterial = p.derin; } m.name = H.TURLER[b.t].k; esyaG.add(m); d.M.push(m); }
    }
    let iz = n; for (let i = 0; i < n; i++) iz = (iz * 31 + L[i].no * 7 + L[i].v) | 0;
    if (iz !== d.iz) { d.iz = iz; const A = d.a.array; for (let i = 0; i < n; i++) A.set(L[i].M, i * 16); d.a.clearUpdateRanges(); d.a.addUpdateRange(0, n * 16); d.a.needsUpdate = true; } if (d.n !== n) { d.n = n; for (const m of d.M) { m.count = n; m.visible = true; } }
  }
  function nesneCiz() {
    const p = kamera.position, gm = min(26, Gorsel.A.alan * 1.5 || 20); for (const b of TB) if (b) b.L.y.length = b.L.u.length = b.L.z.length = b.L.g.length = 0;
    for (const n of NES) {
      if (!n.gor) continue; const b = TB[n.t], d = hypot(n.x - p.x, n.y - p.y, n.z - p.z); if (d > n.R * 300 * dusuk + 6) continue;
      if (n.golge && d < gm + n.R && n.kat !== 'b' && (n.kat === 'd' || KG[n.kat] && (abs(n.x) > 17 || abs(n.z) > 11))) b.L.g.push(n); if (!KG[n.kat]) continue; _k.center.set(n.x, n.y, n.z); _k.radius = n.R; if (!_fr.intersectsSphere(_k)) continue; (d < (2.0 + 17 * n.R) * dusuk ? b.L.y : d < (3.5 + 36 * n.R) * dusuk ? b.L.u : b.L.z).push(n);
    }
    for (const b of TB) if (b) { agYaz(b, 'y', b.P, b.L.y, false); agYaz(b, 'u', b.U, b.L.u, false); agYaz(b, 'z', b.Z, b.L.z, false); agYaz(b, 'g', b.Z, b.L.g, true); }
  }
  // Oyun başında yerinde duran, haritanın kendi parçası olan eşyalar: sandalyeler, kasalar, kuyu
  function duranKur() {
    const no = H.TUR_NO, ek = (ad, x, y, z, yon = 0) => nesneKoy(nesneEkle(no[ad]), x, y, z, yon); for (const s of Mobilya.SANDALYE) ek('sandalye', s.x, s.y, s.z, s.yon);
    for (const [x, y, z, w, h, d, r] of Mobilya.KASA) { const n = nesneEkle(no.kasa), b = TB[n.t].kutu, sx = w / (b.max.x - b.min.x), sy = h / (b.max.y - b.min.y), sz = d / (b.max.z - b.min.z); nesneMat(n, _m.compose(_p.set(x, y, z), _q.setFromAxisAngle(Y1, r || 0), _s.set(sx, sy, sz)), max(sx, sy, sz)); } ek('kuyu', -6, 0, 36);
  }

  // ---------- Turun eşyaları ----------
  let EH = null; const OYN = new Set();
  function esyalarKur(h) { esyalarTemizle(); EH = h; h.esyalar.forEach(e => { const n = e.n = nesneEkle(e.t); n.p = [e.x, e.y, e.z]; n.q = new T.Quaternion(); if (e.q) n.q.fromArray(e.q); else n.q.setFromAxisAngle(Y1, e.yon); nesneKoy(n, e.x, e.y, e.z, n.q); }); }
  function esyalarTemizle() { if (EH) EH.esyalar.forEach(e => { if (e.n) { nesneSil(e.n); e.n = null; } }); EH = null; OYN.clear(); parcalarTemizle(); [...MR.keys()].forEach(mermiSil); [...TUZ.keys()].forEach(tuzakSil); aglar.forEach(a => scene.remove(a.g)); aglar.length = 0; if (typeof Kedi !== 'undefined') Kedi.temizle(); isaretKoy(null); hayaletGoster(null); if (hazirMi) { Efekt.temizle?.(); kaynaklar(); } }
  // ev sahibinden yeni yer geldi (e.x, e.y, e.z, e.q yazıldı): oraya yumuşakça gider
  function esyaPoz(e) { if (e.n) OYN.add(e); }
  function esyaAnlik(e) { const n = e.n; if (!n) return; n.p[0] = e.x; n.p[1] = e.y; n.p[2] = e.z; if (e.q) n.q.fromArray(e.q); else n.q.setFromAxisAngle(Y1, e.yon); nesneKoy(n, e.x, e.y, e.z, n.q); OYN.delete(e); }
  function esyaGit(e) { if (e.n) { nesneSil(e.n); e.n = null; } OYN.delete(e); }
  function esyaYurut(dt) { const k = 1 - exp(-dt * 21); for (const e of OYN) { const n = e.n; if (!n) { OYN.delete(e); continue; } if (e.q) _q2.fromArray(e.q); else _q2.setFromAxisAngle(Y1, e.yon); const p = n.p, dx = e.x - p[0], dy = e.y - p[1], dz = e.z - p[2], ac = n.q.angleTo(_q2); if (abs(dx) + abs(dy) + abs(dz) < 0.002 && ac < 0.004 || hypot(dx, dy, dz) > 6) { esyaAnlik(e); continue; } p[0] += dx * k; p[1] += dy * k; p[2] += dz * k; n.q.slerp(_q2, k); nesneKoy(n, p[0], p[1], p[2], n.q); } }

  // ---------- Kılık seçerken hedefin parlaması ve yerleşme gölgesi ----------
  const parMat = renk => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(renk) }, guc: { value: 1 }, dolu: { value: 0 }, zZaman: Gorsel.ORTAK.zZaman },
    vertexShader: 'varying vec3 vN, vG; varying float vY; void main() { vec3 p = position + normal * 0.006; vec4 mv = modelViewMatrix * vec4( p, 1.0 ); vN = normalMatrix * normal; vG = - mv.xyz; vY = ( modelMatrix * vec4( p, 1.0 ) ).y; gl_Position = projectionMatrix * mv; gl_Position.z -= 0.0004 * gl_Position.w; }',
    fragmentShader: 'uniform vec3 c; uniform float guc, dolu, zZaman; varying vec3 vN, vG; varying float vY; void main() { float f = pow( 1.0 - abs( dot( normalize( vN ), normalize( vG ) ) ), 2.0 ), s = smoothstep( 0.55, 1.0, 0.5 + 0.5 * sin( vY * 42.0 - zZaman * 6.0 ) ), a = ( f * 1.5 + dolu * ( 0.16 + 0.30 * s ) ) * guc; gl_FragColor = vec4( c * a, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  let isM = null, isE = null, hyM = null, hyT = -1;
  function isaretKoy(e) { isE = e || null; if (!e || !hazirMi) { if (isM) isM.visible = false; return; } if (!isM) { isM = new T.Mesh(undefined, parMat(0xffb648)); isM.renderOrder = 4; scene.add(isM); } const t = e.t ?? -1; if (t < 0) { isM.visible = false; return; } isM.geometry = tip(t).U[0].geo; isM.visible = true; }
  function hayaletGoster(t, x, y, z, yon, uygun) { if (t === null || t === undefined || t < 0 || !hazirMi) { if (hyM) hyM.visible = false; return; } if (!hyM) { hyM = new T.Mesh(undefined, parMat(0x6affa0)); hyM.renderOrder = 4; scene.add(hyM); } if (hyT !== t) { hyT = t; hyM.geometry = tip(t).U[0].geo; } hyM.visible = true; hyM.position.set(x, y, z); hyM.rotation.y = yon; hyM.material.uniforms.c.value.set(uygun ? 0x5affa0 : 0xff4a3a); hyM.material.uniforms.dolu.value = 1; hyM.material.uniforms.guc.value = 0.75 + 0.15 * sin(sn * 5); }

  // ================= Sallanan ve oynayan süsler =================
  // Fener, avize, tava, hevenk gerçek bir sarkaç gibi sallanır; tablo eğrilir; kaşık titrer
  const SUSN = new Map(), ASILI = new Set(['fener', 'ot', 'kasik', 'asiliTencere', 'avize']), IKI = new Set();
  function suslerKur() {
    const N = H.TUR_NO, kol = new Alet.Torba(), K = new Alet.Kalem(kol), dem = '#2c2a2b';
    for (const s of H.SUS_HEDEF) {
      const ad = H.SUS_TUR[s.tip]; if (ad === undefined || (s.tip === 'pencere' && !s.kapali)) continue; const u = { s, t: N[ad], asili: ASILI.has(s.tip), ust: s.ip ?? s.y + s.h + 0.05, ry: s.ry || 0, ax: 0, az: 0, hx: 0, hz: 0, egik: 0, sars: 0, cy: s.y + s.h / 2, zin: null, w: 9.81 }; u.n = nesneEkle(u.t); SUSN.set(s.id, u);
      if (s.tip === 'avize') { const t = new Alet.Torba(), L = u.ust - (s.y + s.h); if (L > 0.05) { Dekor.zincir(new Alet.Kalem(t), 0, -L, 0, 0); const g = new T.Group(); g.position.set(s.x, u.ust, s.z); t.bitir(g, Alet.M); g.name = 'zincir'; scene.add(g); u.zin = g; } u.w = 9.81 / max(0.7, L + 0.3) * 2.2; }
      else if (s.tip === 'fener') { const k = K.ic(s.x, s.y + s.h, s.z, u.ry), dis = katAd(s.x, s.y, s.z) === 'd', m = dis ? 'demir' : 'idemir', d = -(evDuvar(s) || 0.3); k.g(m, Sekil.boru([[0, 0.02, d], [0, 0.13, d + 0.05], [0, 0.17, d * 0.45], [0, 0.10, -0.012], [0, 0.045, 0.002], [0, 0.012, 0.018]], 0.011, { seg: 6, adim: 18 }), null, dem); k.k(m, 0, -0.09, d + 0.008, 0.07, 0.24, 0.014, dem, 0.004); k.g(m, Sekil.boru([[0, -0.04, d + 0.01], [0, -0.01, d * 0.55], [0, 0.10, d * 0.40]], 0.007, { seg: 5, adim: 12 }), null, dem); u.w = 30; }
      else u.w = 26; susYaz(u);
    }
    const g = new T.Group(); g.name = 'kollar'; g.userData.sabit = 1; kol.bitir(g, Alet.M); scene.add(g);
  }
  const evDuvar = s => { const f = [sin(s.ry || 0), cos(s.ry || 0)]; for (let d = 0.05; d < 0.7; d += 0.01) if (H.carpR ? false : 0) return d; const X = f[0] ? (abs(abs(s.x) - 24) < 0.8 ? abs(24 - abs(s.x)) : 0) : 0, Z = f[1] ? (abs(abs(s.z) - 18) < 0.8 ? abs(abs(s.z) - (abs(s.z) > 18 ? 18.4 : 18)) : 0) : 0; return max(X, Z) || 0.3; };
  const RP = new T.Matrix4().makeRotationY(PI / 2).multiply(new T.Matrix4().makeRotationZ(PI / 2)).multiply(new T.Matrix4().makeTranslation(0, -0.15, 0));
  function susYaz(u) {
    const s = u.s; if (s.tip === 'agacTepe') { nesneKoy(u.n, s.x, 0, s.z, 0.7); return; }
    if (u.asili) { _q.setFromEuler(_e.set(u.ax, 0, u.az, 'XYZ')).multiply(_q2.setFromAxisAngle(Y1, u.ry)); _m.compose(_p.set(s.x, u.ust, s.z), _q, _s.setScalar(1)); if (s.tip === 'asiliTencere') _m.multiply(_m2.makeTranslation(0, -0.42, 0)).multiply(RP); else _m.multiply(_m2.makeTranslation(0, s.tip === 'fener' ? -0.035 - TB[u.t].kutu.max.y : s.y - u.ust, s.tip === 'ot' ? -0.26 : 0)); nesneMat(u.n, _m); if (u.zin) u.zin.rotation.set(u.ax, 0, u.az); return; }
    const t = u.sars > 0 ? sin(sn * 46) * u.sars : 0; _q.setFromAxisAngle(Y1, u.ry); if (s.tip === 'tablo') { _m.compose(_p.set(s.x, s.y + 0.9, s.z), _q, _s.setScalar(1)).multiply(_m2.makeRotationZ(u.egik + t * 0.10)).multiply(_m2.makeTranslation(0, -0.9, 0)); nesneMat(u.n, _m); return; }
    _m.compose(_p.set(s.x, s.y, s.z), _q, _s.setScalar(1)).multiply(_m2.makeRotationFromEuler(_e.set(t * 0.03, 0, t * 0.05))); nesneMat(u.n, _m);
  }
  function susVur(id, dx, dz, guc = 1) {
    const u = SUSN.get(id); if (!u) return; const s = u.s, l = hypot(dx, dz) || 1; dx /= l; dz /= l; IKI.add(u);
    if (u.asili) { const k = (s.tip === 'avize' ? 0.75 : 3.0) * guc; u.hx += dz * k; u.hz -= dx * k; } else if (s.tip === 'tablo') { u.egik = kis(u.egik + (random() < 0.5 ? -1 : 1) * rs(0.34, 0.12) * guc, -0.7, 0.7); u.sars = 0.5; } else u.sars = 0.6 * guc;
    if (s.tip === 'agacTepe') Efekt.vurus({ x: s.x, y: s.y + s.h * 0.4, z: s.z, nx: -dx, ny: 0.3, nz: -dz, tur: 'yaprak' }, dx, 0, dz, 2.6, true); if (/fener|avize|Fener/.test(s.tip) && guc > 0.5) Efekt.kivilcim(s.x, u.cy, s.z, 10, { hiz: 1.8 });
  }
  function suslerYurut(dt) {
    for (const u of IKI) {
      if (u.asili) { u.hx -= sin(u.ax) * u.w * dt; u.hz -= sin(u.az) * u.w * dt; const s = exp(-(u.s.tip === 'avize' ? 0.45 : 1.1) * dt); u.hx *= s; u.hz *= s; u.ax = kis(u.ax + u.hx * dt, -1.1, 1.1); u.az = kis(u.az + u.hz * dt, -1.1, 1.1); if (abs(u.ax) + abs(u.az) + abs(u.hx) + abs(u.hz) < 0.004) { u.ax = u.az = u.hx = u.hz = 0; IKI.delete(u); } } else { u.sars = max(0, u.sars - dt); if (!u.sars) IKI.delete(u); }
      susYaz(u);
    }
  }
  function susDuzelt() { SUSN.forEach(u => { u.ax = u.az = u.hx = u.hz = u.egik = u.sars = 0; susYaz(u); }); IKI.clear(); }

  // ================= Ateş, duman, buhar =================
  function kaynaklar() {
    const O = [], B = [], L = []; for (const l of Konak.LAMBA) if (l.ates) { if (abs(l.x) < 1 && l.z < -12) [-0.62, -0.2, 0.22, 0.64].forEach((d, i) => O.push({ x: d, y: 0.44 + (i & 1) * 0.08, z: -16.93 + (i & 1) * 0.10, guc: 1, olc: 2.3 - (i % 3) * 0.25 })); else if (l.x > 10) O.push({ x: l.x, y: l.y - 0.26, z: l.z, guc: 0.9, olc: 1.5 }); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.3; O.push({ x: sin(a) * 1.15, y: 0.14, z: -5 + cos(a) * 1.15, guc: 0.7, olc: 1.15 }); }
    B.push({ x: 0, y: 1.22, z: -5, guc: 1.6, olc: 2.4, renk: [0.50, 0.80, 0.46] }); H.SUS_HEDEF.forEach(s => { if (s.tip === 'fener' || s.tip === 'direkFener') L.push({ x: s.x, y: s.tip === 'fener' ? s.y + 0.18 : s.y + 2.3, z: s.z, dis: katAd(s.x, s.y, s.z) === 'd' }); else if (s.tip === 'avize') L.push({ x: s.x, y: s.y + 0.34, z: s.z }); });
    Efekt.yerlestir({ baca: [{ x: 0, y: 16.2, z: -17.3, guc: 1.1 }, { x: 17, y: 16.4, z: -14.85, guc: 0.5 }], ocak: O, buhar: B, lamba: L, cicek: [] });
  }

  // ================= Kahramanlar =================
  const KIS = new Set(), varI = () => typeof Insan !== 'undefined';
  function karakter(tur, renk) { let k; if (varI()) k = Insan.yap(tur, renk); else { const g = new T.Group(), m = new T.Mesh(new T.CapsuleGeometry(0.3, tur === 'asci' ? 1.1 : 0.55, 6, 12), new T.MeshStandardMaterial({ color: renk })); m.position.y = tur === 'asci' ? 0.87 : 0.6; m.castShadow = true; g.add(m); k = { g }; } if (!/^insan/.test(k.g.name)) k.g.name = 'insan-' + tur; scene.add(k.g); return k; }
  // renk: oyuncu renk numarası
  function kisiYap(no, renk) { const K = { no, renk: RENKLER[renk % 10], hal: null, c: {}, k: null, n: null, faz: random() * 6, un: 0, x: 0, y: 0, z: 0, yon: 0, sek: 0 }; KIS.add(K); return K; }
  function kisiHal(K, hal) { if (K.hal === hal) return; if (K.n) { nesneSil(K.n); K.n = null; } for (const a in K.c) K.c[a].g.visible = false; K.hal = hal; K.k = null; if (typeof hal === 'number') K.n = nesneEkle(hal); else if (hal) { K.k = K.c[hal] ||= karakter(hal, K.renk); K.k.ilk = true; } }
  // s: { x, y, z, yon, hiz, dikey, donus, bakis, at, atAlt, vurul, islik, buyu, sersem, sevinc, uyku, unlu, agda, gor, saydam }
  function kisiCiz(K, s, dt) {
    K.x = s.x; K.y = s.y; K.z = s.z; K.yon = s.yon; const uz = hypot(s.x - kamera.position.x, s.y - kamera.position.y, s.z - kamera.position.z), gor = s.gor !== false;
    if (K.n) {      // eşya kılığında: yürürken seker, durunca kıpırdamaz
      const b = TB[K.n.t], h = kis((s.hiz || 0) / 3, 0, 1); K.sek = yak(K.sek, h, 14, dt); K.faz += dt * (6 + 5 * h); let y = s.y, rz = 0, rx = 0; if (K.sek > 0.02) { y += abs(sin(K.faz)) * 0.07 * min(1.4, b.en) * K.sek; rz = sin(K.faz) * 0.10 * K.sek; rx = 0.05 * K.sek; }
      if (s.vurul) K.titre = 0.35; if (K.titre > 0) { K.titre -= dt; rz += sin(sn * 60) * 0.10 * K.titre; } _q.setFromAxisAngle(Y1, s.yon); if (rz || rx) _q.multiply(_q2.setFromEuler(_e.set(rx, 0, rz))); K.n.gor = gor; nesneMat(K.n, _m.compose(_p.set(s.x, y, s.z), _q, _s.setScalar(1))); zincirle(K.n, s.x, s.y, s.z);
    } else if (K.k) {
      const g = K.k.g, gg = gor && (KG[katAd(s.x, s.y + 0.5, s.z)] || uz < 3); g.visible = gg; g.position.set(s.x, s.y, s.z); g.rotation.y = s.yon; if (varI()) { D0.hiz = s.hiz; D0.dikey = s.dikey; D0.donus = s.donus; D0.bakis = s.bakis || 0; D0.at = !!s.at; D0.atAlt = !!s.atAlt; D0.vurul = !!s.vurul; D0.islik = !!s.islik; D0.buyu = !!s.buyu; D0.sersem = !!(s.sersem || s.uyku); D0.sevinc = !!s.sevinc; D0.uzak = uz; if (gg && s.saydam !== K.say) { K.say = s.saydam; Insan.saydam(K.k, s.saydam ?? 1); } Insan.guncelle(K.k, dt, D0); }
      if (gg && uz < 40) { const s_ = sin(s.yon), c_ = cos(s.yon); if (K.hal === 'cadi') { if ((s.hiz || 0) > 1.2 && random() < dt * 26) Efekt.pirilti(s.x - s_ * 0.62, s.y + 0.52, s.z - c_ * 0.62, K.renk, 1, 0.06, 0.8, 0.3); } else if (random() < dt * ((s.hiz || 0) > 0.6 ? 12 : 2.5)) Efekt.pirilti(s.x + rn(0.4), s.y + 0.06, s.z + rn(0.4), random() < 0.5 ? 0xffd36a : K.renk, 1, 0.05, 0.7, 0.25); }
    }
    const boy = K.n ? TB[K.n.t].en : K.hal === 'asci' ? 1.85 : 1.35, r = K.n ? TB[K.n.t].R * 0.6 : 0.34;
    if (s.unlu && (s.hiz || 0) > 0.4 && gor) Efekt.unDok(s.x, s.y, s.z, r, boy, dt); if (s.sersem && gor) Efekt.sersem(s.x, s.y + boy + 0.12, s.z, 0.24 + r * 0.3, dt); if (s.uyku && gor && random() < dt * 1.6) yaziGoster(s.x + rn(0.1), s.y + boy + 0.1, s.z, 'z', '#cfe6ff', rs(1.1, 0.6), 1.6);
    agGiy(K, !!s.agda && gor, r, boy);
  }
  const D0 = {};
  function kisiSil(K) { kisiHal(K, null); for (const a in K.c) { scene.remove(K.c[a].g); if (varI()) Insan.yokEt(K.c[a]); } if (K.ag) { scene.remove(K.ag); K.ag = null; } KIS.delete(K); }
  function elYeri(K, h = new T.Vector3()) { if (K.k && varI() && Insan.elYeri) { const r = Insan.elYeri(K.k, h); if (r) return r; } return h.set(K.x + sin(K.yon) * 0.4, K.y + 1.4, K.z + cos(K.yon) * 0.4); }
  // Yakalanan cadının şapkası ve süpürgesi gerçekten yere düşer
  function cadiDus(x, y, z, yon, renk) { if (!varI() || !Insan.esya) return; for (const [ad, dy, m] of [['sapka', 1.35, 0.12], ['supurge', 0.45, 0.5]]) { const g = Insan.esya(ad, renk); if (!g) continue; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); parcaEkle(g, x, y + dy, z, [0, sin(yon / 2), 0, cos(yon / 2)], [rn(1.2), rs(2.6, 1.2), rn(1.2)], [rn(4), rn(4), rn(4)], ad === 'sapka' ? [0.20, 0.13, 0.20] : [0.06, 0.06, 0.62], m, 16); } }

  // ---------- Örümcek ağı: üstüne yapışan ----------
  let agMat = null, agGeo = null;
  function agMal() { return (agMat ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { isik: { value: 1 }, zGurultu: Gorsel.ORTAK.zGurultu }, vertexShader: 'varying vec3 vP; varying vec3 vN, vG; void main() { vP = position; vec4 mv = modelViewMatrix * vec4( position, 1.0 ); vN = normalMatrix * normal; vG = - mv.xyz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vP, vN, vG; uniform float isik; float te( float x, float w ) { float d = abs( fract( x ) - 0.5 ); return smoothstep( w + fwidth( x ) * 1.2, w, 0.5 - d ); } void main() { vec3 p = normalize( vP ); float a = atan( p.z, p.x ) * 0.15915 * 16.0, y = asin( clamp( p.y, -1.0, 1.0 ) ) * 3.2, s = abs( fract( a ) - 0.5 ); float k = max( te( a, 0.018 ) * smoothstep( 0.999, 0.9, abs( p.y ) ), te( y + s * s * 1.6 + sin( floor( a ) * 2.1 ) * 0.12, 0.030 ) ); float f = 0.55 + 0.45 * pow( 1.0 - abs( dot( normalize( vN ), normalize( vG ) ) ), 1.5 ); if ( k < 0.02 ) discard; gl_FragColor = vec4( vec3( 0.82, 0.84, 0.88 ) * isik, k * f * 0.92 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); }
  function agGiy(K, var_, r, boy) { if (!var_) { if (K.ag) K.ag.visible = false; return; } if (!K.ag) { agGeo ||= new T.SphereGeometry(1, 28, 20); K.ag = new T.Mesh(agGeo, agMal()); K.ag.renderOrder = 3; scene.add(K.ag); } K.ag.visible = true; K.ag.position.set(K.x, K.y + boy * 0.5, K.z); K.ag.scale.set(r * 1.35 + 0.08, boy * 0.60, r * 1.35 + 0.08); K.ag.rotation.y = K.no; }

  // ================= Havada uçanlar: domates, un bombası, mantar, ağ, iksir =================
  const MR = new Map(); let domGeo = null, domMat = null, topGeo = null, topMat = null;
  function domatesYap() {      // dilimli gövde, sapının çevresi çukur, yeşil yıldız yaprak
    if (!domGeo) {
      const Y = new Sekil.Yapi(), g = Sekil.kure(0.085, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = atan2(z, x), r = hypot(x, z), u = r / 0.085, d = 1 - 0.055 * (0.5 + 0.5 * cos(a * 6 + 0.4)) * u; x *= d * 1.07; z *= d * 1.07; y = y * 0.86 - (y > 0 ? 0.018 * exp(-u * u * 9) : -0.008 * exp(-u * u * 12)); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); const kir = new T.Color('#c2210f'), yes = new T.Color('#4c7a26'); Y.ekle(g, null, [kir.r, kir.g, kir.b]);
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, q = Sekil.uzat([[-0.008, 0], [0.008, 0], [0.005, 0.030], [0, 0.052], [-0.005, 0.030]], 0.0025, 0.0008); Y.ekle(q, new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0, 0.058, 0.006)).multiply(new T.Matrix4().makeRotationX(PI / 2 - 0.25)), [yes.r, yes.g, yes.b]); } Y.ekle(Sekil.silindir(0.005, 0.007, 0.026, 7), new T.Matrix4().makeTranslation(0, 0.052, 0), [yes.r * 0.8, yes.g * 0.8, yes.b * 0.8]); domGeo = Y.bitir(); domMat = Alet.M.oparlak || Alet.M.oboya;
    }
    const m = new T.Mesh(domGeo, domMat); m.castShadow = true; m.scale.setScalar(1.12); return m;
  }
  // tur: 'd' domates · 'un' · 'mantar' · 'ag' · 'iksir'
  function mermiAt(id, tur, x, y, z, vx, vy, vz, el = null) {
    mermiSil(id); const m = { id, tur, t: 0, ex: el ? el.x - x : 0, ey: el ? el.y - y : 0, ez: el ? el.z - z : 0, x, y, z, vx, vy, vz, w: [rn(9) + 4, rn(5), rn(9)], q: new T.Quaternion().setFromEuler(_e.set(rn(3), rn(3), rn(3))), iz: 0 }, N = H.TUR_NO;
    if (tur === 'd') { m.o = domatesYap(); scene.add(m.o); } else if (tur === 'ag') { topGeo ||= Sekil.kure(0.10, 14, 10); topMat ||= Alet.M.obez; m.o = new T.Mesh(topGeo, topMat); m.o.castShadow = true; scene.add(m.o); } else { m.ol = tur === 'un' ? 0.30 : tur === 'mantar' ? 0.95 : 0.85; m.n = nesneEkle(tur === 'un' ? N.cuval : tur === 'mantar' ? N.mantar : N.iksir); m.cy = TB[m.n.t].c.y * m.ol; } MR.set(id, m); mermiYaz(m); return m;
  }
  function mermiYaz(m) { const t = m.t, k = max(0, 1 - t / 0.24) ** 2, x = m.x + m.vx * t + m.ex * k, y = m.y + m.vy * t - 4.905 * t * t + m.ey * k, z = m.z + m.vz * t + m.ez * k; m.px = x; m.py = y; m.pz = z; if (m.o) { m.o.position.set(x, y, z); m.o.quaternion.copy(m.q); } else { _v2.set(0, -m.cy, 0).applyQuaternion(m.q); nesneKoy(m.n, x + _v2.x, y + _v2.y, z + _v2.z, m.q, m.ol); } }
  function mermiYurut(dt) {
    for (const m of MR.values()) {
      m.t += dt; const w = hypot(...m.w); _q2.setFromAxisAngle(_v.set(m.w[0] / w, m.w[1] / w, m.w[2] / w), w * dt); m.q.premultiply(_q2); mermiYaz(m); m.iz += dt; if (m.iz > 0.018) { m.iz = 0; if (m.tur === 'd') { if (random() < 0.55) Efekt.damla(m.px, m.py, m.pz, m.vx * 0.12 + rn(0.4), rn(0.4), m.vz * 0.12 + rn(0.4), [0.5, 0.05, 0.02], 0.012); } else if (m.tur === 'un') Efekt.toz(m.px, m.py, m.pz, { renk: [0.86, 0.83, 0.77], boy: 0.07, buyu: 4, yogun: 0.4, omur: 0.8, v: [rn(0.2), 0, rn(0.2)] }); else if (m.tur === 'mantar') Efekt.pirilti(m.px, m.py, m.pz, 0x9dff9a, 1, 0.05, 0.6, 0.2); else if (m.tur === 'iksir') Efekt.pirilti(m.px, m.py, m.pz, m.renk || 0xb05aff, 2, 0.05, 0.7, 0.25); }
      if (m.t > (m.son || 5)) { const f = m.bit; mermiSil(m.id); f?.(); }
    }
  }
  function mermiSil(id) { const m = MR.get(id); if (!m) return; MR.delete(id); if (m.o) scene.remove(m.o); if (m.n) nesneSil(m.n); }
  // Patlayan alet: o türden en yakındaki mermi biter
  function mermiBitir(tur, x, y, z) { let en = null, eu = 1e9; for (const m of MR.values()) if (m.tur === tur) { const u = hypot(m.px - x, m.py - y, m.pz - z); if (u < eu) { eu = u; en = m; } } if (en) mermiSil(en.id); }
  // İksir: elden çıkar, tam (x, y, z)'ye düşer. sure sn
  function iksirAt(no, a, x, y, z, renk = 0xb05aff) { const s = kis(hypot(x - a.x, z - a.z) / 15, 0.35, 1.1), id = 'ik' + no + '-' + (++nNo), m = mermiAt(id, 'iksir', a.x, a.y, a.z, (x - a.x) / s, (y - a.y) / s + 4.905 * s, (z - a.z) / s); m.son = s; m.renk = renk; return s; }
  // Domates bir yere çarptı: ezilir, suyu sıçrar, izi kalır ve duvarda aşağı süzülür
  function domatesVur(id, x, y, z, nx, ny, nz, izli = true) { const m = MR.get(id), dx = m ? m.vx : 0, dy = m ? m.vy : 0, dz = m ? m.vz : 0; mermiSil(id); Efekt.domates(x, y, z, nx, ny, nz, izli, dx, dy, dz); }

  // ---------- Kırılan eşya, düşen parçalar ----------
  const PRC = []; let parcaD = null;
  function parcaEkle(o, x, y, z, q, v, w, yari, kutle = 0.1, omur = 13, renk) {
    while (PRC.length > 130 * dusuk) parcaBit(PRC[0]); scene.add(o); o.position.set(x, y, z); o.quaternion.set(q[0], q[1], q[2], q[3]); const P = { o, t: 0, omur, biten: false }; PRC.push(P);
    P.B = parcaD.serbest({ x, y, z, q, v, w, yari, kutle, sekme: 0.28, surtunme: 0.55, hava: 0.15, omur: omur + 1, yaz: B => { o.position.set(B.px, B.py, B.pz); o.quaternion.set(B.qx, B.qy, B.qz, B.qw); }, bitince: () => parcaBit(P), carpinca: (h, X, Y, Z) => { if (h > 1.6 && random() < 0.35) SES('tikir', X, Y, Z, min(1, h * 0.16)); } }); return P;
  }
  function parcaBit(P) { if (P.biten) return; P.biten = true; const i = PRC.indexOf(P); if (i >= 0) PRC.splice(i, 1); scene.remove(P.o); if (P.B) P.B.bitti = true; }
  function parcalarTemizle() { [...PRC].forEach(parcaBit); parcaD?.temizle?.(); }
  function parcaYurut(dt) { if (!PRC.length) return; parcaD.guncelle(dt, []); for (const P of [...PRC]) { P.t += dt; if (P.t > P.omur - 0.8) P.o.scale.setScalar(max(0.01, (P.omur - P.t) / 0.8)); if (P.t > P.omur) parcaBit(P); } }
  function kir(t, x, y, z, q, vx = 0, vy = 0, vz = 0) {
    const oz = Fizik.oz(t), P = Esya3B.kirik(t), bil = Esya3B.OZ[t] || {}; Efekt.kirilma(oz.mal, x, y + (oz.hm || 0.1), z, bil.renk); _q.set(q[0], q[1], q[2], q[3]); if (!P) return; const hv = [vx * 0.35, vy * 0.2, vz * 0.35];
    for (const p of P) { if (dusuk < 0.7 && random() < 0.4) continue; _v.set(p.merkez[0], p.merkez[1], p.merkez[2]); _v2.set(_v.x, _v.y - (oz.hm || 0.1), _v.z).applyQuaternion(_q); const l = _v2.length() || 1, k = rs(2.2, 0.8); _v.applyQuaternion(_q); const m = new T.Mesh(p.geo, p.mal); m.castShadow = p.r > 0.04; m.receiveShadow = true; const r = max(0.012, p.r); parcaEkle(m, x + _v.x, y + _v.y + 0.02, z + _v.z, [_q.x, _q.y, _q.z, _q.w], [hv[0] + _v2.x / l * k, hv[1] + rs(1.8, 0.4), hv[2] + _v2.z / l * k], [rn(11), rn(11), rn(11)], p.yari || [r * 0.62, r * 0.45, r * 0.62], 0.1, rs(17, 11)); }
  }

  // ================= Sarımsak tuzağı ve örümcek ağı =================
  const TUZ = new Map(), aglar = []; let tuzG = null;
  function tuzakKoy(id, x, y, z) {
    if (!tuzG) { tuzG = new T.Group(); const t = new Alet.Torba(), k = new Alet.Kalem(t), bas = Sekil.torna([[0, 0], [0.020, 0.002], [0.040, 0.016], [0.044, 0.032], [0.030, 0.052], [0.012, 0.066], [0.007, 0.094], [0, 0.096]], 12, { bicim: a => 1 + 0.07 * cos(a * 7) }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.g('obez', bas, Sekil.yer(sin(a) * 0.36, 0.034, cos(a) * 0.36, cos(a) * 1.25, a * 1.7, -sin(a) * 1.25, 1), i % 3 ? '#ece4d2' : '#dccbd0'); } k.g('ohasir', Sekil.boru(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * PI * 2; return [sin(a) * 0.355, 0.02 + 0.006 * sin(a * 9), cos(a) * 0.355]; }), 0.012, { seg: 6, adim: 60, kapali: true }), null, '#b59a62'); t.bitir(tuzG, Alet.M); tuzG.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
    tuzakSil(id); const g = tuzG.clone(); g.position.set(x, y, z); g.rotation.y = id; scene.add(g); TUZ.set(id, g); Efekt.dusme(x, y, z, 0.3);
  }
  function tuzakSil(id, patla) { const g = TUZ.get(id); if (!g) return; TUZ.delete(id); scene.remove(g); if (patla) { const p = g.position; Efekt.pirilti(p.x, p.y + 0.4, p.z, 0xfff2b0, 40, 0.5, 1.2, 1.6); Efekt.cakma(p.x, p.y + 0.4, p.z, 1, 0.9, 0.5, 14, 0.35, 7); Efekt.kirinti(p.x, p.y + 0.1, p.z, 22, { renk: [0.86, 0.80, 0.70], boy: 0.022, hiz: 3.4, omur: 9 }); Efekt.duman(p.x, p.y + 0.3, p.z, { boy: 0.4, renk: [0.86, 0.84, 0.66], yogun: 0.5, omur: 1.6 }); } }
  function agKoy(x, y, z, nx, ny, nz) { Efekt.agSar(x, y, z, nx, ny, nz); if (ny > 0.6) { agGeo ||= new T.SphereGeometry(1, 28, 20); const g = new T.Mesh(agGeo, agMal()); g.position.set(x, y, z); g.scale.set(1.9, 0.30, 1.9); g.rotation.y = rn(3); g.renderOrder = 3; scene.add(g); aglar.push({ g, t: 8 }); } }
  function agYurut(dt) { for (let i = aglar.length - 1; i >= 0; i--) { const a = aglar[i]; a.t -= dt; a.g.scale.y = 0.30 * min(1, a.t * 2) * min(1, (8 - a.t) * 6 + 0.05); if (a.t <= 0) { scene.remove(a.g); aglar.splice(i, 1); } } if (agMat) agMat.uniforms.isik.value = kamKat === 'd' ? (GECE > 0.9 ? 0.22 : GECE ? 0.45 : 1.6) : 0.42; }

  // ================= Yere çizilen halka (iksir, çakılış) =================
  const HAL = [];
  function halka(x, y, z, renk, R, sure = 2.6) {
    let h = HAL.find(q => !q.m.visible); if (!h) { if (HAL.length > 7) h = HAL[0]; else { const m = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color() }, t: { value: 0 }, zGurultu: Gorsel.ORTAK.zGurultu }, vertexShader: 'varying vec2 u; void main() { u = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position.z -= 0.0006 * gl_Position.w; }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float t; uniform sampler2D zGurultu; void main() { float r = length( u ), a = atan( u.y, u.x ), n = texture2D( zGurultu, vec2( a * 0.6, t * 0.3 + r * 0.4 ) ).r, y = min( 1.0, t * 4.0 ), k = exp( - pow( ( r - 0.95 * y ) / 0.035, 2.0 ) ) * ( 0.6 + n ) + smoothstep( 0.0, 1.0, r ) * step( r, 0.95 * y ) * 0.16 * n; gl_FragColor = vec4( c * k * 1.6 * ( 1.0 - t ) * smoothstep( 1.0, 0.97, r ), 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.renderOrder = 3; scene.add(m); h = { m }; HAL.push(h); } }
    h.m.visible = true; h.m.position.set(x, y + 0.03, z); h.m.scale.set(R, 1, R); h.m.material.uniforms.c.value.set(renk); h.t = 0; h.s = sure;
  }
  // İksir yere çarptı: renkli bulut; cadı ya da sahte eşya sezilirse mor yıldızlar saçılır
  function iksirPatla(x, y, z, var_, R = 4.5) { const c = var_ ? 0xb46aff : 0x8fa0b4; Efekt.kirilma('cam', x, y + 0.1, z, c); Efekt.cadiDuman(x, y, z, c, 1.2, var_ ? 1.7 : 1); Efekt.izBirak('islak', x, y + 0.01, z, 0, 1, 0, 1.2, 20); halka(x, y, z, var_ ? 0xb05aff : 0x66707c, R, 3.0); if (var_) { Efekt.pirilti(x, y + 1, z, 0xe0a8ff, 60, 1.8, 2.0, 1.0); Efekt.cakma(x, y + 0.8, z, 0.7, 0.35, 1, 20, 0.6, 8); } }
  function cakilma(x, y, z, R = 4.6) { Efekt.cakilma(x, y, z, R); halka(x, y, z, 0xffc060, R, 0.7); const u = hypot(x - kamera.position.x, y - kamera.position.y, z - kamera.position.z); sars(0.5 * kis(1 - u / 22, 0, 1)); SUSN.forEach((n, id) => { const s = n.s, d = hypot(s.x - x, n.cy - y, s.z - z); if (d < R * 2 && n.asili) susVur(id, s.x - x + 0.01, s.z - z, 0.7 * (1 - d / (R * 2))); }); }

  // ================= Yazılar: isimler ve havada beliren sözler =================
  const ETK = new Set(), YAZ = []; let kap = null;
  const kapAl = () => (kap ||= document.getElementById('etiketler') || (() => { const d = document.createElement('div'); d.id = 'etiketler'; document.body.appendChild(d); return d; })());
  function etiketYap(ad, css) { const el = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'); el.className = 'etk'; b.textContent = ad; b.style.color = css; el.append(b, i); el.style.display = 'none'; kapAl().appendChild(el); const e = { el, i, x: 0, y: 0, z: 0, gor: false, ek: '', ac: false }; ETK.add(e); return e; }
  function etiketKoy(e, x, y, z, ek = '', ses = false) { e.x = x; e.y = y; e.z = z; e.gor = true; if (e.ek !== ek) { e.ek = ek; e.i.textContent = ek; } if (e.ses !== ses) { e.ses = ses; e.el.classList.toggle('konusuyor', ses); } }
  function etiketSil(e) { if (!e) return; e.el.remove(); ETK.delete(e); }
  function yaziGoster(x, y, z, metin, renk = '#fff', boy = 1, sure = 1.2) { if (YAZ.length > 26) YAZ.shift().el.remove(); const el = document.createElement('div'); el.className = 'yuzen'; el.textContent = metin; el.style.color = renk; el.style.fontSize = (boy * 1.5).toFixed(2) + 'rem'; kapAl().appendChild(el); YAZ.push({ el, x, y, z, t: 0, s: sure }); }
  function ekrana(x, y, z) { _v.set(x, y, z).project(kamera); if (_v.z > 1 || _v.z < -1) return null; return [(_v.x * 0.5 + 0.5) * innerWidth, (0.5 - _v.y * 0.5) * innerHeight]; }
  function yazilar(dt) {
    for (const e of ETK) { const p = e.gor ? ekrana(e.x, e.y, e.z) : null; e.gor = false; if (!p || p[0] < -60 || p[0] > innerWidth + 60 || p[1] < -30 || p[1] > innerHeight + 30) { if (e.ac) { e.ac = false; e.el.style.display = 'none'; } continue; } if (!e.ac) { e.ac = true; e.el.style.display = ''; } const u = hypot(e.x - kamera.position.x, e.y - kamera.position.y, e.z - kamera.position.z), s = kis(7 / (u + 1), 0.55, 1.15); e.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(3)})`; e.el.style.opacity = kis(1.25 - u / 46, 0.35, 1).toFixed(2); }
    for (let i = YAZ.length - 1; i >= 0; i--) { const y = YAZ[i]; y.t += dt; if (y.t >= y.s) { y.el.remove(); YAZ.splice(i, 1); continue; } const p = ekrana(y.x, y.y + 0.55 * y.t, y.z), u = hypot(y.x - kamera.position.x, y.y - kamera.position.y, y.z - kamera.position.z); if (!p) { y.el.style.opacity = 0; continue; } const k = y.t / y.s; y.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%) scale(${(kis(6 / (u + 1), 0.45, 1.3) * (0.7 + 0.3 * min(1, k * 6))).toFixed(3)})`; y.el.style.opacity = (min(1, (1 - k) * 2.4)).toFixed(2); }
  }

  // ================= Yarasalar (akşam ve gece kulelerin çevresinde) =================
  let yarM = null; const YARS = Array.from({ length: 13 }, (_, i) => ({ r: 9 + (i * 7.3) % 17, a: i * 1.9, h: 15.5 + (i * 3.7) % 6, f: random() * 9, w: (i % 2 ? 1 : -1) * (0.30 + (i * 0.13) % 0.25) })), yarFaz = { value: null };
  function yarasaKur() {
    const P = [], I = [], ek = (...a) => { P.push(...a); return P.length / 3 - 1; }; for (const s of [-1, 1]) { const o = ek(0, 0.01, 0.07), a = ek(0, 0, -0.06), k = ek(s * 0.15, 0.03, 0.10), k2 = ek(s * 0.17, 0, -0.05), u = ek(s * 0.36, 0.01, 0.02), m = ek(s * 0.27, 0, -0.07); I.push(o, k, a, a, k, k2, k, u, m, k, m, k2); } { const o = ek(0, 0.03, 0.12), l = ek(-0.03, 0, 0), r = ek(0.03, 0, 0), a = ek(0, 0, -0.11), u = ek(0, -0.03, 0.02); I.push(o, l, u, o, r, u, l, a, u, r, a, u, o, l, r, l, a, r); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('faz', new T.InstancedBufferAttribute(new Float32Array(YARS.map(y => y.f)), 1));
    yarM = new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { zZaman: Gorsel.ORTAK.zZaman, c: { value: new T.Color(0.02, 0.018, 0.024) } }, vertexShader: 'attribute float faz; uniform float zZaman; void main() { vec3 p = position; float k = sin( zZaman * 19.0 + faz * 7.0 ) * ( 0.6 + 0.4 * sin( zZaman * 1.3 + faz ) ); p.y += abs( p.x ) * k * 0.9; p.x *= 1.0 - 0.25 * abs( k ); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4( p * 1.3, 1.0 ); }', fragmentShader: 'uniform vec3 c; void main() { gl_FragColor = vec4( c, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), YARS.length); yarM.frustumCulled = false; yarM.name = 'yarasa'; scene.add(yarM);
  }
  function yarasalar(dt) { const v = GECE > 0.2 && KG.d; yarM.visible = v; if (!v) return; YARS.forEach((y, i) => { y.a += y.w * dt; const x = cos(y.a) * y.r + sin(sn * 0.7 + y.f) * 3, z = sin(y.a) * y.r * 0.8 + cos(sn * 0.9 + y.f * 2) * 3, h = y.h + sin(sn * 1.7 + y.f * 3) * 1.4, yon = atan2(-sin(y.a) * y.w, cos(y.a) * 0.8 * y.w); _q.setFromEuler(_e.set(0, yon, sin(sn * 2 + y.f) * 0.3, 'YXZ')); yarM.setMatrixAt(i, _m.compose(_p.set(x, h, z), _q, _s.setScalar(1))); }); yarM.instanceMatrix.needsUpdate = true; }

  // ================= Kapı, saat, kedi =================
  let kapiH = 0, kapiA = 0; function kapiAc(a) { kapiH = a ? 1.9 : 0; }
  let saatO = 0; function saatOran(o) { saatO = o; Konak.saatAyarla(o); }

  // ================= Menü, bekleme odası, sonuç =================
  // Konağın içinde ve bahçesinde ağır ağır gezen kamera; arada bir cadı süpürgesiyle geçer
  const CEKIM = [
    { a: [5.5, 1.5, 33], b: [2.5, 2.2, 28], ha: [-1, 6.4, 18], hb: [0, 6.8, 18], s: 11, f: 58 }, { a: [-6.4, 2.1, 3.2], b: [-4.2, 1.7, 1.0], ha: [0.2, 1.1, -7], hb: [0.4, 1.2, -9], s: 11, f: 56 }, { a: [12.5, 2.3, 9.5], b: [9.8, 1.9, 7.6], ha: [15, 1.2, -3], hb: [14, 1.1, -6], s: 10, f: 58 },
    { a: [-27.5, 1.3, 23.5], b: [-26.2, 1.6, 25], ha: [-32.4, 0.6, 28.6], hb: [-33, 1.0, 29], s: 10, f: 52 }, { a: [-13.5, 9.0, 12.5], b: [-15.5, 8.7, 10], ha: [-19, 8.0, 5], hb: [-20, 7.9, 3], s: 10, f: 58 }, { a: [3.2, 9.6, 12.8], b: [-3.2, 9.4, 12.2], ha: [0, 7.4, 0], hb: [0, 7.6, -4], s: 11, f: 60 },
  ];
  let cekNo = 0, cekT = 0, menuK = null, kadroK = null, kadroS = null;
  function menuKur() { if (menuK) return; menuK = [['cadi', 4], ['cadi', 2], ['asci', 0]].map(([hal, r], i) => { const K = kisiYap(90 + i, r); kisiHal(K, hal); return K; }); }
  function menuSil() { if (menuK) { menuK.forEach(kisiSil); menuK = null; } }
  function menuOyna(dt) {
    if (!menuK) return; const t = sn, [A, B, C] = menuK;
    { const a = t * 0.42, x = cos(a) * 15, z = 27 + sin(a) * 6.5, y = 3.6 + sin(t * 0.8) * 1.2, vx = -sin(a) * 15 * 0.42, vz = cos(a) * 6.5 * 0.42; kisiCiz(A, { x, y, z, yon: atan2(vx, vz), hiz: hypot(vx, vz), dikey: cos(t * 0.8) * 0.96, donus: 0.4 }, dt); }
    { const a = t * 0.5 + 1, x = -1 + sin(a) * 3.6, z = 0.5 + sin(a * 2) * 2.2, y = 0.9 + sin(t * 1.1) * 0.25, vx = cos(a) * 1.8, vz = cos(a * 2) * 2.2; kisiCiz(B, { x, y, z, yon: atan2(vx, vz), hiz: hypot(vx, vz), dikey: cos(t * 1.1) * 0.28 }, dt); }
    { const u = t * 0.16, k = (u % 2 + 2) % 2, d = k < 1 ? 1 : -1, s = k < 1 ? k : 2 - k; kisiCiz(C, { x: 9 + 6.5 * yum(0, 1, s), y: 0.02, z: 5.4 + sin(t * 0.5) * 0.5, yon: d > 0 ? PI / 2 : -PI / 2, hiz: 1.3 * (s > 0.08 && s < 0.92 ? 1 : 0.1), donus: 0 }, dt); }
  }
  function menuKamera(dt) {
    if (kadroK) { kadroKamera(dt); return; } const c = CEKIM[cekNo]; cekT += dt; const u = yum(0, 1, cekT / c.s) * 0.5 + cekT / c.s * 0.5; kamera.position.set(c.a[0] + (c.b[0] - c.a[0]) * u, c.a[1] + (c.b[1] - c.a[1]) * u, c.a[2] + (c.b[2] - c.a[2]) * u); kamera.lookAt(c.ha[0] + (c.hb[0] - c.ha[0]) * u, c.ha[1] + (c.hb[1] - c.ha[1]) * u, c.ha[2] + (c.hb[2] - c.ha[2]) * u); fovE = c.f;
    karart = max(yum(0.7, 0, cekT), yum(c.s - 0.7, c.s, cekT)); if (cekT >= c.s) { cekT = 0; cekNo = (cekNo + 1) % CEKIM.length; Gorsel.kesinti(); }
  }
  // Bekleme odası ve sonuç: oyuncular şöminenin önünde yan yana. L: [{ no, ad, renk, hal, sevinc, yer }]
  function kadro(L, sonuc = false) {
    if (!hazirMi || !L || !L.length) { if (kadroK) { kadroK.forEach(q => { kisiSil(q.K); etiketSil(q.et); }); kadroK = null; kadroS = null; } return; } const iz = JSON.stringify(L) + sonuc; if (iz === kadroS) return; kadroS = iz; kadroK ||= [];
    for (let i = kadroK.length - 1; i >= 0; i--) if (!L.some(p => p.no === kadroK[i].no && p.renk === kadroK[i].renk && p.ad === kadroK[i].ad)) { const q = kadroK[i]; Efekt.cadiDuman(q.K.x, q.K.y, q.K.z, q.K.renk, 1.2); kisiSil(q.K); etiketSil(q.et); kadroK.splice(i, 1); }
    L.forEach((p, i) => { let q = kadroK.find(k => k.no === p.no); if (!q) { q = { no: p.no, ad: p.ad, renk: p.renk, K: kisiYap(p.no, p.renk), et: etiketYap(p.ad, hex(RENKLER[p.renk % 10])), yeni: true, f: random() * 6 }; kadroK.push(q); } kisiHal(q.K, p.hal || 'cadi'); q.p = p; q.i = i; });
    kadroK.sonuc = sonuc;
  }
  const KADRO = { x: 0, z: 1.6 };
  function kadroOyna(dt) {
    if (!kadroK) return; const n = kadroK.length, en = min(1.18, 7.6 / max(1, n)); for (const q of kadroK) { const u = q.i - (n - 1) / 2, x = KADRO.x + u * en, z = KADRO.z - abs(u) * 0.10 + (n > 6 && q.i % 2 ? -0.7 : 0), cadi = q.K.hal === 'cadi', y = cadi ? 0.42 + sin(sn * 1.4 + q.f) * 0.06 + (q.p.yer === 0 ? 0.35 : 0) : 0.02; if (q.yeni) { q.yeni = false; Efekt.cadiDuman(x, y, z, RENKLER[q.renk % 10], 1.3); } kisiCiz(q.K, { x, y, z, yon: -u * 0.07 + (cadi ? 0.50 : 0.12), hiz: 0, sevinc: q.p.sevinc ? 1 : 0, islik: q.p.islik }, dt); etiketKoy(q.et, x, y + (cadi ? 1.78 : 2.02), z, q.p.ek || ''); }
  }
  function kadroKamera(dt) { const n = kadroK.length, u = 4.2 + max(0, n - 2) * 0.40, dar = innerWidth / innerHeight < 1, yan = dar ? 0 : u * 0.20;      // genişte kart solda durur: oyuncular sağda kalır
    kamera.position.set(KADRO.x - yan + sin(sn * 0.12) * 0.4, 1.55, KADRO.z + (dar ? u * 1.7 : u)); kamera.lookAt(KADRO.x - yan, dar ? 0.7 : 1.16, KADRO.z); fovE = 50; karart = max(0, karart - dt * 1.6); }
  function kipAyarla(k) { if (k === kip) return; kip = k; if (k !== 'lobi' && k !== 'sonuc') kadro(null); if (k === 'menu') { if (hazirMi) menuKur(); cekT = 0; } else menuSil(); karart = 1; if (hazirMi) Gorsel.kesinti(); }

  // ================= Kamera =================
  const elP = new T.Vector3(0, 3, 30), elH = new T.Vector3(0, 3, 0);
  function elle(p, h) { elP.copy(p); elH.copy(h); }
  function sars(k) { sarsK = min(1, max(sarsK, k)); }

  // ================= Her kare =================
  let kayX = 0, kayY = 0;
  const basan = [], denge = new T.Color(1, 1, 1);
  // d: { nokta: gölgenin odağı, uyku, agda, vurul, hizli, nisan }
  function ciz(dt, d = {}) {
    if (!hazirMi) return; sn += dt; if (gokIs) { if (gokIs.adim(kip === 'oyun' ? 8 : 14)) gokIs = null; } else Gok.guncelle?.(dt);
    if (istenen && !gokIs) { if (istenen === SAAT) istenen = ''; else if (Gok.varMi(istenen)) { gecK = min(1, gecK + dt * 2.6); if (gecK >= 1) { saatAyarla(istenen); istenen = ''; karart = 1; } } } if (!istenen) gecK = 0;
    const oyunda = kip === 'oyun'; if (oyunda) { karart = max(0, karart - dt * 1.7); fovE = yak(fovE, fovH + (d.hizli ? 6 : 0), 9, dt); kamera.position.copy(elP); kamera.lookAt(elH); } else menuKamera(dt);
    if (sarsK > 0.001) { const k = sarsK * sarsK * 0.10; kamera.position.x += sin(sn * 61) * k; kamera.position.y += sin(sn * 73 + 1) * k; kamera.rotateZ(sin(sn * 47) * sarsK * sarsK * 0.03); sarsK = max(0, sarsK - dt * 1.9); }
    kamera.fov = fovE; kamera.aspect = innerWidth / innerHeight; { const W = innerWidth, h_ = innerHeight, dar = W <= 760, x = oyunda || dar ? 0 : min(0.17, 230 / W), y = oyunda || !dar ? 0 : kip === 'menu' ? 0.18 : 0.27; kayX = yak(kayX, x, 5, dt); kayY = yak(kayY, y, 5, dt); if (kayX > 0.002 || kayY > 0.002) kamera.setViewOffset(W, h_, -kayX * W, kayY * h_, W, h_); else if (kamera.view) kamera.clearViewOffset(); } kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(); gorunurluk();
    if (kip === 'menu') menuOyna(dt); else if (kadroK) kadroOyna(dt);
    esyaYurut(dt); suslerYurut(dt); mermiYurut(dt); parcaYurut(dt); agYurut(dt); yarasalar(dt); if (typeof Kedi !== 'undefined') Kedi.guncelle(dt, kamera); if (Avlu.kapi.g && abs(kapiA - kapiH) > 0.001) { kapiA = yak(kapiA, kapiH, 2.6, dt); Avlu.kapi.g.rotation.y = kapiA; }
    for (const h of HAL) if (h.m.visible) { h.t += dt; if (h.t >= h.s) h.m.visible = false; else h.m.material.uniforms.t.value = h.t / h.s; }
    if (isM && isM.visible && isE) { if (isE.n) { isM.position.set(...isE.n.p); isM.quaternion.copy(isE.n.q); } else { isM.position.set(isE.x, isE.y, isE.z); isM.rotation.set(0, isE.yon ?? isE.ry ?? 0, 0); } isM.material.uniforms.guc.value = 0.8 + 0.3 * sin(sn * 6); }
    const kp = kamera.position; basan.length = 0; for (const K of KIS) if (K.y < 0.6 && K.hal === 'asci' && !evde(K.x, K.z)) basan.push([K.x, K.z, 0.55, 0.8]); if (basan.length > 6) basan.length = 6; Doga.guncelle(kp, basan); nesneCiz(); Efekt.guncelle(dt, kamera);
    // ışık: göz karanlığa alışır, lambalar titrer, şimşek çakar, köz nefes alır
    const ic = kamKat !== 'd'; alisma = yak(alisma, ic ? 1 : 0, 2.4, dt); Gorsel.ekPoz = (1 + alisma * (GECE > 0.9 ? 0.16 : 1.18)) * (kadroK ? 1.32 : 1) * (1 + Efekt.simsek * (ic ? 0.30 : 0.95)); lambaYaz(1 + (GECE ? 0.040 : 0.014) * (sin(sn * 11.3) * 0.5 + sin(sn * 17.9 + 1) * 0.3 + sin(sn * 5.1 + 2) * 0.4) - Efekt.simsek * 0.12); if (Alet.M.isik_koz) Alet.M.isik_koz.color.setScalar(0.86 + 0.16 * sin(sn * 1.7) * sin(sn * 2.9 + 1) + 0.05 * sin(sn * 9.1));
    const dg = alisma * (1 - 0.45 * GECE); denge.setRGB(1 - 0.055 * dg, 1, 1 + 0.10 * dg); Gorsel.ekran({ zDenge: denge, zKararti: 0.22 + max(karart, gecK) * 3.2 + (d.uyku || 0) * 2.4, zKirmizi: (d.vurul || 0) * 0.5, zSars: min(1, sarsK * sarsK * 0.6), zDamla: YAG && !ic ? 0.55 : 0 });
    Gorsel.odakla(oyunda && d.nokta ? d.nokta : null, 1, d.hizli ? 0.4 : 0); Gorsel.ciz(scene, kamera, dt); yazilar(dt);
  }

  const sureler = [];
  return {
    sureler, hazirla, ciz, scene, get kamera() { return kamera; }, get hazir() { return hazirMi; }, get kip() { return kip; }, get saat() { return SAAT; }, get gece() { return GECE; }, get yagmur() { return YAG; }, get kamKat() { return kamKat; }, get olcu() { return { nesne: NES.length, parca: PRC.length, oynayan: OYN.size, kisi: KIS.size }; },
    RENKLER, RENK_AD, hex, elle, fov(v) { fovH = v; }, sars, kipAyarla, kadro, saatAyarla, saatIste, saatHazirla, saatOran,
    esyalarKur, esyalarTemizle, esyaPoz, esyaAnlik, esyaGit, nesneEkle, nesneKoy, nesneSil, zincirle, isaretKoy, hayaletGoster, susVur, susDuzelt, kir,
    kisiYap, kisiHal, kisiCiz, kisiSil, elYeri, cadiDus, mermiAt, mermiSil, mermiBitir, domatesVur, iksirAt, iksirPatla, cakilma, halka, tuzakKoy, tuzakSil, agKoy, etiketYap, etiketKoy, etiketSil, yaziGoster, ekrana, kapiAc, _ic: { TB, NES, SUSN, PRC, MR, CEKIM, KIS, get BOL() { return BOL; }, KG, gorunurluk, nesneCiz },
  };
})();
