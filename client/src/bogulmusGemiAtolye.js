// Boğulmuş Filo — Ayrı 3B Gemi İnceleme & Geliştirme Atölyesi
// İlk import ZORUNLU: oyunun doğrusal renk düzeni (LinearSRGBColorSpace + NoToneMapping). Ana oyuna dokunmaz.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { KAMERA_YON, GUNES, ESKI_ISIK, SIS } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz } from './render/gemi.js';
import { bogulmusGemiYap, bogulmusDokuHazir } from './render/bogulmusFilo.js';
import { firkateynGovde, firkateynArma } from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';
import { kalyonFenerGuncelle } from './render/kraliyetKalyonuGovde.js';
import { dalga } from '../../shared/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

const kap = document.getElementById('sahne');
const istatistikEl = document.getElementById('istatistik');
const efektOzetEl = document.getElementById('efekt-ozet');

// =============================================================================
// 1. RENK PALETLERİ & IŞIK ORTAMLARI
// =============================================================================
const TONLAR = {
  abis_kabuk: { id: 'abis_kabuk', ad: '1 · Abis Kabuğu', ruhHex: '#14f0ff', ruhColor: 0x14f0ff, denizAbis: 0x030e17, denizParlak: 0x0a2b3e, avRgb: '20, 240, 255' },
  hollandali: { id: 'hollandali', ad: '2 · Uçan Hollandalı', ruhHex: '#38ffb2', ruhColor: 0x38ffb2, denizAbis: 0x031212, denizParlak: 0x0c3430, avRgb: '56, 255, 178' },
  batik_zehir: { id: 'batik_zehir', ad: '3 · Batık Zehir', ruhHex: '#94ff2e', ruhColor: 0x94ff2e, denizAbis: 0x051008, denizParlak: 0x113218, avRgb: '148, 255, 46' }
};

const ISIKLAR = {
  firtina: {
    ad: 'Fırtına Abis',
    kararma: 0.72,
    gunesGuc: 0.56,
    gunesRenk: 0x7bc2d8,
    hemiGuc: 0.64,
    hemiUst: 0x458ba6,
    hemiAlt: 0x061b2a,
    rimGuc: 1.65,
    dolguGuc: 0.92
  },
  alaca: {
    ad: 'Alacakaranlık',
    kararma: 0.42,
    gunesGuc: 0.95,
    gunesRenk: 0xffd2a8,
    hemiGuc: 0.80,
    hemiUst: 0x8ec4d8,
    hemiAlt: 0x133444,
    rimGuc: 1.05,
    dolguGuc: 0.62
  },
  gunduz: {
    ad: 'Gündüz Test',
    kararma: 0.0,
    gunesGuc: 1.42,
    gunesRenk: 0xfff3dc,
    hemiGuc: 0.98,
    hemiUst: 0xf2f9ff,
    hemiAlt: 0x245566,
    rimGuc: 0.35,
    dolguGuc: 0.38
  }
};

const PARLAMA_KADEME = [
  { id: 'dengeli', ad: 'Dengeli', carpan: 0.95, isik: 0.75 },
  { id: 'aaa', ad: 'Güçlü · AAA', carpan: 1.48, isik: 1.25 },
  { id: 'maks', ad: 'Maksimum', carpan: 2.05, isik: 1.75 }
];

// =============================================================================
// 2. THREE.JS SAHNE, GERÇEK DENİZ & IŞIK KURULUMU
// =============================================================================
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
R.setSize(window.innerWidth, window.innerHeight);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
R.localClippingEnabled = true;
kap.appendChild(R.domElement);

const SU_KESME = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);
const S = new THREE.Scene();
S.background = SIS.clone();
const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);

const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, 0.95 * ESKI_ISIK);
S.add(hemi);

const gunesIsik = new THREE.DirectionalLight(0xfff3dc, 1.38 * ESKI_ISIK);
gunesIsik.position.copy(GUNES).multiplyScalar(220);
gunesIsik.castShadow = true;
gunesIsik.shadow.mapSize.set(2048, 2048);
gunesIsik.shadow.camera.near = 20;
gunesIsik.shadow.camera.far = 520;
const sg = 64;
gunesIsik.shadow.camera.left = -sg;
gunesIsik.shadow.camera.right = sg;
gunesIsik.shadow.camera.top = sg;
gunesIsik.shadow.camera.bottom = -sg;
gunesIsik.shadow.bias = -0.0005;
S.add(gunesIsik, gunesIsik.target);

const abisRim = new THREE.DirectionalLight(TONLAR.abis_kabuk.ruhColor, 1.4 * ESKI_ISIK);
abisRim.position.set(110, 88, -120);
S.add(abisRim);

const abisDolgu = new THREE.DirectionalLight(0x52a8c2, 0.8 * ESKI_ISIK);
abisDolgu.position.set(-90, 110, 100);
S.add(abisDolgu);

const deniz = denizKur(S);

