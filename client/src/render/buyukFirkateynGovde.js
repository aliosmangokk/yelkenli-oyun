// ELİT GEMİ V2 gövdesi: tek matematiksel yüzeyden kurulan zarif gövde, pahlı kuşaklar, zırhlı lombarlar ve ağır toplar.
// Bütün parçalar aynı yüzeye oturur; bu yüzden kenarlar her açıdan net kalır.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// ---- Gövde yüzeyi: s kıçtan (0) pruvaya (1), y yükseklik ----
const TABAN = -2, YARI_EN = 2.74;
const SU = -.15; // deniz gövdeyi örtmediği için kaplama su hattının hemen altında biter; gemi suya oturur
const xHam = y => -12.5 - .17 * (y - 1), xBas = y => 7.6 + 6.1 * Math.pow(Math.max(0, (y + 2) / 7.6), .58);
// Kıç: son topun arkasında (KB) başlayan yumuşak geçişle kısalır; ayna yukarıda taşar, altı suya doğru içeri süzülür
// Kıç kalkışı: ana kavis dümenin önünden yukarı süzülür; kuşaklar, pencereler, toplar ve güverte onunla kalkar
const KIC = { kalkis: 2.7, bas: .46, us: 1.8, kasara: 0.9, ust: 0.64, dar: 0.86, dumen: 0.35, sirt: 0.95 };
const KB = -7.9, xKic = y => -11.1 - .20 * (y - 1) + 1.70 * (1 - st(-.3, 1.75 + KIC.kalkis, y));
const xs = (s, y) => { const x = R(xHam(y), xBas(y), s); return x >= KB ? x : x + (xKic(y) - xHam(y)) * Math.pow((KB - x) / (KB - xHam(y)), 1.3); };
const sal = s => 3.62 + 1.30 * Math.pow(Math.max(0, (s - .42) / .58), 2) + KIC.kalkis * Math.pow(Math.max(0, (KIC.bas - s) / KIC.bas), KIC.us); // ana kavis
const KIRIK = { bas: .755, kic: .33, ust: .15 };
const kupeste = s => sal(s) + .30 * st(KIRIK.bas - .035, KIRIK.bas + .02, s) + (KIC.kasara + KIC.sirt * kis((s - .16) / .145)) * st(KIRIK.kic + .055, KIRIK.kic - .005, s) + KIC.ust * st(KIRIK.ust + .04, KIRIK.ust - .025, s);
// Dümen güvertesi (rüzgâr gülü) dümdüzdür: eğimin en yüksek noktasının biraz üstünde durur, küpeşte onunla birlikte yükselir
const DUMEN_Y = R(sal(KIRIK.kic), sal(KIRIK.ust), .8) + KIC.kasara - .60 + KIC.dumen;
const guverteY = s => s > KIRIK.bas ? sal(s) - .28 : s > KIRIK.kic ? sal(s) - .92 : s > KIRIK.ust ? DUMEN_Y : R(sal(KIRIK.ust), sal(s), .5) + KIC.kasara + KIC.ust - .56;
function yariEn(s, y) {
  const t = kis((y + 2) / 7);
  const q = Math.max(0, (s - .50) / .50), p = Math.max(0, 1 - s / .42);
  const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.50 + .62 * t)), 1.02 - .22 * t);
  const kic = 1 - (.15 + .62 * (1 - t) * (1 - t)) * Math.pow(p, 1.75);
  const kesit = y < 1.5 ? Math.pow(Math.sin(Math.PI / 2 * kis((y + 2) / 3.5)), .72) : 1 - .115 * Math.pow((y - 1.5) / 3.4, 1.25);
  // Kıç altı: su kuşağının altında gövde dümen bodoslamasına doğru kadeh gibi daralır
  const a = Math.max(0, 1 - s / .30), ust = sal(s) - 3.30, alt = a && y < ust ? 1 - KIC.dar * Math.pow(a, 1.25) * st(0, 1, (ust - y) / (ust - SU)) : 1;
  return YARI_EN * bas * kic * kesit * alt;
}
const nokta = (s, y, d = 0) => { const p = V(xs(s, y), y, yariEn(s, y)); return d ? p.addScaledVector(dik(s, y), d) : p; };
function dik(s, y) {
  const e = .004, a = nokta(Math.max(0, s - e), y), b = nokta(Math.min(1, s + e), y), c = nokta(s, y - .03), d = nokta(s, y + .03);
  const n = b.sub(a).cross(d.sub(c)); if (n.z < 0) n.negate(); n.y *= .35; return n.normalize();
}
// Burun: bordaya teğet başlar, içbükey süzülerek tek bir uca toplanır (u: 0 borda → 1 ağız, v: 0 su hattı → 1 üst kenar)
const BURUN_S = .88, BURUN_UST = sal(BURUN_S) + .02;
const agizEgri = new THREE.CubicBezierCurve3(V(10.75, SU, 0), V(12.9, .35, 0), V(15.0, 2.05, 0), V(17.3, 5.6, 0));
function burunHam(u, v) {
  const y = R(SU, BURUN_UST, v), a = nokta(BURUN_S, y), yon = a.clone().sub(nokta(BURUN_S - .01, y - (sal(BURUN_S) - sal(BURUN_S - .01)))).normalize(), e = agizEgri.getPoint(kis(v)); e.z = .07;
  const L = Math.min(a.distanceTo(e) * .55, yon.z < 0 ? (a.z - .16) / -yon.z : 9), c = a.clone().addScaledVector(yon, L), w = 1 - u;
  return a.multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(e, u * u);
}
function burun(u, v, d = 0, dy = 0) { // d: yüzeyden dışarı, dy: yüzey boyunca yukarı
  const p = burunHam(u, v); if (!d && !dy) return p;
  const k = .01, ul = burunHam(Math.min(1, u + k), v).sub(burunHam(Math.max(0, u - k), v)), vl = burunHam(u, Math.min(1, v + k)).sub(burunHam(u, Math.max(0, v - k))).normalize(), n = ul.cross(vl); if (n.z < 0) n.negate(); n.y *= .35;
  return p.addScaledVector(n.normalize(), d).addScaledVector(vl, dy);
}
const sBul = (x, y) => {
  if (x >= KB) return kis((x - xHam(y)) / (xBas(y) - xHam(y)));
  let a = 0, b = .3; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; xs(m, y) < x ? a = m : b = m; } return (a + b) / 2;
};

// ---- Yüzey kurucular ----
const geoYap = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
function ag(nu, nv, f, ters = false) { // f(i,j) → [p, u, v]
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, u, v] = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  return geoYap(pos, uv, idx);
}
const ayna = g => { const h = g.clone(), p = h.attributes.position, n = h.attributes.normal; for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)); } if (h.index) { const a = h.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } } else for (const ad of Object.keys(h.attributes)) { const q = h.attributes[ad], k = q.itemSize, a = q.array; for (let i = 0; i < q.count; i += 3) for (let m = 0; m < k; m++) { const t = a[i * k + m]; a[i * k + m] = a[(i + 1) * k + m]; a[(i + 1) * k + m] = t; } } return h; };
// Tek renk + pah parlaklığı köşe rengine yazılır
function renkle(g, renk, kenar = null, parlak = .85) {
  g = g.index ? g.toNonIndexed() : g; if (kenar) g.computeVertexNormals();
  const n = g.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const x = Math.abs(n.getX(i)), y = n.getY(i), z = Math.abs(n.getZ(i));
    const pah = kenar ? kis((1 - Math.max(x, Math.abs(y), z) - .04) * 5) * parlak : 0, isik = .80 + .20 * Math.max(0, y) - .22 * Math.max(0, -y);
    for (let k = 0; k < 3; k++) c[i * 3 + k] = (kenar ? R(renk[k], kenar[k], pah) : renk[k]) * isik;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g;
}
const pahliKutu = (bx, by, bz, pah = .035) => {
  const a = bx / 2 - pah, b = by / 2 - pah, s = new THREE.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.lineTo(-a, -b);
  return new THREE.ExtrudeGeometry(s, { depth: bz - pah * 2, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 1 }).translate(0, 0, -bz / 2 + pah);
};

