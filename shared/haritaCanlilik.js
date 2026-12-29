// Harita Canlılığı, Keşif, Map 1 Boss ve 10v10 Filo Adası Kuşatması — Ortak Saf JS Motor (İstemci + Sunucu)
// 1) Akıntı Şeritleri (+%16 yönünde / -%10 tersinde) & Sığ Su Tonaj Hızı (Korvet +%8 · Orta %0 · Elit -%8)
// 2) %2,5 Mühürlü Şişe (haritada ok çıkarmayan 12 bilmece + Kara Bakır Kazanı dönüşümü)
// 3) Map 1 0/25 Dünya Boss'u: Güneş Tutulması Kalyonu (12.000 HP · 10 Zırh)
// 4) 10v10 Filo Adası Kuşatması & İhale %5 Pazar Haracı havuzu

import { HARITALAR } from './haritalar.js';

// ─────────────────────────────────────────────────────────────── 1) AKINTI ŞERİTLERİ & SIĞ SU
export const HARITA_AKINTILAR = {
  map1: [
    {
      id: 'm1_kuzey_bogaz',
      ad: 'Obsidyen Boğaz Akıntısı',
      x1: -68, z1: -400,
      x2: 330, z2: -428,
      yaricap: 48,
      ileriYuzde: 16,
      tersYuzde: -10
    },
    {
      id: 'm1_merkez_kanal',
      ad: 'Merkez Altın Kanalı',
      x1: -278, z1: -218,
      x2: 180, z2: 240,
      yaricap: 52,
      ileriYuzde: 16,
      tersYuzde: -10
    },
    {
      id: 'm1_guney_firtina',
      ad: 'Güney Fırtına Akıntısı',
      x1: 290, z1: 440,
      x2: -250, z2: 480,
      yaricap: 48,
      ileriYuzde: 15,
      tersYuzde: -10
    }
  ],
  map2: [
    {
      id: 'm2_kuzey_kanal',
      ad: 'Buzul Kuzey Kanalı',
      x1: -190, z1: -240,
      x2: 300, z2: -215,
      yaricap: 48,
      ileriYuzde: 16,
      tersYuzde: -10
    },
    {
      id: 'm2_fiyort_merkez',
      ad: 'Fiyort Merkez Akıntısı',
      x1: 540, z1: -50,
      x2: 40, z2: -5,
      yaricap: 52,
      ileriYuzde: 16,
      tersYuzde: -10
    },
    {
      id: 'm2_guney_gecit',
      ad: 'Güney Geçidi Akıntısı',
      x1: -220, z1: 730,
      x2: 230, z2: 735,
      yaricap: 48,
      ileriYuzde: 15,
      tersYuzde: -10
    }
  ]
};

export function sigSuHizYuzde(x, z, toplamKap = 16, haritaId = 'map1') {
  const adalar = HARITALAR[haritaId]?.adalar || HARITALAR.map1.adalar;
  let sigSuda = false;
  for (let i = 0; i < adalar.length; i++) {
    const [ax, az, ar] = adalar[i];
    const d = Math.hypot(x - ax, z - az);
    if (d >= ar - 2 && d <= ar + 34) {
      sigSuda = true;
      break;
    }
  }
  if (!sigSuda) return { sigSuAktif: false, sigSuYuzde: 0 };
  const kap = Number(toplamKap) || 16;
  // Hafif Korvetler sığ sularda çevik (+%8), orta fırkateyn/kalyon nötr (%0), ağır Elit gövdeler yavaş (-%8)
  const sigSuYuzde = kap <= 16 ? 8 : kap >= 27 ? -8 : 0;
  return { sigSuAktif: true, sigSuYuzde };
}

export function akintiHizEtkisi(x, z, h = 0, haritaId = 'map1') {
  const liste = HARITA_AKINTILAR[haritaId] || [];
  const gx = Math.cos(h), gz = -Math.sin(h);
  for (let i = 0; i < liste.length; i++) {
    const a = liste[i];
    const vx = a.x2 - a.x1, vz = a.z2 - a.z1;
    const len2 = vx * vx + vz * vz;
    if (len2 < 1) continue;
    const t = Math.max(0, Math.min(1, ((x - a.x1) * vx + (z - a.z1) * vz) / len2));
    const px = a.x1 + vx * t, pz = a.z1 + vz * t;
    const dist = Math.hypot(x - px, z - pz);
    if (dist <= a.yaricap) {
      const len = Math.sqrt(len2);
      const ax = vx / len, az = vz / len;
      const hizala = gx * ax + gz * az; // +1 aynı yön, -1 ters yön
      const yuzde = hizala >= 0.25
        ? Math.round(a.ileriYuzde * Math.min(1, hizala))
        : hizala <= -0.25
          ? Math.round(a.tersYuzde * Math.min(1, -hizala))
          : 0;
      return { akintiAktif: true, akintiId: a.id, akintiAd: a.ad, akintiYuzde: yuzde, yonX: ax, yonZ: az };
    }
  }
  return { akintiAktif: false, akintiId: '', akintiAd: '', akintiYuzde: 0, yonX: 0, yonZ: 0 };
}

