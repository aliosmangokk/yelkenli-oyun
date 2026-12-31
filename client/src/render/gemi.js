import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { doku } from './doku.js';
import { birlestir, yelkenleriBirlestir } from './birlestir.js';
import { sisHayaletiTakim, sisTirasla, SIS_EN, SIS_TON, SIS_RENK, sisYelkenTon } from './sisHayaletiGovde.js';
import { glbNamlulari } from './namlular.js';
import { dalga } from '../../../shared/sim.js';
import { AILE_GORUNUM } from '../../../shared/npc/index.js';
import { NPC_GLB_HARITA, MODERN_NPC_SABLONLAR } from '../../../shared/npc/gemiTipleri.js';
import { grafikAyarAl, grafikProfilDinle } from './grafikProfil.js';
import { hazirlikIzle } from '../hazirlik.js';
import { sharkHazirla, sharkGovdeTak, sharkGovdeTonu, sharkYelkenTak } from './sharkGemi.js';
import { firkateynGovde, firkateynArma, firkateynGiydir } from './buyukFirkateyn.js';
import { flamaDalga, ortakKumasAl, yelkenAg, ucgenAg } from './buyukFirkateynArma.js';
import { kalyonGovde, kalyonArma, kalyonYelkenGiydir } from './kraliyetKalyonu.js';
import { ruzgarGovde, ruzgarArma, ruzgarYelkenGiydir } from './celikRuzgar.js';
import { babaOlumOyunGovde, babaOlumOyunArma, babaFlamaDalga } from './babaOlum.js';
import { kalyonFenerGuncelle } from './kraliyetKalyonuGovde.js';