// ---- Dokular: gövde kalası, güverte ve kabartmaları ----
const rast = t => { let a = t; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; };
function kabartma(cv, guc) {
  const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, o = document.createElement('canvas'); o.width = w; o.height = h;
  const q = o.getContext('2d'), im = q.createImageData(w, h), e = im.data, Y = (x, y) => d[(((y + h) % h) * w + (x + w) % w) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (Y(x - 1, y) - Y(x + 1, y)) * guc, b = (Y(x, y + 1) - Y(x, y - 1)) * guc, l = 1 / Math.hypot(a, b, 1), i = (y * w + x) * 4; e[i] = (a * l * .5 + .5) * 255; e[i + 1] = (b * l * .5 + .5) * 255; e[i + 2] = (l * .5 + .5) * 255; e[i + 3] = 255; }
  q.putImageData(im, 0, 0); return o;
}
const dokuYap = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t; };
function kalas(w, h, sira, renkAl, tohum, derz = 3, oyn = 1) { // oyn: tahtalar arası ton ve damar farkı
  const rn = rast(tohum), a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = w; a.height = b.height = h;
  const g = a.getContext('2d'), k = b.getContext('2d'), H = h / sira;
  for (let i = 0; i < sira; i++) {
    const y = i * H, r = renkAl((i + .5) / sira); let x = -rn() * w * .4;
    while (x < w) {
      const en = w * (.30 + rn() * .22), ton = 1 + (rn() - .5) * .20 * oyn;
      g.fillStyle = `rgb(${r.map(v => Math.min(255, v * 255 * ton) | 0).join(',')})`; g.fillRect(x, y, en, H); k.fillStyle = `rgb(${[0, 0, 0].map(() => 165 + ((ton - 1) * 120 | 0)).join(',')})`; k.fillRect(x, y, en, H);
      for (let d = 0; d < 9; d++) { const yy = y + rn() * H, aa = (.05 + rn() * .10) * oyn; g.fillStyle = rn() < .6 ? `rgba(0,0,0,${aa})` : `rgba(255,225,185,${aa * .55})`; g.fillRect(x + rn() * en * .5, yy, en * (.3 + rn() * .5), 1 + rn() * 1.4); k.fillStyle = `rgba(0,0,0,${aa})`; k.fillRect(x, yy, en, 1.2); }
      g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(x, y, 2, H); k.fillStyle = '#000'; k.fillRect(x, y, 2.4, H);
      for (const c of [8, en - 8]) for (const q of [.28, .72]) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + c, y + H * q, 1.6, 0, 7); g.fill(); }
      x += en;
    }
    g.fillStyle = 'rgba(0,0,0,.66)'; g.fillRect(0, y, w, derz); g.fillStyle = 'rgba(255,230,190,.10)'; g.fillRect(0, y + derz, w, 1.5); k.fillStyle = '#000'; k.fillRect(0, y, w, derz);
  }
  return { map: dokuYap(a), normalMap: dokuYap(kabartma(b, 2.2)) };
}

export const BITISLER = {
  obsidyen: { ad: 'Obsidyen ve kızıl', govde: '#17161a', kusak: '#5a1018', alt: '#0f0e11', kiris: '#1d1c21', zirh: '#2b2a31', zirhP: '#8b8a96', ahsap: '#232127', guverte: '#3b373a', altin: '#3a4048', altinP: '#98a3b0', top: '#31353c', topP: '#7d8693', bilezik: '#a9b6c3', bilezikP: '#f4faff', isik: '#ff6a24', direk: '#1c1a1d' },
  gece: { ad: 'Gece ve buz çeliği', govde: '#101a2b', kusak: '#1d3d63', alt: '#0b111b', kiris: '#162234', zirh: '#2a3e56', zirhP: '#a6cbe4', ahsap: '#1c2633', guverte: '#37404a', altin: '#8ba9bf', altinP: '#f0faff', top: '#5f7c92', topP: '#e6f5ff', bilezik: '#b9d6e8', bilezikP: '#f0faff', isik: '#4fc4ff', direk: '#141a22' },
  fildisi: { ad: 'Fildişi ve altın', govde: '#b9b2a4', kusak: '#1b1c22', alt: '#16161a', kiris: '#1d1d22', zirh: '#ccc5b6', zirhP: '#fffaf0', ahsap: '#26242a', guverte: '#4a4546', altin: '#c48a2c', altinP: '#ffdc94', top: '#8f6226', topP: '#ffd283', bilezik: '#e2a544', bilezikP: '#ffdc94', isik: '#ffa63c', direk: '#201e22' }
};
const matCache = new Map();
function malzemeler(id) {
  if (matCache.has(id)) return matCache.get(id);
  const b = BITISLER[id], g = hex(b.govde), ku = hex(b.kusak), al = hex(b.alt);
  // Doku yüksekliği 10 birim; şeritler ana kavise göre (v=0 üstte)
  const gv = kalas(1024, 1024, 22, v => { const y = (1 - v) * 10 - 6.5; return y < -3.35 ? al : y > -2.72 && y < -1.02 ? ku : g; }, 71);
  const dk = kalas(1024, 512, 10, () => hex(b.guverte), 913, 3, .45);
  const m = {
    govde: new THREE.MeshStandardMaterial({ map: gv.map, normalMap: gv.normalMap, normalScale: new THREE.Vector2(.45, .45), roughness: .40, metalness: .12, side: THREE.DoubleSide }),
    guverte: new THREE.MeshStandardMaterial({ map: dk.map, normalMap: dk.normalMap, normalScale: new THREE.Vector2(.35, .35), roughness: .78, side: THREE.DoubleSide }),
    parca: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .60, metalness: .05 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .42 }),
    cam: new THREE.MeshStandardMaterial({ color: new THREE.Color(b.isik).multiplyScalar(.12), emissive: new THREE.Color(b.isik), emissiveIntensity: .72, roughness: .75 })
  };
  matCache.set(id, m); return m;
}

