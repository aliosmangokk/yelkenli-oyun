// BABA ÖLÜM arması: bordadaki kemik kanatların devamı olan ölüm kanadı yelkenler, kemik mızrak cıvadra.
import * as THREE from 'three';
import { inceIpEkle } from './inceIp.js';
import { birlestir } from './birlestir.js';
import { babaMalzeme } from './babaOlumGovde.js';
import { PALETLER, bayrakDoku, doku } from './babaOlumDoku.js';
import { yelkenResmi, kanatUst, kanatAlt, BILEK, PARMAK, TEPE, DIP } from './babaOlumYelken.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), YUKARI = V(0, 1, 0), R = (a, b, t) => a + (b - a) * t;
export const YELKENLER = { kara: 'Kanat · Gövde Tonu', kan: 'Kanat · Kızıl Işık' };
// kanat: t direk yüksekliği oranı, yarim tek kanat açıklığı, boy etek derinliği (H)
const kat = (t, yarim, boy, derin, r, resim, sade) => ({ t, yarim, boy, derin, r, resim, sade });
// Paladin boyu: tek dev ana kanat geminin simgesi; ön ve arka kanat daha alçak, armayı kapatmaz
const DIREK = [
  { x: 4.55, boy: 27, kalin: 1.15, katlar: [kat(.54, 10.2, 9.4, 3.2, .34, 'zar', true)] },
  { x: -1.6, boy: 36, kalin: 1.35, katlar: [kat(.635, 14.4, 15.4, 4.4, .48, 'ana'), kat(.935, 8.4, 5.4, 1.9, .24, 'zar', true)] }];
const BRAS = -.46; // serenler hafif çapraz: yandan da rüzgâr dolu yüzey görünür
const MIZANA = { x: -7.0, boy: 29, kalin: .9, katlar: [kat(.61, 8.6, 9.0, 2.2, .27, 'zar', true)] };
const CIV = { x: 7.85, y: 6.25, aci: .40, boy: 7.4 };

const yelkenCache = new Map();
function yelkenMalzeme(id, tip) {
  const ad = id + '|' + tip;
  if (yelkenCache.has(ad)) return yelkenCache.get(ad);
  const p = PALETLER[id];
  const kumas = (c, isik) => { const t = doku(c, { tekrar: false }); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: isik, roughness: .86, metalness: 0, side: THREE.DoubleSide, alphaTest: .5, vertexColors: true }); };
  const resimli = (tur, isik) => { let mm; const c = yelkenResmi(tur, tip, () => { mm.map.needsUpdate = true; }); return mm = kumas(c, isik); };
  const m = { ana: resimli('ana', .44), zar: resimli('zar', .42),
    flama: kumas(bayrakDoku(p), .12),
    direk: new THREE.MeshStandardMaterial({ color: p.ahsap2, roughness: .62, metalness: .08 }),
    halat: new THREE.MeshStandardMaterial({ color: 0x191615, roughness: .95 }) };
  inceIpEkle(m.halat);
  yelkenCache.set(ad, m); return m;
}