// ---- Seçenek B: 3D GLB Gövde Motoru (Tek Kalıp → 3 Materyal: Gövde / Güverte / Altın Süsleme · 3 Draw Call · 0ms Canlı [Z] Boya!) ----
const GLB_LOADER = new GLTFLoader();
const GLB_GOVDE_CACHE = new Map();       // url -> Promise<THREE.Group>
const GLB_PROTO_SENKRON = new Map();     // url -> THREE.Group (0ms senkron klon!)
const GLB_MAT_CACHE = new Map();         // anahtar -> THREE.Material[] (Zero-GC paylaşımlı 3 materyal)
const GLB_MESH_META = new Map();         // geometry.uuid -> { srcMat, detayTex, normalTex } (proto.clone JSON serileştirmesinden bağımsız!)
const GLB_NORMAL_KAYIT = new Set();      // { mat, normalTex, olcek } — V2↔V3 canlı normalMap geçişi için
const YELKEN_MAT_KAYIT = new Map();      // mat -> { bazEmissive, ozelRenk } — V2↔V3 canlı keten normalMap + güneş geçirgenliği
let _yelkenKetenNormal = null;
function _yelkenKetenNormalAl() {
  if (_yelkenKetenNormal) return _yelkenKetenNormal;
  const N = 256;
  const h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // Keten bez çapraz iplik dokusu + ince dikey panel dikiş olukları (0..1 UV üzerinde)
      const ipX = Math.sin(x * Math.PI * 2 * 36 / N);
      const ipY = Math.sin(y * Math.PI * 2 * 36 / N);
      const dokuma = (ipX * ipY) * 0.32 + Math.sin((x + y) * 0.45) * 0.08;
      const dikisX = (x % 32) < 2 ? -0.55 : 0;
      const kivrim = Math.sin(y * Math.PI * 2 * 3 / N) * 0.14;
      h[y * N + x] = dokuma + dikisX + kivrim;
    }
  }
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    const ym = (y - 1 + N) & (N - 1), yp = (y + 1) & (N - 1);
    for (let x = 0; x < N; x++) {
      const xm = (x - 1 + N) & (N - 1), xp = (x + 1) & (N - 1);
      let nx = -(h[y * N + xp] - h[y * N + xm]) * 1.45;
      let ny = -(h[yp * N + x] - h[ym * N + x]) * 1.45;
      let nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const k = (y * N + x) * 4;
      d[k] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      d[k + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      d[k + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      d[k + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  _yelkenKetenNormal = t;
  return t;
}
function _yelkenKumasUygula(mat, acik, bazEmissive, flokMu = false) {
  if (!mat) return;
  if (acik) {
    mat.normalMap = _yelkenKetenNormalAl();
    if (!mat.normalScale) mat.normalScale = new THREE.Vector2(0.14, 0.14);
    else mat.normalScale.set(0.14, 0.14);
    mat.emissiveIntensity = bazEmissive || 0;
  } else {
    mat.normalMap = null;
    mat.emissiveIntensity = bazEmissive || 0;
  }
  mat.needsUpdate = true;
}
function _yelkenKumasBagla(mat, bazEmissive = 0, flokMu = false) {
  if (!mat) return;
  YELKEN_MAT_KAYIT.set(mat, { bazEmissive, flokMu });
  _yelkenKumasUygula(mat, !!grafikAyarAl().yelkenKumas, bazEmissive, flokMu);
}
// Kendi kumaş ayarı olan yelken (Elit Gemi V2): grafik profili değişince de aynı ışımada kalır; null = keten dokusu istemez
export function yelkenKumasKaydi(mat, bazEmissive) {
  if (bazEmissive === null) YELKEN_MAT_KAYIT.delete(mat); else _yelkenKumasBagla(mat, bazEmissive, false);
}
grafikProfilDinle((_profil, cfg) => {
  const acik = !!cfg.gemiMikroNormal;
  GLB_NORMAL_KAYIT.forEach(k => {
    if (!k.mat) return;
    k.mat.normalMap = acik ? k.normalTex : null;
    if (acik) {
      if (!k.mat.normalScale) k.mat.normalScale = new THREE.Vector2(k.olcek, k.olcek);
      else k.mat.normalScale.set(k.olcek, k.olcek);
    }
    k.mat.needsUpdate = true;
  });
  const kumasAcik = !!cfg.yelkenKumas;
  YELKEN_MAT_KAYIT.forEach((info, mat) => _yelkenKumasUygula(mat, kumasAcik, info.bazEmissive, info.flokMu));
});
function _glbNormalBagla(mat, normalTex, olcek) {
  if (!mat || !normalTex) return;
  GLB_NORMAL_KAYIT.add({ mat, normalTex, olcek });
  if (grafikAyarAl().gemiMikroNormal) {
    mat.normalMap = normalTex;
    if (!mat.normalScale) mat.normalScale = new THREE.Vector2(olcek, olcek);
    else mat.normalScale.set(olcek, olcek);
  }
}
const GLB_BILDIRILDI_URL = new Set();
const glbDinleyiciler = [];
let aktifAnaGlb = null;
let aktifAnaBoya = null;
export function glbGovdeHazirDinle(fn) { if (typeof fn === 'function') glbDinleyiciler.push(fn); }

const GLB_TEMA_BOYALAR = {
  ...Object.fromEntries(Object.entries(AILE_GORUNUM).map(([id, g]) => [id, g.glbBoya])),
  korvet_ahsap:    { bitis: 'eskitme', govde: '#7a5434', guverte: '#8f6a46', serit: '#583c24', susleme: '#66482d', direk: '#4e341f' },
  kalyon_mese:     { bitis: 'eskitme', govde: '#5c3a20', guverte: '#724e30', serit: '#3e2716', susleme: '#593c24', direk: '#3b2515' },
  firkateyn_celik: { bitis: 'eskitme', govde: '#452b19', guverte: '#5a3b24', serit: '#2f1f14', susleme: '#6c5033', direk: '#2c1c11' },
  donmus_amiral: { bitis: 'zirhli', govde: '#1c2329', guverte: '#323c45', serit: '#8eb2c6', susleme: '#cce4f0' },
  kraliyet:  { bitis: 'lake',    govde: '#2a221d', guverte: '#5a3d24', serit: '#f0c654', susleme: '#ffe078' },
  altin_kartal: { bitis: 'lake', govde: '#ad8310', guverte: '#2b241d', serit: '#000000', susleme: '#000000', direk: '#111111' },
  altin_kartal_v2: { bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#37332a', susleme: '#37332a', direk: '#111216' },
  buz_ejderha:  { bitis: 'zirhli', govde: '#122236', guverte: '#1e2c3a', serit: '#6fd8ff', susleme: '#d6f4ff', direk: '#0e1722' },
  lotus_ozel:   { bitis: 'zirhli', govde: '#16171c', guverte: '#242428', serit: '#000000', susleme: '#000000', direk: '#0e0f12' },
  mor_kraken:   { bitis: 'lake', govde: '#16171c', guverte: '#221c28', serit: '#3a1c58', susleme: '#5a2e8a', direk: '#110f16' },
  gecekiragi:   { bitis: 'zirhli', govde: '#141214', guverte: '#241a18', serit: '#000000', susleme: '#53d5fd', direk: '#0e0c0d' },
  suikastci:    { bitis: 'zirhli', govde: '#000000', guverte: '#1c1816', serit: '#000000', susleme: '#000000', direk: '#0c0b0c' },
  zumrut:    { bitis: 'zirhli',  govde: '#123029', guverte: '#3e3224', serit: '#72e8d4', susleme: '#9ef6ff' },
  korsan:     { bitis: 'eskitme', govde: '#231a14', guverte: '#34251a', serit: '#a88446', susleme: '#cc9f54' },
  segment_varsayilan: { bitis: 'lake', govde: '#1b2029', guverte: '#5a3d24', serit: '#e5ba4c', susleme: '#383d46' }
};

// Tek seferlik önbellekli 4-Parça PBR Harita Üreticisi (Albedo + NormalMap + RoughnessMap):
// Dokusuz 15k–20k GLB'lerin plastik değil, gerçek kabartmalı ahşap/dökme demir/oyma metal görünmesini sağlar!
const _SEG_PBR_CACHE = new Map();
function glbSegPbrSetAl(slotIdx) {
  if (_SEG_PBR_CACHE.has(slotIdx) || typeof document === 'undefined') return _SEG_PBR_CACHE.get(slotIdx) || null;
  const S = 256;
  const hBuf = new Float32Array(S * S);
  const aCv = document.createElement('canvas'); aCv.width = aCv.height = S;
  const aCtx = aCv.getContext('2d');
  const aImg = aCtx.createImageData(S, S), ad = aImg.data;
  const rCv = document.createElement('canvas'); rCv.width = rCv.height = S;
  const rCtx = rCv.getContext('2d');
  const rImg = rCtx.createImageData(S, S), rd = rImg.data;

  // Deterministik hızlı gürültü
  const hash = (x, y) => {
    let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let h = 0.65, alb = 0.88, rgh = 0.65;
      if (slotIdx === 0) {
        // 0: Gövde — geniş kalas + koyu derz + zırh/perçin noktaları
        const kalasH = 24;
        const row = Math.floor(y / kalasH);
        const ly = y % kalasH;
        const seamY = (ly <= 1 || ly >= kalasH - 1) ? 1 : 0;
        const bx = (x + (row % 2) * 128) % 256;
        const seamX = (bx <= 1) ? 1 : 0;
        const grain = vnoise(x * 0.04, y * 0.42) * 0.5 + vnoise(x * 0.12, y * 0.9) * 0.5;
        const rowTon = 0.86 + hash(row, 3.1) * 0.14;
        // Perçinler kalas uçlarında
        const rx = Math.min(bx, 256 - bx), ry = Math.abs(ly - kalasH * 0.5);
        const percin = (rx > 5 && rx < 11 && ry < 3.2) ? 1 : 0;
        h = seamY || seamX ? 0.12 : (percin ? 0.96 : (0.58 + grain * 0.24));
        alb = seamY || seamX ? 0.44 : (percin ? 0.72 : rowTon * (0.84 + grain * 0.16));
        rgh = seamY || seamX ? 0.94 : (percin ? 0.35 : 0.62 + (1 - grain) * 0.18);
      } else if (slotIdx === 1) {
        // 1: Güverte — ince meşe tahta kalasları + siyah kalafat derzi + çivi izleri
        const kalasH = 14;
        const row = Math.floor(y / kalasH);
        const ly = y % kalasH;
        const seamY = (ly === 0 || ly === kalasH - 1) ? 1 : 0;
        const bx = (x + ((row * 73) % 192)) % 128;
        const seamX = (bx === 0) ? 1 : 0;
        const grain = vnoise(x * 0.05, y * 0.55) * 0.6 + vnoise(x * 0.18, y * 1.1) * 0.4;
        const plankTone = 0.80 + hash(row, Math.floor((x + (row * 73) % 192) / 128)) * 0.20;
        const civi = (bx > 3 && bx < 6 && (ly === 4 || ly === kalasH - 5)) ? 1 : 0;
        h = seamY || seamX ? 0.06 : (civi ? 0.35 : (0.62 + grain * 0.22));
        alb = seamY || seamX ? 0.36 : (civi ? 0.54 : plankTone * (0.82 + grain * 0.18));
        rgh = seamY || seamX ? 0.96 : 0.72 + (1 - grain) * 0.18;
      } else if (slotIdx === 2) {
        // 2: Kenarlık & Gemi Başı — dövme oyma metal/pirinç dokusu
        const n1 = vnoise(x * 0.14, y * 0.14);
        const n2 = vnoise(x * 0.38, y * 0.38);
        const cizik = vnoise(x * 0.08, y * 0.65);
        h = 0.45 + n1 * 0.30 + n2 * 0.15 + cizik * 0.10;
        alb = 0.82 + n1 * 0.12 + cizik * 0.06;
        rgh = 0.38 + (1 - n1) * 0.24;
      } else {
        // 3: Toplar — dökme demir / bronz pürüzlü dövme yüzey + hafif namlu şeritleri
        const pit = vnoise(x * 0.28, y * 0.28) * 0.65 + vnoise(x * 0.65, y * 0.65) * 0.35;
        const band = Math.abs(Math.sin(x * Math.PI / 32)) > 0.96 ? 1 : 0;
        h = band ? 0.88 : (0.42 + pit * 0.36);
        alb = band ? 0.96 : (0.78 + pit * 0.20);
        rgh = band ? 0.32 : (0.44 + (1 - pit) * 0.26);
      }
      hBuf[y * S + x] = h;
      const k = (y * S + x) * 4;
      const av = Math.max(0, Math.min(255, Math.round(alb * 255)));
      ad[k] = ad[k + 1] = ad[k + 2] = av; ad[k + 3] = 255;
      const rv = Math.max(0, Math.min(255, Math.round(rgh * 255)));
      rd[k] = rd[k + 1] = rd[k + 2] = rv; rd[k + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Heightmap → Gerçek Sobel Normal Map!
  const nCv = document.createElement('canvas'); nCv.width = nCv.height = S;
  const nCtx = nCv.getContext('2d');
  const nImg = nCtx.createImageData(S, S), nd = nImg.data;
  const guc = slotIdx === 1 ? 3.8 : slotIdx === 0 ? 3.2 : 2.2;
  for (let y = 0; y < S; y++) {
    const ym = (y - 1 + S) % S, yp = (y + 1) % S;
    for (let x = 0; x < S; x++) {
      const xm = (x - 1 + S) % S, xp = (x + 1) % S;
      const dx = (hBuf[y * S + xp] - hBuf[y * S + xm]) * guc;
      const dy = (hBuf[yp * S + x] - hBuf[ym * S + x]) * guc;
      const dz = 1.0;
      const inv = 1 / Math.hypot(dx, dy, dz);
      const k = (y * S + x) * 4;
      nd[k]     = Math.round(((-dx * inv) * 0.5 + 0.5) * 255);
      nd[k + 1] = Math.round(((-dy * inv) * 0.5 + 0.5) * 255);
      nd[k + 2] = Math.round((( dz * inv) * 0.5 + 0.5) * 255);
      nd[k + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const mkTex = (cv, cs) => {
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = cs;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  const set = {
    map: mkTex(aCv, THREE.NoColorSpace),
    normalMap: mkTex(nCv, THREE.NoColorSpace),
    roughnessMap: mkTex(rCv, THREE.NoColorSpace),
    normalScale: new THREE.Vector2(slotIdx === 1 ? 1.15 : slotIdx === 0 ? 1.0 : 0.85, slotIdx === 1 ? 1.15 : slotIdx === 0 ? 1.0 : 0.85)
  };
  _SEG_PBR_CACHE.set(slotIdx, set);
  return set;
}

function glbRenkKalibre(hex, minL = 0.14, boost = 1.18) {
  const c = new THREE.Color(typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#241e1a');
  // 55° kamerada envMap yokken çok koyu renklerin siyaha çökmesini önle, detayları koru!
  c.r = Math.min(1.35, Math.max(minL, c.r * boost));
  c.g = Math.min(1.35, Math.max(minL, c.g * boost));
  c.b = Math.min(1.35, Math.max(minL, c.b * boost));
  return c;
}

// 1 seferlik: GLB dokusundan gri tonlu detay haritası + piksel örnekleyici üretir (ahşap/perçin netliğini %100 korur!)
function glbDetayHaritasiAl(kaynakDoku) {
  const img = kaynakDoku?.image;
  if (!img || !img.width || !img.height || typeof document === 'undefined') return { detayTex: null, ornek: null };
  const sw = 256, sh = 256;
  const sCv = document.createElement('canvas'); sCv.width = sw; sCv.height = sh;
  const sCtx = sCv.getContext('2d');
  sCtx.drawImage(img, 0, 0, sw, sh);
  const sRaw = sCtx.getImageData(0, 0, sw, sh).data;

  // V3: 2048px GLB dokularını 512 yerine 1024px'te işle → 4× daha keskin gövde, perçin & normalMap (0 ek indirme!)
  const dw = Math.min(1024, img.width), dh = Math.min(1024, img.height);
  const dCv = document.createElement('canvas'); dCv.width = dw; dCv.height = dh;
  const dCtx = dCv.getContext('2d');
  dCtx.imageSmoothingQuality = 'high';
  dCtx.drawImage(img, 0, 0, dw, dh);
  const dImg = dCtx.getImageData(0, 0, dw, dh), dd = dImg.data;
  const lumArr = new Float32Array(dw * dh);
  for (let i = 0, p = 0; i < dd.length; i += 4, p++) {
    const lum = (dd[i] * .299 + dd[i + 1] * .587 + dd[i + 2] * .114) / 255;
    lumArr[p] = lum;
    // Ahşap damar & perçin kontrastını koruyup [0.46..1.00] bandına normalize et → her renkle temiz çarpılır!
    const v = Math.max(0, Math.min(255, Math.round((0.46 + Math.min(1, lum * 1.48) * 0.54) * 255)));
    dd[i] = dd[i + 1] = dd[i + 2] = v;
  }
  dCtx.putImageData(dImg, 0, 0);
  const detayTex = new THREE.CanvasTexture(dCv);
  detayTex.colorSpace = THREE.NoColorSpace;
  detayTex.flipY = kaynakDoku.flipY;
  detayTex.wrapS = kaynakDoku.wrapS;
  detayTex.wrapT = kaynakDoku.wrapT;
  detayTex.anisotropy = 8;
  detayTex.needsUpdate = true;

  // V3: 1 seferlik hızlı 512px Sobel türeviyle mikro ahşap/perçin normalMap üret (detayTex 1024px kalır, normalMap 4× hızlı → 0 takılma!)
  const nw = Math.min(512, dw), nh = Math.min(512, dh);
  const stepX = dw / nw, stepY = dh / nh;
  const nData = new Uint8Array(nw * nh * 4);
  const guc = 2.4;
  const lumAl = (ix, iy) => lumArr[Math.min(dh - 1, Math.max(0, (iy * stepY) | 0)) * dw + Math.min(dw - 1, Math.max(0, (ix * stepX) | 0))];
  for (let y = 0; y < nh; y++) {
    const ym = y > 0 ? y - 1 : 0, yp = y < nh - 1 ? y + 1 : nh - 1;
    for (let x = 0; x < nw; x++) {
      const xm = x > 0 ? x - 1 : 0, xp = x < nw - 1 ? x + 1 : nw - 1;
      const tl = lumAl(xm, ym), tc = lumAl(x, ym), tr = lumAl(xp, ym);
      const ml = lumAl(xm, y),                     mr = lumAl(xp, y);
      const bl = lumAl(xm, yp), bc = lumAl(x, yp), br = lumAl(xp, yp);
      const gx = (tr + 2 * mr + br) - (tl + 2 * ml + bl);
      const gy = (bl + 2 * bc + br) - (tl + 2 * tc + tr);
      let nx = -gx * guc, ny = -gy * guc, nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv; ny *= inv; nz *= inv;
      const k = (y * nw + x) * 4;
      nData[k] = Math.round((nx * 0.5 + 0.5) * 255);
      nData[k + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nData[k + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nData[k + 3] = 255;
    }
  }
  const normalTex = new THREE.DataTexture(nData, nw, nh, THREE.RGBAFormat);
  normalTex.colorSpace = THREE.NoColorSpace;
  normalTex.flipY = kaynakDoku.flipY;
  normalTex.wrapS = kaynakDoku.wrapS;
  normalTex.wrapT = kaynakDoku.wrapT;
  normalTex.minFilter = THREE.LinearMipmapLinearFilter;
  normalTex.magFilter = THREE.LinearFilter;
  normalTex.generateMipmaps = true;
  normalTex.anisotropy = 4;
  normalTex.needsUpdate = true;

  const ornek = (u, v) => {
    const uu = ((u % 1) + 1) % 1;
    const vv = ((v % 1) + 1) % 1;
    const px = Math.min(sw - 1, (uu * sw) | 0);
    const py = Math.min(sh - 1, ((kaynakDoku.flipY ? (1 - vv) : vv) * sh) | 0);
    const k = (py * sw + px) * 4;
    return [sRaw[k] / 255, sRaw[k + 1] / 255, sRaw[k + 2] / 255];
  };
  return { detayTex, normalTex, ornek };
}

// 1 seferlik: GLB mesh'ini 3 gerçek materyal grubuna ayırır → [0: Gövde, 1: Güverte, 2: Altın Süsleme] (3 Draw Call!)
function glbUcGrubaAyir(kok) {
  kok.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(kok);
  const sz = box.getSize(new THREE.Vector3());
  const cen = box.getCenter(new THREE.Vector3());
  const uzunZ = sz.z >= sz.x;
  const yariEn = Math.max(0.01, (uzunZ ? sz.x : sz.z) * 0.5);
  const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3();

  kok.traverse(o => {
    if (!o.isMesh || !o.geometry) return;
    o.castShadow = true;
    o.receiveShadow = true;
    o.userData.glbPaylasimli = true;
    const srcMat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!srcMat) return;
    if (typeof srcMat.metalness === 'number') srcMat.metalness = Math.min(.22, srcMat.metalness * .32);
    if (typeof srcMat.roughness === 'number') srcMat.roughness = Math.max(.44, Math.min(.78, srcMat.roughness));
    if (srcMat.color) srcMat.color.setRGB(1.08, 1.06, 1.04);
    if (srcMat.map) { srcMat.map.colorSpace = THREE.NoColorSpace; srcMat.map.anisotropy = 8; }
    srcMat.needsUpdate = true;

    const segAd = (o.name || srcMat.name || '').toLowerCase();
    const segIdx = segAd === 'seg_govde' ? 0 : segAd === 'seg_guverte' ? 1 : segAd === 'seg_kenar' ? 2 : segAd === 'seg_top' ? 3 : -1;
    const { detayTex, normalTex, ornek } = glbDetayHaritasiAl(srcMat.map);
    if (normalTex && !srcMat.normalMap) _glbNormalBagla(srcMat, normalTex, 0.42);
    const geo = o.geometry;
    const hasVc = Boolean(geo.attributes?.color);
    GLB_MESH_META.set(geo.uuid, { srcMat, detayTex, normalTex, segPbr: segIdx >= 0 ? glbSegPbrSetAl(segIdx) : null, hasVc });
    if (segIdx >= 0) {
      o.userData.segGrup = segIdx;
      return;
    }
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    if (!pos) return;
    const idx = geo.index;
    const triSay = idx ? (idx.count / 3) : (pos.count / 3);
    const g0 = [], g1 = [], g2 = [];
    const matW = o.matrixWorld;

    for (let t = 0; t < triSay; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      v0.fromBufferAttribute(pos, i0).applyMatrix4(matW);
      v1.fromBufferAttribute(pos, i1).applyMatrix4(matW);
      v2.fromBufferAttribute(pos, i2).applyMatrix4(matW);
      e1.subVectors(v1, v0); e2.subVectors(v2, v0);
      nrm.crossVectors(e1, e2).normalize();
      const cy = (v0.y + v1.y + v2.y) / 3;
      const yNorm = (cy - box.min.y) / Math.max(0.01, sz.y);
      const cs = uzunZ ? ((v0.x + v1.x + v2.x) / 3 - cen.x) : ((v0.z + v1.z + v2.z) / 3 - cen.z);
      const latOran = Math.abs(cs) / yariEn;

      let grup = 0; // 0: Gövde
      if (ornek && uv) {
        const uC = (uv.getX(i0) + uv.getX(i1) + uv.getX(i2)) / 3;
        const vC = (uv.getY(i0) + uv.getY(i1) + uv.getY(i2)) / 3;
        const [r, g, b] = ornek(uC, vC);
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const sat = mx > .001 ? (mx - mn) / mx : 0;
        if ((r - b) > 0.11 && sat > 0.22 && mx > 0.22) grup = 2; // 2: Altın Süsleme & Şerit
      }
      if (grup === 0 && nrm.y >= 0.54 && yNorm >= 0.45 && yNorm <= 0.91 && latOran <= 0.78) {
        grup = 1; // 1: Güverte
      }
      if (grup === 2) g2.push(i0, i1, i2);
      else if (grup === 1) g1.push(i0, i1, i2);
      else g0.push(i0, i1, i2);
    }

    const toplamIdx = g0.length + g1.length + g2.length;
    const arr = pos.count > 65535 ? new Uint32Array(toplamIdx) : new Uint16Array(toplamIdx);
    arr.set(g0, 0);
    arr.set(g1, g0.length);
    arr.set(g2, g0.length + g1.length);
    geo.setIndex(new THREE.BufferAttribute(arr, 1));
    geo.clearGroups();
    geo.addGroup(0, g0.length, 0);
    geo.addGroup(g0.length, g1.length, 1);
    geo.addGroup(g0.length + g1.length, g2.length, 2);
    o.userData.glbUcGrup = true;
    o.material = [srcMat, srcMat, srcMat];
  });
}

// Segmentsiz GLB gövdeler (oyundaki tüm gemiler): r128'deki 3 malzemeli boya birebir (+ V3'te mikro normalMap kabartması)
function glbEskiUcluMateryal(url, srcMat, detayTex, boyaObj, normalTex = null) {
  const bitis = boyaObj.bitis || 'zirhli';
  const gHex = boyaObj.govde || '#141214';
  const dHex = boyaObj.guverte || '#2c1e16';
  const sHex = boyaObj.susleme || boyaObj.serit || '#e5ba4c';
  const gMinL = typeof boyaObj.siyahMinL === 'number' ? boyaObj.siyahMinL : 0.14;
  const dMinL = typeof boyaObj.siyahMinL === 'number' ? Math.min(0.14, boyaObj.siyahMinL + 0.05) : 0.22;
  const anahtar = `eski:${url}:${srcMat.uuid}:${bitis}:${gHex}:${dHex}:${sHex}:${gMinL}`;
  let uclu = GLB_MAT_CACHE.get(anahtar);
  if (uclu) return uclu;
  const rGov = bitis === 'lake' ? .36 : bitis === 'zirhli' ? .46 : .66;
  const mGov = bitis === 'zirhli' ? .26 : bitis === 'lake' ? .14 : .06;
  const tabanYap = (renkHex, minL, boost, r, m, emK = 0, nOlcek = 0.42) => {
    const mat = srcMat.clone();
    if (detayTex) mat.map = detayTex;
    mat.normalMap = null;
    if (normalTex) _glbNormalBagla(mat, normalTex, nOlcek);
    mat.color = glbRenkKalibre(renkHex, minL, boost);
    mat.roughness = r;
    mat.metalness = m;
    if (emK > 0) {
      mat.emissive = new THREE.Color(renkHex);
      mat.emissiveIntensity = emK;
    } else {
      mat.emissive = new THREE.Color(0x000000);
      mat.emissiveIntensity = 0;
    }
    mat.needsUpdate = true;
    return mat;
  };
  uclu = [
    tabanYap(gHex, gMinL, 1.22, rGov, mGov, 0, 0.44),
    tabanYap(dHex, dMinL, 1.28, Math.min(.78, rGov + .14), Math.max(.04, mGov * .4), 0, 0.34),
    tabanYap(sHex, 0.28, 1.26, bitis === 'lake' ? .28 : .36, bitis === 'zirhli' ? .44 : .32, 0.12, 0.58)
  ];
  if (GLB_MAT_CACHE.size > 48) {
    const ilkKey = GLB_MAT_CACHE.keys().next().value;
    const eski = GLB_MAT_CACHE.get(ilkKey);
    eski?.forEach(x => {
      if (x !== srcMat) {
        for (const k of GLB_NORMAL_KAYIT) if (k.mat === x) GLB_NORMAL_KAYIT.delete(k);
        x.dispose();
      }
    });
    GLB_MAT_CACHE.delete(ilkKey);
  }
  GLB_MAT_CACHE.set(anahtar, uclu);
  return uclu;
}

function glbUcMateryalAl(url, srcMat, detayTex, boyaObj, segPbr = null, hasVc = false, normalTex = null) {
  if (!boyaObj || (!boyaObj.govde && !boyaObj.guverte && !boyaObj.susleme && !boyaObj.serit)) {
    return [srcMat, srcMat, srcMat, srcMat];
  }
  if (!segPbr) return glbEskiUcluMateryal(url, srcMat, detayTex, boyaObj, normalTex);
  const bitis = boyaObj.bitis || 'zirhli';
  const gHex = boyaObj.govde || '#141214';
  const dHex = boyaObj.guverte || '#2c1e16';
  const kHex = boyaObj.serit || boyaObj.susleme || '#e5ba4c';
  const tHex = boyaObj.susleme || boyaObj.serit || '#383d46';
  const gMinL = typeof boyaObj.siyahMinL === 'number' ? Math.min(0.10, boyaObj.siyahMinL) : 0.045;
  const dMinL = typeof boyaObj.siyahMinL === 'number' ? Math.min(0.11, boyaObj.siyahMinL + 0.01) : 0.055;
  const anahtar = `${url}:${srcMat.uuid}:${bitis}:${gHex}:${dHex}:${kHex}:${tHex}:${gMinL}:${segPbr ? 1 : 0}:${hasVc ? 1 : 0}`;
  let dortlu = GLB_MAT_CACHE.get(anahtar);
  if (dortlu) return dortlu;

  const rGov = bitis === 'lake' ? .42 : bitis === 'zirhli' ? .46 : .70;
  const mGov = bitis === 'zirhli' ? .26 : bitis === 'lake' ? .10 : .04;
  const lumaOf = hx => {
    if (typeof hx !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hx)) return 0.5;
    return (parseInt(hx.slice(1, 3), 16) * .299 + parseInt(hx.slice(3, 5), 16) * .587 + parseInt(hx.slice(5, 7), 16) * .114) / 255;
  };
  const metalCalib = (hx, bazM, bazR) => {
    const l = lumaOf(hx);
    return l < 0.22
      ? { m: Math.min(.28, bazM * .52), r: Math.max(.40, bazR + .08) }
      : { m: bazM, r: bazR };
  };
  const kPbr = metalCalib(kHex, bitis === 'zirhli' ? .62 : bitis === 'lake' ? .52 : .34, bitis === 'lake' ? .30 : bitis === 'zirhli' ? .34 : .48);
  const tPbr = metalCalib(tHex, bitis === 'zirhli' ? .64 : bitis === 'lake' ? .54 : .38, bitis === 'lake' ? .32 : bitis === 'zirhli' ? .34 : .46);

  const tabanYap = (renkHex, minL, boost, r, m, slotPbr = null) => {
    const mat = srcMat.clone();
    if (slotPbr) {
      mat.map = slotPbr.map;
      mat.normalMap = slotPbr.normalMap;
      mat.normalScale = slotPbr.normalScale;
      mat.roughnessMap = slotPbr.roughnessMap;
    } else if (detayTex) {
      mat.map = detayTex;
    }
    if (hasVc) mat.vertexColors = true;
    mat.color = glbRenkKalibre(renkHex, minL, boost);
    mat.roughness = slotPbr ? Math.min(1, r * 1.15) : r;
    mat.metalness = m;
    mat.emissive = new THREE.Color(0x000000);
    mat.emissiveIntensity = 0;
    mat.needsUpdate = true;
    return mat;
  };
  dortlu = [
    tabanYap(gHex, gMinL, 1.0, rGov, mGov, segPbr ? glbSegPbrSetAl(0) : null),
    tabanYap(dHex, dMinL, 1.0, Math.min(.86, rGov + .16), .03, segPbr ? glbSegPbrSetAl(1) : null),
    tabanYap(kHex, 0.045, 1.02, kPbr.r, kPbr.m, segPbr ? glbSegPbrSetAl(2) : null),
    tabanYap(tHex, 0.045, 1.02, tPbr.r, tPbr.m, segPbr ? glbSegPbrSetAl(3) : null)
  ];
  // Bellek tavanı: çok sık renk sürüklerken önbellek şişmesin
  if (GLB_MAT_CACHE.size > 48) {
    const ilkKey = GLB_MAT_CACHE.keys().next().value;
    const eski = GLB_MAT_CACHE.get(ilkKey);
    eski?.forEach(x => {
      if (x !== srcMat) {
        for (const k of GLB_NORMAL_KAYIT) if (k.mat === x) GLB_NORMAL_KAYIT.delete(k);
        x.dispose();
      }
    });
    GLB_MAT_CACHE.delete(ilkKey);
  }
  GLB_MAT_CACHE.set(anahtar, dortlu);
  return dortlu;
}

export function glbBoyaUygula(govdeGrup, boyaObj) {
  if (!govdeGrup) return;
  const url = govdeGrup.userData?.glbKaynakUrl;
  if (!url) return;
  const ozelMi = !!(boyaObj && boyaObj.id === 'elit_ozel');
  const temaId = govdeGrup.userData?.glbTema || 'orijinal';
  const hedefBoya = ozelMi ? boyaObj : (GLB_TEMA_BOYALAR[temaId] || null);
  govdeGrup.traverse(o => {
    if (!o.isMesh || !o.geometry) return;
    const meta = GLB_MESH_META.get(o.geometry.uuid);
    if (!meta) return;
    const ham = govdeGrup.userData.sharkTon ? sharkGovdeTonu(meta.srcMat, govdeGrup.userData.sharkTon) : meta.srcMat;
    const dortlu = hedefBoya
      ? glbUcMateryalAl(url, meta.srcMat, meta.detayTex, hedefBoya, meta.segPbr, meta.hasVc, meta.normalTex)
      : [ham, ham, ham, ham];
    o.material = (typeof o.userData?.segGrup === 'number') ? dortlu[o.userData.segGrup] : [dortlu[0], dortlu[1], dortlu[2]];
  });
  if (govdeGrup.userData.sisPalet) sisTon(govdeGrup);
}

export function glbSahneAl(url) {
  let p = GLB_GOVDE_CACHE.get(url);
  if (!p) {
    p = hazirlikIzle('model', new Promise((resolve, reject) => {
      GLB_LOADER.load(url, gltf => {
        const kok = gltf.scene || gltf.scenes?.[0];
        if (!kok) return reject(new Error('GLB sahnesi boş'));
        glbUcGrubaAyir(kok);
        GLB_PROTO_SENKRON.set(url, kok);
        resolve(kok);
      }, undefined, reject);
    }));
    GLB_GOVDE_CACHE.set(url, p);
  }
  return p;
}

function glbPrototipiTak(govdeGrup, proto, glbOpt) {
  const { url, hedefBoy = 21.5, donmeY = 0, suY = -0.35, kaymaX = 0, enOlcek = 1, yukOlcek = 1, tema = 'orijinal', boya = null } = glbOpt;
  // Önceki GLB sarmalayıcı varsa temizle
  for (let i = govdeGrup.children.length - 1; i >= 0; i--) {
    if (govdeGrup.children[i].userData?.glbModel) govdeGrup.remove(govdeGrup.children[i]);
  }
  const m = proto.clone(true);
  const sar = new THREE.Group();
  sar.userData.glbModel = true;
  m.rotation.y = (donmeY * Math.PI) / 180;
  m.updateMatrixWorld(true);
  const b1 = new THREE.Box3().setFromObject(m);
  const sz = b1.getSize(new THREE.Vector3());
  const c1 = b1.getCenter(new THREE.Vector3());
  const olcek = hedefBoy / Math.max(0.01, sz.x);
  m.scale.set(olcek, olcek * yukOlcek, olcek * enOlcek);
  m.position.set(-c1.x * olcek + kaymaX, suY - b1.min.y * olcek * yukOlcek, -c1.z * olcek * enOlcek);
  sar.add(m);
  m.updateMatrix();
  govdeGrup.userData.namlular = glbNamlulari(url, m.matrix);

  const gercekBoy = sz.x * olcek;
  const gercekYariEn = (sz.z * olcek * enOlcek) * 0.5;
  const gercekYuk = sz.y * olcek * yukOlcek;
  const glbBoyC = +(gercekBoy / 16.2).toFixed(3);
  const glbEnC = +(gercekYariEn / 2.52).toFixed(3);
  const glbTopY = +(suY + gercekYuk * 0.44).toFixed(2);
  const glbPruvaX = +(gercekBoy * 0.43 + kaymaX).toFixed(2);
  govdeGrup.userData.glbKaynakUrl = url;
  govdeGrup.userData.glbTema = tema;
  govdeGrup.userData.boyC = glbBoyC;
  govdeGrup.userData.enC = glbEnC;
  govdeGrup.userData.topY = glbTopY;
  govdeGrup.userData.pruvaX = glbPruvaX;
  if (govdeGrup.parent) {
    govdeGrup.parent.userData.boyC = glbBoyC;
    govdeGrup.parent.userData.enC = glbEnC;
    govdeGrup.parent.userData.topY = glbTopY;
    govdeGrup.parent.userData.pruvaX = glbPruvaX;
  }

  // Gizli kalan prosedürel yedek gövde parçalarını sahne grafından ve VRAM'den kaldır (GLB prototipine dokunulmaz)
  for (let i = govdeGrup.children.length - 1; i >= 0; i--) {
    const ch = govdeGrup.children[i];
    if (ch.userData?.glbModel) continue;
    ch.traverse(o => {
      if (o.isMesh && o.geometry && o.userData?.birlesikGeo && !o.userData?.glbPaylasimli) o.geometry.dispose();
    });
    govdeGrup.remove(ch);
  }
  govdeGrup.add(sar);
  govdeGrup.userData.sisPalet = glbOpt.duzelt || null;
  if (glbOpt.duzelt) sisDuzelt(govdeGrup, sar, m, glbOpt.duzelt);
  if (glbOpt.shark) govdeGrup.userData.namlular = sharkGovdeTak(sar, glbOpt.shark, glbOpt.ton, glbOpt.boyut);
  govdeGrup.userData.sharkTon = glbOpt.ton || null;
  glbBoyaUygula(govdeGrup, boya || (govdeGrup === aktifAnaGlb ? aktifAnaBoya : null));
}

// Sis Hayaleti: aynı GLB model, yerinde düzeltilir (küçük toplar tıraşlanır, 6+6 ağır top ve temiz güverte eklenir)
const SIS_GEO = new Map(), SIS_MAT = new Map();
function sisDuzelt(govdeGrup, sar, m, palet) {
  sar.updateWorldMatrix(true, true);
  const yerel = sar.matrixWorld.clone().invert(); // tıraş gövdeye göre yapılır: gemi o an denizin neresinde olursa olsun aynı sonuç
  m.traverse(o => {
    if (!o.isMesh) return;
    let g = SIS_GEO.get(o.geometry.uuid);
    if (!g) { g = sisTirasla(o.geometry, yerel.clone().multiply(o.matrixWorld)); SIS_GEO.set(o.geometry.uuid, g); if (GLB_MESH_META.has(o.geometry.uuid)) GLB_MESH_META.set(g.uuid, GLB_MESH_META.get(o.geometry.uuid)); }
    o.geometry = g; o.userData.glbPaylasimli = true;
  });
  const { grup, uclar } = sisHayaletiTakim(), sag = uclar.map(u => [...u]).sort((a, c) => a[0] - c[0]);
  sar.add(grup); sar.scale.z = SIS_EN; // gövde, güverte ve toplar birlikte incelir: iki yan simetrik, hatlar aynı kalır
  sag.forEach(u => { u[2] *= SIS_EN; });
  govdeGrup.userData.namlular = { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: govdeGrup.userData.namlular?.pruva || [10.9, 2.4, 0] };
}
// Palet tonu yalnız eski modelin malzemesine uygulanır (boyama her yeniden giydirişte buradan geçer)
function sisTon(govdeGrup) {
  const id = govdeGrup.userData.sisPalet, ton = SIS_TON;
  if (!id) return;
  const boyali = x => { const k = x.uuid + ':' + id; let y = SIS_MAT.get(k); if (!y) { y = x.clone(); y.onBeforeCompile = x.onBeforeCompile; y.customProgramCacheKey = x.customProgramCacheKey; y.color.multiply(new THREE.Color(...ton)); SIS_MAT.set(k, y); SIS_MAT.set(y.uuid + ':' + id, y); } return y; };
  govdeGrup.traverse(o => { if (o.isMesh && GLB_MESH_META.has(o.geometry.uuid)) o.material = Array.isArray(o.material) ? o.material.map(boyali) : boyali(o.material); });
}

export function glbGovdeYerlestir(govdeGrup, glbOpt) {
  if (!glbOpt || !glbOpt.url) return;
  const { url } = glbOpt;
  const hedefImza = `${url}:${glbOpt.tema || 'orijinal'}`;
  govdeGrup.userData.glbUrl = hedefImza;
  govdeGrup.userData.glbKaynakUrl = url;
  govdeGrup.userData.glbTema = glbOpt.tema || 'orijinal';
  const hazir = GLB_PROTO_SENKRON.get(url);
  if (hazir) {
    glbPrototipiTak(govdeGrup, hazir, glbOpt);
    return;
  }
  glbSahneAl(url).then(proto => {
    if (govdeGrup.userData.glbUrl !== hedefImza) return;
    glbPrototipiTak(govdeGrup, proto, glbOpt);
    if (!GLB_BILDIRILDI_URL.has(url)) {
      GLB_BILDIRILDI_URL.add(url);
      glbDinleyiciler.forEach(fn => { try { fn(url); } catch {} });
    }
  }).catch(err => {
    console.warn('GLB gövde yüklenemedi, kod gövde kullanılıyor:', url, err);
  });
}

// Otomatik yelken görseli keşfi: URL haritası anında hazır, piksel decode işlemi yalnız kullanılan yelkenler için talep anında yapılır (~50-70 MB RAM tasarrufu)!
const otoGorseller = import.meta.glob('../assets/yelkenler/*.{webp,png,jpg,jpeg}', { eager: true, import: 'default' });
export const YELKEN_GORSEL_URL = {};
const YELKEN_IMG = {};
const YELKEN_YUKLE_SOZ = {};
const tekilYukleDinleyiciler = new Set();

for (const [yol, url] of Object.entries(otoGorseller)) {
  const id = yol.split('/').pop().replace(/\.[^.]+$/, '');
  YELKEN_GORSEL_URL[id] = url;
}

export function yelkenYuklendiDinle(fn) {
  tekilYukleDinleyiciler.add(fn);
  return () => tekilYukleDinleyiciler.delete(fn);
}

export function yelkenGorselHazirTek(id) {
  if (!id || !YELKEN_GORSEL_URL[id]) return Promise.resolve(null);
  const mevcut = YELKEN_IMG[id];
  if (mevcut && mevcut.complete && mevcut.naturalWidth > 0) return Promise.resolve(mevcut);
  if (YELKEN_YUKLE_SOZ[id]) return YELKEN_YUKLE_SOZ[id];
  return (YELKEN_YUKLE_SOZ[id] = new Promise(resolve => {
    const img = mevcut || new Image();
    YELKEN_IMG[id] = img;
    let tamam = false;
    const bitir = () => {
      if (tamam) return;
      tamam = true;
      delete YELKEN_YUKLE_SOZ[id];
      if (img.naturalWidth > 0) tekilYukleDinleyiciler.forEach(fn => { try { fn(id); } catch {} });
      resolve(img.naturalWidth > 0 ? img : null);
    };
    img.onload = bitir;
    img.onerror = bitir;
    if (!img.src) img.src = YELKEN_GORSEL_URL[id];
  }));
}

function yelkenImgTalepEt(id) {
  if (!id) return null;
  const img = YELKEN_IMG[id];
  if (img && img.complete && img.naturalWidth > 0) return img;
  if (YELKEN_GORSEL_URL[id]) yelkenGorselHazirTek(id);
  return null;
}

// Geriye dönük atölye/önizleme uyumluluğu: çağrılırsa tüm yelkenleri yükleyip bitince bildirir (ana oyun bunun yerine yelkenGorselHazirTek kullanır)
export function yelkenGorselleriHazir(fn) {
  Promise.all(Object.keys(YELKEN_GORSEL_URL).map(yelkenGorselHazirTek)).then(() => { try { fn?.(); } catch {} });
}
// Sürükle-bırak / anında yüklenen özel yelken görselini 0.01 sn'de Float motoruna bağlar!
export function ozelYelkenGorseliKaydet(id, img, url) {
  YELKEN_IMG[id] = img;
  YELKEN_GORSEL_URL[id] = url;
}

// Kodla çizilen fırkateyn: gri çelik gövde, altın lumbozlar, üç direk, kare yelkenler, mahmuzlu pruva.
export const guverteY = x => 1.6 + .3 * (x / 8) ** 2;

const kahveYan = doku(1024, 256, g => {
  g.fillStyle = '#6e3a19'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 11) { g.fillStyle = y % 22 ? 'rgba(0,0,0,.2)' : 'rgba(255,200,140,.07)'; g.fillRect(0, y, 1024, 2); }
  g.fillStyle = '#e0a922'; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 56, 1024, 8); g.fillRect(0, 122, 1024, 7);
  for (let x = 40; x < 1000; x += 74) { g.fillStyle = '#e0a922'; g.fillRect(x, 76, 26, 26); g.fillStyle = '#17110c'; g.fillRect(x + 5, 81, 16, 16); }
  g.fillStyle = '#331a0b'; g.fillRect(0, 185, 1024, 71);
});
// ---- kaplamalar: başlangıç klasik kahverengi ahşap gemi + 8 seçkin gövde renk paleti ----
export const KAPLAMALAR = [
  { ad: 'Klasik Meşe', govde: '#6a3c1d', guverte: '#54321a', serit: '#946a38', susleme: '#b88b4a', direk: '#362112', yelken: '#dfd5be', amblem: '#4a3520', amblem2: '#6b4d2e' }
];
export const GOVDE_PALETLERI = [
  { id: 'abanoz_altin',   ad: 'Abanoz & Altın',    bitis: 'lake',    govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' },
  { id: 'koyu_maun',      ad: 'Koyu Maun',         bitis: 'lake',    govde: '#4d1f14', guverte: '#5a361e', serit: '#dfa842', susleme: '#f2c868', direk: '#26110b' },
  { id: 'katran_bakir',   ad: 'Katran & Bakır',    bitis: 'eskitme', govde: '#231c18', guverte: '#3a2c21', serit: '#c97848', susleme: '#df9462', direk: '#171210' },
  { id: 'zumrut_sultan',  ad: 'Zümrüt Donanma',    bitis: 'lake',    govde: '#123e33', guverte: '#4a321e', serit: '#e2b952', susleme: '#f4d272', direk: '#1e160f' },
  { id: 'kuzey_celigi',   ad: 'Fırtına Çeliği',    bitis: 'zirhli',  govde: '#1e2c3b', guverte: '#343c46', serit: '#b8cad8', susleme: '#dce8f2', direk: '#141b24' },
  { id: 'kizil_ejder',    ad: 'Kızıl Lake',        bitis: 'lake',    govde: '#661618', guverte: '#4d2a18', serit: '#eab844', susleme: '#fad168', direk: '#280e0c' },
  { id: 'fildisi_safir',  ad: 'Fildişi & Safir',   bitis: 'lake',    govde: '#d8ccb4', guverte: '#684729', serit: '#224c80', susleme: '#e5bc54', direk: '#3d2817' },
  { id: 'elit_beyaz',     ad: 'Elit İnci Beyazı',  bitis: 'lake',    govde: '#eceae4', guverte: '#a8875e', serit: '#e5ba4c', susleme: '#fff0a8', direk: '#d8d2c5' },
  { id: 'obsidyen_kor',   ad: 'Obsidyen & Kor',    bitis: 'zirhli',  govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d' }
];
export const govdeDokusu = k => doku(1024, 256, g => {
  const bitis = k.bitis || 'eskitme';
  // Zengin derinlikli gövde gradyanı (düz tek renk yerine üstten alta doğal ışık geçişi)
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, k.govde);
  bg.addColorStop(0.48, k.govde);
  bg.addColorStop(1, '#120c08');
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);

  // Kalas katmanları: her tahta şeridine hafif ton farkı + doğal ahşap damar çizgisi
  for (let y = 0; y < 256; y += 10) {
    const idx = Math.floor(y / 10);
    g.fillStyle = idx % 2 === 0 ? 'rgba(255,235,205,.055)' : 'rgba(0,0,0,.09)';
    g.fillRect(0, y, 1024, 8);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 1024, 1.8);
    g.fillStyle = bitis === 'lake' ? 'rgba(255,245,220,.14)' : 'rgba(255,235,200,.065)';
    g.fillRect(0, y + 2, 1024, 1);
  }
  // Organik damar lifleri ve dikey kalas ek yerleri + perçin noktaları
  for (let i = 0; i < 180; i++) {
    const rx = (i * 197) % 1024, ry = ((i * 53) % 24) * 10;
    g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(rx, ry, 2, 10);
    if (bitis === 'zirhli') {
      g.fillStyle = 'rgba(215,230,245,.24)'; g.fillRect(rx + 4, ry + 4, 2.5, 2.5);
    }
  }
  // Üst borda oymalı pirinç/altın şeritleri (kabartmalı ışık + alt gölge)
  g.fillStyle = k.serit; g.fillRect(0, 0, 1024, 9);
  g.fillStyle = 'rgba(255,250,230,.36)'; g.fillRect(0, 1, 1024, 2);
  g.fillStyle = 'rgba(0,0,0,.46)'; g.fillRect(0, 9, 1024, 2.5);
  g.fillStyle = k.serit; g.fillRect(0, 18, 1024, 4.5);
  g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(0, 22.5, 1024, 2);
  g.fillStyle = k.serit; g.fillRect(0, 96, 1024, 6.5);
  g.fillStyle = 'rgba(255,248,220,.28)'; g.fillRect(0, 96, 1024, 1.5);
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, 102.5, 1024, 2.5);

  // Su hattı altı doğal tuzlu/katranlı gölge geçişi (sert kesik yerine yumuşak derinlik)
  const altG = g.createLinearGradient(0, 106, 0, 256);
  altG.addColorStop(0, 'rgba(0,0,0,.38)');
  altG.addColorStop(0.55, 'rgba(0,0,0,.58)');
  altG.addColorStop(1, 'rgba(0,0,0,.74)');
  g.fillStyle = altG; g.fillRect(0, 106, 1024, 150);
});
// Ön üçgen flok / arka randa yelkenleri için yüksek çözünürlüklü 1024×1024 dokuma keten + çapraz dikiş + halat kenar dokusu!
const flokDokusu = (renk = '#dfd5be', f = 0) => {
  const t = doku(1024, 1024, g => {
    g.save();
    g.scale(2, 2);
    g.fillStyle = renk; g.fillRect(0, 0, 512, 512);
    // İnce dokuma keten şeritleri ve çapraz flok panel dikişleri
    for (let x = 0; x < 512; x += 36) {
      g.fillStyle = (x / 36) % 2 ? 'rgba(0,0,0,.048)' : 'rgba(255,255,255,.045)';
      g.fillRect(x, 0, 36, 512);
      g.fillStyle = 'rgba(42,28,16,.20)'; g.fillRect(x, 0, 2, 512);
      // Mikro dikiş izleri
      g.fillStyle = 'rgba(255,248,230,.12)';
      for (let y = 6; y < 512; y += 14) g.fillRect(x + 2, y, 1.5, 6);
    }
    // Kumaş lif dokusu (1024×1024 yüksek çözünürlük)
    for (let i = 0; i < 1600; i++) {
      const rx = (i * 131 + 17) % 512, ry = (i * 257 + 29) % 512;
      g.fillStyle = i % 2 ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.04)';
      g.fillRect(rx, ry, 2 + (i % 4), 1);
    }
    // Yumuşak rüzgâr şişkinliği ışık-gölge gradyanı
    const rg = g.createRadialGradient(220, 230, 40, 256, 256, 360);
    rg.addColorStop(0, f < .15 ? 'rgba(255,252,238,.20)' : 'rgba(255,248,230,.08)');
    rg.addColorStop(0.65, 'rgba(0,0,0,0)');
    rg.addColorStop(1, `rgba(28,18,10,${.24 + f * .32})`);
    g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
    // Float yıpranmasına göre kenar tuzu, dikişli yama ve barut isi
    if (f >= .42) {
      const yamaSayi = f >= .80 ? 3 : f >= .60 ? 2 : 1;
      const yamalar = [[165, 290, 74, 58], [260, 185, 64, 52], [115, 380, 68, 54]];
      for (let i = 0; i < yamaSayi; i++) {
        const [yx, yy, yw, yh] = yamalar[i];
        g.fillStyle = 'rgba(92,66,42,.56)'; g.fillRect(yx, yy, yw, yh);
        g.strokeStyle = 'rgba(34,20,10,.7)'; g.lineWidth = 2.5; g.setLineDash([5, 4]);
        g.strokeRect(yx + 3, yy + 3, yw - 6, yh - 6); g.setLineDash([]);
      }
    }
    if (f >= .65) {
      const isG = g.createRadialGradient(170, 350, 12, 170, 350, 130);
      isG.addColorStop(0, `rgba(18,12,8,${.35 + (f - .65) * .6})`);
      isG.addColorStop(1, 'rgba(18,12,8,0)');
      g.fillStyle = isG; g.fillRect(0, 0, 512, 512);
    }
    // Kenar halatı (bolt-rope) çerçevesi
    g.strokeStyle = f < .12 ? 'rgba(218,176,82,.65)' : 'rgba(54,38,24,.58)';
    g.lineWidth = 10; g.strokeRect(5, 5, 502, 502);
    g.restore();
  });
  t.wrapS = THREE.RepeatWrapping; // Sis Hayaleti'nin arka yelkeni dokunun ikinci turunu okur (gozFlokDokusu)
  t.anisotropy = 8;
  return t;
};
// baklava içinde göz: tepedeki sancağın mührü
const muhur = (g, x, y, k) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round';
  const bak = (a, b) => { g.beginPath(); g.moveTo(0, -b); g.lineTo(a, 0); g.lineTo(0, b); g.lineTo(-a, 0); g.closePath(); };
  bak(62, 84); g.fillStyle = 'rgba(8,10,14,.75)'; g.fill(); g.strokeStyle = sisYelkenTon('muhur'); g.lineWidth = 6; g.stroke(); bak(49, 68); g.strokeStyle = 'rgba(214,226,240,.75)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#dbe3ee'; g.beginPath(); g.ellipse(0, 0, 34, 21, 0, 0, 6.283); g.fill(); g.fillStyle = '#3f7fa8'; g.beginPath(); g.arc(0, 0, 17, 0, 6.283); g.fill(); g.fillStyle = '#05070a'; g.beginPath(); g.arc(0, 0, 8, 0, 6.283); g.fill(); g.restore();
};
// Göz sancağının çapraz yelkeni (Sis Hayaleti): dokuma kumaş, çapraz paneller, altın bordür, gümüş göz mührü.
// Sol yarı üçgene göre çizilir: ön kenar üstte (0,0)-(512,0), iskota köşesi (256,512). Sağ yarı geniş arka yelkenindir (u 1-2).
const gozFlokDokusu = (f = 0) => {
  const t = doku(2048, 1024, g => {
    g.save(); g.beginPath(); g.rect(0, 0, 1024, 1024); g.clip();
    g.scale(2, 2);
    g.fillStyle = '#171a22'; g.fillRect(0, 0, 512, 512);
    const K = [256, 512], ic = (n, c) => { for (let i = 0; i < n; i++) c(i); };
    // iskotadan ön kenara açılan paneller (öndeki yelkenin çapraz akışı), aralarında çift dikiş
    ic(10, i => { const a = i * 51.2; g.fillStyle = i % 2 ? '#232833' : '#14171e'; g.beginPath(); g.moveTo(...K); g.quadraticCurveTo(a * .55 + 100, 230, a, 0); g.lineTo(a + 51.2, 0); g.quadraticCurveTo((a + 51.2) * .55 + 100, 230, ...K); g.fill(); });
    // dokuma: ince çapraz iplik
    g.lineWidth = 1; for (const [y, c] of [[1, 'rgba(160,180,215,.085)'], [-1, 'rgba(0,0,0,.22)']]) { g.strokeStyle = c; g.beginPath(); for (let x = -512; x < 1024; x += 5) { g.moveTo(x, 0); g.lineTo(x + y * 512, 512); } g.stroke(); }
    ic(9, i => { const a = (i + 1) * 51.2, yol = () => { g.beginPath(); g.moveTo(...K); g.quadraticCurveTo(a * .55 + 100, 230, a, 0); g.stroke(); }; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; yol(); g.strokeStyle = sisYelkenTon('dikis', .6); g.lineWidth = 1.4; g.setLineDash([7, 5]); yol(); g.setLineDash([]); });
    // göz akının soğuk ışığı
    const rg = g.createRadialGradient(256, 160, 10, 256, 170, 230); rg.addColorStop(0, 'rgba(120,160,215,.26)'); rg.addColorStop(1, 'rgba(120,160,215,0)'); g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
    muhur(g, 256, 168, 1);
    // bordür üç kenarı da izler; köşelerde takviye yaması
    const uc = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0); g.lineTo(256, 512); g.closePath(); };
    g.lineJoin = 'miter'; for (const [w, c] of [[44, 'rgba(6,8,12,.55)'], [30, 'rgba(206,218,234,.5)'], [26, '#10131a'], [18, sisYelkenTon('serit')], [6, sisYelkenTon('parlak')]]) { uc(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    g.restore();
    // geniş arka yelken: aynı kumaş, dört kenarı izleyen bordür. Yelken dar ve uzun olduğundan W x 512 birimde çizilip yarıya yayılır
    const W = 162; g.save(); g.beginPath(); g.rect(1024, 0, 1024, 1024); g.clip(); g.translate(1024, 0); g.scale(1024 / W, 2);
    g.fillStyle = '#171a22'; g.fillRect(0, 0, W, 512);
    const D = [W, 512], yel = i => [0, 640 - i * 80]; // iskotadan direğe açılan paneller
    ic(11, i => { const p = yel(i), q = yel(i + 1); g.fillStyle = i % 2 ? '#232833' : '#14171e'; g.beginPath(); g.moveTo(...D); g.quadraticCurveTo(W * .62, (512 + (p[1] - 512) * .62), ...p); g.lineTo(...q); g.quadraticCurveTo(W * .62, (512 + (q[1] - 512) * .62), ...D); g.fill(); });
    g.lineWidth = .7; for (const [y, c] of [[1, 'rgba(160,180,215,.085)'], [-1, 'rgba(0,0,0,.22)']]) { g.strokeStyle = c; g.beginPath(); for (let x = -512; x < 700; x += 4) { g.moveTo(x, 0); g.lineTo(x + y * 512, 512); } g.stroke(); }
    ic(11, i => { const p = yel(i), yol = () => { g.beginPath(); g.moveTo(...D); g.quadraticCurveTo(W * .62, (512 + (p[1] - 512) * .62), ...p); g.stroke(); }; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2; yol(); g.strokeStyle = sisYelkenTon('dikis', .6); g.lineWidth = 1; g.setLineDash([5, 4]); yol(); g.setLineDash([]); });
    const rk = g.createRadialGradient(W / 2, 200, 8, W / 2, 210, 190); rk.addColorStop(0, 'rgba(120,160,215,.26)'); rk.addColorStop(1, 'rgba(120,160,215,0)'); g.fillStyle = rk; g.fillRect(0, 0, W, 512);
    muhur(g, W / 2, 196, .82);
    g.lineJoin = 'miter'; for (const [w, c] of [[30, 'rgba(6,8,12,.55)'], [20, 'rgba(206,218,234,.5)'], [17, '#10131a'], [12, sisYelkenTon('serit')], [4, sisYelkenTon('parlak')]]) { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(0, 0, W, 512); }
    g.restore();
    if (f >= .2) { g.fillStyle = `rgba(120,96,66,${Math.min(.5, f * .5)})`; g.fillRect(0, 0, 2048, 1024); }
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(.5, 1); // u 0-1 üçgen, 1-2 arka yelken
  t.anisotropy = 8; return t;
};
// Yelken dokusu: 1024×1024 kumaş şeritleri, dikiş izleri, kenar halatı ve pusula yıldızı amblemi.
const yelkenDokusu = k => {
  const t = doku(1024, 1024, g => {
    g.save();
    g.scale(2, 2);
    g.fillStyle = k.yelken; g.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 40) { g.fillStyle = (x / 40) % 2 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.04)'; g.fillRect(x, 0, 40, 512); g.fillStyle = 'rgba(60,45,30,.16)'; g.fillRect(x, 0, 2, 512); }
    for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.035)'; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1); }
    const kenar = g.createRadialGradient(256, 230, 120, 256, 256, 380); kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, 'rgba(40,30,20,.32)'); g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);
    const alt = g.createLinearGradient(0, 380, 0, 512); alt.addColorStop(0, 'rgba(0,0,0,0)'); alt.addColorStop(1, 'rgba(60,45,30,.2)'); g.fillStyle = alt; g.fillRect(0, 380, 512, 132);
    g.fillStyle = 'rgba(70,55,40,.5)'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 504, 512, 8); g.fillRect(0, 0, 6, 512); g.fillRect(506, 0, 6, 512);
    for (let x = 20; x < 500; x += 26) { g.fillStyle = 'rgba(60,45,30,.45)'; g.fillRect(x, 34, 3, 10); }
    g.save(); g.translate(256, 270); g.globalAlpha = .9;
    g.strokeStyle = k.amblem; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
    const yildiz = (r1, r2, n, renk, don) => { g.fillStyle = renk; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    yildiz(152, 30, 4, k.amblem, -Math.PI / 2); yildiz(88, 22, 4, k.amblem2, -Math.PI / 4);
    g.fillStyle = k.yelken; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
    g.restore();
    g.restore();
  });
  t.anisotropy = 8;
  return t;
};
export const guverteDokusu = (renk = '#4c3828') => doku(512, 256, g => {
  g.fillStyle = renk; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = (y / 16) % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.045)';
    g.fillRect(0, y, 512, 14);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 85; i++) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(Math.random() * 512, Math.floor(Math.random() * 16) * 16, 2, 16); }
});
const guverte = guverteDokusu('#4c3828');
guverte.anisotropy = 8;
const anaGovdeBaslangic = govdeDokusu(KAPLAMALAR[0]);
anaGovdeBaslangic.anisotropy = 8;

