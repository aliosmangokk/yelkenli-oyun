// Donmuş Kuzey Fiyordu (Map 2) — Modüler İçerik, Donmuş Filo, Gece Yarısı (TSİ 00:00) Boss & Buz Tacı Sistemi
// Tüm statlar, gemi/yelken şablonları ve görevler ileride kolayca zenginleştirilebilecek şekilde tek merkezde tutulur.

export const KUZEY_BOYA_BUZUL = {
  id: 'buzul_celik',
  ad: 'Buz Grisi & Donmuş Çelik',
  bitis: 'zirhli',
  govde: '#6d7e8d',
  guverte: '#8a9aa8',
  serit: '#b8d6e6',
  susleme: '#e0f2fc',
  direk: '#465462'
};

export const KUZEY_BOYA_HAYALET = {
  id: 'donmus_hayalet',
  ad: 'Donmuş İmparatorluk',
  bitis: 'buzul',
  govde: '#102430',
  guverte: '#183645',
  serit: '#5af0e8',
  susleme: '#b8ffff',
  direk: '#0a1822'
};

// Map 2 normal açık deniz & ada devriyesi NPC'leri (Kuzey'e özgü — Map 1 ailelerinden tamamen ayrı!)
export const KUZEY_FILO_AILE = {
  id: 'kuzey_filo',
  ad: 'Kuzey Buzul Devriyesi',
  kisaAd: 'Buzul Filosu',
  harf: 'B',
  renkHex: '#7be3ff',
  yelkenRenk: 0x26485c,
  yelkenKoyu: '#5cc8e8',
  bayrakRenk: 0x62d4ff,
  dogusRenk: 0x8beeff,
  halkaRenk: 0x6fd8ff,
  boya: KUZEY_BOYA_BUZUL,
  sozler: [
    ['Buzul sularına hoş geldin yabancı...', 'Geri dön, kuzey affetmez!', 'Ayaz seni yutmadan yelken kır!'],
    ['Kuzey topları donmaz, ateş!', 'Buzul hattını geçemezsin!', 'Gövdeni fiyort dibine indireceğiz!'],
    ['İmparatorluğun kuzey sınırı geçilmez!', 'Tam borda! Buzlara gömün!', 'Buz Tacı sana yar olmaz!']
  ],
  kademeler: [
    {
      kademe: 1, sv: 5, ad: 'Buzul Gözcüsü', rol: 'gozcu', tip: 'korsan',
      maxHp: 260, zirh: 3, bazHasar: 13, olcek: 1.12, altin: 520, xp: 170, inci: 0, inciKademe: 'akinci', gulleIkmal: 20, muhimmat: 'demir',
      boya: KUZEY_BOYA_BUZUL,
      yelken: { paketId: 'kuzey_flama', float: 0.14 },
      armaDna: { govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 2, kesim: 'kemer', yanKanat: 'ara', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.18, kavis: 1.25 }
    },
    {
      kademe: 2, sv: 6, ad: 'Ayaz Akıncısı', rol: 'akinci', tip: 'buyuk',
      maxHp: 380, zirh: 5, bazHasar: 17, olcek: 1.24, altin: 980, xp: 260, inci: 0, inciKademe: 'korvet', gulleIkmal: 28, muhimmat: 'demir',
      boya: KUZEY_BOYA_BUZUL,
      yelken: { paketId: 'kuzey_flama', float: 0.08 },
      armaDna: { govdeTip: 'pirate_storm', direkTip: '3', kat: 2, kesim: 'kalkan', yanKanat: 'ust', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.24, kavis: 1.22 }
    },
    {
      kademe: 3, sv: 7, ad: 'Fiyort Muhafızı', rol: 'muhafiz', tip: 'buyuk',
      maxHp: 520, zirh: 7, bazHasar: 21, olcek: 1.36, altin: 1650, xp: 380, inci: 0, inciKademe: 'korvet', gulleIkmal: 35, muhimmat: 'demir',
      boya: KUZEY_BOYA_BUZUL,
      yelken: { paketId: 'kuzey_flama', float: 0.03 },
      armaDna: { govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'tam', pruva: 'cift', tepe: 'imparator', yelkenOlcek: 1.34, kavis: 1.30 }
    }
  ]
};

// TSİ 00:00 Gece Yarısı Olayı: Donmuş Filo Hayalet Mürettebatı + İmparatorluğun Donmuş Amiral Gemisi (Buz Tacı Boss)
export const DONMUS_FILO_REF = {
  id: 'donmus_filo',
  ad: 'Donmuş İmparatorluk Filosu',
  boya: KUZEY_BOYA_HAYALET,
  eslikci: {
    sv: 8,
    ad: 'Donmuş Hayalet Korvet',
    tip: 'buyuk',
    maxHp: 540,
    zirh: 7,
    bazHasar: 22,
    olcek: 1.30,
    altin: 1900,
    xp: 460,
    inci: 12,
    gulleIkmal: 40,
    muhimmat: 'alev'
  },
  boss: {
    id: 'donmus_amiral_boss',
    sv: 9,
    ad: 'İmparatorluğun Donmuş Amiral Gemisi',
    unvan: 'Buz Tacı\'nın Muhafızı',
    tip: 'boss',
    maxHp: 3200,
    zirh: 9,
    bazHasar: 28,
    olcek: 1.72,
    altin: 6500,
    xp: 1800,
    inci: 90,
    gulleIkmal: 120,
    muhimmat: 'alev',
    boya: KUZEY_BOYA_HAYALET,
    minKatkiHasar: 180 // Buz Tacı kalıcı başarımı için gereken minimum boss hasarı
  }
};

