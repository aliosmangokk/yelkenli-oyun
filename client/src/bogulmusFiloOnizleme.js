// Boğulmuş Filo — Dipsiz Hükümdar & Lanetli Boğulmuşlar · 45sn Sinematik Önizleme V3
// İlk import ZORUNLU: oyunun doğrusal renk düzeni (LinearSRGBColorSpace + NoToneMapping). Ana oyuna dokunmaz.
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { KAMERA_YON, GUNES, ESKI_ISIK, SIS } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz } from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';
import { bogulmusGemiYap, bogulmusDokuHazir } from './render/bogulmusFilo.js';
import { bogulmusPrangaKur } from './render/bogulmusPranga.js';
import { bogulmusVinyetKur } from './render/bogulmusVinyet.js';
import { bogulmusFinalKur, FINALLER } from './render/bogulmusFinal.js';
import { bogulmusGulleVfxKur, ruhIziSeritKur, izRuhSiluetleriKur, gullePatlamaKur } from './render/bogulmusAtisVeIzVfx.js';
import { firkateynGovde, firkateynArma } from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';
import { kalyonFenerGuncelle } from './render/kraliyetKalyonuGovde.js';
import { dalga } from '../../shared/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

const kap = document.getElementById('sahne');
const bildirimEl = document.getElementById('bildirim-kutu');
const bildirimMetinEl = document.getElementById('bildirim-metin');
const bildirimAltEl = document.getElementById('bildirim-alt');
const bossKartEl = document.getElementById('boss-kart');
const bkUstEl = document.getElementById('bk-ust');
const bkAdEl = document.getElementById('bk-ad');
const bkSozEl = document.getElementById('bk-soz');
const bkDebuffEl = document.getElementById('bk-debuff');
const etiketlerEl = document.getElementById('etiketler');
const zamanSayacEl = document.getElementById('zaman-sayac');
const fazEtiketEl = document.getElementById('faz-etiket');
const zamanCubukEl = document.getElementById('zaman-cubuk');
const mp3DurumEl = document.getElementById('mp3-durum');
const sinemaSeritEls = Array.from(document.querySelectorAll('.sinema-serit'));

// =============================================================================
// 1. RENK PALETLERİ — VARSAYILAN: YÜKSEK KONTRASTLI ABİS KABUĞU
// =============================================================================
const TONLAR = {
  abis_kabuk: {
    id: 'abis_kabuk',
    ad: '1 · Abis Kabuğu',
    ruhHex: '#14f0ff',
    ruhColor: 0x14f0ff,
    ruhKoyu: 0x05334a,
    sisRenk: 0x0a384c,
    denizAbis: 0x020b12,
    denizParlak: 0x082638,
    avRgb: '20, 240, 255'
  },
  hollandali: {
    id: 'hollandali',
    ad: '2 · Uçan Hollandalı',
    ruhHex: '#38ffb2',
    ruhColor: 0x38ffb2,
    ruhKoyu: 0x074535,
    sisRenk: 0x0d4c40,
    denizAbis: 0x021011,
    denizParlak: 0x0a302f,
    avRgb: '56, 255, 178'
  },
  batik_zehir: {
    id: 'batik_zehir',
    ad: '3 · Batık Zehir',
    ruhHex: '#94ff2e',
    ruhColor: 0x94ff2e,
    ruhKoyu: 0x194715,
    sisRenk: 0x164a22,
    denizAbis: 0x030e08,
    denizParlak: 0x0e2e16,
    avRgb: '148, 255, 46'
  }
};

// =============================================================================
// 2. THREE.JS SAHNE, KAMERA, IŞIKLAR & 60 FPS PERFORMANS BÜTÇESİ (SIFIR GÖRSEL KAYIP!)
// =============================================================================
const R = new THREE.WebGLRenderer({ antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' });
// Retina'da 2× yerine oyunun 2K bütçesiyle uyumlu 1.5× -> netlik korunur, piksel yükü %44 düşer!
R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
R.setSize(window.innerWidth, window.innerHeight);
R.outputColorSpace = THREE.LinearSRGBColorSpace;
R.toneMapping = THREE.NoToneMapping;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFShadowMap;
// Oyunun sahne.js standardı: gölge haritası her 2 karede bir güncellenir (GPU yükünü yarıya indirir, gözle fark 0!)
R.shadowMap.autoUpdate = false;
R.shadowMap.needsUpdate = true;
R.localClippingEnabled = true;
kap.appendChild(R.domElement);

const SU_KESME = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);

const S = new THREE.Scene();
const GUN_ARKA = SIS.clone(); // 0x3a9fbd — oyunun gerçek gündüz deniz rengi
const ABIS_ARKA = new THREE.Color(TONLAR.abis_kabuk.denizAbis);
S.background = GUN_ARKA.clone();

const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000);

const hemi = new THREE.HemisphereLight(0xf2f9ff, 0x245566, 0.95 * ESKI_ISIK);
S.add(hemi);

const gunesIsik = new THREE.DirectionalLight(0xfff3dc, 1.38 * ESKI_ISIK);
gunesIsik.position.copy(GUNES).multiplyScalar(240);
gunesIsik.castShadow = true;
gunesIsik.shadow.mapSize.set(1536, 1536);
gunesIsik.shadow.camera.near = 20;
gunesIsik.shadow.camera.far = 620;
const sg = 215;
gunesIsik.shadow.camera.left = -sg;
gunesIsik.shadow.camera.right = sg;
gunesIsik.shadow.camera.top = sg;
gunesIsik.shadow.camera.bottom = -sg;
gunesIsik.shadow.bias = -0.0005;
S.add(gunesIsik, gunesIsik.target);

const abisRimIsik = new THREE.DirectionalLight(TONLAR.abis_kabuk.ruhColor, 0.0);
abisRimIsik.position.set(130, 105, -140);
S.add(abisRimIsik);

const abisDolguIsik = new THREE.DirectionalLight(0x52a8c2, 0.0);
abisDolguIsik.position.set(-100, 130, 120);
S.add(abisDolguIsik);

// =============================================================================
// 3. OYUNUN GERÇEK DENİZİ (denizKur) + EFEKT MOTORU (efektlerKur) + FIRTINA KATMANLARI
// =============================================================================
const deniz = denizKur(S);
const fx = efektlerKur(S);
// Tek WebGL konteksti içi AAA baskıcı vinyet (Safari 2. canvas senkron takılmasını bitirir!)
const vinyet = bogulmusVinyetKur(S);
const _vinyetRuh = new THREE.Color(TONLAR.abis_kabuk.ruhColor);

// İnce Fırtına Gölgesi / Kararma Örtüsü (y = 0.08): gerçek dalgaları ASLA örtmez, denizi fırtınada derinleştirir!
const firtinaGolgeU = {
  uT: { value: 0 },
  uKararma: { value: 0 },
  uSimsek: { value: 0 },
  uAbisRenk: { value: new THREE.Color(TONLAR.abis_kabuk.denizAbis) },
  uAbisParlak: { value: new THREE.Color(TONLAR.abis_kabuk.denizParlak) },
  uRuhRenk: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) }
};
const firtinaGolgeGeo = new THREE.PlaneGeometry(1180, 1180);
firtinaGolgeGeo.rotateX(-Math.PI / 2);
const firtinaGolgeMat = new THREE.ShaderMaterial({
  uniforms: firtinaGolgeU,
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */`
    varying vec3 vW;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */`
    uniform float uT, uKararma, uSimsek;
    uniform vec3 uAbisRenk, uAbisParlak, uRuhRenk;
    varying vec3 vW;
    varying vec2 vUv;
    float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y);
    }
    const mat2 MROT = mat2(0.80, -0.60, 0.60, 0.80);
    float fbm(vec2 p){
      float s = 0.0, a = 0.5;
      for (int i = 0; i < 3; i++){ s += a * vn(p); p = MROT * p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
      return s;
    }
    void main(){
      if (uKararma < 0.005) discard;
      vec2 p = vW.xz;
      float b1 = fbm(p * 0.011 + vec2(uT * 0.024, -uT * 0.016));
      float b2 = vn(p * 0.032 - vec2(uT * 0.032, uT * 0.022));
      float golge = smoothstep(0.18, 0.85, b1 * 0.70 + b2 * 0.30);
      float rad = length((vUv - 0.5) * 2.0);
      float kenar = 1.0 - smoothstep(0.76, 1.0, rad);
      vec3 col = mix(uAbisRenk, uAbisParlak, golge * 0.72);
      col += uRuhRenk * (smoothstep(0.66, 0.94, b2) * 0.06);
      col += vec3(0.16, 0.30, 0.42) * uSimsek * (0.35 + 0.45 * b1);
      float a = uKararma * (0.56 + 0.22 * golge) * (1.0 - uSimsek * 0.22) * kenar;
      gl_FragColor = vec4(col, clamp(a, 0.0, 0.78));
    }`
});
const firtinaGolgeMesh = new THREE.Mesh(firtinaGolgeGeo, firtinaGolgeMat);
firtinaGolgeMesh.position.y = 0.08;
firtinaGolgeMesh.renderOrder = 0;
firtinaGolgeMesh.frustumCulled = false;
S.add(firtinaGolgeMesh);

// 2 Katmanlı Ağır Bastıran 3B Paralaks Fırtına Bulutu (merkez erken-çıkış discard -> Safari 60 FPS + yüksek baskı!)
const sisU = {
  uT: { value: 0 },
  uGuc: { value: 0 },
  uDaralma: { value: 0 },
  uSimsek: { value: 0 },
  uRenk: { value: new THREE.Color(TONLAR.abis_kabuk.sisRenk) },
  uParlak: { value: new THREE.Color(TONLAR.abis_kabuk.ruhColor) }
};
const sisKatmanlar = [];
[
  { y: 10.5, boy: 1120, frek: 4.0, hizX: 0.028, hizY: 0.017, opak: 0.68 },
  { y: 23.0, boy: 1180, frek: 6.2, hizX: -0.034, hizY: 0.022, opak: 0.56 }
].forEach((k, idx) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...sisU,
      uFrek: { value: k.frek },
      uHiz: { value: new THREE.Vector2(k.hizX, k.hizY) },
      uOpak: { value: k.opak },
      uFaz: { value: idx * 2.1 }
    },
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc, uDaralma, uSimsek, uFrek, uOpak, uFaz;
      uniform vec2 uHiz;
      uniform vec3 uRenk, uParlak;
      varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y);
      }
      const mat2 SROT = mat2(0.80, -0.60, 0.60, 0.80);
      float fbm(vec2 p){
        float s = 0.0, a = 0.5;
        for (int i = 0; i < 3; i++){ s += a * vn(p); p = SROT * p * 2.02 + vec2(3.1, 7.4); a *= 0.5; }
        return s;
      }
      void main(){
        if (uGuc < 0.005) discard;
        vec2 uv = (vUv - 0.5) * 2.0;
        float r = length(uv);
        // Oyuncunun üzerine doğru bastıran ağır fırtına gözü (savaş alanı net, kenarlar ezici ve boğucu!)
        float gozBas = mix(0.26, 0.14, uDaralma);
        if (r < gozBas || r > 1.0) discard;
        float s1 = fbm(vUv * uFrek + uHiz * uT + vec2(uFaz, -uFaz * 0.6));
        float s2 = vn(vUv * (uFrek * 1.9) - uHiz * uT * 1.35 + vec2(s1 * 1.15));
        float bulut = smoothstep(0.18 - uDaralma * 0.07, 0.76, s1 * 0.64 + s2 * 0.36);
        float gozBit = mix(0.62, 0.44, uDaralma);
        float halka = smoothstep(gozBas, gozBit, r) * (1.0 - smoothstep(0.88, 1.0, r));
        vec3 karaBulut = mix(vec3(0.001, 0.005, 0.010), uRenk * 0.28, s1);
        karaBulut += uParlak * (smoothstep(0.76, 0.96, s2) * 0.04 + uSimsek * 0.40 * s1);
        float yogunluk = bulut * halka * uGuc * uOpak * (0.94 + uDaralma * 0.28);
        gl_FragColor = vec4(karaBulut, clamp(yogunluk, 0.0, 0.80));
      }`
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(k.boy, k.boy), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = k.y;
  m.renderOrder = 12 + idx;
  m.frustumCulled = false;
  S.add(m);
  sisKatmanlar.push(m);
});

// Eğik 3D Fırtına Yağmuru (900 çizgi · 1 Draw Call · Zero-GC)
const YAGMUR_MAX = 900;
const yagmurPos = new Float32Array(YAGMUR_MAX * 6);
const yagmurBaz = new Float32Array(YAGMUR_MAX * 3);
const yagmurHiz = new Float32Array(YAGMUR_MAX);
for (let i = 0; i < YAGMUR_MAX; i++) {
  yagmurBaz[i * 3] = (Math.random() - 0.5) * 440;
  yagmurBaz[i * 3 + 1] = Math.random() * 170 + 4;
  yagmurBaz[i * 3 + 2] = (Math.random() - 0.5) * 440;
  yagmurHiz[i] = 165 + Math.random() * 85;
}
const yagmurGeo = new THREE.BufferGeometry();
yagmurGeo.setAttribute('position', new THREE.BufferAttribute(yagmurPos, 3));
const yagmurMat = new THREE.LineBasicMaterial({ color: 0xb8eeff, transparent: true, opacity: 0.0, depthWrite: false });
const yagmurHat = new THREE.LineSegments(yagmurGeo, yagmurMat);
yagmurHat.renderOrder = 16;
yagmurHat.frustumCulled = false;
S.add(yagmurHat);

// Su Yüzeyine Düşen Yağmur Damlası Halkaları (300 halka · 1 Draw Call)
const damlaCv = document.createElement('canvas'); damlaCv.width = damlaCv.height = 64;
const dc = damlaCv.getContext('2d');
const dg = dc.createRadialGradient(32, 32, 20, 32, 32, 30);
dg.addColorStop(0, 'rgba(200,248,255,0)'); dg.addColorStop(0.5, 'rgba(210,250,255,0.85)'); dg.addColorStop(1, 'rgba(200,248,255,0)');
dc.fillStyle = dg; dc.beginPath(); dc.arc(32, 32, 30, 0, 7); dc.fill();
const DAMLA_N = 300;
const damlaGeo = new THREE.PlaneGeometry(2, 2); damlaGeo.rotateX(-Math.PI / 2);
const damlaMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(damlaCv), transparent: true, opacity: 0.0, depthWrite: false });
const damlaIM = new THREE.InstancedMesh(damlaGeo, damlaMat, DAMLA_N);
damlaIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
damlaIM.frustumCulled = false; damlaIM.renderOrder = 4;
S.add(damlaIM);
const damlalar = Array.from({ length: DAMLA_N }, () => ({
  rx: (Math.random() - 0.5) * 280, rz: (Math.random() - 0.5) * 280,
  t: Math.random(), hiz: 1.4 + Math.random() * 1.4, rMax: 0.65 + Math.random() * 0.85
}));
const _dm = new THREE.Matrix4(), _dp = new THREE.Vector3(), _dq = new THREE.Quaternion(), _ds = new THREE.Vector3();

