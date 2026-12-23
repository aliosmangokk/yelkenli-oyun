// Filo Kalesi — 4 Bağımsız Kule İnşa, Seviye Atlama (Sv.0..Sv.3) & Canlı Top Yıkımı 3D Önizlemesi
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const KULE_KODLAR = ['nw', 'ne', 'sw', 'se'];
const DURUMLAR = [
  { id: 'sv0',   kisa: 'Yıkık',  ad: 'Yıkık Harabe (Sv.0)', hp: 0,    maxHp: 600,  menzil: 0,   renk: 0xd9483b, yikik: true },
  { id: 'sv1',   kisa: 'Sv.1',   ad: 'Taş Burç · Sv.1',     hp: 600,  maxHp: 600,  menzil: 78,  renk: 0x8be6ff, yikik: false },
  { id: 'sv2',   kisa: 'Sv.2',   ad: 'Savaş Kulesi · Sv.2', hp: 1200, maxHp: 1200, menzil: 98,  renk: 0xffd166, yikik: false },
  { id: 'sv3',   kisa: 'Sv.3',   ad: 'İmparatorluk · Sv.3', hp: 2200, maxHp: 2200, menzil: 118, renk: 0xff8c38, yikik: false },
  { id: 'enkaz', kisa: 'Enkaz',  ad: 'Yıkılmış Dev Enkaz',  hp: 0,    maxHp: 2200, menzil: 0,   renk: 0xff5a36, yikik: true }
];
const DURUM_BY_ID = Object.fromEntries(DURUMLAR.map(d => [d.id, d]));

const wrap = document.getElementById('wrap');
const kuleKatman = document.getElementById('kule-katman');
const kuleListeEl = document.getElementById('kule-liste');
const hudStat = document.getElementById('hud-stat');
const durumRozet = document.getElementById('durum-rozet');

const { R, S, C: K, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => wrap.clientWidth || window.innerWidth,
  yukseklik: () => wrap.clientHeight || window.innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 2),
  golgeBoyu: 1024
});

// Canlı oyunun birebir 3D denizi
const deniz = denizKur(S);
const bosDoku = new THREE.DataTexture(new Uint8Array(4), 1, 1);
bosDoku.needsUpdate = true;
for (let i = 0; i < ADA_SAYISI; i++) deniz.adaMaskesi(i, bosDoku, 9e4, 9e4, 1, 1, false);

let META = null;
let W = 1609, H = 1108;
const tuval = document.createElement('canvas');
const ctx = tuval.getContext('2d');
let adaTex = null;
let adaMesh = null;
let kiyiMaske = null;

const imgCache = new Map();
function resimYukle(url) {
  if (imgCache.has(url)) return imgCache.get(url);
  const p = new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
  imgCache.set(url, p);
  return p;
}

function maskeUret(img, mpay = 0.60, blurPx = 6) {
  const MW = 256;
  const oran = img.height / img.width;
  const iw = MW / (1 + 2 * mpay);
  const ih = iw * oran;
  const p = iw * mpay;
  const MH = Math.max(2, Math.round(ih + 2 * p));
  const bulanik = px => {
    const c = document.createElement('canvas');
    c.width = MW; c.height = MH;
    const g = c.getContext('2d');
    if (px > 0) g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    return g.getImageData(0, 0, MW, MH);
  };
  const kat = [bulanik(blurPx), bulanik(Math.max(3, Math.round(blurPx * 0.45))), bulanik(2.5)];
  const b = document.createElement('canvas');
  b.width = MW; b.height = MH;
  const bg = b.getContext('2d');
  const out = bg.createImageData(MW, MH);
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

// Kule durumları (başlangıç: karma canlı savaş durumu!)
const kuleDurum = { nw: 'sv3', ne: 'enkaz', sw: 'sv1', se: 'sv2' };
let adaGenislik = 295;
let menzilAcik = true;
let etiketAcik = true;
let kameraMod = 'ada';
let otoTur = true;
let zoom = 1.48;

// 3D Menzil halkaları, inşa/yıkım şok halkaları, canlı duman & kor parçacıkları, uçan top güllesi (Zero-GC havuz!)
const kuleFx = {};
const halkaGeo = new THREE.RingGeometry(0.96, 1.0, 64);
const flasGeo = new THREE.CircleGeometry(1, 32);
for (const k of KULE_KODLAR) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(halkaGeo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.5;
  S.add(m);
  const fMat = new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const flas = new THREE.Mesh(flasGeo, fMat);
  flas.rotation.x = -Math.PI / 2;
  flas.position.y = 1.0;
  S.add(flas);
  kuleFx[k] = { m, mat, flas, fMat, flasT: 0, flasRenk: 0xffe484 };
}

// Hafif 3D parçacık havuzu (yıkık kule dumanı, kor kıvılcımları, inşa ışıltısı, top patlaması)
const PARCA_MAX = 140;
const parcaGeo = new THREE.SphereGeometry(1, 8, 8);
const parcalar = [];
for (let i = 0; i < PARCA_MAX; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0, depthWrite: false });
  const m = new THREE.Mesh(parcaGeo, mat);
  m.visible = false;
  S.add(m);
  parcalar.push({ m, mat, t: 0, omur: 1, vx: 0, vy: 0, vz: 0, s0: 1, s1: 3, op: 0.7 });
}
let parcaIdx = 0;
function parcaSal(x, y, z, vx, vy, vz, renk, s0, s1, omur, op = 0.72, add = false) {
  const p = parcalar[parcaIdx++ % PARCA_MAX];
  p.m.position.set(x, y, z);
  p.m.scale.setScalar(s0);
  p.m.visible = true;
  p.mat.color.setHex(renk);
  p.mat.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending;
  p.t = 0; p.omur = omur;
  p.vx = vx; p.vy = vy; p.vz = vz;
  p.s0 = s0; p.s1 = s1; p.op = op;
}

