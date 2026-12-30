// NPC AİLE GEMİLERİ: ilk üç geminin gövde kurucusunu ve işlenmiş dokularını paylaşır; ek model ya da doku dosyası inmez.
// Aile kimliği silüet (ölçü + arma) ve bütün yelkeni kaplayan işlemeden gelir.
import * as THREE from 'three';
import './gemi.js'; // önce yüklenir: gemi.js ↔ buyukFirkateyn.js ↔ ilkUcGemi.js döngüsü yalnız bu sırayla kurulur
import { ilkUcGemi, ILK_UC } from './ilkUcGemi.js';
import { yuzIsigiEkle } from './celikRuzgarArma.js';
import { flamaDalga } from './buyukFirkateynArma.js';
import { aileYelkenResmi, LATIN } from './npcAileYelken.js';
import { yelkenleriBirlestir } from './birlestir.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Dolgun kare yelken: seren altından şişer, eteği derin oyuk; köşeler aşağıda kalır, altından güverte ve gök görünür
// yan: yan kenarın dışa (+) ya da içe (-) kavisi
function genisYelken(ust, alt, boy, derin, etek, yan = -.06) {
  const NU = 22, NV = 13, P = [], U = [], C = [], I = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = i / NU * 2 - 1, k = Math.abs(u), en = (ust + (alt - ust) * Math.pow(v, .85)) * (1 + yan * Math.sin(Math.PI * v));
    const karin = v < .6 ? Math.sin(v / .6 * Math.PI / 2) : 1 - .50 * Math.pow((v - .6) / .4, 1.7), enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.4)), .8);
    P.push(derin * karin * (.20 + .80 * enine) + Math.cos(u * Math.PI * 7) * .06 * Math.pow(1 - v, 3), -v * boy + Math.pow(v, 2.6) * (1 - Math.pow(k, 1.8)) * boy * etek, u * en / 2); U.push(1 - i / NU, 1 - v);
    const g = (.74 + .26 * Math.min(1, v * 4.5)) * (1 - .14 * Math.pow(k, 5)); C.push(g, g, g);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, c = a + NU + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const kat = (t, boy, ust, alt, derin, r = .17) => ({ t, boy, ust, alt, derin, r, iskota: true });

// Ailenin ortak tonu: fiyort köyünün koyu meşesi, çam yeşili küpeşte kuşağı, oksit bronz top ağzı
const RENK = { govde: '#4d4136', karina: '#1a1c1b', guverte: '#675b4c', kusak: 0x2b2621, demir: 0x8d9c98, ic: 0x443a30, kapak: 0x4c4237, basamak: 0x6d6151, direk: 0x54493d, altin: 0x8b9a94, halka: 0x9fb3aa, cati: '#2b4743' };
const CAM_YESILI = '#2c4a45';
// Ortak hat: savaş gemisi yandan okunur. Kıçta basamaklı yüksek kasara, alçak orta güverte, yükselen baş, öne uzanan gaga.
// Hat keskindir (ilkUcGemi `keskin`), nizam Paladin'inki: yanlar paralel, orta genişlemez, güverte ve kuşaklar düz, kıç yukarı ve suya doğru yumuşakça incelir
const HAT = { keskin: true, kicDar: .13, kicKavis: .40, kicYatik: .17, tasma: .57, devrik: .20, basTop: 0, gulle: [], nervur: [] };
// Ailenin verdiği eğimler keskin hatta oranlanır: güverte hattı düzleşir, pruva dikleşir; aileler arası fark korunur
const EGIM = { basKalkis: .42, kicKalkis: .12, pruvaYatik: .50, en: .75 }, duzle = o => ({ ...o, ...Object.fromEntries(Object.entries(EGIM).map(([k, c]) => [k, o[k] * c])) });
const boyali = (o, kusak) => ({ ...RENK, ...o, bantlar: [{ a: .86, b: 1.9, renk: kusak, duz: true }, ...(o.alt ? [{ a: .24, b: .36, renk: o.alt }] : [])] });
// Üç gövde sınıfı aynı hattı paylaşır; harita ruhu renkten, yelken biçiminden ve gövde ekinden gelir
const DIREK = .93; // gövde kısaldı: direk de onunla alçalır, yelken boyu korunur
const sinif = (temel, o, gaga) => ({ ...duzle({ ...temel, ...o }), top: { ...temel.top, ...o.top, cik: -.34 }, arma: undefined, ekGovde: h => { if (o.gaga !== 0) EK.gaga(o.gaga || gaga, o.gagaKalk)(h); o.ekGovde?.(h); } });
const INCE = o => sinif({ ...ILK_UC.korvet, ...HAT, dokuOlcek: .5, xk: -7.9, xb: 8.7, en: 2.58, yuk: 2.6, basKalkis: 1.6, kicKalkis: 1.5, pruvaYatik: 3.7, dolgun: .62, kasara: { s: .34, h: 1.9 }, basKasara: { s: .80, h: .6 },
  renk: boyali({}, CAM_YESILI), top: { ...ILK_UC.korvet.top, x0: -1.7, x1: 2.1, olcek: .84, kundak: false }, kusaklar: [{ f: .86, h: .2, d: .15 }, { f: .24, h: .16, d: .1 }], pencere: [{ n: 3, ara: .82, y: 1.25, h: .72, w: .5 }],
  izgara: [[-.6, 1.3, 1.3], [3.0, 1.2, 1.1]], irgat: 4.9, yukler: [], fener: [-.5, .5], kamara: { x0: -5.6, x1: -3.8, en: .9, duvar: .45, kaburga: 2 }, dumen: .24, kicIc: { sade: true } }, o, 4.0);
const AGIR = o => sinif({ ...ILK_UC.kalyon, ...HAT, dokuOlcek: .5, xk: -8.9, xb: 9.5, en: 3.0, yuk: 3.2, basKalkis: 1.7, kicKalkis: 1.6, pruvaYatik: 4.2, dolgun: .63, kosk: {}, kasara: { s: .38, h: 1.8, ust: { s: .19, h: 1.7 } }, basKasara: { s: .79, h: .95 }, pencere: [{ n: 4, ara: .84, y: 1.3, h: .8, w: .52 }, { n: 4, ara: .84, y: 2.95, h: .8, w: .52 }],
  renk: boyali({ lombarDemir: true }, CAM_YESILI), top: { ...ILK_UC.kalyon.top, x0: -2.4, x1: 2.9, olcek: .94 }, izgara: [[.5, 1.5, 1.5], [3.0, 1.3, 1.4]], irgat: 4.7, kamara: { x0: -4.8, x1: -3.0, en: 1.15, duvar: .6, kaburga: 3 }, dumen: .23, kicIc: { kaporta: [], yanPencere: [.25, .32] } }, o, 4.2);
const SANCAK = o => AGIR({ xk: -9.3, xb: 9.9, en: 3.2, yuk: 3.4, basKalkis: 1.9, kicKalkis: 1.8, kasara: { s: .38, h: 2.0, ust: { s: .20, h: 2.0 } }, basKasara: { s: .79, h: 1.15 }, fener: [-.72, 0, .72], gaga: 4.5, kamara: { x0: -5.0, x1: -3.0, en: 1.2, duvar: .64, kaburga: 3 }, ...o, top: { n: 4, x0: -2.9, x1: 3.7, olcek: .92, ...o.top } });

// Başa baş dövüşen ağır savaş gemisi: yüksek borda, iki sıra top, üç basamaklı kıç. Oyuncunun büyük gemileriyle aynı boydadır
const HEYBET = o => SANCAK({ xk: -10.2, xb: 10.9, en: 3.55, yuk: 4.5, basKalkis: 1.8, kicKalkis: 1.9, pruvaYatik: 4.4, kasara: { s: .37, h: 1.9, ust: { s: .20, h: 1.9 } }, basKasara: { s: .79, h: 1.2 }, izgara: [[.4, 1.6, 1.7], [3.2, 1.4, 1.5]], irgat: 5.6, kamara: { x0: -5.5, x1: -3.3, en: 1.3, duvar: .66, kaburga: 3 }, ...o, top: { n: 5, x0: -3.6, x1: 4.4, f: .40, olcek: .88, ...o.top }, ekGovde: h => { EK.ustTop()(h); o.ekGovde?.(h); } });

// ---- Aileye özel yelkenler: Latin (Baharat) ve çıtalı yelpaze (Penglai). Direk eksenine asılır, don kadar yana açılır ----
const V = (x, y, z) => new THREE.Vector3(x, y, z), YUK = V(0, 1, 0);
const agKur = (P, U, C, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
const izgara = (NU, NV) => { const I = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, c = a + NU + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } return I; };
const cubuk = (arma, a, b, r0, r1, mat = arma.mat.ahsap, n = 8) => { const y = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, y.length(), n), o = new THREE.Mesh(g, mat); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, y.clone().normalize())); y.multiplyScalar(.5).add(a); g.translate(y.x, y.y, y.z); o.castShadow = true; arma.grup.add(o); return o; };
const ip = (arma, a, b, r = .035) => cubuk(arma, a, b, r, r, arma.mat.halat, 4);
const kumasKoy = (arma, g) => { const o = new THREE.Mesh(g, arma.mat.yelken); o.castShadow = o.receiveShadow = true; Object.assign(o.userData, { kumas: 'yelken', hazir: true }); arma.grup.add(o); };
const carmik = (arma, olcu, x, y) => { for (const s of [-1, 1]) for (const q of [-1.5, -.7, .1]) { const b = olcu.borda(x + q); ip(arma, V(x + q, b.y, s * (b.z - .1)), V(x + .12, y, s * .1), .04); } };

