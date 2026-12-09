import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { yumusakDoku, doku } from './doku.js';
import { guverteY } from './gemi.js';
import guverteAhsapImg from '../assets/guverte/guverte_ahsap.webp';
import guverteInciImg from '../assets/guverte/guverte_inci.webp';
import { KAMERA_DONUS, KAMERA_YON } from './sahne.js';
import { filoArma } from '../filoArma.js';
import { filoRenkDogrula, kisaltmaTemizle } from '../../../shared/filo.js';
import { npcRutbeBilgi } from '../../../shared/aileler.js';

// Parçacıklar (duman, alev, su), köpük izi, can çubukları ve kalkan balonları.
// InstancedMesh Batching + Zero-GC Havuz Mimarisi:
//  - 700 parçacık → 1 atlas + en fazla 3 InstancedMesh draw call (eski: 700 Sprite draw call)
//  - 420 su köpüğü/şok halkası → 1 atlas + en fazla 2 InstancedMesh draw call (eski: 420 Mesh draw call)
//  - 10 kırık direk → sabit Zero-GC havuz (eski: her batışta new CylinderGeometry)
const SICAK = new Set([0xffb347, 0xff6a2a, 0xffd27a, 0x7fe8ff]);
const tmp = new THREE.Vector3();

// ---- Parçacık Atlası (512×256 · 4×2 kare, her biri 128×128) ----
const T_YUMUSAK = 0;
const T_ATES0 = 1;
const T_ATES1 = 2;
const T_ATES2 = 3;
const T_DUMAN = 4;
const T_HALKA = 5;
const T_KIYMIK = 6;

const ATLAS_PAD_U = 2 / 512;
const ATLAS_PAD_V = 2 / 256;
const ATLAS_TILE_UV = Array.from({ length: 8 }, (_, idx) => {
  const col = idx & 3;
  const row = idx >> 2; // 0 = üst satır (v: 0.5..1.0), 1 = alt satır (v: 0.0..0.5)
  return [
    col * 0.25 + ATLAS_PAD_U,
    (1 - row) * 0.5 + ATLAS_PAD_V,
    0.25 - ATLAS_PAD_U * 2,
    0.5 - ATLAS_PAD_V * 2
  ];
});

function atesCiz(g, ox, oy, tohum) {
  g.save();
  g.beginPath(); g.rect(ox, oy, 128, 128); g.clip();
  g.translate(ox, oy);
  let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 11; i++) {
    const a = r() * 6.283, d = r() * 30, x = 64 + Math.cos(a) * d, y = 66 + Math.sin(a) * d * .85, rad = 20 + r() * 20;
    const gr = g.createRadialGradient(x - rad * .25, y - rad * .3, rad * .1, x, y, rad);
    gr.addColorStop(0, 'rgba(255,253,235,1)'); gr.addColorStop(.35, 'rgba(255,214,110,1)'); gr.addColorStop(.7, 'rgba(240,130,40,.95)'); gr.addColorStop(1, 'rgba(160,60,20,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
  }
  for (let i = 0; i < 5; i++) {
    const x = 30 + r() * 68, y = 30 + r() * 68, rad = 6 + r() * 12;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(90,45,15,.55)'); gr.addColorStop(1, 'rgba(90,45,15,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  g.restore();
}

const PARCACIK_ATLAS = doku(512, 256, g => {
  // 0: Yumuşak dairesel parıltı (yumusakDoku eşdeğeri)
  {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 60);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.45, 'rgba(255,255,255,.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  // 1..3: Ateş topu varyasyonları
  atesCiz(g, 128, 0, 11);
  atesCiz(g, 256, 0, 37);
  atesCiz(g, 384, 0, 91);
  // 4: Duman (alt satır col 0)
  {
    g.save(); g.beginPath(); g.rect(0, 128, 128, 128); g.clip(); g.translate(0, 128);
    let s = 53; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 12; i++) {
      const a = r() * 6.283, d = r() * 28, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, rad = 18 + r() * 22;
      const gr = g.createRadialGradient(x, y - rad * .2, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(245,245,245,.75)'); gr.addColorStop(.6, 'rgba(200,200,200,.45)'); gr.addColorStop(1, 'rgba(160,160,160,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
    }
    g.restore();
  }
  // 5: Taktik duman halkası (alt satır col 1)
  {
    g.save(); g.translate(128, 128);
    const gr = g.createRadialGradient(64, 64, 24, 64, 64, 60);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.48, 'rgba(240,244,248,.12)');
    gr.addColorStop(.72, 'rgba(246,248,250,.72)');
    gr.addColorStop(.86, 'rgba(232,238,244,.38)');
    gr.addColorStop(1, 'rgba(220,228,236,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.restore();
  }
  // 6: Tahta kıymığı (alt satır col 2 — tam 128×128 içine orantılı yerleştirilir)
  {
    g.save(); g.translate(256, 128);
    g.fillStyle = '#7a5230';
    g.beginPath(); g.moveTo(4, 38); g.lineTo(116, 26); g.lineTo(124, 64); g.lineTo(112, 102); g.lineTo(8, 94); g.lineTo(2, 70); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(8, 64, 104, 12);
    g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(8, 36, 100, 10);
    g.restore();
  }
});
PARCACIK_ATLAS.minFilter = THREE.LinearFilter;
PARCACIK_ATLAS.magFilter = THREE.LinearFilter;

// Sürekli 3D Kurdele Arka İz Dokusu (derin okyanus V-dalga kabarması + belirgin parlak lagün köpük şeritleri!)
const KURDELE_DOKU = doku(128, 128, g => {
  g.clearRect(0, 0, 128, 128);
  const enGr = g.createLinearGradient(0, 0, 128, 0);
  enGr.addColorStop(0,   'rgba(130, 228, 240, 0)');
  enGr.addColorStop(.10, 'rgba(235, 252, 255, .98)');
  enGr.addColorStop(.19, 'rgba(170, 240, 250, .72)');
  enGr.addColorStop(.32, 'rgba(125, 218, 232, .44)');
  enGr.addColorStop(.50, 'rgba(215, 250, 255, .78)');
  enGr.addColorStop(.68, 'rgba(125, 218, 232, .44)');
  enGr.addColorStop(.81, 'rgba(170, 240, 250, .72)');
  enGr.addColorStop(.90, 'rgba(235, 252, 255, .98)');
  enGr.addColorStop(1,   'rgba(130, 228, 240, 0)');
  g.fillStyle = enGr;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 95; i++) {
    const x = 10 + Math.random() * 108, y = Math.random() * 128, r = 2 + Math.random() * 6;
    g.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, .44)' : 'rgba(210, 248, 255, .32)';
    g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
  }
});
KURDELE_DOKU.wrapS = THREE.ClampToEdgeWrapping;
KURDELE_DOKU.wrapT = THREE.RepeatWrapping;

// ---- Su Köpüğü & Şok Halkası Atlası (256×256 · 2×2 kare) ----
const K_YUMUSAK = 0;
const K_SERIT = 1;
const K_SOK = 2;
const KOPUK_PAD = 2 / 256;
const KOPUK_TILE_UV = [
  [0 + KOPUK_PAD,   0.5 + KOPUK_PAD, 0.5 - KOPUK_PAD * 2, 0.5 - KOPUK_PAD * 2], // 0: yumusak
  [0.5 + KOPUK_PAD, 0.5 + KOPUK_PAD, 0.5 - KOPUK_PAD * 2, 0.5 - KOPUK_PAD * 2], // 1: kurdele serit
  [0 + KOPUK_PAD,   0 + KOPUK_PAD,   0.5 - KOPUK_PAD * 2, 0.5 - KOPUK_PAD * 2]  // 2: sok halka
];

const KOPUK_ATLAS = doku(256, 256, g => {
  // 0: Yumuşak köpük
  {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 60);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(.45, 'rgba(255,255,255,.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  // 1: Kurdele şerit
  if (KURDELE_DOKU.image) g.drawImage(KURDELE_DOKU.image, 128, 0, 128, 128);
  // 2: Suda genişleyen keskin şok dalgası & dönen köpük girdabı halkası
  {
    g.save(); g.translate(0, 128);
    const gr = g.createRadialGradient(64, 64, 38, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.55, 'rgba(255,248,230,.12)');
    gr.addColorStop(.78, 'rgba(255,255,255,.95)');
    gr.addColorStop(.91, 'rgba(255,240,200,.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.restore();
  }
});
KOPUK_ATLAS.minFilter = THREE.LinearFilter;
KOPUK_ATLAS.magFilter = THREE.LinearFilter;

// Su-Gemi ilişkisi: gövdenin suyla temas ettiği su hattında ince, şeffaf lagün köpük yakası
const SU_HATTI = doku(256, 128, g => {
  g.clearRect(0, 0, 256, 128);
  g.save();
  g.strokeStyle = 'rgba(150, 232, 242, .42)';
  g.lineWidth = 10;
  g.shadowColor = 'rgba(130, 224, 236, .6)'; g.shadowBlur = 10;
  g.beginPath();
  g.moveTo(234, 64);
  g.quadraticCurveTo(186, 20, 74, 22);
  g.quadraticCurveTo(22, 28, 22, 64);
  g.quadraticCurveTo(22, 100, 74, 106);
  g.quadraticCurveTo(186, 108, 234, 64);
  g.closePath();
  g.stroke();
  g.lineWidth = 3.5;
  g.strokeStyle = 'rgba(215, 248, 252, .52)';
  g.stroke();
  g.restore();
});

// Paylaşımlı InstancedMesh Atlas Shader'ı (Three.js r128 uyumlu)
function instancedAtlasBatch(S, { atlas, kapasite, yatay = false, blending = THREE.NormalBlending, depthTest = true, renderOrder = 4 }) {
  const geo = new THREE.PlaneGeometry(1, 1);
  if (yatay) geo.rotateX(-Math.PI / 2);
  const aColor = new Float32Array(kapasite * 3);
  const aAlpha = new Float32Array(kapasite);
  const aTile = new Float32Array(kapasite * 4);
  const colAttr = new THREE.InstancedBufferAttribute(aColor, 3);
  const alpAttr = new THREE.InstancedBufferAttribute(aAlpha, 1);
  const tilAttr = new THREE.InstancedBufferAttribute(aTile, 4);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  alpAttr.setUsage(THREE.DynamicDrawUsage);
  tilAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aColor', colAttr);
  geo.setAttribute('aAlpha', alpAttr);
  geo.setAttribute('aTile', tilAttr);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: atlas } },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aAlpha;
      attribute vec4 aTile;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vUv = uv * aTile.zw + aTile.xy;
        vColor = aColor;
        vAlpha = aAlpha;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        float a = tex.a * vAlpha;
        if (a < 0.004) discard;
        gl_FragColor = vec4(tex.rgb * vColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest,
    blending,
    side: THREE.DoubleSide
  });

  const mesh = new THREE.InstancedMesh(geo, mat, kapasite);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;
  mesh.count = 0;
  S.add(mesh);

  return { mesh, aColor, aAlpha, aTile, colAttr, alpAttr, tilAttr, sayac: 0, onceki: 0 };
}

