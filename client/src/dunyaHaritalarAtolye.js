// Batık İmparatorluk — Map 3–7 Dünya Turu 8K 21:9 Bağımsız 3D Harita Atölyesi & Önizleme
// · Ana oyuna (main.js / index.html / shared/haritalar.js) SIFIR dokunuş!
// · Google Flow Ultra · Nano Banana 3 (21:9 · 8K) ile üretilen parçaları 1200×1200m 3D denizde canlı test eder.

import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, SIS } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { zumrutSabitDenizKur, ZUMRUT_SABIT_ARKAPLAN } from './render/zumrutSabitDeniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { aileNpcGemisi } from './render/yaratiklar.js';
import { santoriniAtmosferKur } from './santoriniAtmosfer.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const HARITA_YARICAP = 600;
const DOYGUNLUK = 1.15;
const MPAY = 0.60;
const BLUR_PX = 6;

// --- 5 Harita Hikâye, Atmosfer ve Shader Paletleri ---
const HARITA_TANIMLARI = {
  map3: {
    id: 'map3',
    baslik: '🏛️ Map 3 · Santorini & Akdeniz (4K/6K PBR · 21:9)',
    muhur: '3. MÜHÜR · BEYAZ TAŞ VE EGE',
    altBaslik: 'Santorini Beyaz Evleri ve Mavi Kubbeler',
    hikaye: 'Kuzey buzullarından çıkan kadim seyir defteri kaptanı güneşli Ege ve Akdeniz\'in bembeyaz falezlerine taşır. Mavi kubbeli Santorini kasabaları, beyaz yel değirmenleri, fıstık çamı ve zeytin ormanları arasında 3. Mühür için savaş başlar.',
    gemi: 'Kadırga & Galeas',
    gulle: 'Rum Ateşi (Su Üstü Yanan)',
    lagunRenk: 0x0e6e84,
    gunesRenk: 0xfff5e4,
    partikulMod: 'akdeniz',
    baslangicGemi: { x: -135, z: -155, h: -1.42 }
  },
  map4: {
    id: 'map4',
    baslik: '🏜️ Map 4 · Kızıldeniz, Arabistan & Baharat Yolu (8K 21:9)',
    muhur: '4. MÜHÜR · KUM VE SİMYA',
    altBaslik: 'Kızıl Serap ve Baharat Kıyıları',
    hikaye: 'Akdeniz akademisinin şifreleri kaptanı Kızıldeniz\'in yakut kanyonlarına taşır. Petra tarzı kayaya oyulmuş baharat limanları ve Sokotra Ejderha Kanı ağaçlarının gölgesinde, İmparatorluk hazinesinin simya sırrını koruyan Tüccar Prensler bekler.',
    gemi: 'Üçgen Yelkenli Dhow & Bağla',
    gulle: 'Simyacı Asit / Zehir Küpü',
    lagunRenk: 0x127885,
    gunesRenk: 0xffe2ba,
    partikulMod: 'baharat',
    baslangicGemi: { x: -115, z: -105, h: -1.35 }
  },
  map5: {
    id: 'map5',
    baslik: '⛩️ Map 5 · Uzak Doğu · Japonya, Çin & Ha Long (8K 21:9)',
    muhur: '5. MÜHÜR · YEŞİM EJDER',
    altBaslik: 'Kızıl Akçaağaç ve Sisli Ejder Suları',
    hikaye: 'Baharat Yolu\'nun ötesinde sisli Ha Long kireçtaşı sütunları ve sakura rüzgârları karşılar. Batık İmparatorluk ile yüzyıllar önce barış anlaşması imzalayıp 5. Mührü dev Torii boğazlarının ardında saklayan Doğu Hanedanları uyanmıştır.',
    gemi: 'Atakebune & Ejderha Cunk',
    gulle: 'Yaylım Ateş Okları & Barut Roketi',
    lagunRenk: 0x0d6b76,
    gunesRenk: 0xffe6e8,
    partikulMod: 'uzakdogu',
    baslangicGemi: { x: -115, z: -105, h: -1.35 }
  },
  map6: {
    id: 'map6',
    baslik: '🌋 Map 6 · Polinezya, Pasifik & Ateş Çemberi (8K 21:9)',
    muhur: '6. MÜHÜR · KOR VE OKYANUS',
    altBaslik: 'Ateş Çemberi ve Bazalt Tanrılar',
    hikaye: 'İnsan medeniyetlerinin bittiği vahşi Pasifik fay hattı! Denize lav ve buhar döken siyah bazalt kalderalar ile dev Moai heykellerinin beklediği bu sularda, büyük tufanı başlatan Magma Pusulası gizlidir.',
    gemi: 'Çift Gövdeli Pasifik Savaş Kalyonu',
    gulle: 'Patlayıcı Magma Obsidyen Güllesi',
    lagunRenk: 0x0b566a,
    gunesRenk: 0xffd2b0,
    partikulMod: 'volkan',
    baslangicGemi: { x: -115, z: -105, h: -1.35 }
  },
  map7: {
    id: 'map7',
    baslik: '🔱 Map 7 (FİNAL) · Batık İmparatorluk\'un Kalbi (8K 21:9)',
    muhur: '7. MÜHÜR · YÜKSELEN TAHT',
    altBaslik: 'Yarılmış Uçurum ve Yükselen Taht',
    hikaye: 'Altı denizden toplanan mühürler birleştiğinde, kadim Batık Başkent okyanusun dibinden şelaleler eşliğinde yüzeye yükselir. Orikalkum zafer kemerlerinin ardında Ebedi Donanma ve Son İmparator son hesaplaşmayı beklemektedir.',
    gemi: 'Orikalkum İmparatorluk Dretnotu',
    gulle: 'İmparatorluk Hükmü (Zincir Şok)',
    lagunRenk: 0x0d647c,
    gunesRenk: 0xdff6ff,
    partikulMod: 'batik',
    baslangicGemi: { x: -115, z: -105, h: -1.35 }
  }
};

