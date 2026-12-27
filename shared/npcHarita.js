// Harita-Bazlı Bağımsız NPC Üretici (Her haritanın NPC sistemi ayrı tutulur!)
import { KORSAN_AILELERI } from './aileler.js';
import { HARITALAR } from './haritalar.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { SIS_KURTLARI_AILE, BAHARAT_AILE, KARA_FENER_AILE, YESIM_NOBET_AILE, BATIK_TAC_AILE, SANTORINI_FILO_AILE, RUH_FILO_AILE, RUH_BOSS_REF } from './npc/index.js';
import { MAP1_BOSS_REF } from './haritaCanlilik.js';

// Bu haritalarda NPC gemisi çıkmaz (çevrimdışı ve sunucu). Boş: her haritanın ailesi açık.
export const NPC_KAPALI_HARITALAR = [];

// Unutulmuşların Adası: [aile, kademe, x, z] — ilk dörder gemi kendi sularında, son ikişer gemi iki cephede
export const MAP1_BOLGE_R = 130;
export const MAP1_FILO = [
  ['lotus', 1, -690, 60], ['lotus', 2, -480, 240], ['lotus', 3, -300, 30], ['lotus', 4, -300, 30], ['lotus', 2, 210, 0], ['lotus', 3, 150, 270],
  ['kizilbas', 1, 480, 0], ['kizilbas', 2, 630, 240], ['kizilbas', 2, 390, 630], ['kizilbas', 3, 630, 240], ['kizilbas', 1, 210, 0], ['kizilbas', 2, 150, 270]
];
const CIN_HAT_YOLLARI = [
  [[60, -360], [60, -180], [60, -40], [60, -180]],
  [[-420, 150], [-330, -30], [-420, 150], [-340, 290]]
];
const ABIS_YERLERI = { zincirli: [[-300, 420], [-420, 20], [300, 480]], can: [[20, -350], [575, 75], [260, -580]], tac: [-260, -420] };

// Bir aile gemisinin tanımı: değerler aile dosyasındaki kademeden, yer ve davranış haritadan gelir
const aileGemisi = (aileId, id, kd, x, z, r, ek) => ({
  id, sv: kd.sv, ad: kd.ad, tip: kd.tip,
  maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
  altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
  gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
  aileId, kademe: kd.kademe,
  serbestGez: true, bolgeX: x, bolgeZ: z, bolgeR: r, bolgeOran: 1,
  dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 45,
  yenidenSn: 45, gizliDogus: true, ...ek
});
// Yerini bekleyen gemi: yalnız vurulunca karşılık verir. Sancak gemisi 12 dakikada bir döner
const BEKCI = { agresifGorus: 160, savunmaModu: true, hizCarpani: 0.7 };
const SANCAK = { agresifGorus: 170, savunmaModu: true, hizCarpani: 0.75, yenidenSn: 720 };
// Başa baş ağır gemi: yaklaşana ateş açar, 3 dakikada bir döner
const AGIR = { agresifGorus: 115, hizCarpani: 0.9, yenidenSn: 180 };

