// Altın Mevsim Kervanı · Baharat Denizi ('baharat') · NPC ailesi
// Muson döndü, ambarlar dolu: iki kervan boğaza yetişmeye çalışır, Gurablar geçitleri tutar. Görünüm: client/src/render/npcAileGemi.js
export const BAHARAT_AILE = {
  id: 'altin_kervan',
  ad: 'Altın Mevsim Kervanı',
  kisaAd: 'Altın Kervan',
  harf: 'A',
  renkHex: '#e9b862',
  yelkenRenk: 0xd9b877,
  yelkenKoyu: '#e9b862',
  bayrakRenk: 0x2f4a74,
  dogusRenk: 0xf2cf8c,
  halkaRenk: 0xe0ad58,
  terfiYok: true,
  sozler: [
    ['Muson bizi bekler, sen beklemezsin.', 'Tarçın kokusu mu aldın kaptan?', 'Kervanın yolunu açık tut.'],
    ['Hazineye el uzatma!', 'Bağla\'yı koruyun, araya girin!', 'Bu yükün bedeli ağırdır!'],
    ['Boğazın geçiş hakkı bizim!', 'Baş topları doldur!', 'Yıldız bize yol gösterir, sana değil!']
  ],
  kademeler: [
    { kademe: 1, sv: 13, ad: 'Sambuk', rol: 'akinci', tip: 'normal', maxHp: 1150, zirh: 8, bazHasar: 72, olcek: 1.2, altin: 2400, xp: 260, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    // Hazine gemisi: silahsızdır, vurulunca kaçar
    { kademe: 2, sv: 13, ad: 'Bağla', rol: 'hazine', tip: 'tuccar', maxHp: 2200, zirh: 10, bazHasar: 0, olcek: 1.4, altin: 6200, xp: 460, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Gurab', rol: 'muhafiz', tip: 'buyuk', maxHp: 2150, zirh: 12, bazHasar: 70, olcek: 1.4, altin: 4700, xp: 500, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 4, sv: 17, ad: 'Süheyl', rol: 'sancak', tip: 'buyuk', maxHp: 6900, zirh: 13, bazHasar: 94, olcek: 1.7, altin: 17000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 5, sv: 16, ad: 'Simurg', rol: 'agir', tip: 'normal', maxHp: 3400, zirh: 12, bazHasar: 102, olcek: 1.6, altin: 7800, xp: 820, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const BAHARAT_GORUNUM = { ozelGemiler: ['sambuk', 'bagla', 'gurab', 'suheyl', 'simurg'] };
