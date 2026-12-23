// Elit Gemi V2 — İmza Savaşçı Gövde & Güçlendirilmiş Kıç 3D Önizleme (4 Özgün Konsept + Mevcut Kıyas)
// Mevcut üretim gövdesinin (buyukFirkateynGovde) birebir parametrik yüzeyini izler; üretim koduna dokunmaz.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { firkateynGovde, firkateynArma, firkateynGiydir } from './render/buyukFirkateyn.js';
import { BITISLER } from './render/buyukFirkateynGovde.js';
import { flamaDalga } from './render/buyukFirkateynArma.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const YUKARI = V(0, 1, 0);

// ---- Elit Gemi V2 gövde yüzey matematiği (buyukFirkateynGovde ile birebir hizalı) ----
const YARI_EN = 2.74, SU = -.15;
const xHam = y => -12.5 - .17 * (y - 1);
const xBas = y => 7.6 + 6.1 * Math.pow(Math.max(0, (y + 2) / 7.6), .58);
const KIC = { kalkis: 2.7, bas: .46, us: 1.8, kasara: 0.9, ust: 0.64, dar: 0.86, dumen: 0.35, sirt: 0.95 };
const KB = -7.9;
const xKic = y => -11.1 - .20 * (y - 1) + 1.70 * (1 - st(-.3, 1.75 + KIC.kalkis, y));
const xs = (s, y) => { const x = R(xHam(y), xBas(y), s); return x >= KB ? x : x + (xKic(y) - xHam(y)) * Math.pow((KB - x) / (KB - xHam(y)), 1.3); };
const sal = s => 3.62 + 1.30 * Math.pow(Math.max(0, (s - .42) / .58), 2) + KIC.kalkis * Math.pow(Math.max(0, (KIC.bas - s) / KIC.bas), KIC.us);
const KIRIK = { bas: .755, kic: .33, ust: .15 };
const kupeste = s => sal(s) + .30 * st(KIRIK.bas - .035, KIRIK.bas + .02, s) + (KIC.kasara + KIC.sirt * kis((s - .16) / .145)) * st(KIRIK.kic + .055, KIRIK.kic - .005, s) + KIC.ust * st(KIRIK.ust + .04, KIRIK.ust - .025, s);
function yariEn(s, y) {
  const t = kis((y + 2) / 7);
  const q = Math.max(0, (s - .50) / .50), p = Math.max(0, 1 - s / .42);
  const bas = Math.pow(Math.max(0, 1 - Math.pow(q, 1.50 + .62 * t)), 1.02 - .22 * t);
  const kic = 1 - (.15 + .62 * (1 - t) * (1 - t)) * Math.pow(p, 1.75);
  const kesit = y < 1.5 ? Math.pow(Math.sin(Math.PI / 2 * kis((y + 2) / 3.5)), .72) : 1 - .115 * Math.pow((y - 1.5) / 3.4, 1.25);
  const a = Math.max(0, 1 - s / .30), ust = sal(s) - 3.30, alt = a && y < ust ? 1 - KIC.dar * Math.pow(a, 1.25) * st(0, 1, (ust - y) / (ust - SU)) : 1;
  return YARI_EN * bas * kic * kesit * alt;
}
const nokta = (s, y, d = 0) => { const p = V(xs(s, y), y, yariEn(s, y)); return d ? p.addScaledVector(dik(s, y), d) : p; };
function dik(s, y) {
  const e = .004, a = nokta(Math.max(0, s - e), y), b = nokta(Math.min(1, s + e), y), c = nokta(s, y - .03), d = nokta(s, y + .03);
  const n = b.sub(a).cross(d.sub(c)); if (n.z < 0) n.negate(); n.y *= .35; return n.normalize();
}
const BURUN_S = .88, BURUN_UST = sal(BURUN_S) + .02;
const agizEgri = new THREE.CubicBezierCurve3(V(10.75, SU, 0), V(12.9, .35, 0), V(15.0, 2.05, 0), V(17.3, 5.6, 0));
function burunHam(u, v) {
  const y = R(SU, BURUN_UST, v), a = nokta(BURUN_S, y);
  const yon = a.clone().sub(nokta(BURUN_S - .01, y - (sal(BURUN_S) - sal(BURUN_S - .01)))).normalize();
  const e = agizEgri.getPoint(kis(v)); e.z = .07;
  const L = Math.min(a.distanceTo(e) * .55, yon.z < 0 ? (a.z - .16) / -yon.z : 9), c = a.clone().addScaledVector(yon, L), w = 1 - u;
  return a.multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(e, u * u);
}
function burun(u, v, d = 0) {
  const p = burunHam(u, v); if (!d) return p;
  const k = .01, ul = burunHam(Math.min(1, u + k), v).sub(burunHam(Math.max(0, u - k), v)), vl = burunHam(u, Math.min(1, v + k)).sub(burunHam(u, Math.max(0, v - k))).normalize(), n = ul.cross(vl);
  if (n.z < 0) n.negate(); n.y *= .35;
  return p.addScaledVector(n.normalize(), d);
}
const S0 = sal(0), YU = kupeste(0), XK_U = xKic(YU), EN_U = yariEn(0, YU);
const sBul = (x, y) => {
  if (x >= KB) return kis((x - xHam(y)) / (xBas(y) - xHam(y)));
  let a = 0, b = .3;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; xs(m, y) < x ? a = m : b = m; }
  return (a + b) / 2;
};

// ---- Ortak dövme metal, parlak çelik, obsidyen zırh, kızıl ve kor malzemeleri ----
// 55° oyun kamerasında obsidyen gövdeden net ayrılması için yüksek kontrastlı soğuk çelik + derin kızıl + kor vurgusu!
const MAT = {
  celik:   new THREE.MeshStandardMaterial({ color: '#6b7a8c', roughness: .28, metalness: .66 }),
  parlak:  new THREE.MeshStandardMaterial({ color: '#b4c6d8', roughness: .22, metalness: .76 }),
  buz:     new THREE.MeshStandardMaterial({ color: '#dce9f7', roughness: .18, metalness: .82 }),
  zirh:    new THREE.MeshStandardMaterial({ color: '#2b2d36', roughness: .38, metalness: .48 }),
  koyu:    new THREE.MeshStandardMaterial({ color: '#17161c', roughness: .50, metalness: .30 }),
  kizil:   new THREE.MeshStandardMaterial({ color: '#8f1824', roughness: .32, metalness: .34 }),
  kor:     new THREE.MeshStandardMaterial({ color: '#4a1808', emissive: '#ff621c', emissiveIntensity: 1.65, roughness: .40 }),
  korYum:  new THREE.MeshStandardMaterial({ color: '#381008', emissive: '#ff4a12', emissiveIntensity: 1.10, roughness: .50 })
};

