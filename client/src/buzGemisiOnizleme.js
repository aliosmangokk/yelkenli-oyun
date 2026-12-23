// Buz gemisi TASLAĞI: gövdesi ve yelkeni sıfırdan çizilen ince, ferah gemi. Oyuna bağlı değildir.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { metalYansimaEkle } from './render/kraliyetKalyonuGovde.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), el = id => document.getElementById(id), kap = el('sahne'), qs = new URLSearchParams(location.search);
const { clamp, smoothstep, lerp } = THREE.MathUtils;
const TIP = {
  I: { ad: '1 · Turkuaz güverte, üç yelken', govde: '#d3dce3', kusak: '#2d7386', alt: '#2a4654', guverte: '#27c3cc', yelken: ['#dfe1ea', '#b9bccb'], serit: '#8fa9b8',
    direk: [{ x: 6.2, boy: 18.5, W: 6.6, H: 14.2, D: 5.2 }, { x: -1.2, boy: 23, W: 8.3, H: 18, D: 6.6 }, { x: -8.6, boy: 16.5, W: 5.7, H: 11.8, D: 4.7 }] },
  J: { ad: '2 · Beyaz gövde, iki dev yelken', govde: '#f4f7f9', kusak: '#39a9bd', alt: '#2c5a6b', guverte: '#1f9fb8', yelken: ['#cfe6ee', '#8fbfd0'], serit: '#2b8ea8',
    direk: [{ x: 4.8, boy: 21, W: 8, H: 16.6, D: 6.4 }, { x: -5, boy: 24.5, W: 9.2, H: 19, D: 7.4 }] }
};
const X0 = -14, X1 = 15;
// Gövde hattı: yarı genişlik, küpeşte ve omurga yüksekliği
const enF = x => { const s = (x - X0) / (X1 - X0); return s < .42 ? 2.45 + 1.05 * Math.sin(s / .42 * Math.PI / 2) : .1 + 3.4 * Math.pow(Math.max(0, 1 - Math.pow((s - .42) / .58, 2.3)), .88); };
const ustF = x => 3.9 + 2.5 * Math.pow(Math.max(0, -x - 1) / 13, 1.8) + 3.1 * Math.pow(Math.max(0, x - 1) / 14, 2);
const altF = x => x > 8.5 ? -.4 + (ustF(x) + .35) * Math.pow((x - 8.5) / 6.5, 2.5) : x < -10 ? -.4 + 2 * Math.pow((-10 - x) / 4, 1.5) : -.4;
const nokta = (x, v, d = 0) => { const p = smoothstep(x, 3, 14), dol = Math.pow(1 - Math.pow(1 - v, 2.7), .62), f = lerp(dol, Math.pow(v, .85), p); return V(x, altF(x) + (ustF(x) - altF(x)) * v, enF(x) * f * (.95 + .05 * v) + d); };
const gX = x => x < -5.2 ? ustF(x) - .42 : x > 8.6 ? ustF(x) - .45 : ustF(x) - 1.12;

