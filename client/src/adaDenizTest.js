// 6 Adalı Tropikal Takımada & Canlı Oyun Denizi (deniz.js) Simülasyon Platformu
// · Kilitlenen tasarım dili: 3 Ana Liman (320m) + 3 Doğal Boğaz Adası (255–285m)
// · Canlı oyunun birebir denizKur(S) + sahneKur(...) + 3D Elit Gemi (Sv.1 · Float SV.3 0.04)

import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const HARITA_YARICAP = 600;

const BASKENT_SECENEKLER = {
  v3b_4k: { ad: 'Demir Taç V3-B · 4K',      url: '/map1/liman1_demir_tac.webp?v=4k',              en: 3423, boy: 2128, olcekC: 1.50 },
  v3b:    { ad: 'Demir Taç V3-B · 720p',    url: '/test-adalar/demir_tac_v3b.webp',               en: 1216, boy: 756,  olcekC: 1.50 },
  v3a:    { ad: 'Demir Taç V3-A (Arşiv)',   url: '/test-adalar/arsiv/demir_tac_v3a_arsiv.webp',   en: 1252, boy: 756,  olcekC: 1.50 },
  v2b:    { ad: 'Surlu Şehir V2-B (Arşiv)', url: '/test-adalar/arsiv/surlu_sehir_v2b_referans.webp', en: 1208, boy: 748, olcekC: 1.46 }
};

const ADA_KATALOG = {
  liman1: { ad: 'Liman 1 · Demir Taç Başkenti (4K)', liman: true,  ...BASKENT_SECENEKLER.v3b_4k },
  liman2: { ad: 'Liman 2 · Kara Falez (4K)',         liman: true,  url: '/map1/liman2_kara_falez.webp?v=4k',   en: 3536, boy: 1796, olcekC: 1.15 },
  liman3: { ad: 'Liman 3 · Fener Kalesi (4K)',       liman: true,  url: '/map1/liman3_fener_kalesi.webp?v=4k', en: 3566, boy: 1954, olcekC: 1.04 },
  ada4:   { ad: 'Ada 4 · İkiz Zirve (4K)',           liman: false, url: '/map1/ada4_ikiz_zirve.webp?v=4k',     en: 3235, boy: 1994, olcekC: 0.86 },
  ada5:   { ad: 'Ada 5 · Zümrüt Kemer Koyu (4K)',    liman: false, url: '/map1/ada5_zumrut_koyu.webp?v=4k',    en: 3152, boy: 1801, olcekC: 0.84 },
  ada6:   { ad: 'Ada 6 · Yel Değirmeni (4K)',        liman: false, url: '/map1/ada6_yel_degirmeni.webp?v=4k',  en: 3260, boy: 1859, olcekC: 0.88 }
};

// 6 Adalı Dengeli Takımada Düzeni (YARICAP = 600 · 3 Ana Liman üçgen kurulumda + 3 doğal boğaz adası · ortada geniş PvP denizi!)
const TAM_HARITA_YERLESIM = [
  { id: 'liman1', x:   -5, z: -380, spawn: [  10, -245] }, // Kuzey Ana Başkent Limanı (Demir Taç)
  { id: 'liman2', x: -375, z:  -40, spawn: [-240,   75] }, // Batı Yarımada Limanı
  { id: 'liman3', x:  355, z:  315, spawn: [ 210,  255] }, // Güneydoğu Fener Kalesi Limanı
  { id: 'ada4',   x:  340, z: -260, spawn: [ 215, -165] }, // Kuzeydoğu İkiz Zirve Boğaz Adası
  { id: 'ada5',   x: -315, z:  335, spawn: [-190,  255] }, // Güneybatı Zümrüt Kemer Adası
  { id: 'ada6',   x:  415, z:   30, spawn: [ 265,   35] }  // Doğu Yel Değirmeni & Kum Dili Adası
];

const BOGAZ_YERLESIM = [
  { id: 'liman1', x: -165, z: -55, spawn: [ -15,  55] },
  { id: 'liman2', x:  145, z:  45, spawn: [ -15,  55] }
];

// Kilitlenen onaylı ayarlar
const ayar = {
  sahne: 'tam_harita',
  olcek: 250,
  mpay: 0.60,
  blurPx: 6,
  sisAcik: true,
  floatVal: 0.04
};

const wrap = document.getElementById('wrap');
const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

// Canlı oyunun BİREBİR denizi (deniz.js)
const deniz = denizKur(S);
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

const texLoader = new THREE.TextureLoader();
const dokuCache = new Map();