// ---- 3D Heykel Yardımcıları ----
function aynali(grup, geo, mat) {
  const m1 = new THREE.Mesh(geo, mat); m1.castShadow = true; m1.receiveShadow = mat !== MAT.parlak && mat !== MAT.kor;
  grup.add(m1);
  const g2 = geo.clone();
  const p = g2.attributes.position, n = g2.attributes.normal;
  for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); if (n) n.setZ(i, -n.getZ(i)); }
  if (g2.index) { const a = g2.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
  else {
    for (const ad of Object.keys(g2.attributes)) {
      const q = g2.attributes[ad], k = q.itemSize, a = q.array;
      for (let i = 0; i < q.count; i += 3) for (let m = 0; m < k; m++) { const t = a[i * k + m]; a[i * k + m] = a[(i + 1) * k + m]; a[(i + 1) * k + m] = t; }
    }
  }
  const m2 = new THREE.Mesh(g2, mat); m2.castShadow = true; m2.receiveShadow = m1.receiveShadow;
  grup.add(m2);
}

function tekEkle(grup, geo, mat) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = mat !== MAT.parlak && mat !== MAT.kor;
  grup.add(m); return m;
}

function konikBoru(noktalar, rFn, seg = 36, k = 8) {
  const curve = new THREE.CatmullRomCurve3(noktalar);
  const g = new THREE.TubeGeometry(curve, seg, 1, k, false);
  const p = g.attributes.position, o = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; curve.getPointAt(t, o);
    const r = typeof rFn === 'function' ? rFn(t) : rFn;
    for (let j = 0; j <= k; j++) {
      const a = i * (k + 1) + j;
      p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r);
    }
  }
  g.computeVertexNormals();
  return { geo: g, curve };
}

function cubukGeo(a, b, r0, r1, kenar = 8) {
  const d = b.clone().sub(a), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, kenar, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUKARI, d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

// Kıç köşe savaş mangalı (alev kafesi + kor köz + destek konsolu)
function mangalEkle(grup, p, olcek = 1) {
  const g = new THREE.Group();
  const k = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); return o; };
  // Çanak + ayak
  k(new THREE.CylinderGeometry(.32 * olcek, .16 * olcek, .34 * olcek, 8), MAT.zirh);
  k(new THREE.TorusGeometry(.32 * olcek, .045 * olcek, 6, 12).rotateX(Math.PI / 2).translate(0, .16 * olcek, 0), MAT.parlak);
  // 4 kıvrık kafes pençesi
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const c = cubukGeo(V(Math.cos(a) * .28 * olcek, .14 * olcek, Math.sin(a) * .28 * olcek), V(Math.cos(a) * .38 * olcek, .66 * olcek, Math.sin(a) * .38 * olcek), .032 * olcek, .016 * olcek, 5);
    k(c, MAT.parlak);
  }
  // Parlayan kor çekirdeği & yükselen alev kristali
  k(new THREE.OctahedronGeometry(.24 * olcek, 1).scale(1, 1.35, 1).translate(0, .36 * olcek, 0), MAT.kor);
  k(new THREE.ConeGeometry(.15 * olcek, .45 * olcek, 5).translate(0, .62 * olcek, 0), MAT.kor);
  g.position.copy(p);
  grup.add(g);
}

