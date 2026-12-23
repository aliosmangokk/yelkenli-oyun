// Batık İmparatorluk — Santorini 10/10 Özgün Ada + %40 Zümrüt-Safir Sabit Deniz & Kusursuz 512px Kıyı/Dalga Geçişi
// · Ana oyunun ve önceki önizlemelerin hiçbir dosyasına DOKUNMAZ!
// · Zümrüt-Safir deniz %40 oranında 1 kez fırınlanmıştır (`zumrutSabitDeniz.js`); oyun içinde ekstra render/post-process alınmaz!
// · Adaların kıyı kenarlarındaki boyalı su saçakları aktif denizin sığlık rengiyle ve 512px dantelli küçük kıyı dalgalarıyla
//   %100 sıfır dikişle birleşir; kuru kara, beyaz evler ve gemiler %100 saf gündüz kalır!
// · Santorini'deki 4 tekrar ada kaldırılıp yerine 4 yepyeni 55° ortografik Ege/Korsan temalı ada eklendi (10/10 benzersiz!).

import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, SIS } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { egeSabitDenizKur, EGE_SABIT_ARKAPLAN, firinliEgeSuDokusuAl, ADA_SAYISI } from './render/egeSabitDeniz.js';
import { zumrutSabitDenizKur, ZUMRUT_SABIT_ARKAPLAN, firinliZumrutSuDokusuAl } from './render/zumrutSabitDeniz.js';
import { efektlerKur } from './render/efektler.js';
import {
  gemiYap, dusmanGemisi, gemiPoz, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula
} from './render/gemi.js';
import { aileNpcGemisi } from './render/yaratiklar.js';
import { santoriniAtmosferKur } from './santoriniAtmosfer.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { HARITALAR } from '../../shared/haritalar.js';
import { dalga } from '../../shared/sim.js';

const HARITA_YARICAP = 600;
const MPAY = 0.60;
const MASKE_COZ = 256; // Orijinal deniz.js ağırlığında (4x daha düşük VRAM trafiği, 0 ekstra yük!)
const BLUR_DIS = 6;

// --- 1) Standart Gündüz 3D Sahne & Ana Oyunun Gerçek Efekt Motoru (`efektlerKur`) ---
const wrap = document.getElementById('wrap');
const { R, S, C: K, kameraTakip, ciz, namluIsigiYak } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

const fx = efektlerKur(S);

const oncekiCocuklar = new Set(S.children);
const mevcutDeniz = denizKur(S);
const mevcutDenizMeshleri = S.children.filter(c => !oncekiCocuklar.has(c));

const sec1FirinliDeniz = egeSabitDenizKur(S);
const sec4FirinliDeniz = zumrutSabitDenizKur(S);

// Adaların yalnızca dış yarı-saydam boyalı su saçağının denize sıfır dikişle erimesi için sığlık eşleşme tonu
// (%40 Zümrüt-Safir sığlık tonu ile birebir kalibre!)
const DENIZ_KIYI_ERIME = {
  mevcut: new THREE.Color(0.10, 0.53, 0.60),
  sec1:   new THREE.Color(0.088, 0.395, 0.475),
  sec4:   new THREE.Color(0.108, 0.468, 0.532)
};
const adaMatListesi = [];

const tamDokuCanvas = document.createElement('canvas');
tamDokuCanvas.width = 256; tamDokuCanvas.height = 256;
function bakedOnizlemeGuncelle(doku) {
  const tg = tamDokuCanvas.getContext('2d');
  const imgData = tg.createImageData(256, 256);
  const src = doku.image.data;
  for (let i = 0; i < 256 * 256; i++) {
    imgData.data[i * 4]     = src[i * 4];
    imgData.data[i * 4 + 1] = src[i * 4 + 1];
    imgData.data[i * 4 + 2] = src[i * 4 + 2];
    imgData.data[i * 4 + 3] = 255;
  }
  tg.putImageData(imgData, 0, 0);
  const kucukCanvas = document.getElementById('baked-onizleme');
  if (kucukCanvas) {
    const kg = kucukCanvas.getContext('2d');
    kg.drawImage(tamDokuCanvas, 0, 0, kucukCanvas.width, kucukCanvas.height);
  }
}

let aktifDenizTip = 'sec4';
let yanYanaMod = false;
let bolmeOrani = 0.50;

function adaKiyiErimesiSenkronla(tip) {
  const hedef = DENIZ_KIYI_ERIME[tip] || DENIZ_KIYI_ERIME.sec4;
  for (let i = 0; i < adaMatListesi.length; i++) {
    adaMatListesi[i].uniforms.uKiyiErime.value.copy(hedef);
  }
}

function tekDenizGorunurlukAyarla(tip) {
  sec1FirinliDeniz.gorunurAyarla(tip === 'sec1');
  sec4FirinliDeniz.gorunurAyarla(tip === 'sec4');
  for (const m of mevcutDenizMeshleri) m.visible = (tip === 'mevcut');
  S.background = tip === 'sec1' ? EGE_SABIT_ARKAPLAN : (tip === 'sec4' ? ZUMRUT_SABIT_ARKAPLAN : SIS);
  adaKiyiErimesiSenkronla(tip);
}

function denizModuUygula(tip) {
  aktifDenizTip = tip;
  tekDenizGorunurlukAyarla(tip);

  if (tip === 'sec1') bakedOnizlemeGuncelle(firinliEgeSuDokusuAl());
  else if (tip === 'sec4') bakedOnizlemeGuncelle(firinliZumrutSuDokusuAl());

  document.getElementById('btn-deniz-sec1')?.classList.toggle('aktif', tip === 'sec1');
  document.getElementById('btn-deniz-sec4')?.classList.toggle('aktif', tip === 'sec4');
  document.getElementById('btn-deniz-mevcut')?.classList.toggle('aktif', tip === 'mevcut');

  const sagEtiket = document.getElementById('etiket-sag');
  if (sagEtiket) {
    const ad = tip === 'sec1' ? 'Seçenek 1 (%45 Oia Ege)' : 'Seçenek 4 (%40 Zümrüt-Safir)';
    sagEtiket.textContent = `SAĞ: ${ad} ▶`;
  }
}
denizModuUygula('sec4');

