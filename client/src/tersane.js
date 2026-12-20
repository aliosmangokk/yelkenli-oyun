import { seviyeGerek, rutbeAdi, aktifHaritaAl, OYUN_MAX_SEVIYE } from '../../shared/sim.js';
import { ozellikAcikMi, ozellikGerekSeviye, kilitMesaji } from '../../shared/ilerleme.js';
import { HARITA_PARCALARI } from '../../shared/haritalar.js';
import { KUZEY_GOREV_SABLON, sureBicimle } from '../../shared/kuzeyIcerik.js';
import { aktifIhaleSlotlariAl, ihaleHaracDagit } from '../../shared/faz2Ekonomi.js';
import { filoVergiAyir } from '../../shared/filo.js';
import { muhurluSiseleriTemizle, filoAdalariVarsayilan, filoAdalariTemizle } from '../../shared/haritaCanlilik.js';
import { MAP1_GOREV_SABLON } from '../../shared/map1Gorevler.js';
import { SANTORINI_GOREV_SABLON, RUH_GOREV_SABLON } from '../../shared/ruhVeSantoriniGorevler.js';
import { OZELLIK_SLOT_SAYISI, ozellikSlotlariDogrula, ozellikBul } from '../../shared/ozellikler.js';
import { kaptanStat } from '../../shared/kaptanKartlari.js';
import { kartSistemiVarsayilan, kartSistemiTemizle } from './kaptanKart/oyunBagla.js';
import {
  barutImg, kilitZincirImg, guverteAhsapImg, guverteInciImg, GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, GUVERTE_KADEMELER, guverteBonusHesapla, guverteCanlariDuzelt, TOP_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI, FLOAT_KADEMELER, FLOAT_SIRA,
  esyaIkonSVG, topOlustur, zipkinUret, elitGemiyeSahipMi, elitYelkenTamMi, elitYelkenSiraAcikMi
} from './envanter.js';
import { YELKEN_GORSEL_URL, GOVDE_PALETLERI } from './render/gemi.js';
import demirGulleImg from './assets/hud/demir.webp';
import karGulleImg from './assets/hud/kar.webp';
import mayinIkonImg from './assets/hud/mayin.webp';
import { aoeMiniBakiyeHTML, paraMetinHTML } from './paraIkon.js';

// Sade & Heybetli Tersane / Mağaza [B]:
// 4 net sekme: GEMİLER (Heybetli 3D Vitrin) · YELKENLER (500 İnci Float Paketleri) · TOPLAR · İKMAL & SATIŞ
// Açık Artırma, Kendi Eşyanı Satışa Koy, Görevler ve Liderlik tamamen kaldırıldı.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';