// Map 2'ye özgü görev şablonları (ileride kolayca genişletilebilir)
export const KUZEY_GOREV_SABLON = [
  { id: 'kuzey_devriye',  tip: 'kuzey_batir', ad: 'Kuzey Buzul Devriyesi Batır', hedef: 5, altin: 1600, xp: 420, inci: 8  },
  { id: 'kuzey_tipi',     tip: 'tipi_hayatta',ad: 'Tipi Fırtınasında Hayatta Kal', hedef: 1, altin: 1200, xp: 340, inci: 6  },
  { id: 'kuzey_hayalet',  tip: 'donmus_filo', ad: 'Donmuş Filo Gemisi Batır',    hedef: 2, altin: 2400, xp: 680, inci: 16 },
  { id: 'kuzey_buz_taci', tip: 'buz_taci',    ad: 'Buz Tacı\'nı Ele Geçir (TSİ 00:00 Boss)', hedef: 1, altin: 5000, xp: 1500, inci: 45 }
];

// Buzul Kraliyet Tersanesi görev vericisi: Map 2 görevlerini iskelede sırayla, mühürlü emir olarak verir.
// Her harita kendi görev vericisini aynı şablonla tanımlar (ad, unvan, iskele konumu, görev başına mektup).
export const KUZEY_GOREV_VERICI = {
  id: 'magnus',
  ad: 'Magnus Eisenbart',
  unvan: 'Buzul Tersanesi Liman Reisi',
  imza: 'M. Eisenbart',
  konum: { x: 3, z: -324 },
  konusmaR: 150,
  hitap: 'Demir Taç\'tan gelen kaptana,',
  mektuplar: {
    kuzey_devriye: {
      baslik: 'Fiyort Ağzındaki Kurtlar',
      metin: 'Kuzeyde kral yok, yalnız kış var. Buzul devriyeleri erzak yolumuzu kesiyor. Beşini dibe gönder; o zaman sana bu sularda kime güvenebileceğini yazarım.',
      tamam: 'Beşi de buzun altında. Limandaki tayfalar adını fısıldamaya başladı kaptan. Gel, ödülünü al.'
    },
    kuzey_tipi: {
      baslik: 'Beyaz Karanlık',
      metin: 'Tipi bastırınca pusulalar çıldırır, gözler kör olur. Kaptanlarımın yarısı o beyaz karanlıkta kayboldu. Bir tipiyi baştan sona atlat; kuzeyde ancak buna denizci derler.',
      tamam: 'Tipiden sağ çıktın. Artık sana denizci diyebilirim. Gel, ödülünü al.'
    },
    kuzey_hayalet: {
      baslik: 'Buzdaki Hayaletler',
      metin: 'Kuzey ışıkları göğü yardığında İmparatorluğun Donmuş Filosu uyanır. Onlar bir zamanlar senin başkentinin gemileriydi. İkisini buza geri göm; sonra sana tacın nerede yattığını anlatırım.',
      tamam: 'Hayaletler yine buzun altında. Söz verdiğim gibi: tacın diğer yarısı Amiral Gemisinin kamarasında. Gel, ödülünü al.'
    },
    kuzey_buz_taci: {
      baslik: 'Buz Tacı',
      metin: 'Saat kulesi gece yarısını vurduğunda Amiral Gemisi buzu kırıp çıkar. Tacın diğer yarısı onun kamarasında. Demir Taç ile Buz Tacı yeniden birleşsin kaptan; bu günü kırk yıldır bekliyorum.',
      tamam: 'Buz Tacı senin. Kırk yıllık bekleyişim bitti. Kuzey artık senin adını anıyor. Gel, son ödülünü al.'
    }
  },
  bitis: {
    baslik: 'Kuzeyin Dostu',
    metin: 'Verdiğim bütün emirleri yerine getirdin. Bu limanın kapısı sana her zaman açık kaptan. Şimdi rüzgâr güneyden Viking davullarının sesini getiriyor; yakında yeniden konuşacağız.'
  }
};

