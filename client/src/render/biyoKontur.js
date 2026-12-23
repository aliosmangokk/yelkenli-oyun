// Biyolüminesan Gece Boyutu · Gemi & Yelken Kenar Parlaması (Amaterasu bossKor.js Zero-GC Mimarisi)
// - Sahnedeki tüm gemilerin (oyuncu + NPC) gövde, küpeşte, direk ve yelken hatlarını
//   pürüzsüz kristal camgöbeği-mavi ↔ ametist-mor geçişli, sakin nefes alan ışık konturuyla parlatır.
// - Gemi materyallerine dokunmaz; birleşik geometri önbelleği ile gemi başına yalnız ~2-3 ek çizim yapar (120+ FPS, 0 GC).
import * as THREE from 'three';

const DONGU = 40;
const SPOR_MAX = 96;
const SPOR_YELKEN = 42;
const SPOR_OMUR = 2.5; // 40 / 2.5 = 16 tam tur (kusursuz döngü)
const PARCA_MAX = 24;

function gurultuDokusu() {
  const N = 128, H = 8, px = N / H;
  const veri = new Uint8Array(N * N * 4);
  const tohum = [23.7, 59.3, 83.1, 11.9];
  const hash = (x, y, s) => {
    const v = Math.sin((x % H) * 127.1 + (y % H) * 311.7 + s * 74.7) * 43758.5453;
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
  return t;
}

const VERT = /* glsl */`
uniform mat4 uKokTers;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const VERT_BIRLESIK = /* glsl */`
uniform mat4 uKokTers;
uniform mat4 uParcaW[${PARCA_MAX}]; uniform mat4 uParcaMV[${PARCA_MAX}];
attribute float aParca;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  int i = int(aParca + .5);
  mat4 mW = uParcaW[i];
  vec4 w = mW * vec4(position, 1.0);
  vQ = (uKokTers * w).xyz;
  vN = normalize(mat3(mW) * normal);
  vNL = mat3(uKokTers) * vN;
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * uParcaMV[i] * vec4(position, 1.0);
}`;

// Pürüzsüz, kristal netliğinde mavi-mor biyolüminesan gövde, küpeşte & direk hatları
const FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uUzun, uMinY, uYuk, uParlak;
uniform vec3 uRenkMavi, uRenkMor;
varying vec3 vQ; varying vec3 vN; varying vec3 vV; varying vec3 vNL;
void main(){
  vec3 q = vQ / max(.001, uUzun) * 8.0;
  float yuk = clamp((vQ.y - uMinY) / max(.001, uYuk), 0.0, 1.0);
  float ndv = abs(dot(normalize(vN), normalize(vV)));
  // İnce jilet gibi dış siluet konturu + yumuşak iç biyo-hale
  float inceHat = pow(1.0 - ndv, 3.6);
  float yumusakHale = pow(1.0 - ndv, 1.85) * 0.38;

  // Küpeşte / güverte üst kenar geçişlerini zarifçe vurgula
  vec3 nl = abs(normalize(vNL));
  float kenarKivrim = smoothstep(0.32, 0.72, nl.y) * smoothstep(0.24, 0.65, max(nl.x, nl.z));

  vec2 P = nl.x > nl.z ? q.zy : q.xy;
  // Sakin nefes alan Avatar ışık dalgası (40 sn tam döngü: 2*PI*6/40 = 0.9424778)
  vec4 g1 = texture2D(uGur, P * 0.11 + vec2(uZaman * 0.025, -uZaman * 0.05));
  vec4 g2 = texture2D(uGur, P * 0.24 - vec2(uZaman * 0.025, uZaman * 0.075));

  float damar = (1.0 - smoothstep(0.0, 0.055, abs(g1.b - 0.5))) * 0.52;
  float nefes = 0.76 + 0.24 * sin(uZaman * 0.9424778 + vQ.z * 0.22 + yuk * 2.4 + g1.r * 2.2);
  float renkFaz = clamp(0.5 + 0.5 * sin(uZaman * 0.6283185 + yuk * 2.6 - vQ.x * 0.18 + (g2.g - 0.5) * 1.4), 0.0, 1.0);

  vec3 bazRenk = mix(uRenkMavi, uRenkMor, renkFaz);
  // Pastel/beyaz patlama yerine derin doygun kraliyet moru-safir çekirdek
  vec3 cekirdek = mix(bazRenk, bazRenk * 1.35 + vec3(0.12, 0.20, 0.35), clamp(inceHat * 0.55, 0.0, 0.65));

  float I = (inceHat * 1.48 + yumusakHale * 0.92 + kenarKivrim * 0.38 + damar * (0.35 + 0.65 * inceHat)) * nefes;
  I += (1.0 - smoothstep(0.0, 0.22, yuk)) * inceHat * 0.42;
  gl_FragColor = vec4(cekirdek * I * uGuc * 1.38 * uParlak, 1.0);
}`;

