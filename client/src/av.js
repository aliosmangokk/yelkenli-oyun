// Zıpkınla balık avı. Balığa sağ tık: gemi yanaşır, zıpkını atar, yorulana dek peşini bırakmaz; süre dolunca balık bordaya çekilirken altın ya da inci gelir.
// Suya tıklanırsa gemi oraya gider, halat zorlanınca ava kendi döner; sağ tuş uzakta basılı tutulursa halat kopar.
// Balığın yeri ve ödülü shared/canliHarita.js, çizimi render/denizCanlisi.js, halat ve zıpkın render/halat.js. Çevrimiçinde ödülü sunucu verir.
import * as THREE from 'three';
import { dalga } from '../../shared/sim.js';
import { ZIPKIN_SEVIYELER } from '../../shared/ekipman.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { haritaKiyiTestiAl } from '../../shared/adaMaskeleri.js';
import { avOdulu, boySinifi, SURE_C, AV_YOK } from '../../shared/canliHarita.js';
import { halatKur } from './render/halat.js';
import { ALTIN_SVG, INCI_SVG } from './paraIkon.js';

const kis = (x, a, b) => x < a ? a : x > b ? b : x, fark = a => Math.atan2(Math.sin(a), Math.cos(a)), yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const AV = {
  ucus: 92,        // zıpkının hızı (m/sn)
  aci: 1.4,        // pruvanın iki yanına atış açısı (radyan)
  pay: 2.9,        // gövdeye bu kadar yakına düşen zıpkın saplanır (m, 19 m'lik hayvanda)
  atis: .78,       // gemi menzilin bu kadarına yanaşınca zıpkını kendi atar
  bekleme: 1.5,    // ıskadan sonra halatın toplanması (sn)
  rahat: 22,       // bu mesafeye kadar halat gevşektir (m)
  kopma: 1.6,      // tam gergin kalınca kopma süresi (sn)
  agirlik: .22,    // gergin halatın gemiyi yavaşlatması
  ara: 38,         // takipte gemi balığa bundan fazla sokulmaz (m): halat hep gergin durur
  don: .62,        // suya tıklanıp uzaklaşılınca gemi halat bu kadar gerilince balığa döner
  kiyi: 34,        // kaçan balık karaya bundan fazla sokulmaz (m)
  cekme: 2.7,      // bordaya çekme süresi (sn): ödül bu sırada üç parça gelir
  bordada: 1.1     // bordada bekleme, sonra gemiye alınır (sn)
};
const HALAT = [66, 74, 82, 90, 98]; // zıpkın seviyesine göre kopmadan önceki en uzak mesafe (m)
const BARUT = { parla: 0xfff0cf, cekirdek: 0xffffff, ates: 0xffdf9a, ates2: 0xd8712c, dil: 0xffc774, dil2: 0xa84a1c, duman: 0xf2efe8, duman2: 0xb9b8b4, kiv: 0xffd58a, kiv2: 0xffa24a }, RENK = ZIPKIN_SEVIYELER.map(z => new THREE.Color(z.renkKod));
const CSS = `#av-ui{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;font-size:12px;color:#ece2cc;text-shadow:0 1px 3px #000,0 0 2px #000}
#av-ui>*{position:absolute;left:0;top:0;display:none}#av-ui svg{left:-44px;top:-44px;width:88px;height:88px}#wrap.av-imlec:not(.saldiri-imlec) canvas{cursor:pointer}
.av-plaka{opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}.av-plaka.acik{opacity:1;visibility:visible}
.ge-kutu.av .ge-ust{color:#f7edd6}.ge-kutu.av .ge-bar-dolgu{background:linear-gradient(180deg,#ffe6a0 0%,#dca238 40%,#93601a 84%,#573409 100%)}.ge-kutu.av.inci .ge-bar-dolgu{background:linear-gradient(180deg,#f2f9fc 0%,#8fb4c5 38%,#4c7386 84%,#223843 100%)}
.ge-kutu.av .ge-madalyon{background:radial-gradient(circle at 50% 34%,#57401a 0%,#170f05 100%)}.ge-kutu.av.inci .ge-madalyon{background:radial-gradient(circle at 50% 34%,#1f4c5f 0%,#081820 100%)}.ge-kutu.av .ge-madalyon svg{width:13px;height:13px}
.ge-kutu.av.kritik .ge-bar-dolgu{background:linear-gradient(180deg,#ffaa7a 0%,#e62e1e 40%,#8a120a 85%,#450704 100%)}`;

/** g: oyuncu durumu · mesh: gemi grubu · suru: canliSurusuKur · su(): kayıtlı patlama suyu (yüklenmediyse null) · de(yazı, sn): bildirim · odulVer({altin, inci, ad}): ödülün bir parçası
 *  yolla(tip, veri): sunucuya; çevrimdışıysa false döner · gorus(): kamera uzaklığı (m) */