// Havada Uçuşan 24 Küçük Kıvrık Kanatlı Karga / Akbaba Sürüsü (1 Draw Call)
const KARGA_N = 24;
const kargaPos = new Float32Array(KARGA_N * 4 * 3 * 3);
const kargaGeo = new THREE.BufferGeometry();
kargaGeo.setAttribute('position', new THREE.BufferAttribute(kargaPos, 3));
const kargaMat = new THREE.MeshBasicMaterial({ color: 0x050a0f, side: THREE.DoubleSide, transparent: true, opacity: 0.0 });
const kargaMesh = new THREE.Mesh(kargaGeo, kargaMat);
kargaMesh.frustumCulled = false; kargaMesh.renderOrder = 17;
S.add(kargaMesh);
const kargalar = Array.from({ length: KARGA_N }, (_, i) => ({
  r: 24 + (i % 6) * 11 + Math.random() * 8,
  y: 21 + (i % 5) * 3.8 + Math.random() * 3,
  aci0: (i / KARGA_N) * Math.PI * 2 + Math.random() * 0.4,
  hiz: (0.28 + Math.random() * 0.24) * (i % 3 === 0 ? -1 : 1),
  faz: Math.random() * 6.28,
  kanatHiz: 7.2 + Math.random() * 3.6,
  boy: 0.58 + Math.random() * 0.34
}));

// =============================================================================
// 4. SAHNEDEKİ 5 GEMİ — ÖZGÜN BOĞULMUŞ FİLO + GERÇEK gemiPoz HİDROSTATİK FİZİĞİ
// =============================================================================
const oyuncuKok = new THREE.Group();
oyuncuKok.rotation.order = 'YXZ';
const oyGovde = firkateynGovde('firkateyn');
const oyArma = firkateynArma('firkateyn');
oyuncuKok.add(oyGovde, oyArma.grup);
oyuncuKok.scale.setScalar(0.78);
const oyBoyC = oyGovde.userData?.boyC || 1.15;
const OYUNCU_YON = 0.28;
const OY_COS = Math.cos(OYUNCU_YON), OY_SIN = Math.sin(OYUNCU_YON);
const oyFener = new THREE.PointLight(0xffb454, 34, 46, 1.35);
oyFener.position.set(-4.5, 9.2, 2.2);
oyFener.userData.baz = 34;
oyuncuKok.add(oyFener);
const oyOnFener = new THREE.PointLight(0xffcf7a, 18, 34, 1.5);
oyOnFener.position.set(8.0, 6.8, 0);
oyOnFener.userData.baz = 18;
oyuncuKok.add(oyOnFener);
const oyFenerler = [oyFener, oyOnFener];
S.add(oyuncuKok);

const oyState = {
  x: 0, z: 0, h: OYUNCU_YON, v: 9.5, turn: 0,
  hp: 100, dead: 0, ph: 0.4, gemiOlcek: 0.78,
  suY: undefined, pitch: undefined, roll: undefined,
  recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
  tip: 'oyuncu'
};

// =============================================================================
// SOUNDTRACK SENKRON HARİTASI — Lanetli Boğulmuşlar_Abis_Soundtrack.mp3 (51.312s)
// • 0:15.20 -> Koro yükselişi -> 4 gemi su altından çıkar · "LANETLİ BOĞULMUŞLAR! EYVAHHH!"
// • 0:22.80 -> 4 ağır abis prangası fırlatılır -> gövdeyi kavrayıp gerilir (hız azaltma HUD yok!)
// • 0:25.40 -> EN BÜYÜK PATLAMA -> Prangalar tam kilitlenir ("PRANGALANDIN!") -> HEMEN ARDINDAN borda ateşi!
// • 0:25.55–0:38.80 -> Sabitledikten sonra doğal, düzensiz borda salvosu & 3B gülle patlamaları
// • 0:36.20–0:46.80 -> Ruh Hasadı + Abise Batış + Sinematik Zoom Out · "RUHUN HASAT EDİLDİ"
// =============================================================================
const TOPLAM_SURE = 51.31;
const T_CIKIS = 15.20;
const T_ZINCIR = 22.80; // 0:22.80'de zincirler fırlatılır -> gövdeyi kavrar -> 0:25.40'ta tam kilitlenir!
const T_KILIT = 25.40;
const T_HASAT = 36.20;
const T_MUHUR = 41.40;
const T_DALIS = 42.00;
const SOUNDTRACK_URL = '/ses/bogulmus_filo_soundtrack.mp3';

// Oyuncu doğal seyir rotası (hız azaltma efekti YOK — 0:25.40 pranga kilit darbesinde anında sabitlenir!)
const OY_HIZ = 8.2;
const OY_DT = 0.02;
const OY_ADIM = Math.ceil((TOPLAM_SURE + 0.25) / OY_DT);
const oyTabX = new Float32Array(OY_ADIM + 1);
const oyTabZ = new Float32Array(OY_ADIM + 1);
const oyTabH = new Float32Array(OY_ADIM + 1);
const oyTabV = new Float32Array(OY_ADIM + 1);
const oyTabTurn = new Float32Array(OY_ADIM + 1);

function _oyHizOran(T) {
  // 0:25.40 zincir kilit anına kadar normal seyir -> zincirler bağlanınca keskin duruş!
  if (T <= T_KILIT - 0.35) return 1.0;
  if (T >= T_KILIT + 0.05) return 0.0;
  return 1.0 - qst(T_KILIT - 0.35, T_KILIT + 0.05, T);
}

function _oyAci(T) {
  const son = Math.min(T, T_KILIT);
  return OYUNCU_YON + 0.08 * Math.sin(son * 0.24) + 0.22 * st(15.2, 23.0, son);
}

{
  let x = 0, z = 0;
  for (let i = 0; i <= OY_ADIM; i++) {
    const t = i * OY_DT;
    const h = _oyAci(t);
    const v = OY_HIZ * _oyHizOran(t);
    const hPrev = _oyAci(Math.max(0, t - 0.05));
    const hNext = _oyAci(Math.min(TOPLAM_SURE, t + 0.05));
    const dh = Math.atan2(Math.sin(hNext - hPrev), Math.cos(hNext - hPrev)) / 0.10;
    oyTabX[i] = x;
    oyTabZ[i] = z;
    oyTabH[i] = h;
    oyTabV[i] = v;
    oyTabTurn[i] = clamp(dh * 1.45, -1.0, 1.0) * (v > 0.2 ? 1.0 : 0.0);
    if (i < OY_ADIM) {
      const hMid = _oyAci(t + OY_DT * 0.5);
      const vMid = OY_HIZ * _oyHizOran(t + OY_DT * 0.5);
      x += Math.cos(hMid) * vMid * OY_DT;
      z += -Math.sin(hMid) * vMid * OY_DT;
    }
  }
}

function oyuncuDurumBul(T) {
  const f = clamp(T, 0, TOPLAM_SURE) / OY_DT;
  const i0 = Math.min(OY_ADIM - 1, Math.floor(f));
  const u = f - i0;
  const x = lerp(oyTabX[i0], oyTabX[i0 + 1], u);
  const z = lerp(oyTabZ[i0], oyTabZ[i0 + 1], u);
  const h = lerp(oyTabH[i0], oyTabH[i0 + 1], u);
  const v = lerp(oyTabV[i0], oyTabV[i0 + 1], u);
  const turn = lerp(oyTabTurn[i0], oyTabTurn[i0 + 1], u);
  const hizOran = v / OY_HIZ;
  return { x, z, h, hizOran, v, turn, vx: Math.cos(h) * v, vz: -Math.sin(h) * v };
}

// 4 Özgün Boğulmuş Filo Gemisi — +%30 DAHA UZAK, BİRBİRİNİN İZİNİ TAKİP ETMEYEN BAĞIMSIZ AVCI HATLARI & %100 DOĞRU PRUVA TEĞETİ!
// • Her geminin kendi yarıçapı (86m, 94m, 102m, 110m -> ortalama ~98m, eskisinden +%30 daha uzak!)
// • Her geminin kendi hızı, eliptik/dalgalı avcı şeridi ve fazı -> tek halka treni YOK, baskılayan doğal kuşatma!
// • Pruva açısı (h) her milisaniyede gerçek dünya hız vektöründen atan2(-vz, vx) alınır -> 0.00° çapraz/yan kayma!
const FILO_DUZEN = [
  { ad: 'Dipsiz Hükümdar', alt: 'Sv.9 · Dominus Abyssi', tipKod: 'hukumdar', boss: true,  olcek: 1.24, aci0: -0.78, rBas: 124, rOrbit: 102, rDalga: 10.5, rFrek: 0.26, omega: 0.165, elipsX: 1.07, elipsZ: 0.94, cikisGecikme: 0.0,  rFaz: 0.3 },
  { ad: 'Lanetli Muhafız', alt: 'Kuzey Prangası',        tipKod: 'muhafiz',  boss: false, olcek: 1.06, aci0:  0.84, rBas: 112, rOrbit:  86, rDalga:  8.5, rFrek: 0.37, omega: 0.205, elipsX: 0.95, elipsZ: 1.08, cikisGecikme: 0.30, rFaz: 1.8 },
  { ad: 'Lanetli Muhafız', alt: 'Güney Kefeni',          tipKod: 'muhafiz',  boss: false, olcek: 1.06, aci0:  2.42, rBas: 128, rOrbit: 110, rDalga:  9.5, rFrek: 0.31, omega: 0.178, elipsX: 1.08, elipsZ: 0.93, cikisGecikme: 0.58, rFaz: 3.4 },
  { ad: 'Lanetli Muhafız', alt: 'Abis İnfazcısı',        tipKod: 'muhafiz',  boss: false, olcek: 1.06, aci0:  3.96, rBas: 118, rOrbit:  94, rDalga: 11.0, rFrek: 0.42, omega: 0.192, elipsX: 0.94, elipsZ: 1.06, cikisGecikme: 0.85, rFaz: 5.0 }
];

const wrapAci = a => Math.atan2(Math.sin(a), Math.cos(a));

const FILO_YOLLAR = FILO_DUZEN.map(f => {
  const tx = new Float32Array(OY_ADIM + 1);
  const tz = new Float32Array(OY_ADIM + 1);
  const th = new Float32Array(OY_ADIM + 1);
  const tv = new Float32Array(OY_ADIM + 1);
  const tTurn = new Float32Array(OY_ADIM + 1);

  const tBas = T_CIKIS + f.cikisGecikme;
  const iBas = Math.min(OY_ADIM, Math.round(tBas / OY_DT));

  // 1) Önce her zaman adımının pürüzsüz bağımsız avcı konumunu (x, z) üret
  let ang = f.aci0;
  for (let i = 0; i <= OY_ADIM; i++) {
    const t = i * OY_DT;
    const oy = oyuncuDurumBul(t);
    const tRel = Math.max(0, t - tBas);
    const tDalis = Math.max(0, t - (T_DALIS + f.cikisGecikme * 0.7));

    if (i > iBas) {
      const cikisRamp = lerp(0.58, 1.0, qst(0.0, 2.0, tRel));
      const dalisFren = tDalis > 0 ? lerp(1.0, 0.52, qst(0.0, 5.2, tDalis)) : 1.0;
      const hizMod = 1.0 + 0.12 * Math.sin(tRel * 0.45 + f.rFaz);
      ang += f.omega * cikisRamp * dalisFren * hizMod * OY_DT;
    }

    const rTemel = lerp(f.rBas, f.rOrbit, qst(0.0, 6.5, tRel));
    const rOrgu = f.rDalga * Math.sin(tRel * f.rFrek + f.rFaz) * qst(1.2, 4.8, tRel);
    const r = rTemel + rOrgu;
    tx[i] = oy.x + Math.cos(ang) * r * f.elipsX;
    tz[i] = oy.z + Math.sin(ang) * r * f.elipsZ;
  }

  // Çıkıştan önce gemi tam çıkış noktasında bekler
  const xCikis = tx[iBas];
  const zCikis = tz[iBas];
  for (let i = 0; i < iBas; i++) {
    tx[i] = xCikis;
    tz[i] = zCikis;
  }

  // 2) Her milisaniyede pruva açısını (th) DOĞRUDAN gerçek dünya hareket vektöründen hesapla!
  //    Böylece gemi ASLA yan/çapraz gitmez; pruva %100 omurga yönüne, borda topları da merkeze bakar!
  for (let i = iBas; i <= OY_ADIM; i++) {
    const i0 = Math.max(iBas, i - 2);
    const i1 = Math.min(OY_ADIM, i + 2);
    const dtSpan = Math.max(OY_DT, (i1 - i0) * OY_DT);
    const vx = (tx[i1] - tx[i0]) / dtSpan;
    const vz = (tz[i1] - tz[i0]) / dtSpan;
    th[i] = Math.atan2(-vz, vx);
    tv[i] = Math.hypot(vx, vz);
  }
  const hCikis = th[Math.min(OY_ADIM, iBas + 2)];
  for (let i = 0; i <= iBas; i++) {
    th[i] = hCikis;
    tv[i] = i === iBas ? tv[Math.min(OY_ADIM, iBas + 1)] : 0;
  }
  // Doğal dönüş yatışı (turn) için açısal hız türevi
  for (let i = iBas; i <= OY_ADIM; i++) {
    const i0 = Math.max(iBas, i - 3);
    const i1 = Math.min(OY_ADIM, i + 3);
    const dtSpan = Math.max(OY_DT, (i1 - i0) * OY_DT);
    const dh = wrapAci(th[i1] - th[i0]) / dtSpan;
    tTurn[i] = clamp(dh * 1.65, -1.0, 1.0);
  }

  return { tx, tz, th, tv, tTurn, xCikis, zCikis };
});

