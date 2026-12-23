// Kara Kanlı Kızılbaşlar Üretim Limanı & Karargâh Üssü — Canlı 3D Deniz + Elit Gemi Önizlemesi
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const SECENEKLER = {
  a: { ad: 'Seçenek A · Kızıl Koy Tersanesi & Karargâhı', url: '/test-kizilbas/kizilbas_a.webp', w: 1145, h: 727 },
  b: { ad: 'Seçenek B · Demir Kapılı Savaş Üssü & Tersane', url: '/test-kizilbas/kizilbas_b.webp', w: 1109, h: 735 }
};

const wrap = document.getElementById('wrap');
const hudStat = document.getElementById('hud-stat');

const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

const deniz = denizKur(S);
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;
for (let i = 0; i < ADA_SAYISI; i++) deniz.adaMaskesi(i, bosDoku, 9e4, 9e4, 1, 1, false);

const loader = new THREE.TextureLoader();
const texCache = new Map();
const maskeCache = new Map();

function maskeUret(img, mpay = 0.60, blurPx = 6) {
  const MW = 256, oran = img.height / img.width;
  const iw = MW / (1 + 2 * mpay), ih = iw * oran, p = iw * mpay;
  const MH = Math.max(2, Math.round(ih + 2 * p));
  const bulanik = px => {
    const c = document.createElement('canvas'); c.width = MW; c.height = MH;
    const g = c.getContext('2d');
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    return g.getImageData(0, 0, MW, MH);
  };
  const kat = [bulanik(blurPx), bulanik(Math.max(3, Math.round(blurPx * 0.45))), bulanik(2.5)];
  const b = document.createElement('canvas'); b.width = MW; b.height = MH;
  const bg = b.getContext('2d'), out = bg.createImageData(MW, MH);
  for (let i = 0; i < MW * MH; i++) {
    out.data[i * 4] = kat[0].data[i * 4 + 3];
    out.data[i * 4 + 1] = kat[1].data[i * 4 + 3];
    out.data[i * 4 + 2] = kat[2].data[i * 4 + 3];
    out.data[i * 4 + 3] = 255;
  }
  bg.putImageData(out, 0, 0);
  const kiyi = new THREE.CanvasTexture(b);
  kiyi.generateMipmaps = false;
  kiyi.minFilter = kiyi.magFilter = THREE.LinearFilter;
  kiyi.wrapS = kiyi.wrapT = THREE.ClampToEdgeWrapping;
  return kiyi;
}

function yukle(key) {
  if (texCache.has(key)) return texCache.get(key);
  const p = new Promise(res => {
    loader.load(SECENEKLER[key].url, tex => {
      tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      maskeCache.set(key, maskeUret(tex.image, 0.60, 6));
      res(tex);
    });
  });
  texCache.set(key, p);
  return p;
}

