// Yelkenli Oyun — Matematiksel Denge Motoru
// 5 Seviye (Sv.1-2 Altın, Sv.3 İnci giriş = Sv.2'den +%20, Sv.3-4-5 full hâlde denk, farklı oynayış stilleri)
// 5 Ana Top Kategorisi · 25 Top Yuvası (10 Sol + 10 Sağ + 5 Ön) · 5 Yelken Yuvası (en iyi +%5 hız) · 5 Zıpkın Seviyesi · %5-10 şanslı nadir özellikler (Can Çalma / Zırh Delme vb.)

export const TOP_KATEGORILER = [
  {
    id: 'agir', ad: 'Ağır Kuşatma', kisa: 'Ağır', stil: 'Yüksek tek salvo hasarı, yakın mesafe',
    renk: '#7a3022', kenar: '#f09468',
    hasarC: 1.24, dolumC: 1.22, menzil: 88, isabet: 80, kritik: 8
  },
  {
    id: 'seri', ad: 'Seri Karronad', kisa: 'Seri', stil: 'Çok hızlı dolum, kesintisiz ateş baskısı',
    renk: '#2e5875', kenar: '#84d0ff',
    hasarC: .80, dolumC: .78, menzil: 82, isabet: 88, kritik: 10
  },
  {
    id: 'uzun', ad: 'Uzun Külverin', kisa: 'Uzun', stil: 'Çok uzun menzil ve jilet gibi isabet',
    renk: '#2c5c46', kenar: '#76e8b0',
    hasarC: .96, dolumC: 1.06, menzil: 116, isabet: 95, kritik: 12
  },
  {
    id: 'kritik', ad: 'Suikastçı Topu', kisa: 'Kritik', stil: 'Yüksek kritik şansı ve patlayıcı hasar',
    renk: '#5a2d6b', kenar: '#da98ff',
    hasarC: .92, dolumC: .96, menzil: 96, isabet: 85, kritik: 26
  },
  {
    id: 'denge', ad: 'Amiral Denge', kisa: 'Denge', stil: 'Her mesafede tutarlı, dengeli donanma topu',
    renk: '#85642e', kenar: '#f5d27a',
    hasarC: 1.00, dolumC: 1.00, menzil: 100, isabet: 89, kritik: 13
  }
];

// 5 Seviye:
// · Sv.1-2 Altın (Sv.2 menzili mevcut menzilin tam %50'si)
// · Sv.3-4 İnci (Sv.2'den +%20 hasar · menzili mevcut menzilin tam %80'i)
// · Sv.5 İnci (hasarı Sv.4 ile birebir aynı · menzili tam %100 mevcut menzil!)
export const TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 65,  ad: 'Demir',   dpsC: 1.00, menzilC: .45, isabetEk: 0, kritikEk: 0, dolumEk: 1.00, sans: .05,  renkKod: '#cfd8e2', etiket: 'Sv.1 Altın' },
  { sv: 2, para: 'altin', fiyat: 160, ad: 'Bronz',   dpsC: 1.18, menzilC: .50, isabetEk: 2, kritikEk: 1, dolumEk: .98,  sans: .06,  renkKod: '#f0c878', etiket: 'Sv.2 Altın' },
  { sv: 3, para: 'inci',  fiyat: 3,   ad: 'Safir',   dpsC: 1.42, menzilC: .80, isabetEk: 3, kritikEk: 2, dolumEk: .96,  sans: .075, renkKod: '#7dd8ff', etiket: 'Sv.3 İnci' },
  { sv: 4, para: 'inci',  fiyat: 6,   ad: 'Zümrüt',  dpsC: 1.42, menzilC: .80, isabetEk: 4, kritikEk: 5, dolumEk: .94,  sans: .09,  renkKod: '#6effb8', etiket: 'Sv.4 İnci' },
  { sv: 5, para: 'inci',  fiyat: 9,   ad: 'Amiral',  dpsC: 1.42, menzilC: 1.00, isabetEk: 5, kritikEk: 5, dolumEk: .94,  sans: .10,  renkKod: '#ffd56b', etiket: 'Sv.5 İnci' }
];

