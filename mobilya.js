// =============================================================
// SaklanKaç - MOBİLYALAR: açık raflar, dolaplar, tezgâhlar, masalar, ocak, fırın, dev kazan, yatak, merdivenler.
// Yerleri ve ölçüleri esyalar.js'teki tariflerden (Harita.MOB) okunur; her raf, her çekmece çarpışma kutusuyla aynı yerdedir.
// =============================================================

const Mobilya = (() => {
  const T = THREE, PI = Math.PI, H = Harita, { sin, cos, min, max, abs, round, floor } = Math;
  const { zar, cy } = Alet, { torna, kure, silindir, yer, boru, uzat, halka } = Sekil;
  // malzeme, ana renk, koyu renk
  const AH = { ahsap: ['icila', '#8a6440', '#6d4c2f'], koyu: ['icila', '#523723', '#3e2919'], mor: ['iboyali', '#5c4769', '#43324d'], yesil: ['iboyali', '#64806a', '#48604e'], kirmizi: ['iboyali', '#8f4132', '#6b2c22'], buz: ['iboyali', '#c3d0d2', '#9fb0b4'] };
  const DEMIR = '#3b3630', PIRINC = '#a8823c';
  // Mobilyanın kendi ekseni: x eni boyunca, z öne doğru, y tabandan
  function yerel(k, o) {
    const { x0, x1, z0, z1, on = 'z+', yb = 0 } = o; if (on === 'z+') return [k.ic(x0, yb, z0, 0), x1 - x0, z1 - z0]; if (on === 'z-') return [k.ic(x1, yb, z1, PI), x1 - x0, z1 - z0];
    if (on === 'x+') return [k.ic(x0, yb, z1, PI / 2), z1 - z0, x1 - x0]; return [k.ic(x1, yb, z0, -PI / 2), z1 - z0, x1 - x0];
  }
  const kulp = (F, x, y, z, tip = 0, m = 'ipirinc', c = PIRINC) => tip ? F.g(m, boru([[x - 0.055, y, z], [x - 0.05, y, z + 0.035], [x + 0.05, y, z + 0.035], [x + 0.055, y, z]], 0.007, { seg: 6, adim: 10 }), null, c) : F.g(m, torna([[0, 0], [0.009, 0], [0.007, 0.018], [0.020, 0.028], [0.022, 0.036], [0.012, 0.044], [0, 0.045]], 12), yer(x, y, z, PI / 2), c);
  // aynalı (panolu) kapak ya da çekmece alnı: G'nin x'i en, y'si boy; iki yüzü de işli
  function pano(G, w, h, m, c, c2, o = {}) {
    const kn = o.kn ?? 0.075, d = o.d ?? 0.045; if (w < 0.2 || h < 0.16) { G.k(m, w / 2, 0, 0, w, h, d, c, 0.007); return; }
    [kn / 2, w - kn / 2].forEach(x => G.k(m, x, 0, 0, kn, h, d, c, 0.006)); [0, h - kn].forEach(y => G.k(m, w / 2, y, 0, w - 2 * kn, kn, d, c, 0.006)); if (h > 1.5) G.k(m, w / 2, h * 0.52, 0, w - 2 * kn, kn, d, c, 0.006);
    G.k(m, w / 2, kn - 0.005, 0, w - 2 * kn + 0.01, h - 2 * kn + 0.01, d * 0.42, c2, 0); const y0 = kn + 0.045, pay = h > 1.5 ? [[y0, h * 0.52 - 0.045], [h * 0.52 + kn + 0.045, h - kn - 0.045]] : [[y0, h - kn - 0.045]]; pay.forEach(([a, b]) => { if (b - a > 0.05) G.k(m, w / 2, a, 0, w - 2 * kn - 0.09, b - a, d * 0.86, c, 0.016); });
  }

  // ================= Raflı dolap =================
  function raf(k, o) {
    const [F, W, D] = yerel(k, o), h = o.h, [m, c, c2] = AH[o.m || 'ahsap'], arka = o.arka !== false, kal = 0.07, on = D, buz = o.m === 'buz', kumes = o.set === 'kumes';
    [kal / 2, W - kal / 2].forEach(x => { F.k(m, x, 0, D / 2, kal, h, D, c, 0.010, { oyna: 0.04 }); }); [kal / 2, W - kal / 2].forEach(x => F.k(m, x, 0.02, D + 0.006, kal + 0.012, h - 0.04, 0.016, c2, 0.006));
    if (arka) { const n = max(2, round((W - 2 * kal) / 0.24)), e = (W - 2 * kal) / n; for (let i = 0; i < n; i++) F.k(m, kal + (i + 0.5) * e, 0.03, 0.028, e - 0.004, h - 0.08, 0.05, c2, 0.004, { oyna: 0.16 }); }
    F.k(m, W / 2, 0.008, D / 2, W - 2 * kal, 0.09, D, c2, 0.008).k(m, W / 2, 0.02, D + 0.012, W + 0.03, 0.075, 0.03, c, 0.010);
    F.k(m, W / 2, h - kal, D / 2, W, kal - 0.005, D, c, 0.008).k(m, W / 2, h - 0.055, D + 0.018, W + 0.07, 0.05, 0.036, c, 0.014).k(m, W / 2, h - 0.105, D + 0.008, W + 0.03, 0.045, 0.022, c2, 0.012);
    (o.raflar || []).forEach(y => { const z0 = arka ? kal - 0.02 : 0, n = max(1, round((D - z0) / 0.30)); for (let i = 0; i < n; i++) F.k(m, W / 2, y, z0 + (i + 0.5) * (D - z0) / n, W - 2 * kal, 0.048, (D - z0) / n - 0.003, buz ? '#d6dee0' : c, 0.006, { oyna: 0.12 }); F.k(m, W / 2, y - 0.022, D - 0.012, W - 2 * kal, 0.026, 0.024, c2, 0.006); });
    if (o.yb > 1) { const n = max(2, round(W / 1.8)); for (let i = 0; i <= n; i++) F.k('idemir', 0.1 + (W - 0.2) * i / n, -0.22, 0.03, 0.04, 0.24, 0.05, DEMIR, 0.006); }
    if (kumes) { for (const y of [0.10, (o.raflar[0] || 0.9) + 0.05]) for (let i = 0; i < 9; i++) F.g('isaman', kure([0.30 + zar() * 0.16, 0.045, 0.22 + zar() * 0.1], 10, 5), yer(0.35 + (W - 0.7) * (i + 0.5) / 9, y + 0.005, D * (0.3 + zar() * 0.45), 0, zar() * 6), '#d8b765', { oyna: 0.2 }); }
    // kapaklar: açık duruyor
    if (o.kapak) {
      const K = o.kapak, w = K === 1 ? W : W / 2, H2 = h - 0.20;
      if (K === 'duz') { kapak(F.ic(0, 0.12, on + 0.03, PI), w, H2, 1); kapak(F.ic(W, 0.12, on + 0.03, 0), w, H2, -1); }
      else { const i = K === 'ic' ? 0.03 : -0.03; kapak(F.ic(i, 0.12, on, -PI / 2), w, H2, 1); if (K !== 1) kapak(F.ic(W - i, 0.12, on, -PI / 2), w, H2, -1); }
    }
    function kapak(G, w, H2, s) { if (buz) { G.k(m, w / 2, 0, 0, w, H2, 0.058, '#cbd6d8', 0.02, { oyna: 0.02 }).k('icelik', w / 2, 0.12, -s * 0.031, w - 0.16, H2 - 0.24, 0.006, '#aeb8bb', 0.003).k('icelik', w - 0.10, H2 * 0.45, s * 0.052, 0.035, 0.34, 0.03, '#c9ced0', 0.012); [0.22, H2 - 0.34].forEach(y => G.k('icelik', 0.06, y, s * 0.036, 0.13, 0.12, 0.014, '#b9bfc1', 0.005)); } else { pano(G, w, H2, m, c, c2, { d: 0.05 }); kulp(G.ic(0, 0, 0, s > 0 ? 0 : PI), s * (w - 0.055), H2 * 0.5, 0.024); [0.16, H2 - 0.24].forEach(y => G.g('idemir', silindir(0.011, 0.011, 0.09, 8), yer(0.0, y, s * 0.028), DEMIR)); } }
  }
  function duvarRafi(k, o) {
    const uzX = o.x1 - o.x0 > o.z1 - o.z0, W = uzX ? o.x1 - o.x0 : o.z1 - o.z0, D = uzX ? o.z1 - o.z0 : o.x1 - o.x0, cx = (o.x0 + o.x1) / 2, cz = (o.z0 + o.z1) / 2; let F;
    if (uzX) F = cz < 0 ? k.ic(cx, 0, o.z0, 0) : k.ic(cx, 0, o.z1, PI); else F = cx < 0 ? k.ic(o.x0, 0, cz, PI / 2) : k.ic(o.x1, 0, cz, -PI / 2);
    const n = max(1, round(W / 3.2)); for (let i = 0; i < n; i++) F.k('icila', -W / 2 + (i + 0.5) * W / n, o.y - 0.05, D / 2, W / n - 0.004, 0.049, D, '#6b4a2f', 0.010, { oyna: 0.1 }); F.k('icila', 0, o.y - 0.11, 0.02, W, 0.07, 0.035, '#543923', 0.008);
    const a = max(2, round(W / 1.5)); for (let i = 0; i <= a; i++) { const x = -W / 2 + 0.14 + (W - 0.28) * i / a, d = D * 0.82; F.g('idemir', boru([[x, o.y - 0.30, 0.012], [x, o.y - 0.20, 0.05], [x, o.y - 0.09, d * 0.55], [x, o.y - 0.060, d]], 0.011, { seg: 6, adim: 10 }), null, DEMIR).k('idemir', x, o.y - 0.34, 0.008, 0.035, 0.29, 0.012, DEMIR, 0.004).k('idemir', x, o.y - 0.062, d / 2, 0.035, 0.011, d, DEMIR, 0.003); }
  }

  // ================= Tezgâh =================
  function tezgah(k, o) {
    const [F, W, D] = yerel(k, o), h = o.h || 1, m = 'iboyali', c = o.on === 'x+' ? '#5f7a72' : '#7c6a55', c2 = o.on === 'x+' ? '#465c56' : '#5c4d3c', tasli = o.on === 'x+', us = 0.08, um = tasli ? 'itas' : 'icila', uc = tasli ? '#7d7a76' : '#a87c50';
    o.parcalar.forEach(([a, b, tur]) => {
      const w = b - a, cx = (a + b) / 2;
      if (tur === 'lavabo') {      // taş yalak, bakır musluk
        F.k(m, cx, 0.06, D / 2 - 0.02, w, h - 0.51, D - 0.04, c2, 0.01).k(m, cx, 0, D / 2 - 0.05, w, 0.08, D - 0.12, '#2c241c', 0.004); [0, 1].forEach(i => { const G = F.ic(a + 0.04 + i * (w / 2 - 0.02), 0.10, D - 0.02); pano(G, w / 2 - 0.06, h - 0.60, m, c, c2, { d: 0.04 }); kulp(G, i ? 0.05 : w / 2 - 0.11, h - 0.78, 0.02); });
        const t = '#b8b0a2'; F.k('itas', cx, h - 0.45, D / 2 + 0.02, w - 0.01, 0.07, D + 0.03, t, 0.012); [[a + 0.06, 0.12], [b - 0.06, 0.12]].forEach(([x, e]) => F.k('itas', x, h - 0.38, D / 2 + 0.02, e, 0.38, D + 0.04, t, 0.020)); F.k('itas', cx, h - 0.38, 0.075, w - 0.24, 0.38, 0.15, t, 0.020).k('itas', cx, h - 0.38, D - 0.02, w - 0.24, 0.38, 0.12, t, 0.020);
        F.g('ipirinc', boru([[cx, h, 0.08], [cx, h + 0.30, 0.08], [cx, h + 0.42, 0.16], [cx, h + 0.42, 0.30], [cx, h + 0.33, 0.36]], 0.022, { seg: 12, adim: 26 }), null, '#b5743f').g('ipirinc', torna([[0.05, 0], [0.05, 0.02], [0.03, 0.04], [0.027, 0.10], [0, 0.10]], 16), yer(cx, h, 0.08), '#b5743f'); [-1, 1].forEach(s => { F.g('ipirinc', torna([[0.032, 0], [0.032, 0.015], [0.018, 0.03], [0.018, 0.08], [0, 0.085]], 14), yer(cx + s * 0.16, h, 0.08), '#b5743f'); F.k('ipirinc', cx + s * 0.16, h + 0.08, 0.08, 0.10, 0.014, 0.018, '#c0804a', 0.006).k('ipirinc', cx + s * 0.16, h + 0.08, 0.08, 0.018, 0.014, 0.10, '#c0804a', 0.006); }); return;
      }
      if (tasli) F.k(um, cx, h - us, D / 2 + 0.02, w - 0.004, us, D + 0.04, uc, 0.016, { oyna: 0.04 }); else for (let i = 0; i < 6; i++) F.k(um, cx, h - us, (i + 0.5) * (D + 0.04) / 6, w - 0.002, us, (D + 0.04) / 6 - 0.001, uc, 0.006, { oyna: 0.12 });
      if (tur === 'dolap') {
        F.k(m, cx, 0, D / 2, w, 0.10, D, c2, 0.008); [a + 0.03, b - 0.03].forEach(x => F.k(m, x, 0.1, D / 2, 0.06, h - us - 0.1, D, c, 0.008)); F.k(m, cx, 0.1, 0.03, w - 0.12, h - us - 0.1, 0.06, c2, 0.004).k(m, cx, 0.48, D / 2 + 0.03, w - 0.12, 0.04, D - 0.06, '#8d7356', 0.006);
        const G = F.ic(a - 0.025, 0.12, D, -PI / 2), kw = w - 0.05; pano(G, kw, h - us - 0.16, m, c, c2, { d: 0.044 }); kulp(G, kw - 0.05, (h - us) * 0.45, 0.022); return;
      }
      F.k(m, cx, 0.08, D / 2 - 0.02, w - 0.01, h - us - 0.08, D - 0.05, c2, 0.006).k(m, cx, 0, D / 2 - 0.06, w - 0.01, 0.09, D - 0.14, '#2c241c', 0.004); const zf = D - 0.032;
      if (tur === 'cekmece') {      // üst çekmece çekilmiş
        const G = F.ic(a + 0.03, 0.10, zf); pano(G, w - 0.06, h - 0.52, m, c, c2, { d: 0.035 }); kulp(G, (w - 0.06) / 2, (h - 0.52) * 0.72, 0.018, 1); const y0 = h - 0.36, d0 = D - 0.02, d1 = D + 0.55, ic = '#a58659';
        F.k('is_kara', cx, y0, D - 0.036, w - 0.10, 0.25, 0.01, '#ffffff', 0).k('icila', cx, y0, (d0 + d1) / 2, w - 0.12, 0.028, d1 - d0, ic, 0.004); [a + 0.08, b - 0.08].forEach(x => F.k('icila', x, y0, (d0 + d1) / 2, 0.036, 0.238, d1 - d0, ic, 0.006)); F.k(m, cx, y0 - 0.04, d1 + 0.02, w - 0.10, 0.30, 0.04, c, 0.012); [-1, 1].forEach(s => kulp(F, cx + s * w * 0.22, y0 + 0.10, d1 + 0.04, 1));
      } else { const n = max(1, round(w / 0.75)); for (let i = 0; i < n; i++) { const e = w / n, G = F.ic(a + i * e + 0.025, 0, zf); pano(G.ic(0, h - 0.33, 0), e - 0.05, 0.21, m, c, c2, { d: 0.035, kn: 0.045 }); kulp(G, (e - 0.05) / 2, h - 0.225, 0.018); pano(G.ic(0, 0.11, 0), e - 0.05, h - 0.48, m, c, c2, { d: 0.035 }); kulp(G, i % 2 ? 0.05 : e - 0.10, h - 0.52, 0.018); } }
    });
    // arkadaki duvarda çini kuşak
    F.q('icini', [0, h, 0.014], [W, 0, 0], [0, 0.86, 0], tasli ? '#dfe6df' : '#efe6d2', { oyna: 0 }).k(um, W / 2, h + 0.86, 0.02, W, 0.035, 0.05, uc, 0.008);
  }

  // ================= Masa =================
  const AYAK = {}; const ayak = h => (AYAK[h.toFixed(2)] ??= torna([[0, 0], [0.036, 0], [0.044, 0.03], [0.034, 0.07], [0.040, 0.11], [0.048, h * 0.30], [0.044, h * 0.46], [0.030, h * 0.56], [0.046, h * 0.60], [0.046, h * 0.63], [0.034, h * 0.66], [0.046, h * 0.70]], 14));
  function masa(k, o) {
    const { x0, x1, z0, z1, h, yb } = o, W = x1 - x0, D = z1 - z0, F = k.ic(x0, yb, z0), koy = { ahsap: ['icila', '#93693f', '#6b4a2e'], koyu: ['icila', '#5f4128', '#46301e'], mor: ['iboyali', '#6a5378', '#4b3a56'] }[o.m] || ['icila', '#93693f', '#6b4a2e'], um = o.m === 'mor' ? 'icila' : koy[0], uc = o.m === 'mor' ? '#7a5a42' : koy[1], uz = W >= D;
    const n = max(3, round((uz ? D : W) / 0.27)); for (let i = 0; i < n; i++) { if (uz) F.k(um, W / 2, h - 0.078, (i + 0.5) * D / n, W, 0.076, D / n - 0.003, uc, 0.008, { oyna: 0.14 }); else F.k(um, (i + 0.5) * W / n, h - 0.078, D / 2, W / n - 0.003, 0.076, D, uc, 0.008, { oyna: 0.14 }); } if (uz) [0.05, W - 0.05].forEach(x => F.k(um, x, h - 0.082, D / 2, 0.11, 0.084, D + 0.004, koy[2], 0.008)); else [0.05, D - 0.05].forEach(z => F.k(um, W / 2, h - 0.082, z, W + 0.004, 0.084, 0.11, koy[2], 0.008));
    [[0.13, 0.13], [W - 0.13, 0.13], [0.13, D - 0.13], [W - 0.13, D - 0.13]].forEach(([x, z]) => { F.g(koy[0], ayak(h), yer(x, 0, z), koy[1]).k(koy[0], x, h * 0.70, z, 0.10, h * 0.30 - 0.075, 0.10, koy[1], 0.008); });
    [[W / 2, 0.13, W - 0.36, 0.035], [W / 2, D - 0.13, W - 0.36, 0.035]].forEach(([x, z, w, d]) => F.k(koy[0], x, h - 0.20, z, w, 0.125, d, koy[2], 0.008)); [0.13, W - 0.13].forEach(x => F.k(koy[0], x, h - 0.20, D / 2, 0.035, 0.125, D - 0.36, koy[2], 0.008));
  }
  // ================= Korkuluk =================
  const BAB = [torna([[0, 0], [0.036, 0], [0.036, 0.08], [0.020, 0.10], [0.030, 0.15], [0.042, 0.24], [0.034, 0.36], [0.020, 0.48], [0.018, 0.60], [0.028, 0.64], [0.020, 0.68], [0.036, 0.70], [0.036, 0.80]], 9)];
  function korkuluk(k, o, dis) {
    const uz = o.x1 - o.x0 > o.z1 - o.z0, L = uz ? o.x1 - o.x0 : o.z1 - o.z0, F = k.ic((o.x0 + o.x1) / 2, o.y, (o.z0 + o.z1) / 2, uz ? 0 : PI / 2), m = dis ? 'tahta' : 'icila', c = dis ? '#5d4836' : '#6a4628', c2 = dis ? '#4b3a2c' : '#533620', h = o.h;
    F.k(m, 0, 0, 0, L, 0.10, 0.09, c2, 0.010).k(m, 0, h - 0.095, 0, L + 0.03, 0.055, 0.075, c2, 0.012).k(m, 0, h - 0.048, 0, L + 0.05, 0.052, 0.125, c, 0.022); const d = max(1, Math.ceil(L / 2.4)); for (let i = 0; i <= d; i++) { const x = -L / 2 + 0.05 + (L - 0.1) * i / d; F.k(m, x, 0, 0, 0.115, h + 0.03, 0.115, c2, 0.014).g(m, kure([0.062, 0.062, 0.062], 12, 8), yer(x, h + 0.075, 0), c); if (i < d) { const e = (L - 0.1) / d, n = max(2, round(e / 0.155)); for (let j = 1; j < n; j++) F.g(m, BAB[0], yer(x + e * j / n, 0.10, 0), c, { oyna: 0.08 }); } }
  }

  // ================= Ocak (şömine), fırın, dev kazan =================
  const TS = ['#a49a89', '#b0a591', '#978d7c', '#aba08a']; const ts = () => TS[floor(zar() * 4)];
  // taş taş örülmüş dikdörtgen yüz: G düzleminde w × h, d kalınlık
  const orme = (G, w, h, d, o = {}) => { let y = 0, i = 0; while (y < h - 0.02) { const e = min(h - y, (o.sira || 0.30) * (0.85 + zar() * 0.3)), yy = h - y - e < 0.12 ? h - y : e; let x = -w / 2; while (x < w / 2 - 0.02) { let g = (o.en || 0.5) * (0.7 + zar() * 0.7); if (i % 2 && x === -w / 2) g *= 0.6; if (w / 2 - x - g < 0.18) g = w / 2 - x; G.k(o.m || 'itas', x + g / 2, y + 0.004, -d / 2 + zar() * 0.010, g - 0.010, yy - 0.010, d, o.c || ts(), o.pah || 0.022, { oyna: 0.12 }); x += g; } y += yy; i++; } };
  function somine(k, LAMBA) {
    const F = k.ic(0, 0, -16.4); [-1, 1].forEach(s => { orme(F.ic(s * 3.9, 0, 0), 1.2, 2.4, 0.30); orme(F.ic(s * 3.3, 0, -0.55, -s * PI / 2), 1.1, 1.82, 0.12); orme(F.ic(s * 4.5, 0, -0.8, s * PI / 2), 1.6, 2.4, 0.12); F.k('itas', s * 3.9, 0, 0.0, 1.32, 0.22, 0.14, '#8f8675', 0.03).k('itas', s * 3.9, 1.72, 0.01, 1.30, 0.13, 0.12, '#b5aa95', 0.03); });
    // basık kemer: kilit taşlı
    const n = 17; for (let i = 0; i < n; i++) { const a = (i - 8) / 8, x = a * 3.12, kl = i === 8; F.k('itas', x, 1.80 + 0.035 * (1 - a * a), -0.14 + (kl ? 0.06 : 0), 0.385, 0.60, kl ? 0.34 : 0.30, ts(), 0.028, { rz: -a * 0.16, oyna: 0.1 }); } F.q('is_kara', [-3.3, 1.80, -1.1], [6.6, 0, 0], [0, 0, 1.0], '#ffffff');
    // ocağın içi: islenmiş taş, küllü taban, ayaklar üstünde kütükler
    F.q('imoloz', [-3.3, 0.15, -1.095], [6.6, 0, 0], [0, 1.7, 0], '#3a332d', { oyna: 0 }).k('itas', 0, 0, -0.53, 6.6, 0.15, 1.12, '#6c655a', 0.02); for (let i = 0; i < 26; i++) F.g('is_kara', kure([0.05 + zar() * 0.07, 0.03 + zar() * 0.03, 0.05 + zar() * 0.06], 7, 5), yer((zar() - 0.5) * 3.2, 0.165, -0.55 + (zar() - 0.5) * 0.6, zar(), zar() * 6), '#ffffff');
    [-1.25, 1.25].forEach(x => { F.k('idemir', x, 0.15, -0.55, 0.05, 0.26, 0.62, '#2b2724', 0.008).k('idemir', x, 0.15, -0.24, 0.055, 0.62, 0.055, '#2b2724', 0.012).g('idemir', kure([0.055, 0.055, 0.055], 12, 8), yer(x, 0.82, -0.24), '#3a332d'); });
    [[-0.05, 0.40, -0.62, 0.13, 2.9, 0.03], [0.1, 0.39, -0.40, 0.115, 2.7, -0.05], [-0.2, 0.60, -0.52, 0.105, 2.5, 0.09], [0.35, 0.76, -0.55, 0.075, 1.8, -0.18]].forEach(([x, y, z, r, L, a]) => { F.g('ikabuk', silindir(r, r * 0.95, L, 14, 0.01), yer(x - L / 2 * cos(a), y - L / 2 * sin(a), z, 0, 0, -PI / 2 + a), '#4a3a2c'); [-1, 1].forEach(s => F.g('itahta', silindir(r * 0.93, r * 0.93, 0.012, 14), yer(x + s * L / 2 * cos(a), y + s * L / 2 * sin(a), z, 0, 0, -PI / 2 + a), '#a8804f')); });
    // şömine rafı: tek parça meşe; üstünde taş davlumbaz
    F.k('icila', 0, 2.40, -0.65, 10, 0.15, 1.90, '#5a3d25', 0.03, { oyna: 0.02 }).k('icila', 0, 2.31, 0.10, 9.7, 0.10, 0.16, '#4b321e', 0.03); [-3.9, -1.3, 1.3, 3.9].forEach(x => F.k('icila', x, 2.10, 0.06, 0.20, 0.30, 0.22, '#4b321e', 0.03));
    const G = F.ic(0, 2.55, -0.5); orme(G, 7.2, 4.05, 0.16, { en: 0.62, sira: 0.36 }); [-1, 1].forEach(s => orme(G.ic(s * 3.6, 0, -0.55, s * PI / 2), 1.1, 4.05, 0.10, { en: 0.55, sira: 0.36 }));
    // davlumbazda oyma ay ve baykuş arması
    G.g('itas', torna([[0, 0.02], [0.62, 0.02], [0.74, 0.0], [0.80, 0.05], [0.74, 0.10], [0.66, 0.07], [0.60, 0.05], [0, 0.05]].reverse().map(p => [p[0], p[1]]), 40), yer(0, 2.25, 0.02, PI / 2), '#c0b59f'); G.g('ipirinc', uzat(Sekil.cizim(s => { s.absarc(0, 0, 0.42, 0.75, 5.53, false); s.absarc(0.20, 0, 0.32, 5.25, 1.03, true); }), 0.05, 0.012, { seg: 20 }), yer(-0.04, 2.25, 0.10), '#b48a3e');
    LAMBA.push({ x: 0, y: 0.75, z: -16.75, guc: 5.2, ates: true });
  }
  function firin(k, LAMBA) {
    const F = k.ic(18, 0, -14); orme(F, 6, 0.92, 0.30, { en: 0.6 }); [-1, 1].forEach(s => orme(F.ic(s * 3, 0, -2, s * PI / 2), 4, 0.92, 0.16, { en: 0.6 })); F.k('itas', 0, 0.90, -2, 6.04, 0.10, 4.04, '#8c867c', 0.025, { oyna: 0.02 });
    // altta odunluk gözü
    F.k('is_kara', 0, 0.02, 0.012, 1.7, 0.66, 0.012, '#ffffff', 0); for (let i = 0; i < 9; i++) { const a = PI * (i + 0.5) / 9; F.k('itas', cos(a) * 0.98, 0.56 + sin(a) * 0.16, 0.03, 0.34, 0.15, 0.09, ts(), 0.02, { rz: a - PI / 2 }); } Alet.odunYig(F.ic(0, 0.02, 0.02), 0.80, 0.42, 0.10, Sekil.rastgele(77), { kb: 'ikabuk', od: 'itahta', olc: 0.85 });
    // tuğla gövde ve kemerli ağız
    const G = F.ic(0, 1.0, -0.6), KW = 1.02, KH = 0.62; [[0, 0, 0, 4.8, 3.4, 0], [2.4, -1.7, PI / 2, 3.4, 0, 1], [-2.4, -1.7, -PI / 2, 3.4, 0, 1]].forEach(([x, z, a, w, , yan]) => { const Y = G.ic(x, 0, z, a); if (yan) Y.q('itugla', [-w / 2, 0, 0], [w, 0, 0], [0, 1.6, 0], '#c9a288', { oyna: 0 }); else { Y.q('itugla', [-w / 2, 0, 0], [w / 2 - KW, 0, 0], [0, 1.6, 0], '#c9a288', { uvx: -w / 2, oyna: 0 }).q('itugla', [KW, 0, 0], [w / 2 - KW, 0, 0], [0, 1.6, 0], '#c9a288', { uvx: KW, oyna: 0 }).q('itugla', [-KW, 1.06, 0], [2 * KW, 0, 0], [0, 0.54, 0], '#c9a288', { uvx: -KW, uvy: 1.06, oyna: 0 }); } });
    for (let i = 0; i < 20; i++) { const a = PI * (i + 0.5) / 20; G.k('itugla', cos(a) * (KW - 0.06), 0.34 + sin(a) * KH - 0.06, 0.02, 0.24, 0.115, 0.16, ['#b9775a', '#a5644a', '#c08a6c'][i % 3], 0.012, { rz: a, oyna: 0.12 }); } [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) G.k('itugla', s * (KW - 0.04), i * 0.09, 0.02, 0.24, 0.082, 0.16, '#b0705a', 0.010, { oyna: 0.14 }); });
    // ağzın içi: tuğla tünel, dipte köz
    { const N = 16, P = [], C = [], U = [], I = [], R = (a, z) => [cos(a) * (KW - 0.16), 0.34 + sin(a) * (KH - 0.08), z]; for (let j = 0; j <= 3; j++) for (let i = 0; i <= N; i++) { const a = PI * i / N, q = R(a, -j * 0.55); if (i === 0 || i === N) q[1] = j < 9 ? 0 : q[1]; P.push(...q); const t = j / 3; C.push(0.55 + 0.9 * t, 0.42 + 0.22 * t, 0.36 - 0.1 * t); U.push(a, j * 0.55); } for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = Sekil.geoYap(P, P.map(() => 0), U, I, C); g.computeVertexNormals(); G.g('itugla', g, null, [1, 1, 1]); }
    G.q('isik_koz', [-0.80, 0.01, -1.6], [1.6, 0, 0], [0, 0.80, 0], [2.6, 0.75, 0.14], { oyna: 0 }).q('itas', [-0.9, 0.012, 0], [1.8, 0, 0], [0, 0, -1.65], '#5b5148', { oyna: 0 }); for (let i = 0; i < 16; i++) G.g(i % 3 ? 'isik_koz' : 'is_kara', kure([0.07 + zar() * 0.05, 0.05, 0.06 + zar() * 0.04], 7, 5), yer((zar() - 0.5) * 1.3, 0.05, -1.1 - zar() * 0.4, 0, zar() * 6), i % 3 ? [2.8, 0.7 + zar() * 0.5, 0.12] : [1, 1, 1]);
    // yana açılmış demir kapak ve tuğla şapka
    G.g('idemir', uzat([[0, 0], [0.98, 0], [0.98, 0.34], ...Array.from({ length: 7 }, (_, i) => [0.98 * cos(PI / 2 * (i + 1) / 7) , 0.34 + 0.56 * sin(PI / 2 * (i + 1) / 7)])], 0.03, 0.006), yer(-KW - 0.10, 0.02, 0.06, 0, PI, 0), '#3a3530'); G.g('idemir', halka(0.06, 0.010, 16, 6), yer(-KW - 0.80, 0.40, 0.095, PI / 2), '#5a5046');
    G.k('itas', 0, 1.60, -1.7, 4.94, 0.10, 3.54, '#a2957f', 0.03, { oyna: 0.02 }).k('itugla', 0, 1.70, -2.2, 1.5, T1x, 1.5, '#c0957c', 0.02, { oyna: 0.02 }); LAMBA.push({ x: 18, y: 1.45, z: -14.9, guc: 2.4, ates: true });
  }
  const T1x = H.KAT1_ALT - 2.7;
  const sivi = { m: null, zaman: { value: 0 } };
  function kazan(k, scene, LAMBA) {
    const F = k.ic(0, 0, -5), g = torna([[0, 0.14], [0.9, 0.15], [1.55, 0.26], [1.98, 0.50], [2.13, 0.78], [2.06, 1.02], [1.93, 1.13], [1.94, 1.17], [2.10, 1.22], [2.18, 1.27], [2.15, 1.31], [2.02, 1.29], [1.90, 1.20], [1.84, 1.10], [1.80, 1.0]], 56, { keskin: 50 }); F.g('idemir', Sekil.boz(g, 0.018, 3.2, { tohum: 4 }), null, '#4a4542', { oyna: 0 });
    F.g('idemir', torna([[2.085, 0.62], [2.17, 0.65], [2.175, 0.72], [2.10, 0.75]], 56), null, '#57504a'); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; F.g('idemir', kure([0.045, 0.045, 0.030], 8, 6), yer(sin(a) * 2.17, 0.685, cos(a) * 2.17, 0, a), '#6a625a'); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; F.g('idemir', torna([[0, 0], [0.16, 0], [0.18, 0.05], [0.12, 0.16], [0.14, 0.34], [0, 0.34]], 14), yer(sin(a) * 1.45, 0, cos(a) * 1.45), '#3d3936'); } [0, PI].forEach(a => { const G = F.ic(sin(a + PI / 2) * 2.14, 0.98, cos(a + PI / 2) * 2.14, a + PI / 2); G.g('idemir', halka(0.17, 0.028, 24, 9), yer(0, -0.10, 0.06, PI / 2 - 0.25), '#5a524b').g('idemir', torna([[0.06, -0.06], [0.085, 0], [0.06, 0.06]], 14), yer(0, 0.05, 0.03, PI / 2), '#4a433d'); });
    // altındaki köz yatağı ve kütükler
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.2, r = 0.085 + zar() * 0.03; F.g('ikabuk', silindir(r, r, 1.0, 10, 0.01), yer(sin(a) * 1.72, 0.08, cos(a) * 1.72, PI / 2 - 0.10, a + PI, 0), '#4b3a2b'); } for (let i = 0; i < 40; i++) { const a = zar() * PI * 2, R = Math.sqrt(zar()) * 1.35; F.g(i % 3 ? 'isik_koz' : 'is_kara', kure([0.05 + zar() * 0.05, 0.04, 0.05 + zar() * 0.04], 7, 5), yer(sin(a) * R, 0.035, cos(a) * R, 0, zar() * 6), i % 3 ? [2.6, 0.6 + zar() * 0.5, 0.1] : [1, 1, 1]); }
    // kaynayan iksir: dönen köpüklü yüzey (kendinden ışıklı)
    const m = sivi.m = new T.MeshStandardMaterial({ color: 0x0c1a08, roughness: 0.12, metalness: 0, envMapIntensity: 1.0 }); m.defines = { ...m.defines, ZIC: 1 };
    m.onBeforeCompile = sh => { Gorsel.ortakEkle(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSiv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSiv = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>
varying vec2 vSiv; uniform sampler2D zGurultu; float zsH;
float zsiv( vec2 p ) { float r = length( p ), a = atan( p.y, p.x ), t = zZaman; vec2 q = vec2( cos( a + 1.6 * ( 1.9 - r ) - t * 0.35 ), sin( a + 1.6 * ( 1.9 - r ) - t * 0.35 ) ) * r; float n = texture2D( zGurultu, q * 0.16 + t * 0.006 ).r * 0.6 + texture2D( zGurultu, q * 0.43 - t * 0.012 ).g * 0.4; float k = 0.0; for ( int i = 0; i < 7; i ++ ) { float f = float( i ); vec2 c = vec2( sin( f * 2.4 + 0.7 ), cos( f * 3.1 ) ) * ( 0.35 + 0.19 * f ); float u = fract( t * ( 0.35 + 0.06 * f ) + f * 0.37 ), d = length( p - c ), R = 0.05 + 0.16 * u; k += smoothstep( R, R - 0.05, d ) * ( 1.0 - u ) * 0.7 + smoothstep( 0.035, 0.0, abs( d - R ) ) * ( 1.0 - u ); } return n + k * 0.55; }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n{ float e = 0.02; zsH = zsiv( vSiv ); float hx = zsiv( vSiv + vec2( e, 0.0 ) ), hz = zsiv( vSiv + vec2( 0.0, e ) ); vec3 wn = normalize( vec3( ( zsH - hx ) * 2.6, 1.0, ( zsH - hz ) * 2.6 ) ); normal = normalize( ( viewMatrix * vec4( wn, 0.0 ) ).xyz ); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float r = length( vSiv ), p = smoothstep( 0.42, 0.95, zsH ); totalEmissiveRadiance += mix( vec3( 0.03, 0.22, 0.02 ), vec3( 0.55, 1.65, 0.14 ), p ) * ( 0.55 + 0.45 * smoothstep( 1.95, 0.4, r ) ) * 1.25; }'); }; m.customProgramCacheKey = () => 'sksivi';
    const g2 = new T.CircleGeometry(1.90, 56); g2.rotateX(-PI / 2); const y = new T.Mesh(g2, m); y.position.set(0, 1.16, -5); y.receiveShadow = true; y.name = 'iksir'; scene.add(y);
    // yanında koca tahta kepçe
    F.g('icila', boru([[-1.2, 1.1, 0.3], [-1.75, 1.75, 0.45], [-2.35, 2.55, 0.62]], [0.035, 0.030, 0.026], { seg: 9, adim: 14 }), null, '#8a6238');
  }

  // ================= Yatak, komodin, merdivenler, askı rafı =================
  function yatak(k) {
    const F = k.ic(-22, H.KAT1, -14.6), W = 3.2, D = 3.0, c = '#4f3421', c2 = '#6a4729'; [-1, 1].forEach(s => { F.k('icila', s * (W / 2 - 0.04), 0.10, -D / 2, 0.08, 0.26, D, c, 0.012); [0, -D].forEach(z => F.g('icila', torna([[0, 0], [0.06, 0], [0.07, 0.05], [0.05, 0.12], [0.065, 0.3], [0.065, 0.52], [0.05, 0.56], [0, 0.57]], 14), yer(s * (W / 2 - 0.07), 0, z + (z ? 0.07 : -0.07)), c)); }); F.k('icila', 0, 0.10, -0.04, W - 0.12, 0.34, 0.07, c, 0.014); pano(F.ic(-W / 2 + 0.15, 0.13, -0.004), W - 0.3, 0.28, 'icila', c, c2, { kn: 0.05, d: 0.03 });
    // şilte, örtü (yanlardan sarkan yorgan)
    const U = [], n = 40, p2 = 26; { const P = [], N = [], UV = [], I = []; for (let j = 0; j <= p2; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / p2, x = (u - 0.5) * (W + 0.5), z = -D + 0.1 + v * (D + 0.12), kx = max(0, abs(x) - W / 2 + 0.06), kz = max(0, z + 0.05), dus = kx * 1.25 + kz * 1.8, y = 0.595 - min(0.36, dus) + (Sekil.fbm(x * 2.2 + 3, 1, z * 2.2, 3) - 0.5) * 0.055 * (1 - min(1, dus * 3)) - 0.012 * Math.pow(abs(sin(x * 4.4) * sin(z * 4.4)), 0.3); P.push(max(-W / 2 - 0.02, min(W / 2 + 0.02, x)) + sin(z * 9) * 0.012 * min(1, kx * 6), y, min(0.03, z) + sin(x * 8) * 0.012 * min(1, kz * 9)); N.push(0, 1, 0); UV.push(x, z); } for (let j = 0; j < p2; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = Sekil.geoYap(P, N, UV, I); g.computeVertexNormals(); F.g('ikadife', g, null, '#6b2436', { oyna: 0 }); }
    F.k('ikumas', 0, 0.34, -D / 2 - 0.05, W - 0.10, 0.19, D - 0.12, '#cfc4ae', 0.05).k('ikumas', 0, 0.50, -D + 0.42, W - 0.16, 0.055, 0.62, '#e4dcc8', 0.022);
    // oymalı yatak başı
    const G = F.ic(0, 0, -D - 0.15); G.g('icila', uzat([[-W / 2, 0], [W / 2, 0], [W / 2, 1.28], [W * 0.38, 1.33], [W * 0.26, 1.50], [0, 1.60], [-W * 0.26, 1.50], [-W * 0.38, 1.33], [-W / 2, 1.28]], 0.16, 0.02), null, c); [-1, 0, 1].forEach(i => pano(G.ic(i * 1.0 - 0.45, 0.62, 0.075), 0.90, i ? 0.58 : 0.74, 'icila', c, c2, { d: 0.03, kn: 0.07 })); [-1, 1].forEach(s => G.g('icila', torna([[0, 0], [0.075, 0], [0.085, 0.08], [0.06, 0.2], [0.075, 0.6], [0.075, 1.25], [0.05, 1.32], [0.08, 1.42], [0.05, 1.52], [0, 1.56]], 16), yer(s * (W / 2 - 0.05), 0, 0.02), c2)); G.g('ipirinc', uzat(Sekil.cizim(s => { s.absarc(0, 0, 0.13, 0.75, 5.53, false); s.absarc(0.06, 0, 0.10, 5.25, 1.03, true); }), 0.03, 0.006, { seg: 14 }), yer(-0.01, 1.43, 0.09), PIRINC);
  }
  function komodin(k) { const F = k.ic(-19.7, H.KAT1, -17.9), c = '#5f4128', c2 = '#7d5838'; F.k('icila', 0, 0.54, 0.4, 0.80, 0.055, 0.80, c, 0.014).k('icila', 0, 0.10, 0.39, 0.72, 0.44, 0.70, c, 0.010); [[-1, 0.1], [1, 0.1], [-1, 0.7], [1, 0.7]].forEach(([s, z]) => F.g('icila', torna([[0, 0], [0.026, 0], [0.036, 0.06], [0.03, 0.11], [0, 0.11]], 10), yer(s * 0.31, 0, z), c)); [0.13, 0.33].forEach(y => { pano(F.ic(-0.33, y, 0.752), 0.66, 0.18, 'icila', c2, c, { kn: 0.03, d: 0.025 }); kulp(F, 0, y + 0.09, 0.765); }); }
  function merdivenUst(k) {
    const n = 24, y1 = H.KAT1 / n, d = 0.29, w = 2.5, cx = -20.25, c = '#7d5a3a', c2 = '#5b3f28'; for (let i = 0; i < n; i++) { const z = 11 - (i + 0.5) * d, y = (i + 1) * y1; k.k('icila', cx, y - 0.045, z + 0.012, w + 0.02, 0.045, d + 0.045, c, 0.012, { oyna: 0.10 }).k('icila', cx, y - y1, z + d / 2 - 0.02, w - 0.02, y1 - 0.045, 0.026, c2, 0.004, { oyna: 0.10 }); }
    // yan yüzler: panolu, merdiven eğimiyle kesilmiş
    [-19, -21.5].forEach((x, si) => { const s = si ? -1 : 1; for (let i = 0; i < n; i++) { const z = 11 - (i + 0.5) * d, h = (i + 1) * y1 - 0.045; k.k('icila', x - s * 0.022, 0, z, 0.04, h, d - 0.004, i % 4 === 0 ? c2 : '#6b4b30', 0.004, { oyna: 0.08 }); } k.cubuk('icila', [x + s * 0.004, 0.06, 11.05], [x + s * 0.004, H.KAT1 - 0.10, 11 - n * d + 0.05], 0.05, 0.20, c2, 0.012); });
    k.k('ikadife', cx, 0.002, 11.06, 1.3, 0.004, 0.10, '#5c1f2a', 0); for (let i = 0; i < n; i++) { const z = 11 - i * d, y = i * y1; k.k('ikadife', cx, y + 0.0, z - d / 2 + 0.03, 1.3, i ? 0.007 : 0, d + 0.03, '#6b2436', 0, { oyna: 0.02 }).k('ikadife', cx, y, z + 0.018, 1.3, y1, 0.008, '#5c1f2c', 0, { oyna: 0.02 }); }
  }
  function merdivenAlt(k) { const n = 17, d = 0.4; for (let i = 0; i < n; i++) { const y = -(i + 1) * 5 / n, z = -7 - (i + 0.5) * d; k.k('itas', -10.75, y - 0.12, z, 2.48, 0.12, d + 0.03, ts(), 0.025, { oyna: 0.10 }).k('itas', -10.75, y - 5 / n - 0.02, z - d / 2 + 0.06, 2.46, 5 / n - 0.08, 0.10, '#7f776a', 0.015); if (i % 1 === 0) k.k('imoloz', -10.75, H.BODRUM, z, 2.40, y - H.BODRUM - 0.13, d - 0.01, '#8b8273', 0); } }
  function askiRaf(k) { for (let i = 0; i < 4; i++) k.k('icila', -17.5, 4.40, 13.15 + i * 0.30, 5, 0.09, 0.29, '#6b4a2e', 0.012, { oyna: 0.1 }); [-19.6, -15.4].forEach(x => { k.k('idemir', x, 4.365, 13.6, 0.07, 0.035, 1.26, DEMIR, 0.006); [13.05, 14.15].forEach(z => { const n = 24, L = H.KAT1_ALT - 4.5; for (let i = 0; i < n; i++) k.g('idemir', halka(0.030, 0.007, 10, 5), yer(x, 4.5 + (i + 0.5) * L / n, z, PI / 2, i % 2 ? PI / 2 : 0, 0, [0.75, 1, 1.6]), '#4a433b'); }); }); }

  // ================= Kasalar (sandık yığınları) hazır eşya modeliyle =================
  // K'daki 'kasa' kutuları yaklaşık 0,8 m'lik kasalara bölünür: [x, y, z, w, h, d]
  const KASA = [];
  function kasalar() { H.KUTULAR.filter(q => q.m === 'kasa').forEach(q => { const w = q.x1 - q.x0, h = q.y1 - q.y0, d = q.z1 - q.z0, a = max(1, round(w / 0.86)), b = max(1, round(h / 1.0)), c = max(1, round(d / 0.86)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let l = 0; l < c; l++) KASA.push([q.x0 + (i + 0.5) * w / a, q.y0 + j * h / b, q.z0 + (l + 0.5) * d / c, w / a, h / b, d / c, floor(zar() * 4)]); }); }
  // geçici/yedek kasa: hazır model gelmezse
  function kasaCiz(k) { const c = ['#8f7148', '#7d6340', '#9a7b50']; for (const [x, y, z, w, h, d, r] of KASA) { const F = k.ic(x, y, z), m = y > 6.9 || (abs(x) < 24.4 && abs(z) < 18.4) ? 'itahta' : 'tahta', e = 0.03; [[0, d / 2 - e / 2, 0, w], [0, -d / 2 + e / 2, 0, w], [w / 2 - e / 2, 0, 1, d], [-w / 2 + e / 2, 0, 1, d]].forEach(([a, b, yan, g]) => { const G = F.ic(a, 0, b, yan ? PI / 2 : 0), n = 4; for (let i = 0; i < n; i++) G.k(m, 0, 0.01 + i * (h - 0.02) / n, 0, g - 0.012, (h - 0.02) / n - 0.012, e, c[(i + r) % 3], 0.005, { oyna: 0.18 }); }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => F.k(m, a * (w / 2 - 0.05), 0.004, b * (d / 2 - 0.05), 0.095, h - 0.008, 0.095, '#6b5436', 0.006)); for (let i = 0; i < 4; i++) F.k(m, 0, h - 0.028, -d / 2 + (i + 0.5) * d / 4, w - 0.01, 0.026, d / 4 - 0.012, c[(i + r + 1) % 3], 0.005, { oyna: 0.16 }); [-1, 1].forEach(s => F.cubuk(m, [-w / 2 + 0.08, 0.10, s * (d / 2 + 0.004)], [w / 2 - 0.08, h - 0.10, s * (d / 2 + 0.004)], 0.075, 0.022, '#7a5f3e', 0.005)); } }
  function odunlar(k) {      // istiflenmiş odunlar: iki yüzünde kesik uçlar
    H.KUTULAR.filter(q => q.m === 'odun').forEach((q, qi) => { const w = q.x1 - q.x0, h = q.y1 - q.y0, d = q.z1 - q.z0, ic = abs(q.x0) < 24.4 && abs(q.z0) < 18.4, kb = ic ? 'ikabuk' : 'kabuk', od = ic ? 'itahta' : 'tahta', R = Sekil.rastgele(31 + qi * 7), n = max(1, round(d / 1.1)), e = d / n; for (let i = 0; i < n; i++) Alet.odunYig(k.ic((q.x0 + q.x1) / 2, 0, q.z0 + (i + 0.5) * e), w / 2 - 0.02, h - 0.12, e - 0.05, R, { kb, od, olc: 1.25 }); });
  }

  // ================= Kurulum =================
  // dışarıda duran mobilyalar (kulübelerin rafları, çatı) güneş gören malzemelerle çizilir
  const DIS = { icila: 'tahta', itahta: 'tahta', iboyali: 'boyali', idemir: 'demir', ipirinc: 'demir', icelik: 'demir', isaman: 'saman', ikumas: 'kumas', icuval: 'cuval', itas: 'saltasi', ikabuk: 'kabuk' }, disTorba = t => ({ al: ad => t.al(DIS[ad] || ad), uz: (ad, ...r) => t.uz(DIS[ad] || ad, ...r) });
  const disarida = o => { const x = o.x ?? (o.x0 + o.x1) / 2, z = o.z ?? (o.z0 + o.z1) / 2, y = o.yb ?? o.y0 ?? 0; return abs(x) > 24.3 || abs(z) > 18.3 || y > 13; };
  function kur(k0, scene, LAMBA) {
    const kd = new Alet.Kalem(disTorba(k0.t), k0.M); let k = k0;
    for (const o of H.MOB) { k = disarida(o) ? kd : k0; if (o.tip === 'raf') raf(k, o); else if (o.tip === 'duvarRafi') duvarRafi(o.x0 > 32 ? k : k, o); else if (o.tip === 'tezgah') tezgah(k, o); else if (o.tip === 'masa') masa(k, o); else if (o.tip === 'korkuluk') korkuluk(k, o, o.z0 > 18.3); else if (o.tip === 'kiris') k.k('icila', (o.x0 + o.x1) / 2, o.y0, (o.z0 + o.z1) / 2, o.x1 - o.x0, o.y1 - o.y0 + 0.005, o.z1 - o.z0, '#4d3623', 0.03); }
    k = k0; somine(k, LAMBA); firin(k, LAMBA); kazan(k, scene, LAMBA); yatak(k); komodin(k); merdivenUst(k); merdivenAlt(k); askiRaf(k); kasalar(); odunlar(k); if (typeof Esya3B === 'undefined') kasaCiz(k);
  }
  const SANDALYE = H.MOB.filter(o => o.tip === 'sandalye').map(o => ({ x: o.x, y: o.yb, z: o.z, yon: o.yonu > 0 ? PI : 0 }));
  return { kur, pano, kulp, orme, yerel, AH, KASA, SANDALYE, sivi, kasaCiz };
})();