function adaTexYukle(url) {
  if (dokuCache.has(url)) return dokuCache.get(url);
  const p = new Promise((resolve) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      resolve(tex);
    });
  });
  dokuCache.set(url, p);
  return p;
}

function maskeUret(img, mpay, blurPx) {
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * mpay);
  const ih = iw * oran;
  const p = iw * mpay;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = (px) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };

  const kat = [bulanikCiz(blurPx), bulanikCiz(Math.max(3, Math.round(blurPx * 0.45))), bulanikCiz(2.5)];
  const birlesik = document.createElement('canvas');
  birlesik.width = W;
  birlesik.height = H;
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
  kc.width = kw;
  kc.height = kh;
  const kg = kc.getContext('2d');
  kg.imageSmoothingQuality = 'high';
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    // Sadece dış sığ turkuaz su yüzülebilir; kuru kum, kayalık, mavi çatılı kale ve ahşap iskele kesin kara!
    const acikSuMu = (b > r + 14 && g > r + 10 && a < 245);
    kara[i] = (a > 120 && !acikSuMu) ? 1 : 0;
  }
  return { kiyi, kara, kw, kh };
}

// Kilitli dikişsiz tropikal ada materyali
function adaMatYap(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uLagun: { value: new THREE.Color(0x147b89) },
      uGunes: { value: new THREE.Color(0xf6ead0) }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, 0.96);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.12;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.08;
  col = mix(col, col * uGunes * 1.02, aydinK);
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.48;
  col = mix(col, vec3(0.11, 0.54, 0.60), kiyiTint);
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
let aktifAdalar = [];

async function sahneyiKur() {
  while (adaGrup.children.length) adaGrup.remove(adaGrup.children[0]);
  aktifAdalar = [];
  for (let i = 0; i < ADA_SAYISI; i++) deniz.adaMaskesi(i, bosDoku, 9e4, 9e4, 1, 1, false);

  const liste = ayar.sahne === 'tam_harita' ? TAM_HARITA_YERLESIM : BOGAZ_YERLESIM;

  for (let i = 0; i < liste.length; i++) {
    const item = liste[i];
    const cfg = ADA_KATALOG[item.id];
    const tex = await adaTexYukle(cfg.url);
    const m = maskeUret(tex.image, ayar.mpay, ayar.blurPx);

    const en = ayar.olcek * cfg.olcekC;
    const boy = en * (cfg.boy / cfg.en);

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), adaMatYap(tex));
    mesh.scale.x = -1;
    mesh.quaternion.copy(KAMERA_DONUS);
    // Ortografik kamerada -KAMERA_YON boyunca 95m geriye çekmek ekran konumunu 0.000px değiştirir,
    // ama derinlik tamponunda (depthTest:true) gemilerin HER ZAMAN adanın önünde çizilmesini garanti eder!
    mesh.position.set(item.x, 0, item.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    adaGrup.add(mesh);

    deniz.adaMaskesi(i, m.kiyi, item.x, item.z, en * (1 + 2 * ayar.mpay), boy + 2 * ayar.mpay * en, true);
    aktifAdalar.push({ id: item.id, ad: cfg.ad, liman: cfg.liman, x: item.x, z: item.z, en, boy, ayna: true, kara: m.kara, kw: m.kw, kh: m.kh, spawn: item.spawn });
  }
}

const _v = new THREE.Vector3();
function karaMi(x, z, pay = 6.5) {
  for (const A of aktifAdalar) {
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

// --- GERÇEK 3D Elit Gemi (Sv.1 · Float SV.3 0.04) ---
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
govdeBoyaUygula(elitModel.boya);

function floatUygula(fVal) {
  ayar.floatVal = fVal;
  const tohum = fVal < 0.10 ? 701 : fVal < 0.30 ? 702 : 703;
  yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: fVal, tohum });
}
floatUygula(0.04);
yelkenGorselleriHazir(() => floatUygula(ayar.floatVal));

const gemiDurum = {
  x: 10,
  z: -245,
  h: -Math.PI * 0.45,
  spd: 0,
  hp: 560,
  dead: 0,
  gemiOlcek: elitModel.olcek || 1.22,
  hedefX: null,
  hedefZ: null
};

// --- Kontroller ---
const tus = {};
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.key === 'h' || e.key === 'H') panelToggle();
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

let zoom = 1.05;
R.domElement.addEventListener('wheel', (e) => {
  zoom = Math.max(0.55, Math.min(4.8, zoom + e.deltaY * 0.0012));
}, { passive: true });

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const suDuzlem = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tikNokta = new THREE.Vector3();