export function denizAkintiVeSigSuHesapla(x, z, h = 0, toplamKap = 16, haritaId = 'map1') {
  const ak = akintiHizEtkisi(x, z, h, haritaId);
  const ss = sigSuHizYuzde(x, z, toplamKap, haritaId);
  const toplamYuzde = ak.akintiYuzde + ss.sigSuYuzde;
  const hizCarpan = Math.max(0.78, Math.min(1.26, 1 + toplamYuzde / 100));
  let etiket = '';
  if (ak.akintiAktif && ak.akintiYuzde !== 0) {
    etiket = `🌊 ${ak.akintiAd} (${ak.akintiYuzde > 0 ? '+' : ''}%${ak.akintiYuzde})`;
  } else if (ss.sigSuAktif) {
    etiket = ss.sigSuYuzde > 0
      ? `🪸 Sığ Su Çevikliği (+%${ss.sigSuYuzde})`
      : ss.sigSuYuzde < 0
        ? `🪸 Sığ Su Sürtünmesi (%${ss.sigSuYuzde})`
        : '🪸 Sığ Su Kuşağı';
  }
  return {
    hizCarpan,
    akintiAktif: ak.akintiAktif,
    akintiAd: ak.akintiAd,
    akintiYuzde: ak.akintiYuzde,
    sigSuAktif: ss.sigSuAktif,
    sigSuYuzde: ss.sigSuYuzde,
    etiket
  };
}

// ─────────────────────────────────────────────────────────────── 2) %2,5 MÜHÜRLÜ ŞİŞE & KAZAN
export const MUHURLU_SISE_SANS = 0.025; // %2,5 düşüş ihtimali (NPC batışı & deniz enkazı/sandık)
export const MAX_MUHURLU_SISE = 5;

