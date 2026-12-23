// 3 Ada (Filo Kalesi · Kızılbaşlar Karargâhı · Unutulmuşlar Ana Limanı) — 4K Seviyeli 3D Oyun İçi Önizleme
import * as THREE from 'three';
import { sahneKur, KAMERA_YON, KAMERA_DONUS, KAMERA_SAG, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur, ADA_SAYISI } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenFloatUygula, yelkenGuncelle, yelkenGorselleriHazir, govdeBoyaUygula } from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const KULE_KODLAR = ['nw', 'ne', 'sw', 'se'];
const VARSAYILAN_OLCEK = { kule: 310, kizilbas: 330, unutulmuslar: 425 };

const wrap = document.getElementById('wrap');
const hudStat = document.getElementById('hud-stat');
const durumRozet = document.getElementById('durum-rozet');
const boyutBilgi = document.getElementById('boyut-bilgi');
const seviyeBtnlerEl = document.getElementById('seviye-btnler');
const kuleBagimsizBolum = document.getElementById('kule-bagimsiz-bolum');
const kuleSatirlarEl = document.getElementById('kule-satirlar');
const kuleNotEl = document.getElementById('kule-not');
const olcekRng = document.getElementById('olcek-rng');
const olcekYazi = document.getElementById('olcek-yazi');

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

const maskeCache = new Map();
function maskeAl(key, img, mpay = 0.60, blurPx = 6) {
  if (maskeCache.has(key)) return maskeCache.get(key);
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
  maskeCache.set(key, kiyi);
  return kiyi;
}

// Dinamik 4K tuval (tek GPU dokusu, her sekmede kendi 4K en-boyuna ayarlanır)
const tuval = document.createElement('canvas');
tuval.width = 2048; tuval.height = 1024;
const ctx = tuval.getContext('2d');
let adaTex = new THREE.CanvasTexture(tuval);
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

// Parçacık & patlama havuzu (Zero-GC)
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

const flasMat = new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const flasMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 40), flasMat);
flasMesh.rotation.x = -Math.PI / 2;
flasMesh.position.y = 1.0;
flasMesh.visible = false;
S.add(flasMesh);
let flasT = 0;

function pariltiYap(x, z, renk = 0xffe484, yikim = false) {
  flasMesh.position.set(x, 1.0, z);
  flasMat.color.setHex(renk);
  flasT = 1.0;
  if (yikim) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * 6.283, spd = 10 + Math.random() * 24;
      parcaSal(x, 6, z, Math.cos(a) * spd, 12 + Math.random() * 20, Math.sin(a) * spd, i % 2 ? 0xff7b28 : 0xffe066, 2.6, 7.2, 0.8 + Math.random() * 0.4, 0.9, true);
    }
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.283, spd = 5 + Math.random() * 14;
      parcaSal(x, 8, z, Math.cos(a) * spd, 8 + Math.random() * 14, Math.sin(a) * spd, 0x262220, 4.0, 11.0, 1.4 + Math.random() * 0.5, 0.65, false);
    }
  } else {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283, r = 10 + Math.random() * 28;
      parcaSal(x + Math.cos(a) * r, 4, z + Math.sin(a) * r, Math.cos(a) * 3, 14 + Math.random() * 14, Math.sin(a) * 3, i % 3 ? 0xffdf78 : 0xffffff, 1.9, 0.4, 0.9, 0.9, true);
    }
  }
}

const gulleler = [];
const gulleGeo = new THREE.SphereGeometry(2.2, 10, 10);
const gulleMat = new THREE.MeshBasicMaterial({ color: 0xffb84a });

let KATALOG = null;
let aktifAda = 'kule';
let aktifSvId = 'sv2';
let karmaKuleModu = false;
const kuleDurum = { nw: 'sv2', ne: 'sv2', sw: 'sv2', se: 'sv2' };
let adaGenislik = 310;
let curW = 3000, curH = 2145;
let kameraMod = 'ada';
let otoTur = true;
let zoom = 1.50;
let demoTimerlar = [];

function demoTemizle() { demoTimerlar.forEach(clearTimeout); demoTimerlar = []; }

