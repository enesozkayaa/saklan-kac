// =============================================================
// SaklanKaç - oyuncunun tarafı: ekranlar, bekleme odası, uçma / yürüme, kamera,
// nişan alma, eşya seçme ve yerleşme, aletler ve büyüler, HUD, telefon düğmeleri.
// Oyunun kuralları evde (motor.js). Kendi yerini oyuncu hesaplar ve eve yollar.
// =============================================================

const Oyun = (() => {
  const SURUM = 10;   // sw.js ONBELLEK numarasıyla aynı tut; oyuncular farklı sürümdeyse uyarı çıkar
  const $ = id => document.getElementById(id);
  const H_ = Harita, T_ = Harita.TURLER;
  const kanvas = $('sahne');
  const dokun = matchMedia('(pointer: coarse)').matches;
  if (dokun) document.body.classList.add('dokun');
  $('surumYazi').textContent = 'Sürüm ' + SURUM;

  const kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const sure = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  // Üç boyutlu dünya arka planda kurulur; o sırada ad yazılabilir, oda açılabilir. Oyun mesajları hazır olana dek bekler.
  let hazirMi = false; const bekleyen = [];
  const yukleYaz = (o, ad) => { $('yukleDolu').style.width = Math.round(o * 100) + '%'; $('yukleYazi').textContent = `${ad}… %${Math.round(o * 100)}`; $('bekleYazi').textContent = `%${Math.round(o * 100)}`; };
  Sahne.hazirla(kanvas, yukleYaz, 'aksam').then(() => {
    hazirMi = true; document.body.classList.add('hazir'); $('bekleOrtu').classList.add('gizli'); if (mod) eve({ tip: 'hazir' }); lobiCiz(); kadroCiz(); bekleyen.splice(0).forEach(mesaj);
  }).catch(e => { console.error(e); $('yukleYazi').textContent = 'Görüntü açılamadı. Sayfayı yenileyip yeniden dene.'; });

  let mod = null, benimId = null;
  const ayarVarsayilan = () => ({ avci: 1, mod: 'elenme', can: 2, tur: 4, saklan: 45, ara: 240, kopya: true, ses: true, sesAralik: 45, iksir: true, donusum: 2, alet: true });
  let lobi = { ayar: ayarVarsayilan() };
  try { const k = JSON.parse(localStorage.getItem('sk.ayar2') || 'null'); if (k) lobi.ayar = { ...lobi.ayar, ...k }; } catch (e) { }
  let oyun = null, ben = null;
  // Aletler ve büyüler: herkes kendininkini seçer (ikişer tane)
  const AL = {
    kedi: ['🐈', 'Kiler Kedisi', 'Cadının kokusunu alır, yanına gidip miyavlar'], un: ['💨', 'Un Bombası', 'Cadıyı una bular: hapşırır, kıpırdadıkça iz bırakır'], cakil: ['💥', 'Halı Çakılışı', 'Halıyla yere çakılır, yakındaki her şeyi devirir'], sarimsak: ['🧄', 'Sarımsak Tuzağı', 'Yaklaşan cadıyı sersemletir'],
    mantar: ['🍄', 'Uyku Mantarı', 'Yakındaki aşçıları uyutur'], degis: ['🔄', 'Yer Değiştir', 'Sahte kopyanla ya da uzaktaki bir eşyayla yer değiştirirsin'], ag: ['🕸️', 'Örümcek Ağı', 'Aşçıyı ağa dolar, yavaşlatır'], ses: ['🎭', 'Vantrilok', 'Islığın baktığın yerden gelir'],
  };
  let secim = { avci: Motor.SEC0.avci.slice(), saklanan: Motor.SEC0.saklanan.slice() };
  try { const k = JSON.parse(localStorage.getItem('sk.alet') || 'null'); for (const t of ['avci', 'saklanan']) if (Array.isArray(k?.[t]) && k[t].length === 2 && k[t][0] !== k[t][1] && k[t].every(a => Motor.ALETLER[a]?.takim === t)) secim[t] = k[t].slice(0, 2); } catch (e) { }
  function aletCiz() {
    for (const [t, el] of [['avci', 'secAvci'], ['saklanan', 'secCadi']]) $(el).innerHTML = Object.keys(AL).filter(a => Motor.ALETLER[a].takim === t).map(a => { const i = secim[t].indexOf(a); return `<button type="button" data-a="${a}" class="${i >= 0 ? 'var' : ''}"><b>${AL[a][0]}</b><span>${AL[a][1]}<small>${AL[a][2]}</small></span>${i >= 0 ? `<i>${i + 1}</i>` : ''}</button>`; }).join('');
  }
  $('aletSec').addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a, t = Motor.ALETLER[a].takim, S = secim[t]; if (S.includes(a)) S.reverse(); else { S.shift(); S.push(a); }
    try { localStorage.setItem('sk.alet', JSON.stringify(secim)); } catch (er) { } Ses.tik(); aletCiz(); if (oyun) eve({ tip: 'sec', a: secim.avci, c: secim.saklanan });
  });
  aletCiz();

  // ---------- Giriş ----------
  try { $('adim').value = localStorage.getItem('sk.ad') || ''; } catch (e) { }
  function adAl() {
    const ad = $('adim').value.trim().slice(0, 14);
    if (!ad) { $('girisDurum').textContent = 'Önce adını yaz.'; $('adim').focus(); return null; }
    try { localStorage.setItem('sk.ad', ad); } catch (e) { }
    Ses.baslat();
    return ad;
  }
  $('odaKurBtn').onclick = () => { const ad = adAl(); if (!ad) return; mod = 'ev'; $('girisDurum').textContent = 'Oda açılıyor…'; Ag.odaAc(ad); };
  $('katilBtn').onclick = () => {
    const ad = adAl(); if (!ad) return;
    const kod = $('odaKoduGir').value.trim().toUpperCase();
    if (kod.length < 5) { $('girisDurum').textContent = 'Oda kodunu yaz (5 harf).'; return; }
    mod = 'misafir'; $('girisDurum').textContent = 'Bağlanılıyor…'; Ag.katil(kod, ad);
  };
  $('odaKoduGir').addEventListener('keydown', e => { if (e.key === 'Enter') $('katilBtn').click(); });
  function ekranGoster(ad) { Ses.menu(ad !== 'hud' && ad !== 'turSonu');
    ['giris', 'lobi', 'turSonu', 'sonuc'].forEach(e => $(e).classList.toggle('gizli', e !== ad));
    $('hud').classList.toggle('gizli', ad !== 'hud' && ad !== 'turSonu'); document.body.dataset.ekran = ad;
    Sahne.kipAyarla({ giris: 'menu', lobi: 'lobi', hud: 'oyun', turSonu: 'oyun', sonuc: 'sonuc' }[ad]); if (ad === 'lobi') kadroCiz();
  }
  // Bekleme odasında herkesin cadısı şöminenin önünde toplanır
  function kadroCiz() { if (hazirMi && Sahne.kip === 'lobi') Sahne.kadro(Ag.oyuncular.map((p, i) => ({ no: i, ad: p.ad, renk: i % 10, hal: 'cadi', ek: p.ses ? '🎤' : '' }))); }

  // ---------- Ağ olayları ----------
  Ag.kabulKurali(n => {
    if (oyun && !oyun.bitti) return 'Oyun başladı; bitince tekrar dene.';
    if (n >= 10) return 'Oda dolu (en fazla 10 kişi).';
    return true;
  });
  Ag.on('oda', ({ kod }) => { benimId = Ag.benimId; $('lobiKod').textContent = kod; ekranGoster('lobi'); if (hazirMi) eve({ tip: 'hazir' }); lobiYay(); lobiCiz(); mikCiz(); });
  Ag.on('hata', m => { $('girisDurum').textContent = m; $('lobiDurum').textContent = m; });
  Ag.on('oyuncular', () => { if (mod === 'ev') lobiYay(); lobiCiz(); kadroCiz(); Ag.sesGuncelle(); });
  Ag.on('mesaj', m => mesaj(m));
  const hazirlar = new Map();      // ev sahibi: kimin görüntüsü hazır (0), hazır değilse ne zaman geldiği
  Ag.on('evMesaj', (m, id) => { if (m.tip === 'hazir') { hazirlar.set(id, 0); lobiYay(); lobiCiz(); return; } if (oyun && !oyun.bitti) Motor.girdi(id, m); });
  Ag.on('koptu', o => { if (mod === 'ev' && oyun && !oyun.bitti) Motor.cikis(o.id); });
  Ag.on('evKoptu', () => menuyeDon('Oda sahibiyle bağlantı koptu.'));
  const eve = m => Ag.eveGonder(m);
  // Oyun sırasında herkes sadece kendi takımını duyar (izleyenler cadılarla)
  const grup = no => { const v = oyun?.k.get(no); return v && v.takim === 'avci' ? 'a' : 's'; };
  Ag.duyulacaklariBelirle(() => {
    const hepsi = new Set(Ag.oyuncular.map(o => o.id));
    if (!oyun || oyun.bitti || oyun.faz === 'turSonu' || benimNo() < 0) return hepsi;
    const benG = grup(benimNo());
    return new Set(oyun.oyuncular.filter(p => grup(p.no) === benG).map(p => p.id));
  });

  // ---------- Bekleme odası ----------
  const yonetici = () => mod === 'ev';
  const AYAR_SEC = [['ayMod', 'mod', String], ['ayAvci', 'avci', Number], ['ayCan', 'can', Number], ['ayTur', 'tur', Number], ['aySaklan', 'saklan', Number], ['ayAra', 'ara', Number], ['aySesAralik', 'sesAralik', Number], ['ayDonusum', 'donusum', Number]];
  const AYAR_KUTU = [['ayIksir', 'iksir'], ['ayKopya', 'kopya'], ['aySes', 'ses'], ['ayAlet', 'alet']];
  function lobiYay() { if (mod === 'ev') Ag.yayinla({ tip: 'lobi', ayar: lobi.ayar, surum: SURUM, hz: Ag.oyuncular.filter(p => hazirlar.get(p.id) === 0).map(p => p.id) }); }
  // Görüntüsü hâlâ yüklenenler (en çok 45 sn beklenir)
  function yuklenenler() { const t = Date.now(); return Ag.oyuncular.filter(p => { const h = hazirlar.get(p.id); if (h === undefined) { hazirlar.set(p.id, t); return true; } return h !== 0 && t - h < 45000; }); }
  setInterval(() => { if (mod === 'ev' && !oyun && !$('lobi').classList.contains('gizli') && $('baslaBtn').disabled) lobiCiz(); }, 1000);
  function lobiCiz() {
    const L = Ag.oyuncular;
    $('lobiListe').innerHTML = L.map((p, i) => `<li style="--r:${hex(Sahne.RENKLER[i % 10])}"><span>${p.id === benimId ? '⭐ ' : ''}${kacis(p.ad)}${p.ses ? ' 🎤' : ''}</span><small>${(lobi.hz && !lobi.hz.includes(p.id)) ? '⏳ yükleniyor' : Sahne.RENK_AD[i % 10]}</small></li>`).join('');
    AYAR_SEC.forEach(([el, k]) => { $(el).value = String(lobi.ayar[k]); $(el).disabled = !yonetici(); });
    AYAR_KUTU.forEach(([el, k]) => { $(el).checked = !!lobi.ayar[k]; $(el).disabled = !yonetici(); });
    $('aySesAralik').disabled = !yonetici() || !lobi.ayar.ses;
    const a = lobi.ayar, n = L.length, avci = Math.max(1, Math.min(a.avci, n - 1));
    $('ayarOzet').textContent = `${n} oyuncu · ${avci} aşçı, ${Math.max(0, n - avci)} cadı · ${a.tur} tur · ${a.mod === 'elenme' ? 'Elenme' : 'Avcıya dönüşme'}${a.donusum > 0 ? ` · ${a.donusum} dk'da bir rastgele dönüşüm` : ''}`;
    $('baslaBtn').classList.toggle('gizli', !yonetici()); $('aletSec').classList.toggle('gizli', !lobi.ayar.alet);
    const yk = yonetici() ? yuklenenler() : []; $('baslaBtn').disabled = yk.length > 0; $('baslaBtn').textContent = yk.length ? `⏳ ${yk.length} kişinin görüntüsü yükleniyor…` : '🧹 Oyunu başlat';
    if (yonetici()) $('lobiDurum').textContent = n < 2 ? 'En az 2 kişi gerekli. Oda kodunu arkadaşlarına gönder.' : 'Hazır olunca oyunu başlat.';
    else if (!/Sürümün/.test($('lobiDurum').textContent)) $('lobiDurum').textContent = 'Oda sahibi oyunu başlatacak…';
  }
  function ayarDegisti() { if (!yonetici()) return; try { localStorage.setItem('sk.ayar2', JSON.stringify(lobi.ayar)); } catch (e) { } lobiYay(); lobiCiz(); }
  AYAR_SEC.forEach(([el, k, f]) => $(el).addEventListener('change', () => { lobi.ayar[k] = f($(el).value); ayarDegisti(); }));
  AYAR_KUTU.forEach(([el, k]) => $(el).addEventListener('change', () => { lobi.ayar[k] = $(el).checked; ayarDegisti(); }));
  $('kodKopyalaBtn').onclick = () => { navigator.clipboard?.writeText(Ag.kod).then(() => { $('lobiDurum').textContent = 'Kod kopyalandı.'; }).catch(() => {}); };
  $('lobiCikBtn').onclick = () => menuyeDon('');
  $('lobiMikBtn').onclick = mikDegistir;
  $('baslaBtn').onclick = baslat;
  function baslat() {
    if (!yonetici()) return;
    const L = Ag.oyuncular;
    if (L.length < 2) { if (oyun) { oyunTemizle(); ekranGoster('lobi'); lobiCiz(); } $('lobiDurum').textContent = 'En az 2 kişi gerekli.'; return; }
    Motor.baslat(L.map((p, i) => ({ id: p.id, ad: p.ad, renk: i })), lobi.ayar, { herkese: m => Ag.yayinla(m) });
  }
  function menuyeDon(neden) {
    Motor.durdur();
    Ag.kapat();
    oyunTemizle();
    mod = null;
    ekranGoster('giris');
    $('girisDurum').textContent = neden || '';
    mikCiz();
  }
  $('lobiyeBtn').onclick = () => {
    if (mod === 'ev') { Motor.durdur(); Ag.yayinla({ tip: 'lobiyeDon' }); }
    else { oyunTemizle(); ekranGoster('lobi'); lobiCiz(); }
  };
  $('tekrarBtn').onclick = () => { if (yonetici()) baslat(); };
  $('cikBtn').onclick = () => { if (confirm('Oyundan çıkılsın mı?')) menuyeDon(''); };
  $('sesBtn').onclick = () => { const a = Ses.degistir(); $('sesBtn').textContent = a ? '🔊' : '🔇'; };
  $('sesBtn').textContent = Ses.acik ? '🔊' : '🔇';
  $('mikBtn').onclick = mikDegistir;
  async function mikDegistir() {
    if (Ag.sesAcik) Ag.sesKapat(); else if (!(await Ag.sesAc())) { akis('🎤 Mikrofona izin verilmedi.', 'kotu'); $('lobiDurum').textContent = 'Mikrofona izin verilmedi.'; }
    mikCiz();
  }
  function mikCiz() {
    const a = Ag.sesAcik;
    $('lobiMikBtn').textContent = a ? '🎤 Mikrofon açık' : '🎤 Mikrofon kapalı';
    $('mikBtn').classList.toggle('acik', a); $('mikBtn').classList.toggle('kapali', !a);
  }

  // ---------- Oyun kurulumu ----------
  function oyunKur(m) {
    oyunTemizle(); Sahne.kipAyarla('oyun');
    oyun = { oyuncular: m.oyuncular, ayar: m.ayar, k: new Map(), puan: m.oyuncular.map(() => 0), bitti: false, faz: 'bos', s: 0, H: null, kopyalar: new Map(), yaw: 0, pitch: -0.15, son: null, calan: {} };
    m.oyuncular.forEach(p => { oyun.k.set(p.no, { K: Sahne.kisiYap(p.no, p.renk), et: Sahne.etiketYap(p.ad, hex(Sahne.RENKLER[p.renk % 10])), x: 0, y: 0, z: 0, yon: 0, hx: 0, hy: 0, hz: 0, hyon: 0, tur: -1, takim: 'saklanan', can: 1, bayrak: 0, hiz: 0, dikey: 0, donus: 0, c: {} }); });
    $('akis').innerHTML = ''; eve({ tip: 'sec', a: secim.avci, c: secim.saklanan });
    mikCiz();
  }
  function oyunTemizle() {
    if (oyun) { oyun.k.forEach(v => { Sahne.kisiSil(v.K); Sahne.etiketSil(v.et); }); oyun.kopyalar.forEach(k => Sahne.nesneSil(k.n)); clearInterval(oyun.turSayac); clearTimeout(oyun.gokSayac); }
    if (hazirMi) { Sahne.esyalarTemizle(); Sahne.hayaletGoster(null); Sahne.isaretKoy(null); }
    if (typeof Kedi !== 'undefined') Kedi.temizle();
    ortuler(0, 0);
    oyun = null; ben = null;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  const benimNo = () => (oyun ? (oyun.oyuncular.find(p => p.id === benimId)?.no ?? -1) : -1);
  const oyuncu = no => oyun.oyuncular[no];
  const renkCss = no => hex(Sahne.RENKLER[oyuncu(no).renk % 10]);
  const takimOf = b => (b & 2 ? 'izle' : b & 1 ? 'avci' : 'saklanan');
  const benimV = () => oyun?.k.get(benimNo());

  // ---------- Mesajlar ----------
  function mesaj(m) {
    if (!hazirMi && /^(basla|tur|d|turSonu|bitti|lobiyeDon)$/.test(m.tip)) { bekleyen.push(m); if (m.tip === 'basla') $('bekleOrtu').classList.remove('gizli'); return; }
    switch (m.tip) {
      case 'lobi':
        lobi = { ayar: { ...ayarVarsayilan(), ...m.ayar }, hz: m.hz };
        if (!Ag.evMi && m.surum !== SURUM) $('lobiDurum').innerHTML = `⚠️ <b>Sürümün farklı!</b> Oda sahibi: ${m.surum ?? 'eski'}, sen: ${SURUM}. Daha eski olan sayfayı yenilesin (gerekirse kapatıp aç).`;
        if (!oyun || oyun.bitti) lobiCiz();
        break;
      case 'lobiyeDon': oyunTemizle(); ekranGoster('lobi'); lobiCiz(); Ag.sesGuncelle(); break;
      case 'basla': oyunKur(m); break;
      case 'tur': if (oyun) turGeldi(m); break;
      case 'd': if (oyun) snapGeldi(m); break;
      case 'turSonu': if (oyun) turSonu(m); break;
      case 'bitti': if (oyun) oyunBitti(m); break;
    }
  }

  const HAVA = { sabah: '🌅 Güneşli bir sabah', ogle: '☀️ Öğle vakti', ikindi: '🌤️ İkindi güneşi', aksam: '🌇 Gün batımı', gece: '🌙 Ay ışığında gece', yagmur: '⛈️ Fırtınalı, yağmurlu akşam' };
  function turGeldi(m) {
    oyun.H = H_.uret(m.tohum); oyun.son = null; oyun.calan = {}; oyun.sonSayi = 0;
    if (typeof Kedi !== 'undefined') Kedi.temizle();
    Sahne.esyalarKur(oyun.H); Sahne.susDuzelt(); Sahne.saatOran(0);
    Sahne.kapiAc(false); if (m.saat) Sahne.saatIste(m.saat); clearTimeout(oyun.gokSayac); if (m.sonra) oyun.gokSayac = setTimeout(() => Sahne.saatHazirla(m.sonra), 9000);
    oyun.kopyalar.clear();
    oyun.tur = m.tur; oyun.turSayisi = m.turSayisi; oyun.faz = 'saklan'; oyun.s = m.s;
    oyun.turBasiPuan = oyun.puan.slice();
    clearInterval(oyun.turSayac);
    m.p.forEach(d => durumUygula(d, true)); oyun.k.forEach(v => { v.acik = v.sevinc = false; });
    const v = benimV();
    girdiSifirla();
    ben = v ? { x: v.x, y: v.y, z: v.z, yon: v.yon, kilit: false, cd: 0, donCd: 0, sira: null, dusus: false, iksirCd: 0, kopyaCd: 0, alayCd: 0, aletCd: [0, 0], dal: 0, vurulT: 0, uykuK: 0, agK: 0, secili: -1, sonYolla: 0, turKilit: 0, yerde: true, kam: null, harcanan: 0 } : null;
    oyun.yaw = v ? v.yon : 0; oyun.pitch = -0.15; kam.t = 0;
    ekranGoster('hud'); mikCiz();
    $('akis').innerHTML = '';
    if (v?.takim === 'avci') buyukYazi('', '', 1);      // kulübe kutusu zaten ne yapılacağını söylüyor
    else buyukYazi('Cadısın', dokun ? 'Uç, bir eşyaya bak, ✨ ile o eşya ol. Sonra kıpırdama!' : 'Uç, bir eşyaya bak, E ile o eşya ol. Sonra kıpırdama!', 3600);
    if (HAVA[m.saat]) akis(HAVA[m.saat]);
    Ses.gong();
    ipucuCiz(); puanTabloCiz(); Ag.sesGuncelle();
  }
  // [no, x, y, z, yon, tur, can, bayrak]
  function durumUygula(d, hemen) {
    const [no, x, y, z, yon, tur, can, b] = d, v = oyun.k.get(no); if (!v) return;
    const benim = no === benimNo();
    const eskiTakim = v.takim;
    v.hx = x; v.hy = y; v.hz = z; v.hyon = yon; v.can = can; v.bayrak = b;
    v.takim = takimOf(b); v.sersem = !!(b & 8); v.unlu = !!(b & 32); v.uyku = !!(b & 64); v.agda = !!(b & 128);
    if (!(benim && ben && ben.turKilit > 0)) v.tur = tur;
    if (hemen) { v.x = x; v.y = y; v.z = z; v.yon = yon; }
    if (eskiTakim !== v.takim && !hemen) Ag.sesGuncelle();
  }
  function snapGeldi(m) {
    if (!oyun.H) return;
    const eskiFaz = oyun.faz;
    oyun.faz = m.f; oyun.s = m.s; oyun.dn = m.dn; oyun.sn = m.sn;
    m.p.forEach(d => durumUygula(d, false));
    if (m.pu && m.pu.join() !== oyun.puan.join()) { oyun.puan = m.pu.slice(); puanTabloCiz(); }
    if (eskiFaz === 'saklan' && m.f === 'saklan') { const n = Math.ceil(m.s); if (n <= 5 && n > 0 && n !== oyun.sonSayi) { oyun.sonSayi = n; Ses.tik(); } }
    if (m.e) for (const a of m.e) { const e = oyun.H.esyalar[a[0]]; if (e && !e.gitti) { Motor.pozOku(e, a); Sahne.esyaPoz(e); } }
    if (typeof Kedi !== 'undefined') (m.k || []).forEach(k => Kedi.yer(k));
    if (m.o) m.o.forEach(olay);
    if (oyun.faz === 'ara') {
      Sahne.saatOran(1 - oyun.s / oyun.ayar.ara);
      for (const n of [60, 30]) if (oyun.s <= n && oyun.s > n - 2 && oyun.ayar.ara > n + 20 && !oyun.calan[n]) { oyun.calan[n] = 1; Ses.canKulesi?.({ x: 0, y: 15, z: 18 }); akis(`🕰️ Konağın saati çaldı: ${n} saniye kaldı!`); }
      const k = Math.ceil(oyun.s); if (k <= 10 && k > 0 && k !== oyun.sonSayi) { oyun.sonSayi = k; Ses.tik(); }
    }
  }
  const boyu = v => (v.takim === 'avci' ? 1.9 : v.tur < 0 ? 1.4 : T_[v.tur].h), yer3 = (v, k = 0.5) => ({ x: v.x, y: v.y + boyu(v) * k, z: v.z });
  function olay(o) {
    const bn = benimNo(), ben_ = no => no === bn;
    switch (o[0]) {
      case 'ara': {
        Sahne.kapiAc(true); if (ben) ben.dikiz = false; Ses.kapi();
        const v = benimV();
        buyukYazi('AV BAŞLADI! 🔎', v?.takim === 'avci' ? 'Cadıları bul ve vur!' : 'Eşyayken yürür, zıplar, duvara değince tırmanırsın. Uçmak için ' + (dokun ? '🧹' : 'F') + ': cadı ol!', 2400);
        Ses.gong(); break;
      }
      case 'at': {
        const [, no, id, tur, x, y, z, vx, vy, vz] = o, v = oyun.k.get(no); if (!v) break;
        if (!ben_(no)) v.c[v.takim === 'avci' ? 'at' : 'buyu'] = true;
        Sahne.mermiAt(id, tur, x, y, z, vx, vy, vz, Sahne.elYeri(v.K)); Ses.firlat({ x, y, z }, tur);
        break;
      }
      // domates bir yere çarptı. tip: 0 dünya · 1 oyuncu · 2 sahte kopya · 3 eşya · 4 süs · 5 aşçı
      case 'carp': { const [, id, x, y, z, nx, ny, nz, tip] = o; Sahne.domatesVur(id, x, y, z, nx, ny, nz, tip === 0); Ses.patla({ x, y, z }, tip); break; }
      case 'kir': {
        const [, id, x, y, z, vx, vy, vz, a, b, c, w] = o, e = oyun.H.esyalar[id]; if (!e || e.gitti) break;
        e.gitti = true; Sahne.esyaGit(e); Sahne.kir(e.t, x, y, z, [a / 250, b / 250, c / 250, w / 250], vx, vy, vz); Ses.kirilma?.(Fizik.oz(e.t).mal, { x, y, z }); break;
      }
      case 'tak': { const e = oyun.H.esyalar[o[1]]; if (e) Ses.tak?.(Fizik.oz(e.t).mal, o[2], o[3], { x: e.x, y: e.y, z: e.z }); break; }

      case 'sus': {
        const [, id, dx, dz] = o, s_ = H_.SUS_HEDEF[id]; if (!s_) break;
        Sahne.susVur(id, dx, dz); Ses.susVur(s_.tip, { x: s_.x, y: s_.y, z: s_.z });
        break;
      }
      case 'zorDon': {
        (o[1] || []).forEach(([no, t]) => {
          const v = oyun.k.get(no); if (!v) return;
          Efekt.cadiDuman(v.x, v.y, v.z, 0xc88aff, Math.max(0.5, T_[t].h)); v.tur = t;
          if (no === bn && ben) { Object.assign(ben, { turKilit: 0.6, donCd: DON_ARA, sira: null, dusus: false, kilit: !!T_[t].duvar }); buyukYazi('Rastgele dönüşüm!', `Artık ${T_[t].emo} ${T_[t].ad} oldun!`, 2200); }
        });
        Ses.zorDon();
        if (benimV()?.takim === 'avci') akis('🎲 Cadılar rastgele şekillere büründü!');
        break;
      }
      case 'hit': {
        const [, q, can, avci] = o, v = oyun.k.get(q); if (!v) break; const p = yer3(v);
        v.c.vurul = true; Efekt.pirilti(p.x, p.y, p.z, 0xff5a7a, 26, 0.4, 0.9, 1.8); Efekt.cadiDuman(p.x, p.y - 0.3, p.z, 0xa03a5a, 0.6, 0.5); Ses.isabet(p);
        if (ben_(q)) { Sahne.sars(0.55); ben.vurulT = 1; if (can > 0) buyukYazi('Vuruldun!', `${can} canın kaldı. Kaç!`, 1500); }
        if (ben_(avci)) { Sahne.yaziGoster(v.x, v.y + boyu(v) + 0.3, v.z, 'İsabet!', '#ffd76a', 1.1, 1.3); Sahne.sars(0.18); $('nisan').classList.remove('vurdu'); void $('nisan').offsetWidth; $('nisan').classList.add('vurdu'); }
        break;
      }
      case 'yakala': {
        const [, q, avci, donustu, x, z] = o, v = oyun.k.get(q);
        if (v) { Efekt.cadiDuman(v.x, v.y, v.z, Sahne.RENKLER[oyuncu(q).renk % 10], 1.5, 2); Efekt.pirilti(v.x, v.y + 0.7, v.z, 0xe0a8ff, 70, 0.7, 1.6, 2.4); Sahne.cadiDus(v.x, v.y, v.z, v.yon, Sahne.RENKLER[oyuncu(q).renk % 10]); Ses.yakala(yer3(v)); }
        akis(`🎯 <b style="color:${renkCss(avci)}">${kacis(oyuncu(avci).ad)}</b> → <b style="color:${renkCss(q)}">${kacis(oyuncu(q).ad)}</b> yakalandı!${donustu ? ' Artık aşçı.' : ''}`, ben_(avci) ? 'iyi' : ben_(q) ? 'kotu' : '');
        if (ben_(avci)) buyukYazi('YAKALADIN! +2', `${oyuncu(q).ad} yakalandı`, 1500);
        if (ben_(q)) {
          if (donustu) { Object.assign(ben, { x, y: 0, z, kilit: false }); if (v) { v.x = x; v.z = z; v.y = 0; } buyukYazi('YAKALANDIN!', 'Artık sen de aşçısın! Diğer cadıları bul.', 2500); }
          else { buyukYazi('YAKALANDIN!', 'Artık her yerde serbestçe uçarak izleyebilirsin', 2500); }
          Ses.kaybetti();
        }
        if (v) v.takim = donustu ? 'avci' : 'izle';
        puanTabloCiz(); Ag.sesGuncelle();
        break;
      }
      case 'kopya': {
        const [, id, t, x, y, z, yon, sahip] = o; const n = Sahne.nesneEkle(t); Sahne.nesneKoy(n, x, y, z, yon); Sahne.zincirle(n, x, y, z); oyun.kopyalar.set(id, { n, t, x, y, z, yon });
        if (ben_(sahip)) { Ses.kopya({ x, y, z }); akis('👥 Sahte kopya koydun', 'iyi'); Efekt.pirilti(x, y + T_[t].h * 0.5, z, 0xc88aff, 16, 0.4, 0.8, 0.8); }
        break;
      }
      case 'kopyaGit': {
        const [, id, vuruldu] = o, k = oyun.kopyalar.get(id); if (!k) break;
        oyun.kopyalar.delete(id); Sahne.nesneSil(k.n);
        if (vuruldu) { Efekt.cadiDuman(k.x, k.y, k.z, 0xc88aff, Math.max(0.6, T_[k.t].h)); Sahne.yaziGoster(k.x, k.y + T_[k.t].h + 0.3, k.z, 'Sahte!', '#e8a0ff', 1.1, 1.5); Ses.kopyaPatla(k); }
        break;
      }
      case 'don': {
        const [, no, t] = o, v = oyun.k.get(no); if (!v) break;
        if (!ben_(no) && Math.hypot(v.x - v.hx, v.y - v.hy, v.z - v.hz) > 0.8) { v.x = v.hx; v.y = v.hy; v.z = v.hz; v.yon = v.hyon; }      // yeni yerinde belirir, oraya kayarak gitmez
        Efekt.cadiDuman(v.hx, v.hy, v.hz, t < 0 ? 0x7affb0 : 0xb46aff, t < 0 ? 1.3 : Math.max(0.5, Math.min(2.5, T_[t].h)));
        (t < 0 ? Ses.cadi : Ses.don)({ x: v.hx, y: v.hy, z: v.hz });
        if (ben_(no)) akis(t < 0 ? '🧹 Yeniden cadı oldun, uçabilirsin' : `🎭 ${adi(t)} oldun. Kıpırdama! (${dokun ? '🧹' : 'F'}: yeniden cadı)`, 'iyi');
        break;
      }
      case 'alay': {
        const [, no, tur, puanli] = o, v = oyun.k.get(no); if (!v) break; islikCal(v, tur);
        if (ben_(no)) akis(puanli ? '📢 Alay ettin! +1 puan' : '📢 Alay ettin (bu turun puanı doldu)', 'iyi');
        break;
      }
      case 'zorSes': (o[1] || []).forEach((no, i) => { const v = oyun.k.get(no); if (v) setTimeout(() => { if (oyun) islikCal(v, no % 4); }, i * 250); }); if (benimV()?.takim === 'avci') akis('🎵 Cadılar ıslık çaldı! Kulak ver…'); break;
      case 'iksirAt': {
        const [, no, x, y, z] = o, v = oyun.k.get(no); if (!v) break;
        v.c.atAlt = true; Sahne.iksirAt(no, Sahne.elYeri(v.K), x, y, z); Ses.iksirAt(yer3(v));
        break;
      }
      case 'iksir': {
        const [, no, x, y, z, var_] = o;
        Sahne.iksirPatla(x, y, z, var_, Motor.IKSIR_R); Sahne.yaziGoster(x, y + 1.4, z, var_ ? 'Cadı kokusu!' : 'Kimse yok', var_ ? '#e0a8ff' : '#d5d9de', 1.1, 2.6); Ses.iksirPatla(var_, { x, y, z });
        if (ben_(no)) akis(var_ ? '🔮 İksir parladı: yakında cadı ya da sahte kopya var!' : '🔮 İksir sönük kaldı: orada kimse yok', var_ ? 'iyi' : '');
        break;
      }
      // ---- aletler ve büyüler ----
      case 'alet': {
        const [, no, ad] = o, v = oyun.k.get(no); if (!v) break;
        if (ben_(no) && ben) { const i = secim[v.takim]?.indexOf(ad); if (i >= 0) ben.aletCd[i] = Motor.ALETLER[ad].bekle; if (ad === 'cakil') ben.dal = 0.40; }
        v.c[ad === 'ses' || ad === 'degis' ? 'buyu' : ad === 'un' || ad === 'mantar' || ad === 'ag' ? 'yok' : 'atAlt'] = true; Ses.alet?.(ad, yer3(v)); break;
      }
      case 'un': { const [, x, y, z] = o; Sahne.mermiBitir('un', x, y, z); Efekt.unPatla(x, y, z); Ses.unPatla?.({ x, y, z }); break; }
      case 'hapsu': { const v = oyun.k.get(o[1]); if (!v) break; const p = yer3(v, 0.8); Ses.hapsu?.(p); Sahne.yaziGoster(p.x, v.y + boyu(v) + 0.25, p.z, 'Hapşu!', '#fff2d6', 1.2, 1.5); Efekt.unDok(v.x, v.y, v.z, 0.3, boyu(v), 0.05, 14); if (ben_(o[1])) akis('🤧 Un yüzünden hapşırdın!', 'kotu'); break; }
      case 'cakil': { const [, , x, y, z] = o; Sahne.cakilma(x, y, z, Motor.CAKIL_R); Ses.cakil?.({ x, y, z }); break; }
      case 'tuzak': { const [, id, x, y, z] = o; Sahne.tuzakKoy(id, x, y, z); Ses.tuzak?.({ x, y, z }); break; }
      case 'tuzakGit': { const [, id, no] = o; Sahne.tuzakSil(id, no >= 0); const v = no >= 0 && oyun.k.get(no); if (v) { v.c.vurul = true; Ses.sersem?.(yer3(v)); Sahne.yaziGoster(v.x, v.y + boyu(v) + 0.3, v.z, 'Sarımsak!', '#fff2b0', 1.1, 1.6); if (ben_(no)) { buyukYazi('Sarımsak!', 'Sersemledin, bir süre yavaşsın', 1600); Sahne.sars(0.5); } } break; }
      case 'kedi': { const [, id, x, y, z] = o; if (typeof Kedi !== 'undefined') Kedi.gel(id, x, y, z); Efekt.pirilti(x, y + 0.3, z, 0xffc86a, 30, 0.4, 1, 1); Ses.miyav?.(0, { x, y, z }); break; }
      case 'kediGit': { const [, id, x, y, z] = o; if (typeof Kedi !== 'undefined') Kedi.git(id); Efekt.duman(x, y + 0.25, z, { boy: 0.4, renk: [0.7, 0.66, 0.6], yogun: 0.5, omur: 1.4 }); break; }
      case 'miyav': { const p = typeof Kedi !== 'undefined' && Kedi.nerede(o[1]); if (p) { Kedi.miyav(o[1]); Ses.miyav?.(o[2], p); if (o[2]) Sahne.yaziGoster(p.x, p.y + 0.6, p.z, 'Miyav!', '#ffd59a', 1, 1.1); } break; }
      case 'mantar': { const [, x, y, z, kim] = o; Sahne.mermiBitir('mantar', x, y, z); Efekt.sporlar(x, y, z); Ses.mantar?.({ x, y, z }); if ((kim || []).includes(bn)) buyukYazi('Uyuyakaldın…', 'Mantarın sporları uyuttu', 2600); break; }
      case 'ag': { const [, x, y, z, nx, ny, nz, kim] = o; Sahne.mermiBitir('ag', x, y, z); Sahne.agKoy(x, y, z, nx, ny, nz); Ses.ag?.({ x, y, z }); if ((kim || []).includes(bn)) buyukYazi('Ağa takıldın!', 'Birkaç saniye ağır hareket edersin', 1700); break; }
      case 'degis': {
        const [, no, t, x0, y0, z0, x1, y1, z1, yon, eid] = o, v = oyun.k.get(no); if (!v) break;
        Efekt.cadiDuman(x0, y0, z0, 0x6ad0ff, 1); Efekt.cadiDuman(x1, y1, z1, 0x6ad0ff, 1); Ses.degis?.({ x: x0, y: y0, z: z0 }); Ses.degis?.({ x: x1, y: y1, z: z1 });
        Object.assign(v, { x: x1, y: y1, z: z1, yon, hx: x1, hy: y1, hz: z1, hyon: yon, tur: t }); const e = eid >= 0 && oyun.H.esyalar[eid]; if (e) { e.x = x0; e.y = y0; e.z = z0; e.q = e.p = null; Sahne.esyaAnlik(e); }
        if (ben_(no) && ben) { Object.assign(ben, { x: x1, y: y1, z: z1, yon, turKilit: 0.6, donCd: DON_ARA, sira: null, dusus: false, vy: 0, kilit: t >= 0 && !!T_[t].duvar }); kam.t = 0; akis('🔄 Yer değiştirdin!', 'iyi'); }
        break;
      }
      case 'sahteSes': { const [, x, y, z, tur] = o; Ses.islik(tur, { x, y, z }); Sahne.yaziGoster(x, y + 0.5, z, '🎵', '#ffe06a', 1, 1.6); break; }
      case 'cikti': akis(`🚪 ${kacis(oyuncu(o[1]).ad)} oyundan çıktı`); puanTabloCiz(); break;
    }
  }
  function islikCal(v, tur) { v.c.islik = true; const p = yer3(v, 1); Ses.islik(tur, p); Sahne.yaziGoster(p.x, p.y + 0.35, p.z, '🎵', '#ffe06a', 1.1, 1.6); Efekt.pirilti(p.x, p.y, p.z, 0xffe06a, 9, 0.2, 1, 0.7); }
  function puanTabloCiz() {
    if (!oyun) return;
    const sirali = oyun.oyuncular.slice().sort((a, b) => oyun.puan[b.no] - oyun.puan[a.no]);
    $('puanTablo').innerHTML = sirali.map(p => {
      const v = oyun.k.get(p.no), simge = v?.takim === 'avci' ? '👨‍🍳' : v?.takim === 'izle' ? '👁️' : '🧹';
      return `<li class="${v?.takim === 'izle' ? 'olu' : ''}" style="--r:${renkCss(p.no)}"><span><i>●</i> ${simge} ${kacis(p.ad)}${p.no === benimNo() ? ' ⭐' : ''}</span><b>${oyun.puan[p.no]}</b></li>`;
    }).join('');
  }

  // ---------- Girdi ----------
  const tuslar = new Set();
  const joy = { aktif: false, id: null, x: 0, y: 0 }, bakis = { id: null, x: 0, y: 0 };
  const basili = { ana: false, iki: false, yukari: false, asagi: false };
  let solBasili = false;
  addEventListener('keydown', e => {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    if (e.code === 'Space') e.preventDefault();
    tuslar.add(e.code);
    if (e.repeat) return;
    if (!oyun) return;
    if (e.code === 'KeyK') mikDegistir();
    if (e.code === 'KeyE') eylem('iki');
    if (e.code === 'KeyF') eylem('cadi');
    if (e.code === 'KeyQ') eylem('kilit');
    if (e.code === 'KeyX') eylem('gezinti');
    if (e.code === 'KeyR') eylem('kopya');
    if (e.code === 'KeyT') eylem('alay');
    if (e.code === 'KeyG') eylem('menu');
    if (e.code === 'Digit1' || e.code === 'Numpad1') eylem('alet0');
    if (e.code === 'Digit2' || e.code === 'Numpad2') eylem('alet1');
    if ((e.code === 'AltLeft' || e.code === 'AltRight') && document.pointerLockElement) { e.preventDefault(); document.exitPointerLock(); }
  });
  addEventListener('keyup', e => tuslar.delete(e.code));
  function girdiSifirla() { tuslar.clear(); solBasili = false; fare.basili = false; Object.keys(basili).forEach(k => { basili[k] = false; }); joy.aktif = false; joy.x = joy.y = 0; bakis.id = null; document.querySelectorAll('#dugmeler button').forEach(b => b.classList.remove('basili')); $('joyTopuz').style.transform = ''; }
  addEventListener('blur', girdiSifirla);
  document.addEventListener('visibilitychange', () => { if (document.hidden) girdiSifirla(); });
  const oyunda = () => !!(oyun && oyun.H && !oyun.bitti && !$('hud').classList.contains('gizli'));
  const fare = { basili: false, oynadi: false, x: 0, y: 0 };
  kanvas.addEventListener('mousedown', e => {
    if (!oyunda() || dokun) return;
    Ses.baslat();
    if (document.pointerLockElement !== kanvas) {
      try { const p = kanvas.requestPointerLock?.(); if (p?.catch) p.catch(() => {}); } catch (er) { /* kilitlenemiyor */ }
      Object.assign(fare, { basili: true, oynadi: false, x: e.clientX, y: e.clientY, sag: e.button === 2 });
      return;
    }
    if (e.button === 0) { solBasili = true; eylem('ana'); }
    if (e.button === 2) eylem('iki');
  });
  addEventListener('mouseup', e => {
    if (e.button === 0) solBasili = false;
    if (fare.basili && !fare.oynadi && oyunda() && document.pointerLockElement !== kanvas && fare.denendi) eylem(fare.sag ? 'iki' : 'ana');
    if (fare.basili) fare.denendi = true;
    fare.basili = false;
  });
  document.addEventListener('mousemove', e => {
    if (!oyunda()) return;
    if (document.pointerLockElement === kanvas) { bak(e.movementX * 0.0024, e.movementY * 0.0024); return; }
    if (fare.basili) {
      const dx = e.clientX - fare.x, dy = e.clientY - fare.y;
      if (Math.hypot(dx, dy) > 4) fare.oynadi = true;
      if (fare.oynadi) { bak(dx * 0.005, dy * 0.004); fare.x = e.clientX; fare.y = e.clientY; }
    }
  });
  function bak(dx, dy) { oyun.yaw -= dx; oyun.pitch = Math.max(-1.35, Math.min(1.1, oyun.pitch - dy)); }
  kanvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('pointerlockchange', ipucuCiz);
  // Dokunmatik: sol çubuk + sağda kaydırarak bakış + düğmeler
  const joyEl = $('joystick'), topuz = $('joyTopuz');
  joyEl.addEventListener('touchstart', e => { e.preventDefault(); Ses.baslat(); const t = e.changedTouches[0]; joy.aktif = true; joy.id = t.identifier; joyHareket(t); }, { passive: false });
  joyEl.addEventListener('touchmove', e => { e.preventDefault(); [...e.changedTouches].forEach(t => { if (t.identifier === joy.id) joyHareket(t); }); }, { passive: false });
  const joyBirak = e => { [...e.changedTouches].forEach(t => { if (t.identifier === joy.id) { joy.aktif = false; joy.x = joy.y = 0; topuz.style.transform = ''; } }); };
  joyEl.addEventListener('touchend', joyBirak); joyEl.addEventListener('touchcancel', joyBirak);
  function joyHareket(t) {
    const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (t.clientX - cx) / (r.width / 2), dy = (t.clientY - cy) / (r.height / 2);
    const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; }
    joy.x = dx; joy.y = dy; topuz.style.transform = `translate(${dx * 38}px, ${dy * 38}px)`;
  }
  kanvas.addEventListener('touchstart', e => { if (!oyunda()) return; Ses.baslat(); const t = e.changedTouches[0]; if (bakis.id === null) Object.assign(bakis, { id: t.identifier, x: t.clientX, y: t.clientY }); }, { passive: true });
  kanvas.addEventListener('touchmove', e => { if (!oyunda()) return; [...e.changedTouches].forEach(t => { if (t.identifier !== bakis.id) return; bak((t.clientX - bakis.x) * 0.006, (t.clientY - bakis.y) * 0.004); bakis.x = t.clientX; bakis.y = t.clientY; }); }, { passive: true });
  const bakisBitti = e => { [...e.changedTouches].forEach(t => { if (t.identifier === bakis.id) bakis.id = null; }); };
  kanvas.addEventListener('touchend', bakisBitti); kanvas.addEventListener('touchcancel', bakisBitti);
  document.querySelectorAll('#dugmeler button').forEach(b => {
    const d = b.dataset.d;
    b.addEventListener('touchstart', e => { e.preventDefault(); Ses.baslat(); b.classList.add('basili'); if (d in basili) basili[d] = true; if (d === 'ana') solBasili = true; if (d !== 'yukari' && d !== 'asagi') eylem(d); }, { passive: false });
    const bir = e => { e.preventDefault(); b.classList.remove('basili'); if (d in basili) basili[d] = false; if (d === 'ana') solBasili = false; };
    b.addEventListener('touchend', bir, { passive: false }); b.addEventListener('touchcancel', bir, { passive: false });
  });
  const yukariBasili = () => tuslar.has('Space') || basili.yukari;
  const asagiBasili = () => tuslar.has('ShiftLeft') || tuslar.has('ShiftRight') || tuslar.has('KeyC') || basili.asagi;   // Ctrl kullanılmaz (Ctrl+W sekmeyi kapatır)

  // ---------- Eylemler ----------
  const hedef = { sekil: null, yer: null };   // her karede güncellenir
  function eylem(ad) {
    const v = benimV(); if (!oyun || !v || !ben || oyun.faz === 'turSonu') return;
    const t = v.takim;
    if (ad === 'alet0' || ad === 'alet1') {
      const i = ad === 'alet1' ? 1 : 0; if (!oyun.ayar.alet || t === 'izle' || v.uyku) return;
      if (oyun.faz !== 'ara') return akis('⏳ Aletler av başlayınca açılır', 'kotu');
      if (ben.aletCd[i] > 0) { Ses.bos(); return; }
      const { o, d } = bakisIsini(); eve({ tip: 'alet', i, o: o.map(n => +n.toFixed(2)), d: d.map(n => +n.toFixed(3)) }); return;
    }
    if (v.uyku) return;
    if (t === 'avci') {
      if (ad === 'ana') at();
      if (ad === 'iki') { if (kulubede()) { ben.dikiz = !ben.dikiz; if (ben.dikiz) { oyun.yaw = Math.PI; oyun.pitch = 0; } } else iksirAt(); }
      return;
    }
    if (t !== 'saklanan') return;
    const esya = v.tur >= 0;
    if (ad === 'iki') donus();
    if (ad === 'menu') menuAc();
    if (ad === 'ana' && !esya) yerles();
    if (ad === 'cadi' && esya) cadiOl();
    if (ad === 'gezinti') {
      // hareketi kilitle: eşya yerinde kalır, kamera serbestçe gezer
      ben.gezinti = !ben.gezinti;
      ben.kam = ben.gezinti ? { x: kam.poz.x, y: kam.poz.y, z: kam.poz.z } : null;
      akis(ben.gezinti ? '🎥 Hareket kilitlendi: kamerayla serbestçe gez (X: geri dön)' : '🎥 Kamera geri döndü', '');
      return;
    }
    if (ad === 'kilit' && esya) { ben.kilit = !ben.kilit; akis(ben.kilit ? '🔒 Dönme kilitlendi: etrafa bakabilirsin' : '🔓 Kilit açıldı', ''); }
    if (ad === 'kopya') kopyaKoy();
    if (ad === 'alay') {
      if (!oyun.ayar.ses || oyun.faz !== 'ara' || ben.alayCd > 0) return;
      eve({ tip: 'alay' }); ben.alayCd = Motor.ALAY_BEKLE + 0.2;
    }
  }
  const adi = t => `${T_[t].emo} ${T_[t].ad}`;
  // Neden olmadı: hep gerçek sebep yazılır
  const NEDEN = {
    dar: t => `${adi(t)} buraya sığmıyor: biraz açık bir yere geç`, yuksek: () => 'Çok yüksektesin: biraz alçal', uzak: () => 'Çok uzak: biraz yaklaş',
    duvar: t => `${adi(t)} duvara asılır: bir duvara yaklaş`, tavan: t => `${adi(t)} tavana asılır: tavanı olan bir yere gir`,
  };
  const DON_ARA = 0.6;      // iki dönüşüm arası
  // E / sağ tık: bakılan şeye hemen dönüş. Cadıyken de olur, eşyayken başka eşyaya geçmek için de
  function donus(s = hedef.sekil) {
    const v = benimV(), tus = dokun ? '✨' : 'E';
    if (ben.gezinti) return akis(`🎥 Kamera geziyor: dönüşmek için önce ${dokun ? '🎥' : 'X'} ile geri dön`, 'kotu');
    if (!s) { Ses.bos(); return akis(hedef.uzakta ? `🎯 ${adi(hedef.uzakta.t)} çok uzak: yaklaş, sonra ${tus}` : hedef.bosa ? `🎯 Buna dönüşülmez. Bir eşyaya, tabloya ya da fenere bak, sonra ${tus}` : `🎯 Ortadaki nişanı bir eşyanın üstüne getir, sonra ${tus}`, 'kotu'); }
    if (v.tur === s.t) { ben.sira = null; return akis(`🎭 Zaten ${adi(s.t)} oldun`, ''); }
    if (ben.donCd > 0) { ben.sira = () => donus(s); return; }      // üst üste basınca kaybolmasın: sırası gelince olur
    const t = s.t, o = { yon: oyun.yaw, boy: H_.govde(v.tur, false).h, menzil: 9.2, kaynak: T_[t].duvar ? s : null };
    let q = H_.kilikYeri(yerler(false), t, ben.x, ben.y, ben.z, o); if (q.neden === 'dar') q = H_.kilikYeri(cevre, t, ben.x, ben.y, ben.z, o);
    ben.secili = t;
    if (q.neden) { Ses.bos(); return akis('❌ ' + NEDEN[q.neden](t), 'kotu'); }
    burun(t, q);
  }
  // t şekline bürün. tam: tam gösterilen yere; yoksa havadaysan olduğun yerde dönüşüp yere düşersin
  function burun(t, q, tam) {
    const v = benimV(), T = T_[t], havada = !tam && !T.duvar && T.k !== 'avize' && ben.y - q.y > 0.6, y = havada ? ben.y : q.y;
    eve({ tip: 'yerles', t, x: q.x, h: +y.toFixed(3), z: q.z, y: +q.yon.toFixed(2) });
    const k = [ben.x - q.x, ben.y - y, ben.z - q.z]; kam.kay = Math.hypot(...k) < 3.4 ? k : null;      // yakına geçince kamera sıçramaz, süzülür
    Object.assign(ben, { x: q.x, y, z: q.z, yon: q.yon, turKilit: 0.5, donCd: DON_ARA, kilit: !!T.duvar, vy: 0, dusus: havada, yerde: !havada, tirmanis: false, secili: t });
    Object.assign(v, { tur: t, x: q.x, y, z: q.z, yon: q.yon });
  }
  function cadiOl() {
    if (ben.donCd > 0) { if (!dokun) ben.sira = cadiOl; return; }      // telefonda ✨ ile 🧹 aynı yerde: çift dokunuş geri çevirmesin
    const v = benimV(); if (v.tur < 0) return;
    eve({ tip: 'cadi' }); v.tur = -1; Object.assign(ben, { turKilit: 0.5, donCd: DON_ARA, kilit: false, dusus: false });
  }
  // R: sahte kopya. Baktığın yer uygunsa oraya, değilse hemen önüne ya da çevrendeki en yakın boş yere
  function kopyaKoy() {
    const v = benimV();
    if (!oyun.ayar.kopya) return akis('👥 Sahte kopya bu odada kapalı', 'kotu');
    if (ben.kopyaCd > 0) { Ses.bos(); return akis(`👥 Yeni kopya ${Math.ceil(ben.kopyaCd)} saniye sonra`, ''); }
    const t = v.tur >= 0 ? v.tur : ben.secili >= 0 ? ben.secili : hedef.sekil ? hedef.sekil.t : -1;
    if (t < 0) { Ses.bos(); return akis(`👥 Kopya neye benzesin? Bir eşyaya bak, sonra ${dokun ? '👥' : 'R'}`, 'kotu'); }
    const Y = yerler(true), g = H_.govde(v.tur, false), T = T_[t]; ben.secili = t;
    let q = ben.gezinti ? null : nisanYeri(t, Y, v.tur < 0);      // cadıyken hayaletin durduğu yere
    if (!q || !q.uygun) q = H_.kilikYeri(Y, t, ben.x, ben.y, ben.z, { yon: oyun.yaw, boy: g.h, bas: g.r + T.r + 0.25, son: g.r + T.r + 4, menzil: 8 });
    if (q.neden) { Ses.bos(); return akis('👥 ' + NEDEN[q.neden](t), 'kotu'); }
    eve({ tip: 'kopya', t, x: q.x, h: q.y, z: q.z, y: +q.yon.toFixed(2) });
    ben.kopyaCd = Motor.KOPYA_BEKLE + 0.2;
  }
  // Bütün şekillerin listesi
  function menuAc() {
    const m = $('sekilMenu');
    if (!m.classList.contains('gizli')) { m.classList.add('gizli'); return; }
    m.querySelector('.izgara').innerHTML = T_.map((T, i) => `<div class="sekil${ben && ben.secili === i ? ' secili' : ''}"><b>${T.emo}</b><small>${kacis(T.ad)}</small></div>`).join('');
    m.classList.remove('gizli');
    if (document.pointerLockElement) document.exitPointerLock();
  }
  $('sekilMenu').addEventListener('click', e => {
    // liste sadece bakmak için: şekil almak için haritada o şeye bakıp E'ye basılır
    if (!e.target.closest('.izgara') || e.target.id === 'menuKapat') $('sekilMenu').classList.add('gizli');
  });
  function yerles() {
    if (ben.secili < 0) return donus();      // daha hiçbir şeye dönüşmediyse sol tık da E gibi çalışır
    if (ben.donCd > 0) { ben.sira = yerles; return; }
    const y = hedef.yer; if (benimV().tur >= 0 || !y) return;
    if (!y.uygun) { Ses.bos(); akis('❌ ' + NEDEN[y.neden](ben.secili), 'kotu'); return; }
    burun(ben.secili, y, true);
  }
  function at() {
    const v = benimV();
    if (oyun.faz !== 'ara' || ben.cd > 0 || v.uyku || ben.dal > 0) return;
    if (v.can - ben.harcanan < Motor.ATIS_ENERJI) { if (!ben.bosUyari) { ben.bosUyari = true; Ses.bos(); } return; }
    ben.cd = 0.25; ben.harcanan += Motor.ATIS_ENERJI; ben.bosUyari = false;
    const { o, d } = bakisIsini();
    eve({ tip: 'at', o: o.map(n => +n.toFixed(2)), d: d.map(n => +n.toFixed(3)) });
    v.c.at = true;
  }
  function iksirAt() {
    if (!oyun.ayar.iksir || oyun.faz !== 'ara' || ben.iksirCd > 0 || benimV().uyku) return;
    const { o, d } = bakisIsini();
    const r = H_.isin(cevre, o, d, Motor.IKSIR_MENZIL);      // eşya olmuş cadıya da gerçek eşya gibi çarpar
    let [x, y, z] = r.nokta;
    x -= d[0] * 0.1; z -= d[2] * 0.1;
    y = H_.zeminBul(cevre, x, z, y + 0.1);
    eve({ tip: 'iksir', x: +x.toFixed(2), h: +y.toFixed(2), z: +z.toFixed(2) });
    ben.iksirCd = Motor.IKSIR_BEKLE + 0.2;
  }

  // ---------- Kamera ve nişan ----------
  const kam = { poz: new THREE.Vector3(), d: [0, 0, 1], t: 0, sn: 0, dt: 0.016, kay: null, hy: 0, uz: 0, om: 0 };
  function bakisIsini() { return { o: [kam.poz.x, kam.poz.y, kam.poz.z], d: kam.d.slice() }; }
  function kameraGuncelle() {
    const v = benimV(); if (!v) return;
    kam.sn += kam.dt; if (oyun.faz === 'turSonu' && oyun.son) { sonKamera(); return; }
    // sersemleyince ve uyurken bakış yalpalar
    const sr = v.sersem ? 0.05 : v.uyku ? 0.02 : 0, yaw = oyun.yaw + sr * Math.sin(kam.sn * 2.1), pit = oyun.pitch + sr * 0.7 * Math.sin(kam.sn * 2.9 + 1);
    const cp = Math.cos(pit), d = [Math.sin(yaw) * cp, Math.sin(pit), Math.cos(yaw) * cp];
    kam.d = d;
    if (!ben) { kam.poz.set(v.x, v.y + 3, v.z + 5); }
    else if (v.takim === 'izle' || ben.gezinti) {
      if (!ben.kam) ben.kam = { x: kam.poz.x || v.x, y: kam.poz.y || 3, z: kam.poz.z || v.z };
      Sahne.fov(66);
      kam.poz.set(ben.kam.x, ben.kam.y, ben.kam.z);
    } else {
      let hY, uzak, omuz = 0;
      if (kulubede()) {
        if (ben.dikiz) {
          // anahtar deliğinden: sadece dışarıya, dar açıyla
          const dl = H_.KULUBE.delik;
          oyun.yaw = Math.PI + Math.max(-0.45, Math.min(0.45, Math.atan2(Math.sin(oyun.yaw - Math.PI), Math.cos(oyun.yaw - Math.PI))));
          oyun.pitch = Math.max(-0.35, Math.min(0.3, oyun.pitch));
          const cp2 = Math.cos(oyun.pitch); kam.d = [Math.sin(oyun.yaw) * cp2, Math.sin(oyun.pitch), Math.cos(oyun.yaw) * cp2];
          kam.poz.set(dl.x, dl.y, dl.z - 0.08);
          Sahne.fov(42);
        } else { kam.poz.set(ben.x, ben.y + 1.72, ben.z); Sahne.fov(70); }
        const bk = kam.poz.clone().add(new THREE.Vector3(kam.d[0], kam.d[1], kam.d[2]).multiplyScalar(10));
        Sahne.elle(kam.poz, bk); Ses.dinleyiciAyarla(kam.poz.x, kam.poz.z, oyun.yaw, kam.poz.y);
        return;
      }
      Sahne.fov(66);
      if (v.takim === 'avci') { hY = 1.8; uzak = 3.4; omuz = 0.85; }
      else if (v.tur < 0) { hY = 1.45; uzak = 3.3; omuz = 0.75; }
      else { const T = T_[v.tur]; hY = Math.max(0.3, T.h + 0.25); uzak = 1.6 + Math.min(2.5, T.h * 1.6 + T.r * 1.6); }
      // şekil değişince kamera sıçramaz, yeni boya ve yere süzülür
      const ak = kam.t ? Math.min(1, kam.dt * 9) : 1; kam.hy += (hY - kam.hy) * ak; kam.uz += (uzak - kam.uz) * ak; kam.om += (omuz - kam.om) * ak; hY = kam.hy; uzak = kam.uz; omuz = kam.om;
      let kx = 0, ky = 0, kz = 0; if (kam.kay) { const s = Math.exp(-kam.dt * 10); [kx, ky, kz] = kam.kay = kam.kay.map(q => q * s); if (Math.abs(kx) + Math.abs(ky) + Math.abs(kz) < 0.01) kam.kay = null; }
      const sagX = -Math.cos(oyun.yaw), sagZ = Math.sin(oyun.yaw);
      const hx = ben.x + kx + sagX * omuz, hy = ben.y + ky + hY, hz = ben.z + kz + sagZ * omuz;
      const geri = [-d[0], -d[1], -d[2]];
      const r = H_.isin(null, [hx, hy, hz], geri, uzak + 0.3);
      const t0 = Math.max(0.25, Math.min(uzak, r.t - 0.25)), t = kam.t = !kam.t || t0 < kam.t ? t0 : kam.t + (t0 - kam.t) * Math.min(1, kam.dt * 5);      // engel gelince hemen yaklaşır, açılınca yavaşça uzaklaşır
      kam.poz.set(hx + geri[0] * t, hy + geri[1] * t, hz + geri[2] * t);
    }
    const bakN = kam.poz.clone().add(new THREE.Vector3(d[0], d[1], d[2]).multiplyScalar(10));
    Sahne.elle(kam.poz, bakN);
    Ses.dinleyiciAyarla(kam.poz.x, kam.poz.z, oyun.yaw, kam.poz.y);
  }
  // Tur bitti: kamera kazananın çevresinde döner
  function sonKamera() {
    const v = oyun.k.get(oyun.son.no); if (!v) return; oyun.son.t += kam.dt;
    const a = oyun.son.a + oyun.son.t * 0.35, m = [v.x, v.y + 1.0, v.z], g = [Math.sin(a) * 0.96, 0.26, Math.cos(a) * 0.96], r = H_.isin(null, m, g, 3.6), t = Math.max(0.9, Math.min(3.3, r.t - 0.25)), k = document.body.clientWidth > 900 ? 0.55 : 0;
    kam.poz.set(m[0] + g[0] * t, m[1] + g[1] * t, m[2] + g[2] * t); Sahne.fov(52);
    Sahne.elle(kam.poz, new THREE.Vector3(m[0] - Math.cos(a) * k, m[1] - 0.12, m[2] + Math.sin(a) * k)); Ses.dinleyiciAyarla(kam.poz.x, kam.poz.z, a + Math.PI, kam.poz.y);
  }
  // Av başlayınca eşya kılığındaki cadı sadece yürür
  function esyaYurur(v) { return !!(oyun && v && v.takim === 'saklanan' && v.tur >= 0 && oyun.faz === 'ara'); }
  function esyaAsili(v) { const T = T_[v.tur]; return !!(T && (T.duvar || T.k === 'avize')); }
  // Aşçı saklanma süresince kulübede, gözü açık bekler
  function kulubede() { const v = benimV(); return !!(oyun && v && ben && v.takim === 'avci' && oyun.faz === 'saklan'); }
  // ---------- Çevre: gerçek eşyalar + eşya olmuş cadılar + sahte kopyalar ----------
  // Kılıklar herkes için gerçek eşya gibi katıdır. Her karede bir kez kurulur (ekler: kılıklar, asili: duvardakiler)
  const cevre = { esyalar: [], ekler: [], asili: [] };
  function cevreKur() {
    const bn = benimNo(), E = cevre.ekler, A = cevre.asili; E.length = A.length = 0;
    const koy = (t, x, y, z, yon, id) => { if (T_[t].duvar) A.push({ t, x, y, z, yon }); else E.push(H_.kilik(t, x, y, z, id)); };
    oyun.k.forEach((v, no) => { if (no !== bn && v.takim === 'saklanan' && v.tur >= 0 && !v.acik) koy(v.tur, v.x, v.y, v.z, v.yon, 'o' + no); });
    oyun.kopyalar.forEach((k, id) => koy(k.t, k.x, k.y, k.z, k.yon, 'k' + id));
    cevre.esyalar = E.length ? oyun.H.esyalar.concat(E) : oyun.H.esyalar;
  }
  // Yer ararken: kimsenin üstüne gelmesin. kendim: ben de sayılırım (kopya koyarken)
  function yerler(kendim) {
    const bn = benimNo(), insan = [], asili = cevre.asili.slice();
    oyun.k.forEach((v, no) => {
      if (no === bn ? !kendim : v.takim !== 'avci' && !(v.takim === 'saklanan' && v.tur < 0)) return;
      const g = H_.govde(v.tur, v.takim === 'avci'); if (v.tur >= 0 && v.takim === 'saklanan' && T_[v.tur].duvar) asili.push({ t: v.tur, x: v.x, y: v.y, z: v.z, yon: v.yon }); else insan.push({ x: v.x, y: v.y, z: v.z, r: g.r, h: g.h });
    });
    return { esyalar: cevre.esyalar, asili, insan };
  }
  const benden = q => Math.hypot(q.x - ben.x, q.y - ben.y, q.z - ben.z);
  // Nişanın gösterdiği yere t şekli konabilir mi? { x, y, z, yon, uygun, neden }
  // kis: çok uzağa bakılıyorsa o yönde yetişilebilen yer. hizli: her karede çağrılıyor, dar yerin çevresi saniyede en çok 8 kez aranır
  const mikna = { t: -1, sn: -9, q: null };
  function nisanYeri(t, Y, kis, hizli) {
    const T = T_[t], { o, d } = bakisIsini(), r = H_.isin(Y, o, d, 18), n = H_.yuzeyYonu(r, d), yon = oyun.yaw + Math.PI, M = Motor.YERLES_MESAFE, N = r.nokta;
    if (T.duvar) {
      const ham = { x: N[0] + n[0] * 0.03, y: N[1] - T.h / 2, z: N[2] + n[2] * 0.03, yon: Math.atan2(n[0], n[2]), uygun: false };
      if (r.tip !== 'mobilya' || Math.abs(n[1]) > 0.5) return { ...ham, yon, neden: 'duvar' }; if (benden(ham) > M) return { ...ham, neden: 'uzak' };
      const q = H_.duvarNokta(Y, t, ham.x, ham.y, ham.z, n[0], n[2]); return q && benden(q) <= M + 0.5 ? { ...q, uygun: true } : { ...ham, neden: 'dar' };
    }
    let P = { x: N[0] - d[0] * 0.06, y: N[1] - d[1] * 0.06, z: N[2] - d[2] * 0.06 };
    if (kis) for (let u = r.t; u > 0 && benden(P) > M - 0.3; u -= 0.3) P = { x: o[0] + d[0] * u, y: o[1] + d[1] * u, z: o[2] + d[2] * u };
    const { x, z } = P, ham = { x, y: H_.zeminBul(Y, x, z, P.y + 0.05), z, yon, uygun: false };
    if (T.k === 'avize') { if (Math.hypot(x - ben.x, z - ben.z) > M) return { ...ham, neden: 'uzak' }; const q = H_.tavanYeri(Y, t, x, ham.y, z, { yon: oyun.yaw, son: 1.3 }); return q.neden ? { ...ham, neden: q.neden } : { ...q, uygun: benden(q) <= M + 0.5, neden: 'uzak' }; }
    if (benden(ham) > M) return { ...ham, neden: kis ? 'yuksek' : 'uzak' };
    const q = H_.sigar(Y, t, x, ham.y, z); if (q && H_.insansiz(Y, q, T.r, T.h)) return { ...q, yon, uygun: true };
    // tam orası darsa mıknatıs gibi en yakın boş yere yapışır
    if (!hizli || mikna.t !== t || kam.sn - mikna.sn > 0.12) { const e = H_.kilikYeri(Y, t, x, ham.y, z, { yon, bas: 0.35, son: Math.max(1.2, T.r + 0.6), boy: T.h, inis: 2.5 }); Object.assign(mikna, { t, sn: kam.sn, q: e.neden || benden(e) > M + 0.5 ? null : { ...e, yon } }); }
    return mikna.q ? { ...mikna.q, uygun: true } : { ...ham, neden: 'dar' };
  }
  // Işının değdiği şey hangi şekil? (eşya, eşya olmuş arkadaş, süs, büyük mobilya) Yoksa null
  function sekilBul(r) {
    const q = r.ref; if (!q) return null;
    if (r.tip === 'esya') return { t: q.t, x: q.x, y: q.y, z: q.z, r: q.r, yon: q.yon || 0, n: q.n };
    if (r.tip === 'sus') { const t = H_.TUR_NO[H_.SUS_TUR[q.tip]]; return t === undefined || (q.tip === 'pencere' && !q.kapali) ? null : { t, x: q.x, y: q.tip === 'agacTepe' ? 0 : q.y, z: q.z, r: Math.min(1, q.r), yon: q.ry || 0 }; }
    if (r.tip !== 'mobilya') return null;
    const m = q.m, buyuk = { kasa: 'kasa', toprak: 'tarla', agac: 'agac', metal: 'depo', sandalye: 'sandalye' }[m] || (m === 'tas' && q.r ? 'kuyu' : null)
      || ((m === 'tugla' || m === 'cati') && q.y0 >= H_.CATI - 0.01 ? 'catiKulube' : null) || (m === 'tugla' && q.y1 > H_.CATI + 1 && q.y0 < H_.CATI ? 'baca' : null); if (!buyuk) return null;
    const t = H_.TUR_NO[buyuk]; return { t, x: q.x ?? r.nokta[0], y: q.y0 ?? 0, z: q.z ?? r.nokta[2], r: Math.min(1.6, T_[t].r), yon: 0 };
  }
  // Saklanan için her karede: neye bakıyor (E ile o olur), son şekliyle nereye saklanabilir (hayalet, sol tık)
  function hedefleriBul() {
    hedef.sekil = hedef.uzakta = hedef.yer = null; hedef.bosa = false;
    const v = benimV();
    if (!v || v.takim !== 'saklanan' || !ben || ben.gezinti || oyun.faz === 'turSonu') { Sahne.isaretKoy(null); Sahne.hayaletGoster(null); $('hedefYazi').textContent = ''; return; }
    const { o, d } = bakisIsini(), r = H_.isin(cevre, o, d, 18, [], 'secim'), s = sekilBul(r), N = r.nokta, uz = Math.hypot(N[0] - ben.x, N[1] - ben.y, N[2] - ben.z);
    if (s && uz <= Motor.YERLES_MESAFE + (T_[s.t].duvar ? 1 : 3)) hedef.sekil = s; else if (s) hedef.uzakta = s; else hedef.bosa = r.tip === 'mobilya' && uz < Motor.YERLES_MESAFE;
    Sahne.isaretKoy(hedef.sekil);
    const Y = []; if (hedef.sekil) Y.push(v.tur === s.t ? adi(s.t) : `${dokun ? '✨' : 'E'}: ${adi(s.t)} ol`); else if (s) Y.push(`${adi(s.t)}: biraz yaklaş`);
    if (v.tur < 0 && ben.secili >= 0) {
      const t = ben.secili, y = hedef.yer = nisanYeri(t, yerler(false), true, true); Sahne.hayaletGoster(t, y.x, y.y, y.z, y.yon, y.uygun);
      if (y.uygun) Y.push(`${dokun ? '📍' : 'Sol tık'}: ${adi(t)} olarak ${T_[t].duvar || T_[t].k === 'avize' ? 'buraya asıl' : 'buraya saklan'}`); else if (!s) Y.push('❌ ' + { duvar: `${adi(t)} için bir duvara bak`, tavan: `${adi(t)} için tavanı olan bir yere bak`, uzak: 'Çok uzak: biraz yaklaş', yuksek: 'Çok yüksektesin: biraz alçal', dar: `${adi(t)} buraya sığmıyor` }[y.neden]);
    } else Sahne.hayaletGoster(null);
    const yazi = Y.join(' · '); if ($('hedefYazi').textContent !== yazi) $('hedefYazi').textContent = yazi;
  }

  // ---------- Kendi hareketim: herkes uçar ----------
  function benAdim(dt) {
    const v = benimV(); if (!v || !ben) return;
    ben.cd = Math.max(0, ben.cd - dt); ben.iksirCd = Math.max(0, ben.iksirCd - dt);
    ben.kopyaCd = Math.max(0, ben.kopyaCd - dt); ben.alayCd = Math.max(0, ben.alayCd - dt); ben.turKilit = Math.max(0, ben.turKilit - dt);
    ben.donCd = Math.max(0, ben.donCd - dt); if (ben.sira && ben.donCd <= 0) { const f = ben.sira; ben.sira = null; if (v.takim === 'saklanan' && !v.uyku && oyun.faz !== 'turSonu') f(); }
    ben.aletCd[0] = Math.max(0, ben.aletCd[0] - dt); ben.aletCd[1] = Math.max(0, ben.aletCd[1] - dt); ben.vurulT = Math.max(0, ben.vurulT - dt * 1.6);
    ben.uykuK += ((v.uyku ? 1 : 0) - ben.uykuK) * Math.min(1, dt * 3.5); ben.agK += ((v.agda ? 1 : 0) - ben.agK) * Math.min(1, dt * 7);
    ben.harcanan = Math.max(0, ben.harcanan - dt * 60);   // sunucudan gelen bar yetişene kadar tahmin
    let ileri = 0, yan = 0;
    if (tuslar.has('KeyW') || tuslar.has('ArrowUp')) ileri += 1;
    if (tuslar.has('KeyS') || tuslar.has('ArrowDown')) ileri -= 1;
    if (tuslar.has('KeyD') || tuslar.has('ArrowRight')) yan += 1;
    if (tuslar.has('KeyA') || tuslar.has('ArrowLeft')) yan -= 1;
    if (joy.aktif) { ileri = -joy.y; yan = joy.x; }
    let L = Math.hypot(ileri, yan); if (L > 1) { ileri /= L; yan /= L; L = 1; }
    const s0 = Math.sin(oyun.yaw), c0 = Math.cos(oyun.yaw);
    const mx = s0 * ileri - c0 * yan, mz = c0 * ileri + s0 * yan;
    const dikey = (yukariBasili() ? 1 : 0) - (asagiBasili() ? 1 : 0);
    const S = H_.SINIR;
    if (ben.gezinti && v.takim !== 'saklanan') { ben.gezinti = false; ben.kam = null; }
    // İzleyen ya da hareketi kilitli saklanan: serbest uçuş (duvarlardan geçer)
    if (v.takim === 'izle' || ben.gezinti) {
      if (!ben.kam) ben.kam = { x: kam.poz.x, y: kam.poz.y, z: kam.poz.z };
      const h = 10, d = kam.d;
      ben.kam.x += (d[0] * ileri * h - c0 * yan * h) * dt;
      ben.kam.z += (d[2] * ileri * h + s0 * yan * h) * dt;
      ben.kam.y += (d[1] * ileri * h + dikey * 6) * dt;
      ben.kam.x = Math.max(S.x0 + 0.3, Math.min(S.x1 - 0.3, ben.kam.x));
      ben.kam.z = Math.max(S.z0 + 0.3, Math.min(S.z1 - 0.3, ben.kam.z));
      ben.kam.y = Math.max(S.y0 + 0.3, Math.min(S.y1 - 0.3, ben.kam.y));
      return;
    }
    ben.kam = null;
    const avci = v.takim === 'avci', cadi = !avci && v.tur < 0;
    const kor = avci && oyun.faz === 'saklan' && ben.dikiz;
    const g = H_.govde(v.tur, avci), rc = H_.carpR(v.tur, avci);
    const yv = v.sersem || v.agda ? 0.4 : 1, hiz = (avci ? 6 : cadi ? 6.5 : 4.2) * yv, dHiz = (avci ? 4.5 : cadi ? 5 : 3.8) * yv;
    // av sırasında eşya kılığındaki cadı uçamaz: yürür, havadaysa düşer. Asılı şekiller (tablo, avize…) yerinde kalır
    const yuruyen = esyaYurur(v), asili = yuruyen && esyaAsili(v);
    const durgun = kor || oyun.faz === 'turSonu' || asili || v.uyku || ben.dal > 0;
    const ox = ben.x, oz = ben.z;
    let nx = ben.x, nz = ben.z, ny = ben.y;
    if (!durgun) {
      if (L > 0) { const ll = Math.hypot(mx, mz) || 1; nx += mx / ll * hiz * L * dt; nz += mz / ll * hiz * L * dt; }
      if (yuruyen) {
        // duvara, mobilyaya ya da bir eşyaya değiyorsa tırmanır; değmiyorsa sadece zıplar
        const temas = H_.carpar(ben.x, ben.z, rc + 0.12, ben.y + 0.05, Math.max(0.1, g.h - 0.1), cevre.esyalar);
        ben.tirmanis = temas;
        if (temas && dikey !== 0) { ben.vy = 0; ny += dikey * 3.2 * dt; }
        else if (temas && !ben.yerde && (ben.vy || 0) <= 0) { ben.vy = 0; }   // tutunur, düşmez
        else {
          if (yukariBasili() && ben.yerde && (ben.vy || 0) <= 0) { ben.vy = 5.2; Ses.zipla({ x: ben.x, z: ben.z }); }
          ben.vy = (ben.vy || 0) - 14 * dt; ny += ben.vy * dt;
        }
      }
      else if (ben.dusus && v.tur >= 0 && dikey <= 0) { ben.vy = (ben.vy || 0) - 14 * dt; ny += ben.vy * dt; }      // havada E ile eşya oldu: yere düşer (Boşluk'a basınca yine uçar)
      else { ben.dusus = false; ben.vy = 0; ny += dikey * dHiz * dt; }
    } else ben.vy = 0;
    if (ben.dal > 0) { ben.dal -= dt; ny -= 17 * dt; }      // halıyla yere çakılıyor
    // eşya olmuş cadı aşçının içine yürüyemez (aşçı ona yaslanınca da kıpırdamaz)
    if (v.takim === 'saklanan' && v.tur >= 0 && L > 0 && !durgun) { const K = []; oyun.k.forEach(q => { if (q.takim === 'avci') K.push({ x: q.x, y: q.y, z: q.z, r: H_.R_ASCI, h: H_.BOY_ASCI }); }); const q = H_.onundeDur(ben.x, ben.z, nx, nz, ben.y, rc, g.h, K); nx = q.x; nz = q.z; }
    // duvarlar, mobilyalar, eşyalar; eşya olmuş cadılar ve sahte kopyalar da gerçek eşya gibi durdurur
    const h = H_.yurut(oyun.H, ben.x, ben.z, nx, nz, ben.y, rc, g.h, cevre.ekler, dt);
    ben.x = h.x; ben.z = h.z;
    if (ny < h.zemin) { if ((yuruyen || ben.dusus) && ben.vy < -4) { Efekt.dusme(ben.x, h.zemin, ben.z, 0.3); Ses.dus({ x: ben.x, y: h.zemin, z: ben.z }); } ny = h.zemin; ben.vy = 0; }
    if (ny + g.h > h.tavan) ny = Math.max(h.zemin, h.tavan - g.h);
    // bir basamak yukarı çıktıysa
    if (h.zemin > ben.y && h.zemin - ben.y <= 0.31 && ny < h.zemin) ny = h.zemin;
    ben.y = ny;
    if (avci && oyun.faz === 'saklan') {
      const K_ = H_.KULUBE;
      ben.x = Math.max(K_.x0 + 0.4, Math.min(K_.x1 - 0.4, ben.x)); ben.z = Math.max(K_.z0 + 0.4, Math.min(K_.z1 - 0.4, ben.z)); ben.y = Math.min(0.85, ben.y);
    }
    ben.yerde = ben.y - h.zemin < 0.05; if (ben.yerde) ben.dusus = false;
    // yön
    if (avci || cadi) { let f = oyun.yaw - ben.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); ben.yon += f * Math.min(1, dt * 12); }
    else if (!ben.kilit) { let f = oyun.yaw + Math.PI - ben.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); ben.yon += f * Math.min(1, dt * 10); }
    if (avci && solBasili && oyun.faz === 'ara') at();
    v.hiz = Math.hypot(ben.x - ox, ben.z - oz) / Math.max(dt, 0.001);
    v.havada = !ben.yerde;
    v.dikey = (ben.y - v.y) / Math.max(dt, 0.001); { let f = ben.yon - v.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); v.donus = f / Math.max(dt, 0.001); }
    v.x = ben.x; v.y = ben.y; v.z = ben.z; v.yon = ben.yon;
    ben.sonYolla += dt;
    if (ben.sonYolla >= 0.05) { ben.sonYolla = 0; eve({ tip: 'k', x: +ben.x.toFixed(2), z: +ben.z.toFixed(2), h: +ben.y.toFixed(2), y: +ben.yon.toFixed(2), l: ben.kilit ? 1 : 0 }); }
  }

  // ---------- HUD ----------
  let buyukZaman = null;
  function buyukYazi(ust, alt, sure_) {
    const b = $('buyukYazi'); b.innerHTML = `${kacis(ust)}${alt ? `<small>${kacis(alt)}</small>` : ''}`;
    b.classList.add('goster'); clearTimeout(buyukZaman); buyukZaman = setTimeout(() => b.classList.remove('goster'), sure_ || 1500);
  }
  function akis(html, sinif = '') {
    const d = document.createElement('div'); d.className = sinif; d.innerHTML = html;
    $('akis').prepend(d);
    while ($('akis').children.length > 5) $('akis').lastChild.remove();
    setTimeout(() => d.remove(), 6000);
  }
  function ipucuCiz() {
    const v = benimV();
    const kilitli = document.pointerLockElement === kanvas;
    let y = '';
    if (!kilitli && !dokun) y = '🖱️ Ekrana tıkla: fareyle etrafa bak (olmazsa basılı tutup sürükle)';
    else if (!v) y = '';
    else if (v.takim === 'avci') y = 'WASD uç · Boşluk yüksel · Shift alçal · Sol tık (basılı tut): domates fırlat' + (oyun?.ayar.iksir ? ' · Sağ tık / E: gözcü iksiri' : '') + (oyun?.ayar.alet ? ' · 1 ve 2: aletlerin' : '') + ' · Alt: fareyi bırak';
    else if (v.takim === 'izle') y = 'Serbest uçuş: WASD · Boşluk yüksel · Shift alçal';
    else if (v.tur < 0) y = 'WASD uç · Boşluk / Shift: yüksel / alçal · E ya da sağ tık: baktığın eşya ol' + (ben?.secili >= 0 ? ' · Sol tık: gösterilen yere saklan' : '') + ' · G: neye dönüşebilirsin' + (oyun?.ayar.kopya ? ' · R: sahte kopya' : '') + (oyun?.ayar.ses ? ' · T: ıslık' : '') + (oyun?.ayar.alet ? ' · 1 ve 2: büyülerin' : '');
    else if (esyaYurur(v)) y = (esyaAsili(v) ? 'Asılısın, kıpırdama! · F: cadı ol, uç' : 'Kıpırdama! · Av başladı: eşyayken yürür, zıplarsın (Boşluk); duvara ya da eşyaya değince Boşluk/Shift ile tırmanırsın · F: cadı ol, uç') + ' · E: baktığın eşya ol' + (oyun?.ayar.kopya ? ' · R: sahte kopya' : '') + ' · Q: dönmeyi kilitle'
    else y = 'Yerini seç: WASD / Boşluk / Shift ile uç · E: baktığın eşya ol · F: yeniden cadı ol · Q: dönmeyi kilitle' + (oyun?.ayar.kopya ? ' · R: sahte kopya' : '') + (oyun?.ayar.ses ? ' · T: ıslık' : '');
    if (v && v.takim === 'saklanan') y += ' · X: hareketi kilitle (serbest bakış)';
    $('ipucu').textContent = y;
    $('ipucu').classList.toggle('serbest', !kilitli && !dokun);
  }
  let sonIpucu = '';
  // Yüzüne yapışan örümcek ağı: köşelerden gelen gergin ipler ve aralarındaki sarkık halkalar
  function agCiz() {
    const c = $('agOrtu'), W = c.width = Math.min(1600, innerWidth), H = c.height = Math.round(W * innerHeight / innerWidth), g = c.getContext('2d'); g.lineCap = 'round';
    [[-0.05, -0.08, 0.78], [1.04, 1.06, 0.72], [1.03, -0.06, 0.46], [-0.04, 1.05, 0.42]].forEach(([mx, my, R], k) => {
      const x0 = mx * W, y0 = my * H, bas = Math.atan2(H / 2 - y0, W / 2 - x0), n = 9, U = Array.from({ length: n }, (_, i) => bas + (i / (n - 1) - 0.5) * 1.75 + Math.sin(i * 7 + k) * 0.05), L = U.map((a, i) => R * W * (0.82 + 0.18 * Math.sin(i * 3.1 + k)));
      const cek = (a, w, p) => { g.strokeStyle = `rgba(236,240,248,${a})`; g.lineWidth = w; g.stroke(p); };
      U.forEach((a, i) => { const p = new Path2D(); p.moveTo(x0, y0); p.quadraticCurveTo(x0 + Math.cos(a + 0.03) * L[i] * 0.5, y0 + Math.sin(a + 0.03) * L[i] * 0.5 + 6, x0 + Math.cos(a) * L[i], y0 + Math.sin(a) * L[i]); cek(0.14, W * 0.0052, p); cek(0.62, W * 0.0013, p); });
      for (let h = 1; h < 12; h++) for (let i = 0; i < n - 1; i++) { const r = h / 12.4 + Math.sin(h * 5 + i * 3 + k) * 0.012, q = r + Math.sin(h * 3 + i) * 0.01; if (Math.sin(h * 11.3 + i * 5.7 + k) > 0.93) continue; const A = [x0 + Math.cos(U[i]) * L[i] * r, y0 + Math.sin(U[i]) * L[i] * r], B = [x0 + Math.cos(U[i + 1]) * L[i + 1] * q, y0 + Math.sin(U[i + 1]) * L[i + 1] * q], o_ = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], p = new Path2D(); p.moveTo(...A); p.quadraticCurveTo(o_[0] - (o_[0] - x0) * 0.07, o_[1] - (o_[1] - y0) * 0.07 + 3, ...B); cek(0.10, W * 0.0040, p); cek(0.48, W * 0.0009, p); }
    });
  }
  let agEn = 0;
  // ekranı kaplayan haller: uyku ve ağ
  function ortuler(u, a) { if (a > 0.02 && agEn !== innerWidth) { agEn = innerWidth; agCiz(); } const U = $('uykuOrtu'), A = $('agOrtu'); U.style.opacity = u < 0.02 ? 0 : u.toFixed(2); U.classList.toggle('gizli', u < 0.02); A.style.opacity = a < 0.02 ? 0 : (a * 0.95).toFixed(2); A.classList.toggle('gizli', a < 0.02); }
  function hudCiz() {
    const v = benimV(); if (!v) return;
    const t = v.takim, a = oyun.ayar;
    const rol = $('rolKutu');
    rol.className = t;
    rol.textContent = t === 'avci' ? '👨‍🍳 Aşçısın' : t === 'izle' ? '👁️ İzliyorsun' : v.tur < 0 ? '🧹 Cadısın' : `🎭 ${T_[v.tur].emo} ${T_[v.tur].ad}`;
    const ck = $('canKutu');
    ck.classList.toggle('gizli', t !== 'saklanan');
    const eb = $('enerjiBar');
    eb.classList.toggle('gizli', t !== 'avci');
    if (t === 'avci' && ben) {
      const e = Math.max(0, v.can - ben.harcanan), o = e / Motor.ENERJI_MAX;
      $('enerjiDolu').style.width = o * 100 + '%';
      eb.classList.toggle('az', e < Motor.ATIS_ENERJI);
      $('enerjiYazi').textContent = e < Motor.ATIS_ENERJI ? '🍅 Doluyor…' : `🍅 ${Math.floor(e / Motor.ATIS_ENERJI)} domates`;
    }
    if (t === 'saklanan') { const o = Math.max(0, v.can / a.can); $('canDolu').style.width = o * 100 + '%'; ck.classList.toggle('az', v.can <= 1 && a.can > 1); $('canYazi').textContent = '❤️'.repeat(Math.max(0, v.can)) + '🖤'.repeat(Math.max(0, a.can - v.can)); }
    const sk = $('seciliKutu');
    sk.classList.toggle('gizli', t !== 'saklanan');
    if (t === 'saklanan' && ben) { const e = dokun ? '✨' : 'E', y = v.tur >= 0 ? `<b>${dokun ? '🧹' : 'F'}</b>: yeniden cadı ol` : ben.secili >= 0 ? `<b>${dokun ? '📍' : 'Sol tık'}</b>: ${adi(ben.secili)} olarak saklan` : `Bir eşyaya bak, <b>${e}</b>: o eşya ol`; if (sk.innerHTML !== y) sk.innerHTML = y; }
    // yetenek yuvaları: simge, tuş, dolan halka
    const Y = []; if (ben && t !== 'izle') {
      const av = oyun.faz === 'ara', S = secim[t] || [];
      if (t === 'avci') { if (a.iksir) Y.push(['🔮', 'İksir', 'E', ben.iksirCd, Motor.IKSIR_BEKLE, av]); } else { if (a.kopya) Y.push(['👥', 'Kopya', 'R', ben.kopyaCd, Motor.KOPYA_BEKLE, true]); if (a.ses) Y.push(['🎵', 'Islık', 'T', ben.alayCd, Motor.ALAY_BEKLE, av]); }
      if (a.alet) S.forEach((ad, i) => Y.push([AL[ad][0], AL[ad][1], i + 1, ben.aletCd[i], Motor.ALETLER[ad].bekle, av]));
    }
    const yk = Y.map(q => q[0] + q[2]).join(); if (yk !== hudCiz.y) { hudCiz.y = yk; $('yuvalar').innerHTML = Y.map(q => `<div class="yuva"><b>${q[0]}</b><i></i><kbd>${q[2]}</kbd><span>${q[1]}</span></div>`).join(''); }
    [...$('yuvalar').children].forEach((el, i) => { const [, , , cd, top, ac] = Y[i], o = ac ? Math.min(1, cd / top) : 1; el.style.setProperty('--d', (o * 360).toFixed(0) + 'deg'); el.classList.toggle('bekle', o > 0); const y = ac && cd > 0 ? String(Math.ceil(cd)) : ''; if (el.children[1].textContent !== y) el.children[1].textContent = y; });
    const yt = []; if (ben) {
      if (v.sersem) yt.push('<span class="kotu">😵 Sersemledin</span>'); if (v.uyku) yt.push('<span class="kotu">😴 Uyuyorsun</span>'); if (v.agda) yt.push('<span class="kotu">🕸️ Ağdasın</span>'); if (v.unlu && t === 'saklanan') yt.push('<span class="kotu">🌾 Üstün unlu: iz bırakıyorsun</span>');
      if (t === 'saklanan') { if (v.tur >= 0 && ben.kilit) yt.push('<span>🔒 Dönme kilitli</span>'); if (ben.gezinti) yt.push('<span>🎥 Serbest bakış</span>'); if (esyaYurur(v) && ben.tirmanis && !esyaAsili(v)) yt.push('<span>🧗 Tırmanabilirsin</span>'); }
    }
    ortuler(ben?.uykuK || 0, ben?.agK || 0);
    $('yetenekler').innerHTML = yt.join('');
    const fz = $('fazYazi');
    fz.textContent = oyun.faz === 'saklan' ? `🙈 Saklanma ${sure(oyun.s)}` : oyun.faz === 'ara' ? `🔎 Av ${sure(oyun.s)}` : '⏸️ Tur bitti';
    fz.classList.toggle('uyari', oyun.faz === 'ara' && oyun.s < 30);
    let nS = 0, nA = 0; oyun.k.forEach(x => { if (x.takim === 'saklanan') nS++; else if (x.takim === 'avci') nA++; });
    const yer = t === 'izle' && ben?.kam ? H_.bolge(ben.kam.x, ben.kam.y, ben.kam.z) : H_.bolge(v.x, v.y + 0.1, v.z);
    $('sayiYazi').textContent = `🧹 ${nS} cadı · 👨‍🍳 ${nA} aşçı · Tur ${oyun.tur}/${oyun.turSayisi} · ${yer}`;
    const sayaclar = [];
    if (oyun.faz === 'ara' && oyun.dn > 0) sayaclar.push(`<span class="${oyun.dn <= 10 ? 'yakin' : ''}">🎲 Rastgele dönüşüm ${sure(oyun.dn)}</span>`);
    if (oyun.faz === 'ara' && oyun.sn > 0) sayaclar.push(`<span class="${oyun.sn <= 5 ? 'yakin' : ''}">🎵 Islık ${sure(oyun.sn)}</span>`);
    $('sayaclar').innerHTML = sayaclar.join('');
    const kor = t === 'avci' && oyun.faz === 'saklan';
    $('kor').classList.toggle('gizli', !kor);
    if (kor) $('korSayi').textContent = Math.max(0, Math.ceil(oyun.s));
    $('dikiz').classList.toggle('gizli', !(kor && ben?.dikiz));
    $('nisan').classList.toggle('gizli', t === 'izle');
    $('nisan').classList.toggle('avci', t === 'avci');
    $('izleYazi').classList.toggle('gizli', t !== 'izle' && !(t === 'saklanan' && ben?.gezinti));
    if (t === 'saklanan' && ben?.gezinti) $('izleYazi').innerHTML = `🎥 Hareketin kilitli, kamerayla serbestçe geziyorsun<small>${dokun ? 'Çubukla uç · ⬆️⬇️ yüksel / alçal · 🎥 geri dön' : 'WASD uç · Boşluk yüksel · Shift alçal · X: geri dön'}</small>`;
    if (t === 'izle') $('izleYazi').innerHTML = `👁️ Yakalandın, her yerde serbestçe uçuyorsun<small>${dokun ? 'Çubukla uç · ⬆️⬇️ yüksel / alçal' : 'WASD uç · Boşluk yüksel · Shift alçal'}</small>`;
    // telefon düğmeleri
    if (dokun) {
      const esya = t === 'saklanan' && v.tur >= 0, cadi = t === 'saklanan' && v.tur < 0;
      const goster = { btnAna: t === 'avci' || (cadi && ben?.secili >= 0), btnIki: (t === 'avci' && (a.iksir || oyun.faz === 'saklan')) || t === 'saklanan', btnYukari: !(esyaYurur(v) && esyaAsili(v)), btnAsagi: !(esyaYurur(v) && esyaAsili(v)), btnCadi: esya, btnKopya: t === 'saklanan' && a.kopya, btnAlay: t === 'saklanan' && a.ses, btnKilit: esya, btnMenu: t === 'saklanan', btnGezinti: t === 'saklanan', btnAlet1: a.alet && t !== 'izle', btnAlet2: a.alet && t !== 'izle' };
      Object.entries(goster).forEach(([id, g]) => $(id).classList.toggle('gizli', !g)); $('dugmeler').dataset.rol = esya ? 'esya' : cadi ? 'cadi' : t;
      $('btnAna').textContent = t === 'avci' ? '🍅' : '📍'; $('btnIki').textContent = t === 'avci' ? (oyun.faz === 'saklan' ? '🔑' : '🔮') : '✨';
      $('btnIki').classList.toggle('bekle', t === 'avci' && ben?.iksirCd > 0); $('btnIki').classList.toggle('parla', t === 'saklanan' && !!hedef.sekil && hedef.sekil.t !== v.tur);
      $('btnKopya').classList.toggle('bekle', !!ben && ben.kopyaCd > 0);
      $('btnAlay').classList.toggle('bekle', !!ben && (ben.alayCd > 0 || oyun.faz !== 'ara'));
      $('btnKilit').textContent = ben?.kilit ? '🔒' : '🔓';
      if (a.alet && secim[t] && ben) ['btnAlet1', 'btnAlet2'].forEach((id, i) => { $(id).textContent = AL[secim[t][i]][0]; $(id).classList.toggle('bekle', ben.aletCd[i] > 0 || oyun.faz !== 'ara'); });
    }
    const ip = `${t}|${v.tur}|${ben?.secili >= 0}|${oyun.faz}|${!!ben?.gezinti}|${document.pointerLockElement === kanvas}`;
    if (ip !== sonIpucu) { sonIpucu = ip; ipucuCiz(); }
  }

  // ---------- Tur sonu / oyun sonu ----------
  function turSonu(m) {
    const once = oyun.turBasiPuan || oyun.puan.slice();
    oyun.puan = m.puanlar.slice();
    const bn = benimNo(), v = benimV();
    if (document.pointerLockElement) document.exitPointerLock();
    const avciKazandi = m.kazanan === 'avci';
    const benKazandim = v && (avciKazandi ? v.takim === 'avci' : m.hayatta.includes(bn));
    buyukYazi(avciKazandi ? 'Aşçılar kazandı!' : 'Cadılar kazandı!', avciKazandi ? 'Bütün cadılar yakalandı' : `${m.hayatta.length} cadı saklanmayı başardı`, 2000);
    (benKazandim ? Ses.kazandi : Ses.kaybetti)();
    Sahne.hayaletGoster(null); Sahne.isaretKoy(null);
    // kılıklar düşer: hayatta kalan cadılar ortaya çıkıp sevinir; aşçılar kazandıysa onlar sevinir
    const sevinen = avciKazandi ? [...oyun.k.keys()].filter(no => oyun.k.get(no).takim === 'avci') : m.hayatta;
    if (sevinen.length) oyun.son = { no: sevinen.includes(bn) ? bn : sevinen[0], t: 0, a: (oyun.k.get(sevinen[0])?.yon || 0) + 0.3 };
    sevinen.forEach((no, i) => setTimeout(() => { const x = oyun?.k.get(no); if (!x || oyun.faz !== 'turSonu') return; if (!avciKazandi) { Efekt.cadiDuman(x.x, x.y, x.z, Sahne.RENKLER[oyuncu(no).renk % 10], 1.4, 1.5); Ses.cadi(yer3(x)); x.acik = true; } x.sevinc = true; }, 350 + i * 220));
    setTimeout(() => {
      if (!oyun || oyun.faz !== 'turSonu') return;
      $('turSonuBaslik').textContent = avciKazandi ? 'Aşçılar kazandı' : 'Cadılar kazandı';
      const sirali = oyun.oyuncular.slice().sort((a, b) => m.puanlar[b.no] - m.puanlar[a.no]);
      $('turTablo').innerHTML = '<tr><th>Oyuncu</th><th>Bu tur</th><th>Puan</th></tr>' + sirali.map(p => {
        const arti = m.puanlar[p.no] - (once[p.no] || 0), x = oyun.k.get(p.no);
        const simge = m.hayatta.includes(p.no) ? '🧹✅' : x?.takim === 'avci' ? '👨‍🍳' : x?.takim === 'izle' ? '🧹❌' : '';
        return `<tr class="${p.no === bn ? 'ben' : ''}"><td class="ad" style="--r:${renkCss(p.no)}">${simge} ${kacis(p.ad)}</td><td class="arti">${arti ? '+' + arti : ''}</td><td><b>${m.puanlar[p.no]}</b></td></tr>`;
      }).join('');
      ekranGoster('turSonu');
      let kalan = Math.round(m.sure - 1.5);
      const yaz = () => { $('turSonuAlt').textContent = m.son ? 'Oyun bitiyor…' : `Tur ${m.tur}/${m.turSayisi} · Sonraki tur ${Math.max(0, kalan)} sn sonra (aşçılar değişecek)`; };
      yaz(); clearInterval(oyun.turSayac); oyun.turSayac = setInterval(() => { kalan--; yaz(); }, 1000);
    }, 1500);
    puanTabloCiz();
    Ag.sesGuncelle();
  }
  function oyunBitti(m) {
    oyun.bitti = true; oyun.faz = 'bitti';
    clearInterval(oyun.turSayac);
    oyun.puan = m.puanlar.slice();
    const bn = benimNo(), kaz = m.sira[0].no;
    $('sonucBaslik').textContent = kaz === bn ? 'Kazandın!' : `${oyuncu(kaz).ad} kazandı`;
    $('sonucSira').innerHTML = m.sira.map(s => `<li style="--r:${renkCss(s.no)}"><span>${kacis(oyuncu(s.no).ad)}${s.no === bn ? ' ⭐' : ''} · <b>${s.puan}</b> puan</span></li>`).join('');
    $('tekrarBtn').classList.toggle('gizli', !yonetici());
    $('sonucBekle').classList.toggle('gizli', yonetici());
    ekranGoster('sonuc'); oyun.k.forEach(v => { Sahne.kisiHal(v.K, null); }); Sahne.kadro(m.sira.slice(0, 5).map((s, i) => ({ no: 50 + s.no, ad: oyuncu(s.no).ad, renk: oyuncu(s.no).renk, hal: i % 2 ? 'asci' : 'cadi', sevinc: i < 3, yer: i, ek: ['🥇', '🥈', '🥉'][i] || '' })), true);
    if (document.pointerLockElement) document.exitPointerLock();
    (kaz === bn ? Ses.kazandi : Ses.kaybetti)();
    Ag.sesGuncelle();
  }

  // ---------- Ana döngü ----------
  let sonT = performance.now();
  function dongu() {
    requestAnimationFrame(dongu);
    const simdi = performance.now(), dt = Math.min(0.05, (simdi - sonT) / 1000); sonT = simdi;
    kare(dt);
  }
  const odakN = new THREE.Vector3(), S0 = {};
  function kare(dt) {
    let d = null; kam.dt = dt;
    if (hazirMi && oyun && oyun.H && !oyun.bitti) {
      const bn = benimNo(), benV = benimV(); cevreKur(); benAdim(dt); kameraGuncelle();
      const benAvci = benV?.takim === 'avci';
      oyun.k.forEach((v, no) => {
        const benim = no === bn;
        if (!benim) {
          const k = Math.min(1, dt * 12), ox = v.x, oy = v.y, oz = v.z;
          v.x += (v.hx - v.x) * k; v.y += (v.hy - v.y) * k; v.z += (v.hz - v.z) * k;
          let fy = v.hyon - v.yon; fy = Math.atan2(Math.sin(fy), Math.cos(fy)); v.yon += fy * k;
          v.hiz = Math.hypot(v.x - ox, v.z - oz) / Math.max(dt, 0.001); v.dikey = (v.y - oy) / Math.max(dt, 0.001); v.donus = fy * k / Math.max(dt, 0.001);
        }
        const gorunur = (v.takim === 'avci' || v.takim === 'saklanan') && !(benim && kulubede());
        Sahne.kisiHal(v.K, v.takim === 'izle' ? null : v.takim === 'avci' ? 'asci' : v.tur < 0 || v.acik ? 'cadi' : v.tur);
        // kendi gövdem kameraya çok yakınsa saydamlaşır
        const yk = benim ? Math.hypot(kam.poz.x - v.x, kam.poz.y - v.y - 1, kam.poz.z - v.z) : 9;
        Sahne.kisiCiz(v.K, Object.assign(S0, { x: v.x, y: v.y, z: v.z, yon: v.yon, hiz: v.hiz, dikey: v.dikey, donus: v.donus, bakis: benim && !ben?.gezinti ? oyun.pitch : 0, at: v.c.at, atAlt: v.c.atAlt, vurul: v.c.vurul, islik: v.c.islik, buyu: v.c.buyu, sersem: v.sersem, sevinc: v.sevinc, uyku: v.uyku, unlu: v.unlu, agda: v.agda, gor: gorunur, saydam: yk < 1.5 && !oyun.son ? Math.max(0.12, (yk - 0.5) / 1.0) : 1 }), dt);
        v.c.at = v.c.atAlt = v.c.vurul = v.c.islik = v.c.buyu = false;
        // isim: aşçıları herkes görür; cadıları sadece cadılar ve izleyenler
        if (gorunur && !benim && (v.takim === 'avci' || !benAvci || v.acik)) Sahne.etiketKoy(v.et, v.x, v.y + (v.takim === 'avci' ? 2.3 : v.tur < 0 || v.acik ? 1.85 : T_[v.tur].h + 0.35), v.z, v.takim === 'saklanan' && !v.acik ? '❤️'.repeat(Math.max(0, v.can)) : '');
      });
      hedefleriBul(); hudCiz();
      if (benV) d = { nokta: benV.takim === 'izle' || ben?.gezinti ? null : odakN.set(benV.x, benV.y + 0.8, benV.z), uyku: ben?.uykuK || 0, vurul: ben?.vurulT || 0, hizli: benV.hiz > 5.4 };
    }
    if (hazirMi) Sahne.ciz(dt, d || undefined);
  }
  requestAnimationFrame(dongu);

  // testler için: tuslar + kare ile oyuncuyu elle yürütmek, eylem ile düğmelere basmak mümkün
  { const g = $('grafik'); try { g.value = localStorage.getItem('sk.grafik') || 'oto'; } catch (e) { } if (!g.value) g.value = 'oto'; g.onchange = () => { try { localStorage.setItem('sk.grafik', g.value); } catch (e) { } if (hazirMi) Gorsel.kaliteAyarla(g.value); }; }
  ekranGoster('giris');
  return { get hazir() { return hazirMi; }, get secim() { return secim; }, get oyun() { return oyun; }, get ben() { return ben; }, mesaj, SURUM, kare, tuslar, eylem, bak, hedef, get lobi() { return lobi; } };
})();
