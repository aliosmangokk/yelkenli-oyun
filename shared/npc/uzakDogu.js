// Uzak Doğu Tarikatı · Map 1, Ada 1
export const UZAK_DOGU = {
  id: 'uzak_dogu',
  ad: 'Uzak Doğu Tarikatı',
  kisaAd: 'Uzak Doğu',
  harf: 'U',
  adaIdx: 1,
  // İkiz Zirve koyu güneydoğuya açılır
  limanX: 408, limanZ: -193,
  devriyeMinR: 112,
  devriyeMaxR: 195,
  takipMaxR: 225,
  alarmMenzil: [210, 168, 128],
  sozler: [
    ['Hrrrrr... Tarikat sularından çekil!', 'Hrrrrr... Fazla yaklaştın!', 'Doğu denizinde yerin yok!'],
    ['Hrrrrr... Ateş cunkları ileri!', 'Kızıl Ejder uyanıyor!', 'Topçular nişan al, ateş!'],
    ['Hrrrrr... Batırın şu yabancıyı!', 'Tarikatın gazabı üstüne çöksün!', 'İleri! Tek tahta bırakmayın!']
  ],
  renkHex: '#f5b841',
  yelkenRenk: 0xf7dca6,
  yelkenKoyu: '#9e2418',
  bayrakRenk: 0xff9822,
  dogusRenk: 0xffb838,
  halkaRenk: 0xf5b841,
  govdeTip: 'dogu_cunk',
  kademeler: [
    {
      kademe: 1, sv: 3, ad: 'Uzak Doğu Devriyesi', rol: 'gozcu', tip: 'korsan',
      maxHp: 220, zirh: 2, bazHasar: 11, olcek: 0.98, altin: 450, xp: 120, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.22 },
      armaDna: { govdeTip: 'dogu_cunk', direkTip: '2', kat: 1, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.05, kavis: 0.95 }
    },
    {
      kademe: 2, sv: 4, ad: 'Tarikat Ateş Cunku', rol: 'akinci', tip: 'buyuk',
      maxHp: 310, zirh: 4, bazHasar: 15, olcek: 1.16, altin: 920, xp: 195, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.04 },
      armaDna: { govdeTip: 'dogu_cunk', direkTip: '3', kat: 2, kesim: 'yelpaze', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.18, kavis: 0.95 }
    },
    {
      kademe: 3, sv: 6, ad: 'Kızıl Ejder Amirali', rol: 'amiral', tip: 'buyuk',
      maxHp: 490, zirh: 7, bazHasar: 20, olcek: 1.32, altin: 2250, xp: 330, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.03 },
      armaDna: { govdeTip: 'dogu_cunk', direkTip: '4', kat: 2, kesim: 'yelpaze', yanKanat: 'tam', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.28, kavis: 0.98 }
    }
  ]
};

// Yalnız istemcinin çizdiği görünüm (statlara etkisi yoktur)
export const UZAK_DOGU_GORUNUM = {
  gemiTipleri: ['korvet', 'kalyon', 'amiral'], // kademe sırasıyla → gemiTipleri.js
  glbBoya: { bitis: 'eskitme', govde: '#4a1814', guverte: '#4a2e1a', serit: '#e8b642', susleme: '#ffd468' },
  koyuBoya: { id: 'uzak_dogu_koyu', bitis: 'eskitme', govde: '#23130e', guverte: '#2e1d14', serit: '#b8882e', susleme: '#d8a846', direk: '#140b08' },
  yelkenDesen: { temelRenk: '#c8a870', amblem: '#8c2016', amblem2: '#f0cc78', desen: 'pusula', tohum: 702 },
  bayrakCiz(g) { // 128×64 tuval
    g.fillStyle = '#6e1914'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#f5b841'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.fillStyle = '#ffd468';
    g.beginPath(); g.arc(58, 32, 16, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6e1914'; g.beginPath(); g.arc(58, 32, 7, 0, Math.PI * 2); g.fill();
  }
};
