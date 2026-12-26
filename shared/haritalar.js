// Batık İmparatorluk — Çoklu Harita & Durak Kayıt Defteri (Tek Kaynak)
// Yeni duraklar (Map 3, Map 4...) doğrudan HARITALAR nesnesine eklenebilir.

import { CAM_ADALAR } from './camYerlesim.js';
import { BAHARAT_ADALAR } from './baharatYerlesim.js';
import { KARAYIP_ADALAR } from './karayipYerlesim.js';
import { CIN_ADALAR } from './cinYerlesim.js';

// Kuzey'i (2. Durak) açan harita parçaları 1. Durak'ta (Santorini) toplanır.
// kaynakId: batırılınca parçayı veren NPC ailesi ya da boss kimliği.
export const HARITA_PARCALARI = [
  {
    id: 'ege_kalyon',
    parcaNo: 1,
    ad: 'Kuzey Haritası · I. Parça',
    harita: 'map3',
    kaynakId: 'santorini_filo',
    sancakGemisi: 'Santorini Beyaz Filosu',
    renkHex: '#f4ecdc',
    ipucu: 'Santorini\'de bir Beyaz Filo gemisi batırarak I. parçayı ele geçir.'
  },
  {
    id: 'amaterasu',
    parcaNo: 2,
    ad: 'Kuzey Haritası · II. Parça',
    harita: 'map3',
    kaynakId: 'gunes_tutulmasi_boss',
    sancakGemisi: 'Beyaz Filo Kalyonları',
    renkHex: '#ff9a3b',
    ipucu: 'Aurelia\'nın son emrini tamamla (3 Kalyon) ya da Amaterasu\'nun batışına katıl.'
  }
];

// Batan NPC'nin verdiği harita parçası (yoksa undefined) — sunucu ve tek oyunculu mod aynı kuralı kullanır.
export const haritaParcaBul = (haritaId, npc) =>
  HARITA_PARCALARI.find(p => p.harita === haritaId && (p.kaynakId === npc?.aileId || p.kaynakId === npc?.id));

