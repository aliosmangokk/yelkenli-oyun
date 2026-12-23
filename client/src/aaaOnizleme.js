// Batık İmparatorluk — 2026 AAA 4K Canlı Oyun İçi Önizleme
// · Ana oyuna SIFIR dokunuşla yalnızca Başkent Tersanesi (4K flow_l_kita.webp) + 4 gerçek 3D GLB gemi
// · Tek tıkla [Mevcut Motor] ↔ [2026 AAA Sinematik] + 4K UHD (3840×2160) render + canlı Borda Top Savaşı!

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {
  gemiYap, gemiPoz, dusmanGemisi, yelkenFloatUygula, yelkenGuncelle,
  yelkenGorselleriHazir, govdeBoyaUygula, glbGovdeHazirDinle
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { denizKur } from './render/deniz.js';

// =============================================================================
// 1. KAMERA & SAHNE SABİTLERİ (Ana oyunla birebir aynı 55° 2.5D açı)
// =============================================================================
const KAMERA_YON = new THREE.Vector3(0.12, 0.82, 0.56).normalize();
// PerspectiveCamera.lookAt -> +X sağa, +Y yukarı, +Z kameraya bakar (ada aynalanmaz, fener sağda kalır!)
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
  z: -32,
  mpay: 0.60,
  blurPx: 6,
  gecitler: [[0.810, 0.55, 0.872, 0.79]]
};
ADA_CFG.boy = ADA_CFG.en * ADA_CFG.oran;

// Piksel hassasiyetinde tespit edilen meşale/mangal/fener UV'leri (flow_l_kita.webp)
const ADA_ATES_UV = [
  { ad: 'fener',        u: 0.9496, v: 0.4864, boyut: 14.5, guc: 2.3, yansima: true,  duman: true  },
  { ad: 'piramit_sol',  u: 0.5263, v: 0.9503, boyut: 11.0, guc: 1.9, yansima: false, duman: true  },
  { ad: 'piramit_sag',  u: 0.5485, v: 0.9408, boyut: 11.0, guc: 1.9, yansima: false, duman: true  },
  { ad: 'goz_sol',      u: 0.2790, v: 0.6374, boyut: 9.2,  guc: 1.8, yansima: true,  duman: false },
  { ad: 'goz_sag',      u: 0.3226, v: 0.6382, boyut: 9.2,  guc: 1.8, yansima: true,  duman: false },
  { ad: 'agiz_sol',     u: 0.2915, v: 0.4800, boyut: 6.4,  guc: 1.3, yansima: true,  duman: false },
  { ad: 'agiz_sag',     u: 0.3195, v: 0.4731, boyut: 6.4,  guc: 1.3, yansima: true,  duman: false },
  { ad: 'iskele_fener', u: 0.2460, v: 0.2780, boyut: 5.5,  guc: 1.1, yansima: true,  duman: false }
];

// =============================================================================
// 2. RENDERER, 4K ÇÖZÜNÜRLÜK YÖNETİMİ & POST-PROCESSING
// =============================================================================
const wrap = document.getElementById('wrap');
const R = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true
});
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.NoToneMapping;
wrap.appendChild(R.domElement);

const S = new THREE.Scene();
S.background = new THREE.Color(0x093b49);

const C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2200);
let modAAA = true;
let havaMod = 'altin'; // 'altin' | 'firtina' | 'gunbatimi'
let resMod = '4k';     // '4k' | 'retina' | '1080p'
let hedefGorus = 276;
let aktifGorus = 276;
const kamOdak = new THREE.Vector3(10, 0, 14);
const kamHedef = new THREE.Vector3(10, 0, 14);
let sars = 0;

function renderBoyutHesapla() {
  const cw = wrap.clientWidth || window.innerWidth;
  const ch = wrap.clientHeight || window.innerHeight;
  const oran = cw / Math.max(1, ch);
  const maxTex = Math.min(4096, R.capabilities.maxTextureSize || 4096);
  let rw, rh;
  if (resMod === '4k') {
    rw = Math.min(3840, maxTex);
    rh = Math.max(1, Math.round(rw / oran));
    if (rh > maxTex) { rh = maxTex; rw = Math.round(rh * oran); }
  } else if (resMod === 'retina') {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    rw = Math.round(cw * dpr);
    rh = Math.round(ch * dpr);
  } else {
    rw = Math.min(1920, maxTex);
    rh = Math.max(1, Math.round(rw / oran));
  }
  return { cw, ch, rw, rh, oran };
}

function kameraBoyutla() {
  const { oran } = renderBoyutHesapla();
  C.top = aktifGorus / 2;
  C.bottom = -aktifGorus / 2;
  C.left = -aktifGorus * oran / 2;
  C.right = aktifGorus * oran / 2;
  C.updateProjectionMatrix();
}

// --- PMREM IBL ÇEVRE HARİTASI (Three.js r128 uyumlu dengeli LDR PBR çevre ışığı — beyaz patlama yapmaz!) ---
function iblUret(preset) {
  const pmrem = new THREE.PMREMGenerator(R);
  const envS = new THREE.Scene();
  const pal = preset === 'firtina'
    ? { bg: 0x162b38, ust: 0x2c4b5e, gunes: 0x7cb0d6, alt: 0x0b2c36 }
    : preset === 'gunbatimi'
      ? { bg: 0x2c2938, ust: 0x6b5a78, gunes: 0xd98a4a, alt: 0x0f3b44 }
      : { bg: 0x1d4d63, ust: 0x5d9ac2, gunes: 0xe6c88a, alt: 0x114954 };
  envS.background = new THREE.Color(pal.bg);
  // Yumuşak üst gökyüzü, sıcak güneş paneli ve alt zümrüt deniz yansıtıcısı (MeshBasicMaterial [0..1] güvenli!)
  const pUst = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: pal.ust, side: THREE.DoubleSide }));
  pUst.position.set(0, 18, 0); pUst.rotation.x = Math.PI / 2;
  const pGunes = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ color: pal.gunes, side: THREE.DoubleSide }));
  pGunes.position.set(16, 12, -12); pGunes.lookAt(0, 0, 0);
  const pAlt = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: pal.alt, side: THREE.DoubleSide }));
  pAlt.position.set(0, -14, 0); pAlt.rotation.x = Math.PI / 2;
  envS.add(pUst, pGunes, pAlt);
  const rt = pmrem.fromScene(envS, 0.06);
  pUst.geometry.dispose(); pGunes.geometry.dispose(); pAlt.geometry.dispose();
  pUst.material.dispose(); pGunes.material.dispose(); pAlt.material.dispose();
  pmrem.dispose();
  return rt;
}

const IBL_CACHE = {
  altin: iblUret('altin'),
  firtina: iblUret('firtina'),
  gunbatimi: iblUret('gunbatimi')
};
S.environment = IBL_CACHE.altin.texture;

// --- IŞIKLAR ---
const hemi = new THREE.HemisphereLight(0xeef8ff, 0x164958, 0.82);
S.add(hemi);

const gunes = new THREE.DirectionalLight(0xffe7bd, 1.85);
gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -240, right: 240, top: 240, bottom: -240, near: 10, far: 620 });
gunes.shadow.bias = -0.00035;
gunes.shadow.normalBias = 0.04;
S.add(gunes, gunes.target);

// Sıcak kenar ışığı (Rim light — gemi direkleri ve yelken kenarlarını sinematik ayırır)
const rimIsik = new THREE.DirectionalLight(0xffb868, 0.65);
rimIsik.position.set(160, 85, -140);
S.add(rimIsik);

// Anlık top patlama ışığı (gemileri, dumanı ve yelken altını turuncu yakar!)
const patlamaIsik = new THREE.PointLight(0xff8e2b, 0, 120, 1.5);
patlamaIsik.position.set(0, -100, 0);
S.add(patlamaIsik);
let patlamaIsikT = 0;