// Uçan kuşatma top güllesi havuzu
const gulleler = [];
const gulleGeo = new THREE.SphereGeometry(2.1, 10, 10);
const gulleMat = new THREE.MeshBasicMaterial({ color: 0xffb84a });

function kuleDunyaPoz(k) {
  const en = adaGenislik;
  const boy = en * (H / W);
  const info = META.kuleler[k];
  const du = (info.u - 0.5) * en;
  const dv = (info.v - 0.5) * boy;
  const p = new THREE.Vector3().addScaledVector(KAMERA_SAG, du).addScaledVector(KAMERA_YUKARI, dv);
  const t = -p.y / KAMERA_YON.y;
  p.addScaledVector(KAMERA_YON, t);
  return { x: p.x, z: p.z };
}

function patlamaEfekti(x, z) {
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * 6.283, spd = 8 + Math.random() * 20;
    parcaSal(x, 6, z, Math.cos(a) * spd, 12 + Math.random() * 18, Math.sin(a) * spd, i % 2 ? 0xff7b28 : 0xffe066, 2.2, 6.2, 0.75 + Math.random() * 0.35, 0.9, true);
  }
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * 6.283, spd = 4 + Math.random() * 12;
    parcaSal(x, 8, z, Math.cos(a) * spd, 8 + Math.random() * 12, Math.sin(a) * spd, 0x262220, 3.5, 9.5, 1.3 + Math.random() * 0.5, 0.65, false);
  }
}

function insaEfekti(x, z) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283, r = 6 + Math.random() * 10;
    parcaSal(x + Math.cos(a) * r, 4, z + Math.sin(a) * r, Math.cos(a) * 3, 14 + Math.random() * 12, Math.sin(a) * 3, i % 3 ? 0xffdf78 : 0xffffff, 1.6, 0.4, 0.85 + Math.random() * 0.3, 0.92, true);
  }
}

function kuleyeAtesEt(k, hedefDurum) {
  if (!META) return;
  const p = kuleDunyaPoz(k);
  const m = new THREE.Mesh(gulleGeo, gulleMat);
  S.add(m);
  gulleler.push({
    m, ox: gemi.x, oz: gemi.z, tx: p.x, tz: p.z, t: 0, sure: 0.62, k, hedefDurum
  });
}

