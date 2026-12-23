// 4 Tamamen Özgün, Sıfırdan Prosedürel Savaşçı Gemi Gövdesi · 3D Önizleme
// Her birinin kendi gövde kesiti, kendi renk/malzeme DNA'sı, kendi kıç kalesi, kendi yan mimarisi ve kendi pruvası vardır.
import * as THREE from 'three';
import { sahneKur, KAMERA_YON } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { yelkenGorselleriHazir } from './render/gemi.js';
import { ARMA, ARMALAR, firkateynGovde, firkateynArma, firkateynGiydir } from './render/buyukFirkateyn.js';
import { buyukFirkateynArma, flamaDalga } from './render/buyukFirkateynArma.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = (a, b, t) => a + (b - a) * t;
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const YUK = V(0, 1, 0);
const SU = -.20;

// ---- Ortak Geometri & Doku Kurucuları ----
function aynali(grup, geo, mat) {
  const m1 = new THREE.Mesh(geo, mat); m1.castShadow = true; m1.receiveShadow = !mat.emissiveIntensity;
  grup.add(m1);
  const g2 = geo.clone();
  const p = g2.attributes.position, n = g2.attributes.normal;
  for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); if (n) n.setZ(i, -n.getZ(i)); }
  if (g2.index) { const a = g2.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
  else for (const ad of Object.keys(g2.attributes)) {
    const q = g2.attributes[ad], k = q.itemSize, a = q.array;
    for (let i = 0; i < q.count; i += 3) for (let m = 0; m < k; m++) { const t = a[i * k + m]; a[i * k + m] = a[(i + 1) * k + m]; a[(i + 1) * k + m] = t; }
  }
  const m2 = new THREE.Mesh(g2, mat); m2.castShadow = true; m2.receiveShadow = m1.receiveShadow;
  grup.add(m2);
}
function tek(grup, geo, mat) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = !mat.emissiveIntensity;
  grup.add(m); return m;
}
function ag(nu, nv, f, ters = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const [p, u, v] = f(i / nu, j / nv);
    pos.push(p.x, p.y, p.z); uv.push(u, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    ters ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function cubuk(a, b, r0, r1, kenar = 8) {
  const d = b.clone().sub(a), len = Math.max(.001, d.length());
  const g = new THREE.CylinderGeometry(r1, r0, len, kenar, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, d.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}
function konikBoru(pts, rFn, seg = 34, k = 8) {
  const c = new THREE.CatmullRomCurve3(pts);
  const g = new THREE.TubeGeometry(c, seg, 1, k, false);
  const p = g.attributes.position, o = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; c.getPointAt(t, o);
    const r = typeof rFn === 'function' ? rFn(t) : rFn;
    for (let j = 0; j <= k; j++) {
      const a = i * (k + 1) + j;
      p.setXYZ(a, o.x + (p.getX(a) - o.x) * r, o.y + (p.getY(a) - o.y) * r, o.z + (p.getZ(a) - o.z) * r);
    }
  }
  g.computeVertexNormals(); return { geo: g, curve: c };
}
function pahliKutu(bx, by, bz, pah = .04) {
  const a = Math.max(.01, bx / 2 - pah), b = Math.max(.01, by / 2 - pah);
  const s = new THREE.Shape(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: Math.max(.01, bz - pah * 2), bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 1 }).translate(0, 0, -bz / 2 + pah);
}
function kanatBicak(boy, en, kal) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0); sh.lineTo(-boy * .20, en * .52); sh.lineTo(-boy, en * .22);
  sh.lineTo(-boy * .74, -en * .38); sh.lineTo(-boy * .14, -en * .46); sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth: kal, bevelEnabled: true, bevelThickness: kal * .32, bevelSize: kal * .28, bevelSegments: 1 }).translate(0, 0, -kal / 2);
}