// Fırtına deniz derinleştirme örtüsü (yalnızca fırtına/alacakaranlıkta aktif)
const denizGolgeU = {
  uT: { value: 0 },
  uKararma: { value: 0.72 },
  uAbisRenk: { value: new THREE.Color(TONLAR.abis_kabuk.denizAbis) },
  uAbisParlak: { value: new THREE.Color(TONLAR.abis_kabuk.denizParlak) },
  uRuhRenk: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) }
};
const denizGolgeGeo = new THREE.PlaneGeometry(520, 520);
denizGolgeGeo.rotateX(-Math.PI / 2);
const denizGolgeMat = new THREE.ShaderMaterial({
  uniforms: denizGolgeU,
  transparent: true,
  depthWrite: false,
  vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: /* glsl */`
    uniform float uT, uKararma;
    uniform vec3 uAbisRenk, uAbisParlak, uRuhRenk;
    varying vec2 vUv; varying vec3 vW;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
    const mat2 MROT = mat2(0.80, -0.60, 0.60, 0.80);
    float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = MROT * p * 2.02 + vec2(1.7, 9.2); a *= 0.5; } return s; }
    void main(){
      if (uKararma < 0.005) discard;
      float b1 = fbm(vW.xz * 0.016 + vec2(uT * 0.025, -uT * 0.015));
      float b2 = fbm(vW.xz * 0.038 - vec2(uT * 0.03, uT * 0.02));
      float kenar = 1.0 - smoothstep(0.70, 1.0, length((vUv - 0.5) * 2.0));
      vec3 col = mix(uAbisRenk, uAbisParlak, smoothstep(0.2, 0.85, b1 * 0.65 + b2 * 0.35) * 0.72);
      col += uRuhRenk * smoothstep(0.66, 0.94, b2) * 0.06;
      gl_FragColor = vec4(col, clamp(uKararma * (0.58 + 0.18 * b1) * kenar, 0.0, 0.74));
    }`
});
const denizGolgeMesh = new THREE.Mesh(denizGolgeGeo, denizGolgeMat);
denizGolgeMesh.position.y = 0.07;
denizGolgeMesh.renderOrder = 0;
S.add(denizGolgeMesh);

// Çıkış testi için organik girdap halkası
const girdapMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uG: { value: 0 }, uRuh: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) } },
  transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */`
    uniform float uT, uG; uniform vec3 uRuh; varying vec2 vP;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
    const mat2 GROT = mat2(0.80, -0.60, 0.60, 0.80);
    float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = GROT * p * 2.02 + vec2(2.3, 5.7); a *= 0.5; } return s; }
    void main(){
      if (uG < 0.005) discard;
      float dist = length(vP) / 38.0;
      if (dist > 1.0) discard;
      float ang = uT * 1.1 + dist * 3.8;
      vec2 sp = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (vP * 0.09);
      float b = fbm(sp + vec2(uT * 0.22, -uT * 0.14));
      float dis = 1.0 - smoothstep(0.65, 1.0, dist);
      float ruh = exp(-pow((dist - 0.44 + (b - 0.5) * 0.16) / 0.15, 2.0)) * smoothstep(0.30, 0.84, b);
      float kop = exp(-pow((dist - 0.66 + (b - 0.5) * 0.18) / 0.12, 2.0)) * smoothstep(0.28, 0.78, b);
      vec3 col = mix(vec3(0.005, 0.015, 0.025), uRuh, ruh);
      col = mix(col, vec3(0.84, 0.97, 1.0), kop * 0.75);
      gl_FragColor = vec4(col, clamp((ruh * 0.68 + kop * 0.62 + (1.0 - smoothstep(0.0, 0.5, dist)) * 0.65) * dis * uG, 0.0, 0.86));
    }`
});
const girdapMesh = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), girdapMat);
girdapMesh.rotation.x = -Math.PI / 2;
girdapMesh.position.y = 0.15;
girdapMesh.visible = false;
girdapMesh.renderOrder = 2;
S.add(girdapMesh);

// =============================================================================
// 3. 3 GEMİ: DİPSİZ HÜKÜMDAR + LANETLİ MUHAFIZ + KIYAS FIRKATEYNİ
// =============================================================================
function ucgenSay(obj) {
  let tri = 0, mesh = 0;
  obj.traverse(o => {
    if (!o.isMesh || !o.geometry) return;
    mesh++;
    const idx = o.geometry.index;
    const pos = o.geometry.attributes.position;
    tri += idx ? idx.count / 3 : (pos ? pos.count / 3 : 0);
  });
  return { tri: Math.round(tri), mesh };
}

function abisIsiklariEkle(gemi, boss) {
  // Pruva kurukafa & çene içi soğuk abis parlaması (uç kısımdaki çene/diş/zincirleri canlı aydınlatır!)
  const pruvaI = new THREE.PointLight(TONLAR.abis_kabuk.ruhColor, boss ? 34 : 20, boss ? 34 : 24, 1.45);
  pruvaI.position.set(boss ? 12.2 : 9.4, boss ? 5.6 : 4.6, 0);
  gemi.kok.add(pruvaI);

  // Orta borda parlayan kaburga yarığı ışığı (iki yan)
  const bordaR = new THREE.PointLight(TONLAR.abis_kabuk.ruhColor, boss ? 22 : 14, 24, 1.5);
  bordaR.position.set(0.4, 2.3, boss ? 3.8 : 3.0);
  const bordaL = new THREE.PointLight(TONLAR.abis_kabuk.ruhColor, boss ? 22 : 14, 24, 1.5);
  bordaL.position.set(0.4, 2.3, boss ? -3.8 : -3.0);
  gemi.kok.add(bordaR, bordaL);

  // Kıç katedral fenerleri & Abis Kasası ışığı
  const kicI = new THREE.PointLight(TONLAR.abis_kabuk.ruhColor, boss ? 40 : 24, boss ? 54 : 36, 1.45);
  kicI.position.set(boss ? -11.4 : -9.0, boss ? 10.2 : 8.0, 0);
  gemi.kok.add(kicI);

  return [pruvaI, bordaR, bordaL, kicI];
}

