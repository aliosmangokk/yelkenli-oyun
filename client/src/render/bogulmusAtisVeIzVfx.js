// BOĞULMUŞ FİLO — AAA LANETLİ GÜLLE & RUH BIRAKAN GEMİ İZİ (SOUL-WAKE) VFX MODÜLÜ
// 1. AAA Lanetli Gülle:
//    • Düz parlak küre YASAK! Çatlak rünlü ağır koyu dövme demir çekirdek + karanlık korona kabuğu
//    • Her güllenin balistik yayı boyunca arkasına uzanan 3B kıvrımlı kara mürekkep & abis alevi kuyruk şeridi!
// 2. AAA Ruh Bırakan Gemi İzi (Soul-Wake):
//    • 4-oktavlı FBM koyu abis mürekkep + parlayan turkuaz ruh damarlı su izi şeridi
//    • Gemilerin arkasında suya bırakılıp göğe kıvrılarak yükselen hayalet ruh silüetleri (1 InstancedMesh · Zero-GC!)
import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;

// =============================================================================
// 1. AAA LANETLİ ABİS GÜLLESİ + 3B KARA MÜREKKEP & ABİS ALEVİ KUYRUK ŞERİDİ
// =============================================================================
const KUYRUK_SEG = 18;

function catlakDemirDoku() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#071018';
  g.fillRect(0, 0, 128, 128);
  // Kızgın/soğuk abis rün çatlakları (ağır dövme lanetli gülle yüzeyi)
  g.strokeStyle = '#14f0ff';
  g.lineWidth = 3.2;
  g.shadowColor = '#14f0ff';
  g.shadowBlur = 7;
  const yollar = [
    [[10, 22], [38, 44], [64, 34], [96, 56], [120, 42]],
    [[24, 96], [52, 72], [74, 88], [108, 102]],
    [[48, 8], [58, 48], [46, 86], [62, 122]],
    [[86, 14], [78, 52], [94, 82], [82, 118]]
  ];
  for (const pts of yollar) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  // Çatlak kesişimlerinde parlak beyaz-buz çekirdek noktaları
  g.fillStyle = '#e8feff';
  for (const [x, y] of [[56, 40], [50, 74], [82, 54], [92, 82]]) {
    g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function bogulmusGulleVfxKur(S, adet = 16, ruhHex = 0x14f0ff) {
  const catlakTex = catlakDemirDoku();
  const cekGeo = new THREE.IcosahedronGeometry(0.62, 1);
  const cekMat = new THREE.MeshStandardMaterial({
    map: catlakTex,
    emissiveMap: catlakTex,
    emissive: new THREE.Color(ruhHex),
    emissiveIntensity: 1.9,
    color: new THREE.Color('#223846'),
    roughness: 0.36,
    metalness: 0.82
  });

  // Dış ince koyu-turkuaz alev/duman kabuğu (küre değil, Fresnel ateş kabuğu!)
  const kabukGeo = new THREE.SphereGeometry(1.05, 12, 10);
  const kabukMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uT; uniform vec3 uRuh;
      varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.1);
        float a = f * 0.88;
        vec3 col = mix(vec3(0.01, 0.04, 0.07), uRuh * 1.45, smoothstep(0.18, 0.85, f));
        col += vec3(0.82, 0.99, 1.0) * pow(f, 3.8) * 0.65;
        gl_FragColor = vec4(col, a);
      }`
  });

  // 3B balistik kuyruk şeridi (hem zifiri abis dumanı hem kenarlarda parlayan hayalet alevi!)
  const kuyrukMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT; uniform vec3 uRuh; varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
      void main(){
        // vUv.x = 0 (gülle başı) -> 1 (dağılan kuyruk ucu)
        float en = 1.0 - abs(vUv.y * 2.0 - 1.0);
        float duman = vn(vec2(vUv.x * 12.0 - uT * 14.0, vUv.y * 4.5));
        float duman2 = vn(vec2(vUv.x * 24.0 - uT * 20.0, vUv.y * 7.0 + duman));
        float boy = smoothstep(0.0, 0.06, vUv.x) * pow(1.0 - vUv.x, 1.45);
        float kenar = smoothstep(0.0, 0.35 + vUv.x * 0.3, en + (duman - 0.5) * 0.35);

        // Başta parlak beyaz-turkuaz çekirdek, arkaya doğru zifiri abis mürekkep dumanı + kıvılcım damarları!
        float sicakBas = exp(-vUv.x * 5.2) * pow(en, 1.6);
        float alevDamar = pow(clamp(en * (0.55 + 0.65 * duman2), 0.0, 1.0), 2.4) * (1.0 - vUv.x * 0.72);
        vec3 zifiri = vec3(0.008, 0.024, 0.038);
        vec3 col = mix(zifiri, uRuh * 1.45, clamp(alevDamar * 1.15 + sicakBas, 0.0, 1.0));
        col += vec3(0.88, 0.99, 1.0) * sicakBas * 0.95;

        float alfa = clamp(boy * kenar * (0.58 + 0.42 * duman + sicakBas * 0.45), 0.0, 0.94);
        gl_FragColor = vec4(col, alfa);
      }`
  });

  const uvSablon = new Float32Array((KUYRUK_SEG + 1) * 2 * 2);
  const idxSablon = [];
  for (let s = 0; s <= KUYRUK_SEG; s++) {
    const u = s / KUYRUK_SEG;
    uvSablon[s * 4] = u; uvSablon[s * 4 + 1] = 0;
    uvSablon[s * 4 + 2] = u; uvSablon[s * 4 + 3] = 1;
    if (s < KUYRUK_SEG) {
      const a = s * 2, b = a + 1, c = a + 2, d = a + 3;
      idxSablon.push(a, b, c, b, d, c);
    }
  }

  const slotlar = Array.from({ length: adet }, () => {
    const g = new THREE.Group();
    const cek = new THREE.Mesh(cekGeo, cekMat);
    const kabuk = new THREE.Mesh(kabukGeo, kabukMat);
    g.add(cek, kabuk);
    g.visible = false;
    g.renderOrder = 16;
    S.add(g);

    // 2 çapraz şerit (yatay + dikey) -> 55° ve yakın her açıdan hacimli 3B kuyruklu yıldız izi!
    const seritYap = () => {
      const pos = new Float32Array((KUYRUK_SEG + 1) * 2 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvSablon, 2));
      geo.setIndex(idxSablon);
      const m = new THREE.Mesh(geo, kuyrukMat);
      m.frustumCulled = false;
      m.renderOrder = 15;
      m.visible = false;
      S.add(m);
      return { m, geo, pos };
    };
    return { g, cek, sYatay: seritYap(), sDikey: seritYap() };
  });

  const _side = V(0, 0, 0);

  function tonUygula(hex) {
    cekMat.emissive.setHex(hex);
    kabukMat.uniforms.uRuh.value.setHex(hex);
    kuyrukMat.uniforms.uRuh.value.setHex(hex);
  }

  function guncelleSlot(idx, aktif, x0, z0, x1, z1, u, tGercek, yayYuk = 11.5) {
    const sl = slotlar[idx];
    if (!aktif) {
      sl.g.visible = false;
      sl.sYatay.m.visible = false;
      sl.sDikey.m.visible = false;
      return null;
    }
    kabukMat.uniforms.uT.value = tGercek;
    kuyrukMat.uniforms.uT.value = tGercek;

    const x = lerp(x0, x1, u);
    const z = lerp(z0, z1, u);
    const y = lerp(4.8, 2.6, u) + Math.sin(u * Math.PI) * yayYuk;

    sl.g.visible = true;
    sl.g.position.set(x, y, z);
    sl.cek.rotation.set(tGercek * 8.5 + idx, tGercek * 11.0, idx);

    // Balistik yay boyunca geriye doğru 0.28 uçuş birimlik (~18m) kıvrımlı 3B kuyruk şeridi
    const dx = x1 - x0, dz = z1 - z0;
    const dLen = Math.hypot(dx, dz) || 1;
    _side.set(-dz / dLen, 0, dx / dLen);

    sl.sYatay.m.visible = true;
    sl.sDikey.m.visible = true;
    const pY = sl.sYatay.pos, pD = sl.sDikey.pos;
    const kuyrukBoy = Math.min(u, 0.30);

    for (let s = 0; s <= KUYRUK_SEG; s++) {
      const f = s / KUYRUK_SEG;
      const uK = Math.max(0, u - f * kuyrukBoy);
      const salinim = Math.sin(f * 10.0 - tGercek * 18.0 + idx * 1.7) * 0.42 * f;
      const px = lerp(x0, x1, uK) + _side.x * salinim;
      const pz = lerp(z0, z1, uK) + _side.z * salinim;
      const py = lerp(4.8, 2.6, uK) + Math.sin(uK * Math.PI) * yayYuk + Math.cos(f * 8.0 - tGercek * 15.0 + idx) * 0.24 * f;
      const en = lerp(0.95, 2.15, Math.pow(f, 0.7)) * (1.0 - f * 0.22);

      const k = s * 6;
      // Yatay şerit
      pY[k] = px + _side.x * en;     pY[k + 1] = py; pY[k + 2] = pz + _side.z * en;
      pY[k + 3] = px - _side.x * en; pY[k + 4] = py; pY[k + 5] = pz - _side.z * en;
      // Dikey şerit
      pD[k] = px;     pD[k + 1] = py + en; pD[k + 2] = pz;
      pD[k + 3] = px; pD[k + 4] = py - en; pD[k + 5] = pz;
    }
    sl.sYatay.geo.attributes.position.needsUpdate = true;
    sl.sDikey.geo.attributes.position.needsUpdate = true;
    return { x, y, z };
  }

  return { guncelleSlot, tonUygula };
}

