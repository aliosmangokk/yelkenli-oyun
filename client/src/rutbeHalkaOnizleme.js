import * as THREE from 'three';
import { rutbeBul, rutbeMadalyonSvg } from '../../shared/rutbe.js';
import { RUTBE_HALKA_AYAR, RUTBE_AAA_VERT, RUTBE_AAA_FRAG, rutbeMaskeAl } from './render/isaretler.js';

const SETLER = {
  '4lu': [10, 12, 14, 15],
  kizil: [10, 11, 12, 13],
  kara:  [12, 13, 14, 15]
};

let aktifMod = 'aaa';
let aktifSet = '4lu';
let aktifYogun = 'asil';
let refGoster = true;

const sariciEl = document.getElementById('sahne-sarici');
const izgaraEl = document.getElementById('izgara');
const glCanvas = document.getElementById('gl-canvas');

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setScissorTest(true);

const eskiMatOnbellek = new Map();
function tekKatmanMatAl(sv) {
  if (eskiMatOnbellek.has(sv)) return eskiMatOnbellek.get(sv);
  const cfg = RUTBE_HALKA_AYAR[sv];
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMask: { value: rutbeMaskeAl(sv) }, uAna: { value: new THREE.Color(cfg.ana) }, uKara: { value: cfg.kara } },
    vertexShader: RUTBE_AAA_VERT,
    fragmentShader: `
      uniform sampler2D uMask; uniform vec3 uAna; uniform float uKara; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0; if (length(p) > 1.0) discard;
        vec3 m = texture2D(uMask, vUv).rgb;
        float s = m.b * uKara;
        float a = clamp(max(s * 0.9, m.r * 0.88), 0.0, 0.94);
        if (a < 0.015) discard;
        vec3 col = mix(vec3(0.02, 0.015, 0.028), uAna, clamp(m.r * 1.15, 0.0, 1.0));
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  eskiMatOnbellek.set(sv, mat);
  return mat;
}

const SU_FRAG = `
  uniform float uT;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 16.0;
    float w1 = sin(p.x * 1.3 + uT * 0.95 + sin(p.y * 1.1 - uT * 0.65)) * 0.5 + 0.5;
    float w2 = sin(p.y * 2.0 - uT * 0.8 + cos(p.x * 1.5 + uT * 0.55)) * 0.5 + 0.5;
    float par = pow(w1 * w2, 3.2) * 0.14;
    float rad = length(vUv - 0.5);
    vec3 dip = vec3(0.022, 0.13, 0.20);
    vec3 ust = vec3(0.065, 0.31, 0.40);
    vec3 col = mix(ust, dip, smoothstep(0.08, 0.74, rad)) + vec3(0.45, 0.88, 0.96) * par;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Zarif kavisli kalyon gövdesi (oyuncak kutu yerine gerçek gemi oranı ~15m)
function zarifGemiYap() {
  const g = new THREE.Group();
  const sekil = new THREE.Shape();
  sekil.moveTo(8.2, 0);
  sekil.quadraticCurveTo(4.2, 2.35, -6.2, 1.95);
  sekil.lineTo(-7.2, 1.45);
  sekil.lineTo(-7.2, -1.45);
  sekil.lineTo(-6.2, -1.95);
  sekil.quadraticCurveTo(4.2, -2.35, 8.2, 0);

  const govdeGeo = new THREE.ExtrudeGeometry(sekil, { depth: 2.1, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.18, bevelSegments: 2 });
  govdeGeo.rotateX(Math.PI / 2);
  const govde = new THREE.Mesh(govdeGeo, new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.78 }));
  govde.position.y = 2.1;

  const guverte = new THREE.Mesh(
    new THREE.ShapeGeometry(sekil),
    new THREE.MeshStandardMaterial({ color: 0x6f4828, roughness: 0.85, side: THREE.DoubleSide })
  );
  guverte.rotation.x = -Math.PI / 2;
  guverte.position.y = 2.22;
  guverte.scale.setScalar(0.92);

  // Kıç kasarası & civadra (pruva direği)
  const kic = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 3.2), new THREE.MeshStandardMaterial({ color: 0x2d190e, roughness: 0.76 }));
  kic.position.set(-5.3, 2.65, 0);
  const civadra = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 5.2, 7), new THREE.MeshStandardMaterial({ color: 0x24140a, roughness: 0.88 }));
  civadra.rotation.z = -1.24;
  civadra.position.set(9.8, 2.8, 0);

  g.add(govde, guverte, kic, civadra);

  // 3 direk + şişkin kavisli yelkenler
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x221208, roughness: 0.9 });
  const yelkenMat = new THREE.MeshStandardMaterial({ color: 0xeee0c4, roughness: 0.68, side: THREE.DoubleSide });
  for (const [dx, h, w] of [[3.2, 8.8, 4.8], [-0.4, 10.6, 5.8], [-4.2, 7.6, 3.8]]) {
    const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, h, 8), direkMat);
    direk.position.set(dx, 2.1 + h * 0.5, 0);
    const yGeo = new THREE.PlaneGeometry(w, h * 0.52, 8, 4);
    const pos = yGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) / (w * 0.5);
      const vy = pos.getY(i) / (h * 0.26);
      pos.setZ(i, (1 - vx * vx) * (1 - vy * vy * 0.45) * 1.15);
    }
    yGeo.computeVertexNormals();
    const yelken = new THREE.Mesh(yGeo, yelkenMat);
    yelken.rotation.y = Math.PI / 2;
    yelken.position.set(dx + 0.3, 2.3 + h * 0.54, 0);
    g.add(direk, yelken);
  }
  return g;
}