const hukumdar = bogulmusGemiYap('hukumdar', { kesmeDuzlemi: SU_KESME });
hukumdar.kok.scale.setScalar(1.24);
const hukumdarIsik = abisIsiklariEkle(hukumdar, true);
const hukumdarStat = ucgenSay(hukumdar.kok);
S.add(hukumdar.kok);

const muhafiz = bogulmusGemiYap('muhafiz', { kesmeDuzlemi: SU_KESME });
muhafiz.kok.scale.setScalar(1.06);
const muhafizIsik = abisIsiklariEkle(muhafiz, false);
const muhafizStat = ucgenSay(muhafiz.kok);
S.add(muhafiz.kok);

// Ölçek kıyası için standart Oyuncu Fırkateyni (sadece "Yan Yana Kıyas" modunda görünür)
const kiyasKok = new THREE.Group();
kiyasKok.rotation.order = 'YXZ';
const kiyasGovde = firkateynGovde('firkateyn');
const kiyasArma = firkateynArma('firkateyn');
kiyasKok.add(kiyasGovde, kiyasArma.grup);
kiyasKok.scale.setScalar(0.78);
kiyasKok.visible = false;
S.add(kiyasKok);

const sHukumdar = { x: 0, z: 0, h: 0.18, v: 0, turn: 0, hp: 100, dead: 0, ph: 0.2, gemiOlcek: 1.24, tip: 'boss' };
const sMuhafiz  = { x: 0, z: 0, h: 0.18, v: 0, turn: 0, hp: 100, dead: 0, ph: 1.8, gemiOlcek: 1.06, tip: 'buyuk' };
const sKiyas    = { x: 0, z: 0, h: 0.18, v: 0, turn: 0, hp: 100, dead: 0, ph: 3.1, gemiOlcek: 0.78, tip: 'oyuncu' };

// =============================================================================
// 4. CANLI BOĞULMUŞLUK EFEKT KATMANLARI (SU SÜZÜLMESİ + PRUVA RUH NEFESİ + ŞELALE)
// =============================================================================
// A) İnce dikey ıslak su süzülmesi damlaları (asla yuvarlak top değil — ince parlak su şeridi!)
const DAMLA_MAX = 420;
const damlaPos = new Float32Array(DAMLA_MAX * 3);
const damlaBoy = new Float32Array(DAMLA_MAX);
const damlaAlf = new Float32Array(DAMLA_MAX);
const damlaGeo = new THREE.BufferGeometry();
damlaGeo.setAttribute('position', new THREE.BufferAttribute(damlaPos, 3));
damlaGeo.setAttribute('aBoy', new THREE.BufferAttribute(damlaBoy, 1));
damlaGeo.setAttribute('aAlfa', new THREE.BufferAttribute(damlaAlf, 1));
const damlaMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uOlcek: { value: 1.0 }, uRenk: { value: new THREE.Color(0xc8f4ff) } },
  vertexShader: /* glsl */`
    attribute float aBoy, aAlfa; uniform float uOlcek; varying float vAlfa;
    void main(){ vAlfa = aAlfa; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(aBoy * uOlcek, 1.5, 42.0); }`,
  fragmentShader: /* glsl */`
    uniform vec3 uRenk; varying float vAlfa;
    void main(){
      vec2 d = gl_PointCoord - 0.5;
      // İnce dikey damla süzülme formu (yatay dar, dikey uzun!)
      float sx = d.x * 5.2;
      float sy = d.y * 1.9;
      float r2 = sx * sx + sy * sy;
      if (r2 > 0.25) discard;
      float cek = exp(-r2 * 11.0);
      gl_FragColor = vec4(uRenk, cek * vAlfa);
    }`
});
const damlaPts = new THREE.Points(damlaGeo, damlaMat);
damlaPts.frustumCulled = false; damlaPts.renderOrder = 14;
S.add(damlaPts);

const damlaHavuz = Array.from({ length: DAMLA_MAX }, () => ({
  aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, omur: 1, boy: 1
}));
let damlaImlec = 0;

function suDamlasiEkle(x, y, z, vx, vy, vz, boy, omur) {
  const p = damlaHavuz[damlaImlec];
  damlaImlec = (damlaImlec + 1) % DAMLA_MAX;
  p.aktif = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.t = 0; p.omur = omur; p.boy = boy;
}

// B) Pruva kurukafa & kaburga yarığı soğuk hayalet sisi + yükselen biyolüminesan ruh kıvılcımları
const RUH_MAX = 360;
const ruhPos = new Float32Array(RUH_MAX * 3);
const ruhCol = new Float32Array(RUH_MAX * 3);
const ruhBoy = new Float32Array(RUH_MAX);
const ruhAlf = new Float32Array(RUH_MAX);
const ruhGeo = new THREE.BufferGeometry();
ruhGeo.setAttribute('position', new THREE.BufferAttribute(ruhPos, 3));
ruhGeo.setAttribute('aRenk', new THREE.BufferAttribute(ruhCol, 3));
ruhGeo.setAttribute('aBoy', new THREE.BufferAttribute(ruhBoy, 1));
ruhGeo.setAttribute('aAlfa', new THREE.BufferAttribute(ruhAlf, 1));
const ruhMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uOlcek: { value: 1.0 } },
  vertexShader: /* glsl */`
    attribute vec3 aRenk; attribute float aBoy, aAlfa; uniform float uOlcek;
    varying vec3 vRenk; varying float vAlfa;
    void main(){ vRenk = aRenk; vAlfa = aAlfa; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(aBoy * uOlcek, 1.5, 92.0); }`,
  fragmentShader: /* glsl */`
    varying vec3 vRenk; varying float vAlfa;
    void main(){
      vec2 d = gl_PointCoord - 0.5;
      float r2 = dot(d, d);
      if (r2 > 0.25) discard;
      float g = exp(-r2 * 13.5);
      gl_FragColor = vec4(vRenk * g * vAlfa, g * vAlfa);
    }`
});
const ruhPts = new THREE.Points(ruhGeo, ruhMat);
ruhPts.frustumCulled = false; ruhPts.renderOrder = 15;
S.add(ruhPts);