// --- 11 Adet Doğal 4K (6K Sınıfı · ~6000×2540) 21:9 Sinematik Dağ-Orman Parçası ---
const KATALOG_8K = {
  // MAP 3 · SANTORİNİ & AKDENİZ (55° ORTOGRAFİK ÖZGÜN BEYAZ-MAVİ TASARIM)
  santorini_01_ana_liman: {
    id: 'santorini_01_ana_liman', map: 'map3', liman: true,
    ad: '⚓ Santorini Hilal Kaldera & Ana Liman',
    alt: '55° Ortografik · Doğal Volkanik Hilal · 3 Yel Değirmeni · Mavi Katedral · Zümrüt Orman',
    dosya: '/atolye_haritalar/map3/santorini_01_ana_liman.webp?v=4k_opt',
    en: 4096, boy: 1800
  },
  santorini_02_mavi_bogaz: {
    id: 'santorini_02_mavi_bogaz', map: 'map3', kopru: true,
    ad: '🌉 Mavi Kubbeli Falez Manastırı & Beyaz Kemer Boğazı',
    alt: '55° Ortografik · Altından Gemi Geçen Beyaz Taş Kemer · 3 Yel Değirmeni & Plajlar',
    dosya: '/atolye_haritalar/map3/santorini_02_mavi_bogaz.webp?v=4k_opt',
    ustKatman: '/atolye_haritalar/map3/santorini_02_mavi_bogaz_kopru_ust.webp?v=4k_opt',
    gecitler: [[0.39, 0.25, 0.61, 0.52]],
    en: 4096, boy: 1611
  },
  santorini_03_zeytin_koyu: {
    id: 'santorini_03_zeytin_koyu', map: 'map3',
    ad: '🫒 Zeytin & Çam Ormanlı Santorini Köyü ve Beyaz Fener',
    alt: '55° Ortografik · Akdeniz Sahili · Antik Mermer Tapınak · Mavi Kubbeli Fener',
    dosya: '/atolye_haritalar/map3/santorini_03_zeytin_koyu.webp?v=4k_opt',
    en: 4096, boy: 1662
  },
  santorini_04_dev_degirmen: {
    id: 'santorini_04_dev_degirmen', map: 'map3',
    ad: '🌬️ Dev Yel Değirmeni Kayalığı & Beyaz Evler',
    alt: '55° Ortografik · Küçük Volkanik Ada · Büyük Değirmen · Mavi Kubbeli Şapel',
    dosya: '/atolye_haritalar/map3/santorini_04_dev_degirmen.webp?v=4k_opt',
    en: 3072, boy: 1740
  },
  santorini_05_sapel_degirmen: {
    id: 'santorini_05_sapel_degirmen', map: 'map3',
    ad: '⛪ Değirmenli Küçük Santorini Şapel Koyu',
    alt: '55° Ortografik · Küçük Ada · Dev Değirmen · Beyaz Köy & Ahşap İskele',
    dosya: '/atolye_haritalar/map3/santorini_05_sapel_degirmen.webp?v=4k_opt',
    en: 3072, boy: 1731
  },
  santorini_06_ikiz_degirmen: {
    id: 'santorini_06_ikiz_degirmen', map: 'map3',
    ad: '🌀 İkiz Dev Yel Değirmeni Adacığı',
    alt: '55° Ortografik · Küçük Volkanik Ada · 2 Dev Değirmen · Begonvilli Beyaz Evler',
    dosya: '/atolye_haritalar/map3/santorini_06_ikiz_degirmen.webp?v=4k_opt',
    en: 3072, boy: 1793
  },
  santorini_07_deniz_hisari: {
    id: 'santorini_07_deniz_hisari', map: 'map3',
    ad: '🏰 Venedik-Santorini Deniz Hisarı & Bronz Topçu Burçları',
    alt: '55° Ortografik 4K (8K Usta) · Kireçtaşı Kale Burçları · Mavi Kubbeli Hisar & İkiz Koy',
    dosya: '/atolye_haritalar/map3/santorini_07_deniz_hisari.webp?v=4k_opt',
    en: 4096, boy: 1594
  },
  santorini_08_batik_amfitiyatro: {
    id: 'santorini_08_batik_amfitiyatro', map: 'map3',
    ad: '🏛️ Batık Mermer Amfitiyatro, İyon Sütunları & Şelale',
    alt: '55° Ortografik 4K (8K Usta) · Yarı Batık Antik Tiyatro · Kaldera Şelalesi & Beyaz Köy',
    dosya: '/atolye_haritalar/map3/santorini_08_batik_amfitiyatro.webp?v=4k_opt',
    en: 4096, boy: 1713
  },
  santorini_09_magara_tersane: {
    id: 'santorini_09_magara_tersane', map: 'map3',
    ad: '🏴‍☠️ Korsan Deniz Mağarası, Kaya Kemeri & Kalyon Kızağı',
    alt: '55° Ortografik 4K (8K Usta) · Volkanik Deniz Mağarası · Kalyon Kaburgası & Teras Taverna',
    dosya: '/atolye_haritalar/map3/santorini_09_magara_tersane.webp?v=4k_opt',
    en: 4096, boy: 1565
  },
  santorini_10_ates_feneri: {
    id: 'santorini_10_ates_feneri', map: 'map3',
    ad: '🔥 Antik Mermer Pharos Ateş Kulesi & Gözcü Adacığı',
    alt: '55° Ortografik 3K (8K Usta) · Antik Deniz Feneri · Ateş Çanağı & Sarp Gözetleme Kayası',
    dosya: '/atolye_haritalar/map3/santorini_10_ates_feneri.webp?v=4k_opt',
    en: 3072, boy: 1905
  },
  // MAP 4 · KIZILDENİZ, UMMAN & SOKOTRA BAHARAT YOLU
  map4_01_baharat_baskenti: {
    id: 'map4_01_baharat_baskenti', map: 'map4', liman: true, kopru: true,
    ad: '🏜️ Yakut Kanyon, Hurma Vahası & Petra Başkenti',
    alt: 'Sokotra Ejderha Kanı Ağaçları · Turkuaz Kubbe · Şelaleli Vaha',
    dosya: '/atolye_haritalar/map4/map4_01_baharat_baskenti.webp',
    ustKatman: '/atolye_haritalar/map4/map4_01_baharat_baskenti_kopru_ust.webp',
    gecitler: [[0.78, 0.52, 0.92, 0.74]],
    en: 5968, boy: 2507
  },
  map4_02_kizil_kanyon_bogazi: {
    id: 'map4_02_kizil_kanyon_bogazi', map: 'map4', kopru: true,
    ad: '🌉 Sokotra Ejderha Kanyonu & Pers Kemer Boğazı',
    alt: 'Altından Gemi Geçen Turkuaz Kuleli Kervan Kemeri & Hurma Vahası',
    dosya: '/atolye_haritalar/map4/map4_02_kizil_kanyon_bogazi.webp',
    ustKatman: '/atolye_haritalar/map4/map4_02_kizil_kanyon_bogazi_kopru_ust.webp',
    gecitler: [[0.39, 0.22, 0.61, 0.58]],
    en: 5893, boy: 2534
  },
  // MAP 5 · UZAK DOĞU (JAPONYA, ÇİN & HA LONG DAĞLARI)
  map5_01_pagoda_tersanesi: {
    id: 'map5_01_pagoda_tersanesi', map: 'map5', liman: true, kopru: true,
    ad: '⛩️ Ejderha Mağarası, Sakura & 5 Katlı Pagoda Tersanesi',
    alt: 'Sugi Sedir · Pembe Sakura · Kızıl Momiji · Altın Ginkgo & Wisteria',
    dosya: '/atolye_haritalar/map5/map5_01_pagoda_tersanesi.webp',
    ustKatman: '/atolye_haritalar/map5/map5_01_pagoda_tersanesi_kopru_ust.webp',
    gecitler: [[0.79, 0.52, 0.94, 0.76]],
    en: 5964, boy: 2546
  },
  map5_02_torii_ejder_bogazi: {
    id: 'map5_02_torii_ejder_bogazi', map: 'map5', kopru: true,
    ad: '🐉 Sakura Karst Dağları & Dev Kızıl Torii Boğazı',
    alt: 'Altından Kalyon Geçen Anıtsal Torii Kapısı · Şelale & Bambu Ormanı',
    dosya: '/atolye_haritalar/map5/map5_02_torii_ejder_bogazi.webp',
    ustKatman: '/atolye_haritalar/map5/map5_02_torii_ejder_bogazi_kopru_ust.webp',
    gecitler: [[0.39, 0.16, 0.61, 0.60]],
    en: 5852, boy: 2541
  },
  // MAP 6 · POLİNEZYA, HAWAİİ & ATEŞ ÇEMBERİ
  map6_01_kaldera_tersanesi: {
    id: 'map6_01_kaldera_tersanesi', map: 'map6', liman: true, kopru: true,
    ad: '🌋 Zümrüt Yanardağ Cengeli, Kor Lav & Moai Tersanesi',
    alt: 'Dev Eğrelti Otu · Pohutukawa Ateş Ağacı · Lav + Su Şelalesi',
    dosya: '/atolye_haritalar/map6/map6_01_kaldera_tersanesi.webp',
    ustKatman: '/atolye_haritalar/map6/map6_01_kaldera_tersanesi_kopru_ust.webp',
    gecitler: [[0.81, 0.54, 0.95, 0.78]],
    en: 5978, boy: 2488
  },
  map6_02_moai_bazalt_bogazi: {
    id: 'map6_02_moai_bazalt_bogazi', map: 'map6', kopru: true,
    ad: '🗿 Yağmur Ormanlı Bazalt Lav Kemeri & İkiz Moai Boğazı',
    alt: 'Altından Gemi Geçen Magma Damarlı Kaya Kemeri & Kalyon Enkazı',
    dosya: '/atolye_haritalar/map6/map6_02_moai_bazalt_bogazi.webp',
    ustKatman: '/atolye_haritalar/map6/map6_02_moai_bazalt_bogazi_kopru_ust.webp',
    gecitler: [[0.39, 0.24, 0.59, 0.58]],
    en: 5826, boy: 2539
  },
  // MAP 7 (BÜYÜK FİNAL) · BATIK İMPARATORLUK'UN KALBİ
  map7_01_yukselmis_taht_baskenti: {
    id: 'map7_01_yukselmis_taht_baskenti', map: 'map7', liman: true, kopru: true,
    ad: '🔱 Yosunlu Batık Dağlar, Mercan Ormanı & Orikalkum Başkenti',
    alt: 'Kırık Deniz İmparatoru Heykeli · 3 Şelale · Fosforlu Mercan Ormanı',
    dosya: '/atolye_haritalar/map7/map7_01_yukselmis_taht_baskenti.webp',
    ustKatman: '/atolye_haritalar/map7/map7_01_yukselmis_taht_baskenti_kopru_ust.webp',
    gecitler: [[0.76, 0.54, 0.94, 0.78]],
    en: 5957, boy: 2532
  },
  map7_02_orikalkum_halka_bogazi: {
    id: 'map7_02_orikalkum_halka_bogazi', map: 'map7', kopru: true,
    ad: '👑 Mercan Dağları & Orikalkum Astronomik Zafer Boğazı',
    alt: 'Altından Kalyon Geçen İmparatorluk Zafer Takı & İkiz Şelale',
    dosya: '/atolye_haritalar/map7/map7_02_orikalkum_halka_bogazi.webp',
    ustKatman: '/atolye_haritalar/map7/map7_02_orikalkum_halka_bogazi_kopru_ust.webp',
    gecitler: [[0.38, 0.20, 0.62, 0.60]],
    en: 5726, boy: 2522
  }
};

