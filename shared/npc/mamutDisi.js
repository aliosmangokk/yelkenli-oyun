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
    { kademe: 1, sv: 12, ad: 'Samur', rol: 'akinci', tip: 'normal', maxHp: 1250, zirh: 8, bazHasar: 78, olcek: 1.2, altin: 2700, xp: 300, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 14, ad: 'Morozko', rol: 'muhafiz', tip: 'buyuk', maxHp: 2200, zirh: 11, bazHasar: 74, olcek: 1.5, altin: 4600, xp: 490, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 17, ad: 'Koşçey', rol: 'sancak', tip: 'buyuk', maxHp: 7000, zirh: 13, bazHasar: 98, olcek: 1.8, altin: 17200, xp: 1550, inci: 0, inciKademe: 'amiral', gulleIkmal: 58, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 16, ad: 'Mamut', rol: 'agir', tip: 'normal', maxHp: 4000, zirh: 13, bazHasar: 108, olcek: 1.7, altin: 8300, xp: 860, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const MAMUT_GORUNUM = { ozelGemiler: ['samur', 'morozko', 'koscey', 'mamutgemi'] };
