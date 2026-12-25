// =============================================================
// Kümes Soygunu - KÖY MALZEMELERİ: ahşap damarı, moloz taş duvar, kesme taş, kireç sıva, çayır, toprak yol, kiremit…
// Hepsi açılışta ekran kartında hesaplanır; hiç resim dosyası yoktur. Yazım kuralı doku.js'teki gibidir:
//   y(u) → yükseklik (metre) + 3 yardımcı değer     b(u, h) → renk, pürüz, ek maske
// =============================================================
(() => {
  // ortak parçalar
  const TEL = /* glsl */`
// bir hücrede bir çöp/ot teli: dönen değer (yükseklik 0-1, uzunluk boyunca yer, kimlik)
vec3 telKat( vec2 u, float n, float boy, float en, float t ) { vec2 p = u * n, i0 = floor( p ), f = fract( p ); vec3 s = vec3( 0.0 );
	for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 g = vec2( x, y ), id = mod( i0 + g, n ), r = h22( id + t * 3.7 ), r2 = h22( id + t * 9.1 + 40.0 ); float a = r2.x * 6.2831853; vec2 d = vec2( cos( a ), sin( a ) ), q = f - g - r;
		float L = boy * ( 0.6 + 0.6 * r2.y ), k = clamp( dot( q, d ) / L + 0.5, 0.0, 1.0 ); vec2 eg = vec2( -d.y, d.x ) * ( k * k - 0.33 ) * L * ( r.x - 0.5 ) * 0.9; float w = en * ( 1.0 - 0.80 * k ), m = distance( q, d * ( k - 0.5 ) * L + eg );
		float h = smoothstep( w, w * 0.35, m ) * ( 0.35 + 0.65 * r.y ) * ( 0.55 + 0.45 * k ); if ( h > s.x ) s = vec3( h, k, h12( id + t + 77.0 ) ); }
	return s; }
`;
  const YARIK = /* glsl */`
float yarik( vec2 u, vec2 n, float en, float olas, float t ) { vec2 p = u * n, i = mod( floor( p ), n ), f = fract( p ); vec2 r = h22( i + t * 5.3 ), r2 = h22( i + t * 11.9 + 20.0 ); float b = 0.35 + 0.65 * r2.x, k = ( f.y - 0.5 ) / b * 2.0, uc = 1.0 - k * k; if ( r.x > olas || uc <= 0.0 ) return 0.0;
	float x = 0.25 + 0.5 * r.y + ( gk( vec2( u.x, u.y ), vec2( 3.0, n.y * 5.0 ), t ) - 0.5 ) * 0.09; return smoothstep( en * uc, en * uc * 0.25, abs( f.x - x ) ); }
`;
  const T = {
    // ----- Ahşap: gerçek kütükten biçilmiş gibi; halkalar, "katedral" damarlar, ince gözenekler, seyrek budak. Damar v yönünde -----
    mese: { olcek: 2.0, boy: 2, y: YARIK + /* glsl */`
vec4 y( vec2 u ) {
	float s1 = fbm( u, vec2( 3.0, 1.0 ), 4, 2.0 ) - 0.5, s2 = fbm( u, vec2( 14.0, 3.0 ), 4, 3.0 ) - 0.5;
	vec4 bk = vor( u, vec2( 5.0, 3.0 ), 1.0 ); float bvar = step( 0.80, bk.z ), bd = bk.x; vec2 yo = vec2( cos( bk.w ), sin( bk.w ) );
	float x = u.x + s1 * 0.050 + s2 * 0.0085 + bvar * yo.x * exp( - bd * bd * 40.0 ) * 0.016;
	float k = x * 5.0, id = mod( floor( k ), 5.0 ), m = abs( fract( k ) - 0.5 ) * 0.40, d = 0.012 + 0.085 * gk( vec2( id / 5.0 + 0.1, u.y ), vec2( 5.0, 3.0 ), 7.0 );
	float q = sqrt( m * m + d * d ), t = fract( q * 150.0 + s2 * 1.2 + id * 0.37 ), gec = smoothstep( 0.30, 0.86, t ) * smoothstep( 1.0, 0.93, t ); gec *= 0.55 + 0.45 * gk( vec2( u.x, u.y ), vec2( 9.0, 4.0 ), 12.0 );
	float bu = bvar * smoothstep( 0.115, 0.075, bd ), bh = 0.5 + 0.5 * sin( bd * 260.0 + s2 * 6.0 );
	float lif = fbm( vec2( x, u.y ), vec2( 210.0, 5.0 ), 4, 3.0 ), ince = gk( vec2( x, u.y ), vec2( 620.0, 26.0 ), 4.0 );
	vec2 gp = vec2( x * 420.0, u.y * 34.0 ); float gid = h12( mod( floor( gp ), vec2( 420.0, 34.0 ) ) + 3.0 ), goz = step( 0.80, gid ) * smoothstep( 0.5, 0.2, abs( fract( gp.x ) - 0.5 ) ) * smoothstep( 0.5, 0.3, abs( fract( gp.y ) - 0.5 ) ) * ( 0.35 + 0.65 * gec );
	float cat = max( yarik( vec2( x, u.y ), vec2( 24.0, 5.0 ), 0.020, 0.24, 5.0 ), yarik( vec2( x + 0.013, u.y + 0.07 ), vec2( 38.0, 9.0 ), 0.026, 0.20, 6.0 ) * 0.7 );
	gec = mix( gec, 0.55 + 0.45 * bh, bu );
	return vec4( gec * 0.00022 + lif * 0.00085 + ince * 0.00022 - goz * 0.00050 - cat * 0.0024 + bu * 0.0004, gec, max( cat, goz * 0.42 ), lif * 0.75 + ince * 0.25 + bu * 10.0 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float bu = step( 5.0, h.w ), l = h.w - bu * 10.0, n = fbm( u, vec2( 4.0, 2.0 ), 5, 9.0 ), n2 = fbm( u, vec2( 26.0, 3.0 ), 4, 10.0 );
	c = mix( R( 188.0, 145.0, 100.0 ), R( 118.0, 78.0, 46.0 ), sat( h.y * 0.66 + ( 0.55 - l ) * 0.95 ) );
	c = mix( c, R( 92.0, 56.0, 32.0 ), bu * ( 0.45 + 0.35 * h.y ) ); c *= 0.80 + 0.26 * n + 0.18 * n2; c *= 1.0 - 0.60 * h.z; p = 0.56 + 0.20 * l + 0.12 * h.z; e = h.z; }`, ao: 3 },

    // ----- Moloz taş duvar: irili ufaklı toplama taşlar, arası kireç harçlı; ek = harç -----
    moloz: { olcek: 2.6, boy: 2, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 12.0 ), 5, 1.0 ), fbm( u, vec2( 12.0 ), 5, 2.0 ) ) - 0.5 ) * 0.034;
	vec4 a = vor( w, vec2( 8.0, 13.0 ), 3.0 ), g = vor( w + 0.31, vec2( 23.0, 31.0 ), 6.0 ), f = vor( w + a.z, vec2( 34.0, 40.0 ), 9.0 ); float kn = a.y - a.x;
	float t = smoothstep( 0.055, 0.115, kn + ( fbm( u, vec2( 60.0 ), 3, 5.0 ) - 0.5 ) * 0.05 ), si = smoothstep( 0.05, 0.42, kn ), tg = smoothstep( 0.10, 0.20, g.y - g.x ) * smoothstep( 0.17, 0.07, kn ) * step( 0.45, g.z );
	float n = fbm( u, vec2( 26.0 ), 7, 1.0 ), kr = sirt( u + a.z * 0.37, vec2( 13.0, 19.0 ), 6, 5.0 ), eg = dot( vec2( cos( a.w ), sin( a.w ) ) * a.x, vec2( kx( a.z, 13.0 ) - 0.5, kx( a.z, 7.0 ) - 0.5 ) );
	float yuz = ( kx( f.z, 3.0 ) - 0.5 ) * 0.006 * smoothstep( 0.0, 0.25, f.y - f.x ), oy = smoothstep( 0.66, 0.80, fbm( u, vec2( 90.0 ), 4, 12.0 ) );
	float ty = 0.010 + 0.014 * sqrt( si ) + 0.012 * kx( a.z, 5.0 ) + eg * 0.034 + yuz + kr * 0.009 + n * 0.013 - oy * 0.005, ha = 0.017 + n * 0.011 + fbm( u, vec2( 190.0 ), 3, 8.0 ) * 0.005;
	float h = mix( ha, ty, t ); h = max( h, tg * ( 0.017 + 0.006 * g.z + n * 0.006 ) ); float ta = max( t, tg );
	return vec4( h, ta, tg > t ? kx( g.z, 9.0 ) : kx( a.z, 3.0 ), kr * ( 1.0 - oy * 0.5 ) ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 7.0 ), 6, 11.0 ), k = fbm( u, vec2( 70.0 ), 4, 13.0 ), s = gk( u, vec2( 640.0 ), 14.0 ), s2 = gk( u, vec2( 260.0 ), 24.0 ), l = smoothstep( 0.56, 0.70, fbm( u, vec2( 18.0 ), 6, 15.0 ) ), pas = smoothstep( 0.52, 0.74, fbm( u, vec2( 11.0 ), 5, 17.0 ) ), r = h.z;
	vec3 t = r < 0.34 ? R( 168.0, 158.0, 142.0 ) : r < 0.60 ? R( 184.0, 170.0, 146.0 ) : r < 0.74 ? R( 142.0, 136.0, 128.0 ) : r < 0.86 ? R( 176.0, 154.0, 124.0 ) : r < 0.93 ? R( 156.0, 134.0, 116.0 ) : R( 202.0, 194.0, 178.0 );
	t *= 0.62 + 0.40 * n + 0.38 * k; t *= 0.80 + 0.24 * s + 0.16 * s2; t *= 0.78 + 0.32 * h.w; t = mix( t, t * vec3( 1.12, 0.88, 0.64 ), pas * 0.55 ); t = mix( t, R( 176.0, 176.0, 156.0 ) * ( 0.7 + 0.5 * k ), l * 0.42 );
	vec3 m = R( 188.0, 172.0, 146.0 ) * ( 0.56 + 0.46 * n + 0.26 * s + 0.10 * s2 );
	c = mix( m, t, h.y ); p = 0.94; e = 1.0 - h.y; }`, ao: 1.7 },

    // ----- Kesme taş: murç izli, açık renkli; köşe taşı, söve, eşik, basamak -----
    kesme: { olcek: 1.6, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) {
	float n = fbm( u, vec2( 7.0 ), 6, 1.0 ), iz = u.x * 1.0 + u.y * 1.0 + ( fbm( u, vec2( 9.0 ), 3, 2.0 ) - 0.5 ) * 0.014, m = abs( fract( iz * 116.0 ) - 0.5 ) * 2.0; float mk = gk( u, vec2( 12.0, 12.0 ), 5.0 ) * smoothstep( 0.36, 0.62, fbm( vec2( u.x + u.y, u.x - u.y ), vec2( 58.0, 22.0 ), 3, 31.0 ) );
	vec2 uw = u + ( vec2( fbm( u, vec2( 70.0 ), 3, 21.0 ), fbm( u, vec2( 70.0 ), 3, 22.0 ) ) - 0.5 ) * 0.022; vec4 dv = vor( uw, vec2( 62.0 ), 4.0 ); float del = smoothstep( 0.34, 0.05, dv.x / ( 0.45 + 0.85 * kx( dv.z, 5.0 ) ) ) * step( 0.80, dv.z ) * smoothstep( 0.42, 0.60, fbm( u, vec2( 6.0 ), 4, 23.0 ) );
	float as = fbm( u, vec2( 26.0 ), 5, 7.0 ); return vec4( n * 0.016 + m * 0.0013 * smoothstep( 0.18, 0.55, mk ) + as * 0.0060 + fbm( u, vec2( 90.0 ), 4, 3.0 ) * 0.0032 - del * 0.0050, n * 0.5 + as * 0.5, del, m * mk ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float k = fbm( u, vec2( 4.0 ), 6, 9.0 ), s = gk( u, vec2( 420.0 ), 10.0 ), l = smoothstep( 0.60, 0.74, fbm( u, vec2( 13.0 ), 5, 15.0 ) );
	c = mix( R( 132.0, 120.0, 102.0 ), R( 212.0, 198.0, 170.0 ), sat( ( k - 0.5 ) * 1.5 + ( h.y - 0.5 ) * 1.6 + 0.55 ) ) * ( 0.84 + 0.28 * s ) * ( 0.90 + 0.12 * h.w ) * ( 1.0 - 0.30 * h.z ); c = mix( c, R( 146.0, 150.0, 120.0 ), l * 0.45 ); p = 0.9; e = 0.0; }`, ao: 4 },

    // ----- Eski kireç sıva: dalgalı, kılcal çatlaklı; yer yer dökülmüş, altından çamur ve saman görünür. ek = dökük yer -----
    sivali: { olcek: 3.2, boy: 2, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 16.0 ), 5, 5.0 ), fbm( u, vec2( 16.0 ), 5, 6.0 ) ) - 0.5 ) * 0.050; float bol = fbm( u, vec2( 4.0 ), 6, 21.0 ), dok = smoothstep( 0.715, 0.728, bol + ( fbm( u, vec2( 60.0 ), 3, 22.0 ) - 0.5 ) * 0.030 ), ken = smoothstep( 0.670, 0.720, bol ) * ( 1.0 - dok );
	vec4 k = vor( w, vec2( 5.0 ), 4.0 ); float cat = smoothstep( 0.0085, 0.0, k.y - k.x ) * smoothstep( 0.52, 0.72, fbm( u, vec2( 5.0 ), 4, 7.0 ) + ken * 0.3 );
	float dal = fbm( u, vec2( 6.0, 5.0 ), 5, 2.0 ), mal = sirt( u + dal * 0.03, vec2( 9.0, 5.0 ), 3, 3.0 ), ru = fbm( u, vec2( 260.0 ), 3, 1.0 ), ca = fbm( u, vec2( 40.0 ), 5, 8.0 );
	return vec4( mix( 0.0100 + dal * 0.0075 + mal * 0.0009 + ru * 0.0010 - cat * 0.0022 + ken * 0.0014, ca * 0.0080 + ru * 0.0016, dok ), dok, cat, mix( ru, ca, dok ) ); }`, b: TEL + /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 3.0 ), 6, 11.0 ), k = fbm( u, vec2( 10.0 ), 5, 12.0 ), a = fbm( u, vec2( 34.0, 2.0 ), 4, 13.0 ); vec3 tl = telKat( u, 46.0, 1.1, 0.055, 3.0 );
	vec3 s = vec3( 0.80, 0.77, 0.70 ) * ( 0.90 + 0.16 * n ) * ( 0.95 + 0.08 * h.w ); s = mix( s, vec3( 0.66, 0.59, 0.48 ), smoothstep( 0.50, 0.78, k ) * 0.34 + smoothstep( 0.55, 0.80, a ) * 0.16 ); s *= 1.0 - 0.42 * h.z;
	vec3 m = R( 150.0, 124.0, 94.0 ) * ( 0.62 + 0.62 * h.w ); m = mix( m, R( 196.0, 174.0, 130.0 ), smoothstep( 0.1, 0.5, tl.x ) * 0.65 );
	c = mix( s, m, h.y ); p = 0.93; e = h.y; }`, ao: 3 },

    // ----- Çayır: yukarıdan bakınca iç içe geçmiş ot telleri, aralarında toprak, kuru tel, yonca. ek = yeşillik -----
    cayir: { olcek: 2.4, boy: 2, y: TEL + /* glsl */`
vec4 y( vec2 u ) {
	vec3 en = vec3( 0.0 ); float kat = 0.0; for ( int i = 0; i < 9; i ++ ) { float f = float( i ); vec3 a = telKat( u + vec2( f * 0.137, f * 0.291 ), 62.0 + f * 9.0, 1.45, 0.120, f + 2.0 ); a.x = a.x * 0.55 + f * 0.050 * step( 0.02, a.x ); if ( a.x > en.x ) { en = a; kat = f; } }
	vec4 yv = vor( u, vec2( 26.0 ), 31.0 ); float yon = smoothstep( 0.62, 0.74, fbm( u, vec2( 4.0 ), 4, 33.0 ) ) * step( 0.45, yv.z ), ya = yv.x * 1.9, uc = 0.62 + 0.38 * cos( 3.0 * yv.w + yv.z * 40.0 ), yp2 = smoothstep( uc * 0.62, uc * 0.50, ya ) * yon; if ( yp2 > 0.3 ) { en = vec3( 0.80 + 0.1 * cos( ya * 20.0 ), 0.5, yv.z * 0.5 ); kat = 9.0; }
	float tp = fbm( u, vec2( 40.0 ), 5, 14.0 ) * 0.16;
	return vec4( max( en.x, tp ) * 0.026 + fbm( u, vec2( 7.0 ), 5, 15.0 ) * 0.045, step( tp, en.x ), en.y, en.z * 0.9 + kat * 1.0 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float kat = floor( h.w + 0.001 ), r = ( h.w - kat ) / 0.9, n = fbm( u, vec2( 5.0 ), 6, 11.0 ), k = fbm( u, vec2( 7.0 ), 5, 12.0 );
	vec3 o = mix( R( 72.0, 92.0, 36.0 ), R( 116.0, 134.0, 58.0 ), sat( h.z * 0.45 + r * 0.45 ) ); o *= 0.80 + 0.055 * kat; o = mix( o, R( 156.0, 142.0, 88.0 ), step( 0.90, r ) * step( kat, 7.5 ) * 0.6 ); o = mix( o, R( 134.0, 138.0, 66.0 ), smoothstep( 0.50, 0.72, k ) * 0.45 );
	if ( kat > 8.5 ) o = R( 70.0, 98.0, 44.0 ) * ( 0.85 + 0.35 * r );
	vec3 t = R( 84.0, 74.0, 46.0 ) * ( 0.60 + 0.6 * n ); c = mix( t, o * ( 0.80 + 0.36 * n ), h.y ); p = mix( 0.96, 0.84, h.y ); e = h.y; }`, ao: 1.0 },
    // ----- Yaşlı ağaç kabuğu: birbirine örülen ince uzun sırtlar, aralarında derin yarıklar, sırtlarda enine çatlaklar -----
    agackabuk: { olcek: 1.5, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( fbm( u, vec2( 7.0, 3.0 ), 4, 1.0 ), fbm( u, vec2( 5.0, 3.0 ), 4, 2.0 ) ) - 0.5 ) * vec2( 0.075, 0.14 ); w.x += ( gk( u, vec2( 26.0, 11.0 ), 4.0 ) - 0.5 ) * 0.016; w += ( vec2( gk( u, vec2( 90.0, 60.0 ), 5.0 ), gk( u, vec2( 90.0, 60.0 ), 6.0 ) ) - 0.5 ) * 0.006;
	vec4 k = vor( w, vec2( 23.0, 5.0 ), 1.0 ), q = vor( w * 1.0 + 0.37, vec2( 41.0, 19.0 ), 2.0 ); float lif = fbm( w, vec2( 130.0, 12.0 ), 4, 3.0 ), n = fbm( u, vec2( 44.0, 28.0 ), 5, 7.0 );
	float s1 = smoothstep( 0.015, 0.46, k.y - k.x + ( n - 0.5 ) * 0.16 ), s2 = smoothstep( 0.0, 0.24, q.y - q.x + ( lif - 0.5 ) * 0.10 ), o = s1 * ( 0.80 + 0.20 * s2 );
	return vec4( o * 0.026 + lif * 0.0055 + n * 0.0075, o, n * 0.6 + lif * 0.4, h12( vec2( k.z * 91.0, 3.0 ) ) ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 6.0, 4.0 ), 6, 5.0 ), l = smoothstep( 0.54, 0.74, fbm( u, vec2( 9.0, 7.0 ), 6, 15.0 ) ), s = gk( u, vec2( 380.0 ), 8.0 ), g = pow( sat( h.y ), 1.3 );
	vec3 t = mix( R( 112.0, 98.0, 82.0 ), R( 152.0, 141.0, 126.0 ), sat( h.z * 1.5 - 0.30 + ( h.w - 0.5 ) * 0.35 ) ) * ( 0.74 + 0.42 * n ) * ( 0.90 + 0.18 * s ); t = mix( t, R( 142.0, 146.0, 124.0 ) * ( 0.72 + 0.44 * n ), l * 0.38 * g );
	c = mix( R( 80.0, 65.0, 52.0 ) * ( 0.8 + 0.4 * n ), t, g ); p = 0.96; e = 1.0 - h.y; }`, ao: 1.7 },
    // ----- Dere taşı / tarla kayası: pütürlü yüzey, yosun ve liken lekeleri -----
    kayaparca: { olcek: 1.6, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { float n = fbm( u, vec2( 5.0 ), 8, 1.0 ), s = sirt( u, vec2( 4.0, 6.0 ), 6, 6.0 ), c = smoothstep( 0.88, 0.98, sirt( u + 0.3, vec2( 3.0 ), 2, 9.0 ) ); return vec4( n * 0.040 + s * 0.018 - c * 0.006, c, n, s ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 4.0 ), 6, 11.0 ), k = fbm( u, vec2( 60.0 ), 4, 13.0 ), l = smoothstep( 0.54, 0.68, fbm( u, vec2( 9.0 ), 6, 12.0 ) ), y = smoothstep( 0.60, 0.74, fbm( u, vec2( 6.0 ), 6, 16.0 ) );
	c = mix( R( 142.0, 134.0, 122.0 ), R( 186.0, 176.0, 158.0 ), sat( n * 0.9 + h.w * 0.3 - 0.1 ) ) * ( 0.70 + 0.44 * k ) * ( 0.84 + 0.32 * gk( u, vec2( 340.0 ), 14.0 ) ); c = mix( c, R( 196.0, 194.0, 172.0 ), l * 0.35 ); c = mix( c, R( 104.0, 112.0, 72.0 ), y * 0.55 ); c *= 1.0 - 0.35 * h.y; p = 0.93; e = h.y; }`, ao: 2 },

    // ----- Toprak yol: çiğnenmiş, ince çakıllı, saman çöplü, tekerlek ve ayak izli -----
    yol: { olcek: 4.0, boy: 2, y: TEL + /* glsl */`
vec4 y( vec2 u ) {
	vec2 w = u + ( vec2( gk( u, vec2( 30.0 ), 1.0 ), gk( u, vec2( 30.0 ), 2.0 ) ) - 0.5 ) * 0.010; vec4 a = vor( w, vec2( 46.0 ), 3.0 ), g = vor( w + 0.4, vec2( 118.0 ), 4.0 ); float yer = smoothstep( 0.42, 0.66, fbm( u, vec2( 5.0 ), 4, 5.0 ) );
	float ta = step( 0.86 - yer * 0.10, a.z ) * sqrt( max( 0.0, 1.0 - pow( a.x / ( 0.22 + 0.20 * kx( a.z, 31.0 ) ), 2.0 ) ) ), tg = step( 0.62, g.z ) * sqrt( max( 0.0, 1.0 - pow( g.x / 0.36, 2.0 ) ) );
	float dz = fbm( u, vec2( 6.0 ), 6, 6.0 ), ince = fbm( u, vec2( 150.0 ), 4, 7.0 ); vec3 tl = telKat( u, 24.0, 0.85, 0.030, 5.0 ); float cop = step( 0.62, tl.z ) * smoothstep( 0.05, 0.3, tl.x );
	vec4 ck = vor( u + dz * 0.03, vec2( 9.0 ), 9.0 ); float cat = smoothstep( 0.022, 0.0, ck.y - ck.x ) * smoothstep( 0.50, 0.30, fbm( u, vec2( 4.0 ), 4, 10.0 ) );
	return vec4( dz * 0.040 + ince * 0.0045 + ta * 0.012 + tg * 0.0040 + cop * 0.002 - cat * 0.006, max( ta, tg * 0.7 ), cop, cat ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	vec2 w = u + ( vec2( gk( u, vec2( 30.0 ), 1.0 ), gk( u, vec2( 30.0 ), 2.0 ) ) - 0.5 ) * 0.010; float cat = h.w, r = kx( vor( w, vec2( 46.0 ), 3.0 ).z, 17.0 ), n = fbm( u, vec2( 5.0 ), 6, 11.0 ), k = fbm( u, vec2( 60.0 ), 4, 12.0 ), s = gk( u, vec2( 800.0 ), 13.0 );
	c = mix( R( 118.0, 92.0, 62.0 ), R( 178.0, 148.0, 108.0 ), sat( n * 0.8 + k * 0.4 - 0.1 ) ) * ( 0.82 + 0.34 * s ); vec3 t = mix( R( 126.0, 118.0, 106.0 ), R( 196.0, 182.0, 158.0 ), r ) * ( 0.8 + 0.3 * k );
	c = mix( c, t, smoothstep( 0.2, 0.6, h.y ) * 0.85 ); c = mix( c, R( 206.0, 176.0, 112.0 ), h.z * 0.8 ); c *= 1.0 - 0.5 * cat; p = 0.96; e = h.y; }`, ao: 3 },

    // ----- Pişmiş toprak (kiremit, saksı, küp): gözenekli, kireç lekeli, yosunlu -----
    kil: { olcek: 0.9, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { float n = fbm( u, vec2( 6.0, 4.0 ), 6, 1.0 ), g = fbm( u, vec2( 180.0 ), 3, 2.0 ), cz = fbm( u, vec2( 3.0, 90.0 ), 3, 3.0 ), l = smoothstep( 0.62, 0.80, fbm( u, vec2( 34.0 ), 5, 4.0 ) ), d = smoothstep( 0.30, 0.12, vor( u, vec2( 60.0 ), 5.0 ).x ) * step( 0.90, vor( u, vec2( 60.0 ), 5.0 ).z );
	return vec4( n * 0.0030 + g * 0.0007 + cz * 0.0009 + l * 0.0007 - d * 0.0016, n, l, g ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float k = fbm( u, vec2( 4.0 ), 6, 9.0 ), y = smoothstep( 0.56, 0.74, fbm( u, vec2( 9.0 ), 5, 14.0 ) ); c = mix( R( 150.0, 86.0, 60.0 ), R( 196.0, 130.0, 94.0 ), sat( h.y * 0.8 + k * 0.4 - 0.12 ) ) * ( 0.84 + 0.30 * h.w );
	c = mix( c, R( 96.0, 78.0, 64.0 ), smoothstep( 0.50, 0.85, k ) * 0.35 ); c = mix( c, R( 182.0, 172.0, 148.0 ), h.z * 0.40 ); c = mix( c, R( 96.0, 92.0, 60.0 ), y * 0.18 ); p = 0.88; e = h.z; }`, ao: 3 },

    // ----- Taş döşeme: yassı, düzensiz sal taşları; araları topraklı, otlu. ek = derz -----
    saltasi: { olcek: 3.2, boy: 2, y: /* glsl */`
vec4 y( vec2 u ) { vec2 w = u + ( vec2( fbm( u, vec2( 9.0 ), 4, 1.0 ), fbm( u, vec2( 9.0 ), 4, 2.0 ) ) - 0.5 ) * 0.035; vec4 a = vor( w, vec2( 6.0 ), 3.0 ); float kn = a.y - a.x, t = smoothstep( 0.012, 0.050, kn + ( fbm( u, vec2( 48.0 ), 3, 8.0 ) - 0.5 ) * 0.03 ), n = fbm( u, vec2( 11.0 ), 6, 4.0 ), ka = sirt( u + a.z, vec2( 5.0 ), 4, 6.0 );
	float eg = dot( vec2( cos( a.w ), sin( a.w ) ) * a.x, vec2( kx( a.z, 13.0 ) - 0.5, kx( a.z, 7.0 ) - 0.5 ) ); return vec4( t * ( 0.007 + 0.006 * kx( a.z, 5.0 ) + eg * 0.012 ) + smoothstep( 0.02, 0.30, kn ) * 0.004 + n * 0.007 + ka * 0.004 * t + fbm( u, vec2( 170.0 ), 3, 5.0 ) * 0.0016, t, kx( a.z, 3.0 ), ka ); }`, b: TEL + /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 5.0 ), 6, 11.0 ), k = fbm( u, vec2( 50.0 ), 4, 12.0 ), s = gk( u, vec2( 700.0 ), 13.0 ), r = h.z; vec3 t = mix( r < 0.5 ? R( 146.0, 138.0, 124.0 ) : R( 168.0, 152.0, 126.0 ), R( 122.0, 116.0, 110.0 ), step( 0.78, r ) ) * ( 0.62 + 0.40 * n + 0.30 * k ) * ( 0.88 + 0.22 * s ) * ( 0.86 + 0.2 * h.w );
	vec3 d = R( 142.0, 122.0, 94.0 ) * ( 0.62 + 0.46 * n + 0.22 * s ); vec3 o = telKat( u, 60.0, 1.3, 0.10, 4.0 ); d = mix( d, R( 88.0, 108.0, 44.0 ) * ( 0.6 + 0.6 * o.y ), smoothstep( 0.1, 0.3, o.x ) * smoothstep( 0.42, 0.56, n ) ); c = mix( d, t, h.y ); p = mix( 0.96, 0.80, h.y ); e = 1.0 - h.y; }`, ao: 1.8 },

    // ----- Çuval bezi (jüt): kaba seyrek dokuma -----
    cuvalbezi: { olcek: 0.24, boy: 0.5, y: /* glsl */`
vec4 y( vec2 u ) { vec2 w = u + ( vec2( gk( u, vec2( 9.0 ), 1.0 ), gk( u, vec2( 9.0 ), 2.0 ) ) - 0.5 ) * 0.012, p = w * 36.0, i = floor( p ), f = fract( p ) - 0.5; float cp = mod( i.x + i.y, 2.0 ), ka = 0.40 + 0.08 * h12( vec2( mod( i.x, 36.0 ), 1.0 ) ), kb = 0.40 + 0.08 * h12( vec2( 2.0, mod( i.y, 36.0 ) ) );
	float a = sqrt( max( 0.0, 1.0 - pow( f.x / ka, 2.0 ) ) ) * ( cp > 0.5 ? 0.75 + 0.25 * cos( f.y * PI ) : 0.45 ), c = sqrt( max( 0.0, 1.0 - pow( f.y / kb, 2.0 ) ) ) * ( cp > 0.5 ? 0.45 : 0.75 + 0.25 * cos( f.x * PI ) ), m = max( a, c ), l = gk( u, vec2( 260.0, 300.0 ), 5.0 );
	return vec4( m * 0.0014 + l * 0.0003 + fbm( u, vec2( 5.0 ), 3, 6.0 ) * 0.002, m, l, a > c ? 1.0 : 0.0 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 5.0 ), 5, 8.0 ); c = vec3( 0.36 + 0.66 * h.y ) * ( 0.80 + 0.30 * h.z ) * ( 0.86 + 0.24 * n ); p = 0.95; e = h.w; }`, ao: 4 },

    // ----- Halı/kilim yüzeyi, kadife döşeme: sık ilmek, hafif ezik; renk parçadan gelir -----
    ilmek: { olcek: 0.30, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { vec2 p = u * vec2( 64.0, 76.0 ), i = floor( p ), f = fract( p ) - 0.5; float r = h12( mod( i, vec2( 64.0, 76.0 ) ) + 3.0 ), h = sqrt( max( 0.0, 1.0 - dot( f, f ) * 3.4 ) ), l = gk( u, vec2( 330.0 ), 2.0 ); return vec4( h * 0.0012 * ( 0.75 + 0.5 * r ) + l * 0.0004 + fbm( u, vec2( 4.0 ), 4, 5.0 ) * 0.0030, h, r, l ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 3.0 ), 5, 8.0 ); c = vec3( 0.55 + 0.45 * h.y ) * ( 0.84 + 0.30 * h.z ) * ( 0.84 + 0.30 * n ); p = 0.97; e = 0.0; }`, ao: 3 },
    // ----- Döşemelik kadife/fitilli kumaş: yumuşak, ezik izli -----
    kadife: { olcek: 0.8, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { float n = fbm( u, vec2( 5.0 ), 5, 1.0 ), k = sirt( u + n * 0.05, vec2( 4.0, 3.0 ), 4, 2.0 ), l = gk( u, vec2( 420.0, 380.0 ), 3.0 ), l2 = gk( u, vec2( 240.0 ), 4.0 ); return vec4( n * 0.0050 + k * 0.0016 + l * 0.00035 + l2 * 0.0003, n, k, l ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float s = fbm( u, vec2( 9.0, 5.0 ), 5, 8.0 ); c = vec3( 0.70 + 0.22 * h.y + 0.22 * s ) * ( 0.88 + 0.20 * h.w ); p = 0.92; e = h.z; }`, ao: 2 },

    // ----- Karo siman: eski köy evlerinin yıldızlı mutfak zemini; basılan yerde solmuş -----
    karosiman: { olcek: 0.8, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { vec2 p = u * 4.0, i = mod( floor( p ), 4.0 ), f = fract( p ) - 0.5; float r = h12( i + 5.0 ), e = 0.5 - max( abs( f.x ), abs( f.y ) ), kir = ( fbm( u, vec2( 60.0 ), 3, 2.0 ) - 0.5 ) * 0.010, d = smoothstep( 0.013, 0.005, e + kir ), as = fbm( u, vec2( 5.0 ), 5, 8.0 ), ce = sirt( u, vec2( 3.0, 7.0 ), 4, 9.0 );
	vec2 eg = h22( i + 11.0 ) - 0.5; return vec4( r * 0.0009 + dot( f, eg ) * 0.0032 - d * 0.0016 - as * 0.0006 + gk( u, vec2( 260.0 ), 3.0 ) * 0.00022 - smoothstep( 0.86, 0.97, ce ) * 0.0005, d, r, as ); }`, b: /* glsl */`
float kn( float d ) { return smoothstep( 0.006, -0.006, d ); }
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { vec2 f = fract( u * 4.0 ) - 0.5, a = abs( f ); float L = length( f ), ks = length( vec2( 0.5 ) - a ), s = min( max( a.x, a.y ), ( a.x + a.y ) * 0.7071 ), an = atan( f.y, f.x );
	vec3 fil = R( 210.0, 199.0, 174.0 ), kir = R( 140.0, 66.0, 50.0 ), mav = R( 66.0, 88.0, 100.0 ), har = R( 190.0, 152.0, 92.0 ); c = fil; c = mix( c, mav, kn( s - 0.345 ) ); c = mix( c, fil, kn( s - 0.318 ) ); c = mix( c, kir, kn( s - 0.298 ) ); c = mix( c, fil, kn( L - 0.150 - 0.042 * cos( an * 8.0 ) ) ); c = mix( c, mav, kn( L - 0.092 ) ); c = mix( c, har, kn( L - 0.045 ) );
	c = mix( c, kir, kn( ks - 0.215 ) ); c = mix( c, fil, kn( ks - 0.190 ) ); c = mix( c, mav, kn( ks - 0.120 - 0.030 * cos( atan( 0.5 - a.y, 0.5 - a.x ) * 8.0 ) ) ); c = mix( c, har, kn( ks - 0.050 ) );
	float n = fbm( u, vec2( 40.0 ), 4, 6.0 ), as = smoothstep( 0.42, 0.75, h.w ); c = mix( c, vec3( dot( c, vec3( 0.3, 0.6, 0.1 ) ) ) * vec3( 1.06, 1.0, 0.90 ), 0.22 + 0.30 * as ); c = mix( c, R( 178.0, 168.0, 148.0 ), as * 0.28 ); c *= ( 0.80 + 0.22 * h.z ) * ( 0.84 + 0.30 * n ); c = mix( c, R( 74.0, 64.0, 52.0 ), h.y * 0.85 );
	p = mix( 0.34 + 0.26 * n + 0.18 * as, 0.95, h.y ); e = h.w; }`, ao: 6 },
    // ----- El yapımı sırlı duvar karosu: her biri biraz eğri, ışığı ayrı yansıtır. Rengi parçadan gelir -----
    cini: { olcek: 0.6, boy: 1, y: /* glsl */`
vec4 y( vec2 u ) { vec2 p = u * 5.0, i = mod( floor( p ), 5.0 ), f = fract( p ) - 0.5; float r = h12( i + 2.0 ), e = 0.5 - max( abs( f.x ), abs( f.y ) ) + ( gk( u, vec2( 40.0 ), 1.0 ) - 0.5 ) * 0.012, d = smoothstep( 0.022, 0.010, e ), k = smoothstep( 0.0, 0.085, e ); vec2 eg = h22( i + 7.0 ) - 0.5; float n = fbm( u, vec2( 14.0 ), 4, 4.0 );
	return vec4( dot( f, eg ) * 0.0052 + k * 0.0016 - d * 0.0022 + n * 0.0014, d, r, n ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { float n = fbm( u, vec2( 70.0 ), 3, 6.0 ), k = sirt( u, vec2( 26.0 ), 4, 9.0 ); c = vec3( 0.70 + 0.34 * h.z ) * ( 0.86 + 0.26 * h.w ) * ( 0.94 + 0.10 * n ) * mix( vec3( 1.0 ), vec3( 0.93, 1.02, 1.03 ), h.w ); c *= 1.0 - 0.30 * smoothstep( 0.93, 0.99, k ); c = mix( c, vec3( 0.62, 0.59, 0.52 ), h.y ); p = mix( 0.10 + 0.10 * n, 0.92, h.y ); e = 1.0 - h.y; }`, ao: 5 },
    // ----- Eski yağlı boyalı ahşap: fırça izi, lif boyunca uzun çatlak, yer yer timsah derisi, kenarı keskin kalkmış boya. ek = boya maskesi (0 = çıplak tahta) -----
    boyali: { olcek: 1.3, boy: 1, y: YARIK + /* glsl */`
vec4 y( vec2 u ) {
	float eg = fbm( u, vec2( 4.0, 2.0 ), 4, 2.0 ) - 0.5, x = u.x + eg * 0.022;
	float lif = fbm( vec2( x, u.y ), vec2( 96.0, 4.0 ), 4, 3.0 ), firca = gk( vec2( x, u.y ), vec2( 330.0, 6.0 ), 4.0 ) * 0.6 + gk( vec2( x, u.y ), vec2( 560.0, 13.0 ), 5.0 ) * 0.4;
	float bol = fbm( u, vec2( 4.0, 4.0 ), 5, 21.0 ), par = bol * 0.58 + fbm( vec2( x, u.y ), vec2( 44.0, 7.0 ), 4, 22.0 ) * 0.34 + lif * 0.10;
	float kalk = smoothstep( 0.612, 0.626, par ), dudak = smoothstep( 0.585, 0.612, par ) * ( 1.0 - kalk );
	vec2 w = vec2( x + ( fbm( u, vec2( 36.0, 18.0 ), 3, 8.0 ) - 0.5 ) * 0.012, u.y + ( fbm( u, vec2( 28.0, 28.0 ), 3, 9.0 ) - 0.5 ) * 0.012 );
	vec4 v = vor( w, vec2( 52.0, 26.0 ), 6.0 ); float ag = smoothstep( 0.085, 0.02, v.y - v.x ) * smoothstep( 0.52, 0.62, bol ) * ( 1.0 - kalk );
	float cat = max( yarik( vec2( x, u.y ), vec2( 16.0, 3.0 ), 0.014, 0.30, 5.0 ), yarik( vec2( x + 0.017, u.y + 0.09 ), vec2( 30.0, 7.0 ), 0.020, 0.13, 6.0 ) * 0.8 );
	return vec4( lif * 0.0010 + firca * 0.00014 + ( 1.0 - kalk ) * 0.0008 + dudak * 0.0004 - cat * 0.0024 - ag * 0.0004, kalk, max( cat, ag * 0.34 ), lif * 0.55 + firca * 0.45 ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) {
	float n = fbm( u, vec2( 4.0, 2.0 ), 5, 9.0 ), n2 = fbm( u, vec2( 44.0, 5.0 ), 4, 10.0 );
	vec3 t = mix( R( 98.0, 84.0, 70.0 ), R( 168.0, 149.0, 126.0 ), n2 ) * ( 0.76 + 0.42 * n ), bo = vec3( 0.83 + 0.15 * n ) * ( 0.92 + 0.12 * h.w );
	c = mix( bo, t, h.y ); c *= 1.0 - 0.70 * h.z; p = mix( 0.50 + 0.24 * n, 0.88, h.y ); e = 1.0 - h.y; }`, ao: 3 },
    // ----- Sansar kürkü: v yönünde yatan, tutam tutam ayrılan teller. renk = (telin tonu, tutam, ince ses), ek = telin yüksekliği -----
    sn_kurk: { olcek: 0.30, boy: 1, y: /* glsl */`
vec2 kil( vec2 u, vec2 n, float t ) { vec2 p = u * n; float s = mod( floor( p.x ), n.x ); p.y += h12( vec2( s, t ) ) * n.y; vec2 i = vec2( s, mod( floor( p.y ), n.y ) ); float v = fract( p.y ), x = abs( fract( p.x ) * 2.0 - 1.0 + ( h12( i + t ) - 0.5 ) * 0.5 ), r = h12( i + t + 3.0 );
	return vec2( ( 1.0 - smoothstep( 0.20, 1.0 - 0.60 * v, x ) ) * smoothstep( 0.0, 0.18, v ) * ( 0.50 + 0.50 * r ) * ( 1.0 - 0.30 * v ), h12( i + t + 9.0 ) ); }
vec4 y( vec2 u ) { vec2 w = u; w.x += ( gk( u, vec2( 3.0, 2.0 ), 1.0 ) - 0.5 ) * 0.060 + ( gk( u, vec2( 10.0, 6.0 ), 2.0 ) - 0.5 ) * 0.022;
	float tut = max( kil( w, vec2( 32.0, 7.0 ), 21.0 ).x, kil( w + vec2( 0.017, 0.07 ), vec2( 38.0, 8.0 ), 23.0 ).x * 0.92 );
	vec2 a = kil( w, vec2( 112.0, 12.0 ), 3.0 ), b2 = kil( w + vec2( 0.0041, 0.03 ), vec2( 150.0, 14.0 ), 5.0 ), d = kil( w + 0.013, vec2( 200.0, 17.0 ), 7.0 ); b2.x *= 0.94; d.x *= 0.86; vec2 k = a.x > b2.x ? a : b2; if ( d.x > k.x ) k = d;
	float h = k.x * ( 0.42 + 0.66 * tut ); return vec4( h * 0.0011 + tut * 0.0016, h, tut, k.y ); }`, b: /* glsl */`
void b( vec2 u, vec4 h, out vec3 c, out float p, out float e ) { c = vec3( h.w, h.z, gk( u, vec2( 260.0, 8.0 ), 9.0 ) ); p = 0.70; e = sat( h.y * 1.25 ); }`, ao: 3 },
  };
  for (const ad in T) Doku.TARIF[ad] = T[ad];
})();
