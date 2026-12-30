import * as THREE from 'three';
import { rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';

// Rütbe 10 → 15 arası kesin ≤ 30.0m çaplı AAA Abis Filigran su yüzeyi çemberi
const RUTBE_HALKA_AYAR = {
  10: { cap: 23.5, kemer: 8,  uc: 4,  ana: 0xe61e2e, kor: 0xff6b4a, kara: 0.0,  hiz: 0.16, duman: 0.30, ad: 'Kan Kırmızısı · 8 Kemer' },
  11: { cap: 24.8, kemer: 12, uc: 8,  ana: 0xe81426, kor: 0xff5a3c, kara: 0.0,  hiz: 0.19, duman: 0.38, ad: 'Kan Kırmızısı · 12 Kemer' },
  12: { cap: 26.1, kemer: 16, uc: 8,  ana: 0xff1224, kor: 0xff4832, kara: 0.12, hiz: 0.22, duman: 0.50, ad: 'Danger Kırmızı · 16 Kemer' },
  13: { cap: 27.4, kemer: 16, uc: 8,  ana: 0xd90e22, kor: 0xff4234, kara: 0.68, hiz: 0.24, duman: 0.70, ad: 'Kırmızı → Obsidyen Tutulma' },
  14: { cap: 28.7, kemer: 16, uc: 12, ana: 0xc80a1c, kor: 0xff362e, kara: 0.88, hiz: 0.27, duman: 0.86, ad: 'Kara Obsidyen · Çift Rün' },
  15: { cap: 30.0, kemer: 16, uc: 16, ana: 0xd8081e, kor: 0xff4e38, kara: 1.00, hiz: 0.30, duman: 1.00, ad: '30m Zifiri Obsidyen Hükümdar' }
};

const SETLER = {
  '4lu': [10, 12, 14, 15],
  kizil: [10, 11, 12, 13],
  kara:  [12, 13, 14, 15]
};

let aktifMod = 'aaa';     // 'aaa' | 'eski'
let aktifSet = '4lu';
let aktifYogun = 'asil';  // 'asil' | 'guclu'
let refGoster = true;

const sariciEl = document.getElementById('sahne-sarici');
const izgaraEl = document.getElementById('izgara');
const glCanvas = document.getElementById('gl-canvas');

// Tek paylaşımlı WebGLRenderer (4 kartı setScissor ile 120 FPS çizer!)
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setScissorTest(true);

// ---- 1. Abis'in Laneti (disMuhurHalka) inceliğinde yüksek keskinlikli beyaz oyma maskesi (R: dış oyma, G: iç ters rün) ----
const maskeOnbellek = new Map();
function abisOymaMaskesiAl(sv) {
  if (maskeOnbellek.has(sv)) return maskeOnbellek.get(sv);
  const cfg = RUTBE_HALKA_AYAR[sv];
  const SZ = 1024, c = document.createElement('canvas');
  c.width = c.height = SZ;
  const g = c.getContext('2d'), cx = 512, cy = 512;
  g.clearRect(0, 0, SZ, SZ);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // KIRMIZI kanal (dış ana oyma — saat yönü) | YEŞİL kanal (iç ters dönen pusula rünleri — saat yönü tersi!)
  // Böylece TEK 1 dokuda 2 ters dönen sinematik katman yaşar!
  const daire = (r, w, renk, a = 1, kesik = null) => {
    g.save();
    g.strokeStyle = renk; g.globalAlpha = a; g.lineWidth = w;
    if (kesik) g.setLineDash(kesik);
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
  };

  // === DIŞ ANA OYMA (R kanalı: #ff0000) ===
  const DIS = '#ff0000';
  daire(444, 3.2, DIS, 0.96);
  daire(428, 1.8, DIS, 0.65);
  daire(406, 2.4, DIS, 0.85);
  daire(378, 1.5, DIS, 0.54);
  daire(417, 2.0, DIS, 0.72, [9, 14]);
  daire(392, 1.4, DIS, 0.48, [3, 13]);

  // 32 ince pusula / rünik derece çentiği (disMuhurHalka dili)
  for (let i = 0; i < 32; i++) {
    const ana = i % 4 === 0, orta = i % 2 === 0;
    const a = (i / 32) * Math.PI * 2;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.strokeStyle = DIS;
    g.globalAlpha = ana ? 0.94 : orta ? 0.58 : 0.34;
    g.lineWidth = ana ? 2.6 : 1.3;
    g.beginPath();
    g.moveTo(0, ana ? -460 : -448);
    g.lineTo(0, ana ? -414 : orta ? -426 : -433);
    g.stroke();
    g.restore();
  }

  // Kıvrımlı Abis taç kemerleri (R10: 8 → R11: 12 → R12-15: 16)
  for (let i = 0; i < cfg.kemer; i++) {
    const a = (i / cfg.kemer) * Math.PI * 2;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.strokeStyle = DIS; g.fillStyle = DIS;
    g.lineWidth = 2.0; g.globalAlpha = 0.86;
    g.beginPath();
    g.moveTo(0, -378);
    g.quadraticCurveTo(28, -398, 42, -412);
    g.quadraticCurveTo(20, -428, 0, -414);
    g.quadraticCurveTo(-20, -428, -42, -412);
    g.quadraticCurveTo(-28, -398, 0, -378);
    g.stroke();
    // İç zarif zıpkın elması
    g.globalAlpha = 0.72;
    g.beginPath();
    g.moveTo(0, -376); g.lineTo(5, -366); g.lineTo(0, -357); g.lineTo(-5, -366); g.closePath();
    g.stroke();
    g.restore();
  }

  // Ana yönlerde keskin Trident / Zıpkın uçları + Abis boynuzları
  for (let i = 0; i < cfg.uc; i++) {
    const ana = i % 2 === 0;
    const a = (i / cfg.uc) * Math.PI * 2;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.strokeStyle = DIS; g.fillStyle = DIS;
    g.globalAlpha = ana ? 0.98 : 0.7;
    g.lineWidth = ana ? 2.5 : 1.5;
    const ucY = ana ? -484 : -466;
    g.beginPath();
    g.moveTo(0, ucY);
    g.lineTo(ana ? 11 : 6.5, -444);
    g.lineTo(0, -426);
    g.lineTo(ana ? -11 : -6.5, -444);
    g.closePath();
    g.stroke();
    if (ana) {
      g.beginPath(); g.arc(0, -446, 3.6, 0, Math.PI * 2); g.fill();
      // İki zarif Abis trident boynuzu
      g.globalAlpha = 0.82; g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(-16, -444); g.quadraticCurveTo(-25, -455, -18, -468);
      g.moveTo(16, -444);  g.quadraticCurveTo(25, -455, 18, -468);
      g.stroke();
      // İç rünik yay
      g.globalAlpha = 0.65; g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, 366, -Math.PI * 0.5 - 0.22, -Math.PI * 0.5 + 0.22); g.stroke();
    }
    g.restore();
  }

  // === İÇ TERS DÖNEN RÜN HALKASI (G kanalı: #00ff00 — additive olarak aynı dokuda!) ===
  g.globalCompositeOperation = 'lighter';
  const IC = '#00ff00';
  daire(344, 2.2, IC, 0.76);
  daire(320, 1.4, IC, 0.54, [5, 14]);
  const rAdet = sv >= 14 ? 16 : sv >= 12 ? 12 : 8;
  for (let i = 0; i < rAdet; i++) {
    const a = (i / rAdet) * Math.PI * 2;
    g.save(); g.translate(cx, cy); g.rotate(a);
    g.strokeStyle = IC; g.fillStyle = IC;
    g.globalAlpha = i % 2 === 0 ? 0.88 : 0.52;
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(0, -356); g.lineTo(6.5, -342); g.lineTo(0, -330); g.lineTo(-6.5, -342); g.closePath();
    g.stroke();
    if (i % 2 === 0) { g.beginPath(); g.arc(0, -342, 2.4, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  g.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  maskeOnbellek.set(sv, tex);
  return tex;
}

// ---- 2. AAA GLSL Fragment Shader (Tek Quad = 2 Üçgen: 2 ters dönen oyma + akan kor dalgası + organik kara tutulma dumanı + darbe şoku!) ----
const AAA_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AAA_FRAG = `
  uniform sampler2D uMask;
  uniform float uT;
  uniform float uHiz;
  uniform float uKara;
  uniform float uDuman;
  uniform float uParlak;
  uniform float uDarbe; // 0..1 Ctrl+1 / ⌥+1 anlık şok dalgası
  uniform vec3 uAna;
  uniform vec3 uKor;
  varying vec2 vUv;

  float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec2 rotUv(vec2 uv, float ang) {
    vec2 p = uv - 0.5;
    float c = cos(ang), s = sin(ang);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c) + 0.5;
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0; // -1..1
    float r = length(p);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);

    // 1) Tek dokudan 2 ters dönen oyma katmanı (R: dış Abis filigran, G: iç ters rün çemberi)
    float oymaDis = texture2D(uMask, rotUv(vUv,  uT * uHiz)).r;
    float oymaIc  = texture2D(uMask, rotUv(vUv, -uT * uHiz * 0.72)).g;

    // 2) Oymanın içinden akan canlı kor / lav dalgası (statik çıkartma hissi sıfır!)
    float akis = 0.5 + 0.5 * sin(a * 3.0 - uT * 2.3 + sin(r * 10.0) * 0.6);
    float nabiz = 0.86 + 0.14 * sin(uT * 2.8 + a * 2.0);
    float darbeBoost = uDarbe > 0.001 ? (1.0 + sin(uDarbe * 3.14159) * 1.15) : 1.0;

    // 3) Organik dalgalanan dış aura & R13-15 zifiri obsidyen kara tutulma dumanı (Abis kir deformasyonu!)
    float kir = sin(a * 7.0 + uT * 1.3) * 0.032
              + sin(a * 13.0 - uT * 1.9) * 0.018
              + sin(a * 23.0 + uT * 0.9) * 0.009;
    float rk = r + kir;

    // Kara tutulma: R13-15'te suyun üstüne çöken yaşayan zifiri obsidyen karanlık gölge halkası
    float karaBand = smoothstep(0.42, 0.72, rk) * (1.0 - smoothstep(0.87, 1.00, rk));
    float karaDalga = 0.78 + 0.22 * sin(a * 9.0 - uT * 1.6 + r * 8.0);
    float karaAlpha = karaBand * karaDalga * uKara * 0.93;

    // Dış ince ateş/kor nefes halkası (R13-15'te kara kenarlı koyu kızıl)
    float disHale = exp(-pow((rk - 0.86) / 0.062, 2.0)) * (0.30 + 0.26 * akis) * uDuman;
    // Çevrede süzülen mikro kor kıvılcımları
    float kGrid = floor((a + 3.14159 + uT * 0.25) / 6.28318 * 48.0);
    float kRnd = hs(vec2(kGrid, 7.0));
    float kR = 0.83 + fract(kRnd * 13.7 + uT * 0.18) * 0.15;
    float kMask = step(0.68, kRnd) * exp(-pow((r - kR) / 0.016, 2.0)) * pow(max(0.0, sin((a + uT * 0.25) * 24.0)), 10.0) * uDuman;

    // 4) Ctrl+1 / ⌥+1 anlık çatlaklı şok dalgası (uDarbe 0 -> 1)
    float sokGuc = 0.0;
    if (uDarbe > 0.001 && uDarbe < 0.999) {
      float sR = mix(0.26, 0.96, pow(uDarbe, 0.65));
      float sKalin = mix(0.08, 0.022, uDarbe);
      float sHalka = exp(-pow((rk - sR) / sKalin, 2.0));
      float sCatlak = pow(max(0.0, cos(a * 9.0 + sin(r * 16.0) * 0.5)), 14.0) * smoothstep(0.2, sR, rk) * (1.0 - smoothstep(sR, sR + 0.08, rk));
      float sFade = pow(1.0 - uDarbe, 1.35) * smoothstep(0.0, 0.08, uDarbe);
      sokGuc = (sHalka * 1.25 + sCatlak * 0.9) * sFade;
    }

    // Renk birleşimi: R10-12 canlı kan kırmızısı, R13-15 zifiri obsidyen siyah + keskin kan-kor damarları (pembeleşme yok!)
    float oymaTop = clamp(oymaDis * 1.12 + oymaIc * 0.78, 0.0, 1.35);
    float korVurgu = pow(akis, 2.2) * 0.72 + sokGuc * 0.45;
    vec3 oymaBase = mix(uAna, mix(vec3(0.14, 0.04, 0.08), uAna, 0.42 + 0.58 * akis), uKara * 0.65);
    vec3 oymaRenk = mix(oymaBase, uKor, clamp(korVurgu, 0.0, 1.0));
    vec3 parilti = oymaRenk * (oymaTop * (0.94 + 0.34 * akis) * nabiz * uParlak * darbeBoost);
    parilti += mix(uAna, uKor, 0.35) * (disHale * (1.0 - uKara * 0.42) * 0.85 * uParlak);
    parilti += uKor * (kMask * 1.45 * uParlak);
    parilti += mix(uAna, uKor, 0.62) * (sokGuc * 1.35);

    float isikAlpha = clamp(oymaTop * 0.92 + disHale * 0.58 + kMask * 0.95 + sokGuc * 0.95, 0.0, 1.0);
    float sonAlpha = clamp(max(karaAlpha, isikAlpha), 0.0, 0.97);
    if (sonAlpha < 0.01) discard;

    // Kara tutulma tabanı zifiri siyah kalır; oyma çizgileri jilet gibi kızıl-kor olarak üstünde yanar
    vec3 karaTabanRenk = vec3(0.012, 0.008, 0.018);
    float cizgiKarisim = clamp(oymaTop * 1.15 + kMask + sokGuc + disHale * (1.0 - uKara * 0.6), 0.0, 1.0);
    vec3 sonRenk = mix(karaTabanRenk, parilti, cizgiKarisim);
    gl_FragColor = vec4(sonRenk, sonAlpha);
  }
`;

// Eski düz doku karşılaştırması için
const eskiMatOnbellek = new Map();
function eskiDuzMatAl(sv) {
  if (eskiMatOnbellek.has(sv)) return eskiMatOnbellek.get(sv);
  const cfg = RUTBE_HALKA_AYAR[sv];
  const tex = abisOymaMaskesiAl(sv);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMask: { value: tex }, uAna: { value: new THREE.Color(cfg.ana) }, uKara: { value: cfg.kara } },
    vertexShader: AAA_VERT,
    fragmentShader: `
      uniform sampler2D uMask; uniform vec3 uAna; uniform float uKara; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > 1.0) discard;
        float m = texture2D(uMask, vUv).r;
        float kb = smoothstep(0.54, 0.76, r) * (1.0 - smoothstep(0.84, 0.96, r)) * uKara * 0.78;
        float a = clamp(max(kb, m * 0.85), 0.0, 0.92);
        if (a < 0.01) discard;
        vec3 col = mix(vec3(0.02, 0.01, 0.03), uAna, clamp(m * 1.2, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  eskiMatOnbellek.set(sv, mat);
  return mat;
}

// ---- 3. 3D Su Yüzeyi & Stilize Kalyon Mini Sahnesi (Gerçek İzometrik Kamera) ----
const SU_FRAG = `
  uniform float uT;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 12.0;
    float w1 = sin(p.x * 1.4 + uT * 1.1 + sin(p.y * 1.1 - uT * 0.7)) * 0.5 + 0.5;
    float w2 = sin(p.y * 2.1 - uT * 0.9 + cos(p.x * 1.6 + uT * 0.6)) * 0.5 + 0.5;
    float par = pow(w1 * w2, 3.0) * 0.16;
    float rad = length(vUv - 0.5);
    vec3 dip = vec3(0.025, 0.14, 0.21);
    vec3 ust = vec3(0.07, 0.34, 0.43);
    vec3 col = mix(ust, dip, smoothstep(0.1, 0.72, rad)) + vec3(0.45, 0.88, 0.96) * par;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function miniGemiYap() {
  const g = new THREE.Group();
  // Ahşap gövde (~14m boyunda)
  const govde = new THREE.Mesh(
    new THREE.BoxGeometry(13.2, 2.2, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x4b2b17, roughness: 0.78 })
  );
  govde.position.y = 0.9;
  const pruva = new THREE.Mesh(
    new THREE.ConeGeometry(2.3, 4.4, 4),
    new THREE.MeshStandardMaterial({ color: 0x3b2111, roughness: 0.75 })
  );
  pruva.rotation.z = -Math.PI / 2;
  pruva.rotation.x = Math.PI / 4;
  pruva.position.set(8.6, 1.1, 0);
  const guverte = new THREE.Mesh(
    new THREE.BoxGeometry(12.2, 0.3, 3.8),
    new THREE.MeshStandardMaterial({ color: 0x764c29, roughness: 0.85 })
  );
  guverte.position.y = 2.05;
  g.add(govde, pruva, guverte);

  // 2 direk ve şişkin yelkenler
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x26150a, roughness: 0.9 });
  const yelkenMat = new THREE.MeshStandardMaterial({ color: 0xf2e4c8, roughness: 0.7, side: THREE.DoubleSide });
  for (const [dx, h, w] of [[2.2, 9.2, 5.4], [-3.0, 7.8, 4.4]]) {
    const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, h, 8), direkMat);
    direk.position.set(dx, 2.0 + h * 0.5, 0);
    const yelken = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.56, 4, 4), yelkenMat);
    yelken.rotation.y = Math.PI / 2;
    yelken.position.set(dx + 0.55, 2.4 + h * 0.52, 0);
    g.add(direk, yelken);
  }
  return g;
}