R.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
R.domElement.addEventListener('mousedown', (e) => {
  if (e.button !== 2) return;
  ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, K);
  if (raycaster.ray.intersectPlane(suDuzlem, tikNokta)) {
    gemiDurum.hedefX = tikNokta.x;
    gemiDurum.hedefZ = tikNokta.z;
  }
});

// --- Canlı Miniharita (Tıklayarak haritanın her yerine ışınlan!) ---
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

  mctx.fillStyle = '#0d5b6e';
  mctx.fillRect(0, 0, W, H);

  // Harita dairesi
  mctx.strokeStyle = 'rgba(130, 224, 232, 0.25)';
  mctx.lineWidth = 1;
  mctx.beginPath();
  mctx.arc(W / 2, H / 2, W * 0.47, 0, Math.PI * 2);
  mctx.stroke();

  for (const A of aktifAdalar) {
    const cx = mapX(A.x), cy = mapY(A.z);
    const rx = (A.en / (HARITA_YARICAP * 2)) * W * 0.44;
    const ry = (A.boy / (HARITA_YARICAP * 2)) * H * 0.44;
    // Turkuaz sığlık halesi
    mctx.fillStyle = 'rgba(42, 196, 198, 0.35)';
    mctx.beginPath();
    mctx.ellipse(cx, cy, rx * 1.25, ry * 1.25, 0, 0, Math.PI * 2);
    mctx.fill();
    // Ada gövdesi
    mctx.fillStyle = A.liman ? '#e6c478' : '#7ac268';
    mctx.beginPath();
    mctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mctx.fill();
    // Liman/Ada işareti
    mctx.fillStyle = A.liman ? '#ffcf54' : '#6effb0';
    mctx.strokeStyle = '#09151c';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.arc(cx, cy, A.liman ? 4.2 : 3.2, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();
  }

  // Elit Gemi oku
  const sx = mapX(gemiDurum.x), sy = mapY(gemiDurum.z);
  mctx.save();
  mctx.translate(sx, sy);
  mctx.rotate(-gemiDurum.h + Math.PI * 0.5);
  mctx.fillStyle = '#ffffff';
  mctx.beginPath();
  mctx.moveTo(0, -6);
  mctx.lineTo(-4, 5);
  mctx.lineTo(4, 5);
  mctx.closePath();
  mctx.fill();
  mctx.restore();
}

// --- UI Bağlantıları ---
const panelEl = document.getElementById('panel');
const panelAcBtn = document.getElementById('panel-ac');
function panelToggle() {
  const gizli = panelEl.classList.toggle('gizli');
  panelAcBtn.classList.toggle('goster', gizli);
}
document.getElementById('panel-kapat').onclick = panelToggle;
panelAcBtn.onclick = panelToggle;

document.querySelectorAll('#grp-baskent .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-baskent .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    Object.assign(ADA_KATALOG.liman1, BASKENT_SECENEKLER[b.dataset.bk]);
    gemiDurum.x = 10; gemiDurum.z = -225; gemiDurum.hedefX = null; gemiDurum.spd = 0; zoom = 1.25;
    sahneyiKur();
  };
});

document.querySelectorAll('#grp-sahne .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-sahne .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    ayar.sahne = b.dataset.sahne;
    if (ayar.sahne === 'bogaz') { gemiDurum.x = -15; gemiDurum.z = 55; zoom = 1.05; }
    else { gemiDurum.x = 10; gemiDurum.z = -245; zoom = 1.15; }
    gemiDurum.hedefX = null;
    sahneyiKur();
  };
});

document.querySelectorAll('#grp-isinlan .btn').forEach(b => {
  b.onclick = () => {
    const hedefId = b.dataset.hedef;
    const item = TAM_HARITA_YERLESIM.find(x => x.id === hedefId);
    if (!item) return;
    if (ayar.sahne !== 'tam_harita') {
      ayar.sahne = 'tam_harita';
      document.querySelectorAll('#grp-sahne .btn').forEach(x => x.classList.toggle('aktif', x.dataset.sahne === 'tam_harita'));
      sahneyiKur();
    }
    gemiDurum.x = item.spawn[0];
    gemiDurum.z = item.spawn[1];
    gemiDurum.hedefX = null;
    gemiDurum.spd = 0;
    zoom = 1.15;
  };
});

