// Batık İmparatorluk (Seçenek 4) — Yaşayan Korsan Aileleri & Ada Kale Savunma Kayıt Defteri.
import { ADALAR, aktifHaritaAl } from './sim.js';
import { KUZEY_FILO_AILE } from './kuzeyIcerik.js';
import { haritaBul } from './haritalar.js';
import { MAP1_AILELERI, SANTORINI_FILO_AILE, SIS_KURTLARI_AILE, BAHARAT_AILE, KARA_FENER_AILE, YESIM_NOBET_AILE, BATIK_TAC_AILE, HERKUL_AILE, APOFIS_AILE, ANANSI_AILE, MAMUT_AILE, KURKCU_AILE, KAPLAN_AILE, KUYRUK_AILE, GUNEY_AILE } from './npc/index.js';

export const EVREN_ADI = 'Batık İmparatorluk';
export const BASLANGIC_LIMAN_ADI = 'Santorini Limanı';
// Açık deniz dengesi: 2 aile × 7 kalıcı gemi = 14 aktif gezgin NPC, kırmızı alarmda tavan 18 (aile başı sert tavan 9)
export const MAX_AILE_NPC = 9;
export const MAX_TOPLAM_NPC = 18;

// Aile tanımları shared/npc/ klasöründe; kale merkezi doğrudan Map 1 (Unutulmuşların Adası) ada konumundan okunur.
const MAP1_ADALAR = haritaBul('map1')?.adalar || ADALAR;
export const KORSAN_AILELERI = MAP1_AILELERI.map(a => {
  const ada = MAP1_ADALAR[a.adaIdx] || ADALAR[a.adaIdx] || [0, 0];
  return { ...a, merkezX: ada[0], merkezZ: ada[1] };
});

export const AILE_BY_ID = Object.fromEntries([...KORSAN_AILELERI, KUZEY_FILO_AILE, SANTORINI_FILO_AILE, SIS_KURTLARI_AILE, BAHARAT_AILE, KARA_FENER_AILE, YESIM_NOBET_AILE, BATIK_TAC_AILE, HERKUL_AILE, APOFIS_AILE, ANANSI_AILE, MAMUT_AILE, KURKCU_AILE, KAPLAN_AILE, KUYRUK_AILE, GUNEY_AILE].map(a => [a.id, a]));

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

// İki Yönlü Korsan Ailesi İtibarı (Kara Lotus ↔ Kızılbaşlar · -1000 .. +1000)
// · İki tarafta da 50 itibara ulaşıncaya kadar PvP/keşif oyuncusuna ateş açılmaz!
// · +1.000 sempatide dost kale (Ada 2 veya Ada 7) sığınma/hızlı tamir verir ve Aile Cephanecisi açılır!
export const AILE_ITIBAR_ATESKES_ESIK = 50;
export const AILE_ITIBAR_DOST_ESIK = 1000;
export const AILE_IHANET_BEDELI_ALTIN = 5000;

export function aileItibarTemizle(ham) {
  const cl = v => Math.max(-1000, Math.min(1000, Math.round(Number(v) || 0)));
  return {
    lotus: cl(ham?.lotus),
    kizilbas: cl(ham?.kizilbas)
  };
}

export function aileItibarGuncelle(mevcut, kesilenAileId, kademe = 1) {
  const itibar = aileItibarTemizle(mevcut);
  if (kesilenAileId !== 'lotus' && kesilenAileId !== 'kizilbas') {
    return { itibar, ihanet: false, yeniDost: null, dusmanAcildi: false };
  }
  const rakipId = kesilenAileId === 'lotus' ? 'kizilbas' : 'lotus';
  const artis = Math.max(15, Math.min(120, Math.round(25 * (Number(kademe) || 1))));
  const oncekiKesilen = itibar[kesilenAileId];
  const oncekiRakip = itibar[rakipId];
  const ihanet = oncekiKesilen >= AILE_ITIBAR_DOST_ESIK;
  const dusus = ihanet ? artis + 400 : artis;
  itibar[kesilenAileId] = Math.max(-1000, oncekiKesilen - dusus);
  itibar[rakipId] = Math.min(1000, oncekiRakip + artis);
  const yeniDost = oncekiRakip < AILE_ITIBAR_DOST_ESIK && itibar[rakipId] >= AILE_ITIBAR_DOST_ESIK ? rakipId : null;
  const dusmanAcildi = oncekiKesilen > -AILE_ITIBAR_ATESKES_ESIK && itibar[kesilenAileId] <= -AILE_ITIBAR_ATESKES_ESIK;
  return { itibar, ihanet, yeniDost, dusmanAcildi, kesilenAileId, rakipId, artis };
}

