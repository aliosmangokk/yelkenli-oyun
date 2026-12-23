// Batık İmparatorluk — 5 Deniz Stili Canlı Önizleme (Three.js 0.187 · AgX · Doku Tabanlı 120 FPS Okyanus)
// · Ana oyuna SIFIR dokunuş!
// · Ağır per-pixel fbm/voronoi yerine 1 seferlik üretilen 3 adet dikişsiz (seamless) GPU dokusu kullanır:
//   1) Periodic Multi-Directional Ocean Wave Normal + Height + Crest Foam Map (512×512)
//   2) Seamless Submerged Coral/Rock Seabed + Optical Caustics Map (512×512)
//   3) Seamless Lacy Seafoam Bubble Map (512×512)
// · Sonuç: Referans görsele çok yakın keskin dalga sırtları + mercan sığlığı + 120 FPS akıcılık!

import * as THREE from 'three';
import {
  EffectComposer, RenderPass, EffectPass,
  BloomEffect, ToneMappingEffect, ToneMappingMode,
  VignetteEffect, SMAAEffect, SMAAPreset
} from 'postprocessing';
import {
  gemiYap, gemiPoz, dusmanGemisi, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { denizKur } from './render/deniz.js';
import { efektlerKur } from './render/efektler.js';
import { dalga } from '../../shared/sim.js';

// =============================================================================
// 1. 5 DENİZ STİLİ + MEVCUT DENİZ KIYASLAMA TANIMLARI
// =============================================================================
const DENIZ_STILLERI = [
  {
    id: 'karayip_altin',
    no: '1',
    ad: 'Karayip Zümrüt & Altın',
    alt: 'Referans 1:1 · Mercan sığlığı + sağda altın güneş şeridi',
    detay: 'Koyu zümrüt-petrol dalgalar, kıyıda taşlı/mercanlı kristal turkuaz sığlık, zarif dantel köpük ve sağdan akan sıcak altın güneş parıltısı.',
    renkler: ['#083745', '#177582', '#31bfb4', '#ffd88a'],
    cfg: {
      bg: 0x093c4a, deep: 0x062f3e, mid: 0x0d5c6c, shallow: 0x22afa6, sss: 0x1fc7a2,
      sky: 0x73bfd8, sunCol: 0xffe09c, sunDir: [0.74, 0.40, -0.44],
      waveScale: 1.0, normalStr: 1.18, sunPath: 0.92, whitecap: 0.42,
      reefVis: 0.92, causticStr: 0.82, foamStr: 0.88, speed: 1.0,
      fresnelStr: 0.56, specPow: 160.0, specStr: 1.25, cloudContrast: 0.22,
      hemiU: 0xf0f8ff, hemiA: 0x165260, hemiG: 1.38, gunesC: 0xffebc2, gunesG: 2.55,
      adaSicak: 0xfff0d4, adaGolge: 0x0d5762
    }
  },
  {
    id: 'kristal_lagun',
    no: '2',
    ad: 'Kristal Lagün & Resif',
    alt: 'Black Flag parlak tropikal · Yüksek berraklık & elmas parıltı',
    detay: 'Canlı safir-turkuaz açık deniz, ışıl ışıl berrak mercan resifi, yoğun elmas güneş kırılmaları ve neşeli tropikal köpük.',
    renkler: ['#0a4f66', '#148d9e', '#3ee0cf', '#fff0be'],
    cfg: {
      bg: 0x0d5d73, deep: 0x08465d, mid: 0x127e91, shallow: 0x32d6c8, sss: 0x2de6be,
      sky: 0x8cdaf0, sunCol: 0xfff1c4, sunDir: [0.58, 0.56, -0.48],
      waveScale: 0.94, normalStr: 1.08, sunPath: 0.68, whitecap: 0.36,
      reefVis: 1.05, causticStr: 1.15, foamStr: 0.92, speed: 1.05,
      fresnelStr: 0.48, specPow: 220.0, specStr: 1.45, cloudContrast: 0.16,
      hemiU: 0xf4fcff, hemiA: 0x1e6b7a, hemiG: 1.52, gunesC: 0xfff5db, gunesG: 2.70,
      adaSicak: 0xfff6e0, adaGolge: 0x106a78
    }
  },
  {
    id: 'gercekci_atlantik',
    no: '3',
    ad: 'Derin Gerçekçi Okyanus',
    alt: 'AoE4 / Anno 1800 · Keskin koyu dalgalar & yüksek ada kontrastı',
    detay: 'Daha derin petrol-lacivert ağır dalga sırtları, gümüş-gök Fresnel yansıması ve rüzgârlı beyaz köpük şeritleri — adayı ve gemileri keskin öne çıkarır.',
    renkler: ['#052232', '#0b4458', '#1b858d', '#c6e8f2'],
    cfg: {
      bg: 0x062738, deep: 0x041e2e, mid: 0x0a4154, shallow: 0x178288, sss: 0x139e8c,
      sky: 0x6b9fb8, sunCol: 0xeaf4fa, sunDir: [0.64, 0.46, -0.50],
      waveScale: 1.12, normalStr: 1.42, sunPath: 0.58, whitecap: 0.58,
      reefVis: 0.72, causticStr: 0.55, foamStr: 0.85, speed: 1.12,
      fresnelStr: 0.66, specPow: 190.0, specStr: 1.15, cloudContrast: 0.28,
      hemiU: 0xdceeff, hemiA: 0x0e3645, hemiG: 1.28, gunesC: 0xf4f2e8, gunesG: 2.40,
      adaSicak: 0xf2f0e6, adaGolge: 0x093c4c
    }
  },
  {
    id: 'altin_sinematik',
    no: '4',
    ad: 'Altın Saat & Yansıma',
    alt: 'Skull & Bones · Amber güneş + meşale & fener su yansımaları',
    detay: 'Sıcak gün batımı öncesi altın ışık, derin yeşim dalga çukurları, fener ve meşalelerin suda titreşen turuncu yansımaları.',
    renkler: ['#072a38', '#105361', '#289e94', '#ffad54'],
    cfg: {
      bg: 0x0a2d3c, deep: 0x062636, mid: 0x0e4f5f, shallow: 0x249c94, sss: 0x22b890,
      sky: 0xc98a62, sunCol: 0xffb862, sunDir: [0.78, 0.30, -0.42],
      waveScale: 1.02, normalStr: 1.26, sunPath: 1.25, whitecap: 0.40,
      reefVis: 0.85, causticStr: 0.74, foamStr: 0.82, speed: 0.94,
      fresnelStr: 0.64, specPow: 120.0, specStr: 1.48, cloudContrast: 0.24,
      hemiU: 0xffd7b0, hemiA: 0x16424e, hemiG: 1.32, gunesC: 0xffc682, gunesG: 2.75,
      adaSicak: 0xffd7a0, adaGolge: 0x104352
    }
  },
  {
    id: 'firtina_zumrut',
    no: '5',
    ad: 'Fırtına & Zümrüt Dalga',
    alt: 'Dramatik korsan · Sert dalgalar + yeşim sırt ışığı + rüzgâr köpüğü',
    detay: 'Çalkantılı koyu fırtına okyanusu, dalga tepelerinden parlayan zümrüt ışık, rüzgârla savrulan yoğun köpük şeritleri — top ateşiyle müthiş kontrast.',
    renkler: ['#041b26', '#0b424d', '#1c8c82', '#9fd6e6'],
    cfg: {
      bg: 0x05202c, deep: 0x031a24, mid: 0x093e4a, shallow: 0x197f7c, sss: 0x1cb898,
      sky: 0x527b8f, sunCol: 0xbfe2f2, sunDir: [0.46, 0.52, -0.56],
      waveScale: 1.22, normalStr: 1.62, sunPath: 0.46, whitecap: 0.86,
      reefVis: 0.62, causticStr: 0.42, foamStr: 1.05, speed: 1.38,
      fresnelStr: 0.68, specPow: 140.0, specStr: 0.98, cloudContrast: 0.34,
      hemiU: 0xb6d4e6, hemiA: 0x0b2c36, hemiG: 1.18, gunesC: 0xd4eaf7, gunesG: 2.05,
      adaSicak: 0xdcebf5, adaGolge: 0x083440
    }
  },
  {
    id: 'mevcut',
    no: '0',
    ad: 'Mevcut Oyun Denizi',
    alt: 'Kıyaslama · Şu anki deniz.js',
    detay: 'Mevcut oyundaki deniz.js (prosedürel sinüs + halka kostik). Yeni 5 doku-tabanlı denizle 1 tıkta kıyaslamak için.',
    renkler: ['#0f758a', '#21919e', '#30a8a6', '#d6f4f7'],
    mevcutMu: true
  }
];

// =============================================================================
// 2. 1 SEFERLİK 2K/512 DİKİŞSİZ GPU DOKULARI (Sıfır fbm/voronoi maliyeti -> 120 FPS!)
// =============================================================================

// 2A) Dikişsiz (Periodic) Çok Yönlü Okyanus Dalga Normal + Yükseklik + Köpük Haritası
function okyanusNormalDokuUret(N = 512) {
  // Tam sayı dalga sayıları (kx, ky) -> [0, 2π) aralığında %100 DİKİŞSİZ tekrarlanır!
  const dalgalar = [];
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // Gercek ruzgar yonlu okyanus spektrumu: dalgalarin %75'i baskin ruzgar ekseninde (±34°) -> uzun, akici sinematik dalga sirtlari!
  const ruzgarAci = 1.38; // Ekranda hafif egik yatay-capraz uzun dalga sirtlari (referans gorseldeki gibi!)
  const ekle = (adet, kMin, kMax, amp, darlik) => {
    for (let i = 0; i < adet; i++) {
      const a = (i % 4 === 0)
        ? rnd() * Math.PI * 2 // %25 dogal capraz dalga (kirilim icin)
        : ruzgarAci + (rnd() - 0.5) * darlik;
      const r = kMin + rnd() * (kMax - kMin);
      let kx = Math.round(Math.cos(a) * r);
      let ky = Math.round(Math.sin(a) * r);
      if (kx === 0 && ky === 0) kx = kMin;
      const kLen = Math.hypot(kx, ky);
      dalgalar.push({
        kx, ky,
        amp: amp / Math.pow(kLen, 0.72),
        faz: rnd() * Math.PI * 2,
        sivri: 1.45 + rnd() * 0.55 // Trochoidal/Gerstner keskin dalga tepesi!
      });
    }
  };
  ekle(12, 2, 6, 1.15, 0.95);
  ekle(16, 7, 16, 0.78, 1.15);
  ekle(18, 17, 36, 0.44, 1.45);

  const data = new Uint8Array(N * N * 4);
  const invN = (Math.PI * 2) / N;
  const hBuf = new Float32Array(N * N);
  const dxBuf = new Float32Array(N * N);
  const dyBuf = new Float32Array(N * N);

  let maxH = 1e-4, maxD = 1e-4;
  for (let y = 0; y < N; y++) {
    const py = y * invN;
    for (let x = 0; x < N; x++) {
      const px = x * invN;
      let h = 0, gx = 0, gy = 0;
      for (let i = 0; i < dalgalar.length; i++) {
        const w = dalgalar[i];
        const ph = px * w.kx + py * w.ky + w.faz;
        const s = Math.sin(ph);
        const c = Math.cos(ph);
        // Keskin tepe + geniş çukur (gerçek okyanus profili!)
        const u = 0.5 + 0.5 * s;
        const crest = Math.pow(u, w.sivri);
        const dCrest = 0.5 * w.sivri * Math.pow(Math.max(1e-4, u), w.sivri - 1) * c;
        h += (crest - 0.5) * w.amp;
        gx += dCrest * w.kx * w.amp;
        gy += dCrest * w.ky * w.amp;
      }
      const idx = y * N + x;
      hBuf[idx] = h; dxBuf[idx] = gx; dyBuf[idx] = gy;
      if (Math.abs(h) > maxH) maxH = Math.abs(h);
      const md = Math.max(Math.abs(gx), Math.abs(gy));
      if (md > maxD) maxD = md;
    }
  }

  for (let i = 0; i < N * N; i++) {
    const nx = dxBuf[i] / maxD; // [-1, 1]
    const ny = dyBuf[i] / maxD; // [-1, 1]
    const hn = hBuf[i] / maxH;  // [-1, 1]
    const egim = Math.min(1, Math.hypot(nx, ny));
    const kopuk = Math.max(0, Math.min(1, (hn * 0.65 + egim * 0.55 - 0.12) * 1.45));
    data[i * 4]     = Math.round((nx * 0.5 + 0.5) * 255);
    data[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    data[i * 4 + 2] = Math.round((hn * 0.5 + 0.5) * 255);
    data[i * 4 + 3] = Math.round(kopuk * 255);
  }

  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// 2B) Dikişsiz Su Altı Mercan / Kaya / Kum Tabanı + Keskin Optik Kostik Ağı (512×512)
function siglikMercanDokuUret(N = 512) {
  // Periodic Voronoi + mercan kümeleri (1 kez hesaplanır -> GPU'da 0 döngü!)
  const cv = document.createElement('canvas');
  cv.width = N; cv.height = N;
  const g = cv.getContext('2d');

  // Sıcak altın-bej su altı kum tabanı
  g.fillStyle = '#c8bd94';
  g.fillRect(0, 0, N, N);

  let seed = 4242;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // Geniş kum dalgalanmaları & yosunlu sığlık lekeleri (3×3 wrap ile %100 dikişsiz)
  const wrapDraw = (x, y, fn) => {
    for (let oy = -N; oy <= N; oy += N) {
      for (let ox = -N; ox <= N; ox += N) fn(x + ox, y + oy);
    }
  };

  for (let i = 0; i < 65; i++) {
    const x = rnd() * N, y = rnd() * N, r = 18 + rnd() * 52;
    const ton = rnd() > 0.45 ? 'rgba(130, 146, 108, 0.24)' : 'rgba(222, 212, 168, 0.28)';
    wrapDraw(x, y, (px, py) => {
      const gr = g.createRadialGradient(px, py, r * 0.1, px, py, r);
      gr.addColorStop(0, ton); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    });
  }

  // Su altı koyu kayalık & mercan başları (referans görseldeki liman sığlığı!)
  for (let i = 0; i < 95; i++) {
    const x = rnd() * N, y = rnd() * N;
    const rx = 5 + rnd() * 19, ry = 4 + rnd() * 15, rot = rnd() * Math.PI;
    const koyu = rnd() > 0.35;
    wrapDraw(x, y, (px, py) => {
      g.save();
      g.translate(px, py); g.rotate(rot);
      // Yumuşak kaya gölgesi
      g.fillStyle = 'rgba(16, 44, 42, 0.48)';
      g.beginPath(); g.ellipse(2.5, 3, rx * 1.15, ry * 1.15, 0, 0, Math.PI * 2); g.fill();
      // Yosunlu kaya/mercan gövdesi
      const gr = g.createRadialGradient(-rx * 0.2, -ry * 0.2, 1, 0, 0, Math.max(rx, ry));
      if (koyu) {
        gr.addColorStop(0, '#5a6d56'); gr.addColorStop(0.65, '#334a40'); gr.addColorStop(1, '#1d322f');
      } else {
        gr.addColorStop(0, '#8c7e5a'); gr.addColorStop(0.65, '#595842'); gr.addColorStop(1, '#2f3d38');
      }
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    });
  }

  // Alpha kanalına keskin dikişsiz Voronoi optik kostik ağı yaz!
  const img = g.getImageData(0, 0, N, N);
  const d = img.data;
  const hucre = 10;
  const pts = [];
  for (let cy = 0; cy < hucre; cy++) {
    for (let cx = 0; cx < hucre; cx++) {
      pts.push([cx + 0.15 + rnd() * 0.7, cy + 0.15 + rnd() * 0.7]);
    }
  }
  for (let y = 0; y < N; y++) {
    const gy = (y / N) * hucre;
    const icy = Math.floor(gy);
    for (let x = 0; x < N; x++) {
      const gx = (x / N) * hucre;
      const icx = Math.floor(gx);
      let d1 = 99, d2 = 99;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const ncx = ((icx + ox) % hucre + hucre) % hucre;
          const ncy = ((icy + oy) % hucre + hucre) % hucre;
          const p = pts[ncy * hucre + ncx];
          const dx = (icx + ox + (p[0] - ncx)) - gx;
          const dy = (icy + oy + (p[1] - ncy)) - gy;
          const dist = Math.hypot(dx, dy);
          if (dist < d1) { d2 = d1; d1 = dist; }
          else if (dist < d2) { d2 = dist; }
        }
      }
      const edge = Math.max(0, 1 - (d2 - d1) / 0.16);
      const caust = Math.pow(edge, 1.85);
      d[(y * N + x) * 4 + 3] = Math.round(Math.min(1, caust) * 255);
    }
  }
  const tex = new THREE.DataTexture(new Uint8Array(d.buffer), N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// 2C) Dikişsiz İnce Dantel Deniz Köpüğü Dokusu (512×512)
function kopukDokuUret(N = 512) {
  const cv = document.createElement('canvas');
  cv.width = N; cv.height = N;
  const g = cv.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);

  let seed = 9001;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const wrapDraw = (x, y, fn) => {
    for (let oy = -N; oy <= N; oy += N) for (let ox = -N; ox <= N; ox += N) fn(x + ox, y + oy);
  };

  // Yumuşak köpük kümeleri + ince köpük halkaları (dantel deniz köpüğü!)
  for (let i = 0; i < 420; i++) {
    const x = rnd() * N, y = rnd() * N, r = 4 + rnd() * 22;
    const al = 0.08 + rnd() * 0.22;
    wrapDraw(x, y, (px, py) => {
      const gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, `rgba(255,255,255,${al})`);
      gr.addColorStop(0.6, `rgba(210,235,245,${al * 0.55})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    });
  }
  // Köpük içindeki koyu su gözleri (gerçek köpük ağı dokusu!)
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 620; i++) {
    const x = rnd() * N, y = rnd() * N, r = 2 + rnd() * 9.5;
    wrapDraw(x, y, (px, py) => {
      g.fillStyle = `rgba(0,0,0,${0.32 + rnd() * 0.45})`;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
    });
  }
  g.globalCompositeOperation = 'source-over';
  // İnce parlak beyaz köpük iplikçikleri
  for (let i = 0; i < 320; i++) {
    const x = rnd() * N, y = rnd() * N, r = 1.5 + rnd() * 6.5;
    wrapDraw(x, y, (px, py) => {
      g.strokeStyle = `rgba(255,255,255,${0.22 + rnd() * 0.35})`;
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke();
    });
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 3. SAHNE, KAMERA (55° 2.5D), PMREM IBL & PMNDRS POSTPROCESSING (Three.js 0.187)
// =============================================================================
const KAMERA_YON = new THREE.Vector3(0.12, 0.82, 0.56).normalize();
const _k = new THREE.PerspectiveCamera();
_k.position.copy(KAMERA_YON);
_k.lookAt(0, 0, 0);
const KAMERA_DONUS = _k.quaternion.clone();
const KAMERA_SAG = new THREE.Vector3(1, 0, 0).applyQuaternion(KAMERA_DONUS);
const KAMERA_YUKARI = new THREE.Vector3(0, 1, 0).applyQuaternion(KAMERA_DONUS);

const ADA_CFG = {
  dosya: '/unutulmuslar/flow4k/flow_l_kita.webp',
  ustKatman: '/unutulmuslar/flow4k/flow_l_kita_kopru_ust.webp',
  en: 425,
  oran: 1574 / 3765,
  x: 0,
  z: -24,
  mpay: 0.60,
  blurPx: 6
};
ADA_CFG.boy = ADA_CFG.en * ADA_CFG.oran;

const wrap = document.getElementById('wrap');
const R = new THREE.WebGLRenderer({ antialias: false, stencil: false, depth: true, powerPreference: 'high-performance' });
const dpr = Math.min(window.devicePixelRatio || 1, 2);
R.setPixelRatio(dpr);
R.setSize(wrap.clientWidth || window.innerWidth, wrap.clientHeight || window.innerHeight);
R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(R.domElement);

const S = new THREE.Scene();
S.background = new THREE.Color(0x093c4a);

// Temiz tek seferlik PMREM IBL
function iblYap() {
  const pmrem = new THREE.PMREMGenerator(R);
  const envS = new THREE.Scene();
  envS.background = new THREE.Color(0x28647a);
  const ust = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x7cb8db, side: THREE.DoubleSide }));
  ust.position.set(0, 18, 0); ust.rotation.x = Math.PI / 2;
  const gunesP = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ color: 0xffe4ad, side: THREE.DoubleSide }));
  gunesP.position.set(16, 14, -12); gunesP.lookAt(0, 0, 0);
  const alt = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x165a68, side: THREE.DoubleSide }));
  alt.position.set(0, -14, 0); alt.rotation.x = Math.PI / 2;
  envS.add(ust, gunesP, alt);
  const rt = pmrem.fromScene(envS, 0.05);
  ust.geometry.dispose(); gunesP.geometry.dispose(); alt.geometry.dispose();
  ust.material.dispose(); gunesP.material.dispose(); alt.material.dispose();
  pmrem.dispose();
  return rt;
}
S.environment = iblYap().texture;
S.environmentIntensity = 0.58;

const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2200);
let hedefGorus = 270, aktifGorus = 270;
const kamOdak = new THREE.Vector3(6, 0, 16);
const kamHedef = new THREE.Vector3(6, 0, 16);
function kameraBoyutla() {
  const a = (wrap.clientWidth || window.innerWidth) / Math.max(1, wrap.clientHeight || window.innerHeight);
  C.top = aktifGorus / 2; C.bottom = -aktifGorus / 2;
  C.left = -aktifGorus * a / 2; C.right = aktifGorus * a / 2;
  C.updateProjectionMatrix();
}
kameraBoyutla();

const hemi = new THREE.HemisphereLight(0xf0f8ff, 0x165260, 1.38);
S.add(hemi);
const gunes = new THREE.DirectionalLight(0xffebc2, 2.55);
gunes.castShadow = true;
gunes.shadow.mapSize.set(1024, 1024);
Object.assign(gunes.shadow.camera, { left: -240, right: 240, top: 240, bottom: -240, near: 10, far: 620 });
gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.03;
S.add(gunes, gunes.target);

// Tek birleşik pmndrs/postprocessing EffectPass (multisampling: 0 -> Apple Metal %100 sıfır titreme!)
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
composer.addPass(new RenderPass(S, C));
const smaa = new SMAAEffect({ preset: SMAAPreset.MEDIUM });
const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.06, luminanceSmoothing: 0.24, intensity: 0.24, radius: 0.48 });
const tonlama = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
const vinyet = new VignetteEffect({ eskil: false, offset: 0.36, darkness: 0.26 });
composer.addPass(new EffectPass(C, smaa, bloom, tonlama, vinyet));

// =============================================================================
// 4. DOKU TABANLI 120 FPS AAA OKYANUS SHADER'I + MEVCUT DENİZ KIYASLAYICI
// =============================================================================
const oceanNormalTex = okyanusNormalDokuUret(512);
const reefSeabedTex  = siglikMercanDokuUret(512);
const foamTex        = kopukDokuUret(512);
const bosDoku        = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

// Mevcut oyun denizi (kıyaslama için)
const eskiDenizGrup = new THREE.Group();
S.add(eskiDenizGrup);
const eskiDeniz = denizKur(eskiDenizGrup);
eskiDenizGrup.visible = false;

// Yeni 120 FPS Doku Tabanlı AAA Okyanus
const okyanusGeo = new THREE.PlaneGeometry(1400, 1400, 96, 96);
okyanusGeo.rotateX(-Math.PI / 2);

const okyanusU = {
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uSunDir: { value: new THREE.Vector3(0.74, 0.40, -0.44).normalize() },
  uSunCol: { value: new THREE.Color(0xffe09c) },
  uSkyCol: { value: new THREE.Color(0x73bfd8) },
  uDeepCol: { value: new THREE.Color(0x062f3e) },
  uMidCol: { value: new THREE.Color(0x0d5c6c) },
  uShallowCol: { value: new THREE.Color(0x22afa6) },
  uSSSCol: { value: new THREE.Color(0x1fc7a2) },
  uWaveScale: { value: 1.0 },
  uNormalStr: { value: 1.18 },
  uSunPath: { value: 0.92 },
  uWhitecap: { value: 0.42 },
  uReefVis: { value: 0.92 },
  uCausticStr: { value: 0.82 },
  uFoamStr: { value: 0.88 },
  uSpeed: { value: 1.0 },
  uFresnelStr: { value: 0.56 },
  uSpecPow: { value: 160.0 },
  uSpecStr: { value: 1.25 },
  uCloudContrast: { value: 0.22 },
  uAtesYansima: { value: 0.45 },
  uKSag: { value: KAMERA_SAG.clone() },
  uKYuk: { value: KAMERA_YUKARI.clone() },
  uAdaMerkez: { value: new THREE.Vector2(ADA_CFG.x, ADA_CFG.z) },
  uAdaBoyut: { value: new THREE.Vector2(ADA_CFG.en * (1 + 2 * ADA_CFG.mpay), ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en) },
  uAdaMaske: { value: bosDoku },
  uWaveTex: { value: oceanNormalTex },
  uReefTex: { value: reefSeabedTex },
  uFoamTex: { value: foamTex },
  uGemiler: { value: [new THREE.Vector4(9e4, 9e4, 0, 0), new THREE.Vector4(9e4, 9e4, 0, 0)] },
  uIsikPos: { value: Array.from({ length: 4 }, () => new THREE.Vector4(9e4, 9e4, 24, 0)) }
};

const okyanusMat = new THREE.ShaderMaterial({
  uniforms: okyanusU,
  depthWrite: false,
  vertexShader: `
    uniform float uT, uSpeed, uWaveScale;
    varying vec3 vW;
    varying float vH;
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      float t = uT * uSpeed;
      float h = (sin(dot(w.xz, vec2(0.068, 0.042)) + t * 1.15) * 0.42
               + sin(dot(w.xz, vec2(-0.052, 0.078)) + t * 1.45) * 0.28
               + sin(dot(w.xz, vec2(0.115, -0.088)) + t * 1.95) * 0.14) * uWaveScale;
      w.y += h;
      vW = w.xyz;
      vH = h;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform float uT, uWaveScale, uNormalStr, uSunPath, uWhitecap, uReefVis, uCausticStr, uFoamStr, uSpeed;
    uniform float uFresnelStr, uSpecPow, uSpecStr, uCloudContrast, uAtesYansima;
    uniform vec3 uCam, uSunDir, uSunCol, uSkyCol, uDeepCol, uMidCol, uShallowCol, uSSSCol;
    uniform vec3 uKSag, uKYuk;
    uniform vec2 uAdaMerkez, uAdaBoyut;
    uniform sampler2D uAdaMaske, uWaveTex, uReefTex, uFoamTex;
    uniform vec4 uGemiler[2];
    uniform vec4 uIsikPos[4];
    varying vec3 vW;
    varying float vH;

    // NaN-guvenli (pow'suz!) sRGB <-> Linear donusumleri
    vec3 srgbToLin(vec3 c){
      c = clamp(c, 0.0, 2.0);
      return c * (c * (c * 0.305306 + 0.682171) + 0.012523);
    }

    vec2 adaUVAl(vec2 p){
      vec3 d = vec3(p.x - uAdaMerkez.x, 0.0, p.y - uAdaMerkez.y);
      return vec2(dot(d, uKSag) / uAdaBoyut.x + 0.5, dot(d, uKYuk) / uAdaBoyut.y + 0.5);
    }

    void main(){
      vec2 p = vW.xz;
      float t = uT * uSpeed;

      // 1) 3 Olcekli Ruzgar-Yonlu Gercek Okyanus Dalga Normali (0 fbm dongusu -> 120 FPS!)
      vec2 uv1 = p * 0.0095 + vec2(t * 0.014, -t * 0.008);
      vec2 uv2 = (mat2(0.95, -0.31, 0.31, 0.95) * p) * 0.024 + vec2(-t * 0.022, t * 0.015);
      vec2 uv3 = (mat2(0.86, 0.51, -0.51, 0.86) * p) * 0.068 + vec2(t * 0.038, t * 0.024);

      vec4 w1 = texture2D(uWaveTex, uv1);
      vec4 w2 = texture2D(uWaveTex, uv2);
      vec4 w3 = texture2D(uWaveTex, uv3);

      vec2 slope = (w1.xy * 2.0 - 1.0) * 0.54
                 + (w2.xy * 2.0 - 1.0) * 0.34
                 + (w3.xy * 2.0 - 1.0) * 0.22;
      float waveCrest = w1.b * 0.50 + w2.b * 0.34 + w3.b * 0.16;
      float crestFoamMask = w1.a * 0.55 + w2.a * 0.45;

      vec3 N = normalize(vec3(-slope.x * uNormalStr, 1.0, -slope.y * uNormalStr));
      vec3 V = normalize(uCam - vW);
      vec3 L = normalize(uSunDir);

      // 2) Derin -> Orta Okyanus + Yavas Akan Bulut Golgesi + Dalga Sirti SSS
      float genisTon = texture2D(uWaveTex, p * 0.0022 + vec2(t * 0.004, 0.002 * t)).b;
      float bulut = texture2D(uFoamTex, p * 0.0024 + vec2(t * 0.007, t * 0.004)).r;
      vec3 su = mix(uDeepCol, uMidCol, smoothstep(0.24, 0.78, genisTon * 0.72 + waveCrest * 0.28));

      // Dalga tepelerinden parlayan yesim/zumrut Subsurface Scattering
      float sss = smoothstep(0.46, 0.88, waveCrest) * (0.45 + 0.55 * max(0.0, dot(N, -L)));
      su = mix(su, uSSSCol, sss * 0.32);

      // 3) Ada Siglik Maskesi & Kristal Mercan/Kaya Tabani + Optik Kostikler!
      vec2 uvAda = adaUVAl(p);
      vec3 m = (uvAda.x < 0.0 || uvAda.x > 1.0 || uvAda.y < 0.0 || uvAda.y > 1.0) ? vec3(0.0) : texture2D(uAdaMaske, uvAda).rgb;
      float raf = m.r, kum = m.g, kiyi = m.b;

      // Adanin suya dusen yumusak golgesi
      vec2 gUv = adaUVAl(p + normalize(uSunDir.xz) * 14.0);
      float adaGolge = (gUv.x < 0.0 || gUv.x > 1.0 || gUv.y < 0.0 || gUv.y > 1.0) ? 0.0 : texture2D(uAdaMaske, gUv).g;

      if (raf > 0.01) {
        float sigMask = smoothstep(0.01, 0.62, raf);
        float kumMask = smoothstep(0.06, 0.68, kum);
        // Dalga kirilmasiyla su altinda hafifce titresen mercan, kaya ve kum tabani!
        vec2 dipUv = p * 0.0125 + N.xz * 0.022;
        vec4 reef = texture2D(uReefTex, dipUv);
        vec3 dipLin = srgbToLin(reef.rgb);

        // Cift katmanli optik kostik agi (0 dongu, saf doku!)
        float c1 = texture2D(uReefTex, p * 0.024 + N.xz * 0.032 + vec2(t * 0.018, -t * 0.012)).a;
        float c2 = texture2D(uReefTex, p * 0.031 - N.xz * 0.026 + vec2(-t * 0.014, t * 0.016)).a;
        float caustics = (c1 * 0.6 + c2 * 0.55) * uCausticStr;

        vec3 sigSu = mix(uShallowCol, dipLin * vec3(0.66, 1.05, 0.94), kumMask * 0.78 * uReefVis);
        sigSu += uShallowCol * 1.15 * caustics * (0.18 + 0.65 * kumMask);
        su = mix(su, sigSu, sigMask * 0.94);
      }

      // Adanin yumusak kiyi golgesi + akan bulut golgeleri
      float gMask = smoothstep(0.14, 0.70, adaGolge) * (1.0 - smoothstep(0.45, 0.78, kiyi));
      su *= 1.0 - gMask * 0.30;
      float bulutAydin = mix(1.0 - uCloudContrast, 1.0 + uCloudContrast * 0.45, smoothstep(0.18, 0.82, bulut));
      su *= bulutAydin;

      // 4) Ince Dantel Kiyi Dalga Kirilmasi (Kopuk Dokusuyla!)
      float f1 = texture2D(uFoamTex, p * 0.028 + vec2(t * 0.022, -t * 0.014)).r;
      float f2 = texture2D(uFoamTex, p * 0.064 - vec2(t * 0.018, t * 0.024)).r;
      float lacyFoam = clamp(f1 * 0.68 + f2 * 0.52, 0.0, 1.0);

      if (kiyi > 0.10) {
        float nefes = sin(t * 1.65 + f1 * 5.0) * 0.035;
        float kd = kiyi + nefes;
        float disSurf = smoothstep(0.14, 0.25, kd) * (1.0 - smoothstep(0.28, 0.40, kd));
        float icSurf  = smoothstep(0.36, 0.48, kd) * (1.0 - smoothstep(0.55, 0.68, kd));
        float kKopuk = clamp((disSurf * 0.75 + icSurf * 0.92) * smoothstep(0.22, 0.72, lacyFoam) * uFoamStr, 0.0, 0.86);
        su = mix(su, vec3(0.86, 0.94, 0.98), kKopuk);
      }

      // 5) Ruzgarla Savrulan Dalga Tepesi Kopuk Seritleri (Referans gorseldeki ince beyaz seritler!)
      float serit = texture2D(uFoamTex, vec2(p.x * 0.016 + t * 0.015, p.y * 0.042 - t * 0.008)).r;
      float wc = smoothstep(0.62 - uWhitecap * 0.16, 0.90 - uWhitecap * 0.12, crestFoamMask * 0.72 + serit * 0.46);
      su = mix(su, vec3(0.82, 0.92, 0.96), wc * uWhitecap * 0.65);

      // 6) Gemilerin Su Alti Temas Golgesi (gercek gemi izi & pruva kopugu efektler.js'ten gelir!)
      for (int i = 0; i < 2; i++) {
        vec4 g = uGemiler[i];
        vec2 dp = p - g.xy;
        if (dot(dp, dp) < 700.0) {
          float ca = cos(-g.z), sa = sin(-g.z);
          vec2 loc = vec2(dp.x * ca - dp.y * sa, dp.x * sa + dp.y * ca);
          float ao = exp(-((loc.x * loc.x) / 145.0 + (loc.y * loc.y) / 24.0));
          su *= 1.0 - ao * 0.36;
        }
      }

      // 7) Fiziksel Fresnel Gokyuzu Yansimasi + Sag Okyanusta Altin Gunes Seridi (Referans 1:1!)
      float NdotV = max(0.0, dot(N, V));
      float om = 1.0 - NdotV;
      float fresnel = 0.04 + 0.96 * (om * om * om * om);
      float sagAydin = smoothstep(-90.0, 240.0, dot(vec3(p.x - uAdaMerkez.x, 0.0, p.y - uAdaMerkez.y), uKSag));
      vec3 skyRef = mix(uSkyCol, uSunCol * 1.18, sagAydin * 0.58 * uSunPath);
      su = mix(su, skyRef, clamp(fresnel * uFresnelStr * (0.82 + 0.45 * sagAydin), 0.0, 0.78));

      // Genis ipek gunes yansimasi + jilet gibi elmas pariltilar (NaN-guvenli!)
      vec3 H = normalize(L + V);
      float ndh = max(1e-4, dot(N, H));
      float specGenis = pow(ndh, 28.0) * (0.22 + 0.55 * sagAydin * uSunPath);
      float specElmas = pow(ndh, uSpecPow) * uSpecStr * (0.65 + 0.75 * sagAydin);
      su += uSunCol * (specGenis + specElmas) * bulutAydin;

      // 8) Fener & Kafatasi Mesalesi Suda Titresen Sicak Yansimalari (Cizgisiz, organik doku kirilmali!)
      for (int i = 0; i < 4; i++) {
        vec4 lp = uIsikPos[i];
        if (lp.w <= 0.001) continue;
        vec2 dp = p - lp.xy;
        float sx = dot(vec3(dp.x, 0.0, dp.y), uKSag);
        float sy = dot(vec3(dp.x, 0.0, dp.y), uKYuk);
        float r = max(8.0, lp.z);
        float d2 = (sx * sx) / (r * r * 0.34) + (sy * sy) / (r * r * 1.45);
        if (d2 < 5.2) {
          float fall = exp(-d2 * 1.25);
          float kir = smoothstep(0.28, 0.80, waveCrest * 0.65 + f2 * 0.45);
          su += vec3(1.15, 0.48, 0.10) * fall * (0.24 + 0.95 * kir) * lp.w * uAtesYansima;
        }
      }

      gl_FragColor = vec4(su, 1.0);
    }`
});

const okyanusMesh = new THREE.Mesh(okyanusGeo, okyanusMat);
okyanusMesh.renderOrder = -2;
S.add(okyanusMesh);

const golgeDuzlem = new THREE.Mesh(
  new THREE.PlaneGeometry(540, 540),
  new THREE.ShadowMaterial({ opacity: 0.42, depthWrite: false })
);
golgeDuzlem.rotation.x = -Math.PI / 2;
golgeDuzlem.position.y = 0.42;
golgeDuzlem.receiveShadow = true;
golgeDuzlem.renderOrder = 0;
S.add(golgeDuzlem);

// =============================================================================
// 5. 4K ANA ADA (flow_l_kita.webp) + KÖPRÜ ÜSTÜ + 2 GERÇEK 3D GEMİ & KÖPÜK İZİ
// =============================================================================
const texLoader = new THREE.TextureLoader();
const adaMats = [];

function adaMaskeYap(img) {
  const W = 256, oran = img.height / img.width;
  const iw = W / (1 + 2 * ADA_CFG.mpay), ih = iw * oran, pad = iw * ADA_CFG.mpay;
  const H = Math.max(2, Math.round(ih + 2 * pad));
  const blur = (px) => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, pad, pad, iw, ih); g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };
  const k0 = blur(ADA_CFG.blurPx), k1 = blur(Math.max(3, Math.round(ADA_CFG.blurPx * 0.45))), k2 = blur(2.5);
  const outCv = document.createElement('canvas'); outCv.width = W; outCv.height = H;
  const og = outCv.getContext('2d'), out = og.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4] = k0.data[i * 4 + 3];
    out.data[i * 4 + 1] = k1.data[i * 4 + 3];
    out.data[i * 4 + 2] = k2.data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  og.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(outCv);
  kiyi.generateMipmaps = false; kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;
  return kiyi;
}

function adaMatYap(tex) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uSicak: { value: new THREE.Color(0xfff0d4) },
      uGolge: { value: new THREE.Color(0x0d5762) },
      uKiyi:  { value: new THREE.Color(0x168a8f) }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D uTex; uniform vec3 uSicak, uGolge, uKiyi;
      varying vec2 vUv;
      vec3 linToSrgb(vec3 c){ c = max(c, vec3(0.0)); vec3 s1 = sqrt(c), s2 = sqrt(s1), s3 = sqrt(s2); return clamp(0.6620027*s1 + 0.6841221*s2 - 0.3235836*s3 - 0.0225411*c, 0.0, 1.0); }
      vec3 srgbToLin(vec3 c){ c = clamp(c, 0.0, 1.2); return c * (c * (c * 0.305306 + 0.682171) + 0.012523); }
      void main(){
        vec4 c = texture2D(uTex, vUv);
        if (c.a < 0.02) discard;
        vec3 col = c.rgb;
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(luma), col, 1.15);
        col = mix(col, linToSrgb(uGolge) * (0.60 + luma * 0.55), (1.0 - smoothstep(0.16, 0.68, luma)) * 0.12);
        col = mix(col, col * linToSrgb(uSicak) * 1.03, smoothstep(0.48, 0.92, luma) * 0.09);
        float kenarA = smoothstep(0.02, 0.42, c.a);
        col = mix(col, linToSrgb(uKiyi), (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.42);
        gl_FragColor = vec4(srgbToLin(col), kenarA);
      }`,
    transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide
  });
  adaMats.push(m);
  return m;
}

function adaUvToSea(u, v) {
  const p = new THREE.Vector3(ADA_CFG.x, 0, ADA_CFG.z)
    .addScaledVector(KAMERA_SAG, (u - 0.5) * ADA_CFG.en)
    .addScaledVector(KAMERA_YUKARI, (v - 0.5) * ADA_CFG.boy);
  const t = -p.y / KAMERA_YON.y;
  return new THREE.Vector3(p.x + KAMERA_YON.x * t, 0, p.z + KAMERA_YON.z * t);
}

// Fener, kafatası göz/ağız yansıma noktaları (su yüzeyinde!)
const yansimaNoktalari = [
  { p: adaUvToSea(0.950, 0.34), r: 38, g: 1.05 }, // Sağ fener kulesi
  { p: adaUvToSea(0.305, 0.30), r: 22, g: 0.78 }, // Kafatası mağara ağzı
  { p: adaUvToSea(0.246, 0.18), r: 16, g: 0.52 }  // Sol iskele feneri
];

// 2 Gerçek 3D Gemi (Sancak + Refakat) + Dantel Köpük Şeridi (Wake)
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaObj = gemiYap(elitModel.armaDna);
anaObj.grup.scale.setScalar(1.25);
S.add(anaObj.grup);
govdeBoyaUygula({ bitis: 'zirhli', govde: '#151215', guverte: '#2d1f16', serit: '#d99838', susleme: '#ffcf6e' });
const anaYelken = () => yelkenFloatUygula({ paketId: 'kara_lotus', gorselId: 'kara_lotus', float: 0.04, tohum: 701 });
anaYelken();
yelkenGorselleriHazir(anaYelken);

const npcObj = dusmanGemisi(anaObj, { protoTip: 'amiral', gorselId: 'altin_kartal', float: 0.04, glbTema: 'kraliyet', bayrak: 0xf5c443 });
npcObj.scale.setScalar(1.16);
S.add(npcObj);

// Gerçek oyun gemi izi sistemi (efektler.js: suHatti + kurdele + pruva köpüğü & serpinti — 1:1 birebir!)
const fx = efektlerKur(S);

const gemiler = [
  {
    mesh: anaObj.grup, oyuncuMu: true, boyC: anaObj.govdeUzunluk || 1.25,
    s: { x: -32, z: 74, h: 0.34, v: 13.5, hp: 500, dead: 0, gemiOlcek: 1.25, ph: 0.1 },
    otomatik: true, hedefX: null, hedefZ: null,
    faz: 0.4, rX: 102, rZ: 24, cx: 4, cz: 84, hiz: 0.15
  },
  {
    mesh: npcObj, oyuncuMu: false, boyC: 1.18,
    s: { x: 185, z: -70, h: 2.30, v: 12.0, hp: 500, dead: 0, gemiOlcek: 1.16, ph: 1.7 },
    otomatik: true, hedefX: null, hedefZ: null,
    faz: 2.6, rX: 62, rZ: 34, cx: 185, cz: -74, hiz: 0.19
  }
];

// =============================================================================
// 6. STİL UYGULAYICI & UI KARTLARI
// =============================================================================
let aktifIdx = 0;
const izgaraEl = document.getElementById('kart-izgara');
const aciklamaEl = document.getElementById('secili-aciklama');

function stilUygula(idx) {
  aktifIdx = idx;
  const s = DENIZ_STILLERI[idx];
  document.querySelectorAll('.deniz-kart').forEach((el, i) => el.classList.toggle('secili', i === idx));
  aciklamaEl.innerHTML = `<b>${s.no}. ${s.ad}:</b> ${s.detay}`;

  if (s.mevcutMu) {
    okyanusMesh.visible = false;
    golgeDuzlem.visible = false;
    eskiDenizGrup.visible = true;
    S.background.setHex(0x3a9fbd);
    hemi.color.setHex(0xf2f9ff); hemi.groundColor.setHex(0x245566); hemi.intensity = 1.38;
    gunes.color.setHex(0xfff1d6); gunes.intensity = 2.55;
    for (const m of adaMats) {
      m.uniforms.uSicak.value.setHex(0xf6ead0);
      m.uniforms.uGolge.value.setHex(0x147b89);
      m.uniforms.uKiyi.value.setHex(0x1a8799);
    }
    return;
  }

  const c = s.cfg;
  okyanusMesh.visible = true;
  golgeDuzlem.visible = true;
  eskiDenizGrup.visible = false;

  S.background.setHex(c.bg);
  okyanusU.uDeepCol.value.setHex(c.deep);
  okyanusU.uMidCol.value.setHex(c.mid);
  okyanusU.uShallowCol.value.setHex(c.shallow);
  okyanusU.uSSSCol.value.setHex(c.sss);
  okyanusU.uSkyCol.value.setHex(c.sky);
  okyanusU.uSunCol.value.setHex(c.sunCol);
  okyanusU.uSunDir.value.set(...c.sunDir).normalize();
  okyanusU.uWaveScale.value = c.waveScale;
  okyanusU.uNormalStr.value = c.normalStr;
  okyanusU.uSunPath.value = c.sunPath;
  okyanusU.uWhitecap.value = c.whitecap;
  okyanusU.uReefVis.value = c.reefVis;
  okyanusU.uCausticStr.value = c.causticStr;
  okyanusU.uFoamStr.value = c.foamStr;
  okyanusU.uSpeed.value = c.speed;
  okyanusU.uFresnelStr.value = c.fresnelStr;
  okyanusU.uSpecPow.value = c.specPow;
  okyanusU.uSpecStr.value = c.specStr;
  okyanusU.uCloudContrast.value = c.cloudContrast;
  okyanusU.uAtesYansima.value = s.id === 'altin_sinematik' ? 1.05 : s.id === 'firtina_zumrut' ? 0.72 : 0.48;

  hemi.color.setHex(c.hemiU); hemi.groundColor.setHex(c.hemiA); hemi.intensity = c.hemiG;
  gunes.color.setHex(c.gunesC); gunes.intensity = c.gunesG;
  for (const m of adaMats) {
    m.uniforms.uSicak.value.setHex(c.adaSicak);
    m.uniforms.uGolge.value.setHex(c.adaGolge);
    m.uniforms.uKiyi.value.setHex(c.shallow);
  }
}

DENIZ_STILLERI.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'deniz-kart' + (s.mevcutMu ? ' mevcut' : '') + (i === 0 ? ' secili' : '');
  b.innerHTML = `
    <div class="kart-ust">
      <span class="kart-no">${s.mevcutMu ? 'KIYAS [0]' : 'SEÇENEK ' + s.no}</span>
      <span class="renk-serit">${s.renkler.map(r => `<i style="background:${r}"></i>`).join('')}</span>
    </div>
    <div class="kart-ad">${s.ad}</div>
    <div class="kart-alt">${s.alt}</div>
  `;
  b.onclick = () => stilUygula(i);
  izgaraEl.appendChild(b);
});

// Kamera presetleri & etkileşim
document.querySelectorAll('[data-kam]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('[data-kam]').forEach(x => x.classList.toggle('aktif', x === btn));
    if (btn.dataset.kam === 'oyun') { kamHedef.set(6, 0, 16); hedefGorus = 270; }
    else if (btn.dataset.kam === 'yakin') { kamHedef.set(-34, 0, 56); hedefGorus = 140; }
    else { kamHedef.set(6, 0, 10); hedefGorus = 335; }
  };
});
document.getElementById('btn-hud').onclick = () => document.body.classList.add('hud-gizli');
document.getElementById('hud-ac').onclick = () => document.body.classList.remove('hud-gizli');