const yap = (pos, uv, renk, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
// Ölüm kanadı: karnı rüzgârla dolu; uçlar ve etek kıça doğru süzülür. u: -1..1 (uçtan uca), v: 0 (kemik kol) .. 1 (etek)
function kanatYuzu({ yarim, boy, derin }) {
  return (u, v, yer = new THREE.Vector3()) => {
    const a = Math.abs(u), x = derin * Math.pow(Math.sin(Math.PI * (.04 + .82 * v)), .8) * (.3 + .7 * (1 - Math.pow(a, 2.4))) * Math.min(1, .15 + v * 7) - derin * (.7 * a * a * a + .45 * v * v);
    return yer.set(x, boy * (kanatUst(a) + (kanatAlt(a) - kanatUst(a)) * v), u * yarim * (1 - .04 * Math.sin(Math.PI * v)));
  };
}
// kesitler parmak uçlarına denk gelir: oyuklar keskin çıkar
const U_DIZI = (() => { const d = [0], uc = [0, ...PARMAK], n = [3, 4, 3, 3]; for (let i = 0; i < 4; i++) for (let k = 1; k <= n[i]; k++) d.push(uc[i] + (uc[i + 1] - uc[i]) * k / n[i]); return [...d.slice(1).reverse().map(a => -a), ...d]; })();
function kanatAg(yuz, k) {
  const NU = U_DIZI.length - 1, NV = 7, pos = [], uv = [], renk = [], idx = [], p = new THREE.Vector3();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = U_DIZI[i]; yuz(u, v, p);
    pos.push(p.x, p.y, p.z); uv.push(.5 - u / 2, (p.y / k.boy + DIP) / (TEPE + DIP)); // resim çarpılmaz
    const g = (.80 + .20 * Math.min(1, v * 3)) * (1 - .08 * Math.pow(Math.abs(u), 4)); renk.push(g, g, g);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  return yap(pos, uv, renk, idx);
}

const FN = 16;
export function babaFlamaDalga(g, T) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const k = i % (FN + 1), j = i / (FN + 1) | 0, t = k / FN, a = t * 8 - T * 6; p.setXYZ(i, t * 6.6, (1 - j) * 1.5 * (1 - .4 * t) - t * .5 + Math.sin(t * 7 - T * 5) * .14 * t, -Math.sin(a) * .55 * t); const e = (Math.cos(a) * 8 * t + Math.sin(a)) * .55 / 6.6, u = 1 / Math.hypot(e, 1); n.setXYZ(i, e * u, 0, u); }
  p.needsUpdate = n.needsUpdate = true;
}

