// Biyolüminesan Gece Boyutu · 6 Yakamozsuz Karanlık & Gizemli AAA Gece Denizi Motoru (120+ FPS · Zero-GC)
// - Denize düşen beyaz/gümüş yakamoz, ay yolu parlaması ve elmas kıvılcımlar %100 KALDIRILDI (Sıfır Yakamoz!).
// - Deniz derin, karanlık ve gizemli kalır; suyun gerçek 3B dalga hacmi koyu gölge geçişleriyle hissedilir.
// - Yalnızca adalardaki doğal mor kristaller ve parlayan gemiler karanlık suya sessiz, büyüleyici mor-mavi yansıma bırakır.
import * as THREE from 'three';
import { KAMERA_SAG, KAMERA_YUKARI } from './sahne.js';

export const BIYO_ADA_SAYISI = 8;
export const BIYO_GEMI_MAX = 6;
const GPU_ADA = 6;
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

export const BIYO_DENIZ_STILLERI = [
  {
    id: 'zifiri_abis',
    no: '1',
    ad: 'Zifiri Abis Kadife',
    alt: 'Önerilen · Sıfır yakamoz & kusursuz kıyı birleşimi',
    aciklama: 'Yakamozsuz derin gece abisi; adaların ıslak bazalt kıyıları suya gölgeyle gömülür, koyu kraliyet moru kristaller ve gemiler karanlıkta asilce parlar.',
    renkler: ['#030813', '#061224', '#091930', '#5b1be0'],
    cfg: {
      bg: 0x030813, deep: 0x030711, mid: 0x061223, shallow: 0x050e1c, crestCol: 0x0a1c34,
      waveScale: 0.82, normalStr: 0.78, crestGuc: 0.30,
      reefVis: 0.14, biyoDamar: 0.0, surfGuc: 0.10, surfCol: 0x102946, speed: 0.80,
      yansimaGuc: 0.72,
      hemiU: 0x243a72, hemiA: 0x030711, hemiG: 0.19, gunesC: 0x4066ad, gunesG: 0.16
    }
  },
  {
    id: 'karanlik_ayna',
    no: '2',
    ad: 'Karanlık Ayna Mağara',
    alt: 'Cam durgunluğu · Sıfır yakamoz & yumuşak koyu yansıma',
    aciklama: 'Çarşaf gibi durgun obsidyen-lacivert mağara suyu; adalar suya ayna gibi oturur, koyu mor kristaller doğal su kırılmasıyla yumuşakça yansır.',
    renkler: ['#040915', '#071425', '#091a2e', '#6d22f2'],
    cfg: {
      bg: 0x040915, deep: 0x030813, mid: 0x071424, shallow: 0x06101e, crestCol: 0x0b1d33,
      waveScale: 0.36, normalStr: 0.24, crestGuc: 0.14,
      reefVis: 0.08, biyoDamar: 0.0, surfGuc: 0.06, surfCol: 0x10253e, speed: 0.56,
      yansimaGuc: 0.88,
      hemiU: 0x24386c, hemiA: 0x030710, hemiG: 0.18, gunesC: 0x3e62a4, gunesG: 0.15
    }
  },
  {
    id: 'golgeli_okyanus',
    no: '3',
    ad: 'Gölgeli Ağır Okyanus',
    alt: 'Karanlık dalga sırtları · Sıfır yakamoz',
    aciklama: 'Tek bir parlak yakamoz olmadan ağır, hacimli koyu lacivert okyanus dalgaları; kıyı kayaları koyu su gölgesiyle denize doğalca oturur.',
    renkler: ['#02060f', '#07152a', '#0d2544', '#4874c4'],
    cfg: {
      bg: 0x030814, deep: 0x02060e, mid: 0x071528, shallow: 0x061120, crestCol: 0x0e2848,
      waveScale: 1.04, normalStr: 1.22, crestGuc: 0.54,
      reefVis: 0.18, biyoDamar: 0.0, surfGuc: 0.16, surfCol: 0x163a5e, speed: 0.94,
      yansimaGuc: 0.66,
      hemiU: 0x26427a, hemiA: 0x030814, hemiG: 0.20, gunesC: 0x4670b8, gunesG: 0.17
    }
  },
  {
    id: 'civit_abis',
    no: '4',
    ad: 'Koyu Çivit & İmparator Moru',
    alt: 'Derin çivit-mor abis · Koyu mor ağaçlarla tam uyum',
    aciklama: 'Koyu mor salkımlı ağaçlar ve ametist kristallerle tek doku olan çok koyu çivit-gece abisi; yakamozsuz, vakur ve büyüleyici.',
    renkler: ['#040412', '#0a0b22', '#131438', '#5e1be8'],
    cfg: {
      bg: 0x040413, deep: 0x03030f, mid: 0x090b22, shallow: 0x07081a, crestCol: 0x15173e,
      waveScale: 0.78, normalStr: 0.74, crestGuc: 0.34,
      reefVis: 0.16, biyoDamar: 0.0, surfGuc: 0.10, surfCol: 0x1e1b4c, speed: 0.78,
      yansimaGuc: 0.78,
      hemiU: 0x2e246e, hemiA: 0x040310, hemiG: 0.19, gunesC: 0x5242ad, gunesG: 0.16
    }
  },
  {
    id: 'koyu_lagun',
    no: '5',
    ad: 'Sisli Karanlık Boğaz',
    alt: 'Koyu gece petrolü & doğal kıyı gölgesi',
    aciklama: 'Açıkta zifiri gece laciverti, koylarda çok koyu gece-petrolü derinlik geçişi; adaların yeşil-karanlık bitki örtüsüyle kusursuz kaynaşır.',
    renkler: ['#020810', '#051622', '#0a2634', '#226882'],
    cfg: {
      bg: 0x030912, deep: 0x02070e, mid: 0x061624, shallow: 0x05121e, crestCol: 0x0b2a3a,
      waveScale: 0.84, normalStr: 0.84, crestGuc: 0.36,
      reefVis: 0.22, biyoDamar: 0.0, surfGuc: 0.14, surfCol: 0x133e50, speed: 0.84,
      yansimaGuc: 0.70,
      hemiU: 0x244862, hemiA: 0x020810, hemiG: 0.20, gunesC: 0x42789a, gunesG: 0.17
    }
  },
  {
    id: 'biyo_fisilti',
    no: '6',
    ad: 'Karanlık Biyo-Fısıltı',
    alt: 'Zifiri su + kıyıda çok hafif koyu mor-mavi damar',
    aciklama: 'Açık deniz tamamen zifiri karanlık ve yakamozsuz; yalnızca ada kayalarının su altındaki diplerinde çok derinden nefes alan koyu mor-mavi damarlar.',
    renkler: ['#02060e', '#051020', '#0a1e38', '#4822c8'],
    cfg: {
      bg: 0x020711, deep: 0x02050d, mid: 0x051020, shallow: 0x050e1c, crestCol: 0x0b2442,
      waveScale: 0.85, normalStr: 0.86, crestGuc: 0.32,
      reefVis: 0.28, biyoDamar: 0.32, surfGuc: 0.14, surfCol: 0x143e62, speed: 0.85,
      yansimaGuc: 0.75,
      hemiU: 0x243e74, hemiA: 0x020712, hemiG: 0.19, gunesC: 0x426cb4, gunesG: 0.16
    }
  }
];

