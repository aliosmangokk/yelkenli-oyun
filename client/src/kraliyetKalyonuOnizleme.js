// Kraliyet Savaş Kalyonu V2 — Canlı Oyunun Birebir Güncel Efekt & Hasar Motoruyla 50 Gemilik Stutter Benchmarkı
// Kullanılan GERÇEK oyun modülleri:
//   • efektlerKur + canCubugu + kalkanBalonu (efektler.js)
//   • gulleHavuzKur (gulleHavuz.js — 6 mühimmat: demir, alev, zincir, kar, güneş, ruh)
//   • hasarYoneticiKur / hasarGorunum (V4.2 gövde yanıkları, delinen/yırtılan yelkenler, kor çatlakları)
//   • kritikV41Kur / gemiParcalanma (V4.1 kritik infilak, 15 parçaya kırılan gemi, doğal su perdesi, ateş ışığı)
//   • Canlı oyunun hasarEkrana + vurusCross sistemi (main.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { dalga } from '../../shared/sim.js';
import { gemiYap, yelkenGorselleriHazir, yelkenFloatUygula } from './render/gemi.js';
import { efektlerKur, canCubugu, canCubuguKameraAyarla, kalkanBalonu } from './render/efektler.js';
import { gulleHavuzKur } from './render/gulleHavuz.js';
import { kritikV41Kur } from './render/kritikV41.js';
import { hasarYoneticiKur } from './render/hasarYonetici.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { kalyonGovde, kalyonArma, kalyonYelkenGiydir, kalyonFlamaDalga } from './render/kraliyetKalyonu.js';
import { yansimaUniform, kalyonMalzemeleriAl } from './render/kraliyetKalyonuGovde.js';
import { firkateynGovde, firkateynArma, firkateynGiydir } from './render/buyukFirkateyn.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';

const el = id => document.getElementById(id), kap = el('sahne'), bilgi = el('bilgi');
const p = new URLSearchParams(location.search);

// Canlı oyundaki #isim-katman (canCubugu) ve #hasar-katman (hasarEkrana + vurusCross)
const isimKatman = document.createElement('div'); isimKatman.id = 'isim-katman'; kap.appendChild(isimKatman);
const hasarKatman = document.createElement('div'); hasarKatman.id = 'hasar-katman'; kap.appendChild(hasarKatman);

// Optimize mod için Zero-GC havuzlu hasar yazısı (aynı görünüm, 0 DOM ekleme/silme, 0 GC!)
const HAVUZ_YAZI_MAX = 42;
const yaziHavuz = [];
const KAFA_SVG = `<svg class="h-kritik-kafa" viewBox="0 0 36 36" fill="none"><path d="M18 4 C10.5 4 6 9.2 6 15.8 C6 20 8 23 11 24.8 L11.6 30.2 C11.8 31.4 12.8 32 14 32 H22 C23.2 32 24.2 31.4 24.4 30.2 L25 24.8 C28 23 30 20 30 15.8 C30 9.2 25.5 4 18 4 Z" fill="#f2dfc0" stroke="#2a0c04" stroke-width="2"/><ellipse cx="13.2" cy="16.2" rx="3.1" ry="3.6" fill="#210600"/><ellipse cx="22.8" cy="16.2" rx="3.1" ry="3.6" fill="#210600"/><path d="M18 20 L16.2 23.6 H19.8 Z" fill="#210600"/></svg>`;
for (let i = 0; i < HAVUZ_YAZI_MAX; i++) {
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;left:0;top:0;font:900 16px/1 -apple-system,BlinkMacSystemFont,sans-serif;text-shadow:0 2px 4px #000;will-change:transform,opacity;display:none;align-items:center;gap:3px;white-space:nowrap;pointer-events:none;';
  const ikon = document.createElement('span'); ikon.innerHTML = KAFA_SVG; ikon.style.display = 'none';
  const met = document.createElement('span');
  d.append(ikon, met);
  hasarKatman.appendChild(d);
  yaziHavuz.push({ el: d, ikon, met, aktif: false, x: 0, y: 0, z: 0, l: 0, L: 1, kritik: false });
}
let yaziHavuzImlec = 0;
const _proj = new THREE.Vector3();

function havuzHasarEkrana(metin, x, y, z, kritik, renk) {
  const s = yaziHavuz[yaziHavuzImlec];
  yaziHavuzImlec = (yaziHavuzImlec + 1) % HAVUZ_YAZI_MAX;
  s.aktif = true; s.x = x + (Math.random() - .5) * 4; s.y = y; s.z = z + (Math.random() - .5) * 4;
  s.L = s.l = kritik ? 1.35 : 1.0; s.kritik = kritik;
  s.met.textContent = metin;
  s.ikon.style.display = kritik ? 'inline-flex' : 'none';
  s.el.style.color = kritik ? '#ffd84a' : (renk || '#f7ebd0');
  s.el.style.fontSize = kritik ? '21px' : '15px';
  s.el.style.display = 'flex';
}
function havuzHasarTemizle() {
  for (const s of yaziHavuz) { s.aktif = false; s.el.style.display = 'none'; }
}
function havuzHasarGuncelle(dt, C, w, h) {
  for (let i = 0; i < HAVUZ_YAZI_MAX; i++) {
    const s = yaziHavuz[i]; if (!s.aktif) continue;
    s.l -= dt;
    if (s.l <= 0) { s.aktif = false; s.el.style.display = 'none'; continue; }
    s.y += dt * (s.kritik ? 7.2 : 5.2);
    _proj.set(s.x, s.y, s.z).project(C);
    if (_proj.z > 1 || _proj.x < -1.08 || _proj.x > 1.08 || _proj.y < -1.08 || _proj.y > 1.08) { s.el.style.display = 'none'; continue; }
    const sx = (_proj.x * .5 + .5) * w, sy = (-_proj.y * .5 + .5) * h, k = s.l / s.L;
    const sc = s.kritik && k > .8 ? 1 + (k - .8) * 1.8 : 1;
    s.el.style.display = 'flex';
    s.el.style.opacity = Math.min(1, k * 2.2).toFixed(2);
    s.el.style.transform = `translate3d(${sx | 0}px,${sy | 0}px,0) translate(-50%,-50%) scale(${sc.toFixed(2)})`;
  }
}