// İki tarafta da 50 itibara ulaşıncaya kadar (veya o aile dost/tarafsızken) NPC kendiliğinden ateş açmaz!
export function aileNpcAtesAcabilirMi(aileId, itibarObj, saldiriSure = 0) {
  if ((saldiriSure || 0) > 0) return true; // Oyuncu ilk ateş açtıysa her zaman karşılık verir!
  if (aileId !== 'lotus' && aileId !== 'kizilbas') return true;
  const it = aileItibarTemizle(itibarObj);
  if (Math.abs(it.lotus) < AILE_ITIBAR_ATESKES_ESIK && Math.abs(it.kizilbas) < AILE_ITIBAR_ATESKES_ESIK) {
    return false;
  }
  return it[aileId] <= -AILE_ITIBAR_ATESKES_ESIK;
}

export function dostAileIdBul(itibarObj) {
  const it = aileItibarTemizle(itibarObj);
  if (it.lotus >= AILE_ITIBAR_DOST_ESIK) return 'lotus';
  if (it.kizilbas >= AILE_ITIBAR_DOST_ESIK) return 'kizilbas';
  return null;
}

// +1.000 sempatide dost kale sığınma & hızlı tamir bölgesi kontrolü
export function dostKaleSiginakMi(x, z, itibarObj, haritaId = 'map1') {
  if (haritaId !== 'map1') return null;
  const dostId = dostAileIdBul(itibarObj);
  if (!dostId) return null;
  const aile = AILE_BY_ID[dostId];
  if (!aile) return null;
  return Math.hypot(x - aile.merkezX, z - aile.merkezZ) <= 160 ? aile : null;
}