const tus = {};
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.key >= '1' && e.key <= '5') stilUygula(Number(e.key) - 1);
  else if (e.key === '0') stilUygula(5);
  else if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('hud-gizli');
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
const suDuz = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tikV = new THREE.Vector3();
R.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

let pan = false, mx = 0, my = 0;
R.domElement.addEventListener('mousedown', (e) => {
  if (e.button === 2) {
    ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, C);
    if (raycaster.ray.intersectPlane(suDuz, tikV)) {
      gemiler[0].hedefX = tikV.x;
      gemiler[0].hedefZ = tikV.z;
      gemiler[0].otomatik = false;
    }
    return;
  }
  if (e.button === 0) { pan = true; mx = e.clientX; my = e.clientY; R.domElement.style.cursor = 'grabbing'; }
});
window.addEventListener('mousemove', (e) => {
  if (!pan) return;
  const dx = e.clientX - mx, dy = e.clientY - my; mx = e.clientX; my = e.clientY;
  const sc = aktifGorus / Math.max(1, window.innerHeight);
  kamHedef.addScaledVector(KAMERA_SAG, -dx * sc);
  kamHedef.addScaledVector(KAMERA_YUKARI, dy * sc);
  kamHedef.x = Math.max(-240, Math.min(240, kamHedef.x));
  kamHedef.z = Math.max(-180, Math.min(220, kamHedef.z));
});
window.addEventListener('mouseup', () => { pan = false; R.domElement.style.cursor = 'default'; });
R.domElement.addEventListener('wheel', (e) => { hedefGorus = Math.max(96, Math.min(420, hedefGorus + e.deltaY * 0.16)); }, { passive: true });
window.addEventListener('resize', () => {
  const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || window.innerHeight;
  R.setPixelRatio(dpr); R.setSize(w, h); composer.setSize(w, h); kameraBoyutla();
});

