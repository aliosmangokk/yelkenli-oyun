// Güneyin Dişleri · Avustralya ('avustralya') · NPC ailesi
// Haritalarda 'Bilinmeyen Güney Kara' yazan suların tayfası. Vatoz resif üstünde süzülür, Tuzlu Diş kıpırdamadan bekler ve yaklaşana kapanır.
// Görünüm: client/src/render/npcAileGemi.js
export const GUNEY_AILE = {
  id: 'guneyin_disleri',
  ad: 'Güneyin Dişleri',
  kisaAd: 'Güneyin Dişleri',
  harf: 'G',
  renkHex: '#d98b35',
  yelkenRenk: 0x9b432b,
  yelkenKoyu: '#8f3b25',
  bayrakRenk: 0x1d3a52,
  dogusRenk: 0xf0b890,
  halkaRenk: 0xd98b35,
  terfiYok: true,
  sozler: [
    ['Bu kıyı hiçbir haritada yok.', 'Su kıpırdamıyorsa altına bak.', 'Resif sabırlıdır.'],
    ['Çene kapandı!', 'Şimdi yuvarlan!', 'Resif seni buldu!'],
    ['Bunyip suyu kararttı!', 'Güney seni yuttu!', 'Kemiklerin mercan olur!']
  ],
  kademeler: [
    { kademe: 1, sv: 20, ad: 'Vatoz', rol: 'akinci', tip: 'normal', maxHp: 2300, zirh: 10, bazHasar: 99, olcek: 1.3, altin: 4100, xp: 415, inci: 0, inciKademe: 'akinci', gulleIkmal: 32, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 22, ad: 'Tuzlu Diş', rol: 'muhafiz', tip: 'buyuk', maxHp: 4500, zirh: 14, bazHasar: 111, olcek: 1.6, altin: 8250, xp: 825, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 25, ad: 'Terra Australis', rol: 'sancak', tip: 'buyuk', maxHp: 16200, zirh: 16, bazHasar: 156, olcek: 2.1, altin: 32500, xp: 2750, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 23, ad: 'Bunyip', rol: 'agir', tip: 'normal', maxHp: 7100, zirh: 15, bazHasar: 161, olcek: 1.7, altin: 13200, xp: 1320, inci: 0, inciKademe: 'korvet', gulleIkmal: 50, muhimmat: 'demir', armaDna: {} }
  ]
};
export const GUNEY_GORUNUM = { ozelGemiler: ['vatoz', 'tuzludis', 'terra', 'bunyip'] };