// Nadir şanslı özellikler (%5-%10 şansla topa eklenir; maksimum %9 cap ile oyunda dengeyi asla bozmaz!)
export const TOP_OZELLIKLER = [
  { id: 'canCalma',  ad: 'Can Çalma',  birim: '%', min: 3, max: 9, renk: '#6effb8' },
  { id: 'zirhDelme', ad: 'Zırh Delme', birim: '%', min: 3, max: 9, renk: '#ff9668' },
  { id: 'ekKritik',  ad: 'Keskin Nişan', birim: '% Kritik', min: 3, max: 7, renk: '#e2a2ff' },
  { id: 'ekMenzil',  ad: 'Uzun Namlu', birim: ' m', min: 4, max: 9, renk: '#8ce6ff' }
];

// 5 Yelken Seviyesi (Gemide toplam 5 yelken yuvası: en iyi Sv.5 tek başına +%5 hız → 5 adet = +%25 hız!)
export const YELKEN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 70,  ad: 'Keten',   hizYuzde: 1.5, renkKod: '#cfd8e2', etiket: 'Sv.1 Altın' },
  { sv: 2, para: 'altin', fiyat: 180, ad: 'Branda',  hizYuzde: 2.5, renkKod: '#f0c878', etiket: 'Sv.2 Altın' },
  { sv: 3, para: 'inci',  fiyat: 3,   ad: 'İpek',    hizYuzde: 3.5, renkKod: '#7dd8ff', etiket: 'Sv.3 İnci' },
  { sv: 4, para: 'inci',  fiyat: 6,   ad: 'Kasırga', hizYuzde: 4.3, renkKod: '#6effb8', etiket: 'Sv.4 İnci' },
  { sv: 5, para: 'inci',  fiyat: 9,   ad: 'Efsane',  hizYuzde: 5.0, renkKod: '#ffd56b', etiket: 'Sv.5 İnci' }
];

// 5 Zıpkın Seviyesi (Sv.1-2 Altın, Sv.3 İnci = Sv.2'den +%20+, Sv.3-4-5 full hâlde denk ama farklı stillerde!)
export const ZIPKIN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 80,  id: 'z_sv1', ad: 'Demir Zıpkın',          renk: '#6b747d', kenar: '#b8c2cc', zipkinGuc: 20, menzil: 82, dolumC: 1.00, kritik: 5,  zirhDelme: 0, renkKod: '#cfd8e2', etiket: 'Sv.1 Altın' },
  { sv: 2, para: 'altin', fiyat: 210, id: 'z_sv2', ad: 'Çelik Dişli Zıpkın',    renk: '#9c7838', kenar: '#f0cc80', zipkinGuc: 25, menzil: 86, dolumC: .97,  kritik: 8,  zirhDelme: 0, renkKod: '#f0c878', etiket: 'Sv.2 Altın' },
  { sv: 3, para: 'inci',  fiyat: 4,   id: 'z_sv3', ad: 'Safir Kraken Zıpkını',  renk: '#357ca8', kenar: '#8ee0ff', zipkinGuc: 31, menzil: 92, dolumC: .94,  kritik: 10, zirhDelme: 3, renkKod: '#7dd8ff', etiket: 'Sv.3 İnci' },
  { sv: 4, para: 'inci',  fiyat: 7,   id: 'z_sv4', ad: 'Zümrüt Seri Zıpkın',    renk: '#237854', kenar: '#76ffb8', zipkinGuc: 29, menzil: 90, dolumC: .84,  kritik: 16, zirhDelme: 4, renkKod: '#6effb8', etiket: 'Sv.4 İnci' },
  { sv: 5, para: 'inci',  fiyat: 10,  id: 'z_sv5', ad: 'Altın Leviathan Zıpkın',renk: '#c88c1e', kenar: '#ffe890', zipkinGuc: 33, menzil: 100,dolumC: .95,  kritik: 12, zirhDelme: 9, renkKod: '#ffd56b', etiket: 'Sv.5 İnci' }
];

let uidSay = 1;
const yeniId = p => p + '_' + (uidSay++) + '_' + Math.floor(Math.random() * 99999);