// 4K Ada Yükleme
async function baslat() {
  const yukle = (url) => new Promise((res, rej) => texLoader.load(url, t => { t.anisotropy = 8; res(t); }, undefined, rej));
  const [anaTex, ustTex] = await Promise.all([yukle(ADA_CFG.dosya), yukle(ADA_CFG.ustKatman)]);
  const kiyi = adaMaskeYap(anaTex.image);

  const adaMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), adaMatYap(anaTex));
  adaMesh.quaternion.copy(KAMERA_DONUS);
  adaMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  adaMesh.renderOrder = -1;
  S.add(adaMesh);

  const ustMat = adaMatYap(ustTex); ustMat.depthTest = false;
  const ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), ustMat);
  ustMesh.quaternion.copy(KAMERA_DONUS);
  ustMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  ustMesh.renderOrder = 10;
  S.add(ustMesh);

  okyanusU.uAdaMaske.value = kiyi;
  eskiDeniz.adaMaskesi(0, kiyi, ADA_CFG.x, ADA_CFG.z, ADA_CFG.en * (1 + 2 * ADA_CFG.mpay), ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en, false);
  stilUygula(0);
  document.getElementById('yukleniyor')?.classList.add('bitti');
}
baslat();

// =============================================================================
// 7. CANLI 120 FPS ANİMASYON DÖNGÜSÜ
// =============================================================================
const statEl = document.getElementById('stat');
let son = performance.now(), t = 0, fr = 0, fSay = 0, fSure = 0, msToplam = 0;

