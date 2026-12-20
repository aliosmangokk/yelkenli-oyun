// Ruh Ağacı Koyu — Hollywood Sinematik Gerilim & Epik Sekans Motoru (A & B Odaklı · 120+ FPS · Zero-GC)
// - Korku salan 3D Derinlikli Abis Uçurumu (3D Huni Geometrisi + Denizi Karartan Gölge + Sürünen Gece Sisi + Derin Nabız)
// - 6.8 sn Gerilimli "Uçan Hollandalı" Çıkışı · 6.4 sn Hipnotik Ağır Dalış · 7.2 sn Rüzgârlı Ruh Nehri Çözünerek Batış
import * as THREE from 'three';
import { namluUcuIndeks } from './namlular.js';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _m4 = new THREE.Matrix4();
const _col = new THREE.Color();

export const SU_KESME_DUZLEMI = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

let _ortakGurDoku = null;
export function ruhGurultuDokusuAl() {
  if (_ortakGurDoku) return _ortakGurDoku;
  const N = 128, H = 8, px = N / H;
  const veri = new Uint8Array(N * N * 4);
  const tohum = [19.3, 47.9, 73.1, 109.7];
  const hash = (x, y, s) => {
    const v = Math.sin(((x % H + H) % H) * 127.1 + ((y % H + H) % H) * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const yum = f => f * f * (3 - 2 * f);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const gx = x / px, gy = y / px, ix = Math.floor(gx), iy = Math.floor(gy);
      const fx = yum(gx - ix), fy = yum(gy - iy);
      for (let c = 0; c < 4; c++) {
        const s = tohum[c];
        const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), d = hash(ix, iy + 1, s), e = hash(ix + 1, iy + 1, s);
        const alt = a + (b - a) * fx, ust = d + (e - d) * fx;
        veri[(y * N + x) * 4 + c] = Math.round((alt + (ust - alt) * fy) * 255);
      }
    }
  }
  const t = new THREE.DataTexture(veri, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  _ortakGurDoku = t;
  return t;
}

// =============================================================================
// 1. A & B ÜZERİNDEN GELİŞTİRİLEN 4 RAFİNE SAF RUH NPC GÖRSEL SEÇENEĞİ
// =============================================================================
export const SAF_RUH_STILLERI = {
  a1_obsidyen_ametist: {
    id: 'a1_obsidyen_ametist',
    kod: 'A1 · OBSİDYEN & AMETİST',
    ad: 'Islak Obsidyen & Jilet Ametist-Safir Hat',
    ozet: 'A Stili: Mat ıslak obsidyen zırh üzerinde her 3D top namlusu soğuk ay ışığıyla cam gibi net; küpeşte ve yelkenlerde jilet keskinliğinde ametist-safir geçişli hatlar.',
    boya: { id: 'elit_ozel', bitis: 'zirhli', govde: '#090d1e', guverte: '#131a32', serit: '#8a38ff', susleme: '#3ec6ff', direk: '#080b18' },
    yelkenRenk: '#151336',
    yelkenEmissive: 0x3b1888,
    bayrakRenk: 0x8e38ff,
    anaRenk: 0x9638ff,
    ikinciRenk: 0x24c2ff,
    cekirdekRenk: 0xf0e4ff,
    abisDerinRenk: 0x240b5c,
    konturGuc: 1.98,
    fresnelUs: 5.3,
    haleGuc: 0.07,
    damarGuc: 0.35,
    hayaletCam: false,
    camOpaklik: 1.0,
    mermiAna: 0x9432ff,
    mermiCekirdek: 0xf5ebff,
    mermiIz: 0x3b68ff
  },

  b1_ucan_hollandali: {
    id: 'b1_ucan_hollandali',
    kod: 'B1 · UÇAN HOLLANDALI (SAFİR)',
    ad: 'Uçan Hollandalı · Yarı-Saydam Abis Safiri',
    ozet: 'B Stili: Derin okyanus suyundan yoğrulmuş yarı-saydam hayalet cam gövde ve parlayan tül yelkenler. İç kaburga ve top yuvaları soğuk abis safiri-camgöbeği koruyla yanar.',
    boya: { id: 'elit_ozel', bitis: 'lake', govde: '#0b2646', guverte: '#113660', serit: '#32e2ff', susleme: '#84dcff', direk: '#09203c' },
    yelkenRenk: '#103966',
    yelkenEmissive: 0x186ca4,
    bayrakRenk: 0x32e6ff,
    anaRenk: 0x24dcff,
    ikinciRenk: 0x3c58ff,
    cekirdekRenk: 0xeaffff,
    abisDerinRenk: 0x082a54,
    konturGuc: 2.15,
    fresnelUs: 4.3,
    haleGuc: 0.16,
    damarGuc: 0.80,
    hayaletCam: true,
    camOpaklik: 0.70,
    mermiAna: 0x22d8ff,
    mermiCekirdek: 0xf0ffff,
    mermiIz: 0x3852ff
  },

  a2_obsidyen_kraliyet: {
    id: 'a2_obsidyen_kraliyet',
    kod: 'A2 · KRALİYET MORU ZIRH',
    ad: 'Ağır Obsidyen & Koyu İmparator Moru Kor',
    ozet: 'A Stilinin sert Sancak/Boss yorumu: Zifiri ıslak bazalt gövde, içeriden kor gibi yanan ametist top kapakları ve beyaz-viyole çekirdekli ultra keskin çift zırh konturu.',
    boya: { id: 'elit_ozel', bitis: 'zirhli', govde: '#070713', guverte: '#120f28', serit: '#a832ff', susleme: '#d896ff', direk: '#070612' },
    yelkenRenk: '#1b0d38',
    yelkenEmissive: 0x4e1692,
    bayrakRenk: 0xb43aff,
    anaRenk: 0xac2eff,
    ikinciRenk: 0x5622ff,
    cekirdekRenk: 0xffffff,
    abisDerinRenk: 0x2c0966,
    konturGuc: 2.18,
    fresnelUs: 5.8,
    haleGuc: 0.06,
    damarGuc: 0.72,
    hayaletCam: false,
    camOpaklik: 1.0,
    mermiAna: 0xb02eff,
    mermiCekirdek: 0xffffff,
    mermiIz: 0x5e1eff
  },

  ab_hibrit_hayalet_mor: {
    id: 'ab_hibrit_hayalet_mor',
    kod: 'A×B HİBRİT · HAYALET AMETİST',
    ad: 'A×B Birleşimi · Yarı-Saydam Mor-Safir Hayalet',
    ozet: 'B\'nin yarı-saydam Uçan Hollandalı hayalet cam gövdesini, A\'nın koyu imparator moru ↔ safir jilet hatlarıyla birleştirir; Ruh Ağacı\'nın mor kristalleriyle birebir konuşur.',
    boya: { id: 'elit_ozel', bitis: 'lake', govde: '#121338', guverte: '#1b1b4c', serit: '#963eff', susleme: '#44d4ff', direk: '#0e1030' },
    yelkenRenk: '#1a1648',
    yelkenEmissive: 0x462098,
    bayrakRenk: 0x9c42ff,
    anaRenk: 0x9e3aff,
    ikinciRenk: 0x22ccff,
    cekirdekRenk: 0xf4ebff,
    abisDerinRenk: 0x1e0e58,
    konturGuc: 2.12,
    fresnelUs: 4.6,
    haleGuc: 0.13,
    damarGuc: 0.90,
    hayaletCam: true,
    camOpaklik: 0.72,
    mermiAna: 0x9c36ff,
    mermiCekirdek: 0xf6eeff,
    mermiIz: 0x26b8ff
  }
};

export function npcSuKesmeVeStilBagla(kok, stilCfg) {
  if (!kok) return;
  // Gemiye özel üst kesme düzlemi: batışta kor cephesiyle birlikte gerçek gövdeyi yukarıdan aşağı yutar
  if (!kok.userData.ustKesme) kok.userData.ustKesme = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5);
  const ustKesme = kok.userData.ustKesme;
  kok.traverse(o => {
    if (!o.isMesh || !o.material || o.userData?.sabitGolge) return;
    const yelken = o.userData?.rol === 'yelken' || o.userData?.rol === 'yelkenDuz' || o.userData?.rol === 'bayrak';
    const islem = (m) => {
      if (!m) return m;
      const km = m.userData?._ruhOzelMat ? m : m.clone();
      km.clippingPlanes = [SU_KESME_DUZLEMI, ustKesme];
      km.clipShadows = true;
      if (yelken && stilCfg.yelkenEmissive && km.emissive) {
        km.emissive.setHex(stilCfg.yelkenEmissive);
        km.emissiveIntensity = stilCfg.hayaletCam ? 0.62 : 0.38;
      }
      if (stilCfg.hayaletCam) {
        km.transparent = true;
        const bazOp = yelken ? (stilCfg.camOpaklik * 0.88) : stilCfg.camOpaklik;
        km.userData._bazOpaklik = bazOp;
        km.opacity = bazOp;
        km.depthWrite = true;
        if (!yelken && km.emissive) {
          km.emissive.setHex(stilCfg.anaRenk).multiplyScalar(0.22);
          km.emissiveIntensity = 0.85;
        }
      } else {
        km.userData._bazOpaklik = 1.0;
      }
      km.userData._ruhOzelMat = true;
      km.needsUpdate = true;
      return km;
    };
    o.material = Array.isArray(o.material) ? o.material.map(islem) : islem(o.material);
  });
}

function gemiGenelGorunurlukUygula(kok, carpan) {
  if (!kok) return;
  const eriyor = carpan < 0.995;
  kok.traverse(o => {
    if (!o.isMesh || !o.material || o.userData?.sabitGolge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      const baz = m.userData?._bazOpaklik ?? 1.0;
      if (eriyor || baz < 0.999) {
        m.transparent = true;
        m.opacity = Math.max(0, Math.min(1, baz * carpan));
      } else if (m.transparent && baz >= 0.999) {
        m.opacity = 1.0;
        m.transparent = false;
      }
    }
  });
}

const PARCA_MAX = 24;
const _birlesikCache = new Map();
const _sifirMat = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

const KONTUR_VERT_BIRLESIK = /* glsl */`
uniform mat4 uKokTers;
uniform mat4 uParcaW[${PARCA_MAX}];
uniform mat4 uParcaMV[${PARCA_MAX}];
attribute float aParca;
varying vec3 vQ;
varying vec3 vN;
varying vec3 vV;
varying vec3 vNL;
varying vec3 vW;
void main(){
  int i = int(aParca + 0.5);
  mat4 mW = uParcaW[i];
  vec4 w = mW * vec4(position, 1.0);
  vW = w.xyz;
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(mW) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * uParcaMV[i] * vec4(position, 1.0);
}`;

