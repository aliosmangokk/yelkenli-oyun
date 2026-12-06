// Kara Lotus Hanedanı · Map 1, Ada 2
const KARA_LOTUS_BOYA = {
  id: 'obsidyen_kor',
  ad: 'Obsidyen & Kor',
  bitis: 'zirhli',
  govde: '#141214',
  guverte: '#241a18',
  serit: '#d65a28',
  susleme: '#ff8a48',
  direk: '#0e0c0d'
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
  renkHex: '#ff7a38',
  yelkenRenk: 0x241d1c,
  yelkenKoyu: '#d65a28',
  bayrakRenk: 0xff6e30,
  dogusRenk: 0xff7a38,
  halkaRenk: 0xff6e30,
  govdeTip: 'okyanus_hukumdari',
  boya: KARA_LOTUS_BOYA,
  kademeler: [
    {
      kademe: 1, sv: 2, ad: 'Kül Lotusu Gözcüsü', rol: 'gozcu', tip: 'korsan',
      maxHp: 130, zirh: 0, bazHasar: 7, olcek: 1.40, altin: 220, xp: 65, inci: 0, inciKademe: 'yok', gulleIkmal: 12, muhimmat: 'demir',
      boya: KARA_LOTUS_BOYA,
      yelken: { paketId: 'kara_lotus', float: 0.24 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 2, kesim: 'kemer',
        yanKanat: 'ara', pruva: 'uclu', tepe: 'imparator',
        yelkenOlcek: 1.27, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 2, sv: 3, ad: 'Kor Lotus Akıncısı', rol: 'akinci', tip: 'korsan',
      maxHp: 220, zirh: 2, bazHasar: 10, olcek: 1.10, altin: 450, xp: 120, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
      boya: KARA_LOTUS_BOYA,
      yelken: { paketId: 'kara_lotus', float: 0.14 },
      armaDna: {
        govdeTip: 'okyanus_hukumdari', direkTip: '2', kat: 1, kesim: 'yelpaze',
        yanKanat: 'yok', pruva: 'burun', tepe: 'flama',
        yelkenOlcek: 1.43, kavis: 1.33, egimDeg: -1, govdeUzunluk: 1.28
      }
    },
    {
      kademe: 3, sv: 4, ad: 'Gölge Lotus Korveti', rol: 'muhafiz', tip: 'korsan',
      maxHp: 300, zirh: 4, bazHasar: 13, olcek: 1.44, altin: 900, xp: 180, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
      boya: KARA_LOTUS_BOYA,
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
      boya: KARA_LOTUS_BOYA,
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
  glbBoya: { bitis: 'zirhli', govde: '#18141c', guverte: '#342422', serit: '#e0602c', susleme: '#ff8e48' },
  koyuBoya: { id: 'lotus_koyu',     bitis: 'zirhli',  govde: '#0e0c0f', guverte: '#1b1312', serit: '#b84a20', susleme: '#e0763c', direk: '#09080a' },
  yelkenDesen: { temelRenk: '#241d1c', amblem: '#d65a28', amblem2: '#ff9c54', desen: 'gunes', tohum: 701 },
  bayrakCiz(g) { // 128×64 tuval
    g.fillStyle = '#181214'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#ff7a38'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.fillStyle = '#ff8a48';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath(); g.ellipse(58 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 9, 4, a, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#181214'; g.beginPath(); g.arc(58, 32, 5, 0, Math.PI * 2); g.fill();
  }
};
