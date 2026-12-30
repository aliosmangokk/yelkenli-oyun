// Filo Adası kuleleri: tek tür, dört seviye, sekiz sabit yer (Baharat Denizi · kod baharat).
// Sunucu ve istemci aynı tabloyu okur; seviye görselleri client/public/atolye_haritalar/map3/kule/.
import { HARITALAR } from './haritalar.js';

export const KULE_MAX_SEVIYE = 4;
export const KULE_MENZIL = 140;       // m
export const KULE_ATIS_SN = 2.6;      // iki salvo arası
export const KULE_ALARM_SN = 22;      // vurulduktan sonra ateşi sürdürdüğü süre
export const KULE_ALARM_MENZIL = 240; // bir kule vurulunca saldırganı gören bütün kuleler uyanır
export const KULE_YENIDEN_SN = 180;   // sahipsiz adada saldırı bu kadar kesilince yıkılan kuleler yeniden kurulur
export const KULE_ONARIM_ORAN = .01;  // savaş bitince saniyede toplam canın %1'i
export const KULE_VURUS_R = 10;       // m · gövde yarıçapı

export const KULE_SEVIYELERI = [
  { seviye: 1, maxHp: 8000, bazHasar: 40, zirh: 3, gulle: 1 },
  { seviye: 2, maxHp: 12000, bazHasar: 68, zirh: 5, gulle: 2 },
  { seviye: 3, maxHp: 17000, bazHasar: 92, zirh: 8, gulle: 2 },
  { seviye: 4, maxHp: 23000, bazHasar: 138, zirh: 12, gulle: 3 }
];
export const kuleSeviyesi = n => KULE_SEVIYELERI[Math.max(1, Math.min(KULE_MAX_SEVIYE, n || 1)) - 1];

// Ada resmindeki yerler: [soldan, üstten] (resme oranla), kulenin genişliği (m; ada boyutu değişirse aynı oranda ölçeklenir) ve açılış seviyesi
export const KULE_ADASI = { baharat: 15 };
const KULE_YERLERI = [
  [.3686, .0335, 18.3, 1], [.4976, .039, 16.5, 1],
  [.7226, .1281, 18.3, 2], [.1486, .3242, 22.2, 2],
  [.5602, .5093, 22.1, 3], [.8888, .4671, 21.8, 3],
  [.761, .5507, 22.9, 4], [.6326, .71, 24.1, 4]
];
// Kamera ekseninin deniz düzlemindeki izi (client/src/render/sahne.js · KAMERA_SAG / KAMERA_YUKARI)
const SX = -.9778024140774095, SZ = .20952908873087345, YX = -.17177950029416045, YZ = -.8016376680394156;
const DET = SX * YZ - SZ * YX;
export const KULE_ACILIS = KULE_YERLERI.map(y => y[3]); // sahipsiz adada kulelerin seviyesi

// Ada resminin [soldan, üstten] noktası → dünya konumu
export function adaNoktasi(haritaId, ix, iy) {
  const sira = KULE_ADASI[haritaId], harita = HARITALAR[haritaId];
  const [ax, az] = harita.adalar[sira], g = harita.adaGorsel[sira];
  const a = ((g.ayna ? 1 - ix : ix) - .5) * g.genislik, b = (.5 - iy) * g.genislik * g.boy / g.en;
  return { x: ax + (a * YZ - b * SZ) / DET, z: az + (b * SX - a * YX) / DET };
}

const yerler = new Map();
export function kuleYerleri(haritaId) {
  if (yerler.has(haritaId)) return yerler.get(haritaId);
  const sira = KULE_ADASI[haritaId], harita = HARITALAR[haritaId], liste = [];
  if (sira !== undefined && harita?.adalar?.[sira]) {
    KULE_YERLERI.forEach(([ix, iy, w, seviye], i) => liste.push({ id: `kule_${i + 1}`, ...adaNoktasi(haritaId, ix, iy), ix, iy, w, seviye }));
  }
  yerler.set(haritaId, liste);
  return liste;
}
// Çevrimiçi kimliğin sonunda sıra numarası olur (kule_3_17)
export const kuleYeri = (haritaId, id) => {
  const ad = /^kule_\d+/.exec(String(id))?.[0];
  return kuleYerleri(haritaId).find(y => y.id === ad) || null;
};

export const kuleSirasi = id => +(/^kule_(\d+)/.exec(String(id))?.[1] || 0) - 1;

export function kuleTanimlari(haritaId) {
  return kuleYerleri(haritaId).map(y => {
    const k = kuleSeviyesi(y.seviye);
    return {
      id: y.id, ad: 'Kule', tip: 'kule', kademe: k.seviye, sv: k.seviye, maxHp: k.maxHp, bazHasar: k.bazHasar, zirh: k.zirh, olcek: 1,
      savunmaModu: true, serbestGez: false, dogusX: y.x, dogusZ: y.z
    };
  });
}

// Gemi listesindeki kuleyi adanın ortak kaydındaki hâline getirir
export function kuleEsitle(s, k) {
  const ayakta = s.hp > 0;
  if (s.kademe !== k.seviye) kuleSeviyeAyarla(s, k.seviye);
  if (k.yikik) { s.hp = 0; s.saldiriSure = 0; }
  else if (!ayakta) { s.hp = s.maxHp; s.dead = 0; s.saldiriSure = 0; s.yanmaSure = 0; }
  return ayakta !== s.hp > 0; // ayağa kalktı ya da yıkıldı
}

// Seviye değişince canın oranı korunur
export function kuleSeviyeAyarla(s, seviye) {
  const k = kuleSeviyesi(seviye), oran = s.hp / Math.max(1, s.maxHp);
  s.kademe = s.sv = k.seviye;
  s.maxHp = k.maxHp;
  s.bazHasar = k.bazHasar;
  s.zirh = k.zirh;
  s.hp = Math.round(k.maxHp * oran);
  return k;
}

// Bir kule vurulunca saldırganı gören bütün ayaktaki kuleler ateşe başlar
export const kuleAlarmaGirer = (s, x, z) => s.tip === 'kule' && s.hp > 0 && Math.hypot(s.x - x, s.z - z) <= KULE_ALARM_MENZIL;