// Uzak oyuncular ve NPC gemileri için yerel boyamadan izole, her zaman HD anizotropik meşe gövde & güverte!
const hdMeseGovdeDoku = govdeDokusu(KAPLAMALAR[0]);
hdMeseGovdeDoku.anisotropy = 8;
const hdMeseGuverteDoku = guverteDokusu(KAPLAMALAR[0].guverte);
hdMeseGuverteDoku.anisotropy = 8;
export const HD_MESE_GOVDE = new THREE.MeshStandardMaterial({ map: hdMeseGovdeDoku, roughness: .55, metalness: .1 });
export const HD_MESE_GUVERTE = new THREE.MeshStandardMaterial({ map: hdMeseGuverteDoku, roughness: .88 });

// 3D Merdiven Halatları (Ratlines) & Örgü Yaka Halatı: gerçekçi direk tırmanma ağı + 0 FPS kaybı (tek draw call!)
const merdivenCiz = (ip, basamak, kutuk, halka, ince = false) => { // ince: 3 halat, seyrek ve ince basamak, küçük bogata
  const t = doku(256, 512, g => {
    g.clearRect(0, 0, 256, 512);
    // 5 dikey ana çarmıh halatı (en üstte daralan trapez perspektif + hafif gölge)
    const sutun = ince ? [22, 128, 234] : [22, 74, 128, 182, 234], adim = ince ? 30 : 22, bk = ince ? 3.4 : 5, dg = ince ? 6 : 8, kr = ince ? 5 : 10;
    for (const x of sutun) {
      g.fillStyle = 'rgba(22,15,9,.92)';
      g.fillRect(x - 4, 0, 8, 512);
      g.fillStyle = ip;
      g.fillRect(x - 2, 0, 3, 512);
    }
    // Yatay basamak ipleri (ratlines) — denizcilerin tırmandığı gerçek düğümlü halat merdiven!
    for (let y = 14; y < 504; y += adim) {
      g.fillStyle = 'rgba(26,18,11,.88)';
      g.fillRect(18, y - bk / 2, 220, bk);
      g.fillStyle = basamak;
      g.fillRect(20, y - 1.5, 216, 2);
      // Düğüm noktaları
      for (const x of sutun) {
        g.fillStyle = 'rgba(18,12,7,.95)';
        g.fillRect(x - 5, y - dg / 2, 10, dg);
      }
    }
    // Alt bogata (deadeye) pirinç-ahşap bağlantı kütükleri
    for (const x of sutun) {
      g.fillStyle = kutuk;
      g.beginPath(); g.ellipse(x, 498, 10, kr, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = halka; g.lineWidth = 2.5; g.stroke();
    }
  });
  t.anisotropy = 8;
  return t;
};
const merdivenHalatDokusu = merdivenCiz('rgba(130,96,58,.62)', 'rgba(156,118,74,.58)', '#3b2412', '#c89b44');

// Bayrak dokusu: antik altın şerit çerçeveli koyu savaş sancağı!
const bayrakCiz = (serit, parlak, amblem) => {
  const t = doku(256, 128, g => {
    const bg = g.createLinearGradient(0, 0, 256, 128);
    bg.addColorStop(0, '#181412');
    bg.addColorStop(0.55, '#251c16');
    bg.addColorStop(1, '#120f0d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
    // Üst ve alt altın sırma bordür
    g.fillStyle = serit;
    g.fillRect(0, 6, 256, 8);
    g.fillRect(0, 114, 256, 8);
    g.fillStyle = parlak;
    g.fillRect(0, 7, 256, 2);
    // Orta altın amblem çizgisi
    g.fillStyle = amblem;
    g.beginPath(); g.moveTo(42, 64); g.lineTo(68, 42); g.lineTo(94, 64); g.lineTo(68, 86); g.closePath(); g.fill();
    g.fillStyle = '#181412';
    g.beginPath(); g.arc(68, 64, 9, 0, Math.PI * 2); g.fill();
  });
  t.anisotropy = 8;
  return t;
};
const bayrakDokusu = bayrakCiz('#e0b044', 'rgba(255,244,196,.45)', 'rgba(224,176,68,.85)');

export const M = {
  yan: new THREE.MeshStandardMaterial({ map: anaGovdeBaslangic, roughness: .55, metalness: .1 }),
  kahveYan: new THREE.MeshStandardMaterial({ map: kahveYan, roughness: .6, metalness: .05 }),
  guverte: new THREE.MeshStandardMaterial({ map: guverte, roughness: .88 }),
  koyu: new THREE.MeshStandardMaterial({ color: 0x2a160a, roughness: .9 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }),
  altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }),
  kahve: new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: .75 }),
  halat: new THREE.MeshStandardMaterial({ color: 0x6e5334, roughness: .92 }),
  merdiven: new THREE.MeshStandardMaterial({ map: merdivenHalatDokusu, transparent: true, alphaTest: .32, roughness: .88, side: THREE.DoubleSide }),
  yelken: new THREE.MeshStandardMaterial({ map: yelkenDokusu(KAPLAMALAR[0]), roughness: .82, side: THREE.DoubleSide, alphaTest: .42 }),
  yelkenDuz: new THREE.MeshStandardMaterial({ map: flokDokusu(KAPLAMALAR[0].yelken, 0), color: 0xffffff, roughness: .82, side: THREE.DoubleSide }),
  demir: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .45, metalness: .6 }),
  delik: new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 1 }),
  celik: new THREE.MeshStandardMaterial({ color: 0x3b4249, roughness: .55, metalness: .25 })
};
sharkHazirla(M, () => glbDinleyiciler.forEach(fn => { try { fn('shark-kumas'); } catch {} }));
_yelkenKumasBagla(M.yelken, 0, false);
_yelkenKumasBagla(M.yelkenDuz, 0, true);

// Sis Hayaleti'nin direk donanımı kendi malzemesini giyer (M.* bütün gemilerle ortaktır). Renkler SIS_RENK'ten gelir.
let sisArma = null;
export function sisArmaBoya() {
  if (!sisArma) return;
  const a = sisArma, d = new THREE.Color(SIS_RENK.donanim), kat = (m, k) => m.color.copy(d).multiplyScalar(k);
  a.kahve.color.set(SIS_RENK.guverte); kat(a.altin, 1); kat(a.siyah, .2); kat(a.halat, .7); kat(a.merdiven, 1); kat(a.ip, .3);
  a.fener.color.copy(d).lerp(new THREE.Color(1, 1, 1), .5); a.fener.emissive.copy(d);
  if (a.bayrakRenk !== SIS_RENK.yelken) { a.bayrakRenk = SIS_RENK.yelken; a.bayrak.map?.dispose(); a.bayrak.map = bayrakCiz(sisYelkenTon('serit'), sisYelkenTon('parlak', .6), sisYelkenTon('serit', .85)); }
}
function sisArmaGiydir(grup, fenerMat) {
  if (!sisArma) {
    const gibi = (m, ek) => { const y = m.clone(); Object.assign(y, ek); return y; };
    sisArma = { kahve: gibi(M.kahve), altin: gibi(M.altin, { metalness: .55, roughness: .35 }), siyah: gibi(M.siyah), halat: gibi(M.halat), merdiven: gibi(M.merdiven, { map: merdivenCiz('rgba(205,205,205,.75)', 'rgba(225,225,225,.7)', '#3a3a3a', '#ffffff', true) }),
      fener: fenerMat.clone(), ip: new THREE.LineBasicMaterial(), bayrak: new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .62, metalness: .12 }), bayrakRenk: null };
    sisArmaBoya();
  }
  const es = new Map([[fenerMat, sisArma.fener], ...['kahve', 'altin', 'siyah', 'halat', 'merdiven'].map(k => [M[k], sisArma[k]])]);
  grup.traverse(o => { if (o.isLineSegments) o.material = sisArma.ip; else if (o.userData.bayrak) { o.material = sisArma.bayrak; o.userData.bayrakSabit = true; } else if (o.isMesh && es.has(o.material)) o.material = es.get(o.material); });
}

function yelkenGeo(wt, wb, h, sekil = 'duz', kanatYon = 0, netKenar = false) {
  // AAA 16×16 yüksek çözünürlüklü rüzgâr kumaşı: yumuşak kavis, seren altı büzgü ve köşe gerginlik kıvrımları!
  const g = new THREE.PlaneGeometry(1, 1, 16, 16), p = g.attributes.position, base = [];
  if (netKenar) { // ağ çizgisi tam bordürün iç kenarından geçer: altın şerit üçgenlerde zikzak yapmaz
    const uv = g.attributes.uv, B = 9 / 512, yer = t => t < .5 / 16 ? 0 : t > 15.5 / 16 ? 1 : B + (t * 16 - 1) / 14 * (1 - 2 * B);
    for (let i = 0; i < p.count; i++) { const u = yer(p.getX(i) + .5), v = yer(p.getY(i) + .5); p.setXY(i, u - .5, v - .5); uv.setXY(i, u, v); }
  }
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), vv = p.getY(i) + .5; // u: -0.5..0.5, vv: 0 (alt) .. 1 (üst)
    const kenar = Math.abs(u) * 2; // 0 merkez .. 1 dış uç
    let wd = wb + (wt - wb) * vv;
    let y = -(1 - vv) * h;
    // Doğal rüzgâr karnı: üst-ortada daha dolgun, seren bağlarında hafif kumaş dalgası, alt köşelerde çapraz gergi!
    const anaSisme = Math.pow(Math.sin(Math.PI * (u + .5)), .76) * (.38 + .92 * Math.sin(Math.PI * Math.pow(1 - vv * .82, .92)));
    const büzgu = Math.sin(u * Math.PI * 10) * .045 * Math.pow(vv, 2.2) * (1 - kenar * .4);
    const koseGergi = Math.sin((kenar - (1 - vv)) * Math.PI * 3.0) * .038 * (1 - vv) * kenar;
    let bulge = (anaSisme + büzgu + koseGergi) * 1.16;

    if (sekil === 'kemer') {
      // Ejder / Korsan kemeri: alt etek ortadan derin kemerli kalkar, yan uçlar sivri sarkar, üst uçlar hilal gibi yukarı kıvrılır
      wd *= (1 + .16 * Math.pow(kenar, 1.4) * (1 - vv * .4));
      y += (1 - vv) * Math.cos(u * Math.PI) * h * .26 + vv * Math.pow(kenar, 1.8) * h * .11;
      bulge *= 1.15;
    } else if (sekil === 'kirlancic') {
      // Kırlangıç Çatalı (V-Kuyruk): alt kenarda dramatik keskin V oyuğu, yan uçlar uzun kılıç gibi sarkar!
      wd *= (1 + .14 * (1 - vv));
      const vOyuk = (1 - vv) * Math.pow(1 - kenar, 1.35) * h * .38;
      y += vOyuk + vv * Math.pow(kenar, 2) * h * .07;
      bulge *= 1.18;
    } else if (sekil === 'yelpaze') {
      // Doğu / Asya Junk Yelpazesi: dışa doğru zarifçe yuvarlanan yelpaze kavis + hafif kıvrık üst köşeler
      const yay = Math.sin(vv * Math.PI);
      wd *= (.86 + .28 * yay);
      y += vv * Math.pow(kenar, 1.6) * h * .14 - (1 - vv) * (1 - kenar) * h * .08;
      bulge *= 1.08;
    } else if (sekil === 'kalkan') {
      // Kraliyet Sancağı / Kalkan: alt kenar ortadan aşağı sivri kalkan ucu gibi iner, armayı taçlandırır!
      wd *= (1 - .26 * Math.pow(1 - vv, 1.45));
      y -= (1 - vv) * Math.pow(1 - kenar, 1.2) * h * .24;
      bulge *= 1.12;
    } else if (sekil === 'kanat') {
      // Yan hız kanadı (studding sail): dışa doğru zarifçe daralan kavisli yan yelken
      const dis = kanatYon >= 0 ? (u + .5) : (.5 - u);
      y += dis * (1 - vv) * h * .18;
      bulge *= (.85 + .3 * Math.sin(Math.PI * dis));
    } else if (sekil === 'latin') {
      // Dev Akdeniz Latin yelkeni: eğik uzun seren boyunca yükselen keskin, şişkin yelken!
      const tU = u + .5;
      const tepeY = (tU - .5) * h * .85;
      const altY = -h * (1 - tU * .38) + Math.sin(tU * Math.PI) * h * .12;
      y = altY + vv * (tepeY - altY);
      bulge *= 1.25;
    } else if (sekil === 'kuzgun') {
      // Kuzgun / Kartal Kanadı: üst köşeler yırtıcı kanat gibi dışa-yukarı açılır, alt etek 3'lü tüy kemerlidir!
      wd *= (1 + .26 * Math.pow(kenar, 1.25) * (.45 + .55 * vv));
      const tuyOyuk = (1 - vv) * Math.abs(Math.sin(u * Math.PI * 3)) * h * .17;
      y += vv * Math.pow(kenar, 1.65) * h * .24 + (1 - vv) * Math.pow(kenar, 1.5) * h * .10 - tuyOyuk;
      bulge *= 1.20;
    } else if (sekil === 'yarasa') {
      // Hayalet Yarasa Kanadı: 3 sivri uçlu derin oyuklu korsan kanat yelkeni!
      wd *= (1 + .22 * Math.pow(kenar, 1.2) * (1 - vv * .3));
      const oyuk = (1 - vv) * (1 - Math.abs(Math.cos(u * Math.PI * 2))) * h * .34;
      y += oyuk + vv * Math.pow(kenar, 1.8) * h * .16;
      bulge *= 1.22;
    } else if (sekil === 'tac') {
      // İmparator Tacı / Hanedan Sancağı: geniş üst seren, ince bel ve 3 sivri uçlu kraliyet eteği!
      const bel = 1 - .14 * Math.sin(vv * Math.PI);
      wd *= bel * (1.06 - .12 * (1 - vv));
      const ucUclu = (1 - vv) * Math.pow(Math.cos(u * Math.PI * 1.5), 2) * h * .24;
      y -= ucUclu;
      y += vv * Math.pow(kenar, 2) * h * .09;
      bulge *= 1.14;
    } else if (sekil === 'hilal_kesim') {
      // Kızıl Hilal: ortadan derin ay kavisi açılır, iki dış boynuz zarifçe öne-aşağı sarkar!
      wd *= (1.06 + .18 * Math.pow(kenar, 1.4));
      y += (1 - vv) * Math.pow(Math.cos(u * Math.PI), 1.4) * h * .40 - (1 - vv) * Math.pow(kenar, 1.8) * h * .14;
      y += vv * Math.pow(kenar, 1.7) * h * .14;
      bulge *= 1.24;
    } else if (sekil === 'viking') {
      // Kuzey Kalkanı (Drakkar): geniş omuzlu, ağır ve derin karınlı şişkin kuzey yelkeni!
      wd *= (1.14 + .12 * Math.sin(vv * Math.PI));
      y -= (1 - vv) * Math.cos(u * Math.PI) * h * .06;
      bulge *= 1.38;
    }
    base.push([u * wd, y, bulge]);
    p.setXYZ(i, 0, y, u * wd);
  }
  g.userData.base = base; return g;
}

