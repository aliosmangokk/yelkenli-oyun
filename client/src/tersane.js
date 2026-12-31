import { seviyeGerek, rutbeAdi, aktifHaritaAl, OYUN_MAX_SEVIYE } from '../../shared/sim.js';
import { HARITALAR, gecerliHaritaId } from '../../shared/haritalar.js';
import { haritaAcilisVarsayilan, haritaAcilisTemizle, haritaHaklari, haritaHakkiKullan, haritaGirisKontrol, haritaYolu, hakGorevSayisi, RUH_ACIK } from '../../shared/ilerleme.js';
import { HARITA_DUZENI } from '../../shared/haritaDuzeni.js';
import { KUZEY_GOREV_SABLON, sureBicimle, tsiSaatBilgi } from '../../shared/kuzeyIcerik.js';
import { IHALE_URUNLERI, ihaleSaatBilgi, ihaleTeklifTutarTemizle, ihaleHaracPayi } from '../../shared/faz2Ekonomi.js';
import { filoVergiYaz } from '../../shared/filo.js';
import { muhurluSiseleriTemizle, filoAdalariVarsayilan, filoAdalariTemizle, adaGorevHaraciHesapla } from '../../shared/haritaCanlilik.js';
import { ticaretVarsayilan, ticaretVeriTemizle, muhafizPayTemizle, DENIZ_ADI } from '../../shared/ticaret.js';
import { MAX_RUTBE, rutbeBilgi } from '../../shared/rutbe.js';
import { seyirVarsayilan, seyirTemizle, seyirGemiSicilAl, seyirGunlukEkle, seyirBasarimKontrol } from '../../shared/seyirDefteri.js';
import { kanDavasiVarsayilan, kanDavasiTemizle, kanDavasiBatirildimKaydet, kanDavasiZaferKaydet } from '../../shared/kanDavasi.js';
import { MAP1_GOREV_SABLON } from '../../shared/map1Gorevler.js';
import { KAN_DENIZI, kanBittiMi } from '../../shared/gunlukGorev.js';
import { kesintiliFiyat } from '../../shared/filoAda.js';
import { haracSeridiHTML } from './ticariHarita.js';
import { SANTORINI_GOREV_SABLON, RUH_GOREV_SABLON } from '../../shared/ruhVeSantoriniGorevler.js';
import { HARITA_GOREVLERI, seriTaze } from '../../shared/haritaGorevleri.js';
import { OZELLIK_SLOT_SAYISI, ozellikSlotlariDogrula, ozellikBul } from '../../shared/ozellikler.js';
import { kaptanStat, kaptanPuan, kaptanHarcananPuan } from '../../shared/kaptanKartlari.js';
import { kartSistemiVarsayilan, kartSistemiTemizle } from './kaptanKart/oyunBagla.js';
import {
  AKTIF_MAX_INCI_TOP_SV, inciTopSeviyeVeri,
  OZEL_TOPLAR, ozelTopBul, ozelTopSeviyeVeri, ozelTopPasifMetin, ozelTopPasifDegerKisa
} from '../../shared/ekipman.js';
import {
  barutImg, kilitZincirImg, guverteAhsapImg, guverteInciImg, GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, GUVERTE_KADEMELER, guverteBonusHesapla, guverteCanlariDuzelt, TOP_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI, OZEL_YELKEN_PAKETLERI, FLOAT_KADEMELER, FLOAT_SIRA,
  esyaIkonSVG, topOlustur, zipkinUret, elitGemiyeSahipMi, elitYelkenTamMi, elitYelkenAcikMi, elitYelkenSiraAcikMi, inciTopGorselAl, ozelTopGorselAl, topGorselAl, INCI_TOP_RENK
} from './envanter.js';
import { YELKEN_GORSEL_URL, GOVDE_PALETLERI } from './render/gemi.js';
import demirGulleImg from './assets/hud/demir.webp';
import karGulleImg from './assets/hud/kar.webp';
import korGulleImg from './assets/hud/kor.webp';
import firtinaGulleImg from './assets/hud/firtina.webp';
import havaiGulleImg from './assets/hud/havai.webp';
import mayinIkonImg from './assets/hud/mayin.webp';
import { aoeMiniBakiyeHTML, paraMetinHTML, ALTIN_SVG, INCI_SVG, RUH_KRISTAL_SVG } from './paraIkon.js';

// Sade & Heybetli Tersane / Mağaza [B]:
// 4 net sekme: GEMİLER (Heybetli 3D Vitrin) · YELKENLER (500 İnci Float Paketleri) · TOPLAR · İKMAL & SATIŞ
// Açık Artırma, Kendi Eşyanı Satışa Koy, Görevler ve Liderlik tamamen kaldırıldı.
const PROFIL_ANAHTAR = 'yelkenli_profil_v2';
const PROFIL_YEDEK_ANAHTAR = 'yelkenli_profil_v2_yedek_sv30';

// Haritaya özel gemilerin satış yeri (Yacumama → Amazon, Sis Hayaleti → Niflheim, Baba Ölüm → Baharat)
const ozelSatisYeri = m => m?.amazonOzel ? { harita: 'map1', bolge: 'Amazon\'da', tersanede: 'Başkent Tersanesi\'nde', tersaneye: 'Başkent Tersanesi\'ne' }
  : m?.niflheimOzel ? { harita: 'cam', bolge: 'Niflheim Fiyordu\'nda', tersanede: 'Niflheim Limanı\'nda', tersaneye: 'Niflheim Limanı\'na' }
  : m?.baharatOzel ? { harita: 'baharat', bolge: 'Baharat Denizi\'nde', tersanede: 'Baharat Limanı\'nda', tersaneye: 'Baharat Limanı\'na' }
  : null;

const YENI_GOREV = 'Yeni görevin Görevler menüsünde';

const yeniGorevler = () => {
  const zincir = (sablon, kabul = false) => sablon.map(g => ({ ...g, ilerleme: 0, tamam: false, alindi: false, kabul }));
  return {
    map1Gorevler: zincir(MAP1_GOREV_SABLON),
    kuzeyGorevler: zincir(KUZEY_GOREV_SABLON),
    santoriniGorevler: zincir(SANTORINI_GOREV_SABLON),
    ruhGorevler: zincir(RUH_GOREV_SABLON, true),
    haritaGorevler: Object.fromEntries(Object.entries(HARITA_GOREVLERI).map(([hid, h]) => [hid, zincir(h.gorevler)]))
  };
};

// Eski kayıtlarda birkaç görev aynı anda ilerleyip sırasız bitebiliyordu: biten sayısı korunur, bitenler başa toplanır
function gorevSirala(liste) {
  const biten = liste.filter(g => g.alindi).length;
  liste.forEach((g, i) => {
    if (i < biten) Object.assign(g, { ilerleme: g.hedef, tamam: true, alindi: true, kabul: true });
    else if (g.alindi) Object.assign(g, { ilerleme: 0, tamam: false, alindi: false, kabul: false });
    if (i > biten && !g.tamam) Object.assign(g, { ilerleme: 0, kabul: RUH_GOREV_SABLON.some(s => s.id === g.id) }); // Ruh Koyu'nda emir kendiliğinden gelir
  });
}

// Hak kuralından önceki kayıt: girilmiş haritalar (kabul edilmiş ya da ilerlemiş görev, yük hedefi, eski Kuzey parçaları) yollarıyla açık kalır
function eskiAcilis(ham, p) {
  const zincirler = { map1: p.map1Gorevler, map2: p.kuzeyGorevler, ...p.haritaGorevler };
  const girilen = Object.keys(zincirler).filter(id => zincirler[id].some(g => g.kabul || g.ilerleme > 0 || g.alindi));
  const hp = ham.haritaParcalari || {};
  if (ham.kuzeyGirisGoruldu || ham.buzTaci || ((hp.ege_kalyon || hp.lotus) && (hp.amaterasu || hp.kizilbas))) girilen.push('map2');
  girilen.push(ham.aktifHarita, ham.ticaret?.aktifSefer?.hedefHarita);
  return haritaAcilisTemizle({ acik: girilen.filter(id => HARITALAR[id]).flatMap(haritaYolu) });
}