function filoPozBul(f, T) {
  const yol = FILO_YOLLAR[f.idx];
  const fl = clamp(T, 0, TOPLAM_SURE) / OY_DT;
  const i0 = Math.min(OY_ADIM - 1, Math.floor(fl));
  const u = fl - i0;
  const x = lerp(yol.tx[i0], yol.tx[i0 + 1], u);
  const z = lerp(yol.tz[i0], yol.tz[i0 + 1], u);
  const dh = wrapAci(yol.th[i0 + 1] - yol.th[i0]);
  const h = wrapAci(yol.th[i0] + dh * u);
  const v = lerp(yol.tv[i0], yol.tv[i0 + 1], u);
  const turn = lerp(yol.tTurn[i0], yol.tTurn[i0 + 1], u);
  const vx = Math.cos(h) * v;
  const vz = -Math.sin(h) * v;
  const tCikis = T - (T_CIKIS + f.cikisGecikme);
  const tDalis = Math.max(0, T - (T_DALIS + f.cikisGecikme * 0.7));
  return { x, z, vx, vz, v, h, turn, tCikis, tDalis, xCikis: yol.xCikis, zCikis: yol.zCikis };
}

const filo = FILO_DUZEN.map((cfg, idx) => {
  const g = bogulmusGemiYap(cfg.tipKod, { kesmeDuzlemi: SU_KESME });
  g.kok.scale.setScalar(cfg.olcek);
  // YXZ dönüş sırası: pruva açısı (rotation.y) dışta kalır -> çıkış pitch'i gemiyi ASLA yana yatırmaz!
  g.kok.rotation.order = 'YXZ';

  // Kıç fenerleri için gerçek atmosferik abis nokta ışığı
  const fenerLight = new THREE.PointLight(TONLAR.abis_kabuk.ruhColor, cfg.boss ? 42 : 24, cfg.boss ? 72 : 46, 1.5);
  fenerLight.position.set(cfg.boss ? -11.4 : -9.0, cfg.boss ? 10.6 : 8.2, 0);
  g.kok.add(fenerLight);

  S.add(g.kok);

  const s = {
    x: 0, z: 0, h: 0, v: 0, turn: 0.85,
    hp: 100, dead: 0, ph: idx * 1.65, gemiOlcek: cfg.olcek,
    suY: undefined, pitch: undefined, roll: undefined,
    recoilRoll: 0, recoilRollV: 0, recoilPitch: 0, recoilPitchV: 0,
    tip: cfg.boss ? 'boss' : 'buyuk'
  };
  const boyC = g.govde.userData?.boyC || (cfg.boss ? 1.42 : 1.12);

  const plaka = document.createElement('div');
  plaka.className = 'gemi-plaka ' + (cfg.boss ? 'boss' : 'muhafiz');
  plaka.innerHTML = `<div class="ad">${cfg.ad}</div>${cfg.boss ? `<div class="alt">${cfg.alt}</div>` : ''}`;
  plaka.style.opacity = '0';
  etiketlerEl.appendChild(plaka);

  return { ...cfg, idx, g, fenerLight, s, boyC, vx: 0, vz: 0, plaka, ruhAkum: 0 };
});

const oyuncuPlaka = document.createElement('div');
oyuncuPlaka.className = 'gemi-plaka oyuncu';
oyuncuPlaka.innerHTML = '<div class="ad">Yalnız Kaptan</div><div class="zincir-durum" style="display:none"></div>';
const zincirDurumEl = oyuncuPlaka.querySelector('.zincir-durum');
etiketlerEl.appendChild(oyuncuPlaka);

// 4 Lanetli Geminin Arkasından Akan Koyu Mürekkep İzi + 310m'de Parlayan Yükselen Hayalet Ruhlar!
const lanetliIzler = filo.map(f => ruhIziSeritKur(S, TONLAR.abis_kabuk.ruhColor, f.boss ? 5.0 : 3.9));
const izRuhlar = izRuhSiluetleriKur(S, TONLAR.abis_kabuk.ruhColor);