export const HARITALAR = {
  map1: {
    id: 'map1',
    durakNo: 3,
    ad: 'Unutulmuşların Adası',
    altBaslik: '3. Durak · Eski Başkentin Yağmurlu Suları',
    limanAd: 'Başkent Tersanesi',
    limanKoruma: true,
    doygunluk: 1.15,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    adalar: [
      [-288, -632, 111.6], // 0: Başkent Tersanesi (Ana Liman · flow_l_kita · 4K · 382.5m)
      [ 537, -596,  88.2], // 1: Obsidyen Boğaz & Asma Köprü (flow_07 · 4K · 292.5m)
      [-518,  -68, 102.6], // 2: Kara Lotus Hanedanı (Aztek Güneş Piramidi · flow_01 · 4K · 346.5m)
      [-105,  615,  91.8], // 3: Güney Altın Güneş Rasathanesi (flow_09 · 4K · 310.5m)
      [ 303, -243,  97.2], // 4: El Dorado Jaguar Şelalesi (flow_08 · 4K · 328.5m)
      [-710,  669,  82.8], // 5: Kutsal Turkuaz Cenote (flow_04 · 4K · 256.5m)
      [ -80,  150,  79.2], // 6: İnka Kavisli Teras & Kemer (flow_03 · 4K · 247.5m)
      [ 444,  389,  90.0], // 7: Kara Kanlı Kızılbaşlar (Doğu Rasathane · flow_09 · 4K · 297m)
      [-698, -398,  50.4], // 8: Yosunlu Kafatası Burnu (lego_kafatasi · 4K · 157.5m)
      [ 713,   53,  48.6], // 9: Orman Şelale Kayası (lego_selale · 4K · 148.5m)
      [-668,  323,  64.8], // 10: Uzun Bazalt Orman Sırtı (lego_sirt · 4K · 211.5m)
      [ 713,  698,  54.0]  // 11: Cangıl Falez Kayası (lego_kaya · 4K · 166.5m)
    ],
    adaGorsel: [
      { url: '/unutulmuslar/flow4k/flow_l_kita.webp',   ustKatman: '/unutulmuslar/flow4k/flow_l_kita_kopru_ust.webp', gecitler: [[0.810, 0.55, 0.872, 0.79]], genislik: 382.5, en: 3765, boy: 1574, ayna: false },
      { url: '/unutulmuslar/flow4k/flow_07.webp',       ustKatman: '/unutulmuslar/flow4k/flow_07_kopru_ust.webp',     gecitler: [[0.402, 0.22, 0.612, 0.49]], genislik: 292.5, en: 3685, boy: 1537, ayna: false },
      { url: '/unutulmuslar/flow4k/flow_01.webp',       ustKatman: '/unutulmuslar/flow4k/flow_01_kopru_ust.webp',     gecitler: [[0.848, 0.51, 0.896, 0.74], [0.898, 0.57, 0.942, 0.78]], genislik: 346.5, en: 3777, boy: 1567, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_09.webp',       ustKatman: '/unutulmuslar/flow4k/flow_09_kopru_ust.webp',     gecitler: [[0.656, 0.39, 0.708, 0.65], [0.712, 0.42, 0.758, 0.67]], genislik: 310.5, en: 3778, boy: 1436, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_08.webp',       genislik: 328.5, en: 3709, boy: 1573, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_04.webp',       genislik: 256.5, en: 3693, boy: 2087, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_03.webp',       ustKatman: '/unutulmuslar/flow4k/flow_03_kopru_ust.webp',     gecitler: [[0.542, 0.20, 0.668, 0.50]], genislik: 247.5, en: 3696, boy: 2020, ayna: true },
      { url: '/unutulmuslar/flow4k/flow_09.webp',       ustKatman: '/unutulmuslar/flow4k/flow_09_kopru_ust.webp',     gecitler: [[0.656, 0.39, 0.708, 0.65], [0.712, 0.42, 0.758, 0.67]], genislik: 297, en: 3778, boy: 1436, ayna: false },
      { url: '/unutulmuslar/flow4k/lego_kafatasi.webp', genislik: 157.5, en: 2607, boy: 1530, ayna: false },
      { url: '/unutulmuslar/flow4k/lego_selale.webp',   genislik: 148.5, en: 2103, boy: 1513, ayna: true },
      { url: '/unutulmuslar/flow4k/lego_sirt.webp',     genislik: 211.5, en: 3729, boy: 1598, ayna: false },
      { url: '/unutulmuslar/flow4k/lego_kaya.webp',     genislik: 166.5, en: 2782, boy: 1595, ayna: false }
    ],
    liman: {
      ada: 0,
      baslangic: { x: -249, z: -555, h: -0.92 },
      duvarlar: [],
      guvenli: { x: -249, z: -555, r: 74 }
    },
    buzGecidi: {
      hedefHarita: 'map3',
      x: 135,
      z: -795,
      r: 34,
      ad: 'Adalar Geçidi → Adalar Denizi · Santorini'
    },
    gecitGiris: { x: 225, z: -855, h: -1.57 }, // yükle ya da savaştan gelen gemi burada belirir, limana kendisi yelken açar
    atlasKonum: { x: 87, y: 18 }, // [M] Büyük Dünya Haritası yüzde koordinatı (3. Durak)
    aciklama: 'Batık İmparatorluk\'un kadim yağmur ormanı takımadası. Açık denizlerde çarpışan Kara Lotus ve Kızılbaş sancak gemilerinin arasında Amiral Rodrigo\'nun emirlerini yerine getir.'
  },

  map2: {
    id: 'map2',
    durakNo: 2,
    ad: 'Donmuş Kuzey Fiyordu',
    altBaslik: '2. Durak · Buz Tacı\'nın Suları',
    limanAd: 'Buzul Kraliyet Tersanesi',
    limanKoruma: false,
    doygunluk: 1.12,
    acik: false, // 2 harita parçası birleşince açılır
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
    gecitGiris: { x: -105, z: 540, h: 1.57 },
    atlasKonum: { x: 64, y: 31 },
    aciklama: 'İmparatorluğun donmuş kuzey sınırları. Tek güvenli liman Buzul Kraliyet Tersanesi; gece yarısı (TSİ 00:00) saat kulesi çaldığında Donmuş Filo ve Buz Tacı\'nın Muhafızı uyanır.',
    girisHikaye: {
      baslik: 'Donmuş Kuzey Fiyordu',
      altBaslik: '2. Durak · Kayıp Tacın İzinde',
      paragraflar: [
        'Batık İmparatorluk batmadan önce son imparator, hazinesini ve tacının diğer yarısını kuzeye kaçırmıştı. O kayıp yarıya Buz Tacı denir.',
        'İmparatorluk filosu kuzey buzlarında donup kaldı ve o günden beri kimse geri dönemedi. Sen neyini kaybettin ki buraya geldin?',
        'Gözünü saat kulesinden ayırma kaptan: tipi bastırdığında pusulan bulanır, görüş daralır. Ve TSİ gece yarısı 00:00\'da Kuzey Işıkları göğü yardığında, Donmuş Filo ile İmparatorluğun Amiral Gemisi buzu kırıp çıkar. Onu deviren, Buz Tacı\'na uzanır.'
      ],
      ipucuListe: [
        { ikon: '⚓', baslik: 'Tek Güvenli Liman', metin: 'Buzul Kraliyet Tersanesi\'nde Kuzey\'e özgü gemi tasarımları ve yelkenler bulunur.' },
        { ikon: '🌨️', baslik: 'Tipi Fırtınası', metin: 'Fırtına sırasında görüş halkası daralır, mini harita sisle kısıtlanır.' },
        { ikon: '🌌', baslik: 'TSİ 00:00 · Donmuş Filo & Buz Tacı', metin: 'Saat kulesi gece yarısını vurduğunda Donmuş Filo ve MORS uyanır; yenen Buz Tacı\'nı kazanır.' }
      ]
    }
  },

  map3: {
    id: 'map3',
    durakNo: 1,
    ad: 'Adalar Denizi · Santorini',
    altBaslik: '1. Durak · Beyaz Kaldera',
    limanAd: 'Santorini Limanı',
    limanKoruma: true,
    doygunluk: 1.15,
    denizStil: 'zumrut_safir_40',
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    adalar: [
      [-278, -623, 112], // 0: Santorini Hilal Kaldera & Ana Liman (380m)
      [ 203, -690,  52], // 1: İkiz Dev Yel Değirmeni Adacığı (155m)
      [ 608, -458,  90], // 2: Zeytinlik Köyü, Antik Mermer Tapınak & Beyaz Fener (300m)
      [-713, -315,  52], // 3: Dev Yel Değirmeni Kayalığı & Beyaz Evler (155m)
      [ 578,   75,  93], // 4: Mavi Kubbeli Falez Manastırı & Beyaz Taş Kemer Boğazı (315m)
      [-548,   68,  91], // 5: Venedik-Santorini Deniz Hisarı & Topçu Burçları (8K · 305m)
      [ -15,  210,  50], // 6: Değirmenli Küçük Santorini Şapel Koyu (150m)
      [ 578,  608,  78], // 7: Korsan Deniz Mağarası, Kaya Kemeri & Kalyon Kızağı (8K · 255m)
      [-578,  608,  89], // 8: Batık Mermer Amfitiyatro, İyon Sütunları & Kaldera Şelalesi (8K · 295m)
      [ 105,  675,  52]  // 9: Antik Mermer Pharos Ateş Kulesi & Gözcü Adacığı (8K · 155m)
    ],
    adaGorsel: [
      { url: '/atolye_haritalar/map3/santorini_01_ana_liman.webp',      genislik: 380, en: 4096, boy: 1800, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_06_ikiz_degirmen.webp',  genislik: 155, en: 3072, boy: 1793, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_03_zeytin_koyu.webp',    genislik: 300, en: 4096, boy: 1662, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_04_dev_degirmen.webp',   genislik: 155, en: 3072, boy: 1740, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_02_mavi_bogaz.webp',     ustKatman: '/atolye_haritalar/map3/santorini_02_mavi_bogaz_kopru_ust.webp', gecitler: [[0.39, 0.25, 0.61, 0.52]], genislik: 315, en: 4096, boy: 1611, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_07_deniz_hisari.webp',   genislik: 305, en: 4096, boy: 1594, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_05_sapel_degirmen.webp', genislik: 150, en: 3072, boy: 1731, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_09_magara_tersane.webp', genislik: 255, en: 4096, boy: 1565, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_08_batik_amfitiyatro.webp', genislik: 295, en: 4096, boy: 1713, ayna: true, santorini: true },
      { url: '/atolye_haritalar/map3/santorini_10_ates_feneri.webp',    genislik: 155, en: 3072, boy: 1905, ayna: true, santorini: true }
    ],
    liman: {
      ada: 0,
      baslangic: { x: -273, z: -513, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -273, z: -520, r: 74 }
    },
    buzGecidi: {
      hedefHarita: 'map2',
      x: -210,
      z: 818,
      r: 34,
      ad: 'Buz Geçidi → Donmuş Kuzey Fiyordu'
    },
    gecitGiris: { x: -90, z: 825, h: 1.57 },
    atlasKonum: { x: 26, y: 66 },
    aciklama: 'Beyaz kireçtaşı falezleri, mavi kubbeli Santorini kasabaları, yel değirmenleri, Venedik deniz hisarı ve mermer amfitiyatronun çevrelediği zümrüt-safir Adalar Denizi.'
  },

  ruh: {
    id: 'ruh',
    durakNo: 0, // sıradaki duraklardan değil: gizli gece boyutu
    ad: 'Ruh Ağacı Koyu',
    altBaslik: 'Gizli Gece Boyutu · Karanlık Suların Nefes Alan Mabedi',
    limanAd: 'Kutsal Ağaç İskelesi',
    limanKoruma: true,
    doygunluk: 1.08,
    acik: true,
    yaricap: 600,
    kenarUzunluk: 1200,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ruhBoyutu: true,
    adalar: [
      [   0, -260,  72], // 0: Ana Kutsal Ağaç Koyu (Ana Liman · 230m)
      [ 295,    5,  58], // 1: Tekil Ruh Ağacı Falezi (187m)
      [-295,   20,  58], // 2: Karanlık Kafatası Koyu (176m)
      [-225,  325,  52], // 3: İkiz Salkım Kristal Koru (171m)
      [ 255,  325,  49]  // 4: Güneydoğu Salkım Burnu (158m)
    ],
    adaGorsel: [
      { url: '/ruh-agaci-koyu/liman1_ruh_agaci_koyu.webp', genislik: 230, en: 3037, boy: 1947, ayna: false, ruh: true, agacAda: true },
      { url: '/ruh-agaci-koyu/ada2_tekil_ruh_agaci.webp',  genislik: 187, en: 3251, boy: 1845, ayna: false, ruh: true },
      { url: '/ruh-agaci-koyu/ada3_karanlik_kafatasi.webp',genislik: 176, en: 2994, boy: 2071, ayna: false, ruh: true },
      { url: '/ruh-agaci-koyu/ada4_ikiz_salkim_koru.webp', genislik: 171, en: 2961, boy: 1786, ayna: false, ruh: true },
      { url: '/ruh-agaci-koyu/ada2_tekil_ruh_agaci.webp',  genislik: 158, en: 3251, boy: 1845, ayna: true,  ruh: true }
    ],
    liman: {
      ada: 0,
      baslangic: { x: -8, z: -140, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -8, z: -148, r: 56 }
    },
    buzGecidi: {
      hedefHarita: 'map3',
      x: 0,
      z: 540,
      r: 36,
      ad: 'Abis Yarığı → Adalar Denizi · Santorini'
    },
    gecitGiris: { x: -105, z: 555, h: 1.57 },
    atlasKonum: { x: 46, y: 82 },
    aciklama: 'Yakamozsuz koyu çivit abis suları. Denizin dibindeki uçurumdan uyanan Abis Hayaletleri ve Obsidyen Ruh Muhafızlarını avlayarak Ruh Kristali topla.'
  },

  cam: {
    id: 'cam',
    durakNo: 4,
    ad: 'Niflheim Fiyordu', // üretim tarzının adı: Çam Denizi (.claude/skills/cam-denizi)
    altBaslik: '4. Durak · Sisli Kuzey Diyarı & Zümrüt Lagün',
    limanAd: 'Niflheim Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske)
    adalar: CAM_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: ana lagün adası
    adaGorsel: CAM_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: 32, z: 152, h: -1.5708 },
      duvarlar: [],
      guvenli: { x: 23, z: 127, r: 70 }
    },
    kameraUzaklik: 1.25, // bu haritada kamera daha uzak (gemi-ada dengesi)
    atlasKonum: { x: 73.8, y: 27 },
    aciklama: 'Sisli, soğuk kuzey diyarı: çamlı sarp adalar, şelaleler ve koyu petrol denizde zümrüt lagün.'
  },

  baharat: {
    id: 'baharat',
    durakNo: 5,
    ad: 'Baharat Denizi',
    altBaslik: '5. Durak · Altın Saat & Hürmüz Boğazı',
    limanAd: 'Baharat Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske)
    adalar: BAHARAT_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: liman adası
    adaGorsel: BAHARAT_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -214, z: 488, h: 0.6 },
      duvarlar: [],
      guvenli: { x: -228, z: 486, r: 70 }
    },
    kameraUzaklik: 1.25, // Niflheim ile aynı gemi-ada dengesi
    atlasKonum: { x: 57, y: 43 },
    aciklama: 'Akşam güneşinde baharat yolu: kervan limanı, fenerin çevresindeki açık sular, Hürmüz\'ün dar boğazı ve dibi görünen batık şehir.'
  },

  karayip: {
    id: 'karayip',
    durakNo: 6,
    ad: 'Fırtına Kıyısı',
    altBaslik: '6. Durak · Dinen Fırtına & Resif Labirenti',
    limanAd: 'Korsan Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske)
    adalar: KARAYIP_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: liman adası
    adaGorsel: KARAYIP_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: 352, z: -375, h: -2.4 },
      duvarlar: [],
      guvenli: { x: 352, z: -375, r: 70 }
    },
    kameraUzaklik: 1.25, // Niflheim ve Baharat ile aynı gemi-ada dengesi
    atlasKonum: { x: 25.5, y: 66 },
    aciklama: 'Fırtına yeni dindi: harap kalenin boğazı, batık gemi mezarlığı, mercan labirenti ve mavi delik.'
  },

  cin: {
    id: 'cin',
    durakNo: 7,
    ad: 'Penglai Adaları',
    altBaslik: '7. Durak · Sabah Sisi & Kule Boğazı',
    limanAd: 'Penglai Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske + sis)
    adalar: CIN_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: liman adası
    adaGorsel: CIN_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -400, z: -322, h: -1.2 },
      duvarlar: [],
      guvenli: { x: -400, z: -322, r: 70 }
    },
    kameraUzaklik: 1.25, // Niflheim, Baharat ve Fırtına Kıyısı ile aynı gemi-ada dengesi
    atlasKonum: { x: 84, y: 21 },
    aciklama: 'Yağmur sonrası bahar sabahı: yeşim denizden yükselen kireçtaşı kuleler, aralarında gezen sis ve hilal koydaki liman.'
  }
};

export const HARITA_SIRASI = ['map3', 'map2', 'map1', 'ruh']; // görev mührü sırası ('cam', 'baharat', 'karayip' ve 'cin' görevsiz, sırada değil)

export function haritaBul(haritaId = 'map3') {
  return HARITALAR[haritaId] || HARITALAR.map3;
}

export function gecerliHaritaId(haritaId) {
  return haritaId === 'map1' ? 'map1' : haritaId === 'map2' ? 'map2' : haritaId === 'ruh' ? 'ruh' : haritaId === 'cam' ? 'cam' : haritaId === 'baharat' ? 'baharat' : haritaId === 'karayip' ? 'karayip' : haritaId === 'cin' ? 'cin' : 'map3';
}