export function profilKur({ bildir, sesSeviye }) {
  let p = {
    ad: 'Kaptan',
    altin: 450,
    inci: 0,
    ruhKristal: 0,
    seviye: 1,
    xp: 0,
    batirilan: 0,
    pvpBatirilan: 0,
    kralKatiliPuan: 0,
    kralKatiliSikke: 0,
    enIyiPvpSeri: 0,
    kirilanLiderSayisi: 0,
    sahipRozetler: [],
    seciliRozet: '',
    sahipCellatYelken: false,
    korsanNami: 0,
    aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0 },
    aileItibar: { lotus: 0, kizilbas: 0 }, // İki yönlü itibar (-1000..+1000): +1000 dost kale & cephaneci; <50 ateşkes!
    demirciHar: { 1: 0, 2: 0, 3: 0, 4: 0 }, // Demirci Harı (%0–100 garanti barı)
    kanunsuzBitisMs: 0, // Kanunsuz (Outlaw) liman kilidi bitiş zamanı
    ihaleVeri: { gecmis: [], kazanilan: 0, filoHaracHavuz: 0 },
    muhurluSiseler: [],
    filoAdalari: filoAdalariVarsayilan(),
    skiller: { '0': 1 },
    guverteler: Array(GUVERTE_SAYISI).fill(0),
    guverteCanlar: Array(GUVERTE_SAYISI).fill(0),
    ozellikSlotlari: Array(OZELLIK_SLOT_SAYISI).fill(null),
    kartSistemi: kartSistemiVarsayilan(),
    egitim: { adim: 'seyir', oldurme: 0, tamam: false },
    sahipZipkinSv: 1,
    gemiModeli: 'korvet',
    gemiYelkenleri: {}, // gemi id → o gemide en son takılı yelken (her gemi kendi yelkenini hatırlar)
    govdeBoya: null,
    sahipGemiler: ['korvet'],
    yeniGorulmemis: { toplar: [], gemiler: [], yelkenler: [] },
    sahipYelkenPaketleri: [],
    sahipYelkenKademeler: [],
    cephane: { demir: 150, kar: 0, fici: 2, barut: 60 },
    barutAktif: false,
    gorevler: [],
    aktifHarita: 'map3',
    haritaParcalari: {},
    kuzeyGirisGoruldu: false,
    buzTaci: false,
    map1Gorevler: MAP1_GOREV_SABLON.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul: false })),
    kuzeyGorevler: KUZEY_GOREV_SABLON.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul: false })),
    santoriniGorevler: SANTORINI_GOREV_SABLON.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul: false })),
    ruhGorevler: RUH_GOREV_SABLON.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul: true })),
    davetOduluAlindi: false
  };
  let davetHosgeldin = false;
  let kayitVardi = false;
  try {
    const ham = JSON.parse(localStorage.getItem(PROFIL_ANAHTAR) || 'null');
    if (ham && typeof ham.altin === 'number') {
      kayitVardi = true;
      p = {
        ...p,
        ...ham,
        cephane: { demir: 120, kar: 0, fici: 2, barut: 60, ...(ham.cephane || {}) },
        aileKesilen: { lotus: 0, uzak_dogu: 0, kizilbas: 0, ...(ham.aileKesilen || {}) },
        aileItibar: { lotus: 0, kizilbas: 0, ...(ham.aileItibar || {}) },
        demirciHar: { 1: 0, 2: 0, 3: 0, 4: 0, ...(ham.demirciHar || {}) },
        kanunsuzBitisMs: Math.max(0, Number(ham.kanunsuzBitisMs) || 0),
        ihaleVeri: { gecmis: [], kazanilan: 0, filoHaracHavuz: 0, ...(ham.ihaleVeri || {}) },
        muhurluSiseler: muhurluSiseleriTemizle(ham.muhurluSiseler),
        filoAdalari: filoAdalariTemizle(ham.filoAdalari),
        // Parçalar 2026-12-19'da Amazon'dan Santorini'ye taşındı: eski kayıtta toplanmış parça geçerli kalır
        haritaParcalari: {
          ege_kalyon: !!(ham.haritaParcalari?.ege_kalyon || ham.haritaParcalari?.lotus),
          amaterasu: !!(ham.haritaParcalari?.amaterasu || ham.haritaParcalari?.kizilbas)
        },
        skiller: { '0': 1, ...(ham.skiller || {}) }
      };
      if (!Array.isArray(p.map1Gorevler) || p.map1Gorevler.length !== MAP1_GOREV_SABLON.length) {
        const eskiM1 = new Map((Array.isArray(ham.map1Gorevler) ? ham.map1Gorevler : []).map(g => [g.id, g]));
        p.map1Gorevler = MAP1_GOREV_SABLON.map(s => ({ ...s, ilerleme: 0, tamam: false, alindi: false, kabul: false, ...(eskiM1.get(s.id) || {}) }));
      }
      for (const g of p.map1Gorevler) if (typeof g.kabul !== 'boolean') g.kabul = !!(g.tamam || g.alindi || (g.ilerleme || 0) > 0);
      if (!Array.isArray(p.kuzeyGorevler) || p.kuzeyGorevler.length !== KUZEY_GOREV_SABLON.length) {
        const eskiMap = new Map((Array.isArray(ham.kuzeyGorevler) ? ham.kuzeyGorevler : []).map(g => [g.id, g]));
        p.kuzeyGorevler = KUZEY_GOREV_SABLON.map(s => ({ ...s, ilerleme: 0, tamam: false, alindi: false, ...(eskiMap.get(s.id) || {}) }));
      }
      // Eski kayıtlar: ilerlemesi olan görev zaten kabul edilmiş sayılır (Magnus Eisenbart'tan önce görevler kendiliğinden ilerliyordu)
      for (const g of p.kuzeyGorevler) if (typeof g.kabul !== 'boolean') g.kabul = !!(g.tamam || g.alindi || (g.ilerleme || 0) > 0);
      if (!Array.isArray(p.santoriniGorevler) || p.santoriniGorevler.length !== SANTORINI_GOREV_SABLON.length) {
        const eskiSnt = new Map((Array.isArray(ham.santoriniGorevler) ? ham.santoriniGorevler : []).map(g => [g.id, g]));
        // Harita parçası görevi eskiden Map 1'in son göreviydi: ilerlemesi ve alınmış ödülü Santorini'ye taşınır
        const eskiParca = (Array.isArray(ham.map1Gorevler) ? ham.map1Gorevler : []).find(g => g.id === 'map1_kuzey_harita');
        if (eskiParca && !eskiSnt.has('snt_kuzey_harita')) {
          const { ilerleme = 0, tamam = false, alindi = false, kabul = false } = eskiParca;
          eskiSnt.set('snt_kuzey_harita', { ilerleme, tamam, alindi, kabul });
        }
        p.santoriniGorevler = SANTORINI_GOREV_SABLON.map(s => ({ ...s, ilerleme: 0, tamam: false, alindi: false, kabul: false, ...(eskiSnt.get(s.id) || {}) }));
      }
      if (!Array.isArray(p.ruhGorevler) || p.ruhGorevler.length !== RUH_GOREV_SABLON.length) {
        const eskiRuh = new Map((Array.isArray(ham.ruhGorevler) ? ham.ruhGorevler : []).map(g => [g.id, g]));
        p.ruhGorevler = RUH_GOREV_SABLON.map(s => ({ ...s, ilerleme: 0, tamam: false, alindi: false, kabul: true, ...(eskiRuh.get(s.id) || {}) }));
      }
      if (p.aktifHarita !== 'map1' && p.aktifHarita !== 'map2' && p.aktifHarita !== 'map3' && p.aktifHarita !== 'ruh') p.aktifHarita = 'map3';
      if (typeof p.korsanNami !== 'number') p.korsanNami = 0;
      if (typeof p.pvpBatirilan !== 'number') p.pvpBatirilan = 0;
      if (typeof p.kralKatiliPuan !== 'number') p.kralKatiliPuan = 0;
      if (typeof p.kralKatiliSikke !== 'number') p.kralKatiliSikke = 0;
      if (typeof p.enIyiPvpSeri !== 'number') p.enIyiPvpSeri = 0;
      if (typeof p.kirilanLiderSayisi !== 'number') p.kirilanLiderSayisi = 0;
      if (!Array.isArray(p.sahipRozetler)) p.sahipRozetler = [];
      if (typeof p.seciliRozet !== 'string') p.seciliRozet = '';
      if (typeof p.sahipCellatYelken !== 'boolean') p.sahipCellatYelken = false;
      if (typeof p.cephane.demir !== 'number') p.cephane.demir = 120;
      p.ozellikSlotlari = ozellikSlotlariDogrula(ham.ozellikSlotlari);
      p.seviye = Math.max(1, Math.min(OYUN_MAX_SEVIYE, Math.floor(Number(p.seviye) || 1)));
      if (p.seviye >= OYUN_MAX_SEVIYE) p.xp = 0;
      if (ham.egitim && typeof ham.egitim === 'object') {
        p.egitim = { adim: String(ham.egitim.adim || 'seyir'), oldurme: Math.max(0, Number(ham.egitim.oldurme) || 0), tamam: !!ham.egitim.tamam };
      } else if (kayitVardi && ((p.seviye || 1) >= 3 || (p.batirilan || 0) >= 5)) {
        p.egitim = { adim: 'bitti', oldurme: 0, tamam: true };
      }
      if (typeof p.cephane.barut !== 'number') p.cephane.barut = 60;
      if (typeof p.barutAktif !== 'boolean') p.barutAktif = false;
      if ((p.cephane.barut || 0) <= 0) p.barutAktif = false;
      if (!Array.isArray(p.sahipGemiler) || !p.sahipGemiler.length) p.sahipGemiler = ['korvet'];
      // Klasik Şalopa kaldırıldı: eski kayıtlar otomatik Hızlı Korvet'e taşınır; V2 deneme gemileri Elit Gemi V2'ye
      const gemiTasi = id => id === 'salopa' ? 'korvet' : id?.startsWith?.('elit_gemi_v2_') ? 'elit_gemi_v2' : id;
      p.sahipGemiler = [...new Set(p.sahipGemiler.map(gemiTasi))];
      if (!p.sahipGemiler.includes('korvet')) p.sahipGemiler.unshift('korvet');
      if (!p.yeniGorulmemis || typeof p.yeniGorulmemis !== 'object') p.yeniGorulmemis = { toplar: [], gemiler: [], yelkenler: [] };
      for (const k of ['toplar', 'gemiler', 'yelkenler']) {
        if (!Array.isArray(p.yeniGorulmemis[k])) p.yeniGorulmemis[k] = [];
      }
      if (!Array.isArray(p.sahipYelkenPaketleri)) p.sahipYelkenPaketleri = [];
      if (!Array.isArray(p.sahipYelkenKademeler)) p.sahipYelkenKademeler = [];
      p.guverteler = guverteBonusHesapla(p.guverteler).duzeltilmis;
      p.guverteCanlar = guverteCanlariDuzelt(p.guverteler, ham.guverteCanlar);
      if (typeof p.sahipZipkinSv !== 'number') p.sahipZipkinSv = 1;
      p.gemiModeli = gemiTasi(p.gemiModeli) || 'korvet';
      p.kartSistemi = kartSistemiTemizle(ham.kartSistemi);
    }
  } catch {}

  // Savaş/batma anında art arda 8× senkron JSON.stringify + localStorage.setItem takılmasını önle:
  // 120 ms içinde tek disk yazımında birleştirir, sekme kapanırken anında kaydeder (0 veri kaybı, 0 savaş donması!)
  let kaydetTm = 0, kaydetKirli = false;
  const kaydetSimdi = () => {
    if (kaydetTm) { clearTimeout(kaydetTm); kaydetTm = 0; }
    if (!kaydetKirli) return;
    kaydetKirli = false;
    try { localStorage.setItem(PROFIL_ANAHTAR, JSON.stringify(p)); } catch {}
  };
  const kaydet = () => {
    kaydetKirli = true;
    if (!kaydetTm) kaydetTm = setTimeout(kaydetSimdi, 120);
  };
  if (typeof addEventListener === 'function') {
    addEventListener('pagehide', kaydetSimdi);
    addEventListener('beforeunload', kaydetSimdi);
    document.addEventListener?.('visibilitychange', () => { if (document.hidden) kaydetSimdi(); });
  }

  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('egitim') === '1') {
    p.ozellikSlotlari = Array(OZELLIK_SLOT_SAYISI).fill(null);
    p.egitim = { adim: 'seyir', oldurme: 0, tamam: false };
    kaydet();
  }

  if (!kayitVardi) {
    p.altin = 450;
    p.inci = 0;
    p.guverteler = Array(GUVERTE_SAYISI).fill(0);
    p.guverteCanlar = Array(GUVERTE_SAYISI).fill(0);
    p.sahipZipkinSv = 1;
    p.cephane = { demir: 150, fici: 2, barut: 60 };
    p.barutAktif = false;
    p.skiller = { '0': 1 };
    davetHosgeldin = true;
    kaydet();
  }

  function xpEkle(miktar) {
    if (p.seviye >= OYUN_MAX_SEVIYE) { p.seviye = OYUN_MAX_SEVIYE; p.xp = 0; kaydet(); return; }
    p.xp += miktar;
    let atladi = false;
    let kazanilanSv = 0;
    while (p.seviye < OYUN_MAX_SEVIYE && p.xp >= seviyeGerek(p.seviye)) {
      p.xp -= seviyeGerek(p.seviye);
      p.seviye++;
      kazanilanSv++;
      p.altin += 120 * p.seviye;
      p.inci += 3;
      atladi = true;
    }
    if (p.seviye >= OYUN_MAX_SEVIYE) p.xp = 0;
    kaydet();
    if (atladi) {
      sesSeviye?.();
      const kpNot = ` · +${kazanilanSv} Geliştirme Puanı` + (p.seviye <= 20 ? ` · +${kazanilanSv} Mühür` : '');
      bildir?.(`SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)} (+${120 * p.seviye} Altın, +3 İnci${kpNot})`, '#72ffb8');
    }
  }

  function yeniIsaretle(grup, anahtar) {
    if (!anahtar || !p.yeniGorulmemis?.[grup]) return;
    if (!p.yeniGorulmemis[grup].includes(anahtar)) {
      p.yeniGorulmemis[grup].push(anahtar);
      kaydet();
    }
  }
  function yeniMi(grup, anahtar) {
    return !!(anahtar && p.yeniGorulmemis?.[grup]?.includes(anahtar));
  }
  function yeniGoruldu(grup, anahtar) {
    const arr = p.yeniGorulmemis?.[grup];
    if (!arr || !anahtar) return false;
    const i = arr.indexOf(anahtar);
    if (i < 0) return false;
    arr.splice(i, 1);
    kaydet();
    return true;
  }

  function gemiSec(id) {
    if (!p.sahipGemiler.includes(id)) return false;
    p.gemiModeli = id;
    kaydet();
    return true;
  }

  function marketIndirimYuzde() {
    return Math.min(5, Math.max(0, kaptanStat(p.kartSistemi?.kaptanDagilimi).marketIndirim || 0));
  }
  function marketFiyat(bazFiyat) {
    const baz = Math.max(0, Number(bazFiyat) || 0);
    const ind = marketIndirimYuzde();
    return ind > 0 ? Math.max(1, Math.round(baz * (1 - ind / 100))) : baz;
  }

  function gemiAl(id) {
    const m = GEMI_MODELLERI.find(x => x.id === id);
    if (!m) return { ok: false, hata: 'Gemi bulunamadı' };
    if (p.sahipGemiler.includes(id)) { gemiSec(id); return { ok: true, model: m, zaten: true }; }
    if (m.bossDrop) {
      return { ok: false, hata: `Bu tasarım satın alınamaz — ${m.bossKaynak || 'Boss savaşından düşer'}!` };
    }
    if (m.filoKacakci) {
      return { ok: false, hata: 'Bu sancak gemisi yalnızca Filo Kaçakçısı (10+ Gün Ada Hakimiyeti) tezgâhından açılır!' };
    }
    if (m.kuzeyOzel && aktifHaritaAl() !== 'map2') {
      return { ok: false, hata: 'Bu gemi yalnızca 2. Durak · Buzul Kraliyet Tersanesi\'nde üretilir!' };
    }
    const ucret = m.para === 'sikke' ? m.fiyat : marketFiyat(m.fiyat);
    if (m.para === 'sikke') {
      if ((p.kralKatiliSikke || 0) < ucret) {
        return { ok: false, hata: `Yetersiz Kral Katili Sikkesi! (${ucret} Sikke gerekli)` };
      }
      p.kralKatiliSikke -= ucret;
    } else if (m.para === 'inci') {
      if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
      p.inci -= ucret;
    } else {
      if (p.altin < ucret) return { ok: false, hata: `Yetersiz Altın! (${ucret} Altın gerekli)` };
      p.altin -= ucret;
    }
    p.sahipGemiler.push(id);
    p.gemiModeli = id;
    p.govdeBoya = null; // Yeni alınan her gemi varsayılan Katran & Bakır gövde ile başlar
    yeniIsaretle('gemiler', id);
    kaydet();
    return { ok: true, model: m };
  }

  function gemiHediyeAc(id) {
    const m = GEMI_MODELLERI.find(x => x.id === id);
    if (!m) return { ok: false };
    if (p.sahipGemiler.includes(id)) return { ok: true, zaten: true, model: m };
    p.sahipGemiler.push(id);
    yeniIsaretle('gemiler', id);
    kaydet();
    return { ok: true, yeni: true, model: m };
  }

  function yelkenPaketiAl(id) {
    const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === id);
    if (!pkt) return { ok: false, hata: 'Yelken paketi bulunamadı' };
    if (p.sahipYelkenPaketleri.includes(id)) return { ok: true, paket: pkt, zaten: true };
    const ucret = marketFiyat(pkt.fiyat);
    if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
    p.inci -= ucret;
    p.sahipYelkenPaketleri.push(id);
    yeniIsaretle('yelkenler', id);
    kaydet();
    return { ok: true, paket: pkt };
  }

  function yelkenKademeAl(paketId, idx, fiyat) {
    const pkt = OZEL_YELKEN_PAKETLERI.find(x => x.id === paketId);
    const k = FLOAT_KADEMELER[idx];
    if (!pkt || !k) return { ok: false, hata: 'Yelken seviyesi bulunamadı' };
    const anahtar = `${paketId}:${idx}`;
    if (p.sahipYelkenKademeler.includes(anahtar)) return { ok: true, paket: pkt, kademe: k, zaten: true };
    if (!elitGemiyeSahipMi(p.sahipGemiler)) {
      return { ok: false, hata: 'Elit veya Özel Koleksiyon Gemi olmadan bu değerli Hazinelere sahip olamazsın!' };
    }
    const kademeSet = new Set(p.sahipYelkenKademeler || []);
    if (!elitYelkenSiraAcikMi(pkt, kademeSet, elitGemiyeSahipMi(p.sahipGemiler))) {
      const idxPkt = OZEL_YELKEN_PAKETLERI.findIndex(x => x.id === pkt.id);
      const oncekiPkt = idxPkt > 0 ? OZEL_YELKEN_PAKETLERI[idxPkt - 1] : null;
      return { ok: false, hata: `Önce ${oncekiPkt ? `${oncekiPkt.elitSira}. Seviye (${oncekiPkt.ad})` : 'önceki'} yelkenini 3/3 (Tersaneden Yeni Çıkmış) tamamlamalısın!` };
    }
    // Kademeli float kilidi: Tuz Görmüş / Tersaneden Yeni Çıkmış açmak için önceki kademe açık olmalıdır!
    if (k.sv > 1) {
      const oncekiIdx = FLOAT_SIRA[k.sv - 2];
      if (!p.sahipYelkenKademeler.includes(`${paketId}:${oncekiIdx}`)) {
        return { ok: false, hata: `Önce ${FLOAT_KADEMELER[oncekiIdx]?.ad || 'önceki'} kademesini açmalısın!` };
      }
    }
    const ucret = marketFiyat(fiyat ?? k.fiyat);
    if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
    p.inci -= ucret;
    p.sahipYelkenKademeler.push(anahtar);
    yeniIsaretle('yelkenler', paketId);
    kaydet();
    return { ok: true, paket: pkt, kademe: k };
  }

  return {
    get veri() { return p; },
    get davetHosgeldin() { return davetHosgeldin; },
    kaydet,
    adAyarla(ad) { p.ad = (ad || 'Kaptan').trim().slice(0, 18) || 'Kaptan'; kaydet(); },
    ozellikSlotAyarla(slotIdx, ozellikId) {
      const idx = Number(slotIdx);
      if (!Number.isInteger(idx) || idx < 0 || idx >= OZELLIK_SLOT_SAYISI) return false;
      if (!Array.isArray(p.ozellikSlotlari)) p.ozellikSlotlari = Array(OZELLIK_SLOT_SAYISI).fill(null);
      if (p.ozellikSlotlari[idx]) return false; // Mühürlü slot değiştirilemez!
      const oz = ozellikBul(ozellikId);
      if (!oz || oz.slot !== idx) return false;
      p.ozellikSlotlari[idx] = oz.id;
      kaydet();
      return true;
    },
    ozellikSlotSenkronla(sunucuSlotlar) {
      const temiz = ozellikSlotlariDogrula(sunucuSlotlar);
      if (!Array.isArray(p.ozellikSlotlari)) p.ozellikSlotlari = Array(OZELLIK_SLOT_SAYISI).fill(null);
      let degisti = false;
      for (let i = 0; i < OZELLIK_SLOT_SAYISI; i++) {
        if (temiz[i] && p.ozellikSlotlari[i] !== temiz[i]) {
          p.ozellikSlotlari[i] = temiz[i];
          degisti = true;
        }
      }
      if (degisti) kaydet();
      return degisti;
    },
    egitimGuncelle(parca) {
      if (!p.egitim || typeof p.egitim !== 'object') p.egitim = { adim: 'seyir', oldurme: 0, tamam: false };
      Object.assign(p.egitim, parca);
      kaydet();
      return p.egitim;
    },
    altinEkle(n, opt = null) {
      const m = Math.round(Number(n) || 0);
      if (m > 0 && !opt?.vergiMuaf && p.filoKopya && (p.filoKopya.vergiOran || 0) > 0) {
        const pay = filoVergiAyir(m, p.filoKopya.vergiOran);
        p.altin = Math.max(0, Math.round(p.altin + pay.uyePay));
        p.filoKopya.hazineAltin = Math.max(0, Math.round((p.filoKopya.hazineAltin || 0) + pay.filoHazinePay));
      } else {
        p.altin = Math.max(0, Math.round(p.altin + m));
      }
      kaydet();
    },
    inciEkle(n) { p.inci = Math.max(0, Math.round(p.inci + n)); kaydet(); },
    ruhKristalEkle(n) { p.ruhKristal = Math.max(0, Math.round((p.ruhKristal || 0) + n)); kaydet(); },
    xpEkle,
    haritaAyarla(hid) { p.aktifHarita = hid === 'map1' ? 'map1' : hid === 'map2' ? 'map2' : hid === 'ruh' ? 'ruh' : 'map3'; kaydet(); },
    kuzeyGirisIsaretle() { p.kuzeyGirisGoruldu = true; kaydet(); },
    kuzeyAcikMi(testKuzey = false) {
      if (testKuzey) return true;
      const hp = p.haritaParcalari || {};
      return HARITA_PARCALARI.every(x => !!hp[x.id]);
    },
    haritaParcaEkle(parcaId) {
      if (!p.haritaParcalari) p.haritaParcalari = {};
      if (!HARITA_PARCALARI.some(x => x.id === parcaId)) return { yeni: false, toplam: 0, tamAcildi: false };
      const onceki = !!p.haritaParcalari[parcaId];
      p.haritaParcalari[parcaId] = true;
      const toplam = HARITA_PARCALARI.filter(x => !!p.haritaParcalari[x.id]).length;
      const tamAcildi = !onceki && toplam >= HARITA_PARCALARI.length;
      for (const g of (p.santoriniGorevler || [])) {
        if (g.tip === 'harita_parca' && g.kabul && !g.tamam) {
          g.ilerleme = Math.min(g.hedef, toplam);
          if (g.ilerleme >= g.hedef) {
            g.tamam = true;
            bildir?.(`📜 GÖREV TAMAMLANDI: ${g.ad} · Ödülünü almak için Aurelia Marina'ya dön!`, '#9ceeff');
          }
        }
      }
      kaydet();
      return { yeni: !onceki, toplam, tamAcildi };
    },
    buzTaciKazan() {
      const yeni = !p.buzTaci;
      p.buzTaci = true;
      for (const g of (p.kuzeyGorevler || [])) {
        if (g.tip === 'buz_taci' && !g.tamam) { g.ilerleme = g.hedef; g.tamam = true; g.kabul = true; }
      }
      kaydet();
      return yeni;
    },
    haritaGorevleri(hid = 'map1') {
      if (hid === 'map2') return p.kuzeyGorevler || [];
      if (hid === 'map3') return p.santoriniGorevler || [];
      if (hid === 'ruh') return p.ruhGorevler || [];
      return p.map1Gorevler || [];
    },
    gorevIlerlet(tip, miktar = 1, hid = null) {
      let degisti = false;
      const gruplar = hid === 'map1'
        ? [[p.map1Gorevler || [], 'Amiral Rodrigo\'ya dön', '#ffe08a']]
        : hid === 'map2'
          ? [[p.kuzeyGorevler || [], 'Magnus Eisenbart\'a dön', '#8ef5d4']]
          : hid === 'map3'
            ? [[p.santoriniGorevler || [], 'Aurelia Marina\'ya dön', '#9ceeff']]
            : hid === 'ruh'
              ? [[p.ruhGorevler || [], '[M] Görevler\'den Ruh Kristali ödülünü al', '#dfb6ff']]
              : [
                  [p.map1Gorevler || [], 'Amiral Rodrigo\'ya dön', '#ffe08a'],
                  [p.kuzeyGorevler || [], 'Magnus Eisenbart\'a dön', '#8ef5d4'],
                  [p.santoriniGorevler || [], 'Aurelia Marina\'ya dön', '#9ceeff'],
                  [p.ruhGorevler || [], '[M] Görevler\'den Ruh Kristali ödülünü al', '#dfb6ff']
                ];
      for (const [liste, yonlendirme, renk] of gruplar) {
        for (const g of liste) {
          if (g.tip !== tip || g.tamam || !g.kabul) continue;
          g.ilerleme = Math.min(g.hedef, (g.ilerleme || 0) + miktar);
          if (g.ilerleme >= g.hedef) {
            g.tamam = true;
            bildir?.(`📜 GÖREV TAMAMLANDI: ${g.ad} · ${yonlendirme}!`, renk);
          }
          degisti = true;
        }
      }
      if (degisti) kaydet();
    },
    // Görev vericinin sıradaki emri: ödülü alınmamış ilk görev (görevler sırayla verilir)
    aktifGorev(hid = 'map1') {
      return this.haritaGorevleri(hid).find(g => !g.alindi) || null;
    },
    kuzeyAktifGorev() {
      return this.aktifGorev('map2');
    },
    gorevKabul(id, hid = null) {
      const hList = hid ? [hid] : ['map1', 'map2'];
      for (const h of hList) {
        const g = this.aktifGorev(h);
        if (!g || g.id !== id || g.kabul) continue;
        g.kabul = true;
        if (g.tip === 'harita_parca') {
          const mevcut = HARITA_PARCALARI.filter(x => !!p.haritaParcalari?.[x.id]).length;
          g.ilerleme = Math.min(g.hedef, mevcut);
          if (g.ilerleme >= g.hedef) g.tamam = true;
        }
        kaydet();
        bildir?.(`📜 Emir alındı: ${g.ad}`, h === 'map2' ? '#8ee4ff' : '#ffd874');
        return true;
      }
      return false;
    },
    gorevOdulAl(id) {
      const g = (p.map1Gorevler || []).find(x => x.id === id)
        || (p.kuzeyGorevler || []).find(x => x.id === id)
        || (p.santoriniGorevler || []).find(x => x.id === id)
        || (p.ruhGorevler || []).find(x => x.id === id);
      if (!g || !g.tamam || g.alindi) return false;
      g.alindi = true;
      p.altin += g.altin || 0;
      p.inci += g.inci || 0;
      if (g.ruhKristal > 0) p.ruhKristal = Math.max(0, Math.round((p.ruhKristal || 0) + g.ruhKristal));
      xpEkle(g.xp || 0);
      kaydet();
      const rkEk = g.ruhKristal > 0 ? `, +${g.ruhKristal} Ruh Kristali` : '';
      bildir?.(`✓ ${g.ad} ödülü alındı (+${g.altin} Altın, +${g.inci} İnci${rkEk}, +${g.xp} XP)`, g.ruhKristal > 0 ? '#dfb6ff' : '#ffd874');
      return true;
    },
    gemiAl, gemiSec, gemiHediyeAc, yeniIsaretle, yeniMi, yeniGoruldu,
    guverteAl(slotIdx, hedefSv) {
      const idx = Math.floor(Number(slotIdx));
      if (!Number.isFinite(idx) || idx < 0 || idx >= GUVERTE_SAYISI) return { ok: false, hata: 'Geçersiz güverte yuvası' };
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      const enYuksekKurulu = mevcut.reduce((m, s, i) => (s >= 1 ? i : m), -1);
      const acikMi = idx === 0 || mevcut[idx - 1] >= 1 || idx <= enYuksekKurulu;
      if (!acikMi) {
        return { ok: false, hata: `Önce ${idx}. Güverteyi kurmalısın!` };
      }
      const k = GUVERTE_KADEMELER.find(x => x.sv === hedefSv);
      if (!k) return { ok: false, hata: 'Güverte bulunamadı' };
      if (mevcut[idx] >= hedefSv) return { ok: false, hata: 'Bu güverte zaten kurulu!' };
      const kFiyat = marketFiyat(k.fiyat);
      if (k.para === 'inci' ? p.inci < kFiyat : p.altin < kFiyat) {
        return { ok: false, hata: k.para === 'inci' ? `Yetersiz İnci! (${kFiyat.toLocaleString('tr-TR')} İnci gerekli)` : `Yetersiz Altın! (${kFiyat.toLocaleString('tr-TR')} Altın gerekli)` };
      }
      if (k.para === 'inci') p.inci -= kFiyat;
      else p.altin -= kFiyat;
      mevcut[idx] = hedefSv;
      canlar[idx] = k.dayaniklilik || GUVERTE_DAYANIKLILIK[hedefSv] || 20;
      p.guverteler = mevcut;
      p.guverteCanlar = canlar;
      kaydet();
      return { ok: true, slotIdx: idx, kademe: k, guverteler: mevcut, guverteCanlar: canlar };
    },
    guverteSatisFiyati(slotIdx) {
      const idx = Math.floor(Number(slotIdx));
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const sv = mevcut[idx] || 0;
      if (sv < 1) return { iade: 0, para: 'altin' };
      const k = GUVERTE_KADEMELER.find(x => x.sv === sv);
      if (!k) return { iade: 0, para: 'altin' };
      const maxD = k.dayaniklilik || GUVERTE_DAYANIKLILIK[sv] || 20;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      const kalan = canlar[idx] || maxD;
      const oran = Math.max(0.1, kalan / maxD);
      const minIade = sv === 2 ? 15 : 500;
      const iade = Math.max(minIade, Math.round(k.fiyat * 0.5 * oran));
      return { iade, para: k.para, kalan, maxD, kademe: k };
    },
    guverteSat(slotIdx) {
      const idx = Math.floor(Number(slotIdx));
      if (!Number.isFinite(idx) || idx < 0 || idx >= GUVERTE_SAYISI) return { ok: false, hata: 'Geçersiz güverte yuvası' };
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const sv = mevcut[idx];
      if (sv < 1) return { ok: false, hata: 'Bu yuvada satılacak güverte yok.' };
      const bilgi = this.guverteSatisFiyati(idx);
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      if (bilgi.para === 'inci') p.inci += bilgi.iade;
      else p.altin += bilgi.iade;
      mevcut[idx] = 0;
      canlar[idx] = 0;
      p.guverteler = mevcut;
      p.guverteCanlar = canlar;
      kaydet();
      return { ok: true, slotIdx: idx, iade: bilgi.iade, para: bilgi.para, kademe: bilgi.kademe, guverteler: mevcut, guverteCanlar: canlar };
    },
    guverteTamirFiyati(slotIdx) {
      const idx = Math.floor(Number(slotIdx));
      if (!Number.isFinite(idx) || idx < 0 || idx >= GUVERTE_SAYISI) {
        return { gerekli: false, fiyat: 0, para: 'altin', eksik: 0, kalan: 0, maxD: 0, kademe: null };
      }
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const sv = mevcut[idx] || 0;
      if (sv < 1) return { gerekli: false, fiyat: 0, para: 'altin', eksik: 0, kalan: 0, maxD: 0, kademe: null };
      const k = GUVERTE_KADEMELER.find(x => x.sv === sv);
      if (!k) return { gerekli: false, fiyat: 0, para: 'altin', eksik: 0, kalan: 0, maxD: 0, kademe: null };
      const maxD = k.dayaniklilik || GUVERTE_DAYANIKLILIK[sv] || 20;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      const kalan = canlar[idx] || maxD;
      const eksik = Math.max(0, maxD - kalan);
      if (eksik <= 0) return { gerekli: false, fiyat: 0, para: k.para, eksik: 0, kalan, maxD, kademe: k };
      const fiyat = Math.max(1, Math.round((eksik / maxD) * k.fiyat * 0.5));
      return { gerekli: true, fiyat, para: k.para, eksik, kalan, maxD, kademe: k };
    },
    guverteTamirEt(slotIdx) {
      const idx = Math.floor(Number(slotIdx));
      if (!Number.isFinite(idx) || idx < 0 || idx >= GUVERTE_SAYISI) return { ok: false, hata: 'Geçersiz güverte yuvası' };
      const bilgi = this.guverteTamirFiyati(idx);
      if (!bilgi.kademe) return { ok: false, hata: 'Bu yuvada tamir edilecek güverte yok.' };
      if (!bilgi.gerekli) return { ok: false, hata: 'Bu güvertenin dayanıklılığı zaten tam.' };
      if (bilgi.para === 'inci' ? p.inci < bilgi.fiyat : p.altin < bilgi.fiyat) {
        return {
          ok: false,
          hata: bilgi.para === 'inci'
            ? `Yetersiz İnci! (${bilgi.fiyat.toLocaleString('tr-TR')} İnci gerekli)`
            : `Yetersiz Altın! (${bilgi.fiyat.toLocaleString('tr-TR')} Altın gerekli)`
        };
      }
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      if (bilgi.para === 'inci') p.inci -= bilgi.fiyat;
      else p.altin -= bilgi.fiyat;
      canlar[idx] = bilgi.maxD;
      p.guverteler = mevcut;
      p.guverteCanlar = canlar;
      kaydet();
      return { ok: true, slotIdx: idx, fiyat: bilgi.fiyat, para: bilgi.para, eksik: bilgi.eksik, kademe: bilgi.kademe, guverteler: mevcut, guverteCanlar: canlar };
    },
    tumGuverteleriTamirFiyati() {
      let altin = 0, inci = 0, adet = 0;
      const slotlar = [];
      for (let i = 0; i < GUVERTE_SAYISI; i++) {
        const b = this.guverteTamirFiyati(i);
        if (!b.gerekli) continue;
        adet++;
        if (b.para === 'inci') inci += b.fiyat;
        else altin += b.fiyat;
        slotlar.push({ idx: i, ...b });
      }
      return { gerekli: adet > 0, adet, altin, inci, slotlar };
    },
    tumGuverteleriTamirEt() {
      const ozet = this.tumGuverteleriTamirFiyati();
      if (!ozet.gerekli) return { ok: false, hata: 'Tüm güvertelerin dayanıklılığı zaten tam.' };
      if (ozet.altin > 0 && p.altin < ozet.altin) {
        return { ok: false, hata: `Yetersiz Altın! (${ozet.altin.toLocaleString('tr-TR')} Altın gerekli)` };
      }
      if (ozet.inci > 0 && p.inci < ozet.inci) {
        return { ok: false, hata: `Yetersiz İnci! (${ozet.inci.toLocaleString('tr-TR')} İnci gerekli)` };
      }
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      p.altin -= ozet.altin;
      p.inci -= ozet.inci;
      for (const s of ozet.slotlar) canlar[s.idx] = s.maxD;
      p.guverteler = mevcut;
      p.guverteCanlar = canlar;
      kaydet();
      return { ok: true, adet: ozet.adet, altin: ozet.altin, inci: ozet.inci, guverteler: mevcut, guverteCanlar: canlar };
    },
    guverteBatmaAzalt() {
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      const kirilanlar = [];
      let azalanSayi = 0;
      for (let i = 0; i < GUVERTE_SAYISI; i++) {
        const sv = mevcut[i];
        if (sv < 1) continue;
        azalanSayi++;
        canlar[i] = Math.max(0, (canlar[i] || GUVERTE_DAYANIKLILIK[sv] || 20) - 1);
        if (canlar[i] <= 0) {
          const k = GUVERTE_KADEMELER.find(x => x.sv === sv);
          kirilanlar.push({ idx: i, sv, ad: k?.ad || 'Güverte' });
          mevcut[i] = 0;
          canlar[i] = 0;
        }
      }
      if (azalanSayi > 0) {
        p.guverteler = mevcut;
        p.guverteCanlar = canlar;
        kaydet();
      }
      return { azalanSayi, kirilanlar, guverteler: mevcut, guverteCanlar: canlar };
    },
    zipkinAl(sv) {
      const z = ZIPKIN_SEVIYELER.find(x => x.sv === sv);
      if (!z) return { ok: false, hata: 'Zıpkın bulunamadı' };
      if ((p.sahipZipkinSv || 1) >= sv) return { ok: true, zipkin: z, zaten: true };
      if (z.para === 'inci' ? p.inci < z.fiyat : p.altin < z.fiyat) {
        return { ok: false, hata: z.para === 'inci' ? `Yetersiz İnci! (${z.fiyat} İnci gerekli)` : `Yetersiz Altın! (${z.fiyat} Altın gerekli)` };
      }
      if (z.para === 'inci') p.inci -= z.fiyat;
      else p.altin -= z.fiyat;
      p.sahipZipkinSv = sv;
      kaydet();
      return { ok: true, zipkin: z };
    },
    govdeBoyaAyarla(boya) { p.govdeBoya = boya ? { ...boya } : null; kaydet(); },
    kartSistemiKaydet() { kaydet(); },
    sikkeEkle(n) {
      const m = Math.max(0, Math.round(Number(n) || 0));
      if (m <= 0) return;
      p.kralKatiliSikke = (p.kralKatiliSikke || 0) + m;
      p.kralKatiliPuan = (p.kralKatiliPuan || 0) + m;
      kaydet();
    },
    pvpZaferKaydet({ aticiSeri = 0, kirilanSeri = 0, kazanilanSikke = 0 } = {}) {
      p.pvpBatirilan = (p.pvpBatirilan || 0) + 1;
      if (aticiSeri > (p.enIyiPvpSeri || 0)) p.enIyiPvpSeri = aticiSeri;
      if (kirilanSeri >= 3) p.kirilanLiderSayisi = (p.kirilanLiderSayisi || 0) + 1;
      const sk = Math.max(0, Math.round(Number(kazanilanSikke) || 0));
      if (sk > 0) {
        p.kralKatiliSikke = (p.kralKatiliSikke || 0) + sk;
        p.kralKatiliPuan = (p.kralKatiliPuan || 0) + sk;
      }
      kaydet();
    },
    percinKitiAl(fiyat = 12, ekDayaniklilik = 5) {
      if ((p.kralKatiliSikke || 0) < fiyat) {
        return { ok: false, hata: `Yetersiz bakiye! (${fiyat} Kral Katili Sikkesi gerekli)` };
      }
      const mevcut = guverteBonusHesapla(p.guverteler).duzeltilmis;
      const canlar = guverteCanlariDuzelt(mevcut, p.guverteCanlar);
      let onarilan = 0;
      for (let i = 0; i < GUVERTE_SAYISI; i++) {
        const sv = mevcut[i];
        if (sv < 1) continue;
        const tavan = GUVERTE_DAYANIKLILIK[sv] || 20;
        if (canlar[i] < tavan) {
          canlar[i] = Math.min(tavan, canlar[i] + ekDayaniklilik);
          onarilan++;
        }
      }
      if (onarilan === 0) {
        return { ok: false, hata: 'Tüm kurulu güvertelerin dayanıklılığı zaten tam (veya kurulu güverten yok).' };
      }
      p.kralKatiliSikke -= fiyat;
      p.guverteCanlar = canlar;
      kaydet();
      return { ok: true, onarilan };
    },
    rozetSatinAl(rozetId, fiyat = 25) {
      if (!Array.isArray(p.sahipRozetler)) p.sahipRozetler = [];
      if (p.sahipRozetler.includes(rozetId)) {
        p.seciliRozet = p.seciliRozet === rozetId ? '' : rozetId;
        kaydet();
        return { ok: true, zaten: true, takili: p.seciliRozet === rozetId };
      }
      if ((p.kralKatiliSikke || 0) < fiyat) {
        return { ok: false, hata: `Yetersiz bakiye! (${fiyat} Kral Katili Sikkesi gerekli)` };
      }
      p.kralKatiliSikke -= fiyat;
      p.sahipRozetler.push(rozetId);
      p.seciliRozet = rozetId;
      kaydet();
      return { ok: true, takili: true };
    },
    cellatYelkenAl(fiyat = 60) {
      if (p.sahipCellatYelken) return { ok: true, zaten: true };
      if ((p.kralKatiliSikke || 0) < fiyat) {
        return { ok: false, hata: `Yetersiz bakiye! (${fiyat} Kral Katili Sikkesi gerekli)` };
      }
      p.kralKatiliSikke -= fiyat;
      p.sahipCellatYelken = true;
      kaydet();
      return { ok: true };
    },
    yelkenPaketiAl, yelkenKademeAl, marketIndirimYuzde, marketFiyat
  };
}