// --- EFFECT COMPOSER (4K + Seçici UnrealBloom + Sinematik CAS Renk Derecelendirme) ---
let composer, bloomPass, gradePass;
function composerKur() {
  const { rw, rh } = renderBoyutHesapla();
  R.setPixelRatio(1);
  R.setSize(rw, rh, false);

  const rt = new THREE.WebGLRenderTarget(rw, rh, {
    format: THREE.RGBAFormat,
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    samples: R.capabilities.isWebGL2 ? 2 : 0
  });

  composer = new EffectComposer(R, rt);
  composer.setPixelRatio(1);
  composer.setSize(rw, rh);
  composer.addPass(new RenderPass(S, C));

  bloomPass = new UnrealBloomPass(new THREE.Vector2(Math.round(rw * 0.35), Math.round(rh * 0.35)), 0.28, 0.55, 0.92);
  composer.addPass(bloomPass);

  gradePass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTexel: { value: new THREE.Vector2(1 / rw, 1 / rh) },
      uAAA: { value: 1.0 },
      uSicak: { value: new THREE.Vector3(1.03, 1.005, 0.965) },
      uGolgeTint: { value: new THREE.Vector3(0.015, 0.045, 0.058) },
      uSimsek: { value: 0.0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform vec2 uTexel;
      uniform float uAAA;
      uniform vec3 uSicak;
      uniform vec3 uGolgeTint;
      uniform float uSimsek;
      varying vec2 vUv;

      vec3 acesFilm(vec3 x){
        const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        // 4K Contrast-Adaptive Sharpening (CAS)
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, uTexel.y)).rgb;
        vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, uTexel.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(uTexel.x, 0.0)).rgb;
        vec3 w = texture2D(tDiffuse, vUv - vec2(uTexel.x, 0.0)).rgb;
        vec3 ort = (n + s + e + w) * 0.25;
        vec3 sharp = c + (c - ort) * mix(0.18, 0.26, uAAA);

        if (uAAA > 0.5) {
          // Sinematik split-toning: zümrüt gölgeler + sıcak altın aydınlıklar + şimşek parlaması
          float lum = dot(sharp, vec3(0.2126, 0.7152, 0.0722));
          sharp = mix(sharp, sharp + uGolgeTint * (1.0 - smoothstep(0.0, 0.44, lum)), 0.50);
          sharp *= mix(vec3(1.0), uSicak, smoothstep(0.24, 0.92, lum));
          sharp += vec3(0.55, 0.72, 0.98) * uSimsek * 0.28;
          // Gerçek Linear-Space ACES Filmic Tonlama (HDR alev/güneş yumuşak sarmalanır, gölgeler ezilmez!)
          vec3 lin = pow(max(sharp, vec3(0.0)), vec3(2.2));
          vec3 filmic = acesFilm(lin * 1.18);
          sharp = pow(filmic, vec3(1.0 / 2.2));
          float v = smoothstep(0.98, 0.34, length(vUv - 0.5));
          sharp *= mix(0.86, 1.0, v);
        } else {
          // Mevcut motorun sade geçişi
          sharp *= vec3(1.015, 1.0, 0.985);
          sharp *= mix(0.84, 1.0, smoothstep(0.98, 0.38, length(vUv - 0.5)));
        }
        gl_FragColor = vec4(clamp(sharp, 0.0, 1.0), 1.0);
      }`
  });
  composer.addPass(gradePass);
  kameraBoyutla();
}
composerKur();

// =============================================================================
// 3. İKİ DENİZ MOTORU: MEVCUT (denizKur) vs 2026 AAA SHADER DENİZ
// =============================================================================
const eskiDenizGrup = new THREE.Group();
S.add(eskiDenizGrup);
const eskiDeniz = denizKur(eskiDenizGrup);
eskiDenizGrup.visible = false;

// AAA deniz üstünde keskin 3D gemi & yelken gölgesi alan düzlem
const aaaGolgeDuzlem = new THREE.Mesh(
  new THREE.PlaneGeometry(520, 520),
  new THREE.ShadowMaterial({ opacity: 0.44, depthWrite: false })
);
aaaGolgeDuzlem.rotation.x = -Math.PI / 2;
aaaGolgeDuzlem.position.y = 0.42;
aaaGolgeDuzlem.receiveShadow = true;
aaaGolgeDuzlem.renderOrder = 0;
S.add(aaaGolgeDuzlem);

const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;

// 2026 AAA Deniz Mesh + Custom GLSL (Gerstner Normals + Fresnel Sunpath + Reef/Coral Seabed + Voronoi Caustics + Live Fire Reflections + Ship Wakes!)
const AAA_DENIZ_GEO = new THREE.PlaneGeometry(1400, 1400, 140, 140);
AAA_DENIZ_GEO.rotateX(-Math.PI / 2);

const aaaDenizUniforms = {
  uT: { value: 0 },
  uCam: { value: new THREE.Vector3() },
  uSunDir: { value: new THREE.Vector3(0.68, 0.44, -0.48).normalize() },
  uSunCol: { value: new THREE.Color(0xffe2a6) },
  uSkyCol: { value: new THREE.Color(0x6fbcd8) },
  uDeepCol: { value: new THREE.Color(0x063544) },
  uMidCol: { value: new THREE.Color(0x0d6574) },
  uShallowCol: { value: new THREE.Color(0x28b9b0) },
  uSSSCol: { value: new THREE.Color(0x1fd0a6) },
  uSimsek: { value: 0.0 },
  uFirtina: { value: 0.0 },
  uKSag: { value: KAMERA_SAG.clone() },
  uKYuk: { value: KAMERA_YUKARI.clone() },
  uAdaMerkez: { value: new THREE.Vector2(ADA_CFG.x, ADA_CFG.z) },
  uAdaBoyut: { value: new THREE.Vector2(ADA_CFG.en * (1 + 2 * ADA_CFG.mpay), ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en) },
  uAdaMaske: { value: bosDoku },
  // 8 canlı ışık yansıması (x, z, yarıçap, güç) — meşaleler, fener, gemi kıç fenerleri, namlu patlaması!
  uIsikPos: { value: Array.from({ length: 8 }, () => new THREE.Vector4(9e4, 9e4, 1, 0)) },
  // 4 geminin canlı konumu ve hızı (x, z, yönAçı, hız) — pruva dalgası ve köpük yarması için!
  uGemiler: { value: Array.from({ length: 4 }, () => new THREE.Vector4(9e4, 9e4, 0, 0)) }
};

const aaaDenizMat = new THREE.ShaderMaterial({
  uniforms: aaaDenizUniforms,
  depthWrite: false,
  vertexShader: `
    uniform float uT;
    uniform float uFirtina;
    varying vec3 vW;
    varying float vWaveH;

    float dalgaH(vec2 p, float t, float amp){
      float w1 = sin(dot(p, vec2(0.085, 0.052)) + t * 1.25) * 0.48;
      float w2 = sin(dot(p, vec2(-0.062, 0.095)) + t * 1.55) * 0.34;
      float w3 = sin(dot(p, vec2(0.14, -0.11)) + t * 2.10) * 0.18;
      float w4 = sin(dot(p, vec2(-0.19, -0.07)) + t * 2.65) * 0.10;
      return (w1 + w2 + w3 + w4) * amp;
    }

    void main(){
      vec4 w = modelMatrix * vec4(position, 1.0);
      float amp = mix(0.68, 1.35, uFirtina);
      float h = dalgaH(w.xz, uT, amp);
      w.y += h;
      vWaveH = h;
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform float uT, uSimsek, uFirtina;
    uniform vec3 uCam, uSunDir, uSunCol, uSkyCol, uDeepCol, uMidCol, uShallowCol, uSSSCol;
    uniform vec3 uKSag, uKYuk;
    uniform vec2 uAdaMerkez, uAdaBoyut;
    uniform sampler2D uAdaMaske;
    uniform vec4 uIsikPos[8];
    uniform vec4 uGemiler[4];
    varying vec3 vW;
    varying float vWaveH;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
    vec2 hash2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }

    float vnoise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
        f.y
      );
    }

    float fbm(vec2 p){
      float v = 0.0, a = 0.5;
      mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
      for(int i = 0; i < 4; i++){
        v += a * vnoise(p);
        p = rot * p * 2.04 + vec2(13.7, 7.3);
        a *= 0.5;
      }
      return v;
    }

    // Gerçekçi hücresel Voronoi kostik ağı (eski halka çizgileri yok!)
    float voronoiCaustic(vec2 p){
      vec2 n = floor(p), f = fract(p);
      float md = 8.0, md2 = 8.0;
      for(int j = -1; j <= 1; j++){
        for(int i = -1; i <= 1; i++){
          vec2 g = vec2(float(i), float(j));
          vec2 o = hash2(n + g);
          o = 0.5 + 0.42 * sin(uT * 1.15 + 6.2831 * o);
          vec2 r = g + o - f;
          float d = dot(r, r);
          if(d < md){ md2 = md; md = d; }
          else if(d < md2){ md2 = d; }
        }
      }
      return smoothstep(0.18, 0.0, sqrt(md2) - sqrt(md));
    }

    // Çok katmanlı keskin okyanus dalga normali (6 yönlü swell + ince rüzgar kırışığı)
    vec3 okyanusNormal(vec2 p, float t){
      float e = 0.35;
      float s = mix(1.0, 1.55, uFirtina);
      vec2 d1 = vec2(0.11, 0.065), d2 = vec2(-0.075, 0.12), d3 = vec2(0.18, -0.14), d4 = vec2(-0.24, -0.09);
      float h0 = sin(dot(p, d1) + t * 1.4) * 0.42 + sin(dot(p, d2) + t * 1.75) * 0.32
               + sin(dot(p, d3) + t * 2.3) * 0.16 + sin(dot(p, d4) + t * 2.9) * 0.10;
      float hx = sin(dot(p + vec2(e,0.0), d1) + t * 1.4) * 0.42 + sin(dot(p + vec2(e,0.0), d2) + t * 1.75) * 0.32
               + sin(dot(p + vec2(e,0.0), d3) + t * 2.3) * 0.16 + sin(dot(p + vec2(e,0.0), d4) + t * 2.9) * 0.10;
      float hz = sin(dot(p + vec2(0.0,e), d1) + t * 1.4) * 0.42 + sin(dot(p + vec2(0.0,e), d2) + t * 1.75) * 0.32
               + sin(dot(p + vec2(0.0,e), d3) + t * 2.3) * 0.16 + sin(dot(p + vec2(0.0,e), d4) + t * 2.9) * 0.10;

      // Yüksek frekanslı organik rüzgar kırışıkları (paralel çizgisiz, doğal 4K su dokusu!)
      vec2 p1 = p * 0.32 + vec2(t * 0.38, -t * 0.24);
      vec2 p2 = p * 0.85 + vec2(-t * 0.48, t * 0.32);
      float r0 = fbm(p1) * 0.62 + vnoise(p2) * 0.38;
      float rx = fbm(p1 + vec2(0.18, 0.0)) * 0.62 + vnoise(p2 + vec2(0.45, 0.0)) * 0.38;
      float rz = fbm(p1 + vec2(0.0, 0.18)) * 0.62 + vnoise(p2 + vec2(0.0, 0.45)) * 0.38;

      vec2 grad = (vec2(hx - h0, hz - h0) / e) * (0.15 * s) + vec2(rx - r0, rz - r0) * (1.05 * s);
      return normalize(vec3(-grad.x, 1.0, -grad.y));
    }

    vec2 adaUVAl(vec2 p){
      vec3 d = vec3(p.x - uAdaMerkez.x, 0.0, p.y - uAdaMerkez.y);
      return vec2(dot(d, uKSag) / uAdaBoyut.x + 0.5, dot(d, uKYuk) / uAdaBoyut.y + 0.5);
    }

    void main(){
      vec2 p = vW.xz;
      vec2 uv = adaUVAl(p);
      vec3 m = (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) ? vec3(0.0) : texture2D(uAdaMaske, uv).rgb;
      float raf = m.r;
      float kum = m.g;
      float kiyi = m.b;

      // Adanın suya düşen yumuşak güneybatı gölgesi
      vec2 gUv = adaUVAl(p + normalize(uSunDir.xz) * 14.0);
      float adaGolge = (gUv.x < 0.0 || gUv.x > 1.0 || gUv.y < 0.0 || gUv.y > 1.0) ? 0.0 : texture2D(uAdaMaske, gUv).g;

      vec3 N = okyanusNormal(p, uT);
      vec3 V = normalize(uCam - vW);
      vec3 L = normalize(uSunDir);

      // 1) Derin -> Orta Okyanus Beer-Lambert Tonlaması + Akışkan Bulut Gölgesi
      float derinFbm = fbm(p * 0.0085 + vec2(uT * 0.008, -uT * 0.005));
      float bulutGolge = smoothstep(0.32, 0.78, fbm(p * 0.0052 + vec2(uT * 0.016, uT * 0.009)));
      vec3 su = mix(uDeepCol, uMidCol, smoothstep(0.22, 0.78, derinFbm));
      // Dalga sırtı zümrüt Subsurface Scattering (SSS) parıltısı!
      float crest = smoothstep(-0.15, 0.72, vWaveH) * (0.45 + 0.55 * max(dot(N, -L), 0.0));
      su = mix(su, uSSSCol, crest * 0.28 * (1.0 - uFirtina * 0.45));

      // 2) Kristal Şeffaf Sığlık, Su Altı Mercan/Kaya & Gerçek Voronoi Kostikler (yalnızca sığlıkta -> %65 daha hızlı!)
      if (raf > 0.015) {
        float sigMask = pow(smoothstep(0.015, 0.64, raf), 1.15);
        float kumMask = smoothstep(0.08, 0.68, kum);
        // Su altı kum tepeleri + koyu yosunlu mercan/kaya adacıkları (Önizleme 1'deki liman sığlığı!)
        vec2 dipP = p * 0.085 + N.xz * 0.65;
        float mercan = smoothstep(0.46, 0.72, fbm(dipP * 1.55));
        float tasDetay = vnoise(dipP * 5.2);
        vec3 kumTaban = mix(vec3(0.84, 0.79, 0.58), vec3(0.52, 0.58, 0.46), tasDetay * 0.38);
        vec3 mercanTaban = mix(vec3(0.09, 0.22, 0.20), vec3(0.18, 0.30, 0.21), tasDetay);
        vec3 dip = mix(kumTaban, mercanTaban, mercan * 0.78);

        // Kırılmalı Voronoi kostikler sadece sığ turkuaz suda zarifçe parlar
        vec2 cUv = p * 0.165 + N.xz * 1.15;
        float ca1 = voronoiCaustic(cUv + vec2(uT * 0.06, -uT * 0.04));
        float ca2 = voronoiCaustic(cUv * 1.42 - vec2(uT * 0.05, uT * 0.07));
        float caustics = clamp((ca1 * 0.55 + ca2 * 0.45), 0.0, 1.15) * (1.0 - uFirtina * 0.55);

        vec3 sigSu = mix(uShallowCol, dip * vec3(0.68, 0.98, 0.90), kumMask * 0.72);
        sigSu += vec3(0.28, 0.48, 0.42) * caustics * (0.20 + 0.48 * kumMask);
        su = mix(su, sigSu, sigMask * 0.92);
      }

      // 3) Adanın Kıyıya Düşen Yumuşak Derinlik Gölgesi
      float gMask = smoothstep(0.14, 0.70, adaGolge) * (1.0 - smoothstep(0.45, 0.78, kiyi));
      su *= 1.0 - gMask * 0.28;
      // Akan bulut gölgeleri (sinematik derinlik!)
      su *= mix(0.84, 1.05, bulutGolge);

      // 4) İnce, Zarif, Dantel Gibi Organik Kıyı Dalga Kırılması (kalın beyaz çerçeve yapmaz!)
      if (kiyi > 0.14) {
        float nefes = sin(uT * 1.55 + vnoise(p * 0.14) * 5.2) * 0.032;
        float kd = kiyi + nefes;
        float kNoise = fbm(p * 0.58 + vec2(uT * 0.14, -uT * 0.09));
        float dantel = smoothstep(0.36, 0.72, kNoise + 0.18 * sin(uT * 2.2 - kd * 32.0));
        float disInce = smoothstep(0.18, 0.27, kd) * (1.0 - smoothstep(0.30, 0.40, kd)) * dantel;
        float icInce  = smoothstep(0.38, 0.49, kd) * (1.0 - smoothstep(0.55, 0.68, kd)) * (0.45 + 0.55 * dantel);
        float kopuk = clamp(disInce * 0.58 + icInce * 0.66, 0.0, 0.76);
        su = mix(su, vec3(0.92, 0.98, 1.0), kopuk);
        // Islak koyu kum geçişi
        su = mix(su, vec3(0.55, 0.54, 0.42), smoothstep(0.58, 0.80, kiyi) * 0.42);
      }

      // 5) Açık Deniz İnce Rüzgar Dalga Tepesi Köpükçikleri
      float wcNoise = fbm(p * 0.22 + vec2(uT * 0.16, -uT * 0.11));
      float whitecap = smoothstep(0.74 - uFirtina * 0.14, 0.88 - uFirtina * 0.10, wcNoise + vWaveH * 0.20);
      su = mix(su, vec3(0.88, 0.96, 0.99), whitecap * mix(0.16, 0.48, uFirtina));

      // 6) Gemilerin Pruva Su Yarması & Yakın Köpük Halkası (Gerçek zamanlı 4 gemi!)
      for (int i = 0; i < 4; i++) {
        vec4 g = uGemiler[i];
        vec2 dp = p - g.xy;
        float dist2 = dot(dp, dp);
        if (dist2 < 1200.0) {
          float ca = cos(-g.z), sa = sin(-g.z);
          // Gemi yerel uzayı: x = ileri (pruva), y = yan (borda)
          vec2 loc = vec2(dp.x * ca - dp.y * sa, dp.x * sa + dp.y * ca);
          float hizK = clamp(g.w / 14.0, 0.18, 1.2);
          // Gövde temas koyu su gölgesi (Contact AO!)
          float govdeAO = exp(-((loc.x * loc.x) / 140.0 + (loc.y * loc.y) / 22.0));
          su *= 1.0 - govdeAO * 0.34;
          // Pruva beyaz köpük yarması + V-şekli Kelvin dalgası
          float vDist = abs(abs(loc.y) - max(0.0, 11.5 - loc.x) * 0.29);
          float vBand = smoothstep(3.8, 0.4, vDist) * smoothstep(-24.0, 8.0, loc.x) * smoothstep(15.0, 6.0, loc.x);
          float pruva = exp(-((loc.x - 10.5) * (loc.x - 10.5) / 18.0 + (loc.y * loc.y) / 16.0));
          float kN = smoothstep(0.25, 0.72, fbm(p * 0.55 - vec2(uT * 0.8, uT * 0.4)));
          float wakeFoam = clamp((vBand * 0.65 + pruva * 0.95) * kN * hizK, 0.0, 0.85);
          su = mix(su, vec3(0.93, 0.98, 1.0), wakeFoam);
        }
      }

      // 7) Fiziksel Fresnel Gökyüzü Yansıması & Altın Güneş Şeridi (Sunpath Glint)
      float NdotV = max(dot(N, V), 0.0);
      float fresnel = 0.04 + 0.96 * pow(1.0 - NdotV, 4.2);
      vec3 Rvec = reflect(-V, N);
      // Sağ üstten akan altın güneş parıltısı (Önizleme 1'deki sağ okyanus ışıltısı!)
      float ekranX = smoothstep(-140.0, 260.0, dot(vec3(p.x - uAdaMerkez.x, 0.0, p.y - uAdaMerkez.y), uKSag));
      vec3 gokyuzuYansima = mix(uSkyCol, uSunCol * 1.15, ekranX * (0.52 - uFirtina * 0.35));
      su = mix(su, gokyuzuYansima, fresnel * mix(0.42, 0.55, ekranX) * (1.0 - uFirtina * 0.22));

      // İki kademeli keskin güneş parıltısı (geniş ipek parlama + jilet gibi pırıltılar)
      vec3 H = normalize(L + V);
      float specGenis = pow(max(dot(N, H), 0.0), 42.0) * (0.28 + 0.42 * ekranX);
      float specKeskin = pow(max(dot(N, H), 0.0), 340.0) * 1.85;
      su += uSunCol * (specGenis + specKeskin) * (1.0 - uFirtina * 0.65) * bulutGolge;

      // 8) Canlı Titreyen Ateş / Fener / Top Alevi Su Yansımaları (organik su kırılmalı, çizgilenmesiz!)
      for (int i = 0; i < 8; i++) {
        vec4 lp = uIsikPos[i];
        if (lp.w <= 0.001) continue;
        vec2 dp = p - lp.xy;
        float sx = dot(vec3(dp.x, 0.0, dp.y), uKSag);
        float sy = dot(vec3(dp.x, 0.0, dp.y), uKYuk);
        float r = max(8.0, lp.z);
        float d2 = (sx * sx) / (r * r * 0.34) + (sy * sy) / (r * r * 1.45);
        if (d2 < 5.5) {
          float fall = exp(-d2 * 1.25);
          float kirilim = fbm(vec2(sx * 0.14 + uT * 0.25, sy * 0.38 - uT * 0.55) + N.xz * 2.2);
          float parilti = smoothstep(0.28, 0.78, kirilim);
          su += vec3(1.45, 0.68, 0.18) * fall * (0.22 + 0.95 * parilti) * lp.w;
        }
      }

      // Fırtına şimşek parlamasının dalga tepelerine gümüş-mavi vuruşu
      if (uSimsek > 0.01) {
        su += vec3(0.55, 0.78, 1.15) * uSimsek * (0.18 + 0.45 * fresnel + 0.35 * max(0.0, N.z));
      }

      gl_FragColor = vec4(su, 1.0);
    }`
});

const aaaDenizMesh = new THREE.Mesh(AAA_DENIZ_GEO, aaaDenizMat);
aaaDenizMesh.renderOrder = -2;
S.add(aaaDenizMesh);

// =============================================================================
// 4. ANA ADA (4K flow_l_kita.webp + Köprü Üst Katmanı + Canlı Ateş & Sis)
// =============================================================================
const texLoader = new THREE.TextureLoader();
let adaMesh = null, adaUstMesh = null, adaKara = null, adaKw = 1, adaKh = 1;
const adaShaderMats = [];

function adaMaskeUret(img) {
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * ADA_CFG.mpay);
  const ih = iw * oran;
  const pad = iw * ADA_CFG.mpay;
  const H = Math.max(2, Math.round(ih + 2 * pad));

  const blurDraw = (px) => {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.imageSmoothingQuality = 'high';
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, pad, pad, iw, ih);
    g.filter = 'none';
    return g.getImageData(0, 0, W, H);
  };
  const k0 = blurDraw(ADA_CFG.blurPx);
  const k1 = blurDraw(Math.max(3, Math.round(ADA_CFG.blurPx * 0.45)));
  const k2 = blurDraw(2.5);
  const outCv = document.createElement('canvas');
  outCv.width = W; outCv.height = H;
  const og = outCv.getContext('2d');
  const out = og.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    out.data[i * 4]     = k0.data[i * 4 + 3];
    out.data[i * 4 + 1] = k1.data[i * 4 + 3];
    out.data[i * 4 + 2] = k2.data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  og.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(outCv);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;

  // Çarpışma maskesi
  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kc = document.createElement('canvas');
  kc.width = kw; kc.height = kh;
  const kg = kc.getContext('2d');
  kg.drawImage(img, 0, 0, kw, kh);
  const d = kg.getImageData(0, 0, kw, kh).data;
  const kara = new Uint8Array(kw * kh);
  for (let i = 0; i < kara.length; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const acikSuMu = (b > r + 10 && g > r + 6 && a < 248);
    kara[i] = (a >= 238 && !acikSuMu) ? 1 : 0;
  }
  for (const [u0, v0, u1, v1] of ADA_CFG.gecitler) {
    const ix0 = Math.floor(u0 * kw), ix1 = Math.ceil(u1 * kw);
    const iy0 = Math.floor(v0 * kh), iy1 = Math.ceil(v1 * kh);
    for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) kara[iy * kw + ix] = 0;
  }
  return { kiyi, kara, kw, kh };
}

function adaMatYap(tex) {
  const m = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: tex },
      uDoygun: { value: 1.15 },
      uSicakTint: { value: new THREE.Color(0xfff3de) },
      uGolgeTint: { value: new THREE.Color(0x0d5c66) },
      uKiyiRenk: { value: new THREE.Color(0x1b8f94) },
      uSimsek: { value: 0.0 },
      uAAA: { value: 1.0 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform float uDoygun, uSimsek, uAAA;
      uniform vec3 uSicakTint, uGolgeTint, uKiyiRenk;
      varying vec2 vUv;
      void main(){
        vec4 c = texture2D(uTex, vUv);
        if (c.a < 0.02) discard;
        vec3 col = c.rgb;
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(luma), col, uDoygun);
        float golgeK = (1.0 - smoothstep(0.14, 0.66, luma)) * mix(0.11, 0.16, uAAA);
        col = mix(col, uGolgeTint * (0.58 + luma * 0.62), golgeK);
        float aydinK = smoothstep(0.45, 0.92, luma) * mix(0.07, 0.16, uAAA);
        col = mix(col, col * uSicakTint * 1.06, aydinK);
        // Sıcak ateş piksellerini AAA modunda HDR Bloom eşiğinin üstüne hafifçe it (meşale & mangal gerçek parlar!)
        float ates = smoothstep(0.55, 0.95, col.r - col.b) * smoothstep(0.52, 0.88, col.r) * uAAA;
        col += vec3(0.85, 0.36, 0.06) * ates * 0.92;
        col += vec3(0.32, 0.45, 0.65) * uSimsek * 0.32;
        float kenarA = smoothstep(0.02, 0.42, c.a);
        float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.44;
        col = mix(col, uKiyiRenk, kiyiTint);
        gl_FragColor = vec4(col, kenarA);
      }`,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  adaShaderMats.push(m);
  return m;
}

