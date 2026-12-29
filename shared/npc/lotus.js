// Kara Lotus Hanedanı · Map 1, Ada 2
// Küçük/orta gemiler (Kademe 1–2): Koyu Gri · Büyük gemiler (Kademe 3–4): Siyah
const KARA_LOTUS_GRI = {
  id: 'lotus_koyu_gri',
  ad: 'Koyu Gri Zırh',
  bitis: 'zirhli',
  govde: '#484e57',
  guverte: '#5a616b',
  serit: '#949ca8',
  susleme: '#c4ccd8',
  direk: '#2a2e34'
};
const KARA_LOTUS_SIYAH = {
  id: 'lotus_siyah',
  ad: 'Gece Siyahı Zırh',
  bitis: 'zirhli',
  siyahMinL: 0.06,
  govde: '#0a0b0d',
  guverte: '#17191e',
  serit: '#5c6470',
  susleme: '#9ca6b4',
  direk: '#08090b'
};

export const LOTUS = {
  id: 'lotus',
  ad: 'Kara Lotus Hanedanı',
  kisaAd: 'Kara Lotus',
  harf: 'L',
  adaIdx: 2,
  // Unutulmuşların Adası · Ada 2'nin güneyindeki açık su (kıyıya 60 m): takviyeler buradan çıkar
  limanX: -510, limanZ: 100,
  devriyeMinR: 138,
  devriyeMaxR: 215,
  takipMaxR: 245,
  alarmMenzil: [230, 185, 145],
  sozler: [
    ['Hrrrrr... Sularımızdan çık!', 'Hrrrrr... Kara Lotus sınırı bu!', 'Geri dön yabancı, son uyarın!'],
    ['Hrrrrr... Topçular hazır!', 'Lotus filosunu kızdırdın!', 'Ateş hattındasın, batırın!'],
    ['Hrrrrr... Parçalayın şunu!', 'Hükümdar emri: sağ çıkmasın!', 'Tam borda! Kül edin!']
  ],
  renkHex: '#c4ccd8',
  yelkenRenk: 0x111214,
  yelkenKoyu: '#16181c',
  bayrakRenk: 0x14161a,
  dogusRenk: 0xb8c2d0,
  halkaRenk: 0x9aa6b8,
  govdeTip: 'okyanus_hukumdari',
  boya: KARA_LOTUS_GRI,
  kademeler: [
    {
      kademe: 1, sv: 7, ad: 'Kül Lotusu Gözcüsü', rol: 'gozcu', tip: 'korsan',
      maxHp: 490, zirh: 5, bazHasar: 46, olcek: 1.40, altin: 1150, xp: 290, inci: 0, inciKademe: 'yok', gulleIkmal: 12, muhimmat: 'demir',
      boya: KARA_LOTUS_GRI,
      yelken: { paketId: 'kara_lotus', float: 0.16 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 2, kesim: 'kemer',
        yanKanat: 'ara', pruva: 'uclu', tepe: 'imparator',
        yelkenOlcek: 1.27, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 2, sv: 8, ad: 'Kor Lotus Akıncısı', rol: 'akinci', tip: 'korsan',
      maxHp: 580, zirh: 6, bazHasar: 50, olcek: 1.10, altin: 1350, xp: 320, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
      boya: KARA_LOTUS_GRI,
      yelken: { paketId: 'kara_lotus', float: 0.10 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 1, kesim: 'yelpaze',
        yanKanat: 'yok', pruva: 'burun', tepe: 'flama',
        yelkenOlcek: 1.43, kavis: 1.33, egimDeg: -1, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 3, sv: 9, ad: 'Gölge Lotus Korveti', rol: 'muhafiz', tip: 'korsan',
      maxHp: 850, zirh: 8, bazHasar: 60, olcek: 1.44, altin: 2050, xp: 400, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
      boya: KARA_LOTUS_SIYAH,
      yelken: { paketId: 'kara_lotus', float: 0.04 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'latin',
        yanKanat: 'ara', pruva: 'burun', tepe: 'flama',
        yelkenOlcek: 1.22, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 4, sv: 10, ad: 'Kara Lotus Hükümdarı', rol: 'amiral', tip: 'buyuk',
      maxHp: 1600, zirh: 10, bazHasar: 60, olcek: 1.52, altin: 5000, xp: 900, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
      boya: KARA_LOTUS_SIYAH,
      yelken: { paketId: 'kara_lotus', float: 0.03 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 1, kesim: 'duz',
        yanKanat: 'ara', pruva: 'cift', tepe: 'sade',
        yelkenOlcek: 1.63, kavis: 1.25, egimDeg: 6, govdeUzunluk: 1.28
      }
    }
  ]
};

// Yalnız istemcinin çizdiği görünüm (statlara etkisi yoktur)
export const LOTUS_GORUNUM = {
  ozelGemiler: ['lotus1', 'lotus2', 'lotus3', 'lotus4'], // kademe sırasıyla → client/src/render/npcAileGemi.js
  gemiTipleri: ['korvet', 'kalyon', 'avci', 'elit'], // kademe sırasıyla → gemiTipleri.js
  glbBoya: KARA_LOTUS_GRI,
  kademeGlbBoya: {
    1: KARA_LOTUS_GRI,
    2: KARA_LOTUS_GRI,
    3: KARA_LOTUS_SIYAH,
    4: KARA_LOTUS_SIYAH
  },
  koyuBoya: KARA_LOTUS_SIYAH,
  yelkenDesen: { temelRenk: '#111214', amblem: '#dfe4ec', amblem2: '#ffffff', desen: 'gunes', tohum: 701 },
  bayrakCiz(g) { // 128×64 tuval
    g.fillStyle = '#0e1013'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#9aa4b2'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.fillStyle = '#eef2f7';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath(); g.ellipse(58 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 9, 4, a, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#121418'; g.beginPath(); g.arc(58, 32, 5, 0, Math.PI * 2); g.fill();
  }
};