// 4 Organik Su Yüzeyi Girdap Halkası (y = 0.16 — YALNIZCA çıkış 6..22s ve dalış 33..44s sırasında görünür!)
const girdapHalkalar = filo.map(f => {
  const mat = new THREE.ShaderMaterial({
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
        float dist = length(vP) / 42.0;
        if (dist > 1.0) discard;
        float ang = uT * 1.15 + dist * 3.8;
        vec2 sp = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (vP * 0.085);
        float bulut = fbm(sp + vec2(uT * 0.24, -uT * 0.16));
        float disYum = 1.0 - smoothstep(0.66, 1.0, dist);
        float icKaranlik = (1.0 - smoothstep(0.0, 0.54, dist)) * 0.84;
        float ruhHalka = exp(-pow((dist - 0.42 + (bulut - 0.5) * 0.16) / 0.14, 2.0)) * smoothstep(0.32, 0.82, bulut);
        float kopuk = exp(-pow((dist - 0.64 + (bulut - 0.5) * 0.20) / 0.13, 2.0)) * smoothstep(0.28, 0.78, bulut);
        // Genişleyen yumuşak şok halkaları
        float sok = 0.0;
        for (int i = 0; i < 2; i++) {
          float rad = mod(uT * 0.34 + float(i) * 0.5, 1.0);
          sok += exp(-pow((dist - rad) / (0.06 + rad * 0.04), 2.0)) * (1.0 - smoothstep(0.55, 1.0, rad)) * (0.45 + 0.65 * bulut);
        }
        vec3 col = mix(vec3(0.004, 0.012, 0.020), uRuh, clamp(ruhHalka * 0.95 + sok * 0.42, 0.0, 1.0));
        col = mix(col, vec3(0.80, 0.96, 1.0), clamp(kopuk * 0.72 + sok * 0.32, 0.0, 0.85));
        float alpha = clamp((icKaranlik + ruhHalka * 0.68 + kopuk * 0.62 + sok * 0.32) * disYum * uG, 0.0, 0.88);
        gl_FragColor = vec4(col, alpha);
      }`
  });
  const boyut = f.boss ? 86 : 70;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(boyut, boyut), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.16;
  m.renderOrder = 3;
  m.visible = false;
  S.add(m);
  return { m, mat };
});

// 20.15s müzik kutusu başlangıcında fırlatılıp 25.40s patlamasında kilitleyen 3B dövme prangalar
const pranga = bogulmusPrangaKur(S, oyuncuKok, filo, {
  ruhHex: TONLAR.abis_kabuk.ruhHex,
  zaman: { atis: T_ZINCIR, kilit: T_KILIT, coz: T_DALIS, bitis: 45.2 }
});
// 36.2s+ operatik zirvede AAA Ruh Hasadı & Abise Batış (41.40s Kasa Mühür Darbesi!)
const finalSis = bogulmusFinalKur(S, oyuncuKok, filo[0], SU_KESME, {
  ruhHex: TONLAR.abis_kabuk.ruhHex,
  zaman: { hasatBas: T_HASAT, muhur: T_MUHUR, hasatBit: 42.4, batisBas: 36.6, batisBit: 44.8, infilak: 38.80, geriBas: 49.5, toplam: TOPLAM_SURE }
});

function tonUygula(tonId) {
  const ton = TONLAR[tonId] || TONLAR.abis_kabuk;
  document.documentElement.style.setProperty('--vurgu', ton.ruhHex);
  document.documentElement.style.setProperty('--av-rgb', ton.avRgb);
  abisRimIsik.color.setHex(ton.ruhColor);
  firtinaGolgeU.uAbisRenk.value.setHex(ton.denizAbis);
  firtinaGolgeU.uAbisParlak.value.setHex(ton.denizParlak);
  firtinaGolgeU.uRuhRenk.value.setHex(ton.ruhColor);
  sisU.uRenk.value.setHex(ton.sisRenk);
  sisU.uParlak.value.setHex(ton.ruhColor);
  ABIS_ARKA.setHex(ton.denizAbis);

  for (const f of filo) {
    f.g.tonUygula(ton.id);
    f.fenerLight.color.setHex(ton.ruhColor);
  }
  for (const h of girdapHalkalar) h.mat.uniforms.uRuh.value.setHex(ton.ruhColor);
  pranga.tonUygula(ton);
  finalSis.tonUygula(ton);
  gulleVfx.tonUygula(ton.ruhColor);
  gullePatlama.tonUygula(ton.ruhColor);
  izRuhlar.tonUygula(ton.ruhColor);
  for (const iz of lanetliIzler) iz.mat.uniforms.uRenk.value.setHex(ton.ruhColor);
}

// =============================================================================
// 5. DOĞAL, SIRALI OLMAYAN AVCI BORDA ATEŞİ — ZİNCİR SABİTLENDİKTEN (0:25.40) HEMEN SONRA BAŞLAR!
// =============================================================================
// Tüm atışlar tBas >= 25.55s (kilit kapandıktan hemen sonra!) -> düzensiz doğal avcı salvoları & 3B patlamalar!
const ATIS_PLAN = [
  { tVurus: 26.12, gemiIdx: 0, sure: 0.56 }, // Kilit sonrası ilk ağır salvo: Dipsiz Hükümdar!
  { tVurus: 26.36, gemiIdx: 2, sure: 0.58 }, // 0.24sn sonra karşı kanattan eşlik eden çifte salvo!
  { tVurus: 27.05, gemiIdx: 1, sure: 0.54 },
  { tVurus: 27.38, gemiIdx: 3, sure: 0.56 },
  { tVurus: 27.78, gemiIdx: 0, sure: 0.56 },
  { tVurus: 28.42, gemiIdx: 2, sure: 0.58 },
  { tVurus: 28.76, gemiIdx: 1, sure: 0.54 },
  { tVurus: 29.06, gemiIdx: 0, sure: 0.56 },
  { tVurus: 29.85, gemiIdx: 3, sure: 0.55 },
  { tVurus: 30.60, gemiIdx: 0, sure: 0.56 },
  { tVurus: 30.86, gemiIdx: 2, sure: 0.58 },
  { tVurus: 31.48, gemiIdx: 3, sure: 0.56 },
  { tVurus: 32.12, gemiIdx: 1, sure: 0.54 },
  { tVurus: 32.48, gemiIdx: 0, sure: 0.56 },
  { tVurus: 33.78, gemiIdx: 2, sure: 0.58 },
  { tVurus: 34.10, gemiIdx: 3, sure: 0.56 },
  { tVurus: 34.98, gemiIdx: 0, sure: 0.56 },
  { tVurus: 35.34, gemiIdx: 1, sure: 0.54 },
  { tVurus: 36.22, gemiIdx: 0, sure: 0.56 },
  { tVurus: 36.52, gemiIdx: 2, sure: 0.58 },
  { tVurus: 37.60, gemiIdx: 3, sure: 0.56 },
  { tVurus: 38.18, gemiIdx: 1, sure: 0.54 },
  { tVurus: 38.80, gemiIdx: 0, sure: 0.56 }
];
const GULLE_MAX = ATIS_PLAN.length;
const gulleVfx = bogulmusGulleVfxKur(S, GULLE_MAX, TONLAR.abis_kabuk.ruhColor);
const gullePatlama = gullePatlamaKur(S, TONLAR.abis_kabuk.ruhColor);

const ATIS_TAKVIM = ATIS_PLAN.map((p, k) => ({
  id: k,
  gemiIdx: p.gemiIdx,
  tBas: p.tVurus - p.sure,
  sure: p.sure,
  atesledi: false,
  vurdu: false
}));

// Yumuşak Sprite Parçacık Havuzu (Şelale, Ağır Abis Dumanı, Kasa Ruh Akışı)
const PAR_MAX = 900;
const parPosArr = new Float32Array(PAR_MAX * 3);
const parColArr = new Float32Array(PAR_MAX * 3);
const parBoyArr = new Float32Array(PAR_MAX);
const parAlfArr = new Float32Array(PAR_MAX);
const parGeo = new THREE.BufferGeometry();
parGeo.setAttribute('position', new THREE.BufferAttribute(parPosArr, 3));
parGeo.setAttribute('aRenk', new THREE.BufferAttribute(parColArr, 3));
parGeo.setAttribute('aBoy', new THREE.BufferAttribute(parBoyArr, 1));
parGeo.setAttribute('aAlfa', new THREE.BufferAttribute(parAlfArr, 1));
const parMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uOlcek: { value: 1.0 } },
  vertexShader: /* glsl */`
    attribute vec3 aRenk; attribute float aBoy, aAlfa; uniform float uOlcek;
    varying vec3 vRenk; varying float vAlfa;
    void main(){ vRenk = aRenk; vAlfa = aAlfa; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(aBoy * uOlcek, 1.0, 96.0); }`,
  fragmentShader: /* glsl */`
    varying vec3 vRenk; varying float vAlfa;
    void main(){ vec2 d = gl_PointCoord - 0.5; float r2 = dot(d, d); if (r2 > 0.25) discard; gl_FragColor = vec4(vRenk, exp(-r2 * 12.0) * vAlfa); }`
});
const parPoints = new THREE.Points(parGeo, parMat);
parPoints.frustumCulled = false; parPoints.renderOrder = 14;
S.add(parPoints);

const _col = new THREE.Color();
const _namluTmp = new THREE.Vector3();
const parHavuz = Array.from({ length: PAR_MAX }, () => ({
  aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, grav: 16, s0: 1, s1: 0.2, t: 0, omur: 1, hex: 0xffffff, hedefKasa: false
}));
let parImlec = 0;

function parEkle(x, y, z, vx, vy, vz, s0, s1, omur, grav, hex, hedefKasa = false) {
  const p = parHavuz[parImlec];
  parImlec = (parImlec + 1) % PAR_MAX;
  p.aktif = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
  p.s0 = s0; p.s1 = s1; p.t = 0; p.omur = omur; p.grav = grav; p.hex = hex; p.hedefKasa = hedefKasa;
}

function agirDumanVeSelale(f, guc = 1) {
  const adet = Math.round((f.boss ? 14 : 9) * guc);
  const c = Math.cos(f.s.h), sn = Math.sin(f.s.h);
  const ton = TONLAR[durum.ton];
  for (let i = 0; i < adet; i++) {
    const boy = (Math.random() - 0.45) * 18 * f.olcek;
    const yan = (Math.random() - 0.5) * 6.8 * f.olcek;
    const wx = f.g.kok.position.x + c * boy + sn * yan;
    const wz = f.g.kok.position.z - sn * boy + c * yan;
    const wy = Math.max(0.5, f.g.kok.position.y + 2.4 + Math.random() * 10 * f.olcek);
    if (Math.random() < 0.44) {
      parEkle(wx, wy * 0.4 + 1.2, wz, (Math.random() - 0.5) * 6, 2.2 + Math.random() * 4.2, (Math.random() - 0.5) * 6,
        2.8, 7.2, 1.9 + Math.random() * 1.1, -0.7, Math.random() < 0.28 ? ton.ruhColor : 0x061924);
    } else {
      parEkle(wx, wy, wz, (Math.random() - 0.5) * 8, 2.5 + Math.random() * 6, (Math.random() - 0.5) * 8,
        0.65 + Math.random() * 0.6, 1.6, 0.8 + Math.random() * 0.5, 22, 0xdff8ff);
    }
  }
}

function gulleVurusPatlamasi(x, z, bossMu = false) {
  const ton = TONLAR[durum.ton];
  // 1) 310m kamerada anında okunan 3B AAA alev topu + şok halkası + ışık flaşı!
  gullePatlama.patlat(x, z, 3.3, bossMu ? 1.25 : 1.02);
  // 2) Sıcak barut kıvılcımı + abis kıvılcımı + kara barut dumanı sağanağı
  for (let i = 0; i < 36; i++) {
    const a = Math.random() * 6.28, h = 6 + Math.random() * 19;
    const tur = i < 12 ? 0xff9b38 : (i < 22 ? ton.ruhColor : (i < 26 ? 0xfff0c0 : 0x09131a));
    parEkle(x + (Math.random() - 0.5) * 3.8, 2.8 + Math.random() * 2.8, z + (Math.random() - 0.5) * 3.8,
      Math.cos(a) * h, 5.5 + Math.random() * 13, Math.sin(a) * h,
      i >= 26 ? 3.8 : 1.25, i >= 26 ? 8.2 : 0.28, 0.78 + Math.random() * 0.68, i >= 26 ? -1.0 : 17, tur);
  }
}

function bordaNamluAtesle(f, oy) {
  const ton = TONLAR[durum.ton];
  const dx0 = oy.x - f.s.x, dz0 = oy.z - f.s.z;
  const dist = Math.max(1, Math.hypot(dx0, dz0));
  const dx = dx0 / dist, dz = dz0 / dist;
  // Oyuncuya bakan bordayı seç (sancak = +Z local -> dünya (sin(h), cos(h)))
  const sagDot = Math.sin(f.s.h) * dx + Math.cos(f.s.h) * dz;
  const yanKey = sagDot >= 0 ? 'sag' : 'sol';
  const toplar = f.g.namlular?.[yanKey] || [];
  // Top geri tepme sarsıntısı (ateşlenen bordanın aksi yönüne yatış!)
  f.s.recoilRollV += (sagDot >= 0 ? -0.68 : 0.68) * (f.boss ? 1.1 : 0.92);
  f.s.recoilPitchV += (Math.random() - 0.5) * 0.14;

  f.g.kok.updateMatrixWorld(true);
  const adet = Math.min(3, toplar.length);
  for (let j = 0; j < adet; j++) {
    const idx = Math.floor(((j + 0.5) / adet) * toplar.length);
    const [lx, ly, lz] = toplar[idx];
    _namluTmp.set(lx, ly, lz);
    f.g.kok.localToWorld(_namluTmp);
    fx.namlu(_namluTmp, dx, dz, f.boss, f.vx, f.vz, f.olcek, false, j > 0);
    fx.puf2({
      x: _namluTmp.x + dx * 1.1, y: _namluTmp.y + 0.2, z: _namluTmp.z + dz * 1.1,
      vx: dx * 5.2, vy: 0.8, vz: dz * 5.2,
      c: ton.ruhColor, s: 1.6 * f.olcek, s2: 4.8 * f.olcek, L: 0.34, add: true, egri: 0, ust: true
    });
  }
}

// =============================================================================
// 6. HOLLYWOOD SES MOTORU (KATEDRAL/OKYANUS REVERB + SARSICI DÖVME DEMİR PRANGA + SİSMİK SUB-BASS!)
// =============================================================================
let sesCtx = null, sesAcik = false;
let sunoAudio = null, mp3Analyser = null, mp3Fft = null;
let yagmurSesGain = null, abisReverb = null, sertDist = null;
const sesTetik = { boru: false, peak: false, kilit: false, dalis: false, sonKarga: -10 };

function sesHazirla() {
  if (!sesCtx) sesCtx = new AudioContext();
  if (sesCtx.state === 'suspended') sesCtx.resume();
  if (!abisReverb) {
    // Karanlık okyanus katedrali yankı dürtüsü (ConvolverNode -> metalik demir darbelerine devasa derinlik!)
    const sr = sesCtx.sampleRate, len = Math.floor(sr * 2.2);
    const ir = sesCtx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const u = i / len;
        const w = (Math.random() * 2 - 1) * Math.pow(1 - u, 2.8);
        lp = lp * 0.76 + w * 0.24;
        d[i] = lp;
      }
    }
    abisReverb = sesCtx.createConvolver();
    abisReverb.buffer = ir;
    const rg = sesCtx.createGain();
    rg.gain.value = 0.58;
    abisReverb.connect(rg);
    rg.connect(sesCtx.destination);
  }
  if (!sertDist) {
    // Sıcak sinematik saturasyon eğrisi (sub-bass ve demir çarpışmalarını göğüste hissettirir!)
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1;
      curve[i] = Math.tanh(x * 2.6);
    }
    sertDist = sesCtx.createWaveShaper();
    sertDist.curve = curve;
    sertDist.connect(sesCtx.destination);
  }
  if (!yagmurSesGain) {
    const buf = sesCtx.createBuffer(1, sesCtx.sampleRate * 3, sesCtx.sampleRate);
    const d = buf.getChannelData(0);
    let son = 0;
    for (let i = 0; i < d.length; i++) { son = (son + 0.06 * (Math.random() * 2 - 1)) / 1.06; d[i] = son * 3.5; }
    const src = sesCtx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = sesCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.55;
    yagmurSesGain = sesCtx.createGain(); yagmurSesGain.gain.value = 0.0;
    src.connect(f); f.connect(yagmurSesGain); yagmurSesGain.connect(sesCtx.destination);
    src.start();
  }
  return sesCtx;
}

function sesSifirla() {
  sesTetik.boru = sesTetik.peak = sesTetik.kilit = sesTetik.dalis = false;
  sesTetik.sonKarga = -10;
  pranga.sifirla();
  finalSis.sifirla();
  gullePatlama.sifirla();
  for (const a of ATIS_TAKVIM) { a.atesledi = false; a.vurdu = false; }
}

function kargaSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  for (let k = 0; k < 2; k++) {
    const t = t0 + k * 0.28;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(640 - k * 45 + Math.random() * 70, t);
    o.frequency.exponentialRampToValueAtTime(340, t + 0.21);
    const lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 34; lg.gain.value = 55;
    lfo.connect(lg); lg.connect(o.frequency);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 2.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(sunoAudio ? 0.055 : 0.095, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(bp); bp.connect(g); g.connect(c.destination);
    o.start(t); lfo.start(t); o.stop(t + 0.24); lfo.stop(t + 0.24);
  }
}

function darbeSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const o = c.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(118, t0); o.frequency.exponentialRampToValueAtTime(32, t0 + 0.42);
  const g = c.createGain();
  g.gain.setValueAtTime(sunoAudio ? 0.34 : 0.52, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.48);
  const buf = c.createBuffer(1, sesCtx.sampleRate * 0.28, sesCtx.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(); n.buffer = buf;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t0); lp.frequency.exponentialRampToValueAtTime(180, t0 + 0.26);
  const ng = c.createGain(); ng.gain.setValueAtTime(sunoAudio ? 0.22 : 0.36, t0); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.27);
  n.connect(lp); lp.connect(ng); ng.connect(c.destination); n.start(t0); n.stop(t0 + 0.28);
}

function _korsanCaat(c, t, guc = 1.0) {
  // Korsan kancası / ağır demir pranga meşe güverteye saplandığında çıkan keskin "ÇAAT!" darbesi:
  // 1) 5ms ultra-keskin "ÇAAT!" ahşap yarılma + demir şamarı (yüksek bant geçişli kırılma darbesi)
  const crackBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.14), c.sampleRate);
  const cd = crackBuf.getChannelData(0);
  for (let i = 0; i < cd.length; i++) {
    const u = i / c.sampleRate;
    const cat = Math.exp(-u * 68.0) + 0.45 * Math.exp(-Math.pow((u - 0.014) / 0.006, 2)) + 0.30 * Math.exp(-Math.pow((u - 0.032) / 0.008, 2));
    cd[i] = (Math.random() * 2 - 1) * cat;
  }
  const cSrc = c.createBufferSource(); cSrc.buffer = crackBuf;
  const cBp = c.createBiquadFilter(); cBp.type = 'bandpass';
  cBp.frequency.setValueAtTime(1950, t); cBp.frequency.exponentialRampToValueAtTime(640, t + 0.11); cBp.Q.value = 1.45;
  const cGain = c.createGain(); cGain.gain.setValueAtTime(0.95 * guc, t); cGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
  cSrc.connect(cBp); cBp.connect(cGain); cGain.connect(sertDist); cGain.connect(abisReverb);
  cSrc.start(t); cSrc.stop(t + 0.14);

  // 2) Kırılan ıslak meşe gövde tok çatırtısı + ağır paslı demir çapa şakırtısı (asla uzay osilatörü yok!)
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.44), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const u = i / c.sampleRate;
    const halka = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * 58.0)), 4.0);
    d[i] = (Math.random() * 2 - 1) * (Math.exp(-u * 15.0) + 0.42 * halka * Math.exp(-u * 5.8));
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const bp1 = c.createBiquadFilter(); bp1.type = 'bandpass'; bp1.frequency.setValueAtTime(420, t); bp1.Q.value = 2.0;
  const bp2 = c.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.setValueAtTime(1280, t); bp2.Q.value = 3.2;
  const g1 = c.createGain(); g1.gain.setValueAtTime(0.48 * guc, t); g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.40);
  const g2 = c.createGain(); g2.gain.setValueAtTime(0.30 * guc, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  src.connect(bp1); bp1.connect(g1); g1.connect(sertDist); g1.connect(abisReverb);
  src.connect(bp2); bp2.connect(g2); g2.connect(c.destination); g2.connect(abisReverb);
  src.start(t); src.stop(t + 0.45);

  // 3) Ağır gemi omurgası tok darbesi (115Hz -> 32Hz)
  const sub = c.createOscillator(); sub.type = 'sine';
  sub.frequency.setValueAtTime(118, t); sub.frequency.exponentialRampToValueAtTime(32, t + 0.34);
  const sg = c.createGain(); sg.gain.setValueAtTime(0.58 * guc, t); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  sub.connect(sg); sg.connect(sertDist); sub.start(t); sub.stop(t + 0.40);
}

function zincirFirlatSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  // Ağır korsan gemisi demir loçasından hızla boşalan kalın çapa zinciri şakırtısı
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.46), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const u = i / c.sampleRate;
    const ritim = Math.pow(Math.abs(Math.sin(u * 52.0 + Math.sin(u * 21.0))), 3.0);
    d[i] = (Math.random() * 2 - 1) * (0.28 + 0.72 * ritim) * Math.exp(-u * 4.0);
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass';
  bp.frequency.setValueAtTime(840, t0); bp.frequency.exponentialRampToValueAtTime(360, t0 + 0.44); bp.Q.value = 1.9;
  const g = c.createGain(); g.gain.setValueAtTime(sunoAudio ? 0.26 : 0.38, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
  src.connect(bp); bp.connect(g); g.connect(sertDist); g.connect(abisReverb);
  src.start(t0); src.stop(t0 + 0.46);
}

function zincirSaplanmaSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  // Kancalı pranga gemiye tam bağlanırken keskin korsan "ÇAAT!" saplanması + meşe yarılması!
  _korsanCaat(c, t0, sunoAudio ? 0.88 : 1.15);
}

function zincirKilitSesiCal() {
  if (!sesAcik) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const olc = sunoAudio ? 0.96 : 1.22;
  // 1) Çift kademeli devasa korsan pranga "ÇAAATT!!" + ağır çapa kilit şamarı!
  _korsanCaat(c, t0, 1.18 * olc);
  _korsanCaat(c, t0 + 0.062, 0.92 * olc);

  // 2) Göğüs sarsan sismik sub-bass düşüşü (94Hz -> 24Hz, 1.35sn)
  const sub = c.createOscillator(); sub.type = 'sine';
  sub.frequency.setValueAtTime(96, t0);
  sub.frequency.exponentialRampToValueAtTime(34, t0 + 0.36);
  sub.frequency.exponentialRampToValueAtTime(24, t0 + 1.30);
  const sg = c.createGain();
  sg.gain.setValueAtTime(0.001, t0);
  sg.gain.linearRampToValueAtTime(0.80 * olc, t0 + 0.012);
  sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.36);
  sub.connect(sg); sg.connect(sertDist);
  sub.start(t0); sub.stop(t0 + 1.38);

  // 3) Kapanan abis mührünün derin okyanus basınç gürlemesi
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 1.10), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    const u = i / c.sampleRate;
    d[i] = (Math.random() * 2 - 1) * Math.exp(-u * 2.5);
  }
  const src = c.createBufferSource(); src.buffer = buf;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(460, t0); lp.frequency.exponentialRampToValueAtTime(75, t0 + 1.05); lp.Q.value = 2.0;
  const ng = c.createGain(); ng.gain.setValueAtTime(0.46 * olc, t0); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.08);
  src.connect(lp); lp.connect(ng); ng.connect(sertDist); ng.connect(abisReverb);
  src.start(t0); src.stop(t0 + 1.10);
}

function sisBorusuCal(frek = 52, sure = 3.6, guc = 0.40) {
  if (!sesAcik || sunoAudio) return;
  const c = sesHazirla(), t0 = c.currentTime;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2.4;
  f.frequency.setValueAtTime(160, t0); f.frequency.exponentialRampToValueAtTime(640, t0 + sure * 0.35); f.frequency.exponentialRampToValueAtTime(120, t0 + sure);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(guc, t0 + 0.32); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  f.connect(g); g.connect(c.destination);
  for (const [m, tip] of [[1, 'sawtooth'], [1.006, 'sawtooth'], [0.5, 'sine'], [1.498, 'triangle']]) {
    const o = c.createOscillator(); o.type = tip; o.frequency.setValueAtTime(frek * m, t0);
    o.frequency.linearRampToValueAtTime(frek * m * 0.96, t0 + sure);
    o.connect(f); o.start(t0); o.stop(t0 + sure + 0.05);
  }
}

// =============================================================================
// 7. KAMERA AÇILARI (ÖZGÜN GEMİ DETAY İNCELEME PRESETLERİ) & 45SN SEKANS
// =============================================================================
// Oyun içi kameramızın tam en uzak ayarı: gorus = 310 (client/src/main.js:4631)
const OYUN_EN_UZAK_GORUS = 310;
const ACILAR = {
  harita:  { ad: '55° Oyun Haritası', dir: KAMERA_YON.clone(),                 hedef: V(0, 4, 0),      gorus: OYUN_EN_UZAK_GORUS, hedefIdx: -1 },
  pranga:  { ad: 'Pranga & Av',       dir: V(0.58, 0.44, 0.68).normalize(),    hedef: V(0.4, 3.4, 0),  gorus: 30,  hedefIdx: -2 },
  yakin:   { ad: 'Yakın Hükümdar',    dir: V(0.46, 0.50, 0.73).normalize(),    hedef: V(0, 7.8, 0),    gorus: 52,  hedefIdx: 0 },
  pruva:   { ad: 'Pruva & Çene',      dir: V(0.76, 0.32, 0.56).normalize(),    hedef: V(10.6, 4.9, 0), gorus: 22,  hedefIdx: 0 },
  borda:   { ad: 'Borda & Kaburga',   dir: V(0.14, 0.28, 0.95).normalize(),    hedef: V(0.4, 3.6, 0),  gorus: 25,  hedefIdx: 0 },
  kic:     { ad: 'Kıç Org Katedrali', dir: V(-0.80, 0.40, 0.45).normalize(),   hedef: V(-10.2, 7.2, 0), gorus: 24, hedefIdx: 0 },
  muhafiz: { ad: 'Lanetli Muhafız',   dir: V(0.48, 0.48, 0.73).normalize(),    hedef: V(0.2, 6.0, 0),  gorus: 40,  hedefIdx: 1 }
};

const qs = new URLSearchParams(location.search);
// Soundtrack'in hareketli kısmındaki (0:25.4–0:44.0) gerçek davul vuruş anları -> ritmik "DAN! DAN!" vinyet darbesi!
const DAVUL_RITIM = [
  15.20, 16.05, 16.90, 17.75, 18.60, 19.45,
  25.40, 26.08, 26.78, 27.40, 28.00, 28.60, 29.20, 29.90,
  30.58, 31.20, 31.80, 32.42, 33.10, 33.78, 34.40, 35.00,
  35.60, 36.20, 36.90, 37.60, 38.20, 38.80, 39.50, 40.20,
  40.80, 41.40, 42.10, 42.80, 43.50
];
let _oncekiBas = 0;

const durum = {
  aci: ACILAR[qs.get('aci')] ? qs.get('aci') : 'harita',
  final: FINALLER.some(f => f.id === qs.get('final')) ? qs.get('final') : 'batis',
  ton: TONLAR[qs.get('ton')] ? qs.get('ton') : 'abis_kabuk',
  oynuyor: qs.get('dur') !== '1',
  zaman: Number(qs.get('t') || 0),
  don: false,
  otoDon: true, // Gemiler çıkarken oyun temposuna uygun yavaş 360° sinematik dönüş
  sarsinti: 0,
  darbeVinyet: 0,
  davulVinyet: 0,
  darbeAci: -0.65,
  simsek: 0
};

let azimut = 0, egim = 0.9, gorus = OYUN_EN_UZAK_GORUS, kullaniciZoom = 1.0;
let kareSay = 0;
let sonT = performance.now();
const hedef = V(0, 4, 0);
const _proj = V(0, 0, 0);
const _hedefTmp = V(0, 0, 0);
const _camDir = V(0, 0, 0);
const _camSars = V(0, 0, 0);
const _YUKARI = V(0, 1, 0);
// Zero-GC ön-ayrılmış ışık hedefleri (kare başına 0 new THREE.Color!)
const _C_GUNES_ABIS = new THREE.Color(0x64b4cc);
const _C_HEMI_ABIS = new THREE.Color(0x327894);
const _C_ZEMIN_ABIS = new THREE.Color(0x041522);

function fizikSifirla() {
  oyState.suY = oyState.pitch = oyState.roll = undefined;
  oyState.recoilRoll = oyState.recoilRollV = oyState.recoilPitch = oyState.recoilPitchV = 0;
  fx.kurdeleGizle(oyState);
  izRuhlar.sifirla();
  for (const f of filo) {
    f.s.suY = f.s.pitch = f.s.roll = undefined;
    f.s.recoilRoll = f.s.recoilRollV = f.s.recoilPitch = f.s.recoilPitchV = 0;
    fx.kurdeleGizle(f.s);
  }
}

function aciSec(id) {
  if (!ACILAR[id]) return;
  durum.aci = id;
  kullaniciZoom = 1.0;
  const a = ACILAR[id];
  if (a.hedefIdx === -2 && (durum.zaman < T_ZINCIR + 0.8 || durum.zaman > T_DALIS - 1.0)) {
    durum.zaman = T_KILIT + 0.15;
    durum.oynuyor = false;
    zamanCubukEl.value = durum.zaman.toFixed(2);
    fizikSifirla();
    sesSifirla();
  } else if (a.hedefIdx >= 0 && (durum.zaman < T_CIKIS + 3.6 || durum.zaman > T_DALIS)) {
    durum.zaman = T_KILIT + 1.2;
    durum.oynuyor = false;
    zamanCubukEl.value = durum.zaman.toFixed(2);
    fizikSifirla();
    sesSifirla();
  }
  // Hedef geminin güncel s.h açısını hesapla ki yakın açı tam hedeflenen bölgeye dönsün!
  sekansUygula(durum.zaman, 0.016, performance.now() * 0.001, true);
  const hedefYon = a.hedefIdx >= 0 ? filo[a.hedefIdx].s.h : (a.hedefIdx === -2 ? oyState.h : null);
  const d = hedefYon !== null ? a.dir.clone().applyAxisAngle(_YUKARI, hedefYon) : a.dir;
  azimut = Math.atan2(d.x, d.z);
  egim = Math.asin(clamp(d.y, -0.99, 0.99));
  gorus = a.gorus;
  uiGuncelle();
}

let surukle = null;
kap.addEventListener('pointerdown', e => { surukle = [e.clientX, e.clientY]; });
addEventListener('pointerup', () => { surukle = null; });
addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - surukle[0]) * 0.007;
  egim = clamp(egim + (e.clientY - surukle[1]) * 0.0055, 0.08, 1.48);
  surukle = [e.clientX, e.clientY];
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  kullaniciZoom = clamp(kullaniciZoom * (e.deltaY > 0 ? 1.09 : 0.92), 0.35, 1.8);
}, { passive: false });

function zamanAyarla(t) {
  durum.zaman = clamp(Number(t) || 0, 0, TOPLAM_SURE);
  zamanCubukEl.value = durum.zaman.toFixed(2);
  fizikSifirla();
  sesSifirla();
  soundtrackSeek(durum.zaman);
  sekansUygula(durum.zaman, 0.016, performance.now() * 0.001, true);
}

oyuncuKok.rotation.order = 'YXZ';

let _sonSinema = -1, _sonBildirimKey = '', _sonKartMod = '', _sonFazMetin = '', _sonZamanStr = '';
// Oyun içi gerçek su izi (efektler.js KURDELE_MAT) rengini sahneye dokunmadan fırtına/abis tonuna uydur!
let _kurdeleRenkU = null;
const _C_KOPUK_GUN = new THREE.Color(0.78, 0.97, 1.0);
const _C_KOPUK_ABIS = new THREE.Color(0.24, 0.68, 0.78);
function _kurdeleTonSenkron(kararma, ton) {
  if (!_kurdeleRenkU) {
    for (let i = 0; i < S.children.length; i++) {
      const u = S.children[i]?.material?.uniforms;
      if (u && u.uBiyo !== undefined && u.uColor?.value?.isColor) {
        _kurdeleRenkU = u.uColor.value;
        break;
      }
    }
  }
  if (_kurdeleRenkU) {
    _C_KOPUK_ABIS.setHex(ton.ruhColor).multiplyScalar(0.56).addScalar(0.08);
    _kurdeleRenkU.copy(_C_KOPUK_GUN).lerp(_C_KOPUK_ABIS, kararma * 0.85);
  }
}

function sekansUygula(T, dt, tGercek, anlik = false) {
  const ton = TONLAR[durum.ton];
  const oy = oyuncuDurumBul(T);
  const aCfg = ACILAR[durum.aci];
  const haritaModu = aCfg.hedefIdx === -1;

  // 1) Kararma, Yağmur, Daralan Fırtına Bulutları & Gerçek Deniz Sisi (51.31s soundtrack eğrisine birebir kilitli!)
  const kararma = st(1.2, 13.8, T) * (1.0 - st(46.2, 51.0, T));
  const yagmurGuc = st(3.2, 11.5, T) * (1.0 - st(46.5, 51.0, T));
  // 0:20.2'den itibaren kuşatma daralması; 0:25.40 DROP'ta tam baskıcı kapanma!
  const daralma = st(20.2, T_KILIT + 0.35, T) * (1.0 - st(44.5, 49.5, T));

  const simsekNabiz = (kararma > 0.5 && Math.sin(T * 1.37) > 0.975 && Math.sin(T * 11.3) > 0.3) ? 1.0 : 0.0;
  durum.simsek = Math.max(simsekNabiz, durum.simsek - dt * 4.5);

  // 2) Müzik Bas Enerjisi + Hareketli Kısımda Ritmik Davul Vinyeti ("DAN! DAN!") + Darbe Vinyeti
  let basEnerji = 0;
  let mp3Davul = 0;
  if (mp3Analyser && mp3Fft && sunoAudio && !sunoAudio.paused) {
    mp3Analyser.getByteFrequencyData(mp3Fft);
    let top = 0;
    for (let i = 0; i < 8; i++) top += mp3Fft[i];
    basEnerji = clamp((top / (8 * 255) - 0.18) * 1.95, 0, 1);
    // Gerçek zamanlı bas yükselme (onset) dedektörü -> her gerçek davul darbesinde anlık tetik!
    const deltaBas = basEnerji - _oncekiBas;
    _oncekiBas = _oncekiBas * 0.78 + basEnerji * 0.22;
    if (T >= T_KILIT - 0.1 && T <= 44.5 && deltaBas > 0.075 && basEnerji > 0.34) {
      mp3Davul = clamp(deltaBas * 5.2, 0, 1);
    }
  } else {
    const vurus = Math.pow(Math.max(0, Math.sin(T * Math.PI * (114 / 60))), 6);
    basEnerji = vurus * (T >= T_KILIT && T <= 44 ? 0.85 : (T >= 20.2 && T < T_KILIT ? 0.22 : 0.42));
  }

  // Parçanın ölçülen davul tepelerine kilitli ritmik vinyet vurumu ("DAN! ... DAN! ... DAN!")
  let ritimDarbe = 0;
  for (let i = 0; i < DAVUL_RITIM.length; i++) {
    const dtB = T - DAVUL_RITIM[i];
    if (dtB >= 0 && dtB < 0.28) {
      const guc = DAVUL_RITIM[i] >= T_KILIT ? 1.0 : 0.65;
      const e = Math.exp(-dtB * 10.5) * guc;
      if (e > ritimDarbe) ritimDarbe = e;
    }
  }
  durum.davulVinyet = Math.max(ritimDarbe, mp3Davul, durum.davulVinyet - dt * 5.2);
  durum.darbeVinyet = Math.max(0, durum.darbeVinyet - dt * 2.4);

  const avGuc = st(1.8, 4.4, T) * (1.0 - st(46.8, 51.0, T));
  // Safari CSS kaskad yeniden-hesaplamasını önlemek için <html> CSS değişkeni yerine doğrudan şerit opacity güncelle!
  const yeniSinema = Math.round(kararma * (haritaModu ? 90 : 14)) / 100;
  if (Math.abs(yeniSinema - _sonSinema) >= 0.015) {
    _sonSinema = yeniSinema;
    const opStr = String(yeniSinema);
    for (const el of sinemaSeritEls) el.style.opacity = opStr;
  }
  _vinyetRuh.setHex(ton.ruhColor);
  vinyet.guncelle({
    t: tGercek,
    av: avGuc * (haritaModu ? 1.0 : 0.24),
    tunel: daralma * (haritaModu ? 0.96 : 0.16),
    nabiz: clamp(0.24 + basEnerji * 0.76, 0, 1),
    davul: durum.davulVinyet * (haritaModu ? 1.0 : 0.22),
    darbe: durum.darbeVinyet * (haritaModu ? 1.0 : 0.22),
    darbeAci: durum.darbeAci,
    yagmur: yagmurGuc * (haritaModu ? 1.0 : 0.35),
    simsek: durum.simsek,
    ruhRenk: [_vinyetRuh.r, _vinyetRuh.g, _vinyetRuh.b]
  });

  // 3) Gerçek Oyun Denizi (denizKur) + Fırtına Kararma Katmanı + 2 Paralaks Bulut + Işıklar
  // 310m oyun kamerasında denizi gri sise boğmamak için sis sınırı gerçek oyunun 310m oranına (main.js) hizalı!
  const k = haritaModu ? kararma : Math.min(kararma, 0.70);
  const sisBas = haritaModu ? lerp(255, 178, daralma) : 235;
  const sisBit = haritaModu ? lerp(395, 298, daralma) : 365;
  deniz.guncelle(tGercek, C, oy.x, oy.z, sisBas, sisBit, { dt, yagmurSis: haritaModu ? yagmurGuc : yagmurGuc * 0.5 });

  firtinaGolgeMesh.position.set(oy.x, 0.08, oy.z);
  firtinaGolgeU.uT.value = tGercek;
  firtinaGolgeU.uKararma.value = k;
  firtinaGolgeU.uSimsek.value = durum.simsek;

  sisU.uT.value = tGercek;
  sisU.uGuc.value = st(2.0, 12.5, T) * (1.0 - st(46.0, 50.8, T)) * (haritaModu ? 1.0 : 0.30);
  sisU.uDaralma.value = haritaModu ? daralma : 0.0;
  sisU.uSimsek.value = durum.simsek;
  for (const sm of sisKatmanlar) { sm.position.x = oy.x; sm.position.z = oy.z; }

  S.background.copy(GUN_ARKA).lerp(ABIS_ARKA, k);
  const odakPoz = aCfg.hedefIdx >= 0 ? filoPozBul(filo[aCfg.hedefIdx], T) : oy;
  gunesIsik.position.set(odakPoz.x + GUNES.x * 240, GUNES.y * 240, odakPoz.z + GUNES.z * 240);
  gunesIsik.target.position.set(odakPoz.x, 0, odakPoz.z);
  gunesIsik.target.updateMatrixWorld();

  gunesIsik.intensity = (lerp(1.38, 0.36, k) + durum.simsek * 0.75) * ESKI_ISIK;
  gunesIsik.color.setHex(0xfff3dc).lerp(_C_GUNES_ABIS, k);
  hemi.intensity = (lerp(0.95, 0.56, k) + durum.simsek * 0.45) * ESKI_ISIK;
  hemi.color.setHex(0xf2f9ff).lerp(_C_HEMI_ABIS, k);
  hemi.groundColor.setHex(0x245566).lerp(_C_ZEMIN_ABIS, k);
  abisRimIsik.intensity = (lerp(0.18, 1.55, k) + durum.simsek * 0.9) * ESKI_ISIK;
  abisDolguIsik.intensity = lerp(0.16, 0.86, k) * ESKI_ISIK;

  // 4) Eğik 3D Yağmur & Su Damlası Halkaları
  yagmurMat.opacity = yagmurGuc * 0.34;
  if (yagmurGuc > 0.01) {
    const tY = durum.zaman;
    for (let i = 0; i < YAGMUR_MAX; i++) {
      const i3 = i * 3, i6 = i * 6;
      const y = ((yagmurBaz[i3 + 1] - tY * yagmurHiz[i]) % 175 + 175) % 175 + 2;
      const rx = oy.x + yagmurBaz[i3] - (175 - y) * 0.22;
      const rz = oy.z + yagmurBaz[i3 + 2] - (175 - y) * 0.14;
      yagmurPos[i6] = rx; yagmurPos[i6 + 1] = y; yagmurPos[i6 + 2] = rz;
      yagmurPos[i6 + 3] = rx - 2.9; yagmurPos[i6 + 4] = y - 13.5; yagmurPos[i6 + 5] = rz - 1.9;
    }
    yagmurGeo.attributes.position.needsUpdate = true;
  }
  damlaMat.opacity = yagmurGuc * 0.42;
  if (yagmurGuc > 0.01) {
    for (let i = 0; i < DAMLA_N; i++) {
      const d = damlalar[i];
      const u = (d.t + T * d.hiz) % 1.0;
      const r = (0.2 + u * d.rMax) * (1 - u * 0.15);
      _dp.set(oy.x + d.rx, 0.22, oy.z + d.rz);
      _ds.set(r, 1, r);
      _dm.compose(_dp, _dq, _ds);
      damlaIM.setMatrixAt(i, _dm);
    }
    damlaIM.instanceMatrix.needsUpdate = true;
  }
  if (yagmurSesGain && sesCtx) {
    yagmurSesGain.gain.setTargetAtTime(sesAcik ? yagmurGuc * (sunoAudio ? 0.045 : 0.14) : 0, sesCtx.currentTime, 0.15);
  }

  // 5) Havada Uçuşan 24 Küçük Kıvrık Kanatlı Karga / Akbaba Sürüsü
  const kargaOpak = st(5.5, 11.5, T) * (1.0 - st(45.5, 50.5, T));
  kargaMat.opacity = kargaOpak * 0.92;
  if (kargaOpak > 0.01) {
    let idx = 0;
    for (let i = 0; i < KARGA_N; i++) {
      const kg = kargalar[i];
      const a = kg.aci0 + T * kg.hiz;
      const rr = kg.r * lerp(1.05, 0.72, daralma);
      const bx = oy.x + Math.cos(a) * rr;
      const bz = oy.z + Math.sin(a) * rr;
      const by = kg.y + Math.sin(T * 1.4 + kg.faz) * 2.2;
      const tx = -Math.sin(a) * Math.sign(kg.hiz), tz = Math.cos(a) * Math.sign(kg.hiz);
      const rx = -tz, rz = tx;
      const dirsekY = Math.sin(T * kg.kanatHiz + kg.faz) * 0.48 * kg.boy;
      const ucY = Math.sin(T * kg.kanatHiz + kg.faz - 0.55) * 1.05 * kg.boy;
      const L = kg.boy * 0.72, W1 = kg.boy * 1.15, W2 = kg.boy * 2.25;
      for (const s of [-1, 1]) {
        const dx1 = bx + rx * W1 * s + tx * (L * 0.25), dy1 = by + dirsekY, dz1 = bz + rz * W1 * s + tz * (L * 0.25);
        const ux = bx + rx * W2 * s - tx * (L * 0.75), uy = by + ucY, uz = bz + rz * W2 * s - tz * (L * 0.75);
        kargaPos[idx++] = bx + tx * L; kargaPos[idx++] = by; kargaPos[idx++] = bz + tz * L;
        kargaPos[idx++] = bx - tx * L * 0.7; kargaPos[idx++] = by; kargaPos[idx++] = bz - tz * L * 0.7;
        kargaPos[idx++] = dx1; kargaPos[idx++] = dy1; kargaPos[idx++] = dz1;
        kargaPos[idx++] = dx1; kargaPos[idx++] = dy1; kargaPos[idx++] = dz1;
        kargaPos[idx++] = bx + rx * (W1 * 0.65) * s - tx * (L * 0.55); kargaPos[idx++] = by + dirsekY * 0.65; kargaPos[idx++] = bz + rz * (W1 * 0.65) * s - tz * (L * 0.55);
        kargaPos[idx++] = ux; kargaPos[idx++] = uy; kargaPos[idx++] = uz;
      }
    }
    kargaGeo.attributes.position.needsUpdate = true;
    if (!anlik && T - sesTetik.sonKarga > 4.2 && T > 6.5 && T < 45.0) {
      sesTetik.sonKarga = T;
      kargaSesiCal();
    }
  }

  // 6) Tek Dil · Yüksek Kontrastlı Parlak Turkuaz Abis Sinematik Şeritler ("PRANGALANDIN!" stili!)
  let bildirimKey = '';
  if (haritaModu) {
    if (T >= T_CIKIS - 0.15 && T <= T_CIKIS + 3.6) bildirimKey = 'cikis';
    else if (T >= T_KILIT - 0.15 && T < T_KILIT + 2.4) bildirimKey = 'kilit';
    else if (T >= 39.2 && T <= 47.4) bildirimKey = 'hasat';
  }
  if (bildirimKey !== _sonBildirimKey) {
    _sonBildirimKey = bildirimKey;
    if (bildirimKey === 'cikis') {
      bildirimMetinEl.innerHTML = '⚓ <span class="vurgu-turkuaz">LANETLİ BOĞULMUŞLAR!</span>';
      bildirimAltEl.textContent = 'EYVAHHH!';
      bildirimEl.classList.add('gorunur');
    } else if (bildirimKey === 'kilit') {
      bildirimMetinEl.innerHTML = '⛓ <span class="vurgu-turkuaz">PRANGALANDIN!</span>';
      bildirimAltEl.textContent = '';
      bildirimEl.classList.add('gorunur');
    } else if (bildirimKey === 'hasat') {
      bildirimMetinEl.innerHTML = '💀 <span class="vurgu-turkuaz">RUHUN HASAT EDİLDİ</span>';
      bildirimAltEl.textContent = '☠ ABİS LANETİ · −%20 HIZ · −%15 HASAR';
      bildirimEl.classList.add('gorunur');
    } else {
      bildirimEl.classList.remove('gorunur');
    }
  }

  // 7) Faz yazısı & Ses Tetikleri
  let yeniFaz = '';
  if (T < T_CIKIS) {
    yeniFaz = '0:00–0:15.2 · Fırtına & Koro Yükselişi';
    if (!anlik && T > 2.0 && !sesTetik.boru) { sesTetik.boru = true; sisBorusuCal(54, 3.8, 0.36); }
  } else if (T < T_ZINCIR) {
    yeniFaz = '0:15.2–0:22.8 · Lanetli Boğulmuşlar! · Kuşatma';
    if (!anlik && !sesTetik.peak) { sesTetik.peak = true; darbeSesiCal(); sisBorusuCal(46, 4.2, 0.48); durum.sarsinti = 1.0; durum.darbeVinyet = 0.85; }
  } else if (T < T_KILIT) {
    yeniFaz = '0:22.8–0:25.4 · Abis Prangaları Atıldı · Gerilim';
  } else if (T < T_HASAT) {
    yeniFaz = '0:25.4 DROP · PRANGALANDIN · Borda Salvosu';
    if (!anlik && !sesTetik.kilit) { sesTetik.kilit = true; zincirKilitSesiCal(); durum.darbeVinyet = 1.0; durum.sarsinti = 1.15; }
  } else if (T < 46.0) {
    yeniFaz = '0:36.2–0:46.0 · Ruhun Hasat Edildi · Zoom Out';
    if (!anlik && T > T_DALIS && !sesTetik.dalis) { sesTetik.dalis = true; sisBorusuCal(42, 3.8, 0.32); }
  } else {
    yeniFaz = '0:46.0–0:51.3 · Derinliğe Çekiliş';
  }
  if (yeniFaz !== _sonFazMetin) {
    _sonFazMetin = yeniFaz;
    fazEtiketEl.textContent = yeniFaz;
  }

  // 8) Oyuncu Gemisi — Gerçek 4-Noktalı Hidrostatik Fizik (gemiPoz) + Doğal Kaçış Manevrası + Gerçek Su İzi
  oyState.x = oy.x;
  oyState.z = oy.z;
  oyState.h = oy.h;
  oyState.v = oy.v;
  oyState.turn = oy.turn;
  const h0Oy = gemiPoz(oyuncuKok, oyState, tGercek, true, dt);
  if (!anlik && oyuncuKok.visible) fx.gemiSuIzi(oyState, h0Oy, tGercek, kareSay, true, dt, oyBoyC);
  else if (!oyuncuKok.visible) fx.kurdeleGizle(oyState);

  // 9) 4 Özgün Boğulmuş Filo Gemisi — gemiPoz + Oyun İçi Su İzi (abis tonlu) + Kısa & Net Ruh İzi
  const bossKartAcik = haritaModu && (bildirimKey === 'cikis' || bildirimKey === 'hasat');
  if (anlik) izRuhlar.sifirla();
  _kurdeleTonSenkron(kararma, ton);

  filo.forEach((f, i) => {
    const fp = filoPozBul(f, T);
    f.vx = fp.vx;
    f.vz = fp.vz;
    const { x: gx, z: gz, tCikis, tDalis } = fp;

    // Organik girdap halkaları YALNIZCA çıkış (6..22.5s) ve dalış (41..49.5s) pencerelerinde!
    const gOn = st(6.0 + i * 0.45, T_CIKIS, T) * (1.0 - st(T_CIKIS + 3.8, T_CIKIS + 7.0, T));
    const gDalis = st(T_DALIS - 1.2, T_DALIS + 1.8, T) * (1.0 - st(47.2, 50.0, T));
    const gGuc = clamp(Math.max(gOn, gDalis), 0, 1);

    const gh = girdapHalkalar[i];
    gh.m.visible = gGuc > 0.005;
    if (gh.m.visible) {
      // Çıkış girdabı geminin su yüzeyini yardığı gerçek noktada sabit kalır (gemi girdaptan tam pruva öne çıkar, yan kaymaz!)
      const gX = gOn >= gDalis ? fp.xCikis : gx;
      const gZ = gOn >= gDalis ? fp.zCikis : gz;
      gh.m.position.set(gX, 0.16, gZ);
      gh.mat.uniforms.uT.value = tGercek + i * 1.1;
      gh.mat.uniforms.uG.value = gGuc;
    }

    // Fizik durumunu güncelle & oyunun gerçek 4-noktalı hidrostatik fiziğini çalıştır!
    f.s.x = gx;
    f.s.z = gz;
    f.s.h = fp.h;
    f.s.v = fp.v;
    f.s.turn = fp.turn; // Doğal avcı dönüş & salınım yatışı!
    const h0 = gemiPoz(f.g.kok, f.s, tGercek, false, dt);

    // Su altı çıkış (3.4s) ve abis dalışı (6.0s): C² quintic ofset — yüzeye ulaşırken SIFIR sıçrama!
    let cikisY = 0, cikisPitch = 0, gorunur = false;
    if (tCikis >= 0 && tDalis < 6.0) {
      gorunur = true;
      if (tCikis < 3.4) {
        const u = clamp(tCikis / 3.4);
        const e = qst(0, 1, u);
        // u=1'de değer ve eğim tam 0 -> gemiPoz dalga salınımına kusursuz geçiş!
        const kabarma = Math.sin(u * Math.PI) * (1 - e) * 2.2;
        cikisY = lerp(-28.0, 0.0, e) + kabarma;
        cikisPitch = Math.sin(u * Math.PI) * (1 - e) * 0.44;
        if (!anlik && Math.random() < 0.85) agirDumanVeSelale(f, f.boss ? 1.3 : 0.95);
      } else if (tDalis > 0) {
        const u = clamp(tDalis / 6.0);
        const e = qst(0, 1, u);
        cikisY = lerp(0.0, -32.0, e);
        cikisPitch = -Math.sin(u * Math.PI * 0.85) * e * 0.40;
        if (!anlik && u < 0.72 && Math.random() < 0.65) agirDumanVeSelale(f, 0.78);
      }
    }

    f.g.kok.visible = gorunur;
    f.g.kok.position.y += cikisY;
    f.g.kok.rotation.z += cikisPitch;

    // Canlı bayrak dalgalanması + abis çekirdek/vitray/amblem nefesi (bogulmusFilo.js)
    if (gorunur) f.g.guncelle(tGercek + i * 0.7);
    const ruhNefes = 0.86 + 0.22 * Math.sin(tGercek * 3.1 + i * 1.5) + basEnerji * 0.24;
    f.fenerLight.intensity = gorunur ? (f.boss ? 44 : 24) * ruhNefes * (0.55 + kararma * 0.65) : 0;

    // Oyun içi gerçek gemi su izi (su hattı AO + pruva köpüğü + V-şerit, soğuk abis tonuyla çakışmasız!)
    const yuzeyde = gorunur && f.g.kok.position.y > -2.0;
    if (!anlik && yuzeyde) fx.gemiSuIzi(f.s, h0, tGercek, kareSay, false, dt, f.boyC);
    else if (!yuzeyde) fx.kurdeleGizle(f.s);

    // Eski ikinci su şeridini gizle (oyun içi su iziyle sıfır çakışma!) -> yalnızca üstte yükselen net 2B/3B ruhlar!
    const iz = lanetliIzler[i];
    iz.mesh.visible = false;
    const izGuc = yuzeyde ? st(T_CIKIS + 1.5 + f.cikisGecikme, T_CIKIS + 3.8 + f.cikisGecikme, T) * (1.0 - st(T_DALIS + 0.5, T_DALIS + 3.8, T)) : 0;
    if (izGuc > 0.01) {
      const cY = Math.cos(fp.h), sY = Math.sin(fp.h);
      const arkX = gx - cY * 12.6 * f.olcek;
      const arkZ = gz + sY * 12.6 * f.olcek;
      // 4'te 1 kısaltılmış, daha net ve toplu yükselen ruh silüeti kavisi (oyun içi su izinin üstünde net okunur!)
      if (!anlik && durum.oynuyor) {
        const ruhHiz = f.boss ? 12.0 : 9.0;
        f.ruhAkum += dt * ruhHiz;
        while (f.ruhAkum >= 1.0) {
          f.ruhAkum -= 1.0;
          izRuhlar.birak(arkX, arkZ, fp.h, f.boss ? 1.58 : 1.28, 0.0);
        }
      } else if (anlik) {
        for (let r = 0; r < 6; r++) {
          const dtGeri = 0.14 + r * 0.25;
          const ptR = filoPozBul(f, Math.max(15.2, T - dtGeri));
          const cR = Math.cos(ptR.h), sR = Math.sin(ptR.h);
          izRuhlar.birak(ptR.x - cR * 12.6 * f.olcek, ptR.z + sR * 12.6 * f.olcek, ptR.h, f.boss ? 1.56 : 1.26, 0.08 + r * 0.14);
        }
      }
    }

    // İsim plakası (Safari 0-reflow GPU translate3d!)
    const yG = f.g.kok.position.y;
    if (gorunur && yG > -4 && haritaModu && !bossKartAcik) {
      _proj.set(gx, yG + (f.boss ? 31 : 22), gz).project(C);
      const px = (_proj.x * 0.5 + 0.5) * window.innerWidth;
      const py = (-_proj.y * 0.5 + 0.5) * window.innerHeight;
      f.plaka.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) translate(-50%,-100%)`;
      f.plaka.style.opacity = String(clamp((yG + 4) / 4));
    } else {
      f.plaka.style.opacity = '0';
    }
  });

  // 9b) AAA 3B Dövme Pranga Zincirleri, 3 Pençeli Abis Zıpkınları & Oyuncu Gövde Sargı Prangaları
  pranga.guncelle(T, tGercek, oyState, anlik, {
    tCozBas: durum.final === 'parcalanma' ? 38.75 : T_DALIS,
    onFirlat: (i, p0, p1, f) => {
      const dx = p1.x - p0.x, dz = p1.z - p0.z;
      const dLen = Math.max(1, Math.hypot(dx, dz));
      fx.namlu(p0, dx / dLen, dz / dLen, f.boss, f.vx, f.vz, f.olcek * 0.78, false, true);
      for (let k = 0; k < 8; k++) {
        parEkle(p0.x, p0.y, p0.z, (dx / dLen) * (6 + Math.random() * 5) + (Math.random() - 0.5) * 3, 1.5 + Math.random() * 3, (dz / dLen) * (6 + Math.random() * 5) + (Math.random() - 0.5) * 3,
          1.4, 3.8, 0.85, 1.2, k < 3 ? ton.ruhColor : 0x071b28);
      }
      zincirFirlatSesiCal();
    },
    onSaplan: (i, p1, p0) => {
      fx.patlama({ x: p1.x, z: p1.z }, tGercek, 0.56, oy.vx, oy.vz);
      fx.parla(oyuncuKok, 0.10);
      fx.suHalkasi(p1.x, p1.z, 2.2, 3.6, 0.62, 0.74, ton.ruhColor, true, 0.35);
      oyState.recoilRollV += (i % 2 ? 1 : -1) * 0.74;
      oyState.recoilPitchV += (i < 2 ? 0.22 : -0.22);
      durum.sarsinti = Math.max(durum.sarsinti, 0.56);
      durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.72);
      _proj.copy(p0).project(C);
      durum.darbeAci = Math.atan2(_proj.y, _proj.x);
      for (let k = 0; k < 14; k++) {
        const a = Math.random() * 6.28, spd = 3 + Math.random() * 9;
        parEkle(p1.x, p1.y, p1.z, Math.cos(a) * spd, 3 + Math.random() * 7, Math.sin(a) * spd,
          k < 5 ? 0.65 : 1.5, k < 5 ? 0.2 : 3.6, 0.55 + Math.random() * 0.35, k < 5 ? 16 : -0.4,
          k < 5 ? 0xffe4a8 : (k < 10 ? ton.ruhColor : 0x091c28));
      }
      zincirSaplanmaSesiCal();
    },
    onSuTemas: (wx, wz) => {
      fx.suHalkasi(wx, wz, 1.45, 3.0, 0.58, 0.68, 0xdff8ff, false, 0.30);
      for (let k = 0; k < 4; k++) {
        parEkle(wx + (Math.random() - 0.5) * 1.5, 0.4, wz + (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 5, 2.2 + Math.random() * 3.8, (Math.random() - 0.5) * 5,
          0.7, 1.8, 0.55, 16, 0xd8f4ff);
      }
    },
    onKilitKapan: (kx, kz) => {
      fx.suHalkasi(kx, kz, 6.2, 13.5, 0.72, 0.92, ton.ruhColor, true, 0.48);
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * Math.PI * 2;
        const r = 4.6 + Math.random() * 1.8;
        parEkle(kx + Math.cos(a) * r, 0.9, kz + Math.sin(a) * r,
          Math.cos(a) * 1.4, 5.5 + Math.random() * 5.2, Math.sin(a) * 1.4,
          0.72, 0.16, 0.78 + Math.random() * 0.35, 3.5, k % 3 === 0 ? 0xe8feff : ton.ruhColor);
      }
    }
  });

  // 9c) AAA Ruh Hasadı (4 sarmal akım + kasa girdabı) & 3 Seçenekli Oyuncu Finali!
  finalSis.guncelle(T, tGercek, durum.final, oyState, oyFenerler, ton, anlik, {
    onMuhurKapan: (kw) => {
      durum.sarsinti = Math.max(durum.sarsinti, 0.7);
      zincirKilitSesiCal();
      for (let k = 0; k < 22; k++) {
        const a = Math.random() * 6.28, spd = 4 + Math.random() * 11;
        parEkle(kw.x, kw.y + 0.5, kw.z, Math.cos(a) * spd, 4 + Math.random() * 8, Math.sin(a) * spd,
          0.95, 0.25, 0.85, 10, k % 2 === 0 ? 0xffdf7a : ton.ruhColor);
      }
    },
    onBatisKopuk: (bx, bz) => {
      fx.suHalkasi(bx + (Math.random() - 0.5) * 6, bz + (Math.random() - 0.5) * 6, 2.2, 5.5, 0.8, 0.85, 0xdff8ff, false, 0.35);
      for (let k = 0; k < 5; k++) {
        parEkle(bx + (Math.random() - 0.5) * 8, 0.6, bz + (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 5, 3.5 + Math.random() * 6.5, (Math.random() - 0.5) * 5,
          1.1, 2.8, 0.85, 14, k < 2 ? ton.ruhColor : 0xdff8ff);
      }
    },
    onDonusumParca: (dx, dz) => {
      for (let k = 0; k < 4; k++) {
        const a = Math.random() * 6.28, r = 3.5 + Math.random() * 4.5;
        parEkle(dx + Math.cos(a) * r, 1.2 + Math.random() * 4, dz + Math.sin(a) * r,
          -Math.sin(a) * 3.5, 3.2 + Math.random() * 4.5, Math.cos(a) * 3.5,
          1.2, 2.8, 1.1, -0.5, k === 0 ? 0xe6feff : ton.ruhColor);
      }
    },
    onAraPatlama: (px, pz, sira) => {
      fx.patlama({ x: px, z: pz }, tGercek, 1.15 + sira * 0.28, 0, 0);
      fx.parla(oyuncuKok, 0.16);
      durum.sarsinti = Math.max(durum.sarsinti, 0.95);
      durum.darbeVinyet = 0.95;
      darbeSesiCal();
    },
    onAnaInfilak: (px, pz) => {
      fx.patlama({ x: px, z: pz }, tGercek, 2.55, 0, 0);
      fx.suHalkasi(px, pz, 4.5, 19.5, 1.15, 0.96, ton.ruhColor, true, 0.65);
      fx.suHalkasi(px, pz, 3.2, 16.0, 0.95, 0.92, 0xffaa44, true, 0.55);
      durum.sarsinti = 1.65;
      durum.darbeVinyet = 1.0;
      darbeSesiCal();
      for (let k = 0; k < 42; k++) {
        const a = Math.random() * 6.28, spd = 6 + Math.random() * 20;
        const c = k < 14 ? 0xff9238 : (k < 28 ? ton.ruhColor : 0x1a1410);
        parEkle(px + (Math.random() - 0.5) * 4, 2.5 + Math.random() * 3, pz + (Math.random() - 0.5) * 4,
          Math.cos(a) * spd, 6 + Math.random() * 14, Math.sin(a) * spd,
          k >= 28 ? 3.2 : 1.3, k >= 28 ? 7.5 : 0.3, 0.9 + Math.random() * 0.7, k >= 28 ? -0.6 : 16, c);
      }
    },
    onEnkazSu: (ex, ez) => {
      fx.suHalkasi(ex, ez, 1.1, 3.8, 0.72, 0.76, 0xdff8ff, false, 0.34);
    }
  });

  // Oyuncu plakası (hız azaltma efekti kaldırıldı; yalnız 0:25.40 DROP sonrası kilit ikonu · Safari 0-reflow translate3d!)
  if (haritaModu && !bossKartAcik && oyuncuKok.visible) {
    _proj.set(oy.x, oyuncuKok.position.y + 15.5, oy.z).project(C);
    const opx = (_proj.x * 0.5 + 0.5) * window.innerWidth;
    const opy = (-_proj.y * 0.5 + 0.5) * window.innerHeight;
    oyuncuPlaka.style.transform = `translate3d(${opx.toFixed(1)}px,${opy.toFixed(1)}px,0) translate(-50%,-100%)`;
    oyuncuPlaka.style.opacity = '0.95';
    if (T >= T_KILIT && T < T_DALIS + 1.5) {
      if (!zincirDurumEl.classList.contains('kilitli')) {
        zincirDurumEl.style.display = 'inline-flex';
        zincirDurumEl.className = 'zincir-durum kilitli';
        zincirDurumEl.innerHTML = '<svg class="kilit-svg" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.6" stroke="currentColor" stroke-width="1.6" fill="rgba(20,240,255,0.22)"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="10.5" r="1.15" fill="currentColor"/></svg>PRANGA KİLİTLENDİ';
      }
    } else if (zincirDurumEl.style.display !== 'none') {
      zincirDurumEl.style.display = 'none';
      zincirDurumEl.className = 'zincir-durum';
    }
  } else {
    oyuncuPlaka.style.opacity = '0';
  }

  // 10) AAA Lanetli Gülleler (Doğal Avcı Salvosu + Gerçek 3B Çarpma Patlaması + Recoil + "DAN!" Vinyet)
  if (anlik) gullePatlama.sifirla();
  for (let i = 0; i < ATIS_TAKVIM.length; i++) {
    const a = ATIS_TAKVIM[i];
    const u = (T - a.tBas) / a.sure;
    if (u >= 0 && u <= 1.0) {
      const gemi = filo[a.gemiIdx];
      if (!anlik && !a.atesledi) {
        a.atesledi = true;
        bordaNamluAtesle(gemi, oy);
      }
      const basFp = filoPozBul(gemi, a.tBas);
      const hedOy = oyuncuDurumBul(a.tBas + a.sure);
      const gPos = gulleVfx.guncelleSlot(i, true, basFp.x, basFp.z, hedOy.x, hedOy.z, u, tGercek, 13.0);
      if (!anlik && gPos && Math.random() < 0.85) {
        parEkle(gPos.x, gPos.y, gPos.z, (Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2.2,
          Math.random() < 0.4 ? 1.5 : 0.75, Math.random() < 0.4 ? 3.4 : 0.18, 0.52, 1.2,
          Math.random() < 0.45 ? 0x06141e : ton.ruhColor);
      }
      if (anlik && u > 0.82) durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.85);
    } else {
      gulleVfx.guncelleSlot(i, false, 0, 0, 0, 0, 0, tGercek);
      if (!anlik && u > 1.0 && u < 1.30 && !a.vurdu) {
        a.vurdu = true;
        durum.darbeVinyet = 1.0;
        const atici = filo[a.gemiIdx];
        if (atici) {
          _proj.copy(atici.g.kok.position).project(C);
          durum.darbeAci = Math.atan2(_proj.y, _proj.x);
        }
        durum.sarsinti = Math.max(durum.sarsinti, 1.05);
        // Gerçek hidrostatik recoil + 310m'de net görünen 3B patlama + oyun ateş/kıymık patlaması + şok halkaları!
        oyState.recoilRollV += (a.gemiIdx % 2 ? 1 : -1) * 1.32;
        oyState.recoilPitchV += (Math.random() - 0.5) * 0.40;
        fx.patlama({ x: oy.x, z: oy.z }, tGercek, 2.35, oy.vx, oy.vz);
        fx.kritik({ x: oy.x, z: oy.z }, tGercek, oyuncuKok);
        fx.suHalkasi(oy.x, oy.z, 4.2, 14.5, 0.92, 0.95, 0xffaa44, true, 0.56);
        fx.suHalkasi(oy.x, oy.z, 3.6, 11.5, 0.88, 0.92, ton.ruhColor, true, 0.48);
        gulleVurusPatlamasi(oy.x, oy.z, a.gemiIdx === 0);
        darbeSesiCal();
      }
      if (anlik && u > 1.0 && u < 1.55) {
        durum.darbeVinyet = Math.max(durum.darbeVinyet, 0.88);
        gullePatlama.patlat(oy.x, oy.z, 3.3, a.gemiIdx === 0 ? 1.25 : 1.02);
        const atici = filo[a.gemiIdx];
        if (atici) {
          _proj.copy(atici.g.kok.position).project(C);
          durum.darbeAci = Math.atan2(_proj.y, _proj.x);
        }
      }
    }
  }

  // 11) Oyun Efekt Havuzu + 3B Gülle Patlamaları + İz Ruh Silüetleri + Sprite Parçacık Fiziği
  fx.guncelle(dt, tGercek);
  gullePatlama.guncelle(anlik ? 0.16 : dt);
  izRuhlar.guncelle((anlik || !durum.oynuyor) ? 0.0 : dt, tGercek);

  const bossPos = filo[0].g.kok.position;
  const kasaHedefX = bossPos.x - Math.cos(filo[0].s.h) * (8.15 * filo[0].olcek);
  const kasaHedefZ = bossPos.z + Math.sin(filo[0].s.h) * (8.15 * filo[0].olcek);
  parMat.uniforms.uOlcek.value = (window.innerHeight / Math.max(14, gorus)) * Math.min(window.devicePixelRatio || 1, 2) * 1.48;
  let canliPar = 0;
  for (let i = 0; i < PAR_MAX; i++) {
    const p = parHavuz[i];
    if (!p.aktif) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.aktif = false; continue; }
    const u = p.t / p.omur;
    if (p.hedefKasa) {
      p.x = lerp(p.x, kasaHedefX, dt * 2.8);
      p.z = lerp(p.z, kasaHedefZ, dt * 2.8);
      p.y = lerp(p.y, 9.2, dt * 2.4) + Math.sin(u * Math.PI) * 0.16;
    } else {
      p.vy -= p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.15) { p.y = 0.15; p.vy *= -0.15; p.vx *= 0.8; p.vz *= 0.8; }
    }
    const sc = lerp(p.s0, p.s1, u);
    const alfa = Math.sin(Math.min(1, u * 4.0) * Math.PI * 0.5) * (1.0 - u) * 0.72;
    parPosArr[canliPar * 3] = p.x; parPosArr[canliPar * 3 + 1] = p.y; parPosArr[canliPar * 3 + 2] = p.z;
    _col.setHex(p.hex);
    parColArr[canliPar * 3] = _col.r; parColArr[canliPar * 3 + 1] = _col.g; parColArr[canliPar * 3 + 2] = _col.b;
    parBoyArr[canliPar] = Math.max(0.9, sc * 2.3);
    parAlfArr[canliPar] = alfa;
    canliPar++;
  }
  parGeo.setDrawRange(0, canliPar);
  parGeo.attributes.position.needsUpdate = true;
  parGeo.attributes.aRenk.needsUpdate = true;
  parGeo.attributes.aBoy.needsUpdate = true;
  parGeo.attributes.aAlfa.needsUpdate = true;

  // 10Hz DOM güncelleme (Safari'de her karede input range + text reflow'u bitirir!)
  const zStr = `${T.toFixed(1).padStart(4, '0')} / ${TOPLAM_SURE.toFixed(1)}s`;
  if (zStr !== _sonZamanStr) {
    _sonZamanStr = zStr;
    zamanSayacEl.textContent = zStr;
    if (document.activeElement !== zamanCubukEl) zamanCubukEl.value = T.toFixed(1);
  }
}

