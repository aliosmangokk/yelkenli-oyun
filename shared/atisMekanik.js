// Yelkenli Oyun — Atış Mekaniği Arşivi & Mod Seçici (V1 QWE Borda ⇄ V2 Seafight Space)
// · V1 ('v1'): Klasik Q (Sol Borda) / W (Ön Ağır Salvo) / E (Sağ Borda) yönlü manuel atış sistemi (korunmuş arşiv).
// · V2 ('v2'): Seafight tarzı Space (Aç/Kapa) otomatik saldırı + her 10 topa 1 görsel gülle + kademe bazlı bağımsız dolum döngüsü
//              (Demir Top: 4.0s · 60m · %50 İsabet | Altın Top: 3.0s · 80m · %65 İsabet | İnci Top: 2.0s · 120m · %75 İsabet · ±%15 Sapma).

export const VARSAYILAN_ATIS_MODU = 'v2';
let aktifAtisModu = VARSAYILAN_ATIS_MODU;

export function atisModuAl() {
  return aktifAtisModu;
}

export function v2SpaceAktifMi() {
  return aktifAtisModu === 'v2';
}

// Kayıtlı V1 (Q/W/E Borda Mekaniği) Top Tablosu — İleride V1'e tek satırla geri dönmek için korunur
export const V1_TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 350,  ad: 'Demir Top', hasar: 2.50, dolum: 2.80, menzil: 74,  isabet: 80, sapma: 15, kritik: 8.0,  zirhDelmeBaz: 0, sans: .04, renkKod: '#cbd5e1', etiket: 'Demir Top', kaliteSinif: 1 },
  { sv: 2, para: 'altin', fiyat: 1400, ad: 'Altın Top', hasar: 3.40, dolum: 2.55, menzil: 82,  isabet: 80, sapma: 15, kritik: 14.0, zirhDelmeBaz: 0, sans: .07, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 3, para: 'inci',  fiyat: 45,   ad: 'İnci Top',  hasar: 4.50, dolum: 2.40, menzil: 108, isabet: 80, sapma: 15, kritik: 22.0, zirhDelmeBaz: 8, sans: .10, renkKod: '#7dd8ff', etiket: 'İnci Top',  kaliteSinif: 3 }
];

// Aktif V2 (Seafight Space + Kademe Bazlı Reload & 20m Optimum Menzil Halkası Mekaniği) Top Tablosu:
// · En hızlı top dahi MIN_TOP_DOLUM_SN (1.80 sn) altında ateş edemez; her topun [Menzil - 20m .. Menzil] aralığı Optimum Atış Halkasıdır.
// · Toplarda yalnızca 6 net özellik paylaşılır: İsabet · Kritik Şansı · Menzil · Kritik Hasar · Doldurma Süresi · Zırh Delme.
export const MIN_TOP_DOLUM_SN = 1.80;
export const OPTIMUM_MENZIL_FARK = 20;

export const V2_TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 350,  ad: 'Demir Top', hasar: 2.35, dolum: 5.00, menzil: 80,  isabet: 54, sapma: 20, kritik: 10.0, kritikHasar: 40.0, zirhDelmeBaz: 0, sans: .04, renkKod: '#cbd5e1', etiket: 'Demir Top', kaliteSinif: 1 },
  { sv: 2, para: 'altin', fiyat: 1400, ad: 'Altın Top', hasar: 3.15, dolum: 4.00, menzil: 105, isabet: 64, sapma: 20, kritik: 15.0, kritikHasar: 40.0, zirhDelmeBaz: 0, sans: .07, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 3, para: 'inci',  fiyat: 800,  ad: 'İnci Top',  hasar: 3.90, dolum: 3.00, menzil: 150, isabet: 75, sapma: 20, kritik: 20.0, kritikHasar: 40.0, zirhDelmeBaz: 0, sans: .10, renkKod: '#68d4ee', etiket: '1. Seviye', kaliteSinif: 3 }
];

// İnci Top Gelişim Tablosu (1.–5. Seviye aktif; sadeleştirilmiş model: yalnız İsabet %75 → %85 yükselir!)
// · Zırh Delme toplardan kaldırıldı (%0); Yetenek Ağacına bağlanacak.
// · Sürekli Menzil Tavanı: 175 m (150m taban + gemi/yetenek/yemin ile 175m) · Normal Kritik Tavanı: %60
export const AKTIF_MAX_INCI_TOP_SV = 5;
export const AKTIF_MAX_OZEL_TOP_SV = 5;
export const MAX_TOP_MENZIL = 175;
export const MAX_KRITIK_SANS = 60;
export const MAX_ZIRH_DELME = 16;