// Prosedürel zırh/kalas dokusu (her geminin kendi yüzey karakteri)
function yuzeyDokusu(taban, serit, cizgi, percin = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = taban; g.fillRect(0, 0, 512, 512);
  const sira = percin ? 10 : 18, H = 512 / sira;
  for (let i = 0; i < sira; i++) {
    const y = i * H;
    if (serit && i >= Math.floor(sira * .36) && i <= Math.floor(sira * .64)) {
      g.fillStyle = serit; g.fillRect(0, y, 512, H);
    }
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.08)';
    g.fillRect(0, y, 512, H);
    g.fillStyle = cizgi; g.fillRect(0, y, 512, percin ? 3.5 : 2.5);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(0, y + (percin ? 3.5 : 2.5), 512, 1.5);
    if (percin) {
      for (let x = 20; x < 512; x += 64) {
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y, 3, H);
        g.fillStyle = 'rgba(220,235,250,.32)';
        g.beginPath(); g.arc(x + 12, y + 10, 3, 0, 7); g.arc(x + 12, y + H - 10, 3, 0, 7); g.fill();
      }
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// Ortak parametrik taban gövde kurucusu (her konsept kendi profil fonksiyonlarıyla tamamen farklı gövde çıkarır!)
function bazGovdeKur(cfg) {
  const grup = new THREE.Group();
  const { xKic, xBas, sal, kupeste, guverteY, yariEn, mGovde, mGuverte, mKiris, mMetal, mParlak, mTop, mCam } = cfg;
  const xs = (s, y) => R(xKic(y), xBas(y), s);
  const nokta = (s, y, d = 0) => {
    const p = V(xs(s, y), y, yariEn(s, y));
    if (!d) return p;
    const e = .008, a = V(xs(Math.max(0, s - e), y), y, yariEn(Math.max(0, s - e), y)), b = V(xs(Math.min(1, s + e), y), y, yariEn(Math.min(1, s + e), y));
    const c = V(xs(s, y - .06), y - .06, yariEn(s, y - .06)), d2 = V(xs(s, y + .06), y + .06, yariEn(s, y + .06));
    const n = b.sub(a).cross(d2.sub(c)); if (n.z < 0) n.negate(); n.y *= .35;
    return p.addScaledVector(n.normalize(), d);
  };
  const dik = (s, y) => nokta(s, y, 1).sub(nokta(s, y)).normalize();
  const sBul = (x, y) => kis((x - xKic(y)) / Math.max(.1, xBas(y) - xKic(y)));

  // Dış gövde kaplaması
  aynali(grup, ag(52, 14, (u, v) => {
    const y = R(SU, kupeste(u), Math.pow(v, .9));
    const p = nokta(u, y);
    return [p, p.x / 7, (y - sal(u) + 5.5) / 8.5];
  }), mGovde);
  // Küpeşte iç yüzü
  aynali(grup, ag(42, 1, (u, v) => {
    const y = R(guverteY(u) - .1, kupeste(u), v);
    const p = nokta(u, y); p.z = Math.max(0, p.z - .28);
    return [p, p.x / 7, v];
  }, true), mGovde);
  // Ana güverte (kesintisiz)
  tek(grup, ag(46, 6, (u, v) => {
    const y = guverteY(u), e = Math.max(.02, yariEn(u, y) - .20), w = v * 2 - 1;
    return [V(xs(u, y), y + .12 * (1 - w * w), -w * e), xs(u, y) / 6, w * e / 3];
  }), mGuverte);
  // Kıç aynası (kapalı arka yüzey)
  tek(grup, ag(12, 14, (u, v) => {
    const w = u * 2 - 1, y = R(SU, kupeste(0), Math.pow(v, .9));
    const x = xKic(y) - .32 * (1 - w * w);
    return [V(x, y, w * yariEn(0, y)), w * .5, (y - sal(0) + 5.5) / 8.5];
  }), mGovde);
  // Küpeşte üst başlığı (kalın çerçeve)
  const kPts = [];
  for (let i = 0; i <= 32; i++) { const s = i / 32; kPts.push(nokta(s, kupeste(s) + .04, -.04)); }
  aynali(grup, konikBoru(kPts, .18, 40, 6).geo, mKiris);
  // Su hattı ve orta kuşaklar
  for (const [dy, r, m] of [[-2.6, .14, mKiris], [-.85, .11, mMetal], [-.15, .09, mParlak]]) {
    const bPts = [];
    for (let i = 0; i <= 30; i++) { const s = i / 30; bPts.push(nokta(s, Math.max(SU + .2, sal(s) + dy), .09)); }
    aynali(grup, konikBoru(bPts, r, 36, 6).geo, m);
  }
  // 8 ağır alt top (parlak namlulu ve zırh çerçeveli)
  for (let i = 0; i < 8; i++) {
    const x = -6.6 + i * 1.92, s = sBul(x, 2.0), y = sal(s) - 1.68;
    const p = nokta(s, y, .08), n = dik(s, y), ya = Math.atan2(n.x, n.z);
    const kCer = pahliKutu(1.18, 1.08, .26, .04).rotateY(ya).translate(p.x, p.y, p.z);
    aynali(grup, kCer, mMetal);
    const namlu = new THREE.CylinderGeometry(.25, .34, 1.65, 10).rotateX(Math.PI / 2).translate(0, 0, .52).rotateY(ya).translate(p.x, p.y, p.z);
    aynali(grup, namlu, mTop);
    const bilezik = new THREE.TorusGeometry(.28, .055, 6, 12).translate(0, 0, 1.24).rotateY(ya).translate(p.x, p.y, p.z);
    aynali(grup, bilezik, mParlak);
  }
  // 3 orta ambar ızgarası + dümen dolabı
  for (const x of [.6, 2.6, 4.6]) {
    const s = sBul(x, 3.0), y = guverteY(s) + .16;
    tek(grup, pahliKutu(1.45, .24, 1.95, .03).translate(x, y, 0), mKiris);
    tek(grup, pahliKutu(1.22, .28, 1.70, .02).translate(x, y + .04, 0), mMetal);
  }
  // Kıç aynası ışıklı savaş pencereleri
  if (mCam) {
    const yP = sal(0) - .10, eP = yariEn(0, yP) - .55;
    for (let i = 0; i < 5; i++) {
      const z = R(-eP, eP, i / 4), x = xKic(yP) - .34 * (1 - (z / (eP + .55)) ** 2);
      tek(grup, new THREE.BoxGeometry(.14, 1.05, .52).translate(x - .05, yP, z), mCam);
      tek(grup, pahliKutu(.20, 1.22, .68, .03).translate(x, yP, z), mMetal);
    }
  }

  const kutu = new THREE.Box3(V(xKic(6) - 1, -2, -4.5), V(18.5, 9, 4.5));
  const olcu = {
    kutu,
    guverte: x => guverteY(sBul(x, 3.5)),
    borda: x => { const s = kis(sBul(x, 3.8), .01, .98), y = kupeste(s); return { z: yariEn(s, y), y: y + .1 }; }
  };
  return { grup, olcu, nokta, dik, sBul, xs };
}

// =========================================================================
// A · LEVIATHAN · EJDERHA-YILAN ZIRHLISI (Gece Çeliği · Gümüş-Bronz · Buz Rünü)
// =========================================================================
function gemiLeviathan() {
  const mGovde = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#16202d', '#1e3246', 'rgba(0,0,0,.72)', true), roughness: .36, metalness: .38, side: THREE.DoubleSide });
  const mGuv = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#2d3742', null, 'rgba(0,0,0,.55)'), roughness: .75, side: THREE.DoubleSide });
  const mBronz = new THREE.MeshStandardMaterial({ color: '#c4a66a', roughness: .28, metalness: .68 });
  const mGumus = new THREE.MeshStandardMaterial({ color: '#c8d9ea', roughness: .22, metalness: .80 });
  const mZirh = new THREE.MeshStandardMaterial({ color: '#1b2736', roughness: .38, metalness: .52 });
  const mRun = new THREE.MeshStandardMaterial({ color: '#0c3b52', emissive: '#28d8ff', emissiveIntensity: 1.75, roughness: .30 });

  // Alçak-geniş omuzlu, iki ucu (baş ve kıç) Drakkar gibi sert yukarı şahlanan yırtıcı gövde!
  const xKic = y => -12.6 - .26 * (y - 1);
  const xBas = y => 9.8 + 5.8 * Math.pow(Math.max(0, (y + 1.5) / 8.5), .75);
  const sal = s => 3.25 + 2.65 * Math.pow(Math.max(0, (s - .50) / .50), 2.1) + 3.40 * Math.pow(Math.max(0, (.44 - s) / .44), 1.9);
  const kupeste = s => sal(s) + .45 + .95 * st(.28, .04, s) + .65 * st(.74, .98, s);
  const guverteY = s => sal(s) - .55 + .55 * st(.28, .08, s);
  const yariEn = (s, y) => {
    const t = kis((y + 1.5) / 7.5);
    const orta = 3.15 * Math.pow(Math.sin(Math.PI * Math.pow(kis(s, .01, .99), .88)), .58);
    const kicMin = s < .15 ? 1.55 * (1 - s / .15) : 0;
    const kesit = .65 + .35 * Math.sin(Math.PI * .55 * Math.min(1, t + .2));
    return Math.max(.14, Math.max(orta, kicMin) * kesit);
  };

  const b = bazGovdeKur({ xKic, xBas, sal, kupeste, guverteY, yariEn, mGovde, mGuverte: mGuv, mKiris: mZirh, mMetal: mBronz, mParlak: mGumus, mTop: mGumus, mCam: mRun });
  const { grup, nokta } = b;

  // 1) İki yanda dışa taşan ZIRHLI EJDERHA OMUZ KALKANLARI (sponsons — 55°'de bambaşka geniş siluet!)
  for (let i = 0; i < 7; i++) {
    const s = R(.14, .82, i / 6), y = kupeste(s) - .18, p = nokta(s, y, .38);
    const plaka = kanatBicak(2.4, .95, .20).rotateZ(.12).rotateY(-.18).rotateX(.45).translate(p.x + .8, p.y, p.z);
    aynali(grup, plaka, i % 2 ? mBronz : mZirh);
    const run = new THREE.OctahedronGeometry(.22, 0).scale(1.6, .6, .6).translate(p.x, p.y + .12, p.z + .14);
    aynali(grup, run, mRun);
  }

  // 2) Gövde boyunca kıvrılan DEV GÜMÜŞ-BRONZ LEVİATHAN OMURGASI (kıçtan başa 3D zırhlı yılan gövdesi)
  const yPts = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30, s = R(.04, .96, t);
    const y = t < .22 ? R(kupeste(s) + .2, sal(s) - .75, t / .22) : t < .78 ? sal(s) - .75 + Math.sin(t * 18) * .28 : R(sal(s) - .75, kupeste(s) + .35, (t - .78) / .22);
    yPts.push(nokta(s, y, .40 + .16 * Math.sin(t * Math.PI)));
  }
  const { geo: yGeo, curve: yC } = konikBoru(yPts, t => .44 - .12 * Math.abs(t - .5), 54, 8);
  aynali(grup, yGeo, mBronz);
  for (let i = 2; i < 32; i++) {
    const t = i / 33, p = yC.getPointAt(t);
    aynali(grup, new THREE.ConeGeometry(.14, .85, 4).rotateZ(.55).translate(p.x - .2, p.y + .42, p.z + .16), i % 2 ? mGumus : mBronz);
  }

  // 3) DEV 4.5m ŞAHLANAN EJDERHA BAŞI PRUVA + AĞZINDAN ÇIKAN 7.5m BUZ-ÇELİK MIZRAK!
  const b0 = V(xBas(5.5) - .6, 5.2, 0);
  const boyunPts = [V(xBas(2.0) - .4, 2.0, 0), V(xBas(4.5), 4.6, 0), V(16.6, 6.9, 0), V(18.2, 7.9, 0)];
  tek(grup, konikBoru(boyunPts, t => R(.85, .52, t), 22, 8).geo, mZirh);
  // Boyun zırh plakaları & rün çizgisi
  for (let i = 0; i < 6; i++) {
    const p = new THREE.CatmullRomCurve3(boyunPts).getPointAt(i / 5);
    tek(grup, new THREE.CylinderGeometry(.68 - i * .05, .74 - i * .05, .36, 8).rotateZ(-.55).translate(p.x, p.y, 0), i % 2 ? mBronz : mGumus);
  }
  // Devasa Ejderha Kafası (üst çene, açık alt çene, 2.5m geriye kıvrılan boynuzlar, buz-mavi gözler & ağız alevi!)
  const hk = V(18.1, 7.8, 0);
  tek(grup, new THREE.ConeGeometry(1.05, 3.6, 5).rotateZ(-Math.PI / 2 + .18).scale(1, .68, .85).translate(hk.x + 1.5, hk.y + .42, 0), mZirh);
  tek(grup, new THREE.ConeGeometry(.76, 3.2, 4).rotateZ(-Math.PI / 2 + .18).scale(1, .55, .62).translate(hk.x + 1.6, hk.y + .68, 0), mBronz);
  tek(grup, new THREE.ConeGeometry(.78, 2.8, 4).rotateZ(-Math.PI / 2 - .22).scale(1, .52, .72).translate(hk.x + 1.2, hk.y - .58, 0), mZirh);
  aynali(grup, new THREE.ConeGeometry(.24, 3.2, 5).rotateZ(Math.PI * .70).rotateY(.22).translate(hk.x - .6, hk.y + 1.45, .62), mGumus);
  aynali(grup, new THREE.ConeGeometry(.16, 2.1, 5).rotateZ(Math.PI * .62).rotateY(.35).translate(hk.x - .3, hk.y + .85, .82), mBronz);
  aynali(grup, new THREE.SphereGeometry(.26, 8, 6).scale(1.5, .75, .75).translate(hk.x + .85, hk.y + .52, .56), mRun);
  tek(grup, new THREE.SphereGeometry(.48, 8, 6).scale(1.6, .75, .85).translate(hk.x + 1.2, hk.y - .05, 0), mRun);
  // Ağzından fırlayan 7.2m Buz-Çelik Savaş Mızrağı!
  const aci = 22 * Math.PI / 180, yon = V(Math.cos(aci), Math.sin(aci), 0), mKok = V(18.6, 7.6, 0), mUc = mKok.clone().addScaledVector(yon, 6.8);
  tek(grup, cubuk(mKok, mUc, .24, .09, 8), mGumus);
  tek(grup, new THREE.ConeGeometry(.26, 1.6, 4).scale(1, 1, .55).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, yon)).translate(mUc.x + yon.x * .8, mUc.y + yon.y * .8, 0), mRun);

  // 4) GÖĞE KIVRILAN DEV İKİZ EJDERHA KUYRUĞU KIÇ KALESİ!
  const yK = kupeste(0), xK = xKic(yK), eK = yariEn(0, yK);
  const kuyrukPts = [V(xK + .5, yK - 2.2, eK + .2), V(xK - .8, yK + .2, eK + .75), V(xK - 2.2, yK + 2.4, eK + 1.25), V(xK - 1.2, yK + 4.4, eK + .65), V(xK + .4, yK + 3.8, eK + .25)];
  aynali(grup, konikBoru(kuyrukPts, t => R(.58, .12, t), 26, 8).geo, mZirh);
  aynali(grup, konikBoru(kuyrukPts.map(q => q.clone().add(V(-.18, .18, .18))), t => R(.22, .05, t), 26, 6).geo, mBronz);
  // Kuyruk ucunda dev buz-çelik yüzgeç bıçağı
  aynali(grup, kanatBicak(2.6, 1.35, .16).rotateZ(.95).rotateY(.35).translate(xK - .8, yK + 3.9, eK + .72), mGumus);
  // Kıç ortasında dev parlayan Buz Rünü Madalyonu + 2 dev buz feneri
  tek(grup, new THREE.OctahedronGeometry(.85, 0).scale(.35, 1.4, 1.0).translate(xK - .55, sal(0) + 1.2, 0), mRun);
  tek(grup, new THREE.TorusGeometry(1.05, .14, 6, 16).rotateY(Math.PI / 2).translate(xK - .48, sal(0) + 1.2, 0), mBronz);
  aynali(grup, new THREE.CylinderGeometry(.38, .22, 1.15, 6).translate(xK - 1.1, yK + 1.5, eK + .85), mRun);

  return {
    grup, olcu: b.olcu,
    renk: { direk: '#1c2430', altin: '#c4a66a' },
    civadra: { demirPruva: true, kok: [mKok.x, mKok.y], aci, boy: 6.8, demirT: .92, tepeT: .74, arka: [12.5, 8.8], alt: [16.5, 4.6], flokDerin: 1.7 }
  };
}

