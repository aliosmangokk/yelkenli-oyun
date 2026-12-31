// Unutulmuşların Adası (Map 1) — Zero-GC Amazon Yağmur, Kararan Bulut Gölgesi, Şimşek,
// 220 Deniz Damla Halkası, 2D Papağan Sürüleri & Prosedürel Web Audio Orman/Gök Gürültüsü Motoru.
import * as THREE from 'three';
import { karada } from '../../../shared/sim.js';
import { haritaBul } from '../../../shared/haritalar.js';
import { grafikAyarAl, grafikProfilAl, grafikProfilDinle, gurultuDokusuAl } from './grafikProfil.js';

export function amazonAtmosferKur(S, { sesAyarAl, baglamAl } = {}) {
  const grup = new THREE.Group();
  S.add(grup);

  // 1) Eğik 3D yağmur çizgileri (LineSegments — 1 Draw Call · Zero-GC!)
  const YAGMUR_MAX = 820;
  const yagmurPos = new Float32Array(YAGMUR_MAX * 6);
  const yagmurHiz = new Float32Array(YAGMUR_MAX);
  for (let i = 0; i < YAGMUR_MAX; i++) {
    const x = (Math.random() - 0.5) * 680;
    const y = Math.random() * 190 + 4;
    const z = (Math.random() - 0.5) * 680;
    const i6 = i * 6;
    yagmurPos[i6] = x; yagmurPos[i6 + 1] = y; yagmurPos[i6 + 2] = z;
    yagmurPos[i6 + 3] = x - 2.1; yagmurPos[i6 + 4] = y - 11.5; yagmurPos[i6 + 5] = z - 1.4;
    yagmurHiz[i] = 155 + Math.random() * 75;
  }
  const yagmurGeo = new THREE.BufferGeometry();
  yagmurGeo.setAttribute('position', new THREE.BufferAttribute(yagmurPos, 3));
  const yagmurMat = new THREE.LineBasicMaterial({
    color: 0xc8eef5, transparent: true, opacity: 0.24, depthWrite: false
  });
  const yagmurHat = new THREE.LineSegments(yagmurGeo, yagmurMat);
  yagmurHat.renderOrder = 14;
  yagmurHat.frustumCulled = false;
  grup.add(yagmurHat);

  // 2) Denize düşen küçük, net yağmur damlası izleri (340 minik halka · 1 Draw Call · Zero-GC!)
  const halkaCv = document.createElement('canvas');
  halkaCv.width = 128; halkaCv.height = 128;
  const hctx = halkaCv.getContext('2d');
  const g1 = hctx.createRadialGradient(64, 64, 46, 64, 64, 60);
  g1.addColorStop(0.0, 'rgba(230, 252, 255, 0)');
  g1.addColorStop(0.50, 'rgba(238, 254, 255, 0.92)');
  g1.addColorStop(1.0, 'rgba(230, 252, 255, 0)');
  hctx.fillStyle = g1;
  hctx.beginPath(); hctx.arc(64, 64, 60, 0, Math.PI * 2); hctx.fill();
  const g2 = hctx.createRadialGradient(64, 64, 22, 64, 64, 34);
  g2.addColorStop(0.0, 'rgba(215, 248, 255, 0)');
  g2.addColorStop(0.5, 'rgba(228, 252, 255, 0.52)');
  g2.addColorStop(1.0, 'rgba(215, 248, 255, 0)');
  hctx.fillStyle = g2;
  hctx.beginPath(); hctx.arc(64, 64, 34, 0, Math.PI * 2); hctx.fill();
  const g0 = hctx.createRadialGradient(64, 64, 0, 64, 64, 11);
  g0.addColorStop(0.0, 'rgba(255, 255, 255, 0.88)');
  g0.addColorStop(1.0, 'rgba(225, 250, 255, 0)');
  hctx.fillStyle = g0;
  hctx.beginPath(); hctx.arc(64, 64, 11, 0, Math.PI * 2); hctx.fill();
  const halkaDoku = new THREE.CanvasTexture(halkaCv);

  const HALKA_SAYI = 340;
  const halkaPlaneGeo = new THREE.PlaneGeometry(2, 2);
  halkaPlaneGeo.rotateX(-Math.PI / 2);
  const halkaMat = new THREE.MeshBasicMaterial({
    map: halkaDoku, transparent: true, opacity: 0.44, depthWrite: false, side: THREE.DoubleSide
  });
  const halkaMesh = new THREE.InstancedMesh(halkaPlaneGeo, halkaMat, HALKA_SAYI);
  halkaMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  halkaMesh.renderOrder = 3;
  halkaMesh.frustumCulled = false;
  grup.add(halkaMesh);

  const halkaData = Array.from({ length: HALKA_SAYI }, () => ({
    x: (Math.random() - 0.5) * 320,
    z: (Math.random() - 0.5) * 320,
    t: Math.random(),
    hiz: 1.55 + Math.random() * 1.25,
    maxR: 0.48 + Math.random() * 0.68, // Küçük, zarif, sık su damlası izleri (0.25m → 1.35m)
    aktif: false
  }));
  const _hMat = new THREE.Matrix4();
  const _hPos = new THREE.Vector3();
  const _hQuat = new THREE.Quaternion();
  const _hScale = new THREE.Vector3();

  // 3) Kenarsız yumuşak radyal kararan bulut gölgesi & çift darbeli şimşek parıltısı
  const bulutGeo = new THREE.PlaneGeometry(1700, 1700);
  bulutGeo.rotateX(-Math.PI / 2);
  // V4: aynı fbm formülü köşe başına hesaplanır (13 m hücre; bulutun en ince deseni 87 m) → piksel başına 12 sin() yerine 0
  const bulutGeoInce = new THREE.PlaneGeometry(1700, 1700, 128, 128);
  bulutGeoInce.rotateX(-Math.PI / 2);
  const bulutKoseMi = (cfg) => !!(cfg && cfg.denizNoiseDoku && grafikProfilAl() !== 'v3');
  const bulutMat = new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uYogunluk: { value: 0.80 },
      uSimsek: { value: 0.0 },
      uKararma: { value: 0.42 },
      uNoise: { value: gurultuDokusuAl() },
      uV3: { value: grafikProfilAl() === 'v3' ? 1.0 : 0.0 },
      uKose: { value: bulutKoseMi(grafikAyarAl()) ? 1.0 : 0.0 }
    },
    vertexShader: `uniform float uT; uniform float uKose; varying vec2 vW; varying vec2 vUv; varying float vBulut;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz;
  vBulut = 0.0;
  if (uKose > 0.5) { vec2 drift = vW * 0.0028 + vec2(uT * 0.045, uT * 0.025); vBulut = noise(drift) * 0.55 + noise(drift * 2.05 + 11.3) * 0.30 + noise(drift * 4.1 + 27.1) * 0.15; }
  gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; uniform float uYogunluk; uniform float uSimsek; uniform float uKararma; uniform sampler2D uNoise; uniform float uV3; uniform float uKose; varying vec2 vW; varying vec2 vUv; varying float vBulut;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  return noise(p) * 0.55 + noise(p * 2.05 + 11.3) * 0.30 + noise(p * 4.1 + 27.1) * 0.15;
}
void main(){
  if (uYogunluk < 0.01) discard;
  float kenarErime = 1.0 - smoothstep(0.28, 0.49, length(vUv - 0.5));
  if (kenarErime < 0.01) discard;
  vec2 drift = vW * 0.0028 + vec2(uT * 0.045, uT * 0.025);
  float bulut = (uV3 > 0.5) ? (texture2D(uNoise, drift * 0.0625).g * 1.14) : (uKose > 0.5 ? vBulut : fbm(drift));
  float karaBulut = smoothstep(0.32 - uKararma * 0.12, 0.78, bulut) * (0.28 * uYogunluk + uKararma * 0.30) * kenarErime;
  vec3 tabanRenk = mix(vec3(0.02, 0.08, 0.11), vec3(0.01, 0.03, 0.05), uKararma);
  vec3 col = mix(tabanRenk, vec3(0.86, 0.96, 1.0), clamp(uSimsek * 0.90, 0.0, 1.0));
  float alpha = clamp(karaBulut + uSimsek * 0.36 * kenarErime, 0.0, 0.68);
  gl_FragColor = vec4(col, alpha);
}`,
    transparent: true,
    depthWrite: false
  });
  grafikProfilDinle((profil, cfg) => {
    bulutMat.uniforms.uV3.value = profil === 'v3' ? 1.0 : 0.0;
    const kose = bulutKoseMi(cfg);
    bulutMat.uniforms.uKose.value = kose ? 1.0 : 0.0;
    bulutMesh.geometry = kose ? bulutGeoInce : bulutGeo;
  });
  const bulutMesh = new THREE.Mesh(bulutKoseMi(grafikAyarAl()) ? bulutGeoInce : bulutGeo, bulutMat);
  bulutMesh.position.y = 34;
  bulutMesh.renderOrder = 13;
  bulutMesh.frustumCulled = false;
  grup.add(bulutMesh);

  // 4) 2D Renkli Tropikal Papağan Sürüleri — 3×2 Tek Atlas + 2 InstancedMesh (50 draw call → 2 draw call, Zero-GC!)
  function papaganCiz(g, ox, oy, renk1, renk2, kanatYukari) {
    g.save();
    g.translate(ox + 32, oy + 32);
    g.fillStyle = renk1;
    g.beginPath(); g.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = renk2;
    g.beginPath(); g.moveTo(-3, 8); g.lineTo(0, 26); g.lineTo(3, 8); g.closePath(); g.fill();
    const ky = kanatYukari ? -12 : 10;
    g.fillStyle = renk1;
    g.beginPath(); g.moveTo(-3, -2); g.quadraticCurveTo(-16, ky - 5, -27, ky); g.quadraticCurveTo(-14, 5, -3, 4); g.fill();
    g.beginPath(); g.moveTo(3, -2);  g.quadraticCurveTo(16, ky - 5, 27, ky);  g.quadraticCurveTo(14, 5, 3, 4);  g.fill();
    g.fillStyle = '#ffd54a';
    g.beginPath(); g.arc(-14, ky * 0.45, 3.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(14, ky * 0.45, 3.2, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  const kusAtlasCv = document.createElement('canvas');
  kusAtlasCv.width = 192; kusAtlasCv.height = 128;
  const kax = kusAtlasCv.getContext('2d');
  const kusRenkler = [['#e5382e', '#1e88e5'], ['#22b866', '#ff9800'], ['#f5b82e', '#26a69a']];
  for (let p = 0; p < 3; p++) {
    papaganCiz(kax, p * 64, 0, kusRenkler[p][0], kusRenkler[p][1], true);
    papaganCiz(kax, p * 64, 64, kusRenkler[p][0], kusRenkler[p][1], false);
  }
  const kusAtlasTex = new THREE.CanvasTexture(kusAtlasCv);
  kusAtlasTex.colorSpace = THREE.NoColorSpace;
  kusAtlasTex.minFilter = THREE.LinearFilter;
  kusAtlasTex.magFilter = THREE.LinearFilter;
  kusAtlasTex.needsUpdate = true;

  const kusGolgeCv = document.createElement('canvas');
  kusGolgeCv.width = 32; kusGolgeCv.height = 32;
  const kgx = kusGolgeCv.getContext('2d');
  const kgg = kgx.createRadialGradient(16, 16, 2, 16, 16, 14);
  kgg.addColorStop(0, 'rgba(6, 28, 34, 0.36)');
  kgg.addColorStop(1, 'rgba(6, 28, 34, 0)');
  kgx.fillStyle = kgg; kgx.fillRect(0, 0, 32, 32);
  const kusGolgeMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(kusGolgeCv), transparent: true, depthWrite: false });

  const KUS_SINIR = haritaBul('map1').yaricap + 90;
  const kusSuruleri = [];
  let toplamKus = 0;
  for (let s = 0; s < 4; s++) {
    const suru = {
      x: (Math.random() - 0.5) * KUS_SINIR * 1.3,
      z: (Math.random() - 0.5) * KUS_SINIR * 1.3,
      aci: s * 1.45 + 0.4,
      hiz: 34 + s * 5,
      donusFaz: Math.random() * Math.PI * 2,
      kuslar: []
    };
    const adet = 4 + (s % 3);
    for (let k = 0; k < adet; k++) {
      const sira = Math.ceil(k / 2);
      suru.kuslar.push({
        palIdx: (s + k) % 3,
        yan: (k % 2 === 0 ? 1 : -1) * sira * 7.5,
        arka: -sira * 6.5,
        faz: Math.random() * Math.PI * 2,
        yuk: 46 + (k % 3) * 4
      });
      toplamKus++;
    }
    kusSuruleri.push(suru);
  }
  const limanKuslar = [];
  for (let k = 0; k < 5; k++) {
    limanKuslar.push({
      palIdx: k % 3,
      aci0: (k / 5) * Math.PI * 2,
      rX: 85 + (k % 3) * 32,
      rZ: 58 + (k % 2) * 28,
      hiz: 0.34 + (k % 2) * 0.08,
      faz: Math.random() * Math.PI * 2,
      yuk: 38 + (k % 3) * 5
    });
    toplamKus++;
  }

  const kusGeo = new THREE.PlaneGeometry(7.2, 7.2);
  kusGeo.rotateX(-Math.PI / 2);
  const kusTileArr = new Float32Array(toplamKus * 4);
  const kusTileAttr = new THREE.InstancedBufferAttribute(kusTileArr, 4);
  kusTileAttr.setUsage(THREE.DynamicDrawUsage);
  kusGeo.setAttribute('aTile', kusTileAttr);
  const kusInstMat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: kusAtlasTex } },
    vertexShader: `attribute vec4 aTile; varying vec2 vUv;
void main(){ vUv = aTile.xy + uv * aTile.zw; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv;
void main(){ vec4 c = texture2D(uMap, vUv); if (c.a < 0.05) discard; gl_FragColor = c; }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const kusInst = new THREE.InstancedMesh(kusGeo, kusInstMat, toplamKus);
  kusInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  kusInst.renderOrder = 15;
  kusInst.frustumCulled = false;
  grup.add(kusInst);

  const kusGolgeGeo = new THREE.PlaneGeometry(6.5, 6.5);
  kusGolgeGeo.rotateX(-Math.PI / 2);
  const kusGolgeInst = new THREE.InstancedMesh(kusGolgeGeo, kusGolgeMat, toplamKus);
  kusGolgeInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  kusGolgeInst.renderOrder = 2;
  kusGolgeInst.frustumCulled = false;
  grup.add(kusGolgeInst);

  const _kMat = new THREE.Matrix4();
  const _kPos = new THREE.Vector3();
  const _kQuat = new THREE.Quaternion();
  const _kEul = new THREE.Euler();
  const _kScl = new THREE.Vector3(1, 1, 1);

  // 5) Prosedürel Web Audio Amazon Ses Motoru (Yağmur + Yaprak Rüzgârı + 10 Hayvan + 3 Katmanlı Gök Gürültüsü!)
  let sesCtx = null, yagmurGain = null, yaprakGain = null, anaGain = null;
  let pinkBuf = null, brownBuf = null;

  function gurultuBufferYap(ctx, sureSn, tip = 'pink') {
    const n = Math.floor(ctx.sampleRate * sureSn);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (tip === 'brown') {
        last = (last + 0.024 * w) / 1.024;
        d[i] = last * 3.4;
      } else {
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        d[i] = (b0 + b1 + b2 + w * 0.08) * 0.50;
      }
    }
    return buf;
  }

  // Ormana yağan yağmur: tok gövde + yaprakların ince hışırtısı. Tek tek damla ("şıp") sesi YOK (kullanıcı kapattırdı, geri koyma)
  let yagmurDugumler = null;
  let yagmurKapatSn = 0;
  let sonAnaSesC = -1;
  function yagmurTamponHazirla() {
    if (!pinkBuf) pinkBuf = gurultuBufferYap(sesCtx, 5.0, 'pink');
    if (!brownBuf) brownBuf = gurultuBufferYap(sesCtx, 4.6, 'brown');
  }
  function yagmurSesiKur() {
    if (!sesCtx || !anaGain || yagmurDugumler) return;
    yagmurTamponHazirla();
    const dugumler = [];
    const katman = (tip, hz, hp, q) => {
      const src = sesCtx.createBufferSource(), g = sesCtx.createGain(), f = sesCtx.createBiquadFilter();
      src.buffer = pinkBuf; src.loop = true; src.playbackRate.value = hp ? 1.13 : 1; // iki katman aynı anda başa sarmasın
      f.type = tip; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(anaGain); src.start();
      dugumler.push({ src, f, g });
      return g;
    };
    yagmurGain = katman('lowpass', 1100, false, .4);
    yaprakGain = katman('bandpass', 3600, true, .5);
    yagmurDugumler = dugumler;
  }
  function yagmurSesiDurdur() {
    if (!yagmurDugumler) return;
    for (const d of yagmurDugumler) {
      try { d.src.stop(); } catch {}
      try { d.src.disconnect(); d.f.disconnect(); d.g.disconnect(); } catch {}
    }
    yagmurDugumler = null;
    yagmurGain = null;
    yaprakGain = null;
  }

  let girdiDinleyiciAktif = true;
  function girdiDinleyiciSil() {
    if (!girdiDinleyiciAktif) return;
    girdiDinleyiciAktif = false;
    window.removeEventListener('pointerdown', sesBaslat);
    window.removeEventListener('keydown', sesBaslat);
  }

  function sesBaslat() {
    if (typeof baglamAl === 'function') {
      const b = baglamAl();
      if (!b || !b.ctx) return;
      if (sesCtx !== b.ctx) {
        sesCtx = b.ctx;
        anaGain = sesCtx.createGain();
        anaGain.gain.value = 0.0;
        anaGain.connect(b.hedef || sesCtx.destination);
      }
      if (sesCtx.state === 'running') girdiDinleyiciSil();
      else sesCtx.addEventListener?.('statechange', () => { if (sesCtx?.state === 'running') girdiDinleyiciSil(); });
      return;
    }
    if (sesCtx) {
      if (sesCtx.state === 'suspended') sesCtx.resume().catch(() => {});
      if (sesCtx.state === 'running') girdiDinleyiciSil();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      sesCtx = new AC();
      anaGain = sesCtx.createGain();
      anaGain.gain.value = 0.0;
      anaGain.connect(sesCtx.destination);
      if (sesCtx.state === 'running') girdiDinleyiciSil();
    } catch {}
  }

  window.addEventListener('pointerdown', sesBaslat, { passive: true });
  window.addEventListener('keydown', sesBaslat, { passive: true });

  function sesCarpanAl() {
    const a = typeof sesAyarAl === 'function' ? sesAyarAl() : null;
    if (!a || !a.acik) return 0;
    return Math.max(0, Math.min(1.0, (a.ana ?? 0.92) * 0.85));
  }

  function gokGurultusuCal(siddet = 0.8, sert = false) {
    if (!sesCtx || !anaGain || sesCtx.state !== 'running' || sesCarpanAl() <= 0.01) return;
    yagmurTamponHazirla();
    const simdi = sesCtx.currentTime;

    // 1) Derin sub-bass şimşek vuruşu
    const sub = sesCtx.createOscillator(), subG = sesCtx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(sert ? 78 : 58, simdi);
    sub.frequency.exponentialRampToValueAtTime(24, simdi + (sert ? 1.5 : 1.1));
    subG.gain.setValueAtTime(0.001, simdi);
    subG.gain.linearRampToValueAtTime((sert ? 0.36 : 0.18) * siddet, simdi + 0.035);
    subG.gain.exponentialRampToValueAtTime(0.001, simdi + (sert ? 1.6 : 1.2));
    sub.connect(subG); subG.connect(anaGain);
    sub.start(simdi); sub.stop(simdi + 1.65);

    // 2) Sert yıldırımda gökyüzü çatlaması
    if (sert && pinkBuf) {
      const catSrc = sesCtx.createBufferSource();
      catSrc.buffer = pinkBuf;
      const hp = sesCtx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320;
      const lp = sesCtx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, simdi);
      lp.frequency.exponentialRampToValueAtTime(380, simdi + 0.38);
      const catG = sesCtx.createGain();
      catG.gain.setValueAtTime(0.001, simdi);
      catG.gain.linearRampToValueAtTime(0.42 * siddet, simdi + 0.012);
      catG.gain.exponentialRampToValueAtTime(0.05 * siddet, simdi + 0.11);
      catG.gain.linearRampToValueAtTime(0.26 * siddet, simdi + 0.16);
      catG.gain.exponentialRampToValueAtTime(0.001, simdi + 0.42);
      catSrc.connect(hp); hp.connect(lp); lp.connect(catG); catG.connect(anaGain);
      catSrc.start(simdi); catSrc.stop(simdi + 0.45);
    }

    // 3) Yuvarlanan çok-yankılı gök gürültüsü
    if (brownBuf) {
      const sure = sert ? 4.4 : 3.2;
      const src = sesCtx.createBufferSource();
      src.buffer = brownBuf;
      const lp = sesCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(sert ? 240 : 150, simdi);
      lp.frequency.exponentialRampToValueAtTime(42, simdi + sure - 0.2);
      const g = sesCtx.createGain();
      g.gain.setValueAtTime(0.001, simdi);
      g.gain.linearRampToValueAtTime((sert ? 0.48 : 0.24) * siddet, simdi + 0.06);
      g.gain.exponentialRampToValueAtTime((sert ? 0.16 : 0.09) * siddet, simdi + 0.75);
      g.gain.linearRampToValueAtTime((sert ? 0.28 : 0.13) * siddet, simdi + 1.25);
      g.gain.exponentialRampToValueAtTime(0.001, simdi + sure - 0.1);
      src.connect(lp); lp.connect(g); g.connect(anaGain);
      src.start(simdi); src.stop(simdi + sure);
    }
  }

  // 7 Farklı Kısa Tropikal Kuş Sesi (uzun öten / uluyan sesler tamamen kaldırıldı!)
  let sonKusTip = -1;
  function amazonHayvanSesiCal() {
    if (!sesCtx || !anaGain || sesCtx.state !== 'running' || sesCarpanAl() <= 0.01) return;
    yagmurTamponHazirla();
    const simdi = sesCtx.currentTime;
    let tip = Math.floor(Math.random() * 6);
    if (tip === sonKusTip) tip = (tip + 1 + Math.floor(Math.random() * 4)) % 6;
    sonKusTip = tip;

    if (tip === 0) {
      // 1) Yumuşak tropikal çift cıvıltı (sert testere dalgası kaldırıldı, çok kısa ve doğal)
      for (let k = 0; k < 2; k++) {
        const t0 = simdi + k * 0.14;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'sine';
        const baz = 1520 + Math.random() * 260;
        osc.frequency.setValueAtTime(baz, t0);
        osc.frequency.exponentialRampToValueAtTime(baz * 1.24, t0 + 0.055);
        osc.frequency.exponentialRampToValueAtTime(baz * 0.92, t0 + 0.11);
        g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.017, t0 + 0.014); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.12);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + 0.13);
      }
    } else if (tip === 1) {
      // 2) Amazon Flüt Kuşu — kısa 3 notalı ıslık
      [1740, 1490, 1240].forEach((f, i) => {
        const t0 = simdi + i * 0.095;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.92, t0 + 0.09);
        g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.019, t0 + 0.018); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.105);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + 0.115);
      });
    } else if (tip === 2) {
      // 3) Tukan kısa ahşap trili
      for (let k = 0; k < 4; k++) {
        const t0 = simdi + k * 0.056;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(840 + k * 85, t0); osc.frequency.exponentialRampToValueAtTime(620 + k * 60, t0 + 0.044);
        g.gain.setValueAtTime(0.0005, t0); g.gain.linearRampToValueAtTime(0.020, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.050);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + 0.056);
      }
    } else if (tip === 3) {
      // 4) Parlak Sinekkuşu 4'lü cıvıltısı
      [2450, 2950, 2600, 3250].forEach((f, i) => {
        const t0 = simdi + i * 0.068;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 1.16, t0 + 0.05);
        g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.015, t0 + 0.009); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.06);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + 0.066);
      });
    } else if (tip === 4) {
      // 5) Tropikal Yalıçapkını kısa 3'lü "çik-çik-çik"
      [2280, 2540, 2120].forEach((f, i) => {
        const t0 = simdi + i * 0.062;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'triangle';
        const bp = sesCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2350; bp.Q.value = 2.4;
        osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.78, t0 + 0.04);
        g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.018, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.046);
        osc.connect(bp); bp.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + 0.052);
      });
    } else if (tip === 5) {
      // 6) Tropikal İspinoz neşeli kısa melodi
      [[1920, 0, 0.075], [2380, 0.085, 0.07], [2140, 0.165, 0.095], [2680, 0.27, 0.09]].forEach(([f, dt0, dur]) => {
        const t0 = simdi + dt0;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 0.93, t0 + dur);
        g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.017, t0 + 0.016); g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + dur + 0.01);
      });
    } else {
      // 7) Orman Çıvgını / Ağaç Kurbağası kısa çift "ko-ki!"
      [[1460, 0, 0.065], [2220, 0.095, 0.09]].forEach(([f, dt0, dur]) => {
        const t0 = simdi + dt0;
        const osc = sesCtx.createOscillator(), g = sesCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t0); osc.frequency.exponentialRampToValueAtTime(f * 1.12, t0 + dur);
        g.gain.setValueAtTime(0.0004, t0); g.gain.linearRampToValueAtTime(0.018, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);
        osc.connect(g); g.connect(anaGain);
        osc.start(t0); osc.stop(t0 + dur + 0.015);
      });
    }
  }

  let simsekTimer = 5.5;
  let simsekParilti = 0;
  let simsekIkinci = 0;
  let simsekSertMi = false;
  let gurultuGecikme = -1;
  let gurultuSiddet = 0.75;
  let bulutKararma = 0.42;
  let kusSesTimer = 6.5;
  let saganakDalgaT = 0;
  let saganakSonrasiSisT = 0;
  let sisOran = 0;
  // Güneş Tutulması boss ambiyansı: dışarıdan zorlanan sağanak ve anlık şimşek
  let zorFirtina = 0, zorSimsek = 0;

  return {
    get sisOran() { return sisOran; },
    get simsekParilti() { return simsekParilti; },
    firtinaZorla(k) { zorFirtina = Math.max(0, Math.min(1, k || 0)); },
    simsekCak(sert = true) { zorSimsek = sert ? 2 : 1; },
    sesBaslat,
    // orman: Unutulmuşların Adası (yağmur sesi ve her şimşekte gök gürültüsü); tutulma sağanağında ses eskisi gibi
    guncelle(dt, t, odakX, odakZ, aktif, zoom = 1, orman = false) {
      grup.visible = !!aktif;
      const sesC = aktif ? sesCarpanAl() : 0;
      if (sesCtx && anaGain) {
        if (aktif && sesC > 0.005) {
          yagmurKapatSn = 0;
          if (!yagmurDugumler) yagmurSesiKur();
        } else if (yagmurDugumler) {
          yagmurKapatSn += dt;
          if (yagmurKapatSn >= 1.5) { yagmurSesiDurdur(); yagmurKapatSn = 0; }
        }
        if (Math.abs(sesC - sonAnaSesC) > 0.002) {
          sonAnaSesC = sesC;
          anaGain.gain.setTargetAtTime(sesC, sesCtx.currentTime, 0.25);
        }
      }
      if (!aktif) { sisOran = 0; return; }

      // Kara bulutlar ve yağmur HER ZAMAN aktif; periyodik sert sağanak dalgaları + sonrasında görüşü daraltan nemli yağmur sisi!
      saganakDalgaT += dt;
      const saganak = zorFirtina > 0.5 || Math.sin(saganakDalgaT * 0.055) > 0.35;
      if (saganak) saganakSonrasiSisT = 16.0; // Sert yağmur bittikten sonra da 16 sn yoğun buhar/sis görüşü daraltır
      else if (saganakSonrasiSisT > 0) saganakSonrasiSisT = Math.max(0, saganakSonrasiSisT - dt);

      const hedefSis = saganak ? 0.65 : (saganakSonrasiSisT > 0 ? Math.min(1.0, saganakSonrasiSisT / 7.5) : 0.14);
      sisOran += (hedefSis - sisOran) * Math.min(1, dt * 0.9);

      const hedefYog = saganak ? 1.0 : 0.78;
      bulutMat.uniforms.uYogunluk.value += (hedefYog - bulutMat.uniforms.uYogunluk.value) * Math.min(1, dt * 1.4);
      const yog = bulutMat.uniforms.uYogunluk.value;

      if (sesCtx && anaGain && sesC > 0.005) {
        if (yagmurGain) {
          yagmurGain.gain.setTargetAtTime(orman ? (saganak ? .15 : .09) : 0, sesCtx.currentTime, 1.2);
          yaprakGain.gain.setTargetAtTime(orman ? (saganak ? .10 : .055) : 0, sesCtx.currentTime, 1.2);
        }
        // Şimşekten sonra gelen gök gürültüsü
        if (gurultuGecikme > 0) {
          gurultuGecikme -= dt;
          if (gurultuGecikme <= 0) { gokGurultusuCal(gurultuSiddet, simsekSertMi); gurultuGecikme = -1; }
        }
        kusSesTimer -= dt;
        if (kusSesTimer <= 0) {
          amazonHayvanSesiCal();
          kusSesTimer = 8.0 + Math.random() * 10.0;
        }
      }

      // 1) Haritada gezen renkli papağan sürüleri + Başkent Tersanesi döngülü papağanlar (2 InstancedMesh draw call!)
      let kusSay = 0;
      const kusLim = 430 * zoom;
      const kusEkle = (bx, by, bz, rotY, palIdx, kanatYuk, gxOff, gzOff) => {
        if (Math.abs(bx - odakX) > kusLim || Math.abs(bz - odakZ) > kusLim) return;
        const idx = kusSay++;
        _kPos.set(bx, by, bz);
        _kEul.set(0, rotY, 0);
        _kQuat.setFromEuler(_kEul);
        _kMat.compose(_kPos, _kQuat, _kScl);
        kusInst.setMatrixAt(idx, _kMat);
        const i4 = idx * 4;
        kusTileArr[i4] = palIdx / 3;
        kusTileArr[i4 + 1] = kanatYuk ? 0.5 : 0.0;
        kusTileArr[i4 + 2] = 1 / 3;
        kusTileArr[i4 + 3] = 0.5;
        _kPos.set(bx + gxOff, 0.55, bz + gzOff);
        _kMat.compose(_kPos, _hQuat, _kScl);
        kusGolgeInst.setMatrixAt(idx, _kMat);
      };
      for (let s = 0; s < kusSuruleri.length; s++) {
        const sr = kusSuruleri[s];
        sr.aci += Math.sin(t * 0.25 + sr.donusFaz) * 0.14 * dt;
        sr.x += Math.cos(sr.aci) * sr.hiz * dt;
        sr.z -= Math.sin(sr.aci) * sr.hiz * dt;
        if (sr.x > KUS_SINIR) sr.x = -KUS_SINIR; else if (sr.x < -KUS_SINIR) sr.x = KUS_SINIR;
        if (sr.z > KUS_SINIR) sr.z = -KUS_SINIR; else if (sr.z < -KUS_SINIR) sr.z = KUS_SINIR;
        const fx = Math.cos(sr.aci), fz = -Math.sin(sr.aci);
        const rx = -fz, rz = fx;
        for (let k = 0; k < sr.kuslar.length; k++) {
          const b = sr.kuslar[k];
          const bx = sr.x + fx * b.arka + rx * b.yan;
          const bz = sr.z + fz * b.arka + rz * b.yan;
          kusEkle(bx, b.yuk + Math.sin(t * 3.0 + b.faz) * 1.8, bz, sr.aci - Math.PI * 0.5, b.palIdx, Math.sin(t * 11.5 + b.faz) > 0, 12, 12);
        }
      }

      // 2) Başkent Tersanesi (Ada 0) üstü döngülü papağanlar
      const limanAda = haritaBul('map1').adalar[0] || [-192, -421];
      const lx = limanAda[0], lz = limanAda[1];
      for (let k = 0; k < limanKuslar.length; k++) {
        const b = limanKuslar[k];
        const ang = b.aci0 + t * b.hiz;
        const bx = lx + Math.cos(ang) * b.rX;
        const bz = lz + Math.sin(ang) * b.rZ;
        const vx = -Math.sin(ang) * b.rX;
        const vz =  Math.cos(ang) * b.rZ;
        const ucusAci = Math.atan2(-vz, vx);
        kusEkle(bx, b.yuk + Math.sin(t * 2.6 + b.faz) * 2.2, bz, ucusAci - Math.PI * 0.5, b.palIdx, Math.sin(t * 12.0 + b.faz) > 0, 10, 10);
      }
      kusInst.count = kusSay;
      kusGolgeInst.count = kusSay;
      if (kusSay > 0) {
        kusInst.instanceMatrix.needsUpdate = true;
        kusTileAttr.needsUpdate = true;
        kusGolgeInst.instanceMatrix.needsUpdate = true;
      }

      // 3) Sürekli koyu fırtına bulut gölgesi & çift darbeli şimşek
      bulutMat.uniforms.uT.value = t;
      bulutMesh.position.set(odakX, 34, odakZ);
      const tabanKararma = orman ? (saganak ? 0.40 : 0.16) : saganak ? 0.68 : 0.42; // yeni adaların renkleri bulut altında boğulmasın
      bulutKararma = Math.max(tabanKararma, bulutKararma - dt * 0.12);
      bulutMat.uniforms.uKararma.value = bulutKararma;

      simsekTimer -= dt;
      if (simsekTimer <= 0 || zorSimsek) {
        simsekSertMi = zorSimsek === 2 || Math.random() < (saganak ? 0.62 : 0.45);
        if (zorSimsek || zorFirtina > 0.5) gokGurultusuCal(simsekSertMi ? 1.0 : 0.75, simsekSertMi);
        zorSimsek = 0;
        simsekParilti = simsekSertMi ? 1.4 : (saganak ? 0.95 : 0.72);
        simsekIkinci = simsekSertMi ? 0.13 : 0.18;
        if (simsekSertMi) { bulutKararma = orman ? 0.35 : 1.0; saganakSonrasiSisT = Math.max(saganakSonrasiSisT, 11.0); }
        // Yakına düşen hemen çatlar, uzaktaki birkaç saniye sonra yuvarlanarak gelir
        gurultuSiddet = (simsekSertMi ? 1.0 : (saganak ? 0.85 : 0.68)) * (.8 + Math.random() * .4);
        gurultuGecikme = !orman ? -1 : simsekSertMi ? .15 + Math.random() * .35 : 1.1 + Math.random() * 1.8;
        simsekTimer = zorFirtina > 0.5 ? 3.2 + Math.random() * 4.5 : (saganak ? 5.5 : 8.5) + Math.random() * 6.0;
      }
      if (simsekIkinci > 0) {
        simsekIkinci -= dt;
        if (simsekIkinci <= 0) simsekParilti = Math.max(simsekParilti, simsekSertMi ? 1.25 : 0.65);
      }
      simsekParilti = Math.max(0, simsekParilti - dt * (simsekSertMi ? 4.2 : 3.2));
      bulutMat.uniforms.uSimsek.value = simsekParilti;

      // 4) Her zaman yağan eğik yağmur çizgileri (Zero-GC)
      const yayilim = Math.min(920, 380 * zoom);
      const cizgiBoy = saganak ? 13.0 : 9.5;
      const ruzgarX = saganak ? -2.5 : -1.5;
      const ruzgarZ = saganak ? -1.6 : -0.9;
      const aktifAdet = saganak ? 820 : orman ? 620 : 460;
      yagmurGeo.setDrawRange(0, aktifAdet * 2);
      yagmurMat.opacity = (saganak ? 0.36 : 0.26) * Math.min(1, yog * 1.25);

      const arr = yagmurGeo.attributes.position.array;
      for (let i = 0; i < aktifAdet; i++) {
        const i6 = i * 6;
        const dy = yagmurHiz[i] * (saganak ? 1.15 : 0.92) * dt;
        let x = arr[i6] + ruzgarX * dt * 13;
        let y = arr[i6 + 1] - dy;
        let z = arr[i6 + 2] + ruzgarZ * dt * 13;
        if (y < 1 || Math.abs(x - odakX) > yayilim * 0.55 || Math.abs(z - odakZ) > yayilim * 0.55) {
          x = odakX + (Math.random() - 0.5) * yayilim;
          y = 140 + Math.random() * 60;
          z = odakZ + (Math.random() - 0.5) * yayilim;
        }
        arr[i6] = x; arr[i6 + 1] = y; arr[i6 + 2] = z;
        arr[i6 + 3] = x + ruzgarX; arr[i6 + 4] = y - cizgiBoy; arr[i6 + 5] = z + ruzgarZ;
      }
      yagmurGeo.attributes.position.needsUpdate = true;

      // 5) Suda küçük küçük iz bırakan 340 minik yağmur damlası halkası (yalnız açık su yüzeyinde!)
      // V4: halkalar kapalı (görünmüyordu) → 340 matris + kara kontrolü + 1 draw call tasarrufu
      const halkaAcik = grafikAyarAl().yagmurHalka !== false;
      halkaMesh.visible = halkaAcik;
      if (halkaAcik) {
      halkaMat.opacity = saganak ? 0.54 : 0.42;
      const halkaYayilim = Math.min(520, 220 * zoom);
      for (let i = 0; i < HALKA_SAYI; i++) {
        const d = halkaData[i];
        d.t += dt * d.hiz * (saganak ? 1.30 : 1.0);
        if (d.t >= 1.0) {
          d.t = 0;
          const hx = odakX + (Math.random() - 0.5) * halkaYayilim;
          const hz = odakZ + (Math.random() - 0.5) * halkaYayilim;
          d.aktif = !karada(hx, hz, 3);
          d.x = hx; d.z = hz;
        }
        if (!d.aktif) {
          _hScale.set(0.001, 0.001, 0.001);
          _hPos.set(0, -50, 0);
        } else {
          const r = 0.25 + Math.sin(d.t * Math.PI * 0.5) * d.maxR;
          const ince = Math.max(0.01, 1.0 - d.t);
          _hScale.set(r, 1, r * (0.88 + ince * 0.12));
          _hPos.set(d.x, 0.48 + (1 - ince) * 0.04, d.z);
          if (d.t > 0.85) _hScale.multiplyScalar((1.0 - d.t) / 0.15);
        }
        _hMat.compose(_hPos, _hQuat, _hScale);
        halkaMesh.setMatrixAt(i, _hMat);
      }
      halkaMesh.instanceMatrix.needsUpdate = true;
      }
    }
  };
}
