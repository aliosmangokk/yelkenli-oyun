// Kara Kanlı Kızılbaşlar — Seviyeli Ada Kalesi, Savunma Kuleleri & Kara Lotus Kuşatma Kayıt Defteri (Tek Kaynak)
// Hem Colyseus sunucusu (DenizOdasi.ts) hem istemci (dunya.js, main.js, miniharita.js) bu dosyayı kullanır.

export const KIZILBAS_ADA_IDX = 7;
export const KIZILBAS_KALE_ID = 'kizilbas_kale';
export const KIZILBAS_MERKEZ = { x: 296, z: 259, genislik: 265.5, en: 3254, boy: 2140, ayna: true };

// Liman ağzı önü doğuş & ikmal noktası (açık denizde, r=30m kara payı tamamen boş!)
export const KIZILBAS_LIMAN = { x: 350, z: 378, cikisH: -1.18 };

// 2.5D kamera izdüşüm sabitleri (client/src/render/sahne.js & shared/adaMaskeleri.js ile birebir)
const SAG_X = -0.9778024140774095;
const SAG_Z = 0.20952908873087345;
const YUK_X = -0.17177950029416045;
const YUK_Z = -0.8016376680394156;
const DET = SAG_X * YUK_Z - SAG_Z * YUK_X;
// Kamera ışını (0.12, 0.82, 0.56): yüksek namlu noktası (y0) için 0px ekran kayması sağlayan (x,z) ofseti
const KY_X_ORAN = 0.12 / 0.82;
const KY_Z_ORAN = 0.56 / 0.82;

// Görsel UV (u: sol→sağ 0..1, v: üst→alt 0..1) → Dünya (x, z)
export function kizilbasUvDunya(u, v, y0 = 0, merkez = KIZILBAS_MERKEZ) {
  const en = merkez.genislik || 265.5;
  const boy = en * ((merkez.boy || 2140) / (merkez.en || 3254));
  const uu = merkez.ayna ? (1 - u) : u;
  const w = 1 - v;
  const du = (uu - 0.5) * en;
  const dv = (w - 0.5) * boy;
  const dx = (du * YUK_Z - dv * SAG_Z) / DET;
  const dz = (dv * SAG_X - du * YUK_X) / DET;
  return {
    x: merkez.x + dx + y0 * KY_X_ORAN,
    y: y0,
    z: merkez.z + dz + y0 * KY_Z_ORAN
  };
}

// Adadaki savunma kulelerinin piksel-doğru namlu noktaları (kizilbas_sv1..sv4 ortak hizalı 3254×2140)
export const KIZILBAS_KULELER = [
  { id: 'sol_liman', ad: 'Sol Liman Kulesi', u: 0.490, v: 0.725, y0: 11.0, minSv: 1 },
  { id: 'sag_liman', ad: 'Sağ Liman Kulesi', u: 0.672, v: 0.640, y0: 11.5, minSv: 1 },
  { id: 'tepe_kale', ad: 'Kızıl Hisar Burcu', u: 0.562, v: 0.145, y0: 16.5, minSv: 3 }
];

// Saldırgan gemilerin adaya nişan aldığı vurulabilir sur/kule noktaları (gülleler adanın gerçek yapısına isabet eder!)
export const KIZILBAS_VURUS_NOKTALARI = [
  { u: 0.490, v: 0.74 },
  { u: 0.672, v: 0.66 },
  { u: 0.560, v: 0.46 },
  { u: 0.562, v: 0.22 },
  { u: 0.360, v: 0.56 }
];

