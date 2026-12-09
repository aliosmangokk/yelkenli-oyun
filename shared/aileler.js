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

// Aile içi zafer & sınıf terfisi kuralları (2 / 4 / 6 zaferde rütbe + aile içi üst sınıfa terfi!)
export const NPC_RUTBE_ESIKLER = [2, 4, 6];

const AILE_RUTBE_UNVAN = {
  lotus:      ['Kıdemli Akıncı', 'Boğaz Kasabı', 'Kara Lotus Belası'],
  kizilbas:   ['Kanlı Akıncı',   'Boğaz Kasabı', 'Kızıl Cehennem'],
  uzak_dogu:  ['Usta Korsan',    'Boğaz Kasabı', 'Doğu Fırtınası'],
  kuzey_filo: ['Buz Avcısı',     'Fiyort Kasabı', 'Kuzeyin Belası']
};

export function npcRutbeBilgi(zafer = 0, aileId = '') {
  const z = Math.max(0, Math.floor(Number(zafer) || 0));
  if (z <= 0) {
    return { zafer: 0, rutbe: 0, yildiz: '', unvan: '', etiket: '', gucCarpan: 1, odulCarpan: 1, olcekEk: 1 };
  }
  const unvanlar = AILE_RUTBE_UNVAN[aileId] || ['Kıdemli Avcı', 'Boğaz Kasabı', 'Denizlerin Belası'];
  if (z >= 6) {
    return {
      zafer: z, rutbe: 3, yildiz: '★★★', unvan: unvanlar[2],
      etiket: `★★★ ${z} Zafer — ${unvanlar[2]}`,
      gucCarpan: 1.24, odulCarpan: 1.80, olcekEk: 1.09
    };
  }
  if (z >= 4) {
    return {
      zafer: z, rutbe: 2, yildiz: '★★', unvan: unvanlar[1],
      etiket: `★★ ${z} Zafer — ${unvanlar[1]}`,
      gucCarpan: 1.16, odulCarpan: 1.50, olcekEk: 1.06
    };
  }
  if (z >= 2) {
    return {
      zafer: z, rutbe: 1, yildiz: '★', unvan: unvanlar[0],
      etiket: `★ ${z} Zafer`,
      gucCarpan: 1.08, odulCarpan: 1.25, olcekEk: 1.03
    };
  }
  return {
    zafer: z, rutbe: 0, yildiz: '★', unvan: '',
    etiket: `★ ${z} Zafer`,
    gucCarpan: 1.04, odulCarpan: 1.10, olcekEk: 1.01
  };
}

export function npcTerfiKademeHesapla(baslangicKademe = 1, zafer = 0, maxKademe = 4) {
  const baz = Math.max(1, Math.floor(Number(baslangicKademe) || 1));
  const z = Math.max(0, Math.floor(Number(zafer) || 0));
  const ust = Math.max(baz, Math.floor(Number(maxKademe) || baz));
  const adim = z >= 6 ? 3 : z >= 4 ? 2 : z >= 2 ? 1 : 0;
  return Math.min(ust, baz + adim);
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