const sahneSlotlar = [];
const ortakDuzlem = new THREE.PlaneGeometry(1, 1);
const refHalkaGeo = new THREE.RingGeometry(10.85, 11.15, 72);
const refHalkaMat = new THREE.MeshBasicMaterial({ color: 0x72f5aa, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide });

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
        <em>Gemi: ~15m · Eski Halka: 22m</em>
        <em>İşlemeli Astrolab: <b>${cfg.cap}m</b> (Tıkla → Darbe)</em>
      </div>
    </div>`;
  }).join('');

  izgaraEl.querySelectorAll('.kart').forEach((kartEl, idx) => {
    const sv = Number(kartEl.dataset.sv);
    const cfg = RUTBE_HALKA_AYAR[sv];
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-32, 32, 22, -22, 1, 240);
    cam.position.set(0, 62, 50);
    cam.lookAt(0, 0, -2.5);

    scene.add(new THREE.HemisphereLight(0xf2fbff, 0x163848, 1.28));
    const gunes = new THREE.DirectionalLight(0xfff1d6, 1.5);
    gunes.position.set(28, 44, 22);
    scene.add(gunes);

    const suMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 } },
      vertexShader: RUTBE_AAA_VERT,
      fragmentShader: SU_FRAG
    });
    const su = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), suMat);
    su.rotation.x = -Math.PI / 2;
    su.position.y = -0.1;
    scene.add(su);

    const refMesh = new THREE.Mesh(refHalkaGeo, refHalkaMat);
    refMesh.rotation.x = -Math.PI / 2;
    refMesh.position.y = 0.05;
    scene.add(refMesh);

    const aaaMat = new THREE.ShaderMaterial({
      uniforms: {
        uMask:   { value: rutbeMaskeAl(sv) },
        uT:      { value: 0 },
        uHiz:    { value: cfg.hiz },
        uKara:   { value: cfg.kara },
        uParlak: { value: aktifYogun === 'guclu' ? 1.32 : 1.08 },
        uDarbe:  { value: 0 },
        uAna:    { value: new THREE.Color(cfg.ana) },
        uKor:    { value: new THREE.Color(cfg.parlak) }
      },
      vertexShader: RUTBE_AAA_VERT,
      fragmentShader: RUTBE_AAA_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const halkaMesh = new THREE.Mesh(ortakDuzlem, aktifMod === 'aaa' ? aaaMat : tekKatmanMatAl(sv));
    halkaMesh.rotation.x = -Math.PI / 2;
    halkaMesh.position.y = 0.14;
    halkaMesh.scale.setScalar(cfg.cap);
    scene.add(halkaMesh);

    const gemi = zarifGemiYap();
    gemi.rotation.y = -0.28;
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
    const gorus = 54; // 50m çember tam ve görkemli sığsın
    s.cam.left = -gorus * aspect * 0.5;
    s.cam.right = gorus * aspect * 0.5;
    s.cam.top = gorus * 0.5;
    s.cam.bottom = -gorus * 0.5;
    s.cam.updateProjectionMatrix();

    s.suMat.uniforms.uT.value = T;
    s.refMesh.visible = refGoster;
    s.gemi.position.y = Math.sin(T * 1.9 + s.faz) * 0.16;
    s.gemi.rotation.z = Math.sin(T * 1.4 + s.faz) * 0.025;

    if (s.darbeT >= 0) {
      s.darbeT += dt / 1.05;
      if (s.darbeT >= 1) s.darbeT = -1;
    }

    const hedefMat = aktifMod === 'aaa' ? s.aaaMat : tekKatmanMatAl(s.sv);
    if (s.halkaMesh.material !== hedefMat) s.halkaMesh.material = hedefMat;
    if (aktifMod === 'aaa') {
      s.aaaMat.uniforms.uT.value = T;
      s.aaaMat.uniforms.uParlak.value = aktifYogun === 'guclu' ? 1.32 : 1.08;
      s.aaaMat.uniforms.uDarbe.value = s.darbeT >= 0 ? s.darbeT : 0;
      s.halkaMesh.rotation.z = 0;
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