export const INCI_TOP_GELISIM_TABLO = [
  { sv: 1,  isabet: 75.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 0,    renk: '#68d4ee' },
  { sv: 2,  isabet: 77.5, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 150,  renk: '#4cd8ff' },
  { sv: 3,  isabet: 80.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 240,  renk: '#42e8dc' },
  { sv: 4,  isabet: 82.5, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 360,  renk: '#e8c46c' },
  { sv: 5,  isabet: 85.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 520,  renk: '#ffe074' },
  { sv: 6,  isabet: 86.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 730,  renk: '#ffad5c' },
  { sv: 7,  isabet: 87.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 1000, renk: '#ff9454' },
  { sv: 8,  isabet: 88.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 1350, renk: '#ff7a5c' },
  { sv: 9,  isabet: 89.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 1800, renk: '#ff9664' },
  { sv: 10, isabet: 90.0, kritik: 20.0, menzil: 150, kritikHasar: 40.0, dolum: 3.00, zirhDelme: 0.0, maliyet: 2400, renk: '#ffcf68' }
];

export function inciTopSeviyeVeri(gSv = 1) {
  const idx = Math.max(0, Math.min(INCI_TOP_GELISIM_TABLO.length - 1, Math.floor(Number(gSv) || 1) - 1));
  return INCI_TOP_GELISIM_TABLO[idx];
}

// ============================================================================
// 4. KADEME EFSANEVİ ÖZEL TOPLAR (1.–5. Seviye · Pasif 1. Seviyeden Aktif!)
// · Tüm statlar sade ve sabit: 3.00 sn Dolum · 150 m Menzil · %75 İsabet · %20 Kritik · +%40 Kritik Hasar · %0 Zırh Delme
// · Taban Hasar 3.96 → 4.40 + tek gelişen imza pasif (Sv.1 ≈ 3.Sv İnci; Sv.3 > 5.Sv İnci; Sv.5 tüm 4 topta eşit zirve DPS!)
// · Ekonomi: Tüccar'dan 1.200 İnci + 120 Ruh Kristali ile Sv.1 alış; Demirci'de 3× Sv.N + (İnci + Ruh Kristali) → 2× Sv.(N+1)!
// ============================================================================
export const OZEL_TOP_BIRLESIM_GIRD = 3;
export const OZEL_TOP_BIRLESIM_CIKT = 2;
// V2 ateş grupları: 3 = Birleşik 3.00 sn Ana Salvo (İnci + 4 Efsanevi Top, pasifleri bağımsız), 2 = Altın (4.00 sn), 1 = Demir (5.00 sn)
export const TUM_V2_KADEMELER = [3, 2, 1];

export const OZEL_TOP_TABAN_STAT = {
  dolum: 3.00,
  menzil: 150,
  isabet: 75.0,
  sapma: 20,
  kritik: 20.0,
  kritikHasar: 40.0,
  zirhDelme: 0.0
};

export const OZEL_TOP_HASAR_TABLO = [3.96, 4.06, 4.16, 4.28, 4.40];
export const OZEL_TOP_SV_RENK = {
  1: '#9ad8ff',
  2: '#5ee0d8',
  3: '#ffd27a',
  4: '#ff9658',
  5: '#ffdf6e'
};

// 3× Sv.N → 2× Sv.(N+1) birleşim işçiliği (başarısız denemede 3 top ASLA kırılmaz/silinmez, yalnız işçilik gider & Har Barı dolar!)
export const OZEL_TOP_DEMIRCI_MALIYET = {
  1: { inci: 250, ruhKristal: 40 },  // 1 → 2
  2: { inci: 420, ruhKristal: 70 },  // 2 → 3
  3: { inci: 650, ruhKristal: 110 }, // 3 → 4
  4: { inci: 950, ruhKristal: 160 }  // 4 → 5
};

// Şarapnel parçasının sıçradığı yarıçap (m, gemi merkezinden gemi merkezine). Sunucu ve istemci buradan okur.
export const SARAPNEL_YARICAP = 100;

