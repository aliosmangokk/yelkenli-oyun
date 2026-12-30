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
    { kademe: 1, sv: 13, ad: 'Vatoz Akıncısı', rol: 'akinci', tip: 'normal', maxHp: 1150, zirh: 8, bazHasar: 72, olcek: 1.3, altin: 2400, xp: 260, inci: 0, inciKademe: 'akinci', gulleIkmal: 32, muhimmat: 'demir', armaDna: {} },
    { kademe: 2, sv: 15, ad: 'Timsah Zırhlısı', rol: 'muhafiz', tip: 'buyuk', maxHp: 2150, zirh: 12, bazHasar: 70, olcek: 1.6, altin: 4700, xp: 500, inci: 0, inciKademe: 'korvet', gulleIkmal: 46, muhimmat: 'demir', armaDna: {} },
    { kademe: 3, sv: 15, ad: 'Kayıp Kıta Kaptanı', rol: 'sancak', tip: 'buyuk', maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 2.1, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 60, muhimmat: 'demir', armaDna: {} },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 15, ad: 'Bunyip Kalyonu', rol: 'agir', tip: 'normal', maxHp: 3400, zirh: 12, bazHasar: 102, olcek: 1.7, altin: 7800, xp: 820, inci: 0, inciKademe: 'korvet', gulleIkmal: 50, muhimmat: 'demir', armaDna: {} }
  ]
};
export const GUNEY_GORUNUM = { ozelGemiler: ['vatoz', 'tuzludis', 'terra', 'bunyip'] };