// Canlı oyundaki birebir DOM hasarEkrana + vurusCross (main.js:4655-4810)
let domYaratmaSayac = 0;
function canliHasarEkrana(metin, x, y, z, C, w, h, { tip = 'normal', renk = '#f7ebd0' } = {}) {
  _proj.set(x, y, z).project(C);
  if (_proj.z > 1 || Math.abs(_proj.x) > 1.05 || Math.abs(_proj.y) > 1.05) return;
  const sx = (_proj.x * .5 + .5) * w, sy = (-_proj.y * .5 + .5) * h;
  const d = document.createElement('div');
  d.className = 'h-yazi' + (tip === 'kritik' ? ' kritik' : '');
  d.style.left = sx + 'px'; d.style.top = sy + 'px';
  if (tip === 'kritik') d.innerHTML = `${KAFA_SVG}<span>${metin}</span>`;
  else { d.textContent = metin; if (renk) d.style.color = renk; }
  hasarKatman.appendChild(d);
  domYaratmaSayac++;
  setTimeout(() => d.remove(), tip === 'kritik' ? 1750 : 1350);
}
function canliVurusCross(x, y, z, C, w, h, tip = 'normal') {
  _proj.set(x, y, z).project(C);
  if (_proj.z > 1 || Math.abs(_proj.x) > .98 || Math.abs(_proj.y) > .98) return;
  const sx = (_proj.x * .5 + .5) * w, sy = (-_proj.y * .5 + .5) * h;
  const d = document.createElement('div');
  d.className = 'vurus-cross';
  d.style.left = sx + 'px'; d.style.top = sy + 'px';
  const renk = tip === 'kritik' ? '#ff3820' : tip === 'kalkan' ? '#7fe8ff' : '#fff7e6';
  d.innerHTML = `<svg width="28" height="28" viewBox="0 0 36 36" fill="none"><g stroke="#140c06" stroke-width="4.5"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g><g stroke="${renk}" stroke-width="2.2"><line x1="6" y1="6" x2="13.5" y2="13.5"/><line x1="30" y1="6" x2="22.5" y2="13.5"/><line x1="6" y1="30" x2="13.5" y2="22.5"/><line x1="30" y1="30" x2="22.5" y2="22.5"/></g></svg>`;
  hasarKatman.appendChild(d);
  domYaratmaSayac++;
  setTimeout(() => d.remove(), 320);
}

// Canlı Stutter & Suçlu Yakalayıcı Profiler HUD
const hud = document.createElement('div');
hud.id = 'stres-hud';
hud.style.cssText = [
  'position:absolute;right:14px;bottom:12px;padding:10px 14px;border-radius:7px;z-index:5;',
  'background:rgba(10,14,20,.90);border:1px solid rgba(255,217,122,.58);',
  'font:600 12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:#f6ecd4;',
  'pointer-events:none;min-width:348px;box-shadow:0 8px 26px rgba(0,0,0,.6);'
].join('');
kap.appendChild(hud);

const durum = {
  aci: p.get('aci') || 'oyunNormal',
  kiyas: p.get('kiyas') || 'canliHam',
  bitis: p.get('bitis') || 'cehennem',
  yelken: p.get('yelken') || 'orijinal',
  parlama: p.get('parlama') || 'acik',
  gorunum: p.get('gorunum') || 'tam'
};

const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);
const fx = efektlerKur(o.S);
const gulleler = gulleHavuzKur(o.S);
canCubuguKameraAyarla(o.C, isimKatman);

// GERÇEK V4.1 Kritik Parçalanma & V4.2 Hasarlı Gemi Yöneticisi (canlı oyunla birebir!)
const sessizSes = new Proxy({}, { get: () => () => {} });
const v41 = kritikV41Kur({ S: o.S, C: o.C, fx, ses: sessizSes });
v41.isikHazirla(true);
const hasarG = hasarYoneticiKur({ stil: 'agirArti' });
hasarG.ac(true);
const _hamPatlama = fx.patlama;
fx.patlama = (pos, ...a) => { if (hasarG.acikMi()) hasarG.isabet(pos); return _hamPatlama(pos, ...a); };

const kalyonKap = new THREE.Group();
const v1Kap = new THREE.Group();
const v2Kap = new THREE.Group();
const filoKap = new THREE.Group();
o.S.add(kalyonKap, v1Kap, v2Kap, filoKap);

let kalyon = null, v1 = null, v2 = null;

// ---- BLENDER 5.3.1 LOD1 (14K) & LOD2 (6K) + TEK TİP BİRLEŞİK YELKEN ----
const lodKaliplar = { lod1: null, lod2: null };
let birlesikArmaKalip = null;
let golgeDiskGeo = null, golgeDiskMat = null;

function golgeDiskHazirla() {
  if (golgeDiskGeo) return;
  golgeDiskGeo = new THREE.PlaneGeometry(36, 13).rotateX(-Math.PI / 2);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 32, 6, 64, 32, 60);
  gr.addColorStop(0, 'rgba(6,16,24,.58)'); gr.addColorStop(.65, 'rgba(6,16,24,.28)'); gr.addColorStop(1, 'rgba(6,16,24,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
  golgeDiskMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false });
}