export const OZEL_TOPLAR = [
  {
    id: 'kiyamet',
    kademeSv: 4,
    ad: 'Kıyamet Topu',
    kisaAd: 'Kıyamet',
    ikonEmoji: '★',
    renkKod: '#ff9248',
    vurguRenk: '#ff6e2e',
    fiyatInci: 1200,
    fiyatKristal: 120,
    pasifAd: 'Kıyamet Patlaması',
    pasifEtiket: 'Dördüncü Salvoda Yıkıcı Darbe',
    efsaneHikaye: 'Batık kalelerin surlarını yerle bir etmek için dökülmüş ağır imparatorluk bombardı. Namlusunda biriken kor basıncı, dördüncü salvoda düşman bordasını titreten yıkıcı bir Kıyamet Patlaması olarak boşalır.',
    pasifTablo: [
      { sv: 1, salvoHer: 4, ekHasarYuzde: 20 },
      { sv: 2, salvoHer: 4, ekHasarYuzde: 30 },
      { sv: 3, salvoHer: 4, ekHasarYuzde: 40 },
      { sv: 4, salvoHer: 4, ekHasarYuzde: 50 },
      { sv: 5, salvoHer: 4, ekHasarYuzde: 60 }
    ]
  },
  {
    id: 'abis',
    kademeSv: 5,
    ad: 'Ruh Yankısı Topu',
    kisaAd: 'Ruh Yankısı',
    ikonEmoji: '★',
    renkKod: '#67d8f0',
    vurguRenk: '#3cc4e8',
    fiyatInci: 1200,
    fiyatKristal: 120,
    pasifAd: 'Ruh Yankısı',
    pasifEtiket: 'Çift Namludan Yankılanan İkinci Darbe',
    efsaneHikaye: 'Derin akıntılardan çıkarılan batık sancak gemisinin çift namlulu yadigârı. Denizlerin unutulmuş komutasıyla ateşlenen her üçüncü salvo, ardından düşman gövdesini sarsan ikinci bir hayalet yankı savurur.',
    pasifTablo: [
      { sv: 1, salvoHer: 3, gecikmeSn: 0.45, yankiYuzde: 15.0 },
      { sv: 2, salvoHer: 3, gecikmeSn: 0.45, yankiYuzde: 22.5 },
      { sv: 3, salvoHer: 3, gecikmeSn: 0.45, yankiYuzde: 30.0 },
      { sv: 4, salvoHer: 3, gecikmeSn: 0.45, yankiYuzde: 37.5 },
      { sv: 5, salvoHer: 3, gecikmeSn: 0.45, yankiYuzde: 45.0 }
    ]
  },
  {
    id: 'gazap',
    kademeSv: 6,
    ad: 'Kızıl Har Topu',
    kisaAd: 'Kızıl Har',
    ikonEmoji: '★',
    renkKod: '#f0525e',
    vurguRenk: '#d92d3e',
    fiyatInci: 1200,
    fiyatKristal: 120,
    pasifAd: 'Har Barı',
    pasifEtiket: 'Uzayan Muharebede Yükselen Savaş Harı',
    efsaneHikaye: 'Önünde imparatorluk zırh kalkanı taşıyan acımasız açık deniz muharebe topu. Muharebe uzadıkça namludaki Har Barı kızışır; sancağının ardından sulara koyu kızıl bir şeref izi bırakır.',
    pasifTablo: [
      { sv: 1, esikVurus: 400, maxHasarYuzde: 5.0,  azalmaBasSn: 30 },
      { sv: 2, esikVurus: 375, maxHasarYuzde: 7.5,  azalmaBasSn: 30 },
      { sv: 3, esikVurus: 350, maxHasarYuzde: 10.0, azalmaBasSn: 30 },
      { sv: 4, esikVurus: 325, maxHasarYuzde: 12.5, azalmaBasSn: 30 },
      { sv: 5, esikVurus: 300, maxHasarYuzde: 15.0, azalmaBasSn: 30 }
    ]
  },
  {
    id: 'sarapnel',
    kademeSv: 7,
    ad: 'Şarapnel Topu',
    kisaAd: 'Şarapnel',
    ikonEmoji: '★',
    renkKod: '#f4cf72',
    vurguRenk: '#e5a835',
    fiyatInci: 1200,
    fiyatKristal: 120,
    pasifAd: 'Çelik Şarapnel',
    pasifEtiket: 'Yakın Filoya Saçılan Çelik Şarapnel',
    efsaneHikaye: 'Geniş çan ağızlı ağır donanma karonadı. İsabet anında dağılan dövme çelik parçaları yan yana seyreden düşman gemilerini tek hamlede biçer; teke tek düellolarda gövdede derin sekme yarıkları açar.',
    pasifTablo: [
      { sv: 1, yaricapM: SARAPNEL_YARICAP, hedefSayi: 1, sicramaYuzde: 18, tekHedefYuzde: 5  },
      { sv: 2, yaricapM: SARAPNEL_YARICAP, hedefSayi: 1, sicramaYuzde: 22, tekHedefYuzde: 7  },
      { sv: 3, yaricapM: SARAPNEL_YARICAP, hedefSayi: 2, sicramaYuzde: 26, tekHedefYuzde: 9  },
      { sv: 4, yaricapM: SARAPNEL_YARICAP, hedefSayi: 2, sicramaYuzde: 30, tekHedefYuzde: 11 },
      { sv: 5, yaricapM: SARAPNEL_YARICAP, hedefSayi: 3, sicramaYuzde: 35, tekHedefYuzde: 13 }
    ]
  }
];

