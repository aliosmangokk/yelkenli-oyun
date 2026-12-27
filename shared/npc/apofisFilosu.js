// Apofis Filosu · Mısır ('misir') · NPC ailesi
// Güneş kayığını her gece kovalayan dev yılanın tayfası: güneşi iten Skarabe, timsah Sobek, yürek yiyen Ammit. Skarabe çiftleri birbirinin yardımına koşar.
// Görünüm: client/src/render/npcAileGemi.js
export const APOFIS_AILE = {
  id: 'apofis_filosu',
  ad: 'Apofis Filosu',
  kisaAd: 'Apofis',
  harf: 'A',
  renkHex: '#d2a850',
  yelkenRenk: 0x2a8a85,
  yelkenKoyu: '#1f7c78',
  bayrakRenk: 0xa63f28,
  dogusRenk: 0xe6c070,
  halkaRenk: 0xc4943a,
  terfiYok: true,
  sozler: [
    ['Güneş her gece bizim sularımızdan geçer.', 'Nehir ağzı herkesin mezarıdır.', 'Kum her izi örter.'],
    ['Yılan başını kaldırdı!', 'Güneşin battı kaptan!', 'Sar ve sık!'],
    ['Yüreğin tüyden ağır!', 'Ammit doymadı!', 'Gece bizim, deniz bizim!']
  ],
  kademeler: [
    { kademe: 1, sv: 9, ad: 'Skarabe', rol: 'akinci', tip: 'normal', maxHp: 760, zirh: 7, bazHasar: 58, olcek: 1.2, altin: 1700, xp: 270, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 11, ad: 'Sobek', rol: 'muhafiz', tip: 'buyuk', maxHp: 1450, zirh: 10, bazHasar: 60, olcek: 1.5, altin: 3400, xp: 420, inci: 0, inciKademe: 'korvet', gulleIkmal: 38, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 13, ad: 'Apofis', rol: 'sancak', tip: 'buyuk', maxHp: 4700, zirh: 12, bazHasar: 88, olcek: 1.8, altin: 11500, xp: 1200, inci: 0, inciKademe: 'amiral', gulleIkmal: 54, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 12, ad: 'Ammit', rol: 'agir', tip: 'normal', maxHp: 2300, zirh: 11, bazHasar: 92, olcek: 1.6, altin: 5600, xp: 640, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} }
  ]
};
export const APOFIS_GORUNUM = { ozelGemiler: ['skarabe', 'sobek', 'apofis', 'ammit'] };
