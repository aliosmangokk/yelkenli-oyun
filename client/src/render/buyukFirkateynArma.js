// ELİT GEMİ V2 arması: üst üste binen iki katlı dolgun yelkenler, gerçek halat merdivenler, tek büyük flok.
import * as THREE from 'three';
import { birlestir, yelkenleriBirlestir } from './birlestir.js';
import { M, yelkenMatBoya, yelkenKumasKaydi } from './gemi.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const YUKARI = V(0, 1, 0);

// Rüzgâr dolu dört köşe yelken. Üstten seren altında büzgülü, ortada tok, eteği ortadan kalkık; yüz (+x) pruvaya bakar.
export function yelkenAg(ust, alt, boy, derin) {
  const NU = 26, NV = 16, pos = [], uv = [], renk = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const v = j / NV, u = (i / NU) * 2 - 1, k = Math.abs(u);
    const en = (ust + (alt - ust) * Math.pow(v, .85)) * (1 - .055 * Math.sin(Math.PI * v));
    const karin = v < .58 ? Math.sin((v / .58) * Math.PI / 2) : 1 - .52 * Math.pow((v - .58) / .42, 1.7);
    const enine = Math.pow(Math.max(0, 1 - Math.pow(k, 2.5)), .82);
    const buzgu = Math.cos(u * Math.PI * 7) * .085 * Math.pow(1 - v, 3.2) * (1 - k * .5);          // serene bağlı büzgü
    const gergi = Math.sin((k * 1.15 - (1 - v)) * Math.PI * 2.6) * .07 * Math.pow(v, 2) * Math.pow(k, 1.4); // köşe gerginliği
    const x = derin * karin * (.24 + .76 * enine) * (v < .02 ? .2 : 1) + (buzgu + gergi) * (derin / 2.6);
    const y = -v * boy + Math.pow(v, 3) * (1 - k * k) * boy * .13 - (1 - v) * (1 - Math.abs(Math.cos(u * Math.PI * 3.5))) * .07;
    pos.push(x, y, u * en / 2);
    uv.push(1 - i / NU, 1 - v);
    // Derinlik: seren altı ve kenarlar koyu, karnın üstü aydınlık
    const g = (.70 + .30 * Math.min(1, v * 4.5)) * (1 - .16 * Math.pow(k, 5)) * (1 - .10 * Math.pow(v, 6));
    renk.push(g, g, g);
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Üçgen yelken: p0 cıvadra ucu, p1 direk tepesi, p2 alt arka köşe. uv kenar bordürünü üç kenarda da düzgün taşır.
export function ucgenAg(p0, p1, p2, derin) {
  const N = 14, pos = [], uv = [], idx = [], bas = [];
  const n = p1.clone().sub(p0).cross(p2.clone().sub(p0)).normalize(); if (n.z < 0) n.negate();
  let say = 0;
  for (let i = 0; i <= N; i++) { bas.push(say); for (let j = 0; j <= N - i; j++) {
    const b = i / N, c = j / N, a = Math.max(0, 1 - b - c);
    const kab = Math.sin(Math.PI * Math.pow(a, .8)) * Math.sin(Math.PI * c / Math.max(.001, b + c)) * Math.min(1, (b + c) * 1.6) * derin;
    const p = V(0, 0, 0).addScaledVector(p0, a).addScaledVector(p1, b).addScaledVector(p2, c).addScaledVector(n, kab);
    // Arka ve alt kenar içe hafif kavis
    p.addScaledVector(p0.clone().sub(p1.clone().add(p2).multiplyScalar(.5)), 0.10 * 4 * b * c * (1 - a));
    pos.push(p.x, p.y, p.z); uv.push(Math.min(a, b, c) * 3, b); say++;
  } }
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) {
    idx.push(bas[i] + j, bas[i + 1] + j, bas[i] + j + 1);
    if (j < N - i - 1) idx.push(bas[i] + j + 1, bas[i + 1] + j, bas[i + 1] + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Korvet, Kalyon ve Fırkateyn'in ortak kumaşı: Büyük Fırkateyn ile aynı malzeme ayarı, `yelkenGiydir` ile giydirilir.
let ortakKumas = null;
export function ortakKumasAl() {
  if (!ortakKumas) {
    ortakKumas = { yelken: M.yelken.clone(), flok: M.yelkenDuz.clone() };
    ortakKumas.yelken.vertexColors = true; ortakKumas.yelken.side = THREE.DoubleSide;
  }
  return ortakKumas;
}

export function buyukFirkateynArma(olcu, sec = {}) {
  const { yelkenC = 1, direkler, civadra, renk = {} } = sec;
  const grup = new THREE.Group();
  const mat = {
    yelken: M.yelken.clone(), flok: M.yelkenDuz.clone(),
    ahsap: new THREE.MeshStandardMaterial({ color: renk.direk || 0x4a3424, roughness: .62 }),
    koyu: new THREE.MeshStandardMaterial({ color: 0x1d1917, roughness: .62, metalness: .15 }),
    altin: new THREE.MeshStandardMaterial({ color: renk.altin || 0xc9983c, roughness: .34, metalness: .45 }),
    halat: new THREE.MeshStandardMaterial({ color: 0x1f1b19, roughness: .95 }),
    flama: new THREE.MeshStandardMaterial({ color: 0x8a1c20, roughness: .75, side: THREE.DoubleSide })
  };
  mat.yelken.vertexColors = true; mat.yelken.side = THREE.DoubleSide;
  const mk = (geo, m, ana = grup) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; ana.add(o); return o; };
  const cubuk = (a, b, r0, r1, m, kenar = 10, acik = false) => { // acik: uç kapakları görünmeyen çubuk
    const y = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, y.length(), kenar, 1, acik);
    const o = mk(g, m); o.position.copy(a).addScaledVector(y, .5); o.quaternion.setFromUnitVectors(YUKARI, y.clone().normalize()); return o;
  };
  const ip = (a, b, r = .04) => cubuk(a, b, r, r, mat.halat, r < .03 ? 3 : 4, true);
  const yelkenler = [];

  const seren = (x, y, en, r) => {
    for (const s of [-1, 1]) {
      cubuk(V(x, y, 0), V(x, y - .06, s * en / 2), r, r * .5, mat.ahsap);
      cubuk(V(x, y - .05, s * en * .455), V(x, y - .055, s * en * .47), r * .8, r * .8, mat.altin);
      const uc = mk(new THREE.SphereGeometry(r * .78, 6, 4), mat.altin); uc.position.set(x, y - .06, s * en / 2);
    }
    cubuk(V(x, y, -.42), V(x, y, .42), r * 1.28, r * 1.28, mat.koyu);
    const bag = Math.round(en / 1.15);
    for (let i = 1; i < bag; i++) { const z = (i / bag - .5) * en * .9; if (Math.abs(z) > .5) cubuk(V(x, y, z - .045), V(x, y, z + .045), r * 1.12, r * 1.12, mat.halat, 6, true); }
  };
  const canak = (x, y, r) => { // gözcü çanaklığı
    const a = mk(new THREE.CylinderGeometry(r, r * .62, .42, 14), mat.ahsap); a.position.set(x, y, 0);
    const b = mk(new THREE.TorusGeometry(r, .06, 5, 16), mat.altin); b.rotation.x = Math.PI / 2; b.position.set(x, y + .21, 0);
    const c = mk(new THREE.TorusGeometry(r * 1.02, .045, 4, 16), mat.koyu); c.rotation.x = Math.PI / 2; c.position.set(x, y + .72, 0);
    for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; cubuk(V(x + Math.cos(t) * r, y + .2, Math.sin(t) * r), V(x + Math.cos(t) * r * 1.02, y + .72, Math.sin(t) * r * 1.02), .035, .035, mat.koyu, 4, true); }
  };
  const carmih = (x, yUst, dUst) => { // küpeşteden çanaklığa gerçek halat merdiven
    const b = olcu.borda(x - .5), bz = px => (px < x - .5 ? Math.min(b.z, olcu.borda(px).z) : b.z) - .1; // kıçta daralan bordayı izler
    for (const s of [-1, 1]) {
      const N = 5, alt = [], ust = [];
      for (let i = 0; i < N; i++) { const px = x - 1.75 + i * .62; alt.push(V(px, b.y + .05, s * bz(px))); ust.push(V(x - .22 + i * .09, yUst, s * dUst)); ip(alt[i], ust[i], .045); }
      const B = Math.round((yUst - b.y) / .62);
      for (let k = 1; k < B; k++) { const t = k / B; ip(alt[0].clone().lerp(ust[0], t), alt[N - 1].clone().lerp(ust[N - 1], t), .026); }
      cubuk(V(x - 2, b.y, s * bz(x - 2)), V(x + .98, b.y, s * (b.z - .1)), .1, .1, mat.koyu, 6);
    }
  };

  const tepe = direkler.map(d => {
    const y0 = olcu.guverte(d.x), kr = d.kalin || 1;
    const p = (t, dx = 0) => V(d.x + dx, y0 + d.boy * t, 0);
    cubuk(V(d.x, y0 - .6, 0), p(.60), .40 * kr, .31 * kr, mat.ahsap, 14);
    cubuk(p(.50, .16), p(.90, .16), .24 * kr, .16 * kr, mat.ahsap, 12);
    cubuk(p(.86, .16), p(1, .16), .12 * kr, .07 * kr, mat.ahsap, 8);
    for (const t of [.06, .16, .27, .38, .49]) cubuk(p(t), p(t).add(V(0, .2, 0)), (.42 - t * .16) * kr, (.42 - t * .16) * kr, t === .06 || t === .49 ? mat.altin : mat.koyu, 14);
    for (const t of [.53, .88]) cubuk(p(t, .08), p(t, .08).add(V(0, .16, 0)), .34 * kr * (t > .6 ? .72 : 1), .34 * kr * (t > .6 ? .72 : 1), mat.koyu, 10);
    const top = mk(new THREE.SphereGeometry(.17 * kr, 10, 8), mat.altin); top.position.copy(p(1, .16));
    if (!d.sade) canak(d.x + .05, y0 + d.boy * .595, .86 * kr); // sade: Latin ve yelpaze yelkenli NPC direği
    if (!d.sade) carmih(d.x, y0 + d.boy * .585, .74 * kr);
    if (!d.sade) for (const s of [-1, 1]) for (const q of [-.35, 0, .3]) ip(V(d.x + q, y0 + d.boy * .63, s * .84 * kr), p(.885, .16 + q * .12), .032);
    // Yelken katları: üst katın eteği alt katın serenini örter, arada gök görünmez
    for (const k of d.katlar) {
      const yS = y0 + d.boy * k.t, ust = k.ust * yelkenC, alt = k.alt * yelkenC, boy = k.boy * d.boy;
      seren(d.x + .48, yS, ust + 1.1, k.r || .17);
      const o = mk(yelkenAg(ust, alt, boy, k.derin * yelkenC), mat.yelken); o.position.set(d.x + .56, yS - .10, 0);
      Object.assign(o.userData, { rol: 'yelken', kumas: 'yelken' }); yelkenler.push(o);
      const ac = k.baglaZ ?? alt / 2; // alt köşe halatları (kıça ve aşağı)
      for (const s of [-1, 1]) if (k.iskota) { const bb = olcu.borda(d.x - 1.5); ip(V(d.x + .56 + k.derin * .12, yS - .1 - boy, s * ac), V(d.x - 2.4, bb.y, s * (bb.z - .1)), .035); }
    }
    return { x: d.x + .16, y: y0 + d.boy, y0, d };
  });

  // Pruva bağlantısı + ön üçgen flok
  const on = tepe[0], Y = t => on.y0 + on.d.boy * t;
  const flokEkle = (a, b, c, de) => { const f = mk(ucgenAg(a, b, c, de), mat.flok); Object.assign(f.userData, { rol: 'yelkenDuz', kumas: 'flok' }); f.receiveShadow = false; ip(a, b, .04); };
  let c0, yon, uc;
  if (civadra.demirPruva) {
    // Gövde ucundan uzatılan dövme demir pruva: ayrı ahşap cıvadra çizilmez, flok ve istralya doğrudan demire bağlanır
    c0 = V(...civadra.kok, 0); yon = V(Math.cos(civadra.aci), Math.sin(civadra.aci), 0);
    uc = c0.clone().addScaledVector(yon, civadra.boy * (civadra.demirT ?? .93));
    const flokKok = uc.clone().add(V(0, .06, 0));
    const ist = t => flokKok.clone().lerp(V(on.x, on.y, 0), t);
    flokEkle(ist(.004), ist(civadra.tepeT ?? .75), V(...civadra.arka, 0), civadra.flokDerin ?? 1.7);
    ip(flokKok, V(on.x, on.y, 0), .042);
    ip(uc.clone().add(V(0, -.12, 0)), V(...civadra.alt, 0), .034);
  } else {
    c0 = V(civadra.x, civadra.y, 0); yon = V(Math.cos(civadra.aci), Math.sin(civadra.aci), 0); uc = c0.clone().addScaledVector(yon, civadra.boy);
    cubuk(c0.clone().addScaledVector(yon, -2.2), c0.clone().addScaledVector(yon, civadra.boy * .62), .34, .25, mat.ahsap, 12);
    cubuk(c0.clone().addScaledVector(yon, civadra.boy * .52).add(V(0, .18, 0)), uc.clone().add(V(0, .18, 0)), .17, .09, mat.ahsap, 10);
    for (const t of [.12, .34, .56]) { const a = c0.clone().addScaledVector(yon, civadra.boy * t); cubuk(a, a.clone().addScaledVector(yon, .22), .36 - t * .12, .36 - t * .12, t === .34 ? mat.koyu : mat.altin, 12); }
    const ut = mk(new THREE.SphereGeometry(.15, 8, 6), mat.altin); ut.position.copy(uc).add(V(0, .18, 0));
    // Flok istralya boyunca durur: ön yelkenin karnına değmez
    const ist = t => uc.clone().add(V(0, .2, 0)).lerp(V(on.x, on.y, 0), t);
    flokEkle(ist(.035), ist(.75), V(on.x + (civadra.flokArka ?? 3.7), Y(.15), 0), civadra.flokDerin ?? 1.2);
    if (civadra.icFlok) flokEkle(c0.clone().addScaledVector(yon, civadra.boy * .60).add(V(0, .4, 0)), V(on.x + .25, Y(.56), 0), V(on.x + 1.6, Y(.12), 0), .8);
    ip(uc.clone().add(V(0, .2, 0)), V(on.x, on.y, 0)); ip(uc, civadra.alt ? V(...civadra.alt, 0) : V(civadra.x + .3, olcu.kutu.min.y + 2.6, 0), .05);
  }

  // Pruva yelkeni: cıvadranın altına asılı tek kare yelken
  if (sec.pruvaYelken) {
    const k = sec.pruvaYelken, a = c0.clone().addScaledVector(yon, civadra.boy * k.t), y = a.y - .2, bb = olcu.borda(13);
    seren(a.x, y, k.ust + .8, .14);
    const o = mk(yelkenAg(k.ust, k.alt, k.boy, k.derin), mat.yelken); o.position.set(a.x + .08, y - .10, 0);
    Object.assign(o.userData, { rol: 'yelken', kumas: 'yelken' }); yelkenler.push(o);
    for (const s of [-1, 1]) { ip(V(a.x, y, s * k.ust * .46), uc.clone().add(V(0, .15, 0)), .032); ip(V(a.x + k.derin * .12, y - .1 - k.boy, s * k.alt / 2), V(13, bb.y, s * (bb.z - .1)), .035); }
  }

  // Arka direğin üçgen yelkeni: direkten kıça uzanan bumba üstünde, gemi eksenine paralel
  if (sec.randa) {
    const a = tepe[tepe.length - 1], { boy, alt, tepeT, derin } = sec.randa, b0 = V(a.x - .55, a.y0 + alt, 0), b1 = V(a.x - boy, a.y0 + alt + boy * .10, 0);
    cubuk(b0, b1, .19, .11, mat.ahsap, 10); cubuk(b0, b0.clone().lerp(b1, .045), .25, .25, mat.altin, 10); const bt = mk(new THREE.SphereGeometry(.16, 8, 6), mat.altin); bt.position.copy(b1);
    const d = V(0, .22, 0); flokEkle(b1.clone().lerp(b0, .04).add(d), V(a.x - .42, a.y0 + a.d.boy * tepeT, 0), b0.clone().add(d), derin);
    for (const s of [-1, 1]) { const k = olcu.borda(olcu.kutu.min.x + 2); ip(b0.clone().lerp(b1, .62), V(olcu.kutu.min.x + 2, k.y, s * (k.z - .15)), .035); }
  }

  // Ana istralyalar ve kıç halatları
  for (let i = 0; i < tepe.length - 1; i++) { ip(V(tepe[i].x, tepe[i].y, 0), V(tepe[i + 1].x, tepe[i + 1].y, 0)); ip(V(tepe[i].x - .2, tepe[i].y0 + tepe[i].d.boy * .5, 0), V(tepe[i + 1].x + .2, tepe[i + 1].y0 + tepe[i + 1].d.boy * .86, 0), .03); }
  const ar = tepe[tepe.length - 1], kx = olcu.kutu.min.x + 1; for (const s of [-1, 1]) { const b = olcu.borda(kx + .6); ip(V(ar.x, ar.y - .3, 0), V(kx, b.y, s * (b.z - .15))); }
  birlestir(grup, o => o.userData.kumas);
  if (sec.yelkenBirlestir) {
    const bYel = yelkenleriBirlestir(grup);
    yelkenler.length = 0;
    yelkenler.push(...bYel);
  }

  // Ana direk flaması: yelkenin kendi renginde, dalgalanır
  const ana = tepe.reduce((a, b) => b.y > a.y ? b : a), fg = new THREE.PlaneGeometry(1, 1, FN, 2); fg.userData.flama = true; flamaDalga(fg, 0); fg.computeBoundingSphere(); fg.boundingSphere.radius += 1;
  const flama = new THREE.Mesh(fg, mat.flama); flama.castShadow = true; flama.position.set(ana.x - .1, ana.y - .55, 0); flama.rotation.y = Math.PI; Object.assign(flama.userData, { rol: 'bayrak', bayrak: true, kumas: 'flama' }); grup.add(flama);
  return { grup, mat, yelkenler, flama };
}

