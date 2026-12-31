// BABA ÖLÜM gövdesi: yüksek bordalı, keskin kırımlı ağır kalyon; bordaları dokuz çift kemik kaburga sarar, pruvasında taçlı kadim kafatası durur.
// Tek matematiksel yüzey; yarısı kurulup aynalanır. Eksenler: x pruvaya, y yukarı, z sancağa.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { kalipParca, kalipDoku, kalipMalzeme } from './gemiKalip.js';
import { yansimaUniform, metalYansimaEkle } from './kraliyetKalyonuGovde.js';
import { PARCA as KIT } from './celikRuzgarKalip.js';
import { PARCA as PAL } from './paladinKalip.js';
import { PALETLER, ahsapDoku, kemikDoku } from './babaOlumDoku.js';

const TAS = [[13.657, 5.121, 0.0, 0.179, 0], [12.735, 5.028, 1.084, 0.117, 1.0472], [12.735, 5.028, -1.084, 0.117, -1.0472]];
const GOZ = [[13.198, 4.09, -0.497], [13.198, 4.09, 0.497]];
let FIGUR = null, _kalipSoz = null;
export function babaOlumKalipHazir() {
  if (FIGUR) return Promise.resolve(FIGUR);
  return (_kalipSoz ||= import('./babaOlumKalip.js').then(mod => (FIGUR = mod.PARCA)));
}

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const st = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ara = (x, l) => { if (x <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (x <= l[i][0]) return R(l[i - 1][1], l[i][1], (x - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l.at(-1)[1]; };

// ---- Yüzey: s kıçtan (0) bodoslamaya (1). Oranlar Paladin ölçü alınarak: dengeli baş-kıç, suda toplanan yuvarlak kıç ----
const SU = -.15, TABAN = -2, YARI = 2.5;
const KIC2 = .17, KIC = .31, BAS = .80;
const xKic = y => -9.55 - .18 * (y - 1.2) + 1.6 * (1 - st(SU - .2, 4.2, y));          // kıç su hattında içeri toplanır
const xBas = y => 7.15 + 4.2 * Math.pow(Math.max(0, (y + 2.2) / 8.2), .54);           // dolgun, kavisli bodoslama
const xs = (s, y) => R(xKic(y), xBas(y), s);
const sBul = (x, y) => kis((x - xKic(y)) / (xBas(y) - xKic(y)));
const sal = s => 3.85 + 1.0 * Math.pow(Math.max(0, (s - .46) / .54), 1.95) + 1.9 * Math.pow(Math.max(0, (.42 - s) / .42), 1.75); // ana kavis
// kasaralar: kavisin üstünde yumuşak geçişli üç kademe
const yuk = s => .65 * st(BAS - .03, BAS + .025, s) + 1.2 * st(KIC + .045, KIC - .015, s) + 1.1 * st(KIC2 + .035, KIC2 - .025, s);
const kupeste = s => sal(s) + yuk(s);
const guverteY = s => sal(s) + (s < KIC2 ? 1.6 : s < KIC ? .55 : s > BAS ? .05 : -.95);
const RAMPA = [KIC2 - .025, KIC2 - .005, KIC2 + .015, KIC2 + .035, KIC - .015, KIC + .005, KIC + .025, KIC + .045, BAS - .03, BAS - .012, BAS + .006, BAS + .025];
const dz = (a, b, n) => [...new Set([...Array(n + 1)].map((_, i) => +(a + (b - a) * i / n).toFixed(4)).concat(RAMPA.map(x => +x.toFixed(4)).filter(x => x > a && x < b)))].sort((p, q) => p - q);
function yariEn(s, y) {
  const t = kis((y + 2.2) / 8.5), q = Math.max(0, (s - .66) / .34), p = Math.max(0, 1 - s / .26);
  const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.87 + .58 * t)), .96 - .20 * t);
  const kic = 1 - (.07 + .60 * Math.pow(1 - t, 2.4)) * Math.pow(p, 1.75);
  const kesit = y < 2.0 ? Math.pow(Math.sin(Math.PI / 2 * kis((y + 2.2) / 4.2)), .56) : 1 - .07 * Math.pow(kis((y - 2.0) / 5.0), 1.32);
  const ust = sal(s) - 2.0, alt = p && y < ust ? 1 - .78 * Math.pow(p, 1.35) * st(0, 1, (ust - y) / (ust - SU)) : 1; // su altı hatları dümene toplanır
  return Math.max(.09, YARI * bas * kic * kesit * alt);
}
const nokta = (s, y, d = 0) => { const p = V(xs(s, y), y, yariEn(s, y)); return d ? p.addScaledVector(dik(s, y), d) : p; };
function dik(s, y) {
  const q = .004, a = nokta(Math.max(0, s - q), y), b = nokta(Math.min(1, s + q), y), c = nokta(s, y - .03), d = nokta(s, y + .03);
  const n = b.sub(a).cross(d.sub(c)); if (n.z < 0) n.negate(); n.y *= .3; return n.normalize();
}

// ---- Kurucular ----
const geoYap = (pos, uv, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (idx) g.setIndex(idx); g.computeVertexNormals(); return g; };
function ag(nu, nv, f, ters = false) { // f(u, v) → [p, u, v]
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, u, v] = f(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  return geoYap(pos, uv, idx);
}
const duzle = g => { g = g.index ? g.toNonIndexed() : g; for (const ad of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(ad)) g.deleteAttribute(ad); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };
const ayna = k => { const h = k.clone(); for (const ad of ['position', 'normal']) { const a = h.attributes[ad]; for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i)); }
  for (const q of Object.values(h.attributes)) { const n = q.itemSize, a = q.array; for (let i = 0; i < q.count; i += 3) for (let m = 0; m < n; m++) { const t = a[(i + 1) * n + m]; a[(i + 1) * n + m] = a[(i + 2) * n + m]; a[(i + 2) * n + m] = t; } } return h; };