export function babaOlumArma(olcu, palet = 'katran', tip = 'kan') {
  const grup = new THREE.Group(), mat = yelkenMalzeme(palet, tip), g_ = babaMalzeme(palet);
  const mk = (g, m, golge = true) => { const o = new THREE.Mesh(g, m); o.castShadow = golge; o.receiveShadow = golge; grup.add(o); return o; };
  const duzRenk = (g, k = 1) => { const c = new Float32Array(g.attributes.position.count * 3).fill(k); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const cubuk = (a, b, r0, r1, m, k = 10, acik = false) => { const y = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, y.length(), k, 1, acik); if (m === mat.halat) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, r0); } if (m.vertexColors) duzRenk(g); const o = mk(g, m); o.position.copy(a).addScaledVector(y, .5); o.quaternion.setFromUnitVectors(YUKARI, y.normalize()); return o; };
  const ip = (a, b, r = .038) => cubuk(a, b, r, r, mat.halat, r < .03 ? 3 : 4, true);
  const parca = (g, m, x, y, z, k = 1) => { duzRenk(g, k); const o = mk(g, m); o.position.set(x, y, z); return o; };
  const yelken = (g, ad, x, y, z = 0, golgeAl = true) => { const o = mk(g, mat[ad]); o.receiveShadow = golgeAl; o.position.set(x, y, z); Object.assign(o.userData, { rol: 'yelken', kumas: ad }); return o; };
  const canaklik = (x, y, r) => { cubuk(V(x, y - .42, 0), V(x, y, 0), r * .45, r, mat.direk, 10); for (const [dy, m, k] of [[.03, g_.demir, .09], [.46, g_.pirinc, .055]]) { const h = parca(new THREE.TorusGeometry(r, k, 4, 14), m, x, y + dy, 0); h.rotation.x = Math.PI / 2; }
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cubuk(V(x + Math.cos(a) * r, y, Math.sin(a) * r), V(x + Math.cos(a) * r * 1.16, y + .66, Math.sin(a) * r * 1.16), .06, .012, i % 2 ? g_.demir : g_.kemik, 5); } };
  const govde = (d, y0) => {
    const kr = d.kalin, p = (t, dx = 0) => V(d.x + dx, y0 + d.boy * t, 0), uc_ = d.katlar ? 1.03 : 1.02;
    cubuk(p(-.02), p(.60), .46 * kr, .33 * kr, mat.direk, 12); cubuk(p(.53, .16), p(uc_, .16), .26 * kr, .10 * kr, mat.direk, 10);
    for (const t of [.09, .19, .29, .39, .49]) cubuk(p(t), p(t).add(V(0, .17, 0)), (.50 - t * .24) * kr, (.50 - t * .24) * kr, g_.demir, 12);
    cubuk(p(0), p(0).add(V(0, .42, 0)), .74 * kr, .56 * kr, g_.demir, 10);
    const alem = [new THREE.ConeGeometry(.12 * kr, .95, 4)]; parca(alem[0], g_.pirinc, d.x + .16, y0 + d.boy * uc_ + .45, 0);
    return p;
  };
  const carmih = (d, y0, p, kr) => { // yalnız düz bordaya
    const xb = d.x - 1.9, ad = .62, N = 5, yU = y0 + d.boy * .55;
    for (const s of [-1, 1]) { const a = [], u = []; for (let i = 0; i < N; i++) { const x = xb + i * ad, b = olcu.borda(x); a.push(V(x, b.y + .30, s * (b.z + .08))); u.push(V(d.x - .24 + i * .11, yU, s * .72 * kr)); ip(a[i], u[i], .046); const m = parca(new THREE.CylinderGeometry(.13, .13, .11, 6), g_.demir, x, b.y + .22, s * (b.z + .08)); m.rotation.x = Math.PI / 2; cubuk(V(x, b.y - .5, s * (b.z + .16)), V(x, b.y + .14, s * (b.z + .08)), .034, .034, g_.demir, 4, true); }
      const B = Math.round((yU - a[0].y) / .78); for (let k = 1; k < B; k++) ip(a[0].clone().lerp(u[0], k / B), a[N - 1].clone().lerp(u[N - 1], k / B), .024); }
  };

  // direk ekseni etrafında çaprazlanmış nokta (x direğe göre)
  const dn = (d, x, y, z) => V(d.x + x * Math.cos(BRAS) + z * Math.sin(BRAS), y, -x * Math.sin(BRAS) + z * Math.cos(BRAS));
  // kemik kol: bordadaki kanatların dili (aynı kemik, geriye kıvrık dikenler, pirinç bilezik)
  const kanat = (d, y0, p, k, altIp) => {
    const y = y0 + d.boy * k.t, yuz = kanatYuzu(k), o = yelken(kanatAg(yuz, k).translate(.62, 0, 0), k.resim, d.x, y); o.rotation.y = BRAS;
    const n = (u, v, on = .1) => { const q = yuz(u, v); return dn(d, q.x + .62 + on, y + q.y, q.z); }, r = k.r;
    const yon = (x, yy, z) => dn(d, x, yy, z).sub(V(d.x, 0, 0));
    const diken = (a, boy, s) => { const m = a.clone().add(yon(-boy * .25, boy * .8, s * boy * .25)), u = m.clone().add(yon(-boy * .75, boy * .45, s * boy * .1)); cubuk(a, m, r * .46, r * .24, g_.kemik, 4); cubuk(m, u, r * .24, .012, g_.kemik, 4); };
    for (const s of [-1, 1]) {
      const kol = [0, .22, .42, BILEK, .80, 1].map(a => n(s * a, 0)), kal = [1.05, .95, .85, .78, .50, .24];
      for (let i = 0; i < 5; i++) cubuk(kol[i], kol[i + 1], r * kal[i], r * kal[i + 1], g_.kemik, 6);
      if (!k.sade) for (const i of [1, 2]) cubuk(kol[i].clone().lerp(kol[i + 1], -.06), kol[i].clone().lerp(kol[i + 1], .10), r * kal[i] * 1.25, r * kal[i] * 1.25, g_.pirinc, 6);
      if (!k.sade) { diken(kol[1].clone().lerp(kol[2], .5), r * 2.4, s); diken(kol[2].clone().lerp(kol[3], .5), r * 3.0, s); diken(kol[4], r * 2.2, s); }
      const bilek = kol[3]; parca(new THREE.IcosahedronGeometry(r * 1.15, 0), g_.kemik, bilek.x, bilek.y, bilek.z);
      diken(bilek, r * (k.sade ? 3.2 : 4.6), s);
      const uc = kol[5]; cubuk(uc, uc.clone().add(uc.clone().sub(kol[4]).normalize().multiplyScalar(r * 5)).add(V(0, r * 1.5, 0)), r * .26, .012, g_.kemik, 5);
      for (const h of PARMAK) { const nk = v => n(s * (BILEK + (h - BILEK) * Math.pow(v, .8)), v, .14);
        const N = k.sade ? 2 : 4; for (let j = 0; j < N; j++) cubuk(nk(j / N), nk((j + 1) / N), r * (.44 - j / N * .24), r * (.44 - (j + 1) / N * .24), mat.direk, k.sade ? 3 : 4);
        const a_ = nk(1), b_ = nk(.88); cubuk(a_, a_.clone().add(a_.clone().sub(b_).normalize().multiplyScalar(r * 3.4)), r * .24, .012, g_.kemik, 4); }
      ip(uc, p(Math.min(1.05, k.t + .09), .16), .022);
      if (altIp) { const x = d.x - 2.6, b = olcu.borda(x); ip(n(s * .62, 1), V(x, b.y, s * (b.z - .05)), .024); }
    }
    cubuk(dn(d, .6, y, -.55), dn(d, .6, y, .55), r * 1.3, r * 1.3, g_.demir, 8);
  };

  const tepe = DIREK.map((d, di) => {
    const y0 = olcu.guverte(d.x), kr = d.kalin, p = govde(d, y0);
    canaklik(d.x + .03, y0 + d.boy * .655, 1.02 * kr); canaklik(d.x + .16, y0 + d.boy * .925, .56 * kr);
    carmih(d, y0, p, kr);
    for (const s of [-1, 1]) for (const q of [-.30, .30]) ip(V(d.x + .05 + q, y0 + d.boy * .59, s * .95 * kr), p(.93, .16 + q * .1), .028);
    d.katlar.forEach((k, ki) => kanat(d, y0, p, k, !ki));
    return { x: d.x + .16, y0, d, p };
  });

  // ---- Mizana: küçük kanat ----
  { const d = MIZANA, y0 = olcu.guverte(d.x), p = govde(d, y0); carmih(d, y0, p, d.kalin);
    d.katlar.forEach(k => kanat(d, y0, p, k, false));
    canaklik(d.x + .16, y0 + d.boy * .69, .60);
    tepe.push({ x: d.x + .16, y0, d, p });
  }

  // ---- Cıvadra: demir kuşaklı ağır direk, ucunda mızrak ----
  const yon = V(Math.cos(CIV.aci), Math.sin(CIV.aci), 0), c = (t, h = 0) => V(CIV.x, CIV.y, 0).addScaledVector(yon, CIV.boy * t).addScaledVector(V(-yon.y, yon.x, 0), h);
  cubuk(c(-.12), c(.66), .38, .24, mat.direk, 10); cubuk(c(.56, .24), c(1, .24), .18, .08, mat.direk, 8); for (const t of [.12, .26, .40]) cubuk(c(t), c(t + .025), .42 - t * .18, .42 - t * .18, g_.demir, 10); cubuk(c(.60, .12), c(.64, .12), .36, .36, g_.demir, 8);
  cubuk(c(1, .24), c(1.07, .24), .10, .20, g_.kemik, 6); cubuk(c(1.07, .24), c(1.22, .24), .20, .012, g_.demir, 4); for (const s of [-1, 1]) cubuk(c(1.06, .24), c(.98, .24 + s * .42), .07, .012, g_.demir, 4);

  const [on, ana, arka] = tepe;
  ip(on.p(1.05, .16), c(.99, .26), .036);
  ip(on.p(1.05, .16), ana.p(1.05, .16), .034); ip(ana.p(1.05, .16), arka.p(.99, .16), .034);
  ip(ana.p(.57), on.p(.04, -.3), .042); ip(arka.p(.62), ana.p(.04, -.3), .038);
  for (const s of [-1, 1]) { const q = olcu.borda(8.2); ip(c(.56), V(8.2, q.y - 1.6, s * (q.z + .05)), .034); ip(arka.p(.98, .16), V(-9.4, olcu.borda(-9.4).y + .2, s * (olcu.borda(-9.4).z - .2)), .030); }

  birlestir(grup, o => o.userData.kumas);
  grup.children.forEach(o => { if (!o.userData.kumas && o.material.vertexColors && !o.geometry.attributes.color) { duzRenk(o.geometry); } });
  // Flama
  const fg = new THREE.PlaneGeometry(1, 1, FN, 1); duzRenk(fg); fg.userData.olumFlama = true;
  const dalga = T => babaFlamaDalga(fg, T);
  dalga(0); fg.computeBoundingSphere(); fg.boundingSphere.radius += 1;
  const f = yelken(fg, 'flama', ana.x - .1, ana.y0 + ana.d.boy * 1.03 - .5, 0, false); f.rotation.y = Math.PI; f.userData.rol = 'bayrak'; f.userData.bayrak = true;
  return { grup, mat, dalga };
}
