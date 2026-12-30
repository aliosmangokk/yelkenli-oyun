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
    { kademe: 1, sv: 11, ad: 'Jiao Akıncısı', rol: 'akinci', tip: 'normal', maxHp: 940, zirh: 7, bazHasar: 67, olcek: 1.3, altin: 2050, xp: 275, inci: 0, inciKademe: 'akinci', gulleIkmal: 30, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 12, ad: 'Bixi Zırhlısı', rol: 'muhafiz', tip: 'buyuk', maxHp: 1780, zirh: 10, bazHasar: 65, olcek: 1.6, altin: 4050, xp: 460, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Turna Amirali', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 2.0, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 13, ad: 'Kunpeng Kalyonu', rol: 'agir', tip: 'normal', maxHp: 2830, zirh: 12, bazHasar: 97, olcek: 1.7, altin: 6800, xp: 735, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const YESIM_NOBET_GORUNUM = { ozelGemiler: ['jiao', 'bixi', 'turna', 'kunpeng'] };
