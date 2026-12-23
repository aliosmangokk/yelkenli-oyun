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
  { sv: 1, para: 'altin', fiyat: 350,  ad: 'Demir Top', hasar: 2.35, dolum: 4.20, menzil: 72,  isabet: 54, sapma: 20, kritik: 10.0, kritikHasar: 45.0, zirhDelmeBaz: 0, sans: .04, renkKod: '#cbd5e1', etiket: 'Demir Top', kaliteSinif: 1 },
  { sv: 2, para: 'altin', fiyat: 1400, ad: 'Altın Top', hasar: 3.15, dolum: 3.45, menzil: 90,  isabet: 64, sapma: 20, kritik: 15.0, kritikHasar: 45.0, zirhDelmeBaz: 0, sans: .07, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 3, para: 'inci',  fiyat: 800,  ad: 'İnci Top',  hasar: 3.90, dolum: 2.50, menzil: 130, isabet: 75, sapma: 20, kritik: 22.0, kritikHasar: 45.0, zirhDelmeBaz: 8, sans: .10, renkKod: '#68d4ee', etiket: '1. Seviye', kaliteSinif: 3 }
];

// İnci Top 9 Aşamalı Gelişim Tablosu (1. Seviye Temel → 10. Seviye Zirve; şu an 1.–5. Seviye aktif!)
// · 10. Seviyede 1. Seviyeye göre saf toplam hasar farkı ~%30 (%29.81), tüm tavanlar kilitli:
//   · Sürekli Menzil Tavanı: 150 m · Normal Kritik Tavanı: %60 (yarım menzil hariç) · Zırh Delme Tavanı: %15
export const AKTIF_MAX_INCI_TOP_SV = 5;
export const MAX_TOP_MENZIL = 150;
export const MAX_KRITIK_SANS = 60;
export const MAX_ZIRH_DELME = 16;

export const INCI_TOP_GELISIM_TABLO = [
  { sv: 1,  isabet: 75.0, kritik: 22.0, menzil: 130, kritikHasar: 45.0, dolum: 2.50, zirhDelme: 8.0,  maliyet: 0,    renk: '#68d4ee' },
  { sv: 2,  isabet: 75.7, kritik: 23.5, menzil: 132, kritikHasar: 46.8, dolum: 2.48, zirhDelme: 8.5,  maliyet: 150,  renk: '#4cd8ff' },
  { sv: 3,  isabet: 76.4, kritik: 25.0, menzil: 134, kritikHasar: 48.6, dolum: 2.46, zirhDelme: 9.0,  maliyet: 240,  renk: '#42e8dc' },
  { sv: 4,  isabet: 77.1, kritik: 26.5, menzil: 136, kritikHasar: 50.4, dolum: 2.44, zirhDelme: 9.5,  maliyet: 360,  renk: '#e8c46c' },
  { sv: 5,  isabet: 78.5, kritik: 29.5, menzil: 140, kritikHasar: 54.0, dolum: 2.39, zirhDelme: 10.5, maliyet: 520,  renk: '#ffe074' },
  { sv: 6,  isabet: 79.1, kritik: 31.0, menzil: 142, kritikHasar: 55.8, dolum: 2.37, zirhDelme: 11.0, maliyet: 730,  renk: '#ffad5c' },
  { sv: 7,  isabet: 79.7, kritik: 32.5, menzil: 144, kritikHasar: 57.7, dolum: 2.35, zirhDelme: 11.5, maliyet: 1000, renk: '#ff9454' },
  { sv: 8,  isabet: 80.3, kritik: 33.8, menzil: 146, kritikHasar: 59.6, dolum: 2.32, zirhDelme: 12.0, maliyet: 1350, renk: '#ff7a5c' },
  { sv: 9,  isabet: 80.6, kritik: 34.4, menzil: 147, kritikHasar: 60.5, dolum: 2.31, zirhDelme: 12.2, maliyet: 1800, renk: '#ff9664' },
  { sv: 10, isabet: 81.0, kritik: 35.0, menzil: 148, kritikHasar: 61.5, dolum: 2.30, zirhDelme: 12.5, maliyet: 2400, renk: '#ffcf68' }
];

export function inciTopSeviyeVeri(gSv = 1) {
  const idx = Math.max(0, Math.min(INCI_TOP_GELISIM_TABLO.length - 1, Math.floor(Number(gSv) || 1) - 1));
  return INCI_TOP_GELISIM_TABLO[idx];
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
  kar: 1.08
};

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