// =========================================================================
// KONSEPT A · DENİZ YILANI (LEVİATHAN ZIRHI)
// =========================================================================
function konseptYilan() {
  const grup = new THREE.Group();

  // 1) Borda boyunca kıvrılarak pruvaya uzanan heybetli 3D zırhlı Deniz Yılanı (her iki yanda)
  // Kıç köşesinden başlar, iki top sırası arasından dalgalanarak süzülür, burun yanında dev başıyla ileri tıslar!
  const pts = [];
  const N = 36;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    if (t < .74) {
      const u = t / .74;
      const s = R(.03, .87, u);
      const bazY = u < .28
        ? R(kupeste(s) - .35, sal(s) - .90, st(0, .28, u))
        : u < .78
          ? sal(s) - .90 + Math.sin((u - .28) * Math.PI * 3.0) * .18
          : R(sal(s) - .90, sal(s) - .10, st(.78, 1, u));
      const d = .30 + .12 * Math.sin(u * Math.PI);
      pts.push(nokta(s, bazY, d));
    } else {
      const u = (t - .74) / .26;
      const bu = R(.02, .68, u);
      const bv = R(.76, .96, Math.pow(u, .8));
      const p = burun(bu, bv, .30 + u * .18);
      p.y += Math.sin(u * Math.PI * .65) * .36;
      pts.push(p);
    }
  }
  const rYilan = t => {
    if (t < .10) return R(.10, .34, t / .10);
    if (t < .80) return .35 + .05 * Math.sin(t * 24);
    return R(.35, .26, (t - .80) / .20);
  };
  const { geo: gvGeo, curve } = konikBoru(pts, rYilan, 62, 8);
  aynali(grup, gvGeo, MAT.celik);

  // Pullu parlak çelik boğum halkaları + üstte keskin buz-çelik sırt yüzgeç dikenleri
  for (let i = 2; i < 42; i++) {
    const t = i / 43;
    const p = curve.getPointAt(t), tg = curve.getTangentAt(t).normalize(), r = rYilan(t);
    const q = new THREE.Quaternion().setFromUnitVectors(YUKARI, tg);
    const halka = new THREE.CylinderGeometry(r * 1.15, r * 1.20, .17, 8);
    halka.applyQuaternion(q).translate(p.x, p.y, p.z);
    aynali(grup, halka, i % 2 === 0 ? MAT.parlak : MAT.zirh);

    if (i > 3 && i % 2 === 0 && t < .95) {
      const dikenYon = V(-tg.x * .52, .80, .32).normalize();
      const dBoy = t > .74 ? .78 : .52 + .18 * Math.sin(t * Math.PI);
      const diken = new THREE.ConeGeometry(.10, dBoy, 4).scale(1.6, 1, .45);
      diken.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUKARI, dikenYon));
      diken.translate(p.x + dikenYon.x * (r + dBoy * .35), p.y + dikenYon.y * (r + dBoy * .35), p.z + dikenYon.z * (r + dBoy * .35));
      aynali(grup, diken, i % 4 === 0 ? MAT.buz : MAT.parlak);
    }
  }

  // 2) Burun yanında ileri şahlanan 1.65× Heroic Zırhlı Yılan Başı (55° kameradan bile net okunur!)
  const basP = curve.getPointAt(1), basYon = V(.88, .44, -.10).normalize();
  const basQ = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), basYon);
  const basKoy = (geo, dx, dy, dz) => {
    geo.translate(dx, dy, dz).applyQuaternion(basQ).translate(basP.x, basP.y, basP.z);
    return geo;
  };
  aynali(grup, basKoy(new THREE.ConeGeometry(.54, 2.25, 5).rotateZ(-Math.PI / 2).scale(1, .68, .85), .92, .16, 0), MAT.zirh);
  aynali(grup, basKoy(new THREE.ConeGeometry(.38, 2.05, 4).rotateZ(-Math.PI / 2).scale(1, .56, .66), 1.00, .28, 0), MAT.parlak);
  // Açık alt çene + kızıl ağız zırhı
  aynali(grup, basKoy(new THREE.ConeGeometry(.38, 1.85, 4).rotateZ(-Math.PI / 2 - .28).scale(1, .52, .74), .80, -.32, 0), MAT.celik);
  // İki yanda geriye kıvrılan uzun parlak çelik boynuzlar
  aynali(grup, basKoy(new THREE.ConeGeometry(.14, 1.75, 5).rotateZ(Math.PI * .68).rotateY(.18), -.42, .52, .26), MAT.buz);
  aynali(grup, basKoy(new THREE.ConeGeometry(.11, 1.25, 5).rotateZ(Math.PI * .60).rotateY(-.15), -.34, .34, -.22), MAT.parlak);
  // Sivri uzun zehir dişleri
  for (const dz of [-.17, .17]) {
    aynali(grup, basKoy(new THREE.ConeGeometry(.055, .44, 4).rotateZ(Math.PI), 1.52, -.08, dz), MAT.buz);
    aynali(grup, basKoy(new THREE.ConeGeometry(.045, .32, 4).rotateZ(Math.PI), 1.15, -.06, dz * 1.2), MAT.buz);
  }
  // Parlayan kor gözler & kor ağız içi
  aynali(grup, basKoy(new THREE.SphereGeometry(.15, 8, 6).scale(1.45, .75, .78), .58, .26, .30), MAT.kor);
  aynali(grup, basKoy(new THREE.SphereGeometry(.19, 6, 5).scale(1.65, .62, .72), .76, -.10, 0), MAT.kor);

  // 3) Güçlendirilmiş Kıç: İkiz Yılan Boynuzu Tacı + Genişletilmiş Kanat Payandalar + Kor Mangalları
  const kicKanatPts = [V(xKic(S0 - 2.3) + .1, S0 - 2.3, yariEn(0, S0 - 2.3) + .12), V(xKic(S0 - .8) - .25, S0 - .8, yariEn(0, S0 - .8) + .45), V(XK_U - .45, YU + .15, EN_U + .56), V(XK_U - .72, YU + 1.55, EN_U + .76), V(XK_U - .30, YU + 2.75, EN_U + .40)];
  const { geo: kkGeo } = konikBoru(kicKanatPts, t => R(.24, .06, Math.pow(t, .85)), 24, 8);
  aynali(grup, kkGeo, MAT.celik);
  const boynuzPts = [V(XK_U - .28, YU + .62, .52), V(XK_U - .48, YU + 1.18, 1.38), V(XK_U - .80, YU + 2.02, 2.22), V(XK_U - .42, YU + 2.95, 2.52)];
  const { geo: bGeo, curve: bC } = konikBoru(boynuzPts, t => R(.20, .045, t), 20, 8);
  aynali(grup, bGeo, MAT.parlak);
  for (const t of [.35, .62, .85]) {
    const p = bC.getPointAt(t);
    aynali(grup, cubukGeo(p, p.clone().add(V(-.38, .46, .28)), .065, .012, 5), MAT.buz);
  }
  aynali(grup, cubukGeo(V(xKic(S0 - 2.4) + .2, S0 - 2.4, yariEn(0, S0 - 2.4) + .18), V(XK_U - .38, YU + .25, EN_U + .45), .26, .35, 6), MAT.zirh);
  tekEkle(grup, new THREE.OctahedronGeometry(.38, 0).scale(.45, 1.35, .95).translate(XK_U - .44, S0 + 1.25, 0), MAT.kor);
  tekEkle(grup, new THREE.TorusGeometry(.50, .075, 6, 16).rotateY(Math.PI / 2).translate(XK_U - .40, S0 + 1.25, 0), MAT.parlak);
  for (const s of [-1, 1]) {
    const mP = V(XK_U - .68, YU + .95, s * (EN_U + .48));
    mangalEkle(grup, mP, 1.08);
    tekEkle(grup, cubukGeo(V(XK_U - .18, YU + .1, s * (EN_U + .1)), mP.clone().add(V(0, -.16, 0)), .08, .06, 6), MAT.celik);
  }
  return grup;
}

