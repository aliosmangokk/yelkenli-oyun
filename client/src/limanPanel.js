import { aktifHaritaAl } from '../../shared/sim.js';
import {
  AKTIF_MAX_INCI_TOP_SV, AKTIF_MAX_OZEL_TOP_SV, INCI_TOP_GELISIM_TABLO, inciTopSeviyeVeri, demirciHarBilgi,
  OZEL_TOPLAR, OZEL_TOP_BIRLESIM_GIRD, OZEL_TOP_BIRLESIM_CIKT, OZEL_TOP_SV_RENK,
  ozelTopBul, ozelTopSeviyeVeri, ozelTopPasifMetin, ozelTopPasifDegerKisa
} from '../../shared/ekipman.js';
import { inciTopGorselAl, ozelTopGorselAl, INCI_TOP_RENK } from './envanter.js';
import { inciIkonHTML, ruhKristalIkonHTML } from './paraIkon.js';

// Kilitli Top Özellikleri (Sadeleştirilmiş: İnci'de yalnız İsabet artar; Özel Toplarda Taban Hasar + Pasif Özellik artar!)
const DEMIRCI_STAT_DEF = [
  { ad: 'İsabet',          f: t => `%${Number(t.isabet).toFixed(1).replace(/\.0$/, '')}` },
  { ad: 'Kritik Şansı',    f: t => `%${Number(t.kritik).toFixed(1).replace(/\.0$/, '')}` },
  { ad: 'Menzil',          f: t => `${t.menzil} m` },
  { ad: 'Kritik Hasar',    f: t => `+%${Number(t.kritikHasar).toFixed(1).replace(/\.0$/, '')}` },
  { ad: 'Doldurma Süresi', f: t => `${Number(t.dolum).toFixed(2)} sn` },
  { ad: 'Zırh Delme',      f: t => `%${Number(t.zirhDelme || 0).toFixed(1).replace(/\.0$/, '')}` }
];

