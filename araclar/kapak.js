// Oyun Dükkanı kapağı ve simge: oyunun gerçek konağında "fotoğraf" çeker (oyunun parçası değil, geliştirme aracı).
// Aynı kare; mercek, piksel ve güneş her seferinde azıcık kaydırılarak onlarca kez çizilir, ortalaması alınır: gerçek mercek bulanıklığı, pürüzsüz kenar, yumuşak gölge.
//   Oyun sayfasında (index.html?grafik=ultra): kapak-yazi.js ve bu dosya yüklenir, sonra: await Kapak.kur(); await Kapak.cek('ad', 24)
const Kapak = (() => {
  const T = THREE, PI = Math.PI, { sin, cos } = Math, V3 = (x, y, z) => new T.Vector3(x, y, z), bekle = ms => new Promise(r => setTimeout(r, ms));
  let S = null, ciz0 = null; const kisiler = [], kediler = [];
  // yerel eksen: x sağ, y yukarı, z kameraya doğru (dünya eksenleriyle aynı yön)
  const YER = { x: -0.62, y: 0, z: 1.2 };
  function temel(saat) {
    if (saat) Sahne.saatAyarla(saat); ciz0 = Sahne.ciz; Sahne.ciz = () => { }; Gorsel.sabit = true; Gorsel.dinamik = 1; document.querySelectorAll('body > *:not(canvas):not(script)').forEach(e => { e.style.display = 'none'; });
    S = new T.Group(); S.position.set(YER.x, YER.y, YER.z); Sahne.scene.add(S);
  }
  const ekle = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.rotation.set(rx, ry, rz); a.castShadow = a.receiveShadow = true; S.add(a); return a; };
  // tip: 'cadi' | 'asci'; yon 0 kameraya bakar. once: poza girmeden önceki süre, d: duruş, sure: pozun kaçıncı saniyesinde donsun
  function kisi(tip, renk, { x, y, z, yon = 0, d = {}, once = 2.2, sure = 0.3, egim = 0, one = 0 }) {
    const k = Insan.yap(tip, renk); Sahne.scene.add(k.g); k.g.position.set(YER.x + x, YER.y + y, YER.z + z); k.g.rotation.set(one, yon, egim); k.g.visible = true; k.g.updateMatrixWorld(true); const a = 1 / 60, bos = { hiz: d.hiz || 0, dikey: 0, donus: 0, bakis: d.bakis || 0, uzak: 0.5 };
    for (let i = 0; i < once * 60; i++) Insan.guncelle(k, a, { ...bos }); for (let i = 0; i < sure * 60; i++) Insan.guncelle(k, a, { ...bos, ...d, at: i < 2 && !!d.at, vurul: i < 2 && !!d.vurul, islik: i < 2 && !!d.islik, buyu: i < 2 && !!d.buyu }); kisiler.push(k); return k;
  }
  function esya(ad, x, y, z, { o = 1, rx = 0, ry = 0, rz = 0 } = {}) { const no = Harita.TUR_NO[ad], g = Esya3B.yap(no, false), k = new T.Group(); g.position.y = 0; k.add(g); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.scale.setScalar(o); k.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); S.add(k); return k; }
  // eşyanın altından sarkan çizgili çoraplı bacaklar: cadı modelinin çorap ve bot parçaları
  function bacaklar(x, y, z, o, ry) {
    const m = Insan.ic.tipler.cadi.m, n = m.P.length / 3, sec = new Uint8Array(n), KN = Insan.ic.KN, ayak = new Set([KN.ayakL, KN.ayakR, KN.parmakL, KN.parmakR, KN.baldirL, KN.baldirR]); for (let i = 0; i < n; i++) if (m.X[i * 4 + 1] === 10 || (ayak.has(m.K[i * 4]) && m.X[i * 4 + 1] === 15)) sec[i] = 1;
    const y2 = new Map(), I = [], A = { P: [], N: [], U: [], R: [], M: [], X: [] }; for (let t = 0; t < m.L[1].length; t += 3) { const q = [m.L[1][t], m.L[1][t + 1], m.L[1][t + 2]]; if (!q.every(i => sec[i])) continue; for (const i of q) { let j = y2.get(i); if (j === undefined) { j = y2.size; y2.set(i, j); for (let e = 0; e < 3; e++) A.P.push(m.P[i * 3 + e]); for (let e = 0; e < 4; e++) { A.N.push(m.N[i * 4 + e]); A.R.push(m.R[i * 4 + e]); A.M.push(m.M[i * 4 + e]); A.X.push(m.X[i * 4 + e]); } A.U.push(m.U[i * 2], m.U[i * 2 + 1]); } I.push(j); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(A.P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(A.N), 4, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(A.U), 2)); g.setAttribute('zR', new T.BufferAttribute(new Uint8Array(A.R), 4, true)); g.setAttribute('zM', new T.BufferAttribute(new Uint8Array(A.M), 4, true)); g.setAttribute('zX', new T.BufferAttribute(new Uint8Array(A.X), 4)); g.setIndex(I); g.computeBoundingBox(); window.BACAK = [g.boundingBox.min.toArray(), g.boundingBox.max.toArray(), I.length / 3];
    const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.max.y, -b.min.z); const a = ekle(g, Insan.ic.mal('esya-b8322a'), x, y, z, 0, ry, 0); a.scale.setScalar(o); return a;
  }
  function kedi(x, y, z, yon, no = 0, d = { otur: true }) { const TIP = ['kediSarman', 'kediTekir', 'kediSutlac'], a = Hayvan.sansar(TIP[no], '#c8322b'); a.hx = a.x = YER.x + x; a.hy = a.y = YER.y + y; a.hz = a.z = YER.z + z; a.hyon = a.yon = yon; a.dikT = 1e9; a.ol *= 0.62; Object.assign(a.d, d); kediler.push(a); return a; }
  function isik(x, y, z, renk, guc, hx = 0, hy = 1.3, hz = -1.5) { const l = new T.DirectionalLight(renk, guc); S.add(l, l.target); l.position.set(x, y, z); l.target.position.set(hx, hy, hz); return l; }
  // büyü kuşağı: cadının çevresinde dönerek yükselen yeşil ışık
  function kusak(cx, cy, cz, r0, r1, boy, tur, a0, kal, renk) {
    const N = 220, P = []; for (let i = 0; i <= N; i++) { const t = i / N, a = a0 + t * tur * 2 * PI, r = r0 + (r1 - r0) * t; P.push(V3(cx + cos(a) * r, cy + t * boy, cz + sin(a) * r)); }
    const c = new T.CatmullRomCurve3(P), g = new T.BufferGeometry(), V = [], U = [], I = []; for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPointAt(t), w = kal * sin(PI * Math.min(1, t * 1.04)) ** 0.6; V.push(p.x, p.y - w, p.z, p.x, p.y + w, p.z); U.push(t, 0, t, 1); if (i < N) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const m = new T.ShaderMaterial({ uniforms: { r: { value: new T.Vector3(...renk) } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 u; uniform vec3 r; void main(){ float y = abs(u.y * 2.0 - 1.0), c = pow(1.0 - y, 2.2), s = 0.55 + 0.45 * sin(u.x * 90.0 + u.y * 9.0), e = smoothstep(0.0, 0.16, u.x) * smoothstep(1.0, 0.55, u.x); gl_FragColor = vec4(r * (c * 1.5 * s + pow(1.0 - y, 12.0) * 2.4) * e, 1.0); }', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const a = new T.Mesh(g, m); a.castShadow = false; a.renderOrder = 5; S.add(a); return a;
  }
  // öndeki kalın tahta raf: harfler önüne çakılı, eşyalar üstünde
  function raf() {
    const { kutu, uvKutu } = Sekil;
    const TW = 2.60, TH = 0.452, ty = 0.150, tz = 0.44, tahta = Doku.mat('ahsap', { renk: '#6d4526' }), koyu = Doku.mat('ahsap', { renk: '#4c2d18' }), demir = Doku.mat('dovme', { renk: '#4a4650', metal: 0.8 });
    const uv = (g, q = 1.2) => uvKutu(g, { olcek: q }); ekle(uv(kutu(TW, TH, 0.05, 0.006)), koyu, 0, ty + TH / 2, tz); ekle(uv(kutu(TW + 0.16, 0.062, 0.42, 0.010)), tahta, 0, ty + TH + 0.031, tz - 0.115); ekle(uv(kutu(TW + 0.10, 0.05, 0.09, 0.010)), tahta, 0, ty - 0.01, tz + 0.012);
    for (const q of [-1, 1]) { ekle(uv(kutu(0.055, TH + 0.02, 0.014, 0.004), 0.5), demir, q * (TW / 2 - 0.05), ty + TH / 2, tz + 0.030); for (const h of [0.07, 0.38]) ekle(new T.SphereGeometry(0.014, 14, 10), demir, q * (TW / 2 - 0.05), ty + h, tz + 0.036); }
    return { TW, TH, ty, tz };
  }
  // cadının saklandığı kurabiye kavanozu: şapkası, sarkan bacakları ve bakan gözleriyle
  function kavanoz(kx, ust, tz) {
    esya('kurabiye', kx, ust, tz - 0.05, { o: 1.12, ry: 0.06 }); const sp = Insan.esya('sapka', 0x3a2358); sp.scale.setScalar(0.60); sp.position.set(kx, ust + 0.258, tz - 0.05); sp.rotation.set(-0.05, 0.5, 0.13); S.add(sp); bacaklar(kx, ust + 0.035, tz + 0.085, 0.52, 0);
    // kavanozun içinden bakan gözler
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, '#050403'], [0.17, '#050403'], [0.19, '#3f7a2a'], [0.33, '#8fd048'], [0.40, '#1c3a14'], [0.43, '#f4efe6'], [0.85, '#f1e6da'], [1, '#e2b8a8']].forEach(([t, r]) => q.addColorStop(t, r)); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.MeshPhysicalMaterial({ map: t, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.10 });
      for (const e of [-1, 1]) { const u = new T.SphereGeometry(0.031, 40, 28), P = u.attributes.position, V = u.attributes.uv; for (let i = 0; i < P.count; i++) V.setXY(i, 0.5 + P.getX(i) / 0.031 * 0.5, 0.5 + P.getY(i) / 0.031 * 0.5); const a = ekle(u, m, kx + e * 0.036, ust + 0.248, tz + 0.075, 0.02, -0.42, 0); a.castShadow = false; a.renderOrder = 9; } }
  }
  async function kur(o = {}) {
    await Promise.all([document.fonts.load('700 200px "Grenze Gotisch"', 'SaklanKaç')]); temel(o.saat || 'aksam');
    const { TW, TH, ty, tz } = raf();
    const krem = new T.MeshPhysicalMaterial({ color: 0xfff0d2, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 }), alt = new T.MeshPhysicalMaterial({ color: 0xffa51c, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.16 }), h = { font: '700|"Grenze Gotisch"', kalin: 0.055, pah: 0.0075, pahSeg: 5, boy: o.boy || 0.338, ara: 0.005 };
    const y1 = Yazi.yazi('Saklan', { ...h, mat: krem }), y2 = Yazi.yazi('Kaç', { ...h, mat: alt }), top = y1.W + 0.012 + y2.W; y1.g.position.set(-top / 2 + y1.W / 2 + (o.kay ?? -0.095), ty + 0.105, tz + 0.028); y2.g.position.set(top / 2 - y2.W / 2 + (o.kay ?? -0.095), ty + 0.105, tz + 0.028); for (const q of [y1.g, y2.g]) { q.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); S.add(q); } window.OLCU = [y1.W, y2.W, top];
    const ust = ty + TH + 0.062, rz = tz - 0.10;
    // aşçı: halısında, kepçesini savurmuş, domates havada
    kisi('asci', 0xd8342c, { x: -1.38, y: 0.34, z: -2.4, yon: 0.72, d: { at: true, bakis: 0.02 }, sure: o.at ?? 0.30, egim: 0.04 });
    // cadı: süpürgesinde büyü yapıyor
    kisi('cadi', 0x8d3fe0, { x: 1.30, y: 0.66, z: -2.3, yon: -0.62, d: { buyu: true, bakis: -0.03 }, sure: o.bu ?? 0.42, egim: -0.05 });
    // cadının çevresinde dönen eşyalar
    const cx = 1.30, cy = 0.45, cz = -2.3; [['kabak', -0.98, 0.42, 0.45, 0.72, 0.30, 0.4, 0.20], ['saat', -0.92, 1.16, 0.25, 1.7, -0.15, 0.55, -0.22], ['iksir', -0.66, 1.62, 0.1, 1.0, 0.3, 0.2, 0.45], ['kitap', 0.72, 1.62, -0.1, 0.85, 0.5, -0.5, -0.3], ['mantar', 0.98, 0.92, 0.2, 1.05, 0.3, 0.5, -0.25], ['kupa', 0.86, 0.32, 0.5, 1.35, 0.5, 2.6, 0.55]].forEach(([ad, x, y, z, b, rx, ry, rz]) => esya(ad, cx + x, cy + y, cz + z, { o: b, rx, ry, rz }));
    kusak(cx, cy - 0.15, cz, 0.95, 0.42, 2.0, 1.9, 0.5, 0.050, [0.16, 1.0, 0.22]); kusak(cx, cy + 0.05, cz, 0.80, 0.55, 1.7, 1.5, 3.4, 0.028, [0.55, 0.35, 1.0]);
    // rafın üstü: şapkalı kurabiye kavanozu (bacakları sarkıyor!), kedi, mum, mantar, domates
    const kx = o.kx ?? 1.10; kavanoz(kx, ust, tz);
    kedi(0.46, ust, rz + 0.01, 1.15, 0, { otur: true, dik: true });
    esya('mum', -1.16, ust, rz, { o: 0.95 }); esya('kafatasi', -0.94, ust, rz + 0.06, { o: 0.9, ry: 0.5 }); esya('mantar', -0.66, ust, rz - 0.02, { o: 0.8, ry: 1 }); esya('elma', -0.44, ust, rz + 0.06, { o: 0.62 });
    { const m = Sahne.mermiAt('kp', 'd', 0, -60, 0, 0, 0, 0), t = m.o.clone(); Sahne.mermiSil('kp'); t.position.set(-0.22, 1.66, -1.9); t.rotation.set(0.5, 0.4, 0.9); t.scale.multiplyScalar(1.5); t.traverse(q => { q.visible = true; q.castShadow = true; }); S.add(t); }      // havadaki domates
    isik(-2.4, 3.4, 4.2, 0xffe2b8, o.anahtar ?? 2.3); isik(3.4, 2.4, -4.4, 0x86ffa6, o.yesil ?? 2.4); isik(-3.6, 2.6, -4.0, 0xffb070, o.arka ?? 2.4); isik(2.6, 2.2, 3.6, 0xd9ccff, o.dolgu ?? 1.7);
    const nokta = (x, y, z, r, g, u) => { const l = new T.PointLight(r, g, u, 2); l.position.set(x, y, z); S.add(l); return l; }; nokta(-YER.x, 2.0, -6.0, 0x58ff7a, o.kazan ?? 16, 9); nokta(-YER.x, 0.35, -4.7, 0xff8a34, o.ates ?? 9, 6); nokta(1.30, 0.75, -1.7, 0x66ff80, o.buyu ?? 0.7, 3);
    Sahne.scene.updateMatrixWorld(true); if (o.ek) o.ek({ S, esya, ekle, kisi, isik, ust, tz, ty });
  }
  // Simge: kurabiye kavanozuna saklanmış cadı, arkada kazanın yeşil buğusu
  function simge() {
    temel('aksam'); const { TH, ty, tz } = raf(), ust = ty + TH + 0.062; kavanoz(0, ust, tz); esya('mantar', -0.34, ust, tz - 0.16, { o: 0.72, ry: 1 }); esya('elma', 0.33, ust, tz - 0.12, { o: 0.62 });
    isik(-2.2, 3.0, 4.2, 0xffe6c4, 2.9, 0, 0.8, 0.4); isik(2.6, 2.0, -2.0, 0x86ffa6, 3.4, 0, 0.8, 0.4); isik(-2.6, 2.2, -2.4, 0xffb070, 2.6, 0, 0.8, 0.4); isik(2.4, 1.6, 3.6, 0xd9ccff, 1.1, 0, 0.8, 0.4); const l = new T.PointLight(0x58ff7a, 5, 5, 2); l.position.set(0, 0.9, -0.9); S.add(l); Sahne.scene.updateMatrixWorld(true);
    Object.assign(KAM, { yer: [0, 1.02, 2.62], bak: [0, 0.855, 0.40], fov: 21.6, mercek: 0.010, odak: [0, 0.85, 0.50], poz: 2.2, doy: 1.14, efekt() { for (let i = 0; i < 16; i++) Efekt.duman(YER.x + (i - 7.5) * 0.16, 0.55 + 0.16 * ((i * 5) % 7), YER.z - 1.1 + 0.2 * sin(i * 2.1), { boy: 0.5, renk: [0.16, 0.52, 0.20], yogun: 0.12, omur: 3, buyu: 3.0 }); for (let i = 0; i < 3; i++) Efekt.pirilti(YER.x, 0.75 + i * 0.22, YER.z + 0.05, i % 2 ? 0x9dffa8 : 0xc8a4ff, 9, 0.46, 2.2, 0.35); } });
  }
  // fotoğraftan çeyrek saniye önce havaya saçılanlar: büyü pırıltısı, kazanın buğusu, domatesin suyu
  function efekt() {
    const Y = YER, x = Y.x + 1.30, z = Y.z - 2.3; for (let i = 0; i < 5; i++) Efekt.pirilti(x, Y.y + 0.75 + i * 0.30, z, i % 2 ? 0x7dff8a : 0xb98aff, 26, 0.70, 2.2, 0.5);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; Efekt.duman(x + cos(a) * 0.70, Y.y + 0.34 + 0.05 * (i % 4), z + sin(a) * 0.5 - 0.2, { boy: 0.6, renk: [0.16, 0.42, 0.20], yogun: 0.20, omur: 3, buyu: 2.2 }); }
    for (let i = 0; i < 14; i++) Efekt.duman((i - 6.5) * 0.24, Y.y + 1.55 + 0.16 * ((i * 5) % 7), Y.z - 6.4 + 0.3 * sin(i * 2.1), { boy: 0.62, renk: [0.24, 0.50, 0.28], yogun: 0.17, omur: 3, buyu: 2.8 });
    for (let i = 0; i < 18; i++) { const t = i / 18; Efekt.damla(Y.x - 0.30 - t * 0.66, Y.y + 1.80 + sin(i * 2.4) * 0.07 - t * 0.16, Y.z - 1.9 + cos(i * 1.7) * 0.06, -0.2, 0.35, 0, [0.62, 0.03, 0.02], 0.009 + 0.012 * (1 - t) * ((i * 7) % 5) / 4); }
  }
  // kamera (yerel eksende): yer, bak, açı, mercek yarıçapı, odak noktası, pozlama
  const KAM = { yer: [0, 1.22, 3.72], bak: [0, 0.98, -0.25], fov: 31, mercek: 0.007, odak: [0, 1.2, -0.75], poz: 2.3, efekt };
  const elma = (u, v) => { const r = Math.sqrt(u), a = v * 2 * PI; return [r * cos(a), r * sin(a)]; }, dizi = (i, a) => (0.5 + a * (i + 1)) % 1;
  async function cek(ad, N = 24, o = {}) {
    Object.assign(KAM, o); const t0 = performance.now(), k = Sahne.kamera, ren = Gorsel.ren, gl = ren.getContext(), D = ren.domElement, yerel = a => S.localToWorld(V3(...a)), y0 = yerel(KAM.yer), b0 = yerel(KAM.bak), f0 = yerel(KAM.odak); S.updateMatrixWorld(true);
    const w = D.width, h = D.height, X = new Float32Array(w * h * 3), P = new Uint8Array(w * h * 4); k.near = 0.05; const ileri = b0.clone().sub(y0).normalize(), sag = ileri.clone().cross(V3(0, 1, 0)).normalize(), ust = sag.clone().cross(ileri), uz = f0.clone().sub(y0).dot(ileri);
    for (let i = 0; i < N; i++) {
      const [mx, my] = N > 1 ? elma(dizi(i, 0.7548776662), dizi(i, 0.5698402910)) : [0, 0], a = KAM.mercek * mx, b = KAM.mercek * my;
      k.fov = KAM.fov; k.aspect = w / h; k.position.copy(y0).addScaledVector(sag, a).addScaledVector(ust, b); k.up.set(0, 1, 0); k.lookAt(k.position.clone().add(ileri)); const pb = h / 2 / Math.tan(KAM.fov * PI / 360) / uz;
      k.setViewOffset(w, h, -a * pb + dizi(i, 0.6180339887) - 0.5, b * pb + dizi(i, 0.4142135624) - 0.5, w, h); k.updateProjectionMatrix(); k.updateMatrixWorld();
      if (i === 0) for (let j = 0; j < 40; j++) { if (j === 34 && KAM.efekt) KAM.efekt(); ciz0(j < 39 ? 0.05 : 0, {}); if (kediler.length) Hayvan.guncelle(j < 39 ? 0.05 : 0, k); k.position.copy(y0); k.lookAt(b0); k.updateMatrixWorld(); }
      k.position.copy(y0).addScaledVector(sag, a).addScaledVector(ust, b); k.lookAt(k.position.clone().add(ileri)); k.fov = KAM.fov; k.updateProjectionMatrix(); k.updateMatrixWorld();
      k.setViewOffset(w, h, -a * pb + dizi(i, 0.6180339887) - 0.5, b * pb + dizi(i, 0.4142135624) - 0.5, w, h); k.updateProjectionMatrix(); if (i === 0) Gorsel.golgeYenile(); Gorsel.kesinti(); if (KAM.poz) Gorsel.ekPoz = KAM.poz; Gorsel.ciz(Sahne.scene, k, 0.0001); ren.setRenderTarget(null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, P); for (let q = 0, s = 0; q < P.length; q += 4) { X[s++] += P[q]; X[s++] += P[q + 1]; X[s++] += P[q + 2]; }
      await bekle(i % 4 === 3 ? 60 : 0);
    }
    k.clearViewOffset(); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), R = x.createImageData(w, h); let g = 7; const kon = KAM.kon ?? 0.30, dy = KAM.doy ?? 1.08;
    for (let y = 0; y < h; y++) for (let u = 0; u < w; u++) { const q = (y * w + u) * 4, s = ((h - 1 - y) * w + u) * 3; g = (g * 1103515245 + 12345) & 0x7fffffff; const n = (g / 0x7fffffff - 0.5) * 1.6, kx = u / w * 2 - 1, ky = y / h * 2 - 1, kk = 1 - 0.15 * Math.max(0, kx * kx * 0.8 + ky * ky * 0.8 - 0.35), eg = t => { const c = Math.min(1, Math.max(0, t / N / 255)); return c + kon * (c * c * (3 - 2 * c) - c); }, a0 = eg(X[s]), a1 = eg(X[s + 1]), a2 = eg(X[s + 2]), l = a0 * 0.3 + a1 * 0.59 + a2 * 0.11, ya = t => (l + (t - l) * dy) * 255 * kk + n; R.data[q] = ya(a0); R.data[q + 1] = ya(a1); R.data[q + 2] = ya(a2); R.data[q + 3] = 255; }
    x.putImageData(R, 0, 0); window.SON = c; return ad + ' ' + w + 'x' + h + ' ' + Math.round(performance.now() - t0) + ' ms poz ' + (+Gorsel.ekPoz).toFixed(2) + ' ' + await gonder(ad + '.jpg', c, 'image/jpeg', KAM.kalite ?? 0.9);
  }
  async function png(ad, boy) { const k = document.createElement('canvas'), c = window.SON; k.width = k.height = boy; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; let a = c; while (a.width > boy * 2) { const y = document.createElement('canvas'); y.width = y.height = a.width >> 1; y.getContext('2d').drawImage(a, 0, 0, y.width, y.width); a = y; } x.drawImage(a, 0, 0, boy, boy); return ad + ' ' + await gonder(ad + '.png', k, 'image/png'); }
  async function gonder(ad, c, tur, kal) { const b = await new Promise(r => c.toBlob(r, tur, kal)); await fetch('http://127.0.0.1:18872/' + ad, { method: 'POST', mode: 'no-cors', body: await b.arrayBuffer() }); return Math.round(b.size / 1024) + ' KB'; }
  return { kur, simge, cek, png, kisi, esya, ekle, isik, kedi, kusak, bacaklar, gonder, temel, KAM, YER, kisiler, kediler, get S() { return S; } };
})();