export const OZEL_TOP_BY_ID = Object.fromEntries(OZEL_TOPLAR.map(t => [t.id, t]));
export const OZEL_TOP_BY_SV = Object.fromEntries(OZEL_TOPLAR.map(t => [t.kademeSv, t]));

export function ozelTopBul(idVeyaSv) {
  if (!idVeyaSv) return null;
  if (typeof idVeyaSv === 'number') return OZEL_TOP_BY_SV[idVeyaSv] || null;
  const k = String(idVeyaSv);
  return OZEL_TOP_BY_ID[k] || OZEL_TOP_BY_SV[Number(k)] || null;
}

export function ozelTopTipiAl(esya) {
  if (!esya || typeof esya !== 'object') return '';
  if (esya.ozelTip && OZEL_TOP_BY_ID[esya.ozelTip]) return esya.ozelTip;
  const sv = Number(esya.sv) || 0;
  if (sv >= 4 && OZEL_TOP_BY_SV[sv]) return OZEL_TOP_BY_SV[sv].id;
  return '';
}

const fmtYuzde = v => Number(v).toFixed(1).replace(/\.0$/, '');

export function ozelTopPasifMetin(ozelTip, gSv = 1) {
  const ot = ozelTopBul(ozelTip);
  if (!ot) return '';
  const sv = Math.max(1, Math.min(ot.pasifTablo.length, Math.floor(Number(gSv) || 1)));
  const p = ot.pasifTablo[sv - 1];
  if (ot.id === 'kiyamet') {
    return `Her dördüncü salvoda namludan kopan kor dalgası, hedef bordada +%${fmtYuzde(p.ekHasarYuzde)} ek yıkım gücüyle patlar.`;
  }
  if (ot.id === 'abis') {
    return `Her üçüncü salvonun hemen ardından, suların hafızasından doğan ikinci bir hayalet yankı salvosu %${fmtYuzde(p.yankiYuzde)} güçle düşman gövdesine iner.`;
  }
  if (ot.id === 'gazap') {
    return sv > 1
      ? `Har Barı her seviyede daha hızlı dolar; muharebe uzadıkça +%${fmtYuzde(p.maxHasarYuzde)}'e kadar ek hasar kazandırır ve geminin ardından suya kızıl damla izi bırakır.`
      : `Ateş ettikçe namludaki Har Barı kızışır; muharebe uzadıkça +%${fmtYuzde(p.maxHasarYuzde)}'e kadar ek hasar kazandırır ve geminin ardından suya kızıl damla izi bırakır.`;
  }
  const hedefMetin = p.hedefSayi > 1 ? `${p.hedefSayi} yakın düşman gemisine` : 'yakın düşman gemisine';
  return `İsabet anında çevredeki ${hedefMetin} %${fmtYuzde(p.sicramaYuzde)} çelik şarapnel saçar; teke tek düelloda hedef gövdede +%${fmtYuzde(p.tekHedefYuzde)} ek sekme hasarı bırakır.`;
}