function latinEkle(arma, olcu, { x, boy: direk, alt = 1.5, en, don = .5, kay = .40, derin = 1.7 }) {
  const [A, T, K, E] = LATIN, y0 = olcu.guverte(x) + alt, vK = A[1] + (T[1] - A[1]) * (kay - A[0]) / (T[0] - A[0]), boy = (olcu.guverte(x) + direk * .94 - y0) / vK, cs = Math.cos(don), sn = Math.sin(don), n = V(sn, 0, cs);
  const yer = (u, v, d = 0) => V(x + .1 - (u - kay) * en * cs, y0 + v * boy, (u - kay) * en * sn).addScaledVector(n, .42 + d), NU = 20, NV = 14, P = [], U = [], C = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const s = i / NU, t = j / NV, u = (A[0] + (T[0] - A[0]) * s) * (1 - t) + (E[0] + (K[0] - E[0]) * s) * t, v = (A[1] + (T[1] - A[1]) * s) * (1 - t) + (E[1] + (K[1] - E[1]) * s) * t;
    const q = yer(u - .035 * Math.sin(Math.PI * t) * s ** 4, v + .055 * Math.sin(Math.PI * s) * t ** 3, derin * Math.sin(Math.PI * Math.pow(s, .75)) ** .8 * Math.sin(Math.PI * Math.min(1, .06 + t * .82)) + Math.cos(s * Math.PI * 16) * .05 * (1 - t) ** 3);
    P.push(q.x, q.y, q.z); U.push(u, v); const g = .74 + .26 * Math.min(1, t * 4); C.push(g, g, g);
  }
  kumasKoy(arma, agKur(P, U, C, izgara(NU, NV)));
  const S = k => yer(A[0] + (T[0] - A[0]) * k, A[1] + (T[1] - A[1]) * k + .006), o = S(.5); cubuk(arma, o, S(-.06), .23, .13, arma.mat.ahsap, 10); cubuk(arma, o, S(1.09), .23, .08, arma.mat.ahsap, 10); for (const k of [.36, .42, .58, .64]) cubuk(arma, S(k), S(k + .012), .27, .27, arma.mat.koyu);
  const y1 = olcu.guverte(x) + direk; ip(arma, V(x + .1, y1, 0), S(.72), .04); ip(arma, V(x + .1, y1, 0), S(.30), .04); carmik(arma, olcu, x, y1 - 1.2);
  const kx = x - (1 - kay) * en * cs - .8, b = olcu.borda(Math.max(olcu.kutu.min.x + 1.2, kx)); ip(arma, yer(K[0], K[1]), V(Math.max(olcu.kutu.min.x + 1.2, kx), b.y, b.z - .1), .045); const bx = Math.min(olcu.kutu.max.x - 1, x + kay * en * cs), bb = olcu.borda(bx); for (const z of [-1, 1]) ip(arma, S(-.03), V(bx, bb.y, z * Math.max(.1, bb.z - .1)), .035);
}
function yelpazeEkle(arma, olcu, { x, boy: direk, alt = 1.7, en, don = .95, kay = .40, derin = .9, cita = 7 }) {
  const y0 = olcu.guverte(x) + alt, boy = (direk * .97 - alt) / .92, cs = Math.cos(don), sn = Math.sin(don), n = V(sn, 0, cs), L = { a: V(-cs, 0, sn) };
  const yer = (u, t, d = 0) => { const on = -kay * (1 - .34 * t ** 1.8), ar = (1 - kay) * (1 - .10 * t - .30 * t ** 3), w = on + (ar - on) * u; return V(x, y0 + boy * (t * .80 + (.05 + .15 * t) * u * t + .02 * u), 0).addScaledVector(L.a, w * en).addScaledVector(n, .46 + d); };
  const NU = 16, NV = cita * 3, P = [], U = [], C = [], kar = (u, t) => derin * Math.sin(Math.PI * Math.pow(u, .85)) * (.55 + .45 * Math.sin(Math.PI * t));
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, t = 1 - j / NV, ara = Math.sin(Math.PI * ((t * cita) % 1)), q = yer(u * (1 - .035 * ara) + .012 * ara, t, kar(u, t) + .16 * ara); P.push(q.x, q.y, q.z); U.push(u, t); const g = .80 + .20 * ara; C.push(g, g, g); }
  kumasKoy(arma, agKur(P, U, C, izgara(NU, NV)));
  for (let k = 0; k <= cita; k++) { const t = k / cita, r = k === 0 || k === cita ? .15 : .075; for (let i = 0; i < 4; i++) { const f = u => yer(-.02 + u * 1.04, t, kar(Math.min(1, Math.max(0, -.02 + u * 1.04)), t) - .07); cubuk(arma, f(i / 4), f((i + 1) / 4), r, r, k === 0 || k === cita ? arma.mat.ahsap : arma.mat.koyu, 6); } }
  const y1 = olcu.guverte(x) + direk; carmik(arma, olcu, x, y1 - .8); ip(arma, V(x, y1, 0), yer(.30, 1), .04);
  const uc = yer(1.02, .1), kx = Math.max(olcu.kutu.min.x + 1, uc.x - 2.2), b = olcu.borda(kx); for (let k = 0; k < cita; k += 1) ip(arma, yer(1.02, k / cita), V(kx, b.y + .1, (b.z - .1) * Math.sign(uc.z)), .026);
}
// Aile armasını kurar, sonradan eklenen ipleri motorun ip ağıyla tek çizimde toplar
const armaEk = p => (arma, olcu) => {
  for (const y of p.latin || []) latinEkle(arma, olcu, { ...p.direkler.find(d => d.x === y.x), ...y }); for (const y of p.yelpaze || []) yelpazeEkle(arma, olcu, { ...p.direkler.find(d => d.x === y.x), ...y });
  const l = arma.grup.children.filter(o => o.isMesh && o.material === arma.mat.halat); if (l.length < 2) return;
  const g = mergeGeometries(l.map(o => { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrix); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })); l.forEach(o => arma.grup.remove(o)); arma.grup.add(new THREE.Mesh(g, arma.mat.halat));
};