export function tersaneKur({ profil, env, bildir, sesSat, gemiDegisti, guverteDegisti, zipkinDegisti, govdeDegisti, vitrinAc, sansCekilisAc, ekonomiGuncelle, gemiPortreleri = {}, gemiCanliCiz = null, onAcildi = null, onItemAlindi = null, kuzeyAcikKontrol = null, limandaMi = () => true, zorlaAcikAl = () => false }) {
  const modal = document.getElementById('tersane-panel');
  const marketUstBtn = document.getElementById('market-ust-btn');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye');
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'gemiler', gemiGrup = 'ana', seciliGemiId = null, seciliGuverteIdx = null, seciliItemId = 'demir';

  const denizOnizlemeMi = () => !limandaMi?.() && !zorlaAcikAl?.();
  function limanAlimKontrol() {
    if (!denizOnizlemeMi()) return true;
    bildir?.('⚓ Açık denizde yalnız önizleme açıktır — satın alma ve donatım için güvenli limana demirle.', '#ffd27a');
    return false;
  }
  function sekmeKilitGuncelle() {
    const sv = profil?.veri?.seviye || 1;
    const zorla = !!zorlaAcikAl?.();
    sekmeler.forEach(b => {
      const id = b.dataset.sekme;
      const acikMi = ozellikAcikMi(id, sv, zorla);
      const gerek = ozellikGerekSeviye(id);
      b.classList.toggle('kilitli-sv', !acikMi);
      let roz = b.querySelector('.sv-kilit-rozet');
      if (!acikMi && gerek > 1) {
        if (!roz) {
          roz = document.createElement('span');
          roz.className = 'sv-kilit-rozet';
          b.appendChild(roz);
        }
        roz.textContent = `🔒 Sv.${gerek}`;
      } else if (roz) {
        roz.remove();
      }
    });
  }
  function denizBantEkle() {
    if (!icerik || !denizOnizlemeMi()) return;
    const bant = document.createElement('div');
    bant.className = 'ter-deniz-onizleme-bant';
    bant.innerHTML = '<span>⚓ <b>Açık Deniz Önizlemesi</b> — Katalogu inceleyebilirsin; satın alma, gemi değişimi ve ihale için güvenli limana demirle.</span>';
    icerik.prepend(bant);
  }

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = aoeMiniBakiyeHTML(v.altin, v.inci, { ruhKristal: v.ruhKristal || 0 });
  }

  function ciz() {
    bakiyeCiz();
    sekmeKilitGuncelle();
    if (!icerik) return;
    const v = profil.veri;
    if (!ozellikAcikMi(sekme, v.seviye || 1, !!zorlaAcikAl?.())) {
      sekme = 'gemiler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
    }

    const hoverEsyalar = new Map();
    const hoverKaydet = (anahtar, esya) => { hoverEsyalar.set(anahtar, esya); return anahtar; };
    const hoverBagla = () => {
      icerik.querySelectorAll('[data-esya-hover]').forEach(el => {
        const es = hoverEsyalar.get(el.dataset.esyaHover);
        if (!es) return;
        el.addEventListener('mouseenter', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mousemove', e => env.tooltipGoster?.(es, e));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
    };

    if (sekme === 'gemiler') {
      const anaGemiler = GEMI_MODELLERI.filter(m => !m.koleksiyon && !m.kuzeyOzel);
      const kolGemiler = GEMI_MODELLERI.filter(m => m.koleksiyon);
      const kuzeyGemiler = GEMI_MODELLERI.filter(m => m.kuzeyOzel);
      const map2de = aktifHaritaAl() === 'map2';
      const aktifGemiId = v.gemiModeli === 'salopa' || !v.gemiModeli ? 'korvet' : v.gemiModeli;
      const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id));
      const liste = (gemiGrup === 'kol' && kolGemiler.length) ? kolGemiler : (gemiGrup === 'kuzey' && kuzeyGemiler.length) ? kuzeyGemiler : anaGemiler;
      if (!seciliGemiId || !liste.some(m => m.id === seciliGemiId)) {
        seciliGemiId = liste.some(m => m.id === aktifGemiId) ? aktifGemiId : liste[0]?.id;
      }

      const kartlar = liste.map((m, gi) => {
        const sahip = sahipSet.has(m.id);
        const aktif = aktifGemiId === m.id;
        const secili = seciliGemiId === m.id;
        const inciMi = m.para === 'inci';
        const sikkeMi = m.para === 'sikke';
        const kilitli = !sahip && (!!m.bossDrop || !!m.filoKacakci);
        const mFiyat = sikkeMi ? m.fiyat : profil.marketFiyat(m.fiyat);
        const fiyatKisa = m.bossDrop ? '❄️ Boss %66' : m.filoKacakci ? '🕵️ Filo Kaçakçısı' : m.fiyat === 0 ? 'Başlangıç' : sikkeMi ? `${mFiyat.toLocaleString('tr-TR')} Sikke` : inciMi ? paraMetinHTML(mFiyat, 'inci', { boyut: 13 }) : paraMetinHTML(mFiyat, 'altin', { boyut: 13 });
        const durumTxt = aktif ? 'Aktif' : sahip ? 'Sahipsin' : m.bossDrop ? '❄️ Boss %66' : m.filoKacakci ? '🕵️ 10+ Gün Filo' : fiyatKisa;
        const durumCls = aktif ? 'takili' : sahip ? 'acik' : 'al';
        const imgUrl = gemiPortreleri[m.id] || '';
        const yildiz = Math.max(1, Math.min(5, m.kaliteSinif || 1));
        const pips = [1, 2, 3, 4, 5].map(no => `<span class="ylk-pip${yildiz >= no ? ' dolu' : ''}"></span>`).join('');
        const ustBaslik = gemiGrup === 'ana' ? `${gi + 1}. Gemi` : gemiGrup === 'kuzey' ? `Kuzey ${gi + 1}` : `Koleksiyon ${gi + 1}`;

        const yeniGemi = profil.yeniMi?.('gemiler', m.id);
        return `<button type="button" class="ylk-kart${secili ? ' secili' : ''}${aktif ? ' takili' : ''}${kilitli ? ' kilitli' : ''}${yeniGemi ? ' yeni-parilti' : ''}" data-gemi-sec="${m.id}" style="--renk:${m.renkKod}">
          <div class="ylk-kart-ust">
            <b style="color:${m.renkKod}">${ustBaslik}</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare" style="background:radial-gradient(circle at 50% 38%,#163340,#081218)">
            ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false">` : `<span style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;font:700 13px/1 var(--v1-serif);color:${m.renkKod}">⚓</span>`}
            ${yeniGemi ? `<span class="yeni-rozet">YENİ</span>` : (m.anaElit ? `<span style="position:absolute;left:5px;top:5px;padding:2px 6px;border-radius:3px;background:rgba(0,0,0,.84);border:1px solid #ffe278;font:700 11px/1.1 -apple-system,sans-serif;color:#ffe278">★ ELİT</span>` : '')}
            ${kilitli ? `<span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-pips">${pips}</div>
          <div class="ylk-ad">${m.ad}</div>
          <div class="ylk-alt">${m.maxHp} Can · ${m.toplamKap} Top · ${m.zirh || 0} Zırh</div>
        </button>`;
      }).join('');

      const g = liste.find(x => x.id === seciliGemiId) || liste[0];
      const sahip = sahipSet.has(g.id);
      const aktif = aktifGemiId === g.id;
      const inciMi = g.para === 'inci';
      const sikkeMi = g.para === 'sikke';
      const gFiyat = sikkeMi ? g.fiyat : profil.marketFiyat(g.fiyat);
      const yetiyor = sikkeMi ? (v.kralKatiliSikke || 0) >= gFiyat : inciMi ? v.inci >= gFiyat : v.altin >= gFiyat;
      const fiyatYazi = g.fiyat === 0 ? 'Başlangıç' : sikkeMi ? `${gFiyat.toLocaleString('tr-TR')} Kral Katili Sikkesi` : inciMi ? paraMetinHTML(gFiyat, 'inci', { boyut: 14 }) : paraMetinHTML(gFiyat, 'altin', { boyut: 14 });
      const gImg = gemiPortreleri[g.id] || '';
      const hasarYuzde = Math.round(((g.hasarC || 1) - 1) * 100);
      const statKutu = (etiket, deger, alt = '') => `
        <div class="tgh-stat">
          <span>${etiket}</span>
          <b>${deger}</b>
          ${alt ? `<small>${alt}</small>` : ''}
        </div>`;

      const sartHTML = aktif
        ? `<div class="tgh-durum ok">✓ Denizde aktif</div>`
        : sahip
        ? `<div class="tgh-durum ok">✓ Tersanede hazır</div>`
        : g.bossDrop
        ? `<div class="tgh-durum inci">❄️ ${g.bossKaynak || 'Boss Hediyesi (%66)'}</div>`
        : g.filoKacakci
        ? `<div class="tgh-durum inci">🕵️ Filo Kaçakçısı · 10+ Gün Ada Hakimiyeti (${g.fiyat.toLocaleString('tr-TR')} İnci)</div>`
        : `<div class="tgh-durum"><span>Bedel</span><b style="color:${sikkeMi ? '#ff7a6b' : inciMi ? '#8ceeff' : '#f5db98'}">${fiyatYazi}</b></div>`;

      const aksBtnHTML = aktif
        ? `<button type="button" class="ylk-aks-btn tgh-btn" disabled>✓ Aktif Gemi</button>`
        : sahip
        ? `<button type="button" class="ylk-aks-btn tgh-btn" data-gemisec="${g.id}">⚓ Gemiye Geç</button>`
        : g.bossDrop
        ? `<button type="button" class="ylk-aks-btn inci tgh-btn" disabled>❄️ Boss'tan Düşer (%66)</button>`
        : g.filoKacakci
        ? `<button type="button" class="ylk-aks-btn inci tgh-btn" disabled>🕵️ Filo Kaçakçısından Açılır</button>`
        : `<button type="button" class="ylk-aks-btn${inciMi ? ' inci' : ''} tgh-btn" data-gemial="${g.id}" ${yetiyor ? '' : 'disabled'}>Satın Al · ${fiyatYazi}</button>`;

      icerik.innerHTML = `
        <div class="ter-v1-duzen ter-gemi-duzen">
          <div class="ylk-ust">
            <div class="ylk-ust-sol">
              <span class="ylk-etiket">TERSANE FİLOSU</span>
              <span>Tüm Özel Gemiler Elit Gemi ile eşit güçtedir</span>
            </div>
            <div class="ylk-filtreler">
              <button type="button" class="ylk-filtre-btn${gemiGrup === 'ana' ? ' aktif' : ''}" data-gemi-grup="ana">⚓ Ana Filo (${anaGemiler.length})</button>
              ${kolGemiler.length ? `<button type="button" class="ylk-filtre-btn${gemiGrup === 'kol' ? ' aktif' : ''}" data-gemi-grup="kol">★ Özel Koleksiyon (${kolGemiler.length})</button>` : ''}
              ${kuzeyGemiler.length ? `<button type="button" class="ylk-filtre-btn${gemiGrup === 'kuzey' ? ' aktif' : ''}" data-gemi-grup="kuzey">❄️ Kuzey Tersanesi (${kuzeyGemiler.length})${map2de ? '' : ' 🔒'}</button>` : ''}
            </div>
          </div>

          <section class="ter-gemi-hero" style="--renk:${g.renkKod}">
            <div class="tgh-sahne gemi-canli-kutu">
              ${gImg ? `<img class="gemi-canli-yedek" src="${gImg}" alt="${g.ad}" draggable="false">` : ''}
              <canvas id="ter-gemi-canli-cv" class="gemi-canli-cv" width="840" height="525"></canvas>
              ${g.anaElit ? `<span class="tgh-elit-rozet">★ ELİT</span>` : ''}
              <span class="gemi-360-ipucu">↻ 360° Sürükle</span>
            </div>
            <div class="tgh-bilgi">
              <div class="tgh-baslik">
                <h3>${g.ad}</h3>
                <span class="tgh-sinif">${g.sinif}</span>
              </div>
              <p class="tgh-ozet">${g.aciklama}</p>
              <div class="tgh-stat-grid">
                ${statKutu('Gövde Canı', g.maxHp.toLocaleString('tr-TR'), hasarYuzde > 0 ? `+%${hasarYuzde} Hasar` : 'Standart')}
                ${statKutu('Top Yuvası', `${g.toplamKap} Top`, `${g.solKap} Sol · ${g.sagKap} Sağ · ${g.onKap} Ön`)}
                ${statKutu('Zırh', `${g.zirh || 0}`, 'Gövde Koruması')}
                ${statKutu('Hız · Menzil', `+%${g.hizEk || 0} · +${g.menzilEk || 0}m`, 'Manevra & Atış')}
              </div>
              <div class="tgh-alt">
                ${sartHTML}
                ${aksBtnHTML}
              </div>
            </div>
          </section>

          <div class="ylk-track gemi-track">${kartlar}</div>
        </div>`;

      icerik.querySelectorAll('[data-gemi-grup]').forEach(btn => btn.addEventListener('click', () => {
        gemiGrup = btn.dataset.gemiGrup;
        seciliGemiId = null;
        ciz();
      }));
      icerik.querySelectorAll('[data-gemi-sec]').forEach(btn => {
        const gid = btn.dataset.gemiSec;
        btn.addEventListener('mouseenter', () => {
          if (profil.yeniGoruldu?.('gemiler', gid)) {
            btn.classList.remove('yeni-parilti');
            btn.querySelector('.yeni-rozet')?.remove();
          }
        });
        btn.addEventListener('click', () => {
          profil.yeniGoruldu?.('gemiler', gid);
          seciliGemiId = gid;
          ciz();
        });
      });
      icerik.querySelectorAll('[data-gemial]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const sonuc = profil.gemiAl(b.dataset.gemial);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        env.tooltipGizle?.();
        gemiDegisti?.(sonuc.model, false);
        sesSat?.();
        bildir(`Yeni Gemi Alındı & Kuşanıldı: ${sonuc.model.ad} (${sonuc.model.maxHp} Can · ${sonuc.model.toplamKap} Top)!`, sonuc.model.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-gemisec]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        if (!profil.gemiSec(b.dataset.gemisec)) return;
        env.tooltipGizle?.();
        const m = GEMI_MODELLERI.find(x => x.id === b.dataset.gemisec);
        if (m) gemiDegisti?.(m, false);
        sesSat?.();
        bildir(`Gemi değiştirildi: ${m?.ad} (${m?.toplamKap} Top Kapasitesi)`, m?.renkKod || '#ffd56b');
        ciz();
      }));

      // Seçili gemi için canlı 360° 3D inceleme tuvali (sürükle döndür, tekerlekle yakınlaştır, çift tık sıfırla)
      const canliCv = icerik.querySelector('#ter-gemi-canli-cv');
      if (canliCv && gemiCanliCiz && g) {
        let yat = -34, yuk = 19, yakin = 1, surukle = false, sx = 0, sy = 0;
        const tazele = () => {
          canliCv.classList.add('aktif');
          gemiCanliCiz(canliCv, g, { yatDeg: yat, yukDeg: yuk, yakin });
        };
        canliCv.addEventListener('pointerdown', e => {
          surukle = true; sx = e.clientX; sy = e.clientY;
          canliCv.setPointerCapture?.(e.pointerId);
          tazele();
        });
        canliCv.addEventListener('pointermove', e => {
          if (!surukle) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          sx = e.clientX; sy = e.clientY;
          yat = (yat - dx * 0.6) % 360;
          yuk = Math.max(10, Math.min(50, yuk + dy * 0.36));
          tazele();
        });
        const birak = () => { surukle = false; };
        canliCv.addEventListener('pointerup', birak);
        canliCv.addEventListener('pointercancel', birak);
        canliCv.addEventListener('wheel', e => {
          e.preventDefault();
          yakin = Math.max(0.82, Math.min(1.45, yakin - Math.sign(e.deltaY) * 0.08));
          tazele();
        }, { passive: false });
        canliCv.addEventListener('dblclick', () => {
          yat = -34; yuk = 19; yakin = 1;
          tazele();
        });
      }
    } else if (sekme === 'guverte') {
      const guv = guverteBonusHesapla(v.guverteler);
      const canlar = guverteCanlariDuzelt(guv.duzeltilmis, v.guverteCanlar);
      const ahsapK = GUVERTE_KADEMELER[0], inciK = GUVERTE_KADEMELER[1];
      const enYuksekKurulu = guv.duzeltilmis.reduce((m, s, i) => (s >= 1 ? i : m), -1);
      const siradakiBos = guv.duzeltilmis.findIndex(x => x === 0);
      if (seciliGuverteIdx === null || seciliGuverteIdx < 0 || seciliGuverteIdx >= GUVERTE_SAYISI) {
        seciliGuverteIdx = siradakiBos >= 0 ? siradakiBos : 0;
      }
      const guverteGorsel = (sv, kilitli) => {
        const src = sv === 2 ? guverteInciImg : guverteAhsapImg;
        const alt = sv === 2 ? 'İnci Güverte' : sv === 1 ? 'Ahşap Güverte' : 'Kapalı Güverte';
        if (sv === 0) {
          return `<img src="${src}" alt="${alt}" draggable="false" style="filter:grayscale(100%) brightness(.22)"><img src="${kilitZincirImg}" alt="" class="ylk-zincir" draggable="false" style="opacity:${kilitli ? '.96' : '.78'}"><span class="ylk-kare-kilit">${kilitli ? '🔒' : '⛓️'}</span>`;
        }
        return `<img src="${src}" alt="${alt}" draggable="false">`;
      };
      const kartlar = guv.duzeltilmis.map((sv, idx) => {
        const siraAcik = idx === 0 || guv.duzeltilmis[idx - 1] >= 1 || idx <= enYuksekKurulu;
        const kilitli = !siraAcik && sv === 0;
        const secili = seciliGuverteIdx === idx;
        const renk = sv === 2 ? inciK.renkKod : sv === 1 ? ahsapK.renkKod : '#8a7a60';
        const maxD = sv === 2 ? inciK.dayaniklilik : ahsapK.dayaniklilik;
        const kalan = sv >= 1 ? canlar[idx] : 0;
        const kritikAz = sv >= 1 && kalan <= 5;
        const durumTxt = sv >= 1 ? `${kalan}/${maxD}` : kilitli ? 'Kilitli' : 'Kapalı';
        const durumCls = kritikAz ? 'tehlike' : sv === 2 ? 'takili' : sv === 1 ? 'acik' : '';
        const hoverAttr = sv >= 1 ? ` data-guv-hover="${sv}" data-guv-can="${kalan}"` : '';
        return `<button type="button" class="ylk-kart guv-kart${secili ? ' secili' : ''}${sv === 2 ? ' takili' : ''}${sv === 0 ? ' kilitli' : ''}" data-guv-sec="${idx}"${hoverAttr} style="--renk:${renk}">
          <div class="ylk-kart-ust">
            <b style="color:${renk}">${idx + 1}. Güverte</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare">
            ${guverteGorsel(sv, kilitli)}
          </div>
        </button>`;
      }).join('');

      const sIdx = seciliGuverteIdx;
      const sSv = guv.duzeltilmis[sIdx];
      const sAcik = sIdx === 0 || guv.duzeltilmis[sIdx - 1] >= 1 || sIdx <= enYuksekKurulu;
      const sRenk = sSv === 2 ? inciK.renkKod : sSv === 1 ? ahsapK.renkKod : '#e2c488';
      const sMaxD = sSv === 2 ? inciK.dayaniklilik : ahsapK.dayaniklilik;
      const sKalan = sSv >= 1 ? canlar[sIdx] : 0;
      const sSatBilgi = sSv >= 1 ? profil.guverteSatisFiyati(sIdx) : null;
      const sSatYazi = sSatBilgi ? paraMetinHTML(sSatBilgi.iade, sSatBilgi.para, { boyut: 14, isaret: '+' }) : '';
      const dayaniklilikMetin = sSv >= 1
        ? `<div class="guv-dayaniklilik${sKalan <= 5 ? ' uyari' : ''}"><b>${sKalan} / ${sMaxD}</b> batmaya karşı dayanıklıdır.</div>`
        : sAcik
        ? `<div class="guv-dayaniklilik">Ahşap Güverte <b>${ahsapK.dayaniklilik}</b>, İnci Güverte <b>${inciK.dayaniklilik}</b> batmaya karşı dayanıklıdır.</div>`
        : `<div class="guv-dayaniklilik uyari">Önce ${sIdx}. Güverteyi kurmalısın.</div>`;

      let aksButonlar = '';
      const ahsapFiyat = profil.marketFiyat(ahsapK.fiyat);
      const inciFiyat = profil.marketFiyat(inciK.fiyat);
      if (sSv === 0) {
        const ahsapPasif = !sAcik || v.altin < ahsapFiyat;
        const inciPasif = !sAcik || v.inci < inciFiyat;
        aksButonlar = `
          <button type="button" class="ylk-aks-btn ylk-kart-btn" data-guv-slot="${sIdx}" data-guv-sv="1" data-guv-hover="1" ${ahsapPasif ? 'disabled' : ''}>
            ${!sAcik ? `🔒 Önce ${sIdx}. Güverte` : `Ahşap Güverte Al · ${paraMetinHTML(ahsapFiyat, 'altin', { boyut: 14 })}`}
          </button>
          <button type="button" class="ylk-aks-btn inci ylk-kart-btn" data-guv-slot="${sIdx}" data-guv-sv="2" data-guv-hover="2" ${inciPasif ? 'disabled' : ''}>
            ${!sAcik ? `🔒 Önce ${sIdx}. Güverte` : `İnci Güverte Al · ${paraMetinHTML(inciFiyat, 'inci', { boyut: 14 })}`}
          </button>`;
      } else if (sSv === 1) {
        const inciPasif = v.inci < inciFiyat;
        aksButonlar = `
          <button type="button" class="ylk-aks-btn inci ylk-kart-btn" data-guv-slot="${sIdx}" data-guv-sv="2" data-guv-hover="2" ${inciPasif ? 'disabled' : ''}>
            İnci Güverteye Yükselt · ${paraMetinHTML(inciFiyat, 'inci', { boyut: 14 })}
          </button>
          <button type="button" class="ylk-aks-btn sat ylk-kart-btn" data-guv-sat="${sIdx}">
            Güverteyi Sat · ${sSatYazi}
          </button>`;
      } else {
        aksButonlar = `
          <button type="button" class="ylk-aks-btn sat ylk-kart-btn" data-guv-sat="${sIdx}">
            Güverteyi Sat · ${sSatYazi}
          </button>`;
      }

      icerik.innerHTML = `
        <div class="guv-duzen">
          <div class="guv-sol">
            <div class="ylk-track guv-track">${kartlar}</div>
            <div class="ylk-detay guv-detay" style="--renk:${sRenk}">
              <span class="ylk-det-arma">✦</span>
              <div class="ylk-detay-kare guv-det-kare">${guverteGorsel(sSv, !sAcik && sSv === 0)}</div>
              <div class="ylk-detay-orta">
                <div class="ylk-detay-bas" style="margin-bottom:4px">
                  <b style="color:${sRenk}">${sIdx + 1}. Güverte${sSv === 2 ? ' · İnci' : sSv === 1 ? ' · Ahşap' : ''}</b>
                </div>
                ${dayaniklilikMetin}
                <div class="guv-btn-satir${sSv === 2 ? ' tek' : ''}">${aksButonlar}</div>
              </div>
            </div>
          </div>
          <aside class="guv-ozet-panel">
            <div class="guv-ozet-bas">
              <b>Toplam Kazanım</b>
              <span class="ylk-durum acik">${guv.kuruluSayi}/${GUVERTE_SAYISI}</span>
            </div>
            <div class="guv-ozet-satir"><span>Top Yeri</span><b style="color:#ffe28a">+${guv.topEk}</b></div>
            <div class="guv-ozet-alt">(${guv.solEk} Sol · ${guv.sagEk} Sağ)</div>
            <div class="guv-ozet-satir"><span>Hız</span><b style="color:#8ef0ba">+%${guv.hizYuzde}</b></div>
            <div class="guv-ozet-satir"><span>Gövde Canı</span><b style="color:#ffd89a">+%${guv.hpYuzde}</b></div>
            <div class="guv-ozet-satir"><span>Hasar Engelleme</span><b style="color:#8ceeff">%${guv.hasarEngel}</b></div>
            <div class="guv-ozet-ipucu">Detay için güverte kartı veya satın alma butonunun üzerine gel.</div>
          </aside>
        </div>`;
      icerik.querySelectorAll('[data-guv-sec]').forEach(b => b.addEventListener('click', () => {
        seciliGuverteIdx = Number(b.dataset.guvSec);
        env.tooltipGizle?.();
        ciz();
      }));
      icerik.querySelectorAll('[data-guv-hover]').forEach(el => {
        const hSv = Number(el.dataset.guvHover);
        const hCan = el.dataset.guvCan ? Number(el.dataset.guvCan) : null;
        el.addEventListener('mouseenter', e => env.guverteTooltipGoster?.(hSv, e, hCan));
        el.addEventListener('mousemove', e => env.guverteTooltipGoster?.(hSv, e, hCan));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
      icerik.querySelectorAll('[data-guv-slot]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const slotIdx = Number(b.dataset.guvSlot);
        const hedefSv = Number(b.dataset.guvSv);
        const sonuc = profil.guverteAl(slotIdx, hedefSv);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        env.tooltipGizle?.();
        sesSat?.();
        guverteDegisti?.(sonuc.guverteler);
        ekonomiGuncelle?.();
        const sonraki = sonuc.guverteler.findIndex(x => x === 0);
        if (sonraki >= 0 && hedefSv === 2) seciliGuverteIdx = sonraki;
        else if (sonraki >= 0 && slotIdx + 1 < GUVERTE_SAYISI && sonuc.guverteler[slotIdx + 1] === 0) seciliGuverteIdx = slotIdx + 1;
        bildir(`🛡 ${slotIdx + 1}. Güverte (${sonuc.kademe.ad}) kuruldu!`, sonuc.kademe.renkKod);
        ciz();
      }));
      icerik.querySelectorAll('[data-guv-sat]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const slotIdx = Number(b.dataset.guvSat);
        const sonuc = profil.guverteSat(slotIdx);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff7866'); return; }
        env.tooltipGizle?.();
        sesSat?.();
        guverteDegisti?.(sonuc.guverteler);
        ekonomiGuncelle?.();
        const birim = sonuc.para === 'inci' ? 'İnci' : 'Altın';
        bildir(`🛡 ${slotIdx + 1}. ${sonuc.kademe.ad} satıldı (+${sonuc.iade.toLocaleString('tr-TR')} ${birim})`, sonuc.para === 'inci' ? '#8ceeff' : '#ffe28a');
        ciz();
      }));
    } else if (sekme === 'yelken') {
      const kademeSet = new Set(v.sahipYelkenKademeler || []);
      const elitGemiVar = elitGemiyeSahipMi(v.sahipGemiler);
      const sv1Idx = FLOAT_SIRA[0];
      const sv1Fiyat = profil.marketFiyat(FLOAT_KADEMELER[sv1Idx].fiyat);
      const paketKartlar = OZEL_YELKEN_PAKETLERI.map((pkt, gi) => {
        const acikSayi = FLOAT_KADEMELER.filter((_, i) => kademeSet.has(`${pkt.id}:${i}`)).length;
        const acik = acikSayi > 0;
        const siraAcik = elitYelkenSiraAcikMi(pkt, kademeSet, elitGemiVar);
        const zincirli = !elitGemiVar || (!siraAcik && !acik);
        const imgUrl = YELKEN_GORSEL_URL[pkt.gorselId] || '';
        const durumTxt = acik ? `${acikSayi}/3` : siraAcik ? paraMetinHTML(sv1Fiyat, 'inci', { boyut: 13 }) : 'Kilitli';
        const durumCls = acik ? 'acik' : siraAcik ? 'al' : '';
        const pips = [1, 2, 3].map(no => `<span class="ylk-pip${acikSayi >= no ? ' dolu' : ''}"></span>`).join('');
        const enYuksekIdx = [...FLOAT_SIRA].reverse().find(i => kademeSet.has(`${pkt.id}:${i}`));
        const altBilgi = !elitGemiVar
          ? 'Elit Gemi Gerekli'
          : acik
          ? (FLOAT_KADEMELER[enYuksekIdx]?.ad || 'Yıpranmış')
          : siraAcik
          ? 'Yıpranmış → Yeni Çıkmış'
          : `Önce ${pkt.elitSira - 1}. Seviye (3/3)`;
        const siradakiIdx = FLOAT_SIRA.find(i => !kademeSet.has(`${pkt.id}:${i}`));
        const siradakiK = siradakiIdx != null ? FLOAT_KADEMELER[siradakiIdx] : null;
        const siradakiFiyat = siradakiK ? profil.marketFiyat(siradakiK.fiyat) : 0;
        const anaBtn = !elitGemiVar
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-elit-kilit="1" disabled>⛓️ Elit Gemi</button>`
          : !siraAcik && !acik
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-sira-kilit="${pkt.elitSira - 1}" disabled>🔒 Önce ${pkt.elitSira - 1}. Seviye</button>`
          : siradakiK
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-kademeal="${pkt.id}" data-kidx="${siradakiIdx}" data-kfiyat="${siradakiK.fiyat}" ${v.inci >= siradakiFiyat ? '' : 'disabled'}>${acik ? `Yükselt · ${paraMetinHTML(siradakiFiyat, 'inci', { boyut: 14 })}` : `Kilidi Aç · ${paraMetinHTML(siradakiFiyat, 'inci', { boyut: 14 })}`}</button>`
          : `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-paketbak="${pkt.id}">✓ 3/3 · Gemimde Kuşan</button>`;
        const bag = gi < OZEL_YELKEN_PAKETLERI.length - 1 ? (() => {
          const snr = OZEL_YELKEN_PAKETLERI[gi + 1];
          const snrAcik = elitYelkenSiraAcikMi(snr, kademeSet, elitGemiVar);
          return `<div class="ylk-bag${snrAcik ? ' acik' : ''}" style="--renk:${pkt.renkKod}"><span class="ylk-bag-hat"></span><small>${elitYelkenTamMi(pkt, kademeSet) ? '✓' : '→'}</small></div>`;
        })() : '';
        return `<div class="ylk-kart${zincirli ? ' kilitli' : ''}" data-yp-hover="${pkt.id}" style="--renk:${pkt.renkKod}">
          <div class="ylk-kart-ust">
            <b style="color:${acik || siraAcik ? pkt.renkKod : '#8c7a5f'}">${pkt.elitSira}. Seviye</b>
            <span class="ylk-durum ${durumCls}">${durumTxt}</span>
          </div>
          <div class="ylk-kare">
            ${imgUrl ? `<img src="${imgUrl}" alt="${pkt.ad}" draggable="false" style="${acik ? '' : 'filter:grayscale(45%) brightness(.65)'}">` : ''}
            ${zincirli ? `<img src="${kilitZincirImg}" alt="" class="ylk-zincir" draggable="false"><span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-pips">${pips}</div>
          <div class="ylk-ad">${pkt.ad}</div>
          <div class="ylk-alt">${altBilgi}</div>
          ${anaBtn}
        </div>${bag}`;
      }).join('');
      const ustUyari = !elitGemiVar
        ? `<div class="ter-ust-not" style="border-color:#ff7864;background:linear-gradient(90deg,rgba(98,22,18,.88),rgba(42,12,10,.92));color:#ffe4c8"><b>⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!</b> Önce <b>⚓ Gemiler</b> sekmesinden <b>ELİT GEMİ</b> satın alarak ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenlerin zincirlerini kır.</div>`
        : `<div class="ter-ust-not"><b>★ ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenler</b> — Her yelkeni <b>Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış (3/3)</b> tamamladıkça sıradaki seviye açılır.</div>`;
      icerik.innerHTML = `
        ${ustUyari}
        <div class="ylk-track" style="padding:12px 4px">${paketKartlar}</div>`;

      icerik.querySelectorAll('[data-elit-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir('⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!', '#ff8470');
      }));
      icerik.querySelectorAll('[data-sira-kilit]').forEach(b => b.addEventListener('click', () => {
        bildir(`⛓️ Önce ${b.dataset.siraKilit}. Seviye Elit Yelkeni açmalısın!`, '#ffd27a');
      }));
      icerik.querySelectorAll('[data-paketbak]').forEach(b => b.addEventListener('click', () => {
        env.tooltipGizle?.();
        vitrinAc?.(b.dataset.paketbak);
      }));
      icerik.querySelectorAll('[data-kademeal]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const pid = b.dataset.kademeal;
        const kidx = Number(b.dataset.kidx);
        const kfiyat = Number(b.dataset.kfiyat);
        const sonuc = profil.yelkenKademeAl(pid, kidx, kfiyat);
        if (!sonuc.ok) { bildir(sonuc.hata, '#ff8a7a'); return; }
        sesSat?.();
        ekonomiGuncelle?.();
        env.paketTak?.(pid, kidx, false);
        bildir(`⚓ ${sonuc.paket.ad} · ${FLOAT_KADEMELER[kidx].ad} açıldı ve gemine takıldı!`, sonuc.paket.renkKod);
        ciz();
      }));
    } else if (sekme === 'toplar') {
      const satirlar = TOP_SEVIYELER.map(s => {
        const ornek = topOlustur(s.sv, null, () => .99, false);
        const inciMi = s.para === 'inci';
        const topFiyat = profil.marketFiyat(s.fiyat);
        const fiyatYazi = paraMetinHTML(topFiyat, inciMi ? 'inci' : 'altin', { boyut: 14 });
        const yetiyor = inciMi ? v.inci >= topFiyat : v.altin >= topFiyat;
        return `<div class="ter-satir${inciMi ? ' inci-kart' : ''}" data-esya-hover="${hoverKaydet('top_' + s.sv, ornek)}">
          <div class="ter-ikon kare-esya kalite-${s.kaliteSinif || 1}">${esyaIkonSVG(ornek)}</div>
          <div class="ter-bilgi">
            <b style="color:${s.renkKod}">${inciMi ? '★ ' : ''}${ornek.ad}</b>
            <small>İsabet <b>%${ornek.isabet}</b> · Kritik <b>%${ornek.kritik}</b> · Menzil <b>${ornek.menzil} m</b> · Krit. Hasar <b>+%${ornek.kritikHasar ?? 45}</b> · Dolum <b>${ornek.dolum} sn</b> · Zırh Delme <b>%${ornek.zirhDelme}</b></small>
          </div>
          <button class="ter-btn ${inciMi ? 'inci' : 'altin'}" data-topal="${s.sv}" ${yetiyor ? '' : 'disabled'}>Satın Al · ${fiyatYazi}</button>
        </div>`;
      }).join('');
      icerik.innerHTML = `
        <div class="ter-ust-not"><b>⚔ 3 Kademeli Savaş Topları (6 Net Özellik)</b> — Başlangıçta <b>Demir Top</b> (${TOP_SEVIYELER[0].fiyat} Altın · %${TOP_SEVIYELER[0].isabet} İsabet · ${TOP_SEVIYELER[0].menzil}m · ${TOP_SEVIYELER[0].dolum}s), ardından <b>Altın Top</b> (${TOP_SEVIYELER[1].fiyat.toLocaleString('tr-TR')} Altın · %${TOP_SEVIYELER[1].isabet} İsabet · ${TOP_SEVIYELER[1].menzil}m · ${TOP_SEVIYELER[1].dolum}s) ve elit <b>İnci Top</b> (${TOP_SEVIYELER[2].fiyat} İnci · %${TOP_SEVIYELER[2].isabet} İsabet · ${TOP_SEVIYELER[2].menzil}m · ${TOP_SEVIYELER[2].dolum}s · %${TOP_SEVIYELER[2].zirhDelmeBaz} Zırh Delme) ile donan!</div>
        <div class="ter-liste">${satirlar}</div>`;
      hoverBagla();
      icerik.querySelectorAll('[data-topal]').forEach(b => b.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const sv = Number(b.dataset.topal), s = TOP_SEVIYELER.find(x => x.sv === sv) || TOP_SEVIYELER[0];
        const ucret = profil.marketFiyat(s.fiyat);
        if (s.para === 'inci' ? v.inci < ucret : v.altin < ucret) return;
        const yeni = topOlustur(s.sv);
        if (!env.esyaEkle(yeni, true)) return;
        s.para === 'inci' ? profil.inciEkle(-ucret) : profil.altinEkle(-ucret);
        sesSat?.(); ekonomiGuncelle?.(); ciz();
      }));
    } else if (sekme === 'ihale') {
      const slot = aktifIhaleSlotlariAl();
      if (!v.ihaleVeri || typeof v.ihaleVeri !== 'object') v.ihaleVeri = { gecmis: [], kazanilan: 0, teklifler: {}, filoHaracHavuz: 0 };
      if (!v.ihaleVeri.teklifler) v.ihaleVeri.teklifler = {};
      const teklifler = v.ihaleVeri.teklifler;
      const filoHaracHavuz = Math.round(Number(v.ihaleVeri.filoHaracHavuz) || 0);

      const ihaleOdulVer = kod => {
        if (kod === 'kar_gullesi_250') {
          v.cephane.kar = (v.cephane.kar || 0) + 250;
          return '+250 Kar Güllesi';
        }
        if (kod === 'inci_top') {
          env.esyaEkle(topOlustur(3), true);
          return '1× İnci Top (Sv.1)';
        }
        if (kod === 'run_anahtari') {
          if (v.kartSistemi) v.kartSistemi.kazanAnahtar = (v.kartSistemi.kazanAnahtar || 0) + 1;
          return '1× Rün Anahtarı';
        }
        if (kod === 'inci_guverte') {
          const bosIdx = (v.guverteler || []).findIndex(g => g < 2);
          if (bosIdx >= 0) {
            v.guverteler[bosIdx] = 2;
            v.guverteCanlar[bosIdx] = GUVERTE_DAYANIKLILIK[2] || 60;
            guverteDegisti?.(v.guverteler);
            return `${bosIdx + 1}. Yuva İnci Güverte`;
          }
          profil.inciEkle(120);
          return '120 İnci (8/8 İnci Güverte dolu)';
        }
        return 'İhale Ödülü';
      };

      const kartlar = slot.urunler.map(u => {
        const kayit = teklifler[u.id] || { benimTeklif: 0, rakipTeklif: u.tabanFiyat, sonuclandi: false };
        const mevcutEnYuksek = Math.max(u.tabanFiyat, kayit.benimTeklif || 0, kayit.rakipTeklif || 0);
        const siradakiTeklif = kayit.benimTeklif > 0 ? mevcutEnYuksek + u.minArtis : u.tabanFiyat;
        const farkOdeme = Math.max(0, siradakiTeklif - (kayit.benimTeklif || 0));
        const yetiyor = u.acik && !kayit.sonuclandi && v.altin >= farkOdeme;
        const ondeMi = kayit.benimTeklif >= mevcutEnYuksek && kayit.benimTeklif > 0;
        const haracOnizleme = ihaleHaracDagit(siradakiTeklif, kayit.rakipTeklif || 0, 2);
        return `<div class="ter-satir${u.tur === 'gunluk22' ? ' inci-kart' : ''}" style="opacity:${u.acik ? '1' : '.72'}">
          <div class="ter-ikon kare-esya kalite-${u.tur === 'gunluk22' ? 4 : 3}" style="display:flex;align-items:center;justify-content:center;font-size:22px">${u.kod === 'inci_guverte' ? '🛡' : u.kod === 'kar_gullesi_250' ? '❄️' : u.kod === 'inci_top' ? '💣' : '🔑'}</div>
          <div class="ter-bilgi">
            <b style="color:${u.tur === 'gunluk22' ? '#7ee4ff' : '#ffe28a'}">${u.ad} <span style="font-size:11px;opacity:.85">(${u.tur === 'gunluk22' ? 'TSİ 22:00 Günlük' : 'Saatlik'} · ⏱ ${sureBicimle(u.kalanSn)})</span></b>
            <small>${u.aciklama}</small>
            <small style="color:#d9c8a2">Mevcut Teklif: <b style="color:#ffe28a">${paraMetinHTML(mevcutEnYuksek, 'altin', { boyut: 13 })}</b>${kayit.benimTeklif > 0 ? ` · Senin Teklifin: <b style="color:${ondeMi ? '#72ffb8' : '#ff9468'}">${paraMetinHTML(kayit.benimTeklif, 'altin', { boyut: 13 })}</b>` : ''} · Filo Adası Pazar Haracı (%5): <b>${paraMetinHTML(haracOnizleme.toplamHarac, 'altin', { boyut: 13, isaret: '+' })}</b></small>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;min-width:168px">
            <button type="button" class="ter-btn altin" data-ihale-teklif="${u.id}" ${yetiyor ? '' : 'disabled'}>
              ${kayit.sonuclandi ? '✓ Sonuçlandı' : !u.acik ? '🔒 22:00 Bekleniyor' : `Teklif Ver · ${paraMetinHTML(siradakiTeklif, 'altin', { boyut: 14 })}`}
            </button>
            ${kayit.benimTeklif > 0 && !kayit.sonuclandi ? `<button type="button" class="ter-btn inci" data-ihale-bitir="${u.id}">⚡ Turu Sonuçlandır</button>` : ''}
          </div>
        </div>`;
      }).join('');

      icerik.innerHTML = `
        <div class="ter-ust-not">
          <b>🔨 Gizli Koy Saatlik &amp; TSİ 22:00 Altın İhalesi</b> — Kazananın Altını silinir; kaybeden tekliflerin <b>%85'i iade edilir</b>, <b>%15'i kesilir</b> (<b>%10</b> kalıcı yanar · <b>%5</b> Filo Adası sahibi filolara eşit <b>Pazar Haracı</b> olarak dağıtılır).
          <span style="display:inline-block;margin-left:8px;color:#8ef0ba">Biriken Filo Pazar Haracı: <b>${paraMetinHTML(filoHaracHavuz, 'altin', { boyut: 13 })}</b></span>
        </div>
        <div class="ter-liste">${kartlar}</div>`;

      icerik.querySelectorAll('[data-ihale-teklif]').forEach(btn => btn.addEventListener('click', () => {
        if (!limanAlimKontrol()) return;
        const uid = btn.dataset.ihaleTeklif;
        const u = slot.urunler.find(x => x.id === uid);
        if (!u || !u.acik) return;
        const kayit = teklifler[uid] || { benimTeklif: 0, rakipTeklif: u.tabanFiyat, sonuclandi: false };
        if (kayit.sonuclandi) return;
        const enYuksek = Math.max(u.tabanFiyat, kayit.benimTeklif || 0, kayit.rakipTeklif || 0);
        const yeniTeklif = kayit.benimTeklif > 0 ? enYuksek + u.minArtis : u.tabanFiyat;
        const fark = Math.max(0, yeniTeklif - (kayit.benimTeklif || 0));
        if (v.altin < fark) { bildir('Yeterli Altın yok!', '#ff7866'); return; }
        profil.altinEkle(-fark);
        kayit.benimTeklif = yeniTeklif;
        teklifler[uid] = kayit;
        profil.kaydet();
        sesSat?.();
        ekonomiGuncelle?.();
        bildir(`🔨 ${u.ad} için ${yeniTeklif.toLocaleString('tr-TR')} Altın teklif verildi!`, '#ffe28a');
        ciz();
      }));

      icerik.querySelectorAll('[data-ihale-bitir]').forEach(btn => btn.addEventListener('click', () => {
        const uid = btn.dataset.ihaleBitir;
        const u = slot.urunler.find(x => x.id === uid);
        const kayit = teklifler[uid];
        if (!u || !kayit || kayit.sonuclandi || !(kayit.benimTeklif > 0)) return;
        const kazandiMi = kayit.benimTeklif >= (kayit.rakipTeklif || u.tabanFiyat);
        kayit.sonuclandi = true;
        if (kazandiMi) {
          const dagilim = ihaleHaracDagit(kayit.benimTeklif, kayit.rakipTeklif || 0, 1);
          v.ihaleVeri.filoHaracHavuz = (v.ihaleVeri.filoHaracHavuz || 0) + dagilim.toplamHarac;
          v.ihaleVeri.kazanilan = (v.ihaleVeri.kazanilan || 0) + 1;
          const odulAd = ihaleOdulVer(u.kod);
          profil.kaydet();
          sesSat?.();
          ekonomiGuncelle?.();
          bildir(`🏆 İHALE KAZANILDI: ${odulAd}! (%5 Filo Pazar Haracı: +${dagilim.toplamHarac.toLocaleString('tr-TR')} Altın)`, '#72ffb8');
        } else {
          const dagilim = ihaleHaracDagit(kayit.rakipTeklif, kayit.benimTeklif, 1);
          v.ihaleVeri.filoHaracHavuz = (v.ihaleVeri.filoHaracHavuz || 0) + dagilim.toplamHarac;
          profil.altinEkle(dagilim.kayipIade);
          profil.kaydet();
          ekonomiGuncelle?.();
          bildir(`🔨 İhale kaybedildi: ${dagilim.kayipIade.toLocaleString('tr-TR')} Altın (%85) iade edildi, %15 kesildi (%5 Filo Pazar Haracı).`, '#ffad5c');
        }
        ciz();
      }));
    } else {
      const kuzeyAcildi = kuzeyAcikKontrol
        ? !!kuzeyAcikKontrol()
        : (profil.kuzeyAcikMi() || !!v.kuzeyGirisGoruldu || aktifHaritaAl() === 'map2');

      const ITEM_LISTE = [
        {
          id: 'demir',
          ad: 'Standart Demir Gülle',
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'altin',
          fiyat: 2000,
          renk: '#e2c488',
          stok: v.cephane.demir || 0,
          acik: true,
          kisa: '+1.000 Gülle · Standart Top Mühimmatı',
          detay: 'Her denizde kullanılan standart ağır demir gülle. Tek seferde 1.000 adet ikmal edilir; Alt Bar Gülle kutusundan kuşanılır.',
          gorsel: `<img src="${demirGulleImg}" alt="Standart Demir Gülle" draggable="false">`
        },
        {
          id: 'kar',
          ad: 'Kar Güllesi',
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'inci',
          fiyat: 30,
          renk: '#8ceeff',
          stok: v.cephane.kar || 0,
          acik: kuzeyAcildi,
          kilitNot: '2. Harita (Donmuş Kuzey) açıldığında tüm denizlerden alınır',
          kisa: '+1.000 Gülle · +%8 Buz Hasarı & 3.5 sn Yavaşlatma',
          detay: 'İsabette +%8 buz hasarı vurur ve hedef gemiyi 3.5 sn yavaşlatarak manevra kaçınmasını kırar. 2. Harita (Donmuş Kuzey) açıldıktan sonra her haritadan İnci ile 1.000\'er adet alınabilir.',
          gorsel: `<img src="${karGulleImg}" alt="Kar Güllesi" draggable="false">`
        },
        {
          id: 'barut',
          ad: 'Kara Barut',
          tus: 'Alt Bar · Barut',
          adet: 1000,
          para: 'altin',
          fiyat: 2500,
          renk: '#ffb866',
          stok: v.cephane.barut || 0,
          acik: true,
          kisa: '+1.000 Barut · +%6 Salvo Hasarı & Kor Efekt',
          detay: 'Alt Bar Barut kutusuyla açıldığında tüm top salvolarına +%6 ek barut hasarı ve kor ateş izi verir. Atış başına harcanan gülle kadar barut tüketir.',
          gorsel: `<img src="${barutImg}" alt="Kara Barut" draggable="false">`
        },
        {
          id: 'fici',
          ad: 'Deniz Mayını',
          tus: 'Alt Bar · Mayın',
          adet: 10,
          para: 'altin',
          fiyat: 240,
          renk: '#ff9468',
          stok: v.cephane.fici || 0,
          acik: true,
          kisa: '+10 Mayın · 38 + %8 Hedef Canı Alan Hasarı',
          detay: 'Alt Bar Mayın kutusuyla geminin dümen suyuna bırakılır; temas eden takipçi gemilere 38 + maksimum canlarının %8\'i kadar ağır patlama hasarı verir.',
          gorsel: `<img src="${mayinIkonImg}" alt="Deniz Mayını" draggable="false">`
        }
      ];

      if (!ITEM_LISTE.some(x => x.id === seciliItemId)) seciliItemId = 'demir';
      const secili = ITEM_LISTE.find(x => x.id === seciliItemId) || ITEM_LISTE[0];

      const itemAl = item => {
        if (!limanAlimKontrol()) return;
        if (!item.acik) {
          bildir('🔒 Kar Güllesi için önce 2 Korsan Ailesi harita parçasını toplayıp 2. Haritayı (Donmuş Kuzey) açmalısın!', '#8eeaff');
          return;
        }
        const inciMi = item.para === 'inci';
        const ucret = profil.marketFiyat(item.fiyat);
        if (inciMi ? v.inci < ucret : v.altin < ucret) {
          bildir(inciMi ? `Yeterli İncin yok! (${ucret.toLocaleString('tr-TR')} İnci gerekli)` : `Yeterli Altının yok! (${ucret.toLocaleString('tr-TR')} Altın gerekli)`, '#ff7866');
          return;
        }
        if (inciMi) profil.inciEkle(-ucret);
        else profil.altinEkle(-ucret);
        v.cephane[item.id] = (v.cephane[item.id] || 0) + item.adet;
        profil.kaydet(); sesSat?.(); ekonomiGuncelle?.();
        const adetTxt = item.adet.toLocaleString('tr-TR');
        bildir(
          item.id === 'kar'
            ? `❄️ +${adetTxt} Kar Güllesi alındı! Alt Bar Gülle kutusundan kuşanabilirsin.`
            : item.id === 'barut'
              ? `🔥 +${adetTxt} Kara Barut alındı! Alt Bar Barut kutusuyla Barutlu Atışı (+%6 Hasar) açabilirsin.`
              : item.id === 'fici'
                ? `💣 +${adetTxt} Deniz Mayını alındı! Alt Bar Mayın kutusuyla suya bırakabilirsin.`
                : `+${adetTxt} Standart Demir Gülle alındı!`,
          item.renk
        );
        onItemAlindi?.(item.id);
        ciz();
      };

      const kartlar = ITEM_LISTE.map(it => {
        const inciMi = it.para === 'inci';
        const itFiyat = profil.marketFiyat(it.fiyat);
        const yetiyor = it.acik && (inciMi ? v.inci >= itFiyat : v.altin >= itFiyat);
        const fiyatTxt = paraMetinHTML(itFiyat, inciMi ? 'inci' : 'altin', { boyut: 14 });
        const adetTxt = it.adet.toLocaleString('tr-TR');
        const isSec = secili.id === it.id;
        return `<div class="ylk-kart${isSec ? ' secili' : ''}${!it.acik ? ' kilitli' : ''}" data-item-sec="${it.id}" style="--renk:${it.renk}">
          <div class="ylk-kart-ust">
            <b style="color:${it.renk}">${it.tus}</b>
            <span class="ylk-durum ${it.acik ? 'acik' : ''}">${it.acik ? `Stok: ${it.stok.toLocaleString('tr-TR')}` : '🔒 2. Harita'}</span>
          </div>
          <div class="ylk-kare">
            ${it.gorsel}
            ${!it.acik ? `<img src="${kilitZincirImg}" alt="" class="ylk-zincir" draggable="false"><span class="ylk-kare-kilit">🔒</span>` : ''}
          </div>
          <div class="ylk-ad">${it.ad}</div>
          <div class="ylk-alt">${it.kisa}</div>
          <button type="button" class="ylk-aks-btn ylk-kart-btn${inciMi ? ' inci' : ''}" data-item-al="${it.id}" ${yetiyor ? '' : 'disabled'}>
            ${!it.acik ? '🔒 2. Harita Gerekli' : `+${adetTxt} Al (${fiyatTxt})`}
          </button>
        </div>`;
      }).join('');

      const sInci = secili.para === 'inci';
      const sFiyat = profil.marketFiyat(secili.fiyat);
      const sYetiyor = secili.acik && (sInci ? v.inci >= sFiyat : v.altin >= sFiyat);
      const sFiyatTxt = paraMetinHTML(sFiyat, sInci ? 'inci' : 'altin', { boyut: 14 });
      const sAdetTxt = secili.adet.toLocaleString('tr-TR');

      icerik.innerHTML = `
        <div class="ter-v1-duzen">
          <div class="ylk-ust">
            <div class="ylk-ust-sol">
              <span class="ylk-etiket">CEPHANE &amp; SAVAŞ İTEMLERİ</span>
              <span>Gülle ve barutlar <b>1.000'lik</b> paketlerle alınır · ❄️ Kar Güllesi 2. Harita açıldığında tüm denizlerde aktiftir</span>
            </div>
          </div>
          <div class="ylk-track item-track">${kartlar}</div>
          <div class="ylk-detay" style="--renk:${secili.renk}">
            <span class="ylk-det-arma">✦</span>
            <div class="ylk-detay-kare">${secili.gorsel}</div>
            <div class="ylk-detay-orta">
              <div class="ylk-detay-bas">
                <b style="color:${secili.renk}">${secili.ad}</b>
                <span class="ylk-etiket" style="border-color:${secili.renk};color:${secili.renk}">${secili.tus}</span>
                <span class="ylk-durum acik">Mevcut Stok: ${secili.stok.toLocaleString('tr-TR')}</span>
              </div>
              <div class="ylk-detay-ozet" style="margin-bottom:0">${secili.detay}</div>
            </div>
            <div class="ylk-detay-sag">
              ${!secili.acik
                ? `<div class="ylk-detay-sart kilit">🔒 ${secili.kilitNot}</div>`
                : `<div class="ylk-detay-sart">Paket: <b style="color:${sInci ? '#8ceeff' : '#ffe28a'}">+${sAdetTxt} Adet · ${sFiyatTxt}</b></div>`}
              <button type="button" class="ylk-aks-btn${sInci ? ' inci' : ''}" data-item-al="${secili.id}" ${sYetiyor ? '' : 'disabled'}>
                ${!secili.acik ? '🔒 2. Harita Gerekli' : `+${sAdetTxt} Satın Al · ${sFiyatTxt}`}
              </button>
            </div>
          </div>
        </div>`;

      icerik.querySelectorAll('[data-item-sec]').forEach(el => el.addEventListener('click', ev => {
        if (ev.target?.closest?.('[data-item-al]')) return;
        seciliItemId = el.dataset.itemSec;
        ciz();
      }));
      icerik.querySelectorAll('[data-item-al]').forEach(b => b.addEventListener('click', ev => {
        ev.stopPropagation();
        const hedef = ITEM_LISTE.find(x => x.id === b.dataset.itemAl);
        if (!hedef) return;
        seciliItemId = hedef.id;
        itemAl(hedef);
      }));
    }
    denizBantEkle();
  }

  sekmeler.forEach(b => b.addEventListener('click', () => {
    const hedef = b.dataset.sekme;
    const sv = profil?.veri?.seviye || 1;
    if (!ozellikAcikMi(hedef, sv, !!zorlaAcikAl?.())) {
      bildir?.(kilitMesaji(hedef, sv), '#ffd27a');
      return;
    }
    sekme = hedef;
    sekmeler.forEach(x => x.classList.toggle('aktif', x === b));
    ciz();
  }));
  kapatBtn?.addEventListener('click', () => acKapa(false));

  function acKapa(zorla, acilacakSekme = null) {
    if (acilacakSekme) {
      const sv = profil?.veri?.seviye || 1;
      const gecerli = ['gemiler', 'guverte', 'yelken', 'toplar', 'ikmal', 'ihale'].includes(acilacakSekme) ? acilacakSekme : 'gemiler';
      sekme = ozellikAcikMi(gecerli, sv, !!zorlaAcikAl?.()) ? gecerli : 'gemiler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
    }
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    acik = hedefAcik;
    modal?.classList.toggle('acik', acik);
    marketUstBtn?.classList.toggle('aktif', acik);
    if (acik) { ciz(); onAcildi?.(); }
    else env.tooltipGizle?.();
  }

  return {
    get acik() { return acik; },
    acKapa,
    ciz: () => { if (acik) ciz(); },
    pazarGuncelle() {},
    liderlikGuncelle() {},
    // Liman · Tüccar vitrini: her kategoriden öne çıkan ürün (tıklanınca Market'in o sekmesi açılır)
    vitrinOzet() {
      const v = profil.veri;
      const fiyatYaz = (f, para) => {
        if (!f) return 'Başlangıç';
        const net = para === 'sikke' ? f : profil.marketFiyat(f);
        return `${net.toLocaleString('tr-TR')} ${para === 'inci' ? 'İnci' : para === 'sikke' ? 'Sikke' : 'Altın'}`;
      };
      const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id));
      const ana = GEMI_MODELLERI.filter(m => !m.koleksiyon && !m.kuzeyOzel);
      const siradaki = ana.find(m => !sahipSet.has(m.id) && !m.bossDrop) || ana[ana.length - 1];
      const topSv = TOP_SEVIYELER[TOP_SEVIYELER.length - 1];
      const topOrnek = topOlustur(topSv.sv, null, () => .99, false);
      const pkt = OZEL_YELKEN_PAKETLERI[0];
      const guv = GUVERTE_KADEMELER[GUVERTE_KADEMELER.length - 1];
      const elitVar = elitGemiyeSahipMi(v.sahipGemiler);
      return [
        { sekme: 'gemiler', baslik: 'Gemiler', etiket: sahipSet.has(siradaki.id) ? 'Filonun yıldızı' : 'Sıradaki gemin', ad: siradaki.ad, fiyat: fiyatYaz(siradaki.fiyat, siradaki.para), para: siradaki.para, gorsel: gemiPortreleri[siradaki.id] || '', renk: siradaki.renkKod, kilit: '' },
        { sekme: 'toplar', baslik: 'Toplar', etiket: 'En güçlü top', ad: topOrnek.ad, fiyat: fiyatYaz(topSv.fiyat, topSv.para), para: topSv.para, ikon: esyaIkonSVG(topOrnek), renk: topSv.renkKod },
        { sekme: 'yelken', baslik: 'Elit Yelkenler', etiket: elitVar ? 'Elit koleksiyon' : 'Elit Gemi ile açılır', ad: pkt.ad, fiyat: fiyatYaz(FLOAT_KADEMELER[FLOAT_SIRA[0]].fiyat, 'inci'), para: 'inci', gorsel: YELKEN_GORSEL_URL[pkt.gorselId] || '', renk: '#8ceeff', kilit: elitVar ? '' : 'Elit' },
        { sekme: 'guverte', baslik: 'Güverteler', etiket: 'Gemini güçlendir', ad: guv.ad, fiyat: fiyatYaz(guv.fiyat, guv.para), para: guv.para, gorsel: guv.para === 'inci' ? guverteInciImg : guverteAhsapImg, renk: '#f2cf7e' }
      ];
    }
  };
}
