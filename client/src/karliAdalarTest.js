// Batık İmparatorluk — Map 2: Kuzey Buz Fiyordu (Karlı Durak · 6 Ada Canlı 3D Simülasyonu)
// · Tek Ana Liman: Buzul Kraliyet Tersanesi + 5 tamamen özgün anıtsal karlı ada
// · Canlı oyunun birebir denizKur(S) + sahneKur(...) + 3D Elit Gemi + Zero-GC kar yağışı

import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const HARITA_YARICAP = 600;

const MAP2_ADALAR = [
  {
    id: 'liman1',
    ad: 'Buzul Kraliyet Tersanesi (Tek Ana Liman)',
    liman: true,
    url: '/map2/liman1_buzul_tersanesi.webp?v=1',
    en: 1318, boy: 711, olcekC: 1.48,
    x: -5, z: -380, spawn: [12, -235],
    not: '<b>Buzul Kraliyet Tersanesi:</b> Haritanın tek ana limanı — çift kızaklı dev tersane hangarı, 2 vinç, yanan demirci, saat kulesi ve karlı kale.'
  },
  {
    id: 'ada2',
    ad: 'Karlı Kale & Köprülü Deniz Feneri',
    liman: false,
    url: '/map2/ada2_karli_kale_fener.webp?v=2',
    en: 1319, boy: 666, olcekC: 1.14,
    x: -375, z: -35, spawn: [-240, 85],
    not: '<b>Karlı Kale &amp; Köprülü Deniz Feneri:</b> Sarp kayalıkta taş kale, 9 sıcak ışıklı garnizon evi, açık demirci ocağı ve tek kemerli taş köprüyle bağlı deniz feneri adacığı.'
  },
  {
    id: 'ada3',
    ad: 'Kuzey Kereste & Değirmen Köyü',
    liman: false,
    url: '/map2/ada3_kereste_degirmen.webp?v=2',
    en: 1220, boy: 707, olcekC: 1.08,
    x: 360, z: 310, spawn: [220, 235],
    not: '<b>Kuzey Kereste &amp; Değirmen Köyü:</b> Tepede taş yel değirmeni ve ambar, yamaçta taş ocağı &amp; vinç, 10 sıcak ışıklı orta çağ evi, kereste atölyesi ve küçük yükleme iskelesi.'
  },
  {
    id: 'ada4',
    ad: 'Gözcü Hisarı & Balıkçı Koyu',
    liman: false,
    url: '/map2/ada4_gozcu_hisar_balikci.webp?v=2',
    en: 1147, boy: 713, olcekC: 1.02,
    x: 355, z: -245, spawn: [225, -145],
    not: '<b>Gözcü Hisarı &amp; Balıkçı Koyu:</b> Falez zirvesinde meşaleli gözetleme hisarı, taş merdiven, balık kurutma askıları, kıyıya çekili sandallar ve sıcak ışıklı balıkçı köyü.'
  },
  {
    id: 'ada5',
    ad: 'Karlı Kış Pazarı & Taş Köprülü Çift Ada',
    liman: false,
    url: '/map2/ada5_kis_pazari.webp?v=1',
    en: 1232, boy: 659, olcekC: 1.08,
    x: -315, z: 330, spawn: [-190, 235],
    not: '<b>Karlı Kış Pazarı &amp; Taş Köprülü Çift Ada:</b> Dar buz boğazını aşan kemerli taş köprü, çeşmeli kış pazar meydanı, büyük ahşap han, 8 sıcak ışıklı ev, karşı adacıkta gözetleme kulesi ve demirci.'
  },
  {
    id: 'ada6',
    ad: 'Buzul Zirve Gözetleme Adası',
    liman: false,
    url: '/map2/ada6_buzul_zirve.webp?v=1',
    en: 1263, boy: 742, olcekC: 0.90,
    x: 420, z: 35, spawn: [275, 45],
    not: '<b>Buzul Zirve Adası:</b> İkiz karlı zirve, buz sarkıtlı kayalıklar, tepe gözetleme kulesi, koyda sıcak ışıklı oduncu kulübeleri ve karlı kıyı dili.'
  }
];

const ayar = {
  olcek: 250,
  mpay: 0.60,
  blurPx: 6,
  sisAcik: true,
  karAcik: true
};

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
    const acikSuMu = (b > r + 24 && g > r + 18 && a < 245);
    kara[i] = (a > 120 && !acikSuMu) ? 1 : 0;
  }
  return { kiyi, kara, kw, kh };
}