// =============================================================================
// 8. ARAYÜZ BAĞLANTILARI & ANA DÖNGÜ
// =============================================================================
function uiGuncelle() {
  const aciGrup = document.getElementById('aci-grup');
  aciGrup.replaceChildren(...Object.entries(ACILAR).map(([k, a]) => {
    const b = document.createElement('button');
    b.textContent = a.ad;
    b.setAttribute('aria-pressed', String(durum.aci === k));
    b.onclick = () => aciSec(k);
    return b;
  }), (() => {
    const d = document.createElement('button');
    d.textContent = durum.don ? '⟳ 360° Açık' : '⟳ 360°';
    d.setAttribute('aria-pressed', String(durum.don));
    d.onclick = () => { durum.don = !durum.don; uiGuncelle(); };
    return d;
  })());

  const finalGrup = document.getElementById('final-grup');
  if (finalGrup) {
    finalGrup.replaceChildren(...FINALLER.map(f => {
      const b = document.createElement('button');
      b.textContent = `Final ${f.ad}`;
      b.title = f.aciklama;
      b.setAttribute('aria-pressed', String(durum.final === f.id));
      b.onclick = () => {
        durum.final = f.id;
        if (durum.aci !== 'harita') aciSec('harita');
        durum.oynuyor = true;
        zamanAyarla(T_HASAT - 0.4);
        soundtrackCalBaslat();
        uiGuncelle();
      };
      return b;
    }));
  }

  const tonGrup = document.getElementById('ton-grup');
  tonGrup.replaceChildren(...Object.values(TONLAR).map(t => {
    const b = document.createElement('button');
    b.textContent = t.ad;
    b.setAttribute('aria-pressed', String(durum.ton === t.id));
    b.onclick = () => { durum.ton = t.id; tonUygula(t.id); uiGuncelle(); };
    return b;
  }));

  document.getElementById('btn-oynat').textContent = durum.oynuyor ? '⏸ Duraklat' : '▶ Oynat';
}