const ruhHavuz = Array.from({ length: RUH_MAX }, () => ({
  aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, omur: 1, s0: 1, s1: 2, hex: 0x14f0ff, aMax: 0.4
}));
let ruhImlec = 0;

function ruhParcaEkle(x, y, z, vx, vy, vz, s0, s1, omur, hex, aMax) {
  const p = ruhHavuz[ruhImlec];
  ruhImlec = (ruhImlec + 1) % RUH_MAX;
  p.aktif = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
  p.t = 0; p.omur = omur; p.s0 = s0; p.s1 = s1; p.hex = hex; p.aMax = aMax;
}

// Su yüzeyinde damla mikro halkaları (120 halka · 1 Draw Call)
const halkaCv = document.createElement('canvas'); halkaCv.width = halkaCv.height = 64;
const hc = halkaCv.getContext('2d');
const hg = hc.createRadialGradient(32, 32, 18, 32, 32, 30);
hg.addColorStop(0, 'rgba(180,248,255,0)'); hg.addColorStop(0.55, 'rgba(200,250,255,0.85)'); hg.addColorStop(1, 'rgba(180,248,255,0)');
hc.fillStyle = hg; hc.beginPath(); hc.arc(32, 32, 30, 0, 7); hc.fill();
const HALKA_N = 90;
const halkaGeo = new THREE.PlaneGeometry(2, 2); halkaGeo.rotateX(-Math.PI / 2);
const halkaMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(halkaCv), transparent: true, opacity: 0.45, depthWrite: false });
const halkaIM = new THREE.InstancedMesh(halkaGeo, halkaMat, HALKA_N);
halkaIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
halkaIM.frustumCulled = false; halkaIM.renderOrder = 4;
S.add(halkaIM);
const suHalkalari = Array.from({ length: HALKA_N }, () => ({ aktif: false, x: 0, z: 0, t: 0, omur: 0.85, rMax: 1.2 }));
let halkaImlec = 0;
function mikroHalkaEkle(x, z, rMax = 1.15) {
  const h = suHalkalari[halkaImlec];
  halkaImlec = (halkaImlec + 1) % HALKA_N;
  h.aktif = true; h.x = x; h.z = z; h.t = 0; h.omur = 0.72 + Math.random() * 0.35; h.rMax = rMax;
}

const _tmpV = V(0, 0, 0);
const _col = new THREE.Color();
const _m4 = new THREE.Matrix4();
const _q0 = new THREE.Quaternion();
const _sc = V(1, 1, 1);