function karliAdaMatYap(tex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uDeniz: { value: new THREE.Color(0x0f6e80) },
      uKisIsik: { value: new THREE.Color(0xf6faff) }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uDeniz; uniform vec3 uKisIsik; varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, 0.98);
  float golgeK = (1.0 - smoothstep(0.14, 0.62, luma)) * 0.10;
  col = mix(col, uDeniz * (0.58 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.55, 0.95, luma) * 0.06;
  col = mix(col, col * uKisIsik * 1.02, aydinK);
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.46;
  col = mix(col, vec3(0.10, 0.52, 0.59), kiyiTint);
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

  for (let i = 0; i < MAP2_ADALAR.length; i++) {
    const cfg = MAP2_ADALAR[i];
    const tex = await adaTexYukle(cfg.url);
    const m = maskeUret(tex.image, ayar.mpay, ayar.blurPx);

    const en = ayar.olcek * cfg.olcekC;
    const boy = en * (cfg.boy / cfg.en);

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), karliAdaMatYap(tex));
    mesh.scale.x = -1;
    mesh.quaternion.copy(KAMERA_DONUS);
    mesh.position.set(cfg.x, 0, cfg.z).addScaledVector(KAMERA_YON, -95);
    mesh.renderOrder = -1;
    adaGrup.add(mesh);

    deniz.adaMaskesi(i, m.kiyi, cfg.x, cfg.z, en * (1 + 2 * ayar.mpay), boy + 2 * ayar.mpay * en, true);
    aktifAdalar.push({ id: cfg.id, ad: cfg.ad, liman: cfg.liman, x: cfg.x, z: cfg.z, en, boy, ayna: true, kara: m.kara, kw: m.kw, kh: m.kh, spawn: cfg.spawn });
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

// --- Zero-GC Hafif Kar Yağışı ---
const KAR_SAYI = 520;
const karPos = new Float32Array(KAR_SAYI * 3);
const karHiz = new Float32Array(KAR_SAYI * 2);
for (let i = 0; i < KAR_SAYI; i++) {
  karPos[i * 3]     = (Math.random() - 0.5) * 460;
  karPos[i * 3 + 1] = Math.random() * 140 + 4;
  karPos[i * 3 + 2] = (Math.random() - 0.5) * 460;
  karHiz[i * 2]     = 14 + Math.random() * 16;
  karHiz[i * 2 + 1] = Math.random() * Math.PI * 2;
}
const karGeo = new THREE.BufferGeometry();
karGeo.setAttribute('position', new THREE.BufferAttribute(karPos, 3));
const karPoints = new THREE.Points(karGeo, new THREE.PointsMaterial({
  color: 0xf0f9ff, size: 2.3, transparent: true, opacity: 0.72, depthWrite: false
}));
karPoints.renderOrder = 6;
S.add(karPoints);