// Antik-altın çizgi amblemler (kişi portresi gelene kadar kişi kartında ve bina noktasında kullanılır)
const AMBLEM = {
  demirci: `<svg class="amblem" viewBox="0 0 64 64" fill="none" stroke="#f2cf7e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 30h30c0 6-4 9-10 10v6h8v6H18v-6h8v-6c-9-1-14-5-16-10z" fill="rgba(242,207,126,.12)"/><path d="M40 30h12l-4 5h-8"/><path d="M34 8l12 12M30 18l8-8 6 6-8 8z" fill="rgba(242,207,126,.18)"/><path d="M36 22L22 36" stroke-width="3.2"/></svg>`,
  tuccar: `<svg class="amblem" viewBox="0 0 64 64" fill="none" stroke="#f2cf7e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M32 8v44M18 54h28M14 16h36"/><path d="M14 16L6 34h16zM50 16l-8 18h16z" fill="rgba(242,207,126,.14)"/><path d="M6 34c2 5 14 5 16 0M42 34c2 5 14 5 16 0"/><circle cx="32" cy="8" r="3" fill="#f2cf7e"/></svg>`,
  depo: `<svg class="amblem" viewBox="0 0 64 64" fill="none" stroke="#f2cf7e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10v38M18 22h28M12 34c3 11 10 17 20 17s17-6 20-17" fill="rgba(242,207,126,.1)"/><circle cx="32" cy="14" r="4" fill="#f2cf7e"/></svg>`,
  kazan: `<svg class="amblem" viewBox="0 0 64 64" fill="none" stroke="#f2cf7e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 26c-2 18 6 28 18 28s20-10 18-28z" fill="rgba(110,235,120,.16)"/><ellipse cx="32" cy="26" rx="18" ry="5" fill="rgba(130,255,110,.26)"/><path d="M22 54l-4 5M42 54l4 5M26 16c0-4 4-4 4-8M36 18c0-3 3-3 3-7"/></svg>`,
  gorev: `<svg class="amblem" viewBox="0 0 64 64" fill="none" stroke="#f2cf7e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 10h30c4 0 6 3 6 6v32c0 4 2 6 6 6H22c-4 0-6-2-6-6z" fill="rgba(242,207,126,.12)"/><path d="M16 10c-4 0-6 3-6 6h6M24 22h20M24 30h20M24 38h14"/></svg>`
};
// Kişi portreleri (Google Flow 4K → 720×960 webp). yuz: yuvarlak noktadaki yüz kırpması (background-position)
const PORTRE = {
  demirci: { src: '/liman-portre/demirci.webp', yuz: '50% 12%' },
  tuccar: { src: '/liman-portre/tuccar.webp', yuz: '44.5% 26%' },
  depocu: { src: '/liman-portre/depocu.webp', yuz: '45% 24%' },
  rodrigo: { src: '/yemin-ikon/amiral_rodrigo.webp', yuz: '44.5% 29%' },
  aurelia: { src: '/liman-portre/aurelia.webp', yuz: '50% 22%' },
  magnus: { src: '/liman-portre/magnus.webp', yuz: '50% 22%' },
  kazan: { src: '/liman-portre/kazan.webp', yuz: '50% 46%', boyut: '135% auto' },
  kral_katili: { src: '/liman-portre/kral_katili.webp', yuz: '50% 22%' }
};
const halkaHTML = k => {
  const p = PORTRE[k.portre];
  if (p) return `<span class="lp-halka foto" style="background-image:url(${p.src});background-position:${p.yuz};background-size:${p.boyut || '222% auto'}"></span>`;
  return `<span class="lp-halka">${AMBLEM[k.id] || ''}</span>`;
};
// Haritaya göre limandaki kişiler (x, y: liman görselindeki bina konumu, %)
const LIMAN_KISILERI = {
  map1: {
    oran: 985 / 616, tamEkran: true, // köy yakından, ekranı kaplar (pisir.js limanSahnesi)
    kisiler: [
      { id: 'gorev', ad: 'Amiral Rodrigo', is: 'Görevler', x: 50.8, y: 52.5, portre: 'rodrigo' },
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 74, y: 55, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 66.5, y: 72, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 35.5, y: 63, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 61, y: 59, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 32.2, y: 46.5, portre: 'kral_katili' }
    ]
  },
  map2: {
    oran: 968 / 336, tamEkran: true, enFazla: '115vw', // ada ekranı kaplar; enFazla: kenardaki kişiler taşmasın
    kisiler: [
      { id: 'gorev', ad: 'Magnus Eisenbart', is: 'Görevler', x: 74, y: 33, portre: 'magnus' },
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 89, y: 53, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 79, y: 61, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 43.7, y: 53, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 55, y: 51, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 17, y: 71, portre: 'kral_katili' }
    ]
  },
  map3: {
    oran: 5120 / 1956,
    kisiler: [
      { id: 'gorev', ad: 'Aurelia Marina', is: 'Görevler', x: 32, y: 23, portre: 'aurelia' },
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 74, y: 43, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 25, y: 54, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 65, y: 56, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 54, y: 46, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 81, y: 61, portre: 'kral_katili' }
    ]
  },
  cam: {
    oran: 764 / 430,
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 71, y: 38, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 37, y: 57, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 62, y: 69, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 45, y: 38, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 13, y: 74, portre: 'kral_katili' }
    ]
  },
  baharat: {
    oran: 764 / 430,
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 52, y: 38, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 74, y: 82, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 64, y: 57, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 40, y: 44, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 29, y: 58, portre: 'kral_katili' }
    ]
  },
  karayip: {
    oran: 764 / 430,
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 53, y: 33, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 60, y: 71, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 76, y: 66, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 66, y: 47, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 29, y: 34, portre: 'kral_katili' }
    ]
  },
  endulus: {
    oran: 996 / 404, tamEkran: true, enFazla: '115vw', // şehir ekranı kaplar; enFazla: kenardaki kişiler taşmasın
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 47.5, y: 33, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 38.5, y: 62, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 27, y: 56, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 60, y: 52, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 72.5, y: 71, portre: 'kral_katili' }
    ]
  },
  avustralya: {
    oran: 985 / 616, tamEkran: true, // Kızıl Yarık liman şehri; kişiler tersane, uzun rıhtım, vinç, çarşı ve fener kalesine oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 64, y: 79, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 29, y: 64, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 62, y: 32, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 45, y: 41, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 20, y: 78, portre: 'kral_katili' }
    ]
  },
  misir: {
    oran: 985 / 616, tamEkran: true, // Sütunlu Kanal Limanı; kişiler kızak tersanesi, dikilitaş rıhtımı, sütunlu avlu, kemerli ambarlar ve kanal ağzına oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 57, y: 73, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 31, y: 46, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 56, y: 34, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 64, y: 58, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 14, y: 50, portre: 'kral_katili' }
    ]
  },
  japonya: {
    oran: 985 / 616, tamEkran: true, // Su Hisarı Limanı; kişiler tersane, rıhtım, kırmızı köprü, depo önü ve hisar merdivenine oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 72, y: 80, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 38, y: 63, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 62, y: 45, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 56, y: 69, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 42, y: 31, portre: 'kral_katili' }
    ]
  },
  afrika: {
    oran: 985 / 616, tamEkran: true, // Nehir Ağzı Limanı; kişiler kızak tersanesi, iskele, rıhtım, baobab meydanı ve doğu kumsalına oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 66, y: 40, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 43, y: 62, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 54, y: 33, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 46, y: 24, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 77, y: 57, portre: 'kral_katili' }
    ]
  },
  sibirya: {
    oran: 985 / 616, tamEkran: true, // Buz Kapısı Limanı: doğal koy; kişiler kızak tersanesi, iskele, köy yolu, büyük ambar ve batı kulübelerine oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 64, y: 80, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 53.5, y: 60, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 33, y: 47, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 56, y: 44, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 27, y: 69, portre: 'kral_katili' }
    ]
  },
  kanada: {
    oran: 985 / 616, tamEkran: true, // Çağlayan Limanı; kişiler kızak tersanesi, fener iskelesi, köy yolu, büyük iskele ve batı ambarına oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 62, y: 53, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 43, y: 72, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 74, y: 43, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 79, y: 65, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 29, y: 53, portre: 'kral_katili' }
    ]
  },
  muson: {
    oran: 985 / 616, tamEkran: true, // Yüzen Pazar Limanı: köy yakından; kişiler kızak tersanesi, sağ iskele, köy yolu, büyük pazar ve sol sahil evlerine oturur
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 43, y: 40, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 63, y: 69, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 23, y: 46, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 71, y: 43, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 30, y: 74, portre: 'kral_katili' }
    ]
  },
  cin: {
    oran: 985 / 616, tamEkran: true, // köy yakından, ekranı kaplar (pisir.js limanSahnesi)
    kisiler: [
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 63.6, y: 51.8, portre: 'demirci' },
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 79, y: 71, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 27, y: 66, portre: 'kazan' },
      { id: 'tuccar', ad: 'Kervanbaşı', is: 'Ticaret · Seferler', x: 48, y: 68, portre: 'tuccar' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 33.1, y: 47.5, portre: 'kral_katili' }
    ]
  },
  ruh: {
    oran: 3037 / 1947,
    kisiler: [
      { id: 'depo', ad: 'Gemim', is: 'Toplar & Ekipman', x: 38, y: 74, portre: 'depocu' },
      { id: 'kazan', ad: 'Kara Bakır Kazanı', is: 'Ganimet · Çekiliş', x: 60, y: 72, portre: 'kazan' },
      { id: 'demirci', ad: 'Demirci', is: 'Top Yükseltme', x: 74, y: 54, portre: 'demirci' },
      { id: 'kral_katili', ad: 'Kral Katili', is: 'Karaborsa · Aranıyor', x: 50, y: 44, portre: 'kral_katili' }
    ]
  }
};
const DEMIRCI_KISI = {
  ad: 'Demirci', is: 'Top Ustası', baslik: 'Top Yükseltme & Birleştirme',
  soz: '"İnci topunu tek tek döverim; Efsanevi topları ise 3\'er 3\'er eritip 2 üst seviye topa çıkarırım. Topun örsümde asla kırılmaz!"'
};

