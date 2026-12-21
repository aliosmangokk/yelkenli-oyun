// TÜYLÜ YILAN: Yacumama gemisinin kimlik öğesi. Baş geminin en önünde, cıvadranın ucundadır. Boyun bodoslamada iki eş gövdeye ayrılır: her biri bir bordayı sarar, iki kez küpeşteyi aşar,
// ortada iki top grubunun arasından su hattına iner, kıça tırmanıp bodoslamada birleşir ve havaya kalkan tek sarmal kuyruk olur. Yarısı kurulur, öbür yarısı aynalanır.
// Esin: Teotihuacan tüylü yılanı (tüy yaka, dalgalı gövde, basamaklı kıvrım), Māori kıç sarmalı, Kuzey gemilerinin oyma pruvası.
import * as THREE from 'three';
import { DUZ } from './celikRuzgarKalip.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (a, b, t) => a + (b - a) * t, kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const st = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const V0 = 1592 / 2048, V1 = 2028 / 2048; // deri şeridi: alttan üste karın, pul, sırt tüyü
const deri = t => R(V0, V1, t);

function orgu(P, U, nu, ters = false) { // P: (nv+1)*(nu+1) nokta
  const pos = [], uv = [], idx = [], w = nu + 1, nv = P.length / w - 1;
  P.forEach((p, i) => { pos.push(p.x, p.y, p.z); uv.push(U[i][0], U[i][1]); });
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const duz = (g, ad) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, ...DUZ[ad]); return g; };
const TUY = { yjade: 8, ykizil: 708, yot: 708 }, bas = (x, y) => [(6 + 990 * x) / 2048, (606 + 330 * y) / 2048]; // tüy ve baş derisi yamaları (celik_ruzgar.py 8c, 8d)
// Tüy: ortası sırtlı yaprak; tel tel oyması ve yelkendeki göz deseni dokudan gelir. Dip orijinde, boyu +y, yüzü +z
function tuy(b, w, ad, kiv = .25, n = 7) {
  const P = [], U = [];
  for (let j = 0; j <= n; j++) { const t = j / n, e = w * (t < .55 ? R(.42, 1, st(0, .55, t)) : Math.sqrt(Math.max(0, 1 - Math.pow((t - .55) / .45, 2.4)))), y = b * t, z = kiv * b * t * t; for (const q of [-1, 0, 1]) { P.push(V(q * e / 2, y, z + (q ? 0 : .22 * w * (1 - t * .6)))); U.push([(TUY[ad] + 8 + t * 664) / 2048, (1390 + q * e / w * 60) / 2048]); } }
  return orgu(P, U, 2);
}

