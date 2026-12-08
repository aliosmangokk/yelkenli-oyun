// Batık İmparatorluk (Seçenek 4) — Yaşayan Korsan Aileleri & Ada Kale Savunma Kayıt Defteri.
import { ADALAR, aktifHaritaAl } from './sim.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { haritaBul } from './haritalar.js';
import { MAP1_AILELERI } from './npc/index.js';

export const EVREN_ADI = 'Batık İmparatorluk';
export const BASLANGIC_LIMAN_ADI = 'Demir Taç Tersanesi';
// Açık deniz dengesi: 2 aile × 7 kalıcı gemi = 14 aktif gezgin NPC, kırmızı alarmda tavan 18 (aile başı sert tavan 9)
export const MAX_AILE_NPC = 9;
export const MAX_TOPLAM_NPC = 18;

// Aile tanımları shared/npc/ klasöründe; kale merkezi burada ada konumundan eklenir.
export const KORSAN_AILELERI = MAP1_AILELERI.map(a => ({ ...a, merkezX: ADALAR[a.adaIdx][0], merkezZ: ADALAR[a.adaIdx][1] }));

export const AILE_BY_ID = Object.fromEntries([...KORSAN_AILELERI, KUZEY_FILO_AILE].map(a => [a.id, a]));

export function aileBul(aileId) {
  return (aileId && AILE_BY_ID[aileId]) || null;
}

export function aileKademeBul(aileId, kademe = 1) {
  const aile = aileBul(aileId);
  if (!aile) return null;
  const idx = Math.max(0, Math.min(aile.kademeler.length - 1, (kademe || 1) - 1));
  return aile.kademeler[idx];
}

export function aileDusmanlikBilgi(kesilen = 0) {
  const n = Math.max(0, Math.floor(Number(kesilen) || 0));
  if (n >= 18) return { seviye: 3, yildiz: '★★★', ad: 'Ölüm Fermanı', bonusCarpan: 1.30 };
  if (n >= 8)  return { seviye: 2, yildiz: '★★',  ad: 'Kanlı Düşman', bonusCarpan: 1.20 };
  if (n >= 3)  return { seviye: 1, yildiz: '★',   ad: 'Göz Hapsi',    bonusCarpan: 1.10 };
  return { seviye: 0, yildiz: '', ad: 'Tarafsız Sular', bonusCarpan: 1.00 };
}

export function korsanNamiUnvan(nam = 0) {
  const n = Math.max(0, Math.floor(Number(nam) || 0));
  if (n >= 140) return 'Denizlerin Kara Efsanesi';
  if (n >= 70)  return 'Aileler Korkusu';
  if (n >= 30)  return 'Kale Avcısı';
  if (n >= 10)  return 'Kıyı Belası';
  return 'Tanınmayan Kaptan';
}

export function bolgeBilgisiBul(x, z, limandaFn, haritaId = null) {
  const hid = haritaId || aktifHaritaAl();
  const hCfg = haritaBul(hid);
  if (typeof limandaFn === 'function' && limandaFn(x, z)) {
    return { tip: 'liman', ad: hCfg.limanAd || BASLANGIC_LIMAN_ADI, altAd: 'Güvenli Liman', renkHex: hid === 'map2' ? '#8ef0ff' : '#72ffb8', aile: null, mesafe: 0 };
  }
  if (hid === 'map2') {
    const dMerkez = Math.hypot(x, z);
    if (dMerkez < 165) {
      return { tip: 'acik', ad: 'Buzul Çemberi · Fiyort Merkezi', altAd: 'TSİ 00:00 Donmuş Filo Alanı', renkHex: '#84e8ff', aile: null, mesafe: dMerkez };
    }
    return { tip: 'acik', ad: 'Donmuş Kuzey Fiyordu', altAd: 'Kuzey Suları · PvP Serbest', renkHex: '#9cebff', aile: null, mesafe: dMerkez };
  }
  let enYakin = null;
  let enD = 1e9;
  for (const aile of KORSAN_AILELERI) {
    const d = Math.hypot(x - aile.merkezX, z - aile.merkezZ);
    if (d <= aile.takipMaxR && d < enD) {
      enD = d;
      enYakin = aile;
    }
  }
  if (enYakin) {
    return {
      tip: 'aile',
      ad: enYakin.ad,
      altAd: `${Math.round(enD)}m Kale`,
      renkHex: enYakin.renkHex,
      aile: enYakin,
      mesafe: enD
    };
  }
  return { tip: 'acik', ad: 'Açık Deniz', altAd: 'PvP Serbest', renkHex: '#ffd56b', aile: null, mesafe: 999 };
}