const boya = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(typeof f === 'number' ? f : f(p.getX(i), p.getY(i), p.getZ(i)), i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const pahli = (bx, by, bz, pah = .035) => { const q = Math.min(pah, bx * .3, by * .3, bz * .3), a = bx / 2 - q, b = by / 2 - q, s = new THREE.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: bz - q * 2, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 1 }).translate(0, 0, -bz / 2 + q); };
const cubuk = (a, b, r0, r1, k = 8, acik = false) => { const y = b.clone().sub(a); return new THREE.CylinderGeometry(r1, r0, y.length(), k, 1, acik).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), y.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
// Kutu izdüşümlü doku: her yüz kendi baskın ekseninden kaplanır
const kutuUV = (g, k = .25) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let q = 0; q < 3; q++) { x += Math.abs(n.getX(i + q)); y += Math.abs(n.getY(i + q)); z += Math.abs(n.getZ(i + q)); } for (let q = i; q < i + 3; q++) y >= x && y >= z ? u.setXY(q, p.getX(q) * k, p.getZ(q) * k) : x >= z ? u.setXY(q, p.getZ(q) * k, p.getY(q) * k) : u.setXY(q, p.getX(q) * k, p.getY(q) * k); } return g; };
// Yontma bıçak: yol boyunca sırtlı kesit (sert yüzlü). en/kalin: t → ölçü, dis: t → dışa yön
function bicak(yol, dis, en, kalin, { uv = .5, kapali = true, arka = .4 } = {}) {
  const n = yol.length - 1, kesit = yol.map((p, i) => {
    const t = i / n, T = yol[Math.min(n, i + 1)].clone().sub(yol[Math.max(0, i - 1)]).normalize(), N = dis(t, i).clone(); N.addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N), w = en(t), d = kalin(t);
    return [[-.5, 0], [-.34, .74], [0, 1.1], [.34, .74], [.5, 0], [0, -arka]].map(([a, b]) => p.clone().addScaledVector(B, a * w).addScaledVector(N, b * d));
  });
  const pos = [], tx = []; let l = 0;
  const uc = (a, ua, va, b, ub, vb, c, uc_, vc) => { pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); tx.push(ua, va, ub, vb, uc_, vc); };
  for (let i = 0; i < n; i++) { const l2 = l + yol[i].distanceTo(yol[i + 1]); for (let k = 0; k < 6; k++) { const j = (k + 1) % 6, a = kesit[i][k], b = kesit[i][j], c = kesit[i + 1][j], d = kesit[i + 1][k]; uc(a, l * uv, k / 6, c, l2 * uv, (k + 1) / 6, b, l * uv, (k + 1) / 6); uc(a, l * uv, k / 6, d, l2 * uv, k / 6, c, l2 * uv, (k + 1) / 6); } l = l2; }
  if (kapali) for (const [i, ters] of [[0, false], [n, true]]) for (let k = 1; k < 5; k++) { const a = kesit[i][0], b = kesit[i][k], c = kesit[i][k + 1]; ters ? uc(a, 0, 0, c, .1, .1, b, .1, 0) : uc(a, 0, 0, b, .1, 0, c, .1, .1); }
  const g = geoYap(pos, tx);
  // dışa bakmayan yüz varsa (yol yönüne göre) bütün bıçak ters çevrilir
  const m = new THREE.Vector3(); for (let k = 0; k < 6; k++) m.add(kesit[n >> 1][k]); m.divideScalar(6);
  const P = g.attributes.position, a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), i0 = (n >> 1) * 36 + 6; a.fromBufferAttribute(P, i0); b.fromBufferAttribute(P, i0 + 1); c.fromBufferAttribute(P, i0 + 2);
  if (b.clone().sub(a).cross(c.clone().sub(a)).dot(a.clone().add(b).add(c).divideScalar(3).sub(m)) < 0) { for (const q of Object.values(g.attributes)) { const s = q.itemSize, d = q.array; for (let i = 0; i < q.count; i += 3) for (let z = 0; z < s; z++) { const t = d[(i + 1) * s + z]; d[(i + 1) * s + z] = d[(i + 2) * s + z]; d[(i + 2) * s + z] = t; } } g.computeVertexNormals(); }
  return g;
}
const coz = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); };
// ---- Malzemeler ----
// Topların yalnız sarı kısmı: gemi belirli açılara dönünce altın gibi çakar (iki çapraz, iki borda da; zamanla yanıp sönmez, yöne bağlı).
function altinParlat(m) {
  const once = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    once(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvTopYon = (modelMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTopYon;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 aT = texture2D(map, vMapUv).rgb; float aM = smoothstep(.03, .14, aT.r - aT.b); // dokudaki sarı
          vec2 aG = normalize(vec2(viewMatrix[0][2], viewMatrix[2][2])), aS = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0])), aY = normalize(vTopYon.xz);
          float aP = pow(abs(dot(aY, normalize(aG + aS * .75))), 22.0) + pow(abs(dot(aY, normalize(aG - aS * .75))), 22.0);
          float aH = max(dot(kN, normalize(kV + kL)), 0.0);
          outgoingLight = mix(outgoingLight, outgoingLight * vec3(1.35, 1.08, .62) + vec3(.10, .065, .0), aM); // her yönde sarı, zeytine kaçmasın
          outgoingLight += aM * aP * (vec3(1.0, .72, .18) * (.45 + 1.1 * pow(aH, 4.0)) + vec3(1.0, .95, .75) * pow(aH, 24.0) * 1.6) * uKalipGuc;
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'baba_top_altin';
  return m;
}
const matCache = new Map();
export function babaMalzeme(id) {
  if (matCache.has(id)) return matCache.get(id);
  const p = PALETLER[id], std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const tahta = (d, o) => std({ map: d.map, normalMap: d.normal, roughnessMap: d.puruz, roughness: .92, metalness: .04, ...o });
  const borda = ahsapDoku(p.ahsap, p.ahsap2, { tohum: 7, kalas: 34 }), alt = ahsapDoku(p.ahsap2, p.serit, { tohum: 23, kalas: 46 });
  const kusak = ahsapDoku(p.serit, p.ahsap2, { tohum: 41, kalas: 64 }), gv = ahsapDoku(p.guverte, p.ahsap, { tohum: 57, kalas: 42, H: 1024, civi: true });
  const km = kemikDoku(p.kemik, p.kemikLeke);
  const metal = (renk, puruz, m, guc) => metalYansimaEkle(std({ color: renk, roughness: puruz, metalness: m }), { guc, fresnel: .45, gunesParlak: 1.3, denizYansima: .28 });
  const yol = (a, renk) => kalipDoku(`/gemi-kalip/${a}.webp`, renk), uc = o => [yol(o + '_renk', '#6b7480'), yol(o + '_normal', '#8080ff'), yol(o + '_orm', '#ff60a0')];
  const kit = kalipMalzeme(...uc('celik_ruzgar_kizil'), yansimaUniform.uGuc, { ayna: .30, gunes: .6, capraz: .7 }); kit.vertexColors = true;
  const top = kalipMalzeme(...uc('celik_ruzgar_kizil'), yansimaUniform.uGuc, { ayna: .55, gunes: 1.2, capraz: 1.6 }); top.vertexColors = true; top.color.set(id === 'hayalet' ? 0xb8d2ee : 0xe6c592); altinParlat(top);
  const pr = uc('paladin'), kuru = std({ map: pr[0], normalMap: pr[1], color: new THREE.Color(p.kemik).multiplyScalar(.82), roughness: .6, metalness: 0 });
  const m = {
    borda: tahta(borda), alt: tahta(alt), kusak: tahta(kusak), guverte: tahta(gv),
    kemik: std({ map: km.map, normalMap: km.normal, normalScale: new THREE.Vector2(.8, .8), roughness: .56, metalness: .02 }),
    demir: metal(p.demir, .46, .66, .75), pirinc: metal(p.pirinc, .34, .82, 1.0),
    vurgu: std({ color: p.vurgu, roughness: .6, metalness: .08 }), koyu: std({ color: 0x0d0a0a, roughness: 1, metalness: 0 }),
    cam: new THREE.MeshStandardMaterial({ color: 0x120c08, emissive: new THREE.Color(p.cam), emissiveIntensity: .95, roughness: .4, vertexColors: true }),
    goz: new THREE.MeshBasicMaterial({ color: p.goz }), kit, top, kuru
  };
  // Blender kalıbı baş figürü: pişmiş ayrıntı + ayna parıltısı
  const bo = uc('babaolum'); m.figur = kalipMalzeme(...bo, yansimaUniform.uGuc, { ayna: .62, gunes: 1.6, capraz: 2.4 });
  m.figur.color.set({ katran: 0xf2e2c0, kan: 0xf2e9da, hayalet: 0xe6f0ff }[id]);
  // kit parçaları (top, baba, pencere, fener) aynı dokudan; renk çarpanı onları koyu demire ve eski pirince çeker
  kit.color.set(id === 'hayalet' ? 0x8aa4c0 : 0xa38a7a);
  matCache.set(id, m); return m;
}

