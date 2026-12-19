// Santorini Beyaz Ege Filosu · Map 3 (Tek Tip Beyaz Yelkenli Ege Gemisi)
export const SANTORINI_BOYA_BEYAZ = {
  id: 'santorini_beyaz_ege',
  ad: 'Ege Korsan Ahşabı & Altın Pervaz',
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
  sozler: [
    ['Kaldera suları Beyaz Filo\'ya aittir!', 'Beyaz yelkenler göründü, demir al yabancı!', 'Ege boğazlarından geçiş yok!'],
    ['Mavi kubbelerin gölgesinde batacaksın!', 'Tam borda ateş! Kalderayı koruyun!', 'Zümrüt sular mezarın olacak!'],
    ['Santorini sancağı altında teslim ol!', 'Beyaz Kalyonlar asla geri çekilmez!', 'Mermer kayalıklara gömün!']
  ],
  // Tek tip kademe: Map 3'teki tüm NPC'ler birebir aynı beyaz kalyon görünümündedir
  kademeler: [
    {
      kademe: 1, sv: 6, ad: 'Ege Beyaz Kalyonu', rol: 'muhafiz', tip: 'normal',
      maxHp: 480, zirh: 6, bazHasar: 48, olcek: 1.08, altin: 1250, xp: 320, inci: 0, inciKademe: 'korvet', gulleIkmal: 30, muhimmat: 'demir',
      boya: SANTORINI_BOYA_BEYAZ,
      yelken: { float: 0.06 },
      armaDna: { govdeTip: 'kraliyet_kalyonu', direkTip: '3', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'flama', yelkenOlcek: 1.10, kavis: 1.08 }
    }
  ]
};

// Yalnız istemcinin çizdiği görünüm (egeSabitDenizOnizleme.js içindeki beyaz gemilerle 1:1 aynı!)
export const SANTORINI_FILO_GORUNUM = {
  gemiTipleri: ['kalyon'],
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