document.getElementById('btn-doku-indir').onclick = () => {
  const a = document.createElement('a');
  a.download = aktifDenizTip === 'sec1'
    ? 'secenek1_oia_deniz_45_firinli_256.png'
    : 'secenek4_zumrut_safir_deniz_40_firinli_256.png';
  a.href = tamDokuCanvas.toDataURL('image/png');
  a.click();
};

// 1200×1200m sınır çizgisi
const sinirPts = [
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP)
];
S.add(new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(sinirPts),
  new THREE.LineBasicMaterial({ color: 0xffe090, transparent: true, opacity: 0.36 })
));

// --- 2) SANTORİNİ 10/10 BENZERSİZ ADA YERLEŞİMİ (%0 TEKRAR!) & MAP 1 ---
const SANTORINI_PARCALAR = [
  // 0: Ana Liman Hilal Kaldera (Katedral, Tersane Kızağı & 3 Değirmen)
  { url: '/atolye_haritalar/map3/santorini_01_ana_liman.webp?v=4k_opt', genislik: 380, x: -140, z: -315, ayna: true,  en: 4096, boy: 1800 },
  // 1: İkiz Değirmen Adacığı
  { url: '/atolye_haritalar/map3/santorini_06_ikiz_degirmen.webp?v=4k_opt', genislik: 150, x:  215, z: -380, ayna: true,  en: 3072, boy: 1793 },
  // 2: Zeytinlik Köyü, Antik Mermer Tapınak & Beyaz Deniz Feneri (Tekil!)
  { url: '/atolye_haritalar/map3/santorini_03_zeytin_koyu.webp?v=4k_opt',   genislik: 295, x:  282, z: -200, ayna: true,  en: 4096, boy: 1662 },
  // 3: Dev Yel Değirmeni Kayalığı (Tekil!)
  { url: '/atolye_haritalar/map3/santorini_04_dev_degirmen.webp?v=4k_opt',  genislik: 150, x: -395, z: -138, ayna: true,  en: 3072, boy: 1740 },
  // 4: Mavi Kubbeli Falez Manastırı & Altından Gemi Geçen Beyaz Taş Kemer Boğazı (Tekil!)
  {
    url: '/atolye_haritalar/map3/santorini_02_mavi_bogaz.webp?v=4k_opt',
    ustKatman: '/atolye_haritalar/map3/santorini_02_mavi_bogaz_kopru_ust.webp?v=4k_opt',
    gecitler: [[0.39, 0.25, 0.61, 0.52]], genislik: 315, x: 209, z: 41, ayna: true, en: 4096, boy: 1611
  },
  // 5: 8K Ustadan 4K Süper-Örneklenmiş -> Venedik-Santorini Deniz Hisarı & Bronz Topçu Burçları Adası!
  { url: '/atolye_haritalar/map3/santorini_07_deniz_hisari.webp?v=4k_opt',        genislik: 300, x: -249, z:   -9, ayna: true, en: 4096, boy: 1594 },
  // 6: Küçük Şapel & Değirmen Koyu (Tekil!)
  { url: '/atolye_haritalar/map3/santorini_05_sapel_degirmen.webp?v=4k_opt', genislik: 145, x:  -50, z:  211, ayna: true, en: 3072, boy: 1731 },
  // 7: 8K Ustadan 4K Süper-Örneklenmiş -> Korsan Deniz Mağarası, Doğal Kaya Kemeri & Kalyon Kızağı!
  { url: '/atolye_haritalar/map3/santorini_09_magara_tersane.webp?v=4k_opt',      genislik: 235, x:  267, z:  301, ayna: true, en: 4096, boy: 1565 },
  // 8: 8K Ustadan 4K Süper-Örneklenmiş -> Batık Mermer Amfitiyatro, İyon Sütunları & Kaldera Şelalesi!
  { url: '/atolye_haritalar/map3/santorini_08_batik_amfitiyatro.webp?v=4k_opt',   genislik: 280, x: -321, z:  346, ayna: true, en: 4096, boy: 1713 },
  // 9: 8K Ustadan 3K Süper-Örneklenmiş -> Antik Mermer Pharos Ateş Kulesi & Gözcü Adacığı!
  { url: '/atolye_haritalar/map3/santorini_10_ates_feneri.webp?v=4k_opt',         genislik: 150, x:   28, z:  392, ayna: true, en: 3072, boy: 1905 }
];

const MAP1_PARCALAR = HARITALAR.map1.adalar.map(([x, z], i) => {
  const g = HARITALAR.map1.adaGorsel[i];
  return {
    url: g.url,
    ustKatman: g.ustKatman || null,
    gecitler: g.gecitler || null,
    genislik: g.genislik,
    x, z,
    ayna: !!g.ayna,
    en: g.en,
    boy: g.boy
  };
});