function birlesikArmaKalipYap(ornekArma) {
  if (birlesikArmaKalip) return birlesikArmaKalip;
  const kovalar = new Map();
  ornekArma.grup.updateMatrixWorld(true);
  ornekArma.grup.traverse(m => {
    if (!m.isMesh || m.userData.kumas === 'flama') return;
    const mat = m.material;
    let g = m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    const key = m.userData.kumas || `m_${mat.uuid}`;
    if (!kovalar.has(key)) kovalar.set(key, { mat, kumas: m.userData.kumas || null, rol: m.userData.rol || null, geos: [] });
    kovalar.get(key).geos.push(g);
  });
  const parcalar = [];
  for (const [, kova] of kovalar) {
    const hasCol = kova.geos.every(g => !!g.attributes.color);
    const hasUv = kova.geos.every(g => !!g.attributes.uv);
    for (const g of kova.geos) {
      if (!hasCol && g.attributes.color) g.deleteAttribute('color');
      if (!hasUv && g.attributes.uv) g.deleteAttribute('uv');
    }
    const merged = mergeGeometries(kova.geos, false);
    if (merged) parcalar.push({ geo: merged, mat: kova.mat, kumas: kova.kumas, rol: kova.rol });
  }
  birlesikArmaKalip = { parcalar, mat: ornekArma.mat };
  return birlesikArmaKalip;
}

function birlesikArmaKlon(kalip, golgeAcik = false) {
  const grp = new THREE.Group();
  for (const p of kalip.parcalar) {
    const m = new THREE.Mesh(p.geo, p.mat);
    m.castShadow = golgeAcik;
    m.receiveShadow = !!p.kumas;
    if (p.kumas) m.userData.kumas = p.kumas;
    if (p.rol) m.userData.rol = p.rol;
    grp.add(m);
  }
  return grp;
}

function lodYukle(ad, url) {
  new GLTFLoader().load(url, gltf => {
    const baz = kalyonMalzemeleriAl('kraliyet');
    gltf.scene.traverse(n => {
      if (!n.isMesh) return;
      const rol = n.name.replace(/^kalyon_/, '').replace(/_lod\d.*$/, '').replace(/\.\d+$/, '');
      if (baz[rol]) n.material = baz[rol];
      n.userData.rol = 'govde';
      n.userData.parcaTip = rol;
    });
    lodKaliplar[ad] = gltf.scene;
    if (filoMod === 'canliLod' || filoMod === 'opt') filo50Kur(filoMod);
  });
}
lodYukle('lod1', '/modeller3d/kraliyet_kalyonu_lod1.glb');
lodYukle('lod2', '/modeller3d/kraliyet_kalyonu_lod2.glb');

// ---- 50 GEMİLİK GERÇEK OYUN EFEKTLİ SAVAŞ & STUTTER PROFILER ----
let filoGemiler = [];
let filoMod = null; // 'canliHam' | 'canliLod' | 'opt'
const MUHIMMATLAR = ['demir', 'alev', 'zincir', 'kar', 'gunes', 'ruh'];

// Takılma (Stutter) & Suçlu Profili
const kareGecmisi = new Float32Array(120);
let kareImlec = 0, kareDolu = 0;
let spike20 = 0, spike33 = 0, peakMs = 0, peakSebep = '-', peakSonSifir = 0;
let parcalaSayac = 0, hasarGKurSayac = 0;
let msGemi = 0, msHasarG = 0, msV41 = 0, msEfekt = 0, msHud = 0, msRender = 0;

function profilSifirla() {
  kareGecmisi.fill(16.6);
  kareImlec = 0; kareDolu = 0;
  spike20 = 0; spike33 = 0; peakMs = 0; peakSebep = '-'; peakSonSifir = performance.now();
  domYaratmaSayac = 0; parcalaSayac = 0; hasarGKurSayac = 0;
  msGemi = msHasarG = msV41 = msEfekt = msHud = msRender = 0;
}

function filo50Temizle() {
  for (const f of filoGemiler) {
    try { hasarG.gemi(f.kok, 1, 1 / 60); } catch {}
    f.can?.sil?.();
    if (f.kalkan?.m) o.S.remove(f.kalkan.m);
  }
  while (filoKap.children.length) filoKap.remove(filoKap.children[0]);
  filoGemiler = [];
  filoMod = null;
  havuzHasarTemizle();
  isimKatman.replaceChildren();
}