// Flamanın dalgası: köşe yerleri yalnız sıradan ve zamandan hesaplanır, kare başına nesne üretilmez
const FN = 26, FB = 7.2;
export function flamaDalga(g, T) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const k = i % (FN + 1), j = (i / (FN + 1)) | 0, t = k / FN, boy = t * FB - (j === 1 && k === FN ? 1.5 : 0), a = t * 8.5 - T * 6.2;
    p.setXYZ(i, boy, (1 - j) * .5 * (1.15 - .8 * t) - t * .7 + Math.sin(t * 7 - T * 5) * .16 * t, -Math.sin(a) * .62 * t);
    const e = (Math.cos(a) * 8.5 * t + Math.sin(a)) * .62 / FB, u = 1 / Math.hypot(e, 1); n.setXYZ(i, e * u, 0, u);
  }
  p.needsUpdate = n.needsUpdate = true;
}

// Yelkeni bütün kumaşa giydirir: kareler resmin kendisi; flok ve flama resimden ölçülen kumaş ve bordür rengiyle.
const flokCache = new Map();
const KENAR_PAYI = { elit_sv8: .026 }; // resmin çevresinde boş beyaz pay olanlar: içeriden kırpılır
export function yelkenGiydir(mat, esya) {
  yelkenMatBoya(mat.yelken, mat.flok, esya);
  yelkenKumasKaydi(mat.yelken, mat.yelken.emissiveIntensity * .45); yelkenKumasKaydi(mat.flok, null); mat.yelken.roughness = .80; mat.yelken.metalness = 0;
  const cv = mat.yelken.map.image, an = mat.yelken.map.uuid;
  let k = flokCache.get(an);
  if (!k) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d', { willReadFrequently: true }); const pay = KENAR_PAYI[esya.gorselId] || 0;
    g.drawImage(cv, cv.width * pay, cv.height * pay, cv.width * (1 - 2 * pay), cv.height * (1 - 2 * pay), 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data;
    const ort = sec => { const l = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const m = Math.min(x, y, 63 - x, 63 - y), i = (y * 64 + x) * 4; if (sec(m, x, y) && d[i + 3] > 200) l.push([d[i], d[i + 1], d[i + 2]]); } l.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])); const o = l.slice(Math.floor(l.length * .25), Math.ceil(l.length * .75)); return [0, 1, 2].map(i => o.reduce((t, p) => t + p[i], 0) / Math.max(1, o.length)); };
    const kumas = ort((m, x, y) => m >= 9 && m <= 13), kenar = ort(m => m >= 1 && m <= 4);
    const rgb = (p, a = 1, c2 = 1) => `rgba(${p.map(v => Math.min(255, Math.round(v * c2))).join(',')},${a})`;
    const f = document.createElement('canvas'); f.width = 512; f.height = 512; const q = f.getContext('2d');
    // u: kenara uzaklık (0 kenar → 1 orta), v: yükseklik
    q.fillStyle = rgb(kumas); q.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9; i++) { q.fillStyle = 'rgba(0,0,0,.16)'; q.fillRect(0, i * 57, 512, 2); }
    q.fillStyle = rgb(kenar, 1, 1.05); q.fillRect(0, 0, 62, 512); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(62, 0, 5, 512); q.fillStyle = rgb(kenar, 1, .62); q.fillRect(0, 0, 16, 512);
    const t = new THREE.CanvasTexture(f); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
    let kirpik = null;
    if (pay) { kirpik = mat.yelken.map.clone(); kirpik.repeat.setScalar(1 - 2 * pay); kirpik.offset.setScalar(pay); kirpik.needsUpdate = true; }
    k = { t, kumas, kenar, kirpik }; flokCache.set(an, k);
  }
  if (k.kirpik) mat.yelken.map = k.kirpik;
  mat.flok.map = k.t; mat.flok.color.setRGB(.74, .74, .75); mat.flok.emissive.set(0x000000); mat.flok.emissiveIntensity = 0; mat.flok.normalMap = null; mat.flok.roughness = .88; mat.flok.metalness = 0; mat.flok.needsUpdate = true;
  mat.flama?.color.setRGB(...k.kumas.map(v => v / 255 * .78));
  mat.yelken.needsUpdate = true;
}