// Her haritanın varsayılan 1200×1200m sahne yerleşimi
const VARSAYILAN_YERLESIMLER = {
  map3: [
    // Kullanıcı onaylı 10/10 benzersiz Santorini & Ege yerleşimi (Map 3 olarak kaydedildi)
    { yuva: 0, rol: 'ana_liman',       gorselId: 'santorini_01_ana_liman',      genislik: 380, x: -140, z: -315, ayna: true,  gizli: false },
    { yuva: 1, rol: 'ikiz_degirmen',   gorselId: 'santorini_06_ikiz_degirmen',  genislik: 150, x:  215, z: -380, ayna: true,  gizli: false },
    { yuva: 2, rol: 'zeytin_koyu',     gorselId: 'santorini_03_zeytin_koyu',    genislik: 295, x:  282, z: -200, ayna: true,  gizli: false },
    { yuva: 3, rol: 'dev_degirmen',    gorselId: 'santorini_04_dev_degirmen',   genislik: 150, x: -395, z: -138, ayna: true,  gizli: false },
    { yuva: 4, rol: 'mavi_bogaz',      gorselId: 'santorini_02_mavi_bogaz',     genislik: 315, x:  209, z:   41, ayna: true,  gizli: false },
    { yuva: 5, rol: 'deniz_hisari',    gorselId: 'santorini_07_deniz_hisari',   genislik: 300, x: -249, z:   -9, ayna: true,  gizli: false },
    { yuva: 6, rol: 'sapel_degirmen',  gorselId: 'santorini_05_sapel_degirmen', genislik: 145, x:  -50, z:  211, ayna: true,  gizli: false },
    { yuva: 7, rol: 'magara_tersane',  gorselId: 'santorini_09_magara_tersane', genislik: 235, x:  267, z:  301, ayna: true,  gizli: false },
    { yuva: 8, rol: 'amfitiyatro',     gorselId: 'santorini_08_batik_amfitiyatro', genislik: 280, x: -321, z: 346, ayna: true, gizli: false },
    { yuva: 9, rol: 'ates_feneri',     gorselId: 'santorini_10_ates_feneri',    genislik: 150, x:   28, z:  392, ayna: true,  gizli: false }
  ],
  map4: [
    { yuva: 0, rol: 'ana_liman',   gorselId: 'map4_01_baharat_baskenti',    genislik: 430, x: -130, z: -260, ayna: false, gizli: false },
    { yuva: 1, rol: 'bogaz_orta',  gorselId: 'map4_02_kizil_kanyon_bogazi', genislik: 390, x:  175, z:  185, ayna: false, gizli: false }
  ],
  map5: [
    { yuva: 0, rol: 'ana_liman',   gorselId: 'map5_01_pagoda_tersanesi',  genislik: 430, x: -130, z: -260, ayna: false, gizli: false },
    { yuva: 1, rol: 'bogaz_orta',  gorselId: 'map5_02_torii_ejder_bogazi',genislik: 390, x:  175, z:  185, ayna: false, gizli: false }
  ],
  map6: [
    { yuva: 0, rol: 'ana_liman',   gorselId: 'map6_01_kaldera_tersanesi', genislik: 430, x: -130, z: -260, ayna: false, gizli: false },
    { yuva: 1, rol: 'bogaz_orta',  gorselId: 'map6_02_moai_bazalt_bogazi',genislik: 390, x:  175, z:  185, ayna: false, gizli: false }
  ],
  map7: [
    { yuva: 0, rol: 'ana_liman',   gorselId: 'map7_01_yukselmis_taht_baskenti', genislik: 440, x: -130, z: -265, ayna: false, gizli: false },
    { yuva: 1, rol: 'bogaz_orta',  gorselId: 'map7_02_orikalkum_halka_bogazi',  genislik: 400, x:  175, z:  190, ayna: false, gizli: false }
  ]
};

let aktifHaritaId = 'map3';
const kayitAnahtar = (mid) => `dunya_atolye_v8_${mid}`;
function yerlesimYukle(mid) {
  try {
    const ham = localStorage.getItem(kayitAnahtar(mid));
    if (ham) {
      const p = JSON.parse(ham);
      if (Array.isArray(p) && p.length && p.every(o => o && KATALOG_8K[o.gorselId])) return p;
    }
  } catch {}
  return (VARSAYILAN_YERLESIMLER[mid] || []).map(o => ({ ...o }));
}
function yerlesimKaydet() {
  try { localStorage.setItem(kayitAnahtar(aktifHaritaId), JSON.stringify(yerlesim)); } catch {}
}

let yerlesim = yerlesimYukle(aktifHaritaId);
let seciliYuva = 0;
let sisAcik = false;
let atmosferAcik = true;
let kameraSabit = false;
let zoom = 1.0;

// --- 3D Sahne & Deniz Kurulumu ---
const wrap = document.getElementById('wrap');
const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

const varsayilanDeniz = denizKur(S);
const santoriniDeniz = zumrutSabitDenizKur(S);
const deniz = {
  adaMaskesi(i, kiyi, x, z, en, boy, ayna) {
    varsayilanDeniz.adaMaskesi(i, kiyi, x, z, en, boy, ayna);
    santoriniDeniz.adaMaskesi(i, kiyi, x, z, en, boy, ayna);
  },
  adaMaskesiSil(i) {
    varsayilanDeniz.adaMaskesiSil(i);
    santoriniDeniz.adaMaskesiSil(i);
  },
  guncelle(t, kamera, x, z, sisBas, sisBit) {
    const m3 = aktifHaritaId === 'map3';
    varsayilanDeniz.gorunurAyarla(!m3);
    santoriniDeniz.gorunurAyarla(m3);
    S.background = m3 ? ZUMRUT_SABIT_ARKAPLAN : SIS;
    if (m3) santoriniDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
    else varsayilanDeniz.guncelle(t, kamera, x, z, sisBas, sisBit);
  }
};
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

// 1200m x 1200m görsel kare sınır çizgisi
const sinirPts = [
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP)
];
S.add(new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(sinirPts),
  new THREE.LineBasicMaterial({ color: 0xffe090, transparent: true, opacity: 0.42 })
));

const texLoader = new THREE.TextureLoader();
const aktifDokular = new Set(); // Sekme geçişinde VRAM sıfırlamak için!
const maskeCache = new Map();

function adaTexYukle(url) {
  return new Promise((resolve, reject) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      aktifDokular.add(tex);
      resolve(tex);
    }, undefined, reject);
  });
}

function maskeAl(url, img, gecitler = null) {
  if (maskeCache.has(url)) return maskeCache.get(url);
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = (px) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const kat = [bulanikCiz(BLUR_PX), bulanikCiz(Math.max(3, Math.round(BLUR_PX * 0.45))), bulanikCiz(2.5)];
  const birlesik = document.createElement('canvas');
  birlesik.width = W; birlesik.height = H;
  const bg = birlesik.getContext('2d');
  const out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = kat[0].data[i * 4 + 3];
    out.data[i * 4 + 1] = kat[1].data[i * 4 + 3];
    out.data[i * 4 + 2] = kat[2].data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(birlesik);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw; kc.height = kh;
  const kg = kc.getContext('2d');
  kg.imageSmoothingQuality = 'high';
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const acikSuMu = (b > r + 10 && g > r + 6 && a < 248);
    kara[i] = (a >= 238 && !acikSuMu) ? 1 : 0;
  }
  if (Array.isArray(gecitler) && gecitler.length) {
    for (const [u0, v0, u1, v1] of gecitler) {
      const ix0 = Math.max(0, Math.floor(u0 * kw)), ix1 = Math.min(kw - 1, Math.ceil(u1 * kw));
      const iy0 = Math.max(0, Math.floor(v0 * kh)), iy1 = Math.min(kh - 1, Math.ceil(v1 * kh));
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) kara[iy * kw + ix] = 0;
      }
    }
  }
  const sonuc = { kiyi, kara, kw, kh };
  maskeCache.set(url, sonuc);
  return sonuc;
}

