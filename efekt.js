// =============================================================
// SaklanKaç - EFEKTLER
// Domatesin ezilip duvardan süzülmesi, un bulutu, cadı dumanı ve büyü pırıltısı, uyku sporları, örümcek ağı, kırılan camın tozu,
// ocak ateşi, baca dumanı, güneş huzmesinde toz, yağmur, şimşek, ateş böceği, arı, kelebek, yarasa.
// Bütün tanecikler tek çizimde; hepsi güneşi, gölgeyi, evin içindeki hazır ışığı ve sisi gerçekten alır.
// =============================================================

const Efekt = (() => {
  const T = THREE, PI = Math.PI, Hr = Harita, rs = (a = 1, b = 0) => b + Math.random() * (a - b), rn = a => (Math.random() - 0.5) * 2 * a, kis = (v, a, b) => v < a ? a : v > b ? b : v;
  let ek = null, ana = null, hazir = false, gece = 0, sabah = 0, yagmur = 0, saat = 0, isindi = false; const kamP = new T.Vector3();
  const O = () => Gorsel.ORTAK, PC = () => Gorsel.A.parcacik ?? 1, OY = () => typeof Oynak === 'undefined' ? null : Oynak;
  function ses(ad, x, y, z, guc = 1) { if (typeof Ses !== 'undefined' && Ses.yer) Ses.yer(ad, x, y, z, guc); }
  const yer = (x, y, z) => Fizik.yerY(x, z, y), acikMi = (x, y, z) => y > -0.3 && !(Fizik.evde(x, z) && y < 13.3);

  // ================= 0) Rüzgâr: otlar, yapraklar, duman, çamaşırlar aynı rüzgârı kullanır =================
  const ruzgar = { x: 0.8, z: 0.6, guc: 1 };
  function ruzgarGuncelle(dt) {
    saat += dt; const a = 0.64 + 0.5 * Math.sin(saat * 0.021) + 0.22 * Math.sin(saat * 0.083 + 1.3), es = Math.max(0, Math.sin(saat * 0.19 + Math.sin(saat * 0.047) * 2.2));
    ruzgar.x = Math.cos(a); ruzgar.z = Math.sin(a); ruzgar.guc = (0.50 + 0.20 * Math.sin(saat * 0.31 + 0.7) + es * es * es * 0.85) * (1 + 0.8 * yagmur); const r = O().zRuzgar.value; r.x = ruzgar.x; r.y = ruzgar.z; r.z = ruzgar.guc; r.w = (r.w + dt * ruzgar.guc) % 6283.185;
  }

  // ================= 1) Ortak gölgelendirici parçaları =================
  const ISIK2 = { value: [new T.Vector4(0, -99, 0, 1), new T.Vector4(0, -99, 0, 1)] }, ISIKR = { value: [new T.Vector3(), new T.Vector3()] };
  const U = { zGunesD: { value: new T.Vector3(0, 1, 0) }, zGunesR: { value: new T.Color() }, zCevreR: { value: new T.Color(0.4, 0.4, 0.4) }, tGolge: { value: null }, zGolgeM: { value: new T.Matrix4() }, zGolgeVar: { value: 0 }, zAlevG: { value: 1 }, zIsikP: ISIK2, zIsikR: ISIKR, zSisE: { value: 0.004 }, zSisR: { value: new T.Color() }, zSisGR: { value: new T.Color() } };
  const ISIKKOD = /* glsl */`
uniform vec3 zGunesD, zGunesR, zCevreR, zSisR, zSisGR, zLamba; uniform sampler2D tGolge, zIsikH; uniform mat4 zGolgeM; uniform float zGolgeVar, zZaman, zSisE, zLambaDis; uniform vec4 zIsikP[ 2 ]; uniform vec3 zIsikR[ 2 ];
uniform highp sampler3D zHacA; uniform highp sampler3D zHacC; uniform highp sampler3D zHacL; uniform vec3 zHac0, zHac1, zHac2; uniform vec2 zHacK; uniform float zHacVar;
#include <packing>
float gunesTek( vec3 w ) { vec3 s = ( zGolgeM * vec4( w, 1.0 ) ).xyz; if ( s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0 ) return 1.0; return step( s.z - 0.003, unpackRGBAToDepth( texture2D( tGolge, s.xy ) ) ); }
float gunesVar( vec3 w, float b ) { if ( zGolgeVar < 0.5 ) return 1.0; return ( gunesTek( w ) + gunesTek( w + vec3( b, b * 0.6, 0.0 ) ) + gunesTek( w + vec3( - b * 0.5, b, b ) ) ) * 0.3333; }
// evin içinde mi (0-1)? İçerideyse o noktanın hazır hesaplanmış ışığı, dışarıdaysa gökyüzü + fenerler
float icerde( vec3 w ) { return w.y < -0.3 ? zHacVar : zHacVar * smoothstep( 24.35, 24.0, abs( w.x ) ) * smoothstep( 18.35, 18.0, abs( w.z ) ) * smoothstep( 13.35, 13.05, w.y ); }
vec3 cevreIsik( vec3 w ) {
	vec4 h = texture2D( zIsikH, w.xz / 192.0 + 0.5 ); h *= h; float u = smoothstep( 3.06, 3.16, w.y ), ic = icerde( w ), l = h.b * exp( - max( 0.0, w.y - 2.6 ) * 0.75 ) * mix( 1.0, zLambaDis, smoothstep( 0.30, 0.80, h.r ) * ( 1.0 - u ) );
	vec3 t = zCevreR * mix( h.r, 1.0, u ) + zLamba * l * 0.30;
	if ( ic > 0.0 ) { vec3 k = ( w.xzy - zHac0 ) * zHac1 + zHac2; vec4 a = texture( zHacA, k ), m = texture( zHacL, k ); vec3 c = texture( zHacC, k ).rgb * 3.0; t = mix( t, ( c * a.a * a.a * zHacK.x + zLamba * m.a * m.a * zHacK.y ) * 0.32, ic ); }
	for ( int i = 0; i < 2; i ++ ) { vec3 d = zIsikP[ i ].xyz - w; float m = max( zIsikP[ i ].w, 0.1 ), k = clamp( 1.0 - dot( d, d ) / ( m * m ), 0.0, 1.0 ); t += zIsikR[ i ] * 0.22 * k * k / ( dot( d, d ) + 0.6 ); }
	return t;
}
vec4 sisle( vec3 w ) { vec3 d = w - cameraPosition; float L = length( d ), od = L * zSisE; return vec4( mix( zSisR, zSisGR, pow( max( dot( d / max( L, 0.01 ), zGunesD ), 0.0 ), 6.0 ) ), exp( - od * 0.55 - od * od * 0.75 ) ); }
// yağmuru kesen çatılar: o noktanın üstünde dam, sundurma, cumba, ahır var mı (çatının yüksekliği)
float ortu( vec2 p ) { float y = - 1.0; if ( abs( p.x ) < 24.8 && abs( p.y ) < 18.8 ) y = 13.45; else if ( abs( p.x ) < 4.1 && p.y > 18.0 && p.y < 21.0 ) y = 6.9; else if ( abs( p.x ) < 2.8 && p.y > 36.6 && p.y < 42.0 ) y = 2.8 + 0.42 * ( 2.5 - abs( p.x ) ); else if ( p.x > 25.6 && p.x < 34.4 && p.y > 28.3 && p.y < 35.7 ) y = 3.5; else if ( p.x > - 38.0 && p.x < - 28.0 && p.y > 0.6 && p.y < 11.4 ) y = 3.7; return y; }`;
  const YUMUSAK = /* glsl */`
uniform sampler2D tDerin; uniform mat4 zTersProj; uniform vec2 zEkran; uniform float zYumusak;
float yumusat( float derin, float kalin ) { if ( zYumusak < 0.5 ) return 1.0; vec2 u = gl_FragCoord.xy / zEkran; vec4 p = zTersProj * vec4( u * 2.0 - 1.0, texture2D( tDerin, u ).r * 2.0 - 1.0, 1.0 ); return clamp( ( - p.z / p.w - derin ) / kalin, 0.0, 1.0 ); }
vec3 alevRenk( float t ) { return vec3( 1.0, 0.30 + 0.42 * t, 0.035 + 0.42 * t * t * t ) * ( 0.35 + 7.5 * t * t ); }`;
  const SON = '\n\t#include <tonemapping_fragment>\n\t#include <colorspace_fragment>\n';
  const derinU = () => ({ tDerin: Gorsel.KARE.derin, zTersProj: Gorsel.KARE.tersProj, zEkran: Gorsel.KARE.ekran, zYumusak: Gorsel.KARE.yumusak });
  const ortakU = () => { const o = O(), r = {}; for (const k of ['zGurultu', 'zZaman', 'zRuzgar', 'zIsikH', 'zLamba', 'zLambaDis', 'zHacA', 'zHacC', 'zHacL', 'zHac0', 'zHac1', 'zHac2', 'zHacK', 'zHacVar']) r[k] = o[k]; return r; };
  const KARISIM = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide };

  // ================= 2) Uçuşan tanecikler =================
  const EN = 3000; let say = 0;
  const X = new Float32Array(EN * 3), V = new Float32Array(EN * 3), C = new Float32Array(EN * 4), B = new Float32Array(EN * 4), Y = new Float32Array(EN * 4), F = new Float32Array(EN * 4), G = new Float32Array(EN), A = new Uint8Array(EN);
  // B: boy ilk, son · dönüş, dönüş hızı   Y: yaş, ömür, tür, tohum   F: hava direnci, yerçekimi, uzama (toz ve dumanda: belirme süresi), rüzgâr   G: altındaki yer   A: bayraklar
  const TOZ = 0, DUMAN = 1, ALEV = 2, KIVILCIM = 3, DAMLA = 4, PARILTI = 5, YAPRAK = 6, KIYMIK = 7, NAMLU = 8, IZ = 9, PERVANE = 10, YILDIZ = 11, PIRIL = 12, ISLAK = 1, KELEBEK = 2, SONSUZ = 4;
  let dP, dR, dT, dV, geo, ag;
  function tanecikKur() {
    geo = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(1, 1); geo.index = q.index; geo.setAttribute('position', q.attributes.position);
    const yeni = () => { const a = new T.InstancedBufferAttribute(new Float32Array(EN * 4), 4); a.setUsage(T.DynamicDrawUsage); return a; };
    geo.setAttribute('iP', dP = yeni()); geo.setAttribute('iR', dR = yeni()); geo.setAttribute('iT', dT = yeni()); geo.setAttribute('iV', dV = yeni()); geo.instanceCount = 0;
    const mat = new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), ...U },
      vertexShader: ISIKKOD + /* glsl */`
attribute vec4 iP, iR, iT, iV; varying vec2 vK; varying vec4 vRenk, vT, vSis; varying float vDerin, vBoy; varying vec3 vG, vA, vGY;
void main() {
	float tur = floor( iT.y + 0.01 ); vec3 w = iP.xyz; vec4 mv = viewMatrix * vec4( w, 1.0 ); vec2 k = position.xy; vK = k * 2.0; vT = vec4( iT.x, tur, iT.z, iT.w ); vRenk = iR; vBoy = iP.w;
	if ( tur > 7.5 && tur < 9.5 ) {      // namlu alevi, saçmanın havada bıraktığı iz: bir doğru boyunca
		vec3 a = mv.xyz, b = ( viewMatrix * vec4( w + iV.xyz * iV.w, 1.0 ) ).xyz, m = mix( a, b, k.y + 0.5 ), yan = cross( b - a, m ); yan /= max( length( yan ), 1e-5 );
		mv.xyz = m + yan * k.x * ( tur > 8.5 ? max( iP.w, - m.z * 0.0016 ) : iP.w );
	} else if ( iV.w > 0.0 ) {           // hızına doğru uzayan (kıvılcım, damla)
		vec3 vv = ( viewMatrix * vec4( iV.xyz, 0.0 ) ).xyz; float L = length( vv.xy ); vec2 d = L > 1e-4 ? vv.xy / L : vec2( 0.0, 1.0 ); float en = max( iP.w, - mv.z * 0.0011 );
		mv.xy += d * k.y * ( en + L * iV.w ) + vec2( d.y, - d.x ) * k.x * en;
	} else {
		float s = sin( iT.x ), c = cos( iT.x ); vec2 kk = k; if ( tur > 5.5 && tur < 7.5 ) { float f = cos( iT.x * 2.3 + iT.w * 40.0 ); kk.x *= f * 0.85 + 0.15 * sign( f ); } if ( tur > 11.5 ) { s = 0.0; c = 1.0; }
		mv.xy += vec2( c * kk.x - s * kk.y, s * kk.x + c * kk.y ) * iP.w;
	}
	vDerin = - mv.z; gl_Position = projectionMatrix * mv; vSis = sisle( w );
	float on = max( dot( normalize( w - cameraPosition ), zGunesD ), 0.0 ); vGY = ( viewMatrix * vec4( zGunesD, 0.0 ) ).xyz;
	vG = zGunesR * 0.32 * gunesVar( w, min( iP.w * 0.3, 0.6 ) ) * ( 1.0 + 1.6 * on * on * on * on ); vA = cevreIsik( w );
}`,
      fragmentShader: YUMUSAK + /* glsl */`
uniform sampler2D zGurultu; uniform float zAlevG, zZaman; varying vec2 vK; varying vec4 vRenk, vT, vSis; varying float vDerin, vBoy; varying vec3 vG, vA, vGY;
void main() {
	float r = length( vK ), tur = vT.y, yas = vT.z; vec4 c = vec4( 0.0 );
	if ( tur < 2.5 ) {
		if ( r > 1.0 ) discard;
		vec2 nu = vK * ( tur > 0.5 && tur < 1.5 ? 0.21 : 0.15 ) + vec2( vT.w, fract( vT.w * 7.31 ) );
		vec4 a = texture2D( zGurultu, nu + vec2( 0.0, yas * 0.05 ) ), b = texture2D( zGurultu, nu * 2.7 - vec2( yas * 0.08, 0.3 ) );
		float n = a.r * 0.62 + b.g * 0.38, ken = ( 1.0 - smoothstep( 0.08, 0.98, r + ( a.g - 0.5 ) * 0.62 + ( b.b - 0.5 ) * 0.34 ) ) * smoothstep( 1.0, 0.78, r );
		if ( tur < 1.5 ) {
			float d = smoothstep( 0.05, tur < 0.5 ? 0.95 : 0.72, ken * ( 0.35 + n * 1.35 ) - yas * 0.16 );
			if ( tur > 0.5 ) { float ky = texture2D( zGurultu, nu * 5.3 + vec2( yas * 0.06, 0.61 ) ).r; d *= smoothstep( 0.36, 0.94, n * 0.80 + ky * 0.50 + ken * 0.36 - yas * 0.16 ); }
			vec3 nn = normalize( vec3( vK * 0.85 + ( vec2( a.g, b.r ) - 0.5 ) * 2.2, sqrt( max( 0.0, 1.0 - r * r ) ) + 0.2 ) ); float g = clamp( ( dot( nn, vGY ) + 0.55 ) / 1.55, 0.0, 1.0 ); g = tur > 0.5 ? 0.42 + 0.58 * g : 0.24 + 0.76 * g;
			float al = d * vRenk.a * yumusat( vDerin, max( 0.05, vBoy * 0.45 ) ) * smoothstep( 0.35, 1.6, vDerin );
			c = vec4( vRenk.rgb * ( vG * g + vA * ( tur > 0.5 ? 1.15 + 0.30 * nn.y : 0.90 + 0.35 * nn.y ) ) * al, al );
		} else {
			vec4 y1 = texture2D( zGurultu, nu * 1.9 + vec2( vT.w * 3.1, - yas * 0.10 ) ), y2 = texture2D( zGurultu, nu * 4.6 - vec2( 0.17, yas * 0.16 ) );
			float rr = r + ( y1.r - 0.5 ) * 1.15 + ( y2.g - 0.5 ) * 0.55, d = ( 1.0 - smoothstep( 0.05, 0.92, rr ) ) * smoothstep( 1.0, 0.80, r );
			d = clamp( d * ( 0.55 + 0.9 * y2.b ) * ( 1.18 - yas * 0.75 ) - yas * 0.30, 0.0, 1.0 ); float al = smoothstep( 0.02, 0.42, d ) * yumusat( vDerin, max( 0.05, vBoy * 0.35 ) );
			c = vec4( alevRenk( clamp( d * ( 0.98 - yas * 0.50 ), 0.0, 0.92 ) ) * vRenk.rgb * zAlevG * vRenk.a * ( 1.0 - yas * yas ) * al, al * ( 0.22 + 0.35 * yas ) );
		}
	} else if ( tur < 3.5 ) {
		float x = 1.0 - abs( vK.x ), y = 1.0 - abs( vK.y ), s = x * x * smoothstep( 0.0, 0.7, y ) * yumusat( vDerin, 0.03 ) * smoothstep( 0.25, 1.3, vDerin ); c = vec4( vRenk.rgb * vRenk.a * s * ( 1.0 - yas * yas ) * zAlevG, 0.0 );
	} else if ( tur < 4.5 ) {
		float d = 1.0 - smoothstep( 0.70, 1.0, r ); if ( d <= 0.0 ) discard; vec3 nn = vec3( vK, sqrt( max( 0.0, 1.0 - r * r ) ) );
		float al = d * vRenk.a * yumusat( vDerin, 0.02 ), par = pow( max( dot( normalize( vGY + vec3( 0.0, 0.0, 1.0 ) ), nn ), 0.0 ), 60.0 );
		c = vec4( vRenk.rgb * ( vG * ( 0.35 + 0.65 * max( dot( nn, vGY ), 0.0 ) ) + vA * ( 0.7 + 0.5 * nn.y ) ) * al + ( vG * 5.0 * par + vA * 0.30 * pow( r, 4.0 ) ) * al, al );
	} else if ( tur < 5.5 ) {
		float ku = max( 0.0, 1.0 - r * r ), s = exp( - r * r * 4.2 ) * ku * ku; c = vec4( vRenk.rgb * vRenk.a * s * sin( 3.14159265 * clamp( yas, 0.0, 1.0 ) ) * zAlevG * yumusat( vDerin, max( 0.05, vBoy * 0.5 ) ), 0.0 );
	} else if ( tur < 7.5 ) {
		vec2 q = vK; float d; if ( tur < 6.5 ) { q.y += 0.22 * q.x * q.x; d = 1.0 - smoothstep( 0.80, 0.95, length( vec2( q.x * ( 1.75 + 0.7 * q.y ), q.y * 1.02 ) ) ); }
		else { float en = ( 0.045 + 0.075 * vT.w ) * ( 1.0 - 0.6 * smoothstep( 0.2, 1.0, abs( q.y ) ) ); d = ( 1.0 - smoothstep( en, en + 0.05, abs( q.x + 0.12 * q.y * q.y * ( vT.w - 0.5 ) ) ) ) * step( abs( q.y ), 0.97 ); }
		if ( d <= 0.02 ) discard; float al = d * vRenk.a * yumusat( vDerin, 0.015 ); c = vec4( vRenk.rgb * ( 0.80 + 0.28 * q.y ) * ( vG * ( 0.45 + 0.45 * abs( vGY.z ) ) + vA ) * al, al );
	} else if ( tur < 8.5 ) {      // namlu alevi: ağızda dar, ortada şişkin, ucu yırtık diller
		float v = vK.y * 0.5 + 0.5, u = vK.x, n1 = texture2D( zGurultu, vec2( u * 0.09 + vT.w * 3.7, v * 0.20 - yas * 0.22 + vT.w ) ).r - 0.5, n2 = texture2D( zGurultu, vec2( u * 0.20 - vT.w * 2.1, v * 0.52 - yas * 0.45 ) ).g - 0.5;
		float w = mix( 0.13, 0.92, smoothstep( 0.0, 0.48, v ) ) * ( 1.0 - 0.80 * smoothstep( 0.55, 1.0, v ) ), x = abs( u + ( n1 * 1.25 + n2 * 0.7 ) * smoothstep( 0.10, 0.8, v ) ), g = 1.0 - smoothstep( w * 0.12, w, x );
		float s = clamp( g * ( 1.0 - smoothstep( 0.40, 0.98, v + ( n1 + n2 ) * 0.85 + yas * 0.22 ) ) * smoothstep( 0.0, 0.03, v ) * smoothstep( 1.0, 0.86, abs( u ) ), 0.0, 1.0 );
		c = vec4( alevRenk( clamp( s * 1.22 - yas * 0.42, 0.0, 1.0 ) ) * smoothstep( 0.03, 0.35, s ) * vRenk.rgb * vRenk.a * zAlevG * yumusat( vDerin, 0.05 ), s * 0.55 );
	} else if ( tur < 9.5 ) {      // saçmanın izi: incecik buğu
		float v = vK.y * 0.5 + 0.5, n = texture2D( zGurultu, vec2( v * 2.3 + vT.w * 5.0, vK.x * 0.05 + vT.w ) ).r, uc = smoothstep( 0.0, 0.10, yas * 7.0 + 0.05 - v );
		float al = exp( - vK.x * vK.x * 5.0 ) * ( 1.0 - abs( vK.x ) ) * smoothstep( 0.25, 0.75, n ) * uc * smoothstep( 0.0, 0.06, v ) * vRenk.a * ( 1.0 - yas ) * yumusat( vDerin, 0.05 ); c = vec4( vRenk.rgb * ( vG * 0.8 + vA ) * al, al );
	} else if ( tur < 10.5 ) {     // pervane, kelebek: çırpan iki kanat
		float ka = 0.30 + 0.70 * abs( sin( zZaman * ( vBoy > 0.076 ? 13.0 : 34.0 ) + vT.w * 40.0 ) ); vec2 q = vec2( abs( vK.x ) / ka, vK.y ); float d1 = length( ( q - vec2( 0.42, 0.16 + 0.25 * q.x ) ) * vec2( 1.0, 1.5 ) ), d2 = length( ( q - vec2( 0.32, - 0.34 ) ) * vec2( 1.1, 1.2 ) ), d = 1.0 - smoothstep( 0.36, 0.44, min( d1, d2 + 0.10 ) ), go = 1.0 - smoothstep( 0.05, 0.09, length( vK * vec2( 1.0, 0.30 ) ) ); d = max( d, go );
		if ( d <= 0.02 ) discard; float al = d * vRenk.a * yumusat( vDerin, 0.02 ), ke = smoothstep( 0.24, 0.40, min( d1, d2 + 0.10 ) ) * step( 0.076, vBoy ); c = vec4( mix( vRenk.rgb, vec3( 0.03, 0.022, 0.016 ), max( ke * 0.85, go ) ) * ( vG + vA ) * al, al );
	} else if ( tur < 11.5 ) {     // öne bakan patlama: düzensiz dikenli yıldız
		float ac = atan( vK.y, vK.x ) * 0.1591549, n = texture2D( zGurultu, vec2( ac * 2.0 + vT.w * 5.0, vT.w * 3.0 ) ).g, n2 = texture2D( zGurultu, vec2( ac * 5.0 - vT.w * 3.0, r * 0.12 ) ).b, kk = 0.22 + 1.15 * n * n + 0.22 * ( n2 - 0.5 ), s = clamp( 1.0 - smoothstep( 0.0, kk, r ), 0.0, 1.0 );
		s *= smoothstep( 1.0, 0.85, r ); c = vec4( alevRenk( clamp( s * 1.25 - yas * 0.45, 0.0, 1.0 ) ) * smoothstep( 0.02, 0.30, s ) * vRenk.rgb * vRenk.a * zAlevG * yumusat( vDerin, 0.05 ), s * 0.5 );
	} else {                       // pırıltı: ışığın kırıldığı dört uçlu yıldız
		vec2 q = abs( vK ); float s = exp( - q.x * q.x * 260.0 ) * exp( - q.y * 3.6 ) + exp( - q.y * q.y * 260.0 ) * exp( - q.x * 3.6 ) + exp( - r * r * 40.0 ) * 1.3; s *= smoothstep( 1.0, 0.55, r ); c = vec4( vRenk.rgb * vRenk.a * s * pow( sin( 3.14159265 * clamp( yas, 0.0, 1.0 ) ), 1.6 ), 0.0 );
	}
	gl_FragColor = vec4( c.rgb * vSis.a + vSis.rgb * c.a * ( 1.0 - vSis.a ), c.a );` + SON + '}' });
    ag = new T.Mesh(geo, mat); ag.frustumCulled = false; ag.renderOrder = 10; ek.add(ag);
  }
  // Bir tanecik ekle. o: { renk, a, b0, b1 boy, omur, dir hava direnci, g yerçekimi, uz, gir, ruz, don, dh, bayrak, yer }
  function ekle(tur, x, y, z, vx, vy, vz, o) {
    let i = say; if (say >= EN) i = Math.random() * EN | 0; else say++;
    const a = i * 3, b = i * 4, r = o.renk; X[a] = x; X[a + 1] = y; X[a + 2] = z; V[a] = vx; V[a + 1] = vy; V[a + 2] = vz;
    C[b] = r[0]; C[b + 1] = r[1]; C[b + 2] = r[2]; C[b + 3] = o.a ?? 1; B[b] = o.b0; B[b + 1] = o.b1 ?? o.b0; B[b + 2] = o.don ?? rs(6.28); B[b + 3] = o.dh ?? rn(0.7);
    Y[b] = 0; Y[b + 1] = o.omur; Y[b + 2] = tur; Y[b + 3] = Math.random(); F[b] = o.dir ?? 1.5; F[b + 1] = o.g ?? 0; F[b + 2] = tur < 2 ? o.gir ?? 0.08 : o.uz ?? 0; F[b + 3] = o.ruz ?? 0;
    A[i] = o.bayrak || 0; G[i] = o.yer ?? (tur === KIVILCIM || tur === DAMLA || tur === YAPRAK || tur === KIYMIK ? yer(x, y + 0.3, z) : 0);
  }
  function tasi(a, b) { if (a === b) return; X.copyWithin(a * 3, b * 3, b * 3 + 3); V.copyWithin(a * 3, b * 3, b * 3 + 3); a *= 4; b *= 4; C.copyWithin(a, b, b + 4); B.copyWithin(a, b, b + 4); Y.copyWithin(a, b, b + 4); F.copyWithin(a, b, b + 4); a /= 4; b /= 4; G[a] = G[b]; A[a] = A[b]; }
  function tanecikYurut(dt) {
    const wx = ruzgar.x * ruzgar.guc * 1.6, wz = ruzgar.z * ruzgar.guc * 1.6;
    for (let i = 0; i < say; i++) {
      const b = i * 4, a = i * 3; Y[b] += dt; if (Y[b] >= Y[b + 1]) { say--; tasi(i, say); i--; continue; }
      const tur = Y[b + 2]; B[b + 2] += B[b + 3] * dt; if (tur === NAMLU || tur === IZ || tur === YILDIZ) continue;
      if (tur === PERVANE) { const L = hedefler[G[i]]; if (!L) { Y[b] = 1e9; continue; } const kb = A[i] & KELEBEK, dx = L.x - X[a], dy = L.y - X[a + 1], dz = L.z - X[a + 2], q = i * 2.17, k = (kb ? 1.5 : 5) * dt, en = kb ? 0.95 : 1.7; V[a] += (dx * (kb ? 0.5 : 2.2) - dz * 2.6 * Math.sin(q) + Math.sin(saat * (kb ? 1.9 : 5.1) + q) * 2.4) * k; V[a + 1] += (dy * 2.4 + Math.sin(saat * (kb ? 5.2 : 6.7) + q * 1.7) * (kb ? 3.4 : 1.6)) * k; V[a + 2] += (dz * (kb ? 0.5 : 2.2) + dx * 2.6 * Math.sin(q) + Math.cos(saat * (kb ? 1.6 : 4.3) + q) * 2.4) * k; const h = Math.hypot(V[a], V[a + 1], V[a + 2]), e = h > en ? en / h : 1; V[a] *= e; V[a + 1] *= e; V[a + 2] *= e; if (kb) B[b + 2] = Math.sin(saat * 1.3 + q) * 0.5; }
      else { const k = Math.exp(-F[b] * dt), w = F[b + 3] * (1 - k); V[a] = V[a] * k + wx * w; V[a + 1] = V[a + 1] * k - 9.81 * F[b + 1] * dt; V[a + 2] = V[a + 2] * k + wz * w; if (tur === YAPRAK || tur === KIYMIK) { V[a] += Math.sin(saat * 3 + i) * dt * 1.4; V[a + 2] += Math.cos(saat * 2.6 + i * 1.7) * dt * 1.4; } }
      X[a] += V[a] * dt; X[a + 1] += V[a + 1] * dt; X[a + 2] += V[a + 2] * dt;
      if (tur === KIVILCIM || tur === DAMLA || tur === YAPRAK || tur === KIYMIK) {
        const y0 = G[i] + 0.012; if (X[a + 1] >= y0) continue;
        if (tur === KIVILCIM) { X[a + 1] = y0; if (V[a + 1] < -0.6) { V[a + 1] *= -0.44; V[a] *= 0.76; V[a + 2] *= 0.76; } else V[a + 1] = 0; }
        else if (tur === DAMLA) { say--; tasi(i, say); i--; }
        else { X[a + 1] = y0 + 0.003 * (i % 3); V[a] = V[a + 1] = V[a + 2] = 0; B[b + 3] = 0; F[b + 1] = 0; F[b + 3] = 0; }
      }
    }
  }
  const kova = new Uint16Array(130), sirala = new Uint16Array(EN), anahtar = new Uint8Array(EN);
  function tanecikYaz(kam) {      // uzaktan yakına sırala, ekran kartına yolla
    const m = kam.matrixWorldInverse.elements; kova.fill(0);
    for (let i = 0; i < say; i++) { const a = i * 3, z = -(m[2] * X[a] + m[6] * X[a + 1] + m[10] * X[a + 2] + m[14]), k = z <= 0 ? 127 : Math.max(0, 127 - Math.min(127, Math.log2(1 + z) * 16) | 0); anahtar[i] = k; kova[k + 1]++; }
    for (let k = 1; k < 130; k++) kova[k] += kova[k - 1]; for (let i = 0; i < say; i++) sirala[kova[anahtar[i]]++] = i;
    const P1 = dP.array, R1 = dR.array, T1 = dT.array, V1 = dV.array;
    for (let j = 0; j < say; j++) {
      const i = sirala[j], a = i * 3, b = i * 4, q = j * 4, yas = Y[b], t = yas / Y[b + 1], tur = Y[b + 2]; P1[q] = X[a]; P1[q + 1] = X[a + 1]; P1[q + 2] = X[a + 2]; P1[q + 3] = B[b] + (B[b + 1] - B[b]) * (tur < 2 ? Math.sqrt(t) : t);
      const s = tur < 2 ? Math.min(1, yas / F[b + 2]) * (1 - t) * (1 - t * 0.35) : tur === ALEV ? Math.min(1, t * 8) : tur === YAPRAK || tur === KIYMIK ? Math.min(1, (1 - t) * 6) : tur === DAMLA || tur === PERVANE ? Math.min(1, (1 - t) * 5, t * 9 + 0.3) : 1;
      R1[q] = C[b]; R1[q + 1] = C[b + 1]; R1[q + 2] = C[b + 2]; R1[q + 3] = C[b + 3] * s; T1[q] = B[b + 2]; T1[q + 1] = tur; T1[q + 2] = t; T1[q + 3] = Y[b + 3]; V1[q] = V[a]; V1[q + 1] = V[a + 1]; V1[q + 2] = V[a + 2]; V1[q + 3] = tur < 2 ? 0 : F[b + 2];
    }
    geo.instanceCount = say; yolla(dP, say); yolla(dR, say); yolla(dT, say); yolla(dV, say); ag.visible = say > 0;
  }
  function yolla(d, n) { d.clearUpdateRanges(); d.addUpdateRange(0, n * 4); d.needsUpdate = true; }

  // ================= 3) İzler: pati ve bot izi, saçma deliği, yanık, ıslaklık =================
  // Görüntüye değil YÜZEYE yapışır: derinlikten gerçek yüzeyi bulur, tahtanın girintisini, taşın kavisini izler.
  // Basılan yer yüzeyin kendi rengini koyultur; kopan yer kendi rengini gösterir (ham tahta, taş, cam).
  const AYAK = 40, DELIK = 90, LEKE = 190, CUKUR = 40, IZN = AYAK + DELIK + LEKE + CUKUR, KUME = { ayak: [0, AYAK, 0], delik: [AYAK, DELIK, 0], leke: [AYAK + DELIK, LEKE, 0], cukur: [AYAK + DELIK + LEKE, CUKUR, 0] };
  const H = { domates: 0, tahta: 1, tas: 2, siva: 3, toprak: 4, cam: 5, metal: 6, un: 7, yumurta: 8, yanik: 9, sigrama: 10, islak: 11, duz: 12, yag: 13, ag: 14, buyu: 15, bot: 11, pati: 11, kopek: 11 };
  let zP, zN, zD, izMesh, atlas = null, izSira = 0; const zSira = { value: 0 }, zPik = { value: 0.001 };
  const IZKOD = /* glsl */`
varying vec2 vUv; uniform sampler2D zGurultu;
float dol( float a, float b, float x ) { return 1.0 - smoothstep( a, b, x ); }
float tane( float x ) { return fract( sin( x * 91.73 ) * 437.58 ); }
float yum( vec2 p, vec2 m, vec2 r, float a ) { p -= m; float c = cos( a ), s = sin( a ); p = vec2( c * p.x + s * p.y, - s * p.x + c * p.y ) / r; return ( length( p ) - 1.0 ) * min( r.x, r.y ); }
vec3 iz( float no, vec2 p ) {      // yükseklik · renk çarpanı (en çok 2) · örtme
	float r = length( p ), a = atan( p.y, p.x ), ac = a * 0.1591549 + 0.5, n = texture2D( zGurultu, p * 0.11 + no * 0.137 ).r - 0.5, m = texture2D( zGurultu, p * 0.17 + no * 0.31 ).b - 0.5, h = 0.0, b = 1.0, k = 0.0;
	if ( no < 0.5 ) {              // domates: ezilmiş et, ışın ışın sıçrama, aşağı süzülen suyu
		float kn = texture2D( zGurultu, vec2( ac * 2.0, 0.37 ) ).g - 0.5, kn2 = texture2D( zGurultu, vec2( ac * 5.0, 0.71 ) ).b - 0.5, kr = 0.30 + kn * 0.36 + kn2 * 0.18 + n * 0.05, isn = smoothstep( 0.60, 0.78, texture2D( zGurultu, vec2( ac * 6.0, 0.13 ) ).g ) * dol( 0.35, 0.92, r ) * step( kr * 0.8, r ); k = max( dol( kr - 0.03, kr + 0.02, r ), isn * 0.85 );
		for ( float i = 0.0; i < 14.0; i ++ ) { float g = tane( i * 1.7 + 11.0 ) * 6.283, u = 0.40 + 0.54 * tane( i + 23.0 ), c = 0.018 + 0.070 * tane( i + 41.0 ) * tane( i + 5.0 ) * ( 1.3 - u ); k = max( k, dol( c - 0.014, c + 0.010, length( p - vec2( cos( g ), sin( g ) ) * u ) ) ); }
		for ( float i = 0.0; i < 5.0; i ++ ) { float x0 = ( tane( i + 3.0 ) - 0.5 ) * 0.52, L = 0.34 + 0.54 * tane( i + 9.0 ), w = 0.016 + 0.018 * tane( i + 15.0 ), yy = - p.y, xx = p.x - x0 + 0.02 * sin( yy * 9.0 + i ); k = max( k, max( dol( w - 0.010, w + 0.010, abs( xx ) ) * step( 0.0, yy ) * dol( L - 0.03, L, yy ), dol( w + 0.004, w + 0.022, length( vec2( xx, yy - L ) ) ) ) ); }
		h = ( 0.10 * sqrt( max( 0.0, 1.0 - r * r / ( kr * kr ) ) ) + m * 0.14 ) * k; b = 0.86 + m * 1.1 + 0.30 * exp( - pow( ( r - kr * 0.6 ) / 0.07, 2.0 ) );
	} else if ( no < 1.5 ) {       // tahta: lif boyunca kopmuş açık renk yara, ortası kara delik
		float lif = texture2D( zGurultu, vec2( p.x * 0.75, p.y * 0.07 ) + 0.21 ).b, yr = smoothstep( 0.0, 0.14, 0.26 - abs( p.x ) * 1.25 - abs( p.y ) * 0.33 + ( lif - 0.5 ) * 0.72 + n * 0.2 ), de = dol( 0.085, 0.13, r + m * 0.06 ), is = dol( 0.13, 0.30, r );
		h = - 0.10 * yr * ( 0.4 + lif ) - 0.30 * de; b = ( 1.15 + ( lif - 0.5 ) * 1.3 ) * ( 1.0 - 0.60 * is ); b = mix( b, 0.03, de ); k = max( yr, max( de, is * 0.8 ) );
	} else if ( no < 2.5 ) {       // taş: soluk çentik, kılcal çatlaklar
		float kr = 0.37 + n * 0.34 + 0.05 * sin( a * 5.0 + 2.0 ), ic = dol( kr - 0.10, kr + 0.03, r ), de = dol( 0.05, 0.13, r ), ca = dol( 0.004, 0.022, abs( sin( a * 2.5 + n * 5.0 ) ) * r ) * dol( 0.30, 0.85, r ) * step( kr, r );
		h = - 0.22 * ic * max( 0.0, 1.0 - 0.7 * r / kr ); b = 1.05 + m * 0.7; b = mix( b, 0.12, de ); b = mix( b, 0.25, ca * 0.8 ); k = max( ic, ca * 0.8 );
	} else if ( no < 3.5 ) {       // sıva: dökülmüş parça
		float kr = 0.50 + n * 0.46, ic = dol( kr - 0.06, kr + 0.02, r ), de = dol( 0.06, 0.16, r ), ke = exp( - pow( ( r - kr ) / 0.045, 2.0 ) ); h = - 0.26 * ic * ( 1.0 - 0.6 * r ) + m * 0.10 * ic; b = 0.72 + m * 0.6 + 0.35 * ke; b = mix( b, 0.12, de ); k = max( ic, ke * 0.8 );
	} else if ( no < 4.5 ) {       // toprak: küçük çukur, savrulmuş ışınlar
		float kr = 0.36 + n * 0.14, ic = dol( kr - 0.18, kr + 0.05, r ), ke = exp( - pow( ( r - kr - 0.07 ) / 0.09, 2.0 ) ), sv = smoothstep( 0.45, 0.75, texture2D( zGurultu, vec2( ac * 3.0, 0.3 ) ).g ) * dol( 0.45, 1.0, r ) * step( kr, r ); h = - 0.24 * ic + 0.09 * ke * ( 0.7 + n ); b = 1.0 - 0.28 * ic + 0.10 * ke + 0.10 * sv; k = max( max( ic, ke * 0.9 ), sv * 0.6 );
	} else if ( no < 5.5 ) {       // cam: delik, buzlu halka, ışınsal çatlaklar
		float f = ac * 11.0, id = floor( f ), q = fract( f ) - 0.5, ji = tane( id + 1.0 ) - 0.5, u = ( q - ji * 0.55 - m * 0.22 ) * r * 0.57, uz = 0.45 + 0.5 * tane( id + 7.0 ), cz = dol( 0.003, 0.015, abs( u ) ) * dol( uz - 0.25, uz, r ), hl = dol( 0.003, 0.013, abs( r - 0.30 - 0.05 * sin( a * 7.0 ) ) ) * step( 0.35, tane( id + 3.0 ) ), de = dol( 0.045, 0.065, r + n * 0.03 ), bz = dol( 0.07, 0.17, r );
		b = mix( 1.95, 0.04, de ); k = max( max( cz, hl ), max( de, bz * 0.85 ) ); h = ( cz + hl ) * 0.05;
	} else if ( no < 6.5 ) {       // metal: parlak ezik
		float cu = dol( 0.0, 0.42, r ), de = dol( 0.10, 0.17, r ), ha = exp( - pow( ( r - 0.34 ) / 0.10, 2.0 ) ); h = - 0.35 * cu; b = mix( 1.0 + 0.9 * ha, 0.10, de ); k = max( ha * 0.9, dol( 0.34, 0.42, r ) );
	} else if ( no < 7.5 ) {       // un: yumuşak kenarlı beyaz toz
		float f = texture2D( zGurultu, vec2( ac * 3.0, r * 0.06 ) ).g, kr = 0.52 + f * 0.52; k = dol( kr * 0.10, kr, r + n * 0.34 ) * ( 0.70 + m * 0.9 ); b = 1.0 + m * 0.30; h = 0.03 * m * k;
	} else if ( no < 8.5 ) {       // yumurta: ortada sarısı, çevrede akı
		float kn = texture2D( zGurultu, vec2( ac * 2.0, 0.57 ) ).g - 0.5, kr = 0.56 + kn * 0.50, sa = dol( 0.17, 0.21, length( p - vec2( 0.06, 0.03 ) ) + n * 0.05 ), ak = dol( kr - 0.10, kr + 0.02, r ); k = max( sa, ak * 0.42 ); b = mix( 1.6, 1.05, sa ); h = 0.10 * sqrt( max( 0.0, 1.0 - r * r / 0.045 ) ) * sa + 0.03 * ak;
	} else if ( no < 9.5 ) {       // yanık: is, kenarı kavruk, dışa savrulmuş
		float f = texture2D( zGurultu, vec2( ac * 3.0, r * 0.05 ) ).g, kr = 0.46 + f * 0.62; k = dol( kr * 0.35, kr, r + n * 0.25 ) * 0.92; b = 0.16 + 0.30 * smoothstep( 0.0, 0.8, r );
	} else if ( no < 10.5 ) {      // sıçrama: ortada leke, çevresinde damlalar
		float kn = texture2D( zGurultu, vec2( ac * 2.0, 0.37 ) ).g - 0.5, kr = 0.34 + kn * 0.30 + n * 0.06; k = dol( kr - 0.04, kr + 0.02, r ); for ( float i = 0.0; i < 11.0; i ++ ) { float g = tane( i * 1.7 + 11.0 ) * 6.283, u = 0.42 + 0.50 * tane( i + 23.0 ), c = 0.02 + 0.075 * tane( i + 41.0 ) * tane( i + 5.0 ) * ( 1.3 - u ); k = max( k, dol( c - 0.015, c + 0.012, length( p - vec2( cos( g ), sin( g ) ) * u ) ) ); } b = 0.60; k *= 0.9;
	} else if ( no < 11.5 ) { float kr = 0.62 + n * 0.6; k = dol( kr - 0.14, kr, r ) * 0.9; b = 0.55; }
	else if ( no < 12.5 ) { float de = dol( 0.10, 0.16, r + n * 0.05 ), ha = dol( 0.16, 0.30, r + n * 0.1 ); b = mix( 0.9, 0.08, de ); k = max( de, ha * 0.55 ); h = - 0.25 * de; }
	else if ( no < 13.5 ) { float kr = 0.60 + n * 0.5; k = dol( kr - 0.05, kr + 0.02, r ); b = 0.34; h = 0.06 * sqrt( max( 0.0, 1.0 - r * r / ( kr * kr ) ) ); }      // yağ, su: kenarı kabarık, koyu
	else if ( no < 14.5 ) {        // örümcek ağı: ışınsal teller, aralarında sarkan halkalar
		float N = 11.0, f = ac * N + 0.35 * sin( floor( ac * N ) * 2.4 ), q = fract( f ), te = min( q, 1.0 - q ) / N * 6.283 * r, rr = r * ( 1.0 + 0.16 * sin( q * 3.1416 ) ), ha = abs( fract( rr * 8.0 + 0.25 * tane( floor( f ) ) ) - 0.5 ) / 8.0; k = max( dol( 0.003, 0.014, te ) * dol( 0.88, 0.98, r ), dol( 0.003, 0.012, ha ) * step( 0.06, r ) * dol( 0.88, 0.94, rr ) * step( 0.10, tane( floor( rr * 8.0 ) + floor( f ) * 7.0 ) ) ); k = max( k, dol( 0.02, 0.09, r ) ) * 0.92; b = 1.25; h = 0.05 * k; }
	else {                         // büyü izi: isten halka, hilal ve noktalar
		float hl = dol( 0.012, 0.045, abs( r - 0.74 + n * 0.05 ) ), hl2 = dol( 0.006, 0.022, abs( r - 0.62 ) ), ay = dol( 0.30, 0.33, r ) * smoothstep( 0.26, 0.30, length( p - vec2( 0.13, 0.05 ) ) ), no2 = dol( 0.03, 0.06, abs( length( p - vec2( cos( floor( ac * 8.0 + 0.5 ) * 0.7854 - 3.1416 ), sin( floor( ac * 8.0 + 0.5 ) * 0.7854 - 3.1416 ) ) * 0.50 ) ) ); k = max( max( hl, hl2 ), max( ay, no2 ) ) * ( 0.62 + m * 0.7 ); b = 0.16; }
	return vec3( h, b, k );
}
void main() {
	vec2 g = vUv * 4.0, hc = min( floor( g ), 3.0 ); float no = hc.x + hc.y * 4.0; vec2 p = ( ( g - hc - 0.5 ) / 0.96875 ) * 2.0; vec3 t = iz( no, p ); float e = 0.012;
	vec2 ng = vec2( t.x - iz( no, p + vec2( e, 0.0 ) ).x, t.x - iz( no, p + vec2( 0.0, e ) ).x ) / e; vec3 nn = normalize( vec3( ng * 0.9, 1.0 ) ); float ke = 1.0 - smoothstep( 0.93, 1.0, max( abs( p.x ), abs( p.y ) ) );
	gl_FragColor = vec4( nn.xy * 0.5 + 0.5, clamp( t.y * 0.5, 0.0, 1.0 ), t.z * ke );
}`;
  function atlasPisir() {
    if (!atlas) atlas = new T.WebGLRenderTarget(1024, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    const m = Gorsel.gecis(IZKOD, { zGurultu: O().zGurultu }); m.toneMapped = false; Gorsel.gec(m, atlas); m.dispose?.();
  }
  function izKur() {
    atlasPisir(); Gorsel.onarinca?.(atlasPisir);
    const g = new T.InstancedBufferGeometry(), q = new T.BoxGeometry(2, 2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); const yeni = () => { const a = new T.InstancedBufferAttribute(new Float32Array(IZN * 4), 4); a.setUsage(T.DynamicDrawUsage); return a; };
    g.setAttribute('dP', zP = yeni()); g.setAttribute('dN', zN = yeni()); g.setAttribute('dD', zD = yeni()); g.instanceCount = IZN;
    const tint = Array.from({ length: 16 }, () => new T.Vector4(0, 0, 0, 0)); tint[1].set(0.42, 0.30, 0.185, 1); tint[2].set(0.40, 0.37, 0.32, 1); tint[3].set(0.52, 0.44, 0.34, 1); tint[5].set(0.36, 0.40, 0.40, 1); tint[6].set(0.42, 0.42, 0.43, 1); tint[12].set(0.16, 0.13, 0.10, 1); tint[0].set(0.36, 0.030, 0.012, 1); tint[7].set(0.64, 0.61, 0.56, 1); tint[8].set(0.60, 0.36, 0.045, 1); tint[14].set(0.60, 0.61, 0.64, 1);      // w 1: kendi rengi · 0: yüzeyi koyultur
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      uniforms: { ...ortakU(), ...derinU(), ...U, zSira, zPik, tIz: { value: atlas.texture }, zTint: { value: tint } },
      vertexShader: ISIKKOD + /* glsl */`
attribute vec4 dP, dN, dD; uniform float zSira, zYumusak; varying vec3 vO, vTa, vBi, vNo, vGun, vCev, vL; varying vec2 vQ; varying vec4 vE; varying float vDerin, vSis;
void main() {
	float yas = zZaman - dD.y, al = dD.z > 0.0 ? ( 1.0 - smoothstep( dD.z * 0.7, dD.z, yas ) ) : 0.0; if ( dD.w > 0.0 ) al *= clamp( ( dD.w - zSira ) / 60.0, 0.0, 1.0 );
	if ( al <= 0.004 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
	vec3 N = dN.xyz, yu = abs( N.y ) > 0.9 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 0.0, 1.0, 0.0 ), sx = normalize( cross( yu, N ) ), sy = cross( N, sx ); float c = cos( dN.w ), s = sin( dN.w ); vec3 Ta = sx * c - sy * s, Bi = sy * c + sx * s;
	float ya = dP.w * 0.5, ka = abs( N.y ) > 0.9 ? 0.05 : 0.085; vec3 w = dP.xyz + ( Ta * position.x + Bi * position.y ) * ya + N * ( zYumusak > 0.5 ? position.z * ka : 0.010 );
	vO = ( viewMatrix * vec4( dP.xyz, 1.0 ) ).xyz; vTa = ( viewMatrix * vec4( Ta, 0.0 ) ).xyz; vBi = ( viewMatrix * vec4( Bi, 0.0 ) ).xyz; vNo = ( viewMatrix * vec4( N, 0.0 ) ).xyz; vL = ( viewMatrix * vec4( zGunesD, 0.0 ) ).xyz;
	vGun = zGunesR * 0.32 * gunesVar( dP.xyz + N * 0.12, 0.05 ); vCev = cevreIsik( dP.xyz + N * 0.05 ) + 0.002; vQ = position.xy; vE = vec4( floor( dD.x ), fract( dD.x ) > 0.25 ? - 1.0 : 1.0, al, dP.w ); vec4 mv = viewMatrix * vec4( w, 1.0 ); vDerin = - mv.z; vSis = sisle( dP.xyz ).a; gl_Position = projectionMatrix * mv;
}`,
      fragmentShader: /* glsl */`
uniform sampler2D tDerin, tIz; uniform mat4 zTersProj; uniform vec2 zEkran; uniform float zYumusak, zPik; uniform vec4 zTint[ 16 ]; varying vec3 vO, vTa, vBi, vNo, vGun, vCev, vL; varying vec2 vQ; varying vec4 vE; varying float vDerin, vSis;
void main() {
	vec2 q = vQ; float de = vDerin;
	if ( zYumusak > 0.5 ) { vec2 u = gl_FragCoord.xy / zEkran; vec4 p = zTersProj * vec4( u * 2.0 - 1.0, texture2D( tDerin, u ).r * 2.0 - 1.0, 1.0 ); vec3 g = p.xyz / p.w, l = g - vO; if ( abs( dot( l, vNo ) ) > 0.085 ) discard; q = vec2( dot( l, vTa ), dot( l, vBi ) ) / ( vE.w * 0.5 ); de = - g.z; }
	if ( max( abs( q.x ), abs( q.y ) ) > 1.0 ) discard; q.x *= vE.y; vec2 hc = vec2( mod( vE.x, 4.0 ), floor( vE.x / 4.0 ) ), uv = ( hc + 0.5 + q * 0.5 * 0.96875 ) / 4.0;
	vec4 t = textureLod( tIz, uv, clamp( log2( de * zPik * 256.0 / vE.w ) - 0.35, 0.0, 5.0 ) ); vec2 nx = t.xy * 2.0 - 1.0; nx.x *= vE.y; vec3 n = normalize( vTa * nx.x + vBi * nx.y + vNo * sqrt( max( 0.05, 1.0 - dot( nx, nx ) ) ) );
	vec4 tn = zTint[ int( vE.x + 0.5 ) ]; vec3 s0 = vGun * max( dot( vNo, vL ), 0.0 ) + vCev, s1 = vGun * max( dot( n, vL ), 0.0 ) + vCev * ( 0.55 + 0.45 * dot( n, vNo ) ); float k = clamp( t.a * vE.z * vSis, 0.0, 1.0 ); vec4 c;
	if ( tn.w > 0.5 ) {
		vec3 e = tn.rgb * ( t.z * 2.0 ) * s1; if ( vE.x < 0.5 || abs( vE.x - 8.0 ) < 0.5 ) { vec3 go = normalize( - vO ); e += pow( max( dot( n, normalize( vL + go ) ), 0.0 ), 90.0 ) * vGun * 0.9 + vCev * ( pow( max( dot( n, normalize( normalize( vBi * 0.8 + vNo ) + go ) ), 0.0 ), 60.0 ) * 1.5 + 0.10 * pow( 1.0 - abs( dot( n, go ) ), 3.0 ) ); }      // ıslak parıltı
		#ifdef TONE_MAPPING
			e = toneMapping( e );
		#endif
		c = vec4( linearToOutputTexel( vec4( e, 1.0 ) ).rgb * k, 1.0 - k );
	} else { float f = t.z * 2.0 * clamp( dot( s1, vec3( 0.3, 0.6, 0.1 ) ) / max( dot( s0, vec3( 0.3, 0.6, 0.1 ) ), 1e-4 ), 0.0, 2.6 ); vec3 ek = vec3( 0.0 );
		if ( vE.x > 12.5 ) ek = ( pow( max( dot( n, normalize( vL + normalize( - vO ) ) ), 0.0 ), 120.0 ) * vGun + vCev * 0.05 ) * k;      // yağ: ıslak parıltı
		if ( zYumusak < 0.5 ) f = pow( clamp( f, 0.0, 1.0 ), 0.4545 ); c = vec4( ek, mix( 1.0, f, k ) ); }
	gl_FragColor = c;
}` });
    izMesh = new T.Mesh(g, mat); izMesh.frustumCulled = false; izMesh.renderOrder = 2; izMesh.visible = false; ek.add(izMesh);
  }
  // küme: 'ayak' | 'delik' | 'leke' | 'cukur' (her kümenin yeri sınırlı; en eskisi silinir, ayak izi silinmeden önce solar)
  function izKoy(kume, hucre, x, y, z, nx, ny, nz, don, boy, omur, ayna) {
    const k = KUME[kume], n = kume === 'ayak' ? AYAK : k[1], i = (k[0] + k[2] % n) * 4; k[2] = (k[2] + 1) % n; const p = zP.array, q = zN.array, d = zD.array; p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = boy; q[i] = nx; q[i + 1] = ny; q[i + 2] = nz; q[i + 3] = don; d[i] = hucre + (ayna ? 0.5 : 0); d[i + 1] = O().zZaman.value; d[i + 2] = omur; d[i + 3] = kume === 'ayak' ? ++izSira + n : 0; zSira.value = izSira;
    parcaYolla(zP, i); parcaYolla(zN, i); parcaYolla(zD, i); izMesh.visible = true;
  }
  function parcaYolla(a, i) { if (a.updateRanges.length > 48) { a.clearUpdateRanges(); a.addUpdateRange(0, IZN * 4); } else a.addUpdateRange(i, 4); a.needsUpdate = true; }

  // ================= 4) Kırıntılar: kıymık, taş, cam, çanak parçası =================
  const KN = 240, KX = new Float32Array(KN * 3), KV = new Float32Array(KN * 3), KW = new Float32Array(KN * 3), KQ = new Float32Array(KN * 4), KS = new Float32Array(KN * 3), KT = new Float32Array(KN * 3); let kMesh, kSon = 0, kVar = 0;      // KT: yaş, ömür (0: boş), yer yüksekliği (yerde: -99)
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), _r = new T.Quaternion();
  function kirintiKur() {
    const g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(2) + p.getY(i).toFixed(2) + p.getZ(i).toFixed(2); if (!h.has(k)) h.set(k, rs(1.15, 0.6)); const f = h.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals();
    kMesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.8 }), KN); kMesh.frustumCulled = false; kMesh.receiveShadow = true; kMesh.instanceMatrix.setUsage(T.DynamicDrawUsage); kMesh.setColorAt(0, _c.setRGB(1, 1, 1)); kMesh.instanceColor.setUsage(T.DynamicDrawUsage); _m.makeScale(0, 0, 0); for (let i = 0; i < KN; i++) kMesh.setMatrixAt(i, _m); kMesh.visible = false; ana.add(kMesh);
  }
  // o: { renk, boy, hiz, nx,ny,nz yön, uzun (kıymık), yassi (çanak, cam), omur }
  function kirinti(x, y, z, n, o) {
    if (!hazir) return; n = Math.round(n * (0.5 + 0.5 * Math.min(1, PC()))); const r = o.renk, hz = o.hiz || 3, nx = o.nx || 0, ny = o.ny ?? 1, nz = o.nz || 0;
    for (let j = 0; j < n; j++) {
      const i = kSon, a = i * 3, q = i * 4, v = hz * rs(1.1, 0.35), t = rs(1.2, 0.72), b = (o.boy || 0.02) * rs(1.4, 0.45), u = o.uzun ? rs(4.5, 2) : o.yassi ? rs(1.3, 0.7) : 1; kSon = (i + 1) % KN;
      KX[a] = x + rn(0.02); KX[a + 1] = y + rn(0.02); KX[a + 2] = z + rn(0.02); KV[a] = nx * v + rn(hz * 0.55); KV[a + 1] = ny * v + rs(0.75, -0.25) * hz; KV[a + 2] = nz * v + rn(hz * 0.55); KW[a] = rn(26); KW[a + 1] = rn(26); KW[a + 2] = rn(26); _q.set(rn(1), rn(1), rn(1), rn(1)).normalize().toArray(KQ, q);
      KS[a] = b * (o.uzun ? 0.26 : rs(1.2, 0.6)); KS[a + 1] = b * (o.uzun || o.yassi ? 0.16 : rs(0.8, 0.35)); KS[a + 2] = b * u; KT[a] = 0; KT[a + 1] = (o.omur || 7) * rs(1.2, 0.7); KT[a + 2] = yer(x + nx * 0.4, y + 0.1, z + nz * 0.4); kMesh.setColorAt(i, _c.setRGB(r[0] * t, r[1] * t, r[2] * t));
    }
    kMesh.instanceColor.needsUpdate = true; kVar = 1;
  }
  function kirintiYurut(dt) {
    if (!kVar) return; let v = 0;
    for (let i = 0; i < KN; i++) {
      const a = i * 3, q = i * 4; if (!KT[a + 1]) continue; v = 1; KT[a] += dt; const kal = KT[a + 1] - KT[a]; if (kal <= 0) { KT[a + 1] = 0; kMesh.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } if (KT[a + 2] < -50 && kal > 0.7) continue;
      if (KT[a + 2] > -50) {
        KV[a + 1] -= 9.81 * dt; const s = 1 - 0.5 * dt; KV[a] *= s; KV[a + 2] *= s; KX[a] += KV[a] * dt; KX[a + 1] += KV[a + 1] * dt; KX[a + 2] += KV[a + 2] * dt; const w = Math.hypot(KW[a], KW[a + 1], KW[a + 2]); _q.fromArray(KQ, q); if (w > 0.01) { _r.setFromAxisAngle(_p.set(KW[a] / w, KW[a + 1] / w, KW[a + 2] / w), w * dt); _q.premultiply(_r); _q.toArray(KQ, q); }
        const y0 = KT[a + 2] + KS[a + 1] * 0.6; if (KX[a + 1] < y0) { KX[a + 1] = y0; if (KV[a + 1] < -0.9) { KV[a + 1] *= -0.34; KV[a] *= 0.6; KV[a + 2] *= 0.6; KW[a] *= 0.5; KW[a + 1] *= 0.5; KW[a + 2] *= 0.5; } else { KT[a + 2] = -99; _q.setFromAxisAngle(_p.set(0, 1, 0), KX[a] * 40).toArray(KQ, q); } }
      }
      _q.fromArray(KQ, q); const f = Math.min(1, kal * 1.5); kMesh.setMatrixAt(i, _m.compose(_p.fromArray(KX, a), _q, _s.set(KS[a] * f, KS[a + 1] * f, KS[a + 2] * f)));
    }
    kMesh.instanceMatrix.needsUpdate = true; kMesh.visible = !!v; kVar = v;
  }

  // ================= 5) Alevler (ocak) ve lambaların halesi =================
  const AN = 150; let aGeo, aA, aB, aMesh, aSay = 0;
  function alevKur() {
    aGeo = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(1, 1); q.translate(0, 0.5, 0); aGeo.index = q.index; aGeo.setAttribute('position', q.attributes.position); aGeo.setAttribute('uv', q.attributes.uv); aGeo.setAttribute('iA', aA = new T.InstancedBufferAttribute(new Float32Array(AN * 4), 4)); aGeo.setAttribute('iB', aB = new T.InstancedBufferAttribute(new Float32Array(AN * 4), 4)); aA.setUsage(T.DynamicDrawUsage); aB.setUsage(T.DynamicDrawUsage); aGeo.instanceCount = 0;
    const m = new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), zAlevG: U.zAlevG }, vertexShader: /* glsl */`
attribute vec4 iA, iB; varying vec2 vU; varying float vDerin, vToh, vGuc, vEn, vTur;
void main() { vU = vec2( uv.x * 2.0 - 1.0, uv.y ); vToh = iB.z; vGuc = iB.y; vTur = iB.w; vEn = iB.x / iA.w; vec3 w = iA.xyz, bak = cameraPosition - w; float yat = max( length( bak.xz ), 0.3 ); vec3 sag = normalize( vec3( bak.z, 0.0, - bak.x ) + vec3( 1e-5, 0.0, 0.0 ) ), yuk = normalize( vec3( - bak.x * bak.y / yat, yat, - bak.z * bak.y / yat ) );
	if ( iB.w < 1.5 ) yuk = normalize( mix( vec3( 0.0, 1.0, 0.0 ), yuk, 0.45 ) ); w += sag * position.x * iB.x + yuk * ( position.y - ( iB.w > 1.5 ? 0.5 : 0.0 ) ) * iA.w; vec4 mv = viewMatrix * vec4( w, 1.0 ); vDerin = - mv.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: YUMUSAK + /* glsl */`
