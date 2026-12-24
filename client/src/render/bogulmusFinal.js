// BOĞULMUŞ FİLO — AAA RUH HASADI & 3 SEÇENEKLİ OYUNCU FİNALİ MODÜLÜ
// 1. AAA Ruh Hasadı (0:29.5–0:35.2): Oyuncu gemisinden Dipsiz Hükümdar'ın kıç Abis Kasası'na
//    sarmal akan 4 adet 3B GLSL spektral ruh + altın hazine akımı, kasa emiş girdabı ve mühür şoku.
// 2. 3 Seçenekli AAA Oyuncu Finali:
//    • 'batis'      — Abise Batış: Altında açılan devasa koyu abis girdabıyla burun üstü suya gömülüp yutulma
//    • 'donusum'    — Lanete Dönüşüm: Adım adım koyu lanetli abis ahşabı & hayalet yelkenine dönüşüp filoyla abise dalış
//    • 'parcalanma' — Parçalanıp Dağılma: 3 zincirleme patlama -> 36 parçalı 3B direk/tahta/top enkaz infilakı & batış
import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const qst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

// =============================================================================
// 1. AAA RUH HASADI: 4 SARMAL 3B SPEKTRAL RUH AKIMI + ABİS KASASI EMİŞ GİRDABI
// =============================================================================
const AKIM_SAYI = 4;
const AKIM_SEG = 38;

