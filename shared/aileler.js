// Batık İmparatorluk (Seçenek 4) — Yaşayan Korsan Aileleri & Ada Kale Savunma Kayıt Defteri.
// Modüler yapı: İleride NPC Ailesi Simülatörü'nden çıkacak özel temalar doğrudan KORSAN_AILELERI dizisine takılabilir.
import { ADALAR, aktifHaritaAl } from './sim.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { haritaBul } from './haritalar.js';

export const EVREN_ADI = 'Batık İmparatorluk';
export const BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi';
// Açık deniz dengesi: aile başı 5 kalıcı gemi (toplam 15 aktif NPC, kuşatmada tavan 18; aile başı sert tavan 6)
export const MAX_AILE_NPC = 6;
export const MAX_TOPLAM_NPC = 18;

const KARA_LOTUS_BOYA = {
  id: 'obsidyen_kor',
  ad: 'Obsidyen & Kor',
  bitis: 'zirhli',
  govde: '#141214',
  guverte: '#241a18',
  serit: '#d65a28',
  susleme: '#ff8a48',
  direk: '#0e0c0d'
};

export const KORSAN_AILELERI = [
  {
    id: 'lotus',
    ad: 'Kara Lotus Hanedanı',
    kisaAd: 'Kara Lotus',
    harf: 'L',
    adaIdx: 2,
    merkezX: ADALAR[2][0],
    merkezZ: ADALAR[2][1],
    // Liman ağzı (dünya koordinatı · ada görselindeki koy ağzından kamera izdüşümüyle hesaplandı): Kara Falez koyu güneye açılır
    limanX: -382, limanZ: 46,
    devriyeMinR: 138,
    devriyeMaxR: 215,
    takipMaxR: 245,
    alarmMenzil: [230, 185, 145],
    sozler: [
      ['Hrrrrr... Sularımızdan çık!', 'Hrrrrr... Kara Lotus sınırı bu!', 'Geri dön yabancı, son uyarın!'],
      ['Hrrrrr... Topçular hazır!', 'Lotus filosunu kızdırdın!', 'Ateş hattındasın, batırın!'],
      ['Hrrrrr... Parçalayın şunu!', 'Hükümdar emri: sağ çıkmasın!', 'Tam borda! Kül edin!']
    ],
    renkHex: '#ff7a38',
    yelkenRenk: 0x241d1c,
    yelkenKoyu: '#d65a28',
    bayrakRenk: 0xff6e30,
    dogusRenk: 0xff7a38,
    halkaRenk: 0xff6e30,
    govdeTip: 'okyanus_hukumdari',
    boya: KARA_LOTUS_BOYA,
    kademeler: [
      {
        kademe: 1, sv: 2, ad: 'Kül Lotusu Gözcüsü', rol: 'gozcu', tip: 'korsan',
        maxHp: 130, zirh: 0, bazHasar: 7, olcek: 1.40, altin: 220, xp: 65, inci: 0, inciKademe: 'yok', gulleIkmal: 12, muhimmat: 'demir',
        boya: KARA_LOTUS_BOYA,
        yelken: { paketId: 'kara_lotus', float: 0.24 },
        armaDna: {
          govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 2, kesim: 'kemer',
          yanKanat: 'ara', pruva: 'uclu', tepe: 'imparator',
          yelkenOlcek: 1.27, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
        }
      },
      {
        kademe: 2, sv: 3, ad: 'Kor Lotus Akıncısı', rol: 'akinci', tip: 'korsan',
        maxHp: 220, zirh: 2, bazHasar: 10, olcek: 1.10, altin: 450, xp: 120, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
        boya: KARA_LOTUS_BOYA,
        yelken: { paketId: 'kara_lotus', float: 0.14 },
        armaDna: {
          govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 1, kesim: 'yelpaze',
          yanKanat: 'yok', pruva: 'burun', tepe: 'flama',
          yelkenOlcek: 1.43, kavis: 1.33, egimDeg: -1, govdeUzunluk: 1.28
        }
      },
      {
        kademe: 3, sv: 4, ad: 'Gölge Lotus Korveti', rol: 'muhafiz', tip: 'korsan',
        maxHp: 300, zirh: 4, bazHasar: 13, olcek: 1.44, altin: 900, xp: 180, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
        boya: KARA_LOTUS_BOYA,
        yelken: { paketId: 'kara_lotus', float: 0.04 },
        armaDna: {
          govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'latin',
          yanKanat: 'ara', pruva: 'burun', tepe: 'flama',
          yelkenOlcek: 1.22, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
        }
      },
      {
        kademe: 4, sv: 6, ad: 'Kara Lotus Hükümdarı', rol: 'amiral', tip: 'buyuk',
        maxHp: 460, zirh: 6, bazHasar: 17, olcek: 1.52, altin: 2150, xp: 300, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
        boya: KARA_LOTUS_BOYA,
        yelken: { paketId: 'kara_lotus', float: 0.03 },
        armaDna: {
          govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 1, kesim: 'duz',
          yanKanat: 'ara', pruva: 'cift', tepe: 'sade',
          yelkenOlcek: 1.63, kavis: 1.25, egimDeg: 6, govdeUzunluk: 1.28
        }
      }
    ]
  },
  {
    id: 'uzak_dogu',
    ad: 'Uzak Doğu Tarikatı',
    kisaAd: 'Uzak Doğu',
    harf: 'U',
    adaIdx: 1,
    merkezX: ADALAR[1][0],
    merkezZ: ADALAR[1][1],
    // İkiz Zirve koyu güneydoğuya açılır
    limanX: 408, limanZ: -193,
    devriyeMinR: 112,
    devriyeMaxR: 195,
    takipMaxR: 225,
    alarmMenzil: [210, 168, 128],
    sozler: [
      ['Hrrrrr... Tarikat sularından çekil!', 'Hrrrrr... Fazla yaklaştın!', 'Doğu denizinde yerin yok!'],
      ['Hrrrrr... Ateş cunkları ileri!', 'Kızıl Ejder uyanıyor!', 'Topçular nişan al, ateş!'],
      ['Hrrrrr... Batırın şu yabancıyı!', 'Tarikatın gazabı üstüne çöksün!', 'İleri! Tek tahta bırakmayın!']
    ],
    renkHex: '#f5b841',
    yelkenRenk: 0xf7dca6,
    yelkenKoyu: '#9e2418',
    bayrakRenk: 0xff9822,
    dogusRenk: 0xffb838,
    halkaRenk: 0xf5b841,
    govdeTip: 'dogu_cunk',
    kademeler: [
      {
        kademe: 1, sv: 3, ad: 'Uzak Doğu Devriyesi', rol: 'gozcu', tip: 'korsan',
        maxHp: 220, zirh: 2, bazHasar: 11, olcek: 0.98, altin: 450, xp: 120, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.22 },
        armaDna: { govdeTip: 'dogu_cunk', direkTip: '2', kat: 1, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.05, kavis: 0.95 }
      },
      {
        kademe: 2, sv: 4, ad: 'Tarikat Ateş Cunku', rol: 'akinci', tip: 'buyuk',
        maxHp: 310, zirh: 4, bazHasar: 15, olcek: 1.16, altin: 920, xp: 195, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.04 },
        armaDna: { govdeTip: 'dogu_cunk', direkTip: '3', kat: 2, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.18, kavis: 0.95 }
      },
      {
        kademe: 3, sv: 6, ad: 'Kızıl Ejder Amirali', rol: 'amiral', tip: 'buyuk',
        maxHp: 490, zirh: 7, bazHasar: 20, olcek: 1.32, altin: 2250, xp: 330, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.03 },
        armaDna: { govdeTip: 'dogu_cunk', direkTip: '4', kat: 2, kesim: 'yelpaze', yanKanat: 'tam', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.28, kavis: 0.98 }
      }
    ]
  },
  {
    id: 'kizilbas',
    ad: 'Kara Kanlı Kızılbaşlar',
    kisaAd: 'Kızılbaşlar',
    harf: 'K',
    adaIdx: 5,
    merkezX: ADALAR[5][0],
    merkezZ: ADALAR[5][1],
    // Güney Fener Kalesi iskeleleri batıdaki lagüne açılır
    limanX: 286, limanZ: 317,
    devriyeMinR: 128,
    devriyeMaxR: 205,
    takipMaxR: 235,
    alarmMenzil: [220, 178, 138],
    sozler: [
      ['Hrrrrr... Kanlı sulara girdin!', 'Hrrrrr... Defol buradan korsan!', 'Kızılbaş kalesine yaklaşılmaz!'],
      ['Hrrrrr... Zırhlılar öne çık!', 'Gövdeni delik deşik edeceğiz!', 'Kaçamazsın, topçular hazır!'],
      ['Hrrrrr... Sancakbeyi emri: batırın!', 'Denizin dibini boylayacaksın!', 'Parçalayın şunu, tam salvo!']
    ],
    renkHex: '#ff3b3b',
    yelkenRenk: 0xd9443b,
    yelkenKoyu: '#3d0909',
    bayrakRenk: 0xc81414,
    dogusRenk: 0xff2a2a,
    halkaRenk: 0xff2e2e,
    govdeTip: 'pirate_storm',
    kademeler: [
      {
        kademe: 1, sv: 4, ad: 'Kızılbaş Akıncısı', rol: 'gozcu', tip: 'korsan',
        maxHp: 300, zirh: 4, bazHasar: 14, olcek: 1.04, altin: 490, xp: 180, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.18 },
        armaDna: { govdeTip: 'kizil_barbaros', direkTip: '3', kat: 1, kesim: 'kalkan', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.08, kavis: 1.15 }
      },
      {
        kademe: 2, sv: 5, ad: 'Kara Kan Zırhlısı', rol: 'akinci', tip: 'buyuk',
        maxHp: 460, zirh: 7, bazHasar: 18, olcek: 1.20, altin: 980, xp: 300, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.04 },
        armaDna: { govdeTip: 'pirate_storm', direkTip: '3egik', kat: 2, kesim: 'kalkan', yanKanat: 'ust', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.20, kavis: 1.18 }
      },
      {
        kademe: 3, sv: 7, ad: 'Kara Kanlı Sancakbeyi', rol: 'amiral', tip: 'buyuk',
        maxHp: 680, zirh: 9, bazHasar: 24, olcek: 1.38, altin: 2500, xp: 480, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
        yelken: { paketId: null, float: 0.03 },
        armaDna: { govdeTip: 'pirate_storm', direkTip: '4', kat: 2, kesim: 'kalkan', yanKanat: 'tam', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.30, kavis: 1.22 }
      }
    ]
  }
];