export function efektlerKur(S) {
  // 1) Parçacık Havuzu (700 slot → 3 InstancedMesh draw call, 0 Sprite/Material yaratımı!)
  const HAVUZ = 700;
  const pts = new Array(HAVUZ);
  let pi = 0;
  for (let i = 0; i < HAVUZ; i++) {
    pts[i] = {
      l: 0, L: 1,
      x: 0, y: 0, z: 0,
      vx: 0, vy: 0, vz: 0,
      tx: 0, tz: 0, // taşıyıcı geminin hızı (sürtünmesiz: parçacık gemiyle birlikte gider)
      s: 1, s2: 0, gr: 0, g: 0, o: 1,
      c1: 0xffffff, c2: null,
      rot: 0, vr: 0, egri: 0, oran: 1,
      tile: T_YUMUSAK, kova: 0
    };
  }
  const pKovalar = [
    instancedAtlasBatch(S, { atlas: PARCACIK_ATLAS, kapasite: HAVUZ, blending: THREE.NormalBlending, depthTest: true, renderOrder: 4 }),
    instancedAtlasBatch(S, { atlas: PARCACIK_ATLAS, kapasite: HAVUZ, blending: THREE.AdditiveBlending, depthTest: true, renderOrder: 4 }),
    instancedAtlasBatch(S, { atlas: PARCACIK_ATLAS, kapasite: HAVUZ, blending: THREE.AdditiveBlending, depthTest: false, renderOrder: 5 })
  ];

  // x,y,z konum · vx,vy,vz hız · c renk · s boy · L ömür · g yerçekimi · gr büyüme · add ışıltılı karışım
  function puf(x, y, z, vx, vy, vz, c, s, L, g, gr, add) {
    const ad = add || SICAK.has(c);
    const P = pts[pi++ % HAVUZ];
    P.x = x; P.y = y; P.z = z;
    P.vx = vx; P.vy = vy; P.vz = vz; P.tx = 0; P.tz = 0;
    P.s = s * 2; P.s2 = 0; P.l = L; P.L = L;
    P.g = g; P.gr = gr; P.o = ad ? 1 : .85;
    P.c1 = c; P.c2 = null;
    P.rot = 0; P.vr = 0; P.egri = 0; P.oran = 1;
    P.tile = T_YUMUSAK;
    P.kova = ad ? 1 : 0;
  }

  function puf2({ x, y, z, vx = 0, vy = 0, vz = 0, tile = T_YUMUSAK, c = 0xffffff, c2: cc2 = null, s = 1, s2 = 0, L = 1, g = 0, add = false, rot = 0, vr = 0, o = 1, egri = 1, oran = 1, ust = false, tx = 0, tz = 0 }) {
    const P = pts[pi++ % HAVUZ];
    P.x = x; P.y = y; P.z = z;
    P.vx = vx; P.vy = vy; P.vz = vz; P.tx = tx; P.tz = tz;
    P.s = s; P.s2 = s2; P.l = L; P.L = L;
    P.g = g; P.gr = 0; P.o = o;
    P.c1 = c; P.c2 = cc2;
    P.rot = rot; P.vr = vr; P.egri = egri; P.oran = oran;
    P.tile = tile;
    P.kova = ust ? 2 : (add ? 1 : 0);
  }

  // 2) Su Köpüğü & Şok Halkası Havuzu (420 slot → 2 InstancedMesh draw call!)
  const KOPUK_HAVUZ = 420;
  const kopuk = new Array(KOPUK_HAVUZ);
  let ki = 0;
  for (let i = 0; i < KOPUK_HAVUZ; i++) {
    kopuk[i] = { l: 0, L: 1, x: 0, z: 0, vx: 0, vz: 0, s: 1, sx: 1, sz: 1, o: .45, b: 1.6, rot: 0, vr: 0, c: 0xffffff, tile: K_YUMUSAK, kova: 0 };
  }
  const kKovalar = [
    instancedAtlasBatch(S, { atlas: KOPUK_ATLAS, kapasite: KOPUK_HAVUZ, yatay: true, blending: THREE.NormalBlending, depthTest: true, renderOrder: 2 }),
    instancedAtlasBatch(S, { atlas: KOPUK_ATLAS, kapasite: KOPUK_HAVUZ, yatay: true, blending: THREE.AdditiveBlending, depthTest: true, renderOrder: 2 })
  ];

  function iz(x, z, vx, vz, s, L, o = .45, b = 1.6) {
    const f = kopuk[ki++ % KOPUK_HAVUZ];
    f.x = x; f.z = z; f.vx = vx; f.vz = vz;
    f.s = s; f.sx = 1; f.sz = 1; f.l = L; f.L = L; f.o = o; f.b = b;
    f.rot = 0; f.vr = 0; f.c = 0xffffff; f.tile = K_YUMUSAK; f.kova = 0;
  }
  // 3-B Stilize Lagün Köpük Şeridi
  function izSerit(x, z, aci, vx, vz, boy = 4.2, en = 1.6, L = 1.45, o = .78, renk = 0xe8feff, b = .85) {
    const f = kopuk[ki++ % KOPUK_HAVUZ];
    f.x = x; f.z = z; f.vx = vx; f.vz = vz;
    f.s = 1; f.sx = boy; f.sz = en; f.l = L; f.L = L; f.o = o; f.b = b;
    f.rot = aci; f.vr = 0; f.c = renk; f.tile = K_SERIT; f.kova = 0;
  }
  // 2-B Suda Genişleyen Şok Halkası / Dönen Girdap Halkası
  function suHalkasi(x, z, basBoy, buyume, L, o = .9, renk = 0xffdf96, add = true, vr = 0) {
    const f = kopuk[ki++ % KOPUK_HAVUZ];
    f.x = x; f.z = z; f.vx = 0; f.vz = 0;
    f.s = basBoy; f.sx = 1; f.sz = 1; f.l = L; f.L = L; f.o = o; f.b = buyume;
    f.rot = R() * 6.283; f.vr = vr; f.c = renk; f.tile = K_SOK; f.kova = add ? 1 : 0;
  }

  // 3-B: Kesintisiz 3D Kurdele Arka İz Sistemi (Zero-GC halka tamponlu, %50 kısaltılmış & tüm gemilerde ortak!)
  function kurdeleOlustur(N = 22, bazOp = .80) {
    const pos = new Float32Array(N * 2 * 3);
    const uv = new Float32Array(N * 2 * 2);
    const alpha = new Float32Array(N * 2);
    const idx = [];
    for (let i = 0; i < N; i++) {
      uv[i * 4] = 0; uv[i * 4 + 1] = 0;
      uv[i * 4 + 2] = 1; uv[i * 4 + 3] = 0;
      if (i < N - 1) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1));
    geo.setIndex(idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: KURDELE_DOKU },
        uColor: { value: new THREE.Color(0xa6f0fa) },
      },
      vertexShader: `
        attribute float aAlpha;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vUv = uv;
          vAlpha = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uColor;
        varying vec2 vUv;
        varying float vAlpha;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          float a = tex.a * vAlpha;
          if (a < 0.004) discard;
          gl_FragColor = vec4(tex.rgb * uColor, a);
        }
      `,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.renderOrder = 3; S.add(mesh);
    // Önceden ayrılmış düğüm havuzu (her karede { ...bas } üretilmez!)
    const dugum = Array.from({ length: N }, () => ({ x: 0, z: 0, sx: 0, sz: 1, yas: 0, hiz: 0, olcek: 1, dist: 0 }));
    return { N, pos, alpha, uv, geo, mat, mesh, bazOp, dugum, len: 0, toplamDist: 0 };
  }
  const kurdeleler = new WeakMap();
  function kurdeleGizle(s) {
    const K = kurdeleler.get(s);
    if (K) { K.mesh.visible = false; K.len = 0; }
  }
  function kurdeleGuncelle(s, t, dt, olcek, _oyuncuMu) {
    let K = kurdeleler.get(s);
    if (!K) { K = kurdeleOlustur(22, .80); kurdeleler.set(s, K); }
    const c = Math.cos(s.h), sn = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h);
    const kx = s.x - c * 7.2 * olcek, kz = s.z - sn * 7.2 * olcek;
    const omur = 1.55;
    const maxMesafe = 26 * olcek;
    const gercekHiz = K.sonKx !== undefined ? Math.hypot(kx - K.sonKx, kz - K.sonKz) / Math.max(0.008, dt) : 0;
    K.sonKx = kx; K.sonKz = kz;
    const etkinHiz = Math.max(s.v || 0, gercekHiz);
    const hizOran = Math.min(1.18, etkinHiz / 13.5);

    if (K.len > 0 && Math.hypot(kx - K.dugum[0].x, kz - K.dugum[0].z) > 38) {
      K.len = 0;
    }

    for (let i = K.len - 1; i >= 0; i--) {
      K.dugum[i].yas += dt;
      if (K.dugum[i].yas > omur || (K.toplamDist - K.dugum[i].dist) > maxMesafe) K.len = i;
    }
    // Tek düğüm kaldığında (dur-kalk / liman / savaş beklemesi sonrası) K.len=1 dead-lock'unu önle!
    if (K.len < 2) K.len = 0;

    if (s.hp > 0 && etkinHiz > .28) {
      if (K.len < 2) {
        K.toplamDist = 0;
        const d0 = K.dugum[0], d1 = K.dugum[1];
        d0.x = kx; d0.z = kz; d0.sx = sx; d0.sz = sz; d0.yas = 0; d0.hiz = hizOran; d0.olcek = olcek; d0.dist = 0;
        d1.x = kx - c * .6; d1.z = kz - sn * .6; d1.sx = sx; d1.sz = sz; d1.yas = .03; d1.hiz = hizOran; d1.olcek = olcek; d1.dist = -.6;
        K.len = 2;
      } else {
        const ikinci = K.dugum[1];
        const d = Math.hypot(kx - ikinci.x, kz - ikinci.z);
        K.toplamDist = ikinci.dist + d;
        const bas = K.dugum[0];
        bas.x = kx; bas.z = kz; bas.sx = sx; bas.sz = sz; bas.yas = 0; bas.hiz = hizOran; bas.olcek = olcek; bas.dist = K.toplamDist;
        if (d >= 1.52) {
          const yeniLen = Math.min(K.N, K.len + 1);
          // Kuyruk düğümünü başa kaydır (0 yeni nesne!)
          const son = K.dugum[yeniLen - 1];
          for (let i = yeniLen - 1; i >= 1; i--) K.dugum[i] = K.dugum[i - 1];
          son.x = kx; son.z = kz; son.sx = sx; son.sz = sz; son.yas = 0; son.hiz = hizOran; son.olcek = olcek; son.dist = K.toplamDist;
          K.dugum[0] = son;
          K.len = yeniLen;
        }
      }
    }

    const len = K.len;
    if (len < 2) { K.mesh.visible = false; return; }
    K.mesh.visible = true;

    // Oyuncu ve NPC gemilerinde birebir aynı temiz lagün izi
    K.mat.uniforms.uColor.value.setRGB(.78, .97, 1.0);
    for (let i = 0; i < K.N; i++) {
      const p = K.dugum[i < len ? i : len - 1];
      const kYas = p.yas / omur;
      const kMes = (K.toplamDist - p.dist) / maxMesafe;
      const k = Math.min(1, Math.max(kYas, kMes));
      const gorunur = i < len ? 1 : 0;
      const yariEn = (1.22 + k * 2.45 * (.62 + p.hiz * .45)) * p.olcek;
      const lx = p.x - p.sx * yariEn, lz = p.z - p.sz * yariEn;
      const rx = p.x + p.sx * yariEn, rz = p.z + p.sz * yariEn;
      const ly = dalga(lx, lz, t) + .46, ry = dalga(rx, rz, t) + .46;
      const pi3 = i * 6;
      K.pos[pi3] = lx; K.pos[pi3 + 1] = ly; K.pos[pi3 + 2] = lz;
      K.pos[pi3 + 3] = rx; K.pos[pi3 + 4] = ry; K.pos[pi3 + 5] = rz;

      const giris = i === 0 ? .36 : Math.min(1, i / 1.8);
      const a = gorunur * giris * Math.pow(1 - k, 1.18) * K.bazOp * Math.min(1, .55 + p.hiz * .60);
      K.alpha[i * 2] = a;
      K.alpha[i * 2 + 1] = a;
      const vCoord = p.dist * .15;
      K.uv[i * 4 + 1] = vCoord;
      K.uv[i * 4 + 3] = vCoord;
    }
    K.geo.attributes.position.needsUpdate = true;
    K.geo.attributes.aAlpha.needsUpdate = true;
    K.geo.attributes.uv.needsUpdate = true;
  }

  // Su hattı köpük yakası (korundu)
  const suHattiMat = new THREE.MeshBasicMaterial({ map: SU_HATTI, transparent: true, opacity: .38, depthWrite: false, color: 0x8be4ee });
  const suHattiMesh = new THREE.Mesh(new THREE.PlaneGeometry(17.8, 6.2), suHattiMat);
  suHattiMesh.geometry.rotateX(-Math.PI / 2);
  suHattiMesh.renderOrder = 3; suHattiMesh.visible = false; S.add(suHattiMesh);

  // 3) Kırılıp yana devrilen 3D direkler: Zero-GC 10-slot havuz + paylaşımlı geometriler!
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: .85 });
  const yirtikYelMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: .95, side: THREE.DoubleSide });
  const direkGeo = new THREE.CylinderGeometry(.18, .28, 12.5, 7);
  const serenGeo = new THREE.CylinderGeometry(.11, .11, 6.8, 6);
  const bezGeo = new THREE.PlaneGeometry(5.6, 4.2);
  const ENKAZ_HAVUZ = 10;
  const enkaz3D = [];
  let enkazIdx = 0;
  for (let i = 0; i < ENKAZ_HAVUZ; i++) {
    const g = new THREE.Group();
    const direk = new THREE.Mesh(direkGeo, direkMat); direk.position.y = 6.2; g.add(direk);
    const seren = new THREE.Mesh(serenGeo, direkMat); seren.rotation.x = Math.PI / 2; seren.position.y = 9.2; g.add(seren);
    const bez = new THREE.Mesh(bezGeo, yirtikYelMat); bez.rotation.y = Math.PI / 2; bez.position.set(.2, 7.1, 0); g.add(bez);
    g.visible = false;
    S.add(g);
    enkaz3D.push({ g, aktif: false, t: 0, maxT: 4.4, yon: 1, olcek: 1, suyaVurdu: false, vx: 0, vz: 0 });
  }
  function kirikDirekFirlat(x, y, z, h, olcek = 1) {
    const d = enkaz3D[enkazIdx++ % ENKAZ_HAVUZ];
    d.aktif = true; d.t = 0; d.maxT = 4.4;
    d.yon = R() < .5 ? 1 : -1;
    d.olcek = olcek; d.suyaVurdu = false;
    d.vx = (R() - .5) * 3.5; d.vz = (R() - .5) * 3.5;
    d.g.scale.setScalar(olcek);
    d.g.position.set(x, y + 1.8, z);
    d.g.rotation.set(0, h, 0);
    d.g.visible = true;
  }

  const R = Math.random;
  const zamanli = [], yazilar = [], parlayan = [];
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const _m4 = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _scl = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _qRot = new THREE.Quaternion();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const _yAxis = new THREE.Vector3(0, 1, 0);

  // İsabet parlaması: geminin ağlarının üstüne eklemeli beyaz katman (ilk isabette bir kez kurulur).
  function parla(grup, sure = .12) {
    let P = grup.userData.parlama;
    if (!P) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      mat.visible = false; const ekle = [];
      grup.traverse(o => { if (o.isMesh && !o.userData.parlamaKatmani) ekle.push(o); });
      ekle.forEach(o => { const m = new THREE.Mesh(o.geometry, mat); m.userData.parlamaKatmani = true; m.renderOrder = 5; o.add(m); });
      P = grup.userData.parlama = { mat, l: 0, L: sure };
    }
    P.l = P.L = sure; if (!parlayan.includes(P)) parlayan.push(P);
  }
  function kritikYazi(hasar, x, y, z) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), cx = 512, cy = 220;
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * 6.283 + .08, a1 = a - .07, a2 = a + .07, r = i % 2 ? 330 : 250;
      const gr = g.createRadialGradient(cx, cy, 20, cx, cy, r); gr.addColorStop(0, 'rgba(255,240,170,.7)'); gr.addColorStop(1, 'rgba(255,170,40,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r * .62); g.lineTo(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r * .62); g.closePath(); g.fill();
    }
    const hale = g.createRadialGradient(cx, cy, 0, cx, cy, 230); hale.addColorStop(0, 'rgba(255,220,120,.55)'); hale.addColorStop(1, 'rgba(255,140,0,0)'); g.fillStyle = hale; g.fillRect(0, 0, 1024, 512);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const yaz = (metin, yy, boy, ust, orta, alt) => {
      g.font = `900 ${boy}px "Arial Black", Impact, sans-serif`;
      g.shadowColor = 'rgba(255,120,0,.95)'; g.shadowBlur = 34; g.lineWidth = boy * .2; g.strokeStyle = '#3a1000'; g.strokeText(metin, cx, yy);
      g.shadowBlur = 0; const gr = g.createLinearGradient(0, yy - boy / 2, 0, yy + boy / 2); gr.addColorStop(0, ust); gr.addColorStop(.5, orta); gr.addColorStop(1, alt);
      g.fillStyle = gr; g.fillText(metin, cx, yy); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.strokeText(metin, cx, yy - 2);
    };
    yaz('KRİTİK!', cy, 150, '#fffbe0', '#ffd23f', '#ff6a00');
    yaz('-' + hasar, cy + 165, 104, '#ffffff', '#ffe0d0', '#ff4a3a');
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.position.set(x, y, z); m.renderOrder = 13; m.scale.set(1, .5, 1); S.add(m); yazilar.push({ m, l: 1.7, L: 1.7, pop: true, w: 44 });
  }
  function yazi(metin, x, y, z, renk, boy = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.font = '900 64px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(30,10,0,.85)'; g.strokeText(metin, 256, 64); g.fillStyle = renk; g.fillText(metin, 256, 64);
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.scale.set(26 * boy, 6.5 * boy, 1); m.position.set(x, y, z); m.renderOrder = 12; S.add(m); yazilar.push({ m, l: 1.8, L: 1.8 });
  }
  function hasarYazi(metin, x, y, z, renk = '#fff6dc', boy = 1, kritik = false) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 144; const g = c.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = kritik
      ? '900 62px "Arial Black", Impact, -apple-system, sans-serif'
      : '900 58px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    g.shadowColor = kritik ? 'rgba(255,110,0,.95)' : 'rgba(0,0,0,.95)';
    g.shadowBlur = kritik ? 18 : 10;
    g.lineWidth = kritik ? 14 : 12;
    g.strokeStyle = kritik ? '#3a0e00' : 'rgba(14,8,4,.96)';
    g.strokeText(metin, 256, 72);
    g.shadowBlur = 0;
    if (kritik) {
      const gr = g.createLinearGradient(0, 34, 0, 110);
      gr.addColorStop(0, '#fffce0'); gr.addColorStop(.5, '#ffd84a'); gr.addColorStop(1, '#ff7a1a');
      g.fillStyle = gr;
    } else {
      g.fillStyle = renk;
    }
    g.fillText(metin, 256, 72);
    const t = new THREE.CanvasTexture(c);
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    const w = (kritik ? 34 : 23) * boy, h = w * (144 / 512);
    m.scale.set(w, h, 1);
    m.position.set(x + (R() - .5) * 6, y, z + (R() - .5) * 6);
    m.renderOrder = 15;
    S.add(m);
    const sure = kritik ? 1.65 : 1.25;
    yazilar.push({ m, l: sure, L: sure, kucuk: true, pop: kritik, w, h });
  }

  const e = {
    yazi, kritikYazi, hasarYazi, parla,
    puf, iz, izSerit, suHalkasi, kurdeleGizle,
    get istatistik() {
      return {
        parcacikDrawCalls: pKovalar.reduce((s, b) => s + (b.mesh.count > 0 ? 1 : 0), 0),
        parcacikAktif: pKovalar.reduce((s, b) => s + b.mesh.count, 0),
        kopukDrawCalls: kKovalar.reduce((s, b) => s + (b.mesh.count > 0 ? 1 : 0), 0),
        kopukAktif: kKovalar.reduce((s, b) => s + b.mesh.count, 0)
      };
    },
    gemiSuIzi(s, h0, t, fr, oyuncuMu = false, dt = 1 / 60, boyC = 1) {
      const olcek = s.gemiOlcek || (s.tip === 'boss' ? 1.42 : s.tip === 'buyuk' ? 1.24 : 1);
      if (oyuncuMu) {
        if (s.hp > 0) {
          const nefes = 1 + Math.sin(t * 2.4) * .035;
          suHattiMesh.visible = true;
          suHattiMesh.position.set(s.x, h0 + .32, s.z);
          suHattiMesh.rotation.y = s.h;
          suHattiMesh.scale.set(olcek * boyC * 1.05 * nefes, 1, olcek * 1.04 * nefes);
          suHattiMat.opacity = .30 + Math.min(.24, (s.v || 0) * .018);
        } else {
          suHattiMesh.visible = false;
        }
      }
      kurdeleGuncelle(s, t, dt, olcek, oyuncuMu);
      // Sinematik Pruva Köpüğü (Bow Spray — Zero-GC, 0 ekstra draw call): geminin burnu suyu yararken yanlara ince beyaz köpük & serpinti açar!
      if (s.hp > 0 && (s.v || 0) > 2.2) {
        const c = Math.cos(s.h), sn = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h);
        const hizK = Math.min(1.25, (s.v || 0) / 14);
        const aralik = oyuncuMu ? (hizK > .65 ? 2 : 3) : (hizK > .65 ? 4 : 6);
        if ((fr + ((s.ph || 0) * 10 | 0)) % aralik === 0) {
          const pruvaUzak = 6.75 * boyC * olcek;
          const bx = s.x + c * pruvaUzak, bz = s.z + sn * pruvaUzak;
          for (let yan = -1; yan <= 1; yan += 2) {
            const yx = bx + sx * yan * (.95 * olcek), yz = bz + sz * yan * (.95 * olcek);
            const dvx = sx * yan * (2.2 + hizK * 2.4) - c * (1.2 + hizK * 1.4);
            const dvz = sz * yan * (2.2 + hizK * 2.4) - sn * (1.2 + hizK * 1.4);
            iz(yx, yz, dvx, dvz, (1.15 + hizK * .7) * olcek, .52 + hizK * .22, .34 + hizK * .16, 1.35);
          }
          if (oyuncuMu && hizK > .48 && R() < .55) {
            const yan = R() < .5 ? -1 : 1;
            puf2({
              x: bx + sx * yan * (.8 * olcek),
              y: h0 + .55,
              z: bz + sz * yan * (.8 * olcek),
              vx: sx * yan * (3.2 + R() * 2.4) + c * (s.v * .35),
              vy: 1.5 + R() * 1.6 * hizK,
              vz: sz * yan * (3.2 + R() * 2.4) + sn * (s.v * .35),
              tile: T_YUMUSAK, c: 0xf0fcff, s: (.48 + R() * .32) * olcek, s2: (1.05 + R() * .4) * olcek,
              L: .34 + R() * .16, g: .85, o: .52, egri: 0
            });
          }
        }
      }
    },
    // 1-C: Keskin, parlak altın-beyaz tracer izi (Kar Güllesi için bembeyaz kar tozu; Barutlu atış için kor-kehribar alev & barut kıvılcım kuyruğu!)
    gulleIzi(ax, ay, az, bx, by, bz, dusman, agir = false, karMi = false, barutlu = false) {
      const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.min(8, Math.round(L / .85)));
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
        if (karMi) {
          puf2({ x, y, z, vy: .18, tile: T_YUMUSAK, c: 0xffffff, c2: 0xd4f0ff, s: agir ? 1.12 : .78, s2: agir ? 1.95 : 1.42, L: .34 + R() * .10, o: .88, add: false, egri: 0 });
          if (R() < .48) puf2({ x, y, z, vx: (R() - .5) * 2.5, vy: .45 + R() * 1.2, vz: (R() - .5) * 2.5, tile: T_YUMUSAK, c: 0xffffff, c2: 0xe6f6ff, s: .34, s2: .62, L: .36, g: .45, o: .84, add: true, egri: 0 });
          if (barutlu && R() < .52) puf2({ x, y, z, vx: (R() - .5) * 3.0, vy: .7 + R() * 1.6, vz: (R() - .5) * 3.0, c: 0xffb238, c2: 0xff4e14, s: .30, s2: .55, L: .34, g: .65, o: .92, add: true, egri: 0 });
        } else if (barutlu) {
          puf2({ x, y, z, vy: .42, tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff0a6, c2: 0xe04810, s: agir ? .96 : .78, s2: agir ? 1.72 : 1.42, L: .34 + R() * .10, o: .94, add: true, egri: 0 });
          if (R() < .58) puf2({ x, y, z, vx: (R() - .5) * 2.8, vy: .9 + R() * 2.0, vz: (R() - .5) * 2.8, c: i % 2 ? 0xffd268 : 0xff6e1a, s: .28, L: .38, g: .72, add: true, egri: 0 });
          if (R() < .24) puf2({ x, y, z, vy: .6, tile: T_DUMAN, c: 0x5c4636, c2: 0x1e1814, s: .46, s2: 1.25, L: .48, o: .42, egri: 0 });
        } else if (agir) {
          puf2({ x, y, z, vy: .45, tile: T_ATES0 + ((R() * 3) | 0), c: 0xffe290, c2: 0xd94816, s: .72, s2: 1.35, L: .32 + R() * .08, o: .92, add: true, egri: 0 });
          if (R() < .35) puf2({ x, y, z, vx: (R() - .5) * 2.0, vy: .9 + R() * 1.6, vz: (R() - .5) * 2.0, c: 0xffb84a, s: .22, L: .35, g: .6, add: true, egri: 0 });
        } else {
          puf2({ x, y, z, vy: .25, c: dusman ? 0xff9270 : 0xffe096, c2: dusman ? 0x9e5042 : 0xc8b48e, s: .36, s2: .72, L: .28 + R() * .08, o: .82, add: true, egri: 0 });
        }
      }
    },
    fitil(px, py, pz, k, gemiVx = 0, gemiVz = 0) {
      puf2({ x: px + (R() - .5) * .4, y: py + R() * .3, z: pz + (R() - .5) * .4, c: k > .65 ? 0xfff4c0 : 0xffa53a, s: .7 + k * 1.3, L: .09 + R() * .05, add: true, egri: 0, ust: true, tx: gemiVx, tz: gemiVz });
      if (R() < .6) puf2({ x: px, y: py + .3, z: pz, vx: (R() - .5) * 3, vy: 2.5 + R() * 3, vz: (R() - .5) * 3, c: 0xffd27a, s: .18 + R() * .12, L: .35, g: .5, add: true, egri: 0, ust: true, tx: gemiVx, tz: gemiVz });
      if (R() < .2) puf2({ x: px, y: py + .5, z: pz, vy: 1.2, tile: T_DUMAN, c: 0xcfcac2, s: .6, s2: 1.6, L: .6, o: .45 });
    },
    namlu(o, dx, dz, agir = false, gemiVx = 0, gemiVz = 0, olcek = 1, barutlu = false) {
      const m = (agir ? 1.32 : 1) * (barutlu ? 1.36 : 1) * Math.max(.86, Math.min(1.32, olcek));
      // Parlama ve alev geminin hızını aynen taşır (namluda kalır); duman ve kıvılcım geride süzülür.
      const mvx = gemiVx * .48, mvz = gemiVz * .48;
      // Uzak bordadan ateşte alev yelkenin üstüne binmez, arkasında kalır. Kameraya doğru 1.6m kaydırma (ortografik: ekranda yeri değişmez)
      // yakın bordada alevi küpeştenin kesmesini önler.
      o.addScaledVector(KAMERA_YON, 1.6 * olcek);
      puf2({ x: o.x + dx * .32, y: o.y + .18, z: o.z + dz * .32, vx: dx * 3.0, vz: dz * 3.0, tx: gemiVx, tz: gemiVz, tile: T_YUMUSAK, c: barutlu ? 0xffe8a6 : 0xfff8de, s: 1.85 * m, s2: (barutlu ? 5.1 : 4.2) * m, L: barutlu ? .17 : .13, add: true, egri: 0 });
      puf2({ x: o.x + dx * .52, y: o.y + .20, z: o.z + dz * .52, vx: dx * (barutlu ? 5.6 : 4.5), vz: dz * (barutlu ? 5.6 : 4.5), tx: gemiVx, tz: gemiVz, tile: T_ATES0 + ((R() * 3) | 0), c: barutlu ? 0xffef9e : 0xffe288, c2: barutlu ? 0xe8420c : 0xd65a18, s: 1.85 * m, s2: (barutlu ? 4.3 : 3.5) * m, L: barutlu ? .28 : .22, add: true, rot: R() * 6.28, egri: 0 });
      if (barutlu) {
        // Barutlu atışa özel ikinci kor alev jeti & koyu barut duman bulutu (0 GC, aynı InstancedMesh havuzu!)
        puf2({ x: o.x + dx * .86, y: o.y + .24, z: o.z + dz * .86, vx: dx * 7.2, vy: .45, vz: dz * 7.2, tx: gemiVx, tz: gemiVz, tile: T_ATES0 + ((R() * 3) | 0), c: 0xffc85c, c2: 0xb82808, s: 1.55 * m, s2: 3.8 * m, L: .30, add: true, rot: R() * 6.28, egri: 0 });
        puf2({ x: o.x + dx * .75, y: o.y + .34, z: o.z + dz * .75, vx: mvx * .7 + dx * 3.8, vy: 1.3, vz: mvz * .7 + dz * 3.8, tile: T_DUMAN, c: 0x584434, c2: 0x1a1512, s: 1.45 * m, s2: 5.4 * m, L: .95, o: .72, rot: R() * 6.28, vr: (R() - .5) * .7, egri: 0 });
      }
      for (let i = 0; i < (barutlu ? 3 : agir ? 3 : 2); i++) {
        const sp = (4.6 + i * 2.6) * m;
        puf2({ x: o.x + dx * (.48 + i * .58), y: o.y + .18 + i * .14, z: o.z + dz * (.48 + i * .58), vx: mvx * .82 + dx * sp, vy: .5 + i * .3, vz: mvz * .82 + dz * sp,
          tile: T_HALKA, c: barutlu ? 0xffe0b2 : 0xf4f6f8, c2: barutlu ? 0x6e5440 : 0x9aa4ad, s: (1.15 + i * .38) * m, s2: (4.4 + i * 1.35) * m, L: .55 + i * .12, o: barutlu ? .76 : .66, rot: R() * 6.28, vr: (R() - .5) * .6, egri: 0 });
      }
      const kivSay = barutlu ? (agir ? 13 : 10) : (agir ? 7 : 4);
      for (let i = 0; i < kivSay; i++) {
        const sp = ((barutlu ? 10.5 : 8.8) + R() * (barutlu ? 12.5 : 9.5)) * m;
        puf2({ x: o.x + dx * .35, y: o.y + .16, z: o.z + dz * .35, vx: mvx * .6 + dx * sp + (R() - .5) * 4.8, vy: 1.5 + R() * 4.0, vz: mvz * .6 + dz * sp + (R() - .5) * 4.8, c: i % 2 ? 0xffe896 : (barutlu ? 0xff6218 : 0xff9a38), s: ((barutlu ? .27 : .22) + R() * .14) * m, L: (barutlu ? .48 : .38) + R() * .22, g: .95, add: true, egri: 0 });
      }
    },
    patlama(p, t, b = 1.65, vx = 0, vz = 0) {
      const y = dalga(p.x, p.z, t) + 2.2;
      const mvx = vx * .35, mvz = vz * .35;
      puf2({ x: p.x, y: y + .6, z: p.z, vx: mvx, vz: mvz, tile: T_YUMUSAK, c: 0xfff8de, s: 3.8 * b, s2: 8.8 * b, L: .19, add: true, egri: 0, ust: true });
      const n = 5 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, d = (.6 + R() * 1.7) * b;
        puf2({ x: p.x + Math.cos(a) * d, y: y + R() * 1.6 * b, z: p.z + Math.sin(a) * d, vx: mvx + Math.cos(a) * 2.2, vy: 1.5 + R() * 1.4, vz: mvz + Math.sin(a) * 2.2,
          tile: T_ATES0 + ((R() * 3) | 0), c: 0xffffff, c2: 0x6e2e12, s: (2.8 + R()) * b, s2: (6.2 + R() * 2.2) * b, L: 1.05 + R() * .4, rot: R() * 6.28, vr: (R() - .5) * .9 });
      }
      for (let i = 0; i < 3; i++) puf2({ x: p.x + (R() - .5) * b, y: y + .9, z: p.z + (R() - .5) * b, vx: mvx, vz: mvz, tile: T_ATES0 + ((R() * 3) | 0), c: 0xffdf8c, s: 2.5 * b, s2: 5.4 * b, L: .42, add: true, rot: R() * 6.28, ust: true });
      for (let i = 0; i < 5; i++) puf2({ x: p.x + (R() - .5) * 2 * b, y: y + 1.1, z: p.z + (R() - .5) * 2 * b, vx: mvx * .6 + (R() - .5) * 1.8, vy: 2.8 + R() * 2.2, vz: mvz * .6 + (R() - .5) * 1.8,
        tile: T_DUMAN, c: 0x6e5e4e, c2: 0x24201c, s: 2.7 * b, s2: (7.8 + R() * 2.5) * b, L: 2.5 + R() * .8, o: .84, rot: R() * 6.28, vr: (R() - .5) * .45 });
      for (let i = 0; i < 18; i++) {
        const a = R() * 6.283, sp = (6 + R() * 11) * Math.sqrt(b);
        puf2({ x: p.x, y: y + .8, z: p.z, vx: Math.cos(a) * sp, vy: 8 + R() * 10, vz: Math.sin(a) * sp, tile: T_KIYMIK, c: 0xffffff, s: (.24 + R() * .3) * b, oran: 4.6,
          L: 1.1 + R() * .5, g: 1.15, rot: R() * 6.28, vr: (R() - .5) * 20, egri: 1 });
      }
      for (let i = 0; i < 14; i++) {
        const a = R() * 6.283, sp = (7 + R() * 12) * Math.sqrt(b);
        puf2({ x: p.x, y: y + 1, z: p.z, vx: Math.cos(a) * sp, vy: 6 + R() * 10, vz: Math.sin(a) * sp, c: i % 2 ? 0xffe48a : 0xff7824, s: .34 * Math.sqrt(b), L: .65 + R() * .45, g: .95, add: true, egri: 0, ust: true });
      }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * 1.5, p.z + Math.sin(a) * 1.5, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 1.8, .9, .45, 1.8); }
    },
    kritik(p, t) {
      const y = dalga(p.x, p.z, t) + 2.5;
      for (let i = 0; i < 3; i++) puf(p.x, y + 1, p.z, 0, .5, 0, i ? 0xbfe8ff : 0xffffff, 3 + i * 1.5, .35 + i * .12, 0, 4, true);
      for (let i = 0; i < 18; i++) { const a = R() * 6.283, sp = 6 + R() * 8; puf(p.x, y, p.z, Math.cos(a) * sp, 3 + R() * 6, Math.sin(a) * sp, i % 2 ? 0xffd27a : 0xfff0a0, .45 + R() * .3, .7, .6, -.3, true); }
      e.patlama(p, t, 2.1);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; iz(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, Math.cos(a) * 9, Math.sin(a) * 9, 2.2, 1.2, .6, 2); }
    },
    // Seçenek 4 — Alevli Enkaz & Kor Fırtınası (Sinematik +%55 büyük, geniş dağılım, tüm gemi boylarında kamera açısına net görünür, Zero-GC)
    gemiPatlamasi(mesh, t, olcek = 1) {
      const gemiBoy = Math.max(olcek || 1, mesh?.scale?.x || 1);
      const m = gemiBoy * 1.55;
      const sm = Math.sqrt(m);
      const wx = mesh.position.x, wz = mesh.position.z;
      const y0 = dalga(wx, wz, t) + 2.6 * gemiBoy;

      // Ortografik kamerada KAMERA_YON boyunca ileri kaydırma: ekrandaki merkez pikselini bozmadan
      // büyük gemi gövde/yelkenlerinin önüne çıkarır (büyük/küçük tüm gemilerde %100 görünür).
      const camIleri = 13.5 * gemiBoy;
      const cx = wx + KAMERA_YON.x * camIleri;
      const cy = y0 + KAMERA_YON.y * camIleri;
      const cz = wz + KAMERA_YON.z * camIleri;

      // 1) Sinematik anlık çekirdek parlaması
      puf2({ x: cx, y: cy + 1.2 * m, z: cz, tile: T_YUMUSAK, c: 0xfffce8, c2: 0xff7814, s: 7.5 * m, s2: 22 * m, L: .24, add: true, egri: 0, ust: true });

      // 2) Geniş çift kor şok halkası + temiz batış köpük halkası (su yüzeyinde)
      suHalkasi(wx, wz, 6.5 * m, 6.4, .58, 1.0, 0xff8c24, true, .8);
      suHalkasi(wx, wz, 4.5 * m, 4.8, 1.0, .88, 0xffe494, true, -.5);
      zamanli.push({ k: .36, f: () => suHalkasi(wx, wz, 5.8 * m, 3.4, 1.45, .68, 0xe0faff, false, .3) });

      // 3) Sinematik yüksek kontrastlı ateş çekirdeği (12 parça, her zaman kamera önünde)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283 + R() * .35, d = (1.2 + R() * 2.6) * m;
        puf2({
          x: cx + Math.cos(a) * d, y: cy + R() * 2.2 * m, z: cz + Math.sin(a) * d,
          vx: Math.cos(a) * (4.8 + R() * 5.2) * sm, vy: (5.2 + R() * 5.8) * sm, vz: Math.sin(a) * (4.8 + R() * 5.2) * sm,
          tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff2ad, c2: 0xc42204,
          s: (3.6 + R() * 2.0) * m, s2: (8.6 + R() * 3.4) * m,
          L: .58 + R() * .34, rot: R() * 6.28, vr: (R() - .5) * 1.4, add: true, ust: true
        });
      }

      // 4) 360° geniş yarıçaplı sinematik kor fırtınası (64 parlak kor kıvılcımı)
      for (let i = 0; i < 64; i++) {
        const a = R() * 6.283, sp = (22 + R() * 36) * sm;
        puf2({
          x: cx + (R() - .5) * 4.0 * m, y: cy + R() * 1.8 * m, z: cz + (R() - .5) * 4.0 * m,
          vx: Math.cos(a) * sp, vy: 16 + R() * 24, vz: Math.sin(a) * sp,
          c: i % 3 === 0 ? 0xfff8c4 : 0xff7a14, c2: 0xd41e00,
          s: (1.25 + R() * 1.05) * m, s2: .24 * m, oran: 2.8,
          L: 1.0 + R() * .85, g: .92, rot: a, add: true, egri: 0, ust: true
        });
      }

      // 5) Geniş alana savrulan yanan ahşap enkaz kalasları (34 parça — kamera önünde)
      for (let i = 0; i < 34; i++) {
        const a = R() * 6.283, sp = (16 + R() * 26) * sm;
        puf2({
          x: cx + (R() - .5) * 4.2 * m, y: cy + R() * 1.4 * m, z: cz + (R() - .5) * 4.2 * m,
          vx: Math.cos(a) * sp, vy: 14 + R() * 18, vz: Math.sin(a) * sp,
          tile: T_KIYMIK, c: i % 2 === 0 ? 0xff8828 : 0x8a5226, c2: 0x221008,
          s: (.62 + R() * .52) * m, oran: 4.6,
          L: 1.45 + R() * .65, g: 1.12, rot: R() * 6.28, vr: (R() - .5) * 20, egri: 1
        });
      }

      // 6) Geniş yarıçapta suya düşen yanan parçaların cızırdayan buharı (10 nokta)
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * 6.283 + R() * .4, d = (13.0 + R() * 18.0) * m;
        const bx = wx + Math.cos(a) * d, bz = wz + Math.sin(a) * d;
        zamanli.push({ k: .50 + k * .08, f: tt => {
          const by = dalga(bx, bz, tt) + .8;
          puf2({
            x: bx, y: by, z: bz, vx: (R() - .5) * 2.0, vy: 4.5 + R() * 3.0, vz: (R() - .5) * 2.0,
            tile: T_DUMAN, c: 0xeefbff, c2: 0x70c4dc, s: 2.6 * m, s2: 7.2 * m, L: .75 + R() * .25, o: .62, rot: R() * 6.28
          });
          iz(bx, bz, Math.cos(a) * 3.2, Math.sin(a) * 3.2, 2.6 * m, 1.2, .58, 1.6);
        } });
      }

      // 7) İnce yükselen is şeridi (6 parça — düşük opaklık, sinematik ama görüşü kapatmaz)
      for (let i = 0; i < 6; i++) {
        const a = R() * 6.283, d = R() * 3.2 * m;
        puf2({
          x: cx + Math.cos(a) * d, y: cy + 1.8 * m + R() * 2.0 * m, z: cz + Math.sin(a) * d,
          vx: Math.cos(a) * 1.8, vy: (5.2 + R() * 3.2) * sm, vz: Math.sin(a) * 1.8,
          tile: T_DUMAN, c: 0x352a24, c2: 0x0f1216, s: 2.8 * m, s2: (8.4 + R() * 2.8) * m,
          L: 1.65 + R() * .55, o: .42, rot: R() * 6.28, vr: (R() - .5) * .4
        });
      }
    },
    kalkanKivilcim(p, t) { const y = dalga(p.x, p.z, t) + 3; for (let i = 0; i < 10; i++) { const a = R() * 6.283; puf(p.x, y, p.z, Math.cos(a) * 5, 2 + R() * 3, Math.sin(a) * 5, 0x7fe8ff, .5 + R() * .4, .45, 0, 1); } },
    // Zero-GC Kale Gemisi Doğuş Efekti: aile renginde çift su şok halkası + yükselen sis & kor sütunu (0 yeni nesne!)
    gemiDogus(x, z, renkHex = 0x3ef5a8, olcek = 1, t = 0) {
      const m = olcek || 1;
      const y0 = dalga(x, z, t) + .8;
      // 1) Aile renginde parlak çift şok halkası + beyaz köpük dalgası
      suHalkasi(x, z, 5.5 * m, 5.8, 1.35, .95, renkHex, true, .85);
      suHalkasi(x, z, 3.2 * m, 4.4, 1.65, .78, 0xe8fbff, false, -.45);
      // 2) Denizden yükselen gizemli sis / su sütunu (12 parçacık)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283 + R() * .35, r0 = (2.0 + R() * 3.8) * m;
        puf2({
          x: x + Math.cos(a) * r0, y: y0 + R() * 1.6, z: z + Math.sin(a) * r0,
          vx: Math.cos(a) * (1.2 + R() * 1.4), vy: 4.5 + R() * 4.5, vz: Math.sin(a) * (1.2 + R() * 1.4),
          tile: T_DUMAN, c: 0xdff8ff, c2: renkHex,
          s: (2.2 + R() * 1.3) * m, s2: (5.8 + R() * 2.2) * m, L: 1.35 + R() * .55, o: .62, rot: R() * 6.28, vr: (R() - .5) * .8
        });
      }
      // 3) Yukarı süzülen aile rengi ışık/kor kıvılcımları (16 parçacık, additive)
      for (let i = 0; i < 16; i++) {
        const a = R() * 6.283, r0 = (1.5 + R() * 5.2) * m;
        puf2({
          x: x + Math.cos(a) * r0, y: y0 + .6 + R() * 2.5, z: z + Math.sin(a) * r0,
          vx: Math.cos(a) * (1.8 + R() * 2.4), vy: 6.5 + R() * 7.5, vz: Math.sin(a) * (1.8 + R() * 2.4),
          tile: T_YUMUSAK, c: i % 3 === 0 ? 0xffffff : renkHex,
          s: (.55 + R() * .48) * m, s2: .12, L: .85 + R() * .55, add: true, egri: 0, ust: true
        });
      }
      // 4) Etrafta dağılan 8 köpük halkası izi
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        iz(x + Math.cos(a) * 3.5 * m, z + Math.sin(a) * 3.5 * m, Math.cos(a) * 5.5, Math.sin(a) * 5.5, 2.3 * m, 1.4, .65, 1.7);
      }
    },
    // Zero-GC Sinematik Su Sıçraması: dikey beyaz-turkuaz su sütunu + parlak damlacık tacı + genişleyen çift köpük şok halkası (0 yeni nesne!)
    sicrama(p) {
      // 1) Merkez fışkıran yüksek su sütunu (6 parçacık, InstancedMesh havuzundan)
      for (let i = 0; i < 6; i++) {
        const a = R() * 6.283, d = R() * .75;
        puf2({
          x: p.x + Math.cos(a) * d, y: p.y + .35, z: p.z + Math.sin(a) * d,
          vx: Math.cos(a) * (.4 + R() * 1.1), vy: 11.5 + R() * 9.5, vz: Math.sin(a) * (.4 + R() * 1.1),
          tile: T_YUMUSAK, c: i < 3 ? 0xffffff : 0xc8f6ff, c2: 0x9ce8f5,
          s: 1.05 + R() * .65, s2: 2.7 + R() * 1.3, L: .78 + R() * .34, g: 1.08, o: .92, egri: 1
        });
      }
      // 2) Dışa serpilen parlak su damlacıkları (9 parçacık)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283 + R() * .4, sp = 2.6 + R() * 4.2;
        puf2({
          x: p.x + Math.cos(a) * .5, y: p.y + .5, z: p.z + Math.sin(a) * .5,
          vx: Math.cos(a) * sp, vy: 6.2 + R() * 6.5, vz: Math.sin(a) * sp,
          tile: T_YUMUSAK, c: i % 2 ? 0xffffff : 0xdbfaff,
          s: .52 + R() * .34, s2: .85, L: .65 + R() * .32, g: 1.25, o: .88, egri: 0
        });
      }
      // 3) Suda genişleyen keskin çift şok köpük halkası + 6 yayılan köpük parçası (0 GC)
      suHalkasi(p.x, p.z, 2.6, 3.8, .92, .90, 0xeefcff, false, .35);
      suHalkasi(p.x, p.z, 1.5, 2.4, 1.25, .62, 0xa8efff, false, -.25);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283 + R() * .3;
        iz(p.x + Math.cos(a) * 1.0, p.z + Math.sin(a) * 1.0, Math.cos(a) * 4.8, Math.sin(a) * 4.8, 1.9, 1.35, .58, 1.5);
      }
    },
    yangin(mesh, hp, dt) {
      if (hp >= 60) return; const k = hp <= 0 ? 3 : hp < 30 ? 2 : 1;
      if (R() < dt * 16 * k) { const rx = (R() - .5) * 10, rz = (R() - .5) * 2.5, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + .5, rz)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5) * .6, vy: 2.5 + R() * 2.5, vz: (R() - .5) * .6, tile: T_ATES0 + ((R() * 3) | 0), c: 0xffffff, c2: 0xa04a1a, s: .9 + R() * .5, s2: .4, L: .6, rot: R() * 6.28, vr: (R() - .5) * 2 }); }
      if (R() < dt * 5 * k) { const rx = (R() - .5) * 10, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + 1.5, 0)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5), vy: 3 + R() * 2, vz: (R() - .5), tile: T_DUMAN, c: k > 1 ? 0x3a3430 : 0x7a7068, c2: 0x222020, s: 1.4 + R() * .6, s2: 4.5 + R() * 1.5, L: 2.4, o: .75, rot: R() * 6.28, vr: (R() - .5) * .5 }); }
    },
    guncelle(dt, t, gorunurTest = null) {
      for (let i = parlayan.length - 1; i >= 0; i--) { const P = parlayan[i]; P.l -= dt; const o = Math.max(0, P.l / P.L) * .85; P.mat.opacity = o; P.mat.visible = o > 0; if (P.l <= 0) parlayan.splice(i, 1); }
      for (let i = zamanli.length - 1; i >= 0; i--) { const z = zamanli[i]; z.k -= dt; if (z.k <= 0) { z.f(t); zamanli.splice(i, 1); } }
      for (let i = yazilar.length - 1; i >= 0; i--) {
        const Y = yazilar[i]; Y.l -= dt; if (Y.l <= 0) { S.remove(Y.m); Y.m.material.map.dispose(); Y.m.material.dispose(); yazilar.splice(i, 1); continue; }
        const k = Y.l / Y.L;
        if (Y.pop) {
          const tt = Y.L - Y.l, b = tt < .12 ? .35 + 1.1 * (tt / .12) : tt < .26 ? 1.45 - .45 * ((tt - .12) / .14) : 1 + (tt - .26) * .05;
          const hh = Y.h || Y.w * .5;
          Y.m.scale.set(Y.w * b, hh * b, 1); Y.m.material.rotation = tt < .35 ? Math.sin(tt * 55) * .025 * (1 - tt / .35) : 0;
          Y.m.position.y += dt * (tt > .4 ? 8.5 : 3.5); Y.m.material.opacity = Math.min(1, k * 2.8);
        } else if (Y.kucuk) {
          Y.m.position.y += dt * 8.5; Y.m.material.opacity = Math.min(1, k * 2.4);
          const b = 1 + (1 - k) * .12; Y.m.scale.set(Y.w * b, Y.h * b, 1);
        } else { Y.m.position.y += dt * 6; Y.m.material.opacity = Math.min(1, k * 2.5); const b = 1 + (1 - k) * .25; Y.m.scale.set(26 * b, 6.5 * b, 1); }
      }

      // 1) Parçacık InstancedMesh Batch güncellemesi (3 kova → max 3 draw call!)
      pKovalar[0].sayac = pKovalar[1].sayac = pKovalar[2].sayac = 0;
      for (let i = 0; i < HAVUZ; i++) {
        const P = pts[i];
        if (P.l <= 0) continue;
        P.l -= dt;
        if (P.l <= 0) continue;
        P.vy -= P.g * 14 * dt;
        P.x += (P.vx + P.tx) * dt; P.y += P.vy * dt; P.z += (P.vz + P.tz) * dt;
        P.vx *= .97; P.vz *= .97;
        if (P.vr) P.rot += P.vr * dt;

        // Görünür alan dışındaki parçacıklar GPU'ya yüklenmez
        if (gorunurTest && !gorunurTest(P.x, P.z)) continue;

        const k = P.l / P.L;
        const sc = P.s2 ? P.s + (P.s2 - P.s) * (1 - k * k * k) : Math.max(.01, P.s * (1 + (1 - k) * P.gr));
        const alpha = P.o * (P.egri ? Math.min(1, k * 2.2) : k);
        if (alpha <= .004) continue;

        const b = pKovalar[P.kova];
        const idx = b.sayac++;
        _pos.set(P.x, P.y, P.z);
        if (P.rot) { _qRot.setFromAxisAngle(_zAxis, P.rot); _q.copy(KAMERA_DONUS).multiply(_qRot); }
        else _q.copy(KAMERA_DONUS);
        _scl.set(sc * P.oran, sc, 1);
        _m4.compose(_pos, _q, _scl);
        b.mesh.setMatrixAt(idx, _m4);

        c1.setHex(P.c1);
        if (P.c2 !== null) {
          c2.setHex(P.c2);
          c1.lerp(c2, Math.min(1, Math.max(0, (1 - k) - .3) * 1.9));
        }
        const i3 = idx * 3;
        b.aColor[i3] = c1.r; b.aColor[i3 + 1] = c1.g; b.aColor[i3 + 2] = c1.b;
        b.aAlpha[idx] = alpha;
        const uv = ATLAS_TILE_UV[P.tile];
        const i4 = idx * 4;
        b.aTile[i4] = uv[0]; b.aTile[i4 + 1] = uv[1]; b.aTile[i4 + 2] = uv[2]; b.aTile[i4 + 3] = uv[3];
      }
      for (let k = 0; k < 3; k++) {
        const b = pKovalar[k];
        b.mesh.count = b.sayac;
        if (b.sayac > 0 || b.onceki > 0) {
          b.mesh.instanceMatrix.needsUpdate = true;
          b.colAttr.needsUpdate = true;
          b.alpAttr.needsUpdate = true;
          b.tilAttr.needsUpdate = true;
          b.onceki = b.sayac;
        }
      }

      // 2) Su Köpüğü & Şok Halkası InstancedMesh Batch güncellemesi (2 kova → max 2 draw call!)
      kKovalar[0].sayac = kKovalar[1].sayac = 0;
      for (let i = 0; i < KOPUK_HAVUZ; i++) {
        const f = kopuk[i];
        if (f.l <= 0) continue;
        f.l -= dt;
        if (f.l <= 0) continue;
        f.x += f.vx * dt; f.z += f.vz * dt;
        if (f.vr) f.rot += f.vr * dt;

        if (gorunurTest && !gorunurTest(f.x, f.z)) continue;

        const k = f.l / f.L;
        const alpha = f.o * k;
        if (alpha <= .004) continue;

        const b = kKovalar[f.kova];
        const idx = b.sayac++;
        const sc = f.s * (1 + (1 - k) * f.b);
        _pos.set(f.x, dalga(f.x, f.z, t) + .30, f.z);
        _q.setFromAxisAngle(_yAxis, f.rot);
        _scl.set(sc * f.sx, 1, sc * f.sz);
        _m4.compose(_pos, _q, _scl);
        b.mesh.setMatrixAt(idx, _m4);

        c1.setHex(f.c);
        const i3 = idx * 3;
        b.aColor[i3] = c1.r; b.aColor[i3 + 1] = c1.g; b.aColor[i3 + 2] = c1.b;
        b.aAlpha[idx] = alpha;
        const uv = KOPUK_TILE_UV[f.tile];
        const i4 = idx * 4;
        b.aTile[i4] = uv[0]; b.aTile[i4 + 1] = uv[1]; b.aTile[i4 + 2] = uv[2]; b.aTile[i4 + 3] = uv[3];
      }
      for (let k = 0; k < 2; k++) {
        const b = kKovalar[k];
        b.mesh.count = b.sayac;
        if (b.sayac > 0 || b.onceki > 0) {
          b.mesh.instanceMatrix.needsUpdate = true;
          b.colAttr.needsUpdate = true;
          b.alpAttr.needsUpdate = true;
          b.tilAttr.needsUpdate = true;
          b.onceki = b.sayac;
        }
      }

      // 3) Kırılıp yana devrilen 3D direk havuzu
      for (let i = 0; i < ENKAZ_HAVUZ; i++) {
        const d = enkaz3D[i];
        if (!d.aktif) continue;
        d.t += dt;
        if (d.t >= d.maxT) { d.aktif = false; d.g.visible = false; continue; }
        const dev = Math.min(1, d.t / 1.05);
        d.g.rotation.x = d.yon * (dev * dev) * (Math.PI * .52);
        d.g.position.x += d.vx * dt * Math.max(.1, 1 - d.t * .35);
        d.g.position.z += d.vz * dt * Math.max(.1, 1 - d.t * .35);
        if (dev >= 1 && !d.suyaVurdu) {
          d.suyaVurdu = true;
          suHalkasi(d.g.position.x, d.g.position.z, 3.5 * d.olcek, 3.4, 1.1, .75, 0xe8fbff, false, 0);
        }
        if (d.t > 1.3) d.g.position.y -= dt * 1.8;
      }
    }
  };
  return e;
}

