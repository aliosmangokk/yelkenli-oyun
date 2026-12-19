import { KUZEY_OZEL_GEMILER } from './kuzeyIcerik.js';
import {
  atisModuAl, atisModuSec, v2SpaceAktifMi,
  V1_TOP_SEVIYELER, V2_TOP_SEVIYELER, v2GorselGulleSayisi,
  AKTIF_MAX_INCI_TOP_SV, MAX_TOP_MENZIL, MAX_KRITIK_SANS, MAX_ZIRH_DELME,
  INCI_TOP_GELISIM_TABLO, inciTopSeviyeVeri, DEMIRCI_HAR_TABLO, demirciHarBilgi
} from './atisMekanik.js';

export {
  atisModuAl, v2SpaceAktifMi, V1_TOP_SEVIYELER, V2_TOP_SEVIYELER, v2GorselGulleSayisi,
  AKTIF_MAX_INCI_TOP_SV, MAX_TOP_MENZIL, MAX_KRITIK_SANS, MAX_ZIRH_DELME,
  INCI_TOP_GELISIM_TABLO, inciTopSeviyeVeri, DEMIRCI_HAR_TABLO, demirciHarBilgi
};

// Yelkenli Oyun — Çekirdek Ekonomi & Ekipman Motoru (3 Kademeli Top + 9 Aşamalı İnci Top + 80 Top Mimarisi)
// · 3 Top Çeşidi: Demir Top (Sv.1 · 350 Altın · 70m) → Altın Top (Sv.2 · 1.400 Altın · 90m) → İnci Top (Sv.3 · 800 İnci · 1.–5. Seviye aktif)
// · 80 Top Kapasite Mimarisi: Elit Gemi (32) + 8 İnci Güverte (32) + Yetenek (+16) = 80 Top (37 Sol + 37 Sağ + 6 Ön)
export const MAX_BORDA_SLOT = 40;
export const GUVERTE_SAYISI = 8;
export const GUVERTE_DAYANIKLILIK = { 1: 20, 2: 60 };

export const GUVERTE_KADEMELER = [
  {
    sv: 1, id: 'ahsap', ad: 'Ahşap Güverte', para: 'altin', fiyat: 4500,
    solEk: 1, sagEk: 1, topEk: 2, hizYuzde: 1, hpYuzde: 2, hasarEngel: 0.75,
    dayaniklilik: 20,
    renkKod: '#e2b874', kaliteSinif: 2,
    aciklama: 'Güverte başı borda +2 top (+1 Sol · +1 Sağ), +%1 Hız, +%2 Gövde Canı, %0.75 Hasar Engelleme sağlar ve 20 batmaya karşı dayanıklıdır.'
  },
  {
    sv: 2, id: 'inci', ad: 'İnci Güverte', para: 'inci', fiyat: 120,
    solEk: 2, sagEk: 2, topEk: 4, hizYuzde: 2, hpYuzde: 4, hasarEngel: 1.5,
    dayaniklilik: 60,
    renkKod: '#7ee4ff', kaliteSinif: 4,
    aciklama: 'Güverte başı borda +4 top (+2 Sol · +2 Sağ), +%2 Hız, +%4 Gövde Canı, %1.5 Hasar Engelleme sağlar ve 60 batmaya karşı dayanıklıdır.'
  }
];

export function guverteCanlariDuzelt(guverteler, guverteCanlar) {
  const gHam = Array.isArray(guverteler) ? guverteler : [];
  const cHam = Array.isArray(guverteCanlar) ? guverteCanlar : null;
  return Array.from({ length: GUVERTE_SAYISI }, (_, i) => {
    const sv = Math.max(0, Math.min(2, Math.floor(Number(gHam[i]) || 0)));
    if (sv < 1) return 0;
    const maxD = GUVERTE_DAYANIKLILIK[sv] || 20;
    const mevcut = cHam ? Math.floor(Number(cHam[i]) || 0) : 0;
    return mevcut > 0 ? Math.min(maxD, mevcut) : maxD;
  });
}

export function guverteBonusHesapla(guverteler) {
  const ham = Array.isArray(guverteler) ? guverteler : [];
  const duzeltilmis = Array.from({ length: GUVERTE_SAYISI }, (_, i) =>
    Math.max(0, Math.min(2, Math.floor(Number(ham[i]) || 0)))
  );
  let solEk = 0, sagEk = 0, topEk = 0, hizYuzde = 0, hpYuzde = 0, hasarEngel = 0;
  let kuruluSayi = 0, ahsapSayi = 0, inciSayi = 0;
  for (let i = 0; i < GUVERTE_SAYISI; i++) {
    const sv = duzeltilmis[i];
    if (sv < 1) continue;
    const k = GUVERTE_KADEMELER.find(x => x.sv === sv);
    if (k) {
      solEk += k.solEk;
      sagEk += k.sagEk;
      topEk += k.topEk;
      hizYuzde += k.hizYuzde;
      hpYuzde += k.hpYuzde;
      hasarEngel += k.hasarEngel;
      kuruluSayi++;
      if (sv === 1) ahsapSayi++;
      else if (sv === 2) inciSayi++;
    }
  }
  hasarEngel = +hasarEngel.toFixed(2);
  return { solEk, sagEk, topEk, hizYuzde, hpYuzde, hasarEngel, kuruluSayi, ahsapSayi, inciSayi, duzeltilmis };
}

export const TOP_KATEGORILER = [
  {
    id: 'denge', ad: 'Donanma Topu', kisa: 'Top', stil: 'Dengeli ve güvenilir savaş topu',
    renk: '#85642e', kenar: '#f5d27a',
    hasarC: 1.00, dolumC: 1.00, menzil: 95, isabet: 80, kritik: 12
  }
];

// 3 Kademeli Top Sistemi (V2 Space Varsayılan · V1 QWE Arşivli — shared/atisMekanik.js):
// · Sv.1 Demir Top: 350 Altın   · Hasar 2.20 · Dolum 5.00s · Menzil 70m  · İsabet %50 · ±%15 Sapma · Kritik %8
// · Sv.2 Altın Top: 1.400 Altın · Hasar 2.60 · Dolum 4.00s · Menzil 90m  · İsabet %65 · ±%15 Sapma · Kritik %14
// · Sv.3 İnci Top:  45 İnci     · Hasar 3.00 · Dolum 2.50s · Menzil 130m · İsabet %75 · ±%15 Sapma · Kritik %22 · +%8 Zırh Delme
export const TOP_SEVIYELER = (v2SpaceAktifMi() ? V2_TOP_SEVIYELER : V1_TOP_SEVIYELER).map(s => ({ ...s }));

