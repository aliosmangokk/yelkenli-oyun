// Filo Adası kuleleri: tek tür, dört seviye, ada başına sekiz sabit yer (yerler: filoAdaYer.js).
// Sunucu ve istemci aynı tabloyu okur; seviye görselleri client/public/atolye_haritalar/map3/kule/.
import { HARITALAR } from './haritalar.js';
import { FILO_ADALAR } from './filoAdaYer.js';

export const KULE_MAX_SEVIYE = 4;
export const KULE_MENZIL = 190;       // m · azami kule menzili (Sv.1: 145 · Sv.2: 160 · Sv.3: 175 · Sv.4: 190)
export const KULE_ATIS_SN = 2.6;      // iki salvo arası
export const KULE_ALARM_SN = 22;      // vurulduktan sonra ateşi sürdürdüğü süre
export const KULE_ALARM_MENZIL = 240; // bir kule vurulunca saldırganı gören bütün kuleler uyanır
export const KULE_YENIDEN_SN = 180;   // sahipsiz adada saldırı bu kadar kesilince yıkılan kuleler yeniden kurulur
export const KULE_ONARIM_ORAN = .01;  // savaş bitince saniyede toplam canın %1'i
export const KULE_VURUS_R = 10;       // m · gövde yarıçapı

export const KULE_SEVIYELERI = [
  { seviye: 1, maxHp: 8000,  bazHasar: 40,  zirh: 3,  gulle: 1, menzil: 145 },
  { seviye: 2, maxHp: 12000, bazHasar: 68,  zirh: 5,  gulle: 2, menzil: 160 },
  { seviye: 3, maxHp: 17000, bazHasar: 92,  zirh: 8,  gulle: 2, menzil: 175 },
  { seviye: 4, maxHp: 23000, bazHasar: 138, zirh: 12, gulle: 3, menzil: 190 }
];
export const kuleSeviyesi = n => KULE_SEVIYELERI[Math.max(1, Math.min(KULE_MAX_SEVIYE, n || 1)) - 1];

// Kamera ekseninin deniz düzlemindeki izi (client/src/render/sahne.js · KAMERA_SAG / KAMERA_YUKARI)
const SX = -.9778024140774095, SZ = .20952908873087345, YX = -.17177950029416045, YZ = -.8016376680394156;
const DET = SX * YZ - SZ * YX;
export const KULE_ACILIS = [1, 1, 2, 2, 3, 3, 4, 4]; // sahipsiz adada kulelerin seviyesi

// Ada resminin [soldan, üstten] noktası → dünya konumu
export const adaNoktasi = (haritaId, ix, iy) => resimNoktasi(haritaId, FILO_ADALAR[haritaId].sira, ix, iy);
// Haritadaki herhangi bir ada resminin [soldan, üstten] noktası zeminde nereye düşer
export function resimNoktasi(haritaId, sira, ix, iy) {
  const harita = HARITALAR[haritaId], [ax, az] = harita.adalar[sira], g = harita.adaGorsel[sira];
  const a = ((g.ayna ? 1 - ix : ix) - .5) * g.genislik, b = (.5 - iy) * g.genislik * g.boy / g.en;
  return { x: ax + (a * YZ - b * SZ) / DET, z: az + (b * SX - a * YX) / DET };
}

const yerler = new Map();
export function kuleYerleri(haritaId) {
  if (yerler.has(haritaId)) return yerler.get(haritaId);
  const ada = Object.hasOwn(FILO_ADALAR, haritaId) && FILO_ADALAR[haritaId], liste = [];
  if (ada && HARITALAR[haritaId]?.adalar?.[ada.sira]) {
    ada.kuleler.forEach(([ix, iy, w], i) => liste.push({ id: `kule_${i + 1}`, ...adaNoktasi(haritaId, ix, iy), ix, iy, w, seviye: KULE_ACILIS[i] }));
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