// Jilet gibi net 2D Ekran-Uzayı İsim & Can Plakası (WebGL Sprite bulanıklığı yok, 0 CanvasTexture yüklemesi → daha yüksek FPS!)
let _canKamera = null;
let _canKatman = null;
const _canProj = new THREE.Vector3();
let _canVpW = typeof innerWidth === 'number' ? innerWidth : 1280;
let _canVpH = typeof innerHeight === 'number' ? innerHeight : 720;
if (typeof addEventListener === 'function') {
  addEventListener('resize', () => { _canVpW = innerWidth; _canVpH = innerHeight; });
}

// Harita PvP Lideri — A Stili Taşan Zırhlı Plaka içi önbellekli 3 kademeli Kurukafa SVG'leri (Zero-GC)
function _pvpKurukafaUret(kemik, metal, goz, boynuz, tac) {
  return `<svg viewBox="0 0 34 34" width="26" height="26" aria-hidden="true">` +
    `<path d="M3 29 L31 5 M31 29 L3 5" stroke="${metal}" stroke-width="3.2" stroke-linecap="round"/>` +
    `<circle cx="4.5" cy="6.2" r="2" fill="${metal}"/><circle cx="29.5" cy="6.2" r="2" fill="${metal}"/>` +
    (boynuz ? `<path d="M9 14 C4 12, 3 7, 7 5 C6.5 9, 8 10.5, 10.5 11.5 Z" fill="${metal}" stroke="#1c0905" stroke-width="1"/><path d="M25 14 C30 12, 31 7, 27 5 C27.5 9, 26 10.5, 23.5 11.5 Z" fill="${metal}" stroke="#1c0905" stroke-width="1"/>` : '') +
    (tac ? `<polygon points="9.5,11 12,3.5 17,8 22,3.5 24.5,11" fill="#ffd866" stroke="#241005" stroke-width="1.4" stroke-linejoin="round"/><circle cx="17" cy="7.5" r="1.6" fill="#ff2419"/>` : '') +
    `<path d="M9.5 16.5 C9.5 9.8, 24.5 9.8, 24.5 16.5 C24.5 20.6, 22.2 22.2, 21 25.5 L13 25.5 C11.8 22.2, 9.5 20.6, 9.5 16.5 Z" fill="${kemik}" stroke="#1a0805" stroke-width="1.7"/>` +
    `<circle cx="14" cy="17" r="2.35" fill="${goz}"/><circle cx="20" cy="17" r="2.35" fill="${goz}"/>` +
    `<circle cx="14.5" cy="16.5" r="0.7" fill="#fff3c4"/><circle cx="20.5" cy="16.5" r="0.7" fill="#fff3c4"/>` +
    `<polygon points="17,19 18.4,21.5 15.6,21.5" fill="#1a0805"/>` +
    `<path d="M14.6 22.6 L14.6 25.4 M17 22.6 L17 25.4 M19.4 22.6 L19.4 25.4" stroke="#1a0805" stroke-width="1.4"/></svg>`;
}
const _PVP_SKULL_SVG = {
  1: _pvpKurukafaUret('#ece2cc', '#c79c5e', '#ff9838', false, false),
  2: _pvpKurukafaUret('#faf0d7', '#f0be59', '#ff2b22', true, false),
  3: _pvpKurukafaUret('#fff7e2', '#ffd86b', '#ff1919', true, true)
};
const _MADALYON_ROZET_SVG = {
  kral_katili: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="4,17 7,9.5 10.5,13 13.5,10 17,13 20,9.5 20,17" fill="#ffd46e" stroke="#220c06" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 3 L13.4 13.5 L12 21.5 L10.6 13.5 Z" fill="#ff3e30"/><path d="M8.5 8 L15.5 8" stroke="#ffe7a8" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  buz_taci: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="3.5,17.5 6.5,8.5 10,13 12,5 14,13 17.5,8.5 20.5,17.5" fill="#9eeeff" stroke="#082436" stroke-width="1.2" stroke-linejoin="round"/><polygon points="12,8 13.5,13 12,16.5 10.5,13" fill="#ffffff"/></svg>`
};