// 5 Kademeli Seviye Tablosu (Sv.0 Yıkılmış → Sv.4 Kızıl Hisar)
export const KIZILBAS_SEVIYELER = [
  {
    sv: 0,
    ad: 'Kızılbaş Harabesi',
    kisa: 'Yıkılmış',
    url: '/unutulmuslar/kizilbas/kizilbas_sv0.webp',
    maxHp: 0,
    menzil: 0,
    hasar: 0,
    atisAralik: 0,
    topSayi: 0,
    muhimmat: 'demir',
    yukseltmeGerek: 100, // Kızılbaş gemileri yeniden inşa edince Sv.1'e çıkar
    renk: '#9e5a54'
  },
  {
    sv: 1,
    ad: 'Kızılbaş Limanı · Sv.1',
    kisa: 'Sv.1',
    url: '/unutulmuslar/kizilbas/kizilbas_sv1.webp',
    maxHp: 900,
    menzil: 155,
    hasar: 16,
    atisAralik: 2.4,
    topSayi: 1,
    muhimmat: 'demir',
    yukseltmeGerek: 100,
    renk: '#e86a48'
  },
  {
    sv: 2,
    ad: 'Tahkimli Kuleler · Sv.2',
    kisa: 'Sv.2',
    url: '/unutulmuslar/kizilbas/kizilbas_sv2.webp',
    maxHp: 1500,
    menzil: 170,
    hasar: 22,
    atisAralik: 2.05,
    topSayi: 2,
    muhimmat: 'demir',
    yukseltmeGerek: 100,
    renk: '#ff7a3c'
  },
  {
    sv: 3,
    ad: 'Surlu Kızıl Kale · Sv.3',
    kisa: 'Sv.3',
    url: '/unutulmuslar/kizilbas/kizilbas_sv3.webp',
    maxHp: 2300,
    menzil: 185,
    hasar: 28,
    atisAralik: 1.75,
    topSayi: 2,
    muhimmat: 'alev',
    yukseltmeGerek: 100,
    renk: '#ff5238'
  },
  {
    sv: 4,
    ad: 'Kızıl Hisar · Sv.4',
    kisa: 'Sv.4',
    url: '/unutulmuslar/kizilbas/kizilbas_sv4.webp',
    maxHp: 3200,
    menzil: 200,
    hasar: 36,
    atisAralik: 1.45,
    topSayi: 3,
    muhimmat: 'alev',
    yukseltmeGerek: 100,
    renk: '#ff2e2e'
  }
];

export const KIZILBAS_SEVIYE_URLS = KIZILBAS_SEVIYELER.map(s => s.url);

export function kizilbasSeviyeBilgi(sv = 1) {
  const idx = Math.max(0, Math.min(KIZILBAS_SEVIYELER.length - 1, Math.round(Number(sv) || 0)));
  return KIZILBAS_SEVIYELER[idx];
}

// Filo Fethi & Ücretli Ada Geliştirme Sabitleri (Altın)
export const KIZILBAS_YONETIM_MENZIL = 310;
export const KIZILBAS_YUKSELTME_BEDEL = { 1: 8000, 2: 16000, 3: 30000 }; // Sv.1→2, Sv.2→3, Sv.3→4
export const KIZILBAS_TOP_BEDEL = [6000, 12000, 22000]; // Kule Güçlendirme: +15% hasar, -10% dolum / kademe (max 3)
export const KIZILBAS_SUR_BEDEL = [5000, 10000, 18000]; // Sur Zırhı: +350 kalıcı kale canı / kademe (max 3)
export const KIZILBAS_SUR_HP_EK = 350;

export function kizilbasOnarimBedel(sv = 1) {
  return 1500 + Math.max(1, Math.min(4, Math.round(Number(sv) || 1))) * 1000;
}

export function kizilbasEtkinStat(sv = 1, topSv = 0, surSv = 0) {
  const baz = kizilbasSeviyeBilgi(sv);
  const tSv = Math.max(0, Math.min(3, Math.round(Number(topSv) || 0)));
  const sSv = Math.max(0, Math.min(3, Math.round(Number(surSv) || 0)));
  if (baz.sv <= 0) return { ...baz, topSv: 0, surSv: 0 };
  return {
    ...baz,
    topSv: tSv,
    surSv: sSv,
    maxHp: baz.maxHp + sSv * KIZILBAS_SUR_HP_EK,
    hasar: Math.round(baz.hasar * (1 + tSv * 0.15)),
    atisAralik: +(baz.atisAralik * Math.max(0.68, 1 - tSv * 0.10)).toFixed(2)
  };
}