function gemiEfektUret(gemi, boss, ton, parlamaCarpan, dt) {
  if (!gemi.kok.visible || gemi.kok.position.y < -6) return;
  gemi.kok.updateMatrixWorld(true);
  const sc = boss ? 1.0 : 0.78;

  // 1) SU SÜZÜLMESİ — pruva çenesi, sarkan zincirler, küpeşte yosunları ve alt bordadan ince damlalar
  if (durum.suSuzulme) {
    const adet = Math.round((boss ? 7 : 5) * Math.min(2, dt * 60));
    for (let k = 0; k < adet; k++) {
      const r = Math.random();
      if (r < 0.45) {
        // Pruva çene kolları, dişler & kurukafa altındaki zincirler
        _tmpV.set((10.2 + Math.random() * 3.8) * sc, (2.2 + Math.random() * 2.8) * sc, (Math.random() - 0.5) * 2.6 * sc);
      } else if (r < 0.82) {
        // İki yan borda yosun perdeleri & alt kaburga/lombarlar
        const yan = Math.random() < 0.5 ? 1 : -1;
        _tmpV.set((Math.random() - 0.45) * 16.0 * sc, (1.4 + Math.random() * 3.2) * sc, yan * (2.2 + Math.random() * 0.65) * sc);
      } else {
        // Kıç katedral galerisi & alt yosunlar
        _tmpV.set((-10.8 - Math.random() * 1.4) * sc, (3.2 + Math.random() * 2.6) * sc, (Math.random() - 0.5) * 3.6 * sc);
      }
      gemi.kok.localToWorld(_tmpV);
      if (_tmpV.y > 0.4) {
        suDamlasiEkle(_tmpV.x, _tmpV.y, _tmpV.z, (Math.random() - 0.5) * 0.35, -1.2 - Math.random() * 1.6, (Math.random() - 0.5) * 0.35,
          0.95 + Math.random() * 0.85, 0.55 + Math.random() * 0.5);
      }
    }
  }

  // 2) PRUVA & YARIK RUHU — kurukafa çenesinden, gözlerden, kaburga yarığından ve Abis Kasası'ndan yükselen soğuk ruh sisi + kıvılcımlar!
  if (durum.pruvaRuhu) {
    const guc = parlamaCarpan;
    // Kurukafa çene & göz nefesi
    if (Math.random() < 0.88) {
      _tmpV.set((11.6 + Math.random() * 2.2) * sc, (4.3 + Math.random() * 1.8) * sc, (Math.random() - 0.5) * 1.5 * sc);
      gemi.kok.localToWorld(_tmpV);
      const kivilcim = Math.random() < 0.42;
      ruhParcaEkle(
        _tmpV.x, _tmpV.y, _tmpV.z,
        (Math.random() - 0.5) * 1.1, (kivilcim ? 1.5 : 0.75) + Math.random() * 1.1, (Math.random() - 0.5) * 1.1,
        kivilcim ? 0.55 : 2.2, kivilcim ? 0.14 : 5.4,
        kivilcim ? 1.05 + Math.random() * 0.5 : 1.55 + Math.random() * 0.7,
        kivilcim ? 0xe8fdff : ton.ruhColor,
        (kivilcim ? 0.58 : 0.16) * guc
      );
    }
    // Orta borda parlayan kaburga yarığından sızan soğuk abis sisi
    if (Math.random() < 0.75) {
      const yan = Math.random() < 0.5 ? 1 : -1;
      _tmpV.set((-2.4 + Math.random() * 6.8) * sc, (1.2 + Math.random() * 1.5) * sc, yan * 2.75 * sc);
      gemi.kok.localToWorld(_tmpV);
      ruhParcaEkle(
        _tmpV.x, _tmpV.y, _tmpV.z,
        (Math.random() - 0.5) * 0.6, 0.7 + Math.random() * 0.9, yan * (0.35 + Math.random() * 0.45),
        1.8, 4.4, 1.35 + Math.random() * 0.5, ton.ruhColor, 0.14 * guc
      );
    }
    // Hükümdar kıç Abis Kasası & org katedrali fenerlerinden süzülen ruh kıvılcımları
    if (boss && Math.random() < 0.52) {
      _tmpV.set(-8.2 + (Math.random() - 0.5) * 3.8, 6.2 + Math.random() * 3.8, (Math.random() - 0.5) * 2.8);
      gemi.kok.localToWorld(_tmpV);
      ruhParcaEkle(
        _tmpV.x, _tmpV.y, _tmpV.z,
        (Math.random() - 0.5) * 0.5, 1.1 + Math.random() * 1.1, (Math.random() - 0.5) * 0.5,
        0.55, 0.15, 1.2 + Math.random() * 0.5, ton.ruhColor, 0.48 * guc
      );
    }
  }
}

// =============================================================================
// 5. DURUM, KAMERA AÇILARI & ARAYÜZ
// =============================================================================
const ACILAR = {
  oyun55:  { ad: '55° Oyun Açısı',    dir: KAMERA_YON.clone(),                 hedef: V(0, 6.2, 0),    gorus: 54 },
  pruva:   { ad: 'Pruva & Çene',      dir: V(0.76, 0.30, 0.58).normalize(),    hedef: V(10.8, 4.8, 0), gorus: 22 },
  borda:   { ad: 'Borda & Kaburga',   dir: V(0.14, 0.28, 0.95).normalize(),    hedef: V(0.2, 3.8, 0),  gorus: 26 },
  kic:     { ad: 'Kıç Org Katedrali', dir: V(-0.80, 0.38, 0.46).normalize(),   hedef: V(-10.4, 7.2, 0), gorus: 24 },
  ust:     { ad: 'Üstten Güverte',    dir: V(0.18, 0.92, 0.34).normalize(),    hedef: V(0, 5.2, 0),    gorus: 36 }
};

const qs = new URLSearchParams(location.search);
const durum = {
  gemi: ['hukumdar', 'muhafiz', 'kiyas'].includes(qs.get('gemi')) ? qs.get('gemi') : 'hukumdar',
  aci: ACILAR[qs.get('aci')] ? qs.get('aci') : 'pruva',
  isik: ISIKLAR[qs.get('isik')] ? qs.get('isik') : 'firtina',
  ton: TONLAR[qs.get('ton')] ? qs.get('ton') : 'abis_kabuk',
  parlamaIdx: 1, // Güçlü · AAA
  suSuzulme: true,
  pruvaRuhu: true,
  abisKarga: true,
  don: false,
  cikisT: -1 // >= 0 iken 4.6sn su altından çıkış testi oynar
};

let azimut = 0, egim = 0.5, gorus = 22, kullaniciZoom = 1.0;
const hedef = V(0, 5, 0);
const _YUKARI = V(0, 1, 0);
const _hedefTmp = V(0, 0, 0);

