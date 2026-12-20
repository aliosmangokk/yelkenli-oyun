// Ruh Ağacı Koyu (Harita ID: 'ruh') — Saf Ruh Filosu (B1 Abis Hayaleti · A1 Obsidyen Ruh Muhafızı · Abis Hükümdarı Boss)
// 3 Ay × Günde 2 Saat (~180 saat, tam 35.000 Ruh Kristali bütçesi) V2 DPS dengesine göre kalibre edilmiş tek kaynak!

export const RUH_BOYA_B1 = {
  id: 'elit_ozel',
  ad: 'Abis Hayaleti · Yarı-Saydam Safir',
  bitis: 'lake',
  govde: '#0b2646',
  guverte: '#113660',
  serit: '#32e2ff',
  susleme: '#84dcff',
  direk: '#09203c'
};

export const RUH_BOYA_A1 = {
  id: 'elit_ozel',
  ad: 'Obsidyen Ruh Muhafızı · Jilet Ametist',
  bitis: 'zirhli',
  govde: '#090d1e',
  guverte: '#131a32',
  serit: '#8a38ff',
  susleme: '#3ec6ff',
  direk: '#080b18'
};

// Doğuş, abise dalış ve boss tetikleme süreleri (saniye & sayaç)
export const RUH_DOGUS_AYAR = {
  b1Aktif: 6,          // Haritada aynı anda 6 adet B1 Abis Hayaleti
  b1YenidenSn: 30,     // B1 battıktan 30 sn sonra boş bir koyda 3D uçurumla uyanır
  b1DalisSureSn: 110,  // 110 sn savaşsız kalırsa abise dalarak başka koya geçer
  a1Aktif: 2,          // Haritada aynı anda 2 adet A1 Obsidyen Ruh Muhafızı
  a1YenidenSn: 150,    // A1 battıktan 2.5 dk sonra (veya 8 B1 batınca) uyanır
  a1B1Tetik: 8,
  bossTetik: 30        // Haritada 30 Saf Ruh gemisi batınca Abis Hükümdarı uyanır
};

// Yetenek Ağacı [K] Ruh Kristali kademe maliyetleri (0-B Merkez + 4 dal × 8.750 = Tam 38.000 Ruh Kristali)
export const RUH_KRISTAL_YETENEK_BEDEL = {
  0: [250, 500, 850, 1400], // Merkez 0-B · Ağır Borda Donanımı (+4/+8/+12/+16 Top = 3.000)
  1: [100, 200, 350],   // Kademe 1 (8 yetenek × 650 = 5.200)
  2: [275, 525, 900],   // Kademe 2 (8 yetenek × 1.700 = 13.600)
  3: [800, 1450],       // Kademe 3 (4 yetenek × 2.250 = 9.000)
  4: [1800]             // Kademe 4 · Zirve Mühür (4 mühür × 1.800 = 7.200)
};