export function canCubuguKameraAyarla(kamera, katmanEl = null) {
  _canKamera = kamera;
  _canKatman = katmanEl || (typeof document !== 'undefined' ? document.getElementById('isim-katman') : null);
}

export function canCubugu(_S, ayar = {}) {
  const opt = typeof ayar === 'string'
    ? { tip: ayar === '#4fb3e8' ? 'oyuncu' : 'dusman', ad: ayar === '#4fb3e8' ? 'SANCAK GEMİSİ' : 'KORSAN FIRKATEYNİ' }
    : ayar;
  const tip = opt.tip || 'dusman'; // 'oyuncu' | 'uzak' | 'dusman' | 'boss'
  let ad = (opt.ad || (tip === 'oyuncu' || tip === 'uzak' ? 'KAPTAN' : 'KORSAN GEMİSİ')).toLocaleUpperCase('tr-TR');
  let maxCan = opt.maxCan || 100;
  let grupta = false;

  // Eski s.position.set(...) ve s.visible API'sini %100 koruyan sıfır-GPU vekil düğüm
  const s = new THREE.Object3D();
  s.visible = true;

  const katman = _canKatman || (typeof document !== 'undefined' ? document.getElementById('isim-katman') : null);
  const el = typeof document !== 'undefined' ? document.createElement('div') : null;
  let kutuEl = null, adEl = null, hpEl = null, izEl = null, dolguEl = null, flasEl = null, altBarEl = null, altDolguEl = null;
  let pvpArmaEl = null, pvpSkullEl = null, pvpSayiEl = null, madalyonEl = null, sonPvpSeri = 0, sonPvpKademe = 0, sonRozet = '';
  const dostArma = tip === 'oyuncu' || tip === 'uzak';
  const armaSvg = dostArma
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,1 14.7,8.5 22,12 14.7,15.5 12,23 9.3,15.5 2,12 9.3,8.5" fill="#f0d8a2"/><circle cx="12" cy="12" r="2.7" fill="#15302c"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#f0d8a2" stroke-width="2.4" stroke-linecap="round"/><path d="M5 15l4 4M19 15l-4 4" stroke="#f0d8a2" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  if (el && katman) {
    el.className = 'gemi-etiket';
    if (tip === 'boss') {
      const simge = opt.bossId === 'donmus_amiral_boss' ? '👑' : '☠️';
      const kemerYazi = opt.unvan || '❄️ BOSS';
      const kanatSvg = `<svg viewBox="0 0 28 52" aria-hidden="true"><path d="M28 4 L12 10 L2 26 L12 42 L28 48 Z" fill="#18242e" stroke="#8ad4ec" stroke-width="2"/><path d="M26 12 L14 18 L8 26 L14 34 L26 40 Z" fill="#0d151b" stroke="#c69a50" stroke-width="1.2"/></svg>`;
      const armaKalkanSvg = `<svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true"><polygon points="28,2 44,10 54,28 44,46 28,54 12,46 2,28 12,10" fill="#14232e" stroke="#8ad4ec" stroke-width="2.5"/><polygon points="28,7 40,13 48,28 40,43 28,49 16,43 8,28 16,13" fill="#0c151c" stroke="#d8b062" stroke-width="1.4"/><text x="28" y="34" text-anchor="middle" font-size="20">${simge}</text></svg>`;
      el.innerHTML = `<div class="ge-kutu boss ge-c1">
        <span class="ge-c1-kanat sol">${kanatSvg}</span>
        <span class="ge-c1-kanat sag">${kanatSvg}</span>
        <div class="ge-c1-kemer">${kemerYazi}</div>
        <div class="ge-c1-arma">${armaKalkanSvg}</div>
        <div class="ge-ust"><span class="ge-ust-sol"><span class="ge-rozet">GRUP</span><span class="ge-ad"></span></span><span class="ge-hp-yazi"></span></div>
        <div class="ge-bar-cerceve">
          <div class="ge-bar">
            <div class="ge-bar-iz"></div>
            <div class="ge-bar-dolgu"></div>
            <div class="ge-bar-tamir"></div>
            <div class="ge-bar-seg"></div>
            <div class="ge-bar-flas"></div>
          </div>
        </div>
        <div class="ge-alt-bar"><div class="ge-alt-dolgu"></div></div>
      </div>`;
    } else {
      el.innerHTML = `<div class="ge-kutu ${tip}">
        <div class="ge-npc-rutbe"></div>
        <div class="ge-ust"><span class="ge-ust-sol"><span class="ge-pvp-arma"><span class="ge-pvp-skull"></span><span class="ge-pvp-sayi"></span></span><span class="ge-rozet">GRUP</span><span class="ge-ad"></span></span><span class="ge-hp-yazi"></span><span class="filo-arma"></span></div>
        <div class="ge-bar-satir">
          <div class="ge-madalyon">${armaSvg}</div>
          <div class="ge-bar-cerceve">
            <div class="ge-bar-centik"></div>
            <div class="ge-bar">
              <div class="ge-bar-iz"></div>
              <div class="ge-bar-dolgu"></div>
              <div class="ge-bar-tamir"></div>
              <div class="ge-bar-seg"></div>
              <div class="ge-bar-flas"></div>
            </div>
          </div>
          <div class="ge-percin"></div>
        </div>
        <div class="ge-alt-bar"><div class="ge-alt-dolgu"></div></div>
      </div>`;
    }
    katman.appendChild(el);
    kutuEl = el.firstElementChild;
    adEl = el.querySelector('.ge-ad');
    hpEl = el.querySelector('.ge-hp-yazi');
    izEl = el.querySelector('.ge-bar-iz');
    dolguEl = el.querySelector('.ge-bar-dolgu');
    flasEl = el.querySelector('.ge-bar-flas');
    altBarEl = el.querySelector('.ge-alt-bar');
    altDolguEl = el.querySelector('.ge-alt-dolgu');
    pvpArmaEl = el.querySelector('.ge-pvp-arma');
    pvpSkullEl = el.querySelector('.ge-pvp-skull');
    pvpSayiEl = el.querySelector('.ge-pvp-sayi');
    madalyonEl = el.querySelector('.ge-madalyon');
    adEl.textContent = ad;
    hpEl.textContent = tip === 'boss' ? `${maxCan.toLocaleString('tr-TR')} / ${maxCan.toLocaleString('tr-TR')}` : `${maxCan} / ${maxCan}`;
  }

  let hp = 1, hayalet = 1, bekle = 0, parla = 0, darbeT = 0;
  let sonHpYazi = '', sonKilit = false, sonGorunur = true, sonKritik = false, sonTamir = false, sonDarbe = false;
  let sonPct = '', sonIzPct = '', sonUc = false, sonOp = '0', sonOrta = false, sonDusuk = false, sonAltAcik = false, sonAltTamir = false, sonAltW = '', sonTr = '';

  function barGuncelle(kalkanOran, tamirAktif, kilitli) {
    if (!el) return;
    const v = Math.max(0, Math.min(1, hp));
    const h = Math.max(v, Math.min(1, hayalet));
    const pct = (v * 100).toFixed(2) + '%';
    if (pct !== sonPct) { sonPct = pct; dolguEl.style.width = pct; }
    const uc = v > .005 && v < .995;
    if (uc !== sonUc) { sonUc = uc; dolguEl.classList.toggle('uc', uc); }
    const izPct = (h * 100).toFixed(2) + '%';
    if (izPct !== sonIzPct) { sonIzPct = izPct; izEl.style.width = izPct; }
    const op = parla > .01 ? (Math.pow(parla, .75) * .96).toFixed(3) : '0';
    if (op !== sonOp) { sonOp = op; flasEl.style.opacity = op; }
    const darbeAktif = darbeT > .01;
    if (darbeAktif !== sonDarbe) { sonDarbe = darbeAktif; kutuEl.classList.toggle('darbe', darbeAktif); }
    if (tip === 'oyuncu' || grupta) {
      const orta = v <= .5 && v > .26, dusuk = v <= .26;
      if (orta !== sonOrta) { sonOrta = orta; dolguEl.classList.toggle('orta', orta); }
      if (dusuk !== sonDusuk) { sonDusuk = dusuk; dolguEl.classList.toggle('dusuk', dusuk); }
    }
    const kritik = v > 0 && v <= .26;
    if (kritik !== sonKritik) { sonKritik = kritik; kutuEl.classList.toggle('kritik', kritik); }
    if (tamirAktif !== sonTamir) { sonTamir = tamirAktif; kutuEl.classList.toggle('tamir', tamirAktif); }
    const yazi = tip === 'boss'
      ? `${Math.ceil(v * maxCan).toLocaleString('tr-TR')} / ${maxCan.toLocaleString('tr-TR')}`
      : `${Math.ceil(v * maxCan)} / ${maxCan}`;
    if (yazi !== sonHpYazi) { sonHpYazi = yazi; hpEl.textContent = yazi; }
    if (kilitli !== sonKilit) { sonKilit = kilitli; kutuEl.classList.toggle('kilitli', kilitli); }
    const altAcik = kalkanOran > .005 || tamirAktif;
    if (altAcik !== sonAltAcik) { sonAltAcik = altAcik; altBarEl.classList.toggle('acik', altAcik); }
    if (kalkanOran > .005) {
      if (sonAltTamir) { sonAltTamir = false; altDolguEl.classList.remove('tamir'); }
      const aw = Math.min(100, kalkanOran * 100).toFixed(1) + '%';
      if (aw !== sonAltW) { sonAltW = aw; altDolguEl.style.width = aw; }
    } else if (tamirAktif) {
      if (!sonAltTamir) { sonAltTamir = true; altDolguEl.classList.add('tamir'); }
      if ('100%' !== sonAltW) { sonAltW = '100%'; altDolguEl.style.width = '100%'; }
    }
  }

  const ciz = v => {
    const yeni = Math.max(0, Math.min(1, v));
    if (yeni < hp - .001) { bekle = .10; parla = 1; darbeT = .15; }
    else if (yeni > hp + .001) hayalet = Math.max(hayalet, yeni);
    hp = yeni;
    if (hayalet < hp) hayalet = hp;
    barGuncelle(0, false, sonKilit);
  };

  function guncelle(v, dt, durum = {}) {
    if (!el) return;
    const yeni = Math.max(0, Math.min(1, v));
    if (yeni < hp - .001) { bekle = .10; parla = 1; darbeT = .15; }
    hp = yeni;
    if (hayalet < hp) hayalet = hp;
    if (bekle > 0) bekle = Math.max(0, bekle - dt);
    else if (hayalet > hp) {
      const fark = hayalet - hp;
      hayalet = Math.max(hp, hayalet - dt * (1.05 + fark * 2.8));
    }
    if (parla > 0) parla = Math.max(0, parla - dt * 3.5);
    if (darbeT > 0) darbeT = Math.max(0, darbeT - dt);

    if (!s.visible || !_canKamera) {
      if (sonGorunur) { el.style.display = 'none'; sonGorunur = false; }
      return;
    }

    _canProj.copy(s.position).project(_canKamera);
    const ekranda = _canProj.z < 1 && Math.abs(_canProj.x) < 1.15 && Math.abs(_canProj.y) < 1.15;
    if (!ekranda) {
      if (sonGorunur) { el.style.display = 'none'; sonGorunur = false; }
      return;
    }
    if (!sonGorunur) { el.style.display = 'flex'; sonGorunur = true; }
    const sx = ((_canProj.x + 1) * 0.5 * _canVpW);
    const sy = ((1 - _canProj.y) * 0.5 * _canVpH);
    const tr = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`;
    if (tr !== sonTr) { sonTr = tr; el.style.transform = tr; }
    barGuncelle(durum.kalkanOran || 0, !!durum.tamirAktif, !!durum.kilitli);
  }

  const maxCanAyarla = n => { maxCan = Math.max(1, Math.round(n || 100)); sonHpYazi = ''; barGuncelle(0, false, sonKilit); };
  const adAyarla = yeniAd => {
    const temiz = String(yeniAd || '').trim();
    const guncel = (temiz || (tip === 'oyuncu' || tip === 'uzak' ? 'KAPTAN' : 'KORSAN GEMİSİ')).toLocaleUpperCase('tr-TR');
    if (guncel === ad) return;
    ad = guncel;
    if (adEl) adEl.textContent = ad;
  };
  const grupAyarla = aktif => {
    grupta = !!aktif;
    if (kutuEl) kutuEl.classList.toggle('grup', grupta);
  };
  const pvpSeriAyarla = n => {
    const sayi = Math.max(0, Math.floor(Number(n) || 0));
    if (sayi === sonPvpSeri || !kutuEl || !pvpArmaEl) return;
    sonPvpSeri = sayi;
    if (sayi <= 0) {
      sonPvpKademe = 0;
      pvpArmaEl.classList.remove('aktif');
      kutuEl.classList.remove('pvp-k1', 'pvp-k2', 'pvp-k3');
      return;
    }
    const kademe = sayi >= 10 ? 3 : sayi >= 5 ? 2 : 1;
    if (kademe !== sonPvpKademe) {
      sonPvpKademe = kademe;
      kutuEl.classList.toggle('pvp-k1', kademe === 1);
      kutuEl.classList.toggle('pvp-k2', kademe === 2);
      kutuEl.classList.toggle('pvp-k3', kademe === 3);
      if (pvpSkullEl) pvpSkullEl.innerHTML = _PVP_SKULL_SVG[kademe];
    }
    if (pvpSayiEl) pvpSayiEl.textContent = `×${sayi}`;
    pvpArmaEl.classList.add('aktif');
  };
  const rozetAyarla = rozetId => {
    const r = String(rozetId || '');
    if (r === sonRozet || !madalyonEl) return;
    sonRozet = r;
    madalyonEl.classList.toggle('rozet-kral-katili', r === 'kral_katili');
    madalyonEl.classList.toggle('rozet-buz-taci', r === 'buz_taci');
    madalyonEl.innerHTML = _MADALYON_ROZET_SVG[r] || armaSvg;
  };
  let sonFilo = '';
  const filoAyarla = (kisaltma, renk) => {
    const k = kisaltmaTemizle(kisaltma), r = filoRenkDogrula(renk), anahtar = k && k + r, yer = kutuEl?.querySelector('.filo-arma');
    if (anahtar === sonFilo || !yer) return;
    sonFilo = anahtar;
    kutuEl.classList.toggle('filolu', !!k);
    yer.innerHTML = k ? filoArma(k, r) : '';
  };
  let sonNpcRutbe = '';
  const npcRutbeAyarla = (zafer = 0, rutbe = 0, aileId = '') => {
    const z = Math.max(0, Math.floor(Number(zafer) || 0));
    const r = Math.max(0, Math.min(3, Math.floor(Number(rutbe) || 0)));
    const anahtar = `${z}:${r}:${aileId || ''}`;
    if (anahtar === sonNpcRutbe || !kutuEl) return;
    sonNpcRutbe = anahtar;
    const rutbeEl = kutuEl.querySelector('.ge-npc-rutbe');
    kutuEl.classList.toggle('npc-r0z', z === 1 && r === 0);
    kutuEl.classList.toggle('npc-r1', r === 1);
    kutuEl.classList.toggle('npc-r2', r === 2);
    kutuEl.classList.toggle('npc-r3', r >= 3);
    if (!rutbeEl) return;
    if (z <= 0) {
      rutbeEl.textContent = '';
      rutbeEl.classList.remove('aktif');
      return;
    }
    const rb = npcRutbeBilgi(z, aileId);
    rutbeEl.textContent = rb.etiket;
    rutbeEl.classList.add('aktif');
  };
  // Takılı güverteler can barının altında küçük kareler; etiket alttan hizalı olduğu için bar kendiliğinden yukarı kayar, gemiye binmez.
  let guverteEl = null, sonGuverte = '';
  const guverteAyarla = guverteler => {
    const takili = (Array.isArray(guverteler) ? guverteler : []).filter(sv => sv === 1 || sv === 2).sort(); // Altınla alınan (Ahşap) hep solda, İnci sağda
    const anahtar = takili.join('');
    if (anahtar === sonGuverte || !kutuEl) return;
    sonGuverte = anahtar;
    if (!guverteEl) {
      guverteEl = document.createElement('div');
      guverteEl.className = 'ge-guverteler';
      kutuEl.appendChild(guverteEl);
    }
    guverteEl.innerHTML = takili.map(sv => `<img class="${sv === 2 ? 'inci' : 'ahsap'}" src="${sv === 2 ? guverteInciImg : guverteAhsapImg}" alt="">`).join('');
  };
  const sil = () => { if (el && el.parentNode) el.remove(); };

  return { s, ciz, guncelle, maxCanAyarla, adAyarla, grupAyarla, pvpSeriAyarla, rozetAyarla, filoAyarla, npcRutbeAyarla, guverteAyarla, sil };
}

// Gemiyi saran saydam kalkan balonu (paylaşımlı geometri — kenarları parlayan).
const KALKAN_GEO = new THREE.SphereGeometry(1, 24, 16);
export function kalkanBalonu(S, renk) {
  const m = new THREE.Mesh(KALKAN_GEO, new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(renk) }, t: { value: 0 }, a: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 c;uniform float t;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);float b=.5+.5*sin(t*4.+vN.y*9.+vN.x*5.);gl_FragColor=vec4(c*(.5+f*1.6),clamp((.06+f*.7)*a*(.8+.2*b),0.,1.));}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  }));
  m.scale.set(12.5, 8, 6.8); m.visible = false; m.renderOrder = 6; S.add(m);
  return {
    m,
    vur() { m.material.uniforms.a.value = 2.2; },
    guncelle(s, h0, t, dt) {
      const u = m.material.uniforms; u.a.value += ((s.sh > 0 ? 1 : 0) - u.a.value) * Math.min(1, dt * 4); u.t.value = t;
      m.visible = u.a.value > .02; m.position.set(s.x, h0 + 3, s.z); m.rotation.y = s.h;
    }
  };
}