// Buzul Kraliyet Tersanesi'ne özgü Elit Gemi & Özel Yelken şablonları
// (Oyuncu Map 2 — Buzul Kraliyet Tersanesi'ndeyken Tersane [B] ekranında açılır; ileride kendi JSON tasarımlarınla birebir değiştirilebilir!)
export const KUZEY_OZEL_GEMILER = [
  {
    id: 'buzkiran_firkateyn',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Buzkıran Fırkateyn',
    sinif: 'Kuzey Tersanesi · Zırhlı Fırkateyn',
    gerekSv: 10,
    para: 'altin',
    fiyat: 9500,
    maxHp: 460,
    zirh: 7,
    olcek: 1.18,
    govdeUzunluk: 1.16,
    solKap: 8,
    sagKap: 8,
    onKap: 4,
    toplamKap: 20,
    hizEk: 7,
    donusEk: 8,
    hasarC: 1.16,
    menzilEk: 8,
    renkKod: '#8ae8ff',
    kaliteSinif: 4,
    boya: KUZEY_BOYA_BUZUL,
    armaDna: {
      govdeTip: 'okyanus_hukumdari',
      direkTip: '3',
      kat: 2,
      kesim: 'kemer',
      yanKanat: 'ara',
      pruva: 'cift',
      tepe: 'flama',
      yelkenOlcek: 1.24,
      kavis: 1.32,
      egimDeg: 4,
      govdeUzunluk: 1.16,
      boya: KUZEY_BOYA_BUZUL
    },
    aciklama: 'Yalnızca Buzul Kraliyet Tersanesi\'nde üretilir. Buzlu fiyort suları için güçlendirilmiş pruva · 460 Can · 20 Top · +%16 Hasar.'
  },
  {
    id: 'kuzey_imparatoru',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey İmparatoru',
    sinif: 'Kuzey Tersanesi · Elit Buz Kalyonu',
    gerekSv: 18,
    para: 'inci',
    fiyat: 2100,
    maxHp: 610,
    zirh: 10,
    olcek: 1.26,
    govdeUzunluk: 1.22,
    solKap: 11,
    sagKap: 11,
    onKap: 5,
    toplamKap: 27,
    hizEk: 9,
    donusEk: 9,
    hasarC: 1.25,
    menzilEk: 14,
    renkKod: '#c4f6ff',
    kaliteSinif: 5,
    boya: KUZEY_BOYA_HAYALET,
    armaDna: {
      govdeTip: 'okyanus_hukumdari',
      direkTip: '3',
      kat: 2,
      kesim: 'duz',
      yanKanat: 'tam',
      pruva: 'uclu',
      tepe: 'imparator',
      yelkenOlcek: 1.34,
      kavis: 1.38,
      egimDeg: 5,
      govdeUzunluk: 1.22,
      boya: KUZEY_BOYA_HAYALET
    },
    aciklama: 'Donmuş Kuzey Fiyordu\'nun zirve elit gemisi! Buz Tacı seferine özel ağır borda · 610 Can · 27 Top · +%25 Hasar.'
  }
];

export const KUZEY_OZEL_YELKENLER = [
  {
    id: 'buzul_arma_yelken',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey Buzul Arması',
    renk: '#d8f4ff',
    para: 'altin',
    fiyat: 3200,
    hiz: 6,
    donus: 6,
    hasarC: 1.06,
    aciklama: 'Buzul Kraliyet Tersanesi\'ne özgü ayaz dokumalı yelken (+6 Hız, +6 Dönüş, +%6 Hasar).'
  },
  {
    id: 'kuzey_isigi_yelken',
    kuzeyOzel: true,
    harita: 'map2',
    ad: 'Kuzey Işıkları İpeği',
    renk: '#78f5dc',
    para: 'inci',
    fiyat: 380,
    hiz: 10,
    donus: 9,
    hasarC: 1.10,
    aciklama: 'Aurora parıltılı nadir Kuzey yelkeni; tipi rüzgârında dahi yüksek hız korur (+10 Hız, +9 Dönüş, +%10 Hasar).'
  }
];

// TSİ (UTC+3 · Türkiye Saati) zaman yardımcıları
const TSI_OFSET_MS = 3 * 3600 * 1000;

export function tsiSaatBilgi(simdiMs = Date.now()) {
  const d = new Date(simdiMs + TSI_OFSET_MS);
  const saat = d.getUTCHours();
  const dk = d.getUTCMinutes();
  const sn = d.getUTCSeconds();
  const gunAnahtar = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const gecenSn = saat * 3600 + dk * 60 + sn;
  const kalanGeceYarisiSn = (86400 - gecenSn) % 86400;
  // Gece yarısı penceresi: TSİ 00:00 – 00:45 arası Donmuş Filo & Amiral Boss uyanık kalabilir
  const geceYarisiPenceresi = saat === 0 && dk < 45;
  return {
    saat, dk, sn, gunAnahtar,
    kalanGeceYarisiSn,
    geceYarisiPenceresi,
    etiket: `${String(saat).padStart(2, '0')}:${String(dk).padStart(2, '0')}`
  };
}

export function sureBicimle(snToplam = 0) {
  const s = Math.max(0, Math.floor(snToplam));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = s % 60;
  return `${String(sa).padStart(2, '0')}:${String(dk).padStart(2, '0')}:${String(sn).padStart(2, '0')}`;
}