const sahneSlotlar = [];
const ortakDuzlem = new THREE.PlaneGeometry(1, 1);
const refHalkaGeo = new THREE.RingGeometry(10.85, 11.15, 72);
const refHalkaMat = new THREE.MeshBasicMaterial({ color: 0x72f5aa, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });

function sahneleriKur() {
  for (const s of sahneSlotlar) s.aaaMat?.dispose?.();
  sahneSlotlar.length = 0;

  const liste = SETLER[aktifSet] || SETLER['4lu'];
  izgaraEl.innerHTML = liste.map((sv, idx) => {
    const r = rutbeBul(sv);
    const cfg = RUTBE_HALKA_AYAR[sv];
    return `<div class="kart" data-idx="${idx}" data-sv="${sv}" data-kademe="${r.kademe}">
      <div class="kart-ust">
        <b>${r.romen} · ${r.ad} (Rütbe ${sv})</b>
        <span>Çap: ${cfg.cap}m · ${cfg.ad}</span>
      </div>
      <div class="plaka-mini">
        <div class="ad">KAPTAN GÖKTUĞA</div>
        <div class="satir">
          <div class="mad${r.kademe === 'kara' ? ' kara' : ''}">${rutbeMadalyonSvg(sv)}</div>
          <div class="bar">2.250 / 2.250</div>
        </div>
      </div>
      <div class="kart-alt">
        <em>Gemi: ~14m · Eski Halka: 22m</em>
        <em>AAA Rütbe Halkası: <b>${cfg.cap}m</b> (Tıkla → Darbe)</em>
      </div>
    </div>`;
  }).join('');

  izgaraEl.querySelectorAll('.kart').forEach((kartEl, idx) => {
    const sv = Number(kartEl.dataset.sv);
    const cfg = RUTBE_HALKA_AYAR[sv];
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-24, 24, 15, -15, 1, 200);
    cam.position.set(0, 42, 34);
    cam.lookAt(0, 0, -2.5);

    scene.add(new THREE.HemisphereLight(0xf2fbff, 0x163848, 1.25));
    const gunes = new THREE.DirectionalLight(0xfff1d6, 1.45);
    gunes.position.set(22, 36, 18);
    scene.add(gunes);

    // Canlı deniz yüzeyi
    const suMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 } },
      vertexShader: AAA_VERT,
      fragmentShader: SU_FRAG
    });
    const su = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), suMat);
    su.rotation.x = -Math.PI / 2;
    su.position.y = -0.1;
    scene.add(su);

    // Eski 22m referans halkası
    const refMesh = new THREE.Mesh(refHalkaGeo, refHalkaMat);
    refMesh.rotation.x = -Math.PI / 2;
    refMesh.position.y = 0.05;
    scene.add(refMesh);

    // AAA Shader Rütbe Halkası (Tek 1 Quad!)
    const aaaMat = new THREE.ShaderMaterial({
      uniforms: {
        uMask:   { value: abisOymaMaskesiAl(sv) },
        uT:      { value: 0 },
        uHiz:    { value: cfg.hiz },
        uKara:   { value: cfg.kara },
        uDuman:  { value: cfg.duman },
        uParlak: { value: aktifYogun === 'guclu' ? 1.45 : 1.08 },
        uDarbe:  { value: 0 },
        uAna:    { value: new THREE.Color(cfg.ana) },
        uKor:    { value: new THREE.Color(cfg.kor) }
      },
      vertexShader: AAA_VERT,
      fragmentShader: AAA_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const halkaMesh = new THREE.Mesh(ortakDuzlem, aktifMod === 'aaa' ? aaaMat : eskiDuzMatAl(sv));
    halkaMesh.rotation.x = -Math.PI / 2;
    halkaMesh.position.y = 0.14;
    halkaMesh.scale.setScalar(cfg.cap);
    scene.add(halkaMesh);

    const gemi = miniGemiYap();
    gemi.rotation.y = -0.25;
    scene.add(gemi);

    const slot = { kartEl, sv, cfg, scene, cam, suMat, refMesh, aaaMat, halkaMesh, gemi, darbeT: -1, faz: idx * 1.2 };
    kartEl.addEventListener('click', () => { slot.darbeT = 0; });
    sahneSlotlar.push(slot);
  });
}