// =========================================================================
// B · KARA ANKA · KANATLI İMPARATORLUK DREDNOTU (Siyah · Altın · Dev Kanatlar)
// =========================================================================
function gemiKaraAnka() {
  const mGovde = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#121216', '#281810', 'rgba(0,0,0,.80)', true), roughness: .34, metalness: .32, side: THREE.DoubleSide });
  const mGuv = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#342a22', null, 'rgba(0,0,0,.55)'), roughness: .75, side: THREE.DoubleSide });
  const mAltin = new THREE.MeshStandardMaterial({ color: '#d8a236', roughness: .24, metalness: .76 });
  const mParlakAltin = new THREE.MeshStandardMaterial({ color: '#ffe184', roughness: .18, metalness: .84 });
  const mSiyah = new THREE.MeshStandardMaterial({ color: '#18181f', roughness: .40, metalness: .48 });
  const mAlev = new THREE.MeshStandardMaterial({ color: '#501804', emissive: '#ff6414', emissiveIntensity: 1.75, roughness: .35 });

  // Ağır, su hattında çok geniş (tumblehome) drednot gövde + 3 katlı yükselen İmparator Kıç Kulesi!
  const xKic = y => -12.4 - .16 * (y - 1);
  const xBas = y => 8.2 + 7.2 * Math.pow(Math.max(0, (y + 2) / 8.0), .62);
  const sal = s => 3.55 + 1.35 * Math.pow(Math.max(0, (s - .45) / .55), 2) + 3.15 * Math.pow(Math.max(0, (.42 - s) / .42), 1.65);
  const kupeste = s => sal(s) + .35 + 1.95 * st(.32, .05, s) + .55 * st(.78, .98, s);
  const guverteY = s => sal(s) - .75 + 1.25 * st(.32, .08, s);
  const yariEn = (s, y) => {
    const t = kis((y + 2) / 8);
    const taban = 3.55 * (1 - .52 * Math.pow(Math.max(0, (s - .48) / .52), 1.6)) * (1 - .14 * Math.pow(Math.max(0, 1 - s / .38), 1.5));
    const tumblehome = 1 - .26 * Math.pow(t, 1.3); // su hattında dev geniş, yukarıda zırh gibi içe eğimli!
    return Math.max(.14, taban * tumblehome);
  };

  const b = bazGovdeKur({ xKic, xBas, sal, kupeste, guverteY, yariEn, mGovde, mGuverte: mGuv, mKiris: mSiyah, mMetal: mAltin, mParlak: mParlakAltin, mTop: mAltin, mCam: mAlev });
  const { grup, nokta } = b;

  // 1) SU ÜSTÜNDEN 3 METRE DIŞA AÇILAN DEV ALTIN-SİYAH ANKA KANATLARI! (55° kamerada efsanevi siluet!)
  const kanatDizi = [
    { s: .62, dy: .2, boy: 4.5, en: 1.15, zEk: .55, aciY: -.34, aciZ: .18, aciX: .55 },
    { s: .50, dy: .4, boy: 5.8, en: 1.35, zEk: .85, aciY: -.38, aciZ: .22, aciX: .58 },
    { s: .38, dy: .7, boy: 7.2, en: 1.55, zEk: 1.15, aciY: -.42, aciZ: .28, aciX: .60 },
    { s: .28, dy: 1.0, boy: 7.8, en: 1.55, zEk: 1.35, aciY: -.45, aciZ: .34, aciX: .62 },
    { s: .19, dy: 1.4, boy: 8.2, en: 1.65, zEk: 1.50, aciY: -.48, aciZ: .40, aciX: .64 }
  ];
  kanatDizi.forEach((k, i) => {
    const p = nokta(k.s, sal(k.s) + k.dy, .22);
    const ana = kanatBicak(k.boy, k.en, .22).rotateZ(-k.aciZ).rotateY(k.aciY).rotateX(k.aciX).translate(p.x, p.y, p.z + k.zEk * .25);
    aynali(grup, ana, mSiyah);
    const kenar = kanatBicak(k.boy * 1.02, k.en * .36, .25).translate(0, k.en * .34, 0).rotateZ(-k.aciZ).rotateY(k.aciY).rotateX(k.aciX).translate(p.x, p.y, p.z + k.zEk * .25);
    aynali(grup, kenar, i % 2 === 0 ? mParlakAltin : mAltin);
    const alev = new THREE.BoxGeometry(k.boy * .52, .16, .28).rotateZ(-k.aciZ).rotateY(k.aciY).rotateX(k.aciX).translate(p.x - k.boy * .22, p.y + .15, p.z + k.zEk * .35);
    aynali(grup, alev, mAlev);
  });

  // 2) ALTIN ANKA PRUVA KOÇBAŞI + İKİZ ÖN KANAT + UZUN ALTIN-ÇELİK MIZRAK!
  const pKok = V(16.6, 5.4, 0), aci = 25 * Math.PI / 180, yon = V(Math.cos(aci), Math.sin(aci), 0), pUc = pKok.clone().addScaledVector(yon, 7.6);
  // Altın zırhlı koçbaşı bıçağı
  tek(grup, kanatBicak(5.2, 2.2, .45).rotateZ(Math.PI + .30).translate(14.5, 4.2, 0), mAltin);
  aynali(grup, kanatBicak(4.4, 1.05, .18).rotateZ(.18).rotateY(.42).rotateX(.48).translate(15.2, 4.6, .85), mParlakAltin);
  tek(grup, cubuk(pKok.clone().addScaledVector(yon, -1.2), pUc, .30, .11, 8), mAltin);
  for (const t of [.25, .58, .92]) {
    const q = pKok.clone().addScaledVector(yon, 7.6 * t);
    tek(grup, cubuk(q.clone().addScaledVector(yon, -.18), q.clone().addScaledVector(yon, .18), .34 - t * .15, .34 - t * .15, 10), mParlakAltin);
  }
  tek(grup, new THREE.ConeGeometry(.24, 1.65, 4).scale(1, 1, .55).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, yon)).translate(pUc.x + yon.x * .82, pUc.y + yon.y * .82, 0), mParlakAltin);

  // 3) 3 KATLI ALTIN İMPARATOR TAHT KULESİ KIÇI!
  const yK = kupeste(0), xK = xKic(yK), eK = yariEn(0, yK);
  // Yükseltilmiş katedral kemer kulesi + geniş dairesel altın balkon (-X kıç yönüne tam simetrik!)
  tek(grup, new THREE.CylinderGeometry(eK + .55, eK + .25, .42, 16, 1, false, Math.PI, Math.PI).translate(xK, sal(0) - .75, 0), mAltin);
  tek(grup, new THREE.CylinderGeometry(eK + .62, eK + .58, .22, 16, 1, false, Math.PI, Math.PI).translate(xK, sal(0) + .05, 0), mParlakAltin);
  // İki dev altın kanat kulesi (kıçı devasa bir imparator tahtı yapar)
  aynali(grup, new THREE.CylinderGeometry(.68, .28, 4.8, 6).translate(xK - .45, yK - 1.2, eK + .52), mSiyah);
  aynali(grup, new THREE.CylinderGeometry(.82, .72, .38, 6).translate(xK - .45, yK + 1.25, eK + .52), mParlakAltin);
  aynali(grup, new THREE.ConeGeometry(.65, 2.4, 6).translate(xK - .45, yK + 2.65, eK + .52), mAltin);
  // Kulelerin önünde alevli büyük altın savaş mangalları
  aynali(grup, new THREE.OctahedronGeometry(.48, 1).scale(1, 1.5, 1).translate(xK - 1.05, yK + 1.65, eK + .52), mAlev);
  aynali(grup, new THREE.TorusGeometry(.52, .08, 6, 12).rotateX(Math.PI / 2).translate(xK - 1.05, yK + 1.35, eK + .52), mParlakAltin);

  return {
    grup, olcu: b.olcu,
    renk: { direk: '#1a1510', altin: '#d8a236' },
    civadra: { demirPruva: true, kok: [pKok.x, pKok.y], aci, boy: 7.6, demirT: .92, tepeT: .75, arka: [12.0, 8.2], alt: [15.4, 3.0], flokDerin: 1.7 }
  };
}

