// Batık İmparatorluk — Unutulmuşların Adası (4K Sürükle-Bırak Harita Editörü & Canlı 3D Deniz Simülasyonu)
// · Büyük Aztek-İnka Başkent Tersanesi + 9 adet 4K Flow Ultra adası (toplam 10 adet 4K varlık)
// · Sol Tık + Sürükle ile adaları canlı taşı, genişlik/ayna/görsel değiştir ve tek tıkla JSON kopyala!

import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const HARITA_YARICAP = 600;
const DOYGUNLUK = 1.15;
const MPAY = 0.60;
const BLUR_PX = 6;

// Tüm 4K LEGO Kenar/Parça & Ada Kataloğu (15 adet 4K varlık!)
const KATALOG_4K = {
  lego_duvar_kuzey: { id: 'lego_duvar_kuzey', ad: '🏔️ LEGO Kuzey Dağ Duvarı (4K)',   dosya: '/unutulmuslar/flow4k/lego_duvar_kuzey.webp', en: 3840, boy: 1629 },
  lego_sirt:        { id: 'lego_sirt',        ad: '🌿 LEGO Uzun Bazalt Orman Sırtı', dosya: '/unutulmuslar/flow4k/lego_sirt.webp',        en: 3729, boy: 1598 },
  lego_kaya:        { id: 'lego_kaya',        ad: '🪨 LEGO Cangıl Falez Kayası',     dosya: '/unutulmuslar/flow4k/lego_kaya.webp',        en: 2782, boy: 1595 },
  lego_kopru:       { id: 'lego_kopru',       ad: '🌉 LEGO Taş Kemer Köprü (4K)',    dosya: '/unutulmuslar/flow4k/lego_kopru.webp',       en: 3690, boy: 1568 },
  lego_selale:      { id: 'lego_selale',      ad: '🌊 LEGO Orman Şelale Kayası',     dosya: '/unutulmuslar/flow4k/lego_selale.webp',      en: 2103, boy: 1513 },
  lego_kafatasi:    { id: 'lego_kafatasi',    ad: '💀 LEGO Yosunlu Kafatası Burnu',  dosya: '/unutulmuslar/flow4k/lego_kafatasi.webp',    en: 2607, boy: 1530 },
  flow_l_kita: {
    id: 'flow_l_kita', ad: '⚓ Başkent Tersanesi v2 (b4863bcc)', dosya: '/unutulmuslar/flow4k/flow_l_kita.webp',
    ustKatman: '/unutulmuslar/flow4k/flow_l_kita_kopru_ust.webp',
    gecitler: [[0.810, 0.55, 0.872, 0.79]],
    en: 3765, boy: 1574, liman: true
  },
  flow_liman:  { id: 'flow_liman',  ad: '⚓ Başkent Tersanesi v1 (d360ff37)', dosya: '/unutulmuslar/flow4k/flow_liman.webp',  en: 3772, boy: 1598, liman: true },
  flow_01:     {
    id: 'flow_01', ad: '🏛️ #01 Aztek Güneş Piramidi', dosya: '/unutulmuslar/flow4k/flow_01.webp',
    ustKatman: '/unutulmuslar/flow4k/flow_01_kopru_ust.webp',
    gecitler: [[0.848, 0.51, 0.896, 0.74], [0.898, 0.57, 0.942, 0.78]],
    en: 3777, boy: 1567
  },
  flow_03:     {
    id: 'flow_03', ad: '🌿 #03 İnka Kavisli Teras', dosya: '/unutulmuslar/flow4k/flow_03.webp',
    ustKatman: '/unutulmuslar/flow4k/flow_03_kopru_ust.webp',
    gecitler: [[0.542, 0.20, 0.668, 0.50]],
    en: 3696, boy: 2020
  },
  flow_04:     { id: 'flow_04',     ad: '💧 #04 Kutsal Turkuaz Cenote',       dosya: '/unutulmuslar/flow4k/flow_04.webp',     en: 3693, boy: 2087 },
  flow_07:     {
    id: 'flow_07', ad: '🌋 #07 Obsidyen Boğaz & Köprü', dosya: '/unutulmuslar/flow4k/flow_07.webp',
    ustKatman: '/unutulmuslar/flow4k/flow_07_kopru_ust.webp',
    gecitler: [[0.402, 0.22, 0.612, 0.49]],
    en: 3685, boy: 1537
  },
  flow_08:     { id: 'flow_08',     ad: '🐆 #08 El Dorado Jaguar Şelale',     dosya: '/unutulmuslar/flow4k/flow_08.webp',     en: 3709, boy: 1573 },
  flow_09:     {
    id: 'flow_09', ad: '☀️ #09 Altın Güneş Rasathanesi', dosya: '/unutulmuslar/flow4k/flow_09.webp',
    ustKatman: '/unutulmuslar/flow4k/flow_09_kopru_ust.webp',
    gecitler: [[0.656, 0.39, 0.708, 0.65], [0.712, 0.42, 0.758, 0.67]],
    en: 3778, boy: 1436
  },
  flow_02:     { id: 'flow_02',     ad: '🌈 #02 İnka Asma Teras (Arşiv)',     dosya: '/unutulmuslar/flow4k/flow_02.webp',     en: 3795, boy: 1540 },
  flow_05:     { id: 'flow_05',     ad: '🌺 #05 Chinampa Bahçe (Arşiv)',      dosya: '/unutulmuslar/flow4k/flow_05.webp',     en: 3558, boy: 1609 },
  flow_06:     { id: 'flow_06',     ad: '🏛️ #06 İnka Kalesi (Arşiv)',         dosya: '/unutulmuslar/flow4k/flow_06.webp',     en: 3642, boy: 1540 }
};

// Final 12 Parçalı Sinematik "Unutulmuşların Adası": 8 Ana 4K Ada + 4 Yeni 4K Sinematik Orman/Şelale/Kafatası Kayası!
const VARSAYILAN_YERLESIM = [
  { yuva: 0,  rol: 'ana_liman',   gorselId: 'flow_l_kita',   genislik: 425, x: -192, z: -421, ayna: false, gizli: false },
  { yuva: 1,  rol: 'kuzeydogu',   gorselId: 'flow_07',       genislik: 325, x:  358, z: -397, ayna: false, gizli: false },
  { yuva: 2,  rol: 'bati',        gorselId: 'flow_01',       genislik: 385, x: -345, z:  -45, ayna: true,  gizli: false },
  { yuva: 3,  rol: 'guney_orta',  gorselId: 'flow_09',       genislik: 345, x:  -70, z:  410, ayna: true,  gizli: false },
  { yuva: 4,  rol: 'orta_dogu',   gorselId: 'flow_08',       genislik: 365, x:  202, z: -162, ayna: true,  gizli: false },
  { yuva: 5,  rol: 'guneybati',   gorselId: 'flow_04',       genislik: 285, x: -473, z:  446, ayna: true,  gizli: false },
  { yuva: 6,  rol: 'merkez',      gorselId: 'flow_03',       genislik: 275, x:  -53, z:  100, ayna: true,  gizli: false },
  { yuva: 7,  rol: 'guneydogu',   gorselId: 'flow_09',       genislik: 330, x:  296, z:  259, ayna: false, gizli: false },
  { yuva: 8,  rol: 'resif_kb',    gorselId: 'lego_kafatasi', genislik: 175, x: -465, z: -265, ayna: false, gizli: false },
  { yuva: 9,  rol: 'resif_dogu',  gorselId: 'lego_selale',   genislik: 165, x:  475, z:   35, ayna: true,  gizli: false },
  { yuva: 10, rol: 'resif_bati',  gorselId: 'lego_sirt',     genislik: 235, x: -445, z:  215, ayna: false, gizli: false },
  { yuva: 11, rol: 'resif_gd',    gorselId: 'lego_kaya',     genislik: 185, x:  475, z:  465, ayna: false, gizli: false }
];

const KAYIT_ANAHTAR = 'unutulmuslar_final_v6';
function yerlesimYukle() {
  try {
    const ham = localStorage.getItem(KAYIT_ANAHTAR);
    if (ham) {
      const p = JSON.parse(ham);
      if (Array.isArray(p) && p.length && p.every(o => o && KATALOG_4K[o.gorselId])) return p;
    }
  } catch {}
  return VARSAYILAN_YERLESIM.map(o => ({ ...o }));
}
function yerlesimKaydet() {
  try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify(yerlesim)); } catch {}
}

let yerlesim = yerlesimYukle();
let seciliYuva = 0;
let sisAcik = false;
let kameraSabit = false; // Varsayılan: Normal canlı oyun kamera uzaklığı (1:1 · 270m) — sıfır ölçek karmaşası!
let yagmurMod = 'hafif'; // 'gunes' | 'hafif' | 'saganak'

const wrap = document.getElementById('wrap');
const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

const deniz = denizKur(S);
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

// 1.200m x 1.200m görsel kare sınır çizgisi
const sinirPts = [
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35, -HARITA_YARICAP),
  new THREE.Vector3( HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35,  HARITA_YARICAP),
  new THREE.Vector3(-HARITA_YARICAP, 0.35, -HARITA_YARICAP)
];
S.add(new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(sinirPts),
  new THREE.LineBasicMaterial({ color: 0xffe090, transparent: true, opacity: 0.45 })
));

const texLoader = new THREE.TextureLoader();
const dokuCache = new Map();
const maskeCache = new Map();

function adaTexYukle(url) {
  if (dokuCache.has(url)) return dokuCache.get(url);
  const p = new Promise((resolve, reject) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      resolve(tex);
    }, undefined, reject);
  });
  dokuCache.set(url, p);
  return p;
}