// Tek bir top eşyası üretir (seviye 1..5, kategori, %5-10 şansla nadir özellik!)
export function topUret(sv = 1, kategoriId = null, rnd = Math.random, zorlaOzellik = false) {
  const s = TOP_SEVIYELER[Math.max(0, Math.min(4, sv - 1))];
  const kat = TOP_KATEGORILER.find(k => k.id === kategoriId) || TOP_KATEGORILER[Math.floor(rnd() * TOP_KATEGORILER.length)];

  // Top başına baz değerler (10 top takılınca tam borda gücüne ulaşır!)
  const hasar = +(3.4 * s.dpsC * kat.hasarC).toFixed(2);
  const dolum = +(2.2 * kat.dolumC * s.dolumEk).toFixed(2);
  const menzil = Math.round(kat.menzil * s.menzilC);
  const isabet = Math.min(99, kat.isabet + s.isabetEk);
  const kritik = Math.min(45, kat.kritik + s.kritikEk);

  // %5 - %10 şansla nadir özellik (Can Çalma %3-9, Zırh Delme %3-9, Ek Kritik, Ek Menzil)
  let ozellik = null;
  if (zorlaOzellik || rnd() < s.sans) {
    const o = TOP_OZELLIKLER[Math.floor(rnd() * TOP_OZELLIKLER.length)];
    // Sv yükseldikçe min-max içinde hafif daha yüksek değer gelme eğilimi (ama asla %9'u geçmez!)
    const taban = o.min + Math.floor(rnd() * (o.max - o.min + 1));
    const deger = Math.min(o.max, taban + (s.sv >= 4 && rnd() < .4 ? 1 : 0));
    ozellik = { id: o.id, ad: o.ad, deger, birim: o.birim, renk: o.renk };
  }

  return {
    id: yeniId('t'),
    tip: 'top',
    sv: s.sv,
    para: s.para,
    fiyat: s.fiyat,
    kategori: kat.id,
    katAd: kat.ad,
    katKisa: kat.kisa,
    stil: kat.stil,
    ad: `${s.ad} ${kat.ad}`,
    renk: kat.renk,
    kenar: kat.kenar,
    renkKod: s.renkKod,
    etiket: s.etiket,
    hasar,
    dolum,
    menzil: menzil + (ozellik?.id === 'ekMenzil' ? ozellik.deger : 0),
    isabet,
    kritik: kritik + (ozellik?.id === 'ekKritik' ? ozellik.deger : 0),
    canCalma: ozellik?.id === 'canCalma' ? ozellik.deger : 0,
    zirhDelme: ozellik?.id === 'zirhDelme' ? ozellik.deger : 0,
    ozellik
  };
}

export function zipkinUret(sv = 1) {
  const z = ZIPKIN_SEVIYELER[Math.max(0, Math.min(4, sv - 1))];
  return { id: yeniId('z'), tip: 'zipkin', ...z };
}

// Eski kayıtlı topların menzil/hasar/dolum değerlerini güncel denge tablosuyla senkronize eder.
export function topStatYenile(t) {
  if (!t || t.tip !== 'top') return t;
  const s = TOP_SEVIYELER[Math.max(0, Math.min(4, (t.sv || 1) - 1))];
  const kat = TOP_KATEGORILER.find(k => k.id === t.kategori) || TOP_KATEGORILER[4];
  const hasar = +(3.4 * s.dpsC * kat.hasarC).toFixed(2);
  const dolum = +(2.2 * kat.dolumC * s.dolumEk).toFixed(2);
  const bazMenzil = Math.round(kat.menzil * s.menzilC);
  const isabet = Math.min(99, kat.isabet + s.isabetEk);
  const kritik = Math.min(45, kat.kritik + s.kritikEk);
  return {
    ...t,
    hasar,
    dolum,
    menzil: bazMenzil + (t.ozellik?.id === 'ekMenzil' ? t.ozellik.deger : 0),
    isabet,
    kritik: kritik + (t.ozellik?.id === 'ekKritik' ? t.ozellik.deger : 0)
  };
}

