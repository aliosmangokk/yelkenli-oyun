// Donmuş İmparatorluk Filosu & Karlı Fiyort Boss · Map 2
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

// Map 2 NPC Kesme Sayacıyla Çıkan Karlı Orta Boss (25 Fiyort Muhafızı batırılınca haritanın rastgele yerinde iner!)
// Güç: 25 × Sv.7 Fiyort Muhafızı (25 × 580 = 14.500 HP) · En çok hasar & son vuruşa %66 Buzul Fiyort Lordu tasarımı!
export const KAR_BOSS_TETIK_SAYI = 25;
export const KAR_BOSS_REF = {
  id: 'karli_fiyort_boss',
  sv: 8,
  ad: 'Buzul Fiyort Lordu',
  unvan: 'Karlı Fiyortların Hakimi',
  tip: 'boss',
  maxHp: 14500,
  zirh: 11,
  bazHasar: 92,
  olcek: 1.58,
  altin: 12500,
  xp: 3200,
  inci: 120,
  inciHavuz: 480,
  inciTavan: 600,
  gulleIkmal: 200,
  muhimmat: 'kar',
  aileId: 'kuzey_filo',
  kademe: 2,
  tasarimId: 'buzul_fiyort_lordu',
  tasarimAd: 'Buzul Fiyort Lordu',
  tasarimSans: 0.66
};

// TSİ 00:00 Gece Yarısı Olayı: Donmuş Filo Hayalet Mürettebatı + En Büyük Boss (Buz Tacı Boss'u)
export const DONMUS_FILO_REF = {
  id: 'donmus_filo',
  ad: 'Donmuş İmparatorluk Filosu',
  boya: KUZEY_BOYA_HAYALET,
  eslikci: {
    sv: 8,
    ad: 'Donmuş Hayalet Korvet',
    tip: 'buyuk',
    maxHp: 680,
    zirh: 8,
    bazHasar: 62,
    olcek: 1.30,
    altin: 2100,
    xp: 520,
    inci: 16,
    gulleIkmal: 50,
    muhimmat: 'kar'
  },
  boss: {
    id: 'donmus_amiral_boss',
    sv: 9,
    ad: 'İmparatorluğun Donmuş Amiral Gemisi',
    unvan: 'Buz Tacı\'nın Muhafızı',
    tip: 'boss',
    maxHp: 20000,
    zirh: 13,
    bazHasar: 108,
    olcek: 1.78,
    altin: 18000,
    xp: 4800,
    inci: 180,
    inciHavuz: 650,
    inciTavan: 800,
    gulleIkmal: 280,
    muhimmat: 'kar',
    boya: KUZEY_BOYA_HAYALET,
    minKatkiHasar: 250 // Buz Tacı kalıcı başarımı için gereken minimum boss hasarı
  }
};