// Varsayılan Gömülü Abis Soundtrack (client/public/ses/bogulmus_filo_soundtrack.mp3)
let soundtrackBaglandi = false;
let bekleyenSeek = null;

function soundtrackYukle(srcUrl, etiket) {
  if (sunoAudio) {
    sunoAudio.pause();
    if (sunoAudio.src.startsWith('blob:')) URL.revokeObjectURL(sunoAudio.src);
  }
  sunoAudio = new Audio();
  sunoAudio.crossOrigin = 'anonymous';
  sunoAudio.src = srcUrl;
  sunoAudio.loop = true;
  sunoAudio.preload = 'auto';
  sunoAudio.volume = 1.0;
  sunoAudio.addEventListener('loadedmetadata', () => {
    if (bekleyenSeek !== null && isFinite(sunoAudio.duration)) {
      try { sunoAudio.currentTime = Math.min(bekleyenSeek, Math.max(0, sunoAudio.duration - 0.1)); } catch {}
      bekleyenSeek = null;
    }
  });
  sunoAudio.load();
  soundtrackBaglandi = false;
  mp3Analyser = null;
  mp3DurumEl.textContent = etiket;
}

function soundtrackSeek(t) {
  if (!sunoAudio) return;
  const hedefT = clamp(t, 0, TOPLAM_SURE - 0.1);
  if (sunoAudio.readyState >= 1 && isFinite(sunoAudio.duration)) {
    try { sunoAudio.currentTime = Math.min(hedefT, Math.max(0, sunoAudio.duration - 0.1)); } catch {}
    bekleyenSeek = null;
  } else {
    bekleyenSeek = hedefT;
  }
}