export const SISE_BILMECELER = [
  // Map 1 (Unutulmuşların Adası — 8 Oksuz Bilmece)
  {
    id: 'm1_jaguar', harita: 'map1', ad: 'Jaguar Şelalesi Mührü',
    bilmece: 'Jaguar\'ın gürlediği şelalenin doğu yakasında, köpüren suların hemen açığında batık altın sandığı uyur.',
    x: 466, z: -230, r: 46,
    odul: { altin: 2800, inci: 24, karGulle: 60, xp: 450 }
  },
  {
    id: 'm1_kafatasi', harita: 'map1', ad: 'Kafatası Burnu Sırrı',
    bilmece: 'Yosunlu kafatasının boş göz çukuru güneybatıya bakar; falez gölgesindeki sessiz koyda eski mühür yatar.',
    x: -638, z: -328, r: 46,
    odul: { altin: 2600, inci: 22, karGulle: 55, xp: 420 }
  },
  {
    id: 'm1_cenote', harita: 'map1', ad: 'Turkuaz Cenote Emaneti',
    bilmece: 'Kutsal turkuaz çukurun kuzey kıyısında, rüzgârın durduğu durgun sularda unutulmuş gümüş sandık saklıdır.',
    x: -695, z: 532, r: 46,
    odul: { altin: 3100, inci: 28, karGulle: 65, xp: 480 }
  },
  {
    id: 'm1_inka', harita: 'map1', ad: 'İnka Kemeri Gölgesi',
    bilmece: 'Haritanın kalbindeki kavisli İnka terasının kuzey kıyısına sokul; taş kemerin gölgesinde güneş parlar.',
    x: -82, z: 52, r: 46,
    odul: { altin: 2900, inci: 25, karGulle: 60, xp: 460 }
  },
  {
    id: 'm1_obsidyen', harita: 'map1', ad: 'Asma Köprü Kaçakçısı',
    bilmece: 'Kuzeydoğudaki asma köprülü obsidyen boğazın batı ağzında, akıntının kırdığı taşların dibinde.',
    x: 336, z: -580, r: 46,
    odul: { altin: 3200, inci: 28, karGulle: 70, xp: 500 }
  },
  {
    id: 'm1_orman_selale', harita: 'map1', ad: 'Kızılbaş Kör Noktası',
    bilmece: 'Doğu sınırındaki orman şelalesinin güneyindeki yalnız kayalıkta, nöbetçi kulelerinin göremediği noktada.',
    x: 693, z: 130, r: 46,
    odul: { altin: 3300, inci: 30, karGulle: 70, xp: 520 }
  },
  {
    id: 'm1_gunes_rasathane', harita: 'map1', ad: 'Güneş Rasathanesi Sunusu',
    bilmece: 'Güneydeki Altın Güneş Rasathanesi\'nin batı burnuna yanaş; gölge suya düştüğünde hazine kendini açar.',
    x: -235, z: 630, r: 46,
    odul: { altin: 3000, inci: 26, karGulle: 65, xp: 480 }
  },
  {
    id: 'm1_cangil_falez', harita: 'map1', ad: 'Cangıl Falez Ganimeti',
    bilmece: 'En güneydoğudaki cangıl falezinin kuzeybatı açığında, haritanın bittiği suların eşiğinde.',
    x: 596, z: 626, r: 46,
    odul: { altin: 3500, inci: 32, karGulle: 75, xp: 540 }
  },
  // Map 2 (Donmuş Kuzey Fiyordu — 4 Oksuz Bilmece)
  {
    id: 'm2_fener', harita: 'map2', ad: 'Karlı Fenerin Emaneti',
    bilmece: 'Batıdaki karlı kale fenerinin doğu ışığı suya vurduğu noktada, buzun altında donmuş hazine yatar.',
    x: -425, z: -115, r: 48,
    odul: { altin: 3800, inci: 34, karGulle: 85, xp: 620 }
  },
  {
    id: 'm2_kis_pazari', harita: 'map2', ad: 'Kış Pazarı Kaçak Kasası',
    bilmece: 'Haritanın ortasındaki taş köprülü kış pazarının kuzey kıyısında, donmuş tüccar teknelerinin arasında.',
    x: -123, z: -45, r: 48,
    odul: { altin: 3900, inci: 35, karGulle: 85, xp: 640 }
  },
  {
    id: 'm2_gozcu_hisar', harita: 'map2', ad: 'Balıkçı Koyu Fıçısı',
    bilmece: 'Kuzeydoğudaki gözcü hisarı ile balıkçı koyunun güney ağzında, buz kırıklarının hemen ardında.',
    x: 505, z: -290, r: 48,
    odul: { altin: 4000, inci: 36, karGulle: 90, xp: 660 }
  },
  {
    id: 'm2_buzul_zirve', harita: 'map2', ad: 'Buzul Zirve Mührü',
    bilmece: 'Doğu sınırındaki buz zirvesinin batı eteğinde, fiyort akıntısının kıvrıldığı soğuk sularda.',
    x: 530, z: 10, r: 48,
    odul: { altin: 4200, inci: 38, karGulle: 95, xp: 700 }
  }
];

export const SISE_BY_ID = Object.fromEntries(SISE_BILMECELER.map(s => [s.id, s]));

export function muhurluSiseleriTemizle(ham) {
  if (!Array.isArray(ham)) return [];
  const gorulen = new Set();
  const out = [];
  for (const item of ham) {
    const id = typeof item === 'string' ? item : item?.id;
    if (!id || !SISE_BY_ID[id] || gorulen.has(id)) continue;
    gorulen.add(id);
    out.push({ id, tarih: Number(item?.tarih) || Date.now() });
    if (out.length >= MAX_MUHURLU_SISE) break;
  }
  return out;
}

export function muhurluSiseUret(haritaId = 'map1', mevcutSiseler = [], rnd = Math.random) {
  const mevcutIds = new Set((mevcutSiseler || []).map(x => typeof x === 'string' ? x : x?.id));
  if (mevcutIds.size >= MAX_MUHURLU_SISE) return null;
  const havuz = SISE_BILMECELER.filter(b => b.harita === haritaId && !mevcutIds.has(b.id));
  const secenek = havuz.length ? havuz : SISE_BILMECELER.filter(b => !mevcutIds.has(b.id));
  if (!secenek.length) return null;
  const sec = secenek[Math.floor(rnd() * secenek.length)];
  return { id: sec.id, tarih: Date.now(), bilmece: sec };
}

export function siseHazineKontrol(x, z, haritaId = 'map1', mevcutSiseler = []) {
  for (const item of (mevcutSiseler || [])) {
    const id = typeof item === 'string' ? item : item?.id;
    const b = SISE_BY_ID[id];
    if (!b || b.harita !== haritaId) continue;
    if (Math.hypot(x - b.x, z - b.z) <= b.r) return b;
  }
  return null;
}