export function ekipmanAtisModuUygula(mod = 'v2') {
  const secilen = atisModuSec(mod);
  const kaynak = secilen === 'v2' ? V2_TOP_SEVIYELER : V1_TOP_SEVIYELER;
  TOP_SEVIYELER.splice(0, TOP_SEVIYELER.length, ...kaynak.map(s => ({ ...s })));
  return secilen;
}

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

// ---- Shark gemileri (deneme seti): iki gövde, sabit Shark yelkenleri. Sayılar Gecekırağı ile aynıdır. ----
const SHARK_BOYA = { id: 'shark', ad: 'Shark Siyah Zırh', bitis: 'zirhli', govde: '#1b1a1c', guverte: '#2b2522', serit: '#1d2a36', susleme: '#53d5fd', direk: '#171314' };
const SHARK_GOVDE = {
  v3: {
    glbGovde: { url: '/modeller3d/kopekbaligi_dovme.glb?v=3k', hedefBoy: 22.617, donmeY: -90, suY: -1.8486, kaymaX: .2376, enOlcek: 1, yukOlcek: 1, tema: 'orijinal', shark: 'v3' },
    arma: { guverteY: 2.628, bordaZ: 2.421, direkKaymaX: -.225, direkYayilim: .864, pruvaBasX: 6.48, pruvaBasY: 4.095, kicX: -10.35, kicY: 5.535, randaAltEk: 1.65 },
    yelkenOlcek: 1.46, ikiDirekOlcek: 1.56
  },
  v2: {
    glbGovde: { url: '/modeller3d/kopekbaligi_dovme_v2.glb', hedefBoy: 24.3, donmeY: -90, suY: -1.8729, kaymaX: 1.08, enOlcek: 1, yukOlcek: 1, tema: 'orijinal', shark: 'v2' },
    arma: { guverteY: 2.97, bordaZ: 2.556, direkKaymaX: -.2, direkYayilim: .855, pruvaBasX: 6.84, pruvaBasY: 4.5, kicX: -10.44, kicY: 5.94, randaAltEk: 1.6 },
    yelkenOlcek: 1.32, ikiDirekOlcek: 1.42
  }
};
const SHARK_YELKEN = {
  1: { ad: 'Çene Ganimeti', desen: 'avci-cene', arma: { kesim: 'tac', egimDeg: 6 } },
  2: { ad: 'Zırhlı Avcı', desen: 'avci-zirh', yalnizAna: true, arma: { kesim: 'latin', yanKanat: 'ara', egimDeg: 7 } },
  3: { ad: 'Çapraz Zıpkın', desen: 'avci-zipkin', arma: { kesim: 'kemer', egimDeg: 5 } },
  4: { ad: 'Derin Pençe', desen: 'avci-pence', arma: { kesim: 'kalkan', egimDeg: 8 } },
  5: { ad: 'Ay ve Yüzgeç', desen: 'avci-ay', arma: { kesim: 'viking', direkTip: '2egik', egimDeg: 9 } },
  7: { ad: 'Derin Çene', derin: true, arma: { kesim: 'duz', egimDeg: 6 } }
};
const SHARK_TON = { gece: 'Gece', buzul: 'Buzul' }; // gövde ve top renk geçişi (client/src/render/sharkTon.js)
// Gövdeyi ve direklerin oturduğu noktaları birlikte büyütür; yelken boyu ve oyun sayıları aynı kalır
const sharkBoyut = (g, k) => ({
  ...g, glbGovde: { ...g.glbGovde, boyut: k, hedefBoy: g.glbGovde.hedefBoy * k, suY: g.glbGovde.suY * k, kaymaX: g.glbGovde.kaymaX * k },
  arma: Object.fromEntries(Object.entries(g.arma).map(([ad, v]) => [ad, v * k]))
});
const sharkGemi = (surum, no, ton = null, ek = '') => {
  const g = ton ? sharkBoyut(SHARK_GOVDE[surum], 1.1) : SHARK_GOVDE[surum], y = SHARK_YELKEN[no], S = surum.toUpperCase();
  return {
    id: `shark_${surum}_${no}${ek}`, ad: `Shark ${S} · ${no} ${y.ad}${ton ? ' ' + SHARK_TON[ton] : ''}`, sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#7fdcff', kaliteSinif: 5,
    boya: SHARK_BOYA,
    varsayilanYelken: { paketId: `shark_${no}`, gorselId: `shark_${no}`, ad: `${y.ad} Yelkeni`, temelRenk: '#141a22', amblem: '#bfe9ff', amblem2: '#53d5fd', desen: 'sade', float: 0.04 },
    armaDna: {
      boya: SHARK_BOYA, glbGovde: ton ? { ...g.glbGovde, ton } : g.glbGovde, arma: g.arma,
      sharkYelken: { desen: y.desen || null, yalnizAna: !!y.yalnizAna, derin: !!y.derin },
      direkTip: '3', kat: 1, yanKanat: 'yok', pruva: 'yok', tepe: 'fener', kavis: 1.25, govdeUzunluk: 1,
      yelkenOlcek: no === 5 ? g.ikiDirekOlcek : g.yelkenOlcek, ...y.arma
    },
    dnaOzet: `Shark ${S} Gövde · ${y.ad} Yelken Takımı · Buz Mavisi Toplar`,
    aciklama: `Köpekbalığı başlı siyah zırhlı gövde ve kendine özel ${y.ad} yelken takımı · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil.`
  };
};

