// Yelkenli Oyun — Sade & Dengeli Ekipman Motoru (2'li Temel: Altın & İnci)
// · 2 Top Çeşidi: Altın Top (Sv.1 · %50 menzil · 3 top = 1 gülle) ve İnci Top (Sv.2 · +%20 hasar · tam menzil · 2 top = 1 gülle)
// · 2 Yelken Çeşidi: Altın Yelken (Sv.1 · +%2.5 hız) ve İnci Yelken (Sv.2 · +%5.0 hız · 5 yuva = +%25 hız)
// · 25 Top Yuvası (10 Sol + 10 Sağ + 5 Ön) · 5 Yelken Yuvası · %6-%10 şanslı nadir özellikler (Can Çalma / Zırh Delme %3-9)

export const TOP_KATEGORILER = [
  {
    id: 'denge', ad: 'Donanma Topu', kisa: 'Top', stil: 'Dengeli ve güvenilir savaş topu',
    renk: '#85642e', kenar: '#f5d27a',
    hasarC: 1.00, dolumC: 1.00, menzil: 95, isabet: 60, kritik: 12
  }
];

// 2 Top Seviyesi (İnci Top = Altın Top'un tam 1.7 katı hasar: 4.76 / 2.80 = 1.70!):
// · Sv.1 Altın Top: 120 Altın · Hasar 2.80 · Menzil 50 m · İsabet %60 · Kritik %12.5 · 3 top = 1 gülle
// · Sv.2 İnci Top:  5 İnci    · Hasar 4.76 (1.7×) · Menzil 95 m · İsabet %75 · Kritik %22.5 · 2 top = 1 gülle
export const TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 120, ad: 'Altın Top', hasar: 2.80, dolum: 2.20, menzil: 50, isabet: 60, kritik: 12.5, sans: .06, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 2, para: 'inci',  fiyat: 5,   ad: 'İnci Top',  hasar: 4.76, dolum: 2.05, menzil: 95, isabet: 75, kritik: 22.5, sans: .10, renkKod: '#7dd8ff', etiket: 'İnci Top',  kaliteSinif: 3 }
];

// Nadir şanslı özellikler (%6-%10 şansla topa eklenir; maksimum %9 cap ile dengeyi korur)
export const TOP_OZELLIKLER = [
  { id: 'canCalma',  ad: 'Can Çalma',    birim: '%',        min: 3, max: 9, renk: '#6effb8' },
  { id: 'zirhDelme', ad: 'Zırh Delme',   birim: '%',        min: 3, max: 9, renk: '#ff9668' },
  { id: 'ekKritik',  ad: 'Keskin Nişan', birim: '% Kritik', min: 3, max: 7, renk: '#e2a2ff' },
  { id: 'ekMenzil',  ad: 'Uzun Namlu',   birim: ' m',       min: 4, max: 9, renk: '#8ce6ff' }
];

// 2 Yelken Seviyesi (Gemide toplam 5 yelken yuvası)
// · Altın Yelken: Hız +%2.5 (5 yuva = +%12.5) · Dönüş Hızı +%2.0 (5 yuva = +%10.0)
// · İnci Yelken:  Hız +%5.0 (5 yuva = +%25.0) · Dönüş Hızı +%5.0 (5 yuva = +%25.0)
export const YELKEN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 120, ad: 'Altın', hizYuzde: 2.5, donusYuzde: 2.0, renkKod: '#f0c878', etiket: 'Altın Yelken', kaliteSinif: 2 },
  { sv: 2, para: 'inci',  fiyat: 5,   ad: 'İnci',  hizYuzde: 5.0, donusYuzde: 5.0, renkKod: '#7dd8ff', etiket: 'İnci Yelken',  kaliteSinif: 3 }
];