function maskeAl(url, img, gecitler = null) {
  if (maskeCache.has(url)) return maskeCache.get(url);
  const W = 256;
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

  const kat = [bulanikCiz(BLUR_PX), bulanikCiz(Math.max(3, Math.round(BLUR_PX * 0.45))), bulanikCiz(2.5)];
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
    // Kuru kara, kayalık, ağaç ve iskeleler ada_seffaf_isle.py çıktısında %100 opaktır (a >= 238);
    // dışarıdaki yarı şeffaf turkuaz sığlık halkası (a < 238) tamamen yüzülebilir su olmalıdır!
    const acikSuMu = (b > r + 10 && g > r + 6 && a < 248);
    kara[i] = (a >= 238 && !acikSuMu) ? 1 : 0;
  }
  // Köprü altı geçiş kanallarını çarpışma maskesinden aç (kemer ayakları ve kıyılar %100 katı kalır!)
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

function adaMatYap(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(0x0e6d78) },
      uGunes: { value: new THREE.Color(0xf2e8d4) },
      uDoygun: { value: DOYGUNLUK }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; uniform float uDoygun;
varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, uDoygun);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.11;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.07;
  col = mix(col, col * uGunes * 1.02, aydinK);
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.47;
  col = mix(col, vec3(0.10, 0.53, 0.60), kiyiTint);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

const adaGrup = new THREE.Group();
S.add(adaGrup);
let aktifAdalar = []; // 6 aktif yuva nesnesi (mesh + maske + konum)
let yuklenenSayi = 0;

// Seçili ada etrafındaki ince altın seçim halkası (sürüklerken anında takip eder!)
const secimHalkaGeo = new THREE.RingGeometry(0.97, 1.0, 48);
secimHalkaGeo.rotateX(-Math.PI / 2);
const secimHalka = new THREE.Mesh(
  secimHalkaGeo,
  new THREE.MeshBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
);
secimHalka.position.y = 0.6;
secimHalka.renderOrder = 4;
S.add(secimHalka);

function secimHalkasiGuncelle() {
  const A = aktifAdalar[seciliYuva];
  if (!A) { secimHalka.visible = false; return; }
  secimHalka.visible = true;
  secimHalka.position.set(A.x, 0.6, A.z);
  secimHalka.scale.set(A.en * 0.48, 1, A.boy * 0.48);
}

function adaPozisyonGuncelle(idx) {
  const A = aktifAdalar[idx];
  const cfg = yerlesim[idx];
  if (!A || !cfg) return;
  const kat = KATALOG_4K[cfg.gorselId];
  A.x = cfg.x;
  A.z = cfg.z;
  A.en = cfg.genislik;
  A.boy = cfg.genislik * (kat.boy / kat.en);
  A.ayna = !!cfg.ayna;

  A.mesh.geometry.dispose();
  A.mesh.geometry = new THREE.PlaneGeometry(A.en, A.boy);
  A.mesh.scale.x = A.ayna ? -1 : 1;
  A.mesh.position.set(A.x, 0, A.z).addScaledVector(KAMERA_YON, -95);
  A.mesh.visible = !cfg.gizli;

  if (A.ustMesh) {
    A.ustMesh.geometry.dispose();
    A.ustMesh.geometry = new THREE.PlaneGeometry(A.en, A.boy);
    A.ustMesh.scale.x = A.ayna ? -1 : 1;
    A.ustMesh.position.set(A.x, 0, A.z).addScaledVector(KAMERA_YON, -95);
    A.ustMesh.visible = !cfg.gizli;
  }

  if (idx < ADA_SAYISI) {
    if (cfg.gizli) deniz.adaMaskesi(idx, bosDoku, 9e4, 9e4, 1, 1, false);
    else deniz.adaMaskesi(idx, A.kiyi, A.x, A.z, A.en * (1 + 2 * MPAY), A.boy + 2 * MPAY * A.en, A.ayna);
  }
  secimHalkasiGuncelle();
  jsonGuncelle();
  navIzgaraZamanla();
}

async function sahneyiKur() {
  while (adaGrup.children.length) {
    const c = adaGrup.children[0];
    c.geometry?.dispose();
    c.material?.dispose();
    adaGrup.remove(c);
  }
  aktifAdalar = [];
  yuklenenSayi = 0;
  for (let i = 0; i < ADA_SAYISI; i++) deniz.adaMaskesi(i, bosDoku, 9e4, 9e4, 1, 1, false);

  for (let i = 0; i < yerlesim.length; i++) {
    const cfg = yerlesim[i];
    const kat = KATALOG_4K[cfg.gorselId];
    const tex = await adaTexYukle(kat.dosya);
    const m = maskeAl(kat.dosya, tex.image, kat.gecitler || null);

    const en = cfg.genislik;
    const boy = en * (kat.boy / kat.en);
    const ayna = !!cfg.ayna;

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), adaMatYap(tex));
    mesh.scale.x = ayna ? -1 : 1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    mesh.visible = !cfg.gizli;
    adaGrup.add(mesh);

    // 2. Katman: Köprü kemeri & asma köprüler geminin ÜSTÜNDE çizilir (gerçek altından geçme derinliği!)
    let ustMesh = null;
    if (kat.ustKatman) {
      const ustTex = await adaTexYukle(kat.ustKatman);
      const ustMat = adaMatYap(ustTex);
      ustMat.depthTest = false;
      ustMesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), ustMat);
      ustMesh.scale.x = ayna ? -1 : 1;
      ustMesh.quaternion.copy(KAMERA_DONUS);
      ustMesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
      ustMesh.renderOrder = 10;
      ustMesh.visible = !cfg.gizli;
      adaGrup.add(ustMesh);
    }

    if (i < ADA_SAYISI && !cfg.gizli) {
      deniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, en * (1 + 2 * MPAY), boy + 2 * MPAY * en, ayna);
    }
    aktifAdalar.push({
      yuva: i, gorselId: cfg.gorselId, ad: kat.ad, liman: !!kat.liman,
      x: cfg.x, z: cfg.z, en, boy, ayna,
      mesh, ustMesh, kiyi: m.kiyi, kara: m.kara, kw: m.kw, kh: m.kh
    });
    yuklenenSayi++;
  }
  secimHalkasiGuncelle();
  yuvaButonlariCiz();
  seciliPanelGuncelle();
  jsonGuncelle();
  navIzgaraKur();
}

const _v = new THREE.Vector3();
const GEMI_CARPISMA_PAY = 4.6;
function karaMi(x, z, pay = GEMI_CARPISMA_PAY) {
  for (let i = 0; i < aktifAdalar.length; i++) {
    if (yerlesim[i]?.gizli) continue;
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

// --- ZERO-GC A* AKILLI DENİZ ROTA BULUCU (Dar Koydan & Köprü Altından Otomatik Çıkış!) ---
const NAV_N = 120; // 1200m / 120 = 10m hücre çözünürlüğü
const NAV_HUCRE = (HARITA_YARICAP * 2) / NAV_N;
const navEngel = new Uint8Array(NAV_N * NAV_N);
const navG = new Float32Array(NAV_N * NAV_N);
const navF = new Float32Array(NAV_N * NAV_N);
const navParent = new Int32Array(NAV_N * NAV_N);
const navClosed = new Uint8Array(NAV_N * NAV_N);
let navTimer = 0;

function navToWorld(gx, gz) {
  return [
    -HARITA_YARICAP + (gx + 0.5) * NAV_HUCRE,
    -HARITA_YARICAP + (gz + 0.5) * NAV_HUCRE
  ];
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
      // Dönüş yarıçapı için kıyılardan ek güvenli açık su payı (+3.6m)
      navEngel[gz * NAV_N + gx] = karaMi(wx, wz, GEMI_CARPISMA_PAY + 3.6) ? 1 : 0;
    }
  }
}
function navIzgaraZamanla() {
  clearTimeout(navTimer);
  navTimer = setTimeout(navIzgaraKur, 120);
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
    if (karaMi(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, GEMI_CARPISMA_PAY + 3.0)) return false;
  }
  return true;
}

const KOMSU8 = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];

function rotaBulAStar(sx, sz, tx, tz) {
  if (duzHatAcikMi(sx, sz, tx, tz) && !karaMi(tx, tz, GEMI_CARPISMA_PAY)) {
    return [[tx, tz]];
  }
  const [s0x, s0z] = enYakinAcikHucre(...worldToNav(sx, sz));
  const [t0x, t0z] = enYakinAcikHucre(...worldToNav(tx, tz));
  const startIdx = s0z * NAV_N + s0x;
  const goalIdx = t0z * NAV_N + t0x;

  navG.fill(1e9);
  navClosed.fill(0);
  navParent.fill(-1);
  navG[startIdx] = 0;
  navF[startIdx] = Math.hypot(t0x - s0x, t0z - s0z);

  // Basit binary min-heap (Zero-GC hız!)
  const heap = [startIdx];
  const heapPush = (idx) => {
    heap.push(idx);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (navF[heap[p]] <= navF[heap[i]]) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp;
      i = p;
    }
  };
  const heapPop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      while (true) {
        let l = (i << 1) + 1, r = l + 1, sm = i;
        if (l < heap.length && navF[heap[l]] < navF[heap[sm]]) sm = l;
        if (r < heap.length && navF[heap[r]] < navF[heap[sm]]) sm = r;
        if (sm === i) break;
        const tmp = heap[i]; heap[i] = heap[sm]; heap[sm] = tmp;
        i = sm;
      }
    }
    return top;
  };

  let bulundu = false;
  while (heap.length) {
    const cur = heapPop();
    if (cur === goalIdx) { bulundu = true; break; }
    if (navClosed[cur]) continue;
    navClosed[cur] = 1;
    const cx = cur % NAV_N, cz = (cur / NAV_N) | 0;
    const cg = navG[cur];

    for (let k = 0; k < 8; k++) {
      const dx = KOMSU8[k][0], dz = KOMSU8[k][1], cost = KOMSU8[k][2];
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nx >= NAV_N || nz < 0 || nz >= NAV_N) continue;
      const nIdx = nz * NAV_N + nx;
      if (navClosed[nIdx] || navEngel[nIdx]) continue;
      // Çapraz köşe kesme engeli (dar boğazda adanın köşesine sürtmez)
      if (dx !== 0 && dz !== 0 && (navEngel[cz * NAV_N + nx] || navEngel[nz * NAV_N + cx])) continue;
      const ng = cg + cost;
      if (ng < navG[nIdx]) {
        navG[nIdx] = ng;
        navF[nIdx] = ng + Math.hypot(t0x - nx, t0z - nz);
        navParent[nIdx] = cur;
        heapPush(nIdx);
      }
    }
  }
  if (!bulundu) return [[tx, tz]];

  const ham = [];
  let c = goalIdx;
  while (c !== -1 && c !== startIdx) {
    ham.push(navToWorld(c % NAV_N, (c / NAV_N) | 0));
    c = navParent[c];
  }
  ham.reverse();
  if (!karaMi(tx, tz, GEMI_CARPISMA_PAY)) ham.push([tx, tz]);

  // String-pulling (görüş hattı düzleştirme -> doğal pürüzsüz deniz rotası!)
  const duz = [];
  let px = sx, pz = sz, i = 0;
  while (i < ham.length) {
    let uzak = i;
    for (let j = ham.length - 1; j > i; j--) {
      if (duzHatAcikMi(px, pz, ham[j][0], ham[j][1])) { uzak = j; break; }
    }
    duz.push(ham[uzak]);
    px = ham[uzak][0]; pz = ham[uzak][1];
    i = uzak + 1;
  }
  return duz;
}