// Yelken kumaşı kenar konturu: rüzgârla şişen yelkenin tüm dış çevresini kristal netliğinde mavi-mor çift hatla çizer
const YELKEN_VERT = /* glsl */`
uniform float uSark, uHZaman, uNo;
varying vec2 vUv2;
void main(){
  vUv2 = uv;
  vec3 p = position;
  float alt = 1.0 - uv.y;
  p.x *= 1.0 - uSark * .55;
  p.y -= uSark * alt * alt * .9;
  p.x += sin(uHZaman * 5.3 + uv.y * 6.0 + uv.x * 9.0 + uNo * 2.1) * .14 * uSark * alt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const YELKEN_FRAG = /* glsl */`
uniform sampler2D uGur;
uniform float uZaman, uGuc, uNo, uParlak;
uniform vec3 uRenkMavi, uRenkMor;
varying vec2 vUv2;
void main(){
  vec2 uv = vUv2;
  float e = min(min(uv.x, 1.0 - uv.x), min(uv.y * 0.85, 1.0 - uv.y));
  vec2 o = vec2(uNo * 0.31, uNo * 0.57);
  float f1 = texture2D(uGur, uv * 1.1 + o + vec2(uZaman * 0.025, -uZaman * 0.05)).r;
  float f2 = texture2D(uGur, uv * 2.3 + o - vec2(0.0, uZaman * 0.075)).g;

  // Dışta jilet gibi net kristal çizgi + içe doğru zarif ipek aura geçişi
  float keskinCizgi = 1.0 - smoothstep(0.0, 0.015, e);
  float icAura = (1.0 - smoothstep(0.0, 0.075 + 0.025 * f1, e)) * 0.48;
  // Yelken dikiş/kaburga hatlarında çok hafif nefes alan biyo-iz
  float dikis = (1.0 - smoothstep(0.0, 0.014, abs(fract(uv.y * 4.0) - 0.5))) * 0.08 * (1.0 - smoothstep(0.0, 0.35, e));

  float nefes = 0.78 + 0.22 * sin(uZaman * 0.9424778 + uv.y * 3.1 + uNo * 1.3 + f1 * 2.0);
  float renkFaz = clamp(0.5 + 0.5 * sin(uZaman * 0.6283185 + uv.x * 2.4 + uv.y * 1.8 + uNo * 0.9 + (f2 - 0.5)), 0.0, 1.0);

  vec3 baz = mix(uRenkMavi, uRenkMor, renkFaz);
  vec3 renk = mix(baz, baz * 1.32 + vec3(0.10, 0.18, 0.34), keskinCizgi * 0.50);
  float I = (keskinCizgi * 1.45 + icAura * (0.68 + 0.50 * f2) + dikis) * nefes;
  gl_FragColor = vec4(renk * I * uGuc * 1.32 * uParlak, 1.0);
}`;

const SPOR_VERT = /* glsl */`
uniform float uZaman, uGuc;
attribute vec3 aHiz; attribute float aFaz;
varying float vY; varying float vFaz;
void main(){
  float y = fract(uZaman / ${SPOR_OMUR.toFixed(1)} + aFaz);
  vY = y; vFaz = aFaz;
  vec3 salinim = vec3(sin(uZaman * 1.2566 + aFaz * 12.0) * 0.35, 0.0, cos(uZaman * 1.2566 + aFaz * 9.0) * 0.35);
  vec4 mv = modelViewMatrix * vec4(position + aHiz * (y * ${SPOR_OMUR.toFixed(1)}) + salinim * y, 1.0);
  float zarf = sin(y * 3.14159265);
  gl_PointSize = (1.8 + 4.2 * zarf) * 290.0 / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const SPOR_FRAG = /* glsl */`
uniform float uGuc;
uniform vec3 uRenkMavi, uRenkMor;
varying float vY; varying float vFaz;
void main(){
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d);
  float a = smoothstep(0.5, 0.0, r) * sin(vY * 3.14159265);
  vec3 c = mix(uRenkMavi, uRenkMor, fract(vFaz * 3.7));
  c = mix(c, vec3(0.9, 0.99, 1.0), smoothstep(0.22, 0.0, r) * 0.65);
  gl_FragColor = vec4(c * a * 1.25 * uGuc, 1.0);
}`;

const gorunur = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const bayrakMi = o => o.userData?.rol === 'bayrak' || !!o.userData?.bayrak;
const yelkenMi = o => {
  const r = o.userData?.rol;
  return r === 'yelken' || r === 'yelkenDuz' || bayrakMi(o);
};
const kumasMi = o => { const r = o.userData?.rol; return r === 'yelken' || r === 'yelkenDuz'; };

let _gurOrtak = null;
const _birlesikOnbellek = new Map();
const _sifir = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);