function filo50Kur(mod) {
  filo50Temizle();
  profilSifirla();
  if (!kalyon) return;
  golgeDiskHazirla();
  const birlesikKalip = birlesikArmaKalipYap(kalyon.arma);
  const lodlu = mod !== 'canliHam';
  filoMod = mod;
  hasarG.ac(true);

  const N = 50;
  for (let i = 0; i < N; i++) {
    const satir = Math.floor(i / 10), sutun = i % 10;
    const takim = i < 25 ? 0 : 1;
    const jx = Math.sin(i * 12.7) * 14, jz = Math.cos(i * 8.3) * 12;
    const bx = (sutun - 4.5) * 56 + jx;
    const bz = (satir - 2.0) * 60 + (takim ? 24 : -24) + jz;
    const yon = takim ? Math.PI : 0;

    const kok = new THREE.Group();
    kok.position.set(bx, 0, bz);
    kok.rotation.y = yon;
    kok.scale.setScalar(1.22);
    kok.userData.boyC = 1.72;

    // Canlı oyundaki gerçek canCubugu (2D HUD plaka) + kalkanBalonu
    const can = canCubugu(o.S, {
      tip: takim === 0 ? 'oyuncu' : 'uzak',
      ad: takim === 0 ? `[İMP] KAPTAN ${i + 1}` : `[KRS] FİLO ${i - 24}`,
      maxCan: 1750
    });
    const kalkan = kalkanBalonu(o.S, takim === 0 ? 0x62d4ff : 0xff7852);

    const gObj = {
      id: `g_${i}`, idx: i, takim,
      bx, bz, x: bx, z: bz, h: yon, vx: 0, vz: 0,
      hp: 1750, maxHp: 1750, sh: i % 4 === 0 ? 3.5 : 0,
      gemiOlcek: 1.22,
      salvoCd: 0.25 + (i % 10) * 0.12,
      faz: i * 0.63,
      parcalandi: false, yenidenDogCd: 0,
      aktifLod: lodlu ? -1 : 0,
      gercekGolge: !lodlu,
      kok, can, kalkan
    };

    if (!lodlu) {
      const g = kalyonGovde('kraliyet:tam');
      const a = kalyonArma('kraliyet:tam');
      kok.add(g, a.grup);
      Object.assign(gObj, { lod0: g, lod1: null, lod2: null, arma: a.grup, bayrakG: a.bayrakG, golgeDisk: null });
    } else {
      const g0 = kalyonGovde('kraliyet:tam');
      const g1 = lodKaliplar.lod1 ? lodKaliplar.lod1.clone() : g0.clone();
      const g2 = lodKaliplar.lod2 ? lodKaliplar.lod2.clone() : g1.clone();
      const arma = birlesikArmaKlon(birlesikKalip, false);
      const disk = new THREE.Mesh(golgeDiskGeo, golgeDiskMat);
      disk.position.y = 0.08;
      g1.visible = false; g2.visible = false;
      kok.add(g0, g1, g2, arma, disk);
      Object.assign(gObj, { lod0: g0, lod1: g1, lod2: g2, arma, bayrakG: null, golgeDisk: disk });
    }

    filoKap.add(kok);
    filoGemiler.push(gObj);
  }
}

function golgeAyarla(obj, acik) {
  obj.traverse(m => {
    if (!m.isMesh || m.userData.parcaTip === 'cam') return;
    m.castShadow = acik;
  });
}

const _namluPos = new THREE.Vector3();
const _patPos = { x: 0, y: 0, z: 0 };

function salvoAt(atan, hedefG, T, cehennem) {
  const muh = MUHIMMATLAR[(atan.idx + (T | 0)) % MUHIMMATLAR.length];
  const dx = hedefG.x - atan.x, dz = hedefG.z - atan.z;
  const dist = Math.max(10, Math.hypot(dx, dz));
  const nx = dx / dist, nz = dz / dist;
  const namluSay = cehennem ? 3 : 2;

  for (let k = 0; k < namluSay; k++) {
    const yay = (k - (namluSay - 1) * .5) * 6.5;
    const ox = atan.x + Math.cos(atan.h) * yay + nx * 4.5;
    const oz = atan.z - Math.sin(atan.h) * yay + nz * 4.5;
    const oy = dalga(ox, oz, T) + 3.4;
    const sapX = (Math.random() - .5) * 10, sapZ = (Math.random() - .5) * 10;
    const ft = Math.min(1.25, Math.max(0.42, dist / 150));

    gulleler.ekle({
      ox, oz, px: hedefG.x + sapX, pz: hedefG.z + sapZ,
      h: Math.min(24, dist * 0.14),
      t: -k * 0.04, ft, dx: nx, dz: nz,
      muhimmat: muh === 'gunes' ? 'alev' : muh,
      gunes: muh === 'gunes',
      agir: muh === 'alev' || muh === 'gunes',
      barutlu: muh === 'alev',
      dusmanAtisi: atan.takim === 1,
      hasar: 165 + ((Math.random() * 145) | 0), // 1750 HP gemi ~6-9 vuruşta gerçekçi batıp parçalanır!
      hedefTip: 'gemi', hedefId: hedefG.id, sapX, sapZ
    }, oy, dalga(hedefG.x, hedefG.z, T) + 2.8, atan.kok);

    _namluPos.set(ox, oy, oz);
    fx.namlu(_namluPos, nx, nz, muh === 'alev' || muh === 'gunes', atan.vx, atan.vz, 1.05, true, filoMod === 'opt');
  }
}

function hedefBul(tip, id) {
  if (tip !== 'gemi') return null;
  const g = filoGemiler[parseInt(id.slice(2), 10)];
  return g && g.hp > 0 ? g : null;
}

// V1 / V2 kıyas gemileri
function v1Kur() {
  const m = GEMI_MODELLERI.find(g => g.id === 'elit_gemi'); if (!m) return;
  const g = gemiYap({ ...m.armaDna, boya: m.boya }); if (g.golge) g.golge.visible = false;
  v1Kap.add(g.grup); v1Kap.scale.setScalar(m.olcek || 1.22); v1Kap.position.set(0, 0, -28);
  v1 = g; yelkenGorselleriHazir(() => { try { yelkenFloatUygula(m.varsayilanYelken); } catch {} });
}
v1Kur();

function v2Kur() {
  const g = firkateynGovde('obsidyen:dolgun'), a = firkateynArma('obsidyen:dolgun');
  v2Kap.add(g, a.grup); v2Kap.scale.setScalar(1.22); v2Kap.position.set(0, 0, -28);
  v2 = { govde: g, arma: a };
  yelkenGorselleriHazir(() => firkateynGiydir(a.mat, { temelRenk: '#f5f0e6', float: 0.04, gorselId: 'elit_sv1' }));
}
v2Kur();

const YELKEN_SEC = {
  orijinal: 'orijinal',
  sv1: { temelRenk: '#f4efe2', float: 0.04, gorselId: 'elit_sv1' },
  sv5: { temelRenk: '#2a1818', float: 0.04, gorselId: 'elit_sv5' },
  sv10: { temelRenk: '#16141a', float: 0.04, gorselId: 'elit_sv10' }
};