/** a: { nokta, dik, sBul, kupeste, HAT } → { yan: [[geo, ton]], orta: [[geo, ton]] }; yan parçalar aynalanır */
export function tuyluYilan({ nokta, dik, sBul, kupeste, HAT }) {
  const yan = [], orta = [];
  // ---- Gövde yolu: [x, y, çıkıntı, yarıçap] ----
  const ku = x => kupeste(sBul(x, HAT + .4)), yuz = ([x, y, d, r]) => { const s = sBul(x, y), n = dik(s, y), t = st(ku(x) - .25, ku(x) + .25, y); n.lerp(V(0, 1, .25), t).normalize(); const p = nokta(s, y); return { p: p.addScaledVector(dik(s, y), d), n, r }; };
  const kx = y => nokta(0, y).x;
  const D = [
    { p: V(11.45, 5.72, .14), n: V(0, .25, 1).normalize(), r: .56 }, { p: V(10.60, 5.00, .32), n: V(.1, .2, 1).normalize(), r: .58 }, { p: V(9.65, 4.50, .62), n: V(.35, .1, 1).normalize(), r: .56 },
    ...[[8.35, 4.12, .24, .56], [7.05, 4.58, .22, .60]].map(yuz), yuz([5.75, ku(5.75) + .46, -.10, .64]), ...[[4.45, 4.52, .22, .63], [3.40, 3.86, .24, .62], [2.35, 4.42, .22, .64]].map(yuz), yuz([1.35, ku(1.35) + .46, -.10, .65]),
    ...[[.34, 4.42, .24, .60], [-.20, 3.40, .28, .59], [-.46, 2.40, .28, .58], [-.86, 1.38, .26, .57], [-1.90, .76, .24, .56], [-3.40, .62, .22, .55], [-4.90, .74, .22, .54], [-6.20, 1.12, .22, .52], [-7.35, 1.80, .22, .50], [-8.30, 2.60, .22, .48]].map(yuz),
    { p: V(kx(3.35) - .02, 3.35, .40), n: V(-.75, .1, .7).normalize(), r: .45 }, { p: V(kx(4.15) - .22, 4.15, .16), n: V(-.95, .1, .3).normalize(), r: .40 }, { p: V(kx(4.9) - .30, 4.9, .03), n: V(-1, .1, .1).normalize(), r: .34 }
  ];
  const egri = new THREE.CatmullRomCurve3(D.map(d => d.p), false, 'centripetal'), m = D.length - 1;
  const an = t => { const q = kis(t) * m, i = Math.min(m - 1, Math.floor(q)), f = q - i, T = egri.getTangent(kis(t, .0005, .9995)), n = D[i].n.clone().lerp(D[i + 1].n, f); n.addScaledVector(T, -n.dot(T)).normalize(); return { p: egri.getPoint(kis(t)), T, n, b: T.clone().cross(n), r: R(D[i].r, D[i + 1].r, st(0, 1, f)) }; };
  const ts = []; for (let i = 0; i < m; i++) { const k = 6; for (let j = 0; j < k; j++) ts.push((i + j / k) / m); } ts.push(1);
  { const P = [], U = [], NA = 10, YAY = 2.5; let u = 0, o = null; // halka: dış normale göre ±YAY; içeride kalan dilim bordaya gömülü
    for (const t of ts) { const k = an(t); if (o) u += k.p.distanceTo(o) / 8 * Math.min(3, .52 / k.r); o = k.p;
      for (let i = 0; i <= NA; i++) { const a = R(-YAY, YAY, i / NA); P.push(k.p.clone().addScaledVector(k.n, Math.cos(a) * k.r).addScaledVector(k.b, Math.sin(a) * k.r)); U.push([u, deri(i / NA)]); } }
    yan.push([orgu(P, U, NA), (x, y) => .66 + .34 * st(-.1, 1.4, y)]); }
  // Ortak boyun: iki gövde bodoslamanın üstünde birleşir, cıvadrayı sırtında taşıyarak öne ve yukarı uzanır; baş direğin ucundadır
  { const e = new THREE.CatmullRomCurve3([[14.0, 6.98], [13.2, 6.93], [12.4, 6.55], [11.7, 5.96], [11.0, 5.34], [10.2, 4.76], [9.5, 4.40]].map(([x, y]) => V(x, y, 0)), false, 'centripetal'), N = 30, NA = 12, P = [], U = []; let u = 0, o = null;
    for (let j = 0; j <= N; j++) { const t = j / N, p = e.getPointAt(t), T = e.getTangentAt(t), d = V(T.y, -T.x, 0), r = t < .55 ? R(.70, .80, st(0, .55, t)) : R(.80, .46, st(.55, 1, t)); if (o) u += p.distanceTo(o) / 8 * .72; o = p; for (let i = 0; i <= NA; i++) { const a = Math.PI * i / NA; P.push(p.clone().addScaledVector(d, -Math.cos(a) * r).add(V(0, 0, Math.sin(a) * r))); U.push([u, deri(i / NA)]); } }
    yan.push([orgu(P, U, NA, true), (x, y, z) => .74 + .26 * st(5.0, 6.8, y)]); }
  // Havaya kalkan ortak kuyruk: orta düzlemde durur; yarım boru kurulur, aynası öbür yüzdür
  { const cx = -12.55, cy = 8.15, l = [V(kx(3.6) - .10, 3.55, 0), V(kx(4.3) - .32, 4.3, 0), V(kx(5.2) - .42, 5.2, 0), V(kx(6.1) - .46, 6.1, 0), V(-11.36, 7.1, 0)], n = 20; for (let i = 0; i <= n; i++) { const t = i / n, a = -.10 + t * Math.PI * 3.1, q = R(1.18, .16, Math.pow(t, .8)); l.push(V(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 0)); }
    const e = new THREE.CatmullRomCurve3(l, false, 'centripetal'), N = 76, NA = 9, P = [], U = [], yar = t => t < .30 ? R(.50, .47, t / .30) : R(.47, .07, Math.pow((t - .30) / .70, .95)); let u = 0, o = null;
    const kes = t => { const p = e.getPointAt(t), T = e.getTangentAt(t); return { p, T, d: V(T.y, -T.x, 0), r: yar(t) }; }; // d: sarmalın dış yanı (sırt)
    for (let j = 0; j <= N; j++) { const k = kes(j / N); if (o) u += k.p.distanceTo(o) / 8 * Math.min(3, .50 / k.r); o = k.p; for (let i = 0; i <= NA; i++) { const a = Math.PI * i / NA; P.push(k.p.clone().addScaledVector(k.d, -Math.cos(a) * k.r).add(V(0, 0, Math.sin(a) * k.r))); U.push([u, deri(i / NA)]); } }
    yan.push([orgu(P, U, NA, true), .95]);
    const M4 = new THREE.Matrix4(), n2 = 26; for (let i = 0; i < n2; i++) { const t = R(.16, .80, i / (n2 - 1)), k = kes(t), b = R(1.15, .50, i / (n2 - 1)) * (i % 2 ? .80 : 1), up = k.d.clone().addScaledVector(k.T, 1.25).normalize(), z = V(0, 0, 1), x = up.clone().cross(z); // sırt sorgucu
      yan.push([tuy(b, b * .46, i % 2 ? 'yjade' : 'ykizil', .02, 5).applyMatrix4(M4.makeBasis(x, up, z).setPosition(k.p.clone().addScaledVector(k.d, k.r * .80).add(V(0, 0, .015 + (i % 2) * .02)))), .92]); } }
  // Sırt sorgucu: gövdenin üst çizgisinde kuyruğa yatık tüyler, yalnız başa yakın ve küpeşteyi aşan kemerlerde
  { const M4 = new THREE.Matrix4(), dizi = (t0, t1, n, b) => { for (let i = 0; i < n; i++) { const t = R(t0, t1, i / (n - 1)), k = an(t), bo = b * (.65 + .35 * Math.sin(Math.PI * i / (n - 1))), up = k.b.clone().addScaledVector(k.T, 1.2).normalize(), z = k.n.clone(), x = up.clone().cross(z).normalize(); z.crossVectors(x, up);
      const g = tuy(bo, bo * .42, i % 2 ? 'yjade' : 'ykizil', .10, 5); g.applyMatrix4(M4.makeBasis(x, up, z).setPosition(k.p.clone().addScaledVector(k.b, k.r * .80))); yan.push([g, .95]); const h = g.clone(); h.index.array.reverse(); h.computeVertexNormals(); yan.push([h, .62]); } };
    dizi(1.2 / m, 3.6 / m, 9, .92); dizi(4.2 / m, 5.9 / m, 8, .92); dizi(8.2 / m, 9.9 / m, 8, .92); dizi(16.6 / m, 20.6 / m, 13, .80); }

  // ---- Baş: a ileri, y yukarı, z yana ----
  const KAFA = new THREE.Matrix4().compose(V(13.95, 6.98, 0), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -.10), V(1.64, 1.64, 1.64)), koy = g => g.applyMatrix4(KAFA);
  const ara = (T, a) => { let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++; const [p, q] = [T[i], T[i + 1]], o = T[i - 1] || p, z = T[i + 2] || q, h = q[0] - p[0], f = kis((a - p[0]) / h), f2 = f * f, f3 = f2 * f; // pürüzsüz geçiş: kesitler arasında basamak kalmaz
    return p.map((v, k) => { const m0 = (q[k] - o[k]) / (q[0] - o[0]) * h, m1 = (z[k] - v) / (z[0] - p[0]) * h; return v * (2 * f3 - 3 * f2 + 1) + m0 * (f3 - 2 * f2 + f) + q[k] * (3 * f2 - 2 * f3) + m1 * (f3 - f2); }); };
  // [a, üst, alt, yarı en]: geniş çene kasları, dar burun köprüsü, kalkık burun
  const UST = [[-.30, .40, -.42, .42], [.05, .56, -.34, .60], [.38, .67, -.18, .76], [.70, .67, -.09, .73], [.98, .52, -.06, .59], [1.35, .37, -.05, .47], [1.72, .37, .00, .42], [2.02, .50, .08, .37], [2.20, .51, .20, .26], [2.30, .44, .30, .14], [2.34, .38, .36, .03]];
  const ALT = [[-.20, -.02, -.44, .42], [.25, .02, -.42, .56], [.70, .02, -.32, .48], [1.20, .02, -.25, .38], [1.60, .05, -.19, .31], [1.88, .12, -.07, .20], [1.98, .10, .08, .03]];
  const tepe = (a, t, a0, t0, ga, gt) => Math.exp(-(((a - a0) / ga) ** 2) - (((t - t0) / gt) ** 2));
  const kas = (T, us, n, NA, uv, ton) => { const P = [], U = []; for (let j = 0; j <= n; j++) { const a = R(T[0][0], T.at(-1)[0], j / n), [, yu, ya, w] = ara(T, a), my = us ? ya : yu, h = us ? yu - ya : ya - yu;
      for (let i = 0; i <= NA; i++) { const t = i / NA, q = t * Math.PI / 2, o = us ? .13 * tepe(a, t, .84, .52, .34, .11) - .10 * tepe(a, t, .84, .29, .20, .10) + .07 * tepe(a, t, .22, .20, .26, .16) + .06 * tepe(a, t, 2.06, .50, .12, .16) : .05 * tepe(a, t, .30, .25, .24, .25); // kaş çıkıntısı, göz çukuru, yanak kası, burun
        P.push(V(a, my + Math.pow(Math.sin(q), .72) * h + (us ? 1 : -1) * Math.sin(q) * o, i === NA ? 0 : Math.pow(Math.cos(q), .62) * w + Math.cos(q) * o)); U.push(uv(a, t)); } } return [koy2(orgu(P, U, NA, us), us), ton]; };
  const CENE = new THREE.Matrix4().makeRotationZ(-.46).setPosition(.05, -.16, 0), koy2 = (g, us) => koy(us ? g : g.applyMatrix4(CENE));
  yan.push(kas(UST, true, 32, 16, (a, t) => bas(R(.004, .996, (a + .30) / 2.64), R(.01, .99, t)), (x, y, z) => .80 + .24 * st(6.2, 7.8, y)));
  yan.push(kas(ALT, false, 16, 9, (a, t) => [a * .19, deri(R(.44, .03, Math.pow(t, .8)))], .88));
  // Ağız içi: üst damak ve alt çene tabanı
  const taban = (T, k, ad, us) => { const P = [], U = [], n = 14; for (let j = 0; j <= n; j++) { const a = R(T[0][0], T.at(-1)[0], j / n), q = ara(T, a); for (const z of [0, 1]) { P.push(V(a, q[k] + (z ? 0 : us ? .05 : -.05), z * q[3])); U.push(DUZ[ad]); } } return koy2(orgu(P, U, 1, us), us); };
  yan.push([taban(UST, 2, 'ykizil', true), .26], [taban(ALT, 1, 'ykizil', false), .30]);
  const boru = (pts, r0, r1, n, ad, m = 6) => { const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, n, 1, m), p = g.attributes.position; for (let j = 0; j <= n; j++) { const o = c.getPointAt(j / n), r = typeof r0 === 'function' ? r0(j / n) : R(r0, r1, j / n); for (let i = 0; i <= m; i++) { const k = j * (m + 1) + i; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r); } } g.computeVertexNormals(); return duz(g, ad); };
  // Dudak çizgisi, diş eti, dişler: önde uzun kavisli zehir dişi, arkada küçülen sıra
  const kenar = (T, k, a0, a1, dz = .02) => [...Array(13)].map((_, i) => { const a = R(a0, a1, i / 12), q = ara(T, a); return V(a, q[k], q[3] + dz); });
  yan.push([koy(boru(kenar(UST, 2, .02, 2.24), .040, .034, 28, 'yot')), .70], [koy2(boru(kenar(ALT, 1, .02, 1.90), .038, .032, 22, 'yot'), false), .70]);
  yan.push([koy(boru(kenar(UST, 2, .55, 2.10, -.045).map(v => v.add(V(0, -.02, 0))), .050, .040, 18, 'ykizil', 5)), .62], [koy2(boru(kenar(ALT, 1, .50, 1.80, -.045).map(v => v.add(V(0, .02, 0))), .045, .035, 16, 'ykizil', 5), false), .62]);
  const dis = (T, k, a, b, r, us) => { const q = ara(T, a), y = us ? -1 : 1, g = boru([V(a, q[k] - y * .04, q[3] - .05), V(a + .05 * b / .3, q[k] + y * b * .45, q[3] - .02), V(a - b * .12, q[k] + y * b * .8, q[3] - .04), V(a - b * .34, q[k] + y * b, q[3] - .07)], t => r * Math.pow(1 - t, .7) + .008, 0, 7, 'ykemik', 6); yan.push([koy2(g, us), 1]); };
  dis(UST, 2, 1.80, .62, .085, true); dis(UST, 2, 2.06, .24, .045, true); for (const [a, b] of [[.72, .15], [.90, .18], [1.08, .21], [1.26, .24], [1.44, .27]]) dis(UST, 2, a, b, .046, true);
  dis(ALT, 1, 1.68, .44, .070, false); for (const [a, b] of [[.66, .13], [.84, .15], [1.02, .17], [1.20, .19], [1.38, .21]]) dis(ALT, 1, a, b, .040, false);
  // Göz: çukurda kehribar göz, dik kara bebek; üstünden geriye uzanan sivri kaş
  { const e = V(.84, .335, .60), kure = (r, x, y, z, ad, sx = 1, sy = 1, sz = 1) => koy(duz(new THREE.SphereGeometry(r, 16, 10).scale(sx, sy, sz).translate(e.x + x, e.y + y, e.z + z), ad));
    yan.push([kure(.19, 0, 0, -.03, 'ykoyu', 1.25, 1, .60), .35], [kure(.145, 0, 0, .02, 'yot', 1.1, 1, .66), 1.5], [kure(.075, .02, 0, .092, 'koyu', .36, 1.55, .40), .05]);
    yan.push([koy(boru([V(1.62, .30, .37), V(1.36, .38, .47), V(1.08, .50, .62), V(.78, .57, .76), V(.42, .62, .82), V(.06, .70, .84), V(-.24, .84, .86)], t => .022 + .062 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .12)) ** .8 * (1 - .75 * st(.6, 1, t)), 0, 30, 'yot', 7)), .86]);
    yan.push([koy(boru([V(1.60, .30, .30), V(1.82, .46, .30), V(1.98, .64, .27), V(1.95, .82, .23), V(1.82, .81, .21), V(1.83, .72, .22)], .080, .030, 18, 'yot', 7)), .8]); }                                      // burun kıvrımı
  // Çatal dil
  yan.push([koy(boru([V(.6, -.44, .02), V(1.5, -.54, .03), V(2.15, -.56, .05), V(2.55, -.78, .16), V(2.72, -1.10, .24), V(2.94, -1.16, .30)], .085, .022, 20, 'ykizil', 6)), .9]);
  // Tüy taç: üç kat; en arkada yelkendekiyle aynı gözlü uzun yeşim tüyler, önünde altın uçlu kızıl, dipte kısa yeşim. Tepe açık kalır: cıvadra oradan boyna oturur
  { const M4 = new THREE.Matrix4(), kat = (n, b, w, ad, a0, yat, ton, r, q0 = -1.10) => { for (let i = 0; i < n; i++) { const q = R(q0, 1.22, i / (n - 1)), u = st(.75, 1.4, q), bo = b * (1 - .42 * u) * (.86 + .14 * Math.cos(q * 2.2)); const up = V(-(yat + u * .9), Math.sin(q), Math.cos(q)).normalize(), z = V(1, 0, 0); z.addScaledVector(up, -z.dot(up)).normalize(); const x = up.clone().cross(z), g = tuy(bo, w, ad, -.16, b > 1.2 ? 8 : 6);
      g.applyMatrix4(M4.makeBasis(x, up, z).setPosition(a0 + (i % 2) * .03, Math.sin(q) * r + .06, Math.cos(q) * r)); const h = g.clone(); h.index.array.reverse(); h.computeVertexNormals(); yan.push([koy(g), ton], [koy(h), ton * .7]); } };
    kat(9, 1.62, .46, 'yjade', -.26, .95, 1.02, .34); kat(9, 1.05, .38, 'ykizil', -.14, .80, 1.0, .37, -1.25); kat(8, .60, .30, 'yjade', -.02, .62, .92, .40, -1.1); }
  return { yan, orta };
}
