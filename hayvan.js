// =============================================================
// Kümes Soygunu - HAYVANLAR: altı sansar ve çiftçinin köpeği Karabaş.
// Modeller araclar/hayvan/ içinde kodla yontulur, hayvan-veri.js'e sıkıştırılır (hazır model yok).
// Kürk, üst üste çizilen katmanlardır: her tel ışığı ayrı yakalar, arkadan gelen güneş uçlarından süzülür.
// Yere basan pati dünyada sabit durur (kaymaz); kuyruk gerçek fizikle savrulur.
// Oyun her kare hayvanın yerini ve durumunu yazar (a.hx, a.hy, a.hz, a.hyon, a.d); gerisini burası yapar.
// =============================================================
const Hayvan = (() => {
  const T = THREE, PI = Math.PI;
  const kis = (x, a, b) => (x < a ? a : x > b ? b : x), yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, yak = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt)), rs = (a, b) => a + Math.random() * (b - a), kesir = x => x - Math.floor(x), sar = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;

  // ================= Sıkıştırılmış modeli açma =================
  const UB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], UE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const MB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], ME = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], SR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  function tablo(uz) {
    let en = 0; for (const u of uz) if (u > en) en = u; const say = new Uint16Array(16), son = new Uint16Array(16), C = new Uint32Array(1 << en); for (const u of uz) say[u]++; say[0] = 0; let k = 0; for (let b = 1; b < 16; b++) { k = (k + say[b - 1]) << 1; son[b] = k; }
    for (let s = 0; s < uz.length; s++) { const u = uz[s]; if (!u) continue; let kod = son[u]++, t = 0; for (let i = 0; i < u; i++) { t = (t << 1) | (kod & 1); kod >>= 1; } for (; t < C.length; t += 1 << u) C[t] = (s << 4) | u; } return { T: C, m: (1 << en) - 1 };
  }
  let sabit = null;
  function sis(a, p, boy) {
    const C = new Uint8Array(boy); let c = 0, bit = 0, say = 0, bitti = 0; const al = n => { while (say < n) { bit |= a[p++] << say; say += 8; } const v = bit & ((1 << n) - 1); bit >>>= n; say -= n; return v; }, oku = t => { while (say < 15) { bit |= (a[p++] || 0) << say; say += 8; } const e = t.T[bit & t.m], u = e & 15; bit >>>= u; say -= u; return e >> 4; };
    while (!bitti) {
      bitti = al(1); const tur = al(2); if (tur === 0) { p -= say >> 3; bit = 0; say = 0; const n = a[p] | (a[p + 1] << 8); p += 4; C.set(a.subarray(p, p + n), c); p += n; c += n; continue; } let H, M;
      if (tur === 1) { if (!sabit) { const u = new Uint8Array(288); u.fill(8, 0, 144); u.fill(9, 144, 256); u.fill(7, 256, 280); u.fill(8, 280); sabit = [tablo(u), tablo(new Uint8Array(30).fill(5))]; } [H, M] = sabit; }
      else { const nh = al(5) + 257, nm = al(5) + 1, nk = al(4) + 4, ku = new Uint8Array(19); for (let i = 0; i < nk; i++) ku[SR[i]] = al(3); const Q = tablo(ku), uz = new Uint8Array(nh + nm); let i = 0; while (i < nh + nm) { const s = oku(Q); if (s < 16) uz[i++] = s; else { let v = 0, t; if (s === 16) { v = uz[i - 1]; t = 3 + al(2); } else if (s === 17) t = 3 + al(3); else t = 11 + al(7); while (t--) uz[i++] = v; } } H = tablo(uz.subarray(0, nh)); M = tablo(uz.subarray(nh)); }
      for (;;) { const s = oku(H); if (s < 256) C[c++] = s; else if (s === 256) break; else { let n = UB[s - 257] + (UE[s - 257] ? al(UE[s - 257]) : 0); const m = oku(M), d = MB[m] + (ME[m] ? al(ME[m]) : 0); while (n--) { C[c] = C[c - d]; c++; } } }
    } return C;
  }
  let HAM = null; const acik = {};
  function modelAl(ad) {
    if (acik[ad]) return acik[ad]; if (typeof HayvanVeri === 'undefined' || !HayvanVeri.parca[ad]) return null; const k = HayvanVeri.parca[ad];
    if (!HAM) { const s = atob(HayvanVeri.b64); HAM = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) HAM[i] = s.charCodeAt(i); HayvanVeri.b64 = null; }
    const D = sis(HAM, k.of, k.ham), n = k.n; let o = 0; const fark = f => { let v = 0; const a = o, b = o + n; o += 2 * n; for (let i = 0; i < n; i++) { const z = D[a + i] | (D[b + i] << 8); v += (z >>> 1) ^ -(z & 1); f(i, v); } };
    const P = new Float32Array(n * 3), N = new Int16Array(n * 4), kem = new Uint8Array(n * 4), W = new Uint8Array(n * 4), M = new Uint8Array(n * 4), U = new Float32Array(n * 2), ox = new Int16Array(n);
    for (let e = 0; e < 3; e++) fark((i, v) => { P[i * 3 + e] = k.lo[e] + v * k.q; }); if (ad === 'kopek') for (let i = 0; i < n; i++) { const z = P[i * 3 + 2]; if (z > 0.545 && P[i * 3 + 1] > 0.6) P[i * 3 + 2] = 0.545 + (z - 0.545) * 0.70; }      // kangal burnu: kısa ve güçlü
    fark((i, v) => { ox[i] = v; });
    fark((i, v) => { let x = ox[i] / 255, y = v / 255; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } const L = 32767 / Math.hypot(x, y, z); N[i * 4] = x * L; N[i * 4 + 1] = y * L; N[i * 4 + 2] = z * L; });
    for (let e = 0; e < 4; e++) { for (let i = 0; i < n; i++) kem[i * 4 + e] = D[o + i]; o += n; } for (let i = 0; i < n; i++) W[i * 4] = 255; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) { const w = Math.round(D[o + i] * 5.1); W[i * 4 + e] = w; W[i * 4] -= w; } o += n; }
    for (let i = 0; i < n; i++) M[i * 4] = Math.min(255, D[o + i] * 4 + 3); o += n; for (let e = 1; e < 4; e++) { for (let i = 0; i < n; i++) M[i * 4 + e] = D[o + i]; o += n; } for (let e = 0; e < 2; e++) fark((i, v) => { U[i * 2 + e] = v / 1024; });
    const t = k.u.reduce((a, b) => a + b, 0) * 3, I = new Uint16Array(t); let ust = 0; for (let i = 0; i < t; i++) { const c = D[o + i] | (D[o + t + i] << 8); I[i] = ust - c; if (!c) ust++; }
    const lod = []; let q = 0; k.u.forEach(u => { lod.push(I.subarray(q, q + u * 3)); q += u * 3; }); return (acik[ad] = { P, N, kem, W, M, U, lod, u: k.u, n });
  }

  // ================= Malzeme: kürk, tırnak, göz, bez, kilim, deri, metal, ip tek gölgelendiricide =================
  // maske: x karartma, y koyu bölge / ton, z krem bölge / parlaklık, w tür ×255 → 0 kürk · 55 tırnak, diş, dil, bıyık · 80 göz · 115 boyalı sert yüzey (y: palet) · 200 deri · 215 yazma (bez) · 222 kilim · 230 metal · 245 ip
  // Hayvan başına 6 değer: P0 post rengi + tohum · P1 koyu renk + kabarıklık · P2 dil + ıslaklık · P3 krem · P4 oyuncu rengi + kaybolma · P5 kürk katmanı var mı, göz ışıması, savrulma, zaman payı
  const VS_BAS = /* glsl */`
attribute vec4 kemik; attribute vec4 agirlik; attribute vec4 maske; attribute float no;
uniform highp sampler2D hyKemik; uniform float hyTuy;
varying vec3 vBp; varying vec3 vBn; varying vec4 vMk; varying vec2 vUh; varying vec3 vTg; varying float vAk; varying float vKt;
flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; flat varying vec4 vP4; flat varying vec4 vP5;
#ifdef HYKAT
attribute float katman;
#endif
uniform float zZaman;
vec4 hyAl( int x ) { return texelFetch( hyKemik, ivec2( x, int( no + 0.5 ) ), 0 ); }
`;
  const VS_DERI = /* glsl */`
	vec4 hA = vec4( 0.0 ), hB = vec4( 0.0 ), hC = vec4( 0.0 );
	for ( int i = 0; i < 4; i ++ ) { float w = agirlik[ i ]; if ( w > 0.0 ) { int k = int( kemik[ i ] + 0.5 ) * 3; hA += hyAl( k ) * w; hB += hyAl( k + 1 ) * w; hC += hyAl( k + 2 ) * w; } }
	vec3 hyP = position; float hyAk = smoothstep( HYBAC * 1.15, HYBAC * 0.80, position.y ) * smoothstep( HYBAC * 0.14, HYBAC * 0.28, abs( position.x ) );
	vec3 hyTar = mix( vec3( 0.0, -0.18, -0.86 ), vec3( 0.0, -0.94, -0.12 ), hyAk );      // tüyün yattığı yön
	float hyKy = hyAl( HYEK + 4 ).w, hyKk = clamp( hyKy * 1.9 - clamp( ( 0.60 - position.z ) / 1.30, 0.0, 1.0 ) * 0.9, 0.0, 1.0 );      // Gölge: burundan kuyruğa yürüyen dağılma
	#ifdef HYKAT
	{ float hyU = katman * hyTuy * uv.y * hyAl( HYEK + 1 ).w; hyP += normal * hyU * ( 1.0 - 0.20 * katman ) + ( hyTar * 0.80 + vec3( 0.0, -0.20, 0.0 ) * katman ) * katman * hyU;
	  if ( hyKk > 0.001 ) hyP += ( normal * 0.040 + vec3( sin( zZaman * 5.0 + position.z * 17.0 + position.y * 23.0 ) * 0.030, 0.055, sin( zZaman * 3.7 + position.x * 31.0 - position.z * 11.0 ) * 0.030 ) ) * ( hyKk * katman * uv.y ); }      // dağılırken tüyler duman gibi yukarı süzülür
	#endif
	if ( maske.w > 0.835 && maske.w < 0.850 ) { float hyD = hyAl( HYEK + 5 ).z, hyF = uv.y; hyP += normal * ( ( sin( zZaman * 11.0 - uv.y * 26.0 + uv.x * 9.0 + no ) * 0.5 + 0.5 ) * 0.075 * hyD * hyF ); }      // bez ucu dalgalanır
	vec3 objectNormal = normalize( vec3( dot( hA.xyz, normal ), dot( hB.xyz, normal ), dot( hC.xyz, normal ) ) );
`;
  const VS_YER = 'vec3 transformed = vec3( dot( hA, vec4( hyP, 1.0 ) ), dot( hB, vec4( hyP, 1.0 ) ), dot( hC, vec4( hyP, 1.0 ) ) );';
  const FS_BAS = /* glsl */`
uniform sampler2D hyKurk, hyTel, hyDeri, hyBez, zGurultu; uniform vec3 zToz;
varying vec3 vBp; varying vec3 vBn; varying vec4 vMk; varying vec2 vUh; varying vec3 vTg; varying float vAk; varying float vKt;
flat varying vec4 vP0; flat varying vec4 vP1; flat varying vec4 vP2; flat varying vec4 vP3; flat varying vec4 vP4; flat varying vec4 vP5;
float hyFz = 0.0, hyGoz = 0.0, hyAlfa = 1.0; vec3 hyIsi = vec3( 0.0 ), hyT = vec3( 0.0, 0.0, 1.0 );
vec3 hyEgim( vec3 sp, vec3 n, float h, float fd ) { vec3 sx = dFdx( sp ), sy = dFdy( sp ); vec3 r1 = cross( sy, n ), r2 = cross( n, sx ); float de = dot( sx, r1 ) * fd; vec3 g = sign( de ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ); return normalize( abs( de ) * n - g ); }
vec3 hyPalet( float i ) { return i < 0.5 ? vec3( 0.42, 0.035, 0.030 ) : i < 1.5 ? vec3( 0.62, 0.40, 0.090 ) : i < 2.5 ? vec3( 0.035, 0.060, 0.17 ) : i < 3.5 ? vec3( 0.36, 0.215, 0.105 ) : i < 4.5 ? vec3( 0.63, 0.57, 0.45 ) : i < 5.5 ? vec3( 0.030, 0.028, 0.026 ) : i < 6.5 ? vec3( 0.035, 0.050, 0.060 ) : vec3( 0.16, 0.115, 0.070 ); }
// kilim: dokuma basamaklı motif (c: ilmek numarası)
vec3 hyKilim( vec2 c ) {
	vec2 q = vec2( mod( c.x, 30.0 ) - 14.5, mod( c.y, 40.0 ) - 19.5 ), a = abs( q ); float d = a.x + a.y * 0.75; vec3 kir = vec3( 0.33, 0.038, 0.030 ), lac = vec3( 0.030, 0.045, 0.105 ), krem = vec3( 0.62, 0.52, 0.36 ), hard = vec3( 0.52, 0.29, 0.060 ), k = kir;
	if ( d < 14.0 ) k = lac; if ( d < 11.0 ) k = krem; if ( d < 9.0 ) k = kir; if ( d < 5.5 ) k = hard; if ( d < 2.6 ) k = lac;
	if ( d > 16.5 && mod( floor( a.x * 0.5 ) + floor( a.y * 0.5 ), 4.0 ) < 1.0 ) k = hard; if ( a.y > 17.5 ) k = krem; if ( a.y > 18.5 ) k = lac;
	return k; }
`;
  const FS_RENK = /* glsl */`
	float hyPz = 0.62, hyOy = vMk.x, hyMt = 0.0, hyH = 0.0; float hyTur = vMk.w * 255.0; vec3 hyR = vec3( 0.5 );
	float hyDg = 0.0;      // dağılma sınırına yakınlık (kömürleşen kürk)
	if ( vP4.w > 0.001 ) {	// Gölge: kürk burundan kuyruğa doğru duman gibi dağılır; sınırda tüyler kömür karasına döner
		float kk = clamp( vP4.w * 1.9 - clamp( ( 0.60 - vBp.z ) / 1.30, 0.0, 1.0 ) * 0.9, 0.0, 1.0 );
		if ( kk > 0.0 ) {
			float dn = texture2D( zGurultu, vBp.zy * 0.85 + vec2( zZaman * 0.04, - zZaman * 0.09 ) + vBp.x * 0.7 ).r * 0.55 + texture2D( zGurultu, vBp.xz * 2.3 - zZaman * 0.06 ).g * 0.30 + texture2D( zGurultu, vBp.zy * 6.1 + vBp.x * 3.0 ).b * 0.15;
			dn = smoothstep( 0.24, 0.78, dn ) - vKt * 0.16 * kk; float es = kk * 1.14 - 0.05; if ( dn < es ) discard; hyDg = smoothstep( 0.34, 0.02, dn - es ) * smoothstep( 0.0, 0.06, kk ); hyIsi += vec3( 0.05, 0.10, 0.20 ) * smoothstep( 0.030, 0.0, dn - es ); }
	}
	if ( hyTur < 40.0 ) {
		vec3 bn = normalize( vBn ), w = abs( bn ); vec2 gp = vec2( vBp.z + vBp.x * 0.41, vBp.y - vBp.x * 0.37 ); vec4 g = texture2D( zGurultu, gp * 0.85 + vP0.w * 7.1 ), g2 = texture2D( zGurultu, gp * 3.1 + vP0.w * 3.7 ); vec2 egr = ( g2.rg - 0.5 ) * vec2( 0.20, 0.12 ); w += ( g2.rgb - 0.5 ) * 0.24;
		vec3 ea = vec3( 1.0, 0.0, 0.0 ), eb = vec3( 0.0, 0.0, -1.0 ); float ky0 = 0.37;
		if ( w.x >= max( w.y, w.z ) ) { ky0 = 0.0; if ( vAk + ( g.b - 0.5 ) * 0.5 < 0.5 ) { ea = vec3( 0.0, 0.97, -0.24 ); eb = vec3( 0.0, -0.24, -0.97 ); } else { ea = vec3( 0.0, 0.17, 0.98 ); eb = vec3( 0.0, -0.98, 0.17 ); } } else if ( w.z > w.y ) { eb = vec3( 0.0, -1.0, 0.0 ); ky0 = 0.71; }
		vec3 dpx = dFdx( vBp ), dpy = dFdy( vBp ); float sk = HYSIK, dem = HYDEM;
		#ifndef HYKAT
		dem *= smoothstep( 0.20, 0.55, vUh.x ); egr *= 0.25 + 0.75 * smoothstep( 0.15, 0.50, vUh.x );
		if ( vUh.x + ( g2.b - 0.5 ) * 0.06 < 0.24 ) sk *= 1.75;      // yüz ve patilerde kısa, ince tüy
		#endif
		vec2 ku = vec2( dot( ea, vBp ), dot( eb, vBp ) ) * sk + ky0 + egr, kx = vec2( dot( ea, dpx ), dot( eb, dpx ) ) * sk * 0.62, ky = vec2( dot( ea, dpy ), dot( eb, dpy ) ) * sk * 0.62;
		
		#ifdef HYKAT
		if ( vUh.y < 0.070 ) discard;
		#endif
		vec4 k = textureGrad( hyKurk, ku, kx, ky ), kr = textureGrad( hyTel, ku, kx, ky ), kb = textureGrad( hyKurk, ku * 0.21 + 0.13, kx * 0.17, ky * 0.17 );
		#ifdef HYKAT
		k.a = mix( k.a, k.a * 0.66 + kb.a * 0.40 - 0.03, dem );
		{ float es = 0.13 + 0.74 * pow( vKt, 1.10 ), fw = 0.10 + 0.05 * vKt; hyAlfa = smoothstep( es - fw, es + fw, k.a ); if ( hyAlfa < HYESIK ) discard; }
		#endif
		vec3 c = vP0.rgb; c = mix( c, mix( c, vP3.rgb, 0.42 ), smoothstep( 0.15, -0.80, bn.y ) * HYALT );
		float nk = clamp( vMk.y * 1.15 + ( g2.r - 0.5 ) * 0.45 * smoothstep( 0.0, 0.3, vMk.y ), 0.0, 1.0 ); c = mix( c, vP1.rgb, nk );
		float ak = smoothstep( 0.36, 0.64, vMk.z + ( g2.g - 0.5 ) * 0.50 * step( 0.004, vMk.z ) * ( 1.0 - vMk.z * 0.6 ) + ( kr.g - 0.5 ) * 0.20 * step( 0.004, vMk.z ) ); c = mix( c, vP3.rgb, ak );
		c *= 0.90 + 0.20 * g.r;
		#ifdef HYKAT
		{	// dipte soluk ince yün, ortada asıl renk, uçta koyu kılçık ve tek tük açık tel
			vec3 dip = mix( c * 0.55, vec3( 0.30, 0.255, 0.20 ), 0.42 * ( 1.0 - ak ) * ( 1.0 - nk * 0.7 ) ); c = mix( dip, c, smoothstep( 0.05, 0.60, vKt ) ); c *= mix( 1.0, 0.62 + 0.76 * kr.r, smoothstep( 0.15, 0.75, vKt ) ); c = mix( c, c * 1.75 + 0.012, step( 0.84, kr.r ) * vKt * 0.45 ); c *= 0.86 + 0.28 * kr.g; c *= mix( 1.0, 0.66 + 0.62 * kb.a * ( 0.75 + 0.5 * kr.r ), dem );
			hyOy *= mix( 0.30, 1.0, pow( vKt, 0.75 ) ); hyFz = 0.35 + 0.65 * vKt; }
		#else
		{ float ort = clamp( vUh.x * 1.6, 0.0, 1.0 ) * vP5.x; c *= ( 0.70 + 0.42 * k.a ) * ( 0.80 + 0.40 * kr.r ) * mix( 1.0, 0.80 + 0.36 * kb.a, dem ); c *= mix( 1.0, 0.50, ort ); hyOy *= mix( 0.72 + 0.28 * k.b, 0.34, ort ); hyFz = 0.8; }
		#endif
		float tz = smoothstep( HYBAC * 0.9, 0.0, vBp.y ) * smoothstep( 0.40, 0.70, g.g ) * 0.40; c = mix( c, zToz * 0.9, tz * HYTOZ * ( 1.0 - vP2.w ) ); c *= 1.0 - 0.42 * vP2.w;
		hyPz = 0.60 + 0.12 * ( 1.0 - k.a ) + tz * 0.2 - 0.26 * vP2.w; hyH = ( k.a * 0.00060 + kr.g * 0.00070 ) * 3.4 / sk; hyT = normalize( vTg );
		#ifndef HYKAT
		{ float dr = vUh.y; float ic = smoothstep( HYKUL, HYKUL + 0.015, vBp.y ); vec3 dc = mix( HYDERI, vec3( 0.33, 0.185, 0.150 ), ic ) * ( 0.75 + 0.5 * g2.b ); c = mix( c, dc, dr ); hyPz = mix( hyPz, 0.34 + 0.24 * ic, dr ); hyH = mix( hyH, g2.b * 0.0004, dr ); hyFz *= 1.0 - dr; }
		#endif
		hyR = c;
	} else if ( hyTur < 70.0 ) {	// tırnak, diş, bıyık; z > 0.5: dil
		vec4 g = texture2D( zGurultu, vec2( vUh.x * 0.6, vUh.y * 5.0 ) + vP0.w ); hyR = mix( vec3( 0.66, 0.60, 0.48 ), vec3( 0.060, 0.048, 0.040 ), clamp( vMk.y * 1.1, 0.0, 1.0 ) ) * ( 0.8 + 0.4 * g.g ); if ( vMk.z > 0.5 ) hyR = vP2.rgb * ( 0.80 + 0.35 * g.g ); hyPz = 0.34 + 0.2 * g.b;
	} else if ( hyTur < 100.0 ) {	// göz: ıslak, parlak
		hyR = mix( HYGOZAK, HYGOZ, vMk.y ); hyR = mix( hyR, vec3( 0.0035 ), vMk.z ); hyPz = 0.035; hyOy = mix( 0.6, 1.0, hyOy ); hyGoz = 1.0;
	} else if ( hyTur < 130.0 ) {	// boyalı sert yüzey: palet rengi, çizik ve kir
		vec4 g = texture2D( zGurultu, vUh * 5.0 ), g3 = texture2D( zGurultu, vUh * 21.0 ); hyR = hyPalet( floor( vMk.y * 25.5 + 0.5 ) ); float cz = smoothstep( 0.70, 0.80, g3.a * 0.6 + g.g * 0.4 ); hyR = mix( hyR * ( 0.72 + 0.5 * g.r ), hyR * 1.8 + 0.04, cz * 0.5 ); hyPz = clamp( 1.0 - vMk.z + ( g.b - 0.5 ) * 0.25, 0.08, 1.0 ); hyH = g3.r * 0.0003;
	} else if ( hyTur < 207.0 ) {	// deri
		vec4 d = texture2D( hyDeri, vUh * 7.5 + vMk.z * 3.0 ), g = texture2D( zGurultu, vUh * 1.3 + vMk.z ); hyR = vec3( 0.150, 0.068, 0.028 ) * ( 0.55 + 0.9 * vMk.y ) * ( 0.62 + 0.62 * g.r ) * ( 0.75 + 0.25 * d.b ); float as = smoothstep( 0.52, 0.78, g.g ); hyR = mix( hyR, hyR * 1.9 + 0.02, as * 0.35 ); hyPz = 0.42 + 0.20 * g.b + 0.1 * as; hyOy *= 0.6 + 0.4 * d.b; hyH = d.a * 0.0002 + d.b * 0.0008;
	} else if ( hyTur < 218.0 ) {	// yazma: ince pamuklu bez, beyaz baskılı çiçek ve kenar suyu, oyuncunun rengi
		vec2 ip = vUh * 620.0; vec4 g = texture2D( zGurultu, vUh * 2.3 ), d = texture2D( hyBez, vUh * 9.0 ); vec3 kum = mix( vec3( dot( vP4.rgb, vec3( 0.30, 0.59, 0.11 ) ) ), vP4.rgb, 0.84 ) * ( 0.58 + 0.40 * g.r );
		vec2 h = vUh / 0.038, hi = floor( h ), hf = fract( h ) - 0.5; float cg = mod( hi.x + hi.y, 2.0 ), rn = fract( sin( dot( hi, vec2( 12.99, 78.23 ) ) ) * 43758.5 ); hf += ( vec2( rn, fract( rn * 7.1 ) ) - 0.5 ) * 0.14; float r = length( hf ), ac = atan( hf.y, hf.x ) + rn * 6.28, aa = fwidth( h.x ) + fwidth( h.y ) + 0.012, pt = 0.36 * ( 0.58 + 0.42 * abs( cos( ac * 2.5 ) ) );
		float cic = ( 1.0 - smoothstep( pt - aa, pt + aa, r ) ) * cg, ort = 1.0 - smoothstep( 0.09 - aa, 0.09 + aa, r ), cz = smoothstep( 0.035 + aa, 0.02, abs( r - pt * 0.62 ) ) * ( 1.0 - ort ), nok = ( 1.0 - cg ) * ( 1.0 - smoothstep( 0.052 - aa, 0.052 + aa, length( abs( hf ) - 0.17 ) ) ), kn = vMk.z, ka = fwidth( kn ) + 0.010;
		float su = ( 1.0 - smoothstep( 0.022, 0.022 + ka, abs( kn - 0.105 ) ) ) + ( 1.0 - smoothstep( 0.012, 0.012 + ka, abs( kn - 0.19 ) ) ) + ( 1.0 - smoothstep( 0.03, 0.03 + ka, kn ) ), dc = step( 0.24, kn ); vec3 bey = vec3( 0.76, 0.72, 0.64 ) * ( 0.72 + 0.34 * g.g );
		kum = mix( kum, bey, clamp( ( cic * ( 1.0 - 0.75 * cz ) + nok ) * dc * step( kn, 0.995 ) + su, 0.0, 1.0 ) * 0.86 ); kum = mix( kum, vec3( 0.52, 0.34, 0.07 ), cic * ort * dc ); kum *= 0.90 + 0.14 * d.b;
		hyR = kum * ( 0.74 + 0.36 * d.a ); hyPz = 0.90; hyH = d.a * 0.0006 + sin( ip.x ) * sin( ip.y ) * 0.00009; hyFz = 0.35; hyT = vec3( 0.0 );
	} else if ( hyTur < 226.0 ) {	// kilim heybe
		vec2 il = vUh * vec2( 330.0, 260.0 ), id = floor( il ), f = fract( il ); vec4 g = texture2D( zGurultu, vUh * 2.1 ); float or = sin( f.x * 3.14159 ) * ( 0.70 + 0.30 * sin( f.y * 3.14159 ) ), ses = texture2D( zGurultu, id * vec2( 0.071, 0.013 ) ).r;
		hyR = hyKilim( id + 0.5 ) * ( 0.62 + 0.55 * or ) * ( 0.70 + 0.55 * ses ) * ( 0.82 + 0.30 * g.g ); hyPz = 0.94; hyH = or * 0.0008; hyFz = 0.4; hyT = vec3( 0.0 );
	} else if ( hyTur < 238.0 ) {	// metal: z > 0.5 pirinç, değilse demir
		vec4 g = texture2D( zGurultu, vUh * 9.0 + vMk.z ); hyMt = 1.0; hyR = mix( vec3( 0.40, 0.385, 0.365 ), vec3( 0.72, 0.50, 0.22 ), step( 0.5, vMk.z ) ) * ( 0.50 + 0.65 * vMk.y ) * ( 0.8 + 0.35 * g.g ); hyPz = 0.24 + 0.34 * g.r; if ( vMk.z > 0.9 ) { hyMt = 0.0; hyR = vec3( 0.9, 0.8, 0.6 ); hyIsi += vec3( 1.0, 0.72, 0.36 ) * 2.6; }
	} else {	// ip: burgulu kıl urgan
		float b = 0.5 + 0.5 * sin( vUh.y * 900.0 + vUh.x * 700.0 ); hyR = mix( vec3( 0.24, 0.17, 0.09 ), vec3( 0.52, 0.41, 0.25 ), b ) * ( 0.6 + 0.6 * vMk.y ); hyPz = 0.92; hyH = b * 0.0006;
	}
	hyR = mix( hyR, vec3( 0.010, 0.010, 0.013 ) + hyR * 0.10, hyDg ); hyPz = mix( hyPz, 0.95, hyDg ); hyFz *= 1.0 - hyDg * 0.7;
	diffuseColor.rgb = hyR;
`;
  // Işık: kürkte tel boyunca parıltı, arkadan gelen ışık uçlardan süzülür; göz gece fenerin ışığını geri yansıtır
  const FS_ISIK = /* glsl */`
void hyIsikla( const in IncidentLight L, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gc, const in PhysicalMaterial mt, inout ReflectedLight rl ) {
	RE_Direct_Physical( L, gp, gn, gv, gc, mt, rl );
	if ( hyFz > 0.0 ) {
		float nl = dot( gn, L.direction ), sar = saturate( ( nl + 0.40 ) / 1.40 ), ark = saturate( dot( - L.direction, gv ) ), ken = 1.0 - saturate( dot( gn, gv ) );
		rl.directDiffuse += L.color * mt.diffuseColor * RECIPROCAL_PI * max( 0.0, sar * sar - saturate( nl ) ) * 0.75 * hyFz;
		rl.directDiffuse += L.color * ( mt.diffuseColor * 0.75 + 0.020 ) * ( ark * ark * ark * ken * ken * 0.42 * hyFz );
		if ( dot( hyT, hyT ) > 0.5 ) { vec3 hv = normalize( L.direction + gv ); float th = dot( hyT, hv ), s1 = pow( sqrt( max( 0.0, 1.0 - th * th ) ), 60.0 ), t2 = th + 0.14, s2 = pow( sqrt( max( 0.0, 1.0 - t2 * t2 ) ), 16.0 ); rl.directSpecular += L.color * sar * hyFz * ( s1 * vec3( 0.020 ) + s2 * mt.diffuseColor * 0.105 ); }
	}
	if ( hyGoz > 0.0 ) { float r = pow( saturate( dot( L.direction, gv ) ), 26.0 ) * pow( saturate( dot( gn, gv ) ), 3.0 ); rl.directSpecular += L.color * vec3( 0.55, 0.95, 0.42 ) * r * 1.6; }
}
#undef RE_Direct
#define RE_Direct hyIsikla
`;
  const FS_SON = /* glsl */`
#if defined( RE_IndirectDiffuse )
	{ float hyK = 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ); hyK *= hyK * hyK; reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( diffuseColor.rgb * 1.1 + 0.014 ) * hyK * hyFz; }
#endif
	if ( hyGoz > 0.0 ) hyIsi += vec3( 0.50, 0.95, 0.38 ) * vP5.y * vMk.z * pow( saturate( dot( geometryNormal, geometryViewDir ) ), 4.0 );
	totalEmissiveRadiance += hyIsi;
`;
  function yama(sh, u, golge) {
    Object.assign(sh.uniforms, u); Gorsel.ortakEkle(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VS_BAS).replace('#include <begin_vertex>', (golge ? VS_DERI : '') + VS_YER + (golge ? '\nvBp = position; vMk = maske; vP4 = hyAl( HYEK + 4 );' : `\nvBp = position; vBn = normal; vMk = maske; vUh = uv; vAk = hyAk; vP0 = hyAl( HYEK ); vP1 = hyAl( HYEK + 1 ); vP2 = hyAl( HYEK + 2 ); vP3 = hyAl( HYEK + 3 ); vP4 = hyAl( HYEK + 4 ); vP5 = hyAl( HYEK + 5 );
	vTg = ( viewMatrix * vec4( dot( hA.xyz, hyTar ), dot( hB.xyz, hyTar ), dot( hC.xyz, hyTar ), 0.0 ) ).xyz;
	#ifdef HYKAT
	vKt = katman;
	#else
	vKt = 0.0;
	#endif`));
    if (golge) { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBp; varying vec4 vMk; flat varying vec4 vP4;').replace('#include <map_fragment>', 'if ( vP4.w > 0.001 && vP4.w * 1.9 - clamp( ( 0.60 - vBp.z ) / 1.30, 0.0, 1.0 ) * 0.9 > 0.45 + 0.25 * sin( vBp.y * 47.0 + vBp.z * 31.0 ) ) discard;'); return; }
    sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', VS_DERI);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FS_BAS).replace('#include <map_fragment>', FS_RENK).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( hyPz, 0.03, 1.0 );').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = hyMt;')
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + FS_ISIK).replace('#include <normal_fragment_maps>', 'normal = hyEgim( - vViewPosition, normal, hyH, faceDirection );').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + FS_SON)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tgl_FragColor.a = hyAlfa;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= hyOy; reflectedLight.indirectSpecular *= hyOy * hyOy; reflectedLight.directDiffuse *= mix( 1.0, hyOy, 0.45 ); reflectedLight.directSpecular *= mix( 1.0, hyOy, 0.75 );');
  }
  // Görünmezken: beden ışığı büker. Arkasındaki manzara sıcak hava gibi dalgalanır, kenarları göğün ışığını yakalar
  const FS_KIR = /* glsl */`
uniform sampler2D tOn, tDerin, zGurultu; uniform mat4 zTersProj; uniform vec2 zEkran, zOran; uniform float zYumusak, zZaman; uniform vec3 zGok, zGunes;
varying vec3 vN, vG, vB0; varying float vPus, vKy;
float kDerin( vec2 u ) { vec4 p = zTersProj * vec4( u * 2.0 - 1.0, texture2D( tDerin, u ).r * 2.0 - 1.0, 1.0 ); return - p.z / p.w; }
void main() {
	float ben = - vG.z; vec3 v = normalize( - vG ), n = normalize( vN ); if ( dot( n, v ) < 0.0 ) n = - n; float nv = dot( n, v );
	float on = vKy * 1.9 - clamp( ( 0.60 - vB0.z ) / 1.30, 0.0, 1.0 ) * 0.9, var = smoothstep( 0.0, 0.30, on ) * vPus; if ( var < 0.004 ) discard;
	vec2 g1 = texture2D( zGurultu, vB0.zy * 0.9 + vB0.x * 0.5 + vec2( zZaman * 0.10, - zZaman * 0.16 ) ).rg - 0.5, g2 = texture2D( zGurultu, vB0.xz * 2.1 - zZaman * vec2( 0.21, 0.05 ) ).gb - 0.5;
	float ke = smoothstep( 0.02, 0.32, nv ), fr = pow( 1.0 - nv, 2.2 ) * ke * 2.4, bant = smoothstep( 0.80, 1.0, sin( vB0.z * 24.0 + g1.x * 11.0 + vB0.y * 7.0 - zZaman * 3.0 ) ) * ( 1.0 - nv ) * ke, dalga = exp( - pow( ( on - 0.22 ) / 0.12, 2.0 ) ) * smoothstep( 0.0, 0.03, vKy ) * smoothstep( 1.0, 0.93, vKy );
	if ( zYumusak < 0.5 ) { gl_FragColor = vec4( ( zGok * 0.55 + 0.02 ) * ( fr * 0.55 + bant * 0.35 + dalga * 0.5 ) * var, 1.0 ); return; }
	vec2 u = gl_FragCoord.xy / zEkran; if ( kDerin( u ) < ben - 0.015 ) discard;
	float otur = smoothstep( 0.25, 0.95, on ); vec2 of = ( n.xy * ( 0.085 + 0.22 * ( 1.0 - nv ) ) + g1 * 0.060 + g2 * 0.026 ) * zOran * ( 0.5 / ben * ke * var * ( 0.25 + 0.75 * otur ) ); vec2 a = clamp( u - of, 0.002, 0.998 ); if ( kDerin( a ) < ben - 0.10 ) { a = u; of *= 0.15; }
	float ks = 0.035 * otur; vec3 c = vec3( texture2D( tOn, clamp( u - of * ( 1.0 - ks ), 0.002, 0.998 ) ).r, texture2D( tOn, a ).g, texture2D( tOn, clamp( u - of * ( 1.0 + ks ), 0.002, 0.998 ) ).b );
	c *= 1.0 - 0.20 * var * ( 1.0 - nv ); c += ( zGok * 0.16 + c * 0.60 ) * fr * var + c * bant * 0.40 * var * otur + ( zGok * 0.05 + c * 0.25 ) * dalga * var;
	{ float L = dot( c, vec3( 0.3, 0.59, 0.11 ) ); vec3 h = normalize( normalize( ( viewMatrix * vec4( zGunes, 0.0 ) ).xyz ) + v ), nd = normalize( n + vec3( g1, 0.0 ) * 0.35 ); c += vec3( 1.0, 0.94, 0.84 ) * ( pow( max( dot( nd, h ), 0.0 ), 120.0 ) * 1.6 + pow( max( dot( n, h ), 0.0 ), 22.0 ) * 0.10 ) * min( L * 3.0, 1.4 ) * var * otur; }      // ıslak cam gibi güneş parıltısı
	gl_FragColor = vec4( c, 1.0 );
}`;
  function kiranMalzeme(suru, def) {
    const KR = Gorsel.KARE, O = Gorsel.ORTAK, m = new T.ShaderMaterial({ side: T.FrontSide, toneMapped: false, fog: false, blending: T.NoBlending, defines: { ...def }, uniforms: { hyKemik: { value: suru.doku }, hyTuy: { value: 0 }, zZaman: O.zZaman, zGurultu: O.zGurultu, tOn: KR.on, tDerin: KR.derin, zTersProj: KR.tersProj, zEkran: KR.ekran, zOran: KR.oran, zYumusak: KR.yumusak, zGok: { value: Gorsel.ORT.sisRenk }, zGunes: { value: Gorsel.gunes } },
      vertexShader: 'attribute float pus; varying vec3 vN, vG, vB0; varying float vPus, vKy;\n' + VS_BAS + 'void main() {\n' + VS_DERI + VS_YER + '\nvP0 = vP1 = vP2 = vP3 = vP4 = vP5 = vec4( 0.0 ); vBp = vBn = vTg = vec3( 0.0 ); vMk = maske; vUh = uv; vAk = vKt = 0.0;\nvB0 = position; vPus = pus; vKy = hyKy; vN = ( viewMatrix * vec4( objectNormal, 0.0 ) ).xyz; vec4 mv = viewMatrix * vec4( transformed, 1.0 ); vG = mv.xyz; gl_Position = projectionMatrix * mv;\n}', fragmentShader: FS_KIR });
    const ayar = () => { const p = Gorsel.A.post; m.blending = p ? T.NoBlending : T.AdditiveBlending; m.transparent = !p; m.depthWrite = p; }; ayar(); Gorsel.degisince(ayar); return m;
  }
  const v3 = a => `vec3( ${a.map(v => (+v).toFixed(4)).join(', ')} )`;
  function malzeme(suru, o = {}) {
    const kr = Doku.pisir('sn_kurk'), u = { hyKemik: { value: suru.doku }, hyTuy: { value: o.tuy ?? 0 }, hyKurk: { value: kr.normalMap }, hyTel: { value: kr.map }, hyDeri: { value: Doku.pisir('deri').normalMap }, hyBez: { value: Doku.pisir('kumas').normalMap } };
    const msaa = Gorsel.A.msaa > 0, def = { HYEK: suru.nb * 3, HYTOZ: (o.toz ?? 1).toFixed(2), HYSIK: (o.sik ?? 3.3).toFixed(2), HYDEM: (o.dem ?? 1).toFixed(2), HYKUL: (o.kulak ?? 9).toFixed(3), HYALT: (o.alt ?? 0.5).toFixed(3), HYBAC: (o.bacak ?? 0.2).toFixed(3), HYESIK: msaa ? '0.02' : '0.5', HYDERI: v3(o.deri || [0.040, 0.030, 0.028]), HYGOZ: v3(o.goz || [0.050, 0.022, 0.010]), HYGOZAK: v3(o.gozAk || [0.10, 0.07, 0.06]) }; if (o.kat) def.HYKAT = 1;
    const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, side: T.DoubleSide, shadowSide: T.BackSide }); m.defines = { ...m.defines, ...def }; if (o.kat && msaa) m.alphaToCoverage = true; m.onBeforeCompile = sh => yama(sh, u, false); m.customProgramCacheKey = () => 'hayvan'; m.userData.u = u;
    const g = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); g.defines = { ...def }; g.onBeforeCompile = sh => yama(sh, u, true); g.customProgramCacheKey = () => 'hayvanG'; return { m, g };
  }

  // ================= Sürü: aynı iskeletli hayvanlar tek dokuda =================
  const _fr = new T.Frustum(), _pm = new T.Matrix4(), _ks = new T.Sphere(), _kp = new T.Vector3(); let sahne = null, uzOl = 1; const EK = 6;
  class Suru {
    constructor(isk, kap, o = {}) {
      this.kap = kap; this.J = isk.J; this.ata = isk.ata; this.no = isk.no; this.nb = isk.ata.length; this.gen = this.nb * 3 + EK; this.veri = new Float32Array(this.gen * 4 * kap); this.doku = new T.DataTexture(this.veri, this.gen, kap, T.RGBAFormat, T.FloatType); this.doku.magFilter = this.doku.minFilter = T.NearestFilter; this.doku.needsUpdate = true; this.uyeler = []; this.parca = []; this.R = o.R ?? 1.6; this.boyY = o.y ?? 0.3; this.kirli = false; this.gozE = isk.d.goz?.e || [0, 0, 1]; this.kapakA = o.kapak ?? -0.95;
    }
    // uz: ayrıntı düzeylerinin bittiği uzaklıklar; kat: [[uzaklık, katman sayısı]…] kürk; sec(a): bu parça bu hayvanda var mı
    ekle(ad, uz, o = {}) {
      const m = modelAl(ad); if (!m) return null; const ekk = o.kat ? o.kat[0][1] : 1, mt = malzeme(this, o), kap = this.kap * ekk, at = { position: new T.BufferAttribute(m.P, 3), normal: new T.BufferAttribute(m.N, 4, true), uv: new T.BufferAttribute(m.U, 2), kemik: new T.BufferAttribute(m.kem, 4), agirlik: new T.BufferAttribute(m.W, 4, true), maske: new T.BufferAttribute(m.M, 4, true) }, p = { ad, uz, lod: [], sec: o.sec, kat: o.kat || null, mat: mt.m };
      m.lod.forEach((I, i) => { if (i >= uz.length) return; const g = new T.InstancedBufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(I, 1)); const no = new T.InstancedBufferAttribute(new Float32Array(kap), 1); no.setUsage(T.DynamicDrawUsage); g.setAttribute('no', no); let kt = null; if (o.kat) { kt = new T.InstancedBufferAttribute(new Float32Array(kap), 1); kt.setUsage(T.DynamicDrawUsage); g.setAttribute('katman', kt); } g.instanceCount = 0; const e = new T.Mesh(g, mt.m); e.name = 'hayvan-' + ad + i; e.customDepthMaterial = mt.g; e.castShadow = o.golge ?? true; e.receiveShadow = true; e.visible = false; e.matrixAutoUpdate = false; e.boundingSphere = new T.Sphere(); e.raycast = () => { }; if (o.kat) e.renderOrder = 1; sahne.add(e); const l = { e, g, no, kt, n: 0, kn: 0 }; p.lod.push(l);
        if (o.kiran) { const kg = new T.InstancedBufferGeometry(); for (const k in at) kg.setAttribute(k, at[k]); kg.setIndex(g.index); l.kno = new T.InstancedBufferAttribute(new Float32Array(this.kap), 1); l.kpus = new T.InstancedBufferAttribute(new Float32Array(this.kap), 1); l.kno.setUsage(T.DynamicDrawUsage); l.kpus.setUsage(T.DynamicDrawUsage); kg.setAttribute('no', l.kno); kg.setAttribute('pus', l.kpus); kg.instanceCount = 0; const ke = l.ke = new T.Mesh(kg, p.kir ||= kiranMalzeme(this, mt.m.defines)); ke.name = 'kiran-' + ad + i; ke.frustumCulled = false; ke.matrixAutoUpdate = false; ke.visible = false; ke.raycast = () => { }; (Gorsel.kiranSahne || (Gorsel.kiranSahne = new T.Scene())).add(ke); } }); this.parca.push(p); return p;
    }
    renk(no, i, r, g, b, a) { const o = (no * this.gen + this.nb * 3 + i) * 4, v = this.veri; if (r !== null) { v[o] = r; v[o + 1] = g; v[o + 2] = b; } if (a !== undefined) v[o + 3] = a; this.kirli = true; }
    // görünenleri uzaklığa göre düzeylere dağıt; kürkte en dış katman önce çizilir (alttakiler boşuna hesaplanmaz)
    dagit() {
      for (const p of this.parca) for (const l of p.lod) { l.n = l.kn = 0; l.x0 = l.y0 = l.z0 = 1e9; l.x1 = l.y1 = l.z1 = -1e9; }
      for (const a of this.uyeler) { if (!a.gor && !a.kgor) continue; const u = a.uz / uzOl; for (const p of this.parca) {
        if (p.sec && !p.sec(a)) continue; let i = 0; while (i < p.uz.length && u > p.uz[i]) i++; if (i >= p.lod.length) continue; const l = p.lod[i]; if (l.ke && a.kgor) { l.kno.array[l.kn] = a.no; l.kpus.array[l.kn++] = a.pus; } if (!a.gor) continue; let kt = 1; if (p.kat) { let j = 0; while (j < p.kat.length && u > p.kat[j][0]) j++; if (j >= p.kat.length || a.kayip > 0.97) continue; kt = p.kat[j][1]; }
        for (let q = kt; q > 0; q--) { l.no.array[l.n] = a.no; if (l.kt) l.kt.array[l.n] = q / kt; l.n++; } l.x0 = Math.min(l.x0, a.x); l.x1 = Math.max(l.x1, a.x); l.y0 = Math.min(l.y0, a.y); l.y1 = Math.max(l.y1, a.y); l.z0 = Math.min(l.z0, a.z); l.z1 = Math.max(l.z1, a.z);
      } }
      for (const p of this.parca) for (const l of p.lod) { if (l.ke) { l.ke.visible = l.kn > 0; l.ke.geometry.instanceCount = l.kn; if (l.kn) l.kno.needsUpdate = l.kpus.needsUpdate = true; } l.e.visible = l.n > 0; l.g.instanceCount = l.n; if (l.n) { l.no.needsUpdate = true; if (l.kt) l.kt.needsUpdate = true; l.e.boundingSphere.center.set((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2 + this.boyY, (l.z0 + l.z1) / 2); l.e.boundingSphere.radius = Math.hypot(l.x1 - l.x0, l.y1 - l.y0, l.z1 - l.z0) / 2 + this.R; } }
      if (this.kirli) { this.doku.needsUpdate = true; this.kirli = false; }
    }
  }
  // Hayvan kaydı. hx, hy, hz, hyon: oyunun istediği yer; hduz: gövdenin öne eğimi, hyat: yana yatması; d: durum bilgisi
  const uye = (s, ek = {}) => { const a = { s, no: s.uyeler.length, dolu: true, x: 0, y: 0, z: 0, yon: 0, eg: 0, yt: 0, hx: 0, hy: 0, hz: 0, hyon: 0, d: {}, gizli: false, ol: 1, gor: false, uz: 0, aci: new Float32Array(s.nb * 3), sis: new Float32Array(s.nb).fill(1), t: Math.random() * 100, ilk: true, kx: 0, ky: 0, kz: 0, nx: 0, ny: 0, kayip: 0, pus: 1, kgor: false, fl: new Float32Array(4), bas: new Uint8Array(4).fill(1), su: new Float32Array(4).fill(1), ax: new Float32Array(4), ay: new Float32Array(4), az: new Float32Array(4), bx: new Float32Array(4), by: new Float32Array(4), bz: new Float32Array(4), vx: 0, vz: 0, don: 0, faz: Math.random(), gait: 0, git: 0, bakY: 0, bakX: 0, bakH: 0, bakT: 2, kirT: 3, kulS: 0, kulV: 0, nokta: {}, ...ek }; s.uyeler.push(a); return a; };

  // ---------- İskelet hesabı (dizi üretmez) ----------
  const EB = 48, MW = new Float32Array(EB * 9), PW = new Float32Array(EB * 3), EM = new Float32Array(9); let S = null, U = null;       // S: sürü, U: hesaplanan hayvan
  function donme(o, ax, ay, az, p) {      // M[o] = (p<0 ? I : M[p]) · Ry·Rx·Rz
    const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az), a = cy * cz + sy * sx * sz, b = -cy * sz + sy * sx * cz, c = sy * cx, d = cx * sz, e = cx * cz, f = -sx, g = -sy * cz + cy * sx * sz, h = sy * sz + cy * sx * cz, i = cy * cx; const k = o * 9;
    if (p < 0) { MW[k] = a; MW[k + 1] = b; MW[k + 2] = c; MW[k + 3] = d; MW[k + 4] = e; MW[k + 5] = f; MW[k + 6] = g; MW[k + 7] = h; MW[k + 8] = i; return; }
    const q = p * 9; for (let r = 0; r < 3; r++) { const u = MW[q + r * 3], v = MW[q + r * 3 + 1], w = MW[q + r * 3 + 2]; MW[k + r * 3] = u * a + v * d + w * g; MW[k + r * 3 + 1] = u * b + v * e + w * h; MW[k + r * 3 + 2] = u * c + v * f + w * i; }
  }
  function eklem(b) { const J = S.J, p = S.ata[b], q = p * 9, dx = J[b * 3] - J[p * 3], dy = J[b * 3 + 1] - J[p * 3 + 1], dz = J[b * 3 + 2] - J[p * 3 + 2]; for (let r = 0; r < 3; r++) PW[b * 3 + r] = PW[p * 3 + r] + MW[q + r * 3] * dx + MW[q + r * 3 + 1] * dy + MW[q + r * 3 + 2] * dz; }
  function kemikler(bas, son) { const A = U.aci; for (let b = bas; b < son; b++) { if (S.ata[b] < 0) { PW[b * 3] = S.J[b * 3] + U.kx; PW[b * 3 + 1] = S.J[b * 3 + 1] + U.ky; PW[b * 3 + 2] = S.J[b * 3 + 2] + U.kz; donme(b, A[b * 3], A[b * 3 + 1], A[b * 3 + 2], -1); } else { eklem(b); donme(b, A[b * 3], A[b * 3 + 1], A[b * 3 + 2], S.ata[b]); } } }
  // eksen çevresinde dönme (göz kapağı)
  function eksenDon(b, ex, ey, ez, a) { eklem(b); const c = Math.cos(a), s = Math.sin(a), t = 1 - c, k = b * 9, q = S.ata[b] * 9, m = EM; m[0] = t * ex * ex + c; m[1] = t * ex * ey - s * ez; m[2] = t * ex * ez + s * ey; m[3] = t * ex * ey + s * ez; m[4] = t * ey * ey + c; m[5] = t * ey * ez - s * ex; m[6] = t * ex * ez - s * ey; m[7] = t * ey * ez + s * ex; m[8] = t * ez * ez + c; for (let r = 0; r < 3; r++) for (let j = 0; j < 3; j++) MW[k + r * 3 + j] = MW[q + r * 3] * m[j] + MW[q + r * 3 + 1] * m[3 + j] + MW[q + r * 3 + 2] * m[6 + j]; }
  // Gövdenin dünya dönüşü: yön, öne eğim, yana yatma, ölçek
  const BM = new Float32Array(9), _yer = [0, 0, 0];
  function temel(a) { const cy = Math.cos(a.yon), sy = Math.sin(a.yon), cx = Math.cos(a.eg), sx = Math.sin(a.eg), cz = Math.cos(a.yt), sz = Math.sin(a.yt), o = a.ol; BM[0] = (cy * cz + sy * sx * sz) * o; BM[1] = (-cy * sz + sy * sx * cz) * o; BM[2] = sy * cx * o; BM[3] = cx * sz * o; BM[4] = cx * cz * o; BM[5] = -sx * o; BM[6] = (-sy * cz + cy * sx * sz) * o; BM[7] = (sy * sz + cy * sx * cz) * o; BM[8] = cy * cx * o; }
  const yerele = (a, x, y, z) => { const i = 1 / (a.ol * a.ol); x -= a.x; y -= a.y; z -= a.z; _yer[0] = (BM[0] * x + BM[3] * y + BM[6] * z) * i; _yer[1] = (BM[1] * x + BM[4] * y + BM[7] * z) * i; _yer[2] = (BM[2] * x + BM[5] * y + BM[8] * z) * i; return _yer; };
  const dunyaya = (a, x, y, z) => { _yer[0] = BM[0] * x + BM[1] * y + BM[2] * z + a.x; _yer[1] = BM[3] * x + BM[4] * y + BM[5] * z + a.y; _yer[2] = BM[6] * x + BM[7] * y + BM[8] * z + a.z; return _yer; };
  // Dünya matrislerini dokuya yaz. nx, ny: göğüs genişlemesi (nefes); sis[b]: o kemiğin çevresi ne kadar kalın (Tombik)
  function yaz(a, nefesK = -1) {
    const V = S.veri, J = S.J; let o = a.no * S.gen * 4;
    for (let b = 0; b < S.nb; b++) {
      const k = b * 9; let m0 = MW[k], m1 = MW[k + 1], m2 = MW[k + 2], m3 = MW[k + 3], m4 = MW[k + 4], m5 = MW[k + 5], m6 = MW[k + 6], m7 = MW[k + 7], m8 = MW[k + 8], nx = a.sis[b], ny = nx; if (b === nefesK || b === nefesK - 1) { const e = b === nefesK ? 1 : 0.6; nx *= 1 + a.nx * e; ny *= 1 + a.ny * e; } if (nx !== 1 || ny !== 1) { m0 *= nx; m3 *= nx; m6 *= nx; m1 *= ny; m4 *= ny; m7 *= ny; }
      const jx = J[b * 3], jy = J[b * 3 + 1], jz = J[b * 3 + 2], px = PW[b * 3] - m0 * jx - m1 * jy - m2 * jz, py = PW[b * 3 + 1] - m3 * jx - m4 * jy - m5 * jz, pz = PW[b * 3 + 2] - m6 * jx - m7 * jy - m8 * jz;
      for (let r = 0; r < 3; r++) { const A = BM[r * 3], B = BM[r * 3 + 1], C = BM[r * 3 + 2]; V[o] = A * m0 + B * m3 + C * m6; V[o + 1] = A * m1 + B * m4 + C * m7; V[o + 2] = A * m2 + B * m5 + C * m8; V[o + 3] = A * px + B * py + C * pz + (r === 0 ? a.x : r === 1 ? a.y : a.z); o += 4; }
    } S.kirli = true;
  }
  // Kemiğe bağlı bir eşyanın (yumurta, etiket…) dünya matrisi: (x,y,z) bağlama duruşundaki yer
  const _bm = new T.Matrix4(), _tm = new T.Matrix4();
  function kemikM(a, b, x, y, z, hedef) {
    const J = S.J, k = b * 9, dx = x - J[b * 3], dy = y - J[b * 3 + 1], dz = z - J[b * 3 + 2], px = PW[b * 3] + MW[k] * dx + MW[k + 1] * dy + MW[k + 2] * dz, py = PW[b * 3 + 1] + MW[k + 3] * dx + MW[k + 4] * dy + MW[k + 5] * dz, pz = PW[b * 3 + 2] + MW[k + 6] * dx + MW[k + 7] * dy + MW[k + 8] * dz;
    _bm.set(BM[0], BM[1], BM[2], a.x, BM[3], BM[4], BM[5], a.y, BM[6], BM[7], BM[8], a.z, 0, 0, 0, 1); _tm.set(MW[k], MW[k + 1], MW[k + 2], px, MW[k + 3], MW[k + 4], MW[k + 5], py, MW[k + 6], MW[k + 7], MW[k + 8], pz, 0, 0, 0, 1); return hedef.multiplyMatrices(_bm, _tm);
  }

  // ---------- Bacak çözücü ----------
  // l: 0 ön sol, 1 ön sağ, 2 arka sol, 3 arka sağ. (tx,ty,tz): tabanın yere değdiği nokta (hayvan yerelinde); tp: taban eğimi (+ topuk kalkık); bp: bilek açısı; sal: 0 basıyor → 1 havada
  const KAT = [[[0.9, -0.7, -0.7], [0.35, -1.0, 1.25]], [[-0.5, 0.7, -0.5], [-0.7, 0.8, -0.9]]];
  function bacak(a, l, tx, ty, tz, tp, bp, sal, zorla, zw) {
    const J = S.J, b0 = 12 + l * 5, arka = l > 1 ? 1 : 0, p = S.ata[b0], q = p * 9, j0 = b0 * 3, j1 = j0 + 3, j2 = j0 + 6, jf = j0 + 9, jt = j0 + 12; const ax0 = J[j0] - J[p * 3], ay0 = J[j0 + 1] - J[p * 3 + 1], az0 = J[j0 + 2] - J[p * 3 + 2];
    let X = PW[p * 3] + MW[q] * ax0 + MW[q + 1] * ay0 + MW[q + 2] * az0, Y = PW[p * 3 + 1] + MW[q + 3] * ax0 + MW[q + 4] * ay0 + MW[q + 5] * az0, Z = PW[p * 3 + 2] + MW[q + 6] * ax0 + MW[q + 7] * ay0 + MW[q + 8] * az0;
    const uc = tp > 0 ? a.uc : -a.uc * 0.35, cp = Math.cos(tp), sp = Math.sin(tp), jy = J[jt + 1]; const cX = tx, cY = ty + jy * cp + uc * sp, cZ = tz + uc + jy * sp - uc * cp;      // taç eklemi
    const s3y = J[jt + 1] - J[jf + 1], s3z = J[jt + 2] - J[jf + 2], cb = Math.cos(bp), sb = Math.sin(bp); const fX = cX - (J[jt] - J[jf]), fY = cY - (s3y * cb - s3z * sb), fZ = cZ - (s3y * sb + s3z * cb);
    const k0 = KAT[arka][0], k1 = KAT[arka][1], q0 = kar(k0[0], k1[0], sal), q1 = kar(k0[1], k1[1], sal), q2 = kar(k0[2], k1[2], sal), y0 = J[j1 + 1] - J[j0 + 1], z0 = J[j1 + 2] - J[j0 + 2], y1 = J[j2 + 1] - J[j1 + 1], z1 = J[j2 + 2] - J[j1 + 2], y2 = J[jf + 1] - J[j2 + 1], z2 = J[jf + 2] - J[j2 + 2], dx0 = J[jf] - J[j0];
    const dx = fX - X, dy = fY - Y, dz = fZ - Z, D2 = dx * dx + dy * dy, L2 = Math.sqrt(Math.max(1e-4, D2 - dx0 * dx0)), tau = Math.atan2(dx, -dy) - Math.atan2(dx0, L2), hedef = Math.hypot(L2, dz); let f = a.fl[l], cy = 0, cz = 0;
    for (let t = 0; t < 6; t++) {      // bükülmeyi uzunluğa uydur (Newton)
      const a0 = f * q0, a1 = f * q1, a2 = f * q2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2); const p0y = y0 * c0 - z0 * s0, p0z = y0 * s0 + z0 * c0, p1y = y1 * c1 - z1 * s1, p1z = y1 * s1 + z1 * c1, p2y = y2 * c2 - z2 * s2, p2z = y2 * s2 + z2 * c2; cy = p0y + p1y + p2y; cz = p0z + p1z + p2z;
      const R = Math.hypot(cy, cz), dyf = -q0 * p0z - q1 * p1z - q2 * p2z, dzf = q0 * p0y + q1 * p1y + q2 * p2y, dR = (cy * dyf + cz * dzf) / R, e = R - hedef; if (Math.abs(e) < 2e-4) break; if (dR > -0.02) { if (e <= 0) break; f = Math.max(f, 0) + 0.12; } else f = kis(f - kis(e / dR, -0.35, 0.35), -0.16, 1.9);
    }
    a.fl[l] = f; { const a0 = f * q0, a1 = f * q1, a2 = f * q2; cy = y0 * Math.cos(a0) - z0 * Math.sin(a0) + y1 * Math.cos(a1) - z1 * Math.sin(a1) + y2 * Math.cos(a2) - z2 * Math.sin(a2); cz = y0 * Math.sin(a0) + z0 * Math.cos(a0) + y1 * Math.sin(a1) + z1 * Math.cos(a1) + y2 * Math.sin(a2) + z2 * Math.cos(a2); }
    const th = Math.atan2(cz, -cy) - Math.atan2(dz, L2), fark = hedef - Math.hypot(cy, cz); if (fark > 0.0005) { const o = Math.min(fark, a.kayma) / Math.hypot(dx, dy, dz); X += dx * o; Y += dy * o; Z += dz * o; }      // bacak düzse omuz hafifçe kayar
    const ct = Math.cos(tau), st = Math.sin(tau); let A0 = f * q0 + th, A1 = f * q1 + th, A2 = f * q2 + th; if (zorla) { A0 = kar(A0, zorla[0], zw); A1 = kar(A1, zorla[1], zw); A2 = kar(A2, zorla[2], zw); bp = kar(bp, zorla[3], zw); tp = kar(tp, zorla[4], zw); }
    for (let i = 0; i < 5; i++) {
      const b = b0 + i, k = b * 9, an = i === 0 ? A0 : i === 1 ? A1 : i === 2 ? A2 : i === 3 ? bp : tp, c = Math.cos(an), s = Math.sin(an), C = i < 4 ? ct : 1, Q = i < 4 ? st : 0; MW[k] = C; MW[k + 1] = -Q * c; MW[k + 2] = Q * s; MW[k + 3] = Q; MW[k + 4] = C * c; MW[k + 5] = -C * s; MW[k + 6] = 0; MW[k + 7] = s; MW[k + 8] = c; PW[b * 3] = X; PW[b * 3 + 1] = Y; PW[b * 3 + 2] = Z;
      if (i < 4) { const ex = J[(b + 1) * 3] - J[b * 3], ey = J[(b + 1) * 3 + 1] - J[b * 3 + 1], ez = J[(b + 1) * 3 + 2] - J[b * 3 + 2]; X += MW[k] * ex + MW[k + 1] * ey + MW[k + 2] * ez; Y += MW[k + 3] * ex + MW[k + 4] * ey + MW[k + 5] * ez; Z += MW[k + 7] * ey + MW[k + 8] * ez; }
    }
  }
  const iskeletYap = ad => { const v = HayvanVeri.iskelet, d = v[ad]; if (!d) return null; const kem = d.kemik || v.kemik, ata = (d.ata || v.ata).slice(), J = new Float32Array(kem.length * 3); kem.forEach((k, i) => { let j = d.J[k], s = 1; if (!j && k.endsWith('R')) { j = d.J[k.slice(0, -1) + 'L']; s = -1; } if (!j) j = [0, 0, 0]; J[i * 3] = j[0] * s; J[i * 3 + 1] = j[1]; J[i * 3 + 2] = j[2]; }); return { J, ata, no: Object.fromEntries(kem.map((k, i) => [k, i])), d }; };
  let zeminY = null;      // (x, z, y) → o noktanın altındaki zemin yüksekliği (oyun verir)
  const zemin = (x, z, y) => (zeminY ? zeminY(x, z, y) : 0);
  function toz(a, l) { if (typeof Efekt === 'undefined' || !Efekt.adimTozu || a.uz > 26) return; Efekt.adimTozu(a.ax[l], a.ay[l], a.az[l], a); }
  // Hız, dönme hızı ve yer: oyunun verdiği konumdan yumuşatılarak bulunur
  function izle(a, dt) {
    if (a.y0 !== undefined) { a.x = a.x0; a.y = a.y0; a.z = a.z0; }
    let dx = a.hx - a.x, dz = a.hz - a.z, dy = sar(a.hyon - a.yon); const zip = a.ilk || Math.hypot(dx, dz) > 1.6 || Math.abs(a.hy - a.y) > 2; if (zip) dx = dz = dy = 0;
    a.vyG = zip ? 0 : kar(a.vyG || 0, (a.hy - a.y) / dt, 0.4); a.x = a.hx; a.z = a.hz; a.y = zip || a.d.hava || a.d.tasinan ? a.hy : yak(a.y, a.hy, 16, dt); a.yon = a.hyon; a.t += dt; a.x0 = a.x; a.y0 = a.y; a.z0 = a.z; const q0 = 1 - Math.exp(-dt * 14); a.vx += (dx / dt - a.vx) * q0; a.vz += (dz / dt - a.vz) * q0; a.don += (dy / dt - a.don) * (1 - Math.exp(-dt * 8)); return zip;
  }
  // ---------- Dört ayaklının ayakları ----------
  // G: { o: ayak sırası, bet: basma payı, P: tur süresi, v, git, hiz: hareket var mı, yk: ayak kaldırma, tpE, enCok }
  // serbest(l) → [x,y,z,uç eğimi] dönerse ayak gövdeyle gider (havada, baygın, kucakta)
  function ayaklar(a, dt, G, on, arka0, serbest, zorla, zw) {
    const J = S.J, havada = !a.bas[0] + !a.bas[1] + !a.bas[2] + !a.bas[3];
    for (let l = 0; l < 4; l++) {
      const jt = (12 + l * 5 + 4) * 3, arka = l > 1, nx = J[jt], nz = J[jt + 2] + (arka ? arka0 : on); let tp = 0, bp = 0, sa = 0; const sb = serbest ? serbest(l) : null, sw = sb ? sb[4] ?? 1 : 0;
      if (sw > 0.98) { bacak(a, l, sb[0], sb[1], sb[2], sb[3], sb[3] * 0.7, sb[5] ?? 0.5, null, 0); const w = dunyaya(a, sb[0], sb[1], sb[2]); a.ax[l] = w[0]; a.ay[l] = w[1]; a.az[l] = w[2]; a.bas[l] = 0; a.su[l] = 0.55; a.bx[l] = w[0]; a.by[l] = w[1]; a.bz[l] = w[2]; continue; }
      const w = dunyaya(a, nx, 0, nz), wx = w[0], wz = w[2]; if (G.zip) { a.ax[l] = wx; a.az[l] = wz; a.ay[l] = zemin(wx, wz, a.y + 0.3); a.bas[l] = 1; a.su[l] = 1; }
      const f = kesir(a.faz - G.o[l] + 2), bs = f < G.bet;
      if (a.bas[l]) { const uz = Math.hypot(a.ax[l] - wx, a.az[l] - wz); if (G.hiz ? !bs || uz > G.enCok : uz > G.enCok * 0.14 && havada < 1 + (Math.abs(a.don) > 1 ? 1 : 0) && a.bas[3 - l]) { a.bas[l] = 0; a.su[l] = 0; a.bx[l] = a.ax[l]; a.by[l] = a.ay[l]; a.bz[l] = a.az[l]; } if (G.hiz && bs) { const sp = f / G.bet; tp = 0.62 * yum(0.60, 1, sp) * G.tp; bp = tp * 0.75; } }
      if (!a.bas[l]) {
        const sure = (1 - G.bet) * G.P; let kalan; if (G.hiz) { const u = bs ? 1 : (f - G.bet) / (1 - G.bet); a.su[l] = Math.min(1, Math.max(a.su[l] + dt / Math.max(0.07, sure) * 0.6, u)); kalan = (1 - a.su[l]) * sure; } else { a.su[l] = Math.min(1, a.su[l] + dt / 0.18); kalan = 0; }
        const u = a.su[l], il = G.hiz ? kalan + G.bet * G.P * 0.5 : 0, hx = wx + a.vx * il, hz = wz + a.vz * il, e2 = u * u * (3 - 2 * u); a.ax[l] = kar(a.bx[l], hx, e2); a.az[l] = kar(a.bz[l], hz, e2); const gy = zemin(a.ax[l], a.az[l], a.y + 0.3); a.ay[l] = kar(a.by[l], gy, yum(0.1, 0.8, u)) + Math.sin(PI * Math.pow(u, 0.85)) * G.yk * (G.hiz ? 1 : 0.7); sa = Math.sin(PI * u); tp = 0.95 * Math.sin(PI * Math.min(1, u * 1.12 + 0.12)) - 0.14 * yum(0.72, 1, u); bp = tp * 0.85; if (u >= 1) { a.bas[l] = 1; a.ay[l] = gy; if (G.v > 2.4) toz(a, l); if (typeof G.adim === 'function') G.adim(l); }
      }
      const q = yerele(a, a.ax[l], a.ay[l], a.az[l]); let tx = q[0], ty = q[1], tz = q[2]; if (sw > 0) { tx = kar(tx, sb[0], sw); ty = kar(ty, sb[1], sw); tz = kar(tz, sb[2], sw); tp = kar(tp, sb[3], sw); bp = kar(bp, sb[3] * 0.7, sw); }
      bacak(a, l, tx, ty, tz, tp, bp, sa, zorla ? zorla(l) : null, zorla ? zw : 0);
    }
  }
  // ---------- Kuyruk fiziği: her boğum ataletle geride kalır, yere değince üstünden kayar ----------
  function kuyrukFizik(a, dt, B, sert, ucUz) {
    const n = B.length + 1, J = S.J; let K = a.kuyF; if (!K || K.length !== n * 6) { K = a.kuyF = new Float32Array(n * 6); a.kuyIlk = true; } const H = a.kuyH || (a.kuyH = new Float32Array(n * 3)), uz = a.kuyU || (a.kuyU = new Float32Array(n));
    for (let i = 0; i < n; i++) { let x, y, z; if (i < n - 1) { const b = B[i] * 3; x = PW[b]; y = PW[b + 1]; z = PW[b + 2]; } else { const b = B[n - 2], k = b * 9; x = PW[b * 3] + MW[k + 1] * ucUz[1] + MW[k + 2] * ucUz[2]; y = PW[b * 3 + 1] + MW[k + 4] * ucUz[1] + MW[k + 5] * ucUz[2]; z = PW[b * 3 + 2] + MW[k + 7] * ucUz[1] + MW[k + 8] * ucUz[2]; } const w = dunyaya(a, x, y, z); H[i * 3] = w[0]; H[i * 3 + 1] = w[1]; H[i * 3 + 2] = w[2]; if (i) uz[i] = Math.hypot(w[0] - H[i * 3 - 3], w[1] - H[i * 3 - 2], w[2] - H[i * 3 - 1]); }
    if (a.kuyIlk || a.ilk) { for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) K[i * 6 + e] = K[i * 6 + 3 + e] = H[i * 3 + e]; a.kuyIlk = false; }
    const adim = Math.max(1, Math.min(4, Math.round(dt / 0.0084))), h = dt / adim, sn = Math.pow(0.90, h * 60);
    for (let s = 0; s < adim; s++) {
      for (let i = 2; i < n; i++) { const k = i * 6, q = 1 - Math.exp(-(sert * Math.pow(0.70, i - 2)) * h); for (let e = 0; e < 3; e++) { const p = K[k + e], v = (p - K[k + 3 + e]) * sn; K[k + 3 + e] = p; K[k + e] = p + v + (H[i * 3 + e] - p) * q + (e === 1 ? -5.0 * h * h : 0); } }
      for (let e = 0; e < 3; e++) { K[e] = H[e]; K[6 + e] = H[3 + e]; K[9 + e] = H[3 + e]; }
      const gy = a.kuyZ ?? a.y; for (let i = 2; i < n; i++) { const k = i * 6, o = k - 6; let dx = K[k] - K[o], dy = K[k + 1] - K[o + 1], dz = K[k + 2] - K[o + 2]; const m = uz[i] / (Math.hypot(dx, dy, dz) || 1e-6); K[k] = K[o] + dx * m; K[k + 1] = Math.max(gy + 0.035, K[o + 1] + dy * m); K[k + 2] = K[o + 2] + dz * m; }
    }
    // boğumların yönünden kemik dönüşleri: hazır duruşun üstüne en kısa dönüş
    const io = 1 / a.ol; for (let i = 1; i < n - 1; i++) {
      const b = B[i], k = b * 9, p = i * 6; const wx = (K[p + 6] - K[p]) * io, wy = (K[p + 7] - K[p + 1]) * io, wz = (K[p + 8] - K[p + 2]) * io, L = Math.hypot(wx, wy, wz) * a.ol || 1; const tx = (BM[0] * wx + BM[3] * wy + BM[6] * wz) / L, ty = (BM[1] * wx + BM[4] * wy + BM[7] * wz) / L, tz = (BM[2] * wx + BM[5] * wy + BM[8] * wz) / L;
      const b1 = B[i + 1], ux = i < n - 2 ? J[b1 * 3] - J[b * 3] : ucUz[0], uy = i < n - 2 ? J[b1 * 3 + 1] - J[b * 3 + 1] : ucUz[1], uz2 = i < n - 2 ? J[b1 * 3 + 2] - J[b * 3 + 2] : ucUz[2], ul = Math.hypot(ux, uy, uz2) || 1; let sx = (MW[k] * ux + MW[k + 1] * uy + MW[k + 2] * uz2) / ul, sy = (MW[k + 3] * ux + MW[k + 4] * uy + MW[k + 5] * uz2) / ul, sz = (MW[k + 6] * ux + MW[k + 7] * uy + MW[k + 8] * uz2) / ul;
      const cx = sy * tz - sz * ty, cy = sz * tx - sx * tz, cz = sx * ty - sy * tx, c = sx * tx + sy * ty + sz * tz, f = 1 / (1 + Math.max(-0.95, c)); EM[0] = c + cx * cx * f; EM[1] = cx * cy * f - cz; EM[2] = cx * cz * f + cy; EM[3] = cx * cy * f + cz; EM[4] = c + cy * cy * f; EM[5] = cy * cz * f - cx; EM[6] = cx * cz * f - cy; EM[7] = cy * cz * f + cx; EM[8] = c + cz * cz * f;
      for (let j = 0; j < 3; j++) { const u = MW[k + j], v = MW[k + 3 + j], w = MW[k + 6 + j]; MW[k + j] = EM[0] * u + EM[1] * v + EM[2] * w; MW[k + 3 + j] = EM[3] * u + EM[4] * v + EM[5] * w; MW[k + 6 + j] = EM[6] * u + EM[7] * v + EM[8] * w; }
      const q = yerele(a, K[p], K[p + 1], K[p + 2]); PW[b * 3] = q[0]; PW[b * 3 + 1] = q[1]; PW[b * 3 + 2] = q[2];
    }
  }

  // ================= SANSARLAR =================
  // Yavaşken çapraz yürüyüş, koşarken sansarların gerçek koşusu: sırt yay gibi gerilip büzülür, ön ve arka ayaklar çift çift basar.
  const SAN_ENCOK = 10, SIRA_S = [[0.25, 0.75, 0, 0.5], [0.44, 0.94, 0, 0.5], [0.515, 0.590, 0, 0.060]];
  // ky, kz, gövde, bel, göğüs, boyun1, boyun2, boyun3, baş, kulak, çene, kuyruk kökü, kuyruk ucu, ön ayak, arka ayak, –
  const SPOZ = {
    otur: [-0.150, -0.015, -0.80, 0.10, 0.12, 0.34, 0.18, 0.06, 0.12, 0, 0, 1.02, -0.05, 0, 0, 0],
    dur: [0, 0, 0, 0.02, 0, -0.02, 0, 0, 0.04, 0, 0, 0.45, -0.02, 0, 0, 0], yuru: [-0.008, 0, 0.02, 0.03, 0, 0.10, 0.04, 0, -0.12, 0, 0, 1.02, -0.06, 0, 0, 0], sinsi: [-0.078, 0, 0.03, 0.02, 0.02, 0.36, 0.12, -0.02, -0.40, 0.45, 0, -0.06, 0.04, 0.01, 0.01, 0], kos: [-0.012, 0, 0, 0, 0, 0.20, 0.06, 0, -0.24, 0.55, 0.05, 0.26, 0.10, 0.02, -0.01, 0],
    dikil: [0.012, -0.055, -1.12, -0.10, 0.10, 0.42, 0.30, 0.20, 0.22, -0.05, 0, 1.00, 0.10, 0, 0.045, 0], kapan: [-0.040, -0.050, -0.10, 0.10, 0.10, -0.10, 0, 0, 0.10, 0.75, 0.30, -0.15, 0.10, 0.06, -0.02, 0], baygin: [0, 0, 0.05, 0.10, 0.08, 0.18, 0.10, 0.05, 0.08, 0.25, 0.34, 0.12, -0.04, 0, 0, 0], kucak: [0, 0, 0.12, 0.22, 0.12, 0.05, 0, 0, 0.05, 0.60, 0.20, -0.45, -0.12, 0, 0, 0],
  };
  const SIS = (g, b, k) => ({ govde: g, bel: b, gogus: k });
  const TIPLER = {
    kediSarman: { ol: 0.78, kabar: 1, post: '#b9793f', koyu: '#7d4119', krem: '#efe2cb', goz: '#7f8a1c', sis: { bel: 1.05 } },
    kediTekir: { ol: 0.78, kabar: 1, post: '#8a7a66', koyu: '#2b2420', krem: '#ece6da', goz: '#7f8a1c', sis: {} },
    kediSutlac: { ol: 0.80, kabar: 1, post: '#d9cbb2', koyu: '#a5764a', krem: '#f6f0e4', goz: '#7f8a1c', sis: { govde: 1.04, bel: 1.08 } },
    tombik: { ol: 1.13, kabar: 1.22, post: '#6d4c32', koyu: '#2c1c12', krem: '#ecdcb6', sis: { govde: 1.34, bel: 1.52, gogus: 1.32, boyun1: 1.28, boyun2: 1.20, boyun3: 1.12, bas: 1.05, kolL: 1.18, kolR: 1.18, onkolL: 1.16, onkolR: 1.16, elL: 1.12, elR: 1.12, uylukL: 1.24, uylukR: 1.24, baldirL: 1.18, baldirR: 1.18, incikL: 1.12, incikR: 1.12, kuyruk1: 1.2, kuyruk2: 1.2, kuyruk3: 1.15, kuyruk4: 1.1 } },
    heybeli: { ol: 1, kabar: 1, post: '#7f6348', koyu: '#35251a', krem: '#f0e8d4', sis: {} }, fisekci: { ol: 1, kabar: 1, post: '#8f5a33', koyu: '#38210f', krem: '#f2dfb4', sis: {} }, golge: { ol: 0.98, kabar: 0.95, post: '#322d31', koyu: '#141216', krem: '#9a949c', sis: {} },
    kazmaci: { ol: 1, kabar: 0.92, post: '#66503d', koyu: '#2c211a', krem: '#d6c7a6', sis: { kolL: 1.12, kolR: 1.12, onkolL: 1.12, onkolR: 1.12, gogus: 1.06 } }, simsek: { ol: 0.95, kabar: 0.82, post: '#ad763d', koyu: '#3f2613', krem: '#f8eed6', sis: { govde: 0.94, bel: 0.88, gogus: 0.95 } },
  };
  const _c = new T.Color(), RENK = x => { _c.set(x); return [_c.r, _c.g, _c.b]; };
  let sanS = null, kopS = null, kurulu = false, geceK = 0; const KUY_S = [], UC_S = [0, 0, 0], KUY_K = [], UC_K = [0, -0.030, -0.044];
  function sansarKur() {
    const isk = iskeletYap('sansar'); if (!isk) return; const s = sanS = new Suru(isk, SAN_ENCOK, { R: 1.3, y: 0.3, kapak: -1.30 }), n = s.no; KUY_S.push(n.kuyruk1, n.kuyruk2, n.kuyruk3, n.kuyruk4, n.kuyruk5, n.kuyruk6); UC_S[1] = 0.008; UC_S[2] = -0.095;
    const o = { sik: 9.5, kulak: 0.540, alt: 0.55, toz: 0.15, bacak: 0.120, goz: [0.175, 0.165, 0.018], gozAk: [0.075, 0.062, 0.014], deri: [0.480, 0.215, 0.180] };
    s.ekle('sansar', [7.5, 24, 130], { ...o, kiran: true }); s.ekle('sansarT', [9, 20], { ...o, kat: [[3.4, 16], [6, 11], [10, 7], [18, 4]], tuy: 0.021, golge: false });
    for (const [ad, uz, tip] of [['sYazma', [14, 60], null], ['sHeybe', [60], 'heybeli'], ['sFis1', [60], 'fisekci'], ['sFis2', [60], 'fisekci'], ['sFisKay', [40], 'fisekci'], ['sKask', [60], 'kazmaci'], ['sKazma', [60], 'kazmaci'], ['sGozluk', [40], 'simsek'], ['sKemer', [60], 'tombik']]) { const hak = ad === 'sFis1' ? 0 : ad === 'sFis2' ? 1 : -1; s.ekle(ad, uz, { ...o, sec: tip ? a => a.tip === tip && !(hak >= 0 && (a.d.fisek ?? 2) <= hak) : null }); }
  }
  function sansar(tip, renk = '#ffcc33') {
    const s = sanS; if (!s) return null; let a = s.uyeler.find(q => !q.dolu); if (!a) { if (s.uyeler.length >= SAN_ENCOK) return null; a = uye(s, { poz: new Float32Array(16) }); }
    const k = TIPLER[tip] || TIPLER.heybeli; a.dolu = true; a.tip = tip; a.ol = k.ol; a.ilk = true; a.gizli = false; a.kayip = 0; a.pus = 1; a.kirikK = 0; a.d = {}; a.sis.fill(1); for (const b in k.sis) a.sis[s.no[b]] = k.sis[b]; a.havaK = a.bayK = a.kucK = a.atK = a.dikK = a.kapK = 0; a.bosT = 0; a.dikT = rs(6, 14); a.agizM ||= new T.Matrix4(); a.sirtM ||= new T.Matrix4(); a.basM ||= new T.Matrix4(); a.cepM ||= [new T.Matrix4(), new T.Matrix4()];
    a.uc = 0.030; a.kayma = 0.030; s.renk(a.no, 0, ...RENK(k.post), (a.no * 0.37) % 1); s.renk(a.no, 1, ...RENK(k.koyu), k.kabar); s.renk(a.no, 2, ...RENK('#b8606a'), 0); s.renk(a.no, 3, ...RENK(k.krem), 0); s.renk(a.no, 4, ...RENK(renk), 0); s.renk(a.no, 5, 1, 0, 0, a.no * 1.7); return a;
  }
  const ELOK = [0, 0, 0, 0, 1, 0.5];
  function sansarKare(a, dt) {
    S = sanS; U = a; const n = S.no, A = a.aci, J = S.J, D = a.d, zip = izle(a, dt), t = a.t, hizB = Math.hypot(a.vx, a.vz), v = hizB / a.ol, serbestMi = D.tasinan || D.baygin; const Y = (ad, h, k) => (a[ad] = zip ? h : yak(a[ad] || 0, h, k, dt));
    const hava = Y('havaK', (D.hava || D.ucus) && !serbestMi ? 1 : 0, 16), bay = Y('bayK', D.baygin && !D.tasinan ? 1 : 0, 6.5), kuc = Y('kucK', D.tasinan ? 1 : 0, 9), at = Y('atK', D.atilma ? 1 : 0, 16), kap = Y('kapK', D.kapan ? 1 : 0, 9), ot = Y('otK', D.otur ? 1 : 0, 5), dkk = Y('dikkatK', D.dik ? 1 : 0, 6);
    let hareket = v > 0.12 && !serbestMi && !D.kapan, hd = v < 1.65 ? 0 : v < (a.gait > 1.5 ? 2.7 : 3.2) ? 1 : 2; if (D.sinsi && hd > 1) hd = 1; a.gait = zip ? hd : yak(a.gait, hd, 7, dt);
    const gi = Math.min(1, Math.floor(a.gait)), gf = a.gait - gi, ka = (x0, x1, x2) => (gi === 0 ? kar(x0, x1, gf) : kar(x1, x2, gf)), o0 = SIRA_S[gi], o1 = SIRA_S[gi + 1], G = a.G || (a.G = { o: [0, 0, 0, 0] }); for (let l = 0; l < 4; l++) G.o[l] = kar(o0[l], o1[l], gf);
    const L = ka(0.26 + 0.22 * v, 0.36 + 0.24 * v, 0.62 + 0.20 * v), fr = hareket ? kis(v / L, 1.0, 4.6) : 0, bet = ka(0.62, 0.48, 0.28); a.faz = kesir(a.faz + fr * dt); const fz = a.faz * 2 * PI, git = a.git = yak(a.git, hareket ? 1 : 0, 9, dt), kos = kis(a.gait - 1, 0, 1) * git;
    // boş dururken ara sıra arka ayakları üstüne dikilip etrafı koklar
    a.bosT = hareket || serbestMi || hava > 0.1 || D.kapan || D.yumurta || D.sinsi || bay > 0.1 ? 0 : a.bosT + dt; if (a.bosT > a.dikT + 3.4) { a.bosT = 0; a.dikT = rs(7, 18); } const dik = a.dikK = zip ? 0 : yak(a.dikK, a.bosT > a.dikT ? 1 : 0, hareket ? 12 : 5, dt);
    const H = D.otur && !hareket ? SPOZ.otur : D.tasinan ? SPOZ.kucak : D.baygin ? SPOZ.baygin : D.kapan ? SPOZ.kapan : D.sinsi ? SPOZ.sinsi : a.bosT > a.dikT ? SPOZ.dikil : !hareket ? SPOZ.dur : hd === 0 ? SPOZ.yuru : SPOZ.kos; for (let i = 0; i < 16; i++) a.poz[i] = zip ? H[i] : yak(a.poz[i], H[i], i < 5 || i > 12 ? 7 : 9, dt); const p = a.poz;
    a.yorgun = kis((a.yorgun || 0) + (v > 3 ? dt * 0.2 : -dt * 0.12), 0, 1); const nf = Math.sin(t * kar(3.2, 13, a.yorgun)); a.nx = nf * kar(0.016, 0.034, a.yorgun); a.ny = a.nx * 0.5;
    // sırtın yaylanması
    const df = (k, m) => Math.cos(2 * PI * (a.faz - k)) * m, zp = ka(Math.cos(fz * 2 + 0.6) * 0.006, Math.cos(fz * 2 - 0.5) * 0.011, df(0.44, 0.030) + 0.016) * git, eg = ka(Math.sin(fz * 2) * 0.012, Math.sin(fz * 2) * 0.014, -df(0.30, 0.105)) * git, bk = ka(0, 0.02, df(0.02, 0.40)) * git, yv = ka(Math.sin(fz) * 0.13, Math.sin(fz) * 0.07, 0) * git, dn = kis(a.don * 0.10, -0.42, 0.42), tr = D.kapan ? Math.sin(t * 41) * 0.010 + Math.sin(t * 9) * 0.02 : 0, cp = D.cirpin ? 1 : 0, cir = kuc * (Math.sin(t * (cp ? 15 : 3.1)) * (cp ? 0.42 : 0.07)) + kap * Math.sin(t * 7.3) * 0.16;
    a.kx = ka(Math.cos(fz) * 0.008, 0, 0) * git; a.ky = p[0] + zp * (1 - hava) - at * 0.02 + kap * tr; a.kz = p[1] + kap * Math.sin(t * 5.1) * 0.02; const gv = n.govde * 3, bl = n.bel * 3, gg = n.gogus * 3, ger = hava * kis((a.vyG || 0) * 0.10, -0.28, 0.20) + at * -0.16;
    A[gv] = p[2] + eg * (1 - hava) - bk * 0.50 * (1 - hava) - ger * 0.4; A[gv + 1] = -yv - dn * 0.5 + cir * 0.6; A[gv + 2] = Math.sin(fz) * ka(0.055, 0.02, 0) * git - kis(a.don * v * 0.022, -0.26, 0.26); A[bl] = p[3] + bk * 0.85 * (1 - hava) + ger * 0.5; A[bl + 1] = yv + dn * 0.55 - cir; A[bl + 2] = -A[gv + 2] * 0.4 + cir * 0.4; A[gg] = p[4] + bk * 0.26 * (1 - hava) + ger * 0.3; A[gg + 1] = yv * 0.8 + dn * 0.5 - cir * 0.7; A[gg + 2] = -A[gv + 2] * 0.4;
    // bakış: oyuncunun baktığı yöne, yoksa ağır ağır çevreye
    a.bakT -= dt; if (a.bakT < 0) { a.bakT = rs(0.8, 3.4); a.bakH = Math.random() < 0.35 ? 0 : rs(-0.9, 0.9); a.bakV = rs(-0.15, 0.2); } const bh = D.bakis !== undefined && D.bakis !== null ? kis(D.bakis, -1.15, 1.15) : hareket ? 0 : a.bakH, bv = D.bakisX !== undefined && D.bakisX !== null ? kis(D.bakisX, -0.5, 0.7) : hareket ? 0 : a.bakV || 0; a.bakY = yak(a.bakY, serbestMi ? cir * 1.4 : bh + dn * 0.8, 7, dt); a.bakX = yak(a.bakX, serbestMi ? 0 : bv, 7, dt); const by = a.bakY, bx = a.bakX, denge = -(eg + bk * 0.75) * 0.85 * (1 - hava) - a.eg * 0.6 * (1 - kuc) * (1 - bay), kk = !hareket && !serbestMi ? Math.sin(t * 27) * 0.006 * (Math.sin(t * 0.9) > 0.2 ? 1 : 0) : 0, yum0 = D.yumurta ? -0.13 : 0;
    A[n.boyun1 * 3] = p[5] + denge * 0.35 + bx * 0.25 + yum0; A[n.boyun2 * 3] = p[6] + denge * 0.25 + bx * 0.25 + yum0; A[n.boyun3 * 3] = p[7] + denge * 0.20 + bx * 0.2; A[n.bas * 3] = p[8] + denge * 0.20 + bx * 0.3 + kk - ger * 0.5; A[n.boyun1 * 3 + 1] = by * 0.28; A[n.boyun2 * 3 + 1] = by * 0.24; A[n.boyun3 * 3 + 1] = by * 0.18; A[n.bas * 3 + 1] = by * 0.30; A[n.bas * 3 + 2] = -by * 0.14 + bay * 0.25; A[n.boyun1 * 3 + 2] = bay * 0.16;
    a.ceneK = yak(a.ceneK || 0, D.miyav ? 0.27 * D.miyav : p[10] + a.yorgun * (0.10 + 0.05 * nf) + cp * 0.25 * (0.5 + 0.5 * Math.sin(t * 9)), 12, dt); A[n.cene * 3] = a.ceneK;
    { const iv = -zp * 14 - eg * 2 - a.kulS; a.kulV += (iv * 210 - a.kulV * 14) * dt; a.kulV = kis(a.kulV, -40, 40); a.kulS = kis(a.kulS + a.kulV * dt, -0.5, 0.6); const seg = Math.sin(t * 1.7 + a.no) > 0.93 ? Math.sin(t * 38) * 0.14 : 0, q = p[9]; A[n.kulakL * 3 + 2] = a.kulS * 0.5 - q * 0.55 + seg; A[n.kulakR * 3 + 2] = -a.kulS * 0.5 + q * 0.55; A[n.kulakL * 3] = A[n.kulakR * 3] = -q * 0.65; A[n.kulakL * 3 + 1] = -q * 0.4; A[n.kulakR * 3 + 1] = q * 0.4; }
    // gövdenin dünya eğimi: merdivende yokuşa uyar, havada uçuş yönüne döner, bayılınca yana devrilir
    let yok = 0; if (!serbestMi && hava < 0.5 && a.uz < 34) { const s = Math.sin(a.yon) * 0.24 * a.ol, c = Math.cos(a.yon) * 0.24 * a.ol, h1 = zemin(a.x + s, a.z + c, a.y + 0.35), h2 = zemin(a.x - s, a.z - c, a.y + 0.35); if (Math.abs(h1 - h2) < 0.62) yok = -Math.atan2(h1 - h2, 0.48 * a.ol); a.kuyZ = Math.min(a.y, h2); } else a.kuyZ = D.tasinan ? a.y - 3 : a.y;
    if (D.baygin && !a.bayOnce) { a.takla = D.tasinan || zip ? 1 : 0; a.takYon = Math.random() < 0.5 ? -1 : 1; } a.bayOnce = !!D.baygin; a.takla = yak(a.takla ?? 1, 1, 3.6, dt);
    if (D.tasinan) { a.eg = a.heg || 0; a.yt = a.hyt || 0; } else { a.eg = zip ? yok : yak(a.eg, hava > 0.4 ? kis(-Math.atan2(a.vyG || 0, Math.max(1.5, hizB)) * 0.75, -0.8, 0.8) : yok, 11, dt); a.yt = bay * (1.42 * (a.takYon || 1)) + bay * (1 - a.takla) * 2 * PI * (a.takYon || 1); }
    if (bay > 0.01) { const s = Math.sin(a.yt), c = Math.cos(a.yt), yk = 0.265, r = 0.108 * (a.sis[n.bel] * 0.8 + 0.2); a.ky += 0; a.y += (r + 0.02 - yk * c - (1 - Math.abs(s)) * (r - yk)) * bay * a.ol + (1 - a.takla) * Math.sin(PI * a.takla) * 0.35; const w = yk * s * bay * a.ol; a.x += Math.cos(a.yon) * w; a.z -= Math.sin(a.yon) * w; }
    temel(a);
    a.kirT -= dt; if (a.kirT < 0) a.kirT = rs(1.4, 5); const kir = Math.max(a.kirT < 0.16 ? 1 - Math.abs(a.kirT / 0.08 - 1) : 0, bay * 0.92, kap * 0.25);
    kemikler(0, 10); const e = S.gozE; eksenDon(n.kapakL, e[0], e[1], e[2], kir * S.kapakA); eksenDon(n.kapakR, e[0], -e[1], -e[2], kir * S.kapakA);
    { const b = n.dil, k = b * 9, dl = a.dl = yak(a.dl || 0, bay > 0.5 ? 1 : a.yorgun * 0.5, 5, dt), o = -0.014 + 0.036 * dl; eklem(b); donme(b, 0.05 + 0.25 * dl, 0, 0, S.ata[b]); PW[b * 3] += MW[k + 2] * o; PW[b * 3 + 1] += MW[k + 5] * o; PW[b * 3 + 2] += MW[k + 8] * o; }
    // kuyruk: duruşa göre hedef, gerisi fizik
    const sl = Math.sin(t * 1.3 + a.no) * 0.10 * (1 - git) + Math.sin(fz - 0.8) * ka(0.16, 0.10, 0) * git; for (let i = 0; i < 6; i++) { const k = KUY_S[i] * 3; A[k] = i ? p[12] + (i > 3 ? -0.05 : 0) + Math.sin(fz - i * 0.7) * ka(0, 0.02, 0.09) * git : p[11] - bk * 0.55 - eg * 0.5; A[k + 1] = sl * (i ? 0.8 : 0.5) + cir * 0.4 + ot * (i ? 0.40 : 0.55) + dkk * (i > 2 ? Math.sin(t * 7.5) * 0.22 : 0); A[k + 2] = 0; } kemikler(n.kuyruk1, n.kuyruk4 + 1); kemikler(n.kuyruk5, n.kuyruk6 + 1); if (a.uz < 30) kuyrukFizik(a, dt, KUY_S, kar(20, 7, bay), UC_S); else a.kuyIlk = true;
    // ayaklar
    G.bet = bet; G.P = fr ? 1 / fr : 1; G.hiz = hareket; G.zip = zip; G.v = v; G.yk = ka(0.035, 0.050, 0.075); G.tp = ka(0.8, 1, 1); G.enCok = ka(0.16, 0.20, 0.30) * a.ol; G.adim = a.adim;
    const hv = Math.max(hava, bay, kuc), yuks = kis((a.vyG || 0) * 0.22, -1, 1), sF = hv > 0.02 || dik > 0.02 || kap > 0.02 || ot > 0.02 ? l => {
      const yan = l & 1 ? -1 : 1, jt = (12 + l * 5 + 4) * 3, z0 = J[jt + 2]; let x = J[jt], y = 0, z = z0, tp0 = 0.5, w = hv, q = 0.6;
      if (kuc > 0.5) { const w0 = cp ? 19 : 4, m = cp ? 1 : 0.25; x *= 0.85; y = 0.085 + 0.055 * m * Math.sin(t * w0 + l * 1.7); z = z0 + (l < 2 ? 0.05 : -0.03) + 0.085 * m * Math.sin(t * w0 + l * 2.3); w = 1; }
      else if (bay > 0.02 && bay >= hava) { x *= l & 1 ? 0.75 : 1; y = 0.052 + (l & 1 ? 0.03 : 0); z = z0 + (l < 2 ? 0.05 : -0.05) + yan * 0.025; w = bay; }
      else if (hava > 0.02 || at > 0.5) { x *= 0.86; if (l < 2) { y = kar(0.060, 0.125, kis(0.5 + yuks * 0.5, 0, 1)); z = z0 + 0.10 + 0.05 * yuks; } else { y = kar(0.105, 0.050, kis(0.5 + yuks * 0.5, 0, 1)); z = z0 - 0.10 * yuks; tp0 = 0.9; } w = hava; }
      if (l < 2 && dik > 0.02 && hv < 0.5) { x = yan * 0.050; y = 0.375 + Math.sin(t * 2.1 + l) * 0.006; z = 0.030; tp0 = 1.15; w = Math.max(w, dik); }
      if (ot > 0.02 && hv < 0.5) { y = 0; q = 0; tp0 = 0; if (l < 2) { x *= 0.80; z = z0 - 0.085; } else { x = yan * 0.108; z = z0 + 0.120; } w = Math.max(w, ot); }
      if (l === 0 && kap > 0.02) { x = 0.07; y = 0.01; z = 0.235; tp0 = 0; w = kap; q = 0; }
      ELOK[0] = x; ELOK[1] = y; ELOK[2] = z; ELOK[3] = tp0; ELOK[4] = w; ELOK[5] = q; return w > 0.02 ? ELOK : null; } : null;
    ayaklar(a, dt, G, p[13], p[14], sF, null, 0);
    // oyunun kullandığı yerler: ağız (yumurta), sırt, baş, heybe gözleri
    kemikM(a, n.bas, 0, AGIZ[1], AGIZ[2], a.agizM); kemikM(a, n.bel, 0, 0.36, -0.10, a.sirtM); kemikM(a, n.bas, 0, 0.50, 0.40, a.basM); if (a.tip === 'heybeli') { kemikM(a, n.bel, 0.150, 0.300, -0.080, a.cepM[0]); kemikM(a, n.bel, -0.150, 0.300, -0.080, a.cepM[1]); }
    const V5 = a.uz < 5.5 * uzOl ? 1 : a.uz < 20 * uzOl ? 0.8 : 0; S.renk(a.no, 5, V5, geceK * (a.tip === 'golge' ? 0.5 : 0.22), kis(0.12 + hizB * 0.16 + hava * 0.5, 0, 1.2)); S.renk(a.no, 4, null, 0, 0, a.kayip); S.renk(a.no, 2, null, 0, 0, a.islak || 0);
    a.ilk = false; yaz(a, n.gogus);
  }
  const AGIZ = [0, 0.330, 0.560];

  // ================= KARABAŞ: çiftçinin Kangal'ı =================
  // d.h: 0 dur, 1 yürü, 2 koş, 3 koklayarak dolan, 4 havla, 5 otur, 6 uyu
  const SIRA_K = [[0.25, 0.75, 0, 0.5], [0.5, 1, 0, 0.5], [0.56, 0.68, 0, 0.12]], OTUR = [-0.88, 0.34, -1.35, 0, 0], OTUR0 = [0, 0, 0, 0, 0];
  // ky, kz, gövde, bel, göğüs, boyun1, boyun2, boyun3, baş, kuyruk1-4, kulak, çene, arka ayak kayması
  const KPOZ = {
    dur: [0, 0, 0, 0, 0, 0.02, 0, 0, 0, 0.30, 0.25, 0.25, 0.30, 0, 0, 0], yuru: [-0.008, 0, 0.01, 0, 0, 0.18, 0.10, 0, -0.18, 0.50, 0.25, 0.20, 0.20, 0, 0, 0], tiris: [-0.015, 0, 0.02, 0, 0, 0.24, 0.10, 0, -0.24, 0.95, 0.20, 0.20, 0.30, 0.1, 0.06, 0], kos: [-0.035, 0, 0.02, 0, 0, 0.46, 0.12, 0, -0.46, 1.25, 0.10, 0.05, 0.10, 0.3, 0.12, 0],
    kokla: [-0.035, 0, 0.09, 0.02, 0.05, 0.95, 0.50, 0.28, -0.80, 1.10, 0.30, 0.35, 0.35, 0, 0, 0], havla: [0, 0.01, -0.03, 0, 0, -0.10, -0.05, 0, -0.02, 1.35, 0.45, 0.50, 0.50, -0.15, 0, 0], otur: [-0.315, 0.19, -0.86, 0.04, 0.10, 0.36, 0.22, 0.05, 0.14, 1.70, 0.65, 0.05, 0.10, 0, 0, 0.29],
    uyu: [-0.395, 0.02, 0.06, 0.00, 0.00, 0.62, 0.36, 0.12, -0.70, 0.75, -0.10, -0.10, -0.10, 0.12, 0, 0.20],
  };
  function kopekKur() {
    const isk = iskeletYap('kopek'); if (!isk) return; const s = kopS = new Suru(isk, 2, { R: 1.4, y: 0.4 }), n = s.no; KUY_K.push(n.kuyruk1, n.kuyruk2, n.kuyruk3, n.kuyruk4);
    const o = { sik: 4.6, dem: 0.30, alt: 0.25, toz: 0.45, bacak: 0.42, goz: [0.070, 0.030, 0.012], gozAk: [0.12, 0.08, 0.07], deri: [0.018, 0.016, 0.016] }; s.ekle('kopek', [9, 26, 130], o); s.ekle('kopekT', [18], { ...o, kat: [[6, 12], [11, 7], [18, 4]], tuy: 0.024, golge: false }); s.ekle('kTasma', [60], o);
  }
  function kopek() {
    const s = kopS; if (!s) return null; let a = s.uyeler.find(q => !q.dolu); if (!a) { if (s.uyeler.length >= 2) return null; a = uye(s, { poz: new Float32Array(16), sallan: 0, sallanT: 2 }); }
    a.uc = 0.050; a.kayma = 0.035; a.dolu = true; a.ilk = true; a.gizli = false; a.kayip = 0; a.d = {}; a.basM ||= new T.Matrix4(); s.renk(a.no, 0, ...RENK('#bd9566'), 0.31); s.renk(a.no, 1, ...RENK('#1a1411'), 1); s.renk(a.no, 2, ...RENK('#b8646a'), 0); s.renk(a.no, 3, ...RENK('#e2d0ae'), 0); s.renk(a.no, 4, ...RENK('#8a2a20'), 0); s.renk(a.no, 5, 1, 0, 0, 0); return a;
  }
  function kopekKare(a, dt) {
    S = kopS; U = a; const n = S.no, A = a.aci, J = S.J, h = a.d.h | 0, zip = izle(a, dt), t = a.t, v = Math.hypot(a.vx, a.vz), otur = h === 5 && v < 0.2, uyu = a.uyuK = zip ? (h === 6 ? 1 : 0) : yak(a.uyuK || 0, h === 6 ? 1 : 0, 2.2, dt);
    let hd = v < 1.45 ? 0 : v < (a.gait > 1.5 ? 2.9 : 3.5) ? 1 : 2; if (h === 3 && hd > 1) hd = 1; a.gait = yak(a.gait, hd, 6, dt); const gi = Math.min(1, Math.floor(a.gait)), gf = a.gait - gi, o0 = SIRA_K[gi], o1 = SIRA_K[gi + 1], ka = (x0, x1, x2) => (gi === 0 ? kar(x0, x1, gf) : kar(x1, x2, gf)), hareket = v > 0.14 && h !== 6, G = a.G || (a.G = { o: [0, 0, 0, 0] }); for (let l = 0; l < 4; l++) G.o[l] = kar(o0[l], o1[l], gf);
    const L = ka(0.48 + 0.40 * v, 0.70 + 0.44 * v, 0.95 + 0.25 * v), fr = hareket ? kis(v / L, 0.9, 3.4) : 0; a.faz = kesir(a.faz + fr * dt); const fz = a.faz * 2 * PI, git = a.git = yak(a.git, hareket ? 1 : 0, 8, dt);
    const H = h === 6 ? KPOZ.uyu : otur ? KPOZ.otur : h === 3 ? KPOZ.kokla : h === 4 ? KPOZ.havla : !hareket ? KPOZ.dur : hd === 0 ? KPOZ.yuru : hd === 1 ? KPOZ.tiris : KPOZ.kos; for (let i = 0; i < 16; i++) a.poz[i] = zip ? H[i] : yak(a.poz[i], H[i], h === 6 ? 2.4 : i < 5 || i === 15 ? 5.5 : 7, dt); const p = a.poz, ot = kis(-p[2] / 0.86, 0, 1);
    a.yorgun = kis((a.yorgun || 0) + (v > 2.4 ? dt * 0.25 : -dt * 0.06), 0, 1); const sol = uyu > 0.5 ? 0 : Math.max(a.yorgun, 0.25 + 0.2 * Math.sin(t * 0.21 + a.no)), nf = Math.sin(t * kar(uyu > 0.5 ? 1.35 : 2.2, 21, yum(0.35, 0.6, sol))), sak = h === 3 || h === 4 || h === 6 ? 0 : yum(0.35, 0.55, sol); a.nx = nf * kar(0.012, 0.030, uyu); a.ny = nf * kar(0.006, 0.022, uyu);
    const zp = ka(Math.cos(fz * 2 + 0.6) * 0.007, Math.cos(fz * 2 - 0.5) * 0.015, Math.sin(fz + 0.9) * 0.040) * git, eg = ka(Math.sin(fz * 2) * 0.010, Math.sin(fz * 2) * 0.012, Math.sin(fz + 2.4) * 0.105) * git, bk = ka(0, 0, Math.sin(fz + 0.4) * 0.20) * git, yv = ka(Math.sin(fz) * 0.055, Math.sin(fz) * 0.020, 0) * git, dn = kis(a.don * 0.10, -0.32, 0.32);
    a.kx = ka(Math.cos(fz) * 0.010, 0, 0) * git; a.ky = p[0] + zp; a.kz = p[1]; const gv = n.govde * 3, bl = n.bel * 3, gg = n.gogus * 3; A[gv] = p[2] + eg - bk * 0.45; A[gv + 1] = -yv - dn * 0.5; A[gv + 2] = Math.sin(fz) * ka(0.045, 0.015, 0) * git - kis(a.don * v * 0.018, -0.16, 0.16) + uyu * 0.16; A[bl] = p[3] + bk * 0.65; A[bl + 1] = yv + dn * 0.55 + uyu * 0.22; A[bl + 2] = -A[gv + 2] * 0.4; A[gg] = p[4] + bk * 0.25; A[gg + 1] = yv * 0.7 + dn * 0.5 + uyu * 0.20; A[gg + 2] = -A[gv + 2] * 0.4;
    if (h === 4) { a.hv = (a.hv || 0) + dt; const u = a.hv % 1.25; a.hvG = Math.max(Math.exp(-Math.pow((u - 0.10) / 0.055, 2)), Math.exp(-Math.pow((u - 0.38) / 0.055, 2)), u > 0.6 ? 0.9 * Math.exp(-Math.pow((u - 0.84) / 0.06, 2)) : 0); } else { a.hv = 0; a.hvG = yak(a.hvG || 0, 0, 12, dt); } const hv = a.hvG; a.kz += hv * 0.022; A[gg] -= hv * 0.05; a.ky += hv * 0.008;
    a.bakT -= dt; if (a.bakT < 0) { a.bakT = rs(1.2, 5); a.bakH = Math.random() < 0.4 ? 0 : rs(-0.7, 0.7); } a.bakY = yak(a.bakY, h === 6 ? 0.42 : (hareket || h === 4 ? 0 : a.bakH) + dn * 0.8 + (h === 3 ? Math.sin(t * 3.1) * 0.35 + Math.sin(t * 5.3) * 0.12 : 0), 5, dt); const by = a.bakY, tit = h === 3 ? Math.sin(t * 34) * 0.012 : 0, bas = Math.cos(fz * 2 + 0.2) * ka(0.05, 0.02, 0) * git + Math.sin(fz + 0.2) * ka(0, 0, 0.12) * git;
    A[n.boyun1 * 3] = p[5] + bas - eg * 0.6 - hv * 0.10; A[n.boyun2 * 3] = p[6] - hv * 0.08; A[n.boyun3 * 3] = p[7]; A[n.bas * 3] = p[8] - bas - eg * 0.3 - bk * 0.4 + tit - hv * 0.12; A[n.boyun1 * 3 + 1] = by * 0.35; A[n.boyun2 * 3 + 1] = by * 0.25; A[n.boyun3 * 3 + 1] = by * 0.15; A[n.bas * 3 + 1] = by * 0.30; A[n.bas * 3 + 2] = -by * 0.12 + (otur ? Math.sin(t * 0.31 + a.no) * 0.06 : 0) + uyu * 0.10;
    A[n.cene * 3] = p[14] + sak * (0.15 + 0.025 * nf) + hv * 0.42; { const ku = p[13], iv = (-zp * 9 - eg * 2 + hv * 0.7) - a.kulS; a.kulV += (iv * 190 - a.kulV * 13) * dt; a.kulV = kis(a.kulV, -40, 40); a.kulS += a.kulV * dt; const kk = kis(a.kulS, -0.4, 0.6), sg = uyu > 0.5 && Math.sin(t * 0.7) > 0.96 ? Math.sin(t * 30) * 0.2 : 0; A[n.kulakL * 3 + 2] = kk + ku * 0.4 + sg; A[n.kulakR * 3 + 2] = -kk - ku * 0.4; A[n.kulakL * 3] = -ku * 0.5; A[n.kulakR * 3] = -ku * 0.5; }
    a.sallanT -= dt; if (a.sallanT < 0) { a.sallanT = rs(1.5, 6); a.sallan = Math.random() < 0.65 ? rs(0.25, 0.55) : 0.05; } const sg = h === 6 ? 0.01 : h === 3 ? 0.5 : h === 4 ? 0.12 : hareket ? 0.14 : a.sallan; a.sg = yak(a.sg || 0, sg, 4, dt); const sw = t * (h === 3 ? 17 : 12.5); for (let i = 0; i < 4; i++) { const k = KUY_K[i] * 3; A[k] = p[9 + i] + (i ? 0 : -bk * 0.5); A[k + 1] = uyu * 0.55; A[k + 2] = Math.sin(sw - i * 0.55) * a.sg * (0.55 + i * 0.12); }
    let yok = 0; if (a.uz < 34 && h !== 6) { const s = Math.sin(a.yon) * 0.34, c = Math.cos(a.yon) * 0.34, h1 = zemin(a.x + s, a.z + c, a.y + 0.4), h2 = zemin(a.x - s, a.z - c, a.y + 0.4); if (Math.abs(h1 - h2) < 0.8) yok = -Math.atan2(h1 - h2, 0.68); a.kuyZ = Math.min(a.y, h2); } else a.kuyZ = a.y; a.eg = zip ? yok : yak(a.eg, yok, 9, dt); a.yt = 0; temel(a);
    a.kirT -= dt; if (a.kirT < 0) a.kirT = rs(1.5, 6); const kir = Math.max(a.kirT < 0.2 ? 1 - Math.abs(a.kirT / 0.1 - 1) : h === 5 ? 0.12 : 0, uyu);
    kemikler(0, 10); const e = S.gozE; eksenDon(n.kapakL, e[0], e[1], e[2], kir * S.kapakA); eksenDon(n.kapakR, e[0], -e[1], -e[2], kir * S.kapakA); kemikler(n.kuyruk1, n.kuyruk4 + 1); if (a.uz < 26) kuyrukFizik(a, dt, KUY_K, 26, UC_K); else a.kuyIlk = true;
    if (n.dil) { a.dl = yak(a.dl || 0, sak * (1 - hv), 5, dt); const b = n.dil, k = b * 9, o = -0.105 * (1 - a.dl); eklem(b); donme(b, 0.10 * (1 - a.dl) + Math.sin(t * 21) * 0.03 * sak, Math.sin(t * 2.3) * 0.05 * a.dl, 0, S.ata[b]); PW[b * 3] += MW[k + 2] * o; PW[b * 3 + 1] += MW[k + 5] * o; PW[b * 3 + 2] += MW[k + 8] * o; }
    G.bet = ka(0.64, 0.46, 0.31); G.P = fr ? 1 / fr : 1; G.hiz = hareket; G.zip = zip; G.v = v; G.yk = ka(0.055, 0.085, 0.13); G.tp = ka(0.8, 1, 1); G.enCok = 0.40; G.adim = a.adim; const w = ot * ot * (3 - 2 * ot);
    ayaklar(a, dt, G, -0.02 * ot + uyu * 0.16, p[15], uyu > 0.02 ? l => { const yan = l & 1 ? -1 : 1, ar = l > 1; ELOK[0] = (ar ? 0.115 : 0.080) * yan + (ar ? 0.05 : 0); ELOK[1] = 0.012; ELOK[2] = ar ? -0.10 + (l & 1 ? 0.03 : 0) : 0.44 + (l & 1 ? 0.05 : 0); ELOK[3] = 0; ELOK[4] = uyu; ELOK[5] = 0.1; return ELOK; } : null, w > 0.001 ? l => (l > 1 ? OTUR : null) : null, w);
    kemikM(a, n.bas, 0, 1.02, 0.50, a.basM); S.renk(a.no, 5, a.uz < 6 * uzOl ? 1 : a.uz < 18 * uzOl ? 0.8 : 0, geceK * 0.25 * (1 - uyu), 0.1); a.ilk = false; yaz(a, n.gogus);
  }

  // ================= Dış arayüz =================
  let ms = 0; const UZOL = { dusuk: 0.55, orta: 0.8, yuksek: 1, ultra: 1.35 };
  function kur(scene) { sahne = scene; if (kurulu || typeof HayvanVeri === 'undefined') return; uzOl = UZOL[Gorsel.kalite] || 1; Gorsel.degisince(() => { uzOl = UZOL[Gorsel.kalite] || 1; }); sansarKur(); kopekKur(); kurulu = true; }
  const _sil = [];
  function guncelle(dt, kamera) {
    if (!kurulu) return; const t0 = performance.now(); dt = kis(dt, 1e-3, 0.1); kamera.getWorldPosition(_kp); _pm.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
    for (const s of [sanS, kopS]) { if (!s) continue; for (const a of s.uyeler) { a.gor = a.kgor = false; if (!a.dolu || a.gizli) { a.ilk = true; continue; } a.uz = Math.hypot(a.hx - _kp.x, a.hy - _kp.y, a.hz - _kp.z); _ks.center.set(a.hx, a.hy + 0.35, a.hz); _ks.radius = 2.2; if (a.uz > 130 * uzOl || !_fr.intersectsSphere(_ks)) { a.birik = Math.min(0.1, (a.birik || 0) + dt); if (a.uz > 40) { a.ilk = true; continue; } } (s === sanS ? sansarKare : kopekKare)(a, dt); a.gor = a.kayip < 0.985; a.kgor = a.kayip > 0.01 && a.pus > 0.01; if (a.kayip > 0.01 && a.kayip < 0.99 && typeof Efekt !== 'undefined' && Efekt.golge) Efekt.golge(a, dt); } s.dagit(); }
    ms += (performance.now() - t0 - ms) * 0.05;
  }
  function birak(a) { if (a) { a.dolu = false; a.gor = false; a.ilk = true; } }
  // görünür olduğu sürece: oyuncunun rengini değiştir
  const renkVer = (a, renk) => { if (a) a.s.renk(a.no, 4, ...RENK(renk)); };
  return { kur, guncelle, sansar, kopek, birak, renkVer, TIPLER, SPOZ, KPOZ, OTUR, KAT, set zeminY(f) { zeminY = f; }, get zeminY() { return zeminY; }, set gece(v) { geceK = v; }, get gece() { return geceK; }, get olcum() { return { ms: +ms.toFixed(3), sansar: sanS?.uyeler.filter(a => a.dolu).length }; }, get ic() { return { sis, sanS, kopS, modelAl, bacak, MW, PW, BM, malzeme }; } };
})();
