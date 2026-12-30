// Mamut Dişi Tayfası · Sibirya ('sibirya') · NPC ailesi
// Buzun altından diş toplayan yalnız avcılar. Sürü gezmezler; her gemi tek başına bekler. Samur vurup açılır, Koşçey ölümsüz olduğunu söyler.
// Görünüm: client/src/render/npcAileGemi.js
export const MAMUT_AILE = {
  id: 'mamut_disi',
  ad: 'Mamut Dişi Tayfası',
  kisaAd: 'Mamut Dişi',
  harf: 'M',
  renkHex: '#cb8a2b',
  yelkenRenk: 0xd7cdb5,
  yelkenKoyu: '#833741',
  bayrakRenk: 0x5a2229,
  dogusRenk: 0xf0e0b8,
  halkaRenk: 0xcb8a2b,
  terfiYok: true,
  sozler: [
    ['Buz çözülür, diş kalır.', 'Burada rüzgâr bile yalnız gezer.', 'Ateş kuşunun tüyü sende mi?'],
    ['Ayaz bastırdı!', 'Dişlerimizi göreceksin!', 'Buz seni tutar, biz vururuz!'],
    ['Koşçey ölmez!', 'Gövden buzun altında kalacak!', 'Mamut ezer geçer!']
  ],
  kademeler: [
    { kademe: 1, sv: 11, ad: 'Ateş Kuşu Akıncısı', rol: 'akinci', tip: 'normal', maxHp: 940, zirh: 7, bazHasar: 67, olcek: 1.2, altin: 2050, xp: 275, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 12, ad: 'Morozko Buzkıranı', rol: 'muhafiz', tip: 'buyuk', maxHp: 1780, zirh: 10, bazHasar: 65, olcek: 1.5, altin: 4050, xp: 460, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Ölümsüz Kaptan Koşçey', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.8, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 58, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 13, ad: 'Mamut Kalyonu', rol: 'agir', tip: 'normal', maxHp: 2830, zirh: 12, bazHasar: 97, olcek: 1.7, altin: 6800, xp: 735, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const MAMUT_GORUNUM = { ozelGemiler: ['samur', 'morozko', 'koscey', 'mamutgemi'] };
