// Lanetli Kürkçüler · Kanada ('kanada') · NPC ailesi
// Eve bir gecede dönmek için şeytanla anlaşan kürkçüler: kanoları havada uçar. Loup-Garou sürüsü üçlü avlanır, Wendigo hiç doymaz.
// Görünüm: client/src/render/npcAileGemi.js
export const KURKCU_AILE = {
  id: 'lanetli_kurkculer',
  ad: 'Lanetli Kürkçüler',
  kisaAd: 'Kürkçüler',
  harf: 'K',
  renkHex: '#edb23d',
  yelkenRenk: 0xba5726,
  yelkenKoyu: '#325670',
  bayrakRenk: 0xc0501f,
  dogusRenk: 0xf4c860,
  halkaRenk: 0xedb23d,
  terfiYok: true,
  sozler: [
    ['Şafaktan önce evde olacağız.', 'Ormanda duyduğun ses rüzgâr değil.', 'Kürek çek, arkana bakma.'],
    ['Kurt uludu, sürü toplandı!', 'Kano havalandı!', 'Ay tepede, av başladı!'],
    ['Wendigo hâlâ aç!', 'Ruhunu kürkünün yanına asarız!', 'Lanet artık senin!']
  ],
  kademeler: [
    { kademe: 1, sv: 13, ad: 'Kurtadam Korsanı', rol: 'akinci', tip: 'normal', maxHp: 1180, zirh: 8, bazHasar: 74, olcek: 1.2, altin: 2500, xp: 275, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 15, ad: 'Sasquatch Kalyonu', rol: 'muhafiz', tip: 'buyuk', maxHp: 2170, zirh: 12, bazHasar: 71, olcek: 1.5, altin: 4650, xp: 495, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Şeytanın Kaptanı', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.8, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 15, ad: 'Wendigo Yağmacısı', rol: 'agir', tip: 'normal', maxHp: 3600, zirh: 12, bazHasar: 104, olcek: 1.6, altin: 7950, xp: 835, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KURKCU_GORUNUM = { ozelGemiler: ['lupgaru', 'sasquatch', 'lanetlikano', 'vendigo'] };
