// =============================================================
// SaklanKaç - OYUN MOTORU (sadece odayı açan "ev" çalıştırır)
// Akış: saklanma süresi (avcıların gözü kapalı) → av → tur sonu → … → oyun sonu
// Her oyuncu kendi yerini hesaplayıp yollar; atışları, dönüşmeyi, puanları ev karar verir.
// Node'da da çalışır (testler için).
// =============================================================

const Motor = (() => {
  const H_ = (typeof Harita !== 'undefined') ? Harita : require('./esyalar.js');
  const F_ = (typeof Fizik !== 'undefined') ? Fizik : require('./fizik.js');
  const S_ = H_.SINIR;
  const ADIM = 0.05;               // saniyede 20 adım
  const TUR_SONU = 8;              // tur sonu tablosu kaç saniye
  const MENZIL = 30;               // domatesin gidebileceği en uzak yer (kameradan)
  const DOMATES_HIZ = 26;          // metre / saniye
  const ATIS_ARA = 0.2;            // iki atış arası en az (oyuncuda 0.25)
  const ENERJI_MAX = 100, ATIS_ENERJI = 12, ENERJI_DOLUM = 18;   // fırlatma barı
  const DON_BEKLE = 0.45, YERLES_MESAFE = 8;      // oyuncu tarafı 0,6 sn bekler: ağdaki gecikme yüzünden istek geri çevrilmesin
  const IKSIR_BEKLE = 10, IKSIR_R = 4.5, IKSIR_GECIKME = 0.9, IKSIR_MENZIL = 26;
  const KOPYA_BEKLE = 5, KOPYA_EN_COK = 2;
  const ALAY_BEKLE = 15, ALAY_EN_COK = 6;
  // Aletler (aşçı) ve büyüler (cadı): herkes ikisini seçer. bekle: saniye
  const ALETLER = {
    kedi: { takim: 'avci', bekle: 30 }, un: { takim: 'avci', bekle: 22 }, cakil: { takim: 'avci', bekle: 18 }, sarimsak: { takim: 'avci', bekle: 24 },
    mantar: { takim: 'saklanan', bekle: 30 }, degis: { takim: 'saklanan', bekle: 28 }, ag: { takim: 'saklanan', bekle: 20 }, ses: { takim: 'saklanan', bekle: 16 },
  };
  const SEC0 = { avci: ['kedi', 'cakil'], saklanan: ['mantar', 'degis'] };
  const UN_R = 3.2, CAKIL_R = 4.6, CAKIL_CAN_R = 2.3, MANTAR_R = 2.8, AG_R = 2.3, SAR_R = 1.35, KEDI_SURE = 16, KEDI_R = 6;
  const SAATLER = ['aksam', 'gece', 'sabah', 'yagmur', 'ikindi'];   // her tur başka saat, başka hava
  const PUAN = { yakala: 2, hayatta: 3, avciKazandi: 1, alay: 1 };

  let M = null, sayac = null, geri = null, rnd = Math.random;
  const yolla = m => geri && geri.herkese(m);
  const sayi = v => (Number.isFinite(+v) ? +v : 0);
  const sinirda = (x, z) => x >= S_.x0 && x <= S_.x1 && z >= S_.z0 && z <= S_.z1;

  function ayarDuzelt(a = {}) {
    const ara = (v, mn, mx, vs) => (v !== undefined && v !== null && v !== '' && Number.isFinite(+v) ? Math.max(mn, Math.min(mx, +v)) : vs);
    return {
      avci: ara(a.avci, 1, 4, 1) | 0,
      mod: a.mod === 'donusum' ? 'donusum' : 'elenme',
      can: ara(a.can, 1, 3, 2) | 0,
      tur: ara(a.tur, 1, 10, 4) | 0,
      saklan: ara(a.saklan, 10, 90, 45),
      ara: ara(a.ara, 60, 600, 240),
      kopya: a.kopya !== false,
      ses: a.ses !== false,
      sesAralik: ara(a.sesAralik, 15, 120, 45),
      iksir: a.iksir !== false,
      alet: a.alet !== false,
      donusum: ara(a.donusum, 0, 5, 2),        // dakika; 0 = kapalı
    };
  }

  function baslat(liste, ayar, g, secenek = {}) {
    durdur();
    geri = g; rnd = secenek.rastgele || Math.random;
    M = {
      ayar: ayarDuzelt(ayar),
      oyuncular: liste.map((p, i) => ({ no: i, id: p.id, ad: String(p.ad).slice(0, 14), renk: p.renk ?? i, puan: 0, cikti: false })),
      tur: 0, faz: 'bos', s: 0, t: 0, kopyalar: [], kopyaNo: 0, olaylar: [], H: null, F: null, iksirler: [], domatesler: [], atisNo: 0, tuzaklar: [], aglar: [], kediler: [], bekleyen: [], secim: new Map(),
      tohum: Math.floor(rnd() * 1e9),
    };
    yolla({ tip: 'basla', oyuncular: M.oyuncular.map(o => ({ no: o.no, id: o.id, ad: o.ad, renk: o.renk })), ayar: M.ayar });
    turBaslat();
    if (!secenek.elle) {
      // Gerçek saate göre adım at: sekme arka plandayken setInterval yavaşlasa da oyun yavaşlamaz
      let son = Date.now(), birikim = 0;
      sayac = setInterval(() => {
        const simdi = Date.now(); birikim += Math.min(3, (simdi - son) / 1000); son = simdi;
        let n = 0;
        while (birikim >= ADIM && n++ < 80) { adim(ADIM); birikim -= ADIM; }
      }, ADIM * 1000);
    }
    return M;
  }
  function durdur() { if (sayac) clearInterval(sayac); sayac = null; M = null; }

  const aktifler = () => M.oyuncular.filter(p => !p.cikti);
  const saklananlar = () => M.oyuncular.filter(p => !p.cikti && p.takim === 'saklanan');
  const avcilar = () => M.oyuncular.filter(p => !p.cikti && p.takim === 'avci');
  // aşçılar kulübenin içinde başlar
  function kapiYeri(i) { return { x: H_.KAPI.x + ((i % 3) - 1) * 1.2, z: H_.KAPI.z + Math.floor(i / 3) % 2 * 1.0 }; }

  function turBaslat() {
    M.tur++;
    const L = aktifler(), n = L.length;
    const k = Math.max(1, Math.min(M.ayar.avci, n - 1));
    const bas = ((M.tur - 1) * k) % n;
    const avciNo = new Set(Array.from({ length: k }, (_, j) => L[(bas + j) % n].no));
    M.H = H_.uret(M.tohum + M.tur * 7919);
    M.F = F_.dunya(M.H.esyalar, { kirildi, carpti }); M.oynayan = new Set(); M.takSay = 0;
    M.kopyalar = []; M.iksirler = []; M.domatesler = []; M.tuzaklar = []; M.aglar = []; M.kediler = []; M.bekleyen = [];
    let ai = 0, si = 0;
    L.forEach(p => {
      Object.assign(p, { tur: -1, kilit: false, cd: 0, donCd: 0, kopyaCd: 0, alayCd: 0, alaySay: 0, iksirCd: 0, enerji: ENERJI_MAX, y: 0, vuruldu: 0, yakalayan: -1, aCd: [0, 0], unlu: 0, sersem: 0, uyku: 0, agli: 0, hapsu: 0, hizX: 0, hizZ: 0, ex: null });
      if (avciNo.has(p.no)) {
        const yer = kapiYeri(ai++);
        Object.assign(p, { takim: 'avci', can: ENERJI_MAX, x: yer.x, z: yer.z, yon: Math.PI });
      } else {
        const a = (si++ / Math.max(1, n - k)) * Math.PI * 2 + rnd() * 0.3;
        const yer = H_.hareket(M.H, Math.sin(a) * 4.2, -5 + Math.cos(a) * 4.2, 0, H_.R_CADI, H_.BOY_CADI);
        Object.assign(p, { takim: 'saklanan', can: M.ayar.can, x: yer.x, z: yer.z, yon: a });
      }
    });
    M.oyuncular.filter(p => p.cikti).forEach(p => { p.takim = 'cikti'; });
    M.faz = 'saklan'; M.s = M.ayar.saklan; M.sesSayac = M.ayar.sesAralik; M.donSayac = M.ayar.donusum * 60;
    yolla({ tip: 'tur', tur: M.tur, turSayisi: M.ayar.tur, tohum: M.H.tohum, s: M.s, p: M.oyuncular.map(durum), saat: saatAdi(M.tur), sonra: saatAdi(M.tur + 1) });
  }

  function saatAdi(t) { const r = H_.rastgele(M.tohum), L = SAATLER.slice(1); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } L.unshift('aksam'); return L[(t - 1) % L.length]; }

  // [no, x, y, z, yon, tur, can (avcıda fırlatma barı), bayrak]  bayrak: 1 avcı · 2 izliyor · 4 dönme kilidi · 8 sersem · 16 çıktı · 32 unlu · 64 uyuyor · 128 ağda
  function durum(p) {
    const b = (p.takim === 'avci' ? 1 : 0) | (p.takim === 'izle' || p.takim === 'cikti' ? 2 : 0) | (p.kilit ? 4 : 0) | (p.sersem > 0 ? 8 : 0) | (p.cikti ? 16 : 0) | (p.unlu > 0 ? 32 : 0) | (p.uyku > 0 ? 64 : 0) | (p.agli > 0 ? 128 : 0);
    const can = p.takim === 'avci' ? Math.floor(p.enerji || 0) : Math.ceil(p.can || 0);
    return [p.no, +(p.x || 0).toFixed(2), +(p.y || 0).toFixed(2), +(p.z || 0).toFixed(2), +(p.yon || 0).toFixed(2), p.tur ?? -1, can, b];
  }

  function adim(dt) {
    if (!M || M.faz === 'bitti' || M.faz === 'bos') return;
    M.t += dt;
    M.s -= dt;
    M.oyuncular.forEach(p => {
      p.cd = Math.max(0, (p.cd || 0) - dt); p.donCd = Math.max(0, (p.donCd || 0) - dt);
      p.kopyaCd = Math.max(0, (p.kopyaCd || 0) - dt); p.alayCd = Math.max(0, (p.alayCd || 0) - dt); p.iksirCd = Math.max(0, (p.iksirCd || 0) - dt);
      if (p.aCd) { p.aCd[0] = Math.max(0, p.aCd[0] - dt); p.aCd[1] = Math.max(0, p.aCd[1] - dt); } for (const k of ['unlu', 'sersem', 'uyku', 'agli']) if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
      if (p.ex) { const k = 1 / Math.max(dt, 0.01); p.hizX = Math.max(-9, Math.min(9, (p.x - p.ex[0]) * k)); p.hizZ = Math.max(-9, Math.min(9, (p.z - p.ex[1]) * k)); } p.ex = [p.x, p.z];
      if (p.takim === 'avci') p.enerji = Math.min(ENERJI_MAX, (p.enerji || 0) + ENERJI_DOLUM * dt);
    });
    domatesAdim(dt); fizikAdim(dt); aletAdim(dt);
    if (M.faz === 'saklan') {
      if (M.s <= 0) { M.faz = 'ara'; M.s = M.ayar.ara; M.olaylar.push(['ara']); }
    } else if (M.faz === 'ara') {
      iksirAdim(dt);
      if (M.ayar.ses) {
        M.sesSayac -= dt;
        if (M.sesSayac <= 0) { M.sesSayac = M.ayar.sesAralik; M.olaylar.push(['zorSes', saklananlar().map(p => p.no)]); }
      }
      if (M.ayar.donusum > 0) {
        M.donSayac -= dt;
        if (M.donSayac <= 0) { M.donSayac = M.ayar.donusum * 60; zorDonusum(); }
      }
      if (!saklananlar().length) return turBitti('avci');
      if (!avcilar().length) return turBitti('saklanan');
      if (M.s <= 0) return turBitti('saklanan');
    } else if (M.faz === 'turSonu') {
      if (M.s <= 0) {
        if (M.tur >= M.ayar.tur || aktifler().length < 2) return oyunBitti();
        return turBaslat();
      }
    }
    if (M.faz === 'saklan' && (!saklananlar().length || !avcilar().length)) return turBitti(saklananlar().length ? 'saklanan' : 'avci');
    snap();
  }

  function snap() {
    const m = { tip: 'd', f: M.faz, s: +Math.max(0, M.s).toFixed(1), p: M.oyuncular.map(durum), pu: M.oyuncular.map(p => p.puan) };
    if (M.ayar.donusum > 0 && M.faz === 'ara') m.dn = Math.ceil(M.donSayac);
    if (M.ayar.ses && M.faz === 'ara') m.sn = Math.ceil(M.sesSayac);
    if (M.oynayan.size) { m.e = [...M.oynayan].map(pozYaz); M.oynayan.clear(); }
    if (M.kediler.length) m.k = M.kediler.map(k => [k.id, +k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2), +k.yon.toFixed(2), k.mod]);
    if (M.olaylar.length) { m.o = M.olaylar; M.olaylar = []; }
    yolla(m);
  }

  function turBitti(kazanan) {
    const hayatta = saklananlar().map(p => p.no);
    hayatta.forEach(no => { M.oyuncular[no].puan += PUAN.hayatta; });
    if (kazanan === 'avci') avcilar().forEach(p => { p.puan += PUAN.avciKazandi; });
    M.faz = 'turSonu'; M.s = TUR_SONU;
    snap();
    yolla({ tip: 'turSonu', kazanan, hayatta, tur: M.tur, turSayisi: M.ayar.tur, sure: TUR_SONU, puanlar: M.oyuncular.map(p => p.puan), son: M.tur >= M.ayar.tur || aktifler().length < 2 });
  }
  function oyunBitti() {
    M.faz = 'bitti';
    const sira = M.oyuncular.filter(p => !p.cikti).map(p => ({ no: p.no, puan: p.puan })).sort((a, b) => b.puan - a.puan);
    yolla({ tip: 'bitti', sira, puanlar: M.oyuncular.map(p => p.puan) });
    if (sayac) clearInterval(sayac); sayac = null;
  }

  // ---------- Oyunculardan gelen mesajlar ----------
  function girdi(id, m) {
    if (!M || !m || typeof m !== 'object' || M.faz === 'bitti' || M.faz === 'bos') return;
    const p = M.oyuncular.find(o => o.id === id && !o.cikti);
    if (p && m.tip === 'sec') return sec(p, m);
    if (!p || p.takim === 'izle' || p.takim === 'cikti') return;
    if (M.faz === 'turSonu') return;
    switch (m.tip) {
      case 'k': {
        if (p.takim === 'avci' && M.faz === 'saklan') {
          // saklanma süresince kulübenin içinde kalır
          const K_ = H_.KULUBE;
          p.x = Math.max(K_.x0 + 0.4, Math.min(K_.x1 - 0.4, sayi(m.x)));
          p.z = Math.max(K_.z0 + 0.4, Math.min(K_.z1 - 0.4, sayi(m.z)));
          p.y = Math.max(0, Math.min(0.85, sayi(m.h)));
          p.yon = sayi(m.y);
          return;
        }
        p.x = Math.max(S_.x0, Math.min(S_.x1, sayi(m.x)));
        p.z = Math.max(S_.z0, Math.min(S_.z1, sayi(m.z)));
        p.y = Math.max(S_.y0, Math.min(S_.y1 - 0.2, sayi(m.h)));
        p.yon = sayi(m.y);
        if (p.takim === 'saklanan') p.kilit = !!m.l;
        return;
      }
      case 'at': return at(p, m);
      case 'yerles': return yerles(p, m);
      case 'cadi': return cadi(p);
      case 'iksir': return iksir(p, m);
      case 'kopya': return kopya(p, m);
      case 'alay': return alay(p);
      case 'alet': return alet(p, m);
    }
  }

  // Aşçı büyülü domates fırlatır: uçar, çarptığı şeye göre olay olur
  function at(p, m) {
    if (p.takim !== 'avci' || M.faz !== 'ara' || p.cd > 0 || p.uyku > 0 || p.enerji < ATIS_ENERJI) return;
    if (!Array.isArray(m.o) || !Array.isArray(m.d)) return;
    let o = m.o.slice(0, 3).map(sayi), d = m.d.slice(0, 3).map(sayi);
    const L = Math.hypot(d[0], d[1], d[2]);
    if (L < 1e-6) return;
    d = d.map(v => v / L);
    const goz = [p.x, (p.y || 0) + 1.5, p.z];
    if (Math.hypot(o[0] - goz[0], o[1] - goz[1], o[2] - goz[2]) > 7) o = goz;
    p.cd = ATIS_ARA; p.enerji -= ATIS_ENERJI;
    firlat(p, 'd', o, d, DOMATES_HIZ, MENZIL);
  }
  // Bakılan noktaya, elden çıkıp yay çizerek giden bir şey fırlatır. tur: 'd' domates · 'un' · 'mantar' · 'ag'
  function firlat(p, tur, o, d, hiz, menzil) {
    const son = H_.isin(M.H, o, d, menzil, hedefListe(p, tur), true).nokta, yl = Math.hypot(d[0], d[2]) || 1, fx = d[0] / yl, fz = d[2] / yl, boy = p.takim === 'avci' ? 1.38 : p.tur < 0 ? 0.85 : Math.max(0.2, H_.TURLER[p.tur].h * 0.7);
    const g = [p.x, (p.y || 0) + boy, p.z]; let el = [g[0] - fz * 0.34 + fx * 0.30, g[1] + 0.05, g[2] + fx * 0.34 + fz * 0.30];
    const L = Math.hypot(el[0] - g[0], el[1] - g[1], el[2] - g[2]); if (H_.isin(M.H, g, [(el[0] - g[0]) / L, (el[1] - g[1]) / L, (el[2] - g[2]) / L], L + 0.08).tip !== 'bos') el = g;
    const [vx, vy, vz] = F_.atisHizi(el[0], el[1], el[2], son[0], son[1], son[2], hiz), k = { id: ++M.atisNo, tur, no: p.no, x: el[0], y: el[1], z: el[2], vx, vy, vz, t: 0 };
    M.domatesler.push(k); M.olaylar.push(['at', p.no, k.id, tur, ...[k.x, k.y, k.z, vx, vy, vz].map(v => +v.toFixed(2))]); return k;
  }
  // Uçan şeylerin çarpabileceği oyuncular ve sahte kopyalar
  function hedefListe(atan, tur) {
    const L = []; saklananlar().forEach(q => { if (q === atan) return; const g = H_.govde(q.tur, false); L.push({ tip: 'oyuncu', ref: q, x: q.x, y: q.y || 0, z: q.z, r: g.r, h: g.h }); });
    avcilar().forEach(q => { if (q !== atan) L.push({ tip: 'asci', ref: q, x: q.x, y: (q.y || 0), z: q.z, r: H_.R_ASCI, h: H_.BOY_ASCI }); });
    M.kopyalar.forEach(k => { const g = H_.govde(k.t, false); L.push({ tip: 'kopya', ref: k, x: k.x, y: k.y, z: k.z, r: g.r, h: g.h }); }); return L;
  }
  function domatesAdim(dt) {
    if (!M.domatesler.length) return; const n = 2, h = dt / n;
    M.domatesler = M.domatesler.filter(k => {
      const L = hedefListe(M.oyuncular[k.no], k.tur);
      for (let i = 0; i < n; i++) {
        const dx = k.vx * h, dy = k.vy * h - F_.G * h * h / 2, dz = k.vz * h, u = Math.hypot(dx, dy, dz) || 1e-6, d = [dx / u, dy / u, dz / u], s = H_.isin(M.H, [k.x, k.y, k.z], d, u, L, true);
        if (s.tip !== 'bos') { carp(k, s, d); return false; } k.x += dx; k.y += dy; k.z += dz; k.vy -= F_.G * h; k.t += h;
      }
      if (k.t > 4 || k.y < S_.y0 - 1) { M.olaylar.push(['carp', k.id, k.x, k.y, k.z, 0, 1, 0, 0, -1].map(v => (typeof v === 'number' ? +v.toFixed(2) : v))); return false; } return true;
    });
  }
  const TIPNO = { mobilya: 0, duvar: 0, oyuncu: 1, kopya: 2, esya: 3, sus: 4, asci: 5 };
  function carp(k, s, d) {
    const n = s.nokta, y = H_.yuzeyYonu(s, d), r = s.ref; M.olaylar.push(['carp', k.id, ...n.map(v => +v.toFixed(2)), ...y.map(v => +v.toFixed(2)), TIPNO[s.tip] ?? 0, s.tip === 'oyuncu' || s.tip === 'asci' ? r.no : r && r.id !== undefined ? r.id : -1]);
    if (k.tur !== 'd') return patla(k, n, y);
    const avci = M.oyuncular[k.no];
    if (s.tip === 'oyuncu') { if (r.takim === 'saklanan' && M.faz === 'ara') hasar(r, avci); }
    else if (s.tip === 'kopya') { if (!M.kopyalar.includes(r)) return; M.kopyalar = M.kopyalar.filter(c => c !== r); M.olaylar.push(['kopyaGit', r.id, 1]); }
    else if (s.tip === 'esya') M.F.vur(r, n[0], n[1], n[2], d[0], d[1], d[2]);
    else if (s.tip === 'sus') M.olaylar.push(['sus', r.id, +d[0].toFixed(2), +d[2].toFixed(2)]);
  }
  function hasar(q, avci) {
    q.can--; q.vuruldu++; M.olaylar.push(['hit', q.no, Math.max(0, q.can), avci.no]);
    if (q.can <= 0) yakala(q, avci);
  }

  // ---------- Eşyaların fiziği ----------
  const pozYaz = e => { const q = e.q || F_.yon2q(e.yon || 0); return [e.id, Math.round(e.x * 200), Math.round(e.y * 200), Math.round(e.z * 200), ...q.map(v => Math.round(v * 250)), e.B ? 1 : 0]; };
  function pozOku(e, a) { const L = Math.hypot(a[4], a[5], a[6], a[7]) || 1; e.x = a[1] / 200; e.y = a[2] / 200; e.z = a[3] / 200; e.q = [a[4] / L, a[5] / L, a[6] / L, a[7] / L]; e.p = F_.parcala(e); e.yon = Math.atan2(2 * (e.q[0] * e.q[2] + e.q[1] * e.q[3]), 1 - 2 * (e.q[0] ** 2 + e.q[1] ** 2)); return e; }
  function kirildi(e, hz, x, y, z, B) { M.oynayan.delete(e); M.olaylar.push(['kir', e.id, ...[e.x, e.y, e.z, B.vx, B.vy, B.vz].map(v => +v.toFixed(2)), ...[B.qx, B.qy, B.qz, B.qw].map(v => Math.round(v * 250))]); }
  function carpti(e, hz, x, y, z, tur) { if (hz > 0.9 && M.takSay++ < 5) M.olaylar.push(['tak', e.id, +Math.min(9, hz).toFixed(1), tur]); }
  function fizikAdim(dt) {
    M.takSay = 0; if (!M.F.canli.length) return;
    const K = []; M.oyuncular.forEach(p => { if (p.takim === 'avci') K.push({ x: p.x, y: p.y + 0.05, z: p.z, r: H_.R_ASCI + 0.12, h: H_.BOY_ASCI, vx: p.hizX, vz: p.hizZ }); else if (p.takim === 'saklanan') { const g = H_.govde(p.tur, false); K.push({ x: p.x, y: p.y, z: p.z, r: g.r, h: g.h, vx: p.hizX, vz: p.hizZ }); } });
    M.kopyalar.forEach(k => { const g = H_.govde(k.t, false); K.push({ x: k.x, y: k.y, z: k.z, r: g.r, h: g.h }); });
    M.F.guncelle(dt, K).forEach(e => { if (!e.gitti) M.oynayan.add(e); });
  }

  // ---------- Aletler ve büyüler ----------
  function sec(p, m) {
    const duz = (L, t) => { const S = (Array.isArray(L) ? L : []).filter((a, i, d) => ALETLER[a] && ALETLER[a].takim === t && d.indexOf(a) === i).slice(0, 2); return S.length === 2 ? S : SEC0[t]; };
    p.sec = { avci: duz(m.a, 'avci'), saklanan: duz(m.c, 'saklanan') };
  }
  const aleti = (p, i) => (p.sec || SEC0)[p.takim]?.[i ? 1 : 0];
  function alet(p, m) {
    const i = m.i ? 1 : 0, ad = aleti(p, i); if (!M.ayar.alet || M.faz !== 'ara' || !ad || p.aCd[i] > 0 || p.uyku > 0 || !Array.isArray(m.o) || !Array.isArray(m.d)) return;
    let o = m.o.slice(0, 3).map(sayi), d = m.d.slice(0, 3).map(sayi); const L = Math.hypot(...d); if (L < 1e-6) return; d = d.map(v => v / L); const goz = [p.x, (p.y || 0) + (p.takim === 'avci' ? 1.5 : 0.9), p.z]; if (Math.hypot(o[0] - goz[0], o[1] - goz[1], o[2] - goz[2]) > 7) o = goz;
    if (YAP[ad](p, o, d) === false) return; p.aCd[i] = ALETLER[ad].bekle - 0.3; M.olaylar.push(['alet', p.no, ad]);
  }
  const yakinda = (q, x, y, z, R) => { const g = H_.govde(q.tur, q.takim === 'avci'), dy = Math.max(q.y - y, 0, y - q.y - g.h); return Math.hypot(q.x - x, dy, q.z - z) < R + g.r * 0.5; };
  // gerçek eşyalar + eşya olmuş cadılar + kopyalar: hepsi aynı davransın ki hiçbiri kendini ele vermesin
  const katilar = () => ({ esyalar: M.H.esyalar.concat(saklananlar().map(q => H_.kilik(q.tur, q.x, q.y || 0, q.z, 'o' + q.no)), M.kopyalar.map(k => H_.kilik(k.t, k.x, k.y, k.z, 'k' + k.id))).filter(Boolean) });
  // bakılan yerin altındaki zemin (en çok menzil kadar uzak)
  function bakilanZemin(o, d, menzil) { const H = katilar(), r = H_.isin(H, o, d, menzil), x = r.nokta[0] - d[0] * 0.15, z = r.nokta[2] - d[2] * 0.15; return { x, y: H_.zeminBul(H, x, z, r.nokta[1] + 0.12), z }; }
  const YAP = {
    un: (p, o, d) => { firlat(p, 'un', o, d, 15, 22); },
    mantar: (p, o, d) => { firlat(p, 'mantar', o, d, 13, 20); },
    ag: (p, o, d) => { firlat(p, 'ag', o, d, 19, 24); },
    kedi: (p, o, d) => { const z = bakilanZemin(o, d, 9), h = H_.hareket(katilar(), z.x, z.z, z.y, 0.2, 0.4); M.kediler = M.kediler.filter(k => k.no !== p.no); const k = { id: ++M.atisNo, no: p.no, x: h.x, y: z.y, z: h.z, yon: p.yon, t: KEDI_SURE, mod: 0, bek: 0.8, hx: h.x, hz: h.z, miyav: 1.2 }; M.kediler.push(k); M.olaylar.push(['kedi', k.id, +k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2)]); },
    // halısıyla yere çakılır: yakındaki eşyalar savrulur (savrulmayan şüphelidir), dibindeki cadının canı yanar
    cakil: p => { M.bekleyen.push({ s: 0.42, f() { if (p.takim !== 'avci') return; const y = H_.zeminBul(M.H, p.x, p.z, p.y + 0.3); M.olaylar.push(['cakil', p.no, +p.x.toFixed(2), +y.toFixed(2), +p.z.toFixed(2)]); M.F.patlat(p.x, y + 0.05, p.z, CAKIL_R, 7.5); saklananlar().forEach(q => { if (yakinda(q, p.x, y + 0.4, p.z, CAKIL_CAN_R)) hasar(q, p); }); M.kopyalar.slice().forEach(k => { if (Math.hypot(k.x - p.x, k.z - p.z) < CAKIL_CAN_R && Math.abs(k.y - y) < 1.5) { M.kopyalar = M.kopyalar.filter(c => c !== k); M.olaylar.push(['kopyaGit', k.id, 1]); } }); } }); },
    sarimsak: (p, o, d) => { const z = bakilanZemin(o, d, 9); const B = M.tuzaklar.filter(t => t.no === p.no); if (B.length >= 2) { M.tuzaklar = M.tuzaklar.filter(t => t !== B[0]); M.olaylar.push(['tuzakGit', B[0].id, -1]); } const t = { id: ++M.atisNo, no: p.no, x: z.x, y: z.y, z: z.z, s: 1 }; M.tuzaklar.push(t); M.olaylar.push(['tuzak', t.id, +t.x.toFixed(2), +t.y.toFixed(2), +t.z.toFixed(2)]); },
    // kopyası varsa onunla, yoksa haritadaki bir eşyayla yer değiştirir (onun kılığına girer)
    degis: p => {
      const eski = [p.x, p.y, p.z], B = M.kopyalar.filter(k => k.sahip === p.no); let kid = -1, eid = -1;
      if (B.length) { const k = B[B.length - 1]; kid = k.id; const t = p.tur; p.x = k.x; p.y = k.y; p.z = k.z; p.yon = k.yon; if (t >= 0) { const q = k.t; k.t = t; p.tur = q; } else { p.tur = k.t; } k.x = +eski[0].toFixed(2); k.z = +eski[2].toFixed(2); k.y = +H_.zeminBul(M.H, k.x, k.z, eski[1] + 0.1).toFixed(2); }
      else {
        const L = M.H.esyalar.filter(e => { const u = Math.hypot(e.x - p.x, e.y - p.y, e.z - p.z); return !e.B && !e.p && !e.gitti && u > 4 && u < 26 && F_.oz(e.t).m < 20; }), ay = L.filter(e => e.t === p.tur), S = ay.length ? ay : L; if (!S.length) return false; const e = S[Math.floor(rnd() * S.length)]; eid = e.id;
        const yer = { x: e.x, y: e.y, z: e.z, yon: e.yon }; e.x = eski[0]; e.y = eski[1]; e.z = eski[2]; e.q = null; e.p = null; M.F.cisim(e); M.oynayan.add(e); p.x = yer.x; p.y = yer.y; p.z = yer.z; p.yon = yer.yon; p.tur = e.t;
      }
      p.ex = null; p.donCd = DON_BEKLE; M.olaylar.push(['degis', p.no, p.tur, ...eski.map(v => +v.toFixed(2)), +p.x.toFixed(2), +p.y.toFixed(3), +p.z.toFixed(2), +p.yon.toFixed(2), eid, kid]);
      if (kid >= 0) { const k = M.kopyalar.find(c => c.id === kid); M.olaylar.push(['kopyaGit', kid, 0]); M.olaylar.push(['kopya', k.id, k.t, k.x, k.y, k.z, k.yon, p.no]); }
    },
    ses: (p, o, d) => { const r = H_.isin(M.H, o, d, 42), n = r.nokta; M.olaylar.push(['sahteSes', +(n[0] - d[0] * 0.3).toFixed(2), +(n[1] - d[1] * 0.3).toFixed(2), +(n[2] - d[2] * 0.3).toFixed(2), Math.floor(rnd() * 4)]); },
  };
  function patla(k, n, y) {
    const [x, z] = [n[0] + y[0] * 0.15, n[2] + y[2] * 0.15], h = n[1] + y[1] * 0.15, P = [+x.toFixed(2), +h.toFixed(2), +z.toFixed(2)], kim = [];
    if (k.tur === 'un') { saklananlar().forEach(q => { if (yakinda(q, x, h, z, UN_R)) { q.unlu = 11; q.hapsu = 0.9 + rnd() * 1.6; kim.push(q.no); } }); M.F.patlat(x, h, z, 1.8, 2.2); M.olaylar.push(['un', ...P]); }
    if (k.tur === 'mantar') { avcilar().forEach(q => { if (yakinda(q, x, h, z, MANTAR_R)) { q.uyku = 3.4; kim.push(q.no); } }); M.olaylar.push(['mantar', ...P, kim]); }
    if (k.tur === 'ag') { avcilar().forEach(q => { if (yakinda(q, x, h, z, AG_R)) { q.agli = 4.2; kim.push(q.no); } }); M.aglar.push({ x, y: h, z, s: 8 }); M.olaylar.push(['ag', ...P, ...y.map(v => +v.toFixed(2)), kim]); }
  }
  function aletAdim(dt) {
    M.bekleyen = M.bekleyen.filter(b => { b.s -= dt; if (b.s > 0) return true; b.f(); return false; });
    M.aglar = M.aglar.filter(a => { a.s -= dt; avcilar().forEach(q => { if (q.agli < 0.6 && yakinda(q, a.x, a.y, a.z, 1.4)) q.agli = 0.6; }); return a.s > 0; });
    saklananlar().forEach(q => { if (q.hapsu > 0) { q.hapsu -= dt; if (q.hapsu <= 0) M.olaylar.push(['hapsu', q.no]); } });
    M.tuzaklar = M.tuzaklar.filter(t => { if (t.s > 0) { t.s -= dt; return true; } const q = saklananlar().find(q => (q.tur < 0 || Math.hypot(q.hizX, q.hizZ) > 0.6) && Math.hypot(q.x - t.x, q.z - t.z) < SAR_R && Math.abs(q.y - t.y) < 1.7); if (!q || M.faz !== 'ara') return true; q.sersem = 3.5; M.olaylar.push(['tuzakGit', t.id, q.no]); M.F.patlat(t.x, t.y, t.z, 1.6, 3); return false; });
    M.kediler = M.kediler.filter(k => { k.t -= dt; if (k.t <= 0 || M.faz !== 'ara') { M.olaylar.push(['kediGit', k.id, +k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2)]); return false; } kediAdim(k, dt); return true; });
  }
  // Kiler kedisi: yakında cadı varsa kokusunu alır, çevresinde dolanıp miyavlar; yoksa gezinir
  function kediAdim(k, dt) {
    k.bek -= dt; let en = null, eu = KEDI_R; saklananlar().forEach(q => { const u = Math.hypot(q.x - k.x, q.z - k.z); if (u < eu && Math.abs(q.y - k.y) < 2.4) { eu = u; en = q; } });
    if (k.bek <= 0) { const a = rnd() * 6.283; if (en) { const u = 0.9 + rnd() * 1.3; k.hx = en.x + Math.sin(a) * u; k.hz = en.z + Math.cos(a) * u; k.bek = 2.2 + rnd() * 1.6; } else { const u = 2 + rnd() * 3.5; k.hx = k.x + Math.sin(a) * u; k.hz = k.z + Math.cos(a) * u; k.bek = 1.6 + rnd() * 1.6; } }
    const dx = k.hx - k.x, dz = k.hz - k.z, u = Math.hypot(dx, dz), hz = en ? 2.6 : 1.7;
    if (u > 0.2) { const h = H_.hareket(katilar(), k.x + dx / u * hz * dt, k.z + dz / u * hz * dt, k.y, 0.17, 0.35); if (Math.hypot(h.x - k.x, h.z - k.z) < hz * dt * 0.3) k.bek = Math.min(k.bek, 0.15); k.x = h.x; k.z = h.z; k.y += (Math.min(h.zemin, k.y + 0.3) - k.y) * Math.min(1, dt * 12); let f = Math.atan2(dx, dz) - k.yon; k.yon += Math.atan2(Math.sin(f), Math.cos(f)) * Math.min(1, dt * 9); k.mod = en ? 2 : 1; }
    else { k.mod = en ? 3 : 0; if (en) { let f = Math.atan2(en.x - k.x, en.z - k.z) - k.yon; k.yon += Math.atan2(Math.sin(f), Math.cos(f)) * Math.min(1, dt * 6); } }
    k.miyav -= dt; if (k.miyav <= 0) { k.miyav = en ? 1.1 + eu * 0.32 + rnd() * 0.6 : 3.4 + rnd() * 2; M.olaylar.push(['miyav', k.id, en ? 1 : 0]); }
  }
  function yakala(q, avci) {
    avci.puan += PUAN.yakala;
    q.yakalayan = avci.no;
    M.kopyalar.filter(k => k.sahip === q.no).forEach(k => M.olaylar.push(['kopyaGit', k.id, 0]));
    M.kopyalar = M.kopyalar.filter(k => k.sahip !== q.no);
    if (M.ayar.mod === 'donusum') {
      const yer = kapiYeri(Math.floor(rnd() * 5));
      Object.assign(q, { takim: 'avci', enerji: ENERJI_MAX, tur: -1, kilit: false, x: yer.x, z: yer.z, y: 0, cd: 1 });
      M.olaylar.push(['yakala', q.no, avci.no, 1, q.x, q.z]);
    } else {
      q.takim = 'izle';
      M.olaylar.push(['yakala', q.no, avci.no, 0]);
    }
  }
  // Cadı seçtiği şeklin kılığına girip işaret ettiği yere yerleşir
  function yerles(p, m) {
    if (p.takim !== 'saklanan' || p.donCd > 0) return;
    const t = sayi(m.t) | 0;
    if (!H_.TURLER[t]) return;
    const x = sayi(m.x), z = sayi(m.z), y = Math.max(S_.y0, Math.min(S_.y1, sayi(m.h)));
    if (!sinirda(x, z)) return;
    if (Math.hypot(x - p.x, z - p.z, y - p.y) > YERLES_MESAFE + 1.5) return;
    Object.assign(p, { tur: t, x, y, z, yon: sayi(m.y), donCd: DON_BEKLE });
    M.olaylar.push(['don', p.no, t]);
  }
  function cadi(p) {
    if (p.takim !== 'saklanan' || p.tur < 0 || p.donCd > 0) return;
    p.tur = -1; p.kilit = false; p.donCd = DON_BEKLE;
    M.olaylar.push(['don', p.no, -1]);
  }
  // Belirli aralıklarla bütün cadılar rastgele bir şekle dönüşür (büyük, küçük, alakasız…)
  function zorDonusum() {
    const liste = saklananlar().map(p => {
      let t; do { t = Math.floor(rnd() * H_.TURLER.length); } while (t === p.tur && H_.TURLER.length > 1);
      p.tur = t; p.kilit = false; p.donCd = DON_BEKLE;
      return [p.no, t];
    });
    M.olaylar.push(['zorDon', liste]);
  }
  // Gözcü iksiri: düştüğü yerin çevresinde cadı ya da sahte kopya varsa parlar (hangisi olduğu belli olmaz)
  function iksir(p, m) {
    if (!M.ayar.iksir || p.takim !== 'avci' || M.faz !== 'ara' || p.iksirCd > 0) return;
    const x = sayi(m.x), y = Math.max(S_.y0, Math.min(S_.y1, sayi(m.h))), z = sayi(m.z);
    if (!sinirda(x, z)) return;
    if (Math.hypot(x - p.x, z - p.z) > IKSIR_MENZIL) return;
    p.iksirCd = IKSIR_BEKLE - 0.3;
    M.iksirler.push({ no: p.no, x, y, z, s: IKSIR_GECIKME });
    M.olaylar.push(['iksirAt', p.no, +x.toFixed(2), +y.toFixed(2), +z.toFixed(2)]);
  }
  function iksirAdim(dt) {
    M.iksirler = M.iksirler.filter(k => {
      k.s -= dt; if (k.s > 0) return true;
      const yakin = (x, y, z) => Math.hypot(x - k.x, (y - k.y) * 0.8, z - k.z) < IKSIR_R;
      const var_ = saklananlar().some(q => yakin(q.x, q.y, q.z)) || M.kopyalar.some(c => yakin(c.x, c.y, c.z));
      M.olaylar.push(['iksir', k.no, +k.x.toFixed(2), +k.y.toFixed(2), +k.z.toFixed(2), var_ ? 1 : 0]);
      return false;
    });
  }
  function kopya(p, m) {
    if (!M.ayar.kopya || p.takim !== 'saklanan' || p.kopyaCd > 0 || M.faz === 'turSonu') return;
    const t = sayi(m.t) | 0, x = sayi(m.x), z = sayi(m.z), y = Math.max(S_.y0, Math.min(S_.y1, sayi(m.h)));
    if (!H_.TURLER[t]) return;
    if (Math.hypot(x - p.x, z - p.z, y - p.y) > YERLES_MESAFE + 1) return;
    if (!sinirda(x, z)) return;
    p.kopyaCd = KOPYA_BEKLE;
    const benim = M.kopyalar.filter(k => k.sahip === p.no);
    if (benim.length >= KOPYA_EN_COK) { const eski = benim[0]; M.kopyalar = M.kopyalar.filter(k => k !== eski); M.olaylar.push(['kopyaGit', eski.id, 0]); }
    const k = { id: ++M.kopyaNo, t, x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), yon: +sayi(m.y).toFixed(2), sahip: p.no };
    M.kopyalar.push(k);
    M.olaylar.push(['kopya', k.id, k.t, k.x, k.y, k.z, k.yon, p.no]);
  }
  function alay(p) {
    if (!M.ayar.ses || p.takim !== 'saklanan' || M.faz !== 'ara' || p.alayCd > 0) return;
    p.alayCd = ALAY_BEKLE;
    const puanli = p.alaySay < ALAY_EN_COK;
    if (puanli) { p.alaySay++; p.puan += PUAN.alay; }
    M.olaylar.push(['alay', p.no, Math.floor(rnd() * 4), puanli ? 1 : 0]);
  }

  // Oyuncu ayrıldı (botlar yok): oyundan düşer
  function cikis(id) {
    if (!M) return;
    const p = M.oyuncular.find(o => o.id === id && !o.cikti);
    if (!p) return;
    p.cikti = true; p.takim = 'cikti';
    M.kopyalar.filter(k => k.sahip === p.no).forEach(k => M.olaylar.push(['kopyaGit', k.id, 0]));
    M.kopyalar = M.kopyalar.filter(k => k.sahip !== p.no);
    M.olaylar.push(['cikti', p.no]);
    if (M.faz !== 'bitti' && aktifler().length < 2) { if (M.faz === 'turSonu') M.s = Math.min(M.s, 2); else turBitti(saklananlar().length ? 'saklanan' : 'avci'); }
  }

  return {
    baslat, durdur, adim, girdi, cikis, ayarDuzelt,
    ALETLER, SEC0, SAATLER, pozOku, UN_R, CAKIL_R, MANTAR_R, AG_R, SAR_R, KEDI_SURE,
    ADIM, MENZIL, DOMATES_HIZ, ATIS_ARA, ENERJI_MAX, ATIS_ENERJI, ENERJI_DOLUM, YERLES_MESAFE, IKSIR_BEKLE, IKSIR_R, IKSIR_MENZIL, KOPYA_BEKLE, ALAY_BEKLE, PUAN, TUR_SONU,
    get M() { return M; },
  };
})();

if (typeof module !== 'undefined') module.exports = Motor;
