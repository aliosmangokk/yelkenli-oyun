import { AYAR } from '../../shared/sim.js';
import { gecerliGulle } from '../../shared/atisMekanik.js';
import { skillStatHesapla } from '../../shared/skiller.js';
import { kaptanStat } from '../../shared/kaptanKartlari.js';
import {
  MAX_BORDA_SLOT, GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, GUVERTE_KADEMELER, guverteBonusHesapla, guverteCanlariDuzelt,
  TOP_KATEGORILER, TOP_SEVIYELER, YELKEN_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI,
  AKTIF_MAX_INCI_TOP_SV, AKTIF_MAX_OZEL_TOP_SV, INCI_TOP_GELISIM_TABLO, inciTopSeviyeVeri,
  OZEL_TOPLAR, OZEL_TOP_BY_ID, OZEL_TOP_BIRLESIM_GIRD, OZEL_TOP_BIRLESIM_CIKT, OZEL_TOP_DEMIRCI_MALIYET, OZEL_TOP_SV_RENK,
  ozelTopBul, ozelTopTipiAl, ozelTopSeviyeVeri, ozelTopPasifMetin, ozelTopPasifDegerKisa,
  topUret, topStatYenile, zipkinUret, bordaStatHesapla, topGruplariHesapla, yelkenHizHesapla, yelkenDonusHesapla,
  elitSinifGemiMi, elitGemiyeSahipMi, govdeBoyanabilirMi, v2SpaceAktifMi
} from '../../shared/ekipman.js';
import { floatRenk, floatYelkenOnizlemeURL, YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet } from './render/gemi.js';
import { gemiProfilSekmeCiz } from './kaptanKart/oyunBagla.js';
import { paraMetinHTML } from './paraIkon.js';
import topSv1Img from './assets/toplar/top_demir.webp';
import topSv2Img from './assets/toplar/top_altin.webp';
import topInciSv3Img from './assets/toplar/top_inci_sv3.webp';
import topKiyametImg from './assets/toplar/top_kiyamet.webp';
import topAbisImg from './assets/toplar/top_abis.webp';
import topKanGazabiImg from './assets/toplar/top_kan_gazabi.webp';
import topSarapnelImg from './assets/toplar/top_sarapnel.webp';
import topSv4Img from './assets/toplar/top_sv4.png';
import topSv5Img from './assets/toplar/top_sv5.png';
import guverteAhsapImg from './assets/guverte/guverte_ahsap.webp';
import guverteInciImg from './assets/guverte/guverte_inci.webp';
import kilitZincirImg from './assets/kilit_zincir_overlay.webp';
import barutImg from './assets/barut.webp';
import barutSeffafImg from './assets/barut_seffaf.webp';
import demirGulleImg from './assets/hud/demir.webp';
import karGulleImg from './assets/hud/kar.webp';
import korGulleImg from './assets/hud/kor.webp';
import firtinaGulleImg from './assets/hud/firtina.webp';
import havaiGulleImg from './assets/hud/havai.webp';

const TOP_GORSEL = [topSv1Img, topSv2Img, topInciSv3Img, topSv4Img, topSv5Img];
export const OZEL_TOP_GORSEL = {
  kiyamet: topKiyametImg,
  abis: topAbisImg,
  gazap: topKanGazabiImg,
  sarapnel: topSarapnelImg
};
export const INCI_TOP_GORSEL = {
  1: topInciSv3Img,
  2: topInciSv3Img,
  3: topInciSv3Img,
  4: topInciSv3Img,
  5: topInciSv3Img
};
export const INCI_TOP_RENK = {
  1: '#68d4ee',
  2: '#4cd8ff',
  3: '#42e8dc',
  4: '#e8c46c',
  5: '#ffe074'
};
export function ozelTopGelisimSv(esya) {
  if (!esya || !ozelTopTipiAl(esya)) return 0;
  const g = Math.floor(Number(esya.gelisimSv) || 1);
  return Math.max(1, Math.min(AKTIF_MAX_OZEL_TOP_SV, g));
}
export function inciTopGelisimSv(esya) {
  if (!esya || ozelTopTipiAl(esya) || !(esya.para === 'inci' || (esya.sv || 1) >= 3)) return 0;
  const g = Math.floor(Number(esya.gelisimSv) || 1);
  return Math.max(1, Math.min(AKTIF_MAX_INCI_TOP_SV, g));
}
export function inciTopGorselAl() {
  return topInciSv3Img;
}
export function ozelTopGorselAl(ozelTip) {
  const ot = ozelTopBul(ozelTip);
  return (ot && OZEL_TOP_GORSEL[ot.id]) || topInciSv3Img;
}
export function topGorselAl(esya) {
  const oTip = ozelTopTipiAl(esya);
  if (oTip) return OZEL_TOP_GORSEL[oTip] || topInciSv3Img;
  const sv = esya?.sv || 1;
  const inciMi = esya?.para === 'inci' || sv >= 3;
  return inciMi ? topInciSv3Img : sv === 2 ? topSv2Img : topSv1Img;
}

export {
  barutImg, barutSeffafImg, kilitZincirImg, guverteAhsapImg, guverteInciImg, MAX_BORDA_SLOT, GUVERTE_SAYISI, GUVERTE_DAYANIKLILIK, GUVERTE_KADEMELER, guverteBonusHesapla, guverteCanlariDuzelt,
  TOP_KATEGORILER, TOP_SEVIYELER, YELKEN_SEVIYELER, ZIPKIN_SEVIYELER, GEMI_MODELLERI,
  OZEL_TOPLAR, OZEL_TOP_BY_ID, AKTIF_MAX_OZEL_TOP_SV, OZEL_TOP_BIRLESIM_GIRD, OZEL_TOP_BIRLESIM_CIKT, OZEL_TOP_DEMIRCI_MALIYET, OZEL_TOP_SV_RENK,
  ozelTopBul, ozelTopTipiAl, ozelTopSeviyeVeri, ozelTopPasifMetin, ozelTopPasifDegerKisa,
  topUret, zipkinUret, bordaStatHesapla, topGruplariHesapla, yelkenHizHesapla, yelkenDonusHesapla, elitSinifGemiMi, elitGemiyeSahipMi, govdeBoyanabilirMi, v2SpaceAktifMi
};

// 1) YELKEN SERİLERİ — her serinin uzaktan net okunan büyük deseni var!
export const YELKEN_SERILERI = [
  { id: 'zumrut',   ad: 'Zümrüt Yeşili',   temelRenk: '#1fb05c', amblem: '#f7d872', amblem2: '#ffffff', desen: 'pusula' },
  { id: 'kizil',    ad: 'Kızıl Korsan',    temelRenk: '#c82b22', amblem: '#f5e6c8', amblem2: '#1a1512', desen: 'kurukafa' },
  { id: 'kraliyet', ad: 'Kraliyet Mavisi', temelRenk: '#2864c8', amblem: '#f6d269', amblem2: '#ffffff', desen: 'tac' },
  { id: 'altin',    ad: 'Altın Güneş',     temelRenk: '#e0a524', amblem: '#2a180a', amblem2: '#fff2c2', desen: 'gunes' },
  { id: 'gece',     ad: 'Gece Kartalı',    temelRenk: '#222d3a', amblem: '#f0be52', amblem2: '#d94534', desen: 'kurukafa' },
  { id: 'mor',      ad: 'Fırtına Moru',    temelRenk: '#7c34bd', amblem: '#ffe082', amblem2: '#ffffff', desen: 'simsek' },
  { id: 'turkuaz',  ad: 'Lagün Turkuazı',  temelRenk: '#1ca6a6', amblem: '#fff5d8', amblem2: '#143038', desen: 'capa' },
  { id: 'fildisi',  ad: 'Fildişi İpek',    temelRenk: '#f2ede2', amblem: '#232830', amblem2: '#c99b32', desen: 'pusula' }
];

// 1.5) ÖZEL SANAT ESERİ YELKEN KOLEKSİYONU (3 Kademeli Float Sistemi: Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış)
// Not: idx (0..2) eski kayıtlarla uyumludur; Tersaneden Yeni Çıkmış (0.04) en temiz, Tuz Görmüş (0.22) orta, Yıpranmış (0.44) giriş kademesidir.
export const FLOAT_KADEMELER = [
  {
    idx: 0, sv: 3, aralik: 'Kusursuz İpek', f: .04, tohum: 701, ad: 'Tersaneden Yeni Çıkmış',
    fiyat: 5500, ekonomiNot: 'En Temiz Kumaş',
    aciklama: 'Kraliyet tersanesinin en özenli ipek kumaşından dokunmuş, lekesiz ve parlak kusursuz sancak.'
  },
  {
    idx: 1, sv: 2, aralik: 'Deniz Görmüş', f: .22, tohum: 702, ad: 'Tuz Görmüş',
    fiyat: 3000, ekonomiNot: '2. Kademe Yükseltme',
    aciklama: 'İlk seferlerden zaferle dönmüş, kenarlarında hafif deniz tuzu ve usta dikişi taşıyan seçkin kumaş.'
  },
  {
    idx: 2, sv: 1, aralik: 'İlk Kademe', f: .44, tohum: 703, ad: 'Yıpranmış',
    fiyat: 1500, ekonomiNot: 'İlk Kademe · Yelkeni Açar',
    aciklama: 'Fırtınalar ve top düelloları atlatmış, yama izli açık deniz bezi. Yelkeni satın aldığında hemen açılır.'
  }
];
export const FLOAT_SIRA = [2, 1, 0]; // Soldan sağa: Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış

// Tek yetkili adım adım Elit Yelken kilit kuralı:
// Bir sonraki seviyeyi açmak için önceki seviyelerin açılmış olması (en az 1. kademe · Yıpranmış) yeterlidir;
// 3. float kademesini (Tersaneden Yeni Çıkmış) tamamlama zorunluluğu yoktur.
export function elitYelkenTamMi(paket, kademeSet) {
  if (!paket || !kademeSet) return false;
  return FLOAT_KADEMELER.every((_, i) => kademeSet.has(`${paket.id}:${i}`));
}

export function elitYelkenAcikMi(paket, kademeSet) {
  if (!paket || !kademeSet) return false;
  return FLOAT_KADEMELER.some((_, i) => kademeSet.has(`${paket.id}:${i}`));
}

export function elitYelkenSiraAcikMi(paket, kademeSet, elitGemiVar) {
  if (!elitGemiVar || !paket) return false;
  const idx = OZEL_YELKEN_PAKETLERI.findIndex(x => x.id === paket.id);
  if (idx < 0) return false;
  if (idx === 0) return true;
  for (let i = 0; i < idx; i++) {
    if (!elitYelkenAcikMi(OZEL_YELKEN_PAKETLERI[i], kademeSet)) return false;
  }
  return true;
}

// Mevcut dikey asılı sancak üzerinde TÜM kilitli seviyelerde (SV.2–SV.5) birebir aynı tutarlı demir zincir + pirinç kilit katmanı!
function sancakKilitHTML() {
  return `<div class="fv-kilit-katman"><img src="${kilitZincirImg}" alt="Kilitli" draggable="false"></div>`;
}

// 11 Seviyeli Elit Gemi Yelken Koleksiyonu (1. Seviye Beyaz Pamuk → 11. Seviye Lotus Hükümdarı · Adım adım açılır · Elit Gemi şartı!)
// Görev hediyesi: kervan muhafızının temiz düz beyaz yelkeni. Markette satılmaz, canlı yelken listesinden etkilenmez.
export const HEDIYE_YELKEN = {
  id: 'muhafiz', gorselId: 'muhafiz', hediye: true, ad: 'Muhafız Yelkeni', float: .22,
  temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc', desen: 'sade', renkKod: '#efe6d2'
};
// <<<ELIT_YELKENLER_BASLANGIC>>>
export const OZEL_YELKEN_PAKETLERI = [
  {
    id: 'ana_elit_1', elitSira: 1,
    ad: 'Beyaz Pamuk', kisaAd: '1 · Beyaz Pamuk',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'ana_elit_1',
    temelRenk: '#dde4ea', amblem: '#1f4f82', amblem2: '#ffffff', desen: 'pusula',
    renkKod: '#d8e8f8',
    aciklama: '1. Seviye Elit Yelken — Büyük Fırkateynin başlangıç sancağı. Yıpranmış → Tuz Görmüş → Tersaneden Yeni Çıkmış.'
  },
  {
    id: 'elit_sv2', elitSira: 2,
    ad: 'Altın Çapa', kisaAd: '2 · Altın Çapa',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_sv2',
    temelRenk: '#6b4e24', amblem: '#e6e0d4', amblem2: '#f5d27a', desen: 'pusula',
    renkKod: '#f0c868',
    aciklama: '2. Seviye Elit Yelken — Eskitme altın deri çerçeveli, parlak gümüş çapa işlemeli seçkin donanma yelkeni.'
  },
  {
    id: 'ayaz_korsani', elitSira: 3,
    ad: 'Ayaz Korsanı', kisaAd: '3 · Ayaz Korsanı',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'ayaz_korsani',
    temelRenk: '#68b6dc', amblem: '#e8f7ff', amblem2: '#ffffff', desen: 'kurukafa',
    renkKod: '#78dcff',
    aciklama: '3. Seviye Elit Yelken — Buzul mavisi kumaş üzerine ayaz kurukafa ve çapraz kristal kılıç işlemeli kuzey sancağı.'
  },
  {
    id: 'zumrut_kraken', elitSira: 4,
    ad: 'Zümrüt Kraken', kisaAd: '4 · Zümrüt Kraken',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'zumrut_kraken',
    temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula',
    renkKod: '#5effb0',
    aciklama: '4. Seviye Elit Yelken — Zümrüt denizlerin derinliklerinden yükselen Kraken armalı ipek sancak.'
  },
  {
    id: 'elit_gemi', elitSira: 5,
    ad: 'Elit Sancak', kisaAd: '5 · Elit Sancak',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_gemi',
    temelRenk: '#182e54', amblem: '#e8eef5', amblem2: '#ffe278', desen: 'tac',
    renkKod: '#7eb6ff',
    aciklama: '5. Seviye Elit Yelken — Kraliyet elit donanmasının nişanı olan derin lacivert ve gümüş işlemeli amiral sancağı.'
  },
  {
    id: 'kara_lotus', elitSira: 6,
    ad: 'Kara Lotus', kisaAd: '6 · Kara Lotus',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'kara_lotus',
    temelRenk: '#0e1013', amblem: '#dfe4ec', amblem2: '#ffffff', desen: 'gunes',
    renkKod: '#d4dce8',
    aciklama: '6. Seviye Elit Yelken — Kara Lotus Hanedanı’nın gece siyahı üzerine gümüş ışıklı lotus sancağı.'
  },
  {
    id: 'elit_sv6', elitSira: 7,
    ad: 'Kafatası Kraken', kisaAd: '7 · Kafatası Kraken',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_sv6',
    temelRenk: '#15171c', amblem: '#ffd858', amblem2: '#fff0a8', desen: 'kurukafa',
    renkKod: '#ffd864',
    aciklama: '7. Seviye Elit Yelken — Simsiyah kumaş üzerine dev altın kurukafa armalı, açık denizlerin korkulu rüyası.'
  },
  {
    id: 'elit_sv10', elitSira: 8,
    ad: 'Kızıl Korsan', kisaAd: '8 · Kızıl Korsan',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_sv10',
    temelRenk: '#6e1018', amblem: '#f5cc54', amblem2: '#fff0b2', desen: 'kurukafa',
    renkKod: '#ff6666',
    aciklama: '8. Seviye Elit Yelken — Kızıl savaşların ateşinde dövülmüş, altın kurukafa ve çapraz kılıçlı prestij sancağı.'
  },
  {
    id: 'elit_sv8', elitSira: 9,
    ad: 'Kaptan Zehirli Calico', kisaAd: '9 · Zehirli Calico',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_sv8',
    temelRenk: '#782810', amblem: '#9cff4a', amblem2: '#e4ff9e', desen: 'kurukafa',
    renkKod: '#9cff58',
    aciklama: '9. Seviye Elit Yelken — Efsanevi Kaptan Zehirli Calico’nun alevli zümrüt zehir işlemeli lanetli korsan sancağı.'
  },
  {
    id: 'elit_sv7', elitSira: 10,
    ad: 'Taçlı Ejderha', kisaAd: '10 · Taçlı Ejderha',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'elit_sv7',
    temelRenk: '#5e0e1e', amblem: '#ffe266', amblem2: '#7ce4ff', desen: 'tac',
    renkKod: '#ffe878',
    aciklama: '10. Seviye Elit Yelken — Kraliyet bordosu üzerine ağır altın barok çerçeveli, taçlı ejderha armalı en nadir imparator sancağı.'
  },
  {
    id: 'lotus_hukumdari', elitSira: 11,
    ad: 'Lotus Hükümdarı', kisaAd: '11 · Lotus Hükümdarı',
    fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci',
    gorselId: 'lotus_hukumdari',
    temelRenk: '#2b3839', amblem: '#dde3dc', amblem2: '#c9ae67', desen: 'gunes',
    renkKod: '#e0c57c',
    aciklama: '11. Seviye Elit Yelken — Kara Lotus filosunun sancağı: obsidyen kumaşta altın güneş halkasının önünde açan gümüş lotus.'
  }
];
// <<<ELIT_YELKENLER_BITIS>>>

// Ana Elit Gemi'nin başlangıç varsayılan tasarım kopyası (sıfırlama ve canlı güncelleme için)
const VARSAYILAN_ANA_ELIT = (() => {
  const m = GEMI_MODELLERI.find(x => x.id === 'elit_gemi' || x.anaElit);
  if (!m) return null;
  return {
    olcek: m.olcek,
    govdeUzunluk: m.govdeUzunluk,
    boya: m.boya ? JSON.parse(JSON.stringify(m.boya)) : null,
    armaDna: m.armaDna ? JSON.parse(JSON.stringify(m.armaDna)) : null,
    dnaOzet: m.dnaOzet || ''
  };
})();

