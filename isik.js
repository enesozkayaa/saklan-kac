// =============================================================
// SaklanKaç - EVİN İÇİNDEKİ IŞIK
// isik-veri.js'teki hazır hesap ekran kartına 3 boyutlu doku olarak yüklenir: odanın her noktasında ışığın
// ne kadar, ne renk ve hangi yönden geldiği bilinir. Duvarlar, eşyalar ve oyuncular bununla aydınlanır.
// =============================================================
const Isik = (() => {
  const T = THREE, V = typeof ISIK_VERI !== 'undefined' ? ISIK_VERI : null, depo = {};
  const coz = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
  const doku = (veri, w, h, d) => { const t = new T.Data3DTexture(veri, w, h, d); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; t.userData.paylasimli = true; return t; };
  // İç mekân gerçekte dışarının yüzde biri kadar aydınlıktır; göz alışır. Bu çarpan o alışmanın yarısıdır, kalanı pozlamada
  const GUC = { sabah: 13.5, ogle: 13.5, ikindi: 12.5, aksam: 11.5, yagmur: 16.5, gece: 12.5 }, LAMBA = { sabah: 4.4, ogle: 3.6, ikindi: 4.4, aksam: 10.0, yagmur: 8.0, gece: 10.5 };
  let ad = 'ikindi';
  function kur() {
    if (!V) return; const [nx, nz, ny] = V.n, U = Gorsel.ORTAK;
    U.zHac0.value.set(V.o[0], V.o[1], V.o[2]); U.zHac1.value.set(1 / (V.h[0] * nx), 1 / (V.h[1] * nz), 1 / (V.h[2] * ny)); U.zHac2.value.set(0.5 / nx, 0.5 / nz, 0.5 / ny);
    U.zHacL.value = doku(coz(V.saat.lamba.a), nx, nz, ny); U.zHacVar.value = 1;
  }
  function saat(yeni) {
    ad = V && V.saat[yeni] ? yeni : 'ikindi'; if (!V) return; const [nx, nz, ny] = V.n, S = V.saat[ad], U = Gorsel.ORTAK;
    if (!depo[ad]) { const c = coz(S.c), r = new Uint8Array(c.length / 3 * 4); for (let i = 0; i < c.length / 3; i++) { r[i * 4] = c[i * 3]; r[i * 4 + 1] = c[i * 3 + 1]; r[i * 4 + 2] = c[i * 3 + 2]; r[i * 4 + 3] = 255; } depo[ad] = [doku(coz(S.a), nx, nz, ny), doku(r, nx / 2, nz / 2, ny / 2)]; }
    U.zHacA.value = depo[ad][0]; U.zHacC.value = depo[ad][1]; U.zHacK.value.set(S.k * GUC[ad], V.saat.lamba.k);
  }
  // Bir noktadaki yaklaşık aydınlık (yalnız göz alışması ve ses için; ekran kartından okumadan)
  function aydinlik(x, y, z) { if (!V) return 1; const [nx, nz, ny] = V.n, i = Math.round((x - V.o[0]) / V.h[0]), j = Math.round((z - V.o[1]) / V.h[1]), k = Math.round((y - V.o[2]) / V.h[2]); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= nz || k >= ny) return 1; const q = ((k * nz + j) * nx + i) * 4 + 3, a = depo[ad][0].image.data[q] / 255, l = Gorsel.ORTAK.zHacL.value.image.data[q] / 255; return a * a * V.saat[ad].k * GUC[ad] + l * l * V.saat.lamba.k * LAMBA[ad]; }
  return { kur, saat, aydinlik, get lamba() { return LAMBA[ad]; }, get var() { return !!V; } };
})();
