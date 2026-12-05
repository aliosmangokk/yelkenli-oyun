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

// 2 Top Seviyesi (Kilitli Ekonomi & 1.35× Net Sürdürülebilir DPS Farkı):
// · Sv.1 Altın Top: 600 Altın (12× Sv.3 net kâr) · Hasar 3.00 · Dolum 2.40 sn · Menzil 84 m  · İsabet %80 · Kritik %12.0 · 3 top = 1 gülle
// · Sv.2 İnci Top:  75 İnci  (~35 Orta NPC)      · Hasar 4.20 · Dolum 2.60 sn · Menzil 104 m · İsabet %80 · Kritik %22.0 · 2 top = 1 gülle
// · Yarım menzil yakın savaş bonusu (<= %50 maks menzil): +%25 kritik şansı & +%15 kritik hasarı!
export const TOP_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 600, ad: 'Altın Top', hasar: 3.00, dolum: 2.40, menzil: 84,  isabet: 80, kritik: 12.0, sans: .06, renkKod: '#f0c878', etiket: 'Altın Top', kaliteSinif: 2 },
  { sv: 2, para: 'inci',  fiyat: 75,  ad: 'İnci Top',  hasar: 4.20, dolum: 2.60, menzil: 104, isabet: 80, kritik: 22.0, sans: .10, renkKod: '#7dd8ff', etiket: 'İnci Top',  kaliteSinif: 3 }
];

// Nadir şanslı özellikler (%6-%10 şansla topa eklenir; Can Çalma ve Zırh Delme küresel tavanı %9!)
export const TOP_OZELLIKLER = [
  { id: 'canCalma',  ad: 'Can Çalma',    birim: '%',        min: 2, max: 6, renk: '#6effb8' },
  { id: 'zirhDelme', ad: 'Zırh Delme',   birim: '%',        min: 2, max: 6, renk: '#ff9668' },
  { id: 'ekKritik',  ad: 'Keskin Nişan', birim: '% Kritik', min: 3, max: 7, renk: '#e2a2ff' },
  { id: 'ekMenzil',  ad: 'Uzun Namlu',   birim: ' m',       min: 4, max: 9, renk: '#8ce6ff' }
];

// 2 Yelken Seviyesi (Gemide toplam 5 yelken yuvası)
// · Altın Yelken: Hız +%2.5 (5 yuva = +%12.5) · Dönüş Hızı +%2.0 (5 yuva = +%10.0)
// · İnci Yelken:  Hız +%5.0 (5 yuva = +%25.0) · Dönüş Hızı +%5.0 (5 yuva = +%25.0)
export const YELKEN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 80, ad: 'Altın', hizYuzde: 2.5, donusYuzde: 2.0, renkKod: '#f0c878', etiket: 'Altın Yelken', kaliteSinif: 2 },
  { sv: 2, para: 'inci',  fiyat: 4,  ad: 'İnci',  hizYuzde: 5.0, donusYuzde: 5.0, renkKod: '#7dd8ff', etiket: 'İnci Yelken',  kaliteSinif: 3 }
];

const OBSIDYEN_KOR_BOYA = {
  id: 'obsidyen_kor', ad: 'Obsidyen & Kor', bitis: 'zirhli',
  govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d'
};
const BEYAZ_PAMUK_SV1 = { paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.44 };

