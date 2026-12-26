// Sis Kurtları · Niflheim Fiyordu ('cam') · NPC ailesi
// Mitoloji: Sköll güneşi, Hati ayı kovalar; Mánagarm ayı yutan kurttur. Görünüm: client/src/render/npcAileGemi.js
export const SIS_KURTLARI_AILE = {
  id: 'sis_kurtlari',
  ad: 'Sis Kurtları',
  kisaAd: 'Sis Kurtları',
  harf: 'S',
  renkHex: '#8fd6c4',
  yelkenRenk: 0x2f5a57,
  yelkenKoyu: '#8fd6c4',
  bayrakRenk: 0x4a7e79,
  dogusRenk: 0xa9e2d4,
  halkaRenk: 0x7fcdbb,
  terfiYok: true, // her gemi ayrı bir kişilik: zaferle rütbe alır ama Sköll, Mánagarm'a dönüşmez
  sozler: [
    ['Sisin içinde yalnız değilsin.', 'Bir fener gördüysen ikincisi arkandadır.', 'Bu fiyortta avı kurtlar seçer.'],
    ['Biri önünde, biri arkanda!', 'Kokunu aldık kaptan!', 'Sis seni saklamaz!'],
    ['Rünler bu geçidi mühürledi!', 'Buradan geçilmez!', 'Kalkanlar yukarı, ateş!']
  ],
  kademeler: [
    { kademe: 1, sv: 11, ad: 'Sköll', rol: 'akinci', tip: 'normal', maxHp: 1050, zirh: 8, bazHasar: 74, olcek: 1.2, altin: 2300, xp: 280, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 12, ad: 'Hati', rol: 'akinci', tip: 'normal', maxHp: 1050, zirh: 8, bazHasar: 74, olcek: 1.2, altin: 2300, xp: 280, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 13, ad: 'Stav Muhafızı', rol: 'muhafiz', tip: 'buyuk', maxHp: 1950, zirh: 11, bazHasar: 68, olcek: 1.4, altin: 4400, xp: 480, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 4, sv: 15, ad: 'Mánagarm', rol: 'sancak', tip: 'buyuk', maxHp: 6000, zirh: 13, bazHasar: 92, olcek: 1.7, altin: 14000, xp: 1400, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 5, sv: 14, ad: 'Garm', rol: 'agir', tip: 'normal', maxHp: 3100, zirh: 12, bazHasar: 100, olcek: 1.6, altin: 7400, xp: 780, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};

// Yalnız istemcinin çizdiği görünüm: kademe sırasıyla npcAileGemi.js'teki gemiler
export const SIS_KURTLARI_GORUNUM = { ozelGemiler: ['skoll', 'hati', 'stav', 'managarm', 'garm'] };
