// Harita-Bazlı Bağımsız NPC Üretici (Her haritanın NPC sistemi ayrı tutulur!)
import { KORSAN_AILELERI } from './aileler.js';
import { HARITALAR } from './haritalar.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';

export function haritaNpcTanimlari(haritaId = 'map1') {
  if (haritaId === 'map2') {
    const adalar = HARITALAR.map2.adalar;
    const kademeler = KUZEY_FILO_AILE.kademeler;
    const liste = [];
    // Map 2'nin 1.200m × 1.200m karesine doğal yayılan 10 açık deniz/köşe/boğaz devriyesi (ortada toplanmaz!)
    const acikSektorler = [
      [-430, -350, 220], // Kuzeybatı fiyort açığı
      [-460,  150, 220], // Batı-güney açıkları
      [-230,  465, 220], // Güneybatı geçidi
      [   0,  450, 230], // Güney geçidi açıkları
      [ 230,  465, 220], // Güneydoğu açıkları
      [ 465,  185, 220], // Doğu-güney boğazı
      [ 455, -130, 220], // Doğu-kuzey boğazı
      [ 260, -455, 210], // Kuzeydoğu suları
      [-190,  110, 230], // Batı orta boğaz
      [ 195,   95, 230]  // Doğu orta boğaz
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
        const dx = Math.max(-555, Math.min(555, ax + Math.cos(aci) * (ar + 72)));
        const dz = Math.max(-555, Math.min(555, az + Math.sin(aci) * (ar + 72)));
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
    [  75, -365, 210], [ 430, -195, 200], [-185, -225, 190], [-155,  -40, 200],
    [ 105,  -20, 210], [ 390,  -70, 200], [-260,  200, 210], [ 110,  215, 200],
    [ 150,  445, 200], [-255,  440, 200]
  ];
  return KORSAN_AILELERI.flatMap((aile, aIdx) => {
    const kList = [0, 1, Math.min(2, aile.kademeler.length - 1), aile.kademeler.length - 1];
    return kList.map((kdIdx, i) => {
      const kd = aile.kademeler[kdIdx];
      const [sx, sz, sr] = map1Sektorler[(i * 2 + aIdx) % map1Sektorler.length];
      const kizilbasLiman = aile.id === 'kizilbas' && Number.isFinite(aile.limanX) && Number.isFinite(aile.limanZ);
      return {
        id: `offline_${aile.id}_${i}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        aileId: aile.id, kademe: kd.kademe || (kdIdx + 1),
        maxHp: kd.maxHp, zirh: kd.zirh || 0, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci || 0, inciKademe: kd.inciKademe || 'yok',
        gulleIkmal: kd.gulleIkmal || 12, muhimmat: kd.muhimmat || 'demir',
        offlineOnly: true,
        serbestGez: true, agresifGorus: 118, bolgeOran: 0.52,
        bolgeX: kizilbasLiman ? aile.merkezX : sx, bolgeZ: kizilbasLiman ? aile.merkezZ : sz, bolgeR: kizilbasLiman ? 240 : sr,
        dogusX: kizilbasLiman ? aile.limanX : sx, dogusZ: kizilbasLiman ? aile.limanZ : sz, dogusMinR: kizilbasLiman ? 6 : 12, dogusMaxR: kizilbasLiman ? 26 : 48,
        evX: aile.merkezX, evZ: aile.merkezZ,
        minMenzil: aile.devriyeMinR, maxMenzil: aile.devriyeMaxR, takipMax: aile.takipMaxR
      };
    });
  });
}