document.getElementById('btn-orta').onclick = () => {
  gemiDurum.x = 0; gemiDurum.z = 0; gemiDurum.hedefX = null; gemiDurum.spd = 0; zoom = 1.35;
};
document.getElementById('btn-kusbakisi').onclick = () => {
  gemiDurum.x = 0; gemiDurum.z = 0; gemiDurum.hedefX = null; gemiDurum.spd = 0;
  ayar.sisAcik = false;
  document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.toggle('aktif', x.dataset.sis === 'kapali'));
  zoom = 4.2;
};

document.querySelectorAll('#grp-sis .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    ayar.sisAcik = b.dataset.sis === 'acik';
  };
});

document.querySelectorAll('#grp-float .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-float .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    floatUygula(Number(b.dataset.float));
  };
});

document.getElementById('r-olcek').oninput = (e) => {
  ayar.olcek = Number(e.target.value);
  document.getElementById('v-olcek').textContent = `${ayar.olcek} m`;
  sahneyiKur();
};
document.getElementById('r-mpay').oninput = (e) => {
  ayar.mpay = Number(e.target.value);
  document.getElementById('v-mpay').textContent = ayar.mpay.toFixed(2);
  sahneyiKur();
};
document.getElementById('r-blur').oninput = (e) => {
  ayar.blurPx = Number(e.target.value);
  document.getElementById('v-blur').textContent = `${ayar.blurPx} px`;
  sahneyiKur();
};

// --- Ana Döngü ---
const statEl = document.getElementById('hud-stat');
let sonT = performance.now(), fpsAcc = 0, fpsFr = 0, fps = 60, toplamT = 0;

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - sonT) / 1000);
  sonT = now;
  toplamT += dt;

  let gaz = 0, don = 0;
  if (tus['KeyW'] || tus['ArrowUp'])    { gaz += 1; gemiDurum.hedefX = null; }
  if (tus['KeyS'] || tus['ArrowDown'])  { gaz -= 0.45; gemiDurum.hedefX = null; }
  if (tus['KeyA'] || tus['ArrowLeft'])  { don += 1; gemiDurum.hedefX = null; }
  if (tus['KeyD'] || tus['ArrowRight']) { don -= 1; gemiDurum.hedefX = null; }

  if (gemiDurum.hedefX !== null) {
    const dx = gemiDurum.hedefX - gemiDurum.x;
    const dz = gemiDurum.hedefZ - gemiDurum.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 10) gemiDurum.hedefX = null;
    else {
      const hedefAci = Math.atan2(-dz, dx);
      let fark = hedefAci - gemiDurum.h;
      while (fark > Math.PI) fark -= Math.PI * 2;
      while (fark < -Math.PI) fark += Math.PI * 2;
      don = Math.max(-1, Math.min(1, fark * 2.4));
      gaz = 1;
    }
  }

  gemiDurum.h += don * 1.45 * dt;
  gemiDurum.spd += (gaz * 42 - gemiDurum.spd) * Math.min(1, dt * 3.8);

  const nx = gemiDurum.x + Math.cos(gemiDurum.h) * gemiDurum.spd * dt;
  const nz = gemiDurum.z - Math.sin(gemiDurum.h) * gemiDurum.spd * dt;
  if (!karaMi(nx, nz, 10.5)) {
    gemiDurum.x = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nx));
    gemiDurum.z = Math.max(-HARITA_YARICAP + 25, Math.min(HARITA_YARICAP - 25, nz));
  } else {
    // Kıyıya değince sert yapışmak yerine kayarak dur (üst üste binme sıfır!)
    if (!karaMi(nx, gemiDurum.z, 10.5)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, 10.5)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.25;
    gemiDurum.hedefX = null;
  }

  gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, Math.min(1, Math.abs(gemiDurum.spd) / 42));

  kameraTakip(gemiDurum.x, gemiDurum.z, 270 * zoom, dt);

  const sisBas = ayar.sisAcik ? 195 : 9999;
  const sisBit = ayar.sisAcik ? 300 : 12000;
  deniz.guncelle(toplamT, K, gemiDurum.x, gemiDurum.z, sisBas, sisBit);

  ciz();
  minimapCiz();

  fpsAcc += dt;
  fpsFr++;
  if (fpsAcc >= 0.4) {
    fps = Math.round(fpsFr / fpsAcc);
    fpsAcc = 0;
    fpsFr = 0;
    statEl.textContent = `FPS: ${fps} · 6 Ada (3 Liman + 3 Boğaz) · Konum: (${Math.round(gemiDurum.x)}, ${Math.round(gemiDurum.z)}) · Liman: ${ayar.olcek}m`;
  }
}

sahneyiKur();
dongu(performance.now());
