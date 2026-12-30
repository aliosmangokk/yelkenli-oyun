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
    ['Hazineye el uzatma!', 'Hazine gemisini koruyun, araya girin!', 'Bu yükün bedeli ağırdır!'],
    ['Boğazın geçiş hakkı bizim!', 'Baş topları doldur!', 'Yıldız bize yol gösterir, sana değil!']
  ],
  kademeler: [
    { kademe: 1, sv: 7, ad: 'Sinbad Levendi', rol: 'akinci', tip: 'normal', maxHp: 450, zirh: 5, bazHasar: 44, olcek: 1.2, altin: 1150, xp: 290, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    // Hazine gemisi: silahsızdır, vurulunca kaçar
    { kademe: 2, sv: 7, ad: 'Karun Hazine Gemisi', rol: 'hazine', tip: 'tuccar', maxHp: 720, zirh: 6, bazHasar: 0, olcek: 1.4, altin: 2450, xp: 370, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 8, ad: 'İfrit Kadırgası', rol: 'muhafiz', tip: 'buyuk', maxHp: 700, zirh: 7, bazHasar: 48, olcek: 1.4, altin: 1850, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'demir', armaDna: {} },
    { kademe: 4, sv: 15, ad: 'Süheyl Reis', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.7, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 5, sv: 9, ad: 'Simurg Kalyonu', rol: 'agir', tip: 'normal', maxHp: 1300, zirh: 9, bazHasar: 70, olcek: 1.6, altin: 3450, xp: 655, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const BAHARAT_GORUNUM = { ozelGemiler: ['sambuk', 'bagla', 'gurab', 'suheyl', 'simurg'] };
