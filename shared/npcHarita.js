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
    // 4 dış karlı ada çevresinde & çevre koridorlarında serbest & agresif gezen 2 + 2 + 2 + 2 = 8 gemi (toplam 18 NPC!)
    for (let i = 1; i <= 4 && i < adalar.length; i++) {
      const [ax, az, ar] = adalar[i];
      for (let j = 0; j < 2; j++) {
        const kd = kademeler[j === 0 ? 1 : 2];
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

  // Map 1: 3 Korsan Ailesi (mevcut yapı korunur)
  return KORSAN_AILELERI.flatMap(aile => {
    const k1 = aile.kademeler[0];
    return [0, 1].map(i => ({
      id: `offline_${aile.id}_${i}`,
      sv: k1.sv, ad: k1.ad, tip: k1.tip,
      aileId: aile.id, kademe: 1,
      maxHp: k1.maxHp, zirh: k1.zirh || 0, bazHasar: k1.bazHasar, olcek: k1.olcek,
      altin: k1.altin, xp: k1.xp, inci: k1.inci || 0, inciKademe: k1.inciKademe || 'yok',
      gulleIkmal: k1.gulleIkmal || 12, muhimmat: k1.muhimmat || 'demir',
      offlineOnly: true,
      dogusX: aile.merkezX, dogusZ: aile.merkezZ,
      dogusMinR: Math.max(54, aile.devriyeMinR - 6), dogusMaxR: aile.devriyeMinR + 18,
      evX: aile.merkezX, evZ: aile.merkezZ,
      minMenzil: aile.devriyeMinR, maxMenzil: aile.devriyeMaxR, takipMax: aile.takipMaxR
    }));
  });
}