// ---- Aileye özel gövde parçaları: hepsi gövdenin ortak ağına karışır, ek çizim açmaz ----
const EK = {
  // İkinci top sırası: alt sıranın aralarına denk gelir
  ustTop: (n = 4, x0 = -2.6, x1 = 3.4, f = .74, olcek = .74) => h => { for (let i = 0; i < n; i++) { const x = h.R(x0, x1, i / (n - 1)), y = h.topY(x, f), q = h.nokta(h.sBul(x, y), y); h.lombar(x, y, .74 * olcek); h.cift(z => { const don = z > 0 ? 0 : Math.PI, b = h.parca('namlu'); b.position.set(q.x, q.y, z * (q.z - .30)); b.rotation.y = don; b.scale.setScalar(olcek); }); } },
  // Gagalı baş: bodoslamadan öne süzülen oyma diz, ucunda sarmal; iki yanda gövdeye oturan baş kemerleri
  gaga: (boyu = 4, kalk = 1.0) => h => { const y0 = h.kup(.995), xa = h.xb(y0 * .55), ya = y0 * .30, yb = y0 * .86, uc = h.V(h.xb(y0) + boyu, y0 + kalk, 0), N = 12, P = [], I = [];
    const eg = (a, b, t, c) => h.V(h.R(a.x, b.x, t), h.R(a.y, b.y, t) - c * Math.sin(Math.PI * t), 0), alt = t => eg(h.V(xa - .1, ya, 0), uc, t, -.02 * boyu + .34 * boyu * (1 - t) * .5), ust = t => eg(h.V(h.xb(yb) - .1, yb, 0), h.V(uc.x, uc.y + .34, 0), t, .22 * boyu);
    for (let i = 0; i <= N; i++) { const t = i / N, a = alt(t), b = ust(t), e = h.R(.40, .18, t); for (const [q, z] of [[a, -e * .5], [a, e * .5], [b, e], [b, -e]]) P.push(q.x, q.y, z); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; I.push(a, a + 4, b, b, a + 4, b + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const d = g.toNonIndexed(); d.computeVertexNormals(); h.mk(d, h.M.koyu);
    const cizgi = (yol, n, r0, r1, m, kose = 5) => { for (let i = 0; i < n; i++) { const a = yol(i / n), y = yol((i + 1) / n).sub(a), c = new THREE.CylinderGeometry(h.R(r0, r1, (i + 1) / n), h.R(r0, r1, i / n), y.length() * 1.06, kose, 1, true); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, y.clone().normalize())); h.mk(c, m).position.copy(a).addScaledVector(y, .5); } };
    const mr = uc.clone().add(h.V(.05, .52, 0)); cizgi(t => { const a = -Math.PI / 2 + t * Math.PI * 2.9, q = .62 * (1 - t * .78); return h.V(mr.x + Math.cos(a) * q, mr.y + Math.sin(a) * q, 0); }, 14, .19, .09, h.M.demir);
    h.cift(z => { for (const [f, s, k] of [[.98, .90, .97], [.72, .93, .80]]) { const y = h.sal(s) * f, q = h.nokta(s, y).addScaledVector(h.dik(s, y), .06), b = ust(k); cizgi(t => h.V(h.R(q.x, b.x, t), h.R(q.y, b.y - (1 - f) * .9, t) - Math.sin(Math.PI * t) * .10 * boyu, z * h.R(q.z, .16, Math.pow(t, .8))), 9, .15, .09, h.M.demir); }
      for (const t of [.22, .46, .68]) { const a = ust(t), w = h.R(1.0, .2, t); cizgi(u => h.V(a.x, a.y - .12 + u * .30, z * w * u), 2, .09, .09, h.M.koyu, 4); } }); },
  // Demir mahmuz ve baş zırhı
  mahmuz: (boyu = 3.2, renk = 0x5f6467, y = .95) => h => { const m = h.dm(renk), g = new THREE.CylinderGeometry(.06, .82, boyu, 6); g.rotateZ(-Math.PI / 2); g.scale(1, .92, .62); const o = h.mk(g, m); o.position.set(h.xb(y) + boyu * .5 - .35, y, 0); o.rotation.z = .05;
    h.cift(z => { for (const [f, a] of [[.24, .70], [.44, .76], [.64, .82]]) h.kusak(h.boy(s => h.sal(s) * f, a, .994), 26, .34, .16, h.M.demirK, .1, z); }); for (const [x, e] of [[-.1, .95], [.55, .74]]) { const c = h.mk(new THREE.CylinderGeometry(e, e, .26, 6), h.M.demir); c.rotation.z = -Math.PI / 2; c.scale.set(.92, 1, .62); c.position.set(h.xb(y) + x, y, 0); } },
  // Lotus kıçı: aynanın çevresinde açılan beş taç yaprağı
  yaprak: (renk, ic) => h => { const sekil = new THREE.Shape(); sekil.moveTo(0, 0); sekil.bezierCurveTo(1.0, .7, 1.0, 2.0, 0, 3.3); sekil.bezierCurveTo(-1.0, 2.0, -1.0, .7, 0, 0);
    for (const [w, k] of [[-.92, .72], [.92, .72], [-.50, .90], [.50, .90], [0, 1.08]]) for (const [m, b, d] of [[renk, 1, 0], [ic, .62, .1]]) { const g = new THREE.ExtrudeGeometry(sekil, { depth: .14, bevelEnabled: false, curveSegments: 6 }), q = h.ayna(h.kup(0) - .75, w, .02 + d), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getY(i) ** 2 * .10); g.scale(k * b, k * b, 1); g.rotateY(-Math.PI / 2); g.computeVertexNormals(); const o = h.mk(g, h.ah(m)); o.position.copy(q); o.rotation.y = w * .85; } },
  // Kervan yükü: baskılı balyalar ve tepsi sandıklar
  balya: renkler => h => { let i = 0; for (const [x, z, e, y, b] of [[-3.6, -.95, 1.3, .9, 1.1], [-3.5, .85, 1.2, .8, 1.2], [-2.1, 0, 1.4, 1.1, 1.3], [-.6, -1.0, 1.2, .8, 1.1], [-.5, .95, 1.3, .9, 1.0], [1.0, .1, 1.3, 1.0, 1.4], [2.3, -.75, 1.1, .75, 1.0], [2.4, .8, 1.1, .8, 1.0], [-2.8, -.05, 1.1, 1.7, 1.0]]) { const y0 = h.gy(x), c = h.ah(renkler[i++ % renkler.length]), g = new THREE.CylinderGeometry(.5, .5, 1, 8); g.rotateX(Math.PI / 2); const o = h.mk(g, c); o.scale.set(e, y, b); o.position.set(x, y0 + (y > 1.5 ? 1.25 : y / 2), z); if (y > 1.5) o.scale.y = .8; for (const q of [-.28, .28]) { const k = h.mk(new THREE.CylinderGeometry(.515, .515, .07, 8, 1, true).rotateX(Math.PI / 2), h.M.koyu); k.scale.copy(o.scale); k.scale.z = 1; k.position.copy(o.position); k.position.z += q * b; } } },
  // Bordadan sarkan çapa zinciri
  zincir: (renk = 0x6d7f80, kemer = 3) => h => { const m = h.dm(renk), yol = t => { const s = .10 + .84 * t, y = h.sal(s) * (.84 - .24 * Math.abs(Math.sin(t * Math.PI * kemer)) ** .8), q = h.nokta(s, y); return q.addScaledVector(h.dik(s, y), .14); };
    const Q = Array.from({ length: 241 }, (_, i) => yol(i / 240)), adim = .95; let gecen = 0, son = 0; for (let i = 1; i < 241; i++) { gecen += Q[i].distanceTo(Q[i - 1]); if (gecen < adim) continue; gecen = 0; const a = Q[son], b = Q[i], d = b.clone().sub(a); son = i;
      h.cift(z => { const g = new THREE.TorusGeometry(.36, .11, 3, 6); g.scale(1.5, son % 2 ? 1 : .55, 1); g.rotateZ(Math.atan2(d.y, Math.hypot(d.x, d.z))); g.rotateY(-Math.atan2(d.z, d.x)); if (z < 0) { g.scale(1, 1, -1); const I = g.index.array; for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]]; g.computeVertexNormals(); } h.mk(g, m).position.set((a.x + b.x) / 2, (a.y + b.y) / 2, z * (a.z + b.z) / 2); }); } },
  // Kıçta fener kulesi: camı ayrı ve ışıklıdır (fenerCami)
  kule: (y = 2.6, b = 1) => h => { const q = h.ayna(h.kup(0), 0, -.55), k = h.guv(.02); h.kutu(q.x, (q.y + y + k) / 2, 0, .42 * b, q.y + y - k, .42 * b, h.M.koyu); for (const z of [-1, 1]) { const o = h.kutu(q.x + .1, q.y + y * .42, z * .62 * b, .2, y * 1.05, .2, h.M.koyu); o.rotation.x = z * .42; } const c = q.y + y; for (const [d, r] of [[0, .92], [1.72 * b, .98]]) { const o = h.mk(new THREE.CylinderGeometry(r * b, r * b, .2, 8), h.M.demir); o.position.set(q.x, c + d, 0); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39; h.kutu(q.x + Math.cos(a) * .82 * b, c + .86 * b, Math.sin(a) * .82 * b, .11, 1.7 * b, .11, h.M.demir); } const t = h.mk(new THREE.CylinderGeometry(.10, 1.08 * b, .82 * b, 8), h.M.demir); t.position.set(q.x, c + 2.2 * b, 0); h.cam = [q.x, c + .86 * b, b]; },
  // Buz: kuşak altından sarkan sarkıtlar
  buz: (renk = 0xd6e8ee) => h => { const m = h.ah(renk); h.cift(z => { for (let i = 0; i < 24; i++) { const s = .05 + .90 * i / 23, y = h.sal(s) * .86, q = h.nokta(s, y), u = .42 + .5 * Math.abs(Math.sin(i * 2.4)), o = h.mk(new THREE.ConeGeometry(.13, u, 4), m); o.rotation.x = Math.PI; o.position.set(q.x, y - u / 2 - .04, z * (q.z + .14)); } }); },
  // Eğri boru: dişler, boynuzlar. yol(t) → nokta; r0'dan r1'e incelir
  boru: (h, yol, n, r0, r1, m, kose = 6) => { for (let i = 0; i < n; i++) { const a = yol(i / n), y = yol((i + 1) / n).sub(a), c = new THREE.CylinderGeometry(h.R(r0, r1, (i + 1) / n), h.R(r0, r1, i / n), y.length() * 1.05, kose, 1, i < n - 1); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, y.clone().normalize())); h.mk(c, m).position.copy(a).addScaledVector(y, .5); } },
  // Sibirya: baş omuzluklarından öne kıvrılan iki mamut dişi
  dis: (boyu = 4.6, kalin = .40, renk = 0xd9cdb0) => h => { const m = h.ah(renk), s0 = .93, y0 = h.sal(s0) * .60, q = h.nokta(s0, y0); h.cift(z => { EK.boru(h, t => h.V(q.x - .5 + boyu * Math.sin(t * 1.75) * .98, y0 - 1.15 * Math.sin(t * Math.PI * .8) + 2.5 * t * t, z * (q.z + .10 + 1.15 * Math.sin(Math.PI * Math.min(1, t * .95)) - .3 * t)), 9, kalin, kalin * .16, m); const b = h.mk(new THREE.CylinderGeometry(kalin * 1.35, kalin * 1.35, .42, 8), h.M.demir); b.rotation.z = -Math.PI / 2; b.position.set(q.x - .1, y0 - .16, z * (q.z + .16)); }); },
  // Kanada: gaganın iki yanına açılan geyik boynuzu
  boynuz: (b = 1, renk = 0xcfbf9d) => h => { const m = h.ah(renk), y0 = h.kup(.995), x0 = h.xb(y0) + 1.0, kol = (z, P, r0, r1) => { const c = new THREE.CatmullRomCurve3(P.map(([x, y, w]) => h.V(x0 + x * b, y0 + y * b, z * w * b))); EK.boru(h, t => c.getPoint(t), 5, r0 * b, r1 * b, m, 5); };
    h.cift(z => { kol(z, [[0, .5, .15], [.1, 1.5, 1.0], [-.5, 2.5, 2.0], [-1.5, 3.9, 2.4]], .24, .07); kol(z, [[.1, 1.4, .95], [1.0, 2.0, 1.5], [1.5, 3.1, 1.7]], .16, .05); kol(z, [[-.3, 2.3, 1.85], [.2, 3.2, 2.5], [.1, 4.1, 2.8]], .15, .05); }); },
  // Mısır: kıç aynasının iki köşesinde boyalı papirüs sütunu
  papirus: (y = 3.6, renk = 0x1f7c78, bas = 0xc9a04a) => h => { const q = h.ayna(h.kup(0), .82, -.45), k = h.guv(.02); h.cift(z => { const w = z * Math.abs(q.z), g = (r0, r1, b, m, yy) => { const o = h.mk(new THREE.CylinderGeometry(r1, r0, b, 10), m); o.position.set(q.x, yy, w); }; const alt = Math.min(q.y, k), ust = q.y + y; g(.30, .24, ust - alt, h.ah(0xd6c08e), (alt + ust) / 2); for (const t of [.30, .58, .82]) g(.33, .33, .26, h.ah(renk), q.y + y * t); g(.24, .60, 1.05, h.ah(renk), ust + .5); g(.63, .63, .16, h.ah(bas), ust + 1.08); g(.44, .16, .42, h.ah(bas), ust + 1.36); }); },
  // Batı Afrika: küpeşteye asılı dokuma kalkan dizisi
  kalkan: (renkler, n = 9, s0 = .14, s1 = .78) => h => h.cift(z => { for (let i = 0; i < n; i++) { const s = h.R(s0, s1, i / (n - 1)), y = h.sal(s) * .90, q = h.nokta(s, y), d = h.dik(s, y), a = Math.atan2(d.x, d.z); [[.62, .92, .10, h.ah(renkler[i % renkler.length])], [.40, .62, .15, h.ah(renkler[(i + 1) % renkler.length])], [.15, .20, .24, h.M.demir]].forEach(([w, b, k, m]) => { const g = new THREE.CylinderGeometry(1, 1, k, 10); g.rotateX(Math.PI / 2); g.scale(w, b, 1); const o = h.mk(g, m); o.rotation.y = z > 0 ? a : Math.PI - a; o.position.set(q.x, y + .12, z * (q.z + .12)); }); } }),
  // Japonya: orta güvertede kiremit çatılı savaş köşkü (atakebune)
  kosk: (x = .8, boy = 4.4, en = 3.0, yuk = 1.9, duvar = 0x3a3230, cati = 0x343a42) => h => { const y0 = h.gy(x) - .05, d = h.ah(duvar), c = h.ah(cati), sv = h.ah(0xd8d0c0); h.kutu(x, y0 + yuk / 2, 0, boy, yuk, en, d); h.kutu(x, y0 + yuk * .82, 0, boy + .06, yuk * .22, en + .06, sv);
    h.cift(z => { for (let i = 0; i < 4; i++) h.kutu(x + (i - 1.5) * boy * .23, y0 + yuk * .46, z * (en / 2 + .02), .42, .46, .08, h.M.koyu); }); const cat = (b, e, y, k, m) => { const g = new THREE.CylinderGeometry(.42, 1, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(b * .7071, k, e * .7071); const o = h.mk(g, m); o.position.set(x, y + k / 2, 0); }; h.kutu(x, y0 + yuk + .05, 0, boy + 1.0, .14, en + 1.0, h.M.koyu); cat(boy + 1.0, en + 1.0, y0 + yuk + .1, 1.25, c); const T = y0 + yuk; h.kutu(x, T + 1.40, 0, boy * .54, .24, .28, h.M.koyu); for (const q of [-1, 1]) h.kutu(x + q * boy * .28, T + 1.55, 0, .22, .50, .30, h.M.demir);
    h.cift(z => { const e = (en + 1) / 2; for (let i = -5; i <= 5; i++) { const u = i / 5, k = h.mk(new THREE.BoxGeometry(.10, .12, e * .60 * 1.38), h.M.koyu); k.rotation.x = z * Math.atan2(1.25, e * .58); k.position.set(x + u * (boy + 1) * .5 * .70, T + .76, z * e * .72); } }); }, // kiremit dişleri
  // Muson: kasaranın üstünde siyah lif çatı, uçları yukarı kıvrık
  semerCati: (renk = 0x26231f, saz = 0xb08d4a) => h => { const x0 = h.ayna(h.kup(0), 0, 0).x + .9, boy = 4.4, y0 = h.guv(.06) + 1.75, en = 2.7, N = 10, P = [], I = []; for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + t * boy, k = Math.pow(Math.abs(t * 2 - 1), 2.2), sr = y0 + 1.25 + k * .85, e = y0 + k * .30; for (const [y, z] of [[e, -en / 2 - .2 * k], [sr, 0], [e, en / 2 + .2 * k], [e - .16, en / 2], [sr - .2, 0], [e - .16, -en / 2]]) P.push(x, y, z); }
    for (let i = 0; i < N; i++) for (let q = 0; q < 6; q++) { const a = i * 6 + q, b = i * 6 + (q + 1) % 6; I.push(a, b, a + 6, b, b + 6, a + 6); } for (const i of [0, N]) { const a = i * 6, f = i ? 1 : 0; for (const [p, q, r] of [[0, 1, 4], [0, 4, 5], [1, 2, 3], [1, 3, 4]]) I.push(a + p, a + (f ? q : r), a + (f ? r : q)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const d = g.toNonIndexed(); d.computeVertexNormals(); h.mk(d, h.ah(renk)); EK.boru(h, t => h.V(x0 + t * boy, y0 + 1.32 + Math.pow(Math.abs(t * 2 - 1), 2.2) * .85, 0), 8, .13, .13, h.ah(saz), 5);
    h.cift(z => { for (const t of [.12, .5, .88]) { const x = x0 + t * boy, a = h.gy(x) - .1; h.kutu(x, (a + y0 + .1) / 2, z * (en / 2 - .18), .16, y0 + .1 - a, .16, h.M.koyu); } }); }
};
const ekler = (...l) => h => l.forEach(f => f(h));

// boy: ekrandaki büyüklük · olcek: oyunun gemi ölçeği (isabet alanı ona bağlı); kalıp o oranda küçük kurulur
const gemi = (ad, boy, olcek, yelken, govde, arma, o = {}) => ({ ad, boy, olcek, yelken, etek: .20, ...o, govde: { ...govde, ekArma: arma.latin || arma.yelpaze ? armaEk(arma) : undefined, arma: { flama: .8, civadra: { aci: .34, boy: 5.4, ileri: 1.0, flokArka: 2.4, flokDerin: 1.2 }, ...arma, direkler: arma.direkler.map(d => ({ ...d, boy: d.boy * DIREK, katlar: d.katlar.map(k => ({ ...k, boy: k.boy * 1.05 })) })) } } });
const D = (x, boy, kalin, ...katlar) => ({ x, boy, kalin, katlar }), DS = (x, boy, kalin) => ({ x, boy, kalin, sade: true, katlar: [] });
const ustKat = (t, boy, ust, alt, derin, r) => ({ ...kat(t, boy, ust, alt, derin, r), iskota: false, duz: true });

// Niflheim: koyu meşe, çam yeşili küpeşte. Hati'nin gövdesi Sköll ile aynı kalıp; silüeti yelkeni ayırır
const KURT = INCE({ tohum: 53, basKalkis: 1.9 });
export const SIS_KURTLARI = {
  skoll: gemi('Sköll Drakkarı', 1.38, 1.2, 'skoll', KURT, { flama: .7, direkler: [D(4.3, 17.4, .68, kat(.95, .62, 10.4, 12.4, 2.8, .15)), D(-1.6, 21.6, .8, kat(.955, .64, 12.4, 14.8, 3.3, .17))] }, { etek: .24 }),
  hati: gemi('Hati Drakkarı', 1.38, 1.2, 'hati', KURT, { flama: .7, direkler: [D(2.0, 22.0, .82, kat(.955, .65, 13.2, 15.8, 3.5, .18)), D(-4.4, 13.6, .6)], gaff: [{ x: -4.4, alt: 2.3, ust: 8.4, en: 4.8, enUst: 3.6, kalkis: 2.6, derin: .45 }] }, { ikiz: 'skoll', etek: .22 }),
  stav: gemi('Stav Muhafızı', 1.52, 1.4, 'stav', AGIR({ tohum: 61 }), { flama: .9, direkler: [D(4.73, 21.4, .8, kat(.955, .585, 12.0, 14.0, 3.1, .17)), D(-1.18, 26.4, .94, kat(.96, .62, 14.4, 16.8, 3.7, .19)), D(-6.01, 14.6, .7)], gaff: [{ x: -6.01, alt: 2.4, ust: 9.2, en: 4.7, enUst: 3.9, kalkis: 2.6, derin: .45 }] }),
  managarm: gemi('Jarl Mánagarm', 1.82, 1.7, 'managarm', HEYBET({ tohum: 67, renk: boyali({ ...RENK, govde: '#3b332c', guverte: '#5d5346', alt: CAM_YESILI }, CAM_YESILI) }), { flama: 1, direkler: [D(5.16, 24.4, .86, kat(.955, .60, 13.4, 15.6, 3.4, .18)), D(-0.8, 29.6, 1.0, kat(.96, .63, 16.0, 18.6, 4.0, .21)), D(-5.87, 19.0, .76, kat(.955, .55, 10.8, 12.4, 2.7, .15))] }),
  garm: gemi('Garm Zırhlısı', 1.50, 1.6, 'managarm', HEYBET({ tohum: 211, renk: boyali({ ...RENK, govde: '#463a30', guverte: '#5d5346', alt: '#6d5a3c', lombarDemir: true }, CAM_YESILI), ekGovde: EK.mahmuz(3.2, 0x8d9c98, 1.5) }), { flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), D(-6.3, 19.0, .78)], gaff: [{ x: -6.3, alt: 3.0, ust: 11.6, en: 4.6, enUst: 4.2, kalkis: 2.8, derin: .45 }] })
};