// ---- Gövdeyi kur ----
const PORT_Y = 2.45, NAMLU_Z = YARI + 1.12;
export const BORDALAR = { kanat: 'Ölüm Meleği', kaburga: 'Göğüs Kafesi' };
const kurulu = {};
function kur(borda) {
  const kova = {}, uclar = [];
  const ekle = (k, g, c = 1) => (kova[k] ||= []).push(boya(duzle(g), c));
  const iki = (k, g, c = 1) => { const d = boya(duzle(g), c); (kova[k] ||= []).push(d, ayna(d)); };
  const hazir = (k, g) => (kova[k] ||= []).push(g); // köşe rengi kendinde
  const koy = (g, p, ya, pitch = 0) => g.rotateX(pitch).rotateY(ya).translate(p.x, p.y, p.z);

  // ---- Borda kaplaması: alt kuşak + üst borda ayrı ağ (kırım keskin kalır) ----
  const ds = [...new Set([...Array(53)].map((_, i) => +(i / 52).toFixed(4)).concat([.006, .015, .97, .985, .994]))].sort((a, c) => a - c), N = ds.length - 1, sAl = u => ds[Math.round(u * N)];
  const golge = (x, y) => (.46 + .54 * st(SU, SU + 1.1, y)) * (1 - .28 * Math.exp(-Math.pow((y - 1.30) / .22, 2))) * (1 - .22 * Math.exp(-Math.pow((y - 3.12) / .18, 2)));
  const yuzey = (k, y0, y1, nv, v0 = 0) => iki(k, ag(N, nv, (u, v) => { const s = sAl(u), a = typeof y0 === 'function' ? y0(s) : y0, b = typeof y1 === 'function' ? y1(s) : y1, y = R(a, b, v), p = nokta(s, y); return [p, p.x / 8, y / 8 + v0]; }), golge);
  const kirimY = s => 1.55 + .35 * (sal(s) - 3.85);
  yuzey('alt', SU, kirimY, 6); yuzey('borda', kirimY, sal, 6);
  const ic = (s, y, d = .24) => { const p = nokta(s, y); p.z = Math.max(0, p.z - d); if (s > .9) p.x -= d * (s - .9) * 7; return p; };
  // Kasara duvarları: tek parça, küpeşte çizgisi kıçtan başa kesintisiz akar
  for (const L of [dz(0, KIC + .05, 22), dz(BAS - .04, 1, 12)]) {
    const n = L.length - 1, al = u => L[Math.round(u * n)];
    iki('borda', ag(n, 4, (u, v) => { const s = al(u), y = sal(s) + yuk(s) * v, p = nokta(s, y); return [p, p.x / 8, y / 8 + .31]; }), .94);
    iki('alt', ag(n, 1, (u, v) => { const s = al(u), y = R(Math.min(guverteY(s), kupeste(s)) - .15, kupeste(s), v), p = ic(s, y); return [p, p.x / 8, y / 8]; }, true), .72);
  }
  iki('alt', ag(N, 1, (u, v) => { const s = sAl(u), y = R(sal(s) - 1.08, sal(s), v), p = ic(s, y); return [p, p.x / 8, y / 8]; }, true), .70);

  // ---- Kuşaklar: pahlı kiriş; her yüz ayrı şerit (keskin kenar) ----
  const serit = (k, s0, s1, yF, prof, n, c = 1) => { for (let e = 0; e < prof.length - 1; e++) iki(k, ag(n, 1, (u, v) => { const s = R(s0, s1, u - .4 * Math.sin(2 * Math.PI * u) / (2 * Math.PI)), [d, dy] = prof[e + v], p = nokta(s, (typeof yF === 'function' ? yF(s) : yF) + dy, d * (s > .9 ? R(1, .45, st(.9, 1, s)) : 1)); if (s < .0005) p.x -= .02; return [p, p.x / 8, .1 + e * .13 + v * .1]; }), c); };
  const kiris = (h, d) => [[0, -h / 2], [d, -h * .34], [d, h * .34], [0, h / 2]];
  const uclu = (k, s0, s1, a, b, h, d, c) => serit(k, s0, s1, a, kiris(h, d), b, c);
  uclu('kusak', 0, 1, kirimY, 44, .42, .19, 1); serit('pirinc', 0, .985, kirimY, [[.19, -.055], [.235, 0], [.19, .055]], 44);
  uclu('kusak', 0, 1, s => .75 + .2 * (sal(s) - 3.85), 34, .20, .10, .85);
  uclu('kusak', 0, 1, s => 3.35 + .55 * (sal(s) - 3.85), 42, .24, .12, 1);
  uclu('kusak', 0, 1, s => sal(s) - .02, 44, .30, .16, 1); serit('pirinc', 0, .985, sal, [[.16, -.06], [.20, -.02], [.16, .04]], 44);
  // küpeşte başlığı: kıçtan başa tek süpüren çizgi
  const L = dz(0, .995, 44), LN = L.length - 1;
  const nk = (d, dy) => ag(LN, 1, (u, v) => { const s = L[Math.round(u * LN)], q = [d[v], dy[v]]; const p = q[0] >= 0 ? nokta(s, kupeste(s), q[0]) : ic(s, kupeste(s), -q[0]); p.y += q[1]; return [p, p.x / 8, .4 + v * .1]; });
  iki('kusak', nk([.02, .14], [-.07, .01])); iki('pirinc', nk([.14, .14], [.01, .13])); iki('kusak', nk([.14, -.30], [.13, .13])); iki('kusak', nk([-.30, -.30], [.13, -.02]));
  serit('kusak', 0, KIC2, s => sal(s) + 1.2, [[.02, -.10], [.13, 0], [.02, .10]], 10);
  serit('vurgu', 0, .985, s => sal(s) - .36, [[.04, -.13], [.09, 0], [.04, .13]], 40);

  // sivri kemerli pencere: kehribar cam, demir pervaz, kemik denizlik
  const kemer = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h * .2); s.lineTo(0, h / 2); s.lineTo(-w / 2, h * .2); s.closePath(); return new THREE.ShapeGeometry(s); };
  const pencere = (p, ya, w, h) => { iki('cam', koy(kemer(w, h).translate(0, 0, .06), p, ya)); const kol = (g, x, y, rz = 0) => iki('demir', koy(g.rotateZ(rz).translate(x, y, .10), p, ya));
    for (const q of [-1, 1]) { kol(new THREE.BoxGeometry(.09, h * .72, .12), q * (w / 2 + .035), -h * .14); kol(new THREE.BoxGeometry(Math.hypot(w / 2, h * .3) + .08, .09, .12), q * w / 4, h * .36, q * -Math.atan2(h * .3, w / 2)); }
    kol(new THREE.BoxGeometry(.04, h * .9, .08), 0, 0); iki('pirinc', koy(new THREE.BoxGeometry(w + .24, .11, .20).translate(0, -h / 2 - .05, .10), p, ya)); };
  const yanda = (s, dy, w, h) => { const y = sal(s) + dy, n = dik(s, y); pencere(nokta(s, y, .05), Math.atan2(n.x, n.z), w, h); };
  for (const s of [.128, .158]) yanda(s, 1.42, .38, .92);
  for (const s of [.215, .262]) yanda(s, .50, .34, .76);
  // köşe taretleri (kıç galerisi): dışa taşan çokgen cumba, sivri kurşun çatı
  { const s = .062, y = sal(s) - .85, p = nokta(s, y + 1, -.12), n = dik(s, y + 1), ya = Math.atan2(n.x, n.z);
    const tor = (k, prof, c = 1) => { let g = new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 4, -Math.PI / 2, Math.PI).toNonIndexed(); g.computeVertexNormals(); g = kutuUV(g.scale(1.5, 1, 1.05)); iki(k, koy(g.translate(0, y, 0), V(p.x, 0, p.z), ya), c); };
    tor('kusak', [[0, -1.0], [.18, -.62], [.70, .05], [.78, .20], [.66, .30], [.66, 1.75], [.82, 1.86], [.82, 2.02]]);
    tor('alt', [[.82, 2.02], [.46, 2.45], [.16, 2.75], [.05, 3.35], [0, 3.4]], .8);
    for (const h of [.14, 1.92]) tor('pirinc', [[.74, h - .05], [.86, h], [.74, h + .05]]);
    for (let i = 0; i < 4; i++) { const a = -Math.PI * .375 + i * Math.PI / 4, r = .66 * Math.cos(Math.PI / 8) + .02; iki('cam', koy(kemer(.34, 1.05).translate(0, 0, r).rotateY(a).scale(1.5, 1, 1.05).translate(0, y + 1.05, 0), V(p.x, 0, p.z), ya)); } }

  // ---- Toplar: tek sıra ağır top; dizilişi borda tasarımına göre ----
  const PORTLAR = borda === 'kanat' ? [-4.95, -3.45, -1.95, 1.85, 3.35, 4.85] : [...Array(7)].map((_, i) => -5.0 + i * 1.58);
  PORTLAR.forEach(x => {
    const y = PORT_Y, s = sBul(x, y), p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    const L = (g, x0, y0, z0) => koy(g.translate(x0, y0, z0), p, ya);
    const sk = g => g.rotateZ(Math.PI / 8);
    iki('koyu', L(sk(new THREE.CircleGeometry(.56, 8)), 0, 0, .05));
    iki('demir', L(sk(new THREE.TorusGeometry(.62, .13, 4, 8)), 0, 0, .10));
    iki('pirinc', L(sk(new THREE.TorusGeometry(.76, .045, 3, 8)), 0, 0, .11));
    for (const q of [-1, 1]) iki('pirinc', L(new THREE.OctahedronGeometry(.075), q * .76, 0, .16));
    const top = kalipParca(KIT.top).scale(1.42, 1.42, 1.05), boy = 2.0 * 1.05, uc_ = Math.min(NAMLU_Z, p.z + 1.2);
    iki('top', koy(top.translate(0, 0, -(boy - (uc_ - p.z))), p, 0));
    uclar.push([p.x, p.y, uc_]);
  });

  // yüzeye oturan yol: [x, y] noktaları gövdeden d kadar dışarıda; normal dışa
  const yuzeyYolu = (nk, d, adet = 10) => { const e = new THREE.CatmullRomCurve3(nk.map(([x, y]) => V(x, y, 0))).getPoints(adet), nrm = [];
    return [e.map(q => { const s = sBul(q.x, q.y), m = dik(s, q.y); m.y = 0; nrm.push(m.normalize()); return nokta(s, q.y, d); }), nrm]; };
  const kemikYol = (nk, d, en, kal, c, adet) => { const [l, m] = yuzeyYolu(nk, d, adet); iki('kemik', bicak(l, (t, j) => m[j], en, kal, { uv: .45 }), c); };
  const omurga = (x0, x1) => { serit('kemik', sBul(x0, sal(.5)), sBul(x1, sal(.5)), s => sal(s) - .02, [[.10, -.17], [.30, -.08], [.30, .08], [.10, .17]], 16, .62);
    for (let x = x0 + .3; x <= x1 - .2; x += .8) { const q = sBul(x, sal(.5)), y = sal(q), m = dik(q, y); iki('kemik', koy(new THREE.OctahedronGeometry(.24).scale(.8, 1.15, .9), nokta(q, y, .28), Math.atan2(m.x, m.z)), .74); } };

  if (borda === 'kaburga') {
    // ---- Dozunda göğüs kafesi: yalnız belde dört kaburga, ortadakiler iri ----
    omurga(-3.7, 3.1);
    [[-2.63, .80], [-1.05, 1.18], [.53, 1.18], [2.11, .80]].forEach(([xm, k]) => {
      const s0 = sBul(xm, 3), tepe = sal(s0) + .1, kx = y => xm + .14 * (y - PORT_Y) - .17 * (y - PORT_Y) ** 2;
      const nk = [[.45, .06], [.95, .34], [1.55, .50], [2.4, .50], [3.2, .44]].map(([y, d]) => [kx(y), y, d]).concat([[kx(tepe), tepe, .42], [kx(tepe) - .16, tepe + .55 * k, .40], [kx(tepe) - .48, tepe + 1.05 * k, .26], [kx(tepe) - .95, tepe + 1.3 * k, .06]]);
      const l = [], m = []; for (const [x, y, d] of nk) { const q = sBul(x, Math.min(y, tepe)), pn = nokta(q, Math.min(y, tepe), d), nn = dik(q, Math.min(y, tepe)); nn.y = 0; pn.y = y; l.push(pn); m.push(nn.normalize()); }
      iki('kemik', bicak(l, (t, j) => m[j], t => ara(t, [[0, .03], [.2, .34], [.55, .38], [.75, .48], [.86, .24], [1, .02]]).valueOf() * (.55 + .45 * k), t => ara(t, [[0, .02], [.2, .17], [.75, .22], [1, .02]]), { uv: .45 }), (px, py) => .36 + .52 * st(.4, 4.4, py));
      iki('pirinc', koy(new THREE.OctahedronGeometry(.11), nokta(sBul(kx(1.55), 1.55), 1.55, .66), 0));
    });
  } else {
    // ---- Ölüm Meleği: ortada taçlı kafatası madalyonu, iki yana süzülen kemik kanatlar ----
    const xm = -.05, ym = 2.75, s0 = sBul(xm, ym), m0 = dik(s0, ym), ya = Math.atan2(m0.x, m0.z), p0 = nokta(s0, ym, .16);
    const M = g => koy(g, p0, ya);
    iki('demir', M(new THREE.CylinderGeometry(1.08, 1.2, .26, 8).rotateY(Math.PI / 8).rotateX(Math.PI / 2)), .9);
    iki('pirinc', M(new THREE.TorusGeometry(1.14, .085, 4, 8).rotateZ(Math.PI / 8).translate(0, 0, .14)));
    iki('vurgu', M(new THREE.CircleGeometry(.86, 8).rotateZ(Math.PI / 8).translate(0, 0, .14)), .8);
    iki('kuru', M(kalipParca(PAL.kurukafa).rotateY(-Math.PI / 2).scale(1.12, 1.12, .8).translate(0, -.04, .56)));
    for (let i = -2; i <= 2; i++) iki('pirinc', M(new THREE.ConeGeometry(.11, i ? (Math.abs(i) > 1 ? .42 : .55) : .78, 4).translate(0, i ? (Math.abs(i) > 1 ? .21 : .27) : .39, 0).rotateZ(-i * .34).translate(Math.sin(i * .34) * .98, Math.cos(i * .34) * .98, .12)));
    for (const y of [-1, 1]) { // y: -1 kıça, +1 başa
      const X = dx => xm + y * dx;
      const blade = (w, k) => t => ara(t, [[0, w * .55], [.3, w], [.7, w * .7], [1, .02]]) * k;
      kemikYol([[X(.75), 3.15], [X(1.7), 3.78], [X(3.1), 3.98], [X(4.5), 3.80], [X(5.9), 3.92]], .30, blade(.52, 1), t => ara(t, [[0, .16], [.6, .14], [1, .02]]), .92, 14);
      kemikYol([[X(1.0), 2.95], [X(2.0), 3.42], [X(3.4), 3.47], [X(4.9), 3.30]], .24, blade(.30, 1), t => ara(t, [[0, .11], [.6, .09], [1, .01]]), .76);
      kemikYol([[X(.85), 2.05], [X(1.08), 1.55], [X(1.10), .95], [X(1.42), .55]], .24, blade(.30, 1), t => ara(t, [[0, .11], [.6, .08], [1, .01]]), .66, 7);
      for (const [dx, h, c] of [[1.9, 1.15, .95], [2.9, 1.0, .88], [3.9, .82, .80], [4.8, .62, .72]])
        kemikYol([[X(dx), 3.88], [X(dx + .45), 3.9 + h * .7], [X(dx + 1.15), 3.9 + h]], .30, blade(.34, 1), t => ara(t, [[0, .10], [.5, .08], [1, .01]]), c, 6);
    }
  }

  // ---- Güverteler ----
  const bomba = w => .08 * (1 - w * w);
  const gv = (s0, s1, yF, n) => ekle('guverte', ag(n, 6, (u, v) => { const s = R(s0, s1, u), y = yF(s), e = Math.max(.02, yariEn(s, y) - .16), w = v * 2 - 1, x = xs(s, y); return [V(x, y + bomba(w), -w * e), x / 6, -w * e / 6]; }), (x, y, z) => { const e = yariEn(sBul(x, y), y); return .60 + .40 * st(0, .7, e - .16 - Math.abs(z)); });
  gv(.004, KIC2, s => sal(s) + 1.6, 14); gv(KIC2, KIC, s => sal(s) + .55, 12); gv(KIC - .02, BAS + .02, s => sal(s) - .95, 26); gv(BAS, .975, s => sal(s) + .05, 12);
  const gY = (x, z = 0) => { let y = 4; for (let i = 0; i < 4; i++) y = guverteY(sBul(x, y)); const e = yariEn(sBul(x, y), y) - .16; return y + bomba(kis(z / e, -1, 1)); };
  // Basamak duvarları: kapı, kehribar pencereler, iki eş merdiven, korkuluk
  const kirik = (s, ust, alt, yon) => {
    const x = xs(s, ust), e = yariEn(s, ust) - .18, h = ust - alt;
    ekle('alt', kutuUV(duzle(pahli(.14, h, e * 2)).translate(x, alt + h / 2, 0)), .85); ekle('kusak', kutuUV(duzle(pahli(.28, .14, e * 2 + .1)).translate(x + yon * .06, ust + .03, 0))); ekle('pirinc', pahli(.30, .05, e * 2 + .12).translate(x + yon * .07, ust + .12, 0));
    if (h > .7) { ekle('koyu', pahli(.05, h - .28, .74).translate(x + yon * .08, alt + (h - .28) / 2, 0)); for (const q of [-.44, .44]) ekle('kusak', pahli(.10, h - .14, .12).translate(x + yon * .09, alt + (h - .14) / 2, q)); for (const q of [-.66, .66]) { iki('demir', pahli(.07, h * .52, .40).translate(x + yon * .08, alt + h * .52, Math.abs(q))); iki('cam', new THREE.PlaneGeometry(.28, h * .42).rotateY(yon * Math.PI / 2).translate(x + yon * .125, alt + h * .52, Math.abs(q))); } }
    for (let i = 0; i <= 8; i++) { const z = R(-e + .1, e - .1, i / 8); if (Math.abs(Math.abs(z) - (e - .55)) < .5) continue; ekle('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(1, 1.05, 1).translate(x, ust + .14, z)); }
    iki('pirinc', pahli(.16, .09, e * .56).translate(x, ust + .72, e * .26));
    const B = Math.max(3, Math.round(h / .24)); for (let i = 0; i < B; i++) iki('guverte', kutuUV(duzle(pahli(.26, .07, .70, .014)).translate(x + yon * (.20 + i * .21), ust - (i + .7) * h / B, e - .55)), .9);
  };
  kirik(KIC2, sal(KIC2) + 1.6, sal(KIC2) + .55, 1); kirik(KIC, sal(KIC) + .55, sal(KIC) - .95, 1); kirik(BAS, sal(BAS) + .05, sal(BAS) - .95, -1);

  // ---- Güverte donanımı ----
  const izgara = (x, w, d) => { const y = gY(x); ekle('koyu', new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y + .05, 0));
    for (const q of [-1, 1]) { ekle('kusak', pahli(w + .32, .22, .16).translate(x, y + .07, q * (d / 2 + .08))); ekle('kusak', pahli(.16, .22, d).translate(x + q * (w / 2 + .08), y + .07, 0)); }
    for (let i = 1; i < 5; i++) ekle('guverte', new THREE.BoxGeometry(.08, .08, d).translate(x - w / 2 + i * w / 5, y + .11, 0), .8); for (let i = 1; i < 7; i++) ekle('guverte', new THREE.BoxGeometry(w, .06, .08).translate(x, y + .13, -d / 2 + i * d / 7), .95); };
  izgara(-.2, 1.5, 1.5); izgara(2.9, 1.3, 1.4);
  { const x = -2.6, y = gY(x); ekle('demir', new THREE.LatheGeometry([[.66, 0], [.66, .12], [.44, .18], [.36, .58], [.42, .82], [.62, .88], [.62, 1.08], [.46, 1.18], [0, 1.24]].map(q => new THREE.Vector2(...q)), 12).translate(x, y, 0));
    for (let i = 0; i < 6; i++) ekle('kusak', new THREE.CylinderGeometry(.04, .055, .9, 6).rotateZ(Math.PI / 2).translate(.98, .98, 0).rotateY(i * Math.PI / 3).translate(x, y, 0)); ekle('pirinc', new THREE.TorusGeometry(.63, .04, 5, 18).rotateX(Math.PI / 2).translate(x, y + .89, 0)); }
  { const x = -4.95, y = gY(x), r = .62; // dümen dolabı
    for (const q of [-.17, .17]) ekle('pirinc', new THREE.TorusGeometry(r, .055, 5, 20).rotateY(Math.PI / 2).translate(x + q, y + .98, 0)); for (let i = 0; i < 8; i++) ekle('kusak', new THREE.CylinderGeometry(.03, .045, 1.7, 6).rotateX(i * Math.PI / 8).translate(x, y + .98, 0)); ekle('demir', new THREE.CylinderGeometry(.13, .13, .62, 10).rotateZ(Math.PI / 2).translate(x, y + .98, 0)); iki('kusak', pahli(.46, .98, .12).translate(x, y + .49, .33)); }
  for (const x of [1.35, 4.35]) { const z = 1.45, y = gY(x, z), r = .14; iki('kusak', pahli(.94, .10, .66).translate(x, y + .05, z)); // gülle piramidi
    for (let k = 0; k < 2; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 2 - k; j++) iki('demir', new THREE.IcosahedronGeometry(r, 0).translate(x + (i - (2 - k) / 2) * r * 2, y + .10 + r + k * r * 1.45, z + (j - (1 - k) / 2) * r * 2)); }
  for (const [x, z] of [[-4.0, 1.55], [-1.35, 1.7], [-7.3, 1.1]]) { const y = gY(x, z), f = [[0, 0], [.27, 0], [.33, .22], [.34, .38], [.33, .54], [.27, .76], [0, .76]].map(q => new THREE.Vector2(...q)); iki('borda', new THREE.LatheGeometry(f, 10).translate(x, y, z), 1.1); for (const h of [.16, .60]) iki('demir', new THREE.TorusGeometry(.315, .024, 4, 12).rotateX(Math.PI / 2).translate(x, y + h, z)); }

  // ---- Kıç: geriye kavisli ayna, üç kat kehribar pencere, taçlı tepe, fenerler ----
  const TEPE = kupeste(0), YB = sal(0) - .85, BOMBE = y => .85 * st(SU, 3.6, y);
  const kicX = (y, z) => xKic(y) - BOMBE(y) * Math.pow(Math.max(0, 1 - Math.min(1, Math.abs(z) / yariEn(0, y)) ** 2), .6); // eliptik: köşesiz yuvarlak kıç
  const W = u => Math.sin((u - .5) * Math.PI);
  ekle('borda', ag(16, 20, (u, v) => { const w = W(u), y = R(SU, TEPE + .7 * (1 - w * w), v), z = w * yariEn(0, y); return [V(kicX(y, z), y, z), z / 8 + .5, y / 8]; }), (x, y) => .55 + .40 * st(SU, 1.8, y));
  ekle('guverte', ag(12, 1, (u, v) => { const w = W(u), y = guverteY(0), z = w * (yariEn(0, y) - .1); return [V(R(kicX(y, z), xKic(y) + .05, v), y, z), z / 6, v * .2]; }), .8);
  const bantK = (k, y, h, d, tac = 0, c = 1) => { const prof = [[0, -h / 2], [d, -h * .3], [d, h * .3], [0, h / 2]]; for (let i = 0; i < 3; i++) ekle(k, ag(14, 1, (u, v) => { const w = W(u), [dx, dy] = prof[i + v], yy = y + tac * (1 - w * w), z = w * (yariEn(0, yy) + .06); return [V(kicX(yy, z) - dx, yy + dy, z), z / 8, .1 + i * .13 + v * .1]; }), c); };
  for (const [y, h] of [[1.55 + .35 * (sal(0) - 3.85), .36], [3.35 + .55 * (sal(0) - 3.85), .24], [sal(0) + .75, .24]]) { bantK('kusak', y, h, .18); bantK('pirinc', y, .07, .24); }
  bantK('kusak', TEPE, .30, .24, .7); bantK('pirinc', TEPE + .16, .08, .32, .7);
  const kicta = (y, z) => V(kicX(y, z), y, z), kicYa = (y, z) => { const e = yariEn(0, y), q = Math.min(.9, (z / e) ** 2); return Math.atan2(-1, 1.2 * BOMBE(y) * z / (e * e) * Math.pow(1 - q, -.4)); };
  // kaptan balkonu: kıçı saran kavisli gezinti, altı içe kıvrık
  { const eb = y => yariEn(0, y) + .04, kn = (w, y, d) => { const z = w * (eb(y) + d * .35), q = kicta(y, w * yariEn(0, y)); return V(q.x - d, y, z); };
    const kes = [[YB - .75, .0], [YB - .38, .18], [YB - .10, .55], [YB, .58], [YB + .06, .58], [YB + .06, .0]];
    for (let i = 0; i < kes.length - 1; i++) ekle(i === 2 || i === 3 ? 'kusak' : 'alt', ag(16, 1, (u, v) => { const w = W(u), [y, d] = kes[i + v]; return [kn(w, y, d), w * .6, v * .2 + i * .1]; }), .9);
    for (const [h, r] of [[.10, .045], [.66, .07]]) for (let i = 0; i < 10; i++) ekle('pirinc', cubuk(kn(W(i / 10), YB + h, .52), kn(W((i + 1) / 10), YB + h, .52), r, r, 4));
    for (let i = 0; i <= 14; i++) { const q = kn(W(i / 14), YB + .36, .52); ekle('kusak', new THREE.CylinderGeometry(.04, .07, .56, 5).translate(q.x, q.y, q.z)); } }
  for (const [y, zler, w, h] of [[YB + .72, [.30, .92], .40, 1.10], [sal(0) + 1.45, [.34, .98], .40, .92]]) {
    for (const z of zler) pencere(kicta(y, z), kicYa(y, z), w, h);
    for (const z of [0, (zler[0] + zler[1]) / 2, zler[1] + (zler[1] - zler[0]) / 2]) { const g = koy(new THREE.BoxGeometry(.12, h * 1.2, .14), kicta(y, z), kicYa(y, z)); z ? iki('kemik', kutuUV(duzle(g), .4), .85) : ekle('kemik', kutuUV(duzle(g), .4), .85); }
  }
  // dümen: kıç bodoslaması boyunca, suya inen kanat ve demir kuşakları
  { const sh = new THREE.Shape(), ys = [SU, .3, 1.2, 2.1, 2.9]; sh.moveTo(xKic(ys[0]) + .12, ys[0]); for (const y of ys.slice(1)) sh.lineTo(xKic(y) + .12, y); for (const [y, en] of [[2.9, .30], [2.1, .46], [1.2, .72], [.3, 1.0], [SU, 1.05]]) sh.lineTo(xKic(y) - en, y);
    ekle('kusak', kutuUV(duzle(new THREE.ExtrudeGeometry(sh, { depth: .20, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }).translate(0, 0, -.10))));
    for (const [y, en] of [[.45, .95], [1.35, .66], [2.25, .42]]) ekle('demir', pahli(en + .2, .11, .32).translate(xKic(y) + .1 - en / 2, y, 0)); }
  // tepe: taçlı kafatası ve iki yana açılan kemik kanatlar
  { const y = TEPE + .55, x = kicX(y, 0) - .05;
    ekle('kusak', new THREE.ExtrudeGeometry(new THREE.Shape([[-1.25, 0], [-.72, .30], [-.44, .92], [0, 1.22], [.44, .92], [.72, .30], [1.25, 0]].map(q => new THREE.Vector2(...q))), { depth: .16, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 1 }).rotateY(-Math.PI / 2).translate(x + .12, y + .08, 0));
    ekle('kuru', kalipParca(PAL.kurukafa).rotateY(Math.PI).scale(.92, .92, .92).translate(x - .16, y + .62, 0));
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; ekle('pirinc', new THREE.ConeGeometry(.09, i === 2 ? .66 : .48, 4).translate(0, i === 2 ? .33 : .24, 0).rotateX(a).translate(x - .08, y + 1.14 + Math.cos(a) * .12, Math.sin(a) * .5)); }
    for (let i = 0; i < 3; i++) { const l = [], g0 = V(x - .05, y + .18 + i * .12, .55 + i * .08); for (let k = 0; k <= 7; k++) { const t = k / 7; l.push(V(g0.x - .25 * t, g0.y + Math.sin(t * 2.1) * (.95 - i * .24) + t * .1, g0.z + t * (1.5 - i * .18))); } iki('kemik', bicak(l, () => V(-1, 0, 0), t => R(.26 - i * .03, .02, t), t => R(.10, .015, t)), .96); } }
  const fener = (p, o) => { for (const a of ['fener_alt', 'fener_ust']) ekle('kit', kalipParca(KIT[a]).rotateX(-Math.PI / 2).scale(o, o, o).translate(p.x, p.y, p.z)); ekle('cam', new THREE.CylinderGeometry(.28 * o, .22 * o, .62 * o, 8, 1, true).translate(p.x, p.y + .33 * o, p.z)); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; ekle('demir', cubuk(V(p.x + Math.cos(a) * .25 * o, p.y, p.z + Math.sin(a) * .25 * o), V(p.x + Math.cos(a) * .30 * o, p.y + .66 * o, p.z + Math.sin(a) * .30 * o), .03 * o, .03 * o, 4)); } };
  { const y = TEPE, z = yariEn(0, y) - .16; for (const q of [-1, 1]) { ekle('demir', cubuk(V(xKic(y) + .1, y, q * z), V(xKic(y) - .42, y + .78, q * (z + .2)), .08, .07, 6)); fener(V(xKic(y) - .42, y + 1.22, q * (z + .2)), 1.30); } }

  // ---- Baş: keskin su yaran, taçlı kadim kafatası ----
  { const l = []; for (let i = 0; i <= 14; i++) { const y = R(SU, sal(1) + .55, i / 14); l.push(V(xBas(y) + .05, y, 0)); }
    ekle('kusak', bicak(l, () => V(1, -.25, 0), () => .40, t => ara(t, [[0, .18], [.4, .42], [.75, .22], [1, .1]])));
    ekle('pirinc', bicak(l.map(p => p.clone().add(V(ara((p.y - SU) / 5, [[0, .2], [.4, .45], [.75, .24], [1, .12]]), -.02, 0))), () => V(1, -.25, 0), () => .13, () => .07)); }
  // baş figürü ayrı tutulur: Blender kalıbı bu parçaların yerine geçer
  const onceki = Object.fromEntries(Object.entries(kova).map(([k, l]) => [k, l.length]));
  const KM = V(xBas(3.7) + 1.85, 3.98, 0), KO = 1.38, donK = .10;
  const kf = g => g.scale(KO, KO, KO).rotateZ(donK).translate(KM.x, KM.y, KM.z), kv = (x, y, z) => V(x, y, z).multiplyScalar(KO).applyAxisAngle(V(0, 0, 1), donK).add(KM);
  // kafatası, dişler ve taç Blender kalıbında (tools/baba-olum/figur.py)
  // iki büyük boynuz: şakaktan geriye süzülüp baş kasarayı kavrar
  { const l = [kv(.10, .42, .84), kv(-.30, .72, 1.20), kv(-.90, .90, 1.34), kv(-1.58, 1.00, 1.34), kv(-2.30, 1.26, 1.26), kv(-2.86, 1.70, 1.22)];
    const e = new THREE.CatmullRomCurve3(l).getPoints(20), g = bicak(e, t => V(0, .5, 1), t => ara(t, [[0, .50], [.25, .42], [.7, .24], [1, .02]]), t => ara(t, [[0, .24], [.3, .19], [1, .015]]), { uv: .6, arka: .9 }); iki('kemik', g, .95);
    for (const [t, r] of [[.10, .27], [.22, .235], [.34, .20]]) { const c = new THREE.CatmullRomCurve3(l), p = c.getPointAt(t), d = c.getTangentAt(t); iki('demir', new THREE.TorusGeometry(r, .04, 4, 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)).translate(p.x, p.y, p.z)); } }
  // zincirler: çeneden bordaya
  const zincir = (a, b, sark) => { const c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(V(0, -sark, 0)), b), n = Math.ceil(c.getLength() / .25); for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = c.getPoint(t), d = c.getTangent(t); iki('demir', new THREE.TorusGeometry(.13, .038, 3, 7).scale(1.35, .85, 1).rotateX(i % 2 ? Math.PI / 2 : 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d)).translate(p.x, p.y, p.z)); } };
  zincir(kv(.20, -1.14, .72), nokta(sBul(6.9, 1.9), 1.9, .22), .75);
  zincir(kv(.62, -1.34, .40), nokta(sBul(8.0, .8), .8, .12), .45);

  // ---- Pruva kolları: bordadan çene altına süzülen iki kavisli kemik ----
  for (const [x0, y0, uc_, sark] of [[5.9, sal(.9) - .3, kv(.45, -.24, .78), -.55], [5.6, 1.5, kv(.35, -1.24, .54), .35]]) {
    const a = nokta(sBul(x0, y0), y0, .30), c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(uc_, .55).add(V(0, sark, .55)), uc_);
    iki('kemik', bicak(c.getPoints(12), () => V(0, .2, 1), t => ara(t, [[0, .06], [.25, .43], [.8, .28], [1, .05]]), t => ara(t, [[0, .04], [.3, .19], [1, .04]]), { uv: .5 }), .78);
  }

  const figur = {};
  for (const k of ['kemik', 'demir']) figur[k] = mergeGeometries((kova[k] || []).splice(onceki[k] || 0), false);
  // göz ışıkları ve taçtaki taşlar palet renginde: yerleri kalıptan gelir
  for (const [x, y, z] of GOZ) ekle('goz', new THREE.OctahedronGeometry(.17, 1).scale(.55, .75, 1.1).translate(x, y, z));
  for (const [x, y, z, r, a] of TAS) { ekle('vurgu', new THREE.OctahedronGeometry(r).scale(.6, 1.2, 1).rotateY(-a).translate(x, y, z)); ekle('pirinc', new THREE.TorusGeometry(r * 1.05, .032, 4, 8).rotateY(Math.PI / 2 - a).scale(1, 1.2, 1).translate(x, y, z)); }

  // ---- Çapalar ----
  { const x = 7.0, y = 3.45, s = sBul(x, y), p = nokta(s, y), n = dik(s, y), ya = Math.atan2(n.x, n.z); iki('kusak', koy(pahli(.26, .26, 1.0), V(p.x + n.x * .25, y, p.z + n.z * .25), ya));
    const u = V(p.x + n.x * .62, y - .2, p.z + n.z * .62), parca = [new THREE.TorusGeometry(.19, .042, 4, 10).translate(0, -.10, 0), pahli(.15, 1.9, .15).translate(0, -1.2, 0), pahli(1.15, .15, .15).translate(0, -.5, 0)];
    const l = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.12 + .76 * i / 10); l.push(V(Math.cos(a) * .86, -1.38 + Math.sin(a) * .86, 0)); } parca.push(bicak(l, () => V(0, 0, 1), () => .17, () => .085, { arka: 1 })); for (const q of [-1, 1]) parca.push(new THREE.ConeGeometry(.2, .46, 4).rotateZ(q * -.45).translate(q * .80, -1.56, 0));
    for (const g of parca) iki('demir', g.scale(.86, .86, .86).rotateY(ya).translate(u.x, u.y, u.z)); }

  // Kasara korkulukları: babalar + pirinç küpeşte
  for (const [a, b, n] of [[0, KIC2 - .03, 6], [BAS + .02, .95, 5]]) { const yk = s => kupeste(s) + .11, l = []; for (let i = 0; i <= n; i++) { const s = R(a + .006, b - .004, i / n), p = ic(s, yk(s), .10); l.push(V(p.x, p.y + .56, p.z)); iki('kit', kalipParca(KIT.baba).rotateX(-Math.PI / 2).scale(1.1, 1.08, 1.1).translate(p.x, p.y, p.z)); } for (let i = 0; i < n; i++) iki('pirinc', cubuk(l[i], l[i + 1], .065, .065, 5)); }

  const geo = {}; for (const [k, l] of Object.entries(kova)) geo[k] = mergeGeometries(l.map(g => { if (k === 'goz') g.deleteAttribute('color'); return g; }), false);
  return { geo, uclar, figur, kafaYeri: { KM: KM.toArray(), KO, donK } };
}