let sonMs = performance.now();
function dongu(nowMs) {
  const dt = Math.min(0.05, (nowMs - sonMs) * 0.001);
  sonMs = nowMs;
  const T = nowMs * 0.001;

  const rRect = sariciEl.getBoundingClientRect();
  const rw = Math.max(1, Math.round(rRect.width));
  const rh = Math.max(1, Math.round(rRect.height));
  if (renderer.domElement.width !== Math.round(rw * renderer.getPixelRatio()) ||
      renderer.domElement.height !== Math.round(rh * renderer.getPixelRatio())) {
    renderer.setSize(rw, rh, false);
  }

  renderer.setScissorTest(false);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.setScissorTest(true);

  for (const s of sahneSlotlar) {
    const kRect = s.kartEl.getBoundingClientRect();
    const x = Math.round(kRect.left - rRect.left);
    const y = Math.round(rRect.bottom - kRect.bottom);
    const w = Math.round(kRect.width);
    const h = Math.round(kRect.height);
    if (w <= 0 || h <= 0) continue;

    const aspect = w / h;
    const gorus = 33; // 30m çember tam ve ferah görünsün
    s.cam.left = -gorus * aspect * 0.5;
    s.cam.right = gorus * aspect * 0.5;
    s.cam.top = gorus * 0.5;
    s.cam.bottom = -gorus * 0.5;
    s.cam.updateProjectionMatrix();

    s.suMat.uniforms.uT.value = T;
    s.refMesh.visible = refGoster;
    s.gemi.position.y = Math.sin(T * 1.9 + s.faz) * 0.16;
    s.gemi.rotation.z = Math.sin(T * 1.4 + s.faz) * 0.03;

    if (s.darbeT >= 0) {
      s.darbeT += dt / 1.15;
      if (s.darbeT >= 1) s.darbeT = -1;
    }

    const hedefMat = aktifMod === 'aaa' ? s.aaaMat : eskiDuzMatAl(s.sv);
    if (s.halkaMesh.material !== hedefMat) s.halkaMesh.material = hedefMat;
    if (aktifMod === 'aaa') {
      s.aaaMat.uniforms.uT.value = T;
      s.aaaMat.uniforms.uParlak.value = aktifYogun === 'guclu' ? 1.45 : 1.08;
      s.aaaMat.uniforms.uDarbe.value = s.darbeT >= 0 ? s.darbeT : 0;
      s.halkaMesh.rotation.z = 0; // dönüş doğrudan shader içinde (2 ters katman!)
    } else {
      s.halkaMesh.rotation.z = T * s.cfg.hiz;
    }

    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.render(s.scene, s.cam);
  }

  requestAnimationFrame(dongu);
}