// Tersane Gemi Modelleri (Kademeli direk/yelken & gövde büyümesi: 1 Direk → 2 Direk → 3 Direk → 3 Direk 2 Kat → 4 Direk Uzun Doğu Fırkateyn!)
export const GEMI_MODELLERI = [
  {
    id: 'salopa', ad: 'Klasik Şalopa', sinif: 'Sv.1 · Başlangıç Gemisi',
    para: 'altin', fiyat: 0, maxHp: 120, olcek: 0.96, govdeUzunluk: 0.92,
    solKap: 4, sagKap: 4, onKap: 2, toplamKap: 10,
    hizEk: 0, donusEk: 0, hasarC: 1.00, menzilEk: 0,
    renkKod: '#d8b478', kaliteSinif: 1,
    armaDna: { direkTip: '1', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'sade', yelkenOlcek: 0.94, kavis: 1.00, egimDeg: 0 },
    dnaOzet: '1 Direk · 1 Ana Yelken · Tek Flok',
    aciklama: 'Tek direkli, sade ve çevik başlangıç şalopası. 120 Can · Toplam 10 top yuvası (4 Sol · 4 Sağ · 2 Ön).'
  },
  {
    id: 'korvet', ad: 'Hızlı Korvet', sinif: 'Sv.2 · Çevik Savaş Gemisi',
    para: 'altin', fiyat: 2400, maxHp: 180, olcek: 1.06, govdeUzunluk: 1.00,
    solKap: 6, sagKap: 6, onKap: 3, toplamKap: 15,
    hizEk: 5, donusEk: 8, hasarC: 1.05, menzilEk: 4,
    renkKod: '#f0c878', kaliteSinif: 2,
    armaDna: { direkTip: '2', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'sade', yelkenOlcek: 1.00, kavis: 1.02, egimDeg: 0 },
    dnaOzet: '2 Direk · 2 Ana Yelken · Tek Flok',
    aciklama: 'Çift direkli, hızlı manevra ve çevik dönüşler için orta sınıf savaş korveti. 180 Can · 15 top yuvası (6+6+3).'
  },
  {
    id: 'kalyon', ad: 'Savaş Kalyonu', sinif: 'Sv.3 · Ağır İnci Kalyonu',
    para: 'inci', fiyat: 175, maxHp: 260, olcek: 1.18, govdeUzunluk: 1.04,
    solKap: 8, sagKap: 8, onKap: 4, toplamKap: 20,
    hizEk: 2, donusEk: 4, hasarC: 1.10, menzilEk: 7,
    renkKod: '#7dd8ff', kaliteSinif: 3,
    armaDna: { direkTip: '3', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'sade', yelkenOlcek: 1.06, kavis: 1.05, egimDeg: 0 },
    dnaOzet: '3 Direk · 3 Ana Yelken · Çift Flok',
    aciklama: 'Üç direkli, kalın gövdeli ve yüksek canlı ağır savaş kalyonu. 260 Can · 20 top yuvası (8+8+4).'
  },
  {
    id: 'buyuk_firkateyn', ad: 'Büyük Fırkateyn', sinif: 'Sv.4 · Ağır Savaş Fırkateyni',
    para: 'inci', fiyat: 375, maxHp: 350, olcek: 1.28, govdeUzunluk: 1.08,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 6, donusEk: 10, hasarC: 1.15, menzilEk: 10,
    renkKod: '#ffd56b', kaliteSinif: 5,
    armaDna: { direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'flama', yelkenOlcek: 1.15, kavis: 1.08, egimDeg: 0 },
    dnaOzet: '3 Direk · 2 Kat (6 Yelken) · Çift Flok · Altın Flamalar',
    aciklama: '3 direk × 2 katlı (6 yelken) ağır donanma fırkateyni · 350 Can · 25 top yuvası (10+10+5) · +%15 Hasar · +10m Menzil.'
  },
  {
    id: 'dogu_firkateyn', ad: 'Doğu Fırkateyn', sinif: 'Sv.5 · Ana Elit Öncesi Kalyon',
    para: 'inci', fiyat: 450, maxHp: 440, olcek: 1.34, govdeUzunluk: 1.20,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 9, donusEk: 12, hasarC: 1.18, menzilEk: 12,
    renkKod: '#ffb84d', kaliteSinif: 5,
    armaDna: {
      direkTip: '4', kat: 2, kesim: 'yelpaze', yanKanat: 'yok',
      pruva: 'burun', tepe: 'flama', yelkenOlcek: 1.38, kavis: 1.30, egimDeg: 6, govdeUzunluk: 1.20
    },
    dnaOzet: '4 Direk · 2 Kat (8 Doğu Yelpaze) · +1 Sıra Uzun Gövde · Burun Yelkenli',
    aciklama: 'Ana elit gemi öncesi zirve savaş gemisi! 1 sıra daha uzatılmış iri gövde (×1.34 · %20 uzun), 4 direk × 2 kat altın bambu çıtalı Doğu Yelpaze yelkenleri ve burun yelkeni · 440 Can · 25 Top · +%18 Hasar · +12m Menzil.'
  },
  {
    id: 'sancak_amiral', ad: 'Sancak Amiral Gemisi', sinif: 'Sv.6 · Efsanevi Elit Amiral Gemisi',
    para: 'inci', fiyat: 650, maxHp: 520, olcek: 1.36, govdeUzunluk: 1.24,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 10, donusEk: 12, hasarC: 1.22, menzilEk: 14,
    renkKod: '#ffe066', kaliteSinif: 5,
    varsayilanYelken: { paketId: 'sancak_amiral', gorselId: 'sancak_amiral', float: 0.04 },
    armaDna: {
      direkTip: '4', kat: 1, kesim: 'kalkan', yanKanat: 'yok',
      pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.48, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.24
    },
    dnaOzet: '4 Direk · 1 Kat Kalkan Kesim (×1.48 · Kavis 1.65) · Üçlü Flok · Altın Fenerli Direkler',
    aciklama: 'Yedi denizin zirve Sancak Amiral Gemisi! 4 direkli dev kalkan kesim yelkenler, üçlü flok pruva, altın fenerli direk tepeleri ve özel %4 Tersane Çıkışı Amiral Sancağı · 520 Can · 25 Top · +%22 Hasar · +14m Menzil.'
  },
  {
    id: 'sis_hayaleti_amiral', ad: 'Sis Hayaleti Amiral', sinif: 'Sv.7 · Efsanevi Hayalet Amiral',
    para: 'inci', fiyat: 750, maxHp: 560, olcek: 1.36, govdeUzunluk: 1.14,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 11, donusEk: 13, hasarC: 1.24, menzilEk: 15,
    renkKod: '#b8e8ff', kaliteSinif: 5,
    varsayilanYelken: { paketId: 'sis_hayaleti_amiral', gorselId: 'sis_hayaleti_amiral', float: 0.04 },
    armaDna: {
      govdeTip: 'sis_hayaleti',
      direkTip: '4', kat: 1, kesim: 'kalkan', yanKanat: 'yok',
      pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.48, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.14
    },
    dnaOzet: 'Sis Hayaleti Gövde · 4 Direk Kalkan Kesim (×1.48 · Kavis 1.65) · Üçlü Flok · Altın Fenerli',
    aciklama: 'Gümüşi Sis Hayaleti kalyon gövdesi üstünde 4 direkli dev kalkan kesim yelkenler, üçlü flok ve özel %4 Tersane Çıkışı Hayalet Amiral sancağı · 560 Can · 25 Top · +%24 Hasar · +15m Menzil.'
  },
  {
    id: 'kraliyet_avci_clipper', ad: 'Kraliyet Avcı Clipper', sinif: 'Sv.6 · Elit Volkanik Avcı Clipper',
    para: 'inci', fiyat: 680, maxHp: 500, olcek: 1.22, govdeUzunluk: 1.10,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 14, donusEk: 15, hasarC: 1.22, menzilEk: 14,
    renkKod: '#ff945c', kaliteSinif: 5,
    varsayilanYelken: { paketId: 'kraliyet_avci_clipper', gorselId: 'kraliyet_avci_clipper', float: 0.04 },
    armaDna: {
      govdeTip: 'volkan_dovme',
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.10
    },
    dnaOzet: 'Obsidyen Dövme Gövde · 3 Eğik Direk 2 Kat (×1.35) · Burun Yelkenli · İmparator Tacı',
    aciklama: 'Obsidyen Dövme Zırhlı gövde üzerinde 3 eğik direkli ultra çevik Kraliyet Avcı Clipper! Burun yelkeni, İmparator Tacı direkleri ve %4 özel sancağı · 500 Can · 25 Top · +%14 Hız · +%22 Hasar.'
  },
  {
    id: 'kraliyet_avci_2', ad: 'Kraliyet Avcı Clipper II', sinif: 'Sv.6 · Özel Koleksiyon Avcı Clipper',
    para: 'inci', fiyat: 680, maxHp: 500, olcek: 1.22, govdeUzunluk: 1.10,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 14, donusEk: 15, hasarC: 1.22, menzilEk: 14,
    renkKod: '#ffd264', kaliteSinif: 5,
    varsayilanYelken: { paketId: 'kraliyet_avci_2', gorselId: 'kraliyet_avci_2', float: 0.04 },
    armaDna: {
      govdeTip: 'volkan_dovme',
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.10
    },
    dnaOzet: 'Obsidyen Dövme Gövde · 3 Eğik Direk 2 Kat (×1.35) · Burun Yelkenli · İmparator Tacı',
    aciklama: 'Kraliyet Avcı Clipper II — özel %4 Tersane Çıkışı koleksiyon sancağıyla donatılmış hızlı volkanik avcı gemisi · 500 Can · 25 Top · +%14 Hız · +%22 Hasar.'
  },
  {
    id: 'kraliyet_avci_3', ad: 'Kraliyet Avcı Clipper III', sinif: 'Sv.6 · Özel Koleksiyon Avcı Clipper',
    para: 'inci', fiyat: 680, maxHp: 500, olcek: 1.22, govdeUzunluk: 1.10,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 14, donusEk: 15, hasarC: 1.22, menzilEk: 14,
    renkKod: '#8ee6ff', kaliteSinif: 5,
    varsayilanYelken: { paketId: 'kraliyet_avci_3', gorselId: 'kraliyet_avci_3', float: 0.04 },
    armaDna: {
      govdeTip: 'volkan_dovme',
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.10
    },
    dnaOzet: 'Obsidyen Dövme Gövde · 3 Eğik Direk 2 Kat (×1.35) · Burun Yelkenli · İmparator Tacı',
    aciklama: 'Kraliyet Avcı Clipper III — özel %4 Tersane Çıkışı koleksiyon sancağıyla donatılmış hızlı volkanik avcı gemisi · 500 Can · 25 Top · +%14 Hız · +%22 Hasar.'
  }
];