// Liman Merkezi (tek ekran) + 🔨 Demirci kişi sayfası (solda kişi, sağda 1 → 5 gelişim yolu)
export function limanPanelKur({ marketAc,
  profil,
  env,
  tersaneAc,
  gorevAc,
  envanterAc,
  kazanAc,
  kralKatiliAc,
  ticaretAc,
  sesYukselt,
  sesSat,
  sesPanel,
  bildir,
  ekonomiGuncelle,
  kapatildi
}) {
  const overlay = document.getElementById('liman-panel-overlay');
  const bgImg = document.getElementById('lp-hero-bg');
  const armaEl = document.getElementById('lp-arma');
  const adEl = document.getElementById('lp-ad');
  const altEl = document.getElementById('lp-alt');
  const altinEl = document.getElementById('lp-altin');
  const inciEl = document.getElementById('lp-inci');
  const denizeBtn = document.getElementById('lp-denize-btn');
  const topSeciciEl = document.getElementById('lp-top-secici');
  const yolEl = document.getElementById('lp-yol');
  const statBasEl = document.getElementById('lp-stat-bas');
  const pasifKutuEl = document.getElementById('lp-pasif-kutu');
  const statIzgaraEl = document.getElementById('lp-stat-izgara');
  const aksBandEl = document.getElementById('lp-aksiyon');
  const tooltipEl = document.getElementById('lp-tooltip');
  const adaKutuEl = document.getElementById('lp-ada-kutu');
  const noktalarEl = document.getElementById('lp-noktalar');
  const altin2El = document.getElementById('lp-altin2');
  const inci2El = document.getElementById('lp-inci2');
  const ruh2El = document.getElementById('lp-ruh2');
  const geriBtn = document.getElementById('lp-geri-btn');
  const npcPortreEl = document.getElementById('lp-npc-portre');
  const npcAdEl = document.getElementById('lp-npc-ad');
  const npcIsEl = document.getElementById('lp-npc-is');
  const npcSozEl = document.getElementById('lp-npc-soz');
  const yolIzEl = document.getElementById('lp-yol-iz');
  const npcBaslikEl = document.getElementById('lp-npc-baslik');
  const vitrinEl = document.getElementById('lp-vitrin');
  let gorunum = 'merkez'; // 'merkez' | 'demirci' | 'tuccar'
  let donusBekliyor = false; // Market / Görev / Envanter kapanınca limana geri dön
  // Limandan açılan pencerenin arkasında canlı deniz değil, limanın flu görseli durur (stil: #liman-fon, v2Arayuz.css)
  const fonEl = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'liman-fon' }));
  function donusAyarla(bekle) {
    donusBekliyor = bekle;
    if (bekle) fonEl.style.setProperty('--liman-gorsel', `url("${document.getElementById('lp-hero-bg')?.src || ''}")`);
    document.body.classList.toggle('liman-fon', bekle);
  }
  let noktaHarita = '';

  let acik = false;
  let seciliTopTur = 'inci'; // 'inci' | 'kiyamet' | 'abis' | 'gazap' | 'sarapnel'
  let seciliSv = 1;
  let adetMod = '1'; // '1' | '5' | '10' | 'hepsi' (özel toplarda birleşim adedi)
  let sonAkis = null; // { tur, kaynakSv, hedefSv, adet, ts }
  let akisTemizleT = null;

  function ozelMi() {
    return seciliTopTur !== 'inci' && !!ozelTopBul(seciliTopTur);
  }

  function sayilarAl(tur = seciliTopTur) {
    if (tur !== 'inci' && ozelTopBul(tur)) {
      return env?.ozelTopSayilari?.(tur) || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, toplam: 0 };
    }
    return env?.inciTopSayilari?.() || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, toplam: 0 };
  }

  function harDegeriAl(tur, sv) {
    if (tur === 'inci') {
      if (profil?.veri && !profil.veri.demirciHar) profil.veri.demirciHar = { 1: 0, 2: 0, 3: 0, 4: 0 };
      return Math.max(0, Math.min(100, Math.round(Number(profil?.veri?.demirciHar?.[sv]) || 0)));
    }
    if (profil?.veri && !profil.veri.demirciHarOzel) profil.veri.demirciHarOzel = {};
    if (profil?.veri && !profil.veri.demirciHarOzel[tur]) profil.veri.demirciHarOzel[tur] = { 1: 0, 2: 0, 3: 0, 4: 0 };
    return Math.max(0, Math.min(100, Math.round(Number(profil?.veri?.demirciHarOzel?.[tur]?.[sv]) || 0)));
  }

  function harDegeriYaz(tur, sv, val) {
    const v = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
    if (tur === 'inci') {
      if (!profil.veri.demirciHar) profil.veri.demirciHar = { 1: 0, 2: 0, 3: 0, 4: 0 };
      profil.veri.demirciHar[sv] = v;
      return;
    }
    if (!profil.veri.demirciHarOzel) profil.veri.demirciHarOzel = {};
    if (!profil.veri.demirciHarOzel[tur]) profil.veri.demirciHarOzel[tur] = { 1: 0, 2: 0, 3: 0, 4: 0 };
    profil.veri.demirciHarOzel[tur][sv] = v;
  }

  function hesapAdet(sv, sayilar) {
    const sahip = sayilar[sv] || 0;
    const inci = profil?.veri?.inci || 0;
    const kristal = profil?.veri?.ruhKristal || 0;
    if (ozelMi()) {
      const maxIslem = Math.floor(sahip / OZEL_TOP_BIRLESIM_GIRD);
      if (sv >= AKTIF_MAX_OZEL_TOP_SV || maxIslem <= 0) return 0;
      const gv = ozelTopSeviyeVeri(seciliTopTur, sv);
      const maxInci = gv.maliyetInci > 0 ? Math.floor(inci / gv.maliyetInci) : maxIslem;
      const maxKris = gv.maliyetKristal > 0 ? Math.floor(kristal / gv.maliyetKristal) : maxIslem;
      const maxPara = Math.min(maxInci, maxKris);
      if (adetMod === 'hepsi') return Math.max(1, Math.min(maxIslem, maxPara || maxIslem));
      return Math.min(maxIslem, Number(adetMod) || 1);
    }
    if (sv >= AKTIF_MAX_INCI_TOP_SV || sahip <= 0) return 0;
    const birim = inciTopSeviyeVeri(sv + 1).maliyet;
    const maxPara = birim > 0 ? Math.floor(inci / birim) : sahip;
    if (adetMod === 'hepsi') return Math.max(1, Math.min(sahip, maxPara || sahip));
    return Math.min(sahip, Number(adetMod) || 1);
  }

  function tooltipGizle() {
    if (tooltipEl) tooltipEl.style.display = 'none';
  }

  function tooltipKonumla(ev) {
    if (!tooltipEl || tooltipEl.style.display === 'none') return;
    const w = tooltipEl.offsetWidth || 280;
    const h = tooltipEl.offsetHeight || 280;
    const x = Math.min(window.innerWidth - w - 14, ev.clientX + 16);
    const y = Math.min(window.innerHeight - h - 14, Math.max(12, ev.clientY - 24));
    tooltipEl.style.left = `${Math.max(12, x)}px`;
    tooltipEl.style.top = `${y}px`;
  }

  function tooltipGoster(sv, adet, ev) {
    if (!tooltipEl) return;
    if (ozelMi()) {
      const ot = ozelTopBul(seciliTopTur);
      const gv = ozelTopSeviyeVeri(ot.id, sv);
      const renk = ot.renkKod;
      const img = ozelTopGorselAl(ot.id);
      tooltipEl.innerHTML = `
        <div class="lp-tt-ust">
          <div class="lp-tt-kare lp-sv-c${sv}" style="border-color:${renk}"><img src="${img}" alt="${ot.ad} ${sv}. Seviye"></div>
          <div>
            <b style="color:${renk}"><span class="m3-elit-yildiz">★</span> ${ot.ad}</b>
            <span style="color:${OZEL_TOP_SV_RENK[sv] || renk}">★ Efsanevi · ${sv}. Seviye</span>
            <small>Sahip Olunan: <b>${adet}</b> Adet</small>
          </div>
        </div>
        <div class="lp-tt-pasif" style="--pc:${renk}">
          <b><span class="m3-elit-yildiz">★</span> PASİF · ${ot.pasifAd.toLocaleUpperCase('tr-TR')}</b>
          <p>${gv.pasifAciklama}</p>
        </div>
        <div class="lp-tt-liste">
          <div class="lp-tt-satir"><span>Taban Hasar</span><b style="color:#ffe28a">${gv.hasar.toFixed(2)}</b></div>
          ${DEMIRCI_STAT_DEF.map(s => `<div class="lp-tt-satir"><span>${s.ad}</span><b>${s.f(gv)}</b></div>`).join('')}
        </div>
        <div class="lp-tt-alt">
          ${sv < AKTIF_MAX_OZEL_TOP_SV
            ? `3→2 Birleşim (${sv + 1}. Sv): <b class="para-deger">${inciIkonHTML(14)}<span>${gv.maliyetInci}</span></b> + <b class="para-deger ruh">${ruhKristalIkonHTML(14)}<span>${gv.maliyetKristal}</span></b>`
            : `<b style="color:#ffe28a">★ Aktif En Yüksek Seviye (5. Sv)</b>`}
        </div>
      `;
      tooltipEl.style.display = 'block';
      tooltipKonumla(ev);
      return;
    }
    const t = inciTopSeviyeVeri(sv);
    const renk = INCI_TOP_RENK[sv] || t.renk;
    const img = inciTopGorselAl(sv);
    const sonrakiMaliyet = sv < AKTIF_MAX_INCI_TOP_SV ? inciTopSeviyeVeri(sv + 1).maliyet : 0;
    tooltipEl.innerHTML = `
      <div class="lp-tt-ust">
        <div class="lp-tt-kare lp-sv-c${sv}"><img src="${img}" alt="İnci Top ${sv}. Seviye"></div>
        <div>
          <b style="color:${renk}">İnci Top</b>
          <span style="color:${renk}">${sv}. Seviye</span>
          <small>Sahip Olunan: <b>${adet}</b> Adet</small>
        </div>
      </div>
      <div class="lp-tt-liste">
        ${DEMIRCI_STAT_DEF.map(s => `<div class="lp-tt-satir"><span>${s.ad}</span><b>${s.f(t)}</b></div>`).join('')}
      </div>
      <div class="lp-tt-alt">
        ${sv < AKTIF_MAX_INCI_TOP_SV
          ? `Sonraki Seviye (${sv + 1}. Sv): <b class="para-deger">${inciIkonHTML(15)}<span>${sonrakiMaliyet.toLocaleString('tr-TR')} İnci</span></b>`
          : `<b style="color:#ffe28a">★ Aktif En Yüksek Seviye</b>`}
      </div>
    `;
    tooltipEl.style.display = 'block';
    tooltipKonumla(ev);
  }

  function akisRozetHtml(sv) {
    if (!sonAkis || sonAkis.tur !== seciliTopTur || (Date.now() - sonAkis.ts > 1450)) return '';
    if (sv === sonAkis.hedefSv) return `<span class="lp-artis">+${sonAkis.adet}</span>`;
    if (sv === sonAkis.kaynakSv) return `<span class="lp-artis eksi">-${sonAkis.girdi || sonAkis.adet}</span>`;
    return '';
  }

  function hedefParlaSinif(sv) {
    return (sonAkis && sonAkis.tur === seciliTopTur && sv === sonAkis.hedefSv && (Date.now() - sonAkis.ts <= 1450)) ? ' hedef-parla' : '';
  }

  function noktalariCiz(hid) {
    if (!noktalarEl) return;
    if (noktaHarita !== hid) {
      noktaHarita = hid;
      const tanim = LIMAN_KISILERI[hid] || LIMAN_KISILERI.map1;
      adaKutuEl?.style.setProperty('--oran', String(tanim.oran));
      adaKutuEl?.style.setProperty('--en-fazla', tanim.enFazla || '999vw');
      overlay?.classList.toggle('tam-liman', !!tanim.tamEkran);
      noktalarEl.innerHTML = tanim.kisiler.map(k => `
        <button type="button" class="lp-nokta" data-lp-kisi="${k.id}" style="left:${k.x}%;top:${k.y}%" aria-label="${k.ad} · ${k.is}">
          ${halkaHTML(k)}
          <span class="lp-etiket">${k.ad}<small>${k.is}</small></span>
        </button>`).join('');
      noktalarEl.querySelectorAll('[data-lp-kisi]').forEach(b => b.addEventListener('click', () => kisiSec(b.dataset.lpKisi)));
    }
  }

  function gorunumAyarla(yeni) {
    gorunum = yeni;
    overlay?.classList.toggle('npc', gorunum !== 'merkez');
    overlay?.classList.toggle('npc-tuccar', gorunum === 'tuccar');
    tooltipGizle();
  }

  function kisiSayfasi(id, kisi) {
    if (npcPortreEl) npcPortreEl.innerHTML = `<img src="${PORTRE[id].src}" alt="${kisi.ad}" draggable="false">`;
    if (npcAdEl) npcAdEl.textContent = kisi.ad;
    if (npcIsEl) npcIsEl.textContent = kisi.is;
    if (npcSozEl) npcSozEl.textContent = kisi.soz;
    if (yolIzEl) yolIzEl.textContent = `Liman › ${kisi.ad}`;
    if (npcBaslikEl) npcBaslikEl.textContent = kisi.baslik;
    gorunumAyarla(id);
    sesPanel?.('panel');
    ciz();
  }

  // Mevcut bir pencereyi açar; pencere kapanınca liman ekranına geri dönülür
  function pencereAc(ac) {
    if (!ac) return;
    acKapa(false);
    donusAyarla(true);
    ac();
  }

  function kisiSec(id) {
    if (id === 'demirci') return kisiSayfasi('demirci', DEMIRCI_KISI);
    // Görev: liman kapanmaz, emir penceresi limanın üstünde açılır; kapanınca liman ekranı yerinde durur
    if (id === 'gorev') { tooltipGizle(); return gorevAc?.({ limandan: true }); }
    if (id === 'kazan') return pencereAc(kazanAc);
    if (id === 'kral_katili') return pencereAc(kralKatiliAc);
    if (id === 'tuccar') return pencereAc(ticaretAc);
    pencereAc(id === 'depo' ? envanterAc : null);
  }

  function haritaBaslikGuncelle() {
    const hid = aktifHaritaAl();
    const map2 = hid === 'map2';
    const map3 = hid === 'map3';
    const ruh = hid === 'ruh';
    const cam = hid === 'cam';
    const baharat = hid === 'baharat';
    const karayip = hid === 'karayip';
    const cin = hid === 'cin';
    const endulus = hid === 'endulus';
    const avustralya = hid === 'avustralya';
    const misir = hid === 'misir';
    const japonya = hid === 'japonya';
    const afrika = hid === 'afrika';
    const sibirya = hid === 'sibirya';
    const kanada = hid === 'kanada';
    const muson = hid === 'muson';
    overlay?.classList.toggle('ruh-liman', ruh);
    noktalariCiz(cam ? 'cam' : baharat ? 'baharat' : karayip ? 'karayip' : cin ? 'cin' : endulus ? 'endulus' : avustralya ? 'avustralya' : misir ? 'misir' : japonya ? 'japonya' : afrika ? 'afrika' : sibirya ? 'sibirya' : kanada ? 'kanada' : muson ? 'muson' : ruh ? 'ruh' : map2 ? 'map2' : map3 ? 'map3' : 'map1');
    if (bgImg) {
      const yeniSrc = cam
        ? '/cam/liman_sahne.webp'
        : baharat
        ? '/baharat/liman_sahne.webp'
        : karayip
        ? '/karayip/liman_sahne.webp'
        : cin
        ? '/cin/liman_sahne.webp'
        : endulus
        ? '/endulus/liman_sahne.webp'
        : avustralya
        ? '/avustralya/liman_sahne.webp'
        : misir
        ? '/misir/liman_sahne.webp'
        : japonya
        ? '/japonya/liman_sahne.webp'
        : afrika
        ? '/afrika/liman_sahne.webp'
        : sibirya
        ? '/sibirya/liman_sahne.webp'
        : kanada
        ? '/kanada/liman_sahne.webp'
        : muson
        ? '/muson/liman_sahne.webp'
        : ruh
        ? '/ruh-agaci-koyu/liman1_ruh_agaci_koyu.webp'
        : map2
          ? '/kuzey/liman_sahne.webp'
          : map3
            ? '/atolye_haritalar/map3/santorini_01_ana_liman_genis.webp'
            : '/amazon/liman_sahne.webp';
      if (!bgImg.src.endsWith(yeniSrc)) bgImg.src = yeniSrc;
    }
    if (armaEl) armaEl.textContent = cam ? '🏔️' : baharat ? '🌅' : karayip ? '⛈️' : cin ? '🏮' : endulus ? '🌇' : avustralya ? '🪸' : misir ? '🏺' : japonya ? '🌸' : afrika ? '🥁' : sibirya ? '🦣' : kanada ? '🍁' : muson ? '🌴' : ruh ? '🔮' : map2 ? '❄️' : map3 ? '🏛️' : '⚓';
    if (adEl) adEl.textContent = cam ? 'Niflheim Limanı' : baharat ? 'Baharat Limanı' : karayip ? 'Korsan Limanı' : cin ? 'Doğu Çin Limanı' : endulus ? 'Endülüs Limanı' : avustralya ? 'Kızıl Yarık Limanı' : misir ? 'Sütunlu Kanal Limanı' : japonya ? 'Su Hisarı Limanı' : afrika ? 'Nehir Ağzı Limanı' : sibirya ? 'Buz Kapısı Limanı' : kanada ? 'Çağlayan Limanı' : muson ? 'Yüzen Pazar Limanı' : ruh ? 'Kutsal Ağaç İskelesi' : map2 ? 'Buzul Kraliyet Limanı' : map3 ? 'Santorini Limanı' : 'Başkent Tersanesi Limanı';
    if (altEl) altEl.textContent = cam ? 'Niflheim Fiyordu Lagün İskelesi · Gemi Demirledi' : baharat ? 'Baharat Denizi Kervan İskelesi · Gemi Demirledi' : karayip ? 'Karayip Ahşap İskelesi · Gemi Demirledi' : cin ? 'Doğu Çin Koy İskelesi · Gemi Demirledi' : endulus ? 'Endülüs Kıyıları Başkent Rıhtımı · Gemi Demirledi' : avustralya ? 'Avustralya Kızıl Yarık İskelesi · Gemi Demirledi' : misir ? 'Mısır · Altın Delta Sütunlu İskelesi · Gemi Demirledi' : japonya ? 'Japonya · Kiraz Denizi Su Hisarı İskelesi · Gemi Demirledi' : afrika ? 'Batı Afrika · Baobab Kıyısı Nehir Ağzı İskelesi · Gemi Demirledi' : sibirya ? 'Sibirya · Buz Kapısı Denizi Kütük Rıhtımı · Gemi Demirledi' : kanada ? 'Kanada · Akçaağaç Kıyısı Çağlayan Rıhtımı · Gemi Demirledi' : muson ? 'Muson Adaları Yüzen Pazar İskelesi · Gemi Demirledi' : ruh ? 'Ruh Ağacı Koyu Ana İskelesi · Gemi Demirledi' : map2 ? 'Kuzey Fiyordu Ana İskelesi · Gemi Demirledi' : map3 ? 'Adalar Denizi Kaldera İskelesi · Gemi Demirledi' : 'Güvenli Başkent İskelesi · Gemi Demirledi';
  }

  function ciz() {
    if (!overlay) return;
    haritaBaslikGuncelle();
    const altin = Math.floor(profil?.veri?.altin || 0);
    const inci = Math.floor(profil?.veri?.inci || 0);
    const ruhKristal = Math.floor(profil?.veri?.ruhKristal || 0);
    if (altinEl) altinEl.textContent = altin.toLocaleString('tr-TR');
    if (inciEl) inciEl.textContent = inci.toLocaleString('tr-TR');
    if (altin2El) altin2El.textContent = altin.toLocaleString('tr-TR');
    if (inci2El) inci2El.textContent = inci.toLocaleString('tr-TR');
    if (ruh2El) ruh2El.textContent = ruhKristal.toLocaleString('tr-TR');
    if (gorunum !== 'demirci') return;

    // 0) Top Türü Seçici Çubuğu (İnci Top + 4 Efsanevi Top)
    if (topSeciciEl) {
      const turler = [
        { id: 'inci', ad: 'İnci', efsanevi: false, renk: '#68d4ee', img: inciTopGorselAl(1) },
        ...OZEL_TOPLAR.map(ot => ({ id: ot.id, ad: ot.kisaAd, efsanevi: true, renk: ot.renkKod, img: ozelTopGorselAl(ot.id) }))
      ];
      topSeciciEl.innerHTML = turler.map(t => {
        const topSay = sayilarAl(t.id).toplam || 0;
        const aktif = seciliTopTur === t.id;
        return `<button type="button" class="lp-tur-btn${aktif ? ' aktif' : ''}" data-lp-tur="${t.id}" style="--rc:${t.renk}" title="${t.ad}">
          <img src="${t.img}" alt="${t.ad}" draggable="false">
          <span class="lp-tur-ad">${t.efsanevi ? '<span class="m3-elit-yildiz">★</span> ' : ''}${t.ad}</span>
          <span class="lp-tur-sayi${topSay > 0 ? ' var' : ''}">×${topSay}</span>
        </button>`;
      }).join('');
      topSeciciEl.querySelectorAll('[data-lp-tur]').forEach(btn => {
        btn.addEventListener('click', () => {
          seciliTopTur = btn.dataset.lpTur;
          seciliSv = 1;
          adetMod = '1';
          tooltipGizle();
          ciz();
        });
      });
    }

    const ozel = ozelMi();
    const ot = ozel ? ozelTopBul(seciliTopTur) : null;
    const maxSv = ozel ? AKTIF_MAX_OZEL_TOP_SV : AKTIF_MAX_INCI_TOP_SV;
    const sayilar = sayilarAl(seciliTopTur);

    if (npcBaslikEl) {
      npcBaslikEl.innerHTML = ozel
        ? `<span class="m3-elit-yildiz">★</span> ${ot.ad} · 3→2 Birleştirme (Sv.1–5)`
        : '💎 İnci Top Yükseltme (Sv.1–5)';
    }

    // Eğer seçili seviyede top yoksa ve başka bir seviyede top varsa ilk sahip olunan seviyeyi seç
    if ((sayilar[seciliSv] || 0) <= 0 && sayilar.toplam > 0) {
      for (let i = 1; i <= maxSv; i++) {
        if ((sayilar[i] || 0) > 0) { seciliSv = i; break; }
      }
    }

    // 1) Soldan Sağa Gelişim Yolu (1 → 2 → 3 → 4 → 5)
    if (yolEl) {
      let html = '';
      for (let i = 1; i <= maxSv; i++) {
        const renk = ozel ? (OZEL_TOP_SV_RENK[i] || ot.renkKod) : (INCI_TOP_RENK[i] || inciTopSeviyeVeri(i).renk);
        const img = ozel ? ozelTopGorselAl(ot.id) : inciTopGorselAl(i);
        const n = sayilar[i] || 0;
        const yukVar = i < maxSv && (ozel ? n >= OZEL_TOP_BIRLESIM_GIRD : n > 0);
        html += `
          <div class="lp-kart${seciliSv === i ? ' secili' : ''}${hedefParlaSinif(i)}" style="--renk:${renk}" data-lp-sv="${i}">
            ${akisRozetHtml(i)}
            ${yukVar ? '<span class="lp-ok-rozet" title="Yükseltilebilir">▲</span>' : ''}
            <div class="lp-kare lp-sv-c${i}"${ozel ? ` style="border-color:${ot.renkKod}"` : ''}>
              <img src="${img}" alt="${ozel ? ot.ad : 'İnci Top'} ${i}. Seviye" draggable="false">
              <span class="lp-adet">×${n}</span>
            </div>
            <b>${ozel ? ot.kisaAd : 'İnci Top'}</b>
            <small>${i}. Seviye</small>
          </div>`;
        if (i < maxSv) {
          html += `<span class="lp-ara-ok${seciliSv === i ? ' aktif' : ''}">➜</span>`;
        }
      }
      yolEl.innerHTML = html;
      yolEl.querySelectorAll('[data-lp-sv]').forEach(kart => {
        const sv = Number(kart.dataset.lpSv);
        kart.addEventListener('click', () => {
          seciliSv = sv;
          ciz();
        });
        kart.addEventListener('mouseenter', e => tooltipGoster(sv, sayilar[sv] || 0, e));
        kart.addEventListener('mousemove', e => tooltipKonumla(e));
        kart.addEventListener('mouseleave', tooltipGizle);
      });
    }

    // 2) Seviye Karşılaştırması + AAA Pasif Özellik Gelişim Kutusu
    const sv = seciliSv;
    const maxMi = sv >= maxSv;
    const cur = ozel ? ozelTopSeviyeVeri(ot.id, sv) : inciTopSeviyeVeri(sv);
    const nxt = maxMi ? cur : (ozel ? ozelTopSeviyeVeri(ot.id, sv + 1) : inciTopSeviyeVeri(sv + 1));
    const sahip = sayilar[sv] || 0;
    const maxBirlesim = ozel ? Math.floor(sahip / OZEL_TOP_BIRLESIM_GIRD) : sahip;

    if (statBasEl) {
      statBasEl.innerHTML = `
        <b>${ozel ? `<span class="m3-elit-yildiz">★</span> ${ot.ad}` : '💎 İnci Top'} · ${sv}. Seviye ${maxMi ? '(En Yüksek Seviye)' : `→ ${sv + 1}. Seviye`}</b>
        <span>${maxMi
          ? '★ En Yüksek Seviye'
          : ozel
            ? (maxBirlesim > 0 ? `${sahip} top (${maxBirlesim} birleşim hazır · 3→2)` : `${sahip} / ${OZEL_TOP_BIRLESIM_GIRD} top gerekiyor`)
            : (sahip > 0 ? `${sahip} adet yükseltilebilir` : 'Bu seviyede topun yok')}</span>
      `;
    }

    if (pasifKutuEl) {
      if (ozel) {
        pasifKutuEl.style.display = '';
        pasifKutuEl.style.setProperty('--pc', ot.renkKod);
        const curP = ozelTopPasifDegerKisa(ot.id, sv);
        const nxtP = maxMi ? curP : ozelTopPasifDegerKisa(ot.id, sv + 1);
        pasifKutuEl.innerHTML = `
          <div class="lp-pasif-ust">
            <span class="lp-pasif-bas"><span class="m3-elit-yildiz">★</span> PASİF ÖZELLİK · ${ot.pasifAd.toLocaleUpperCase('tr-TR')}</span>
            <span class="lp-pasif-deg">
              <span class="eski">${curP}</span>
              ${maxMi ? '' : `<span class="ok">➜</span><span class="yeni">${nxtP}</span>`}
            </span>
          </div>
          <div class="lp-pasif-yazi">${maxMi ? cur.pasifAciklama : nxt.pasifAciklama}</div>
          <div class="lp-pasif-alt">
            <span>Taban Hasar: <b>${cur.hasar.toFixed(2)}</b>${maxMi ? '' : ` <span class="ok">➜</span> <b class="yeni">${nxt.hasar.toFixed(2)}</b>`}</span>
            <span class="lp-birlesim-etiket">⚒ 3× ${sv}. Sv → 2× ${Math.min(maxSv, sv + 1)}. Sv</span>
          </div>
        `;
      } else {
        pasifKutuEl.style.display = '';
        pasifKutuEl.style.setProperty('--pc', '#68d4ee');
        pasifKutuEl.innerHTML = `
          <div class="lp-pasif-ust">
            <span class="lp-pasif-bas">💎 İNCİ TOP GELİŞİMİ · SAF İSABET</span>
            <span class="lp-pasif-deg">
              <span class="eski">%${cur.isabet.toFixed(1).replace(/\.0$/, '')}</span>
              ${maxMi ? '' : `<span class="ok">➜</span><span class="yeni">%${nxt.isabet.toFixed(1).replace(/\.0$/, '')}</span>`}
            </span>
          </div>
          <div class="lp-pasif-yazi">İnci Top her seviyede yalnızca <b>İsabet</b> oranını yükseltir (%75 → %85). Menzil (150 m), Dolum (3.00 sn) ve Kritik (%20 / +%40) sabittir.</div>
        `;
      }
    }

    if (statIzgaraEl) {
      statIzgaraEl.innerHTML = DEMIRCI_STAT_DEF.map(s => {
        const eskiStr = s.f(cur);
        const yeniStr = s.f(nxt);
        const degisti = !maxMi && eskiStr !== yeniStr;
        return `
        <div class="lp-st-satir">
          <span class="ad">${s.ad}</span>
          <span class="deg">
            <span class="eski">${eskiStr}</span>
            ${degisti ? `<span class="ok">→</span><span class="yeni">${yeniStr}</span>` : ''}
          </span>
        </div>`;
      }).join('');
    }

    // 3) Alt Adet Seçici + Demirci Harı (%0–100) + Yükselt/Birleştir Butonu
    if (aksBandEl) {
      const adet = hesapAdet(sv, sayilar);
      const birimInci = maxMi ? 0 : (ozel ? cur.maliyetInci : nxt.maliyet);
      const birimKris = maxMi ? 0 : (ozel ? cur.maliyetKristal : 0);
      const tutarInci = maxMi ? 0 : adet * birimInci;
      const tutarKris = maxMi ? 0 : adet * birimKris;
      const yeter = !maxMi && adet > 0 && inci >= tutarInci && ruhKristal >= tutarKris;
      const harBilgi = demirciHarBilgi(sv);
      const mevcutHar = harDegeriAl(seciliTopTur, sv);
      const garantiMi = mevcutHar >= 100;
      const gosterSans = garantiMi ? 100 : harBilgi.sans;

      const secenekler = ozel ? ['1', '3', '5', 'hepsi'] : ['1', '5', '10', 'hepsi'];
      const adetHtml = secenekler.map(k => {
        const dis = maxMi || maxBirlesim <= 0 || (k !== 'hepsi' && k !== '1' && maxBirlesim < Number(k));
        const lbl = k === 'hepsi' ? 'Tümü' : k;
        return `<button type="button" class="lp-adet-b${adetMod === k ? ' aktif' : ''}" data-lp-adet="${k}" ${dis ? 'disabled' : ''}>${lbl}</button>`;
      }).join('');

      const harBarHtml = maxMi ? '' : `
        <div class="lp-har-kutu" style="flex-basis:100%;margin-bottom:8px;padding:7px 11px;border-radius:6px;background:rgba(28,16,8,.78);border:1px solid ${garantiMi ? '#ffbe48' : 'rgba(242,207,126,.28)'}">
          <div style="display:flex;justify-content:space-between;align-items:center;font:600 12px/1.2 -apple-system,sans-serif;color:${garantiMi ? '#ffe28a' : '#e6d6b5'};margin-bottom:5px">
            <span>🔥 Demirci Harı (${ozel ? '3 Top Kırılmaz!' : 'Top Kırılmaz'}): <b style="color:${garantiMi ? '#72ffb8' : '#ffad5c'}">%${mevcutHar} / %100</b></span>
            <span>Başarı Şansı: <b style="color:${garantiMi ? '#72ffb8' : '#ffe28a'}">%${gosterSans}${garantiMi ? ' · GARANTİ!' : ` (+%${harBilgi.harArtis} Har)`}</b></span>
          </div>
          <div style="height:7px;border-radius:999px;background:rgba(255,255,255,.10);overflow:hidden">
            <div style="height:100%;width:${mevcutHar}%;background:${garantiMi ? 'linear-gradient(90deg,#3be88c,#ffe066)' : 'linear-gradient(90deg,#d85a2a,#ffbe48)'};transition:width .25s"></div>
          </div>
        </div>`;

      const maliyetMetin = maxMi
        ? 'En Yüksek'
        : ozel
          ? `<span class="para-deger">${inciIkonHTML(15)}<span>${(tutarInci || birimInci).toLocaleString('tr-TR')}</span></span> + <span class="para-deger ruh">${ruhKristalIkonHTML(15)}<span>${(tutarKris || birimKris).toLocaleString('tr-TR')}</span></span>`
          : `<span class="para-deger">${inciIkonHTML(16)}<span>${(tutarInci || birimInci).toLocaleString('tr-TR')} İnci</span></span>`;

      aksBandEl.style.flexWrap = 'wrap';
      aksBandEl.innerHTML = `
        ${harBarHtml}
        <div class="lp-adet-grup">
          <span>${ozel ? 'Birleşim (3→2):' : 'Adet:'}</span>
          ${adetHtml}
        </div>
        <div class="lp-maliyet-sag">
          <div class="lp-maliyet-yazi">
            <small>${maxMi ? 'Durum' : (maxBirlesim > 0 ? `${adet} ${ozel ? 'birleşim işçiliği' : 'deneme maliyeti'}` : (ozel ? 'En az 3 top gerekir' : 'Geliştirme maliyeti'))}</small>
            <b class="${!maxMi && maxBirlesim > 0 && !yeter ? 'eksik' : ''}">${maliyetMetin}</b>
          </div>
          <button type="button" class="lp-yuk-btn" id="lp-yuk-btn" ${!yeter ? 'disabled' : ''}>
            ${maxMi ? '★ En Yüksek Seviye' : garantiMi ? `🔥 Garantili ${ozel ? 'Birleştir (3→2)' : `Bas (${sv + 1}. Sv)`}` : `▲ ${ozel ? `Birleştir 3→2 (%${gosterSans})` : `Döv (%${gosterSans} · ${sv + 1}. Sv)`}`}
          </button>
        </div>
      `;

      aksBandEl.querySelectorAll('[data-lp-adet]').forEach(btn => {
        btn.addEventListener('click', () => {
          adetMod = btn.dataset.lpAdet;
          ciz();
        });
      });

      aksBandEl.querySelector('#lp-yuk-btn')?.addEventListener('click', () => {
        if (sv >= maxSv) return;
        const gSay = sayilarAl(seciliTopTur);
        const gAdet = hesapAdet(sv, gSay);
        const bInci = ozel ? cur.maliyetInci : inciTopSeviyeVeri(sv + 1).maliyet;
        const bKris = ozel ? cur.maliyetKristal : 0;
        if (gAdet <= 0 || (profil?.veri?.inci || 0) < gAdet * bInci || (profil?.veri?.ruhKristal || 0) < gAdet * bKris) {
          bildir?.(ozel ? 'Yeterli top, İnci veya Ruh Kristali yok!' : 'Yeterli İnci yok!', '#ff8478');
          return;
        }
        const hb = demirciHarBilgi(sv);
        let har = harDegeriAl(seciliTopTur, sv);
        let basarili = 0, basarisiz = 0, harcananInci = 0, harcananKris = 0;
        for (let i = 0; i < gAdet; i++) {
          if ((profil.veri.inci || 0) - harcananInci < bInci) break;
          if ((profil.veri.ruhKristal || 0) - harcananKris < bKris) break;
          harcananInci += bInci;
          harcananKris += bKris;
          const gecti = har >= 100 || (Math.random() * 100 < hb.sans);
          if (gecti) {
            basarili++;
            har = 0;
          } else {
            basarisiz++;
            har = Math.min(100, har + hb.harArtis);
          }
        }
        harDegeriYaz(seciliTopTur, sv, har);
        if (harcananInci > 0) profil?.inciEkle?.(-harcananInci);
        if (harcananKris > 0) profil?.ruhKristalEkle?.(-harcananKris);

        let gercekAdet = 0;
        if (basarili > 0) {
          gercekAdet = ozel
            ? (env?.ozelTopBirlestir?.(ot.id, sv, basarili) || 0)
            : (env?.inciTopYukselt?.(sv, basarili) || 0);
        }
        profil?.kaydet?.();
        ekonomiGuncelle?.();

        if (gercekAdet > 0) {
          const girdiAdet = ozel ? basarili * OZEL_TOP_BIRLESIM_GIRD : gercekAdet;
          const ayni = sonAkis && sonAkis.tur === seciliTopTur && sonAkis.kaynakSv === sv && sonAkis.hedefSv === sv + 1 && (Date.now() - sonAkis.ts < 1400);
          sonAkis = {
            tur: seciliTopTur,
            kaynakSv: sv,
            hedefSv: sv + 1,
            adet: (ayni ? sonAkis.adet : 0) + gercekAdet,
            girdi: (ayni ? (sonAkis.girdi || sonAkis.adet) : 0) + girdiAdet,
            ts: Date.now()
          };
          clearTimeout(akisTemizleT);
          akisTemizleT = setTimeout(() => { sonAkis = null; }, 1550);
          const yeniSay = sayilarAl(seciliTopTur);
          if (ozel ? (yeniSay[sv] || 0) < OZEL_TOP_BIRLESIM_GIRD : (yeniSay[sv] || 0) === 0) seciliSv = sv + 1;
          sesYukselt?.(gercekAdet > 1 || (sv + 1) === maxSv);
          const ekNot = basarisiz > 0 ? ` (${basarisiz} deneme Har +%${har} doldurdu)` : '';
          const harcamaStr = ozel
            ? `-${harcananInci.toLocaleString('tr-TR')} İnci, -${harcananKris.toLocaleString('tr-TR')} Ruh Kristali`
            : `-${harcananInci.toLocaleString('tr-TR')} İnci`;
          bildir?.(
            ozel
              ? `▲ ${girdiAdet}× ${ot.ad} (${sv}. Sv) → ${gercekAdet}× ${sv + 1}. Seviye oldu!${ekNot} (${harcamaStr})`
              : `▲ ${gercekAdet} İnci Top → ${sv + 1}. Seviye oldu!${ekNot} (${harcamaStr})`,
            '#72ffb8'
          );
        } else {
          sesPanel?.('hata');
          const harcamaStr = ozel
            ? `-${harcananInci.toLocaleString('tr-TR')} İnci, -${harcananKris.toLocaleString('tr-TR')} Ruh Kristali`
            : `-${harcananInci.toLocaleString('tr-TR')} İnci`;
          bildir?.(`🔥 Dövme tutmadı (${ozel ? '3 topun silinmedi!' : 'top kırılmadı!'}) · Demirci Harı %${har}/100 oldu (${harcamaStr})`, '#ffad5c');
        }
        ciz();
      });
    }
  }

  let girisT = null;
  function acKapa(zorla = null, { karartma = true } = {}) {
    const hedefAcik = typeof zorla === 'boolean' ? zorla : !acik;
    if (hedefAcik === acik) {
      if (acik) ciz();
      return;
    }
    acik = hedefAcik;
    document.body.classList.toggle('liman-acik', acik);
    if (acik) gorunumAyarla('merkez');
    overlay?.classList.toggle('acik', acik);
    clearTimeout(girisT);
    overlay?.classList.remove('giris');
    if (acik && karartma) {
      void overlay?.offsetWidth; // animasyonu baştan başlat
      overlay?.classList.add('giris');
      girisT = setTimeout(() => overlay?.classList.remove('giris'), 900);
    }
    tooltipGizle();
    if (acik) {
      donusAyarla(false);
      ciz();
      sesPanel?.('panel');
    } else {
      sesPanel?.('kapat');
      kapatildi?.();
    }
  }

  denizeBtn?.addEventListener('click', () => acKapa(false));

  // Limandayken üst bardan / üst menüden açılan pencere (Market, Gemim, Yetenekler…) liman ekranının
  // arkasında kalmasın: liman kapanır, pencere açılır; pencere kapanınca limana geri dönülür.
  const ustDugmeTikla = (e) => {
    if (!acik || !e.target.closest?.('button')) return;
    if (e.target.closest('#um-gorev, #gorev-sirasi')) return; // Görevler listesi limanın üstünde açılır, liman kapanmaz
    acKapa(false);
    donusAyarla(true);
  };
  document.getElementById('ust')?.addEventListener('click', ustDugmeTikla, true);
  document.getElementById('ust-menu')?.addEventListener('click', ustDugmeTikla, true);
  geriBtn?.addEventListener('click', () => { gorunumAyarla('merkez'); sesPanel?.('kapat'); });

  // ESC: kişi sayfasından limana, limandan denize
  function geri() {
    if (!acik) return;
    if (gorunum !== 'merkez') { gorunumAyarla('merkez'); sesPanel?.('kapat'); }
    else acKapa(false);
  }

  // Market / Görev / Envanter kapanınca hâlâ limandaysak liman ekranına (karartmasız) dön
  function donusKontrol(baskaPanelAcik, limandaMi) {
    if (!donusBekliyor || baskaPanelAcik) return;
    donusAyarla(false);
    if (limandaMi) acKapa(true, { karartma: false });
  }

  return {
    get acik() { return acik; },
    acKapa,
    geri,
    // Limana geri dönmeden denizi göster (Yacumama binme anı)
    denizeCik() { donusAyarla(false); acKapa(false); },
    donusKontrol,
    ciz
  };
}