const HARITA_PAKETLERI = {
  santorini: {
    doygunluk: 1.15,
    lagunRenk: 0x0e6e84,
    gunesRenk: 0xfff5e4,
    parcalar: SANTORINI_PARCALAR,
    otoMerkez: { x: 25, z: -205, rx: 88, rz: 54 },
    npcMerkezler: [
      { x: -38, z: -185, r: 44, w:  0.26 },
      { x:  92, z: -255, r: 48, w: -0.22 },
      { x: -135, z:  85, r: 46, w:  0.22 }
    ],
    odaklar: [
      { x:   42, z: -235, h: -2.15 }, // 0: Koy & Gemiler
      { x: -135, z: -205, h: -1.42 }, // 1: Ana Liman Kaldera
      { x:  195, z:  125, h:  1.52 }, // 2: Mavi Köprü Boğazı
      { x: -245, z:   95, h:  1.55 }, // 3: YENİ Deniz Hisarı & Topçu Burçları
      { x: -315, z:  448, h:  1.58 }, // 4: YENİ Amfitiyatro & Şelale
      { x:  255, z:  405, h:  1.62 }, // 5: YENİ Korsan Mağarası & Kalyon Enkazı
      { x:   30, z:  478, h:  1.55 }  // 6: YENİ Pharos Ateş Kulesi
    ]
  },
  map1: {
    doygunluk: 1.15,
    lagunRenk: 0x147b89,
    gunesRenk: 0xf6ead0,
    parcalar: MAP1_PARCALAR,
    otoMerkez: { x: -35, z: -255, rx: 85, rz: 52 },
    npcMerkezler: [
      { x: -95, z: -285, r: 42, w:  0.25 },
      { x:  55, z: -265, r: 48, w: -0.22 },
      { x: -20, z: -165, r: 50, w:  0.21 }
    ],
    odaklar: [
      { x:  -65, z: -275, h: -0.92 },
      { x: -153, z: -344, h: -0.92 },
      { x:  -55, z:  210, h:  1.20 },
      { x:  200, z: -250, h:  1.45 },
      { x: -345, z:   55, h:  1.55 },
      { x:  296, z:  355, h:  1.55 },
      { x:  -70, z:  495, h:  1.55 }
    ]
  }
};