function sesButonGuncelle() {
  sesBtn.textContent = sesAcik ? '🔊 Müzik: Açık' : '🔇 Müziği Aç';
  sesBtn.classList.toggle('aktif', sesAcik);
}

function soundtrackCalBaslat() {
  if (!sunoAudio) return;
  sesAcik = true;
  sesButonGuncelle();

  // Safari/Chrome kullanıcı etkileşimi (user gesture) kuralı: hem ctx.resume() hem sunoAudio.play() SENKRON çağrılmalı!
  const ctx = sesHazirla();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (!soundtrackBaglandi) {
    soundtrackBaglandi = true;
    try {
      const src = ctx.createMediaElementSource(sunoAudio);
      mp3Analyser = ctx.createAnalyser();
      mp3Analyser.fftSize = 128;
      mp3Fft = new Uint8Array(mp3Analyser.frequencyBinCount);
      src.connect(mp3Analyser);
      mp3Analyser.connect(ctx.destination);
    } catch {
      mp3Analyser = null;
    }
  }

  sunoAudio.muted = false;
  sunoAudio.volume = 1.0;
  soundtrackSeek(durum.zaman);

  if (durum.oynuyor) {
    const p = sunoAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        mp3DurumEl.textContent = '🎵 Abis Soundtrack Çalıyor (Bas & Davul Senkronlu)';
        sesButonGuncelle();
      }).catch(() => {
        sesAcik = false;
        sesButonGuncelle();
        mp3DurumEl.textContent = '🔇 Tarayıcı sesi engelledi — "Müziği Aç" butonuna tıkla';
      });
    }
  }
}