export function siseKazandaErit(siseId, rnd = Math.random) {
  const b = SISE_BY_ID[siseId];
  if (!b) return null;
  const bonus = rnd() < 0.20;
  return {
    altin: Math.round(b.odul.altin * 0.45),
    inci: Math.round(b.odul.inci * 0.55) + (bonus ? 10 : 0),
    karGulle: Math.round(b.odul.karGulle * 0.70),
    bonusPatlama: bonus,
    ad: b.ad
  };
}

// ─────────────────────────────────────────────────────────────── 3) MAP 3 (SANTORİNİ) 0/25 DÜNYA BOSS'U: GÜNEŞ TUTULMASI (AMATERASU)
export const MAP1_BOSS_TETIK_SAYI = 25;

export const MAP1_BOSS_REF = {
  id: 'gunes_tutulmasi_boss',
  sv: 8,
  ad: 'Amaterasu',
  tip: 'boss',
  aileId: '',
  kademe: 4,
  maxHp: 12000,
  zirh: 10,
  bazHasar: 76,
  olcek: 1.56,
  altin: 9500,
  xp: 2600,
  inci: 85,
  inciHavuz: 380,
  inciTavan: 480,
  inciKademe: 'boss',
  gulleIkmal: 120,
  muhimmat: 'alev',
  serbestGez: true,
  agresifGorus: 220,
  bolgeX: 30,
  bolgeZ: -30,
  bolgeR: 390,
  dogusX: 30,
  dogusZ: -30,
  dogusMinR: 35,
  dogusMaxR: 120
};

// ─────────────────────────────────────────────────────────────── 4) 10v10 FİLO ADASI KUŞATMASI & %5 PAZAR HARACI
export const FILO_KUSATMA_MAX_TARAF = 10; // 10v10 kuşatma sınırı
export const FILO_KUSATMA_SURE_SN = 26;   // Çemberde kesintisiz 26 sn hakimiyet = %100 fetih!

export const FILO_ADALARI = [
  {
    id: 'ada_gunes_rasathane',
    harita: 'map1',
    adaIdx: 3,
    ad: 'Güney Güneş Rasathanesi Kalesi',
    x: -105, z: 497, r: 56,
    saatlikTabanHarac: 2400,
    kuleGorsel: '' // Google Flow kule görseli yuvası
  },
  {
    id: 'ada_obsidyen_bogaz',
    harita: 'map1',
    adaIdx: 1,
    ad: 'Obsidyen Boğaz Kalesi',
    x: 330, z: -560, r: 56,
    saatlikTabanHarac: 2800,
    kuleGorsel: '' // Google Flow kule görseli yuvası
  },
  {
    id: 'ada_karli_fener',
    harita: 'map2',
    adaIdx: 1,
    ad: 'Karlı Fener Hisarı',
    x: -440, z: -35, r: 56,
    saatlikTabanHarac: 3600,
    kuleGorsel: '' // Google Flow kule görseli yuvası
  }
];

export function filoAdalariVarsayilan() {
  const out = {};
  for (const a of FILO_ADALARI) {
    out[a.id] = {
      sahipFiloId: a.id === 'ada_gunes_rasathane' ? 'f_demirtac0001' : '',
      sahipFiloAd: a.id === 'ada_gunes_rasathane' ? 'Adalar Öncüleri' : 'Tarafsız (Sahipsiz)',
      sahipKisaltma: a.id === 'ada_gunes_rasathane' ? 'ADA' : '—',
      sahipRenk: a.id === 'ada_gunes_rasathane' ? '#d4a756' : '#8e9aa6',
      ilerleme: 0,
      sonFetihMs: 0,
      sonHaracAlimMs: 0
    };
  }
  return out;
}

export function filoAdalariTemizle(ham) {
  const baz = filoAdalariVarsayilan();
  if (!ham || typeof ham !== 'object') return baz;
  for (const a of FILO_ADALARI) {
    const k = ham[a.id];
    if (k && typeof k === 'object') {
      baz[a.id] = {
        sahipFiloId: String(k.sahipFiloId || ''),
        sahipFiloAd: String(k.sahipFiloAd || 'Tarafsız (Sahipsiz)'),
        sahipKisaltma: String(k.sahipKisaltma || '—'),
        sahipRenk: String(k.sahipRenk || '#8e9aa6'),
        ilerleme: Math.max(0, Math.min(100, Number(k.ilerleme) || 0)),
        sonFetihMs: Number(k.sonFetihMs) || 0,
        sonHaracAlimMs: Number(k.sonHaracAlimMs) || 0
      };
    }
  }
  return baz;
}

