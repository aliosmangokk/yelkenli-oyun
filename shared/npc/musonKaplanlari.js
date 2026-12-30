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
    { kademe: 1, sv: 8, ad: 'Kaplan Korsanı', rol: 'akinci', tip: 'normal', maxHp: 580, zirh: 6, bazHasar: 50, olcek: 1.3, altin: 1350, xp: 320, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 9, ad: 'Barong Kalyonu', rol: 'muhafiz', tip: 'buyuk', maxHp: 850, zirh: 8, bazHasar: 60, olcek: 1.6, altin: 2050, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 42, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Kaplan Kaptan', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.9, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 10, ad: 'Naga Zırhlısı', rol: 'agir', tip: 'normal', maxHp: 1600, zirh: 10, bazHasar: 82, olcek: 1.7, altin: 4000, xp: 555, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KAPLAN_GORUNUM = { ozelGemiler: ['kris', 'makara', 'harimau', 'naga'] };
