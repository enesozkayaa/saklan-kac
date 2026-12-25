// =============================================================
// Kümes Soygunu - GÖKYÜZÜ ve günün saatleri
// Göğün rengi atmosfer fiziğinden (güneş ışığının havada saçılması) hesaplanır. Bulutlar üç boyutludur: yoğunluk hacminin içinden ışık
// geçirilerek bir panoramaya pişirilir. Rüzgârla süzülürler; panorama arka planda, kareyi takmadan sürekli yenilenir. Gece: ay, yıldızlar, samanyolu.
// =============================================================

const Gok = (() => {
  const T = THREE;
  // yon: güneşin yönü (derece: azimut, yükseklik) · siddet: güneş ışığı · poz: fotoğraf pozlaması
  const SAATLER = {
    // Konağın ön yüzü güneye (+z) bakar: sabah doğudan, akşam batıdan gelen ışık ön yüzü yalayarak geçer.
    // az: 0 = güney(+z), 90 = doğu(+x), 180 = kuzey(-z), 270 = batı(-x)
    sabah:   { ad: 'Sabah',      az: 58, el: 15, siddet: 9.0,  renk: [1.0, 0.75, 0.50], poz: 0.70, bulanik: 1.4, bulut: 0.36, tohum: 5.3,  sis: 0.0026, isin: 0.0030, sisR: [0.50, 0.52, 0.58], sisG: [1.55, 1.02, 0.63], gokGuc: 1.0, batim: 0.28 },
    ogle:    { ad: 'Öğle',       az: 25, el: 56, siddet: 11.2, renk: [1.0, 0.95, 0.87], poz: 0.54, bulanik: 1.0, bulut: 0.38, tohum: 3.1,  sis: 0.0008, isin: 0.0014, sisR: [0.52, 0.60, 0.70], sisG: [1.3, 1.15, 0.95], gokGuc: 1.0 },
    ikindi:  { ad: 'İkindi',     az: 316, el: 28, siddet: 10.2, renk: [1.0, 0.84, 0.63], poz: 0.60, bulanik: 1.1, bulut: 0.42, tohum: 11.7, sis: 0.0010, isin: 0.0015, sisR: [0.54, 0.54, 0.57], sisG: [1.30, 0.99, 0.66], gokGuc: 1.0 },
    aksam:   { ad: 'Gün batımı', az: 303, el: 10, siddet: 8.4,  renk: [1.0, 0.56, 0.26], poz: 0.80, bulanik: 1.8, bulut: 0.50, tohum: 23.4, sis: 0.0016, isin: 0.0034, sisR: [0.46, 0.39, 0.41], sisG: [2.1, 0.98, 0.38], gokGuc: 0.95, batim: 1 },
    yagmur:  { ad: 'Yağmur',     az: 330, el: 48, siddet: 0.55, renk: [0.86, 0.93, 1.0], poz: 0.98, bulanik: 2.4, bulut: 0.90, tohum: 41.9, sis: 0.0085, isin: 0.0004, sisR: [0.40, 0.44, 0.49], sisG: [0.46, 0.49, 0.53], gokGuc: 0.85, yagmur: true },
    gece:    { ad: 'Gece',       az: 36, el: 36, siddet: 0.70, renk: [0.60, 0.75, 1.0], poz: 1.50, bulanik: 1.0, bulut: 0.36, tohum: 7.7,  sis: 0.0016, isin: 0.0014, sisR: [0.010, 0.015, 0.030], sisG: [0.04, 0.055, 0.09], gokGuc: 1.0, gece: true },
  };


  // ---------- Gürültü hacmi: 128³, her yöne döşenir. R kabarık (perlin-worley) · G, B ince kabarcıklar · A yumuşak ----------
  const TUZ = /* glsl */`
uvec3 pcg( uvec3 v ) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 r3( vec3 i, float P ) { return vec3( pcg( uvec3( mod( i, P ) ) ) ) * ( 1.0 / 4294967295.0 ); }`;
  const HACIM = /* glsl */`
precision highp float; precision highp int; varying vec2 vUv; uniform float zDilim;` + TUZ + /* glsl */`
float pn( vec3 p, float P ) { vec3 i = floor( p ), f = p - i, u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
	#define ZG( a, b, c ) dot( r3( i + vec3( a, b, c ), P ) * 2.0 - 1.0, f - vec3( a, b, c ) )
	return mix( mix( mix( ZG( 0, 0, 0 ), ZG( 1, 0, 0 ), u.x ), mix( ZG( 0, 1, 0 ), ZG( 1, 1, 0 ), u.x ), u.y ), mix( mix( ZG( 0, 0, 1 ), ZG( 1, 0, 1 ), u.x ), mix( ZG( 0, 1, 1 ), ZG( 1, 1, 1 ), u.x ), u.y ), u.z ); }
float wr( vec3 p, float P ) { vec3 i = floor( p ), f = p - i; float m = 1.0; for ( int z = -1; z < 2; z ++ ) for ( int y = -1; y < 2; y ++ ) for ( int x = -1; x < 2; x ++ ) { vec3 g = vec3( x, y, z ), d = g + r3( i + g, P ) - f; m = min( m, dot( d, d ) ); } return 1.0 - sqrt( m ); }
void main() {
	vec3 p = vec3( vUv, zDilim );
	float pf = ( pn( p * 4.0, 4.0 ) + 0.5 * pn( p * 8.0 + 3.0, 8.0 ) + 0.25 * pn( p * 16.0 + 7.0, 16.0 ) + 0.125 * pn( p * 32.0 + 1.0, 32.0 ) ) * 0.62 + 0.5, w1 = wr( p * 4.0, 4.0 ) * 0.60 + wr( p * 8.0, 8.0 ) * 0.27 + wr( p * 16.0, 16.0 ) * 0.13;
	pf = clamp( pf, 0.0, 1.0 ); float a = 0.5 + 0.70 * ( pn( p * 3.0 + 5.0, 3.0 ) + 0.5 * pn( p * 6.0 + 2.0, 6.0 ) + 0.25 * pn( p * 12.0, 12.0 ) );
	gl_FragColor = clamp( vec4( ( w1 + pf * ( 1.0 - w1 ) - 0.38 ) / 0.58, wr( p * 8.0 + 2.0, 8.0 ) * 0.60 + wr( p * 16.0 + 5.0, 16.0 ) * 0.27 + wr( p * 32.0, 32.0 ) * 0.13, wr( p * 16.0 + 9.0, 16.0 ) * 0.62 + wr( p * 32.0 + 4.0, 32.0 ) * 0.38, a ), 0.0, 1.0 );
}`;
  // Hava haritası (36 × 36 km, döşenir): her hücrede en çok bir bulut. R: bulutun içi (1 orta, 0 kenar, eksi dışı) · G: tepesinin yüksekliği
  const HAVA = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D; varying vec2 vUv; uniform sampler3D zG3; uniform float zKapsama, zTohum;` + TUZ + /* glsl */`
#define NC 30.0
void main() {
	vec2 q = vUv * NC + ( vec2( texture( zG3, vec3( vUv * 3.0, 0.13 ) ).a, texture( zG3, vec3( vUv * 3.0, 0.63 ) ).a ) - 0.5 ) * 1.5, i = floor( q ), f = q - i; float c = -1.4, ag = 0.0, tp = 0.0;
	for ( int y = -2; y < 3; y ++ ) for ( int x = -2; x < 3; x ++ ) {
		vec2 g = vec2( x, y ), id = mod( i + g, NC ); vec3 h = r3( vec3( id, zTohum ), 4096.0 ), h2 = r3( vec3( id, zTohum + 77.0 ), 4096.0 ); float kume = texture( zG3, vec3( id / NC * 2.0, zTohum * 0.073 ) ).a;
		if ( h.z > zKapsama * 0.86 + ( kume - 0.5 ) * 1.7 ) continue;
		float R = mix( 0.26, 0.92, h2.x * h2.x ), a = h2.y * 6.283; vec2 d = g + h.xy - f; d = vec2( d.x * cos( a ) + d.y * sin( a ), ( d.y * cos( a ) - d.x * sin( a ) ) * mix( 1.0, 1.55, h2.z ) ); float s = 1.0 - dot( d, d ) / ( R * R );
		float k = max( 0.55 - abs( c - s ), 0.0 ) / 0.55; c = max( c, s ) + k * k * 0.1375; float w = max( 0.0, s + 0.35 ); w *= w; tp += w * mix( 0.20, 0.66, h2.x * h2.x ) * mix( 0.75, 1.2, h2.z ); ag += w;
	}
	gl_FragColor = vec4( max( c, -1.4 ), ag > 0.0 ? tp / ag : 0.3, 0.0, 1.0 );
}`;
  // Panorama: üst satırlar tepe; ufka yakın satırlar daha sık. uv ↔ yön
  const YON = /* glsl */`
const float UST = 1.6307963, RE = 1500.0; vec3 yonU( vec2 u ) { float az = ( u.x - 0.5 ) * 6.2831853, el = u.y * u.y * UST - 0.06; return vec3( sin( az ) * cos( el ), sin( el ), cos( az ) * cos( el ) ); }
vec2 uvY( vec3 d ) { return vec2( atan( d.x, d.z ) / 6.2831853 + 0.5, max( 0.002, sqrt( max( asin( clamp( d.y, -1.0, 1.0 ) ) + 0.06, 0.0 ) / UST ) ) ); }`;
  const ATMOS = /* glsl */`
uniform vec3 zGunes; uniform float zBulanik, zGece, zGokGuc, zKapali, zTohum, zBatim;
#define PI 3.14159265
vec2 kure( vec3 o, vec3 d, float r ) { float b = dot( o, d ), c = dot( o, o ) - r * r, h = b * b - c; if ( h < 0.0 ) return vec2( 1e5, -1e5 ); h = sqrt( h ); return vec2( - b - h, - b + h ); }
// Güneş ışığının havada tek saçılması (Rayleigh + Mie)
vec3 atmosfer( vec3 d, vec3 s ) {
	const float Re = 6360.0, Ra = 6420.0, Hr = 8.0, Hm = 1.2; const vec3 bR = vec3( 5.8e-3, 13.5e-3, 33.1e-3 ); float bM = 4.0e-3 * zBulanik;
	vec3 o = vec3( 0.0, Re + 0.3, 0.0 ); float uz = kure( o, d, Ra ).y; float dt = uz / 18.0, t = dt * 0.5; vec3 tr = vec3( 0.0 ), tm = vec3( 0.0 ); float oR = 0.0, oM = 0.0;
	float mu = dot( d, s ), fR = 3.0 / ( 16.0 * PI ) * ( 1.0 + mu * mu ), g = 0.76, fM = 3.0 / ( 8.0 * PI ) * ( ( 1.0 - g * g ) * ( 1.0 + mu * mu ) ) / ( ( 2.0 + g * g ) * pow( 1.0 + g * g - 2.0 * g * mu, 1.5 ) );
	for ( int i = 0; i < 18; i ++ ) {
		vec3 p = o + d * t; float h = length( p ) - Re, hr = exp( - h / Hr ) * dt, hm = exp( - h / Hm ) * dt; oR += hr; oM += hm;
		float us = kure( p, s, Ra ).y, ds = us / 6.0, ts = ds * 0.5, lR = 0.0, lM = 0.0;
		for ( int j = 0; j < 6; j ++ ) { float hh = max( length( p + s * ts ) - Re, 0.0 ); lR += exp( - hh / Hr ) * ds; lM += exp( - hh / Hm ) * ds; ts += ds; }
		vec3 gec = exp( - ( bR * ( oR + lR ) + bM * 1.1 * ( oM + lM ) ) ); tr += gec * hr; tm += gec * hm; t += dt;
	}
	return ( tr * bR * fR + tm * bM * fM ) * 20.0;
}
// çoklu saçılma ve ozon: tek saçılmanın yeşile kaçan ufkunu gerçekteki gibi süt beyazı / sıcak yapar
vec3 puslu( vec3 c ) { float l = dot( c, vec3( 0.25, 0.60, 0.15 ) ); float y = max( 0.0, c.g - ( c.r + c.b ) * 0.5 ); c.g -= y * 0.60; c.b += y * 0.25; float dik = smoothstep( 0.45, 0.80, zGunes.y ), alc = smoothstep( 0.32, 0.12, zGunes.y ); return max( vec3( 0.0 ), mix( c, vec3( l ) * vec3( 1.04, 1.0, 0.98 ), 0.16 - 0.14 * dik - 0.34 * alc ) ) * mix( vec3( 0.92, 0.98, 1.10 ), vec3( 0.80, 1.0, 1.16 ), dik ); }
// Gün batımı ve doğumu: güneşin yanında kor turuncu, üstünde gül kurusu, tepede mora çalan lacivert; karşı ufuk pembe-eflatun
vec3 batan( vec3 c, vec3 d ) {
	if ( zBatim <= 0.0 ) return c; float ga = 0.5 + 0.5 * dot( normalize( d.xz + 1e-5 ), normalize( zGunes.xz ) ), g2 = ga * ga, g4 = g2 * g2, e = asin( clamp( d.y, 0.0, 1.0 ) ) * 57.2958;
	vec3 a = mix( vec3( 0.52, 0.33, 0.42 ), vec3( 1.75, 0.58, 0.13 ), g4 ), b = mix( vec3( 0.42, 0.32, 0.47 ), vec3( 1.15, 0.47, 0.25 ), g2 ), o = mix( vec3( 0.20, 0.24, 0.43 ), vec3( 0.50, 0.33, 0.42 ), g2 );
	vec3 r = mix( a, b, smoothstep( 1.0, 11.0, e ) ); r = mix( r, o, smoothstep( 9.0, 30.0, e ) ); r = mix( r, vec3( 0.085, 0.140, 0.320 ), smoothstep( 24.0, 70.0, e ) );
	r += vec3( 1.0, 0.40, 0.10 ) * ( pow( max( dot( d, zGunes ), 0.0 ), 14.0 ) * 0.8 + pow( max( dot( d, zGunes ), 0.0 ), 90.0 ) * 0.9 ); return mix( c, r, zBatim );
}
`;
  const N3 = /* glsl */`
float h31( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
float n3( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( mix( h31( i ), h31( i + vec3( 1, 0, 0 ) ), f.x ), mix( h31( i + vec3( 0, 1, 0 ) ), h31( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h31( i + vec3( 0, 0, 1 ) ), h31( i + vec3( 1, 0, 1 ) ), f.x ), mix( h31( i + vec3( 0, 1, 1 ) ), h31( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }
float fbm3( vec3 p, int o ) { float s = 0.0, a = 0.5, w = 0.0; for ( int i = 0; i < 7; i ++ ) { if ( i >= o ) break; s += a * n3( p ); w += a; p = p * 2.03 + vec3( 17.1, 9.2, 5.7 ); a *= 0.5; } return s / w; }`;
  // Bulutsuz gök
  const ACIK = 'precision highp float; varying vec2 vUv;' + YON + ATMOS + N3 + /* glsl */`
void main() {
	vec3 d = yonU( vUv ), du = normalize( vec3( d.x, max( d.y, 0.004 ), d.z ) ), c;
	if ( zKapali > 0.5 ) c = vec3( 0.50, 0.535, 0.58 );
	else if ( zGece < 0.5 ) { c = puslu( atmosfer( du, zGunes ) * zGokGuc * 1.55 ); vec3 ufuk = puslu( atmosfer( normalize( vec3( d.x, 0.03, d.z ) ), zGunes ) * 1.4 ); c = batan( mix( ufuk, c, smoothstep( -0.02, 0.10, d.y ) ), du ); }
	else {
		c = mix( vec3( 0.0075, 0.012, 0.026 ), vec3( 0.0015, 0.0030, 0.0092 ), pow( max( d.y, 0.0 ), 0.55 ) );
		vec3 e = normalize( vec3( 0.35, 0.55, -0.76 ) ); float sm = exp( - pow( dot( d, e ) * 3.2, 2.0 ) ), smf = fbm3( d * 5.0, 6 ), toz = smoothstep( 0.45, 0.62, fbm3( d * 9.0 + 5.0, 6 ) );
		c += vec3( 0.011, 0.011, 0.015 ) * sm * smoothstep( 0.35, 0.75, smf ) * ( 1.0 - 0.75 * toz * sm );
		float ay = max( dot( d, zGunes ), 0.0 ); c += vec3( 0.05, 0.065, 0.10 ) * ( pow( ay, 40.0 ) * 0.5 + pow( ay, 600.0 ) * 1.4 );
	}
	gl_FragColor = vec4( max( c, vec3( 0.0 ) ), 1.0 );
}`;
  const DAG = 'precision highp float; varying vec2 vUv;' + N3 + /* glsl */`
float sirtlar( float a, float f, float t ) { float s = 0.0, g = 0.5; for ( int i = 0; i < 6; i ++ ) { vec2 p = vec2( cos( a ), sin( a ) ) * f + t; s += g * n3( vec3( p, t ) ); f *= 2.1; g *= 0.48; } return s; }
void main() { float az = ( vUv.x - 0.5 ) * 6.2831853; vec3 y; for ( int k = 0; k < 3; k ++ ) { float fk = float( k ); y[ k ] = -0.030 + ( 0.125 - 0.032 * fk ) * sirtlar( az, 2.2 + fk * 1.7, 3.0 + fk * 9.0 ) * ( 0.8 + 0.3 * sin( az * 2.0 + fk ) ); } gl_FragColor = vec4( y, 1.0 ); }`;
  // ---------- Bulutlar ----------
  // zAlt: bulut tabanı (km), zKal: tabakanın kalınlığı. Yoğunluk = bulutun kubbesi − kabarcıklar; ışık: güneşe doğru birkaç adım + çoklu saçılma
  const BULUT = 'precision highp float; precision highp sampler3D; varying vec2 vUv; uniform sampler3D zG3; uniform sampler2D zHava; uniform vec2 zKay; uniform vec2 zTab; uniform float zTuy;' + YON + ATMOS + /* glsl */`
#define SIG 30.0
float kaba( vec2 q, float h ) { if ( h < 0.0 || h > 1.0 ) return -1.4; vec2 w = texture2D( zHava, q / 36.0 ).rg; float y = h / max( w.g, 0.08 ); return w.r - y * y; }
float ince( vec3 p, float h, float v, bool det ) {
	float v0 = v; vec4 n = texture( zG3, p / 2.05 + zTohum * 0.137 ); n.r = mix( n.r, smoothstep( 0.18, 0.86, n.r ), 0.75 ); v -= ( 1.0 - n.r ) * 1.20 - 0.24;
	if ( det && v > -0.40 ) { vec4 m = texture( zG3, p / 1.02 + 0.31 ), k = texture( zG3, p / 0.47 + 0.67 ); float e = m.g * 0.58 + k.g * 0.27 + k.b * 0.15; v -= mix( e, 1.0 - e, smoothstep( 0.0, 0.14, h ) ) * 0.72 - 0.20; }
	return min( min( v, v0 + 0.10 ), ( h + ( n.a - 0.5 ) * 0.06 ) * 14.0 );
}
float hg( float mu, float g ) { return ( 1.0 - g * g ) / pow( 1.0 + g * g - 2.0 * g * mu, 1.5 ); }
float faz( float mu, float k ) { float f = mix( hg( mu, 0.76 * k ), hg( mu, -0.28 * k ), 0.42 ); return f / ( 1.0 + f / 3.0 ); }
vec4 bulutlar( vec3 d, vec3 s, vec3 ust, vec3 yer, vec3 isik, vec3 pus ) {
	float A = ( 1.0 - d.y * d.y ) / ( 2.0 * RE ), H0 = zTab.x, HK = zTab.y, t = 2.0 * H0 / ( d.y + sqrt( d.y * d.y + 4.0 * A * H0 ) ), t1 = min( 70.0, 2.0 * ( H0 + HK ) / ( d.y + sqrt( d.y * d.y + 4.0 * A * ( H0 + HK ) ) ) );
	float mu = dot( d, s ), T = 1.0, ag = 0.0, ut = 0.0, gur = 0.125 + dot( mod( floor( gl_FragCoord.xy ), 2.0 ), vec2( 0.50, 0.25 ) ); vec3 r = vec3( 0.0 ); vec4 fz = vec4( faz( mu, 1.0 ), faz( mu, 0.55 ), faz( mu, 0.30 ), 1.0 ) * vec4( 0.58, 0.72, 0.46, 0.22 );
	t += ( 0.017 + t * 0.0023 ) * gur;
	for ( int i = 0; i < ADIM; i ++ ) {
		if ( t > t1 || T < 0.012 ) break;
		vec3 p = d * t; float al = p.y + dot( p.xz, p.xz ) / ( 2.0 * RE ), h = ( al - H0 ) / HK, dt = 0.017 + t * 0.0023; p = vec3( p.x + zKay.x, al, p.z + zKay.y );
		float v = kaba( p.xz, h ); if ( v < -0.16 ) { t += clamp( ( -0.16 - v ) * 0.20, dt, 0.30 + t * 0.01 ); continue; }
		v = ince( p, h, v, true ); if ( v <= 0.0 ) { t += dt * ( v < -0.3 ? 2.0 : 1.0 ); continue; }
		float y = min( v * 3.0, 1.0 ) * SIG, od = 0.0, l = 0.026, tl = 0.0;
		for ( int j = 0; j < 6; j ++ ) { float u = tl + l * 0.5; vec3 q = p + s * u; float hq = ( q.y - H0 ) / HK, w = kaba( q.xz, hq ); if ( w > -0.16 ) od += clamp( ince( q, hq, w, j < 3 ) * 3.0, 0.0, 1.0 ) * l; tl += l; l *= 1.75; }
		vec4 e = exp( - od * SIG * vec4( 1.0, 0.44, 0.19, 0.075 ) ); float kn = 0.32 + 0.68 * exp( - v * 1.9 );
		vec3 L = isik * dot( fz, e ) * ( 1.0 - 0.45 * exp( - y * 0.11 ) * smoothstep( 0.6, -0.6, mu ) ) + mix( yer, ust, smoothstep( -0.05, 0.55, h ) ) * kn;
		float g = exp( - y * dt ), k = T * ( 1.0 - g ); r += k * L; ut += k * t; ag += k; T *= g; t += dt;
	}
	if ( ag > 0.0 ) { float f = 1.0 - exp( - pow( ut / ag / 27.0, 1.25 ) ); r = mix( r, pus * ( 1.0 - T ), f ); }
	return vec4( r, T );
}
// 8 km yukarıda ince buz bulutları: rüzgârın taradığı tüyler
vec4 tuyler( vec3 d, vec3 s, vec3 ust, vec3 isik ) {
	float A = ( 1.0 - d.y * d.y ) / ( 2.0 * RE ), t = 16.0 / ( d.y + sqrt( d.y * d.y + 32.0 * A ) ); vec2 q = d.xz * t + zKay * 0.6; q = vec2( q.x * 0.86 + q.y * 0.5, q.y * 0.86 - q.x * 0.5 );
	float b = texture( zG3, vec3( q * 0.012, zTohum * 0.11 ) ).a; q.y += ( b - 0.5 ) * 9.0; float a = texture( zG3, vec3( q.x * 0.030, q.y * 0.110, 0.4 ) ).a, c = texture( zG3, vec3( q.x * 0.075, q.y * 0.42, 0.7 ) ).a, e = texture( zG3, vec3( q.x * 0.21, q.y * 1.35, 0.2 ) ).a;
	float y = smoothstep( 0.46, 0.92, a * 0.55 + c * 0.30 + e * 0.22 ) * smoothstep( 0.42, 0.68, b ) * zTuy * smoothstep( 0.03, 0.20, d.y ), mu = dot( d, s ); return vec4( ( isik * ( 0.20 * faz( mu, 1.0 ) + 0.42 ) + ust * 0.5 ) * y, 1.0 - y );
}
void main() {
	vec3 d = yonU( vUv ), du = normalize( vec3( d.x, max( d.y, 0.002 ), d.z ) );
	if ( zKapali > 0.5 ) {      // kapalı hava: alçak, katman katman, rüzgârın sürüklediği yağmur bulutları
		float y = max( d.y, 0.0 ), t = 1.0 / ( y + 0.12 ); vec2 q = d.xz * t + zKay * 1.4; vec2 w = vec2( texture( zG3, vec3( q * 0.045, 0.2 ) ).a, texture( zG3, vec3( q * 0.045, 0.7 ) ).a ) - 0.5; q += w * 1.5;
		float n = texture( zG3, vec3( q * 0.055, 0.35 ) ).a, m = texture( zG3, vec3( q * 0.105 + 0.3, 0.55 ) ).r, k = texture( zG3, vec3( q * 0.30, 0.15 ) ).g, e = texture( zG3, vec3( q * 0.62 + w, 0.45 ) ).b, f = n * 0.52 + m * 0.40 + k * 0.17 + e * 0.07, b = smoothstep( 0.30, 0.86, f );
		float m2 = texture( zG3, vec3( ( q + zGunes.xz * 0.35 ) * 0.105 + 0.3, 0.55 ) ).r, isik = 0.27 + 0.50 * b + 0.42 * clamp( m - m2, -0.30, 0.30 ) + 0.20 * pow( max( dot( du, zGunes ), 0.0 ), 4.0 ) * ( 0.3 + b ); vec3 c = mix( vec3( 0.80, 0.91, 1.09 ), vec3( 1.02, 1.0, 0.97 ), b ) * isik; c = mix( vec3( 0.50, 0.535, 0.58 ), c, smoothstep( 0.0, 0.20, d.y ) ); gl_FragColor = vec4( c, 0.0 ); return;
	}
	if ( d.y < 0.0 ) { gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 ); return; }
	vec3 ust, yer, isik, pus;
	if ( zGece < 0.5 ) { isik = atmosfer( normalize( zGunes + vec3( 0.0, 0.02, 0.0 ) ), zGunes ); isik = mix( isik / max( isik.r, 0.001 ) * 2.25, vec3( 2.55, 0.98, 0.40 ), zBatim * 0.85 ); vec3 z = atmosfer( normalize( vec3( - zGunes.x * 0.4, 1.0, - zGunes.z * 0.4 ) ), zGunes ); ust = mix( ( z * 1.55 + 0.07 ) * vec3( 0.94, 0.97, 1.13 ), vec3( 0.25, 0.24, 0.42 ), zBatim ); yer = isik * vec3( 0.085, 0.090, 0.070 ) * max( zGunes.y, 0.12 ) + ( z * 0.62 + 0.03 ) * vec3( 0.97, 0.97, 1.08 ); yer = mix( yer, vec3( 0.40, 0.22, 0.24 ), zBatim * 0.8 ); vec3 dp = normalize( vec3( d.x, 0.05, d.z ) ); pus = batan( puslu( atmosfer( dp, zGunes ) * 1.4 ), dp ); }
	else { isik = vec3( 0.040, 0.052, 0.078 ); ust = vec3( 0.0050, 0.0075, 0.0150 ); yer = vec3( 0.0030, 0.0042, 0.0080 ); pus = vec3( 0.0075, 0.012, 0.026 ); }
	vec4 b = bulutlar( du, zGunes, ust, yer, isik, pus ); if ( zTuy > 0.0 && b.a > 0.01 ) { vec4 c = tuyler( du, zGunes, ust, isik ); b.rgb += b.a * c.rgb; b.a *= c.a; }
	float u = smoothstep( 0.004, 0.05, d.y ); gl_FragColor = vec4( max( b.rgb, vec3( 0.0 ) ) * u, mix( 1.0, b.a, u ) );
}`;

  const DOM_V = 'varying vec3 vY; void main() { vY = ( modelMatrix * vec4( position, 0.0 ) ).xyz; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( vY, 1.0 ); gl_Position = p.xyww; }';
  const DOM_F = /* glsl */`
varying vec3 vY; uniform sampler2D tGok, tDag, tB0, tB1; uniform vec3 zGunes, zDisk, zDagR; uniform vec4 zK; uniform float zGuc, zGunesVar, zGece, zKapali, zZaman, zGecis, zHP; uniform vec3 zZemin;
#include <common>` + YON + /* glsl */`
vec4 yumusakOku( sampler2D t, vec2 uv ) { vec2 s = vec2( textureSize( t, 0 ) ), p = uv * s - 0.5, i = floor( p ), f = p - i, f2 = f * f, f3 = f2 * f, w0 = ( 1.0 - f ) * ( 1.0 - f ) * ( 1.0 - f ) / 6.0, w1 = ( 4.0 - 6.0 * f2 + 3.0 * f3 ) / 6.0, w3 = f3 / 6.0, g0 = w0 + w1, g1 = 1.0 - g0, a = ( i - 0.5 + w1 / g0 ) / s, b = ( i + 1.5 + w3 / g1 ) / s;
	return g0.y * ( g0.x * texture2D( t, a ) + g1.x * texture2D( t, vec2( b.x, a.y ) ) ) + g1.y * ( g0.x * texture2D( t, vec2( a.x, b.y ) ) + g1.x * texture2D( t, b ) ); }
// panorama pişirildiğinden beri bulut k km sürüklendi: bakılan yöndeki bulut o an panoramada neredeydi
vec2 kaymis( vec3 d, vec2 k ) { float y = max( d.y, 0.002 ), A = ( 1.0 - y * y ) / ( 2.0 * RE ), t = 2.0 * zHP / ( y + sqrt( y * y + 4.0 * A * zHP ) ); vec2 q = d.xz * t + k; return uvY( normalize( vec3( q.x, max( 0.001, zHP - dot( q, q ) / ( 2.0 * RE ) ), q.y ) ) ); }
float hy( vec3 p ) { p = fract( p * 0.1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); }
void main() {
	vec3 d = normalize( vY ); float el = asin( clamp( d.y, -1.0, 1.0 ) ), pe = max( fwidth( el ), 0.0004 ); vec2 uv = uvY( d );
	vec3 c = texture2D( tGok, uv ).rgb; vec4 b = vec4( 0.0, 0.0, 0.0, 1.0 );
	if ( zKapali > 0.5 ) { b = yumusakOku( tB0, d.y > 0.0 ? kaymis( d, zK.xy ) : uv ); if ( zGecis > 0.0 ) b = mix( b, yumusakOku( tB1, d.y > 0.0 ? kaymis( d, zK.zw ) : uv ), zGecis ); }
	else if ( d.y > 0.0 ) { b = yumusakOku( tB0, kaymis( d, zK.xy ) ); if ( zGecis > 0.0 ) b = mix( b, yumusakOku( tB1, kaymis( d, zK.zw ) ), zGecis ); }
	c = c * b.a + b.rgb;
	if ( zGece > 0.5 && d.y > 0.0 ) { vec3 e = normalize( vec3( 0.35, 0.55, -0.76 ) ); float sm = exp( - pow( dot( d, e ) * 3.2, 2.0 ) ), px = length( fwidth( d ) );
		for ( int k = 0; k < 3; k ++ ) { float f = 70.0 + 75.0 * float( k ); vec3 q = d * f, i = floor( q ); float h = hy( i + float( k ) * 31.0 ); if ( h < 0.958 - 0.030 * sm ) continue;
			vec3 m = normalize( i + 0.5 + ( vec3( hy( i + 1.3 ), hy( i + 2.7 ), hy( i + 5.1 ) ) - 0.5 ) * 0.6 ); float pa = pow( hy( i + 9.0 ), 7.0 ), r = max( px * 0.75, 0.0007 + 0.0007 * pa ), kk = 0.0009 / r;
			c += b.a * smoothstep( r * 1.5, 0.0, distance( d, m ) ) * min( 1.0, kk * kk ) * ( 0.05 + 2.0 * pa ) * ( 0.8 + 0.2 * sin( zZaman * ( 2.0 + 4.0 * hy( i + 3.0 ) ) + h * 900.0 ) ) * mix( vec3( 0.7, 0.82, 1.0 ), vec3( 1.0, 0.86, 0.68 ), hy( i + 4.0 ) ) * smoothstep( 0.02, 0.22, d.y ); } }
	// ufukta sisli dağlar: uzaktaki soluk, yakındaki koyu
	if ( el < 0.13 ) { vec3 y = texture2D( tDag, vec2( uv.x, 0.5 ) ).rgb, us = texture2D( tGok, uvY( vec3( d.x, 0.045, d.z ) ) ).rgb * 1.08; for ( int k = 0; k < 3; k ++ ) { float fk = float( k ), m = smoothstep( y[ k ] + pe, y[ k ] - pe, el ); c = mix( c, mix( zDagR, us, min( 0.96, 0.78 - 0.22 * fk + 0.34 * smoothstep( 0.05, 0.0, el + 0.01 * fk ) ) ), m ); if ( m > 0.0 ) b.a = 0.0; } }
	c = mix( zZemin, c, smoothstep( -0.075, -0.045, el ) );
	if ( zGunesVar > 0.5 ) {
		float m = dot( d, zGunes );
		if ( zGece < 0.5 ) c += b.a * zDisk * ( smoothstep( 0.99994, 0.99997, m ) * 30.0 + pow( max( m, 0.0 ), 1800.0 ) * 1.6 + pow( max( m, 0.0 ), 180.0 ) * 0.16 );
		else { float a = smoothstep( 0.99966, 0.99971, m ); if ( a > 0.0 ) { vec3 u = normalize( cross( vec3( 0.0, 1.0, 0.0 ), zGunes ) ), w = cross( zGunes, u ); vec2 p = vec2( dot( d, u ), dot( d, w ) ) * 41.0; float k = 0.72 + 0.28 * sin( p.x * 5.0 + sin( p.y * 7.0 ) * 1.4 ) * sin( p.y * 6.0 + 1.0 + sin( p.x * 4.0 ) ); c = mix( c, vec3( 1.0, 0.97, 0.90 ) * 0.95 * k, a * b.a ); } }
	}
	gl_FragColor = vec4( c * zGuc, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

  // ================= Pişirme =================
  const BOY = [[1024, 384, 40], [3072, 1152, 150], [4096, 1536, 190]], MAT = {}; let g3 = null, dag = null;
  const hedefYap = (w, h, tip = T.HalfFloatType) => new T.WebGLRenderTarget(w, h, { type: tip, depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.ClampToEdgeWrapping, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
  const biz = t => { t.userData = { paylasimli: true }; return t; };
  function hacimYap() {
    if (g3) return; const ren = Gorsel.ren, N = 128, m = Gorsel.gecis(HACIM, { zDilim: { value: 0 } }); g3 = new T.WebGL3DRenderTarget(N, N, N); const t = biz(g3.texture); t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; g3.depthBuffer = false;
    for (let z = 0; z < N; z++) { m.uniforms.zDilim.value = (z + 0.5) / N; Gorsel.gec(m, g3, false, z); } m.dispose(); const d = Gorsel.gecis(DAG, {}); dag = hedefYap(2048, 1); Gorsel.gec(d, dag); d.dispose(); biz(dag.texture); ren.setRenderTarget(null);
  }
  const ortakU = (S, ek = {}) => ({ zGunes: { value: yonBul(S) }, zBulanik: { value: S.bulanik }, zTohum: { value: S.tohum }, zGece: { value: S.gece ? 1 : 0 }, zKapali: { value: S.yagmur ? 1 : 0 }, zGokGuc: { value: S.gokGuc }, zBatim: { value: S.batim ?? 0 }, ...ek });
  const TAB = S => [S.taban ?? 1.5, 2.3];
  // Bir saatin göğü: { gok, hava, b0: { rt, k }, b1, g (geçiş), o (rüzgârla toplam kayma, km), m (bulut malzemesi) }
  const depo = new Map(), isler = new Map(), anahtar = ad => ad + '.' + Gorsel.A.bulut;
  function gokKur(ad) {
    hacimYap(); const S = SAATLER[ad], kal = Gorsel.A.bulut, [w, h, adim] = BOY[kal]; const a = Gorsel.gecis(ACIK, ortakU(S)), gok = hedefYap(kal ? 1024 : 512, kal ? 384 : 192); Gorsel.gec(a, gok); a.dispose(); biz(gok.texture);
    const v = Gorsel.gecis(HAVA, { zG3: { value: g3.texture }, zKapsama: { value: S.bulut }, zTohum: { value: Math.floor(S.tohum * 10) } }), hava = hedefYap(512, 512); hava.texture.wrapT = T.RepeatWrapping; Gorsel.gec(v, hava); v.dispose(); biz(hava.texture); Gorsel.ren.setRenderTarget(null);
    return { ad, S, w, h, gok, hava, o: new T.Vector2(), b0: null, b1: null, g: 0, bos: null, is: null, m: Gorsel.gecis(BULUT, ortakU(S, { zG3: { value: g3.texture }, zHava: { value: hava.texture }, zKay: { value: new T.Vector2() }, zTab: { value: new T.Vector2(...TAB(S)) }, zTuy: { value: S.tuy ?? 0.27 } }), { defines: { ADIM: adim } }) };
  }
  // Bulutları satır satır pişirir: adim(satır) bitince { rt, k } döner
  function bulutIs(G, k) {
    let y = 0, rt = hedefYap(G.w, G.h); const { w, h, m } = G; return { get oran() { return y / h; }, sil() { rt?.dispose(); rt = null; }, adim(n) {
      if (!rt) return null; m.uniforms.zKay.value.copy(k); rt.scissorTest = true; rt.scissor.set(0, y, w, Math.min(n, h - y)); Gorsel.gec(m, rt); rt.scissorTest = false; y += n; if (y < h) { Gorsel.ren.setRenderTarget(null); return null; }
      const c = G.bos || hedefYap(w, h); G.bos = null; MAT.orta ??= Gorsel.gecis('varying vec2 vUv; uniform sampler2D t; uniform vec2 k; void main() { gl_FragColor = texture2D( t, vUv + k ); }', { t: { value: null }, k: { value: new T.Vector2() } }); MAT.orta.uniforms.t.value = rt.texture; MAT.orta.uniforms.k.value.set(0.5 / w, 0.5 / h); Gorsel.gec(MAT.orta, c); Gorsel.ren.setRenderTarget(null); rt.dispose(); rt = null; biz(c.texture); return { rt: c, k: k.clone() }; } };
  }
  const gokSil = G => { G.is?.sil(); G.m.dispose(); for (const q of [G.gok, G.hava, G.b0?.rt, G.b1?.rt, G.bos]) q?.dispose(); };
  // Gökyüzünü oyunu takmadan, her karede birkaç satır hazırlar. adim() bitince true döner
  function hazirla(ad, satir = 8) {
    const k = anahtar(ad); if (depo.has(k)) return null; if (isler.has(k)) return isler.get(k); let G = null, b = null;
    const is = { ad, get oran() { return b ? b.oran : 0; }, adim(n = satir) { if (depo.has(k)) return true; if (!G) { G = gokKur(ad); b = bulutIs(G, G.o); return false; } const r = b.adim(n); if (!r) return false; G.b0 = r; depoya(k, G); isler.delete(k); return true; } }; isler.set(k, is); return is;
  }
  function depoya(k, G) { depo.delete(k); depo.set(k, G); for (const [a, q] of depo) { if (depo.size <= 3) break; if (q !== aktif && q !== G) { gokSil(q); depo.delete(a); } } }
  const varMi = ad => depo.has(anahtar(ad));
  function pisir(ad) { const k = anahtar(ad); if (!depo.has(k)) { const is = hazirla(ad); while (!is.adim(96)) Gorsel.ren.getContext().flush(); } return depo.get(k); }
  function yonBul(S) { const a = S.az * Math.PI / 180, e = S.el * Math.PI / 180; return new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).normalize(); }

  // ================= Gök kubbesi =================
  let dom = null, domMat = null, ortamSahne = null, ortamDom = null, secili = null, aktif = null;
  function kur(scene) {
    const u = { tGok: { value: null }, tDag: { value: null }, tB0: { value: null }, tB1: { value: null }, zK: { value: new T.Vector4() }, zGecis: { value: 0 }, zHP: { value: 2 }, zDagR: { value: new T.Color() }, zKapali: { value: 0 }, zGunes: { value: new T.Vector3(0, 1, 0) }, zDisk: { value: new T.Color(1, 0.9, 0.7) }, zGuc: { value: 1 }, zGunesVar: { value: 1 }, zGece: { value: 0 }, zZaman: Gorsel.ORTAK.zZaman, zZemin: { value: new T.Color(0.3, 0.24, 0.16) } };
    domMat = new T.ShaderMaterial({ vertexShader: DOM_V, fragmentShader: DOM_F, uniforms: u, side: T.BackSide, depthWrite: false, fog: false });
    dom = new T.Mesh(new T.SphereGeometry(10, 32, 24), domMat); dom.frustumCulled = false; dom.renderOrder = 1000; dom.name = 'gok'; dom.userData.kalici = true;
    scene.add(dom);
    // yansıma ışığı için ayrı küçük sahne (güneş diski yok, o ışık ayrıca veriliyor)
    ortamSahne = new T.Scene(); const m2 = domMat.clone(); m2.uniforms.zGunesVar.value = 0; m2.uniforms.zZaman = Gorsel.ORTAK.zZaman; ortamDom = new T.Mesh(dom.geometry, m2); ortamDom.frustumCulled = false; ortamSahne.add(ortamDom);
  }
  function domYaz(m) { const u = m.uniforms, G = aktif, b = G.b1 || G.b0; u.tGok.value = G.gok.texture; u.tDag.value = dag.texture; u.tB0.value = G.b0.rt.texture; u.tB1.value = b.rt.texture; u.zK.value.set(G.o.x - G.b0.k.x, G.o.y - G.b0.k.y, G.o.x - b.k.x, G.o.y - b.k.y); u.zGecis.value = G.b1 ? G.g * G.g * (3 - 2 * G.g) : 0; }
  // Rüzgâr: bulutlar süzülür. Panorama eskiyince arka planda yenisi pişirilir, birkaç saniyede yumuşakça değişir
  const RUZ = [-0.0085, -0.0050], YENI = 0.30, PAY = 0.22;      // km/sn
  function guncelle(dt) {
    const G = aktif; if (!G || !dom) return; dt = Math.min(dt, 0.1); const h = G.S.yagmur ? 2.2 : 1; G.o.x += RUZ[0] * dt * h; G.o.y += RUZ[1] * dt * h;
    if (G.b1) { G.g += dt / 5; if (G.g >= 1) { G.bos?.dispose(); G.bos = G.b0.rt; G.b0 = G.b1; G.b1 = null; G.g = 0; } }
    else if (G.is) { const r = G.is.adim(Gorsel.A.bulut ? 2 : 1); if (r) { G.b1 = r; G.g = 0; G.is = null; } }
    else if (G.o.distanceTo(G.b0.k) > YENI) G.is = bulutIs(G, new T.Vector2(G.o.x + RUZ[0] / 0.00986 * PAY, G.o.y + RUZ[1] / 0.00986 * PAY));
    domYaz(domMat);
  }
  // Günün saatini ayarla: gökyüzünü pişirir, güneşi ve pozlamayı kurar. Dönüş: çevre ışığı dokusu
  let zeminR = [0.20, 0.24, 0.12];
  function ayarla(ad, zeminRenk) {
    if (zeminRenk) zeminR = zeminRenk;
    if (!SAATLER[ad]) ad = 'ogle'; const S = SAATLER[ad]; aktif = pisir(ad); secili = ad;
    const yon = yonBul(S);
    [domMat, ortamDom.material].forEach(m => { const u = m.uniforms; domYaz(m); u.zHP.value = TAB(S)[0] + 0.5; u.zGunes.value.copy(yon); u.zGece.value = S.gece ? 1 : 0; u.zKapali.value = S.yagmur ? 1 : 0; u.zDagR.value.set(...(S.gece ? [0.002, 0.003, 0.006] : [0.17, 0.20, 0.19])); u.zDisk.value.setRGB(...S.renk).multiplyScalar(S.gece ? 0.3 : 1); u.zZemin.value.set(...zeminR.map(x => x * (S.gece ? 0.022 : S.yagmur ? 0.55 : S.el < 25 ? 0.75 : 1))); });
    Gorsel.gunesAyarla({ yon, renk: new T.Color(...S.renk), siddet: S.siddet, poz: S.poz, sis: S.sis, sisRenk: new T.Color(...S.sisR), sisGunes: new T.Color(...S.sisG), isinRenk: new T.Color(...S.renk).multiplyScalar(S.siddet), isinGuc: S.isin, kamas: S.yagmur ? 0 : 1, gece: !!S.gece, kamasR: S.gece ? new T.Color(0.20, 0.26, 0.36) : new T.Color(...S.renk).lerp(new T.Color(1, 1, 1), 0.25) });
    return Gorsel.ortamGokten(ortamSahne);
  }
  // Işık pişirici için: göğün (bulutlarıyla) bütün hâli, küçük tablo
  function birlesik(ad, w, h, tip = T.FloatType) { const G = pisir(ad), rt = hedefYap(w, h, tip), m = Gorsel.gecis('precision highp float; varying vec2 vUv; uniform sampler2D a, b; uniform vec2 k; void main() { vec3 s = vec3( 0.0 ); for ( int j = 0; j < 12; j ++ ) for ( int i = 0; i < 12; i ++ ) { vec2 u = vUv + ( ( vec2( float( i ), float( j ) ) + 0.5 ) / 12.0 - 0.5 ) * k; vec4 c = texture2D( b, u ); s += min( texture2D( a, u ).rgb * c.a + c.rgb, vec3( 60.0 ) ); } gl_FragColor = vec4( s / 144.0, 1.0 ); }', { a: { value: G.gok.texture }, b: { value: G.b0.rt.texture }, k: { value: new T.Vector2(1 / w, 1 / h) } }); Gorsel.gec(m, rt); const d = new Float32Array(w * h * 4); Gorsel.ren.readRenderTargetPixels(rt, 0, 0, w, h, d); Gorsel.ren.setRenderTarget(null); rt.dispose(); m.dispose(); return d; }
  function unut() { for (const G of depo.values()) gokSil(G); depo.clear(); isler.clear(); g3?.dispose(); dag?.dispose(); g3 = dag = aktif = null; }      // ekran kartındaki gökyüzleri silindi
  return { SAATLER, kur, ayarla, pisir, hazirla, guncelle, birlesik, unut, varMi, yonBul, get dom() { return dom; }, get aktif() { return aktif; }, get secili() { return secili; }, get gece() { return !!SAATLER[secili]?.gece; } };
})();