export function anaElitCanliUygula(veri) {
  const m = GEMI_MODELLERI.find(x => x.id === 'elit_gemi' || x.anaElit);
  if (!m) return false;
  const kaynak = veri || VARSAYILAN_ANA_ELIT;
  if (!kaynak) return false;
  if (typeof kaynak.olcek === 'number' && Number.isFinite(kaynak.olcek)) m.olcek = +kaynak.olcek.toFixed(2);
  if (typeof kaynak.govdeUzunluk === 'number' && Number.isFinite(kaynak.govdeUzunluk)) m.govdeUzunluk = +kaynak.govdeUzunluk.toFixed(2);
  if (kaynak.boya && typeof kaynak.boya === 'object') m.boya = { ...kaynak.boya };
  if (kaynak.armaDna && typeof kaynak.armaDna === 'object') {
    m.armaDna = { ...kaynak.armaDna, boya: m.boya || kaynak.armaDna.boya };
    if (m.govdeUzunluk && !m.armaDna.govdeUzunluk) m.armaDna.govdeUzunluk = m.govdeUzunluk;
  }
  if (typeof kaynak.dnaOzet === 'string' && kaynak.dnaOzet.trim()) m.dnaOzet = kaynak.dnaOzet;
  return true;
}

export function canliOzellestirmeUygula(veri, gorselYuklendiCb = null) {
  if (!veri || typeof veri !== 'object') return { anaDegisti: false, yelkenDegisti: false };
  let anaDegisti = false;
  let yelkenDegisti = false;

  if ('anaElit' in veri) {
    anaDegisti = anaElitCanliUygula(veri.anaElit);
  }

  if (Array.isArray(veri.elitYelkenler) && veri.elitYelkenler.length) {
    const yeniListe = veri.elitYelkenler.map((p, idx) => {
      const sira = Math.max(1, Number(p?.elitSira) || (idx + 1));
      const gid = p?.gorselId || p?.id || `elit_sv${sira}`;
      return {
        id: p?.id || gid,
        elitSira: sira,
        ad: p?.ad || `${sira}. Seviye Elit Yelken`,
        kisaAd: p?.kisaAd || `${sira} · ${String(p?.ad || 'Elit').slice(0, 14)}`,
        fiyat: Number(p?.fiyat) || 80,
        minFiyat: Number(p?.minFiyat) || 80,
        maxFiyat: Number(p?.maxFiyat) || 250,
        para: 'inci',
        gorselId: gid,
        temelRenk: p?.temelRenk || '#241e18',
        amblem: p?.amblem || '#ffe278',
        amblem2: p?.amblem2 || '#ffffff',
        desen: p?.desen || 'tac',
        renkKod: p?.renkKod || '#ffe278',
        aciklama: p?.aciklama || `${sira}. Seviye Elit Yelken.`,
        ...(p?.gorselUrl ? { gorselUrl: p.gorselUrl, gorselSurum: p.gorselSurum || 0 } : {})
      };
    });
    OZEL_YELKEN_PAKETLERI.length = 0;
    OZEL_YELKEN_PAKETLERI.push(...yeniListe);
    yelkenDegisti = true;

    let bekleyen = 0;
    for (const p of yeniListe) {
      const src = p.gorselUrl || p.dataUrl;
      if (!src) continue;
      if (YELKEN_GORSEL_URL[p.gorselId] === src) continue;
      bekleyen++;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ozelYelkenGorseliKaydet(p.gorselId, img, src);
        bekleyen--;
        if (bekleyen <= 0) gorselYuklendiCb?.();
      };
      img.onerror = () => {
        bekleyen--;
        if (bekleyen <= 0) gorselYuklendiCb?.();
      };
      img.src = src;
      ozelYelkenGorseliKaydet(p.gorselId, img, src);
    }
    if (bekleyen === 0) gorselYuklendiCb?.();
  }
  return { anaDegisti, yelkenDegisti };
}

// Çevrimdışı/yerel fallback: Atölye'den kaydedilen Ana Elit tasarımı varsa başlangıçta uygula (sunucu canlı verisi gelince üzerine yazar!)
try {
  const yerelAnaElit = JSON.parse(localStorage.getItem('yelkenli_ana_elit_tasarim_v1') || 'null');
  if (yerelAnaElit && yerelAnaElit.armaDna) anaElitCanliUygula(yerelAnaElit);
} catch {}

// Eski atölye denemesinden kalan yerel özel gemiler Ana Filo'da 5. gemi olarak görünmesin diye yüklenmez.

// Eski yerel yelken kayıtları varsa geçerli elitSira numarasıyla ekle (sunucu canlı listesi gelince güncellenir)
try {
  const ozelYelkenler = JSON.parse(localStorage.getItem('yelkenli_ozel_yelkenler_v1') || '[]');
  if (Array.isArray(ozelYelkenler)) {
    for (const y of ozelYelkenler) {
      if (!y?.id || !y?.dataUrl) continue;
      if (OZEL_YELKEN_PAKETLERI.some(p => p.id === y.id)) continue;
      const img = new Image();
      img.src = y.dataUrl;
      ozelYelkenGorseliKaydet(y.id, img, y.dataUrl);
      const sira = OZEL_YELKEN_PAKETLERI.length + 1;
      OZEL_YELKEN_PAKETLERI.push({
        id: y.id,
        elitSira: sira,
        ad: y.ad || 'Özel Sancak',
        kisaAd: `${sira} · ${String(y.ad || 'Özel').slice(0, 14)}`,
        fiyat: 80,
        minFiyat: 80,
        maxFiyat: 250,
        para: 'inci',
        gorselId: y.id,
        temelRenk: y.temelRenk || '#382a20',
        amblem: '#f0cf6a',
        amblem2: '#fff2b0',
        desen: 'pusula',
        renkKod: y.renkKod || '#ffd875',
        aciklama: y.aciklama || 'Gemi Atölyesi’nde üretilmiş özel koleksiyon sancağı.'
      });
    }
  }
} catch {}

// 2) GÖVDE BOYALARI (klasik kahverengi meşe ile başlar; diğerleri denizden kazanılır!)
export const GOVDE_BOYALARI = [
  { id: 'mese',      ad: 'Klasik Meşe',        govde: '#6a3c1d', guverte: '#54321a', serit: '#946a38', susleme: '#b88b4a', direk: '#362112' },
  { id: 'maun',      ad: 'Koyu Maun & Altın',  govde: '#5a3118', guverte: '#4a2a18', serit: '#d8a638', susleme: '#e5b842', direk: '#2b1a0e' },
  { id: 'lacivert',  ad: 'Kraliyet Laciverti', govde: '#1c2c4a', guverte: '#2b3648', serit: '#e0b341', susleme: '#f0c85c', direk: '#241c16' },
  { id: 'komur',     ad: 'Kömür Siyahı',       govde: '#121417', guverte: '#1b1e23', serit: '#d2a238', susleme: '#ebb94a', direk: '#0d0f12' },
  { id: 'fildisi_g', ad: 'Fildişi & Gümüş',    govde: '#e8e2d5', guverte: '#7c7870', serit: '#7c8b99', susleme: '#d4dce4', direk: '#4a3829' },
  { id: 'kizil_g',   ad: 'Kızıl Meşe',         govde: '#4a1b16', guverte: '#45221d', serit: '#d8a43a', susleme: '#e8b74c', direk: '#1c1514' },
  { id: 'zumrut_g',  ad: 'Zümrüt Zırh',        govde: '#16382b', guverte: '#1e3a2f', serit: '#2cc26e', susleme: '#ebd06b', direk: '#19221d' }
];

export function floatKademe(f) {
  const y = Math.round((f ?? 0) * 100);
  if (f < .10) return { ad: 'Tersaneden Yeni Çıkmış', renk: '#4ff0a0', yama: '0 yama · Parlak İpek', yuzde: y };
  if (f < .30) return { ad: 'Tuz Görmüş', renk: '#7dd8ff', yama: '1 küçük yama', yuzde: y };
  if (f < .55) return { ad: 'Yıpranmış', renk: '#e2d4b8', yama: '2 kumaş yama · Hafif soluk', yuzde: y };
  if (f < .80) return { ad: 'Çok Yıpranmış', renk: '#dca86a', yama: '4 kahve yama · Soluk bez', yuzde: y };
  return { ad: 'Savaş Eskisi', renk: '#b87d4b', yama: '6 çuval yama · Kahverengi & isli', yuzde: y };
}

let siraId = 1;
const uid = p => p + '_' + (siraId++) + '_' + Math.floor(Math.random() * 9999);

export function yelkenOlustur(seriId, f, tohum, sv = 1) {
  const s = YELKEN_SERILERI.find(x => x.id === seriId) || YELKEN_SERILERI[0];
  const ySv = YELKEN_SEVIYELER[sv >= 2 ? 1 : 0];
  const fl = Math.max(0, Math.min(.9999, f));
  return {
    id: uid('y'), tip: 'yelken', seriId: s.id, sv: ySv.sv, para: ySv.para,
    hizYuzde: ySv.hizYuzde, donusYuzde: ySv.donusYuzde, renkKod: ySv.renkKod, etiket: ySv.etiket,
    ad: `${ySv.ad} ${s.ad}`, temelRenk: s.temelRenk, amblem: s.amblem, amblem2: s.amblem2,
    desen: s.desen, float: fl, tohum: tohum ?? Math.floor(Math.random() * 999) + 1
  };
}
export function govdeOlustur(boyaId) {
  const b = GOVDE_BOYALARI.find(x => x.id === boyaId) || GOVDE_BOYALARI[0];
  return { id: uid('g'), tip: 'govde', ...b, ad: b.ad };
}
export function topOlustur(sv = 1, kategoriId = null, rnd = Math.random, gelisimSv = 1, ozelTip = null) {
  return topUret(sv, kategoriId, rnd, false, gelisimSv, ozelTip);
}
export function zipkinOlustur(sv = 1) {
  return zipkinUret(sv);
}

export function rastgeleYelken(rnd = Math.random, maksFloat = 1, maksSv = 2) {
  const seri = YELKEN_SERILERI[Math.floor(rnd() * YELKEN_SERILERI.length)];
  const zar = rnd();
  let f = zar < .15 ? rnd() * .099 : zar < .35 ? .10 + rnd() * .20 : zar < .62 ? .30 + rnd() * .25 : zar < .85 ? .55 + rnd() * .25 : .80 + rnd() * .199;
  f = Math.min(maksFloat, f);
  const sv = maksSv >= 2 && rnd() < .22 ? 2 : 1;
  return yelkenOlustur(seri.id, f, Math.floor(rnd() * 999) + 1, sv);
}

// Eşya altın satış değeri (Demir / Altın / İnci + Float)
export function esyaDegeri(e) {
  if (!e) return 0;
  const sv = e.sv || 1;
  const inciMi = e.para === 'inci' || (e.tip === 'yelken' && sv >= 2) || (e.tip === 'top' && sv >= 3);
  if (e.tip === 'yelken') {
    const f = e.float ?? .5;
    const flC = f < .10 ? 2.0 : f < .30 ? 1.45 : f < .55 ? 1.0 : .75;
    return Math.round((inciMi ? 180 : 75) * flC);
  }
  if (e.tip === 'govde') return 110;
  if (e.tip === 'top') {
    const oTip = ozelTopTipiAl(e);
    if (oTip) return 1500 + ((e.gelisimSv || 1) - 1) * 450;
    return inciMi ? 900 : sv === 2 ? 560 : 140;
  }
  if (e.tip === 'zipkin') return Math.round(48 * sv);
  return 40;
}

// Eşyanın kısa anlaşılır stat satırı (Tersane, Pazar ve Tooltip'te net okunur)
export function esyaOzetMetin(e) {
  if (!e) return '';
  if (e.tip === 'top') {
    const oTip = ozelTopTipiAl(e);
    if (oTip) {
      const gSv = ozelTopGelisimSv(e);
      return `${gSv}. Sv · ${ozelTopPasifDegerKisa(oTip, gSv)} · İsabet %${e.isabet} · Kritik %${e.kritik} · Menzil ${e.menzil}m · Dolum ${e.dolum}s`;
    }
    const zd = e.zirhDelme ?? e.zirhDelmeBaz ?? 0;
    return `${e.etiket || 'Altın Top'} · İsabet %${e.isabet} · Kritik %${e.kritik} · Menzil ${e.menzil}m · Krit. Hasar +%${e.kritikHasar ?? 40} · Dolum ${e.dolum}s · Zırh Delme %${zd}`;
  }
  if (e.tip === 'yelken') {
    const k = floatKademe(e.float);
    const hiz = ((e.hizYuzde || 2.5) * (1 - (e.float ?? .5) * .45)).toFixed(1);
    const donus = ((e.donusYuzde || (e.sv >= 2 ? 5.0 : 2.0)) * (1 - (e.float ?? .5) * .35)).toFixed(1);
    return `${e.etiket || 'Altın Yelken'} · Hız +%${hiz} · Dönüş +%${donus} · Float %${k.yuzde} (${k.ad})`;
  }
  if (e.tip === 'zipkin') {
    return `${e.etiket || 'Sv.' + (e.sv || 1)} · Güç ${e.zipkinGuc} · Menzil ${e.menzil || 86}m · Kritik %${e.kritik || 5}${e.zirhDelme ? ` · Zırh Delme %${e.zirhDelme}` : ''}`;
  }
  return `Gövde & Güverte Boyası`;
}

// Düşman sınıfına göre ganimet eşyası üret (3 kademeli top: 1 Demir, 2 Altın, 3 İnci)
export function ganimetEsyaUret(dusmanTip = 'korsan', rnd = Math.random) {
  if (dusmanTip === 'boss') return topUret(rnd() < .55 ? 3 : 2, null, rnd, true);
  if (dusmanTip === 'buyuk') return topUret(rnd() < .20 ? 3 : rnd() < .65 ? 2 : 1, null, rnd);
  if (dusmanTip === 'kraken') return topUret(rnd() < .30 ? 3 : 2, null, rnd);
  if (dusmanTip === 'tuccar') return topUret(rnd() < .45 ? 2 : 1, null, rnd);
  if (rnd() > AYAR.yelkenDusmeSansi) return null;
  return topUret(rnd() < .75 ? 1 : 2, null, rnd);
}

// ---- Kutu içi yüksek kaliteli görsel ikonlar (Eski düşük kaliteli vektör yelken ikonları tamamen kaldırıldı!) ----
export function esyaIkonSVG(esya) {
  if (!esya) return '';
  if (esya.tip === 'yelken') {
    const url = floatYelkenOnizlemeURL(esya) || (esya.gorselId && YELKEN_GORSEL_URL[esya.gorselId]);
    if (url) {
      return `<img class="top-ikon-img" src="${url}" alt="${esya.ad}" draggable="false" style="border-radius:3px;object-fit:cover">`;
    }
    return `<div style="width:100%;height:100%;border-radius:3px;background:${floatRenk(esya.temelRenk || '#171b22', esya.float ?? .5)}"></div>`;
  }
  if (esya.tip === 'top') {
    const img = topGorselAl(esya);
    return `<img class="top-ikon-img" src="${img}" alt="${esya.ad}" draggable="false" style="width:100%;height:100%;object-fit:cover;border-radius:3px">`;
  }
  return '';
}

const KAYIT_ANAHTAR = 'yelkenli_envanter_v5';
const KUTU_SAYISI = 28; // Büyütülmüş 94x94 ferah kutular

function govdeTamamla(e) {
  if (!e || e.tip !== 'govde' || e.guverte) return e;
  const ref = GOVDE_BOYALARI.find(b => b.ad === e.ad || b.govde === e.govde);
  return { ...e, guverte: ref ? ref.guverte : e.govde };
}