// =========================================================================
// C · DEMİR TRİDENT · ÇİFT KOLLU KUŞATMA ZIRHLISI (Trimaran Demir Savaş Makinesi!)
// =========================================================================
function gemiDemirTrident() {
  const mGovde = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#21262f', '#6b1218', 'rgba(0,0,0,.82)', true), roughness: .35, metalness: .55, side: THREE.DoubleSide });
  const mGuv = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#2b2d34', null, 'rgba(0,0,0,.60)', true), roughness: .65, metalness: .25, side: THREE.DoubleSide });
  const mCelik = new THREE.MeshStandardMaterial({ color: '#7e8fa0', roughness: .26, metalness: .74 });
  const mParlak = new THREE.MeshStandardMaterial({ color: '#d0e0f0', roughness: .20, metalness: .82 });
  const mDemir = new THREE.MeshStandardMaterial({ color: '#181b22', roughness: .42, metalness: .58 });
  const mKor = new THREE.MeshStandardMaterial({ color: '#4a1004', emissive: '#ff4408', emissiveIntensity: 1.90, roughness: .35 });

  // Köşeli, zırhlı, ağır savaş gemisi gövdesi + İKİ YANDA SU HATTINA İNEN ZIRHLI YAN MAHİVR GÖVDELERİ (TRİMARAN!)
  const xKic = y => -12.0 - .12 * (y - 1);
  const xBas = y => 8.8 + 6.4 * Math.pow(Math.max(0, (y + 2) / 7.5), .55);
  const sal = s => 3.50 + 1.10 * Math.pow(Math.max(0, (s - .50) / .50), 1.8) + 2.50 * Math.pow(Math.max(0, (.38 - s) / .38), 1.7);
  const kupeste = s => sal(s) + .55 + 1.55 * st(.28, .06, s);
  const guverteY = s => sal(s) - .55 + .95 * st(.28, .08, s);
  const yariEn = (s, y) => {
    const base = 2.65 * (1 - .60 * Math.pow(Math.max(0, (s - .56) / .44), 1.75)) * (1 - .10 * Math.pow(Math.max(0, 1 - s / .32), 1.5));
    return Math.max(.14, base);
  };

  const b = bazGovdeKur({ xKic, xBas, sal, kupeste, guverteY, yariEn, mGovde, mGuverte: mGuv, mKiris: mDemir, mMetal: mCelik, mParlak, mTop: mParlak, mCam: mKor });
  const { grup } = b;

  // 1) OYUNDA HİÇ OLMAYAN İMZA: İKİ YANDA ZIRHLI BIÇAK YAN GÖVDELERİ (TRIMARAN OUTRIGGER RAMS)!
  // Su hattında z = ±5.15 konumunda, 18 metre boyunda bıçak gibi iki yan zırhlı savaş gövdesi!
  const yanGovde = ag(24, 8, (u, v) => {
    const x = R(-8.8, 12.2, u);
    const boyOran = Math.sin(Math.PI * Math.pow(u, .85));
    const yuk = R(SU, 2.35 * Math.pow(boyOran, .45) + (u > .7 ? (u - .7) * 3.8 : 0), v);
    const en = .92 * boyOran * Math.sin(Math.PI * Math.max(.08, v * .88));
    const zMerkez = 5.15 - (u > .75 ? (u - .75) * 1.6 : 0);
    return [V(x, yuk, zMerkez + (v < .5 ? -en : en) * .95), u * 3, v];
  });
  aynali(grup, yanGovde, mGovde);
  // Yan gövdelerin üst sırt zırhı + sivri çelik koçbaşı uçları (üç dişli Trident silueti!)
  aynali(grup, new THREE.BoxGeometry(15.5, .42, 1.35).translate(1.2, 2.15, 5.10), mDemir);
  aynali(grup, new THREE.BoxGeometry(15.8, .18, .48).translate(1.2, 2.42, 5.10), mParlak);
  aynali(grup, new THREE.ConeGeometry(.75, 4.6, 4).rotateZ(-Math.PI / 2 + .18).scale(1, .72, .62).translate(12.2, 2.65, 4.72), mParlak);
  // Yan gövde dış tarafında yanan kor ocak yarıkları!
  for (const x of [-4.2, -.5, 3.2, 6.8]) {
    aynali(grup, new THREE.BoxGeometry(2.1, .34, .22).translate(x, 1.35, 5.82), mKor);
    aynali(grup, new THREE.BoxGeometry(2.3, .52, .16).translate(x, 1.35, 5.76), mCelik);
  }
  // Ana gövdeyi yan gövdelere kilitleyen 3 AĞIR DÖVME ÇELİK KÖPRÜ KEMERİ (topların üstünden/aralarından!)
  for (const x of [-5.8, 1.2, 7.8]) {
    const p1 = V(x, 3.45, 2.2), p2 = V(x + .4, 3.95, 3.7), p3 = V(x + .6, 2.25, 5.10);
    aynali(grup, konikBoru([p1, p2, p3], .38, 14, 6).geo, mDemir);
    aynali(grup, konikBoru([p1.clone().add(V(0, .30, 0)), p2.clone().add(V(0, .30, 0)), p3.clone().add(V(0, .28, 0))], .14, 14, 6).geo, mParlak);
    // Köprü üstünde ileri bakan ağır savaş kalkanı / mahmuz
    aynali(grup, new THREE.ConeGeometry(.26, 1.15, 4).rotateZ(-Math.PI / 2).translate(x + .9, 3.95, 3.7), mParlak);
  }

  // 2) AĞIR 3 BIÇAKLI MERKEZ KUŞATMA KOÇBAŞI + 7.5m DEMİR MIZRAK!
  const pKok = V(16.2, 5.2, 0), aci = 26 * Math.PI / 180, yon = V(Math.cos(aci), Math.sin(aci), 0), pUc = pKok.clone().addScaledVector(yon, 7.5);
  tek(grup, cubuk(pKok.clone().addScaledVector(yon, -1.6), pUc, .34, .12, 8), mDemir);
  tek(grup, cubuk(pKok.clone().add(V(0, .28, 0)), pUc.clone().add(V(0, .14, 0)), .10, .06, 6), mParlak);
  tek(grup, new THREE.ConeGeometry(.34, 1.9, 4).scale(1, 1, .52).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, yon)).translate(pUc.x + yon.x * .95, pUc.y + yon.y * .95, 0), mParlak);
  // Merkez koçbaşı bıçakları
  tek(grup, new THREE.ConeGeometry(1.15, 4.4, 4).rotateZ(-Math.PI / 2 + .22).scale(1, .85, .36).translate(15.8, 3.6, 0), mCelik);
  tek(grup, new THREE.BoxGeometry(2.4, .32, .52).rotateZ(.22).translate(14.8, 3.3, 0), mKor);

  // 3) İKİZ KALE BURCU & DEV KOR OCAĞI KIÇI!
  const yK = kupeste(0), xK = xKic(yK), eK = yariEn(0, yK);
  // İki devasa zırhlı kale kulesi + mazgallı kale surları
  aynali(grup, cubuk(V(xK - .2, 1.5, eK + .1), V(xK - .65, yK + 1.6, eK + .75), .45, .95, 8), mDemir);
  aynali(grup, new THREE.CylinderGeometry(1.08, .98, .42, 8).translate(xK - .65, yK + 1.65, eK + .75), mParlak);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    aynali(grup, new THREE.BoxGeometry(.34, .75, .34).translate(xK - .65 + Math.cos(a) * .78, yK + 2.15, eK + .75 + Math.sin(a) * .78), mCelik);
  }
  // Kulelerin içinde yanan dev kor kazanları + kule dış duvarında kor ızgara
  aynali(grup, new THREE.OctahedronGeometry(.58, 1).scale(1, 1.4, 1).translate(xK - .65, yK + 2.35, eK + .75), mKor);
  aynali(grup, new THREE.BoxGeometry(.25, 2.2, .38).translate(xK - 1.35, yK - .5, eK + .75), mKor);
  // Ortada devasa demir ocak ızgarası
  tek(grup, new THREE.BoxGeometry(.32, 1.85, 2.4).translate(xK - .42, sal(0) + .95, 0), mKor);
  for (let i = -3; i <= 3; i++) tek(grup, new THREE.BoxGeometry(.42, 2.0, .14).translate(xK - .45, sal(0) + .95, i * .36), mDemir);

  return {
    grup, olcu: b.olcu,
    renk: { direk: '#17191f', altin: '#8e9dab' },
    civadra: { demirPruva: true, kok: [pKok.x, pKok.y], aci, boy: 7.5, demirT: .92, tepeT: .75, arka: [11.8, 8.0], alt: [15.4, 3.0], flokDerin: 1.7 }
  };
}

