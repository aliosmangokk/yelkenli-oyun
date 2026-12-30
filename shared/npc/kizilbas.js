// Kızıl Jaguarlar · Amazon (map1), Ada 7. Kod adı eskiden kalma: 'kizilbas' (kayıtlar bunu kullanır, değiştirme)
export const KIZILBAS = {
  id: 'kizilbas',
  ad: 'Kızıl Jaguarlar',
  kisaAd: 'Kızıl Jaguarlar',
  harf: 'K',
  adaIdx: 7,
  // Unutulmuşların Adası · Ada 7'nin batısındaki açık su (kıyıya 60 m): takviyeler buradan çıkar
  limanX: 283, limanZ: 390,
  devriyeMinR: 128,
  devriyeMaxR: 205,
  takipMaxR: 235,
  alarmMenzil: [220, 178, 138],
  sozler: [
    ['Hrrrrr... Kanlı sulara girdin!', 'Hrrrrr... Defol buradan korsan!', 'Jaguar kalesine yaklaşılmaz!'],
    ['Hrrrrr... Zırhlılar öne çık!', 'Gövdeni delik deşik edeceğiz!', 'Kaçamazsın, topçular hazır!'],
    ['Hrrrrr... Jaguar Reis emretti: batırın!', 'Denizin dibini boylayacaksın!', 'Parçalayın şunu, tam salvo!']
  ],
  renkHex: '#ff3b3b',
  yelkenRenk: 0xd9443b,
  yelkenKoyu: '#3d0909',
  bayrakRenk: 0xc81414,
  dogusRenk: 0xff2a2a,
  halkaRenk: 0xff2e2e,
  govdeTip: 'pirate_storm',
  terfiUst: 2, // zaferle en çok bu kademeye çıkılır; sancak gemisi kendi başına doğar
  kademeler: [
    {
      kademe: 1, sv: 8, ad: 'Jaguar Akıncısı', rol: 'gozcu', tip: 'korsan',
      maxHp: 560, zirh: 6, bazHasar: 48, olcek: 1.04, altin: 1400, xp: 340, inci: 0, inciKademe: 'akinci', gulleIkmal: 18, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.04 },
      armaDna: { govdeTip: 'kizil_barbaros', direkTip: '3', kat: 1, kesim: 'kalkan', yanKanat: 'yok', pruva: 'flok', tepe: 'flama', yelkenOlcek: 1.08, kavis: 1.15 }
    },
    {
      kademe: 2, sv: 9, ad: 'Boitatá Kalyonu', rol: 'akinci', tip: 'buyuk',
      maxHp: 850, zirh: 8, bazHasar: 60, olcek: 1.20, altin: 2050, xp: 420, inci: 0, inciKademe: 'korvet', gulleIkmal: 25, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.04 },
      armaDna: { govdeTip: 'pirate_storm', direkTip: '3egik', kat: 2, kesim: 'kalkan', yanKanat: 'ust', pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.20, kavis: 1.18 }
    },
    {
      kademe: 3, sv: 15, ad: 'Jaguar Reis', rol: 'sancak', tip: 'buyuk',
      maxHp: 6500, zirh: 13, bazHasar: 94, olcek: 1.38, altin: 16000, xp: 1500, inci: 0, inciKademe: 'amiral', gulleIkmal: 40, muhimmat: 'demir',
      yelken: { paketId: null, float: 0.04 },
      armaDna: { govdeTip: 'pirate_storm', direkTip: '4', kat: 2, kesim: 'kalkan', yanKanat: 'tam', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.30, kavis: 1.22 }
    }
  ]
};

// Yalnız istemcinin çizdiği görünüm (statlara etkisi yoktur)
export const KIZILBAS_GORUNUM = {
  ozelGemiler: ['kizil1', 'kizil2', 'kizil3'], // kademe sırasıyla → client/src/render/npcAileGemi.js
  gemiTipleri: ['kalyon', 'avci', 'elit'], // kademe sırasıyla → gemiTipleri.js
  glbBoya: { bitis: 'zirhli', govde: '#3a1414', guverte: '#4a281e', serit: '#d87a38', susleme: '#ffa45c' },
  koyuBoya: { id: 'kizilbas_koyu',  bitis: 'zirhli',  govde: '#1d0d0e', guverte: '#261414', serit: '#9e2620', susleme: '#d24438', direk: '#110909' },
  yelkenDesen: { temelRenk: '#8f2420', amblem: '#e8c474', amblem2: '#2a0909', desen: 'kurukafa', tohum: 703 },
  bayrakCiz(g) { // 128×64 tuval
    g.fillStyle = '#821212'; g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#e8c474'; g.lineWidth = 4; g.strokeRect(3, 3, 122, 58);
    g.strokeStyle = '#f2d488'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(40, 16); g.lineTo(76, 48); g.moveTo(76, 16); g.lineTo(40, 48); g.stroke();
    g.fillStyle = '#f2d488'; g.beginPath(); g.arc(58, 30, 10, 0, Math.PI * 2); g.fill();
  }
};