function kuleDunyaPoz(k) {
  const info = KATALOG?.kule?.kuleler?.[k];
  if (!info) return { x: 0, z: 0 };
  const en = adaGenislik, boy = en * (curH / curW);
  const du = (info.u - 0.5) * en, dv = (info.v - 0.5) * boy;
  const p = new THREE.Vector3().addScaledVector(KAMERA_SAG, du).addScaledVector(KAMERA_YUKARI, dv);
  p.addScaledVector(KAMERA_YON, -p.y / KAMERA_YON.y);
  return { x: p.x, z: p.z };
}

function tuvalBoyutAyarla(w, h) {
  if (tuval.width === w && tuval.height === h) return;
  tuval.width = w; tuval.height = h;
  const eski = adaTex;
  adaTex = new THREE.CanvasTexture(tuval);
  adaTex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  adaTex.minFilter = THREE.LinearMipmapLinearFilter;
  adaTex.magFilter = THREE.LinearFilter;
  adaMat.uniforms.uTex.value = adaTex;
  if (eski) eski.dispose();
}

function olcekUygula(maskeTex) {
  const en = adaGenislik;
  const boy = en * (curH / curW);
  adaMesh.scale.set(-en, boy, 1);
  if (maskeTex) deniz.adaMaskesi(0, maskeTex, 0, 0, en * (1 + 2 * 0.60), boy + 2 * 0.60 * en, true);
}

let sonMaskeTex = null;

async function adaCiz(efekt = null, efektPos = null) {
  if (!KATALOG) return;
  const cfg = KATALOG[aktifAda];
  if (aktifAda === 'kule' && karmaKuleModu && cfg.kuleler) {
    const tabanObj = cfg.seviyeler.find(s => s.id === 'sv0') || cfg.seviyeler[0];
    const tabanImg = await resimYukle(tabanObj.url);
    curW = tabanImg.width; curH = tabanImg.height;
    tuvalBoyutAyarla(curW, curH);
    ctx.clearRect(0, 0, curW, curH);
    ctx.drawImage(tabanImg, 0, 0, curW, curH);
    for (const k of KULE_KODLAR) {
      const sv = kuleDurum[k];
      if (sv === 'sv0') continue;
      const y = cfg.kuleler[k]?.yamalar?.[sv];
      if (!y) continue;
      const yImg = await resimYukle(y.url);
      ctx.drawImage(yImg, Math.round(y.x * curW), Math.round(y.y * curH), Math.round(y.w * curW), Math.round(y.h * curH));
    }
    adaTex.needsUpdate = true;
    sonMaskeTex = maskeAl(`${aktifAda}_sv0`, tabanImg);
    olcekUygula(sonMaskeTex);
    boyutBilgi.textContent = `${curW}×${curH} (4K Karma)`;
    durumRozet.textContent = `Karma (${KULE_KODLAR.map(k => kuleDurum[k].replace('sv','')).join('-')})`;
  } else {
    const svObj = cfg.seviyeler.find(s => s.id === aktifSvId) || cfg.seviyeler[0];
    aktifSvId = svObj.id;
    const img = await resimYukle(svObj.url);
    curW = img.width; curH = img.height;
    tuvalBoyutAyarla(curW, curH);
    ctx.clearRect(0, 0, curW, curH);
    ctx.drawImage(img, 0, 0, curW, curH);
    adaTex.needsUpdate = true;
    sonMaskeTex = maskeAl(`${aktifAda}_${svObj.id}`, img);
    olcekUygula(sonMaskeTex);
    boyutBilgi.textContent = `${curW}×${curH} · ${svObj.kb || '?'} KB`;
    durumRozet.textContent = svObj.ad;
  }

  if (efekt) {
    const pos = efektPos || { x: 0, z: 0 };
    pariltiYap(pos.x, pos.z, efekt === 'yik' ? 0xff5a32 : 0xffe484, efekt === 'yik');
  }
  uiGuncelle();
}

