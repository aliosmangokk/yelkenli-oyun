// ÖNEMLİ (99-kod-uyarilari.md): Oyun içi r128/r187 canlı renk düzenini %100 birebir korumak için İLK import!
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { GUNES, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI, ESKI_ISIK, SIS } from './render/sahne.js';
import {
  gemiYap, gemiPoz, dusmanGemisi, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { denizKur } from './render/deniz.js';
import { efektlerKur } from './render/efektler.js';
import { dalga } from '../../shared/sim.js';

// =============================================================================
// 1. 10 FARKLI OPTİK MİMARİLİ AAA DENİZ SHADER TANIMI + MEVCUT DENİZ KIYASI
//    (Tümü doku tabanlı, sıfır fbm/voronoi döngüsü, Zero-GC, 120+ FPS!)
// =============================================================================
const DENIZ_STILLERI = [
  {
    id: 'sot_zumrut_sss',
    no: '1',
    tus: '1',
    ad: 'Karayip Zümrüt SSS',
    alt: 'Sea of Thieves · Sıfır dikişli kıyı & dalga içi yeşim ışık',
    teknik: 'Trochoidal Dalga + Subsurface Scattering + Kıyı Erimesi',
    detay: 'Adanın kendi lagün tonuyla %100 dikişsiz birleşen Karayip turkuazı; dalga tepelerinden parlayan yeşim SSS hacmi ve gerçek kıyı hattında yumuşak nefes alan köpük.',
    renkler: ['#0a556b', '#198694', '#24a8a6', '#3ef2c6'],
    cfg: {
      mod: 1,
      bg: 0x2f95b0, sis: 0x7fdce6,
      deep: 0x0a556b, mid: 0x198694, shallow: 0x23a3a1, sss: 0x3bf0c4,
      sky: 0x76cfe6, sunCol: 0xfff3d1, sunDir: [-0.52, 0.80, 0.42],
      waveScale: 1.00, normalStr: 1.14, sssStr: 0.44, fresnelStr: 0.34,
      reefVis: 0.46, causticStr: 0.48, foamStr: 0.56, whitecap: 0.28,
      specPow: 115.0, specStr: 0.54, sunPath: 0.52, cloudStr: 0.15, speed: 1.00,
      atesStr: 0.25, hemiU: 0xf2f9ff, hemiA: 0x225a6a, hemiG: 0.95, gunesC: 0xfff3dc, gunesG: 1.38,
      adaKiyi: 0x33adaa, adaLagun: 0x147b89, adaGunes: 0xf6ead0
    }
  },
  {
    id: 'black_flag_resif',
    no: '2',
    tus: '2',
    ad: 'Black Flag Mercan Resifi',
    alt: 'Beer-Lambert berraklık · Mercan taban & çift kostik',
    teknik: 'Beer-Lambert Soğurma + Kırılmalı Resif + Çift Kostik',
    detay: 'Fiziksel derinlik soğurmasıyla kıyıda cam gibi şeffaflaşan turkuaz sığlık, dalgayla kırılan mercan/kaya tabanı ve dans eden çift katmanlı güneş kostiği.',
    renkler: ['#094e66', '#16879c', '#36d6c9', '#ffe8a3'],
    cfg: {
      mod: 2,
      bg: 0x2c8fa8, sis: 0x84e3ec,
      deep: 0x094b63, mid: 0x158499, shallow: 0x35cfc4, sss: 0x34e8c0,
      sky: 0x82daf0, sunCol: 0xfff0c2, sunDir: [-0.46, 0.82, 0.44],
      waveScale: 0.95, normalStr: 1.05, sssStr: 0.34, fresnelStr: 0.38,
      reefVis: 1.12, causticStr: 1.15, foamStr: 0.84, whitecap: 0.24,
      specPow: 145.0, specStr: 0.62, sunPath: 0.50, cloudStr: 0.12, speed: 0.98,
      atesStr: 0.22, hemiU: 0xf4fbff, hemiA: 0x216272, hemiG: 0.98, gunesC: 0xfff5de, gunesG: 1.42,
      adaKiyi: 0x1c919e, adaLagun: 0x15808e, adaGunes: 0xf8eed6
    }
  },
  {
    id: 'aoe4_ipek_elmas',
    no: '3',
    tus: '3',
    ad: 'İpek Strateji & Elmas Glint',
    alt: 'AoE4 / Anno 1800 · Maksimum savaş okunabilirliği',
    teknik: 'Dual-Lobe GGX İpek Yansıma + Stokaistik Mikro-Elmas',
    detay: '55° 2.5D kamera için kalibre edilmiş asil safir-turkuaz; gemileri ve gülleleri mücevher gibi öne çıkarır, 2K ekranda titremeyen binlerce mikro elmas kıvılcımı çakar.',
    renkler: ['#083c54', '#126b82', '#26a8ad', '#ffffff'],
    cfg: {
      mod: 3,
      bg: 0x227794, sis: 0x76c9db,
      deep: 0x083b52, mid: 0x126a80, shallow: 0x26a6ab, sss: 0x25c4b4,
      sky: 0x74c2dc, sunCol: 0xfff8e8, sunDir: [-0.52, 0.80, 0.42],
      waveScale: 0.90, normalStr: 1.12, sssStr: 0.26, fresnelStr: 0.50,
      reefVis: 0.72, causticStr: 0.62, foamStr: 0.78, whitecap: 0.26,
      specPow: 190.0, specStr: 0.85, sunPath: 0.65, cloudStr: 0.18, speed: 0.92,
      atesStr: 0.25, hemiU: 0xf0f8ff, hemiA: 0x1d4d5e, hemiG: 0.95, gunesC: 0xfff4e0, gunesG: 1.38,
      adaKiyi: 0x16788a, adaLagun: 0x126b7d, adaGunes: 0xf6ead0
    }
  },
  {
    id: 'akdeniz_kiyi_akinti',
    no: '4',
    tus: '4',
    ad: 'Akdeniz Safir & Kıyı Sarma',
    alt: 'Flow-Wrap · Koyların şekline göre bükülen dalgalar',
    teknik: 'Ada Gradyanı Flow-Wrapping + Ege Kobalt-Turkuaz',
    detay: 'Ada kıyı maskesinin eğiminden gerçek zamanlı akıntı yönü çıkarır: dalgalar ve dantel köpükler dümdüz geçmez, koyların içine paralel kıvrılarak kıyıya vurur!',
    renkler: ['#093d6b', '#137299', '#32c9c2', '#e8fbff'],
    cfg: {
      mod: 4,
      bg: 0x2176a1, sis: 0x7ad0eb,
      deep: 0x093e69, mid: 0x13749c, shallow: 0x32c7c0, sss: 0x2ee0cc,
      sky: 0x7cc8ed, sunCol: 0xfff6e3, sunDir: [-0.48, 0.81, 0.43],
      waveScale: 0.98, normalStr: 1.18, sssStr: 0.36, fresnelStr: 0.48,
      reefVis: 0.88, causticStr: 0.84, foamStr: 1.02, whitecap: 0.30,
      specPow: 140.0, specStr: 0.66, sunPath: 0.58, cloudStr: 0.15, speed: 0.96,
      atesStr: 0.24, hemiU: 0xf2f9ff, hemiA: 0x1e536e, hemiG: 0.96, gunesC: 0xfff4de, gunesG: 1.40,
      adaKiyi: 0x18849c, adaLagun: 0x14708a, adaGunes: 0xf7eed8
    }
  },
  {
    id: 'skull_altin_saat',
    no: '5',
    tus: '5',
    ad: 'Altın Saat & Fener Yansıması',
    alt: 'Skull & Bones · Kehribar güneş sütunu & canlı meşale',
    teknik: 'Anizotropik GGX Güneş Yolu + Noktasal Ateş Yansıması',
    detay: 'Derin zümrüt-petrol dalgalar üzerinde uzanan sıcak kehribar güneş yolu; adadaki fenerin, kafatası ateşinin ve gemi kıç fenerinin suda titreşen canlı yansımaları.',
    renkler: ['#083545', '#156773', '#2ab0a2', '#ffb85c'],
    cfg: {
      mod: 5,
      bg: 0x266573, sis: 0xd9b07e,
      deep: 0x083444, mid: 0x156572, shallow: 0x29ab9e, sss: 0x2fd1aa,
      sky: 0xd99b6c, sunCol: 0xffc470, sunDir: [0.62, 0.42, 0.48],
      waveScale: 1.02, normalStr: 1.24, sssStr: 0.38, fresnelStr: 0.56,
      reefVis: 0.80, causticStr: 0.72, foamStr: 0.84, whitecap: 0.32,
      specPow: 85.0, specStr: 0.92, sunPath: 1.25, cloudStr: 0.22, speed: 0.94,
      atesStr: 1.15, hemiU: 0xffe6c4, hemiA: 0x1c4b57, hemiG: 0.94, gunesC: 0xffd199, gunesG: 1.44,
      adaKiyi: 0x197a80, adaLagun: 0x15636e, adaGunes: 0xffdfb0
    }
  },
  {
    id: 'paralaks_cam_lagun',
    no: '6',
    tus: '6',
    ad: 'Paralaks Cam Lagün',
    alt: 'Snell Kırılması · Sıfır dikişli 3B katmanlı cam sığlık',
    teknik: 'Kıyıya Kenetli Snell Parallax + Çift Derinlikli Kostik',
    detay: 'Kıyı birleşiminde kayma yapmayan (kıyıya kenetli) Snell 1.333 paralaks kırılması; cam berraklığındaki lagün altında 2 farklı derinlikte kum dalgaları ve kostik ağı süzülür.',
    renkler: ['#0b5c73', '#1b919e', '#2dbab4', '#fff9db'],
    cfg: {
      mod: 6,
      bg: 0x3199b0, sis: 0x8be8ee,
      deep: 0x0b5c73, mid: 0x1b919e, shallow: 0x2bb5b0, sss: 0x45f0d2,
      sky: 0x84dcf0, sunCol: 0xfff7dc, sunDir: [-0.50, 0.82, 0.40],
      waveScale: 0.88, normalStr: 1.00, sssStr: 0.38, fresnelStr: 0.30,
      reefVis: 0.64, causticStr: 0.78, foamStr: 0.52, whitecap: 0.20,
      specPow: 165.0, specStr: 0.66, sunPath: 0.50, cloudStr: 0.10, speed: 0.90,
      atesStr: 0.20, hemiU: 0xf6fcff, hemiA: 0x256c7a, hemiG: 0.98, gunesC: 0xfff6e2, gunesG: 1.40,
      adaKiyi: 0x40bfbb, adaLagun: 0x18838e, adaGunes: 0xf8efd8
    }
  },
  {
    id: 'firtina_demir_tac',
    no: '7',
    tus: '7',
    ad: 'Fırtınalı Demir Taç',
    alt: 'Map 3 Savaş · Rüzgâr köpük şeritleri & bulut gölgesi',
    teknik: 'Jacobian Whitecaps + Langmuir Rüzgâr Şeridi + Bulut Gölgesi',
    detay: 'Çalkantılı ağır savaş okyanusu: rüzgâr yönünde savrulan Langmuir köpük çizgileri, kırılan beyaz dalga sırtları ve su üstünde süzülen fırtına bulutu gölgeleri.',
    renkler: ['#062b38', '#115461', '#269e94', '#ccebf5'],
    cfg: {
      mod: 7,
      bg: 0x1c5363, sis: 0x6ea6b8,
      deep: 0x062a38, mid: 0x105361, shallow: 0x228f8a, sss: 0x29bfaa,
      sky: 0x6ca2b8, sunCol: 0xdcf0fa, sunDir: [-0.44, 0.76, 0.48],
      waveScale: 1.28, normalStr: 1.48, sssStr: 0.42, fresnelStr: 0.58,
      reefVis: 0.58, causticStr: 0.42, foamStr: 1.08, whitecap: 0.88,
      specPow: 105.0, specStr: 0.56, sunPath: 0.48, cloudStr: 0.34, speed: 1.32,
      atesStr: 0.45, hemiU: 0xdbeeff, hemiA: 0x163d4a, hemiG: 0.90, gunesC: 0xe6f3fc, gunesG: 1.28,
      adaKiyi: 0x146873, adaLagun: 0x105561, adaGunes: 0xe6eef5
    }
  },
  {
    id: 'donmus_kuzey_fiyort',
    no: '8',
    tus: '8',
    ad: 'Donmuş Kuzey & Aurora',
    alt: 'Map 2 Özel · Kırık buz (slush-ice) & Kuzey Işıkları',
    teknik: 'Voronoi Frazil Buz Plakaları + Aurora Borealis Yansıması',
    detay: 'Map 2 (Donmuş Kuzey Fiyordu) için özel kutup denizi: çelik-safir soğuk su, kıyı ve dalga çukurlarında yüzen kırık buz tabakası ve suda süzülen yeşil-mor Aurora yansıması!',
    renkler: ['#072c42', '#135573', '#7cd8f0', '#4df5b5'],
    cfg: {
      mod: 8,
      bg: 0x1d5873, sis: 0xa6d4e6,
      deep: 0x072b40, mid: 0x135370, shallow: 0x2d8da8, sss: 0x4ad4e8,
      sky: 0x8cc6de, sunCol: 0xe8f7ff, sunDir: [-0.48, 0.78, 0.42],
      waveScale: 0.88, normalStr: 1.10, sssStr: 0.30, fresnelStr: 0.58,
      reefVis: 0.75, causticStr: 0.50, foamStr: 0.94, whitecap: 0.42,
      specPow: 155.0, specStr: 0.70, sunPath: 0.55, cloudStr: 0.18, speed: 0.84,
      atesStr: 0.38, hemiU: 0xeaf6ff, hemiA: 0x1b4c63, hemiG: 0.96, gunesC: 0xf0f8ff, gunesG: 1.34,
      adaKiyi: 0x1c6d87, adaLagun: 0x145970, adaGunes: 0xf2f8ff
    }
  },
  {
    id: 'biyo_gece_plankton',
    no: '9',
    tus: '9',
    ad: 'Biyolüminesan Plankton',
    alt: 'Gece / Boss · Gemiler ve dalga kırılımı mavi parlar',
    teknik: 'Harekete Duyarlı Plankton Işıması + Ayna Fener Dilimleri',
    detay: 'Kadife gece okyanusunda kırılan dalga tepeleri, kıyı çarpma hattı ve hareket eden gemilerin gövde/dümen suyu çevresi elektrik camgöbeği planktonlarla canlanır!',
    renkler: ['#04192e', '#0b3859', '#14e8ff', '#8b5cff'],
    cfg: {
      mod: 9,
      bg: 0x082640, sis: 0x14476b,
      deep: 0x04182b, mid: 0x0a3454, shallow: 0x126685, sss: 0x18e6ff,
      sky: 0x1d547d, sunCol: 0xb8e6ff, sunDir: [-0.45, 0.78, 0.44],
      waveScale: 0.92, normalStr: 1.06, sssStr: 0.52, fresnelStr: 0.48,
      reefVis: 0.52, causticStr: 0.65, foamStr: 0.95, whitecap: 0.44,
      specPow: 150.0, specStr: 0.48, sunPath: 0.42, cloudStr: 0.16, speed: 0.92,
      atesStr: 1.25, hemiU: 0x9fd0f5, hemiA: 0x0d2f47, hemiG: 0.84, gunesC: 0xcce8ff, gunesG: 1.12,
      adaKiyi: 0x0e5570, adaLagun: 0x0b435c, adaGunes: 0xcfe6fa
    }
  },
  {
    id: 'amiral_hibrit_aaa',
    no: '10',
    tus: '0',
    ad: 'Amiral Hibrit AAA (Tam)',
    alt: 'Üretim Adayı · JONSWAP 4-Oktav + SSS + Resif + AO',
    teknik: '4-Oktav JONSWAP + Fresnel Gök + SSS + Kostik + Temas AO',
    detay: 'Doğrudan ana oyuna takılmaya en hazır tam üretim sentezi: 4 oktavlı dalga normali, Schlick Fresnel, zümrüt SSS, kırılmalı sığlık kostiği, gemi temas gölgesi ve %100 ada uyumu.',
    renkler: ['#0a556b', '#198899', '#35cfc4', '#fff2cc'],
    cfg: {
      mod: 10,
      bg: 0x329ab5, sis: 0x88e3eb,
      deep: 0x0a5369, mid: 0x198696, shallow: 0x33c7be, sss: 0x38ebd0,
      sky: 0x82d8ed, sunCol: 0xfff3d4, sunDir: [-0.52, 0.80, 0.42],
      waveScale: 1.00, normalStr: 1.18, sssStr: 0.42, fresnelStr: 0.46,
      reefVis: 0.92, causticStr: 0.86, foamStr: 0.90, whitecap: 0.34,
      specPow: 155.0, specStr: 0.74, sunPath: 0.62, cloudStr: 0.16, speed: 1.00,
      atesStr: 0.42, hemiU: 0xf2f9ff, hemiA: 0x245566, hemiG: 0.95, gunesC: 0xfff3dc, gunesG: 1.38,
      adaKiyi: 0x1a8799, adaLagun: 0x147b89, adaGunes: 0xf6ead0
    }
  },
  {
    id: 'mevcut',
    no: 'M',
    tus: 'M',
    ad: 'Mevcut Oyun Denizi',
    alt: 'Kıyaslama · Şu anki deniz.js',
    teknik: 'Mevcut deniz.js (Referans Kıyas)',
    detay: 'Şu an oyunda çalışan deniz.js. Yeni 10 AAA shader ile tek tıkta veya [K] Canlı A/B Sürgü modunda birebir kıyaslamak için.',
    renkler: ['#0f758a', '#21919e', '#30a8a6', '#d6f4f7'],
    mevcutMu: true,
    cfg: {
      bg: 0x3a9fbd,
      hemiU: 0xf2f9ff, hemiA: 0x245566, hemiG: 0.95, gunesC: 0xfff3dc, gunesG: 1.38,
      adaKiyi: 0x1a8799, adaLagun: 0x147b89, adaGunes: 0xf6ead0
    }
  }
];

// =============================================================================
// 2. TEK SEFERLİK DİKİŞSİZ (PERIODIC) GPU DOKULARI — 0 DÖNGÜ = 120+ FPS!
// =============================================================================

// 2A) 44 Yönlü JONSWAP / Trochoidal Dalga Normal + Yükseklik + Jacobian Köpük Haritası (512×512)
function okyanusDalgaDokuUret(N = 512) {
  const dalgalar = [];
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const ruzgarAci = 1.36;
  const ekle = (adet, kMin, kMax, amp, darlik) => {
    for (let i = 0; i < adet; i++) {
      const a = (i % 4 === 0) ? rnd() * Math.PI * 2 : ruzgarAci + (rnd() - 0.5) * darlik;
      const r = kMin + rnd() * (kMax - kMin);
      let kx = Math.round(Math.cos(a) * r);
      let ky = Math.round(Math.sin(a) * r);
      if (kx === 0 && ky === 0) kx = kMin;
      const kLen = Math.hypot(kx, ky);
      dalgalar.push({
        kx, ky,
        amp: amp / Math.pow(kLen, 0.72),
        faz: rnd() * Math.PI * 2,
        sivri: 1.45 + rnd() * 0.55
      });
    }
  };
  ekle(12, 2, 6, 1.16, 0.92);
  ekle(16, 7, 16, 0.78, 1.14);
  ekle(16, 17, 34, 0.42, 1.42);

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
        const s = Math.sin(ph), c = Math.cos(ph);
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
    const nx = dxBuf[i] / maxD;
    const ny = dyBuf[i] / maxD;
    const hn = hBuf[i] / maxH;
    const egim = Math.min(1, Math.hypot(nx, ny));
    const kopuk = Math.max(0, Math.min(1, (hn * 0.65 + egim * 0.55 - 0.10) * 1.48));
    data[i * 4] = Math.round((nx * 0.5 + 0.5) * 255);
    data[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    data[i * 4 + 2] = Math.round((hn * 0.5 + 0.5) * 255);
    data[i * 4 + 3] = Math.round(kopuk * 255);
  }

  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 2B) İnce Kapiler Kıpırtı (RG) + Optik Dalga-Girişim Kostiği (B) + Mikro-Elmas Glint Faset Haritası (A)
function kapilerVeGlintDokuUret(N = 256) {
  const data = new Uint8Array(N * N * 4);
  const invN = (Math.PI * 2) / N;
  let seed = 7717;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const fazlar = Array.from({ length: 14 }, (_, i) => ({
    kx: Math.round(Math.cos(i * 0.67 + 0.3) * (6 + (i % 7) * 3)) || 5,
    ky: Math.round(Math.sin(i * 0.67 + 0.3) * (6 + (i % 7) * 3)) || -4,
    f: rnd() * Math.PI * 2
  }));

  for (let y = 0; y < N; y++) {
    const py = y * invN;
    for (let x = 0; x < N; x++) {
      const px = x * invN;
      let gx = 0, gy = 0;
      for (let i = 0; i < fazlar.length; i++) {
        const w = fazlar[i];
        const c = Math.cos(px * w.kx + py * w.ky + w.f);
        gx += c * w.kx * 0.018;
        gy += c * w.ky * 0.018;
      }
      // Pürüzsüz optik güneş kostik ağı (dalga kırınım odaklanması)
      const w1 = Math.sin(px * 4 + Math.sin(py * 5 + 0.7) * 0.95) * Math.sin(py * 4 + Math.cos(px * 4 - 0.4) * 0.95);
      const w2 = Math.sin(px * 7 - py * 6 + Math.cos(py * 7) * 0.85) * Math.cos(px * 5 + py * 7 + Math.sin(px * 6) * 0.85);
      const caust = Math.min(1, Math.pow(Math.max(0, 1 - Math.abs(w1 * 1.42)), 5.0) * 0.65 + Math.pow(Math.max(0, 1 - Math.abs(w2 * 1.45)), 5.5) * 0.50);

      // Stokaistik elmas glint mikro-faset alanı (yumuşak odak noktaları -> 2K'da sıfır piksel titremesi!)
      const g1 = Math.sin(px * 11 + Math.cos(py * 13) * 1.4) * Math.sin(py * 12 - Math.sin(px * 10) * 1.4);
      const glint = Math.pow(Math.max(0, g1), 4.0);

      const idx = (y * N + x) * 4;
      data[idx] = Math.round(Math.max(0, Math.min(1, gx * 0.5 + 0.5)) * 255);
      data[idx + 1] = Math.round(Math.max(0, Math.min(1, gy * 0.5 + 0.5)) * 255);
      data[idx + 2] = Math.round(caust * 255);
      data[idx + 3] = Math.round(Math.min(1, glint) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// 2C) Dikişsiz Temiz Su Altı Kum Dalgaları & Turkuaz Resif Tabanı (RGB) + Voronoi Kristal/Kostik Ağı (A)
//     (Kıyı birleşiminde çamurlu/lekeli görünüm yapan koyu kahve kaya lekeleri kaldırıldı -> %100 pürüzsüz lagün tabanı!)
function siglikMercanDokuUret(N = 512) {
  const data = new Uint8Array(N * N * 4);
  const invN = (Math.PI * 2) / N;
  let seed = 4242;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const hucre = 10;
  const pts = [];
  for (let cy = 0; cy < hucre; cy++) {
    for (let cx = 0; cx < hucre; cx++) {
      pts.push([cx + 0.15 + rnd() * 0.7, cy + 0.15 + rnd() * 0.7]);
    }
  }

  for (let y = 0; y < N; y++) {
    const py = y * invN;
    const gy = (y / N) * hucre, icy = Math.floor(gy);
    for (let x = 0; x < N; x++) {
      const px = x * invN;
      const gx = (x / N) * hucre, icx = Math.floor(gx);

      // Pürüzsüz doğal su altı kum sırtları (sand ripples) ve yumuşak mercan rafı geçişi
      const kumDalga = 0.5 + 0.5 * Math.sin(px * 6 + py * 3 + Math.sin(px * 2 - py * 2) * 1.4);
      const rafDoku = 0.5 + 0.30 * Math.sin(px * 2 + 0.8) * Math.cos(py * 2 - 0.5)
                    + 0.20 * Math.cos(px * 4 - py * 3 + 1.2);
      const m = Math.max(0, Math.min(1, rafDoku * 0.65 + kumDalga * 0.35));

      // Koyu çamur lekesi olmadan, turkuaz-akuamarin sığlık ile sıcak altın su altı kumu arası temiz geçiş
      const rCol = 0.28 + m * 0.44;
      const gCol = 0.66 + m * 0.22;
      const bCol = 0.64 + m * 0.14;

      let d1 = 99, d2 = 99;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const ncx = ((icx + ox) % hucre + hucre) % hucre;
          const ncy = ((icy + oy) % hucre + hucre) % hucre;
          const pt = pts[ncy * hucre + ncx];
          const dist = Math.hypot((icx + ox + (pt[0] - ncx)) - gx, (icy + oy + (pt[1] - ncy)) - gy);
          if (dist < d1) { d2 = d1; d1 = dist; } else if (dist < d2) { d2 = dist; }
        }
      }
      const edge = Math.max(0, 1 - (d2 - d1) / 0.18);
      const idx = (y * N + x) * 4;
      data[idx] = Math.round(Math.min(1, rCol) * 255);
      data[idx + 1] = Math.round(Math.min(1, gCol) * 255);
      data[idx + 2] = Math.round(Math.min(1, bCol) * 255);
      data[idx + 3] = Math.round(Math.min(1, Math.pow(edge, 1.85)) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// 2D) Pürüzsüz Organik İpliksi Deniz Köpüğü (R) + Langmuir Rüzgâr Şeridi (G) + Bulut Gölgesi (B)
//     (Keskin daire delikleri yerine pürüzsüz analitik dalga-köpük ağı!)
function kopukVeBulutDokuUret(N = 512) {
  let seed = 9001;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const cvG = document.createElement('canvas'); cvG.width = N; cvG.height = N;
  const gG = cvG.getContext('2d');
  gG.fillStyle = '#000'; gG.fillRect(0, 0, N, N);
  const wrapDraw = (x, y, fn) => {
    for (let oy = -N; oy <= N; oy += N) for (let ox = -N; ox <= N; ox += N) fn(x + ox, y + oy);
  };
  for (let i = 0; i < 240; i++) {
    const x = rnd() * N, y = rnd() * N, rx = 18 + rnd() * 58, ry = 2 + rnd() * 5.5;
    const al = 0.08 + rnd() * 0.22;
    wrapDraw(x, y, (px, py) => {
      gG.save(); gG.translate(px, py); gG.rotate(0.28 + (rnd() - 0.5) * 0.16);
      const gr = gG.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, `rgba(255,255,255,${al})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      gG.fillStyle = gr;
      gG.scale(1, ry / rx);
      gG.beginPath(); gG.arc(0, 0, rx, 0, Math.PI * 2); gG.fill();
      gG.restore();
    });
  }

  const dG = gG.getImageData(0, 0, N, N).data;
  const out = new Uint8Array(N * N * 4);
  const invN = (Math.PI * 2) / N;
  for (let y = 0; y < N; y++) {
    const py = y * invN;
    for (let x = 0; x < N; x++) {
      const px = x * invN;
      // Pürüzsüz çok oktavlı organik dantel köpük (sert daire izi 0!)
      const f1 = Math.sin(px * 5 + Math.cos(py * 6 + 0.5) * 1.2) * Math.cos(py * 5 - Math.sin(px * 6) * 1.2);
      const f2 = Math.sin(px * 11 - py * 9 + Math.sin(py * 10) * 0.9) * Math.cos(px * 9 + py * 11);
      const f3 = Math.sin(px * 19 + py * 17) * 0.5 + 0.5;
      const dantel = Math.max(0, Math.min(1, (1.0 - Math.abs(f1)) * 0.52 + (1.0 - Math.abs(f2)) * 0.34 + f3 * 0.14 - 0.24));

      const bulut = 0.5 + 0.24 * Math.sin(px * 2 + 0.4) * Math.cos(py * 2 - 0.8)
                  + 0.16 * Math.sin(px * 3 - py * 2 + 1.7) + 0.10 * Math.cos(px * 5 + py * 4);
      const idx = (y * N + x) * 4;
      const rVal = Math.round(Math.min(1, dantel * 1.32) * 255);
      out[idx] = rVal;
      out[idx + 1] = dG[idx];
      out[idx + 2] = Math.round(Math.max(0, Math.min(1, bulut)) * 255);
      out[idx + 3] = Math.min(255, Math.round(rVal * 0.75 + dG[idx] * 0.55));
    }
  }
  const tex = new THREE.DataTexture(out, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// =============================================================================
// 3. SAHNE & KAMERA KURULUMU (sahne.js r187 Canlı Renk Düzeniyle %100 Birebir!)
// =============================================================================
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
const R = new THREE.WebGLRenderer({
  antialias: true,
  stencil: false,
  depth: true,
  powerPreference: 'high-performance'
});
const dpr = Math.min(window.devicePixelRatio || 1, 2);
R.setPixelRatio(dpr);
R.setSize(wrap.clientWidth || window.innerWidth, wrap.clientHeight || window.innerHeight);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.shadowMap.autoUpdate = false;
wrap.appendChild(R.domElement);

const S = new THREE.Scene();
S.background = new THREE.Color(0x329ab5);

const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
let hedefGorus = 270, aktifGorus = 270;
const kamOdak = new THREE.Vector3(6, 0, 18);
const kamHedef = new THREE.Vector3(6, 0, 18);

function kameraBoyutla(ozelOran = 0) {
  const w = wrap.clientWidth || window.innerWidth;
  const h = Math.max(1, wrap.clientHeight || window.innerHeight);
  const a = ozelOran > 0 ? ozelOran : (w / h);
  C.top = aktifGorus / 2;
  C.bottom = -aktifGorus / 2;
  C.left = -aktifGorus * a / 2;
  C.right = aktifGorus * a / 2;
  C.updateProjectionMatrix();
}
kameraBoyutla();

const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, 0.95 * ESKI_ISIK);
S.add(hemi);

const gunes = new THREE.DirectionalLight(0xfff3dc, 1.38 * ESKI_ISIK);
gunes.castShadow = true;
gunes.shadow.mapSize.set(1024, 1024);
Object.assign(gunes.shadow.camera, { left: -215, right: 215, top: 215, bottom: -215, near: 1, far: 420 });
gunes.shadow.bias = -0.00035;
gunes.shadow.normalBias = 0.028;
S.add(gunes, gunes.target);

// =============================================================================
// 4. 10 MODLU BİRLEŞİK 120+ FPS AAA DENİZ SHADER'I + MEVCUT DENİZ KIYASLAYICI
// =============================================================================
const waveTex = okyanusDalgaDokuUret(512);
const swellTex = kapilerVeGlintDokuUret(256);
const reefTex = siglikMercanDokuUret(512);
const foamTex = kopukVeBulutDokuUret(512);
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1); bosDoku.needsUpdate = true;

// Mevcut oyun denizi (deniz.js birebir)
const eskiDenizGrup = new THREE.Group();
S.add(eskiDenizGrup);
const eskiDeniz = denizKur(eskiDenizGrup);
eskiDenizGrup.visible = false;

// Yeni AAA Deniz Grubu
const yeniDenizGrup = new THREE.Group();
S.add(yeniDenizGrup);

const okyanusGeo = new THREE.PlaneGeometry(1320, 1320, 96, 96);
okyanusGeo.rotateX(-Math.PI / 2);

const okyanusU = {
  uMod: { value: 1 },
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uOyuncu: { value: new THREE.Vector2(0, 0) },
  uSunDir: { value: GUNES.clone() },
  uSunCol: { value: new THREE.Color(0xfff3d1) },
  uSkyCol: { value: new THREE.Color(0x7bd4ea) },
  uSisCol: { value: new THREE.Color(0x7fdce6) },
  uDeepCol: { value: new THREE.Color(0x0b586e) },
  uMidCol: { value: new THREE.Color(0x1b8b98) },
  uShallowCol: { value: new THREE.Color(0x2ebbb3) },
  uSSSCol: { value: new THREE.Color(0x3ef2c6) },
  uWaveScale: { value: 1.0 },
  uNormalStr: { value: 1.15 },
  uSSSStr: { value: 0.46 },
  uFresnelStr: { value: 0.44 },
  uReefVis: { value: 0.68 },
  uCausticStr: { value: 0.58 },
  uFoamStr: { value: 0.86 },
  uWhitecap: { value: 0.30 },
  uSpecPow: { value: 110.0 },
  uSpecStr: { value: 0.55 },
  uSunPath: { value: 0.55 },
  uCloudStr: { value: 0.16 },
  uSpeed: { value: 1.0 },
  uAtesStr: { value: 0.25 },
  uKSag: { value: KAMERA_SAG.clone() },
  uKYuk: { value: KAMERA_YUKARI.clone() },
  uAdaMerkez: { value: new THREE.Vector2(ADA_CFG.x, ADA_CFG.z) },
  uAdaBoyut: { value: new THREE.Vector2(ADA_CFG.en * (1 + 2 * ADA_CFG.mpay), ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en) },
  uAdaMaske: { value: bosDoku },
  uWaveTex: { value: waveTex },
  uSwellTex: { value: swellTex },
  uReefTex: { value: reefTex },
  uFoamTex: { value: foamTex },
  uGemiler: { value: [new THREE.Vector4(9e4, 9e4, 0, 0), new THREE.Vector4(9e4, 9e4, 0, 0)] },
  uIsikPos: { value: Array.from({ length: 4 }, () => new THREE.Vector4(9e4, 9e4, 24, 0)) }
};

const okyanusMat = new THREE.ShaderMaterial({
  uniforms: okyanusU,
  depthWrite: false,
  vertexShader: /* glsl */`
    uniform float uT, uSpeed, uWaveScale;
    varying vec3 vW;
    varying float vH;
    // sim.js dalga() ile uyumlu yumuşak fiziksel dalga salınımı
    float hDalga(vec2 p, float t){
      return 0.45 * (
        0.35 * sin(p.x * 0.12 + t * 1.1) +
        0.25 * sin(p.y * 0.17 + t * 1.4 + p.x * 0.05) +
        0.15 * sin((p.x + p.y) * 0.31 + t * 2.0) +
        0.08 * sin((p.x - p.y) * 0.55 + t * 2.6)
      );
    }
    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      float t = uT * uSpeed;
      float h = hDalga(w.xz, t) * uWaveScale;
      w.y += h;
      vW = w.xyz;
      vH = h;
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `,
  fragmentShader: /* glsl */`
    uniform int uMod;
    uniform float uT, uWaveScale, uNormalStr, uSSSStr, uFresnelStr;
    uniform float uReefVis, uCausticStr, uFoamStr, uWhitecap, uSpecPow, uSpecStr, uSunPath, uCloudStr, uSpeed, uAtesStr;
    uniform vec3 uCam, uSunDir, uSunCol, uSkyCol, uSisCol, uDeepCol, uMidCol, uShallowCol, uSSSCol;
    uniform vec2 uOyuncu, uAdaMerkez, uAdaBoyut;
    uniform vec3 uKSag, uKYuk;
    uniform sampler2D uAdaMaske, uWaveTex, uSwellTex, uReefTex, uFoamTex;
    uniform vec4 uGemiler[2];
    uniform vec4 uIsikPos[4];
    varying vec3 vW;
    varying float vH;

    vec2 adaUVAl3(vec3 wPos){
      vec3 d = vec3(wPos.x - uAdaMerkez.x, wPos.y, wPos.z - uAdaMerkez.y);
      return vec2(dot(d, uKSag) / uAdaBoyut.x + 0.5, dot(d, uKYuk) / uAdaBoyut.y + 0.5);
    }

    vec2 adaUVAl(vec2 p){
      return adaUVAl3(vec3(p.x, vW.y, p.y));
    }

    vec3 adaMaskeOku(vec2 uv){
      return (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) ? vec3(0.0) : texture2D(uAdaMaske, uv).rgb;
    }

    void main(){
      vec2 p = vW.xz;
      float t = uT * uSpeed;

      // 0) Kuru-Kara Çekirdekli Hassas Ada Kıyı Maskesi (R=geniş lagün rafı, G=gerçek kıyı sığlığı, B=gerçek sahil hattı)
      vec2 uvAda = adaUVAl3(vW);
      vec3 m = adaMaskeOku(uvAda);
      float raf = m.r, kum = m.g, kiyi = m.b;

      // MOD 4 (Akdeniz Flow-Wrap): Kıyı yakınında adanın koy eğimine göre dalga koordinatını bük!
      vec2 pWave = p;
      if (uMod == 4 && raf > 0.008) {
        float eps = 3.5;
        float rx = adaMaskeOku(adaUVAl(p + vec2(eps, 0.0))).r - raf;
        float rz = adaMaskeOku(adaUVAl(p + vec2(0.0, eps))).r - raf;
        vec2 grad = vec2(rx, rz);
        float gLen = length(grad);
        if (gLen > 0.0005) {
          vec2 dir = grad / gLen;
          pWave += dir * (sin(raf * 14.0 - t * 1.7) * 5.5 * raf);
        }
      }

      // 1) 3 Ölçekli JONSWAP Dalga Normali + Kapiler Mikro-Faset (0 döngü, 4 doku okuması!)
      vec2 uv1 = pWave * 0.0092 + vec2(t * 0.014, -t * 0.008);
      vec2 uv2 = (mat2(0.95, -0.31, 0.31, 0.95) * pWave) * 0.023 + vec2(-t * 0.021, t * 0.015);
      vec2 uv3 = (mat2(0.86, 0.51, -0.51, 0.86) * pWave) * 0.064 + vec2(t * 0.036, t * 0.022);

      vec4 w1 = texture2D(uWaveTex, uv1);
      vec4 w2 = texture2D(uWaveTex, uv2);
      vec4 w3 = texture2D(uWaveTex, uv3);
      vec4 sw = texture2D(uSwellTex, p * 0.085 + vec2(-t * 0.045, t * 0.032));

      vec2 slope = (w1.xy * 2.0 - 1.0) * 0.52
                 + (w2.xy * 2.0 - 1.0) * 0.32
                 + (w3.xy * 2.0 - 1.0) * 0.18
                 + (sw.xy * 2.0 - 1.0) * 0.12;
      float waveCrest = w1.b * 0.50 + w2.b * 0.34 + w3.b * 0.16;
      float crestFoam = w1.a * 0.56 + w2.a * 0.44;

      // Sığ koy ve kıyıda dalgalar doğal olarak sakinleşir (kıyı birleşiminde kırılma kopmasını sıfırlar)
      float kiyiSakin = 1.0 - smoothstep(0.06, 0.72, kum * 0.55 + kiyi * 0.65) * 0.72;
      vec3 N = normalize(vec3(-slope.x * uNormalStr * kiyiSakin, 1.0, -slope.y * uNormalStr * kiyiSakin));
      vec3 V = normalize(uCam - vW);
      vec3 L = normalize(uSunDir);

      // Köpük & bulut dokusu
      vec4 fm1 = texture2D(uFoamTex, pWave * 0.026 + vec2(t * 0.020, -t * 0.012));
      vec4 fm2 = texture2D(uFoamTex, pWave * 0.058 - vec2(t * 0.016, t * 0.022));
      float lacyFoam = clamp(fm1.r * 0.64 + fm2.r * 0.48, 0.0, 1.0);
      float bulut = texture2D(uFoamTex, p * 0.0022 + vec2(t * 0.006, t * 0.004)).b;

      // 2) Ana Açık Deniz Renk Hacmi + Subsurface Scattering (SSS)
      float genisTon = texture2D(uWaveTex, p * 0.0024 + vec2(t * 0.004, 0.002 * t)).b;
      vec3 su = mix(uDeepCol, uMidCol, smoothstep(0.22, 0.78, genisTon * 0.68 + waveCrest * 0.32));

      // Dalga sırtı ışık/gölge kabartması
      float dalgaKabartma = clamp(dot(N, L) - 0.76, -0.22, 0.24);
      su += uMidCol * dalgaKabartma * 0.42;

      // Translucent Dalga Tepesi SSS (kıyı birleşiminde parlama sınırı yapmaması için sığlıkta yumuşakça lagüne devreder)
      float backLit = 0.45 + 0.55 * clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0);
      float sssMask = smoothstep(0.44, 0.88, waveCrest + clamp(vH * 0.4, -0.1, 0.2)) * kiyiSakin;
      su = mix(su, uSSSCol, clamp(sssMask * uSSSStr * backLit, 0.0, 0.54));

      // 3) Pürüzsüz Kıyı Lagün Geçişi, Beer-Lambert / Kıyıya Kenetli Snell Paralaks & Optik Kostikler
      float r2On = smoothstep(0.03, 0.72, kum);
      // MOD 6: Paralaks kayması lagün ortasında 3B derinlik verir, kıyı birleşiminde (kiyi -> 0.85) 0'a inerek adaya tam kenetlenir!
      float paralaksZarf = sin(clamp(r2On, 0.0, 1.0) * 3.14159) * (1.0 - smoothstep(0.38, 0.82, kiyi));
      vec2 paralaksKay = (uMod == 6) ? (-V.xz / max(0.45, V.y)) * (paralaksZarf * 0.72) : vec2(0.0);
      vec2 kirilma = N.xz * (0.018 * kiyiSakin);
      vec2 dipUv = (p + paralaksKay) * 0.0135 + kirilma;
      vec2 dipAltUv = (p + paralaksKay * 1.85) * 0.0085 + kirilma * 0.6;
      vec2 cDalgaUv = (p + paralaksKay * 0.55) * 0.032 + kirilma * 1.4 + vec2(t * 0.021, -t * 0.014);
      vec2 cHucreUv = p * 0.025 - kirilma * 1.1 + vec2(-t * 0.013, t * 0.015);

      if (raf > 0.004) {
        float r1 = smoothstep(0.0, 0.68, raf);
        float r2 = r2On;

        vec4 reef = texture2D(uReefTex, dipUv);
        float cDalga = texture2D(uSwellTex, cDalgaUv).b;
        float cHucre = texture2D(uReefTex, cHucreUv).a;
        float caust = (uMod == 2 || uMod == 6)
          ? (cDalga * 0.56 + cHucre * 0.54)
          : (cDalga * 0.68 + cHucre * 0.26);

        vec3 dipTaban = reef.rgb;
        if (uMod == 6) {
          // 2. derin su altı kum katmanı -> cam gibi 3B derinlik hissi
          vec3 dipAlt = texture2D(uReefTex, dipAltUv).rgb;
          dipTaban = mix(mix(uMidCol, dipAlt, 0.55), dipTaban, 0.62);
        }

        // Sığ lagün rengi, adanın kıyı turkuazıyla (%100 sıfır dikiş) aynı tonda buluşur; aşırı beyaz/bej patlama yapmaz
        float dipKarisim = clamp(r2 * (1.0 - smoothstep(0.52, 0.92, kiyi) * 0.45) * 0.56 * uReefVis, 0.0, 0.68);
        vec3 beerEmilim = exp(-vec3(0.32, 0.08, 0.10) * (1.0 - r2) * 2.0);
        vec3 sigSu = (uMod == 2)
          ? mix(uShallowCol, dipTaban * beerEmilim, dipKarisim * 1.12)
          : mix(uShallowCol, dipTaban, dipKarisim);

        // Kostikler açık lagün sığlığında ışıldar, adanın kendi boyalı sörf sınırına girerken yumuşakça sönümlenir
        float kostikZarf = (0.16 + 0.56 * r2) * (1.0 - smoothstep(0.45, 0.86, kiyi) * 0.75);
        vec3 kostikRenk = (uMod == 2) ? vec3(0.34, 0.86, 0.82) : (uShallowCol * 0.65 + vec3(0.14, 0.24, 0.22));
        sigSu += kostikRenk * caust * uCausticStr * kostikZarf * 0.52;

        // En iç birleşim hattında (kiyi > 0.52) adanın kenar turkuazıyla birebir aynı tona kilitlenir (0 renk basamağı!)
        sigSu = mix(sigSu, uShallowCol * 0.94, smoothstep(0.50, 0.92, kiyi) * 0.52);

        su = mix(su, sigSu, r1 * 0.88);
      } else {
        float acikCaust = sw.b * 0.20 * uCausticStr;
        su += uMidCol * 0.36 * acikCaust;
      }

      // Adanın suya düşen yumuşak derinlik gölgesi (koyu çerçeve yapmaz!)
      vec2 gUv = adaUVAl(p + normalize(uSunDir.xz) * 9.5);
      float adaGolge = adaMaskeOku(gUv).g;
      float disGolge = smoothstep(0.18, 0.72, adaGolge) * (1.0 - smoothstep(0.35, 0.72, kiyi));
      su = mix(su, uDeepCol * 0.72, disGolge * 0.14);

      // Bulut gölgesi modülasyonu (kıyı dikişinde kararma yapmaması için sığlıkta hafifler)
      float bulutIsik = mix(1.0 - uCloudStr * kiyiSakin, 1.0 + uCloudStr * 0.40 * kiyiSakin, smoothstep(0.20, 0.80, bulut));
      su *= bulutIsik;

      // MOD 8 (Donmuş Kuzey Fiyordu): Kıyı ve dalga çukurlarında yüzen yarı-saydam kırık buz
      if (uMod == 8) {
        float buzHucre = texture2D(uReefTex, p * 0.021 + vec2(t * 0.005, -t * 0.003)).a;
        float buzKirik = texture2D(uFoamTex, p * 0.032 - vec2(t * 0.004, t * 0.003)).r;
        float buzBolge = clamp(kum * 1.15 + (1.0 - waveCrest) * 0.40, 0.0, 1.0);
        float buzMask = smoothstep(0.46, 0.80, buzHucre * 0.68 + buzKirik * 0.48) * buzBolge;
        vec3 buzRenk = mix(vec3(0.58, 0.84, 0.94), vec3(0.88, 0.97, 1.0), buzHucre);
        su = mix(su, buzRenk, clamp(buzMask * 0.56, 0.0, 0.62));
      }

      // 4) Gerçek Kıyı Hattında Zarif, Nefes Alan İnce Köpük Tülü (Sahte kahverengi kum halkası ve sert beyaz kontur YOK!)
      float kiyiKopukMiktar = 0.0;
      if (kiyi > 0.04) {
        float frekans = (uMod == 4) ? 24.0 : 17.0;
        float nefes = sin(t * 1.50 + fm1.b * 4.5) * 0.038;
        float kd = kiyi + nefes;
        float disBant = smoothstep(0.14, 0.30, kd) * (1.0 - smoothstep(0.36, 0.54, kd));
        float icBant = smoothstep(0.42, 0.58, kd) * (1.0 - smoothstep(0.68, 0.88, kd));
        float dalgaAtim = 0.55 + 0.45 * sin(t * 1.75 - kd * frekans + fm1.r * 4.0);
        float dantel = smoothstep(0.24, 0.78, lacyFoam);
        kiyiKopukMiktar = clamp((disBant * 0.38 * dalgaAtim + icBant * 0.44) * dantel * uFoamStr, 0.0, 0.44);

        vec3 kopukRenk = (uMod == 9) ? vec3(0.22, 0.92, 1.0) : vec3(0.90, 0.98, 0.99);
        su = mix(su, kopukRenk, kiyiKopukMiktar);
      }

      // 5) Açık Deniz Dalga Tepesi Köpüğü (Whitecaps) — Kıyı lagününde sakinleşir
      float ruzgarSerit = texture2D(uFoamTex, vec2(p.x * 0.014 + t * 0.018, p.y * 0.036 - t * 0.009)).g;
      float wcHam = crestFoam * 0.68 + lacyFoam * 0.34 + ((uMod == 7) ? ruzgarSerit * 0.45 : ruzgarSerit * 0.18);
      float wc = smoothstep(0.66 - uWhitecap * 0.20, 0.94 - uWhitecap * 0.14, wcHam) * kiyiSakin;
      vec3 wcRenk = (uMod == 9) ? vec3(0.15, 0.88, 1.0) : vec3(0.88, 0.96, 0.99);
      su = mix(su, wcRenk, clamp(wc * uWhitecap * 0.70, 0.0, 0.74));

      // MOD 7'de uzun ince Langmuir rüzgâr köpük izleri
      if (uMod == 7) {
        float langmuir = smoothstep(0.46, 0.84, ruzgarSerit) * smoothstep(0.25, 0.75, fm2.r);
        su = mix(su, vec3(0.80, 0.90, 0.94), langmuir * 0.28);
      }

      // 6) Gemilerin Su Altı Gövde Temas Gölgesi (Hull Contact AO) + MOD 9 Biyolüminesan Dümen/Gövde Işıması
      for (int i = 0; i < 2; i++) {
        vec4 g = uGemiler[i];
        vec2 dp = p - g.xy;
        float d2 = dot(dp, dp);
        if (d2 < 900.0) {
          float ca = cos(-g.z), sa = sin(-g.z);
          vec2 loc = vec2(dp.x * ca - dp.y * sa, dp.x * sa + dp.y * ca);
          float ao = exp(-((loc.x * loc.x) / 140.0 + (loc.y * loc.y) / 22.0));
          su *= 1.0 - ao * ((uMod == 9) ? 0.18 : 0.34);

          if (uMod == 9) {
            // Hareket eden geminin etrafında ve dümen suyunda uyanan elektrik plankton halkası!
            vec2 wakeLoc = vec2(loc.x + 7.5, loc.y);
            float biyoHalka = exp(-((wakeLoc.x * wakeLoc.x) / 260.0 + (wakeLoc.y * wakeLoc.y) / 46.0));
            float hizK = clamp(g.w / 14.0, 0.25, 1.15);
            float biyoDoku = smoothstep(0.20, 0.76, lacyFoam * 0.7 + sw.b * 0.45);
            su += vec3(0.08, 0.88, 1.0) * biyoHalka * biyoDoku * 0.72 * hizK;
          }
        }
      }

      // MOD 9 (Biyolüminesan Gece): Dalga sırtlarında ve kıyıda parlayan neon-mavi/mor plankton damarları
      if (uMod == 9) {
        float plk = smoothstep(0.56, 0.88, waveCrest) * smoothstep(0.24, 0.78, lacyFoam);
        vec3 plkRenk = mix(vec3(0.08, 0.92, 1.0), vec3(0.48, 0.36, 1.0), sin(p.x * 0.025 + t * 0.7) * 0.5 + 0.5);
        su += plkRenk * (plk * 0.55 + kiyiKopukMiktar * 0.42);
      }

      // 7) Fiziksel Schlick Fresnel Gökyüzü Yansıması (+ Mod 8'de Aurora Borealis Kuşağı!)
      float NdotV = max(0.0, dot(N, V));
      float om = 1.0 - NdotV;
      float fresnel = 0.03 + 0.97 * (om * om * om * om);
      float ekranX = dot(vec3(p.x - uOyuncu.x, 0.0, p.y - uOyuncu.y), uKSag);
      float gunesYolMask = smoothstep(-140.0, 210.0, ekranX * sign(uSunDir.x + 0.01));

      vec3 gokYansima = mix(uSkyCol, uSunCol, gunesYolMask * 0.42 * uSunPath);
      if (uMod == 8) {
        // Kuzey Işıkları (Aurora Borealis) su üstü dalgalı gök perdesi yansıması!
        float auFaz = sin(p.x * 0.014 - p.y * 0.009 + t * 0.45 + sin(p.y * 0.022 + t * 0.3) * 1.6);
        float auKusagi = smoothstep(0.15, 0.88, auFaz * 0.5 + 0.5);
        vec3 aurora = mix(vec3(0.16, 0.94, 0.66), vec3(0.56, 0.38, 0.96), sin(p.x * 0.008 + t * 0.25) * 0.5 + 0.5);
        gokYansima = mix(gokYansima, aurora, auKusagi * 0.46);
      }
      // Korumalı sığ koyda gökyüzü Fresnel parlaması yumuşar (ada eteğinde sütlü mavi kesim çizgisi oluşmaz!)
      float fresnelKiyi = 1.0 - smoothstep(0.10, 0.68, kum) * 0.68;
      su = mix(su, gokYansima, clamp(fresnel * uFresnelStr * fresnelKiyi, 0.0, 0.65));

      // 8) Güneş Speküler Parıltısı (İpek Yansıma + Stokaistik Mikro-Elmas / Anizotropik Altın Sütun)
      vec3 H = normalize(L + V);
      float ndh = max(1e-4, dot(N, H));
      float specIpek = pow(ndh, 32.0) * 0.14 * uSunPath;
      float specKeskin = pow(ndh, uSpecPow) * uSpecStr;

      if (uMod == 3 || uMod == 10) {
        // AoE4 / Hibrit: 2K'da piksellenmeyen mikro-elmas kıvılcımları
        vec3 Nglint = normalize(N + vec3(sw.x - 0.5, 0.0, sw.y - 0.5) * 0.42);
        float gDot = max(1e-4, dot(reflect(-L, Nglint), V));
        float elmas = pow(gDot, 170.0) * (0.55 + 0.85 * sw.a);
        specKeskin += elmas * uSpecStr * 0.85;
      } else if (uMod == 5) {
        // Skull & Bones Altın Saat: Uzatılmış anizotropik kehribar güneş yolu
        vec3 Na = normalize(vec3(N.x * 0.55, N.y, N.z * 1.35));
        float aniso = max(1e-4, dot(normalize(L + V), Na));
        specIpek += pow(aniso, 18.0) * 0.32;
      }
      su += uSunCol * (specIpek + specKeskin) * bulutIsik;

      // 9) Canlı Fener, Kafatası Ateşi & Gemi Kıç Feneri Su Yansımaları (Mod 5 & Mod 9'da başrol!)
      if (uAtesStr > 0.01) {
        for (int i = 0; i < 4; i++) {
          vec4 lp = uIsikPos[i];
          if (lp.w <= 0.001) continue;
          vec2 dp = p - lp.xy + N.xz * 5.5;
          float sx = dot(vec3(dp.x, 0.0, dp.y), uKSag);
          float sy = dot(vec3(dp.x, 0.0, dp.y), uKYuk);
          float r = max(8.0, lp.z);
          float d2 = (sx * sx) / (r * r * 0.30) + (sy * sy) / (r * r * 1.45);
          if (d2 < 5.0) {
            float fall = exp(-d2 * 1.25);
            // Mod 9'da yatay ayna dilimleri, diğerlerinde organik dalga kırılması
            float dilim = (uMod == 9)
              ? (0.55 + 0.45 * sin(sy * 1.8 - t * 3.5 + N.x * 6.0))
              : smoothstep(0.24, 0.82, waveCrest * 0.65 + fm2.r * 0.45);
            vec3 fenerRenk = (i == 1 && uMod == 9) ? vec3(0.18, 0.92, 1.0) : vec3(1.0, 0.54, 0.16);
            su += fenerRenk * fall * (0.22 + 0.85 * dilim) * lp.w * uAtesStr;
          }
        }
      }

      // 10) Radyal Atmosferik Ufuk Sisi (Oyun AOI görüş sınırı uyumu)
      float uzak = length(p - uOyuncu) + (genisTon - 0.5) * 28.0;
      float sisOran = smoothstep(320.0, 560.0, uzak) * 0.76;
      su = mix(su, uSisCol, sisOran);

      gl_FragColor = vec4(clamp(su, 0.0, 1.0), 1.0);
    }
  `
});

const okyanusMesh = new THREE.Mesh(okyanusGeo, okyanusMat);
okyanusMesh.renderOrder = -2;
yeniDenizGrup.add(okyanusMesh);

const golgeMat = new THREE.ShadowMaterial({ color: 0x052836, opacity: 0.48, depthWrite: false });
const golgeDuzlem = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), golgeMat);
golgeDuzlem.rotation.x = -Math.PI / 2;
golgeDuzlem.position.y = 0.42;
golgeDuzlem.receiveShadow = true;
golgeDuzlem.renderOrder = 0;
yeniDenizGrup.add(golgeDuzlem);

// =============================================================================
// 5. 4K ANA ADA (dunya.js Ada Shader'ı ile %100 Birebir) + 2 GERÇEK 3D GEMİ & SU İZİ
// =============================================================================
const texLoader = new THREE.TextureLoader();
const adaMats = [];

// Mevcut deniz.js kıyaslaması için orijinal maske (birebir adaMaske.js)
function adaMaskeEskiYap(img) {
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
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;
  return kiyi;
}

// Yeni AAA Denizler İçin Kuru-Kara Çekirdekli Kıyı Maskesi:
// Dış boyalı 28px su eteğini değil, gerçek kara/kumsal çekirdeğini (alpha >= 232) esas alır ->
// Sığlık, kostik ve kıyı köpüğü PNG kesim sınırında değil, adanın gerçek koy ve kumsallarında oluşur!
function adaMaskeKuruKaraYap(img) {
  const W = 256, oran = img.height / img.width;
  const iw = W / (1 + 2 * ADA_CFG.mpay), ih = iw * oran, pad = iw * ADA_CFG.mpay;
  const H = Math.max(2, Math.round(ih + 2 * pad));

  const hamCv = document.createElement('canvas'); hamCv.width = W; hamCv.height = H;
  const hg = hamCv.getContext('2d'); hg.imageSmoothingQuality = 'high';
  hg.drawImage(img, pad, pad, iw, ih);
  const ham = hg.getImageData(0, 0, W, H);

  const karaCv = document.createElement('canvas'); karaCv.width = W; karaCv.height = H;
  const kg = karaCv.getContext('2d');
  const karaImg = kg.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const r = ham.data[i * 4], g = ham.data[i * 4 + 1], b = ham.data[i * 4 + 2], a = ham.data[i * 4 + 3];
    const disBoyaliSu = (b > r + 10 && g > r + 6 && a < 246);
    const katiKara = (a >= 232 && !disBoyaliSu) || (a >= 248);
    karaImg.data[i * 4] = 255;
    karaImg.data[i * 4 + 1] = 255;
    karaImg.data[i * 4 + 2] = 255;
    karaImg.data[i * 4 + 3] = katiKara ? 255 : 0;
  }
  kg.putImageData(karaImg, 0, 0);

  const blurKaynak = (kaynak, px) => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(kaynak, 0, 0); g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const genisDis = blurKaynak(hamCv, 7.5);
  const genisKara = blurKaynak(karaCv, 8.0);
  const ortaKum = blurKaynak(karaCv, 4.4);
  const yakinKiyi = blurKaynak(karaCv, 1.9);

  const outCv = document.createElement('canvas'); outCv.width = W; outCv.height = H;
  const og = outCv.getContext('2d'), out = og.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4] = Math.min(255, Math.round(genisKara.data[i * 4 + 3] * 0.76 + genisDis.data[i * 4 + 3] * 0.34));
    out.data[i * 4 + 1] = ortaKum.data[i * 4 + 3];
    out.data[i * 4 + 2] = yakinKiyi.data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  og.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(outCv);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;
  return kiyi;
}

// dunya.js ada shader'ı + Dış Boyalı Koyu Su Eteği Eritici (kuru kumsal, iskele, kaya ve köprü %100 net ve dokunulmaz!)
function adaMatYap(tex, ustKatmanMi = false) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(0x147b89) },
      uGunes: { value: new THREE.Color(0xf6ead0) },
      uKiyi: { value: new THREE.Color(0x1a8799) },
      uDoygun: { value: 1.15 },
      uSuEtegiErit: { value: ustKatmanMi ? 0.0 : 1.0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex; uniform vec3 uLagun, uGunes, uKiyi; uniform float uDoygun, uSuEtegiErit;
      varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uTex, vUv);
        if (c.a < 0.02) discard;
        // Yalnızca adanın dışındaki yarı-şeffaf boyalı mavi/turkuaz su halkasını seçer (iskele/kaya/kum = 0.0!)
        float suHalkasi = smoothstep(0.03, 0.13, c.b - c.r) * (1.0 - smoothstep(0.93, 0.992, c.a));
        float disEtek = suHalkasi * uSuEtegiErit;

        float hamKenar = smoothstep(0.02, 0.42, c.a);
        // Dış koyu arka plan su halkası (c.a < 0.74) tamamen canlı 3B denize bırakılır; son birkaç piksel tüy gibi erir!
        float eriyenKenar = pow(max(0.0, smoothstep(0.74, 0.988, c.a)), 1.55);
        float kenarA = mix(hamKenar, eriyenKenar, disEtek);
        if (kenarA < 0.006) discard;

        vec3 col = c.rgb;
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(luma), col, uDoygun);
        float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
        col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
        float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
        col = mix(col, col * uGunes * 1.02, aydinK);

        float eskiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.47;
        float yeniTint = (1.0 - smoothstep(0.82, 0.992, c.a)) * 0.86;
        col = mix(col, uKiyi, mix(eskiTint, yeniTint, disEtek));
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
      }
    `,
    transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide
  });
  m.userData.ustKatmanMi = ustKatmanMi;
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

const yansimaNoktalari = [
  { p: adaUvToSea(0.950, 0.34), r: 38, g: 1.05 },
  { p: adaUvToSea(0.305, 0.30), r: 24, g: 0.82 },
  { p: adaUvToSea(0.246, 0.18), r: 17, g: 0.56 }
];

// 2 Gerçek 3D Oyun Gemisi + Gerçek Oyun Su İzi (efektler.js -> fx.gemiSuIzi)
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaObj = gemiYap(elitModel.armaDna);
anaObj.grup.scale.setScalar(1.22);
S.add(anaObj.grup);
govdeBoyaUygula({ bitis: 'zirhli', govde: '#151215', guverte: '#2d1f16', serit: '#d99838', susleme: '#ffcf6e' });
const anaYelken = () => yelkenFloatUygula({ paketId: 'kara_lotus', gorselId: 'kara_lotus', float: 0.04, tohum: 701 });
anaYelken();
yelkenGorselleriHazir(anaYelken);

const npcObj = dusmanGemisi(anaObj, { protoTip: 'amiral', gorselId: 'altin_kartal', float: 0.04, glbTema: 'kraliyet', bayrak: 0xf5c443 });
npcObj.scale.setScalar(1.15);
S.add(npcObj);

const fx = efektlerKur(S);

const gemiler = [
  {
    mesh: anaObj.grup, oyuncuMu: true, boyC: anaObj.govdeUzunluk || 1.22,
    s: { x: -28, z: 74, h: 0.32, v: 13.5, hp: 500, dead: 0, gemiOlcek: 1.22, ph: 0.1 },
    otomatik: true, hedefX: null, hedefZ: null,
    faz: 0.4, rX: 98, rZ: 23, cx: 4, cz: 83, hiz: 0.15
  },
  {
    mesh: npcObj, oyuncuMu: false, boyC: 1.16,
    s: { x: 180, z: -68, h: 2.30, v: 12.0, hp: 500, dead: 0, gemiOlcek: 1.15, ph: 1.7 },
    otomatik: true, hedefX: null, hedefZ: null,
    faz: 2.6, rX: 60, rZ: 32, cx: 180, cz: -72, hiz: 0.18
  }
];

// =============================================================================
// 6. STİL YÖNETİMİ, CANLI A/B SÜRGÜ & 2×2 DÖRTLÜ VİTRİN MODLARI
// =============================================================================
const MEVCUT_IDX = DENIZ_STILLERI.findIndex(s => s.mevcutMu);
let aktifIdx = 0;       // Seçili stil (0..10)
let sonYeniIdx = 0;     // A/B modunda sağ tarafta gösterilecek son seçili AAA shader (0..9)
let gorunumModu = 'tek'; // 'tek' | 'ab' | 'quad'
let abOran = 0.50;      // 0.08..0.92
let quadSayfa = 0;      // 0: [0,1,2,3], 1: [4,5,6,7], 2: [8,9,MEVCUT,0]
const QUAD_SAYFALAR = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, MEVCUT_IDX, 0]
];

const izgaraEl = document.getElementById('kart-izgara');
const aciklamaEl = document.getElementById('secili-aciklama');
const abKatmanEl = document.getElementById('ab-katman');
const abCizgiEl = document.getElementById('ab-cizgi');
const abSagEtiketEl = document.getElementById('ab-sag-etiket');
const quadKatmanEl = document.getElementById('quad-katman');
const quadSayfaBarEl = document.getElementById('quad-sayfa-bar');

// Zero-GC uniform uygulayıcı (hem tek ekran hem A/B hem 2×2 pass içinde 0 tahsisatla çalışır)
function sahneyeStilYaz(idx) {
  const s = DENIZ_STILLERI[idx];
  const c = s.cfg;

  S.background.setHex(c.bg);
  hemi.color.setHex(c.hemiU);
  hemi.groundColor.setHex(c.hemiA);
  hemi.intensity = c.hemiG * ESKI_ISIK;
  gunes.color.setHex(c.gunesC);
  gunes.intensity = c.gunesG * ESKI_ISIK;

  for (let i = 0; i < adaMats.length; i++) {
    const mat = adaMats[i];
    const u = mat.uniforms;
    u.uLagun.value.setHex(c.adaLagun);
    u.uGunes.value.setHex(c.adaGunes);
    u.uKiyi.value.setHex(c.adaKiyi);
    u.uSuEtegiErit.value = (s.mevcutMu || mat.userData.ustKatmanMi) ? 0.0 : 1.0;
  }

  if (s.mevcutMu) {
    yeniDenizGrup.visible = false;
    eskiDenizGrup.visible = true;
    return;
  }

  yeniDenizGrup.visible = true;
  eskiDenizGrup.visible = false;

  okyanusU.uMod.value = c.mod;
  okyanusU.uDeepCol.value.setHex(c.deep);
  okyanusU.uMidCol.value.setHex(c.mid);
  okyanusU.uShallowCol.value.setHex(c.shallow);
  okyanusU.uSSSCol.value.setHex(c.sss);
  okyanusU.uSkyCol.value.setHex(c.sky);
  okyanusU.uSisCol.value.setHex(c.sis);
  okyanusU.uSunCol.value.setHex(c.sunCol);
  okyanusU.uSunDir.value.set(c.sunDir[0], c.sunDir[1], c.sunDir[2]).normalize();
  okyanusU.uWaveScale.value = c.waveScale;
  okyanusU.uNormalStr.value = c.normalStr;
  okyanusU.uSSSStr.value = c.sssStr;
  okyanusU.uFresnelStr.value = c.fresnelStr;
  okyanusU.uReefVis.value = c.reefVis;
  okyanusU.uCausticStr.value = c.causticStr;
  okyanusU.uFoamStr.value = c.foamStr;
  okyanusU.uWhitecap.value = c.whitecap;
  okyanusU.uSpecPow.value = c.specPow;
  okyanusU.uSpecStr.value = c.specStr;
  okyanusU.uSunPath.value = c.sunPath;
  okyanusU.uCloudStr.value = c.cloudStr;
  okyanusU.uSpeed.value = c.speed;
  okyanusU.uAtesStr.value = c.atesStr;
}

function uiGuncelle() {
  const s = DENIZ_STILLERI[aktifIdx];
  document.querySelectorAll('.deniz-kart').forEach((el, i) => el.classList.toggle('secili', i === aktifIdx));
  aciklamaEl.innerHTML = `<b>#${s.no} ${s.ad}</b> <em>[${s.teknik}]</em> — ${s.detay} · <b>WASD / Sağ Tık:</b> Gemi Sür`;

  const abSag = DENIZ_STILLERI[sonYeniIdx];
  abSagEtiketEl.textContent = `#${abSag.no} ${abSag.ad.toUpperCase()} ▶`;

  document.querySelectorAll('[data-gorunum]').forEach(b => b.classList.toggle('aktif', b.dataset.gorunum === gorunumModu));
  abKatmanEl.classList.toggle('acik', gorunumModu === 'ab');
  quadKatmanEl.classList.toggle('acik', gorunumModu === 'quad');
  quadSayfaBarEl.classList.toggle('acik', gorunumModu === 'quad');

  if (gorunumModu === 'quad') {
    const liste = QUAD_SAYFALAR[quadSayfa];
    document.querySelectorAll('[data-qsayfa]').forEach((b, i) => b.classList.toggle('aktif', i === quadSayfa));
    document.querySelectorAll('[data-qslot]').forEach((el, slot) => {
      const st = DENIZ_STILLERI[liste[slot]];
      el.innerHTML = `<span>#${st.no} ${st.ad}</span> <small>Tam Ekran ▶</small>`;
      el.onclick = () => { gorunumModu = 'tek'; stilSec(liste[slot]); };
    });
  }
}

function stilSec(idx) {
  aktifIdx = idx;
  if (!DENIZ_STILLERI[idx].mevcutMu) sonYeniIdx = idx;
  if (gorunumModu === 'quad') gorunumModu = 'tek';
  sahneyeStilYaz(aktifIdx);
  uiGuncelle();
}

function gorunumAyarla(mod) {
  gorunumModu = mod;
  if (mod === 'ab' && DENIZ_STILLERI[aktifIdx].mevcutMu) {
    aktifIdx = sonYeniIdx;
  }
  uiGuncelle();
}

// Alt 10+1 Seçici Kartlarını Üret
DENIZ_STILLERI.forEach((s, i) => {
  const b = document.createElement('button');
  b.className = 'deniz-kart' + (s.mevcutMu ? ' mevcut' : '') + (i === 0 ? ' secili' : '');
  b.innerHTML = `
    <div class="kart-ust">
      <span class="kart-no">${s.mevcutMu ? 'KIYAS [M]' : '#' + s.no + ' [' + s.tus + ']'}</span>
      <span class="renk-serit">${s.renkler.map(r => `<i style="background:${r}"></i>`).join('')}</span>
    </div>
    <div class="kart-ad">${s.ad}</div>
    <div class="kart-alt">${s.alt}</div>
  `;
  b.onclick = () => stilSec(i);
  izgaraEl.appendChild(b);
});

// Üst Buton Etkileşimleri
document.querySelectorAll('[data-gorunum]').forEach(btn => {
  btn.onclick = () => gorunumAyarla(btn.dataset.gorunum);
});
document.querySelectorAll('[data-qsayfa]').forEach(btn => {
  btn.onclick = () => { quadSayfa = Number(btn.dataset.qsayfa); uiGuncelle(); };
});
document.querySelectorAll('[data-kam]').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('[data-kam]').forEach(x => x.classList.toggle('aktif', x === btn));
    if (btn.dataset.kam === 'oyun') { kamHedef.set(6, 0, 18); hedefGorus = 270; }
    else if (btn.dataset.kam === 'yakin') { kamHedef.set(-26, 0, 56); hedefGorus = 135; }
    else { kamHedef.set(6, 0, 10); hedefGorus = 345; }
  };
});
document.getElementById('btn-hud').onclick = () => document.body.classList.add('hud-gizli');
document.getElementById('hud-ac').onclick = () => document.body.classList.remove('hud-gizli');

// A/B Bölünmüş Ekran Sürgü Kontrolleri
let abSurukle = false;
function abKonumGuncelle(clientX) {
  const w = Math.max(1, window.innerWidth);
  abOran = Math.max(0.08, Math.min(0.92, clientX / w));
  abCizgiEl.style.left = (abOran * 100).toFixed(2) + '%';
}
abCizgiEl.addEventListener('mousedown', (e) => { abSurukle = true; e.stopPropagation(); e.preventDefault(); });
window.addEventListener('mousemove', (e) => { if (abSurukle) abKonumGuncelle(e.clientX); });
window.addEventListener('mouseup', () => { abSurukle = false; });

// Klavye & Fare Kontrolleri
const tus = {};
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.key >= '1' && e.key <= '9') stilSec(Number(e.key) - 1);
  else if (e.key === '0') stilSec(9);
  else if (e.key === 'm' || e.key === 'M') stilSec(MEVCUT_IDX);
  else if (e.key === 'k' || e.key === 'K') gorunumAyarla(gorunumModu === 'ab' ? 'tek' : 'ab');
  else if (e.key === 'v' || e.key === 'V') gorunumAyarla(gorunumModu === 'quad' ? 'tek' : 'quad');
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
    kameraBoyutla();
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
  if (!pan || abSurukle) return;
  const dx = e.clientX - mx, dy = e.clientY - my; mx = e.clientX; my = e.clientY;
  const sc = aktifGorus / Math.max(1, window.innerHeight);
  kamHedef.addScaledVector(KAMERA_SAG, -dx * sc);
  kamHedef.addScaledVector(KAMERA_YUKARI, dy * sc);
  kamHedef.x = Math.max(-250, Math.min(250, kamHedef.x));
  kamHedef.z = Math.max(-190, Math.min(230, kamHedef.z));
});
window.addEventListener('mouseup', () => { pan = false; R.domElement.style.cursor = 'default'; });
R.domElement.addEventListener('wheel', (e) => {
  hedefGorus = Math.max(95, Math.min(430, hedefGorus + e.deltaY * 0.16));
}, { passive: true });
window.addEventListener('resize', () => {
  const w = wrap.clientWidth || window.innerWidth, h = wrap.clientHeight || window.innerHeight;
  R.setPixelRatio(dpr);
  R.setSize(w, h);
  kameraBoyutla();
});