// 5 Zıpkın Seviyesi
export const ZIPKIN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 80,  id: 'z_sv1', ad: 'Demir Zıpkın',          renk: '#6b747d', kenar: '#b8c2cc', zipkinGuc: 20, menzil: 82, dolumC: 1.00, kritik: 5,  zirhDelme: 0, renkKod: '#cfd8e2', etiket: 'Sv.1 Altın' },
  { sv: 2, para: 'altin', fiyat: 210, id: 'z_sv2', ad: 'Çelik Dişli Zıpkın',    renk: '#9c7838', kenar: '#f0cc80', zipkinGuc: 25, menzil: 86, dolumC: .97,  kritik: 8,  zirhDelme: 0, renkKod: '#f0c878', etiket: 'Sv.2 Altın' },
  { sv: 3, para: 'inci',  fiyat: 4,   id: 'z_sv3', ad: 'Safir Kraken Zıpkını',  renk: '#357ca8', kenar: '#8ee0ff', zipkinGuc: 31, menzil: 92, dolumC: .94,  kritik: 10, zirhDelme: 3, renkKod: '#7dd8ff', etiket: 'Sv.3 İnci' },
  { sv: 4, para: 'inci',  fiyat: 7,   id: 'z_sv4', ad: 'Zümrüt Seri Zıpkın',    renk: '#237854', kenar: '#76ffb8', zipkinGuc: 29, menzil: 90, dolumC: .84,  kritik: 16, zirhDelme: 4, renkKod: '#6effb8', etiket: 'Sv.4 İnci' },
  { sv: 5, para: 'inci',  fiyat: 10,  id: 'z_sv5', ad: 'Altın Leviathan Zıpkın',renk: '#c88c1e', kenar: '#ffe890', zipkinGuc: 33, menzil: 100,dolumC: .95,  kritik: 12, zirhDelme: 9, renkKod: '#ffd56b', etiket: 'Sv.5 İnci' }
];

