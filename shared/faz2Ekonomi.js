// Faz 2 Ekonomi & PvP Adalet Motoru (Sunucu + İstemci Ortak)
// · Savaş Gücü hesabı, Santorini (1. Durak) %35+ güç farkında Kanunsuz (Outlaw) koruması (10 dk liman kilidi)
// · Batışta savaş gücüne göre 1–5 Kral Katili Sikkesi kaybı (enflasyon freni)
// · Gizli Koy Saatlik & 22:00 Günlük Altın İhalesi (%15 kesinti: %10 yanar + %5 Filo Adası Pazar Haracı!)

export const KANUNSUZ_SURE_MS = 10 * 60 * 1000; // 10 dakika güvenli liman girişi kapalı
export const KANUNSUZ_GUC_FARK_ORAN = 0.35;     // %35+ zayıf yeni oyuncuya ilk saldıran
export const MORAL_FARK_ESIK = 0.25;            // PvP'de azami güç farkı %25'e kadar dokunulmaz
export const MORAL_ADIM_YUZDE = 5;              // %5 kademeli (5 / 10 / 15 / 20)
export const MORAL_MAX_CEZA = 0.20;             // Azami %20 genel savaş gücü (hasar, zırh delme, zırh ve hasar engelleme) düşüşü

// PvP Moral Bozukluğu: İki geminin azami savaş gücü arasındaki fark %25'i aşarsa,
// güçlü geminin genel savaş gücü (hasar, zırh delme, zırh ve hasar engelleme) %5 kademelerle maks %20 azalır:
//   ≤%25 fark → %0 | %26–40 → -%5 | %41–55 → -%10 | %56–70 → -%15 | ≥%71 → -%20
// (2+ rakip aynı anda saldırıyorsa — cokluSavunma — mürettebat onurla savunur, moral düşmez!)
export function pvpMoralCarpaniHesapla({ saldiranGuc = 0, hedefGuc = 0, cokluSavunma = false } = {}) {
  const sG = Math.max(0, Number(saldiranGuc) || 0);
  const hG = Math.max(0, Number(hedefGuc) || 0);
  if (cokluSavunma || sG <= 0 || hG <= 0 || sG <= hG) {
    return { carpan: 1, cezaOran: 0, cezaYuzde: 0, kademe: 0, farkYuzde: 0, aktif: false };
  }
  const farkOran = (sG - hG) / sG;
  const farkYuzde = Math.round(farkOran * 100);
  if (farkYuzde <= Math.round(MORAL_FARK_ESIK * 100)) {
    return { carpan: 1, cezaOran: 0, cezaYuzde: 0, kademe: 0, farkYuzde, aktif: false };
  }
  // %25 üstü her %15 dilimde +1 kademe (%5): 26-40 -> 1 (%5), 41-55 -> 2 (%10), 56-70 -> 3 (%15), 71+ -> 4 (%20)
  const kademe = Math.min(4, Math.ceil((farkYuzde - Math.round(MORAL_FARK_ESIK * 100)) / 15));
  const cezaYuzde = Math.min(Math.round(MORAL_MAX_CEZA * 100), kademe * MORAL_ADIM_YUZDE);
  const cezaOran = +(cezaYuzde / 100).toFixed(2);
  return {
    carpan: +(1 - cezaOran).toFixed(2),
    cezaOran,
    cezaYuzde,
    kademe,
    farkYuzde,
    aktif: cezaYuzde > 0
  };
}

export function savasGucuHesapla({ maxHp = 750, topAdet = 12, inciTopAdet = 0, seviye = 1 } = {}) {
  const hp = Math.max(100, Number(maxHp) || 750);
  const top = Math.max(0, Number(topAdet) || 0);
  const inci = Math.max(0, Math.min(top, Number(inciTopAdet) || 0));
  const inciOran = top > 0 ? inci / top : 0;
  const sv = Math.max(1, Number(seviye) || 1);
  return Math.round(hp * 0.40 + top * (12 + inciOran * 10) + sv * 15);
}

// Batışta savaş gücüne göre 1'den 5'e kadar Kral Katili Sikkesi kaybı (cüzdan 0'ın altına inmez!)
export function batisSikkeKaybi(savasGucu = 0) {
  const g = Math.max(0, Number(savasGucu) || 0);
  if (g >= 2900) return 5;
  if (g >= 2200) return 4;
  if (g >= 1500) return 3;
  if (g >= 900)  return 2;
  return 1;
}

export function kanunsuzTetiklenirMi({ haritaId = 'map3', saldiranGuc = 0, kurbanGuc = 0, kurbanSancakli = false, kurbanIlkVurdu = false } = {}) {
  if (haritaId !== 'map3') return false;
  if (kurbanSancakli || kurbanIlkVurdu) return false;
  if (saldiranGuc <= 0 || kurbanGuc <= 0) return false;
  return (saldiranGuc - kurbanGuc) / saldiranGuc >= KANUNSUZ_GUC_FARK_ORAN;
}