export function babaOlumGovde(palet = 'katran', borda = 'kanat') {
  const { geo, uclar, figur } = kurulu[borda] ||= kur(borda), m = babaMalzeme(palet), grup = new THREE.Group();
  const ekle = (k, g, mat) => { const o = new THREE.Mesh(g, mat); o.name = k; o.castShadow = o.receiveShadow = true; grup.add(o); return o; };
  if (FIGUR) ekle('figur', kalipParca(FIGUR.figur), m.figur);
  else babaOlumKalipHazir().then(F => {
    if (!grup.getObjectByName('figur')) {
      const o = ekle('figur', kalipParca(F.figur), m.figur);
      o.userData.rol = 'govde';
      o.userData.glbPaylasimli = true;
    }
  }).catch(() => {});
  for (const k of Object.keys(geo)) { const o = new THREE.Mesh(geo[k], m[k]); o.name = k; o.castShadow = k !== 'cam' && k !== 'goz'; o.receiveShadow = k !== 'cam' && k !== 'goz' && k !== 'kit' && k !== 'top'; grup.add(o); }
  const { KM } = kurulu[borda].kafaYeri, agiz = [+(KM[0] + 1.6).toFixed(2), +(KM[1] - .9).toFixed(2), 0];
  return { grup, uclar, agiz, olcu: { guverte: x => guverteY(kis(sBul(x, 4), .01, .96)), borda: x => { const s = kis(sBul(x, 4), .004, .97), y = kupeste(s); return { z: yariEn(s, y), y: y + .14 }; } } };
}
export { TABAN };

// Blender kalıbının girdisi (tools/baba-olum/figur_cikar.mjs)
export const babaOlumFigurHam = () => kur("kanat");
export { V, R, st, ara, kis, ag, duzle, ayna, boya, pahli, cubuk, kutuUV, bicak, altinParlat };