// 3D su üstü rota önizleme çizgisi
const rotaGeo = new THREE.BufferGeometry();
const rotaCizgi = new THREE.Line(
  rotaGeo,
  new THREE.LineBasicMaterial({ color: 0xffdf78, transparent: true, opacity: 0.78 })
);
rotaCizgi.renderOrder = 5;
S.add(rotaCizgi);

let aktifRota = [];
function rotaCizgiGuncelle() {
  if (!aktifRota.length) { rotaCizgi.visible = false; return; }
  const pts = [new THREE.Vector3(gemiDurum.x, 1.2, gemiDurum.z)];
  for (const [rx, rz] of aktifRota) pts.push(new THREE.Vector3(rx, 1.2, rz));
  rotaGeo.setFromPoints(pts);
  rotaCizgi.visible = true;
}

// Hangi adaya sol tıklandı? (piksel bazlı + merkez mesafesi yedeği)
function tiklananAdaBul(wx, wz) {
  let enYakin = -1, enDist = Infinity;
  for (let i = 0; i < aktifAdalar.length; i++) {
    if (yerlesim[i]?.gizli) continue;
    const A = aktifAdalar[i];
    _v.set(wx - A.x, 0, wz - A.z);
    let u = _v.dot(KAMERA_SAG) / A.en + 0.5;
    const w = _v.dot(KAMERA_YUKARI) / A.boy + 0.5;
    if (A.ayna) u = 1 - u;
    if (u >= 0 && u <= 1 && w >= 0 && w <= 1) {
      const ix = Math.min(A.kw - 1, (u * A.kw) | 0);
      const iy = Math.min(A.kh - 1, ((1 - w) * A.kh) | 0);
      if (A.kara[iy * A.kw + ix] === 1) return i;
      const d = Math.hypot(wx - A.x, wz - A.z);
      if (d < enDist) { enDist = d; enYakin = i; }
    }
  }
  return enDist < 140 ? enYakin : -1;
}

// --- ZERO-GC AMAZON YAĞMUR, BULUT GÖLGESİ & SU HALKASI SİSTEMİ (Toplam 3 Draw Call · 120 FPS!) ---
// 1) Eğik 3D yağmur çizgileri (LineSegments — tek draw call!)
const YAGMUR_MAX = 820;
const yagmurPos = new Float32Array(YAGMUR_MAX * 6);
const yagmurHiz = new Float32Array(YAGMUR_MAX);
for (let i = 0; i < YAGMUR_MAX; i++) {
  const x = (Math.random() - 0.5) * 680;
  const y = Math.random() * 190 + 4;
  const z = (Math.random() - 0.5) * 680;
  const i6 = i * 6;
  yagmurPos[i6] = x; yagmurPos[i6 + 1] = y; yagmurPos[i6 + 2] = z;
  yagmurPos[i6 + 3] = x - 2.1; yagmurPos[i6 + 4] = y - 11.5; yagmurPos[i6 + 5] = z - 1.4;
  yagmurHiz[i] = 155 + Math.random() * 75;
}
const yagmurGeo = new THREE.BufferGeometry();
yagmurGeo.setAttribute('position', new THREE.BufferAttribute(yagmurPos, 3));
const yagmurMat = new THREE.LineBasicMaterial({
  color: 0xc8eef5, transparent: true, opacity: 0.34, depthWrite: false
});
const yagmurHat = new THREE.LineSegments(yagmurGeo, yagmurMat);
yagmurHat.renderOrder = 14;
S.add(yagmurHat);

// 2) Denize düşen gerçekçi ölçekte şıp-şıp yağmur damlası halkaları + ilk düşüş parıltısı (220 damla · 1 Draw Call · Zero-GC!)
const halkaCv = document.createElement('canvas');
halkaCv.width = 128; halkaCv.height = 128;
const hctx = halkaCv.getContext('2d');
// Çok ince, cam gibi zarif dış halka + hafif iç dalga
const g1 = hctx.createRadialGradient(64, 64, 48, 64, 64, 59);
g1.addColorStop(0.0, 'rgba(225, 250, 255, 0)');
g1.addColorStop(0.50, 'rgba(230, 252, 255, 0.72)');
g1.addColorStop(1.0, 'rgba(225, 250, 255, 0)');
hctx.fillStyle = g1;
hctx.beginPath(); hctx.arc(64, 64, 59, 0, Math.PI * 2); hctx.fill();
const g2 = hctx.createRadialGradient(64, 64, 24, 64, 64, 33);
g2.addColorStop(0.0, 'rgba(205, 245, 252, 0)');
g2.addColorStop(0.5, 'rgba(215, 248, 255, 0.34)');
g2.addColorStop(1.0, 'rgba(205, 245, 252, 0)');
hctx.fillStyle = g2;
hctx.beginPath(); hctx.arc(64, 64, 33, 0, Math.PI * 2); hctx.fill();
// Merkezde minik düşüş damlası pırıltısı
const g0 = hctx.createRadialGradient(64, 64, 0, 64, 64, 9);
g0.addColorStop(0.0, 'rgba(245, 253, 255, 0.65)');
g0.addColorStop(1.0, 'rgba(220, 248, 255, 0)');
hctx.fillStyle = g0;
hctx.beginPath(); hctx.arc(64, 64, 9, 0, Math.PI * 2); hctx.fill();
const halkaDoku = new THREE.CanvasTexture(halkaCv);

const HALKA_SAYI = 220;
const halkaPlaneGeo = new THREE.PlaneGeometry(2, 2);
halkaPlaneGeo.rotateX(-Math.PI / 2);
const halkaMat = new THREE.MeshBasicMaterial({
  map: halkaDoku, transparent: true, opacity: 0.40, depthWrite: false, side: THREE.DoubleSide
});
const halkaMesh = new THREE.InstancedMesh(halkaPlaneGeo, halkaMat, HALKA_SAYI);
halkaMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
halkaMesh.renderOrder = 3;
S.add(halkaMesh);

const halkaData = Array.from({ length: HALKA_SAYI }, () => ({
  x: (Math.random() - 0.5) * 440,
  z: (Math.random() - 0.5) * 440,
  t: Math.random(),
  hiz: 1.35 + Math.random() * 1.15,
  maxR: 1.15 + Math.random() * 1.45, // Gerçekçi küçük yağmur damlası halkası (top gülle halkası değil!)
  aktif: true
}));
const _hMat = new THREE.Matrix4();
const _hPos = new THREE.Vector3();
const _hQuat = new THREE.Quaternion();
const _hScale = new THREE.Vector3();

// 3) Kenarsız yumuşak radyal bulut gölgesi (asla kare kutu sınırı göstermez!)
const bulutGeo = new THREE.PlaneGeometry(1700, 1700);
bulutGeo.rotateX(-Math.PI / 2);
const bulutMat = new THREE.ShaderMaterial({
  uniforms: {
    uT: { value: 0 },
    uYogunluk: { value: 0.35 },
    uSimsek: { value: 0.0 },
    uKararma: { value: 0.0 }
  },
  vertexShader: `varying vec2 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uT; uniform float uYogunluk; uniform float uSimsek; uniform float uKararma; varying vec2 vW; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  return noise(p) * 0.55 + noise(p * 2.05 + 11.3) * 0.30 + noise(p * 4.1 + 27.1) * 0.15;
}
void main(){
  if (uYogunluk < 0.01) discard;
  float kenarErime = 1.0 - smoothstep(0.28, 0.49, length(vUv - 0.5));
  if (kenarErime < 0.01) discard;
  vec2 drift = vW * 0.0028 + vec2(uT * 0.045, uT * 0.025);
  float bulut = fbm(drift);
  float karaBulut = smoothstep(0.32 - uKararma * 0.12, 0.78, bulut) * (0.28 * uYogunluk + uKararma * 0.30) * kenarErime;
  vec3 tabanRenk = mix(vec3(0.02, 0.08, 0.11), vec3(0.01, 0.03, 0.05), uKararma);
  vec3 col = mix(tabanRenk, vec3(0.86, 0.96, 1.0), clamp(uSimsek * 0.90, 0.0, 1.0));
  float alpha = clamp(karaBulut + uSimsek * 0.36 * kenarErime, 0.0, 0.68);
  gl_FragColor = vec4(col, alpha);
}`,
  transparent: true,
  depthWrite: false
});
const bulutMesh = new THREE.Mesh(bulutGeo, bulutMat);
bulutMesh.position.y = 34;
bulutMesh.renderOrder = 13;
S.add(bulutMesh);

let simsekTimer = 4.5;
let simsekParilti = 0;
let simsekIkinci = 0;
let simsekSertMi = false;

