// Muson Kaplanları · Muson ('muson') · NPC ailesi
// Gece kaplana dönüşen kaptanlar. Çift gezen Kris hızlıdır, dalgalı hançer gibi vurur ve açılır; Makara dar geçitleri, Harimau adalar denizini tutar.
// Görünüm: client/src/render/npcAileGemi.js
export const KAPLAN_AILE = {
  id: 'muson_kaplanlari',
  ad: 'Muson Kaplanları',
  kisaAd: 'Kaplanlar',
  harf: 'T',
  renkHex: '#dd8a34',
  yelkenRenk: 0x28634a,
  yelkenKoyu: '#1f5239',
  bayrakRenk: 0xcf5526,
  dogusRenk: 0xf0a850,
  halkaRenk: 0xdd8a34,
  terfiYok: true,
  sozler: [
    ['Yağmur izleri siler.', 'Kaplanın adı ormanda anılmaz.', 'Muson dönmeden geçemezsin.'],
    ['Kris kınından çıktı!', 'Kaplan çizgisini gösterdi!', 'Yağmurla geldik!'],
    ['Pençe değdi mi bırakmaz!', 'Harimau avını kimseyle paylaşmaz!', 'Gemini yağmur gömer!']
  ],
  kademeler: [
    { kademe: 1, sv: 15, ad: 'Kris', rol: 'akinci', tip: 'normal', maxHp: 1500, zirh: 8, bazHasar: 76, olcek: 1.3, altin: 3000, xp: 320, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 17, ad: 'Makara', rol: 'muhafiz', tip: 'buyuk', maxHp: 2900, zirh: 12, bazHasar: 86, olcek: 1.6, altin: 5900, xp: 610, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 20, ad: 'Harimau', rol: 'sancak', tip: 'buyuk', maxHp: 10200, zirh: 14, bazHasar: 118, olcek: 1.9, altin: 21800, xp: 1950, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 18, ad: 'Naga', rol: 'agir', tip: 'normal', maxHp: 4600, zirh: 13, bazHasar: 124, olcek: 1.7, altin: 9500, xp: 980, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KAPLAN_GORUNUM = { ozelGemiler: ['kris', 'makara', 'harimau', 'naga'] };