function uiGuncelle() {
  if (!KATALOG) return;
  const cfg = KATALOG[aktifAda];
  document.querySelectorAll('#sekmeler .sekme').forEach(b => b.classList.toggle('aktif', b.dataset.ada === aktifAda));
  document.querySelectorAll('#seviye-btnler .btn').forEach(b => {
    b.classList.toggle('aktif', !karmaKuleModu && b.dataset.sv === aktifSvId);
  });
  if (aktifAda === 'kule' && cfg.kuleler) {
    for (const k of KULE_KODLAR) {
      const cur = karmaKuleModu ? kuleDurum[k] : (aktifSvId === 'sv1' ? 'sv0' : aktifSvId);
      const lbl = document.getElementById(`klbl-${k}`);
      if (lbl) lbl.textContent = karmaKuleModu ? cur.toUpperCase() : (aktifSvId === 'sv1' ? 'Farklı Taban' : aktifSvId.toUpperCase());
      document.querySelectorAll(`.kule-btnler .btn[data-k="${k}"]`).forEach(b => {
        b.classList.toggle('aktif', karmaKuleModu && b.dataset.v === kuleDurum[k]);
      });
    }
  }
  const adaAd = aktifAda === 'kule' ? 'Filo Kalesi' : aktifAda === 'kizilbas' ? 'Kızılbaşlar Karargâhı' : 'Unutulmuşlar Başkent Limanı';
  hudStat.textContent = `${adaAd} · ${durumRozet.textContent} · Genişlik: ${adaGenislik}m · 4K WebP (<4096px GPU Güvenli)`;
}

function sekmeKur(adaKey) {
  demoTemizle();
  aktifAda = adaKey;
  karmaKuleModu = false;
  const cfg = KATALOG[adaKey];
  adaGenislik = VARSAYILAN_OLCEK[adaKey] || 320;
  olcekRng.value = String(adaGenislik);
  olcekYazi.textContent = `${adaGenislik}m`;

  // Varsayılan açılış seviyesi (varsa Sv.1 veya Sv.2)
  const bas = cfg.seviyeler.find(s => s.id === 'sv2') || cfg.seviyeler.find(s => s.id === 'sv1') || cfg.seviyeler[0];
  aktifSvId = bas.id;

  seviyeBtnlerEl.innerHTML = cfg.seviyeler.map(s =>
    `<button class="btn ${s.id === 'sv0' ? 'yik' : ''}" data-sv="${s.id}">${s.ad}</button>`
  ).join('');
  seviyeBtnlerEl.querySelectorAll('.btn').forEach(b => {
    b.addEventListener('click', () => {
      demoTemizle();
      karmaKuleModu = false;
      const yeni = b.dataset.sv;
      const onceki = aktifSvId;
      aktifSvId = yeni;
      if (yeni === 'sv0' && onceki !== 'sv0') {
        topAtVeDegistir(0, 0, () => adaCiz('yik'));
      } else {
        adaCiz(yeni === 'sv0' ? 'yik' : 'insa');
      }
    });
  });

  // Yık butonu yalnız sv0 varsa aktif
  const yikBtn = document.getElementById('btn-yik');
  const yikVar = cfg.seviyeler.some(s => s.id === 'sv0');
  yikBtn.style.display = yikVar ? '' : 'none';

  // Kule sekmesinde 4 bağımsız kule geliştirme satırlarını göster
  if (adaKey === 'kule' && cfg.kuleler) {
    kuleBagimsizBolum.style.display = '';
    const yamaSvler = ['sv0', ...Object.keys(cfg.kuleler.nw.yamalar || {})];
    kuleSatirlarEl.innerHTML = KULE_KODLAR.map(k => `
      <div class="kule-satir">
        <div class="kule-bas"><span>${cfg.kuleler[k].ad} Kulesi</span><small id="klbl-${k}">SV2</small></div>
        <div class="kule-btnler" style="grid-template-columns:repeat(${yamaSvler.length},1fr)">
          ${yamaSvler.map(v => `<button class="btn ${v === 'sv0' ? 'yik' : ''}" data-k="${k}" data-v="${v}">${v === 'sv0' ? 'Yıkık' : v.toUpperCase()}</button>`).join('')}
        </div>
      </div>`).join('');
    kuleSatirlarEl.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('click', () => {
        demoTemizle();
        const k = b.dataset.k, v = b.dataset.v;
        if (!karmaKuleModu) {
          const basV = yamaSvler.includes(aktifSvId) ? aktifSvId : 'sv0';
          for (const kk of KULE_KODLAR) kuleDurum[kk] = basV;
          karmaKuleModu = true;
        }
        const onceki = kuleDurum[k];
        const pos = kuleDunyaPoz(k);
        if (v === 'sv0' && onceki !== 'sv0') {
          topAtVeDegistir(pos.x, pos.z, () => { kuleDurum[k] = v; adaCiz('yik', pos); });
        } else {
          kuleDurum[k] = v;
          adaCiz(v === 'sv0' ? 'yik' : 'insa', pos);
        }
      });
    });
    kuleNotEl.textContent = `Bağımsız yama çıkan seviyeler: ${yamaSvler.map(s => s.toUpperCase()).join(', ')} (Sv.1 farklı başlangıç adası olduğu için tam ada olarak değişir).`;
  } else {
    kuleBagimsizBolum.style.display = 'none';
  }

  // Ön yükleme
  cfg.seviyeler.forEach(s => resimYukle(s.url));
  if (cfg.kuleler) {
    for (const k of KULE_KODLAR) Object.values(cfg.kuleler[k].yamalar || {}).forEach(y => resimYukle(y.url));
  }
  adaCiz();
}