const KONTUR_VERT_TEK = /* glsl */`
uniform mat4 uKokTers;
varying vec3 vQ;
varying vec3 vN;
varying vec3 vV;
varying vec3 vNL;
varying vec3 vW;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Sinematik Uyanış Dalgalı + İçten Çatlamalı (Fracture) + Yukarıdan Aşağıya Korlaşarak Çözünmeli Kontur Shader'ı!
const KONTUR_FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uUzun, uMinY, uYuk;
uniform float uFresnelUs, uHaleGuc, uDamarGuc;
uniform float uHitSok, uIslak, uCozunme, uCatlakGuc, uUyanis, uGorunurluk;
uniform vec3 uAnaRenk, uIkinciRenk, uCekirdekRenk;
uniform vec3 uDelik;
varying vec3 vQ;
varying vec3 vN;
varying vec3 vV;
varying vec3 vNL;
varying vec3 vW;

void main(){
  if (vW.y < 0.02 || uGorunurluk <= 0.004) discard;
  float suUstu = smoothstep(0.02, 0.52, vW.y);

  float delikMaske = 1.0;
  if (uDelik.y > 0.1) {
    float dMes = length(vW.xz - uDelik.xz);
    delikMaske = 1.0 - smoothstep(uDelik.y * 0.80, uDelik.y * 1.18, dMes);
    if (delikMaske <= 0.004) discard;
  }

  vec3 q = vQ / max(0.001, uUzun) * 8.0;
  float yuk = clamp((vQ.y - uMinY) / max(0.001, uYuk), 0.0, 1.0);
  // Pruvadan (+x) kıça (-x) 0..1 ekseni
  float boyOran = clamp(vQ.x / max(0.001, uUzun) + 0.5, 0.0, 1.0);

  vec2 P = abs(vNL.x) > abs(vNL.z) ? q.zy : q.xy;
  vec4 g1 = texture2D(uGur, P * 0.14 + vec2(uZaman * 0.03, -uZaman * 0.055));
  vec4 g2 = texture2D(uGur, P * 0.34 - vec2(uZaman * 0.04, uZaman * 0.08));

  // SINEMATIK YÖNLÜ ÇÖZÜNME: Önce direk tepeleri ve pruva korlaşıp ruh küllerine dönüşür, en son omurga erir!
  float cozunmeKor = 0.0;
  if (uCozunme > 0.001) {
    float cephe = (1.0 - yuk) * 0.58 + (1.0 - boyOran) * 0.18 + g1.r * 0.28 + (g2.g - 0.5) * 0.08;
    float fark = cephe - uCozunme * 1.14;
    if (fark < 0.0) discard;
    // Çözünme sınırında parlak akkor ruh koru kuşağı!
    cozunmeKor = (1.0 - smoothstep(0.0, 0.11, fark)) * 3.1;
  }

  float ndv = abs(dot(normalize(vN), normalize(vV)));
  float jiletHat = pow(1.0 - ndv, uFresnelUs);
  float inceHale = pow(1.0 - ndv, 2.35) * uHaleGuc;

  vec3 nl = abs(normalize(vNL));
  float kupesteHat = smoothstep(0.38, 0.78, nl.y) * smoothstep(0.32, 0.74, max(nl.x, nl.z));

  float damarCizgi = (1.0 - smoothstep(0.0, 0.036, abs(g1.b - 0.5))) * (0.45 + 0.55 * smoothstep(0.35, 0.85, g2.r));
  float nabizDalga = 0.5 + 0.5 * sin(uZaman * 2.4 - vQ.x * 0.45 + g1.g * 2.5);
  float damar = damarCizgi * uDamarGuc * (0.45 + 0.75 * nabizDalga);

  // Batışın 1. Perdesinde gövdeyi içten saran yüksek gerilimli ruh çatlakları!
  float catlak = 0.0;
  if (uCatlakGuc > 0.005) {
    float c1 = 1.0 - smoothstep(0.0, 0.026, abs(g2.b - 0.5));
    float c2 = 1.0 - smoothstep(0.0, 0.022, abs(g1.g - 0.48));
    float tit = 0.6 + 0.4 * sin(uZaman * 24.0 + vQ.x * 2.2);
    catlak = (c1 * 1.4 + c2 * 0.9) * uCatlakGuc * tit * 1.85;
  }

  float islakCizgi = 0.0;
  if (uIslak > 0.01) {
    float akis = texture2D(uGur, vec2(P.x * 0.85, P.y * 0.22 + uZaman * 0.58)).g;
    islakCizgi = smoothstep(0.64, 0.94, akis) * uIslak * 0.92;
  }

  // Uyanış dalgası: Gemi abisten çıkarken pruvadan kıça doğru ışıklar kademeli uyanır (karanlık heybet!)
  float uyanisMaske = smoothstep(boyOran - 0.28, boyOran + 0.12, uUyanis);
  float uyanisCarpan = mix(0.22, 1.0, uyanisMaske);

  float renkFaz = clamp(0.5 + 0.5 * sin(uZaman * 0.85 + yuk * 2.4 - vQ.x * 0.22 + (g2.g - 0.5) * 1.3), 0.0, 1.0);
  vec3 baz = mix(uIkinciRenk, uAnaRenk, renkFaz);
  vec3 renk = mix(baz, uCekirdekRenk, clamp(jiletHat * 0.72 + uHitSok * 0.65 + cozunmeKor * 0.35 + catlak * 0.35, 0.0, 0.96));

  float sokDalga = uHitSok * (1.35 + 0.85 * sin(uZaman * 42.0 + vQ.x * 1.8));
  float suKesisimKor = (1.0 - smoothstep(0.0, 0.62, vW.y)) * (0.55 + uIslak * 1.25);

  float I = (jiletHat * 1.75 + inceHale + kupesteHat * 0.52 + damar + islakCizgi + suKesisimKor * 0.65) * uyanisCarpan
          + cozunmeKor + catlak;
  I *= (0.86 + 0.14 * sin(uZaman * 1.5 + vQ.z * 0.3)) + sokDalga;

  gl_FragColor = vec4(renk * I * uGuc * suUstu * delikMaske * uGorunurluk, 1.0);
}`;

const YELKEN_VERT = /* glsl */`
uniform float uSark, uHZaman, uNo;
varying vec2 vUv2;
varying vec3 vW;
void main(){
  vUv2 = uv;
  vec3 p = position;
  float alt = 1.0 - uv.y;
  p.x *= 1.0 - uSark * 0.55;
  p.y -= uSark * alt * alt * 0.9;
  p.x += sin(uHZaman * 5.3 + uv.y * 6.0 + uv.x * 9.0 + uNo * 2.1) * 0.14 * uSark * alt;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const YELKEN_FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uNo, uDamarGuc, uHitSok, uIslak, uCozunme, uCatlakGuc, uUyanis, uGorunurluk;
uniform vec3 uAnaRenk, uIkinciRenk, uCekirdekRenk;
uniform vec3 uDelik;
varying vec2 vUv2;
varying vec3 vW;

void main(){
  if (vW.y < 0.02 || uGorunurluk <= 0.004) discard;
  float suUstu = smoothstep(0.02, 0.55, vW.y);

  float delikMaske = 1.0;
  if (uDelik.y > 0.1) {
    float dMes = length(vW.xz - uDelik.xz);
    delikMaske = 1.0 - smoothstep(uDelik.y * 0.82, uDelik.y * 1.22, dMes);
    if (delikMaske <= 0.004) discard;
  }

  vec2 uv = vUv2;
  vec2 o = vec2(uNo * 0.31, uNo * 0.57);
  float f1 = texture2D(uGur, uv * 1.2 + o + vec2(uZaman * 0.025, -uZaman * 0.05)).r;
  float f2 = texture2D(uGur, uv * 2.4 + o - vec2(uZaman * 0.04, uZaman * 0.06)).b;

  float cozunmeKor = 0.0;
  if (uCozunme > 0.001) {
    float cephe = (1.0 - uv.y) * 0.62 + f1 * 0.38;
    float fark = cephe - uCozunme * 1.15;
    if (fark < 0.0) discard;
    cozunmeKor = (1.0 - smoothstep(0.0, 0.12, fark)) * 2.8;
  }

  float e = min(min(uv.x, 1.0 - uv.x), min(uv.y * 0.88, 1.0 - uv.y));
  float jiletKenar = 1.0 - smoothstep(0.0, 0.013, e);
  float inceAura = (1.0 - smoothstep(0.0, 0.042, e)) * 0.28;
  float kaburga = (1.0 - smoothstep(0.0, 0.010, abs(fract(uv.y * 4.0) - 0.5))) * (0.07 + 0.14 * uDamarGuc);
  float suIz = uIslak * smoothstep(0.68, 0.96, texture2D(uGur, vec2(uv.x * 5.5, uv.y * 0.7 + uZaman * 0.65)).b) * 0.68;
  float catlak = uCatlakGuc * (1.0 - smoothstep(0.0, 0.024, abs(f2 - 0.5))) * 1.9;

  float uyanisCarpan = mix(0.20, 1.0, smoothstep(0.15, 0.85, uUyanis));
  float renkFaz = clamp(0.5 + 0.5 * sin(uZaman * 0.8 + uv.x * 2.2 + uv.y * 1.9 + uNo), 0.0, 1.0);
  vec3 baz = mix(uIkinciRenk, uAnaRenk, renkFaz);
  vec3 renk = mix(baz, uCekirdekRenk, clamp(jiletKenar * 0.68 + uHitSok * 0.7 + cozunmeKor * 0.4, 0.0, 0.96));

  float I = ((jiletKenar * 1.65 + inceAura + kaburga + suIz) * uyanisCarpan + cozunmeKor + catlak) * (1.0 + uHitSok * 1.6);
  gl_FragColor = vec4(renk * I * uGuc * suUstu * delikMaske * uGorunurluk, 1.0);
}`;