let uidSay = 1;
const yeniId = p => p + '_' + (uidSay++) + '_' + Math.floor(Math.random() * 99999);

// Tek bir top üretir (sv: 1 = Altın Top, 2 = İnci Top)
export function topUret(sv = 1, _kategoriId = null, rnd = Math.random, zorlaOzellik = false) {
  const s = TOP_SEVIYELER[sv >= 2 ? 1 : 0];
  let ozellik = null;
  if (zorlaOzellik || rnd() < s.sans) {
    const o = TOP_OZELLIKLER[Math.floor(rnd() * TOP_OZELLIKLER.length)];
    const deger = o.min + Math.floor(rnd() * (o.max - o.min + 1));
    ozellik = { id: o.id, ad: o.ad, deger, birim: o.birim, renk: o.renk };
  }

  return {
    id: yeniId('t'),
    tip: 'top',
    sv: s.sv,
    para: s.para,
    fiyat: s.fiyat,
    kategori: 'denge',
    katAd: s.ad,
    katKisa: s.para === 'inci' ? 'İnci' : 'Altın',
    stil: s.para === 'inci' ? 'Tam menzil ve +%20 yüksek hasar' : 'Güvenilir başlangıç borda topu',
    ad: s.ad,
    renk: s.para === 'inci' ? '#2c5b7c' : '#85642e',
    kenar: s.renkKod,
    renkKod: s.renkKod,
    etiket: s.etiket,
    hasar: s.hasar,
    dolum: s.dolum,
    menzil: s.menzil + (ozellik?.id === 'ekMenzil' ? ozellik.deger : 0),
    isabet: s.isabet,
    kritik: +(s.kritik + (ozellik?.id === 'ekKritik' ? ozellik.deger : 0)).toFixed(1),
    canCalma: ozellik?.id === 'canCalma' ? ozellik.deger : 0,
    zirhDelme: ozellik?.id === 'zirhDelme' ? ozellik.deger : 0,
    ozellik
  };
}