// +1.000 sempati Aile Cephanecisi pasifi (Lotus: +%6 Hız & Dönüş · Kızılbaş: +2 Zırh & +%4 Hasar)
export function aileCephaneciBonusu(itibarObj) {
  const dostId = dostAileIdBul(itibarObj);
  if (dostId === 'lotus') return { aileId: 'lotus', ad: 'Lotus Sis & Hız Tılsımı', hizYuzde: 6, donusYuzde: 6, zirh: 0, hasarYuzde: 0 };
  if (dostId === 'kizilbas') return { aileId: 'kizilbas', ad: 'Kızılbaş Barut & Zırh Perçini', hizYuzde: 0, donusYuzde: 0, zirh: 2, hasarYuzde: 4 };
  return null;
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
  lotus:          ['Kıdemli Akıncı', 'Boğaz Kasabı', 'Kara Lotus Belası'],
  kizilbas:       ['Kanlı Akıncı',   'Boğaz Kasabı', 'Kızıl Cehennem'],
  uzak_dogu:      ['Usta Korsan',    'Boğaz Kasabı', 'Doğu Fırtınası'],
  kuzey_filo:     ['Buz Avcısı',     'Fiyort Kasabı', 'Kuzeyin Belası'],
  sis_kurtlari:   ['İz Süren', 'Fiyort Boğan', 'Ragnarök Habercisi'],
  altin_kervan:   ['Kervan Muhafızı', 'Boğaz Bekçisi', 'Musonun Kılıcı'],
  kara_fener:     ['Işık Hırsızı', 'Gemi Söken', 'Kayalıkların Efendisi'],
  yesim_nobet:    ['Nöbet Onbaşısı', 'Hat Komutanı', 'Penglai Fırtınası'],
  batik_tac:      ['Zincir Kıran', 'Dibin Sesi', 'Abisin Elçisi'],
  herkul_sutunlari: ['Elma Hırsızı', 'Boğaz Bekçisi', 'Sütunların Efendisi'],
  apofis_filosu: ['Kum Akıncısı', 'Yürek Tartan', 'Güneş Yutan'],
  anansi_kardesligi: ['Ağ Kuran', 'Masal Bozan', 'Sekiz Kollu Bela'],
  mamut_disi: ['Diş Avcısı', 'Ayaz Yürekli', 'Ölümsüzün Kılıcı'],
  lanetli_kurkculer: ['Kürk Hırsızı', 'Sürü Başı', 'Uçan Kanonun Laneti'],
  muson_kaplanlari: ['Kris Ustası', 'Geçit Kaplanı', 'Musonun Pençesi'],
  dokuz_kuyruk: ['Tilki Gözü', 'Maske Kıran', 'Dokuzuncu Kuyruk'],
  guneyin_disleri: ['Resif Kurdu', 'Çene Kıran', 'Bilinmeyen Kıtanın Fatihi'],
  santorini_filo: ['Adalar Avcısı',  'Kaldera Muhafızı', 'Beyaz Filo Komutanı']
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
    return { tip: 'liman', ad: hCfg.limanAd || BASLANGIC_LIMAN_ADI, altAd: 'Güvenli Liman', renkHex: hid === 'map2' ? '#8ef0ff' : hid === 'map3' ? '#9cf2ff' : hid === 'ruh' ? '#b87aff' : hid === 'cam' ? '#7fe0cf' : hid === 'baharat' ? '#f0c27a' : hid === 'karayip' ? '#7fc4e8' : hid === 'endulus' ? '#f2b36b' : hid === 'avustralya' ? '#5ce0f0' : hid === 'misir' ? '#e9c98a' : hid === 'japonya' ? '#f0b7c6' : hid === 'afrika' ? '#e6a35c' : hid === 'sibirya' ? '#a9d6dc' : hid === 'kanada' ? '#e07b45' : hid === 'muson' ? '#8fdcc0' : hid === 'cin' ? '#a9d8c4' : '#72ffb8', aile: null, mesafe: 0 };
  }
  if (hid === 'map2') {
    const dMerkez = Math.hypot(x - hCfg.donmusFilo.x, z - hCfg.donmusFilo.z);
    if (dMerkez < 200) {
      return { tip: 'acik', ad: 'Buzul Çemberi · Fiyort Merkezi', altAd: 'TSİ 00:00 Donmuş Filo Alanı', renkHex: '#84e8ff', aile: null, mesafe: dMerkez };
    }
    return { tip: 'acik', ad: 'Donmuş Kuzey Fiyordu', altAd: 'Kuzey Suları · PvP Serbest', renkHex: '#9cebff', aile: null, mesafe: dMerkez };
  }
  if (hid === 'map3') {
    const dMerkez = Math.hypot(x, z);
    return { tip: 'acik', ad: 'Adalar Denizi · Santorini', altAd: 'Zümrüt-Safir Sular · PvP Serbest', renkHex: '#f4ecdc', aile: null, mesafe: dMerkez };
  }
  if (hid === 'baharat') {
    return { tip: 'acik', ad: 'Baharat Denizi', altAd: 'Kervan Suları · PvP Serbest', renkHex: '#f0c27a', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'karayip') {
    return { tip: 'acik', ad: 'Fırtına Kıyısı', altAd: 'Korsan Suları · PvP Serbest', renkHex: '#7fc4e8', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'endulus') {
    return { tip: 'acik', ad: 'Endülüs Kıyıları', altAd: 'Kervansaray Suları · PvP Serbest', renkHex: '#f2b36b', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'avustralya') {
    return { tip: 'acik', ad: 'Avustralya · Kızıl Mercan', altAd: 'Güney Safir Suları · PvP Serbest', renkHex: '#5ce0f0', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'misir') {
    return { tip: 'acik', ad: 'Mısır · Altın Delta', altAd: 'Altın Delta Suları · PvP Serbest', renkHex: '#e9c98a', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'japonya') {
    return { tip: 'acik', ad: 'Japonya · Kiraz Denizi', altAd: 'Kiraz Denizi Suları · PvP Serbest', renkHex: '#f0b7c6', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'afrika') {
    return { tip: 'acik', ad: 'Batı Afrika · Baobab Kıyısı', altAd: 'Baobab Kıyısı Suları · PvP Serbest', renkHex: '#e6a35c', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'sibirya') {
    return { tip: 'acik', ad: 'Sibirya · Buz Kapısı Denizi', altAd: 'Buz Kapısı Suları · PvP Serbest', renkHex: '#a9d6dc', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'kanada') {
    return { tip: 'acik', ad: 'Kanada · Akçaağaç Kıyısı', altAd: 'Akçaağaç Kıyısı Suları · PvP Serbest', renkHex: '#e07b45', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'muson') {
    return { tip: 'acik', ad: 'Muson Adaları', altAd: 'Muson Suları · PvP Serbest', renkHex: '#8fdcc0', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'cin') {
    return { tip: 'acik', ad: 'Penglai Adaları', altAd: 'Yeşim Sular · PvP Serbest', renkHex: '#a9d8c4', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'cam') {
    return { tip: 'acik', ad: 'Niflheim Fiyordu', altAd: 'Petrol Sular · PvP Serbest', renkHex: '#7fe0cf', aile: null, mesafe: Math.hypot(x, z) };
  }
  if (hid === 'ruh') {
    const dMerkez = Math.hypot(x, z);
    return { tip: 'acik', ad: 'Ruh Ağacı Koyu · Abis Suları', altAd: 'Saf Ruh Filosu · Ruh Kristali Avı', renkHex: '#b87aff', aile: null, mesafe: dMerkez };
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