// 3D Kule üstü HTML etiketleri
const kuleTagMap = {};
function etiketleriKur() {
  kuleKatman.innerHTML = '';
  for (const k of KULE_KODLAR) {
    const el = document.createElement('div');
    el.className = 'kule-tag';
    el.innerHTML = `
      <div class="kt-ust"><span>${META.kuleler[k].ad}</span><span class="kt-sv"></span></div>
      <div class="kt-bar"><div class="kt-dolgu"></div></div>
      <div class="kt-aks">
        <button class="kt-btn insa">⬆ İnşa</button>
        <button class="kt-btn yik">💣 Yık</button>
      </div>`;
    el.querySelector('.insa').addEventListener('click', () => kuleBirKademeYukselt(k));
    el.querySelector('.yik').addEventListener('click', () => kuleYikAksiyon(k));
    kuleKatman.appendChild(el);
    kuleTagMap[k] = {
      el,
      svEl: el.querySelector('.kt-sv'),
      dolguEl: el.querySelector('.kt-dolgu'),
      insaBtn: el.querySelector('.insa'),
      yikBtn: el.querySelector('.yik')
    };
  }
}

function panelKuleListesiKur() {
  kuleListeEl.innerHTML = '';
  for (const k of KULE_KODLAR) {
    const row = document.createElement('div');
    row.className = 'kule-satir';
    row.innerHTML = `
      <div class="kule-bas"><span>${META.kuleler[k].ad} Kulesi</span><small id="lbl-${k}"></small></div>
      <div class="btn-grup bes">
        ${DURUMLAR.map(d => `<button class="btn ${d.yikik ? 'yik' : ''}" data-k="${k}" data-d="${d.id}">${d.kisa}</button>`).join('')}
      </div>`;
    row.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('click', () => {
        const dId = b.dataset.d;
        const onceki = kuleDurum[k];
        if (dId === onceki) return;
        if (DURUM_BY_ID[dId].yikik && !DURUM_BY_ID[onceki].yikik) {
          kuleyeAtesEt(k, dId);
        } else {
          kuleDurumAyarla(k, dId, !DURUM_BY_ID[dId].yikik ? 'insa' : 'yik');
        }
      });
    });
    kuleListeEl.appendChild(row);
  }
}

function kuleBirKademeYukselt(k) {
  const cur = kuleDurum[k];
  const siradaki = cur === 'sv0' || cur === 'enkaz' ? 'sv1' : cur === 'sv1' ? 'sv2' : cur === 'sv2' ? 'sv3' : 'sv3';
  kuleDurumAyarla(k, siradaki, 'insa');
}

function kuleYikAksiyon(k) {
  const cur = kuleDurum[k];
  if (cur === 'sv0') return;
  const hedef = cur === 'sv3' ? 'enkaz' : 'sv0';
  kuleyeAtesEt(k, hedef);
}

async function kuleDurumAyarla(k, yeniDurum, efektTip = null) {
  kuleDurum[k] = yeniDurum;
  await tuvaliBirlestir();
  if (efektTip && META) {
    const p = kuleDunyaPoz(k);
    const fx = kuleFx[k];
    fx.flasT = 1.0;
    fx.flasRenk = efektTip === 'yik' ? 0xff5a32 : 0xffe484;
    fx.fMat.color.setHex(fx.flasRenk);
    if (efektTip === 'yik') patlamaEfekti(p.x, p.z);
    else insaEfekti(p.x, p.z);
  }
}

function adaOlcekUygula() {
  if (!adaMesh || !META) return;
  const en = adaGenislik;
  const boy = en * (H / W);
  adaMesh.scale.set(-en, en, 1);
  if (kiyiMaske) deniz.adaMaskesi(0, kiyiMaske, 0, 0, en * (1 + 2 * 0.60), boy + 2 * 0.60 * en, true);
  for (const k of KULE_KODLAR) {
    const p = kuleDunyaPoz(k);
    const info = DURUM_BY_ID[kuleDurum[k]];
    const h = kuleFx[k];
    h.m.position.set(p.x, 0.5, p.z);
    h.m.scale.setScalar(Math.max(1, info.menzil));
    h.m.visible = menzilAcik && info.menzil > 0;
    h.mat.color.setHex(info.renk);
    h.flas.position.set(p.x, 1.0, p.z);
  }
}

async function tuvaliBirlestir() {
  if (!META) return;
  const baseImg = await resimYukle(META.taban);
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(baseImg, 0, 0, W, H);
  for (const k of KULE_KODLAR) {
    const dId = kuleDurum[k];
    if (dId === 'sv0') continue;
    const y = META.kuleler[k].yamalar[dId];
    if (!y) continue;
    const yImg = await resimYukle(y.url);
    ctx.drawImage(yImg, Math.round(y.x * W), Math.round(y.y * H), Math.round(y.w * W), Math.round(y.h * H));
  }
  adaTex.needsUpdate = true;
  adaOlcekUygula();
  uiSenkronla();
}