// 20 Özgün, Yüksek Kaliteli 3D Gemi Gövdesi (Kenar titremesi olmadan net siluet, gerçekçi ahşap/metal paleti)
export const GOVDE_TIPLERI = [
  { id: 'klasik_mese',     ad: '1 · Klasik Meşe Fırkateyn',  sinif: 'Dengeli Savaş',  boyC: 1.00, enC: 1.00, kicYuk: 1.30, basYuk: 0.55, gagaTip: 'kavis',  ciftSira: false, kicBalkon: false, kalkanBorda: false, bakirKarina: false, boya: { govde: '#6a3c1d', guverte: '#54321a', serit: '#c89b44', susleme: '#dfb258', direk: '#362112' } },
  { id: 'akdeniz_kadirga', ad: '2 · Akdeniz Kadırgası',      sinif: 'Hızlı Mahmuz',   boyC: 1.18, enC: 0.86, kicYuk: 0.72, basYuk: 0.30, gagaTip: 'mahmuz', ciftSira: false, kicBalkon: false, kalkanBorda: false, bakirKarina: false, boya: { govde: '#5c2418', guverte: '#4b2a19', serit: '#d8a43e', susleme: '#e6b856', direk: '#2c170d' } },
  { id: 'kraliyet_kalyonu',ad: '3 · Kraliyet Kalyonu',       sinif: 'Yüksek Kasara',  boyC: 1.08, enC: 1.08, kicYuk: 1.92, basYuk: 0.75, gagaTip: 'uzun',   ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#3a2214', guverte: '#4a311e', serit: '#e2b74a', susleme: '#f2ca62', direk: '#24140a' } },
  { id: 'korsan_cevik',    ad: '4 · Karayip Korsan Şalopası',sinif: 'Katranlı Çevik', boyC: 0.92, enC: 0.92, kicYuk: 0.95, basYuk: 0.45, gagaTip: 'mahmuz', ciftSira: false, kicBalkon: false, kalkanBorda: false, bakirKarina: false, boya: { govde: '#231d19', guverte: '#352920', serit: '#8f754a', susleme: '#a88c5c', direk: '#181310' } },
  { id: 'osmanli_cektiri', ad: '5 · Osmanlı Çektirmesi',     sinif: 'Zümrüt-Altın',   boyC: 1.14, enC: 0.92, kicYuk: 1.25, basYuk: 0.50, gagaTip: 'uzun',   ciftSira: false, kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#184034', guverte: '#4c321d', serit: '#e0b852', susleme: '#f0ca68', direk: '#26180e' } },
  { id: 'kuzey_drakkar',   ad: '6 · Kuzey Savaş Teknesi',    sinif: 'Kalkan Bordalı', boyC: 1.12, enC: 0.90, kicYuk: 0.85, basYuk: 0.88, gagaTip: 'ejder',  ciftSira: false, kicBalkon: false, kalkanBorda: true,  bakirKarina: false, boya: { govde: '#3e2d20', guverte: '#4e3927', serit: '#b4bcc4', susleme: '#cfd6dc', direk: '#2a1d13' } },
  { id: 'dogu_cunk',       ad: '7 · Doğu Ejder Cunku',       sinif: 'Kızıl Lake',     boyC: 1.18, enC: 1.10, kicYuk: 1.85, basYuk: 0.72, gagaTip: 'ejder',  ciftSira: false, kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#6e1918', guverte: '#542c1a', serit: '#e8b642', susleme: '#f5cc60', direk: '#2e100d' } },
  { id: 'armada_zirhli',   ad: '8 · İspanyol Armada Zırhlısı',sinif: 'Çift Top Güverte',boyC: 1.12, enC: 1.12, kicYuk: 2.05, basYuk: 0.92, gagaTip: 'kalkan', ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#4a2614', guverte: '#5c381f', serit: '#d49a38', susleme: '#e6b24c', direk: '#2a150b' } },
  { id: 'venedik_ticaret', ad: '9 · Venedik Ticaret Kalyonu',sinif: 'Geniş Ambar',    boyC: 1.04, enC: 1.14, kicYuk: 1.55, basYuk: 0.65, gagaTip: 'kavis',  ciftSira: false, kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#7a4826', guverte: '#684426', serit: '#e8d4a2', susleme: '#e6be64', direk: '#3e2412' } },
  { id: 'firtina_avcisi',  ad: '10 · Fırtına Avcısı Korvet', sinif: 'Lacivert Çelik', boyC: 1.10, enC: 0.88, kicYuk: 0.95, basYuk: 0.42, gagaTip: 'mahmuz', ciftSira: false, kicBalkon: false, kalkanBorda: false, bakirKarina: false, boya: { govde: '#1c2b3d', guverte: '#343c46', serit: '#c4d2de', susleme: '#dce6f0', direk: '#121a24' } },
  { id: 'altin_amiral',    ad: '11 · Altın Sancak Amiral',   sinif: 'Abanoz & Altın', boyC: 1.24, enC: 1.06, kicYuk: 1.95, basYuk: 0.78, gagaTip: 'uzun',   ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#131519', guverte: '#242220', serit: '#e5b949', susleme: '#f7d16c', direk: '#0e1014' } },
  { id: 'bakir_karina',    ad: '12 · Bakır Zırhlı Fırkateyn',sinif: 'Bakır Karina',   boyC: 1.08, enC: 1.02, kicYuk: 1.40, basYuk: 0.60, gagaTip: 'kalkan', ciftSira: true,  kicBalkon: false, kalkanBorda: false, bakirKarina: true,  boya: { govde: '#5a2e1c', guverte: '#4a2e1d', serit: '#cf8250', susleme: '#e29864', direk: '#2c180f' } },
  { id: 'sis_hayaleti',    ad: '13 · Sis Hayaleti Kalyon',   sinif: 'Gümüşi Meşe',    boyC: 1.14, enC: 0.98, kicYuk: 1.68, basYuk: 0.68, gagaTip: 'uzun',   ciftSira: false, kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#4a5256', guverte: '#3b4246', serit: '#aeb8be', susleme: '#c8d2d8', direk: '#2a3034' } },
  { id: 'kizil_barbaros',  ad: '14 · Kızıl Barbaros',        sinif: 'Bordo Savaşçı',  boyC: 1.16, enC: 0.98, kicYuk: 1.48, basYuk: 0.58, gagaTip: 'mahmuz', ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#59151a', guverte: '#3c2118', serit: '#dca940', susleme: '#eec05a', direk: '#220b0d' } },
  { id: 'liman_muhafizi',  ad: '15 · İmparatorluk Muhafızı', sinif: 'Fildişi & Lacivert', boyC: 1.12, enC: 1.06, kicYuk: 1.72, basYuk: 0.72, gagaTip: 'kavis', ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#1b2c44', guverte: '#543c24', serit: '#ede0be', susleme: '#e5be62', direk: '#1c2430' } },
  { id: 'volkan_dovme',    ad: '16 · Obsidyen Dövme Zırhlı', sinif: 'Yanık Meşe',     boyC: 1.10, enC: 1.08, kicYuk: 1.50, basYuk: 0.74, gagaTip: 'kalkan', ciftSira: true,  kicBalkon: false, kalkanBorda: false, bakirKarina: true,  boya: { govde: '#181414', guverte: '#241c1a', serit: '#c86032', susleme: '#e07a48', direk: '#110e0e' } },
  { id: 'zumrut_kesif',    ad: '17 · Zümrüt Keşif Brigantini',sinif: 'Hızlı Keşif',   boyC: 1.04, enC: 0.88, kicYuk: 1.02, basYuk: 0.44, gagaTip: 'uzun',   ciftSira: false, kicBalkon: false, kalkanBorda: false, bakirKarina: false, boya: { govde: '#1b4738', guverte: '#4a3622', serit: '#d4b468', susleme: '#e6c87c', direk: '#1a2822' } },
  { id: 'altin_hilal',     ad: '18 · Altın Hilal Sancaktarı',sinif: 'Saray Ahşabı',   boyC: 1.20, enC: 1.04, kicYuk: 1.78, basYuk: 0.66, gagaTip: 'ejder',  ciftSira: true,  kicBalkon: true,  kalkanBorda: false, bakirKarina: false, boya: { govde: '#82562a', guverte: '#664322', serit: '#f0ca64', susleme: '#ffe082', direk: '#3d2612' } },
  { id: 'demir_kiran',     ad: '19 · Demirkıran Ağır Kalyon',sinif: 'Çelik Mahmuz',   boyC: 1.15, enC: 1.12, kicYuk: 1.62, basYuk: 0.84, gagaTip: 'mahmuz', ciftSira: true,  kicBalkon: false, kalkanBorda: true,  bakirKarina: true,  boya: { govde: '#2c241e', guverte: '#3e3228', serit: '#9ca8b4', susleme: '#bcc8d4', direk: '#1a1512' } },
  { id: 'okyanus_hukumdari',ad: '20 · Okyanus Hükümdarı (1. Sınıf)', sinif: '3 Katlı Başyapıt', boyC: 1.28, enC: 1.14, kicYuk: 2.18, basYuk: 0.94, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: true, boya: { govde: '#161412', guverte: '#422c1a', serit: '#ecc254', susleme: '#ffe07a', direk: '#14100d' } },
  { id: 'pirate_storm',     ad: '21 · Pirate Storm Zırhlı Amiral', sinif: 'İri Çift Top · Zırhlı Pruva', boyC: 1.26, enC: 1.16, kicYuk: 2.65, basYuk: 1.45, gagaTip: 'altin_ejder', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, iriTop: true, boya: { govde: '#1c2026', guverte: '#2b2824', serit: '#e8b944', susleme: '#ffd45e', direk: '#13161b' } },
  { id: 'elit_uzun_3d',     ad: '22 · ★ Elit Uzun Amiral (3D GLB)', sinif: '3 Materyal · 4.5k Üçgen', boyC: 1.22, enC: 1.08, kicYuk: 1.45, basYuk: 0.65, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d' }, glbGovde: { url: '/modeller3d/elit_uzun_amiral.glb', hedefBoy: 24.2, donmeY: 90, suY: -1.68, kaymaX: 0.15, enOlcek: 0.92, yukOlcek: 0.96, tema: 'orijinal' } },
  { id: 'elit_tek_kalip_3d',ad: '23 · ★ Klasik Elit Tek Kalıp (3D Tripo)', sinif: '3 Materyal · 3.8k Üçgen', boyC: 1.18, enC: 1.08, kicYuk: 1.50, basYuk: 0.74, gagaTip: 'kalkan', ciftSira: true, kicBalkon: false, kalkanBorda: false, bakirKarina: true, boya: { govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d' }, glbGovde: { url: '/modeller3d/elit_tek_kalip.glb', hedefBoy: 23.6, donmeY: 90, suY: -1.45, kaymaX: 0.15, enOlcek: 0.92, yukOlcek: 0.96, tema: 'orijinal' } },
  { id: 'kuzgun_amiral_3d', ad: '24 · ★ Kuzgun Amiral (3D Tripo Quad)', sinif: '3 Materyal · 9.5k Üçgen · Akıllı Ağ', boyC: 1.26, enC: 1.12, kicYuk: 1.85, basYuk: 0.72, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/kuzgun_amiral.glb', hedefBoy: 29.2, donmeY: 0, suY: -2.42, kaymaX: 1.00, enOlcek: 1.16, yukOlcek: 0.94, tema: 'orijinal' }, arma: { guverteY: 2.45, bordaZ: 3.05, direkKaymaX: 0.75, direkYayilim: 1.12, pruvaBasX: 11.4, pruvaBasY: 3.35, kicX: -12.6, kicY: 4.8, randaAltEk: 1.2 } },
  { id: 'kartal_amiral_3d', ad: '25 · ★ Kartal Kafa Gemisi (3D Tripo Quad)', sinif: '3 Materyal · 8.8k Üçgen · Dev Kartal Pruva', boyC: 1.22, enC: 1.14, kicYuk: 1.95, basYuk: 0.78, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/kartal_amiral.glb', hedefBoy: 28.4, donmeY: 0, suY: -2.95, kaymaX: 1.15, enOlcek: 0.96, yukOlcek: 0.78, tema: 'orijinal' }, arma: { guverteY: 2.25, bordaZ: 2.85, direkKaymaX: 0.65, direkYayilim: 1.10, pruvaBasX: 11.2, pruvaBasY: 2.85, kicX: -12.2, kicY: 4.6, randaAltEk: 1.1 } },
  { id: 'kartal_amiral_3x', ad: '26 · ★ Kartal Kafa (2.1× Heroic Kafa)', sinif: '3 Materyal · 8.8k Üçgen · 2.1× Heroic Pruva', boyC: 1.22, enC: 1.14, kicYuk: 1.95, basYuk: 0.78, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/kartal_amiral_3x.glb', hedefBoy: 32.4, donmeY: 0, suY: -2.95, kaymaX: 3.15, enOlcek: 0.96, yukOlcek: 0.78, tema: 'orijinal' }, arma: { guverteY: 2.25, bordaZ: 2.85, direkKaymaX: 0.65, direkYayilim: 1.10, pruvaBasX: 13.8, pruvaBasY: 3.65, civAci: 0.44, kicX: -12.2, kicY: 4.6, randaAltEk: 1.1 } },
  { id: 'elit_uzun_pruva_3d', ad: '27 · ★ Elit Uzun Pruva (3D Tripo Quad)', sinif: '3 Materyal · 8.9k Üçgen · Uzun Mızrak Pruva', boyC: 1.26, enC: 1.08, kicYuk: 1.90, basYuk: 0.85, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/elit_uzun_pruva.glb', hedefBoy: 29.2, donmeY: 0, suY: -2.75, kaymaX: 1.30, enOlcek: 0.98, yukOlcek: 0.80, tema: 'orijinal' }, arma: { guverteY: 2.35, bordaZ: 3.15, direkKaymaX: 0.85, direkYayilim: 1.12, pruvaBasX: 11.8, pruvaBasY: 3.35, kicX: -12.4, kicY: 5.0, randaAltEk: 1.2 } },
  { id: 'dev_top_kalyon_1_3d', ad: '28 · ★ Dev Top Kalyon I (3D Tripo Quad)', sinif: '3 Materyal · 9.6k Üçgen · Ağır Dev Top', boyC: 1.22, enC: 1.14, kicYuk: 1.85, basYuk: 0.72, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/dev_top_kalyon_1.glb', hedefBoy: 28.6, donmeY: 0, suY: -2.45, kaymaX: 0.80, enOlcek: 0.88, yukOlcek: 0.86, tema: 'orijinal' }, arma: { guverteY: 2.40, bordaZ: 3.65, direkKaymaX: 0.60, direkYayilim: 1.10, pruvaBasX: 11.2, pruvaBasY: 3.20, kicX: -12.5, kicY: 4.6, randaAltEk: 1.1 } },
  { id: 'dev_top_firkateyn_2_3d', ad: '29 · ★ Dev Top Fırkateyn II (3D Tripo Quad)', sinif: '3 Materyal · 9.4k Üçgen · Uzun Pruva & Top', boyC: 1.24, enC: 1.08, kicYuk: 1.75, basYuk: 0.70, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/dev_top_firkateyn_2.glb', hedefBoy: 29.0, donmeY: 0, suY: -2.25, kaymaX: 1.15, enOlcek: 0.92, yukOlcek: 0.92, tema: 'orijinal' }, arma: { guverteY: 2.15, bordaZ: 3.45, direkKaymaX: 0.75, direkYayilim: 1.12, pruvaBasX: 11.5, pruvaBasY: 2.95, kicX: -12.4, kicY: 4.5, randaAltEk: 1.0 } },
  { id: 'dev_top_avci_3_3d', ad: '30 · ★ Dev Top Avcı III (3D Tripo Quad)', sinif: '3 Materyal · 8.8k Üçgen · İnce Avcı Gövde', boyC: 1.26, enC: 1.04, kicYuk: 1.70, basYuk: 0.68, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/dev_top_avci_3.glb', hedefBoy: 29.2, donmeY: 0, suY: -2.35, kaymaX: 1.15, enOlcek: 0.94, yukOlcek: 0.90, tema: 'orijinal' }, arma: { guverteY: 1.95, bordaZ: 3.20, direkKaymaX: 0.75, direkYayilim: 1.12, pruvaBasX: 11.4, pruvaBasY: 2.55, kicX: -12.5, kicY: 4.5, randaAltEk: 1.0 } },
  { id: 'dev_top_amiral_4_3d', ad: '31 · ★ Dev Top Amiral IV (3D Tripo Quad)', sinif: '3 Materyal · 9.3k Üçgen · Çelik Top Bataryası', boyC: 1.26, enC: 1.06, kicYuk: 1.80, basYuk: 0.76, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/dev_top_amiral_4.glb', hedefBoy: 29.6, donmeY: 0, suY: -2.35, kaymaX: 1.25, enOlcek: 0.94, yukOlcek: 0.90, tema: 'orijinal' }, arma: { guverteY: 2.65, bordaZ: 3.20, direkKaymaX: 0.85, direkYayilim: 1.12, pruvaBasX: 12.0, pruvaBasY: 3.65, kicX: -12.6, kicY: 4.6, randaAltEk: 1.2 } },
  { id: 'dev_top_sancak_5_3d', ad: '32 · ★ Dev Top Sancak V (3D Tripo Quad)', sinif: '3 Materyal · 8.4k Üçgen · Altın Sancak Gövde', boyC: 1.28, enC: 1.12, kicYuk: 1.95, basYuk: 0.78, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/dev_top_sancak_5.glb', hedefBoy: 29.8, donmeY: 0, suY: -2.65, kaymaX: 1.15, enOlcek: 0.90, yukOlcek: 0.82, tema: 'orijinal' }, arma: { guverteY: 2.25, bordaZ: 3.35, direkKaymaX: 0.80, direkYayilim: 1.14, pruvaBasX: 11.8, pruvaBasY: 2.85, kicX: -12.8, kicY: 5.0, randaAltEk: 1.2 } },
  { id: 'altin_melek_3d', ad: '33 · ★ Altın Melek Amiral (3D Tripo Quad)', sinif: '3 Materyal · 9.3k Üçgen · Kanatlı Melek Pruva', boyC: 1.24, enC: 1.08, kicYuk: 1.88, basYuk: 0.82, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' }, glbGovde: { url: '/modeller3d/altin_melek_amiral.glb', hedefBoy: 30.0, donmeY: 0, suY: -1.90, kaymaX: 1.50, enOlcek: 1.06, yukOlcek: 0.90, tema: 'orijinal' }, arma: { guverteY: 1.65, bordaZ: 3.10, direkKaymaX: 0.45, direkYayilim: 1.08, pruvaBasX: 11.4, pruvaBasY: 3.45, civAci: 0.46, kicX: -12.8, kicY: 4.35, randaAltEk: 1.1 } },
  { id: 'tripo_segment_3d', ad: '34 · ★ Tripo Segment (3 Parça · Toplar + Hatlar)', sinif: '3 Gerçek Materyal · 8.7k Üçgen · Gövde/Güverte/Top', boyC: 1.24, enC: 1.08, kicYuk: 1.80, basYuk: 0.78, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#1b2029', guverte: '#5a3d24', serit: '#e5ba4c', susleme: '#e5ba4c', direk: '#111216' }, glbGovde: { url: '/modeller3d/tripo_segment.glb', hedefBoy: 29.2, donmeY: 0, suY: -2.25, kaymaX: 1.05, enOlcek: 1.00, yukOlcek: 0.90, tema: 'segment_varsayilan', segmentli: true }, arma: { guverteY: 2.30, bordaZ: 3.10, direkKaymaX: 0.65, direkYayilim: 1.10, pruvaBasX: 11.4, pruvaBasY: 3.15, kicX: -12.4, kicY: 4.55, randaAltEk: 1.1 } },
  { id: 'yeni_nesil_2_3d', ad: '35 · ★ Yeni Nesil 2 (3 Parça · Saf Toplar)', sinif: '3 Gerçek Materyal · 8.7k Üçgen · Birleşik Toplar', boyC: 1.24, enC: 1.08, kicYuk: 1.80, basYuk: 0.78, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#1b2029', guverte: '#5a3d24', serit: '#e5ba4c', susleme: '#e5ba4c', direk: '#111216' }, glbGovde: { url: '/modeller3d/yeni_nesil_2.glb', hedefBoy: 29.2, donmeY: 0, suY: -2.25, kaymaX: 1.05, enOlcek: 1.00, yukOlcek: 0.90, tema: 'segment_varsayilan', segmentli: true }, arma: { guverteY: 2.30, bordaZ: 3.10, direkKaymaX: 0.65, direkYayilim: 1.10, pruvaBasX: 11.4, pruvaBasY: 3.15, kicX: -12.4, kicY: 4.55, randaAltEk: 1.1 } },
  { id: 'ejderha_sancak_3d', ad: '36 · ★ Ejderha Sancak (4 Parça · 3D AO + PBR)', sinif: '4 Parça · 8.8k Üçgen · Gövde/Güverte/Kenar+Baş/Top', boyC: 1.24, enC: 1.12, kicYuk: 2.05, basYuk: 0.90, gagaTip: 'uzun', ciftSira: true, kicBalkon: true, kalkanBorda: false, bakirKarina: false, boya: { govde: '#181c24', guverte: '#6b4a2c', serit: '#e0b44a', susleme: '#383d46', direk: '#111216' }, glbGovde: { url: '/modeller3d/ejderha_sancak.glb', hedefBoy: 28.8, donmeY: 0, suY: -2.45, kaymaX: 0.95, enOlcek: 0.88, yukOlcek: 0.82, tema: 'segment_varsayilan', segmentli: true }, arma: { guverteY: 2.55, bordaZ: 3.45, direkKaymaX: 0.25, direkYayilim: 1.04, pruvaBasX: 10.6, pruvaBasY: 3.35, kicX: -11.8, kicY: 4.85, randaAltEk: 1.1 } }
];

const govdeGenislik = (x, y, uC = 1, enC = 1) => {
  const t = x / (8 * uC), yy = Math.min(1, Math.max(0, (y + 1.6) / 3.2));
  let w = t > .15 ? Math.cos((t - .15) / .85 * Math.PI / 2) * .94 + .06 : 1; if (t < -.8) w *= 1 - (-.8 - t) * .7;
  return 2.5 * enC * w * (.42 + .58 * Math.pow(yy, .6));
};

// 1) SABİT GÖVDE (20 özgün gövde tipi + sıfır Z-fighting / sıfır kenar titremesi!)
export function gemiGovdeYap(uzunlukC = 1, govdeTipId = null) {
  const gt = typeof govdeTipId === 'string'
    ? (GOVDE_TIPLERI.find(g => g.id === govdeTipId) || GOVDE_TIPLERI[0])
    : (govdeTipId && typeof govdeTipId === 'object' ? govdeTipId : null);
  const uC = Math.max(.85, Math.min(1.35, gt ? gt.boyC : (uzunlukC || 1)));
  const enC = gt ? gt.enC : 1;
  const kicYuk = gt ? gt.kicYuk : 1.3;
  const basYuk = gt ? gt.basYuk : 0.55;
  const gagaTip = gt ? gt.gagaTip : 'kavis';
  const ciftSira = gt ? !!gt.ciftSira : false;
  const kicBalkon = gt ? !!gt.kicBalkon : false;
  const kalkanBorda = gt ? !!gt.kalkanBorda : false;
  const bakirKarina = gt ? !!gt.bakirKarina : false;
  const iriTop = gt ? !!gt.iriTop : false;

  const gy = x => 1.6 + .3 * (x / (8 * uC)) ** 2;
  const grup = new THREE.Group();
  grup.userData.boyC = uC;
  grup.userData.enC = enC;
  // Kodla çizilen gövdenin namlu uçları (GLB takılınca onun ölçülmüş namluları geçerli olur)
  const namlular = grup.userData.namlular = { sag: [], sol: [], pruva: [7.6 * uC, gy(7.6 * uC) + basYuk + .3, 0] };
  const namluEkle = (x, y, s, out) => (s > 0 ? namlular.sag : namlular.sol).push([x, y, s * (govdeGenislik(x, y, uC, enC) + out)]);
  const mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; grup.add(o); return o; };
  const HG = new THREE.BoxGeometry(16 * uC, 3.2, 5 * enC, 40, 10, 12), hp = HG.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const t = x / (8 * uC), yy = Math.min(1, Math.max(0, (y + 1.6) / 3.2));
    let w = t > .15 ? Math.cos((t - .15) / .85 * Math.PI / 2) * .94 + .06 : 1; if (t < -.8) w *= 1 - (-.8 - t) * .7; w *= .42 + .58 * Math.pow(yy, .6);
    if (yy > .99) { y += .3 * t * t; if (t < -.55) y += kicYuk; if (t > .62) y += basYuk; }
    if (yy < .01) { if (t > .4) y += (t - .4) * 2.4; if (t < -.7) y += (-.7 - t) * 1.6; }
    hp.setXYZ(i, x, y, z * w);
  }
  HG.computeVertexNormals();
  // Sıfır Z-fighting: ana gövdeyi hafif polygonOffset ile geriye al → şeritler/lumbozlar asla titremez!
  M.yan.polygonOffset = true; M.yan.polygonOffsetFactor = 1; M.yan.polygonOffsetUnits = 1;
  M.guverte.polygonOffset = true; M.guverte.polygonOffsetFactor = 1; M.guverte.polygonOffsetUnits = 1;
  const govde = new THREE.Mesh(HG, [M.yan, M.yan, M.guverte, M.koyu, M.yan, M.yan]); govde.castShadow = govde.receiveShadow = true; govde.userData.govde = true; grup.add(govde);

  // Güverte kapakları ve kasara bölmesi
  mk(new THREE.BoxGeometry(1.8 * uC, .36, 1.6 * enC), M.kahve, 1.8 * uC, gy(1.8 * uC) + .18, 0);
  mk(new THREE.BoxGeometry(1.4 * uC, .36, 1.4 * enC), M.kahve, -1.6 * uC, gy(-1.6 * uC) + .18, 0);
  mk(new THREE.BoxGeometry(.28, Math.max(1.0, kicYuk), 3.6 * enC), M.altin, -4.35 * uC, gy(-4.4 * uC) + kicYuk * .46, 0);

  // Kıç kaptan kamarası balkon çıkıntısı (ağır kalyon/amiral gövdelerinde)
  if (kicBalkon) {
    mk(new THREE.BoxGeometry(.85, .72, 3.1 * enC), M.kahve, -7.75 * uC, gy(-7.5 * uC) + kicYuk * .72, 0);
    mk(new THREE.BoxGeometry(.95, .14, 3.35 * enC), M.altin, -7.82 * uC, gy(-7.5 * uC) + kicYuk * .72 + .40, 0);
    mk(new THREE.BoxGeometry(.95, .14, 3.35 * enC), M.altin, -7.82 * uC, gy(-7.5 * uC) + kicYuk * .72 - .38, 0);
  }

  // PIRATE STORM ZIRHLI AMİRAL ÖZEL 3D MİMARİ: Heybetli kıç kalesi + taç dikenleri + zırhlı yan top sponsonları + İRİ ÇİFT SIRA TOP NAMLULARI + Altın Ejder Pruvası!
  if (iriTop) {
    const celikTopMat = new THREE.MeshStandardMaterial({ color: 0x3a424c, roughness: .28, metalness: .82 });
    const agizMat = new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: .9 });
    const altinZirhMat = new THREE.MeshStandardMaterial({ color: 0xebb83c, roughness: .24, metalness: .78 });
    const camParlakMat = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa024, emissiveIntensity: 1.35, roughness: .18 });

    // 1) Yüksek Kıç Kalesi, Gotik Kemerli Pencere & Altın Taç Dikenleri
    mk(new THREE.BoxGeometry(3.2 * uC, 2.1, 4.4 * enC), M.koyu, -6.2 * uC, gy(-6.2 * uC) + kicYuk * .78, 0);
    mk(new THREE.BoxGeometry(3.4 * uC, .24, 4.7 * enC), altinZirhMat, -6.2 * uC, gy(-6.2 * uC) + kicYuk * .78 + 1.05, 0);
    [-1.1 * enC, 0, 1.1 * enC].forEach(wz => {
      mk(new THREE.BoxGeometry(.22, 1.15, .68), camParlakMat, -4.55 * uC, gy(-4.6 * uC) + kicYuk * .82, wz);
    });
    for (let ti = 0; ti < 5; ti++) {
      const tx = (-7.5 + ti * .65) * uC;
      [-1, 1].forEach(s => {
        const dik = mk(new THREE.ConeGeometry(.24, .92, 6), altinZirhMat, tx, gy(tx) + kicYuk + .62, s * 2.28 * enC);
        dik.rotation.z = .28;
      });
    }

    // 2) Yan Zırhlı Top Bataryası Sponsonları & İRİ, Dışa Taşan Çift Sıra Top Namluları (270m'den bile cam gibi net!)
    const namluGovdeG = new THREE.CylinderGeometry(.24, .34, 1.45, 12); namluGovdeG.rotateX(Math.PI / 2); namluGovdeG.translate(0, 0, .52);
    const namluAgizG = new THREE.TorusGeometry(.27, .075, 8, 16); namluAgizG.translate(0, 0, 1.24);
    const namluHalkaG = new THREE.TorusGeometry(.32, .06, 8, 16); namluHalkaG.translate(0, 0, .58);
    const namluDelikG = new THREE.CircleGeometry(.22, 12); namluDelikG.translate(0, 0, 1.27);
    const iriTopYap = (olcek = 1) => {
      const tg = new THREE.Group();
      const b = new THREE.Mesh(namluGovdeG, celikTopMat); b.castShadow = true;
      const a = new THREE.Mesh(namluAgizG, celikTopMat);
      const h = new THREE.Mesh(namluHalkaG, altinZirhMat);
      const d = new THREE.Mesh(namluDelikG, agizMat);
      tg.add(b, a, h, d);
      tg.scale.setScalar(olcek);
      return tg;
    };

    const yanaIri = (o, x, y, s, out = .12) => {
      const e = .05, hx = (govdeGenislik(x + e, y, uC, enC) - govdeGenislik(x - e, y, uC, enC)) / (2 * e);
      o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(-hx, s);
      o.position.set(x, y, s * (govdeGenislik(x, y, uC, enC) + out));
      grup.add(o);
    };

    [-1, 1].forEach(s => {
      // Orta yan zırhlı sponson çıkıntısı
      mk(new THREE.BoxGeometry(6.8 * uC, 1.85, .75), M.koyu, -.4 * uC, .55, s * (govdeGenislik(0, .55, uC, enC) + .12));
      mk(new THREE.BoxGeometry(7.1 * uC, .20, .86), altinZirhMat, -.4 * uC, 1.52, s * (govdeGenislik(0, 1.4, uC, enC) + .14));
      mk(new THREE.BoxGeometry(7.1 * uC, .18, .84), altinZirhMat, -.4 * uC, -.38, s * (govdeGenislik(0, -.3, uC, enC) + .12));

      // Üst sıra 5 İRİ top + Alt sıra 5 İRİ top (birebir Pirate Storm geniş borda bataryası!)
      for (let i = 0; i < 5; i++) {
        const x = (-3.0 + i * 1.32) * uC;
        yanaIri(iriTopYap(1.08), x, 1.12, s, .32); namluEkle(x, 1.12, s, 1.69);
        yanaIri(iriTopYap(1.02), x, .08, s, .28);
      }
      // Kıç kasarasında 2 ağır kıç topu
      yanaIri(iriTopYap(1.12), -5.6 * uC, 2.05, s, .24);
      yanaIri(iriTopYap(1.12), -6.8 * uC, 2.20, s, .24);
      // Ön burun tarafında 3 iri baş-kovalayıcı top
      [3.4, 4.6, 5.7].forEach(bx => {
        yanaIri(iriTopYap(.92), bx * uC, .88, s, .18);
      });
    });

    // 3) Altın Ejder / Anka Zırhlı Pruva Heykeli (tüm burnu saran heybetli altın kabartma!)
    for (let pi = 0; pi < 5; pi++) {
      const px = (6.8 + pi * .82) * uC;
      const py = .45 + pi * .42;
      const pw = (1.65 - pi * .24) * enC;
      const levha = mk(new THREE.BoxGeometry(1.15 * uC, .46, pw), altinZirhMat, px, py, 0);
      levha.rotation.z = .36;
    }
    // İleri kıvrılan çift altın ejder boynuzu / kanat zırhı
    [-1, 1].forEach(s => {
      const boynuz = new THREE.CatmullRomCurve3([
        [5.6, 1.55, s * 1.45 * enC],
        [7.4, 1.85, s * 1.05 * enC],
        [9.2, 2.15, s * .65 * enC],
        [10.8, 2.75, s * .25 * enC],
        [11.7, 3.35, s * .08 * enC]
      ].map(([x, y, z]) => new THREE.Vector3(x * uC, y, z)));
      const bm = new THREE.Mesh(new THREE.TubeGeometry(boynuz, 28, .28, 8), altinZirhMat);
      bm.castShadow = true; grup.add(bm);
      // Yan altın yele dikenleri
      for (let k = 0; k < 4; k++) {
        const yele = mk(new THREE.ConeGeometry(.24, 1.25, 6), altinZirhMat, (7.6 + k * .65) * uC, .65 + k * .48, s * (.85 - k * .14) * enC);
        yele.rotation.z = -1.15;
        yele.rotation.y = s * .35;
      }
    });
  }

  // Kıç kaptan kamarası: 3 sıcak parlayan pirinç fener
  const fenerCam = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa630, emissiveIntensity: 1.4, roughness: .2 });
  [-1.05 * enC, 0, 1.05 * enC].forEach((fz, fi) => {
    const fy0 = gy(-7.7 * uC) + kicYuk + .42 + (fi === 1 ? .28 : 0);
    mk(new THREE.CylinderGeometry(.22, .18, .48, 8), fenerCam, -7.92 * uC, fy0, fz);
    mk(new THREE.ConeGeometry(.27, .24, 8), M.altin, -7.92 * uC, fy0 + .34, fz);
  });

  // Bakır zırhlı karina şeridi (su hattı boyunca net oksitli bakır kuşağı)
  const bakirMat = bakirKarina ? new THREE.MeshStandardMaterial({ color: 0xb8683a, roughness: .38, metalness: .68 }) : null;

  // Yan süslemeler: lumbozlar, çapa, altın şeritler, küpeşte (out >= 0.08 → sıfır kenar titremesi!)
  const yanaKoy = (o, x, y, s, out) => {
    const e = .05, hx = (govdeGenislik(x + e, y, uC, enC) - govdeGenislik(x - e, y, uC, enC)) / (2 * e), hy = (govdeGenislik(x, y + e, uC, enC) - govdeGenislik(x, y - e, uC, enC)) / (2 * e);
    o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(-hx, s); o.rotation.x = Math.atan(hy); o.position.set(x, y, s * (govdeGenislik(x, y, uC, enC) + (out || 0))); grup.add(o);
  };
  const portG = new THREE.TorusGeometry(.34, .085, 8, 20), holeG = new THREE.CircleGeometry(.32, 16), barG = new THREE.CylinderGeometry(.11, .13, .6, 8); barG.rotateX(Math.PI / 2); barG.translate(0, 0, .14);
  const kalkanG = kalkanBorda ? new THREE.CylinderGeometry(.48, .48, .08, 14) : null;
  if (kalkanG) kalkanG.rotateX(Math.PI / 2);
  const topAdet = uC >= 1.15 ? 7 : uC <= .94 ? 5 : 6;
  const xBas = -4.6 * uC, xBit = 3.7 * uC;
  [-1, 1].forEach(s => {
    if (!iriTop) {
      for (let ti = 0; ti < topAdet; ti++) {
        const x = xBas + (xBit - xBas) * (ti / Math.max(1, topAdet - 1));
        const g = new THREE.Group(), r = new THREE.Mesh(portG, M.altin), h = new THREE.Mesh(holeG, M.delik), b = new THREE.Mesh(barG, M.siyah);
        h.position.z = .01; r.position.z = .025; r.castShadow = true; g.add(r, h, b); yanaKoy(g, x, .86, s, .08); namluEkle(x, .86, s, .52);
        if (ciftSira && ti > 0 && ti < topAdet - 1) {
          const g2 = new THREE.Group(), r2 = new THREE.Mesh(portG, M.altin), h2 = new THREE.Mesh(holeG, M.delik), b2 = new THREE.Mesh(barG, M.siyah);
          g2.scale.setScalar(.84); h2.position.z = .01; r2.position.z = .025; g2.add(r2, h2, b2); yanaKoy(g2, x, .06, s, .08);
        }
        if (kalkanBorda && kalkanG) {
          const km = new THREE.Mesh(kalkanG, ti % 2 === 0 ? M.altin : M.celik);
          yanaKoy(km, x, 1.56, s, .10);
        }
      }
    }
    const a = new THREE.Group(), sh = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.25, .08), M.demir), stk = new THREE.Mesh(new THREE.BoxGeometry(.75, .1, .1), M.demir), arm = new THREE.Mesh(new THREE.TorusGeometry(.36, .06, 6, 14, Math.PI), M.demir), rg = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 6, 12), M.altin);
    stk.position.y = .5; arm.rotation.z = Math.PI; arm.position.y = -.3; rg.position.y = .72;
    [-1, 1].forEach(k => { const f = new THREE.Mesh(new THREE.ConeGeometry(.1, .25, 4), M.demir); f.position.set(k * .36, -.22, 0); a.add(f); });
    a.add(sh, stk, arm, rg); a.traverse(o => { if (o.isMesh) o.castShadow = true; }); yanaKoy(a, 5.05 * uC, .78, s, .10);
    const sc = new THREE.CatmullRomCurve3([[4.3, 1.42], [5.6, 1.4], [6.6, 1.3], [7.35, 1.05], [7.7, .75], [7.5, .5], [7.2, .62]].map(([x, y]) => new THREE.Vector3(x * uC, y, s * (govdeGenislik(x * uC, y, uC, enC) + .09)))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(sc, 48, .068, 6), M.altin));
    const st2 = new THREE.CatmullRomCurve3([[-7.4, 1.3], [-6.4, 1.42], [-5.3, 1.45], [-4.7, 1.42]].map(([x, y]) => new THREE.Vector3(x * uC, y, s * (govdeGenislik(x * uC, y, uC, enC) + .09)))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(st2, 20, .068, 6), M.altin));
    const rl = []; for (let x = -4.3 * uC; x <= 4.9 * uC; x += .6) rl.push(new THREE.Vector3(x, gy(x) + .24, s * (govdeGenislik(x, 1.6, uC, enC) + .04))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rl), 40, .06, 6), M.altin));
    if (bakirMat) {
      const kb = []; for (let x = -6.8 * uC; x <= 6.8 * uC; x += .8) kb.push(new THREE.Vector3(x, -.52, s * (govdeGenislik(x, -.52, uC, enC) + .09)));
      grup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kb), 36, .16, 6), bakirMat));
    }
  });

  // 5 Özgün Pruva / Mahmuz Stili (kavis | mahmuz | uzun | kalkan | ejder)
  const gagaNoktalar = gagaTip === 'mahmuz'
    ? [[7.5, -.45], [9.2, -.28], [10.8, -.08], [11.6, .18]]
    : gagaTip === 'uzun'
      ? [[7.6, -.35], [9.1, .08], [10.4, .82], [11.2, 1.62], [10.85, 2.25]]
      : gagaTip === 'ejder'
        ? [[7.6, -.2], [8.7, .38], [9.4, 1.32], [9.65, 2.38], [9.15, 2.75]]
        : gagaTip === 'kalkan'
          ? [[7.6, -.4], [8.9, .05], [9.7, .65], [10.0, 1.35]]
          : [[7.6, -.4], [8.8, -.05], [9.7, .55], [10.15, 1.2], [9.9, 1.75]];
  const gaga = new THREE.CatmullRomCurve3(gagaNoktalar.map(([x, y]) => new THREE.Vector3(x * uC, y, 0)));
  const bk = new THREE.Mesh(new THREE.TubeGeometry(gaga, 30, gagaTip === 'mahmuz' ? .30 : .24, 8), gagaTip === 'mahmuz' ? M.demir : M.celik); bk.castShadow = true; grup.add(bk);
  [-1, 1].forEach(s => { const c = new THREE.CatmullRomCurve3(gaga.points.map(p => new THREE.Vector3(p.x, p.y, s * .23))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .062, 6), M.altin)); });
  const sonP = gagaNoktalar[gagaNoktalar.length - 1];
  if (gagaTip === 'mahmuz') {
    const ucKoni = mk(new THREE.ConeGeometry(.34, 1.35, 8), M.demir, (sonP[0] + .45) * uC, sonP[1] + .06, 0);
    ucKoni.rotation.z = -Math.PI / 2 + .12;
  } else if (gagaTip === 'kalkan') {
    mk(new THREE.BoxGeometry(.42, 1.35, 1.15 * enC), M.altin, (sonP[0] - .2) * uC, sonP[1] - .25, 0);
    mk(new THREE.SphereGeometry(.26, 10, 8), M.altin, sonP[0] * uC, sonP[1] + .15, 0);
  } else {
    mk(new THREE.SphereGeometry(.24, 10, 8), M.altin, sonP[0] * uC, sonP[1] + .06, 0);
  }
  birlestir(grup);
  return grup;
}

// 2) MODÜLER 7-GENLİ SONSUZ YELKEN DNA MOTORU (46.000+ uyumlu 3D kombinasyon — sabit gövde üstünde 2ms'de swap edilir!)
export const YELKEN_DNA_SECENEKLER = {
  direkTip: [
    { id: '1', ad: '1 Direk (Şalopa)' },
    { id: '2', ad: '2 Direk (Avcı)' },
    { id: '2egik', ad: '2 Eğik (Korsan)' },
    { id: '3', ad: '3 Direk (Kalyon)' },
    { id: '3egik', ad: '3 Eğik (Clipper)' },
    { id: '3yuksek', ad: '3 Yüksek (Sancak)' },
    { id: '4', ad: '4 Direk (Dev)' }
  ],
  kat: [
    { id: 1, ad: '1 Kat (Dev Tek)' },
    { id: 2, ad: '2 Kat (Gabya)' },
    { id: 3, ad: '3 Kat (Piramit)' }
  ],
  kesim: [
    { id: 'duz', ad: 'Klasik Kare' },
    { id: 'kuzgun', ad: 'Kuzgun Kanadı' },
    { id: 'kemer', ad: 'Ejder Kemeri' },
    { id: 'kirlancic', ad: 'Kırlangıç V' },
    { id: 'yarasa', ad: 'Hayalet Yarasa' },
    { id: 'tac', ad: 'İmparator Tacı' },
    { id: 'hilal_kesim', ad: 'Kızıl Hilal' },
    { id: 'kalkan', ad: 'Kraliyet Kalkanı' },
    { id: 'viking', ad: 'Kuzey Kalkanı' },
    { id: 'yelpaze', ad: 'Doğu Yelpaze' },
    { id: 'latin', ad: 'Akdeniz Latin' }
  ],
  yanKanat: [
    { id: 'yok', ad: 'Yok' },
    { id: 'orta', ad: '2 Yan Kanat' },
    { id: 'cift', ad: '4 Yan Kanat' },
    { id: 'ara', ad: 'Ara Yelkenler' }
  ],
  pruva: [
    { id: 'yok', ad: 'Pruva Açık (Floksuz)' },
    { id: 'flama', ad: 'Yükselen Pruva & Flama' },
    { id: 'kisa', ad: 'Kısa Yüksek Flok' },
    { id: 'hilal', ad: 'İkiz Kanat Flok' },
    { id: 'tek', ad: 'Tek Flok' },
    { id: 'cift', ad: 'Çift Flok' },
    { id: 'uclu', ad: '3\'lü Flok' },
    { id: 'burun', ad: 'Burun Yelkenli' }
  ],
  tepe: [
    { id: 'sade', ad: 'Sade' },
    { id: 'flama', ad: 'Altın Flamalar' },
    { id: 'fener', ad: 'Direk Fenerli' },
    { id: 'kartal', ad: 'Altın Kanat' },
    { id: 'ates', ad: 'Kor Alev Feneri' },
    { id: 'imparator', ad: 'İmparator Tacı' }
  ]
};

// Estetik kurallarla %100 uyumlu rastgele gemi DNA'sı + havalı sınıf adı üretir (sonsuz çeşitlilik!)
export function uyumluDnaUret(rnd = Math.random) {
  const sec = arr => arr[Math.floor(rnd() * arr.length)];
  const direkTip = sec(['2', '2egik', '3', '3egik', '3yuksek', '4']);
  const kesim = sec(['duz', 'kuzgun', 'kemer', 'kirlancic', 'yarasa', 'tac', 'hilal_kesim', 'yelpaze', 'latin', 'kalkan', 'viking']);
  // Uyum kuralları: Doğu Yelpaze, Latin & Viking 1–2 katta en heybetli durur; 4 direk 2–3 katta şahane durur!
  const kat = (kesim === 'yelpaze' || kesim === 'latin' || kesim === 'viking') ? sec([1, 2]) : direkTip === '4' ? sec([2, 3]) : sec([1, 2, 3]);
  const yanKanat = (kesim === 'latin' || kesim === 'yarasa') ? sec(['yok', 'ara']) : (direkTip === '2' || direkTip === '2egik') ? sec(['orta', 'ara', 'yok']) : sec(['yok', 'orta', 'cift', 'ara']);
  const pruva = direkTip === '4' ? sec(['kisa', 'hilal', 'cift', 'uclu', 'burun']) : sec(['yok', 'kisa', 'hilal', 'tek', 'cift', 'uclu', 'burun']);
  const tepe = sec(['flama', 'fener', 'kartal', 'ates', 'imparator', 'sade']);
  const yelkenOlcek = +(1.18 + rnd() * .34).toFixed(2);
  const kavis = +(0.95 + rnd() * .40).toFixed(2);
  const egimDeg = (direkTip === '3egik' || direkTip === '2egik') ? -Math.round(7 + rnd() * 5) : Math.round((rnd() - .65) * 8);

  const onEk = { duz: 'Kraliyet', kuzgun: 'Kuzgun', kemer: 'Ejder', kirlancic: 'Fırtına', yarasa: 'Gölge', tac: 'İmparator', hilal_kesim: 'Hilal', yelpaze: 'Doğu', latin: 'Barbaros', kalkan: 'Sancak', viking: 'Kuzey' }[kesim];
  const ortaEk = { yok: '', orta: ' Kanatlı', cift: ' Çift Kanatlı', ara: ' Rüzgâr' }[yanKanat];
  const sonEk = { '2': 'Korvet', '2egik': 'Avcı Şalopa', '3': kat === 3 ? 'Kalyon' : 'Fırkateyn', '3egik': 'Avcı Clipper', '3yuksek': 'Sancak Kalyonu', '4': 'Amiral Gemisi' }[direkTip];
  return {
    ad: `${onEk}${ortaEk} ${sonEk}`,
    direkTip, kat, kesim, yanKanat, pruva, tepe, yelkenOlcek, kavis, egimDeg
  };
}

export function yelkenArmasiYap(opt = {}) {
  const yo = opt.yelkenOlcek || 1;
  const kavisC = opt.kavis ?? 1;
  const klasikMi = !opt.direkTip && (!opt.yelkenStil || opt.yelkenStil === 'klasik') && !opt.ciftKat;
  const direkTip = opt.direkTip || (opt.yelkenStil === 'dort_direk' ? '4' : '3');
  const kat = opt.kat || (klasikMi ? 1 : opt.yelkenStil === 'amiral_piramit' ? 3 : 2);
  const kesim = opt.kesim || (opt.yelkenStil === 'ejder_kanat' ? 'kemer' : opt.yelkenStil === 'latin_korsan' ? 'latin' : 'duz');
  const yanKanat = opt.yanKanat || (opt.yelkenStil === 'amiral_piramit' ? 'orta' : opt.yelkenStil === 'ejder_kanat' ? 'ara' : 'yok');
  const pruva = opt.pruva || (klasikMi ? 'tek' : opt.yelkenStil === 'dort_direk' ? 'uclu' : opt.yelkenStil === 'ejder_kanat' ? 'burun' : 'cift');
  const tepe = opt.tepe || (klasikMi ? 'sade' : 'flama');
  const egimRad = ((opt.egimDeg ?? ((direkTip === '3egik' || direkTip === '2egik') ? -9 : 0)) * Math.PI) / 180;

  const grup = new THREE.Group();
  const mk = (geo, m, x, y, z, parent = grup) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };

  const yelkenler = [], ipler = []; let anaTepe = 0, bayrakX = .1;
  const kumas = opt.ortakKumas ? ortakKumasAl() : null; // Büyük Fırkateyn'in yelken biçimi ve kumaşı
  const kumasMesh = (geo, ad, rol) => { const o = new THREE.Mesh(geo, kumas[ad]); o.castShadow = true; o.receiveShadow = ad === 'yelken'; Object.assign(o.userData, { rol, kumas: ad }); return o; };
  const dKal = Math.min(1.28, 1 + (yo - 1) * .42);
  const altinUc = tepe !== 'sade';
  const fenerMat = new THREE.MeshStandardMaterial({ color: 0xffe8a8, emissive: 0xffa830, emissiveIntensity: 1.7, roughness: .2 });
  const atesMat = new THREE.MeshStandardMaterial({ color: 0xff8040, emissive: 0xff4514, emissiveIntensity: 2.2, roughness: .25 });
  const flamaMat = new THREE.MeshStandardMaterial({ color: 0xdca836, side: THREE.DoubleSide, roughness: .5 });

  const serenEkle = (parent, x, y, gen, r = .10, ucAltin = altinUc) => {
    // AAA Konik (ortası kalın, uçlara zarifçe incelen) gerçek ahşap seren + merkez demir/altın kelepçe + halat bağları!
    const yari = gen * .5;
    const sSol = mk(new THREE.CylinderGeometry(r * .58, r * 1.15, yari, 8), M.kahve, x, y, yari * .5, parent);
    sSol.rotation.x = Math.PI / 2;
    const sSag = mk(new THREE.CylinderGeometry(r * 1.15, r * .58, yari, 8), M.kahve, x, y, -yari * .5, parent);
    sSag.rotation.x = Math.PI / 2;
    // Merkez kelepçe (truss collar)
    const kel = mk(new THREE.CylinderGeometry(r * 1.42, r * 1.42, .52, 8), M.siyah, x, y, 0, parent);
    kel.rotation.x = Math.PI / 2;
    const kelAlt = mk(new THREE.CylinderGeometry(r * 1.50, r * 1.50, .14, 8), M.altin, x, y, 0, parent);
    kelAlt.rotation.x = Math.PI / 2;
    // Yelkeni serene bağlayan halat halkaları (rope lashings)
    const bagSayi = gen > 7 ? 5 : 3;
    for (let bi = 1; bi <= bagSayi; bi++) {
      const zOff = ((bi / (bagSayi + 1)) - .5) * gen * .86;
      if (Math.abs(zOff) < .45) continue;
      const bg = mk(new THREE.CylinderGeometry(r * 1.18, r * 1.18, .12, 6), M.halat, x, y, zOff, parent);
      bg.rotation.x = Math.PI / 2;
    }
    if (ucAltin) {
      mk(new THREE.SphereGeometry(r * 1.45, 8, 6), M.altin, x, y, yari, parent);
      mk(new THREE.SphereGeometry(r * 1.45, 8, 6), M.altin, x, y, -yari, parent);
    }
  };
  const yelkenEkle = (parent, x, yy, genUst, genAlt, boy, b = .92, sekil = 'duz', zOff = 0, kanatYon = 0) => {
    if (kumas) {
      const o = kumasMesh(yelkenAg(genUst, genAlt, boy, genAlt * .24 * kavisC), 'yelken', 'yelken');
      o.position.set(x, yy, zOff); parent.add(o);
      return o;
    }
    const yg = yelkenGeo(genUst, genAlt, boy, sekil, kanatYon, !!opt.serenOturt);
    // üst kenar serene bağlı kalır: karın serenden başlayıp aşağı doğru dolar (yoksa üst kenar serenden kopuk öne şişer)
    if (opt.serenOturt) yg.userData.base.forEach((b, i) => { const t = Math.min(1, (1 - yg.attributes.uv.getY(i)) / .34); b[2] *= .03 + .97 * Math.sin(t * Math.PI / 2); });
    const sm = new THREE.Mesh(yg, M.yelken);
    sm.position.set(x, yy, zOff); sm.castShadow = true; sm.receiveShadow = false;
    parent.add(sm);
    yelkenler.push({ m: sm, b });
    // Doğu Yelpaze veya Hayalet Yarasa yelkeninde 3D yatay kaburga çıtaları!
    if (sekil === 'yelpaze' || sekil === 'yarasa') {
      const citaSayi = sekil === 'yarasa' ? 2 : (boy > 5 ? 4 : 3);
      const citaMat = sekil === 'yarasa' ? M.siyah : M.altin;
      for (let ci = 1; ci <= citaSayi; ci++) {
        const k = ci / (citaSayi + 1);
        const cg = (genUst * (1 - k) + genAlt * k) * (1.02 + .18 * Math.sin(k * Math.PI));
        const c = mk(new THREE.CylinderGeometry(.045, .045, cg, 5), citaMat, x + .55 * b * kavisC * Math.sin(k * Math.PI), yy - boy * k, zOff, parent);
        c.rotation.x = Math.PI / 2;
      }
    }
    return sm;
  };
  // Yüksek çözünürlüklü, 8×8 bölümlü, rüzgârla kavisli ve UV dokulu üçgen flok / ara yelken!
  const ucgen = (a, b, c) => {
    if (kumas) {
      const [p0, p1, p2] = [a, b, c].map(p => new THREE.Vector3(...p));
      grup.add(kumasMesh(ucgenAg(p0, p1, p2, p0.distanceTo(p1) * .10), 'flok', 'yelkenDuz'));
      return;
    }
    const N = 8;
    const pos = [], uvs = [], idx = [];
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    // Rüzgâr şişkinliği için yüzey normali (+Z yönünde yumuşak karın)
    let nx = ab[1] * ac[2] - ab[2] * ac[1];
    let ny = ab[2] * ac[0] - ab[0] * ac[2];
    let nz = ab[0] * ac[1] - ab[1] * ac[0];
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen; ny /= nLen; nz /= nLen;
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const tabanBoy = Math.hypot(ab[0], ab[1], ab[2]);
    const karin = Math.min(0.85, tabanBoy * 0.085) * kavisC;

    const satirBas = [];
    let vSay = 0;
    for (let i = 0; i <= N; i++) {
      satirBas.push(vSay);
      for (let j = 0; j <= N - i; j++) {
        const u = i / N, v = j / N, w = 1 - u - v;
        const sisme = Math.sin(Math.min(1, u * 3) * Math.PI * 0.5) * Math.sin(Math.min(1, v * 3) * Math.PI * 0.5) * Math.sin(Math.min(1, w * 3) * Math.PI * 0.5);
        const kab = Math.pow(Math.max(0, 27 * u * v * w), 0.72) * karin * (0.65 + 0.35 * sisme);
        pos.push(
          a[0] * w + b[0] * u + c[0] * v + nx * kab,
          a[1] * w + b[1] * u + c[1] * v + ny * kab,
          a[2] * w + b[2] * u + c[2] * v + nz * kab
        );
        uvs.push(u + v * 0.5, 1 - v);
        vSay++;
      }
    }
    for (let i = 0; i < N; i++) {
      const r0 = satirBas[i], r1 = satirBas[i + 1], len = N - i;
      for (let j = 0; j < len; j++) {
        idx.push(r0 + j, r1 + j, r0 + j + 1);
        if (j < len - 1) idx.push(r0 + j + 1, r1 + j, r1 + j + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.yelkenDuz); m.castShadow = true; m.receiveShadow = false; grup.add(m);
  };
  const sepetEkle = (parent, y) => {
    // AAA Çok Katmanlı Gözcü Sepeti: destek çapraz kirişleri + meşe platform + korkuluk dikmeleri + altın tırabzan!
    mk(new THREE.BoxGeometry(1.45, .14, .22), M.siyah, 0, y - .24, 0, parent);
    mk(new THREE.BoxGeometry(.22, .14, 1.45), M.siyah, 0, y - .24, 0, parent);
    mk(new THREE.CylinderGeometry(.92, .74, .22, 12), M.kahve, 0, y - .08, 0, parent);
    mk(new THREE.CylinderGeometry(.98, .88, .38, 12, 1, true), M.kahve, 0, y + .18, 0, parent);
    mk(new THREE.TorusGeometry(.96, .065, 6, 14), M.altin, 0, y + .38, 0, parent).rotation.x = Math.PI / 2;
    mk(new THREE.TorusGeometry(.86, .05, 6, 14), M.siyah, 0, y + .04, 0, parent).rotation.x = Math.PI / 2;
    for (let pi = 0; pi < 8; pi++) {
      const a = (pi / 8) * Math.PI * 2;
      mk(new THREE.CylinderGeometry(.04, .04, .42, 5), M.altin, Math.cos(a) * .93, y + .18, Math.sin(a) * .93, parent);
    }
  };
  const gtArma = opt.arma || (opt.govdeTip ? GOVDE_TIPLERI.find(g => g.id === opt.govdeTip)?.arma : null) || null;
  const bordaZ = opt.bordaZ ?? gtArma?.bordaZ ?? 2.52;
  // bordaZ [[x, z], ...] ise halatın dibi sivrilen bordayı izler
  const bordaAl = x => {
    if (!Array.isArray(bordaZ)) return bordaZ;
    const i = Math.max(1, bordaZ.findIndex(n => n[0] >= x) + 1 || bordaZ.length) - 1, [a, b] = [bordaZ[Math.max(0, i - 1)], bordaZ[i]];
    return a === b ? b[1] : a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
  };
  // Direğin iki yanına gerçek 3D trapez merdiven halatı (ratline shrouds) yerleştirir!
  const mEn = opt.merdivenEn ?? 1, mIc = opt.merdivenIc ?? 1; // merdivenin eni ve bordaya açıklığı
  const merdivenHalatEkle = (bx, by, tx, ty, hSepet) => {
    const ustY = by + (ty - by) * hSepet;
    const ustX = bx + (tx - bx) * hSepet;
    [-1, 1].forEach(s => {
      const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position;
      // 4 köşe: üst-ön, üst-arka (sepet altı dar) · alt-ön, alt-arka (borda kenarı geniş!)
      const ustZ = s * .54;
      const altY = by + .18;
      p.setXYZ(0, ustX + .32 * mEn, ustY, ustZ);
      p.setXYZ(1, ustX - .38 * mEn, ustY, ustZ);
      p.setXYZ(2, bx + 1.15 * mEn, altY, s * bordaAl(bx + 1.15 * mEn) * mIc);
      p.setXYZ(3, bx - 1.35 * mEn, altY, s * bordaAl(bx - 1.35 * mEn) * mIc);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, M.merdiven);
      m.castShadow = false; m.receiveShadow = false;
      grup.add(m);
    });
  };
  const tepeSusuEkle = (parent, h, anaMi) => {
    if (tepe === 'fener' || tepe === 'imparator') {
      mk(new THREE.CylinderGeometry(.22, .18, .55, 6), fenerMat, 0, h - .35, 0, parent);
      mk(new THREE.ConeGeometry(.30, .28, 6), M.altin, 0, h + .05, 0, parent);
    }
    if (tepe === 'ates') {
      mk(new THREE.CylinderGeometry(.28, .18, .42, 7), M.siyah, 0, h - .25, 0, parent);
      mk(new THREE.OctahedronGeometry(.34, 0), atesMat, 0, h + .14, 0, parent);
    }
    if (tepe === 'kartal') {
      mk(new THREE.SphereGeometry(.22, 8, 6), M.altin, 0, h + .18, 0, parent);
      const k1 = mk(new THREE.ConeGeometry(.18, 1.05, 5), M.altin, 0, h + .38, .44, parent); k1.rotation.x = .72;
      const k2 = mk(new THREE.ConeGeometry(.18, 1.05, 5), M.altin, 0, h + .38, -.44, parent); k2.rotation.x = -.72;
    }
    if (tepe === 'imparator') {
      // Altın hilal / kraliyet tacı tepeliği!
      const tac = mk(new THREE.TorusGeometry(.42, .08, 6, 14, Math.PI * 1.35), M.altin, 0, h + .42, 0, parent);
      tac.rotation.z = -Math.PI * .18;
    }
    if (!anaMi && (tepe === 'flama' || tepe === 'imparator' || tepe === 'kartal' || tepe === 'ates')) {
      // Uzun zarif kırlangıç (çatal kuyruklu) savaş flaması!
      const boy = (tepe === 'imparator' || tepe === 'kartal' ? 4.4 : 3.4) * Math.min(1.4, yo);
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute([
        0, .42, 0,   -boy, .26, .18,   -boy * .66, .02, .06,
        0, .42, 0,   -boy * .66, .02, .06,   0, -.42, 0,
        0, -.42, 0,  -boy * .66, .02, .06,   -boy * .96, -.28, .15
      ], 3));
      fg.computeVertexNormals();
      const m = new THREE.Mesh(fg, tepe === 'ates' ? atesMat : flamaMat); m.position.set(0, h + .12, 0); parent.add(m);
    }
  };

  // Direk dizilimleri (1 Direk Şalopa → 2 Direk/Eğik → 3 Direk/Yüksek → 4 Direk Dev!)
  const uC = Math.max(.85, Math.min(1.35, opt.govdeUzunluk || 1));
  const guvTabanY = opt.guverteY ?? gtArma?.guverteY ?? 1.6;
  const dKayX = gtArma?.direkKaymaX ?? 0;
  const dYay = gtArma?.direkYayilim ?? 1;
  const gy = x => guvTabanY + .28 * ((x - dKayX) / (8 * uC * dYay)) ** 2;
  const dx = x => x * uC * dYay + dKayX;
  const katCarp = kat === 3 ? 1.12 : kat === 2 ? 1.05 : 1.0;
  let direkler;
  if (direkTip === '1') {
    direkler = [
      { x: dx(.5), h: 14.2 * yo * katCarp, g: 7.2 * yo, ana: true }
    ];
  } else if (direkTip === '2' || direkTip === '2egik') {
    direkler = [
      { x: dx(3.2),  h: (direkTip === '2egik' ? 16.4 : 15.8) * yo * katCarp, g: 7.8 * yo, ana: true },
      { x: dx(-3.4), h: (direkTip === '2egik' ? 14.2 : 13.4) * yo * katCarp, g: 6.4 * yo }
    ];
  } else if (direkTip === '3yuksek') {
    direkler = [
      { x: dx(4.3),  h: 13.0 * yo * katCarp, g: 6.2 * yo },
      { x: dx(.0),   h: 19.6 * yo * katCarp, g: 9.2 * yo, ana: true },
      { x: dx(-4.5), h: 12.2 * yo * katCarp, g: 5.4 * yo }
    ];
  } else if (direkTip === '4') {
    direkler = [
      { x: dx(5.5),  h: 13.6 * yo * katCarp, g: 5.9 * yo },
      { x: dx(1.9),  h: 17.4 * yo * katCarp, g: 8.2 * yo, ana: true },
      { x: dx(-1.8), h: 16.2 * yo * katCarp, g: 7.5 * yo, sepet: true },
      { x: dx(-5.2), h: 12.2 * yo * katCarp, g: 5.4 * yo }
    ];
  } else {
    direkler = [
      { x: dx(4.8),  h: (klasikMi ? 13.0 : 14.0) * yo * katCarp, g: (klasikMi ? 6.0 : 6.8) * yo },
      { x: dx(.1),   h: (klasikMi ? 15.8 : 17.2) * yo * katCarp, g: (klasikMi ? 7.6 : 8.6) * yo, ana: true },
      { x: dx(-4.4), h: (klasikMi ? 11.4 : 12.4) * yo * katCarp, g: (klasikMi ? 4.8 : 5.6) * yo }
    ];
  }

  if (opt.direkX) direkler.forEach((dr, i) => { dr.x = opt.direkX[i] ?? dr.x; });
  if (opt.direkBoy) direkler.forEach(dr => { dr.h *= opt.direkBoy; });
  if (opt.yelkenEn) direkler.forEach(dr => { dr.g *= opt.yelkenEn; }); // yalnız kare yelkenlerin eni
  const tepeNoktalar = [];
  direkler.forEach(({ x, h, g, ana, sepet }, di) => {
    const y0 = gy(x);
    const dGrup = new THREE.Group();
    dGrup.position.set(x, y0, 0);
    dGrup.rotation.z = egimRad; // Geriye eğik Clipper / Avcı direk eğimi!
    grup.add(dGrup);

    // AAA 2 kademeli gerçek tarihi ahşap direk (kalın koyu meşe alt direk + altın/demir bilezikler + üst gabya direği)
    const altH = h * .60;
    mk(new THREE.CylinderGeometry(.21 * dKal, .29 * dKal, altH, 10), M.kahve, 0, altH / 2, 0, dGrup);
    mk(new THREE.CylinderGeometry(.12 * dKal, .20 * dKal, h - altH + .4, 10), M.kahve, .06, altH + (h - altH) / 2 - .1, 0, dGrup);
    // Direk taban güçlendirme kütüğü & altın çemberler
    mk(new THREE.CylinderGeometry(.38 * dKal, .44 * dKal, .55, 10), M.siyah, 0, .28, 0, dGrup);
    for (let b = 1.4; b < h - .5; b += 2.0) {
      const rC = b < altH ? (.29 - (b / altH) * .08) * dKal : (.20 - ((b - altH) / (h - altH)) * .08) * dKal;
      mk(new THREE.CylinderGeometry(rC + .025, rC + .025, .18, 10), b % 4 < 2 ? M.altin : M.siyah, b < altH ? 0 : .06, b, 0, dGrup);
    }

    const tepeX = x - Math.sin(egimRad) * h;
    const tepeY = y0 + Math.cos(egimRad) * h;
    tepeNoktalar.push({ x: tepeX, y: tepeY, bx: x, by: y0, h });
    // Gerçek 3D merdiven halatları (gözcü sepetine kadar) + üst gabya destek ipleri
    merdivenHalatEkle(x, y0, tepeX, tepeY, kat === 1 ? .76 : .58);
    [-1, 1].forEach(s => { ipler.push(tepeX, y0 + Math.cos(egimRad) * h * .92, 0, x - Math.sin(egimRad) * h * .58, y0 + Math.cos(egimRad) * h * .58, s * .82); });

    // Akdeniz Latin kesimi: ana direk dışındaki direklerde dev eğik serenli Latin yelkeni!
    if (kesim === 'latin' && !ana) {
      const sMerY = h * .60, lEn = g * 1.48, lBoy = h * .76;
      const latSeren = mk(new THREE.CylinderGeometry(.08, .11, lEn * 1.18, 6), M.siyah, .22, sMerY, 0, dGrup);
      latSeren.rotation.x = Math.PI / 2;
      latSeren.rotation.z = .58;
      const sm = yelkenEkle(dGrup, .40, sMerY + lBoy * .24, lEn, lEn * .92, lBoy * .72, 1.05, 'latin');
      sm.rotation.x = .28;
    } else {
      // 1, 2 veya 3 katlı yelken kademeleri
      const sek = kesim === 'latin' ? 'kemer' : kesim;
      let katlar;
      if (kat === 1) {
        katlar = [[opt.yelkenAlt ?? .22, .84, g * 1.0, g * 1.10]];
      } else if (kat === 2) {
        katlar = [[.19, .57, g * 1.0, g * 1.08], [.61, .90, g * .70, g * .88]];
      } else {
        katlar = ana
          ? [[.17, .47, g * 1.04, g * 1.12], [.50, .75, g * .78, g * .94], [.78, .95, g * .52, g * .70]]
          : [[.19, .53, g * 1.0, g * 1.08], [.56, .86, g * .66, g * .84]];
      }
      katlar.forEach(([a, u, gu, ga], ki) => {
        const yU = u * h, yA = a * h;
        serenEkle(dGrup, .18, yU, gu + .95, ki === 0 ? .11 : .085, altinUc);
        if (ki === 0 && (sek === 'duz' || sek === 'yelpaze')) serenEkle(dGrup, .22, yA, ga + .5, .08, false);
        yelkenEkle(dGrup, .38, yU - .04, gu, ga, yU - yA, .96 - ki * .05, sek);
      });

      // Yan hız kanatları (Studding Sails): orta veya çift direklerde!
      if ((yanKanat === 'orta' && ana) || (yanKanat === 'cift' && (ana || di === 0))) {
        const yU = kat === 1 ? .78 * h : kat === 2 ? .56 * h : .47 * h;
        const yA = .20 * h, kGen = g * .42;
        serenEkle(dGrup, .22, yU + .04, g * 1.06 + kGen * 2.1, .07, true);
        [-1, 1].forEach(yon => {
          const zMer = yon * (g * .56 + kGen * .46);
          yelkenEkle(dGrup, .42, yU - .04, kGen * .88, kGen * 1.04, yU - yA, .88, 'kanat', zMer, yon);
        });
      }
    }

    if (ana) {
      sepetEkle(dGrup, h * (kat === 1 ? .87 : .58));
      if (kat === 3) sepetEkle(dGrup, h * .77);
      anaTepe = tepeY; bayrakX = tepeX;
    } else if (sepet || tepe === 'fener' || tepe === 'imparator') {
      sepetEkle(dGrup, h * (opt.serenOturt && di === direkler.length - 1 ? .69 : .58)); // arka yelkenin üst sereninin üstünde kalır
    }
    tepeSusuEkle(dGrup, h, ana);
  });

  // Direkler arası üçgen ara yelkenler (staysails)
  if (yanKanat === 'ara') {
    for (let i = 0; i < tepeNoktalar.length - 1; i++) {
      const a = tepeNoktalar[i], b = tepeNoktalar[i + 1];
      ucgen([a.bx - .2, a.by + a.h * .24, 0], [b.x, b.by + b.h * .78, 0], [b.bx + .4, b.by + b.h * .30, 0]);
    }
  }

  // Pruva / Cıvadra & Flok Sistemi (Geminin ucundan öne ve havaya doğru yükselen heybetli pruva direği + uç flama!)
  const on = tepeNoktalar[0], arka = tepeNoktalar[tepeNoktalar.length - 1];
  const civ = opt.civ; // gemiye özel cıvadra: kökü pruva ucuna oturur, flok köşeleri kendi oranlarında
  const pruvaBasX = civ?.x ?? gtArma?.pruvaBasX ?? ((pruva === 'kisa' ? 6.4 : 7.1) * uC);
  const pruvaBasY = civ?.y ?? gtArma?.pruvaBasY ?? (gy(7.1 * uC) + (pruva === 'kisa' ? .95 : .45));
  if (pruva === 'yok') {
    // Pruva Açık: cıvadra ve ön flok yok, pruva heykeli %100 güneş altında açıkta!
    ipler.push(gtArma?.pruvaBasX ?? (7.6 * uC), gtArma?.pruvaBasY ?? (gy(7.6 * uC) + .55), 0, on.x, on.y, 0);
  } else {
    const civAci = civ?.aci ?? gtArma?.civAci ?? (pruva === 'kisa' ? .50 : pruva === 'hilal' ? .42 : pruva === 'flama' ? .44 : .40);
    const civBoy = civ?.boy ?? (pruva === 'kisa' ? 6.4 : pruva === 'hilal' ? 8.2 : pruva === 'flama' ? 9.6 : direkTip === '1' ? 6.8 : pruva === 'tek' ? 8.8 : pruva === 'uclu' ? 11.4 : 10.6) * Math.min(1.42, 1 + (yo - 1) * .58);
    const bd = new THREE.Vector3(Math.cos(civAci), Math.sin(civAci), 0);
    const bb = new THREE.Vector3(pruvaBasX, pruvaBasY, 0);
    const uc = bb.clone().addScaledVector(bd, civBoy);
    // Konik cıvadra direği + altın bilezikler + uç altın topuz!
    const bs = mk(new THREE.CylinderGeometry(.085, .19, civBoy, 8), M.kahve, 0, 0, 0);
    bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - civAci);
    [.28, .62, .90].forEach(k => {
      const pB = bb.clone().addScaledVector(bd, civBoy * k);
      const rB = .19 - k * .10;
      const bRing = mk(new THREE.CylinderGeometry(rB + .028, rB + .028, .18, 8), M.altin, pB.x, pB.y, 0);
      bRing.rotation.z = -(Math.PI / 2 - civAci);
    });
    mk(new THREE.SphereGeometry(.16, 8, 6), M.altin, uc.x, uc.y, 0);

    // Pruva Ucu Bayrak Direği (Jackstaff) & Çatal Kuyruklu Ön Flama!
    const flamaDirekH = 2.55 * Math.min(1.25, yo);
    const flamaKok = bb.clone().addScaledVector(bd, civBoy * .94);
    if (!civ) {
    mk(new THREE.CylinderGeometry(.035, .052, flamaDirekH, 6), M.kahve, flamaKok.x, flamaKok.y + flamaDirekH * .5, 0);
    mk(new THREE.SphereGeometry(.10, 7, 5), M.altin, flamaKok.x, flamaKok.y + flamaDirekH + .05, 0);
    const pFlamaBoy = 3.1 * Math.min(1.25, yo);
    const pfg = new THREE.BufferGeometry();
    pfg.setAttribute('position', new THREE.Float32BufferAttribute([
      0, .38, 0,   -pFlamaBoy, .24, .16,   -pFlamaBoy * .64, .01, .06,
      0, .38, 0,   -pFlamaBoy * .64, .01, .06,   0, -.38, 0,
      0, -.38, 0,  -pFlamaBoy * .64, .01, .06,   -pFlamaBoy * .96, -.25, .14
    ], 3));
    pfg.computeVertexNormals();
    const pFlama = new THREE.Mesh(pfg, tepe === 'ates' ? atesMat : flamaMat);
    pFlama.position.set(flamaKok.x, flamaKok.y + flamaDirekH - .38, 0);
    pFlama.castShadow = true;
    grup.add(pFlama);

    }
    if (pruva === 'kisa') {
      // Kısa Yüksek Flok: pruva heykelinin çok yukarısından başlar, ön tarafı kapatmaz!
      const pU = bb.clone().addScaledVector(bd, civBoy * .94);
      ucgen(pU.toArray(), [on.bx + .1 - Math.sin(egimRad) * on.h * .92, on.by + Math.cos(egimRad) * on.h * .92, 0], [on.bx + .6, on.by + 4.8, 0]);
    } else if (pruva === 'hilal') {
      // İkiz Kanat Flok: iki yana hafif açılan simetrik hızlı kanat flokları (ortadaki pruva heykeli açık kalır!)
      const pU = bb.clone().addScaledVector(bd, civBoy * .92);
      [-1, 1].forEach(s => {
        ucgen([pU.x, pU.y, s * .38], [on.bx - Math.sin(egimRad) * on.h * .88, on.by + Math.cos(egimRad) * on.h * .88, s * .55], [on.bx + .7, on.by + 3.8, s * 1.45]);
      });
    } else if (pruva !== 'flama') {
      const floklar = civ?.floklar ?? (pruva === 'tek' ? [[.94, .84]] : pruva === 'uclu' ? [[.94, .90], [.68, .72], [.44, .52]] : [[.94, .88], [.58, .64]]);
      floklar.forEach(([k, hy], fi) => {
        const pU = bb.clone().addScaledVector(bd, civBoy * k);
        let bas = [on.bx + .2 - Math.sin(egimRad) * on.h * hy, on.by + Math.cos(egimRad) * on.h * hy, 0];
        if (opt.flokOne) { // yelken ön yelkene değmesin: tepesi direkte değil, cıvadradan direk tepesine giden istralyanın üstünde
          const t = opt.flokTepe?.[fi] ?? .7;
          bas = [pU.x + (on.x - pU.x) * t, pU.y + (on.y - pU.y) * t, 0];
          ipler.push(...pU.toArray(), on.x, on.y, 0);
        }
        ucgen(pU.toArray(), bas, civ?.koseler?.[fi] ? [...civ.koseler[fi], 0] : [on.bx + .9 + (opt.flokOne || 0) - fi * .2, on.by + 2.8, 0]);
      });
    }
    if (pruva === 'burun') {
      const spP = bb.clone().addScaledVector(bd, civBoy * .56);
      serenEkle(grup, spP.x, spP.y - .15, 5.2 * yo, .08, true);
      yelkenEkle(grup, spP.x + .25, spP.y - .2, 4.6 * yo, 4.2 * yo, 3.2 * yo, .95, kesim === 'kirlancic' ? 'kirlancic' : 'kemer');
    }

    // Direk tepeleri arası gerdirme halatları + cıvadra alt destek halatı
    ipler.push(...uc.toArray(), on.x, on.y, 0);
    ipler.push(flamaKok.x, flamaKok.y, 0, civ ? civ.x + .3 : pruvaBasX + 1.2, civ ? .7 : Math.max(0.4, pruvaBasY - 1.6), 0);
  }
  for (let i = 0; i < tepeNoktalar.length - 1; i++) {
    ipler.push(tepeNoktalar[i].x, tepeNoktalar[i].y, 0, tepeNoktalar[i + 1].x, tepeNoktalar[i + 1].y, 0);
  }

  // Arka randa yelkeni: üst eğik gaff sereni + alt buma sereni + rüzgârla dolgun kavisli yüksek çözünürlüklü randa!
  const mz = arka.bx, my = arka.by;
  const randaAltEk = opt.randaAltEk ?? gtArma?.randaAltEk ?? 0;
  const randaUst = Math.min(arka.h * (direkTip === '1' ? .64 : .76), 9.4 * yo), randaUz = opt.randaUz ?? (direkTip === '1' ? 4.0 : klasikMi ? 4.8 : 5.8) * Math.min(1.35, 1 + (yo - 1) * .5);
  // serenOturt: yelkenin ön kenarı geriye yatık direği izler
  const R3 = (a, b, t) => a + (b - a) * t;
  const randaOn = y => opt.serenOturt ? mz - .32 - Math.tan(egimRad) * (y - my) : mz - .2;
  const sp = new THREE.PlaneGeometry(1, 1, 10, 10), spPos = sp.attributes.position;
  for (let i = 0; i < spPos.count; i++) {
    const tu = spPos.getX(i) + .5, tv = spPos.getY(i) + .5; // tu: 0 direk → 1 kıç, tv: 0 alt → 1 üst
    const altY = (my + 2.4 + randaAltEk) * (1 - tu) + (my + 3.2 + randaAltEk) * tu;
    const ustY = (my + randaUst * .84 + randaAltEk * .35) * (1 - tu) + (my + randaUst * 1.04 + randaAltEk * .35) * tu; // klasik yukarı kalkan gaff ucu!
    const yP = altY * (1 - tv) + ustY * tv;
    const xP = randaOn(yP) * (1 - tu) + (mz - randaUz) * tu;
    const zP = Math.sin(tu * Math.PI) * Math.sin(tv * Math.PI) * .72 * kavisC;
    spPos.setXYZ(i, xP, yP, zP);
  }
  sp.computeVertexNormals();
  if (kumas) { // flok dokusunun enine ekseni kenara uzaklıktır: bordür dört kenarda da görünür
    const suv = sp.attributes.uv;
    for (let i = 0; i < suv.count; i++) { const u = suv.getX(i), v = suv.getY(i); suv.setX(i, Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 3)); }
    grup.add(kumasMesh(sp, 'flok', 'yelkenDuz'));
  } else { if (opt.serenOturt) { const suv = sp.attributes.uv; for (let i = 0; i < suv.count; i++) suv.setX(i, 1.002 + suv.getX(i) * .996); } // direk solda, geniş yelkenin kendi deseni
    const spk = new THREE.Mesh(sp, M.yelkenDuz); spk.castShadow = true; spk.receiveShadow = false; grup.add(spk); }
  // Alt buma sereni + üst eğik gaff sereni (altın uçlu)
  if (opt.serenOturt) { // iki seren de yelkenin kenarına oturur: direkten başlar, kıç köşede altın uçla biter
    const seren = (y0, y1, r) => { const a = new THREE.Vector3(randaOn(y0) + .3, y0, 0), b = new THREE.Vector3(mz - randaUz - .22, y1, 0), yon = b.clone().sub(a);
      mk(new THREE.CylinderGeometry(r * .72, r, yon.length(), 8), M.kahve, (a.x + b.x) / 2, (a.y + b.y) / 2, 0).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon.normalize());
      mk(new THREE.SphereGeometry(r * 1.4, 8, 6), M.altin, b.x, b.y, 0); };
    seren(my + 2.36 + randaAltEk, my + 3.2 + randaAltEk, .11);
    seren(my + randaUst * .84 + randaAltEk * .35 + .03, my + randaUst * 1.04 + randaAltEk * .35 + .05, .1);
  } else {
    mk(new THREE.CylinderGeometry(.075, .095, randaUz + .3, 7), M.kahve, mz - randaUz / 2, my + 2.8 + randaAltEk, 0).rotation.z = Math.PI / 2 - .14;
    const gaffLen = Math.hypot(randaUz, randaUst * .22);
    const gaff = mk(new THREE.CylinderGeometry(.065, .085, gaffLen + .25, 7), M.kahve, mz - randaUz / 2, my + randaUst * .94 + randaAltEk * .35, 0);
    gaff.rotation.z = Math.PI / 2 + Math.atan2(randaUst * .22, randaUz);
  }
  ipler.push(arka.x, arka.y, 0, mz - randaUz, my + randaUst * 1.04 + randaAltEk * .35, 0);
  ipler.push(arka.x, arka.y, 0, opt.kicX ?? gtArma?.kicX ?? (-8 * uC), opt.kicY ?? gtArma?.kicY ?? (gy(-8 * uC) + 1.5), 0);

  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(ipler, 3)); grup.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x261c12 })));
  // AAA Çatal Kuyruklu (Swallowtail) Altın Bordürlü Savaş Sancağı!
  const bayrakBoy = tepe === 'imparator' || tepe === 'kartal' ? 5.0 : klasikMi ? 3.2 : 4.2;
  const bayrakYuk = klasikMi ? 1.35 : 1.70;
  const bayrakG = new THREE.PlaneGeometry(bayrakBoy, bayrakYuk, 12, 4);
  bayrakG.translate(bayrakBoy / 2, 0, 0);
  const bp = bayrakG.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const bx = bp.getX(i), by = bp.getY(i);
    const tX = bx / bayrakBoy;
    // Uca doğru zarifçe daralan ve ortadan V çatal kesimli savaş bayrağı
    const yScale = 1 - tX * .22;
    const vKes = tX > .72 ? (1 - Math.abs(by) / (bayrakYuk * .5)) * (tX - .72) * bayrakBoy * .82 : 0;
    bp.setXYZ(i, bx - vKes, by * yScale, 0);
  }
  bayrakG.computeVertexNormals();
  const bayrak = mk(bayrakG, new THREE.MeshStandardMaterial({ map: bayrakDokusu, side: THREE.DoubleSide, roughness: .62, metalness: .12 }), bayrakX, anaTepe + .24, 0); bayrak.userData.bayrak = true;
  yelkenler.forEach(y => {
    let bl = .95 * y.b * kavisC;
    // serenOturt: karın öndeki direği delmesin; direğe değmeden hemen arkasında durur
    if (opt.serenOturt) {
      const i = direkler.findIndex(dr => Math.abs(dr.x - y.m.parent.position.x) < .01), on = direkler.filter(dr => dr.x > direkler[i]?.x + .1).sort((a, b) => a.x - b.x)[0];
      if (on) { const en = Math.max(...y.m.geometry.userData.base.map(b => b[2])), yer = (on.x - direkler[i].x) * Math.cos(egimRad) - y.m.position.x - .32 * dKal - .1; bl = Math.min(bl, yer / en); }
    }
    yelkenSisir(y.m.geometry, bl);
  });
  birlestir(grup, o => o === bayrak || o.userData.kumas);
  if (kumas && grafikAyarAl().yelkenBirlestir) yelkenleriBirlestir(grup);
  // Yelken etiketi: oyuncu gemileri yelken materyalini sonradan değiştirse de hasar görünümü (V4.2) yelkeni tanısın
  grup.traverse(o => {
    if (!o.isMesh || o.userData.rol) return;
    if (o.material === M.yelken) o.userData.rol = 'yelken';
    else if (o.material === M.yelkenDuz) o.userData.rol = 'yelkenDuz';
  });
  if (opt.sisDonanim) sisArmaGiydir(grup, fenerMat);
  return { grup, yelkenler, bayrakG, bayrak, mat: kumas };
}