export const AILE_BY_ID = Object.fromEntries([...KORSAN_AILELERI, KUZEY_FILO_AILE].map(a => [a.id, a]));

export function aileBul(aileId) {
  return (aileId && AILE_BY_ID[aileId]) || null;
}

export function aileKademeBul(aileId, kademe = 1) {
  const aile = aileBul(aileId);
  if (!aile) return null;
  const idx = Math.max(0, Math.min(aile.kademeler.length - 1, (kademe || 1) - 1));
  return aile.kademeler[idx];
}

export function aileDusmanlikBilgi(kesilen = 0) {
  const n = Math.max(0, Math.floor(Number(kesilen) || 0));
  if (n >= 18) return { seviye: 3, yildiz: '★★★', ad: 'Ölüm Fermanı', bonusCarpan: 1.30 };
  if (n >= 8)  return { seviye: 2, yildiz: '★★',  ad: 'Kanlı Düşman', bonusCarpan: 1.20 };
  if (n >= 3)  return { seviye: 1, yildiz: '★',   ad: 'Göz Hapsi',    bonusCarpan: 1.10 };
  return { seviye: 0, yildiz: '', ad: 'Tarafsız Sular', bonusCarpan: 1.00 };
}

export function korsanNamiUnvan(nam = 0) {
  const n = Math.max(0, Math.floor(Number(nam) || 0));
  if (n >= 140) return 'Denizlerin Kara Efsanesi';
  if (n >= 70)  return 'Aileler Korkusu';
  if (n >= 30)  return 'Kale Avcısı';
  if (n >= 10)  return 'Kıyı Belası';
  return 'Tanınmayan Kaptan';
}