// --- 4) RENKLİ TROPİKAL PAPAĞAN & KUŞ SÜRÜLERİ (2D Sprite · 0 Poligon 3D · Döngülü + Liman Üstü Yörünge!) ---
function papaganDokuYap(renk1, renk2, kanatYukari) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.translate(32, 32);
  // Gövde & uzun tropikal kuyruk
  g.fillStyle = renk1;
  g.beginPath(); g.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = renk2;
  g.beginPath(); g.moveTo(-3, 8); g.lineTo(0, 26); g.lineTo(3, 8); g.closePath(); g.fill();
  // Kanatlar (çırpma animasyonu için 2 kare)
  const ky = kanatYukari ? -12 : 10;
  g.fillStyle = renk1;
  g.beginPath(); g.moveTo(-3, -2); g.quadraticCurveTo(-16, ky - 5, -27, ky); g.quadraticCurveTo(-14, 5, -3, 4); g.fill();
  g.beginPath(); g.moveTo(3, -2);  g.quadraticCurveTo(16, ky - 5, 27, ky);  g.quadraticCurveTo(14, 5, 3, 4);  g.fill();
  // Parlak sarı-altın kanat ucu aksanı
  g.fillStyle = '#ffd54a';
  g.beginPath(); g.arc(-14, ky * 0.45, 3.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(14, ky * 0.45, 3.2, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const kusPaletler = [
  [papaganDokuYap('#e5382e', '#1e88e5', true), papaganDokuYap('#e5382e', '#1e88e5', false)], // Kızıl-Mavi Ara Papağanı
  [papaganDokuYap('#22b866', '#ff9800', true), papaganDokuYap('#22b866', '#ff9800', false)], // Zümrüt-Turuncu Papağan
  [papaganDokuYap('#f5b82e', '#26a69a', true), papaganDokuYap('#f5b82e', '#26a69a', false)]  // Altın-Turkuaz Papağan
];
const kusGolgeCv = document.createElement('canvas');
kusGolgeCv.width = 32; kusGolgeCv.height = 32;
const kgx = kusGolgeCv.getContext('2d');
const kgg = kgx.createRadialGradient(16, 16, 2, 16, 16, 14);
kgg.addColorStop(0, 'rgba(6, 28, 34, 0.36)');
kgg.addColorStop(1, 'rgba(6, 28, 34, 0)');
kgx.fillStyle = kgg; kgx.fillRect(0, 0, 32, 32);
const kusGolgeMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(kusGolgeCv), transparent: true, depthWrite: false });
const kusGeo = new THREE.PlaneGeometry(7.2, 7.2);
kusGeo.rotateX(-Math.PI / 2);
const kusGolgeGeo = new THREE.PlaneGeometry(6.5, 6.5);
kusGolgeGeo.rotateX(-Math.PI / 2);

const kusSuruleri = [];
for (let s = 0; s < 4; s++) {
  const aci = (s * 1.45) + 0.4;
  const suru = {
    x: (Math.random() - 0.5) * 900,
    z: (Math.random() - 0.5) * 900,
    aci,
    hiz: 34 + s * 5,
    donusFaz: Math.random() * Math.PI * 2,
    kuslar: []
  };
  const adet = 4 + (s % 3);
  for (let k = 0; k < adet; k++) {
    const pal = kusPaletler[(s + k) % kusPaletler.length];
    const mat = new THREE.MeshBasicMaterial({ map: pal[0], transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(kusGeo, mat);
    mesh.renderOrder = 15;
    S.add(mesh);
    const golge = new THREE.Mesh(kusGolgeGeo, kusGolgeMat);
    golge.renderOrder = 2;
    S.add(golge);
    const sira = Math.ceil(k / 2);
    const yan = (k % 2 === 0 ? 1 : -1) * sira * 7.5;
    const arka = -sira * 6.5;
    suru.kuslar.push({ mesh, golge, mat, pal, yan, arka, faz: Math.random() * Math.PI * 2, yuk: 46 + (k % 3) * 4 });
  }
  kusSuruleri.push(suru);
}

// Liman üstünde sürekli döngü halinde süzülen renkli papağan sürüsü!
const limanKuslar = [];
for (let k = 0; k < 5; k++) {
  const pal = kusPaletler[k % kusPaletler.length];
  const mat = new THREE.MeshBasicMaterial({ map: pal[0], transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(kusGeo, mat);
  mesh.renderOrder = 15;
  S.add(mesh);
  const golge = new THREE.Mesh(kusGolgeGeo, kusGolgeMat);
  golge.renderOrder = 2;
  S.add(golge);
  limanKuslar.push({
    mesh, golge, mat, pal,
    aci0: (k / 5) * Math.PI * 2,
    rX: 85 + (k % 3) * 32,
    rZ: 58 + (k % 2) * 28,
    hiz: 0.34 + (k % 2) * 0.08,
    faz: Math.random() * Math.PI * 2,
    yuk: 38 + (k % 3) * 5
  });
}

// --- 5) PROSEDÜREL WEB AUDIO AMAZON SES MOTORU (Kısık Yağmur + Yaprak Rüzgârı + 5 Çeşit Hayvan + Sert Yıldırım!) ---
let sesCtx = null, sesAcik = false, yagmurGain = null, yaprakGain = null, kusSesTimer = 2.8;
const btnSesToggle = document.getElementById('btn-ses-toggle');

function gurultuBufferYap(ctx, sureSn, tip = 'pink') {
  const n = Math.floor(ctx.sampleRate * sureSn);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (tip === 'brown') {
      last = (last + 0.024 * w) / 1.024;
      d[i] = last * 3.4;
    } else {
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.08) * 0.50;
    }
  }
  return buf;
}

function amazonSesiBaslat() {
  if (sesCtx) {
    if (sesCtx.state === 'suspended') sesCtx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  sesCtx = new AC();

  // 1) Çok hafif, yormayan yumuşak yağmur mırıltısı (keskin white noise yok!)
  const ySrc = sesCtx.createBufferSource();
  ySrc.buffer = gurultuBufferYap(sesCtx, 5.0, 'pink');
  ySrc.loop = true;
  const yLp = sesCtx.createBiquadFilter();
  yLp.type = 'lowpass'; yLp.frequency.value = 720; yLp.Q.value = 0.5;
  yagmurGain = sesCtx.createGain();
  yagmurGain.gain.value = 0.0;
  ySrc.connect(yLp); yLp.connect(yagmurGain); yagmurGain.connect(sesCtx.destination);
  ySrc.start();

  // 2) Palmiye ve yağmur ormanı yaprak hışırtısı (yavaş nefes alan LFO rüzgâr dalgası!)
  const oSrc = sesCtx.createBufferSource();
  oSrc.buffer = gurultuBufferYap(sesCtx, 6.0, 'pink');
  oSrc.loop = true;
  const oFilt = sesCtx.createBiquadFilter();
  oFilt.type = 'bandpass'; oFilt.frequency.value = 540; oFilt.Q.value = 1.4;
  // Rüzgâr dalgası LFO (yaprakların aralıklı hışırdaması)
  const lfo = sesCtx.createOscillator();
  lfo.frequency.value = 0.16;
  const lfoG = sesCtx.createGain();
  lfoG.gain.value = 260;
  lfo.connect(lfoG); lfoG.connect(oFilt.frequency);
  lfo.start();
  yaprakGain = sesCtx.createGain();
  yaprakGain.gain.value = 0.0;
  oSrc.connect(oFilt); oFilt.connect(yaprakGain); yaprakGain.connect(sesCtx.destination);
  oSrc.start();
}

function gokGurultusuCal(siddet = 0.8, sert = false) {
  if (!sesAcik || !sesCtx) return;
  const simdi = sesCtx.currentTime;

  // 1) Göğüs titreten derin sub-bass şimşek vuruşu (gerçek gök gürültüsü ağırlığı!)
  const sub = sesCtx.createOscillator();
  const subG = sesCtx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(sert ? 78 : 58, simdi);
  sub.frequency.exponentialRampToValueAtTime(24, simdi + (sert ? 1.5 : 1.1));
  subG.gain.setValueAtTime(0.001, simdi);
  subG.gain.linearRampToValueAtTime((sert ? 0.36 : 0.18) * siddet, simdi + 0.035);
  subG.gain.exponentialRampToValueAtTime(0.001, simdi + (sert ? 1.6 : 1.2));
  sub.connect(subG); subG.connect(sesCtx.destination);
  sub.start(simdi); sub.stop(simdi + 1.65);

  // 2) Sert yıldırımda anlık keskin gökyüzü yırtılması / kırbaç çatlaması
  if (sert) {
    const catSrc = sesCtx.createBufferSource();
    catSrc.buffer = gurultuBufferYap(sesCtx, 0.45, 'pink');
    const hp = sesCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320;
    const lp = sesCtx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, simdi);
    lp.frequency.exponentialRampToValueAtTime(380, simdi + 0.38);
    const catG = sesCtx.createGain();
    catG.gain.setValueAtTime(0.001, simdi);
    catG.gain.linearRampToValueAtTime(0.42 * siddet, simdi + 0.012);
    catG.gain.exponentialRampToValueAtTime(0.05 * siddet, simdi + 0.11);
    catG.gain.linearRampToValueAtTime(0.26 * siddet, simdi + 0.16);
    catG.gain.exponentialRampToValueAtTime(0.001, simdi + 0.42);
    catSrc.connect(hp); hp.connect(lp); lp.connect(catG); catG.connect(sesCtx.destination);
    catSrc.start(simdi); catSrc.stop(simdi + 0.45);
  }

  // 3) Dalga dalga yuvarlanan çok-yankılı derin gök gürültüsü
  const sure = sert ? 4.4 : 3.2;
  const src = sesCtx.createBufferSource();
  src.buffer = gurultuBufferYap(sesCtx, sure, 'brown');
  const lp = sesCtx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(sert ? 240 : 150, simdi);
  lp.frequency.exponentialRampToValueAtTime(42, simdi + sure - 0.2);
  const g = sesCtx.createGain();
  g.gain.setValueAtTime(0.001, simdi);
  g.gain.linearRampToValueAtTime((sert ? 0.48 : 0.24) * siddet, simdi + 0.06);
  g.gain.exponentialRampToValueAtTime((sert ? 0.16 : 0.09) * siddet, simdi + 0.75);
  g.gain.linearRampToValueAtTime((sert ? 0.28 : 0.13) * siddet, simdi + 1.25);
  g.gain.exponentialRampToValueAtTime(0.001, simdi + sure - 0.1);
  src.connect(lp); lp.connect(g); g.connect(sesCtx.destination);
  src.start(simdi); src.stop(simdi + sure);
}

// Organik "şıp-pıt-plop" tekil yağmur damlası sentezi (su damlası kabarcığı + yaprak pıtırtısı!)
function damlaSesiCal(yogunluk = 0.5) {
  if (!sesAcik || !sesCtx) return;
  const simdi = sesCtx.currentTime;
  const suDamlasi = Math.random() < 0.62;
  const osc = sesCtx.createOscillator();
  const g = sesCtx.createGain();
  if (suDamlasi) {
    // Gerçekçi su damlası "şıp / plop" (hızlı yükselen minik baloncuk frekansı)
    const f0 = 780 + Math.random() * 1150;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, simdi);
    osc.frequency.exponentialRampToValueAtTime(f0 * (1.75 + Math.random() * 0.55), simdi + 0.022);
    const vol = (0.009 + Math.random() * 0.015) * (0.7 + yogunluk * 0.6);
    g.gain.setValueAtTime(0.0002, simdi);
    g.gain.linearRampToValueAtTime(vol, simdi + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0002, simdi + 0.028);
    osc.connect(g); g.connect(sesCtx.destination);
    osc.start(simdi); osc.stop(simdi + 0.032);
  } else {
    // Palmiye yaprağına düşen yumuşak "pıt" vuruşu
    const f0 = 1600 + Math.random() * 1400;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f0, simdi);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.42, simdi + 0.014);
    const vol = (0.006 + Math.random() * 0.010) * (0.7 + yogunluk * 0.6);
    g.gain.setValueAtTime(0.0002, simdi);
    g.gain.linearRampToValueAtTime(vol, simdi + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0002, simdi + 0.016);
    osc.connect(g); g.connect(sesCtx.destination);
    osc.start(simdi); osc.stop(simdi + 0.020);
  }
}