// =========================================================================
// KONSEPT B · KARA KANAT (SAVAŞÇI KANATLARI & KILIÇ TACI)
// =========================================================================
function konseptKaraKanat() {
  const grup = new THREE.Group();

  const kanatBicak = (boy, en, kal) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.lineTo(-boy * .22, en * .52); sh.lineTo(-boy, en * .18);
    sh.lineTo(-boy * .78, -en * .38); sh.lineTo(-boy * .15, -en * .46); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: kal, bevelEnabled: true, bevelThickness: kal * .35, bevelSize: kal * .3, bevelSegments: 1 }).translate(0, 0, -kal / 2);
  };

  // 1) Kıç ve yan gövdeden dışa-yukarı açılan 6 katmanlı Parlak Çelik Savaşçı Kanadı (55°'de muazzam siluet!)
  const kanatlar = [
    { s: .46, dy: .10, boy: 3.3, en: .68, egY: -.20, egZ: .22, aciX: .16, d: .26 },
    { s: .39, dy: .30, boy: 4.0, en: .78, egY: -.22, egZ: .28, aciX: .22, d: .32 },
    { s: .32, dy: .52, boy: 4.7, en: .86, egY: -.24, egZ: .34, aciX: .28, d: .38 },
    { s: .25, dy: .76, boy: 5.4, en: .92, egY: -.26, egZ: .40, aciX: .34, d: .44 },
    { s: .18, dy: 1.04, boy: 6.0, en: .98, egY: -.28, egZ: .46, aciX: .40, d: .50 },
    { s: .11, dy: 1.36, boy: 6.5, en: 1.02, egY: -.30, egZ: .54, aciX: .46, d: .56 }
  ];
  kanatlar.forEach((k, idx) => {
    const y = sal(k.s) + k.dy;
    const p = nokta(k.s, y, k.d);
    const g = kanatBicak(k.boy, k.en, .12);
    g.rotateZ(-k.egZ).rotateY(k.egY).rotateX(k.aciX).translate(p.x, p.y, p.z);
    aynali(grup, g, idx % 2 === 0 ? MAT.zirh : MAT.celik);
    // Her kanadın üst sırtında parlak buz-çelik kılıç kenarı (55°'de jilet gibi parlar!)
    const kenar = kanatBicak(k.boy * .98, k.en * .30, .14);
    kenar.translate(0, k.en * .32, 0).rotateZ(-k.egZ).rotateY(k.egY).rotateX(k.aciX).translate(p.x, p.y, p.z);
    aynali(grup, kenar, idx % 2 === 0 ? MAT.parlak : MAT.buz);
    const tas = new THREE.OctahedronGeometry(.18, 0).scale(1.5, .8, .65).translate(p.x + .15, p.y, p.z + .06);
    aynali(grup, tas, MAT.kor);
  });

  // 2) Orta küpeşte boyunca 5 dövme çelik savaş kalkanı (tam üst topların arasında!)
  for (const x of [-1.17, .79, 2.75, 4.71, 6.67]) {
    const s = sBul(x, 3.6);
    const y = kupeste(s) - .24;
    const p = nokta(s, y, .22), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    const kalkan = new THREE.CylinderGeometry(.48, .48, .12, 6).rotateX(Math.PI / 2).scale(.92, 1.18, 1);
    kalkan.rotateY(ya).translate(p.x, p.y, p.z);
    aynali(grup, kalkan, MAT.zirh);
    const cerceve = new THREE.TorusGeometry(.45, .065, 5, 6).scale(.92, 1.18, 1);
    cerceve.rotateY(ya).translate(p.x + n.x * .06, p.y + n.y * .06, p.z + n.z * .06);
    aynali(grup, cerceve, MAT.buz);
    const gobek = new THREE.ConeGeometry(.16, .20, 4).rotateX(Math.PI / 2);
    gobek.rotateY(ya).translate(p.x + n.x * .09, p.y + n.y * .09, p.z + n.z * .09);
    aynali(grup, gobek, MAT.kizil);
  }

  // 3) Burun yanlarında büyük, belirgin geriye taralı 3 bıçaklı pruva savaş kanatları!
  for (let i = 0; i < 3; i++) {
    const u = .22 + i * .26, v = .54 + i * .16;
    const p = burun(u, v, .18);
    const g = kanatBicak(3.4 + i * .55, .64, .11);
    g.rotateZ(.24 - i * .06).rotateY(.38).rotateX(.18).translate(p.x, p.y, p.z);
    aynali(grup, g, i === 2 ? MAT.buz : MAT.parlak);
    const ic = kanatBicak(2.6 + i * .45, .36, .13);
    ic.translate(-.2, -.08, 0).rotateZ(.24 - i * .06).rotateY(.38).rotateX(.18).translate(p.x, p.y, p.z);
    aynali(grup, ic, MAT.kizil);
  }

  // 4) Güçlendirilmiş Kılıç-Taçlı Kıç: Dev Çift Yükselen Kanat Kuleleri + Ayrık Savaş Mangalları
  for (let i = 0; i < 3; i++) {
    const b = kanatBicak(4.2 - i * .70, .82 - i * .10, .15);
    b.rotateZ(Math.PI * .66 - i * .16).rotateY(-.42 + i * .08).rotateX(.28);
    b.translate(XK_U - .28, YU + .48 + i * .22, EN_U + .24 + i * .18);
    aynali(grup, b, i === 0 ? MAT.buz : i === 1 ? MAT.parlak : MAT.zirh);
  }
  aynali(grup, cubukGeo(V(xKic(S0 - 2.6) - .05, S0 - 2.6, yariEn(0, S0 - 2.6) + .22), V(XK_U - .55, YU + .45, EN_U + .45), .30, .42, 6), MAT.zirh);
  aynali(grup, cubukGeo(V(XK_U - .55, YU + .45, EN_U + .45), V(XK_U - .72, YU + 2.90, EN_U + .82), .22, .03, 5), MAT.buz);
  for (const [z, h] of [[.75, 1.15], [1.35, 1.65]]) {
    aynali(grup, cubukGeo(V(XK_U - .34, YU + .45, z), V(XK_U - .52, YU + .45 + h, z * 1.06), .12, .02, 4), MAT.parlak);
  }
  for (const z of [.55, 1.25]) {
    aynali(grup, cubukGeo(V(xKic(S0 - 2.2) - .15, S0 - 2.2, z), V(xKic(S0 - .95) - .68, S0 - .98, z), .11, .09, 6), MAT.celik);
  }
  // Köşe mangalları kanatların hafif arkasına taşındı (temiz ayrım, sıfır çakışma!)
  for (const s of [-1, 1]) {
    const mP = V(XK_U - 1.02, YU + .85, s * (EN_U + .36));
    mangalEkle(grup, mP, 1.12);
    tekEkle(grup, cubukGeo(V(XK_U - .32, YU + .10, s * (EN_U + .12)), mP.clone().add(V(0, -.18, 0)), .09, .07, 6), MAT.parlak);
  }
  return grup;
}

