// Harita-Bazlı Bağımsız NPC Üretici (Her haritanın NPC sistemi ayrı tutulur!)
import { KORSAN_AILELERI } from './aileler.js';
import { HARITALAR } from './haritalar.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { SANTORINI_FILO_AILE, RUH_FILO_AILE, RUH_BOSS_REF } from './npc/index.js';
import { MAP1_BOSS_REF } from './haritaCanlilik.js';

// Bu haritalarda NPC gemisi çıkmaz (çevrimdışı ve sunucu). Kullanıcı kararı 2026-12-26: Unutulmuşların Adası'nın NPC'leri
// yeniden ayarlanana kadar kapalı. Geri açmak için 'map1'i listeden sil.
export const NPC_KAPALI_HARITALAR = ['map1'];

export function haritaNpcTanimlari(haritaId = 'map3') {
  if (NPC_KAPALI_HARITALAR.includes(haritaId)) return [];
  if (haritaId === 'cam') {
    // Niflheim Fiyordu: liman önünde (güvenli bölgenin hemen dışında) birkaç gemi; vurulmadan saldırmaz
    // 4. durak: buzul gemileri Unutulmuşların Adası hanedanlarından güçlüdür
    const [ayaz, muhafiz] = KUZEY_FILO_AILE.kademeler;
    const kd1 = { ...ayaz, sv: 10, ad: 'Niflheim Sis Devriyesi', maxHp: 1100, zirh: 9, bazHasar: 74, altin: 3000, xp: 620 };
    const kd2 = { ...muhafiz, sv: 11, ad: 'Niflheim Muhafızı', maxHp: 1450, zirh: 11, bazHasar: 86, altin: 4300, xp: 860 };
    return [[kd1, -40, 250], [kd1, 62, 262], [kd1, 165, 248], [kd2, -55, 342], [kd2, 75, 335]].map(([kd, x, z], j) => ({
      id: `cam_${j}`,
      sv: kd.sv, ad: kd.ad, tip: kd.tip,
      maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
      altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
      gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
      aileId: 'kuzey_filo', kademe: kd.kademe,
      serbestGez: true, agresifGorus: 160, savunmaModu: true, hizCarpani: 0.6,
      yenidenSn: 15,
      bolgeX: x, bolgeZ: z, bolgeR: 20, bolgeOran: 1, // liman önünden ayrılmaz
      dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 20
    }));
  }

  if (haritaId === 'baharat') {
    // Baharat Denizi: Santorini filosunun aynı kademeleri. Kolaydan zora: liman önü → fenerin çevresi → Hürmüz boğazı; vurulmadan saldırmaz
    const [kd1, kd2, kd3] = SANTORINI_FILO_AILE.kademeler;
    return [
      [kd1, 'Kervan Gözcüsü', -90, 400, 45], [kd1, 'Kervan Gözcüsü', -70, 235, 45], [kd1, 'Kervan Gözcüsü', -440, 120, 40],
      [kd2, 'Kervan Fırkateyni', 200, 75, 60], [kd2, 'Kervan Fırkateyni', -70, -60, 60], [kd2, 'Kervan Fırkateyni', 215, 470, 40],
      [kd3, 'Kervan Kalyonu', 410, -400, 45], [kd3, 'Kervan Kalyonu', 40, -300, 60]
    ].map(([kd, ad, x, z, r], j) => ({
      id: `baharat_${j}`,
      sv: kd.sv, ad, tip: kd.tip,
      maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
      altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
      gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
      aileId: 'santorini_filo', kademe: kd.kademe,
      serbestGez: true, agresifGorus: 160, savunmaModu: true, hizCarpani: 0.6,
      yenidenSn: 15,
      bolgeX: x, bolgeZ: z, bolgeR: r, bolgeOran: 1,
      dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 20
    }));
  }

  if (haritaId === 'karayip') {
    // Fırtına Kıyısı: Santorini filosunun aynı kademeleri, kendi adlarıyla; vurulmadan saldırmaz
    const [kd1, kd2, kd3] = SANTORINI_FILO_AILE.kademeler;
    return [
      [kd1, 'Fırtına Gözcüsü', 210, -400, 45], [kd1, 'Fırtına Gözcüsü', 440, -190, 50], [kd1, 'Fırtına Gözcüsü', 110, -90, 45],
      [kd2, 'Fırtına Fırkateyni', 20, 110, 60], [kd2, 'Fırtına Fırkateyni', 320, 120, 60], [kd2, 'Fırtına Fırkateyni', -190, 140, 45],
      [kd3, 'Fırtına Kalyonu', -330, -400, 45], [kd3, 'Fırtına Kalyonu', -560, 190, 45]
    ].map(([kd, ad, x, z, r], j) => ({
      id: `karayip_${j}`,
      sv: kd.sv, ad, tip: kd.tip,
      maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
      altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
      gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
      aileId: 'santorini_filo', kademe: kd.kademe,
      serbestGez: true, agresifGorus: 160, savunmaModu: true, hizCarpani: 0.6,
      yenidenSn: 15,
      bolgeX: x, bolgeZ: z, bolgeR: r, bolgeOran: 1,
      dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 20
    }));
  }

  if (haritaId === 'cin') {
    // Penglai Adaları: Santorini filosunun aynı kademeleri, kendi adlarıyla; vurulmadan saldırmaz
    const [kd1, kd2, kd3] = SANTORINI_FILO_AILE.kademeler;
    return [
      [kd1, 'Sis Gözcüsü', -150, -400, 45], [kd1, 'Sis Gözcüsü', -330, -130, 50], [kd1, 'Sis Gözcüsü', 60, -40, 45],
      [kd2, 'Sis Fırkateyni', 60, -180, 60], [kd2, 'Sis Fırkateyni', 260, 170, 40], [kd2, 'Sis Fırkateyni', -200, 420, 40],
      [kd3, 'Sis Kalyonu', 420, -300, 45], [kd3, 'Sis Kalyonu', 340, 600, 45]
    ].map(([kd, ad, x, z, r], j) => ({
      id: `cin_${j}`,
      sv: kd.sv, ad, tip: kd.tip,
      maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
      altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
      gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
      aileId: 'santorini_filo', kademe: kd.kademe,
      serbestGez: true, agresifGorus: 160, savunmaModu: true, hizCarpani: 0.6,
      yenidenSn: 15,
      bolgeX: x, bolgeZ: z, bolgeR: r, bolgeOran: 1,
      dogusX: x, dogusZ: z, dogusMinR: 0, dogusMaxR: 20
    }));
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
    // Map 3 (Santorini & Ege Suları): 3 kademeli adım adım zorluk kuşağı (6 Liman Önü · 6 Orta Boğaz · 6 Dış Kenar = 18 gemi)
    const [kd1, kd2, kd3] = SANTORINI_FILO_AILE.kademeler;
    const kusakPlan = [
      {
        kd: kd1, prefix: 'm3_gozcu', hizCarpani: 0.88,
        kusak: { kusakTip: 'yakin', kusakMerkezX: -210, kusakMerkezZ: -315, kusakMaxR: 398, kusakKenarMax: 623 },
        sektorler: [
          [-435, -278, 248], // Liman güneybatı önü
          [-278, -233, 248], // Tam liman ağzı önü
          [ -83, -345, 263], // Liman güneydoğu önü
          [  23, -548, 263], // Liman doğusu — İkiz Değirmen geçidi
          [-218,  -60, 278], // İç Kaldera güneybatı önü
          [  60, -165, 278]  // İç Kaldera güneydoğu önü
        ]
      },
      {
        kd: kd2, prefix: 'm3_firkateyn', hizCarpani: 0.90,
        kusak: { kusakTip: 'orta', kusakMerkezX: -273, kusakMerkezZ: -520, kusakMinR: 465, kusakMaxR: 1080, kusakKenarMax: 683 },
        sektorler: [
          [ 353, -495, 323], // Kuzeydoğu İkiz Değirmen – Zeytinlik boğazı
          [ 323, -210, 330], // Doğu Zeytinlik – Mavi Boğaz iç kanalı
          [ 255,   98, 338], // Merkez-Doğu Şapel – Mavi Boğaz açıkları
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
          [-743,  375, 360], // Güneybatı dış kenar (Hisar – Amfitiyatro açıkları)
          [-263,  773, 360], // Güney-Batı kenar (Amfitiyatro – Fener sınırı)
          [ 330,  765, 360], // Güney-Doğu kenar (Fener – Mağara sınırı)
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
    return [...santoriniGemileri, { ...MAP1_BOSS_REF, offlineOnly: true }];
  }

  if (haritaId === 'map2') {
    const adalar = HARITALAR.map2.adalar;
    const kademeler = KUZEY_FILO_AILE.kademeler;
    const liste = [];
    // Map 2'nin 1.800m × 1.800m karesine doğal yayılan 10 açık deniz/köşe/boğaz devriyesi (ortada toplanmaz!)
    const acikSektorler = [
      [-470, -455, 230], // Kuzeybatı buz boğazı
      [-420,  130, 230], // Batı açıkları
      [-450,  690, 220], // Güneybatı açıkları
      [  60,  745, 220], // Güney geçidi açıkları
      [ 500,  690, 220], // Güneydoğu açıkları
      [ 580,  255, 220], // Doğu-güney boğazı
      [ 540, -170, 230], // Doğu-kuzey boğazı
      [ 520, -640, 210], // Kuzeydoğu suları
      [-130, -190, 240], // Liman önü açıkları
      [ 150,   20, 240]  // Donmuş filonun doğu suları
    ];
    for (let j = 0; j < acikSektorler.length; j++) {
      const [sx, sz, sr] = acikSektorler[j];
      const kd = kademeler[j % 2];
      liste.push({
        id: `m2_acik_${j}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
        gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
        aileId: 'kuzey_filo', kademe: kd.kademe,
        serbestGez: true, agresifGorus: 165,
        bolgeX: sx, bolgeZ: sz, bolgeR: sr,
        dogusX: sx, dogusZ: sz,
        dogusMinR: 15, dogusMaxR: 75
      });
    }
    // 5 dış karlı ada çevresinde & çevre koridorlarında serbest & agresif gezen 5 × 2 = 10 gemi (toplam 20 NPC!)
    for (let i = 1; i <= 5 && i < adalar.length; i++) {
      const [ax, az, ar] = adalar[i];
      for (let j = 0; j < 2; j++) {
        const kd = kademeler[j % kademeler.length];
        const aci = j * Math.PI + i * 0.7;
        const dx = Math.max(-840, Math.min(840, ax + Math.cos(aci) * (ar + 72)));
        const dz = Math.max(-840, Math.min(840, az + Math.sin(aci) * (ar + 72)));
        liste.push({
          id: `m2_ada${i}_${j}`,
          sv: kd.sv, ad: kd.ad, tip: kd.tip,
          maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
          altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
          gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
          aileId: 'kuzey_filo', kademe: kd.kademe,
          serbestGez: true, agresifGorus: 165,
          bolgeX: Math.round(ax * 0.88), bolgeZ: Math.round(az * 0.88), bolgeR: 255,
          dogusX: dx, dogusZ: dz,
          dogusMinR: 18, dogusMaxR: 65
        });
      }
    }
    return liste;
  }

  // Map 1 (Unutulmuşların Adası): Yalnız Kara Lotus & Kara Kanlı Kızılbaşlar (tüm haritada toplanmadan yayılan filolar)
  const map1Sektorler = [
    [ 113, -548, 210], [ 645, -293, 200], [-278, -338, 190], [-233,  -60, 200],
    [ 158,  -30, 210], [ 585, -105, 200], [-390,  300, 210], [ 165,  323, 200],
    [ 225,  668, 200], [-383,  660, 200]
  ];
  const map1AileGemileri = KORSAN_AILELERI.flatMap((aile, aIdx) => {
    const kList = [0, 1, Math.min(2, aile.kademeler.length - 1), aile.kademeler.length - 1];
    return kList.map((kdIdx, i) => {
      const kd = aile.kademeler[kdIdx];
      const [sx, sz, sr] = map1Sektorler[(i * 2 + aIdx) % map1Sektorler.length];
      return {
        id: `offline_${aile.id}_${i}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        aileId: aile.id, kademe: kd.kademe || (kdIdx + 1),
        maxHp: kd.maxHp, zirh: kd.zirh || 0, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci || 0, inciKademe: kd.inciKademe || 'yok',
        gulleIkmal: kd.gulleIkmal || 12, muhimmat: kd.muhimmat || 'demir',
        offlineOnly: true,
        serbestGez: true, agresifGorus: 118, bolgeOran: 0.52,
        bolgeX: sx, bolgeZ: sz, bolgeR: sr,
        dogusX: sx, dogusZ: sz, dogusMinR: 12, dogusMaxR: 48,
        evX: aile.merkezX, evZ: aile.merkezZ,
        minMenzil: aile.devriyeMinR, maxMenzil: aile.devriyeMaxR, takipMax: aile.takipMaxR
      };
    });
  });
  return map1AileGemileri;
}