// 10 FARKLI AMAZON HAYVANI SESİ (7 Farklı Kuş + 1 Ağaç Kurbağası + Nadir Jaguar + Nadir Uluyan Maymun!)
function amazonHayvanSesiCal() {
  if (!sesAcik || !sesCtx) return;
  const simdi = sesCtx.currentTime;
  const r = Math.random();
  // %82 -> 7 farklı kuş + ağaç kurbağası | %9 -> nadir jaguar | %9 -> nadir maymun
  let tip;
  if (r < 0.82) tip = Math.floor(Math.random() * 8); // 0..7
  else if (r < 0.91) tip = 8; // Jaguar
  else tip = 9; // Uluyan Maymun

  if (tip === 0) {
    // 1) Kızıl Ara Papağanı Çift Çağrısı
    for (let k = 0; k < 2; k++) {
      const t0 = simdi + k * 0.24;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sawtooth';
      const bp = sesCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1520; bp.Q.value = 2.5;
      const baz = 960 + Math.random() * 340;
      osc.frequency.setValueAtTime(baz, t0);
      osc.frequency.exponentialRampToValueAtTime(baz * 1.42, t0 + 0.08);
      osc.frequency.exponentialRampToValueAtTime(baz * 0.72, t0 + 0.19);
      g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.022, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.20);
      osc.connect(bp); bp.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.21);
    }
  } else if (tip === 1) {
    // 2) Amazon Flüt Kuşu (Uirapuru — kısa ve temiz 3 notalı orman ıslığı)
    [1720, 1460, 1210].forEach((f, i) => {
      const t0 = simdi + i * 0.11;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.91, t0 + 0.11);
      g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.017, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.125);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.135);
    });
  } else if (tip === 2) {
    // 3) Tukan Hızlı Ahşap Trili
    for (let k = 0; k < 5; k++) {
      const t0 = simdi + k * 0.062;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(820 + k * 90, t0); osc.frequency.exponentialRampToValueAtTime(600 + k * 65, t0 + 0.048);
      g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.018, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.055);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.06);
    }
  } else if (tip === 3) {
    // 4) Parlak Çalı Kuşu / Sinekkuşu 4'lü Cıvıltısı
    [2450, 2950, 2600, 3250].forEach((f, i) => {
      const t0 = simdi + i * 0.075;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 1.18, t0 + 0.055);
      g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.013, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.065);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.07);
    });
  } else if (tip === 4) {
    // 5) Tropikal Yalıçapkını / Orman Ağaçkakanı (kısa, keskin 3'lü "çik-çik-çik" cıvıltısı)
    [2280, 2540, 2120].forEach((f, i) => {
      const t0 = simdi + i * 0.068;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'triangle';
      const bp = sesCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2350; bp.Q.value = 2.4;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, t0 + 0.042);
      g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.016, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.048);
      osc.connect(bp); bp.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + 0.055);
    });
  } else if (tip === 5) {
    // 6) Tropikal İspinoz Neşeli Melodisi
    [[1900, 0, 0.09], [2350, 0.10, 0.08], [2100, 0.19, 0.12], [2650, 0.32, 0.11]].forEach(([f, dt0, dur]) => {
      const t0 = simdi + dt0;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.92, t0 + dur);
      g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.015, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.01);
    });
  } else if (tip === 6) {
    // 7) Yağmur Ormanı Guguk Kuşu (boğuk "gu-guk")
    [[720, 0, 0.14], [580, 0.22, 0.18]].forEach(([f, dt0, dur]) => {
      const t0 = simdi + dt0;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.95, t0 + dur);
      g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.020, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    });
  } else if (tip === 7) {
    // 8) Tropikal Ağaç Kurbağası ("Ko-ki!")
    [[1420, 0, 0.08], [2180, 0.11, 0.11]].forEach(([f, dt0, dur]) => {
      const t0 = simdi + dt0;
      const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + dur);
      g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.016, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
      osc.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    });
  } else if (tip === 8) {
    // 9) NADİR: Uzak Amazon Jaguarı Çift Hırıltısı (derin gırtlaktan kükreme!)
    for (let k = 0; k < 2; k++) {
      const t0 = simdi + k * 0.42;
      const osc = sesCtx.createOscillator(), nSrc = sesCtx.createBufferSource();
      nSrc.buffer = gurultuBufferYap(sesCtx, 0.36, 'brown');
      const lp = sesCtx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 185; lp.Q.value = 1.8;
      const g = sesCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(94 - k * 10, t0);
      osc.frequency.exponentialRampToValueAtTime(52, t0 + 0.34);
      g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.055, t0 + 0.07); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.35);
      osc.connect(lp); nSrc.connect(lp); lp.connect(g); g.connect(sesCtx.destination);
      osc.start(t0); nSrc.start(t0); osc.stop(t0 + 0.36); nSrc.stop(t0 + 0.36);
    }
  } else {
    // 10) NADİR: Uzak Uluyan Maymun (Howler Monkey)
    const osc = sesCtx.createOscillator(), lfo = sesCtx.createOscillator(), lfoG = sesCtx.createGain();
    const lp = sesCtx.createBiquadFilter(), g = sesCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(162, simdi);
    osc.frequency.linearRampToValueAtTime(210, simdi + 0.45);
    osc.frequency.linearRampToValueAtTime(138, simdi + 1.30);
    lfo.frequency.value = 18; lfoG.gain.value = 13;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    lp.type = 'bandpass'; lp.frequency.value = 330; lp.Q.value = 2.2;
    g.gain.setValueAtTime(0.0005, simdi); g.gain.linearRampToValueAtTime(0.030, simdi + 0.32); g.gain.exponentialRampToValueAtTime(0.0005, simdi + 1.40);
    osc.connect(lp); lp.connect(g); g.connect(sesCtx.destination);
    osc.start(simdi); lfo.start(simdi); osc.stop(simdi + 1.45); lfo.stop(simdi + 1.45);
  }
}

function sesDurumGuncelle() {
  if (!btnSesToggle) return;
  btnSesToggle.textContent = sesAcik ? '🔊 Amazon Sesi: Açık' : '🔇 Amazon Sesi: Kapalı';
  btnSesToggle.style.borderColor = sesAcik ? '#5fe08c' : '#ffb84d';
}
if (btnSesToggle) {
  btnSesToggle.onclick = () => {
    sesAcik = !sesAcik;
    if (sesAcik) amazonSesiBaslat();
    sesDurumGuncelle();
  };
}
window.addEventListener('pointerdown', () => {
  if (!sesCtx && !sesAcik) {
    sesAcik = true;
    amazonSesiBaslat();
    sesDurumGuncelle();
  }
}, { once: true });

let gurultuGecikme = -1;
let gurultuSiddet = 0.7;
let bulutKararma = 0;
let damlaSesTimer = 0.08;

