// Batık İmparatorluk — Çoklu Harita & Durak Kayıt Defteri (Tek Kaynak)
// Yeni duraklar (Map 3, Map 4...) doğrudan HARITALAR nesnesine eklenebilir.

import { CAM_ADALAR } from './camYerlesim.js';
import { BAHARAT_ADALAR } from './baharatYerlesim.js';
import { KARAYIP_ADALAR } from './karayipYerlesim.js';
import { ENDULUS_ADALAR } from './endulusYerlesim.js';
import { AVUSTRALYA_ADALAR } from './avustralyaYerlesim.js';
import { MISIR_ADALAR } from './misirYerlesim.js';
import { JAPONYA_ADALAR } from './japonyaYerlesim.js';
import { AFRIKA_ADALAR } from './afrikaYerlesim.js';
import { SIBIRYA_ADALAR } from './sibiryaYerlesim.js';
import { KANADA_ADALAR } from './kanadaYerlesim.js';
import { MUSON_ADALAR } from './musonYerlesim.js';
import { CIN_ADALAR } from './cinYerlesim.js';
import { KUZEY_ADALAR } from './kuzeyYerlesim.js';
import { AMAZON_ADALAR } from './amazonYerlesim.js';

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
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske + sis + köprü katmanı)
    kameraUzaklik: 1.25, // Niflheim, Baharat, Fırtına Kıyısı ve Penglai ile aynı gemi-ada dengesi
    // 0 Başkent Tersanesi · 1 Obsidyen Boğaz · 2 Kara Lotus · 3 Rasathane · 4 Jaguar Şelalesi · 5 Cenote · 6 Teras Şehir & Kemer · 7 Kızılbaşlar
    // 8 Taş Baş Burnu · 9 Şelale Kayası · 10 Bazalt Sırt · 11 Su Kemeri Falezi · 12 Nehir Köyü · 13+ mangrov ve kaya adacıkları
    adalar: AMAZON_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: AMAZON_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -290, z: -495, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -290, z: -500, r: 74 }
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
    doygunluk: 1,
    acik: false, // 2 harita parçası birleşince açılır
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: true,
    tipiDestek: true,
    auroraDestek: true,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske)
    // İlk 6 ada sırası sabittir (şişe bilmeceleri, filo adası ve NPC'ler ada numarasıyla bağlı):
    // 0 liman · 1 fener kalesi · 2 değirmen köyü · 3 gözcü hisarı · 4 kış pazarı · 5 buzul zirve
    adalar: KUZEY_ADALAR.map(a => [Math.round(a.mx ?? a.x), Math.round(a.mz ?? a.z), a.r]), // mx/mz: su altı uzatılan adada karanın merkezi
    adaGorsel: KUZEY_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -30, z: -500, h: -1.48 },
      duvarlar: [],
      guvenli: { x: -30, z: -500, r: 74 }
    },
    kameraUzaklik: 1.25, // yeni nesil haritalarla aynı gemi-ada dengesi
    buzGecidi: {
      hedefHarita: 'map1',
      x: 30,
      z: 800,
      r: 34,
      ad: 'Güney Geçidi → Unutulmuşların Adası'
    },
    gecitGiris: { x: -75, z: 795, h: 1.57 },
    donmusFilo: { x: 90, z: -70 }, // gece yarısı Donmuş Filo'nun çıktığı su: ortadaki kış pazarının doğusu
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
      [-278, -623, 112], // 0: Santorini Hilal Kaldera & Ana Liman (476m)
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
      { url: '/atolye_haritalar/map3/santorini_01_ana_liman_genis.webp', genislik: 476, en: 5120, boy: 1956, ayna: true, santorini: true },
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
  },

  endulus: {
    id: 'endulus',
    durakNo: 8,
    ad: 'Endülüs Kıyıları',
    altBaslik: '8. Durak · Altın Kule & Köprülü Boğaz',
    limanAd: 'Endülüs Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske)
    adalar: ENDULUS_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: liman adası
    adaGorsel: ENDULUS_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -300, z: 640, h: -1.36 },
      duvarlar: [],
      guvenli: { x: -300, z: 640, r: 70 }
    },
    kameraUzaklik: 1.25, // öteki yeni haritalarla aynı gemi-ada dengesi
    atlasKonum: { x: 8.5, y: 44 },
    aciklama: 'Akdeniz\'in altın çağı: mağara tersaneli başkent limanı, Altın Kule\'nin beklediği kanal şehri, altından gemi geçen köprü ve çevrede lavanta, portakal, badem çiçeği ve hurma adaları.'
  },

  avustralya: {
    id: 'avustralya',
    durakNo: 9,
    ad: 'Avustralya · Kızıl Mercan',
    altBaslik: '15. Durak · Kızıl Yarık & Büyük Mercan Bahçesi',
    limanAd: 'Kızıl Yarık Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true, // adalar render/camDenizi.js ile çizilir (pişirilmiş doku + maske + doğal taş kemer)
    adalar: AVUSTRALYA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]), // 0: liman adası
    adaGorsel: AVUSTRALYA_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -245, z: -450, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -245, z: -460, r: 66 }
    },
    kameraUzaklik: 1.25, // öteki yeni haritalarla aynı gemi-ada dengesi
    atlasKonum: { x: 86, y: 78 },
    aciklama: 'Dünyanın öbür ucunda keskin güney güneşi: alev-kızıl yarık limanı, altından gemi geçen doğal kızıl kemer, Büyük Mercan Bahçesi, beyaz silika kum girdabı, pembe tuz gölü ve erken keşif döneminin kereste iskeleleri.'
  },

  misir: {
    id: 'misir',
    durakNo: 10,
    ad: 'Mısır · Altın Delta',
    altBaslik: '13. Harita · Sütunlu Kanal & Batık Piramit',
    limanAd: 'Sütunlu Kanal Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: MISIR_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: MISIR_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -450, z: -450, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -450, z: -458, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 50, y: 78 },
    aciklama: 'Zaman durmuş: taş çok büyük, insan küçük, su hiç ses çıkarmıyor. Denizin ortasında yarısı suya batmış bir piramit var; basamakları aşağıda, karanlıkta kayboluyor.'
  },

  japonya: {
    id: 'japonya',
    durakNo: 11,
    ad: 'Japonya · Kiraz Denizi',
    altBaslik: '6. Harita · Su Hisarı & Beş Kemer Boğazı',
    limanAd: 'Su Hisarı Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: JAPONYA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: JAPONYA_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -90, z: -466, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -90, z: -474, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 86, y: 22 },
    aciklama: 'Fırtınadan çıkıp bir bahçeye girdin: ses kesildi, yalnız suya düşen yapraklar var. Pembe bir bulut gibi görünen vadi uzaktan parlar; yaklaşınca yüzlerce kiraz ağacı olduğu anlaşılır.'
  },

  afrika: {
    id: 'afrika',
    durakNo: 12,
    ad: 'Batı Afrika · Baobab Kıyısı',
    altBaslik: '12. Harita · Nehir Ağzı Limanı & Altın Pazarı',
    limanAd: 'Nehir Ağzı Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: AFRIKA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: AFRIKA_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: 480, z: -410, h: -1.42 },
      duvarlar: [],
      guvenli: { x: 480, z: -418, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 32, y: 78 },
    aciklama: 'Toprak kızıl, ağaçlar ihtiyar, uzaktan davul geliyor; burası senden çok önce de zengindi. Yukarıdan bakınca bir ada dev bir ağaca benziyor; dalları gelgitin suyla çizdiği kanallar.'
  },

  sibirya: {
    id: 'sibirya',
    durakNo: 13,
    ad: 'Sibirya · Buz Kapısı Denizi',
    altBaslik: '7. Harita · Mamut Kıyısı & Uyuyan Yanardağ',
    limanAd: 'Buz Kapısı Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: SIBIRYA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: SIBIRYA_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: 430, z: 562, h: -1.42 },
      duvarlar: [],
      guvenli: { x: 430, z: 554, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 68, y: 22 },
    aciklama: 'Saatlerdir kimse yok. Sonra karanlık suyun ucunda tek bir pencere ışığı görüyorsun. Eriyen kıyıdan dev dişler çıkıyor; daha içeride ormanın ortasında kusursuz yuvarlak, kapkara bir çukur var.'
  },

  kanada: {
    id: 'kanada',
    durakNo: 14,
    ad: 'Kanada · Akçaağaç Kıyısı',
    altBaslik: '10. Harita · Çağlayan Limanı & Kızıl Orman',
    limanAd: 'Çağlayan Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: KANADA_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: KANADA_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: 450, z: -440, h: -1.42 },
      duvarlar: [],
      guvenli: { x: 450, z: -448, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 14, y: 22 },
    aciklama: 'Soğuk temiz hava, yaprak hışırtısı ve uzakta bir sobanın dumanı: uzun yoldan eve dönmek gibi. Orman kıpkızıl yanıyor; ama tepelerin en üstüne gece ilk kar düşmüş.'
  },

  muson: {
    id: 'muson',
    durakNo: 15,
    ad: 'Muson Adaları',
    altBaslik: '14. Harita · Yüzen Pazar & Yaşayan Köprü',
    limanAd: 'Yüzen Pazar Limanı',
    limanKoruma: true,
    doygunluk: 1,
    acik: true,
    yaricap: 900,
    kenarUzunluk: 1800,
    karYagisi: false,
    tipiDestek: false,
    auroraDestek: false,
    ozelAda: true,
    adalar: MUSON_ADALAR.map(a => [Math.round(a.x), Math.round(a.z), a.r]),
    adaGorsel: MUSON_ADALAR,
    liman: {
      ada: 0,
      baslangic: { x: -560, z: -180, h: -1.42 },
      duvarlar: [],
      guvenli: { x: -560, z: -188, r: 70 }
    },
    kameraUzaklik: 1.25,
    atlasKonum: { x: 68, y: 78 },
    aciklama: 'Hava ıslak ve çiçek kokuyor; yağmur az önce dindi, her kayadan ince bir su iniyor. İki kayanın arasında bir köprü var; ama kimse yapmamış, ağaç kökleri kendi örmüş.'
  }
};

export const HARITA_SIRASI = ['map3', 'map2', 'map1', 'ruh']; // görev mührü sırası ('cam', 'baharat', 'karayip', 'cin', 'endulus', 'avustralya', 'misir', 'japonya', 'afrika', 'sibirya', 'kanada' ve 'muson' görevsiz, sırada değil)

export function haritaBul(haritaId = 'map3') {
  return HARITALAR[haritaId] || HARITALAR.map3;
}

export function gecerliHaritaId(haritaId) {
  return haritaId === 'map1' ? 'map1' : haritaId === 'map2' ? 'map2' : haritaId === 'ruh' ? 'ruh' : haritaId === 'cam' ? 'cam' : haritaId === 'baharat' ? 'baharat' : haritaId === 'karayip' ? 'karayip' : haritaId === 'endulus' ? 'endulus' : haritaId === 'avustralya' ? 'avustralya' : haritaId === 'misir' ? 'misir' : haritaId === 'japonya' ? 'japonya' : haritaId === 'afrika' ? 'afrika' : haritaId === 'sibirya' ? 'sibirya' : haritaId === 'kanada' ? 'kanada' : haritaId === 'muson' ? 'muson' : haritaId === 'cin' ? 'cin' : 'map3';
}