function akimSeritKur(ruhHex, faz, altinKarisim) {
  const pos = new Float32Array((AKIM_SEG + 1) * 2 * 3);
  const uv = new Float32Array((AKIM_SEG + 1) * 2 * 2);
  const idx = [];
  for (let i = 0; i <= AKIM_SEG; i++) {
    const u = i / AKIM_SEG;
    uv[i * 4] = u; uv[i * 4 + 1] = 0;
    uv[i * 4 + 2] = u; uv[i * 4 + 3] = 1;
    if (i < AKIM_SEG) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uGuc: { value: 0 },
      uFaz: { value: faz },
      uAltin: { value: altinKarisim },
      uRuh: { value: new THREE.Color(ruhHex) }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc, uFaz, uAltin;
      uniform vec3 uRuh;
      varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
      void main(){
        if (uGuc < 0.005) discard;
        // Şerit boyunca hızla Dipsiz Hükümdar'ın kasasına akan çok katmanlı ruh damarları
        float kenar = 1.0 - abs(vUv.y * 2.0 - 1.0);
        float cekirdek = pow(max(0.0, kenar), 2.4);
        float inceKenar = smoothstep(0.0, 0.45, kenar);
        float uclar = smoothstep(0.0, 0.09, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));

        float akis1 = vn(vec2(vUv.x * 11.0 - uT * 5.8 + uFaz, vUv.y * 3.5));
        float akis2 = vn(vec2(vUv.x * 22.0 - uT * 9.4 - uFaz * 1.7, vUv.y * 5.0 + akis1));
        float dalga = 0.55 + 0.45 * sin(vUv.x * 24.0 - uT * 11.0 + uFaz * 3.0);
        // Parlayan ruh düğümleri (hazine & ruh özü kümeleri kasaya doğru uçar!)
        float dugum = pow(max(0.0, sin(vUv.x * 9.5 - uT * 6.4 + uFaz * 2.3)), 6.0);

        vec3 altinRenk = vec3(1.0, 0.84, 0.42);
        vec3 bazRenk = mix(uRuh, altinRenk, clamp(uAltin * (0.45 + 0.55 * akis2) + dugum * 0.45, 0.0, 0.85));
        vec3 col = mix(bazRenk * 0.85, vec3(0.94, 0.99, 1.0), cekirdek * (0.42 + 0.45 * dugum));

        float a = uclar * inceKenar * (0.32 + 0.68 * akis1) * dalga * (0.58 + 0.72 * cekirdek + 0.55 * dugum) * uGuc;
        gl_FragColor = vec4(col * a * 1.25, clamp(a, 0.0, 0.95));
      }`
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 15;
  mesh.visible = false;
  return { mesh, geo, pos, mat, faz };
}

function kasaGirdapKur(ruhHex) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uGuc: { value: 0 }, uMuhur: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc, uMuhur; uniform vec3 uRuh; varying vec2 vP;
      void main(){
        if (uGuc < 0.005 && uMuhur < 0.005) discard;
        float r = length(vP) / 6.5;
        if (r > 1.0) discard;
        float ang = atan(vP.y, vP.x);
        // Kasanın içine doğru dönen 5 kollu ruh emiş spirali
        float spiral = 0.5 + 0.5 * sin(ang * 5.0 + r * 12.0 - uT * 9.5);
        float halka = exp(-pow((r - 0.34) / 0.22, 2.0)) * (0.45 + 0.55 * spiral);
        float cekirdek = exp(-r * r * 14.0);
        float muhurSok = exp(-pow((r - (0.2 + (1.0 - uMuhur) * 0.78)) / 0.08, 2.0)) * uMuhur;
        vec3 col = mix(uRuh, vec3(1.0, 0.88, 0.52), cekirdek * 0.55 + spiral * 0.18);
        col = mix(col, vec3(0.95, 1.0, 1.0), muhurSok * 0.8);
        float a = clamp((halka * 0.78 + cekirdek * 0.92) * uGuc + muhurSok * 0.95, 0.0, 1.0) * (1.0 - smoothstep(0.72, 1.0, r));
        gl_FragColor = vec4(col * a * 1.2, a);
      }`
  });
  const disk = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), mat);
  disk.rotation.x = -Math.PI / 2;
  disk.renderOrder = 15;
  disk.visible = false;

  // Abis Kasası'ndan göğe yükselen ince ruh emiş sütunu
  const sutunMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uGuc: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc; uniform vec3 uRuh; varying vec2 vUv;
      void main(){
        if (uGuc < 0.005) discard;
        float dik = smoothstep(0.0, 0.18, vUv.y) * pow(1.0 - vUv.y, 1.8);
        float akis = 0.55 + 0.45 * sin(vUv.x * 18.84 + vUv.y * 10.0 + uT * 9.0);
        vec3 col = mix(uRuh, vec3(0.92, 0.99, 1.0), (1.0 - vUv.y) * 0.45);
        float a = dik * akis * uGuc * 0.44;
        gl_FragColor = vec4(col * a, a);
      }`
  });
  const sutun = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 1.1, 14, 16, 1, true), sutunMat);
  sutun.renderOrder = 14;
  sutun.visible = false;

  return { disk, sutun, mat, sutunMat };
}

// =============================================================================
// 2. OYUNCU GEMİSİ İÇİN 3 FARKLI AAA FİNAL SİSTEMİ
// =============================================================================
// A) Final 1 (Abise Batış): Oyuncu altında açılan devasa koyu abis yutma girdabı
function oyuncuGirdapKur(ruhHex) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uGuc: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc; uniform vec3 uRuh; varying vec2 vP;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y); }
      const mat2 M = mat2(0.8, -0.6, 0.6, 0.8);
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = M * p * 2.02 + vec2(3.1, 5.7); a *= 0.5; } return s; }
      void main(){
        if (uGuc < 0.005) discard;
        float dist = length(vP) / 28.0;
        if (dist > 1.0) discard;
        float ang = atan(vP.y, vP.x);
        float don = -uT * 2.1 + (1.0 - dist) * 5.4;
        vec2 sp = mat2(cos(don), -sin(don), sin(don), cos(don)) * (vP * 0.11);
        float b = fbm(sp + vec2(uT * 0.3, -uT * 0.2));
        float spiral = 0.5 + 0.5 * sin(ang * 4.0 + dist * 13.0 - uT * 5.2 + b * 2.4);
        float icDelik = (1.0 - smoothstep(0.0, 0.44, dist)) * 0.96;
        float ruhHalka = exp(-pow((dist - 0.48 + (b - 0.5) * 0.14) / 0.14, 2.0)) * (0.45 + 0.55 * spiral);
        float kopuk = exp(-pow((dist - 0.66 + (b - 0.5) * 0.18) / 0.13, 2.0)) * smoothstep(0.24, 0.78, b);
        float disYum = 1.0 - smoothstep(0.68, 1.0, dist);
        vec3 col = mix(vec3(0.002, 0.007, 0.012), uRuh, clamp(ruhHalka * 0.92, 0.0, 1.0));
        col = mix(col, vec3(0.82, 0.97, 1.0), clamp(kopuk * 0.78, 0.0, 0.85));
        float a = clamp((icDelik + ruhHalka * 0.74 + kopuk * 0.68) * disYum * uGuc, 0.0, 0.94);
        gl_FragColor = vec4(col, a);
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.17;
  mesh.renderOrder = 4;
  mesh.visible = false;
  return { mesh, mat };
}

// B) Final 2 (Lanete Dönüşüm): Oyuncu gemisi materyallerini kopyalayıp adım adım lanetli hayalet gemisine dönüştürür!
function donusumHazirla(oyuncuKok, kesmeDuzlemi, ruhHex) {
  const kayitlar = [];
  const gorulen = new Map();
  oyuncuKok.traverse(o => {
    if (!o.isMesh || !o.material) return;
    const eski = o.material;
    let yeni = gorulen.get(eski);
    if (!yeni) {
      yeni = eski.clone();
      if (kesmeDuzlemi) {
        yeni.clippingPlanes = [kesmeDuzlemi];
        yeni.clipShadows = true;
      }
      gorulen.set(eski, yeni);
      const kumasMi = !!o.userData?.kumas;
      kayitlar.push({
        mat: yeni,
        kumasMi,
        bazRenk: yeni.color ? yeni.color.clone() : new THREE.Color(1, 1, 1),
        bazEm: yeni.emissive ? yeni.emissive.clone() : null,
        bazEmGuc: yeni.emissiveIntensity ?? 0,
        bazRough: yeni.roughness ?? 0.65
      });
    }
    o.material = yeni;
  });

  // Dönüşüm sırasında gemiyi saran yükselen sarmal lanet aurası
  const auraMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uGuc: { value: 0 }, uRuh: { value: new THREE.Color(ruhHex) } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uT, uGuc; uniform vec3 uRuh; varying vec2 vUv;
      void main(){
        if (uGuc < 0.005) discard;
        float s1 = pow(0.5 + 0.5 * sin(vUv.x * 18.84 - vUv.y * 9.0 - uT * 6.5), 2.5);
        float s2 = pow(0.5 + 0.5 * sin(vUv.x * 31.4 + vUv.y * 12.0 - uT * 8.2), 3.0);
        float dik = smoothstep(0.0, 0.16, vUv.y) * pow(1.0 - vUv.y, 1.35);
        vec3 col = mix(uRuh, vec3(0.86, 0.99, 1.0), s2 * 0.6);
        float a = (s1 * 0.52 + s2 * 0.42) * dik * uGuc;
        gl_FragColor = vec4(col * a, clamp(a, 0.0, 0.85));
      }`
  });
  const auraMesh = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 7.2, 20, 24, 1, true), auraMat);
  auraMesh.renderOrder = 14;
  auraMesh.visible = false;

  const _koyuGovde = new THREE.Color(0x163344);
  const _koyuYelken = new THREE.Color(0x0b1c26);
  const _ruhCol = new THREE.Color(ruhHex);

  function uygula(oran, tGercek, ruhColorHex, oyPos, auraGuc) {
    _ruhCol.setHex(ruhColorHex);
    auraMat.uniforms.uRuh.value.copy(_ruhCol);
    auraMat.uniforms.uT.value = tGercek;
    auraMat.uniforms.uGuc.value = auraGuc;
    auraMesh.visible = auraGuc > 0.01;
    if (auraMesh.visible) {
      auraMesh.position.set(oyPos.x, Math.max(0, oyPos.y) + 8.0, oyPos.z);
      auraMesh.rotation.y = tGercek * 0.9;
    }

    const nefes = 0.85 + 0.22 * Math.sin(tGercek * 4.2);
    for (const k of kayitlar) {
      if (k.mat.color) {
        k.mat.color.copy(k.bazRenk).lerp(k.kumasMi ? _koyuYelken : _koyuGovde, oran);
      }
      if (k.bazEm && k.mat.emissive) {
        k.mat.emissive.copy(k.bazEm).lerp(_ruhCol, oran);
        k.mat.emissiveIntensity = lerp(k.bazEmGuc, (k.kumasMi ? 0.55 : 0.34) * nefes, oran);
      }
      if (typeof k.mat.roughness === 'number') {
        k.mat.roughness = lerp(k.bazRough, k.kumasMi ? 0.88 : 0.32, oran);
      }
    }
  }

  return { auraMesh, auraMat, uygula };
}