function amazonHavaGuncelle(dt, t, odakX, odakZ) {
  // Çok kısık arka plan mırıltısı + gerçek "şıp-şıp" yağmur damlaları + yaprak rüzgârı + 10 hayvan sesi
  if (sesCtx && yagmurGain && yaprakGain) {
    const hedefYagmurSes = sesAcik ? (yagmurMod === 'saganak' ? 0.022 : (yagmurMod === 'hafif' ? 0.009 : 0.0)) : 0.0;
    const hedefYaprakSes = sesAcik ? (yagmurMod === 'saganak' ? 0.036 : 0.032) : 0.0;
    yagmurGain.gain.setTargetAtTime(hedefYagmurSes, sesCtx.currentTime, 0.3);
    yaprakGain.gain.setTargetAtTime(hedefYaprakSes, sesCtx.currentTime, 0.35);
    if (sesAcik) {
      // Gerçekçi tekil "şıp / pıt / plop" yağmur damlası sesleri
      if (yagmurMod !== 'gunes') {
        damlaSesTimer -= dt;
        if (damlaSesTimer <= 0) {
          damlaSesiCal(yagmurMod === 'saganak' ? 1.0 : 0.55);
          damlaSesTimer = (yagmurMod === 'saganak' ? 0.045 : 0.095) + Math.random() * (yagmurMod === 'saganak' ? 0.065 : 0.14);
        }
      }
      kusSesTimer -= dt;
      if (kusSesTimer <= 0) {
        amazonHayvanSesiCal();
        kusSesTimer = 2.6 + Math.random() * 4.2;
      }
      if (gurultuGecikme > 0) {
        gurultuGecikme -= dt;
        if (gurultuGecikme <= 0) {
          gokGurultusuCal(gurultuSiddet, simsekSertMi);
          gurultuGecikme = -1;
        }
      }
    }
  }

  // 1) Haritada gezen renkli papağan sürüleri
  for (let s = 0; s < kusSuruleri.length; s++) {
    const sr = kusSuruleri[s];
    sr.aci += Math.sin(t * 0.25 + sr.donusFaz) * 0.14 * dt;
    sr.x += Math.cos(sr.aci) * sr.hiz * dt;
    sr.z -= Math.sin(sr.aci) * sr.hiz * dt;
    if (sr.x > 690) sr.x = -690; else if (sr.x < -690) sr.x = 690;
    if (sr.z > 690) sr.z = -690; else if (sr.z < -690) sr.z = 690;

    const fx = Math.cos(sr.aci), fz = -Math.sin(sr.aci);
    const rx = -fz, rz = fx;
    for (let k = 0; k < sr.kuslar.length; k++) {
      const b = sr.kuslar[k];
      const bx = sr.x + fx * b.arka + rx * b.yan;
      const bz = sr.z + fz * b.arka + rz * b.yan;
      const hedefTex = Math.sin(t * 11.5 + b.faz) > 0 ? b.pal[0] : b.pal[1];
      if (b.mat.map !== hedefTex) b.mat.map = hedefTex;
      b.mesh.position.set(bx, b.yuk + Math.sin(t * 3.0 + b.faz) * 1.8, bz);
      b.mesh.rotation.y = sr.aci - Math.PI * 0.5;
      b.golge.position.set(bx + 12, 0.55, bz + 12);
    }
  }

  // 2) Ana Liman (Başkent Tersanesi) üstünde döngü halinde süzülen renkli papağanlar!
  const liman = yerlesim[0] || { x: -192, z: -421 };
  for (let k = 0; k < limanKuslar.length; k++) {
    const b = limanKuslar[k];
    const ang = b.aci0 + t * b.hiz;
    const bx = liman.x + Math.cos(ang) * b.rX;
    const bz = liman.z + Math.sin(ang) * b.rZ;
    const vx = -Math.sin(ang) * b.rX;
    const vz =  Math.cos(ang) * b.rZ;
    const ucusAci = Math.atan2(-vz, vx);
    const hedefTex = Math.sin(t * 12.0 + b.faz) > 0 ? b.pal[0] : b.pal[1];
    if (b.mat.map !== hedefTex) b.mat.map = hedefTex;
    b.mesh.position.set(bx, b.yuk + Math.sin(t * 2.6 + b.faz) * 2.2, bz);
    b.mesh.rotation.y = ucusAci - Math.PI * 0.5;
    b.golge.position.set(bx + 10, 0.55, bz + 10);
  }

  const hedefYogunluk = yagmurMod === 'saganak' ? 1.0 : (yagmurMod === 'hafif' ? 0.48 : 0.0);
  bulutMat.uniforms.uYogunluk.value += (hedefYogunluk - bulutMat.uniforms.uYogunluk.value) * Math.min(1, dt * 2.5);
  const yog = bulutMat.uniforms.uYogunluk.value;
  bulutMat.uniforms.uT.value = t;
  bulutMesh.position.set(odakX, 34, odakZ);

  const aktifMi = yog > 0.02;
  yagmurHat.visible = aktifMi;
  halkaMesh.visible = aktifMi;
  bulutMesh.visible = aktifMi;
  if (!aktifMi) return;

  // Büyük şimşek vurunca siyah fırtına bulutları yoğunlaşır ve ~7 sn boyunca yavaşça açılır
  bulutKararma = Math.max(0, bulutKararma - dt * 0.14);
  bulutMat.uniforms.uKararma.value = bulutKararma;

  // Daha sert & dramatik şimşek — gök gürültüsü anında (gecikmesiz) vurur!
  simsekTimer -= dt;
  if (simsekTimer <= 0) {
    simsekSertMi = Math.random() < (yagmurMod === 'saganak' ? 0.58 : 0.42);
    simsekParilti = simsekSertMi ? 1.4 : (yagmurMod === 'saganak' ? 0.95 : 0.72);
    simsekIkinci = simsekSertMi ? 0.13 : 0.18;
    if (simsekSertMi) bulutKararma = 1.0; // Büyük şimşek sonrası siyah bulutlar belirgin artar!
    gurultuSiddet = simsekSertMi ? 1.0 : (yagmurMod === 'saganak' ? 0.85 : 0.62);
    gurultuGecikme = simsekSertMi ? 0.03 : 0.22; // Anında senkron ses!
    simsekTimer = (yagmurMod === 'saganak' ? 5.0 : 8.0) + Math.random() * 5.5;
  }
  if (simsekIkinci > 0) {
    simsekIkinci -= dt;
    if (simsekIkinci <= 0) simsekParilti = Math.max(simsekParilti, simsekSertMi ? 1.25 : 0.65);
  }
  simsekParilti = Math.max(0, simsekParilti - dt * (simsekSertMi ? 4.2 : 3.2));
  bulutMat.uniforms.uSimsek.value = simsekParilti;

  // Hafif, zarif eğik yağmur çizgileri (Zero-GC)
  const yayilim = Math.min(920, 360 * zoom);
  const cizgiBoy = yagmurMod === 'saganak' ? 13.0 : 8.5;
  const ruzgarX = yagmurMod === 'saganak' ? -2.6 : -1.3;
  const ruzgarZ = yagmurMod === 'saganak' ? -1.7 : -0.8;
  const aktifAdet = yagmurMod === 'saganak' ? 680 : 310;
  yagmurGeo.setDrawRange(0, aktifAdet * 2);
  yagmurMat.opacity = (yagmurMod === 'saganak' ? 0.32 : 0.20) * Math.min(1, yog * 1.5);

  const arr = yagmurGeo.attributes.position.array;
  for (let i = 0; i < aktifAdet; i++) {
    const i6 = i * 6;
    const dy = yagmurHiz[i] * (yagmurMod === 'saganak' ? 1.18 : 0.88) * dt;
    let x = arr[i6] + ruzgarX * dt * 13;
    let y = arr[i6 + 1] - dy;
    let z = arr[i6 + 2] + ruzgarZ * dt * 13;
    if (y < 1 || Math.abs(x - odakX) > yayilim * 0.55 || Math.abs(z - odakZ) > yayilim * 0.55) {
      x = odakX + (Math.random() - 0.5) * yayilim;
      y = 140 + Math.random() * 60;
      z = odakZ + (Math.random() - 0.5) * yayilim;
    }
    arr[i6] = x; arr[i6 + 1] = y; arr[i6 + 2] = z;
    arr[i6 + 3] = x + ruzgarX; arr[i6 + 4] = y - cizgiBoy; arr[i6 + 5] = z + ruzgarZ;
  }
  yagmurGeo.attributes.position.needsUpdate = true;

  // Denize düşen yağmur damlalarının su üstünde genişleyip sönen gerçekçi halkaları!
  halkaMat.opacity = (yagmurMod === 'saganak' ? 0.36 : 0.26) * Math.min(1, yog * 1.4);
  const halkaYayilim = Math.min(820, 310 * zoom);
  for (let i = 0; i < HALKA_SAYI; i++) {
    const d = halkaData[i];
    d.t += dt * d.hiz * (yagmurMod === 'saganak' ? 1.35 : 0.95);
    if (d.t >= 1.0) {
      d.t = 0;
      const hx = odakX + (Math.random() - 0.5) * halkaYayilim;
      const hz = odakZ + (Math.random() - 0.5) * halkaYayilim;
      d.aktif = !karaMi(hx, hz, 3);
      d.x = hx; d.z = hz;
    }
    if (!d.aktif) {
      _hScale.set(0.001, 0.001, 0.001);
      _hPos.set(0, -50, 0);
    } else {
      // Halka düşerken büyür, sonlara doğru incelip kaybolur
      const r = 0.8 + Math.sin(d.t * Math.PI * 0.5) * d.maxR;
      const ince = Math.max(0.01, 1.0 - d.t);
      _hScale.set(r, 1, r * (0.85 + ince * 0.15));
      _hPos.set(d.x, 0.45 + (1 - ince) * 0.05, d.z);
      if (d.t > 0.88) _hScale.multiplyScalar((1.0 - d.t) / 0.12);
    }
    _hMat.compose(_hPos, _hQuat, _hScale);
    halkaMesh.setMatrixAt(i, _hMat);
  }
  halkaMesh.instanceMatrix.needsUpdate = true;
}

// --- GERÇEK 3D Elit Gemi ---
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
govdeBoyaUygula(elitModel.boya);

function floatUygula() {
  yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
}
floatUygula();
yelkenGorselleriHazir(floatUygula);

const gemiDurum = {
  x: -140, z: -255, h: -Math.PI * 0.45, spd: 0, hp: 560, dead: 0,
  gemiOlcek: elitModel.olcek || 1.22, hedefX: null, hedefZ: null
};