export function filoHaracPayiHesapla({ filoId = '', filoAdalari = null, ihaleHaracHavuzu = 0, simdiMs = Date.now() } = {}) {
  if (!filoId) return { sahipAdaSayi: 0, toplamSahipAda: 0, ihalePay: 0, adaTabanPay: 0, toplamAltin: 0 };
  const durum = filoAdalariTemizle(filoAdalari);
  let sahipAdaSayi = 0, toplamSahipAda = 0, adaTabanPay = 0;
  for (const a of FILO_ADALARI) {
    const d = durum[a.id];
    if (d?.sahipFiloId) toplamSahipAda++;
    if (d?.sahipFiloId === filoId) {
      sahipAdaSayi++;
      const gecenSaat = d.sonHaracAlimMs > 0
        ? Math.min(6, Math.max(0, (simdiMs - d.sonHaracAlimMs) / 3600000))
        : 1;
      adaTabanPay += Math.round(a.saatlikTabanHarac * Math.max(0.25, gecenSaat));
    }
  }
  const ihalePay = (sahipAdaSayi > 0 && toplamSahipAda > 0)
    ? Math.round((Math.max(0, Number(ihaleHaracHavuzu) || 0) * sahipAdaSayi) / toplamSahipAda)
    : 0;
  return {
    sahipAdaSayi,
    toplamSahipAda,
    ihalePay,
    adaTabanPay,
    toplamAltin: ihalePay + adaTabanPay
  };
}

export const ADA_GOREV_HARAC_ORAN = 0.05;

// Haritada tamamlanan görevlerin %5 Ada Haracı & +%5 Vatan Suları kuralı:
// · Başka bir filonun tuttuğu adanın haritasında görev ödülünün %5'i kesilip o filoya aktarılır.
// · Oyuncunun kendi filosunun tuttuğu adanın haritasında kesinti olmaz, +%5 Vatan Suları bonusu eklenir.
// · Sahipsiz (tarafsız) adada kesinti veya ek bonus uygulanmaz.
export function adaGorevHaraciHesapla({
  haritaId = 'map3',
  altin = 0,
  xp = 0,
  filoAdalari = null,
  oyuncuFiloId = ''
} = {}) {
  const hamAltin = Math.max(0, Math.round(Number(altin) || 0));
  const hamXp = Math.max(0, Math.round(Number(xp) || 0));
  const durum = filoAdalariTemizle(filoAdalari);
  const sahipliAda = FILO_ADALARI.find(a => a.harita === haritaId && durum[a.id]?.sahipFiloId);
  if (!sahipliAda || hamAltin <= 0) {
    return {
      durum: 'tarafsiz',
      netAltin: hamAltin,
      netXp: hamXp,
      haracAltin: 0,
      vatanBonusAltin: 0,
      vatanBonusXp: 0,
      adaId: '',
      sahipFiloId: '',
      sahipFiloAd: '',
      sahipKisaltma: ''
    };
  }
  const kayit = durum[sahipliAda.id];
  const sahipFiloId = String(kayit.sahipFiloId || '');
  const sahipFiloAd = String(kayit.sahipFiloAd || 'Filo');
  const sahipKisaltma = String(kayit.sahipKisaltma || '');

  if (oyuncuFiloId && sahipFiloId === oyuncuFiloId) {
    const vatanBonusAltin = Math.max(1, Math.round(hamAltin * ADA_GOREV_HARAC_ORAN));
    const vatanBonusXp = hamXp > 0 ? Math.max(1, Math.round(hamXp * ADA_GOREV_HARAC_ORAN)) : 0;
    return {
      durum: 'vatan',
      netAltin: hamAltin + vatanBonusAltin,
      netXp: hamXp + vatanBonusXp,
      haracAltin: 0,
      vatanBonusAltin,
      vatanBonusXp,
      adaId: sahipliAda.id,
      sahipFiloId,
      sahipFiloAd,
      sahipKisaltma
    };
  }

  const haracAltin = Math.max(1, Math.round(hamAltin * ADA_GOREV_HARAC_ORAN));
  return {
    durum: 'harac',
    netAltin: Math.max(0, hamAltin - haracAltin),
    netXp: hamXp,
    haracAltin,
    vatanBonusAltin: 0,
    vatanBonusXp: 0,
    adaId: sahipliAda.id,
    sahipFiloId,
    sahipFiloAd,
    sahipKisaltma
  };
}