function aciFark(hedef, mevcut) {
  let d = hedef - mevcut;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - son) / 1000);
  son = simdi; t += dt; fr++;
  const t0 = performance.now();

  aktifGorus += (hedefGorus - aktifGorus) * Math.min(1, dt * 8);
  if (Math.abs(hedefGorus - aktifGorus) > 0.05) kameraBoyutla();
  kamOdak.lerp(kamHedef, Math.min(1, dt * 8));
  C.position.copy(kamOdak).addScaledVector(KAMERA_YON, 620);
  C.lookAt(kamOdak);

  // Gemiler + Gerçek Oyun Gemi İzi (fx.gemiSuIzi: suHatti + kurdele + pruva köpüğü & serpinti!)
  for (let i = 0; i < gemiler.length; i++) {
    const g = gemiler[i], s = g.s;
    const eskiX = s.x, eskiZ = s.z;
    if (i === 0) {
      let ax = 0, az = 0;
      if (tus.KeyW || tus.ArrowUp) az -= 1;
      if (tus.KeyS || tus.ArrowDown) az += 1;
      if (tus.KeyA || tus.ArrowLeft) ax -= 1;
      if (tus.KeyD || tus.ArrowRight) ax += 1;
      if (ax || az) {
        g.otomatik = false; g.hedefX = null;
        s.h += aciFark(Math.atan2(-az, ax), s.h) * Math.min(1, dt * 3.8);
        s.v = 16.5;
        s.x += Math.cos(s.h) * s.v * dt;
        s.z -= Math.sin(s.h) * s.v * dt;
      } else if (g.hedefX !== null) {
        const dx = g.hedefX - s.x, dz = g.hedefZ - s.z, d = Math.hypot(dx, dz);
        if (d < 4) { g.hedefX = null; s.v = Math.max(0, s.v - dt * 14); }
        else {
          s.h += aciFark(Math.atan2(-dz, dx), s.h) * Math.min(1, dt * 3.5);
          s.v = 15.5;
          s.x += Math.cos(s.h) * s.v * dt;
          s.z -= Math.sin(s.h) * s.v * dt;
        }
      } else if (g.otomatik) {
        g.faz += dt * g.hiz;
        const nx = g.cx + Math.cos(g.faz) * g.rX;
        const nz = g.cz + Math.sin(g.faz * 2) * g.rZ;
        s.h = Math.atan2(-(nz - s.z), nx - s.x);
        s.x = nx; s.z = nz;
        s.v = Math.hypot(s.x - eskiX, s.z - eskiZ) / Math.max(0.001, dt);
      } else {
        s.v = Math.max(0, s.v - dt * 12);
        s.x += Math.cos(s.h) * s.v * dt;
        s.z -= Math.sin(s.h) * s.v * dt;
      }
    } else {
      g.faz += dt * g.hiz;
      const nx = g.cx + Math.cos(g.faz) * g.rX;
      const nz = g.cz + Math.sin(g.faz) * g.rZ;
      s.h = Math.atan2(-(nz - s.z), nx - s.x);
      s.x = nx; s.z = nz;
      s.v = Math.hypot(s.x - eskiX, s.z - eskiZ) / Math.max(0.001, dt);
    }

    const h0 = dalga(s.x, s.z, t);
    gemiPoz(g.mesh, s, t, g.oyuncuMu ? 1 : 0, dt);
    fx.gemiSuIzi(s, h0, t, fr, g.oyuncuMu, dt, g.boyC);
    okyanusU.uGemiler.value[i].set(s.x, s.z, s.h, s.v);
  }
  fx.guncelle(dt, t);
  yelkenGuncelle(anaObj, t, 1.0);

  // Su yansımaları (3 ada meşalesi + sancak gemisi kıç feneri)
  for (let i = 0; i < 3; i++) {
    const y = yansimaNoktalari[i];
    const tit = 0.88 + 0.12 * Math.sin(t * 7.2 + i * 2.1);
    okyanusU.uIsikPos.value[i].set(y.p.x, y.p.z, y.r, y.g * tit);
  }
  const s0 = gemiler[0].s;
  okyanusU.uIsikPos.value[3].set(s0.x - Math.cos(s0.h) * 8.5, s0.z + Math.sin(s0.h) * 8.5, 16, 0.55);

  // Güneş & deniz konumu
  const gunesDir = okyanusU.uSunDir.value;
  gunes.target.position.copy(kamOdak);
  gunes.position.copy(kamOdak).addScaledVector(gunesDir, 260);
  okyanusU.uT.value = t;
  okyanusU.uCam.value.copy(C.position);
  okyanusMesh.position.set(kamOdak.x, 0, kamOdak.z);
  golgeDuzlem.position.set(kamOdak.x, 0.42, kamOdak.z);

  if (eskiDenizGrup.visible) {
    eskiDeniz.guncelle(t, C, kamOdak.x, kamOdak.z, 900, 1200);
  }

  R.setRenderTarget(null);
  composer.render();

  msToplam += (performance.now() - t0);
  fSay++; fSure += dt;
  if (fSure >= 0.45) {
    const fps = Math.round(fSay / fSure);
    const ms = (msToplam / fSay).toFixed(2);
    const s = DENIZ_STILLERI[aktifIdx];
    statEl.textContent = `${fps} FPS · ${ms} ms/kare · Aktif: ${s.ad} · Three.js 0.187 + AgX`;
    fSay = 0; fSure = 0; msToplam = 0;
  }
}
requestAnimationFrame(dongu);