function birlesikGeometri(parcalar, ters, indeksli) {
  const anahtar = (indeksli ? 'bi:' : 'bd:') + parcalar.map(p => p.o.geometry.uuid + '@' + p.no).join(',');
  let g = _birlesikOnbellek.get(anahtar);
  if (g) return g;
  let n = 0, ni = 0;
  for (const { o } of parcalar) { n += o.geometry.attributes.position.count; if (indeksli) ni += o.geometry.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), par = new Float32Array(n);
  const idx = indeksli ? (n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)) : null;
  const kure = new THREE.Box3(), _b = new THREE.Box3(), _r = new THREE.Matrix4();
  let j = 0, ji = 0;
  for (const { o, no } of parcalar) {
    const G = o.geometry, P = G.attributes.position, N = G.attributes.normal, I = G.index;
    const taban = j;
    for (let v = 0; v < P.count; v++, j++) {
      pos[j * 3] = P.getX(v); pos[j * 3 + 1] = P.getY(v); pos[j * 3 + 2] = P.getZ(v);
      nor[j * 3] = N.getX(v); nor[j * 3 + 1] = N.getY(v); nor[j * 3 + 2] = N.getZ(v);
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
  g.boundingSphere.radius *= 1.35;
  g.boundingBox = null;
  _birlesikOnbellek.set(anahtar, g);
  return g;
}

export const BIYO_PALETLER = {
  dengeli: { mavi: 0x16a8ff, mor: 0x6b1fff }, // Derin Elektrik Mavisi ↔ Koyu Kraliyet Moru
  safir:   { mavi: 0x1e88ff, mor: 0x3b28e8 }, // Abis Safiri ↔ Koyu Çivit Moru
  ametist: { mavi: 0x4818d8, mor: 0x8628ff }  // İmparatorluk Koyu Moru ↔ Derin Ametist (Pembe YOK!)
};

export function biyoKonturKur(S, secenek = {}) {
  const SPORS = Math.min(SPOR_MAX, secenek.spor ?? 72);
  const SPORS_Y = Math.round(SPORS * SPOR_YELKEN / SPOR_MAX);
  const grup = new THREE.Group();
  grup.name = 'biyoKontur';
  S.add(grup);

  const pal = BIYO_PALETLER[secenek.palet] || BIYO_PALETLER.dengeli;
  const U = {
    uGur: { value: _gurOrtak || (_gurOrtak = gurultuDokusu()) },
    uKokTers: { value: new THREE.Matrix4() },
    uZaman: { value: 0 },
    uGuc: { value: 0 },
    uUzun: { value: 20 },
    uMinY: { value: 0 },
    uYuk: { value: 10 },
    uParlak: { value: secenek.parlak ?? 1.0 },
    uRenkMavi: { value: new THREE.Color(pal.mavi) },
    uRenkMor: { value: new THREE.Color(pal.mor) }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms: U, vertexShader: VERT, fragmentShader: FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  const yelkenSablon = new THREE.ShaderMaterial({
    uniforms: {
      uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc, uParlak: U.uParlak,
      uRenkMavi: U.uRenkMavi, uRenkMor: U.uRenkMor,
      uSark: { value: 0 }, uHZaman: { value: 0 }, uNo: { value: 0 }
    },
    vertexShader: YELKEN_VERT, fragmentShader: YELKEN_FRAG, side: THREE.DoubleSide,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });

  const parcaW = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
  const parcaMV = Array.from({ length: PARCA_MAX }, () => new THREE.Matrix4());
  const matB = new THREE.ShaderMaterial({
    uniforms: { ...U, uParcaW: { value: parcaW }, uParcaMV: { value: parcaMV } },
    vertexShader: VERT_BIRLESIK, fragmentShader: FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });

  let birlesikler = [], birlesikParca = [], birlesikGor = [];
  const yelkenMatlar = [];
  const yelkenMatAl = no => {
    if (!yelkenMatlar[no]) {
      const m = yelkenSablon.clone();
      Object.assign(m.uniforms, {
        uGur: U.uGur, uZaman: U.uZaman, uGuc: U.uGuc, uParlak: U.uParlak,
        uRenkMavi: U.uRenkMavi, uRenkMor: U.uRenkMor
      });
      m.uniforms.uNo.value = no;
      yelkenMatlar[no] = m;
    }
    return yelkenMatlar[no];
  };

  const sMat = new THREE.ShaderMaterial({
    uniforms: { uZaman: U.uZaman, uGuc: U.uGuc, uRenkMavi: U.uRenkMavi, uRenkMor: U.uRenkMor },
    vertexShader: SPOR_VERT, fragmentShader: SPOR_FRAG,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  const sGeo = new THREE.BufferGeometry();
  const sporMesh = new THREE.Points(sGeo, sMat);
  sporMesh.matrixAutoUpdate = false;
  sporMesh.matrixWorldAutoUpdate = false;
  sporMesh.visible = false;
  sporMesh.renderOrder = 3;
  grup.add(sporMesh);

  let hedef = null, kaynaklar = [], yelkenler = [], kontrol = 0, guc = 0, meshSay = -1, kokKare = -1, kare = 0;
  const _v = new THREE.Vector3(), _k = new THREE.Box3(), _m = new THREE.Matrix4();

  const kokTazele = () => {
    if (kokKare !== kare && hedef) {
      kokKare = kare;
      U.uKokTers.value.copy(hedef.matrixWorld).invert();
    }
  };
  sporMesh.onBeforeRender = () => { if (hedef) sporMesh.matrixWorld.copy(hedef.matrixWorld); };

  function temizle() {
    for (const k of kaynaklar) if (k.o) grup.remove(k.o);
    for (const k of yelkenler) grup.remove(k.o);
    for (const b of birlesikler) grup.remove(b);
    birlesikler = []; kaynaklar = []; yelkenler = []; birlesikParca = []; birlesikGor = [];
    sporMesh.visible = false;
  }

  function sporKur(ters) {
    if (!kaynaklar.length || SPORS <= 0) return;
    const olcek = hedef.scale.x || 1;
    const pos = new Float32Array(SPORS * 3), hiz = new Float32Array(SPORS * 3), faz = new Float32Array(SPORS);
    const m = new THREE.Matrix4();
    for (let i = 0; i < SPORS; i++) {
      const yelkenden = i < SPORS_Y && yelkenler.length;
      const k = yelkenden ? yelkenler[(Math.random() * yelkenler.length) | 0].src : kaynaklar[(Math.random() * kaynaklar.length) | 0].src;
      const pa = k.geometry.attributes.position;
      let idx = (Math.random() * pa.count) | 0;
      if (yelkenden) {
        const uv = k.geometry.attributes.uv;
        for (let d = 0; d < 10; d++) {
          const u = uv.getX(idx), v = uv.getY(idx);
          if (Math.min(u, 1 - u, v, 1 - v) < 0.08) break;
          idx = (Math.random() * pa.count) | 0;
        }
      }
      _v.fromBufferAttribute(pa, idx).applyMatrix4(m.multiplyMatrices(ters, k.matrixWorld));
      pos[i * 3] = _v.x; pos[i * 3 + 1] = _v.y; pos[i * 3 + 2] = _v.z;
      hiz[i * 3] = (Math.random() - 0.5) * 0.9 / olcek;
      hiz[i * 3 + 1] = (1.1 + Math.random() * 2.0) / olcek;
      hiz[i * 3 + 2] = (Math.random() - 0.5) * 0.9 / olcek;
      faz[i] = Math.random();
    }
    sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sGeo.setAttribute('aHiz', new THREE.BufferAttribute(hiz, 3));
    sGeo.setAttribute('aFaz', new THREE.BufferAttribute(faz, 1));
    sGeo.computeBoundingSphere();
    let vmax = 0;
    for (let i = 0; i < SPORS; i++) vmax = Math.max(vmax, Math.hypot(hiz[i * 3], hiz[i * 3 + 1], hiz[i * 3 + 2]));
    sGeo.boundingSphere.radius += vmax * SPOR_OMUR + 1.5;
    sporMesh.visible = true;
  }

  function topla() {
    temizle();
    if (!hedef) return;
    hedef.updateMatrixWorld(true);
    const ters = _m.copy(hedef.matrixWorld).invert();
    const kutu = new THREE.Box3();
    let n = 0, yNo = 0;
    const govdeler = [];
    hedef.traverse(o => {
      if (o.isMesh) n++;
      if (o.isMesh && kumasMi(o) && o.geometry?.attributes?.uv) {
        const m = yelkenMatAl(yNo++);
        const ov = new THREE.Mesh(o.geometry, m);
        ov.matrixAutoUpdate = false;
        ov.matrixWorldAutoUpdate = false;
        ov.matrixWorld.copy(o.matrixWorld);
        ov.renderOrder = 2;
        ov.onBeforeRender = () => {
          ov.matrixWorld.copy(o.matrixWorld);
          const hz = o.material?.userData?.hasar;
          m.uniforms.uSark.value = hz?.U ? hz.U.uSark.value : 0;
          m.uniforms.uHZaman.value = hz?.U ? hz.U.uZaman.value : 0;
          if (hz) m.uniforms.uNo.value = hz.yelkenNo;
        };
        grup.add(ov);
        yelkenler.push({ src: o, o: ov });
        return;
      }
      if (!o.isMesh || !o.geometry?.attributes?.normal || o.userData?.sabitGolge || yelkenMi(o)) return;
      for (let p = o.parent; p && p !== hedef; p = p.parent) if (yelkenMi(p)) return;
      govdeler.push(o);
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      kutu.union(_k.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(ters, o.matrixWorld)));
    });

    if (govdeler.length && govdeler.length <= PARCA_MAX) {
      birlesikParca = govdeler;
      birlesikGor = govdeler.map(gorunur);
      const matrisYaz = (_r, _s, kam) => {
        kokTazele();
        for (let i = 0; i < birlesikParca.length; i++) {
          if (!birlesikGor[i]) { parcaW[i].copy(_sifir); parcaMV[i].copy(_sifir); continue; }
          const mw = birlesikParca[i].matrixWorld;
          parcaW[i].copy(mw);
          parcaMV[i].multiplyMatrices(kam.matrixWorldInverse, mw);
        }
      };
      const liste = govdeler.map((o, no) => ({ o, no }));
      for (const indeksli of [true, false]) {
        const grupP = liste.filter(p => !!p.o.geometry.index === indeksli);
        if (!grupP.length) continue;
        const b = new THREE.Mesh(birlesikGeometri(grupP, ters, indeksli), matB);
        b.matrixAutoUpdate = false;
        b.matrixWorldAutoUpdate = false;
        b.matrixWorld.copy(hedef.matrixWorld);
        b.renderOrder = 2;
        b.onBeforeRender = matrisYaz;
        grup.add(b);
        birlesikler.push(b);
      }
      for (const o of govdeler) kaynaklar.push({ src: o, o: null });
    } else {
      for (const o of govdeler) {
        const ov = new THREE.Mesh(o.geometry, mat);
        ov.matrixAutoUpdate = false;
        ov.matrixWorldAutoUpdate = false;
        ov.matrixWorld.copy(o.matrixWorld);
        ov.renderOrder = 2;
        ov.onBeforeRender = () => { kokTazele(); ov.matrixWorld.copy(o.matrixWorld); };
        grup.add(ov);
        kaynaklar.push({ src: o, o: ov });
      }
    }
    meshSay = n;
    if (!kutu.isEmpty()) {
      const b = kutu.getSize(_v);
      U.uUzun.value = Math.max(b.x, b.z);
      U.uMinY.value = kutu.min.y;
      U.uYuk.value = Math.max(0.001, b.y);
    }
    sporKur(ters);
  }

  return {
    ayarGuncelle({ parlak, palet } = {}) {
      if (typeof parlak === 'number') U.uParlak.value = parlak;
      if (palet && BIYO_PALETLER[palet]) {
        U.uRenkMavi.value.setHex(BIYO_PALETLER[palet].mavi);
        U.uRenkMor.value.setHex(BIYO_PALETLER[palet].mor);
      }
    },
    birak() { hedef = null; temizle(); grup.visible = false; S.remove(grup); },
    guncelle(dt, t, mesh, aktif = true) {
      kare++;
      if (mesh !== hedef) { hedef = mesh; meshSay = -1; kontrol = 0; temizle(); }
      guc += ((aktif ? 1 : 0) - guc) * Math.min(1, dt * (aktif ? 2.2 : 3.0));
      const gor = !!hedef && guc > 0.01 && !!hedef.parent && gorunur(hedef);
      grup.visible = gor;
      if (!gor) return;
      kontrol -= dt;
      if (kontrol <= 0) {
        kontrol = 0.8;
        let n = 0; hedef.traverse(o => { if (o.isMesh) n++; });
        if (n !== meshSay) topla();
        for (const k of kaynaklar) if (k.o) k.o.visible = gorunur(k.src);
        for (let i = 0; i < birlesikParca.length; i++) birlesikGor[i] = gorunur(birlesikParca[i]);
        for (const k of yelkenler) k.o.visible = gorunur(k.src);
      }
      for (const k of kaynaklar) if (k.o) k.o.matrixWorld.copy(k.src.matrixWorld);
      for (const k of yelkenler) k.o.matrixWorld.copy(k.src.matrixWorld);
      for (const b of birlesikler) b.matrixWorld.copy(hedef.matrixWorld);
      sporMesh.matrixWorld.copy(hedef.matrixWorld);
      U.uZaman.value = t % DONGU;
      U.uGuc.value = guc;
    }
  };
}
