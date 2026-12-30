import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { yumusakDoku, doku } from './doku.js';
import { guverteY } from './gemi.js';
import guverteAhsapImg from '../assets/guverte/guverte_ahsap.webp';
import guverteInciImg from '../assets/guverte/guverte_inci.webp';
import { KAMERA_DONUS, KAMERA_YON } from './sahne.js';
import { filoArma } from '../filoArma.js';
import { bayrakUrl } from './refakatBayrak.js';
import { filoRenkDogrula, kisaltmaTemizle } from '../../../shared/filo.js';
import { npcRutbeBilgi } from '../../../shared/aileler.js';
import { rutbeBul, rutbeMadalyonSvg } from '../../../shared/rutbe.js';
import { grafikAyarAl } from './grafikProfil.js';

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

// V3: Gemi–Su Temas Gölgesi (Contact AO) dokusu — gemiyi denize oturtur, havada süzülme hissini siler (1 InstancedMesh = 1 draw call!)
const TEMAS_AO_DOKU = doku(128, 64, g => {
  g.clearRect(0, 0, 128, 64);
  g.save();
  g.translate(64, 32);
  g.scale(1, 0.5);
  const gr = g.createRadialGradient(4, 0, 10, 0, 0, 58);
  gr.addColorStop(0.0,  'rgba(2, 20, 28, .46)');
  gr.addColorStop(0.55, 'rgba(3, 28, 38, .28)');
  gr.addColorStop(0.82, 'rgba(5, 36, 46, .10)');
  gr.addColorStop(1.0,  'rgba(5, 36, 46, 0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.fill();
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
  // 1) Parçacık Havuzu (V4.4: 2400 slot → 3 InstancedMesh draw call; 50 gemili tam borda savaşında sıfır taşma!)
  const HAVUZ = 2400;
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

  // 2) Su Köpüğü & Şok Halkası Havuzu (V4.4: 900 slot → 2 InstancedMesh draw call!)
  const KOPUK_HAVUZ = 900;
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

  // 3-B: Kesintisiz 3D Kurdele Arka İz Sistemi (Tek paylaşımlı ShaderMaterial → yeni gemi ekrana girince 0 shader derleme donması!)
  let biyoModu = false;
  const KURDELE_MAT = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: KURDELE_DOKU },
      uColor: { value: new THREE.Color(.78, .97, 1.0) },
      uBiyo: { value: 0.0 },
      uZaman: { value: 0.0 },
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
      uniform float uBiyo;
      uniform float uZaman;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vec4 tex = texture2D(uMap, vUv);
        float a = tex.a * vAlpha;
        if (a < 0.004) discard;
        vec3 baseCol = tex.rgb * uColor;
        if (uBiyo > 0.01) {
          float dalga = 0.5 + 0.5 * sin(vUv.y * 14.0 - uZaman * 3.2 + vUv.x * 5.0);
          float kenar = smoothstep(0.05, 0.45, 1.0 - abs(vUv.x - 0.5) * 2.0);
          vec3 safir = vec3(0.14, 0.76, 1.00);
          vec3 mor   = vec3(0.58, 0.22, 0.98);
          vec3 biyoCol = mix(safir, mor, smoothstep(0.18, 0.85, vUv.y * 0.72 + dalga * 0.32));
          float parilti = 0.82 + 0.48 * pow(dalga, 2.2) * kenar;
          baseCol = mix(baseCol, biyoCol * (1.18 * parilti), uBiyo);
          a = min(1.0, a * (1.0 + uBiyo * 0.25));
        }
        gl_FragColor = vec4(baseCol, a);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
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
    const mesh = new THREE.Mesh(geo, KURDELE_MAT);
    mesh.frustumCulled = false; mesh.renderOrder = 3; S.add(mesh);
    // Önceden ayrılmış düğüm havuzu (her karede { ...bas } üretilmez!)
    const dugum = Array.from({ length: N }, () => ({ x: 0, z: 0, sx: 0, sz: 1, yas: 0, hiz: 0, olcek: 1, dist: 0 }));
    return { N, pos, alpha, uv, geo, mat: KURDELE_MAT, mesh, bazOp, dugum, len: 0, toplamDist: 0 };
  }
  const kurdeleler = new WeakMap();
  function kurdeleGizle(s) {
    const K = kurdeleler.get(s);
    if (K) { K.mesh.visible = false; K.len = 0; }
  }
  function kurdeleSil(s) {
    const K = kurdeleler.get(s);
    if (!K) return;
    S.remove(K.mesh);
    K.geo.dispose();
    kurdeleler.delete(s);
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

  // V3/V4.4: Gemi–Su Temas Gölgesi havuzu (128 gemiye kadar tek InstancedMesh = 1 draw call, Zero-GC!)
  const AO_MAX = 128;
  const temasAoGeo = new THREE.PlaneGeometry(18.6, 7.0);
  temasAoGeo.rotateX(-Math.PI / 2);
  const temasAoInst = new THREE.InstancedMesh(
    temasAoGeo,
    new THREE.MeshBasicMaterial({ map: TEMAS_AO_DOKU, transparent: true, opacity: 1, depthWrite: false }),
    AO_MAX
  );
  temasAoInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  temasAoInst.renderOrder = 1;
  temasAoInst.frustumCulled = false;
  temasAoInst.count = 0;
  temasAoInst.visible = false;
  S.add(temasAoInst);
  let aoSayac = 0;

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
    enkaz3D.push({ g, aktif: false, t: 0, maxT: 3.65, yon: 1, olcek: 1, suyaVurdu: false, vx: 0, vz: 0 });
  }
  function kirikDirekFirlat(x, y, z, h, olcek = 1) {
    const d = enkaz3D[enkazIdx++ % ENKAZ_HAVUZ];
    d.aktif = true; d.t = 0; d.maxT = 3.65;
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

  // İsabet parlaması: önceden ısınmış materyal şablonu + yalnız ana gövde/yelken üzerinde (ilk hedef geçişinde 0 shader donması!)
  const PARLA_SABLON = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  function parla(grup, sure = .12, renk = 0xffffff, guc = .85) {
    if (grup.userData.parlaOzel) { grup.userData.parlaOzel(sure); return; } // kule: tek boyalı düzlem, parlaması kendi shader'ında
    let P = grup.userData.parlama;
    if (P && (!P.meshler.length || !P.meshler[0].parent?.parent)) {
      P = grup.userData.parlama = null;
    }
    if (!P) {
      const mat = PARLA_SABLON.clone();
      mat.visible = false;
      const meshler = [];
      grup.traverse(o => {
        if (!o.isMesh || o.userData.parlamaKatmani) return;
        const posC = o.geometry?.attributes?.position?.count || 0;
        if (posC < 24) return; // Küçük halat/namlu süslerini atla — gövde + yelken parlaması yeterli!
        const m = new THREE.Mesh(o.geometry, mat);
        m.userData.parlamaKatmani = true;
        m.renderOrder = 5;
        m.visible = false;
        o.add(m);
        meshler.push(m);
      });
      P = grup.userData.parlama = { mat, meshler, l: 0, L: sure, guc };
    }
    P.mat.color.setHex(renk);
    P.guc = guc;
    P.l = P.L = sure;
    P.mat.visible = true;
    for (let i = 0; i < P.meshler.length; i++) P.meshler[i].visible = true;
    if (!parlayan.includes(P)) parlayan.push(P);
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
    puf, puf2, iz, izSerit, suHalkasi, kurdeleGizle, kurdeleSil,
    biyoModuAyarla(aktif) {
      biyoModu = !!aktif;
      KURDELE_MAT.uniforms.uBiyo.value = biyoModu ? 1.0 : 0.0;
    },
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
      // V3: Su hattı temas AO gölgesi (1 InstancedMesh draw call, Zero-GC)
      if (s.hp > 0 && aoSayac < AO_MAX && grafikAyarAl().temasGolge) {
        _pos.set(s.x, h0 + .26, s.z);
        _q.setFromAxisAngle(_yAxis, s.h);
        _scl.set(olcek * boyC * 1.02, 1, olcek * 1.06);
        _m4.compose(_pos, _q, _scl);
        temasAoInst.setMatrixAt(aoSayac++, _m4);
      }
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
      if (biyoModu) KURDELE_MAT.uniforms.uZaman.value = t;
      kurdeleGuncelle(s, t, dt, olcek, oyuncuMu);
      // Kızıl Har Topu (%30+ Har Barı): geminin kıçından suya koyu yakut-kan damlaları & bordo iz süzülür!
      if (s.hp > 0 && (s.harOran || 0) >= 0.30 && (fr % 3 === 0)) {
        const harGuc = Math.min(1, ((s.harOran || 0) - 0.30) / 0.70);
        const c = Math.cos(s.h), sn = -Math.sin(s.h), sx = Math.sin(s.h), sz = Math.cos(s.h);
        const kicUzak = 6.2 * boyC * olcek;
        const kx = s.x - c * kicUzak + sx * (R() - .5) * 2.1 * olcek;
        const kz = s.z - sn * kicUzak + sz * (R() - .5) * 2.1 * olcek;
        puf2({
          x: kx, y: h0 + .34, z: kz,
          vx: -c * (.55 + R() * .65) + (R() - .5) * .6, vy: .06 + R() * .12, vz: -sn * (.55 + R() * .65) + (R() - .5) * .6,
          tile: T_YUMUSAK, c: 0x9e0b1c, c2: 0x45040c,
          s: (.55 + harGuc * .55) * olcek, s2: (1.55 + harGuc * 1.1) * olcek,
          L: .95 + harGuc * .55, o: .52 + harGuc * .28, add: false, egri: 0
        });
        if (R() < .35 + harGuc * .45) {
          puf2({
            x: kx, y: h0 + 1.15 * olcek, z: kz,
            vx: -c * .4 + (R() - .5) * .7, vy: -.85 - R() * .6, vz: -sn * .4 + (R() - .5) * .7,
            tile: T_KIVILCIM, c: 0xd9182c, c2: 0x5c0610,
            s: .28 * olcek, s2: .12 * olcek, L: .48 + R() * .2, g: 1.9, o: .88, add: false, egri: 0
          });
        }
      }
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
            if (biyoModu) {
              puf2({
                x: yx, y: h0 + .28, z: yz, vx: dvx * .45, vy: .18, vz: dvz * .45,
                tile: T_YUMUSAK, c: yan < 0 ? 0x2ec8ff : 0x9b4dff, c2: 0x3b1898,
                s: (.72 + hizK * .45) * olcek, s2: (1.8 + hizK * .85) * olcek,
                L: .62 + hizK * .25, o: .55, add: true, egri: 0
              });
            } else {
              iz(yx, yz, dvx, dvz, (1.15 + hizK * .7) * olcek, .52 + hizK * .22, .34 + hizK * .16, 1.35);
            }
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
              tile: T_YUMUSAK,
              c: biyoModu ? (R() < .55 ? 0x52dcff : 0xb366ff) : 0xf0fcff,
              c2: biyoModu ? 0x4c1d95 : undefined,
              s: (.48 + R() * .32) * olcek, s2: (1.05 + R() * .4) * olcek,
              L: biyoModu ? .52 + R() * .22 : .34 + R() * .16, g: .85,
              o: biyoModu ? .68 : .52, add: biyoModu, egri: 0
            });
          }
        }
      }
    },
    // 1-C: Mühimmata özel gülle izi (Kar Güllesi: kar tozu; Ağır atış: alev; Demir: temiz altın-bej tracer; barut izi yok)
    gulleIzi(ax, ay, az, bx, by, bz, dusman, agir = false, karMi = false, barutlu = false, sabitAdim = 0) {
      const L = Math.hypot(bx - ax, by - ay, bz - az);
      const n = sabitAdim > 0 ? sabitAdim : Math.max(1, Math.min(8, Math.round(L / 1.15)));
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
        if (karMi) {
          // Kar topu izi (kısa): parlamayan yumuşak kar tozu + topun üstünden kopan kar parçaları
          puf2({ x, y, z, vy: .3, tile: T_YUMUSAK, c: 0xf6faff, c2: 0xdceaf6, s: agir ? 1.15 : .9, s2: agir ? 2.5 : 2.1, L: .175 + R() * .07, o: .5, add: false, egri: 0 });
          if (R() < .5) puf2({ x, y, z, vx: (R() - .5) * 4, vy: (R() - .2) * 3, vz: (R() - .5) * 4, tile: T_YUMUSAK, c: 0xeef4fa, s: .34 + R() * .18, s2: .16, L: .315, g: 1.15, o: .95, add: false, egri: 0 });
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
    namlu(o, dx, dz, agir = false, gemiVx = 0, gemiVz = 0, olcek = 1, _barutlu = false, hafif = false) {
      // Barutlu ve barutsuz tüm gemi atışları için +%8 boyut, +%15 beyaz ışık çekirdekli ve x1.25 sinematik süreli namlu flashı (ust:true)
      const m = (agir ? 1.32 : 1) * 1.36 * 1.08 * Math.max(.86, Math.min(1.32, olcek));
      const mvx = gemiVx * .48, mvz = gemiVz * .48;
      const hc = .84; // C yayılım dengesi
      puf2({ x: o.x + dx * .95, y: o.y + .22, z: o.z + dz * .95, vx: dx * 3.0 * hc, vz: dz * 3.0 * hc, tx: gemiVx, tz: gemiVz, tile: T_YUMUSAK, c: 0xfff5d6, s: 1.85 * m * 1.15, s2: 5.1 * m * 1.15, L: .21, o: 1.0, add: true, egri: 0, ust: true });
      puf2({ x: o.x + dx * .82, y: o.y + .24, z: o.z + dz * .82, vx: dx * 2.1 * hc, vz: dz * 2.1 * hc, tx: gemiVx, tz: gemiVz, tile: T_YUMUSAK, c: 0xffffff, s: 1.25 * m * 1.15, s2: 2.95 * m * 1.15, L: .15, o: .92, add: true, egri: 0, ust: true });
      puf2({ x: o.x + dx * 1.15, y: o.y + .24, z: o.z + dz * 1.15, vx: dx * 5.6 * hc, vz: dz * 5.6 * hc, tx: gemiVx, tz: gemiVz, tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff3b8, c2: 0xe8420c, s: 1.85 * m, s2: 4.3 * m, L: .35, add: true, rot: R() * 6.28, egri: 0, ust: true });
      puf2({ x: o.x + dx * 1.45, y: o.y + .28, z: o.z + dz * 1.45, vx: dx * 7.2 * hc, vy: .45 * hc, vz: dz * 7.2 * hc, tx: gemiVx, tz: gemiVz, tile: T_ATES0 + ((R() * 3) | 0), c: 0xffcc62, c2: 0xb82808, s: 1.55 * m, s2: 3.8 * m, L: .38, add: true, rot: R() * 6.28, egri: 0, ust: true });
      if (!hafif) puf2({ x: o.x + dx * 1.25, y: o.y + .34, z: o.z + dz * 1.25, vx: mvx * .7 + dx * 3.8 * hc, vy: 1.2 * hc, vz: mvz * .7 + dz * 3.8 * hc, tile: T_DUMAN, c: 0x584434, c2: 0x1a1512, s: 1.45 * m, s2: 5.4 * m, L: 1.18, o: .72, rot: R() * 6.28, vr: (R() - .5) * .65, egri: 0 });
      const kivSay = hafif ? 4 : (agir ? 13 : 10);
      for (let i = 0; i < kivSay; i++) {
        const sp = (10.5 + R() * 12.5) * m * hc;
        puf2({ x: o.x + dx * .85, y: o.y + .20, z: o.z + dz * .85, vx: mvx * .6 + dx * sp + (R() - .5) * 4.8, vy: 1.5 + R() * 4.0, vz: mvz * .6 + dz * sp + (R() - .5) * 4.8, c: i % 2 ? 0xfff0a8 : 0xff681a, s: (.27 + R() * .14) * m, L: .58 + R() * .24, g: .88, add: true, egri: 0, ust: true });
      }
    },
    patlama(p, t, b = 1.65, vx = 0, vz = 0, yuk = dalga(p.x, p.z, t) + 2.2) {
      const y = yuk;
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
    // Direkt Kritik Atış — Asimetrik Barut Fışkırması + "Tak-Tak" Hızlı Flaşlar + Cızırtılı Kor Yanması (Zero-GC)
    kritik(p, t, mesh = null, sec = null) {
      const y = dalga(p.x, p.z, t) + 2.4;
      const asimAci = R() * 6.283; // Her kritikte farklı asimetrik fışkırma yönü
      const jetX = Math.cos(asimAci), jetZ = Math.sin(asimAci);

      // 1) Keskin sıcak beyaz-altın barut flaşı + gövde parlaması (özel renk verildiyse örn. Boğulmuş turkuazı onu korur!)
      const pRenk = sec?.parlaRenk ?? 0xffffff;
      const pGuc = sec?.parlaGuc ?? .85;
      if (mesh) parla(mesh, .16, pRenk, pGuc);
      puf2({ x: p.x, y: y + 1.2, z: p.z, tile: T_YUMUSAK, c: 0xfffce0, s: 5.8, s2: 16.0, L: .18, add: true, egri: 0, ust: true });
      puf2({ x: p.x + jetX * 1.4, y: y + 1.6, z: p.z + jetZ * 1.4, tile: T_YUMUSAK, c: 0xffd27a, s: 4.0, s2: 11.5, L: .24, add: true, egri: 0, ust: true });

      // 2) Asimetrik yana fışkıran kızıl-turuncu barut alev konisi
      for (let i = 0; i < 10; i++) {
        const jetMi = i < 5;
        const a = jetMi ? asimAci + (R() - .5) * .95 : R() * 6.283;
        const d = jetMi ? (.5 + R() * 2.6) : (.6 + R() * 1.9);
        const hiz = jetMi ? (5.2 + R() * 4.6) : (2.2 + R() * 2.2);
        puf2({
          x: p.x + Math.cos(a) * d, y: y + R() * 2.2, z: p.z + Math.sin(a) * d,
          vx: Math.cos(a) * hiz, vy: (jetMi ? 4.2 : 2.8) + R() * 3.8, vz: Math.sin(a) * hiz,
          tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff2aa, c2: 0x8c1e06,
          s: (jetMi ? 3.8 : 2.9) + R() * 1.5, s2: (jetMi ? 9.4 : 7.4) + R() * 3.0, L: .78 + R() * .44,
          add: i < 4, rot: R() * 6.28, vr: (R() - .5) * 1.5, ust: i < 4
        });
      }
      // 3) Asimetrik savrulan siyah barut dumanı
      for (let i = 0; i < 6; i++) {
        const a = i < 3 ? asimAci + (R() - .5) * 1.1 : R() * 6.283;
        const d = R() * 2.4;
        puf2({
          x: p.x + Math.cos(a) * d, y: y + 1.4 + R() * 1.7, z: p.z + Math.sin(a) * d,
          vx: Math.cos(a) * (2.6 + R() * 1.8), vy: 3.4 + R() * 2.8, vz: Math.sin(a) * (2.6 + R() * 1.8),
          tile: T_DUMAN, c: 0x524234, c2: 0x161310,
          s: 3.2, s2: 9.8 + R() * 3.4, L: 2.2 + R() * .85, o: .84, rot: R() * 6.28, vr: (R() - .5) * .55
        });
      }
      // 4) Yanan ahşap kıymıkları & fışkıran kor kıvılcımları (çoğu asimetrik jet yönünde)
      for (let i = 0; i < 20; i++) {
        const a = i < 12 ? asimAci + (R() - .5) * 1.3 : R() * 6.283;
        const sp = (i < 12 ? 9 : 6) + R() * 13;
        puf2({
          x: p.x, y: y + .9, z: p.z, vx: Math.cos(a) * sp, vy: 9 + R() * 12, vz: Math.sin(a) * sp,
          tile: T_KIYMIK, c: i % 3 === 0 ? 0xffb868 : 0xffffff, s: .28 + R() * .32, oran: 4.8,
          L: 1.15 + R() * .55, g: 1.2, rot: R() * 6.28, vr: (R() - .5) * 22, egri: 1
        });
      }
      for (let i = 0; i < 24; i++) {
        const a = i < 14 ? asimAci + (R() - .5) * 1.4 : R() * 6.283;
        const sp = (9 + R() * 15);
        puf2({
          x: p.x, y: y + 1.2, z: p.z, vx: Math.cos(a) * sp, vy: 7 + R() * 12, vz: Math.sin(a) * sp,
          c: i % 2 ? 0xffe88c : 0xff6a1a, s: .42 + R() * .28, L: .7 + R() * .52, g: .98, add: true, egri: 0, ust: true
        });
      }
      // 5) Suda altın-turuncu basınç halkası
      suHalkasi(p.x, p.z, 4.4, 5.2, .72, .92, 0xffb45c, true, .5);
      suHalkasi(p.x, p.z, 3.0, 4.4, 1.05, .74, 0xe8fbff, false, -.3);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; iz(p.x + Math.cos(a) * 1.8, p.z + Math.sin(a) * 1.8, Math.cos(a) * 8.5, Math.sin(a) * 8.5, 2.0, 1.1, .55, 1.9); }

      // 6) Arka arkaya "TAK-TAK" 2 asimetrik ikincil flaş patlağı (+0.075 sn ve +0.175 sn)
      const px0 = p.x, pz0 = p.z;
      const yanIsaret = R() < .5 ? 1 : -1;
      const ikincil = [
        { gec: .075 + R() * .018, lx: (2.8 + R() * 2.2) * yanIsaret, lz: (1.6 + R() * 1.2) * yanIsaret, b: .92, perde: 1.26 },
        { gec: .175 + R() * .025, lx: (-2.4 - R() * 2.4) * yanIsaret, lz: (-1.4 - R() * 1.1) * yanIsaret, b: 1.24, perde: .96 }
      ];
      ikincil.forEach((ik, idx) => {
        zamanli.push({ k: ik.gec, f: tt => {
          let tx = px0 + ik.lx, tz = pz0 + ik.lz, ty = y;
          if (mesh) {
            const w = mesh.localToWorld(tmp.set(ik.lx, guverteY(ik.lx) + .8, ik.lz));
            tx = w.x; ty = w.y; tz = w.z;
            parla(mesh, .09, pRenk, pGuc);
          }
          // Keskin parlak flaş çekirdeği + asimetrik kıvılcım fışkırması
          puf2({ x: tx, y: ty + 1.1, z: tz, tile: T_YUMUSAK, c: 0xfffbe2, s: 4.2 * ik.b, s2: 11.2 * ik.b, L: .15, add: true, egri: 0, ust: true });
          e.patlama({ x: tx, y: ty, z: tz }, tt, ik.b);
          suHalkasi(tx, tz, 2.6 * ik.b, 3.6, .52, .74, 0xffc870, true, .3);
          sec?.onTak?.(idx, ik.b, ik.perde);
        } });
      });

      // 7) Hafif cızırtılı kor / barut yanma izi (0.24 → 0.80 sn arası ince kıvılcım ve sıcak duman)
      sec?.onCizirti?.(.62, .75);
      for (let k = 0; k < 5; k++) {
        zamanli.push({ k: .24 + k * .11 + R() * .04, f: tt => {
          let cx = px0 + (R() - .5) * 3.2, cz = pz0 + (R() - .5) * 3.2, cy = dalga(cx, cz, tt) + 2.6;
          if (mesh) {
            const w = mesh.localToWorld(tmp.set((R() - .5) * 4.5, guverteY(0) + .9, (R() - .5) * 2.2));
            cx = w.x; cy = w.y; cz = w.z;
          }
          for (let j = 0; j < 4; j++) {
            const a = R() * 6.283, sp = 2.5 + R() * 5.5;
            puf2({ x: cx, y: cy + .4, z: cz, vx: Math.cos(a) * sp, vy: 4.5 + R() * 6.5, vz: Math.sin(a) * sp, c: j % 2 ? 0xfff0a0 : 0xff7824, s: .24 + R() * .16, L: .42 + R() * .3, g: .75, add: true, egri: 0, ust: true });
          }
          puf2({ x: cx, y: cy + .7, z: cz, vx: (R() - .5) * 1.4, vy: 2.8 + R() * 1.6, vz: (R() - .5) * 1.4, tile: T_DUMAN, c: 0x584638, c2: 0x1a1612, s: 1.5, s2: 4.4, L: 1.1, o: .55, rot: R() * 6.28 });
        } });
      }
    },
    // Kritik Son Atış — Asimetrik "Tak-Tak-Tak" Barut Flaşları + Gerilim Cızırtısı + Dev Ambar İnfilakı + Artçılar (Zero-GC)
    kritikBatma(mesh, t, olcek = 1, sec = null) {
      const m = olcek || 1;
      const ters = R() < .5 ? 1 : -1;
      const dogalSu = !!sec?.dogalSu; // true: altın/kusursuz su halkaları yerine çağıran doğal deniz tepkisi çizer

      // 1) AŞAMA 1: Asimetrik "TAK-TAK-TAK" 5 hızlı barut flaş patlağı (düzensiz ritim & sancak/iskele çapraz noktalar)
      const seri = [
        { gec: 0.000,                  lx:  6.0 * m, lz:  2.2 * m * ters, b: 0.88 * m, perde: 1.32, yan:  1 * ters },
        { gec: 0.062 + R() * .014,     lx:  1.6 * m, lz: -2.5 * m * ters, b: 1.05 * m, perde: 1.18, yan: -1 * ters },
        { gec: 0.132 + R() * .016,     lx: -4.4 * m, lz:  2.1 * m * ters, b: 1.28 * m, perde: 1.04, yan:  1 * ters },
        { gec: 0.212 + R() * .018,     lx:  3.2 * m, lz: -1.4 * m * ters, b: 1.48 * m, perde: 0.94, yan: -1 * ters },
        { gec: 0.300 + R() * .018,     lx: -5.8 * m, lz: -1.9 * m * ters, b: 1.72 * m, perde: 0.84, yan: -1 * ters }
      ];
      seri.forEach((z, idx) => {
        const cal = tt => {
          const w = mesh.localToWorld(tmp.set(z.lx, guverteY(z.lx) + .85, z.lz));
          parla(mesh, .11 + idx * .012);
          // Kör edici kısa beyaz-altın flaş patlaması ("TAK!")
          puf2({ x: w.x, y: w.y + 1.4, z: w.z, tile: T_YUMUSAK, c: 0xfffce4, s: 5.2 * z.b, s2: 14.2 * z.b, L: .14 + idx * .015, add: true, egri: 0, ust: true });
          // Asimetrik borda dışına fışkıran alev jeti
          const jetAci = (mesh.rotation.y || 0) + (z.yan > 0 ? 1.57 : -1.57) + (R() - .5) * .65;
          for (let j = 0; j < 4; j++) {
            const a = jetAci + (R() - .5) * .55, sp = (5.5 + R() * 5.5) * z.b;
            puf2({
              x: w.x, y: w.y + .9, z: w.z,
              vx: Math.cos(a) * sp, vy: 3.5 + R() * 4.5, vz: Math.sin(a) * sp,
              tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff0a8, c2: 0x9c2006,
              s: 2.6 * z.b, s2: 6.8 * z.b, L: .55 + R() * .3, add: j < 2, rot: R() * 6.28, ust: j < 2
            });
          }
          e.patlama({ x: w.x, y: w.y, z: w.z }, tt, z.b * .92);
          if (!dogalSu) suHalkasi(w.x, w.z, 3.2 * z.b, 4.0, .62, .82, 0xffc268, true, .35);
          sec?.onTak?.(idx, z.b, z.perde);
        };
        if (z.gec === 0) cal(t);
        else zamanli.push({ k: z.gec, f: cal });
      });

      // 2) AŞAMA 2: Kısa barut tutuşması / cızırtı gerilimi (0.33 → 0.48 sn: güverteden yoğun kıvılcım fışkırır)
      zamanli.push({ k: .33, f: tt => {
        sec?.onCizirti?.(.34, .95);
        for (let k = 0; k < 2; k++) {
          zamanli.push({ k: k * .065, f: t2 => {
            const w = mesh.localToWorld(tmp.set((R() - .5) * 6 * m, guverteY(0) + 1.1, (R() - .5) * 2.5 * m));
            puf2({ x: w.x, y: w.y + .6, z: w.z, tile: T_YUMUSAK, c: 0xffe490, s: 3.2 * m, s2: 7.4 * m, L: .11, add: true, egri: 0, ust: true });
            for (let i = 0; i < 10; i++) {
              const a = R() * 6.283, sp = 5 + R() * 11;
              puf2({ x: w.x, y: w.y + .6, z: w.z, vx: Math.cos(a) * sp, vy: 7 + R() * 11, vz: Math.sin(a) * sp, c: i % 2 ? 0xfff6b8 : 0xff8024, s: .32 * m, L: .4 + R() * .25, g: .9, add: true, egri: 0, ust: true });
            }
          } });
        }
      } });

      // 3) AŞAMA 3: 0.48 sn — DEV ASİMETRİK BARUT AMBARI İNFİLAKI!
      zamanli.push({ k: .48, f: tt => {
        const w0 = mesh.position;
        const y0 = dalga(w0.x, w0.z, tt) + 2.5;
        const anaJetAci = R() * 6.283; // Dev patlamanın yana savrulan asimetrik alev kolu
        parla(mesh, .30);

        // Çift fazlı kör edici sıcak flaş (60 ms keskin beyaz çekirdek + 360 ms sıcak altın kubbe)
        puf2({ x: w0.x, y: y0 + 2.8, z: w0.z, tile: T_YUMUSAK, c: 0xffffff, s: 12.5 * m, s2: 34 * m, L: .22, add: true, egri: 0, ust: true });
        puf2({ x: w0.x + Math.cos(anaJetAci) * 2.2 * m, y: y0 + 3.4, z: w0.z + Math.sin(anaJetAci) * 2.2 * m, tile: T_YUMUSAK, c: 0xffd274, s: 10 * m, s2: 28 * m, L: .40, add: true, egri: 0, ust: true });

        // Asimetrik dev alev mantarı + yana savrulan alev kolu (20 adet)
        for (let i = 0; i < 20; i++) {
          const jetKol = i < 7;
          const a = jetKol ? anaJetAci + (R() - .5) * .85 : R() * 6.283;
          const d = (jetKol ? (1.4 + R() * 5.2) : (.8 + R() * 3.8)) * m;
          const sp = jetKol ? (6.8 + R() * 5.5) : (3.0 + R() * 3.6);
          puf2({
            x: w0.x + Math.cos(a) * d, y: y0 + R() * 4.5 * m, z: w0.z + Math.sin(a) * d,
            vx: Math.cos(a) * sp, vy: (jetKol ? 6.8 : 5.2 + R() * 6.8) * m, vz: Math.sin(a) * sp,
            tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff4be, c2: 0x6e1a04,
            s: (5.2 + R() * 3.0) * m, s2: (15 + R() * 6) * m,
            L: 1.65 + R() * .8, add: i < 8, rot: R() * 6.28, vr: (R() - .5) * 1.3, ust: i < 8
          });
        }
        // Yoğun asimetrik kara barut dumanı sütunu (15 adet)
        for (let i = 0; i < 15; i++) {
          const a = i < 6 ? anaJetAci + (R() - .5) * 1.1 : R() * 6.283;
          const d = R() * 4.5 * m;
          puf2({
            x: w0.x + Math.cos(a) * d, y: y0 + 2.2 + R() * 3.6, z: w0.z + Math.sin(a) * d,
            vx: Math.cos(a) * (i < 6 ? 3.8 : 2.0), vy: (6.0 + R() * 4.5) * m, vz: Math.sin(a) * (i < 6 ? 3.8 : 2.0),
            tile: T_DUMAN, c: 0x463628, c2: 0x100d0b,
            s: 5.5 * m, s2: (17.5 + R() * 6.5) * m, L: 3.5 + R() * 1.3, o: .88, rot: R() * 6.28, vr: (R() - .5) * .5
          });
        }
        // Genişleyen çift şok dalgası + artçı su halkaları
        if (!dogalSu) suHalkasi(w0.x, w0.z, 8.6 * m, 7.0, 1.25, .98, 0xffd27a, true, .5);
        if (!dogalSu) suHalkasi(w0.x, w0.z, 5.6 * m, 6.0, 1.65, .86, 0xe8fbff, false, -.35);
        for (let k = 0; k < (dogalSu ? 0 : 3); k++) {
          zamanli.push({ k: .26 + k * .50, f: () => suHalkasi(w0.x, w0.z, (11.5 + k * 3.2) * m, 1.44, 2.35, .7, 0xd8fbff, false, 1.8) });
        }
        // Havaya fırlayan yanan kırık direkler
        kirikDirekFirlat(w0.x, y0 - 1.2, w0.z, mesh.rotation.y || 0, m * 1.18);
        kirikDirekFirlat(w0.x + 1.4, y0 - 1.0, w0.z - 1.1, (mesh.rotation.y || 0) + 1.45, m * .98);
        // 42 yanan kıymık + 56 parlak kor yağmuru
        for (let i = 0; i < 42; i++) {
          const a = i < 20 ? anaJetAci + (R() - .5) * 1.4 : R() * 6.283;
          const sp = (10 + R() * 18) * Math.sqrt(m);
          puf2({
            x: w0.x + (R() - .5) * 4.6, y: y0 + 1.8, z: w0.z + (R() - .5) * 4.6,
            vx: Math.cos(a) * sp, vy: 13 + R() * 16, vz: Math.sin(a) * sp,
            tile: T_KIYMIK, c: i % 2 === 0 ? 0xffb868 : 0xffffff, s: (.34 + R() * .38) * m, oran: 5.0,
            L: 1.7 + R() * .8, g: 1.25, rot: R() * 6.28, vr: (R() - .5) * 24, egri: 1
          });
        }
        for (let i = 0; i < 56; i++) {
          const a = R() * 6.283, sp = (9 + R() * 21) * Math.sqrt(m);
          puf2({
            x: w0.x, y: y0 + 2.4, z: w0.z, vx: Math.cos(a) * sp, vy: 13 + R() * 19, vz: Math.sin(a) * sp,
            c: i % 2 ? 0xfff0a0 : 0xff6214, s: (.52 + R() * .38) * m, L: 1.2 + R() * .9, g: 1.0, add: true, egri: 0, ust: true
          });
        }
        sec?.onFinal?.();

        // 4) AŞAMA 4: Artçı asimetrik cephane patlakları + batan enkazda sönümlenen cızırtılı yanma
        sec?.onCizirti?.(1.15, .68);
        [
          { gec: .24 + R() * .05, lx: -4.2 * m, lz:  2.2 * m * ters, b: .95 * m, perde: 1.22 },
          { gec: .50 + R() * .08, lx:  3.6 * m, lz: -1.8 * m * ters, b: .78 * m, perde: 1.34 }
        ].forEach(ar => {
          zamanli.push({ k: ar.gec, f: t3 => {
            const w = mesh.localToWorld(tmp.set(ar.lx, guverteY(ar.lx) + .5, ar.lz));
            puf2({ x: w.x, y: w.y + 1.0, z: w.z, tile: T_YUMUSAK, c: 0xfff4c0, s: 3.6 * ar.b, s2: 9.2 * ar.b, L: .14, add: true, egri: 0, ust: true });
            e.patlama({ x: w.x, y: w.y, z: w.z }, t3, ar.b * .85);
            sec?.onArtci?.(ar.b, ar.perde);
          } });
        });
      } });
    },
    gemiPatlamasi(mesh, t, olcek = 1, dogalSu = false) { // dogalSu: düz halkalar basılmaz (yerine render/batisSu.js)
      const m = olcek || 1;
      const w0 = mesh.position;
      const y0 = dalga(w0.x, w0.z, t) + 2.4;

      puf2({ x: w0.x, y: y0 + 2.5, z: w0.z, tile: T_YUMUSAK, c: 0xfffce8, s: 8 * m, s2: 24 * m, L: .32, add: true, egri: 0, ust: true });
      for (let i = 0; i < 12; i++) {
        const a = R() * 6.283, d = (1 + R() * 3.8) * m;
        puf2({ x: w0.x + Math.cos(a) * d, y: y0 + R() * 3.5 * m, z: w0.z + Math.sin(a) * d,
          vx: Math.cos(a) * (3 + R() * 3), vy: (4.2 + R() * 5.2) * m, vz: Math.sin(a) * (3 + R() * 3),
          tile: T_ATES0 + ((R() * 3) | 0), c: 0xfff0b2, c2: 0x6e2008, s: (4.2 + R() * 2.2) * m, s2: (11.5 + R() * 4.5) * m,
          L: 1.45 + R() * .65, rot: R() * 6.28, vr: (R() - .5) * 1.1, ust: i < 5 });
      }
      for (let i = 0; i < 10; i++) {
        const a = R() * 6.283, d = R() * 3.5 * m;
        puf2({ x: w0.x + Math.cos(a) * d, y: y0 + 2 + R() * 3, z: w0.z + Math.sin(a) * d,
          vx: Math.cos(a) * 1.8, vy: (5.0 + R() * 3.5) * m, vz: Math.sin(a) * 1.8,
          tile: T_DUMAN, c: 0x4e3c2e, c2: 0x161310, s: 4.5 * m, s2: (14 + R() * 5) * m, L: 3.1 + R() * 1.1, o: .84, rot: R() * 6.28, vr: (R() - .5) * .5 });
      }
      if (!dogalSu) suHalkasi(w0.x, w0.z, 6 * m, 6.2, 1.15, .95, 0xffcb78, true, .4);
      if (!dogalSu) suHalkasi(w0.x, w0.z, 4 * m, 5.2, 1.55, .82, 0xe8fbff, false, -.3);
      for (let k = 0; k < (dogalSu ? 0 : 3); k++) {
        zamanli.push({ k: .25 + k * .55, f: () => suHalkasi(w0.x, w0.z, (9 + k * 2.5) * m, 1.35, 2.2, .65, 0xd8fbff, false, 1.8) });
      }
      kirikDirekFirlat(w0.x, y0 - 1.5, w0.z, mesh.rotation.y || 0, m);
      for (let i = 0; i < 30; i++) {
        const a = R() * 6.283, sp = (8 + R() * 15) * Math.sqrt(m);
        puf2({ x: w0.x + (R() - .5) * 4, y: y0 + 1.5, z: w0.z + (R() - .5) * 4,
          vx: Math.cos(a) * sp, vy: 11 + R() * 13, vz: Math.sin(a) * sp,
          tile: T_KIYMIK, c: i % 3 === 0 ? 0xffb868 : 0xffffff, s: (.30 + R() * .34) * m, oran: 4.8,
          L: 1.5 + R() * .7, g: 1.25, rot: R() * 6.28, vr: (R() - .5) * 22, egri: 1 });
      }
      for (let i = 0; i < 24; i++) {
        const a = R() * 6.283, sp = (9 + R() * 16) * Math.sqrt(m);
        puf2({ x: w0.x, y: y0 + 2, z: w0.z, vx: Math.cos(a) * sp, vy: 10 + R() * 14, vz: Math.sin(a) * sp,
          c: i % 2 ? 0xffe88c : 0xff6a1a, s: (.48 + R() * .32) * m, L: .95 + R() * .65, g: 1.05, add: true, egri: 0, ust: true });
      }
      [[.32, 4], [.74, -5], [1.18, 1]].forEach(([gec, x]) => zamanli.push({ k: gec, f: tt => {
        const w = mesh.localToWorld(tmp.set(x, guverteY(x) + .6, (R() - .5) * 2.5));
        e.patlama({ x: w.x, y: w.y, z: w.z }, tt, (2.2 + R() * .6) * m);
        if (!dogalSu) suHalkasi(w.x, w.z, 4 * m, 3.8, .9, .75, 0xffd482, true, .2);
      } }));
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
      for (let i = parlayan.length - 1; i >= 0; i--) {
        const P = parlayan[i]; P.l -= dt;
        const o = Math.max(0, P.l / P.L) * (P.guc ?? .85);
        P.mat.opacity = o; P.mat.visible = o > 0;
        if (P.l <= 0) {
          if (P.meshler) for (let j = 0; j < P.meshler.length; j++) P.meshler[j].visible = false;
          parlayan.splice(i, 1);
        }
      }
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
        const c = b.sayac;
        b.mesh.count = c;
        if (c > 0) {
          b.mesh.instanceMatrix.clearUpdateRanges();
          b.mesh.instanceMatrix.addUpdateRange(0, c * 16);
          b.mesh.instanceMatrix.needsUpdate = true;
          b.colAttr.clearUpdateRanges(); b.colAttr.addUpdateRange(0, c * 3); b.colAttr.needsUpdate = true;
          b.alpAttr.clearUpdateRanges(); b.alpAttr.addUpdateRange(0, c); b.alpAttr.needsUpdate = true;
          b.tilAttr.clearUpdateRanges(); b.tilAttr.addUpdateRange(0, c * 4); b.tilAttr.needsUpdate = true;
        }
        b.onceki = c;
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
        const c = b.sayac;
        b.mesh.count = c;
        if (c > 0) {
          b.mesh.instanceMatrix.clearUpdateRanges();
          b.mesh.instanceMatrix.addUpdateRange(0, c * 16);
          b.mesh.instanceMatrix.needsUpdate = true;
          b.colAttr.clearUpdateRanges(); b.colAttr.addUpdateRange(0, c * 3); b.colAttr.needsUpdate = true;
          b.alpAttr.clearUpdateRanges(); b.alpAttr.addUpdateRange(0, c); b.alpAttr.needsUpdate = true;
          b.tilAttr.clearUpdateRanges(); b.tilAttr.addUpdateRange(0, c * 4); b.tilAttr.needsUpdate = true;
        }
        b.onceki = c;
      }

      // 3) Kırılıp yana devrilen 3D direk havuzu
      // + V3/V4.4 Gemi–Su Temas Gölgesi (Contact AO) + V4.4 Instanced Kalkan Balonları
      temasAoInst.count = aoSayac;
      temasAoInst.visible = aoSayac > 0;
      if (aoSayac > 0) temasAoInst.instanceMatrix.needsUpdate = true;
      aoSayac = 0;
      kalkanBatchGuncelle(S, t);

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
          for (let j = 0; j < 9; j++) { // suya düşen direk: dağınık köpük
            const a = R() * 6.283, r = R() * 3.2 * d.olcek;
            iz(d.g.position.x + Math.cos(a) * r, d.g.position.z + Math.sin(a) * r, Math.cos(a) * 1.4, Math.sin(a) * 1.4, (.8 + R() * 1.1) * d.olcek, 1.1 + R() * .7, .5, 1.3);
          }
        }
        if (d.t > 1.3) d.g.position.y -= dt * 1.8;
      }
    },
    // 🔥 Kıyamet Topu — 4. Salvo Ağır Kor Patlaması (Zero-GC)
    kiyametPatlama(p) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283 + R() * .25;
        const spd = 6.5 + R() * 6.0;
        puf2({
          x: p.x, y: p.y + 1.0, z: p.z,
          vx: Math.cos(a) * spd, vy: 2.2 + R() * 5.2, vz: Math.sin(a) * spd,
          tile: T_KIVILCIM, c: 0xffe08a, c2: 0xff4b1a,
          s: .75 + R() * .5, s2: .18, L: .48 + R() * .32, g: 4.5, o: .96, add: true, egri: 0
        });
      }
      for (let i = 0; i < 6; i++) {
        const a = R() * 6.283;
        puf2({
          x: p.x + Math.cos(a) * 1.6, y: p.y + 1.4, z: p.z + Math.sin(a) * 1.6,
          vx: Math.cos(a) * 3.6, vy: 2.6 + R() * 2.4, vz: Math.sin(a) * 3.6,
          tile: T_YUMUSAK, c: 0xff7b28, c2: 0x26120a,
          s: 2.2 + R() * 1.1, s2: 5.4 + R() * 1.8, L: .65 + R() * .25, o: .78, add: true, egri: 0
        });
      }
    },
    // 🌊 Ruh Yankısı Topu — Soğuk Hayalet Yankı Patlaması (Zero-GC)
    yankiPatlama(p) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283 + R() * .2;
        const spd = 4.8 + R() * 4.2;
        puf2({
          x: p.x, y: p.y + 1.1, z: p.z,
          vx: Math.cos(a) * spd, vy: 1.5 + R() * 3.0, vz: Math.sin(a) * spd,
          tile: T_YUMUSAK, c: 0xc8f6ff, c2: 0x2ca8d6,
          s: 1.2 + R() * .6, s2: 3.1 + R() * 1.0, L: .46 + R() * .22, o: .68, add: true, egri: 0
        });
      }
    },
    // 💥 Şarapnel Topu — Tak-Tak-Tak Altın-Çelik Sıçrama İzi (Zero-GC)
    sarapnelSicrama(ax, ay, az, bx, by, bz) {
      const adim = 7;
      for (let i = 0; i <= adim; i++) {
        const k = i / adim;
        const arcY = Math.sin(k * Math.PI) * 3.4;
        puf2({
          x: ax + (bx - ax) * k, y: ay + (by - ay) * k + arcY, z: az + (bz - az) * k,
          vx: (R() - .5) * 1.2, vy: .6 + R() * 1.0, vz: (R() - .5) * 1.2,
          tile: T_KIVILCIM, c: 0xfff0b2, c2: 0xe69a28,
          s: .58 + (i === adim ? .35 : 0), s2: .12, L: .24 + k * .14, g: 2.2, o: .95, add: true, egri: 0
        });
      }
      for (let j = 0; j < 7; j++) {
        const a = R() * 6.283;
        puf2({
          x: bx, y: by + 1.0, z: bz,
          vx: Math.cos(a) * (3.5 + R() * 3.5), vy: 2.0 + R() * 3.2, vz: Math.sin(a) * (3.5 + R() * 3.5),
          tile: T_KIVILCIM, c: 0xffe48a, c2: 0xd97a22,
          s: .52, s2: .10, L: .32 + R() * .16, g: 4.2, o: .94, add: true, egri: 0
        });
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
  let aktifRutbeSv = Math.max(1, Math.min(15, Math.floor(Number(opt.rutbeSv) || 1)));
  const dostArma = tip === 'oyuncu' || tip === 'uzak';
  const armaSvg = dostArma
    ? rutbeMadalyonSvg(aktifRutbeSv)
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#f0d8a2" stroke-width="2.4" stroke-linecap="round"/><path d="M5 15l4 4M19 15l-4 4" stroke="#f0d8a2" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  if (el && katman) {
    el.className = 'gemi-etiket';
    if (tip === 'boss') {
      const simge = opt.bossId === 'donmus_amiral_boss' ? '👑' : '☠️';
      const kemerYazi = opt.unvan || '❄️ BOSS';
      const kanatSvg = `<svg viewBox="0 0 28 52" aria-hidden="true"><path d="M28 4 L12 10 L2 26 L12 42 L28 48 Z" fill="#18242e" stroke="#8ad4ec" stroke-width="2"/><path d="M26 12 L14 18 L8 26 L14 34 L26 40 Z" fill="#0d151b" stroke="#c69a50" stroke-width="1.2"/></svg>`;
      const gunesMi = opt.bossId === 'gunes_tutulmasi_boss'; // Amaterasu: güneş çerçevesi + Kutsal Sekizgen Ayna
      const armaKalkanSvg = gunesMi
        ? `<svg viewBox="0 0 62 62" width="56" height="56" aria-hidden="true"><g class="ge-gunes-isin" fill="#ffb03a"><path d="M31 0 L34 9 L28 9Z"/><path d="M31 62 L34 53 L28 53Z"/><path d="M0 31 L9 28 L9 34Z"/><path d="M62 31 L53 28 L53 34Z"/><path d="M9 9 L17 14 L14 17Z"/><path d="M53 53 L45 48 L48 45Z"/><path d="M53 9 L48 17 L45 14Z"/><path d="M9 53 L14 45 L17 48Z"/></g><polygon points="31,7 48,14 55,31 48,48 31,55 14,48 7,31 14,14" fill="#2a0f05" stroke="#ffc86c" stroke-width="2.4"/><polygon points="31,12 44.4,17.6 50,31 44.4,44.4 31,50 17.6,44.4 12,31 17.6,17.6" fill="#120603" stroke="#c8602a" stroke-width="1"/><circle class="ge-gunes-nabiz" cx="31" cy="31" r="11.5" fill="#ffcf6a"/><circle cx="31" cy="31" r="9" fill="#fff1c4"/><path d="M31 22 Q35 31 31 40 Q27 31 31 22Z" fill="#e0481a"/><circle cx="31" cy="31" r="2.2" fill="#2a0f05"/></svg>`
        : `<svg viewBox="0 0 56 56" width="46" height="46" aria-hidden="true"><polygon points="28,2 44,10 54,28 44,46 28,54 12,46 2,28 12,10" fill="#14232e" stroke="#8ad4ec" stroke-width="2.5"/><polygon points="28,7 40,13 48,28 40,43 28,49 16,43 8,28 16,13" fill="#0c151c" stroke="#d8b062" stroke-width="1.4"/><text x="28" y="34" text-anchor="middle" font-size="20">${simge}</text></svg>`;
      el.innerHTML = `<div class="ge-kutu boss ge-c1${gunesMi ? ' gunes' : ''}">
        <span class="ge-c1-kanat sol">${kanatSvg}</span>
        <span class="ge-c1-kanat sag">${kanatSvg}</span>
        ${gunesMi ? '' : `<div class="ge-c1-kemer">${kemerYazi}</div>`}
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
        <div class="ge-ust"><span class="ge-ust-sol"><span class="ge-pvp-arma"><span class="ge-pvp-skull"></span><span class="ge-pvp-sayi"></span></span><span class="ge-rozet">GRUP</span><span class="ge-kargo-ik" title="Ticari Yük Taşıyor"></span><span class="ge-muhafiz-ik" title="Kervan Muhafızı"></span><span class="ge-ad"></span></span><span class="ge-hp-yazi"></span><span class="filo-arma"></span></div>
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
    if (tip !== 'boss') el.querySelector('.ge-bar-cerceve').append(hpEl); // can miktarı barın içinde (boss kendi düzeninde)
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
  let sonPct = '', sonIzPct = '', sonUc = false, sonOp = '0', sonOrta = false, sonDusuk = false, sonAltAcik = false, sonAltTamir = false, sonAltW = '', sonTr = '', sonGpuBar = false;

  function barGuncelle(kalkanOran, tamirAktif, kilitli) {
    if (!el) return;
    const v = Math.max(0, Math.min(1, hp));
    const h = Math.max(v, Math.min(1, hayalet));
    const gpuBar = !!grafikAyarAl().domGpuOlcek;
    if (gpuBar !== sonGpuBar) {
      sonGpuBar = gpuBar;
      sonPct = ''; sonIzPct = ''; sonAltW = '';
      if (gpuBar) {
        dolguEl.style.width = '100%';
        izEl.style.width = '100%';
        altDolguEl.style.width = '100%';
      } else {
        dolguEl.style.transform = '';
        dolguEl.style.removeProperty('--uc-ters');
        izEl.style.transform = '';
        altDolguEl.style.transform = '';
      }
    }
    const uc = v > .005 && v < .995;
    if (uc !== sonUc) { sonUc = uc; dolguEl.classList.toggle('uc', uc); }
    if (gpuBar) {
      const sv = v.toFixed(4);
      if (sv !== sonPct) {
        sonPct = sv;
        dolguEl.style.transform = `scaleX(${sv})`;
        if (uc) dolguEl.style.setProperty('--uc-ters', (1 / Math.max(0.06, v)).toFixed(3));
      }
      const sh = h.toFixed(4);
      if (sh !== sonIzPct) { sonIzPct = sh; izEl.style.transform = `scaleX(${sh})`; }
    } else {
      const pct = (v * 100).toFixed(2) + '%';
      if (pct !== sonPct) { sonPct = pct; dolguEl.style.width = pct; }
      const izPct = (h * 100).toFixed(2) + '%';
      if (izPct !== sonIzPct) { sonIzPct = izPct; izEl.style.width = izPct; }
    }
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
      if (gpuBar) {
        const as = Math.min(1, kalkanOran).toFixed(3);
        if (as !== sonAltW) { sonAltW = as; altDolguEl.style.transform = `scaleX(${as})`; }
      } else {
        const aw = Math.min(100, kalkanOran * 100).toFixed(1) + '%';
        if (aw !== sonAltW) { sonAltW = aw; altDolguEl.style.width = aw; }
      }
    } else if (tamirAktif) {
      if (!sonAltTamir) { sonAltTamir = true; altDolguEl.classList.add('tamir'); }
      if (gpuBar) {
        if ('1' !== sonAltW) { sonAltW = '1'; altDolguEl.style.transform = 'scaleX(1)'; }
      } else if ('100%' !== sonAltW) { sonAltW = '100%'; altDolguEl.style.width = '100%'; }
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
  const madalyonCiz = () => {
    if (!madalyonEl) return;
    madalyonEl.classList.toggle('rozet-kral-katili', sonRozet === 'kral_katili');
    madalyonEl.classList.toggle('rozet-buz-taci', sonRozet === 'buz_taci');
    if (sonRozet && _MADALYON_ROZET_SVG[sonRozet]) {
      delete madalyonEl.dataset.rtbKademe;
      madalyonEl.innerHTML = _MADALYON_ROZET_SVG[sonRozet];
      return;
    }
    if (dostArma) {
      const rb = rutbeBul(aktifRutbeSv);
      madalyonEl.dataset.rtbKademe = rb.kademe;
      madalyonEl.title = `${rb.romen} · ${rb.ad}`;
      madalyonEl.innerHTML = rutbeMadalyonSvg(aktifRutbeSv);
    } else {
      madalyonEl.innerHTML = armaSvg;
    }
  };
  if (dostArma && madalyonEl) madalyonCiz();
  const rozetAyarla = rozetId => {
    const r = String(rozetId || '');
    if (r === sonRozet || !madalyonEl) return;
    sonRozet = r;
    madalyonCiz();
  };
  const rutbeAyarla = sv => {
    const yeni = Math.max(1, Math.min(15, Math.floor(Number(sv) || 1)));
    if (yeni === aktifRutbeSv || !madalyonEl || !dostArma) return;
    aktifRutbeSv = yeni;
    if (!sonRozet) madalyonCiz();
  };
  let rutbeArmaEl = null, rutbeArmaTimer = 0;
  const rutbeGosterOynat = sv => {
    if (!kutuEl) return;
    const r = rutbeBul(sv || aktifRutbeSv);
    if (!rutbeArmaEl) {
      rutbeArmaEl = document.createElement('div');
      rutbeArmaEl.className = 'ge-rutbe-arma';
      kutuEl.appendChild(rutbeArmaEl);
    }
    rutbeArmaEl.dataset.rtbKademe = r.kademe;
    rutbeArmaEl.dataset.rtbSv = String(r.sv);
    rutbeArmaEl.style.setProperty('--rtb-isik', r.palet.isik);
    rutbeArmaEl.style.setProperty('--rtb-parlama', r.palet.parlama);
    rutbeArmaEl.style.setProperty('--rtb-zemin', r.palet.kurdeleZemin);
    rutbeArmaEl.innerHTML = `
      <div class="ge-rutbe-tutulma"></div>
      <div class="ge-rutbe-isin"></div>
      <div class="ge-rutbe-halka"></div>
      <div class="ge-rutbe-halka2"></div>
      <div class="ge-rutbe-gobek">${rutbeMadalyonSvg(r.sv, { romenGoster: true })}</div>
      <div class="ge-rutbe-kurdele">${r.romen} · ${r.ad}</div>`;
    rutbeArmaEl.classList.remove('oyna');
    void rutbeArmaEl.offsetWidth;
    rutbeArmaEl.classList.add('oyna');
    clearTimeout(rutbeArmaTimer);
    rutbeArmaTimer = setTimeout(() => {
      if (rutbeArmaEl) rutbeArmaEl.classList.remove('oyna');
    }, r.kademe === 'kara' ? 3650 : 3250);
  };
  // Kervan muhafızı: gemisindeki sancaktan tanınır; plakası yalnız kısa can barı (sahibininkini örtmez)
  if (opt.muhafiz && kutuEl) {
    kutuEl.classList.add('muhafiz', opt.muhafiz);
    // Bayrak 10 dikey dilime bölünür; dilimler sırayla inip çıkınca kumaş dalgalanır
    const flama = document.createElement('span');
    flama.className = 'ge-flama';
    flama.style.setProperty('--f', `url("${bayrakUrl(opt.muhafiz)}")`);
    for (let i = 0; i < 10; i++) flama.appendChild(document.createElement('i')).style.setProperty('--i', i);
    kutuEl.querySelector('.ge-bar-satir')?.appendChild(flama);
  }
  let sonFilo = '';
  const filoAyarla = (kisaltma, renk) => {
    const k = kisaltmaTemizle(kisaltma), r = filoRenkDogrula(renk), anahtar = k && k + r, yer = kutuEl?.querySelector('.filo-arma');
    if (anahtar === sonFilo || !yer) return;
    sonFilo = anahtar;
    kutuEl.classList.toggle('filolu', !!k);
    yer.innerHTML = k ? filoArma(k, r) : '';
  };
  let sonNpcRutbe = '';
  const npcRutbeAyarla = (zafer = 0, rutbe = 0, aileId = '', ozelEtiket = '') => {
    const z = Math.max(0, Math.floor(Number(zafer) || 0));
    const r = Math.max(0, Math.min(3, Math.floor(Number(rutbe) || 0)));
    const anahtar = `${z}:${r}:${aileId || ''}:${ozelEtiket || ''}`;
    if (anahtar === sonNpcRutbe || !kutuEl) return;
    sonNpcRutbe = anahtar;
    const rutbeEl = kutuEl.querySelector('.ge-npc-rutbe');
    kutuEl.classList.toggle('npc-r0z', z === 1 && r === 0);
    kutuEl.classList.toggle('npc-r1', r === 1);
    kutuEl.classList.toggle('npc-r2', r === 2);
    kutuEl.classList.toggle('npc-r3', r >= 3);
    if (!rutbeEl) return;
    if (z <= 0 && !ozelEtiket) {
      rutbeEl.textContent = '';
      rutbeEl.classList.remove('aktif');
      return;
    }
    const rb = npcRutbeBilgi(z, aileId);
    rutbeEl.textContent = ozelEtiket || rb.etiket;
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
  let sonKargo = false;
  const kargoAyarla = aktif => {
    const a = !!aktif;
    if (aktif === sonKargo || !kutuEl) return;
    sonKargo = aktif;
    const yer = kutuEl.querySelector('.ge-kargo-ik');
    if (!yer) return;
    yer.classList.toggle('aktif', a);
    if (a && !yer.firstChild) {
      yer.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="2" fill="#c08a42" stroke="#2a1606" stroke-width="1.2"/><path d="M7.5 7.5H24.5V24.5H7.5Z" fill="#8a5a22" stroke="#2a1606" stroke-width="1.2" stroke-linejoin="round"/><path d="M13.2 8V24M18.8 8V24" stroke="#4a2c0c" stroke-width=".9"/><path d="M7.5 21L21 7.5H24.5V11L11 24.5H7.5Z" fill="#d9a85a" stroke="#2a1606" stroke-width="1.2" stroke-linejoin="round"/><path d="M4.5 4.8H27.5" stroke="#f7dfa4" stroke-width="1.1" stroke-linecap="round"/><g fill="#2a1606"><circle cx="5.3" cy="5.3" r=".9"/><circle cx="26.7" cy="5.3" r=".9"/><circle cx="5.3" cy="26.7" r=".9"/><circle cx="26.7" cy="26.7" r=".9"/><circle cx="16" cy="5.3" r=".9"/><circle cx="16" cy="26.7" r=".9"/></g></svg>';
    }
    // Kutu sayısı yalnız oyuncularda (sayı gelir); NPC kervanları boole yollar
    yer.dataset.adet = typeof aktif === 'number' && aktif > 0 ? aktif : '';
  };
  // Kanunsuz kaptan: ismin üstünde Kanatlı Kılıç arması (yazısız)
  let araniyorEl = null;
  const araniyorAyarla = aktif => {
    if (!!aktif === !!araniyorEl || !kutuEl) return;
    if (araniyorEl) { araniyorEl.remove(); araniyorEl = null; return; }
    araniyorEl = document.createElement('div');
    araniyorEl.className = 'ge-araniyor';
    araniyorEl.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M13 13 C8 8 4 8 1 6 C2 12 3 13 6 15 L3 15.5 C5 19 7 19.5 9 20 L7 21.5 C10 23 12 22 13 21 Z M19 13 C24 8 28 8 31 6 C30 12 29 13 26 15 L29 15.5 C27 19 25 19.5 23 20 L25 21.5 C22 23 20 22 19 21 Z" fill="#7d131b" stroke="#e6bd70" stroke-width="1.2" stroke-linejoin="round"/><path d="M16 31 L13.8 26 V10 H18.2 V26 Z" fill="#dfe6e8" stroke="#2a1a0c" stroke-width=".8"/><path d="M16 11 V27" stroke="#8b979c" stroke-width=".7"/><path d="M9.5 9.5 H22.5 L20.5 12.5 H11.5 Z" fill="#e6bd70" stroke="#2a1a0c" stroke-width=".8"/><rect x="14.6" y="3.6" width="2.8" height="6" fill="#5a0a10" stroke="#e6bd70" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="3" r="2.2" fill="#c32430" stroke="#e6bd70" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    kutuEl.prepend(araniyorEl);
  };
  // Kan Davası Öç İşareti: seni daha önce batırmış ve öç bekleyen kaptanın üstünde kızıl çapraz hançer mührü
  let ocEl = null;
  const ocHedefiAyarla = aktif => {
    if (!!aktif === !!ocEl || !kutuEl) return;
    if (ocEl) { ocEl.remove(); ocEl = null; return; }
    ocEl = document.createElement('div');
    ocEl.className = 'ge-oc-nisan';
    ocEl.title = 'Kan Davası · Öç Hedefi';
    ocEl.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="11.5" fill="#290608" stroke="#ff5e4d" stroke-width="1.6"/>
      <path d="M7.5 7.5 L20.5 20.5 M20.5 7.5 L7.5 20.5" stroke="#ffd89c" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M14 5.2 C16.4 8.8 17.5 10.8 17.5 12.7 C17.5 14.7 15.9 16.2 14 16.2 C12.1 16.2 10.5 14.7 10.5 12.7 C10.5 10.8 11.6 8.8 14 5.2 Z" fill="#ff2f24" stroke="#ffe1a8" stroke-width=".9"/>
    </svg><span>ÖÇ</span>`;
    kutuEl.prepend(ocEl);
  };
  // Oyuncu Kervan Muhafızı: isim satırının solunda altın muhafız kalkanı
  let sonMuhafizKalkan = false;
  const muhafizKalkanAyarla = aktif => {
    const a = !!aktif;
    if (a === sonMuhafizKalkan || !kutuEl) return;
    sonMuhafizKalkan = a;
    const yer = kutuEl.querySelector('.ge-muhafiz-ik');
    if (!yer) return;
    yer.classList.toggle('aktif', a);
    if (a && !yer.firstChild) {
      yer.innerHTML = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 3 L23 6.8 V14.2 C23 19.6 19.2 23.4 14 25.4 C8.8 23.4 5 19.6 5 14.2 V6.8 Z" fill="#3b260c" stroke="#ffe08a" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 6.6 V21.6 M8.6 13.4 H19.4" stroke="#ffd25c" stroke-width="2" stroke-linecap="round"/></svg>';
    }
  };
  const sil = () => { clearTimeout(rutbeArmaTimer); if (el && el.parentNode) el.remove(); };

  return { s, el, araniyorAyarla, ocHedefiAyarla, muhafizKalkanAyarla, ciz, guncelle, maxCanAyarla, adAyarla, grupAyarla, pvpSeriAyarla, rozetAyarla, rutbeAyarla, rutbeGosterOynat, filoAyarla, npcRutbeAyarla, guverteAyarla, kargoAyarla, sil };
}

// Gemiyi saran saydam kalkan balonu (V4.4: tüm aktif kalkanlar tek InstancedMesh = 1 draw call; 0 aktifken 0 DC!)
const KALKAN_GEO = new THREE.SphereGeometry(1, 24, 16);
const KALKAN_BATCH_MAX = 128;
const _kalkanBatches = new WeakMap();
const _kM4 = new THREE.Matrix4();
const _kQ = new THREE.Quaternion();
const _kYAxis = new THREE.Vector3(0, 1, 0);

function kalkanBatchAl(S) {
  let b = _kalkanBatches.get(S);
  if (b) return b;
  const geo = KALKAN_GEO.clone();
  const arr = new Float32Array(KALKAN_BATCH_MAX * 4);
  const attr = new THREE.InstancedBufferAttribute(arr, 4);
  attr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aRenkAlfa', attr);
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: `
      attribute vec4 aRenkAlfa;
      varying vec3 vN;
      varying vec3 vV;
      varying vec4 vRA;
      void main() {
        vRA = aRenkAlfa;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        // (R * S)^-T = R * S^-1; instanceMatrix ust 3x3 = R * S oldugu icin normal / (S * S) tam ters-transpoz verir!
        vec3 nTers = normal / vec3(156.25, 64.0, 46.24);
        vN = normalize(normalMatrix * (mat3(instanceMatrix) * nTers));
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float t;
      varying vec3 vN;
      varying vec3 vV;
      varying vec4 vRA;
      void main() {
        float f = pow(max(1e-4, 1.0 - abs(dot(vN, vV))), 2.2);
        float b = 0.5 + 0.5 * sin(t * 4.0 + vN.y * 9.0 + vN.x * 5.0);
        gl_FragColor = vec4(vRA.rgb * (0.5 + f * 1.6), clamp((0.06 + f * 0.7) * vRA.a * (0.8 + 0.2 * b), 0.0, 1.0));
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const inst = new THREE.InstancedMesh(geo, mat, KALKAN_BATCH_MAX);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  inst.frustumCulled = false;
  inst.renderOrder = 6;
  inst.count = 0;
  inst.visible = false;
  S.add(inst);
  b = { inst, mat, arr, attr, kayitlar: new Set(), sonInst: false };
  _kalkanBatches.set(S, b);
  return b;
}

function kalkanBatchGuncelle(S, t) {
  const b = _kalkanBatches.get(S);
  if (!b) return;
  const instMod = !!grafikAyarAl().instancedHalkaKalkan;
  if (!instMod) {
    if (b.sonInst) {
      b.inst.count = 0; b.inst.visible = false;
      for (const k of b.kayitlar) { if (!k.silindi && !k.m.parent) S.add(k.m); }
      b.sonInst = false;
    }
    return;
  }
  b.sonInst = true;
  b.mat.uniforms.t.value = t;
  let say = 0;
  for (const k of b.kayitlar) {
    if (k.silindi) continue;
    if (k.m.parent) S.remove(k.m);
    if (!k.m.visible || k.u.a.value <= .02) continue;
    if (say < KALKAN_BATCH_MAX) {
      _kQ.setFromAxisAngle(_kYAxis, k.m.rotation.y);
      _kM4.compose(k.m.position, _kQ, k.m.scale);
      b.inst.setMatrixAt(say, _kM4);
      const i4 = say * 4;
      b.arr[i4] = k.renkC.r; b.arr[i4 + 1] = k.renkC.g; b.arr[i4 + 2] = k.renkC.b; b.arr[i4 + 3] = k.u.a.value;
      say++;
    }
  }
  b.inst.count = say;
  b.inst.visible = say > 0;
  if (say > 0) {
    b.inst.instanceMatrix.needsUpdate = true;
    b.attr.needsUpdate = true;
  }
}

export function kalkanBalonu(S, renk) {
  const renkC = new THREE.Color(renk);
  const m = new THREE.Mesh(KALKAN_GEO, new THREE.ShaderMaterial({
    uniforms: { c: { value: renkC }, t: { value: 0 }, a: { value: 0 } },
    vertexShader: `varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 c;uniform float t;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(max(1e-4,1.-abs(dot(vN,vV))),2.2);float b=.5+.5*sin(t*4.+vN.y*9.+vN.x*5.);gl_FragColor=vec4(c*(.5+f*1.6),clamp((.06+f*.7)*a*(.8+.2*b),0.,1.));}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  }));
  m.scale.set(12.5, 8, 6.8); m.visible = false; m.renderOrder = 6;
  if (!grafikAyarAl().instancedHalkaKalkan) S.add(m);
  const kayit = { m, u: m.material.uniforms, renkC, silindi: false };
  const batch = kalkanBatchAl(S);
  batch.kayitlar.add(kayit);
  return {
    m,
    vur() { m.material.uniforms.a.value = 2.2; },
    sil() { kayit.silindi = true; batch.kayitlar.delete(kayit); S.remove(m); m.material.dispose(); },
    guncelle(s, h0, t, dt) {
      const u = m.material.uniforms; u.a.value += ((s.sh > 0 ? 1 : 0) - u.a.value) * Math.min(1, dt * 4); u.t.value = t;
      m.visible = u.a.value > .02; m.position.set(s.x, h0 + 3, s.z); m.rotation.y = s.h;
    }
  };
}
