// Kuzey Buzul Devriyesi · Map 2
export const KUZEY_BOYA_BUZUL = {
  id: 'buzul_celik',
  ad: 'Buz Grisi & Donmuş Çelik',
  bitis: 'zirhli',
  govde: '#6d7e8d',
  guverte: '#8a9aa8',
  serit: '#b8d6e6',
  susleme: '#e0f2fc',
  direk: '#465462'
};

// Map 2 normal açık deniz & ada devriyesi NPC'leri (Kuzey'e özgü — Map 1 ailelerinden tamamen ayrı!)
export const KUZEY_FILO_AILE = {
  id: 'kuzey_filo',
  ad: 'Kuzey Buzul Devriyesi',
  kisaAd: 'Buzul Filosu',
  harf: 'B',
  renkHex: '#7be3ff',
  yelkenRenk: 0x26485c,
  yelkenKoyu: '#5cc8e8',
  bayrakRenk: 0x62d4ff,
  dogusRenk: 0x8beeff,
  halkaRenk: 0x6fd8ff,
  boya: KUZEY_BOYA_BUZUL,
  terfiUst: 2, // zaferle en çok bu kademeye çıkılır; ağır gemi kendi başına doğar
  sozler: [
    ['Buzul sularına hoş geldin yabancı...', 'Geri dön, kuzey affetmez!', 'Ayaz seni yutmadan yelken kır!'],
    ['Kuzey topları donmaz, ateş!', 'Buzul hattını geçemezsin!', 'Gövdeni fiyort dibine indireceğiz!'],
    ['İmparatorluğun kuzey sınırı geçilmez!', 'Tam borda! Buzlara gömün!', 'Buz Tacı sana yar olmaz!']
  ],
  kademeler: [
    {
      kademe: 1, sv: 8, ad: 'Skadi Korsanı', rol: 'akinci', tip: 'normal', // normal atış hızı; sık ateş yalnız Muhafız'da
      maxHp: 620, zirh: 6, bazHasar: 52, olcek: 1.24, altin: 1400, xp: 330, inci: 0, inciKademe: 'korvet', gulleIkmal: 28, muhimmat: 'kar',
      boya: KUZEY_BOYA_BUZUL,
      yelken: { paketId: 'kuzey_flama', float: 0.08 },
      armaDna: { govdeTip: 'pirate_storm', direkTip: '3', kat: 2, kesim: 'kalkan', yanKanat: 'ust', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.24, kavis: 1.22 }
    },
    {
      kademe: 2, sv: 9, ad: 'Jotun Muhafızı', rol: 'muhafiz', tip: 'buyuk',
      maxHp: 900, zirh: 8, bazHasar: 64, olcek: 1.36, altin: 2100, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 36, muhimmat: 'kar',
      boya: KUZEY_BOYA_BUZUL,
      yelken: { paketId: 'kuzey_flama', float: 0.03 },
      armaDna: { govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'tam', pruva: 'cift', tepe: 'imparator', yelkenOlcek: 1.34, kavis: 1.30 }
    },
    // Başa baş dövüşen ağır gemi: canı ve salvosu oyuncunun büyük gemilerine göre ayarlı
    { kademe: 3, sv: 10, ad: 'Ymir Kalyonu', rol: 'agir', tip: 'normal', maxHp: 1700, zirh: 10, bazHasar: 86, olcek: 1.5, altin: 4200, xp: 520, inci: 0, inciKademe: 'korvet', gulleIkmal: 44, muhimmat: 'kar', armaDna: {} }
  ]
};

// Yalnız istemcinin çizdiği görünüm (statlara etkisi yoktur)
export const KUZEY_FILO_GORUNUM = {
  ozelGemiler: ['akinci', 'muhafiz', 'ymir'], // kademe sırasıyla → client/src/render/npcAileGemi.js
  gemiTipleri: ['kalyon', 'elit'], // kademe sırasıyla → gemiTipleri.js
  glbBoya: { bitis: 'zirhli', govde: '#6d7e8d', guverte: '#8a9aa8', serit: '#b8d6e6', susleme: '#e0f2fc' },
  koyuBoya: null, // kademenin kendi boyası kullanılır
  yelkenDesen: { temelRenk: '#b8a88e', amblem: '#3a2414', amblem2: '#e2c484', desen: 'kurukafa', tohum: 704 },
  bayrakCiz(g) {
    // Kuzey Buzul Filosu özgün bayrağı: koyu fiyort laciverti + buz mavisi çerçeve + 6 kollu kar yıldızı
    g.fillStyle = '#122636'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#7be3ff'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.strokeStyle = '#d6f7ff'; g.lineWidth = 3; g.lineCap = 'round';
    const cx = 62, cy = 32, r = 16;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke();
    }
    g.fillStyle = '#7be3ff'; g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
  }
};
