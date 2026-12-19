// Shark'ın 7. yelken takımı (önizleme): rüzgâr dolu kare yelkenler, çene gibi kesilmiş dişli etek, kıçta sırt yüzgeci.
// Ölçüler 27 m'lik gövde uzayındadır (+x pruva, y yukarı); grup gövdeyle aynı oranda ölçeklenir. Üç çizim: kumaş, donanım, ışık.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const ARMALI = [0, 0], DUZ = [1, 0], YUZGEC = [0, 1], FLAMA = [1, 1];
// Atlas hücresi içindeki yer (u soldan, v üstten)
const uv = ([k, s], u, v) => [(k + .5 + (u - .5) * .985) / 2, 1 - (s + .5 + (v - .5) * .985) / 2];

const DIREK = [
  { x: 4.2, y0: 2.6, boy: 18.0, egim: .055, r: .27, kupeste: [3.9, 2.02] },
  { x: -.85, y0: 2.3, boy: 21.9, egim: .085, r: .32, kupeste: [3.5, 2.16] },
  { x: -5.95, y0: 4.0, boy: 13.8, egim: .10, r: .24, kupeste: [4.65, 1.82] }
];
const uc = (d, y) => V(d.x - Math.tan(d.egim) * (y - d.y0), y, 0); // direğin y yüksekliğindeki noktası
// ust/alt: seren ve etek yüksekliği, en: [seren, etek], karin: rüzgâr şişkinliği, kemer: eteğin çene kavsi
const YELKEN = [
  { d: 0, ust: 12.6, alt: 5.6, en: [9.2, 10.9], karin: 2.45, kemer: 1.05, hucre: ARMALI, dis: 13 },
  { d: 0, ust: 18.7, alt: 13.2, en: [6.8, 9.0], karin: 1.85, kemer: .95, hucre: DUZ },
  { d: 1, ust: 13.8, alt: 5.8, en: [11.0, 12.9], karin: 2.75, kemer: 1.75, hucre: DUZ, dis: 15 },
  { d: 1, ust: 21.9, alt: 14.5, en: [8.1, 10.8], karin: 2.25, kemer: .85, hucre: ARMALI },
  { d: 2, ust: 16.2, alt: 10.2, en: [5.7, 7.6], karin: 1.65, kemer: 1.0, hucre: DUZ }
];

// ——— Donanım parçaları: tek malzeme, renk köşede
const KOYU = [.050, .068, .096], CELIK = [.17, .27, .37], BUZ = [.36, .64, .82], IP = [.075, .098, .13];
function renkle(g, renk, kenar = 0) {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const n = g.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const t = Math.max(0, n.getY(i)) ** 2 * kenar, s = .62 + .38 * Math.max(0, n.getY(i)); for (let k = 0; k < 3; k++) c[i * 3 + k] = R(renk[k], [.42, .72, .92][k], t) * s; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function cubuk(a, b, ra, rb, seg = 6) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(rb, ra, d.length(), seg, 1);
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate(...a.clone().add(b).multiplyScalar(.5));
}
function boru(nokta, yari, parca = 24, seg = 8) { // yarıçapı boyunca değişen boru
  const e = new THREE.CatmullRomCurve3(nokta), g = new THREE.TubeGeometry(e, parca, 1, seg), p = g.attributes.position, m = V(0, 0, 0);
  for (let i = 0; i <= parca; i++) { e.getPointAt(i / parca, m); const r = yari(i / parca); for (let k = 0; k <= seg; k++) { const q = i * (seg + 1) + k; p.setXYZ(q, m.x + (p.getX(q) - m.x) * r, m.y + (p.getY(q) - m.y) * r, m.z + (p.getZ(q) - m.z) * r); } }
  return g;
}