// =========================================================================
// D · KIZIL İMPARATOR · KEMİK-PLATİN KABURGA & 3 KATLI KATEDRAL KALYONU
// =========================================================================
function gemiKizilImparator() {
  const mGovde = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#590e1a', '#24070d', 'rgba(0,0,0,.68)'), roughness: .30, metalness: .22, side: THREE.DoubleSide });
  const mGuv = new THREE.MeshStandardMaterial({ map: yuzeyDokusu('#3d2520', null, 'rgba(0,0,0,.55)'), roughness: .72, side: THREE.DoubleSide });
  const mFildisi = new THREE.MeshStandardMaterial({ color: '#ede3cf', roughness: .28, metalness: .35 });
  const mPlatin = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: .20, metalness: .55 });
  const mKoyu = new THREE.MeshStandardMaterial({ color: '#1b1116', roughness: .45, metalness: .32 });
  const mYakut = new THREE.MeshStandardMaterial({ color: '#5a081e', emissive: '#ff2855', emissiveIntensity: 1.80, roughness: .30 });

  // Aşırı dramatik S-siluet: kıçta DEVASA 3 katlı yükselen İspanyol-İmparator kalesi (y = 10.2!), ortada zarif bel, önde pala gibi fırlayan burun!
  const xKic = y => -12.4 - .22 * (y - 1);
  const xBas = y => 8.0 + 6.8 * Math.pow(Math.max(0, (y + 2) / 7.5), .62);
  const sal = s => 3.30 + 1.50 * Math.pow(Math.max(0, (s - .46) / .54), 2.1) + 4.20 * Math.pow(Math.max(0, (.48 - s) / .48), 1.75);
  const kupeste = s => sal(s) + .35 + 2.10 * st(.34, .02, s) + .50 * st(.76, .98, s);
  const guverteY = s => sal(s) - .65 + 1.45 * st(.34, .06, s);
  const yariEn = (s, y) => {
    const t = kis((y + 2) / 9);
    const bel = 2.95 * (1 - .14 * Math.sin(Math.PI * s)); // kıçta ve omuzda geniş, ortada zarif bel
    const bas = 1 - .62 * Math.pow(Math.max(0, (s - .52) / .48), 1.65);
    const kic = 1 + .18 * Math.pow(Math.max(0, 1 - s / .32), 1.4) * t; // kıç yukarısı genişleyerek katedralleşir!
    return Math.max(.14, bel * bas * kic);
  };

  const b = bazGovdeKur({ xKic, xBas, sal, kupeste, guverteY, yariEn, mGovde, mGuverte: mGuv, mKiris: mKoyu, mMetal: mFildisi, mParlak: mPlatin, mTop: mFildisi, mCam: mYakut });
  const { grup, nokta } = b;

  // 1) DIŞA KAVİSLİ DEV FİLDİŞİ-PLATİN EJDERHA KABURGA KAFESİ — tam topların ARASINDAN geçer (sıfır çakışma!)
  for (const x of [-7.56, -5.64, -3.72, -1.80, .12, 2.04, 3.96, 5.88, 7.80]) {
    const s = b.sBul(x, 2.2);
    const y0 = Math.max(SU + .3, sal(s) - 2.9), y1 = kupeste(s);
    const p0 = nokta(s, y0, .18), pMid = nokta(s, (y0 + y1) / 2, .76), p1 = nokta(s, y1, .45);
    const pUc = p1.clone().add(V(-.85, 1.35, .52));
    aynali(grup, konikBoru([p0, pMid, p1, pUc], t => t < .72 ? R(.20, .24, t / .72) : R(.24, .04, (t - .72) / .28), 20, 7).geo, mFildisi);
    aynali(grup, cubuk(p1, pUc, .15, .03, 5), mPlatin);
  }
  // Kaburgaları birleştiren kıvrımlı fildişi üst kemerler
  const kemerPts = [];
  for (let i = 0; i <= 26; i++) { const s = R(.06, .88, i / 26); kemerPts.push(nokta(s, kupeste(s) + .12, .45)); }
  aynali(grup, konikBoru(kemerPts, .18, 36, 7).geo, mPlatin);

  // 2) DEV BOYNUZLU FİLDİŞİ KAFATASI-ÇENE PRUVA + UZUN KIZIL-PLATİN MIZRAK!
  const pKok = V(16.2, 5.4, 0), aci = 27 * Math.PI / 180, yon = V(Math.cos(aci), Math.sin(aci), 0), pUc = pKok.clone().addScaledVector(yon, 7.6);
  // İki devasa fildişi koç boynuzu pruvanın yanlarından kıvrılıp öne uzanır!
  const boynuzPts = [V(12.2, 4.6, 1.65), V(14.8, 5.8, 1.85), V(17.6, 6.8, 1.25), V(20.4, 7.6, .35)];
  aynali(grup, konikBoru(boynuzPts, t => R(.42, .06, t), 24, 8).geo, mFildisi);
  aynali(grup, new THREE.SphereGeometry(.28, 8, 6).translate(15.6, 5.4, .95), mYakut);
  tek(grup, cubuk(pKok.clone().addScaledVector(yon, -1.5), pUc, .28, .10, 8), mFildisi);
  tek(grup, new THREE.ConeGeometry(.28, 1.75, 4).scale(1, 1, .52).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(YUK, yon)).translate(pUc.x + yon.x * .88, pUc.y + yon.y * .88, 0), mYakut);

  // 3) DEVASA 3 KATLI KATEDRAL KIÇ KALESİ + ÇİFT BALKON + 5 UÇLU PLATİN İMPARATOR TACI!
  const yK = kupeste(0), xK = xKic(yK), eK = yariEn(0, yK);
  // Çift katlı yarım-ay fildişi-platin balkonlar (-X kıç yönüne tam simetrik!)
  for (const [yy, rEk] of [[sal(0) - .65, .75], [sal(0) + 1.25, .62]]) {
    tek(grup, new THREE.CylinderGeometry(eK + rEk, eK + rEk * .6, .38, 16, 1, false, Math.PI, Math.PI).translate(xK + .2, yy, 0), mFildisi);
    tek(grup, new THREE.CylinderGeometry(eK + rEk + .08, eK + rEk + .04, .18, 16, 1, false, Math.PI, Math.PI).translate(xK + .2, yy + .68, 0), mPlatin);
  }
  // Yanlardan taşan katedral cumba galerileri
  aynali(grup, pahliKutu(4.2, 2.4, 1.35, .08).translate(xK + 2.4, sal(0) + .55, eK + .45), mGovde);
  aynali(grup, pahliKutu(4.5, .28, 1.55, .06).translate(xK + 2.4, sal(0) + 1.80, eK + .45), mFildisi);
  aynali(grup, new THREE.BoxGeometry(3.2, 1.15, .22).translate(xK + 2.4, sal(0) + .65, eK + 1.12), mYakut);
  // 5 Uçlu Dev Platin İmparator Tacı (ortası randa bumbasına saygılı, yanlar göğe fırlayan dev katedral kuleleri!)
  for (const [z, h, r] of [[.95, 1.9, .18], [1.95, 2.8, .22], [2.85, 3.6, .26]]) {
    aynali(grup, cubuk(V(xK - .35, yK + .1, z), V(xK - .75, yK + .1 + h, z * 1.12), r, .035, 6), mPlatin);
    aynali(grup, new THREE.OctahedronGeometry(.26, 0).scale(.7, 1.5, .9).translate(xK - .55, yK + .75, z), mYakut);
  }
  // 4 yüksek yakut katedral feneri
  for (const [z, y] of [[1.45, yK + 1.35], [2.65, yK + 2.15]]) {
    aynali(grup, new THREE.CylinderGeometry(.32, .20, 1.05, 6).translate(xK - .95, y, z), mYakut);
    aynali(grup, new THREE.ConeGeometry(.42, .55, 6).translate(xK - .95, y + .75, z), mPlatin);
  }

  return {
    grup, olcu: b.olcu,
    renk: { direk: '#261016', altin: '#ede3cf' },
    civadra: { demirPruva: true, kok: [pKok.x, pKok.y], aci, boy: 7.6, demirT: .92, tepeT: .75, arka: [11.8, 8.2], alt: [15.0, 3.2], flokDerin: 1.7 }
  };
}