// Gerçek 3D directional gölgeler aktif olduğundan sabit leke düzlemi boş grup döndürür (geriye dönük uyumluluk korunur)
export function sabitGolgeYap() {
  const g = new THREE.Group();
  g.visible = false;
  g.userData.sabitGolge = true;
  return g;
}

// 3) TAM GEMİ: Gövde (3D GLB 3-materyalli tek kalıp + 20 özgün prosedürel gövde tipi) + yelken arması + gölge
export function gemiYap(opt = {}) {
  const grup = new THREE.Group(); grup.rotation.order = 'YXZ';
  const gt = opt.govdeTip ? GOVDE_TIPLERI.find(g => g.id === opt.govdeTip) : null;
  const uC = gt ? gt.boyC : (opt.govdeUzunluk || 1);
  const fk = opt.buyukFirkateyn || null;
  const kk = opt.kraliyetKalyonu || null;
  const cr = opt.celikRuzgar || null;
  const bo = opt.babaOlum || null;
  const glbOpt = (fk || kk || cr || bo) ? null : opt.glbGovde || gt?.glbGovde || null;
  const govde = bo ? babaOlumOyunGovde(bo) : cr ? ruzgarGovde(cr) : kk ? kalyonGovde(kk) : fk ? firkateynGovde(fk) : gemiGovdeYap(uC, gt);
  grup.userData.boyC = uC;
  grup.userData.enC = gt ? gt.enC : 1;
  if (fk || kk || cr || bo) firkateynOlcuYaz(grup, govde);
  const arma = bo ? babaOlumOyunArma(bo) : cr ? ruzgarArma(cr) : kk ? kalyonArma(kk) : fk ? firkateynArma(fk) : yelkenArmasiYap({ ...opt, govdeUzunluk: uC, arma: opt.arma || gt?.arma });
  if (opt.sharkYelken) sharkYelkenTak({ arma: arma.grup }, opt.sharkYelken);
  const golge = sabitGolgeYap(uC);
  grup.userData.suUstu = opt.suUstu || 0; // alçak gövdeli gemi sudan bu kadar yukarıda yüzer (gemiPoz)
  grup.add(govde, arma.grup, golge);
  if (opt.prototip) {
    // Uzak kaptan prototipi: oyuncunun kendi gemisinin global boyasına / aktif GLB gövdesine DOKUNMAZ
    if (glbOpt) glbGovdeYerlestir(govde, glbOpt);
  } else {
    if (glbOpt) {
      aktifAnaGlb = govde;
      glbGovdeYerlestir(govde, glbOpt);
    } else {
      aktifAnaGlb = null;
    }
    if (opt.boya) govdeBoyaUygula(opt.boya);
    else if (gt?.boya) govdeBoyaUygula(gt.boya);
  }
  return { grup, govde, golge, govdeUzunluk: uC, govdeTip: opt.govdeTip || null, glbUrl: bo ? `babaolum:${bo}` : cr ? `ruzgar:${cr}` : kk ? `kalyon:${kk}` : fk ? `firkateyn:${fk}` : glbOpt?.url ? `${glbOpt.url}:${glbOpt.tema || 'orijinal'}` : null, arma: arma.grup, yelkenler: arma.yelkenler, bayrakG: arma.bayrakG, bayrak: arma.bayrak };
}

