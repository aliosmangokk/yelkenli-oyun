// Kaptan Özellikleri & Başlangıç Yeminleri — 3 Özellik Yuvalı Kalıcı Sistem (İstemci + Sunucu ortak kaynak)
// · Her korsanın Kaptan Profili'nde toplam 3 özellik yuvası bulunur: [Slot 1, Slot 2, Slot 3].
// · Slot 1: Oyun başında seçilen 6 kalıcı Kaptan Yemininden biri (değiştirilemez).
// · Slot 2 & Slot 3: İleride eklenecek özellikler için hazır yuvalar.

export const OZELLIK_SLOT_SAYISI = 3;

export const BASLANGIC_YEMINLERI = [
  {
    id: 'barutcu',
    slot: 0,
    ad: 'Barutçu',
    rol: 'Ağır Topçu',
    renk: '#ff9648',
    logo: '/yemin-ikon/barutcu.webp',
    soz: 'Menziline giren kurtulamaz, ama ağır gemi kaçamaz.',
    stat: {
      hasarYuzde: 5,
      menzilEk: 5,
      hizYuzde: -5,
      donusYuzde: -4
    },
    satirlar: [
      { tip: 'arti', ad: 'Top Hasarı', deger: '+%5' },
      { tip: 'arti', ad: 'Top Menzili', deger: '+5m' },
      { tip: 'eksi', ad: 'Seyir Hızı', deger: '-%5' },
      { tip: 'eksi', ad: 'Dümen Dönüşü', deger: '-%4' }
    ]
  },
  {
    id: 'ruzgar_hirsizi',
    slot: 0,
    ad: 'Rüzgâr Hırsızı',
    rol: 'Hızlı Akıncı',
    renk: '#5ceeff',
    logo: '/yemin-ikon/ruzgar_hirsizi.webp',
    soz: 'Kimse yetişemez, kaçanı yakalar ama gövdesi incedir.',
    stat: {
      hizYuzde: 8,
      donusYuzde: 12,
      tamirYuzde: 8,
      hpYuzde: -6
    },
    satirlar: [
      { tip: 'arti', ad: 'Seyir Hızı', deger: '+%8' },
      { tip: 'arti', ad: 'Dümen Dönüşü', deger: '+%12' },
      { tip: 'arti', ad: 'Kalafat Tamir Hızı', deger: '+%8' },
      { tip: 'eksi', ad: 'Gövde Canı', deger: '-%6' }
    ]
  },
  {
    id: 'demir_kalkan',
    slot: 0,
    ad: 'Demir Kalkan',
    rol: 'Zırhlı Kale',
    renk: '#6effb4',
    logo: '/yemin-ikon/demir_kalkan.webp',
    soz: 'Tank gibi dayanır, Boss savaşında yıkılmaz ama atışı ağırdır.',
    stat: {
      hpYuzde: 9,
      hasarEngel: 3,
      tamirYuzde: 10,
      dolumYuzde: -6,
      hizYuzde: -3
    },
    satirlar: [
      { tip: 'arti', ad: 'Gövde Canı', deger: '+%9' },
      { tip: 'arti', ad: 'Hasar Engelleme', deger: '+%3' },
      { tip: 'arti', ad: 'Kalafat Tamir Hızı', deger: '+%10' },
      { tip: 'eksi', ad: 'Top Dolum Süresi', deger: '+%6 (Daha Yavaş)' },
      { tip: 'eksi', ad: 'Seyir Hızı', deger: '-%3' }
    ]
  },
  {
    id: 'kizil_nisanci',
    slot: 0,
    ad: 'Kızıl Nişancı',
    rol: 'Kritik Suikastçı',
    renk: '#ff5e5e',
    logo: '/yemin-ikon/kizil_nisanci.webp',
    soz: 'Kritikte sert vurur ama ince gövdesi ağır darbeye dayanmaz.',
    stat: {
      kritikSans: 7,
      kritikHasarYuzde: 12,
      hpYuzde: -8,
      tamirYuzde: -10
    },
    satirlar: [
      { tip: 'arti', ad: 'Kritik İsabet Şansı', deger: '+%7' },
      { tip: 'arti', ad: 'Kritik Hasar', deger: '+%12' },
      { tip: 'eksi', ad: 'Gövde Canı', deger: '-%8' },
      { tip: 'eksi', ad: 'Kalafat Tamir Hızı', deger: '-%10' }
    ]
  },
  {
    id: 'kara_kacakci',
    slot: 0,
    ad: 'Kara Kaçakçı',
    rol: 'Ganimet & Ekonomi',
    renk: '#ffd866',
    logo: '/yemin-ikon/kara_kacakci.webp',
    soz: 'Herkesten hızlı zenginleşir, savaşta biraz hafif kalır.',
    stat: {
      altinYuzde: 14,
      inciXpYuzde: 10,
      gulleTasarruf: 10,
      hasarYuzde: -3,
      hpYuzde: -3
    },
    satirlar: [
      { tip: 'arti', ad: 'Altın Ganimeti', deger: '+%14' },
      { tip: 'arti', ad: 'İnci & XP Kazancı', deger: '+%10' },
      { tip: 'arti', ad: 'Gülle Tasarrufu Şansı', deger: '%10' },
      { tip: 'eksi', ad: 'Top Hasarı', deger: '-%3' },
      { tip: 'eksi', ad: 'Gövde Canı', deger: '-%3' }
    ]
  },
  {
    id: 'deniz_kurdu',
    slot: 0,
    ad: 'Deniz Kurdu',
    rol: 'Dengeli Kaptan',
    renk: '#e8cf8e',
    logo: '/yemin-ikon/deniz_kurdu.webp',
    soz: 'Zayıf noktası yoktur; her denizde çevik, dayanıklı ve güvenilirdir.',
    stat: {
      hasarYuzde: 3,
      hpYuzde: 4,
      hizYuzde: 4,
      donusYuzde: 6,
      tamirYuzde: 8
    },
    satirlar: [
      { tip: 'arti', ad: 'Top Hasarı & Gövde Canı', deger: '+%3 / +%4' },
      { tip: 'arti', ad: 'Seyir Hızı & Dönüş', deger: '+%4 / +%6' },
      { tip: 'arti', ad: 'Kalafat Tamir Hızı', deger: '+%8' },
      { tip: 'notr', ad: 'Olumsuz Bedel', deger: 'Yok (Dengeli)' }
    ]
  }
];

