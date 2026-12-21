// KRALİYET SAVAŞ KALYONU — AAA SÜRÜMÜ GÖVDE:
// • 2K yıpranmış ahşap + perçinli çelik + barok kabartmalı kraliyet altını gövde PBR dokusu (su hattı tuz/yosun eskitmeli)
// • Triplanar dövme metal & eskitilmiş bronz normalMap + roughnessMap (oyuncak plastikliği sıfır!)
// • 3 katlı gerçek derin gömülü zırhlı top yuvaları (ahşap/demir kasalı alt batarya, sekizgen zırh plakalı çelik batarya, barok altın taçlı üst batarya)
// • Anatomik keskin oyma gümüş kurukafa koçbaşı, kanatlı barok armalı kalkan ve vitray pencereli kubbeli kıç köşkü.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipSerit, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { PARCA, SERIT } from './paladinKalip.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// ---- Gövde yüzeyi: s kıçtan (0) pruvaya (1), y yükseklik ----
// B · Düz Borda: yalnız gövde -%8 (GOVDE_OLCEK = .92), ince paralel bel, düz top hattı ve gömülü kıç son topları
const GOVDE_OLCEK = .92;
const TABAN = -2.2, YARI_EN = 3.08;
const SU = -.15;

const xHam = y => -13.4 - .20 * (y - 1.2);
const xBas = y => 7.6 + 5.9 * Math.pow(Math.max(0, (y + 2.2) / 8.2), .54);
const KIC = { kalkis: 2.38, bas: .42, us: 1.75, kasara: 1.18, ust: .86, dar: .78 };
const KB = -8.6;
const xKic = y => -12.1 - .22 * (y - 1.2) + 1.55 * (1 - st(-.3, 2.0 + KIC.kalkis, y));
const xs = (s, y) => {
  const x = R(xHam(y), xBas(y), s);
  return x >= KB ? x : x + (xKic(y) - xHam(y)) * Math.pow((KB - x) / (KB - xHam(y)), 1.25);
};

// Ana kavis: heybetli 3 batarya yüksekliği
const sal = s => 5.12 + 1.16 * Math.pow(Math.max(0, (s - .46) / .54), 1.95) + KIC.kalkis * Math.pow(Math.max(0, (KIC.bas - s) / KIC.bas), KIC.us);
const KIRIK = { bas: .775, kic: .29, ust: .178 };
const kupeste = s => sal(s)
  + .60 * st(KIRIK.bas - .03, KIRIK.bas + .025, s)
  + KIC.kasara * st(KIRIK.kic + .045, KIRIK.kic - .015, s)
  + KIC.ust * st(KIRIK.ust + .035, KIRIK.ust - .025, s);

const DUMEN_Y = R(sal(KIRIK.kic), sal(KIRIK.ust), .72) + KIC.kasara - .58;
const guverteY = s => s > KIRIK.bas
  ? sal(s) + .10
  : s > KIRIK.kic
    ? sal(s) - 1.04
    : s > KIRIK.ust
      ? DUMEN_Y
      : R(sal(KIRIK.ust), sal(s), .45) + KIC.kasara + KIC.ust - .64;

function yariEn(s, y) {
  const t = kis((y + 2.2) / 8.5);
  // Paralel ve düz orta savaş bordası (tombul fıçı hissi gider, toplar hizalı durur)
  const q = Math.max(0, (s - .5905) / .4095), p = Math.max(0, 1 - s / .358);
  const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.869 + .58 * t)), .96 - .20 * t);
  const kic = 1 - (.16 + .62 * Math.pow(1 - t, 1.85)) * Math.pow(p, 1.752);
  const kesit = y < 2.0
    ? Math.pow(Math.sin(Math.PI / 2 * kis((y + 2.2) / 4.2)), .561)
    : 1 - .1275 * Math.pow(kis((y - 2.0) / 5.0), 1.32);
  // Su hattı kıç incelmesi (run of the hull): alt gövdeyi dümen bodoslamasına doğru zarifçe toplar
  const a = Math.max(0, 1 - s / .38), ust = sal(s) - 2.55;
  const alt = a && y < ust ? 1 - KIC.dar * Math.pow(a, 1.35) * st(0, 1, (ust - y) / (ust - SU)) : 1;
  return YARI_EN * bas * kic * kesit * alt;
}

const nokta = (s, y, d = 0) => { const p = V(xs(s, y), y, yariEn(s, y)); return d ? p.addScaledVector(dik(s, y), d) : p; };
function dik(s, y) {
  const e = .004, a = nokta(Math.max(0, s - e), y), b = nokta(Math.min(1, s + e), y), c = nokta(s, y - .03), d = nokta(s, y + .03);
  const n = b.sub(a).cross(d.sub(c)); if (n.z < 0) n.negate(); n.y *= .30; return n.normalize();
}

const BURUN_S = .89, BURUN_UST = sal(BURUN_S) + .56;
const agizEgri = new THREE.CubicBezierCurve3(V(11.35, SU, 0), V(12.85, 1.05, 0), V(13.85, 3.6, 0), V(14.85, 6.52, 0));
function burunHam(u, v) {
  const y = R(SU, BURUN_UST, v), a = nokta(BURUN_S, y);
  const yon = a.clone().sub(nokta(BURUN_S - .01, y - (sal(BURUN_S) - sal(BURUN_S - .01)))).normalize();
  const e = agizEgri.getPoint(kis(v)); e.z = .08;
  const L = Math.min(a.distanceTo(e) * .52, yon.z < 0 ? (a.z - .14) / -yon.z : 9);
  const c = a.clone().addScaledVector(yon, L), w = 1 - u;
  return a.multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(e, u * u);
}
function burun(u, v, d = 0, dy = 0) {
  const p = burunHam(u, v); if (!d && !dy) return p;
  const k = .01, ul = burunHam(Math.min(1, u + k), v).sub(burunHam(Math.max(0, u - k), v));
  const vl = burunHam(u, Math.min(1, v + k)).sub(burunHam(u, Math.max(0, v - k))).normalize();
  const n = ul.cross(vl); if (n.z < 0) n.negate(); n.y *= .32;
  return p.addScaledVector(n.normalize(), d).addScaledVector(vl, dy);
}
const sBul = (x, y) => {
  if (x >= KB) return kis((x - xHam(y)) / (xBas(y) - xHam(y)));
  let a = 0, b = .32; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; xs(m, y) < x ? a = m : b = m; }
  return (a + b) / 2;
};

// ---- Geometri yardımcıları & Triplanar UV üretici (plastik görünümü yok eden AAA metal/ahşap yüzeyi!) ----
const geoYap = (pos, uv, idx) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};
function ag(nu, nv, f, ters = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, u, v] = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  return geoYap(pos, uv, idx);
}
const ayna = g => {
  const h = g.clone(), p = h.attributes.position, n = h.attributes.normal;
  for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)); }
  if (h.index) { const a = h.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
  else for (const ad of Object.keys(h.attributes)) {
    const q = h.attributes[ad], k = q.itemSize, a = q.array;
    for (let i = 0; i < q.count; i += 3) for (let m = 0; m < k; m++) { const t = a[i * k + m]; a[i * k + m] = a[(i + 1) * k + m]; a[(i + 1) * k + m] = t; }
  }
  return h;
};
function triplanarUVYaz(g, olcek = .52) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) { uv[i * 2] = x * olcek; uv[i * 2 + 1] = z * olcek; }
    else if (ax >= az) { uv[i * 2] = z * olcek; uv[i * 2 + 1] = y * olcek; }
    else { uv[i * 2] = x * olcek; uv[i * 2 + 1] = y * olcek; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

function renkle(g, renk, kenar = null, parlak = .82, yumusak = false) {
  if (!g.attributes.normal) g.computeVertexNormals();
  g = g.index ? g.toNonIndexed() : g;
  if (kenar && !yumusak) g.computeVertexNormals();
  const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const x = Math.abs(n.getX(i)), y = n.getY(i), z = Math.abs(n.getZ(i));
    const pah = kenar ? (yumusak ? Math.pow(Math.max(0, y), 1.35) * .58 : kis((1 - Math.max(x, Math.abs(y), z) - .04) * 5.2)) * parlak : 0;
    // Alt yüzeylerde derin AO gölgesi, üst yüzeylerde sıcak gün ışığı kontrastı (AAA hacim derinliği!)
    const isik = .74 + .26 * Math.max(0, y) - .26 * Math.max(0, -y);
    // Mikro renk kırılımı (düz plastik tekdüzeliğini kırar)
    const h = Math.sin(p.getX(i) * 2.7 + p.getY(i) * 4.1 + p.getZ(i) * 3.3) * .035;
    for (let k = 0; k < 3; k++) c[i * 3 + k] = kis((kenar ? R(renk[k], kenar[k], pah) : renk[k]) * (isik + h), 0, 1);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  triplanarUVYaz(g);
  return g;
}
const pahliKutu = (bx, by, bz, pah = .035) => {
  const p = Math.min(pah, bx * .35, by * .35, bz * .35);
  const a = bx / 2 - p, b = by / 2 - p, s = new THREE.Shape();
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.lineTo(-a, -b);
  return new THREE.ExtrudeGeometry(s, { depth: bz - p * 2, bevelEnabled: true, bevelThickness: p, bevelSize: p, bevelSegments: 1 }).translate(0, 0, -bz / 2 + p);
};
const boru = (l, r0, r1, n, k = 8) => {
  const c = new THREE.CatmullRomCurve3(l.map(q => q.isVector3 ? q : V(...q)));
  const g = new THREE.TubeGeometry(c, n, 1, k), p = g.attributes.position, o = V(0, 0, 0);
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, o); const r = R(r0, r1, i / n);
    for (let j = 0; j <= k; j++) { const a = i * (k + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r); }
  }
  g.computeVertexNormals();
  return g;
};

// ---- AAA PROSEDÜREL PBR DOKULAR (Dövme metal, eskitilmiş ahşap, 2K 3-kat gövde, vitray cam) ----
const rast = t => { let a = t; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; };
function kabartma(cv, guc) {
  const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, o = document.createElement('canvas');
  o.width = w; o.height = h;
  const q = o.getContext('2d'), im = q.createImageData(w, h), e = im.data;
  const Y = (x, y) => d[(((y + h) % h) * w + (x + w) % w) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (Y(x - 1, y) - Y(x + 1, y)) * guc, b = (Y(x, y + 1) - Y(x, y - 1)) * guc, l = 1 / Math.hypot(a, b, 1), i = (y * w + x) * 4;
    e[i] = (a * l * .5 + .5) * 255; e[i + 1] = (b * l * .5 + .5) * 255; e[i + 2] = (l * .5 + .5) * 255; e[i + 3] = 255;
  }
  q.putImageData(im, 0, 0); return o;
}
const dokuYap = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.colorSpace = THREE.NoColorSpace; return t; };

