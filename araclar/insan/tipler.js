// =============================================================
// İKİ KAHRAMAN: hangi parçalar, hangi renk/doku/desen, hangi vücut ölçüsü
// Malzeme: { r: renk, d: doku katmanı, s: desen, p: pürüz çarpanı }  (insan.js'teki gölgelendiriciyle aynı numaralar)
// =============================================================
const DOKU = { kumas: 0, yun: 1, deri: 2, sac: 3, ten: 4, metal: 5, ahsap: 6, orgu: 7, kece: 8, saman: 9, havlu: 10 };
const DESEN = { duz: 0, ten: 1, goz: 2, sac: 3, metal: 4, ceket: 5, kazayagi: 6, onluk: 7, oyuncu: 8, havlu: 9, corap: 10, sal: 11, sacak: 12, elbise: 13, sapka: 14, deri: 15, cam: 16, tuy: 17, pelerin: 18, cali: 19, dal: 20, hali: 21, bone: 23, etek: 24, el: 27 };
const M = (r, d, s = 'duz', p = 1) => ({ r, d: DOKU[d], s: DESEN[s], p });
const ten = r => M(r, 'ten', 'ten'), sac = r => M(r, 'sac', 'sac', 0.85), metal = (r, p = 1) => M(r, 'metal', 'metal', p), deri = (r, p = 1) => M(r, 'deri', 'deri', p), GOZ = M('#ffffff', 'ten', 'goz');
const pirinc = metal('#b98d3c', 0.8), OY = '#d8d8d8';      // OY: oyuncu renginin üstüne biner
// ek: { az: 1 → orta uzaklıkta çizilmez, 2 → yalnız uzakta çizilmez, pay: [yakın, orta, uzak] üçgen oranı, it: 0 → alttaki katman itilmez }
const TIP = [
  { ad: 'cadi', s: 0.875, y0: 0.3436, binici: true, olcu: { gov: [0.95, 0.98], omuz: 0.88, kol: 0.88, on: 0.86, el: 0.94, boyun: 0.84, bas: 1.02 }, parca: [
    ['bas_cadi', { ten: ten('#d3a68a') }, 0, { pay: [0.80, 0.22, 0.05], it: 0 }], ['goz_cadi', { goz: GOZ }, 0, { az: 2, it: 0, pay: [1, 0.35, 0.1] }], ['el', { ten: M('#cc9f84', 'ten', 'el') }, 0, { pay: [0.75, 0.24, 0.06], it: 0 }], ['kas_cadi', { ana: sac('#8f8a84') }, 6, { it: 0, az: 2, pay: [1, 0.35, 0.1] }],
    ['sac_cadi', { ana: sac('#aaa6a0') }, 6, { it: 0, pay: [1, 0.42, 0.12] }], ['sapka_cadi', { ana: M('#3a3040', 'kece', 'sapka'), kurdele: M(OY, 'kumas', 'oyuncu'), fiyonk: M(OY, 'kumas', 'oyuncu'), toka: metal('#b08a45', 0.9), tuy: M('#15161b', 'sac', 'tuy') }, 7, { it: 0, pay: [0.62, 0.36, 0.13] }],
    ['elbise_cadi', { ana: M('#4b3a52', 'yun', 'elbise') }, 2, { pay: [0.72, 0.28, 0.07] }], ['yaka_cadi', { ana: M('#cfc4ad', 'kumas') }, 3, { az: 2, pay: [0.8, 0.3, 0.1], it: 0 }], ['kemer_cadi', { ana: deri('#4a2f1c'), toka: pirinc, kese: deri('#6b4526', 1.05), ip: M('#b59a6a', 'kumas'), cam: M('#58b86a', 'metal', 'cam'), mantar: M('#a57c4e', 'ahsap') }, 5, { it: 0, pay: [0.66, 0.30, 0.10] }],
    ['sal_cadi', { ana: M(OY, 'orgu', 'sal'), sacak: M(OY, 'orgu', 'sacak'), broz: metal('#c9a45a', 0.8) }, 4, { pay: [0.68, 0.32, 0.09] }], ['etek_cadi', { ana: M('#4a3950', 'yun', 'etek') }, 3, { it: 0, pay: [0.60, 0.30, 0.09] }], ['corap_cadi', { ana: M('#e8dcc4', 'orgu', 'corap') }, 1, { it: 0, pay: [0.9, 0.4, 0.12] }], ['bot_cadi', { ana: deri('#33241c'), taban: deri('#1c1613', 1.3), bag: M('#a48d6c', 'kumas') }, 1, { it: 0, az: 0, pay: [0.66, 0.30, 0.09] }]] },
  { ad: 'asci', s: 0.9465, taban: 'ayakkabi', olcu: { gov: [1.05, 1.05], omuz: 1.06, kol: 1.08, on: 1.10, el: 1.07, bacak: 1.03, boyun: 1.06, bas: 1.03 }, parca: [
    ['bas_asci', { ten: ten('#cf9572') }, 0, { pay: [0.80, 0.22, 0.05], it: 0 }], ['goz_asci', { goz: GOZ }, 0, { az: 2, it: 0, pay: [1, 0.35, 0.1] }], ['el_kol', { ten: M('#c98d6a', 'ten', 'el') }, 0, { pay: [0.72, 0.20, 0.05], it: 0 }], ['kas_asci', { ana: sac('#3b2c22') }, 6, { it: 0, pay: [1, 0.35, 0.10] }], ['biyik_asci', { ana: sac('#45311f') }, 6, { it: 0, pay: [1, 0.40, 0.14] }], ['sac_asci', { ana: sac('#40342b') }, 6, { it: 0, pay: [1, 0.35, 0.10] }],
    ['bone_asci', { ana: M('#f1ede4', 'kumas', 'bone') }, 7, { it: 0, pay: [0.80, 0.38, 0.13] }], ['ceket_asci', { ana: M('#efebe2', 'kumas', 'ceket') }, 2, { pay: [0.70, 0.25, 0.06] }], ['yaka_asci', { ana: M('#f2eee6', 'kumas') }, 3, { it: 0, pay: [0.8, 0.3, 0.1] }], ['dugme_asci', { dugme: M('#2a2624', 'deri', 'duz', 0.7) }, 5, { it: 0, az: 1, pay: [0.8, 0.3, 0.1] }],
    ['pant_asci', { ana: M('#e6e2d8', 'yun', 'kazayagi') }, 1, { pay: [0.80, 0.26, 0.07] }], ['ayakkabi', { ana: deri('#23201e', 0.75), taban: deri('#151312', 1.3) }, 1, { it: 0, pay: [0.85, 0.28, 0.08] }], ['onluk', { ana: M('#ece7dc', 'kumas', 'onluk') }, 3, { it: 0, pay: [0.70, 0.28, 0.08] }],
    ['bag_asci', { ana: M(OY, 'kumas', 'oyuncu'), fiyonk: M(OY, 'kumas', 'oyuncu') }, 5, { it: 0, pay: [1, 0.36, 0.10] }], ['havlu_asci', { havlu: M('#ebe6da', 'havlu', 'havlu') }, 5, { it: 0, az: 2, pay: [0.85, 0.3, 0.1] }], ['fular_asci', { ana: M(OY, 'kumas', 'oyuncu') }, 5, { it: 0, pay: [0.85, 0.32, 0.10] }]] },
];
module.exports = { TIP, DOKU, DESEN };