function duzenUygula() {
  if (durum.gemi === 'hukumdar') {
    hukumdar.kok.visible = true;
    muhafiz.kok.visible = false;
    kiyasKok.visible = false;
    sHukumdar.x = 0; sHukumdar.z = 0; sHukumdar.h = 0.18;
    istatistikEl.innerHTML = `<strong>Dipsiz Hükümdar</strong> · Ölçek <strong>1.24×</strong> · <strong>${hukumdarStat.tri.toLocaleString('tr-TR')}</strong> üçgen · <strong>${hukumdarStat.mesh}</strong> mesh · 3 direk · 9 org borusu · Çift dişli çene`;
  } else if (durum.gemi === 'muhafiz') {
    hukumdar.kok.visible = false;
    muhafiz.kok.visible = true;
    kiyasKok.visible = false;
    sMuhafiz.x = 0; sMuhafiz.z = 0; sMuhafiz.h = 0.18;
    istatistikEl.innerHTML = `<strong>Lanetli Muhafız</strong> · Ölçek <strong>1.06×</strong> · <strong>${muhafizStat.tri.toLocaleString('tr-TR')}</strong> üçgen · <strong>${muhafizStat.mesh}</strong> mesh · 2 direk · 5 org borusu · Tek çene`;
  } else {
    hukumdar.kok.visible = true;
    muhafiz.kok.visible = true;
    kiyasKok.visible = true;
    sHukumdar.x = 0;   sHukumdar.z = 0;    sHukumdar.h = 0.18;
    sMuhafiz.x  = -4;  sMuhafiz.z  = -22;  sMuhafiz.h  = 0.18;
    sKiyas.x    = 4;   sKiyas.z    = 20;   sKiyas.h    = 0.18;
    istatistikEl.innerHTML = `<strong>Yan Yana Ölçek Kıyası</strong> · Ortada <strong>Dipsiz Hükümdar (1.24×)</strong> · Arkada <strong>Lanetli Muhafız (1.06×)</strong> · Önde <strong>Oyuncu Fırkateyni (0.78×)</strong>`;
  }
}

function aciSec(id) {
  if (!ACILAR[id]) return;
  durum.aci = id;
  kullaniciZoom = 1.0;
  const a = ACILAR[id];
  const d = a.dir.clone().applyAxisAngle(_YUKARI, 0.18);
  azimut = Math.atan2(d.x, d.z);
  egim = Math.asin(clamp(d.y, -0.99, 0.99));
  gorus = durum.gemi === 'kiyas' && id === 'oyun55' ? 76 : a.gorus;
  uiGuncelle();
}

function tonVeIsikUygula() {
  const ton = TONLAR[durum.ton];
  const isik = ISIKLAR[durum.isik];
  const par = PARLAMA_KADEME[durum.parlamaIdx];

  document.documentElement.style.setProperty('--vurgu', ton.ruhHex);
  document.documentElement.style.setProperty('--av-rgb', ton.avRgb);

  hukumdar.tonUygula(ton.id);
  muhafiz.tonUygula(ton.id);

  for (const l of [...hukumdarIsik, ...muhafizIsik]) l.color.setHex(ton.ruhColor);
  abisRim.color.setHex(ton.ruhColor);
  denizGolgeU.uAbisRenk.value.setHex(ton.denizAbis);
  denizGolgeU.uAbisParlak.value.setHex(ton.denizParlak);
  denizGolgeU.uRuhRenk.value.setHex(ton.ruhColor);
  denizGolgeU.uKararma.value = isik.kararma;
  girdapMat.uniforms.uRuh.value.setHex(ton.ruhColor);

  S.background.copy(SIS).lerp(new THREE.Color(ton.denizAbis), isik.kararma);
  gunesIsik.intensity = isik.gunesGuc * ESKI_ISIK;
  gunesIsik.color.setHex(isik.gunesRenk);
  hemi.intensity = isik.hemiGuc * ESKI_ISIK;
  hemi.color.setHex(isik.hemiUst);
  hemi.groundColor.setHex(isik.hemiAlt);
  abisRim.intensity = isik.rimGuc * ESKI_ISIK;
  abisDolgu.intensity = isik.dolguGuc * ESKI_ISIK;

  hukumdar.kargalar.visible = durum.abisKarga;
  muhafiz.kargalar.visible = durum.abisKarga;
  hukumdar.haleler.visible = durum.pruvaRuhu;
  muhafiz.haleler.visible = durum.pruvaRuhu;

  efektOzetEl.textContent = [
    durum.abisKarga ? '🦅 Abis Kargaları' : null,
    durum.suSuzulme ? '💧 Su Süzülmesi' : null,
    durum.pruvaRuhu ? '👻 Pruva Ruhu' : null,
    `✨ ${par.ad}`
  ].filter(Boolean).join(' · ');
}

function uiGuncelle() {
  const mk = (metin, aktif, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = metin;
    b.setAttribute('aria-pressed', String(!!aktif));
    b.onclick = fn;
    return b;
  };

  document.getElementById('gemi-grup').replaceChildren(
    mk('Dipsiz Hükümdar', durum.gemi === 'hukumdar', () => { durum.gemi = 'hukumdar'; duzenUygula(); aciSec(durum.aci); }),
    mk('Lanetli Muhafız', durum.gemi === 'muhafiz', () => { durum.gemi = 'muhafiz'; duzenUygula(); aciSec(durum.aci); }),
    mk('Yan Yana Kıyas', durum.gemi === 'kiyas', () => { durum.gemi = 'kiyas'; duzenUygula(); aciSec('oyun55'); })
  );

  document.getElementById('aci-grup').replaceChildren(
    ...Object.entries(ACILAR).map(([k, a]) => mk(a.ad, durum.aci === k, () => aciSec(k))),
    mk(durum.don ? '⟳ 360° Açık' : '⟳ 360°', durum.don, () => { durum.don = !durum.don; uiGuncelle(); })
  );

  document.getElementById('isik-grup').replaceChildren(
    ...Object.entries(ISIKLAR).map(([k, v]) => mk(v.ad, durum.isik === k, () => { durum.isik = k; tonVeIsikUygula(); uiGuncelle(); }))
  );

  document.getElementById('ton-grup').replaceChildren(
    ...Object.values(TONLAR).map(t => mk(t.ad, durum.ton === t.id, () => { durum.ton = t.id; tonVeIsikUygula(); uiGuncelle(); }))
  );

  const par = PARLAMA_KADEME[durum.parlamaIdx];
  document.getElementById('efekt-grup').replaceChildren(
    mk('🦅 Abis Kargaları', durum.abisKarga, () => { durum.abisKarga = !durum.abisKarga; tonVeIsikUygula(); uiGuncelle(); }),
    mk('💧 Su Süzülmesi', durum.suSuzulme, () => { durum.suSuzulme = !durum.suSuzulme; tonVeIsikUygula(); uiGuncelle(); }),
    mk('👻 Pruva Ruhu', durum.pruvaRuhu, () => { durum.pruvaRuhu = !durum.pruvaRuhu; tonVeIsikUygula(); uiGuncelle(); }),
    mk(`✨ Parlama: ${par.ad}`, true, () => { durum.parlamaIdx = (durum.parlamaIdx + 1) % PARLAMA_KADEME.length; tonVeIsikUygula(); uiGuncelle(); })
  );
}