export function avKur({ S: SAHNE, R: CIZ, C, kap, g, mesh, suru, fx, ses, sarsit, su, de, odulVer, yolla, gorus, harita, deniz }) {
  const S = { hal: 'serbest', takip: null /* sağ tıklanan balık */, t: 0, av: null, ger: 0, gor: 0, asiri: 0, tolerans: 0, d: 0, cd: 0, elle: false /* oyuncu suya tıkladı, dümen onda */, dar: false, asiliyor: false, yan: 1, no: -1, odul: null, verilen: 0, z: { x: 0, z: 0, x0: 0, z0: 0, x1: 0, z1: 0, t: 0, sure: 1, d: 1, k: 0 } };
  const R = Math.random, burun = { x: 0, z: 0 }, kanca = { x: 0, z: 0 }, ortada = { x: 0, z: 0 }, Yk = { x: 0, z: 0 }, Hk = { x: 0, z: 0 }, dumenP = { x: 0, z: 0 }, A = new THREE.Vector3(), B = new THREE.Vector3(), pr = new THREE.Vector3();
  let ip = null, isit = 0, pruva = 11, guverte = 4.4, borda = 7.5, sv = 0, zip = ZIPKIN_SEVIYELER[0], kiyi = null, YARI = 900, kare = 0, sar = 0, sonHarita = null, gic = null;
  const burunYaz = () => { burun.x = g.x + Math.cos(g.h) * pruva; burun.z = g.z - Math.sin(g.h) * pruva; return burun; };
  // Gövdenin burundan d metre gerisi; dönüşteki kıvrım çizimdekiyle aynı formül
  const govdeYer = (c, d, o) => { const r = d / c.olcek, b = c.egri * r * .5, s = 1 - b * b / 6; o.x = c.x - Math.cos(c.h - b) * d * s; o.z = c.z + Math.sin(c.h - b) * d * s; return o; };
  const boyu = c => c.K.boy / c.K.oran * c.olcek, hizAyarla = (c, v) => { c.hiz = v / (c.K.klip.suz.v * c.olcek); }, adi = c => `${boySinifi(c.bilgi.olcek).ad} ${c.canli.ad}`;
  const parca = (x, z, guc) => su()?.parca(x, z, guc);

  // ---- Geminin ölçüsü: zıpkın pruvadan çıkar, av bordaya yanaşır ----
  function gemiOlc() {
    const ters = new THREE.Matrix4(), m = new THREE.Matrix4(), k = new THREE.Box3(), t = new THREE.Box3(); mesh.updateMatrixWorld(true); ters.copy(mesh.matrixWorld).invert();
    mesh.traverse(q => { if (!q.isMesh || !q.visible || q.isSprite || q.material?.depthWrite === false) return; const u = q.geometry; if (!u.boundingBox) u.computeBoundingBox(); t.copy(u.boundingBox).applyMatrix4(m.multiplyMatrices(ters, q.matrixWorld)); if (t.max.x - t.min.x < 60) k.union(t); });
    const o = mesh.scale.x || 1, L = k.isEmpty() ? 26 : (k.max.x - k.min.x); guverte = 4.4; pruva = kis(L * .4, 7, 13 * Math.max(1, g.gemiOlcek || 1) / o); borda = kis((g.gemiOlcek || 1) * 7.5, 6.5, 11);
  }
  const uc = () => A.set(pruva, guverte, 0).applyMatrix4(mesh.matrixWorld);

  // ---- Sağ tık ----
  function sec(x, z) { // gösterilen yerdeki balık
    if (!ip) return null;
    if (S.hal === 'halat') { const p = govdeYer(S.av, boyu(S.av) * .4, ortada); return Math.hypot(p.x - x, p.z - z) < 26 ? S.av : null; }
    if (S.hal !== 'serbest' && S.hal !== 'ucuyor') return null;
    let iyi = null, m = 1e9; for (const c of suru.hepsi) { if (c.yok || c.mesgul || !c.gorunur) continue; const L = boyu(c), p = govdeYer(c, L * .45, ortada), d = Math.hypot(p.x - x, p.z - z); if (d < Math.min(25, 13 + L * .4) && d < m) { m = d; iyi = c; } } return iyi;
  }
  /** Balığa gelen sağ tık avı başlatır ya da sürdürür. Döndürür: balık ya da null. */
  function sagTik(x, z) {
    const c = sec(x, z); if (!c) return null; if (S.takip !== c && S.hal === 'serbest') { gemiOlc(); de(`${adi(c)}. Gemi yanaşıyor.`, 2); } if (S.hal !== 'ucuyor' || !S.takip) hedefAl(c); S.elle = false; return c;
  }
  const hedefAl = c => { if (S.takip) S.takip.secili = false; S.takip = c; if (c) { c.secili = true; c.derin = false; } };
  /** Suya sağ tık: dümen oyuncuda. Halat bağlıysa zorlanana dek; değilse av bırakılır. */
  function suyaTik() { if (S.hal === 'halat') S.elle = true; else if (S.hal === 'serbest') hedefAl(null); }
  /** Karede bir, gemi sürülmeden önce. Gemi avı izliyorsa gidilecek yer döner, yoksa null. g.avHizC gemiyi yavaşlatır. */
  function dumen(tus, yolda) {
    g.avHizC = 1; if (!S.takip) return null; const F = Math.min(1, S.ger), c = S.takip;
    if (S.hal === 'halat' && S.elle) { if (tus || yolda && F < AV.don) return null; S.elle = false; }
    if (S.hal !== 'serbest' && S.hal !== 'ucuyor' && S.hal !== 'halat') return null;
    const g0 = S.hal === 'halat' ? 14 : 0; dumenP.x = c.x - Math.cos(c.h) * g0; dumenP.z = c.z + Math.sin(c.h) * g0;
    g.avHizC = kis((1 - AV.agirlik * F) * (S.hal === 'ucuyor' ? .55 : S.hal === 'halat' ? kis((S.d - AV.ara) / 16, .16, 1) : S.dar ? .12 : 1), .1, 1); return dumenP;
  }
  function takipEt() { // menzile girince zıpkını tayfa atar
    const c = S.takip; S.dar = false; if (!c || S.hal !== 'serbest') return; if (c.yok || c.mesgul) { hedefAl(null); de('Balık gitti.', 1.6); return; }
    if (S.cd > 0 || c.dy < -3) return; burunYaz(); const p = govdeYer(c, boyu(c) * .38, ortada), dx = p.x - burun.x, dz = p.z - burun.z; if (Math.hypot(dx, dz) < zip.menzil * AV.atis) { if (Math.abs(fark(Math.atan2(-dz, dx) - g.h)) < AV.aci) at(c); else S.dar = true; } // balık yanda ya da arkada: gemi yavaşlayıp burnunu çevirir
  }

  // ---- Zıpkın ----
  function at(c) {
    const u = S.z, p = govdeYer(c, boyu(c) * .38, ortada); u.x0 = u.x = burun.x; u.z0 = u.z = burun.z; u.x1 = p.x; u.z1 = p.z; u.t = u.k = 0; u.d = Math.hypot(p.x - burun.x, p.z - burun.z); u.sure = Math.max(.22, u.d / AV.ucus); S.hal = 'ucuyor'; const d = deniz(); if (d) su()?.renk?.(d.koyu, d.acik); ses.zipkin(); ses.top?.(.35); ip.basla(uc()); EF.at();
  }
  function vurulan(x, z) { let iyi = null, m = 1; for (const c of suru.hepsi) { if (c.yok || c.mesgul || c.dy < -4) continue; const L = boyu(c), cx = Math.cos(c.h), cz = -Math.sin(c.h), d = kis(-((x - c.x) * cx + (z - c.z) * cz), L * .06, L * .72), p = govdeYer(c, d, kanca), k = Math.hypot(p.x - x, p.z - z) / (AV.pay * Math.sqrt(L / 19)); if (k < m) { m = k; iyi = c; iyi._d = d; } } return iyi; }
  function ucus(dt) {
    const u = S.z; u.t += dt; if (S.takip) { const p = govdeYer(S.takip, boyu(S.takip) * .38, ortada); u.x1 = p.x; u.z1 = p.z; } const k = u.k = Math.min(1, u.t / u.sure); u.x = u.x0 + (u.x1 - u.x0) * k; u.z = u.z0 + (u.z1 - u.z0) * k; const c = k > .86 || k === 1 ? vurulan(u.x, u.z) : null;
    if (c) {
      const L = boyu(c); c.kanca = kis(c._d, L * .24, L * .56); c.zipkinli = true; c.zipSv = sv; c.avim = true; c.boyO = L / 19; c.sinif = boySinifi(c.bilgi.olcek); c.guc = 100; c.asT = .35; /* canı yanınca hemen atılır */ c.sicradi = 0; c.faz = R() * 6.283; c.kacYon = R() < .5 ? 1 : -1; hedefAl(c); S.av = c; S.no = c.no; S.hal = 'halat'; S.t = S.asiri = S.gor = 0; S.elle = false; govdeYer(c, c.kanca, kanca); S.d = Math.hypot(kanca.x - burun.x, kanca.z - burun.z); S.tolerans = Math.max(0, S.d + 8 - HALAT[sv]);
      S.agda = !!yolla('av_vur', { no: c.no, t: Date.now() / 1000 }); EF.g = 0; EF.k = .5; EF.sapla(c); ses.sicrama(1.1, true); ses.isabet(.7, true); sarsit(1.3, .3); de(`${adi(c)}! Zıpkın saplandı.`, 2);
    } else if (k === 1) { S.hal = 'serbest'; S.cd = AV.bekleme; parca(u.x1, u.z1, .8); ses.sicrama(.8, true); ip.kopar(); de('Iskaladı, tayfa yeniden atacak.', 1.6); }
  }

  // ---- Takip: balık kaçar, halat kopmadan peşinde kalırsan süre dolunca yorulur ----
  const acik = (x, z) => Math.min(kiyi(x, z), YARI - 26 - Math.max(Math.abs(x), Math.abs(z)));
  function suya(c, h) { // önü karaysa en yakın açık yöne kaçar
    const bak = a => Math.min(acik(c.x + Math.cos(a) * 24, c.z - Math.sin(a) * 24), acik(c.x + Math.cos(a) * 52, c.z - Math.sin(a) * 52)); let iyi = h, m = bak(h); if (m > AV.kiyi) return h;
    for (let i = 1; i < 8; i++) for (let q = 0; q < 2; q++) { const y = q ? -c.kacYon : c.kacYon, a = h + y * i * .4, d = bak(a); if (d > AV.kiyi) { c.kacYon = y; return a; } if (d > m) { m = d; iyi = a; } } return iyi;
  }
  function bogus(dt) {
    const c = S.av, K = c.K, N = c.sinif; S.t += dt; burunYaz(); govdeYer(c, c.kanca, kanca); S.tolerans = Math.max(0, S.tolerans - dt * 5); // uzaktan saplanan zıpkında yetişmek için kısa süre pay
    const dx = kanca.x - burun.x, dz = kanca.z - burun.z, d = S.d = Math.hypot(dx, dz) || 1, F = Math.max(0, d - AV.rahat) / (HALAT[sv] + S.tolerans - AV.rahat), ux = dx / d, uz = dz / d, agir = Math.sqrt(c.boyO), kayitta = c.ad !== 'suz', suda = !kayitta || c.kt > c.klip.donT;
    S.ger = F; S.asiliyor = kayitta && !suda; const G = F * F * Math.min(1.1, F); g.recoilRollV += Math.sin(Math.atan2(-uz, ux) - g.h) * -Math.min(1, F) * (S.asiliyor ? 2.6 : 1.5) * dt;
    if (suda) { const cB = 9 / agir * G * dt; c.x -= ux * cB; c.z -= uz * cB; } // halat balığı gemiye çeker; su üstündeki hayvan yerinden oynatılmaz (kayıtlı suyu altında kalmalı)
    c.guc -= 100 / (N.sure * SURE_C[sv]) * dt; if (F >= 1) S.asiri += dt; else S.asiri = Math.max(0, S.asiri - dt * 1.5);
    if (S.asiri > AV.kopma) { birak(); g.recoilPitchV += .9; ses.isabet(1.2, true); sarsit(1.6, .35); de('Halat koptu. Balık zıpkınla birlikte kaçtı.', 3.2); return; }
    if (c.guc <= 0) { c.guc = 0; if (suda) { S.hal = 'cekiliyor'; S.t = 0; S.odul = null; S.verilen = 0; hedefAl(null); K.yuzdur(c); S.yan = .12 * Math.sin(g.h) + .56 * Math.cos(g.h) > 0 ? -1 : 1; /* kameraya bakan borda: av geminin arkasında kalmasın */ if (!S.agda || !yolla('av_bitti', { no: c.no })) S.odul = avOdulu(harita(), c.bilgi); de('Yoruldu, tayfa çekiyor.', 2.4); return; } }
    if (!kayitta) { // balık gemiden uzağa, savrularak kaçar; arada düzelir ve atılır
      const kac = Math.atan2(-dz, dx), yor = (1 - .28 * (1 - c.guc / 100)) * (S.elle ? 1 : 1 - .8 * yum(.7, 1, F)); /* gemi peşindeyken halat balığı yavaşlatır: yavaş gemi de avlar */ c.faz += dt; hizAyarla(c, N.hiz * yor); c.yik = kis(-Math.sin(kac - c.h) * F * .5, -.5, .5);
      if (c.istek) c.hedefH = c.h;
      else { c.hedefH = suya(c, kac + Math.sin(c.faz * 1.15) * N.savrulma); c.hedefY = K.sirt * (1 + Math.sin(c.faz * 1.7) * .2); if ((c.asT -= dt) < 0 && c.guc > 10) { c.asT = N.asil * (.8 + R() * .5); const s = c.guc < 62 && !c.sicradi || c.guc < 30 && c.sicradi === 1 && c.bilgi.olcek > .9, ad = s ? 'sicra' : K.klip.hucum ? 'hucum' : 'yunus', L = K.klip[ad].duz * c.olcek / K.oran + 16; if (acik(c.x + Math.cos(c.h) * L, c.z - Math.sin(c.h) * L) > 14) { c.hedefH = c.h; if (s) c.sicradi++; K.yap(c, ad); } } }
    } else { c.yik = 0; c.hiz = Math.max(c.hiz, (c.bilgi.olcek > 1.2 ? 1.48 : 1.27) / Math.sqrt(c.olcek)); }
  }

  // ---- Yorulan balık bordaya çekilir; ödül çekilirken gelir, sonra tayfa altından içeri alır ----
  function cek(dt) {
    const c = S.av, on = boyu(c) * .46, al = S.hal === 'aliniyor'; S.t += dt; burunYaz(); c.yik += (-S.yan * 1.15 - c.yik) * Math.min(1, dt * .9); const k = al ? yum(AV.bordada, AV.bordada + 1.7, S.t) : 0, uzak = (borda + 2.2 * c.boyO) * (1 - k), derin = (2.6 - 13 * k) * .5 / c.olcek;
    c.hedefH = c.h; c.don = 0; c.h += fark(g.h - c.h) * Math.min(1, dt * 1.8); c.egri *= Math.exp(-dt * 2); hizAyarla(c, 3.2); const e = 3.2 * dt; // çizimdeki kendi ilerlemesi geri alınır, yalnız kuyruğu oynar
    const px = g.x + Math.cos(g.h) * on - Math.sin(g.h) * S.yan * uzak, pz = g.z - Math.sin(g.h) * on - Math.cos(g.h) * S.yan * uzak, ax = px - c.x, az = pz - c.z, m = Math.hypot(ax, az), hiz = al ? 60 + (g.v || 0) : (g.v || 0) * Math.min(1, S.t) + m / Math.max(.25, AV.cekme - S.t), q = Math.min(1, hiz * dt / Math.max(m, .001));
    c.x += ax * q - Math.cos(c.h) * e; c.z += az * q + Math.sin(c.h) * e; c.dy += (derin - c.dy) * Math.min(1, dt * (al ? 3 : 1.4)); c.hedefY = c.dy; c.egim = 0; govdeYer(c, c.kanca, kanca); S.d = Math.hypot(kanca.x - burun.x, kanca.z - burun.z); S.ger = al ? .1 : .5;
    if (S.odul) { const T = S.odul.altin || S.odul.inci, n = Math.min(3, T); while (S.verilen < n && (al || S.t > AV.cekme * (.25 + .3 * S.verilen))) pay(n, T); }
    if (!al && S.t >= AV.cekme) { S.hal = 'aliniyor'; S.t = 0; } else if (al && S.t > AV.bordada && ip.acik && !ip.koptu) ip.gizle();
    if (al && S.t > AV.bordada + 1.75 && (S.odul || S.t > 6)) { suru.durum({ no: c.no, hal: 'yok', sn: AV_YOK }); bitir(); }
  }
  function pay(n, T) { const i = S.verilen++, x = Math.round(T * (i + 1) / n) - Math.round(T * i / n); odulVer({ altin: S.odul.altin ? x : 0, inci: S.odul.altin ? 0 : x, ad: S.av.canli.ad, ilk: i === 0 }); }
  function kalanOdul() { if (S.odul) { const T = S.odul.altin || S.odul.inci, n = Math.min(3, T); while (S.verilen < n) pay(n, T); } } // harita değişir ya da gemi batarsa hak edilen ödül kaybolmaz
  function bitir() { gicirtiDurdur(); const c = S.av; if (c) { c.avim = c.zipkinli = false; c.yik = 0; } hedefAl(null); S.av = S.odul = null; S.hal = 'serbest'; S.cd = .6; S.ger = S.gor = 0; S.asiliyor = S.elle = false; g.avHizC = 1; }
  /** Halat kopar, balık dalıp sürüsüne döner. haber: sunucuya söylensin mi */
  function birak(haber = true) { if (S.hal === 'halat') { const c = S.av; if (haber && S.agda) yolla('av_kac', { no: c.no }); ip.kopar(); bitir(); c.zipkinli = true; c.kacis = 4.5; } else if (S.hal === 'ucuyor' || S.hal === 'serbest') { if (S.hal === 'ucuyor') ip.kopar(); hedefAl(null); S.hal = 'serbest'; } }
  function sifirla() { kalanOdul(); if (S.hal === 'halat' && S.agda) yolla('av_kac', { no: S.no }); const c = S.av, bitti = S.hal === 'cekiliyor' || S.hal === 'aliniyor'; bitir(); if (c && bitti) suru.durum({ no: c.no, hal: 'yok', sn: AV_YOK }); /* ödülü verildi, denizde kalmaz */ else if (c) c.kacis = 3; ip?.gizle(); ip?.zipkinSil(); ip?.halka(false, 1, 0, 0, 0, 1); }

  // ---- Avın suyu ve dumanı. Yeni çizim yok: duman ve damla oyunun ortak havuzundan, sıçrama kayıtlı sudan ----
  const damla = (x, y, z, vx, vy, vz, s = .3, L = .7) => fx.puf2({ x, y, z, vx, vy, vz, c: 0xf4fdff, c2: 0xa9d9e4, s, s2: s * .6, L, g: 1.2, o: .9, egri: 0 });
  const duman = (x, y, z, vx, vy, vz, s, s2, L, op) => fx.puf2({ x, y, z, vx, vy, vz, tile: 4, c: 0xf4f1ea, c2: 0xaeb4b6, s, s2, L, o: op, rot: R() * 6.28, vr: (R() - .5) * .8, egri: 0 });
  const EF = {
    at() { // baş topu: kısa alev, beyaz barut dumanı, geri tepme
      const u = S.z, m = Math.hypot(u.x1 - A.x, u.z1 - A.z) || 1, dx = (u.x1 - A.x) / m, dz = (u.z1 - A.z) / m, gx = Math.cos(g.h) * g.v, gz = -Math.sin(g.h) * g.v; fx.namlu(A, dx, dz, false, gx, gz, .9, false, false, BARUT);
      for (let i = 0; i < 9; i++) { const a = (R() - .5) * .8, c = Math.cos(a), n = Math.sin(a), q = 5 + R() * 15; duman(A.x + dx * 1.4, A.y + .2, A.z + dz * 1.4, gx * .5 + (dx * c - dz * n) * q, .5 + R() * 2, gz * .5 + (dz * c + dx * n) * q, 1.1 + R(), 4.2 + R() * 3.4, 1.1 + R() * .9, .62); }
      g.recoilPitchV += .55; sarsit(.7, .18); ip.yarik(A, { x: u.x1, z: u.z1 }, u.d / u.sure);
    },
    ucus(dt) { // alçaktan geçen demir suyu iki yana savurur
      const u = S.z, k = u.k || 0, m = Math.hypot(u.x1 - u.x0, u.z1 - u.z0) || 1, dx = (u.x1 - u.x0) / m, dz = (u.z1 - u.z0) / m; ip.yarikHedef({ x: u.x0, z: u.z0 }, { x: u.x1, z: u.z1 }); if (k < .16) return;
      for (let i = 0, n = dt * 260; i < n; i++) { const y = i % 2 ? 1 : -1, v = 3 + R() * 7, b = R() * AV.ucus * dt; damla(u.x - dx * b, .5, u.z - dz * b, -dz * y * v + dx * 9, 4 + R() * 7.5, dx * y * v + dz * 9, .26 + R() * .3, .5 + R() * .35); }
      if (R() < dt * 40) fx.puf2({ x: u.x, y: .7, z: u.z, vx: dx * 6, vy: 1.6, vz: dz * 6, c: 0xe9f7fb, c2: 0xbfdde6, s: 1.2, s2: 4.4, L: .55, o: .34, egri: 1 });
      if (sv > 1) fx.puf2({ x: u.x, y: B.y, z: u.z, c: RENK[sv].getHex(), s: 1.5, s2: .3, L: .24, o: .5, add: true, egri: 0 });
    },
    sapla(c) { const { x, z } = kanca, n = Math.sqrt(c.boyO); parca(x, z, .95 * n); parca(x + (R() - .5) * 4, z + (R() - .5) * 4, .5); for (let i = 0; i < 22; i++) { const a = R() * 6.283, v = 3 + R() * 9; damla(x, .8, z, Math.cos(a) * v, 9 + R() * 13, Math.sin(a) * v, .3 + R() * .4, .8 + R() * .6); } g.recoilPitchV -= .5; },
    cirp(c, dt) { // canı yanan hayvan kuyruğuyla suyu döver, gerilen halat suyunu silker
      if (c.ad === 'suz' && c.y > -2.2) for (let i = R() < dt * 34 ? 2 : 0; i--;) { const L = boyu(c), p = govdeYer(c, L * (.14 + R() * .22), Yk), y = i * 2 - 1, nx = Math.sin(c.h) * y, nz = Math.cos(c.h) * y, v = 2 + R() * 5; damla(p.x + nx * L * .07, .6, p.z + nz * L * .07, nx * v, 3 + R() * 5, nz * v, .22 + R() * .24, .55); }
      if ((EF.k -= dt * (c.ad === 'suz' ? 1 : .35)) < 0) { EF.k = .26 + R() * .3; const L = boyu(c), p = govdeYer(c, L * (.72 + R() * .2), Yk), y = R() < .5 ? 1 : -1; parca(p.x, p.z, (.24 + R() * .2) * Math.sqrt(c.boyO)); for (let i = 0; i < 7; i++) damla(p.x, .6, p.z, -Math.sin(c.h) * y * (2 + R() * 7) + (R() - .5) * 4, 5 + R() * 9, -Math.cos(c.h) * y * (2 + R() * 7) + (R() - .5) * 4, .26 + R() * .34, .6 + R() * .5); if (c.gorunur && R() < .4) ses.sicrama(.45, true); }
      const h = (S.gor - EF.g) / Math.max(dt, .004); EF.g = S.gor; if (h > 1.1 && EF.s < 0) { EF.s = .5; for (let i = 0; i < 26; i++) { const u = .12 + .82 * R(); damla(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u, (R() - .5) * 5, 1 + R() * 3, (R() - .5) * 5, .2 + R() * .2, .55 + R() * .3); } } EF.s -= dt;
      if (R() < dt * 16) { const u = .3 + .66 * R(); damla(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u, 0, 0, 0, .2, .5); } g.recoilPitchV -= S.gor * (S.asiliyor ? 1.5 : .55) * dt; // pruva balığa doğru basar
    },
    cek(c, dt) { if ((EF.k -= dt) > 0) return; const al = S.hal === 'aliniyor'; EF.k = al ? .8 + R() * .6 : .38 + R() * .3; const p = govdeYer(c, boyu(c) * (R() < .5 ? .1 : .8), Yk); parca(p.x, p.z, al ? .3 : .5); },
    k: 0, g: 0, s: 0
  };
  // Halatın gıcırtısı: gerildikçe sıklaşır (kayıt yok, hafif sentez)
  function gicirtiDurdur() { if (!gic) return; try { gic.s.stop(); } catch (_) {} try { gic.s.disconnect(); gic.f.disconnect(); gic.v.disconnect(); } catch (_) {} gic = null; }
  function gicirti(F) { if (!gic) { if (F < .4) return; const b = ses.baglamAl(); if (!b) return; const c = b.ctx, s = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(); s.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 5; v.gain.value = 0; s.connect(f).connect(v).connect(b.hedef); s.start(); gic = { c, s, f, v, t: 0 }; } const k = kis((F - .5) / .5, 0, 1), t = gic.c.currentTime; if (k && t > gic.t) { gic.t = t + .34 - .24 * k + R() * .1; const h = 62 + 60 * k + R() * 14; gic.s.frequency.setValueAtTime(h, t); gic.s.frequency.exponentialRampToValueAtTime(h * .72, t + .09); gic.f.frequency.setValueAtTime(380 + 420 * k, t); gic.v.gain.cancelScheduledValues(t); gic.v.gain.setValueAtTime(0, t); gic.v.gain.linearRampToValueAtTime(.05 + .20 * k, t + .012); gic.v.gain.exponentialRampToValueAtTime(.0008, t + .10 + .06 * k); gic.v.gain.setValueAtTime(0, t + .18); } }

  // ---- Ekran: kalan süre balığın üstünde, tehlikede halat yayı geminin çevresinde ----
  const ui = document.createElement('div'); ui.id = 'av-ui'; ui.innerHTML = `<style>${CSS}</style><svg viewBox="0 0 88 88"><path d="M16 66A36 36 0 1 1 72 66" fill="none" stroke="#0b0e10" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/><path d="M16 66A36 36 0 1 1 72 66" fill="none" stroke="#d9b765" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="0 200"/></svg>`; kap.append(ui);
  // Balığın barı gemilerin can barıyla aynı plaka (index.html, V2 Can Barı): madalyonda vereceği ödül, barda kalan süre
  const uP = document.createElement('div'); uP.className = 'gemi-etiket av-plaka'; uP.innerHTML = '<div class="ge-kutu av"><div class="ge-ust"><span class="ge-ad"></span></div><div class="ge-bar-satir"><div class="ge-madalyon"></div><div class="ge-bar-cerceve"><div class="ge-bar"><div class="ge-bar-iz"></div><div class="ge-bar-dolgu uc"></div><div class="ge-bar-seg"></div><div class="ge-bar-flas"></div></div><span class="ge-hp-yazi"></span></div><div class="ge-percin"></div></div></div>'; (document.getElementById('isim-katman') || ui).append(uP);
  const [uKutu, uAd, uMad, uIz, uDolgu, uFlas, uYazi] = ['kutu', 'ad', 'madalyon', 'bar-iz', 'bar-dolgu', 'bar-flas', 'hp-yazi'].map(k => uP.querySelector('.ge-' + k)), uYay = ui.querySelector('svg'), uYayC = uYay.lastChild; let uAcik = false, uSon = '', uK = false, uIzV = 1, uBoy = 0;
  let kapW = kap.clientWidth || innerWidth, kapH = kap.clientHeight || innerHeight;
  const kapOlc = () => { kapW = kap.clientWidth || innerWidth; kapH = kap.clientHeight || innerHeight; };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(kapOlc).observe(kap); else addEventListener('resize', kapOlc);
  const ekran = (x, y, z) => { pr.set(x, y, z).project(C); pr.x = (pr.x * .5 + .5) * kapW; pr.y = (-pr.y * .5 + .5) * kapH; return pr; };
  function plakaAc(c) { // yeni av: ad, ödül madalyonu, zıpkının vurduğu an gemi vurulmuş gibi parlar
    const inci = c.canli.odul === 'inci'; uKutu.className = `ge-kutu av${inci ? ' inci' : ''}`; uAd.textContent = adi(c).toLocaleUpperCase('tr-TR'); uMad.innerHTML = inci ? INCI_SVG : ALTIN_SVG; uK = false; uIzV = 1; uBoy = 0; uSon = '';
  }
  function arayuz(dt) {
    const bg = S.hal === 'halat', c = S.av; if (bg !== uAcik) { uAcik = bg; uP.classList.toggle('acik', bg); uYay.style.display = bg ? 'block' : 'none'; if (bg) plakaAc(c); } if (!c || !bg && !(S.hal === 'cekiliyor' && S.t < .3)) return;
    const v = c.guc / 100, y = `${Math.ceil(v * c.sinif.sure * SURE_C[sv])} sn`, p = 1 - S.t / .3, L = boyu(c);
    // Bar balığa binmez: burnu, kuyruğu ve sırtından hangisi ekranda en yukarıdaysa onun üstünde durur
    govdeYer(c, L * .45, Hk); const u0 = ekran(c.x, Math.max(0, c.y), c.z).y, sag = govdeYer(c, L * .95, Yk), u1 = ekran(sag.x, Math.max(0, c.y), sag.z).y, o = ekran(Hk.x, Math.max(0, c.y), Hk.z), en = L * .11 * kapH / gorus(), h = o.y - Math.min(u0, u1, o.y) + en + 10; uBoy += (h - uBoy) * (uBoy ? Math.min(1, dt * 5) : 1);
    uP.style.transform = `translate3d(${o.x.toFixed(1)}px,${(o.y - uBoy).toFixed(1)}px,0)`;
    if (y !== uSon) uYazi.textContent = uSon = y; uIzV += (v - uIzV) * Math.min(1, dt * 2.6); uDolgu.style.transform = `scaleX(${v.toFixed(4)})`; uDolgu.style.setProperty('--uc-ters', (1 / Math.max(.06, v)).toFixed(3)); uIz.style.transform = `scaleX(${Math.max(v, uIzV).toFixed(4)})`; uFlas.style.opacity = bg && p > 0 ? p.toFixed(2) : 0; uKutu.classList.toggle('darbe', bg && S.t < .15);
    if (v <= .26 !== uK) { uK = !uK; uKutu.classList.toggle('kritik', uK); } if (!bg) return;
    const F = S.ger, q = ekran(g.x, 3, g.z); uYay.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; uYay.style.opacity = kis((F - .7) / .1, 0, 1).toFixed(2); uYayC.setAttribute('stroke-dasharray', `${(Math.min(1, F) * 100).toFixed(1)} 200`); uYayC.setAttribute('stroke', F > .82 ? '#e2683c' : '#e6a94e');
  }
  function saplilar() { // sırtında zıpkın taşıyan balıklar: saplı olan ve kaçan
    ip.zipkinSil(); if (S.hal === 'ucuyor') { const u = S.z, k = u.k || 0, y = Math.max(.75, A.y * Math.pow(1 - k, 2.6) + .75 * k), eg = -A.y * 2.6 * Math.pow(1 - k, 1.6) * .7; ip.zipkinYaz(u.x, y, u.z, u.x1 - u.x0, eg - (k > .85 ? 5 : 0), u.z1 - u.z0, RENK[sv], 1.35, u.t * 16); const m = u.d || 1; B.set(u.x - (u.x1 - u.x0) / m * 4.6, y + .3, u.z - (u.z1 - u.z0) / m * 4.6); }
    for (const c of suru.hepsi) if (c.zipkinli && c.gorunur) { const s = c === S.av, p = govdeYer(c, c.kanca, Yk), y = Math.max(-1.6, c.y - 1.1 * c.boyO - (c.ad === 'suz' ? 1.2 : 0)), ex = s ? burun.x - p.x : -Math.cos(c.h) * 8, ez = s ? burun.z - p.z : Math.sin(c.h) * 8, m = Math.hypot(ex, ez) || 1, e = .82, ux = ex / m * e, uz = ez / m * e, uy = .62; ip.zipkinYaz(p.x + ux * 1.5, y + uy * 1.5, p.z + uz * 1.5, -ux, -uy, -uz, RENK[c.zipSv || 0]); if (s) B.set(p.x + ux * 5.2, y + uy * 5.2, p.z + uz * 5.2); }
  }

  return {
    S, sagTik, sec, suyaTik, dumen, birak, sifirla,
    /** Haritanın balıkları yüklenince bir kez: halat ve zıpkın kurulur, görüş dışında çizilip ısıtılır; ilk atışta takılma olmaz. */
    async hazirla() {
      if (ip) return; ip = halatKur(SAHNE, dalga); const zm = ip.meshler[1], d = new THREE.InstancedMesh(zm.geometry, zm.customDepthMaterial, 1), G = new THREE.Group(); d.frustumCulled = false; G.add(d); SAHNE.add(G); ip.isitma(true);
      await CIZ.compileAsync(SAHNE, C).catch(() => {}); SAHNE.remove(G); d.dispose(); isit = 3;
    },
    /** Karede bir, canliSurusu.guncelle'den önce: kurallar. */
    adim(dt) {
      const h = harita(); if (h !== sonHarita) { if (sonHarita) { S.av = null; sifirla(); } sonHarita = h; kiyi = haritaKiyiTestiAl(h).mesafe; YARI = HARITALAR[h]?.yaricap || 900; }
      if (!ip || S.hal === 'serbest' && !S.takip) { S.cd = Math.max(0, S.cd - dt); return; } if (g.hp <= 0 || g.baskinda) { sifirla(); return; } dt = Math.min(dt, .05); S.cd = Math.max(0, S.cd - dt);
      if (S.hal === 'serbest') { const i = ZIPKIN_SEVIYELER.findIndex(z => z.menzil === g.zipkinMenzil); sv = Math.max(0, i); zip = ZIPKIN_SEVIYELER[sv]; takipEt(); } else if (S.hal === 'ucuyor') { burunYaz(); ucus(dt); } else if (S.hal === 'halat') bogus(dt); else cek(dt); burunYaz();
    },
    /** Karede bir, canliSurusu.guncelle'den sonra: halat, zıpkın, su, yazı. fare: imlecin denizdeki yeri */
    ciz(dt, T, fare) {
      if (!ip) return; kare++; if (isit > 0) { if (--isit === 0) ip.isitma(false); return; }
      if (kare % 6 === 0) kap.classList.toggle('av-imlec', !!fare && !!sec(fare.x, fare.z));
      const bos = S.hal === 'serbest'; if (bos && !S.takip && !ip.acik && !ip.koptu && !suru.hepsi.some(c => c.zipkinli)) { if (ip.meshler[1].count) ip.zipkinSil(); ip.yarikAdim(dt); if (ip.meshler[2].visible) ip.halka(false, dt, T, 0, 0, 1); if (uAcik) arayuz(dt); return; }
      mesh.updateWorldMatrix(true, false); uc(); saplilar(); const bogusur = S.hal === 'halat', cekilir = S.hal === 'cekiliyor' || S.hal === 'aliniyor'; S.gor += ((bogusur ? kis((S.d - 12) / 20, .1, 1) : 0) - S.gor) * Math.min(1, dt * 5); // halatın göze görünen gerginliği
      if (S.hal === 'ucuyor') EF.ucus(dt); else if (bogusur) EF.cirp(S.av, dt); else if (cekilir) EF.cek(S.av, dt);
      ip.yarikAdim(dt); ip.guncelle(dt, T, A, B, S.hal === 'ucuyor' ? Math.hypot(B.x - A.x, B.z - A.z) * 1.05 + 1 : bogusur ? Math.max(S.d * 1.01, 14) : S.d * 1.02 + .6, bogusur ? S.ger : 0, bogusur ? S.gor : cekilir ? .5 : 0, S.hal === 'ucuyor');
      { const c = bogusur ? S.av : S.takip; if (c) govdeYer(c, boyu(c) * .45, Hk); ip.halka(!!c && !bogusur, dt, T, Hk.x, Hk.z, c ? boyu(c) * .62 : 1); }
      if (S.asiliyor && S.ger > .5 && (sar -= dt) < 0) { sar = .35; sarsit(.5 + S.ger * .7, .3); } arayuz(dt); gicirti(bogusur ? S.ger : 0);
    },
    /** Sunucudan: avın ödülü { no, altin, inci } */
    odulGeldi(m) { if (!m) return; const o = { altin: Math.max(0, m.altin | 0), inci: Math.max(0, m.inci | 0) }; if ((S.hal === 'cekiliyor' || S.hal === 'aliniyor') && S.no === m.no && !S.odul) S.odul = o; else if (o.altin || o.inci) odulVer({ ...o, ad: m.ad, ilk: true }); },
    /** Sunucu avı kabul etmedi: balık başkasında ya da çoktan gitti */
    red(m) { if (S.no !== m?.no || S.hal === 'serbest' || S.hal === 'ucuyor') return; if (S.hal === 'halat') { birak(false); de('Bu balık başka kaptanın avı.', 2.4); } else { const c = S.av; bitir(); c.kacis = 3; ip.kopar(); de('Balık son anda kurtuldu.', 2.4); } }
  };
}