// --- Kontroller (Sol Tık Sürükle = Ada Taşı · Sağ Tık = Gemi Hareket) ---
const tus = {};
window.addEventListener('keydown', (e) => {
  if (document.activeElement && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'SELECT')) return;
  tus[e.code] = true;
  if (e.key === 'h' || e.key === 'H') panelToggle();
  if (e.key === 'g' || e.key === 'G') galeriToggle();
  if (e.key === 'Escape') galeriToggle(false);
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

let zoom = 1.0; // Canlı oyunla birebir 1:1 kamera uzaklığı (270m)!
R.domElement.addEventListener('wheel', (e) => {
  zoom = Math.max(0.55, Math.min(4.8, zoom + e.deltaY * 0.0012));
}, { passive: true });

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tikNokta = new THREE.Vector3();

function ekranToSu(clientX, clientY) {
  ndc.x = (clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, K);
  return raycaster.ray.intersectPlane(suDuzlem, tikNokta) ? { x: tikNokta.x, z: tikNokta.z } : null;
}

let suruklenenYuva = -1;
let surukOffsetX = 0, surukOffsetZ = 0;

let rotaSonHedef = null;
let takilmaSure = 0;
R.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
R.domElement.addEventListener('mousedown', (e) => {
  const p = ekranToSu(e.clientX, e.clientY);
  if (!p) return;
  if (e.button === 2) {
    rotaSonHedef = [p.x, p.z];
    takilmaSure = 0;
    aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, p.x, p.z);
    if (aktifRota.length) {
      gemiDurum.hedefX = aktifRota[0][0];
      gemiDurum.hedefZ = aktifRota[0][1];
    }
    rotaCizgiGuncelle();
    return;
  }
  if (e.button === 0) {
    const idx = tiklananAdaBul(p.x, p.z);
    if (idx >= 0) {
      seciliYuva = idx;
      suruklenenYuva = idx;
      surukOffsetX = yerlesim[idx].x - p.x;
      surukOffsetZ = yerlesim[idx].z - p.z;
      R.domElement.style.cursor = 'grabbing';
      secimHalkasiGuncelle();
      yuvaButonlariCiz();
      seciliPanelGuncelle();
    }
  }
});

window.addEventListener('mousemove', (e) => {
  if (suruklenenYuva < 0) return;
  const p = ekranToSu(e.clientX, e.clientY);
  if (!p) return;
  yerlesim[suruklenenYuva].x = Math.round(Math.max(-560, Math.min(560, p.x + surukOffsetX)));
  yerlesim[suruklenenYuva].z = Math.round(Math.max(-560, Math.min(560, p.z + surukOffsetZ)));
  adaPozisyonGuncelle(suruklenenYuva);
  seciliPanelGuncelle();
});

window.addEventListener('mouseup', () => {
  if (suruklenenYuva >= 0) {
    suruklenenYuva = -1;
    R.domElement.style.cursor = 'default';
  }
});

// --- Miniharita ---
const miniCv = document.getElementById('minimap');
const mctx = miniCv.getContext('2d');
miniCv.addEventListener('click', (e) => {
  const rect = miniCv.getBoundingClientRect();
  const wx = ((e.clientX - rect.left) / rect.width - 0.5) * HARITA_YARICAP * 2;
  const wz = ((e.clientY - rect.top) / rect.height - 0.5) * HARITA_YARICAP * 2;
  gemiDurum.x = Math.max(-560, Math.min(560, wx));
  gemiDurum.z = Math.max(-560, Math.min(560, wz));
  gemiDurum.hedefX = null;
  gemiDurum.spd = 0;
});

function minimapCiz() {
  const W = miniCv.width, H = miniCv.height;
  const mapX = (x) => ((x + HARITA_YARICAP) / (HARITA_YARICAP * 2)) * W;
  const mapY = (z) => ((z + HARITA_YARICAP) / (HARITA_YARICAP * 2)) * H;

  mctx.fillStyle = '#0a5264';
  mctx.fillRect(0, 0, W, H);
  mctx.strokeStyle = 'rgba(244, 214, 140, 0.35)';
  mctx.lineWidth = 1.5;
  mctx.strokeRect(4, 4, W - 8, H - 8);

  for (let i = 0; i < aktifAdalar.length; i++) {
    if (yerlesim[i]?.gizli) continue;
    const A = aktifAdalar[i];
    const cx = mapX(A.x), cy = mapY(A.z);
    const rx = (A.en / (HARITA_YARICAP * 2)) * W * 0.45;
    const ry = (A.boy / (HARITA_YARICAP * 2)) * H * 0.45;

    mctx.fillStyle = i === 0 ? '#f5cf6e' : '#65c97a';
    mctx.beginPath();
    mctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mctx.fill();

    if (i === seciliYuva) {
      mctx.strokeStyle = '#ffffff';
      mctx.lineWidth = 2;
      mctx.stroke();
    }
  }

  if (aktifRota.length) {
    mctx.strokeStyle = 'rgba(255, 223, 120, 0.85)';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.moveTo(mapX(gemiDurum.x), mapY(gemiDurum.z));
    for (const [rx, rz] of aktifRota) mctx.lineTo(mapX(rx), mapY(rz));
    mctx.stroke();
  }

  const sx = mapX(gemiDurum.x), sy = mapY(gemiDurum.z);
  mctx.save();
  mctx.translate(sx, sy);
  mctx.rotate(-gemiDurum.h + Math.PI * 0.5);
  mctx.fillStyle = '#ffdf78';
  mctx.beginPath();
  mctx.moveTo(0, -6); mctx.lineTo(-4, 5); mctx.lineTo(4, 5); mctx.closePath();
  mctx.fill();
  mctx.restore();
}

// --- UI, Yuva Seçici, JSON Çıktısı & Galeri ---
const panelEl = document.getElementById('panel');
const panelAcBtn = document.getElementById('panel-ac');
const grpYuva = document.getElementById('grp-yuva');
const selGorsel = document.getElementById('sel-ada-gorsel');
const rGenislik = document.getElementById('r-genislik');
const vGenislik = document.getElementById('v-genislik');
const vKonum = document.getElementById('v-konum');
const seciliEtiket = document.getElementById('secili-etiket');
const jsonCikti = document.getElementById('json-cikti');
const galeriModal = document.getElementById('galeri-modal');
const galeriIzgara = document.getElementById('galeri-izgara');

Object.values(KATALOG_4K).forEach(k => {
  const opt = document.createElement('option');
  opt.value = k.id;
  opt.textContent = `${k.ad} (${k.en}×${k.boy})`;
  selGorsel.appendChild(opt);
});

function yuvaButonlariCiz() {
  grpYuva.innerHTML = '';
  const psEl = document.getElementById('parca-sayi');
  if (psEl) psEl.textContent = `${yerlesim.length} Parça`;
  yerlesim.forEach((cfg, idx) => {
    const k = KATALOG_4K[cfg.gorselId];
    const b = document.createElement('button');
    b.className = 'btn' + (idx === seciliYuva ? ' aktif' : '');
    b.style.opacity = cfg.gizli ? '0.45' : '1';
    b.textContent = `${cfg.gizli ? '🚫 ' : ''}${idx + 1}. ${k.ad.slice(0, 19)}`;
    b.onclick = () => {
      seciliYuva = idx;
      secimHalkasiGuncelle();
      yuvaButonlariCiz();
      seciliPanelGuncelle();
      if (!kameraSabit) {
        gemiDurum.x = Math.max(-520, Math.min(520, cfg.x));
        gemiDurum.z = Math.max(-520, Math.min(520, cfg.z + 150));
        gemiDurum.hedefX = null;
        gemiDurum.spd = 0;
      }
    };
    grpYuva.appendChild(b);
  });
}

function seciliPanelGuncelle() {
  const cfg = yerlesim[seciliYuva];
  if (!cfg) return;
  seciliEtiket.textContent = `Yuva ${seciliYuva + 1}`;
  selGorsel.value = cfg.gorselId;
  rGenislik.value = cfg.genislik;
  vGenislik.textContent = `${cfg.genislik} m`;
  vKonum.textContent = `(${cfg.x}, ${cfg.z})`;
}

function jsonUret() {
  return JSON.stringify({
    haritaId: 'unutulmuslar',
    yaricap: HARITA_YARICAP,
    doygunluk: DOYGUNLUK,
    adalar: yerlesim.filter(cfg => !cfg.gizli).map((cfg, i) => {
      const k = KATALOG_4K[cfg.gorselId];
      return {
        yuva: i + 1,
        rol: cfg.rol,
        id: k.id,
        ad: k.ad,
        dosya: k.dosya,
        en: k.en,
        boy: k.boy,
        genislik: cfg.genislik,
        x: cfg.x,
        z: cfg.z,
        ayna: !!cfg.ayna
      };
    })
  }, null, 2);
}

function jsonGuncelle() {
  jsonCikti.value = jsonUret();
  yerlesimKaydet();
}