export const TUM_OZELLIKLER = [...BASLANGIC_YEMINLERI];
export const OZELLIK_BY_ID = Object.fromEntries(TUM_OZELLIKLER.map(o => [o.id, o]));

export function ozellikBul(id) {
  return (typeof id === 'string' && OZELLIK_BY_ID[id]) || null;
}

export function ozellikSlotlariDogrula(slotlar) {
  const sonuc = Array(OZELLIK_SLOT_SAYISI).fill(null);
  if (!Array.isArray(slotlar)) return sonuc;
  for (let i = 0; i < OZELLIK_SLOT_SAYISI; i++) {
    const id = slotlar[i];
    const oz = ozellikBul(id);
    if (oz && oz.slot === i) {
      sonuc[i] = oz.id;
    }
  }
  return sonuc;
}

// Kaptan Yemini sistemi şimdilik devre dışı (ileride yenilenerek açılabilir).
export const KAPTAN_YEMINI_AKTIF = false;

export function ozellikStatHesapla(slotlar) {
  const s = {
    hasarYuzde: 0,
    menzilEk: 0,
    dolumYuzde: 0,
    kritikSans: 0,
    kritikHasarYuzde: 0,
    hpYuzde: 0,
    hasarEngel: 0,
    tamirYuzde: 0,
    hizYuzde: 0,
    donusYuzde: 0,
    altinYuzde: 0,
    inciXpYuzde: 0,
    gulleTasarruf: 0
  };
  if (!KAPTAN_YEMINI_AKTIF) return s;
  const dogru = ozellikSlotlariDogrula(slotlar);
  for (const id of dogru) {
    if (!id) continue;
    const st = OZELLIK_BY_ID[id]?.stat;
    if (!st) continue;
    for (const k of Object.keys(s)) {
      if (typeof st[k] === 'number') s[k] += st[k];
    }
  }
  return s;
}

export function ozellikKazancUygula(miktar, yuzde, rnd = Math.random) {
  const baz = Number(miktar) || 0;
  if (baz <= 0 || !yuzde) return Math.max(0, Math.round(baz));
  const tam = baz * (1 + yuzde / 100);
  const alt = Math.floor(tam);
  const kesir = tam - alt;
  return Math.max(1, alt + (rnd() < kesir ? 1 : 0));
}