const sesBtn = document.getElementById('btn-ses');
soundtrackYukle(SOUNDTRACK_URL, '🎵 Abis Soundtrack Hazır (Müziği Aç veya ekrana tıkla)');
sesButonGuncelle();

// Sayfa açılır açılmaz sesi dene; tarayıcı autoplay politikası izin vermezse ilk tıklamada (kontrol butonlarıyla çakışmadan!) başlat
sunoAudio.play().then(() => {
  sesAcik = true;
  sesButonGuncelle();
  mp3DurumEl.textContent = '🎵 Abis Soundtrack Çalıyor (Bas & Davul Senkronlu)';
}).catch(() => {
  const ilkTiklaSes = (e) => {
    // Ses veya oynat butonuna tıklanınca çifte tetikleme (açıp anında kapatma!) olmasın!
    if (e.target?.closest?.('#btn-ses, #btn-oynat, #mp3-giris, label[for="mp3-giris"]')) return;
    if (!sesAcik && durum.oynuyor) soundtrackCalBaslat();
    removeEventListener('pointerdown', ilkTiklaSes);
  };
  addEventListener('pointerdown', ilkTiklaSes, { passive: true });
});

document.getElementById('btn-oynat').onclick = () => {
  durum.oynuyor = !durum.oynuyor;
  if (sunoAudio) {
    if (durum.oynuyor) {
      if (sesAcik) soundtrackCalBaslat();
    } else {
      sunoAudio.pause();
    }
  }
  uiGuncelle();
};
document.getElementById('btn-basa').onclick = () => {
  durum.oynuyor = true;
  zamanAyarla(0);
  soundtrackCalBaslat();
  uiGuncelle();
};
document.querySelectorAll('[data-atla]').forEach(btn => {
  btn.onclick = () => {
    const t = Number(btn.dataset.atla);
    if (durum.aci !== 'harita') aciSec('harita');
    zamanAyarla(t);
    if (durum.oynuyor) soundtrackCalBaslat();
  };
});
zamanCubukEl.addEventListener('input', () => zamanAyarla(Number(zamanCubukEl.value)));

sesBtn.onclick = () => {
  if (!sesAcik) {
    if (!durum.oynuyor) { durum.oynuyor = true; uiGuncelle(); }
    soundtrackCalBaslat();
  } else {
    sesAcik = false;
    if (sunoAudio) {
      sunoAudio.muted = true;
      sunoAudio.pause();
    }
    mp3DurumEl.textContent = '🔇 Müzik Duraklatıldı';
    sesButonGuncelle();
  }
};

document.getElementById('mp3-giris').addEventListener('change', e => {
  const f = e.target.files?.[0];
  if (!f) return;
  soundtrackYukle(URL.createObjectURL(f), `🎵 ${f.name} (Bas Senkronlu)`);
  durum.oynuyor = true;
  zamanAyarla(0);
  soundtrackCalBaslat();
  uiGuncelle();
});

const sinemaToggle = () => document.body.classList.toggle('sinema-gizli');
document.getElementById('btn-sinema').onclick = sinemaToggle;
document.getElementById('sinema-cikis').onclick = sinemaToggle;

function boyutla() {
  R.setSize(window.innerWidth, window.innerHeight);
  vinyet.boyutla();
}
addEventListener('resize', boyutla);

tonUygula(durum.ton);
aciSec(durum.aci);
zamanAyarla(durum.zaman);
boyutla();
uiGuncelle();

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - sonT) / 1000);
  sonT = simdi;
  kareSay++;

  if (durum.oynuyor) {
    if (sunoAudio && !sunoAudio.paused && sunoAudio.readyState >= 2 && !sunoAudio.seeking && isFinite(sunoAudio.currentTime)) {
      if (sunoAudio.currentTime < durum.zaman - 10) { fizikSifirla(); sesSifirla(); }
      durum.zaman = sunoAudio.currentTime % TOPLAM_SURE;
    } else {
      durum.zaman += dt;
      if (durum.zaman >= TOPLAM_SURE) { durum.zaman = 0; fizikSifirla(); sesSifirla(); }
    }
  }
  // Sinematik yavaş 360° kamera dönüşü: gemilerin çıkmasına yakın (~13s) oyun temposunda başlar (~0.115 rad/s), kullanıcı sürüklerken durur!
  if (!surukle) {
    if (durum.don) {
      azimut += dt * 0.18;
    } else if (durum.otoDon && durum.oynuyor && ACILAR[durum.aci].hedefIdx === -1) {
      const otoHiz = 0.115 * qst(12.5, 16.2, durum.zaman) * (1.0 - qst(45.5, 50.8, durum.zaman));
      azimut += dt * otoHiz;
    }
  }

  const tGercek = simdi * 0.001;
  kalyonFenerGuncelle(tGercek);
  if (oyArma.bayrakG) flamaDalga(oyArma.bayrakG, tGercek);

  sekansUygula(durum.zaman, dt, tGercek, false);

  const aCfg = ACILAR[durum.aci];
  const oy = oyuncuDurumBul(durum.zaman);
  if (aCfg.hedefIdx >= 0) {
    const hedefGemi = filo[aCfg.hedefIdx];
    const bp = hedefGemi.g.kok.position;
    _hedefTmp.copy(aCfg.hedef).multiplyScalar(hedefGemi.olcek).applyAxisAngle(_YUKARI, hedefGemi.s.h);
    hedef.set(bp.x + _hedefTmp.x, Math.max(0, bp.y) + _hedefTmp.y, bp.z + _hedefTmp.z);
    gorus = aCfg.gorus * kullaniciZoom;
  } else if (aCfg.hedefIdx === -2) {
    const bp = oyuncuKok.position;
    _hedefTmp.copy(aCfg.hedef).applyAxisAngle(_YUKARI, oyState.h);
    hedef.set(bp.x + _hedefTmp.x, Math.max(0, bp.y) + _hedefTmp.y, bp.z + _hedefTmp.z);
    gorus = aCfg.gorus * kullaniciZoom;
  } else {
    hedef.set(oy.x, 4, oy.z);
    // Oyun içi en uzak kamera (310m) + son gemi batarken Hollywood sinematik zoom-out (310m -> 396m)!
    const finalZoomOut = lerp(1.0, 1.28, qst(36.8, 46.8, durum.zaman));
    gorus = OYUN_EN_UZAK_GORUS * finalZoomOut * kullaniciZoom;
  }

  durum.sarsinti = Math.max(0, durum.sarsinti - dt * 1.8);
  const sX = (Math.random() - 0.5) * durum.sarsinti * 2.8;
  const sY = (Math.random() - 0.5) * durum.sarsinti * 2.2;

  const oran = window.innerWidth / Math.max(1, window.innerHeight);
  C.top = gorus * 0.5; C.bottom = -gorus * 0.5;
  C.left = -gorus * oran * 0.5; C.right = gorus * oran * 0.5;
  C.updateProjectionMatrix();

  _camSars.set(sX, sY, 0);
  _camDir.set(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
  C.position.copy(hedef).add(_camSars).addScaledVector(_camDir, 520);
  C.lookAt(hedef.x + sX * 0.4, hedef.y + sY * 0.4, hedef.z);

  // Gölge haritasını 3 karede bir güncelle (20Hz yumuşak gölge -> Safari Metal GPU yükünü 1/3'e düşürür, 0 görsel fark!)
  R.shadowMap.needsUpdate = (kareSay % 3) === 0;
  R.render(S, C);
}
requestAnimationFrame(dongu);

window.DOKU_HAZIR = bogulmusDokuHazir();
window.ONIZLEME = {
  zamanAyarla,
  aciSec,
  tonSec: (id) => { durum.ton = id; tonUygula(id); uiGuncelle(); },
  duraklat: () => { durum.oynuyor = false; uiGuncelle(); },
  oynat: () => { durum.oynuyor = true; uiGuncelle(); },
  durum
};
window.HAZIR = true;