// Tersane Gemi Modelleri (4 net basamak: Şalopa → Korvet → Kalyon → ELİT GEMİ · Tüm gemiler sabit Obsidyen & Kor zırhlı gövde + Beyaz Pamuk SV.1)
export const GEMI_MODELLERI = [
  {
    id: 'salopa', ad: 'Klasik Şalopa', sinif: 'Sv.1 · Başlangıç Gemisi', gerekSv: 1,
    para: 'altin', fiyat: 0, maxHp: 165, zirh: 0, olcek: 0.96, govdeUzunluk: 0.92,
    solKap: 4, sagKap: 4, onKap: 2, toplamKap: 10,
    hizEk: 8, donusEk: 12, hasarC: 1.00, menzilEk: 0,
    renkKod: '#d8b478', kaliteSinif: 1,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/obsidyen_korvet.glb',
        hedefBoy: 16.4,
        donmeY: 90,
        suY: -1.32,
        kaymaX: 0.2,
        enOlcek: 0.68,
        yukOlcek: 0.86,
        tema: 'orijinal'
      },
      direkTip: '1', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'sade', yelkenOlcek: 0.94, kavis: 1.00, egimDeg: 0
    },
    dnaOzet: '1 Direk · 1 Ana Yelken · Tek Flok',
    aciklama: 'Tek direkli, sade ve çevik başlangıç şalopası. 165 Can · 0 Zırh · 10 top yuvası (4 Sol · 4 Sağ · 2 Ön) · +%8 Hız.'
  },
  {
    id: 'korvet', ad: 'Hızlı Korvet', sinif: 'Sv.2 · Çevik Savaş Gemisi', gerekSv: 5,
    para: 'altin', fiyat: 3600, maxHp: 265, zirh: 3, olcek: 1.06, govdeUzunluk: 1.00,
    solKap: 6, sagKap: 6, onKap: 3, toplamKap: 15,
    hizEk: 10, donusEk: 14, hasarC: 1.06, menzilEk: 4,
    renkKod: '#f0c878', kaliteSinif: 2,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/obsidyen_korvet.glb',
        hedefBoy: 18.6,
        donmeY: 90,
        suY: -1.36,
        kaymaX: 0.2,
        enOlcek: 0.66,
        yukOlcek: 0.86,
        tema: 'orijinal'
      },
      direkTip: '2', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'sade', yelkenOlcek: 1.00, kavis: 1.02, egimDeg: 0
    },
    dnaOzet: '2 Direk · 2 Ana Yelken · Tek Flok',
    aciklama: 'Çift direkli, hızlı manevra ve çevik dönüşler için orta sınıf savaş korveti. 265 Can · 3 Zırh · 15 top yuvası (6+6+3) · +%6 Hasar · Sv.5.'
  },
  {
    id: 'kalyon', ad: 'Savaş Kalyonu', sinif: 'Sv.3 · Ağır İnci Kalyonu', gerekSv: 12,
    para: 'inci', fiyat: 450, maxHp: 410, zirh: 6, olcek: 1.18, govdeUzunluk: 1.04,
    solKap: 8, sagKap: 8, onKap: 4, toplamKap: 20,
    hizEk: 4, donusEk: 5, hasarC: 1.14, menzilEk: 8,
    renkKod: '#7dd8ff', kaliteSinif: 3,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/obsidyen_amiral.glb',
        hedefBoy: 20.8,
        donmeY: 90,
        suY: -1.32,
        kaymaX: 0.15,
        enOlcek: 0.78,
        yukOlcek: 0.90,
        tema: 'orijinal'
      },
      direkTip: '3', kat: 1, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'sade', yelkenOlcek: 1.06, kavis: 1.05, egimDeg: 0
    },
    dnaOzet: '3 Direk · 3 Ana Yelken · Çift Flok',
    aciklama: 'Üç direkli, kalın gövdeli ve yüksek canlı ağır savaş kalyonu. 410 Can · 6 Zırh · 20 top yuvası (8+8+4) · +%14 Hasar · +8m Menzil · Sv.12.'
  },
  // <<<ANA_ELIT_BASLANGIC>>>
  {
    id: 'elit_gemi', anaElit: true, ad: 'ELİT GEMİ', sinif: 'Sv.4 · Ana Elit Savaş Gemisi', gerekSv: 18,
    para: 'inci', fiyat: 1800, maxHp: 560, zirh: 9, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 9, donusEk: 10, hasarC: 1.22, menzilEk: 12,
    renkKod: '#ffe278', kaliteSinif: 5,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    boya: OBSIDYEN_KOR_BOYA,
    armaDna: {
      govdeTip: 'volkan_dovme',
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 24.2,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.92,
        yukOlcek: 0.96,
        tema: 'orijinal'
      },
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.18
    },
    dnaOzet: 'Obsidyen Zırhlı Gövde · 3 Eğik Direk Çift Kat · Burun Yelkenli · İmparator Tacı',
    aciklama: 'Zirve Ana Elit Gemi! Sabit Obsidyen & Kor zırhlı gövdesi ve Beyaz Pamuk Yelken (SV.1) ile gelir; Elit Yelkenlerin kilidini açar · 560 Can · 9 Zırh · 25 Top · +%22 Hasar · +12m Menzil · Sv.18.'
  },
  // <<<ANA_ELIT_BITIS>>>
  {
    id: 'sancak_amiral', ad: 'Sancak Amiral Gemisi', sinif: 'Sv.6 · Özel Koleksiyon', koleksiyon: true, gerekSv: 18,
    para: 'inci', fiyat: 2000, maxHp: 580, zirh: 10, olcek: 1.32, govdeUzunluk: 1.26,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 7, donusEk: 8, hasarC: 1.22, menzilEk: 13,
    renkKod: '#ffe066', kaliteSinif: 5,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 25.8,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.90,
        yukOlcek: 0.96,
        tema: 'kraliyet'
      },
      direkTip: '4', kat: 1, kesim: 'kalkan', yanKanat: 'yok',
      pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.48, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.26
    },
    dnaOzet: '4 Direk · Kalkan Kesim Sancaklar · Üçlü Flok · Altın Fenerler',
    aciklama: 'Yedi denizin zirve amiral gemisi! Dört direkli kalkan kesim sancakları, üçlü pruva yelkeni ve altın fenerleriyle donanmalara hükmeder · 580 Can · 10 Zırh · 25 Top · +%22 Hasar · +13m Menzil · Sv.18.'
  },
  {
    id: 'sis_hayaleti_amiral', ad: 'Sis Hayaleti Amiral', sinif: 'Sv.7 · Özel Koleksiyon', koleksiyon: true, gerekSv: 18,
    para: 'inci', fiyat: 2200, maxHp: 550, zirh: 8, olcek: 1.32, govdeUzunluk: 1.24,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 10, donusEk: 11, hasarC: 1.23, menzilEk: 14,
    renkKod: '#b8e8ff', kaliteSinif: 5,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      govdeTip: 'sis_hayaleti',
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 25.6,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.88,
        yukOlcek: 0.96,
        tema: 'orijinal'
      },
      direkTip: '4', kat: 1, kesim: 'kalkan', yanKanat: 'yok',
      pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.48, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.24
    },
    dnaOzet: 'Sis Hayaleti Gövde · 4 Direk Kalkan Kesim · Üçlü Flok · Altın Fenerler',
    aciklama: 'Gümüşi hayalet gövdesi, dört direkli kalkan kesim yelkenleri ve özel amiral sancağıyla açık denizlerin korkulu rüyası · 550 Can · 8 Zırh · 25 Top · +%23 Hasar · +14m Menzil · +%10 Hız · Sv.18.'
  },
  {
    id: 'kraliyet_avci_clipper', ad: 'Kraliyet Avcı Clipper', sinif: 'Sv.6 · Özel Koleksiyon', koleksiyon: true, gerekSv: 18,
    para: 'inci', fiyat: 2000, maxHp: 540, zirh: 7, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 12, donusEk: 13, hasarC: 1.20, menzilEk: 12,
    renkKod: '#ff945c', kaliteSinif: 5,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      govdeTip: 'volkan_dovme',
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 24.4,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.90,
        yukOlcek: 0.96,
        tema: 'orijinal'
      },
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.18
    },
    dnaOzet: 'Obsidyen Zırhlı Gövde · 3 Eğik Direk Çift Kat · Pruva Yelkenli · İmparator Tacı',
    aciklama: 'Obsidyen zırhlı gövdesi ve üç eğik direkli avcı armasıyla rüzgârı yaran çevik savaş gemisi · 540 Can · 7 Zırh · 25 Top · +%12 Hız · +%20 Hasar · +12m Menzil · Sv.18.'
  },
  {
    id: 'kraliyet_avci_2', ad: 'Kraliyet Avcı Clipper II', sinif: 'Sv.6 · Özel Koleksiyon', koleksiyon: true, gerekSv: 18,
    para: 'inci', fiyat: 2000, maxHp: 540, zirh: 7, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 12, donusEk: 13, hasarC: 1.20, menzilEk: 12,
    renkKod: '#ffd264', kaliteSinif: 5,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      govdeTip: 'volkan_dovme',
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 24.4,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.90,
        yukOlcek: 0.96,
        tema: 'kraliyet'
      },
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.18
    },
    dnaOzet: 'Obsidyen Zırhlı Gövde · 3 Eğik Direk Çift Kat · Pruva Yelkenli · İmparator Tacı',
    aciklama: 'Altın işlemeli özel koleksiyon sancağıyla donatılmış, yüksek manevralı volkanik avcı gemisi · 540 Can · 7 Zırh · 25 Top · +%12 Hız · +%20 Hasar · +12m Menzil · Sv.18.'
  },
  {
    id: 'kraliyet_avci_3', ad: 'Kraliyet Avcı Clipper III', sinif: 'Sv.6 · Özel Koleksiyon', koleksiyon: true, gerekSv: 18,
    para: 'inci', fiyat: 2000, maxHp: 540, zirh: 7, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
    hizEk: 12, donusEk: 13, hasarC: 1.20, menzilEk: 12,
    renkKod: '#8ee6ff', kaliteSinif: 5,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      govdeTip: 'volkan_dovme',
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 24.4,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.15,
        enOlcek: 0.90,
        yukOlcek: 0.96,
        tema: 'zumrut'
      },
      direkTip: '3egik', kat: 2, kesim: 'duz', yanKanat: 'yok',
      pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, govdeUzunluk: 1.18
    },
    dnaOzet: 'Obsidyen Zırhlı Gövde · 3 Eğik Direk Çift Kat · Pruva Yelkenli · İmparator Tacı',
    aciklama: 'Safir ışıltılı özel koleksiyon sancağıyla donatılmış, keskin dönüşlü volkanik avcı gemisi · 540 Can · 7 Zırh · 25 Top · +%12 Hız · +%20 Hasar · +12m Menzil · Sv.18.'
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
      kritik: +(s.kritik + (t.ozellik?.id === 'ekKritik' ? t.ozellik.deger : 0)).toFixed(1),
      canCalma: t.ozellik?.id === 'canCalma' ? Math.min(9, t.ozellik.deger) : (t.canCalma || 0),
      zirhDelme: t.ozellik?.id === 'zirhDelme' ? Math.min(9, t.ozellik.deger) : (t.zirhDelme || 0),
      ozellik: t.ozellik || null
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
    return { adet: 0, kapasite, toplamHasar: 0, gulleSayi: 0, gulleHasar: 0, dolum: 2.8, menzil: 82, isabet: 80, kritik: 5, canCalma: 0, zirhDelme: 0 };
  }
  const toplamHasar = toplar.reduce((a, t) => a + (t.hasar || 4.0), 0);
  const ortDolum = toplar.reduce((a, t) => a + (t.dolum || 2.2), 0) / adet;
  const ortMenzil = Math.round(toplar.reduce((a, t) => a + (t.menzil || 82), 0) / adet);
  const ortIsabet = Math.round(toplar.reduce((a, t) => a + (t.isabet || 80), 0) / adet);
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
  const yogunluk = kapasite <= 5 ? 1.20 : 1.0;
  const gulleHasar = Math.max(3, Math.round((toplamHasar * yogunluk) / gulleSayi));

  return {
    adet, kapasite,
    toplamHasar: Math.round(toplamHasar * yogunluk),
    gulleSayi, gulleHasar,
    dolum: +(kapasite <= 5 ? ortDolum * 1.35 : ortDolum).toFixed(2),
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
