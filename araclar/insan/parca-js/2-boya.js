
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