// --- 3) KUSURSUZ KIYI BİRLEŞİMLİ SAF GÜNDÜZ ADA MATERYALİ ---
// Kuru kara, kayalar, kumsal ve evler %100 saf gündüz kalır;
// yalnız adanın yarı-saydam dış boyalı su saçağı (c.a < 0.94 & turkuaz su karakteri) aktif denize sıfır dikişle erir!
function safGunduzAdaMatYap(tex, cfg) {
  const kiyiRenk = (DENIZ_KIYI_ERIME[aktifDenizTip] || DENIZ_KIYI_ERIME.sec4).clone();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(cfg.lagunRenk) },
      uGunes: { value: new THREE.Color(cfg.gunesRenk) },
      uDoygun: { value: cfg.doygunluk },
      uKiyiErime: { value: kiyiRenk },
      uT: { value: 0.0 }
    },
    vertexShader: `varying vec2 vUv; varying vec2 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; uniform float uDoygun; uniform vec3 uKiyiErime; uniform float uT;
varying vec2 vUv;
varying vec2 vW;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.015) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, uDoygun);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
  col = mix(col, col * uGunes * 1.02, aydinK);

  // DOĞAL GİTGELLİ KIYI BİRLEŞİMİ: Boyalı dış su sığlığa erir; canlı dalga köpükleri kıyıya vurup geri çekilir!
  float maxC = max(col.r, max(col.g, col.b));
  float minC = min(col.r, min(col.g, col.b));
  float doygunluk = maxC - minC;
  float beyazKopuk = smoothstep(0.60, 0.84, luma) * (1.0 - smoothstep(0.08, 0.24, doygunluk));
  float suKarakter = smoothstep(0.015, 0.13, col.b - col.r) * smoothstep(-0.01, 0.09, col.g - col.r) * (1.0 - beyazKopuk);
  float yariSaydam = 1.0 - smoothstep(0.45, 0.96, c.a);
  float boyaliSu = yariSaydam * suKarakter;

  vec3 hedefSig = uKiyiErime * (0.62 + 0.58 * luma);
  col = mix(col, hedefSig, boyaliSu * 0.58);

  float faz = sin(vW.x * 0.11 + vW.y * 0.09) * 3.1 + cos(vW.x * 0.17 - vW.y * 0.14) * 2.4;
  float gitGel = sin(uT * 1.48 + faz) * 0.11 + sin(uT * 0.85 - faz * 0.7) * 0.05;
  float kiyiHatti = smoothstep(0.16, 0.52, c.a + gitGel) * (1.0 - smoothstep(0.58, 0.86, c.a + gitGel * 0.6));
  float kopukKirik = smoothstep(0.15, 0.85, 0.5 + 0.5 * sin(vW.x * 0.42 + vW.y * 0.36 + uT * 0.6) * cos(vW.x * 0.29 - vW.y * 0.48 - uT * 0.5));
  float canliKopuk = kiyiHatti * kopukKirik * smoothstep(-0.15, 0.85, sin(uT * 1.75 + faz * 1.2)) * (0.45 + 0.55 * suKarakter);
  col = mix(col, vec3(0.92, 0.965, 0.975), clamp(canliKopuk * 0.55, 0.0, 0.52));

  float aHam = clamp(c.a + gitGel * 0.45 * yariSaydam, 0.0, 1.0);
  float kenarA = smoothstep(0.03, 0.82, aHam);
  kenarA = pow(max(1e-4, kenarA), 1.0 + suKarakter * 1.45 * yariSaydam);
  kenarA = max(kenarA, smoothstep(0.14, 0.62, c.a) * beyazKopuk * 0.78);
  kenarA = max(kenarA, canliKopuk * 0.55);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  adaMatListesi.push(mat);
  return mat;
}

const texLoader = new THREE.TextureLoader();
const maskeCache = new Map();
const aktifDokular = new Set();

function adaTexYukle(url) {
  return new Promise((resolve, reject) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      aktifDokular.add(tex);
      resolve(tex);
    }, undefined, reject);
  });
}

// 512px Yüksek Çözünürlüklü Pürüzsüz Kıyı & Dalgacık Maskesi
function maskeAl(url, img, gecitler = null) {
  if (maskeCache.has(url)) return maskeCache.get(url);
  const W = MASKE_COZ;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = (px) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  // Doğal geniş sığlık + gitgelli kıyı dalga/köpük maskesi (deniz.js ile birebir 6px / 3px / 2.5px)
  const kat = [bulanikCiz(BLUR_DIS), bulanikCiz(3.0), bulanikCiz(2.5)];
  const birlesik = document.createElement('canvas');
  birlesik.width = W; birlesik.height = H;
  const bg = birlesik.getContext('2d');
  const out = bg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = kat[0].data[i * 4 + 3];
    out.data[i * 4 + 1] = kat[1].data[i * 4 + 3];
    out.data[i * 4 + 2] = kat[2].data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(birlesik);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw; kc.height = kh;
  const kg = kc.getContext('2d');
  kg.imageSmoothingQuality = 'high';
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const acikSuMu = (b > r + 10 && g > r + 6 && a < 248);
    kara[i] = (a >= 238 && !acikSuMu) ? 1 : 0;
  }
  if (Array.isArray(gecitler) && gecitler.length) {
    for (const [u0, v0, u1, v1] of gecitler) {
      const ix0 = Math.max(0, Math.floor(u0 * kw)), ix1 = Math.min(kw - 1, Math.ceil(u1 * kw));
      const iy0 = Math.max(0, Math.floor(v0 * kh)), iy1 = Math.min(kh - 1, Math.ceil(v1 * kh));
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let ix = ix0; ix <= ix1; ix++) kara[iy * kw + ix] = 0;
      }
    }
  }
  const sonuc = { kiyi, kara, kw, kh };
  maskeCache.set(url, sonuc);
  return sonuc;
}

const adaGrup = new THREE.Group();
S.add(adaGrup);
let aktifHaritaKey = 'santorini';
let aktifAdalar = [];
let yuklemeNesil = 0;
let yuklenenSayi = 0;

function sahneyiTemizle() {
  while (adaGrup.children.length) {
    const c = adaGrup.children[0];
    c.geometry?.dispose();
    c.material?.dispose();
    adaGrup.remove(c);
  }
  adaMatListesi.length = 0;
  aktifDokular.forEach(t => t.dispose());
  aktifDokular.clear();
  aktifAdalar = [];
  yuklenenSayi = 0;
  for (let i = 0; i < ADA_SAYISI; i++) {
    sec1FirinliDeniz.adaMaskesiSil(i);
    sec4FirinliDeniz.adaMaskesiSil(i);
    mevcutDeniz.adaMaskesiSil(i);
  }
}

async function adalariYukle(haritaKey) {
  const nesil = ++yuklemeNesil;
  sahneyiTemizle();
  const paket = HARITA_PAKETLERI[haritaKey];
  if (!paket) return;

  for (let i = 0; i < paket.parcalar.length; i++) {
    if (nesil !== yuklemeNesil) return;
    const cfg = paket.parcalar[i];
    let tex;
    try {
      tex = await adaTexYukle(cfg.url);
    } catch (err) {
      console.warn('Ada yüklenemedi:', cfg.url, err);
      continue;
    }
    if (nesil !== yuklemeNesil) { tex.dispose(); return; }

    const imgEn = tex.image?.width || cfg.en;
    const imgBoy = tex.image?.height || cfg.boy;
    const m = maskeAl(cfg.url, tex.image, cfg.gecitler || null);
    const en = cfg.genislik;
    const boy = en * (imgBoy / imgEn);
    const ayna = !!cfg.ayna;

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), safGunduzAdaMatYap(tex, paket));
    mesh.scale.x = ayna ? -1 : 1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    adaGrup.add(mesh);

    if (cfg.ustKatman) {
      try {
        const ustTex = await adaTexYukle(cfg.ustKatman);
        if (nesil !== yuklemeNesil) { ustTex.dispose(); return; }
        const ustMat = safGunduzAdaMatYap(ustTex, paket);
        ustMat.depthTest = false;
        const ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), ustMat);
        ustMesh.scale.x = ayna ? -1 : 1;
        ustMesh.quaternion.copy(KAMERA_DONUS);
        ustMesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
        ustMesh.renderOrder = 10;
        adaGrup.add(ustMesh);
      } catch {}
    }

    if (i < ADA_SAYISI) {
      const mEn = en * (1 + 2 * MPAY);
      const mBoy = boy + 2 * MPAY * en;
      sec1FirinliDeniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, mEn, mBoy, ayna);
      sec4FirinliDeniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, mEn, mBoy, ayna);
      mevcutDeniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, mEn, mBoy, ayna);
    }

    aktifAdalar.push({
      x: cfg.x, z: cfg.z, en, boy, ayna,
      kara: m.kara, kw: m.kw, kh: m.kh
    });
    yuklenenSayi++;
  }
  navIzgaraKur();
}

// --- 4) Kara Çarpışma & A* Rota ---
const _v = new THREE.Vector3();
const GEMI_CARPISMA_PAY = 4.6;
function karaMi(x, z, pay = GEMI_CARPISMA_PAY) {
  for (let i = 0; i < aktifAdalar.length; i++) {
    const A = aktifAdalar[i];
    if (Math.abs(x - A.x) > A.en * 0.65 + pay || Math.abs(z - A.z) > A.boy * 0.65 + pay) continue;
    const test = (px, pz) => {
      _v.set(px - A.x, 0, pz - A.z);
      let u = _v.dot(KAMERA_SAG) / A.en + 0.5;
      const w = _v.dot(KAMERA_YUKARI) / A.boy + 0.5;
      if (A.ayna) u = 1 - u;
      if (u < 0 || u > 1 || w < 0 || w > 1) return false;
      const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
      const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
      return A.kara[iy * A.kw + ix] === 1;
    };
    if (test(x, z)) return true;
    const d = pay * 0.7071;
    if (
      test(x + pay, z) || test(x - pay, z) || test(x, z + pay) || test(x, z - pay) ||
      test(x + d, z + d) || test(x - d, z + d) || test(x + d, z - d) || test(x - d, z - d)
    ) return true;
  }
  return false;
}

const NAV_N = 120;
const NAV_HUCRE = (HARITA_YARICAP * 2) / NAV_N;
const navEngel = new Uint8Array(NAV_N * NAV_N);
const navG = new Float32Array(NAV_N * NAV_N);
const navF = new Float32Array(NAV_N * NAV_N);
const navParent = new Int32Array(NAV_N * NAV_N);
const navClosed = new Uint8Array(NAV_N * NAV_N);

function navToWorld(gx, gz) {
  return [-HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE, -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE];
}
function worldToNav(wx, wz) {
  return [
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wx + HARITA_YARICAP) / NAV_HUCRE))),
    Math.max(0, Math.min(NAV_N - 1, Math.floor((wz + HARITA_YARICAP) / NAV_HUCRE)))
  ];
}
function navIzgaraKur() {
  for (let gz = 0; gz < NAV_N; gz++) {
    const wz = -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE;
    for (let gx = 0; gx < NAV_N; gx++) {
      const wx = -HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE;
      navEngel[gz * NAV_N + gx] = karaMi(wx, wz, GEMI_CARPISMA_PAY + 3.4) ? 1 : 0;
    }
  }
}
function enYakinAcikHucre(gx, gz) {
  if (!navEngel[gz * NAV_N + gx]) return [gx, gz];
  for (let r = 1; r <= 12; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        const nx = gx + dx, nz = gz + dz;
        if (nx >= 0 && nx < NAV_N && nz >= 0 && nz < NAV_N && !navEngel[nz * NAV_N + nx]) return [nx, nz];
      }
    }
  }
  return [gx, gz];
}
function duzHatAcikMi(x0, z0, x1, z1) {
  const dist = Math.hypot(x1 - x0, z1 - z0);
  const adim = Math.max(2, Math.ceil(dist / 5));
  for (let i = 1; i < adim; i++) {
    const t = i / adim;
    if (karaMi(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, GEMI_CARPISMA_PAY + 2.8)) return false;
  }
  return true;
}
const KOMSU8 = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
function rotaBulAStar(sx, sz, tx, tz) {
  if (duzHatAcikMi(sx, sz, tx, tz) && !karaMi(tx, tz, GEMI_CARPISMA_PAY)) return [[tx, tz]];
  const [s0x, s0z] = enYakinAcikHucre(...worldToNav(sx, sz));
  const [t0x, t0z] = enYakinAcikHucre(...worldToNav(tx, tz));
  const startIdx = s0z * NAV_N + s0x;
  const goalIdx = t0z * NAV_N + t0x;
  navG.fill(1e9); navClosed.fill(0); navParent.fill(-1);
  navG[startIdx] = 0; navF[startIdx] = Math.hypot(t0x - s0x, t0z - s0z);

  const heap = [startIdx];
  const heapPush = (idx) => {
    heap.push(idx);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (navF[heap[p]] <= navF[heap[i]]) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp; i = p;
    }
  };
  const heapPop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let l = i * 2 + 1, r = l + 1, b = i;
        if (l < heap.length && navF[heap[l]] < navF[heap[b]]) b = l;
        if (r < heap.length && navF[heap[r]] < navF[heap[b]]) b = r;
        if (b === i) break;
        const tmp = heap[i]; heap[i] = heap[b]; heap[b] = tmp; i = b;
      }
    }
    return top;
  };

  let enYakin = startIdx, enYakinD = Math.hypot(t0x - s0x, t0z - s0z), iter = 0;
  while (heap.length && iter++ < 6000) {
    const cur = heapPop();
    if (navClosed[cur]) continue;
    navClosed[cur] = 1;
    if (cur === goalIdx) { enYakin = cur; break; }
    const cx = cur % NAV_N, cz = (cur / NAV_N) | 0;
    const dGoal = Math.hypot(t0x - cx, t0z - cz);
    if (dGoal < enYakinD) { enYakinD = dGoal; enYakin = cur; }
    for (let k = 0; k < 8; k++) {
      const [dx, dz, cost] = KOMSU8[k];
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= NAV_N || nz < 0 || nz >= NAV_N) continue;
      const ni = nz * NAV_N + nx;
      if (navClosed[ni] || navEngel[ni]) continue;
      if (dx && dz && (navEngel[cz * NAV_N + nx] || navEngel[nz * NAV_N + cx])) continue;
      const ng = navG[cur] + cost;
      if (ng < navG[ni]) {
        navParent[ni] = cur; navG[ni] = ng; navF[ni] = ng + Math.hypot(t0x - nx, t0z - nz);
        heapPush(ni);
      }
    }
  }
  const ham = [];
  let p = enYakin;
  while (p !== -1 && p !== startIdx) {
    ham.push(navToWorld(p % NAV_N, (p / NAV_N) | 0));
    p = navParent[p];
  }
  ham.reverse();
  if (!ham.length) return [[tx, tz]];
  const sade = [];
  let ax = sx, az = sz, i = 0;
  while (i < ham.length) {
    let j = ham.length - 1;
    while (j > i && !duzHatAcikMi(ax, az, ham[j][0], ham[j][1])) j--;
    sade.push(ham[j]);
    ax = ham[j][0]; az = ham[j][1];
    i = j + 1;
  }
  return sade;
}

// --- 5) %100 SAF GÜNDÜZ GEMİLERİ + GERÇEK OYUN SU İZLERİ & PRUVA KÖPÜKLERİ ---
const santoriniAtm = santoriniAtmosferKur(S, { karaVarMi: (x, z) => karaMi(x, z, 2.5) });

const elitModel = GEMI_MODELLERI.find(m => m.anaElit || m.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
if (elitModel.boya) govdeBoyaUygula(elitModel.boya);
const floatUygula = () => yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
floatUygula();
yelkenGorselleriHazir(floatUygula);

const gemiDurum = {
  x: 42, z: -235, h: -2.15, v: 15, spd: 15, hp: 1750, maxHp: 1750, dead: 0, ph: 0.2,
  gemiOlcek: elitModel.olcek || 1.22
};

const npcGemiler = [
  {
    mesh: aileNpcGemisi(anaGemi, 'santorini_filo', 1, 1.08),
    durum: { x: -38, z: -141, h: 0, v: 13.5, hp: 480, dead: 0, ph: 0.4, gemiOlcek: 1.08 },
    aci: 0.2
  },
  {
    mesh: aileNpcGemisi(anaGemi, 'santorini_filo', 1, 1.08),
    durum: { x: 92, z: -207, h: 0, v: 13.2, hp: 480, dead: 0, ph: 1.3, gemiOlcek: 1.08 },
    aci: 2.1
  },
  {
    mesh: aileNpcGemisi(anaGemi, 'santorini_filo', 1, 1.08),
    durum: { x: -135, z: 85, h: 0, v: 13.8, hp: 480, dead: 0, ph: 2.6, gemiOlcek: 1.08 },
    aci: 4.0
  }
];
for (const n of npcGemiler) S.add(n.mesh);

const ucanGulleler = [];
const gulleGeo = new THREE.SphereGeometry(0.42, 8, 6);
const gulleMat = new THREE.MeshStandardMaterial({ color: 0x22252a, metalness: 0.65, roughness: 0.35 });

function bordaSalvosuAtesle() {
  const c = Math.cos(gemiDurum.h), sn = -Math.sin(gemiDurum.h);
  const sx = Math.sin(gemiDurum.h), sz = Math.cos(gemiDurum.h);
  const y0 = dalga(gemiDurum.x, gemiDurum.z, toplamT) + 2.3;
  namluIsigiYak?.(gemiDurum.x + sx * 4, y0 + 1.2, gemiDurum.z + sz * 4, 2.4, 0.15);

  for (let yan = -1; yan <= 1; yan += 2) {
    for (let k = -1; k <= 1; k++) {
      const ox = gemiDurum.x + c * (k * 3.4) + sx * yan * 2.4;
      const oz = gemiDurum.z + sn * (k * 3.4) + sz * yan * 2.4;
      if (k === 0) {
        fx.namlu({ x: ox, y: y0, z: oz }, sx * yan, sz * yan, false, c * gemiDurum.v, sn * gemiDurum.v, gemiDurum.gemiOlcek);
      }
      const menzil = 34 + Math.random() * 24;
      const hiz = 52;
      const sure = menzil / hiz;
      const m = new THREE.Mesh(gulleGeo, gulleMat);
      m.position.set(ox, y0, oz);
      S.add(m);
      ucanGulleler.push({
        mesh: m,
        x: ox, y: y0, z: oz,
        vx: sx * yan * hiz + c * (gemiDurum.v * 0.4 + k * 2.2),
        vy: 8.5 + Math.random() * 2.5,
        vz: sz * yan * hiz + sn * (gemiDurum.v * 0.4 + k * 2.2),
        t: 0, maxT: sure
      });
    }
  }
}

let aktifRota = [];
let otoSeyir = true;
let otoAci = 0.65;

const rotaGeo = new THREE.BufferGeometry();
const rotaCizgi = new THREE.Line(
  rotaGeo,
  new THREE.LineBasicMaterial({ color: 0xffe488, transparent: true, opacity: 0.72 })
);
rotaCizgi.renderOrder = 6;
rotaCizgi.visible = false;
S.add(rotaCizgi);

function rotaCizgiGuncelle() {
  if (!aktifRota.length) { rotaCizgi.visible = false; return; }
  const pts = [new THREE.Vector3(gemiDurum.x, 1.2, gemiDurum.z)];
  for (const [rx, rz] of aktifRota) pts.push(new THREE.Vector3(rx, 1.2, rz));
  rotaGeo.setFromPoints(pts);
  rotaCizgi.visible = true;
}

// --- 6) Arayüz & Yan Yana Perde Kontrolleri ---
let kameraKusbaki = false;
let sisAcik = true;
let zoom = 1.0;

const bolmePerdeEl = document.getElementById('bolme-perde');
const bolmeCizgiEl = document.getElementById('bolme-cizgi');
const btnYanYana = document.getElementById('btn-yan-yana');
const btnOtoSeyir = document.getElementById('btn-otoseyir');
const btnKameraMod = document.getElementById('btn-kamera-mod');

function otoSeyirAyarla(acik) {
  otoSeyir = acik;
  btnOtoSeyir.classList.toggle('aktif', otoSeyir);
  btnOtoSeyir.textContent = `⛵ Oto-Seyir: ${otoSeyir ? 'Açık' : 'Kapalı'}`;
}
btnOtoSeyir.onclick = () => otoSeyirAyarla(!otoSeyir);

function yanYanaAyarla(acik) {
  yanYanaMod = acik;
  if (yanYanaMod && aktifDenizTip === 'mevcut') {
    denizModuUygula('sec4');
  } else if (!yanYanaMod) {
    tekDenizGorunurlukAyarla(aktifDenizTip);
  }
  bolmePerdeEl.classList.toggle('acik', yanYanaMod);
  btnYanYana.classList.toggle('aktif', yanYanaMod);
}
btnYanYana.onclick = () => yanYanaAyarla(!yanYanaMod);

let perdeSurukleniyor = false;
bolmeCizgiEl.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  perdeSurukleniyor = true;
});
window.addEventListener('pointermove', (e) => {
  if (!perdeSurukleniyor) return;
  bolmeOrani = Math.max(0.08, Math.min(0.92, e.clientX / Math.max(1, window.innerWidth)));
  bolmeCizgiEl.style.left = `${(bolmeOrani * 100).toFixed(2)}%`;
});
window.addEventListener('pointerup', () => { perdeSurukleniyor = false; });

document.getElementById('btn-deniz-sec1').onclick = () => denizModuUygula('sec1');
document.getElementById('btn-deniz-sec4').onclick = () => denizModuUygula('sec4');
document.getElementById('btn-deniz-mevcut').onclick = () => {
  if (yanYanaMod) yanYanaAyarla(false);
  denizModuUygula('mevcut');
};
document.getElementById('btn-top-ates').onclick = () => bordaSalvosuAtesle();

function haritaDegistir(key) {
  if (!HARITA_PAKETLERI[key]) return;
  aktifHaritaKey = key;
  document.getElementById('btn-harita-santorini').classList.toggle('aktif', key === 'santorini');
  document.getElementById('btn-harita-map1').classList.toggle('aktif', key === 'map1');
  santoriniAtm.ayar.etkin = (key === 'santorini');
  const ilk = HARITA_PAKETLERI[key].odaklar[0];
  gemiDurum.x = ilk.x; gemiDurum.z = ilk.z; gemiDurum.h = ilk.h; gemiDurum.v = 14; gemiDurum.spd = 14;
  fx.kurdeleGizle(gemiDurum);
  for (const n of npcGemiler) fx.kurdeleGizle(n.durum);
  aktifRota = []; rotaCizgiGuncelle();
  document.querySelectorAll('[data-odak]').forEach((b) => b.classList.toggle('aktif', b.dataset.odak === '0'));
  adalariYukle(key);
}
document.getElementById('btn-harita-santorini').onclick = () => haritaDegistir('santorini');
document.getElementById('btn-harita-map1').onclick = () => haritaDegistir('map1');

document.querySelectorAll('[data-odak]').forEach((btn) => {
  btn.onclick = () => {
    const idx = Number(btn.dataset.odak) || 0;
    const hedef = HARITA_PAKETLERI[aktifHaritaKey].odaklar[idx];
    if (!hedef) return;
    document.querySelectorAll('[data-odak]').forEach(b => b.classList.remove('aktif'));
    btn.classList.add('aktif');
    kameraKusbaki = false;
    zoom = 1.0;
    otoSeyirAyarla(idx === 0);
    btnKameraMod.classList.remove('aktif');
    btnKameraMod.textContent = '🗺️ 1200m Harita';
    gemiDurum.x = hedef.x; gemiDurum.z = hedef.z; gemiDurum.h = hedef.h; gemiDurum.v = 0; gemiDurum.spd = 0;
    fx.kurdeleGizle(gemiDurum);
    aktifRota = []; rotaCizgiGuncelle();
  };
});

btnKameraMod.onclick = () => {
  kameraKusbaki = !kameraKusbaki;
  zoom = kameraKusbaki ? 3.85 : 1.0;
  btnKameraMod.classList.toggle('aktif', kameraKusbaki);
  btnKameraMod.textContent = kameraKusbaki ? '🎮 1:1 Oyun (270m)' : '🗺️ 1200m Harita';
};

const btnSisMod = document.getElementById('btn-sis-mod');
btnSisMod.onclick = () => {
  sisAcik = !sisAcik;
  btnSisMod.classList.toggle('aktif', sisAcik);
  btnSisMod.textContent = `🌫️ Ufuk Sisi: ${sisAcik ? 'Açık' : 'Kapalı'}`;
};

// Fare & Klavye
const raycaster = new THREE.Raycaster();
const mouseNdc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitP = new THREE.Vector3();

R.domElement.addEventListener('contextmenu', e => e.preventDefault());
R.domElement.addEventListener('pointerdown', (ev) => {
  if (ev.button === 0) {
    bordaSalvosuAtesle();
    return;
  }
  if (ev.button !== 2) return;
  const rect = R.domElement.getBoundingClientRect();
  mouseNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  mouseNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, K);
  if (raycaster.ray.intersectPlane(suDuzlem, hitP)) {
    otoSeyirAyarla(false);
    const tx = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, hitP.x));
    const tz = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, hitP.z));
    aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, tx, tz);
    rotaCizgiGuncelle();
  }
});
R.domElement.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  zoom = Math.max(0.48, Math.min(5.0, zoom * (ev.deltaY > 0 ? 1.08 : 0.92)));
}, { passive: false });

const tus = {};
let arayuzGizli = false;
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.code === 'Digit1') denizModuUygula('sec4');
  if (e.code === 'Digit2') denizModuUygula('sec1');
  if (e.code === 'Digit3') { if (yanYanaMod) yanYanaAyarla(false); denizModuUygula('mevcut'); }
  if (e.code === 'KeyV') yanYanaAyarla(!yanYanaMod);
  if (e.code === 'KeyE' || e.code === 'KeyQ') bordaSalvosuAtesle();
  if (e.code === 'Space') {
    e.preventDefault();
    const sira = yanYanaMod ? ['sec4', 'sec1'] : ['sec4', 'sec1', 'mevcut'];
    denizModuUygula(sira[(sira.indexOf(aktifDenizTip) + 1) % sira.length]);
  }
  if (e.code === 'KeyH') {
    arayuzGizli = !arayuzGizli;
    const gor = arayuzGizli ? 'none' : '';
    document.getElementById('ust-bar').style.display = gor;
    document.getElementById('sol-alt').style.display = gor;
  }
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

// --- 7) Ana Döngü ---
const statEl = document.getElementById('hud-stat');
let sonT = performance.now(), fpsAcc = 0, fpsFr = 0, fps = 60, toplamT = 0, kareNo = 0, cizMsBirikim = 0;

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - sonT) / 1000);
  sonT = now;
  toplamT += dt;
  kareNo++;

  let gaz = 0, don = 0;
  if (tus['KeyW'] || tus['ArrowUp'])    { gaz += 1; aktifRota = []; otoSeyirAyarla(false); }
  if (tus['KeyS'] || tus['ArrowDown'])  { gaz -= 0.45; aktifRota = []; otoSeyirAyarla(false); }
  if (tus['KeyA'] || tus['ArrowLeft'])  { don += 1; aktifRota = []; otoSeyirAyarla(false); }
  if (tus['KeyD'] || tus['ArrowRight']) { don -= 1; aktifRota = []; otoSeyirAyarla(false); }

  if (otoSeyir) {
    const om = HARITA_PAKETLERI[aktifHaritaKey].otoMerkez;
    otoAci += 0.165 * dt;
    const hx = om.x + Math.cos(otoAci) * om.rx;
    const hz = om.z + Math.sin(otoAci) * om.rz;
    const dx = hx - gemiDurum.x, dz = hz - gemiDurum.z;
    let fark = Math.atan2(-dz, dx) - gemiDurum.h;
    while (fark > Math.PI) fark -= Math.PI * 2;
    while (fark < -Math.PI) fark += Math.PI * 2;
    don = Math.max(-1, Math.min(1, fark * 2.4));
    gaz = 0.85;
  } else if (aktifRota.length) {
    const [hx, hz] = aktifRota[0];
    const dx = hx - gemiDurum.x, dz = hz - gemiDurum.z;
    const esik = aktifRota.length > 1 ? 16 : 9;
    if (Math.hypot(dx, dz) < esik) {
      aktifRota.shift();
    } else {
      let fark = Math.atan2(-dz, dx) - gemiDurum.h;
      while (fark > Math.PI) fark -= Math.PI * 2;
      while (fark < -Math.PI) fark += Math.PI * 2;
      don = Math.max(-1, Math.min(1, fark * 2.8));
      gaz = Math.abs(fark) > 1.2 ? 0.35 : 1;
    }
    rotaCizgiGuncelle();
  } else {
    rotaCizgi.visible = false;
  }

  gemiDurum.h += don * 1.45 * dt;
  gemiDurum.spd += (gaz * 17.5 - gemiDurum.spd) * Math.min(1, dt * 3.5);
  gemiDurum.v = Math.abs(gemiDurum.spd);
  const nx = gemiDurum.x + Math.cos(gemiDurum.h) * gemiDurum.spd * dt;
  const nz = gemiDurum.z - Math.sin(gemiDurum.h) * gemiDurum.spd * dt;
  if (!karaMi(nx, nz, GEMI_CARPISMA_PAY)) {
    gemiDurum.x = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nx));
    gemiDurum.z = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nz));
  } else {
    if (!karaMi(nx, gemiDurum.z, GEMI_CARPISMA_PAY)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, GEMI_CARPISMA_PAY)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.45;
    gemiDurum.v = Math.abs(gemiDurum.spd);
  }

  const h0 = gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, kareNo);
  fx.gemiSuIzi(gemiDurum, h0, toplamT, kareNo, true, dt, anaGemi.grup.userData?.boyC || 1);

  const npcM = HARITA_PAKETLERI[aktifHaritaKey].npcMerkezler;
  for (let i = 0; i < npcGemiler.length; i++) {
    const n = npcGemiler[i];
    const m = npcM[i];
    n.aci += m.w * dt;
    const yx = m.x + Math.cos(n.aci) * m.r;
    const yz = m.z + Math.sin(n.aci) * m.r;
    const vx = -Math.sin(n.aci) * m.r * m.w;
    const vz =  Math.cos(n.aci) * m.r * m.w;
    n.durum.x = yx;
    n.durum.z = yz;
    n.durum.h = Math.atan2(-vz, vx);
    n.durum.v = Math.hypot(vx, vz);
    const nh = gemiPoz(n.mesh, n.durum, toplamT, false, dt);
    fx.gemiSuIzi(n.durum, nh, toplamT, kareNo, false, dt, n.mesh.userData?.boyC || 1);
  }

  for (let i = ucanGulleler.length - 1; i >= 0; i--) {
    const g = ucanGulleler[i];
    const ex = g.x, ey = g.y, ez = g.z;
    g.t += dt;
    g.vy -= 22 * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.z += g.vz * dt;
    g.mesh.position.set(g.x, g.y, g.z);
    fx.gulleIzi(ex, ey, ez, g.x, g.y, g.z, false, false, false, false, 2);
    const suY = dalga(g.x, g.z, toplamT);
    if (g.y <= suY || g.t >= g.maxT) {
      fx.sicrama({ x: g.x, y: suY, z: g.z });
      S.remove(g.mesh);
      ucanGulleler.splice(i, 1);
    }
  }

  fx.guncelle(dt, toplamT);
  santoriniAtm.guncelle(dt, toplamT);
  for (let i = 0; i < adaMatListesi.length; i++) adaMatListesi[i].uniforms.uT.value = toplamT;

  const odakX = kameraKusbaki ? 0 : gemiDurum.x;
  const odakZ = kameraKusbaki ? 0 : gemiDurum.z;
  if (kameraKusbaki) kameraTakip(0, 0, 270 * zoom, 1);
  else kameraTakip(gemiDurum.x, gemiDurum.z, 270 * zoom, dt);

  const sBas = (sisAcik && !kameraKusbaki) ? 195 : 9999;
  const sBit = (sisAcik && !kameraKusbaki) ? 300 : 12000;

  const tCiz0 = performance.now();
  if (!yanYanaMod) {
    if (aktifDenizTip === 'sec1') sec1FirinliDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);
    else if (aktifDenizTip === 'sec4') sec4FirinliDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);
    else mevcutDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);
    ciz();
  } else {
    const gl = R.getContext();
    const dbW = gl.drawingBufferWidth;
    const dbH = gl.drawingBufferHeight;
    const solW = Math.round(dbW * bolmeOrani);
    const sagTip = aktifDenizTip === 'mevcut' ? 'sec4' : aktifDenizTip;

    mevcutDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);
    if (sagTip === 'sec1') sec1FirinliDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);
    else sec4FirinliDeniz.guncelle(toplamT, K, odakX, odakZ, sBas, sBit);

    gl.enable(gl.SCISSOR_TEST);
    tekDenizGorunurlukAyarla('mevcut');
    gl.scissor(0, 0, solW, dbH);
    ciz();

    tekDenizGorunurlukAyarla(sagTip);
    gl.scissor(solW, 0, dbW - solW, dbH);
    ciz();
    gl.disable(gl.SCISSOR_TEST);
  }
  const cizSureMs = performance.now() - tCiz0;
  cizMsBirikim += cizSureMs;

  fpsAcc += dt; fpsFr++;
  if (fpsAcc >= 0.4) {
    fps = Math.round(fpsFr / fpsAcc);
    const ortMs = (cizMsBirikim / Math.max(1, fpsFr)).toFixed(2);
    const drawCalls = R.info?.render?.calls ?? '-';
    fpsAcc = 0; fpsFr = 0; cizMsBirikim = 0;
    const dAd = aktifDenizTip === 'sec1'
      ? 'Oia Ege (%45)'
      : (aktifDenizTip === 'sec4' ? 'Zümrüt-Safir (%40 Sabit)' : 'Mevcut Varsayılan Deniz');
    statEl.textContent = `FPS: ${fps} · Çizim: ${ortMs} ms/kare (${drawCalls} draw call) · ${yanYanaMod ? `Yan Yana Kıyas` : dAd}`;
  }
}

adalariYukle(aktifHaritaKey);
dongu(performance.now());