// C) Final 3 (Parçalanıp Dağılma): 36 parçalı 3B direk, kıymık tahta, top namlusu ve yırtık yelken enkazı!
function enkazSistemiKur(S, ruhHex) {
  const grup = new THREE.Group();
  grup.visible = false;

  // Yırtık ve yanık kenarlı gerçek kumaş dokusu (asla düz dikdörtgen kart görünmez!)
  const yCv = document.createElement('canvas'); yCv.width = yCv.height = 128;
  const yg = yCv.getContext('2d');
  yg.clearRect(0, 0, 128, 128);
  yg.beginPath();
  yg.moveTo(14, 10); yg.lineTo(68, 18); yg.lineTo(114, 12); yg.lineTo(106, 52);
  yg.lineTo(118, 92); yg.lineTo(84, 114); yg.lineTo(58, 96); yg.lineTo(30, 118);
  yg.lineTo(10, 74); yg.lineTo(22, 42); yg.closePath();
  const yGr = yg.createRadialGradient(64, 62, 12, 64, 64, 64);
  yGr.addColorStop(0, '#c8bca2');
  yGr.addColorStop(0.68, '#7a6852');
  yGr.addColorStop(0.92, '#241912');
  yGr.addColorStop(1, '#120b08');
  yg.fillStyle = yGr; yg.fill();
  yg.strokeStyle = 'rgba(255, 110, 42, 0.55)'; yg.lineWidth = 3; yg.stroke();
  const yirtikTex = new THREE.CanvasTexture(yCv);
  yirtikTex.colorSpace = THREE.SRGBColorSpace;

  const tahtaMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.78, metalness: 0.08 });
  const yanikMat = new THREE.MeshStandardMaterial({ color: 0x161210, emissive: new THREE.Color(0xff521a), emissiveIntensity: 0.35, roughness: 0.82 });
  const demirMat = new THREE.MeshStandardMaterial({ color: 0x263440, roughness: 0.38, metalness: 0.82 });
  const kumasMat = new THREE.MeshStandardMaterial({
    map: yirtikTex, alphaTest: 0.32, color: 0xd6cab4,
    emissive: new THREE.Color(ruhHex), emissiveIntensity: 0.08,
    side: THREE.DoubleSide, roughness: 0.90
  });

  const parcalar = [];
  let seed = 7331;
  const rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // 3 kırık ana direk + 4 kırık seren + 6 fırlayan top namlusu + 19 gövde tahtası/kaburga + 4 yırtık yelken parçası = 36 parça
  for (let i = 0; i < 36; i++) {
    let geo, mat;
    if (i < 3) {
      // Dev kırık direk parçası
      geo = new THREE.CylinderGeometry(0.18, 0.34, 6.2 + rn() * 3.8, 7);
      mat = i === 1 ? yanikMat : tahtaMat;
    } else if (i < 7) {
      // Kırık seren / civadra
      geo = new THREE.CylinderGeometry(0.11, 0.15, 4.2 + rn() * 2.5, 6);
      mat = tahtaMat;
    } else if (i < 13) {
      // Savrulan demir top namlusu
      geo = new THREE.CylinderGeometry(0.16, 0.24, 1.55, 7);
      mat = demirMat;
    } else if (i < 32) {
      // Parçalanmış gövde kalası & yanık kaburga tahtası
      geo = new THREE.BoxGeometry(1.6 + rn() * 3.2, 0.18 + rn() * 0.24, 0.48 + rn() * 0.72);
      mat = i % 3 === 0 ? yanikMat : tahtaMat;
    } else {
      // Kıvrılmış yırtık-yanık yelken bezi parçası
      geo = new THREE.PlaneGeometry(2.4 + rn() * 2.0, 1.9 + rn() * 1.6, 3, 3);
      const gp = geo.attributes.position;
      for (let k = 0; k < gp.count; k++) {
        gp.setZ(k, Math.sin(gp.getX(k) * 1.4 + i) * 0.32 + Math.cos(gp.getY(k) * 1.6) * 0.24);
      }
      geo.computeVertexNormals();
      mat = kumasMat;
    }
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    grup.add(m);

    // Deterministik patlama başlangıç konumu, hızı ve 3B takla dönme hızı (zaman çubuğu sarılınca birebir tutar!)
    const aci = (i / 36) * Math.PI * 2 + (rn() - 0.5) * 0.45;
    const yatayHiz = (i < 3 ? 4.5 : i < 13 ? 8.5 : 10.5) + rn() * 12.5;
    const dikeyHiz = (i < 3 ? 9.5 : 11.5) + rn() * 14.5;
    parcalar.push({
      m,
      x0: (rn() - 0.5) * 11.0,
      y0: 1.8 + rn() * (i < 7 ? 7.5 : 3.5),
      z0: (rn() - 0.5) * 4.2,
      vx: Math.cos(aci) * yatayHiz,
      vy: dikeyHiz,
      vz: Math.sin(aci) * yatayHiz,
      rx0: rn() * 6.28, ry0: rn() * 6.28, rz0: rn() * 6.28,
      vrx: (rn() - 0.5) * 7.2, vry: (rn() - 0.5) * 6.4, vrz: (rn() - 0.5) * 7.2,
      suCarpti: false
    });
  }

  S.add(grup);

  function sifirla() {
    for (const p of parcalar) p.suCarpti = false;
  }

  function guncelle(T, tGercek, oyX, oyZ, anlik, onSuCarpma, tInfilak = 38.80) {
    const dtE = T - tInfilak;
    if (dtE < 0 || dtE > 10.5) {
      grup.visible = false;
      return;
    }
    grup.visible = true;
    // Kor parlaklığı zamanla soğur
    yanikMat.emissiveIntensity = Math.max(0.0, 0.85 * (1.0 - st(0.0, 3.8, dtE)));

    const grav = 19.5;
    for (let i = 0; i < parcalar.length; i++) {
      const p = parcalar[i];
      // Analitik balistik uçuş -> suya çarpma anı -> suda çalkalanıp yavaşça batma (zaman kaydırma 100% deterministik!)
      const tCarp = (p.vy + Math.sqrt(Math.max(0.01, p.vy * p.vy + 2 * grav * p.y0))) / grav;
      if (dtE < tCarp) {
        const x = oyX + p.x0 + p.vx * dtE;
        const z = oyZ + p.z0 + p.vz * dtE;
        const y = p.y0 + p.vy * dtE - 0.5 * grav * dtE * dtE;
        p.m.position.set(x, y, z);
        p.m.rotation.set(p.rx0 + p.vrx * dtE, p.ry0 + p.vry * dtE, p.rz0 + p.vrz * dtE);
        p.m.visible = true;
      } else {
        const tSu = dtE - tCarp;
        // Suya vurduktan sonra sürtünmeyle yavaşlayarak yayılır ve 3.5sn sonra dibe batar
        const suruk = (1.0 - Math.exp(-tSu * 1.45)) / 1.45;
        const x = oyX + p.x0 + p.vx * tCarp + p.vx * 0.22 * suruk;
        const z = oyZ + p.z0 + p.vz * tCarp + p.vz * 0.22 * suruk;
        const suY = dalga(x, z, tGercek);
        const batis = st(2.6, 7.6, tSu) * 3.8;
        p.m.position.set(x, suY - 0.12 - batis + Math.sin(tGercek * 2.4 + i) * 0.16, z);
        p.m.rotation.set(
          p.rx0 + p.vrx * tCarp + Math.sin(tGercek * 1.7 + i) * 0.14,
          p.ry0 + p.vry * tCarp + tSu * 0.22,
          p.rz0 + p.vrz * tCarp + Math.cos(tGercek * 1.9 + i) * 0.12
        );
        p.m.visible = batis < 3.4;
        if (!anlik && !p.suCarpti && tSu < 0.35 && onSuCarpma) {
          p.suCarpti = true;
          onSuCarpma(x, z, i);
        }
      }
    }
  }

  return { grup, kumasMat, guncelle, sifirla };
}