function topAtVeDegistir(tx, tz, cb) {
  const m = new THREE.Mesh(gulleGeo, gulleMat);
  S.add(m);
  gulleler.push({ m, ox: gemi.x, oz: gemi.z, tx, tz, t: 0, sure: 0.58, cb });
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

const gemi = { x: 0, z: 200, h: 0, spd: 0, hp: 560, dead: 0, gemiOlcek: elitModel.olcek || 1.22 };
let turAci = Math.PI * 0.5;
const tus = {};
window.addEventListener('keydown', e => {
  tus[e.code] = true;
  if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code)) {
    otoTur = false; btnTur.classList.remove('aktif'); btnTur.textContent = 'Gemi Oto-Tur: Kapalı';
  }
  if (/^Digit[1-6]$/.test(e.code) && KATALOG) {
    const idx = Number(e.code.slice(5)) - 1;
    const sv = KATALOG[aktifAda].seviyeler[idx];
    if (sv) { demoTemizle(); karmaKuleModu = false; aktifSvId = sv.id; adaCiz(sv.id === 'sv0' ? 'yik' : 'insa'); }
  }
});
window.addEventListener('keyup', e => { tus[e.code] = false; });
wrap.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.6, Math.min(2.35, zoom + (e.deltaY > 0 ? 0.1 : -0.1))); }, { passive: false });

document.querySelectorAll('#sekmeler .sekme').forEach(b => b.addEventListener('click', () => sekmeKur(b.dataset.ada)));

document.getElementById('btn-oynat').addEventListener('click', () => {
  if (!KATALOG) return;
  demoTemizle();
  karmaKuleModu = false;
  const liste = KATALOG[aktifAda].seviyeler;
  let t = 0;
  for (const s of liste) {
    demoTimerlar.push(setTimeout(() => { aktifSvId = s.id; adaCiz(s.id === 'sv0' ? 'yik' : 'insa'); }, t));
    t += 950;
  }
});

document.getElementById('btn-yik').addEventListener('click', () => {
  if (!KATALOG) return;
  demoTemizle();
  karmaKuleModu = false;
  topAtVeDegistir(0, 0, () => { aktifSvId = 'sv0'; adaCiz('yik'); });
});

olcekRng.addEventListener('input', () => {
  adaGenislik = Number(olcekRng.value);
  olcekYazi.textContent = `${adaGenislik}m`;
  olcekUygula(sonMaskeTex);
  uiGuncelle();
});
const btnKamAda = document.getElementById('btn-kam-ada');
const btnKamGemi = document.getElementById('btn-kam-gemi');
btnKamAda.addEventListener('click', () => { kameraMod = 'ada'; btnKamAda.classList.add('aktif'); btnKamGemi.classList.remove('aktif'); });
btnKamGemi.addEventListener('click', () => { kameraMod = 'gemi'; btnKamGemi.classList.add('aktif'); btnKamAda.classList.remove('aktif'); });
const btnTur = document.getElementById('btn-tur');
btnTur.addEventListener('click', () => { otoTur = !otoTur; btnTur.classList.toggle('aktif', otoTur); btnTur.textContent = `Gemi Oto-Tur: ${otoTur ? 'Açık' : 'Kapalı'}`; });