// ---- Konsept tanımları ----
const SECENEKLER = {
  mevcut: {
    ad: '0 · Elit Gemi V2 (Kıyas)',
    aciklama: 'Mevcut Elit Gemi V2 — yeni özgün gövdelerin ne kadar farklı ve baskın olduğunu kıyaslamak için.',
    eski: true
  },
  A: {
    ad: 'A · Leviathan (Ejderha Zırhlısı)',
    aciklama: 'Gece Çeliği · Bronz-Gümüş · Buz Rünü. Drakkar gibi şahlanan alçak-geniş gövde, 4.5m dev ejderha başı pruva, zırh omuzlar ve ikiz ejderha kuyruklu kıç.',
    kur: gemiLeviathan
  },
  B: {
    ad: 'B · Kara Anka (Kanatlı Drednot)',
    aciklama: 'Siyah Obsidyen · Parlak Altın · Alev Ocakları. Geniş zırhlı drednot gövde, su üstünden 3m dışa açılan DEV altın-siyah Anka kanatları ve 3 katlı altın taht kulesi kıç.',
    kur: gemiKaraAnka
  },
  C: {
    ad: 'C · Demir Trident (Trimaran Kuşatma)',
    aciklama: 'Dövme Demir · Çelik · Kor Ocakları. İki yanda su hattına inen zırhlı bıçak yan gövdeleri (3 dişli Trident silueti!), köprü kemerleri ve ikiz kale burçlu kor-ocaklı kıç.',
    kur: gemiDemirTrident
  },
  D: {
    ad: 'D · Kızıl İmparator (Kemik-Platin Kalyon)',
    aciklama: 'Şarap-Kızıl Lake · Fildişi-Platin · Yakut Işık. 3 katlı dev katedral kıç kalesi, gövdeyi kafes gibi saran dev fildişi kaburgalar, boynuzlu pruva ve 5 uçlu imparator tacı.',
    kur: gemiKizilImparator
  }
};