function uiSenkronla() {
  let ayakta = 0;
  for (const k of KULE_KODLAR) {
    const dId = kuleDurum[k];
    const info = DURUM_BY_ID[dId];
    if (!info.yikik) ayakta++;
    const lbl = document.getElementById(`lbl-${k}`);
    if (lbl) lbl.textContent = info.ad;
    document.querySelectorAll(`.btn[data-k="${k}"]`).forEach(b => {
      b.classList.toggle('aktif', b.dataset.d === dId);
    });
    const tag = kuleTagMap[k];
    if (tag) {
      tag.el.className = `kule-tag ${info.yikik ? 'yikik' : dId}`;
      tag.svEl.textContent = info.yikik ? (dId === 'enkaz' ? '🔥 ENKAZ' : '💥 YIKIK') : `${info.kisa} · ${info.hp}`;
      tag.dolguEl.style.width = info.yikik ? '0%' : '100%';
      tag.insaBtn.textContent = info.yikik ? '🔨 İnşa Et' : (dId === 'sv3' ? '✓ Zirve' : '⬆ Yükselt');
      tag.insaBtn.disabled = dId === 'sv3';
      tag.yikBtn.disabled = dId === 'sv0';
    }
  }
  durumRozet.textContent = `${ayakta} / 4 Ayakta`;
  hudStat.textContent = `Ada: ${adaGenislik}m · ${ayakta}/4 Kule Aktif · 16 Bağımsız Katman → Tek GPU Dokusu (120+ FPS)`;
}

// --- GERÇEK 3D Elit Gemi ---
const elitModel = GEMI_MODELLERI.find(g => g.id === 'elit_gemi') || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const anaGemi = gemiYap(elitModel.armaDna);
anaGemi.grup.scale.setScalar(elitModel.olcek || 1.22);
S.add(anaGemi.grup);
govdeBoyaUygula(elitModel.boya);
const floatTazele = () => yelkenFloatUygula({ paketId: 'ana_elit_1', gorselId: 'ana_elit_1', float: 0.04, tohum: 701 });
floatTazele();
yelkenGorselleriHazir(floatTazele);

const gemi = { x: 0, z: 178, h: 0, spd: 0, hp: 560, dead: 0, gemiOlcek: elitModel.olcek || 1.22 };
let turAci = Math.PI * 0.5;

// Kontroller
const tus = {};
window.addEventListener('keydown', e => {
  tus[e.code] = true;
  if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)) {
    otoTur = false; btnGemiTur.textContent = 'Gemi Oto-Tur: Kapalı'; btnGemiTur.classList.remove('aktif');
  }
});
window.addEventListener('keyup', e => { tus[e.code] = false; });
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  zoom = Math.max(0.65, Math.min(2.3, zoom + (e.deltaY > 0 ? 0.1 : -0.1)));
}, { passive: false });

// Gösteri senaryoları
let demoTimerlar = [];
function demoTemizle() { demoTimerlar.forEach(clearTimeout); demoTimerlar = []; }

document.getElementById('btn-insa-demo').addEventListener('click', () => {
  demoTemizle();
  for (const k of KULE_KODLAR) kuleDurum[k] = 'sv0';
  tuvaliBirlestir();
  let t = 450;
  for (const hedef of ['sv1', 'sv2', 'sv3']) {
    for (const k of ['nw', 'ne', 'se', 'sw']) {
      demoTimerlar.push(setTimeout(() => kuleDurumAyarla(k, hedef, 'insa'), t));
      t += 480;
    }
  }
});

document.getElementById('btn-kusatma-demo').addEventListener('click', () => {
  demoTemizle();
  for (const k of KULE_KODLAR) kuleDurum[k] = 'sv3';
  tuvaliBirlestir();
  let t = 450;
  for (const k of ['nw', 'ne', 'se', 'sw']) {
    demoTimerlar.push(setTimeout(() => kuleyeAtesEt(k, 'enkaz'), t));
    t += 780;
  }
  t += 400;
  for (const k of ['nw', 'ne', 'se', 'sw']) {
    demoTimerlar.push(setTimeout(() => kuleyeAtesEt(k, 'sv0'), t));
    t += 680;
  }
});