selGorsel.onchange = () => {
  yerlesim[seciliYuva].gorselId = selGorsel.value;
  sahneyiKur();
};
rGenislik.oninput = () => {
  yerlesim[seciliYuva].genislik = Number(rGenislik.value);
  vGenislik.textContent = `${yerlesim[seciliYuva].genislik} m`;
  adaPozisyonGuncelle(seciliYuva);
};
document.getElementById('btn-parca-ekle').onclick = () => {
  const gx = kameraSabit ? 0 : Math.round(gemiDurum.x);
  const gz = kameraSabit ? 0 : Math.round(Math.max(-540, gemiDurum.z - 120));
  yerlesim.push({ yuva: yerlesim.length, rol: 'parca', gorselId: selGorsel.value || 'lego_kafatasi', genislik: 320, x: gx, z: gz, ayna: false, gizli: false });
  seciliYuva = yerlesim.length - 1;
  sahneyiKur();
};
document.getElementById('btn-cogalt').onclick = () => {
  const cfg = yerlesim[seciliYuva];
  if (!cfg) return;
  yerlesim.push({ ...cfg, yuva: yerlesim.length, x: Math.min(540, cfg.x + 120), z: Math.min(540, cfg.z + 40) });
  seciliYuva = yerlesim.length - 1;
  sahneyiKur();
};
document.getElementById('btn-sil').onclick = () => {
  if (!yerlesim.length) return;
  yerlesim.splice(seciliYuva, 1);
  seciliYuva = Math.max(0, Math.min(seciliYuva, yerlesim.length - 1));
  sahneyiKur();
};
document.getElementById('btn-bosalt').onclick = () => {
  yerlesim = [];
  seciliYuva = 0;
  sahneyiKur();
};
document.getElementById('btn-one').onclick = () => {
  if (seciliYuva < yerlesim.length - 1) {
    const t = yerlesim[seciliYuva]; yerlesim[seciliYuva] = yerlesim[seciliYuva + 1]; yerlesim[seciliYuva + 1] = t;
    seciliYuva++;
    sahneyiKur();
  }
};
document.getElementById('btn-arkaya').onclick = () => {
  if (seciliYuva > 0) {
    const t = yerlesim[seciliYuva]; yerlesim[seciliYuva] = yerlesim[seciliYuva - 1]; yerlesim[seciliYuva - 1] = t;
    seciliYuva--;
    sahneyiKur();
  }
};
document.getElementById('btn-aynala').onclick = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].ayna = !yerlesim[seciliYuva].ayna;
  adaPozisyonGuncelle(seciliYuva);
};
document.getElementById('btn-gizle').onclick = () => {
  if (!yerlesim[seciliYuva]) return;
  yerlesim[seciliYuva].gizli = !yerlesim[seciliYuva].gizli;
  adaPozisyonGuncelle(seciliYuva);
  yuvaButonlariCiz();
};
document.getElementById('btn-sifirla').onclick = () => {
  try { localStorage.removeItem(KAYIT_ANAHTAR); } catch {}
  yerlesim = VARSAYILAN_YERLESIM.map(o => ({ ...o }));
  seciliYuva = 0;
  sahneyiKur();
};

const btnKopyala = document.getElementById('btn-json-kopyala');
btnKopyala.onclick = async () => {
  const txt = jsonUret();
  jsonCikti.value = txt;
  try {
    await navigator.clipboard.writeText(txt);
    btnKopyala.textContent = '✅ JSON Panoya Kopyalandı!';
    setTimeout(() => { btnKopyala.textContent = '📋 JSON Kodunu Kopyala'; }, 1800);
  } catch {
    jsonCikti.select();
    document.execCommand('copy');
    btnKopyala.textContent = '✅ Seçildi / Kopyalandı!';
    setTimeout(() => { btnKopyala.textContent = '📋 JSON Kodunu Kopyala'; }, 1800);
  }
};

function panelToggle() {
  const gizli = panelEl.classList.toggle('gizli');
  panelAcBtn.classList.toggle('goster', gizli);
}
document.getElementById('panel-kapat').onclick = panelToggle;
panelAcBtn.onclick = panelToggle;

const btnKameraSabitle = document.getElementById('btn-kamera-sabitle');
function kameraModGuncelle() {
  btnKameraSabitle.textContent = kameraSabit ? '📌 Harita Sabit (1200×1200m)' : '🎮 Oyun Kamerası (1:1 · 270m)';
  btnKameraSabitle.style.borderColor = kameraSabit ? '#ffb84d' : '#5fe08c';
}
btnKameraSabitle.onclick = () => {
  kameraSabit = !kameraSabit;
  if (kameraSabit) { zoom = 4.15; sisAcik = false; }
  else { zoom = 1.0; }
  kameraModGuncelle();
};

function kusbakisiGit() {
  kameraSabit = true;
  sisAcik = false;
  document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.toggle('aktif', x.dataset.sis === 'kapali'));
  zoom = 4.15;
  kameraModGuncelle();
}
document.getElementById('btn-kusbakisi').onclick = kusbakisiGit;
document.getElementById('btn-orta').onclick = () => {
  kameraSabit = false;
  zoom = 1.0;
  kameraModGuncelle();
};

document.querySelectorAll('#grp-yagmur .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-yagmur .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    yagmurMod = b.dataset.yagmur;
  };
});

document.querySelectorAll('#grp-sis .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    sisAcik = b.dataset.sis === 'acik';
  };
});

function galeriToggle(zorla) {
  const ac = typeof zorla === 'boolean' ? zorla : !galeriModal.classList.contains('acik');
  galeriModal.classList.toggle('acik', ac);
}
document.getElementById('btn-galeri-ac').onclick = () => galeriToggle(true);
document.getElementById('btn-galeri-kapat').onclick = () => galeriToggle(false);

Object.values(KATALOG_4K).forEach(k => {
  const kart = document.createElement('article');
  kart.className = 'ada-kart';
  kart.innerHTML = `
    <div class="ada-kart-img-kutu">
      <span class="ada-rozet">${k.en}×${k.boy} · 4K</span>
      <img src="${k.dosya}" alt="${k.ad}" />
    </div>
    <div class="ada-kart-govde">
      <div class="ada-kart-baslik">${k.ad}</div>
      <button class="btn yesil" style="padding:5px 10px">Seçili Yuvaya Tak</button>
    </div>
  `;
  kart.querySelector('button').textContent = '+ Haritaya Ekle';
  kart.querySelector('button').onclick = () => {
    const gx = kameraSabit ? 0 : Math.round(gemiDurum.x);
    const gz = kameraSabit ? 0 : Math.round(Math.max(-540, gemiDurum.z - 120));
    yerlesim.push({ yuva: yerlesim.length, rol: 'parca', gorselId: k.id, genislik: k.id === 'lego_duvar_kuzey' ? 660 : 320, x: gx, z: gz, ayna: false, gizli: false });
    seciliYuva = yerlesim.length - 1;
    galeriToggle(false);
    sahneyiKur();
  };
  galeriIzgara.appendChild(kart);
});

// --- Ana Döngü ---
const statEl = document.getElementById('hud-stat');
let sonT = performance.now(), fpsAcc = 0, fpsFr = 0, fps = 60, toplamT = 0;

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - sonT) / 1000);
  sonT = now;
  toplamT += dt;

  let gaz = 0, don = 0;
  if (tus['KeyW'] || tus['ArrowUp'])    { gaz += 1; gemiDurum.hedefX = null; aktifRota = []; }
  if (tus['KeyS'] || tus['ArrowDown'])  { gaz -= 0.45; gemiDurum.hedefX = null; aktifRota = []; }
  if (tus['KeyA'] || tus['ArrowLeft'])  { don += 1; gemiDurum.hedefX = null; aktifRota = []; }
  if (tus['KeyD'] || tus['ArrowRight']) { don -= 1; gemiDurum.hedefX = null; aktifRota = []; }

  if (aktifRota.length) {
    const [hx, hz] = aktifRota[0];
    const dx = hx - gemiDurum.x;
    const dz = hz - gemiDurum.z;
    const esik = aktifRota.length > 1 ? 16 : 9;
    if (Math.hypot(dx, dz) < esik) {
      aktifRota.shift();
      gemiDurum.hedefX = aktifRota.length ? aktifRota[0][0] : null;
      gemiDurum.hedefZ = aktifRota.length ? aktifRota[0][1] : null;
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

  gemiDurum.h += don * 1.65 * dt;
  gemiDurum.spd += (gaz * 42 - gemiDurum.spd) * Math.min(1, dt * 3.8);

  const nx = gemiDurum.x + Math.cos(gemiDurum.h) * gemiDurum.spd * dt;
  const nz = gemiDurum.z - Math.sin(gemiDurum.h) * gemiDurum.spd * dt;
  if (!karaMi(nx, nz, GEMI_CARPISMA_PAY)) {
    gemiDurum.x = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nx));
    gemiDurum.z = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nz));
    takilmaSure = Math.max(0, takilmaSure - dt * 2);
  } else {
    if (!karaMi(nx, gemiDurum.z, GEMI_CARPISMA_PAY)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, GEMI_CARPISMA_PAY)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.45;
    // Rota takibinde kıyıya sürtünürse 0.35 sn sonra otomatik yeni rota hesapla (asla takılı kalmaz!)
    if (aktifRota.length && rotaSonHedef) {
      takilmaSure += dt;
      if (takilmaSure > 0.35) {
        takilmaSure = 0;
        aktifRota = rotaBulAStar(gemiDurum.x, gemiDurum.z, rotaSonHedef[0], rotaSonHedef[1]);
        rotaCizgiGuncelle();
      }
    }
  }

  gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, Math.min(1, Math.abs(gemiDurum.spd) / 42));
  const odakX = kameraSabit ? 0 : gemiDurum.x;
  const odakZ = kameraSabit ? 0 : gemiDurum.z;
  amazonHavaGuncelle(dt, toplamT, odakX, odakZ);
  if (kameraSabit) {
    kameraTakip(0, 0, 270 * zoom, 1);
  } else {
    kameraTakip(gemiDurum.x, gemiDurum.z, 270 * zoom, dt);
  }

  const sisBas = sisAcik ? 195 : 9999;
  const sisBit = sisAcik ? 300 : 12000;
  deniz.guncelle(toplamT, K, gemiDurum.x, gemiDurum.z, sisBas, sisBit);

  ciz();
  minimapCiz();

  fpsAcc += dt;
  fpsFr++;
  if (fpsAcc >= 0.4) {
    fps = Math.round(fpsFr / fpsAcc);
    fpsAcc = 0; fpsFr = 0;
    statEl.textContent = `FPS: ${fps} · LEGO 2.5D Editör (${yuklenenSayi} Parça · ${kameraSabit ? '1200m Kuşbakışı' : '1:1 Oyun Kamerası'}) · Gemi: (${Math.round(gemiDurum.x)}, ${Math.round(gemiDurum.z)})`;
  }
}

sahneyiKur();
dongu(performance.now());
