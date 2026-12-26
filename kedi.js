// =============================================================
// KİLER KEDİSİ - aşçının cadı koklayan kedisi. Modeli araclar/hayvan/kedi.js yontar, tüyünü ve yürüyüşünü hayvan.js yapar.
// Kedi.kur(sahne) · gel(id, x, y, z, renk) · yer([id, x, y, z, yön, kip]) · git(id) · nerede(id) · miyav(id) · guncelle(dt, kamera) · temizle()
// kip: 0 oturup koklar · 1 gezinir · 2 cadının kokusunu aldı, yaklaşıyor · 3 cadının yanında: dikilip bakar
// =============================================================
const Kedi = (() => {
  const L = new Map(), TIP = ['kediSarman', 'kediTekir', 'kediSutlac']; let hazir = false;
  function kur(scene) { if (typeof Hayvan === 'undefined') return; Hayvan.kur(scene); hazir = true; }
  function gel(id, x, y, z, renk = '#c8322b') {
    if (!hazir) return; git(id); const a = Hayvan.sansar(TIP[id % TIP.length], renk); if (!a) return;
    a.hx = a.x = x; a.hy = a.y = y; a.hz = a.z = z; a.hyon = a.yon = 0; a.dikT = 1e9; L.set(id, { a, kip: 1, dur: 0, mi: 0 });
  }
  function yer(k) {
    const [id, x, y, z, yon, kip] = k; let c = L.get(id); if (!c) { gel(id, x, y, z); c = L.get(id); if (!c) return; }
    c.a.hx = x; c.a.hy = y; c.a.hz = z; c.a.hyon = yon; c.kip = kip;
  }
  function git(id) { const c = L.get(id); if (c) { Hayvan.birak(c.a); L.delete(id); } }
  function nerede(id) { const c = L.get(id); return c ? { x: c.a.hx, y: c.a.hy, z: c.a.hz } : null; }
  function miyav(id) { const c = L.get(id); if (c) c.mi = 0.75; }
  function temizle() { [...L.keys()].forEach(git); }
  function guncelle(dt, kamera) {
    if (!hazir || !L.size) return;
    L.forEach(c => {
      c.dur = c.kip === 0 ? c.dur + dt : 0; c.mi = Math.max(0, c.mi - dt); const d = c.a.d;
      d.otur = c.dur > 0.35; d.dik = c.kip >= 2; d.koku = c.kip === 3; d.miyav = c.mi > 0 ? Math.sin(Math.min(1, (0.75 - c.mi) / 0.75) * Math.PI) : 0;
    });
    Hayvan.guncelle(dt, kamera);
  }
  return { kur, gel, yer, git, nerede, miyav, guncelle, temizle, set gece(v) { if (typeof Hayvan !== 'undefined') Hayvan.gece = v; }, get sayi() { return L.size; }, get ic() { return L; } };
})();