document.getElementById('btn-karma').addEventListener('click', () => {
  demoTemizle();
  kuleDurum.nw = 'sv3'; kuleDurum.ne = 'enkaz'; kuleDurum.sw = 'sv1'; kuleDurum.se = 'sv0';
  tuvaliBirlestir();
});
document.getElementById('btn-hepsi-sv3').addEventListener('click', () => {
  demoTemizle();
  for (const k of KULE_KODLAR) kuleDurum[k] = 'sv3';
  tuvaliBirlestir();
});
document.getElementById('btn-hepsi-yik').addEventListener('click', () => {
  demoTemizle();
  for (const k of KULE_KODLAR) kuleDurum[k] = 'sv0';
  tuvaliBirlestir();
});

const olcekRng = document.getElementById('olcek-rng');
const olcekYazi = document.getElementById('olcek-yazi');
olcekRng.addEventListener('input', () => {
  adaGenislik = Number(olcekRng.value);
  olcekYazi.textContent = `${adaGenislik}m`;
  adaOlcekUygula();
  uiSenkronla();
});

const btnEtiket = document.getElementById('btn-etiket');
btnEtiket.addEventListener('click', () => {
  etiketAcik = !etiketAcik;
  btnEtiket.classList.toggle('aktif', etiketAcik);
  btnEtiket.textContent = `Kule Etiketleri: ${etiketAcik ? 'Açık' : 'Kapalı'}`;
  kuleKatman.style.display = etiketAcik ? '' : 'none';
});
const btnMenzil = document.getElementById('btn-menzil');
btnMenzil.addEventListener('click', () => {
  menzilAcik = !menzilAcik;
  btnMenzil.classList.toggle('aktif', menzilAcik);
  btnMenzil.textContent = `Menzil Halkaları: ${menzilAcik ? 'Açık' : 'Kapalı'}`;
  adaOlcekUygula();
});
const btnKamAda = document.getElementById('btn-kam-ada');
const btnKamGemi = document.getElementById('btn-kam-gemi');
btnKamAda.addEventListener('click', () => { kameraMod = 'ada'; btnKamAda.classList.add('aktif'); btnKamGemi.classList.remove('aktif'); });
btnKamGemi.addEventListener('click', () => { kameraMod = 'gemi'; btnKamGemi.classList.add('aktif'); btnKamAda.classList.remove('aktif'); });
const btnGemiTur = document.getElementById('btn-gemi-tur');
btnGemiTur.addEventListener('click', () => {
  otoTur = !otoTur;
  btnGemiTur.classList.toggle('aktif', otoTur);
  btnGemiTur.textContent = `Gemi Oto-Tur: ${otoTur ? 'Açık' : 'Kapalı'}`;
});

// Başlat: kale_katmanlar.json + tüm 17 görseli ön-belleğe al
async function baslat() {
  const res = await fetch('/test-kale/kale_katmanlar.json');
  META = await res.json();
  W = META.w; H = META.h;
  tuval.width = W; tuval.height = H;
  adaTex = new THREE.CanvasTexture(tuval);
  adaTex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  adaTex.minFilter = THREE.LinearMipmapLinearFilter;
  adaTex.magFilter = THREE.LinearFilter;

  const adaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: adaTex },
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
  col = mix(vec3(luma), col, 1.12);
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

  adaMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, H / W), adaMat);
  adaMesh.quaternion.copy(KAMERA_DONUS);
  adaMesh.position.set(0, 0, 0).addScaledVector(KAMERA_YON, -95);
  adaMesh.renderOrder = -1;
  S.add(adaMesh);

  etiketleriKur();
  panelKuleListesiKur();

  const urller = [META.taban];
  for (const k of KULE_KODLAR) {
    for (const y of Object.values(META.kuleler[k].yamalar)) urller.push(y.url);
  }
  const [tabanImg] = await Promise.all(urller.map(resimYukle));
  kiyiMaske = maskeUret(tabanImg, 0.60, 6);
  await tuvaliBirlestir();
}
baslat();

// Ana 3D döngü
const _proj = new THREE.Vector3();
let son = performance.now();
let dumanAcc = 0;