// Tersane Gemi Modelleri (3 ana basamak: Korvet → Kalyon → ELİT GEMİ · Klasik Şalopa kaldırıldı · Tüm ana gemiler Obsidyen & Kor zırhlı gövde + Beyaz Pamuk SV.1)
export const GEMI_MODELLERI = [
  {
    id: 'korvet', ad: 'Hızlı Korvet', sinif: 'Sv.1 · Başlangıç Gemisi', gerekSv: 1,
    para: 'altin', fiyat: 0, maxHp: 750, zirh: 4, olcek: 1.06, govdeUzunluk: 1.00,
    solKap: 6, sagKap: 6, onKap: 4, toplamKap: 16,
    hizEk: 10, donusEk: 14, hasarC: 1.00, menzilEk: 2,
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
    aciklama: 'Çift direkli, hızlı manevra ve çevik dönüşler için başlangıç savaş korveti. 750 Can · 4 Zırh · 16 top yuvası (6+6+4) · +2m Menzil.'
  },
  {
    id: 'agir_bric', ad: 'Ağır Briç Fırkateyn', sinif: 'Altın Savaş Fırkateyni', gerekSv: 1,
    para: 'altin', fiyat: 6500, maxHp: 1100, zirh: 6, olcek: 1.12, govdeUzunluk: 1.04,
    solKap: 9, sagKap: 9, onKap: 4, toplamKap: 22,
    hizEk: 8, donusEk: 10, hasarC: 1.00, menzilEk: 3,
    renkKod: '#f2ca70', kaliteSinif: 3,
    boya: OBSIDYEN_KOR_BOYA,
    varsayilanYelken: BEYAZ_PAMUK_SV1,
    armaDna: {
      boya: OBSIDYEN_KOR_BOYA,
      glbGovde: {
        url: '/modeller3d/dev_top_firkateyn_2.glb',
        hedefBoy: 20.2,
        donmeY: 0,
        suY: -2.10,
        kaymaX: 0.70,
        enOlcek: 0.86,
        yukOlcek: 0.88,
        tema: 'orijinal'
      },
      direkTip: '2', kat: 2, kesim: 'duz', yanKanat: 'yok', pruva: 'cift', tepe: 'flama', yelkenOlcek: 1.08, kavis: 1.04, egimDeg: 2
    },
    dnaOzet: '2 Direk Çift Kat · Güçlendirilmiş Fırkateyn · Çift Flok',
    aciklama: 'Map 1 Tüccarı\'nın Altın ile alınan en güçlü ara savaş fırkateyni! 1.100 Can · 6 Zırh · 22 top yuvası (9+9+4) · +3m Menzil · Sv.7.'
  },
  {
    id: 'kalyon', ad: 'Savaş Kalyonu', sinif: 'Ağır İnci Kalyonu', gerekSv: 1,
    para: 'inci', fiyat: 450, maxHp: 1200, zirh: 7, olcek: 1.18, govdeUzunluk: 1.04,
    solKap: 10, sagKap: 10, onKap: 4, toplamKap: 24,
    hizEk: 6, donusEk: 7, hasarC: 1.00, menzilEk: 4,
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
    aciklama: 'Üç direkli, kalın gövdeli ve yüksek canlı ağır savaş kalyonu. 1.200 Can · 7 Zırh · 24 top yuvası (10+10+4) · +4m Menzil · Sv.12.'
  },
  // <<<ANA_ELIT_BASLANGIC>>>
  {
    id: 'elit_gemi', anaElit: true, ad: 'ELİT GEMİ', sinif: 'Ana Elit Savaş Gemisi', gerekSv: 1,
    para: 'inci', fiyat: 1800, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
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
    aciklama: 'Zirve Ana Elit Gemi! Sabit Obsidyen & Kor zırhlı gövdesi ve Beyaz Pamuk Yelken (SV.1) ile gelir; Elit Yelkenlerin kilidini açar · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  // <<<ANA_ELIT_BITIS>>>
  {
    id: 'altin_kartal', ad: 'Altın Kartal', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.24, govdeUzunluk: 1.22,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#ffd864', kaliteSinif: 5,
    boya: { id: 'altin_kartal', ad: 'Altın & Siyah Lake', bitis: 'lake', govde: '#ad8310', guverte: '#2b241d', serit: '#000000', susleme: '#000000', direk: '#111111' },
    varsayilanYelken: {
      paketId: 'altin_kartal', gorselId: 'altin_kartal', ad: 'Altın Kartal Sancağı',
      temelRenk: '#171715', amblem: '#e6b842', amblem2: '#ffe484', desen: 'tac', float: 0.04
    },
    armaDna: {
      govdeTip: 'kartal_amiral_3x',
      boya: { id: 'altin_kartal', ad: 'Altın & Siyah Lake', bitis: 'lake', govde: '#ad8310', guverte: '#2b241d', serit: '#000000', susleme: '#000000', direk: '#111111' },
      glbGovde: {
        url: '/modeller3d/kartal_amiral_3x.glb',
        hedefBoy: 32.4,
        donmeY: 0,
        suY: -2.95,
        kaymaX: 3.15,
        enOlcek: 0.96,
        yukOlcek: 0.78,
        tema: 'altin_kartal'
      },
      direkTip: '3yuksek', kat: 2, kesim: 'kuzgun', yanKanat: 'yok',
      pruva: 'yok', tepe: 'kartal', yelkenOlcek: 1.32, kavis: 0.92, egimDeg: 4, govdeUzunluk: 1.22
    },
    dnaOzet: 'Altın Lake Gövde · 2.1× Kartal Pruva · 3 Yüksek Direk · Kuzgun Kanadı Yelken',
    aciklama: 'Anıtsal altın kartal pruvası, lake altın-siyah zırhlı 3D gövdesi ve özel Altın Kartal sancağıyla yedi denizin en seçkin savaş gemisi · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'altin_kartal_v2', ad: 'Altın Kartal V2', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1.26,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#ffd864', kaliteSinif: 5,
    boya: { id: 'altin_kartal_v2', ad: 'Abanoz & Bronz Lake', bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#37332a', susleme: '#37332a', direk: '#111216' },
    varsayilanYelken: {
      paketId: 'altin_kartal_v2', gorselId: 'altin_kartal_v2', ad: 'Altın Kartal V2 Sancağı',
      temelRenk: '#171715', amblem: '#e6b842', amblem2: '#ffe484', desen: 'tac', float: 0.04
    },
    armaDna: {
      govdeTip: 'elit_uzun_pruva_3d',
      boya: { id: 'altin_kartal_v2', ad: 'Abanoz & Bronz Lake', bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#37332a', susleme: '#37332a', direk: '#111216' },
      glbGovde: {
        url: '/modeller3d/elit_uzun_pruva.glb',
        hedefBoy: 29.2,
        donmeY: 0,
        suY: -2.75,
        kaymaX: 1.30,
        enOlcek: 0.98,
        yukOlcek: 0.80,
        tema: 'altin_kartal_v2'
      },
      direkTip: '3yuksek', kat: 2, kesim: 'kuzgun', yanKanat: 'yok',
      pruva: 'cift', tepe: 'kartal', yelkenOlcek: 1.32, kavis: 0.92, egimDeg: 4, govdeUzunluk: 1.26
    },
    dnaOzet: 'Abanoz & Bronz Lake 3D Gövde · 3 Yüksek Direk Çift Kat · Kuzgun Kanadı Yelken · Yükselen Çift Flok',
    aciklama: 'Abanoz-bronz lake uzun pruva 3D gövdesi, 3 yüksek direkli çift kat Kuzgun Kanadı yelkenleri ve cepheden bakan Altın Kartal V2 sancağıyla özel koleksiyon kalyonu · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'buz_ejderha', ad: 'Buz Ejderha', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.24, govdeUzunluk: 1.26,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#7ce8ff', kaliteSinif: 5,
    boya: { id: 'buz_ejderha', ad: 'Buzul Çeliği & Kristal', bitis: 'zirhli', govde: '#122236', guverte: '#1e2c3a', serit: '#6fd8ff', susleme: '#d6f4ff', direk: '#0e1722' },
    varsayilanYelken: {
      paketId: 'buz_ejderha', gorselId: 'buz_ejderha', ad: 'Buz Ejderha Sancağı',
      temelRenk: '#102235', amblem: '#7ce8ff', amblem2: '#e2f8ff', desen: 'tac', float: 0.04
    },
    armaDna: {
      govdeTip: 'elit_uzun_pruva_3d',
      boya: { id: 'buz_ejderha', ad: 'Buzul Çeliği & Kristal', bitis: 'zirhli', govde: '#122236', guverte: '#1e2c3a', serit: '#6fd8ff', susleme: '#d6f4ff', direk: '#0e1722' },
      glbGovde: {
        url: '/modeller3d/elit_uzun_pruva.glb',
        hedefBoy: 29.2,
        donmeY: 0,
        suY: -2.75,
        kaymaX: 1.30,
        enOlcek: 0.98,
        yukOlcek: 0.80,
        tema: 'buz_ejderha'
      },
      direkTip: '3yuksek', kat: 2, kesim: 'kemer', yanKanat: 'yok',
      pruva: 'cift', tepe: 'imparator', yelkenOlcek: 1.32, kavis: 0.96, egimDeg: 5, govdeUzunluk: 1.26
    },
    dnaOzet: 'Buzul Çeliği 3D Gövde · Uzun Mızrak Pruva & Ön Flama · 3 Yüksek Direk · Ejder Kemeri Yelken',
    aciklama: 'Buzul çeliği zırhlı uzun mızrak pruvalı 3D gövdesi, yükselen pruva flaması ve kristal Buz Ejderha sancağıyla kuzey denizlerinin efsanevi elit savaş gemisi · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'lotus_ozel', ad: 'Lotus', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1.26,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#34e8c4', kaliteSinif: 5,
    boya: { id: 'lotus_ozel', ad: 'Obsidyen Zırhlı Siyah', bitis: 'zirhli', govde: '#16171c', guverte: '#242428', serit: '#000000', susleme: '#000000', direk: '#0e0f12' },
    varsayilanYelken: {
      paketId: 'lotus_ozel', gorselId: 'lotus_ozel', ad: 'Lotus Özel Sancağı',
      temelRenk: '#0a3d42', amblem: '#2be4b8', amblem2: '#d8a64c', desen: 'pusula', float: 0.04
    },
    armaDna: {
      govdeTip: 'elit_uzun_pruva_3d',
      boya: { id: 'lotus_ozel', ad: 'Obsidyen Zırhlı Siyah', bitis: 'zirhli', govde: '#16171c', guverte: '#242428', serit: '#000000', susleme: '#000000', direk: '#0e0f12' },
      glbGovde: {
        url: '/modeller3d/elit_uzun_pruva.glb',
        hedefBoy: 29.2,
        donmeY: 0,
        suY: -2.75,
        kaymaX: 1.30,
        enOlcek: 0.98,
        yukOlcek: 0.80,
        tema: 'lotus_ozel'
      },
      direkTip: '3yuksek', kat: 1, kesim: 'tac', yanKanat: 'yok',
      pruva: 'tek', tepe: 'imparator', yelkenOlcek: 1.50, kavis: 0.92, egimDeg: 4, govdeUzunluk: 1.26
    },
    dnaOzet: 'Obsidyen Zırhlı 3D Gövde · 3 Yüksek Direk · İmparator Tacı Yelken (×1.50) · Yükselen Tek Flok & Flama',
    aciklama: 'Zırhlı siyah uzun pruva 3D gövdesi, dev İmparator Tacı yelkenleri ve zümrüt-altın Lotus özel sancağıyla seçkin koleksiyon kalyonu · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'mor_kraken', ad: 'Mor Kraken', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1.26,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#b46cff', kaliteSinif: 5,
    boya: { id: 'mor_kraken', ad: 'Obsidyen & Mor Lake', bitis: 'lake', govde: '#16171c', guverte: '#221c28', serit: '#3a1c58', susleme: '#5a2e8a', direk: '#110f16' },
    varsayilanYelken: {
      paketId: 'mor_kraken', gorselId: 'mor_kraken', ad: 'Mor Kraken Sancağı',
      temelRenk: '#360d5c', amblem: '#9d42e8', amblem2: '#2ee89e', desen: 'pusula', float: 0.04
    },
    armaDna: {
      govdeTip: 'dev_top_avci_3_3d',
      boya: { id: 'mor_kraken', ad: 'Obsidyen & Mor Lake', bitis: 'lake', govde: '#16171c', guverte: '#221c28', serit: '#3a1c58', susleme: '#5a2e8a', direk: '#110f16' },
      glbGovde: {
        url: '/modeller3d/dev_top_avci_3.glb',
        hedefBoy: 29.2,
        donmeY: 0,
        suY: -2.35,
        kaymaX: 1.15,
        enOlcek: 0.94,
        yukOlcek: 0.90,
        tema: 'mor_kraken'
      },
      direkTip: '3egik', kat: 1, kesim: 'latin', yanKanat: 'ara',
      pruva: 'cift', tepe: 'imparator', yelkenOlcek: 1.42, kavis: 0.92, egimDeg: -9, govdeUzunluk: 1.26
    },
    dnaOzet: 'Obsidyen & Mor Lake 3D Avcı Gövde · 3 Eğik Direk · Akdeniz Latin + Ara Yelken · Yükselen Çift Flok',
    aciklama: 'Mor lake zırh şeritli ince avcı 3D gövdesi, eğik Akdeniz Latin + rüzgâr ara yelkenleri ve zümrüt gözlü Mor Kraken sancağıyla seçkin koleksiyon gemisi · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'sis_hayaleti_amiral', ad: 'Sis Hayaleti Amiral', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2200, maxHp: 1750, zirh: 10, olcek: 1.32, govdeUzunluk: 1.24,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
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
    aciklama: 'Gümüşi hayalet gövdesi, dört direkli kalkan kesim yelkenleri ve özel amiral sancağıyla açık denizlerin korkulu rüyası · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'kraliyet_avci_3', ad: 'Kraliyet Avcı Clipper III', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2000, maxHp: 1750, zirh: 10, olcek: 1.22, govdeUzunluk: 1.18,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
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
    aciklama: 'Safir ışıltılı özel koleksiyon sancağıyla donatılmış, keskin dönüşlü volkanik avcı gemisi · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'gecekiragi', ad: 'Gecekırağı', sinif: 'Özel Koleksiyon', koleksiyon: true, gerekSv: 1,
    para: 'inci', fiyat: 2400, maxHp: 1750, zirh: 10, olcek: 1.16, govdeUzunluk: 1.22,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#53d5fd', kaliteSinif: 5,
    boya: { id: 'gecekiragi', ad: 'Gecekırağı Siyah Zırh', bitis: 'zirhli', govde: '#141214', guverte: '#241a18', serit: '#000000', susleme: '#53d5fd', direk: '#0e0c0d' },
    varsayilanYelken: {
      paketId: 'kuzguncuk', gorselId: 'kuzguncuk', ad: 'Gecekırağı Sancağı',
      temelRenk: '#101418', amblem: '#3ad6ff', amblem2: '#53d5fd', desen: 'pusula', float: 0.04
    },
    armaDna: {
      govdeTip: 'elit_uzun_3d',
      boya: { id: 'gecekiragi', ad: 'Gecekırağı Siyah Zırh', bitis: 'zirhli', govde: '#141214', guverte: '#241a18', serit: '#000000', susleme: '#53d5fd', direk: '#0e0c0d' },
      glbGovde: {
        url: '/modeller3d/elit_uzun_amiral.glb',
        hedefBoy: 25.65,
        donmeY: 90,
        suY: -1.68,
        kaymaX: 0.16,
        enOlcek: 0.883,
        yukOlcek: 0.96,
        tema: 'gecekiragi'
      },
      arma: { guverteY: 1.6, bordaZ: 2.42, direkKaymaX: 0, direkYayilim: 1.06 },
      direkTip: '4', kat: 1, kesim: 'latin', yanKanat: 'yok',
      pruva: 'uclu', tepe: 'fener', yelkenOlcek: 1.48, kavis: 1.65, egimDeg: 6, govdeUzunluk: 1.22
    },
    dnaOzet: 'Siyah Zırhlı Elit Uzun Amiral 3D Gövde · 4 Direk Tek Kat · Akdeniz Latin · Üçlü Flok · Direk Fenerleri',
    aciklama: 'Gece kırağısı gibi buz mavisi süslü siyah zırhlı gövde, dört direkli şişkin Latin yelkenler ve direk fenerleriyle koleksiyon gemisi · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil · Sv.18.'
  },
  {
    id: 'suikastci', ad: 'Suikastçi', sinif: 'Sv.7 · Kral Katili Tasarımı', koleksiyon: true, kralKatili: true, gerekSv: 1,
    para: 'sikke', fiyat: 100, maxHp: 1750, zirh: 10, olcek: 1.26, govdeUzunluk: 1.24,
    solKap: 13, sagKap: 13, onKap: 6, toplamKap: 32,
    hizEk: 10, donusEk: 10, hasarC: 1.00, menzilEk: 6,
    renkKod: '#ff5247', kaliteSinif: 5,
    boya: { id: 'suikastci', ad: 'Gölge Çelik Zırh', bitis: 'zirhli', govde: '#000000', guverte: '#1c1816', serit: '#000000', susleme: '#000000', direk: '#0c0b0c' },
    varsayilanYelken: {
      paketId: 'suikastci', gorselId: 'suikastci', ad: 'Suikastçi Sancağı',
      temelRenk: '#1c080a', amblem: '#e6392e', amblem2: '#ff9648', desen: 'kurukafa', float: 0.04
    },
    armaDna: {
      govdeTip: 'altin_melek_3d',
      boya: { id: 'suikastci', ad: 'Gölge Çelik Zırh', bitis: 'zirhli', govde: '#000000', guverte: '#1c1816', serit: '#000000', susleme: '#000000', direk: '#0c0b0c' },
      glbGovde: {
        url: '/modeller3d/altin_melek_amiral.glb',
        hedefBoy: 30.0,
        donmeY: 0,
        suY: -1.90,
        kaymaX: 1.50,
        enOlcek: 1.06,
        yukOlcek: 0.90,
        tema: 'suikastci'
      },
      direkTip: '3egik', kat: 1, kesim: 'latin', yanKanat: 'yok',
      pruva: 'flama', tepe: 'kartal', yelkenOlcek: 1.49, kavis: 0.92, egimDeg: 4, govdeUzunluk: 1.24
    },
    dnaOzet: 'Gölge Çelik Zırh 3D Melek Gövde · 3 Eğik Direk · Akdeniz Latin Yelken (×1.49) · Pruva Flaması',
    aciklama: 'Kral Katili Loncası\'nın seçkin Barbaros Avcı Clipper tasarımı: simsiyah zırhlı kanatlı melek 3D gövde, dev Akdeniz Latin yelkenleri ve alevli hançer Suikastçi Sancağı · 1.750 Can · 10 Zırh · 32 Top · +%10 Hız · +6m Menzil.'
  },
  sharkGemi('v3', 1), sharkGemi('v3', 2, 'gece'), sharkGemi('v3', 2, 'buzul', '_buzul'), ...[3, 4, 5, 7].map(no => sharkGemi('v3', no)),
  ...[3, 4].map(no => sharkGemi('v2', no)),
  ...KUZEY_OZEL_GEMILER
];

// 5 Zıpkın Seviyesi (Yeni başlayanlar için Altın başlangıç yükseltmeleri + Elit İnci Zıpkınları)
export const ZIPKIN_SEVIYELER = [
  { sv: 1, para: 'altin', fiyat: 250, id: 'z_sv1', ad: 'Demir Zıpkın',          renk: '#6b747d', kenar: '#b8c2cc', zipkinGuc: 20, menzil: 82, dolumC: 1.00, kritik: 5,  zirhDelme: 0, renkKod: '#cfd8e2', etiket: 'Sv.1 Altın' },
  { sv: 2, para: 'altin', fiyat: 900, id: 'z_sv2', ad: 'Çelik Dişli Zıpkın',    renk: '#9c7838', kenar: '#f0cc80', zipkinGuc: 26, menzil: 86, dolumC: .96,  kritik: 9,  zirhDelme: 0, renkKod: '#f0c878', etiket: 'Sv.2 Altın' },
  { sv: 3, para: 'inci',  fiyat: 15,  id: 'z_sv3', ad: 'Safir Kraken Zıpkını',  renk: '#357ca8', kenar: '#8ee0ff', zipkinGuc: 32, menzil: 92, dolumC: .93,  kritik: 11, zirhDelme: 3, renkKod: '#7dd8ff', etiket: 'Sv.3 İnci' },
  { sv: 4, para: 'inci',  fiyat: 30,  id: 'z_sv4', ad: 'Zümrüt Seri Zıpkın',    renk: '#237854', kenar: '#76ffb8', zipkinGuc: 34, menzil: 94, dolumC: .85,  kritik: 16, zirhDelme: 5, renkKod: '#6effb8', etiket: 'Sv.4 İnci' },
  { sv: 5, para: 'inci',  fiyat: 50,  id: 'z_sv5', ad: 'Altın Leviathan Zıpkın',renk: '#c88c1e', kenar: '#ffe890', zipkinGuc: 38, menzil: 100,dolumC: .92,  kritik: 14, zirhDelme: 9, renkKod: '#ffd56b', etiket: 'Sv.5 İnci' }
];

let uidSay = 1;
const yeniId = p => p + '_' + (uidSay++) + '_' + Math.floor(Math.random() * 99999);

// Tek bir top üretir (sv: 1 = Demir Top, 2 = Altın Top, 3 = İnci Top; gelisimSv: 1..AKTIF_MAX_INCI_TOP_SV)
export function topUret(sv = 1, _kategoriId = null, rnd = Math.random, zorlaOzellik = false, gelisimSv = 1) {
  const idx = Math.max(0, Math.min(TOP_SEVIYELER.length - 1, Math.round(sv) - 1));
  const s = TOP_SEVIYELER[idx];
  const inciMi = s.sv === 3 || s.para === 'inci';
  const gSv = inciMi ? Math.max(1, Math.min(AKTIF_MAX_INCI_TOP_SV, Math.floor(Number(gelisimSv) || 1))) : 0;
  const gVeri = inciMi ? inciTopSeviyeVeri(gSv) : null;
  let ozellik = null;
  if (zorlaOzellik || rnd() < s.sans) {
    const o = TOP_OZELLIKLER[Math.floor(rnd() * TOP_OZELLIKLER.length)];
    const deger = o.min + Math.floor(rnd() * (o.max - o.min + 1));
    ozellik = { id: o.id, ad: o.ad, deger, birim: o.birim, renk: o.renk };
  }

  const bazMenzil = gVeri ? gVeri.menzil : s.menzil;
  const bazIsabet = gVeri ? gVeri.isabet : s.isabet;
  const bazDolum = gVeri ? gVeri.dolum : s.dolum;
  const bazKritik = gVeri ? gVeri.kritik : s.kritik;
  const bazKritHasar = gVeri ? gVeri.kritikHasar : (s.kritikHasar ?? 45.0);
  const bazZirh = gVeri ? gVeri.zirhDelme : (s.zirhDelmeBaz || 0);
  const renkKod = gVeri ? gVeri.renk : s.renkKod;

  return {
    id: yeniId('t'),
    tip: 'top',
    sv: s.sv,
    gelisimSv: gSv,
    para: s.para,
    fiyat: s.fiyat,
    kategori: 'denge',
    katAd: s.ad,
    katKisa: s.sv === 3 ? 'İnci' : s.sv === 2 ? 'Altın' : 'Demir',
    stil: inciMi ? `${gSv}. Seviye · ${bazMenzil}m menzil, ${bazDolum.toFixed(2)} sn dolum ve %${bazZirh} zırh delme` : s.sv === 2 ? `${bazMenzil}m dengeli savaş topu (${bazDolum} sn dolum)` : `${bazMenzil}m ekonomik başlangıç topu (${bazDolum} sn dolum)`,
    ad: s.ad,
    renk: inciMi ? '#2c5b7c' : s.sv === 2 ? '#85642e' : '#57626e',
    kenar: renkKod,
    renkKod,
    etiket: inciMi ? `${gSv}. Seviye` : s.etiket,
    hasar: s.hasar,
    dolum: bazDolum,
    menzil: Math.min(MAX_TOP_MENZIL, bazMenzil + (ozellik?.id === 'ekMenzil' ? ozellik.deger : 0)),
    isabet: bazIsabet,
    sapma: s.sapma ?? 20,
    kritik: +(Math.min(MAX_KRITIK_SANS, bazKritik + (ozellik?.id === 'ekKritik' ? ozellik.deger : 0))).toFixed(1),
    kritikHasar: bazKritHasar,
    canCalma: ozellik?.id === 'canCalma' ? ozellik.deger : 0,
    zirhDelme: Math.min(MAX_ZIRH_DELME, +(bazZirh + (ozellik?.id === 'zirhDelme' ? ozellik.deger : 0)).toFixed(1)),
    ozellik
  };
}

export function zipkinUret(sv = 1) {
  const z = ZIPKIN_SEVIYELER[Math.max(0, Math.min(4, sv - 1))];
  return { id: yeniId('z'), tip: 'zipkin', ...z };
}

// Eski kayıtlı topları güncel 3'lü + 9 aşamalı İnci Top sistemine kayıpsız geçirir!
export function topStatYenile(t) {
  if (!t) return t;
  if (t.tip === 'top') {
    const inciMi = t.para === 'inci' || t.ad === 'İnci Top' || (t.sv || 1) >= 3;
    const altinMi = !inciMi && (t.ad === 'Altın Top' || (t.sv || 1) === 2 || t.fiyat === 600);
    const s = TOP_SEVIYELER[inciMi ? 2 : altinMi ? 1 : 0];
    const gSv = inciMi ? Math.max(1, Math.min(AKTIF_MAX_INCI_TOP_SV, Math.floor(Number(t.gelisimSv) || 1))) : 0;
    const gVeri = inciMi ? inciTopSeviyeVeri(gSv) : null;
    const bazMenzil = gVeri ? gVeri.menzil : s.menzil;
    const bazIsabet = gVeri ? gVeri.isabet : s.isabet;
    const bazDolum = gVeri ? gVeri.dolum : s.dolum;
    const bazKritik = gVeri ? gVeri.kritik : s.kritik;
    const bazKritHasar = gVeri ? gVeri.kritikHasar : (s.kritikHasar ?? 45.0);
    const bazZirh = gVeri ? gVeri.zirhDelme : (s.zirhDelmeBaz || 0);
    const renkKod = gVeri ? gVeri.renk : s.renkKod;
    return {
      ...t,
      sv: s.sv,
      gelisimSv: gSv,
      para: s.para,
      fiyat: s.fiyat,
      kategori: 'denge',
      katAd: s.ad,
      katKisa: s.sv === 3 ? 'İnci' : s.sv === 2 ? 'Altın' : 'Demir',
      ad: s.ad,
      renk: inciMi ? '#2c5b7c' : s.sv === 2 ? '#85642e' : '#57626e',
      kenar: renkKod,
      renkKod,
      etiket: inciMi ? `${gSv}. Seviye` : s.etiket,
      hasar: s.hasar,
      dolum: bazDolum,
      menzil: Math.min(MAX_TOP_MENZIL, bazMenzil + (t.ozellik?.id === 'ekMenzil' ? t.ozellik.deger : 0)),
      isabet: bazIsabet,
      sapma: s.sapma ?? 20,
      kritik: +(Math.min(MAX_KRITIK_SANS, bazKritik + (t.ozellik?.id === 'ekKritik' ? t.ozellik.deger : 0))).toFixed(1),
      kritikHasar: bazKritHasar,
      canCalma: t.ozellik?.id === 'canCalma' ? Math.min(9, t.ozellik.deger) : (t.canCalma || 0),
      zirhDelme: Math.min(MAX_ZIRH_DELME, +(bazZirh + (t.ozellik?.id === 'zirhDelme' ? Math.min(6, t.ozellik.deger) : 0)).toFixed(1)),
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
  const ortMenzil = Math.min(MAX_TOP_MENZIL, Math.round(toplar.reduce((a, t) => a + (t.menzil || 82), 0) / adet));
  const ortIsabet = +(toplar.reduce((a, t) => a + (t.isabet || 80), 0) / adet).toFixed(1);
  const ortKritik = +(Math.min(MAX_KRITIK_SANS, toplar.reduce((a, t) => a + (t.kritik ?? 12.5), 0) / adet)).toFixed(1);
  const ortKritikHasar = +(toplar.reduce((a, t) => a + (t.kritikHasar ?? 45.0), 0) / adet).toFixed(1);

  const hamCanCalma = toplar.reduce((a, t) => a + (t.canCalma || 0), 0) / Math.max(1, adet);
  const maxCanCalma = Math.max(...toplar.map(t => t.canCalma || 0));
  const canCalma = Math.min(9, +(Math.max(hamCanCalma, maxCanCalma * .35)).toFixed(1));

  const hamZirh = toplar.reduce((a, t) => a + (t.zirhDelme || 0), 0) / Math.max(1, adet);
  const maxZirh = Math.max(...toplar.map(t => t.zirhDelme || 0));
  const zirhDelme = Math.min(MAX_ZIRH_DELME, +(Math.max(hamZirh, maxZirh * .35)).toFixed(1));

  // Havadaki gülle kalabalığını önleyen kural:
  // · V2 Space: Her 10 top için 1 görsel gülle (10→1, 20→2, ..., 60→6, 70→7)
  // · V1 QWE:   Her 3 Demir/Altın top için 1 gülle · Her 2 İnci top için 1 gülle
  const inciSayi = toplar.filter(t => t.para === 'inci' || (t.sv || 1) >= 3).length;
  const altinSayi = toplar.length - inciSayi;
  const gulleSayi = v2SpaceAktifMi()
    ? v2GorselGulleSayisi(adet)
    : Math.max(1, Math.min(8, Math.round(altinSayi / 3 + inciSayi / 2)));
  const yogunluk = (!v2SpaceAktifMi() && kapasite <= 5) ? 1.20 : 1.0;
  const gulleHasar = Math.max(2, Math.round((toplamHasar * yogunluk) / Math.max(1, gulleSayi)));

  return {
    adet, kapasite,
    toplamHasar: Math.round(toplamHasar * yogunluk),
    gulleSayi, gulleHasar,
    dolum: +((!v2SpaceAktifMi() && kapasite <= 5) ? ortDolum * 1.35 : ortDolum).toFixed(2),
    menzil: ortMenzil,
    isabet: ortIsabet,
    kritik: ortKritik,
    kritikHasar: ortKritikHasar,
    canCalma,
    zirhDelme
  };
}

// V2 Space Mekaniği: Gemideki tüm takılı topları kademelerine (Demir · Altın · İnci) göre ayrı döngülere ayırır!
// İnci toplar 1.–5. Seviye (altyapı 10) karışık takıldığında gerçek ağırlıklı ortalama statlarla ateş eder.
export function kademeStatHesapla(toplar, sv = 1) {
  const baz = TOP_SEVIYELER[Math.max(0, Math.min(2, sv - 1))] || TOP_SEVIYELER[0];
  const adet = toplar.length;
  if (adet === 0) {
    return {
      sv: baz.sv, ad: baz.ad, adet: 0, toplamHasar: 0, gulleSayi: 0, gulleHasar: 0,
      dolum: baz.dolum, menzil: baz.menzil, isabet: baz.isabet, sapma: 20, kritik: baz.kritik,
      kritikHasar: baz.kritikHasar ?? 45.0,
      canCalma: 0, zirhDelme: baz.zirhDelmeBaz || 0
    };
  }
  let toplamHasar = 0, topDolum = 0, topMenzil = 0, topIsabet = 0, topKritik = 0, topKritHasar = 0, topCan = 0, maxCan = 0, topZirh = 0, maxZirh = 0;
  for (let i = 0; i < adet; i++) {
    const t = toplar[i];
    toplamHasar += (t.hasar ?? baz.hasar);
    topDolum += (t.dolum ?? baz.dolum);
    topMenzil += (t.menzil ?? baz.menzil);
    topIsabet += (t.isabet ?? baz.isabet);
    topKritik += (t.kritik ?? baz.kritik);
    topKritHasar += (t.kritikHasar ?? baz.kritikHasar ?? 45.0);
    const c = t.canCalma || 0;
    topCan += c;
    if (c > maxCan) maxCan = c;
    const z = t.zirhDelme ?? (baz.zirhDelmeBaz || 0);
    topZirh += z;
    if (z > maxZirh) maxZirh = z;
  }
  const gulleSayi = v2GorselGulleSayisi(adet);
  const canCalma = Math.min(9, +(Math.max(topCan / adet, maxCan * 0.35)).toFixed(1));
  const zirhDelme = Math.min(MAX_ZIRH_DELME, +(Math.max(topZirh / adet, maxZirh * 0.35)).toFixed(1));
  return {
    sv: baz.sv,
    ad: baz.ad,
    adet,
    toplamHasar: +toplamHasar.toFixed(2),
    gulleSayi,
    gulleHasar: Math.max(2, Math.round(toplamHasar / Math.max(1, gulleSayi))),
    dolum: +(topDolum / adet).toFixed(2),
    menzil: Math.min(MAX_TOP_MENZIL, Math.round(topMenzil / adet)),
    isabet: +(topIsabet / adet).toFixed(1),
    sapma: 20,
    kritik: +(Math.min(MAX_KRITIK_SANS, topKritik / adet)).toFixed(1),
    kritikHasar: +(topKritHasar / adet).toFixed(1),
    canCalma,
    zirhDelme
  };
}

export function topGruplariHesapla(solListe = [], onListe = [], sagListe = []) {
  const dListe = [], aListe = [], iListe = [];
  const ekle = liste => {
    if (!Array.isArray(liste)) return;
    for (let i = 0; i < liste.length; i++) {
      const t = liste[i];
      if (!t) continue;
      if (t.para === 'inci' || (t.sv || 1) >= 3) iListe.push(t);
      else if ((t.sv || 1) === 2 || t.ad === 'Altın Top') aListe.push(t);
      else dListe.push(t);
    }
  };
  ekle(solListe);
  ekle(onListe);
  ekle(sagListe);

  const demir = kademeStatHesapla(dListe, 1);
  const altin = kademeStatHesapla(aListe, 2);
  const inci  = kademeStatHesapla(iListe, 3);
  const toplamAdet = demir.adet + altin.adet + inci.adet;
  const maxMenzil = inci.adet > 0 ? inci.menzil : altin.adet > 0 ? altin.menzil : demir.adet > 0 ? demir.menzil : TOP_SEVIYELER[0].menzil;
  const minMenzil = demir.adet > 0 ? demir.menzil : altin.adet > 0 ? altin.menzil : inci.adet > 0 ? inci.menzil : TOP_SEVIYELER[0].menzil;
  const ortIsabet = toplamAdet > 0
    ? Math.round((demir.isabet * demir.adet + altin.isabet * altin.adet + inci.isabet * inci.adet) / toplamAdet)
    : TOP_SEVIYELER[0].isabet;
  const ortKritik = toplamAdet > 0
    ? +((demir.kritik * demir.adet + altin.kritik * altin.adet + inci.kritik * inci.adet) / toplamAdet).toFixed(1)
    : TOP_SEVIYELER[0].kritik;

  return {
    demir,
    altin,
    inci,
    toplamAdet,
    toplamGulleSayi: v2GorselGulleSayisi(toplamAdet),
    maxMenzil,
    minMenzil,
    ortIsabet,
    ortKritik,
    canCalma: Math.max(demir.canCalma, altin.canCalma, inci.canCalma),
    zirhDelme: Math.max(demir.zirhDelme, altin.zirhDelme, inci.zirhDelme)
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

// Ana ELİT GEMİ + tüm Özel Koleksiyon & Kuzey Özel gemileri Elit Gemi kategorisindedir (Elit Yelken takabilir!)
export function elitSinifGemiMi(gemiVeyaId) {
  const m = typeof gemiVeyaId === 'string'
    ? GEMI_MODELLERI.find(g => g.id === gemiVeyaId)
    : gemiVeyaId;
  if (!m) return false;
  return !!(m.id === 'elit_gemi' || m.anaElit || m.koleksiyon || m.kuzeyOzel);
}

export function elitGemiyeSahipMi(sahipGemiler = []) {
  return (sahipGemiler || []).some(id => elitSinifGemiMi(id));
}

// 3 Renkli Gövde Boyama yalnızca Ana ELİT GEMİ için açıktır; Özel Koleksiyon / Özel Tasarım gemilerinde gövde rengi sabittir.
export function govdeBoyanabilirMi(gemiVeyaId) {
  const m = typeof gemiVeyaId === 'string'
    ? GEMI_MODELLERI.find(g => g.id === gemiVeyaId)
    : gemiVeyaId;
  if (!m) return false;
  if (m.koleksiyon || m.kuzeyOzel) return false;
  return !!(m.id === 'elit_gemi' || m.anaElit);
}