// ---- ÖTEKİ HARİTALARIN AİLELERİ ----


// Baharat: bal rengi tik, pirinç, tarçın. Alçak ve uzun baş, yüksek kıç: Arap denizi gemisi
const TIK = { govde: '#7d5a38', karina: '#2a211a', guverte: '#83694a', kusak: 0x3d2a1b, demir: 0xa9874c, ic: 0x5d4530, kapak: 0x6b4c30, basamak: 0x8a6a47, direk: 0x6d5033, altin: 0xb08a45, halka: 0xc2a162, cati: '#5a3524' };
const BAHARAT = {
  sambuk: gemi('Sinbad Levendi', 1.36, 1.2, 'sambuk', INCE({ tohum: 71, en: 2.34, basKalkis: 1.35, kicKalkis: 1.65, pruvaYatik: 5.6, kicBodoslama: 1.2, renk: boyali(TIK, '#3c4554') }), { direkler: [DS(2.34, 17.2, .74), DS(-4.21, 12.6, .58)], latin: [{ x: 2.34, en: 15.05 }, { x: -4.21, en: 9.46, alt: 1.3, derin: 1.1 }] }),
  bagla: gemi('Karun Hazine Gemisi', 1.50, 1.4, 'bagla', AGIR({ tohum: 73, en: 3.3, basKalkis: 1.3, kicKalkis: 2.1, pruvaYatik: 4.65, izgara: [], irgat: 6.6, renk: boyali({ ...TIK, govde: '#6f4c30', alt: '#a07a45' }, '#6a3422'), top: { n: 0 }, ekGovde: EK.balya([0xb9803a, 0x7c3a26, 0x3b4a6a, 0xc9a96a, 0x8a5a34]) }), { direkler: [DS(3.12, 20.2, .88), DS(-4.11, 14.6, .66)], latin: [{ x: 3.12, en: 16.57, alt: 2.4 }, { x: -4.11, en: 10.19, alt: 1.5, derin: 1.2 }] }),
  gurab: gemi('İfrit Kadırgası', 1.54, 1.4, 'gurab', AGIR({ tohum: 79, en: 2.75, yuk: 3.35, basKalkis: 1.25, kicKalkis: 1.85, pruvaYatik: 5.77, renk: boyali({ ...TIK, govde: '#543c29', alt: '#b08a45' }, '#343d50'), ekGovde: EK.mahmuz(3.2, 0xa9874c, 2.5) }), { direkler: [DS(3.83, 19.6, .82), DS(-2.56, 17.4, .74)], latin: [{ x: 3.83, en: 14.96, alt: 1.8 }, { x: -2.56, en: 12.53, alt: 1.8 }] }),
  suheyl: gemi('Süheyl Reis', 1.78, 1.7, 'suheyl', HEYBET({ tohum: 83, basKalkis: 1.45, kicKalkis: 2.25, pruvaYatik: 5.91, renk: boyali({ ...TIK, govde: '#66452c', alt: '#c19a50' }, '#6a2f1e') }), { flama: 1, direkler: [DS(4.86, 21.6, .88), DS(-0.97, 24.0, 1.0), DS(-6.25, 15.4, .7)], latin: [{ x: 4.86, en: 14.55, alt: 2.0 }, { x: -0.97, en: 16.57, alt: 2.0 }, { x: -6.25, en: 9.3, alt: 1.6, derin: 1.2 }], civadra: { aci: .30, boy: 6.4, ileri: .9, flokArka: 2.6, flokDerin: 1.2 } }),
  simurg: gemi('Simurg Kalyonu', 1.50, 1.6, 'gurab', HEYBET({ tohum: 223, kicKalkis: 2.3, basKalkis: 1.5, pruvaYatik: 5.6, renk: boyali({ ...TIK, govde: '#5b3d28', alt: '#c19a50' }, '#343d50'), ekGovde: EK.mahmuz(3.2, 0xa9874c, 2.6) }), { flama: 1, direkler: [DS(5.4, 22.4, .92), DS(-0.9, 25.4, 1.06), DS(-6.6, 17.0, .76)], latin: [{ x: 5.4, en: 15.6, alt: 1.9 }, { x: -0.9, en: 17.8, alt: 1.9 }, { x: -6.6, en: 10.4, alt: 1.5, derin: 1.2 }], civadra: { aci: .30, boy: 6.4, ileri: .9, flokArka: 2.6, flokDerin: 1.2 } })
};
// Fırtına Kıyısı: katran, pas, yıpranmış demir
const KATRAN = { govde: '#37322d', karina: '#171615', guverte: '#5a5247', kusak: 0x1f1c1a, demir: 0x7a5a45, ic: 0x3a332c, kapak: 0x3e362f, basamak: 0x625647, direk: 0x463d33, altin: 0x8a6a4c, halka: 0x946f55, cati: '#33302d' };
const FIRTINA = {
  yaralibrik: gemi('Yaralı Denizkızı', 1.36, 1.2, 'yaralibrik', INCE({ tohum: 89, en: 2.75, basKalkis: 1.35, kicKalkis: 1.2, fener: [], renk: boyali({ ...KATRAN, govde: '#5a4f43' }, '#3a332d'), ekGovde: EK.kule(1.5, .72) }), { direkler: [D(3.74, 10.6, .7), D(-0.94, 21.4, .8, kat(.955, .60, 13.0, 15.0, 3.2, .17)), D(-4.84, 13.2, .56)], gaff: [{ x: -4.84, alt: 2.4, ust: 8.2, en: 4.32, enUst: 3.6, kalkis: 2.2, derin: .4 }] }, { etek: .26, fenerCami: 'kehribar' }),
  sirensalopa: gemi('Siren Korsanı', 1.32, 1.2, 'sirensalopa', INCE({ tohum: 97, en: 2.29, basKalkis: 1.6, kicKalkis: 1.1, pruvaYatik: 5.12, renk: boyali(KATRAN, '#23292c'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.12, x1: 2.03, olcek: .84, kundak: false } }), { direkler: [D(1.56, 23.6, .84, kat(.955, .60, 12.4, 14.6, 3.3, .18)), DS(0.94, 15.2, .5)], gaff: [{ x: 0.78, alt: 2.4, ust: 11.6, en: 8.46, enUst: 6.6, kalkis: 3.4, derin: .9 }], civadra: { aci: .30, boy: 7.2, ileri: 1.0, flokArka: 2.6, flokDerin: 1.4 } }),
  enkaz: gemi('Lusca Kalyonu', 1.55, 1.5, 'enkaz', AGIR({ tohum: 101, en: 3.35, basKalkis: 1.4, kicKalkis: 1.6, nervur: [.30, .44, .58, .72, .86], renk: boyali({ ...KATRAN, govde: '#4a3b30', alt: '#6b4028' }, '#2c2724') }), { flama: .9, direkler: [D(4.4, 21.0, .86, kat(.955, .57, 13.0, 14.4, 3.1, .18)), D(-1.27, 24.6, .98, kat(.96, .61, 15.4, 17.0, 3.7, .20)), D(-5.96, 15.8, .7)], gaff: [{ x: -5.96, alt: 2.8, ust: 9.6, en: 4.57, enUst: 4.2, kalkis: 2.4, derin: .45 }] }, { etek: .24 }),
  sonisik: gemi('Kara Fener Kaptanı', 1.76, 1.8, 'sonisik', HEYBET({ tohum: 103, basKalkis: 1.65, kicKalkis: 1.8, fener: [], renk: boyali({ ...KATRAN, govde: '#2c2926', alt: '#7c4a2a' }, '#1b1d1e'), ekGovde: EK.kule(2.4, 1.15) }), { flama: 1, direkler: [D(5, 25.2, .88, kat(.955, .60, 13.6, 15.8, 3.5, .18)), D(-0.55, 30.0, 1.02, kat(.96, .64, 16.2, 18.8, 4.1, .21)), D(-5.55, 19.8, .76)], gaff: [{ x: -5.55, alt: 3.2, ust: 12.0, en: 4.23, enUst: 3.8, kalkis: 2.6, derin: .4 }], civadra: { aci: .38, boy: 6.8, ileri: .9, flokArka: 2.6, flokDerin: 1.4 } }, { fenerCami: 'kehribar' }),
  karibdis: gemi('Karibdis Zırhlısı', 1.50, 1.6, 'enkaz', HEYBET({ tohum: 227, nervur: [.34, .48, .62, .76], fener: [-.5, .5], renk: boyali({ ...KATRAN, govde: '#3f342c', alt: '#7a5a45' }, '#23201e'), ekGovde: EK.mahmuz(3.6, 0x7a5a45, 1.4) }), { flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), D(-6.3, 21.0, .82, kat(.955, .54, 11.6, 13.2, 2.8, .16))] }, { etek: .24 })
};
// Penglai: bal rengi ağaç, seladon kuşak, çıtalı yelpaze yelken. Kırmızı ve koyu ağaç yok
const BAL = { govde: '#8a6b47', karina: '#2c2a24', guverte: '#8f7755', kusak: 0x55402b, demir: 0x8fa79a, ic: 0x6d553b, kapak: 0x7b603f, basamak: 0x9a7d58, direk: 0x7d6142, altin: 0xa98f55, halka: 0xa8bfae, cati: '#3d6a60' };
const PENGLAI = {
  jiao: gemi('Jiao Akıncısı', 1.38, 1.3, 'jiao', INCE({ tohum: 107, en: 2.39, basKalkis: 1.8, kicKalkis: 1.95, pruvaYatik: 4.64, renk: boyali(BAL, '#3d6a60'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.12, x1: 1.87, olcek: .82, kundak: false } }), { direkler: [DS(4.37, 14.6, .62), DS(-1.09, 20.4, .82)], yelpaze: [{ x: 4.37, en: 9.4, cita: 6, alt: 2.2 }, { x: -1.09, en: 13.4, cita: 7, alt: 2.0 }] }),
  bixi: gemi('Bixi Zırhlısı', 1.56, 1.6, 'bixi', AGIR({ tohum: 109, en: 3.4, basKalkis: 1.8, kicKalkis: 2.1, renk: boyali({ ...BAL, govde: '#7d6243', alt: '#a98f55' }, '#35594f'), kamara: { x0: -5.19, x1: -2.91, en: 1.7, duvar: .85, kaburga: 4 } }), { flama: .9, direkler: [DS(4.54, 17.6, .8), DS(-1.27, 23.4, 1.0)], yelpaze: [{ x: 4.54, en: 10.9, cita: 6, alt: 2.4 }, { x: -1.27, en: 15.04, cita: 8, alt: 2.4 }] }),
  turna: gemi('Turna Amirali', 1.84, 2.0, 'turna', HEYBET({ tohum: 113, basKalkis: 2.05, kicKalkis: 2.4, renk: boyali({ ...BAL, govde: '#94744d', alt: '#b59a5e' }, '#33564e') }), { flama: 1, direkler: [DS(5.55, 18.8, .82), DS(0.14, 26.2, 1.06), DS(-5.55, 17.4, .76)], yelpaze: [{ x: 5.55, en: 10.72, cita: 6, alt: 2.4 }, { x: 0.14, en: 15.79, cita: 8, alt: 2.6 }, { x: -5.55, en: 9.59, cita: 6, alt: 1.8 }] }),
  kunpeng: gemi('Kunpeng Kalyonu', 1.50, 1.7, 'turna', HEYBET({ tohum: 229, basKalkis: 2.1, kicKalkis: 2.5, renk: boyali({ ...BAL, govde: '#7a5f41', alt: '#b59a5e' }, '#2f5a50') }), { flama: 1, direkler: [DS(6.0, 19.6, .86), DS(0, 26.6, 1.1), DS(-6.4, 18.2, .8)], yelpaze: [{ x: 6.0, en: 11.4, cita: 6, alt: 2.4 }, { x: 0, en: 16.4, cita: 8, alt: 2.6 }, { x: -6.4, en: 10.4, cita: 6, alt: 1.8 }] })
};
// Unutulmuşlar: Kara Lotus ince ve uzun, taç yaprağı gibi şişkin kenarlı yelken; Kızıl Jaguar alçak, geniş, demir mahmuzlu, üstü geniş yelken
const OBSIDYEN = { govde: '#2b322f', karina: '#121615', guverte: '#57574a', kusak: 0x171c1a, demir: 0x93a59a, ic: 0x323a35, kapak: 0x38423c, basamak: 0x5d6457, direk: 0x3f443c, altin: 0xa38f5c, halka: 0xa9b8ae, cati: '#24443a' };
const KIL = { govde: '#5c3b2d', karina: '#1f1816', guverte: '#6d5642', kusak: 0x2a1d18, demir: 0x7f7a72, ic: 0x4a342a, kapak: 0x523a2d, basamak: 0x765a45, direk: 0x523c2d, altin: 0xa57c42, halka: 0x9a948a, cati: '#5a2c20' };
const YAP = [0x26302c, 0x84978b], TAC = { yan: .10 };
const ORMAN = {
  lotus1: gemi('Kül Lotusu Gözcüsü', 1.24, 1.4, 'lotus1', INCE({ tohum: 127, en: 2.27, basKalkis: 1.55, kicBodoslama: 0, renk: boyali({ ...OBSIDYEN, govde: '#4a4e45' }, '#33443b'), ekGovde: EK.yaprak(...YAP) }), { direkler: [D(1.25, 21.6, .74, kat(.96, .70, 9.6, 11.2, 2.9, .16))], randa: { boy: 6.2, alt: 3.0, tepeT: .7, derin: .5 } }, { ...TAC, etek: .26 }),
  lotus2: gemi('Kor Lotus Akıncısı', 1.32, 1.1, 'lotus2', INCE({ tohum: 131, en: 2.29, kicBodoslama: 0, renk: boyali({ ...OBSIDYEN, govde: '#37413b' }, '#22433a'), ekGovde: EK.yaprak(...YAP) }), { direkler: [D(3.59, 19.6, .72, kat(.96, .69, 8.8, 10.4, 2.7, .15)), D(-2.34, 23.6, .82, kat(.96, .71, 10.6, 12.4, 3.1, .17))] }, { ...TAC, etek: .24 }),
  lotus3: gemi('Gölge Lotus Korveti', 1.45, 1.44, 'lotus3', AGIR({ tohum: 137, en: 2.6, yuk: 3.3, kicBodoslama: 0, renk: boyali({ ...OBSIDYEN, alt: '#4f6a5e' }, '#1a2b26'), ekGovde: EK.yaprak(...YAP) }), { direkler: [D(4.69, 22.0, .78, kat(.96, .67, 9.8, 11.4, 2.9, .16)), D(-0.71, 26.6, .92, kat(.96, .70, 12.0, 14.0, 3.5, .18)), D(-5.68, 16.4, .66)], gaff: [{ x: -5.68, alt: 3.0, ust: 10.2, en: 4.4, enUst: 4.2, kalkis: 3.0, derin: .45 }] }, { ...TAC, etek: .22 }),
  lotus4: gemi('Kara Lotus Hükümdarı', 1.70, 1.52, 'lotus4', HEYBET({ tohum: 139, en: 3.3, kicBodoslama: 0, renk: boyali({ ...OBSIDYEN, govde: '#1f2523', alt: '#a38f5c' }, '#161c1b'), ekGovde: EK.yaprak(0x1c2422, 0xa38f5c) }), { flama: 1, direkler: [D(5.14, 25.0, .86, kat(.96, .67, 11.4, 13.0, 3.2, .18)), D(-0.42, 30.4, 1.0, kat(.96, .70, 13.8, 16.0, 3.9, .20)), D(-5.55, 22.4, .76, kat(.96, .62, 9.6, 11.0, 2.7, .15))] }, { ...TAC, etek: .20 }),
  kizil1: gemi('Jaguar Akıncısı', 1.38, 1.04, 'kizil1', INCE({ tohum: 149, en: 2.8, basKalkis: 1.3, kicKalkis: 1.3, pruvaYatik: 2.88, renk: boyali(KIL, '#3a2620'), ekGovde: EK.mahmuz(3.0) }), { direkler: [D(3.43, 17.4, .74, kat(.95, .58, 13.6, 12.6, 2.9, .17)), D(-2.34, 19.6, .82, kat(.955, .60, 15.4, 14.2, 3.2, .18))] }, { etek: .28 }),
  kizil2: gemi('Boitatá Kalyonu', 1.52, 1.2, 'kizil2', AGIR({ tohum: 151, en: 3.4, basKalkis: 1.35, kicKalkis: 1.5, pruvaYatik: 2.68, nervur: [.36, .52, .68, .83], renk: boyali({ ...KIL, govde: '#4a2f25', alt: '#8a6337' }, '#2a1d19'), ekGovde: EK.mahmuz(3.6) }), { flama: .9, direkler: [D(4.26, 20.0, .86, kat(.95, .58, 15.2, 14.2, 3.2, .18)), D(-1.42, 22.8, .98, kat(.955, .60, 17.4, 16.2, 3.6, .20)), D(-6.11, 15.0, .7)], gaff: [{ x: -6.11, alt: 2.8, ust: 9.2, en: 4.4, enUst: 4.2, kalkis: 2.2, derin: .45 }] }, { etek: .26 }),
  kizil3: gemi('Jaguar Reis', 1.74, 1.38, 'kizil3', HEYBET({ tohum: 157, en: 3.75, basKalkis: 1.5, kicKalkis: 1.8, pruvaYatik: 2.96, nervur: [.36, .52, .68, .83], renk: boyali({ ...KIL, govde: '#33211b', alt: '#a57c42' }, '#5a2c20'), ekGovde: EK.mahmuz(4.2) }), { flama: 1, direkler: [D(4.86, 22.8, .9, kat(.95, .59, 16.2, 15.0, 3.4, .19)), D(-0.69, 26.6, 1.04, kat(.955, .62, 18.8, 17.4, 3.9, .21)), D(-5.83, 19.2, .78, kat(.95, .50, 13.2, 12.2, 2.7, .16))] }, { etek: .24 })
};
// Donmuş Kuzey: buz mavisi kumaş, iki katlı yelken; Muhafız demir buzkıran burunlu, bordası sarkıtlı
const BUZUL = { govde: '#56616a', karina: '#1c2327', guverte: '#6d7170', kusak: 0x2b353c, demir: 0x9db0ba, ic: 0x465057, kapak: 0x4b565e, basamak: 0x707a80, direk: 0x545c60, altin: 0x8fa3ae, halka: 0xb9ccd6, cati: '#2f4a5c' };
const AYAZ = {
  akinci: gemi('Skadi Korsanı', 1.40, 1.24, 'akinci', INCE({ tohum: 163, en: 2.37, pruvaYatik: 4.96, renk: boyali({ ...BUZUL, govde: '#66727a' }, '#3f5a6b'), ekGovde: EK.buz() }), { direkler: [D(2.03, 25.0, .84, ustKat(.97, .27, 9.0, 11.2, 1.7, .13), kat(.72, .46, 12.4, 14.4, 3.2, .18)), D(-4.52, 14.8, .6)], gaff: [{ x: -4.52, alt: 2.7, ust: 9.4, en: 4.5, enUst: 3.8, kalkis: 2.8, derin: .45 }] }, { etek: .20 }),
  muhafiz: gemi('Jotun Muhafızı', 1.55, 1.36, 'muhafiz', AGIR({ tohum: 167, en: 3.3, pruvaYatik: 4.51, renk: boyali({ ...BUZUL, alt: '#8fb4c6' }, '#2b4454'), ekGovde: ekler(EK.mahmuz(3.4, 0x8fa3ae), EK.buz()) }), { flama: .9, direkler: [D(4.54, 24.6, .88, ustKat(.97, .27, 9.4, 11.6, 1.8, .14), kat(.72, .455, 13.0, 14.8, 3.2, .18)), D(-1.14, 28.8, 1.0, ustKat(.97, .27, 10.8, 13.4, 2.0, .15), kat(.72, .475, 15.2, 17.2, 3.8, .20)), D(-5.96, 16.6, .7)], gaff: [{ x: -5.96, alt: 3.0, ust: 10.4, en: 4.57, enUst: 4.2, kalkis: 2.8, derin: .45 }] }),
  ymir: gemi('Ymir Kalyonu', 1.50, 1.5, 'muhafiz', HEYBET({ tohum: 233, renk: boyali({ ...BUZUL, govde: '#4a565f', alt: '#a9c8d6', lombarDemir: true }, '#233a49'), ekGovde: ekler(EK.mahmuz(3.8, 0x8fa3ae, 1.5), EK.buz()) }), { flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), D(-6.3, 21.0, .82, kat(.955, .54, 11.6, 13.2, 2.8, .16))] })
};
// Santorini: kireç beyazı borda, Ege mavisi kuşak, ince altın
const KIREC = { govde: '#b9ae9a', karina: '#28394a', guverte: '#8f7a5e', kusak: 0x5a4a38, demir: 0xb39a62, ic: 0x7f6f5a, kapak: 0x8a7860, basamak: 0xa39074, direk: 0x7a6248, altin: 0xb8944f, halka: 0xcdb479, cati: '#2b6796' };
const EGE = {
  gozcu: gemi('İkaros Gözcüsü', 1.12, 0.95, 'gozcu', INCE({ tohum: 173, en: 2.34, renk: boyali(KIREC, '#3f6b88') }), { direkler: [D(1.4, 20.0, .74, kat(.955, .62, 11.8, 13.8, 3.1, .17))], randa: { boy: 6.4, alt: 2.8, tepeT: .74, derin: .5 } }, { etek: .24 }),
  egefirkateyn: gemi('Triton Fırkateyni', 1.30, 1.04, 'egefirkateyn', AGIR({ tohum: 179, en: 2.8, yuk: 3.4, renk: boyali({ ...KIREC, alt: '#b8944f' }, '#34597a') }), { direkler: [D(3.98, 22.0, .8, kat(.955, .60, 12.4, 14.4, 3.2, .17)), D(-2.13, 25.4, .92, kat(.96, .63, 14.4, 16.6, 3.6, .19))], randa: { boy: 6.6, alt: 4.6, tepeT: .74, derin: .5 } }, { etek: .22 }),
  egekalyon: gemi('Poseidon Kalyonu', 1.50, 1.08, 'egekalyon', SANCAK({ tohum: 181, en: 3.3, top: { n: 3, x0: -3.47, x1: 2.63 }, renk: boyali({ ...KIREC, govde: '#c0b5a1', alt: '#b8944f' }, '#2b4a66') }), { flama: 1, direkler: [D(5, 25.6, .88, ustKat(.97, .25, 9.8, 12.0, 1.8, .14), kat(.735, .475, 13.6, 15.4, 3.3, .18)), D(-0.55, 30.2, 1.02, ustKat(.97, .25, 11.6, 14.2, 2.1, .15), kat(.735, .50, 16.0, 18.2, 3.9, .20)), D(-5.7, 18.4, .74)], gaff: [{ x: -5.7, alt: 3.2, ust: 11.6, en: 4.4, enUst: 4.0, kalkis: 2.8, derin: .45 }] }),
  talos: gemi('Talos Zırhlısı', 1.55, 1.3, 'egekalyon', HEYBET({ tohum: 239, renk: boyali({ ...KIREC, govde: '#c4b9a5', alt: '#a8783c', demir: 0xa8783c }, '#24506f'), ekGovde: EK.mahmuz(3.0, 0xa8783c, 1.5) }), { flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), D(-6.3, 19.0, .78)], gaff: [{ x: -6.3, alt: 3.0, ust: 11.6, en: 4.6, enUst: 4.2, kalkis: 2.8, derin: .45 }] })
};
// Abisin Laneti: Batık İmparatorluk. Bazalt borda, tuzlu demir, kendi çapasına zincirli
const BAZALT = { govde: '#3d4a4c', karina: '#12191b', guverte: '#5f665f', kusak: 0x1c2527, demir: 0x86999a, ic: 0x374243, kapak: 0x3d494a, basamak: 0x616d6c, direk: 0x465050, altin: 0x7f9a98, halka: 0x9fb8b8, cati: '#204a50' };
const ABIS = {
  zincirli: gemi('Zincirli', 1.38, 1.4, 'zincirli', INCE({ tohum: 191, en: 2.6, renk: boyali(BAZALT, '#1f3c43'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.12, x1: 2.03, olcek: .86, kundak: false }, ekGovde: EK.zincir() }), { direkler: [D(3.74, 20.0, .76, kat(.955, .64, 11.6, 13.6, 3.0, .16)), D(-2.34, 23.4, .86, kat(.96, .66, 13.6, 15.8, 3.4, .18))] }, { etek: .24 }),
  batikcan: gemi('Batık Çan', 1.58, 1.7, 'batikcan', AGIR({ tohum: 193, en: 3.4, nervur: [.36, .52, .68, .83], renk: boyali({ ...BAZALT, alt: '#5f7b7c' }, '#1b3036'), ekGovde: EK.zincir(0x7b8e8f) }), { flama: .9, direkler: [D(4.54, 22.8, .88, kat(.955, .60, 13.8, 15.6, 3.3, .18)), D(-1.27, 27.0, 1.0, kat(.96, .63, 16.2, 18.4, 3.9, .20)), D(-5.96, 16.8, .72)], gaff: [{ x: -5.96, alt: 3.0, ust: 10.6, en: 4.57, enUst: 4.2, kalkis: 2.8, derin: .45 }] }),
  yarimtac: gemi('Yarım Taç', 1.86, 2.1, 'yarimtac', HEYBET({ tohum: 197, basKalkis: 1.9, kicKalkis: 2.1, fener: [], renk: boyali({ ...BAZALT, govde: '#2e393b', alt: '#b9ab84' }, '#17363c'), ekGovde: ekler(EK.zincir(0x8fa3a3), EK.kule(2.2, 1.0)) }), { flama: 1, direkler: [D(5.14, 26.8, .9, ustKat(.97, .25, 10.4, 12.6, 1.9, .14), kat(.735, .48, 14.4, 16.2, 3.4, .19)), D(-0.55, 32.0, 1.06, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .505, 16.8, 19.2, 4.1, .21)), D(-5.83, 22.6, .8, kat(.955, .56, 11.0, 12.6, 2.8, .16))] }, { fenerCami: 'abis' }),
  batiktaht: gemi('Batık Taht', 1.55, 1.8, 'yarimtac', HEYBET({ tohum: 241, renk: boyali({ ...BAZALT, govde: '#354245', alt: '#8fa3a3' }, '#17363c'), ekGovde: EK.zincir(0x8fa3a3) }), { flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), D(-6.3, 21.0, .82, kat(.955, .54, 11.6, 13.2, 2.8, .16))] })
};
// ---- 15 HARİTANIN SON SEKİZ AİLESİ ---- Ortak armalar: iki katlı ağır arma ve üç direkli sancak arması
const AGIR_ARMA = (arka, o = {}) => ({ flama: 1, direkler: [D(5.7, 24.8, .92, ustKat(.97, .25, 10.4, 12.8, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.5, .19)), D(-0.4, 29.6, 1.08, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .50, 17.0, 19.4, 4.2, .21)), arka], ...o });
const KARE_ARKA = D(-6.3, 21.0, .82, kat(.955, .54, 11.6, 13.2, 2.8, .16)), YAN_ARKA = { x: -6.3, alt: 3.0, ust: 11.6, en: 4.6, enUst: 4.2, kalkis: 2.8, derin: .45 };
// Endülüs: güneşte solmuş meşe, kobalt kuşak, portakal çizgi. Karavel arması: önde kare, kıçta Latin yelken
const MESE = { govde: '#7a5a43', karina: '#242a30', guverte: '#8d7454', kusak: 0x3b2a20, demir: 0xa88a5c, ic: 0x5e4836, kapak: 0x6a5039, basamak: 0x8a6f50, direk: 0x6c523a, altin: 0xb38a4a, halka: 0xc0a26c, cati: '#7f3a26' };
const LATINLI = { sadeLatin: true };
const ENDULUS = {
  hesperia: gemi('Altın Elma Korsanı', 1.34, 1.1, 'hesperia', INCE({ tohum: 251, en: 2.4, renk: boyali(MESE, '#2c4f7e') }), { direkler: [D(2.5, 21.4, .8, kat(.955, .62, 12.6, 14.8, 3.3, .18)), DS(-4.0, 14.0, .6)], latin: [{ x: -4.0, en: 9.6, alt: 1.6, derin: 1.0 }] }, { ...LATINLI, etek: .24 }),
  kalpe: gemi('Herkül Zırhlısı', 1.50, 1.4, 'sutun', AGIR({ tohum: 257, en: 3.05, renk: boyali({ ...MESE, govde: '#8a6a50', alt: '#c07a34' }, '#29496f') }), { flama: .9, direkler: [D(4.6, 21.8, .84, kat(.955, .59, 12.8, 14.8, 3.2, .17)), D(-1.0, 26.2, .96, kat(.96, .62, 15.0, 17.2, 3.8, .19)), DS(-6.0, 15.6, .68)], latin: [{ x: -6.0, en: 9.4, alt: 1.6, derin: 1.0 }] }, LATINLI),
  ladon: gemi('Ladon Kalyonu', 1.48, 1.5, 'sutun', HEYBET({ tohum: 263, renk: boyali({ ...MESE, govde: '#5f4433', alt: '#c07a34', lombarDemir: true }, '#26436a'), ekGovde: EK.mahmuz(3.2, 0xa88a5c, 1.5) }), AGIR_ARMA(DS(-6.4, 17.0, .76), { latin: [{ x: -6.4, en: 10.2, alt: 1.5, derin: 1.1 }] }), LATINLI),
  geryon: gemi('Geryon Reis', 1.76, 1.7, 'sutun', HEYBET({ tohum: 269, basKalkis: 1.95, kicKalkis: 2.2, renk: boyali({ ...MESE, govde: '#6f3428', alt: '#d0913f' }, '#24406a') }), { flama: 1, direkler: [D(5.2, 25.4, .9, kat(.955, .60, 14.0, 16.2, 3.5, .18)), D(-0.6, 30.2, 1.04, kat(.96, .64, 16.4, 19.0, 4.1, .21)), DS(-6.2, 18.0, .78)], latin: [{ x: -6.2, en: 10.8, alt: 1.8, derin: 1.1 }] }, LATINLI)
};
// Mısır: sedir ve altın kum, turkuaz kuşak; alçak ve çok geniş yelken, kıçta papirüs sütunları
const SEDIR = { govde: '#9a7448', karina: '#2a2f33', guverte: '#a88a5e', kusak: 0x5a3d25, demir: 0xb2924e, ic: 0x775a38, kapak: 0x84643d, basamak: 0xa98a5c, direk: 0x846443, altin: 0xc09a4c, halka: 0xcbb06c, cati: '#1f7c78' };
const MISIR = {
  skarabe: gemi('Skarabe Yağmacısı', 1.34, 1.2, 'skarabe', INCE({ tohum: 271, en: 2.4, renk: boyali({ ...SEDIR, alt: '#a63f28' }, '#1c6a68'), ekGovde: EK.papirus(1.5) }), { direkler: [D(.8, 20.8, .86, kat(.95, .56, 16.0, 17.4, 3.5, .19))] }, { etek: .26 }),
  sobek: gemi('Sobek Kadırgası', 1.52, 1.5, 'kobra', AGIR({ tohum: 277, en: 3.2, renk: boyali({ ...SEDIR, govde: '#86633c', alt: '#c09a4c' }, '#19605e'), ekGovde: ekler(EK.papirus(2.4), EK.mahmuz(3.4, 0xb2924e, 1.4)) }), { flama: .9, direkler: [D(3.9, 20.4, .88, kat(.95, .57, 15.0, 16.4, 3.3, .18)), D(-2.4, 23.4, 1.0, kat(.955, .59, 17.4, 19.0, 3.8, .20))] }, { etek: .25 }),
  ammit: gemi('Ammit Kalyonu', 1.48, 1.6, 'kobra', HEYBET({ tohum: 281, renk: boyali({ ...SEDIR, govde: '#6d4f31', alt: '#c09a4c', lombarDemir: true }, '#8e3524'), ekGovde: ekler(EK.papirus(2.4), EK.mahmuz(3.8, 0xb2924e, 1.5)) }), { flama: 1, direkler: [D(5.4, 23.0, .92, kat(.95, .59, 16.0, 17.6, 3.6, .19)), D(-0.9, 26.8, 1.06, kat(.955, .61, 18.8, 20.6, 4.2, .21)), D(-6.4, 17.6, .8, kat(.95, .52, 12.0, 13.2, 2.6, .16))] }, { etek: .23 }),
  apofis: gemi('Kaos Kaptanı Apofis', 1.78, 1.8, 'kobra', HEYBET({ tohum: 283, basKalkis: 2.0, kicKalkis: 2.3, renk: boyali({ ...SEDIR, govde: '#a27c4c', alt: '#1f7c78' }, '#1b3558'), ekGovde: EK.papirus(3.0, 0x1f7c78, 0xd0a850) }), { flama: 1, direkler: [D(5.3, 24.4, .92, kat(.95, .60, 16.4, 18.0, 3.7, .19)), D(-0.8, 28.6, 1.08, kat(.955, .62, 19.4, 21.4, 4.4, .22)), D(-6.2, 18.6, .8, kat(.95, .53, 12.4, 13.6, 2.7, .16))] }, { etek: .22 })
};
// Batı Afrika: koyu iroko, laterit ve çivit; küpeştede dokuma kalkanlar, eteği geniş yelken
const IROKO = { govde: '#4d3426', karina: '#1c1918', guverte: '#7a5f45', kusak: 0x261a14, demir: 0xa98443, ic: 0x3f2c21, kapak: 0x493326, basamak: 0x745a41, direk: 0x4f3a2b, altin: 0xb98a3a, halka: 0xc39c50, cati: '#27357a' }, KALKAN = [0xb4482a, 0xd9a03a, 0x27357a, 0xded0ac];
const AFRIKA = {
  agoren: gemi('Anansi Korsanı', 1.34, 1.2, 'baobab', INCE({ tohum: 293, en: 2.45, renk: boyali(IROKO, '#8a3b22'), ekGovde: EK.kalkan(KALKAN, 7, .18, .74) }), { direkler: [D(3.2, 18.8, .74, kat(.955, .60, 11.0, 14.0, 3.0, .16)), D(-2.6, 21.6, .82, kat(.96, .62, 12.6, 16.0, 3.4, .17))] }, { etek: .26 }),
  ninkinanka: gemi('Nanka Kalyonu', 1.52, 1.5, 'anansi', AGIR({ tohum: 307, en: 3.25, renk: boyali({ ...IROKO, govde: '#5b3a28', alt: '#b98a3a' }, '#27357a'), ekGovde: EK.kalkan(KALKAN, 8, .22, .74) }), { flama: .9, direkler: [D(4.5, 21.6, .86, kat(.955, .59, 12.4, 15.6, 3.3, .17)), D(-1.2, 25.8, .98, kat(.96, .62, 14.4, 18.2, 3.9, .19)), D(-6.0, 15.4, .7)], gaff: [{ x: -6.0, alt: 2.8, ust: 9.8, en: 4.6, enUst: 4.1, kalkis: 2.6, derin: .45 }] }, { etek: .24 }),
  sasabonsam: gemi('Sasabonsam Zırhlısı', 1.48, 1.6, 'anansi', HEYBET({ tohum: 311, renk: boyali({ ...IROKO, govde: '#3a2820', alt: '#b4482a', lombarDemir: true }, '#1d2756'), ekGovde: ekler(EK.kalkan(KALKAN, 8, .22, .72), EK.mahmuz(3.4, 0xa98443, 1.5)) }), AGIR_ARMA(D(-6.3, 19.0, .78), { gaff: [YAN_ARKA] })),
  anansi: gemi('Kaptan Anansi', 1.78, 1.8, 'anansi', HEYBET({ tohum: 313, basKalkis: 1.95, kicKalkis: 2.2, renk: boyali({ ...IROKO, govde: '#472f23', alt: '#d0a040' }, '#27357a'), ekGovde: EK.kalkan(KALKAN, 9, .20, .74) }), { flama: 1, direkler: [D(5.2, 25.0, .9, kat(.955, .60, 13.6, 17.0, 3.6, .18)), D(-0.7, 29.8, 1.04, kat(.96, .64, 16.0, 20.0, 4.2, .21)), D(-6.0, 20.6, .78, kat(.955, .55, 11.0, 13.6, 2.8, .16))] })
};
// Sibirya: isli kütük, kızılcık kuşak; pruvasında mamut dişi
const KUTUK = { govde: '#4b3a2e', karina: '#17181a', guverte: '#6b5a48', kusak: 0x231c18, demir: 0x8b8f8c, ic: 0x3d3027, kapak: 0x46382d, basamak: 0x6a5846, direk: 0x4f4032, altin: 0xb08a48, halka: 0xa7aaa4, cati: '#3f6f80' };
const SIBIRYA = {
  samur: gemi('Ateş Kuşu Akıncısı', 1.38, 1.2, 'ateskusu', INCE({ tohum: 317, en: 2.6, renk: boyali(KUTUK, '#5a2620'), ekGovde: EK.dis(3.4, .30) }), { direkler: [D(1.2, 23.4, .88, kat(.955, .66, 14.0, 16.4, 3.7, .19))], randa: { boy: 6.4, alt: 2.8, tepeT: .7, derin: .5 } }, { etek: .24 }),
  morozko: gemi('Morozko Buzkıranı', 1.52, 1.5, 'mamut', AGIR({ tohum: 331, en: 3.3, renk: boyali({ ...KUTUK, alt: '#3f6f80' }, '#4c2020'), ekGovde: EK.dis(4.4, .38) }), { flama: .9, direkler: [D(4.3, 22.2, .88, kat(.955, .60, 13.6, 15.6, 3.4, .18)), D(-1.6, 26.8, 1.0, kat(.96, .64, 16.0, 18.4, 4.0, .20)), D(-6.1, 15.6, .7)], gaff: [{ x: -6.1, alt: 2.8, ust: 9.8, en: 4.5, enUst: 4.1, kalkis: 2.4, derin: .45 }] }),
  mamutgemi: gemi('Mamut Kalyonu', 1.52, 1.7, 'mamut', HEYBET({ tohum: 337, en: 3.7, renk: boyali({ ...KUTUK, govde: '#3b2e26', alt: '#8b8f8c', lombarDemir: true }, '#4c2020'), ekGovde: EK.dis(5.6, .50) }), AGIR_ARMA(KARE_ARKA)),
  koscey: gemi('Ölümsüz Kaptan Koşçey', 1.80, 1.8, 'mamut', HEYBET({ tohum: 347, basKalkis: 2.0, kicKalkis: 2.2, renk: boyali({ ...KUTUK, govde: '#2e2a2a', alt: '#b08a48' }, '#5a2620'), ekGovde: EK.dis(5.2, .44) }), { flama: 1, direkler: [D(5.2, 25.6, .9, kat(.955, .61, 14.2, 16.4, 3.6, .18)), D(-0.6, 30.6, 1.06, kat(.96, .65, 16.8, 19.4, 4.3, .21)), D(-6.0, 21.0, .8, kat(.955, .56, 11.4, 13.0, 2.8, .16))] })
};
// Kanada: ahır kızılı borda, ladin yeşili kuşak; iki katlı yelken, kıçta yan yelken, pruvada boynuz
const AHIR = { govde: '#7a3529', karina: '#1d2327', guverte: '#84694c', kusak: 0x33211a, demir: 0x8f938c, ic: 0x5c3a2a, kapak: 0x6a3d2d, basamak: 0x80664a, direk: 0x6a523a, altin: 0xb5893c, halka: 0xa9aca4, cati: '#1e3f38' };
const KANADA = {
  lupgaru: gemi('Kurtadam Korsanı', 1.34, 1.2, 'kano', INCE({ tohum: 349, en: 2.35, renk: boyali({ ...AHIR, govde: '#5f4a36' }, '#7a2e22') }), { direkler: [D(2.4, 23.8, .82, ustKat(.97, .25, 8.8, 10.8, 1.7, .13), kat(.735, .47, 12.2, 14.2, 3.2, .18)), D(-4.2, 16.0, .62)], gaff: [{ x: -4.2, alt: 2.6, ust: 10.0, en: 5.4, enUst: 4.4, kalkis: 2.8, derin: .5 }] }, { etek: .22 }),
  sasquatch: gemi('Sasquatch Kalyonu', 1.52, 1.5, 'vendigo', AGIR({ tohum: 353, en: 3.3, renk: boyali({ ...AHIR, alt: '#c08a34' }, '#1f423a') }), { flama: .9, direkler: [D(4.5, 24.2, .88, ustKat(.97, .25, 9.4, 11.6, 1.8, .14), kat(.735, .47, 13.0, 15.0, 3.2, .18)), D(-1.2, 28.4, 1.0, ustKat(.97, .25, 10.8, 13.4, 2.0, .15), kat(.735, .49, 15.2, 17.4, 3.8, .20)), D(-6.0, 16.6, .7)], gaff: [{ x: -6.0, alt: 3.0, ust: 10.6, en: 4.7, enUst: 4.2, kalkis: 2.8, derin: .45 }] }),
  vendigo: gemi('Wendigo Yağmacısı', 1.48, 1.6, 'vendigo', HEYBET({ tohum: 359, renk: boyali({ ...AHIR, govde: '#4a2a22', alt: '#a9aca4', lombarDemir: true }, '#1a3630'), ekGovde: EK.boynuz(1.05) }), AGIR_ARMA(D(-6.3, 19.0, .78), { gaff: [YAN_ARKA] })),
  lanetlikano: gemi('Şeytanın Kaptanı', 1.80, 1.8, 'vendigo', HEYBET({ tohum: 367, basKalkis: 2.0, kicKalkis: 2.1, renk: boyali({ ...AHIR, govde: '#86392a', alt: '#d0963a' }, '#1e3f38'), ekGovde: EK.boynuz(1.15) }), { flama: 1, direkler: [D(5.2, 26.6, .9, ustKat(.97, .25, 10.4, 12.6, 1.9, .14), kat(.735, .48, 14.4, 16.4, 3.4, .19)), D(-0.6, 31.6, 1.06, ustKat(.97, .25, 12.2, 15.0, 2.2, .16), kat(.735, .505, 16.8, 19.2, 4.1, .21)), D(-6.0, 22.0, .8, kat(.955, .56, 11.0, 12.6, 2.8, .16))] })
};
// Muson: cilalı tik, yağmur ormanı yeşili; önde kare, arkada büyük yan yelken, uzun civadra (pinisi). Kasarada siyah lif çatı
const CILA = { govde: '#94683c', karina: '#22251f', guverte: '#a07c4e', kusak: 0x3a2a1a, demir: 0xa08a50, ic: 0x6d4e2f, kapak: 0x7b5833, basamak: 0x9c7a50, direk: 0x7d5c39, altin: 0xb9934a, halka: 0xbfa468, cati: '#26231f' }, PINISI = { aci: .30, boy: 7.6, ileri: 1.0, flokArka: 2.8, flokDerin: 1.5 };
const MUSON = {
  kris: gemi('Kaplan Korsanı', 1.34, 1.3, 'kris', INCE({ tohum: 373, en: 2.25, pruvaYatik: 5.2, renk: boyali(CILA, '#1f5239'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.1, x1: 2.0, olcek: .84, kundak: false } }), { direkler: [D(2.6, 21.6, .8, kat(.955, .60, 12.4, 14.6, 3.3, .18)), DS(-3.0, 18.4, .66)], gaff: [{ x: -3.0, alt: 2.6, ust: 12.0, en: 7.0, enUst: 5.6, kalkis: 3.2, derin: .8 }], civadra: PINISI }, { etek: .24 }),
  makara: gemi('Barong Kalyonu', 1.52, 1.6, 'kaplan', AGIR({ tohum: 379, en: 3.2, pruvaYatik: 5.0, renk: boyali({ ...CILA, govde: '#7f5832', alt: '#c0963f' }, '#1c4a33'), ekGovde: EK.semerCati() }), { flama: .9, direkler: [D(4.7, 22.6, .86, kat(.955, .60, 13.4, 15.6, 3.4, .18)), D(-1.0, 26.4, 1.0, kat(.96, .63, 15.8, 18.2, 3.9, .20))], civadra: PINISI }),
  naga: gemi('Naga Zırhlısı', 1.48, 1.7, 'kaplan', HEYBET({ tohum: 383, pruvaYatik: 5.2, renk: boyali({ ...CILA, govde: '#5e4128', alt: '#c0963f', lombarDemir: true }, '#173d2a'), ekGovde: ekler(EK.semerCati(), EK.mahmuz(3.2, 0xa08a50, 1.6)) }), { flama: 1, direkler: [D(5.6, 25.4, .92, ustKat(.97, .25, 10.6, 13.0, 1.9, .14), kat(.735, .48, 14.8, 16.8, 3.6, .19)), D(-0.8, 30.0, 1.1, ustKat(.97, .25, 12.6, 15.4, 2.2, .16), kat(.735, .50, 17.6, 20.0, 4.3, .21))], civadra: PINISI }),
  harimau: gemi('Kaplan Kaptan', 1.80, 1.9, 'kaplan', HEYBET({ tohum: 389, basKalkis: 2.05, kicKalkis: 2.3, pruvaYatik: 5.2, renk: boyali({ ...CILA, govde: '#9c6d3e', alt: '#cf5526' }, '#1d1b18'), ekGovde: EK.semerCati(0x26231f, 0xc59a4e) }), { flama: 1, direkler: [D(5.4, 26.2, .94, kat(.955, .62, 15.0, 17.4, 3.7, .19)), D(-1.0, 31.0, 1.1, kat(.96, .65, 17.8, 20.6, 4.5, .22))], civadra: PINISI })
};
// Japonya: is karası sedir, kiraz kızılı kuşak; düz kenarlı tek yelken, güvertede kiremit çatılı savaş köşkü
const IS = { govde: '#443833', karina: '#17171a', guverte: '#85705a', kusak: 0x1f1a1a, demir: 0x8d8a86, ic: 0x3c322d, kapak: 0x453934, basamak: 0x7d6a55, direk: 0x6a5546, altin: 0xb08c4c, halka: 0xa8a49c, cati: '#59616a' }, HAKAMA = { yan: -.02 };
const JAPONYA = {
  kitsune: gemi('Kitsune Kaçakçısı', 1.36, 1.3, 'kitsune', INCE({ tohum: 397, en: 2.35, renk: boyali({ ...IS, govde: '#5c4a40' }, '#5c2230'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.1, x1: 2.0, olcek: .84, kundak: false } }), { direkler: [D(1.4, 23.4, .86, kat(.955, .66, 14.4, 15.4, 3.4, .19))] }, { ...HAKAMA, etek: .20 }),
  onigemi: gemi('Oni Zırhlısı', 1.54, 1.6, 'oni', AGIR({ tohum: 401, en: 3.35, izgara: [], renk: boyali({ ...IS, alt: '#8f3a4c' }, '#4a1d28'), ekGovde: EK.kosk(1.5, 3.8, 3.1, 1.8) }), { flama: .9, direkler: [D(4.8, 21.6, .86, kat(.955, .60, 13.4, 14.4, 3.1, .18)), D(-1.6, 27.0, 1.02, kat(.96, .64, 16.8, 18.0, 3.8, .20))] }, { ...HAKAMA, etek: .20 }),
  orochi: gemi('Orochi Kalyonu', 1.50, 1.7, 'oni', HEYBET({ tohum: 409, izgara: [], renk: boyali({ ...IS, govde: '#352d2b', alt: '#b08c4c', lombarDemir: true }, '#4a1d28'), ekGovde: ekler(EK.kosk(2.5, 4.0, 3.5, 1.9), EK.mahmuz(3.4, 0x8d8a86, 1.5)) }), { flama: 1, direkler: [D(5.8, 24.6, .92, kat(.955, .61, 14.8, 16.0, 3.4, .19)), D(-0.4, 29.6, 1.08, kat(.96, .65, 17.8, 19.2, 4.1, .21)), D(-6.3, 20.0, .8, kat(.955, .55, 11.6, 12.6, 2.6, .16))] }, { ...HAKAMA, etek: .18 }),
  umibozu: gemi('Kara Kaptan Umibozu', 1.84, 2.0, 'oni', HEYBET({ tohum: 419, basKalkis: 2.05, kicKalkis: 2.4, izgara: [], renk: boyali({ ...IS, govde: '#29262a', alt: '#a8596a' }, '#5e2030'), ekGovde: EK.kosk(2.4, 4.2, 3.5, 2.1, 0x2b2628, 0x2c3138) }), { flama: 1, direkler: [D(5.6, 25.4, .92, kat(.955, .62, 15.0, 16.2, 3.5, .19)), D(-0.5, 31.0, 1.1, kat(.96, .66, 18.2, 19.8, 4.3, .22)), D(-6.1, 20.8, .8, kat(.955, .56, 11.8, 12.8, 2.7, .16))] }, { ...HAKAMA, etek: .18 })
};
// Avustralya: kızıl jarrah, ağaç kabuğu gümüşü; beyaz mercan mahmuz
const JARRAH = { govde: '#6e3427', karina: '#1b2429', guverte: '#93795c', kusak: 0x2c1d18, demir: 0x9aa09b, ic: 0x54301f, kapak: 0x5f3526, basamak: 0x8d7458, direk: 0x8a7f70, altin: 0xb39a6a, halka: 0xb4b9b2, cati: '#8b8f8a' }, MERCAN = 0xd8c6ac;
const AVUSTRALYA = {
  vatoz: gemi('Vatoz Akıncısı', 1.36, 1.3, 'vatoz', INCE({ tohum: 421, en: 2.3, pruvaYatik: 4.8, renk: boyali({ ...JARRAH, alt: '#d58b76' }, '#1d3a52'), top: { ...ILK_UC.korvet.top, n: 3, x0: -3.1, x1: 2.0, olcek: .84, kundak: false } }), { direkler: [D(3.6, 19.8, .74, kat(.955, .60, 12.6, 14.6, 3.2, .17)), D(-2.4, 23.4, .84, kat(.96, .63, 14.8, 17.0, 3.7, .18))] }, { etek: .25 }),
  tuzludis: gemi('Timsah Zırhlısı', 1.54, 1.6, 'timsah', AGIR({ tohum: 431, en: 3.35, basKalkis: 1.5, renk: boyali({ ...JARRAH, alt: '#9aa09b' }, '#23313a'), ekGovde: EK.mahmuz(3.8, MERCAN, 1.2) }), { flama: .9, direkler: [D(4.4, 22.0, .88, kat(.955, .60, 13.8, 15.8, 3.4, .18)), D(-1.3, 26.4, 1.0, kat(.96, .63, 16.2, 18.6, 4.0, .20)), D(-6.0, 15.8, .7)], gaff: [{ x: -6.0, alt: 2.8, ust: 10.0, en: 4.6, enUst: 4.2, kalkis: 2.6, derin: .45 }] }, { etek: .23 }),
  bunyip: gemi('Bunyip Kalyonu', 1.50, 1.7, 'timsah', HEYBET({ tohum: 433, renk: boyali({ ...JARRAH, govde: '#4b261e', alt: '#9aa09b', lombarDemir: true }, '#1b282f'), ekGovde: EK.mahmuz(4.4, MERCAN, 1.4) }), AGIR_ARMA(KARE_ARKA)),
  terra: gemi('Kayıp Kıta Kaptanı', 1.86, 2.1, 'timsah', HEYBET({ tohum: 439, basKalkis: 2.05, kicKalkis: 2.3, renk: boyali({ ...JARRAH, govde: '#7d3a2a', alt: '#d98b35' }, '#1d3a52'), ekGovde: EK.mahmuz(3.6, MERCAN, 1.4) }), { flama: 1, direkler: [D(5.14, 26.8, .92, ustKat(.97, .25, 10.6, 12.8, 1.9, .14), kat(.735, .48, 14.6, 16.6, 3.5, .19)), D(-0.55, 32.0, 1.08, ustKat(.97, .25, 12.4, 15.2, 2.2, .16), kat(.735, .505, 17.2, 19.6, 4.2, .21)), D(-6.0, 22.4, .8, kat(.955, .56, 11.4, 13.0, 2.8, .16))] })
};
// Aile yelkenleri (kullanıcı seçimi): tek ad, ailenin bütün gemilerine takılır; iki yelkenli ailede [küçükler, büyükler, büyük gemiler].
// Değiştirmek için yalnız buradaki adı değiştir: 30 resmin hepsi AILE_YELKEN'de duruyor, numaralı tablo docs/npc-yelkenleri.jpg.
// Baharat üçgen yelkenlidir; ona yalnız `latin: true` olanlar uyar
const AILE_YELKENI = { sis: 'stav', baharat: ['bagla', 'gurab', ['gurab', 'suheyl', 'simurg']], firtina: 'enkaz', penglai: ['jiao', 'turna', ['turna', 'kunpeng']], lotus: ['lotus3', 'lotus4', ['lotus3', 'lotus4']], kizilbas: 'kizil1', kuzey: 'muhafiz', santorini: 'egefirkateyn', abis: 'yarimtac',
  endulus: ['hesperia', 'sutun', ['kalpe', 'ladon', 'geryon']], misir: ['skarabe', 'kobra', ['sobek', 'ammit', 'apofis']], afrika: ['baobab', 'anansi', ['ninkinanka', 'sasabonsam', 'anansi']], sibirya: ['ateskusu', 'mamut', ['morozko', 'mamutgemi', 'koscey']],
  kanada: ['kano', 'vendigo', ['sasquatch', 'vendigo', 'lanetlikano']], muson: ['kris', 'kaplan', ['makara', 'naga', 'harimau']], japonya: ['kitsune', 'oni', ['onigemi', 'orochi', 'umibozu']], avustralya: ['vatoz', 'timsah', ['tuzludis', 'bunyip', 'terra']] };