async function baslat() {
  const res = await fetch('/seviyeli-adalar/katalog.json');
  KATALOG = await res.json();
  // Unutulmuşlar setine mevcut flow_l_kita.webp'yi de Sv.2 (Mevcut) olarak araya ekleyelim!
  const un = KATALOG.unutulmuslar;
  if (un && !un.seviyeler.some(s => s.id === 'sv2')) {
    un.seviyeler.splice(1, 0, {
      id: 'sv2', ad: 'Sv.2 (Mevcut)', url: '/unutulmuslar/flow4k/flow_l_kita.webp', w: 3765, h: 1574, kb: 1050
    });
  }
  sekmeKur('kule');
}
baslat();

let son = performance.now();
let dumanAcc = 0;
function dongu(now) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.05, (now - son) / 1000);
  son = now;
  const T = now / 1000;

  if (otoTur) {
    turAci += dt * 0.22;
    const r = adaGenislik * 0.58;
    const nx = Math.cos(turAci) * r, nz = Math.sin(turAci) * r * 0.85;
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

  for (let i = gulleler.length - 1; i >= 0; i--) {
    const g = gulleler[i];
    g.t += dt / g.sure;
    if (g.t >= 1) { S.remove(g.m); gulleler.splice(i, 1); g.cb?.(); continue; }
    const u = g.t;
    const x = g.ox + (g.tx - g.ox) * u, z = g.oz + (g.tz - g.oz) * u, y = 4 + Math.sin(u * Math.PI) * 52;
    g.m.position.set(x, y, z);
    if (Math.random() < 0.55) parcaSal(x, y, z, 0, 1.5, 0, 0xffe08a, 1.4, 0.3, 0.32, 0.75, true);
  }

  // Yıkık modda canlı duman & kor
  dumanAcc += dt;
  if (KATALOG && dumanAcc > 0.16) {
    dumanAcc = 0;
    if (aktifAda === 'kule' && karmaKuleModu) {
      for (const k of KULE_KODLAR) {
        if (kuleDurum[k] !== 'sv0') continue;
        const p = kuleDunyaPoz(k);
        parcaSal(p.x + (Math.random() - 0.5) * 10, 6, p.z + (Math.random() - 0.5) * 10, 1.5, 8, 0, 0x262220, 2.5, 8.2, 1.9, 0.42, false);
        if (Math.random() < 0.4) parcaSal(p.x, 5, p.z, (Math.random() - 0.5) * 3, 10, (Math.random() - 0.5) * 3, 0xff6b26, 1.2, 0.3, 0.8, 0.9, true);
      }
    } else if (aktifSvId === 'sv0') {
      for (let i = 0; i < 2; i++) {
        const jx = (Math.random() - 0.5) * adaGenislik * 0.42, jz = (Math.random() - 0.5) * adaGenislik * 0.30;
        parcaSal(jx, 7, jz, 1.8, 8.5, 0, 0x24201e, 3.0, 9.5, 2.0, 0.40, false);
        if (Math.random() < 0.45) parcaSal(jx, 6, jz, (Math.random() - 0.5) * 3, 11, (Math.random() - 0.5) * 3, 0xff6b26, 1.2, 0.3, 0.85, 0.9, true);
      }
    }
  }

  for (let i = 0; i < PARCA_MAX; i++) {
    const p = parcalar[i];
    if (!p.m.visible) continue;
    p.t += dt;
    if (p.t >= p.omur) { p.m.visible = false; continue; }
    const u = p.t / p.omur;
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
    p.m.scale.setScalar(p.s0 + (p.s1 - p.s0) * u);
    p.mat.opacity = p.op * (1 - u);
  }

  if (flasT > 0) {
    flasT = Math.max(0, flasT - dt * 1.5);
    flasMesh.scale.setScalar(20 + (1 - flasT) * 60);
    flasMat.opacity = flasT * 0.65;
    flasMesh.visible = true;
  } else {
    flasMesh.visible = false;
  }

  const kamX = kameraMod === 'gemi' ? gemi.x : KAMERA_SAG.x * 54;
  const kamZ = kameraMod === 'gemi' ? gemi.z : KAMERA_SAG.z * 54;
  kameraTakip(kamX, kamZ, 315 * zoom, dt);
  deniz.guncelle(T, K, kamX, kamZ, 9999, 12000);
  gemiPoz(anaGemi.grup, gemi, T, true, dt);
  yelkenGuncelle(anaGemi, gemi, T, Math.min(1, Math.max(0.25, Math.abs(gemi.spd) / 24)));
  ciz();
}
requestAnimationFrame(dongu);