// ——— Kumaş: ızgara yüzey + dalga payı (seren ve direkte 0)
function yuzey(NU, NV, nokta, uvFn, golge, dalga) {
  const p = [], t = [], c = [], w = [], ix = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU, v = j / NV, q = nokta(u, v), g = golge(u, v); p.push(q.x, q.y, q.z); t.push(...uvFn(u, v)); c.push(g, g, g); w.push(dalga(u, v));
    if (i < NU && j < NV) { const a = j * (NU + 1) + i, b = a + 1, d = a + NU + 1; ix.push(a, b, d, b, d + 1, d); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('dalga', new THREE.Float32BufferAttribute(w, 1)); g.setIndex(ix); g.computeVertexNormals();
  return g.toNonIndexed();
}
function kareYelken(y) {
  const d = DIREK[y.d], bag = uc(d, y.ust), on = .34, etekX = uc(d, y.alt).x - bag.x;
  const seren = s => V(bag.x + on - .55 * s * s, y.ust + .34 * s * s, s * y.en[0] / 2); // uçlar hafif geriye ve yukarı
  const nokta = (u, v) => {
    const s = u * 2 - 1, a = Math.abs(s), q = seren(s), boy = y.ust - y.alt, sis = Math.sin(Math.PI * v ** .9 * .70);
    const etek = y.kemer * (1 - a ** 2.1); // orta yukarıda, köşeler sivri: açık üst çene
    const en = R(y.en[0], y.en[1], v ** .9) / 2 * (1 - .05 * Math.sin(Math.PI * v));
    return V(q.x + etekX * v * .55 + y.karin * sis * (1 - a ** 2.6 * .86) - .25 * v * a * a, q.y - .1 - (boy + .34 * s * s - etek) * v, s * en);
  };
  const kumas = yuzey(28, 20, nokta, (u, v) => uv(y.hucre, u, v), (u, v) => 1 - .22 * (1 - v) ** 6, (u, v) => v * (.35 + .65 * (1 - Math.abs(2 * u - 1) ** 3)));
  return { kumas, nokta, seren };
}
// Etekten sarkan dişler: yüzeyin devamında, ortada iri, köşelere doğru ufalır
function disler({ nokta }, n, olc) {
  const p = [], t = [], c = [], w = [];
  for (let i = 0; i < n; i++) {
    const u = .075 + .85 * (i + .5) / n, s = 1 - Math.abs(2 * u - 1), yari = .85 / n * .47, a = nokta(u - yari, .985), b = nokta(u + yari, .985), o = nokta(u, .985);
    const asagi = o.clone().sub(nokta(u, .93)).normalize().add(V(.34, -.30, 0)).normalize(), boy = olc * (.62 + .55 * s ** .7) * (i % 2 ? .80 : 1), on = V(.13, 0, 0);
    const tepe = o.clone().addScaledVector(asagi, boy), g = o.clone().addScaledVector(asagi, boy * .12), f = g.clone().add(on), r = g.clone().sub(on), dal = .985 * (.35 + .65 * (1 - Math.abs(2 * u - 1) ** 3));
    // sol yüz açık, sağ yüz gölgede: diş uzaktan da üç boyutlu okunur
    for (const [q, k] of [[[a, tepe, f], 1], [[f, tepe, b], .66], [[b, tepe, r], .6], [[r, tepe, a], .8]]) for (const z of q) {
      p.push(z.x, z.y, z.z); t.push(...uv(FLAMA, z === tepe ? .97 : .42, z === a ? .935 : z === b ? .975 : .955)); c.push(k * 1.5, k * 1.5, k * 1.5); w.push(dal);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('dalga', new THREE.Float32BufferAttribute(w, 1)); g.computeVertexNormals(); return g;
}
const bez = (a, b, c, t) => V(R(R(a[0], b[0], t), R(b[0], c[0], t), t), R(R(a[1], b[1], t), R(b[1], c[1], t), t), 0);
const YZ = { on: t => bez([-6.35, 6.5], [-7.0, 13.3], [-13.0, 15.5], t), arka: t => bez([-12.6, 8.2], [-10.9, 11.1], [-13.0, 15.5], t) };
const yuzgecNokta = (a, b) => { // a: ön kenardan arkaya, b: dipten tepeye
  const p = YZ.on(b).lerp(YZ.arka(b), a * (1 - .085 * Math.abs(Math.sin(Math.PI * 5 * b)) * (1 - b))); p.z = .62 * Math.sin(Math.PI * a ** .8) * Math.sin(Math.PI * (.12 + .8 * b)); return p;
};

const saat = { value: 0 };
function dalgalan(m) {
  m.customProgramCacheKey = () => 'kopek-derin-1';
  m.onBeforeCompile = s => {
    s.uniforms.uSaat = saat;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float dalga; uniform float uSaat;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float dS = sin(uSaat * 1.7 + position.z * .42 + position.y * .22 + position.x * .3) * .6 + sin(uSaat * 3.1 + position.z * .9 - position.y * .4) * .4;
      transformed.x += dS * .13 * min(dalga, 1.);
      transformed.z += dalga > 1. ? sin(uSaat * 5.2 + position.x * 1.5) * .34 * (dalga - 1.) : dS * .05 * dalga;`);
    // Kumaşın arkası: ışığı süzen, arması sönük yüz
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (!gl_FrontFacing) diffuseColor.rgb *= vec3(.80, .86, .92);`);
  };
  return m;
}

let parca = null, dokuGeldi = () => {};
export const derinDokuDinle = fn => { dokuGeldi = fn; };
export function derinYelkenKur(gemi, olcek = .9) {
  parca ||= kur(); // geometri ve malzeme bir kez üretilir, bütün gemiler paylaşır
  gemi.arma.clear();
  const kok = new THREE.Group(); kok.name = 'derinArma'; kok.scale.setScalar(olcek);
  const [a, b, c] = parca.map(([g, m]) => new THREE.Mesh(g, m));
  a.userData.rol = 'yelken'; a.castShadow = b.castShadow = true; a.receiveShadow = true;
  a.onBeforeRender = () => { saat.value = performance.now() * .001; };
  kok.add(a, b, c); gemi.arma.add(kok); return kok;
}
function kur() {
  const kumas = [], don = [], isik = [], ekle = (g, renk, k) => don.push(renkle(g, renk, k)), ip = (a, b, r = .026) => ekle(cubuk(a, b, r, r, 3), IP);

  DIREK.forEach((d, i) => {
    const tepe = d.y0 + d.boy, P = y => uc(d, y);
    ekle(cubuk(P(d.y0), P(d.y0 + d.boy * .56), d.r, d.r * .78, 10), KOYU, .35); ekle(cubuk(P(d.y0 + d.boy * .52), P(tepe), d.r * .70, d.r * .34, 9), KOYU, .35);
    ekle(cubuk(P(d.y0 + .55), P(d.y0 + .95), d.r * 1.5, d.r * 1.3, 10), CELIK, .7);
    for (const t of [.14, .24, .34, .70, .84]) { const y = d.y0 + d.boy * t, r = d.r * R(1.2, .62, t); ekle(cubuk(P(y), P(y + .13), r, r, 9), CELIK, .6); }
    // Çanaklık: koyu kâse, buz çemberi
    const cy = d.y0 + d.boy * (i === 2 ? .50 : .605), c = P(cy), r = i === 1 ? 1.02 : i ? .74 : .86;
    ekle(new THREE.LatheGeometry([[.18, -.42], [r * .74, -.12], [r, .34], [r * .92, .36], [r * .68, -.02], [.1, -.04]].map(q => new THREE.Vector2(...q)), 14).translate(c.x, c.y, 0), [.035, .046, .064], .06);
    ekle(new THREE.TorusGeometry(r * .97, .055, 5, 16).rotateX(Math.PI / 2).translate(c.x, c.y + .36, 0), [.22, .42, .56], .4);
    // Tepe: sırt yüzgeci alem ve buz feneri
    const t = P(tepe), b = i === 1 ? 1.25 : .9, f = new THREE.Shape(); f.moveTo(.34, 0); f.bezierCurveTo(.22, .5, -.1, .95, -.62, 1.16); f.bezierCurveTo(-.36, .72, -.36, .34, -.42, 0); f.lineTo(.34, 0);
    ekle(new THREE.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -.03).scale(b, b, b).translate(t.x, t.y + .42, 0), [.20, .40, .54], .6);
    isik.push(renkle(new THREE.CylinderGeometry(.17 * b, .12 * b, .34, 6).translate(t.x, t.y + .18, 0), [.55, .92, 1])); ekle(new THREE.CylinderGeometry(.21 * b, .19 * b, .08, 6).translate(t.x, t.y + .39, 0), CELIK, .7);
    // Çarmıhlar
    const [ky, kz] = d.kupeste, acik = i === 2 ? .85 : 1.15;
    for (const s of [-1, 1]) {
      const al = k => V(d.x - .35 + (k / 3 - .5) * 2 * acik, ky, s * kz), us = V(c.x - .05, c.y - .1, s * r * .55);
      for (let k = 0; k < 4; k++) ip(al(k), us, .03);
      for (let q = 1; q < 11; q++) ip(al(0).lerp(us, q / 11.5), al(3).lerp(us, q / 11.5), .016);
      for (const k of [-.5, .5]) ip(V(c.x + k * r, c.y + .3, s * r * .8), P(tepe - .7), .02);
    }
  });

  const Y = YELKEN.map(y => ({ ...y, ...kareYelken(y) }));
  for (const y of Y) {
    const d = DIREK[y.d], r = .105 + y.en[0] * .009, pts = []; kumas.push(y.kumas); if (y.dis) kumas.push(disler(y, y.dis, y.d ? 1.3 : 1.15));
    for (let i = -6; i <= 6; i++) { const q = y.seren(i / 6 * 1.05); pts.push(q); }
    ekle(boru(pts, t => r * (1.2 - .62 * Math.abs(2 * t - 1) ** 1.6)), KOYU, .16);
    for (const s of [-.72, -.42, -.14, .14, .42, .72]) { const a = y.seren(s - .012), b = y.seren(s + .012), q = r * (1.36 - .55 * Math.abs(s) ** 1.6); ekle(cubuk(a, b, q, q, 8), CELIK, .7); }
    ekle(cubuk(uc(d, y.ust), y.seren(0), d.r * .62, r * 1.3, 8), CELIK, .5);
    // Seren ucu: zıpkın başı
    for (const s of [-1, 1]) {
      const a = y.seren(s * 1.05), yon = a.clone().sub(y.seren(s * .95)).normalize(), b = a.clone().addScaledVector(yon, .72);
      ekle(cubuk(a, b, r * 1.25, .012, 4), BUZ, .7); ekle(cubuk(a.clone().addScaledVector(yon, -.12), a.clone().addScaledVector(yon, .06), r * .9, r * 1.35, 6), CELIK, .6);
      // Asma, prasya ve ıskota halatları
      ip(a, uc(d, Math.min(d.y0 + d.boy - .3, y.ust + 1.9)), .022);
      const ark = DIREK[y.d + 1]; ip(a, ark ? uc(ark, Math.min(ark.y0 + ark.boy - .6, y.ust - .9)) : V(-11.3, 6.6, s * 1.35), .02);
      const kose = y.nokta(s > 0 ? 1 : 0, 1), alt = Y.find(q => q.d === y.d && q.ust < y.ust);
      ip(kose, alt ? alt.seren(s * .96) : V(d.x - 1.7, d.kupeste[0], s * d.kupeste[1]), .026);
    }
  }

  // Sırt yüzgeci (randa yerine): kavisli ön kaburga, balenler, oyuk arka kenar
  kumas.push(yuzey(16, 30, (a, v) => yuzgecNokta(a, (1 - v) * .985), (a, v) => uv(YUZGEC, a, v), () => 1, (a, v) => a * .5 * v));
  const on = []; for (let i = 0; i <= 12; i++) on.push(YZ.on(i / 12)); ekle(boru(on, t => .17 * (1 - .72 * t), 22, 7), KOYU, .6);
  for (let k = 0; k < 5; k++) {
    const b = k / 5, q = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * 1.06, z = yuzgecNokta(Math.min(1, a), b); if (a > 1) z.add(V(-.42, .12, 0)); q.push(z); }
    ekle(boru(q, t => (k ? .062 : .12) * (1 - .6 * t), 14, 5), k ? CELIK : KOYU, .8);
  }
  ekle(cubuk(YZ.on(.985), YZ.on(1).add(V(-.75, .18, 0)), .07, .01, 5), BUZ, .7);
  ip(YZ.on(.8), uc(DIREK[2], 17.0), .024); for (const s of [-1, 1]) ip(YZ.arka(0), V(-11.6, 6.3, s * 1.4), .024);

  // Flama: yalnız ana direkte, çatal kuyruk (öndeki, arkadaki armayı kapatıyordu)
  for (const [i, boy, en] of [[1, 5.0, .95]]) {
    const t = uc(DIREK[i], DIREK[i].y0 + DIREK[i].boy); t.y += i ? 2.05 : 1.6;
    kumas.push(yuzey(16, 2, (u, v) => { const e = Math.abs(v - .5) * 2, b = u * (boy - (1 - e) * boy * .20 * u ** 3); return V(t.x - .1 - b, t.y + (.5 - v) * en * (1 - .45 * u) - .12 * Math.sin(u * 5), 0); }, (u, v) => uv(FLAMA, u, .65 + v * .20), () => 1.15, u => 1 + u));
  }
  // Direkler arası ana gergiler
  ip(uc(DIREK[0], 20.0), uc(DIREK[1], 23.3), .028); ip(uc(DIREK[1], 23.3), uc(DIREK[2], 17.3), .028);
  for (const s of [-1, 1]) ip(uc(DIREK[0], 19.6), V(6.0, 4.6, s * 1.75), .026);

  const yuk = new THREE.TextureLoader(), doku = ad => { const t = yuk.load(`/yelken-onizleme/${ad}.webp`, () => dokuGeldi()); t.anisotropy = 8; return t; };
  const mk = dalgalan(new THREE.MeshStandardMaterial({ userData: { ozelYama: true }, map: doku('shark-yelken'), normalMap: doku('shark-yelken-kabarti'), normalScale: new THREE.Vector2(.85, .85), emissiveMap: doku('shark-yelken-isik'), emissive: 0xffffff, emissiveIntensity: 1.2, vertexColors: true, side: THREE.DoubleSide, roughness: .74, metalness: .04 }));
  const md = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .12 }), mi = new THREE.MeshBasicMaterial({ vertexColors: true });
  const duz = g => (g.index ? g.toNonIndexed() : g);
  return [[mergeGeometries(kumas), mk], [mergeGeometries(don.map(duz)), md], [mergeGeometries(isik.map(duz)), mi]];
}