function okyanusNormalDokuUret(N = 512) {
  const dalgalar = [];
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const ruzgarAci = 1.38;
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
        amp: amp / Math.pow(kLen, 0.74),
        faz: rnd() * Math.PI * 2,
        sivri: 1.38 + rnd() * 0.45
      });
    }
  };
  ekle(10, 2, 6, 1.15, 0.95);
  ekle(14, 7, 15, 0.72, 1.15);
  ekle(14, 16, 30, 0.36, 1.40);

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
        const u = 0.5 + 0.5 * Math.sin(ph);
        const crest = Math.pow(u, w.sivri);
        const dCrest = 0.5 * w.sivri * Math.pow(Math.max(1e-4, u), w.sivri - 1) * Math.cos(ph);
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
    const sirt = Math.max(0, Math.min(1, (hn * 0.65 + egim * 0.55 - 0.12) * 1.45));
    data[i * 4]     = Math.round((nx * 0.5 + 0.5) * 255);
    data[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    data[i * 4 + 2] = Math.round((hn * 0.5 + 0.5) * 255);
    data[i * 4 + 3] = Math.round(sirt * 255);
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

// Koyu su altı bazalt kaya & ince biyo-damar dokusu (parlak yakamoz yapmaz, sadece çok koyu kıyı derinliği verir)
function karanlikDipDokuUret(N = 512) {
  const cv = document.createElement('canvas');
  cv.width = N; cv.height = N;
  const g = cv.getContext('2d');
  g.fillStyle = '#061322';
  g.fillRect(0, 0, N, N);

  let seed = 4242;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const wrapDraw = (x, y, fn) => {
    for (let oy = -N; oy <= N; oy += N) for (let ox = -N; ox <= N; ox += N) fn(x + ox, y + oy);
  };

  for (let i = 0; i < 85; i++) {
    const x = rnd() * N, y = rnd() * N;
    const rx = 6 + rnd() * 20, ry = 5 + rnd() * 16, rot = rnd() * Math.PI;
    const morMu = rnd() > 0.72;
    wrapDraw(x, y, (px, py) => {
      g.save();
      g.translate(px, py); g.rotate(rot);
      const gr = g.createRadialGradient(0, 0, 1, 0, 0, Math.max(rx, ry));
      if (morMu) {
        gr.addColorStop(0, '#2a1c54'); gr.addColorStop(0.7, '#12122e'); gr.addColorStop(1, 'rgba(6,19,34,0)');
      } else {
        gr.addColorStop(0, '#102d44'); gr.addColorStop(0.7, '#091c2e'); gr.addColorStop(1, 'rgba(6,19,34,0)');
      }
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    });
  }

  const img = g.getImageData(0, 0, N, N);
  const d = img.data;
  const hucre = 9;
  const pts = [];
  for (let cy = 0; cy < hucre; cy++) {
    for (let cx = 0; cx < hucre; cx++) pts.push([cx + 0.15 + rnd() * 0.7, cy + 0.15 + rnd() * 0.7]);
  }
  for (let y = 0; y < N; y++) {
    const gy = (y / N) * hucre, icy = Math.floor(gy);
    for (let x = 0; x < N; x++) {
      const gx = (x / N) * hucre, icx = Math.floor(gx);
      let d1 = 99, d2 = 99;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const ncx = ((icx + ox) % hucre + hucre) % hucre;
          const ncy = ((icy + oy) % hucre + hucre) % hucre;
          const p = pts[ncy * hucre + ncx];
          const dist = Math.hypot((icx + ox + (p[0] - ncx)) - gx, (icy + oy + (p[1] - ncy)) - gy);
          if (dist < d1) { d2 = d1; d1 = dist; }
          else if (dist < d2) { d2 = dist; }
        }
      }
      const edge = Math.max(0, 1 - (d2 - d1) / 0.14);
      d[(y * N + x) * 4 + 3] = Math.round(Math.min(1, Math.pow(edge, 2.4)) * 255);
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

export function dalgaYukseklik(x, z, t, scale = 0.85) {
  return (
    Math.sin(x * 0.068 + z * 0.042 + t * 1.05) * 0.38 +
    Math.sin(-x * 0.052 + z * 0.078 + t * 1.32) * 0.24 +
    Math.sin(x * 0.115 - z * 0.088 + t * 1.75) * 0.12
  ) * 0.42 * scale;
}

export function biyoDenizKur(S) {
  const waveTex = okyanusNormalDokuUret(512);
  const dipTex = karanlikDipDokuUret(512);

  const OG = new THREE.PlaneGeometry(1320, 1320, 96, 96);
  OG.rotateX(-Math.PI / 2);

  const ilk = BIYO_DENIZ_STILLERI[0].cfg;
  const U = {
    uT: { value: 0 },
    uOyuncu: { value: new THREE.Vector2(0, 0) },
    uKSag: { value: KAMERA_SAG },
    uKYuk: { value: KAMERA_YUKARI },
    uDeepCol: { value: new THREE.Color(ilk.deep) },
    uMidCol: { value: new THREE.Color(ilk.mid) },
    uShallowCol: { value: new THREE.Color(ilk.shallow) },
    uCrestCol: { value: new THREE.Color(ilk.crestCol) },
    uSurfCol: { value: new THREE.Color(ilk.surfCol) },
    uSisRenk: { value: new THREE.Color(ilk.bg) },
    uWaveScale: { value: ilk.waveScale },
    uNormalStr: { value: ilk.normalStr },
    uCrestGuc: { value: ilk.crestGuc },
    uReefVis: { value: ilk.reefVis },
    uBiyoDamar: { value: ilk.biyoDamar },
    uSurfGuc: { value: ilk.surfGuc },
    uSpeed: { value: ilk.speed },
    uYansimaGuc: { value: ilk.yansimaGuc },
    uKristalNabiz: { value: 1.0 },
    uKonturMavi: { value: new THREE.Color(0x24e8ff) },
    uKonturMor: { value: new THREE.Color(0xb24dff) },
    uWaveTex: { value: waveTex },
    uDipTex: { value: dipTex },
    uGemiler: { value: Array.from({ length: BIYO_GEMI_MAX }, () => new THREE.Vector4(9e4, 9e4, 1, 0)) },
    ac: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector2(9e4, 9e4)) },
    ab: { value: Array.from({ length: GPU_ADA }, () => new THREE.Vector3(1, 1, 0)) }
  };
  for (let i = 0; i < GPU_ADA; i++) {
    U['mk' + i] = { value: bosDoku };
    U['yr' + i] = { value: bosDoku };
  }

  const adaKayit = Array.from({ length: BIYO_ADA_SAYISI }, () => ({
    kiyi: bosDoku, yans: bosDoku, x: 9e4, z: 9e4, en: 1, boy: 1, ayna: 0, aktif: false
  }));
  const _secIdx = new Int8Array(GPU_ADA);
  const _secDist = new Float32Array(GPU_ADA);
  let _sonSecX = 1e9, _sonSecZ = 1e9, _maskeKirli = true;

  function _enYakinAdalariBagla(px, pz) {
    for (let k = 0; k < GPU_ADA; k++) { _secIdx[k] = -1; _secDist[k] = 1e18; }
    for (let i = 0; i < BIYO_ADA_SAYISI; i++) {
      const a = adaKayit[i];
      if (!a.aktif) continue;
      const dx = a.x - px, dz = a.z - pz;
      const d2 = dx * dx + dz * dz;
      let maxSlot = 0, maxD = _secDist[0];
      for (let k = 1; k < GPU_ADA; k++) {
        if (_secDist[k] > maxD) { maxD = _secDist[k]; maxSlot = k; }
      }
      if (d2 < maxD) { _secDist[maxSlot] = d2; _secIdx[maxSlot] = i; }
    }
    for (let k = 0; k < GPU_ADA; k++) {
      const idx = _secIdx[k];
      if (idx >= 0) {
        const a = adaKayit[idx];
        U['mk' + k].value = a.kiyi;
        U['yr' + k].value = a.yans;
        U.ac.value[k].set(a.x, a.z);
        U.ab.value[k].set(a.en, a.boy, a.ayna);
      } else {
        U['mk' + k].value = bosDoku;
        U['yr' + k].value = bosDoku;
        U.ac.value[k].set(9e4, 9e4);
        U.ab.value[k].set(1, 1, 0);
      }
    }
    _sonSecX = px; _sonSecZ = pz; _maskeKirli = false;
  }

  const OM = new THREE.ShaderMaterial({
    uniforms: U,
    depthWrite: false,
    vertexShader: /* glsl */`
      uniform float uT, uSpeed, uWaveScale;
      varying vec3 vW;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        float t = uT * uSpeed;
        float h = (
          sin(dot(w.xz, vec2(0.068, 0.042)) + t * 1.05) * 0.38 +
          sin(dot(w.xz, vec2(-0.052, 0.078)) + t * 1.32) * 0.24 +
          sin(dot(w.xz, vec2(0.115, -0.088)) + t * 1.75) * 0.12
        ) * 0.42 * uWaveScale;
        w.y += h;
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uT, uWaveScale, uNormalStr, uCrestGuc, uReefVis, uBiyoDamar, uSurfGuc, uSpeed;
      uniform float uYansimaGuc, uKristalNabiz;
      uniform vec3 uDeepCol, uMidCol, uShallowCol, uCrestCol, uSurfCol, uSisRenk;
      uniform vec3 uKSag, uKYuk, uKonturMavi, uKonturMor;
      uniform vec2 uOyuncu;
      uniform sampler2D uWaveTex, uDipTex;
      uniform vec4 uGemiler[${BIYO_GEMI_MAX}];
      uniform vec2 ac[${GPU_ADA}];
      uniform vec3 ab[${GPU_ADA}];
      ${Array.from({ length: GPU_ADA }, (_, i) => `uniform sampler2D mk${i}; uniform sampler2D yr${i};`).join('')}
      varying vec3 vW;

      vec2 adaUV(vec2 p, vec2 c, vec3 b){
        vec3 d = vec3(p.x - c.x, 0.0, p.y - c.y);
        vec2 uv = vec2(dot(d, uKSag) / b.x + 0.5, dot(d, uKYuk) / b.y + 0.5);
        if (b.z > 0.5) uv.x = 1.0 - uv.x;
        return uv;
      }

      void adaOrnekKaranlik(
        sampler2D txM, sampler2D txY, vec2 p, vec2 ripDunya, vec2 c, vec3 b,
        inout vec3 mBirik, inout vec3 yansBirik
      ){
        vec2 d = abs(p - c);
        float r = max(b.x, b.y) * 0.76 + 18.0;
        if (d.x > r || d.y > r) return;
        vec2 uv = adaUV(p, c, b);
        if (uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0) {
          mBirik = max(mBirik, texture2D(txM, uv).rgb);
        }
        vec2 uvr = adaUV(p + ripDunya, c, b);
        if (uvr.x >= 0.0 && uvr.x <= 1.0 && uvr.y >= 0.0 && uvr.y <= 1.0) {
          yansBirik = max(yansBirik, texture2D(txY, uvr).rgb);
        }
      }

      void main(){
        vec2 p = vW.xz;
        float t = uT * uSpeed;

        // 1) Karanlık 3-Ölçekli Su Yüzey Hacmi (Yakamoz / Specular Glint %100 YOK!)
        vec2 uv1 = p * 0.0092 + vec2(t * 0.012, -t * 0.007);
        vec2 uv2 = (mat2(0.95, -0.31, 0.31, 0.95) * p) * 0.023 + vec2(-t * 0.018, t * 0.013);
        vec2 uv3 = (mat2(0.86, 0.51, -0.51, 0.86) * p) * 0.062 + vec2(t * 0.028, t * 0.019);

        vec4 w1 = texture2D(uWaveTex, uv1);
        vec4 w2 = texture2D(uWaveTex, uv2);
        vec4 w3 = texture2D(uWaveTex, uv3);

        vec2 slope = (w1.xy * 2.0 - 1.0) * 0.56
                   + (w2.xy * 2.0 - 1.0) * 0.30
                   + (w3.xy * 2.0 - 1.0) * 0.14;
        float waveHeight = w1.b * 0.54 + w2.b * 0.32 + w3.b * 0.14;
        float waveSirt = w1.a * 0.58 + w2.a * 0.42;

        vec2 ripDunya = slope * (5.5 + 7.5 * uNormalStr);

        vec3 m = vec3(0.0);
        vec3 adaYans = vec3(0.0);
        ${Array.from({ length: GPU_ADA }, (_, i) => `adaOrnekKaranlik(mk${i}, yr${i}, p, ripDunya, ac[${i}], ab[${i}], m, adaYans);`).join('')}
        float raf = m.r, kum = m.g, kiyi = m.b;

        // 2) Derin Gece Abisi -> Karanlık Dalga Sırtı Hacmi (asla beyaz/gümüş parlamaz!)
        float genisAkinti = texture2D(uWaveTex, p * 0.0022 + vec2(t * 0.0035, 0.0018 * t)).b;
        vec3 su = mix(uDeepCol, uMidCol, smoothstep(0.20, 0.82, genisAkinti * 0.65 + waveHeight * 0.35));

        // Dalga sırtlarında sadece çok koyu gece-laciverti ton farkı (suyun 3B akışını hissettirir, yakamoz yapmaz)
        float sirtHacim = smoothstep(0.46, 0.90, waveHeight * 0.6 + waveSirt * 0.4) * uCrestGuc;
        su = mix(su, uCrestCol, sirtHacim);

        // 3) DOĞAL KIYI KAYNAŞMASI: Açık renk halka yerine ıslak bazalt su altı gölgesi (adayı suyun içine gömer, %0 dikiş!)
        if (raf > 0.01) {
          float sigMask = smoothstep(0.01, 0.72, raf);
          float kumMask = smoothstep(0.10, 0.78, kum);
          vec4 dip = texture2D(uDipTex, p * 0.015 + slope * 0.02);
          vec3 sigSu = mix(su, uShallowCol + dip.rgb * uReefVis * 0.45, sigMask * 0.65);
          if (uBiyoDamar > 0.01) {
            float d1 = texture2D(uDipTex, p * 0.022 + slope * 0.025 + vec2(t * 0.012, -t * 0.009)).a;
            float nefes = 0.65 + 0.35 * sin(uT * 1.3 + p.x * 0.03);
            sigSu += vec3(0.06, 0.08, 0.34) * d1 * uBiyoDamar * nefes * kumMask;
          }
          su = sigSu;
          // Tam kıyı kayası ve iskele dibinde doğal su-temas gölgesi (Ambient Occlusion)
          float kiyiAO = smoothstep(0.18, 0.82, kum);
          su *= 1.0 - kiyiAO * 0.38;
        }

        // 4) Çok ince, doğal karanlık su kıyı halkası (kayaya çarpan çok belirsiz gece suyu kıpırtısı)
        if (kiyi > 0.08 && uSurfGuc > 0.01) {
          float nefes = sin(t * 1.25 + genisAkinti * 5.0) * 0.03;
          float kd = kiyi + nefes;
          float kHalka = smoothstep(0.22, 0.40, kd) * (1.0 - smoothstep(0.45, 0.68, kd));
          su = mix(su, uSurfCol, kHalka * uSurfGuc);
        }

        // 5) Kıyıdaki Koyu Mor Kristallerin Doğal Su Kırılmalı Koyu Ametist Yansıması (barkod çizgisi veya pembe parlama YOK!)
        float yansMax = max(adaYans.r, max(adaYans.g, adaYans.b));
        if (yansMax > 0.002) {
          float dogalDalga = mix(0.75, 0.48 + 0.78 * smoothstep(0.22, 0.82, waveHeight), clamp(uNormalStr, 0.15, 1.0));
          float kNabiz = 0.82 + 0.18 * sin(uT * 1.85 + p.x * 0.05) * uKristalNabiz;
          su += adaYans * dogalDalga * kNabiz * uYansimaGuc;
        }

        // 6) Parlayan Gemilerin Karanlık Suya Düşen Mavi-Mor Ayna Yansıması
        for (int i = 0; i < ${BIYO_GEMI_MAX}; i++) {
          vec4 gm = uGemiler[i];
          if (gm.w < 0.5) continue;
          vec3 fark = vec3(p.x - gm.x, 0.0, p.y - gm.y);
          float dx = dot(fark, uKSag) + slope.x * 4.2;
          float dy = dot(fark, uKYuk);
          float olc = gm.z;
          if (abs(dx) < 15.0 * olc && dy < 6.0 * olc && dy > -25.0 * olc) {
            float ao = exp(-((dx * dx) / (52.0 * olc * olc) + (dy * dy) / (42.0 * olc * olc)));
            su *= 1.0 - ao * 0.35;
            float yatay = exp(-(dx * dx) / (30.0 * olc * olc));
            float dikey = smoothstep(5.5 * olc, -1.5 * olc, dy) * smoothstep(-24.0 * olc, -2.5 * olc, dy);
            float sutun = yatay * dikey;
            if (sutun > 0.004) {
              float kir = 0.48 + 0.78 * smoothstep(0.26, 0.80, waveHeight);
              vec3 gYans = mix(uKonturMavi, uKonturMor, clamp((-dy) / (17.0 * olc), 0.0, 1.0));
              su += gYans * sutun * kir * 0.38 * uYansimaGuc;
            }
          }
        }

        // 7) Karanlık Gece Ufuk Sisi (harita kenarları karanlık boşluğa erir)
        float uzak = length(p - uOyuncu) + (genisAkinti - 0.5) * 28.0;
        float sisK = smoothstep(235.0, 395.0, uzak);
        if (sisK > 0.001) {
          float sisYum = sisK * sisK * (3.0 - 2.0 * sisK);
          su = mix(su, uSisRenk, clamp(sisYum * 0.94, 0.0, 0.96));
        }

        gl_FragColor = vec4(su, 1.0);
      }`
  });

  const denizMesh = new THREE.Mesh(OG, OM);
  denizMesh.renderOrder = -2;
  S.add(denizMesh);

  return {
    uniforms: U,
    stilUygula(stilId) {
      const s = BIYO_DENIZ_STILLERI.find(x => x.id === stilId) || BIYO_DENIZ_STILLERI[0];
      const c = s.cfg;
      U.uDeepCol.value.setHex(c.deep);
      U.uMidCol.value.setHex(c.mid);
      U.uShallowCol.value.setHex(c.shallow);
      U.uCrestCol.value.setHex(c.crestCol);
      U.uSurfCol.value.setHex(c.surfCol);
      U.uSisRenk.value.setHex(c.bg);
      U.uWaveScale.value = c.waveScale;
      U.uNormalStr.value = c.normalStr;
      U.uCrestGuc.value = c.crestGuc;
      U.uReefVis.value = c.reefVis;
      U.uBiyoDamar.value = c.biyoDamar;
      U.uSurfGuc.value = c.surfGuc;
      U.uSpeed.value = c.speed;
      U.uYansimaGuc.value = c.yansimaGuc;
      return s;
    },
    adaMaskesi(i, kiyiTex, yansTex, x, z, en, boy, ayna = false) {
      if (i < 0 || i >= BIYO_ADA_SAYISI) return;
      const a = adaKayit[i];
      a.kiyi = kiyiTex || bosDoku;
      a.yans = yansTex || bosDoku;
      a.x = x; a.z = z; a.en = en; a.boy = boy; a.ayna = ayna ? 1 : 0;
      a.aktif = x < 8e4;
      _maskeKirli = true;
    },
    adaMaskesiSil(i) {
      if (i < 0 || i >= BIYO_ADA_SAYISI) return;
      adaKayit[i].aktif = false;
      _maskeKirli = true;
    },
    gorunurAyarla(v) {
      denizMesh.visible = !!v;
    },
    gemiYansimaYaz(slot, x, z, olcek = 1.0, aktif = true) {
      if (slot < 0 || slot >= BIYO_GEMI_MAX) return;
      U.uGemiler.value[slot].set(x, z, olcek, aktif ? 1 : 0);
    },
    konturRenkAyarla(maviHex, morHex) {
      U.uKonturMavi.value.setHex(maviHex);
      U.uKonturMor.value.setHex(morHex);
    },
    guncelle(t, _K, ox, oz) {
      denizMesh.position.x = Math.round(ox / 24) * 24;
      denizMesh.position.z = Math.round(oz / 24) * 24;
      U.uT.value = t;
      U.uOyuncu.value.set(ox, oz);
      const dx = ox - _sonSecX, dz = oz - _sonSecZ;
      if (_maskeKirli || dx * dx + dz * dz > 144) _enYakinAdalariBagla(ox, oz);
    },
    sil() {
      S.remove(denizMesh);
      OG.dispose();
      OM.dispose();
      waveTex.dispose();
      dipTex.dispose();
    }
  };
}

