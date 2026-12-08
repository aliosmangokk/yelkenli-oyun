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
  // Liman ağzı (dünya koordinatı · ada görselindeki koy ağzından kamera izdüşümüyle hesaplandı): Kara Falez koyu güneye açılır
  limanX: -382, limanZ: 46,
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
      kademe: 1, sv: 2, ad: 'Kül Lotusu Gözcüsü', rol: 'gozcu', tip: 'korsan',
      maxHp: 130, zirh: 0, bazHasar: 7, olcek: 1.40, altin: 220, xp: 65, inci: 0, inciKademe: 'yok', gulleIkmal: 12, muhimmat: 'demir',
      boya: KARA_LOTUS_GRI,
      yelken: { paketId: 'kara_lotus', float: 0.16 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 2, kesim: 'kemer',
        yanKanat: 'ara', pruva: 'uclu', tepe: 'imparator',
        yelkenOlcek: 1.27, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 2, sv: 3, ad: 'Kor Lotus Akıncısı', rol: 'akinci', tip: 'korsan',
      maxHp: 220, zirh: 2, bazHasar: 10, olcek: 1.10, altin: 450, xp: 120, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
      boya: KARA_LOTUS_GRI,
      yelken: { paketId: 'kara_lotus', float: 0.10 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 1, kesim: 'yelpaze',
        yanKanat: 'yok', pruva: 'burun', tepe: 'flama',
        yelkenOlcek: 1.43, kavis: 1.33, egimDeg: -1, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 3, sv: 4, ad: 'Gölge Lotus Korveti', rol: 'muhafiz', tip: 'korsan',
      maxHp: 300, zirh: 4, bazHasar: 13, olcek: 1.44, altin: 900, xp: 180, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
      boya: KARA_LOTUS_SIYAH,
      yelken: { paketId: 'kara_lotus', float: 0.04 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '3', kat: 2, kesim: 'latin',
        yanKanat: 'ara', pruva: 'burun', tepe: 'flama',
        yelkenOlcek: 1.22, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 4, sv: 6, ad: 'Kara Lotus Hükümdarı', rol: 'amiral', tip: 'buyuk',
      maxHp: 460, zirh: 6, bazHasar: 17, olcek: 1.52, altin: 2150, xp: 300, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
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
  gemiTipleri: ['salopa', 'korvet', 'avci', 'elit'], // kademe sırasıyla → gemiTipleri.js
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