export function zipkinUret(sv = 1) {
  const z = ZIPKIN_SEVIYELER[Math.max(0, Math.min(4, sv - 1))];
  return { id: yeniId('z'), tip: 'zipkin', ...z };
}

// Eski 5 seviyeli kayıtlı topları ve yelkenleri 2'li sisteme (Altın=1, İnci=2) pürüzsüz geçirir.
export function topStatYenile(t) {
  if (!t) return t;
  if (t.tip === 'top') {
    const inciMi = t.para === 'inci' || (t.sv || 1) >= 3;
    const s = TOP_SEVIYELER[inciMi ? 1 : 0];
    return {
      ...t,
      sv: s.sv,
      para: s.para,
      fiyat: s.fiyat,
      kategori: 'denge',
      katAd: s.ad,
      katKisa: inciMi ? 'İnci' : 'Altın',
      ad: s.ad,
      renk: inciMi ? '#2c5b7c' : '#85642e',
      kenar: s.renkKod,
      renkKod: s.renkKod,
      etiket: s.etiket,
      hasar: s.hasar,
      dolum: s.dolum,
      menzil: s.menzil + (t.ozellik?.id === 'ekMenzil' ? t.ozellik.deger : 0),
      isabet: s.isabet,
      kritik: +(s.kritik + (t.ozellik?.id === 'ekKritik' ? t.ozellik.deger : 0)).toFixed(1)
    };
  }
  if (t.tip === 'yelken') {
    if (t.gorselId) {
      return { ...t, sv: 3, para: 'inci', hizYuzde: 25, donusYuzde: 25, renkKod: t.renkKod || '#ffcf70', etiket: 'Özel Paket' };
    }
    const inciMi = t.para === 'inci' || (t.sv || 1) >= 2;
    const ySv = YELKEN_SEVIYELER[inciMi ? 1 : 0];
    const seriAd = (t.ad || 'Yelken').replace(/^(Keten|Branda|İpek|Kasırga|Efsane|Altın|İnci)\s+/i, '');
    return {
      ...t,
      sv: ySv.sv,
      para: ySv.para,
      hizYuzde: inciMi ? 20 : 10,
      donusYuzde: inciMi ? 20 : 10,
      renkKod: ySv.renkKod,
      etiket: ySv.etiket,
      ad: `${ySv.ad} ${seriAd}`
    };
  }
  return t;
}