// 4K Ada Yükleme
async function baslat() {
  const yukle = (url) => new Promise((res, rej) => texLoader.load(url, tx => { tx.anisotropy = 4; res(tx); }, undefined, rej));
  const [anaTex, ustTex] = await Promise.all([yukle(ADA_CFG.dosya), yukle(ADA_CFG.ustKatman)]);
  const kiyiYeni = adaMaskeKuruKaraYap(anaTex.image);
  const kiyiEski = adaMaskeEskiYap(anaTex.image);

  const adaMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), adaMatYap(anaTex, false));
  adaMesh.quaternion.copy(KAMERA_DONUS);
  adaMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  adaMesh.renderOrder = -1;
  S.add(adaMesh);

  const ustMat = adaMatYap(ustTex, true);
  ustMat.depthTest = false;
  const ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), ustMat);
  ustMesh.quaternion.copy(KAMERA_DONUS);
  ustMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  ustMesh.renderOrder = 10;
  S.add(ustMesh);

  okyanusU.uAdaMaske.value = kiyiYeni;
  eskiDeniz.adaMaskesi(
    0, kiyiEski, ADA_CFG.x, ADA_CFG.z,
    ADA_CFG.en * (1 + 2 * ADA_CFG.mpay),
    ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en,
    false
  );
  stilSec(0);
  document.getElementById('yukleniyor')?.classList.add('bitti');
}
baslat();