const geoCache = new Map();
function kur(id) {
  const b = BITISLER[id], K = Object.fromEntries(Object.entries(b).filter(([k]) => k !== 'ad').map(([k, v]) => [k, hex(v)]));
  const KP = K.kiris.map(v => v * 2.3 + .05), AP = K.ahsap.map(v => v * 1.75 + .04), SIYAH = [.018, .015, .014];
  const kova = { govde: [], guverte: [], parca: [], metal: [], cam: [] };
  const iki = (k, g) => kova[k].push(g, ayna(g));
  const uclar = [];

  // ---- Dış kaplama (pruvada ve kırıklarda sık örgü) ----
  const ds = [...new Set([...Array(61)].map((_, i) => +(i / 60).toFixed(4)).concat([.115, .135, .155, .175, .30, .32, .34, .36, .735, .745, .76, .775, .975, .99]))].sort((a, c) => a - c);
  const N = ds.length - 1, sAl = u => ds[Math.round(u * N)];
  iki('govde', ag(N, 14, (u, v) => { const s = sAl(u), y = R(s > BURUN_S + .02 ? BURUN_UST - .25 : SU, kupeste(s), Math.pow(v, .9)); const p = nokta(s, y); return [p, p.x / 8, (y - sal(s) + 6.5) / 10]; }));
  // Küpeşte iç yüzü: tahtalar küpeşteye paralel gider (doku küpeşteden aşağı eşit ölçekle), basamakta kırılmaz
  const ic = (s, y, d = .24) => { const p = nokta(s, y); p.z = Math.max(0, p.z - d); if (s > .9) p.x -= d * (s - .9) * 9; return p; };
  iki('govde', ag(N, 1, (u, v) => { const s = sAl(u), k = kupeste(s), p = ic(s, R(guverteY(s) - .1, k, v)); return [p, p.x / 8, .54 - (k - p.y) * .062]; }, true));

  // ---- Kuşaklar: pahlı şeritler gövdeyi boydan boya izler ----
  const bant = (s0, s1, yf, h, d, renk, kenar, k = 'parca', taban = 0, n = 0) => {
    const M = n || Math.max(6, Math.round((s1 - s0) * 70)), p = Math.min(.055, h * .28, d * .5), ince = h < .1, pr = ince ? [[0, -h / 2], [d, -h / 2], [d, h / 2], [0, h / 2]] : [[0, -h / 2], [d - p, -h / 2], [d, -h / 2 + p], [d, h / 2 - p], [d - p, h / 2], [0, h / 2]], Y = pr.length - 1; // ince hat üç düz yüz, ağır kuşak pahlı
    for (let e = 0; e < Y; e++) {
      const g = ag(M, 1, (u, v) => { const s = R(s0, s1, u), y = yf(s) + pr[e + (v ? 1 : 0)][1]; return [nokta(s, kis(y, TABAN, 9), taban + pr[e + (v ? 1 : 0)][0]), 0, 0]; });
      iki(k, renkle(g, (ince ? e === 2 : e === 1 || e === 3) ? kenar : e === 0 ? renk.map(x => x * .6) : renk));
    }
    for (const s of [s0, s1]) if (s > .01 && s < .99) { const q = pr.map(([o, y]) => nokta(s, yf(s) + y, taban + o)), pos = [], idx = []; q.forEach(v => pos.push(v.x, v.y, v.z)); for (let i = 1; i < Y; i++) s === s0 ? idx.push(0, i + 1, i) : idx.push(0, i, i + 1); iki(k, renkle(geoYap(pos, pos.map(() => 0).slice(0, q.length * 2), idx), renk)); }
  };
  const ka = d => s => sal(s) + d;
  bant(0, BURUN_S + .002, ka(-3.42), .34, .17, K.kiris, KP);               // su kuşağı
  bant(0, BURUN_S + .002, ka(-2.86), .30, .22, K.kiris, KP);               // batarya altı ağır kuşak
  bant(0, BURUN_S + .002, ka(-2.64), .09, .20, K.altin, K.altinP, 'metal');
  bant(0, BURUN_S + .002, ka(-1.02), .09, .16, K.altin, K.altinP, 'metal');
  bant(0, BURUN_S + .002, ka(-.84), .26, .18, K.kiris, KP);                // batarya üstü kuşak
  bant(0, 1, s => kupeste(s) - .17, .085, .11, K.altin, K.altinP, 'metal', 0, 110); // küpeşte altı altın hat
  { const a = .172, c = .375, mid = s => (sal(s) - .71 + kupeste(s) - .22) / 2, yh = s => (kupeste(s) - .22 - sal(s) + .71) / 2 * .56 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow((s - a) / (c - a), .80))), .45), S = u => R(a, c, u);
    iki('metal', renkle(ag(30, 1, (u, v) => { const s = S(u); return [nokta(s, mid(s) + (v * 2 - 1) * yh(s), .035), 0, 0]; }), K.kusak));
    for (const d of [-1, 1]) for (const [o, w, k] of [[.035, .10, 0], [.10, .10, 1]]) iki('metal', renkle(ag(30, 1, (u, v) => { const s = S(u); return [nokta(s, mid(s) + d * (yh(s) + (v * 2 - 1) * .045 * (k ? .5 : 1)), k ? w : .06), 0, 0]; }, d < 0), k ? K.altinP : K.altin)); }
  // Küpeşte başlığı: geniş, koyu, kenarı aydınlık
  const baslik = (s, o, y) => { const p = nokta(s, kupeste(s)), n = dik(s, kupeste(s)); p.addScaledVector(n, o); if (p.z < 0 || s > .985) p.z = Math.max(0, p.z); p.y += y; return p; };
  const bp = [[-.32, -.02], [-.32, .08], [-.27, .13], [.15, .13], [.20, .08], [.20, -.05], [-.32, -.02]];
  for (let e = 0; e < 6; e++) iki('parca', renkle(ag(N, 1, (u, v) => { const s = sAl(u), q = bp[e + (v ? 1 : 0)]; return [baslik(s, q[0], q[1]), 0, 0]; }, true), e === 1 || e === 3 ? AP : K.ahsap));

  // ---- Omurga, baş bodoslama ve gaga ----
  const yol = (P, w0, w1, h0, h1, renk, kenar, k = 'parca') => { // xy düzleminde kıvrılan pahlı kiriş
    const n = P.length - 1, pr = [[-1, -1], [1, -1], [1, .75], [.6, 1], [-.6, 1], [-1, .75], [-1, -1]];
    for (let e = 0; e < 6; e++) kova[k].push(renkle(ag(n, 1, (u, v) => { const i = Math.round(u * n), t = P[Math.min(n, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), d = V(t.y, -t.x, 0), q = pr[e + (v ? 1 : 0)]; return [P[i].clone().addScaledVector(d, q[1] * R(h0, h1, u)).add(V(0, 0, q[0] * R(w0, w1, u))), 0, 0]; }), e === 2 || e === 4 ? kenar : renk));
  };
  const egri = (l, n) => new THREE.CatmullRomCurve3(l.map(q => V(...q))).getPoints(n);
  const boru = (l, r0, r1, n, k = 6) => { const c = new THREE.CatmullRomCurve3(l.map(q => q.isVector3 ? q : V(...q))), g = new THREE.TubeGeometry(c, n, 1, k), p = g.attributes.position, o = V(0, 0, 0); for (let i = 0; i <= n; i++) { c.getPointAt(i / n, o); const r = R(r0, r1, i / n); for (let j = 0; j <= k; j++) { const a = i * (k + 1) + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r); } } return g; };
  yol([...Array(26)].map((_, i) => { const y = R(2.2, 5.15, i / 25); return V(xBas(y) + .04, y, 0); }), .17, .17, .24, .22, K.kiris, KP);
  // Burun kaplaması: gövdenin renk kuşakları aynı dokuyla uca kadar sürer
  iki('govde', ag(30, 16, (u, v) => { const p = burun(u, v); return [p, p.x / 8, (R(SU, BURUN_UST, v) - sal(BURUN_S) + 6.5) / 10]; }));
  // Burun üstü: koyu güverte, orta hatta hafif sırt
  iki('parca', renkle(ag(30, 2, (u, w) => { const p = burun(u, 1); p.z *= 1 - w; p.y += .05 * w; return [p, 0, 0]; }), K.ahsap));
  // Kuşaklar burunda devam eder, ağza yaklaştıkça incelir
  const burunBant = (dy, h, d, renk, kenar, k = 'parca', son = .35) => {
    const bas = son > .45 && dy > -.5 ? u => Math.min(1, .12 + u * 5) : () => 1, v0 = (sal(BURUN_S) + dy - SU) / (BURUN_UST - SU), p = Math.min(.055, h * .28, d * .5), pr = [[0, -h / 2], [d - p, -h / 2], [d, -h / 2 + p], [d, h / 2 - p], [d - p, h / 2], [0, h / 2]];
    for (let e = 0; e < 5; e++) iki(k, renkle(ag(26, 1, (u, v) => { const q = pr[e + (v ? 1 : 0)], o = R(1, son, u * u) * bas(u); return [burun(u, v0, q[0] * o, q[1] * o), 0, 0]; }), e === 1 || e === 3 ? kenar : e === 0 ? renk.map(x => x * .6) : renk));
  };
  burunBant(-3.42, .34, .17, K.kiris, KP); burunBant(-2.86, .30, .22, K.kiris, KP); burunBant(-2.64, .09, .20, K.altin, K.altinP, 'metal', .7);
  burunBant(-1.02, .09, .16, K.altin, K.altinP, 'metal', .7); burunBant(-.84, .26, .18, K.kiris, KP);
  burunBant(-.10, .26, .20, K.zirh, K.zirhP, 'parca', .5); burunBant(.06, .09, .24, K.altin, K.altinP, 'metal', .8); // üst kenar: zırh dudak + altın hat
  // Keskin ağız: su hattından uca tek parça çelik bıçak, önünde ince altın çizgi
  const agiz = agizEgri.getPoints(36);
  yol(agiz, .11, .09, .07, .12, K.zirh, K.zirhP);
  yol(agiz.map((q, i) => { const n = agizEgri.getTangent(i / 36); return q.clone().add(V(n.y * R(.05, .14, i / 36), -n.x * R(.05, .14, i / 36), 0)); }), .07, .05, .07, .05, K.altin, K.altinP, 'metal');
  // Uç: gövde burnundan 28° açıyla 7.5m uzanan dövme çelik pruva mızrağı, bilezikler ve alt mahmuz desteği
  {
    const kok = agizEgri.getPoint(1), aci = 28 * Math.PI / 180, boy = 7.5, r0 = .25, r1 = .10;
    const yon = V(Math.cos(aci), Math.sin(aci), 0), dikY = V(-yon.y, yon.x, 0), YUK = V(0, 1, 0);
    const pt = t => kok.clone().addScaledVector(yon, boy * t);
    const parca = (a, b2, ra, rb, k, renk, kenar = 8) => {
      const l = b2.clone().sub(a), g = new THREE.CylinderGeometry(rb, ra, l.length(), kenar, 1);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, l.clone().normalize())).translate((a.x + b2.x) / 2, (a.y + b2.y) / 2, (a.z + b2.z) / 2);
      kova[k].push(renkle(g, renk));
    };
    // Gövde ucuna gömülü soket ve parlak bilezik
    parca(kok.clone().addScaledVector(yon, -.55), kok.clone().addScaledVector(yon, .25), r0 * 1.15, r0 * 1.06, 'parca', K.zirh, 10);
    parca(kok.clone().addScaledVector(yon, .05), kok.clone().addScaledVector(yon, .34), r0 * 1.24, r0 * 1.20, 'metal', K.altinP, 10);
    // Konik daralan 8 yüzlü ana demir çubuk + üst parlak sırt ve alt zırh kaburgası
    for (let i = 0; i < 4; i++) {
      const tA = i / 4, tB = (i + 1) / 4, pA = pt(tA), pB = pt(tB);
      const rA = R(r0, r1, Math.pow(tA, .85)), rB = R(r0, r1, Math.pow(tB, .85));
      parca(pA, pB, rA, rB, 'metal', K.altin, 8);
      parca(pA.clone().addScaledVector(dikY, rA * .88), pB.clone().addScaledVector(dikY, rB * .88), .042, .035, 'metal', K.altinP, 5);
      parca(pA.clone().addScaledVector(dikY, -rA * .88), pB.clone().addScaledVector(dikY, -rB * .88), .045, .038, 'parca', K.zirh, 5);
    }
    // Dövme demir bilezikler (orta + flok bağlantı halkası)
    for (const t of [.26, .62, .93]) {
      const p = pt(t), r = R(r0, r1, t);
      parca(p.clone().addScaledVector(yon, -.13), p.clone().addScaledVector(yon, .13), r * 1.32, r * 1.32, 'metal', K.altinP, 10);
    }
    // Uçtaki keskin 4 yüzlü mızrak başı
    const uc = pt(1), q = new THREE.Quaternion().setFromUnitVectors(YUK, yon);
    const koy = (g, d) => g.applyQuaternion(q).translate(uc.x + yon.x * d, uc.y + yon.y * d, 0);
    kova.metal.push(
      renkle(koy(new THREE.CylinderGeometry(r1 * 1.45, r1 * 1.05, .28, 4).scale(1, 1, .58), .14), K.altin),
      renkle(koy(new THREE.ConeGeometry(r1 * 1.55, 1.25, 4).scale(1, 1, .58), .28 + 1.25 * .5), K.altinP)
    );
    // Alt mahmuz destek laması ve kök bağlantısı
    const dAlt = V(15.55, 3.20, 0), dUst = pt(.42), dOrta = dUst.clone().lerp(dAlt, .52).add(V(.22, -.28, 0));
    const dEgri = new THREE.QuadraticBezierCurve3(dAlt, dOrta, dUst);
    kova.parca.push(renkle(boru(dEgri.getPoints(8), .095, .075, 12, 6), K.zirh));
    parca(pt(.22), V(16.35, 4.25, 0), .085, .075, 'metal', K.altin, 6);
  }
  // Loça: çapa halatının çıktığı altın dudaklı göz
  { const v = (sal(BURUN_S) - 1.86 - SU) / (BURUN_UST - SU), p = burun(.34, v, .03), n = burun(.34, v, 1).sub(burun(.34, v)), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n.normalize());
    iki('metal', renkle(new THREE.TorusGeometry(.30, .085, 6, 18).applyQuaternion(q).translate(p.x, p.y, p.z), K.altin)); iki('parca', renkle(new THREE.CircleGeometry(.28, 18).applyQuaternion(q).translate(p.x, p.y, p.z), SIYAH)); }

  // ---- Ağır top: kademeli namlu, üç parlak bilezik, derin ağız ----
  const PROF = [[-.30, .0], [-.30, .22], [-.22, .30], [-.16, .18], [-.10, .55], [0, 1.16], [.05, 1.16], [.06, 1.02], [.16, 1.0], [.17, 1.16], [.25, 1.16], [.26, .97], [.50, .90], [.51, 1.07], [.585, 1.07], [.595, .88], [.82, .78], [.86, .80], [.90, 1.04], [.97, 1.08], [1.0, .98], [1.0, .60], [.72, .56], [.72, 0]];
  const topYap = (p0, ya, geri, r, boy, k = 16, bas = 0) => { // p0: bordadaki yuva merkezi, ya: yuvanın baktığı yön, geri: içeride kalan boy
    const yuv = new THREE.LatheGeometry(PROF.slice(bas).map(([t, q]) => new THREE.Vector2(Math.max(.0001, r * q), t * boy)), k).toNonIndexed(); // yumuşak normal
    const p = yuv.attributes.position, n = yuv.attributes.normal, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 6) { let to = 0, ro = 0; for (let q = 0; q < 6; q++) { to += p.getY(i + q) / 6 / boy; ro += Math.hypot(p.getX(i + q), p.getZ(i + q)) / 6 / r; }
      const icMi = to > .70 && ro < .66, bil = !icMi && ((to > 0 && to < .06) || (to > .165 && to < .255) || (to > .505 && to < .59) || to > .86);
      for (let q = 0; q < 6; q++) { const j = i + q, ust = Math.max(0, -n.getZ(j)); const taban = icMi ? SIYAH : bil ? K.bilezik : K.top; for (let m = 0; m < 3; m++) c[j * 3 + m] = icMi ? taban[m] : R(taban[m], bil ? K.bilezikP[m] : K.topP[m], ust * ust * .55) * (.72 + .28 * ust); } }
    yuv.setAttribute('color', new THREE.BufferAttribute(c, 3)); yuv.deleteAttribute('uv');
    yuv.rotateX(Math.PI / 2).translate(0, 0, -geri).rotateY(ya).translate(p0.x, p0.y, p0.z); // +y → bordaya dik
    iki('metal', yuv); uclar.push([p0.x + Math.sin(ya) * (boy - geri), p0.y, p0.z + Math.cos(ya) * (boy - geri)]);
  };
  // ---- Lombar: bordaya gömülü geniş ağız, ince pahlı çerçeve. Topun üstüne ve önüne hiçbir parça taşmaz ----
  const lombar = (s, y, en, bo, kal, renk, kenar, k) => {
    const p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z), tak = (g, dx, dy, dz) => g.translate(dx, dy, dz).rotateY(ya).translate(p.x, p.y, p.z), D = .40, z = .17 - D / 2;
    iki('parca', renkle(tak(new THREE.PlaneGeometry(en * 2, bo * 2), 0, 0, .085), SIYAH));
    for (const d of [-1, 1]) { iki(k, renkle(tak(pahliKutu(kal, bo * 2 + kal * 2, D, .035), d * (en + kal / 2), 0, z), renk, kenar)); iki(k, renkle(tak(pahliKutu(en * 2 + kal * 2, kal, D, .035), 0, d * (bo + kal / 2), z), renk, kenar)); }
    return [p, ya];
  };
  for (let i = 0; i < 8; i++) { const x = -7.05 + i * 1.96, y0 = sal(sBul(x, 1.8)) - 1.84; topYap(...lombar(sBul(x, y0), y0, .66, .62, .11, K.altin, K.altinP, 'metal'), .96, .44, 1.86, 16, 11); }
  // Üst sıra alt topların arasına düşer: yukarıdan bakınca hiçbir top diğerini örtmez
  for (let i = 0; i < 5; i++) { const x = -2.15 + i * 1.96, y0 = sal(sBul(x, 3.2)) - .42, [p, ya] = lombar(sBul(x, y0), y0, .36, .33, .07, K.zirh, K.zirhP, 'parca'); topYap(p, ya, .85, .255, 1.36, 12); iki('parca', renkle(pahliKutu(.52, .34, .95, .03).translate(p.x, y0 - .34, p.z - .78), K.ahsap, AP)); }

  // ---- Güverteler, kırık duvarları, korkuluklar, merdivenler ----
  const gv = (s0, s1) => kova.guverte.push(ag(Math.max(5, Math.round((s1 - s0) * 46)), 6, (u, v) => { const s = R(s0, s1, u), y = guverteY(kis(s, s0 + .001, s1 - .001)), e = Math.max(.02, yariEn(s, y) - .16), w = v * 2 - 1, x = xs(s, y); return [V(x, y + .10 * (1 - w * w), -w * e), x / 7, w * e / 3.4]; }));
  gv(.004, KIRIK.ust); gv(KIRIK.ust, KIRIK.kic); gv(KIRIK.kic, KIRIK.bas); gv(KIRIK.bas, .985);
  // Kenar tahtası ve ince altın hat küpeşte boyunca kesintisiz döner
  const kenar = (s0, s1) => { const M = Math.max(4, Math.round((s1 - s0) * 40)), f = (a, c, h) => (u, v) => { const s = R(s0, s1, u), y = guverteY(kis(s, s0 + .001, s1 - .001)), e = Math.max(.02, yariEn(s, y) - .16), z = Math.max(0, e - R(a, c, v)), w = z / e; return [V(xs(s, y), y + .10 * (1 - w * w) + h, z), 0, 0]; };
    iki('parca', renkle(ag(M, 1, f(0, .40, .022), true), K.ahsap)); iki('metal', renkle(ag(M, 1, f(.40, .47, .026), true), K.altin)); };
  kenar(.004, KIRIK.ust); kenar(KIRIK.ust, KIRIK.kic); kenar(KIRIK.kic, KIRIK.bas); kenar(KIRIK.bas, .93);
  const X = xs, yz = (g, x, y, z) => g.translate(x, y, z);
  const duvar = (s, ust, alt, yon, korkuluk = true) => { // yon +1: yüzü pruvaya bakar
    const x = X(s, ust), e = yariEn(s, ust) - .2, h = ust - alt;
    kova.parca.push(renkle(yz(pahliKutu(.14, h, e * 2), x, alt + h / 2, 0), K.ahsap, AP));
    kova.metal.push(renkle(yz(pahliKutu(.22, .10, e * 2), x + yon * .03, ust + .06, 0), K.altin, K.altinP));
    for (const z of [-.62, -.31, 0, .31, .62]) if (h > .9) kova.parca.push(renkle(yz(pahliKutu(.05, h, .09, .015), x + yon * .09, alt + h / 2, z * e * 1.35), K.kiris, KP));
    // Korkuluk: torna babalar + başlık
    if (korkuluk) for (let i = 0; i <= 12; i++) { const z = R(-e + .12, e - .12, i / 12); if (Math.abs(Math.abs(z) - e * .72) < .42) continue; kova.parca.push(renkle(new THREE.CylinderGeometry(.045, .065, .56, 6).translate(x, ust + .38, z), AP)); }
    if (korkuluk) kova.parca.push(renkle(yz(pahliKutu(.18, .10, e * .84), x, ust + .70, 0), K.ahsap, AP));
    for (const d of [-1, 1]) { // merdiven
      const B = Math.max(3, Math.round(h / .26)), ad = Math.min(.24, 1.25 / B); /* yüksek merdiven dikleşir, güverte topuna uzanmaz */ for (let i = 0; i < B; i++) kova.parca.push(renkle(yz(pahliKutu(.28, .07, .74, .015), x + yon * (.16 + i * ad), ust - (i + .6) * h / B, d * e * .72), AP, AP));
      for (const q of [-.4, .4]) { const a = V(x + yon * .06, ust, d * e * .72 + q), c = V(x + yon * (.16 + B * ad), alt, d * e * .72 + q), l = c.clone().sub(a); const k = pahliKutu(.08, l.length(), .07, .015); k.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), l.clone().normalize())); kova.parca.push(renkle(k.translate((a.x + c.x) / 2, (a.y + c.y) / 2, a.z), K.kiris, KP)); }
    }
  };
  duvar(KIRIK.bas, guverteY(KIRIK.bas + .01), guverteY(KIRIK.bas - .02), -1, false); // önünde direk var: korkuluk direğe binmez
  duvar(KIRIK.kic, guverteY(KIRIK.kic - .01), guverteY(KIRIK.kic + .02), 1);
  duvar(KIRIK.ust, guverteY(KIRIK.ust - .01), guverteY(KIRIK.ust + .02), 1, false);
  // Üç eş ambar: lombarlarla aynı altın çerçeve, siyah boşluk, düz çubuklar
  const duzlem = (w, d, x, y, z) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z);
  for (const x of [.75, 2.75, 4.75]) {
    const w = 1.45, d = 1.9, y = guverteY(sBul(x, 2.8)) + .1; kova.parca.push(renkle(duzlem(w, d, x, y + .05, 0), SIYAH));
    for (const q of [-1, 1]) kova.metal.push(renkle(yz(pahliKutu(w + .24, .24, .12), x, y + .06, q * (d / 2 + .06)), K.altin, K.altinP), renkle(yz(pahliKutu(.12, .24, d), x + q * (w / 2 + .06), y + .06, 0), K.altin, K.altinP));
    for (let i = 1; i < 6; i++) kova.parca.push(renkle(duzlem(.085, d, x - w / 2 + i * w / 6, y + .12, 0), K.ahsap)); for (let i = 1; i < 8; i++) kova.parca.push(renkle(duzlem(w, .085, x, y + .125, -d / 2 + i * d / 8), K.ahsap));
  }
  // Rüzgâr gülü: kıç güvertenin ortasında düz kakma; kıç aynasındaki madalyonun eşi
  const gul = (R0, yer) => { // yer(a, r, h) → nokta; yıldızın her kolu bir açık bir koyu yüz
    const uc = (l, renk, k) => kova[k].push(renkle(geoYap(l.flatMap(q => [q.x, q.y, q.z]), Array(l.length / 3 * 6).fill(0), l.map((_, i) => i)), renk)), D = Math.PI / 4, d = [], h = [], N = 32;
    for (let i = 0; i < N; i++) { const a = i * 2 * Math.PI / N, c = (i + 1) * 2 * Math.PI / N; d.push(yer(0, 0, 0), yer(a, R0, 0), yer(c, R0, 0)); h.push(yer(a, R0, .012), yer(a, R0 * 1.12, .012), yer(c, R0, .012), yer(c, R0, .012), yer(a, R0 * 1.12, .012), yer(c, R0 * 1.12, .012)); }
    uc(d, K.kusak, 'parca'); uc(h, K.altin, 'metal');
    const koy = [], acik = []; for (let i = 0; i < 8; i++) { const a = i * D, l = i % 2 ? .60 : .94, g = i % 2 ? .012 : .02, ic = i % 2 ? .20 : .24; acik.push(yer(0, 0, g), yer(a - D / 2, R0 * ic, g), yer(a, R0 * l, g)); koy.push(yer(0, 0, g), yer(a, R0 * l, g), yer(a + D / 2, R0 * ic, g)); }
    uc(acik, K.altinP, 'metal'); uc(koy, K.altin.map(v => v * .62), 'metal');
  };
  { const e = yariEn(.24, guverteY(.24)) - .16; gul(1.12, (a, r, h) => { const z = -Math.sin(a) * r, x = -7.05 + Math.cos(a) * r; return V(x, guverteY(sBul(x, guverteY(.24))) + .10 * (1 - z * z / e / e) + .03 + h, z); }); }
  // Kaptan kamarasının tepe penceresi: kıç pencereleriyle aynı ışık
  { const x = -10.55, y = guverteY(.05) + .08, w = 1.15, d = 1.5, h = .30; for (const q of [-1, 1]) { kova.parca.push(renkle(yz(pahliKutu(w + .2, h, .12), x, y + h / 2, q * d / 2), K.kiris, KP), renkle(yz(pahliKutu(.12, h, d), x + q * w / 2, y + h / 2, 0), K.kiris, KP));
      const n = V(0, .42, q * d / 2).length(), eg = Math.atan2(.42, d / 2), cam = new THREE.PlaneGeometry(w, n).rotateX(-Math.PI / 2).rotateX(q * eg).translate(x, y + h + .21, q * d / 4); kova.cam.push(cam);
      for (const k of [-1 / 2, -1 / 6, 1 / 6, 1 / 2]) kova.metal.push(renkle(yz(pahliKutu(.07, .06, n, .015).rotateX(q * eg), x + k * w, y + h + .235, q * d / 4), K.altin, K.altinP)); kova.metal.push(renkle(yz(pahliKutu(w + .12, .08, .08, .02), x, y + h + .04, q * d / 2), K.altin, K.altinP)); }
    kova.metal.push(renkle(yz(pahliKutu(w + .16, .09, .12, .02), x, y + h + .45, 0), K.altin, K.altinP)); }
  // Ön güverte temiz: eski ahşap cıvadra yastığı kaldırıldı (pruva doğrudan gövde ucundaki demirden uzar)
  // Dümen dolabı
  { const x = -5.35, y = guverteY(.28) + .1; for (const r of [.62, .40]) kova.parca.push(renkle(new THREE.TorusGeometry(r, .06, 6, 24).rotateY(Math.PI / 2).translate(x, y + .95, 0), K.ahsap)); for (let i = 0; i < 8; i++) kova.metal.push(renkle(new THREE.CylinderGeometry(.03, .045, .86, 5).translate(0, .43, 0).rotateX(i * Math.PI / 4).translate(x, y + .95, 0), K.altin)); kova.metal.push(renkle(new THREE.SphereGeometry(.13, 8, 6).translate(x, y + .95, 0), K.altinP)); for (const d of [-.3, .3]) kova.parca.push(renkle(yz(pahliKutu(.18, .95, .14), x - .0, y + .45, d * 1.1), K.kiris, KP)); }

  // ---- Kıç aynası: bordanın renk kuşakları ve altın hatları köşeyi dönüp arkada da sürer ----
  const yu = kupeste(0), yt = .95, kx = (y, w) => xKic(y) - .26 * (1 - w * w) * kis((y - SU) / (yt - SU)), S0 = sal(0);
  kova.govde.push(ag(10, 14, (u, v) => { const w = u * 2 - 1, y = R(SU, yu, Math.pow(v, .9)); // köşe noktaları bordayla aynı: arada yarık kalmaz
    return [V(kx(y, w), y, w * yariEn(0, y)), w * .4, (y - S0 + 6.5) / 10]; }));
  const arka = (k, g, y, z, o = 0) => { const w = kis(z / yariEn(0, y), -1, 1); const e = yariEn(0, y), tz = V((kx(y, w + .05) - kx(y, w - .05)) / (.1 * e), 0, 1).normalize(), ty = V((kx(y + .2, w) - kx(y - .2, w)) / .4, 1, 0).normalize(), n = tz.clone().cross(ty).normalize();
    kova[k].push(g.applyMatrix4(new THREE.Matrix4().makeBasis(tz, ty, n).setPosition(kx(y, w) + n.x * o, y + n.y * o, z + n.z * o))); };
  const yatay = (y, h, d, al) => { // ayna boyunca kesintisiz pahlı kuşak; uçları köşe dikmesinin içinde biter
    const q = Math.min(.05, h * .3), pr = al ? [[0, -h / 2], [d, -h / 2], [d, h / 2], [0, h / 2]] : [[0, -h / 2], [d - q, -h / 2], [d, -h / 2 + q], [d, h / 2 - q], [d - q, h / 2], [0, h / 2]], c = al ? K.altin : K.kiris, cp = al ? K.altinP : KP;
    for (let i = 0; i < pr.length - 1; i++) kova[al ? 'metal' : 'parca'].push(renkle(ag(12, 1, (u, v) => { const w = u * 2 - 1, [o, dy] = pr[i + (v ? 1 : 0)]; return [V(kx(y + dy, w) - o, y + dy, w * yariEn(0, y + dy)), 0, 0]; }), (al ? i === 2 : i === 1 || i === 3) ? cp : c));
    // Dikmenin altındaki kuşaklar köşeyi gönye keserek döner
    if (!al && y < S0 - 2.75) for (let i = 0; i < pr.length - 1; i++) { const uc = j => { const [o, dy] = pr[j], yy = y + dy, e = yariEn(0, yy); return [nokta(0, yy, o), V(xKic(yy) - o, yy, e + o), V(xKic(yy) - o, yy, e)]; }, a = uc(i), b = uc(i + 1);
      for (const m of [0, 1]) iki('parca', renkle(ag(1, 1, (u, v) => [(v ? b : a)[m + (u ? 0 : 1)], 0, 0]), i === 1 || i === 3 ? cp : c)); }
  };
  yatay(S0 - 3.42, .34, .17, 0); yatay(S0 - 2.86, .30, .22, 0); yatay(S0 - 2.64, .09, .24, 1); yatay(S0 - 1.02, .09, .24, 1); yatay(S0 - .84, .26, .26, 0); yatay(S0 + .52, .20, .30, 0); yatay(S0 + .66, .09, .34, 1);
  // Beş eş pencere: yan galeriyle aynı çerçeve ve çıta düzeni
  { const y = S0 - .16, w = .50, h = .92, e = yariEn(0, y) - .46; for (let i = 0; i < 5; i++) { const z = R(-e + w / 2, e - w / 2, i / 4);
    arka('cam', new THREE.PlaneGeometry(w, h), y, z, .07); arka('parca', renkle(new THREE.PlaneGeometry(.035, h), SIYAH), y, z, .085); for (const q of [-.2, .08]) arka('parca', renkle(new THREE.PlaneGeometry(w, .035), SIYAH), y + q * h / .72, z, .085);
    for (const d of [-1, 1]) { arka('metal', renkle(pahliKutu(.08, h + .14, .18, .02), K.altin, K.altinP), y, z + d * (w / 2 + .04), .08); arka('metal', renkle(pahliKutu(w, .08, .18, .02), K.altin, K.altinP), y + d * (h / 2 + .03), z, .08); } } }
  // Kıç balkonu: pencerelerin altında aynayı izleyen taban, torna babalar ve altın tırabzan
  {
    const y = S0 - .92, e = yariEn(0, y) - .16, D = .62, N = 12, ic = w => kx(y, w) - .02, dis = w => kx(y, w) - D * (1 - .22 * w * w * w * w), z = w => w * e;
    const serit = (f, g, renk, k = 'parca') => kova[k].push(renkle(ag(N, 1, (u, v) => { const w = u * 2 - 1, [x, yy] = v ? g(w) : f(w); return [V(x, yy, z(w)), 0, 0]; }, true), renk));
    serit(w => [dis(w), y + .09], w => [ic(w), y + .09], K.ahsap.map(v => v * 1.5)); serit(w => [dis(w), y - .09], w => [dis(w), y + .09], K.altin, 'metal'); serit(w => [ic(w), y - .62], w => [dis(w), y - .09], K.kiris);
    const tir = [...Array(N + 1)].map((_, i) => { const w = i / N * 2 - 1; return V(dis(w) + .07, y + .62, z(w)); });
    kova.metal.push(renkle(boru([V(ic(-1), y + .62, z(-1)), ...tir, V(ic(1), y + .62, z(1))], .075, .075, 30, 6), K.altin));
    for (let i = 0; i <= 14; i++) { const w = i / 14 * 2 - 1; kova.parca.push(renkle(new THREE.CylinderGeometry(.035, .055, .52, 6, 1, true).translate(dis(w) + .07, y + .35, z(w)), AP)); }
  }
  // Köşe dikmeleri: yan ve arka yüz tek temiz kenarda birleşir
  const ya0 = S0 - 2.72; // dikmenin ayağı: altı süzülen kıç altına karışmaz
  for (const [kal, tas, renk, kn, k] of [[.30, .34, K.zirh, K.zirhP, 'parca'], [.09, .40, K.altin, K.altinP, 'metal']]) {
    const kose = (y, i) => { const z = yariEn(0, y), dis = k === 'metal' ? .18 : .10; return V(xKic(y) + (i === 0 || i === 1 ? -tas : kal), y, z + (i === 0 || i === 3 ? dis : dis - (k === 'metal' ? .20 : .42))); };
    for (const [a, c] of [[0, 1], [3, 0], [1, 2]]) iki(k, renkle(ag(1, 10, (u, v) => [kose(R(ya0, yu + .06, v), u ? c : a), 0, 0], true), renk));
    iki(k, renkle(geoYap([0, 1, 2, 3].flatMap(i => { const q = kose(yu + .06, i); return [q.x, q.y, q.z]; }), Array(8).fill(0), [0, 1, 2, 0, 2, 3]), kn));
  }
  // Dikmenin ayağı: altın pabuç
  { const z = yariEn(0, ya0); iki('metal', renkle(yz(pahliKutu(.84, .20, .46, .05), xKic(ya0) - .06, ya0, z), K.altin, K.altinP)); }
  // Taç: tek temiz yay, uçları dikmelerin altın başlığında biter
  const tac = z => yu + .04 + .70 * Math.pow(Math.max(0, Math.cos(kis(z / yariEn(0, yu), -1, 1) * Math.PI / 2)), .8);
  { const e = yariEn(0, yu), s = new THREE.Shape(), l = []; s.moveTo(-e, 0); for (let i = 0; i <= 16; i++) { const z = R(-e, e, i / 16); s.lineTo(z, tac(z) - yu); l.push(V(xKic(yu) - .24, tac(z), z)); } s.lineTo(e, 0);
    kova.parca.push(renkle(new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(xKic(yu) - .04, yu, 0), K.kiris, KP)); kova.metal.push(renkle(boru(l, .10, .10, 24, 6), K.altin));
    for (const d of [-1, 1]) kova.metal.push(renkle(yz(pahliKutu(.92, .16, .52, .04), xKic(yu) - .12, yu + .12, d * (e - .06)), K.altin, K.altinP)); }
  { const my = S0 + 1.20; gul(.46, (a, r, h) => V(kx(Math.min(my, yu), 0) - .30 - h * 1.5, my + Math.cos(a) * r, -Math.sin(a) * r)); }
  // Yan galeri: gövdeye oturan cumba, üç pencere
  { const y0 = s => sal(s) - .30, a = .018, c = .152; bant(a, c, y0, 1.06, .40, K.kiris, KP); bant(a - .006, c + .008, s => y0(s) + .60, .12, .52, K.altin, K.altinP, 'metal'); bant(a - .006, c + .008, s => y0(s) - .60, .12, .52, K.altin, K.altinP, 'metal'); bant(a + .02, c - .02, s => y0(s) - .80, .28, .26, K.kiris, KP);
    for (let i = 0; i < 3; i++) { const s = R(.040, .128, i / 2), p = nokta(s, y0(s), .47), n = dik(s, y0(s)), ya = Math.atan2(n.x, n.z), eg = Math.atan2(y0(s + .02) - y0(s - .02), xs(s + .02, y0(s)) - xs(s - .02, y0(s))), tak = (g, dx, dy, dz) => g.translate(dx, dy, dz).rotateZ(eg).rotateY(ya).translate(p.x, p.y, p.z);
      iki('cam', tak(new THREE.PlaneGeometry(.56, .72), 0, 0, 0)); for (const d of [-1, 1]) { iki('metal', renkle(tak(pahliKutu(.08, .86, .12, .02), d * .32, 0, .02), K.altin, K.altinP)); iki('metal', renkle(tak(pahliKutu(.70, .08, .12, .02), 0, d * .40, .02), K.altin, K.altinP)); } iki('parca', renkle(tak(new THREE.BoxGeometry(.035, .72, .04), 0, 0, .02), SIYAH)); for (const q of [-.2, .05]) iki('parca', renkle(tak(new THREE.BoxGeometry(.56, .035, .04), 0, q, .02), SIYAH)); } }
  // Fenerler
  for (const [z, o] of [[0, 1.25], [-1.35, .85], [1.35, .85]]) { const x = xKic(yu) - .20, y = tac(z) + .34;
    kova.metal.push(renkle(new THREE.CylinderGeometry(.055, .075, .40, 6, 1, true).translate(x, y - .18, z), K.altin), renkle(new THREE.CylinderGeometry(.30 * o, .20 * o, .10, 8).translate(x, y, z), K.altin), renkle(new THREE.ConeGeometry(.36 * o, .34 * o, 8).translate(x, y + .86 * o, z), K.altin), renkle(new THREE.SphereGeometry(.07 * o, 6, 5).translate(x, y + 1.08 * o, z), K.altinP));
    kova.cam.push(new THREE.CylinderGeometry(.27 * o, .19 * o, .62 * o, 8).translate(x, y + .37 * o, z)); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; kova.metal.push(renkle(new THREE.CylinderGeometry(.022, .022, .64 * o, 4).translate(x + Math.cos(a) * .235 * o, y + .37 * o, z + Math.sin(a) * .235 * o), K.altin)); } }
  // Dümen palası
{ const Y = [...Array(7)].map((_, i) => R(SU, S0 - 3.0, i / 6)), f = new THREE.Shape(), pala = y => R(1.10, .34, (y - SU) / (S0 - 3.0 - SU)); Y.forEach((y, i) => f[i ? 'lineTo' : 'moveTo'](xKic(y) - pala(y), y)); [...Y].reverse().forEach(y => f.lineTo(xKic(y) + .05, y));
    kova.parca.push(renkle(new THREE.ExtrudeGeometry(f, { depth: .22, bevelEnabled: false }).translate(0, 0, -.11), K.kiris, KP)); // pala kıç altının kavisini izler
    for (const y of [.35, S0 - 3.5]) kova.metal.push(renkle(yz(pahliKutu(pala(y) + .12, .13, .30, .03), xKic(y) - pala(y) / 2, y, 0), K.altin, K.altinP)); }

  // ---- Çapa ve griva mataforası ----
  { const s = .852, y = kupeste(s), p = nokta(s, y); const k = pahliKutu(.26, .26, 2.0, .04).rotateY(.35).translate(p.x + .1, y + .06, p.z + .15); iki('parca', renkle(k, K.kiris, KP)); const u = V(p.x + .42, y, p.z + 1.02), DM = [.10, .105, .115], DP = [.46, .49, .52];
    iki('metal', renkle(new THREE.CylinderGeometry(.035, .035, .55, 5).translate(u.x, u.y - .25, u.z), DM)); iki('metal', renkle(new THREE.TorusGeometry(.17, .04, 6, 14).translate(u.x, u.y - .62, u.z), DM)); iki('metal', renkle(pahliKutu(.13, 1.85, .13, .03).translate(u.x, u.y - 1.65, u.z), DM, DP)); iki('parca', renkle(pahliKutu(.15, .15, 1.15, .03).translate(u.x, u.y - .95, u.z), K.ahsap, AP));
    const l = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.12 + .76 * i / 10); l.push(V(u.x + Math.cos(a) * .82, u.y - 1.76 + Math.sin(a) * .82, u.z)); } iki('metal', renkle(boru(l, .075, .075, 14, 6), DM)); for (const d of [-1, 1]) iki('metal', renkle(new THREE.ConeGeometry(.17, .38, 4).rotateZ(d * -.5).translate(u.x + d * .76, u.y - 2.0, u.z), DM)); }

  // Görünmeyen üçgenler: gövdenin içinde kalan, tam aşağı bakan ya da alansız yüzler çizilmez
  const icinde = (x, y, z) => { if (y < SU - .02) return true; if (x < xKic(y) + .05 || x > xBas(y) - .05) return false; const s = sBul(x, y), e = yariEn(s, y); z = Math.abs(z); if (z > e - .02) return false; return y < guverteY(s) || (z > e - .22 && y < kupeste(s)); };
  const ayikla = g => {
    const A = g.attributes, p = A.position, kal = [], a = V(0, 0, 0), b2 = V(0, 0, 0), c = V(0, 0, 0);
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b2.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
      if ([a, b2, c].every(q => icinde(q.x, q.y, q.z))) continue;
      b2.sub(a); c.sub(a); b2.cross(c); const l = b2.length(); if (l < 1e-7 || b2.y / l < -.9) continue; kal.push(i);
    }
    for (const ad of Object.keys(A)) { const q = A[ad], k = q.itemSize, o = new Float32Array(kal.length * 3 * k); kal.forEach((i, j) => o.set(q.array.subarray(i * k, (i + 3) * k), j * 3 * k)); g.setAttribute(ad, new THREE.BufferAttribute(o, k)); }
    return g;
  };
  const duz = g => { g = g.index ? g.toNonIndexed() : g; for (const ad of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(ad)) g.deleteAttribute(ad); return g; };
  const geo = {}; for (const k of Object.keys(kova)) geo[k] = mergeGeometries(kova[k].map(duz).map(g => k === 'govde' || k === 'guverte' ? g : ayikla(g)).filter(g => g.attributes.position.count).map(g => { if (k === 'cam' || k === 'govde' || k === 'guverte') g.deleteAttribute('color'); return g; }), false);
  return { geo, uclar };
}

// Aynı bitişteki gemiler geometriyi ve malzemeyi paylaşır
export function buyukFirkateynGovde(bitis = 'obsidyen') {
  if (!geoCache.has(bitis)) geoCache.set(bitis, kur(bitis));
  const { geo, uclar } = geoCache.get(bitis), m = malzemeler(bitis), grup = new THREE.Group();
  for (const k of Object.keys(geo)) { const o = new THREE.Mesh(geo[k], m[k]); o.castShadow = k !== 'cam'; o.receiveShadow = k !== 'cam' && k !== 'metal'; /* topların ve altın hatların üstüne yelken gölgesi düşmez */ o.name = k; grup.add(o); }
  const kutu = new THREE.Box3(V(xKic(5.6) - .8, TABAN, -YARI_EN), V(18.4, 7, YARI_EN));
  const sGuv = x => sBul(x, 3.4);
  return { grup, uclar, olcu: { kutu, guverte: x => guverteY(kis(sGuv(x), .01, .97)), borda: x => { const s = kis(sGuv(x), .004, .99), y = kupeste(s); return { z: yariEn(s, y), y: y + .1 }; } } };
}
