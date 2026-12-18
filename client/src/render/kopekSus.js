// Köpekbalığı gövdesi süsleri: kemik dişler, sırt yüzgeci, omur dikenleri (kemik) + ocak ızgaraları, yüzgeç yarıkları, kıç fenerleri (köz).
// Yerler gövde uzayında metredir ve gövde yüzeyinden ölçülmüştür; top namlularının önü boştur.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buzla, buzYama } from './kopekBuz.js';
import { kopekBasTak } from './kopekBas.js';
import { kopekZaferTak, zaferYama } from './kopekZafer.js';
import { hale, ham, KOPEK_PALET } from './korAgiz.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const boya = (g, fn) => {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.set(fn(i, p), i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
};
const ton = (t, duraklar) => { for (let i = 1; i < duraklar.length; i++) if (t <= duraklar[i][0]) { const [a, b] = [duraklar[i - 1], duraklar[i]], k = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(n => a[n] + (b[n] - a[n]) * k); } return duraklar.at(-1).slice(1); };
const FILDISI = [[0, .10, .095, .09], [.22, .34, .32, .30], [.55, .74, .71, .65], [1, 1, .97, .90]]; // kökte kül, uçta fildişi
// Kökten uca incelen kıvrık, boyuna yivli fildişi
const DIS = [[0, .14, .13, .125], [.20, .40, .375, .35], [.34, .88, .85, .78], [1, 1, .98, .92]]; // ağız dişleriyle aynı aile: bileziğin hemen dışında fildişi
function kemik(noktalar, r0, parca = 18, kenar = 14, renk = FILDISI) {
  const e = new THREE.CatmullRomCurve3(noktalar), g = new THREE.TubeGeometry(e, parca, 1, kenar, false), p = g.attributes.position;
  for (let i = 0; i <= parca; i++) {
    const t = i / parca, m = e.getPointAt(t), r = r0 * (1 - t ** 1.6) * (1 + .18 * Math.sin(t * Math.PI)) + .012;
    for (let j = 0; j <= kenar; j++) {
      const k = i * (kenar + 1) + j, yiv = r * (1 - .07 * (1 - t) * (.5 + .5 * Math.cos(j / kenar * Math.PI * 14)));
      p.setXYZ(k, m.x + (p.getX(k) - m.x) * yiv, m.y + (p.getY(k) - m.y) * yiv, m.z + (p.getZ(k) - m.z) * yiv);
    }
  }
  g.computeVertexNormals();
  return boya(g, i => ton(Math.floor(i / (kenar + 1)) / parca, renk).map(v => v * (i % (kenar + 1) % 2 ? 1 : .86)));
}
const halka = (r, boy, konum, yon) => {
  const g = new THREE.CylinderGeometry(r, r * 1.1, boy, 18);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), yon.clone().normalize())); g.translate(...konum); return g;
};
const kutu = (x, y, z, bx, by, bz) => new THREE.BoxGeometry(bx, by, bz).translate(x, y, z);
const ara = (tablo, x) => {
  for (let i = 1; i < tablo.length; i++) if (x <= tablo[i][0]) {
    const [a, b] = [tablo[i - 1], tablo[i]], t = Math.max(0, (x - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  return tablo.at(-1).slice(1);
};

// Yüzgeç kaplaması: perçinli çelik levha, savaş çizikleri; ışıma haritasında üç solungaç yarığı
function yuzgecDokulari() {
  const yap = ciz => { const c = document.createElement('canvas'); c.width = c.height = 512; ciz(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
  let s = 91; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const yarik = (g, renk, en) => { g.strokeStyle = renk; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.lineWidth = en * (1 - i * .16); g.beginPath(); g.moveTo(178 + i * 66, 430 - i * 10); g.quadraticCurveTo(150 + i * 66, 340, 205 + i * 58, 262 + i * 16); g.stroke(); } };
  const kaplama = yap(g => {
    const z = g.createLinearGradient(0, 0, 0, 512); z.addColorStop(0, '#9aa0a6'); z.addColorStop(.25, '#70757b'); z.addColorStop(1, '#3f4347');
    g.fillStyle = z; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() < .5 ? 'rgba(12,13,15,.10)' : 'rgba(225,230,235,.07)'; g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 12, 1 + rnd() * 2); }
    for (const y of [150, 300, 452]) {
      g.fillStyle = 'rgba(8,8,10,.75)'; g.fillRect(0, y, 512, 5); g.fillStyle = 'rgba(220,225,230,.35)'; g.fillRect(0, y + 5, 512, 2);
      for (let x = 20; x < 512; x += 42) { g.fillStyle = 'rgba(8,8,10,.8)'; g.beginPath(); g.arc(x, y + 20, 6, 0, 7); g.fill(); g.fillStyle = '#b5995e'; g.beginPath(); g.arc(x - 1, y + 19, 4.2, 0, 7); g.fill(); }
    }
    for (let i = 0; i < 16; i++) { const x = rnd() * 460, y = rnd() * 480, b = 20 + rnd() * 60; g.strokeStyle = 'rgba(225,230,235,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, y + b * .35); g.stroke(); }
    yarik(g, '#0b0706', 34);
  });
  kaplama.colorSpace = THREE.NoColorSpace; // oyun çıkışı ham doğrusal: sRGB çözümü levhayı karartır
  const isik = yap(g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); yarik(g, '#b02c02', 24); yarik(g, '#ff7a14', 15); yarik(g, '#ffd070', 6); });
  return { kaplama, isik };
}
// Arkaya süpürülmüş sırt yüzgeci: kanat kesiti, firar kenarında iki savaş gediği
function yuzgecGeo(x0, x1, y0, boy) {
  const NY = 18, NC = 14, pos = [], uv = [], idx = [];
  for (const yan of [1, -1]) {
    const bas = pos.length / 3;
    for (let i = 0; i <= NY; i++) {
      const t = i / NY, on = x1 - (x1 - x0) * (.26 * t + .62 * t ** 2.4), gedik = .07 * Math.exp(-(((t - .38) / .05) ** 2)) + .05 * Math.exp(-(((t - .62) / .045) ** 2));
      const arka = x0 - (x1 - x0) * .10 * t ** 1.5 + (x1 - x0) * (.16 * Math.sin(Math.PI * t) + gedik);
      for (let j = 0; j <= NC; j++) {
        const c = j / NC, k = .40 * (1 - t * .82) * Math.sin(Math.PI * Math.min(1, c ** .62)) ** .8;
        pos.push(on + (Math.min(arka, on - .02) - on) * c * Math.sqrt(1 - t ** 4), y0 + boy * (t - .10 * t * c), yan * k); uv.push(1 - c, t);
      }
    }
    for (let i = 0; i < NY; i++) for (let j = 0; j < NC; j++) {
      const a = bas + i * (NC + 1) + j, b = a + NC + 1;
      yan > 0 ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, a + 1, b + 1, b); // dış yüz dışarı bakar
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const izgaraDoku = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = 'rgb(20,9,5)'; g.fillRect(0, 0, 64, 64);
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgb(255,214,110)'); r.addColorStop(.5, 'rgb(255,130,26)'); r.addColorStop(1, 'rgb(190,44,4)');
  g.fillStyle = r; g.fillRect(11, 11, 42, 42);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
})();

export function kopekSusTak(gemi, a, uZafer = { value: -99 }) {
  const kemikGrup = new THREE.Group(), kozGrup = new THREE.Group();
  const ekle = (grup, geo, mat, golge = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = golge; m.receiveShadow = golge; grup.add(m); return m; };
  const demirMat = new THREE.MeshStandardMaterial({ color: ham(.085, .08, .08), roughness: .5, metalness: .45 });
  const altinKoyu = new THREE.MeshStandardMaterial({ color: ham(.10, .10, .104), roughness: .42, metalness: .3 });
  const kemikler = [], demir = [], kozDemir = [];
  // Borda dişleri üst çenenin devamıdır: ağızdakiyle aynı yöne bakar, topların arasına iner, hepsi eşit boyda ve küpeşteye diktir
  a.disler.forEach(x => {
    const [z, y] = ara(a.kupeste, x), b = 1;
    for (const s of [1, -1]) {
      const n = [[0, .12, -.10], [0, .04, .36], [0, -.34, .84], [0, -1.06, 1.06]].map(([dx, dy, dz]) => V(x + dx * b, y + dy * b, s * (z + dz * b)));
      kemikler.push(kemik(n, .235 * b, 18, 14, DIS));
      const e = new THREE.CatmullRomCurve3(n); demir.push(halka(.285 * b, .11, e.getPointAt(.19).toArray(), e.getTangentAt(.19)));
    }
  });
  for (const [x, y, b] of a.omur) { kemikler.push(kemik([V(x, y - .2, 0), V(x - .12 * b, y + .5 * b, 0), V(x - .55 * b, y + 1.05 * b, 0)], .2 * b)); }
  const kemikMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0 });
  ekle(kemikGrup, mergeGeometries(kemikler), kemikMat);
  ekle(kemikGrup, mergeGeometries(demir), demirMat);

  const { kaplama, isik } = yuzgecDokulari(), f = a.yuzgec;
  const yuzgecMat = new THREE.MeshStandardMaterial({ map: kaplama, roughness: .42, metalness: .35, emissive: 0xffffff, emissiveMap: isik, emissiveIntensity: 0 });
  const yuzgecParca = [ekle(kemikGrup, yuzgecGeo(f.x0, f.x1, f.y, f.boy), yuzgecMat),
    ekle(kemikGrup, mergeGeometries([kutu((f.x0 + f.x1) / 2, f.y + .06, .30, f.x1 - f.x0 + .3, .22, .16), kutu((f.x0 + f.x1) / 2, f.y + .06, -.30, f.x1 - f.x0 + .3, .22, .16)]), demirMat)];

  // Güverte altındaki ocak: ızgara gözleri ortada sarı, kenarda koyu köz
  const gozler = [], isiklar = [];
  for (const [x, y, bx, bz] of a.izgaralar) {
    const g = new THREE.PlaneGeometry(bx, bz, 6, 6).rotateX(-Math.PI / 2), u = g.attributes.uv, nx = Math.round(bx / .2), nz = Math.round(bz / .2);
    boya(g, (i, p) => { const k = 1 - .42 * Math.min(1, Math.hypot(p.getX(i) / bx, p.getZ(i) / bz) * 1.7) ** 1.5; return [k, k * k, k * k]; });
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * nx, u.getY(i) * nz);
    gozler.push(g.translate(x, y + .07, 0));
    isiklar.push(new THREE.PlaneGeometry(bx + 1.5, bz + 1.5).rotateX(-Math.PI / 2).translate(x, y + .05, 0));
    for (const s of [1, -1]) kozDemir.push(kutu(x + s * bx / 2, y + .06, 0, .12, .14, bz + .12), kutu(x, y + .06, s * bz / 2, bx + .12, .14, .12));
  }
  const gozMat = new THREE.MeshBasicMaterial({ map: izgaraDoku, vertexColors: true, fog: false });
  const isikMat = new THREE.MeshBasicMaterial({ map: hale, color: ham(1, .36, .05), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  ekle(kozGrup, mergeGeometries(gozler), gozMat, false);
  ekle(kozGrup, mergeGeometries(isiklar), isikMat, false).renderOrder = 3;

  // Kıç meşaleleri: üstü açık altın kâse, içindeki köz yukarıdan bakan oyun kamerasına doğrudan görünür
  const camlar = [], haleler = [], camMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const haleEkle = (kap, x, y, z, cap, renk, guc) => {
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale, color: renk, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    h.position.set(x, y, z); h.scale.setScalar(cap); h.renderOrder = 6; h.userData = { guc, cap }; kap.add(h); haleler.push(h);
  };
  const isikHale = (kap, x, y, z, cap) => { haleEkle(kap, x, y, z, cap, ham(1, .42, .06), .62); haleEkle(kap, x, y, z, cap * .42, ham(1, .80, .34), .85); };
  const camBoya = (g, yari) => boya(g, (i, p) => ton(Math.min(1, p.getY(i) > yari * .98 ? Math.hypot(p.getX(i), p.getZ(i)) / .46 : Math.abs(p.getY(i)) / yari), [[0, 1, .90, .52], [.55, 1, .70, .20], [1, 1, .46, .06]]));
  for (const s of [1, -1]) {
    const [x, y, z0] = a.fener, z = s * z0;
    camlar.push(camBoya(new THREE.CylinderGeometry(.40, .24, .78, 8, 4), .39).translate(x, y + 1.05, z));
    kozDemir.push(new THREE.CylinderGeometry(.06, .10, .75, 6).translate(x, y + .3, z), new THREE.CylinderGeometry(.28, .14, .14, 8).translate(x, y + .62, z), new THREE.TorusGeometry(.43, .05, 6, 16).rotateX(Math.PI / 2).translate(x, y + 1.45, z));
    for (let k = 0; k < 4; k++) { const q = k / 4 * Math.PI * 2 + Math.PI / 4; kozDemir.push(new THREE.CylinderGeometry(.028, .028, .82, 4).rotateX(.2).rotateY(q).translate(x + Math.sin(q) * .33, y + 1.05, z + Math.cos(q) * .33)); }
    isikHale(kozGrup, x, y + 1.5, z, 3.4);
  }
  ekle(kozGrup, mergeGeometries(camlar), camMat, false);
  ekle(kozGrup, mergeGeometries(kozDemir.map(g => g.index ? g.toNonIndexed() : g)), altinKoyu);

  // Top güvertesinin içi: açık lombarların ardında sarıdan köze dönen ışık şeridi
  const serit = [], N = 40, L = a.lombar;
  for (const s of [1, -1]) {
    const pos = [], renk = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const x = L.x0 + (L.x1 - L.x0) * i / N, z = ara(L.ic, x)[0];
      for (let j = 0; j < 3; j++) { pos.push(x, L.y0 + (L.y1 - L.y0) * j / 2, s * z); renk.push(...[[1, .34, .03], [1, .78, .30], [1, .44, .06]][j]); }
      if (i < N) for (let j = 0; j < 2; j++) { const q = i * 3 + j; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3)); g.setIndex(idx); serit.push(g);
  }
  const seritMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  ekle(kozGrup, mergeGeometries(serit), seritMat, false);

  // Direk tepesindeki fenerler: limon sarısı yerine gemideki köz sarısı ve gerçek hale
  const direkFener = [];
  gemi.arma.traverse(o => { if (o.isMesh && o.material?.emissive?.getHex() === 0xffa830) direkFener.push([o, o.material]); });
  const direkCam = new THREE.MeshBasicMaterial({ color: ham(1, .72, .24), fog: false }), direkHale = [];
  for (const [o] of direkFener) { const n = haleler.length; isikHale(o.parent, o.position.x, o.position.y, o.position.z, 2.8); direkHale.push(...haleler.slice(n)); }
  let maske = kopekBasTak(gemi, a.maske, uZafer, a.bas), maskeRenk = null, sonSec = ['tam', true];
  const zafer = kopekZaferTak(gemi, a.direkler, uZafer);
  // Arma: kahverengi ahşap ve halat siyaha, halkalar parlak altına döner; hepsi zafer ışığını taşır. Ortak malzemelere dokunulmaz.
  gemi.arma.traverse(o => {
    if (o.isMesh && o.userData.bayrak && o.material?.isMeshStandardMaterial) { o.material = buzYama(o.material.clone()); return; }
    const m = o.material; if (!o.isMesh || !m?.isMeshStandardMaterial || o.userData.rol || o.userData.bayrak || m.userData.kopekArma) return;
    const k = m.clone(), altinMi = !m.map && m.color.r > .25; k.userData.kopekArma = true;
    if (m.map) k.color.setRGB(.34, .42, .58); else if (altinMi) k.color.setRGB(.86, .66, .30); else if (m.color.r > .05) k.color.setRGB(.062, .061, .064);
    o.material = zaferYama(k, uZafer, altinMi ? 'altin' : 'direk', altinMi ? 1.7 : .95);
  });
  for (const h of direkHale) buzla(h);
  direkCam.color.setRGB(.55, .88, 1); buzla(kemikGrup); buzla(kozGrup); gemi.govde.add(kemikGrup, kozGrup);

  let kozAcik = true;
  return {
    zafer(T) { zafer.baslat(T); },
    palet(ad) { const yeni = KOPEK_PALET[ad]; yuzgecMat.color.copy(yeni ? ham(...yeni.yuzgec) : ham(1, 1, 1)); kemikMat.color.setScalar(yeni ? 1.06 : 1); maske.renk(maskeRenk = yeni?.maske); },
    bas(no) { maske.sok(); maske = kopekBasTak(gemi, a.maske, uZafer, no); maske.renk(maskeRenk); maske.sec(...sonSec); for (const m of yuzgecParca) m.visible = !maske.tac; },
    sec(mod, isikAcik = true) { // 'yok' | 'kemik' | 'koz' | 'tam'
      kemikGrup.visible = mod === 'kemik' || mod === 'tam'; kozGrup.visible = (mod === 'koz' || mod === 'tam') && isikAcik; kozAcik = kozGrup.visible; sonSec = [kemikGrup.visible, isikAcik]; maske.sec(...sonSec);
      for (const h of direkHale) h.visible = kozAcik;
      for (const [o, m] of direkFener) o.material = kozAcik ? direkCam : m;
      if (!kozAcik) yuzgecMat.emissiveIntensity = 0;
    },
    guncelle(T, faz = 0) {
      zafer.guncelle(T); maske.guncelle(.88 + .10 * Math.sin(T * 1.5 + faz));
      if (!kozAcik) return;
      const k = .88 + .10 * Math.sin(T * 1.5 + faz) + .03 * Math.sin(T * 7.3 + faz); // ağızdaki ateşle aynı nefes
      gozMat.color.setScalar(k * 1.35); isikMat.opacity = .8 * k; yuzgecMat.emissiveIntensity = 1.5 * k;
      camMat.color.setScalar(.94 + .1 * k); seritMat.color.setScalar(k * 1.05);
      haleler.forEach((h, i) => { const n = k + .05 * Math.sin(T * 6.1 + (i >> 1) * 2.4); h.material.opacity = h.userData.guc * n; h.scale.setScalar(h.userData.cap * (.9 + .12 * n)); });
    }
  };
}
