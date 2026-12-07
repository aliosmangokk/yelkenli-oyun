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

// Aktif V2 (Seafight Space + Kademe Bazlı Reload Mekaniği) Top Tablosu:
// · Demir Top: 5.0 sn dolum · 70 m menzil  · %50 İsabet · ±%15 Sapma
// · Altın Top: 4.0 sn dolum · 90 m menzil  · %65 İsabet · ±%15 Sapma
// · İnci Top:  2.5 sn dolum · 130 m menzil · %75 İsabet · ±%15 Sapma · +%8 Zırh Delme
export const V2_TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 350,  ad: 'Demir Top', hasar: 2.20, dolum: 5.00, menzil: 70,  isabet: 50, sapma: 15, kritik: 8.0,  zirhDelmeBaz: 0, sans: .04, renkKod: '#cbd5e1', etiket: 'Demir Top', kaliteSinif: 1 },
  { sv: 2, para: 'altin', fiyat: 1400, ad: 'Altın Top', hasar: 2.60, dolum: 4.00, menzil: 90,  isabet: 65, sapma: 15, kritik: 14.0, zirhDelmeBaz: 0, sans: .07, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 3, para: 'inci',  fiyat: 45,   ad: 'İnci Top',  hasar: 3.00, dolum: 2.50, menzil: 130, isabet: 75, sapma: 15, kritik: 22.0, zirhDelmeBaz: 8, sans: .10, renkKod: '#7dd8ff', etiket: 'İnci Top',  kaliteSinif: 3 }
];

// Mühimmat (Gülle) sadece hasar çarpanı ve özel etki taşıyıcısı olarak çalışır (isabet/sapma toptan ve manevradan gelir)
export const GULLE_HASAR_CARPANI = {
  demir: 1.00,
  kar: 1.15
};

export function gulleCarpaniAl(muhimmat = 'demir') {
  return GULLE_HASAR_CARPANI[muhimmat] || 1.00;
}

// V2 Kuralı: Havada her 10 top için 1 görsel gülle gider (10→1, 20→2, ..., 60→6, 70→7; üst sınır 8)
export function v2GorselGulleSayisi(topAdet) {
  const n = Math.max(0, Math.floor(Number(topAdet) || 0));
  if (n <= 0) return 0;
  return Math.max(1, Math.min(8, Math.round(n / 10)));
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

// Aktif V2 Yetenek Metinleri (Space Oto-Saldırı + Kademe Reload & İsabet/Kaçınma Dengesi)
export const V2_SKILL_YAMA = {
  'I-1': {
    ad: 'Barut Kurutma',
    kisa: 'Hızlı Top Dolumu',
    degerler: ['%3.0 hızlı dolum', '%6.0 hızlı dolum', '%9.0 hızlı dolum'],
    ozet: 'Gemideki Demir (5 sn), Altın (4 sn) ve İnci (2.5 sn) tüm top kademelerinin yeniden dolma döngüsünü kalıcı olarak hızlandırır.'
  },
  'I-4': {
    ad: 'Usta Topçu Nişanı',
    kisa: '+%9 Top İsabeti',
    degerler: ['+%3 İsabet', '+%6 İsabet', '+%9 İsabet'],
    ozet: 'Tüm top kademelerinin (Demir %50 · Altın %65 · İnci %75) taban isabet yüzdesini artırarak manevra yapan rakiplere karşı ıskayı azaltır.'
  },
  'I-6': {
    ad: 'VOLKAN KIYAMETİ',
    kisa: '4 Salvo Kor Patlaması',
    degerler: ['26 + Hedefin %7 Maks. Canı Kor Patlaması (14 sn bekleme)'],
    ozet: '10 sn içinde aynı hedefe 4 top salvosu isabet ettirdiğinde büyük Kor Patlaması patlatır (NPC tavan 90) ve tüm top dolumlarını 0.8 sn ileri sarar.'
  },
  'II-4': {
    ad: 'Savaş Manevrası',
    kisa: 'Çatışmada Hız & Dönüş',
    degerler: ['+%3 Hız · +%5 Dönüş', '+%6 Hız · +%10 Dönüş', '+%9 Hız · +%15 Dönüş'],
    ozet: 'Aktif çatışmadayken (son 5 sn içinde ateş ettiğinde veya hasar aldığında) geminin seyir hızını ve dümen kıvraklığını artırır.'
  }
};

export function atisModuSec(mod = VARSAYILAN_ATIS_MODU) {
  aktifAtisModu = mod === 'v1' ? 'v1' : 'v2';
  return aktifAtisModu;
}