document.querySelectorAll('[data-mod]').forEach(btn => {
  btn.addEventListener('click', () => {
    aktifMod = btn.dataset.mod;
    document.querySelectorAll('[data-mod]').forEach(b => b.classList.toggle('aktif', b === btn));
  });
});

document.querySelectorAll('[data-set]').forEach(btn => {
  btn.addEventListener('click', () => {
    aktifSet = btn.dataset.set;
    document.querySelectorAll('[data-set]').forEach(b => b.classList.toggle('aktif', b === btn));
    sahneleriKur();
  });
});

document.querySelectorAll('[data-yogun]').forEach(btn => {
  btn.addEventListener('click', () => {
    aktifYogun = btn.dataset.yogun;
    document.querySelectorAll('[data-yogun]').forEach(b => b.classList.toggle('aktif', b === btn));
  });
});

document.getElementById('chk-ref')?.addEventListener('change', e => { refGoster = !!e.target.checked; });

const darbeTetikle = () => {
  sahneSlotlar.forEach((s, idx) => setTimeout(() => { s.darbeT = 0; }, idx * 120));
};
document.getElementById('btn-darbe')?.addEventListener('click', darbeTetikle);
addEventListener('keydown', e => {
  if (!e.metaKey && (e.ctrlKey || e.altKey || e.shiftKey) && e.code === 'Digit1') {
    e.preventDefault();
    darbeTetikle();
  }
});

sahneleriKur();
requestAnimationFrame(dongu);