// =============================================================================
// 7. CANLI 120+ FPS ZERO-GC ANİMASYON & ÇOKLU GÖRÜNÜM ÇİZİM DÖNGÜSÜ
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
  kamOdak.lerp(kamHedef, Math.min(1, dt * 8));
  C.position.copy(kamOdak).addScaledVector(KAMERA_YON, 620);
  C.lookAt(kamOdak);

  // Gemiler + Gerçek Oyun Gemi İzi (fx.gemiSuIzi)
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

  // Su yansıma ışıkları
  for (let i = 0; i < 3; i++) {
    const y = yansimaNoktalari[i];
    const tit = 0.88 + 0.12 * Math.sin(t * 7.0 + i * 2.1);
    okyanusU.uIsikPos.value[i].set(y.p.x, y.p.z, y.r, y.g * tit);
  }
  const s0 = gemiler[0].s;
  okyanusU.uIsikPos.value[3].set(s0.x - Math.cos(s0.h) * 8.5, s0.z + Math.sin(s0.h) * 8.5, 16, 0.58);

  // Ortak deniz & ışık konumları (Gölge haritası karede yalnız 1 kez güncellenir!)
  gunes.target.position.copy(kamOdak);
  gunes.position.copy(kamOdak).addScaledVector(GUNES, 240);
  R.shadowMap.needsUpdate = true;

  const snap = 1320 / 96;
  okyanusMesh.position.set(Math.round(kamOdak.x / snap) * snap, 0, Math.round(kamOdak.z / snap) * snap);
  golgeDuzlem.position.set(kamOdak.x, 0.42, kamOdak.z);
  okyanusU.uT.value = t;
  okyanusU.uCam.value.copy(C.position);
  okyanusU.uOyuncu.value.set(kamOdak.x, kamOdak.z);
  eskiDeniz.guncelle(t, C, kamOdak.x, kamOdak.z, 340, 560);

  const W = wrap.clientWidth || window.innerWidth;
  const H = Math.max(1, wrap.clientHeight || window.innerHeight);

  if (gorunumModu === 'tek') {
    kameraBoyutla(W / H);
    R.setScissorTest(false);
    R.setViewport(0, 0, W, H);
    sahneyeStilYaz(aktifIdx);
    R.render(S, C);
  } else if (gorunumModu === 'ab') {
    kameraBoyutla(W / H);
    const splitX = Math.round(W * abOran);
    R.setViewport(0, 0, W, H);
    R.setScissorTest(true);

    // Sol Yarı: Mevcut Oyun Denizi (deniz.js)
    sahneyeStilYaz(MEVCUT_IDX);
    R.setScissor(0, 0, splitX, H);
    R.render(S, C);

    // Sağ Yarı: Seçili Yeni AAA Deniz Shader'ı (gölge tekrar çizilmez!)
    sahneyeStilYaz(sonYeniIdx);
    R.setScissor(splitX, 0, W - splitX, H);
    R.render(S, C);

    R.setScissorTest(false);
  } else {
    // 2×2 Dörtlü Canlı Vitrin (Tek WebGL bağlamında 4 eşzamanlı canlı shader!)
    const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    kameraBoyutla(hw / Math.max(1, hh));
    R.setScissorTest(true);
    const liste = QUAD_SAYFALAR[quadSayfa];
    // Slot 0: Sol-Üst, 1: Sağ-Üst, 2: Sol-Alt, 3: Sağ-Alt (WebGL Y ekseni alttan başlar)
    const kutular = [
      [0, hh, hw, H - hh],
      [hw, hh, W - hw, H - hh],
      [0, 0, hw, hh],
      [hw, 0, W - hw, hh]
    ];
    for (let q = 0; q < 4; q++) {
      const [qx, qy, qw, qh] = kutular[q];
      sahneyeStilYaz(liste[q]);
      R.setViewport(qx, qy, qw, qh);
      R.setScissor(qx, qy, qw, qh);
      R.render(S, C);
    }
    R.setScissorTest(false);
  }

  msToplam += (performance.now() - t0);
  fSay++; fSure += dt;
  if (fSure >= 0.45) {
    const fps = Math.round(fSay / fSure);
    const ms = (msToplam / fSay).toFixed(2);
    const s = DENIZ_STILLERI[aktifIdx];
    const modAd = gorunumModu === 'ab' ? 'Canlı A/B Sürgü' : gorunumModu === 'quad' ? '2×2 Dörtlü Vitrin' : `Aktif: #${s.no} ${s.ad}`;
    statEl.textContent = `${fps} FPS · ${ms} ms/kare · ${modAd} · 1 Deniz Draw Call · Zero-GC`;
    fSay = 0; fSure = 0; msToplam = 0;
  }
}
requestAnimationFrame(dongu);