const yelkenSec = (y, gemi) => typeof y === 'string' ? y : y[2].includes(gemi) ? y[1] : y[0];
const aileYelkeni = (aile, gemiler) => Object.fromEntries(Object.entries(gemiler).map(([k, g]) => [k, { ...g, yelken: yelkenSec(AILE_YELKENI[aile], k) }]));
const { kizil1, kizil2, kizil3, ...LOTUS } = ORMAN;
export const AILE_GEMILERI = { ...aileYelkeni('sis', SIS_KURTLARI), ...aileYelkeni('baharat', BAHARAT), ...aileYelkeni('firtina', FIRTINA), ...aileYelkeni('penglai', PENGLAI), ...aileYelkeni('lotus', LOTUS), ...aileYelkeni('kizilbas', { kizil1, kizil2, kizil3 }),
  ...aileYelkeni('kuzey', AYAZ), ...aileYelkeni('santorini', EGE), ...aileYelkeni('abis', ABIS),
  ...aileYelkeni('endulus', ENDULUS), ...aileYelkeni('misir', MISIR), ...aileYelkeni('afrika', AFRIKA), ...aileYelkeni('sibirya', SIBIRYA), ...aileYelkeni('kanada', KANADA), ...aileYelkeni('muson', MUSON), ...aileYelkeni('japonya', JAPONYA), ...aileYelkeni('avustralya', AVUSTRALYA) };