function kalyonKur() {
  while (kalyonKap.children.length) kalyonKap.remove(kalyonKap.children[0]);
  const govde = kalyonGovde('kraliyet:tam'), arma = kalyonArma('kraliyet:tam');
  kalyonKap.add(govde, arma.grup); kalyonKap.scale.setScalar(1.22);
  kalyon = { govde, arma };
  kalyonYelkenUygula();
  gorunumUygula();
}
function kalyonYelkenUygula() {
  if (kalyon) kalyonYelkenGiydir(kalyon.arma.mat, YELKEN_SEC[durum.yelken] || 'orijinal');
}
function stresModuMu() {
  return durum.kiyas === 'canliHam' || durum.kiyas === 'canliLod' || durum.kiyas === 'opt';
}

function gorunumUygula() {
  if (!kalyon) return;
  const gosterArma = durum.gorunum !== 'govde';
  kalyon.arma.grup.visible = gosterArma;
  if (v1) v1.arma.visible = gosterArma;
  if (v2) v2.arma.grup.visible = gosterArma;

  const stres = stresModuMu();
  kalyonKap.visible = !stres;
  v1Kap.visible = durum.kiyas === 'v1';
  v2Kap.visible = durum.kiyas === 'v2';
  filoKap.visible = stres;

  if (stres) {
    if (filoMod !== durum.kiyas) filo50Kur(durum.kiyas);
    for (const f of filoGemiler) f.arma.visible = gosterArma;
  } else {
    filo50Temizle();
    if (durum.kiyas === 'v1') { kalyonKap.position.set(22, 0, 12); v1Kap.position.set(-22, 0, -12); }
    else if (durum.kiyas === 'v2') { kalyonKap.position.set(22, 0, 12); v2Kap.position.set(-24, 0, -14); }
    else { kalyonKap.position.set(0, 0, 0); }
  }

  const ad = durum.kiyas === 'canliHam'
    ? 'BİREBİR CANLI OYUN (50×LOD0 + V4.2 HasarG + V4.1 Parçalanma + Parla + 50 CanBar + DOM)'
    : durum.kiyas === 'canliLod'
      ? 'BLENDER LOD + BİREBİR CANLI EFEKTLER (V4.2 + V4.1 + Parla + DOM)'
      : 'TAM OPTİMİZE CANLI EFEKT (LOD + Yakın V4.2/V4.1 + 0-GC Havuzlu Hasar + Hafif Parlama)';
  bilgi.textContent = stres ? `⚔️ 50 Gemi Gerçek Oyun Benchmarkı · ${ad}` : 'Sürükle: 360° döndür · Tekerlek: yakınlaş';
}

const KAMERALAR = {
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(0, 8, 0), gorus: 145 },
  oyunYakin: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(0, 11, 0), gorus: 78 },
  foto: { dir: new THREE.Vector3(.26, .17, .95).normalize(), hedef: new THREE.Vector3(3, 21.5, 0), gorus: 64 },
  ust: { dir: new THREE.Vector3(.04, .98, .18).normalize(), hedef: new THREE.Vector3(0, 10, 0), gorus: 64 },
  don: { dir: new THREE.Vector3(.28, .34, .90).normalize(), hedef: new THREE.Vector3(0, 18, 0), gorus: 68 }
};

let azimut = 0, egim = .18, gorus = 260, hedef = new THREE.Vector3(0, 10, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.oyunNormal;
  azimut = Math.atan2(k.dir.x, k.dir.z);
  egim = Math.asin(Math.max(-.98, Math.min(.98, k.dir.y)));
  if (stresModuMu()) { gorus = ad === 'oyunYakin' ? 135 : ad === 'ust' ? 420 : 260; hedef.set(0, 10, 0); return; }
  const tekliMi = durum.kiyas === 'tek';
  gorus = !tekliMi ? Math.max(k.gorus, 92) : k.gorus;
  hedef.copy(k.hedef);
  if (!tekliMi) hedef.set(2, 14, 0);
}

kap.addEventListener('pointerdown', e => { surukle = true; manuel = true; sonX = e.clientX; sonY = e.clientY; });
window.addEventListener('pointerup', () => { surukle = false; });
window.addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - sonX) * .0075;
  egim = Math.max(.03, Math.min(1.48, egim + (e.clientY - sonY) * .006));
  sonX = e.clientX; sonY = e.clientY;
});
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(14, Math.min(620, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });

function dugmeler(id, baslik, liste, degis) {
  const box = el(id); box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ad;
    b.className = durum[id] === val ? 'aktif' : '';
    b.onclick = () => { durum[id] = val; dugmeler(id, baslik, liste, degis); degis(val); };
    box.appendChild(b);
  }
}

dugmeler('aci', 'Kamera:', [
  ['oyunNormal', 'Oyun 55° · Normal'],
  ['oyunYakin', 'Oyun 55° · Yakın'],
  ['foto', 'Fotoğraf Açısı'],
  ['ust', 'Üstten'],
  ['don', '360° Dönüş']
], v => kameraSec(v));

dugmeler('kiyas', '⚔️ Gerçek Oyun Testi:', [
  ['canliHam', '🔥 50 Gemi (Birebir Canlı Oyun)'],
  ['canliLod', '⚡ 50 Gemi (LOD + Canlı Efekt)'],
  ['opt', '🚀 50 Gemi (Optimize Canlı)'],
  ['tek', 'Tek Gemi'],
  ['v1', '+ Elit V1'],
  ['v2', '+ Elit V2']
], () => { gorunumUygula(); kameraSec(durum.aci); });

dugmeler('bitis', 'Savaş Şiddeti:', [
  ['normal', 'Normal Savaş'],
  ['cehennem', '💥 CEHENNEM ×3']
], () => profilSifirla());

