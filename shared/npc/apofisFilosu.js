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
    { kademe: 1, sv: 6, ad: 'Skarabe Yağmacısı', rol: 'akinci', tip: 'normal', maxHp: 400, zirh: 5, bazHasar: 42, olcek: 1.2, altin: 1100, xp: 280, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 7, ad: 'Sobek Kadırgası', rol: 'muhafiz', tip: 'buyuk', maxHp: 650, zirh: 7, bazHasar: 44, olcek: 1.5, altin: 1800, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 38, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Kaos Kaptanı Apofis', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.8, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 54, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 9, ad: 'Ammit Kalyonu', rol: 'agir', tip: 'normal', maxHp: 1200, zirh: 8, bazHasar: 66, olcek: 1.6, altin: 3300, xp: 685, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} }
  ]
};
export const APOFIS_GORUNUM = { ozelGemiler: ['skarabe', 'sobek', 'apofis', 'ammit'] };
