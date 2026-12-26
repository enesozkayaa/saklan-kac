
  // ================= İskelet =================
  const KALCA = KN.kalca, BEL = KN.bel, GOGUS = KN.gogus, BOYUN = KN.boyun, BAS = KN.bas, SUPK = KN.sup, KOPRU = [KN.kopruL, KN.kopruR], KOL = [KN.kolL, KN.kolR], ON = [KN.onL, KN.onR], EL = [KN.elL, KN.elR], UYL = [KN.uylukL, KN.uylukR], BAL = [KN.baldirL, KN.baldirR], AYA = [KN.ayakL, KN.ayakR], PAR = [KN.parmakL, KN.parmakR], ONT = [KN.onTL, KN.onTR], P1 = [KN.is1L, KN.is1R], KOLT = [KN.kolTL, KN.kolTR];
  function euler(o, i, yaw, pit, rol) {
    const cy = cos(yaw), sy = sin(yaw), cx = cos(pit), sx = sin(pit), cz = cos(rol), sz = sin(rol), b0 = sy * sx, b2 = cy * sx;
    o[i] = cy * cz + b0 * sz; o[i + 1] = b0 * cz - cy * sz; o[i + 2] = sy * cx; o[i + 3] = cx * sz; o[i + 4] = cx * cz; o[i + 5] = -sx; o[i + 6] = b2 * sz - sy * cz; o[i + 7] = sy * sz + b2 * cz; o[i + 8] = cy * cx;
  }
  // o = A·B  (o, B ile aynı dizi olabilir ama aynı yer olmamalı)
  function carp(o, i, A, a, B, b) { for (let r = 0; r < 3; r++) { const x = A[a + r * 3], y = A[a + r * 3 + 1], z = A[a + r * 3 + 2], p = x * B[b] + y * B[b + 3] + z * B[b + 6], q = x * B[b + 1] + y * B[b + 4] + z * B[b + 7], s = x * B[b + 2] + y * B[b + 5] + z * B[b + 8]; o[i + r * 3] = p; o[i + r * 3 + 1] = q; o[i + r * 3 + 2] = s; } }
  function eksen(o, i, x, y, z, a) { const c = cos(a), s = sin(a), t = 1 - c; o[i] = t * x * x + c; o[i + 1] = t * x * y - s * z; o[i + 2] = t * x * z + s * y; o[i + 3] = t * x * y + s * z; o[i + 4] = t * y * y + c; o[i + 5] = t * y * z - s * x; o[i + 6] = t * x * z - s * y; o[i + 7] = t * y * z + s * x; o[i + 8] = t * z * z + c; }
  // bağlama çerçevesi: [yön, menteşe, dik]  (menteşe yöne dik hale getirilir)
  function cerceve(dx, dy, dz, hx, hy, hz) { let l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hypot(hx, hy, hz) || 1; hx /= l; hy /= l; hz /= l; return Float64Array.of(dx, dy, dz, hx, hy, hz, dy * hz - dz * hy, dz * hx - dx * hz, dx * hy - dy * hx); }
  // R = yeni çerçeve · eski çerçeveᵀ
  function yonla(o, i, C, dx, dy, dz, hx, hy, hz) {
    let l = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1e-9); dx *= l; dy *= l; dz *= l; const k = dx * hx + dy * hy + dz * hz; hx -= dx * k; hy -= dy * k; hz -= dz * k; l = hx * hx + hy * hy + hz * hz;
    if (l < 1e-10) { hx = abs(dy) < 0.9 ? 0 : 1; hy = abs(dy) < 0.9 ? 1 : 0; hz = 0; const q = dx * hx + dy * hy; hx -= dx * q; hy -= dy * q; hz -= dz * q; l = hx * hx + hy * hy + hz * hz; }
    l = 1 / sqrt(l); hx *= l; hy *= l; hz *= l; const nx = dy * hz - dz * hy, ny = dz * hx - dx * hz, nz = dx * hy - dy * hx;
    for (let e = 0; e < 3; e++) { const a = C[e], b = C[3 + e], c = C[6 + e]; o[i + e] = dx * a + hx * b + nx * c; o[i + 3 + e] = dy * a + hy * b + ny * c; o[i + 6 + e] = dz * a + hz * b + nz * c; }
  }
  const TA = new Float64Array(9), TB = new Float64Array(9);
  function cocuk(k, c, a) { const J = k.t.J, R = k.R, P = k.P, i = a * 9, x = J[c * 3] - J[a * 3], y = J[c * 3 + 1] - J[a * 3 + 1], z = J[c * 3 + 2] - J[a * 3 + 2]; P[c * 3] = P[a * 3] + R[i] * x + R[i + 1] * y + R[i + 2] * z; P[c * 3 + 1] = P[a * 3 + 1] + R[i + 3] * x + R[i + 4] * y + R[i + 5] * z; P[c * 3 + 2] = P[a * 3 + 2] + R[i + 6] * x + R[i + 7] * y + R[i + 8] * z; }
  function kop(k, c, a) { const R = k.R; for (let e = 0; e < 9; e++) R[c * 9 + e] = R[a * 9 + e]; }
  // a kemiğinin (bağlama uzayındaki) bir noktası / yönü şimdi nerede?
  function nokta(k, a, x, y, z, o, i = 0) { const J = k.t.J, R = k.R, P = k.P, q = a * 9; x -= J[a * 3]; y -= J[a * 3 + 1]; z -= J[a * 3 + 2]; o[i] = P[a * 3] + R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = P[a * 3 + 1] + R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = P[a * 3 + 2] + R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }
  function yonu(k, a, x, y, z, o, i = 0) { const R = k.R, q = a * 9; o[i] = R[q] * x + R[q + 1] * y + R[q + 2] * z; o[i + 1] = R[q + 3] * x + R[q + 4] * y + R[q + 5] * z; o[i + 2] = R[q + 6] * x + R[q + 7] * y + R[q + 8] * z; }

  // ---------- Bacak (aşçı): bilek yeri, ayak yönü; ayak halının eğimine uyar ----------
  function bacak(k, i, ax, ay, az, yon, eg, rl, splay) {
    const t = k.t, P = k.P, R = k.R, u = UYL[i], sg = i ? -1 : 1; cocuk(k, u, KALCA); const hx = P[u * 3], hy = P[u * 3 + 1], hz = P[u * 3 + 2], a = t.Lb1, b = t.Lb2; let nx = ax - hx, ny = ay - hy, nz = az - hz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; d = kis(d, abs(a - b) + 0.05, (a + b) * 0.9992);
    const py = atan2(R[KALCA * 9 + 2], R[KALCA * 9 + 8]), ya = py + acf(yon - py) * 0.6 + sg * splay; let mx = sin(ya), my = 0, mz = cos(ya), q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), kx = hx + nx * x + mx * h, ky = hy + ny * x + my * h, kz = hz + nz * x + mz * h, ex = hx + nx * d, ey = hy + ny * d, ez = hz + nz * d, bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx, g = BAL[i], f = AYA[i], p = PAR[i];
    yonla(R, u * 9, t.C.uy[i], kx - hx, ky - hy, kz - hz, bx, by, bz); P[g * 3] = kx; P[g * 3 + 1] = ky; P[g * 3 + 2] = kz; yonla(R, g * 9, t.C.ba[i], ex - kx, ey - ky, ez - kz, bx, by, bz);
    P[f * 3] = ex; P[f * 3 + 1] = ey; P[f * 3 + 2] = ez; euler(TA, 0, yon, eg, rl); carp(R, f * 9, R, SUPK * 9, TA, 0); cocuk(k, p, f); kop(k, p, f);
  }
  // ---------- Kol: H = [bilek yeri 0-2, parmak yönü 3-5, başparmak yönü 6-8, dirsek 9, yumruk 10, işaret 11, başparmak 12, omuz 13], kişinin uzayında ----------
  function kolCoz(k, y, H) {
    const t = k.t, P = k.P, R = k.R, sg = y ? -1 : 1, kp = KOPRU[y], kl = KOL[y], on = ON[y], e = EL[y], G = GOGUS * 9; let wx = H[0], wy = H[1], wz = H[2]; cocuk(k, kp, GOGUS); kop(k, kp, GOGUS); cocuk(k, kl, kp);
    // köprücük: kol kalkınca omuz da kalkar, öne uzanınca öne gelir
    let sx = P[kl * 3], sy = P[kl * 3 + 1], sz = P[kl * 3 + 2], nx = wx - sx, ny = wy - sy, nz = wz - sz, d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; const yu = (R[G + 1] * nx + R[G + 4] * ny + R[G + 7] * nz) / d, il = (R[G + 2] * nx + R[G + 5] * ny + R[G + 8] * nz) / d, uz = yum(0.75, 1.0, d / (t.Lk1 + t.Lk2)), kal = yum(-0.35, 1, yu) * 0.38 - yum(0.35, 0.95, -yu) * 0.17 + H[13], one = il * (0.06 + 0.22 * uz);
    euler(TA, 0, -sg * one, 0, sg * kal); carp(R, kp * 9, R, G, TA, 0); cocuk(k, kl, kp); sx = P[kl * 3]; sy = P[kl * 3 + 1]; sz = P[kl * 3 + 2];
    nx = wx - sx; ny = wy - sy; nz = wz - sz; d = sqrt(nx * nx + ny * ny + nz * nz) || 1e-6; nx /= d; ny /= d; nz /= d; const a = t.Lk1, b = t.Lk2; k.uzan = max(k.uzan, d - (a + b) * 0.9985); d = kis(d, abs(a - b) + 0.10, (a + b) * 0.9985);
    // dirsek nereye: arkaya, aşağı, biraz dışa (göğse göre); dirsek dönüşü eklenir
    let lx = sg * 0.42, ly = -0.72, lz = -0.55; if (yu > 0.2) { lx += sg * 0.55 * yu; ly += 0.35 * yu; lz -= 0.2 * yu; } let mx = R[G] * lx + R[G + 1] * ly + R[G + 2] * lz, my = R[G + 3] * lx + R[G + 4] * ly + R[G + 5] * lz, mz = R[G + 6] * lx + R[G + 7] * ly + R[G + 8] * lz, q = mx * nx + my * ny + mz * nz; mx -= nx * q; my -= ny * q; mz -= nz * q; q = 1 / (sqrt(mx * mx + my * my + mz * mz) || 1e-6); mx *= q; my *= q; mz *= q;
    let bx = my * nz - mz * ny, by = mz * nx - mx * nz, bz = mx * ny - my * nx; const dn = H[9] * 1.6 * sg; if (dn) { const c = cos(dn), s = sin(dn); mx = mx * c - bx * s; my = my * c - by * s; mz = mz * c - bz * s; bx = my * nz - mz * ny; by = mz * nx - mx * nz; bz = mx * ny - my * nx; }
    const x = (a * a + d * d - b * b) / (2 * d), h = sqrt(max(0, a * a - x * x)), ux = (nx * x + mx * h) / a, uy = (ny * x + my * h) / a, uz2 = (nz * x + mz * h) / a, ex = sx + ux * a, ey = sy + uy * a, ez = sz + uz2 * a; wx = sx + nx * d; wy = sy + ny * d; wz = sz + nz * d; const fx = (wx - ex) / b, fy = (wy - ey) / b, fz = (wz - ez) / b;
    // omuz başı az burulur, dirsek tam burulur (kol "sarılmış şeker" gibi olmasın)
    const C = t.C.kol[y], u0 = R[G] * C[0] + R[G + 1] * C[1] + R[G + 2] * C[2], u1 = R[G + 3] * C[0] + R[G + 4] * C[1] + R[G + 5] * C[2], u2 = R[G + 6] * C[0] + R[G + 7] * C[1] + R[G + 8] * C[2], h0 = R[G] * C[3] + R[G + 1] * C[4] + R[G + 2] * C[5], h1 = R[G + 3] * C[3] + R[G + 4] * C[4] + R[G + 5] * C[5], h2 = R[G + 6] * C[3] + R[G + 7] * C[4] + R[G + 8] * C[5], c = max(-0.96, u0 * ux + u1 * uy + u2 * uz2), k0 = u1 * uz2 - u2 * uy, k1 = u2 * ux - u0 * uz2, k2 = u0 * uy - u1 * ux, v0 = k1 * h2 - k2 * h1, v1 = k2 * h0 - k0 * h2, v2 = k0 * h1 - k1 * h0, g = 1 / (1 + c), s0 = h0 + v0 + (k1 * v2 - k2 * v1) * g, s1 = h1 + v1 + (k2 * v0 - k0 * v2) * g, s2 = h2 + v2 + (k0 * v1 - k1 * v0) * g;
    yonla(R, kl * 9, C, ux, uy, uz2, s0 * 0.62 + bx * 0.38, s1 * 0.62 + by * 0.38, s2 * 0.62 + bz * 0.38); const q2 = KOLT[y]; yonla(R, q2 * 9, C, ux, uy, uz2, s0 * 0.35 + bx * 0.65, s1 * 0.35 + by * 0.65, s2 * 0.35 + bz * 0.65); P[q2 * 3] = sx; P[q2 * 3 + 1] = sy; P[q2 * 3 + 2] = sz;
    P[on * 3] = ex; P[on * 3 + 1] = ey; P[on * 3 + 2] = ez; yonla(R, on * 9, t.C.on[y], fx, fy, fz, bx, by, bz);
    // el: bilek 70 dereceden çok kırılmaz
    let ax = H[3], ay = H[4], az = H[5]; q = 1 / (sqrt(ax * ax + ay * ay + az * az) || 1e-6); ax *= q; ay *= q; az *= q; const ic = ax * fx + ay * fy + az * fz; if (ic < 0.40) { const w = (0.40 - ic) * 1.05; ax += fx * w; ay += fy * w; az += fz * w; }
    P[e * 3] = wx; P[e * 3 + 1] = wy; P[e * 3 + 2] = wz; const E9 = e * 9, Cl = t.C.el[y], w = ONT[y]; yonla(R, E9, Cl, ax, ay, az, H[6], H[7], H[8]); P[w * 3] = ex; P[w * 3 + 1] = ey; P[w * 3 + 2] = ez;
    yonla(R, w * 9, t.C.ont[y], fx, fy, fz, R[E9] * Cl[3] + R[E9 + 1] * Cl[4] + R[E9 + 2] * Cl[5], R[E9 + 3] * Cl[3] + R[E9 + 4] * Cl[4] + R[E9 + 5] * Cl[5], R[E9 + 6] * Cl[3] + R[E9 + 7] * Cl[4] + R[E9 + 8] * Cl[5]);
  }
  function parmaklar(k, y, yk, is, bp) {
    const e = EL[y], p = P1[y], A = k.t.AX[y], R = k.R, C = k.t.C.el[y], sg = y ? -1 : 1;
    for (let q = 0; q < 2; q++) { const c = q ? yk : is, b1 = p + q * 2, b2 = b1 + 1; cocuk(k, b1, e); eksen(TA, 0, A[0], A[1], A[2], (c * 1.45 - 0.12) * sg); carp(R, b1 * 9, R, e * 9, TA, 0); cocuk(k, b2, b1); eksen(TA, 0, A[0], A[1], A[2], (c * 1.75 - 0.10) * sg); carp(R, b2 * 9, R, b1 * 9, TA, 0); }
    const b = p + 4; cocuk(k, b, e); eksen(TA, 0, C[0] * 0.80 - C[3] * 0.60, C[1] * 0.80 - C[4] * 0.60, C[2] * 0.80 - C[5] * 0.60, sg * (bp * 0.95 - 0.10)); carp(R, b * 9, R, e * 9, TA, 0);
  }

  // ================= Yaylı kemikler: şapka ucu, saç, etek, şal, önlük, havlu, bone =================
  // p ana kemik · yn 1 yukarı duran, −1 sarkan · yr rüzgâr, ey eylemsizlik payı · f titreşim (rad/sn) · z sönüm · yc yerçekimi (ana kemik yatınca dik durma) · sınırlar [öne, arkaya, yana]
  const Yy = (ad, p, yn, yr, ey, f, z, yc, on, ar, ya) => ({ b: KN[ad], p: KN[p], yn, yr, ey, f, z, yc, on, ar, ya });
  const YAY = {
    cadi: [Yy('kon1', 'bas', 1, 0.010, 0.006, 11, 0.32, 0, 0.18, 0.10, 0.16), Yy('kon2', 'kon1', 1, 0.030, 0.014, 9, 0.26, 0.10, 0.42, 0.30, 0.40), Yy('kon3', 'kon2', 1, 0.050, 0.026, 8, 0.20, 0.18, 0.70, 0.60, 0.70), Yy('kurd', 'bas', -1, 0.110, 0.030, 8, 0.24, 0.8, 0.35, 1.45, 0.8),
      Yy('sol1', 'bas', -1, 0.050, 0.014, 8, 0.32, 0.75, 0.55, 0.85, 0.34), Yy('sol2', 'sol1', -1, 0.070, 0.022, 7, 0.26, 0.35, 0.40, 0.85, 0.42), Yy('sag1', 'bas', -1, 0.050, 0.014, 8.3, 0.32, 0.75, 0.55, 0.85, 0.34), Yy('sag2', 'sag1', -1, 0.070, 0.022, 7.2, 0.26, 0.35, 0.40, 0.85, 0.42), Yy('ens1', 'bas', -1, 0.050, 0.014, 8, 0.32, 0.75, 0.30, 0.85, 0.34), Yy('ens2', 'ens1', -1, 0.080, 0.022, 7, 0.26, 0.3, 0.12, 1.0, 0.42),
      ...[0, 1, 2, 3, 4, 5].map(i => Yy('et' + i, 'sup', -1, 0.026, 0.012, 6.5 + i * 0.13, 0.28, 0.35, i === 0 || i === 1 || i === 5 ? 0.05 : 0.12, i === 0 || i === 1 || i === 5 ? 0.10 : 0.34, 0.16)), Yy('salL', 'gogus', -1, 0.040, 0.016, 8, 0.28, 0.85, 0.75, 0.10, 0.32), Yy('salR', 'gogus', -1, 0.040, 0.016, 8.4, 0.28, 0.85, 0.75, 0.10, 0.32), Yy('salA', 'gogus', -1, 0.040, 0.016, 7.6, 0.28, 0.3, 0.02, 0.50, 0.30)],
    asci: [Yy('bone1', 'bas', 1, 0.007, 0.008, 11, 0.24, 0.05, 0.14, 0.14, 0.14), Yy('bone2', 'bone1', 1, 0.016, 0.016, 9, 0.20, 0.10, 0.26, 0.30, 0.28), Yy('pesL', 'bel', -1, 0.040, 0.016, 6.5, 0.24, 0.9, 0.95, 0.10, 0.18), Yy('pesR', 'bel', -1, 0.040, 0.016, 6.8, 0.24, 0.9, 0.95, 0.10, 0.18), Yy('havlu', 'bel', -1, 0.050, 0.020, 7, 0.22, 0.9, 0.30, 0.65, 0.22), Yy('fiyonk', 'bel', -1, 0.080, 0.030, 7.5, 0.20, 0.8, 0.10, 1.05, 0.5)],
  };
  // k.yr: kişinin uzayında görünür rüzgâr (m/sn), k.iv: ivme; açılar ana kemiğe göre
  function yaylar(k, dt) {
    const L = YAY[k.tip], R = k.R, S = k.yay, n = max(1, min(4, Math.ceil(dt * 70))), h = dt / n, W = k.yr, A = k.iv, t = k.t0;
    for (let i = 0; i < L.length; i++) {
      const y = L[i], q = i * 4, a = y.p * 9, gu = 0.5 * sin(t * (2.3 + i * 0.37) + i * 1.9) + 0.35 * sin(t * (5.1 + i * 0.21) + i), wg = 1 + 0.35 * gu, hz = hypot(W[0], W[1], W[2]);
      // ana kemiğin öne/yana yatıklığı (yerçekimi sarkanı dik tutar)
      const ep = atan2(R[a + 7], R[a + 4]), er = atan2(R[a + 3], hypot(R[a + 4], R[a + 7])), et = y.b >= KN.et0 && y.b <= KN.et5 ? (y.b - KN.et0) * PI / 3 : -1; let dx = (W[0] * wg * y.yr - A[0] * y.ey), dz = (W[2] * wg * y.yr - A[2] * y.ey) + 0.012 * gu * (0.4 + 0.2 * hz); const kab = kis(W[1] * 0.045 + A[1] * -0.006, -0.10, 0.42);
      let hp, hr; if (y.yn > 0) { hp = dz + ep * y.yc; hr = -dx + er * y.yc; } else { hp = -dz - ep * y.yc; hr = dx - er * y.yc; if (et >= 0) { hp -= kab * cos(et); hr += kab * sin(et); } else if (W[1] > 0.5) hp += kab * 0.8 * (y.on > y.ar ? -1 : 1); }
      if (y.b === KN.pesL || y.b === KN.pesR) { const u = UYL[y.b === KN.pesL ? 0 : 1] * 9; hp = min(hp, atan2(R[u + 7], R[u + 4]) - ep - 0.06); } const p0 = y.yn > 0 ? -y.ar : -y.on, p1 = y.yn > 0 ? y.on : y.ar; hp = kis(hp, p0, p1); hr = kis(hr, -y.ya, y.ya); const w2 = y.f * y.f, c = 2 * y.z * y.f;
      for (let s = 0; s < n; s++) { S[q + 2] += ((hp - S[q]) * w2 - S[q + 2] * c) * h; S[q + 3] += ((hr - S[q + 1]) * w2 - S[q + 3] * c) * h; S[q] += S[q + 2] * h; S[q + 1] += S[q + 3] * h; } if (S[q] < p0 - 0.06) { S[q] = p0 - 0.06; S[q + 2] *= -0.3; } else if (S[q] > p1 + 0.10) { S[q] = p1 + 0.10; S[q + 2] *= -0.3; } S[q + 1] = kis(S[q + 1], -y.ya * 1.25, y.ya * 1.25);
      euler(TA, 0, 0, S[q], S[q + 1]); carp(R, y.b * 9, R, a, TA, 0); cocuk(k, y.b, y.p);
    }
  }

  // ================= Pelerin: gerçek kumaş benzetimi (konum tabanlı, kişinin uzayında) =================
  const PN = PU * PV, PEL_BOY = 1.02;
  const pelYer = (u, o, i, J) => { const a = u * 1.88, s = sin(a), c = cos(a); o[i] = s * 0.142; o[i + 1] = 0.962 - 0.030 * s * s - (abs(u) > 0.75 ? (abs(u) - 0.75) * 0.05 : 0); o[i + 2] = -c * 0.092 - 0.006; };
  function pelKur(k) {
    const p = k.pel = { x: new Float64Array(PN * 3), o: new Float64Array(PN * 3), b: [], h: 0 }, w = Float64Array.from({ length: PV }, (_, j) => kar(0.66, 1.30, pow(j / (PV - 1), 0.8)) / (PU - 1)), dy = PEL_BOY / (PV - 1), id = (i, j) => j * PU + i;
    for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { if (i < PU - 1) p.b.push([id(i, j), id(i + 1, j), w[j], 0.9]); if (j < PV - 1) { p.b.push([id(i, j), id(i, j + 1), hypot(dy, abs(w[j + 1] - w[j]) * abs(i - (PU - 1) / 2)), 1]); if (i < PU - 1) { const a = (w[j] + w[j + 1]) / 2, q = hypot(a, dy); p.b.push([id(i, j), id(i + 1, j + 1), q, 0.35], [id(i + 1, j), id(i, j + 1), q, 0.35]); } } if (j < PV - 2) p.b.push([id(i, j), id(i, j + 2), 2 * dy, 0.10]); if (i < PU - 2) p.b.push([id(i, j), id(i + 2, j), 2 * w[j], 0.06]); }
    const c = [0, 0, 0]; for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { pelYer(1 - 2 * i / (PU - 1), c, 0); const v = j / (PV - 1), q = id(i, j) * 3; nokta(k, GOGUS, c[0] * (1 + 0.8 * v), c[1], c[2] - 0.10 * v, c); p.x[q] = c[0]; p.x[q + 1] = c[1] - v * 0.80; p.x[q + 2] = c[2] - v * 0.25; } p.o.set(p.x);
  }
  const _q = [0, 0, 0], KPS = new Float64Array(9 * 8);
  function pelerinOyna(k, dt) {
    const p = k.pel, x = p.x, o = p.o, W = k.yr, A = k.iv, wd = k.don, HS = 1 / 80; p.h = min(p.h + dt, 0.06); if (p.h < HS * 0.5) { pelYaz(k); return; }
    // çarpışma: [a, b, yarıçap a, yarıçap b] kapsüller
    const C = KPS, J = k.t.J, kp = (n, b1, a, b2, b, r1, r2) => { nokta(k, b1, a[0], a[1], a[2], C, n * 8); nokta(k, b2, b[0], b[1], b[2], C, n * 8 + 3); C[n * 8 + 6] = r1; C[n * 8 + 7] = r2; };
    kp(0, GOGUS, [0.045, 0.875, -0.005], BEL, [0.030, 0.62, 0.005], 0.112, 0.108); kp(1, GOGUS, [-0.045, 0.875, -0.005], BEL, [-0.030, 0.62, 0.005], 0.112, 0.108); kp(2, KALCA, [0, 0.52, -0.01], KALCA, [0, 0.40, 0.03], 0.158, 0.185); kp(3, SUPK, [0, 0.42, -0.12], SUPK, [0, 0.385, -0.80], 0.040, 0.115); kp(4, GOGUS, [0.135, 0.930, 0], GOGUS, [-0.135, 0.930, 0], 0.062, 0.062); kp(5, BAS, [0, 1.10, -0.03], GOGUS, [0, 0.98, -0.055], 0.085, 0.062);
    for (let y = 0; y < 2; y++) { const a = KOL[y] * 3, b = ON[y] * 3, e = EL[y] * 3, n = (6 + y) * 8; for (let q = 0; q < 3; q++) { C[n + q] = k.P[a + q]; C[n + 3 + q] = k.P[b + q]; } C[n + 6] = 0.062; C[n + 7] = 0.052; } kp(8, SUPK, [0, 0.42, -0.05], SUPK, [0, 0.44, 0.40], 0.034, 0.034);
    const h2 = HS * HS, t0 = k.t0, sg = hypot(W[0], W[1], W[2]), tb = 0.30 + 0.20 * sg; let ad = 0;
    while (p.h >= HS * 0.5 && ad++ < 5) {
      p.h -= HS; const t = t0 + ad * HS;
      for (let i = 0; i < PU; i++) { const q = i * 3; pelYer(1 - 2 * i / (PU - 1), _q, 0); nokta(k, GOGUS, _q[0], _q[1], _q[2], _q); for (let e = 0; e < 3; e++) { o[q + e] = x[q + e]; x[q + e] = _q[e]; } }
      for (let j = 1; j < PV; j++) for (let i = 0; i < PU; i++) {
        const q = (j * PU + i) * 3, l = (j * PU + max(0, i - 1)) * 3, r = (j * PU + min(PU - 1, i + 1)) * 3, u = ((j - 1) * PU + i) * 3, d = (min(PV - 1, j + 1) * PU + i) * 3, ax = x[r] - x[l], ay = x[r + 1] - x[l + 1], az = x[r + 2] - x[l + 2], bx = x[d] - x[u], by = x[d + 1] - x[u + 1], bz = x[d + 2] - x[u + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const nl = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1e-6); nx *= nl; ny *= nl; nz *= nl;
        const vx = (x[q] - o[q]) / HS, vy = (x[q + 1] - o[q + 1]) / HS, vz = (x[q + 2] - o[q + 2]) / HS, f1 = t * 3.1 + x[q] * 4.0 + x[q + 1] * 3.2, f2 = t * 5.3 - x[q + 1] * 6.5 + i * 0.8, rx = W[0] - wd * x[q + 2] + tb * (0.7 * sin(f1) + 0.5 * sin(f2 * 1.3 + 1)) - vx, ry = W[1] + tb * 0.45 * sin(f2) - vy, rz = W[2] + wd * x[q] + tb * (0.6 * sin(f2 + 2) + 0.5 * sin(f1 * 0.8)) - vz, dn = (rx * nx + ry * ny + rz * nz) * 4.6;
        const gx = kis(nx * dn + rx * 0.62 - A[0] * 0.55, -60, 60), gy = kis(ny * dn + ry * 0.62 - 7.4 - A[1] * 0.45, -60, 60), gz = kis(nz * dn + rz * 0.62 - A[2] * 0.55, -60, 60); const sx = kis((x[q] - o[q]) * 0.988, -0.09, 0.09), sy = kis((x[q + 1] - o[q + 1]) * 0.988, -0.09, 0.09), sz = kis((x[q + 2] - o[q + 2]) * 0.988, -0.09, 0.09); o[q] = x[q]; o[q + 1] = x[q + 1]; o[q + 2] = x[q + 2]; x[q] += sx + gx * h2; x[q + 1] += sy + gy * h2; x[q + 2] += sz + gz * h2;
      }
      for (let it = 0; it < 5; it++) {
        for (const [a, b, L, s] of p.b) { const i = a * 3, j = b * 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, wa = a < PU ? 0 : 1, wb = b < PU ? 0 : 1; if (!wa && !wb) continue; const g = (l - L) / l * s / (wa + wb) * (l < L ? 0.55 : 1); if (wa) { x[i] += dx * g; x[i + 1] += dy * g; x[i + 2] += dz * g; } if (wb) { x[j] -= dx * g; x[j + 1] -= dy * g; x[j + 2] -= dz * g; } }
        if (it === 1 || it === 4) for (let i = PU; i < PN; i++) { const q = i * 3; for (let n = 0; n < 9; n++) { const c = n * 8, ax = C[c], ay = C[c + 1], az = C[c + 2], bx = C[c + 3] - ax, by = C[c + 4] - ay, bz = C[c + 5] - az, px = x[q] - ax, py = x[q + 1] - ay, pz = x[q + 2] - az, u = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1), ex = px - bx * u, ey = py - by * u, ez = pz - bz * u, l = sqrt(ex * ex + ey * ey + ez * ez) || 1e-6, r = C[c + 6] + (C[c + 7] - C[c + 6]) * u + 0.010; if (l < r) { const g = (r - l) / l; x[q] += ex * g; x[q + 1] += ey * g; x[q + 2] += ez * g; o[q] += (x[q] - o[q]) * 0.25; o[q + 1] += (x[q + 1] - o[q + 1]) * 0.25; o[q + 2] += (x[q + 2] - o[q + 2]) * 0.25; } } }
      }
    }
    pelYaz(k);
  }
  // düğümler dokuya: kenarların dışına birer sıra uzatılır
  function pelYaz(k) {
    const x = k.pel.x, B = k.isk.boneMatrices, al = (i, j, e) => x[(j * PU + i) * 3 + e], S = PU + 2;
    for (let j = -1; j <= PV; j++) for (let i = -1; i <= PU; i++) { const a = kis(i, 0, PU - 1), b = kis(j, 0, PV - 1), a2 = i < 0 ? 1 : i >= PU ? PU - 2 : a, b2 = j < 0 ? 1 : j >= PV ? PV - 2 : b, o = (KC + (j + 1) * S + i + 1) * 4; for (let e = 0; e < 3; e++) B[o + e] = a2 !== a || b2 !== b ? 2 * al(a, b, e) - al(a2, b2, e) : al(a, b, e); }
  }