const DORT_ID = ['A', 'B', 'C', 'D'];
const qs = new URLSearchParams(location.search);
const el = id => document.getElementById(id), kap = el('sahne'), bilgi = el('bilgi'), gridEl = el('grid-etiketler');

const durum = {
  mod: qs.get('mod') || 'grid',
  secenek: qs.get('secenek') || 'A',
  aci: qs.get('aci') || 'oyunYakin',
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
  const s = SECENEKLER[id], kapGrup = new THREE.Group();
  let arma, bayrakG;
  if (s.eski) {
    const g = firkateynGovde('obsidyen:dolgun');
    arma = firkateynArma('obsidyen:dolgun');
    kapGrup.add(g, arma.grup);
    bayrakG = arma.bayrakG;
  } else {
    const yeni = s.kur();
    arma = buyukFirkateynArma(yeni.olcu, { ...ARMA, ...ARMALAR.dolgun, civadra: yeni.civadra, renk: yeni.renk });
    kapGrup.add(yeni.grup, arma.grup);
    bayrakG = arma.flama.geometry;
  }
  kapGrup.scale.setScalar(1.22);
  o.S.add(kapGrup);
  gemiler[id] = { id, kap: kapGrup, arma, mat: arma.mat, bayrakG };
}

function yelkenUygula() {
  const esya = YELKEN_SEC[durum.yelken] || YELKEN_SEC.sv1;
  Object.values(gemiler).forEach(g => firkateynGiydir(g.mat, esya));
}
function gorunumUygula() {
  const tam = durum.gorunum === 'tam';
  Object.values(gemiler).forEach(g => { g.arma.grup.visible = tam; });
}

