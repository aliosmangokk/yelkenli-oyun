// Harita-Bazlı Bağımsız NPC Üretici (Her haritanın NPC sistemi ayrı tutulur!)
import { KORSAN_AILELERI } from './aileler.js';
import { HARITALAR } from './haritalar.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';

export function haritaNpcTanimlari(haritaId = 'map1') {
  if (haritaId === 'map2') {
    const adalar = HARITALAR.map2.adalar;
    const kademeler = KUZEY_FILO_AILE.kademeler;
    const liste = [];
    // 10 açık deniz devriyesi (tüm 1.200m × 1.200m kare haritada serbest gezer, görüş alanına girince agresif ateş eder!)
    for (let j = 0; j < 10; j++) {
      const kd = kademeler[j % 2];
      const aci = (j / 10) * Math.PI * 2 + 0.18;
      const r = 135 + (j % 3) * 120;
      liste.push({
        id: `m2_acik_${j}`,
        sv: kd.sv, ad: kd.ad, tip: kd.tip,
        maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
        altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
        gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
        aileId: 'kuzey_filo', kademe: kd.kademe,
        serbestGez: true, agresifGorus: 160,
        dogusX: Math.max(-560, Math.min(560, Math.cos(aci) * r)),
        dogusZ: Math.max(-560, Math.min(560, Math.sin(aci) * r)),
        dogusMinR: 20, dogusMaxR: 60
      });
    }
    // 4 karlı ada çevresinden doğup tüm haritada serbest & agresif gezen 2 + 2 + 2 + 2 = 8 gemi (toplam 18 NPC!)
    for (let i = 1; i <= 4 && i < adalar.length; i++) {
      const [ax, az, ar] = adalar[i];
      for (let j = 0; j < 2; j++) {
        const kd = kademeler[j === 0 ? 1 : 2];
        const aci = j * Math.PI + i * 0.7;
        liste.push({
          id: `m2_ada${i}_${j}`,
          sv: kd.sv, ad: kd.ad, tip: kd.tip,
          maxHp: kd.maxHp, zirh: kd.zirh, bazHasar: kd.bazHasar, olcek: kd.olcek,
          altin: kd.altin, xp: kd.xp, inci: kd.inci, inciKademe: kd.inciKademe,
          gulleIkmal: kd.gulleIkmal, muhimmat: kd.muhimmat,
          aileId: 'kuzey_filo', kademe: kd.kademe,
          serbestGez: true, agresifGorus: 165,
          dogusX: Math.max(-560, Math.min(560, ax + Math.cos(aci) * (ar + 68))),
          dogusZ: Math.max(-560, Math.min(560, az + Math.sin(aci) * (ar + 68))),
          dogusMinR: 20, dogusMaxR: 65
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
