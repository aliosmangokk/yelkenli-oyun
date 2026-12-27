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
    { kademe: 1, sv: 14, ad: 'Loup-Garou', rol: 'akinci', tip: 'normal', maxHp: 1300, zirh: 8, bazHasar: 72, olcek: 1.2, altin: 2650, xp: 270, inci: 0, inciKademe: 'akinci', gulleIkmal: 28, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 16, ad: 'Sasquatch', rol: 'muhafiz', tip: 'buyuk', maxHp: 2600, zirh: 12, bazHasar: 80, olcek: 1.5, altin: 5400, xp: 560, inci: 0, inciKademe: 'korvet', gulleIkmal: 40, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 19, ad: 'Lanetli Kano', rol: 'sancak', tip: 'buyuk', maxHp: 8800, zirh: 14, bazHasar: 110, olcek: 1.8, altin: 19500, xp: 1750, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 17, ad: 'Wendigo', rol: 'agir', tip: 'normal', maxHp: 4200, zirh: 13, bazHasar: 116, olcek: 1.6, altin: 8700, xp: 910, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};
export const KURKCU_GORUNUM = { ozelGemiler: ['lupgaru', 'sasquatch', 'lanetlikano', 'vendigo'] };