// =========================================================================
// KONSEPT C · EJDERHA KABURGASI (ZIRHLI KUŞATMA ZIRHLISI)
// =========================================================================
function konseptEjderhaKaburga() {
  const grup = new THREE.Group();

  // 1) 9 çift ağır dış iskelet kaburga — gerçek sBul ile tam iki topun ORTASINDAN geçer (sıfır çakışma!)
  // Alt toplar x = -7.05 + i*1.96 (-7.05, -5.09, -3.13, -1.17, 0.79, 2.75, 4.71, 6.67)
  // Üst toplar x = -2.15 + i*1.96 (-2.15, -0.19, 1.77, 3.73, 5.69)
  // Kaburgalar alt topların tam arasından (x = -8.03, -6.07, -4.11, -2.15 üstüne çıkınca kıvrılarak atlar; en temiz noktalar: alt sıra araları + üst sırada küpeşte dikeni!)
  const kaburgaX = [-8.05, -6.07, -4.11, 7.70]; // tam boy kesintisiz kıç & baş ağır kaburgaları (üst top olmayan bölgeler)
  const kisaKaburgaX = [-2.15, -.19, 1.77, 3.73, 5.69]; // alt sıra araları (üst topun altına kadar + üst topun üstünden diken!)

  const tekKaburga = (x, tamMi, idx) => {
    const yOrta = 1.8, sAlt = sBul(x, yOrta), sUst = sBul(x, 3.5);
    const y0 = sal(sAlt) - 3.35, yUst = kupeste(sUst);
    const yKes = tamMi ? yUst : sal(sAlt) - .98; // orta bölümde üst topun hemen altında durur
    const pts = [];
    for (let j = 0; j <= 7; j++) {
      const f = j / 7, y = R(y0, yKes, f), s = sBul(x, y);
      pts.push(nokta(s, y, .18 + .10 * Math.sin(f * Math.PI)));
    }
    if (tamMi) {
      const tepe = pts[pts.length - 1], dBoy = x < 0 ? 1.25 : 1.05;
      pts.push(tepe.clone().add(V(-.42, dBoy * .62, .22)));
      pts.push(tepe.clone().add(V(-.96, dBoy, .38)));
    }
    const { geo } = konikBoru(pts, t => tamMi && t > .74 ? R(.16, .03, (t - .74) / .26) : R(.12, .16, t), 18, 6);
    aynali(grup, geo, idx % 2 === 0 ? MAT.celik : MAT.zirh);
    if (tamMi) {
      const tepe = nokta(sUst, yUst, .22), dBoy = x < 0 ? 1.25 : 1.05;
      aynali(grup, cubukGeo(tepe.clone().add(V(-.32, dBoy * .52, .18)), tepe.clone().add(V(-1.02, dBoy * 1.06, .40)), .10, .016, 5), MAT.buz);
    } else {
      // Orta bölümde üst topun TAM ÜSTÜNDEN çıkan büyük ejderha sırt dikeni!
      const tepe = nokta(sUst, yUst, .20), dBoy = .95;
      aynali(grup, cubukGeo(tepe.clone().add(V(0, -.12, -.02)), tepe.clone().add(V(-.88, dBoy, .34)), .13, .018, 5), MAT.parlak);
      aynali(grup, new THREE.BoxGeometry(.22, .18, .18).translate(tepe.x, tepe.y - .08, tepe.z + .05), MAT.kor);
    }
  };
  kaburgaX.forEach((x, i) => tekKaburga(x, true, i));
  kisaKaburgaX.forEach((x, i) => tekKaburga(x, false, i));

  // Küpeşte boyunca ağır parlak çelik omurga şeridi + ince kor ocağı çizgisi
  const seritPts = [], korPts = [];
  for (let i = 0; i <= 26; i++) {
    const s = R(.04, .88, i / 26);
    seritPts.push(nokta(s, kupeste(s) - .04, .24));
    korPts.push(nokta(s, kupeste(s) - .20, .20));
  }
  aynali(grup, konikBoru(seritPts, .11, 34, 6).geo, MAT.parlak);
  aynali(grup, konikBoru(korPts, .038, 34, 5).geo, MAT.korYum);

  // 2) Burunda parlak çelik ejderha çene kaburgaları + pruva mızrağı kökünde çivili ejderha yakası
  for (const [v0, v1, r, m] of [[.26, .42, .13, MAT.celik], [.52, .72, .15, MAT.parlak], [.80, .96, .14, MAT.buz]]) {
    const bp = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; bp.push(burun(u, R(v0, v1, u), .20 + .06 * Math.sin(u * Math.PI))); }
    aynali(grup, konikBoru(bp, t => r * (1 - t * .30), 16, 6).geo, m);
  }
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const kok = V(17.25, 5.55, 0);
    const uc = kok.clone().add(V(1.15, .54 + Math.cos(a) * .64, Math.sin(a) * .64));
    tekEkle(grup, cubukGeo(kok, uc, .11, .018, 5), MAT.buz);
  }

  // 3) Güçlendirilmiş Kale Burcu Kıcı: Gövdeye sıfır boşlukla eriyen konik zırhlı burçlar (pencerelere çakışmaz!)
  // Altı gövde kavisine konik daralarak oturur (havada düz taban yok!), pencerelerin arkasına/dışına alınır!
  const burcX = XK_U - .55, burcZ = EN_U + .42;
  const altBag = V(xKic(S0 - 2.65) - .12, S0 - 2.65, yariEn(0, S0 - 2.65) + .10);
  const ustMerkez = V(burcX, YU + .15, burcZ);
  aynali(grup, cubukGeo(altBag, ustMerkez, .22, .62, 8), MAT.zirh);
  aynali(grup, new THREE.CylinderGeometry(.72, .64, .30, 8).translate(burcX, YU + .22, burcZ), MAT.parlak);
  aynali(grup, new THREE.CylinderGeometry(.58, .66, .72, 8).translate(burcX, YU + .66, burcZ), MAT.celik);
  // Burç üstünde 6 sivri çelik mazgal dişi
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    aynali(grup, new THREE.ConeGeometry(.14, .68, 4).translate(burcX + Math.cos(a) * .54, YU + 1.28, burcZ + Math.sin(a) * .54), MAT.buz);
  }
  for (const s of [-1, 1]) mangalEkle(grup, V(burcX, YU + 1.42, s * burcZ), 1.2);
  // Konik burç üst kısmında dar kor kale mazgal ışığı
  aynali(grup, new THREE.BoxGeometry(.16, .95, .20).translate(burcX - .46, S0 + .55, burcZ), MAT.kor);
  // Kıç üstünde zırhlı kale mazgalları (ortada randa boşluğu)
  for (const z of [.68, 1.26]) {
    aynali(grup, new THREE.BoxGeometry(.42, .72, .34).translate(XK_U - .34, YU + .65, z), MAT.zirh);
    aynali(grup, new THREE.ConeGeometry(.16, .62, 4).translate(XK_U - .34, YU + 1.30, z), MAT.buz);
  }
  for (const z of [.35, 1.05]) {
    aynali(grup, cubukGeo(V(xKic(S0 - 2.3) - .10, S0 - 2.3, z), V(xKic(S0 - .92) - .75, S0 - .96, z), .16, .12, 6), MAT.celik);
  }
  return grup;
}