// Tek bir bordadaki (Sol 10 / Sağ 10 / Ön 5) toplardan gerçek savaş statlarını hesaplar!
export function bordaStatHesapla(liste, kapasite = 10) {
  const toplar = (liste || []).filter(Boolean);
  const adet = toplar.length;
  if (adet === 0) {
    return { adet: 0, kapasite, toplamHasar: 0, gulleSayi: 0, gulleHasar: 0, dolum: 2.8, menzil: 72, isabet: 75, kritik: 5, canCalma: 0, zirhDelme: 0 };
  }
  const toplamHasar = toplar.reduce((a, t) => a + (t.hasar || 3.4), 0);
  const ortDolum = toplar.reduce((a, t) => a + (t.dolum || 2.2), 0) / adet;
  const ortMenzil = Math.round(toplar.reduce((a, t) => a + (t.menzil || 95), 0) / adet);
  const ortIsabet = Math.round(toplar.reduce((a, t) => a + (t.isabet || 85), 0) / adet);
  const ortKritik = Math.round(toplar.reduce((a, t) => a + (t.kritik || 10), 0) / adet);
  // Can çalma & Zırh delme: takılı topların ortalaması (her biri max %9 → toplamda max %9 dengeli tavan!)
  // Ayrıca tek bir nadir top bile takılsa en az onun %35 katkısı hissedilsin ki nadir top bulmak hemen tat versin!
  const hamCanCalma = toplar.reduce((a, t) => a + (t.canCalma || 0), 0) / Math.max(1, adet);
  const maxCanCalma = Math.max(...toplar.map(t => t.canCalma || 0));
  const canCalma = Math.min(9, +(Math.max(hamCanCalma, maxCanCalma * .35)).toFixed(1));

  const hamZirh = toplar.reduce((a, t) => a + (t.zirhDelme || 0), 0) / Math.max(1, adet);
  const maxZirh = Math.max(...toplar.map(t => t.zirhDelme || 0));
  const zirhDelme = Math.min(9, +(Math.max(hamZirh, maxZirh * .35)).toFixed(1));

  // Havadaki gülle kalabalığını önleyen MMO kuralı:
  // Her 3 Altın top (Sv.1-2) için 1 gülle · Her 2 İnci top (Sv.3-5) için 1 gülle (toplam hasar aynen korunur!)
  const altinSayi = toplar.filter(t => (t.sv || 1) <= 2).length;
  const inciSayi = toplar.length - altinSayi;
  const gulleSayi = Math.max(1, Math.round(altinSayi / 3 + inciSayi / 2));
  // Ön borda (5 top) ağır/yoğunlaştırılmış atış olduğu için top başına x1.25 yoğunluk bonusu alır
  const yogunluk = kapasite <= 5 ? 1.25 : 1.0;
  const gulleHasar = Math.max(3, Math.round((toplamHasar * yogunluk) / gulleSayi));

  return {
    adet, kapasite,
    toplamHasar: Math.round(toplamHasar * yogunluk),
    gulleSayi, gulleHasar,
    dolum: +(kapasite <= 5 ? ortDolum * 1.38 : ortDolum).toFixed(2),
    menzil: ortMenzil,
    isabet: ortIsabet,
    kritik: ortKritik,
    canCalma,
    zirhDelme
  };
}

// 5 yelken yuvasından toplam hız bonusunu hesaplar (Sv.5 × 5 = +%25 hız, float yıpranması hafif ±%10 etki eder)
export function yelkenHizHesapla(yelkenListesi) {
  const liste = (yelkenListesi || []).filter(Boolean);
  let toplam = 0;
  for (const y of liste) {
    const sv = YELKEN_SEVIYELER[Math.max(0, Math.min(4, (y.sv || 1) - 1))];
    // Yeni (%0) yelken tam hız, yıpranmış (%100) yelken %85 verim (büyük uçurum yaratmaz ama düşük float hissettirir!)
    const floatVerim = 1 - (y.float ?? .2) * .15;
    toplam += sv.hizYuzde * floatVerim;
  }
  return +toplam.toFixed(1); // ör. 25.0 (%)
}
