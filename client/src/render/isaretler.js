import * as THREE from 'three';
import { AYAR, dalga } from '../../../shared/sim.js';
import { grafikAyarAl } from './grafikProfil.js';
import { rotaCizgisiKur } from './rotaCizgisi.js';

// Zemindeki işaretler: gemi halkaları, Rütbe 10–15 işlemeli Abis filigran halkası (≤30m), S2 Kızıl Korsan Kıskacı, seyir rotası, nişan yayı, menzil çemberi.
// Tümü tek seferlik önbellekli Zero-GC geometri ve paylaşımlı shader/materyal kullanır (120+ FPS).
const halkaG = new THREE.RingGeometry(10.2, 10.9, 72);
const dolguG = new THREE.CircleGeometry(10.2, 72);
const rutbeDuzlemG = new THREE.PlaneGeometry(1, 1);
const RUTBE_HALKA_AYAR = {
  10: { cap: 23.5, kemer: 8,  uc: 4,  ana: '#ff3444', ikincil: '#ff9676', karaTaban: 0.0,  hiz: 0.15 },
  11: { cap: 24.8, kemer: 12, uc: 8,  ana: '#ff2438', ikincil: '#ff806a', karaTaban: 0.0,  hiz: 0.18 },
  12: { cap: 26.1, kemer: 16, uc: 8,  ana: '#f51428', ikincil: '#ff6668', karaTaban: 0.0,  hiz: 0.20 },
  13: { cap: 27.4, kemer: 16, uc: 8,  ana: '#e0182e', ikincil: '#ff5264', karaTaban: 0.54, hiz: 0.22 },
  14: { cap: 28.7, kemer: 16, uc: 12, ana: '#ff2036', ikincil: '#e8dae2', karaTaban: 0.76, hiz: 0.25 },
  15: { cap: 30.0, kemer: 16, uc: 16, ana: '#ff1c34', ikincil: '#fff0ea', karaTaban: 0.92, hiz: 0.28 }
};
const _rutbeHalkaMat = new Map();
function rutbeHalkaMatAl(sv) {
  const k = Math.max(10, Math.min(15, Math.floor(Number(sv) || 10)));
  const hazir = _rutbeHalkaMat.get(k);
  if (hazir) return hazir;
  const cfg = RUTBE_HALKA_AYAR[k];
  // 512x512 tek seferlik tembel doku: R10-15 yoksa 0 bayt VRAM, aynı rütbedeki tüm gemiler tek dokuyu & materyali paylaşır
  const SZ = 512, c = document.createElement('canvas');
  c.width = c.height = SZ;
  const g = c.getContext('2d'), cx = SZ / 2, cy = SZ / 2;
  g.clearRect(0, 0, SZ, SZ);
  g.scale(0.5, 0.5); // 1024 koordinat uzayı → 512 pikselle 4× daha az bellek, aynı keskin oyma
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const daire = (r, w, renk, a = 1, kesik = null) => {
    g.save();
    g.strokeStyle = renk; g.globalAlpha = a; g.lineWidth = w;
    if (kesik) g.setLineDash(kesik);
    g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke();
    g.restore();
  };

  if (cfg.karaTaban > 0) {
    const gr = g.createRadialGradient(512, 512, 290, 512, 512, 500);
    gr.addColorStop(0.0, 'rgba(2, 1, 5, 0)');
    gr.addColorStop(0.35, `rgba(4, 2, 7, ${(cfg.karaTaban * 0.72).toFixed(2)})`);
    gr.addColorStop(0.76, `rgba(3, 1, 6, ${(cfg.karaTaban * 0.88).toFixed(2)})`);
    gr.addColorStop(0.92, `rgba(45, 5, 12, ${(cfg.karaTaban * 0.42).toFixed(2)})`);
    gr.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
  }

  daire(468, k >= 13 ? 7 : 5, k >= 14 ? '#08050b' : cfg.ana, 0.95);
  daire(468, 3.2, cfg.ana, 0.96);
  daire(448, 2.4, cfg.ikincil, 0.72);
  daire(404, 3.4, cfg.ana, 0.88);
  daire(376, 1.8, cfg.ikincil, 0.56);
  daire(426, 2.2, cfg.ikincil, 0.6, [4, 14]);

  for (let i = 0; i < cfg.kemer; i++) {
    const a = (i / cfg.kemer) * Math.PI * 2;
    g.save();
    g.translate(512, 512); g.rotate(a);
    g.strokeStyle = i % 2 === 0 ? cfg.ana : cfg.ikincil;
    g.fillStyle = cfg.ikincil;
    g.lineWidth = k >= 14 ? 3.2 : 2.6;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(0, -404);
    g.quadraticCurveTo(32, -430, 46, -448);
    g.quadraticCurveTo(22, -462, 0, -446);
    g.quadraticCurveTo(-22, -462, -46, -448);
    g.quadraticCurveTo(-32, -430, 0, -404);
    g.stroke();
    g.beginPath();
    g.moveTo(0, -396); g.lineTo(6.5, -389); g.lineTo(0, -382); g.lineTo(-6.5, -389); g.closePath();
    g.fill();
    g.restore();
  }

  for (let i = 0; i < cfg.uc; i++) {
    const ana = i % 2 === 0;
    const a = (i / cfg.uc) * Math.PI * 2;
    g.save();
    g.translate(512, 512); g.rotate(a);
    g.strokeStyle = ana ? cfg.ikincil : cfg.ana;
    g.fillStyle = ana ? cfg.ana : cfg.ikincil;
    g.globalAlpha = ana ? 0.98 : 0.78;
    g.lineWidth = ana ? 3.4 : 2.1;
    g.beginPath();
    g.moveTo(0, ana ? -504 : -486);
    g.lineTo(ana ? 15 : 9, -464);
    g.lineTo(0, -450);
    g.lineTo(ana ? -15 : -9, -464);
    g.closePath();
    if (k >= 13 && ana) { g.save(); g.fillStyle = '#07040a'; g.fill(); g.restore(); }
    g.stroke();
    if (ana) { g.beginPath(); g.arc(0, -470, 4.8, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: k >= 13 ? 0.94 : 0.86,
    blending: k >= 13 ? THREE.NormalBlending : THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  _rutbeHalkaMat.set(k, mat);
  return mat;
}
const duz = (geo, renk, op) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
};

// V4.4: 80+ gemi halkası için sahne başına paylaşımlı 2 InstancedMesh (160 DC → 2 DC, V4.2/V4.3 ile birebir aynı görünüm!)
const HALKA_BATCH_MAX = 128;
const _halkaBatches = new WeakMap();
const _hM = new THREE.Matrix4();
const _hPos = new THREE.Vector3();
const _hQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);

function halkaInstMatYap() {
  return new THREE.ShaderMaterial({
    vertexShader: `
      attribute vec4 aRenkOp;
      varying vec4 vRenkOp;
      void main() {
        vRenkOp = aRenkOp;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec4 vRenkOp;
      void main() {
        gl_FragColor = vRenkOp;
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

function halkaBatchAl(S) {
  let b = _halkaBatches.get(S);
  if (b) return b;
  const hGeo = halkaG.clone();
  const hArr = new Float32Array(HALKA_BATCH_MAX * 4);
  const hAttr = new THREE.InstancedBufferAttribute(hArr, 4);
  hAttr.setUsage(THREE.DynamicDrawUsage);
  hGeo.setAttribute('aRenkOp', hAttr);
  const halkaInst = new THREE.InstancedMesh(hGeo, halkaInstMatYap(), HALKA_BATCH_MAX);
  halkaInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  halkaInst.frustumCulled = false;
  halkaInst.count = 0;
  halkaInst.visible = false;
  S.add(halkaInst);

  const dGeo = dolguG.clone();
  const dArr = new Float32Array(HALKA_BATCH_MAX * 4);
  const dAttr = new THREE.InstancedBufferAttribute(dArr, 4);
  dAttr.setUsage(THREE.DynamicDrawUsage);
  dGeo.setAttribute('aRenkOp', dAttr);
  const dolguInst = new THREE.InstancedMesh(dGeo, halkaInstMatYap(), HALKA_BATCH_MAX);
  dolguInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dolguInst.frustumCulled = false;
  dolguInst.count = 0;
  dolguInst.visible = false;
  S.add(dolguInst);

  b = { halkaInst, hArr, hAttr, dolguInst, dArr, dAttr, kayitlar: new Map(), sonInst: false };
  _halkaBatches.set(S, b);
  return b;
}

export function halkaBatchGuncelle(S, T = 0) {
  const b = _halkaBatches.get(S);
  if (!b) return;
  const instMod = !!grafikAyarAl().instancedHalkaKalkan;
  if (!instMod) {
    if (b.sonInst) {
      b.halkaInst.count = 0; b.halkaInst.visible = false;
      b.dolguInst.count = 0; b.dolguInst.visible = false;
      for (const e of b.kayitlar.values()) {
        const islemeli = e.rutbeSv >= 10 && !!e.rutbeM;
        e.r.visible = !islemeli;
        if (e.d) e.d.visible = !islemeli;
      }
      b.sonInst = false;
    }
    for (const e of b.kayitlar.values()) {
      if (e.rutbeM && e.rutbeSv >= 10 && e.g.visible && e.g.parent) {
        const inv = 1 / Math.max(0.25, e.g.scale.x || 1);
        e.rutbeM.scale.setScalar(e.rutbeCap * inv);
        e.rutbeM.rotation.z = T * e.rutbeHiz;
      }
    }
    return;
  }
  b.sonInst = true;
  let hSay = 0, dSay = 0;
  for (const e of b.kayitlar.values()) {
    if (e.r.visible) e.r.visible = false;
    if (e.d && e.d.visible) e.d.visible = false;
    if (!e.g.visible || !e.g.parent) continue;
    // Rütbe 10-15 işlemeli Abis filigran halkası: sade halkayı çizmez (0 fazla çizim), kesin ≤30m çapta döner
    if (e.rutbeM && e.rutbeSv >= 10) {
      const inv = 1 / Math.max(0.25, e.g.scale.x || 1);
      e.rutbeM.scale.setScalar(e.rutbeCap * inv);
      e.rutbeM.rotation.z = T * e.rutbeHiz;
      continue;
    }
    if (hSay < HALKA_BATCH_MAX) {
      _hM.compose(e.g.position, _hQuat, e.g.scale);
      b.halkaInst.setMatrixAt(hSay, _hM);
      const i4 = hSay * 4;
      b.hArr[i4] = e.rC.r; b.hArr[i4 + 1] = e.rC.g; b.hArr[i4 + 2] = e.rC.b; b.hArr[i4 + 3] = e.rOp;
      hSay++;
    }
    if (e.dC && dSay < HALKA_BATCH_MAX) {
      _hPos.set(e.g.position.x, e.g.position.y - 0.02 * e.g.scale.y, e.g.position.z);
      _hM.compose(_hPos, _hQuat, e.g.scale);
      b.dolguInst.setMatrixAt(dSay, _hM);
      const i4 = dSay * 4;
      b.dArr[i4] = e.dC.r; b.dArr[i4 + 1] = e.dC.g; b.dArr[i4 + 2] = e.dC.b; b.dArr[i4 + 3] = 0.1;
      dSay++;
    }
  }
  b.halkaInst.count = hSay;
  b.halkaInst.visible = hSay > 0;
  if (hSay > 0) {
    b.halkaInst.instanceMatrix.needsUpdate = true;
    b.hAttr.needsUpdate = true;
  }
  b.dolguInst.count = dSay;
  b.dolguInst.visible = dSay > 0;
  if (dSay > 0) {
    b.dolguInst.instanceMatrix.needsUpdate = true;
    b.dAttr.needsUpdate = true;
  }
}

export function gemiHalkasi(S, renk, dolgu) {
  const op = renk === 0x6be38a ? .55 : .6;
  const g = new THREE.Group(), r = duz(halkaG, renk, op);
  g.add(r);
  let d = null;
  if (dolgu) {
    d = duz(dolguG, dolgu, .1);
    d.position.y = -.02;
    g.add(d);
  }
  if (grafikAyarAl().instancedHalkaKalkan) {
    r.visible = false;
    if (d) d.visible = false;
  }
  S.add(g);
  halkaBatchAl(S).kayitlar.set(g, {
    g, r, d, rC: new THREE.Color(renk), rOp: op, dC: dolgu ? new THREE.Color(dolgu) : null,
    rutbeSv: 0, rutbeM: null, rutbeCap: 0, rutbeHiz: 0
  });
  return g;
}

// Rütbe 10–15 arası gemi altı halkasını 23.5m → 30.0m işlemeli Abis filigran mührüne geçirir (R1-9 için 0 ek yük)
export function gemiHalkaRutbeAyarla(S, g, rutbeSv = 1) {
  if (!S || !g) return;
  const e = _halkaBatches.get(S)?.kayitlar.get(g);
  if (!e) return;
  const sv = Math.floor(Number(rutbeSv) || 1);
  if (sv < 10) {
    if (e.rutbeSv === 0) return;
    e.rutbeSv = 0;
    if (e.rutbeM) e.rutbeM.visible = false;
    if (!grafikAyarAl().instancedHalkaKalkan) {
      e.r.visible = true;
      if (e.d) e.d.visible = true;
    }
    return;
  }
  const hedefSv = Math.min(15, sv);
  if (e.rutbeSv === hedefSv && e.rutbeM) return;
  const cfg = RUTBE_HALKA_AYAR[hedefSv];
  const mat = rutbeHalkaMatAl(hedefSv);
  if (!e.rutbeM) {
    const m = new THREE.Mesh(rutbeDuzlemG, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    m.renderOrder = 2;
    m.userData.paylasilan = true;
    g.add(m);
    e.rutbeM = m;
  } else {
    e.rutbeM.material = mat;
    e.rutbeM.visible = true;
  }
  e.rutbeSv = hedefSv;
  e.rutbeCap = cfg.cap;
  e.rutbeHiz = cfg.hiz;
  e.r.visible = false;
  if (e.d) e.d.visible = false;
  const inv = 1 / Math.max(0.25, g.scale.x || 1);
  e.rutbeM.scale.setScalar(cfg.cap * inv);
}

export function gemiHalkasiSil(S, g) {
  if (!g) return;
  _halkaBatches.get(S)?.kayitlar.delete(g);
  S?.remove(g);
  g.traverse(o => {
    if (o.isMesh && o.material && !o.userData?.paylasilan) {
      if (Array.isArray(o.material)) o.material.forEach(m => m?.dispose?.());
      else o.material.dispose?.();
    }
  });
}

// D — Sekizgen Avcı Mührü: dönen sekizgen çerçeve + 4 köşe L kilit braketi + Space açıkken dönen 2 kor izi (Zero-GC)
function s2KilitOlustur() {
  const grup = new THREE.Group();
  grup.visible = false;

  // 1) İç hafif mühür dolgusu (Seçili: altın hâle · Space Ateş Açık: kızıl hâle)
  const dolguMat = new THREE.MeshBasicMaterial({
    color: 0xffd166, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide
  });
  const dolguMesh = new THREE.Mesh(new THREE.CircleGeometry(11.1, 8), dolguMat);
  dolguMesh.rotation.x = -Math.PI / 2;
  dolguMesh.position.y = -0.02;
  grup.add(dolguMesh);

  // 2) Dönen ana Sekizgen Avcı Çerçevesi
  const sekizgenMat = new THREE.MeshBasicMaterial({
    color: 0xffd166, transparent: true, opacity: 0.94, depthWrite: false, side: THREE.DoubleSide
  });
  const sekizgenMesh = new THREE.Mesh(new THREE.RingGeometry(11.25, 11.88, 8), sekizgenMat);
  sekizgenMesh.rotation.x = -Math.PI / 2;
  grup.add(sekizgenMesh);

  // 3) 4 adet keskin beyaz L-köşe kilit braketi (tıklanınca dıştan içe kilitlenir)
  const braketMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.96, depthWrite: false, side: THREE.DoubleSide
  });
  const kolGeo = new THREE.PlaneGeometry(2.35, 0.50);
  const kiskaclar = [];
  for (let i = 0; i < 4; i++) {
    const ang = i * Math.PI / 2 + Math.PI / 4;
    const kGrup = new THREE.Group();
    kGrup.rotation.y = -ang;
    const a1 = new THREE.Mesh(kolGeo, braketMat);
    a1.rotation.x = -Math.PI / 2; a1.rotation.z = Math.PI / 4; a1.position.set(-0.68, 0.05, -0.68);
    const a2 = new THREE.Mesh(kolGeo, braketMat);
    a2.rotation.x = -Math.PI / 2; a2.rotation.z = -Math.PI / 4; a2.position.set(-0.68, 0.05, 0.68);
    kGrup.add(a1, a2);
    grup.add(kGrup);
    kiskaclar.push({ g: kGrup, ang });
  }

  // 4) Space Ateş Açıkken çember içinde dönen 2 parlak kor kıvılcım izi
  const korGeo = new THREE.RingGeometry(10.35, 11.05, 28, 1, 0, 0.62);
  const korMat = new THREE.MeshBasicMaterial({
    color: 0xffae70, transparent: true, opacity: 0.95, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
  const kor1 = new THREE.Mesh(korGeo, korMat);
  kor1.rotation.x = -Math.PI / 2;
  kor1.position.y = 0.03;
  kor1.visible = false;
  const kor2 = new THREE.Mesh(korGeo, korMat);
  kor2.rotation.x = -Math.PI / 2;
  kor2.position.y = 0.03;
  kor2.visible = false;
  grup.add(kor1, kor2);

  return { grup, dolguMesh, dolguMat, sekizgenMesh, sekizgenMat, kiskaclar, braketMat, kor1, kor2 };
}

export function isaretlerKur(S) {
  const rotaC = rotaCizgisiKur(S);
  const s2 = s2KilitOlustur();
  S.add(s2.grup);

  const yay = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(Array.from({ length: 32 }, () => new THREE.Vector3())),
    new THREE.LineDashedMaterial({ color: 0xffd27a, dashSize: 1.4, gapSize: .9, transparent: true, opacity: .95 })
  );
  yay.frustumCulled = false; yay.visible = false; S.add(yay);
  const nisan = duz(new THREE.RingGeometry(2.2, 2.9, 40), 0xff7a4a, .9); nisan.visible = false; S.add(nisan);
  const menzilGeo = new THREE.RingGeometry(AYAR.menzilMax - .55, AYAR.menzilMax, 128);
  // Seçenek 4 · Taktik Nişan Kuşağı & Hedef Sektörü (Zero-GC tek ShaderMaterial · 128 üçgen · sıfır ek yük)
  const menzilUniforms = {
    uTime: { value: 0 },
    uRadius: { value: AYAR.menzilMax },
    uAtes: { value: 0 },
    uTargetDir: { value: new THREE.Vector2(1, 0) },
    uColor: { value: new THREE.Color(0x7dd8ff) }
  };
  const menzilMat = new THREE.ShaderMaterial({
    uniforms: menzilUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 vLocal;
      void main() {
        vLocal = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vLocal;
      uniform float uTime;
      uniform float uRadius;
      uniform float uAtes;
      uniform vec2 uTargetDir;
      uniform vec3 uColor;
      void main() {
        float r = length(vLocal);
        float px = 0.28 / max(20.0, uRadius);

        // Çok ince ve saydam iç kenar vurgusu (yalnızca dış %6'da — deniz ve gemiler tamamen önde)
        float rimT = clamp((r - 0.94) / 0.06, 0.0, 1.0);
        float rimIn = smoothstep(0.94, 1.0, r) * (1.0 - smoothstep(1.0, 1.0 + px * 0.6, r));
        float rimBand = rimIn * rimT * (0.032 + uAtes * 0.02);

        // İnce, sessiz dış sınır (kalın neon hale yok)
        float distEdge = abs(r - 1.0);
        float outerLine = (1.0 - smoothstep(px * 0.45, px * 1.35, distEdge)) * 0.22;
        float outerGlow = exp(-distEdge / max(1e-4, px * 2.0)) * (0.02 + uAtes * 0.015);

        // Seçili geminin yönünü gösteren hafif 50° yön sektörü
        vec2 dir = vLocal / max(1e-4, r);
        float ang = acos(clamp(dot(dir, uTargetDir), -1.0, 1.0));
        float secMask = 1.0 - smoothstep(0.41, 0.445, ang);

        float secGrad = smoothstep(0.62, 1.0, r) * (1.0 - smoothstep(1.0, 1.0 + px * 0.6, r));
        float secFill = secMask * secGrad * secGrad * (0.095 + uAtes * 0.045);

        // Seçili yönü çerçeveleyen ince yan çizgiler (0.78 -> 1.0)
        float edgeDist = abs(ang - 0.44) * r;
        float secEdge = (1.0 - smoothstep(px * 0.35, px * 1.1, edgeDist))
                      * smoothstep(0.77, 0.82, r)
                      * (1.0 - smoothstep(1.0, 1.0 + px * 0.5, r)) * 0.28;

        // Seçili gemi tarafında belirgin ama zarif ön yay
        float nabiz = mix(0.95, 0.86 + 0.14 * sin(uTime * 5.2), uAtes);
        float secArc = secMask * (1.0 - smoothstep(px * 0.55, px * 1.65, distEdge)) * (0.58 + uAtes * 0.14) * nabiz;
        float secGlow = secMask * exp(-distEdge / max(1e-4, px * 2.8)) * (0.11 + uAtes * 0.06) * nabiz;

        float alpha = clamp(rimBand + outerLine + outerGlow + secFill + secEdge + secArc + secGlow, 0.0, 0.68);
        if (alpha < 0.004) discard;

        vec3 parlak = mix(uColor, vec3(1.0, 0.98, 0.92), 0.42);
        float parlakPay = clamp(secArc + secEdge * 0.65 + secGlow * 0.4, 0.0, 1.0);
        gl_FragColor = vec4(mix(uColor, parlak, parlakPay), alpha);
      }
    `
  });
  const menzil = new THREE.Mesh(new THREE.RingGeometry(0.45, 1.06, 64, 1), menzilMat);
  menzil.rotation.x = -Math.PI / 2;
  menzil.renderOrder = 2;
  menzil.visible = false;
  S.add(menzil);
  // Karışık top diziliminde (ör. Altın 90m + İnci 130m) alt kademe menzillerini de gösteren 2 adet Zero-GC iç halka
  const altMenzil1 = duz(menzilGeo, 0xf0c878, .17); altMenzil1.visible = false; S.add(altMenzil1);
  const altMenzil2 = duz(menzilGeo, 0xcbd5e1, .15); altMenzil2.visible = false; S.add(altMenzil2);
  const v = new THREE.Vector3();
  let sonTikZaman = -10;
  let sonKilitZaman = -10;
  let sonKilitRef = null;

  return {
    hedefTikla(t) { sonTikZaman = t; },
    kilitTikla(t) { sonKilitZaman = t; },
    // Seyir rotası ve varış pusulası (rotaCizgisi.js)
    hedefGoster(p, t, gemi = null) {
      rotaC.guncelle(p, gemi, t, Math.max(0, t - sonTikZaman));
    },
    // D — Sekizgen Avcı Mührü: Seçili (altın #ffd166) / Space Ateş Açık (kor kızıl #ff4438 + 2 dönen kor izi)
    kilitGoster(hedefObj, h0, t, saldiriAktif = false) {
      if (!hedefObj || !hedefObj.s || hedefObj.s.hp <= 0) {
        s2.grup.visible = false;
        sonKilitRef = null;
        return;
      }
      if (hedefObj !== sonKilitRef) {
        sonKilitRef = hedefObj;
        sonKilitZaman = t;
      }
      const s = hedefObj.s;
      const olcek = s.tip === 'kraken' ? 1.05 : (s.gemiOlcek || 1);
      const anaRenk = saldiriAktif ? 0xff4438 : 0xffd166;
      const yas = Math.max(0, t - sonKilitZaman);
      const snap = Math.max(0, 1 - Math.min(1, yas / 0.28));

      s2.grup.visible = true;
      s2.grup.position.set(s.x, h0 + 0.85, s.z);
      s2.grup.scale.setScalar(olcek * (1 + snap * 0.18));

      s2.sekizgenMat.color.setHex(anaRenk);
      s2.dolguMat.color.setHex(anaRenk);
      s2.dolguMat.opacity = saldiriAktif ? 0.16 : 0.07;

      const rotAci = -t * (saldiriAktif ? 0.48 : 0.25);
      s2.sekizgenMesh.rotation.z = rotAci;
      s2.dolguMesh.rotation.z = rotAci;

      const br = 9.35 + Math.sin(t * 4.0) * 0.38 + snap * 2.2;
      for (let i = 0; i < 4; i++) {
        const k = s2.kiskaclar[i];
        k.g.position.set(Math.cos(k.ang) * br, 0.06, Math.sin(k.ang) * br);
      }

      s2.kor1.visible = saldiriAktif;
      s2.kor2.visible = saldiriAktif;
      if (saldiriAktif) {
        const korAci = -t * 2.8;
        s2.kor1.rotation.z = korAci;
        s2.kor2.rotation.z = korAci + Math.PI;
      }
    },
    // o: çıkış noktası, p: düşme noktası, h: yay yüksekliği, bordaMenzil: takılı borda toplarının gerçek menzili
    nisanGoster(acik, o, p, h, gemi, h0, t, yayNoktasi, renk = 0xffd27a, bordaMenzil = AYAR.menzilMax, ustRenk = 0xffe4a8, ekM1 = 0, ekRenk1 = 0xf0c878, ekM2 = 0, ekRenk2 = 0xcbd5e1, optAktif = false, atesAktif = false) {
      yay.visible = nisan.visible = menzil.visible = acik;
      if (!acik) {
        altMenzil1.visible = false;
        altMenzil2.visible = false;
        return;
      }
      yay.material.color.setHex(renk); nisan.material.color.setHex(renk === 0xffd27a ? 0xff7a4a : renk);
      const lp = yay.geometry.attributes.position;
      for (let i = 0; i < 32; i++) { yayNoktasi(o, p, h, i / 31, v); lp.setXYZ(i, v.x, v.y, v.z); }
      lp.needsUpdate = true; yay.computeLineDistances();
      nisan.position.set(p.x, p.y + .15, p.z); nisan.scale.setScalar(1 + .1 * Math.sin(t * 10));
      const disMenzil = bordaMenzil || AYAR.menzilMax;
      menzil.position.set(gemi.x, h0 + .6, gemi.z);
      menzil.scale.setScalar(Math.max(12, disMenzil));
      const menzilDisi = renk === 0xff5a4a;
      const dxH = p.x - gemi.x, dzH = p.z - gemi.z;
      const lenH = Math.hypot(dxH, dzH);
      if (lenH > 0.01) menzilUniforms.uTargetDir.value.set(dxH / lenH, -dzH / lenH);
      menzilUniforms.uTime.value = t;
      menzilUniforms.uRadius.value = disMenzil;
      menzilUniforms.uAtes.value = (!menzilDisi && atesAktif) ? 1.0 : 0.0;
      menzilUniforms.uColor.value.setHex(menzilDisi ? 0xff5a4a : atesAktif ? 0xffbe4a : ustRenk);

      if (ekM1 > 0 && Math.abs(ekM1 - bordaMenzil) > 2) {
        altMenzil1.visible = true;
        altMenzil1.position.set(gemi.x, h0 + .58, gemi.z);
        altMenzil1.scale.setScalar(Math.max(.2, ekM1 / AYAR.menzilMax));
        altMenzil1.material.color.setHex(ekRenk1);
      } else {
        altMenzil1.visible = false;
      }

      if (ekM2 > 0 && Math.abs(ekM2 - bordaMenzil) > 2 && Math.abs(ekM2 - ekM1) > 2) {
        altMenzil2.visible = true;
        altMenzil2.position.set(gemi.x, h0 + .56, gemi.z);
        altMenzil2.scale.setScalar(Math.max(.2, ekM2 / AYAR.menzilMax));
        altMenzil2.material.color.setHex(ekRenk2);
      } else {
        altMenzil2.visible = false;
      }
    },
    halkaBatchGuncelle(T = 0) {
      halkaBatchGuncelle(S, T);
    }
  };
}