const adaMat = new THREE.ShaderMaterial({
  uniforms: {
    uTex: { value: bosDoku },
    uLagun: { value: new THREE.Color(0x147b89) },
    uGunes: { value: new THREE.Color(0xf6ead0) }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D uTex; uniform vec3 uLagun; uniform vec3 uGunes; varying vec2 vUv;
void main(){
  vec4 c = texture2D(uTex, vUv);
  if (c.a < 0.02) discard;
  vec3 col = c.rgb;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(luma), col, 1.15);
  float golgeK = (1.0 - smoothstep(0.16, 0.68, luma)) * 0.10;
  col = mix(col, uLagun * (0.62 + luma * 0.55), golgeK);
  float aydinK = smoothstep(0.48, 0.92, luma) * 0.08;
  col = mix(col, col * uGunes * 1.02, aydinK);
  float kenarA = smoothstep(0.02, 0.42, c.a);
  float kiyiTint = (1.0 - smoothstep(0.12, 0.78, c.a)) * 0.45;
  col = mix(col, vec3(0.11, 0.54, 0.60), kiyiTint);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), kenarA);
}`,
  transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide
});

const adaMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), adaMat);
adaMesh.quaternion.copy(KAMERA_DONUS);
adaMesh.position.set(0, 0, 0).addScaledVector(KAMERA_YON, -95);
adaMesh.renderOrder = -1;
S.add(adaMesh);

let aktifKey = 'a';
let adaGenislik = 320;
let kameraMod = 'ada';
let otoTur = true;
let zoom = 1.42;

async function secenekUygula(key) {
  aktifKey = key;
  const cfg = SECENEKLER[key];
  const tex = await yukle(key);
  adaMat.uniforms.uTex.value = tex;
  olcekUygula();
  document.querySelectorAll('.secenek-kart').forEach(b => b.classList.toggle('aktif', b.dataset.sec === key));
  hudStat.textContent = `${cfg.ad} · Genişlik: ${adaGenislik}m · Hızlı Önizleme (Onay sonrası 4K)`;
}

function olcekUygula() {
  const cfg = SECENEKLER[aktifKey];
  const oran = cfg.h / cfg.w;
  const en = adaGenislik, boy = en * oran;
  adaMesh.scale.set(-en, boy, 1);
  const m = maskeCache.get(aktifKey);
  if (m) deniz.adaMaskesi(0, m, 0, 0, en * (1 + 2 * 0.60), boy + 2 * 0.60 * en, true);
}

// 3D Elit Gemi
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
govdeBoyaUygula(elitModel.boya);
const floatTazele = () => yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
floatTazele();
yelkenGorselleriHazir(floatTazele);

const gemi = { x: 0, z: 185, h: 0, spd: 0, hp: 560, dead: 0, gemiOlcek: elitModel.olcek || 1.22 };
let turAci = Math.PI * 0.5;
const tus = {};
window.addEventListener('keydown', e => {
  tus[e.code] = true;
  if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)) {
    otoTur = false; btnTur.classList.remove('aktif'); btnTur.textContent = 'Gemi Oto-Tur: Kapalı';
  }
});
window.addEventListener('keyup', e => { tus[e.code] = false; });
wrap.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.65, Math.min(2.2, zoom + (e.deltaY > 0 ? 0.1 : -0.1))); }, { passive: false });

document.querySelectorAll('.secenek-kart').forEach(b => b.addEventListener('click', () => secenekUygula(b.dataset.sec)));
const olcekRng = document.getElementById('olcek-rng');
const olcekYazi = document.getElementById('olcek-yazi');
olcekRng.addEventListener('input', () => {
  adaGenislik = Number(olcekRng.value);
  olcekYazi.textContent = `${adaGenislik}m`;
  olcekUygula();
  hudStat.textContent = `${SECENEKLER[aktifKey].ad} · Genişlik: ${adaGenislik}m · Hızlı Önizleme (Onay sonrası 4K)`;
});
const btnKamAda = document.getElementById('btn-kam-ada');
const btnKamGemi = document.getElementById('btn-kam-gemi');
btnKamAda.addEventListener('click', () => { kameraMod = 'ada'; btnKamAda.classList.add('aktif'); btnKamGemi.classList.remove('aktif'); });
btnKamGemi.addEventListener('click', () => { kameraMod = 'gemi'; btnKamGemi.classList.add('aktif'); btnKamAda.classList.remove('aktif'); });
const btnTur = document.getElementById('btn-tur');
btnTur.addEventListener('click', () => { otoTur = !otoTur; btnTur.classList.toggle('aktif', otoTur); btnTur.textContent = `Gemi Oto-Tur: ${otoTur ? 'Açık' : 'Kapalı'}`; });

Promise.all([yukle('a'), yukle('b')]).then(() => secenekUygula('a'));

let son = performance.now();
function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - son) / 1000);
  son = now;
  const T = now / 1000;

  if (otoTur) {
    turAci += dt * 0.22;
    const r = adaGenislik * 0.60;
    const nx = Math.cos(turAci) * r, nz = Math.sin(turAci) * r * 0.9;
    gemi.h = -Math.atan2(nz - gemi.z, nx - gemi.x);
    gemi.x = nx; gemi.z = nz; gemi.spd = 14;
  } else {
    if (tus.KeyA || tus.ArrowLeft) gemi.h += dt * 1.8;
    if (tus.KeyD || tus.ArrowRight) gemi.h -= dt * 1.8;
    const gaz = (tus.KeyW || tus.ArrowUp) ? 1 : (tus.KeyS || tus.ArrowDown) ? -0.4 : 0;
    gemi.spd += (gaz * 24 - gemi.spd) * Math.min(1, dt * 3);
    gemi.x += Math.cos(gemi.h) * gemi.spd * dt;
    gemi.z -= Math.sin(gemi.h) * gemi.spd * dt;
  }

  const kamX = kameraMod === 'gemi' ? gemi.x : KAMERA_SAG.x * 48;
  const kamZ = kameraMod === 'gemi' ? gemi.z : KAMERA_SAG.z * 48;
  kameraTakip(kamX, kamZ, 305 * zoom, dt);
  deniz.guncelle(T, K, kamX, kamZ, 9999, 12000);
  gemiPoz(anaGemi.grup, gemi, T, true, dt);
  yelkenGuncelle(anaGemi, gemi, T, Math.min(1, Math.max(0.25, Math.abs(gemi.spd) / 24)));
  ciz();
}
requestAnimationFrame(dongu);