// =============================================================================
// AAA Zero-GC Biyolüminesan Gemi Dümen Suyu & Plankton İzi (Karanlık Abis Uyumlu)
// =============================================================================
export function biyoDumenSuyuKur(S, maxAdet = 420) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);

  const aYas = new Float32Array(maxAdet);
  const aTur = new Float32Array(maxAdet);
  const aTohum = new Float32Array(maxAdet);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uZaman: { value: 0 }, uParlak: { value: 0.92 } },
    vertexShader: /* glsl */`
      attribute float aYas;
      attribute float aTur;
      attribute float aTohum;
      varying vec2 vUv;
      varying float vYas;
      varying float vTur;
      varying float vTohum;
      void main(){
        vUv = uv; vYas = aYas; vTur = aTur; vTohum = aTohum;
        vec4 w = instanceMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform float uZaman;
      uniform float uParlak;
      varying vec2 vUv;
      varying float vYas;
      varying float vTur;
      varying float vTohum;
      void main(){
        if (vYas <= 0.0 || vYas >= 1.0) discard;
        vec2 d = (vUv - 0.5) * 2.0;
        float r = length(d);
        if (r > 1.0) discard;

        if (vTur > 0.5) {
          float parilti = 0.65 + 0.35 * sin(uZaman * 6.5 + vTohum * 31.0);
          float a = pow(1.0 - r, 2.6) * sin((1.0 - vYas) * 3.14159 * 0.85) * parilti;
          vec3 c = mix(vec3(0.56, 0.28, 1.0), vec3(0.24, 0.92, 1.0), fract(vTohum * 5.3));
          gl_FragColor = vec4(c * a * 1.05 * uParlak, 1.0);
        } else {
          float aci = atan(d.y, d.x);
          float doku = 0.76 + 0.24 * sin(aci * 4.0 + vTohum * 19.0 + r * 5.0 - uZaman * 1.8);
          float halka = smoothstep(1.0, 0.14, r) * (0.65 + 0.35 * smoothstep(0.15, 0.68, r));
          float giris = smoothstep(0.0, 0.12, vYas);
          float cikis = pow(1.0 - vYas, 1.65);
          float a = halka * doku * giris * cikis;

          vec3 tazeCamgobegi = vec3(0.18, 0.84, 1.0);
          vec3 ortaSafir     = vec3(0.15, 0.42, 0.94);
          vec3 kuyrukMor     = vec3(0.48, 0.18, 0.88);
          vec3 c = mix(tazeCamgobegi, ortaSafir, smoothstep(0.05, 0.52, vYas));
          c = mix(c, kuyrukMor, smoothstep(0.45, 0.95, vYas));
          gl_FragColor = vec4(c * a * 0.54 * uParlak, 1.0);
        }
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  const mesh = new THREE.InstancedMesh(geo, mat, maxAdet);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  const yasAttr = new THREE.InstancedBufferAttribute(aYas, 1);
  const turAttr = new THREE.InstancedBufferAttribute(aTur, 1);
  const tohumAttr = new THREE.InstancedBufferAttribute(aTohum, 1);
  yasAttr.setUsage(THREE.DynamicDrawUsage);
  turAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aYas', yasAttr);
  geo.setAttribute('aTur', turAttr);
  geo.setAttribute('aTohum', tohumAttr);
  S.add(mesh);

  const px = new Float32Array(maxAdet);
  const pz = new Float32Array(maxAdet);
  const vx = new Float32Array(maxAdet);
  const vz = new Float32Array(maxAdet);
  const boy0 = new Float32Array(maxAdet);
  const boy1 = new Float32Array(maxAdet);
  const omur = new Float32Array(maxAdet);
  const sure = new Float32Array(maxAdet);
  const rot = new Float32Array(maxAdet);
  for (let i = 0; i < maxAdet; i++) {
    sure[i] = 999;
    omur[i] = 1;
    aTohum[i] = Math.random();
    aYas[i] = 1.0;
  }
  tohumAttr.needsUpdate = true;

  let imlec = 0;
  const _m = new THREE.Matrix4();
  const _p = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _s = new THREE.Vector3();
  const _yEks = new THREE.Vector3(0, 1, 0);

  function dogur(x, z, dvx, dvz, b0, b1, om, tur = 0) {
    const i = imlec;
    imlec = (imlec + 1) % maxAdet;
    px[i] = x; pz[i] = z;
    vx[i] = dvx; vz[i] = dvz;
    boy0[i] = b0; boy1[i] = b1;
    omur[i] = om; sure[i] = 0;
    rot[i] = Math.random() * Math.PI * 2;
    aTur[i] = tur;
    aYas[i] = 0.001;
  }

  return {
    parlaklikAyarla(v) { mat.uniforms.uParlak.value = v; },
    gemiIzEkle(x, z, h, spd, olcek = 1.0) {
      if (spd < 0.8) return;
      const fx = Math.cos(h), fz = -Math.sin(h);
      const kicX = x - fx * (7.2 * olcek), kicZ = z - fz * (7.2 * olcek);
      const basX = x + fx * (6.8 * olcek), basZ = z + fz * (6.8 * olcek);
      const yanX = -fz, yanZ = fx;
      const hizK = Math.min(1.4, spd / 16);

      dogur(
        kicX + (Math.random() - 0.5) * 1.3,
        kicZ + (Math.random() - 0.5) * 1.3,
        -fx * 1.5 + yanX * (Math.random() - 0.5) * 2.0,
        -fz * 1.5 + yanZ * (Math.random() - 0.5) * 2.0,
        2.1 * olcek, (7.0 + 2.2 * hizK) * olcek,
        2.5 + Math.random() * 0.8, 0
      );
      const taraf = Math.random() < 0.5 ? -1 : 1;
      dogur(
        basX + yanX * taraf * 1.4 * olcek,
        basZ + yanZ * taraf * 1.4 * olcek,
        (-fx * 1.1 + yanX * taraf * 2.8) * hizK,
        (-fz * 1.1 + yanZ * taraf * 2.8) * hizK,
        1.3 * olcek, 4.8 * olcek,
        1.8 + Math.random() * 0.5, 0
      );
      dogur(
        kicX + yanX * (Math.random() - 0.5) * 3.0 * olcek,
        kicZ + yanZ * (Math.random() - 0.5) * 3.0 * olcek,
        -fx * 0.8 + (Math.random() - 0.5) * 2.0,
        -fz * 0.8 + (Math.random() - 0.5) * 2.0,
        0.48 * olcek, 1.15 * olcek,
        2.2 + Math.random() * 1.1, 1
      );
    },
    guncelle(dt, t) {
      mat.uniforms.uZaman.value = t;
      for (let i = 0; i < maxAdet; i++) {
        if (sure[i] >= omur[i]) {
          if (aYas[i] < 1.0) {
            aYas[i] = 1.0;
            _m.makeScale(0.0001, 0.0001, 0.0001);
            mesh.setMatrixAt(i, _m);
          }
          continue;
        }
        sure[i] += dt;
        const k = Math.min(1.0, sure[i] / omur[i]);
        aYas[i] = k;
        px[i] += vx[i] * dt;
        pz[i] += vz[i] * dt;
        vx[i] *= (1 - dt * 0.85);
        vz[i] *= (1 - dt * 0.85);
        const b = boy0[i] + (boy1[i] - boy0[i]) * Math.sqrt(k);
        const y = dalgaYukseklik(px[i], pz[i], t) + (aTur[i] > 0.5 ? 0.16 : 0.10);
        _p.set(px[i], y, pz[i]);
        _q.setFromAxisAngle(_yEks, rot[i] + k * 0.6);
        _s.set(b, 1, b);
        _m.compose(_p, _q, _s);
        mesh.setMatrixAt(i, _m);
      }
      yasAttr.needsUpdate = true;
      turAttr.needsUpdate = true;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