export function profilKur({ bildir, sesSeviye, onGorevTamam, onAdaHaraci = null, onLoncaPrimi = null, onCirakSeviye = null, onRutbeDegisti = null }) {
  let kesintiBag = null; // { ada(), oran(), ode(para, net) } · main.js bağlar
  let p = {
    ad: 'Kaptan',
    altin: 450,
    inci: 0,
    ruhKristal: 0,
    seviye: 1,
    adminRutbeSv: 0,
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
    demirciHar: { 1: 0, 2: 0, 3: 0, 4: 0 }, // İnci Top Demirci Harı (%0–100 garanti barı)
    demirciHarOzel: {}, // 4. Kademe Özel Toplar için tür & seviye bazlı Demirci Harı (%0–100)
    kanunsuzBitisMs: 0, // Kanunsuz (Outlaw) liman kilidi bitiş zamanı
    ihaleVeri: { gecmis: [], kazanilan: 0, filoHaracHavuz: 0 },
    muhurluSiseler: [],
    filoAdalari: filoAdalariVarsayilan(),
    ticaret: ticaretVarsayilan(),
    seyirDefteri: seyirVarsayilan(),
    kanDavasi: kanDavasiVarsayilan(),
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
    haritaAcilis: haritaAcilisVarsayilan(),
    kuzeyGirisGoruldu: false,
    buzTaci: false,
    ...yeniGorevler(),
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
        demirciHarOzel: (ham.demirciHarOzel && typeof ham.demirciHarOzel === 'object') ? { ...ham.demirciHarOzel } : {},
        kanunsuzBitisMs: Math.max(0, Number(ham.kanunsuzBitisMs) || 0),
        ihaleVeri: { gecmis: [], kazanilan: 0, filoHaracHavuz: 0, ...(ham.ihaleVeri || {}) },
        muhurluSiseler: muhurluSiseleriTemizle(ham.muhurluSiseler),
        filoAdalari: filoAdalariTemizle(ham.filoAdalari),
        ticaret: ticaretVeriTemizle(ham.ticaret),
        seyirDefteri: seyirTemizle(ham.seyirDefteri),
        kanDavasi: kanDavasiTemizle(ham.kanDavasi),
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
      // 12 yeni haritanın zincirleri: kayıttaki ilerleme görev kimliğiyle eşleşir, kayıtta olmayan harita sıfırdan başlar
      const yeniZincirler = yeniGorevler().haritaGorevler;
      for (const [hid, liste] of Object.entries(yeniZincirler)) {
        const eski = Array.isArray(ham.haritaGorevler?.[hid]) ? ham.haritaGorevler[hid] : [];
        for (const g of liste) {
          const e = eski.find(x => x?.id === g.id);
          Object.assign(g, e, e && e.tip !== g.tip && !e.tamam ? { ilerleme: 0 } : null); // görevin türü değiştiyse eski sayım geçmez
        }
      }
      p.haritaGorevler = yeniZincirler;
      // Görev tanımı kayıtta da durur: ad, hedef ve ödül şablondan tazelenir; ilerleme ve ödül durumu korunur
      for (const [liste, sablon] of [[p.map1Gorevler, MAP1_GOREV_SABLON], [p.kuzeyGorevler, KUZEY_GOREV_SABLON], [p.santoriniGorevler, SANTORINI_GOREV_SABLON], [p.ruhGorevler, RUH_GOREV_SABLON],
        ...Object.entries(HARITA_GOREVLERI).map(([hid, h]) => [p.haritaGorevler[hid], h.gorevler])]) {
        for (const g of liste) {
          Object.assign(g, sablon.find(x => x.id === g.id));
          if (g.tamam) g.ilerleme = g.hedef; // hedefi sonradan değişen bitmiş görev yarım görünmesin
        }
        gorevSirala(liste);
      }
      if ((!RUH_ACIK && p.aktifHarita === 'ruh') || (p.aktifHarita !== 'map1' && p.aktifHarita !== 'map2' && p.aktifHarita !== 'map3' && p.aktifHarita !== 'ruh' && p.aktifHarita !== 'cam' && p.aktifHarita !== 'baharat' && p.aktifHarita !== 'karayip' && p.aktifHarita !== 'endulus' && p.aktifHarita !== 'avustralya' && p.aktifHarita !== 'misir' && p.aktifHarita !== 'japonya' && p.aktifHarita !== 'afrika' && p.aktifHarita !== 'sibirya' && p.aktifHarita !== 'kanada' && p.aktifHarita !== 'muson' && p.aktifHarita !== 'cin')) p.aktifHarita = 'map3';
      if (!RUH_ACIK && p.ticaret?.aktifSefer?.hedefHarita === 'ruh') {
        p.ticaret.aktifSefer.hedefHarita = 'map1';
        p.ticaret.aktifSefer.hedefId = 'map1_liman';
        p.ticaret.aktifSefer.hedefAd = 'Amazon';
      }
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
      // 2026-12-29: seviye tavanı 15 oldu, haritalar hakla açılıyor. Dokunmadan önce eski kaydın bir kopyası saklanır.
      if (!ham.haritaAcilis) {
        try { localStorage.setItem(PROFIL_YEDEK_ANAHTAR, JSON.stringify(ham)); } catch {}
        p.haritaAcilis = eskiAcilis(ham, p);
      } else p.haritaAcilis = haritaAcilisTemizle(ham.haritaAcilis);
      delete p.haritaParcalari;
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
      // Klasik Şalopa → Hızlı Korvet, Ağır Briç → Savaş Kalyonu, V2 deneme gemileri → Büyük Fırkateyn
      const gemiTasi = id => id === 'salopa' ? 'korvet' : id === 'agir_bric' ? 'kalyon' : id?.startsWith?.('elit_gemi_v2_') ? 'elit_gemi_v2' : id;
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
      p.gemiModeli = gemiTasi(p.gemiModeli);
      // Oyundan kaldırılmış gemi kayıtlıysa korvete dön; yoksa takılan yelken olmayan gemiye kaydolur ve geri gelir
      if (!GEMI_MODELLERI.some(m => m.id === p.gemiModeli)) p.gemiModeli = 'korvet';
      p.kartSistemi = kartSistemiTemizle(ham.kartSistemi);
      // Tavanın üstünde dağıtılmış puan: hepsi geri verilir, oyuncu yeniden dağıtır
      if (kaptanHarcananPuan(p.kartSistemi.kaptanDagilimi) > kaptanPuan(p.seviye)) p.kartSistemi.kaptanDagilimi.fill(0);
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
    p.rehber = { yuzdu: false }; // adım adım yeni oyuncu rehberi (sevronOk.js)
    davetHosgeldin = true;
    kaydet();
  }

  function xpEkle(miktar, gorevden = false) {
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
      sesSeviye?.(gorevden);
      onCirakSeviye?.(p.seviye);
      const kpNot = ` · +${kazanilanSv} Geliştirme Puanı · +${kazanilanSv} Mühür`;
      if (!gorevden) bildir?.(`SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)} (+${120 * p.seviye} Altın, +3 İnci${kpNot})`, '#72ffb8');
    }
  }

  function gorevHaritaBul(g) {
    if (!g) return p.aktifHarita || 'map3';
    if ((p.map1Gorevler || []).includes(g)) return 'map1';
    if ((p.kuzeyGorevler || []).includes(g)) return 'map2';
    if ((p.santoriniGorevler || []).includes(g)) return 'map3';
    if ((p.ruhGorevler || []).includes(g)) return 'ruh';
    for (const [hid, liste] of Object.entries(p.haritaGorevler || {})) {
      if (Array.isArray(liste) && liste.includes(g)) return hid;
    }
    return p.aktifHarita || 'map3';
  }

  function gorevOdulVer(g) {
    g.alindi = true;
    const ghid = gorevHaritaBul(g);
    const harac = adaGorevHaraciHesapla({
      haritaId: ghid,
      altin: g.altin || 0,
      xp: g.xp || 0,
      filoAdalari: p.filoAdalari,
      oyuncuFiloId: p.filoKopya?.id || ''
    });
    p.altin += harac.netAltin;
    p.inci += g.inci || 0;
    if (g.ruhKristal > 0) p.ruhKristal = Math.max(0, Math.round((p.ruhKristal || 0) + g.ruhKristal));
    xpEkle(harac.netXp, true);
    if (g.yelken) yelkenHediye(g.yelken);
    if (harac.durum === 'harac' && harac.haracAltin > 0) {
      onAdaHaraci?.(harac);
    }
    if ((g.altin || 0) > 0) {
      onLoncaPrimi?.({ tur: 'gorev', brutAltin: g.altin || 0, haritaId: ghid });
    }
    return harac;
  }
  const gorevOdulMetni = (g, harac = null) => {
    const netAltin = harac ? harac.netAltin : (g.altin || 0);
    const netXp = harac ? harac.netXp : (g.xp || 0);
    const haracNot = harac?.durum === 'harac'
      ? ` · -%5 Ada Haracı: -${harac.haracAltin} Altın → [${harac.sahipKisaltma || 'FLO'}]`
      : harac?.durum === 'vatan'
        ? ` · +%5 Vatan Suları: +${harac.vatanBonusAltin} Altın`
        : '';
    return `+${netAltin} Altın, +${g.inci} İnci${g.ruhKristal > 0 ? `, +${g.ruhKristal} Ruh Kristali` : ''}, +${netXp} XP${g.yelken ? `, ${g.yelken.ad}` : ''}${haracNot}`;
  };

  // Görev ödülü yelken: elit gemi ve sıra kilidi aranmaz; Gemim'de YENİ etiketi ve ok rehberi açılır
  function yelkenHediye({ paket, kademe }) {
    const anahtar = `${paket}:${kademe}`;
    if (p.sahipYelkenKademeler.includes(anahtar)) return;
    p.sahipYelkenKademeler.push(anahtar);
    if (!p.sahipYelkenPaketleri.includes(paket)) p.sahipYelkenPaketleri.push(paket);
    p.yelkenRehberi = paket;
    yeniIsaretle('yelkenler', paket);
  }

  // Görev bittiği anda ödülü verilir; yeni görev Görevler panelinden alınır
  function gorevBitir(g, yeniEmir = '', renk = '#ffd874') {
    const oncekiSv = p.seviye;
    g.ilerleme = g.hedef;
    g.tamam = true;
    gorevOdulVer(g);
    kaydet();
    const kartta = onGorevTamam?.(g); // soldaki görev kartı kutladıysa bildirim ödülü tekrar yazmaz
    const ek = [p.seviye > oncekiSv ? `SEVİYE ATLADIN! Sv.${p.seviye} · ${rutbeAdi(p.seviye)}` : '', yeniEmir].filter(Boolean).join(' · ');
    if (!kartta) bildir?.(`📜 GÖREV TAMAMLANDI: ${g.ad} (${gorevOdulMetni(g)})${ek ? ` · ${ek}` : ''}`, renk);
    else if (ek) setTimeout(() => bildir?.(ek, renk), Number(kartta)); // mühür vurunca
  }

  function yeniIsaretle(grup, anahtar) {
    if (!anahtar || !p.yeniGorulmemis?.[grup]) return;
    if (grup !== 'gemiler') { p.gemimYeni = true; if (grup === 'yelkenler') p.yelkenSekmeYeni = true; kaydet(); }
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
  function indirimliFiyat(bazFiyat) {
    const baz = Math.max(0, Number(bazFiyat) || 0);
    const ind = marketIndirimYuzde();
    return ind > 0 ? Math.max(1, Math.round(baz * (1 - ind / 100))) : baz;
  }
  // Market vergisi: fiyat, bulunulan denizin sahibi filonun oranına göre iner ya da çıkar (shared/filoAda.js)
  function marketFiyat(bazFiyat) {
    return kesintiliFiyat(indirimliFiyat(bazFiyat), kesintiBag?.oran() || 0);
  }
  // Alışveriş bitince: sahip filonun payını kasasına yollar
  function marketOdendi(bazFiyat, para = 'altin') {
    kesintiBag?.ode(para, indirimliFiyat(bazFiyat));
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
      return { ok: false, hata: 'Bu gemi yalnızca Donmuş Kuzey · Buzul Kraliyet Tersanesi\'nde üretilir!' };
    }
    const ozelYer = ozelSatisYeri(m);
    if (ozelYer && aktifHaritaAl() !== ozelYer.harita) {
      return { ok: false, hata: `${m.ad} yalnızca ${ozelYer.bolge}, ${ozelYer.tersanede} satılır!` };
    }
    const ucret = m.para === 'sikke' ? m.fiyat : marketFiyat(m.fiyat, m.para);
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
    if (m.para !== 'sikke') marketOdendi(m.fiyat, m.para);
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
    const ucret = marketFiyat(pkt.fiyat, 'inci');
    if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
    p.inci -= ucret;
    marketOdendi(pkt.fiyat, 'inci');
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
      return { ok: false, hata: `Önce ${oncekiPkt ? `${oncekiPkt.elitSira}. Seviye (${oncekiPkt.ad})` : 'önceki'} yelkenini açmalısın!` };
    }
    // Kademeli float kilidi: Tuz Görmüş / Tersaneden Yeni Çıkmış açmak için önceki kademe açık olmalıdır!
    if (k.sv > 1) {
      const oncekiIdx = FLOAT_SIRA[k.sv - 2];
      if (!p.sahipYelkenKademeler.includes(`${paketId}:${oncekiIdx}`)) {
        return { ok: false, hata: `Önce ${FLOAT_KADEMELER[oncekiIdx]?.ad || 'önceki'} kademesini açmalısın!` };
      }
    }
    const ucret = marketFiyat(fiyat ?? k.fiyat, 'inci');
    if (p.inci < ucret) return { ok: false, hata: `Yetersiz İnci! (${ucret} İnci gerekli)` };
    p.inci -= ucret;
    marketOdendi(fiyat ?? k.fiyat, 'inci');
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
      p.altin = Math.max(0, Math.round(p.altin + m));
      // Filo vergisi burada yalnız borca yazılır, günde bir kez alınır (filoPanel.js → vergiAdim)
      if (m > 0 && !opt?.vergiMuaf && p.filoKopya?.vergiOran > 0) p.filoVergi = filoVergiYaz(p.filoVergi, p.filoKopya.id, m, p.filoKopya.vergiOran, tsiSaatBilgi().gunAnahtar);
      kaydet();
    },
    inciEkle(n) { p.inci = Math.max(0, Math.round(p.inci + n)); kaydet(); },
    ruhKristalEkle(n) { p.ruhKristal = Math.max(0, Math.round((p.ruhKristal || 0) + n)); kaydet(); },
    xpEkle,
    haritaAyarla(hid) { p.aktifHarita = gecerliHaritaId(hid); kaydet(); },
    kuzeyGirisIsaretle() { p.kuzeyGirisGoruldu = true; kaydet(); },
    haritaHaklari() { return haritaHaklari(p.haritaAcilis, id => this.haritaGorevleri(id)); },
    // Haritaya girilebilir mi, girilemiyorsa hakla açılabilir mi
    haritaGiris(id, zorlaAcik = false) {
      return haritaGirisKontrol(id, { acilis: p.haritaAcilis, haklar: p.haritaAcilis.acik.includes(id) ? [] : this.haritaHaklari(), zorlaAcik: !!zorlaAcik });
    },
    // Hakkı harcayıp seçilen haritayı açar
    haritaAc(id) {
      const yeni = haritaHakkiKullan(p.haritaAcilis, this.haritaHaklari(), id);
      if (!yeni) return false;
      p.haritaAcilis = yeni;
      kaydet();
      return true;
    },
    // Admin ve test: haritaları hak harcamadan açar
    haritaAcZorla(...idler) {
      p.haritaAcilis = haritaAcilisTemizle({ ...p.haritaAcilis, acik: [...p.haritaAcilis.acik, ...idler] });
      kaydet();
    },
    // Bu görev, haritasının açma hakkını kazandıran görev mi? Öyleyse haritanın kimliği
    hakKazandiran(g) {
      return HARITA_DUZENI.flat().find(id => {
        const liste = this.haritaGorevleri(id);
        return liste[hakGorevSayisi(id, liste) - 1] === g;
      }) || null;
    },
    buzTaciKazan() {
      const yeni = !p.buzTaci;
      p.buzTaci = true;
      for (const g of (p.kuzeyGorevler || [])) {
        if (g.tip === 'buz_taci' && !g.tamam) { g.kabul = true; gorevBitir(g, '', '#8ef5d4'); }
      }
      kaydet();
      return yeni;
    },
    // Sıfırdan Başlat: bütün görev zincirleri, açılan haritalar ve Kuzey ilerlemesi ilk haline döner
    gorevleriSifirla() {
      Object.assign(p, yeniGorevler(), { haritaAcilis: haritaAcilisVarsayilan(), kuzeyGirisGoruldu: false, buzTaci: false, kanDenizi: null });
      kaydet();
    },
    // Günlük görev · Kan Denizi: gün (TSİ) değişince sıfırdan başlar
    kanDenizi() {
      const gun = tsiSaatBilgi().gunAnahtar;
      if (p.kanDenizi?.gun !== gun) p.kanDenizi = { gun, batirma: 0, hasar: 0, alinan: 0 };
      return p.kanDenizi;
    },
    // Biten günlük görevlerin ödülü anında verilir; bitenleri döndürür
    kanDeniziEkle({ batirma = 0, hasar = 0 } = {}) {
      const d = this.kanDenizi(), biten = [];
      d.batirma += Math.max(0, Math.round(Number(batirma) || 0));
      d.hasar += Math.max(0, Math.round(Number(hasar) || 0));
      while (d.alinan < KAN_DENIZI.length && kanBittiMi(KAN_DENIZI[d.alinan], d)) {
        const k = KAN_DENIZI[d.alinan++];
        p.altin += k.altin; p.inci += k.inci;
        biten.push(k);
      }
      kaydet();
      return biten;
    },
    haritaGorevleri(hid = 'map1') {
      if (hid === 'map2') return p.kuzeyGorevler || [];
      if (hid === 'map3') return p.santoriniGorevler || [];
      if (hid === 'ruh') return p.ruhGorevler || [];
      if (HARITA_GOREVLERI[hid]) return p.haritaGorevler?.[hid] || [];
      return p.map1Gorevler || [];
    },
    gorevIlerlet(tip, miktar = 1, hid = null) {
      let degisti = false;
      const gruplar = HARITA_GOREVLERI[hid] ? [[this.haritaGorevleri(hid), YENI_GOREV, '#ffd874']] : hid === 'map1'
        ? [[p.map1Gorevler || [], YENI_GOREV, '#ffe08a']]
        : hid === 'map2'
          ? [[p.kuzeyGorevler || [], YENI_GOREV, '#8ef5d4']]
          : hid === 'map3'
            ? [[p.santoriniGorevler || [], YENI_GOREV, '#9ceeff']]
            : hid === 'ruh'
              ? (RUH_ACIK ? [[p.ruhGorevler || [], '', '#dfb6ff']] : [])
              : [
                  [p.map1Gorevler || [], YENI_GOREV, '#ffe08a'],
                  [p.kuzeyGorevler || [], YENI_GOREV, '#8ef5d4'],
                  [p.santoriniGorevler || [], YENI_GOREV, '#9ceeff'],
                  ...(RUH_ACIK ? [[p.ruhGorevler || [], '', '#dfb6ff']] : [])
                ];
      for (const [liste, yonlendirme, renk] of gruplar) {
        const g = liste.find(x => !x.alindi); // yalnız sıradaki görev ilerler: 1 bitmeden 2 sayılmaz
        if (!g || g.tip !== tip || g.tamam || !g.kabul) continue;
        if (g.sure) { // süreli seri: yalnız son `sure` saniyedeki batırmalar
          g.anlar = [...seriTaze(g), ...Array(miktar).fill(Date.now())];
          g.ilerleme = Math.min(g.hedef, g.anlar.length);
        } else g.ilerleme = Math.min(g.hedef, (g.ilerleme || 0) + miktar);
        if (g.ilerleme >= g.hedef) gorevBitir(g, liste.some(x => !x.kabul) ? yonlendirme : '', renk);
        degisti = true;
      }
      if (degisti) kaydet();
    },
    // Süreli seride penceresi dolan batırmayı düşürür
    gorevSuresiIsle(hid) {
      const g = this.aktifGorev(hid);
      if (!g?.sure || g.tamam || !g.ilerleme) return;
      const taze = seriTaze(g);
      if (taze.length === g.ilerleme) return;
      g.anlar = taze; g.ilerleme = taze.length;
      kaydet();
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
        kaydet();
        bildir?.(`📜 Görev alındı: ${g.ad}`, h === 'map2' ? '#8ee4ff' : '#ffd874');
        return true;
      }
      return false;
    },
    gorevOdulAl(id) {
      const g = (p.map1Gorevler || []).find(x => x.id === id)
        || (p.kuzeyGorevler || []).find(x => x.id === id)
        || (p.santoriniGorevler || []).find(x => x.id === id)
        || (p.ruhGorevler || []).find(x => x.id === id)
        || Object.values(p.haritaGorevler || {}).flat().find(x => x.id === id);
      if (!g || !g.tamam || g.alindi) return false;
      const harac = gorevOdulVer(g);
      kaydet();
      bildir?.(`✓ ${g.ad} ödülü alındı (${gorevOdulMetni(g, harac)})`, g.ruhKristal > 0 ? '#dfb6ff' : '#ffd874');
      return true;
    },
    kervanLoncaPrimiIsle(brutKar = 0, haritaId = '') {
      if ((brutKar || 0) > 0) onLoncaPrimi?.({ tur: 'kervan', brutAltin: brutKar, haritaId: haritaId || p.aktifHarita });
    },
    gemiAl, gemiSec, gemiHediyeAc, yeniIsaretle, yeniMi, yeniGoruldu,
    yeniGorulduGemim() { p.gemimYeni = false; kaydet(); },
    yeniGorulduSekme() { p.yelkenSekmeYeni = false; kaydet(); },
    topRehberiAyarla(deger) { p.topRehberi = deger; kaydet(); },
    rehberAyarla(deger) { p.rehber = deger; kaydet(); },
    yelkenRehberiBitti() { p.yelkenRehberi = ''; kaydet(); },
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
      const kFiyat = marketFiyat(k.fiyat, k.para);
      if (k.para === 'inci' ? p.inci < kFiyat : p.altin < kFiyat) {
        return { ok: false, hata: k.para === 'inci' ? `Yetersiz İnci! (${kFiyat.toLocaleString('tr-TR')} İnci gerekli)` : `Yetersiz Altın! (${kFiyat.toLocaleString('tr-TR')} Altın gerekli)` };
      }
      if (k.para === 'inci') p.inci -= kFiyat;
      else p.altin -= kFiyat;
      marketOdendi(k.fiyat, k.para);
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
    rutbeBilgiAl() {
      return rutbeBilgi(p);
    },
    adminRutbeAtla(hedefSv = null) {
      const mevcut = rutbeBilgi(p).sv;
      const yeniSv = hedefSv == null
        ? (mevcut >= MAX_RUTBE ? 1 : mevcut + 1)
        : Math.max(1, Math.min(MAX_RUTBE, Math.floor(Number(hedefSv) || 1)));
      p.adminRutbeSv = yeniSv;
      kaydet();
      const bilgi = rutbeBilgi(p);
      onRutbeDegisti?.(bilgi.sv, true);
      return bilgi;
    },
    unvanSec(unvan = '') {
      if (!p.seyirDefteri) p.seyirDefteri = seyirVarsayilan();
      const temiz = String(unvan || '').trim();
      p.seyirDefteri.seciliUnvan = temiz && (p.seyirDefteri.acilanUnvanlar || []).includes(temiz) ? temiz : '';
      kaydet();
      return p.seyirDefteri.seciliUnvan;
    },
    basarimlariKontrolEt(harita = p.aktifHarita) {
      const oncekiRutbe = rutbeBilgi(p).sv;
      const yeni = seyirBasarimKontrol(p, { harita });
      if (!yeni.length) return [];
      for (const b of yeni) {
        if (b.altin > 0) p.altin += b.altin;
        if (b.inci > 0) p.inci += b.inci;
        const odulEk = [
          `+${b.seref} Şeref`,
          b.altin > 0 ? `+${b.altin.toLocaleString('tr-TR')} Altın` : '',
          b.inci > 0 ? `+${b.inci} İnci` : '',
          b.unvan ? `Unvan: «${b.unvan}»` : ''
        ].filter(Boolean).join(' · ');
        bildir?.(`🏆 SEYİR DEFTERİ BAŞARIMI: ${b.ad} (${odulEk})`, '#ffe28a', 5200);
      }
      const yeniRutbe = rutbeBilgi(p);
      if (yeniRutbe.sv > oncekiRutbe) {
        sesSeviye?.(false);
        bildir?.(`🎖 RÜTBE TERFİSİ! ${yeniRutbe.romen} · ${yeniRutbe.ad}`, '#7ee4ff', 5800);
        onRutbeDegisti?.(yeniRutbe.sv, true);
      }
      kaydet();
      return yeni;
    },
    seyirOlay(tur, ek = {}) {
      if (!p.seyirDefteri) p.seyirDefteri = seyirVarsayilan();
      const oncekiRutbe = rutbeBilgi(p).sv;
      const sd = p.seyirDefteri;
      const gid = ek.gemiModeli || p.gemiModeli || 'korvet';
      const sicil = seyirGemiSicilAl(sd, gid, p);
      const harita = ek.harita || p.aktifHarita || 'map3';
      const haritaAd = DENIZ_ADI[harita] || (harita === 'ruh' ? 'Ruh Ağacı Koyu' : 'Açık Deniz');

      if (tur === 'npc') {
        sicil.npcBatirilan = (sicil.npcBatirilan || 0) + 1;
        if (ek.sancakMi) {
          sicil.sancakBatirilan = (sicil.sancakBatirilan || 0) + 1;
          seyirGunlukEkle(sd, { harita, ikon: '👑', metin: `${haritaAd} sularında ${ek.hedefAd || 'Sancak Gemisi'} batırıldı.` });
        }
      } else if (tur === 'pvp') {
        sicil.pvpBatirilan = (sicil.pvpBatirilan || 0) + 1;
        if ((ek.seri || 0) > (sicil.enUzunSeri || 0)) sicil.enUzunSeri = ek.seri;
        if (ek.hedefAd) {
          seyirGunlukEkle(sd, { harita, ikon: '⚔️', metin: `${haritaAd} sularında ${ek.hedefAd} gemisi batırıldı.` });
        }
      } else if (tur === 'kervan') {
        sicil.kervanTamam = (sicil.kervanTamam || 0) + 1;
        seyirGunlukEkle(sd, { harita, ikon: '📦', metin: `${ek.mal || 'Ticaret kervanı'} ${haritaAd} limanına sağ salim teslim edildi.` });
      } else if (tur === 'refakat') {
        sicil.kervanRefakat = (sicil.kervanRefakat || 0) + 1;
        p.ticaret.kurtarilanKervan = (p.ticaret.kurtarilanKervan || 0) + 1;
        if (ek.fedakarMi) sd.fedakarRefakat = (sd.fedakarRefakat || 0) + 1;
        seyirGunlukEkle(sd, { harita, ikon: '🛡️', metin: `${ek.tuccarAd || 'Dost'} kervanı muhafızlığınla ${haritaAd} limanına ulaştı.` });
      } else if (tur === 'ada') {
        sicil.adaSavunma = (sicil.adaSavunma || 0) + 1;
        sd.toplamAda = (sd.toplamAda || 0) + 1;
        seyirGunlukEkle(sd, { harita, ikon: '🏰', metin: `${ek.adaAd || haritaAd} filo adası mücadelesinde zafer kazanıldı.` });
      } else if (tur === 'oc') {
        sicil.alinanOc = (sicil.alinanOc || 0) + 1;
        seyirGunlukEkle(sd, { harita, ikon: '🩸', metin: `${haritaAd} sularında ${ek.hedefAd || 'rakip'} kaptanından kan borcu tahsil edildi!` });
      } else if (tur === 'gunluk' && ek.metin) {
        seyirGunlukEkle(sd, { harita, ikon: ek.ikon || '⚓', metin: ek.metin });
      }

      this.basarimlariKontrolEt(harita);
      const yeniRutbe = rutbeBilgi(p);
      if (yeniRutbe.sv > oncekiRutbe) {
        sesSeviye?.(false);
        bildir?.(`🎖 RÜTBE TERFİSİ! ${yeniRutbe.romen} · ${yeniRutbe.ad}`, '#7ee4ff', 5800);
        onRutbeDegisti?.(yeniRutbe.sv, true);
      } else if (yeniRutbe.sv !== oncekiRutbe) {
        onRutbeDegisti?.(yeniRutbe.sv, false);
      }
      kaydet();
    },
    kanDavasiBatirildim(bilgi = {}) {
      if (!p.kanDavasi) p.kanDavasi = kanDavasiVarsayilan();
      const kayit = kanDavasiBatirildimKaydet(p.kanDavasi, bilgi);
      if (kayit) {
        if (!p.seyirDefteri) p.seyirDefteri = seyirVarsayilan();
        const haritaAd = DENIZ_ADI[bilgi.haritaId] || 'Açık Deniz';
        seyirGunlukEkle(p.seyirDefteri, {
          harita: bilgi.haritaId || p.aktifHarita,
          ikon: '☠️',
          metin: `${haritaAd} sularında ${kayit.ad} tarafından batırıldın — Kan Davası defterine yazıldı.`
        });
        kaydet();
      }
      return kayit;
    },
    kanDavasiZafer(bilgi = {}) {
      if (!p.kanDavasi) p.kanDavasi = kanDavasiVarsayilan();
      const sonuc = kanDavasiZaferKaydet(p.kanDavasi, bilgi);
      if (sonuc.ocAlindi) {
        this.seyirOlay('oc', { harita: bilgi.haritaId || p.aktifHarita, hedefAd: sonuc.kayit?.ad || bilgi.ad });
      } else if (sonuc.kayitVar) {
        kaydet();
      }
      return sonuc;
    },
    muhafizAyarGuncelle({ acik, pay } = {}) {
      if (!p.ticaret) p.ticaret = ticaretVarsayilan();
      if (typeof acik === 'boolean') p.ticaret.muhafizAcik = acik;
      if (pay !== undefined) p.ticaret.muhafizPay = muhafizPayTemizle(pay);
      kaydet();
      return { muhafizAcik: p.ticaret.muhafizAcik, muhafizPay: p.ticaret.muhafizPay };
    },
    yelkenPaketiAl, yelkenKademeAl, marketIndirimYuzde, marketFiyat, marketOdendi,
    kesintiBagla(b) { kesintiBag = b; },
    denizAdasi: () => kesintiBag?.ada()
  };
}