// Elit Gemi V2 armasının tepesi 45,0, Gecekırağı'nınki 32,9 birim: aynı açıda daha çok savrulur. Yan yatışı bu oranla küçülür, savrulma eşitlenir.
const FIRKATEYN_YATIS = .73;
// NPC top ateşi geri tepmesi: Elit geminin görünen değeri (2.35 itme × Elit yatış oranı). Salvo başına bir kez uygulanır.
export const NPC_TEPME = 2.35 * FIRKATEYN_YATIS;
// Elit Gemi V2 & Kraliyet Kalyonu: namlu, dümen suyu ve gölge ölçüleri gövdenin kendisinden gelir
function firkateynOlcuYaz(grup, govde) {
  const { boyC, enC, topY, pruvaX } = govde.userData;
  Object.assign(grup.userData, { boyC, enC, topY, pruvaX, yatisC: FIRKATEYN_YATIS });
}
let anaFirkateynMat = null, anaKalyonMat = null, anaRuzgarMat = null, sonAnaYelken = null; // kendi gemin V2 / Kalyon iken kumaşı da M.yelken ile birlikte boyanır

// 4) CANLI ARMA & GÖVDE DEĞİŞİMİ: Gövde tipi, uzunluğu veya 3D GLB değişirse yeniler, yoksa sadece armayı 2ms'de swap eder!
export function gemiArmasiDegistir(gemi, opt = {}) {
  if (!gemi || !gemi.grup) return gemi;
  gemi.grup.userData.suUstu = opt.suUstu || 0;
  const gt = opt.govdeTip ? GOVDE_TIPLERI.find(g => g.id === opt.govdeTip) : null;
  const yeniUz = gt ? gt.boyC : (opt.govdeUzunluk || 1);
  const yeniTip = opt.govdeTip || null;
  const fk = opt.buyukFirkateyn || null;
  const kk = opt.kraliyetKalyonu || null;
  const cr = opt.celikRuzgar || null;
  const bo = opt.babaOlum || null;
  const glbOpt = (fk || kk || cr || bo) ? null : opt.glbGovde || gt?.glbGovde || null;
  const yeniGlbUrl = bo ? `babaolum:${bo}` : cr ? `ruzgar:${cr}` : kk ? `kalyon:${kk}` : fk ? `firkateyn:${fk}` : glbOpt?.url ? `${glbOpt.url}:${glbOpt.tema || 'orijinal'}` : null;
  if (Math.abs((gemi.govdeUzunluk || 1) - yeniUz) > .01 || (gemi.govdeTip || null) !== yeniTip || (gemi.glbUrl || null) !== yeniGlbUrl) {
    if (gemi.govde) {
      gemi.grup.remove(gemi.govde);
      gemi.govde.traverse(o => { if (o.geometry && !o.userData?.glbPaylasimli) o.geometry.dispose(); });
    }
    gemi.govde = bo ? babaOlumOyunGovde(bo) : cr ? ruzgarGovde(cr) : kk ? kalyonGovde(kk) : fk ? firkateynGovde(fk) : gemiGovdeYap(yeniUz, gt);
    gemi.govdeUzunluk = yeniUz;
    gemi.govdeTip = yeniTip;
    gemi.glbUrl = yeniGlbUrl;
    gemi.grup.userData.boyC = yeniUz;
    gemi.grup.userData.enC = gt ? gt.enC : 1;
    gemi.grup.userData.yatisC = 1;
    if (fk || kk || cr || bo) firkateynOlcuYaz(gemi.grup, gemi.govde);
    gemi.grup.add(gemi.govde);
    if (glbOpt) {
      aktifAnaGlb = gemi.govde;
      glbGovdeYerlestir(gemi.govde, glbOpt);
    } else {
      aktifAnaGlb = null;
    }
    if (gemi.golge) {
      gemi.golge.scale.set(22 * yeniUz, 1, 11.5 * Math.max(0.95, yeniUz * 0.92));
      gemi.golge.position.set(1.4 * yeniUz, 0.35, -1.6);
    }
    if (opt.boya) govdeBoyaUygula(opt.boya);
    else if (gt?.boya) govdeBoyaUygula(gt.boya);
  } else if (opt.boya) {
    govdeBoyaUygula(opt.boya);
  }
  if (gemi.arma) {
    gemi.grup.remove(gemi.arma);
    const paylasimli = gemi.arma.userData.firkateyn || gemi.arma.userData.kraliyetKalyonu || gemi.arma.userData.celikRuzgar || gemi.arma.userData.babaOlum; // Kalıp bellekte kalır
    gemi.arma.traverse(o => { if (o.geometry && !(paylasimli && o.userData.glbPaylasimli)) o.geometry.dispose(); });
  }
  const yeni = bo ? babaOlumOyunArma(bo) : cr ? ruzgarArma(cr) : kk ? kalyonArma(kk) : fk ? firkateynArma(fk) : yelkenArmasiYap({ ...opt, govdeUzunluk: yeniUz, arma: opt.arma || gt?.arma });
  anaFirkateynMat = fk || opt.ortakKumas ? (yeni.mat || null) : null;
  anaKalyonMat = kk ? (yeni.mat || null) : null;
  anaRuzgarMat = cr ? yeni.mat : null;
  if (anaFirkateynMat && sonAnaYelken) firkateynGiydir(anaFirkateynMat, sonAnaYelken);
  if (anaKalyonMat) kalyonYelkenGiydir(anaKalyonMat, sonAnaYelken || 'orijinal');
  if (anaRuzgarMat) ruzgarYelkenGiydir(anaRuzgarMat, sonAnaYelken);
  if (opt.sharkYelken) sharkYelkenTak({ arma: yeni.grup }, opt.sharkYelken);
  gemi.grup.add(yeni.grup);
  gemi.arma = yeni.grup;
  gemi.yelkenler = yeni.yelkenler;
  gemi.bayrakG = yeni.bayrakG;
  gemi.bayrak = yeni.bayrak;
  return gemi;
}