// Dövme metal & eskitilmiş patina mikro dokusu (her metal parçaya gerçekçi el işçiliği ve aşınma verir!)
let dovmeMetalCache = null;
function dovmeMetalDoku() {
  if (dovmeMetalCache) return dovmeMetalCache;
  const S = 512, rn = rast(409), hCv = document.createElement('canvas'), rCv = document.createElement('canvas');
  hCv.width = rCv.width = S; hCv.height = rCv.height = S;
  const hg = hCv.getContext('2d'), rg = rCv.getContext('2d');
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S);
  rg.fillStyle = '#626262'; rg.fillRect(0, 0, S, S);
  // Çekiç darbesi çukurları + ince fırça çizikleri + kenar oksit patina lekeleri
  for (let i = 0; i < 650; i++) {
    const x = rn() * S, y = rn() * S, r = 4 + rn() * 18, v = 105 + Math.floor(rn() * 55);
    const gr = hg.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${v},${v},${v},.32)`); gr.addColorStop(1, 'rgba(128,128,128,0)');
    hg.fillStyle = gr; hg.beginPath(); hg.arc(x, y, r, 0, 7); hg.fill();
    const rv = 68 + Math.floor(rn() * 96);
    rg.fillStyle = `rgba(${rv},${rv},${rv},.24)`; rg.beginPath(); rg.arc(x, y, r * 1.1, 0, 7); rg.fill();
  }
  for (let i = 0; i < 420; i++) {
    const x = rn() * S, y = rn() * S, len = 18 + rn() * 68, a = (rn() - .5) * .6;
    hg.strokeStyle = rn() < .5 ? 'rgba(215,215,215,.18)' : 'rgba(40,40,40,.22)';
    hg.lineWidth = .8 + rn() * 1.1;
    hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); hg.stroke();
    rg.strokeStyle = 'rgba(190,190,190,.16)'; rg.lineWidth = 1.2;
    rg.beginPath(); rg.moveTo(x, y); rg.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); rg.stroke();
  }
  dovmeMetalCache = { normalMap: dokuYap(kabartma(hCv, 2.4)), roughnessMap: dokuYap(rCv) };
  return dovmeMetalCache;
}

// Kaptan kamarası vitray pencere dokusu (düz turuncu yerine sıcak ışıklı kurşun vitray derinliği!)
let vitrayCache = null;
function vitrayDoku(isikHex) {
  if (vitrayCache) return vitrayCache;
  const W = 256, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(W * .5, H * .44, 10, W * .5, H * .5, W * .72);
  gr.addColorStop(0, '#fff4c8'); gr.addColorStop(.42, isikHex); gr.addColorStop(.82, '#8f3c08'); gr.addColorStop(1, '#260e04');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // Kurşun baklava vitray kafesi
  g.strokeStyle = 'rgba(20,12,8,.78)'; g.lineWidth = 5;
  for (let i = -H; i < W + H; i += 44) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke();
    g.beginPath(); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke();
  }
  // Üst vitray kemer gölgesi
  g.strokeStyle = 'rgba(12,8,6,.85)'; g.lineWidth = 10;
  g.strokeRect(4, 4, W - 8, H - 8);
  vitrayCache = dokuYap(cv);
  vitrayCache.wrapS = vitrayCache.wrapT = THREE.ClampToEdgeWrapping;
  return vitrayCache;
}

function govdeDokuYap(b) {
  const w = 2048, h = 1024, sira = 28, rn = rast(137);
  const a = document.createElement('canvas'), k = document.createElement('canvas'), rCv = document.createElement('canvas');
  a.width = k.width = rCv.width = w; a.height = k.height = rCv.height = h;
  const g = a.getContext('2d'), kb = k.getContext('2d'), rg = rCv.getContext('2d'), H = h / sira;
  const ah = hex(b.ahsapGovde), alt = hex(b.suAlti), cl = hex(b.celikBand), al = hex(b.altinBand), kz = hex(b.kizil);
  for (let i = 0; i < sira; i++) {
    const y = i * H, v = (i + .5) / sira;
    const yRel = (1 - v) * 11.4 - 6.6;
    let r = ah, oyn = 1, celikMi = false, altinMi = false, suYakin = yRel < -3.8;
    if (yRel < -4.45) { r = alt; oyn = .75; }
    else if (yRel >= -2.75 && yRel < -1.30) { r = cl; oyn = .36; celikMi = true; }
    else if (yRel >= -1.30 && yRel < .14) { r = al; oyn = .20; altinMi = true; }
    else if (yRel >= .14 && yRel < 1.05) { r = cl; oyn = .32; celikMi = true; }
    else if (yRel >= 1.05) { r = kz; oyn = .38; }

    // Malzeme bazlı PBR pürüzlülük (altın & çelik daha parlak, ahşap daha mat, su hattı ıslak)
    rg.fillStyle = altinMi ? '#464646' : celikMi ? '#5c5c5c' : suYakin ? '#686868' : '#b2b2b2';
    rg.fillRect(0, y, w, H);

    let x = -rn() * w * .30;
    while (x < w) {
      const en = w * (.20 + rn() * .16), ton = 1 + (rn() - .5) * .22 * oyn;
      g.fillStyle = `rgb(${r.map(c => Math.min(255, c * 255 * ton) | 0).join(',')})`; g.fillRect(x, y, en, H);
      kb.fillStyle = `rgb(${[0, 0, 0].map(() => 155 + ((ton - 1) * 130 | 0)).join(',')})`; kb.fillRect(x, y, en, H);
      if (altinMi) {
        // Üst bel kuşağı: sarı yerine sertleştirilmiş fırçalı gümüş-çelik zırh levhaları ve perçinli keskin kenarlar!
        const grd = g.createLinearGradient(0, y, 0, y + H);
        grd.addColorStop(0, 'rgba(235,245,255,.32)'); grd.addColorStop(.45, 'rgba(130,150,172,.08)'); grd.addColorStop(1, 'rgba(18,26,36,.44)');
        g.fillStyle = grd; g.fillRect(x, y, en, H);
        // İnce yatay fırçalı çelik parıltı çizgileri + perçin çivileri
        for (let d = 0; d < 6; d++) {
          g.fillStyle = rn() < .5 ? 'rgba(230,242,255,.12)' : 'rgba(12,18,28,.14)';
          g.fillRect(x + rn() * en * .3, y + rn() * H, en * .6, 1.2);
        }
        for (let bx = x + 18; bx < x + en - 14; bx += 42) {
          g.fillStyle = 'rgba(12,18,26,.65)'; g.beginPath(); g.arc(bx + 1, y + H * .28 + 1, 2.8, 0, 7); g.fill();
          g.fillStyle = 'rgba(238,247,255,.62)'; g.beginPath(); g.arc(bx, y + H * .28, 2.2, 0, 7); g.fill();
          g.fillStyle = 'rgba(12,18,26,.65)'; g.beginPath(); g.arc(bx + 1, y + H * .74 + 1, 2.8, 0, 7); g.fill();
          g.fillStyle = 'rgba(225,238,252,.48)'; g.beginPath(); g.arc(bx, y + H * .74, 2.2, 0, 7); g.fill();
          kb.fillStyle = '#fff'; kb.beginPath(); kb.arc(bx, y + H * .28, 2.6, 0, 7); kb.fill();
          kb.beginPath(); kb.arc(bx, y + H * .74, 2.6, 0, 7); kb.fill();
        }
      } else if (celikMi) {
        // Dövme zırh çeliği: levha ek yerleri, perçin sıraları, yağ/tuz izleri
        const grd = g.createLinearGradient(0, y, 0, y + H);
        grd.addColorStop(0, 'rgba(215,235,252,.20)'); grd.addColorStop(.55, 'rgba(40,56,74,.08)'); grd.addColorStop(1, 'rgba(10,16,24,.38)');
        g.fillStyle = grd; g.fillRect(x, y, en, H);
        for (let px = x + 16; px < x + en - 12; px += 44) {
          g.fillStyle = 'rgba(10,15,22,.65)'; g.beginPath(); g.arc(px + 1, y + H * .26 + 1, 3.0, 0, 7); g.fill();
          g.fillStyle = 'rgba(220,238,255,.52)'; g.beginPath(); g.arc(px, y + H * .26, 2.4, 0, 7); g.fill();
          g.fillStyle = 'rgba(10,15,22,.65)'; g.beginPath(); g.arc(px + 1, y + H * .74 + 1, 3.0, 0, 7); g.fill();
          g.fillStyle = 'rgba(210,228,246,.42)'; g.beginPath(); g.arc(px, y + H * .74, 2.4, 0, 7); g.fill();
          kb.fillStyle = '#fff'; kb.beginPath(); kb.arc(px, y + H * .26, 2.8, 0, 7); kb.fill();
          kb.beginPath(); kb.arc(px, y + H * .74, 2.8, 0, 7); kb.fill();
        }
      } else {
        // Yıpranmış tuzlu deniz meşesi: yoğun ahşap damarları, kalfat derzleri, çivi başları
        for (let d = 0; d < 14; d++) {
          const yy = y + rn() * H, aa = (.06 + rn() * .14) * oyn;
          g.fillStyle = rn() < .68 ? `rgba(8,5,2,${aa})` : `rgba(220,180,130,${aa * .45})`;
          g.fillRect(x + rn() * en * .4, yy, en * (.35 + rn() * .55), 1 + rn() * 1.8);
          kb.fillStyle = `rgba(0,0,0,${aa})`; kb.fillRect(x, yy, en, 1.5);
        }
        // Tahta uç çivileri
        for (const cx of [x + 10, x + en - 10]) for (const q of [.28, .72]) {
          g.fillStyle = 'rgba(0,0,0,.62)'; g.beginPath(); g.arc(cx, y + H * q, 2.4, 0, 7); g.fill();
        }
      }
      g.fillStyle = (celikMi || altinMi) ? 'rgba(8,12,18,.68)' : 'rgba(6,4,2,.72)';
      g.fillRect(x, y, 2.6, H); kb.fillStyle = '#000'; kb.fillRect(x, y, 3, H);
      x += en;
    }
    const derz = altinMi ? 2.6 : 3.4;
    g.fillStyle = altinMi ? 'rgba(10,16,24,.70)' : 'rgba(6,4,2,.76)'; g.fillRect(0, y, w, derz);
    g.fillStyle = (celikMi || altinMi) ? 'rgba(220,236,252,.26)' : 'rgba(255,228,180,.14)'; g.fillRect(0, y + derz, w, 1.6);
    kb.fillStyle = '#000'; kb.fillRect(0, y, w, derz);
  }
  // Kuşak geçişlerinde derin ortam gölgesi (Ambient Occlusion şeritleri — gerçek 3D derinlik!)
  for (const yRelBand of [-4.45, -2.75, -1.30, .14]) {
    const yy = (1 - (yRelBand + 6.6) / 11.4) * h;
    const ao = g.createLinearGradient(0, yy - 12, 0, yy + 22);
    ao.addColorStop(0, 'rgba(0,0,0,0)'); ao.addColorStop(.36, 'rgba(0,0,0,.52)'); ao.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ao; g.fillRect(0, yy - 12, w, 34);
  }
  // Su hattı tuzlu deniz yıpranması ve ıslak koyulaşma
  const suY = (1 - (-4.4 + 6.6) / 11.4) * h;
  const suGr = g.createLinearGradient(0, suY - 30, 0, h);
  suGr.addColorStop(0, 'rgba(20,38,38,0)'); suGr.addColorStop(.45, 'rgba(18,34,32,.34)'); suGr.addColorStop(1, 'rgba(8,14,16,.68)');
  g.fillStyle = suGr; g.fillRect(0, suY - 30, w, h - suY + 30);

  return { map: dokuYap(a), normalMap: dokuYap(kabartma(k, 2.6)), roughnessMap: dokuYap(rCv) };
}

function guverteDokuYap(renkHex) {
  const w = 1024, h = 512, sira = 14, rn = rast(881), r = hex(renkHex);
  const a = document.createElement('canvas'), k = document.createElement('canvas');
  a.width = k.width = w; a.height = k.height = h;
  const g = a.getContext('2d'), kb = k.getContext('2d'), H = h / sira;
  for (let i = 0; i < sira; i++) {
    const y = i * H; let x = -rn() * w * .4;
    while (x < w) {
      const en = w * (.22 + rn() * .20), ton = 1 + (rn() - .5) * .18;
      g.fillStyle = `rgb(${r.map(c => Math.min(255, c * 255 * ton) | 0).join(',')})`; g.fillRect(x, y, en, H);
      kb.fillStyle = `rgb(${[0, 0, 0].map(() => 165 + ((ton - 1) * 110 | 0)).join(',')})`; kb.fillRect(x, y, en, H);
      for (let d = 0; d < 6; d++) {
        g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + rn() * en * .4, y + rn() * H, en * .45, 1.2);
      }
      g.fillStyle = 'rgba(0,0,0,.64)'; g.fillRect(x, y, 2.2, H); kb.fillStyle = '#000'; kb.fillRect(x, y, 2.2, H);
      x += en;
    }
    g.fillStyle = 'rgba(0,0,0,.66)'; g.fillRect(0, y, w, 2.6); kb.fillStyle = '#000'; kb.fillRect(0, y, w, 2.6);
  }
  return { map: dokuYap(a), normalMap: dokuYap(kabartma(k, 2.1)) };
}

// Ağır Koyu Gri + Ayna Krom-Gümüş & Sert Çelik Kraliyet Paleti
export const KALYON_BITISLER = {
  kraliyet: {
    ad: 'Ağır Koyu Gri · Ayna Krom-Gümüş · Sert Çelik',
    ahsapGovde: '#30363f', suAlti: '#181c22', celikBand: '#4b5766', altinBand: '#cad7e4',
    kizil: '#2b323b', kiris: '#222830', ahsap: '#323942', guverte: '#464d57',
    gumus: '#dde8f4', gumusP: '#ffffff', koyuCelik: '#2d3744', koyuCelikP: '#b8cae0',
    altin: '#e6eff8', altinP: '#ffffff', bronz: '#505e6e',
    gercekAltin: '#edf4fc', gercekAltinP: '#ffffff',
    top: '#1e252d', topP: '#a6b9ce', bilezik: '#cbd9e8', bilezikP: '#ffffff',
    kalkanSari: '#2a323d', kalkanBeyaz: '#f6faff',
    isik: '#ffc964', direk: '#292f37'
  },
  imparator: {
    ad: 'Koyu Obsidyen Çelik',
    ahsapGovde: '#251b15', suAlti: '#120d0a', celikBand: '#1d2732', altinBand: '#495868',
    kizil: '#520f15', kiris: '#17110d', ahsap: '#231a14', guverte: '#382d24',
    gumus: '#7e8fa1', gumusP: '#dae7f5', koyuCelik: '#161c23', koyuCelikP: '#627488',
    altin: '#8696a6', altinP: '#e2eefc', bronz: '#29333e',
    gercekAltin: '#be8820', gercekAltinP: '#f0cc72',
    top: '#151a20', topP: '#5c6e82', bilezik: '#7a8ea2', bilezikP: '#e4f0ff',
    kalkanSari: '#6b1018', kalkanBeyaz: '#dcd6ca',
    isik: '#ff9a28', direk: '#20140d'
  }
};

// Sıfır ek çizim çağrılı (0 draw call) ışığa duyarlı gökyüzü-güneş-deniz yansıma & Fresnel parlama gölgelendiricisi!
// Gemi döndükçe ve dalgada sallandıkça gümüş, çelik ve altın yüzeylerde gerçek güneş parlaması ve deniz yansıması akar.
export const yansimaUniform = { uGuc: { value: 1.0 } };
export const fenerUniform = { uZaman: { value: 0.0 } };
export function kalyonFenerGuncelle(T) { fenerUniform.uZaman.value = T; }

// Sıfır FPS (GPU shader) organik fener ve vitray alev parıltısı — her fener kendi konumuna göre hafifçe nefes alır!
function fenerPariltiEkle(mat) {
  mat.onBeforeCompile = shader => {
    shader.uniforms.uZaman = fenerUniform.uZaman;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFenerPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFenerPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uZaman;\nvarying vec3 vFenerPos;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float _faz = vFenerPos.x * 0.85 + vFenerPos.z * 1.7 + vFenerPos.y * 0.45;
        float _alev = 0.88 + 0.14 * sin(uZaman * 5.2 + _faz) + 0.08 * sin(uZaman * 11.7 + _faz * 2.1);
        totalEmissiveRadiance *= _alev;
      `);
  };
  mat.customProgramCacheKey = () => 'kalyon_fener_parilti';
  return mat;
}
export function metalYansimaEkle(mat, { guc = 1.0, fresnel = .42, gunesParlak = 1.15, denizYansima = .32 } = {}) {
  mat.onBeforeCompile = shader => {
    shader.uniforms.uYansimaGuc = yansimaUniform.uGuc;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDunyaPos;\nvarying vec3 vDunyaNorm;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 _dp = modelMatrix * vec4(transformed, 1.0);
        vDunyaPos = _dp.xyz;
        vDunyaNorm = normalize(mat3(modelMatrix) * objectNormal);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uYansimaGuc;
        varying vec3 vDunyaPos;
        varying vec3 vDunyaNorm;
      `)
      .replace('#include <dithering_fragment>', `
        if (uYansimaGuc > 0.001) {
          vec3 _N = normalize(vDunyaNorm);
          vec3 _V = normalize(cameraPosition - vDunyaPos);
          vec3 _R = reflect(-_V, _N);
          // Oyunun ana güneş yönü (-.52, .80, .42) ile hizalı keskin güneş parlaması + ikinci yumuşak gök parıltısı
          vec3 _L = normalize(vec3(-0.52, 0.80, 0.42));
          vec3 _H = normalize(_L + _V);
          float _ndv = max(dot(_N, _V), 0.0);
          float _fres = pow(1.0 - _ndv, 3.0);
          float _spec1 = pow(max(dot(_N, _H), 0.0), 42.0);
          float _spec2 = pow(max(dot(_N, _H), 0.0), 110.0);
          // Gökyüzü (üst) ve turkuaz deniz (alt) analitik çevre yansıması
          vec3 _gok = mix(vec3(0.76, 0.88, 1.0), vec3(1.0, 0.96, 0.84), smoothstep(0.15, 0.9, _R.y));
          vec3 _deniz = vec3(0.14, 0.48, 0.56);
          vec3 _cevre = mix(_deniz * ${denizYansima.toFixed(2)}, _gok, smoothstep(-0.18, 0.28, _R.y));
          // Yüzey pürüzlülüğüne göre parlamayı ölçekle (dövme metalin pürüzsüz kenarları daha keskin parlar)
          float _cilali = clamp(1.05 - roughnessFactor, 0.12, 1.0);
          vec3 _tint = mix(vec3(1.0), diffuseColor.rgb * 1.35 + vec3(0.25), 0.55);
          vec3 _ek = (_cevre * (0.20 + _fres * ${fresnel.toFixed(2)}) * _tint
                    + vec3(1.0, 0.95, 0.82) * (_spec1 * 0.48 + _spec2 * ${gunesParlak.toFixed(2)}) * _tint)
                    * _cilali * metalnessFactor * ${guc.toFixed(2)} * uYansimaGuc;
          gl_FragColor.rgb += _ek;
        }
        #include <dithering_fragment>
      `);
  };
  mat.customProgramCacheKey = () => `kalyon_yansima_${guc}_${fresnel}`;
  return mat;
}

const matCache = new Map();
function malzemeler(id) {
  if (matCache.has(id)) return matCache.get(id);
  const b = KALYON_BITISLER[id] || KALYON_BITISLER.kraliyet;
  const gv = govdeDokuYap(b), dk = guverteDokuYap(b.guverte), dm = dovmeMetalDoku();
  const m = {
    govde: metalYansimaEkle(new THREE.MeshStandardMaterial({
      map: gv.map, normalMap: gv.normalMap, normalScale: new THREE.Vector2(.54, .54),
      roughnessMap: gv.roughnessMap, roughness: .36, metalness: .56, side: THREE.DoubleSide
    }), { guc: 1.18, fresnel: .46, gunesParlak: 1.42, denizYansima: .30 }),
    guverte: new THREE.MeshStandardMaterial({
      map: dk.map, normalMap: dk.normalMap, normalScale: new THREE.Vector2(.42, .42),
      roughness: .82, metalness: .04, side: THREE.DoubleSide
    }),
    parca: new THREE.MeshStandardMaterial({
      vertexColors: true, normalMap: dm.normalMap, normalScale: new THREE.Vector2(.22, .22),
      roughnessMap: dm.roughnessMap, roughness: .78, metalness: .08
    }),
    metal: metalYansimaEkle(new THREE.MeshStandardMaterial({
      vertexColors: true, normalMap: dm.normalMap, normalScale: new THREE.Vector2(.38, .38),
      roughnessMap: dm.roughnessMap, roughness: .22, metalness: .88
    }), { guc: 1.48, fresnel: .56, gunesParlak: 1.72, denizYansima: .36 }),
    cam: fenerPariltiEkle(new THREE.MeshStandardMaterial({
      map: vitrayDoku(b.isik), emissiveMap: vitrayDoku(b.isik),
      emissive: new THREE.Color(b.isik), emissiveIntensity: 1.02, roughness: .36, metalness: .18
    }))
  };
  const kalipYol = a => `/gemi-kalip/paladin_${a}.webp`;
  Object.defineProperty(m, 'kalip', { configurable: true, get() { // dokular yalnız Ultra gövde kurulunca iner
    const v = kalipMalzeme(kalipDoku(kalipYol('renk'), '#8d99a6'), kalipDoku(kalipYol('normal'), '#8080ff'), kalipDoku(kalipYol('orm'), '#ff40e0'), yansimaUniform.uGuc);
    Object.defineProperty(m, 'kalip', { value: v }); return v;
  } });
  matCache.set(id, m);
  return m;
}

// ---- AAA ANATOMİK OYMA KURUKAFA (Yuvarlak top değil — keskin şakak, çatık kaş, elmacık kemeri ve keskin çene!) ----
function kurukafaEkle(kova, K, pos, olcek, rotY = 0, rotZ = 0, ciftYan = false) {
  if (kova.kalip) {
    const h = kalipParca(PARCA.kurukafa).scale(olcek, olcek, olcek); if (rotZ) h.rotateZ(rotZ); if (rotY) h.rotateY(rotY);
    h.translate(pos.x, pos.y, pos.z); kova.kalip.push(h); if (ciftYan) kova.kalip.push(ayna(h)); return;
  }
  const parcalar = [];
  const mk = (g, renk, kenar = null, yumusak = true) => {
    const h = renkle(g, renk, kenar, .88, yumusak);
    h.scale(olcek, olcek, olcek);
    if (rotZ) h.rotateZ(rotZ);
    if (rotY) h.rotateY(rotY);
    h.translate(pos.x, pos.y, pos.z);
    parcalar.push(h);
  };
  const SIYAH = [.012, .012, .016];
  // Anatomik deformasyonlu kafatası kubbesi (şakaklardan dar, alın ve tepe güçlü!)
  const kr = new THREE.SphereGeometry(.58, 22, 16);
  const kp = kr.attributes.position;
  for (let i = 0; i < kp.count; i++) {
    let x = kp.getX(i), y = kp.getY(i), z = kp.getZ(i);
    // Öne uzanan alın, şakak çukuru ve hafif keskin tepe sırtı
    x *= 1.18;
    y *= y > 0 ? .98 : .74;
    z *= (.80 - .14 * Math.max(0, x) + .08 * Math.max(0, y));
    if (x > .2 && y < .15 && y > -.15) z *= .86; // şakak daralması
    kp.setXYZ(i, x - .06, y + .24, z);
  }
  kr.computeVertexNormals();
  mk(kr, K.gumus, K.gumusP, true);

  // Alın ortasında keskin kemik çıkıntısı + çatık öfkeli kaş kemerleri
  mk(pahliKutu(.30, .14, .44, .05).rotateZ(-.18).translate(.44, .31, 0), K.gumusP, K.gumusP, false);
  for (const s of [-1, 1]) {
    // Çatık kaş sırtı (ortaya doğru aşağı eğimli — tehditkâr ifade!)
    mk(pahliKutu(.26, .13, .36, .045).rotateX(s * .28).rotateY(s * .32).translate(.46, .24, s * .24), K.gumusP, K.gumusP, false);
    // Keskin elmacık kemiği kemeri (zygomatic arch)
    mk(boru([V(.02, .02, s * .42), V(.30, -.04, s * .44), V(.48, -.08, s * .26)], .08, .12, 8, 6), K.gumus, K.gumusP, true);
    // Derin gölgeli üçgenimsi göz çukuru + koyu çerçeve
    mk(new THREE.SphereGeometry(.17, 10, 8).scale(.72, .84, 1.05).rotateX(s * .22).translate(.49, .08, s * .21), SIYAH, null, true);
  }
  // Keskin burun boşluğu (piriform) ve üst burun köprüsü
  mk(pahliKutu(.16, .18, .10, .02).rotateZ(.18).translate(.54, .04, 0), K.gumusP, K.gumusP, false);
  mk(new THREE.ConeGeometry(.105, .24, 4).rotateZ(-Math.PI / 2).translate(.56, -.12, 0), SIYAH, null, false);
  // Güçlü üst çene (maxilla) + 6 tekil yontulmuş keskin diş + aralarında koyu yarık
  mk(pahliKutu(.34, .22, .52, .05).translate(.34, -.26, 0), K.gumus, K.gumusP, false);
  mk(pahliKutu(.22, .12, .48, .02).translate(.46, -.40, 0), SIYAH, null, false);
  for (let i = -2.5; i <= 2.5; i += 1) {
    const disBoy = Math.abs(i) > 1.8 ? .17 : .14; // köpek dişleri hafif daha sivri!
    mk(pahliKutu(.085, disBoy, .072, .016).translate(.52 - Math.abs(i) * .022, -.40, i * .092), K.gumusP, K.gumusP, false);
  }
  // Ağır demir çene kemiği
  mk(pahliKutu(.30, .14, .44, .04).translate(.26, -.54, 0), K.koyuCelik, K.gumus, false);

  for (const h of parcalar) {
    kova.metal.push(h);
    if (ciftYan) kova.metal.push(ayna(h));
  }
}

const geoCache = new Map();
function kur(id, ultra) {
  const b = KALYON_BITISLER[id] || KALYON_BITISLER.kraliyet;
  const K = Object.fromEntries(Object.entries(b).filter(([k]) => k !== 'ad').map(([k, v]) => [k, hex(v)]));
  const KP = K.kiris.map(v => Math.min(1, v * 1.65 + .06));
  const AP = K.ahsap.map(v => Math.min(1, v * 1.55 + .05));
  const SIYAH = [.014, .012, .012];
  const kova = { govde: [], guverte: [], parca: [], metal: [], cam: [] }, kit = ultra; // kit: tekrarlayan parçalar Blender kalıbından gelir
  if (kit) kova.kalip = [];
  const iki = (k, g) => kova[k].push(g, ayna(g));
  const uclar = [];

  // ---- 1. DIŞ KAPLAMA & İÇ KÜPEŞTE ----
  const ds = [...new Set([...Array(55)].map((_, i) => +(i / 54).toFixed(4)).concat([
    .12, .14, .16, .18, .26, .28, .30, .32, .74, .76, .78, .80, .89, .95, .98
  ]))].sort((a, c) => a - c);
  const N = ds.length - 1, sAl = u => ds[Math.round(u * N)];
  iki('govde', ag(N, 14, (u, v) => {
    const s = sAl(u);
    const y = R(s > BURUN_S + .02 ? BURUN_UST - .3 : SU, kupeste(s), Math.pow(v, .9));
    const p = nokta(s, y);
    return [p, p.x / 8.5, (y - sal(s) + 6.6) / 11.4];
  }));
  const ic = (s, y, d = .28) => { const p = nokta(s, y); p.z = Math.max(0, p.z - d); if (s > .89) p.x -= d * (s - .89) * 8; return p; };
  iki('govde', ag(N, 1, (u, v) => {
    const s = sAl(u), k = kupeste(s), p = ic(s, R(guverteY(s) - .1, k, v));
    return [p, p.x / 8.5, .52 - (k - p.y) * .058];
  }, true));

  // ---- 2. AĞIR ZIRH KUŞAKLARI, PERÇİNLİ SİLMELER & BAROK ALTIN BEL ----
  const bant = (s0, s1, yf, h, d, renk, kenar, k = 'parca', taban = 0, n = 0) => {
    const M = n || Math.max(8, Math.round((s1 - s0) * 60));
    const p = Math.min(.05, h * .28, d * .5), ince = h < .11;
    const pr = ince
      ? [[0, -h / 2], [d, -h / 2], [d, h / 2], [0, h / 2]]
      : [[0, -h / 2], [d - p, -h / 2], [d, -h / 2 + p], [d, h / 2 - p], [d - p, h / 2], [0, h / 2]];
    const Y = pr.length - 1;
    for (let e = 0; e < Y; e++) {
      const g = ag(M, 1, (u, v) => {
        const s = R(s0, s1, u), y = yf(s) + pr[e + (v ? 1 : 0)][1];
        return [nokta(s, kis(y, TABAN, 10.8), taban + pr[e + (v ? 1 : 0)][0]), 0, 0];
      });
      iki(k, renkle(g, (ince ? e === 2 : e === 1 || e === 3) ? kenar : e === 0 ? renk.map(x => x * .55) : renk));
    }
  };
  const ka = d => s => sal(s) + d;
  const serit = (ad, S, yf) => iki('kalip', kalipSerit(SERIT[ad], S.length - 1, (i, d, y) => nokta(S[i], kis(yf(S[i]) + y, TABAN, 10.8), d), p => p.x / 8));
  if (kit) {
    const S = [...Array(37)].map((_, i) => (BURUN_S + .004) * i / 36);
    const SK = [...Array(41)].map((_, i) => i / 40).concat(ds.filter((_, i) => i % 2 === 0)).sort((x, y) => x - y).filter((x, i, l) => !i || x - l[i - 1] > .008 || (x === 1 && l[i - 1] !== 1));
    serit('kiris', S, ka(-4.48)); serit('celik', S, ka(-2.86)); serit('sarmasik', S, ka(-1.36)); serit('celik', SK, x => kupeste(x) - .18);
  } else {
  bant(0, BURUN_S + .004, ka(-4.48), .36, .20, K.kiris, KP);
  bant(0, BURUN_S + .004, ka(-2.86), .28, .24, K.koyuCelik, K.koyuCelikP, 'metal');
  bant(0, BURUN_S + .004, ka(-2.68), .10, .29, K.gumus, K.gumusP, 'metal');
  bant(0, BURUN_S + .004, ka(-1.36), .22, .27, K.gumus, K.gumusP, 'metal');
  bant(0, BURUN_S + .004, ka(-1.20), .10, .30, K.altin, K.altinP, 'metal');
  bant(0, 1, s => kupeste(s) - .18, .24, .22, K.koyuCelik, K.koyuCelikP, 'metal', 0, 90);
  bant(0, 1, s => kupeste(s) - .05, .09, .26, K.gumus, K.gumusP, 'metal', 0, 90);
  }

  // Altın üst belde barok pilastr sütunları (her top yuvasının arasında mimari derinlik!)
  for (let i = 0; i <= 11; i++) {
    const s = R(.31, .73, i / 11);
    const yAlt = sal(s) - 1.18, yUst = sal(s) - .22, ym = (yAlt + yUst) / 2, h = yUst - yAlt;
    const p = nokta(s, ym, .11), n = dik(s, ym), ya = Math.atan2(n.x, n.z);
    iki('metal', renkle(pahliKutu(.13, h, .16, .035).rotateY(ya).translate(p.x, p.y, p.z), K.bronz, K.altinP));
    iki('metal', renkle(pahliKutu(.20, .14, .20, .03).rotateY(ya).translate(p.x, yUst - .06, p.z), K.altin, K.altinP));
  }

  // Küpeşte başlığı
  const baslik = (s, o, y) => {
    const p = nokta(s, kupeste(s)), n = dik(s, kupeste(s));
    p.addScaledVector(n, o); if (p.z < 0 || s > .985) p.z = Math.max(0, p.z); p.y += y; return p;
  };
  const bp = [[-.34, -.02], [-.34, .09], [-.28, .16], [.18, .16], [.24, .09], [.24, -.06], [-.34, -.02]];
  if (kit) iki('kalip', kalipSerit(SERIT.baslik, N, (i, o, y) => baslik(ds[i], o, y), p => p.x / 8, true));
  else for (let e = 0; e < 6; e++) iki('metal', renkle(ag(N, 1, (u, v) => {
    const s = sAl(u), q = bp[e + (v ? 1 : 0)];
    return [baslik(s, q[0], q[1]), 0, 0];
  }, true), e === 1 || e === 3 ? K.gumusP : K.koyuCelik));

  // Bel üstü dökme demir korkuluklar + pirinç fenerler
  for (let i = 0; i <= 14; i++) {
    const s = R(.31, .73, i / 14), y = kupeste(s) + .14, p = nokta(s, y, -.06);
    iki('metal', renkle(new THREE.CylinderGeometry(.036, .048, .48, 6).translate(p.x, y + .24, p.z), K.koyuCelik, K.gumus, .8, true));
  }
  iki('metal', renkle(boru([...Array(23)].map((_, i) => {
    const s = R(.31, .73, i / 22);
    return nokta(s, kupeste(s) + .64, -.06);
  }), .048, .048, 22, 6), K.gumus, K.gumusP, .86, true));
  for (const s of [.38, .63]) {
    const y = kupeste(s) + .68, p = nokta(s, y, -.06);
    iki('metal', renkle(new THREE.CylinderGeometry(.15, .11, .09, 8).translate(p.x, y + .04, p.z), K.gercekAltin, K.gercekAltinP, .85, true));
    iki('cam', new THREE.CylinderGeometry(.14, .11, .32, 8).translate(p.x, y + .24, p.z));
    iki('metal', renkle(new THREE.ConeGeometry(.18, .18, 8).translate(p.x, y + .48, p.z), K.gercekAltin, K.gercekAltinP, .85, true));
  }

  // ---- 3. AAA KANATLI İMPARATOR ARMALI KALKAN (Kızıl & Gümüş-Fildişi 4 Çeyrek + Eskitilmiş Altın Taç!) ----
  {
    const s = .765, y = kupeste(s) - .24, p = nokta(s, y, .40), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    if (kit) iki('kalip', kalipParca(PARCA.kalkan).rotateY(ya).translate(p.x, p.y, p.z));
    else {
    const olc = 1.40;
    const sh = new THREE.Shape();
    sh.moveTo(0, -.78 * olc); sh.quadraticCurveTo(.60 * olc, -.46 * olc, .62 * olc, .42 * olc); sh.lineTo(.50 * olc, .66 * olc);
    sh.quadraticCurveTo(0, .78 * olc, -.50 * olc, .66 * olc); sh.lineTo(-.62 * olc, .42 * olc); sh.quadraticCurveTo(-.60 * olc, -.46 * olc, 0, -.78 * olc);
    const kalkanTak = (g, renk, kn, k = 'metal', dz = 0, yum = false) => {
      g.translate(0, 0, dz).rotateY(ya).translate(p.x, p.y, p.z);
      iki(k, renkle(g, renk, kn, .86, yum));
    };
    // Bordo kraliyet manto zemini + gümüş oyma yan kanat yaprakları (fotoğraftaki köşe armasının birebir zenginliği!)
    kalkanTak(pahliKutu(1.54 * olc, 1.12 * olc, .12, .04).translate(0, -.06, 0), K.kizil, K.kizil, 'parca', -.10);
    for (const d of [-1, 1]) {
      const kanat = boru([V(d * .48 * olc, -.48 * olc, .02), V(d * .82 * olc, -.12 * olc, .06), V(d * .74 * olc, .42 * olc, .04), V(d * .46 * olc, .66 * olc, .06)], .09 * olc, .05 * olc, 10, 6);
      kalkanTak(kanat, K.gumus, K.gumusP, 'metal', 0, true);
    }
    // Kalın eskitilmiş gümüş-bronz çift kademe çerçeve
    kalkanTak(new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2 }).translate(0, 0, -.04), K.gumus, K.gumusP, 'metal', 0);
    // 4 çeyrek damalı kalkan yüzü (zengin eskitilmiş amber-altın & sıcak fildişi)
    const ceyrek = (sx, sy, renk) => {
      const q = new THREE.Shape();
      if (sy > 0) {
        q.moveTo(0, 0); q.lineTo(sx * .50 * olc, 0); q.lineTo(sx * .50 * olc, .38 * olc); q.lineTo(sx * .40 * olc, .55 * olc); q.lineTo(0, .62 * olc); q.closePath();
      } else {
        q.moveTo(0, 0); q.lineTo(sx * .50 * olc, 0); q.quadraticCurveTo(sx * .44 * olc, -.42 * olc, 0, -.64 * olc); q.closePath();
      }
      kalkanTak(new THREE.ExtrudeGeometry(q, { depth: .07, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 1 }), renk, renk, 'parca', .14);
    };
    ceyrek(-1, 1, K.kalkanSari); ceyrek(1, 1, K.kalkanBeyaz);
    ceyrek(-1, -1, K.kalkanBeyaz); ceyrek(1, -1, K.kalkanSari);
    // Gümüş haç bölme çıtaları, merkez perçin ve kraliyet üst tacı
    kalkanTak(pahliKutu(.085 * olc, 1.28 * olc, .08, .018).translate(0, -.02 * olc, 0), K.gumusP, K.gumusP, 'metal', .21);
    kalkanTak(pahliKutu(1.04 * olc, .085 * olc, .08, .018), K.gumusP, K.gumusP, 'metal', .21);
    kalkanTak(new THREE.SphereGeometry(.11 * olc, 10, 8), K.gercekAltinP, K.gercekAltinP, 'metal', .24, true);
    kalkanTak(pahliKutu(.56 * olc, .22 * olc, .16, .035).translate(0, .75 * olc, 0), K.gercekAltin, K.gercekAltinP, 'metal', .08);
    kalkanTak(new THREE.ConeGeometry(.14 * olc, .24 * olc, 4).translate(0, .94 * olc, 0), K.gercekAltinP, K.gercekAltinP, 'metal', .08);
    }
  }

  // ---- 4. BURUN, BÜTÜNLEŞİK AAA KURUKAFA KOÇBAŞI & OYMA BAROK BAŞ KASARA ----
  const yol = (P, w0, w1, h0, h1, renk, kenar, k = 'parca') => {
    const n = P.length - 1, pr = [[-1, -1], [1, -1], [1, .75], [.6, 1], [-.6, 1], [-1, .75], [-1, -1]];
    for (let e = 0; e < 6; e++) kova[k].push(renkle(ag(n, 1, (u, v) => {
      const i = Math.round(u * n), t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
      const d = V(t.y, -t.x, 0), q = pr[e + (v ? 1 : 0)];
      return [P[i].clone().addScaledVector(d, q[1] * R(h0, h1, u)).add(V(0, 0, q[0] * R(w0, w1, u))), 0, 0];
    }), e === 2 || e === 4 ? kenar : renk));
  };
  iki('govde', ag(24, 14, (u, v) => {
    const p = burun(u, v);
    return [p, p.x / 8.5, (R(SU, BURUN_UST, v) - sal(BURUN_S) + 6.6) / 11.4];
  }));
  iki('parca', renkle(ag(20, 2, (u, w) => { const p = burun(u, 1); p.z *= 1 - w; p.y += .06 * w; return [p, 0, 0]; }), K.ahsap));

  const burunBant = (dy, h, d, renk, kenar, k = 'parca', son = .55) => {
    const v0 = kis((sal(BURUN_S) + dy - SU) / (BURUN_UST - SU), .02, .98);
    const p = Math.min(.05, h * .28, d * .5);
    const pr = [[0, -h / 2], [d - p, -h / 2], [d, -h / 2 + p], [d, h / 2 - p], [d - p, h / 2], [0, h / 2]];
    for (let e = 0; e < 5; e++) iki(k, renkle(ag(20, 1, (u, v) => {
      const q = pr[e + (v ? 1 : 0)], o = R(1, son, u * u);
      return [burun(u, v0, q[0] * o, q[1] * o), 0, 0];
    }), e === 1 || e === 3 ? kenar : e === 0 ? renk.map(x => x * .55) : renk));
  };
  const burunSerit = (ad, dy, son, kd = 1, ky = 1) => {
    const v0 = kis((sal(BURUN_S) + dy - SU) / (BURUN_UST - SU), .02, .98);
    iki('kalip', kalipSerit(SERIT[ad], 16, (i, d, y) => { const u = i / 16, o = R(1, son, u * u); return burun(u, v0, d * o * kd, y * o * ky); }, p => p.x / 8));
  };
  if (kit) { burunSerit('celik', -2.86, .72); burunSerit('sarmasik', -1.36, .85); burunSerit('sarmasik', .40, .95, 1.09, 1.3); }
  else {
  burunBant(-2.86, .26, .24, K.koyuCelik, K.koyuCelikP, 'metal', .65);
  burunBant(-2.68, .10, .29, K.gumus, K.gumusP, 'metal', .80);
  burunBant(-1.36, .22, .27, K.gumus, K.gumusP, 'metal', .85);
  burunBant(-1.20, .10, .30, K.altin, K.altinP, 'metal', .85);
  burunBant(.38, .30, .30, K.gumus, K.gumusP, 'metal', .95);
  burunBant(.54, .12, .32, K.altin, K.altinP, 'metal', .95);
  }

  const agiz = agizEgri.getPoints(28);
  yol(agiz, .25, .20, .20, .28, K.gumus, K.gumusP, 'metal');
  yol(agiz.map((q, i) => { const t = agizEgri.getTangent(i / 28); return q.clone().add(V(t.y * .17, -t.x * .17, 0)); }), .10, .08, .10, .08, K.altin, K.altinP, 'metal');

  // 2. MADDE: Baş yanlarında keskin oyma gümüş kurukafa + GÖVDEYE SIFIR OTURAN ZIRHLI ÇELİK PRUVA KEMERİ (boşlukta tel yok!)
  {
    const p = nokta(.885, sal(.885) - 2.06, .24);
    kurukafaEkle(kova, K, p, .70, -Math.PI / 2 + .36, 0, true);
    // Üst küpeşte hattına tam yapışık kalın dövme çelik-gümüş pruva yan zırh kemeri (sıfır boşluk!)
    const ustZirh = [...Array(14)].map((_, i) => {
      const t = i / 13;
      return burun(t * .98, kis(.86 + .10 * t, .05, .98), .14);
    });
    iki('metal', renkle(boru(ustZirh, .20, .15, 18, 8), K.gumus, K.gumusP, .86, true));
    // Orta zırh hattını baş bodoslamaya pürüzsüz kilitleyen perçinli çelik kaburga
    const ortaZirh = [...Array(14)].map((_, i) => {
      const t = i / 13;
      return burun(t * .98, kis(.46 + .14 * t, .05, .96), .13);
    });
    iki('metal', renkle(boru(ortaZirh, .14, .11, 16, 6), K.koyuCelik, K.gumusP, .85, true));
    // Alt omurga geçişinde ince gümüş-çelik kılıç hattı
    const altZirh = [...Array(12)].map((_, i) => {
      const t = i / 11;
      return burun(t * .96, kis(.22 + .18 * t, .05, .95), .12);
    });
    iki('metal', renkle(boru(altZirh, .11, .08, 16, 6), K.gumus, K.gumusP, .85, true));
  }

  // 1. MADDE: BÜTÜNLEŞİK SERT ÇELİK ZIRHLI MAHMUZ & TEK PARÇA GÖMÜLÜ KURUKAFA KOÇBAŞI (kahverengi kütük tamamen gitti!)
  {
    // Gövde su hattının içinden pürüzsüz doğup öne bıçak gibi daralan tek parça zırhlı çelik mahmuz gövdesi
    const ramUst = [V(9.2, 1.38, .92), V(11.1, 1.34, .96), V(13.0, 1.24, .68), V(14.65, 1.12, .26)];
    const ramAlt = [V(9.2, -.05, .78), V(11.2, -.02, .82), V(13.1, .08, .56), V(14.85, .28, .16)];
    // Yan zırh levhaları (u=+X, v=+Y => ters=false ile normal +Z dışa dönük, %100 dolu sert çelik zırh gövdesi!)
    iki('metal', renkle(ag(14, 2, (u, v) => {
      const cU = new THREE.CatmullRomCurve3(ramUst).getPoint(u);
      const cA = new THREE.CatmullRomCurve3(ramAlt).getPoint(u);
      const pm = cA.clone().lerp(cU, v);
      if (v === .5) pm.z += .14 * (1 - u * .65); // ortada keskin zırh sırt omurgası
      return [pm, 0, 0];
    }, false), K.koyuCelik, K.gumusP));
    // Üst kapama zırh plakası (u=+X, v=+Z => ters=true ile normal +Y yukarı dönük, üstten %100 dolu!)
    iki('metal', renkle(ag(14, 1, (u, v) => {
      const cU = new THREE.CatmullRomCurve3(ramUst).getPoint(u);
      return [V(cU.x, cU.y + .06 * (1 - v), cU.z * v), 0, 0];
    }, true), K.koyuCelik, K.gumus));
    // Mahmuz üst ve alt kenarlarında keskin parlayan gümüş-çelik zırh omurga şeritleri
    iki('metal', renkle(boru(ramUst, .14, .10, 16, 8), K.gumus, K.gumusP, .88, true));
    iki('metal', renkle(boru(ramAlt, .12, .08, 16, 8), K.gumus, K.gumusP, .88, true));
    // 3 kalın dikey perçinli çelik zırh kelepçesi
    for (const t of [.32, .58, .82]) {
      const pu = new THREE.CatmullRomCurve3(ramUst).getPoint(t);
      const pa = new THREE.CatmullRomCurve3(ramAlt).getPoint(t);
      const pm = pu.clone().lerp(pa, .5);
      iki('metal', renkle(pahliKutu(.24, pu.y - pa.y + .18, .18, .04).translate(pm.x, pm.y, pm.z + .08), K.gumus, K.gumusP));
    }
    // Alt çene altında ileri uzanan keskin çelik mahmuz bıçağı (suyu yaran kılıç burun!)
    const bicak = [V(11.6, .08, 0), V(13.8, .14, 0), V(15.85, .44, 0), V(15.2, .72, 0)];
    yol(bicak, .16, .05, .24, .08, K.gumus, K.gumusP, 'metal');
    // Kurukafanın şakaklarını mahmuza tek parça kilitleyen dövme gümüş yan kanat zırhları
    const yanKanat = [V(12.8, 1.24, .72), V(13.9, 1.32, .64), V(14.85, 1.12, .44)];
    iki('metal', renkle(boru(yanKanat, .19, .10, 12, 8), K.gumus, K.gumusP, .88, true));
    // Mahmuzun gövdesine tam gömülü keskin anatomik gümüş kurukafa!
    kurukafaEkle(kova, K, V(14.95, .94, 0), 1.44, 0, -.05, false);
  }

  // Baş kasara üstü kızıl-gümüş korkuluk + eskitilmiş altın fener (gövde pruva eğrisine sıfır oturan parametrik korkuluk!)
  {
    const yay = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10, yan = t <= .5 ? -1 : 1, u = Math.abs(t * 2 - 1);
      const s = R(.972, .875, u), yG = guverteY(s) + .11;
      const z = Math.max(0, yariEn(s, yG) - .24) * (u < .06 ? 0 : yan);
      const px = xs(s, yG) - (u < .06 ? .18 : .06);
      yay.push(V(px, yG + .72, z));
      if (i % 2 === 0 || i === 5) {
        kova.parca.push(renkle(new THREE.CylinderGeometry(.055, .068, .72, 6).translate(px, yG + .36, z), K.kizil, null, .8, true));
      }
    }
    kova.metal.push(renkle(boru(yay, .09, .09, 18, 8), K.gumus, K.gumusP, .88, true));
    const ucP = yay[5];
    kova.metal.push(renkle(new THREE.CylinderGeometry(.15, .11, .10, 8).translate(ucP.x, ucP.y + .08, 0), K.gercekAltin, K.gercekAltinP, .85, true));
    kova.cam.push(new THREE.CylinderGeometry(.14, .11, .34, 8).translate(ucP.x, ucP.y + .28, 0));
    kova.metal.push(renkle(new THREE.ConeGeometry(.20, .20, 8).translate(ucP.x, ucP.y + .54, 0), K.gercekAltin, K.gercekAltinP, .85, true));
  }

  // ---- 5. AAA DERİN GÖMÜLÜ ZIRHLI TOP YUVALARI & GERÇEKÇİ AĞIR DÖKME DEMİR TOPLAR ----
  // Oyuncak simit (Torus) yerine: her kat kendi tarihsel-barok mimarisine sahip derin zırh kasalı lombar!
  const PROF = [
    [-.28, .0], [-.28, .22], [-.20, .30], [-.14, .20], [-.08, .58],
    [0, 1.18], [.05, 1.18], [.065, 1.02], [.17, .98], [.18, 1.12], [.25, 1.12], [.26, .94],
    [.50, .86], [.51, 1.02], [.58, 1.02], [.59, .82], [.80, .74], [.84, .78],
    [.88, 1.02], [.96, 1.06], [1.0, .94], [1.0, .54], [.68, .50], [.68, 0]
  ];
  const topYap = (p0, ya, geri, r, boy, k = 14, bas = 11) => {
    if (kit) {
      iki('kalip', kalipParca(PARCA.top).scale(r / .34, r / .34, boy / 1.72).translate(0, 0, -geri).rotateY(ya).translate(p0.x, p0.y, p0.z));
      uclar.push([p0.x + Math.sin(ya) * (boy - geri), p0.y, p0.z + Math.cos(ya) * (boy - geri)]); return;
    }
    const yuv = new THREE.LatheGeometry(PROF.slice(bas).map(([t, q]) => new THREE.Vector2(Math.max(.0001, r * q), t * boy)), k).toNonIndexed();
    const p = yuv.attributes.position, n = yuv.attributes.normal, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 6) {
      let to = 0, ro = 0;
      for (let q = 0; q < 6; q++) { to += p.getY(i + q) / 6 / boy; ro += Math.hypot(p.getX(i + q), p.getZ(i + q)) / 6 / r; }
      const icMi = to > .68 && ro < .60;
      const bil = !icMi && ((to > 0 && to < .065) || (to > .175 && to < .255) || (to > .505 && to < .585) || to > .86);
      for (let q = 0; q < 6; q++) {
        const j = i + q, ust = Math.max(0, -n.getZ(j));
        const taban = icMi ? SIYAH : bil ? K.bilezik : K.top;
        for (let m = 0; m < 3; m++) c[j * 3 + m] = icMi ? taban[m] : R(taban[m], bil ? K.bilezikP[m] : K.topP[m], ust * ust * .55) * (.68 + .32 * ust);
      }
    }
    yuv.setAttribute('color', new THREE.BufferAttribute(c, 3));
    triplanarUVYaz(yuv, 1.2);
    yuv.rotateX(Math.PI / 2).translate(0, 0, -geri).rotateY(ya).translate(p0.x, p0.y, p0.z);
    iki('metal', yuv);
    uclar.push([p0.x + Math.sin(ya) * (boy - geri), p0.y, p0.z + Math.cos(ya) * (boy - geri)]);
  };

  // AAA Lombar Kurucusu:
  // tip='ahsap' (1. kat): ağır demir çivili kare-kemer zırhlı ahşap lombar kasası + derin siyah boşluk + kalın üst yağmurluk!
  // tip='celik' (2. kat): sekizgen pahlı dökme çelik zırh plakası + 4 köşe perçini + derin gömülü siyah kasa!
  // tip='altin' (3. kat): barok altın çerçeve + üstte kemerli altın taç kapağı + koyu bronz denizlik!
  const aaaLombar = (s, y, en, bo, tip, gomZ = 0) => {
    const p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    const yaTop = ya * .30; // düz ve hizalı savaş bataryası açısı
    const tak = (g, dx, dy, dz) => g.translate(dx, dy, dz - gomZ).rotateY(ya).translate(p.x, p.y, p.z);
    const D = .28; // kasaların bordadan gerçekçi çıkıntı derinliği

    if (kit) {
      const e0 = { ahsap: .44, celik: .45, altin: .39 }[tip];
      iki('kalip', tak(kalipParca(PARCA['pencere_' + tip]).scale(en / e0, en / e0, 1), 0, 0, 0)); return [p, yaTop];
    }
    // 1. Derin karanlık lombar boşluğu + iç gölge duvarları (düz yuvarlak yerine gerçek iç oyuk!)
    iki('parca', renkle(tak(new THREE.PlaneGeometry(en * 2, bo * 2), 0, 0, .06), SIYAH));
    for (const d of [-1, 1]) {
      iki('parca', renkle(tak(new THREE.BoxGeometry(.06, bo * 2, .20), d * (en - .02), 0, .08), SIYAH));
      iki('parca', renkle(tak(new THREE.BoxGeometry(en * 2, .06, .20), 0, d * (bo - .02), .08), SIYAH));
    }

    if (tip === 'ahsap') {
      // Kalın pahlı dövme demir çerçeve + üst ağır zırh kaşı + 4 köşe cıvatası
      const kal = .11;
      for (const d of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(kal, bo * 2 + kal * 2, D, .03), d * (en + kal / 2), 0, .05), K.koyuCelik, K.gumus));
        iki('metal', renkle(tak(pahliKutu(en * 2 + kal * 2, kal, D, .03), 0, d * (bo + kal / 2), .05), K.koyuCelik, K.gumus));
      }
      // Üstte hafif çıkık zırh siperliği (yağmur/gülle siperi)
      iki('metal', renkle(tak(pahliKutu(en * 2 + .32, .12, .34, .035), 0, bo + kal + .04, .09), K.koyuCelik, K.gumusP));
      // 4 köşe bronz perçin
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(.09, .09, .08, .02), sx * (en + .05), sy * (bo + .05), .19), K.bronz, K.altinP));
      }
    } else if (tip === 'celik') {
      // Ağır sekizgen zırh plakası + iç gümüş namlu bileziği + 4 çelik köşe cıvatası
      const kal = .13;
      for (const d of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(kal, bo * 1.9 + kal * 2, D + .04, .035), d * (en + kal / 2), 0, .06), K.gumus, K.gumusP));
        iki('metal', renkle(tak(pahliKutu(en * 1.9 + kal * 2, kal, D + .04, .035), 0, d * (bo + kal / 2), .06), K.gumus, K.gumusP));
      }
      // Köşe zırh takviye plakaları + üst/alt çelik kaburga
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(.15, .15, .26, .03), sx * (en + .03), sy * (bo + .03), .08), K.koyuCelik, K.gumusP));
      }
      // İç ince koyu-gümüş halka (yuvarlak dökme çelik ağız)
      iki('metal', renkle(tak(new THREE.TorusGeometry(en * .92, .055, 6, 14), 0, 0, .14), K.koyuCelik, K.gumusP, .85, true));
    } else {
      // 3. Kat (Parlak Altın Bel): Barok altın kemerli kraliyet lombarı!
      const kal = .10;
      for (const d of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(kal, bo * 2 + kal * 1.6, D, .03), d * (en + kal / 2), 0, .06), K.bronz, K.altinP));
      }
      // Alt bronz denizlik + üstte kıvrımlı barok altın taç kemeri!
      iki('metal', renkle(tak(pahliKutu(en * 2 + .28, .12, .32, .03), 0, -(bo + .06), .08), K.bronz, K.altinP));
      iki('metal', renkle(tak(pahliKutu(en * 2 + .32, .13, .34, .035), 0, bo + .07, .09), K.altin, K.altinP));
      iki('metal', renkle(tak(new THREE.TorusGeometry(en * .96, .065, 6, 12, Math.PI), 0, bo * .42, .14), K.altin, K.altinP, .88, true));
      // Üst taç ortasında altın kabara
      iki('metal', renkle(tak(new THREE.SphereGeometry(.09, 8, 6), 0, bo + .17, .16), K.altinP, K.altinP, .85, true));
    }
    return [p, yaTop];
  };

  // Top sıralarında düz hat + kıçtaki son 2 topu kıç kıvrımına orantılı gömme
  const salTop = s => R(sal(s), 5.18 + .42 * (s - .46), .65);
  const kicMakyaj = (i, x0, adim) => {
    const w = i === 0 ? 1 : i === 1 ? .42 : 0;
    const x = x0 + i * adim + w * (i === 0 ? .58 : .22);
    return { x, gomZ: w * .10, geriEk: w * .44, boyC: 1 - w * .14, rC: 1 - w * .08 };
  };

  // 1. SIRA (EN ALT — 9 zırhlı kare-demir kasalı ağır 32-pounder top)
  for (let i = 0; i < 9; i++) {
    const m = kicMakyaj(i, -8.7, 2.06);
    const y0 = salTop(sBul(m.x, 1.4)) - 3.65;
    const [p, ya] = aaaLombar(sBul(m.x, y0), y0, .44 * m.rC, .41 * m.rC, 'ahsap', m.gomZ);
    topYap(p, ya, .74 + m.geriEk, .34 * m.rC, 1.72 * m.boyC, 14, 11);
  }
  // 2. SIRA (ORTA — 9 perçinli çelik kasalı ağır top)
  for (let i = 0; i < 9; i++) {
    const m = kicMakyaj(i, -8.4, 2.02);
    const y0 = salTop(sBul(m.x, 3.0)) - 2.08;
    const [p, ya] = aaaLombar(sBul(m.x, y0), y0, .45 * m.rC, .42 * m.rC, 'celik', m.gomZ);
    topYap(p, ya, .72 + m.geriEk, .36 * m.rC, 1.80 * m.boyC, 14, 11);
  }
  // 3. SIRA (ÜST — 6 üst batarya topu)
  for (let i = 0; i < 6; i++) {
    const x = -4.6 + i * 2.10, y0 = salTop(sBul(x, 4.4)) - .72;
    const [p, ya] = aaaLombar(sBul(x, y0), y0, .39, .36, 'altin', 0);
    topYap(p, ya, .66, .32, 1.62, 14, 11);
  }

  // ---- 6. GÜVERTELER, KIRIK DUVARLARI, AMBARLAR & DÜMEN ----
  const gv = (s0, s1) => kova.guverte.push(ag(Math.max(5, Math.round((s1 - s0) * 40)), 6, (u, v) => {
    const s = R(s0, s1, u), y = guverteY(kis(s, s0 + .001, s1 - .001));
    const e = Math.max(.02, yariEn(s, y) - .20), w = v * 2 - 1, x = xs(s, y);
    return [V(x, y + .12 * (1 - w * w), -w * e), x / 7.5, w * e / 3.6];
  }));
  gv(.005, KIRIK.ust); gv(KIRIK.ust, KIRIK.kic); gv(KIRIK.kic, KIRIK.bas); gv(KIRIK.bas, .97);

  const yz = (g, x, y, z) => g.translate(x, y, z);
  const duvar = (s, ust, alt, yon, korkuluk = true) => {
    const x = xs(s, ust), e = yariEn(s, ust) - .22, h = Math.max(.35, ust - alt);
    kova.parca.push(renkle(yz(pahliKutu(.16, h, e * 2), x, alt + h / 2, 0), K.ahsap, AP));
    kova.metal.push(renkle(yz(pahliKutu(.24, .12, e * 2), x + yon * .04, ust + .06, 0), K.altin, K.altinP));
    if (korkuluk) {
      for (let i = 0; i <= 10; i++) {
        const z = R(-e + .18, e - .18, i / 10);
        if (Math.abs(Math.abs(z) - e * .72) < .46) continue;
        kova.metal.push(renkle(new THREE.CylinderGeometry(.045, .058, .58, 6).translate(x, ust + .36, z), K.gumus, K.gumusP, .85, true));
      }
      kova.metal.push(renkle(yz(pahliKutu(.18, .10, e * .92), x, ust + .68, 0), K.altin, K.altinP));
    }
    for (const d of [-1, 1]) {
      const B = Math.max(3, Math.round(h / .28)), ad = Math.min(.24, 1.35 / B);
      for (let i = 0; i < B; i++) kova.parca.push(renkle(yz(pahliKutu(.30, .07, .80, .015), x + yon * (.16 + i * ad), ust - (i + .6) * h / B, d * e * .72), AP, AP));
      for (const q of [-.42, .42]) {
        const a = V(x + yon * .06, ust, d * e * .72 + q), c = V(x + yon * (.16 + B * ad), alt, d * e * .72 + q), l = c.clone().sub(a);
        const k = pahliKutu(.08, l.length(), .07, .015);
        k.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), l.clone().normalize()));
        kova.parca.push(renkle(k.translate((a.x + c.x) / 2, (a.y + c.y) / 2, a.z), K.kiris, KP));
      }
    }
  };
  duvar(KIRIK.bas, guverteY(KIRIK.bas + .01), guverteY(KIRIK.bas - .02), -1, false);
  duvar(KIRIK.kic, guverteY(KIRIK.kic - .01), guverteY(KIRIK.kic + .02), 1, true);
  duvar(KIRIK.ust, guverteY(KIRIK.ust - .01), guverteY(KIRIK.ust + .02), 1, false);

  const duzlem = (w, d, x, y, z) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z);
  // İki büyük bronz çerçeveli ambar ızgarası (ortadaki açık alana ırgat ve gülle rafları sığar!)
  for (const x of [3.4, 1.0]) {
    const w = 1.65, d = 2.15, y = guverteY(sBul(x, 4.0)) + .12;
    kova.parca.push(renkle(duzlem(w, d, x, y + .04, 0), SIYAH));
    for (const q of [-1, 1]) {
      kova.metal.push(renkle(yz(pahliKutu(w + .28, .26, .14), x, y + .08, q * (d / 2 + .07)), K.bronz, K.altinP));
      kova.metal.push(renkle(yz(pahliKutu(.14, .26, d), x + q * (w / 2 + .07), y + .08, 0), K.bronz, K.altinP));
    }
    for (let i = 1; i < 6; i++) kova.parca.push(renkle(duzlem(.085, d, x - w / 2 + i * w / 6, y + .13, 0), K.ahsap));
    for (let i = 1; i < 8; i++) kova.parca.push(renkle(duzlem(w, .085, x, y + .135, -d / 2 + i * d / 8), K.ahsap));
  }

  // ---- ÜST GÜVERTE AMİRAL DONATILARI (55° oyun kamerasından kudret ve prestij okutan detaylar!) ----
  // 1) Üst altın bataryanın 6×2=12 ahşap-demir tekerlekli top kundağı (55° kameradan güvertede gerçek top kundakları!)
  for (let i = 0; i < 6; i++) {
    const x = -4.6 + i * 2.10, s = sBul(x, 4.4), yG = guverteY(s) + .08, e = yariEn(s, yG) - .82;
    for (const d of [-1, 1]) {
      const z = d * e;
      kova.parca.push(renkle(yz(pahliKutu(.68, .38, .92, .03), x, yG + .24, z), K.ahsap, AP));
      kova.metal.push(renkle(yz(pahliKutu(.74, .08, .22, .02), x, yG + .45, z - d * .12), K.altin, K.altinP));
      for (const sx of [-.24, .24]) for (const sz of [-.30, .30]) {
        kova.metal.push(renkle(new THREE.CylinderGeometry(.11, .11, .08, 8).rotateZ(Math.PI / 2).translate(x + sx, yG + .11, z + sz), K.koyuCelik, K.gumus, .8, true));
      }
    }
  }

  // 2) Bronz & Meşe Irgat / Bocurgat (Ana direkle kıç merdiveni arasındaki açık güverte merkezinde)
  {
    const x = -3.45, y = guverteY(sBul(x, 4.0)) + .11;
    kova.metal.push(renkle(new THREE.CylinderGeometry(.72, .86, .18, 14).translate(x, y + .09, 0), K.koyuCelik, K.gumus, .85, true));
    kova.parca.push(renkle(new THREE.CylinderGeometry(.42, .54, .76, 12).translate(x, y + .56, 0), K.ahsap, AP, .8, true));
    kova.metal.push(renkle(new THREE.CylinderGeometry(.66, .58, .28, 12).translate(x, y + 1.04, 0), K.altin, K.altinP, .88, true));
    kova.metal.push(renkle(new THREE.SphereGeometry(.22, 10, 8).scale(1, .55, 1).translate(x, y + 1.22, 0), K.altinP, K.altinP, .88, true));
    // 6 çevirme kolu (capstan bars)
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      kova.parca.push(renkle(new THREE.CylinderGeometry(.045, .055, 1.35, 6).rotateZ(Math.PI / 2).rotateY(a).translate(x + Math.cos(a) * .78, y + 1.04, Math.sin(a) * .78), K.ahsap, AP, .8, true));
    }
  }

  // 3) 4 Adet Altın Çerçeveli Demir Gülle Piramidi (55° kamerada savaş hazır gemi hissi!)
  for (const [gx, gz] of [[4.7, 1.85], [4.7, -1.85], [-.1, 1.92], [-.1, -1.92]]) {
    const s = sBul(gx, 4.0), gy = guverteY(s) + .09;
    kova.metal.push(renkle(yz(pahliKutu(.76, .10, .76, .02), gx, gy + .05, gz), K.altin, K.altinP));
    const r = .135;
    for (const dx of [-r, r]) for (const dz of [-r, r]) {
      kova.metal.push(renkle(new THREE.SphereGeometry(r, 8, 6).translate(gx + dx, gy + .10 + r, gz + dz), K.koyuCelik, K.gumusP, .85, true));
    }
    kova.metal.push(renkle(new THREE.SphereGeometry(r, 8, 6).translate(gx, gy + .10 + r * 2.45, gz), K.koyuCelik, K.gumusP, .85, true));
  }

  // 4) Baş Kasara Kırığında Eskitilmiş Altın Gemi Çanı Kemeri (Belfry Arch — amiral gemisi imzası!)
  {
    const x = 8.45, y = guverteY(sBul(x, 5.2)) + .10;
    for (const d of [-1, 1]) {
      kova.metal.push(renkle(new THREE.CylinderGeometry(.08, .11, 1.28, 8).translate(x, y + .64, d * .62), K.gumus, K.gumusP, .88, true));
    }
    kova.metal.push(renkle(new THREE.TorusGeometry(.62, .085, 6, 14, Math.PI).rotateY(Math.PI / 2).translate(x, y + 1.22, 0), K.gumus, K.gumusP, .88, true));
    kova.metal.push(renkle(new THREE.ConeGeometry(.24, .42, 10).translate(x, y + 1.24, 0), K.gercekAltin, K.gercekAltinP, .88, true));
    kova.metal.push(renkle(new THREE.SphereGeometry(.12, 8, 6).translate(x, y + 1.92, 0), K.gercekAltinP, K.gercekAltinP, .88, true));
  }

  // 5) Çift Baş Kasara Takip Topu (Pruva yönüne bakan kundaklı ağır takip topları — korkuluk ve gövde bordasına sıfır temas!)
  for (const d of [-1, 1]) {
    const cx = 9.35, cz = d * 1.10, cy = guverteY(sBul(cx, 5.2)) + .10;
    kova.parca.push(renkle(yz(pahliKutu(1.04, .38, .58, .03), cx, cy + .23, cz), K.ahsap, AP));
    for (const sx of [-.32, .32]) for (const sz of [-.30, .30]) {
      kova.metal.push(renkle(new THREE.CylinderGeometry(.11, .11, .08, 8).rotateX(Math.PI / 2).translate(cx + sx, cy + .11, cz + sz), K.koyuCelik, K.gumus, .8, true));
    }
    // Öne (+X) bakan namlu
    const nm = new THREE.CylinderGeometry(.16, .23, 1.38, 12).rotateZ(-Math.PI / 2).translate(cx + .36, cy + .52, cz);
    kova.metal.push(renkle(nm, K.top, K.gumusP, .85, true));
    kova.metal.push(renkle(new THREE.TorusGeometry(.19, .042, 6, 12).rotateY(Math.PI / 2).translate(cx + 1.02, cy + .52, cz), K.altin, K.altinP, .88, true));
  }

  // 6) Kıç Güvertede Filo Amiral Pusula Mührü & Kızıl-Altın Kraliyet Yolu (direk ve dümen arasında sıfır çakışma!)
  {
    const xM = -7.24, sM = sBul(xM, 6.5), yM = guverteY(sM) + .16, R0 = .60;
    // Kızıl kadife + ince altın şeritli kraliyet geçiş halısı (güverte kamberinin üstünde temiz görünür!)
    kova.parca.push(renkle(duzlem(2.45, 1.08, -7.85, yM - .012, 0), K.kizil));
    for (const d of [-1, 1]) kova.metal.push(renkle(duzlem(2.45, .08, -7.85, yM - .006, d * .54), K.gercekAltin));
    // Sekiz köşeli altın-gümüş amiral pusula yıldızı
    const uc = (l, renk, k) => kova[k].push(renkle(geoYap(l.flatMap(q => [q.x, q.y, q.z]), Array(l.length * 2).fill(0), l.map((_, i) => i)), renk));
    const dsk = [], hlk = [], ack = [], koy = [], N0 = 28, D0 = Math.PI / 4;
    const yer = (a, r, h) => V(xM + Math.cos(a) * r, yM + h, -Math.sin(a) * r);
    for (let i = 0; i < N0; i++) {
      const a = i * 2 * Math.PI / N0, c = (i + 1) * 2 * Math.PI / N0;
      dsk.push(yer(0, 0, .01), yer(a, R0, .01), yer(c, R0, .01));
      hlk.push(yer(a, R0, .02), yer(a, R0 * 1.13, .02), yer(c, R0, .02), yer(c, R0, .02), yer(a, R0 * 1.13, .02), yer(c, R0 * 1.13, .02));
    }
    uc(dsk, K.kizil, 'parca'); uc(hlk, K.gumusP, 'metal');
    for (let i = 0; i < 8; i++) {
      const a = i * D0, l = i % 2 ? .58 : .95, g = i % 2 ? .025 : .036, icR = i % 2 ? .20 : .25;
      ack.push(yer(0, 0, g), yer(a - D0 / 2, R0 * icR, g), yer(a, R0 * l, g));
      koy.push(yer(0, 0, g), yer(a, R0 * l, g), yer(a + D0 / 2, R0 * icR, g));
    }
    uc(ack, K.gercekAltinP, 'metal'); uc(koy, K.gercekAltin, 'metal');
  }

  for (const [dx, olc] of [[6.3, 1.0], [-1.2, 1.05], [-8.3, .78]]) {
    const y = guverteY(sBul(dx, 4.5)) + .10;
    kova.metal.push(renkle(new THREE.CylinderGeometry(.70 * olc, .84 * olc, .38, 12).translate(dx, y + .14, 0), K.koyuCelik, K.gumus, .85, true));
    kova.metal.push(renkle(new THREE.TorusGeometry(.72 * olc, .08 * olc, 6, 14).rotateX(Math.PI / 2).translate(dx, y + .34, 0), K.altin, K.altinP, .88, true));
  }
  {
    const y = guverteY(.87) + .10;
    kova.parca.push(renkle(yz(pahliKutu(.92, .76, 1.14, .06), 10.8, y + .28, 0), K.kiris, KP));
    kova.metal.push(renkle(yz(pahliKutu(1.00, .14, 1.22, .03), 10.8, y + .68, 0), K.altin, K.altinP));
  }
  {
    const x = -6.52, y = guverteY(sBul(x, 6.5)) + .11;
    for (const r of [.66, .42]) kova.parca.push(renkle(new THREE.TorusGeometry(r, .065, 6, 18).rotateY(Math.PI / 2).translate(x, y + 1.0, 0), K.ahsap, AP, .8, true));
    for (let i = 0; i < 8; i++) kova.metal.push(renkle(new THREE.CylinderGeometry(.032, .048, .92, 5).translate(0, .46, 0).rotateX(i * Math.PI / 4).translate(x, y + 1.0, 0), K.altin, K.altinP, .85, true));
    kova.metal.push(renkle(new THREE.SphereGeometry(.14, 8, 6).translate(x, y + 1.0, 0), K.altinP, K.altinP, .85, true));
    for (const d of [-.34, .34]) kova.parca.push(renkle(yz(pahliKutu(.18, 1.0, .15), x, y + .48, d), K.kiris, KP));
  }

  // ---- 7. KIÇ AYNASI, BAROK GALERİLER & AAA VİTRAYLI KUBBELİ KÖŞK ----
  const yu = kupeste(0), yt = 1.2, kx = (y, w) => xKic(y) - .34 * (1 - w * w) * kis((y - SU) / (yt - SU)), S0 = sal(0);
  kova.govde.push(ag(10, 14, (u, v) => {
    const w = u * 2 - 1, y = R(SU, yu, Math.pow(v, .9));
    return [V(kx(y, w), y, w * yariEn(0, y)), w * .45, (y - S0 + 6.6) / 11.4];
  }));
  const arka = (k, g, y, z, o = 0) => {
    const w = kis(z / Math.max(.2, yariEn(0, y)), -1, 1), e = Math.max(.2, yariEn(0, y));
    const tz = V((kx(y, w + .05) - kx(y, w - .05)) / (.1 * e), 0, 1).normalize();
    const ty = V((kx(y + .2, w) - kx(y - .2, w)) / .4, 1, 0).normalize();
    const n = tz.clone().cross(ty).normalize();
    kova[k].push(g.applyMatrix4(new THREE.Matrix4().makeBasis(tz, ty, n).setPosition(kx(y, w) + n.x * o, y + n.y * o, z + n.z * o)));
  };
  const yatay = (y, h, d, renk, kn, matK = 'metal') => {
    const q = Math.min(.05, h * .3);
    const pr = [[0, -h / 2], [d - q, -h / 2], [d, -h / 2 + q], [d, h / 2 - q], [d - q, h / 2], [0, h / 2]];
    for (let i = 0; i < pr.length - 1; i++) {
      kova[matK].push(renkle(ag(10, 1, (u, v) => {
        const w = u * 2 - 1, [o, dy] = pr[i + (v ? 1 : 0)];
        return [V(kx(y + dy, w) - o, y + dy, w * yariEn(0, y + dy)), 0, 0];
      }), i === 1 || i === 3 ? kn : renk));
    }
  };
  if (kit) for (const [ad, y] of [['kiris', S0 - 4.48], ['celik', S0 - 2.86]])
    kova.kalip.push(kalipSerit(SERIT[ad], 10, (i, d, dy) => { const w = i / 5 - 1; return V(kx(y + dy, w) - d, y + dy, w * yariEn(0, y + dy)); }, p => p.z / 8));
  else {
  yatay(S0 - 4.48, .36, .20, K.kiris, KP, 'parca');
  yatay(S0 - 2.86, .28, .26, K.koyuCelik, K.koyuCelikP, 'metal');
  yatay(S0 - 2.68, .10, .30, K.gumus, K.gumusP, 'metal');
  }
  yatay(S0 - 1.36, .22, .30, K.gumus, K.gumusP, 'metal');
  yatay(S0 + .12, .24, .34, K.gumus, K.gumusP, 'metal');
  yatay(S0 + 1.18, .20, .36, K.altin, K.altinP, 'metal');

  // Arka vitray pencereler (gerçek baklava vitray dokusu + gümüş/altın pilastr sütunları)
  for (const [py, ph, adet] of [[S0 - .55, .88, 5], [S0 + .68, .78, 4]]) {
    const e = yariEn(0, py) - .46, pw = .54;
    for (let i = 0; i < adet; i++) {
      const z = R(-e + pw / 2, e - pw / 2, i / Math.max(1, adet - 1));
      arka('cam', new THREE.PlaneGeometry(pw, ph), py, z, .09);
      for (const d of [-1, 1]) {
        arka('metal', renkle(pahliKutu(.10, ph + .18, .22, .025), K.gumus, K.gumusP), py, z + d * (pw / 2 + .045), .11);
        arka('metal', renkle(pahliKutu(pw + .12, .10, .22, .025), K.altin, K.altinP), py + d * (ph / 2 + .045), z, .11);
      }
    }
  }

  // Kıç balkonu (kızıl-gümüş teras + oymalı korkuluk sütunları)
  {
    const y = S0 - 1.24, e = yariEn(0, y) - .14, D = .86, M = 12;
    const icX = w => kx(y, w) - .02, disX = w => kx(y, w) - D * (1 - .20 * w * w * w * w), z = w => w * e;
    const serit = (f, g, renk, k = 'parca') => kova[k].push(renkle(ag(M, 1, (u, v) => { const w = u * 2 - 1, [x, yy] = v ? g(w) : f(w); return [V(x, yy, z(w)), 0, 0]; }, true), renk));
    serit(w => [disX(w), y + .12], w => [icX(w), y + .12], K.kizil);
    serit(w => [disX(w), y - .15], w => [disX(w), y + .12], K.gumus, 'metal');
    serit(w => [icX(w), y - .74], w => [disX(w), y - .15], K.koyuCelik, 'metal');
    const tir = [...Array(M + 1)].map((_, i) => { const w = i / M * 2 - 1; return V(disX(w) + .06, y + .74, z(w)); });
    kova.metal.push(renkle(boru([V(icX(-1), y + .74, z(-1)), ...tir, V(icX(1), y + .74, z(1))], .095, .095, 24, 6), K.gumus, K.gumusP, .88, true));
    for (let i = 0; i <= 12; i++) {
      const w = i / 12 * 2 - 1;
      kova.metal.push(renkle(new THREE.CylinderGeometry(.04, .062, .62, 6).translate(disX(w) + .06, y + .42, z(w)), K.gumusP, K.gumusP, .85, true));
    }
  }

  // Yan Barok Gümüş Kıç Galerileri
  {
    const y0 = s => sal(s) - .42, a = .015, c = .21;
    bant(a, c, y0, 1.40, .50, K.koyuCelik, K.koyuCelikP, 'metal');
    bant(a - .006, c + .008, s => y0(s) + .78, .18, .64, K.gumus, K.gumusP, 'metal');
    bant(a - .006, c + .008, s => y0(s) - .78, .18, .64, K.gumus, K.gumusP, 'metal');
    bant(a + .02, c - .02, s => y0(s) - 1.04, .34, .36, K.gumus, K.gumusP, 'metal');
    for (let i = 0; i < 4; i++) {
      const s = R(.035, .185, i / 3), p = nokta(s, y0(s), .58), n = dik(s, y0(s)), ya = Math.atan2(n.x, n.z);
      const tak = (g, dx, dy, dz) => g.translate(dx, dy, dz).rotateY(ya).translate(p.x, p.y, p.z);
      iki('cam', tak(new THREE.PlaneGeometry(.58, .88), 0, 0, 0));
      for (const d of [-1, 1]) {
        iki('metal', renkle(tak(pahliKutu(.10, 1.02, .16, .025), d * .33, 0, .02), K.gumus, K.gumusP));
        iki('metal', renkle(tak(pahliKutu(.76, .10, .16, .025), 0, d * .49, .02), K.altin, K.altinP));
      }
    }
  }

  // AAA PÜRÜZSÜZ DÖVME GÜMÜŞ KUBBELİ KAPTAN KÖŞKÜ & ALTIN TONOZLU ARKA KÖŞK (tamamen üst kıç güvertesine oturan mimari!)
  {
    const xK = -11.05, yTab = guverteY(sBul(xK, 7.6)) + .04;
    kova.parca.push(renkle(new THREE.CylinderGeometry(1.48, 1.56, 1.58, 14).translate(xK, yTab + .79, 0), K.kizil, null, .82, true));
    kova.metal.push(renkle(new THREE.TorusGeometry(1.56, .12, 6, 18).rotateX(Math.PI / 2).translate(xK, yTab + .08, 0), K.gumus, K.gumusP, .88, true));
    kova.metal.push(renkle(new THREE.TorusGeometry(1.50, .13, 6, 18).rotateX(Math.PI / 2).translate(xK, yTab + 1.56, 0), K.gumus, K.gumusP, .88, true));
    kova.metal.push(renkle(new THREE.TorusGeometry(1.54, .07, 6, 18).rotateX(Math.PI / 2).translate(xK, yTab + 1.70, 0), K.gercekAltin, K.gercekAltinP, .88, true));
    for (let i = 0; i < 8; i++) {
      const a = (i + .5) * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a);
      kova.metal.push(renkle(new THREE.CylinderGeometry(.09, .11, 1.58, 6).translate(xK + ca * 1.52, yTab + .79, sa * 1.52), K.gumus, K.gumusP, .88, true));
      const pA = i * Math.PI / 4;
      kova.cam.push(new THREE.PlaneGeometry(.62, .90).rotateY(-pA + Math.PI / 2).translate(xK + Math.cos(pA) * 1.50, yTab + .82, Math.sin(pA) * 1.50));
    }
    const kubbe = new THREE.SphereGeometry(1.52, 24, 14, 0, Math.PI * 2, 0, Math.PI * .54).scale(1.0, 1.24, 1.0).translate(xK, yTab + 1.56, 0);
    if (kit) for (let i = 0; i < 16; i++) kova.kalip.push(kalipParca(PARCA[i % 2 ? 'kubbe' : 'kaburga']).rotateY(Math.PI / 2 - i * Math.PI / 8).translate(xK, yTab + 1.56, 0));
    else kova.metal.push(renkle(kubbe, K.gumus, K.gumusP, .88, true));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const pts = [...Array(9)].map((_, j) => {
        const phi = j / 8 * Math.PI * .52;
        return V(xK + Math.cos(a) * Math.sin(phi) * 1.56, yTab + 1.56 + Math.cos(phi) * 1.90, Math.sin(a) * Math.sin(phi) * 1.56);
      });
      if (!kit) kova.metal.push(renkle(boru(pts, .074, .050, 12, 6), i % 2 ? K.gercekAltin : K.koyuCelik, K.gumusP, .88, true));
    }
    kova.metal.push(renkle(new THREE.CylinderGeometry(.25, .34, .24, 12).translate(xK, yTab + 3.48, 0), K.gercekAltin, K.gercekAltinP, .88, true));
    kova.metal.push(renkle(new THREE.SphereGeometry(.23, 12, 8).translate(xK, yTab + 3.76, 0), K.gercekAltinP, K.gercekAltinP, .88, true));
    kova.metal.push(renkle(new THREE.ConeGeometry(.10, .74, 8).translate(xK, yTab + 4.30, 0), K.gumusP, K.gumusP, .88, true));

    // 4. MADDE: Arka köşk tonozu da sert dövme çelik-gümüş + ince altın kenar ve tonoza tam bağlı 3 vitray kıç feneri!
    const xAr = -12.75, yAr = yTab + .12;
    kova.parca.push(renkle(yz(pahliKutu(1.42, 1.48, 3.46, .08), xAr, yAr + .74, 0), K.kizil));
    const tonoz = new THREE.CylinderGeometry(1.46, 1.46, 1.56, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, .68, 1.18).translate(xAr, yAr + 1.48, 0);
    kova.metal.push(renkle(tonoz, K.koyuCelik, K.gumusP, .88, true));
    // Tonoz sırtında 3 ince gümüş-altın kaburga kemeri
    for (const dx of [-.60, 0, .60]) {
      kova.metal.push(renkle(new THREE.TorusGeometry(1.48, .06, 6, 16, Math.PI).rotateY(Math.PI / 2).scale(1, .69, 1.18).translate(xAr + dx, yAr + 1.48, 0), dx === 0 ? K.gercekAltin : K.gumus, K.gumusP, .88, true));
    }
    for (const [z, o] of [[0, 1.18], [-1.36, .88], [1.36, .88]]) {
      const fx = xAr - .62, fy = yAr + 2.16 + (z === 0 ? .42 : .04);
      // Tonoza tam saplanan uzun dövme çelik fener direği + taban halkası (sıfır boşluk!)
      const kokY = yAr + 1.42 + (z === 0 ? .95 : .42);
      const direkBoy = Math.max(.32, fy - kokY);
      kova.metal.push(renkle(new THREE.CylinderGeometry(.062, .088, direkBoy, 6).translate(fx, kokY + direkBoy / 2, z), K.koyuCelik, K.gumusP, .85, true));
      kova.metal.push(renkle(new THREE.CylinderGeometry(.31 * o, .21 * o, .13, 10).translate(fx, fy + .04, z), K.gercekAltin, K.gercekAltinP, .88, true));
      kova.cam.push(new THREE.CylinderGeometry(.28 * o, .20 * o, .64 * o, 10).translate(fx, fy + .42 * o, z));
      kova.metal.push(renkle(new THREE.ConeGeometry(.38 * o, .36 * o, 10).translate(fx, fy + .92 * o, z), K.gercekAltin, K.gercekAltinP, .88, true));
    }
  }

  // Dümen palası
  {
    const Y = [...Array(7)].map((_, i) => R(SU, S0 - 3.3, i / 6)), f = new THREE.Shape();
    const pala = y => R(1.22, .40, (y - SU) / Math.max(.2, S0 - 3.3 - SU));
    Y.forEach((y, i) => f[i ? 'lineTo' : 'moveTo'](xKic(y) - pala(y), y));
    [...Y].reverse().forEach(y => f.lineTo(xKic(y) + .06, y));
    kova.parca.push(renkle(new THREE.ExtrudeGeometry(f, { depth: .28, bevelEnabled: false }).translate(0, 0, -.14), K.kiris, KP));
    for (const y of [.35, S0 - 3.8]) kova.metal.push(renkle(yz(pahliKutu(pala(y) + .16, .15, .36, .03), xKic(y) - pala(y) / 2, y, 0), K.altin, K.altinP));
  }

  // ---- 8. İÇERİDE KALAN GÖRÜNMEYEN ÜÇGEN AYIKLAMA & BİRLEŞTİRME ----
  const icinde = (x, y, z) => {
    if (y < SU - .03) return true;
    if (x < xKic(y) + .06 || x > xBas(y) - .06) return false;
    const s = sBul(x, y), e = yariEn(s, y);
    z = Math.abs(z);
    if (z > e - .03) return false;
    return y < guverteY(s) - .05 || (z > e - .22 && y < kupeste(s) - .05);
  };
  const ayikla = g => {
    const A = g.attributes, p = A.position, kal = [], a = V(0, 0, 0), b2 = V(0, 0, 0), c = V(0, 0, 0);
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b2.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      if ([a, b2, c].every(q => icinde(q.x, q.y, q.z))) continue;
      b2.sub(a); c.sub(a); b2.cross(c); const l = b2.length(); if (l < 1e-7) continue; kal.push(i);
    }
    for (const ad of Object.keys(A)) {
      const q = A[ad], k = q.itemSize, o = new Float32Array(kal.length * 3 * k);
      kal.forEach((i, j) => o.set(q.array.subarray(i * k, (i + 3) * k), j * 3 * k));
      g.setAttribute(ad, new THREE.BufferAttribute(o, k));
    }
    return g;
  };
  const duz = g => {
    g = g.index ? g.toNonIndexed() : g;
    for (const ad of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(ad)) g.deleteAttribute(ad);
    return g;
  };
  const geo = {};
  for (const k of Object.keys(kova)) {
    const temiz = kova[k].map(duz).map(g => k === 'govde' || k === 'guverte' ? g : ayikla(g)).filter(g => g.attributes.position.count).map(g => {
      if (k === 'cam' || k === 'govde' || k === 'guverte') g.deleteAttribute('color');
      return g;
    });
    geo[k] = mergeGeometries(temiz, false);
    geo[k].scale(GOVDE_OLCEK, GOVDE_OLCEK, GOVDE_OLCEK);
  }
  return { geo, uclar: uclar.map(([x, y, z]) => [x * GOVDE_OLCEK, y * GOVDE_OLCEK, z * GOVDE_OLCEK]) };
}

// ultra: dış parçalar Blender kalıbından (tools/blender-kalip); false: ilk (kodla çizilen) Paladin
export function kraliyetKalyonuGovde(bitis = 'kraliyet', ultra = false) {
  const ad = bitis + (ultra ? '|ultra' : '');
  if (!geoCache.has(ad)) geoCache.set(ad, kur(bitis, ultra));
  const { geo, uclar } = geoCache.get(ad), m = malzemeler(bitis), grup = new THREE.Group();
  for (const k of Object.keys(geo)) {
    const o = new THREE.Mesh(geo[k], m[k]);
    o.castShadow = k !== 'cam';
    o.receiveShadow = k !== 'cam' && k !== 'metal';
    o.name = k;
    grup.add(o);
  }
  const kutu = new THREE.Box3(
    V((xKic(6.2) - 1.2) * GOVDE_OLCEK, TABAN * GOVDE_OLCEK, -YARI_EN * GOVDE_OLCEK),
    V(16.6 * GOVDE_OLCEK, 11.0 * GOVDE_OLCEK, YARI_EN * GOVDE_OLCEK)
  );
  const sGuv = x => sBul(x / GOVDE_OLCEK, 4.4);
  return {
    grup, uclar,
    olcu: {
      kutu,
      guverte: x => guverteY(kis(sGuv(x), .01, .96)) * GOVDE_OLCEK,
      borda: x => { const s = kis(sGuv(x), .004, .98), y = kupeste(s); return { z: yariEn(s, y) * GOVDE_OLCEK, y: (y + .12) * GOVDE_OLCEK }; }
    }
  };
}