// =========================================================================
// KONSEPT D · KIZIL KRAKEN & KRAL TACI (DENİZLER HAKİMİ İMZA GEMİSİ)
// =========================================================================
function konseptKrakenTac() {
  const grup = new THREE.Group();

  // 1) Ana Dev Kızıl-Çelik Kraken Dokunacı (1.45× daha kaslı, 55°'de net okunur!)
  const anaPts = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    if (t < .76) {
      const u = t / .76, s = R(.02, .88, u);
      const y = u < .24
        ? R(S0 - 1.35, sal(s) - .92, st(0, .24, u))
        : u < .78
          ? sal(s) - .92 + Math.sin(u * Math.PI * 4) * .17
          : R(sal(s) - .92, sal(s) - .05, st(.78, 1, u));
      anaPts.push(nokta(s, y, .32 + .12 * Math.sin(u * Math.PI)));
    } else {
      const u = (t - .76) / .24;
      const p = burun(R(.02, .90, u), R(.78, .98, u), .32 * (1 - u * .40));
      p.y += Math.sin(u * Math.PI) * .38;
      anaPts.push(p);
    }
  }
  const rAna = t => R(.44, .08, Math.pow(t, .82));
  const { geo: anaGeo, curve: anaC } = konikBoru(anaPts, rAna, 56, 8);
  aynali(grup, anaGeo, MAT.kizil);

  // Dokunaç sırtında parlak çelik zırh sırtı + altında iri buz-çelik vantuz düğmeleri!
  const sirtPts = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28, p = anaC.getPointAt(t), r = rAna(t);
    sirtPts.push(p.clone().add(V(0, r * .72, r * .45)));
  }
  aynali(grup, konikBoru(sirtPts, t => R(.14, .035, t), 40, 6).geo, MAT.parlak);
  for (let i = 2; i < 34; i++) {
    const t = i / 35, p = anaC.getPointAt(t), r = rAna(t);
    aynali(grup, new THREE.SphereGeometry(r * .56, 6, 5).translate(p.x, p.y - r * .70, p.z + r * .58), MAT.buz);
  }

  // 2) Üst Kıç Dokunacı: mangalların dışından büyük ve heybetli kıvrılarak göğe yükselir!
  const ustPts = [
    nokta(.20, S0 - 1.0, .34),
    nokta(.12, S0 + .40, .48),
    nokta(.04, YU + .15, .66),
    V(XK_U - .50, YU + 1.25, EN_U + .95),
    V(XK_U - 1.15, YU + 2.45, EN_U + 1.15),
    V(XK_U - .45, YU + 3.25, EN_U + .55),
    V(XK_U + .15, YU + 2.70, EN_U + .10)
  ];
  const { geo: ustGeo, curve: ustC } = konikBoru(ustPts, t => R(.38, .065, Math.pow(t, .8)), 30, 8);
  aynali(grup, ustGeo, MAT.celik);
  for (let i = 2; i < 16; i++) {
    const t = i / 17, p = ustC.getPointAt(t), r = R(.36, .06, t);
    aynali(grup, new THREE.SphereGeometry(r * .58, 6, 5).translate(p.x, p.y - r * .35, p.z + r * .58), MAT.buz);
  }

  // 3) Alt Burun Dokunacı: su hattından yukarı sarılıp burun yanağını kavrar
  const altPts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    altPts.push(burun(R(.05, .74, u), R(.18, .78, u), .28 + .08 * Math.sin(u * Math.PI)));
  }
  aynali(grup, konikBoru(altPts, t => R(.28, .06, t), 20, 7).geo, MAT.parlak);

  // Pruva mızrağı kökünde Kraliyet Çelik Tacı
  for (let i = 0; i < 5; i++) {
    const a = (i - 2) * .62;
    const kok = V(17.15, 5.50, 0);
    const uc = kok.clone().add(V(1.20, .56 + Math.cos(a) * .60, Math.sin(a) * .60));
    tekEkle(grup, cubukGeo(kok, uc, .10, .022, 5), MAT.buz);
  }

  // 4) Güçlendirilmiş Kral Tacı Kıcı: Mevcut pusula madalyonunun ÜSTÜNDE yükselen 6 Uçlu Savaşçı Kral Tacı!
  aynali(grup, cubukGeo(V(xKic(S0 - 2.6) - .05, S0 - 2.6, yariEn(0, S0 - 2.6) + .24), V(XK_U - .52, YU + .45, EN_U + .52), .28, .38, 8), MAT.zirh);
  const tacDis = [
    { z: .68, h: 1.35, r: .14, kor: true },
    { z: 1.32, h: 1.95, r: .16, kor: true },
    { z: 1.98, h: 2.50, r: .18, kor: false }
  ];
  for (const d of tacDis) {
    const b0 = V(XK_U - .36, YU + .62, d.z);
    const b1 = V(XK_U - .58, YU + .62 + d.h, d.z * 1.08);
    aynali(grup, cubukGeo(b0, b1, d.r, .025, 5), MAT.buz);
    if (d.kor) aynali(grup, new THREE.OctahedronGeometry(.17, 0).scale(.6, 1.3, .8).translate(XK_U - .46, YU + .92, d.z), MAT.kor);
  }
  // Taç taban kemeri (mevcut kıç kemerinin tam üstüne oturur — madalyonu ASLA kapatmaz!)
  const kemerPts = [];
  for (let i = 0; i <= 14; i++) {
    const w = i / 14 * 2 - 1;
    kemerPts.push(V(XK_U - .36 - .16 * (1 - w * w), YU + .52 + .42 * Math.cos(w * Math.PI / 2), w * (EN_U + .52)));
  }
  tekEkle(grup, konikBoru(kemerPts, .15, 22, 8).geo, MAT.parlak);
  // Taç tepe ortasında (madalyonun üstünde, randa bumbasının altında!) parlayan kor mücevheri
  tekEkle(grup, new THREE.OctahedronGeometry(.34, 0).scale(.45, 1.15, .85).translate(XK_U - .50, YU + 1.02, 0), MAT.kor);

  for (const z of [.45, 1.15, 1.75]) {
    aynali(grup, cubukGeo(V(xKic(S0 - 2.3) - .12, S0 - 2.3, z * .85), V(xKic(S0 - .92) - .78, S0 - .95, z), .11, .08, 6), MAT.parlak);
  }
  for (const s of [-1, 1]) {
    mangalEkle(grup, V(XK_U - .72, YU + 1.08, s * (EN_U + .46)), 1.05);
    mangalEkle(grup, V(XK_U - .82, S0 - .25, s * (EN_U + .28)), .82);
  }
  return grup;
}