export const RUH_FILO_AILE = {
  id: 'ruh_filo',
  ad: 'Ruh Ağacı Muhafızları',
  kisaAd: 'Saf Ruh Filosu',
  harf: 'R',
  renkHex: '#a05eff',
  yelkenRenk: 0x151336,
  yelkenKoyu: '#3ec6ff',
  bayrakRenk: 0x8e38ff,
  dogusRenk: 0x9638ff,
  halkaRenk: 0x24c2ff,
  boya: RUH_BOYA_A1,
  sozler: [
    ['Derinlikten gelen çağrıyı duydun mu...', 'Abisin sessizliğini bozdun!', 'Ruh Ağacı yabancıları kabul etmez...'],
    ['Sular seni de dibe çekecek!', 'Karanlık uçurum seni bekliyor kaptan!', 'Kristaller bu koyun kalbidir!'],
    ['Gölgeler seni yutacak!', 'Ametist ateşinden kaçış yok!', 'Abis seni çağırıyor!']
  ],
  kademeler: [
    {
      // Kademe 1 = B1 (Uçan Hollandalı · Yarı-Saydam Abis Safiri)
      kademe: 1, sv: 8, ad: 'Abis Hayaleti', rol: 'avci', tip: 'buyuk',
      stilId: 'b1_ucan_hollandali',
      maxHp: 7600, zirh: 10, bazHasar: 72, olcek: 1.30,
      altin: 3200, xp: 950, inci: 15, inciSans: 0.40, inciKademe: 'ozel',
      ruhKristalMin: 2, ruhKristalMax: 3,
      yenidenSn: 30, dalisSureSn: 110,
      gulleIkmal: 45, muhimmat: 'ruh',
      boya: RUH_BOYA_B1,
      yelken: { paketId: 'mor_kraken', float: 0.03 },
      armaDna: { govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'kemer', yanKanat: 'ara', pruva: 'cift', tepe: 'flama', yelkenOlcek: 1.26, kavis: 1.30 }
    },
    {
      // Kademe 2 = A1 (Islak Obsidyen & Jilet Ametist-Safir Hat)
      kademe: 2, sv: 9, ad: 'Obsidyen Ruh Muhafızı', rol: 'muhafiz', tip: 'buyuk',
      stilId: 'a1_obsidyen_ametist',
      maxHp: 18500, zirh: 13, bazHasar: 98, olcek: 1.44,
      altin: 8500, xp: 2400, inci: 40, inciSans: 1.0, inciKademe: 'ozel',
      ruhKristalMin: 7, ruhKristalMax: 10,
      yenidenSn: 150, dalisSureSn: 0,
      gulleIkmal: 80, muhimmat: 'ruh',
      boya: RUH_BOYA_A1,
      yelken: { paketId: 'mor_kraken', float: 0.02 },
      armaDna: { govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'tam', pruva: 'cift', tepe: 'imparator', yelkenOlcek: 1.34, kavis: 1.32 }
    }
  ]
};

export const RUH_BOSS_TETIK_SAYI = RUH_DOGUS_AYAR.bossTetik;
export const RUH_BOSS_REF = {
  id: 'abis_hukumdari_boss',
  sv: 10,
  ad: 'Abis Hükümdarı',
  unvan: 'Ruh Ağacı\'nın Kadim Bekçisi',
  tip: 'boss',
  stilId: 'a1_obsidyen_ametist',
  maxHp: 85000,
  zirh: 16,
  bazHasar: 135,
  olcek: 1.72,
  altin: 32000,
  xp: 8500,
  inci: 250,
  inciHavuz: 650,
  inciTavan: 900,
  ruhKristalMin: 35,
  ruhKristalMax: 50,
  gulleIkmal: 250,
  muhimmat: 'ruh',
  aileId: 'ruh_filo',
  kademe: 2,
  boya: RUH_BOYA_A1
};

export function ruhKristaliHesapla(min = 2, max = 3, rnd = Math.random) {
  const lo = Math.max(0, Math.floor(min));
  const hi = Math.max(lo, Math.floor(max));
  return lo + Math.floor(rnd() * (hi - lo + 1));
}

export const RUH_FILO_GORUNUM = {
  gemiTipleri: ['elit', 'elit'],
  glbBoya: RUH_BOYA_A1,
  koyuBoya: null,
  yelkenDesen: { temelRenk: '#151336', amblem: '#0a0818', amblem2: '#9638ff', desen: 'kurukafa', tohum: 707 },
  bayrakCiz(g) {
    g.fillStyle = '#09091c'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#9638ff'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.strokeStyle = '#32e2ff'; g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(64, 12); g.lineTo(82, 32); g.lineTo(64, 52); g.lineTo(46, 32); g.closePath();
    g.stroke();
    g.fillStyle = '#a45eff';
    g.beginPath(); g.arc(64, 32, 5, 0, Math.PI * 2); g.fill();
  }
};
