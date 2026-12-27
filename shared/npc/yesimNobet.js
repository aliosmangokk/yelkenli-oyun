// Yeşim Nöbet Donanması · Penglai Adaları ('cin') · NPC ailesi
// Mitoloji: Jiao seli getiren ejder, Bixi sırtında yazıt taşıyan ejder kaplumbağa, turna ölümsüzlerin yol göstericisidir.
// Görünüm: client/src/render/npcAileGemi.js
export const YESIM_NOBET_AILE = {
  id: 'yesim_nobet',
  ad: 'Yeşim Nöbet Donanması',
  kisaAd: 'Yeşim Nöbet',
  harf: 'Y',
  renkHex: '#9fd2ba',
  yelkenRenk: 0xd8d2bd,
  yelkenKoyu: '#9fd2ba',
  bayrakRenk: 0x4a7f6d,
  dogusRenk: 0xbfe6d2,
  halkaRenk: 0x8cc7ac,
  terfiYok: true,
  sozler: [
    ['Sabah sisi nöbeti saklar.', 'Doğu Çin davetsiz gemi sevmez.', 'Turna geçti, yol kapandı.'],
    ['Hat bozulmasın, davulu bekleyin!', 'Tek vuruş, üç gemi!', 'Jiao uyandı, sel geliyor!'],
    ['Kule yerinden oynamaz!', 'Yazıt burada, son sözün de burada!', 'Turnanın gölgesinden çık!']
  ],
  kademeler: [
    { kademe: 1, sv: 17, ad: 'Jiao Cunku', rol: 'akinci', tip: 'normal', maxHp: 1950, zirh: 9, bazHasar: 92, olcek: 1.3, altin: 3600, xp: 370, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 19, ad: 'Bixi Kulesi', rol: 'muhafiz', tip: 'buyuk', maxHp: 3900, zirh: 13, bazHasar: 104, olcek: 1.6, altin: 7200, xp: 740, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 22, ad: 'Deniz Turnası', rol: 'sancak', tip: 'buyuk', maxHp: 13800, zirh: 15, bazHasar: 146, olcek: 2.0, altin: 28000, xp: 2400, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 20, ad: 'Kunpeng', rol: 'agir', tip: 'normal', maxHp: 6100, zirh: 14, bazHasar: 150, olcek: 1.7, altin: 11500, xp: 1180, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const YESIM_NOBET_GORUNUM = { ozelGemiler: ['jiao', 'bixi', 'turna', 'kunpeng'] };
