// Batık İmparatorluk — Çoklu Harita & Durak Kayıt Defteri (Tek Kaynak)
// Yeni duraklar (Map 3, Map 4...) doğrudan HARITALAR nesnesine eklenebilir.

export const HARITA_PARCALARI = [
  {
    id: 'lotus',
    parcaNo: 1,
    ad: 'Kuzey Haritası · I. Parça',
    kaynakAile: 'Kara Lotus Hanedanı',
    sancakGemisi: 'Kara Lotus Hükümdarı',
    kademe: 4,
    renkHex: '#ff7a38',
    ipucu: 'Kara Lotus Hükümdarı\'nı batırarak I. parçayı ele geçir.'
  },
  {
    id: 'kizilbas',
    parcaNo: 2,
    ad: 'Kuzey Haritası · II. Parça',
    kaynakAile: 'Kara Kanlı Kızılbaşlar',
    sancakGemisi: 'Kara Kanlı Sancakbeyi',
    kademe: 3,
    renkHex: '#ff3b3b',
    ipucu: 'Kara Kanlı Sancakbeyi\'ni batırarak II. parçayı ele geçir.'
  }
];

export const HARITALAR = {
  map1: {
    id: 'map1',
    durakNo: 1,
    ad: 'Unutulmuşların Adası',
    altBaslik: '1. Durak · Batık İmparatorluk',
    limanAd: 'Başkent Tersanesi',
    limanKoruma: true,
    doygunluk: 1.15,
    acik: true,
    yaricap: 600,
    kenarUzunluk: 1200,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    adalar: [
      [-192, -421, 111.6], // 0: Başkent Tersanesi (Ana Liman · flow_l_kita · 4K · 425m)
      [ 358, -397,  88.2], // 1: Obsidyen Boğaz & Asma Köprü (flow_07 · 4K · 325m)
      [-345,  -45, 102.6], // 2: Kara Lotus Hanedanı (Aztek Güneş Piramidi · flow_01 · 4K · 385m)
      [ -70,  410, 91.8], // 3: Güney Altın Güneş Rasathanesi (flow_09 · 4K · 345m)
      [ 202, -162, 97.2], // 4: El Dorado Jaguar Şelalesi (flow_08 · 4K · 365m)
      [-473,  446,  82.8], // 5: Kutsal Turkuaz Cenote (flow_04 · 4K · 285m)
      [ -53,  100,  79.2], // 6: İnka Kavisli Teras & Kemer (flow_03 · 4K · 275m)
      [ 296,  259, 97.2], // 7: Kara Kanlı Kızılbaşlar (Seviyeli Kale & Savunma Kuleleri · 4K · 295m)
      [-465, -265,  50.4], // 8: Yosunlu Kafatası Burnu (lego_kafatasi · 4K · 175m)
      [ 475,   35,  48.6], // 9: Orman Şelale Kayası (lego_selale · 4K · 165m)
      [-445,  215,  64.8], // 10: Uzun Bazalt Orman Sırtı (lego_sirt · 4K · 235m)
      [ 475,  465,  54]  // 11: Cangıl Falez Kayası (lego_kaya · 4K · 185m)
    ],
    adaGorsel: [
      { url: '/unutulmuslar/flow4k/flow_l_kita.webp',   ustKatman: '/unutulmuslar/flow4k/flow_l_kita_kopru_ust.webp', gecitler: [[0.810, 0.55, 0.872, 0.79]], genislik: 382.5, en: 3765, boy: 1574, ayna: false },
      { url: '/unutulmuslar/flow4k/flow_07.webp',       ustKatman: '/unutulmuslar/flow4k/flow_07_kopru_ust.webp',     gecitler: [[0.402, 0.22, 0.612, 0.49]], genislik: 292.5, en: 3685, boy: 1537, ayna: false },
      { url: '/unutulmuslar/flow4k/flow_01.webp',       ustKatman: '/unutulmuslar/flow4k/flow_01_kopru_ust.webp',     gecitler: [[0.848, 0.51, 0.896, 0.74], [0.898, 0.57, 0.942, 0.78]], genislik: 346.5, en: 3777, boy: 1567, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_09.webp',       ustKatman: '/unutulmuslar/flow4k/flow_09_kopru_ust.webp',     gecitler: [[0.656, 0.39, 0.708, 0.65], [0.712, 0.42, 0.758, 0.67]], genislik: 310.5, en: 3778, boy: 1436, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_08.webp',       genislik: 328.5, en: 3709, boy: 1573, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_04.webp',       genislik: 256.5, en: 3693, boy: 2087, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_03.webp',       ustKatman: '/unutulmuslar/flow4k/flow_03_kopru_ust.webp',     gecitler: [[0.542, 0.20, 0.668, 0.50]], genislik: 247.5, en: 3696, boy: 2020, ayna: true },
      { url: '/unutulmuslar/kizilbas/kizilbas_sv1.webp', seviyeUrls: ['/unutulmuslar/kizilbas/kizilbas_sv0.webp', '/unutulmuslar/kizilbas/kizilbas_sv1.webp', '/unutulmuslar/kizilbas/kizilbas_sv2.webp', '/unutulmuslar/kizilbas/kizilbas_sv3.webp', '/unutulmuslar/kizilbas/kizilbas_sv4.webp'], genislik: 265.5, en: 3254, boy: 2140, ayna: true },
      { url: '/unutulmuslar/flow4k/lego_kafatasi.webp', genislik: 157.5, en: 2607, boy: 1530, ayna: false },
      { url: '/unutulmuslar/flow4k/lego_selale.webp',   genislik: 148.5, en: 2103, boy: 1513, ayna: true },
      { url: '/unutulmuslar/flow4k/lego_sirt.webp',     genislik: 211.5, en: 3729, boy: 1598, ayna: false },
      { url: '/unutulmuslar/flow4k/lego_kaya.webp',     genislik: 166.5, en: 2782, boy: 1595, ayna: false }
    ],
    liman: {
      ada: 0,
      baslangic: { x: -153, z: -344, h: -0.92 },
      duvarlar: [],
      guvenli: { x: -153, z: -344, r: 74 }
    },
    buzGecidi: {
      hedefHarita: 'map2',
      x: 90,
      z: -530,
      r: 34,
      ad: 'Buz Geçidi → Donmuş Kuzey Fiyordu'
    },
    atlasKonum: { x: 26, y: 66 }, // [M] Büyük Dünya Haritası yüzde koordinatı
    aciklama: 'Batık İmparatorluk\'un kadim yağmur ormanı takımadası. Açık denizlerde çarpışan Kara Lotus ve Kızılbaş sancak gemilerinden Kuzey Haritası parçalarını topla ve Buz Geçidi\'ni aç.'
  },

  map2: {
    id: 'map2',
    durakNo: 2,
    ad: 'Donmuş Kuzey Fiyordu',
    altBaslik: '2. Durak · Buz Tacı\'nın Suları',
    limanAd: 'Buzul Kraliyet Tersanesi',
    limanKoruma: false,
    doygunluk: 1.12,
    acik: false, // 3 harita parçası birleşince açılır
    yaricap: 600,
    kenarUzunluk: 1200,
    karYagisi: true,
    tipiDestek: true,
    auroraDestek: true,
    adalar: [
      [-5,  -380, 118], // 0: Buzul Kraliyet Tersanesi (Tek Ana Liman · 365m)
      [-375, -35,  96], // 1: Karlı Kale & Köprülü Deniz Feneri (285m)
      [360,  310,  94], // 2: Kuzey Kereste & Değirmen Köyü (270m)
      [355, -245,  88], // 3: Gözcü Hisarı & Balıkçı Koyu (255m)
      [-315, 330,  92], // 4: Karlı Kış Pazarı & Taş Köprülü Çift Ada (270m)
      [420,   35,  80]  // 5: Buzul Zirve Gözetleme Adası (225m)
    ],
    adaGorsel: [
      { url: '/map2/liman1_buzul_tersanesi.webp',  genislik: 365, en: 3706, boy: 2035, ayna: true, karli: true },
      { url: '/map2/ada2_karli_kale_fener.webp',   genislik: 285, en: 3713, boy: 1883, ayna: true, karli: true },
      { url: '/map2/ada3_kereste_degirmen.webp',   genislik: 270, en: 3478, boy: 2039, ayna: true, karli: true },
      { url: '/map2/ada4_gozcu_hisar_balikci.webp',genislik: 255, en: 3229, boy: 2010, ayna: true, karli: true },
      { url: '/map2/ada5_kis_pazari.webp',         genislik: 270, en: 3474, boy: 1859, ayna: true, karli: true },
      { url: '/map2/ada6_buzul_zirve.webp',        genislik: 225, en: 3617, boy: 2096, ayna: true, karli: true }
    ],
    liman: {
      ada: 0,
      baslangic: { x: 12, z: -225, h: -1.48 },
      duvarlar: [],
      guvenli: { x: 12, z: -230, r: 74 }
    },
    buzGecidi: {
      hedefHarita: 'map1',
      x: 0,
      z: 545,
      r: 34,
      ad: 'Güney Geçidi → Unutulmuşların Adası'
    },
    atlasKonum: { x: 64, y: 31 },
    aciklama: 'İmparatorluğun donmuş kuzey sınırları. Tek güvenli liman Buzul Kraliyet Tersanesi; gece yarısı (TSİ 00:00) saat kulesi çaldığında Donmuş Filo ve Buz Tacı\'nın Muhafızı uyanır.',
    girisHikaye: {
      baslik: 'Donmuş Kuzey Fiyordu',
      altBaslik: '2. Durak · Kayıp Tacın İzinde',
      paragraflar: [
        'Batık İmparatorluk batmadan önce son imparator, hazinesini ve tacının diğer yarısını kuzeye kaçırmıştı. Bizim başkentimizin adı Demir Taç; kayıp yarı ise Buz Tacı.',
        'İmparatorluk filosu kuzey buzlarında donup kaldı ve o günden beri kimse geri dönemedi. Bir şeylerini mi kaybettin ki buraya geri döndün?',
        'Gözünü saat kulesinden ayırma kaptan: tipi bastırdığında pusulan bulanır, görüş daralır. Ve TSİ gece yarısı 00:00\'da Kuzey Işıkları göğü yardığında, Donmuş Filo ile İmparatorluğun Amiral Gemisi buzu kırıp çıkar. Onu deviren, Buz Tacı\'na uzanır.'
      ],
      ipucuListe: [
        { ikon: '⚓', baslik: 'Tek Güvenli Liman', metin: 'Buzul Kraliyet Tersanesi\'nde Kuzey\'e özgü gemi tasarımları ve yelkenler bulunur.' },
        { ikon: '🌨️', baslik: 'Tipi Fırtınası', metin: 'Fırtına sırasında görüş halkası daralır, mini harita sisle kısıtlanır.' },
        { ikon: '🌌', baslik: 'TSİ 00:00 · Donmuş Filo & Buz Tacı', metin: 'Saat kulesi gece yarısını vurduğunda Donmuş Filo ve Amiral Boss uyanır; yenen Buz Tacı\'nı kazanır.' }
      ]
    }
  },

  map3: {
    id: 'map3',
    durakNo: 3,
    ad: 'Demir Taç Suları',
    altBaslik: '3. Durak · Eski İmparatorluk Limanları',
    limanAd: 'Demir Taç Tersanesi',
    limanKoruma: true,
    doygunluk: 1.12,
    acik: false,
    yaricap: 600,
    kenarUzunluk: 1200,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    adalar: [
      [-10, -370, 111],  // 0: Demir Taç Başkenti (V3-B · 4K · 287m)
      [360, -235,  83],  // 1: İkiz Zirve (4K · 203m)
      [-385, -35, 104],  // 2: Kara Falez (4K · 259m)
      [-315, 340,  77],  // 3: Zümrüt Kemer Koyu (4K · 194m)
      [415,   35,  79],  // 4: Rüzgârlı Yel Değirmeni (4K · 198m)
      [365,  325,  97]   // 5: Güney Fener Kalesi (4K · 234m)
    ],
    adaGorsel: [
      { url: '/map1/liman1_demir_tac.webp',    genislik: 287, en: 3423, boy: 2128, ayna: true },
      { url: '/map1/ada4_ikiz_zirve.webp',     genislik: 203, en: 3235, boy: 1994, ayna: true },
      { url: '/map1/liman2_kara_falez.webp',   genislik: 259, en: 3536, boy: 1796, ayna: true },
      { url: '/map1/ada5_zumrut_koyu.webp',    genislik: 194, en: 3152, boy: 1801, ayna: true },
      { url: '/map1/ada6_yel_degirmeni.webp',  genislik: 198, en: 3260, boy: 1859, ayna: true },
      { url: '/map1/liman3_fener_kalesi.webp', genislik: 234, en: 3566, boy: 1954, ayna: true }
    ],
    liman: {
      ada: 0,
      baslangic: { x: 5, z: -255, h: -1.42 },
      duvarlar: [],
      guvenli: { x: 5, z: -250, r: 72 }
    },
    buzGecidi: null,
    atlasKonum: { x: 87, y: 18 },
    aciklama: 'Batık İmparatorluk\'un kadim Demir Taç Tersanesi ve tropikal kale suları (3. Durak — Yakında).'
  }
};

export const HARITA_SIRASI = ['map1', 'map2', 'map3'];

export function haritaBul(haritaId = 'map1') {
  return HARITALAR[haritaId] || HARITALAR.map1;
}

export function gecerliHaritaId(haritaId) {
  return haritaId === 'map2' ? 'map2' : 'map1';
}