export function envanterKur({ profil, limandaMi = null, ekonomiGuncelle, aktifMuhimmatAl, muhimmatSec, barutAktifAl, barutDegistir, yelkenTakildi, govdeTakildi, bordalarDegisti, zipkinTakildi, kartDegisti, marketGuverteAc, marketYelkenAc, kazanAc, portreGuncelle, floatVitrinResimUret, sesDusen, sesTak, ganimetBildir, canvasEl }) {
  const panel = document.getElementById('env-panel');
  const izgara = document.getElementById('env-izgara');
  const tasarimEl = document.getElementById('env-tasarim');
  const gemiProfilEl = document.getElementById('env-gemi-profil');
  const guverteAlanEl = document.getElementById('env-guverte-alan');
  const floatVitrinEl = document.getElementById('env-float-vitrin');
  const gulleAlanEl = document.getElementById('env-gulle-alan');
  const govdeBoyaEl = document.getElementById('env-govde-boya');
  const kusbakisiAlanEl = document.getElementById('kusbakisi-alan');
  const altTepsiEl = document.getElementById('env-alt-tepsi');
  const vitrinIpucu = document.getElementById('vitrin-alt-ipucu');
  const kapatBtn = document.getElementById('env-kapat');
  const vitrin = document.getElementById('gemi-portre-kutu');
  const kusbakisiGemiEl = document.getElementById('kusbakisi-gemi');
  const statBar = document.getElementById('env-statlar');
  const tooltip = document.getElementById('env-tooltip');
  const yeniRozet = document.getElementById('alt-env-rozet');
  const sekmeler = [...document.querySelectorAll('#env-sekmeler button')];

  const solWrap = document.getElementById('slot-sol-toplar');
  const sagWrap = document.getElementById('slot-sag-toplar');
  const onWrap = document.getElementById('slot-on-toplar');
  const yelkenWrap = document.getElementById('slot-yelkenler');
  const slotGovde = document.getElementById('slot-govde');
  const slotZipkin = document.getElementById('slot-zipkin');

  let acik = false, okunmamis = 0, suruklenen = null, aktifFiltre = 'top';
  let vitrinPaketId = 'ana_elit_1', vitrinFloatIdx = null, ylkFiltre = 'all';
  let vitrinCache = {}; // { paketId: { resimler2D: [...], yelkenler: [...] } }
  let aktifGorunumYelken = null;
  let kutular = Array(KUTU_SAYISI).fill(null);
  let aktifKap = { sol: 4, sag: 4, on: 2, gemiAd: 'Klasik Şalopa' };
  const grupKap = g => g === 'solToplar' ? aktifKap.sol : g === 'sagToplar' ? aktifKap.sag : g === 'onToplar' ? aktifKap.on : 1;

  function sadeYelkenUret() {
    return {
      id: 'sade_keten', tip: 'yelken', seriId: 'sade', sv: 1, para: 'altin',
      hizYuzde: 0, donusYuzde: 0, renkKod: '#e0d2b4', etiket: 'Standart',
      ad: 'Sade Keten Yelken', temelRenk: '#dfd4bc', amblem: '#dfd4bc', amblem2: '#dfd4bc',
      desen: 'sade', float: .22, tohum: 101
    };
  }

  // Özel tasarım geminin standart yelkeni kendi sancağıdır; diğer gemilerde sade keten
  function standartYelkenUret() {
    const m = GEMI_MODELLERI.find(x => x.id === profil?.veri?.gemiModeli);
    const vy = (m?.koleksiyon || m?.kuzeyOzel) ? m.varsayilanYelken : null;
    return vy ? { ...sadeYelkenUret(), seriId: vy.paketId, ...vy } : sadeYelkenUret();
  }

  // Maks. 80 Top Yuvası (37 Sol + 37 Sağ + 6 Ön; MAX_ON_SLOT = 6 ile 6. ön top kalıcı korunur!) + 1 Tek Aktif Yelken
  const MAX_ON_SLOT = 6;
  let takili = {
    solToplar: Array(MAX_BORDA_SLOT).fill(null),
    sagToplar: Array(MAX_BORDA_SLOT).fill(null),
    onToplar:  Array(MAX_ON_SLOT).fill(null),
    yelkenler: [null],
    govde: govdeOlustur('mese'),
    zipkin: zipkinUret(1)
  };

  function varsayilanYukle() {
    takili.solToplar = Array.from({ length: MAX_BORDA_SLOT }, (_, i) => i < 4 ? topUret(1) : null);
    takili.sagToplar = Array.from({ length: MAX_BORDA_SLOT }, (_, i) => i < 4 ? topUret(1) : null);
    takili.onToplar  = Array.from({ length: MAX_ON_SLOT }, (_, i) => i < 1 ? topUret(1) : null);
    takili.yelkenler = [sadeYelkenUret()];
    takili.govde = govdeOlustur('mese');
    takili.zipkin = zipkinUret(1);
    kutular = Array(KUTU_SAYISI).fill(null);
  }

  function yukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || 'null');
      if (ham && Array.isArray(ham.kutular) && ham.takili?.solToplar && ham.takili?.yelkenler) {
        const esyaDuzelt = e => e ? topStatYenile(govdeTamamla(e)) : null;
        // Eski küçük vektör yelkenleri, gövde boyalarını ve zıpkınları çantadan temizle (çantada yalnızca kaliteli toplar kalır!)
        const cantaUzunluk = Math.max(KUTU_SAYISI, ham.kutular.length);
        kutular = Array.from({ length: cantaUzunluk }, (_, i) => {
          const e = esyaDuzelt(ham.kutular[i]);
          return e && e.tip === 'top' ? e : null;
        });
        const gvd = govdeOlustur('mese');
        const eskiY = (ham.takili.yelkenler || []).map(esyaDuzelt).find(Boolean);
        const tekYelken = (eskiY && eskiY.gorselId) ? eskiY : sadeYelkenUret();
        takili = {
          solToplar: Array.from({ length: MAX_BORDA_SLOT }, (_, i) => esyaDuzelt(ham.takili.solToplar[i])),
          sagToplar: Array.from({ length: MAX_BORDA_SLOT }, (_, i) => esyaDuzelt(ham.takili.sagToplar[i])),
          onToplar:  Array.from({ length: MAX_ON_SLOT }, (_, i) => esyaDuzelt(ham.takili.onToplar?.[i])),
          yelkenler: [tekYelken],
          govde: gvd,
          zipkin: ham.takili.zipkin || zipkinUret(1)
        };
        kaydet();
        return;
      }
    } catch {}
    varsayilanYukle();
  }

  function kaydet() {
    try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify({ kutular, takili })); } catch {}
  }

  function paketYelkenUret(paketId, idx) {
    const p = paketId === HEDIYE_YELKEN.id ? HEDIYE_YELKEN : OZEL_YELKEN_PAKETLERI.find(x => x.id === paketId) || OZEL_YELKEN_PAKETLERI[0];
    const k = FLOAT_KADEMELER[idx] || FLOAT_KADEMELER[0];
    return {
      id: uid('yp'), tip: 'yelken', seriId: p.id, gorselId: p.gorselId, paketId: p.id, kademeIdx: idx,
      sv: 3, para: 'inci', hizYuzde: 25, donusYuzde: 25, renkKod: p.renkKod, etiket: 'Özel Yelken',
      ad: p.hediye ? p.ad : `${p.ad.replace(' Paketi', '')} · ${k.ad}`,
      temelRenk: p.temelRenk, amblem: p.amblem, amblem2: p.amblem2, desen: p.desen,
      float: p.float ?? k.f, tohum: k.tohum
    };
  }

  // Gemide görünen tek aktif yelken!
  function anaYelkenAl() {
    if (aktifGorunumYelken) return aktifGorunumYelken;
    return takili.yelkenler.find(Boolean) || sadeYelkenUret();
  }

  function statlariBildir(ilk = false) {
    const solDilim = takili.solToplar.slice(0, aktifKap.sol);
    const sagDilim = takili.sagToplar.slice(0, aktifKap.sag);
    const onDilim  = takili.onToplar.slice(0, aktifKap.on);
    const stat = {
      sol: bordaStatHesapla(solDilim, aktifKap.sol),
      sag: bordaStatHesapla(sagDilim, aktifKap.sag),
      on:  bordaStatHesapla(onDilim, aktifKap.on),
      gruplar: topGruplariHesapla(solDilim, onDilim, sagDilim),
      hizYuzde: yelkenHizHesapla(takili.yelkenler),
      donusYuzde: yelkenDonusHesapla(takili.yelkenler)
    };
    bordalarDegisti?.(stat, ilk);
    return stat;
  }

  function cantaBosSlotAl() {
    const bos = kutular.findIndex(x => !x);
    if (bos !== -1) return bos;
    kutular.push(null);
    return kutular.length - 1;
  }

  function fazlaToplariCantaAt() {
    let tasinan = 0;
    for (const grup of ['solToplar', 'sagToplar', 'onToplar']) {
      const lim = grupKap(grup);
      const liste = takili[grup] || [];
      for (let i = lim; i < liste.length; i++) {
        if (liste[i]) {
          kutular[cantaBosSlotAl()] = liste[i];
          liste[i] = null;
          tasinan++;
        }
      }
    }
    if (tasinan > 0) kaydet();
    return tasinan;
  }

  function gemiKapasiteAyarla(model, ilk = false) {
    if (!model) return;
    const guv = guverteBonusHesapla(profil?.veri?.guverteler);
    const sk = skillStatHesapla(profil?.veri?.skiller);
    aktifKap = {
      sol: Math.min(MAX_BORDA_SLOT, (model.solKap || 6) + guv.solEk + (sk.ekBordaSol || 0)),
      sag: Math.min(MAX_BORDA_SLOT, (model.sagKap || 6) + guv.sagEk + (sk.ekBordaSag || 0)),
      on: model.onKap || 4,
      gemiAd: model.ad || 'Gemi'
    };
    fazlaToplariCantaAt();
    statlariBildir(ilk);
    ciz();
  }

  // ---- Tasarım Koleksiyonu Kilidi ----
  const KOL_ANAHTAR = 'yelkenli_koleksiyon_v1';
  const koleksiyon = {
    yelken: new Set(['#f2ede2', '#1fb05c', '#2864c8']),
    desen: new Set(['pusula', 'capa']),
    govde: new Set(['#1c2c4a', '#5a3118', '#1e2228'])
  };
  function koleksiyonYukle() {
    try {
      const ham = JSON.parse(localStorage.getItem(KOL_ANAHTAR) || 'null');
      if (ham) {
        (ham.yelken || []).forEach(x => koleksiyon.yelken.add(x.toLowerCase()));
        (ham.desen || []).forEach(x => koleksiyon.desen.add(x));
        (ham.govde || []).forEach(x => koleksiyon.govde.add(x.toLowerCase()));
      }
    } catch {}
    [...takili.yelkenler, takili.govde, ...kutular].filter(Boolean).forEach(koleksiyonAcEsya);
  }
  function koleksiyonKaydet() {
    try { localStorage.setItem(KOL_ANAHTAR, JSON.stringify({ yelken: [...koleksiyon.yelken], desen: [...koleksiyon.desen], govde: [...koleksiyon.govde] })); } catch {}
  }
  function koleksiyonAcEsya(e) {
    if (!e) return;
    if (e.tip === 'yelken') {
      if (e.temelRenk) koleksiyon.yelken.add(e.temelRenk.toLowerCase());
      if (e.desen) koleksiyon.desen.add(e.desen);
    } else if (e.tip === 'govde' && e.govde) {
      koleksiyon.govde.add(e.govde.toLowerCase());
    }
  }

  // ---- Büyük, Kristal Okunaklı Eşya & Gemi Önizleme Kartı (Tooltip) ----
  function tooltipKonumla(e, sinif = '') {
    tooltip.className = sinif;
    tooltip.style.display = 'block';
    const tw = tooltip.offsetWidth || 380, th = tooltip.offsetHeight || 280;
    let x = e.clientX + 20, y = e.clientY + 14;
    if (x + tw > innerWidth - 12) x = e.clientX - tw - 18;
    if (x < 10) x = Math.max(10, innerWidth - tw - 12);
    if (y + th > innerHeight - 12) y = innerHeight - th - 12;
    tooltip.style.left = Math.max(10, x) + 'px';
    tooltip.style.top = Math.max(10, y) + 'px';
  }
  function tooltipGoster(esya, e, adet = 1, secenek = {}) {
    if (!esya) { tooltip.style.display = 'none'; return; }
    const marketOnizleme = !!secenek?.marketOnizleme;
    const kalite = esya.tip === 'top'
      ? (esya.para === 'inci' || (esya.sv || 1) >= 3 ? 3 : (esya.sv || 1) === 2 ? 2 : 1)
      : esya.tip === 'yelken' ? (esya.para === 'inci' || (esya.sv || 1) >= 2 ? 3 : 2)
      : (esya.sv || 2);
    if (esya.tip === 'top') {
      const adetSatir = adet > 1
        ? `<div class="tt-satir"><span>İstif Adedi</span><b style="color:#ffe28a">${adet}</b></div>`
        : '';
      const zirhDeger = esya.zirhDelme ?? esya.zirhDelmeBaz ?? 0;
      const kritHasarDeger = esya.kritikHasar ?? 40;
      const oTip = ozelTopTipiAl(esya);
      const ot = oTip ? ozelTopBul(oTip) : null;
      const gSv = oTip ? ozelTopGelisimSv(esya) : inciTopGelisimSv(esya);
      const topRenk = ot ? ot.renkKod : gSv ? (INCI_TOP_RENK[gSv] || esya.renkKod) : esya.renkKod;
      const topBaslik = ot
        ? `<span class="m3-elit-yildiz">★</span> ${ot.ad}`
        : gSv ? 'İnci Top' : esya.ad;
      const topAltBaslik = marketOnizleme
        ? (ot ? '★ Efsanevi Top' : 'Donanma Topu')
        : (ot ? `★ Efsanevi · ${gSv}. Seviye` : gSv ? `İnci Top · ${gSv}. Seviye` : esya.etiket);
      const pasifKutu = ot ? `
        <div class="tt-pasif-kutu" style="--pc:${ot.renkKod}">
          <div class="tt-pasif-bas"><span class="m3-elit-yildiz">★</span> PASİF · ${ot.pasifAd.toLocaleUpperCase('tr-TR')}</div>
          <div class="tt-pasif-metin">${ozelTopPasifMetin(ot.id, marketOnizleme ? 1 : gSv)}</div>
        </div>` : '';
      tooltip.innerHTML = `
        <div class="tt-ust-esya top-vitrin">
          <div class="tt-buyuk-ikon top-buyuk kalite-${kalite}${!marketOnizleme && gSv ? ` inci-sv-${gSv}` : ''}"${ot ? ` style="border-color:${ot.renkKod};box-shadow:0 0 12px ${ot.renkKod}55"` : ''}>${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${topRenk}">${topBaslik}</b></div>
            <div class="tt-kademe" style="color:${topRenk}">${topAltBaslik}</div>
          </div>
        </div>
        ${pasifKutu}
        ${adetSatir}
        <div class="tt-satir"><span>Hasar</span><b style="color:#ffe28a">${Number(esya.hasar || 3.90).toFixed(2)}</b></div>
        <div class="tt-satir"><span>İsabet</span><b>%${Number(esya.isabet).toFixed(1).replace(/\.0$/, '')}</b></div>
        <div class="tt-satir"><span>Kritik</span><b>%${Number(esya.kritik).toFixed(1).replace(/\.0$/, '')} / +%${Number(kritHasarDeger).toFixed(1).replace(/\.0$/, '')}</b></div>
        <div class="tt-satir"><span>Menzil</span><b>${esya.menzil} m</b></div>
        <div class="tt-satir"><span>Dolum</span><b>${Number(esya.dolum).toFixed(2)} sn</b></div>
        ${!marketOnizleme && zirhDeger > 0 ? `<div class="tt-satir"><span>Zırh Delme</span><b style="color:#8ceeff">%${Number(zirhDeger).toFixed(1).replace(/\.0$/, '')}</b></div>` : ''}
        ${!marketOnizleme ? `<div class="tt-satir"><span>Satış Değeri</span><b>${paraMetinHTML(esyaDegeri(esya), 'altin', { boyut: 14 })}</b></div>` : ''}`;
    } else if (esya.tip === 'yelken') {
      const k = floatKademe(esya.float);
      const gercekHiz = ((esya.hizYuzde || 2.5) * (1 - (esya.float ?? .5) * .45)).toFixed(2);
      const bazDonus = esya.donusYuzde || (esya.para === 'inci' || (esya.sv || 1) >= 2 ? 5.0 : 2.0);
      const gercekDonus = (bazDonus * (1 - (esya.float ?? .5) * .35)).toFixed(2);
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon kalite-${kalite}">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${esya.renkKod || k.renk}">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:${k.renk}">${esya.etiket || 'Altın Yelken'} · ${k.ad} · #${esya.tohum}</div>
          </div>
        </div>
        <div class="tt-satir"><span>Seyir Hızı Bonusu</span><b>+%${gercekHiz}</b></div>
        <div class="tt-satir"><span>Dönüş Hızı Bonusu</span><b>+%${gercekDonus}</b></div>
        <div class="tt-satir"><span>Yıpranma (Float)</span><b style="color:${k.renk}">%${k.yuzde} (${esya.float.toFixed(3)})</b></div>
        <div class="env-float-bar"><div class="env-float-pin" style="left:${k.yuzde}%"></div></div>
        <div class="tt-satir"><span>Satış Değeri</span><b>${paraMetinHTML(esyaDegeri(esya), 'altin', { boyut: 14 })}</b></div>
        <div class="tt-ipucu">5 Yelken yuvasından birine sürükle · En iyi yelken geminde görünür</div>`;
    } else if (esya.tip === 'govde') {
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:#ffd885">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:#a9c4de">Gövde &amp; Güverte Kaplaması</div>
          </div>
        </div>
        <div class="tt-satir"><span>Satış Değeri</span><b>${paraMetinHTML(esyaDegeri(esya), 'altin', { boyut: 14 })}</b></div>
        <div class="tt-ipucu">Gövde yuvasına veya gemi portresine sürükle</div>`;
    } else {
      tooltip.innerHTML = `
        <div class="tt-ust-esya">
          <div class="tt-buyuk-ikon kalite-${esya.sv || 1}">${esyaIkonSVG(esya)}</div>
          <div>
            <div class="tt-baslik"><b style="color:${esya.renkKod}">${esya.ad}</b></div>
            <div class="tt-kademe" style="color:${esya.renkKod}">${esya.etiket || 'Zıpkın'}</div>
          </div>
        </div>
        <div class="tt-satir"><span>Zıpkın Gücü</span><b>${esya.zipkinGuc} (Kraken ×3)</b></div>
        <div class="tt-satir"><span>Menzil / Kritik</span><b>${esya.menzil || 86} m / %${esya.kritik || 5}</b></div>
        ${esya.zirhDelme ? `<div class="tt-satir"><span>Zırh Delme</span><b>+%${esya.zirhDelme}</b></div>` : ''}
        <div class="tt-satir"><span>Satış Değeri</span><b>${paraMetinHTML(esyaDegeri(esya), 'altin', { boyut: 14 })}</b></div>
        <div class="tt-ipucu">Zıpkın yuvasına veya gemi portresine sürükle</div>`;
    }
    tooltipKonumla(e);
  }
  function gemiTooltipGoster(m, imgUrl, e) {
    if (!m) { tooltipGizle(); return; }
    const fiyat = m.fiyat === 0 ? 'Başlangıç Gemisi' : m.para === 'inci'
      ? `${paraMetinHTML(m.fiyat, 'inci', { boyut: 14 })}${m.id === 'buyuk_firkateyn' ? ' (75 İnci Top)' : ''}`
      : paraMetinHTML(m.fiyat, 'altin', { boyut: 14 });
    tooltip.innerHTML = `
      <div class="tt-gemi-vitrin buyuk" style="border-color:${m.renkKod}">
        ${imgUrl ? `<img src="${imgUrl}" alt="${m.ad}">` : ''}
        <span class="tt-gemi-rozet">${m.sinif}</span>
      </div>
      <div class="tt-baslik"><b style="color:${m.renkKod}">${m.kaliteSinif >= 5 ? '★ ' : ''}${m.ad}</b></div>
      <div class="tt-satir"><span>Gemi Canı / Zırh</span><b>${m.maxHp} HP · ${m.zirh || 0} Zırh</b></div>
      <div class="tt-satir"><span>Toplam Top Kapasitesi</span><b style="color:#ffe28a">${m.toplamKap} Top (Sol ${m.solKap} · Sağ ${m.sagKap} · Ön ${m.onKap})</b></div>
      ${m.menzilEk ? `<div class="tt-satir"><span>Menzil Bonusu</span><b style="color:#6effb8">+${m.menzilEk} m</b></div>` : ''}
      ${(m.hizEk || m.donusEk) ? `<div class="tt-satir"><span>Hız / Dönüş Bonusu</span><b>+%${m.hizEk} / +%${m.donusEk}</b></div>` : ''}
      ${m.dnaOzet ? `<div class="tt-ozellik" style="color:#ffd898">⚓ Arma: ${m.dnaOzet}</div>` : ''}
      <div class="tt-satir"><span>Değer</span><b style="color:${m.para === 'inci' ? '#8ceeff' : '#ffe082'}">${fiyat}</b></div>
      <div class="tt-aciklama">${m.aciklama}</div>`;
    tooltipKonumla(e, 'genis-gemi');
  }
  function yelkenPaketTooltipGoster(paket, e) {
    if (!paket) { tooltipGizle(); return; }
    const { resimler2D } = paketCacheAl(paket.id);
    const kademeSet = new Set(profil?.veri?.sahipYelkenKademeler || []);
    const elitGemiVar = elitGemiyeSahipMi(profil?.veri?.sahipGemiler);
    const serit = FLOAT_SIRA.map(idx => {
      const k = FLOAT_KADEMELER[idx];
      const fk = floatKademe(k.f);
      const acik = kademeSet.has(`${paket.id}:${idx}`);
      const zincirHtml = acik
        ? ''
        : `<div class="fv-kilit-katman"><img src="${kilitZincirImg}" alt="Kilitli" draggable="false"></div>`;
      return `<div class="tt-sancak-kol" style="opacity:${acik ? '1' : '.82'}">
        <div class="fv-sancak mini">
          <div class="fv-seren"></div>
          <div class="fv-halkalar"><span></span><span></span><span></span><span></span></div>
          <div class="fv-kumas" style="position:relative">
            <img src="${resimler2D[idx]}" alt="${k.ad}" style="${acik ? '' : 'filter:brightness(.55) saturate(.55)'}">
            ${zincirHtml}
          </div>
        </div>
        <b style="color:${acik ? '#6effb8' : fk.renk}">${acik ? '✓ AÇIK' : `${k.sv}. Kademe`}</b>
        <small>${k.ad}</small>
        <span style="font:700 11px/1 -apple-system,sans-serif;color:${acik ? '#6effb8' : '#8ceeff'}">${acik ? 'Sahipsin' : paraMetinHTML(k.fiyat, 'inci', { boyut: 13 })}</span>
      </div>`;
    }).join('');
    const kilitNot = !elitGemiVar
      ? `<div style="margin-top:6px;padding:5px 8px;border-radius:3px;background:rgba(98,22,18,.88);border:1px solid #ff7864;color:#ffe4c8;font-size:11px;font-weight:700">⛓️ Elit Gemi Sahibi olmadan bu değerli Hazinelere sahip olamazsın!</div>`
      : '';
    tooltip.innerHTML = `
      <div class="tt-baslik" style="justify-content:space-between;margin-bottom:6px">
        <b style="color:${paket.renkKod}">★ ${paket.ad} · ${paket.elitSira}. Seviye</b>
        <span style="font:700 12px/1 -apple-system,sans-serif;color:#8ceeff;font-variant-numeric:tabular-nums">${paraMetinHTML('250 – 850', 'inci', { boyut: 13 })}</span>
      </div>
      <div class="tt-sancak-serit">${serit}</div>
      ${kilitNot}
      <div class="tt-aciklama" style="margin-top:8px">${paket.aciklama}</div>`;
    tooltipKonumla(e, 'genis-yelken');
  }
  function guverteTooltipGoster(sv, e, kalanCan = null) {
    const k = GUVERTE_KADEMELER.find(x => x.sv === Number(sv));
    if (!k) { tooltipGizle(); return; }
    const inciMi = k.sv === 2;
    const img = inciMi ? guverteInciImg : guverteAhsapImg;
    const fiyatTxt = paraMetinHTML(k.fiyat, inciMi ? 'inci' : 'altin', { boyut: 14 });
    const maxD = k.dayaniklilik || (inciMi ? 60 : 20);
    const dayTxt = (typeof kalanCan === 'number' && kalanCan > 0) ? `${kalanCan} / ${maxD} Batma` : `${maxD} Batma`;
    const dayRenk = (typeof kalanCan === 'number' && kalanCan > 0 && kalanCan <= 5) ? '#ff9c82' : (inciMi ? '#8ceeff' : '#ffe28a');
    tooltip.innerHTML = `
      <div class="tt-ust-esya">
        <div class="tt-buyuk-ikon guv-buyuk" style="border-color:${k.renkKod}"><img src="${img}" alt="${k.ad}" style="width:100%;height:100%;object-fit:cover;filter:none"></div>
        <div>
          <div class="tt-baslik"><b style="color:${k.renkKod}">${inciMi ? '★ ' : ''}${k.ad}</b></div>
          <div class="tt-kademe" style="color:${inciMi ? '#8ceeff' : '#ffe08a'}">${fiyatTxt}</div>
        </div>
      </div>
      <div class="tt-satir"><span>Top Yeri</span><b style="color:#ffe28a">+${k.topEk} (+${k.solEk} Sol · +${k.sagEk} Sağ)</b></div>
      <div class="tt-satir"><span>Hız</span><b style="color:#8ef0ba">+%${k.hizYuzde}</b></div>
      <div class="tt-satir"><span>Gövde Canı</span><b style="color:#ffd89a">+%${k.hpYuzde}</b></div>
      <div class="tt-satir"><span>Hasar Engelleme</span><b style="color:#8ceeff">%${k.hasarEngel}</b></div>
      <div class="tt-satir"><span>Batma Dayanıklılığı</span><b style="color:${dayRenk}">${dayTxt}</b></div>`;
    tooltipKonumla(e);
  }
  function kilitTooltipGoster(grup, idx, e) {
    const gereken = idx < 6 ? 'Hızlı Korvet veya 🛡 Ek Güverte' : idx < 10 ? 'Savaş Kalyonu veya 🛡 Ek Güverte' : idx < 13 ? '★ Büyük Fırkateyn (32 Top) veya 🛡 Ek Güverte' : '🛡 8 İnci Güverte (+16) + Yetenek (+8)';
    const gerekenOn = idx < 3 ? 'Hızlı Korvet (3 Ön)' : idx < 4 ? 'Savaş Kalyonu (4 Ön)' : '★ Büyük Fırkateyn (6 Ön)';
    tooltip.innerHTML = `
      <div class="tt-baslik"><b style="color:#ffd878">🔒 Kilitli Top Yuvası</b></div>
      <div class="tt-aciklama">Mevcut gemin (<b>${aktifKap.gemiAd}</b>) ve güvertelerin bu yuvayı henüz açmadı.</div>
      <div class="tt-satir"><span>Açmak İçin</span><b style="color:#8ceeff">${grup === 'onToplar' ? gerekenOn : gereken}</b></div>
      <div class="tt-ipucu">Tersane → Gemiler veya 🛡 Güverteler sekmesinden yuva açabilirsin!</div>`;
    tooltipKonumla(e, '');
  }
  function tooltipGizle() { tooltip.style.display = 'none'; tooltip.className = ''; }

  // ---- Takma / Çıkarma / Sürükle-Bırak İşlemleri ----
  function yuvayaTak(cantaIdx, hedefGrup, hedefSlotIdx) {
    const esya = kutular[cantaIdx];
    if (!esya) return false;
    if (hedefGrup === 'solToplar' || hedefGrup === 'sagToplar' || hedefGrup === 'onToplar') {
      if (esya.tip !== 'top' || hedefSlotIdx >= grupKap(hedefGrup)) return false;
      const eski = takili[hedefGrup][hedefSlotIdx];
      takili[hedefGrup][hedefSlotIdx] = esya;
      kutular[cantaIdx] = eski;
      statlariBildir(false);
    } else if (hedefGrup === 'yelkenler') {
      if (esya.tip !== 'yelken') return false;
      const eski = takili.yelkenler[0];
      takili.yelkenler = [esya];
      kutular[cantaIdx] = eski;
      aktifGorunumYelken = esya;
      yelkenTakildi(anaYelkenAl(), false);
      statlariBildir(false);
    } else if (hedefGrup === 'govde') {
      if (esya.tip !== 'govde') return false;
      const eski = takili.govde;
      takili.govde = esya;
      kutular[cantaIdx] = eski;
      govdeTakildi(esya, false);
    } else if (hedefGrup === 'zipkin') {
      if (esya.tip !== 'zipkin') return false;
      const eski = takili.zipkin;
      takili.zipkin = esya;
      kutular[cantaIdx] = eski;
      zipkinTakildi(esya, false);
    } else return false;
    tooltipGizle(); kaydet(); ciz();
    return true;
  }

  // Çift tıkla veya 3D gemiye sürükle → otomatik en uygun boş yuvaya tak!
  function otomatikTak(cantaIdx) {
    const esya = kutular[cantaIdx];
    if (!esya) return false;
    if (esya.tip === 'top') {
      for (const grup of ['solToplar', 'sagToplar', 'onToplar']) {
        const cap = grupKap(grup);
        const bos = takili[grup].slice(0, cap).findIndex(x => !x);
        if (bos >= 0) return yuvayaTak(cantaIdx, grup, bos);
      }
      // Tüm açık yuvalar doluysa en düşük seviye/hasarlı topu değiştir
      let enZayifGrup = 'solToplar', enZayifIdx = 0, enAz = 1e9;
      for (const grup of ['solToplar', 'sagToplar', 'onToplar']) {
        const cap = grupKap(grup);
        takili[grup].slice(0, cap).forEach((t, idx) => {
          const skor = (t?.sv || 0) * 100 + (t?.hasar || 0);
          if (skor < enAz) { enAz = skor; enZayifGrup = grup; enZayifIdx = idx; }
        });
      }
      return yuvayaTak(cantaIdx, enZayifGrup, enZayifIdx);
    }
    if (esya.tip === 'yelken') {
      const bos = takili.yelkenler.findIndex(x => !x);
      return yuvayaTak(cantaIdx, 'yelkenler', bos >= 0 ? bos : 0);
    }
    if (esya.tip === 'govde') return yuvayaTak(cantaIdx, 'govde', 0);
    if (esya.tip === 'zipkin') return yuvayaTak(cantaIdx, 'zipkin', 0);
    return false;
  }

  // Takılı bir topu veya yelkeni çantaya geri çıkar
  function yuvadanCikar(grup, idx) {
    const esya = takili[grup]?.[idx];
    if (!esya) return false;
    const bos = cantaBosSlotAl();
    kutular[bos] = esya;
    takili[grup][idx] = null;
    if (grup === 'yelkenler') yelkenTakildi(anaYelkenAl(), false);
    statlariBildir(false);
    tooltipGizle(); kaydet(); ciz();
    return true;
  }

  // ---- 92×92 İstifli (Stacked) Top Sistemi & Miktar Seçici ----
  function topIstifAnahtari(t) {
    if (!t || t.tip !== 'top') return '';
    const oTip = ozelTopTipiAl(t);
    if (oTip) return `ozel|${oTip}|g${ozelTopGelisimSv(t)}`;
    const gSv = inciTopGelisimSv(t);
    return `${t.sv || 1}|${t.para || 'altin'}|g${gSv}`;
  }
  function toplariIstifle(liste, limit = liste.length) {
    const harita = new Map();
    const ust = Math.min(liste.length, limit);
    for (let i = 0; i < ust; i++) {
      const e = liste[i];
      if (!e || e.tip !== 'top') continue;
      const anahtar = topIstifAnahtari(e);
      let g = harita.get(anahtar);
      if (!g) {
        g = { anahtar, ornek: e, indeksler: [], adet: 0, puan: esyaPuan(e) };
        harita.set(anahtar, g);
      }
      g.indeksler.push(i);
      g.adet++;
    }
    return Array.from(harita.values()).sort((a, b) => b.puan - a.puan);
  }
  function bosSlotSayisi(grup) {
    const lim = grupKap(grup);
    let bos = 0;
    for (let i = 0; i < lim; i++) if (!takili[grup][i]) bos++;
    return bos;
  }
  function toplamBosBordaSlot() {
    return bosSlotSayisi('solToplar') + bosSlotSayisi('onToplar') + bosSlotSayisi('sagToplar');
  }
  function bordaAdKisa(grup) {
    return grup === 'solToplar' ? 'Sol Borda' : grup === 'onToplar' ? 'Orta Borda' : grup === 'sagToplar' ? 'Sağ Borda' : 'Çanta';
  }
  function istifBordaTak(anahtar, hedefGrup, istenenAdet = 1) {
    const cap = grupKap(hedefGrup);
    let tasinan = 0;
    const hedefSayi = Math.max(1, Math.floor(istenenAdet));
    for (let ci = 0; ci < kutular.length && tasinan < hedefSayi; ci++) {
      const e = kutular[ci];
      if (!e || e.tip !== 'top' || topIstifAnahtari(e) !== anahtar) continue;
      const bosIdx = takili[hedefGrup].slice(0, cap).findIndex(x => !x);
      if (bosIdx < 0) break;
      takili[hedefGrup][bosIdx] = e;
      kutular[ci] = null;
      tasinan++;
    }
    if (tasinan > 0) { statlariBildir(false); tooltipGizle(); kaydet(); ciz(); (sesTak || sesDusen)?.(); }
    return tasinan;
  }
  function istifBordaCikar(kaynakGrup, anahtar, istenenAdet = 1) {
    const cap = grupKap(kaynakGrup);
    let tasinan = 0;
    const hedefSayi = Math.max(1, Math.floor(istenenAdet));
    for (let i = cap - 1; i >= 0 && tasinan < hedefSayi; i--) {
      const e = takili[kaynakGrup][i];
      if (!e || e.tip !== 'top' || topIstifAnahtari(e) !== anahtar) continue;
      kutular[cantaBosSlotAl()] = e;
      takili[kaynakGrup][i] = null;
      tasinan++;
    }
    if (tasinan > 0) { statlariBildir(false); tooltipGizle(); kaydet(); ciz(); }
    return tasinan;
  }
  function istifBordaTasi(kaynakGrup, hedefGrup, anahtar, istenenAdet = 1) {
    if (kaynakGrup === hedefGrup) return 0;
    const kCap = grupKap(kaynakGrup);
    const hCap = grupKap(hedefGrup);
    let tasinan = 0;
    const hedefSayi = Math.max(1, Math.floor(istenenAdet));
    for (let i = kCap - 1; i >= 0 && tasinan < hedefSayi; i--) {
      const e = takili[kaynakGrup][i];
      if (!e || e.tip !== 'top' || topIstifAnahtari(e) !== anahtar) continue;
      const bosIdx = takili[hedefGrup].slice(0, hCap).findIndex(x => !x);
      if (bosIdx < 0) break;
      takili[hedefGrup][bosIdx] = e;
      takili[kaynakGrup][i] = null;
      tasinan++;
    }
    if (tasinan > 0) { statlariBildir(false); tooltipGizle(); kaydet(); ciz(); (sesTak || sesDusen)?.(); }
    return tasinan;
  }
  function istifOtomatikTak(anahtar, istenenAdet = 1) {
    let kalan = Math.max(1, Math.floor(istenenAdet));
    let toplam = 0;
    for (const grup of ['solToplar', 'onToplar', 'sagToplar']) {
      if (kalan <= 0) break;
      const cap = grupKap(grup);
      for (let ci = 0; ci < kutular.length && kalan > 0; ci++) {
        const e = kutular[ci];
        if (!e || e.tip !== 'top' || topIstifAnahtari(e) !== anahtar) continue;
        const bosIdx = takili[grup].slice(0, cap).findIndex(x => !x);
        if (bosIdx < 0) break;
        takili[grup][bosIdx] = e;
        kutular[ci] = null;
        toplam++;
        kalan--;
      }
    }
    if (toplam > 0) { statlariBildir(false); tooltipGizle(); kaydet(); ciz(); (sesTak || sesDusen)?.(); }
    else ganimetBildir('Tüm borda yuvaları dolu!', '#ff9b7a');
    return toplam;
  }

  let aktarModalEl = null;
  let aktarTusDinleyici = null;
  function aktarModalKapat() {
    if (aktarModalEl) aktarModalEl.classList.remove('acik');
    if (aktarTusDinleyici) {
      window.removeEventListener('keydown', aktarTusDinleyici);
      aktarTusDinleyici = null;
    }
  }
  function miktarSeciciAc({ esya, baslik, maxAdet, onayla }) {
    const ust = Math.max(1, Math.floor(maxAdet));
    if (ust <= 1) { onayla(1); return; }
    if (!aktarModalEl) {
      aktarModalEl = document.createElement('div');
      aktarModalEl.id = 'top-aktar-modal';
      document.body.appendChild(aktarModalEl);
      aktarModalEl.addEventListener('click', ev => { if (ev.target === aktarModalEl) aktarModalKapat(); });
    }
    const sv = esya?.sv || 1;
    const kalite = esya?.para === 'inci' || sv >= 3 ? 3 : sv === 2 ? 2 : 1;
    const yari = Math.max(1, Math.floor(ust / 2));
    aktarModalEl.innerHTML = `
      <div class="tam-kutu">
        <div class="tam-ust">
          <div class="tam-ikon kalite-${kalite}">${esyaIkonSVG(esya)}</div>
          <div class="tam-bas">
            <b style="color:${esya?.renkKod || '#ffe4a0'}">${esya?.ad || 'Top'}</b>
            <span>${baslik}</span>
          </div>
        </div>
        <div class="tam-sayac-satir">
          <span>Taşınacak Adet</span>
          <b id="tam-deger">${ust} / ${ust}</b>
        </div>
        <input id="tam-kaydir" type="range" min="1" max="${ust}" value="${ust}">
        <div class="tam-hizli">
          <button type="button" data-tam-val="1">1</button>
          ${ust > 2 ? `<button type="button" data-tam-val="${yari}">Yarısı (${yari})</button>` : ''}
          <button type="button" data-tam-val="${ust}">Tümü (${ust})</button>
        </div>
        <div class="tam-alt">
          <button type="button" class="tam-btn iptal" id="tam-iptal">İptal</button>
          <button type="button" class="tam-btn onayla" id="tam-onayla">Taşı</button>
        </div>
      </div>`;
    const kaydir = aktarModalEl.querySelector('#tam-kaydir');
    const degerEl = aktarModalEl.querySelector('#tam-deger');
    const guncelle = val => {
      const n = Math.max(1, Math.min(ust, Number(val) || 1));
      if (kaydir) kaydir.value = String(n);
      if (degerEl) degerEl.textContent = `${n} / ${ust}`;
    };
    kaydir?.addEventListener('input', () => guncelle(kaydir.value));
    aktarModalEl.querySelectorAll('[data-tam-val]').forEach(btn => {
      btn.addEventListener('click', () => guncelle(btn.dataset.tamVal));
    });
    const yapOnayla = () => {
      const secilen = Math.max(1, Math.min(ust, Number(kaydir?.value) || ust));
      aktarModalKapat();
      onayla(secilen);
    };
    aktarModalEl.querySelector('#tam-iptal')?.addEventListener('click', aktarModalKapat);
    aktarModalEl.querySelector('#tam-onayla')?.addEventListener('click', yapOnayla);
    if (aktarTusDinleyici) window.removeEventListener('keydown', aktarTusDinleyici);
    aktarTusDinleyici = ev => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); aktarModalKapat(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); yapOnayla(); }
    };
    window.addEventListener('keydown', aktarTusDinleyici);
    aktarModalEl.classList.add('acik');
  }

  function topIstifKutuKur(istif, { kaynak, grup = null }) {
    const esya = istif.ornek;
    const sv = esya.sv || 1;
    const oTip = ozelTopTipiAl(esya);
    const ot = oTip ? ozelTopBul(oTip) : null;
    const gSv = oTip ? ozelTopGelisimSv(esya) : inciTopGelisimSv(esya);
    const kalite = ot ? 3 : gSv ? 3 : sv === 2 ? 2 : 1;
    const kutu = document.createElement('div');
    const yeniMi = kaynak === 'canta' && profil?.yeniMi?.('toplar', istif.anahtar);
    kutu.className = `top-istif-kutu kalite-${kalite}${gSv ? ` inci-sv-${gSv}` : ''}${ot ? ' ozel-top-kutu' : ''}${yeniMi ? ' yeni-parilti' : ''}`;
    if (ot) kutu.style.borderColor = ot.renkKod;
    kutu.draggable = true;
    const seviyeRozet = gSv ? `<span class="istif-seviye"${ot ? ` style="color:${ot.renkKod}"` : ''}>${gSv}. Sv</span>` : '';
    const yildizRozet = ot ? `<span class="istif-yildiz" title="Efsanevi">★</span>` : '';
    const yeniRozet = yeniMi ? `<span class="yeni-rozet">YENİ</span>` : '';
    kutu.innerHTML = `${esyaIkonSVG(esya)}${yildizRozet}${seviyeRozet}${yeniRozet}<span class="istif-sayi${kalite === 3 ? ' inci' : ''}">${istif.adet}</span>`;
    const yeniTemizle = () => {
      if (kaynak === 'canta' && profil?.yeniGoruldu?.('toplar', istif.anahtar)) {
        kutu.classList.remove('yeni-parilti');
        kutu.querySelector('.yeni-rozet')?.remove();
      }
    };
    kutu.addEventListener('mouseenter', e => { yeniTemizle(); tooltipGoster(esya, e, istif.adet); });
    kutu.addEventListener('mousemove', e => tooltipGoster(esya, e, istif.adet));
    kutu.addEventListener('mouseleave', tooltipGizle);
    kutu.addEventListener('dragstart', e => {
      suruklenen = { kaynak, grup, anahtar: istif.anahtar, esya, adet: istif.adet };
      kutu.classList.add('surukleniyor');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', istif.anahtar); } catch {}
      if (kaynak === 'canta') vitrin?.classList.add('hedef-hazir');
      tooltipGizle();
    });
    kutu.addEventListener('dragend', () => {
      suruklenen = null;
      kutu.classList.remove('surukleniyor');
      vitrin?.classList.remove('hedef-hazir', 'hedef-ustu');
    });
    kutu.addEventListener('contextmenu', e => {
      e.preventDefault();
      if (kaynak === 'borda') {
        istifBordaCikar(grup, istif.anahtar, e.shiftKey ? istif.adet : 1);
      } else {
        istifOtomatikTak(istif.anahtar, e.shiftKey ? istif.adet : 1);
      }
    });
    kutu.addEventListener('dblclick', () => {
      if (kaynak === 'borda') istifBordaCikar(grup, istif.anahtar, 1);
      else istifOtomatikTak(istif.anahtar, 1);
    });
    return kutu;
  }

  // Bir bordadaki tüm açık boş yuvaları çantadaki toplarla hızlı doldur!
  function bordaDoldur(grup) {
    let eklenen = 0;
    const cap = grupKap(grup);
    for (let i = 0; i < cap; i++) {
      if (takili[grup][i]) continue;
      // Çantadaki en yüksek seviyeli topu bul
      let enIdx = -1, enSkor = -1;
      kutular.forEach((e, ci) => {
        if (e && e.tip === 'top') {
          const sk = (e.sv || 1) * 100 + (e.hasar || 0);
          if (sk > enSkor) { enSkor = sk; enIdx = ci; }
        }
      });
      if (enIdx < 0) break;
      takili[grup][i] = kutular[enIdx];
      kutular[enIdx] = null;
      eklenen++;
    }
    if (eklenen > 0) { statlariBildir(false); kaydet(); ciz(); (sesTak || sesDusen)?.(); }
  }

  // ---- Kalite Puanı: hangi ürünün iyi hangisinin kötü olduğunu 0.2 sn'de göstermek için ----
  function esyaPuan(e) {
    if (!e) return 0;
    if (e.tip === 'top') {
      const oTip = ozelTopTipiAl(e);
      if (oTip) return 500 + (e.gelisimSv || 1) * 20 + (e.sv || 4);
      return (e.sv || 1) * 100 + (e.gelisimSv || 0) * 10 + (e.hasar || 0);
    }
    if (e.tip === 'yelken') return (e.sv || 1) * 100 + Math.round((1 - (e.float ?? .5)) * 45);
    if (e.tip === 'zipkin') return (e.sv || 1) * 100 + (e.zipkinGuc || 0);
    return 120; // govde
  }
  function enIyiTopPuani() {
    const hepsi = [...takili.solToplar, ...takili.sagToplar, ...takili.onToplar, ...kutular].filter(e => e && e.tip === 'top');
    return hepsi.length ? Math.max(...hepsi.map(esyaPuan)) : 0;
  }
  function enZayifTakiliPuan(tip) {
    if (tip === 'top') {
      const tum = [...takili.solToplar, ...takili.sagToplar, ...takili.onToplar];
      if (tum.some(x => !x)) return 0; // boş yuva varsa çantadaki her top işe yarar!
      return Math.min(...tum.map(esyaPuan));
    }
    if (tip === 'yelken') {
      if (takili.yelkenler.some(x => !x)) return 0;
      return Math.min(...takili.yelkenler.map(esyaPuan));
    }
    if (tip === 'zipkin') return esyaPuan(takili.zipkin);
    return 1e9;
  }

  // ---- 78×78 İstifli Borda Çizici (Sol · Orta · Sağ) ----
  function miniYuvaDiz(kap, grup, baslik, liste) {
    if (!kap) return;
    const acikLimit = grup === 'yelkenler' ? liste.length : grupKap(grup);
    const dolu = liste.slice(0, acikLimit).filter(Boolean).length;
    const istifler = toplariIstifle(liste, acikLimit);
    kap.innerHTML = `
      <div class="borda-bas">
        <b>${baslik}</b>
        <span class="borda-kapasite${dolu >= acikLimit && acikLimit > 0 ? ' tam' : ''}">${dolu} / ${acikLimit}</span>
      </div>
      <div class="borda-istif-alan"></div>`;
    const alan = kap.querySelector('.borda-istif-alan');
    if (!istifler.length) {
      alan.innerHTML = `<div class="top-istif-bos">Boş</div>`;
    } else {
      istifler.forEach(istif => {
        alan.appendChild(topIstifKutuKur(istif, { kaynak: 'borda', grup }));
      });
    }
    if (!kap.dataset.bordaDropBagli) {
      kap.dataset.bordaDropBagli = '1';
      kap.addEventListener('dragover', e => {
        if (!suruklenen || suruklenen.esya?.tip !== 'top') return;
        if (suruklenen.kaynak === 'borda' && suruklenen.grup === grup) return;
        e.preventDefault();
        kap.classList.add('hedef-ustu');
      });
      kap.addEventListener('dragleave', e => {
        if (!kap.contains(e.relatedTarget)) kap.classList.remove('hedef-ustu');
      });
      kap.addEventListener('drop', e => {
        e.preventDefault();
        kap.classList.remove('hedef-ustu');
        const srk = suruklenen;
        suruklenen = null;
        if (!srk || srk.esya?.tip !== 'top') return;
        if (srk.kaynak === 'borda' && srk.grup === grup) return;
        const bos = bosSlotSayisi(grup);
        if (bos <= 0) { ganimetBildir(`${bordaAdKisa(grup)} dolu!`, '#ff9b7a'); return; }
        const maxAktar = Math.min(srk.adet || 1, bos);
        const uygula = n => {
          if (srk.kaynak === 'canta') istifBordaTak(srk.anahtar, grup, n);
          else if (srk.kaynak === 'borda') istifBordaTasi(srk.grup, grup, srk.anahtar, n);
        };
        if (maxAktar <= 1 || e.shiftKey) {
          uygula(maxAktar);
        } else {
          miktarSeciciAc({
            esya: srk.esya,
            baslik: `${srk.kaynak === 'canta' ? 'Çanta' : bordaAdKisa(srk.grup)} → ${bordaAdKisa(grup)}`,
            maxAdet: maxAktar,
            onayla: uygula
          });
        }
      });
    }
  }

  // ---- Kuş Bakışı (Yukarıdan) Gemi Silueti: seçili gövde/güverte rengiyle ve takılı top namlularıyla canlı çizilir! ----
  function kusbakisiGemiCiz() {
    if (!kusbakisiGemiEl) return;
    const g = takili.govde, y = anaYelkenAl();
    const yelRenk = floatRenk(y.temelRenk, y.float ?? .1);
    const solStep = Math.min(16.5, 162 / Math.max(1, aktifKap.sol - 1 || 1));
    const sagStep = Math.min(16.5, 162 / Math.max(1, aktifKap.sag - 1 || 1));
    const solNamlular = takili.solToplar.slice(0, aktifKap.sol).map((t, i) => {
      const cy = 76 + i * solStep;
      return `<rect x="20" y="${cy - 2.2}" width="16" height="4.4" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');
    const sagNamlular = takili.sagToplar.slice(0, aktifKap.sag).map((t, i) => {
      const cy = 76 + i * sagStep;
      return `<rect x="144" y="${cy - 2.2}" width="16" height="4.4" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');
    const onNamlular = takili.onToplar.slice(0, aktifKap.on).map((t, i) => {
      const cx = 66 + i * 12;
      return `<rect x="${cx - 2.2}" y="28" width="4.4" height="14" rx="1.2" fill="${t ? (t.renkKod || '#e8c470') : '#2a221a'}" stroke="#0b0907" stroke-width="1"/>`;
    }).join('');

    kusbakisiGemiEl.innerHTML = `
      <span class="kb-yon">▲ PRUVA (ÖN)</span>
      <svg viewBox="0 0 180 290" fill="none">
        <!-- Cıvadra / Burun direği -->
        <line x1="90" y1="6" x2="90" y2="56" stroke="${g.direk || '#241c16'}" stroke-width="4.5" stroke-linecap="round"/>
        ${onNamlular}${solNamlular}${sagNamlular}
        <!-- Dış Gövde Borda -->
        <path d="M90 30 C118 52 146 92 146 154 L142 246 C140 264 126 274 90 274 C54 274 40 264 38 246 L34 154 C34 92 62 52 90 30 Z"
          fill="${g.govde}" stroke="${g.susleme}" stroke-width="3"/>
        <!-- İç Güverte Kalasları -->
        <path d="M90 42 C113 61 136 96 136 154 L132 242 C131 255 119 264 90 264 C61 264 49 255 48 242 L44 154 C44 96 67 61 90 42 Z"
          fill="${g.guverte || '#4a3525'}" stroke="#120e0a" stroke-width="2"/>
        <g stroke="rgba(0,0,0,.28)" stroke-width="1.2">
          <line x1="72" y1="54" x2="72" y2="262"/><line x1="90" y1="44" x2="90" y2="264"/><line x1="108" y1="54" x2="108" y2="262"/>
        </g>
        <!-- Kıç Kaptan Köşkü -->
        <rect x="55" y="218" width="70" height="40" rx="4" fill="${g.govde}" stroke="${g.susleme}" stroke-width="1.8" opacity=".9"/>
        <!-- 3 Direk & Yelken Serenleri (Yukarıdan görünüm) -->
        <line x1="48" y1="98" x2="132" y2="98" stroke="${yelRenk}" stroke-width="6" stroke-linecap="round" opacity=".88"/>
        <circle cx="90" cy="98" r="5.5" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.6"/>
        <line x1="36" y1="154" x2="144" y2="154" stroke="${yelRenk}" stroke-width="7.5" stroke-linecap="round" opacity=".92"/>
        <circle cx="90" cy="154" r="7" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.8"/>
        <line x1="54" y1="208" x2="126" y2="208" stroke="${yelRenk}" stroke-width="5.5" stroke-linecap="round" opacity=".85"/>
        <circle cx="90" cy="208" r="5" fill="${g.direk || '#1c1510'}" stroke="${g.susleme}" stroke-width="1.5"/>
      </svg>
      <span class="kb-yon">KIÇ</span>`;
  }

  function yuvalariCiz() {
    const st = statlariBildir(true);
    miniYuvaDiz(solWrap, 'solToplar', 'Sol Borda',  takili.solToplar);
    miniYuvaDiz(onWrap,  'onToplar',  'Orta Borda', takili.onToplar);
    miniYuvaDiz(sagWrap, 'sagToplar', 'Sağ Borda',  takili.sagToplar);
    const portreAdEl = document.getElementById('portre-gemi-ad');
    if (portreAdEl) portreAdEl.textContent = (aktifKap.gemiAd || 'SANCAK GEMİSİ').toUpperCase();
    if (yelkenWrap) {
      const y = anaYelkenAl();
      const fk = floatKademe(y.float);
      const sadeMi = !y.gorselId;
      const guncelPkt = y.gorselId ? OZEL_YELKEN_PAKETLERI.find(p => p.gorselId === y.gorselId) : null;
      const aktifYelkenAd = guncelPkt?.ad || y.ad;
      yelkenWrap.innerHTML = `
        <div class="borda-bas">
          <span><b>AKTİF YELKEN</b></span>
          <span class="borda-stat">${sadeMi ? 'Özel Yelken Takılı Değil' : `Hız +%${st.hizYuzde} · Dönüş +%${st.donusYuzde}`}</span>
        </div>
        <div class="ekip-yuva" id="tek-yelken-kart" style="cursor:pointer;border-color:${y.renkKod || '#8a7048'}">
          <div class="ekip-ikon kucuk">${esyaIkonSVG(y)}</div>
          <div class="ekip-bilgi">
            <div class="ekip-etiket" style="color:${sadeMi ? '#c8b896' : fk.renk}">${sadeMi ? 'STANDART GEMİ YELKENİ' : `FLOAT %${fk.yuzde} · ${fk.ad.toUpperCase()}`}</div>
            <div class="ekip-ad" style="color:${y.renkKod || '#f7e4bc'}">${aktifYelkenAd}</div>
          </div>
          <button class="doldur-btn" id="btn-yelken-vitrin-ac" style="flex-shrink:0">Değiştir</button>
        </div>`;
      const tekKart = yelkenWrap.querySelector('#tek-yelken-kart');
      tekKart?.addEventListener('click', () => floatVitrinAc(y.paketId || 'tumu'));
      tekKart?.addEventListener('mouseenter', e => tooltipGoster(y, e));
      tekKart?.addEventListener('mousemove', e => tooltipGoster(y, e));
      tekKart?.addEventListener('mouseleave', tooltipGizle);
    }

    if (statBar) {
      const guv = guverteBonusHesapla(profil?.veri?.guverteler);
      const gr = st.gruplar;
      const enCanCalma = gr ? gr.canCalma : Math.max(st.sol.canCalma, st.sag.canCalma, st.on.canCalma);
      const enZirh = gr ? gr.zirhDelme : Math.max(st.sol.zirhDelme, st.sag.zirhDelme, st.on.zirhDelme);
      const toplamHiz = +(st.hizYuzde + (guv.hizYuzde || 0)).toFixed(1);
      const gIsabet = (v2SpaceAktifMi() && gr) ? gr.ortIsabet : st.sol.isabet;
      const gKritik = (v2SpaceAktifMi() && gr) ? gr.ortKritik : st.sol.kritik;
      statBar.innerHTML = `
        <div><span>İsabet / Kritik</span><b>%${gIsabet} / %${gKritik}</b></div>
        <div><span>Hız / Dönüş</span><b>+%${toplamHiz} / +%${st.donusYuzde}</b></div>
        <div><span>Can Çalma / Z.Delme</span><b>%${enCanCalma} / %${enZirh}</b></div>
        <div><span>Güverte Hasar Engel</span><b style="color:#7ee4ff">%${guv.hasarEngel}</b></div>`;
    }
  }

  // ---- Tasarım Atölyesi (Koleksiyon Kilitli) ----
  const TAS_PALET = {
    yelken:  ['#f2ede2', '#1fb05c', '#c82b22', '#2864c8', '#e0a524', '#222d3a', '#7c34bd', '#1ca6a6'],
    amblem:  ['#f7d872', '#ffffff', '#1a1512', '#d94534', '#72f0b0', '#7dd8ff'],
    govde:   ['#1c2c4a', '#5a3118', '#1e2228', '#e8e2d5', '#4a1b16', '#16382b', '#382a45'],
    guverte: ['#2b3648', '#4a2a18', '#24272c', '#7c7870', '#45221d', '#1e3a2f', '#5c4632'],
    susleme: ['#f0c85c', '#d4dce4', '#d88542', '#2cc26e', '#e05248', '#8c7a5b']
  };
  const DESENLER = [['pusula', 'Pusula'], ['kurukafa', 'Kurukafa'], ['tac', 'Taç'], ['capa', 'Çapa'], ['gunes', 'Güneş'], ['simsek', 'Şimşek']];

  function tasarimCiz() {
    if (!tasarimEl) return;
    const y = anaYelkenAl(), g = takili.govde;
    const pullar = (liste, mevcut, alan, hedef, kilitSet = null) => liste.map(hex => {
      const acikMi = !kilitSet || kilitSet.has(hex.toLowerCase());
      return `<button class="tas-pul${mevcut.toLowerCase() === hex.toLowerCase() ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-hedef="${hedef}" data-alan="${alan}" data-deger="${hex}" ${acikMi ? '' : 'disabled'} style="background:${hex}" title="${acikMi ? hex : 'Kilitli — Denizden düşürerek aç!'}">${acikMi ? '' : '🔒'}</button>`;
    }).join('') + (!kilitSet ? `<input class="tas-secici" type="color" data-hedef="${hedef}" data-alan="${alan}" value="${mevcut}" title="Özel renk seç">` : '');

    const desenBtn = DESENLER.map(([id, ad]) => {
      const acikMi = koleksiyon.desen.has(id);
      return `<button class="tas-desen-btn${(y.desen || 'pusula') === id ? ' secili' : ''}${acikMi ? '' : ' kilitli'}" data-desen="${id}" ${acikMi ? '' : 'disabled'}>${acikMi ? ad : '🔒 ' + ad}</button>`;
    }).join('');

    tasarimEl.innerHTML = `
      <div class="tas-grup"><div class="tas-baslik"><span>Yelken Ana Rengi</span><small>${koleksiyon.yelken.size}/${TAS_PALET.yelken.length}</small></div><div class="tas-renkler">${pullar(TAS_PALET.yelken, y.temelRenk, 'temelRenk', 'yelken', koleksiyon.yelken)}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Yelken Deseni</span><small>${koleksiyon.desen.size}/${DESENLER.length}</small></div><div class="tas-desenler">${desenBtn}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Amblem Rengi</span></div><div class="tas-renkler">${pullar(TAS_PALET.amblem, y.amblem, 'amblem', 'yelken')}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Gövde Borda Rengi</span><small>${koleksiyon.govde.size}/${TAS_PALET.govde.length}</small></div><div class="tas-renkler">${pullar(TAS_PALET.govde, g.govde, 'govde', 'govde', koleksiyon.govde)}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Güverte Ahşap Rengi</span></div><div class="tas-renkler">${pullar(TAS_PALET.guverte, g.guverte || g.govde, 'guverte', 'govde')}</div></div>
      <div class="tas-grup"><div class="tas-baslik"><span>Süsleme &amp; Şerit</span><button id="tas-sifirla">Sıfırla</button></div><div class="tas-renkler">${pullar(TAS_PALET.susleme, g.susleme, 'susleme', 'govde')}</div></div>`;

    const uygulaRenk = (hedef, alan, deger) => {
      if (hedef === 'yelken') {
        const idx = takili.yelkenler.findIndex(Boolean);
        if (idx >= 0) {
          takili.yelkenler[idx] = { ...takili.yelkenler[idx], [alan]: deger };
          yelkenTakildi(takili.yelkenler[idx], true);
        }
      } else {
        const ek = alan === 'susleme' ? { susleme: deger, serit: deger } : { [alan]: deger };
        takili.govde = { ...takili.govde, ...ek };
        govdeTakildi(takili.govde, true);
      }
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    };

    tasarimEl.querySelectorAll('.tas-pul:not(.kilitli)').forEach(b => b.addEventListener('click', () => uygulaRenk(b.dataset.hedef, b.dataset.alan, b.dataset.deger)));
    tasarimEl.querySelectorAll('.tas-secici').forEach(inp => inp.addEventListener('input', () => uygulaRenk(inp.dataset.hedef, inp.dataset.alan, inp.value)));
    tasarimEl.querySelectorAll('.tas-desen-btn:not(.kilitli)').forEach(b => b.addEventListener('click', () => {
      const idx = takili.yelkenler.findIndex(Boolean);
      if (idx >= 0) { takili.yelkenler[idx] = { ...takili.yelkenler[idx], desen: b.dataset.desen }; yelkenTakildi(takili.yelkenler[idx], true); }
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    }));
    tasarimEl.querySelector('#tas-sifirla')?.addEventListener('click', () => {
      const idx = takili.yelkenler.findIndex(Boolean);
      if (idx >= 0) {
        const yRef = YELKEN_SERILERI.find(s => s.id === takili.yelkenler[idx].seriId) || YELKEN_SERILERI[0];
        takili.yelkenler[idx] = { ...takili.yelkenler[idx], temelRenk: yRef.temelRenk, amblem: yRef.amblem, amblem2: yRef.amblem2, desen: yRef.desen };
        yelkenTakildi(takili.yelkenler[idx], true);
      }
      const gRef = GOVDE_BOYALARI.find(b => b.ad === takili.govde.ad) || GOVDE_BOYALARI[0];
      takili.govde = { ...takili.govde, ...gRef };
      govdeTakildi(takili.govde, true);
      kaydet(); yuvalariCiz(); tasarimCiz(); portreGuncelle?.();
    });
  }

  function paketTak(paketId, idx = 0, bildir = true) {
    if (paketId !== '__sade__') {
      const kademeSet = new Set(profil?.veri?.sahipYelkenKademeler || []);
      if (!kademeSet.has(`${paketId}:${idx}`)) return false;
    }
    const secilen = paketId === '__sade__' ? standartYelkenUret() : paketYelkenUret(paketId, idx);
    takili.yelkenler = [secilen];
    aktifGorunumYelken = secilen;
    yelkenTakildi(secilen, !bildir);
    statlariBildir(true);
    kaydet();
    yuvalariCiz();
    portreGuncelle?.();
    return true;
  }

  function paketCacheAl(paketId) {
    if (!vitrinCache[paketId]) {
      const yelkenler = FLOAT_KADEMELER.map((_, idx) => paketYelkenUret(paketId, idx));
      const resimler2D = yelkenler.map(y => floatYelkenOnizlemeURL(y));
      vitrinCache[paketId] = { yelkenler, resimler2D };
    }
    return vitrinCache[paketId];
  }

  function floatVitriniCiz() {
    if (!floatVitrinEl) return;
    const kademeSet = new Set(profil?.veri?.sahipYelkenKademeler || []);
    const mevcutY = anaYelkenAl();
    const sahipPaketler = [HEDIYE_YELKEN, ...OZEL_YELKEN_PAKETLERI].filter(p =>
      FLOAT_KADEMELER.some((_, i) => kademeSet.has(`${p.id}:${i}`))
    );
    const sadeTakiliMi = (mevcutY?.gorselId || '') === (standartYelkenUret().gorselId || '');

    // Gemim → Yelken: Yalnızca sahip olunan yelkenler görünür (kilitli yelkenler Market'tedir).
    if (!sahipPaketler.length) {
      floatVitrinEl.innerHTML = `
        <div class="ylk-ust">
          <div class="ylk-ust-sol">
            <span class="ylk-ust-bilgi">Sahip Olunan Yelkenler: <b class="ylk-gemi-deger">1</b> · Gemi: <b class="ylk-gemi-deger">${aktifKap.gemiAd}</b></span>
          </div>
          <button type="button" id="ylk-market-btn" class="ylk-aks-btn" style="padding:7px 14px;font-size:11.5px">🛒 Market'ten Yelken Al</button>
        </div>
        <div class="ylk-track" style="justify-content:flex-start;padding:10px 4px">
          <div class="ylk-kart secili takili" style="--renk:#d8ba7c;cursor:default">
            <div class="ylk-kart-ust">
              <b style="color:#e8cfa0">Standart</b>
              <span class="ylk-durum takili">Takılı</span>
            </div>
            <div class="ylk-kare" style="display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#24333d,#11171c)">
              <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
                <path d="M22 10 C42 18 46 38 40 52 L16 48 C22 36 22 22 22 10 Z" fill="#dfd2b8" stroke="#9e8458" stroke-width="2.5"/>
                <path d="M18 8 V56" stroke="#c8a872" stroke-width="3" stroke-linecap="round"/>
                <path d="M14 54 H48" stroke="#8a724a" stroke-width="2.5" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="ylk-ad">Sade Keten Yelken</div>
            <div class="ylk-alt">★ Geminin Temel Yelkeni</div>
          </div>
        </div>
        <div class="env-guv-ozet" style="margin-top:auto">
          <div>Henüz özel bir Elit Yelken satın almadın. Kilitli yelkenleri ve yükseltmeleri <b>Satın Alma (Market) → Yelkenler</b> sekmesinden inceleyip satın alabilirsin.</div>
          <button type="button" id="ylk-market-alt-btn" class="env-guv-btn">🛒 Market'e Git</button>
        </div>`;
      const marketeGit = () => { acKapa(false); marketYelkenAc?.(); };
      floatVitrinEl.querySelector('#ylk-market-btn')?.addEventListener('click', marketeGit);
      floatVitrinEl.querySelector('#ylk-market-alt-btn')?.addEventListener('click', marketeGit);
      return;
    }

    const paket = sahipPaketler.find(x => x.id === vitrinPaketId) || sahipPaketler[0];
    vitrinPaketId = paket.id;
    const { yelkenler, resimler2D } = paketCacheAl(paket.id);
    const acikKademeler = FLOAT_SIRA.filter(idx => kademeSet.has(`${paket.id}:${idx}`));
    if (vitrinFloatIdx === null || !acikKademeler.includes(vitrinFloatIdx)) {
      vitrinFloatIdx = acikKademeler[acikKademeler.length - 1];
    }

    const trackHTML = sahipPaketler.map(p => {
      const acikSayi = FLOAT_KADEMELER.filter((_, i) => kademeSet.has(`${p.id}:${i}`)).length;
      const takiliMi = mevcutY?.gorselId === p.gorselId;
      const seciliMi = p.id === paket.id;
      const imgUrl = p.hediye ? floatYelkenOnizlemeURL(paketYelkenUret(p.id, 0)) : YELKEN_GORSEL_URL[p.gorselId] || '';
      const durumTxt = takiliMi ? 'Takılı' : p.hediye ? 'Yeni' : `${acikSayi}/3`;
      const durumCls = takiliMi ? 'takili' : 'acik';
      const pips = [1, 2, 3].map(no => `<span class="ylk-pip${acikSayi >= no ? ' dolu' : ''}"></span>`).join('');
      const enYuksekIdx = [...FLOAT_SIRA].reverse().find(i => kademeSet.has(`${p.id}:${i}`));
      const altYazi = takiliMi
        ? `★ ${p.hediye ? 'Temiz Beyaz' : FLOAT_KADEMELER[enYuksekIdx ?? FLOAT_SIRA[0]]?.ad || 'Takılı'}`
        : p.hediye ? 'Temiz Beyaz' : (FLOAT_KADEMELER[enYuksekIdx]?.ad || `${acikSayi}/3`);
      const yeniYlk = profil?.yeniMi?.('yelkenler', p.id);
      return `<button type="button" class="ylk-kart${seciliMi ? ' secili' : ''}${takiliMi ? ' takili' : ''}${yeniYlk ? ' yeni-parilti' : ''}" data-ylk-paket="${p.id}" style="--renk:${p.renkKod}">
        <div class="ylk-kart-ust">
          <b style="color:${p.renkKod}">${p.hediye ? 'Hediye' : `${p.elitSira}. Seviye`}</b>
          <span class="ylk-durum ${durumCls}">${durumTxt}</span>
        </div>
        <div class="ylk-kare">
          ${imgUrl ? `<img src="${imgUrl}" alt="${p.ad}" draggable="false">` : ''}
          ${yeniYlk ? `<span class="yeni-rozet">YENİ</span>` : ''}
        </div>
        <div class="ylk-pips">${p.hediye ? '' : pips}</div>
        <div class="ylk-ad">${p.ad}</div>
        <div class="ylk-alt">${altYazi}</div>
      </button>`;
    }).join('');

    const secIdx = vitrinFloatIdx;
    const secK = FLOAT_KADEMELER[secIdx] || FLOAT_KADEMELER[acikKademeler[0]];
    const secY = yelkenler[secIdx] || yelkenler[acikKademeler[0]];
    const secTakiliMi = mevcutY?.gorselId === paket.gorselId && Math.abs((mevcutY?.float ?? -1) - (paket.float ?? secK.f)) < .015;

    const KISA_AD = { 1: 'Yıpranmış', 2: 'Tuz Görmüş', 3: 'Yeni Çıkmış' };
    const adimAkisHTML = FLOAT_SIRA.map((idx, siraNo) => {
      const k = FLOAT_KADEMELER[idx];
      const acikMi = kademeSet.has(`${paket.id}:${idx}`);
      const takiliMi = acikMi && mevcutY?.gorselId === paket.gorselId && Math.abs((mevcutY?.float ?? -1) - (paket.float ?? k.f)) < .015;
      const seciliMi = acikMi && idx === secIdx;
      const durumEtiket = takiliMi ? 'Takılı' : acikMi ? 'Açık' : 'Kilitli';
      const durumCls = takiliMi ? 'takili' : acikMi ? 'acik' : 'kilit';
      const ok = siraNo < FLOAT_SIRA.length - 1
        ? `<span class="ylk-adim-ok${kademeSet.has(`${paket.id}:${FLOAT_SIRA[siraNo + 1]}`) ? ' acik' : ''}">→</span>`
        : '';
      return `<button type="button" class="ylk-adim${acikMi ? ' acik' : ' kilitli'}${seciliMi ? ' secili' : ''}${takiliMi ? ' takili' : ''}" ${acikMi ? `data-ylk-fl="${idx}"` : 'data-ylk-market="1"'} title="${k.ad}">
        <div class="ylk-adim-ust">
          <b>${k.sv}. ${KISA_AD[k.sv] || k.ad}</b>
          <span class="ylk-adim-durum ${durumCls}">${durumEtiket}</span>
        </div>
      </button>${ok}`;
    }).join('');

    floatVitrinEl.innerHTML = `
      <div class="ylk-ust">
        <div class="ylk-ust-sol">
          <span class="ylk-ust-bilgi">Sahip Olunan Yelkenler: <b class="ylk-gemi-deger">${sahipPaketler.length}</b> · Gemi: <b class="ylk-gemi-deger">${aktifKap.gemiAd}</b></span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${!sadeTakiliMi ? '<button type="button" id="ylk-sade-btn" class="ylk-filtre-btn">Standart Yelkene Dön</button>' : ''}
          <button type="button" id="ylk-market-btn" class="ylk-filtre-btn aktif">🛒 Market\'ten Yeni Yelken Al</button>
        </div>
      </div>
      <div class="ylk-track" style="justify-content:flex-start">${trackHTML}</div>
      <div class="ylk-detay ylk-basit" style="--renk:${paket.renkKod}">
        <div class="ylk-basit-kare">
          <img src="${resimler2D[secIdx]}" alt="${paket.ad}" draggable="false">
        </div>
        <div class="ylk-basit-govde">
          <div class="ylk-basit-ust">
            <div class="ylk-basit-baslik">
              <b style="color:${paket.renkKod}">${paket.ad}</b>
              <span class="ylk-basit-sv">${paket.hediye ? 'Görev Hediyesi' : `${paket.elitSira}. Seviye`}</span>
            </div>
            <button type="button" id="ylk-aks-btn" class="ylk-aks-btn ylk-basit-btn"${secTakiliMi ? ' disabled' : ''}>${secTakiliMi ? '✓ Takılı' : 'Gemiye Tak'}</button>
          </div>
          <div class="ylk-adim-akisi">${paket.hediye ? '' : adimAkisHTML}</div>
        </div>
      </div>`;

    floatVitrinEl.querySelector('#ylk-market-btn')?.addEventListener('click', () => {
      acKapa(false);
      marketYelkenAc?.();
    });
    floatVitrinEl.querySelectorAll('[data-ylk-market]').forEach(btn => btn.addEventListener('click', () => {
      acKapa(false);
      marketYelkenAc?.();
    }));
    floatVitrinEl.querySelector('#ylk-sade-btn')?.addEventListener('click', () => {
      paketTak('__sade__', 0, true);
      floatVitriniCiz();
    });
    floatVitrinEl.querySelectorAll('[data-ylk-paket]').forEach(btn => {
      const pid = btn.dataset.ylkPaket;
      btn.addEventListener('mouseenter', () => {
        if (profil?.yeniGoruldu?.('yelkenler', pid)) {
          btn.classList.remove('yeni-parilti');
          btn.querySelector('.yeni-rozet')?.remove();
        }
      });
      btn.addEventListener('click', () => {
        profil?.yeniGoruldu?.('yelkenler', pid);
        vitrinPaketId = pid;
        vitrinFloatIdx = null;
        floatVitriniCiz();
      });
    });
    floatVitrinEl.querySelectorAll('[data-ylk-fl]').forEach(btn => btn.addEventListener('click', () => {
      vitrinFloatIdx = Number(btn.dataset.ylkFl);
      floatVitriniCiz();
    }));
    floatVitrinEl.querySelector('#ylk-aks-btn')?.addEventListener('click', () => {
      if (secTakiliMi) return;
      paketTak(paket.id, secIdx, true);
      floatVitriniCiz();
    });
  }

  // ---- 3 Renkli Ana Elit Gemi Gövde Boyası Sekmesi (Yalnızca ELİT GEMİ için!) ----
  let boyaPortreTm = 0;
  function elitVarsayilanBoyaAl() {
    const elitModel = GEMI_MODELLERI.find(m => m.id === 'elit_gemi' || m.anaElit);
    const baz = elitModel?.boya || elitModel?.armaDna?.boya || {
      id: 'obsidyen_kor', ad: 'Obsidyen & Kor', bitis: 'zirhli',
      govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d'
    };
    return {
      bitis: baz.bitis || 'zirhli',
      govde: baz.govde || '#141214',
      guverte: baz.guverte || '#241a18',
      serit: baz.serit || '#d65a28',
      susleme: baz.susleme || baz.serit || '#ff8a48',
      direk: baz.direk || '#0e0c0d'
    };
  }

  function govdeBoyasiCiz() {
    if (!govdeBoyaEl) return;
    const aktifModelId = profil?.veri?.gemiModeli || 'korvet';
    const aktifModel = GEMI_MODELLERI.find(m => m.id === aktifModelId);
    const ozelTasarimAktif = !!(aktifModel && (aktifModel.koleksiyon || aktifModel.kuzeyOzel));
    const boyaAcik = govdeBoyanabilirMi(aktifModel || aktifModelId);
    const elitSahip = (profil?.veri?.sahipGemiler || []).some(id => govdeBoyanabilirMi(id));
    const vars = ozelTasarimAktif
      ? { ...elitVarsayilanBoyaAl(), ...(aktifModel.boya || aktifModel.armaDna?.boya || {}) }
      : elitVarsayilanBoyaAl();
    const mevcut = ozelTasarimAktif
      ? vars
      : { ...vars, ...(profil?.veri?.elitGovdeBoya || {}) };
    const bitis = mevcut.bitis || 'zirhli';
    const bitisAd = bitis === 'lake' ? 'Parlak Lake' : bitis === 'zirhli' ? 'Zırhlı Metalik' : 'Eskitme Ahşap';

    const kilitBanner = ozelTasarimAktif
      ? `<div class="egb-kilit">🔒 <b>${aktifModel.ad}</b> özel tasarım bir gemidir; özgün gövde rengi sabittir ve değiştirilemez. 3 Renkli Gövde Boyama yalnızca <b>Ana ELİT GEMİ</b> için açıktır.</div>`
      : !GEMI_MODELLERI.some(govdeBoyanabilirMi)
        ? `<div class="egb-kilit">🔒 Gemilerin gövde rengi kendi tasarımının parçasıdır; şu an boyanabilen gemi yok.</div>`
      : !boyaAcik
        ? `<div class="egb-kilit">👑 3 Renkli Gövde Boyama yalnızca <b>Ana ELİT GEMİ</b> için geçerlidir.${elitSahip ? ' Tersane → Gemiler sekmesinden Ana ELİT GEMİ\'yi kuşanarak boyamayı açabilirsin.' : ' Önce Tersane → Gemiler sekmesinden Ana ELİT GEMİ satın alıp kuşanmalısın.'}</div>`
        : '';

    if (!boyaAcik) {
      govdeBoyaEl.innerHTML = `
        <div class="egb-baslik">
          <b>✨ Yüzey Bitişi &amp; 3 Renkli Ana Elit Gemi Gövde Boyası</b>
          <small id="egb-bitis-etiket">${ozelTasarimAktif ? 'Kapalı · Özel Tasarım' : GEMI_MODELLERI.some(govdeBoyanabilirMi) ? 'Sahip Değilsin' : 'Kapalı'}</small>
        </div>
        ${kilitBanner}`;
      return;
    }

    govdeBoyaEl.innerHTML = `
      <div class="egb-baslik">
        <b>✨ Yüzey Bitişi &amp; 3 Renkli Ana Elit Gemi Gövde Boyası</b>
        <small id="egb-bitis-etiket">${bitisAd}</small>
      </div>
      <div class="egb-bitis-bar">
        <button type="button" class="egb-bitis-btn${bitis === 'eskitme' ? ' aktif' : ''}" data-egb-bitis="eskitme">Eskitme Ahşap</button>
        <button type="button" class="egb-bitis-btn${bitis === 'lake' ? ' aktif' : ''}" data-egb-bitis="lake">Parlak Lake</button>
        <button type="button" class="egb-bitis-btn${bitis === 'zirhli' ? ' aktif' : ''}" data-egb-bitis="zirhli">Zırhlı Metalik</button>
      </div>
      <div class="egb-renk-grid">
        <label class="egb-renk-kutu">
          <span>Gövde</span>
          <input type="color" id="egb-c-govde" value="${mevcut.govde}">
          <small id="egb-h-govde">${mevcut.govde.toUpperCase()}</small>
        </label>
        <label class="egb-renk-kutu">
          <span>Güverte</span>
          <input type="color" id="egb-c-guverte" value="${mevcut.guverte}">
          <small id="egb-h-guverte">${mevcut.guverte.toUpperCase()}</small>
        </label>
        <label class="egb-renk-kutu">
          <span>Şerit &amp; Altın</span>
          <input type="color" id="egb-c-serit" value="${mevcut.serit}">
          <small id="egb-h-serit">${mevcut.serit.toUpperCase()}</small>
        </label>
      </div>
      <div class="egb-alt">
        <span>🎨 Renk seçerken Ana ELİT GEMİ gövdesi 3D olarak anında boyanır ve otomatik kaydedilir.</span>
        <button type="button" class="egb-sifirla" id="egb-sifirla">↺ Varsayılana Dön</button>
      </div>`;

    const uygulaElitBoya = (yeniBoya, portreAninda = false) => {
      const temiz = {
        id: 'elit_ozel',
        ad: 'Özel Elit Boya',
        bitis: yeniBoya.bitis || 'zirhli',
        govde: yeniBoya.govde || vars.govde,
        guverte: yeniBoya.guverte || vars.guverte,
        serit: yeniBoya.serit || vars.serit,
        susleme: yeniBoya.serit || vars.susleme,
        direk: vars.direk || '#0e0c0d'
      };
      if (profil?.veri) {
        profil.veri.elitGovdeBoya = temiz;
        profil.kaydet?.();
      }
      govdeTakildi(temiz, true);
      clearTimeout(boyaPortreTm);
      if (portreAninda) portreGuncelle?.();
      else boyaPortreTm = setTimeout(() => portreGuncelle?.(), 110);
    };

    govdeBoyaEl.querySelectorAll('[data-egb-bitis]').forEach(btn => btn.addEventListener('click', () => {
      const b = btn.dataset.egbBitis;
      const guncel = { ...vars, ...(profil?.veri?.elitGovdeBoya || {}), bitis: b };
      uygulaElitBoya(guncel, true);
      govdeBoyasiCiz();
    }));

    const baglaRenk = (inpId, hexId, alan) => {
      const inp = govdeBoyaEl.querySelector('#' + inpId);
      const hex = govdeBoyaEl.querySelector('#' + hexId);
      inp?.addEventListener('input', () => {
        if (hex) hex.textContent = inp.value.toUpperCase();
        const guncel = { ...vars, ...(profil?.veri?.elitGovdeBoya || {}), [alan]: inp.value };
        if (alan === 'serit') guncel.susleme = inp.value;
        uygulaElitBoya(guncel, false);
      });
    };
    baglaRenk('egb-c-govde', 'egb-h-govde', 'govde');
    baglaRenk('egb-c-guverte', 'egb-h-guverte', 'guverte');
    baglaRenk('egb-c-serit', 'egb-h-serit', 'serit');

    govdeBoyaEl.querySelector('#egb-sifirla')?.addEventListener('click', () => {
      if (profil?.veri) {
        profil.veri.elitGovdeBoya = null;
        profil.kaydet?.();
      }
      govdeTakildi({ ...vars, id: 'obsidyen_kor', ad: 'Obsidyen & Kor' }, false);
      govdeBoyasiCiz();
    });
  }

  function gullelerCiz() {
    if (!gulleAlanEl) return;
    const c = profil?.veri?.cephane || {};
    const aktif = gecerliGulle(aktifMuhimmatAl?.());
    // Yalnızca sahip olunan (stok > 0) gülleler sergilenir.
    const kartlar = [
      { id: 'demir', ad: 'Demir Gülle', stok: c.demir || 0, img: demirGulleImg },
      { id: 'kar', ad: 'Kar Güllesi', stok: c.kar || 0, img: karGulleImg, yildiz: true },
      { id: 'kor', ad: 'Kor Güllesi', stok: c.kor || 0, img: korGulleImg, yildiz: true },
      { id: 'firtina', ad: 'Fırtına Çağıran', stok: c.firtina || 0, img: firtinaGulleImg, yildiz: true },
      { id: 'havai', ad: 'Havai Fişek Güllesi', stok: c.havai || 0, img: havaiGulleImg, yildiz: true }
    ].filter(k => k.stok > 0);
    gulleAlanEl.innerHTML = `
      <div class="env-bolum-ad">Gülleler</div>
      ${kartlar.length
        ? `<div class="eg-liste">
            ${kartlar.map(k => {
              const secili = aktif === k.id;
              return `<div class="eg-satir${secili ? ' aktif' : ''}" data-env-muh="${k.id}">
                <div class="eg-kart-ikon"><img src="${k.img}" alt="${k.ad}" draggable="false"></div>
                <div class="eg-ad">${k.ad}${k.yildiz ? ' <span class="m3-elit-yildiz" title="Elit Gülle">★</span>' : ''}</div>
                <div class="eg-stok">${k.stok.toLocaleString('tr-TR')}</div>
                <button type="button" class="eg-btn${secili ? ' secili' : ''}" data-env-muh="${k.id}">${secili ? '✓ Aktif' : 'Seç'}</button>
              </div>`;
            }).join('')}
          </div>`
        : `<div class="top-canta-bos">Cephanelikte sahip olduğun gülle yok.</div>`}`;
    gulleAlanEl.querySelectorAll('button[data-env-muh]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tur = btn.dataset.envMuh;
        muhimmatSec?.(tur);
        gullelerCiz();
      });
    });
  }

  function guverteSekmeCiz() {
    if (!guverteAlanEl || !profil) return;
    const v = profil.veri;
    const guv = guverteBonusHesapla(v.guverteler);
    const canlar = guverteCanlariDuzelt(guv.duzeltilmis, v.guverteCanlar);
    // Yalnızca sahip olunan güverteler sergilenir (satın alınmamış boş yuvalar gösterilmez).
    const sahipGuverteler = [];
    guv.duzeltilmis.forEach((sv, idx) => {
      if (sv < 1) return;
      const kad = GUVERTE_KADEMELER.find(k => k.sv === sv);
      if (!kad) return;
      const maxCan = kad.dayaniklilik || GUVERTE_DAYANIKLILIK[sv] || 20;
      const can = canlar[idx] || maxCan;
      const tamir = profil.guverteTamirFiyati?.(idx) || { gerekli: false, fiyat: 0, para: kad.para };
      sahipGuverteler.push({ idx, sv, kad, maxCan, can, tamir });
    });

    const tumTamir = profil.tumGuverteleriTamirFiyati?.() || { gerekli: false, adet: 0, altin: 0, inci: 0 };
    const tumTamirYetersiz = tumTamir.gerekli && (
      (tumTamir.altin > 0 && (v.altin || 0) < tumTamir.altin) ||
      (tumTamir.inci > 0 && (v.inci || 0) < tumTamir.inci)
    );
    const tumTamirBedelParcalar = [];
    if (tumTamir.altin > 0) tumTamirBedelParcalar.push(paraMetinHTML(tumTamir.altin, 'altin', { boyut: 13 }));
    if (tumTamir.inci > 0) tumTamirBedelParcalar.push(paraMetinHTML(tumTamir.inci, 'inci', { boyut: 13 }));

    const ozetMetin = sahipGuverteler.length
      ? `<b>Takılı Güverteler (${sahipGuverteler.length}/${GUVERTE_SAYISI}):</b> Borda +${guv.solEk}/+${guv.sagEk} · Can +%${guv.hpYuzde} · Hız +%${guv.hizYuzde} · Hasar Önleme +%${guv.hasarEngel}`
      : `<b>Takılı Güverte Yok</b> · Sahip olduğun güverteler burada sergilenir.`;

    const tumTamirBtnHTML = tumTamir.gerekli
      ? `<button type="button" class="env-guv-btn tamir" data-guv-tamir-tumu="1" ${tumTamirYetersiz ? 'disabled' : ''}>🔧 Tümünü Tamir Et · ${tumTamirBedelParcalar.join(' + ')}</button>`
      : '';

    const icerikHTML = sahipGuverteler.length
      ? `<div class="env-guv-grid">
          ${sahipGuverteler.map(g => {
            const yuzde = g.maxCan > 0 ? Math.round((g.can / g.maxCan) * 100) : 100;
            const kritik = g.can <= 5;
            const img = g.sv === 2 ? guverteInciImg : guverteAhsapImg;
            const yetersiz = g.tamir.gerekli && (g.tamir.para === 'inci' ? (v.inci || 0) < g.tamir.fiyat : (v.altin || 0) < g.tamir.fiyat);
            const aksHTML = g.tamir.gerekli
              ? `<button type="button" class="env-guv-tamir-btn${g.tamir.para === 'inci' ? ' inci' : ''}" data-guv-tamir="${g.idx}" ${yetersiz ? 'disabled' : ''}>🔧 Tamir Et · ${paraMetinHTML(g.tamir.fiyat, g.tamir.para, { boyut: 12 })}</button>`
              : `<span class="g-tam">✓ Dayanıklılık Tam</span>`;
            return `<div class="env-guv-slot dolu${g.sv === 2 ? ' inci' : ''}" data-guv-hover="${g.sv}" data-guv-can="${g.can}">
              <span class="g-no">${g.idx + 1}. GÜVERTE</span>
              <img src="${img}" alt="${g.kad.ad}" draggable="false">
              <span class="g-ad">${g.kad.ad}</span>
              <span class="g-st">Borda +${g.kad.solEk} · Can +%${g.kad.hpYuzde}</span>
              <div class="g-bar"><i style="width:${yuzde}%"${kritik ? ' class="kritik"' : ''}></i></div>
              <span class="g-no${kritik ? ' kritik' : ''}">Dayanıklılık: ${g.can}/${g.maxCan}</span>
              ${aksHTML}
            </div>`;
          }).join('')}
        </div>`
      : `<div class="top-canta-bos">Henüz sahip olduğun bir güverte yok. <b>Market → Güverteler</b> sekmesinden güverte satın alabilirsin.</div>`;

    guverteAlanEl.innerHTML = `
      <div class="env-guv-ozet">
        <div>${ozetMetin}</div>
        <div class="env-guv-aks">
          ${tumTamirBtnHTML}
          <button type="button" class="env-guv-btn" data-guv-market="1">Market → Güverteler</button>
        </div>
      </div>
      ${icerikHTML}`;

    guverteAlanEl.querySelector('[data-guv-market]')?.addEventListener('click', () => {
      acKapa(false);
      marketGuverteAc?.();
    });
    guverteAlanEl.querySelector('[data-guv-tamir-tumu]')?.addEventListener('click', () => {
      if (typeof limandaMi === 'function' && !limandaMi()) {
        ganimetBildir?.('⚓ Güverte tamiri yalnızca güvenli limanda yapılabilir!', '#ffd27a');
        return;
      }
      const sonuc = profil.tumGuverteleriTamirEt?.();
      if (!sonuc?.ok) { ganimetBildir?.(sonuc?.hata || 'Tamir edilemedi.', '#ff7866'); return; }
      tooltipGizle();
      sesDusen?.();
      ekonomiGuncelle?.();
      ganimetBildir?.(`🔧 ${sonuc.adet} güverte tamamen tamir edildi!`, '#8ef0ba');
      guverteSekmeCiz();
    });
    guverteAlanEl.querySelectorAll('[data-guv-tamir]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (typeof limandaMi === 'function' && !limandaMi()) {
          ganimetBildir?.('⚓ Güverte tamiri yalnızca güvenli limanda yapılabilir!', '#ffd27a');
          return;
        }
        const slotIdx = Number(btn.dataset.guvTamir);
        const sonuc = profil.guverteTamirEt?.(slotIdx);
        if (!sonuc?.ok) { ganimetBildir?.(sonuc?.hata || 'Tamir edilemedi.', '#ff7866'); return; }
        tooltipGizle();
        sesDusen?.();
        ekonomiGuncelle?.();
        ganimetBildir?.(`🔧 ${slotIdx + 1}. ${sonuc.kademe.ad} tamir edildi!`, sonuc.para === 'inci' ? '#8ceeff' : '#8ef0ba');
        guverteSekmeCiz();
      });
    });
    guverteAlanEl.querySelectorAll('[data-guv-hover]').forEach(el => {
      const hSv = Number(el.dataset.guvHover);
      const hCan = el.dataset.guvCan ? Number(el.dataset.guvCan) : null;
      el.addEventListener('mouseenter', e => guverteTooltipGoster(hSv, e, hCan));
      el.addEventListener('mousemove', e => guverteTooltipGoster(hSv, e, hCan));
      el.addEventListener('mouseleave', tooltipGizle);
    });
  }

  let ilkCizildi = false;
  function rozetGuncelle() {
    if (yeniRozet) {
      yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis);
      yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none';
    }
  }

  function ciz() {
    if (!acik && ilkCizildi) {
      rozetGuncelle();
      return;
    }
    ilkCizildi = true;
    yuvalariCiz();
    if (aktifFiltre === 'gemi_profil') aktifFiltre = 'top';
    const gemiProfilMod = false;
    const guverteMod = aktifFiltre === 'guverte';
    const yelkenMod = aktifFiltre === 'yelken' || aktifFiltre === 'floatvitrin';
    const topMod = aktifFiltre === 'top';
    const gulleMod = aktifFiltre === 'gulle';
    const govdeMod = aktifFiltre === 'govde';
    panel?.classList.toggle('gemi-profil-mod', gemiProfilMod);
    if (gemiProfilEl) gemiProfilEl.classList.toggle('acik', gemiProfilMod);
    if (guverteAlanEl) guverteAlanEl.classList.toggle('acik', guverteMod);
    // Topların yerleşim şeması YALNIZCA "Toplar" sekmesinde gösterilir!
    if (kusbakisiAlanEl) kusbakisiAlanEl.style.display = topMod ? '' : 'none';
    if (altTepsiEl) altTepsiEl.style.display = topMod ? '' : 'none';
    if (floatVitrinEl) floatVitrinEl.classList.toggle('acik', yelkenMod);
    if (gulleAlanEl) gulleAlanEl.classList.toggle('acik', gulleMod);
    if (govdeBoyaEl) govdeBoyaEl.classList.toggle('acik', govdeMod);
    if (izgara) izgara.style.display = topMod ? 'flex' : 'none';
    if (gemiProfilMod) {
      if (acik) gemiProfilSekmeCiz(gemiProfilEl, { profil, onDegisti: () => kartDegisti?.(), onKazanAc: kazanAc ? () => { acKapa(false); kazanAc(); } : null });
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    if (guverteMod) {
      if (acik) guverteSekmeCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    if (yelkenMod) {
      if (acik) floatVitriniCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    if (gulleMod) {
      if (acik) gullelerCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    if (govdeMod) {
      if (acik) govdeBoyasiCiz();
      if (yeniRozet) { yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis); yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none'; }
      return;
    }
    izgara.innerHTML = '';
    const cantaIstifler = toplariIstifle(kutular);
    const toplamYedek = cantaIstifler.reduce((t, g) => t + g.adet, 0);

    let tepsiBas = altTepsiEl?.querySelector('.canta-tepsi-bas');
    if (altTepsiEl && !tepsiBas) {
      tepsiBas = document.createElement('div');
      tepsiBas.className = 'canta-tepsi-bas';
      altTepsiEl.insertBefore(tepsiBas, izgara);
    }
    if (tepsiBas) {
      tepsiBas.innerHTML = `<b>Çanta Deposu</b><span class="borda-kapasite">${toplamYedek} Top</span>`;
    }

    if (!cantaIstifler.length) {
      izgara.innerHTML = `<div class="top-canta-bos">Çantada bekleyen yedek top yok. <b>Tersane → Toplar</b> sekmesinden top alabilir veya bordadaki toplara sağ tıklayıp çıkarabilirsin.</div>`;
    } else {
      cantaIstifler.forEach(istif => {
        izgara.appendChild(topIstifKutuKur(istif, { kaynak: 'canta' }));
      });
    }
    if (altTepsiEl && !altTepsiEl.dataset.dropBagli) {
      altTepsiEl.dataset.dropBagli = '1';
      altTepsiEl.addEventListener('dragover', e => {
        if (suruklenen?.kaynak === 'borda') { e.preventDefault(); altTepsiEl.classList.add('hedef-ustu'); }
      });
      altTepsiEl.addEventListener('dragleave', e => {
        if (!altTepsiEl.contains(e.relatedTarget)) altTepsiEl.classList.remove('hedef-ustu');
      });
      altTepsiEl.addEventListener('drop', e => {
        e.preventDefault(); altTepsiEl.classList.remove('hedef-ustu');
        const srk = suruklenen;
        suruklenen = null;
        if (srk?.kaynak !== 'borda') return;
        const maxAktar = srk.adet || 1;
        if (maxAktar <= 1 || e.shiftKey) {
          istifBordaCikar(srk.grup, srk.anahtar, maxAktar);
        } else {
          miktarSeciciAc({
            esya: srk.esya,
            baslik: `${bordaAdKisa(srk.grup)} → Çanta`,
            maxAdet: maxAktar,
            onayla: n => istifBordaCikar(srk.grup, srk.anahtar, n)
          });
        }
      });
    }
    if (yeniRozet) {
      yeniRozet.textContent = okunmamis > 9 ? '9+' : String(okunmamis);
      yeniRozet.style.display = okunmamis > 0 ? 'flex' : 'none';
    }
  }

  // Gövde & Zıpkın tekli yuvalarına sürükle-bırak
  [[slotGovde, 'govde'], [slotZipkin, 'zipkin']].forEach(([el, tip]) => {
    if (!el) return;
    el.addEventListener('dragover', e => { if (suruklenen?.kaynak === 'canta' && suruklenen.esya?.tip === tip) { e.preventDefault(); el.classList.add('hedef-ustu'); } });
    el.addEventListener('dragleave', () => el.classList.remove('hedef-ustu'));
    el.addEventListener('drop', e => {
      e.preventDefault(); el.classList.remove('hedef-ustu');
      if (suruklenen?.kaynak === 'canta') yuvayaTak(suruklenen.idx, tip, 0);
      suruklenen = null;
    });
    el.addEventListener('mouseenter', e => tooltipGoster(takili[tip], e));
    el.addEventListener('mousemove', e => tooltipGoster(takili[tip], e));
    el.addEventListener('mouseleave', tooltipGizle);
  });

  // 3D vitrin üzerine bırakma (otomatik uygun boş yuvalara takar!)
  [vitrin, canvasEl].filter(Boolean).forEach(hedefAlan => {
    hedefAlan.addEventListener('dragover', e => { if (suruklenen?.kaynak === 'canta') { e.preventDefault(); vitrin?.classList.add('hedef-ustu'); } });
    hedefAlan.addEventListener('dragleave', () => vitrin?.classList.remove('hedef-ustu'));
    hedefAlan.addEventListener('drop', e => {
      if (suruklenen?.kaynak !== 'canta') return;
      e.preventDefault(); vitrin?.classList.remove('hedef-ustu', 'hedef-hazir');
      const srk = suruklenen;
      suruklenen = null;
      if (srk.anahtar) {
        const bos = toplamBosBordaSlot();
        if (bos <= 0) { ganimetBildir('Tüm borda yuvaları dolu!', '#ff9b7a'); return; }
        const maxAktar = Math.min(srk.adet || 1, bos);
        if (maxAktar <= 1 || e.shiftKey) istifOtomatikTak(srk.anahtar, maxAktar);
        else miktarSeciciAc({ esya: srk.esya, baslik: 'Çanta → Açık Bordalar', maxAdet: maxAktar, onayla: n => istifOtomatikTak(srk.anahtar, n) });
      } else if (typeof srk.idx === 'number') {
        otomatikTak(srk.idx);
      }
    });
  });

  sekmeler.forEach(btn => btn.addEventListener('click', () => {
    aktifFiltre = btn.dataset.filtre;
    sekmeler.forEach(b => b.classList.toggle('aktif', b === btn));
    ciz();
  }));

  function acKapa(zorla) {
    acik = typeof zorla === 'boolean' ? zorla : !acik;
    panel.classList.toggle('acik', acik);
    document.getElementById('um-depo')?.classList.toggle('aktif', acik);
    if (acik) { okunmamis = 0; ciz(); portreGuncelle?.(); }
    else { tooltipGizle(); aktarModalKapat(); }
  }
  kapatBtn.addEventListener('click', () => acKapa(false));

  function esyaEkle(yeni, sessiz = false) {
    if (!yeni) return false;
    const temiz = govdeTamamla(yeni);
    const bos = temiz.tip === 'top' ? cantaBosSlotAl() : kutular.findIndex(x => !x);
    if (bos === -1) {
      if (!sessiz) ganimetBildir('Envanter dolu! Liman Tersanesinde [F] satabilir veya birleştirebilirsin.');
      return false;
    }
    kutular[bos] = temiz;
    koleksiyonAcEsya(temiz); koleksiyonKaydet();
    if (temiz.tip === 'top') profil?.yeniIsaretle?.('toplar', topIstifAnahtari(temiz));
    else if (temiz.tip === 'yelken') profil?.yeniIsaretle?.('yelkenler', temiz.paketId || temiz.gorselId || temiz.id);
    if (!acik) okunmamis++;
    kaydet(); ciz();
    if (!sessiz && temiz.tip !== 'top') {
      sesDusen();
      let metin = `Alındı: ${temiz.ad}`, renk = temiz.renkKod || '#ffd885';
      if (temiz.tip === 'yelken') { const k = floatKademe(temiz.float); metin = `Yelken: ${temiz.ad} · %${k.yuzde} (${k.ad})`; renk = k.renk; }
      ganimetBildir(metin, renk);
    }
    return true;
  }

  function topluEsyaEkle(esyalar, sessiz = true) {
    if (!Array.isArray(esyalar) || esyalar.length === 0) return 0;
    let eklenen = 0;
    for (const yeni of esyalar) {
      if (!yeni) continue;
      const temiz = govdeTamamla(yeni);
      const bos = temiz.tip === 'top' ? cantaBosSlotAl() : kutular.findIndex(x => !x);
      if (bos === -1) break;
      kutular[bos] = temiz;
      koleksiyonAcEsya(temiz);
      if (temiz.tip === 'top') profil?.yeniIsaretle?.('toplar', topIstifAnahtari(temiz));
      else if (temiz.tip === 'yelken') profil?.yeniIsaretle?.('yelkenler', temiz.paketId || temiz.gorselId || temiz.id);
      eklenen++;
    }
    if (eklenen > 0) {
      koleksiyonKaydet();
      if (!acik) okunmamis += eklenen;
      kaydet();
      ciz();
      if (!sessiz) sesDusen?.();
    }
    return eklenen;
  }

  function topSahipSayilari() {
    const say = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
    const ekle = liste => {
      if (!Array.isArray(liste)) return;
      for (let i = 0; i < liste.length; i++) {
        const t = liste[i];
        if (!t || t.tip !== 'top') continue;
        const oTip = ozelTopTipiAl(t);
        if (oTip) {
          const ot = ozelTopBul(oTip);
          if (ot) say[ot.kademeSv] = (say[ot.kademeSv] || 0) + 1;
        } else {
          const sv = (t.para === 'inci' || (t.sv || 1) >= 3) ? 3 : (t.sv || 1) === 2 ? 2 : 1;
          say[sv] = (say[sv] || 0) + 1;
        }
      }
    };
    ekle(takili.solToplar);
    ekle(takili.onToplar);
    ekle(takili.sagToplar);
    ekle(kutular);
    return say;
  }

  function esyaCikar(idx) {
    const e = kutular[idx]; if (!e) return null;
    kutular[idx] = null; kaydet(); ciz(); return e;
  }

  function yelkenBirlestir(indeksler) {
    if (!Array.isArray(indeksler) || indeksler.length !== 5) return null;
    const secilen = indeksler.map(i => kutular[i]);
    if (secilen.some(e => !e || e.tip !== 'yelken')) return null;
    const ortFloat = secilen.reduce((t, e) => t + (e.float ?? .5), 0) / 5;
    const maxSv = Math.min(2, Math.max(...secilen.map(e => e.sv || 1)) + (Math.random() < .35 ? 1 : 0));
    const yeniFloat = Math.max(.008, Math.min(.95, ortFloat * (.32 + Math.random() * .26)));
    const seri = YELKEN_SERILERI[Math.floor(Math.random() * YELKEN_SERILERI.length)];
    indeksler.forEach(i => { kutular[i] = null; });
    const yeni = yelkenOlustur(seri.id, yeniFloat, Math.floor(Math.random() * 999) + 1, maxSv);
    esyaEkle(yeni, true);
    const k = floatKademe(yeni.float);
    ganimetBildir(`Trade-Up! ${yeni.ad} (${yeni.etiket}) · %${k.yuzde} (${k.ad})`, k.renk);
    sesDusen();
    return yeni;
  }

  yukle();
  koleksiyonYukle();
  govdeTakildi(takili.govde, true);
  yelkenTakildi(anaYelkenAl(), true);
  zipkinTakildi(takili.zipkin, true);
  statlariBildir(true);
  ciz();

  // Admin Test yardımcıları: aktif geminin tüm açık top yuvalarını ve 5 yelkeni tek tıkla fulle!
  function toplariFulle(sv = 2, gelisimSv = 1, cantaDoldur = false) {
    const yeni = () => topUret(sv, null, Math.random, false, gelisimSv);
    takili.solToplar = Array.from({ length: MAX_BORDA_SLOT }, (_, i) => i < aktifKap.sol ? yeni() : null);
    takili.sagToplar = Array.from({ length: MAX_BORDA_SLOT }, (_, i) => i < aktifKap.sag ? yeni() : null);
    takili.onToplar  = Array.from({ length: MAX_ON_SLOT }, (_, i) => i < aktifKap.on ? yeni() : null);
    // Admin: çantadaki eski topları çıkarıp tüm boş yerleri aynı toplarla doldurur
    if (cantaDoldur) {
      for (let i = 0; i < kutular.length; i++) {
        if (!kutular[i] || kutular[i].tip === 'top') kutular[i] = yeni();
      }
    }
    statlariBildir(false); kaydet(); ciz();
  }
  function yelkenleriFulle(sv = 2, fl = .02) {
    takili.yelkenler = [paketYelkenUret('kizil_korsan', 0)];
    aktifGorunumYelken = takili.yelkenler[0];
    yelkenTakildi(anaYelkenAl(), false);
    statlariBildir(false); kaydet(); ciz();
  }
  function sifirlaAdmin() {
    aktifKap = { sol: 4, sag: 4, on: 2, gemiAd: 'Klasik Şalopa' };
    aktifGorunumYelken = null;
    varsayilanYukle();
    govdeTakildi(takili.govde, true);
    yelkenTakildi(anaYelkenAl(), true);
    zipkinTakildi(takili.zipkin, true);
    statlariBildir(false); kaydet(); ciz();
    portreGuncelle?.();
  }

  function floatVitrinAc(paketId = null) {
    if (paketId === 'tumu' || (paketId && OZEL_YELKEN_PAKETLERI.some(p => p.id === paketId))) {
      vitrinPaketId = paketId;
      vitrinFloatIdx = null;
      ylkFiltre = 'all';
    }
    aktifFiltre = 'yelken';
    sekmeler.forEach(b => b.classList.toggle('aktif', b.dataset.filtre === 'yelken'));
    acKapa(true);
  }

  function vitrinYenile() {
    vitrinCache = {};
    if (acik && (aktifFiltre === 'yelken' || aktifFiltre === 'floatvitrin')) floatVitriniCiz();
    else if (acik) yuvalariCiz();
  }

  function cellatYelkenTak(kusan = true) {
    if (!profil?.veri?.sahipCellatYelken) return false;
    if (!kusan) {
      return paketTak('__sade__', 0, true);
    }
    const secilen = {
      id: 'cellat_sancagi_1',
      tip: 'yelken',
      seriId: 'cellat_sancagi',
      gorselId: 'cellat_sancagi',
      paketId: 'cellat_sancagi',
      kademeIdx: 2,
      sv: 3,
      para: 'inci',
      hizYuzde: 25,
      donusYuzde: 25,
      renkKod: '#ff4a3d',
      etiket: 'Karaborsa Sancağı',
      ad: 'Cellat Sancağı · Kral Katili',
      temelRenk: '#1a0808',
      amblem: '#ff3b2f',
      amblem2: '#ffd478',
      desen: 'kurukafa',
      float: 0.04,
      tohum: 777
    };
    takili.yelkenler = [secilen];
    aktifGorunumYelken = secilen;
    yelkenTakildi(secilen, false);
    statlariBildir(true);
    kaydet();
    yuvalariCiz();
    portreGuncelle?.();
    return true;
  }

  // Gemiye takılı yelkeni kalıcı olarak değiştirir (env.takili bir kopyadır; ona yazmak kaydetmez).
  function gorunumYelkenAyarla(esya) {
    if (!esya) return;
    takili.yelkenler = [esya];
    aktifGorunumYelken = esya;
    kaydet();
  }

  // Demirci için tüm borda + çanta İnci Top seviyelerinin sayımını döndürür
  function inciTopSayilari() {
    const say = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, toplam: 0 };
    const ekle = liste => {
      if (!Array.isArray(liste)) return;
      for (let i = 0; i < liste.length; i++) {
        const t = liste[i];
        if (!t || t.tip !== 'top') continue;
        const gSv = inciTopGelisimSv(t);
        if (gSv >= 1 && gSv <= AKTIF_MAX_INCI_TOP_SV) {
          say[gSv] = (say[gSv] || 0) + 1;
          say.toplam++;
        }
      }
    };
    ekle(takili.solToplar);
    ekle(takili.onToplar);
    ekle(takili.sagToplar);
    ekle(kutular);
    return say;
  }

  // Demirci: seçili seviyedeki (kaynakSv: 1..4) İnci Topları sökmeden yerinde bir üst seviyeye yükseltir!
  function inciTopYukselt(kaynakSv, istenenAdet = 1) {
    const kSv = Math.floor(Number(kaynakSv) || 0);
    if (kSv < 1 || kSv >= AKTIF_MAX_INCI_TOP_SV) return 0;
    const hedefSayi = Math.max(1, Math.floor(Number(istenenAdet) || 1));
    let yukseltilen = 0;
    const isle = liste => {
      if (!Array.isArray(liste)) return;
      for (let i = 0; i < liste.length && yukseltilen < hedefSayi; i++) {
        const t = liste[i];
        if (!t || t.tip !== 'top') continue;
        if (inciTopGelisimSv(t) !== kSv) continue;
        liste[i] = topStatYenile({ ...t, gelisimSv: kSv + 1 });
        yukseltilen++;
      }
    };
    isle(takili.solToplar);
    isle(takili.onToplar);
    isle(takili.sagToplar);
    isle(kutular);
    if (yukseltilen > 0) {
      statlariBildir(false);
      kaydet();
      ciz();
    }
    return yukseltilen;
  }

  // Demirci: seçili 4. Kademe Özel Top için tüm borda + çanta seviyelerinin sayımını döndürür
  function ozelTopSayilari(ozelTip) {
    const say = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, toplam: 0 };
    if (!ozelTip) return say;
    const ekle = liste => {
      if (!Array.isArray(liste)) return;
      for (let i = 0; i < liste.length; i++) {
        const t = liste[i];
        if (!t || t.tip !== 'top' || ozelTopTipiAl(t) !== ozelTip) continue;
        const gSv = ozelTopGelisimSv(t);
        if (gSv >= 1 && gSv <= AKTIF_MAX_OZEL_TOP_SV) {
          say[gSv] = (say[gSv] || 0) + 1;
          say.toplam++;
        }
      }
    };
    ekle(takili.solToplar);
    ekle(takili.onToplar);
    ekle(takili.sagToplar);
    ekle(kutular);
    return say;
  }

  // Demirci (3→2 Birleşim): 3× Sv.N Özel Top'u 2× Sv.(N+1) Özel Top'a dönüştürür (çanta önce, sonra takılı yuvalar!)
  function ozelTopBirlestir(ozelTip, kaynakSv, basariliIslemSayisi = 1) {
    const kSv = Math.floor(Number(kaynakSv) || 0);
    if (!ozelTopBul(ozelTip) || kSv < 1 || kSv >= AKTIF_MAX_OZEL_TOP_SV) return 0;
    const islemHedef = Math.max(1, Math.floor(Number(basariliIslemSayisi) || 1));
    let uretilen = 0;
    const listeler = [kutular, takili.solToplar, takili.onToplar, takili.sagToplar];

    for (let k = 0; k < islemHedef; k++) {
      const bulunanlar = [];
      for (const liste of listeler) {
        if (!Array.isArray(liste)) continue;
        for (let i = 0; i < liste.length && bulunanlar.length < OZEL_TOP_BIRLESIM_GIRD; i++) {
          const t = liste[i];
          if (t && t.tip === 'top' && ozelTopTipiAl(t) === ozelTip && ozelTopGelisimSv(t) === kSv) {
            bulunanlar.push({ liste, i, t });
          }
        }
        if (bulunanlar.length >= OZEL_TOP_BIRLESIM_GIRD) break;
      }
      if (bulunanlar.length < OZEL_TOP_BIRLESIM_GIRD) break;
      // İlk 2 yuvadakileri üst seviyeye döv, 3. yuvayı birleşim gereği boşalt (3 → 2)
      for (let j = 0; j < OZEL_TOP_BIRLESIM_CIKT; j++) {
        const b = bulunanlar[j];
        b.liste[b.i] = topStatYenile({ ...b.t, ozelTip, gelisimSv: kSv + 1 });
      }
      for (let j = OZEL_TOP_BIRLESIM_CIKT; j < OZEL_TOP_BIRLESIM_GIRD; j++) {
        const b = bulunanlar[j];
        b.liste[b.i] = null;
      }
      uretilen += OZEL_TOP_BIRLESIM_CIKT;
    }

    if (uretilen > 0) {
      statlariBildir(false);
      kaydet();
      ciz();
    }
    return uretilen;
  }

  function yelkenDirektTak(yelkenEsya) {
    if (!yelkenEsya || yelkenEsya.tip !== 'yelken') return false;
    takili.yelkenler = [yelkenEsya];
    koleksiyonAcEsya(yelkenEsya);
    yelkenTakildi?.(yelkenEsya, false);
    statlariBildir(false);
    portreGuncelle?.();
    kaydet();
    ciz();
    return true;
  }

  return {
    get acik() { return acik; },
    get takili() { return { ...takili, yelken: anaYelkenAl() }; },
    gorunumYelkenAyarla, yelkenDirektTak,
    get aktifKap() { return aktifKap; },
    acKapa, ciz, floatVitrinAc, paketTak, cellatYelkenTak, vitrinYenile, esyaEkle, topluEsyaEkle, esyaCikar, yelkenBirlestir,
    gemiKapasiteAyarla, fazlaToplariCantaAt, toplariFulle, yelkenleriFulle, sifirlaAdmin,
    inciTopSayilari, inciTopYukselt, ozelTopSayilari, ozelTopBirlestir, topSahipSayilari,
    tooltipGoster, guverteTooltipGoster, gemiTooltipGoster, yelkenPaketTooltipGoster, tooltipGizle,
    kutular: () => kutular
  };
}