const mt = (color, roughness = .7, metalness = 0, ek = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, ...ek });
const gumus = c => metalYansimaEkle(mt(c, .3, .72), { guc: 1.2, fresnel: .5, gunesParlak: 1.6, denizYansima: .25 });
function doku(cizim, rx = 1, ry = 1, b = 1024) { const c = document.createElement('canvas'); c.width = c.height = b; cizim(c.getContext('2d'), b); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; }
let tohum = 7; const rs = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
// Tahta: yatay kaplama, ton farkı ve ek yerleri
const tahta = (renk, sira, koyu) => doku((x, b) => { x.fillStyle = renk; x.fillRect(0, 0, b, b); const h = b / sira; for (let i = 0; i < sira; i++) { x.fillStyle = `rgba(${rs() > .5 ? '255,255,255' : '10,30,45'},${rs() * .11})`; x.fillRect(0, i * h, b, h); x.fillStyle = `rgba(12,30,44,${koyu})`; x.fillRect(0, i * h, b, Math.max(2, h * .07)); for (let q = 0; q < 3; q++) x.fillRect(rs() * b, i * h, 3, h); } });
const yelkenDoku = ([a, k], serit) => doku((x, b) => {
  const g = x.createLinearGradient(0, 0, 0, b); g.addColorStop(0, a); g.addColorStop(.55, a); g.addColorStop(1, k); x.fillStyle = g; x.fillRect(0, 0, b, b);
  for (let i = 0; i < 130; i++) { const r = 30 + rs() * 90, X = rs() * b, Y = rs() * b, q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${rs() > .5 ? '255,255,255' : '96,104,130'},.07)`); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); }
  for (let i = 1; i < 8; i++) { x.fillStyle = 'rgba(70,82,106,.34)'; x.fillRect(i * b / 8, 0, 3, b); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(i * b / 8 + 4, 0, 3, b); }
  for (const y of [.24, .5, .76]) { x.fillStyle = 'rgba(70,82,106,.2)'; x.fillRect(0, y * b, b, 3); }
  x.fillStyle = serit; x.fillRect(0, 0, 20, b); x.fillRect(b - 20, 0, 20, b); x.fillRect(0, b - 24, b, 24);
});
// İki parametreli yüzey
function yuzey(n, m, f, uv, mat, renk) {
  const P = [], U = [], K = [], I = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = f(i / n, j / m); P.push(p.x, p.y, p.z); U.push(...uv(i / n, j / m, p)); if (renk) { const c = renk(i / n, j / m); K.push(c, c, c); } }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (renk) g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}

function gemiKur(k) {
  const T = TIP[k], kok = new THREE.Group(), arma = new THREE.Group();
  const govde = mt('#fff', .55, .1, { map: tahta(T.govde, 9, .3), emissive: T.govde, emissiveIntensity: .16 }), kusak = mt('#fff', .5, .1, { map: tahta(T.kusak, 4, .4), emissive: T.kusak, emissiveIntensity: .2 }), alt = mt(T.alt, .7), gv = mt('#fff', .5, .05, { map: tahta(T.guverte, 14, .42), emissive: T.guverte, emissiveIntensity: .16 });
  const gum = metalYansimaEkle(mt('#d5dfe7', .34, .45, { emissive: '#9fb0be', emissiveIntensity: .12 }), { guc: 1.2, fresnel: .5, gunesParlak: 1.6, denizYansima: .2 }), koyu = mt('#26323c', .45, .5), ahsap = mt('#7d8d99', .6), pirinc = gumus('#c2ab78'), isik = mt('#d6fbff', .4, 0, { emissive: '#7fe6ff', emissiveIntensity: 1.1 }), ic = mt('#cfd9e0', .7);
  const ekle = (m, g = kok, golge = true) => { m.castShadow = true; m.receiveShadow = golge; g.add(m); return m; };
  const kutu = (a, b, c, m, x, y, z, g = kok) => { const o = ekle(new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m), g); o.position.set(x, y, z); return o; };
  const boru = (P, r, m, g = kok, n = 70) => ekle(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, r, 7), m), g);
  const cubuk = (a, b, r0, r1, m, g = kok, n = 10) => { const o = ekle(new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, a.distanceTo(b), n), m), g); o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; };
  const X = Array.from({ length: 41 }, (_, i) => lerp(X0, X1, i / 40)), ayna = (p, s) => V(p.x, p.y, p.z * s);
  for (const s of [-1, 1]) {
    for (const [a, b, m] of [[0, .24, alt], [.24, .56, govde], [.56, .8, kusak], [.8, 1, govde]]) ekle(yuzey(90, 8, (u, v) => ayna(nokta(lerp(X0, X1, u), lerp(a, b, v)), s), (u, v) => [u * 5, lerp(a, b, v) * (m === kusak ? 5 : 2.2)], m));
    for (const [v, r, m] of [[.24, .09, gum], [.56, .1, gum], [.8, .1, gum]]) boru(X.map(x => ayna(nokta(x, v, .04), s)), r, m);
    ekle(yuzey(90, 1, (u, v) => { const x = lerp(X0, X1 - .7, u), z = Math.max(0, enF(x) - .22); return V(x, v ? ustF(x) : gX(x), z * s); }, (u, v) => [u, v], ic));
    ekle(yuzey(90, 1, (u, v) => { const x = lerp(X0 - .1, X1, u), z = enF(x); return V(x, ustF(x) + .1, Math.max(0, v ? z + .14 : z - .3) * s); }, (u, v) => [u, v], gum)); boru(X.map(x => ayna(V(x, ustF(x) + .04, enF(x) + .1), s)), .12, gum);
    // Kıç ve pruva korkuluğu
    for (const [a, b] of [[-13.8, -5.6], [8.8, 13]]) { const n = Math.round((b - a) / .75), P = []; for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n), p = V(x, ustF(x) + .1, (enF(x) - .08) * s); cubuk(p, p.clone().add(V(0, .62, 0)), .055, .055, gum, kok, 6); P.push(p.clone().add(V(0, .66, 0))); } boru(P, .085, pirinc, kok, 30); }
    // Toplar ve lombar kapakları
    for (let i = 0; i < 10; i++) {
      const x = -8.6 + i * 1.75, p = nokta(x, .68), q = nokta(x + .1, .68), g = new THREE.Group(); g.position.set(x, p.y, p.z * s); g.rotation.y = (s > 0 ? 0 : Math.PI) + Math.atan2(p.z - q.z, .1) * s; kok.add(g);
      kutu(.74, .74, .12, gum, 0, 0, .02, g); kutu(.54, .54, .1, koyu, 0, 0, .06, g); const kp = kutu(.7, .06, .55, kusak, 0, .46, .28, g); kp.rotation.x = -.35;
      const t = ekle(new THREE.Mesh(new THREE.LatheGeometry([[.2, 0], [.17, .75], [.24, .82], [.24, 1.02], [.12, 1.02], [.12, .8]].map(([a, b]) => new THREE.Vector2(a, b)), 14).rotateX(Math.PI / 2), gum), g); t.position.z = .05;
    }
    // Kıç yan pencereleri
    for (let i = 0; i < 3; i++) { const x = -12.9 + i * 1.25, p = nokta(x, .9, .03); kutu(.72, .5, .1, gum, x, p.y, p.z * s); kutu(.5, .32, .14, isik, x, p.y, p.z * s); }
  }
  // Güverteler ve kademeler
  for (const [a, b] of [[X0, -5.2], [-5.2, 8.6], [8.6, 14.2]]) ekle(yuzey(40, 2, (u, v) => { const x = clamp(lerp(a, b, u), a + .001, b - .001), z = Math.max(.02, enF(x) - .22); return V(x, gX(x), lerp(-z, z, v)); }, (u, v, p) => [p.x * .11, p.z * .13], gv));
  for (const [x, y] of [[-5.2, 1], [8.6, 1]]) { const h = Math.abs(gX(x - .01) - gX(x + .01)); kutu(.14, h, (enF(x) - .22) * 2, ic, x, Math.min(gX(x - .01), gX(x + .01)) + h / 2, 0); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) kutu(.34, .2 * (3 - i), 1.0, ahsap, -4.95 + i * .32, gX(-4.6) + .1 * (3 - i), s * 2.1);
  { const n = 12, x = -5.15, y = gX(-5.3); for (let i = 0; i <= n; i++) { const z = lerp(-1.4, 1.4, i / n); cubuk(V(x, y, z), V(x, y + .7, z), .045, .045, gum, kok, 6); } cubuk(V(x, y + .72, -1.45), V(x, y + .72, 1.45), .08, .08, pirinc); }
  // Güverte donanımı: az ve düzenli
  for (const x of [2.4, -3.2]) { const y = gX(x); kutu(1.9, .2, 1.9, gum, x, y + .06, 0); kutu(1.55, .24, 1.55, koyu, x, y + .06, 0); for (let i = -2; i <= 2; i++) { kutu(1.55, .06, .07, ahsap, x, y + .2, i * .31); kutu(.07, .06, 1.55, ahsap, x + i * .31, y + .2, 0); } }
  { const y = gX(9.9), c = ekle(new THREE.Mesh(new THREE.CylinderGeometry(.34, .5, .8, 14), gum)); c.position.set(10.2, y + .4, 0); const d = ekle(new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .14, 14), pirinc)); d.position.set(10.2, y + .85, 0); }
  { const g = new THREE.Group(); g.position.set(-6.7, gX(-6.7) + .95, 0); ekle(new THREE.Mesh(new THREE.TorusGeometry(.62, .07, 8, 28).rotateY(Math.PI / 2), pirinc), g); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; cubuk(V(0, Math.sin(a) * .86, Math.cos(a) * .86), V(0, -Math.sin(a) * .86, -Math.cos(a) * .86), .04, .04, gum, g, 6); } kok.add(g); kutu(.3, .9, .3, ahsap, -6.95, gX(-6.9) + .45, 0); }
  // Kıç aynası: basamaklı balkonlar, buz ışıklı pencereler
  { const s = new THREE.Shape(), L = []; for (let i = 0; i <= 20; i++) { const p = nokta(X0, i / 20); L.push([p.z, p.y]); } s.moveTo(-L[0][0], L[0][1]); L.forEach(([z, y]) => s.lineTo(z, y)); [...L].reverse().forEach(([z, y]) => s.lineTo(-z, y)); const m = ekle(new THREE.Mesh(new THREE.ShapeGeometry(s).rotateY(-Math.PI / 2), kusak)); m.position.x = X0 - .02;
    const y1 = ustF(X0); kutu(.95, 1.35, 4.7, kusak, X0 - .47, y1 - .75, 0); kutu(.7, 1.3, 4.0, kusak, X0 - .35, y1 - 2.15, 0);
    for (const [zz, x] of [[2.55, 0], [-2.55, 0]]) cubuk(V(X0 - .1, y1 + .7, zz), V(X0 - 1.4, y1 + .7, zz), .07, .07, pirinc); cubuk(V(X0 - 1.4, y1 + .7, -2.55), V(X0 - 1.4, y1 + .7, 2.55), .07, .07, pirinc); for (let i = 0; i <= 8; i++) { const z = lerp(-2.55, 2.55, i / 8); cubuk(V(X0 - 1.4, y1, z), V(X0 - 1.4, y1 + .7, z), .045, .045, gum, kok, 6); }
    for (const [dy, w, d] of [[-.05, 5.4, 1.5], [-1.5, 4.9, 1.2], [-2.85, 4.2, .9]]) { kutu(d, .26, w, gum, X0 - d / 2, y1 + dy, 0); kutu(.1, .34, w - .3, govde, X0 - d + .03, y1 + dy - .3, 0); }
    for (const [dy, n, w, o] of [[-.8, 5, 3.9, .97], [-2.18, 4, 3.1, .72]]) for (let i = 0; i < n; i++) { const z = lerp(-w / 2, w / 2, i / (n - 1)); kutu(.16, .86, .66, gum, X0 - o, y1 + dy, z); kutu(.2, .64, .46, isik, X0 - o - .02, y1 + dy, z); }
    for (const z of [-2.3, 0, 2.3]) { cubuk(V(X0 - 1.2, y1 + .1, z), V(X0 - 1.2, y1 + 1.1, z), .06, .05, gum, kok, 6); const f = ekle(new THREE.Mesh(new THREE.OctahedronGeometry(.34, 0).scale(1, 1.4, 1), isik)); f.position.set(X0 - 1.2, y1 + 1.5, z); }
    kutu(1.0, 1.5, .24, alt, X0 + .5, .55, 0); }
  // Pruva: gövde burnu, cıvadra ve buz mızrağı
  boru(Array.from({ length: 14 }, (_, i) => { const x = lerp(8.6, X1, i / 13); return V(x + .06, altF(x) - .02, 0); }), .2, gum);
  const cv = t => V(lerp(11, 22.5, t), lerp(gX(11) + .55, 10.6, t), 0); cubuk(cv(0), cv(1), .3, .12, ahsap); for (const t of [.3, .55, .98]) { const h = ekle(new THREE.Mesh(new THREE.TorusGeometry(.32 - t * .16, .06, 6, 16), pirinc)); h.position.copy(cv(t)); h.lookAt(cv(1.2)); }
  { const buz = metalYansimaEkle(mt('#7fd3e6', .12, .25, { emissive: '#2aa3c4', emissiveIntensity: .35, flatShading: true }), { guc: 1.2, fresnel: .7, gunesParlak: 1.8, denizYansima: .2 }), mz = (x, y, z, L, r, a, b = 0) => { const o = ekle(new THREE.Mesh(new THREE.CylinderGeometry(r, r * .55, L * .3, 6).translate(0, -L * .35, 0), buz)), g = new THREE.Group(); o.geometry = o.geometry; g.add(o); ekle(new THREE.Mesh(new THREE.ConeGeometry(r, L * .7, 6).translate(0, L * .15, 0), buz), g); g.position.set(x, y, z); g.rotation.set(b, 0, a - Math.PI / 2); kok.add(g); };
    mz(15.6, 3.7, 0, 6.4, .5, .10); mz(14.5, 3.1, .42, 4.2, .34, .02, .12); mz(14.5, 3.1, -.42, 4.2, .34, .02, -.12); const b = ekle(new THREE.Mesh(new THREE.TorusGeometry(.62, .13, 8, 20).rotateY(Math.PI / 2), pirinc)); b.position.set(14.1, 3.5, 0); }

  // Yelkenler: yay gibi kabaran, tepesi geriye kıvrılan tek parça taç yaprağı
  const kumas = mt('#fff', .82, 0, { map: yelkenDoku(T.yelken, T.serit), vertexColors: true, emissive: '#8f9bb0', emissiveIntensity: .1 }), ip = mt('#2c3844', .8), dikis = mt('#8d96a8', .8), kenar = mt(T.serit, .7);
  T.direk.forEach((d, n) => {
    const y0 = gX(d.x), tepe = y0 + d.boy; cubuk(V(d.x, y0 - .2, 0), V(d.x, tepe, 0), .36, .14, ahsap, arma, 14); for (const t of [.1, .3, .52]) { const h = ekle(new THREE.Mesh(new THREE.TorusGeometry(.36 - t * .22, .06, 6, 18).rotateX(Math.PI / 2), pirinc), arma); h.position.set(d.x, y0 + d.boy * t, 0); }
    const g = new THREE.Group(); g.position.set(d.x + .3, tepe - .8, 0); g.rotation.y = -.5; arma.add(g);
    const A0 = 1.62, A1 = -.62, S = Math.sin(A0) - Math.sin(A1), f = (u, v, dis = 0) => { const a = lerp(A0, A1, v), q = (u * 2 - 1), th = q * .8, w = d.W * Math.pow(Math.sin(Math.PI * (.006 + .86 * Math.pow(v, .95))), 1.12), kar = .35 + .65 * Math.sin(Math.PI * clamp(v * .9 + .05, 0, 1)); return V((d.D + dis) * (Math.cos(a) - Math.cos(A0)) * .9 - (1 - Math.cos(th)) / (1 - Math.cos(.8)) * d.D * .55 * kar + dis, (Math.sin(a) - Math.sin(A0)) / S * d.H + 1.5 * v ** 5 * (1 - q * q) - 1.1 * v ** 3 * Math.abs(q) ** 3, w * Math.sin(th) / Math.sin(.8) + d.W * .62 * ((2 * v - 1) ** 2 - 1)); };
    ekle(yuzey(34, 34, f, (u, v) => [u, 1 - v], kumas, (u, v) => (.80 + .20 * Math.sin(Math.PI * Math.min(1, v * .8 + .18))) * (1 - .10 * Math.abs(u * 2 - 1) ** 3)), g, false);
    const hat = (h, r, m) => boru(Array.from({ length: 19 }, (_, i) => h(i / 18)), r, m, g, 40); hat(t => f(0, t), .15, ahsap); hat(t => f(1, t), .08, kenar); hat(t => f(t, 1), .08, kenar); for (const u of [.25, .5, .75]) hat(t => f(u, t, .03), .035, dikis);
    for (const u of [0]) { const t = ekle(new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 9), pirinc), g); t.position.copy(f(u, 0)); }
    g.updateMatrix(); for (const u of [0, 1]) { const p = f(u, 1).applyMatrix4(g.matrix), s = u ? 1 : -1, x = d.x - 1.6; cubuk(p, V(x, ustF(x) + .1, enF(x) * s), .035, .035, ip, arma, 5); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = d.x - 2.1 + i * .62; cubuk(V(x, ustF(x), enF(x) * s), V(d.x, y0 + d.boy * .6, 0), .035, .03, ip, arma, 5); }
    if (n) cubuk(V(d.x, y0 + d.boy * .98, 0), V(T.direk[n - 1].x, gX(T.direk[n - 1].x) + T.direk[n - 1].boy * .98, 0), .035, .035, ip, arma, 5);
  });
  // Pruvada üç ince üçgen yelken
  { const d = T.direk[0], y0 = gX(d.x), fk = (A, B, C, kr) => { ekle(yuzey(12, 16, (u, v) => { const a = A.clone().lerp(B, v), p = a.lerp(A.clone().lerp(C, v), u); p.z += kr * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * .85 + .1)); return p; }, (u, v) => [u, 1 - v], kumas, () => .9), arma, false); cubuk(A, B, .04, .04, ip, arma, 5); };
    const M = t => V(d.x + .3, y0 + d.boy * t, 0); fk(M(.95), cv(.98), cv(.62).add(V(-.4, 2.6, 0)), 1); fk(M(.76), cv(.68), cv(.32).add(V(-.4, 1.9, 0)), .9); fk(M(.56), cv(.38), cv(.05).add(V(0, 1.7, 0)), .7); }
  { const d = T.direk.reduce((a, b) => a.boy > b.boy ? a : b), y = gX(d.x) + d.boy; cubuk(V(d.x, y, 0), V(d.x, y + 1.9, 0), .07, .04, gum, arma, 6); ekle(yuzey(16, 3, (u, v) => V(d.x - u * 4.2, y + 1.7 - v * .9 * (1 - u * .75) + .28 * Math.sin(u * 6), .3 * Math.sin(u * 7)), (u, v) => [u, v], mt(T.guverte, .8)), arma); }
  kok.add(arma); kok.userData.arma = arma; kok.scale.setScalar(1.12); return kok;
}

const ACI = {
  tanitim: ['Tanıtım', V(.74, .40, .54).normalize(), V(4, 15, 0), 54],
  oyun: ['Oyun 55°', KAMERA_YON.clone(), V(4, 13, 0), 60], yakin: ['Yakın', V(.42, .5, .76).normalize(), V(1.5, 5, 0), 36],
  yan: ['Yan', V(0, .16, 1).normalize(), V(4, 17, 0), 62], pruva: ['Pruva', V(.8, .32, .5).normalize(), V(9, 5, 0), 22], kic: ['Kıç', V(-.7, .4, .6).normalize(), V(-8, 7, 0), 24], ust: ['Üst', V(0, 1, .02).normalize(), V(1, 0, 0), 40]
};
const secili = () => durum.secim === 'hepsi' ? Object.keys(TIP) : [durum.secim];
const durum = { secim: qs.get('secim') || 'hepsi', aci: qs.get('aci') || 'tanitim', mod: qs.get('mod') || 'tam' };
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight }), deniz = denizKur(o.S), gemi = {};
for (const k in TIP) { gemi[k] = gemiKur(k); o.S.add(gemi[k]); }
let az, eg, gorus; const hedef = V(0, 0, 0);
function kameraSec() { const [, d, h, g] = ACI[durum.aci]; az = Math.atan2(d.x, d.z); eg = Math.asin(Math.min(.9999, d.y)); gorus = g; hedef.copy(h); }
let tut = null;
kap.addEventListener('pointerdown', e => { tut = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { tut = null; });
addEventListener('pointermove', e => { if (!tut) return; az -= (e.clientX - tut[0]) * .0075; eg = Math.max(.02, Math.min(1.5, eg + (e.clientY - tut[1]) * .006)); tut = [e.clientX, e.clientY]; });
kap.addEventListener('wheel', e => { e.preventDefault(); gorus = Math.max(8, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92))); }, { passive: false });
const dugme = (id, l, f = () => {}) => el(id).replaceChildren(...l.map(([v, ad]) => { const b = document.createElement('button'); b.textContent = ad; b.className = durum[id] === v ? 'aktif' : ''; b.onclick = () => { durum[id] = v; f(); ui(); }; return b; }));
function ui() {
  dugme('secim', [['hepsi', 'İkisi birden'], ...Object.entries(TIP).map(([k, t]) => [k, t.ad])]); dugme('aci', Object.entries(ACI).map(([k, a]) => [k, a[0]]), kameraSec); dugme('mod', [['tam', 'Yelkenli'], ['govde', 'Yalnız gövde']]);
  kap.querySelectorAll('.et').forEach(e => e.remove()); const L = secili();
  L.forEach((k, i) => { const e = document.createElement('div'); e.className = 'et'; e.style.left = `calc(${i / L.length * 100}% + 10px)`; e.textContent = TIP[k].ad; kap.append(e); });
}
kameraSec(); ui();
requestAnimationFrame(function kare(t) {
  requestAnimationFrame(kare); const W = kap.clientWidth, H = kap.clientHeight; if (!W || !H) return;
  o.R.setSize(W, H); const L = secili(), w = W / L.length, g = gorus * Math.max(1, .95 / (w / H));
  o.kameraTakip(hedef.x, hedef.z, g, 10); o.C.position.copy(hedef).addScaledVector(V(Math.sin(az) * Math.cos(eg), Math.sin(eg), Math.cos(az) * Math.cos(eg)), 520); o.C.lookAt(hedef);
  deniz.guncelle(t / 1000, o.C, hedef.x, hedef.z, 400, 600); o.R.setRenderTarget(null); o.R.setScissorTest(true);
  L.forEach((k, i) => { for (const j in gemi) { gemi[j].visible = j === k; gemi[j].userData.arma.visible = durum.mod === 'tam'; }
    o.C.top = g / 2; o.C.bottom = -g / 2; o.C.left = -g * w / H / 2; o.C.right = -o.C.left; o.C.updateProjectionMatrix(); o.R.shadowMap.needsUpdate = true; o.R.setViewport(i * w, 0, w, H); o.R.setScissor(i * w, 0, w, H); o.R.render(o.S, o.C); });
});
window.durum = durum; window.sec = d => { Object.assign(durum, d); kameraSec(); ui(); };