// =============================================================================
// 3. BİRLEŞİK KONTROLCÜ: bogulmusFinalKur
// =============================================================================
export const FINALLER = [
  { id: 'batis',      ad: '1 · Abise Batış',      aciklama: 'Oyuncunun altında devasa abis girdabı açılır, gemi burun üstü suya gömülerek yutulur.' },
  { id: 'donusum',    ad: '2 · Lanete Dönüşüm',   aciklama: 'Oyuncu gemisi adım adım lanetlenip hayalet gemiye dönüşür ve Boğulmuş Filo ile abise dalar.' },
  { id: 'parcalanma', ad: '3 · Parçalanma',       aciklama: '3 zincirleme barut darbesiyle gemi 36 parçalı 3B enkaz infilakıyla havaya uçup dağılır.' }
];

export function bogulmusFinalKur(S, oyuncuKok, bossGemi, kesmeDuzlemi, { ruhHex = '#14f0ff', zaman = {} } = {}) {
  const Z = {
    hasatBas: zaman.hasatBas ?? 36.2,
    muhur: zaman.muhur ?? 41.40,
    hasatBit: zaman.hasatBit ?? 42.4,
    batisBas: zaman.batisBas ?? 36.6,
    batisBit: zaman.batisBit ?? 44.8,
    infilak: zaman.infilak ?? 38.80,
    geriBas: zaman.geriBas ?? 49.5,
    toplam: zaman.toplam ?? 51.31
  };
  // 1) AAA Ruh Hasadı 4 Sarmal Şerit + Kasa Emiş Girdabı
  const akimlar = Array.from({ length: AKIM_SAYI }, (_, i) => {
    const a = akimSeritKur(ruhHex, i * 1.57, i % 2 === 0 ? 0.52 : 0.16);
    S.add(a.mesh);
    return a;
  });
  const kasaGirdap = kasaGirdapKur(ruhHex);
  S.add(kasaGirdap.disk, kasaGirdap.sutun);

  // 2) 3 AAA Final bileşenleri (oyunda yalnız 'batis' çalışır -> 'donusum' ve 'parcalanma' tembel kurulur; oyuncu gemisinin shader malzemeleri gereksiz klonlanmaz!)
  const oyGirdap = oyuncuGirdapKur(ruhHex);
  S.add(oyGirdap.mesh);

  let donusum = null;
  let enkaz = null;
  let aktifTonHex = 0x14f0ff;
  const donusumAl = () => {
    if (!donusum) {
      donusum = donusumHazirla(oyuncuKok, kesmeDuzlemi, ruhHex);
      S.add(donusum.auraMesh);
    }
    return donusum;
  };
  const enkazAl = () => {
    if (!enkaz) {
      enkaz = enkazSistemiKur(S, ruhHex);
      enkaz.kumasMat.emissive.setHex(aktifTonHex);
    }
    return enkaz;
  };

  const tetik = { onPat1: false, onPat2: false, onPat3: false, anaInfilak: false, muhurKapandi: false };
  const _kasaW = V(0, 0, 0);
  const _pA = V(0, 0, 0);
  const _pB = V(0, 0, 0);
  const _dir = V(0, 0, 0);
  const _side = V(0, 0, 0);
  const _up = V(0, 1, 0);

  function sifirla() {
    tetik.onPat1 = tetik.onPat2 = tetik.onPat3 = tetik.anaInfilak = tetik.muhurKapandi = false;
    enkaz?.sifirla();
  }

  function tonUygula(ton) {
    const hex = ton?.ruhColor ?? 0x14f0ff;
    aktifTonHex = hex;
    for (const a of akimlar) a.mat.uniforms.uRuh.value.setHex(hex);
    kasaGirdap.mat.uniforms.uRuh.value.setHex(hex);
    kasaGirdap.sutunMat.uniforms.uRuh.value.setHex(hex);
    oyGirdap.mat.uniforms.uRuh.value.setHex(hex);
    if (enkaz) enkaz.kumasMat.emissive.setHex(hex);
  }

  function guncelle(T, tGercek, finalMod, oyState, oyFenerler, ton, anlik, olaylar = {}) {
    // ---- A) AAA RUH HASADI (36.2s -> 42.4s · 41.40s Kasa Mühür Darbesi!) ----
    const hasatAc = st(Z.hasatBas, Z.hasatBas + 1.3, T);
    const hasatBit = st(Z.muhur - 0.15, Z.hasatBit, T);
    const hasatGuc = hasatAc * (1.0 - hasatBit);
    const muhurDarbe = T >= Z.muhur - 0.12 && T <= Z.muhur + 0.95 ? Math.exp(-Math.pow((T - (Z.muhur + 0.08)) / 0.24, 2)) : 0.0;

    bossGemi.g.kok.updateMatrixWorld(true);
    // Dipsiz Hükümdar kıç güverte Mühürlü Abis Kasası dünya konumu
    _kasaW.set(-8.15, 7.6, 0);
    bossGemi.g.kok.localToWorld(_kasaW);

    kasaGirdap.disk.visible = (hasatGuc > 0.01 || muhurDarbe > 0.01) && bossGemi.g.kok.visible;
    kasaGirdap.sutun.visible = hasatGuc > 0.01 && bossGemi.g.kok.visible;
    if (kasaGirdap.disk.visible) {
      kasaGirdap.disk.position.set(_kasaW.x, _kasaW.y + 0.35, _kasaW.z);
      kasaGirdap.mat.uniforms.uT.value = tGercek;
      kasaGirdap.mat.uniforms.uGuc.value = hasatGuc;
      kasaGirdap.mat.uniforms.uMuhur.value = muhurDarbe;
      kasaGirdap.sutun.position.set(_kasaW.x, _kasaW.y + 7.2, _kasaW.z);
      kasaGirdap.sutunMat.uniforms.uT.value = tGercek;
      kasaGirdap.sutunMat.uniforms.uGuc.value = hasatGuc;
    }
    if (!anlik && T >= Z.muhur && !tetik.muhurKapandi) {
      tetik.muhurKapandi = true;
      if (olaylar.onMuhurKapan) olaylar.onMuhurKapan(_kasaW);
    }

    // 4 sarmal 3B ruh & altın hazine şeridi (oyuncudan Hükümdar'ın kasasına yükselip kıvrılarak akar!)
    _pA.set(oyState.x, Math.max(1.2, oyuncuKok.position.y + 3.2), oyState.z);
    _pB.copy(_kasaW);
    _dir.subVectors(_pB, _pA);
    const span = _dir.length() || 1;
    _dir.divideScalar(span);
    _side.crossVectors(_dir, _up).normalize();

    for (let i = 0; i < AKIM_SAYI; i++) {
      const a = akimlar[i];
      a.mesh.visible = hasatGuc > 0.01 && bossGemi.g.kok.visible;
      if (!a.mesh.visible) continue;
      a.mat.uniforms.uT.value = tGercek;
      a.mat.uniforms.uGuc.value = hasatGuc;

      const pos = a.pos;
      const faz = a.faz;
      const yayYuk = 12.5 + (i % 2) * 4.2;
      const helisR = 2.6 + (i % 2) * 1.3;
      for (let s = 0; s <= AKIM_SEG; s++) {
        const u = s / AKIM_SEG;
        const kemer = Math.sin(u * Math.PI);
        const th = u * 9.4 - tGercek * 4.4 + faz;
        const rH = helisR * kemer;
        // Kasa ucuna yaklaşırken daralıp kasaya emilir
        const en = lerp(1.55, 0.52, u) * (0.45 + 0.55 * kemer);

        const cx = lerp(_pA.x, _pB.x, u) + _side.x * Math.cos(th) * rH;
        const cy = lerp(_pA.y, _pB.y, u) + kemer * yayYuk + Math.sin(th) * rH * 0.72;
        const cz = lerp(_pA.z, _pB.z, u) + _side.z * Math.cos(th) * rH;

        const wx = _side.x * en * 0.55;
        const wy = en * 0.82;
        const wz = _side.z * en * 0.55;
        const k = s * 6;
        pos[k] = cx + wx; pos[k + 1] = cy + wy; pos[k + 2] = cz + wz;
        pos[k + 3] = cx - wx; pos[k + 4] = cy - wy; pos[k + 5] = cz - wz;
      }
      a.geo.attributes.position.needsUpdate = true;
    }

    // ---- B) 3 SEÇENEKLİ AAA OYUNCU FİNALİ ----
    const ruhHexNum = ton?.ruhColor ?? 0x14f0ff;

    if (finalMod === 'batis') {
      // 1 · ABİSE BATIŞ: Operatik zirvede açılan devasa koyu abis girdabıyla burun üstü yutulma!
      if (donusum) donusum.uygula(0, tGercek, ruhHexNum, oyuncuKok.position, 0);
      if (enkaz) enkaz.grup.visible = false;

      const gAc = st(Z.hasatBas, Z.hasatBas + 2.2, T) * (1.0 - st(Z.batisBit + 0.5, Z.toplam - 1.2, T));
      oyGirdap.mesh.visible = gAc > 0.01;
      if (oyGirdap.mesh.visible) {
        oyGirdap.mesh.position.set(oyState.x, 0.17, oyState.z);
        oyGirdap.mat.uniforms.uT.value = tGercek;
        oyGirdap.mat.uniforms.uGuc.value = gAc;
      }

      const bU = qst(Z.batisBas, Z.batisBit, T);
      const geriU = qst(Z.geriBas, Z.toplam, T);
      const batis = bU * (1.0 - geriU);
      oyuncuKok.visible = batis < 0.96;
      oyuncuKok.position.y -= batis * 17.5;
      oyuncuKok.rotation.z -= batis * 0.62;
      oyuncuKok.rotation.x += batis * 0.46;
      oyuncuKok.rotation.y += batis * 0.55;
      for (const fl of oyFenerler) {
        fl.color.setHex(0xffb454);
        fl.intensity = (1.0 - st(0.15, 0.65, batis)) * fl.userData.baz;
      }
      if (!anlik && batis > 0.08 && batis < 0.88 && olaylar.onBatisKopuk && Math.random() < 0.65) {
        olaylar.onBatisKopuk(oyState.x, oyState.z, batis);
      }

    } else if (finalMod === 'donusum') {
      // 2 · LANETE DÖNÜŞÜM
      oyGirdap.mesh.visible = false;
      if (enkaz) enkaz.grup.visible = false;

      const donOran = qst(Z.hasatBas, Z.muhur, T) * (1.0 - qst(Z.geriBas, Z.toplam, T));
      const auraGuc = st(Z.hasatBas, Z.hasatBas + 1.5, T) * (1.0 - st(Z.muhur, Z.muhur + 1.8, T));
      const dalisU = qst(Z.muhur + 0.4, Z.toplam - 2.6, T) * (1.0 - qst(Z.geriBas, Z.toplam, T));

      const hayaletKalkis = Math.sin(clamp((T - Z.hasatBas) / 4.8, 0, 1) * Math.PI) * 1.45;
      oyuncuKok.visible = dalisU < 0.96;
      oyuncuKok.position.y += hayaletKalkis - dalisU * 20.0;
      oyuncuKok.rotation.z -= dalisU * 0.38;

      donusumAl().uygula(donOran, tGercek, ruhHexNum, oyuncuKok.position, auraGuc);

      for (const fl of oyFenerler) {
        fl.color.setHex(0xffb454).lerp(new THREE.Color(ruhHexNum), donOran);
        fl.intensity = fl.userData.baz * (1.0 + donOran * 0.55) * (1.0 - dalisU);
      }
      if (!anlik && auraGuc > 0.1 && olaylar.onDonusumParca && Math.random() < 0.6) {
        olaylar.onDonusumParca(oyState.x, oyState.z, donOran);
      }

    } else {
      // 3 · PARÇALANIP DAĞILMA (zirve davul darbesinde dev infilak!)
      oyGirdap.mesh.visible = false;
      if (donusum) donusum.uygula(0, tGercek, ruhHexNum, oyuncuKok.position, 0);

      if (!anlik) {
        if (T >= Z.infilak - 0.85 && !tetik.onPat1) { tetik.onPat1 = true; olaylar.onAraPatlama?.(oyState.x + 3.2, oyState.z - 1.2, 1); }
        if (T >= Z.infilak - 0.45 && !tetik.onPat2) { tetik.onPat2 = true; olaylar.onAraPatlama?.(oyState.x - 2.8, oyState.z + 1.4, 2); }
        if (T >= Z.infilak - 0.10 && !tetik.onPat3) { tetik.onPat3 = true; olaylar.onAraPatlama?.(oyState.x + 0.4, oyState.z, 3); }
        if (T >= Z.infilak && !tetik.anaInfilak) { tetik.anaInfilak = true; olaylar.onAnaInfilak?.(oyState.x, oyState.z); }
      }

      const dagildi = T >= Z.infilak && T < Z.geriBas;
      oyuncuKok.visible = !dagildi;
      for (const fl of oyFenerler) {
        fl.color.setHex(0xffb454);
        fl.intensity = dagildi ? 0 : fl.userData.baz;
      }
      enkazAl().guncelle(T, tGercek, oyState.x, oyState.z, anlik, olaylar.onEnkazSu, Z.infilak);
    }

    return { hasatGuc, muhurDarbe };
  }

  return { guncelle, tonUygula, sifirla, kasaPos: _kasaW };
}