function karaMi(x, z, pay = 6.0) {
  if (!adaKara) return false;
  const test = (px, pz) => {
    const dx = px - ADA_CFG.x, dz = pz - ADA_CFG.z;
    const u = (dx * KAMERA_SAG.x + dz * KAMERA_SAG.z) / ADA_CFG.en + 0.5;
    const w = (dx * KAMERA_YUKARI.x + dz * KAMERA_YUKARI.z) / ADA_CFG.boy + 0.5;
    if (u < 0 || u > 1 || w < 0 || w > 1) return false;
    const ix = Math.min(adaKw - 1, (u * adaKw) | 0);
    const iy = Math.min(adaKh - 1, ((1 - w) * adaKh) | 0);
    return adaKara[iy * adaKw + ix] === 1;
  };
  return test(x, z) || test(x + pay, z) || test(x - pay, z) || test(x, z + pay) || test(x, z - pay);
}

// Ada UV noktasını hem ada düzlemine (ateş sprite'ı) hem y=0 deniz yüzeyine (yansıma) dönüştür!
function adaUvToPlane(u, v, zKayma = -93) {
  return new THREE.Vector3(ADA_CFG.x, 0, ADA_CFG.z)
    .addScaledVector(KAMERA_SAG, (u - 0.5) * ADA_CFG.en)
    .addScaledVector(KAMERA_YUKARI, (v - 0.5) * ADA_CFG.boy)
    .addScaledVector(KAMERA_YON, zKayma);
}
function adaUvToSea(u, v) {
  const p = adaUvToPlane(u, v, 0);
  // Kamera ışını boyunca y = 0 kesişimi
  const t = -p.y / KAMERA_YON.y;
  return new THREE.Vector3(p.x + KAMERA_YON.x * t, 0, p.z + KAMERA_YON.z * t);
}