export function kanunsuzOdulAltin(saldiranGuc = 1000) {
  return Math.max(600, Math.min(4500, Math.round((Number(saldiranGuc) || 1000) * 0.75)));
}

// ─── Seafight Mantığı Kapalı Teklif İhale + %5 Filo Adası Pazar Haracı ───
export const IHALE_KAYIP_KESINTI = 1.00;   // Klasik Seafight: verilen teklif altını geri dönmez (yanar)
export const IHALE_YANAN_ORAN = 0.95;      // %95 kalıcı yanar (Altın lavabosu)
export const IHALE_FILO_HARAC_ORAN = 0.05; // %5 Filo Adası sahibi filolara eşit "Pazar Haracı"!

export const IHALE_URUNLERI = [
  {
    id: 'buyuk_firkateyn',
    kod: 'buyuk_firkateyn',
    gemiId: 'elit_gemi_v2',
    elit: true,
    ad: 'Büyük Fırkateyn',
    stat: '2.250 Can · 35 Top · 12 Zırh · +7m Menzil',
    renk: '#ffe278'
  },
  {
    id: 'inci_top',
    kod: 'inci_top',
    ad: '1× İnci Top',
    stat: '130m · %75 İsabet · 2.50 sn · %8 Zırh Delme',
    renk: '#7ee4ff'
  },
  {
    id: 'inci_guverte',
    kod: 'inci_guverte',
    ad: '1× İnci Güverte',
    stat: '+4 Top · +%4 Can · +%2 Hız · %1.5 Engel',
    renk: '#7ee4ff'
  },
  {
    id: 'kar_gullesi',
    kod: 'kar_gullesi_10000',
    ad: '10.000× Kar Güllesi',
    stat: '+%8 Buz Hasarı & 3.5 sn Yavaşlatma',
    renk: '#8ceeff'
  },
  {
    id: 'kara_barut',
    kod: 'kara_barut_1000',
    ad: '1.000× Kara Barut',
    stat: '+%6 Salvo Hasarı',
    renk: '#ffb866'
  }
];

export function ihaleTeklifTutarTemizle(deger) {
  if (typeof deger === 'number') {
    if (!Number.isFinite(deger)) return 0;
    return Math.max(0, Math.min(999999999, Math.floor(deger)));
  }
  const rakam = String(deger ?? '').replace(/[^\d]/g, '');
  if (!rakam) return 0;
  return Math.max(0, Math.min(999999999, parseInt(rakam, 10) || 0));
}

export function ihaleSaatBilgi(simdiMs = Date.now()) {
  const d = new Date(simdiMs);
  const gunAnahtar = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  const saatAnahtar = `${gunAnahtar}_${String(d.getUTCHours()).padStart(2, '0')}`;
  const kalanSn = Math.max(1, 3600 - (d.getUTCMinutes() * 60 + d.getUTCSeconds()));
  return { saatAnahtar, kalanSn };
}

export function ihaleHaracPayi(tutar = 0) {
  const t = Math.max(0, Math.round(Number(tutar) || 0));
  return Math.round(t * IHALE_FILO_HARAC_ORAN);
}

export function aktifIhaleSlotlariAl(simdiMs = Date.now()) {
  const { saatAnahtar, kalanSn } = ihaleSaatBilgi(simdiMs);
  return {
    saatAnahtar,
    kalanSn,
    kalanSaatSn: kalanSn,
    urunler: IHALE_URUNLERI.map(u => ({ ...u, kalanSn }))
  };
}

// Teklif sonucu kesinti ve Filo Adası Pazar Haracı dağılımı hesaplayıcı
// · Klasik Seafight: harcanan tüm teklif altınının %5'i Filo Adası sahibi filolara Pazar Haracı olarak ayrılır, %95'i yanar.
export function ihaleHaracDagit(kazananTeklif = 0, kaybedenToplam = 0, adaSahibiFilolar = []) {
  const k = Math.max(0, Math.round(Number(kazananTeklif) || 0));
  const kay = Math.max(0, Math.round(Number(kaybedenToplam) || 0));
  const kayipKesinti = Math.round(kay * IHALE_KAYIP_KESINTI);
  const kayipIade = Math.max(0, kay - kayipKesinti);
  const toplamYanan = k + kayipKesinti;
  const toplamHarac = Math.round(k * IHALE_FILO_HARAC_ORAN) + Math.round(kay * IHALE_FILO_HARAC_ORAN);
  const netSilinen = Math.max(0, toplamYanan - toplamHarac);
  const filoSayi = Array.isArray(adaSahibiFilolar) ? adaSahibiFilolar.length : Math.max(0, Math.floor(Number(adaSahibiFilolar) || 0));
  const filoBasiHarac = filoSayi > 0 ? Math.floor(toplamHarac / filoSayi) : 0;
  return {
    kazananTeklif: k,
    kaybedenToplam: kay,
    kayipIade,
    kayipKesinti,
    toplamHarac,
    netSilinen,
    filoSayi,
    filoBasiHarac
  };
}
