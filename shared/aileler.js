// Batık İmparatorluk (Seçenek 4) — Yaşayan Korsan Aileleri & Ada Kale Savunma Kayıt Defteri.
// Modüler yapı: İleride NPC Ailesi Simülatörü'nden çıkacak özel temalar doğrudan KORSAN_AILELERI dizisine takılabilir.

export const EVREN_ADI = 'Batık İmparatorluk';
export const BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi';
export const MAX_TOPLAM_NPC = 20;

export const KORSAN_AILELERI = [
  {
    id: 'lotus',
    ad: 'Lotusun Koruyucuları',
    kisaAd: 'Lotus',
    harf: 'L',
    adaIdx: 2,
    merkezX: -290,
    merkezZ: -105,
    devriyeMinR: 68,
    devriyeMaxR: 136,
    takipMaxR: 155,
    alarmMenzil: [148, 108, 76],
    renkHex: '#2de09b',
    yelkenRenk: 0xcff7e3,
    yelkenKoyu: '#167a52',
    bayrakRenk: 0x1fd18a,
    dogusRenk: 0x3ef5a8,
    halkaRenk: 0x2de09b,
    govdeTip: 'osmanli_cektiri',
    kademeler: [
      {
        kademe: 1, sv: 2, ad: 'SV.2 LOTUS GÖZCÜSÜ', tip: 'korsan',
        maxHp: 135, bazHasar: 9, olcek: 0.94, altin: 85, xp: 52, inci: 0, inciKademe: false, muhimmat: 'demir',
        armaDna: { govdeTip: 'zumrut_kesif', direkTip: '2', kat: 1, kesim: 'latin', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.02, kavis: 1.12 }
      },
      {
        kademe: 2, sv: 3, ad: 'SV.3 LOTUS MUHAFIZI', tip: 'korsan',
        maxHp: 235, bazHasar: 13, olcek: 1.12, altin: 160, xp: 92, inci: 0, inciKademe: true, muhimmat: 'zincir',
        armaDna: { govdeTip: 'osmanli_cektiri', direkTip: '3', kat: 1, kesim: 'kemer', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.12, kavis: 1.16 }
      },
      {
        kademe: 3, sv: 5, ad: 'SV.5 LOTUS BAŞRAHİBİ', tip: 'buyuk',
        maxHp: 420, bazHasar: 18, olcek: 1.28, altin: 295, xp: 175, inci: 1, inciKademe: true, muhimmat: 'zincir',
        armaDna: { govdeTip: 'osmanli_cektiri', direkTip: '3egik', kat: 2, kesim: 'kemer', yanKanat: 'ust', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.22, kavis: 1.20 }
      }
    ]
  },
  {
    id: 'uzak_dogu',
    ad: 'Uzak Doğu Tarikatı',
    kisaAd: 'Uzak Doğu',
    harf: 'U',
    adaIdx: 1,
    merkezX: 285,
    merkezZ: -110,
    devriyeMinR: 66,
    devriyeMaxR: 136,
    takipMaxR: 155,
    alarmMenzil: [148, 108, 76],
    renkHex: '#ff8533',
    yelkenRenk: 0xf7dca6,
    yelkenKoyu: '#9e2418',
    bayrakRenk: 0xff5722,
    dogusRenk: 0xff8c38,
    halkaRenk: 0xff7b2e,
    govdeTip: 'dogu_cunk',
    kademeler: [
      {
        kademe: 1, sv: 3, ad: 'SV.3 TARİKAT DEVRİYESİ', tip: 'korsan',
        maxHp: 185, bazHasar: 12, olcek: 0.98, altin: 135, xp: 78, inci: 0, inciKademe: true, muhimmat: 'demir',
        armaDna: { govdeTip: 'dogu_cunk', direkTip: '2', kat: 1, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.05, kavis: 0.95 }
      },
      {
        kademe: 2, sv: 4, ad: 'SV.4 TARİKAT ATEŞ CUNKU', tip: 'buyuk',
        maxHp: 315, bazHasar: 16, olcek: 1.16, altin: 245, xp: 140, inci: 0, inciKademe: true, muhimmat: 'alev',
        armaDna: { govdeTip: 'dogu_cunk', direkTip: '3', kat: 2, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.18, kavis: 0.95 }
      },
      {
        kademe: 3, sv: 6, ad: 'SV.6 KIZIL EJDER AMİRALİ', tip: 'buyuk',
        maxHp: 510, bazHasar: 21, olcek: 1.32, altin: 415, xp: 235, inci: 1, inciKademe: true, muhimmat: 'alev',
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
    merkezX: 315,
    merkezZ: 265,
    devriyeMinR: 54,
    devriyeMaxR: 130,
    takipMaxR: 148,
    alarmMenzil: [144, 104, 72],
    renkHex: '#ff3b3b',
    yelkenRenk: 0xd9443b,
    yelkenKoyu: '#3d0909',
    bayrakRenk: 0xc81414,
    dogusRenk: 0xff2a2a,
    halkaRenk: 0xff2e2e,
    govdeTip: 'pirate_storm',
    kademeler: [
      {
        kademe: 1, sv: 4, ad: 'SV.4 KIZILBAŞ AKINCISI', tip: 'korsan',
        maxHp: 240, bazHasar: 14, olcek: 1.04, altin: 175, xp: 105, inci: 0, inciKademe: true, muhimmat: 'demir',
        armaDna: { govdeTip: 'kizil_barbaros', direkTip: '3', kat: 1, kesim: 'kalkan', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.08, kavis: 1.15 }
      },
      {
        kademe: 2, sv: 5, ad: 'SV.5 KARA KAN ZIRHLISI', tip: 'buyuk',
        maxHp: 395, bazHasar: 19, olcek: 1.20, altin: 315, xp: 185, inci: 0, inciKademe: true, muhimmat: 'alev',
        armaDna: { govdeTip: 'pirate_storm', direkTip: '3egik', kat: 2, kesim: 'kalkan', yanKanat: 'ust', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.20, kavis: 1.18 }
      },
      {
        kademe: 3, sv: 7, ad: 'SV.7 KARA KANLI SANCAKBEYİ', tip: 'buyuk',
        maxHp: 640, bazHasar: 25, olcek: 1.38, altin: 540, xp: 310, inci: 2, inciKademe: true, muhimmat: 'alev',
        armaDna: { govdeTip: 'pirate_storm', direkTip: '4', kat: 2, kesim: 'kalkan', yanKanat: 'tam', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.30, kavis: 1.22 }
      }
    ]
  }
];

export const AILE_BY_ID = Object.fromEntries(KORSAN_AILELERI.map(a => [a.id, a]));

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

export function bolgeBilgisiBul(x, z, limandaFn) {
  if (typeof limandaFn === 'function' && limandaFn(x, z)) {
    return { tip: 'liman', ad: BASLANGIC_LIMAN_ADI, altAd: 'Güvenli Liman', renkHex: '#72ffb8', aile: null, mesafe: 0 };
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