// Gövde boyasını (yanlar + güverte + süslemeler + direkler + bitiş) hem prosedürel hem 3-materyalli 3D GLB gemiye 0ms'de uygular!
export function govdeBoyaUygula(boya) {
  aktifAnaBoya = boya || null;
  if (M.yan.map) M.yan.map.dispose();
  M.yan.map = govdeDokusu(boya); M.yan.map.anisotropy = 8;
  const bitis = boya.bitis || 'eskitme';
  M.yan.roughness = bitis === 'lake' ? .38 : bitis === 'zirhli' ? .42 : .62;
  M.yan.metalness = bitis === 'zirhli' ? .34 : bitis === 'lake' ? .14 : .06;
  M.yan.needsUpdate = true;
  const guvRenk = boya.guverte || boya.govde || '#4c3828';
  if (M.guverte.map && M.guverte.map !== guverte) M.guverte.map.dispose();
  M.guverte.map = guverteDokusu(guvRenk); M.guverte.map.anisotropy = 8; M.guverte.needsUpdate = true;
  M.kahve.color.set(guvRenk).multiplyScalar(.72);
  M.altin.color.set(boya.susleme || boya.serit || '#e5ba4c');
  M.altin.metalness = bitis === 'zirhli' ? .72 : .58;
  M.altin.roughness = bitis === 'lake' ? .28 : .35;
  M.siyah.color.set(boya.direk || '#141214');
  if (aktifAnaGlb) glbBoyaUygula(aktifAnaGlb, boya);
}

// Kaplamayı ana gemiye uygular (diğer gemiler etkilenmez).
export function kaplamaUygula(k) {
  govdeBoyaUygula(k);
  M.yelken.emissive.set(0xffffff); M.yelken.emissiveIntensity = .18; M.yelkenDuz.emissive.set(k.yelken); M.yelkenDuz.emissiveIntensity = .16;
  M.yelken.map = M.yelken.emissiveMap = yelkenDokusu(k); M.yelken.needsUpdate = true; M.yelkenDuz.color.set(k.yelken);
}

// Renk hex → 5 kademeli Float yüzdesine göre:
// %0-10: parlak canlı ipek · %10-30: hafif matlaşmış · %30-55: soluk paslı/eski bez · %55-80: kahverengimsi soluk bez · %80-100: sıradan kahverengi çuval bezi.
export function floatRenk(hex, f) {
  const safeHex = (typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex)) ? hex : '#dfd4bc';
  const n = parseInt(safeHex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < .10) {
    // %0–10 Tersane Çıkışı: ekstra canlı, mücevher gibi parlak ipek
    const boost = 1.08 + (.10 - f) * 1.6;
    r = Math.min(255, r * boost + 12); g = Math.min(255, g * boost + 6); b = Math.min(255, b * boost + 4);
  } else if (f < .30) {
    // %10–30 Tuz Görmemiş: hafif matlaşmış, hâlâ net ana renk
    const w = (f - .10) / .20;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .14 + w * .18;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .06 + w * .12;
    r = r * (1 - kahve) + 126 * kahve;
    g = g * (1 - kahve) + 96 * kahve;
    b = b * (1 - kahve) + 66 * kahve;
    r *= .94; g *= .94; b *= .94;
  } else if (f < .55) {
    // %30–55 Açık Deniz: rengi daha belirgin ama hâlâ Tuz Görmemiş'e göre sönük alternatif!
    const w = (f - .30) / .25;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .24 + w * .20;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .16 + w * .20;
    r = r * (1 - kahve) + 132 * kahve;
    g = g * (1 - kahve) + 102 * kahve;
    b = b * (1 - kahve) + 70 * kahve;
    r *= .90; g *= .90; b *= .90;
  } else if (f < .80) {
    // %55–80 Sıradan / Yıpranmış: belirgin kahverengimsi soluk bez
    const w = (f - .55) / .25;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .66 + w * .20;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .62 + w * .22;
    r = r * (1 - kahve) + 124 * kahve;
    g = g * (1 - kahve) + 96 * kahve;
    b = b * (1 - kahve) + 66 * kahve;
    r *= .80; g *= .80; b *= .80;
  } else {
    // %80–100 Ağır Savaş Eskisi: tamamen sıradan kahverengi çuval / eski bez
    const w = Math.min(1, (f - .80) / .20);
    const gri = r * .3 + g * .59 + b * .11;
    r = r * .08 + gri * .92; g = g * .08 + gri * .92; b = b * .08 + gri * .92;
    const kahve = .90 + w * .08;
    r = r * (1 - kahve) + 112 * kahve;
    g = g * (1 - kahve) + 84 * kahve;
    b = b * (1 - kahve) + 56 * kahve;
    r *= (.72 - w * .08); g *= (.72 - w * .08); b *= (.72 - w * .08);
  }
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

