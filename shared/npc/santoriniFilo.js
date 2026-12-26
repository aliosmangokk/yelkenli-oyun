// Santorini Beyaz Ege Filosu · Map 3 (Tek Tip Beyaz Yelkenli Ege Gemisi)
export const SANTORINI_BOYA_BEYAZ = {
  id: 'santorini_beyaz_ege',
  ad: 'Santorini Korsan Ahşabı & Altın Pervaz',
  bitis: 'eskitme',
  govde: '#231a14',
  guverte: '#34251a',
  serit: '#a88446',
  susleme: '#cc9f54',
  direk: '#2a1d14'
};

// Map 3 (Santorini & Ege Suları) tek tip beyaz yelkenli devriye NPC'leri
export const SANTORINI_FILO_AILE = {
  id: 'santorini_filo',
  ad: 'Santorini Beyaz Filosu',
  kisaAd: 'Beyaz Filo',
  harf: 'S',
  renkHex: '#f4ecdc',
  yelkenRenk: 0xf4ecdc,
  yelkenKoyu: '#1d62a8',
  bayrakRenk: 0x1d62a8,
  dogusRenk: 0xf6efe0,
  halkaRenk: 0x72d8f0,
  boya: SANTORINI_BOYA_BEYAZ,
  terfiUst: 3, // zaferle en çok bu kademeye çıkılır; ağır gemi kendi başına doğar
  sozler: [
    ['Kaldera suları Beyaz Filo\'ya aittir!', 'Beyaz yelkenler göründü, demir al yabancı!', 'Bu boğazlardan geçiş yok!'],
    ['Mavi kubbelerin gölgesinde batacaksın!', 'Tam borda ateş! Kalderayı koruyun!', 'Zümrüt sular mezarın olacak!'],
    ['Santorini sancağı altında teslim ol!', 'Beyaz Kalyonlar asla geri çekilmez!', 'Mermer kayalıklara gömün!']
  ],
  // 3 kademeli adım adım ilerleme: Liman Önü (Gözcü) → Orta Boğazlar (Fırkateyn) → Dış Kenarlar (Kalyon)
  kademeler: [
    {
      kademe: 1, sv: 2, ad: 'Beyaz Filo Gözcüsü', rol: 'gozcu', tip: 'normal',
      maxHp: 90, zirh: 0, bazHasar: 14, olcek: 0.95, altin: 320, xp: 85, inci: 0, inciKademe: 'yok', gulleIkmal: 14, muhimmat: 'demir',
      boya: SANTORINI_BOYA_BEYAZ,
      yelken: { float: 0.10 },
      armaDna: { govdeTip: 'firtina_avcisi', direkTip: '2', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'flama', yelkenOlcek: 1.02, kavis: 1.05 }
    },
    {
      kademe: 2, sv: 4, ad: 'Beyaz Filo Fırkateyni', rol: 'akinci', tip: 'normal',
      maxHp: 260, zirh: 3, bazHasar: 28, olcek: 1.04, altin: 680, xp: 180, inci: 0, inciKademe: 'akinci', gulleIkmal: 22, muhimmat: 'demir',
      boya: SANTORINI_BOYA_BEYAZ,
      yelken: { float: 0.08 },
      armaDna: { govdeTip: 'kraliyet_kalyonu', direkTip: '3', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'flama', yelkenOlcek: 1.10, kavis: 1.08 }
    },
    {
      kademe: 3, sv: 6, ad: 'Beyaz Filo Kalyonu', rol: 'muhafiz', tip: 'normal',
      maxHp: 480, zirh: 6, bazHasar: 48, olcek: 1.08, altin: 1250, xp: 320, inci: 0, inciKademe: 'korvet', gulleIkmal: 30, muhimmat: 'demir',
      boya: SANTORINI_BOYA_BEYAZ,
      yelken: { float: 0.06 },
      armaDna: { govdeTip: 'altin_amiral', direkTip: '4', kat: 1, kesim: 'kalkan', yanKanat: 'yok', pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.18, kavis: 1.12 }
    },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 4, sv: 8, ad: 'Talos', rol: 'agir', tip: 'normal', maxHp: 900, zirh: 7, bazHasar: 62, olcek: 1.3, altin: 2400, xp: 600, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'demir', armaDna: {} }
  ]
};

// Yalnız istemcinin çizdiği görünüm: kademeye göre büyüyen beyaz-mavi Ege gemileri
export const SANTORINI_FILO_GORUNUM = {
  ozelGemiler: ['gozcu', 'egefirkateyn', 'egekalyon', 'talos'], // kademe sırasıyla → client/src/render/npcAileGemi.js
  gemiTipleri: ['korvet', 'kalyon', 'amiral'],
  glbBoya: { bitis: 'eskitme', govde: '#231a14', guverte: '#34251a', serit: '#a88446', susleme: '#cc9f54' },
  koyuBoya: null,
  yelkenDesen: { temelRenk: '#f4ecdc', amblem: '#2a1810', amblem2: '#e2c484', desen: 'kurukafa', tohum: 702 },
  bayrakCiz(g) {
    // Santorini Ege mavisi (#1d62a8) zemin + bembeyaz çerçeve ve pusula yıldızı
    g.fillStyle = '#1d62a8'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#f8f4ea'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.fillStyle = '#f8f4ea';
    g.fillRect(58, 12, 10, 40);
    g.fillRect(43, 27, 40, 10);
  }
};