export function haritaNpcTanimlari(haritaId = 'map3') {
  if (NPC_KAPALI_HARITALAR.includes(haritaId)) return [];
  if (haritaId === 'cam') {
    // Niflheim Fiyordu · Sis Kurtları (12 gemi): 3 Sköll + Hati çifti, 3 Stav Muhafızı, 2 Garm, 1 Mánagarm.
    // Çiftler yaklaşana saldırır; Muhafızlar ve Mánagarm yalnız vurulunca karşılık verir. Liman önü boştur.
    const [skoll, hati, stav, managarm, garm] = SIS_KURTLARI_AILE.kademeler;
    const gemi = (...a) => aileGemisi('sis_kurtlari', ...a);
    // Sköll ve Hati art arda durur: sıra numarası (ph) ikisini ters yönden dolandırır
    const kurtlar = [[-270, 30], [240, -120], [360, 480]].flatMap(([x, z], j) => {
      const ek = { agresifGorus: 125, hizCarpani: 0.9, cift: j + 1, vurKac: true };
      return [gemi(`cam_skoll_${j}`, skoll, x, z, 110, { ...ek, ciftOnder: true }), gemi(`cam_hati_${j}`, hati, x, z, 110, ek)];
    });
    const muhafizlar = [[390, -420], [-540, 60], [-390, 570]].map(([x, z], j) =>
      gemi(`cam_stav_${j}`, stav, x, z, 90, BEKCI));
    return [...kurtlar, ...muhafizlar, ...[[720, -120], [0, 720]].map(([x, z], j) => gemi(`cam_garm_${j}`, garm, x, z, 100, AGIR)),
      gemi('cam_managarm', managarm, -300, -420, 140, SANCAK)];
  }

  if (haritaId === 'baharat') {
    // Baharat Denizi · Altın Mevsim Kervanı (13 gemi): 2 kervan (Bağla + 2 Sambuk), 4 Gurab, 2 Simurg, 1 Süheyl.
    // Kervan yolunda gezer; biri vurulunca Bağla kaçar, Sambuklar araya girer. Gurablar geçidine yaklaşana saldırır.
    const [sambuk, bagla, gurab, suheyl, simurg] = BAHARAT_AILE.kademeler;
    const gemi = (...a) => aileGemisi('altin_kervan', ...a);
    const kervanlar = [
      [[-150, 300], [90, 150], [450, -210], [90, 150]],
      [[-360, 120], [-390, -170], [-380, -530], [-370, -730], [-50, -740], [-370, -730], [-380, -530], [-390, -170]]
    ].flatMap((rota, j) => {
      const [x, z] = rota[0], ek = { cift: j + 1, rota, seyirHiz: 9, savunmaModu: true, yardim: true, agresifGorus: 160 };
      return [gemi(`baharat_bagla_${j}`, bagla, x, z, 60, { ...ek, ciftOnder: true, hizCarpani: 1.1, yenidenSn: 90 }),
        ...[-1, 1].map((yon, i) => gemi(`baharat_sambuk_${j}${i}`, sambuk, x, z, 60, { ...ek, saf: [12, yon * 46], hizCarpani: 0.95 }))];
    });
    const gurablar = [[450, -210], [660, -390], [150, -150], [-660, 240]].map(([x, z], j) =>
      gemi(`baharat_gurab_${j}`, gurab, x, z, 80, { agresifGorus: 105, hizCarpani: 0.75 }));
    return [...kervanlar, ...gurablar, ...[[-450, 720], [390, -720]].map(([x, z], j) => gemi(`baharat_simurg_${j}`, simurg, x, z, 100, AGIR)), gemi('baharat_suheyl', suheyl, 570, 330, 120, SANCAK)];
  }

  if (haritaId === 'karayip') {
    // Fırtına Kıyısı · Kara Fener Kardeşliği (14 gemi): 3 tuzak (Yaralı Brik + 2 Siren Şalopası), 2 Enkaz Kalyonu, 2 Karibdis, 1 Son Işık.
    // Brik'e ateş edilince feneri kızarır, 2 sn sonra uzakta bekleyen Sirenler gelir.
    const [brik, siren, enkaz, sonIsik, karibdis] = KARA_FENER_AILE.kademeler;
    const gemi = (...a) => aileGemisi('kara_fener', ...a);
    const tuzaklar = [[120, -210], [510, 210], [-540, 180]].flatMap(([x, z], j) => {
      const ek = { cift: j + 1, savunmaModu: true, yardim: true, agresifGorus: 160 };
      return [gemi(`karayip_brik_${j}`, brik, x, z, 60, { ...ek, ciftOnder: true, hizCarpani: 0.5 }),
        ...[0, 1].map(i => gemi(`karayip_siren_${j}${i}`, siren, x, z, 130, { ...ek, esUzak: 110, yardimGecikme: 2, seyirHiz: 10, hizCarpani: 1.25, dogusMinR: 70, dogusMaxR: 130 }))];
    });
    const kalyonlar = [[-150, -750], [-30, 600]].map(([x, z], j) =>
      gemi(`karayip_enkaz_${j}`, enkaz, x, z, 90, { agresifGorus: 110, hizCarpani: 0.7 }));
    return [...tuzaklar, ...kalyonlar, ...[[720, -450], [-720, 720]].map(([x, z], j) => gemi(`karayip_karibdis_${j}`, karibdis, x, z, 100, AGIR)), gemi('karayip_sonisik', sonIsik, -420, -330, 120, SANCAK)];
  }

  if (haritaId === 'endulus') {
    // Endülüs Kıyıları · Santorini Beyaz Filosu'nun batı kolu, sayılar aynı (12 gemi): 4 Gözcü + 4 Fırkateyn ticaret yollarında, 3 Kalyon dış sularda, 1 Talos.
    // Gözcü ve Fırkateyn yalnız vurulunca karşılık verir; Kalyon yaklaşana ateş açar. Liman önü boştur.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`endulus_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[-110, 120], [-520, 740], [150, 480], [-100, 760]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[180, -340], [560, 90], [-240, -250], [330, -150]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[-330, -760], [-650, 430], [700, -100]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('endulus_talos', talos, 560, -700, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'avustralya') {
    // Avustralya · Kızıl Mercan Denizi (12 gemi): 4 Gözcü + 4 Fırkateyn merkez ve resif koridorlarında, 3 Kalyon dış sularda, 1 Talos.
    // Gözcü ve Fırkateyn yalnız vurulunca karşılık verir; Kalyon yaklaşana ateş açar. Liman önü boştur.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`avustralya_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[-80, -50], [120, -260], [-240, 60], [320, 40]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[120, 380], [-360, 310], [450, -210], [360, 490]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[760, -520], [-740, 650], [760, 620]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('avustralya_talos', talos, 140, -110, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'misir') {
    // Mısır · Altın Delta (12 gemi · geçici Santorini Beyaz Filosu, aynı can/hasar/ödül): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`misir_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[-700, -280], [-380, -150], [-180, -730], [-110, 60]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[210, -190], [380, -730], [160, 260], [-180, 450]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[740, -570], [-460, 780], [500, 480]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('misir_talos', talos, 130, 750, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'japonya') {
    // Japonya · Kiraz Denizi (12 gemi · geçici Santorini Beyaz Filosu, endulus ile aynı can/hasar/ödül/hız): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`japonya_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[150, -670], [-300, -780], [150, -30], [-500, -90]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[-160, 100], [-790, -510], [-450, 270], [750, -580]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[300, 470], [-800, 360], [210, 800]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('japonya_talos', talos, -690, 710, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'afrika') {
    // Batı Afrika · Baobab Kıyısı (12 gemi · geçici Santorini Beyaz Filosu, aynı can/hasar/ödül): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`afrika_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[200, -410], [600, -740], [440, 140], [-100, -760]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[-320, -160], [-40, 280], [760, 490], [-680, -670]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[550, 790], [20, 780], [-710, 250]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('afrika_talos', talos, -490, 710, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'sibirya') {
    // Sibirya · Buz Kapısı Denizi (12 gemi · geçici Santorini Beyaz Filosu, aynı can/hasar/ödül): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`sibirya_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[660, 800], [100, 490], [480, 240], [790, 420]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[-20, 140], [580, -250], [110, -250], [-420, 0]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[-650, 770], [-780, 280], [-560, -370]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('sibirya_talos', talos, 450, -800, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'kanada') {
    // Kanada · Akçaağaç Kıyısı (12 gemi · geçici Santorini Beyaz Filosu, aynı can/hasar/ödül): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`kanada_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[410, -790], [780, -800], [370, 170], [760, 100]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[-310, -200], [-130, 200], [600, 480], [110, 510]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[-740, -620], [-560, 220], [-740, -180]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('kanada_talos', talos, -630, 620, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'muson') {
    // Muson Adaları (12 gemi · geçici Santorini Beyaz Filosu, aynı can/hasar/ödül): 4 Gözcü + 4 Fırkateyn + 3 Kalyon + 1 Talos.
    const [gozcu, firkateyn, kalyon, talos] = SANTORINI_FILO_AILE.kademeler;
    const gemi = (...a) => aileGemisi('santorini_filo', ...a);
    const dizi = (ad, kd, yerler, r, ek) => yerler.map(([x, z], j) => gemi(`muson_${ad}_${j}`, kd, x, z, r, ek));
    return [
      ...dizi('gozcu', gozcu, [[-790, -80], [-250, -260], [-390, -600], [-790, -600]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.88 }),
      ...dizi('firkateyn', firkateyn, [[-230, 180], [-680, 330], [40, -100], [-260, 640]], 110, { savunmaModu: true, agresifGorus: 160, hizCarpani: 0.9 }),
      ...dizi('kalyon', kalyon, [[430, 30], [470, -570], [190, 660]], 100, { agresifGorus: 118, hizCarpani: 0.92 }),
      gemi('muson_talos', talos, 540, 660, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 })
    ];
  }

  if (haritaId === 'cin') {
    // Penglai Adaları · Yeşim Nöbet Donanması (12 gemi): 2 üçlü hat (Jiao Cunku), 3 Bixi Kulesi, 2 Kunpeng, 1 Deniz Turnası.
    // Üçlü hat tek sıra gezer; önderin davulundan 1,5 sn sonra üçü aynı anda ateş eder.
    const [jiao, bixi, turna, kunpeng] = YESIM_NOBET_AILE.kademeler;
    const gemi = (...a) => aileGemisi('yesim_nobet', ...a);
    const hatlar = CIN_HAT_YOLLARI.flatMap((rota, j) => [0, 1, 2].map(i => gemi(`cin_jiao_${j}${i}`, jiao, ...rota[0], 90, {
      cift: j + 1, ciftOnder: i === 0, rota, saf: i ? [i * 50, 0] : undefined, seyirHiz: 9.5, ortakSalvo: true, yardim: true, agresifGorus: 125, hizCarpani: 0.85
    })));
    const kuleler = [[330, -330], [-240, 630], [450, -30]].map(([x, z], j) => gemi(`cin_bixi_${j}`, bixi, x, z, 80, BEKCI));
    return [...hatlar, ...kuleler, ...[[-390, -720], [-720, 570]].map(([x, z], j) => gemi(`cin_kunpeng_${j}`, kunpeng, x, z, 100, AGIR)), gemi('cin_turna', turna, 240, 480, 120, SANCAK)];
  }

  if (haritaId === 'abis') {
    // Abisin Laneti · Batık Taç Muhafızları (12 gemi): 3 Zincirli çifti, 3 Batık Çan, 2 Batık Taht, 1 Yarım Taç. Harita bu dala gelince kendiliğinden açılır.
    const [zincirli, can, tac, taht] = BATIK_TAC_AILE.kademeler;
    const gemi = (...a) => aileGemisi('batik_tac', ...a);
    const ciftler = ABIS_YERLERI.zincirli.flatMap(([x, z], j) => [0, 1].map(i => gemi(`abis_zincirli_${j}${i}`, zincirli, x, z, 100, {
      cift: j + 1, ciftOnder: i === 0, yardim: true, agresifGorus: 125, hizCarpani: 0.9
    })));
    return [...ciftler, ...ABIS_YERLERI.can.map(([x, z], j) => gemi(`abis_can_${j}`, can, x, z, 80, BEKCI)), ...[[720, -720], [-720, 330]].map(([x, z], j) => gemi(`abis_taht_${j}`, taht, x, z, 100, AGIR)),
      gemi('abis_yarimtac', tac, ...ABIS_YERLERI.tac, 110, SANCAK)];
  }

  if (haritaId === 'ruh') {
    // Ruh Ağacı Koyu: 6 × B1 Abis Hayaleti (7.600 HP · 30 sn doğuş · 110 sn dalış) + 2 × A1 Obsidyen Ruh Muhafızı (18.500 HP · 2.5 dk doğuş)
    const b1 = RUH_FILO_AILE.kademeler[0];
    const a1 = RUH_FILO_AILE.kademeler[1];
    const b1Sektorler = [
      [-165,  -85, 200], // Kuzeybatı abis boğazı
      [ 175,  -95, 200], // Kuzeydoğu salkım geçidi
      [-115,  145, 210], // Güneybatı Kafatası - Kristal koridoru
      [ 125,  150, 210], // Güneydoğu açık sular
      [-455, -245, 210], // Batı dış uçurum açıkları
      [ 455, -235, 210]  // Doğu dış uçurum açıkları
    ];
    const a1Sektorler = [
      [   5,   45, 220], // Merkez Abis Çemberi (Ana Ağaç önü)
      [   0,  310, 225]  // Güney Kristal Boğazı
    ];
    const b1Liste = b1Sektorler.map(([sx, sz, sr], j) => ({
      id: `ruh_b1_${j}`,
      sv: b1.sv, ad: b1.ad, tip: b1.tip, stilId: b1.stilId,
      maxHp: b1.maxHp, zirh: b1.zirh, bazHasar: b1.bazHasar, olcek: b1.olcek,
      altin: b1.altin, xp: b1.xp, inci: b1.inci, inciSans: b1.inciSans, inciKademe: b1.inciKademe,
      ruhKristalMin: b1.ruhKristalMin, ruhKristalMax: b1.ruhKristalMax,
      yenidenSn: b1.yenidenSn, dalisSureSn: b1.dalisSureSn,
      gulleIkmal: b1.gulleIkmal, muhimmat: b1.muhimmat,
      aileId: 'ruh_filo', kademe: 1,
      serbestGez: true, agresifGorus: 165,
      bolgeX: sx, bolgeZ: sz, bolgeR: sr,
      dogusX: sx, dogusZ: sz, dogusMinR: 15, dogusMaxR: 65
    }));
    const a1Liste = a1Sektorler.map(([sx, sz, sr], j) => ({
      id: `ruh_a1_${j}`,
      sv: a1.sv, ad: a1.ad, tip: a1.tip, stilId: a1.stilId,
      maxHp: a1.maxHp, zirh: a1.zirh, bazHasar: a1.bazHasar, olcek: a1.olcek,
      altin: a1.altin, xp: a1.xp, inci: a1.inci, inciSans: a1.inciSans, inciKademe: a1.inciKademe,
      ruhKristalMin: a1.ruhKristalMin, ruhKristalMax: a1.ruhKristalMax,
      yenidenSn: a1.yenidenSn, dalisSureSn: 0,
      gulleIkmal: a1.gulleIkmal, muhimmat: a1.muhimmat,
      aileId: 'ruh_filo', kademe: 2,
      serbestGez: true, agresifGorus: 175,
      bolgeX: sx, bolgeZ: sz, bolgeR: sr,
      dogusX: sx, dogusZ: sz, dogusMinR: 15, dogusMaxR: 60
    }));
    return [...b1Liste, ...a1Liste, { ...RUH_BOSS_REF, offlineOnly: true }];
  }

  if (haritaId === 'map3') {
    // Map 3 (Santorini & Ege Suları): 3 kademeli adım adım zorluk kuşağı (5 Liman Önü · 5 Orta Boğaz · 4 Dış Kenar + 1 Talos = 15 gemi)
    const [kd1, kd2, kd3, talos] = SANTORINI_FILO_AILE.kademeler;
    const kusakPlan = [
      {
        kd: kd1, prefix: 'm3_gozcu', hizCarpani: 0.88,
        kusak: { kusakTip: 'yakin', kusakMerkezX: -210, kusakMerkezZ: -315, kusakMaxR: 398, kusakKenarMax: 623 },
        sektorler: [
          [-435, -278, 248], // Liman güneybatı önü
          [-278, -233, 248], // Tam liman ağzı önü
          [ -83, -345, 263], // Liman güneydoğu önü
          [  23, -548, 263], // Liman doğusu — İkiz Değirmen geçidi
          [-218,  -60, 278]  // İç Kaldera güneybatı önü
        ]
      },
      {
        kd: kd2, prefix: 'm3_firkateyn', hizCarpani: 0.90,
        kusak: { kusakTip: 'orta', kusakMerkezX: -273, kusakMerkezZ: -520, kusakMinR: 465, kusakMaxR: 1080, kusakKenarMax: 683 },
        sektorler: [
          [ 353, -495, 323], // Kuzeydoğu İkiz Değirmen – Zeytinlik boğazı
          [ 323, -210, 330], // Doğu Zeytinlik – Mavi Boğaz iç kanalı
          [-278,  165, 330], // Merkez-Batı Hisar – Şapel kanalı
          [-323,  398, 330], // Güneybatı Hisar – Amfitiyatro boğazı
          [ 165,  390, 338]  // Güneydoğu Şapel – Fener – Mağara kanalı
        ]
      },
      {
        kd: kd3, prefix: 'm3_kalyon', hizCarpani: 0.92,
        kusak: { kusakTip: 'kenar', kusakMerkezX: -273, kusakMerkezZ: -520, kusakMinR: 510, kusakKenarMin: 548 },
        sektorler: [
          [-788, -120, 360], // Batı dış kenar (Değirmen – Hisar açıkları)
          [-263,  773, 360], // Güney-Batı kenar (Amfitiyatro – Fener sınırı)
          [ 765,  270, 368], // Doğu dış kenar (Mavi Boğaz – Mağara açıkları)
          [ 713, -585, 368]  // Kuzeydoğu dış kenar (Zeytinlik kuzeydoğu sınırı)
        ]
      }
    ];
    const santoriniGemileri = kusakPlan.flatMap(({ kd, prefix, hizCarpani, kusak, sektorler }) =>
      sektorler.map(([sx, sz, sr], j) => ({
        id: `${prefix}_${j}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
        gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
        aileId: 'santorini_filo', kademe: kd.kademe,
        // Dış kuşaktaki Kalyonlar yaklaşan gemiye ateş açar; gözcü ve fırkateynler yalnız vurulunca karşılık verir
        serbestGez: true, dogalSeyir: true, agresifGorus: kd.kademe >= 3 ? 118 : 160,
        hizCarpani, savunmaModu: kd.kademe < 3,
        ...kusak,
        bolgeX: sx, bolgeZ: sz, bolgeR: sr,
        dogusX: sx, dogusZ: sz,
        dogusMinR: 10, dogusMaxR: 48
      }))
    );
    // Map 3 (Santorini) Dünya Boss'u: Amaterasu (0/25 NPC batırılınca sahneye iner — başlangıçta gizli/ölü başlar)
    return [...santoriniGemileri, aileGemisi('santorini_filo', 'm3_talos', talos, -720, 300, 100, { ...AGIR, savunmaModu: true, agresifGorus: 160 }), { ...MAP1_BOSS_REF, offlineOnly: true }];
  }

  if (haritaId === 'map2') {
    // Donmuş Kuzey (12 gemi): 3 Ayaz Akıncısı çifti + tek gezen 4 Fiyort Muhafızı ve 2 Ymir; bütün denize yayılır
    const [akinci, muhafiz, ymir] = KUZEY_FILO_AILE.kademeler;
    const gemi = (id, kd, x, z, r, ek) => aileGemisi('kuzey_filo', id, kd, x, z, r, { agresifGorus: 165, bolgeOran: undefined, dogusMaxR: 60, ...ek });
    return [
      ...[[210, -150], [-450, 30], [270, 600]].flatMap(([x, z], j) => [
        gemi(`m2_akinci_${j}a`, akinci, x, z, 210, { cift: j + 1, ciftOnder: true }), gemi(`m2_akinci_${j}b`, akinci, x, z, 210, { cift: j + 1 })
      ]),
      ...[[480, -600], [-480, -270], [660, 210], [-30, 720]].map(([x, z], j) => gemi(`m2_muhafiz_${j}`, muhafiz, x, z, 220)),
      ...[[720, -240], [-480, 720]].map(([x, z], j) => gemi(`m2_ymir_${j}`, ymir, x, z, 100, { ...AGIR, agresifGorus: 130 }))
    ];
  }

  // Unutulmuşların Adası (12 gemi): Kara Lotus batıda, Kızılbaşlar doğuda; iki cephede karşı karşıya. Çevrimiçi filoyu aynı tabloyla sunucu kurar
  return MAP1_FILO.map(([aileId, kademe, x, z], i) => {
    const aile = KORSAN_AILELERI.find(a => a.id === aileId), kd = aile.kademeler[kademe - 1];
    return aileGemisi(aileId, `offline_${aileId}_${i}`, kd, x, z, MAP1_BOLGE_R, {
      offlineOnly: true, agresifGorus: 118, bolgeOran: 0.9,
      evX: aile.merkezX, evZ: aile.merkezZ,
      minMenzil: aile.devriyeMinR, maxMenzil: aile.devriyeMaxR, takipMax: aile.takipMaxR
    });
  });
}