uniform sampler2D zGurultu; uniform float zZaman, zAlevG; varying vec2 vU; varying float vDerin, vToh, vGuc, vEn, vTur;
void main() {
	vec4 cik;
	if ( vTur > 1.5 ) { float r = length( vec2( vU.x, vU.y * 2.0 - 1.0 ) ), s = max( 0.0, 1.0 - r ), t = 0.93 + 0.07 * sin( zZaman * 11.0 + vToh * 40.0 ) * sin( zZaman * 7.3 + vToh * 17.0 ); cik = vec4( vec3( 1.0, 0.52, 0.18 ) * ( s * s * s * 0.9 + exp( - r * r * 26.0 ) * 1.6 ) * vGuc * t * zAlevG * yumusat( vDerin, 0.35 ), 0.0 ); }
	else {
		float y = vU.y, t = zZaman * 1.05, e = max( vEn, 0.25 ), n1 = texture2D( zGurultu, vec2( vU.x * 0.11 * e + vToh, y * 0.17 - t * 0.34 ) ).r - 0.5, n2 = texture2D( zGurultu, vec2( vU.x * 0.23 * e - vToh * 1.7, y * 0.36 - t * 0.72 ) ).g - 0.5, n3 = texture2D( zGurultu, vec2( vU.x * 0.5 * e + vToh * 2.3, y * 0.8 - t * 1.45 ) ).b - 0.5;
		float x = vU.x + ( n1 * 2.3 + n2 * 1.1 ) * smoothstep( 0.02, 0.7, y ), w = mix( ( 0.62 * pow( 1.0 - y, 0.75 ) + 0.10 ) * smoothstep( - 0.10, 0.16, y ), 0.94 * pow( 1.0 - y, 0.8 ) + 0.05, vTur ), g = 1.0 - smoothstep( w * 0.15, w, abs( x ) ), ham = g * ( 1.0 - smoothstep( 0.42, 1.0, y - ( n1 + n2 ) * 1.1 ) ) + ( n2 * 0.9 + n3 * 0.8 ) * g * ( 0.35 + y ) * 1.1;
		float d = smoothstep( 0.06, 0.78, ham ) * smoothstep( 0.0, 0.05, y ) * smoothstep( 1.0, 0.93, abs( vU.x ) ), si = clamp( ( ham * 0.80 + n3 * 0.75 + n2 * 0.35 ) * ( 1.12 - y * 0.62 ), 0.0, 1.0 ), al = yumusat( vDerin, 0.10 ); vec3 c = alevRenk( si ) * d + vec3( 0.10, 0.22, 0.9 ) * g * smoothstep( 0.16, 0.02, y ) * 0.35; cik = vec4( c * al * vGuc * zAlevG, d * al * 0.45 );
	}
	gl_FragColor = cik;` + SON + '}' });
    aMesh = new T.Mesh(aGeo, m); aMesh.frustumCulled = false; aMesh.renderOrder = 9; aMesh.visible = false; ek.add(aMesh);
  }
  function alevYaz(x, y, z, boy, en, guc, tohum, tur) { if (aSay >= AN) return; const i = aSay++ * 4, a = aA.array, b = aB.array; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = boy; b[i] = en; b[i + 1] = guc; b[i + 2] = tohum; b[i + 3] = tur; }

  // ================= 6) Kamerayla gezen küçük şeyler (hepsi ekran kartında; işlemciye yükü yok) =================
  // huzmede toz · yağmur çizgileri · yere vuran damlalar · ateş böcekleri · kovanın arıları
  let tozM, yagM, sicM, bocM, ariM;
  function gezginKur(n, uni, vs, fs, sira = 8) {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), d = new Float32Array(n * 4), r = Sekil.rastgele(n + 7); for (let i = 0; i < n * 4; i++) d[i] = r(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('tP', new T.InstancedBufferAttribute(d, 4)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...KARISIM, uniforms: { ...ortakU(), ...derinU(), ...U, zPik, ...uni }, vertexShader: ISIKKOD + '\nattribute vec4 tP; uniform vec4 zRuzgar; uniform float zPik; varying vec2 vK; varying vec4 vI; varying float vDerin;\n' + vs, fragmentShader: YUMUSAK + '\nvarying vec2 vK; varying vec4 vI; varying float vDerin; uniform float zZaman;\n' + fs.replace('SON', SON) })); m.frustumCulled = false; m.renderOrder = sira; m.visible = false; m.userData.n = n; ek.add(m); return m;
  }
  const zYag = { value: 0 }, zBoc = { value: 0 };
  function gezginlerKur() {
    tozM = gezginKur(520, {}, /* glsl */`
void main() {
	vec3 ku = vec3( 9.0, 4.4, 9.0 ), p = tP.xyz * ku, k = cameraPosition - ku * 0.5; float t = zZaman, f = tP.w * 6.283; p += vec3( sin( t * 0.31 + f ) * 0.30 + t * 0.02, sin( t * 0.23 + f * 2.0 ) * 0.22 - t * 0.012, cos( t * 0.27 + f * 3.0 ) * 0.30 + t * 0.015 ); p = mod( p - k, ku ) + k;
	vec4 mv = viewMatrix * vec4( p, 1.0 ); float z = - mv.z, gb = 0.0035 + 0.0045 * tP.w * tP.w, en = max( gb, z * zPik * 1.7 ); vK = position.xy * 2.0; mv.xy += position.xy * en; vDerin = z; gl_Position = projectionMatrix * mv;
	float on = max( dot( normalize( p - cameraPosition ), zGunesD ), 0.0 ), u = length( p - cameraPosition );
	vI = vec4( zGunesR * 0.32 * gunesVar( p, 0.02 ) * ( 0.30 + 2.6 * on * on * on ) * mix( 0.14, 1.0, icerde( p ) ) * min( 1.0, gb * gb / ( en * en ) * 3.0 ) * smoothstep( 0.35, 1.0, z ) * ( 1.0 - smoothstep( 3.2, 4.5, u ) ) * ( 0.55 + 0.45 * sin( t * 1.7 + f * 9.0 ) ), 0.0 );
	if ( dot( vI.rgb, vec3( 1.0 ) ) < 0.004 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, /* glsl */`void main() { float r = 1.0 - length( vK ); if ( r <= 0.0 ) discard; gl_FragColor = vec4( vI.rgb * vec3( 1.0, 0.93, 0.82 ) * smoothstep( 0.0, 0.6, r ) * yumusat( vDerin, 0.02 ), 0.0 ); SON }`);
    yagM = gezginKur(2600, { zYag }, /* glsl */`
uniform float zYag;
void main() {
	vec3 ku = vec3( 15.0, 12.0, 15.0 ), k = cameraPosition - vec3( 7.5, 5.2, 7.5 ), v = vec3( 0.10 + 0.05 * tP.w, - 1.0, 0.06 ) * ( 8.0 + 2.8 * tP.w ), p = mod( tP.xyz * ku + v * zZaman - k, ku ) + k;
	vec3 a = ( viewMatrix * vec4( p, 1.0 ) ).xyz, b = ( viewMatrix * vec4( p - v * 0.021, 1.0 ) ).xyz, m = mix( a, b, position.y + 0.5 ), yan = cross( b - a, m ); yan /= max( length( yan ), 1e-5 ); float en = max( 0.0030, - m.z * zPik * 1.1 ); m += yan * position.x * en;
	vK = position.xy * 2.0; vDerin = - m.z; gl_Position = projectionMatrix * vec4( m, 1.0 ); float u = length( p - cameraPosition );
	float al = 0.40 * min( 1.0, 0.0030 / en * 1.5 ) * smoothstep( 0.5, 1.6, u ) * ( 1.0 - smoothstep( 5.5, 7.6, length( p.xz - cameraPosition.xz ) ) ) * step( tP.w, zYag * 1.05 ) * step( ortu( p.xz ), p.y );
	vI = vec4( cevreIsik( p ) * 1.25 + zGunesR * 0.05, al ); if ( al < 0.003 || p.y < 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, /* glsl */`void main() { float al = vI.a * ( 1.0 - vK.x * vK.x ) * smoothstep( 1.0, 0.2, abs( vK.y ) ) * yumusat( vDerin, 0.05 ); gl_FragColor = vec4( vI.rgb * al, al * 0.55 ); SON }`);
    sicM = gezginKur(560, { zYag }, /* glsl */`
uniform float zYag;
void main() {      // sıçrama: yeri dünyada sabittir, her vuruşta başka noktaya geçer
	float T = zZaman * ( 2.1 + tP.w ) + tP.z * 17.0, n = floor( T ), f = fract( T ); vec2 h = fract( sin( vec2( n * 12.9898 + tP.x * 311.7, n * 78.233 + tP.y * 183.3 ) ) * 43758.5453 ) * 18.0, k = cameraPosition.xz - 9.0, q = mod( h - k, 18.0 ) + k;
	float o = ortu( q ), y = o > 0.0 && cameraPosition.y > o - 0.2 ? o - 0.01 : 0.01, gor = o > 0.0 && cameraPosition.y <= o - 0.2 ? 0.0 : 1.0; vec4 mv = viewMatrix * vec4( q.x, y, q.y, 1.0 ); float z = - mv.z, b = 0.055 + 0.030 * tP.w; vec3 yu = ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz;
	mv.xyz += vec3( position.x * b, 0.0, 0.0 ) + yu * ( position.y + 0.5 ) * b; vK = vec2( position.x * 2.0, position.y + 0.5 ); vDerin = z; gl_Position = projectionMatrix * mv; float al = gor * step( tP.w, zYag ) * ( 1.0 - smoothstep( 6.0, 8.8, length( q - cameraPosition.xz ) ) ) * smoothstep( 0.4, 1.0, z );
	vI = vec4( cevreIsik( vec3( q.x, y + 0.1, q.y ) ) * 1.3 + zGunesR * 0.05, f ); vI.rgb *= al; if ( al < 0.004 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, /* glsl */`void main() { float f = vI.a * 2.4, s = 0.0; if ( f > 1.0 ) discard; for ( float i = - 3.0; i < 3.5; i ++ ) { float t = fract( sin( i * 91.7 + floor( vDerin * 3.0 ) ) * 437.5 ), x = i * 0.30 + ( t - 0.5 ) * 0.3; vec2 p = vec2( x * f, ( 1.6 + 1.7 * t ) * f * ( 1.0 - f ) ); s += ( 1.0 - smoothstep( 0.02, 0.06 + 0.03 * t, length( ( vK - p ) * vec2( 1.0, 0.6 ) ) ) ) * 0.8; } s += ( 1.0 - smoothstep( 0.02, 0.10, abs( length( vK * vec2( 1.0, 4.2 ) ) - f * 0.95 ) ) ) * 0.75; s = min( s, 1.0 ) * ( 1.0 - f ); if ( s < 0.02 ) discard; gl_FragColor = vec4( vI.rgb * s * 0.75, s * 0.30 * step( 0.0001, vI.r ) ); SON }`);
    bocM = gezginKur(170, { zBoc }, /* glsl */`
uniform float zBoc;
void main() {      // ateş böceği: alçaktan süzülür, yavaş yavaş yanıp söner
	float t = zZaman, f = tP.w * 6.283; vec3 ku = vec3( 34.0, 1.0, 34.0 ), k = vec3( cameraPosition.x - 17.0, 0.0, cameraPosition.z - 17.0 ), p = tP.xyz * ku + vec3( sin( t * 0.23 + f ) * 1.7 + sin( t * 0.61 + f * 3.0 ) * 0.5, 0.0, cos( t * 0.19 + f * 2.0 ) * 1.7 + sin( t * 0.53 + f * 5.0 ) * 0.5 ); p.xz = mod( p.xz - k.xz, 34.0 ) + k.xz; p.y = 0.30 + tP.y * 1.6 + sin( t * 0.7 + f * 4.0 ) * 0.22;
	float ya = pow( max( 0.0, sin( t * ( 0.8 + 0.5 * tP.y ) + f * 11.0 ) ), 5.0 ) * zBoc * step( ortu( p.xz ), 0.0 ) * ( 1.0 - smoothstep( 13.0, 17.0, length( p.xz - cameraPosition.xz ) ) ); vec4 mv = viewMatrix * vec4( p, 1.0 ); float z = - mv.z, en = max( 0.20, z * zPik * 9.0 );
	vK = position.xy * 2.0; mv.xy += position.xy * en; vDerin = z; gl_Position = projectionMatrix * mv; vI = vec4( vec3( 0.62, 1.0, 0.16 ) * ya * 3.4 * min( 1.0, 0.20 / en * 1.8 ) * smoothstep( 0.3, 1.0, z ), 0.0 ); if ( ya < 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, /* glsl */`void main() { float r = length( vK ); if ( r > 1.0 ) discard; float s = exp( - r * r * 170.0 ) * 3.2 + exp( - r * r * 9.0 ) * 0.17 * ( 1.0 - r ); gl_FragColor = vec4( vI.rgb * s * yumusat( vDerin, 0.03 ), 0.0 ); SON }`);
    ariM = gezginKur(68, { zKov: { value: [[-33.6, 1.0, 31.9], [27.6, 1.1, 25.6], [12.4, 1.0, 21.4], [-29.0, 1.2, 12.9]].map(q => new T.Vector3(...q)) } }, /* glsl */`
uniform vec3 zKov[ 4 ];
void main() {      // arılar: kovanın ağzında ve çiçeklere giderken
	vec3 m = zKov[ int( mod( tP.w * 97.0, 4.0 ) ) ]; float t = zZaman * ( 1.4 + tP.x * 1.5 ), f = tP.y * 40.0, u = 0.35 + 1.5 * tP.z * tP.z; vec3 p = m + vec3( 0.45 + sin( t * 1.3 + f ) * u + sin( t * 4.1 + f * 2.0 ) * 0.10, sin( t * 1.9 + f * 1.7 ) * 0.38 + sin( t * 5.3 + f ) * 0.06, cos( t * 1.1 + f * 1.3 ) * u + cos( t * 3.7 + f ) * 0.10 );
	vec4 mv = viewMatrix * vec4( p, 1.0 ); float z = - mv.z, en = max( 0.026, z * zPik * 1.6 ); vK = position.xy * 2.0; mv.xy += position.xy * en; vDerin = z; gl_Position = projectionMatrix * mv; vI = vec4( zGunesR * 0.32 * gunesVar( p, 0.02 ) + cevreIsik( p ), min( 1.0, 0.026 / en * 1.4 ) * ( 1.0 - smoothstep( 14.0, 22.0, z ) ) ); if ( vI.a < 0.02 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`, /* glsl */`void main() { vec2 q = vK; float g = 1.0 - smoothstep( 0.34, 0.50, length( q * vec2( 0.8, 1.5 ) ) ), k = ( 1.0 - smoothstep( 0.5, 0.9, length( ( q - vec2( 0.0, 0.42 ) ) * vec2( 0.9, 1.6 ) ) ) ) * 0.35, ci = step( 0.0, sin( q.x * 11.0 ) ), al = max( g, k ) * vI.a * yumusat( vDerin, 0.02 ); if ( al < 0.02 ) discard; vec3 c = mix( vec3( 0.75, 0.78, 0.80 ), mix( vec3( 0.045, 0.028, 0.015 ), vec3( 0.62, 0.36, 0.06 ), ci ), g ); gl_FragColor = vec4( c * vI.rgb * al, al ); SON }`);
  }

  // ================= 7) Kısa ışık çakmaları (ışık sayısı hiç değişmez) =================
  const lamba = [], cak = [{ t: 9, sure: 1 }, { t: 9, sure: 1 }]; let cakSon = 0;
  function isikKur() { for (let i = 0; i < (Gorsel.kalite === 'ultra' ? 2 : 1); i++) { const l = new T.PointLight(0xffffff, 0, 12, 2); l.position.set(0, -90, 0); ana.add(l); lamba.push(l); } }
  function cakma(x, y, z, r, g, b, guc, sure, menzil = 11) { const n = Math.max(1, lamba.length), c = cak[cakSon % n]; cakSon++; c.x = x; c.y = y; c.z = z; c.r = r; c.g = g; c.b = b; c.guc = guc; c.sure = sure; c.m = menzil; c.t = 0; }
  function isikYurut(dt) {
    for (let i = 0; i < lamba.length; i++) { const l = lamba[i], c = cak[i], q = ISIK2.value[i], r = ISIKR.value[i]; if (c.t >= c.sure) { if (l.intensity) { l.intensity = 0; l.position.y = -90; r.set(0, 0, 0); q.set(0, -99, 0, 1); } continue; } const k = 1 - c.t / c.sure, g = c.guc * k * k * k; c.t += dt; l.position.set(c.x, c.y, c.z); l.color.setRGB(c.r, c.g, c.b); l.intensity = g; l.distance = c.m; q.set(c.x, c.y, c.z, c.m); r.set(c.r * g, c.g * g, c.b * g); }
  }

  // ================= 8) Çiftenin atışı ve saçmanın çarpması =================
  const BARUT = [0.76, 0.755, 0.74], TOPRAK = [0.50, 0.385, 0.255], KIV = [15, 7, 2], bekleyen = [];
  // { o, d: nokta ve yön, hedef: { x, y, z, renk } vurulan sansar }
  function atis(p) {
    if (!hazir) return; const o = p.o, d = p.d, l = Math.hypot(d.x, d.y, d.z) || 1, dx = d.x / l, dy = d.y / l, dz = d.z / l, yt = Math.hypot(dx, dz) || 1, sx = -dz / yt, sz = dx / yt, x = o.x, y = o.y, z = o.z, ku = Math.hypot(x - kamP.x, y - kamP.y, z - kamP.z), q = PC() * (ku > 45 ? 0.6 : 1), b = rs(1.2, 1.0), gk = 1 - 0.45 * gece;
    ekle(NAMLU, x, y, z, dx, dy, dz, { renk: [1, 0.84, 0.62], a: 3.6 * gk, b0: 0.26 * b, b1: 0.52 * b, omur: 0.085, uz: 0.92 * b }); ekle(NAMLU, x, y, z, dx + rn(0.14), dy + rn(0.10), dz + rn(0.14), { renk: [1, 0.78, 0.50], a: 2.6 * gk, b0: 0.28 * b, b1: 0.42 * b, omur: 0.065, uz: 0.54 * b });
    ekle(YILDIZ, x + dx * 0.10, y + dy * 0.10, z + dz * 0.10, 0, 0, 0, { renk: [1, 0.86, 0.66], a: 3 * gk, b0: 0.34 * b, b1: 0.66 * b, omur: 0.07, dh: 0 });
    for (let i = Math.round(26 * q); i > 0; i--) { const v = rs(17, 3); ekle(KIVILCIM, x + dx * 0.1, y + dy * 0.1, z + dz * 0.1, dx * v + rn(2.6), dy * v + rn(2.2), dz * v + rn(2.6), { renk: KIV, b0: 0.007, b1: 0.002, omur: rs(0.36, 0.08), dir: 8, g: 0.6, uz: 0.010 }); }
    cakma(x + dx * 0.4, y + dy * 0.4 + 0.05, z + dz * 0.4, 1, 0.58, 0.24, gece > 0.5 ? 46 : 60, 0.12, 15);
    // barut dumanı: önce fışkırır, sonra asılı kalıp rüzgârla dağılır (kimseyi saklayacak kadar koyu değil)
    for (let i = Math.round(15 * q); i > 0; i--) { const v = rs(17, 1.2), t = rs(0.22); ekle(DUMAN, x + dx * t, y + dy * t, z + dz * t, dx * v + rn(1.1), dy * v + rn(0.9) + 0.2, dz * v + rn(1.1), { renk: BARUT, a: rs(0.34, 0.18), b0: rs(0.28, 0.13), b1: rs(1.25, 0.65) * (0.6 + v * 0.035), omur: rs(1.5, 0.6), dir: 6.2, g: -0.025, ruz: 0.5, gir: 0.03, dh: rn(1.2) }); }
    for (let i = Math.round(5 * q); i > 0; i--) { const t = rs(2.2, 0.3); ekle(DUMAN, x + dx * t + rn(0.16), y + dy * t + rn(0.12) + 0.03, z + dz * t + rn(0.16), dx * 0.5 + rn(0.25), rs(0.26, 0.08), dz * 0.5 + rn(0.25), { renk: BARUT, a: rs(0.12, 0.07), b0: rs(0.45, 0.25), b1: rs(2.2, 1.3), omur: rs(3.4, 2.0), dir: 1.1, g: -0.02, ruz: 0.7, gir: 0.22, dh: rn(0.4) }); }
    // saçmalar: her biri kendi yoluna gider, duvarda, masada, kabakta ayrı ayrı patlar
    const n = 9; for (let i = 0; i < n; i++) {
      const a = i * 2.4, u = i ? 0.012 + 0.030 * Math.sqrt(i / n) : 0, ex = sx * Math.cos(a) * u, ey = Math.sin(a) * u, ez = sz * Math.cos(a) * u; let vx = dx + ex, vy = dy + ey, vz = dz + ez; const L = Math.hypot(vx, vy, vz); vx /= L; vy /= L; vz /= L;
      if (p.hedef && i < 5) { if (!i) { const h = p.hedef, uz = Math.hypot(h.x - x, h.y - y, h.z - z); bekleyen.push({ t: uz / 300, h: { x: h.x, y: h.y, z: h.z, nx: -vx, ny: 0.15, nz: -vz, tur: 'tuy', renk: h.renk }, dx: vx, dy: vy, dz: vz, k: 1 }); } continue; }
      const r = Fizik.isin(x, y, z, vx, vy, vz, 44), h = r ? { t: r.t, x: r.x, y: r.y, z: r.z, nx: r.nx, ny: r.ny, nz: r.nz, tur: r.tur } : null, e = OY()?.sacma(x, y, z, vx, vy, vz, h ? h.t : 44);
      if (e) { bekleyen.push({ t: e.t / 300, h: { ...e }, dx: vx, dy: vy, dz: vz, k: 0.55, cisim: e.B }); continue; } const uz = h ? h.t : 44; if (i < 4 && uz > 2) ekle(IZ, x + vx * 0.9, y + vy * 0.9, z + vz * 0.9, vx, vy, vz, { renk: [0.85, 0.85, 0.84], a: 0.05, b0: 0.006, b1: 0.04, omur: 0.32, uz: uz - 1, dh: 0 });
      if (h) bekleyen.push({ t: Math.min(0.16, uz / 300), h, dx: vx, dy: vy, dz: vz, k: i ? 0.42 : 0.75, sessiz: i > 1 });
    }
  }
  const UNLU = { cim: 1, toprak: 1 };
  // Çarpma: yüzeyin cinsine göre kıymık, taş tozu, kıvılcım, cam… k: büyüklük (0-1)
  function vurus(h, dx, dy, dz, k = 1, sessiz) {
    if (!hazir) return; const { x, y, z, nx, ny, nz } = h, ku = Math.hypot(x - kamP.x, y - kamP.y, z - kamP.z), q = PC() * (ku > 45 ? 0.6 : 1) * k, bk = 0.55 + 0.45 * k, S = (ad, g = 1) => sessiz || ses(ad, x, y, z, g * (0.5 + 0.5 * k));
    const toz = (n, renk, a, b1, hz, om = 1.2, yk = 0) => { for (let i = Math.round(n * q + 0.4); i > 0; i--) { const v = rs(hz * 2.6, hz * 0.3), t = 1 - v / (hz * 3); ekle(i & 1 ? DUMAN : TOZ, x + nx * 0.02, y + ny * 0.02, z + nz * 0.02, nx * v + rn(hz * 0.75) * (0.4 + t), ny * v + rn(hz * 0.6) * (0.4 + t) + yk, nz * v + rn(hz * 0.75) * (0.4 + t), { renk, a: rs(a * 1.15, a * 0.55), b0: rs(0.045, 0.02), b1: rs(b1, b1 * 0.4) * (0.65 + 0.6 * t) * bk, omur: rs(om * 1.4, om * 0.5), dir: 12, g: 0.03, ruz: 0.8, gir: 0.02, dh: rn(1.5) }); } };
    const kiv = (n, hz, om = 0.4) => { const c = dx * nx + dy * ny + dz * nz, rx = dx - 2 * nx * c, ry = dy - 2 * ny * c, rz = dz - 2 * nz * c; for (let i = Math.round(n * q); i > 0; i--) { const v = rs(hz, hz * 0.2); ekle(KIVILCIM, x + nx * 0.01, y + ny * 0.01, z + nz * 0.01, (rx * 0.6 + nx * 0.4) * v + rn(hz * 0.35), (ry * 0.6 + ny * 0.4) * v + rn(hz * 0.35), (rz * 0.6 + nz * 0.4) * v + rn(hz * 0.35), { renk: KIV, b0: 0.007, b1: 0.003, omur: rs(om, om * 0.3), dir: 2.2, g: 0.9, uz: 0.020 }); } };
    const kiymik = (n, renk, b, hz) => { for (let i = Math.round(n * q + 0.4); i > 0; i--) ekle(KIYMIK, x + nx * 0.02, y, z + nz * 0.02, nx * rs(hz) + rn(hz * 0.5), ny * rs(hz) + rs(hz * 0.6, -0.2), nz * rs(hz) + rn(hz * 0.5), { renk: renk.map(c => c * rs(1.2, 0.8)), b0: b * rs(1.4, 0.6), omur: rs(6, 3), dir: 2.6, g: 0.55, ruz: 0.6, dh: rn(16) }); };
    const delik = (c, b, om, don = rs(6.283)) => izKoy(c === H.toprak ? 'cukur' : 'delik', c, x, y, z, nx, ny, nz, don, b * (0.45 + 0.55 * k), om);
    switch (h.tur) {
      case 'tuy': { const r = h.renk || [0.30, 0.20, 0.13]; toz(7, [0.42, 0.36, 0.30], 0.34, 0.6, 1.5, 0.8); tuy(x, y, z, 26, r, nx, nz); S('kumas', 0.8); break; }
      case 'tahta': case 'agac': { const ag = h.tur === 'agac', r = ag ? [0.30, 0.21, 0.14] : [0.58, 0.41, 0.25]; kirinti(x, y, z, 9 * q, { renk: r, boy: 0.013, hiz: 3.2, nx, ny, nz, uzun: 1 }); kiymik(12, r.map(c => c * 1.25), 0.050, 3); toz(8, ag ? [0.38, 0.30, 0.22] : [0.60, 0.48, 0.34], 0.60, 0.6, 2.4); delik(H.tahta, ag ? 0.15 : 0.20, 45, Math.abs(ny) > 0.5 ? rs(6) : ag ? rn(0.1) : PI / 2 + rn(0.08)); S('tahta'); break; }
      case 'tas': kirinti(x, y, z, 8 * q, { renk: [0.46, 0.42, 0.36], boy: 0.013, hiz: 3.4, nx, ny, nz }); kiv(7, 7, 0.28); toz(11, [0.60, 0.57, 0.52], 0.70, 0.75, 2.8); delik(H.tas, 0.15, 45); if (Math.random() < 0.35 * k) sekme(x, y, z, nx, ny, nz, dx, dy, dz); S('tas'); break;
      case 'siva': case 'kerpic': kirinti(x, y, z, 9 * q, { renk: [0.62, 0.56, 0.46], boy: 0.015, hiz: 2.4, nx, ny, nz }); toz(14, [0.78, 0.72, 0.62], 0.75, 1.0, 2.6, 1.5); delik(H.siva, 0.20, 45); S('tas', 0.8); break;
      case 'metal': kiv(20, 9, 0.5); if (k > 0.5) cakma(x + nx * 0.1, y + 0.05, z + nz * 0.1, 1, 0.7, 0.4, 5, 0.06, 5); toz(2, [0.5, 0.5, 0.5], 0.25, 0.3, 1.5, 0.6); delik(H.metal, 0.07, 45); sekme(x, y, z, nx, ny, nz, dx, dy, dz); S('metal'); break;
      case 'cam': kirinti(x, y, z, 14 * q, { renk: [0.62, 0.74, 0.72], boy: 0.011, hiz: 2.6, nx, ny, nz, yassi: 1 }); for (let i = Math.round(9 * q); i > 0; i--) ekle(PIRIL, x + rn(0.12), y + rn(0.12), z + rn(0.12), nx * rs(1.6) + rn(0.7), rs(0.6, -1.2), nz * rs(1.6) + rn(0.7), { renk: [1.6, 1.8, 1.8], a: 0.6 * (1 - 0.7 * gece), b0: 0.06, b1: 0.03, omur: rs(0.5, 0.15), dir: 1, g: 0.8 }); delik(H.cam, 0.36, 60); S('cam'); break;
      case 'kil': kirinti(x, y, z, 10 * q, { renk: [0.56, 0.31, 0.19], boy: 0.015, hiz: 2.6, nx, ny, nz, yassi: 1 }); toz(7, [0.62, 0.42, 0.30], 0.5, 0.6, 2, 1); S('canak'); break;
      case 'kabak': { for (let i = Math.round(16 * q); i > 0; i--) ekle(DAMLA, x, y, z, nx * rs(2.5) + rn(1.4), rs(2.4, 0.2), nz * rs(2.5) + rn(1.4), { renk: [0.78, 0.36, 0.06], a: 0.95, b0: rs(0.03, 0.012), omur: 1.5, dir: 0.6, g: 1, uz: 0.006 }); kirinti(x, y, z, 8 * q, { renk: [0.75, 0.34, 0.07], boy: 0.022, hiz: 2.4, nx, ny, nz }); S('kumas', 0.9); break; }
      case 'yaprak': for (let i = Math.round(12 * q); i > 0; i--) ekle(YAPRAK, x + rn(0.3), y + rn(0.3), z + rn(0.3), dx * rs(1.5) + rn(0.8), rs(0.8, -0.4), dz * rs(1.5) + rn(0.8), { renk: [0.16 * rs(1.3, 0.8), 0.22 * rs(1.2, 0.8), 0.06], b0: rs(0.07, 0.04), omur: rs(9, 6), dir: 2.4, g: 0.20, ruz: 0.9, dh: rn(5) }); S('yaprak'); break;
      case 'saman': kiymik(16, [0.70, 0.56, 0.27], 0.07, 2); toz(5, [0.66, 0.55, 0.36], 0.32, 0.6, 1.8); S('kumas'); break;
      case 'lastik': toz(3, [0.25, 0.24, 0.23], 0.3, 0.4, 1.5, 0.7); S('kumas'); break;
      case 'kumas': toz(6, [0.60, 0.54, 0.44], 0.34, 0.6, 1.7, 0.9); for (let i = Math.round(9 * q); i > 0; i--) ekle(YAPRAK, x, y, z, nx * rs(1.4) + rn(0.6), rs(1.2), nz * rs(1.4) + rn(0.6), { renk: [0.80, 0.77, 0.70], b0: rs(0.035, 0.015), omur: rs(7, 4), dir: 4, g: 0.09, ruz: 0.7, dh: rn(4) }); delik(H.duz, 0.08, 45); S('kumas'); break;
      default: {      // toprak ve çim: yukarı fışkıran toprak, geriye küçük çukur
        const cm = h.tur === 'cim'; for (let i = Math.round(16 * q + 0.5); i > 0; i--) { const v = rs(7.5, 0.8), t = 1 - v / 10; ekle(i % 3 ? DUMAN : TOZ, x, y + 0.02, z, dx * 0.9 + rn(1.9) * (0.25 + t), v, dz * 0.9 + rn(1.9) * (0.25 + t), { renk: TOPRAK, a: rs(0.46, 0.20), b0: rs(0.07, 0.03), b1: rs(1.15, 0.4) * (0.55 + 0.75 * t) * bk, omur: rs(1.5, 0.5), dir: 5, g: 0.20, ruz: 0.7, gir: 0.02, dh: rn(1.4) }); }
        kiymik(10, cm ? [0.20, 0.25, 0.09] : [0.42, 0.31, 0.20], cm ? 0.045 : 0.022, 3.8); kirinti(x, y + 0.02, z, 14 * q, { renk: [0.30, 0.225, 0.145], boy: 0.013, hiz: 3.2, nx: dx * 0.3, ny: 0.9, nz: dz * 0.3, omur: 6 }); delik(H.toprak, 0.30, 50); S('toprak');
      }
    }
  }
  function sekme(x, y, z, nx, ny, nz, dx, dy, dz) {      // seken saçma: kısa parlak çizgi + vınlama
    const n = dx * nx + dy * ny + dz * nz, rx = dx - 1.7 * nx * n + rn(0.25), ry = dy - 1.7 * ny * n + rs(0.35), rz = dz - 1.7 * nz * n + rn(0.25); ekle(KIVILCIM, x + nx * 0.03, y + 0.02, z + nz * 0.03, rx * 30, ry * 30, rz * 30, { renk: [22, 11, 4], b0: 0.010, b1: 0.004, omur: 0.26, dir: 0.6, g: 1, uz: 0.03 }); ses('sekme', x, y, z, 0.7);
  }
  // Havada uçuşan tüy tutamları (vurulan, kapılan sansar)
  function tuy(x, y, z, n = 14, renk = [0.30, 0.20, 0.13], nx = 0, nz = 0) { if (!hazir) return; for (let i = Math.round(n * PC()); i > 0; i--) { const t = rs(1.5, 0.7); ekle(i % 3 ? KIYMIK : YAPRAK, x + rn(0.12), y + rn(0.10), z + rn(0.12), nx * rs(1.6) + rn(1.2), rs(1.7, 0.2), nz * rs(1.6) + rn(1.2), { renk: renk.map(c => c * t), a: 0.85, b0: rs(0.05, 0.022), omur: rs(5, 2.5), dir: 4.2, g: 0.075, ruz: 0.8, dh: rn(5) }); } }

  // ================= 9) Yürüyenlerin bıraktıkları =================
  // Sansar ve köpek koşarken her adımda (hayvan.js çağırır): toz, pati izi; yağmurda su sıçraması
  function adimTozu(x, y, z, a) {
    if (!hazir) return; const t = Fizik.zeminTur(x, z, y), yon = a?.hyon ?? 0, s = Math.sin(yon), c = Math.cos(yon), kop = a?.tip === 'kopek' || a?.kopek, isl = yagmur > 0.3 && acikMi(x, y + 0.2, z);
    if (a && a.yag > 0) izKoy('ayak', H.yag, x, y, z, 0, 1, 0, -yon, 0.09, 26); else if (t === 'toprak' || t === 'cim' && isl) izKoy('ayak', kop ? H.kopek : H.pati, x, y, z, 0, 1, 0, -yon + rn(0.12), kop ? 0.115 : 0.080, 60, x * 7 % 1 > 0); else if (a && a.islak > 0.25 && t !== 'cim') izKoy('ayak', kop ? H.kopek : H.pati, x, y, z, 0, 1, 0, -yon, kop ? 0.115 : 0.080, 14);
    if (isl) { su(x, y + 0.03, z, 4, { hiz: 0.9 }); return; } if (t !== 'toprak' && t !== 'cim' && t !== 'saman') return; const k = t === 'cim' ? 0.45 : 1;
    for (let i = 0; i < 2; i++) ekle(TOZ, x - s * 0.08 + rn(0.05), y + 0.03, z - c * 0.08 + rn(0.05), -s * 0.45 + rn(0.25), rs(0.42, 0.14), -c * 0.45 + rn(0.25), { renk: TOPRAK, a: rs(0.34, 0.18) * k, b0: 0.05, b1: rs(0.42, 0.22), omur: rs(0.95, 0.5), dir: 3, g: 0.01, ruz: 0.6, gir: 0.05 });
    if (t === 'cim' && Math.random() < 0.35) ekle(KIYMIK, x, y + 0.03, z, -s * 0.8 + rn(0.5), rs(1.3, 0.5), -c * 0.8 + rn(0.5), { renk: [0.20, 0.25, 0.09], b0: rs(0.045, 0.025), omur: rs(4, 2), dir: 2.6, g: 0.5, dh: rn(12) });
  }
  // Çiftçinin adımı (insan.js çağırır): bot izi, toz, su
  let solAyak = 0;
  function botAdimi(x, y, z, yon, v = 3) {
    if (!hazir) return; const t = Fizik.zeminTur(x, z, y), s = Math.sin(yon), c = Math.cos(yon), isl = yagmur > 0.3 && acikMi(x, y + 0.2, z); solAyak ^= 1; if (t === 'toprak' || t === 'cim' && isl) izKoy('ayak', H.bot, x, y, z, 0, 1, 0, -yon + rn(0.05), 0.33, 60, solAyak);
    if (isl) { su(x, y + 0.03, z, 9, { hiz: 1.4 }); return; } if (t === 'toprak' || t === 'cim' || t === 'saman') { const k = t === 'cim' ? 0.5 : 1; for (let i = v > 3 ? 3 : 2; i > 0; i--) ekle(TOZ, x - s * 0.1 + rn(0.07), y + 0.03, z - c * 0.1 + rn(0.07), -s * 0.5 + rn(0.3), rs(0.45, 0.15), -c * 0.5 + rn(0.3), { renk: TOPRAK, a: rs(0.36, 0.2) * k, b0: 0.07, b1: rs(0.55, 0.3), omur: rs(1.1, 0.6), dir: 3, g: 0.01, ruz: 0.6, gir: 0.05 }); }
  }
  // Yere inen, düşen: çevreye yayılan alçak toz
  function dusme(x, y, z, r = 0.6) { if (!hazir) return; const t = UNLU[Fizik.zeminTur(x, z, y)]; for (let i = Math.round((t ? 16 : 7) * PC()); i > 0; i--) { const a = rs(6.283), v = rs(1.7, 0.5); ekle(TOZ, x + Math.cos(a) * r * rs(1, 0.3), y + 0.06, z + Math.sin(a) * r * rs(1, 0.3), Math.cos(a) * v, rs(0.5, 0.1), Math.sin(a) * v, { renk: t ? TOPRAK : [0.5, 0.45, 0.38], a: (t ? 0.45 : 0.22) * rs(1, 0.6), b0: 0.14, b1: rs(1.1, 0.6), omur: rs(1.8, 0.9), dir: 3, g: 0.01, ruz: 0.7, gir: 0.05 }); } }

  // ================= 10) Sansarların yetenekleri =================
  // Gölge erirken / belirirken: gövdesinden kopan koyu duman, burnundan kuyruğuna doğru ilerler (hayvan.js çağırır)
  function golge(a, dt) {
    if (!hazir) return; a.duT = (a.duT || 0) + dt * 90 * (0.4 + 0.6 * PC()); const s = Math.sin(a.hyon), c = Math.cos(a.hyon), on = kis((a.kayip * 1.9 - 0.5) / 0.9, 0, 1), z0 = 0.60 - 1.30 * on;
    while (a.duT > 1) { a.duT--; const u = z0 + rn(0.13), ya = rn(0.09), y = a.hy + rs(0.36, 0.08), x = a.hx + s * u + c * ya, z = a.hz + c * u - s * ya, ac = rs(6.283); if (Math.random() < 0.8) ekle(DUMAN, x, y, z, Math.cos(ac) * 0.22 - s * 0.35, rs(0.62, 0.12), Math.sin(ac) * 0.22 - c * 0.35, { renk: [0.045, 0.042, 0.055], a: rs(0.62, 0.3), b0: rs(0.09, 0.04), b1: rs(0.46, 0.2), omur: rs(1.5, 0.6), dir: 1.8, g: -0.025, ruz: 0.35, gir: 0.05, dh: rn(2.2) }); else ekle(KIYMIK, x, y, z, rn(0.6), rs(1.1, 0.2), rn(0.6), { renk: [0.03, 0.028, 0.035], b0: rs(0.035, 0.015), omur: rs(1.6, 0.7), dir: 3, g: -0.04, ruz: 0.5, dh: rn(8) }); }
  }
  const FISEK = [[[16, 3, 2], [16, 9, 2]], [[3, 13, 4], [14, 14, 6]], [[3, 6, 18], [12, 12, 16]], [[15, 3, 14], [16, 12, 4]], [[16, 7, 1.5], [16, 15, 9]]];
  // Uçan fişeğin kuyruğu: her karede çağrılır
  function fisekIz(x, y, z, vx, vy, vz, dt) {
    if (!hazir) return; const n = dt * 130 * PC(); for (let i = Math.floor(n + Math.random()); i > 0; i--) { const t = rs(dt); ekle(KIVILCIM, x - vx * t, y - vy * t, z - vz * t, vx * 0.15 + rn(1.3), vy * 0.15 - rs(3, 1), vz * 0.15 + rn(1.3), { renk: [16, 9, 3], b0: 0.009, b1: 0.003, omur: rs(0.6, 0.2), dir: 2.4, g: 0.5, uz: 0.014 }); }
    for (let i = Math.floor(n * 0.24 + Math.random()); i > 0; i--) { const t = rs(dt); ekle(DUMAN, x - vx * t, y - vy * t - 0.08, z - vz * t, rn(0.4), -0.3 + rn(0.3), rn(0.4), { renk: [0.72, 0.71, 0.69], a: rs(0.30, 0.16), b0: 0.07, b1: rs(0.70, 0.35), omur: rs(1.9, 0.9), dir: 1.6, g: -0.012, ruz: 0.6, gir: 0.04, dh: rn(1) }); }
    ekle(ALEV, x, y - 0.06, z, vx * 0.4, vy * 0.4 - 1.5, vz * 0.4, { renk: [1, 0.9, 0.7], a: 0.8, b0: 0.11, b1: 0.04, omur: 0.09, dir: 2 }); ekle(PARILTI, x - vx * 0.02, y, z - vz * 0.02, vx, vy, vz, { renk: [7, 3.6, 1.2], b0: 0.55, b1: 0.35, omur: 0.05, dh: 0 });
  }
  // Fişek ateşlenir: kıvılcım yağmuru + yerden kalkan duman
  function fisekKalk(x, y, z) { if (!hazir) return; cakma(x, y + 0.25, z, 1, 0.62, 0.28, 26, 0.35, 9); for (let i = Math.round(46 * PC()); i > 0; i--) { const a = rs(6.283), v = rs(5, 1.5); ekle(KIVILCIM, x, y + 0.12, z, Math.cos(a) * v, rs(1.8, 0.1), Math.sin(a) * v, { renk: [16, 9, 3], b0: 0.009, b1: 0.003, omur: rs(0.7, 0.25), dir: 2.6, g: 0.8, uz: 0.016 }); } for (let i = Math.round(12 * PC()); i > 0; i--) { const a = rs(6.283), v = rs(2.2, 0.6); ekle(DUMAN, x, y - 0.16, z, Math.cos(a) * v, rs(0.3, 0.02), Math.sin(a) * v, { renk: [0.74, 0.73, 0.71], a: rs(0.30, 0.16), b0: 0.10, b1: rs(0.75, 0.4), omur: rs(1.6, 0.8), dir: 2.8, g: -0.01, ruz: 0.6, gir: 0.03, dh: rn(1) }); } izKoy('cukur', H.yanik, x, y, z, 0, 1, 0, rs(6), 0.7, 70); }
  // Havai fişeğin patlaması: önce parlak çekirdek, sonra renkli çiçek, ardından çıtır çıtır küçük patlamalar
  function havaiFisek(x, y, z, no = Math.random() * 5 | 0, guc = 1) {
    if (!hazir) return; const [r1, r2] = FISEK[no % 5], q = PC(), n = Math.round(150 * q * guc), top = Math.max(...r1); ekle(PARILTI, x, y, z, 0, 0, 0, { renk: [8, 7.4, 6.4], b0: 1.2, b1: 3.4, omur: 0.18, dh: 0 }); cakma(x, y, z, r1[0] / top, r1[1] / top, r1[2] / top, 70 * guc, 0.5, 20);
    for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, k = Math.sqrt(1 - u * u), v = (i % 3 ? 11.5 : 7) * guc * rs(1.06, 0.94); ekle(KIVILCIM, x, y, z, Math.cos(a) * k * v, u * v + 1, Math.sin(a) * k * v, { renk: i % 3 ? r1 : r2, b0: 0.022, b1: 0.006, omur: rs(1.7, 1.0), dir: 2.1, g: 0.30, uz: 0.020 }); }
    for (let i = Math.round(20 * q); i > 0; i--) { const a = rs(6.283), v = rs(5, 1); ekle(DUMAN, x, y, z, Math.cos(a) * v, rn(v * 0.7), Math.sin(a) * v, { renk: [0.70, 0.69, 0.68], a: rs(0.5, 0.28), b0: 0.3, b1: rs(2.4, 1.3), omur: rs(4, 2), dir: 2.6, g: -0.008, ruz: 0.7, gir: 0.04, dh: rn(0.8) }); }
    for (let i = 0; i < Math.round(14 * q); i++) { const a = rs(6.283), b = rs(1, -0.6), u = rs(3.4, 1.6); bekleyen.push({ t: rs(1.3, 0.55), f: () => { const X1 = x + Math.cos(a) * u, Y1 = y + b * u, Z1 = z + Math.sin(a) * u; ekle(PIRIL, X1, Y1, Z1, 0, 0, 0, { renk: [10, 9.5, 8], b0: 0.5, b1: 0.2, omur: 0.14 }); for (let j = 0; j < 5; j++) ekle(KIVILCIM, X1, Y1, Z1, rn(3), rn(3), rn(3), { renk: [15, 13, 9], b0: 0.008, b1: 0.003, omur: rs(0.35, 0.15), dir: 3, g: 0.5, uz: 0.012 }); ses('citir', X1, Y1, Z1, 0.5); } }); }
  }
  // Yerde patlama (fişek çiftçiye çarpar): ateş topu, şok halkası, savrulan kırıntı, is lekesi, yakındaki eşyalar uçar
  function patlama(x, y, z, no) {
    if (!hazir) return; const q = PC(), g0 = yer(x, y + 0.3, z), ic = !acikMi(x, y + 0.5, z), t = Fizik.zeminTur(x, z, y); havaiFisek(x, y + 0.5, z, no, ic ? 0.62 : 0.85); cakma(x, y + 0.7, z, 1, 0.6, 0.26, 130, 0.42, 22);
    for (let i = Math.round(26 * q); i > 0; i--) { const a = rs(6.283), v = rs(4.4, 0.6); ekle(ALEV, x + rn(0.12), y + 0.35 + rn(0.15), z + rn(0.12), Math.cos(a) * v, rs(4, 0.5), Math.sin(a) * v, { renk: [1, 0.9, 0.75], a: 1.5, b0: rs(0.5, 0.25), b1: rs(1.35, 0.8), omur: rs(0.45, 0.2), dir: 4.5, g: -0.1 }); }
    for (let i = Math.round(30 * q); i > 0; i--) { const a = rs(6.283), v = rs(3.2, 0.5); ekle(DUMAN, x + rn(0.2), y + 0.4, z + rn(0.2), Math.cos(a) * v, rs(2.6, 0.4), Math.sin(a) * v, { renk: [0.26, 0.245, 0.23], a: rs(0.85, 0.5), b0: rs(0.45, 0.25), b1: rs(2.6, 1.4), omur: rs(4.6, 2.2), dir: 2.1, g: -0.03, ruz: 0.7, gir: 0.05, dh: rn(0.9) }); }
    for (let i = Math.round(34 * q); i > 0; i--) { const a = i * 2.399, v = rs(9, 6.5); ekle(TOZ, x + Math.cos(a) * 0.3, g0 + 0.09, z + Math.sin(a) * 0.3, Math.cos(a) * v, rs(0.5, 0.05), Math.sin(a) * v, { renk: UNLU[t] ? TOPRAK : [0.55, 0.50, 0.43], a: rs(0.6, 0.34), b0: 0.22, b1: rs(1.5, 0.9), omur: rs(1.6, 0.8), dir: 4.4, g: 0.01, ruz: 0.5, gir: 0.02 }); }
    kirinti(x, y + 0.2, z, 30 * q, { renk: UNLU[t] ? [0.30, 0.22, 0.14] : [0.44, 0.38, 0.30], boy: 0.017, hiz: 5, ny: 0.9, omur: 9 }); for (let i = Math.round(30 * q); i > 0; i--) ekle(KIVILCIM, x, y + 0.35, z, rn(8), rs(8, 1), rn(8), { renk: [15, 6.5, 1.8], b0: 0.011, b1: 0.004, omur: rs(1.5, 0.5), dir: 1.4, g: 0.8, uz: 0.020 });
    izKoy('cukur', H.yanik, x, g0, z, 0, 1, 0, rs(6), 2.0, 120); Fizik.patlat(x, y + 0.2, z, 4.2, 8); ses('patla', x, y, z, 1);
  }
  // Kazmacı: arkaya savrulan toprak (kazarken her karede) ve tünelin açılması
  function kazma(x, y, z, yon, dt) { if (!hazir) return; const s = Math.sin(yon), c = Math.cos(yon); for (let i = Math.floor(dt * 60 * PC() + Math.random()); i > 0; i--) { const v = rs(4.2, 1.6); if (i & 1) ekle(TOZ, x + rn(0.1), y + 0.06, z + rn(0.1), -s * v * 0.6 + rn(0.6), rs(2.6, 0.9), -c * v * 0.6 + rn(0.6), { renk: [0.36, 0.27, 0.18], a: 0.6, b0: 0.07, b1: rs(0.5, 0.25), omur: rs(1, 0.5), dir: 3, g: 0.22, gir: 0.03 }); else kirinti(x, y + 0.06, z, 1.4, { renk: [0.27, 0.20, 0.13], boy: 0.020, hiz: 3.6, nx: -s * 0.7, ny: 0.8, nz: -c * 0.7, omur: 6 }); } }
  function tunel(x, y, z) { if (!hazir) return; dusme(x, y, z, 0.9); kirinti(x, y + 0.1, z, 26, { renk: [0.27, 0.20, 0.13], boy: 0.026, hiz: 3.4, ny: 1, omur: 14 }); for (let i = Math.round(18 * PC()); i > 0; i--) { const a = rs(6.283), v = rs(1.6, 0.3); ekle(TOZ, x, y + 0.1, z, Math.cos(a) * v, rs(3.4, 1), Math.sin(a) * v, { renk: [0.36, 0.27, 0.18], a: 0.7, b0: 0.16, b1: rs(1.1, 0.6), omur: rs(1.7, 0.8), dir: 2.6, g: 0.14, gir: 0.03 }); } ses('toprak', x, y, z, 1); }
  // Şimşek'in atılması, Tombik'in omuz vuruşu: arkada kalan toz bulutu
  function atilma(x, y, z, yon, guc = 1) { if (!hazir) return; const s = Math.sin(yon), c = Math.cos(yon), u = UNLU[Fizik.zeminTur(x, z, y)]; for (let i = Math.round(14 * guc * PC()); i > 0; i--) { const v = rs(2.8, 0.6); ekle(TOZ, x + rn(0.16), y + 0.06, z + rn(0.16), -s * v + rn(0.8), rs(0.9, 0.15), -c * v + rn(0.8), { renk: u ? TOPRAK : [0.55, 0.50, 0.44], a: rs(0.6, 0.3) * (u ? 1 : 0.6), b0: 0.13, b1: rs(1.0, 0.5) * guc, omur: rs(1.5, 0.7), dir: 2.8, g: 0.01, ruz: 0.6, gir: 0.03 }); } }

  // ================= 11) Çiftçinin işleri, tuzaklar, yumurta =================
  function cekic(x, y, z, nx = 0, nz = 0) { if (!hazir) return; for (let i = 0; i < 4; i++) ekle(KIVILCIM, x + nx * 0.03, y, z + nz * 0.03, nx * rs(2) + rn(1.6), rs(1.8), nz * rs(2) + rn(1.6), { renk: [13, 8, 3], b0: 0.005, b1: 0.002, omur: rs(0.22, 0.08), dir: 2, g: 0.8, uz: 0.012 }); savur('talas', x + nx * 0.04, y, z + nz * 0.04, 5, { hiz: 0.8 }); ses('cekic', x, y, z); }
  // Pencere tahtasını tırmalayan sansar: kıymık + toz
  function tahtaYar(x, y, z, nx = 0, nz = 0, guc = 1) { if (!hazir) return; kirinti(x, y, z, 6 * guc, { renk: [0.58, 0.41, 0.25], boy: 0.013, hiz: 2.4, nx, ny: 0.3, nz, uzun: 1 }); savur('talas', x + nx * 0.05, y, z + nz * 0.05, 9 * guc, { hiz: 1.5, v: [nx, 0.3, nz] }); for (let i = Math.round(5 * guc * PC()); i > 0; i--) ekle(TOZ, x, y, z, nx * rs(1.4) + rn(0.4), rn(0.4), nz * rs(1.4) + rn(0.4), { renk: [0.60, 0.48, 0.34], a: 0.4, b0: 0.05, b1: rs(0.5, 0.25), omur: rs(1, 0.5), dir: 4, g: 0.02 }); ses('tahta', x, y, z, 0.7); }
  function kapan(x, y, z) { if (!hazir) return; for (let i = Math.round(16 * PC()); i > 0; i--) { const a = rs(6.283), v = rs(3.4, 1); ekle(KIVILCIM, x + Math.cos(a) * 0.1, y + 0.10, z + Math.sin(a) * 0.1, Math.cos(a) * v, rs(3, 0.6), Math.sin(a) * v, { renk: KIV, b0: 0.007, b1: 0.003, omur: rs(0.4, 0.15), dir: 2, g: 0.9, uz: 0.018 }); } dusme(x, y, z, 0.35); if (Fizik.zeminTur(x, z, y) !== 'tahta') savur('saman', x, y + 0.05, z, 10, { hiz: 1.6 }); cakma(x, y + 0.2, z, 1, 0.75, 0.5, 4, 0.08, 4); ses('kapan', x, y, z); }
  function yagSicra(x, y, z) { if (!hazir) return; for (let i = Math.round(12 * PC()); i > 0; i--) ekle(DAMLA, x + rn(0.1), y + 0.03, z + rn(0.1), rn(1.3), rs(1.9, 0.6), rn(1.3), { renk: [0.20, 0.14, 0.03], a: 0.9, b0: rs(0.026, 0.012), omur: 1.4, dir: 0.4, g: 1, uz: 0.014 }); ses('vicik', x, y, z, 0.7); }
  // Sersemleyenin başında dönen pırıltı halkası: her karede çağrılır
  function sersem(x, y, z, r, dt) { if (!hazir) return; const n = Math.floor(dt * 42 + Math.random()); for (let i = 0; i < n; i++) { const k = i % 3, a = saat * 5.2 + k * 2.094 - rs(dt) * 5; ekle(PARILTI, x + Math.cos(a) * r, y + Math.sin(a * 2 + 1) * 0.025, z + Math.sin(a) * r, 0, 0.03, 0, { renk: [3.6, 2.5, 0.9], a: 1 - 0.45 * gece, b0: 0.075, b1: 0.015, omur: 0.42, dh: 0 }); } }
  // Yumurtanın kabuğunda gezen ışık
  function parla(x, y, z, altin) { if (!hazir) return; ekle(PIRIL, x, y, z, 0, 0.02, 0, { renk: altin ? [3.4, 2.4, 0.8] : [2.2, 2.0, 1.7], a: 1 - 0.35 * gece, b0: altin ? 0.34 : 0.22, b1: altin ? 0.26 : 0.16, omur: 0.75 }); }
  // Yumurta yuvaya konunca: saman + altın tozları
  function teslim(x, y, z, altin) { if (!hazir) return; savur('saman', x, y + 0.1, z, 18, { hiz: 1.5 }); for (let i = Math.round((altin ? 46 : 26) * PC()); i > 0; i--) { const a = rs(6.283), v = rs(1.3, 0.2); ekle(PARILTI, x + rn(0.15), y + 0.15, z + rn(0.15), Math.cos(a) * v, rs(2.4, 0.7), Math.sin(a) * v, { renk: [4.4, 2.9, 0.9], b0: rs(0.055, 0.02), b1: 0.01, omur: rs(1.8, 0.8), dir: 1.6, g: 0.07 }); } parla(x, y + 0.2, z, true); }

  // ================= 12) Sürekli kaynaklar =================
  const kaynaklar = []; let hedefler = [], lambaY = [];
  // tur: 'baca' | 'ocak' | 'buhar' | 'fitil' (yanan barut)
  function kaynak(ad, o) { kaynakSil(ad); const s = { ad, tur: o.tur, x: o.x, y: o.y, z: o.z, guc: o.guc ?? 1, t: rs(9), art: Math.random(), omur: o.omur ?? Infinity, ko: rs(3, 1), no: Math.random(), olc: o.olc ?? 1, renk: o.renk }; kaynaklar.push(s); return s; }
  function kaynakSil(ad) { for (let i = kaynaklar.length - 1; i >= 0; i--) if (kaynaklar[i].ad === ad) kaynaklar.splice(i, 1); }
  const BACA = { a: 0, renk: [0.50, 0.50, 0.51], b0: 0.30, b1: 0, omur: 0, dir: 0.5, g: -0.015, ruz: 0.95, gir: 0.30, dh: 0 };
  function kaynakYurut(dt) {
    aSay = 0; for (let i = kaynaklar.length - 1; i >= 0; i--) {
      const s = kaynaklar[i]; s.t += dt; if (s.t > s.omur) { kaynaklar.splice(i, 1); continue; } const u = Math.hypot(s.x - kamP.x, s.z - kamP.z);
      if (s.tur === 'baca') { s.art += dt * 2.6 * (0.5 + 0.5 * Math.min(1, PC())) * s.guc; while (s.art > 1) { s.art--; BACA.a = rs(0.66, 0.46) * s.guc; BACA.b1 = rs(2.9, 1.9); BACA.omur = rs(7.5, 5); BACA.dh = rn(0.35); const c = 0.54 + 0.16 * s.no; BACA.renk[0] = BACA.renk[1] = c; BACA.renk[2] = c * 1.02; ekle(DUMAN, s.x + rn(0.06), s.y + 0.02, s.z + rn(0.06), rn(0.10), rs(1.15, 0.8), rn(0.10), BACA); } }
      else if (s.tur === 'ocak') {
        if (u > 34) continue; const n = 11; for (let j = 0; j < n; j++) { const f = j / (n - 1) - 0.5, ti = 0.82 + 0.18 * Math.sin(s.t * (3 + j * 0.7) + j * 5), or = 1 - 2.4 * f * f, ge = j % 3 === 0; alevYaz(s.x + (f * 0.70 + Math.sin(j * 7.1) * 0.03) * s.olc, s.y - 0.02, s.z + Math.sin(j * 4.3) * 0.11 * s.olc, (ge ? 0.24 + 0.18 * or : 0.20 + 0.29 * or) * ti * s.olc, (ge ? 0.54 : 0.27 + 0.13 * or) * s.olc, (ge ? 0.50 : 0.68) * s.guc, j * 0.37 + s.no, ge ? 1 : 0); } alevYaz(s.x, s.y + 0.12, s.z, 1.15 * s.olc, 1.7 * s.olc, 0.16, s.no, 2);
        s.ko -= dt; if (s.ko < 0) { s.ko = rs(2.8, 0.8); for (let j = Math.round(rs(8, 3) * PC()); j > 0; j--) ekle(KIVILCIM, s.x + rn(0.30), s.y + 0.08, s.z + rn(0.10), rn(0.4), rs(2.4, 1.0), rn(0.7), { renk: [11, 4.4, 1.1], b0: 0.006, b1: 0.003, omur: rs(1.1, 0.4), dir: 1.6, g: 0.12, uz: 0.016 }); ses('ates', s.x, s.y, s.z, 0.5); }
      } else if (s.tur === 'buhar') { s.art += dt * 6 * PC() * s.guc; while (s.art > 1) { s.art--; if (u < 24) ekle(DUMAN, s.x + rn(0.02), s.y, s.z + rn(0.02), rn(0.05), rs(0.42, 0.24), rn(0.05), { renk: s.renk || [0.86, 0.86, 0.86], a: 0.16 * s.olc, b0: 0.03, b1: rs(0.34, 0.2) * s.olc, omur: rs(1.7, 1) * Math.sqrt(s.olc), dir: 0.8, g: -0.012, gir: 0.12 }); } }
    }
    // lambaların halesi: gece dışarıda belirgin, içeride çok hafif
    for (let i = 0; i < lambaY.length && aSay < AN - 1; i++) { const f = lambaY[i], u = Math.hypot(f.x - kamP.x, f.y - kamP.y, f.z - kamP.z), g = (f.dis ? 0.34 * gece : 0.05 + 0.10 * gece) * (u < 46 ? 1 : 0); if (g > 0.01 && (f.dis || u < 15)) alevYaz(f.x, f.y, f.z, f.dis ? 1.5 : 0.85, f.dis ? 1.5 : 0.85, g, i * 0.13, 2); }
    aGeo.instanceCount = aSay; aMesh.visible = aSay > 0; if (aSay) { yolla(aA, aSay); yolla(aB, aSay); }
  }

  // ================= 13) Çevre: süzülen toz, sabah sisi, düşen yaprak, pervane, kelebek, saçaktan damlayan su, şimşek =================
  let tulT = 2, sisT = 1, yapT = 3, perT = 1, damT = 0, simT = 14, agaclar = null, cicekler = [], simsek = 0, simsekG = 0;
  const SACAK = [[-24.6, 24.6, 18.86, 12.9, 0], [-24.6, 24.6, -18.86, 12.9, 0], [-4, 4, 21.02, 6.55, 0], [-2.8, 2.8, 36.62, 2.7, 0]];
  function cevreYurut(dt) {
    const acik = acikMi(kamP.x, kamP.y, kamP.z), q = PC();
    // esintide yoldan kalkan ince toz perdesi: alçak ve saydam, kimseyi saklamaz
    tulT -= dt * (0.35 + ruzgar.guc); if (tulT < 0 && yagmur < 0.1) { tulT = rs(4.2, 2.2) / q; for (let d = 0; d < 6; d++) { const a = rs(6.283), u = rs(24, 9), x = kamP.x + Math.cos(a) * u, z = kamP.z + Math.sin(a) * u; if (Math.abs(x) > 38 || z > 43 || z < -21 || Fizik.zeminTur(x, z) !== 'toprak') continue; for (let i = 0; i < 3; i++) ekle(TOZ, x + ruzgar.x * i * 1.2 + rn(0.7), 0.25, z + ruzgar.z * i * 1.2 + rn(0.7), ruzgar.x * 1.2, 0.05, ruzgar.z * 1.2, { renk: TOPRAK, a: 0.12 * Math.min(1.3, ruzgar.guc), b0: 1.1, b1: rs(3.6, 2.4), omur: rs(6, 4), dir: 0.8, g: 0, ruz: 1.1, gir: 1.2, dh: rn(0.12) }); break; } }
    // sabah ve gece yere yakın duran sis
    if (sabah > 0 || gece > 0.5) { sisT -= dt; if (sisT < 0) { sisT = 1.5 / q; const a = rs(6.283), u = rs(26, 11), x = kamP.x + Math.cos(a) * u, z = kamP.z + Math.sin(a) * u; if (acikMi(x, 0.5, z)) ekle(DUMAN, x, 0.35, z, ruzgar.x * 0.2, 0, ruzgar.z * 0.2, { renk: [0.86, 0.88, 0.92], a: gece > 0.5 ? 0.10 : 0.13, b0: 3.4, b1: 6.2, omur: rs(15, 10), dir: 0.5, g: 0, ruz: 0.35, gir: 4, dh: rn(0.05) }); } }
    // ağaçtan tek tük düşen yaprak
    yapT -= dt * (0.6 + ruzgar.guc); if (yapT < 0) { yapT = rs(2.6, 1.0); agaclar ??= [{ x: 16, z: 28 }, { x: -31, z: 38 }, { x: Hr.MESE.x, z: Hr.MESE.z }]; for (const e of agaclar) if (Math.hypot(e.x - kamP.x, e.z - kamP.z) < 26 && Math.random() < 0.6) ekle(YAPRAK, e.x + rn(2), 4.4 + rn(0.8), e.z + rn(2), 0, -0.2, 0, { renk: Math.random() < 0.6 ? [0.42, 0.31, 0.07] : [0.20, 0.25, 0.07], b0: rs(0.075, 0.05), omur: 16, dir: 2.2, g: 0.11, ruz: 0.9, dh: rn(3) }); }
    // gece fenerin çevresinde pervaneler, gündüz çiçeklerin üstünde kelebekler
    perT -= dt; if (perT < 0) { perT = 0.8; for (let i = 0; i < hedefler.length; i++) { const f = hedefler[i], u = Math.hypot(f.x - kamP.x, f.z - kamP.z); if (f.kel ? gece > 0.4 || yagmur > 0.1 || u > 28 || Math.random() > 0.16 : gece < 0.5 || u > 24 || Math.random() > 0.33) continue; ekle(PERVANE, f.x + rn(0.7), f.y + rn(0.4), f.z + rn(0.7), rn(1), rn(0.5), rn(1), { renk: f.kel ? [[0.92, 0.62, 0.12], [0.90, 0.88, 0.80], [0.30, 0.46, 0.78], [0.86, 0.80, 0.26]][Math.random() * 4 | 0] : [0.95, 0.86, 0.70], a: 1, b0: f.kel ? rs(0.115, 0.085) : rs(0.072, 0.05), omur: f.kel ? rs(16, 9) : rs(10, 6), dh: f.kel ? 0 : rn(2), don: 0, yer: i, bayrak: f.kel ? KELEBEK : 0 }); } }
    // yağmurda saçaktan damlayan su
    if (yagmur > 0.1) { damT += dt * 70 * q * yagmur; while (damT > 1) { damT--; const s = SACAK[Math.random() * 4 | 0], x = kis(kamP.x + rn(7), s[0], s[1]); if (Math.abs(kamP.z - s[2]) > 12) continue; ekle(DAMLA, x, s[3], s[2] + rn(0.03), 0, -0.4, 0, { renk: [0.36, 0.38, 0.40], a: 0.75, b0: 0.014, b1: 0.011, omur: 2, dir: 0.05, g: 1, uz: 0.020, yer: 0 }); }
      simT -= dt; if (simT < 0) { simT = rs(38, 17); simsek = 1; simsekG = rs(1, 0.45); const a = rs(6.283), g = simsekG; bekleyen.push({ t: rs(2.6, 0.9), f: () => ses('gok', kamP.x + Math.cos(a) * 14, 12, kamP.z + Math.sin(a) * 14, 0.5 + 0.5 * g) }); } }
    simsek = Math.max(0, simsek - dt * 1.7); zYag.value = yagmur; zBoc.value = gece > 0.5 ? 1 : sabah > 0 ? 0 : gece;
    tozM.visible = gece < 0.6 && yagmur < 0.5; tozM.geometry.instanceCount = Math.round(kis(q, 0.4, 1) * (acik ? 240 : 520)); yagM.visible = yagmur > 0.02; yagM.geometry.instanceCount = Math.round(kis(q, 0.4, 1) * 1700); sicM.visible = yagM.visible; sicM.geometry.instanceCount = Math.round(kis(q, 0.4, 1) * 560); bocM.visible = zBoc.value > 0.05 && yagmur < 0.1; ariM.visible = gece < 0.4 && yagmur < 0.1 && acik;
  }

  // ================= 14) Tek öbekler (öteki parçalar kullanır) =================
  const _d = { renk: null, a: 0, b0: 0, b1: 0, omur: 0, dir: 0, g: 0, ruz: 0, gir: 0 };
  function duman(x, y, z, o = {}) { if (!hazir) return; const b = o.boy ?? 0.5, v = o.v; _d.renk = o.renk || BARUT; _d.a = o.yogun ?? 0.6; _d.b0 = b; _d.b1 = b * (o.buyu ?? 3); _d.omur = o.omur ?? 2.5; _d.dir = o.dir ?? 0.9; _d.g = o.g ?? -0.015; _d.ruz = o.ruz ?? 0.9; _d.gir = o.gir ?? Math.min(0.12, _d.omur * 0.1); ekle(DUMAN, x, y, z, v ? v[0] : 0, v ? v[1] : 0.4, v ? v[2] : 0, _d); }
  function toz(x, y, z, o = {}) { if (!hazir) return; const b = o.boy ?? 0.4, v = o.v; _d.renk = o.renk || TOPRAK; _d.a = o.yogun ?? 0.45; _d.b0 = b; _d.b1 = b * (o.buyu ?? 2.6); _d.omur = o.omur ?? 1.4; _d.dir = o.dir ?? 1.8; _d.g = 0.008; _d.ruz = o.ruz ?? 0.7; _d.gir = 0.06; ekle(TOZ, x, y, z, v ? v[0] : 0, v ? v[1] : 0.3, v ? v[2] : 0, _d); }
  function kivilcim(x, y, z, n = 8, o = {}) { if (!hazir) return; const h = o.hiz ?? 3, v = o.v || [0, 0, 0]; for (let i = Math.round(n * PC()); i > 0; i--) ekle(KIVILCIM, x, y, z, v[0] + rn(h), v[1] + rs(h, h * 0.15), v[2] + rn(h), { renk: o.renk || KIV, b0: 0.007, b1: 0.003, omur: rs(o.omur ?? 0.6, 0.15), dir: 1.6, g: 0.9, uz: 0.02 }); }
  // Soğuk havada ağızdan çıkan buhar
  function nefes(x, y, z, dx, dz) { if (!hazir || gece < 0.5 && !sabah && yagmur < 0.3) return; for (let i = 0; i < 3; i++) ekle(DUMAN, x + dx * 0.05, y, z + dz * 0.05, dx * rs(0.7, 0.4) + rn(0.06), rs(0.10, -0.05), dz * rs(0.7, 0.4) + rn(0.06), { renk: [0.88, 0.90, 0.94], a: 0.15, b0: 0.04, b1: rs(0.36, 0.22), omur: rs(1.6, 1), dir: 1.6, g: -0.006, ruz: 0.6, gir: 0.10 }); }
  const SAC = { saman: [[0.70, 0.56, 0.27], 0.07], talas: [[0.66, 0.48, 0.30], 0.05], kagit: [[0.80, 0.76, 0.66], 0.09], toprak: [[0.28, 0.21, 0.13], 0.03] };
  // ad: 'saman' | 'talas' | 'kagit' | 'toprak' (havada savrulup yere düşen hafif şeyler)
  function savur(ad, x, y, z, n = 8, o = {}) { if (!hazir) return; const s = SAC[ad], h = o.hiz ?? 1.4, v = o.v || [0, 0, 0]; for (let i = Math.round(n * PC()); i > 0; i--) ekle(ad === 'kagit' ? YAPRAK : KIYMIK, x + rn(0.1), y + rn(0.05), z + rn(0.1), v[0] + rn(h), v[1] + rs(h, h * 0.2), v[2] + rn(h), { renk: s[0].map(c => c * rs(1.15, 0.8)), b0: (o.boy ?? s[1]) * rs(1.3, 0.7), omur: rs(7, 4), dir: 2.6, g: 0.4, ruz: 0.7, dh: rn(12) }); }
  function su(x, y, z, n = 12, o = {}) { if (!hazir) return; const h = o.hiz ?? 1.8; for (let i = Math.round(n * PC()); i > 0; i--) ekle(DAMLA, x + rn(0.05), y, z + rn(0.05), rn(h * 0.6), rs(h, h * 0.3), rn(h * 0.6), { renk: [0.34, 0.36, 0.37], a: 0.6, b0: rs(0.020, 0.009), omur: 2, dir: 0.2, g: 1, uz: 0.014 }); }

  // ================= 14b) SaklanKaç'ın kendi efektleri =================
  const KIZIL = [0.46, 0.035, 0.015], UNR = [0.86, 0.83, 0.77], rk = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, yuzAci = (nx, ny, nz) => (Math.abs(ny) > 0.6 ? rs(6.283) : rn(0.22));
  // Domates çarpınca: et parçaları ve suyu yüzeyden geri sıçrar, izi kalır, duvarda aşağı süzülür
  function domates(x, y, z, nx = 0, ny = 1, nz = 0, iz_ = true, dx = 0, dy = 0, dz = 0) {
    if (!hazir) return; const ku = Math.hypot(x - kamP.x, y - kamP.y, z - kamP.z), q = PC() * (ku > 30 ? 0.5 : 1);
    for (let i = Math.round(30 * q); i > 0; i--) { const v = rs(4.4, 0.6); ekle(DAMLA, x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, nx * v * 0.75 + rn(2.3) * (1 - Math.abs(nx) * 0.6), ny * v * 0.75 + rn(2.3) * (1 - Math.abs(ny) * 0.6) + 0.7, nz * v * 0.75 + rn(2.3) * (1 - Math.abs(nz) * 0.6), { renk: KIZIL.map(c => c * rs(1.5, 0.8)), a: 0.95, b0: rs(0.030, 0.008), omur: 1.8, dir: 0.5, g: 1, uz: 0.010 }); }
    kirinti(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03, 11 * q, { renk: [0.62, 0.07, 0.03], boy: 0.024, hiz: 2.6, nx, ny: ny + 0.25, nz, yassi: 1, omur: 9 }); kirinti(x, y, z, 5 * q, { renk: [0.70, 0.52, 0.18], boy: 0.007, hiz: 2.2, nx, ny, nz, omur: 5 });
    for (let i = Math.round(5 * q); i > 0; i--) ekle(DUMAN, x + nx * 0.05, y + ny * 0.05, z + nz * 0.05, nx * rs(0.9) + rn(0.4), ny * rs(0.9) + rn(0.3), nz * rs(0.9) + rn(0.4), { renk: [0.50, 0.10, 0.06], a: 0.20, b0: 0.05, b1: rs(0.42, 0.25), omur: rs(0.6, 0.3), dir: 3, gir: 0.01 });
    if (iz_) { izKoy('leke', H.domates, x, y, z, nx, ny, nz, yuzAci(nx, ny, nz), rs(0.66, 0.44), 46, Math.random() < 0.5); if (Math.abs(ny) < 0.5) { const y0 = yer(x + nx * 0.12, y, z + nz * 0.12); if (y - y0 < 2.2 && y - y0 > 0.2) bekleyen.push({ t: 0.5 + rs(0.3), f: () => izKoy('leke', H.domates, x + nx * 0.14 + rn(0.06), y0, z + nz * 0.14 + rn(0.06), 0, 1, 0, rs(6.283), rs(0.26, 0.14), 40) }); } }
  }
  // Un bombası: bez kese patlar, bembeyaz bulut odayı kaplar, yavaşça çöker, yeri ve eşyaları unlar
  function unPatla(x, y, z) {
    if (!hazir) return; const q = PC(); cakma(x, y + 0.2, z, 1, 0.95, 0.85, 7, 0.12, 5);
    for (let i = Math.round(90 * q); i > 0; i--) { const a = rs(6.283), e = rs(1, -0.25), v = rs(7.5, 1.0), c = Math.sqrt(Math.max(0, 1 - e * e)); ekle(i % 3 ? DUMAN : TOZ, x + rn(0.1), y + rn(0.1), z + rn(0.1), Math.cos(a) * c * v, e * v * 0.75 + 0.5, Math.sin(a) * c * v, { renk: UNR, a: rs(0.62, 0.30), b0: rs(0.22, 0.08), b1: rs(2.3, 1.1), omur: rs(5.4, 2.2), dir: 3.4, g: 0.022, ruz: 0.35, gir: 0.02, dh: rn(0.7) }); }
    for (let i = Math.round(26 * q); i > 0; i--) ekle(KIYMIK, x, y, z, rn(4), rs(4, 0.5), rn(4), { renk: [0.72, 0.66, 0.52], b0: rs(0.05, 0.02), omur: rs(5, 3), dir: 2.6, g: 0.5, ruz: 0.5, dh: rn(12) });
    for (let i = 0; i < 9; i++) { const a = rs(6.283), u = i ? rs(2.3, 0.5) : 0, px = x + Math.cos(a) * u, pz = z + Math.sin(a) * u, py = yer(px, y + 0.25, pz); if (Math.abs(py - y) < 2.5) bekleyen.push({ t: 0.25 + i * 0.12, f: () => izKoy('leke', H.un, px, py, pz, 0, 1, 0, rs(6.283), rs(2.1, 1.1) * (i ? 1 : 1.5), 60) }); }
  }
  // Üstü unlu biri kıpırdadıkça un dökülür
  function unDok(x, y, z, r, h, dt, guc = 1) { if (!hazir) return; for (let i = Math.floor(dt * 26 * guc * PC() + Math.random()); i > 0; i--) { const a = rs(6.283); ekle(i % 2 ? DUMAN : TOZ, x + Math.cos(a) * r, y + rs(h), z + Math.sin(a) * r, rn(0.2), rs(0.1, -0.2), rn(0.2), { renk: UNR, a: rs(0.34, 0.15), b0: 0.04, b1: rs(0.42, 0.2), omur: rs(1.6, 0.7), dir: 2, g: 0.05, ruz: 0.3 }); } if (Math.random() < dt * 1.6 * guc) { const y0 = yer(x, y + 0.2, z); if (y - y0 < 1.2) izKoy('leke', H.un, x + rn(r), y0, z + rn(r), 0, 1, 0, rs(6.283), rs(0.62, 0.32), 26); } }
  // Cadı dumanı: kılık değiştirme, belirme, kaybolma. renk: onaltılık
  function cadiDuman(x, y, z, renk = 0xb46aff, boy = 1, olcu = 1) {
    if (!hazir) return; const c = rk(renk), q = PC(), s = Math.sqrt(boy); cakma(x, y + boy * 0.5, z, c[0] + 0.15, c[1] + 0.1, c[2] + 0.15, 9 * olcu, 0.30, 6);
    for (let i = Math.round(26 * q * s * olcu); i > 0; i--) { const a = rs(6.283), v = rs(1.7, 0.3); ekle(i % 3 ? DUMAN : TOZ, x + Math.cos(a) * 0.18 * s, y + rs(boy), z + Math.sin(a) * 0.18 * s, Math.cos(a) * v - Math.sin(a) * 1.1, rs(1.3, 0.1), Math.sin(a) * v + Math.cos(a) * 1.1, { renk: c.map(k => 0.10 + k * 0.62), a: rs(0.52, 0.24), b0: 0.10 * s, b1: rs(1.05, 0.5) * s, omur: rs(1.6, 0.7), dir: 2.4, g: -0.02, gir: 0.04, dh: rn(1.4) }); }
    pirilti(x, y + boy * 0.5, z, renk, 24 * olcu, 0.5 * s, 1.1);
  }
  // Renkli büyü pırıltısı: r yarıçaplı topun içinden dağılır
  function pirilti(x, y, z, renk = 0xffd36a, n = 12, r = 0.3, omur = 0.9, hiz = 1.2) { if (!hazir) return; const c = rk(renk), g = 1.4 + 2.2 * Math.max(gece, 0.35); for (let i = Math.round(n * PC()); i > 0; i--) { const a = rs(6.283), e = rn(1), k = Math.sqrt(1 - e * e), u = r * Math.cbrt(Math.random()); ekle(PIRIL, x + Math.cos(a) * k * u, y + e * u, z + Math.sin(a) * k * u, Math.cos(a) * k * rs(hiz), e * rs(hiz) + 0.35, Math.sin(a) * k * rs(hiz), { renk: [(c[0] + 0.06) * g, (c[1] + 0.06) * g, (c[2] + 0.06) * g], a: 0.9, b0: rs(0.10, 0.035), b1: 0.012, omur: rs(omur, omur * 0.4), dir: 1.6, g: 0.05 }); } }
  // Uyku mantarı: yeşilimsi sporlar yerden kabarır, dönerek yükselir
  function sporlar(x, y, z) {
    if (!hazir) return; const q = PC(); cakma(x, y + 0.4, z, 0.45, 1, 0.55, 8, 0.5, 6); for (let i = Math.round(64 * q); i > 0; i--) { const a = rs(6.283), u = rs(2.6, 0.1), v = rs(1.8, 0.2); ekle(i % 2 ? DUMAN : TOZ, x + Math.cos(a) * u * 0.3, y + rs(0.4), z + Math.sin(a) * u * 0.3, Math.cos(a) * v, rs(1.5, 0.2), Math.sin(a) * v, { renk: [0.46, 0.62, 0.34], a: rs(0.40, 0.18), b0: 0.10, b1: rs(1.5, 0.8), omur: rs(3.8, 1.8), dir: 2.2, g: -0.012, gir: 0.05, dh: rn(0.9) }); }
    pirilti(x, y + 0.7, z, 0x9dff9a, 60, 1.6, 3.2, 0.5); kirinti(x, y + 0.1, z, 12, { renk: [0.62, 0.10, 0.08], boy: 0.024, hiz: 2.4, yassi: 1 });
  }
  function agSar(x, y, z, nx, ny, nz) { if (!hazir) return; izKoy('leke', H.ag, x, y, z, nx, ny, nz, rs(6.283), 2.5, 9); for (let i = Math.round(24 * PC()); i > 0; i--) ekle(KIYMIK, x + nx * 0.1, y + ny * 0.1, z + nz * 0.1, nx * rs(2) + rn(2), ny * rs(2) + rs(1.6, -0.6), nz * rs(2) + rn(2), { renk: [0.80, 0.80, 0.84], b0: rs(0.12, 0.04), omur: rs(3, 1.4), dir: 3, g: 0.12, ruz: 0.7, dh: rn(4) }); for (let i = 0; i < 7; i++) ekle(DUMAN, x, y, z, nx + rn(1), ny + rn(1), nz + rn(1), { renk: [0.80, 0.80, 0.85], a: 0.22, b0: 0.1, b1: 0.8, omur: 0.8, dir: 3 }); }
  // Halı çakılışı: yerden halka halka kalkan toz, zıplayan kırıntılar
  function cakilma(x, y, z, R = 4.6) {
    if (!hazir) return; const q = PC(), t = Fizik.zeminTur(x, z, y), r = t === 'cim' || t === 'toprak' ? TOPRAK : [0.62, 0.56, 0.48]; cakma(x, y + 0.3, z, 1, 0.8, 0.45, 16, 0.22, 8);
    for (let i = Math.round(110 * q); i > 0; i--) { const a = rs(6.283), v = rs(R * 2.6, R * 0.9); ekle(i % 3 ? DUMAN : TOZ, x + Math.cos(a) * 0.4, y + 0.06, z + Math.sin(a) * 0.4, Math.cos(a) * v, rs(0.8, 0.05), Math.sin(a) * v, { renk: r, a: rs(0.42, 0.18), b0: 0.14, b1: rs(1.5, 0.7), omur: rs(1.5, 0.7), dir: 3.0, g: 0.02, gir: 0.02 }); }
    kirinti(x, y + 0.05, z, 34 * q, { renk: r.map(c => c * 0.8), boy: 0.020, hiz: 4.2, ny: 0.8 }); izKoy('cukur', H.tas, x, y, z, 0, 1, 0, rs(6.283), 1.5, 40);
  }
  // Kırılan eşya: malzemesine göre toz, su, sarısı…
  function kirilma(mal, x, y, z, renk) {
    if (!hazir) return; const c = renk ? rk(renk) : [0.7, 0.7, 0.7], q = PC(); const y0 = yer(x, y + 0.1, z);
    if (mal === 'cam') { kirinti(x, y, z, 30 * q, { renk: [0.62, 0.74, 0.72], boy: 0.011, hiz: 2.8, yassi: 1, omur: 14 }); for (let i = Math.round(16 * q); i > 0; i--) ekle(PIRIL, x + rn(0.15), y + rn(0.12), z + rn(0.15), rn(1.6), rs(1.8), rn(1.6), { renk: [1.5, 1.7, 1.7], a: 0.55, b0: 0.05, b1: 0.02, omur: rs(0.6, 0.2), dir: 1, g: 0.8 }); if (renk) { for (let i = Math.round(24 * q); i > 0; i--) ekle(DAMLA, x + rn(0.08), y + rn(0.05), z + rn(0.08), rn(2), rs(2.4, 0.3), rn(2), { renk: c.map(k => k * 0.8), a: 0.85, b0: rs(0.026, 0.010), omur: 1.6, dir: 0.4, g: 1, uz: 0.010 }); izKoy('leke', H.yag, x, y0, z, 0, 1, 0, rs(6.283), rs(0.85, 0.55), 50); } }
    else if (mal === 'yumurta') { izKoy('leke', H.yumurta, x, y0, z, 0, 1, 0, rs(6.283), 0.34, 50); kirinti(x, y, z, 9, { renk: [0.80, 0.66, 0.50], boy: 0.010, hiz: 1.4, yassi: 1 }); }
    else if (mal === 'sebze') { for (let i = Math.round(30 * q); i > 0; i--) ekle(DAMLA, x, y + 0.1, z, rn(2.6), rs(2.8, 0.3), rn(2.6), { renk: [0.72, 0.32, 0.05], a: 0.95, b0: rs(0.034, 0.012), omur: 1.6, dir: 0.6, g: 1, uz: 0.006 }); kirinti(x, y + 0.1, z, 16, { renk: [0.75, 0.34, 0.07], boy: 0.030, hiz: 2.6, yassi: 1 }); }
    else { const r = mal === 'toprak' ? [0.58, 0.32, 0.20] : [0.80, 0.78, 0.74]; kirinti(x, y, z, 18 * q, { renk: renk ? c : r, boy: 0.014, hiz: 2.4, yassi: 1, omur: 14 }); for (let i = Math.round(8 * q); i > 0; i--) ekle(DUMAN, x, y + 0.05, z, rn(1), rs(0.8), rn(1), { renk: mal === 'toprak' ? [0.60, 0.42, 0.30] : [0.80, 0.78, 0.74], a: 0.24, b0: 0.06, b1: rs(0.6, 0.3), omur: rs(1, 0.5), dir: 3 }); }
  }
  function izBirak(ad, x, y, z, nx = 0, ny = 1, nz = 0, boy = 0.4, omur = 40) { if (hazir) izKoy('leke', H[ad], x, y, z, nx, ny, nz, yuzAci(nx, ny, nz), boy, omur); }

  // ================= 15) Kuruluş ve her kare =================
  function kur(scene) {
    if (hazir) return; ana = scene; ek = Gorsel.ekSahne || (Gorsel.ekSahne = new T.Scene()); ek.matrixWorldAutoUpdate = true; Fizik.kur(); tanecikKur(); izKur(); kirintiKur(); alevKur(); gezginlerKur(); isikKur(); hazir = true;
  }
  // Ev ve bahçe kurulunca: bacalar tüter, ocak yanar, lambalar ve çiçekler bilinir
  function yerlestir(o) { (o.baca || []).forEach((b, i) => kaynak('baca' + i, { ...b, tur: 'baca' })); (o.ocak || []).forEach((b, i) => kaynak('ocak' + i, { ...b, tur: 'ocak' })); (o.buhar || []).forEach((b, i) => kaynak('buhar' + i, { ...b, tur: 'buhar' })); lambaY = o.lamba || []; cicekler = o.cicek || []; hedefler = [...lambaY.filter(l => l.dis), ...cicekler.map(c => ({ ...c, kel: 1 }))]; }
  function ortamYaz(kam) {
    const g = Gorsel.golgeUzak, i = Gorsel.gunesIsik, R = Gorsel.ORT; U.zGunesD.value.copy(Gorsel.gunes); if (i) U.zGunesR.value.copy(i.color).multiplyScalar(i.intensity); if (cevreRenk) U.zCevreR.value.copy(cevreRenk); else U.zCevreR.value.copy(R.sisRenk).multiplyScalar(0.92);
    U.tGolge.value = g ? g.harita : null; U.zGolgeVar.value = g ? 1 : 0; if (g) U.zGolgeM.value.copy(g.matris); U.zSisE.value = R.sis; U.zSisR.value.copy(R.sisRenk); U.zSisGR.value.copy(R.sisGunes); U.zAlevG.value = 1 - 0.55 * gece; const h = Gorsel.KARE.ekran.value.y || innerHeight; zPik.value = 2 * Math.tan((kam.fov || 60) * PI / 360) / h;
  }
  let cevreRenk = null;
  // Günün saati: { ad, gece 0-1, yagmur 0-1, cevre: [r,g,b] }
  function ortam(o = {}) { if (o.ad !== undefined) sabah = o.ad === 'sabah' ? 1 : 0; if (o.gece !== undefined) gece = +o.gece; if (o.yagmur !== undefined) { yagmur = +o.yagmur; O().zIslak.value = yagmur; O().zYagmur.value = yagmur; } if (o.cevre !== undefined) cevreRenk = o.cevre ? new T.Color(...o.cevre) : null; for (let i = 0; i < say; i++) if (Y[i * 4 + 2] === PERVANE) Y[i * 4] = 1e9; }
  function isit() { isindi = true; for (let i = 0; i < 60; i++) { kaynakYurut(0.12); tanecikYurut(0.12); } }      // oyun açıldığında bacalar çoktan tütüyor olsun
  function guncelle(dt, kam) {
    if (!hazir) return; dt = Math.min(dt || 0, 0.1); kamP.setFromMatrixPosition(kam.matrixWorld); ruzgarGuncelle(dt); if (!isindi) isit(); ortamYaz(kam);
    for (let i = bekleyen.length - 1; i >= 0; i--) { const b = bekleyen[i]; b.t -= dt; if (b.t <= 0) { bekleyen.splice(i, 1); if (b.f) b.f(); else { if (b.cisim) OY()?.vuruldu(b.cisim, b.h, b.dx, b.dy, b.dz); vurus(b.h, b.dx, b.dy, b.dz, b.k, b.sessiz); } } }
    kaynakYurut(dt); cevreYurut(dt); tanecikYurut(dt); tanecikYaz(kam); kirintiYurut(dt); isikYurut(dt);
  }
  function temizle() {
    if (!hazir) return; say = 0; isindi = false; bekleyen.length = 0; zD.array.fill(0); zD.clearUpdateRanges(); zD.addUpdateRange(0, IZN * 4); zD.needsUpdate = true; izMesh.visible = false; for (const k in KUME) KUME[k][2] = 0;
    for (let i = 0; i < KN; i++) if (KT[i * 3 + 1]) { KT[i * 3 + 1] = 1e-4; KT[i * 3] = 1; KT[i * 3 + 2] = 0; } kVar = 1; cak.forEach(c => { c.t = 9; });
  }

  return {
    kur, yerlestir, guncelle, temizle, ortam, ruzgar, atis, vurus, iz(ad, x, y, z, boy = 0.3, omur = 40) { if (hazir) izKoy('leke', H[ad], x, y, z, 0, 1, 0, rs(6.283), boy, omur); }, damla(x, y, z, vx, vy, vz, renk, boy = 0.02) { if (hazir) ekle(DAMLA, x, y, z, vx, vy, vz, { renk, a: 0.95, b0: boy, omur: 2, dir: 0.3, g: 1, uz: 0.010 }); }, kaynak, kaynakSil, adimTozu, botAdimi, dusme, golge, fisekIz, fisekKalk, havaiFisek, patlama, kazma, tunel, atilma, cekic, domates, unPatla, unDok, cadiDuman, pirilti, sporlar, agSar, cakilma, kirilma, izBirak, tahtaYar, kapan, yagSicra, sersem, parla, teslim, tuy, nefes, duman, toz, kivilcim, kirinti, savur, su, cakma,
    get sayi() { return say; }, get kaynaklar() { return kaynaklar; }, get atlas() { return atlas; }, get gece() { return gece; }, get yagmur() { return yagmur; }, get simsek() { return simsek > 0 ? simsekG * simsek * (0.5 + 0.5 * Math.sin(simsek * 31)) : 0; },
  };
})();