// Yüzde dilimli yamalı Float yelken tuvalini çizer (hem 3D doku hem 2D vitrin önizlemesi paylaşır):
// %0-10: 0 yama parlak ipek + altın kenar dikişi · %10-30: ince kenar tuz izi + 1 köşe yaması
// %30-55: 2 kumaş yama + hafif kir · %55-80: 4 kahve yama + barut isi + soluk arma · %80-100: 6 kalın yama + yoğun is + yırtık & gülle delikleri.
function cizFloatYelkenTuval(g, esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  let s = (esya.tohum || 137) * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const yamaSayi = f < .10 ? 0 : f < .30 ? 1 : f < .55 ? 2 : f < .80 ? 4 : 6;
  const ozelImg = esya.gorselId ? yelkenImgTalepEt(esya.gorselId) : null;
  const ozelHazir = !!ozelImg, sis = esya.gorselId === 'sis_hayaleti_amiral'; // işlemesi kendi renginde

  g.clearRect(0, 0, 512, 512);

  if (ozelHazir) {
    // GERÇEK SANAT ESERİ + 5 KADEMELİ FLOAT DÖNÜŞÜMÜ (%0–10 Tersane Çıkışı: en net, canlı ve kusursuz → %92 yamalı çuval!)
    g.save();
    if (f < .10) g.filter = 'saturate(1.18) contrast(1.08) brightness(1.02)';
    else if (f < .30) g.filter = 'saturate(0.72) sepia(0.20) contrast(0.95) brightness(0.91)';
    else if (f < .55) g.filter = 'saturate(0.54) sepia(0.32) contrast(0.92) brightness(0.86)';
    else if (f < .80) g.filter = 'saturate(0.20) sepia(0.76) contrast(0.86) brightness(0.76)';
    else g.filter = 'saturate(0.08) sepia(0.96) contrast(0.82) brightness(0.68)';
    g.drawImage(ozelImg, 0, 0, 512, 512);
    g.filter = 'none';
    g.restore();

    // Yüksek floatlarda soluk eski bez / kahverengi çuval örtüsü (Tersane Çıkışı'nda sıfır sis, %100 saf sanat eseri!)
    if (f >= .30) {
      const ortuOp = f < .55 ? .18 : f < .80 ? .54 : .70;
      g.fillStyle = `rgba(116, 86, 56, ${ortuOp})`;
      g.fillRect(0, 0, 512, 512);
      // Kaba çuval dokusu taneciği
      for (let i = 0; i < 900; i++) {
        g.fillStyle = rnd() < .5 ? `rgba(25,14,6,${.04 + f * .06})` : 'rgba(220,195,155,.04)';
        g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
      }
    }
    // AAA 3D Kumaş Derinliği (sanat eserini kapatmadan): seren altı yumuşak gölge + rüzgâr karnı sıcak güneş parıltısı + ince dikey kumaş panel dikişi + kenar yaka halatı!
    const ustG = g.createLinearGradient(0, 0, 0, 68);
    ustG.addColorStop(0, 'rgba(8,6,4,.42)');
    ustG.addColorStop(1, 'rgba(8,6,4,0)');
    g.fillStyle = ustG; g.fillRect(0, 0, 512, 68);
    const karinI = g.createRadialGradient(256, 225, 24, 256, 245, 250);
    karinI.addColorStop(0, f < .15 ? 'rgba(255,244,208,.14)' : 'rgba(255,244,208,.06)');
    karinI.addColorStop(0.7, 'rgba(255,240,190,0)');
    karinI.addColorStop(1, 'rgba(10,7,4,.22)');
    g.fillStyle = karinI; g.fillRect(0, 0, 512, 512);
    // İnce dikey yelken panel dikiş hatları & yatay camadan (reef) bağ noktaları
    for (let x = 64; x < 512; x += 64) {
      g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x, 0, 1.5, 512);
      g.fillStyle = 'rgba(255,244,210,.06)'; g.fillRect(x + 1.5, 0, 1.5, 512);
    }
    for (const ry of [126, 396]) {
      g.fillStyle = 'rgba(12,8,4,.20)'; g.fillRect(10, ry, 492, 2);
      for (let x = 36; x < 492; x += 48) {
        g.fillStyle = sis ? sisYelkenTon('bag', .32) : 'rgba(218,184,110,.32)'; g.fillRect(x, ry - 4, 2.5, 11);
      }
    }
    // Kalın örgü yaka halatı (bolt-rope) kenar çerçevesi + köşe pirinç halkaları
    g.strokeStyle = f < .15 ? (sis ? sisYelkenTon('halat', .68) : 'rgba(196,154,74,.68)') : 'rgba(56,38,22,.66)';
    g.lineWidth = 9; g.strokeRect(4.5, 4.5, 503, 503);
    for (const [cx, cy] of [[14, 14], [498, 14], [14, 498], [498, 498]]) {
      g.strokeStyle = sis ? sisYelkenTon('halka') : '#d9ae4e'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, cy, 7, 0, Math.PI * 2); g.stroke();
    }
  } else {
    g.fillStyle = renk; g.fillRect(0, 0, 512, 512);

    // Kumaş panelleri & dikiş izleri
    for (let x = 0; x < 512; x += 42) {
      g.fillStyle = (x / 42) % 2 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.045)';
      g.fillRect(x, 0, 42, 512);
      g.fillStyle = f < .10 ? 'rgba(255,226,138,.24)' : `rgba(48,32,16,${.15 + f * .24})`;
      g.fillRect(x, 0, 2, 512);
    }
    // Kumaş dokuma taneciği
    for (let i = 0; i < 1300; i++) {
      g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${.03 + f * .055})` : 'rgba(255,255,255,.03)';
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
    }

    // %0–10 Tersane Çıkışı: zengin ipek parıltı kıvrımları
    if (f < .10) {
      const sh = g.createLinearGradient(0, 0, 512, 512);
      sh.addColorStop(0, 'rgba(255,255,245,.28)'); sh.addColorStop(.32, 'rgba(255,255,255,.02)');
      sh.addColorStop(.52, 'rgba(255,242,200,.22)'); sh.addColorStop(.75, 'rgba(0,0,0,.06)');
      sh.addColorStop(1, 'rgba(255,232,155,.18)');
      g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
    }
  }

  // %10–35 Tuz Görmemiş: alt ve yan kenarlarda gerçekçi ince beyaz deniz tuzu izleri
  if (f >= .10 && f < .45) {
    const tuzGuc = f < .30 ? .42 : .24;
    const altTuz = g.createLinearGradient(0, 452, 0, 512);
    altTuz.addColorStop(0, 'rgba(235,240,238,0)'); altTuz.addColorStop(1, `rgba(232,238,232,${tuzGuc})`);
    g.fillStyle = altTuz; g.fillRect(0, 452, 512, 60);
    const solTuz = g.createLinearGradient(0, 0, 38, 0);
    solTuz.addColorStop(0, `rgba(232,238,232,${tuzGuc * .82})`); solTuz.addColorStop(1, 'rgba(235,240,238,0)');
    g.fillStyle = solTuz; g.fillRect(0, 0, 38, 512);
    const sagTuz = g.createLinearGradient(474, 0, 512, 0);
    sagTuz.addColorStop(0, 'rgba(235,240,238,0)'); sagTuz.addColorStop(1, `rgba(232,238,232,${tuzGuc * .82})`);
    g.fillStyle = sagTuz; g.fillRect(474, 0, 38, 512);
  }

  // Kenar gölgesi (Tersane Çıkışı'nda sıfır karartma; %10+ kademelerde kademeli kirlenme)
  if (f >= .10) {
    const kenar = g.createRadialGradient(256, 235, 110, 256, 256, 375);
    kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, `rgba(38,22,10,${(ozelHazir ? .08 : .16) + f * .50})`);
    g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);
  }

  // Büyük, yüksek kontrastlı prosedürel yelken arması (yalnızca özel görsel yoksa çizilir!)
  if (!ozelHazir) {
  g.save(); g.translate(256, 256);
  const armaOp = f < .10 ? .98 : f < .30 ? .88 : f < .55 ? .68 : f < .80 ? .38 : .18;
  g.globalAlpha = armaOp;
  const desen = esya.desen || 'pusula';
  const ambRenk = floatRenk(esya.amblem, Math.min(.92, f * .78));
  const amb2Renk = floatRenk(esya.amblem2 || esya.amblem, Math.min(.92, f * .78));
  g.strokeStyle = ambRenk; g.fillStyle = ambRenk; g.lineJoin = 'round'; g.lineCap = 'round';
  const kontur = (fn) => {
    g.save(); g.strokeStyle = 'rgba(15,10,5,.65)'; g.lineWidth = 22; fn('stroke'); g.restore();
    fn('fill');
  };
  if (desen === 'sade') {
    // Özel yelkensiz sade keten gemi yelkeni (arma yok)
  } else if (desen === 'kurukafa') {
    g.lineWidth = 24;
    g.beginPath(); g.moveTo(-145, -110); g.lineTo(145, 130); g.moveTo(145, -110); g.lineTo(-145, 130); g.stroke();
    kontur(m => { g.beginPath(); g.arc(0, -18, 92, Math.PI * .82, Math.PI * 2.18); g.lineTo(54, 92); g.lineTo(-54, 92); g.closePath(); g[m](); });
    g.fillStyle = 'rgba(18,12,8,.92)';
    g.beginPath(); g.ellipse(-34, -14, 22, 24, 0, 0, 6.283); g.ellipse(34, -14, 22, 24, 0, 0, 6.283); g.fill();
    g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, 42); g.lineTo(14, 42); g.closePath(); g.fill();
    for (let tx = -32; tx <= 32; tx += 16) g.fillRect(tx - 3, 62, 6, 26);
  } else if (desen === 'tac') {
    g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 158, 0, 6.283); g.stroke();
    kontur(m => {
      g.beginPath(); g.moveTo(-112, 76); g.lineTo(-128, -56); g.lineTo(-56, 4); g.lineTo(0, -96); g.lineTo(56, 4); g.lineTo(128, -56); g.lineTo(112, 76); g.closePath(); g[m]();
    });
    g.fillStyle = amb2Renk;
    g.fillRect(-108, 86, 216, 24);
    [-126, 0, 126].forEach((cx, ci) => { g.beginPath(); g.arc(cx, ci === 1 ? -112 : -72, 16, 0, 6.283); g.fill(); });
  } else if (desen === 'capa') {
    g.lineWidth = 26;
    g.beginPath(); g.moveTo(0, -118); g.lineTo(0, 126); g.moveTo(-78, -64); g.lineTo(78, -64); g.stroke();
    g.beginPath(); g.arc(0, -140, 26, 0, 6.283); g.stroke();
    g.beginPath(); g.arc(0, 28, 114, .22 * Math.PI, .78 * Math.PI); g.stroke();
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 96, 108); g.lineTo(s * 136, 68); g.lineTo(s * 72, 70); g.closePath(); g.fill(); });
  } else if (desen === 'gunes') {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283, rOut = i % 2 ? 172 : 138;
      g.beginPath(); g.moveTo(Math.cos(a - .16) * 76, Math.sin(a - .16) * 76); g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut); g.lineTo(Math.cos(a + .16) * 76, Math.sin(a + .16) * 76); g.closePath(); g.fill();
    }
    kontur(m => { g.beginPath(); g.arc(0, 0, 74, 0, 6.283); g[m](); });
    g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 34, 0, 6.283); g.fill();
  } else if (desen === 'simsek') {
    g.lineWidth = 16;
    g.beginPath(); g.moveTo(0, -148); g.lineTo(120, -96); g.lineTo(106, 48); g.lineTo(0, 152); g.lineTo(-106, 48); g.lineTo(-120, -96); g.closePath(); g.stroke();
    kontur(m => { g.beginPath(); g.moveTo(24, -108); g.lineTo(-56, 8); g.lineTo(6, 8); g.lineTo(-26, 112); g.lineTo(62, -12); g.lineTo(0, -12); g.closePath(); g[m](); });
  } else {
    // Keskin 8 uçlu Altın Pusula Yıldızı (görseldeki gibi keskin çift tonlu pusula!)
    const yildiz = (r1, r2, n, c, don) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    g.save(); g.strokeStyle = 'rgba(20,10,4,.55)'; g.lineWidth = 10;
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 36 : 168; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.restore();
    yildiz(168, 34, 4, ambRenk, -Math.PI / 2);
    yildiz(106, 24, 4, amb2Renk, -Math.PI / 4);
    g.fillStyle = '#3b240b'; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
  }
  // %35+ armada yıpranma çizikleri
  if (f >= .35) {
    g.fillStyle = renk;
    for (let i = 0; i < Math.floor(f * 26); i++) {
      g.fillRect((rnd() - .5) * 280, (rnd() - .5) * 280, 8 + rnd() * 26, 4 + rnd() * 10);
    }
  }
  g.restore();
  } // (!ozelHazir sonu)

  // Yüzde dilimine göre belirgin dikişli çuval/bez yamaları (resimdeki yerlere benzer doğal dağılım)
  const sabitYama = [
    [332, 362, 74, 68, .12],
    [296, 86, 82, 66, -.10],
    [98, 330, 86, 76, .08],
    [136, 98, 84, 72, -.14],
    [354, 246, 78, 86, .16],
    [156, 376, 94, 74, -.09]
  ];
  const yamaTonlar = ['#b4936a', '#8c6a45', '#a68258', '#785838', '#9c7850', '#6d4e30'];
  for (let i = 0; i < yamaSayi; i++) {
    const sy = sabitYama[i % sabitYama.length];
    const px = sy[0] + (rnd() - .5) * 32, py = sy[1] + (rnd() - .5) * 32;
    const pw = sy[2] + (rnd() - .5) * 16, ph = sy[3] + (rnd() - .5) * 16;
    const rot = sy[4] + (rnd() - .5) * .12;
    g.save(); g.translate(px + pw / 2, py + ph / 2); g.rotate(rot);
    g.fillStyle = 'rgba(14,8,4,.36)'; g.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph);
    g.fillStyle = yamaTonlar[i % yamaTonlar.length];
    g.globalAlpha = .86 + f * .12;
    g.fillRect(-pw / 2, -ph / 2, pw, ph);
    // Kaba çuval dokusu çizgileri
    g.strokeStyle = 'rgba(35,22,10,.30)'; g.lineWidth = 1.6;
    for (let xx = -pw / 2 + 6; xx < pw / 2; xx += 7) { g.beginPath(); g.moveTo(xx, -ph / 2); g.lineTo(xx, ph / 2); g.stroke(); }
    for (let yy = -ph / 2 + 6; yy < ph / 2; yy += 7) { g.beginPath(); g.moveTo(-pw / 2, yy); g.lineTo(pw / 2, yy); g.stroke(); }
    // Koyu kalın yama dikişleri (çapraz iplikler)
    g.globalAlpha = .94; g.strokeStyle = '#241509'; g.lineWidth = 3; g.strokeRect(-pw / 2, -ph / 2, pw, ph);
    g.lineWidth = 2.4;
    for (let xx = -pw / 2 + 8; xx < pw / 2 - 4; xx += 11) {
      g.beginPath(); g.moveTo(xx, -ph / 2 - 5); g.lineTo(xx, -ph / 2 + 5); g.moveTo(xx, ph / 2 - 5); g.lineTo(xx, ph / 2 + 5); g.stroke();
    }
    for (let yy = -ph / 2 + 8; yy < ph / 2 - 4; yy += 11) {
      g.beginPath(); g.moveTo(-pw / 2 - 5, yy); g.lineTo(-pw / 2 + 5, yy); g.moveTo(pw / 2 - 5, yy); g.lineTo(pw / 2 + 5, yy); g.stroke();
    }
    g.restore();
  }

  // %35+ hafif kir, %55+ barut isi bulutları, %80+ yoğun siyah yanık izleri!
  if (f >= .35) {
    const isSayi = f < .55 ? 3 : f < .80 ? 7 : 12;
    for (let i = 0; i < isSayi; i++) {
      const ix = 40 + rnd() * 432, iy = 40 + rnd() * 432, ir = 40 + rnd() * (f >= .80 ? 96 : 68);
      const gr = g.createRadialGradient(ix, iy, 6, ix, iy, ir);
      const op = f < .55 ? .24 : f < .80 ? .48 : .74;
      gr.addColorStop(0, `rgba(18,12,8,${op})`); gr.addColorStop(1, 'rgba(18,12,8,0)');
      g.fillStyle = gr; g.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
    }
  }

  // %55–80: alt kenarda hafif tırtıklanma · %80–100: GERÇEK şeffaf gülle delikleri ve derin alt kenar yırtıkları!
  if (f >= .55) {
    if (f >= .78) {
      const delik = Math.floor(4 + (f - .78) * 28);
      for (let i = 0; i < delik; i++) {
        const dx = 72 + rnd() * 368, dy = 96 + rnd() * 320, dr = 11 + rnd() * 17;
        g.save();
        // Gülle deliği etrafı kara yanık halka
        const yg = g.createRadialGradient(dx, dy, dr * .8, dx, dy, dr + 20);
        yg.addColorStop(0, 'rgba(18,10,5,.92)'); yg.addColorStop(1, 'rgba(18,10,5,0)');
        g.fillStyle = yg; g.beginPath(); g.arc(dx, dy, dr + 20, 0, 6.283); g.fill();
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        g.beginPath(); g.arc(dx, dy, dr, 0, 6.283); g.fill();
        g.restore();
      }
    }
    const yirtik = f >= .80 ? 11 : 4;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let i = 0; i < yirtik; i++) {
      const yx = 24 + rnd() * 464, yw = (f >= .80 ? 22 : 14) + rnd() * 32, yh = (f >= .80 ? 32 : 12) + rnd() * (f >= .80 ? 56 : 18);
      g.beginPath(); g.moveTo(yx - yw / 2, 512); g.lineTo(yx, 512 - yh); g.lineTo(yx + yw / 2, 512); g.closePath(); g.fill();
    }
    g.restore();
  }

  // Kenar halatı / %0–10'da çift altın dikişli parlak kraliyet şeridi (özel sanat eserlerinde kendi altın çerçevesi korunur!)
  if (!ozelHazir) {
    if (f < .10) {
      g.strokeStyle = '#f5d26b'; g.lineWidth = 9; g.strokeRect(5, 5, 502, 502);
      g.setLineDash([10, 6]); g.strokeStyle = 'rgba(255,248,200,.95)'; g.lineWidth = 3; g.strokeRect(18, 18, 476, 476);
      g.setLineDash([]);
    } else {
      g.fillStyle = 'rgba(54,38,22,.65)';
      g.fillRect(0, 0, 512, 9); g.fillRect(0, 0, 7, 512); g.fillRect(505, 0, 7, 512);
      if (f < .78) g.fillRect(0, 503, 512, 9);
    }
  }
}

export function floatYelkenDokusu(esya) {
  const t = doku(1024, 1024, g => {
    g.save();
    g.imageSmoothingQuality = 'high';
    g.scale(2, 2);
    cizFloatYelkenTuval(g, esya);
    g.restore();
  });
  t.anisotropy = 8;
  return t;
}

export function floatYelkenOnizlemeURL(esya) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d'); g.scale(.5, .5);
  cizFloatYelkenTuval(g, esya);
  return cv.toDataURL('image/png');
}

// Özel 1:1 yelken görselinin kenar/zemin kumaş rengini bir kez örnekler (ön üçgen flok & arka randa her zaman tam uyumlu olsun!)
const gorselBaskinRenkCache = new Map();
// Altın bordürü kumaş rengini açık gösteren yelkenler: üçgen yelkenler ölçüm yerine bezin kendi rengini alır
const KUMAS_SABIT = { lotus_hukumdari: '#1c2627' };
export function gorselKumasRengi(gorselId, yedek = '#dfd5be') {
  if (!gorselId) return yedek;
  if (KUMAS_SABIT[gorselId]) return KUMAS_SABIT[gorselId];
  if (gorselBaskinRenkCache.has(gorselId)) return gorselBaskinRenkCache.get(gorselId);
  const img = yelkenImgTalepEt(gorselId);
  if (!img) return yedek;
  try {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    let r = 0, gg = 0, b = 0, n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x >= 4 && x <= 11 && y >= 4 && y <= 11) continue; // orta amblem hariç kumaş rengi
      const i = (y * 16 + x) * 4;
      if (d[i + 3] < 160) continue; // dış şeffaf kenar piksellerini atla
      r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
    }
    if (!n) return yedek;
    const h = v => Math.max(0, Math.min(255, Math.round(v / (n || 1)))).toString(16).padStart(2, '0');
    const hex = '#' + h(r) + h(gg) + h(b);
    gorselBaskinRenkCache.set(gorselId, hex);
    return hex;
  } catch { return yedek; }
}

// Yelken & flok dokularını tek seferlik önbellekte tut (yelken değiştirirken 0 ms geçiş & 0 GC baskısı!)
const yelkenDokuCache = new Map();
const flokDokuCache = new Map();
// Yelken görseli yeniden yüklendiğinde (canlı Elit Yelken güncellemesi) eski dokular ve kumaş rengi atılır.
export function yelkenDokuOnbellegiTemizle() {
  for (const d of yelkenDokuCache.values()) d.dispose();
  yelkenDokuCache.clear();
  gorselBaskinRenkCache.clear();
}

// Renk panelinde işleme rengi değişince Sis Hayaleti'nin eski dokuları atılır, sonraki boyamada yenisi çizilir
export function sisYelkenDokuTemizle() {
  for (const [c, uyar] of [[yelkenDokuCache, k => k.startsWith('sis_hayaleti_amiral:')], [flokDokuCache, k => k.endsWith(':goz')]])
    for (const [k, d] of [...c]) if (uyar(k)) { d.dispose(); c.delete(k); }
}

// Gemi yelkeninin TEK çizim yolu: kendi gemin ve diğer oyuncuların gemileri bu fonksiyonla boyanır.
// Doku yalnız (gorselId, kumaş rengi, float) ile belirlenir; aşınma tohumu sabittir, böylece herkes aynı yelkeni görür.
const GEMI_YELKEN_TOHUM = 701;
export function yelkenMatBoya(ym, yd, esya) {
  if (!ym || !yd || !esya) return;
  const f = Math.max(0, Math.min(1, esya.float ?? .22));
  const temelHex = esya.gorselId ? gorselKumasRengi(esya.gorselId, esya.temelRenk || '#dfd5be') : (esya.temelRenk || '#dfd5be');
  const renk = floatRenk(temelHex, f);
  const fKod = Math.round(f * 100);
  const ozelHazir = !!(esya.gorselId && yelkenImgTalepEt(esya.gorselId));
  const yKey = `${esya.gorselId || temelHex}:${temelHex}:${fKod}:${ozelHazir ? 1 : 0}`;
  let d = yelkenDokuCache.get(yKey);
  if (!d) {
    d = floatYelkenDokusu({ gorselId: esya.gorselId || '', temelRenk: temelHex, float: fKod / 100, tohum: GEMI_YELKEN_TOHUM });
    // Çıkarılan doku dispose edilir; hâlâ kullanan bir gemi varsa three.js onu tuvalinden yeniden yükler.
    if (yelkenDokuCache.size > 64) { const ilk = yelkenDokuCache.keys().next().value; yelkenDokuCache.get(ilk)?.dispose(); yelkenDokuCache.delete(ilk); }
    yelkenDokuCache.set(yKey, d);
  }
  ym.map = ym.emissiveMap = d;
  ym.color.set(0xffffff);
  ym.roughness = f < .10 ? .48 : Math.min(.96, .78 + f * .18);
  ym.metalness = f < .10 ? .10 : 0;
  ym.emissive.set(0xfff6e2);
  const ymBazEm = f < .10 ? .24 : f < .28 ? .11 : f < .45 ? .04 : 0;
  ym.emissiveIntensity = ymBazEm;
  _yelkenKumasBagla(ym, ymBazEm, false);

  // Ön üçgen flok & arka randa: aynı kumaş rengi + Float aşınması
  // Sis Hayaleti'nin üçgen yelkenleri kendi dokulu çapraz kumaşını giyer; kendi gemin, diğer oyuncular ve market kartı aynı yoldan geçer
  yd.map = flokDokusuAl(renk, f, esya.flokStil ?? (esya.gorselId === 'sis_hayaleti_amiral' ? 'goz' : ''));
  yd.color.set(0xffffff);
  yd.emissive.set(f < .20 ? renk : '#000000');
  const ydBazEm = f < .10 ? .14 : f < .20 ? .06 : 0;
  yd.emissiveIntensity = ydBazEm;
  yd.roughness = ym.roughness;
  _yelkenKumasBagla(yd, ydBazEm, true);
}

// Envanterden seçilen/sürüklenen yelkeni ana geminin TÜM yelkenlerine (ana kareler + ön üçgen flok + arka randa) anında uygular.
export function yelkenFloatUygula(esya) {
  yelkenMatBoya(M.yelken, M.yelkenDuz, esya);
  if (esya) sonAnaYelken = esya;
  if (anaFirkateynMat && esya) firkateynGiydir(anaFirkateynMat, esya);
  if (anaKalyonMat) kalyonYelkenGiydir(anaKalyonMat, esya || 'orijinal');
  if (anaRuzgarMat) ruzgarYelkenGiydir(anaRuzgarMat, esya);
}

export function flokDokusuAl(renk, f = 0, stil = '') {
  const fKod = Math.round(f * 100);
  const fKey = `${renk}:${fKod}:${stil}`;
  let fd = flokDokuCache.get(fKey);
  if (!fd) {
    fd = stil === 'goz' ? gozFlokDokusu(f) : flokDokusu(renk, f);
    if (flokDokuCache.size > 48) { const ilk = flokDokuCache.keys().next().value; flokDokuCache.get(ilk)?.dispose(); flokDokuCache.delete(ilk); }
    flokDokuCache.set(fKey, fd);
  }
  return fd;
}

export const SABIT = {
  altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }),
  guverte: HD_MESE_GUVERTE,
  kahve: new THREE.MeshStandardMaterial({ color: 0x352417, roughness: .8 })
};
function sabitle(e, yelkenMat, kaplamaMat) {
  if (yelkenMat) _yelkenKumasBagla(yelkenMat, yelkenMat.emissiveIntensity || 0, false);
  e.traverse(o => {
    if (o.material === M.yelken || o.material === M.yelkenDuz) { if (o.material === M.yelken) o.geometry = o.geometry.clone(); o.material = yelkenMat; }
    else if (o.material === M.altin) o.material = SABIT.altin;
    else if (o.material === M.siyah) o.material = SABIT.siyah;
    else if (o.material === M.kahve) o.material = SABIT.kahve;
    else if (Array.isArray(o.material)) o.material = [kaplamaMat, kaplamaMat, SABIT.guverte, M.koyu, kaplamaMat, kaplamaMat];
  });
}

// 6 Çeşit Güncel Modern NPC Gemi Prototipi Havuzu (Oyun boyunca YALNIZCA 1 KEZ üretilir; tüm NPC'ler bu 6 modern geometriyi paylaşır!)
const MODERN_NPC_PROTO_CACHE = new Map();
const NPC_YELKEN_MAT_CACHE = new Map();
const NPC_BAYRAK_MAT_CACHE = new Map();

export function modernNpcPrototipAl(tipId = 'korvet') {
  const anahtar = MODERN_NPC_SABLONLAR[tipId] ? tipId : 'korvet';
  let proto = MODERN_NPC_PROTO_CACHE.get(anahtar);
  if (!proto) {
    const s = MODERN_NPC_SABLONLAR[anahtar];
    const gt = GOVDE_TIPLERI.find(g => g.id === s.govdeTip) || GOVDE_TIPLERI[0];
    const uC = gt ? gt.boyC : s.govdeUzunluk;
    const grup = new THREE.Group(); grup.rotation.order = 'YXZ';
    const govde = gemiGovdeYap(uC, gt);
    govde.userData.npcGovde = true;
    grup.userData.boyC = uC;
    grup.userData.enC = gt ? gt.enC : 1;
    const arma = yelkenArmasiYap({ ...s, govdeUzunluk: uC, arma: gt?.arma });
    const golge = sabitGolgeYap(uC);
    grup.add(govde, arma.grup, golge);
    grup.traverse(o => {
      if (!o.isMesh || o.userData?.sabitGolge) return;
      if (o.geometry === arma.bayrakG || o.userData?.bayrak) o.userData.rol = 'bayrak';
      else if (o.material === M.yelken) o.userData.rol = 'yelken';
      else if (o.material === M.yelkenDuz) o.userData.rol = 'yelkenDuz';
      else if (o.material === M.altin) o.userData.rol = 'altin';
      else if (o.material === M.siyah) o.userData.rol = 'siyah';
      else if (o.material === M.kahve) o.userData.rol = 'kahve';
      else if (Array.isArray(o.material)) o.userData.rol = 'govde';
    });
    proto = grup;
    MODERN_NPC_PROTO_CACHE.set(anahtar, proto);
  }
  return proto;
}

// Genel NPC'ler için koyu eskitme gövde & SV.2 Tuz Görmemiş dokulu yelken materyali (parlamayan gerçekçi kumaş!)
const NPC_KOYU_GOVDE = new THREE.MeshStandardMaterial({
  map: govdeDokusu({ bitis: 'eskitme', govde: '#221812', guverte: '#2e2017', serit: '#96723c', susleme: '#b88f4c', direk: '#140e0a' }),
  roughness: .64, metalness: .12
});
NPC_KOYU_GOVDE.polygonOffset = true; NPC_KOYU_GOVDE.polygonOffsetFactor = 1; NPC_KOYU_GOVDE.polygonOffsetUnits = 1;

// Düşman gemisi: 3D GLB 3-materyalli tek kalıp gövde (3 Draw Call) + yüksek seviyelerde Float SV.3 Tersane Çıkışı yelken!
export function dusmanGemisi(ana, stil = {}) {
  const sv = stil.sv || 1;
  const protoTip = stil.protoTip
    || (stil.tip === 'boss' ? 'elit' : stil.tip === 'buyuk' ? (sv >= 6 ? 'amiral' : 'avci') : sv >= 4 ? 'kalyon' : 'korvet');
  const yRenk = stil.yelken ?? 0xd8cdb8;
  const bRenk = stil.bayrak ?? 0xb3261e;
  const yHex = typeof yRenk === 'number' ? '#' + yRenk.toString(16).padStart(6, '0') : String(yRenk);
  const f = typeof stil.float === 'number' ? stil.float : ((stil.tip === 'boss' || stil.tip === 'buyuk' || sv >= 5) ? 0.04 : 0.22);
  const gorselId = stil.gorselId || (stil.tip === 'boss' ? 'sancak_amiral' : null);
  const yKey = `${yHex}:${gorselId || ''}:${Math.round(f * 100)}`;
  let ym = NPC_YELKEN_MAT_CACHE.get(yKey);
  if (!ym) {
    const yd = floatYelkenDokusu({ gorselId, temelRenk: yHex, amblem: '#2a1810', amblem2: '#e2c484', desen: 'kurukafa', float: f, tohum: 702 });
    const tersaneMi = f < 0.10;
    ym = new THREE.MeshStandardMaterial({
      map: yd,
      emissiveMap: tersaneMi ? yd : null,
      color: 0xffffff,
      emissive: tersaneMi ? 0xffffff : 0x000000,
      emissiveIntensity: tersaneMi ? 0.14 : 0,
      roughness: tersaneMi ? 0.56 : 0.88,
      metalness: tersaneMi ? 0.08 : 0,
      side: THREE.DoubleSide,
      alphaTest: 0.42
    });
    NPC_YELKEN_MAT_CACHE.set(yKey, ym);
  }
  let bm = NPC_BAYRAK_MAT_CACHE.get(bRenk);
  if (!bm) {
    bm = new THREE.MeshStandardMaterial({ color: bRenk, side: THREE.DoubleSide, roughness: .78 });
    NPC_BAYRAK_MAT_CACHE.set(bRenk, bm);
  }
  const e = modernNpcPrototipAl(protoTip).clone();
  e.rotation.order = 'YXZ';
  e.traverse(o => {
    if (!o.isMesh || o.userData?.sabitGolge) return;
    const rol = o.userData?.rol;
    if (rol === 'yelken' || rol === 'yelkenDuz') o.material = ym;
    else if (rol === 'bayrak') o.material = bm;
    else if (rol === 'altin') o.material = SABIT.altin;
    else if (rol === 'siyah') o.material = SABIT.siyah;
    else if (rol === 'kahve') o.material = SABIT.kahve;
    else if (rol === 'govde') o.material = [NPC_KOYU_GOVDE, NPC_KOYU_GOVDE, SABIT.guverte, M.koyu, NPC_KOYU_GOVDE, NPC_KOYU_GOVDE];
  });
  const govde = e.children.find(c => c.userData?.npcGovde);
  const glbCfg = NPC_GLB_HARITA[protoTip] || NPC_GLB_HARITA.korvet;
  if (govde && glbCfg) {
    glbGovdeYerlestir(govde, { ...glbCfg, tema: stil.glbTema || (stil.tip === 'boss' ? 'kraliyet' : 'korsan') });
  }
  return e;
}

// Limanda demirli küçük tekne (yelkenler toplanmış).
const TEKNE_YELKEN = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: .9, side: THREE.DoubleSide });
export function tekne(ana) {
  const b = ana.grup.clone(); sabitle(b, TEKNE_YELKEN, M.kahveYan); b.scale.setScalar(.42);
  b.traverse(o => { if (o.material === TEKNE_YELKEN) o.scale.y = .15; }); b.rotation.order = 'YXZ'; return b;
}

// 4-noktalı hidrostatik su fiziği: gemi dalgaların içinde ataletle yüzüp süzülür, dönüşte hıza göre yan yatar, top ateşinde geri teper.
export function gemiPoz(mesh, s, t, oyuncu, dt = 1 / 60) {
  const c = Math.cos(s.h), sn = Math.sin(s.h);
  const olcek = s.gemiOlcek || (s.tip === 'boss' ? 1.42 : s.tip === 'buyuk' ? 1.24 : s.tip === 'tuccar' ? .86 : 1);
  const L = 7.4 * olcek, W = 2.9 * olcek;
  // Merkez + Pruva / Kıç + İskele / Sancak gerçek dalga örneklemesi
  const h0 = dalga(s.x, s.z, t);
  const hf = dalga(s.x + c * L, s.z - sn * L, t);
  const hb = dalga(s.x - c * L, s.z + sn * L, t);
  const hs1 = dalga(s.x + sn * W, s.z + c * W, t);
  const hs2 = dalga(s.x - sn * W, s.z - c * W, t);
  const sk = s.hp > 0 ? 0 : s.dead;

  // 1-C Top ateşi geri tepme (recoil) yay-sönüm fiziği: Q/E yan yatma, W pruva geri tepmesi
  const step = Math.min(.05, dt || 1 / 60);
  if (s.recoilRoll || s.recoilRollV) {
    s.recoilRollV += (-s.recoilRoll * 28 - s.recoilRollV * 5.2) * step;
    s.recoilRoll += s.recoilRollV * step;
    if (Math.abs(s.recoilRoll) < .0008 && Math.abs(s.recoilRollV) < .002) { s.recoilRoll = 0; s.recoilRollV = 0; }
  }
  if (s.recoilPitch || s.recoilPitchV) {
    s.recoilPitchV += (-s.recoilPitch * 24 - s.recoilPitchV * 5.0) * step;
    s.recoilPitch += s.recoilPitchV * step;
    if (Math.abs(s.recoilPitch) < .0008 && Math.abs(s.recoilPitchV) < .002) { s.recoilPitch = 0; s.recoilPitchV = 0; }
  }

  // Ağırlıklı kaldırma yüksekliği + yumuşak su ataleti (heave damping) — gemi suya gömülü ve organik süzülür!
  const hizOran = Math.min(1.25, (s.v || 0) / 15);
  const hOrt = h0 * .44 + (hf + hb) * .18 + (hs1 + hs2) * .10;
  const dalgaNefes = Math.sin(t * (1.85 + hizOran * .55) + (s.ph || 0)) * (.15 + hizOran * .07);
  const suCekimi = .78 * olcek + hizOran * .18;
  const hedefY = hOrt * .86 - suCekimi + dalgaNefes;
  const yYum = 1 - Math.exp(-6.5 * step);
  if (s.suY === undefined || Number.isNaN(s.suY)) s.suY = hedefY;
  else s.suY += (hedefY - s.suY) * yYum;

  // Dalga eğimine yumuşak pitch (baş-kıç vurma) + hızlanınca hafif burun kalkışı
  const hizPruva = hizOran * .048 + Math.sin(t * 2.4 + (s.ph || 0)) * (.016 + hizOran * .014);
  const hedefPitch = Math.atan((hf - hb) / (L * 2)) * 1.18 + hizPruva;
  const pYum = 1 - Math.exp(-5.6 * step);
  if (s.pitch === undefined || Number.isNaN(s.pitch)) s.pitch = hedefPitch;
  else s.pitch += (hedefPitch - s.pitch) * pYum;

  // Gerçek yan dalga yalpalaması + hem oyuncu hem NPC'de dönüşte dengeli yan yatış (-%15 azami tavan)
  const dalgaRoll = -Math.atan((hs1 - hs2) / (W * 2)) * .48;
  const hamDonus = (s.turn || 0) * (.044 + hizOran * .032) + (oyuncu ? 0 : .017 * Math.sin(t * 1.35 + (s.ph || 0)));
  const donusYatis = Math.max(-.11, Math.min(.11, hamDonus));
  const hedefRoll = Math.max(-.16, Math.min(.16, dalgaRoll + donusYatis));
  const rYum = 1 - Math.exp(-(oyuncu ? 5.0 : 4.6) * step);
  if (s.roll === undefined || Number.isNaN(s.roll)) s.roll = hedefRoll;
  else s.roll += (hedefRoll - s.roll) * rYum;

  // Dinamik kale gemisi doğuş yükselişi (1.0 sn → 0): dalgaların içinden pürüzsüz yükseliş!
  let dogusY = 0, dogusPitch = 0;
  if (s.dogusT > 0) {
    s.dogusT = Math.max(0, s.dogusT - step);
    const e2 = s.dogusT * s.dogusT;
    dogusY = -4.6 * e2;
    dogusPitch = 0.20 * e2;
  }

  mesh.position.set(s.x, s.suY + (mesh.userData.suUstu || 0) - sk * 1.4 + dogusY, s.z);
  mesh.rotation.y = s.h;
  mesh.rotation.z = s.pitch + sk * .065 + (s.recoilPitch || 0) + dogusPitch;
  mesh.rotation.x = (s.roll + (s.recoilRoll || 0)) * (mesh.userData.yatisC || 1) + Math.min(.55, sk * .18);
  mesh.visible = sk < 3.25;
  return hOrt;
}

// Yelkenler hep rüzgârla dolu (şişkinlik bir kez hesaplanır); her karede yalnız hafif nefes payı. Performans için köşe güncellemesi yok.
export function yelkenSisir(geo, bl) {
  const p = geo.attributes.position, b = geo.userData.base; if (!b || b.length !== p.count) return;
  for (let i = 0; i < b.length; i++) { p.setX(i, b[i][2] * bl); p.setZ(i, b[i][0] * (1 - .06 * bl * b[i][2])); }
  p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
export function yelkenGuncelle(ana, s, t, fr) {
  if (fr & 1) return; // Her 2 karede bir bayrak dalgalanması → CPU vertex upload %50 azalır, görsel akıcılık aynı
  kalyonFenerGuncelle(t);
  if (ana.bayrakG.userData.olumFlama) return babaFlamaDalga(ana.bayrakG, t);
  if (ana.bayrakG.userData.flama) return flamaDalga(ana.bayrakG, t);
  const fp = ana.bayrakG.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 2.6 - t * 7) * .18 * x); }
  fp.needsUpdate = true; ana.bayrak.rotation.y = Math.PI; // bayrak kıça doğru dalgalanır
}

// Sahneden kalıcı olarak silinen gemi/NPC'nin yalnızca kendisine ait (paylaşımsız) GPU kaynaklarını temizler.
// Paylaşımlı GLB prototip geometrilerine ve modül düzeyi materyal önbelleklerine (M.*, GLB_MAT_CACHE) asla dokunmaz!
export function gemiKaynakTemizle(kok) {
  if (!kok) return;
  const ud = kok.userData;
  if (ud) {
    const matSil = m => {
      if (!m || !m.isMaterial || m === M.yelken || m === M.yelkenDuz) return;
      YELKEN_MAT_KAYIT.delete(m);
      m.dispose();
    };
    matSil(ud.yelkenMat);
    matSil(ud.yelkenDuzMat);
    for (const grup of [ud.firkateynMat, ud.kalyonMat, ud.ruzgarMat]) {
      if (grup && typeof grup === 'object') Object.values(grup).forEach(matSil);
    }
    ud.yelkenMat = ud.yelkenDuzMat = ud.firkateynMat = ud.kalyonMat = ud.ruzgarMat = null;
  }
  const glbIcindeMi = o => {
    for (let p = o; p && p !== kok; p = p.parent) if (p.userData?.glbModel) return true;
    return false;
  };
  const silGeo = new Set();
  kok.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData?.parlamaKatmani) {
      if (Array.isArray(o.material)) o.material.forEach(m => m?.dispose?.());
      else o.material?.dispose?.();
      return;
    }
    if (o.geometry && !o.userData?.glbPaylasimli && !glbIcindeMi(o)) {
      const tekilGeo = !!(o.userData?.birlesikGeo || o.userData?.bayrak || o.geometry.userData?.flama);
      if (tekilGeo && !silGeo.has(o.geometry)) {
        silGeo.add(o.geometry);
        o.geometry.dispose();
      }
    }
  });
}
