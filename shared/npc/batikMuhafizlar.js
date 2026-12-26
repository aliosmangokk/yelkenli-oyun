// Batık Taç Muhafızları · Abisin Laneti ('abis', oyunun son haritası) · NPC ailesi
// Batan imparatorluğun donanması zincirini koparıp geri döndü. Görünüm: client/src/render/npcAileGemi.js
export const BATIK_TAC_AILE = {
  id: 'batik_tac',
  ad: 'Batık Taç Muhafızları',
  kisaAd: 'Batık Taç',
  harf: 'T',
  renkHex: '#7fd3d6',
  yelkenRenk: 0x34474d,
  yelkenKoyu: '#7fd3d6',
  bayrakRenk: 0x1d3238,
  dogusRenk: 0x9be4e6,
  halkaRenk: 0x66bfc4,
  terfiYok: true,
  sozler: [
    ['Derinlik adını biliyor.', 'Burada çan, batanlar için çalar.', 'Işığı söndür, taç uyuyor.'],
    ['Zinciri geç, geri dönemezsin!', 'Seni de aşağı çekeceğiz!', 'Demir al, dibe insin!'],
    ['Çan üçüncü kez çalmasın!', 'İmparatorluk batmadı, bekledi!', 'Taca diz çök!']
  ],
  kademeler: [
    { kademe: 1, sv: 20, ad: 'Zincirli', rol: 'akinci', tip: 'normal', maxHp: 2400, zirh: 10, bazHasar: 102, olcek: 1.4, altin: 4300, xp: 430, inci: 0, inciKademe: 'akinci', gulleIkmal: 32, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 22, ad: 'Batık Çan', rol: 'muhafiz', tip: 'buyuk', maxHp: 4700, zirh: 14, bazHasar: 114, olcek: 1.7, altin: 8600, xp: 860, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 25, ad: 'Yarım Taç', rol: 'sancak', tip: 'buyuk', maxHp: 17000, zirh: 16, bazHasar: 160, olcek: 2.1, altin: 34000, xp: 2900, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 23, ad: 'Batık Taht', rol: 'agir', tip: 'normal', maxHp: 7400, zirh: 15, bazHasar: 165, olcek: 1.8, altin: 13800, xp: 1380, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const BATIK_TAC_GORUNUM = { ozelGemiler: ['zincirli', 'batikcan', 'yarimtac', 'batiktaht'] };
