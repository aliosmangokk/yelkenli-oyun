// Köpekbalığı başı: konik burun, açık renk çene altı, beş solungaç ve iki sıra eşit diş; ısırmak üzere olan ağız.
// Modelin kendi ağzı korAgiz.js'te kesilir; bu baş boyundaki kesiği dışarıdan kapatır. Ölçüler gövde uzayında metredir (+x pruva).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hale, ham } from './korAgiz.js';
import { zaferYama } from './kopekZafer.js';
import { buzla } from './kopekBuz.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Duraklar arasında yumuşak geçiş
const egri = (d, u) => { for (let i = 1; i < d.length; i++) if (u <= d[i][0]) { const [a, b] = [d[i - 1], d[i]], t = (u - a[0]) / (b[0] - a[0]), k = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * (k * .5 + t * .5); } return d.at(-1)[1]; };
const geo = (pos, renk) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (renk) g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.computeVertexNormals(); return g; };

// Bir hat boyunca pahlı dikdörtgen kesitli, kesintisiz şerit (altın kenar, küpeşte)
export function serit(noktalar, en, boy, parca = 0, sivri = 0) { // sivri: iki uçta bıçak gibi incelme payı (0..0.5)
  const p = parca ? new THREE.CatmullRomCurve3(noktalar, false, 'centripetal').getPoints(parca) : noktalar, pos = [], Y = new THREE.Vector3(0, 1, 0);
  const pah = .32, K = [[-.5, 0], [-.5, 1 - pah], [-.5 + pah, 1], [.5 - pah, 1], [.5, 1 - pah], [.5, 0]];
  const kes = p.map((m, i) => {
    const t = p[Math.min(p.length - 1, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(), y = new THREE.Vector3().crossVectors(t, Y).normalize(), u = new THREE.Vector3().crossVectors(y, t);
    const v = i / (p.length - 1), k = sivri ? Math.max(.04, Math.min(1, Math.min(v, 1 - v) / sivri)) ** .7 : 1;
    return K.map(([a, b]) => m.clone().addScaledVector(y, a * en * k).addScaledVector(u, b * boy * k));
  });
  const idx = [], N = K.length, koy = v => pos.push(v.x, v.y, v.z) / 3 - 1;
  // Boyuna pürüzsüz, pahlarda keskin: her yüz kendi köşelerini taşır
  for (let j = 0; j < N; j++) kes.forEach((k, i) => { const a = koy(k[j]), b = koy(k[(j + 1) % N]); if (i) idx.push(a - 2, b - 2, a, b - 2, b, a); });
  for (const [k, ters] of [[kes[0], 1], [kes.at(-1), 0]]) { const o = k.map(koy); for (let j = 1; j < N - 1; j++) ters ? idx.push(o[0], o[j + 1], o[j]) : idx.push(o[0], o[j], o[j + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Dövme çelik: ince fırça izleri, levha derzleri ve perçinler (yatay: boy, dikey: sırttan kenara)
const celikDoku = () => {
  const W = 1024, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  let t = 7; const rs = () => (t = (t * 16807) % 2147483647) / 2147483647;
  g.fillStyle = 'rgb(196,196,196)'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 240; i++) { const x = rs() * W, y = rs() * H, q = 20 + rs() * 60, l = g.createRadialGradient(x, y, 0, x, y, q), k = rs() > .5 ? 255 : 60; l.addColorStop(0, `rgba(${k},${k},${k},.10)`); l.addColorStop(1, `rgba(${k},${k},${k},0)`); g.fillStyle = l; g.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 900; i++) { const x = rs() * W, y = rs() * H, k = rs() > .45 ? 255 : 40; g.strokeStyle = `rgba(${k},${k},${k},${.05 + rs() * .13})`; g.lineWidth = .6 + rs(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18 + rs() * 70, y + (rs() - .5) * 9); g.stroke(); }
  for (const x of [.30, .60, .83]) {
    const d = (dx, renk, en) => { g.strokeStyle = renk; g.lineWidth = en; g.beginPath(); g.moveTo(x * W + dx, 0); g.lineTo(x * W + dx - 34, H / 3); g.lineTo(x * W + dx + 8, H); g.stroke(); };
    d(0, 'rgb(34,30,28)', 7); d(6, 'rgba(255,250,240,.75)', 3);
    for (let y = 22; y < H; y += 42) { const px = x * W - 20 - 34 * (y < H / 3 ? y / (H / 3) : 1 - (y - H / 3) / (H * 2 / 3)); g.fillStyle = 'rgb(58,52,48)'; g.beginPath(); g.ellipse(px, y, 7, 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgb(250,244,232)'; g.beginPath(); g.ellipse(px - 1, y - 1.5, 4, 3.4, 0, 0, 7); g.fill(); }
  }
  const d = new THREE.CanvasTexture(c); d.anisotropy = 8; return d;
};


// Beş baş biçimi. Hepsi boyunda aynı bileziğe (x 9.5, yarı en 3.2) oturur; ilerisi kendine özgüdür.
// en(u): yarı genişlik, tepe/dudak: [u, y], ust/alt: çene yayı [x başı, x ucu, yarı en, y durakları], goz: [boyuna kayma, kat], dis: [üst adet, boy ön, boy köşe, alt adet, boy ön, boy köşe, kalınlık]
const BASLAR = {
  1: { xu: 16.2, en: u => 3.2 * (1 - u ** 1.62) ** .80, tepe: [[0, 3.5], [.3, 3.98], [.6, 3.74], [.85, 3.32], [1, 3.02]], dudak: [[0, 1.4], [.14, 1.5], [.45, 2.1], [.8, 2.52], [1, 2.8]],
    ust: [10.1, 14.95, 2.94, [[0, 1.42], [.4, 1.95], [.8, 2.34], [1, 2.46]]], kenar: [14.62, 3.18, [[0, 1.38], [.25, 1.05], [.6, .62], [1, .58]]], alt: [10.25, 14.46, 2.72, [[0, 1.12], [.5, .66], [1, .62]]], derin: 3.0, dis: [19, 1.06, .62, 18, .92, .52, .5] },
  // Çekiç Baş: basık gövde; gözler yana uzanan kanadın uçlarındadır
  2: { xu: 14.9, en: u => 3.2 * (1 - u ** 2.6) ** .62 * (1 - .10 * u), tepe: [[0, 3.5], [.3, 3.72], [.6, 3.62], [.85, 3.5], [1, 3.35]], dudak: [[0, 1.4], [.14, 1.5], [.45, 2.1], [.8, 2.45], [1, 2.6]],
    ust: [10.1, 14.75, 2.86, [[0, 1.42], [.4, 1.95], [.8, 2.30], [1, 2.38]]], kenar: [15.1, 3.18, [[0, 1.38], [.25, 1.05], [.6, .56], [1, .50]]], alt: [10.25, 14.95, 2.76, [[0, 1.12], [.5, .60], [1, .54]]], derin: 2.9, dis: [19, 1.05, .62, 18, .95, .52, .5], cekic: true },
  // Megalodon: küt burun, taşkın şakak, ardına kadar açık çene, az sayıda dev diş
  3: { xu: 16.1, en: u => 3.2 * (1 - u ** 2.5) ** .66 * (1 + .17 * Math.sin(Math.PI * Math.min(1, u * 1.25))), tepe: [[0, 3.5], [.25, 4.35], [.55, 4.45], [.85, 4.05], [1, 3.6]], dudak: [[0, 1.4], [.14, 1.7], [.45, 2.65], [.8, 3.05], [1, 3.2]],
    ust: [10.1, 15.1, 3.28, [[0, 1.45], [.4, 2.45], [.8, 2.90], [1, 2.98]]], kenar: [15.5, 3.45, [[0, 1.38], [.25, .85], [.6, .18], [1, .22]]], alt: [10.25, 15.3, 3.12, [[0, 1.1], [.5, .22], [1, .26]]], derin: 2.9, dis: [13, 1.95, 1.0, 12, 1.55, .85, .5], et: .34, yara: true },
  // Zıpkın Burun (mako): uzun ve ince; sık, iğne gibi dişler
  4: { xu: 18.6, en: u => 3.2 * (1 - u ** 1.12) ** .92 + .02, tepe: [[0, 3.5], [.22, 3.85], [.5, 3.45], [.8, 3.05], [1, 2.85]], dudak: [[0, 1.4], [.14, 1.6], [.45, 2.15], [.8, 2.55], [1, 2.75]],
    ust: [10.1, 15.9, 2.62, [[0, 1.45], [.4, 1.98], [.8, 2.28], [1, 2.36]], 1.6, .8], kenar: [15.6, 3.18, [[0, 1.38], [.25, 1.05], [.6, .70], [1, .72]], 1.5, .74], alt: [10.25, 15.4, 2.70, [[0, 1.12], [.5, .76], [1, .78]], 1.5, .76], derin: 2.7, dis: [27, 1.10, .60, 25, .95, .50, .36] },
  // Buz Kralı: buzdan yontulmuş köşeli baş, ensede buz kristali taç
  5: { xu: 16.0, en: u => 3.2 * (1 - u ** 1.9) ** .76 * (1 + .05 * Math.sin(Math.PI * u)), tepe: [[0, 3.5], [.3, 4.10], [.6, 3.95], [.85, 3.50], [1, 3.10]], dudak: [[0, 1.4], [.14, 1.5], [.45, 2.15], [.8, 2.60], [1, 2.85]],
    ust: [10.1, 14.9, 2.96, [[0, 1.42], [.4, 2.0], [.8, 2.42], [1, 2.52]]], kenar: [14.7, 3.18, [[0, 1.38], [.25, 1.0], [.6, .52], [1, .48]]], alt: [10.25, 14.5, 2.76, [[0, 1.1], [.5, .56], [1, .52]]], derin: 3.0, dis: [17, 1.22, .70, 16, 1.05, .58, .5], kristal: true }
};
const X0 = 9.5;
// Üst kafa yüzeyi: u 0 boyun → 1 burun ucu, a 0 tepe çizgisi → 1 dudak
const yuzey = S => (u, a) => {
  const yl = egri(S.dudak, u), yt = yl + (egri(S.tepe, u) - yl) * Math.sqrt(Math.max(0, 1 - u ** 7)), q = a * Math.PI / 2, n = 2 / (2.7 - .55 * u);
  return V(X0 + (S.xu - X0) * u, yl + (yt - yl) * Math.cos(q) ** n, S.en(u) * Math.sin(q) ** n);
};
// Çene yayları (kuş bakışı U): v 0 menteşe → 1 ön orta
const yay = (x0, x1, z0, y, p = 2.3, q = .6) => v => V(x0 + (x1 - x0) * v, egri(y, v), z0 * (1 - v ** p) ** q);
const sik = s => 1 - (1 - s) ** 2; // uca doğru sıklaşan örnekleme

// Bir yay üzerinde baştan başa eşit aralıklı, simetrik ve dik dişler: geniş tabanlı düz üçgen (büyük beyaz dişi)
function disler(yayi, adet, yon, boyOn, boyKose, kok, taban = .5) {
  const yarim = Array.from({ length: 121 }, (_, i) => yayi(sik(i / 120))), P = [...yarim.map(p => V(p.x, p.y, p.z)), ...yarim.slice(0, -1).reverse().map(p => V(p.x, p.y, -p.z))];
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
  const top = L.at(-1), al = l => { let i = 1; while (i < L.length - 1 && L[i] < l) i++; return P[i - 1].clone().lerp(P[i], (l - L[i - 1]) / (L[i] - L[i - 1])); };
  const pos = [], renk = [], idx = [], NT = 7, K = [[-1, 0], [-.45, .5], [0, .62], [.45, .5], [1, 0], [.45, -.32], [0, -.4], [-.45, -.32]], bosluk = .25, ara = (top - 2 * bosluk) / adet;
  for (let d = 0; d < adet; d++) {
    const l = bosluk + ara * (d + .5), m = al(l), t = al(l + .05).sub(al(l - .05)).setY(0).normalize(), dis = V(t.z, 0, -t.x); if (dis.z * m.z + dis.x * (m.x - 11.5) < 0) dis.negate();
    const k = 1 - Math.abs(l / top - .5) * 2, boy = boyKose + (boyOn - boyKose) * Math.min(1, k * 1.7), w0 = ara * taban, bas = pos.length / 3;
    for (let i = 0; i <= NT; i++) { const h = i / NT, w = w0 * (1 - h) ** .86, kal = w0 * .62 * (1 - h) ** .7, c = h < .16 ? [.34, .42, .50] : h < .4 ? [.78, .86, .92] : [.95, .99, 1];
      for (const [p, q] of K) { const e = .10 * Math.sin(h * Math.PI * .5); pos.push(m.x + t.x * p * w + dis.x * (q * kal + e), m.y + yon * (boy * h - kok), m.z + t.z * p * w + dis.z * (q * kal + e)); const g = q < 0 ? .7 : 1; renk.push(c[0] * g, c[1] * g, c[2] * g); } }
    for (let i = 0; i < NT; i++) for (let j = 0; j < 8; j++) { const a = bas + i * 8 + j, b = bas + i * 8 + (j + 1) % 8; idx.push(a, b, a + 8, b, b + 8, a + 8); }
  }
  const g = geo(pos, renk); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const izgara = (nu, nv, f, renkF, uvF) => { // iki yana aynalı yüzey
  const pos = [], renk = [], uv = [], idx = [];
  for (const s of [1, -1]) { const bas = pos.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = f(i / nu, j / nv); pos.push(p.x, p.y, p.z * s); renk.push(...renkF(i / nu, j / nv)); uv.push(...(uvF ? uvF(i / nu, j / nv) : [0, 0])); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = bas + i * (nv + 1) + j, b = a + nv + 1; s > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // Tepe çizgisindeki iki yarının dikişi görünmesin
  const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < 1e-4) { const x = n.getX(i), y = n.getY(i), l = Math.hypot(x, y) || 1; n.setXYZ(i, x / l, y / l, 0); }
  return g;
};

// Çekiç kanadı: ortada kalın, uca doğru incelip geriye süpürülen tek parça kanat; uçlarda buz gözler
function cekicKur(ekle, grup, isikGrup, celik, altin, korMat, haleler, ton) {
  const YE = 5.3, orta = t => V(13.55 - 1.05 * t ** 2, 3.42 + .10 * t, YE * t), boy = t => (1.55 - .30 * t + .16 * Math.sin(t * 9) * (1 - t)) * Math.sqrt(1 - Math.max(0, (t - .86) / .14) ** 2 * .75), kal = t => .92 - .34 * t;
  const nokta = (t, q) => { const m = orta(t), k = t > .999 ? .02 : 1, c = Math.cos(q), s = Math.sin(q); return V(m.x + c * boy(t) * k, m.y + Math.sign(s) * Math.abs(s) ** .85 * kal(t) * k * (s < 0 ? .7 : 1), m.z); };
  ekle(grup, izgara(40, 28, (s, t) => nokta(s, t * Math.PI * 2), (s, t) => ton(t > .5 ? .55 : 0), (s, t) => [s, t]), celik);
  const N = 40, hat = [];
  for (const s of [1, -1]) hat.push(serit(Array.from({ length: N + 1 }, (_, i) => { const t = .04 + .90 * i / N, p = nokta(t, .62); return V(p.x, p.y, p.z * s); }), .20, .13, 0, .12));
  ekle(grup, mergeGeometries(hat), altin);
  const goz = [], gozR = [], cep = [];
  for (const s of [1, -1]) {
    const elips = (hedef, rk, g, b, d, ic, ds) => { const O = [.885, .62], n = 24, P = k => { const q = k / n * Math.PI * 2, p = nokta(O[0] + Math.cos(q) * g, O[1] + Math.sin(q) * b); return p.add(V(.35, .9, .25).normalize().multiplyScalar(d)); }, m = nokta(...O).add(V(.35, .9, .25).normalize().multiplyScalar(d)); for (let k = 0; k < n; k++) for (const [v, r] of [[m, ic], [P(k), ds], [P(k + 1), ds]]) { hedef.push(v.x, v.y, v.z * s); rk?.push(...r); } };
    elips(cep, null, .100, .74, .05); elips(goz, gozR, .074, .56, .09, [.70, .97, 1], [.05, .50, .95]);
    const p = nokta(.885, .62), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale, color: ham(.10, .55, 1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    h.position.set(p.x, p.y + .3, p.z * s); h.scale.setScalar(2.8); h.renderOrder = 6; isikGrup.add(h); haleler.push(h);
  }
  ekle(grup, geo(cep), new THREE.MeshBasicMaterial({ color: ham(.006, .009, .014), side: THREE.DoubleSide }), false);
  ekle(isikGrup, geo(goz, gozR), korMat, false);
}
// Megalodon savaş izleri: sırtta üç paralel pençe yarası, içinden buz ışığı sızar
function yaraKur(ekle, grup, isikGrup, korMat, n) {
  const koyu = [], isik = [], R = [];
  for (let i = 0; i < 3; i++) { const u0 = .14 + i * .075, A = t => [u0 + .30 * t, -.34 + .46 * t + i * .015], M = 18;
    const al = (t, k, w, d) => { const [u, q] = A(t), g = w * Math.sin(Math.PI * t) ** .6 * k, p = n(u + g, Math.abs(q), d); if (q < 0) p.z *= -1; return p; };
    for (let j = 0; j < M; j++) for (const [hedef, w, d] of [[koyu, .020, .03], [isik, .009, .055]]) { const [a, b, c, e] = [al(j / M, -1, w, d), al(j / M, 1, w, d), al((j + 1) / M, -1, w, d), al((j + 1) / M, 1, w, d)]; for (const v of [a, b, c, b, e, c]) { hedef.push(v.x, v.y, v.z); if (hedef === isik) R.push(.12, .66, 1); } } }
  ekle(grup, geo(koyu), new THREE.MeshBasicMaterial({ color: ham(.005, .008, .012), side: THREE.DoubleSide }), false);
  ekle(isikGrup, geo(isik, R), korMat, false);
}
// Buz tacı: enseden alına doğru küçülen, simetrik altıgen kristaller
function kristalKur(ekle, grup, ustNokta) {
  const G = [], koy = (u, a, boy, r, egim, yan, s) => {
    const p = ustNokta(u, a), yon = V(-egim, 1, yan * s).normalize(), pos = [], renk = [], idx = [], K = 6;
    const taban = V(p.x, p.y - .3, p.z * s), x = V(1, 0, 0).cross(yon).normalize(), y = yon.clone().cross(x);
    for (const [h, w, c] of [[0, .85, [.02, .16, .42]], [.62, 1, [.12, .55, .92]], [1, 0, [.80, .97, 1]]]) for (let k = 0; k < K; k++) { const q = k / K * Math.PI * 2, v = taban.clone().addScaledVector(yon, h * (boy + .3)).addScaledVector(x, Math.cos(q) * r * w).addScaledVector(y, Math.sin(q) * r * w); pos.push(v.x, v.y, v.z); renk.push(...c); }
    for (let h = 0; h < 2; h++) for (let k = 0; k < K; k++) { const a0 = h * K + k, b0 = h * K + (k + 1) % K; idx.push(a0, b0, a0 + K, b0, b0 + K, a0 + K); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(idx); G.push(g.toNonIndexed());
  };
  koy(.17, 0, 2.5, .42, .62, 0, 1); koy(.33, 0, 1.7, .34, .62, 0, 1); koy(.47, 0, 1.05, .26, .62, 0, 1);
  for (const s of [1, -1]) { koy(.09, .30, 2.2, .36, .66, .30, s); koy(.21, .30, 1.45, .28, .66, .30, s); koy(.06, .52, 1.5, .28, .70, .60, s); }
  const g = mergeGeometries(G); g.computeVertexNormals();
  ekle(grup, g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .12, metalness: .05, emissive: ham(.02, .10, .18), side: THREE.DoubleSide }));
}

export function kopekBasTak(gemi, a, uZafer, no = 1) {
  const S = BASLAR[no] || BASLAR[1], ustNokta = yuzey(S), ustYay = yay(...S.ust), altKenar = yay(X0, ...S.kenar), altYay = yay(...S.alt), [ua, ub, uc, aa, ab, ac, taban] = S.dis;
  const grup = new THREE.Group(), isikGrup = new THREE.Group();
  const ekle = (g, geom, mat, golge = true) => { const m = new THREE.Mesh(geom, mat); m.castShadow = m.receiveShadow = golge; g.add(m); return m; };
  const ton = t => [.55 + 1.35 * t, .60 + 1.75 * t, .68 + 2.1 * t], gec = (x, p, q) => { const t = Math.max(0, Math.min(1, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  // Köpekbalığı gölgelemesi: sırt koyu, yanak ve çene altı açık; sınır keskin bir dalga çizgisidir
  const ustG = izgara(S.kristal ? 13 : 44, S.kristal ? 9 : 26, (s, t) => ustNokta(sik(s) * .9995, t), (s, t) => ton(gec(t - .05 * Math.sin(sik(s) * 11), .66, .74)), (s, t) => [sik(s), 1 - t]);
  const altG = izgara(S.kristal ? 12 : 36, S.kristal ? 6 : 18, (s, t) => { const v = sik(s) * .9995, p = altKenar(v), q = t * Math.PI / 2, d = (S.derin - (S.derin - 1) * v) * Math.sqrt(1 - v ** 5); return V(p.x, p.y - d * Math.sin(q), p.z * Math.cos(q) ** .78); }, (s, t) => ton(1 - .25 * t), (s, t) => [sik(s), t]);
  const celik = new THREE.MeshStandardMaterial({ color: ham(.2, .2, .2), map: celikDoku(), vertexColors: true, roughness: S.kristal ? .62 : .36, metalness: .25, flatShading: !!S.kristal, side: THREE.DoubleSide });
  ekle(grup, mergeGeometries([ustG, altG]), celik);

  // Ağız içi: damak ve diş etleri gece mavisi, boğaz buz ışığı
  const damak = izgara(30, 8, (s, t) => { const p = ustNokta(sik(s) * .995, 1); return V(p.x, p.y + .02 + .5 * (1 - sik(s) ** 3) * Math.sin(t * Math.PI / 2), p.z * .985 * (1 - t)); }, () => [.006, .016, .032]);
  const etler = [ustYay, altYay].map(y => { const l = Array.from({ length: 40 }, (_, i) => y(sik(i / 39))), c = new THREE.CatmullRomCurve3([...l, ...l.slice(0, -1).reverse().map(p => V(p.x, p.y, -p.z))]); const g = new THREE.TubeGeometry(c, 110, S.et || .21, 8, false); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [.022, .085, .19]).flat(), 3)); return g; });
  ekle(grup, mergeGeometries([damak, ...etler]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: 0, side: THREE.DoubleSide }));
  const korMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  ekle(isikGrup, izgara(26, 10, (s, t) => { const p = altKenar(sik(s) * .97); return V(p.x - .12, p.y - .16 - .22 * Math.sin(t * Math.PI / 2), p.z * .93 * (1 - t)); },
    (s, t) => { const k = gec(t, .05, .8) * (1 - .55 * gec(s, .45, 1)); return [.01 + .50 * k ** 3, .07 + .82 * k * k, .24 + .76 * k]; }), korMat, false);
  // Ağzın orta perdesi: dişlerin arkasında karşıdaki deniz değil, geriye doğru aydınlanan boğaz görünür
  const perde = izgara(24, 8, (s, t) => { const x = X0 + s * (S.kenar[0] - X0) * .93, u = (x - X0) / (S.xu - X0), alt = altKenar(s * .93).y - .36, ust = ustNokta(u, 1).y + .48 * (1 - u ** 3); return V(x, alt + (ust - alt) * t, 0); },
    (s, t) => { const k = (.42 + .58 * (1 - gec(s, .05, .85))) * Math.sin(Math.PI * Math.min(1, t + .12)); return [.006 + .10 * k * k, .022 + .42 * k, .065 + .72 * k]; });
  ekle(isikGrup, perde, korMat, false);
  const disMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: 0, emissive: ham(.08, .10, .115), side: THREE.DoubleSide });
  ekle(grup, mergeGeometries([disler(ustYay, ua, -1, ub, uc, -.04, taban), disler(altYay, aa, 1, ab, ac, -.04, taban)]), disMat);

  // Altın: boyun bileziği, dudak çizgisi, kaş bıçağı ve kesintisiz küpeşte
  const altin = zaferYama(new THREE.MeshStandardMaterial({ color: ham(.92, .71, .33), roughness: .32, metalness: .2, side: THREE.DoubleSide }), uZafer, 'altin', 1.7);
  const ayna = (l, s) => l.map(p => V(p.x, p.y, p.z * s)), hat = [], dis = (p, d) => { const m = V(p.x, 2.2, 0), y = p.clone().sub(m).setX(0).normalize(); return p.clone().addScaledVector(y, d); };
  const N = 48, dizi = f => Array.from({ length: N + 1 }, (_, i) => f(i / N));
  for (const s of [1, -1]) {
    hat.push(serit(ayna(dizi(t => dis(ustNokta(.004, t * .99), 0)), s), .17, .13));
    if (!S.cekic) hat.push(serit(ayna(dizi(t => dis(ustNokta(.30 + .36 * t, .555 - .20 * t - .035 * Math.sin(t * Math.PI)), -.02)), s), .24, .20, 0, .36));
    hat.push(serit(ayna(a.kupeste.map(p => V(...p)), s), .22, .15, 110));
  }
  ekle(grup, mergeGeometries(hat), altin);

  // Gözler kaşın altında, buruna doğru çekik; solungaçlar boyunda; burun delikleri uçta
  const koyu = [], kor = [], korR = [];
  const yama = (kenar, orta, d, s, hedef, rk, ic, dsr) => { const O = dis(ustNokta(...orta), d); for (let i = 0; i < kenar.length; i++) { const P = dis(ustNokta(...kenar[i]), d), Q = dis(ustNokta(...kenar[(i + 1) % kenar.length]), d); for (const [v, r] of [[O, ic], [P, dsr], [Q, dsr]]) { hedef.push(v.x, v.y, v.z * s); rk?.push(...r); } } };
  const goz = b => { const l = [], A = [.335 - .012 * b, .655 + .012 * b], B = [.575 + .022 * b, .455 - .010 * b], n = 16;
    for (let i = 0; i <= n; i++) { const t = i / n; l.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - .022 * Math.sin(Math.PI * t) * (1 + b)]); }
    for (let i = n - 1; i > 0; i--) { const t = i / n; l.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + .105 * Math.sin(Math.PI * t ** .85) * (1 + .28 * b)]); } return l; };
  const seritYama = (u, a0, a1, kal, egim, d, s, hedef, rk, ic, dsr) => { const n = 14, al = (t, k) => dis(ustNokta(Math.max(.002, u + egim * Math.sin(t * Math.PI) + k * kal * Math.sin(Math.PI * Math.min(1, .06 + t * .94)) ** .5), a0 + (a1 - a0) * t), d);
    for (let i = 0; i < n; i++) { const [p, q, r, w] = [al(i / n, -1), al(i / n, 1), al((i + 1) / n, -1), al((i + 1) / n, 1)]; for (const [v, c] of [[p, dsr], [q, ic], [r, dsr], [q, ic], [w, ic], [r, dsr]]) { hedef.push(v.x, v.y, v.z * s); rk?.push(...c); } } };
  for (const s of [1, -1]) {
    if (!S.cekic) yama(goz(1), [.455, .575], .04, s, koyu); if (!S.cekic) yama(goz(0), [.46, .575], .065, s, kor, korR, [1, .62, .14], [1, .32, .02]); if (!S.cekic) yama(goz(-1), [.46, .570], .09, s, kor, korR, [1, .97, .74], [1, .64, .16]);
    for (let i = 0; i < 5; i++) { const u = .050 + i * .038, k = Math.abs(i - 2) * .03; seritYama(u, .42 + k, .86 - k, .0105, -.018, .03, s, koyu); seritYama(u, .45 + k, .83 - k, .0048, -.018, .05, s, kor, korR, [1, .56, .10], [1, .28, .02]); }
    seritYama(.86, .50, .74, .012, .012, .025, s, koyu);
  }
  ekle(grup, geo(koyu), new THREE.MeshBasicMaterial({ color: ham(.010, .009, .009), side: THREE.DoubleSide }), false);
  ekle(isikGrup, geo(kor, korR), korMat, false);
  const haleler = [];
  if (!S.cekic) for (const s of [1, -1]) {
    const p = dis(ustNokta(.46, .57), .25), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale, color: ham(1, .36, .04), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    h.position.set(p.x, p.y, p.z * s); h.scale.setScalar(2.4); h.renderOrder = 6; isikGrup.add(h); haleler.push(h);
  }
  if (S.cekic) cekicKur(ekle, grup, isikGrup, celik, altin, korMat, haleler, ton);
  if (S.yara) yaraKur(ekle, grup, isikGrup, korMat, (u, a, d) => dis(ustNokta(u, a), d));
  if (S.kristal) kristalKur(ekle, grup, ustNokta);
  buzla(grup); buzla(isikGrup);
  gemi.govde.add(grup, isikGrup);
  return {
    tac: !!S.kristal, // buz tacı sırt yüzgecinin yerini alır
    sok() { for (const g of [grup, isikGrup]) { gemi.govde.remove(g); g.traverse(o => { o.geometry?.dispose?.(); }); } },
    renk(m) { celik.color.setRGB(...(m || [.2, .2, .2])); },
    sec(acik, isik) { grup.visible = acik; isikGrup.visible = acik && isik; },
    guncelle(k) { korMat.color.setScalar(.9 + .12 * k); for (const h of haleler) h.material.opacity = .42 * k; }
  };
}