const YELKEN_VERT_BIRLESIK = /* glsl */`
uniform float uSark, uHZaman;
attribute vec2 aYelkenMeta;
varying vec2 vUv2;
varying vec3 vW;
varying float vNo;
void main(){
  vUv2 = uv;
  vNo = aYelkenMeta.x;
  vec3 p = position;
  float alt = 1.0 - uv.y;
  float kokX = aYelkenMeta.y;
  p.x = kokX + (p.x - kokX) * (1.0 - uSark * 0.55);
  p.y -= uSark * alt * alt * 0.9;
  p.x += sin(uHZaman * 5.3 + uv.y * 6.0 + uv.x * 9.0 + aYelkenMeta.x * 2.1) * 0.14 * uSark * alt;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const YELKEN_FRAG_BIRLESIK = YELKEN_FRAG
  .replace('uniform float uZaman, uGuc, uNo,', 'uniform float uZaman, uGuc,')
  .replace('varying vec3 vW;', 'varying vec3 vW;\nvarying float vNo;')
  .replaceAll('uNo', 'vNo');

function birlesikGovdeGeometri(parcalar, ters, indeksli) {
  const anahtar = (indeksli ? 'rbi3:' : 'rbd3:') + parcalar.map(p => p.o.geometry.uuid + '@' + p.no).join(',');
  let g = _birlesikCache.get(anahtar);
  if (g) return g;
  let n = 0, ni = 0;
  for (const { o } of parcalar) {
    n += o.geometry.attributes.position.count;
    if (indeksli) ni += o.geometry.index.count;
  }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), par = new Float32Array(n);
  const idx = indeksli ? (n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null;
  const kure = new THREE.Box3(), _b = new THREE.Box3(), _r = new THREE.Matrix4();
  let j = 0, ji = 0;
  for (const { o, no } of parcalar) {
    const G = o.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index;
    const taban = j;
    for (let v = 0; v < P.count; v++, j++) {
      pos[j * 3] = P.getX(v); pos[j * 3 + 1] = P.getY(v); pos[j * 3 + 2] = P.getZ(v);
      nor[j * 3] = N ? N.getX(v) : 0; nor[j * 3 + 1] = N ? N.getY(v) : 1; nor[j * 3 + 2] = N ? N.getZ(v) : 0;
      par[j] = no;
    }
    if (indeksli) for (let k = 0; k < I.count; k++) idx[ji++] = I.getX(k) + taban;
    if (!G.boundingBox) G.computeBoundingBox();
    kure.union(_b.copy(G.boundingBox).applyMatrix4(_r.multiplyMatrices(ters, o.matrixWorld)));
  }
  g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aParca', new THREE.BufferAttribute(par, 1));
  if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.boundingSphere = kure.getBoundingSphere(new THREE.Sphere());
  g.boundingSphere.radius *= 1.4;
  _birlesikCache.set(anahtar, g);
  return g;
}

const gorunurMu = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const bayrakMi = o => o.userData?.rol === 'bayrak' || !!o.userData?.bayrak;
const yelkenMi = o => o.userData?.rol === 'yelken' || o.userData?.rol === 'yelkenDuz' || bayrakMi(o);
const kumasMi = o => o.userData?.rol === 'yelken' || o.userData?.rol === 'yelkenDuz';

export function ruhGemiKonturKur(S, stilCfg, secenek = {}) {
  const grup = new THREE.Group();
  grup.name = 'safRuhKontur';
  S.add(grup);

  const gur = ruhGurultuDokusuAl();
  const oyuncuModu = !!secenek.oyuncuModu;

  const U = {
    uGur: { value: gur },
    uKokTers: { value: new THREE.Matrix4() },
    uZaman: { value: 0 },
    uGuc: { value: oyuncuModu ? 0.92 : (stilCfg.konturGuc || 1.98) },
    uUzun: { value: 20 },
    uMinY: { value: 0 },
    uYuk: { value: 10 },
    uFresnelUs: { value: oyuncuModu ? 5.6 : (stilCfg.fresnelUs || 5.2) },
    uHaleGuc: { value: oyuncuModu ? 0.04 : (stilCfg.haleGuc ?? 0.08) },
    uDamarGuc: { value: oyuncuModu ? 0.0 : (stilCfg.damarGuc ?? 0.35) },
    uHitSok: { value: 0 },
    uIslak: { value: 0 },
    uCozunme: { value: 0 },
    uCatlakGuc: { value: 0 },
    uUyanis: { value: 1.0 },
    uGorunurluk: { value: 1.0 },
    uDelik: { value: new THREE.Vector3(0, 0, 0) },
    uAnaRenk: { value: new THREE.Color(oyuncuModu ? 0x2cb8ff : stilCfg.anaRenk) },
    uIkinciRenk: { value: new THREE.Color(oyuncuModu ? 0x1668e8 : stilCfg.ikinciRenk) },
    uCekirdekRenk: { value: new THREE.Color(oyuncuModu ? 0xd2f4ff : stilCfg.cekirdekRenk) }
  };

  const matTek = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: KONTUR_VERT_TEK,
    fragmentShader: KONTUR_FRAG,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2
  });

  const kabuklar = [];
  let birlesik = [];
  const yelkenler = [];
  let hedefKok = null;
  let parcaImza = '';
  let hitSok = 0;
  let islak = 0;
  let cozunme = 0;
  let catlakGuc = 0;

  const _kutu = new THREE.Box3(), _pKutu = new THREE.Box3(), _gec = new THREE.Matrix4();

  function temizle() {
    for (const k of kabuklar) grup.remove(k.m);
    for (const b of birlesik) { grup.remove(b.m); b.m.geometry?.dispose?.(); b.mat.dispose(); }
    for (const y of yelkenler) { grup.remove(y.m); y.mat.dispose(); }
    kabuklar.length = 0; birlesik.length = 0; yelkenler.length = 0;
    hedefKok = null; parcaImza = '';
  }

  function kur(kok) {
    temizle();
    hedefKok = kok;
    if (!oyuncuModu) npcSuKesmeVeStilBagla(kok, stilCfg);

    kok.updateWorldMatrix(true, true);
    U.uKokTers.value.copy(kok.matrixWorld).invert();
    _kutu.makeEmpty();
    const kovalar = [[], []];
    let yNo = 0;

    kok.traverse(o => {
      if (!o.isMesh || !o.geometry || o.userData?.sabitGolge || !gorunurMu(o)) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      _pKutu.copy(o.geometry.boundingBox).applyMatrix4(_gec.multiplyMatrices(U.uKokTers.value, o.matrixWorld));
      if (!yelkenMi(o)) _kutu.union(_pKutu);

      if (kumasMi(o) && o.geometry.attributes.uv) {
        const birlesikY = !!o.userData?.birlesikYelken && !!o.geometry.attributes?.aYelkenMeta;
        const yU = {
          uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc,
          uDamarGuc: U.uDamarGuc, uHitSok: U.uHitSok, uIslak: U.uIslak,
          uCozunme: U.uCozunme, uCatlakGuc: U.uCatlakGuc, uUyanis: U.uUyanis,
          uGorunurluk: U.uGorunurluk, uDelik: U.uDelik,
          uAnaRenk: U.uAnaRenk, uIkinciRenk: U.uIkinciRenk, uCekirdekRenk: U.uCekirdekRenk,
          uSark: o.material?.userData?.uSark || { value: 0 },
          uHZaman: o.material?.userData?.uZaman || U.uZaman,
          ...(birlesikY ? {} : { uNo: { value: yNo++ } })
        };
        const yMat = new THREE.ShaderMaterial({
          uniforms: yU,
          vertexShader: birlesikY ? YELKEN_VERT_BIRLESIK : YELKEN_VERT,
          fragmentShader: birlesikY ? YELKEN_FRAG_BIRLESIK : YELKEN_FRAG,
          blending: THREE.AdditiveBlending, transparent: true,
          depthWrite: false, depthTest: true, side: THREE.DoubleSide,
          polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2
        });
        const m = new THREE.Mesh(o.geometry, yMat);
        m.matrixAutoUpdate = false;
        m.renderOrder = 14;
        grup.add(m);
        yelkenler.push({ m, kaynak: o, mat: yMat });
        return;
      }
      if (yelkenMi(o)) return;
      kovalar[o.geometry.index ? 0 : 1].push(o);
    });

    for (let ind = 0; ind < 2; ind++) {
      const liste = kovalar[ind];
      for (let b = 0; b < liste.length; b += PARCA_MAX) {
        const dilim = liste.slice(b, b + PARCA_MAX);
        if (dilim.length === 1) {
          const m = new THREE.Mesh(dilim[0].geometry, matTek);
          m.matrixAutoUpdate = false;
          m.renderOrder = 14;
          grup.add(m);
          kabuklar.push({ m, kaynak: dilim[0] });
          continue;
        }
        const parcalar = dilim.map((o, no) => ({ o, no }));
        const pW = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
        const pMV = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
        const bMat = new THREE.ShaderMaterial({
          uniforms: { ...U, uParcaW: { value: pW }, uParcaMV: { value: pMV } },
          vertexShader: KONTUR_VERT_BIRLESIK, fragmentShader: KONTUR_FRAG,
          blending: THREE.AdditiveBlending, transparent: true,
          depthWrite: false, depthTest: true,
          polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2
        });
        const m = new THREE.Mesh(birlesikGovdeGeometri(parcalar, U.uKokTers.value, ind === 0), bMat);
        m.matrixAutoUpdate = false;
        m.renderOrder = 14;
        m.onBeforeRender = (_r, _s, kamera) => {
          const v = kamera.matrixWorldInverse;
          for (let i = 0; i < parcalar.length; i++) pMV[i].multiplyMatrices(v, pW[i]);
          for (let i = parcalar.length; i < PARCA_MAX; i++) pMV[i].copy(_sifirMat);
        };
        grup.add(m);
        birlesik.push({ m, mat: bMat, parcalar, pW });
      }
    }

    if (!_kutu.isEmpty()) {
      const boy = _kutu.getSize(_v1);
      U.uUzun.value = Math.max(boy.x, boy.z, 1);
      U.uMinY.value = _kutu.min.y;
      U.uYuk.value = Math.max(0.5, boy.y);
    }
    let say = 0;
    kok.traverse(o => { if (o.isMesh && !o.userData?.sabitGolge && gorunurMu(o)) say++; });
    parcaImza = kok.uuid + ':' + say;
  }

  return {
    grup,
    uniforms: U,
    temizle() { temizle(); matTek.dispose(); S.remove(grup); },
    hitTetikle(guc = 1.0) { hitSok = Math.min(1.6, Math.max(hitSok, guc)); },
    islakTetikle(sureGuc = 1.0) { islak = Math.max(islak, sureGuc); },
    cozunmeAyarla(v) { cozunme = Math.max(0, Math.min(1, v)); },
    catlakAyarla(v) { catlakGuc = Math.max(0, Math.min(1.5, v)); },
    uyanisAyarla(v) { U.uUyanis.value = Math.max(0, Math.min(1.3, v)); },
    gorunurlukAyarla(v) { U.uGorunurluk.value = Math.max(0, Math.min(1, v)); },
    delikMaskeAyarla(x, z, r) { U.uDelik.value.set(x, r, z); },
    guncelle(dt, t, kok, aktif = true) {
      if (!aktif || !kok || !kok.visible || U.uGorunurluk.value <= 0.004) {
        grup.visible = false;
        return;
      }
      let say = 0;
      kok.traverse(o => { if (o.isMesh && !o.userData?.sabitGolge && gorunurMu(o)) say++; });
      const imza = kok.uuid + ':' + say;
      if (kok !== hedefKok || imza !== parcaImza) kur(kok);

      hitSok = Math.max(0, hitSok - dt * 4.6);
      islak = Math.max(0, islak - dt * 0.28);

      U.uZaman.value = t;
      U.uHitSok.value = hitSok;
      U.uIslak.value = islak;
      U.uCozunme.value = cozunme;
      U.uCatlakGuc.value = catlakGuc;

      kok.updateWorldMatrix(true, true);
      U.uKokTers.value.copy(kok.matrixWorld).invert();

      for (const k of kabuklar) {
        k.m.visible = gorunurMu(k.kaynak);
        if (k.m.visible) {
          k.m.matrix.copy(k.kaynak.matrixWorld);
          k.m.matrixWorld.copy(k.kaynak.matrixWorld);
        }
      }
      for (const b of birlesik) {
        b.m.matrix.copy(kok.matrixWorld);
        b.m.matrixWorld.copy(kok.matrixWorld);
        for (let i = 0; i < b.parcalar.length; i++) {
          const o = b.parcalar[i].o;
          b.pW[i].copy(gorunurMu(o) ? o.matrixWorld : _sifirMat);
        }
      }
      for (const y of yelkenler) {
        y.m.visible = gorunurMu(y.kaynak);
        if (y.m.visible) {
          y.m.matrix.copy(y.kaynak.matrixWorld);
          y.m.matrixWorld.copy(y.kaynak.matrixWorld);
        }
      }
      grup.visible = true;
    }
  };
}

// Gerçek 3B Aşağı Çöken Maelstrom / Abis Uçurum Hunisi Geometrisi (55° kamerada gerçek perspektif derinlik verir!)
let _ortakUcurumGeo = null;
function abisUcurumGeometriAl() {
  if (_ortakUcurumGeo) return _ortakUcurumGeo;
  const SEG_ACI = 48, SEG_R = 20;
  const DIS_R = 28.0;
  const pos = [], uvArr = [], idx = [];
  for (let ir = 0; ir <= SEG_R; ir++) {
    const vr = ir / SEG_R; // 0 = merkez en derin dip, 1 = dış deniz yüzeyi
    const r = vr * DIS_R;
    // Merkezde -14m aşağı inen gerçek 3D uçurum hunisi, dışta (vr > 0.65) y=0.05 deniz yüzeyine teğet kavuşur
    const kuyu = Math.pow(Math.max(0, 1.0 - vr / 0.68), 1.85);
    const y = 0.05 - kuyu * 14.0;
    for (let ia = 0; ia <= SEG_ACI; ia++) {
      const u = ia / SEG_ACI;
      const a = u * Math.PI * 2;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uvArr.push(u, vr);
    }
  }
  const st = SEG_ACI + 1;
  for (let ir = 0; ir < SEG_R; ir++) {
    for (let ia = 0; ia < SEG_ACI; ia++) {
      const a = ir * st + ia, b = a + st;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  _ortakUcurumGeo = g;
  return g;
}

// Yarı-saydam sürünen gece sisi için yumuşak dairesel bulut dokusu
let _ortakSisDoku = null;
function geceSisDokusuAl() {
  if (_ortakSisDoku) return _ortakSisDoku;
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(N / 2, N / 2, 1, N / 2, N / 2, N / 2);
  grd.addColorStop(0.0, 'rgba(255,255,255,0.68)');
  grd.addColorStop(0.45, 'rgba(200,210,255,0.30)');
  grd.addColorStop(0.78, 'rgba(130,145,230,0.08)');
  grd.addColorStop(1.0, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  _ortakSisDoku = t;
  return t;
}

// =============================================================================
// 2. KORKU SALAN 3D ABİS UÇURUMU & EPİK SİNEMATİK SEKANS YÖNETMENİ
// =============================================================================
export function ruhSavasVeCikisKur(S, stilCfg, ses = null) {
  const gur = ruhGurultuDokusuAl();
  const anaCol = new THREE.Color(stilCfg.mermiAna || stilCfg.anaRenk);
  const cekCol = new THREE.Color(stilCfg.mermiCekirdek || 0xffffff);
  const izCol = new THREE.Color(stilCfg.mermiIz || stilCfg.ikinciRenk);
  const derinCol = new THREE.Color(stilCfg.abisDerinRenk || 0x1a0846);

  // ---------------------------------------------------------------------------
  // A) KORKU SALAN 3D DERİNLİKLİ ABİS UÇURUMU (Parlak çizgi film halkası DEĞİL!
  //    Denizin ışığını emen zifiri mürekkep karanlığı, kırık yırtık uçurum kenarları,
  //    3 boyutlu çöken su duvarları ve derinden vuran uğursuz ikili kalp nabzı!)
  // ---------------------------------------------------------------------------
  const DELIK_TAM_R = 18.0;
  const ucurumU = {
    uGur: { value: gur },
    uZaman: { value: 0 },
    uAciklik: { value: 0 },      // 0..1 uçurumun yarılma genişliği
    uKararti: { value: 0 },      // 0..1 önce denizi yutan geniş mürekkep karartısı
    uDerinNabiz: { value: 0 },   // Suyun 30m altından vuran tehditkâr kalp/enerji nabzı
    uYon: { value: 1 },
    uAna: { value: anaCol },
    uIki: { value: izCol },
    uDerin: { value: derinCol },
    uCek: { value: cekCol }
  };
  const ucurumMesh = new THREE.Mesh(abisUcurumGeometriAl(), new THREE.ShaderMaterial({
    uniforms: ucurumU,
    transparent: true,
    depthWrite: false,
    depthTest: false, // Deniz düzleminin (y=0) altında kalan -14m 3D huni derinliği kameradan tam görünsün!
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    vertexShader: /* glsl */`
      uniform sampler2D uGur;
      uniform float uZaman, uAciklik, uYon;
      varying vec2 vUv;
      varying float vDerinlik;
      void main(){
        vUv = uv;
        vec3 p = position;
        // Organik, yırtılmış/parçalı uçurum ağzı deformasyonu (kusursuz simetrik daire olmasın, korkutucu doğal yarık olsun!)
        float aci = uv.x * 6.2831853;
        float vr = uv.y;
        vec4 g = texture2D(uGur, vec2(uv.x * 2.0 + uZaman * 0.04 * uYon, vr * 1.5 - uZaman * 0.08));
        float yirtik = 0.84 + 0.30 * g.r + 0.14 * sin(aci * 3.0 + uZaman * 0.7) + 0.09 * cos(aci * 5.0 - uZaman * 1.1);
        float olcekR = mix(0.18, 1.0, uAciklik) * yirtik;
        p.xz *= olcekR;
        p.y *= uAciklik * uAciklik;
        vDerinlik = clamp(-p.y / 14.0, 0.0, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uGur;
      uniform float uZaman, uAciklik, uKararti, uDerinNabiz, uYon;
      uniform vec3 uAna, uIki, uDerin, uCek;
      varying vec2 vUv;
      varying float vDerinlik;
      void main(){
        if (uKararti <= 0.004 && uAciklik <= 0.004) discard;
        float vr = vUv.y; // 0 = en dip merkez, 1 = dış kenar
        float aci = vUv.x * 6.2831853;

        // 3D uçurum duvarından aşağıya çekilen ağır karanlık su katmanları
        float burgu = aci + (1.0 - vr) * 3.4 * uYon - uZaman * 1.35 * uYon;
        vec2 akisUv = vec2(burgu * 0.3183, vr * 2.2 + uZaman * 0.36 * uYon);
        vec4 g1 = texture2D(uGur, akisUv);
        vec4 g2 = texture2D(uGur, vec2(burgu * 0.6366 - uZaman * 0.09, vr * 3.8 + uZaman * 0.55 * uYon));

        float bozVr = vr + (g1.r - 0.5) * 0.11 + (g2.g - 0.5) * 0.07;

        // 1) Denizin ışığını emen geniş zifiri mürekkep gölgesi (korku atmosferi!)
        float disGolge = (1.0 - smoothstep(0.32, 0.98, bozVr)) * uKararti;

        // 2) Dipsiz uçurum boşluğu (merkez tamamen zifiri hiçlik: #010105)
        float ucurumIc = (1.0 - smoothstep(0.28, 0.64, bozVr)) * smoothstep(0.05, 0.45, uAciklik);

        // 3) Uçurumun 3D şelale duvarlarındaki karanlık, keskin şimşek-damar çatakları (neon halka değil, yırtık enerji yarıkları!)
        float duvarBolge = smoothstep(0.16, 0.46, bozVr) * (1.0 - smoothstep(0.50, 0.80, bozVr));
        float damar1 = (1.0 - smoothstep(0.0, 0.055, abs(g1.b - 0.5))) * smoothstep(0.35, 0.88, g2.r);
        float selaleCizgi = smoothstep(0.52, 0.94, g2.b) * 0.55;
        float duvarIsik = duvarBolge * (damar1 * 1.55 + selaleCizgi * 0.65) * uAciklik;

        // 4) Suyun 30m altından, tam uçurumun dibinden vuran uğursuz kalp nabzı (gemi çıkmadan hemen önce!)
        float dipParlama = (1.0 - smoothstep(0.0, 0.42, bozVr)) * uDerinNabiz * (0.55 + 0.75 * g1.g);

        vec3 karanlikSu = vec3(0.003, 0.004, 0.012);
        vec3 damarRenk = mix(uDerin, mix(uIki, uAna, g1.g), 0.72);
        vec3 ren = karanlikSu;
        ren += damarRenk * duvarIsik * 0.95;
        ren += mix(uDerin, uAna, 0.55) * dipParlama * 1.35;
        ren += uCek * duvarBolge * pow(damar1, 3.0) * 0.65 * uAciklik;

        float alfa = clamp(disGolge * 0.88 + ucurumIc * 0.98 + duvarIsik * 0.55, 0.0, 0.98);
        alfa *= 1.0 - smoothstep(0.82, 1.0, vr);
        gl_FragColor = vec4(ren, alfa);
      }`
  }));
  ucurumMesh.visible = false;
  ucurumMesh.renderOrder = 2; // Denizin üstünde, geminin (14) altında!
  S.add(ucurumMesh);

  // ---------------------------------------------------------------------------
  // B) SÜRÜNEN ALÇAK HAYALET SİSİ & UÇURUM BUĞUSU (Karanlık gizem atmosferi — 36 adet, 1 Draw Call)
  // ---------------------------------------------------------------------------
  const SIS_MAX = 36;
  const sisGeo = new THREE.PlaneGeometry(1, 1);
  sisGeo.rotateX(-Math.PI / 2);
  const sisMat = new THREE.MeshBasicMaterial({
    map: geceSisDokusuAl(),
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    opacity: 1
  });
  const sisIM = new THREE.InstancedMesh(sisGeo, sisMat, SIS_MAX);
  sisIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sisIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(SIS_MAX * 3), 3);
  sisIM.frustumCulled = false;
  sisIM.renderOrder = 13;
  S.add(sisIM);

  const sisHavuz = Array.from({ length: SIS_MAX }, () => ({
    aktif: false, x: 0, y: 0.4, z: 0, vx: 0, vy: 0, vz: 0, r0: 6, r1: 18, t: 0, omur: 3, aci: 0, don: 0, parlak: 0.2
  }));
  let sisImlec = 0;

  function sisEkle(x, y, z, vx, vy, vz, r0, r1, omur, parlak = 0.22) {
    const s = sisHavuz[sisImlec];
    sisImlec = (sisImlec + 1) % SIS_MAX;
    s.aktif = true;
    s.x = x; s.y = y; s.z = z;
    s.vx = vx; s.vy = vy; s.vz = vz;
    s.r0 = r0; s.r1 = r1; s.t = 0; s.omur = omur;
    s.aci = Math.random() * 6.28;
    s.don = (Math.random() - 0.5) * 0.45;
    s.parlak = parlak;
  }

  // ---------------------------------------------------------------------------
  // C) SU YÜZEYİ AĞIR ŞOK DALGALARI (Zero-GC, 28 adet)
  // ---------------------------------------------------------------------------
  const HALKA_MAX = 28;
  const halkaGeo = new THREE.PlaneGeometry(2, 2);
  halkaGeo.rotateX(-Math.PI / 2);
  const halkaMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aYas;
      attribute vec3 aRenk;
      varying vec2 vUv;
      varying float vYas;
      varying vec3 vRenk;
      void main(){
        vUv = uv; vYas = aYas; vRenk = aRenk;
        gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying float vYas;
      varying vec3 vRenk;
      void main(){
        float r = length(vUv - 0.5) * 2.0;
        if (r > 1.02) discard;
        float kalin = mix(0.20, 0.045, vYas);
        float cember = 1.0 - smoothstep(0.0, kalin, abs(r - (0.32 + vYas * 0.64)));
        float a = cember * pow(1.0 - vYas, 1.35);
        gl_FragColor = vec4(vRenk * a * 1.65, 1.0);
      }`
  });
  const halkaIM = new THREE.InstancedMesh(halkaGeo, halkaMat, HALKA_MAX);
  halkaIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  halkaIM.frustumCulled = false;
  halkaIM.renderOrder = 5;
  const halkaYasAttr = new THREE.InstancedBufferAttribute(new Float32Array(HALKA_MAX), 1);
  const halkaRenkAttr = new THREE.InstancedBufferAttribute(new Float32Array(HALKA_MAX * 3), 3);
  halkaGeo.setAttribute('aYas', halkaYasAttr);
  halkaGeo.setAttribute('aRenk', halkaRenkAttr);
  S.add(halkaIM);

  const halkalar = Array.from({ length: HALKA_MAX }, () => ({ aktif: false, x: 0, y: 0.09, z: 0, r0: 1, r1: 12, t: 0, omur: 1, r: 0.4, g: 0.2, b: 1 }));
  function halkaEkle(x, z, r0, r1, omur, hexRenk, y = 0.09) {
    for (let i = 0; i < HALKA_MAX; i++) {
      const h = halkalar[i];
      if (!h.aktif) {
        _col.setHex(hexRenk);
        h.aktif = true; h.x = x; h.y = y; h.z = z; h.r0 = r0; h.r1 = r1; h.t = 0; h.omur = omur;
        h.r = _col.r; h.g = _col.g; h.b = _col.b;
        return;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // D) PARÇACIK & SARMAL RUH NEHRİ HAVUZU (680 parçacık, 1 Draw Call, Rüzgâr Kıvrımlı!)
  // ---------------------------------------------------------------------------
  const PAR_MAX = 1200;
  const parGeo = new THREE.OctahedronGeometry(0.5, 0);
  const parMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aAlfa;
      attribute vec3 aRenk;
      varying float vAlfa;
      varying vec3 vRenk;
      varying vec3 vN;
      void main(){
        vAlfa = aAlfa; vRenk = aRenk;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying float vAlfa;
      varying vec3 vRenk;
      varying vec3 vN;
      void main(){
        float kenar = 0.58 + 0.42 * abs(vN.y);
        gl_FragColor = vec4(vRenk * kenar * vAlfa * 1.45, 1.0);
      }`
  });
  const parIM = new THREE.InstancedMesh(parGeo, parMat, PAR_MAX);
  parIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  parIM.frustumCulled = false;
  parIM.renderOrder = 15;
  const parAlfaAttr = new THREE.InstancedBufferAttribute(new Float32Array(PAR_MAX), 1);
  const parRenkAttr = new THREE.InstancedBufferAttribute(new Float32Array(PAR_MAX * 3), 3);
  parGeo.setAttribute('aAlfa', parAlfaAttr);
  parGeo.setAttribute('aRenk', parRenkAttr);
  S.add(parIM);

  const parHavuz = Array.from({ length: PAR_MAX }, () => ({
    aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
    grav: 18, sx: 1, sy: 1, sz: 1, t: 0, omur: 1, r: 0.5, g: 0.2, b: 1,
    donHiz: 0, aci: 0, suKes: false, sarmalGuc: 0, faz: 0
  }));
  let parImlec = 0;

  function parEkle(x, y, z, vx, vy, vz, sx, sy, sz, omur, grav, hexRenk, donHiz = 0, suKes = false, sarmalGuc = 0) {
    const p = parHavuz[parImlec];
    parImlec = (parImlec + 1) % PAR_MAX;
    _col.setHex(hexRenk);
    p.aktif = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.sx = sx; p.sy = sy; p.sz = sz;
    p.t = 0; p.omur = omur; p.grav = grav;
    p.r = _col.r; p.g = _col.g; p.b = _col.b;
    p.donHiz = donHiz; p.aci = Math.random() * 6.28; p.suKes = suKes;
    p.sarmalGuc = sarmalGuc; p.faz = Math.random() * 6.28;
  }

  // ---------------------------------------------------------------------------
  // E) RUH KÜRESİ GÜLLELERİ + DİKEY IŞIK/KRİTİK SÜTUNU + 3D RUH KRİSTALİ
  // ---------------------------------------------------------------------------
  const MERMI_MAX = 32;
  const mermiGeo = new THREE.SphereGeometry(0.96, 12, 10);
  const mermiIM = new THREE.InstancedMesh(mermiGeo, new THREE.MeshBasicMaterial({ color: cekCol, toneMapped: false }), MERMI_MAX);
  mermiIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mermiIM.frustumCulled = false;
  mermiIM.renderOrder = 16;
  S.add(mermiIM);

  const haleGeo = new THREE.SphereGeometry(2.35, 12, 10);
  const haleU = { uZaman: { value: 0 }, uRenk: { value: anaCol } };
  const mermiHaleIM = new THREE.InstancedMesh(haleGeo, new THREE.ShaderMaterial({
    uniforms: haleU,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uZaman;
      varying float vI;
      void main(){
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vec3 n = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vec3 v = normalize(cameraPosition - w.xyz);
        float ic = max(0.0, dot(n, v));
        float titresim = 0.78 + 0.22 * sin(position.y * 8.0 - uZaman * 22.0 + instanceMatrix[3].x);
        vI = pow(ic, 1.15) * titresim;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform vec3 uRenk;
      varying float vI;
      void main(){ gl_FragColor = vec4(uRenk * vI * 2.45, 1.0); }`
  }), MERMI_MAX);
  mermiHaleIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mermiHaleIM.frustumCulled = false;
  mermiHaleIM.renderOrder = 16;
  S.add(mermiHaleIM);

  const mermiler = Array.from({ length: MERMI_MAX }, () => ({
    aktif: false, x: 0, y: 0, z: 0, x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0,
    t: 0, sure: 0.7, tepe: 4.5, kritik: false, iska: false, hedef: null, izSayac: 0
  }));

  const sutunGeo = new THREE.CylinderGeometry(0.85, 3.8, 32, 16, 1, true);
  sutunGeo.translate(0, 16, 0);
  const sutunlar = Array.from({ length: 4 }, () => {
    const u = { uAlfa: { value: 0 }, uAna: { value: anaCol }, uCek: { value: cekCol } };
    const m = new THREE.Mesh(sutunGeo, new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uAlfa; uniform vec3 uAna, uCek; varying vec2 vUv;
        void main(){
          float dikey = pow(1.0 - vUv.y, 1.55) * smoothstep(0.0, 0.08, vUv.y);
          float merkez = 0.55 + 0.45 * sin(vUv.x * 18.8495);
          vec3 c = mix(uAna, uCek, pow(1.0 - vUv.y, 2.2) * 0.75);
          gl_FragColor = vec4(c * dikey * merkez * uAlfa * 1.9, 1.0);
        }`
    }));
    m.visible = false;
    m.renderOrder = 17;
    S.add(m);
    return { mesh: m, u, t: 0, omur: 1.0, aktif: false };
  });

  const kristalGrup = new THREE.Group();
  const krMat = new THREE.MeshStandardMaterial({
    color: 0x3b1288, emissive: stilCfg.anaRenk, emissiveIntensity: 1.65, roughness: 0.14, metalness: 0.38
  });
  const krParcaGeo = new THREE.ConeGeometry(0.75, 2.4, 6);
  krParcaGeo.translate(0, 1.0, 0);
  for (const k of [
    { x: 0, z: 0, s: [1.05, 3.0, 1.05], rx: 0.05, rz: -0.04 },
    { x: 0.82, z: 0.38, s: [0.68, 2.05, 0.68], rx: 0.24, rz: -0.34 },
    { x: -0.74, z: 0.28, s: [0.64, 1.85, 0.64], rx: -0.22, rz: 0.36 },
    { x: 0.16, z: -0.78, s: [0.58, 1.65, 0.58], rx: -0.34, rz: -0.10 }
  ]) {
    const cm = new THREE.Mesh(krParcaGeo, krMat);
    cm.position.set(k.x, 0, k.z);
    cm.scale.set(k.s[0], k.s[1], k.s[2]);
    cm.rotation.set(k.rx, 0, k.rz);
    kristalGrup.add(cm);
  }
  kristalGrup.visible = false;
  S.add(kristalGrup);
  let kristalDurum = { aktif: false, t: 0, x: 0, z: 0 };

  // ---------------------------------------------------------------------------
  // F) HOLLYWOOD SİNEMATİK SEKANS DURUMU (Kamera Sarsıntısı & Ortam Karartma Çıkışlı!)
  // ---------------------------------------------------------------------------
  const sekans = {
    mod: 'kayip', // 'kayip' | 'cikis' | 'yuzey' | 'dalis' | 'batis'
    t: 0,
    delikX: 0, delikZ: 0,
    basX: 0, basZ: 0,
    hedefX: 0, hedefZ: 0,
    yon: 0,
    slamOldu: false,
    nabiz1Oldu: false,
    nabiz2Oldu: false,
    kapanisHalkaOldu: false,
    kristalCikti: false,
    ekY: -35,
    ekPitch: 0,
    ekRoll: 0,
    olcekCarpan: 1.0,
    gorunurluk: 0.0,
    ortamKarartma: 0.0, // 0..1 sahne ışığını gerilim anında kısar!
    kameraSarsinti: 0.0,
    serenSayac: 0,
    sisSayac: 0
  };

  function serenSelalesiUret(gemiDurum, olcek, yogunluk = 1) {
    const c = Math.cos(gemiDurum.h), sn = Math.sin(gemiDurum.h);
    const adet = Math.round(9 * yogunluk);
    for (let i = 0; i < adet; i++) {
      const boyPay = (Math.random() - 0.42) * 18.5 * olcek;
      const yanPay = (Math.random() - 0.5) * 7.0 * olcek;
      const yuk = (2.2 + Math.random() * 12.2) * olcek;
      if (yuk + sekans.ekY < 0.4) continue;
      const wx = gemiDurum.x + c * boyPay + sn * yanPay;
      const wz = gemiDurum.z - sn * boyPay + c * yanPay;
      parEkle(
        wx, yuk + sekans.ekY, wz,
        (Math.random() - 0.5) * 0.9, -3.6 - Math.random() * 4.2, (Math.random() - 0.5) * 0.9,
        0.22, 2.35 + Math.random() * 1.4, 0.22,
        0.65 + Math.random() * 0.35, 14.5,
        Math.random() > 0.35 ? stilCfg.cekirdekRenk : stilCfg.ikinciRenk,
        0, true, 0
      );
    }
  }

  function ucurumSuDuvariUret(dx, dz, yaricap, siddet = 1) {
    const adet = Math.round(13 * siddet);
    for (let i = 0; i < adet; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = yaricap * (0.42 + Math.random() * 0.45);
      const wx = dx + Math.cos(a) * r;
      const wz = dz + Math.sin(a) * r;
      const disHiz = (2.8 + Math.random() * 5.2) * siddet;
      parEkle(
        wx, 0.25 + Math.random() * 0.8, wz,
        Math.cos(a) * disHiz,
        5.5 + Math.random() * 8.2 * siddet,
        Math.sin(a) * disHiz,
        0.78 + Math.random() * 0.65, 1.85 + Math.random() * 1.6, 0.78,
        0.78 + Math.random() * 0.42, 16.5,
        i % 4 === 0 ? stilCfg.cekirdekRenk : (i % 2 === 0 ? stilCfg.abisDerinRenk || stilCfg.anaRenk : stilCfg.ikinciRenk),
        2.2, true, 0
      );
    }
  }

  function ucurumGeceSisiYay(dx, dz, yayilim = 1.0, yukHiz = 0.8) {
    const a = Math.random() * Math.PI * 2;
    const r = (3 + Math.random() * 12) * yayilim;
    sisEkle(
      dx + Math.cos(a) * r,
      0.35 + Math.random() * 0.8,
      dz + Math.sin(a) * r,
      Math.cos(a) * (1.4 + Math.random() * 2.2),
      yukHiz * (0.3 + Math.random() * 0.6),
      Math.sin(a) * (1.4 + Math.random() * 2.2),
      9 + Math.random() * 6,
      24 + Math.random() * 12,
      2.6 + Math.random() * 1.2,
      0.26
    );
  }

  // ===========================================================================
  // 1) AKSİYON: KORKU SALAN ABİS UYANIŞI & ÇIKIŞ (~6.8 Saniye Epik Gerilim!)
  // ===========================================================================
  function ucanHollandaliCikisBaslat(npc, kontur) {
    if (npc.mesh.userData.ustKesme) npc.mesh.userData.ustKesme.constant = 1e5;
    kristalDurum.aktif = false;
    kristalGrup.visible = false;
    kontur.cozunmeAyarla(0);
    kontur.catlakAyarla(0);
    kontur.uyanisAyarla(0.0);

    // EN BAŞTA GEMİ %100 YOK!
    npc.mesh.visible = false;
    kontur.gorunurlukAyarla(0);
    gemiGenelGorunurlukUygula(npc.mesh, 1.0);

    sekans.mod = 'cikis';
    sekans.t = 0;
    sekans.slamOldu = false;
    sekans.nabiz1Oldu = false;
    sekans.nabiz2Oldu = false;
    sekans.yon = npc.hedefH;
    const c = Math.cos(sekans.yon), sn = Math.sin(sekans.yon);

    sekans.hedefX = npc.evX;
    sekans.hedefZ = npc.evZ;
    sekans.delikX = npc.evX - c * 4.5;
    sekans.delikZ = npc.evZ + sn * 4.5;
    sekans.basX = sekans.delikX - c * 5.5;
    sekans.basZ = sekans.delikZ + sn * 5.5;

    npc.durum.x = sekans.basX;
    npc.durum.z = sekans.basZ;
    npc.durum.h = sekans.yon;
    sekans.ekY = -34.0;
    sekans.ekPitch = 0.46;
    sekans.ekRoll = 0.13;
    sekans.olcekCarpan = 0.56;
    sekans.gorunurluk = 0.0;

    ucurumMesh.visible = true;
    ucurumMesh.position.set(sekans.delikX, 0.04, sekans.delikZ);
    ucurumU.uAciklik.value = 0.0;
    ucurumU.uKararti.value = 0.01;
    ucurumU.uDerinNabiz.value = 0.0;
    ucurumU.uYon.value = 1.0;
  }

  // ===========================================================================
  // 2) AKSİYON: AĞIR & HİPNOTİK DENİZE DALIŞ (~6.4 Saniye Sinematik Veda!)
  // ===========================================================================
  function suyaDalKaybolBaslat(npc, kontur) {
    if (npc.mesh.userData.ustKesme) npc.mesh.userData.ustKesme.constant = 1e5;
    if (sekans.mod === 'kayip' || !npc.mesh.visible) {
      npc.durum.x = npc.evX;
      npc.durum.z = npc.evZ;
      npc.durum.h = npc.hedefH;
      npc.mesh.visible = true;
      sekans.ekY = 0;
      sekans.olcekCarpan = 1.0;
    }
    kristalDurum.aktif = false;
    kristalGrup.visible = false;
    kontur.cozunmeAyarla(0);
    kontur.catlakAyarla(0);
    kontur.uyanisAyarla(1.2);
    kontur.gorunurlukAyarla(1);
    gemiGenelGorunurlukUygula(npc.mesh, 1.0);

    sekans.mod = 'dalis';
    sekans.t = 0;
    sekans.kapanisHalkaOldu = false;
    sekans.basX = npc.durum.x;
    sekans.basZ = npc.durum.z;
    sekans.yon = npc.durum.h;
    const c = Math.cos(sekans.yon), sn = Math.sin(sekans.yon);

    sekans.delikX = sekans.basX + c * 16.5;
    sekans.delikZ = sekans.basZ - sn * 16.5;
    sekans.ekY = 0;
    sekans.ekPitch = 0;
    sekans.ekRoll = 0;
    sekans.olcekCarpan = 1.0;
    sekans.gorunurluk = 1.0;

    ucurumMesh.visible = true;
    ucurumMesh.position.set(sekans.delikX, 0.04, sekans.delikZ);
    ucurumU.uAciklik.value = 0.0;
    ucurumU.uKararti.value = 0.01;
    ucurumU.uDerinNabiz.value = 0.0;
    ucurumU.uYon.value = -1.0;
  }

  // ===========================================================================
  // 3) AKSİYON: EPİK AĞITLA ÇÖZÜNEREK BATIŞ (~7.2 Saniye Ruh Nehri!)
  // ===========================================================================
  function ruhBatisBaslat(npc, kontur, onKristalYazi = null) {
    if (npc.mesh.userData.ustKesme) npc.mesh.userData.ustKesme.constant = 1e5;
    if (sekans.mod === 'kayip' || !npc.mesh.visible) {
      npc.durum.x = npc.evX;
      npc.durum.z = npc.evZ;
      npc.durum.h = npc.hedefH;
      npc.mesh.visible = true;
      sekans.ekY = 0;
      sekans.olcekCarpan = 1.0;
      kontur.gorunurlukAyarla(1);
      gemiGenelGorunurlukUygula(npc.mesh, 1.0);
    }
    ucurumMesh.visible = false;
    kontur.delikMaskeAyarla(0, 0, 0);
    kontur.cozunmeAyarla(0);
    kontur.catlakAyarla(0);
    kontur.uyanisAyarla(1.2);

    sekans.mod = 'batis';
    sekans.t = 0;
    sekans.nabiz1Oldu = false;
    sekans.nabiz2Oldu = false;
    sekans.kristalCikti = false;
    sekans.basX = npc.durum.x;
    sekans.basZ = npc.durum.z;
    sekans.onKristalRef = onKristalYazi;

    // İlk ölümcül darbe şoku!
    kontur.hitTetikle(1.4);
    sekans.kameraSarsinti = 0.45;
    halkaEkle(npc.durum.x, npc.durum.z, 2.0, 22.0, 1.8, stilCfg.anaRenk);
    if (ses) ses.batma?.();
  }

  // 4) AKSİYON: RUH SALVOSU
  const atisKuyruk = [];
  function tekTopAtesle(em) {
    const { atan, hedef, hedefKontur, sg, k, gulleSayisi, zorlaKritik, onHasarYazi } = em;
    if (!atan.mesh.visible) return;
    const c = Math.cos(atan.durum.h), sn = Math.sin(atan.durum.h);
    const bulundu = namluUcuIndeks(atan.mesh, atan.durum, sg, k, gulleSayisi, _v1);
    if (!bulundu) {
      const pay = ((k / (gulleSayisi - 1)) - 0.5) * 14;
      _v1.set(atan.durum.x + c * pay + sn * sg * 3.2, 2.2, atan.durum.z - sn * pay + c * sg * 3.2);
    }
    for (let p = 0; p < 7; p++) {
      parEkle(
        _v1.x, _v1.y, _v1.z,
        sn * sg * (6 + Math.random() * 7) + (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.25) * 3.5,
        c * sg * (6 + Math.random() * 7) + (Math.random() - 0.5) * 3.5,
        0.68, 0.68, 0.68, 0.30 + Math.random() * 0.16, 2.0,
        p < 3 ? stilCfg.mermiCekirdek : stilCfg.mermiAna
      );
    }
    if (k === 0 || k === 3 || k === 6) {
      halkaEkle(_v1.x + sn * sg * 1.6, _v1.z + c * sg * 1.6, 1.0, 8.2, 0.45, stilCfg.mermiAna, Math.max(0.18, _v1.y * 0.3));
      if (ses && k === 0) ses.top?.();
    }
    const iskaMi = (k === gulleSayisi - 2);
    const kritikMi = !iskaMi && (zorlaKritik ? (k === 1 || k === 3 || k === 5) : (k === 3));
    const hc = Math.cos(hedef.durum.h), hsn = Math.sin(hedef.durum.h);
    const hedefPay = ((k / (gulleSayisi - 1)) - 0.5) * 14.5;
    let hx = hedef.durum.x + hc * hedefPay + (Math.random() - 0.5) * 1.6;
    let hz = hedef.durum.z - hsn * hedefPay + (Math.random() - 0.5) * 1.6;
    let hy = 1.9 + Math.random() * 1.4;
    if (iskaMi) {
      hx = (atan.durum.x + hedef.durum.x) * 0.52 + (Math.random() - 0.5) * 5;
      hz = (atan.durum.z + hedef.durum.z) * 0.52 + (Math.random() - 0.5) * 5;
      hy = 0.05;
    }
    for (let mi = 0; mi < MERMI_MAX; mi++) {
      const m = mermiler[mi];
      if (!m.aktif) {
        m.aktif = true;
        m.x0 = m.x = _v1.x; m.y0 = m.y = _v1.y; m.z0 = m.z = _v1.z;
        m.x1 = hx; m.y1 = hy; m.z1 = hz;
        m.t = 0;
        m.sure = iskaMi ? 0.54 : (0.64 + Math.random() * 0.10);
        m.tepe = iskaMi ? 3.8 : (5.2 + Math.random() * 1.4);
        m.kritik = kritikMi;
        m.iska = iskaMi;
        m.hedef = hedef;
        m.hedefKontur = hedefKontur;
        m.onHasarYazi = (k === 3 || (zorlaKritik && k === 5)) ? onHasarYazi : null;
        m.izSayac = 0;
        break;
      }
    }
  }

  function ruhSalvosuAtesle(atan, hedef, hedefKontur, zorlaKritik = false, onHasarYazi = null, gecikme = 0) {
    if (sekans.mod === 'batis' || sekans.mod === 'dalis' || sekans.mod === 'kayip') return false;
    const dx = hedef.durum.x - atan.durum.x;
    const dz = hedef.durum.z - atan.durum.z;
    const c = Math.cos(atan.durum.h), sn = Math.sin(atan.durum.h);
    const sagDot = dx * sn + dz * c;
    const sg = sagDot >= 0 ? 1 : -1;
    const gulleSayisi = 7;
    for (let k = 0; k < gulleSayisi; k++) {
      atisKuyruk.push({
        bekle: gecikme + k * 0.045,
        ilkMi: k === 0,
        atan, hedef, hedefKontur, sg, k, gulleSayisi, zorlaKritik, onHasarYazi
      });
    }
    return true;
  }

  function kritikSutunTetikle(x, z, omur = 0.95) {
    for (const s of sutunlar) {
      if (!s.aktif) {
        s.aktif = true;
        s.t = 0;
        s.omur = omur;
        s.mesh.position.set(x, 0, z);
        s.mesh.scale.set(1, 1, 1);
        s.mesh.visible = true;
        break;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // ANA SİNEMATİK GÜNCELLEME DÖNGÜSÜ
  // ---------------------------------------------------------------------------
  function guncelle(dt, topZaman, npc, npcKontur) {
    haleU.uZaman.value = topZaman;
    ucurumU.uZaman.value = topZaman;
    sekans.kameraSarsinti = Math.max(0, sekans.kameraSarsinti - dt * 1.15);

    for (let qi = atisKuyruk.length - 1; qi >= 0; qi--) {
      const em = atisKuyruk[qi];
      em.bekle -= dt;
      if (em.bekle <= 0) {
        if (em.ilkMi) em.atan.durum.recoilRollV = (em.atan.durum.recoilRollV || 0) - em.sg * 0.62;
        tekTopAtesle(em);
        atisKuyruk.splice(qi, 1);
      }
    }

    const bazOlcek = npc.durum.gemiOlcek || 1.26;

    // =========================================================================
    // 1) KORKU SALAN ABİS UYANIŞI & ÇIKIŞ (~6.80 Saniye · 3 Perdeli Epik Gerilim!)
    // =========================================================================
    if (sekans.mod === 'cikis') {
      sekans.t += dt;
      const T = sekans.t;
      const c = Math.cos(sekans.yon), sn = Math.sin(sekans.yon);

      if (T < 1.90) {
        // PERDE I (0.00 - 1.90 sn): KEHANET & GERİLİM — GEMİ %100 YOK!
        // Önce deniz mürekkep gibi kararır, 3D uçurum yarılır, içinden alçak gece sisi sürünür
        // ve suyun 30m altından iki uğursuz kalp nabzı ("GÜM... GÜM...") vurur!
        const k = T / 1.90;
        npc.mesh.visible = false;
        npcKontur.gorunurlukAyarla(0);

        ucurumMesh.visible = true;
        ucurumMesh.position.set(sekans.delikX, 0.04, sekans.delikZ);
        ucurumU.uKararti.value = Math.min(1.0, k * 1.55);
        ucurumU.uAciklik.value = Math.pow(Math.max(0, (k - 0.14) / 0.86), 1.65);

        // Ortam ışığını %24 kısarak tüm sahneye ürpertici gece gerilimi çöktür!
        sekans.ortamKarartma = Math.sin(k * Math.PI * 0.5) * 0.25;

        // Suyun altından gelen iki uğursuz derin nabız (t=0.65s ve t=1.35s)
        const n1 = Math.exp(-Math.pow((T - 0.68) / 0.16, 2));
        const n2 = Math.exp(-Math.pow((T - 1.38) / 0.18, 2));
        ucurumU.uDerinNabiz.value = n1 * 0.75 + n2 * 1.25;

        if (T > 0.66 && !sekans.nabiz1Oldu) {
          sekans.nabiz1Oldu = true;
          sekans.kameraSarsinti = 0.22;
          halkaEkle(sekans.delikX, sekans.delikZ, 2.0, 22.0, 1.35, stilCfg.abisDerinRenk || stilCfg.ikinciRenk);
        }
        if (T > 1.36 && !sekans.nabiz2Oldu) {
          sekans.nabiz2Oldu = true;
          sekans.kameraSarsinti = 0.38;
          halkaEkle(sekans.delikX, sekans.delikZ, 3.0, 28.0, 1.25, stilCfg.anaRenk);
          if (ses) ses.sicrama?.();
        }

        // Uçurumdan su yüzeyine yayılan sürünen karanlık gece sisi
        sekans.sisSayac += dt;
        if (sekans.sisSayac >= 0.11) {
          sekans.sisSayac = 0;
          ucurumGeceSisiYay(sekans.delikX, sekans.delikZ, 0.55 + k * 0.65, 0.9);
        }
      } else if (T < 4.25) {
        // PERDE II (1.90 - 4.25 sn · 2.35 sn Ağır Heybetli Yükseliş!):
        // Binlerce tonluk kalyon 3D uçurumun zifiri karanlığından ağır ağır suyu yararak yükselir,
        // ışık damarları sönükten tam güce doğru pruvadan kıça dalga dalga uyanır ve zirvede asılı kalır!
        const k = (T - 1.90) / 2.35;
        // S-eğrisi (ağır başlangıç -> güçlü yükseliş -> zirvede dramatik asılı kalma!)
        const yum = k < 0.5 ? 2.0 * k * k : 1.0 - Math.pow(-2.0 * k + 2.0, 2.4) / 2.0;

        npc.mesh.visible = true;
        sekans.olcekCarpan = 0.58 + 0.42 * Math.pow(yum, 0.82);
        sekans.gorunurluk = Math.min(1, k / 0.18);
        npcKontur.gorunurlukAyarla(sekans.gorunurluk);
        gemiGenelGorunurlukUygula(npc.mesh, sekans.gorunurluk);

        // Işık hatları gemi sudan kurtuldukça pruvadan kıça doğru uyanır!
        npcKontur.uyanisAyarla(Math.pow(k, 1.25) * 1.25);

        npc.durum.x = sekans.basX + (sekans.hedefX - sekans.basX) * (yum * 0.90);
        npc.durum.z = sekans.basZ + (sekans.hedefZ - sekans.basZ) * (yum * 0.90);
        sekans.ekY = -24.5 * (1 - yum) + Math.sin(Math.pow(k, 0.9) * Math.PI * 0.86) * 2.3;
        sekans.ekPitch = 0.48 * (1 - Math.pow(k, 2.3)) + 0.16 * Math.sin(k * Math.PI);
        sekans.ekRoll = 0.14 * (1 - k * 0.65);

        const maskeR = k < 0.72 ? DELIK_TAM_R * (0.98 + k * 0.55) : 0;
        npcKontur.delikMaskeAyarla(sekans.delikX, sekans.delikZ, maskeR);

        ucurumU.uAciklik.value = k < 0.76 ? 1.0 : (1.0 - ((k - 0.76) / 0.24) * 0.42);
        ucurumU.uKararti.value = 1.0;
        ucurumU.uDerinNabiz.value = (1 - k) * 0.65;
        sekans.ortamKarartma = 0.25 * (1 - k * 0.35);

        sekans.serenSayac += dt;
        if (sekans.serenSayac >= 0.055 && k > 0.14) {
          sekans.serenSayac = 0;
          ucurumSuDuvariUret(sekans.delikX, sekans.delikZ, DELIK_TAM_R * 0.58, 0.95);
          serenSelalesiUret(npc.durum, bazOlcek * sekans.olcekCarpan, 1.15);
        }
        sekans.sisSayac += dt;
        if (sekans.sisSayac >= 0.16) {
          sekans.sisSayac = 0;
          ucurumGeceSisiYay(sekans.delikX, sekans.delikZ, 1.15, 0.6);
        }
        npcKontur.islakTetikle(1.0);
      } else if (T < 6.75) {
        // PERDE III (4.25 - 6.75 sn): "ZANK!" DİYE DENİZE AĞIR VURUŞ + KAMERA SARSINTISI + SEREN ŞELALELERİ!
        const k = (T - 4.25) / 2.50;
        sekans.olcekCarpan = 1.0;
        sekans.gorunurluk = 1.0;
        npcKontur.gorunurlukAyarla(1.0);
        npcKontur.uyanisAyarla(1.25);
        npcKontur.delikMaskeAyarla(0, 0, 0);
        gemiGenelGorunurlukUygula(npc.mesh, 1.0);

        npc.durum.x = sekans.basX + (sekans.hedefX - sekans.basX) * (0.90 + Math.min(1, k * 1.6) * 0.10);
        npc.durum.z = sekans.basZ + (sekans.hedefZ - sekans.basZ) * (0.90 + Math.min(1, k * 1.6) * 0.10);

        if (!sekans.slamOldu) {
          sekans.slamOldu = true;
          sekans.kameraSarsinti = 0.85; // Tok kalyon suya çarpma sarsıntısı!
          npcKontur.hitTetikle(0.95);   // Çarpma anında zırh hatları şimşek gibi parlar!
          ucurumSuDuvariUret(npc.durum.x, npc.durum.z, 7.8 * bazOlcek, 1.55);
          halkaEkle(npc.durum.x, npc.durum.z, 3.5, 38.0, 1.65, stilCfg.anaRenk);
          halkaEkle(npc.durum.x + c * 6, npc.durum.z - sn * 6, 2.0, 25.0, 1.15, stilCfg.cekirdekRenk);
          npc.durum.recoilRollV = 0.48;
          if (ses) ses.sicrama?.();
        }

        // Uçurum ve karanlık mürekkep gölgesi ağır ağır kapanıp erir
        const kalanUcurum = Math.max(0, 0.58 * (1 - k * 1.85));
        ucurumU.uAciklik.value = kalanUcurum;
        ucurumU.uKararti.value = Math.max(0, 1 - k * 1.45);
        sekans.ortamKarartma = Math.max(0, 0.16 * (1 - k * 1.4));
        if (kalanUcurum <= 0.005 && ucurumU.uKararti.value <= 0.005) ucurumMesh.visible = false;

        const sonum = Math.exp(-k * 3.4);
        sekans.ekY = -Math.sin(k * 7.2) * 1.65 * sonum;
        sekans.ekPitch = -Math.sin(k * 6.5) * 0.18 * sonum;
        sekans.ekRoll = Math.cos(k * 5.2) * 0.07 * sonum;

        sekans.serenSayac += dt;
        if (sekans.serenSayac >= 0.052) {
          sekans.serenSayac = 0;
          serenSelalesiUret(npc.durum, bazOlcek, Math.max(0.18, 1.3 - k));
        }
      } else {
        sekans.mod = 'yuzey';
        sekans.ekY = 0; sekans.ekPitch = 0; sekans.ekRoll = 0;
        sekans.olcekCarpan = 1.0; sekans.ortamKarartma = 0;
        ucurumMesh.visible = false;
        npcKontur.delikMaskeAyarla(0, 0, 0);
      }
    }

    // =========================================================================
    // 2) AĞIR & HİPNOTİK DENİZE DALIŞ (~6.40 Saniye · Müzikle Akacak Tören!)
    // =========================================================================
    else if (sekans.mod === 'dalis') {
      sekans.t += dt;
      const T = sekans.t;
      const c = Math.cos(sekans.yon), sn = Math.sin(sekans.yon);

      if (T < 1.40) {
        // PERDE I (0.00 - 1.40 sn): Önündeki deniz ağır ağır kararır, 3D abis uçurumu yarılır ve sis yükselir.
        // Gemi acele etmez; tören ağırlığıyla çok hafif şahlanıp uçuruma doğru süzülmeye başlar.
        const k = T / 1.40;
        const yum = k * k * (3 - 2 * k);

        ucurumMesh.visible = true;
        ucurumMesh.position.set(sekans.delikX, 0.04, sekans.delikZ);
        ucurumU.uKararti.value = yum;
        ucurumU.uAciklik.value = Math.pow(Math.max(0, (k - 0.12) / 0.88), 1.5);
        ucurumU.uDerinNabiz.value = yum * 0.45;
        sekans.ortamKarartma = yum * 0.20;

        npc.durum.x = sekans.basX + c * (yum * 3.8);
        npc.durum.z = sekans.basZ - sn * (yum * 3.8);
        sekans.ekPitch = 0.07 * Math.sin(k * Math.PI);
        sekans.ekY = 0;
        sekans.olcekCarpan = 1.0;

        sekans.sisSayac += dt;
        if (sekans.sisSayac >= 0.12) {
          sekans.sisSayac = 0;
          ucurumGeceSisiYay(sekans.delikX, sekans.delikZ, 0.85, 0.7);
        }
      } else if (T < 4.85) {
        // PERDE II (1.40 - 4.85 sn · 3.45 Saniye Ağır Çekim Dibe Süzülüş!):
        // Gemi burnunu -27° karanlık uçuruma eğer; ağır ağır ilerleyerek derinliğe gömülür,
        // ışık hatları pruvadan kıç bayrağına doğru sırayla sönerek karanlığa karışır!
        const k = (T - 1.40) / 3.45;
        const sEgrisi = k < 0.5 ? 2.0 * k * k : 1.0 - Math.pow(-2.0 * k + 2.0, 2.0) / 2.0;

        npc.durum.x = sekans.basX + c * (3.8 + sEgrisi * 15.2);
        npc.durum.z = sekans.basZ - sn * (3.8 + sEgrisi * 15.2);

        // Ağır, vakur burun eğilişi (-27°) ve su altına derin süzülüş
        sekans.ekPitch = -0.47 * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5);
        sekans.ekY = -29.5 * Math.pow(k, 1.48);
        sekans.ekRoll = -0.09 * Math.sin(k * Math.PI);

        // Aceleyle küçülmez; derinlik perspektifiyle ağır ağır daralır ve ışık hatları pruvadan kıça söner!
        sekans.olcekCarpan = 1.0 - 0.56 * Math.pow(k, 1.45);
        npcKontur.uyanisAyarla(Math.max(0.05, 1.25 * (1.0 - k * 0.92)));

        sekans.gorunurluk = k < 0.68 ? 1.0 : Math.max(0, 1.0 - (k - 0.68) / 0.30);
        npcKontur.gorunurlukAyarla(sekans.gorunurluk);
        gemiGenelGorunurlukUygula(npc.mesh, sekans.gorunurluk);
        npcKontur.delikMaskeAyarla(sekans.delikX, sekans.delikZ, DELIK_TAM_R * (1.35 - k * 0.42));

        ucurumU.uAciklik.value = 1.0;
        ucurumU.uKararti.value = 1.0;

        sekans.serenSayac += dt;
        if (sekans.serenSayac >= 0.09 && k < 0.82) {
          sekans.serenSayac = 0;
          ucurumSuDuvariUret(sekans.delikX, sekans.delikZ, DELIK_TAM_R * 0.50 * (1 - k * 0.28), 0.58);
        }
        sekans.sisSayac += dt;
        if (sekans.sisSayac >= 0.16 && k < 0.88) {
          sekans.sisSayac = 0;
          ucurumGeceSisiYay(sekans.delikX, sekans.delikZ, 0.95, 0.5);
        }

        if (k >= 0.97) npc.mesh.visible = false;
      } else if (T < 6.40) {
        // PERDE III (4.85 - 6.40 sn · 1.55 sn Ağır Mühürlenme!):
        // Gemi tamamen karanlığa gömülmüştür; abis uçurumu ağır ağır kavuşup kapanır, tek bir derin gece dalgası yayılır!
        const k = (T - 4.85) / 1.55;
        npc.mesh.visible = false;
        npcKontur.gorunurlukAyarla(0);

        const kapanma = Math.max(0, 1 - (k * k * (3 - 2 * k)));
        ucurumU.uAciklik.value = Math.pow(kapanma, 1.3);
        ucurumU.uKararti.value = kapanma;
        ucurumU.uDerinNabiz.value = kapanma * 0.3;
        sekans.ortamKarartma = kapanma * 0.20;

        if (k > 0.18 && !sekans.kapanisHalkaOldu) {
          sekans.kapanisHalkaOldu = true;
          halkaEkle(sekans.delikX, sekans.delikZ, 2.0, 26.0, 1.65, stilCfg.abisDerinRenk || stilCfg.ikinciRenk);
          if (ses) ses.sicrama?.();
        }
      } else {
        // %100 KAYBOLDU — Deniz ürpertici sessizliğine döner!
        sekans.mod = 'kayip';
        sekans.ortamKarartma = 0;
        npc.mesh.visible = false;
        npcKontur.gorunurlukAyarla(0);
        npcKontur.delikMaskeAyarla(0, 0, 0);
        ucurumMesh.visible = false;
      }
    }

    // =========================================================================
    // 3) EPİK AĞITLA ÇÖZÜNEREK BATIŞ (~7.20 Saniye · Çatlama -> Ruh Nehri -> Kristal Doğuşu!)
    // =========================================================================
    else if (sekans.mod === 'batis') {
      sekans.t += dt;
      const T = sekans.t;

      if (T < 1.80) {
        // PERDE I (0.00 - 1.80 sn): ÖLÜMCÜL YARA & İÇTEN ÇATLAYAN RUH ZIRHI (Dramatik Duraklama!)
        // Gemi hemen erimez! Ağır yaralı halde yana yatar, gövde boyunca parlak çatlak yarıkları büyür
        // ve içinden iki kez derin enerji nabzı vurur!
        const k = T / 1.80;
        const yatis = k * k * (3 - 2 * k);
        sekans.ekRoll = 0.24 * yatis;       // Ağır yaralı sancak yatışı (14°)
        sekans.ekPitch = -0.09 * yatis;
        sekans.ekY = -0.65 * yatis;
        sekans.olcekCarpan = 1.0;
        sekans.ortamKarartma = yatis * 0.18;

        npcKontur.catlakAyarla(Math.pow(k, 0.85) * 1.45);
        npcKontur.cozunmeAyarla(0);

        if (T > 1.15 && !sekans.nabiz1Oldu) {
          sekans.nabiz1Oldu = true;
          npcKontur.hitTetikle(1.35);
          sekans.kameraSarsinti = 0.32;
          halkaEkle(npc.durum.x, npc.durum.z, 1.5, 18.0, 1.4, stilCfg.cekirdekRenk);
        }

        // Çatlaklardan sızmaya başlayan ilk öncü ruh kıvılcımları
        if (Math.random() < dt * (10 + k * 24)) {
          parEkle(
            npc.durum.x + (Math.random() - 0.5) * 16 * bazOlcek,
            (1.5 + Math.random() * 12) * bazOlcek,
            npc.durum.z + (Math.random() - 0.5) * 6 * bazOlcek,
            (Math.random() - 0.5) * 1.2, 2.2 + Math.random() * 3.5, (Math.random() - 0.5) * 1.2,
            0.6, 0.9, 0.6, 1.5 + Math.random() * 0.8, -0.9,
            stilCfg.cekirdekRenk, 2.5, false, 2.2
          );
        }
      } else if (T < 5.75) {
        // PERDE II (1.80 - 5.75 sn · 3.95 Saniye Büyüleyici Ruh Nehri Çözünmesi!):
        // Yukarıdan aşağıya doğru kor kuşağı ilerlerken direkler, yelkenler ve gövde
        // diyagonal gece rüzgârıyla sarmal çizerek göğe yükselen yüzlerce ruh kıvılcımına dönüşür!
        const k = (T - 1.80) / 3.95;
        const sEgrisi = k < 0.5 ? 2.0 * k * k : 1.0 - Math.pow(-2.0 * k + 2.0, 1.9) / 2.0;

        npcKontur.catlakAyarla(1.45 * (1.0 - k * 0.5));
        npcKontur.cozunmeAyarla(sEgrisi);
        gemiGenelGorunurlukUygula(npc.mesh, Math.max(0, 1.0 - Math.pow(k, 2.2)));

        // Gerçek gövde de kor cephesiyle birlikte direk tepesinden omurgaya doğru yutulur
        const ustK = npc.mesh.userData.ustKesme;
        const tepeY = 17.5 * bazOlcek;
        if (ustK) ustK.constant = tepeY * (1.0 - sEgrisi) + sekans.ekY * 0.35 + 0.6;

        // Gemi erirken aynı zamanda ağır ağır suya gömülür
        sekans.ekRoll = 0.24 + 0.16 * sEgrisi;
        sekans.ekPitch = -0.09 - 0.24 * sEgrisi;
        sekans.ekY = -0.65 - 11.5 * Math.pow(k, 1.65);
        sekans.olcekCarpan = 1.0 - 0.14 * sEgrisi;

        // Tam o anki çözünme yüksekliğinden (yukarıdan aşağı inen kor cephesinden!) gökyüzüne sarmal ruh nehri akıt!
        const korYukseklik = Math.max(0.4, tepeY * (1.0 - sEgrisi) + sekans.ekY * 0.35);
        const yogunluk = Math.max(1, Math.round(dt * (k < 0.88 ? 240 : 80)));
        for (let i = 0; i < yogunluk; i++) {
          const c = Math.cos(npc.durum.h), sn = Math.sin(npc.durum.h);
          const boyPay = (Math.random() - 0.45) * 20 * bazOlcek;
          const yanPay = (Math.random() - 0.5) * 7.5 * bazOlcek;
          const wx = npc.durum.x + c * boyPay + sn * yanPay;
          const wz = npc.durum.z - sn * boyPay + c * yanPay;
          const wy = Math.max(0.3, korYukseklik + (Math.random() - 0.5) * 4.5);
          // Diyagonal gece rüzgârı + sarmal yükseliş (Ghost of Tsushima / ruh külleri hissi!)
          parEkle(
            wx, wy, wz,
            1.4 + (Math.random() - 0.3) * 2.2,
            2.4 + Math.random() * 4.2,
            -1.1 + (Math.random() - 0.5) * 2.0,
            1.05 + Math.random() * 0.95, 1.5 + Math.random() * 1.3, 1.05,
            1.85 + Math.random() * 1.15, -0.75,
            i % 3 === 0 ? stilCfg.cekirdekRenk : (i % 2 === 0 ? stilCfg.anaRenk : stilCfg.ikinciRenk),
            2.8, false, 3.4 // sarmalGuc: havada zarif kıvrımlarla yükselir!
          );
        }

        // Su yüzeyine yayılan alçak ruh buğusu
        sekans.sisSayac += dt;
        if (sekans.sisSayac >= 0.22 && k < 0.85) {
          sekans.sisSayac = 0;
          ucurumGeceSisiYay(npc.durum.x, npc.durum.z, 0.8, 1.1);
        }
      } else if (T < 7.20) {
        // PERDE III (5.75 - 7.20 sn): SON RUH HÜZMESİ & 3D RUH KRİSTALİNİN AĞIR DOĞUŞU!
        const k = (T - 5.75) / 1.45;
        npc.mesh.visible = false;
        npcKontur.gorunurlukAyarla(0);
        sekans.ortamKarartma = Math.max(0, 0.18 * (1 - k));

        if (!sekans.kristalCikti) {
          sekans.kristalCikti = true;
          kristalDurum.aktif = true;
          kristalDurum.t = 0;
          kristalDurum.x = npc.durum.x;
          kristalDurum.z = npc.durum.z;
          kristalGrup.position.set(npc.durum.x, -3.2, npc.durum.z);
          kristalGrup.visible = true;
          kritikSutunTetikle(npc.durum.x, npc.durum.z, 1.45); // Asil dikey ruh ışık hüzmesi!
          halkaEkle(npc.durum.x, npc.durum.z, 1.2, 20.0, 1.65, stilCfg.cekirdekRenk);
          if (ses) ses.hazine?.();
          if (sekans.onKristalRef) sekans.onKristalRef(npc.durum.x, npc.durum.z);
        }
      } else {
        sekans.mod = 'kayip';
        sekans.ortamKarartma = 0;
        npc.mesh.visible = false;
        npcKontur.gorunurlukAyarla(0);
        if (npc.mesh.userData.ustKesme) npc.mesh.userData.ustKesme.constant = 1e5;
      }
    } else if (sekans.mod === 'kayip') {
      npc.mesh.visible = false;
      npcKontur.gorunurlukAyarla(0);
    }

    if (npc.mesh.visible) {
      npc.mesh.position.y += sekans.ekY;
      npc.mesh.rotation.z += sekans.ekPitch;
      npc.mesh.rotation.x += sekans.ekRoll;
      npc.mesh.scale.setScalar(bazOlcek * sekans.olcekCarpan);
      const golge = npc.mesh.children.find(ch => ch.userData?.sabitGolge);
      if (golge) golge.visible = (sekans.mod === 'yuzey') || (sekans.ekY > -1.2 && sekans.olcekCarpan > 0.9 && sekans.mod !== 'batis');
    }

    // 4) SÜRÜNEN GECE SİSİ GÜNCELLEME
    let sSay = 0;
    for (let i = 0; i < SIS_MAX; i++) {
      const s = sisHavuz[i];
      if (!s.aktif) continue;
      s.t += dt;
      const yas = s.t / s.omur;
      if (yas >= 1) { s.aktif = false; continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.aci += s.don * dt;
      const r = s.r0 + (s.r1 - s.r0) * yas;
      const zarf = Math.sin(yas * Math.PI) * s.parlak;
      _v1.set(s.x, s.y, s.z);
      _q1.setFromAxisAngle(_v3.set(0, 1, 0), s.aci);
      _v2.set(r, 1, r);
      _m4.compose(_v1, _q1, _v2);
      sisIM.setMatrixAt(sSay, _m4);
      // Çok koyu çivit-mor gece buğusu rengi (asla beyaz/aydınlık değil, gizemli karanlık sis!)
      _col.setHex(stilCfg.abisDerinRenk || 0x160a3a).lerp(anaCol, 0.25).multiplyScalar(zarf * 1.35);
      sisIM.setColorAt(sSay, _col);
      sSay++;
    }
    sisIM.count = sSay;
    if (sSay > 0) {
      sisIM.instanceMatrix.needsUpdate = true;
      if (sisIM.instanceColor) sisIM.instanceColor.needsUpdate = true;
    }

    // 5) UÇAN RUH KÜRELERİ
    let mSay = 0;
    for (let i = 0; i < MERMI_MAX; i++) {
      const m = mermiler[i];
      if (!m.aktif) continue;
      m.t += dt;
      const u = Math.min(1, m.t / m.sure);
      m.x = m.x0 + (m.x1 - m.x0) * u;
      m.z = m.z0 + (m.z1 - m.z0) * u;
      m.y = m.y0 + (m.y1 - m.y0) * u + Math.sin(u * Math.PI) * m.tepe;

      m.izSayac += dt;
      if (m.izSayac >= 0.014) {
        m.izSayac = 0;
        parEkle(
          m.x, m.y, m.z,
          (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5,
          0.74, 0.74, 0.74, 0.32, 0,
          m.kritik ? stilCfg.mermiCekirdek : stilCfg.mermiIz
        );
      }

      const sOlc = m.kritik ? 1.28 : 1.0;
      _v1.set(m.x, m.y, m.z);
      _q1.identity();
      _v2.set(sOlc, sOlc, sOlc);
      _m4.compose(_v1, _q1, _v2);
      mermiIM.setMatrixAt(mSay, _m4);
      mermiHaleIM.setMatrixAt(mSay, _m4);
      mSay++;

      if (u >= 1) {
        m.aktif = false;
        if (m.iska) {
          halkaEkle(m.x, m.z, 0.8, 10.5, 0.95, stilCfg.ikinciRenk);
          for (let s = 0; s < 14; s++) {
            const a = Math.random() * 6.28, hiz = 1.2 + Math.random() * 3.5;
            parEkle(
              m.x, 0.2, m.z,
              Math.cos(a) * hiz, 6.5 + Math.random() * 7.5, Math.sin(a) * hiz,
              0.32, 1.25, 0.32, 0.58 + Math.random() * 0.25, 20.0,
              s % 3 === 0 ? stilCfg.cekirdekRenk : stilCfg.ikinciRenk, 0, true
            );
          }
          if (ses) ses.sicrama?.();
        } else {
          m.hedefKontur?.hitTetikle(m.kritik ? 1.55 : 0.95);
          if (m.kritik) sekans.kameraSarsinti = Math.max(sekans.kameraSarsinti, 0.36);
          if (m.hedef?.durum) {
            m.hedef.durum.recoilRollV = (m.hedef.durum.recoilRollV || 0) + (Math.random() > 0.5 ? 0.36 : -0.36);
          }
          const parAdet = m.kritik ? 22 : 11;
          for (let s = 0; s < parAdet; s++) {
            const a = Math.random() * 6.28, hiz = (3.5 + Math.random() * (m.kritik ? 11 : 6.5));
            parEkle(
              m.x, m.y, m.z,
              Math.cos(a) * hiz, 3.5 + Math.random() * (m.kritik ? 10 : 6), Math.sin(a) * hiz,
              0.36, 0.72, 0.28, 0.42 + Math.random() * 0.32, 18.0,
              s % 2 === 0 ? stilCfg.mermiCekirdek : stilCfg.mermiAna, 9.0, true
            );
          }
          if (m.kritik) {
            kritikSutunTetikle(m.x, m.z, 0.95);
            halkaEkle(m.x, m.z, 1.4, 17.5, 0.72, stilCfg.mermiCekirdek, 0.2);
            if (ses) ses.kritik?.();
          }
          if (m.onHasarYazi) {
            m.onHasarYazi(m.x, m.y + 3.5, m.z, m.kritik);
          }
        }
      }
    }
    mermiIM.count = mSay;
    mermiHaleIM.count = mSay;
    if (mSay > 0) {
      mermiIM.instanceMatrix.needsUpdate = true;
      mermiHaleIM.instanceMatrix.needsUpdate = true;
    }

    // 6) HALKALAR & PARÇACIKLAR (Sarmal Ruh Rüzgârı Destekli!)
    let hSay = 0;
    for (let i = 0; i < HALKA_MAX; i++) {
      const h = halkalar[i];
      if (!h.aktif) continue;
      h.t += dt;
      const yas = h.t / h.omur;
      if (yas >= 1) { h.aktif = false; continue; }
      const r = h.r0 + (h.r1 - h.r0) * (1 - Math.pow(1 - yas, 2.2));
      _v1.set(h.x, h.y, h.z);
      _q1.identity();
      _v2.set(r, 1, r);
      _m4.compose(_v1, _q1, _v2);
      halkaIM.setMatrixAt(hSay, _m4);
      halkaYasAttr.setX(hSay, yas);
      halkaRenkAttr.setXYZ(hSay, h.r, h.g, h.b);
      hSay++;
    }
    halkaIM.count = hSay;
    if (hSay > 0) {
      halkaIM.instanceMatrix.needsUpdate = true;
      halkaYasAttr.needsUpdate = true;
      halkaRenkAttr.needsUpdate = true;
    }

    let pSay = 0;
    for (let i = 0; i < PAR_MAX; i++) {
      const p = parHavuz[i];
      if (!p.aktif) continue;
      p.t += dt;
      const yas = p.t / p.omur;
      if (yas >= 1) { p.aktif = false; continue; }
      p.vy -= p.grav * dt;
      // Sarmal ruh rüzgârı: Çözünerek batan geminin ruh külleri havada zarif kıvrımlarla süzülür!
      if (p.sarmalGuc > 0.01) {
        const dalgaAci = topZaman * 2.6 + p.faz + p.y * 0.22;
        p.x += (p.vx + Math.cos(dalgaAci) * p.sarmalGuc) * dt;
        p.z += (p.vz + Math.sin(dalgaAci) * p.sarmalGuc) * dt;
      } else {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
      }
      p.y += p.vy * dt;
      if (p.suKes && p.y < 0.05) {
        p.aktif = false;
        continue;
      }
      p.aci += p.donHiz * dt;
      _v1.set(p.x, p.y, p.z);
      _q1.setFromAxisAngle(_v3.set(0.3, 1, 0.2).normalize(), p.aci);
      const zarf = p.sarmalGuc > 0.01 ? Math.sin(yas * Math.PI) : Math.sin((1 - yas) * Math.PI * 0.5);
      const kucul = 1 - yas * 0.42;
      _v2.set(p.sx * kucul, p.sy * kucul, p.sz * kucul);
      _m4.compose(_v1, _q1, _v2);
      parIM.setMatrixAt(pSay, _m4);
      parAlfaAttr.setX(pSay, zarf);
      parRenkAttr.setXYZ(pSay, p.r, p.g, p.b);
      pSay++;
    }
    parIM.count = pSay;
    if (pSay > 0) {
      parIM.instanceMatrix.needsUpdate = true;
      parAlfaAttr.needsUpdate = true;
      parRenkAttr.needsUpdate = true;
    }

    for (const s of sutunlar) {
      if (!s.aktif) continue;
      s.t += dt;
      const k = s.t / s.omur;
      if (k >= 1) { s.aktif = false; s.mesh.visible = false; continue; }
      s.u.uAlfa.value = Math.sin((1 - k) * Math.PI * 0.5);
      const gen = 0.75 + k * 1.15;
      s.mesh.scale.set(gen, 1 + k * 0.25, gen);
    }

    if (kristalDurum.aktif) {
      kristalDurum.t += dt;
      // Ağır, vakur kristal yükselişi (1.5 sn) + etrafında sakin yörünge ateşböcekleri!
      const cik = Math.min(1, kristalDurum.t / 1.50);
      const yay = 1 - Math.pow(1 - cik, 2.6);
      kristalGrup.position.set(
        kristalDurum.x,
        -3.2 * (1 - yay) + Math.sin(topZaman * 2.1) * 0.28 + 0.20,
        kristalDurum.z
      );
      kristalGrup.rotation.y = topZaman * 0.85;
      if (Math.random() < dt * 7) {
        const a = Math.random() * 6.28, r = 1.6 + Math.random() * 2.2;
        parEkle(
          kristalDurum.x + Math.cos(a) * r,
          0.5 + Math.random() * 2.5,
          kristalDurum.z + Math.sin(a) * r,
          0, 0.8 + Math.random() * 1.1, 0,
          0.5, 0.5, 0.5, 1.4, -0.2,
          stilCfg.cekirdekRenk, 1.5, false, 1.4
        );
      }
    }
  }

  return {
    sekans,
    ucanHollandaliCikisBaslat,
    suyaDalKaybolBaslat,
    ruhSalvosuAtesle,
    ruhBatisBaslat,
    guncelle,
    temizle() {
      S.remove(ucurumMesh); ucurumMesh.material?.dispose?.();
      S.remove(sisIM); sisGeo.dispose(); sisMat.dispose();
      S.remove(halkaIM); halkaGeo.dispose(); halkaMat.dispose();
      S.remove(parIM); parGeo.dispose(); parMat.dispose();
      S.remove(mermiIM); mermiGeo.dispose(); mermiIM.material?.dispose?.();
      S.remove(mermiHaleIM); haleGeo.dispose(); mermiHaleIM.material?.dispose?.();
      for (let i = 0; i < sutunlar.length; i++) {
        S.remove(sutunlar[i].mesh);
        sutunlar[i].mesh.material?.dispose?.();
      }
      sutunGeo.dispose();
      S.remove(kristalGrup); krParcaGeo.dispose(); krMat.dispose();
    },
    _hata: { parIM, parHavuz }
  };
}