// Kıç fenerinin camı: tek küçük ışıklı ağ. Kara Fener tuzağı kurulunca kehribardan kora döner (feneriKizart)
const CAM = { kehribar: new THREE.MeshBasicMaterial({ color: 0xffb04a }), kor: new THREE.MeshBasicMaterial({ color: 0xff3a1c }), abis: new THREE.MeshBasicMaterial({ color: 0x5fe9ee }) };
export const feneriKizart = (g, kor) => g.traverse(o => { if (o.userData.fenerCami) o.material = kor ? CAM.kor : CAM.kehribar; });

// Kumaş: oyundaki yeni gemilerle aynı iki yüzlü ışık; gölgede kalan yüz çamurlaşmaz
const kumasDepo = new Map();
function kumasAl(ad) {
  if (kumasDepo.has(ad)) return kumasDepo.get(ad);
  const s = aileYelkenResmi(ad), yelken = yuzIsigiEkle(new THREE.MeshStandardMaterial({ map: s.kare, roughness: .84, metalness: 0, vertexColors: true, side: THREE.DoubleSide }));
  yelken.userData.uYuz.value.set(...(s.yuz || [.62, .9]));
  const k = { yelken, flok: new THREE.MeshStandardMaterial({ map: s.flok, roughness: .88, metalness: 0, side: THREE.DoubleSide }), flama: new THREE.MeshStandardMaterial({ color: new THREE.Color(s.flama).multiplyScalar(.6), roughness: .85, side: THREE.DoubleSide }) };
  kumasDepo.set(ad, k); return k;
}
// Gemiye başka bir aile yelkeni takar; kumaşlar ortak depodan gelir
export function aileYelkeniTak(g, ad) {
  const yeni = kumasAl(ad);
  g.traverse(o => { if (o.isMesh) for (const k of kumasDepo.values()) for (const rol of ['yelken', 'flok', 'flama']) if (o.material === k[rol]) { o.material = yeni[rol]; return; } });
  return g;
}
const kaliplar = new Map();
export function aileGemiKalip(tip) {
  if (kaliplar.has(tip)) return kaliplar.get(tip);
  const t = AILE_GEMILERI[tip], p = t.govde, c = t.boy / t.olcek, kumas = kumasAl(t.yelken), ek = {}, { govde: ham, arma, boy, uclar } = ilkUcGemi({ ...p, ekGovde: h => { p.ekGovde?.(h); ek.cam = h.cam; ek.y = h.gy(0); } }), direkler = p.arma.direkler, kareler = direkler.flatMap(d => d.katlar);
  let govde = ham, i = 0;
  for (const o of arma.grup.children) {
    const ad = o.userData.kumas; if (!ad) continue;
    let duz = false;
    if (ad === 'yelken' && !o.userData.hazir) { const k = kareler[i++]; o.geometry.dispose(); o.geometry = genisYelken(k.ust, k.alt, k.boy * direkler.find(d => d.katlar.includes(k)).boy, k.derin, k.duz ? .10 : t.etek, t.yan);
      if (duz = k.duz) { const u = o.geometry.attributes.uv; for (let q = 0; q < u.count; q++) { const a = u.getX(q), b = u.getY(q); u.setXY(q, Math.min(a, 1 - a, b, 1 - b) * 2.2, b); } } } // üst kat işlemesiz: resim yalnız ana yelkende
    o.material = kumas[duz || t.sadeLatin && o.userData.hazir ? 'flok' : ad]; if (ad === 'flama') o.userData.bayrak = true; else o.userData.rol = 'yelken';
  }
  yelkenleriBirlestir(arma.grup);
  arma.mat.halat.color.set(0x3b3f3f);
  // İkizler tek gövdeyi (köşe + doku) paylaşır
  if (t.ikiz) { ham.traverse(o => o.isMesh && o.geometry.dispose()); ham.getObjectByName('govde').material.map.dispose(); govde = aileGemiKalip(t.ikiz).children[0].clone(); }
  else {
    for (const o of govde.children) o.userData.rol = 'govde';
    if (ek.cam) { const [x, y, b] = ek.cam, m = new THREE.Mesh(new THREE.CylinderGeometry(.66 * b, .66 * b, 1.5 * b, 8), CAM[t.fenerCami]); m.position.set(x, y, 0); m.userData.fenerCami = true; govde.add(m); }
    const sag = uclar.map(u => u.map(v => v * c)).sort((a, b) => a[0] - b[0]);
    govde.userData = { govde: true, boyC: +(boy * c / 16).toFixed(2), enC: +(p.en * c / 2.52).toFixed(3), topY: +(p.yuk * p.top.f * c).toFixed(2), pruvaX: +(p.xb * c * .86).toFixed(2),
      guverteY: +(ek.y * c).toFixed(2), namlular: { sag, sol: sag.map(([x, y, z]) => [x, y, -z]), pruva: [p.xb * c, (p.yuk + p.basKalkis) * c, 0] } };
  }
  // Köşe ve malzeme kalıbın malıdır: gemi batınca silinmez
  const dis = new THREE.Group(); dis.rotation.order = 'YXZ'; dis.userData.boyC = govde.userData.boyC; dis.userData.guverteY = govde.userData.guverteY; // sandıklar güverteye otursun
  for (const g of [govde, arma.grup]) { g.scale.setScalar(c); g.traverse(o => { if (o.isMesh) o.userData.glbPaylasimli = true; }); dis.add(g); }
  kaliplar.set(tip, dis); return dis;
}
// Flama köşeleri aynı tipteki gemilerde ortaktır; karede bir kez dalgalanır
function dalgalan() { const t = performance.now(), u = this.geometry.userData; if (t - (u.son || 0) < 12) return; u.son = t; flamaDalga(this.geometry, t / 1000); }
export function aileGemiYap(tip) {
  const g = aileGemiKalip(tip).clone(); g.rotation.order = 'YXZ';
  g.traverse(o => { if (o.userData.kumas === 'flama') o.onBeforeRender = dalgalan; });
  return g;
}