function adaMatYap(tex, mapCfg) {
  const snt = mapCfg.id === 'map3';
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(mapCfg.lagunRenk) },
      uGunes: { value: new THREE.Color(mapCfg.gunesRenk) },
      uDoygun: { value: DOYGUNLUK },
      uSantorini: { value: snt ? 1.0 : 0.0 },
      uT: { value: 0.0 }
    },
    vertexShader: `varying vec2 vUv; varying vec2 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; uniform float uDoygun; uniform float uSantorini; uniform float uT;
varying vec2 vUv;
varying vec2 vW;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.015) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, uDoygun);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
  col = mix(col, col * uGunes * 1.02, aydinK);
  float kenarA;
  if (uSantorini > 0.5) {
    float maxC = max(col.r, max(col.g, col.b));
    float minC = min(col.r, min(col.g, col.b));
    float doygunluk = maxC - minC;
    float beyazKopuk = smoothstep(0.60, 0.84, luma) * (1.0 - smoothstep(0.08, 0.24, doygunluk));
    float suKarakter = smoothstep(0.015, 0.13, col.b - col.r) * smoothstep(-0.01, 0.09, col.g - col.r) * (1.0 - beyazKopuk);
    float yariSaydam = 1.0 - smoothstep(0.45, 0.96, c.a);
    float boyaliSu = yariSaydam * suKarakter;
    vec3 hedefSig = vec3(0.115, 0.485, 0.545) * (0.62 + 0.58 * luma);
    col = mix(col, hedefSig, boyaliSu * 0.58);
    float faz = sin(vW.x * 0.11 + vW.y * 0.09) * 3.1 + cos(vW.x * 0.17 - vW.y * 0.14) * 2.4;
    float gitGel = sin(uT * 1.48 + faz) * 0.11 + sin(uT * 0.85 - faz * 0.7) * 0.05;
    float kiyiHatti = smoothstep(0.16, 0.52, c.a + gitGel) * (1.0 - smoothstep(0.58, 0.86, c.a + gitGel * 0.6));
    float kopukKirik = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(vW.x * 0.42 + vW.y * 0.36 + uT * 0.6) * cos(vW.x * 0.29 - vW.y * 0.48 - uT * 0.5));
    float canliKopuk = kiyiHatti * kopukKirik * smoothstep(-0.15, 0.85, sin(uT * 1.75 + faz * 1.2)) * (0.45 + 0.55 * suKarakter);
    col = mix(col, vec3(0.92, 0.965, 0.975), clamp(canliKopuk * 0.55, 0.0, 0.52));
    float aHam = clamp(c.a + gitGel * 0.45 * yariSaydam, 0.0, 1.0);
    kenarA = smoothstep(0.03, 0.82, aHam);
    kenarA = pow(max(1e-4, kenarA), 1.0 + suKarakter * 1.45 * yariSaydam);
    kenarA = max(kenarA, smoothstep(0.14, 0.62, c.a) * beyazKopuk * 0.78);
    kenarA = max(kenarA, canliKopuk * 0.55);
  } else {
    kenarA = smoothstep(0.02, 0.42, c.a);
    float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.47;
    col = mix(col, vec3(0.10, 0.53, 0.60), kiyiTint);
  }
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

// --- Bölgeye Özgü Zero-GC 3D Atmosfer Partikülleri ---
const PARTIKUL_SAYI = 260;
const pPoz = new Float32Array(PARTIKUL_SAYI * 3);
const pHiz = new Float32Array(PARTIKUL_SAYI * 3);
for (let i = 0; i < PARTIKUL_SAYI; i++) {
  pPoz[i * 3]     = (Math.random() - 0.5) * 440;
  pPoz[i * 3 + 1] = 4 + Math.random() * 88;
  pPoz[i * 3 + 2] = (Math.random() - 0.5) * 440;
  pHiz[i * 3]     = (Math.random() - 0.5) * 14;
  pHiz[i * 3 + 1] = (Math.random() - 0.5) * 8;
  pHiz[i * 3 + 2] = (Math.random() - 0.5) * 14;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPoz, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xffe4a0, size: 3.4, transparent: true, opacity: 0.72, depthWrite: false
});
const pSistem = new THREE.Points(pGeo, pMat);
pSistem.renderOrder = 14;
S.add(pSistem);

// Map 3 (Santorini & Ege) temiz canlı atmosfer (Ege Martıları + Yunuslar)
const santoriniAtm = santoriniAtmosferKur(S, { karaVarMi: (x, z) => karaMi(x, z, 2.5) });

function atmosferRenkAyarla(mod) {
  if (mod === 'akdeniz')   { pMat.color.setHex(0xfff0b8); pMat.size = 2.6; pMat.opacity = 0.48; }
  else if (mod === 'baharat')  { pMat.color.setHex(0xffb878); pMat.size = 3.2; pMat.opacity = 0.58; }
  else if (mod === 'uzakdogu') { pMat.color.setHex(0xffa6c9); pMat.size = 4.6; pMat.opacity = 0.85; }
  else if (mod === 'volkan')   { pMat.color.setHex(0xff6b24); pMat.size = 4.2; pMat.opacity = 0.90; }
  else                         { pMat.color.setHex(0x7ef2ff); pMat.size = 3.8; pMat.opacity = 0.78; }
}

function atmosferGuncelle(dt, t, odakX, odakZ) {
  const sntAktif = atmosferAcik && aktifHaritaId === 'map3';
  santoriniAtm.ayar.etkin = sntAktif;
  if (sntAktif) {
    pSistem.visible = false;
    santoriniAtm.guncelle(dt, t);
    return;
  }
  santoriniAtm.guncelle(dt, t);
  pSistem.visible = atmosferAcik;
  if (!atmosferAcik) return;
  const mod = HARITA_TANIMLARI[aktifHaritaId].partikulMod;
  const pos = pGeo.attributes.position.array;
  for (let i = 0; i < PARTIKUL_SAYI; i++) {
    const k = i * 3;
    if (mod === 'uzakdogu') {
      pos[k]     += (12 + Math.sin(t * 1.4 + i) * 6) * dt;
      pos[k + 1] -= (7 + (i % 4) * 1.5) * dt;
      pos[k + 2] += (8 + Math.cos(t * 1.1 + i) * 5) * dt;
      if (pos[k + 1] < 2) { pos[k + 1] = 86; pos[k] = odakX + (Math.random() - 0.5) * 420; pos[k + 2] = odakZ + (Math.random() - 0.5) * 420; }
    } else if (mod === 'volkan') {
      pos[k]     += Math.sin(t * 2.2 + i) * 9 * dt;
      pos[k + 1] += (11 + (i % 5) * 2.2) * dt;
      pos[k + 2] += Math.cos(t * 1.8 + i) * 9 * dt;
      if (pos[k + 1] > 95) { pos[k + 1] = 2; pos[k] = odakX + (Math.random() - 0.5) * 420; pos[k + 2] = odakZ + (Math.random() - 0.5) * 420; }
    } else if (mod === 'baharat') {
      pos[k]     += (26 + (i % 5) * 3) * dt;
      pos[k + 1] += Math.sin(t * 1.6 + i) * 2.5 * dt;
      pos[k + 2] += 9 * dt;
    } else {
      pos[k]     += Math.sin(t * 0.9 + i) * 5 * dt;
      pos[k + 1] += Math.cos(t * 1.2 + i) * 2.8 * dt;
      pos[k + 2] += Math.cos(t * 0.8 + i) * 5 * dt;
    }
    if (pos[k] - odakX > 240) pos[k] -= 480;
    if (pos[k] - odakX < -240) pos[k] += 480;
    if (pos[k + 2] - odakZ > 240) pos[k + 2] -= 480;
    if (pos[k + 2] - odakZ < -240) pos[k + 2] += 480;
  }
  pGeo.attributes.position.needsUpdate = true;
}

// --- Ada Grubu & Seçim Halkası ---
const adaGrup = new THREE.Group();
S.add(adaGrup);
let aktifAdalar = [];
let yuklenenSayi = 0;
let yuklemeNesil = 0;

const secimHalkaGeo = new THREE.RingGeometry(0.97, 1.0, 48);
secimHalkaGeo.rotateX(-Math.PI / 2);
const secimHalka = new THREE.Mesh(
  secimHalkaGeo,
  new THREE.MeshBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
);
secimHalka.position.y = 0.6;
secimHalka.renderOrder = 4;
S.add(secimHalka);

function secimHalkasiGuncelle() {
  const A = aktifAdalar[seciliYuva];
  if (!A) { secimHalka.visible = false; return; }
  secimHalka.visible = true;
  secimHalka.position.set(A.x, 0.6, A.z);
  secimHalka.scale.set(A.en * 0.48, 1, A.boy * 0.48);
}

function adaPozisyonGuncelle(idx) {
  const A = aktifAdalar[idx];
  const cfg = yerlesim[idx];
  if (!A || !cfg) return;
  const kat = KATALOG_8K[cfg.gorselId];
  A.x = cfg.x;
  A.z = cfg.z;
  A.en = cfg.genislik;
  A.boy = cfg.genislik * (A.imgBoy / A.imgEn);
  A.ayna = !!cfg.ayna;

  A.mesh.geometry.dispose();
  A.mesh.geometry = new THREE.PlaneGeometry(A.en, A.boy);
  A.mesh.scale.x = A.ayna ? -1 : 1;
  A.mesh.position.set(A.x, 0, A.z).addScaledVector(KAMERA_YON, -95);
  A.mesh.visible = !cfg.gizli;

  if (A.ustMesh) {
    A.ustMesh.geometry.dispose();
    A.ustMesh.geometry = new THREE.PlaneGeometry(A.en, A.boy);
    A.ustMesh.scale.x = A.ayna ? -1 : 1;
    A.ustMesh.position.set(A.x, 0, A.z).addScaledVector(KAMERA_YON, -95);
    A.ustMesh.visible = !cfg.gizli;
  }

  if (idx < ADA_SAYISI) {
    if (cfg.gizli) deniz.adaMaskesi(idx, bosDoku, 9e4, 9e4, 1, 1, false);
    else deniz.adaMaskesi(idx, A.kiyi, A.x, A.z, A.en * (1 + 2 * MPAY), A.boy + 2 * MPAY * A.en, A.ayna);
  }
  secimHalkasiGuncelle();
  jsonGuncelle();
  navIzgaraZamanla();
}

function sahneyiTemizle() {
  while (adaGrup.children.length) {
    const c = adaGrup.children[0];
    c.geometry?.dispose();
    c.material?.dispose();
    adaGrup.remove(c);
  }
  aktifDokular.forEach(t => t.dispose());
  aktifDokular.clear();
  aktifAdalar = [];
  yuklenenSayi = 0;
  for (let i = 0; i < ADA_SAYISI; i++) deniz.adaMaskesi(i, bosDoku, 9e4, 9e4, 1, 1, false);
}

async function sahneyiKur() {
  const nesil = ++yuklemeNesil;
  sahneyiTemizle();
  const mapCfg = HARITA_TANIMLARI[aktifHaritaId];
  atmosferRenkAyarla(mapCfg.partikulMod);

  for (let i = 0; i < yerlesim.length; i++) {
    if (nesil !== yuklemeNesil) return;
    const cfg = yerlesim[i];
    const kat = KATALOG_8K[cfg.gorselId];
    if (!kat) continue;
    let tex;
    try {
      tex = await adaTexYukle(kat.dosya);
    } catch (err) {
      console.warn('Ada yüklenemedi:', kat.dosya, err);
      continue;
    }
    if (nesil !== yuklemeNesil) { tex.dispose(); return; }

    const imgEn = tex.image?.width || kat.en;
    const imgBoy = tex.image?.height || kat.boy;
    const m = maskeAl(kat.dosya, tex.image, kat.gecitler || null);

    const en = cfg.genislik;
    const boy = en * (imgBoy / imgEn);
    const ayna = !!cfg.ayna;

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), adaMatYap(tex, mapCfg));
    mesh.scale.x = ayna ? -1 : 1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    mesh.visible = !cfg.gizli;
    adaGrup.add(mesh);

    let ustMesh = null;
    if (kat.ustKatman) {
      try {
        const ustTex = await adaTexYukle(kat.ustKatman);
        if (nesil !== yuklemeNesil) { ustTex.dispose(); return; }
        const ustMat = adaMatYap(ustTex, mapCfg);
        ustMat.depthTest = false;
        ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), ustMat);
        ustMesh.scale.x = ayna ? -1 : 1;
        ustMesh.quaternion.copy(KAMERA_DONUS);
        ustMesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
        ustMesh.renderOrder = 10;
        ustMesh.visible = !cfg.gizli;
        adaGrup.add(ustMesh);
      } catch {}
    }

    if (i < ADA_SAYISI && !cfg.gizli) {
      deniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, en * (1 + 2 * MPAY), boy + 2 * MPAY * en, ayna);
    }
    aktifAdalar.push({
      yuva: i, gorselId: cfg.gorselId, ad: kat.ad, liman: !!kat.liman, kopru: !!kat.kopru,
      x: cfg.x, z: cfg.z, en, boy, imgEn, imgBoy, ayna,
      mesh, ustMesh, kiyi: m.kiyi, kara: m.kara, kw: m.kw, kh: m.kh
    });
    yuklenenSayi++;
  }
  if (seciliYuva >= aktifAdalar.length) seciliYuva = Math.max(0, aktifAdalar.length - 1);
  secimHalkasiGuncelle();
  yuvaButonlariCiz();
  seciliPanelGuncelle();
  jsonGuncelle();
  navIzgaraKur();
}

// --- Kara Çarpışma & Zero-GC A* Akıllı Deniz Rota Bulucu ---
const _v = new THREE.Vector3();
const GEMI_CARPISMA_PAY = 4.6;
function karaMi(x, z, pay = GEMI_CARPISMA_PAY) {
  for (let i = 0; i < aktifAdalar.length; i++) {
    if (yerlesim[i]?.gizli) continue;
    const A = aktifAdalar[i];
    if (Math.abs(x - A.x) > A.en * 0.65 + pay || Math.abs(z - A.z) > A.boy * 0.65 + pay) continue;
    const test = (px, pz) => {
      _v.set(px - A.x, 0, pz - A.z);
      let u = _v.dot(KAMERA_SAG) / A.en + 0.5;
      const w = _v.dot(KAMERA_YUKARI) / A.boy + 0.5;
      if (A.ayna) u = 1 - u;
      if (u < 0 || u > 1 || w < 0 || w > 1) return false;
      const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
      const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
      return A.kara[iy * A.kw + ix] === 1;
    };
    if (test(x, z)) return true;
    const d = pay * 0.7071;
    if (
      test(x + pay, z) || test(x - pay, z) || test(x, z + pay) || test(x, z - pay) ||
      test(x + d, z + d) || test(x - d, z + d) || test(x + d, z - d) || test(x - d, z - d)
    ) return true;
  }
  return false;
}

const NAV_N = 120;
const NAV_HUCRE = (HARITA_YARICAP * 2) / NAV_N;
const navEngel = new Uint8Array(NAV_N * NAV_N);
const navG = new Float32Array(NAV_N * NAV_N);
const navF = new Float32Array(NAV_N * NAV_N);
const navParent = new Int32Array(NAV_N * NAV_N);
const navClosed = new Uint8Array(NAV_N * NAV_N);
let navTimer = 0;

function navToWorld(gx, gz) {
  return [-HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE, -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE];
}
function worldToNav(wx, wz) {
  return [
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wx + HARITA_YARICAP) / NAV_HUCRE))),
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wz + HARITA_YARICAP) / NAV_HUCRE)))
  ];
}
function navIzgaraKur() {
  for (let gz = 0; gz < NAV_N; gz++) {
    const wz = -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE;
    for (let gx = 0; gx < NAV_N; gx++) {
      const wx = -HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE;
      navEngel[gz * NAV_N + gx] = karaMi(wx, wz, GEMI_CARPISMA_PAY + 3.4) ? 1 : 0;
    }
  }
}
function navIzgaraZamanla() { clearTimeout(navTimer); navTimer = setTimeout(navIzgaraKur, 120); }

function enYakinAcikHucre(gx, gz) {
  if (!navEngel[gz * NAV_N + gx]) return [gx, gz];
  for (let r = 1; r <= 12; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = gx + dx, nz = gz + dz;
        if (nx >= 0 && nx < NAV_N && nz >= 0 && nz < NAV_N && !navEngel[nz * NAV_N + nx]) return [nx, nz];
      }
    }
  }
  return [gx, gz];
}

function duzHatAcikMi(x0, z0, x1, z1) {
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const adim = Math.max(2, Math.ceil(dist / 5));
  for (let i = 1; i < adim; i++) {
    const t = i / adim;
    if (karaMi(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, GEMI_CARPISMA_PAY + 2.8)) return false;
  }
  return true;
}

const KOMSU8 = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
function rotaBulAStar(sx, sz, tx, tz) {
  if (duzHatAcikMi(sx, sz, tx, tz) && !karaMi(tx, tz, GEMI_CARPISMA_PAY)) return [[tx, tz]];
  const [s0x, s0z] = enYakinAcikHucre(...worldToNav(sx, sz));
  const [t0x, t0z] = enYakinAcikHucre(...worldToNav(tx, tz));
  const startIdx = s0z * NAV_N + s0x;
  const goalIdx = t0z * NAV_N + t0x;
  navG.fill(1e9); navClosed.fill(0); navParent.fill(-1);
  navG[startIdx] = 0; navF[startIdx] = Math.hypot(t0x - s0x, t0z - s0z);

  const heap = [startIdx];
  const heapPush = (idx) => {
    heap.push(idx);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (navF[heap[p]] <= navF[heap[i]]) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp; i = p;
    }
  };
  const heapPop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let l = i * 2 + 1, r = l + 1, b = i;
        if (l < heap.length && navF[heap[l]] < navF[heap[b]]) b = l;
        if (r < heap.length && navF[heap[r]] < navF[heap[b]]) b = r;
        if (b === i) break;
        const tmp = heap[i]; heap[i] = heap[b]; heap[b] = tmp; i = b;
      }
    }
    return top;
  };

  let enYakin = startIdx, enYakinD = Math.hypot(t0x - s0x, t0z - s0z), iter = 0;
  while (heap.length && iter++ < 6000) {
    const cur = heapPop();
    if (navClosed[cur]) continue;
    navClosed[cur] = 1;
    if (cur === goalIdx) { enYakin = cur; break; }
    const cx = cur % NAV_N, cz = (cur / NAV_N) | 0;
    const dGoal = Math.hypot(t0x - cx, t0z - cz);
    if (dGoal < enYakinD) { enYakinD = dGoal; enYakin = cur; }
    for (let k = 0; k < 8; k++) {
      const [dx, dz, cost] = KOMSU8[k];
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= NAV_N || nz < 0 || nz >= NAV_N) continue;
      const ni = nz * NAV_N + nx;
      if (navClosed[ni] || navEngel[ni]) continue;
      if (dx && dz && (navEngel[cz * NAV_N + nx] || navEngel[nz * NAV_N + cx])) continue;
      const ng = navG[cur] + cost;
      if (ng < navG[ni]) {
        navParent[ni] = cur;
        navG[ni] = ng;
        navF[ni] = ng + Math.hypot(t0x - nx, t0z - nz);
        heapPush(ni);
      }
    }
  }
  const ham = [];
  let p = enYakin;
  while (p !== -1 && p !== startIdx) {
    ham.push(navToWorld(p % NAV_N, (p / NAV_N) | 0));
    p = navParent[p];
  }
  ham.reverse();
  if (!ham.length) return [[tx, tz]];
  const sade = [];
  let ax = sx, az = sz, i = 0;
  while (i < ham.length) {
    let j = ham.length - 1;
    while (j > i && !duzHatAcikMi(ax, az, ham[j][0], ham[j][1])) j--;
    sade.push(ham[j]);
    ax = ham[j][0]; az = ham[j][1];
    i = j + 1;
  }
  return sade;
}

// --- Elit Gemi & Rota Çizgisi ---
const elitModel = GEMI_MODELLERI.find(m => m.anaElit || m.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
if (elitModel.boya) govdeBoyaUygula(elitModel.boya);
const floatUygula = () => yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
floatUygula();
yelkenGorselleriHazir(floatUygula);

const gemiDurum = {
  x: -115, z: -155, h: -1.42, spd: 0, hp: 560, dead: 0,
  gemiOlcek: elitModel.olcek || 1.22, hedefX: null, hedefZ: null
};
let aktifRota = [];
let rotaSonHedef = null;
let takilmaSure = 0;

// Map 3 Tek Tip Beyaz Yelkenli NPC Devriyeleri
const sntBeyazNpcler = [
  { mx:  45, mz: -185, r: 46, w:  0.25, aci: 0.2 },
  { mx: -45, mz:   65, r: 50, w: -0.22, aci: 1.8 },
  { mx: 135, mz:  215, r: 48, w:  0.21, aci: 3.5 },
  { mx: -175, mz: 215, r: 44, w: -0.24, aci: 5.1 }
].map((m, idx) => {
  const mesh = aileNpcGemisi(anaGemi, 'santorini_filo', 1, 1.08);
  S.add(mesh);
  return {
    ...m,
    mesh,
    durum: { x: m.mx + m.r, z: m.mz, h: 0, v: 13.5, hp: 480, dead: 0, ph: idx * 1.1, gemiOlcek: 1.08 }
  };
});

const rotaGeo = new THREE.BufferGeometry();
const rotaCizgi = new THREE.Line(
  rotaGeo,
  new THREE.LineBasicMaterial({ color: 0xffe488, transparent: true, opacity: 0.72 })
);
rotaCizgi.renderOrder = 6;
rotaCizgi.visible = false;
S.add(rotaCizgi);

function rotaCizgiGuncelle() {
  if (!aktifRota.length) { rotaCizgi.visible = false; return; }
  const pts = [new THREE.Vector3(gemiDurum.x, 1.2, gemiDurum.z)];
  for (const [rx, rz] of aktifRota) pts.push(new THREE.Vector3(rx, 1.2, rz));
  rotaGeo.setFromPoints(pts);
  rotaCizgi.visible = true;
}

// --- Raycaster & Sol Tık Sürükle-Bırak + Sağ Tık Rota ---
const raycaster = new THREE.Raycaster();
const mouseNdc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitP = new THREE.Vector3();
let suruklenenIdx = -1;
let surukOffX = 0, surukOffZ = 0;

function ekrandanSuya(ev) {
  const rect = R.domElement.getBoundingClientRect();
  mouseNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouseNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, K);
  return raycaster.ray.intersectPlane(suDuzlem, hitP) ? [hitP.x, hitP.z] : null;
}

R.domElement.addEventListener('contextmenu', e => e.preventDefault());
R.domElement.addEventListener('pointerdown', (ev) => {
  const pt = ekrandanSuya(ev);
  if (!pt) return;
  const [wx, wz] = pt;
  if (ev.button === 2) {
    rotaSonHedef = [Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, wx)), Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, wz))];
    aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, rotaSonHedef[0], rotaSonHedef[1]);
    rotaCizgiGuncelle();
    return;
  }
  if (ev.button === 0) {
    let enIyi = -1, enD = 1e9;
    for (let i = 0; i < aktifAdalar.length; i++) {
      if (yerlesim[i]?.gizli) continue;
      const A = aktifAdalar[i];
      const d = Math.hypot(wx - A.x, wz - A.z);
      if (d < Math.max(A.en, A.boy) * 0.42 && d < enD) { enD = d; enIyi = i; }
    }
    if (enIyi >= 0) {
      suruklenenIdx = enIyi;
      seciliYuva = enIyi;
      surukOffX = aktifAdalar[enIyi].x - wx;
      surukOffZ = aktifAdalar[enIyi].z - wz;
      seciliPanelGuncelle();
      yuvaButonlariCiz();
      secimHalkasiGuncelle();
    }
  }
});
window.addEventListener('pointermove', (ev) => {
  if (suruklenenIdx < 0) return;
  const pt = ekrandanSuya(ev);
  if (!pt) return;
  yerlesim[suruklenenIdx].x = Math.round(Math.max(-HARITA_YARICAP, Math.min(HARITA_YARICAP, pt[0] + surukOffX)));
  yerlesim[suruklenenIdx].z = Math.round(Math.max(-HARITA_YARICAP, Math.min(HARITA_YARICAP, pt[1] + surukOffZ)));
  adaPozisyonGuncelle(suruklenenIdx);
  yerlesimKaydet();
  seciliPanelGuncelle();
});
window.addEventListener('pointerup', () => { suruklenenIdx = -1; });
R.domElement.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  zoom = Math.max(0.55, Math.min(5.2, zoom * (ev.deltaY > 0 ? 1.08 : 0.92)));
}, { passive: false });

// --- Klavye ---
const tus = {};
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.code === 'KeyG') galeriToggle();
  if (e.code === 'KeyH') panelToggle();
  if (e.code === 'KeyL') hikayeToggle();
  if (e.code === 'Escape') galeriToggle(false);
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

// --- UI Bağlantıları ---
const grpYuva = document.getElementById('grp-yuva');
const selAdaGorsel = document.getElementById('sel-ada-gorsel');
const rGenislik = document.getElementById('r-genislik');
const vGenislik = document.getElementById('v-genislik');
const vKonum = document.getElementById('v-konum');
const seciliEtiket = document.getElementById('secili-etiket');
const parcaSayi = document.getElementById('parca-sayi');
const jsonCikti = document.getElementById('json-cikti');
const panelEl = document.getElementById('panel');
const panelAcBtn = document.getElementById('panel-ac');
const hikayeKart = document.getElementById('hikaye-kart');
const galeriModal = document.getElementById('galeri-modal');
const galeriIzgara = document.getElementById('galeri-izgara');
const galeriFiltreler = document.getElementById('galeri-filtreler');

Object.values(KATALOG_8K).forEach(k => {
  const opt = document.createElement('option');
  opt.value = k.id;
  opt.textContent = `[${k.map.toUpperCase()}] ${k.ad}`;
  selAdaGorsel.appendChild(opt);
});

function hikayeKartGuncelle() {
  const m = HARITA_TANIMLARI[aktifHaritaId];
  document.getElementById('hud-baslik').textContent = m.baslik;
  document.getElementById('hk-muhur').textContent = m.muhur;
  document.getElementById('hk-baslik').textContent = m.altBaslik;
  document.getElementById('hk-metin').textContent = m.hikaye;
  document.getElementById('hk-gemi').textContent = m.gemi;
  document.getElementById('hk-gulle').textContent = m.gulle;
}

function yuvaButonlariCiz() {
  grpYuva.innerHTML = '';
  parcaSayi.textContent = `${yerlesim.length} Parça`;
  yerlesim.forEach((cfg, i) => {
    const kat = KATALOG_8K[cfg.gorselId];
    const b = document.createElement('button');
    b.className = 'btn' + (i === seciliYuva ? ' aktif' : '') + (kat?.liman ? ' liman' : '');
    b.textContent = `${i + 1}. ${(kat?.ad || cfg.gorselId).replace(/^[^\s]+\s/, '').slice(0, 22)}${cfg.gizli ? ' (G)' : ''}`;
    b.onclick = () => { seciliYuva = i; seciliPanelGuncelle(); yuvaButonlariCiz(); secimHalkasiGuncelle(); };
    grpYuva.appendChild(b);
  });
}

function seciliPanelGuncelle() {
  const cfg = yerlesim[seciliYuva];
  if (!cfg) { seciliEtiket.textContent = '-'; return; }
  seciliEtiket.textContent = `Parça ${seciliYuva + 1}`;
  selAdaGorsel.value = cfg.gorselId;
  rGenislik.value = cfg.genislik;
  vGenislik.textContent = `${cfg.genislik} m`;
  vKonum.textContent = `(${cfg.x}, ${cfg.z})`;
}

function jsonGuncelle() {
  jsonCikti.value = JSON.stringify({ harita: aktifHaritaId, parcalar: yerlesim }, null, 2);
}

selAdaGorsel.onchange = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].gorselId = selAdaGorsel.value;
  yerlesimKaydet();
  sahneyiKur();
};
rGenislik.oninput = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].genislik = Number(rGenislik.value);
  vGenislik.textContent = `${rGenislik.value} m`;
  adaPozisyonGuncelle(seciliYuva);
  yerlesimKaydet();
};
document.getElementById('btn-aynala').onclick = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].ayna = !yerlesim[seciliYuva].ayna;
  adaPozisyonGuncelle(seciliYuva);
  yerlesimKaydet();
};
document.getElementById('btn-gizle').onclick = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].gizli = !yerlesim[seciliYuva].gizli;
  adaPozisyonGuncelle(seciliYuva);
  yuvaButonlariCiz();
  yerlesimKaydet();
};
document.getElementById('btn-one').onclick = () => {
  if (seciliYuva < yerlesim.length - 1) {
    [yerlesim[seciliYuva], yerlesim[seciliYuva + 1]] = [yerlesim[seciliYuva + 1], yerlesim[seciliYuva]];
    seciliYuva++;
    yerlesimKaydet();
    sahneyiKur();
  }
};
document.getElementById('btn-arkaya').onclick = () => {
  if (seciliYuva > 0) {
    [yerlesim[seciliYuva], yerlesim[seciliYuva - 1]] = [yerlesim[seciliYuva - 1], yerlesim[seciliYuva]];
    seciliYuva--;
    yerlesimKaydet();
    sahneyiKur();
  }
};
document.getElementById('btn-parca-ekle').onclick = () => galeriToggle(true);
document.getElementById('btn-cogalt').onclick = () => {
  const src = yerlesim[seciliYuva];
  if (!src) return;
  yerlesim.push({ ...src, yuva: yerlesim.length, x: Math.min(480, src.x + 80), z: Math.min(480, src.z + 80) });
  seciliYuva = yerlesim.length - 1;
  yerlesimKaydet();
  sahneyiKur();
};
document.getElementById('btn-sil').onclick = () => {
  if (yerlesim.length <= 1) return;
  yerlesim.splice(seciliYuva, 1);
  seciliYuva = Math.max(0, seciliYuva - 1);
  yerlesimKaydet();
  sahneyiKur();
};
document.getElementById('btn-sifirla').onclick = () => {
  localStorage.removeItem(kayitAnahtar(aktifHaritaId));
  yerlesim = yerlesimYukle(aktifHaritaId);
  seciliYuva = 0;
  sahneyiKur();
};
document.getElementById('btn-json-kopyala').onclick = async () => {
  try { await navigator.clipboard.writeText(jsonCikti.value); } catch {}
};

function kameraModGuncelle() {
  const b = document.getElementById('btn-kamera-sabitle');
  b.textContent = kameraSabit ? '🗺️ Kuşbakışı (1200×1200m)' : '🎮 Oyun Kamerası (1:1 · 270m)';
}
document.getElementById('btn-kamera-sabitle').onclick = () => {
  kameraSabit = !kameraSabit;
  zoom = kameraSabit ? 3.85 : 1.0;
  kameraModGuncelle();
};
document.getElementById('btn-orta').onclick = () => { kameraSabit = false; zoom = 1.0; kameraModGuncelle(); };
document.getElementById('btn-kusbakisi').onclick = () => { kameraSabit = true; zoom = 3.85; kameraModGuncelle(); };

function panelToggle(zorla) {
  const gizle = typeof zorla === 'boolean' ? !zorla : !panelEl.classList.contains('gizli');
  panelEl.classList.toggle('gizli', gizle);
  panelAcBtn.classList.toggle('goster', gizle);
}
document.getElementById('panel-kapat').onclick = () => panelToggle(false);
panelAcBtn.onclick = () => panelToggle(true);

function hikayeToggle(zorla) {
  const gizle = typeof zorla === 'boolean' ? !zorla : !hikayeKart.classList.contains('gizli');
  hikayeKart.classList.toggle('gizli', gizle);
}
document.getElementById('btn-hikaye-toggle').onclick = () => hikayeToggle();
document.getElementById('btn-hikaye-kapat').onclick = () => hikayeToggle(false);

const btnAtm = document.getElementById('btn-atmosfer-toggle');
btnAtm.onclick = () => {
  atmosferAcik = !atmosferAcik;
  btnAtm.classList.toggle('aktif', atmosferAcik);
  btnAtm.textContent = `Atmosfer: ${atmosferAcik ? 'Açık' : 'Kapalı'}`;
};
const btnSis = document.getElementById('btn-sis-toggle');
btnSis.onclick = () => {
  sisAcik = !sisAcik;
  btnSis.classList.toggle('aktif', sisAcik);
  btnSis.textContent = `Ufuk Sisi: ${sisAcik ? 'Açık' : 'Kapalı'}`;
};

// Map 3 Santorini canlı efekt test butonları (yalnız Martı + Yunus)
const sntBar = document.getElementById('santorini-efekt-bar');
const btnSntMar = document.getElementById('btn-snt-marti');
const btnSntYun = document.getElementById('btn-snt-yunus');
if (btnSntMar) {
  btnSntMar.onclick = () => {
    santoriniAtm.ayar.martiAcik = !santoriniAtm.ayar.martiAcik;
    btnSntMar.classList.toggle('aktif', santoriniAtm.ayar.martiAcik);
  };
}
if (btnSntYun) {
  btnSntYun.onclick = () => {
    santoriniAtm.ayar.yunusAcik = !santoriniAtm.ayar.yunusAcik;
    btnSntYun.classList.toggle('aktif', santoriniAtm.ayar.yunusAcik);
  };
}

// --- 5 Harita Sekmesi Değişimi ---
function haritaSec(mid) {
  if (!HARITA_TANIMLARI[mid]) return;
  aktifHaritaId = mid;
  if (sntBar) sntBar.style.display = mid === 'map3' ? '' : 'none';
  document.querySelectorAll('.map-sekme').forEach(b => b.classList.toggle('aktif', b.dataset.map === mid));
  yerlesim = yerlesimYukle(mid);
  seciliYuva = 0;
  const bas = HARITA_TANIMLARI[mid].baslangicGemi;
  gemiDurum.x = bas.x; gemiDurum.z = bas.z; gemiDurum.h = bas.h; gemiDurum.spd = 0;
  aktifRota = []; rotaCizgiGuncelle();
  hikayeKartGuncelle();
  sahneyiKur();
}
document.querySelectorAll('.map-sekme').forEach(b => {
  b.onclick = () => haritaSec(b.dataset.map);
});

// --- [G] 8K 21:9 Galeri ---
let galeriFiltre = 'tumu';
function galeriCiz() {
  galeriIzgara.innerHTML = '';
  Object.values(KATALOG_8K)
    .filter(k => galeriFiltre === 'tumu' || k.map === galeriFiltre)
    .forEach(k => {
      const kart = document.createElement('article');
      kart.className = 'ada-kart';
      kart.innerHTML = `
        <div class="ada-kart-img-kutu">
          <span class="ada-rozet">${k.map.toUpperCase()} · ${k.en}×${k.boy} (4K PBR)</span>
          ${k.ustKatman ? '<span class="ada-rozet-sag">🌉 Altından Geçişli</span>' : ''}
          <img src="${k.dosya}" alt="${k.ad}" loading="lazy" />
        </div>
        <div class="ada-kart-govde">
          <div>
            <div class="ada-kart-baslik">${k.ad}</div>
            <div class="ada-kart-alt">${k.alt}</div>
          </div>
          <button class="btn yesil" style="padding:6px 10px;white-space:nowrap">+ Sahneye Ekle</button>
        </div>
      `;
      kart.querySelector('button').onclick = () => {
        const gx = kameraSabit ? 0 : Math.round(gemiDurum.x);
        const gz = kameraSabit ? 0 : Math.round(Math.max(-520, gemiDurum.z - 120));
        yerlesim.push({ yuva: yerlesim.length, rol: 'parca', gorselId: k.id, genislik: k.liman ? 440 : 370, x: gx, z: gz, ayna: false, gizli: false });
        seciliYuva = yerlesim.length - 1;
        yerlesimKaydet();
        galeriToggle(false);
        sahneyiKur();
      };
      galeriIzgara.appendChild(kart);
    });
}
[
  ['tumu', '🌍 Tümü (18 Parça)'],
  ['map3', '🏛️ Map 3 · Santorini (10)'],
  ['map4', '🏜️ Map 4 · Baharat (2)'],
  ['map5', '⛩️ Map 5 · Uzak Doğu (2)'],
  ['map6', '🌋 Map 6 · Polinezya (2)'],
  ['map7', '🔱 Map 7 · Batık Başkent (2)']
].forEach(([id, txt]) => {
  const b = document.createElement('button');
  b.className = 'btn' + (id === 'tumu' ? ' aktif' : '');
  b.textContent = txt;
  b.onclick = () => {
    galeriFiltre = id;
    galeriFiltreler.querySelectorAll('.btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    galeriCiz();
  };
  galeriFiltreler.appendChild(b);
});

function galeriToggle(zorla) {
  const ac = typeof zorla === 'boolean' ? zorla : !galeriModal.classList.contains('acik');
  galeriModal.classList.toggle('acik', ac);
  if (ac) galeriCiz();
}
document.getElementById('btn-galeri-ac').onclick = () => galeriToggle(true);
document.getElementById('btn-galeri-kapat').onclick = () => galeriToggle(false);

// --- Mini Harita ---
const mmCanvas = document.getElementById('minimap');
const mmCtx = mmCanvas.getContext('2d');
mmCanvas.addEventListener('click', (ev) => {
  const rect = mmCanvas.getBoundingClientRect();
  const wx = ((ev.clientX - rect.left) / rect.width - 0.5) * HARITA_YARICAP * 2;
  const wz = ((ev.clientY - rect.top) / rect.height - 0.5) * HARITA_YARICAP * 2;
  rotaSonHedef = [wx, wz];
  aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, wx, wz);
  rotaCizgiGuncelle();
});

function minimapCiz() {
  const W = mmCanvas.width, H = mmCanvas.height;
  mmCtx.fillStyle = '#094352';
  mmCtx.fillRect(0, 0, W, H);
  const toM = (v) => ((v + HARITA_YARICAP) / (HARITA_YARICAP * 2)) * W;
  aktifAdalar.forEach((A, i) => {
    if (yerlesim[i]?.gizli) return;
    const mx = toM(A.x), mz = toM(A.z);
    const mw = (A.en / (HARITA_YARICAP * 2)) * W;
    const mh = (A.boy / (HARITA_YARICAP * 2)) * H;
    mmCtx.fillStyle = A.liman ? 'rgba(245, 200, 92, 0.72)' : A.kopru ? 'rgba(92, 230, 165, 0.65)' : 'rgba(182, 212, 166, 0.62)';
    mmCtx.fillRect(mx - mw / 2, mz - mh / 2, mw, mh);
    if (i === seciliYuva) {
      mmCtx.strokeStyle = '#fff1a8';
      mmCtx.lineWidth = 1.6;
      mmCtx.strokeRect(mx - mw / 2, mz - mh / 2, mw, mh);
    }
  });
  mmCtx.fillStyle = '#ffdf75';
  mmCtx.beginPath();
  mmCtx.arc(toM(gemiDurum.x), toM(gemiDurum.z), 3.6, 0, Math.PI * 2);
  mmCtx.fill();
}

// --- Ana Döngü ---
const statEl = document.getElementById('hud-stat');
let sonT = performance.now(), fpsAcc = 0, fpsFr = 0, fps = 60, toplamT = 0;

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - sonT) / 1000);
  sonT = now;
  toplamT += dt;

  let gaz = 0, don = 0;
  if (tus['KeyW'] || tus['ArrowUp'])    { gaz += 1; aktifRota = []; }
  if (tus['KeyS'] || tus['ArrowDown'])  { gaz -= 0.45; aktifRota = []; }
  if (tus['KeyA'] || tus['ArrowLeft'])  { don += 1; aktifRota = []; }
  if (tus['KeyD'] || tus['ArrowRight']) { don -= 1; aktifRota = []; }

  if (aktifRota.length) {
    const [hx, hz] = aktifRota[0];
    const dx = hx - gemiDurum.x, dz = hz - gemiDurum.z;
    const esik = aktifRota.length > 1 ? 16 : 9;
    if (Math.hypot(dx, dz) < esik) {
      aktifRota.shift();
    } else {
      let fark = Math.atan2(-dz, dx) - gemiDurum.h;
      while (fark > Math.PI) fark -= Math.PI * 2;
      while (fark < -Math.PI) fark += Math.PI * 2;
      don = Math.max(-1, Math.min(1, fark * 2.8));
      gaz = Math.abs(fark) > 1.2 ? 0.35 : 1;
    }
    rotaCizgiGuncelle();
  } else {
    rotaCizgi.visible = false;
  }

  gemiDurum.h += don * 1.65 * dt;
  gemiDurum.spd += (gaz * 44 - gemiDurum.spd) * Math.min(1, dt * 3.8);
  const nx = gemiDurum.x + Math.cos(gemiDurum.h) * gemiDurum.spd * dt;
  const nz = gemiDurum.z - Math.sin(gemiDurum.h) * gemiDurum.spd * dt;
  if (!karaMi(nx, nz, GEMI_CARPISMA_PAY)) {
    gemiDurum.x = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nx));
    gemiDurum.z = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nz));
    takilmaSure = Math.max(0, takilmaSure - dt * 2);
  } else {
    if (!karaMi(nx, gemiDurum.z, GEMI_CARPISMA_PAY)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, GEMI_CARPISMA_PAY)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.45;
    if (aktifRota.length && rotaSonHedef) {
      takilmaSure += dt;
      if (takilmaSure > 0.35) {
        takilmaSure = 0;
        aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, rotaSonHedef[0], rotaSonHedef[1]);
        rotaCizgiGuncelle();
      }
    }
  }

  gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, Math.min(1, Math.abs(gemiDurum.spd) / 44));
  const m3Aktif = aktifHaritaId === 'map3';
  for (let i = 0; i < sntBeyazNpcler.length; i++) {
    const n = sntBeyazNpcler[i];
    n.mesh.visible = m3Aktif;
    if (!m3Aktif) continue;
    n.aci += n.w * dt;
    const nx = n.mx + Math.cos(n.aci) * n.r;
    const nz = n.mz + Math.sin(n.aci) * n.r;
    const vx = -Math.sin(n.aci) * n.r * n.w;
    const vz =  Math.cos(n.aci) * n.r * n.w;
    n.durum.x = nx;
    n.durum.z = nz;
    n.durum.h = Math.atan2(-vz, vx);
    gemiPoz(n.mesh, n.durum, toplamT, false, dt);
  }
  const odakX = kameraSabit ? 0 : gemiDurum.x;
  const odakZ = kameraSabit ? 0 : gemiDurum.z;
  atmosferGuncelle(dt, toplamT, odakX, odakZ);
  if (kameraSabit) kameraTakip(0, 0, 270 * zoom, 1);
  else kameraTakip(gemiDurum.x, gemiDurum.z, 270 * zoom, dt);

  deniz.guncelle(toplamT, K, gemiDurum.x, gemiDurum.z, sisAcik ? 195 : 9999, sisAcik ? 300 : 12000);
  for (let i = 0; i < adaGrup.children.length; i++) {
    const u = adaGrup.children[i]?.material?.uniforms;
    if (u?.uT) u.uT.value = toplamT;
  }
  ciz();
  minimapCiz();

  fpsAcc += dt; fpsFr++;
  if (fpsAcc >= 0.4) {
    fps = Math.round(fpsFr / fpsAcc);
    fpsAcc = 0; fpsFr = 0;
    statEl.textContent = `FPS: ${fps} · ${aktifHaritaId.toUpperCase()} (${yuklenenSayi}× 8K Parça · ${kameraSabit ? '1200m Kuşbakışı' : '1:1 Oyun Kamerası'}) · Gemi: (${Math.round(gemiDurum.x)}, ${Math.round(gemiDurum.z)})`;
  }
}

hikayeKartGuncelle();
sahneyiKur();
dongu(performance.now());