dugmeler('yelken', 'Yelken:', [
  ['orijinal', 'Fotoğraf'],
  ['sv1', 'SV.1'],
  ['sv5', 'SV.5'],
  ['sv10', 'SV.10']
], () => kalyonYelkenUygula());

dugmeler('parlama', 'Metal Yansıma:', [
  ['acik', 'Açık'],
  ['kapali', 'Kapalı']
], v => { yansimaUniform.uGuc.value = v === 'acik' ? 1.0 : 0.0; });
yansimaUniform.uGuc.value = durum.parlama === 'acik' ? 1.0 : 0.0;

dugmeler('gorunum', 'Görünüm:', [
  ['tam', 'Tam Gemi'],
  ['govde', 'Yalnız Gövde']
], () => gorunumUygula());

kalyonKur();
kameraSec(durum.aci);
yelkenGorselleriHazir(() => { if (durum.yelken !== 'orijinal') kalyonYelkenUygula(); });

const mesafeSirala = [];
const siraliKare = new Float32Array(120);
let son = performance.now(), T = 0, fpsOrtalama = 60, sonHud = 0, kareNo = 0;

requestAnimationFrame(function ciz(t) {
  const dtMs = Math.max(0.5, t - son);
  const dt = Math.min(.05, dtMs / 1000);
  son = t; T += dt; kareNo++;

  kareGecmisi[kareImlec] = dtMs;
  kareImlec = (kareImlec + 1) % 120;
  if (kareDolu < 120) kareDolu++;
  if (dtMs > 20) spike20++;
  if (dtMs > 33) spike33++;
  fpsOrtalama = fpsOrtalama * 0.90 + Math.min(240, 1000 / dtMs) * 0.10;

  if (durum.aci === 'don' && !manuel) azimut += dt * .32;

  const w = Math.max(1, kap.clientWidth), h = Math.max(1, kap.clientHeight);
  const cehennem = durum.bitis === 'cehennem';
  let kareSebep = 'Render';
  let lod0Say = 0, lod1Say = 0, lod2Say = 0, golgeSay = 0, hasarGSay = 0;

  // Kamera önce güncellenir ki canCubugu ve hasarEkrana ekran projeksiyonunu doğru yapsın
  const dir = new THREE.Vector3(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
  o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(dir, 520);
  o.C.lookAt(hedef);
  o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
  o.C.left = -(gorus * (w / h)) / 2; o.C.right = (gorus * (w / h)) / 2;
  o.C.updateProjectionMatrix();

  if (kalyonKap.visible) {
    kalyonKap.position.y = Math.sin(T * 1.4) * .06;
    if (kalyon?.arma?.bayrakG) kalyonFlamaDalga(kalyon.arma.bayrakG, T);
  }
  if (v2?.arma?.bayrakG && v2Kap.visible) flamaDalga(v2.arma.bayrakG, T);

  let dtGemi = 0, dtHasarG = 0, dtV41 = 0, dtEfekt = 0, dtHud = 0;

  if (filoKap.visible && filoGemiler.length) {
    const optMod = filoMod === 'opt';
    const lodlu = filoMod !== 'canliHam';
    const t0 = performance.now();

    if (!lodlu) { lod0Say = filoGemiler.length; golgeSay = filoGemiler.length; }
    else mesafeSirala.length = 0;

    for (let i = 0; i < filoGemiler.length; i++) {
      const f = filoGemiler[i];
      if (f.hp <= 0) {
        f.yenidenDogCd -= dt;
        if (f.yenidenDogCd <= 0) {
          f.hp = f.maxHp; f.sh = i % 4 === 0 ? 3.5 : 0; f.parcalandi = false;
          f.kok.visible = true;
          hasarG.gemi(f.kok, 1, dt, .6); // tam cana dön → hasar katmanı kalksın
        }
        continue;
      }
      if (f.sh > 0) f.sh = Math.max(0, f.sh - dt * 0.25);
      const aci = T * 0.22 + f.faz;
      const nx = f.bx + Math.sin(aci) * 24, nz = f.bz + Math.cos(aci * 0.7) * 14;
      f.vx = (nx - f.x) / Math.max(0.008, dt); f.vz = (nz - f.z) / Math.max(0.008, dt);
      f.x = nx; f.z = nz; f.h = Math.atan2(-f.vz, f.vx);
      const h0 = dalga(f.x, f.z, T);
      f.kok.position.set(f.x, h0 + Math.sin(T * 1.5 + f.faz) * .16, f.z);
      f.kok.rotation.set(Math.sin(T * 1.2 + f.faz) * .022, f.h, Math.cos(T * 1.5 + f.faz) * .014);

      if ((kareNo + i) % 2 === 0) fx.gemiSuIzi(f, h0, T, kareNo, false, dt, 1.24);
      if (!lodlu && f.bayrakG) kalyonFlamaDalga(f.bayrakG, T + f.faz);
      if (lodlu) mesafeSirala.push({ f, d: Math.hypot(f.x - hedef.x, f.z - hedef.z) });
    }

    if (lodlu) {
      mesafeSirala.sort((a, b) => a.d - b.d);
      for (let rank = 0; rank < mesafeSirala.length; rank++) {
        const { f, d } = mesafeSirala[rank];
        const yeniLod = (rank < 4 && d < 120) ? 0 : (d < 210) ? 1 : 2;
        const gercekGolge = rank < 10;
        if (yeniLod === 0) lod0Say++; else if (yeniLod === 1) lod1Say++; else lod2Say++;
        if (gercekGolge) golgeSay++;
        f.rank = rank;
        if (f.aktifLod !== yeniLod || f.gercekGolge !== gercekGolge) {
          f.lod0.visible = yeniLod === 0; f.lod1.visible = yeniLod === 1; f.lod2.visible = yeniLod === 2;
          const aktifMesh = yeniLod === 0 ? f.lod0 : yeniLod === 1 ? f.lod1 : f.lod2;
          golgeAyarla(aktifMesh, gercekGolge);
          golgeAyarla(f.arma, gercekGolge);
          if (f.golgeDisk) f.golgeDisk.visible = !gercekGolge;
          f.aktifLod = yeniLod; f.gercekGolge = gercekGolge;
        }
      }
    }
    dtGemi = performance.now() - t0;

    // ---- GERÇEK V4.2 HASARLI GEMİ GÖRÜNÜMÜ (hasarYoneticiKur) ----
    const tH0 = performance.now();
    for (let i = 0; i < filoGemiler.length; i++) {
      const f = filoGemiler[i];
      if (f.hp <= 0 || f.parcalandi) continue;
      const oran = f.hp / f.maxHp;
      // Optimize modda V4.2 shader yalnızca yakın 10 gemide (LOD0/yakın LOD1), canlıHam/canliLod'da TÜM 50 gemide!
      if (!optMod || (f.rank ?? 99) < 10) {
        if (oran < .999) hasarGSay++;
        hasarG.gemi(f.kok, oran, dt, .6);
      }
      // Canlı oyundaki yangın & duman efekti (HP < %55 iken)
      if (oran < .55) fx.yangin(f.kok, oran * 100, dt);
    }
    hasarG.guncelle(T);
    dtHasarG = performance.now() - tH0;

    // ---- CANLI OYUN SALVO + GÜLLE + PATLAMA + KRİTİK + V4.1 PARÇALANMA ----
    const tE0 = performance.now();
    const cdCarpan = cehennem ? 0.55 : 1.15;
    for (let i = 0; i < filoGemiler.length; i++) {
      const f = filoGemiler[i];
      if (f.hp <= 0) continue;
      f.salvoCd -= dt;
      if (f.salvoCd <= 0) {
        f.salvoCd = (0.70 + Math.random() * 0.90) * cdCarpan;
        const rakipBas = f.takim === 0 ? 25 : 0;
        const rakip = filoGemiler[rakipBas + ((Math.random() * 25) | 0)];
        if (rakip && rakip.hp > 0) salvoAt(f, rakip, T, cehennem);
      }
    }

    const { inen } = gulleler.adim(
      dt, null,
      (ax, ay, az, bx, by, bz, dusman, agir, karMi, barutlu, adim) => fx.gulleIzi(ax, ay, az, bx, by, bz, dusman, agir, karMi, barutlu, adim),
      hedefBul
    );

    const tV0 = performance.now();
    for (let i = 0; i < inen.length; i++) {
      const B = inen[i];
      _patPos.x = B.px; _patPos.y = B.py; _patPos.z = B.pz;
      const _hedefTakim = B.dusmanAtisi ? 0 : 1;
      let vurulan = null, enD = 26;
      for (let j = 0; j < filoGemiler.length; j++) {
        const g = filoGemiler[j];
        if (g.hp <= 0 || g.takim !== _hedefTakim) continue;
        const d = Math.hypot(g.x - B.px, g.z - B.pz);
        if (d < enD) { enD = d; vurulan = g; }
      }
      const r = Math.random();

      if (!vurulan || r < 0.16) {
        fx.sicrama(_patPos);
        continue;
      }

      if (vurulan.sh > 0) {
        vurulan.kalkan.vur();
        fx.kalkanKivilcim(_patPos, T);
        if (!optMod) canliVurusCross(B.px, B.py + 4, B.pz, o.C, w, h, 'kalkan');
        continue;
      }

      const kritikMi = r > 0.74;
      const dmg = kritikMi ? Math.round(B.hasar * 1.8) : B.hasar;
      vurulan.hp = Math.max(0, vurulan.hp - dmg);

      // Canlı oyundaki fx.parla (canliHam/canliLod'da gerçek 81K mesh klonlayıcı!)
      if (!optMod) fx.parla(vurulan.kok, .12);

      const hRenk = B.muhimmat === 'alev' ? '#ff9c4a' : '#f7ebd0';
      const yaziY = vurulan.kok.position.y + 18;
      if (optMod) {
        havuzHasarEkrana(`-${dmg}`, vurulan.x, yaziY, vurulan.z, kritikMi, hRenk);
      } else {
        canliHasarEkrana(`-${dmg}`, vurulan.x, yaziY, vurulan.z, o.C, w, h, { tip: kritikMi ? 'kritik' : 'normal', renk: hRenk });
        canliVurusCross(B.px, B.py + 4, B.pz, o.C, w, h, kritikMi ? 'kritik' : 'normal');
      }

      if (vurulan.hp <= 0) {
        vurulan.yenidenDogCd = 3.6;
        // GERÇEK V4.1 Kritik Batış & 15 Parçaya Bölünme (gemiParcalanma.js)!
        const parcalaIzni = !optMod || (vurulan.rank ?? 99) < 8;
        if (kritikMi && parcalaIzni) {
          fx.kritikBatma(vurulan.kok, T, 1.15, {
            dogalSu: true,
            onTak(idx) { v41.tak(vurulan.kok, idx); },
            onFinal() {
              if (vurulan.hp <= 0 && !vurulan.parcalandi) {
                const tp = performance.now();
                vurulan.parcalandi = !!v41.final(vurulan.kok, 1.15, {
                  g: 0, gC: 0, benimVurus: false,
                  parcaHazir: (pg, pv) => hasarG.parcaBagla(vurulan.kok, pg, pv)
                });
                parcalaSayac++;
                if (performance.now() - tp > 8) kareSebep = `V4.1 Parçala(${(performance.now() - tp).toFixed(0)}ms)`;
              }
            },
            onArtci() { v41.artci(vurulan.kok); }
          });
        } else {
          fx.gemiPatlamasi(vurulan.kok, T, 1.12);
          vurulan.kok.visible = false;
        }
      } else if (kritikMi) {
        fx.kritik(_patPos, T, optMod ? null : vurulan.kok);
      } else {
        fx.patlama(_patPos, T, B.agir ? 1.7 : 1.4, vurulan.vx, vurulan.vz);
      }
    }

    const v41K = v41.guncelle(dt, T);
    dtV41 = performance.now() - tV0;
    fx.guncelle(dt * v41K, T);
    dtEfekt = (performance.now() - tE0) - dtV41;

    // ---- 50 GEMİ CANLI CAN ÇUBUĞU + KALKAN GÜNCELLEME ----
    const tU0 = performance.now();
    for (let i = 0; i < filoGemiler.length; i++) {
      const f = filoGemiler[i];
      const h0 = dalga(f.x, f.z, T);
      f.kalkan.guncelle(f, h0, T, dt);
      if (f.can) {
        f.can.s.position.set(f.x, f.kok.position.y + 17, f.z);
        f.can.guncelle(f.hp / f.maxHp, dt, { kalkanOran: f.sh / 3.5, t: T });
      }
    }
    if (optMod) havuzHasarGuncelle(dt, o.C, w, h);
    dtHud = performance.now() - tU0;
  }

  msGemi = msGemi * 0.85 + dtGemi * 0.15;
  msHasarG = msHasarG * 0.85 + dtHasarG * 0.15;
  msV41 = msV41 * 0.85 + dtV41 * 0.15;
  msEfekt = msEfekt * 0.85 + dtEfekt * 0.15;
  msHud = msHud * 0.85 + dtHud * 0.15;

  const tRen0 = performance.now();
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 900, 1200);
  o.ciz();
  const dtRen = performance.now() - tRen0;
  msRender = msRender * 0.85 + dtRen * 0.15;

  // En büyük kare sıçramasını ve o anki suçlu alt-sistemi kaydet!
  if (t - peakSonSifir > 6000) { peakMs = dtMs; peakSonSifir = t; peakSebep = '-'; }
  if (dtMs >= peakMs) {
    peakMs = dtMs;
    const maxParca = [
      ['Gemi/LOD', dtGemi], ['V4.2 HasarG', dtHasarG], ['V4.1 Parçala', dtV41],
      ['Efekt/Gülle', dtEfekt], ['HUD/DOM', dtHud], ['WebGL/Shader', dtRen]
    ].sort((a, b) => b[1] - a[1])[0];
    peakSebep = kareSebep !== 'Render' ? kareSebep : `${maxParca[0]}(${maxParca[1].toFixed(1)}ms)`;
  }

  if (t - sonHud > 200) {
    sonHud = t;
    const calls = o.R.info.render.calls;
    const tris = o.R.info.render.triangles;
    const ef = efektlerStat(fx);
    const nK = kareDolu || 1;
    for (let i = 0; i < nK; i++) siraliKare[i] = kareGecmisi[i];
    const dilim = siraliKare.subarray(0, nK).sort();
    const p99Ms = dilim[Math.min(nK - 1, Math.floor(nK * 0.98))] || 16.6;
    const low1Fps = Math.round(1000 / Math.max(1, p99Ms));

    const fpsRenk = fpsOrtalama >= 55 ? '#6eff9e' : fpsOrtalama >= 35 ? '#ffd966' : '#ff6b6b';
    const spikeRenk = peakMs > 33 ? '#ff6b6b' : peakMs > 20 ? '#ffd966' : '#6eff9e';

    hud.innerHTML =
      `<div style="font-size:15px;color:${fpsRenk}">FPS: ${Math.round(fpsOrtalama)} <span style="font-size:11px;color:#b8c6d4">· 1% Low: <b style="color:${low1Fps >= 45 ? '#6eff9e' : '#ff8a75'}">${low1Fps}</b></span></div>` +
      `<div>Peak: <b style="color:${spikeRenk}">${peakMs.toFixed(1)} ms</b> <span style="font-size:11px;color:#ffb4a2">[${peakSebep}]</span></div>` +
      `<div>Takılma(>20ms): <b style="color:${spike20 > 3 ? '#ff6b6b' : '#6eff9e'}">${spike20}</b> <span style="color:#9eb0c2">(>33ms: ${spike33})</span> · Draw: <b style="color:#ffd97a">${calls}</b> · Üçgen: <b style="color:#78d8ff">${(tris / 1e6 >= 1 ? (tris / 1e6).toFixed(2) + 'M' : (tris / 1e3).toFixed(0) + 'K')}</b></div>` +
      `<div style="font-size:11px;color:#c8d6e4;margin-top:2px">CPU → Gemi:${msGemi.toFixed(1)} · V4.2:${msHasarG.toFixed(1)} · V4.1:${msV41.toFixed(1)} · Efekt:${msEfekt.toFixed(1)} · HUD:${msHud.toFixed(1)} · GL:${msRender.toFixed(1)}ms</div>` +
      `<div style="font-size:11px;color:#ffd096">Gülle:${gulleler.aktifSayi}/120 · Prç:${ef.parcacikAktif} · V4.2Gemi:${hasarGSay} · Parçalanma:${parcalaSayac} · DOM+:${domYaratmaSayac}</div>` +
      (filoKap.visible ? `<div style="font-size:11px;color:#9eb0c2">50 Gemi → LOD0:${lod0Say} · LOD1:${lod1Say} · LOD2:${lod2Say} · Gölge:${golgeSay}</div>` : '');
  }

  requestAnimationFrame(ciz);
});

function efektlerStat(e) { return e.istatistik || { parcacikAktif: 0, kopukAktif: 0 }; }