// Tek bir bordadaki (Sol 10 / Sağ 10 / Ön 5) toplardan gerçek savaş statlarını hesaplar!
export function bordaStatHesapla(liste, kapasite = 10) {
  const toplar = (liste || []).filter(Boolean);
  const adet = toplar.length;
  if (adet === 0) {
    return { adet: 0, kapasite, toplamHasar: 0, gulleSayi: 0, gulleHasar: 0, dolum: 2.8, menzil: 50, isabet: 80, kritik: 5, canCalma: 0, zirhDelme: 0 };
  }
  const toplamHasar = toplar.reduce((a, t) => a + (t.hasar || 4.0), 0);
  const ortDolum = toplar.reduce((a, t) => a + (t.dolum || 2.2), 0) / adet;
  const ortMenzil = Math.round(toplar.reduce((a, t) => a + (t.menzil || 50), 0) / adet);
  const ortIsabet = Math.round(toplar.reduce((a, t) => a + (t.isabet || 88), 0) / adet);
  const ortKritik = +(toplar.reduce((a, t) => a + (t.kritik ?? 12.5), 0) / adet).toFixed(1);

  const hamCanCalma = toplar.reduce((a, t) => a + (t.canCalma || 0), 0) / Math.max(1, adet);
  const maxCanCalma = Math.max(...toplar.map(t => t.canCalma || 0));
  const canCalma = Math.min(9, +(Math.max(hamCanCalma, maxCanCalma * .35)).toFixed(1));

  const hamZirh = toplar.reduce((a, t) => a + (t.zirhDelme || 0), 0) / Math.max(1, adet);
  const maxZirh = Math.max(...toplar.map(t => t.zirhDelme || 0));
  const zirhDelme = Math.min(9, +(Math.max(hamZirh, maxZirh * .35)).toFixed(1));

  // Havadaki gülle kalabalığını önleyen kural:
  // Her 3 Altın top için 1 gülle · Her 2 İnci top için 1 gülle (toplam hasar aynen korunur!)
  const inciSayi = toplar.filter(t => t.para === 'inci' || (t.sv || 1) >= 2).length;
  const altinSayi = toplar.length - inciSayi;
  const gulleSayi = Math.max(1, Math.round(altinSayi / 3 + inciSayi / 2));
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

// Tek aktif yelkenden hız bonusunu hesaplar (Float farkı gerçek anlamda hissedilir: %0 yeni = %100 verim, %100 yıpranmış = %55 verim!)
export function yelkenHizHesapla(yelkenListesi) {
  const y = Array.isArray(yelkenListesi) ? yelkenListesi.find(Boolean) : yelkenListesi;
  if (!y) return 0;
  const baz = y.gorselId ? 25 : (y.para === 'inci' || (y.sv || 1) >= 2) ? 20 : 10;
  const floatVerim = 1 - (y.float ?? .5) * .45;
  return +(baz * floatVerim).toFixed(1);
}

// Tek aktif yelkenden kendi etrafında dönüş hızı bonusunu hesaplar (Özel Paket: +%25 · İnci: +%20 · Altın: +%10)
export function yelkenDonusHesapla(yelkenListesi) {
  const y = Array.isArray(yelkenListesi) ? yelkenListesi.find(Boolean) : yelkenListesi;
  if (!y) return 0;
  const baz = y.gorselId ? 25 : (y.para === 'inci' || (y.sv || 1) >= 2) ? 20 : 10;
  const floatVerim = 1 - (y.float ?? .5) * .35;
  return +Math.min(25, baz * floatVerim).toFixed(1);
}
