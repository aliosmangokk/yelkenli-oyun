// Donmuş İmparatorluk Filosu · Map 2 gece yarısı olayı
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