// ---- Konsept tanımları ----
const SECENEKLER = {
  mevcut: {
    ad: '0 · Mevcut (Sade V2)',
    aciklama: 'Şu an yerel main’deki Elit Gemi V2: uzatılmış demir pruva, sade borda ve standart kıç.',
    kur: null
  },
  A: {
    ad: 'A · Deniz Yılanı (Leviathan)',
    aciklama: 'Her iki bordadan kıvrılarak burunda açılmış çenesi ve kor gözleriyle tıslayan 3D zırhlı Deniz Yılanı + ikiz yılan boynuzlu, mangallı kıç.',
    kur: konseptYilan
  },
  B: {
    ad: 'B · Kara Kanat (Savaşçı)',
    aciklama: 'Kıçtan öne açılan 6 katmanlı dövme çelik savaşçı kanatları, orta borda kalkanları, pruva kanatçıkları + kılıç-taçlı ve mangallı dev kıç.',
    kur: konseptKaraKanat
  },
  C: {
    ad: 'C · Ejderha Kaburgası (Kuşatma)',
    aciklama: 'Gövdeyi kavrayıp küpeşte üstünde geriye kıvrılan 9 çift çelik dış kaburga-diken, çivili pruva yakası + sekizgen kale burçlu zırhlı kıç.',
    kur: konseptEjderhaKaburga
  },
  D: {
    ad: 'D · Kızıl Kraken & Kral Tacı',
    aciklama: 'Kıçtan çıkıp bordayı ve burnu pençe gibi saran çelik Kraken dokunaçları + 6 uçlu savaşçı kral tacı ve 4’lü kor mangallı imparatorluk kıçı.',
    kur: konseptKrakenTac
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const qs = new URLSearchParams(location.search);
const el = id => document.getElementById(id), kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');

const durum = {
  mod: qs.get('mod') || 'grid',
  secenek: qs.get('secenek') || 'A',
  aci: qs.get('aci') || 'kicYan',
  yelken: qs.get('yelken') || 'sv1',
  gorunum: qs.get('gorunum') || 'tam'
};

const YELKEN_SEC = {
  sv1:  { temelRenk: '#f4efe2', float: 0.04, gorselId: 'elit_sv1' },
  sv5:  { temelRenk: '#2a1818', float: 0.04, gorselId: 'elit_sv5' },
  sv10: { temelRenk: '#16141a', float: 0.04, gorselId: 'elit_sv10' }
};

// ---- Sahne, deniz ve 5 gemi ----
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S);

const gemiler = {};
for (const id of ['mevcut', ...DORT_ID]) {
  const kapGrup = new THREE.Group();
  const govde = firkateynGovde('obsidyen:dolgun');
  const arma = firkateynArma('obsidyen:dolgun');
  kapGrup.add(govde, arma.grup);
  if (SECENEKLER[id].kur) kapGrup.add(SECENEKLER[id].kur());
  kapGrup.scale.setScalar(1.22);
  o.S.add(kapGrup);
  gemiler[id] = { id, kap: kapGrup, arma, mat: arma.mat, bayrakG: arma.bayrakG };
}

function yelkenUygula() {
  const esya = YELKEN_SEC[durum.yelken] || YELKEN_SEC.sv1;
  Object.values(gemiler).forEach(g => firkateynGiydir(g.mat, esya));
}

function gorunumUygula() {
  const tam = durum.gorunum === 'tam';
  Object.values(gemiler).forEach(g => { g.arma.grup.visible = tam; });
}

// ---- 2×2 grid başlık katmanı ----
function gridKatmaniKur() {
  gridEl.replaceChildren();
  for (const id of DORT_ID) {
    const s = SECENEKLER[id];
    const kart = document.createElement('div');
    kart.className = 'kart-katman';
    const b = document.createElement('div');
    b.className = 'kart-baslik';
    b.textContent = `${s.ad} · Tam Ekran İncele →`;
    b.onclick = () => { durum.mod = 'tek'; durum.secenek = id; uiGuncelle(); };
    const alt = document.createElement('div');
    alt.className = 'kart-alt';
    alt.textContent = s.aciklama;
    kart.append(b, alt);
    gridEl.appendChild(kart);
  }
}
gridKatmaniKur();

// ---- Kameralar ----
const KAMERALAR = {
  kicYan:     { dir: new THREE.Vector3(-.66, .34, .67).normalize(), hedef: new THREE.Vector3(-4.5, 6.2, 0), gorus: 34 },
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(1.5, 8.5, 0), gorus: 58 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(1.5, 8.0, 0), gorus: 112 },
  kicYakin:   { dir: new THREE.Vector3(-.86, .26, .44).normalize(), hedef: new THREE.Vector3(-13.8, 7.6, 0), gorus: 18 },
  yan:        { dir: new THREE.Vector3(.02, .16, .98).normalize(), hedef: new THREE.Vector3(2.5, 7.0, 0), gorus: 38 },
  pruvaYan:   { dir: new THREE.Vector3(.62, .28, .73).normalize(), hedef: new THREE.Vector3(11.5, 6.4, 0), gorus: 30 },
  ust:        { dir: new THREE.Vector3(-.05, .98, .18).normalize(), hedef: new THREE.Vector3(1.5, 6.5, 0), gorus: 44 },
  don:        { dir: new THREE.Vector3(-.52, .32, .79).normalize(), hedef: new THREE.Vector3(0, 7.0, 0), gorus: 42 }
};

let azimut = 0, egim = .32, gorus = 34, hedef = new THREE.Vector3(-4.5, 6.2, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.kicYan;
  azimut = Math.atan2(k.dir.x, k.dir.z);
  egim = Math.asin(Math.max(-.98, Math.min(.98, k.dir.y)));
  gorus = k.gorus;
  hedef.copy(k.hedef);
}

