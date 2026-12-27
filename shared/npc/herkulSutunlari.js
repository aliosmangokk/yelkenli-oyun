// Herkül Sütunları · Endülüs Kıyıları ('endulus') · NPC ailesi
// Dünyanın bittiği boğazı bekleyen korsanlar: Hesperidlerin altın elması, Kalpe kayası, yüz başlı Ladon ve üç gövdeli Geryon. Kalpe çiftleri iki sütun gibi durur, aynı anda ateş eder.
// Görünüm: client/src/render/npcAileGemi.js
export const HERKUL_AILE = {
  id: 'herkul_sutunlari',
  ad: 'Herkül Sütunları',
  kisaAd: 'Herkül Sütunları',
  harf: 'H',
  renkHex: '#d98a35',
  yelkenRenk: 0x29496f,
  yelkenKoyu: '#30527c',
  bayrakRenk: 0x2c4f7e,
  dogusRenk: 0xe0b070,
  halkaRenk: 0xd98a35,
  terfiYok: true,
  sozler: [
    ['Sütunların ötesinde harita biter.', 'Altın elmaların bekçisi uyumaz.', 'Boğaz dar, sabrımız da.'],
    ['İki sütun arasında kaldın!', 'Zinciri gerin!', 'Boğaz kapandı!'],
    ['Geryon üç kez vurur!', 'Dünyanın sonuna hoş geldin!', 'Sürün artık bizim!']
  ],
  kademeler: [
    { kademe: 1, sv: 8, ad: 'Hesperia', rol: 'akinci', tip: 'normal', maxHp: 620, zirh: 6, bazHasar: 52, olcek: 1.1, altin: 1400, xp: 330, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 9, ad: 'Kalpe', rol: 'muhafiz', tip: 'buyuk', maxHp: 900, zirh: 8, bazHasar: 64, olcek: 1.4, altin: 2100, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 12, ad: 'Geryon', rol: 'sancak', tip: 'buyuk', maxHp: 3400, zirh: 11, bazHasar: 84, olcek: 1.7, altin: 9000, xp: 1000, inci: 0, inciKademe: 'amiral', gulleIkmal: 50, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 10, ad: 'Ladon', rol: 'agir', tip: 'normal', maxHp: 1700, zirh: 10, bazHasar: 86, olcek: 1.5, altin: 4200, xp: 520, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} }
  ]
};
export const HERKUL_GORUNUM = { ozelGemiler: ['hesperia', 'kalpe', 'geryon', 'ladon'] };