// =============================================================================
// 2. AAA RUH BIRAKAN GEMİ İZİ (FBM KARA MÜREKKEP ŞERİT + GERİDE YÜKSELEN HAYALET RUHLAR)
// =============================================================================
const IZ_SEG = 48;

export function ruhIziSeritKur(S, renkHex, genislik) {
  const pos = new Float32Array((IZ_SEG + 1) * 2 * 3);
  const uv = new Float32Array((IZ_SEG + 1) * 2 * 2);
  const idx = [];
  for (let i = 0; i <= IZ_SEG; i++) {
    const u = i / IZ_SEG;
    uv[i * 4] = u; uv[i * 4 + 1] = 0;
    uv[i * 4 + 2] = u; uv[i * 4 + 3] = 1;
    if (i < IZ_SEG) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uG: { value: 0 }, uRenk: { value: new THREE.Color(renkHex) } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uG; uniform vec3 uRenk; varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
      const mat2 M = mat2(0.8, -0.6, 0.6, 0.8);
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = M * p * 2.02 + vec2(2.1, 6.3); a *= 0.5; } return s; }
      void main(){
        if (uG < 0.005) discard;
        float en = 1.0 - abs(vUv.y * 2.0 - 1.0);
        // 4-oktavlı FBM dalgalanan kara abis mürekkebi + parlayan ruh iplikçikleri!
        float n1 = fbm(vec2(vUv.x * 7.5 - uT * 1.4, vUv.y * 3.2));
        float n2 = fbm(vec2(vUv.x * 15.0 - uT * 2.4, vUv.y * 5.8 + n1 * 1.1));
        float ridge = pow(clamp(1.0 - abs(n2 * 2.0 - 1.0), 0.0, 1.0), 4.2);

        float boy = smoothstep(0.0, 0.08, vUv.x) * pow(1.0 - vUv.x, 1.65);
        float kenar = smoothstep(0.0, 0.38 + vUv.x * 0.28, en + (n1 - 0.5) * 0.40);
        // Törpülenmiş koyu abis mürekkep yatağı: yükselen hayalet ruh silüetlerini asla gölgelemez!
        float yanHat = exp(-pow((abs(vUv.y - 0.5) - 0.30 + (n1 - 0.5) * 0.14) * 9.5, 2.0)) * 0.42;
        float icRuh = ridge * smoothstep(0.20, 0.85, en) * (1.0 - vUv.x * 0.50);

        vec3 zifiri = vec3(0.002, 0.008, 0.014);
        vec3 col = mix(zifiri, uRenk * 0.72, clamp(icRuh * 0.65, 0.0, 1.0));

        // Yükselen 2B/3B hayalet ruh silüetlerinin arkasındaki eski sis şeridi neredeyse tamamen törpülendi (yalnızca ince su yarığı)
        float alfa = clamp(boy * kenar * (0.14 + 0.12 * icRuh) * uG, 0.0, 0.16);
        gl_FragColor = vec4(col, alfa);
      }`
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  S.add(mesh);
  return { mesh, geo, pos, mat, genislik, IZ_SEG };
}

// Gemilerin arkasında suya bırakılıp kıvrılarak göğe yükselen Hayalet Ruh Silüetleri (1 InstancedMesh · Zero-GC!)
export function izRuhSiluetleriKur(S, ruhHex = 0x14f0ff) {
  const MAX = 148;
  // 310m baskın kamerasında geminin ARKASINDA su yüzeyinden alçak yükselen heybetli AAA 3B VFX izi
  const p1 = new THREE.PlaneGeometry(2.95, 7.2, 2, 8);
  p1.translate(0, 3.6, 0);
  const p2 = p1.clone();
  p2.rotateY(Math.PI * 0.5);

  // İki düzlemi manuel birleştir (harici bağımlılık yok)
  const pos1 = p1.attributes.position.array, uv1 = p1.attributes.uv.array, idx1 = p1.index.array;
  const pos2 = p2.attributes.position.array, uv2 = p2.attributes.uv.array, idx2 = p2.index.array;
  const vCount = p1.attributes.position.count;
  const pos = new Float32Array(pos1.length + pos2.length);
  pos.set(pos1, 0); pos.set(pos2, pos1.length);
  const uv = new Float32Array(uv1.length + uv2.length);
  uv.set(uv1, 0); uv.set(uv2, uv1.length);
  const idx = new Uint16Array(idx1.length + idx2.length);
  idx.set(idx1, 0);
  for (let i = 0; i < idx2.length; i++) idx[idx1.length + i] = idx2[i] + vCount;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  p1.dispose(); p2.dispose();

  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute float aOmur;
      attribute float aFaz;
      uniform float uT;
      varying vec2 vUv;
      varying float vOmur;
      varying float vFaz;
      void main() {
        vUv = uv;
        vOmur = aOmur;
        vFaz = aFaz;
        // Rüzgârda ve yükselişte ekseni koruyarak kıvrılan keskin hayalet silüeti
        vec3 p = position;
        float kivr = sin(uv.y * 5.2 - uT * 4.4 + aFaz) * (0.20 + uv.y * 0.72);
        p.x += kivr;
        p.z += cos(uv.y * 4.1 - uT * 3.6 + aFaz * 1.4) * (0.14 + uv.y * 0.50);
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uT;
      uniform vec3 uRuh;
      varying vec2 vUv;
      varying float vOmur;
      varying float vFaz;
      void main() {
        // AAA Sinematik Keskin VFX Ruh İzi: sis/duman YOK — 3 katmanlı yüksek kontrast!
        float xM = abs(vUv.x - 0.5) * 2.0;
        // Hafif S-kıvrımlı akış çizgisi
        float akis = sin(vUv.y * 9.5 - uT * 6.5 + vFaz) * (0.04 + vUv.y * 0.14);
        float xA = abs((vUv.x - 0.5) * 2.0 - akis);

        // Sivri alev/ruh silueti (altta geniş keskin enerji tabanı, üstte jilet gibi sivrilen uç)
        float en = mix(0.88, 0.04, pow(vUv.y, 0.68));
        float dis = 1.0 - smoothstep(en * 0.78, en, xA);
        // Parlak iç çekirdek + iki yanda ince keskin enerji damarı
        float cekirdek = 1.0 - smoothstep(0.0, en * 0.34, xA);
        float damar = exp(-pow((xM - en * 0.58) / 0.11, 2.0)) * (1.0 - smoothstep(0.55, 0.96, vUv.y));
        // Yukarı doğru koşan keskin ışık nabızları (sinematik hız hissi!)
        float nabiz = 0.72 + 0.28 * sin(vUv.y * 22.0 - uT * 12.0 + vFaz * 1.3);
        float kivilcim = step(0.88, fract(sin(floor(vUv.y * 14.0 - uT * 5.0 + vFaz) * 91.7) * 43758.5)) * (1.0 - smoothstep(0.0, 0.22, xA)) * smoothstep(0.35, 0.85, vUv.y);

        float dik = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
        float omur = sin(clamp(vOmur, 0.0, 1.0) * 3.14159);

        // 3 renkli sinematik kontrast: koyu abis mavi dış -> canlı turkuaz kenar -> akkor beyaz çekirdek
        vec3 koyuMavi = vec3(0.02, 0.18, 0.28);
        vec3 col = mix(koyuMavi, uRuh * 1.45, clamp(dis * 0.85 + damar * 0.9, 0.0, 1.0));
        col = mix(col, vec3(0.94, 1.0, 1.0), clamp(cekirdek * 0.88 + kivilcim * 0.95, 0.0, 1.0));

        float a = clamp((dis * (0.58 + 0.42 * cekirdek) + damar * 0.55 + kivilcim * 0.75) * dik * omur * nabiz, 0.0, 0.98);
        if (a < 0.015) discard;
        gl_FragColor = vec4(col * a, a);
      }`
  });

  const aOmurArr = new Float32Array(MAX);
  const aFazArr = new Float32Array(MAX);
  const aOmurAttr = new THREE.InstancedBufferAttribute(aOmurArr, 1);
  const aFazAttr = new THREE.InstancedBufferAttribute(aFazArr, 1);
  aOmurAttr.setUsage(THREE.DynamicDrawUsage);
  aFazAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aOmur', aOmurAttr);
  geo.setAttribute('aFaz', aFazAttr);

  const im = new THREE.InstancedMesh(geo, mat, MAX);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  im.renderOrder = 5;
  im.count = 0;
  S.add(im);

  const havuz = Array.from({ length: MAX }, () => ({
    aktif: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rotY: 0, olc: 1, t: 0, omur: 2.4, faz: 0
  }));
  let imlec = 0;
  const _m4 = new THREE.Matrix4(), _p = V(0, 0, 0), _q = new THREE.Quaternion(), _s = V(1, 1, 1), _Y = V(0, 1, 0);

  function birak(x, z, gemiH, olcek = 1.0, yasOran = 0.0) {
    const r = havuz[imlec];
    imlec = (imlec + 1) % MAX;
    r.aktif = true;
    // 3B arkadan abis ruh izi %25 azaltıldı (aynı görsel kalite, daha temiz sarmal okunurluğu!)
    r.omur = 1.35 + Math.random() * 0.60;
    const t0 = Math.max(0, Math.min(0.92, yasOran)) * r.omur;
    const cH = Math.cos(gemiH), sH = Math.sin(gemiH);
    const yanHiz = (Math.random() - 0.5) * 0.22;
    const yanOfs = (Math.random() - 0.5) * 0.55;
    r.vx = -cH * (2.6 + Math.random() * 1.4) + sH * yanHiz;
    r.vy = 0.45 + Math.random() * 0.55;
    r.vz = sH * (2.6 + Math.random() * 1.4) + cH * yanHiz;
    r.x = x + sH * yanOfs + r.vx * t0;
    r.y = 0.15 + r.vy * t0 * (1.0 - yasOran * 0.25);
    r.z = z + cH * yanOfs + r.vz * t0;
    r.rotY = Math.random() * Math.PI * 2;
    r.olc = olcek * (0.84 + Math.random() * 0.42);
    r.t = t0;
    r.faz = Math.random() * 6.28;
  }

  function sifirla() {
    for (const r of havuz) r.aktif = false;
    im.count = 0;
    im.instanceMatrix.needsUpdate = true;
  }

  function tonUygula(hex) {
    mat.uniforms.uRuh.value.setHex(hex);
  }

  function guncelle(dt, tGercek) {
    mat.uniforms.uT.value = tGercek;
    let c = 0;
    for (let i = 0; i < MAX; i++) {
      const r = havuz[i];
      if (!r.aktif) continue;
      r.t += dt;
      if (r.t >= r.omur) { r.aktif = false; continue; }
      const u = r.t / r.omur;
      r.x += r.vx * dt;
      r.y += r.vy * dt * (1.0 - u * 0.45);
      r.z += r.vz * dt;
      const suY = dalga(r.x, r.z, tGercek);
      const sc = r.olc * (0.58 + u * 0.82);
      _p.set(r.x, suY + r.y, r.z);
      _q.setFromAxisAngle(_Y, r.rotY + u * 1.15);
      _s.set(sc, sc * (0.85 + u * 0.55), sc);
      _m4.compose(_p, _q, _s);
      im.setMatrixAt(c, _m4);
      aOmurArr[c] = u;
      aFazArr[c] = r.faz;
      c++;
    }
    im.count = c;
    im.instanceMatrix.needsUpdate = true;
    aOmurAttr.needsUpdate = true;
    aFazAttr.needsUpdate = true;
  }

  return { birak, guncelle, sifirla, tonUygula };
}