function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - son) / 1000);
  son = now;
  const T = now / 1000;

  // Gemi hareketi
  if (otoTur) {
    turAci += dt * 0.22;
    const r = adaGenislik * 0.62;
    const nx = Math.cos(turAci) * r;
    const nz = Math.sin(turAci) * r * 0.92;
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

  // Uçan kuşatma top güllesi
  for (let i = gulleler.length - 1; i >= 0; i--) {
    const g = gulleler[i];
    g.t += dt / g.sure;
    if (g.t >= 1) {
      S.remove(g.m);
      gulleler.splice(i, 1);
      kuleDurumAyarla(g.k, g.hedefDurum, 'yik');
      continue;
    }
    const u = g.t;
    const x = g.ox + (g.tx - g.ox) * u;
    const z = g.oz + (g.tz - g.oz) * u;
    const y = 4 + Math.sin(u * Math.PI) * 48;
    g.m.position.set(x, y, z);
    if (Math.random() < 0.55) parcaSal(x, y, z, 0, 1.5, 0, 0xffe08a, 1.3, 0.3, 0.32, 0.75, true);
  }

  // Yıkık / Enkaz kulelerden yükselen canlı duman & kızıl kor
  dumanAcc += dt;
  if (META && dumanAcc > 0.14) {
    dumanAcc = 0;
    for (const k of KULE_KODLAR) {
      const dId = kuleDurum[k];
      if (!DURUM_BY_ID[dId].yikik) continue;
      const p = kuleDunyaPoz(k);
      const jx = (Math.random() - 0.5) * 10, jz = (Math.random() - 0.5) * 10;
      parcaSal(p.x + jx, 6, p.z + jz, 1.2 + Math.random() * 2, 7 + Math.random() * 4, (Math.random() - 0.5) * 2, dId === 'enkaz' ? 0x1c1918 : 0x2c2826, 2.4, 7.8, 1.9, 0.42, false);
      if (Math.random() < 0.45) {
        parcaSal(p.x + jx * 0.6, 5, p.z + jz * 0.6, (Math.random() - 0.5) * 3, 9 + Math.random() * 6, (Math.random() - 0.5) * 3, 0xff6b26, 1.1, 0.25, 0.85, 0.9, true);
      }
    }
  }

  // Parçacık güncelleme
  for (let i = 0; i < PARCA_MAX; i++) {
    const p = parcalar[i];
    if (!p.m.visible) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.m.visible = false; continue; }
    const u = p.t / p.omur;
    p.m.position.x += p.vx * dt;
    p.m.position.y += p.vy * dt;
    p.m.position.z += p.vz * dt;
    p.m.scale.setScalar(p.s0 + (p.s1 - p.s0) * u);
    p.mat.opacity = p.op * (1 - u);
  }

  // Şok halkaları
  for (const k of KULE_KODLAR) {
    const h = kuleFx[k];
    if (h.flasT > 0) {
      h.flasT = Math.max(0, h.flasT - dt * 1.6);
      const ease = 1 - h.flasT;
      h.flas.scale.setScalar(14 + ease * 44);
      h.fMat.opacity = h.flasT * 0.72;
      h.flas.visible = true;
    } else {
      h.flas.visible = false;
    }
  }

  const kamX = kameraMod === 'gemi' ? gemi.x : KAMERA_SAG.x * 56;
  const kamZ = kameraMod === 'gemi' ? gemi.z : KAMERA_SAG.z * 56;
  kameraTakip(kamX, kamZ, 305 * zoom, dt);

  deniz.guncelle(T, K, kamX, kamZ, 9999, 12000);
  gemiPoz(anaGemi.grup, gemi, T, true, dt);
  yelkenGuncelle(anaGemi, gemi, T, Math.min(1, Math.max(0.25, Math.abs(gemi.spd) / 24)));
  ciz();

  // 3D Kule üstü HTML etiketlerini projekte et
  if (META && etiketAcik) {
    const vw = wrap.clientWidth || window.innerWidth;
    const vh = wrap.clientHeight || window.innerHeight;
    for (const k of KULE_KODLAR) {
      const p = kuleDunyaPoz(k);
      const dId = kuleDurum[k];
      const yuk = dId === 'sv3' ? 28 : dId === 'sv2' ? 22 : 16;
      _proj.set(p.x, yuk, p.z).project(K);
      const sx = (_proj.x + 1) * 0.5 * vw;
      const sy = (1 - _proj.y) * 0.5 * vh;
      const tag = kuleTagMap[k];
      if (tag) tag.el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-100%)`;
    }
  }
}
requestAnimationFrame(dongu);