// Aktif seviyedeki kulelerden sıradaki namlu noktasını döndürür
export function kizilbasKulePoz(sv = 1, sira = 0, merkez = KIZILBAS_MERKEZ) {
  const aktif = KIZILBAS_KULELER.filter(k => sv >= k.minSv);
  const kule = aktif.length ? aktif[Math.abs(sira) % aktif.length] : KIZILBAS_KULELER[0];
  return { ...kule, ...kizilbasUvDunya(kule.u, kule.v, kule.y0, merkez) };
}

// Saldırgan bir noktanın Kızılbaş kalesine çarpan/vurulabilir hedef noktasını verir
export function kizilbasVurusNoktasi(sira = 0, merkez = KIZILBAS_MERKEZ) {
  const n = KIZILBAS_VURUS_NOKTALARI[Math.abs(sira) % KIZILBAS_VURUS_NOKTALARI.length];
  return kizilbasUvDunya(n.u, n.v, 6, merkez);
}

// Kale can barı ve seviye etiketi konumu (tepe hisarının hemen üstü)
export function kizilbasEtiketPoz(merkez = KIZILBAS_MERKEZ) {
  return kizilbasUvDunya(0.555, 0.04, 18, merkez);
}

// Fare/tıklama noktası (y=0 zemin izdüşümü) Kızılbaş adası gövdesi veya herhangi bir savunma kulesi üstünde mi?
export function kizilbasKaledeMi(x, z, sv = 1, merkez = KIZILBAS_MERKEZ) {
  const en = merkez.genislik || 265.5;
  const boy = en * ((merkez.boy || 2140) / (merkez.en || 3254));
  const dx = x - merkez.x;
  const dz = z - merkez.z;
  // Hızlı sınır elemesi
  if (Math.abs(dx) > en * 0.72 || Math.abs(dz) > boy * 0.85) return false;
  let u = (dx * SAG_X + dz * SAG_Z) / en + 0.5;
  const w = (dx * YUK_X + dz * YUK_Z) / boy + 0.5;
  if (merkez.ayna) u = 1 - u;
  const v = 1 - w;
  // Tüm ada gövdesi, surlar, tersane ve tepe kalesi UV kutusu (2.5D kamera yüksekliği dahil)
  if (u >= 0.11 && u <= 0.89 && v >= 0.04 && v <= 0.90) return true;
  // Aktif savunma kulelerinin tepe/namlu noktaları etrafında cömert seçim halkası (38m)
  for (let i = 0; i < KIZILBAS_KULELER.length; i++) {
    const k = KIZILBAS_KULELER[i];
    if (sv < k.minSv) continue;
    const p0 = kizilbasUvDunya(k.u, k.v, 0, merkez);
    if (Math.hypot(x - p0.x, z - p0.z) <= 38) return true;
    const py = kizilbasUvDunya(k.u, k.v, k.y0, merkez);
    if (Math.hypot(x - py.x, z - py.z) <= 38) return true;
  }
  return false;
}

// Ada etrafında Kara Lotus kuşatma gemilerinin karaya oturmadan ateş açabileceği açık deniz bombardıman noktaları (r=26m kara payı boş)
export const KIZILBAS_KUSATMA_NOKTALARI = [
  { x: 183, z: 194 }, // Batı-kuzeybatı (Kara Lotus yaklaşım hattı)
  { x: 296, z: 389 }, // Güney (çift liman kulesi karşısı)
  { x: 231, z: 146 }, // Kuzeybatı (tepe kalesi karşısı)
  { x: 361, z: 372 }, // Güneydoğu (liman ağzı karşısı)
  { x: 419, z: 330 }  // Doğu-güneydoğu (sağ kule kanadı)
];