kap.addEventListener('pointerdown', e => { surukle = true; manuel = true; sonX = e.clientX; sonY = e.clientY; });
window.addEventListener('pointerup', () => { surukle = false; });
window.addEventListener('pointermove', e => {
  if (!surukle) return;
  azimut -= (e.clientX - sonX) * .0075;
  egim = Math.max(.02, Math.min(1.48, egim + (e.clientY - sonY) * .006));
  sonX = e.clientX; sonY = e.clientY;
});
kap.addEventListener('wheel', e => {
  e.preventDefault();
  gorus = Math.max(11, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

// ---- Üst bar ----
function dugmeler(id, baslik, liste, degis, sinifFn) {
  const box = el(id);
  box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = ad;
    const ek = sinifFn ? sinifFn(val) : '';
    b.className = `${ek} ${durum[id] === val ? 'aktif' : ''}`.trim();
    b.onclick = () => { durum[id] = val; uiGuncelle(); degis(val); };
    box.appendChild(b);
  }
}

function uiGuncelle() {
  dugmeler('mod', 'Görünüm:', [
    ['grid', '2×2 Karşılaştır (A–D)'],
    ['tek', 'Tekli 360° Detay']
  ], () => {});

  dugmeler('secenek', 'Konsept:', [
    ['mevcut', '0 · Mevcut'],
    ['A', 'A · Deniz Yılanı'],
    ['B', 'B · Kara Kanat'],
    ['C', 'C · Ejderha Kaburgası'],
    ['D', 'D · Kraken & Taç']
  ], () => { durum.mod = 'tek'; uiGuncelle(); }, v => v === 'mevcut' ? 'eski' : '');

  dugmeler('aci', 'Kamera:', [
    ['kicYan', 'Kıç & Yan'],
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['kicYakin', 'Kıç Yakın'],
    ['yan', 'Yan Profil'],
    ['pruvaYan', 'Pruva & Yan'],
    ['ust', 'Üstten'],
    ['don', '360° Dönüş']
  ], v => kameraSec(v));

  dugmeler('yelken', 'Yelken:', [
    ['sv1', 'Elit SV.1'],
    ['sv5', 'Elit SV.5'],
    ['sv10', 'Elit SV.10']
  ], () => yelkenUygula());

  dugmeler('gorunum', 'Yelkenler:', [
    ['tam', 'Tam Gemi'],
    ['govde', 'Yalnız Gövde (Detay)']
  ], () => gorunumUygula());

  gridEl.classList.toggle('acik', durum.mod === 'grid');
  if (durum.mod === 'grid') {
    bilgi.style.display = 'none';
  } else {
    bilgi.style.display = 'block';
    const s = SECENEKLER[durum.secenek] || SECENEKLER.A;
    bilgi.innerHTML = `<b>${s.ad}</b> — ${s.aciklama}<br><span style="color:#a9b4c4">Sürükle: 360° döndür · Tekerlek: yakınlaş/uzaklaş · "Yalnız Gövde" ile kıç ve yan heykelleri çıplak incele</span>`;
  }
}

kameraSec(durum.aci);
uiGuncelle();
yelkenGorselleriHazir(() => yelkenUygula());
gorunumUygula();

// ---- Render döngüsü ----
let son = performance.now(), T = 0, sonBoyut = '';
function sahneCiz(aktifId, vx, vy, vw, vh) {
  Object.values(gemiler).forEach(g => { g.kap.visible = g.id === aktifId; });
  const a = Math.max(1, vw) / Math.max(1, vh);
  const gorusEf = gorus * 1.06;
  o.C.top = gorusEf / 2; o.C.bottom = -gorusEf / 2;
  o.C.left = -gorusEf * a / 2; o.C.right = gorusEf * a / 2;
  o.C.updateProjectionMatrix();
  o.R.shadowMap.needsUpdate = true;
  o.R.setRenderTarget(null);
  o.R.setViewport(vx, vy, vw, vh);
  o.R.setScissor(vx, vy, vw, vh);
  o.R.render(o.S, o.C);
}

requestAnimationFrame(function ciz(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000));
  son = t; T += dt;
  if (durum.aci === 'don' && !manuel) azimut += dt * .32;

  // Mangallardaki kor parıltısı hafifçe nefes alır
  MAT.kor.emissiveIntensity = 1.45 + Math.sin(T * 4.5) * .22;

  const dalga = (durum.aci === 'kicYakin' || durum.aci === 'yan') ? .10 : .30;
  Object.values(gemiler).forEach(g => {
    g.kap.position.y = Math.sin(T * 1.4) * .10 * dalga;
    g.kap.rotation.x = Math.sin(T * 1.1) * .014 * dalga;
    g.kap.rotation.z = Math.cos(T * 1.5) * .008 * dalga;
    if (g.bayrakG) flamaDalga(g.bayrakG, T);
  });

  const dir = new THREE.Vector3(Math.sin(azimut) * Math.cos(egim), Math.sin(egim), Math.cos(azimut) * Math.cos(egim));
  o.kameraTakip(hedef.x, hedef.z, gorus, 10);
  o.C.position.copy(hedef).addScaledVector(dir, 520);
  o.C.lookAt(hedef);
  deniz.guncelle(T, o.C, hedef.x, hedef.z, 400, 600);

  const W = kap.clientWidth, H = kap.clientHeight;
  if (!W || !H) { requestAnimationFrame(ciz); return; }
  const bKey = `${W}x${H}`;
  if (bKey !== sonBoyut) {
    sonBoyut = bKey;
    o.R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    o.R.setSize(W, H);
  }

  if (durum.mod === 'grid') {
    o.R.setScissorTest(true);
    const hw = Math.floor(W / 2), hh = Math.floor(H / 2);
    sahneCiz('A', 0, H - hh, hw, hh);
    sahneCiz('B', hw, H - hh, W - hw, hh);
    sahneCiz('C', 0, 0, hw, H - hh);
    sahneCiz('D', hw, 0, W - hw, H - hh);
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
  } else {
    o.R.setScissorTest(false);
    o.R.setViewport(0, 0, W, H);
    Object.values(gemiler).forEach(g => { g.kap.visible = g.id === durum.secenek; });
    const a = Math.max(1, W) / Math.max(1, H);
    o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
    o.C.left = -gorus * a / 2; o.C.right = gorus * a / 2;
    o.C.updateProjectionMatrix();
    o.ciz();
  }

  requestAnimationFrame(ciz);
});