export function tersaneKur({ profil, env, ag = null, bildir, sesSat, gemiDegisti, guverteDegisti, zipkinDegisti, govdeDegisti, vitrinAc, sansCekilisAc, ekonomiGuncelle, gemiPortreleri = {}, gemiCanliCiz = null, onAcildi = null, onItemAlindi = null, limandaMi = () => true}) {
  const modal = document.getElementById('tersane-panel');
  const marketUstBtn = document.getElementById('market-ust-btn');
  const icerik = document.getElementById('ter-icerik');
  const kapatBtn = document.getElementById('ter-kapat');
  const bakiyeEl = document.getElementById('ter-bakiye'), haracEl = Object.assign(document.createElement('div'), { id: 'ter-harac' });
  bakiyeEl?.after(haracEl);
  const sekmeler = [...document.querySelectorAll('#ter-sekmeler button')];
  let acik = false, sekme = 'gemiler', seciliGemiId = null, seciliGuverteIdx = null, seciliTopSv = 4, seciliItemId = 'demir', itemCarpan = 1;
  const topTaslak = { 1: '1', 2: '1', 3: '1', 4: '1', 5: '1', 6: '1', 7: '1' };
  let ihaleAltSekme = 'ihale';
  let sunucuIhale = null;
  let sunucuSaatFarkMs = 0;
  const ihaleTaslak = {};
  const ihaleBekleyen = new Set();

  const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ihaleSureYaz = sn => {
    const s = Math.max(0, Math.floor(sn));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  const ihaleGorselAl = u => {
    if (u.id === 'buyuk_firkateyn') return { src: gemiPortreleri['elit_gemi_v2'] || '/kaptan-kart/gemi/elit-temiz.webp', gemi: true };
    if (u.id === 'inci_top') return { src: inciTopGorselAl(1), gemi: false };
    if (u.id === 'inci_guverte') return { src: guverteInciImg, gemi: false };
    if (u.id === 'kar_gullesi') return { src: karGulleImg, gemi: false };
    if (u.id === 'kara_barut') return { src: barutImg, gemi: false };
    return { src: barutImg, gemi: false };
  };
  function ihaleVeriAl() {
    const v = profil.veri;
    if (!v.ihaleVeri || typeof v.ihaleVeri !== 'object') v.ihaleVeri = { gecmis: [], kazanilan: 0, filoHaracHavuz: 0 };
    if (!Array.isArray(v.ihaleVeri.gecmis)) v.ihaleVeri.gecmis = [];
    if (!Array.isArray(v.ihaleVeri.alinanOduller)) v.ihaleVeri.alinanOduller = [];
    if (!v.ihaleVeri.yerelSlotlar || typeof v.ihaleVeri.yerelSlotlar !== 'object') v.ihaleVeri.yerelSlotlar = {};
    return v.ihaleVeri;
  }
  function ihaleOdulTeslimEt(odul) {
    if (!odul?.kod) return;
    const v = profil.veri;
    const iv = ihaleVeriAl();
    if (odul.odulId && iv.alinanOduller.includes(odul.odulId)) return;
    if (odul.odulId) {
      iv.alinanOduller.push(odul.odulId);
      if (iv.alinanOduller.length > 40) iv.alinanOduller.splice(0, iv.alinanOduller.length - 40);
    }
    let odulAd = odul.ad || 'İhale Ödülü';
    if (odul.kod === 'buyuk_firkateyn') {
      const r = profil.gemiHediyeAc?.('elit_gemi_v2');
      if (r?.zaten) {
        profil.inciEkle(8000);
        odulAd = '8.000 İnci (Büyük Fırkateyn zaten mevcut)';
      } else {
        odulAd = 'Büyük Fırkateyn ★';
      }
    } else if (odul.kod === 'inci_top') {
      env.esyaEkle(topOlustur(3), true);
      odulAd = '1× İnci Top';
    } else if (odul.kod === 'inci_guverte') {
      const bosIdx = (v.guverteler || []).findIndex(g => g < 2);
      if (bosIdx >= 0) {
        v.guverteler[bosIdx] = 2;
        v.guverteCanlar[bosIdx] = GUVERTE_DAYANIKLILIK[2] || 60;
        guverteDegisti?.(v.guverteler);
        odulAd = `${bosIdx + 1}. Yuva İnci Güverte`;
      } else {
        profil.inciEkle(120);
        odulAd = '120 İnci (8/8 İnci Güverte dolu)';
      }
    } else if (odul.kod === 'kar_gullesi_10000' || odul.kod === 'kar_gullesi_250') {
      v.cephane.kar = (v.cephane.kar || 0) + 10000;
      odulAd = '10.000× Kar Güllesi';
    } else if (odul.kod === 'kara_barut_1000') {
      v.cephane.barut = (v.cephane.barut || 0) + 1000;
      odulAd = '1.000× Kara Barut';
    }
    iv.kazanilan = (iv.kazanilan || 0) + 1;
    profil.kaydet();
    sesSat?.();
    ekonomiGuncelle?.();
    bildir(`🏆 İhale Kazanıldı: ${odulAd}!`, '#72ffb8', 5500);
    if (acik) ciz();
    if (env?.acik) env.ciz?.();
  }
  function yerelIhaleSaatKontrol() {
    if (ag?.bagli) return false;
    const iv = ihaleVeriAl();
    const { saatAnahtar } = ihaleSaatBilgi();
    if (!iv.yerelSaatAnahtar) {
      iv.yerelSaatAnahtar = saatAnahtar;
      return false;
    }
    if (iv.yerelSaatAnahtar === saatAnahtar) return false;
    const bitenAnahtar = iv.yerelSaatAnahtar;
    const slotlar = iv.yerelSlotlar || {};
    const v = profil.veri;
    for (const u of IHALE_URUNLERI) {
      const s = slotlar[u.id];
      if (s && s.benimTeklif > 0) {
        iv.gecmis.unshift({
          zamanMs: Date.now(),
          urunId: u.id,
          ad: u.ad,
          kazananAd: v.ad || 'Kaptan',
          kazandim: true,
          benimTutar: s.benimTeklif
        });
        ihaleOdulTeslimEt({
          odulId: `yerel_${bitenAnahtar}_${u.id}`,
          kod: u.kod,
          ad: u.ad,
          tutar: s.benimTeklif
        });
      }
    }
    if (iv.gecmis.length > 25) iv.gecmis.length = 25;
    iv.yerelSlotlar = {};
    iv.yerelSaatAnahtar = saatAnahtar;
    profil.kaydet();
    return true;
  }
  function ihaleOdakKoruyarakCiz() {
    if (!acik || sekme !== 'ihale') return;
    const akt = document.activeElement;
    const odakId = akt?.dataset?.ihGirdi || '';
    const sBas = odakId ? akt.selectionStart : null;
    const sBit = odakId ? akt.selectionEnd : null;
    ciz();
    if (odakId) {
      const yeniInp = icerik?.querySelector(`[data-ih-girdi="${odakId}"]`);
      if (yeniInp && !yeniInp.disabled) {
        yeniInp.focus();
        if (typeof sBas === 'number' && typeof sBit === 'number') {
          try { yeniInp.setSelectionRange(sBas, sBit); } catch {}
        }
      }
    }
  }
  function ihaleTeklifGonder(urunId, hamTutar) {
    const v = profil.veri;
    const u = IHALE_URUNLERI.find(x => x.id === urunId);
    if (!u) return;
    const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id === 'agir_bric' ? 'kalyon' : id));
    if (u.gemiId && sahipSet.has(u.gemiId)) {
      bildir(`Zaten ${u.ad} gemisine sahipsin.`, '#72ffb8');
      return;
    }
    const tutar = ihaleTeklifTutarTemizle(hamTutar);
    if (tutar <= 0) {
      bildir('Bir Altın miktarı yaz.', '#ff7866');
      return;
    }
    if ((v.altin || 0) < tutar) {
      bildir(`Yeterli Altın yok! Kasanda ${Math.floor(v.altin || 0).toLocaleString('tr-TR')} Altın var.`, '#ff7866');
      return;
    }
    if (ag?.bagli) {
      if (ihaleBekleyen.has(urunId)) return;
      ihaleBekleyen.add(urunId);
      ag.ihaleTeklifYolla?.(urunId, tutar);
      setTimeout(() => {
        if (ihaleBekleyen.delete(urunId) && acik && sekme === 'ihale') ihaleOdakKoruyarakCiz();
      }, 5000);
      ihaleOdakKoruyarakCiz();
      return;
    }
    // Çevrimdışı yerel mod
    yerelIhaleSaatKontrol();
    const iv = ihaleVeriAl();
    const s = iv.yerelSlotlar[urunId] || { benimTeklif: 0 };
    if (s.benimTeklif > 0) {
      bildir('Zaten en yüksek teklif sende.', '#72ffb8');
      return;
    }
    profil.altinEkle(-tutar);
    iv.filoHaracHavuz = (iv.filoHaracHavuz || 0) + ihaleHaracPayi(tutar);
    iv.yerelSlotlar[urunId] = { benimTeklif: tutar };
    ihaleTaslak[urunId] = '';
    profil.kaydet();
    sesSat?.();
    ekonomiGuncelle?.();
    bildir(`🔨 ${u.ad} için ${tutar.toLocaleString('tr-TR')} Altın teklif verildi — en yüksek teklif sende!`, '#72ffb8');
    ciz();
  }
  function ihaleDurumGeldi(m) {
    if (!m) return;
    sunucuIhale = m;
    if (typeof m.simdiMs === 'number') sunucuSaatFarkMs = m.simdiMs - Date.now();
    const iv = ihaleVeriAl();
    if (typeof m.filoHaracHavuz === 'number') iv.filoHaracHavuz = Math.max(0, Math.round(m.filoHaracHavuz));
    if (acik && sekme === 'ihale') ihaleOdakKoruyarakCiz();
  }
  function ihaleTeklifSonucGeldi(r) {
    if (!r) return;
    if (r.urunId) ihaleBekleyen.delete(r.urunId);
    if (!r.ok) {
      bildir(r.hata || 'Teklif verilemedi.', '#ff7866');
      if (acik && sekme === 'ihale') ihaleOdakKoruyarakCiz();
      return;
    }
    const tutar = ihaleTeklifTutarTemizle(r.tutar);
    if (tutar > 0) profil.altinEkle(-tutar);
    if (r.urunId) ihaleTaslak[r.urunId] = '';
    profil.kaydet();
    sesSat?.();
    ekonomiGuncelle?.();
    if (r.oneGecti) {
      bildir(`🔨 ${r.ad} için ${tutar.toLocaleString('tr-TR')} Altın teklif verildi — en yüksek teklif sende!`, '#72ffb8');
    } else {
      bildir(`❌ ${tutar.toLocaleString('tr-TR')} Altın mevcut en yüksek teklifi geçemedi — teklifin yandı!`, '#ff8470');
    }
    if (acik && sekme === 'ihale') ihaleOdakKoruyarakCiz();
  }
  function ihaleGecildinGeldi(m) {
    if (!m) return;
    bildir(`🔥 GEÇİLDİN! ${m.yeniLiderAd || 'Bir kaptan'}, "${m.ad || 'İhale'}" ihalesinde öne geçti.`, '#ff8470', 4800);
  }
  function ihaleOdulGeldi(m) {
    const liste = Array.isArray(m?.oduller) ? m.oduller : [];
    for (const odul of liste) ihaleOdulTeslimEt(odul);
  }
  // Canlı 1 sn geri sayım (DOM'u yeniden çizmeden sadece sayacı günceller; input odağı asla bozulmaz)
  setInterval(() => {
    if (document.hidden) return;
    if (!ag?.bagli && yerelIhaleSaatKontrol() && acik && sekme === 'ihale') ciz();
    if (!acik || sekme !== 'ihale') return;
    const { kalanSn } = ihaleSaatBilgi(Date.now() + (ag?.bagli ? sunucuSaatFarkMs : 0));
    const timerTxt = icerik?.querySelector('#ih-timer-txt');
    const timerKutu = icerik?.querySelector('#ih-timer');
    if (timerTxt) timerTxt.textContent = ihaleSureYaz(kalanSn);
    if (timerKutu) timerKutu.classList.toggle('son-saniye', kalanSn <= 15);
  }, 1000);
  if (ag?.bagli) ag.ihaleIsteYolla?.();

  // Satın alma denizde ve limanda her yerden açıktır
  function limanAlimKontrol() { return true; }
  function denizBantEkle() {}

  function bakiyeCiz() {
    const v = profil.veri;
    if (bakiyeEl) bakiyeEl.innerHTML = aoeMiniBakiyeHTML(v.altin, v.inci, { ruhKristal: v.ruhKristal || 0 });
    haracEl.innerHTML = haracSeridiHTML(profil.denizAdasi());
  }

  function ciz() {
    bakiyeCiz();
    if (!icerik) return;
    const v = profil.veri;

    const hoverEsyalar = new Map();
    const hoverKaydet = (anahtar, esya) => { hoverEsyalar.set(anahtar, esya); return anahtar; };
    const hoverBagla = (secenek = {}) => {
      icerik.querySelectorAll('[data-esya-hover]').forEach(el => {
        const es = hoverEsyalar.get(el.dataset.esyaHover);
        if (!es) return;
        el.addEventListener('mouseenter', e => env.tooltipGoster?.(es, e, 1, secenek));
        el.addEventListener('mousemove', e => env.tooltipGoster?.(es, e, 1, secenek));
        el.addEventListener('mouseleave', () => env.tooltipGizle?.());
      });
    };

    const v3SplitMi = ['gemiler', 'guverte', 'toplar', 'ikmal', 'ihale'].includes(sekme);
    icerik.classList.toggle('ter-v3-split', v3SplitMi);
    modal?.classList.toggle('toplar-mod', sekme === 'toplar');

    if (sekme === 'gemiler') {
      // Tersane Filosu (4 ana basamak: Hızlı Korvet → Savaş Kalyonu → Fırkateyn → Büyük Fırkateyn ★)
      const ANA_FILO_ID = ['korvet', 'kalyon', 'elit_gemi', 'elit_gemi_v2'];
      const anaListe = ANA_FILO_ID.map(id => GEMI_MODELLERI.find(m => m.id === id)).filter(Boolean);
      // Haritaya özel gemi: satışı yalnız kendi haritasında görünür; sahip olan her haritada gemisine geçebilir
      const liste = [...anaListe, ...GEMI_MODELLERI.filter(m => ozelSatisYeri(m) && (aktifHaritaAl() === ozelSatisYeri(m).harita || v.sahipGemiler?.includes(m.id)))];
      const aktifGemiId = v.gemiModeli === 'salopa' || !v.gemiModeli ? 'korvet' : v.gemiModeli === 'agir_bric' ? 'kalyon' : v.gemiModeli;
      const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id === 'agir_bric' ? 'kalyon' : id));
      const mevcutModel = GEMI_MODELLERI.find(m => m.id === aktifGemiId) || liste[0];
      if (!seciliGemiId || !liste.some(m => m.id === seciliGemiId)) {
        seciliGemiId = liste.some(m => m.id === aktifGemiId) ? aktifGemiId : liste[0]?.id;
      }

      const satirlar = liste.map((m, gi) => {
        const sahip = sahipSet.has(m.id);
        const aktif = aktifGemiId === m.id;
        const secili = seciliGemiId === m.id;
        const inciMi = m.para === 'inci';
        const ucret = profil.marketFiyat(m.fiyat, m.para);
        const fiyatCls = aktif ? 'ok' : sahip ? 'altin' : inciMi ? 'inci' : 'altin';
        const fiyatTxt = aktif
          ? '✓ Denizde Aktif'
          : sahip
          ? 'Sahipsin'
          : m.fiyat === 0
          ? 'Başlangıç'
          : paraMetinHTML(ucret, inciMi ? 'inci' : 'altin', { boyut: 13 });
        const imgUrl = gemiPortreleri[m.id] || '';
        const yeniGemi = profil.yeniMi?.('gemiler', m.id);
        return `${ozelSatisYeri(m) ? `<div class="m3-kat-ust" style="margin-top:8px"><span class="m3-kat-baslik">Özel Gemi</span><span class="m3-kat-alt">Yalnız ${ozelSatisYeri(m).bolge}, ${ozelSatisYeri(m).tersanede} satılır.</span></div>` : ''}<button type="button" class="m3-satir-kart${secili ? ' secili' : ''}${yeniGemi ? ' yeni-parilti' : ''}" data-gemi-sec="${m.id}" style="--renk:${m.renkKod}">
          <div class="m3-satir-thumb" data-gemi-thumb="${m.id}">
            ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}" draggable="false">` : `<span class="m3-thumb-bos" style="color:${m.renkKod}">⚓</span>`}
            ${yeniGemi ? `<span class="yeni-rozet">YENİ</span>` : ''}
          </div>
          <div class="m3-satir-orta">
            <div class="m3-satir-baslik">
              <b>${m.ad}</b>${m.anaElit ? `<span class="m3-elit-yildiz" title="Elit Sınıf">★</span>` : ''}
              <span class="m3-satir-sinif">· ${m.sinif}</span>
            </div>
            <div class="m3-satir-statlar">
              <div>${m.maxHp.toLocaleString('tr-TR')} <span>Can</span></div>
              <div>${m.toplamKap} <span>Top</span></div>
              <div>${m.zirh || 0} <span>Zırh</span></div>
              <div>+${m.menzilEk || 0}m <span>Menzil</span></div>
            </div>
          </div>
          <div class="m3-satir-sag">
            <span class="m3-satir-fiyat ${fiyatCls}">${fiyatTxt}</span>
            <span class="m3-etiket">${ozelSatisYeri(m) ? 'Özel Gemi' : `${gi + 1}. Gemi`}</span>
          </div>
        </button>`;
      }).join('');

      const g = liste.find(x => x.id === seciliGemiId) || liste[0];
      const sahip = sahipSet.has(g.id);
      const aktif = aktifGemiId === g.id;
      const inciMi = g.para === 'inci';
      const ucret = profil.marketFiyat(g.fiyat, g.para);
      const yetiyor = inciMi ? v.inci >= ucret : v.altin >= ucret;
      const fiyatYazi = g.fiyat === 0 ? 'Başlangıç' : paraMetinHTML(ucret, inciMi ? 'inci' : 'altin', { boyut: 14 });
      const gImg = gemiPortreleri[g.id] || '';
      const maxHpRef = Math.max(2250, ...liste.map(x => x.maxHp || 0));
      const maxTopRef = Math.max(35, ...liste.map(x => x.toplamKap || 0));
      const maxZirhRef = Math.max(12, ...liste.map(x => x.zirh || 0));
      const maxMenzilRef = Math.max(7, ...liste.map(x => x.menzilEk || 0));
      const maxHizRef = Math.max(14, ...liste.map(x => x.hizEk || 0));
      const maxDonusRef = Math.max(14, ...liste.map(x => x.donusEk || 0));

      const statKutu = (ad, val, baz, max, { onEk = '', birim = '', farkOnEk = '', farkBirim = birim, sifirCizgi = false } = {}) => {
        const fark = val - baz;
        const farkHtml = fark > 0
          ? `<span class="m3-gstat-fark">+${farkOnEk}${fark.toLocaleString('tr-TR')}${farkBirim}</span>`
          : fark < 0
          ? `<span class="m3-gstat-fark eksi">-${farkOnEk}${Math.abs(fark).toLocaleString('tr-TR')}${farkBirim}</span>`
          : '';
        const degerTxt = sifirCizgi && val === 0 ? '—' : `${onEk}${val.toLocaleString('tr-TR')}${birim}`;
        const yuzde = val <= 0 ? 0 : Math.min(100, Math.max(8, Math.round((val / max) * 100)));
        return `<div class="m3-gstat">
          <div class="m3-gstat-etiket">${ad}</div>
          <div class="m3-gstat-deger"><b>${degerTxt}</b>${farkHtml}</div>
          <div class="m3-gstat-iz"><span style="width:${yuzde}%"></span></div>
        </div>`;
      };

      const aksBtnHTML = aktif
        ? `<button type="button" class="m3-cta ok" disabled>✓ Denizde Aktif Gemi</button>`
        : sahip
        ? `<button type="button" class="m3-cta" data-gemisec="${g.id}">⚓ Gemiye Geç</button>`
        : ozelSatisYeri(g) && !limandaMi()
        ? `<button type="button" class="m3-cta" disabled>⚓ Satın almak için ${ozelSatisYeri(g).tersaneye} yanaş</button>`
        : `<button type="button" class="m3-cta${inciMi ? ' inci' : ''}" data-gemial="${g.id}" ${yetiyor ? '' : 'disabled'}>Satın Al · ${fiyatYazi}</button>`;

      icerik.innerHTML = `
        <div class="m3-split">
          <section class="m3-katalog">
            <div class="m3-kat-ust">
              <span class="m3-kat-baslik">⚓ Tersane Filosu (${anaListe.length} Gemi)</span>
              <span class="m3-kat-alt">Denizde ve limanda her yerden satın alabilirsin.</span>
            </div>
            <div class="m3-dikey-liste">${satirlar}</div>
          </section>
          <aside class="m3-vitrin m3-gemi-vitrin" style="--renk:${g.renkKod}">
            <div class="m3-vitrin-sahne gemi-canli-kutu" data-gemi-vitrin="${g.id}">
              <span class="m3-vitrin-nadir">${g.sinif}</span>
              ${gImg ? `<img class="gemi-canli-yedek" src="${gImg}" alt="${g.ad}" draggable="false">` : ''}
            </div>
            <div class="m3-vitrin-baslik m3-gemi-baslik">
              <h2>${g.ad}${g.anaElit ? ' <span class="m3-elit-yildiz">★</span>' : ''}</h2>
            </div>
            <p class="m3-vitrin-hikaye m3-gemi-hikaye">${g.aciklama}</p>
            <div class="m3-gstat-grid">
              ${statKutu('Gövde Canı', g.maxHp, mevcutModel.maxHp, maxHpRef)}
              ${statKutu('Top Sayısı', g.toplamKap, mevcutModel.toplamKap, maxTopRef, { birim: ' Top' })}
              ${statKutu('Gövde Zırhı', g.zirh || 0, mevcutModel.zirh || 0, maxZirhRef)}
              ${statKutu('Ek Menzil', g.menzilEk || 0, mevcutModel.menzilEk || 0, maxMenzilRef, { onEk: '+', birim: ' m', sifirCizgi: true })}
              ${statKutu('Hız Bonusu', g.hizEk || 0, mevcutModel.hizEk || 0, maxHizRef, { onEk: '+%', farkOnEk: '%' })}
              ${statKutu('Dönüş Hızı', g.donusEk || 0, mevcutModel.donusEk || 0, maxDonusRef, { onEk: '+%', farkOnEk: '%' })}
            </div>
            <div class="m3-vitrin-alt m3-gemi-alt">
              ${g.id === mevcutModel.id ? '' : `<div class="m3-gemi-kiyas-not">Aktif gemin (${mevcutModel.ad}) ile kıyaslanıyor</div>`}
              ${aksBtnHTML}
            </div>
          </aside>
        </div>`;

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

      // Sabit kilitli açı (GEMI_ACI): vitrin doğrudan yüksek çözünürlüklü Obsidyen Vitrin portresini gösterir.
    } else if (sekme === 'guverte') {
      const guv = guverteBonusHesapla(v.guverteler);
      const canlar = guverteCanlariDuzelt(guv.duzeltilmis, v.guverteCanlar);
      const ahsapK = GUVERTE_KADEMELER[0], inciK = GUVERTE_KADEMELER[1];
      const ahsapFiyat = profil.marketFiyat(ahsapK.fiyat, ahsapK.para);
      const inciFiyat = profil.marketFiyat(inciK.fiyat, inciK.para);
      const enYuksekKurulu = guv.duzeltilmis.reduce((m, s, i) => (s >= 1 ? i : m), -1);
      const siradakiBos = guv.duzeltilmis.findIndex(x => x === 0);
      if (seciliGuverteIdx === null || seciliGuverteIdx < 0 || seciliGuverteIdx >= GUVERTE_SAYISI) {
        seciliGuverteIdx = siradakiBos >= 0 ? siradakiBos : 0;
      }
      const tamir = profil.tumGuverteleriTamirFiyati?.() || { gerekli: false, adet: 0, altin: 0, inci: 0 };
      const tamirFiyatTxt = !tamir.gerekli
        ? ''
        : [tamir.altin > 0 ? paraMetinHTML(tamir.altin, 'altin', { boyut: 13 }) : '', tamir.inci > 0 ? paraMetinHTML(tamir.inci, 'inci', { boyut: 13 }) : ''].filter(Boolean).join(' + ');
      const tamirYeter = tamir.gerekli && (v.altin || 0) >= tamir.altin && (v.inci || 0) >= tamir.inci;

      const guverteGorsel = (sv, kilitli) => {
        const src = sv === 2 ? guverteInciImg : guverteAhsapImg;
        const alt = sv === 2 ? 'İnci Güverte' : sv === 1 ? 'Ahşap Güverte' : 'Boş Güverte';
        if (sv === 0) {
          return `<img class="ana" src="${src}" alt="${alt}" draggable="false" style="filter:grayscale(100%) brightness(.26)"><img src="${kilitZincirImg}" alt="" class="zincir" draggable="false" style="opacity:${kilitli ? '.94' : '.76'}"><span class="m3-kilit-ikon">${kilitli ? '🔒' : '⛓️'}</span>`;
        }
        return `<img class="ana" src="${src}" alt="${alt}" draggable="false">`;
      };

      const kartlar = guv.duzeltilmis.map((sv, idx) => {
        const siraAcik = idx === 0 || guv.duzeltilmis[idx - 1] >= 1 || idx <= enYuksekKurulu;
        const kilitli = !siraAcik && sv === 0;
        const secili = seciliGuverteIdx === idx;
        const renk = sv === 2 ? inciK.renkKod : sv === 1 ? ahsapK.renkKod : '#7e939e';
        const maxD = sv === 2 ? inciK.dayaniklilik : ahsapK.dayaniklilik;
        const kalan = sv >= 1 ? canlar[idx] : 0;
        const kritikAz = sv >= 1 && kalan <= 5;
        const durumTxt = sv >= 1 ? `${kalan}/${maxD}` : kilitli ? 'Kilitli' : 'Açık';
        const durumCls = kritikAz ? 'uyari' : sv === 2 ? 'inci' : sv === 1 ? 'altin' : '';
        const hoverAttr = sv >= 1 ? ` data-guv-hover="${sv}" data-guv-can="${kalan}"` : '';
        return `<button type="button" class="m3-kart${secili ? ' secili' : ''}${sv === 0 ? ' kilitli' : ''}" data-guv-sec="${idx}"${hoverAttr} style="--renk:${renk}">
          <div class="m3-kart-ust">
            <span class="m3-etiket">${idx + 1}. Güverte</span>
            <span class="m3-rozet ${durumCls}">${durumTxt}</span>
          </div>
          <div class="m3-kare">${guverteGorsel(sv, kilitli)}</div>
          <div class="m3-ad">${sv === 2 ? 'İnci' : sv === 1 ? 'Ahşap' : 'Boş Yuva'}</div>
          <div class="m3-alt">${sv === 2 ? '<b class="inci">+4 Top</b>' : sv === 1 ? '<b class="altin">+2 Top</b>' : kilitli ? `Önce ${idx}. Yuva` : 'Kurulabilir'}</div>
        </button>`;
      }).join('');

      const sIdx = seciliGuverteIdx;
      const sSv = guv.duzeltilmis[sIdx];
      const sAcik = sIdx === 0 || guv.duzeltilmis[sIdx - 1] >= 1 || sIdx <= enYuksekKurulu;
      const sRenk = sSv === 2 ? inciK.renkKod : sSv === 1 ? ahsapK.renkKod : '#e2c488';
      const sMaxD = sSv === 2 ? inciK.dayaniklilik : ahsapK.dayaniklilik;
      const sKalan = sSv >= 1 ? canlar[sIdx] : 0;
      const sSatBilgi = sSv >= 1 ? profil.guverteSatisFiyati(sIdx) : null;
      const sSatYazi = sSatBilgi ? paraMetinHTML(sSatBilgi.iade, sSatBilgi.para, { boyut: 13, isaret: '+' }) : '';

      let aksButonlar = '';
      if (sSv === 0) {
        const ahsapPasif = !sAcik || v.altin < ahsapFiyat;
        const inciPasif = !sAcik || v.inci < inciFiyat;
        aksButonlar = !sAcik
          ? `<button type="button" class="m3-cta" disabled>🔒 Önce ${sIdx}. Güverteyi Kur</button>`
          : `<div class="m3-cta-satir">
              <button type="button" class="m3-cta" data-guv-slot="${sIdx}" data-guv-sv="1" data-guv-hover="1" ${ahsapPasif ? 'disabled' : ''}>Ahşap · ${paraMetinHTML(ahsapFiyat, 'altin', { boyut: 13 })}</button>
              <button type="button" class="m3-cta inci" data-guv-slot="${sIdx}" data-guv-sv="2" data-guv-hover="2" ${inciPasif ? 'disabled' : ''}>İnci · ${paraMetinHTML(inciFiyat, 'inci', { boyut: 13 })}</button>
            </div>`;
      } else if (sSv === 1) {
        const inciPasif = v.inci < inciFiyat;
        aksButonlar = `<div class="m3-cta-satir">
          <button type="button" class="m3-cta inci" data-guv-slot="${sIdx}" data-guv-sv="2" data-guv-hover="2" ${inciPasif ? 'disabled' : ''}>İnciye Yükselt · ${paraMetinHTML(inciFiyat, 'inci', { boyut: 13 })}</button>
          <button type="button" class="m3-cta sat" data-guv-sat="${sIdx}">Sat · ${sSatYazi}</button>
        </div>`;
      } else {
        aksButonlar = `<button type="button" class="m3-cta sat" data-guv-sat="${sIdx}">Güverteyi Sat · ${sSatYazi}</button>`;
      }

      icerik.innerHTML = `
        <div class="m3-split">
          <section class="m3-katalog">
            <div class="m3-guv-serit">
              <div class="m3-guv-ozet">
                <span>Kurulu <b class="altin">${guv.kuruluSayi}/${GUVERTE_SAYISI}</b></span>
                <span><b class="altin">+${guv.topEk}</b> Top</span>
                <span><b class="ok">+%${guv.hizYuzde}</b> Hız</span>
                <span><b>+%${guv.hpYuzde}</b> Can</span>
                <span><b class="inci">%${guv.hasarEngel}</b> Engel</span>
              </div>
              ${tamir.gerekli
                ? `<button type="button" class="m3-mini-onar" data-guv-onar="1" ${tamirYeter ? '' : 'disabled'}>🔧 Tümünü Tamir Et · ${tamirFiyatTxt}</button>`
                : `<span class="m3-mini-onar tam">✓ Tüm Güverteler Sağlam</span>`}
            </div>
            <div class="m3-kart-izgara">${kartlar}</div>
          </section>
          <aside class="m3-vitrin" style="--renk:${sRenk}">
            <div class="m3-vitrin-sahne kare">
              <span class="m3-vitrin-nadir">${sSv === 2 ? 'İnci · 60 Batma' : sSv === 1 ? 'Ahşap · 20 Batma' : sAcik ? 'Kurulabilir' : 'Kilitli'}</span>
              ${guverteGorsel(sSv, !sAcik && sSv === 0)}
            </div>
            <div class="m3-vitrin-baslik">
              <h2>${sIdx + 1}. Güverte</h2>
              <small>${sSv >= 1 ? `${sKalan} / ${sMaxD} Batma` : 'Seçenekler'}</small>
            </div>
            <p class="m3-vitrin-hikaye${sSv >= 1 && sKalan <= 5 ? ' uyari' : ''}">${sSv >= 1 ? `Bu güverte ${sKalan} batmaya daha dayanıklıdır.` : 'Her güverte top yeri, hız, can ve hasar engeli ekler.'}</p>
            <div class="m3-guv-basit-liste">
              <div class="m3-guv-basit-satir">
                <div class="m3-guv-basit-ust"><span style="color:#ffe28a">Ahşap Güverte</span><small>${ahsapFiyat.toLocaleString('tr-TR')} Altın · ${ahsapK.dayaniklilik} Batma</small></div>
                <div class="m3-guv-basit-kazanim">+2 Top · +%1 Hız · +%2 Can · %0.5 Engel</div>
              </div>
              <div class="m3-guv-basit-satir inci">
                <div class="m3-guv-basit-ust"><span style="color:#7ee4ff">İnci Güverte</span><small>${inciFiyat.toLocaleString('tr-TR')} İnci · ${inciK.dayaniklilik} Batma</small></div>
                <div class="m3-guv-basit-kazanim">+4 Top · +%2 Hız · +%4 Can · %1.25 Engel</div>
              </div>
            </div>
            <div class="m3-vitrin-alt">
              <div class="m3-hedef-not">Her batışta 1 dayanıklılık düşer · Üstten tek tıkla onarılır.</div>
              ${aksButonlar}
            </div>
          </aside>
        </div>`;

      icerik.querySelector('[data-guv-onar]')?.addEventListener('click', () => {
        const r = profil.tumGuverteleriTamirEt?.();
        if (!r?.ok) { bildir(r?.hata || 'Onarım yapılamadı.', '#ff7866'); return; }
        sesSat?.();
        ekonomiGuncelle?.();
        bildir(`🛡 ${r.adet} güverte tamamen onarıldı!`, '#72ffb8');
        ciz();
      });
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
      const sv1Fiyat = profil.marketFiyat(FLOAT_KADEMELER[sv1Idx].fiyat, 'inci');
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
          : `Önce ${pkt.elitSira - 1}. Seviye`;
        const siradakiIdx = FLOAT_SIRA.find(i => !kademeSet.has(`${pkt.id}:${i}`));
        const siradakiK = siradakiIdx != null ? FLOAT_KADEMELER[siradakiIdx] : null;
        const siradakiFiyat = siradakiK ? profil.marketFiyat(siradakiK.fiyat, 'inci') : 0;
        const anaBtn = !elitGemiVar
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-elit-kilit="1" disabled>⛓️ Elit Gemi</button>`
          : !siraAcik && !acik
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn" data-sira-kilit="${pkt.elitSira - 1}" disabled>🔒 Önce ${pkt.elitSira - 1}. Seviye</button>`
          : siradakiK
          ? `<button type="button" class="ylk-aks-btn ylk-kart-btn inci" data-kademeal="${pkt.id}" data-kidx="${siradakiIdx}" data-kfiyat="${siradakiK.fiyat}" ${v.inci >= siradakiFiyat ? '' : 'disabled'}>${acik ? `Yükselt · ${paraMetinHTML(siradakiFiyat, 'inci', { boyut: 14 })}` : `Kilidi Aç · ${paraMetinHTML(siradakiFiyat, 'inci', { boyut: 14 })}`}</button>`
          : `<button type="button" class="ylk-aks-btn ylk-kart-btn tam" data-paketbak="${pkt.id}">✓ 3/3 · Gemimde Kuşan</button>`;
        const bag = gi < OZEL_YELKEN_PAKETLERI.length - 1 ? (() => {
          const snr = OZEL_YELKEN_PAKETLERI[gi + 1];
          const snrAcik = elitYelkenSiraAcikMi(snr, kademeSet, elitGemiVar);
          return `<div class="ylk-bag${snrAcik ? ' acik' : ''}" style="--renk:${pkt.renkKod}"><span class="ylk-bag-hat"></span><small>${elitYelkenAcikMi(pkt, kademeSet) ? '✓' : '→'}</small></div>`;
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
        ? `<div class="ter-ust-not" style="border-color:#ff7864;background:linear-gradient(90deg,rgba(98,22,18,.88),rgba(42,12,10,.92));color:#ffe4c8"><b>⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!</b> Önce <b>⚓ Gemiler</b> sekmesinden <b>Büyük Fırkateyn ★</b> satın alarak ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenlerin zincirlerini kır.</div>`
        : `<div class="ter-ust-not"><b>★ ${OZEL_YELKEN_PAKETLERI.length} Seviye Elit Yelkenler</b> — Bir önceki seviyeyi açtığında sıradaki seviye açılır; her seviyeyi istersen <b>Yıpranmış → Tuz Görmüş → Yeni Çıkmış</b> olarak yükseltebilirsin.</div>`;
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
      const STANDART_META = {
        1: {
          rol: 'Klasik Donanma Başlangıç Topu',
          hikaye: 'Dökme demirden üretilmiş güvenilir deniz topu. İlk seferine çıkan gemilerin bordalarını hızla donatmak için tersanelerde dökülür.'
        },
        2: {
          rol: 'Dengeli Orta Sınıf Savaş Topu',
          hikaye: 'Eskitme bronz-altın alaşımlı donanma topu. Dengeli menzili ve kararlı atış düzeniyle açık deniz filolarının sağlam omurgasıdır.'
        },
        3: {
          rol: 'Yüksek İsabetli Seçkin Donanma Topu',
          hikaye: 'Usta top dökümcülerinin imzasını taşıyan ana muharebe topu. Uzun menzili, keskin isabeti ve oturaklı vuruşlarıyla amiral gemilerinin güvencesidir.'
        }
      };

      const sahipSay = env.topSahipSayilari?.() || {};
      const standartListe = TOP_SEVIYELER.map(s => {
        const ornek = topOlustur(s.sv, null, () => .99);
        const inciMi = s.para === 'inci';
        const birim = profil.marketFiyat(s.fiyat, s.para);
        const gv = inciMi ? inciTopSeviyeVeri(1) : null;
        return {
          sv: s.sv,
          id: inciMi ? 'inci' : s.sv === 2 ? 'altin' : 'demir',
          efsanevi: false,
          ad: inciMi ? 'İnci Top' : s.ad,
          renk: s.renkKod,
          img: inciMi ? inciTopGorselAl(1) : topGorselAl(ornek),
          para: inciMi ? 'inci' : 'altin',
          bazFiyat: s.fiyat,
          fiyatAltin: inciMi ? 0 : birim,
          fiyatInci: inciMi ? birim : 0,
          fiyatRuh: 0,
          rol: STANDART_META[s.sv]?.rol || '',
          hikaye: STANDART_META[s.sv]?.hikaye || '',
          pasifAd: '',
          pasifMetin: '',
          ornek,
          stat: gv
            ? { hasar: s.hasar, dolum: gv.dolum, menzil: gv.menzil, isabet: gv.isabet, kritik: gv.kritik, kritikHasar: gv.kritikHasar }
            : { hasar: s.hasar, dolum: s.dolum, menzil: s.menzil, isabet: s.isabet, kritik: s.kritik, kritikHasar: s.kritikHasar ?? 40 }
        };
      });

      const ozelListe = OZEL_TOPLAR.map(ot => {
        const ornek = topOlustur(ot.kademeSv, null, () => .99, 1, ot.id);
        const gv = ozelTopSeviyeVeri(ot.id, 1);
        const inciBirim = profil.marketFiyat(ot.fiyatInci, 'inci');
        return {
          sv: ot.kademeSv,
          id: ot.id,
          efsanevi: true,
          ad: ot.ad,
          renk: ot.renkKod,
          img: ozelTopGorselAl(ot.id),
          para: 'ozel',
          bazFiyat: ot.fiyatInci,
          fiyatAltin: 0,
          fiyatInci: inciBirim,
          fiyatRuh: ot.fiyatKristal,
          rol: ot.pasifEtiket,
          hikaye: ot.efsaneHikaye,
          pasifAd: ot.pasifAd,
          pasifMetin: ozelTopPasifMetin(ot.id, 1),
          ornek,
          stat: { hasar: gv.hasar, dolum: gv.dolum, menzil: gv.menzil, isabet: gv.isabet, kritik: gv.kritik, kritikHasar: gv.kritikHasar }
        };
      });

      // Altın Donanma Topları üstte, İnci & Efsanevi Toplar altta
      const tumToplar = [
        ...standartListe.filter(x => x.para === 'altin'),
        ...standartListe.filter(x => x.para === 'inci'),
        ...ozelListe
      ];
      if (!tumToplar.some(x => x.sv === seciliTopSv)) seciliTopSv = 4;

      const fmtSayi = n => Math.floor(Number(n) || 0).toLocaleString('tr-TR');
      const pi = (tur, n) => `<span class="tp-pi ${tur}">${tur === 'inci' ? INCI_SVG : tur === 'ruh' ? RUH_KRISTAL_SVG : ALTIN_SVG}${fmtSayi(n)}</span>`;
      const YILDIZ = `<span class="m3-elit-yildiz tp-yildiz" title="Efsanevi">★</span>`;
      const KOSE_SVG = `<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1.5 12.5V4.2C1.5 2.7 2.7 1.5 4.2 1.5H12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M4.2 4.2L6.6 6.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="3.8" cy="3.8" r="1.2" fill="currentColor"/></svg>`;
      const ISLEMELI_BUTON_IC = `
        <span class="tp-filigri tl">${KOSE_SVG}</span>
        <span class="tp-filigri tr">${KOSE_SVG}</span>
        <span class="tp-filigri bl">${KOSE_SVG}</span>
        <span class="tp-filigri br">${KOSE_SVG}</span>
        <span class="tp-btn-sus">✦</span>
        <span>Satın Al</span>
        <span class="tp-btn-sus">✦</span>`;

      const temizAdet = str => {
        const d = String(str ?? '').replace(/[^0-9]/g, '');
        if (!d) return 0;
        return Math.min(999, Math.max(0, parseInt(d, 10) || 0));
      };
      const azamiHesapla = t => {
        if (t.para === 'ozel') {
          const a = t.fiyatInci > 0 ? Math.floor((v.inci || 0) / t.fiyatInci) : 999;
          const b = t.fiyatRuh > 0 ? Math.floor((v.ruhKristal || 0) / t.fiyatRuh) : 999;
          return Math.min(999, Math.max(0, Math.min(a, b)));
        }
        if (t.para === 'inci') return Math.min(999, Math.floor((v.inci || 0) / Math.max(1, t.fiyatInci)));
        return Math.min(999, Math.floor((v.altin || 0) / Math.max(1, t.fiyatAltin)));
      };

      let listeHtml = `<div class="tp-grup-bas">Altın Donanma Topları</div>`;
      tumToplar.forEach((t, idx) => {
        if (idx === 2) listeHtml += `<div class="tp-grup-bas efsanevi">${YILDIZ} İnci &amp; Efsanevi Toplar</div>`;
        const sec = seciliTopSv === t.sv;
        const n = sahipSay[t.sv] || 0;
        const fiyatHtml = t.para === 'ozel'
          ? `${pi('inci', t.fiyatInci)} <span class="tp-arti">+</span> ${pi('ruh', t.fiyatRuh)}`
          : t.para === 'inci'
            ? pi('inci', t.fiyatInci)
            : pi('altin', t.fiyatAltin);
        listeHtml += `
          <button type="button" class="tp-satir${sec ? ' secili' : ''}" data-top-sec="${t.sv}" data-esya-hover="${hoverKaydet('top_' + t.sv, t.ornek)}" style="--c:${t.renk}">
            <div class="tp-satir-ikon">
              <img src="${t.img}" alt="${t.ad}" draggable="false">
              ${n > 0 ? `<span class="tp-satir-sahip">×${n}</span>` : ''}
            </div>
            <div class="tp-satir-orta">
              <div class="tp-satir-ad">${t.efsanevi ? `${YILDIZ} ` : ''}${t.ad}</div>
              <div class="tp-satir-alt">${t.rol}</div>
            </div>
            <div class="tp-satir-fiyat">
              ${t.efsanevi ? `<span class="tp-satir-etiket">★ Efsanevi</span>` : ''}
              <div class="tp-satir-fiyat-ust">${fiyatHtml}</div>
            </div>
          </button>`;
      });

      const t = tumToplar.find(x => x.sv === seciliTopSv) || tumToplar[0];
      const birimHtml = t.para === 'ozel'
        ? `${pi('inci', t.fiyatInci)} <span class="tp-arti">+</span> ${pi('ruh', t.fiyatRuh)}`
        : t.para === 'inci'
          ? pi('inci', t.fiyatInci)
          : pi('altin', t.fiyatAltin);
      const inciBtn = t.para === 'ozel' || t.para === 'inci';
      if (topTaslak[t.sv] === undefined) topTaslak[t.sv] = '1';

      const pasifKartHtml = t.pasifAd
        ? `<div class="tp-pasif-kart">
            <div class="tp-pasif-baslik">${YILDIZ} Pasif Özellik · ${t.pasifAd}</div>
            <p class="tp-pasif-metin">${t.pasifMetin}</p>
          </div>`
        : `<div class="tp-pasif-kart">
            <div class="tp-pasif-baslik">Donanma Topu</div>
            <p class="tp-pasif-metin">${t.id === 'inci'
              ? 'Yüksek isabeti ve uzun menziliyle sancak gemilerinin bel kemiği. Limandaki Demirci örsünde isabeti daha da keskinleştirilebilir.'
              : 'Özel pasif taşımaz; uygun altın bedeliyle bordalarını hızla savaşa hazır hâle getirir.'}</p>
          </div>`;

      icerik.innerHTML = `
        <div class="tp-govde">
          <div class="tp-sol">${listeHtml}</div>
          <aside class="tp-sag" style="--c:${t.renk}">
            <div class="tp-vitrin-sahne">
              <div class="tp-sahne-gorsel"><img src="${t.img}" alt="${t.ad}" draggable="false"></div>
              <div class="tp-sahne-yazi">
                <span class="tp-hero-rozet">${t.efsanevi ? `${YILDIZ} Efsanevi` : 'Donanma Topu'}</span>
                <h2>${t.efsanevi ? `${YILDIZ} ` : ''}${t.ad}</h2>
                <div class="tp-sahne-cizgi"></div>
                <p class="tp-hero-lore">${t.hikaye}</p>
              </div>
            </div>
            ${pasifKartHtml}
            <div class="tp-stat-serit">
              <div class="tp-st-hucre vurgu"><span>Hasar</span><b>${Number(t.stat.hasar).toFixed(2)}</b></div>
              <div class="tp-st-hucre"><span>Dolum</span><b>${Number(t.stat.dolum).toFixed(2)} sn</b></div>
              <div class="tp-st-hucre"><span>Menzil</span><b>${t.stat.menzil} m</b></div>
              <div class="tp-st-hucre"><span>İsabet</span><b>%${Number(t.stat.isabet).toFixed(1).replace(/\.0$/, '')}</b></div>
              <div class="tp-st-hucre"><span>Kritik</span><b>%${Number(t.stat.kritik).toFixed(1).replace(/\.0$/, '')} / +%${Number(t.stat.kritikHasar).toFixed(1).replace(/\.0$/, '')}</b></div>
            </div>
            <div class="tp-satinal-kutu">
              <div class="tp-fiyat-satir">
                <div class="tp-fiyat-birim"><span>Birim Fiyat:</span> ${birimHtml}</div>
                <div class="tp-fiyat-toplam" id="tp-toplam-el"></div>
              </div>
              <div class="tp-girdi-satir">
                <div class="tp-miktar-kutu" id="tp-miktar-kutu">
                  <span class="tp-miktar-etiket">Miktar</span>
                  <input class="tp-miktar-girdi" id="tp-miktar-inp" type="text" inputmode="numeric" autocomplete="off" value="${escHtml(topTaslak[t.sv])}" placeholder="Adet yaz...">
                  <button type="button" class="tp-azami-btn" id="tp-azami-btn">Azami</button>
                </div>
                <button type="button" class="tp-al-btn${inciBtn ? ' inci-btn' : ''}" id="tp-al-btn" data-topal="${t.sv}">${ISLEMELI_BUTON_IC}</button>
              </div>
            </div>
          </aside>
        </div>`;

      hoverBagla({ marketOnizleme: true });

      const alimDurumGuncelle = () => {
        const adet = temizAdet(topTaslak[t.sv]);
        const maxAl = azamiHesapla(t);
        const yetersiz = adet > 0 && adet > maxAl;
        const alabilir = adet > 0 && !yetersiz;
        const kutu = icerik.querySelector('#tp-miktar-kutu');
        const toplamEl = icerik.querySelector('#tp-toplam-el');
        const alBtn = icerik.querySelector('#tp-al-btn');
        const azamiBtn = icerik.querySelector('#tp-azami-btn');
        kutu?.classList.toggle('hata', yetersiz);
        if (alBtn) alBtn.disabled = !alabilir;
        if (azamiBtn) azamiBtn.disabled = maxAl <= 0;
        if (toplamEl) {
          toplamEl.classList.toggle('hata', yetersiz);
          if (yetersiz) {
            toplamEl.innerHTML = maxAl > 0 ? `Bakiye yetersiz · Azami ${fmtSayi(maxAl)} adet` : 'Bakiye yetersiz';
          } else if (adet > 0) {
            const tutarHtml = t.para === 'ozel'
              ? `${pi('inci', t.fiyatInci * adet)} <span class="tp-arti">+</span> ${pi('ruh', t.fiyatRuh * adet)}`
              : t.para === 'inci'
                ? pi('inci', t.fiyatInci * adet)
                : pi('altin', t.fiyatAltin * adet);
            toplamEl.innerHTML = `<span class="lbl">Toplam:</span> ${tutarHtml}`;
          } else {
            toplamEl.innerHTML = `<span class="lbl">Miktar girin</span>`;
          }
        }
      };

      const satinAlYap = () => {
        if (!limanAlimKontrol()) return;
        const adet = temizAdet(topTaslak[t.sv]);
        const maxAl = azamiHesapla(t);
        if (adet <= 0) return;
        if (adet > maxAl) {
          bildir(t.para === 'ozel' ? 'Yeterli İnci veya Ruh Kristali yok!' : t.para === 'inci' ? 'Yeterli İnci yok!' : 'Yeterli Altın yok!', '#ff8a7a');
          return;
        }
        const uretilenler = [];
        for (let i = 0; i < adet; i++) {
          uretilenler.push(t.efsanevi ? topOlustur(t.sv, null, Math.random, 1, t.id) : topOlustur(t.sv));
        }
        let eklenen = 0;
        if (typeof env.topluEsyaEkle === 'function') {
          eklenen = env.topluEsyaEkle(uretilenler, true);
        } else {
          for (const u of uretilenler) if (env.esyaEkle(u, true)) eklenen++;
        }
        if (eklenen <= 0) return;

        if (t.para === 'ozel') {
          profil.inciEkle(-t.fiyatInci * eklenen);
          profil.ruhKristalEkle(-t.fiyatRuh * eklenen);
          profil.marketOdendi(t.bazFiyat * eklenen, 'inci');
        } else if (t.para === 'inci') {
          profil.inciEkle(-t.fiyatInci * eklenen);
          profil.marketOdendi(t.bazFiyat * eklenen, 'inci');
        } else {
          profil.altinEkle(-t.fiyatAltin * eklenen);
          profil.marketOdendi(t.bazFiyat * eklenen, 'altin');
        }
        topTaslak[t.sv] = '1';
        sesSat?.();
        ekonomiGuncelle?.();
        bildir(`${t.efsanevi ? '★ ' : '✓ '}${eklenen} adet ${t.ad} çantana eklendi!`, t.renk);
        ciz();
      };

      alimDurumGuncelle();

      icerik.querySelectorAll('[data-top-sec]').forEach(b => b.addEventListener('click', () => {
        seciliTopSv = Number(b.dataset.topSec);
        env.tooltipGizle?.();
        ciz();
      }));

      const inp = icerik.querySelector('#tp-miktar-inp');
      inp?.addEventListener('input', () => {
        const temiz = inp.value.replace(/[^0-9]/g, '').slice(0, 3);
        if (inp.value !== temiz) inp.value = temiz;
        topTaslak[t.sv] = temiz;
        alimDurumGuncelle();
      });
      inp?.addEventListener('keydown', e => {
        if (e.key === 'Escape') { inp.blur(); return; }
        e.stopPropagation();
        if (e.key === 'Enter') { e.preventDefault(); satinAlYap(); }
      });
      icerik.querySelector('#tp-azami-btn')?.addEventListener('click', () => {
        const maxAl = azamiHesapla(t);
        if (maxAl <= 0) return;
        topTaslak[t.sv] = String(maxAl);
        if (inp) inp.value = String(maxAl);
        alimDurumGuncelle();
      });
      icerik.querySelector('#tp-al-btn')?.addEventListener('click', satinAlYap);
    } else if (sekme === 'ihale') {
      yerelIhaleSaatKontrol();
      const iv = ihaleVeriAl();
      const cevrimici = !!(ag?.bagli && sunucuIhale);
      const { kalanSn } = ihaleSaatBilgi(Date.now() + (cevrimici ? sunucuSaatFarkMs : 0));
      const filoHaracHavuz = Math.round(Number(cevrimici ? sunucuIhale.filoHaracHavuz : iv.filoHaracHavuz) || 0);
      const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id === 'agir_bric' ? 'kalyon' : id));
      const sunucuMap = new Map((cevrimici && Array.isArray(sunucuIhale.urunler) ? sunucuIhale.urunler : []).map(x => [x.id, x]));
      const gecmis = cevrimici ? (sunucuIhale.gecmis || []) : (iv.gecmis || []);

      const satirlarHTML = IHALE_URUNLERI.map(u => {
        const gorsel = ihaleGorselAl(u);
        const sahip = !!(u.gemiId && sahipSet.has(u.gemiId));
        let liderAd = '';
        let ondeMi = false;
        let benimTeklif = 0;
        let gecildim = false;
        if (cevrimici) {
          const s = sunucuMap.get(u.id);
          if (s) {
            liderAd = s.liderAd || '';
            ondeMi = !!s.ondeMi;
            benimTeklif = Number(s.benimTeklif) || 0;
            gecildim = !!s.gecildim;
          }
        } else {
          const s = iv.yerelSlotlar?.[u.id];
          if (s && s.benimTeklif > 0) {
            liderAd = v.ad || 'Kaptan';
            ondeMi = true;
            benimTeklif = s.benimTeklif;
          }
        }
        const bekliyor = ihaleBekleyen.has(u.id);
        const kapali = ondeMi || sahip || bekliyor;
        const yazili = ihaleTaslak[u.id] || '';
        const sayi = ihaleTeklifTutarTemizle(yazili);
        const yetersiz = !kapali && sayi > (v.altin || 0);

        return `<div class="sf-satir${ondeMi ? ' onde' : ''}${gecildim ? ' gecildi' : ''}" style="--renk:${u.renk}">
          <div class="sf-esya">
            <div class="sf-ikon${gorsel.gemi ? ' gemi' : ''}"><img src="${gorsel.src}" alt="${u.ad}" draggable="false"></div>
            <div class="sf-esya-yazi">
              <div class="sf-esya-ad"><b>${u.ad}</b>${u.elit ? '<span class="sf-elit">★</span>' : ''}</div>
              <div class="sf-stat">${u.stat}</div>
            </div>
          </div>
          <div class="sf-lider">
            <div class="sf-lider-ad${ondeMi ? ' ben' : !liderAd ? ' bos' : ''}">${ondeMi ? `${escHtml(v.ad || 'Sen')} (Sen)` : liderAd ? escHtml(liderAd) : '—'}</div>
            <div class="sf-durum-satir">
              ${sahip ? '<span class="sf-rozet onde">✓ Sahipsin</span>'
                : ondeMi ? `<span class="sf-rozet onde">✓ Öndesin</span><span class="sf-benim-tut">${benimTeklif.toLocaleString('tr-TR')} A</span>`
                : gecildim ? '<span class="sf-rozet gecildi">⚠ Geçildin</span>'
                : ''}
            </div>
          </div>
          <div class="sf-girdi-satir">
            <div class="ih-input-kutu${yetersiz ? ' hata' : ''}">
              <input class="ih-input" type="text" inputmode="numeric" autocomplete="off" data-ih-girdi="${u.id}" value="${escHtml(yazili)}" placeholder="Altın miktarı..." ${kapali ? 'disabled' : ''}>
              <span class="ih-input-birim">Altın</span>
            </div>
            <button type="button" class="ih-btn${(ondeMi || sahip) ? ' onde' : ''}" data-ih-ver="${u.id}" ${kapali ? 'disabled' : ''}>
              ${sahip ? '✓ Sahipsin' : ondeMi ? '✓ Öndesin' : bekliyor ? '...' : 'Teklif Ver'}
            </button>
          </div>
        </div>`;
      }).join('');

      const gecmisHTML = gecmis.length === 0
        ? `<div class="ih-bos"><b>Henüz sonuçlanan ihale yok</b>Süre dolduğunda kazananlar ve teslim edilen eşyalar burada listelenir.</div>`
        : `<div class="sf-liste">${gecmis.map(g => {
            const saat = g.zamanMs ? new Date(g.zamanMs).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '';
            return `<div class="ih-gecmis-kart${g.kazandim ? ' kazandi' : ''}">
              <div>
                <b style="color:${g.kazandim ? '#72dba8' : '#f5db98'}">${escHtml(g.ad)}</b>
                <div class="ih-gecmis-alt">Kazanan: <span>${escHtml(g.kazananAd)}</span>${saat ? ` · ${saat}` : ''}</div>
              </div>
              <div class="ih-gecmis-sag">
                ${g.kazandim && g.benimTutar > 0 ? `<div class="ih-gecmis-tut">${Number(g.benimTutar).toLocaleString('tr-TR')} Altın</div>` : ''}
                <div class="ih-gecmis-durum${g.kazandim ? ' ok' : ''}">${g.kazandim ? '🏆 Teslim Edildi' : 'Tamamlandı'}</div>
              </div>
            </div>`;
          }).join('')}</div>`;

      icerik.innerHTML = `
        <div class="ih-kapsa">
          <div class="ih-ust">
            <div class="ih-sol-grup">
              <div class="ih-alt-sekmeler">
                <button type="button" class="ih-tab${ihaleAltSekme === 'ihale' ? ' aktif' : ''}" data-ih-tab="ihale">🔨 İhale</button>
                <button type="button" class="ih-tab${ihaleAltSekme === 'gecmis' ? ' aktif' : ''}" data-ih-tab="gecmis">🏆 Sonuçlar <span class="say">${gecmis.length}</span></button>
              </div>
              <div class="bilgi-sar">
                <button type="button" class="bilgi-i-btn" data-ih-pop="pop-ihale-bilgi" aria-label="İhale nasıl çalışır?" title="İhale nasıl çalışır?">i</button>
                <div class="bilgi-pop sol" id="pop-ihale-bilgi">
                  <div class="bilgi-pop-bas">
                    <b>İhale Nasıl Çalışır?</b>
                    <button type="button" class="bilgi-pop-kapat" data-ih-pop-kapat>✕</button>
                  </div>
                  <ul class="bilgi-madde-liste">
                    <li><b>Kapalı Teklif:</b> Mevcut en yüksek teklif tutarı gizlidir; yalnızca öndeki kaptanın adı görünür.</li>
                    <li><b>Serbest Miktar:</b> Kutucuğa istediğin Altın tutarını yaz ve <b>Teklif Ver</b>'e bas. Gizli tutarı geçersen öne geçersin.</li>
                    <li><b>Seafight Kuralı:</b> <b class="uyari">Teklif verdiğin Altın geri dönmez</b> — geçilirsen veya gizli teklifi aşamazsan yanar.</li>
                    <li><b>Otomatik Teslimat:</b> Süre bittiğinde en yüksek teklif sahibi eşyayı doğrudan hesabına alır.</li>
                  </ul>
                </div>
              </div>
            </div>
            <div class="ih-sag-grup">
              <div class="bilgi-sar">
                <div class="harac-hap">
                  <span>Filo Haracı</span>
                  <b>${filoHaracHavuz.toLocaleString('tr-TR')} A</b>
                </div>
                <button type="button" class="bilgi-i-btn" data-ih-pop="pop-ihale-harac" aria-label="Filo Adası Haracı nedir?" title="Filo Adası Haracı nedir?">i</button>
                <div class="bilgi-pop" id="pop-ihale-harac">
                  <div class="bilgi-pop-bas">
                    <b>Filo Adası Pazar Haracı (%5)</b>
                    <button type="button" class="bilgi-pop-kapat" data-ih-pop-kapat>✕</button>
                  </div>
                  <ul class="bilgi-madde-liste">
                    <li>İhalelerde harcanan Altının <b class="ok">%5'i</b> bu haraç havuzunda birikir.</li>
                    <li><b>Kale Adası</b> tutan filolar sahip oldukları ada oranında havuzdan pay alır.</li>
                    <li>Biriken Altın, <b>Filo → Adalar</b> ekranındaki <b>Haracı Topla</b> butonuyla alınır.</li>
                  </ul>
                </div>
              </div>
              <div class="ih-timer${kalanSn <= 15 ? ' son-saniye' : ''}" id="ih-timer">
                <small>Kalan Süre</small>
                <b id="ih-timer-txt">${ihaleSureYaz(kalanSn)}</b>
              </div>
            </div>
          </div>
          <div class="ih-govde">
            ${ihaleAltSekme === 'gecmis' ? gecmisHTML : `
              <div class="sf-tablo-bas">
                <span>Eşya</span>
                <span>En Yüksek Teklif Veren</span>
                <span>Teklif Ver (Altın)</span>
              </div>
              <div class="sf-liste">${satirlarHTML}</div>`}
          </div>
        </div>`;

      const popKapat = () => {
        icerik.querySelectorAll('.bilgi-pop.acik').forEach(p => p.classList.remove('acik'));
        icerik.querySelectorAll('.bilgi-i-btn.acik').forEach(b => b.classList.remove('acik'));
      };
      icerik.querySelectorAll('[data-ih-pop]').forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        const pop = icerik.querySelector('#' + btn.dataset.ihPop);
        const acikti = pop?.classList.contains('acik');
        popKapat();
        if (!acikti && pop) { pop.classList.add('acik'); btn.classList.add('acik'); }
      }));
      icerik.querySelectorAll('[data-ih-pop-kapat]').forEach(b => b.addEventListener('click', e => {
        e.stopPropagation();
        popKapat();
      }));
      icerik.querySelectorAll('.bilgi-pop').forEach(p => p.addEventListener('click', e => e.stopPropagation()));
      icerik.querySelector('.ih-kapsa')?.addEventListener('click', popKapat);

      icerik.querySelectorAll('[data-ih-tab]').forEach(b => b.addEventListener('click', () => {
        ihaleAltSekme = b.dataset.ihTab;
        ciz();
      }));

      icerik.querySelectorAll('[data-ih-girdi]').forEach(inp => {
        const uid = inp.dataset.ihGirdi;
        inp.addEventListener('input', () => {
          const ham = ihaleTeklifTutarTemizle(inp.value);
          ihaleTaslak[uid] = ham ? ham.toLocaleString('tr-TR') : '';
          inp.value = ihaleTaslak[uid];
          inp.parentElement?.classList.toggle('hata', ham > (v.altin || 0));
        });
        inp.addEventListener('keydown', e => {
          e.stopPropagation();
          if (e.key === 'Enter') { e.preventDefault(); ihaleTeklifGonder(uid, inp.value); }
        });
      });

      icerik.querySelectorAll('[data-ih-ver]').forEach(btn => btn.addEventListener('click', () => {
        const uid = btn.dataset.ihVer;
        const inp = icerik.querySelector(`[data-ih-girdi="${uid}"]`);
        ihaleTeklifGonder(uid, inp ? inp.value : ihaleTaslak[uid]);
      }));
    } else {
      // Gülleler en üstte ve herkese açık; diğer savaş itemleri aşağıda
      const ITEM_LISTE = [
        {
          id: 'demir',
          grup: 'gulle',
          ad: 'Standart Demir Gülle',
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'altin',
          fiyat: 2000,
          renk: '#e2c488',
          stok: v.cephane.demir || 0,
          acik: true,
          etki: 'Standart Top Hasarı',
          detay: 'Her denizde kullanılan standart ağır demir gülle. 1.000\'lik paketlerle ikmal edilir; Alt Bar Gülle kutusundan kuşanılır.',
          gorsel: `<img class="ana" src="${demirGulleImg}" alt="Standart Demir Gülle" draggable="false">`
        },
        {
          id: 'kar',
          grup: 'gulle',
          ad: 'Kar Güllesi',
          yildiz: true,
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'inci',
          fiyat: 100,
          renk: '#8ceeff',
          stok: v.cephane.kar || 0,
          acik: true,
          etki: '+%8 Buz & 3.5 sn Yavaşlatma',
          detay: 'İsabette +%8 buz hasarı vurur ve hedef gemiyi 3.5 sn yavaşlatarak manevra kaçınmasını kırar. Herkese açıktır.',
          gorsel: `<img class="ana" src="${karGulleImg}" alt="Kar Güllesi" draggable="false">`
        },
        {
          id: 'kor',
          grup: 'gulle',
          ad: 'Kor Güllesi',
          yildiz: true,
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'inci',
          fiyat: 100,
          renk: '#ff9a4d',
          stok: v.cephane.kor || 0,
          acik: true,
          etki: '+%8 Hasar & 5 sn Yangın',
          detay: 'Geminin üstünde çatlayıp ateş yağdırır: +%8 hasar vurur, gemi ve ardındaki deniz 5 sn yanar. Yanan gemi tamir edilemez; açık kalkan yangını önler. Herkese açıktır.',
          gorsel: `<img class="ana" src="${korGulleImg}" alt="Kor Güllesi" draggable="false">`
        },
        {
          id: 'firtina',
          grup: 'gulle',
          ad: 'Fırtına Çağıran',
          yildiz: true,
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'inci',
          fiyat: 100,
          renk: '#a9d4ff',
          stok: v.cephane.firtina || 0,
          acik: true,
          etki: '+%8 Hasar & 4. Salvoda Yıldırım',
          detay: 'Hedefi elektrikle yükler: +%8 hasar vurur, ilk 3 salvonun hasarının %10\'u gemide birikir ve 4. salvoda yıldırımla ek hasar olarak patlar. Hedef 8 sn hasar almazsa yük silinir. Herkese açıktır.',
          gorsel: `<img class="ana" src="${firtinaGulleImg}" alt="Fırtına Çağıran" draggable="false">`
        },
        {
          id: 'havai',
          grup: 'gulle',
          ad: 'Havai Fişek Güllesi',
          yildiz: true,
          tus: 'Alt Bar · Gülle',
          adet: 1000,
          para: 'inci',
          fiyat: 100,
          renk: '#ff6a5c',
          stok: v.cephane.havai || 0,
          acik: true,
          etki: '+%8 Hasar',
          detay: 'Gövdede kızıl patlar; salvonun son güllesi kara dumanın içinden sarı, yeşil ve mavi de saçar. +%8 hasar vurur, başka etkisi yoktur. Herkese açıktır.',
          gorsel: `<img class="ana" src="${havaiGulleImg}" alt="Havai Fişek Güllesi" draggable="false">`
        },
        {
          id: 'barut',
          grup: 'diger',
          ad: 'Kara Barut',
          tus: 'Alt Bar · Barut',
          adet: 1000,
          para: 'altin',
          fiyat: 2500,
          renk: '#ffb866',
          stok: v.cephane.barut || 0,
          acik: true,
          etki: '+%6 Salvo Hasarı',
          detay: 'Alt Bar Barut kutusuyla açıldığında tüm top salvolarına +%6 ek barut hasarı ve kor ateş izi verir. Atış başına harcanan gülle kadar barut tüketir.',
          gorsel: `<img class="ana" src="${barutImg}" alt="Kara Barut" draggable="false">`
        },
        {
          id: 'fici',
          grup: 'diger',
          ad: 'Deniz Mayını',
          tus: 'Alt Bar · Mayın',
          adet: 10,
          para: 'altin',
          fiyat: 240,
          renk: '#ff9468',
          stok: v.cephane.fici || 0,
          acik: true,
          etki: '38 + %8 Can Patlama',
          detay: 'Alt Bar Mayın kutusuyla geminin dümen suyuna bırakılır; temas eden takipçi gemilere 38 + maksimum canlarının %8\'i kadar ağır patlama hasarı verir.',
          gorsel: `<img class="ana" src="${mayinIkonImg}" alt="Deniz Mayını" draggable="false">`
        }
      ];

      if (!ITEM_LISTE.some(x => x.id === seciliItemId)) seciliItemId = 'demir';
      const secili = ITEM_LISTE.find(x => x.id === seciliItemId) || ITEM_LISTE[0];

      const itemAl = (item, carpan = 1) => {
        if (!limanAlimKontrol()) return;
        const adetToplam = item.adet * carpan;
        const inciMi = item.para === 'inci';
        const ucret = profil.marketFiyat(item.fiyat * carpan, item.para);
        if (inciMi ? v.inci < ucret : v.altin < ucret) {
          bildir(inciMi ? `Yeterli İncin yok! (${ucret.toLocaleString('tr-TR')} İnci gerekli)` : `Yeterli Altının yok! (${ucret.toLocaleString('tr-TR')} Altın gerekli)`, '#ff7866');
          return;
        }
        if (inciMi) profil.inciEkle(-ucret);
        else profil.altinEkle(-ucret);
        profil.marketOdendi(item.fiyat * carpan, item.para);
        v.cephane[item.id] = (v.cephane[item.id] || 0) + adetToplam;
        profil.kaydet(); sesSat?.(); ekonomiGuncelle?.();
        const adetTxt = adetToplam.toLocaleString('tr-TR');
        bildir(
          item.id === 'kar'
            ? `❄️ +${adetTxt} Kar Güllesi alındı! Alt Bar Gülle kutusundan kuşanabilirsin.`
            : item.id === 'kor'
            ? `🔥 +${adetTxt} Kor Güllesi alındı! Alt Bar Gülle kutusundan kuşanabilirsin.`
            : item.id === 'firtina'
            ? `⚡ +${adetTxt} Fırtına Çağıran alındı! Alt Bar Gülle kutusundan kuşanabilirsin.`
            : item.id === 'havai'
            ? `💥 +${adetTxt} Havai Fişek Güllesi alındı! Alt Bar Gülle kutusundan kuşanabilirsin.`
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

      const itemKartCiz = it => {
        const inciMi = it.para === 'inci';
        const birimUcret = profil.marketFiyat(it.fiyat, it.para);
        const isSec = secili.id === it.id;
        return `<button type="button" class="m3-kart${isSec ? ' secili' : ''}" data-item-sec="${it.id}" style="--renk:${it.renk}">
          <div class="m3-kart-ust">
            <span class="m3-etiket">+${it.adet.toLocaleString('tr-TR')}</span>
            <span class="m3-rozet aktif">${it.stok.toLocaleString('tr-TR')}</span>
          </div>
          <div class="m3-kare">${it.gorsel}</div>
          <div class="m3-ad">${it.ad}${it.yildiz ? ' <span class="m3-elit-yildiz" title="Elit Gülle">★</span>' : ''}</div>
          <div class="m3-alt">${paraMetinHTML(birimUcret, inciMi ? 'inci' : 'altin', { boyut: 13 })}</div>
        </button>`;
      };

      const gulleKartlar = ITEM_LISTE.filter(x => x.grup === 'gulle').map(itemKartCiz).join('');
      const digerKartlar = ITEM_LISTE.filter(x => x.grup === 'diger').map(itemKartCiz).join('');

      const sInci = secili.para === 'inci';
      const sUcret = profil.marketFiyat(secili.fiyat * itemCarpan, secili.para);
      const sYetiyor = sInci ? v.inci >= sUcret : v.altin >= sUcret;
      const sFiyatTxt = paraMetinHTML(sUcret, sInci ? 'inci' : 'altin', { boyut: 14 });
      const sAdetTxt = (secili.adet * itemCarpan).toLocaleString('tr-TR');

      icerik.innerHTML = `
        <div class="m3-split">
          <section class="m3-katalog">
            <div class="m3-kat-ust">
              <span class="m3-kat-baslik">💣 Gülleler</span>
              <span class="m3-kat-alt">Demir, Kar, Kor, Fırtına ve Havai Fişek gülleleri tüm kaptanlara açıktır.</span>
            </div>
            <div class="m3-kart-izgara besli">${gulleKartlar}</div>
            <div class="m3-kat-ust" style="margin-top:6px">
              <span class="m3-kat-baslik">🔥 Savaş İtemleri</span>
              <span class="m3-kat-alt">Kara Barut ve Deniz Mayını her yerden ikmal edilir.</span>
            </div>
            <div class="m3-kart-izgara ikili">${digerKartlar}</div>
          </section>
          <aside class="m3-vitrin" style="--renk:${secili.renk}">
            <div class="m3-vitrin-sahne kare">
              <span class="m3-vitrin-nadir">${secili.tus}</span>
              ${secili.gorsel}
            </div>
            <div class="m3-vitrin-baslik">
              <h2>${secili.ad}${secili.yildiz ? ' <span class="m3-elit-yildiz" title="Elit Gülle">★</span>' : ''}</h2>
              <small>Stok: ${secili.stok.toLocaleString('tr-TR')}</small>
            </div>
            <p class="m3-vitrin-hikaye">${secili.detay}</p>
            <div class="m3-kademe-gezgin">
              <div class="m3-kademe-baslik"><span>Paket Miktarı</span><span>+${sAdetTxt} Adet</span></div>
              <div class="m3-kademe-btnler">
                ${[1, 3, 5].map(c => `<button type="button" class="m3-kademe-btn${itemCarpan === c ? ' aktif' : ''}" data-item-carpan="${c}" style="--renk:${secili.renk}">×${c} (${(secili.adet * c).toLocaleString('tr-TR')})</button>`).join('')}
              </div>
            </div>
            <div class="m3-stat-grid">
              <div class="m3-stat-mini"><span>Etki</span><b style="color:${secili.renk}">${secili.etki}</b></div>
              <div class="m3-stat-mini"><span>Mevcut Stok</span><b>${secili.stok.toLocaleString('tr-TR')}</b></div>
            </div>
            <div class="m3-vitrin-alt">
              <div class="m3-hedef-not">Alt Bar üzerinden savaş anında tek tıkla kuşanılır.</div>
              <button type="button" class="m3-cta${sInci ? ' inci' : ''}" data-item-al="${secili.id}" ${sYetiyor ? '' : 'disabled'}>+${sAdetTxt} Satın Al · ${sFiyatTxt}</button>
            </div>
          </aside>
        </div>`;

      icerik.querySelectorAll('[data-item-sec]').forEach(el => el.addEventListener('click', () => {
        seciliItemId = el.dataset.itemSec;
        ciz();
      }));
      icerik.querySelectorAll('[data-item-carpan]').forEach(b => b.addEventListener('click', () => {
        itemCarpan = Number(b.dataset.itemCarpan) || 1;
        ciz();
      }));
      icerik.querySelectorAll('[data-item-al]').forEach(b => b.addEventListener('click', () => {
        const hedef = ITEM_LISTE.find(x => x.id === b.dataset.itemAl);
        if (!hedef) return;
        itemAl(hedef, itemCarpan);
      }));
    }
    denizBantEkle();
  }

  sekmeler.forEach(b => b.addEventListener('click', () => {
    const hedef = b.dataset.sekme;
    sekme = hedef;
    sekmeler.forEach(x => x.classList.toggle('aktif', x === b));
    if (sekme === 'ihale' && ag?.bagli) ag.ihaleIsteYolla?.();
    ciz();
    if (sekme === 'gemiler') onAcildi?.();
  }));
  kapatBtn?.addEventListener('click', () => acKapa(false));

  function acKapa(zorla, acilacakSekme = null) {
    if (acilacakSekme) {
      sekme = ['gemiler', 'guverte', 'yelken', 'toplar', 'ikmal', 'ihale'].includes(acilacakSekme) ? acilacakSekme : 'gemiler';
      sekmeler.forEach(x => x.classList.toggle('aktif', x.dataset.sekme === sekme));
    }
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    acik = hedefAcik;
    modal?.classList.toggle('acik', acik);
    marketUstBtn?.classList.toggle('aktif', acik);
    if (acik) {
      if (sekme === 'ihale' && ag?.bagli) ag.ihaleIsteYolla?.();
      ciz();
      onAcildi?.();
    } else env.tooltipGizle?.();
  }

  function portreGuncelle(modelId, imgUrl) {
    if (!acik || sekme !== 'gemiler' || !modelId || !imgUrl || !icerik) return false;
    const thumb = icerik.querySelector(`[data-gemi-thumb="${modelId}"]`);
    if (!thumb) return false;
    let img = thumb.querySelector('img');
    if (!img) {
      thumb.querySelector('.m3-thumb-bos')?.remove();
      img = document.createElement('img');
      img.draggable = false;
      const m = GEMI_MODELLERI.find(x => x.id === modelId);
      img.alt = m?.ad || '';
      thumb.prepend(img);
    }
    if (img.getAttribute('src') !== imgUrl) img.src = imgUrl;
    const vitrin = icerik.querySelector(`[data-gemi-vitrin="${modelId}"]`);
    if (vitrin) {
      let vImg = vitrin.querySelector('img.gemi-canli-yedek');
      if (!vImg) {
        vImg = document.createElement('img');
        vImg.className = 'gemi-canli-yedek';
        vImg.draggable = false;
        vitrin.appendChild(vImg);
      }
      if (vImg.getAttribute('src') !== imgUrl) vImg.src = imgUrl;
    }
    return true;
  }

  return {
    get acik() { return acik; },
    sekmeAl: () => sekme,
    portreGuncelle,
    acKapa,
    ciz: () => { if (acik) ciz(); },
    ihaleDurumGeldi,
    ihaleTeklifSonucGeldi,
    ihaleGecildinGeldi,
    ihaleOdulGeldi,
    pazarGuncelle() {},
    liderlikGuncelle() {},
    // Liman · Tüccar vitrini: her kategoriden öne çıkan ürün (tıklanınca Market'in o sekmesi açılır)
    vitrinOzet() {
      const v = profil.veri;
      const fiyatYaz = (f, para) => {
        if (!f) return 'Başlangıç';
        const net = para === 'sikke' ? f : profil.marketFiyat(f, para);
        return `${net.toLocaleString('tr-TR')} ${para === 'inci' ? 'İnci' : para === 'sikke' ? 'Sikke' : 'Altın'}`;
      };
      const sahipSet = new Set((v.sahipGemiler || ['korvet']).map(id => id === 'salopa' ? 'korvet' : id === 'agir_bric' ? 'kalyon' : id));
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