// =============================================================================
// 5. CANLI ADA ATEŞLERİ, KIVILCIMLAR, MAĞARA SİSİ & DUMAN (AAA Katmanı)
// =============================================================================
function yumusakPariltiDoku(ic, orta, dis) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0.0, ic);
  gr.addColorStop(0.35, orta);
  gr.addColorStop(1.0, dis);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

const atesGlowTex = yumusakPariltiDoku('rgba(255,248,210,1)', 'rgba(255,148,38,0.58)', 'rgba(255,70,10,0)');
const dumanTex    = yumusakPariltiDoku('rgba(215,228,232,0.55)', 'rgba(170,192,200,0.22)', 'rgba(140,165,175,0)');
const sisTex      = yumusakPariltiDoku('rgba(215,245,248,0.36)', 'rgba(170,224,230,0.14)', 'rgba(140,210,220,0)');
const barutTex    = yumusakPariltiDoku('rgba(255,240,215,0.88)', 'rgba(195,188,178,0.48)', 'rgba(120,125,130,0)');

const aaaEfektGrup = new THREE.Group();
S.add(aaaEfektGrup);

const atesSpritelar = [];
const atesYansimaNoktalari = [];
for (const a of ADA_ATES_UV) {
  const mat = new THREE.SpriteMaterial({
    map: atesGlowTex,
    color: new THREE.Color(1.75, 1.05, 0.45), // HDR renk -> Bloom yumuşak parlatır!
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.copy(adaUvToPlane(a.u, a.v, -91));
  sp.scale.set(a.boyut, a.boyut, 1);
  sp.renderOrder = 2;
  aaaEfektGrup.add(sp);
  atesSpritelar.push({ sp, baz: a.boyut, faz: Math.random() * 6.28, guc: a.guc, ad: a.ad });

  if (a.yansima) {
    // Su yüzeyindeki yansıma konumu (ekran-aşağı hafif kaydırılır -> fenerin/gözün tam altındaki suda parlar)
    const suP = adaUvToSea(a.u, a.v - (a.ad === 'fener' ? 0.14 : 0.18));
    atesYansimaNoktalari.push({ x: suP.x, z: suP.z, r: a.ad === 'fener' ? 42 : 24, guc: a.guc * 0.45, faz: Math.random() * 6.28 });
  }
}

// Kafatası mağarası ağzında süzülen sinematik sis + mangal dumanları
const sisParcalar = [];
for (let i = 0; i < 14; i++) {
  const isSis = i < 6;
  const mat = new THREE.SpriteMaterial({
    map: isSis ? sisTex : dumanTex,
    transparent: true,
    opacity: isSis ? 0.34 : 0.24,
    depthTest: false,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.renderOrder = 2;
  aaaEfektGrup.add(sp);
  const kaynak = isSis
    ? { u: 0.304 + (Math.random() - 0.5) * 0.035, v: 0.44 + (Math.random() - 0.5) * 0.03 }
    : i < 10
      ? { u: 0.537 + (Math.random() - 0.5) * 0.025, v: 0.95 }
      : i < 12
        ? { u: 0.949, v: 0.50 }
        : { u: 0.648, v: 0.38 }; // Demirci bacası
  sisParcalar.push({ sp, kaynak, isSis, t: Math.random(), hiz: isSis ? 0.16 + Math.random() * 0.12 : 0.24 + Math.random() * 0.16, boyut: isSis ? 22 : 14 });
}

// Mangal & fenerden yükselen ince sıcak kıvılcımlar
const KIV_SAYI = 48;
const kivPos = new Float32Array(KIV_SAYI * 3);
const kivData = Array.from({ length: KIV_SAYI }, (_, i) => {
  const src = ADA_ATES_UV[i % 5];
  return { src, t: Math.random(), vx: (Math.random() - 0.5) * 3.5, vy: 6 + Math.random() * 7 };
});
const kivGeo = new THREE.BufferGeometry();
kivGeo.setAttribute('position', new THREE.BufferAttribute(kivPos, 3));
const kivPts = new THREE.Points(
  kivGeo,
  new THREE.PointsMaterial({ color: new THREE.Color(2.2, 1.25, 0.35), size: 3.4, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })
);
kivPts.renderOrder = 3;
aaaEfektGrup.add(kivPts);

// =============================================================================
// 6. FIRTINA YAĞMURU, DAMLA HALKALARI & ŞİMŞEK
// =============================================================================
const YAGMUR_MAX = 720;
const yagmurPos = new Float32Array(YAGMUR_MAX * 6);
const yagmurHiz = new Float32Array(YAGMUR_MAX);
for (let i = 0; i < YAGMUR_MAX; i++) {
  const x = (Math.random() - 0.5) * 560, y = Math.random() * 180 + 6, z = (Math.random() - 0.5) * 560;
  yagmurPos[i * 6] = x; yagmurPos[i * 6 + 1] = y; yagmurPos[i * 6 + 2] = z;
  yagmurPos[i * 6 + 3] = x - 2.4; yagmurPos[i * 6 + 4] = y - 12.5; yagmurPos[i * 6 + 5] = z - 1.5;
  yagmurHiz[i] = 165 + Math.random() * 80;
}
const yagmurGeo = new THREE.BufferGeometry();
yagmurGeo.setAttribute('position', new THREE.BufferAttribute(yagmurPos, 3));
const yagmurMat = new THREE.LineBasicMaterial({ color: 0xcbeeff, transparent: true, opacity: 0.32, depthWrite: false });
const yagmurHat = new THREE.LineSegments(yagmurGeo, yagmurMat);
yagmurHat.renderOrder = 14;
yagmurHat.visible = false;
S.add(yagmurHat);

// Yağmur damlası halkaları (InstancedMesh)
const hCv = document.createElement('canvas'); hCv.width = 128; hCv.height = 128;
const hg = hCv.getContext('2d');
const gr1 = hg.createRadialGradient(64, 64, 46, 64, 64, 60);
gr1.addColorStop(0, 'rgba(225,250,255,0)'); gr1.addColorStop(0.5, 'rgba(235,252,255,0.85)'); gr1.addColorStop(1, 'rgba(225,250,255,0)');
hg.fillStyle = gr1; hg.beginPath(); hg.arc(64, 64, 60, 0, Math.PI * 2); hg.fill();
const halkaDoku = new THREE.CanvasTexture(hCv);
const HALKA_SAYI = 220;
const halkaGeo = new THREE.PlaneGeometry(2, 2); halkaGeo.rotateX(-Math.PI / 2);
const halkaMat = new THREE.MeshBasicMaterial({ map: halkaDoku, transparent: true, opacity: 0.36, depthWrite: false });
const halkaMesh = new THREE.InstancedMesh(halkaGeo, halkaMat, HALKA_SAYI);
halkaMesh.renderOrder = 3;
halkaMesh.visible = false;
S.add(halkaMesh);
const halkaData = Array.from({ length: HALKA_SAYI }, () => ({
  x: (Math.random() - 0.5) * 440, z: (Math.random() - 0.5) * 440, t: Math.random(), hiz: 1.4 + Math.random() * 1.1, maxR: 1.0 + Math.random() * 1.3
}));
const _hm = new THREE.Matrix4(), _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _hs = new THREE.Vector3();

// =============================================================================
// 7. 4 GERÇEK 3D GLB GEMİ + KIÇ FENERLERİ + AKAN KÖPÜK İZLERİ (WAKE)
// =============================================================================
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemiObj = gemiYap(elitModel.armaDna);
anaGemiObj.grup.scale.setScalar(1.26);
S.add(anaGemiObj.grup);
govdeBoyaUygula({ bitis: 'zirhli', govde: '#141214', guverte: '#2b1e16', serit: '#d99838', susleme: '#ffcf6e' });

function anaYelkenTak() {
  yelkenFloatUygula({ paketId: 'kara_lotus', gorselId: 'kara_lotus', float: 0.04, tohum: 701 });
}
anaYelkenTak();
yelkenGorselleriHazir(anaYelkenTak);

// 3 seçkin NPC / Refakat Gemisi (farklı GLB & yelken stilleriyle harika kompozisyon!)
const npc1 = dusmanGemisi(anaGemiObj, { protoTip: 'elit',   gorselId: 'sancak_amiral', float: 0.04, glbTema: 'kraliyet',    bayrak: 0xf5c443 });
const npc2 = dusmanGemisi(anaGemiObj, { protoTip: 'amiral', gorselId: 'zumrut_kraken', float: 0.04, glbTema: 'zumrut',      bayrak: 0x3ce8c8 });
const npc3 = dusmanGemisi(anaGemiObj, { protoTip: 'avci',   gorselId: 'altin_kartal',  float: 0.04, glbTema: 'lotus_ozel',  bayrak: 0xd65a28 });
npc1.scale.setScalar(1.18);
npc2.scale.setScalar(1.15);
npc3.scale.setScalar(1.12);
S.add(npc1, npc2, npc3);

// Her gemiye sıcak parlayan kıç kamara feneri + direk ışığı ekle (AAA modunda parlar + suya yansır!)
const gemiFenerleri = [];
function gemiFenerEkle(grup) {
  const fenerGrup = new THREE.Group();
  const fenerMat = new THREE.SpriteMaterial({
    map: atesGlowTex,
    color: new THREE.Color(2.4, 1.35, 0.45),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  // Kıç kamara 2 sıcak fener
  const f1 = new THREE.Sprite(fenerMat); f1.position.set(-7.6, 4.4, -1.6); f1.scale.set(5.2, 5.2, 1);
  const f2 = new THREE.Sprite(fenerMat); f2.position.set(-7.6, 4.4,  1.6); f2.scale.set(5.2, 5.2, 1);
  // Pruva küçük sıcak fener
  const f3 = new THREE.Sprite(fenerMat); f3.position.set( 7.8, 3.6,  0.0); f3.scale.set(3.4, 3.4, 1);
  fenerGrup.add(f1, f2, f3);
  grup.add(fenerGrup);
  gemiFenerleri.push(fenerGrup);
}
gemiFenerEkle(anaGemiObj.grup);
gemiFenerEkle(npc1);
gemiFenerEkle(npc2);
gemiFenerEkle(npc3);

// Gemi materyallerini 2026 AAA PBR kalibrasyonuyla (IBL + ıslak ahşap + ışık geçiren yelken) güncelle
function gemiPbrKalibreEt() {
  const hedefler = [anaGemiObj.grup, npc1, npc2, npc3];
  for (const g of hedefler) {
    g.traverse((o) => {
      if (!o.isMesh || o.userData?.sabitGolge) return;
      o.castShadow = true;
      o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m || !m.isMeshStandardMaterial) continue;
        if (m.userData._origRough === undefined) {
          m.userData._origRough = m.roughness;
          m.userData._origMetal = m.metalness;
          m.userData._origEmInt = m.emissiveIntensity || 0;
        }
        const rol = o.userData?.rol;
        if (modAAA) {
          if (rol === 'yelken' || rol === 'yelkenDuz') {
            m.roughness = 0.68;
            m.metalness = 0.02;
            m.envMapIntensity = 0.22;
            // Güneş arkadan vuruyormuş gibi ince sıcak kumaş parıltısı (beyazlaştırmadan!)
            m.emissiveIntensity = Math.max(m.userData._origEmInt, havaMod === 'firtina' ? 0.08 : 0.14);
          } else if (rol === 'altin') {
            m.roughness = 0.28;
            m.metalness = 0.82;
            m.envMapIntensity = 0.95;
          } else {
            // Islak meşe/obsidyen gövde -> IBL ile koyu renk & ahşap damar korunur, kenarlar parlar!
            m.roughness = Math.max(0.36, m.userData._origRough * 0.82);
            m.metalness = Math.min(0.45, Math.max(0.10, m.userData._origMetal + 0.06));
            m.envMapIntensity = 0.45;
          }
        } else {
          m.roughness = m.userData._origRough;
          m.metalness = m.userData._origMetal;
          m.emissiveIntensity = m.userData._origEmInt;
          m.envMapIntensity = 0.0;
        }
        m.needsUpdate = true;
      }
    });
  }
}
glbGovdeHazirDinle(() => setTimeout(gemiPbrKalibreEt, 50));

// 4 Geminin başlangıç konumları & zarif liman/boğaz devriye rotaları
const gemiler = [
  {
    id: 'oyuncu', mesh: anaGemiObj.grup, obj: anaGemiObj, olcek: 1.26,
    x: -24, z: 68, h: 0.42, spd: 11, hedefX: null, hedefZ: null,
    otomatikTur: true, turFaz: 0.2
  },
  {
    id: 'npc_kraliyet', mesh: npc1, obj: null, olcek: 1.18,
    x: 138, z: 54, h: -2.45, spd: 10.5,
    yol: [[170, 35], [148, 86], [78, 108], [18, 118], [96, 72], [176, 18]],
    yolIdx: 0
  },
  {
    id: 'npc_zumrut', mesh: npc2, obj: null, olcek: 1.15,
    x: 205, z: -86, h: 2.35, spd: 9.8,
    yol: [[235, -72], [218, -118], [148, -124], [126, -74], [192, -32], [238, -46]],
    yolIdx: 0
  },
  {
    id: 'npc_lotus', mesh: npc3, obj: null, olcek: 1.12,
    x: -115, z: 96, h: 0.18, spd: 9.2,
    yol: [[-155, 86], [-92, 118], [-32, 134], [-118, 148], [-172, 114]],
    yolIdx: 0
  }
];

// --- AKAN KÖPÜK İZİ (WAKE RIBBON — Her gemi için Zero-GC dinamik şerit) ---
const WAKE_NOKTA = 34;
function wakeKur() {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(WAKE_NOKTA * 2 * 3);
  const uv = new Float32Array(WAKE_NOKTA * 2 * 2);
  const idx = [];
  for (let i = 0; i < WAKE_NOKTA; i++) {
    const u = i / (WAKE_NOKTA - 1);
    uv[i * 4] = u; uv[i * 4 + 1] = 0;
    uv[i * 4 + 2] = u; uv[i * 4 + 3] = 1;
    if (i < WAKE_NOKTA - 1) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uOpak: { value: 0.85 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uT, uOpak;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float kenar = sin(vUv.y * 3.14159);
        float ciftSirit = pow(abs(vUv.y - 0.5) * 2.0, 1.35) * 0.72 + 0.28;
        float boy = smoothstep(0.0, 0.12, vUv.x) * pow(1.0 - vUv.x, 1.45);
        float n = vn(vec2(vUv.x * 16.0 - uT * 2.2, vUv.y * 6.0)) * 0.65 + vn(vec2(vUv.x * 34.0 - uT * 3.8, vUv.y * 12.0)) * 0.35;
        float kopuk = smoothstep(0.24, 0.74, n) * kenar * boy * ciftSirit;
        vec3 col = mix(vec3(0.45, 0.86, 0.88), vec3(0.95, 0.99, 1.0), smoothstep(0.35, 0.8, n));
        gl_FragColor = vec4(col, kopuk * uOpak);
      }`
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  S.add(mesh);
  return { mesh, geo, mat, gecmis: [] };
}

for (const g of gemiler) {
  g.wake = wakeKur();
  for (let i = 0; i < WAKE_NOKTA; i++) {
    g.wake.gecmis.push({ x: g.x - Math.cos(g.h) * i * 1.6, z: g.z + Math.sin(g.h) * i * 1.6, nx: Math.sin(g.h), nz: Math.cos(g.h) });
  }
}

function wakeGuncelle(g, t, dt) {
  g.wake.mesh.visible = modAAA;
  if (!modAAA) return;
  g.wake.mat.uniforms.uT.value = t;
  const kicX = g.x - Math.cos(g.h) * 8.5;
  const kicZ = g.z + Math.sin(g.h) * 8.5;
  const son = g.wake.gecmis[0];
  if (Math.hypot(kicX - son.x, kicZ - son.z) > 1.35) {
    g.wake.gecmis.pop();
    g.wake.gecmis.unshift({ x: kicX, z: kicZ, nx: Math.sin(g.h), nz: Math.cos(g.h) });
  }
  const pos = g.wake.geo.attributes.position.array;
  for (let i = 0; i < WAKE_NOKTA; i++) {
    const pt = g.wake.gecmis[i];
    const k = i / (WAKE_NOKTA - 1);
    const yariGen = 3.2 + k * 10.5;
    pos[i * 6]     = pt.x + pt.nx * yariGen;
    pos[i * 6 + 1] = 0.28;
    pos[i * 6 + 2] = pt.z + pt.nz * yariGen;
    pos[i * 6 + 3] = pt.x - pt.nx * yariGen;
    pos[i * 6 + 4] = 0.28;
    pos[i * 6 + 5] = pt.z - pt.nz * yariGen;
  }
  g.wake.geo.attributes.position.needsUpdate = true;
}

// =============================================================================
// 8. SİNEMATİK BORDA TOP ATEŞİ, BARUT DUMANI & SU SIÇRAMA SÜTUNLARI
// =============================================================================
const gulleler = [];
const efektler = [];
const gulleGeo = new THREE.SphereGeometry(0.68, 10, 8);
const gulleMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.25, 0.32) });

function dumanVeyaAlevEkle(x, y, z, tip, vx = 0, vy = 2, vz = 0, boyut = 6, omur = 1.4) {
  const isAlev = tip === 'alev';
  const isSu = tip === 'su';
  const mat = new THREE.SpriteMaterial({
    map: isAlev ? atesGlowTex : barutTex,
    color: isAlev
      ? new THREE.Color(2.6, 1.25, 0.30)
      : isSu
        ? new THREE.Color(0.95, 0.99, 1.0)
        : new THREE.Color(0.86, 0.84, 0.80),
    transparent: true,
    opacity: isAlev ? 0.95 : isSu ? 0.88 : 0.62,
    blending: isAlev ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.position.set(x, y, z);
  sp.scale.set(boyut, isSu ? boyut * 1.9 : boyut, 1);
  sp.renderOrder = 8;
  S.add(sp);
  efektler.push({ sp, vx, vy, vz, omur, t: 0, boyut, tip });
}

function suSütunuPatlat(x, z) {
  // Yüksek sinematik beyaz su sıçrama sütunu (Önizleme 2'deki splash geyser!)
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * 6.28, r = Math.random() * 2.4;
    dumanVeyaAlevEkle(
      x + Math.cos(a) * r, 1.5 + i * 1.4, z + Math.sin(a) * r,
      'su', Math.cos(a) * 4.5, 13 + Math.random() * 14, Math.sin(a) * 4.5,
      3.5 + Math.random() * 3.8, 0.85 + Math.random() * 0.45
    );
  }
}

function bordaAtesEt() {
  const gA = gemiler[0], gB = gemiler[1];
  const ciftler = [[gA, gB], [gB, gA]];
  for (const [atan, hedef] of ciftler) {
    const dx = hedef.x - atan.x, dz = hedef.z - atan.z;
    const mes = Math.max(20, Math.hypot(dx, dz));
    const nx = dx / mes, nz = dz / mes;
    const px = -nz, pz = nx;
    for (let k = 0; k < 6; k++) {
      const ofset = (k - 2.5) * 3.1;
      const sx = atan.x + px * ofset + nx * 4.5;
      const sz = atan.z + pz * ofset + nz * 4.5;
      const isabet = k % 3 !== 0;
      const tx = hedef.x + (Math.random() - 0.5) * (isabet ? 10 : 38);
      const tz = hedef.z + (Math.random() - 0.5) * (isabet ? 10 : 38);
      const sure = 0.55 + Math.random() * 0.25 + k * 0.04;

      // Namlu alevi + hacimli barut dumanı
      dumanVeyaAlevEkle(sx, 3.6, sz, 'alev', nx * 4, 1.5, nz * 4, 8.5, 0.24);
      for (let d = 0; d < 2; d++) {
        dumanVeyaAlevEkle(sx + nx * (2 + d * 2), 3.6 + d, sz + nz * (2 + d * 2), 'duman', nx * (6 + d * 3) + (Math.random() - 0.5) * 3, 2.5 + Math.random() * 2.5, nz * (6 + d * 3), 6.5 + d * 3, 1.45 + Math.random() * 0.5);
      }

      const m = new THREE.Mesh(gulleGeo, gulleMat);
      m.position.set(sx, 3.6, sz);
      m.renderOrder = 9;
      S.add(m);
      gulleler.push({ m, sx, sz, tx, tz, t: 0, sure, isabet, hedef });
    }
  }
  patlamaIsik.position.set((gA.x + gB.x) * 0.5, 9, (gA.z + gB.z) * 0.5);
  patlamaIsik.intensity = modAAA ? 6.5 : 2.2;
  patlamaIsikT = 0.35;
  sars = 0.28;
}

// =============================================================================
// 9. ATMOSFER & MOD GEÇİŞİ (Tek Tıkla Eski Motor ↔ 2026 AAA)
// =============================================================================
let aktifGunesDir = new THREE.Vector3(0.68, 0.45, -0.48).normalize();
function gorunumuUygula() {
  const p = havaMod === 'firtina'
    ? {
        bg: 0x0a2531, gunesC: 0xaad4f5, gunesG: 0.95, gunesDir: new THREE.Vector3(0.42, 0.72, -0.45).normalize(),
        hemiU: 0x7da4be, hemiA: 0x0e2c36, hemiG: 0.62, rimC: 0x6ea8df, rimG: 0.30,
        deep: 0x041f2b, mid: 0x0b4352, shallow: 0x1b7c7d, sss: 0x168c7d, sky: 0x45687a, sunWater: 0xa4d2f0,
        firtina: 1.0, bloomG: 0.34, bloomE: 0.90,
        sicak: new THREE.Vector3(0.95, 1.00, 1.06), golge: new THREE.Vector3(0.01, 0.035, 0.06),
        adaSicak: 0xcfe4f5, adaGolge: 0x0a3846, adaKiyi: 0x13636d
      }
    : havaMod === 'gunbatimi'
      ? {
          bg: 0x0d2638, gunesC: 0xffa652, gunesG: 1.45, gunesDir: new THREE.Vector3(0.76, 0.32, -0.44).normalize(),
          hemiU: 0xffc694, hemiA: 0x163c4b, hemiG: 0.64, rimC: 0xff8c38, rimG: 0.45,
          deep: 0x06293d, mid: 0x0f5163, shallow: 0x26948f, sss: 0x22b391, sky: 0xd98356, sunWater: 0xffb35c,
          firtina: 0.15, bloomG: 0.36, bloomE: 0.88,
          sicak: new THREE.Vector3(1.08, 0.99, 0.90), golge: new THREE.Vector3(0.03, 0.025, 0.055),
          adaSicak: 0xffcf94, adaGolge: 0x123c4e, adaKiyi: 0x1c757d
        }
      : {
          bg: 0x083b4a, gunesC: 0xffe8be, gunesG: 1.32, gunesDir: new THREE.Vector3(0.68, 0.45, -0.48).normalize(),
          hemiU: 0xeef8ff, hemiA: 0x175262, hemiG: 0.72, rimC: 0xffc570, rimG: 0.34,
          deep: 0x063645, mid: 0x0d6776, shallow: 0x29bab0, sss: 0x21d4a8, sky: 0x6ec0db, sunWater: 0xffe4a8,
          firtina: 0.0, bloomG: 0.28, bloomE: 0.92,
          sicak: new THREE.Vector3(1.03, 1.005, 0.965), golge: new THREE.Vector3(0.015, 0.045, 0.058),
          adaSicak: 0xfff3de, adaGolge: 0x0d5c66, adaKiyi: 0x1b8f94
        };

  if (modAAA) {
    S.background.setHex(p.bg);
    S.environment = IBL_CACHE[havaMod].texture;
    gunes.color.setHex(p.gunesC); gunes.intensity = p.gunesG;
    aktifGunesDir.copy(p.gunesDir);
    gunes.position.copy(kamOdak).addScaledVector(aktifGunesDir, 280);
    hemi.color.setHex(p.hemiU); hemi.groundColor.setHex(p.hemiA); hemi.intensity = p.hemiG;
    rimIsik.color.setHex(p.rimC); rimIsik.intensity = p.rimG;

    aaaDenizMesh.visible = true;
    aaaGolgeDuzlem.visible = true;
    eskiDenizGrup.visible = false;
    aaaEfektGrup.visible = true;
    for (const fg of gemiFenerleri) fg.visible = true;

    aaaDenizUniforms.uSunDir.value.copy(p.gunesDir);
    aaaDenizUniforms.uSunCol.value.setHex(p.sunWater);
    aaaDenizUniforms.uSkyCol.value.setHex(p.sky);
    aaaDenizUniforms.uDeepCol.value.setHex(p.deep);
    aaaDenizUniforms.uMidCol.value.setHex(p.mid);
    aaaDenizUniforms.uShallowCol.value.setHex(p.shallow);
    aaaDenizUniforms.uSSSCol.value.setHex(p.sss);
    aaaDenizUniforms.uFirtina.value = p.firtina;

    bloomPass.enabled = true;
    bloomPass.strength = p.bloomG;
    bloomPass.threshold = p.bloomE;
    gradePass.uniforms.uAAA.value = 1.0;
    gradePass.uniforms.uSicak.value.copy(p.sicak);
    gradePass.uniforms.uGolgeTint.value.copy(p.golge);

    for (const m of adaShaderMats) {
      m.uniforms.uAAA.value = 1.0;
      m.uniforms.uSicakTint.value.setHex(p.adaSicak);
      m.uniforms.uGolgeTint.value.setHex(p.adaGolge);
      m.uniforms.uKiyiRenk.value.setHex(p.adaKiyi);
    }
    yagmurHat.visible = havaMod === 'firtina';
    halkaMesh.visible = havaMod === 'firtina';
  } else {
    // MEVCUT OYUN MOTORU BİREBİR!
    S.background.setHex(0x3a9fbd);
    S.environment = null;
    gunes.color.setHex(0xfff3dc); gunes.intensity = 1.38;
    aktifGunesDir.set(-0.52, 0.80, 0.42).normalize();
    gunes.position.copy(kamOdak).addScaledVector(aktifGunesDir, 280);
    hemi.color.setHex(0xf2f9ff); hemi.groundColor.setHex(0x245566); hemi.intensity = 0.95;
    rimIsik.intensity = 0;

    aaaDenizMesh.visible = false;
    aaaGolgeDuzlem.visible = false;
    eskiDenizGrup.visible = true;
    aaaEfektGrup.visible = false;
    for (const fg of gemiFenerleri) fg.visible = false;

    bloomPass.enabled = false;
    gradePass.uniforms.uAAA.value = 0.0;
    for (const m of adaShaderMats) {
      m.uniforms.uAAA.value = 0.0;
      m.uniforms.uSicakTint.value.setHex(0xf2e8d4);
      m.uniforms.uGolgeTint.value.setHex(0x0e6d78);
      m.uniforms.uKiyiRenk.value.setHex(0x1a8799);
    }
    yagmurHat.visible = false;
    halkaMesh.visible = false;
  }
  gemiPbrKalibreEt();
}

// =============================================================================
// 10. 4K ADA YÜKLEME
// =============================================================================
async function adaYukle() {
  const yukle = (url) => new Promise((res, rej) => {
    texLoader.load(url, (tex) => {
      tex.anisotropy = R.capabilities.getMaxAnisotropy();
      res(tex);
    }, undefined, rej);
  });
  const [anaTex, ustTex] = await Promise.all([yukle(ADA_CFG.dosya), yukle(ADA_CFG.ustKatman)]);
  const m = adaMaskeUret(anaTex.image);
  adaKara = m.kara; adaKw = m.kw; adaKh = m.kh;

  adaMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), adaMatYap(anaTex));
  adaMesh.quaternion.copy(KAMERA_DONUS);
  adaMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  adaMesh.renderOrder = -1;
  S.add(adaMesh);

  const ustMat = adaMatYap(ustTex);
  ustMat.depthTest = false;
  adaUstMesh = new THREE.Mesh(new THREE.PlaneGeometry(ADA_CFG.en, ADA_CFG.boy), ustMat);
  adaUstMesh.quaternion.copy(KAMERA_DONUS);
  adaUstMesh.position.set(ADA_CFG.x, 0, ADA_CFG.z).addScaledVector(KAMERA_YON, -95);
  adaUstMesh.renderOrder = 10;
  S.add(adaUstMesh);

  aaaDenizUniforms.uAdaMaske.value = m.kiyi;
  eskiDeniz.adaMaskesi(0, m.kiyi, ADA_CFG.x, ADA_CFG.z, ADA_CFG.en * (1 + 2 * ADA_CFG.mpay), ADA_CFG.boy + 2 * ADA_CFG.mpay * ADA_CFG.en, false);

  gorunumuUygula();
  document.getElementById('yukleniyor')?.classList.add('bitti');
}
adaYukle();

// =============================================================================
// 11. KONTROLLER (WASD, Sağ Tık, Sol Sürükle Kamera, Tekerlek Zoom, Space Borda)
// =============================================================================
const tus = {};
window.addEventListener('keydown', (e) => {
  tus[e.code] = true;
  if (e.code === 'Space') { e.preventDefault(); bordaAtesEt(); }
  if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('hud-gizli');
});
window.addEventListener('keyup', (e) => { tus[e.code] = false; });

const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
const suDuz = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tikV = new THREE.Vector3();
function ekranToSu(cx, cy) {
  ndc.x = (cx / window.innerWidth) * 2 - 1;
  ndc.y = -(cy / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, C);
  return raycaster.ray.intersectPlane(suDuz, tikV) ? { x: tikV.x, z: tikV.z } : null;
}

let panAktif = false, sonMx = 0, sonMy = 0;
R.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
R.domElement.addEventListener('mousedown', (e) => {
  if (e.button === 2) {
    const p = ekranToSu(e.clientX, e.clientY);
    if (p) {
      gemiler[0].hedefX = p.x;
      gemiler[0].hedefZ = p.z;
      gemiler[0].otomatikTur = false;
    }
  } else if (e.button === 0) {
    panAktif = true; sonMx = e.clientX; sonMy = e.clientY;
    R.domElement.style.cursor = 'grabbing';
  }
});
window.addEventListener('mousemove', (e) => {
  if (!panAktif) return;
  const dx = e.clientX - sonMx, dy = e.clientY - sonMy;
  sonMx = e.clientX; sonMy = e.clientY;
  const olcek = aktifGorus / Math.max(1, window.innerHeight);
  kamHedef.addScaledVector(KAMERA_SAG, -dx * olcek);
  kamHedef.addScaledVector(KAMERA_YUKARI, dy * olcek);
  kamHedef.x = Math.max(-280, Math.min(280, kamHedef.x));
  kamHedef.z = Math.max(-220, Math.min(240, kamHedef.z));
});
window.addEventListener('mouseup', () => { panAktif = false; R.domElement.style.cursor = 'default'; });
R.domElement.addEventListener('wheel', (e) => {
  hedefGorus = Math.max(96, Math.min(430, hedefGorus + e.deltaY * 0.16));
}, { passive: true });
window.addEventListener('resize', composerKur);

// UI Düğmeleri
const btnEski = document.getElementById('btn-mod-eski');
const btnAAA  = document.getElementById('btn-mod-aaa');
function modButonGuncelle() {
  btnAAA.className = modAAA ? 'btn aktif-aaa' : 'btn';
  btnEski.className = !modAAA ? 'btn aktif-eski' : 'btn';
}
btnEski.onclick = () => { modAAA = false; modButonGuncelle(); gorunumuUygula(); };
btnAAA.onclick  = () => { modAAA = true;  modButonGuncelle(); gorunumuUygula(); };

document.querySelectorAll('[data-hava]').forEach((b) => {
  b.onclick = () => {
    havaMod = b.dataset.hava;
    modAAA = true; modButonGuncelle();
    document.querySelectorAll('[data-hava]').forEach((x) => x.classList.toggle('aktif-hava', x === b));
    gorunumuUygula();
  };
});
document.querySelectorAll('[data-res]').forEach((b) => {
  b.onclick = () => {
    resMod = b.dataset.res;
    document.querySelectorAll('[data-res]').forEach((x) => x.classList.toggle('aktif-res', x === b));
    document.getElementById('rozet-res').textContent = resMod === '4k' ? '4K UHD' : resMod === 'retina' ? 'RETINA' : '1080P';
    composerKur();
  };
});
document.getElementById('btn-borda').onclick = bordaAtesEt;
document.getElementById('btn-hud-gizle').onclick = () => document.body.classList.add('hud-gizli');
document.getElementById('hud-geri-ac').onclick = () => document.body.classList.remove('hud-gizli');
document.getElementById('btn-kam-liman').onclick = () => { kamHedef.set(10, 0, 14); hedefGorus = 276; };
document.getElementById('btn-kam-oyun').onclick  = () => { kamHedef.set(gemiler[0].x, 0, gemiler[0].z); hedefGorus = 270; };
document.getElementById('btn-kam-yakin').onclick = () => { kamHedef.set(gemiler[0].x, 0, gemiler[0].z); hedefGorus = 112; };
document.getElementById('btn-kam-kopru').onclick = () => { kamHedef.set(168, 0, -32); hedefGorus = 165; };
document.getElementById('btn-4k-cek').onclick = () => {
  const a = document.createElement('a');
  a.download = `batik_imparatorluk_2026_aaa_${resMod}.png`;
  a.href = R.domElement.toDataURL('image/png');
  a.click();
};

// =============================================================================
// 12. ANA ANİMASYON DÖNGÜSÜ (Zero-GC · 4K Canlı Simülasyon)
// =============================================================================
const statEl = document.getElementById('stat-satir');
let sonZaman = performance.now(), t = 0, fpsKare = 0, fpsSure = 0, fpsGoster = 60;
let simsekTimer = 4.2, simsekParilti = 0;

function aciFark(hedef, mevcut) {
  let d = hedef - mevcut;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function gemiAdim(g, dt) {
  let yon = g.h, hiz = g.spd;
  if (g.id === 'oyuncu') {
    let ax = 0, az = 0;
    if (tus.KeyW || tus.ArrowUp) az -= 1;
    if (tus.KeyS || tus.ArrowDown) az += 1;
    if (tus.KeyA || tus.ArrowLeft) ax -= 1;
    if (tus.KeyD || tus.ArrowRight) ax += 1;
    if (ax || az) {
      g.otomatikTur = false; g.hedefX = null;
      const hx = Math.atan2(-az, ax);
      g.h += aciFark(hx, g.h) * Math.min(1, dt * 3.8);
      hiz = 16.5;
    } else if (g.hedefX !== null) {
      const dx = g.hedefX - g.x, dz = g.hedefZ - g.z;
      const d = Math.hypot(dx, dz);
      if (d < 5) { g.hedefX = null; hiz = 3.5; }
      else { g.h += aciFark(Math.atan2(-dz, dx), g.h) * Math.min(1, dt * 3.4); hiz = 15.5; }
    } else if (g.otomatikTur) {
      // Başkent limanı önünde zarif sinematik süzülme
      g.turFaz += dt * 0.14;
      const tx = -8 + Math.cos(g.turFaz) * 86;
      const tz = 82 + Math.sin(g.turFaz * 2.0) * 24;
      const hx = Math.atan2(-(tz - g.z), tx - g.x);
      g.h += aciFark(hx, g.h) * Math.min(1, dt * 2.1);
      hiz = 11.5;
    } else {
      hiz = Math.max(0, hiz - dt * 10);
    }
  } else if (g.yol) {
    const [tx, tz] = g.yol[g.yolIdx];
    const dx = tx - g.x, dz = tz - g.z;
    if (Math.hypot(dx, dz) < 16) g.yolIdx = (g.yolIdx + 1) % g.yol.length;
    g.h += aciFark(Math.atan2(-dz, dx), g.h) * Math.min(1, dt * 2.2);
  }
  const nx = g.x + Math.cos(g.h) * hiz * dt;
  const nz = g.z - Math.sin(g.h) * hiz * dt;
  if (!karaMi(nx, nz, 7.5)) { g.x = nx; g.z = nz; }
  else { g.h += 1.4 * dt; }
  g.spd = hiz;
  gemiPoz(g.mesh, { x: g.x, z: g.z, h: g.h, hp: 500, dead: 0, gemiOlcek: g.olcek }, t, 0);
}

function dongu(simdi) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (simdi - sonZaman) / 1000);
  sonZaman = simdi;
  t += dt;

  // FPS
  fpsKare++; fpsSure += dt;
  if (fpsSure >= 0.45) {
    fpsGoster = Math.round(fpsKare / fpsSure);
    fpsKare = 0; fpsSure = 0;
    const { rw, rh } = renderBoyutHesapla();
    statEl.textContent = `${rw}×${rh} · ${fpsGoster} FPS · ${modAAA ? '2026 AAA Sinematik' : 'Mevcut Motor'}`;
  }

  // Kamera yumuşak takip + zoom + patlama sarsıntısı
  aktifGorus += (hedefGorus - aktifGorus) * Math.min(1, dt * 8);
  if (Math.abs(hedefGorus - aktifGorus) > 0.05) kameraBoyutla();
  kamOdak.lerp(kamHedef, Math.min(1, dt * 8));
  C.position.copy(kamOdak).addScaledVector(KAMERA_YON, 620);
  C.lookAt(kamOdak);
  if (sars > 0) {
    sars = Math.max(0, sars - dt);
    const k = sars * sars * 18;
    C.position.addScaledVector(KAMERA_SAG, Math.sin(t * 58) * k);
    C.position.addScaledVector(KAMERA_YUKARI, Math.cos(t * 47) * k);
  }

  // 4 Gemi simülasyonu & köpük izi
  for (let i = 0; i < gemiler.length; i++) {
    const g = gemiler[i];
    gemiAdim(g, dt);
    wakeGuncelle(g, t, dt);
    aaaDenizUniforms.uGemiler.value[i].set(g.x, g.z, g.h, g.spd);
  }
  yelkenGuncelle(anaGemiObj, t, 1.0);

  // Şimşek (Fırtına modunda)
  if (modAAA && havaMod === 'firtina') {
    simsekTimer -= dt;
    if (simsekTimer <= 0) {
      simsekParilti = 1.25;
      simsekTimer = 4.5 + Math.random() * 5.0;
    }
    simsekParilti = Math.max(0, simsekParilti - dt * 3.8);
  } else {
    simsekParilti = 0;
  }
  aaaDenizUniforms.uSimsek.value = simsekParilti;
  gradePass.uniforms.uSimsek.value = simsekParilti;
  for (const m of adaShaderMats) m.uniforms.uSimsek.value = simsekParilti;

  // Patlama ışığı sönümleme
  if (patlamaIsikT > 0) {
    patlamaIsikT = Math.max(0, patlamaIsikT - dt);
    patlamaIsik.intensity = (modAAA ? 6.5 : 2.2) * (patlamaIsikT / 0.35);
  } else {
    patlamaIsik.intensity = 0;
  }

  // Canlı ada ateşleri, sis ve kıvılcımlar
  if (modAAA) {
    for (const a of atesSpritelar) {
      const titresim = 0.86 + 0.14 * Math.sin(t * 9.5 + a.faz) + 0.08 * Math.sin(t * 17.3 + a.faz * 2.1);
      a.sp.scale.setScalar(a.baz * titresim);
      a.sp.material.opacity = (havaMod === 'firtina' ? 0.85 : 0.72) * titresim;
    }
    for (const p of sisParcalar) {
      p.t = (p.t + dt * p.hiz) % 1.0;
      const yukari = p.isSis ? p.t * 0.035 : p.t * 0.075;
      const yan = Math.sin(p.t * 4.5 + p.kaynak.u * 20) * (p.isSis ? 0.018 : 0.012);
      p.sp.position.copy(adaUvToPlane(p.kaynak.u + yan, p.kaynak.v + yukari, -90));
      const sc = p.boyut * (0.65 + p.t * 1.15);
      p.sp.scale.set(sc * (p.isSis ? 1.5 : 1.0), sc, 1);
      p.sp.material.opacity = Math.sin(p.t * Math.PI) * (p.isSis ? 0.30 : 0.24);
    }
    const ka = kivGeo.attributes.position.array;
    for (let i = 0; i < KIV_SAYI; i++) {
      const k = kivData[i];
      k.t = (k.t + dt * 0.55) % 1.0;
      const pt = adaUvToPlane(k.src.u + Math.sin(t * 3 + i) * 0.006, k.src.v + k.t * 0.065, -89);
      ka[i * 3] = pt.x; ka[i * 3 + 1] = pt.y; ka[i * 3 + 2] = pt.z;
    }
    kivGeo.attributes.position.needsUpdate = true;

    // 8 canlı su yansımasını shader'a yaz (ilk 4 ada meşalesi + 3 gemi kıç feneri + patlama!)
    for (let i = 0; i < 4; i++) {
      const y = atesYansimaNoktalari[i];
      if (y) {
        const tit = 0.85 + 0.15 * Math.sin(t * 7.8 + y.faz);
        aaaDenizUniforms.uIsikPos.value[i].set(y.x, y.z, y.r, y.guc * tit * (havaMod === 'gunbatimi' ? 1.35 : 1.0));
      }
    }
    for (let i = 0; i < 3; i++) {
      const g = gemiler[i];
      const kx = g.x - Math.cos(g.h) * 8.5, kz = g.z + Math.sin(g.h) * 8.5;
      aaaDenizUniforms.uIsikPos.value[4 + i].set(kx, kz, 16.0, havaMod === 'altin' ? 0.34 : 0.56);
    }
    aaaDenizUniforms.uIsikPos.value[7].set(
      patlamaIsik.position.x, patlamaIsik.position.z, 46.0, patlamaIsikT > 0 ? (patlamaIsikT / 0.35) * 1.45 : 0.0
    );
  }

  // Fırtına yağmuru & damla halkaları
  if (yagmurHat.visible) {
    const ya = yagmurGeo.attributes.position.array;
    for (let i = 0; i < YAGMUR_MAX; i++) {
      const i6 = i * 6;
      let x = ya[i6] - 32 * dt, y = ya[i6 + 1] - yagmurHiz[i] * dt, z = ya[i6 + 2] - 20 * dt;
      if (y < 1) {
        x = kamOdak.x + (Math.random() - 0.5) * 480;
        y = 140 + Math.random() * 55;
        z = kamOdak.z + (Math.random() - 0.5) * 480;
      }
      ya[i6] = x; ya[i6 + 1] = y; ya[i6 + 2] = z;
      ya[i6 + 3] = x - 2.6; ya[i6 + 4] = y - 12.5; ya[i6 + 5] = z - 1.6;
    }
    yagmurGeo.attributes.position.needsUpdate = true;

    for (let i = 0; i < HALKA_SAYI; i++) {
      const d = halkaData[i];
      d.t += dt * d.hiz;
      if (d.t >= 1) {
        d.t = 0;
        d.x = kamOdak.x + (Math.random() - 0.5) * 340;
        d.z = kamOdak.z + (Math.random() - 0.5) * 340;
      }
      const r = 0.6 + d.t * d.maxR * 2.2;
      _hs.set(r, 1, r);
      _hp.set(d.x, 0.35, d.z);
      _hm.compose(_hp, _hq, _hs);
      halkaMesh.setMatrixAt(i, _hm);
    }
    halkaMesh.instanceMatrix.needsUpdate = true;
  }

  // Gülleler ve patlama efektleri
  for (let i = gulleler.length - 1; i >= 0; i--) {
    const b = gulleler[i];
    b.t += dt;
    const u = Math.min(1, b.t / b.sure);
    const x = b.sx + (b.tx - b.sx) * u;
    const z = b.sz + (b.tz - b.sz) * u;
    const y = 3.6 + Math.sin(u * Math.PI) * 14.5 - u * 2.8;
    b.m.position.set(x, y, z);
    if (Math.random() < 0.45) dumanVeyaAlevEkle(x, y, z, 'duman', 0, 1.2, 0, 2.2, 0.42);
    if (u >= 1) {
      S.remove(b.m);
      gulleler.splice(i, 1);
      if (b.isabet) {
        dumanVeyaAlevEkle(x, 3.8, z, 'alev', 0, 3.5, 0, 11.5, 0.36);
        for (let k = 0; k < 4; k++) {
          dumanVeyaAlevEkle(x + (Math.random() - 0.5) * 4, 4.0, z + (Math.random() - 0.5) * 4, 'duman', (Math.random() - 0.5) * 8, 5 + Math.random() * 5, (Math.random() - 0.5) * 8, 7.5, 1.35);
        }
      } else {
        suSütunuPatlat(x, z);
      }
    }
  }
  for (let i = efektler.length - 1; i >= 0; i--) {
    const e = efektler[i];
    e.t += dt;
    const u = e.t / e.omur;
    if (u >= 1) {
      S.remove(e.sp);
      e.sp.material.dispose();
      efektler.splice(i, 1);
      continue;
    }
    e.sp.position.x += e.vx * dt;
    e.sp.position.y += e.vy * dt;
    e.sp.position.z += e.vz * dt;
    if (e.tip === 'su') e.vy -= 26 * dt;
    const sc = e.boyut * (e.tip === 'alev' ? (1.0 + u * 0.6) : (0.8 + u * 1.4));
    e.sp.scale.set(sc, e.tip === 'su' ? sc * 1.7 : sc, 1);
    e.sp.material.opacity = (1 - u) * (e.tip === 'alev' ? 0.95 : e.tip === 'su' ? 0.85 : 0.52);
  }

  // Deniz & gölge güncelle
  aaaDenizUniforms.uT.value = t;
  aaaDenizUniforms.uCam.value.copy(C.position);
  aaaDenizMesh.position.set(kamOdak.x, 0, kamOdak.z);
  aaaGolgeDuzlem.position.set(kamOdak.x, 0.42, kamOdak.z);
  gunes.target.position.copy(kamOdak);
  gunes.position.copy(kamOdak).addScaledVector(aktifGunesDir, 280);
  if (eskiDenizGrup.visible) {
    eskiDeniz.guncelle(t, C, kamOdak.x, kamOdak.z, 900, 1200);
  }

  composer.render();
}
requestAnimationFrame(dongu);