export function bolgeBilgisiBul(x, z, limandaFn, haritaId = null) {
  const hid = haritaId || aktifHaritaAl();
  const hCfg = haritaBul(hid);
  if (typeof limandaFn === 'function' && limandaFn(x, z)) {
    return { tip: 'liman', ad: hCfg.limanAd || BASLANGIC_LIMAN_ADI, altAd: 'Güvenli Liman', renkHex: hid === 'map2' ? '#8ef0ff' : '#72ffb8', aile: null, mesafe: 0 };
  }
  if (hid === 'map2') {
    const dMerkez = Math.hypot(x, z);
    if (dMerkez < 165) {
      return { tip: 'acik', ad: 'Buzul Çemberi · Fiyort Merkezi', altAd: 'TSİ 00:00 Donmuş Filo Alanı', renkHex: '#84e8ff', aile: null, mesafe: dMerkez };
    }
    return { tip: 'acik', ad: 'Donmuş Kuzey Fiyordu', altAd: 'Kuzey Suları · PvP Serbest', renkHex: '#9cebff', aile: null, mesafe: dMerkez };
  }
  let enYakin = null;
  let enD = 1e9;
  for (const aile of KORSAN_AILELERI) {
    const d = Math.hypot(x - aile.merkezX, z - aile.merkezZ);
    if (d <= aile.takipMaxR && d < enD) {
      enD = d;
      enYakin = aile;
    }
  }
  if (enYakin) {
    return {
      tip: 'aile',
      ad: enYakin.ad,
      altAd: `${Math.round(enD)}m Kale`,
      renkHex: enYakin.renkHex,
      aile: enYakin,
      mesafe: enD
    };
  }
  return { tip: 'acik', ad: 'Açık Deniz', altAd: 'PvP Serbest', renkHex: '#ffd56b', aile: null, mesafe: 999 };
}