function karGuncelle(dt, t, gx, gz) {
  karPoints.visible = ayar.karAcik;
  if (!ayar.karAcik) return;
  const arr = karGeo.attributes.position.array;
  for (let i = 0; i < KAR_SAYI; i++) {
    const i3 = i * 3;
    const faz = karHiz[i * 2 + 1];
    arr[i3 + 1] -= karHiz[i * 2] * dt;
    arr[i3]     += Math.sin(t * 0.9 + faz) * 7.5 * dt;
    arr[i3 + 2] += Math.cos(t * 0.7 + faz) * 5.0 * dt;
    if (arr[i3 + 1] < 1) {
      arr[i3]     = gx + (Math.random() - 0.5) * 440;
      arr[i3 + 1] = 125 + Math.random() * 35;
      arr[i3 + 2] = gz + (Math.random() - 0.5) * 440;
    } else {
      if (arr[i3] - gx > 240) arr[i3] -= 480;
      else if (arr[i3] - gx < -240) arr[i3] += 480;
      if (arr[i3 + 2] - gz > 240) arr[i3 + 2] -= 480;
      else if (arr[i3 + 2] - gz < -240) arr[i3 + 2] += 480;
    }
  }
  karGeo.attributes.position.needsUpdate = true;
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
  x: 12,
  z: -235,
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

let zoom = 1.15;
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

  mctx.fillStyle = '#0a4d62';
  mctx.fillRect(0, 0, W, H);

  mctx.strokeStyle = 'rgba(170, 232, 250, 0.28)';
  mctx.lineWidth = 1;
  mctx.beginPath();
  mctx.arc(W / 2, H / 2, W * 0.47, 0, Math.PI * 2);
  mctx.stroke();

  for (const A of aktifAdalar) {
    const cx = mapX(A.x), cy = mapY(A.z);
    const rx = (A.en / (HARITA_YARICAP * 2)) * W * 0.44;
    const ry = (A.boy / (HARITA_YARICAP * 2)) * H * 0.44;
    mctx.fillStyle = 'rgba(110, 224, 240, 0.32)';
    mctx.beginPath();
    mctx.ellipse(cx, cy, rx * 1.24, ry * 1.24, 0, 0, Math.PI * 2);
    mctx.fill();

    mctx.fillStyle = A.liman ? '#fff5d9' : '#d8ecf7';
    mctx.beginPath();
    mctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mctx.fill();

    mctx.fillStyle = A.liman ? '#ffcf54' : '#7ae9ff';
    mctx.strokeStyle = '#081822';
    mctx.lineWidth = 1.5;
    mctx.beginPath();
    mctx.arc(cx, cy, A.liman ? 4.8 : 3.2, 0, Math.PI * 2);
    mctx.fill();
    mctx.stroke();
  }

  const sx = mapX(gemiDurum.x), sy = mapY(gemiDurum.z);
  mctx.save();
  mctx.translate(sx, sy);
  mctx.rotate(-gemiDurum.h + Math.PI * 0.5);
  mctx.fillStyle = '#ffdf78';
  mctx.beginPath();
  mctx.moveTo(0, -6);
  mctx.lineTo(-4, 5);
  mctx.lineTo(4, 5);
  mctx.closePath();
  mctx.fill();
  mctx.restore();
}

// --- UI ---
const panelEl = document.getElementById('panel');
const panelAcBtn = document.getElementById('panel-ac');
function panelToggle() {
  const gizli = panelEl.classList.toggle('gizli');
  panelAcBtn.classList.toggle('goster', gizli);
}
document.getElementById('panel-kapat').onclick = panelToggle;
panelAcBtn.onclick = panelToggle;

const adaNotEl = document.getElementById('ada-not');
document.querySelectorAll('#grp-isinlan .btn').forEach(b => {
  b.onclick = () => {
    const item = MAP2_ADALAR.find(x => x.id === b.dataset.hedef);
    if (!item) return;
    document.querySelectorAll('#grp-isinlan .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    adaNotEl.innerHTML = item.not;
    gemiDurum.x = item.spawn[0];
    gemiDurum.z = item.spawn[1];
    gemiDurum.hedefX = null;
    gemiDurum.spd = 0;
    zoom = 1.15;
  };
});

document.getElementById('btn-orta').onclick = () => {
  gemiDurum.x = 0; gemiDurum.z = 0; gemiDurum.hedefX = null; gemiDurum.spd = 0; zoom = 1.4;
};
document.getElementById('btn-kusbakisi').onclick = () => {
  gemiDurum.x = 0; gemiDurum.z = 0; gemiDurum.hedefX = null; gemiDurum.spd = 0;
  ayar.sisAcik = false;
  document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.toggle('aktif', x.dataset.sis === 'kapali'));
  zoom = 4.2;
};

document.querySelectorAll('#grp-kar .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-kar .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    ayar.karAcik = b.dataset.kar === 'acik';
  };
});

document.querySelectorAll('#grp-sis .btn').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('#grp-sis .btn').forEach(x => x.classList.remove('aktif'));
    b.classList.add('aktif');
    ayar.sisAcik = b.dataset.sis === 'acik';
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
    if (!karaMi(nx, gemiDurum.z, 10.5)) gemiDurum.x = nx;
    else if (!karaMi(gemiDurum.x, nz, 10.5)) gemiDurum.z = nz;
    gemiDurum.spd *= 0.25;
    gemiDurum.hedefX = null;
  }

  gemiPoz(anaGemi.grup, gemiDurum, toplamT, true, dt);
  yelkenGuncelle(anaGemi, gemiDurum, toplamT, Math.min(1, Math.abs(gemiDurum.spd) / 42));
  karGuncelle(dt, toplamT, gemiDurum.x, gemiDurum.z);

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
    statEl.textContent = `FPS: ${fps} · Map 2: 1 Ana Tersane + 5 Anıtsal Karlı Ada · Konum: (${Math.round(gemiDurum.x)}, ${Math.round(gemiDurum.z)})`;
  }
}

sahneyiKur();
dongu(performance.now());