export function ozelTopPasifDegerKisa(ozelTip, gSv = 1) {
  const ot = ozelTopBul(ozelTip);
  if (!ot) return '';
  const sv = Math.max(1, Math.min(ot.pasifTablo.length, Math.floor(Number(gSv) || 1)));
  const p = ot.pasifTablo[sv - 1];
  if (ot.id === 'kiyamet') return `+%${fmtYuzde(p.ekHasarYuzde)} Yıkım`;
  if (ot.id === 'abis') return `%${fmtYuzde(p.yankiYuzde)} Yankı Gücü`;
  if (ot.id === 'gazap') return sv > 1 ? `Daha hızlı dolum · +%${fmtYuzde(p.maxHasarYuzde)}` : `+%${fmtYuzde(p.maxHasarYuzde)} Savaş Harı`;
  return `${p.hedefSayi} hedef · %${fmtYuzde(p.sicramaYuzde)} (Düello +%${fmtYuzde(p.tekHedefYuzde)})`;
}

export function ozelTopSeviyeVeri(ozelTip, gSv = 1) {
  const ot = ozelTopBul(ozelTip);
  if (!ot) return null;
  const sv = Math.max(1, Math.min(AKTIF_MAX_OZEL_TOP_SV, Math.floor(Number(gSv) || 1)));
  const p = ot.pasifTablo[sv - 1];
  const sonrakiMaliyet = sv < AKTIF_MAX_OZEL_TOP_SV ? OZEL_TOP_DEMIRCI_MALIYET[sv] : null;
  return {
    id: ot.id,
    kademeSv: ot.kademeSv,
    ad: ot.ad,
    sv,
    hasar: OZEL_TOP_HASAR_TABLO[sv - 1],
    ...OZEL_TOP_TABAN_STAT,
    renk: OZEL_TOP_SV_RENK[sv] || ot.renkKod,
    temaRenk: ot.renkKod,
    pasifAd: ot.pasifAd,
    pasif: p,
    pasifDegerKisa: ozelTopPasifDegerKisa(ot.id, sv),
    pasifAciklama: ozelTopPasifMetin(ot.id, sv),
    maliyetInci: sonrakiMaliyet ? sonrakiMaliyet.inci : 0,
    maliyetKristal: sonrakiMaliyet ? sonrakiMaliyet.ruhKristal : 0
  };
}

// Demirci Harı (%0–100 Garanti Barı — top asla kırılmaz; her başarısız denemede Har dolar, %100'de sonraki deneme garantili geçer!)
export const DEMIRCI_HAR_TABLO = {
  1: { sans: 80, harArtis: 50 }, // 1 → 2
  2: { sans: 65, harArtis: 35 }, // 2 → 3
  3: { sans: 50, harArtis: 34 }, // 3 → 4
  4: { sans: 35, harArtis: 25 }, // 4 → 5
  5: { sans: 28, harArtis: 25 },
  6: { sans: 24, harArtis: 25 },
  7: { sans: 20, harArtis: 25 },
  8: { sans: 18, harArtis: 25 },
  9: { sans: 15, harArtis: 25 }
};

export function demirciHarBilgi(kaynakSv = 1) {
  const sv = Math.max(1, Math.min(9, Math.floor(Number(kaynakSv) || 1)));
  return DEMIRCI_HAR_TABLO[sv] || { sans: 35, harArtis: 25 };
}

// Mühimmat (Gülle) sadece hasar çarpanı ve özel etki taşıyıcısı olarak çalışır (isabet/sapma toptan ve manevradan gelir)
export const GULLE_HASAR_CARPANI = {
  demir: 1.00,
  kar: 1.08,
  kor: 1.08,
  firtina: 1.08,
  havai: 1.08 // Havai Fişek Güllesi: ek etkisi yok, farkı yalnız görüntüsü
};

// Kor Güllesi isabetinden sonra geminin yanma süresi (sn). Yanma ek can götürmez; sürdükçe gemi tamir edilemez.
export const KOR_YANMA_SN = 5;

// Fırtına Çağıran: bir geminin üstünde ilk 3 salvonun verdiği hasarın %10'u birikir, 4. salvoda toplamı ek hasar olarak patlar ve sayaç başa döner.
// Gemi FIRTINA_BAG_SN boyunca hiç hasar almazsa bağ kopar, yük silinir (shared/sim.js firtinaYukle)
export const FIRTINA_YUK_SALVO = 3;
export const FIRTINA_PAY = 0.10;
export const FIRTINA_BAG_SN = 8;

// Oyuncunun atabildiği gülleler; bilinmeyen her değer demire düşer
const OYUNCU_GULLELERI = new Set(['kar', 'kor', 'firtina', 'havai']);
export function gecerliGulle(muhimmat) {
  return OYUNCU_GULLELERI.has(muhimmat) ? muhimmat : 'demir';
}