// =============================================================================
// 3. AAA 3B GÜLLE ÇARPMA PATLAMASI (310m KAMERADAN NET OKUNAN ALEV + ŞOK HALKASI + KIVILCIM + FLAŞ)
// • Zero-GC ön-ayrılmış 8 patlama slotu (aynı anda birden fazla gemiden gelen borda salvosu!)
// • Merkezde sıcak altın-turuncu + abis turkuaz çekirdek alev küresi, genişleyen su şok diski ve anlık ışık flaşı
// =============================================================================
export function gullePatlamaKur(S, ruhHex = 0x14f0ff, isikYak = null) {
  const MAX_SLOT = 8;
  const grup = new THREE.Group();
  S.add(grup);

  const alevGeo = new THREE.IcosahedronGeometry(1.0, 2);
  const dumanGeo = new THREE.IcosahedronGeometry(1.0, 1);
  const sokGeo = new THREE.PlaneGeometry(2.0, 2.0);
  sokGeo.rotateX(-Math.PI / 2);

  // Sıcak barut-abis patlama şok halkası dokusu
  const sokCv = document.createElement('canvas');
  sokCv.width = sokCv.height = 128;
  const sc = sokCv.getContext('2d');
  const g1 = sc.createRadialGradient(64, 64, 18, 64, 64, 62);
  g1.addColorStop(0.0, 'rgba(255,245,210,0.0)');
  g1.addColorStop(0.45, 'rgba(255,175,78,0.18)');
  g1.addColorStop(0.74, 'rgba(255,220,140,0.96)');
  g1.addColorStop(0.88, 'rgba(20,240,255,0.72)');
  g1.addColorStop(1.0, 'rgba(20,240,255,0.0)');
  sc.fillStyle = g1;
  sc.fillRect(0, 0, 128, 128);
  const sokTex = new THREE.CanvasTexture(sokCv);

  const slotlar = Array.from({ length: MAX_SLOT }, () => {
    const cekMat = new THREE.MeshBasicMaterial({
      color: 0xfff0b8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const alevMat = new THREE.MeshBasicMaterial({
      color: 0xff6e1a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const dumanMat = new THREE.MeshBasicMaterial({
      color: 0x0b161f, transparent: true, opacity: 0, depthWrite: false
    });
    const sokMat = new THREE.MeshBasicMaterial({
      map: sokTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const cek = new THREE.Mesh(alevGeo, cekMat);
    const alev = new THREE.Mesh(alevGeo, alevMat);
    const duman = new THREE.Mesh(dumanGeo, dumanMat);
    const sok = new THREE.Mesh(sokGeo, sokMat);
    cek.renderOrder = 18;
    alev.renderOrder = 17;
    duman.renderOrder = 15;
    sok.renderOrder = 16;
    cek.visible = alev.visible = duman.visible = sok.visible = false;
    grup.add(cek, alev, duman, sok);
    return {
      aktif: false, x: 0, y: 0, z: 0, t: 0, omur: 1.05, olcek: 1.0, rot: 0,
      cek, alev, duman, sok, cekMat, alevMat, dumanMat, sokMat
    };
  });
  let imlec = 0;

  function patlat(x, z, y = 3.2, olcek = 1.0) {
    const sl = slotlar[imlec];
    imlec = (imlec + 1) % MAX_SLOT;
    sl.aktif = true;
    sl.x = x + (Math.random() - 0.5) * 2.8;
    sl.y = y + Math.random() * 1.4;
    sl.z = z + (Math.random() - 0.5) * 2.8;
    sl.t = 0;
    sl.omur = 0.92 + Math.random() * 0.28;
    sl.olcek = olcek * (0.92 + Math.random() * 0.25);
    sl.rot = Math.random() * 6.28;
    sl.cek.visible = sl.alev.visible = sl.duman.visible = sl.sok.visible = true;
    if (isikYak) isikYak(sl.x, sl.y + 2.8, sl.z, 3.2 * sl.olcek, 0.22);
  }

  function sifirla() {
    for (const sl of slotlar) {
      sl.aktif = false;
      sl.cek.visible = sl.alev.visible = sl.duman.visible = sl.sok.visible = false;
    }
  }

  function tonUygula(hex) {
    for (const sl of slotlar) sl.sokMat.color.setHex(0xffffff).lerp(new THREE.Color(hex), 0.24);
  }

  function guncelle(dt) {
    let maxFlas = 0;
    let fxX = 0, fxY = 5, fxZ = 0;
    for (let i = 0; i < MAX_SLOT; i++) {
      const sl = slotlar[i];
      if (!sl.aktif) continue;
      sl.t += dt;
      if (sl.t >= sl.omur) {
        sl.aktif = false;
        sl.cek.visible = sl.alev.visible = sl.duman.visible = sl.sok.visible = false;
        continue;
      }
      const u = sl.t / sl.omur;
      const e = 1.0 - Math.pow(1.0 - u, 2.4);
      const s = sl.olcek;

      // 1) Beyaz-altın kör edici çekirdek patlaması (ilk 0.35s)
      const uCek = Math.min(1, u / 0.36);
      sl.cek.position.set(sl.x, sl.y + e * 2.2, sl.z);
      sl.cek.scale.setScalar((2.4 + uCek * 4.8) * s);
      sl.cekMat.opacity = Math.pow(1.0 - uCek, 1.5) * 0.96;

      // 2) Turuncu-kızıl ateş topu (0..0.68s)
      const uAlev = Math.min(1, u / 0.68);
      sl.alev.position.set(sl.x, sl.y + e * 3.8, sl.z);
      sl.alev.rotation.set(sl.rot + u * 2.2, sl.rot * 1.3 + u * 1.7, 0);
      sl.alev.scale.set((3.0 + uAlev * 6.8) * s, (2.6 + uAlev * 6.0) * s, (3.0 + uAlev * 6.8) * s);
      sl.alevMat.opacity = Math.pow(1.0 - uAlev, 1.35) * 0.88;

      // 3) Yükselen koyu barut dumanı küresi (0.12..1.0s)
      sl.duman.position.set(sl.x, sl.y + 1.4 + e * 7.8, sl.z);
      sl.duman.rotation.y = sl.rot - u * 1.2;
      sl.duman.scale.setScalar((2.6 + e * 8.6) * s);
      sl.dumanMat.opacity = Math.sin(Math.min(1, u * 3.2) * Math.PI * 0.5) * Math.pow(1.0 - u, 1.2) * 0.68;

      // 4) Genişleyen parlak yatay şok halkası (310m kamerada anında patlama darbesini hissettirir!)
      sl.sok.position.set(sl.x, Math.max(0.55, sl.y * 0.35), sl.z);
      sl.sok.scale.setScalar((3.8 + e * 14.5) * s);
      sl.sokMat.opacity = Math.pow(1.0 - u, 1.45) * 0.95;
    }
  }

  return { patlat, guncelle, sifirla, tonUygula };
}