document.getElementById('btn-cikis').onclick = () => {
  durum.cikisT = 0;
};

let surukle = null;
kap.addEventListener('pointerdown', e => { surukle = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { surukle = null; });
addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - surukle[0]) * 0.007;
  egim = clamp(egim + (e.clientY - surukle[1]) * 0.0055, 0.06, 1.48);
  surukle = [e.clientX, e.clientY];
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  kullaniciZoom = clamp(kullaniciZoom * (e.deltaY > 0 ? 1.09 : 0.92), 0.35, 2.2);
}, { passive: false });

addEventListener('resize', () => R.setSize(window.innerWidth, window.innerHeight));

duzenUygula();
tonVeIsikUygula();
aciSec(durum.aci);

// =============================================================================
// 6. ANA DÖNGÜ
// =============================================================================
let sonT = performance.now();
function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - sonT) / 1000);
  sonT = simdi;
  const t = simdi * 0.001;

  if (durum.don) azimut += dt * 0.40;

  const ton = TONLAR[durum.ton];
  const par = PARLAMA_KADEME[durum.parlamaIdx];

  // Su altından çıkış testi (4.6sn ağır çekim Flying Dutchman çıkışı)
  let cikisY = 0, cikisPitch = 0, girdapGuc = 0;
  if (durum.cikisT >= 0) {
    durum.cikisT += dt;
    const u = clamp(durum.cikisT / 4.6, 0, 1);
    const e = qst(0, 1, u);
    const kabarma = Math.sin(u * Math.PI) * (1 - e) * 2.4;
    cikisY = lerp(-26.0, 0.0, e) + kabarma;
    cikisPitch = Math.sin(u * Math.PI) * (1 - e) * 0.42;
    girdapGuc = Math.sin(u * Math.PI) * (1 - u * 0.25);
    if (durum.cikisT >= 4.6) durum.cikisT = -1;
  }

  girdapMesh.visible = girdapGuc > 0.01;
  if (girdapMesh.visible) {
    girdapMat.uniforms.uT.value = t;
    girdapMat.uniforms.uG.value = girdapGuc;
  }

  deniz.guncelle(t, C, 0, 0, 220, 360, { dt, yagmurSis: ISIKLAR[durum.isik].kararma * 0.55 });
  denizGolgeU.uT.value = t;
  kalyonFenerGuncelle(t);
  if (kiyasArma.bayrakG) flamaDalga(kiyasArma.bayrakG, t);

  // Gerçek hidrostatik dalga fiziği (gemiPoz) + parlama seviyesi uygulaması
  const isikOran = par.isik * (0.65 + ISIKLAR[durum.isik].kararma * 0.55);
  const guncelleBogulmus = (gemi, stObj, isiklar, boss, cikisUygula) => {
    if (!gemi.kok.visible) return;
    gemiPoz(gemi.kok, stObj, t, false, dt);
    if (cikisUygula) {
      gemi.kok.position.y += cikisY;
      gemi.kok.rotation.z += cikisPitch;
    }
    gemi.guncelle(t + (boss ? 0 : 1.1));
    // Parlama çarpanını canlı uygula (pruva gözleri, kaburga yarığı, vitray, yelken amblemi!)
    gemi.fenerIsik.cekirdek.emissiveIntensity *= par.carpan;
    gemi.fenerIsik.cam.emissiveIntensity *= par.carpan;
    gemi.fenerIsik.yelkenArmali.emissiveIntensity *= lerp(1.0, par.carpan, 0.65);
    const nefes = 0.88 + 0.16 * Math.sin(t * 2.5 + (boss ? 0 : 1.4));
    const bazlar = boss ? [34, 22, 22, 42] : [20, 14, 14, 24];
    isiklar.forEach((l, idx) => {
      l.intensity = (durum.pruvaRuhu || idx === 3 ? bazlar[idx] : bazlar[idx] * 0.35) * isikOran * nefes;
    });
    gemiEfektUret(gemi, boss, ton, par.carpan, dt);
    // Çıkış sırasında ek şelale damlaları!
    if (cikisUygula && durum.cikisT >= 0 && durum.cikisT < 3.6) {
      for (let i = 0; i < 10; i++) {
        const bx = (Math.random() - 0.45) * 24, bz = (Math.random() - 0.5) * 7.5;
        suDamlasiEkle(stObj.x + bx, Math.max(0.5, gemi.kok.position.y + 3 + Math.random() * 8), stObj.z + bz,
          (Math.random() - 0.5) * 3.5, 2.5 + Math.random() * 4.5, (Math.random() - 0.5) * 3.5, 1.8, 0.9);
      }
    }
  };

  guncelleBogulmus(hukumdar, sHukumdar, hukumdarIsik, true, durum.gemi !== 'muhafiz');
  guncelleBogulmus(muhafiz, sMuhafiz, muhafizIsik, false, durum.gemi === 'muhafiz' || durum.gemi === 'kiyas');
  if (kiyasKok.visible) gemiPoz(kiyasKok, sKiyas, t, true, dt);

  // Parçacık simülasyonları (Zero-GC)
  const ptOlcek = (window.innerHeight / Math.max(14, gorus)) * Math.min(window.devicePixelRatio || 1, 2) * 1.45;
  damlaMat.uniforms.uOlcek.value = ptOlcek;
  ruhMat.uniforms.uOlcek.value = ptOlcek;

  let cD = 0;
  for (let i = 0; i < DAMLA_MAX; i++) {
    const p = damlaHavuz[i];
    if (!p.aktif) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.aktif = false; continue; }
    p.vy -= 14.5 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const suY = dalga(p.x, p.z, t);
    if (p.y <= suY + 0.12) {
      if (Math.random() < 0.28) mikroHalkaEkle(p.x, p.z, 0.85 + Math.random() * 0.75);
      p.aktif = false;
      continue;
    }
    const u = p.t / p.omur;
    damlaPos[cD * 3] = p.x; damlaPos[cD * 3 + 1] = p.y; damlaPos[cD * 3 + 2] = p.z;
    damlaBoy[cD] = p.boy * (0.9 + u * 0.45);
    damlaAlf[cD] = Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) * (1 - u * 0.4) * 0.72;
    cD++;
  }
  damlaGeo.setDrawRange(0, cD);
  damlaGeo.attributes.position.needsUpdate = true;
  damlaGeo.attributes.aBoy.needsUpdate = true;
  damlaGeo.attributes.aAlfa.needsUpdate = true;

  let cR = 0;
  for (let i = 0; i < RUH_MAX; i++) {
    const p = ruhHavuz[i];
    if (!p.aktif) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.aktif = false; continue; }
    const u = p.t / p.omur;
    p.x += p.vx * dt + Math.sin(t * 2.5 + i) * 0.25 * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    ruhPos[cR * 3] = p.x; ruhPos[cR * 3 + 1] = p.y; ruhPos[cR * 3 + 2] = p.z;
    _col.setHex(p.hex);
    ruhCol[cR * 3] = _col.r; ruhCol[cR * 3 + 1] = _col.g; ruhCol[cR * 3 + 2] = _col.b;
    ruhBoy[cR] = lerp(p.s0, p.s1, u) * 2.1;
    ruhAlf[cR] = Math.sin(Math.min(1, u * 3.5) * Math.PI * 0.5) * (1 - u) * p.aMax;
    cR++;
  }
  ruhGeo.setDrawRange(0, cR);
  ruhGeo.attributes.position.needsUpdate = true;
  ruhGeo.attributes.aRenk.needsUpdate = true;
  ruhGeo.attributes.aBoy.needsUpdate = true;
  ruhGeo.attributes.aAlfa.needsUpdate = true;

  let cH = 0;
  for (let i = 0; i < HALKA_N; i++) {
    const h = suHalkalari[i];
    if (!h.aktif) continue;
    h.t += dt;
    if (h.t >= h.omur) { h.aktif = false; continue; }
    const u = h.t / h.omur;
    const rad = lerp(0.18, h.rMax, u);
    _tmpV.set(h.x, dalga(h.x, h.z, t) + 0.16, h.z);
    _sc.set(rad, 1, rad);
    _m4.compose(_tmpV, _q0, _sc);
    halkaIM.setMatrixAt(cH++, _m4);
  }
  halkaIM.count = cH;
  halkaIM.instanceMatrix.needsUpdate = true;

  // Kamera
  const aCfg = ACILAR[durum.aci];
  const olcF = durum.gemi === 'muhafiz' ? 1.06 : 1.24;
  if (durum.gemi === 'kiyas' && durum.aci === 'oyun55') {
    hedef.set(0, 5.5, 0);
    gorus = 76 * kullaniciZoom;
  } else {
    _hedefTmp.copy(aCfg.hedef).multiplyScalar(olcF).applyAxisAngle(_YUKARI, 0.18);
    hedef.copy(_hedefTmp);
    gorus = (durum.gemi === 'muhafiz' ? aCfg.gorus * 0.88 : aCfg.gorus) * kullaniciZoom;
  }

  const oran = window.innerWidth / Math.max(1, window.innerHeight);
  C.top = gorus * 0.5; C.bottom = -gorus * 0.5;
  C.left = -gorus * oran * 0.5; C.right = gorus * oran * 0.5;
  C.updateProjectionMatrix();

  C.position.copy(hedef)
    .addScaledVector(V(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim)), 420);
  C.lookAt(hedef);

  R.render(S, C);
}
requestAnimationFrame(dongu);

window.DOKU_HAZIR = bogulmusDokuHazir();
window.ATOLYE = { aciSec, durum };
window.HAZIR = true;