// ---- 2×2 grid katmanı ----
function gridKatmaniKur() {
  gridEl.replaceChildren();
  for (const id of DORT_ID) {
    const s = SECENEKLER[id];
    const kart = document.createElement('div'); kart.className = 'kart-katman';
    const b = document.createElement('div'); b.className = 'kart-baslik';
    b.textContent = `${s.ad} · Tam Ekran İncele →`;
    b.onclick = () => { durum.mod = 'tek'; durum.secenek = id; uiGuncelle(); };
    const alt = document.createElement('div'); alt.className = 'kart-alt'; alt.textContent = s.aciklama;
    kart.append(b, alt); gridEl.appendChild(kart);
  }
}
gridKatmaniKur();

// ---- Kameralar ----
const KAMERALAR = {
  oyunYakin:  { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 8.5, 0), gorus: 62 },
  oyunNormal: { dir: KAMERA_YON.clone(), hedef: new THREE.Vector3(2.0, 8.0, 0), gorus: 115 },
  kicYan:     { dir: new THREE.Vector3(-.66, .34, .67).normalize(), hedef: new THREE.Vector3(-2.5, 7.0, 0), gorus: 42 },
  pruvaYan:   { dir: new THREE.Vector3(.66, .32, .68).normalize(), hedef: new THREE.Vector3(6.5, 6.8, 0), gorus: 40 },
  yan:        { dir: new THREE.Vector3(.02, .16, .98).normalize(), hedef: new THREE.Vector3(2.5, 7.2, 0), gorus: 44 },
  ust:        { dir: new THREE.Vector3(-.04, .98, .18).normalize(), hedef: new THREE.Vector3(2.0, 6.0, 0), gorus: 48 },
  don:        { dir: new THREE.Vector3(-.52, .34, .78).normalize(), hedef: new THREE.Vector3(1.5, 7.0, 0), gorus: 48 }
};

let azimut = 0, egim = .32, gorus = 62, hedef = new THREE.Vector3(2.0, 8.5, 0);
let surukle = false, sonX = 0, sonY = 0, manuel = false;

function kameraSec(ad) {
  manuel = false;
  const k = KAMERALAR[ad] || KAMERALAR.oyunYakin;
  azimut = Math.atan2(k.dir.x, k.dir.z);
  egim = Math.asin(Math.max(-.98, Math.min(.98, k.dir.y)));
  gorus = k.gorus; hedef.copy(k.hedef);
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
  e.preventDefault(); gorus = Math.max(12, Math.min(180, gorus * (e.deltaY > 0 ? 1.09 : .92)));
}, { passive: false });

function dugmeler(id, baslik, liste, degis, sinifFn) {
  const box = el(id); box.replaceChildren();
  const lb = document.createElement('span'); lb.className = 'etiket'; lb.textContent = baslik; box.appendChild(lb);
  for (const [val, ad] of liste) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = ad;
    b.className = `${sinifFn ? sinifFn(val) : ''} ${durum[id] === val ? 'aktif' : ''}`.trim();
    b.onclick = () => { durum[id] = val; uiGuncelle(); degis(val); };
    box.appendChild(b);
  }
}

function uiGuncelle() {
  dugmeler('mod', 'Görünüm:', [['grid', '2×2 Karşılaştır (A–D)'], ['tek', 'Tekli 360° Detay']], () => {});
  dugmeler('secenek', 'Gemi:', [
    ['mevcut', '0 · Elit V2'],
    ['A', 'A · Leviathan'],
    ['B', 'B · Kara Anka'],
    ['C', 'C · Demir Trident'],
    ['D', 'D · Kızıl İmparator']
  ], () => { durum.mod = 'tek'; uiGuncelle(); }, v => v === 'mevcut' ? 'eski' : '');
  dugmeler('aci', 'Kamera:', [
    ['oyunYakin', 'Oyun 55° · Yakın'],
    ['oyunNormal', 'Oyun 55° · Normal'],
    ['kicYan', 'Kıç & Yan'],
    ['pruvaYan', 'Pruva & Yan'],
    ['yan', 'Yan Profil'],
    ['ust', 'Üstten'],
    ['don', '360° Dönüş']
  ], v => kameraSec(v));
  dugmeler('yelken', 'Yelken:', [['sv1', 'Elit SV.1'], ['sv5', 'Elit SV.5'], ['sv10', 'Elit SV.10']], () => yelkenUygula());
  dugmeler('gorunum', 'Yelkenler:', [['tam', 'Tam Gemi'], ['govde', 'Yalnız Gövde (Çıplak)']], () => gorunumUygula());

  gridEl.classList.toggle('acik', durum.mod === 'grid');
  if (durum.mod === 'grid') bilgi.style.display = 'none';
  else {
    bilgi.style.display = 'block';
    const s = SECENEKLER[durum.secenek] || SECENEKLER.A;
    bilgi.innerHTML = `<b>${s.ad}</b> — ${s.aciklama}<br><span style="color:#a9b4c4">Sürükle: 360° döndür · Tekerlek: yakınlaş/uzaklaş · "Yalnız Gövde" ile saf gövde tasarımını incele</span>`;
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
  const a = Math.max(1, vw) / Math.max(1, vh), gorusEf = gorus * 1.06;
  o.C.top = gorusEf / 2; o.C.bottom = -gorusEf / 2;
  o.C.left = -gorusEf * a / 2; o.C.right = gorusEf * a / 2;
  o.C.updateProjectionMatrix();
  o.R.shadowMap.needsUpdate = true;
  o.R.setRenderTarget(null);
  o.R.setViewport(vx, vy, vw, vh); o.R.setScissor(vx, vy, vw, vh);
  o.R.render(o.S, o.C);
}

requestAnimationFrame(function ciz(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000));
  son = t; T += dt;
  if (durum.aci === 'don' && !manuel) azimut += dt * .32;

  const dalga = durum.aci === 'yan' ? .10 : .28;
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
    o.R.setScissorTest(false); o.R.setViewport(0, 0, W, H);
  } else {
    o.R.setScissorTest(false); o.R.setViewport(0, 0, W, H);
    Object.values(gemiler).forEach(g => { g.kap.visible = g.id === durum.secenek; });
    const a = Math.max(1, W) / Math.max(1, H);
    o.C.top = gorus / 2; o.C.bottom = -gorus / 2;
    o.C.left = -gorus * a / 2; o.C.right = gorus * a / 2;
    o.C.updateProjectionMatrix();
    o.ciz();
  }
  requestAnimationFrame(ciz);
});