export function gulleCarpaniAl(muhimmat = 'demir') {
  return GULLE_HASAR_CARPANI[muhimmat] || 1.00;
}

// V2 Kuralı: 1-9 top → 1 gülle, 10. toptan itibaren 2 gülle; sonrası her 10 top için 1 (30→3, ..., 70→7; üst sınır 8)
export function v2GorselGulleSayisi(topAdet) {
  const n = Math.max(0, Math.floor(Number(topAdet) || 0));
  if (n <= 0) return 0;
  return Math.max(n >= 10 ? 2 : 1, Math.min(8, Math.round(n / 10)));
}

// Kayıtlı V1 Yetenek Metinleri (V1 moduna dönüldüğünde kullanılır)
export const V1_SKILL_YAMA = {
  'I-1': {
    ad: 'Barut Kurutma',
    kisa: 'Hızlı Borda Dolumu',
    degerler: ['%2.5 hızlı dolum', '%5.0 hızlı dolum', '%7.5 hızlı dolum'],
    ozet: 'Sol (Q) ve Sağ (E) borda toplarının yeniden dolma süresini kalıcı olarak kısaltır.'
  },
  'I-4': {
    ad: 'İkiz Borda Dansı',
    kisa: 'Q → E Çapraz Hasar',
    degerler: ['+%6 İkinci Borda', '+%12 İkinci Borda', '+%18 İkinci Borda'],
    ozet: 'Bir bordayı ateşledikten sonraki 4.5 sn içinde karşı bordayı ateşlersen ikinci atış ek hasar vurur.'
  },
  'I-6': {
    ad: 'VOLKAN KIYAMETİ',
    kisa: '3 Yönlü Kor Patlaması',
    degerler: ['26 + Hedefin %7 Maks. Canı Kor Patlaması (14 sn bekleme)'],
    ozet: '7 sn içinde aynı hedefe 3 farklı silahla (Q + W + E veya Zıpkın) vurduğunda büyük Kor Patlaması patlatır (NPC tavan 90) ve borda dolumunu 1.5 sn kısaltır.'
  },
  'II-4': {
    ad: 'Fırtına Nefesi',
    kisa: 'Güçlü Rüzgâr (5)',
    degerler: ['-1.5 sn · +%10 Dönüş', '-3.0 sn · +%20 Dönüş', '-4.5 sn · +%30 Dönüş'],
    ozet: 'Rüzgâr Patlaması (5) bekleme süresini kısaltır ve aktifken dümen dönüşünü hızlandırır.'
  }
};

// Aktif V2 Yetenek Metinleri (Sade, net ve süreli açıklamalar)
export const V2_SKILL_YAMA = {
  'I-1': {
    ad: 'Barut Kurutma',
    kisa: 'Hızlı Top Dolumu',
    degerler: ['%3 hızlı dolum', '%6 hızlı dolum', '%9 hızlı dolum'],
    ozet: 'Tüm toplarının dolum süresini kalıcı olarak hızlandırır (en az 1.80 sn).'
  },
  'I-4': {
    ad: 'Usta Topçu Nişanı',
    kisa: 'Top İsabeti',
    degerler: ['+%3 İsabet', '+%6 İsabet', '+%9 İsabet'],
    ozet: 'Tüm toplarının isabet oranını kalıcı olarak artırır.'
  },
  'I-6': {
    ad: 'VOLKAN KIYAMETİ',
    kisa: '4 Salvo Kor Patlaması',
    degerler: ['26 + Hedefin %7 Canı patlama & -0.8 sn dolum (14 sn bekleme)'],
    ozet: '10 sn içinde aynı hedefe 4 salvo tutturduğunda kor patlaması vurur ve top dolumunu 0.8 sn hızlandırır (14 sn bekleme).'
  },
  'II-4': {
    ad: 'Savaş Manevrası',
    kisa: 'Çatışma Hızı & Dönüş',
    degerler: ['5 sn +%3 Hız · +%5 Dönüş', '5 sn +%6 Hız · +%10 Dönüş', '5 sn +%9 Hız · +%15 Dönüş'],
    ozet: 'Ateş ettiğinde veya hasar aldığında 5 sn boyunca seyir ve dönüş hızın artar.'
  }
};

export function atisModuSec(mod = VARSAYILAN_ATIS_MODU) {
  aktifAtisModu = mod === 'v1' ? 'v1' : 'v2';
  return aktifAtisModu;
}
