import * as THREE from 'three';
import { doku } from './doku.js';
import { birlestir } from './birlestir.js';
import { dalga } from '../../../shared/sim.js';

// Kodla çizilen fırkateyn: gri çelik gövde, altın lumbozlar, üç direk, kare yelkenler, mahmuzlu pruva.
export const guverteY = x => 1.6 + .3 * (x / 8) ** 2;

const kahveYan = doku(1024, 256, g => {
  g.fillStyle = '#472a16'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 11) { g.fillStyle = y % 22 ? 'rgba(0,0,0,.28)' : 'rgba(220,175,120,.06)'; g.fillRect(0, y, 1024, 2); }
  for (let i = 0; i < 220; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.random() * 1024, Math.floor(Math.random() * 24) * 11, 2, 11); }
  g.fillStyle = '#a37b36'; g.fillRect(0, 0, 1024, 10); g.fillRect(0, 56, 1024, 7); g.fillRect(0, 122, 1024, 6);
  for (let x = 40; x < 1000; x += 74) { g.fillStyle = '#8f692c'; g.fillRect(x, 76, 26, 26); g.fillStyle = '#120d09'; g.fillRect(x + 4, 80, 18, 18); }
  const su = g.createLinearGradient(0, 140, 0, 256); su.addColorStop(0, 'rgba(0,0,0,0)'); su.addColorStop(1, 'rgba(8,6,4,.75)');
  g.fillStyle = su; g.fillRect(0, 140, 1024, 116);
});
// ---- kaplamalar: ana geminin renkleri. İleride seviye atladıkça açılacak. ----
export const KAPLAMALAR = [
  { ad: 'Beyaz Yelken', govde: '#3a2b1d', serit: '#b48a3e', susleme: '#b88f42', direk: '#2a1d13', yelken: '#e5dfd1', amblem: '#23262b', amblem2: '#23262b' },
  { ad: 'Gece Kartalı', govde: '#1f242a', serit: '#b58d38', susleme: '#c29942', direk: '#161618', yelken: '#1f2c33', amblem: '#d4a644', amblem2: '#9e3224' },
  { ad: 'Kraliyet', govde: '#23324a', serit: '#bd9640', susleme: '#c79f4a', direk: '#2c2017', yelken: '#244a84', amblem: '#dec06e', amblem2: '#dec06e' },
  { ad: 'Kızıl Fırtına', govde: '#381b16', serit: '#b58838', susleme: '#bf9240', direk: '#191413', yelken: '#82221c', amblem: '#151515', amblem2: '#d9ab50' }
];
const govdeDokusu = k => doku(1024, 256, g => {
  g.fillStyle = k.govde; g.fillRect(0, 0, 1024, 256);
  // Eskitilmiş meşe kalas çizgileri ve doğal ahşap damarları
  for (let y = 0; y < 256; y += 10) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(0, y, 1024, 2); g.fillStyle = 'rgba(255,235,200,.05)'; g.fillRect(0, y + 2, 1024, 1); }
  for (let i = 0; i < 240; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.random() * 1024, Math.floor(Math.random() * 26) * 10, 2, 10); }
  // Antik pirinç / boyalı şeritler + koyu top kapağı çerçeveleri
  g.fillStyle = k.serit; g.fillRect(0, 0, 1024, 8); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 8, 1024, 3);
  g.fillStyle = k.serit; g.fillRect(0, 18, 1024, 4); g.fillRect(0, 96, 1024, 5);
  for (let x = 44; x < 990; x += 78) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, 60, 24, 22); g.strokeStyle = k.serit; g.lineWidth = 2; g.strokeRect(x, 60, 24, 22); }
  // Islak koyu su hattı gölgesi (gerçek ahşap gemi ağırlığı)
  const su = g.createLinearGradient(0, 105, 0, 256); su.addColorStop(0, 'rgba(0,0,0,.18)'); su.addColorStop(.35, 'rgba(6,5,4,.58)'); su.addColorStop(1, 'rgba(4,4,4,.84)');
  g.fillStyle = su; g.fillRect(0, 105, 1024, 151);
});
// Yelken dokusu: kumaş şeritleri, dikiş izleri, kenar halatı, hafif gölgeli ve kirli dokuma; ortada pusula yıldızı amblemi.
const yelkenDokusu = k => doku(512, 512, g => {
  g.fillStyle = k.yelken; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 40) { g.fillStyle = (x / 40) % 2 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.04)'; g.fillRect(x, 0, 40, 512); g.fillStyle = 'rgba(60,45,30,.16)'; g.fillRect(x, 0, 2, 512); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.035)'; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1); }
  const kenar = g.createRadialGradient(256, 230, 120, 256, 256, 380); kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, 'rgba(40,30,20,.32)'); g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);
  const alt = g.createLinearGradient(0, 380, 0, 512); alt.addColorStop(0, 'rgba(0,0,0,0)'); alt.addColorStop(1, 'rgba(60,45,30,.2)'); g.fillStyle = alt; g.fillRect(0, 380, 512, 132);
  g.fillStyle = 'rgba(70,55,40,.5)'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 504, 512, 8); g.fillRect(0, 0, 6, 512); g.fillRect(506, 0, 6, 512);
  for (let x = 20; x < 500; x += 26) { g.fillStyle = 'rgba(60,45,30,.45)'; g.fillRect(x, 34, 3, 10); }
  g.save(); g.translate(256, 270); g.globalAlpha = .9;
  g.strokeStyle = k.amblem; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
  const yildiz = (r1, r2, n, renk, don) => { g.fillStyle = renk; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
  yildiz(152, 30, 4, k.amblem, -Math.PI / 2); yildiz(88, 22, 4, k.amblem2, -Math.PI / 4);
  g.fillStyle = k.yelken; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
  g.restore();
});
const guverte = doku(512, 256, g => {
  g.fillStyle = '#8a6440'; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = `rgba(0,0,0,${.12 + Math.random() * .1})`; g.fillRect(0, y, 512, 2); }
  for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.random() * 512, Math.floor(Math.random() * 16) * 16, 2, 16); }
});

export const M = {
  yan: new THREE.MeshStandardMaterial({ map: govdeDokusu(KAPLAMALAR[0]), roughness: .72, metalness: .08 }),
  kahveYan: new THREE.MeshStandardMaterial({ map: kahveYan, roughness: .78, metalness: .04 }),
  guverte: new THREE.MeshStandardMaterial({ map: guverte, roughness: .9 }),
  koyu: new THREE.MeshStandardMaterial({ color: 0x1c1108, roughness: .92 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: .68 }),
  altin: new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: .36, metalness: .66 }), // sıcak parlak antik pirinç
  kahve: new THREE.MeshStandardMaterial({ color: 0x452612, roughness: .78 }),
  yelken: new THREE.MeshStandardMaterial({ map: yelkenDokusu(KAPLAMALAR[0]), roughness: .92, side: THREE.DoubleSide }),
  yelkenDuz: new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: .92, side: THREE.DoubleSide }),
  demir: new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: .5, metalness: .65 }),
  delik: new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 1 }),
  celik: new THREE.MeshStandardMaterial({ color: 0x30363c, roughness: .62, metalness: .28 })
};

function yelkenGeo(wt, wb, h) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 8), p = g.attributes.position, base = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), vv = p.getY(i) + .5, wd = wb + (wt - wb) * vv;
    base.push([u * wd, -(1 - vv) * h, Math.pow(Math.sin(Math.PI * (u + .5)), .8) * (.45 + .75 * Math.sin(Math.PI * (1 - vv * .8)))]);
    p.setXYZ(i, 0, -(1 - vv) * h, u * wd);
  }
  g.userData.base = base; return g;
}

const govdeGenislik = (x, y) => {
  const t = x / 8, yy = Math.min(1, Math.max(0, (y + 1.6) / 3.2));
  let w = t > .15 ? Math.cos((t - .15) / .85 * Math.PI / 2) * .94 + .06 : 1; if (t < -.8) w *= 1 - (-.8 - t) * .7;
  return 2.5 * w * (.42 + .58 * Math.pow(yy, .6));
};

export function gemiYap() {
  const grup = new THREE.Group(); grup.rotation.order = 'YXZ';
  const mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; grup.add(o); return o; };
  // gövde
  const HG = new THREE.BoxGeometry(16, 3.2, 5, 32, 8, 10), hp = HG.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const t = x / 8, yy = Math.min(1, Math.max(0, (y + 1.6) / 3.2));
    let w = t > .15 ? Math.cos((t - .15) / .85 * Math.PI / 2) * .94 + .06 : 1; if (t < -.8) w *= 1 - (-.8 - t) * .7; w *= .42 + .58 * Math.pow(yy, .6);
    if (yy > .99) { y += .3 * t * t; if (t < -.55) y += 1.3; if (t > .62) y += .55; }
    if (yy < .01) { if (t > .4) y += (t - .4) * 2.4; if (t < -.7) y += (-.7 - t) * 1.6; }
    hp.setXYZ(i, x, y, z * w);
  }
  HG.computeVertexNormals();
  const govde = new THREE.Mesh(HG, [M.yan, M.yan, M.guverte, M.koyu, M.yan, M.yan]); govde.castShadow = govde.receiveShadow = true; govde.userData.govde = true; grup.add(govde);
  mk(new THREE.BoxGeometry(1.8, .35, 1.6), M.kahve, 1.8, guverteY(1.8) + .15, 0);
  mk(new THREE.BoxGeometry(1.4, .35, 1.4), M.kahve, -1.6, guverteY(-1.6) + .15, 0);
  mk(new THREE.BoxGeometry(.25, 1.3, 3.6), M.altin, -4.35, guverteY(-4.4) + .6, 0);
  // direkler ve yelkenler — sade, anlaşılır ve desenleri jilet gibi okunan 3 ana tek parça yelken (kalabalık küçük yastıklar yok!)
  const yelkenler = [], ipler = []; let anaTepe = 0;
  [
    { x: 4.8, h: 13.0, ustY: .82, altY: .26, genUst: 6.0, genAlt: 6.6 },  // ön direk: 1 sade geniş yelken
    { x: .1,  h: 15.8, ustY: .84, altY: .24, genUst: 7.6, genAlt: 8.4 },  // orta ana direk: 1 büyük vitrin yelkeni (desen burada parlar)
    { x: -4.4, h: 11.4, ustY: .80, altY: .28, genUst: 4.8, genAlt: 5.4 }  // arka direk: 1 sade yelken
  ].forEach(({ x, h, ustY, altY, genUst, genAlt }, mi) => {
    const y0 = guverteY(x);
    mk(new THREE.CylinderGeometry(.14, .24, h, 10), M.siyah, x, y0 + h / 2, 0);
    for (let b = y0 + 1.4; b < y0 + h - .4; b += 2.0) mk(new THREE.CylinderGeometry(.25, .25, .2, 10), M.altin, x, b, 0);
    const yy = y0 + ustY * h, bot = y0 + altY * h;
    // üst ve alt seren (yelkeni gergin ve net tutar)
    mk(new THREE.CylinderGeometry(.10, .10, genUst + .8, 6), M.siyah, x + .18, yy, 0).rotation.x = Math.PI / 2;
    mk(new THREE.CylinderGeometry(.08, .08, genAlt + .5, 6), M.siyah, x + .22, bot, 0).rotation.x = Math.PI / 2;
    const sm = new THREE.Mesh(yelkenGeo(genUst, genAlt, yy - bot), M.yelken);
    sm.position.set(x + .38, yy - .05, 0); sm.castShadow = true; sm.receiveShadow = false;
    grup.add(sm);
    yelkenler.push({ m: sm, b: .9 });
    if (mi === 1) { mk(new THREE.CylinderGeometry(.75, .6, .4, 12), M.kahve, x, y0 + h * .87, 0); mk(new THREE.CylinderGeometry(.8, .8, .08, 12), M.altin, x, y0 + h * .87 + .2, 0); anaTepe = y0 + h; }
    const top = y0 + h * .86; [-1, 1].forEach(s => { for (let k = -1; k <= 1; k += 2) ipler.push(x, top, 0, x + k * .8 - .4, y0 + .1, s * 2.35); });
  });
  // cıvadra, önde 1 sade flok ve arkada 1 sade kıç yelkeni (kalabalık yaratmaz, silueti tamamlar)
  const bd = new THREE.Vector3(Math.cos(.3), Math.sin(.3), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0), uc = bb.clone().addScaledVector(bd, 6.8);
  const bs = mk(new THREE.CylinderGeometry(.09, .16, 6.8, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, 3.4); bs.rotation.z = -(Math.PI / 2 - .3);
  const ucgen = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M.yelkenDuz); m.castShadow = true; m.receiveShadow = false; grup.add(m); };
  const fx = 4.8, fy = guverteY(4.8);
  ucgen(uc.toArray(), [fx + .25, fy + 13.0 * .82, 0], [fx + .85, fy + 2.4, 0]);
  const mz = -4.4, my = guverteY(-4.4), sp = new THREE.BufferGeometry();
  sp.setAttribute('position', new THREE.Float32BufferAttribute([mz - .2, my + 2.4, 0, mz - .2, my + 8.6, 0, mz - 4.6, my + 3.2, 0, mz - .2, my + 8.6, 0, mz - 4.6, my + 6.0, 0, mz - 4.6, my + 3.2, 0], 3)); sp.computeVertexNormals();
  const spk = new THREE.Mesh(sp, M.yelkenDuz); spk.castShadow = true; spk.receiveShadow = false; grup.add(spk);
  mk(new THREE.CylinderGeometry(.07, .07, 4.6, 6), M.siyah, mz - 2.4, my + 3.2, 0).rotation.z = Math.PI / 2;
  ipler.push(...uc.toArray(), fx, fy + 13.0, 0, fx, fy + 13.0, 0, .1, guverteY(.1) + 15.8, 0, .1, guverteY(.1) + 15.8, 0, -4.4, my + 11.4, 0, -4.4, my + 11.4, 0, -8, guverteY(-8) + 1.5, 0);
  // kıç kaptan kamarası: 3 sıcak parlayan pirinç fener
  const fenerCam = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa630, emissiveIntensity: 1.4, roughness: .2 });
  [-1.05, 0, 1.05].forEach((fz, fi) => {
    const fy0 = guverteY(-7.7) + 1.7 + (fi === 1 ? .28 : 0);
    mk(new THREE.CylinderGeometry(.22, .18, .48, 6), fenerCam, -7.85, fy0, fz);
    mk(new THREE.ConeGeometry(.27, .24, 6), M.altin, -7.85, fy0 + .34, fz);
  });
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(ipler, 3)); grup.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x111111 })));
  const bayrakG = new THREE.PlaneGeometry(2.6, 1.25, 10, 4); bayrakG.translate(1.3, 0, 0);
  const bayrak = mk(bayrakG, new THREE.MeshStandardMaterial({ color: 0x6a2bb0, side: THREE.DoubleSide, roughness: .8 }), .1, anaTepe + .2, 0); bayrak.userData.bayrak = true;
  // yan süslemeler: lumbozlar, çapa, altın şeritler, küpeşte
  const yanaKoy = (o, x, y, s, out) => {
    const e = .05, hx = (govdeGenislik(x + e, y) - govdeGenislik(x - e, y)) / (2 * e), hy = (govdeGenislik(x, y + e) - govdeGenislik(x, y - e)) / (2 * e);
    o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(-hx, s); o.rotation.x = Math.atan(hy); o.position.set(x, y, s * (govdeGenislik(x, y) + (out || 0))); grup.add(o);
  };
  const portG = new THREE.TorusGeometry(.34, .085, 8, 20), holeG = new THREE.CircleGeometry(.33, 16), barG = new THREE.CylinderGeometry(.11, .13, .6, 8); barG.rotateX(Math.PI / 2); barG.translate(0, 0, .12);
  [-1, 1].forEach(s => {
    for (let x = -4.6; x <= 3.7; x += 1.64) { const g = new THREE.Group(), r = new THREE.Mesh(portG, M.altin), h = new THREE.Mesh(holeG, M.delik), b = new THREE.Mesh(barG, M.siyah); h.position.z = -.01; r.castShadow = true; g.add(r, h, b); yanaKoy(g, x, .82, s, .05); }
    const a = new THREE.Group(), sh = new THREE.Mesh(new THREE.BoxGeometry(.12, 1.25, .08), M.demir), stk = new THREE.Mesh(new THREE.BoxGeometry(.75, .1, .1), M.demir), arm = new THREE.Mesh(new THREE.TorusGeometry(.36, .06, 6, 14, Math.PI), M.demir), rg = new THREE.Mesh(new THREE.TorusGeometry(.13, .035, 6, 12), M.altin);
    stk.position.y = .5; arm.rotation.z = Math.PI; arm.position.y = -.3; rg.position.y = .72;
    [-1, 1].forEach(k => { const f = new THREE.Mesh(new THREE.ConeGeometry(.1, .25, 4), M.demir); f.position.set(k * .36, -.22, 0); a.add(f); });
    a.add(sh, stk, arm, rg); a.traverse(o => { if (o.isMesh) o.castShadow = true; }); yanaKoy(a, 5.05, .78, s, .06);
    const sc = new THREE.CatmullRomCurve3([[4.3, 1.42], [5.6, 1.4], [6.6, 1.3], [7.35, 1.05], [7.7, .75], [7.5, .5], [7.2, .62]].map(([x, y]) => new THREE.Vector3(x, y, s * (govdeGenislik(x, y) + .05)))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(sc, 48, .065, 6), M.altin));
    const st2 = new THREE.CatmullRomCurve3([[-7.4, 1.3], [-6.4, 1.42], [-5.3, 1.45], [-4.7, 1.42]].map(([x, y]) => new THREE.Vector3(x, y, s * (govdeGenislik(x, y) + .05)))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(st2, 20, .065, 6), M.altin));
    const rl = []; for (let x = -4.3; x <= 4.9; x += .6) rl.push(new THREE.Vector3(x, guverteY(x) + .2, s * govdeGenislik(x, 1.6) * .97)); grup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rl), 40, .055, 6), M.altin));
  });
  const gaga = new THREE.CatmullRomCurve3([[7.6, -.4], [8.8, -.05], [9.7, .55], [10.15, 1.2], [9.9, 1.75]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const bk = new THREE.Mesh(new THREE.TubeGeometry(gaga, 30, .24, 8), M.celik); bk.castShadow = true; grup.add(bk);
  [-1, 1].forEach(s => { const c = new THREE.CatmullRomCurve3(gaga.points.map(p => new THREE.Vector3(p.x, p.y, s * .21))); grup.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .06, 6), M.altin)); });
  mk(new THREE.SphereGeometry(.22, 10, 8), M.altin, 9.9, 1.8, 0);
  yelkenler.forEach(y => yelkenSisir(y.m.geometry, .95 * y.b)); // hafif, gergin rüzgâr kavisi → üzerindeki desenler bozulmadan jilet gibi okunur!
  birlestir(grup, o => o === bayrak); // yelkenler dahil tüm sabit parçalar: malzeme başına tek çizim
  return { grup, yelkenler, bayrakG, bayrak };
}

// Gövde boyasını bağımsız olarak ana gemiye uygular (envanterden sürükle-bırak).
export function govdeBoyaUygula(boya) {
  if (M.yan.map) M.yan.map.dispose();
  M.yan.map = govdeDokusu(boya); M.yan.needsUpdate = true;
  M.altin.color.set(boya.susleme);
  M.siyah.color.set(boya.direk);
}

// Kaplamayı ana gemiye uygular (diğer gemiler etkilenmez).
export function kaplamaUygula(k) {
  govdeBoyaUygula(k);
  M.yelken.emissive.set(0xffffff); M.yelken.emissiveIntensity = .18; M.yelkenDuz.emissive.set(k.yelken); M.yelkenDuz.emissiveIntensity = .16;
  M.yelken.map = M.yelken.emissiveMap = yelkenDokusu(k); M.yelken.needsUpdate = true; M.yelkenDuz.color.set(k.yelken);
}

// Renk hex → float yüzdesine göre parlak (%0–10) → sıradan kahverengi eski bez (%55–100) renk dönüşümü.
export function floatRenk(hex, f) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < .10) {
    // %0–10 Tersane Çıkışı: ekstra canlı, mücevher gibi parlak
    const boost = 1 + (.10 - f) * 1.6;
    r = Math.min(255, r * boost + 12); g = Math.min(255, g * boost + 12); b = Math.min(255, b * boost + 8);
  } else {
    // %10→%100: giderek doygunluk kaybolur, sıcak kahverengi/eski çuval bezine (#866644) dönüşür
    const w = Math.min(1, (f - .10) / .90);
    const gri = r * .3 + g * .59 + b * .11;
    const desat = Math.min(.78, w * .82);
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    // Kahverengiye güçlü kayış (özellikle %55 üstünde çok belirgin sıradan kahve bez)
    const kahve = Math.pow(w, .95) * .84;
    r = r * (1 - kahve) + 132 * kahve;
    g = g * (1 - kahve) + 99 * kahve;
    b = b * (1 - kahve) + 66 * kahve;
    const koyu = 1 - w * .18;
    r *= koyu; g *= koyu; b *= koyu;
  }
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

// Yüzde dilimli yamalı Float yelken dokusu (sıfır ekstra 3D yük — tek 512x512 kanvas):
// %0-10: 0 yama parlak ipek · %10-30: 1 küçük yama · %30-55: 2 yama · %55-80: 4 belirgin kahve yama + is · %80-100: 6 çuval yama + yoğun is + delik/yırtık.
function floatYelkenDokusu(esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  let s = (esya.tohum || 137) * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const yamaSayi = f < .10 ? 0 : f < .30 ? 1 : f < .55 ? 2 : f < .80 ? 4 : 6;
  return doku(512, 512, g => {
    g.fillStyle = renk; g.fillRect(0, 0, 512, 512);
    // Gerçek dokuma keten kumaş (çapraz iplik + doğal kumaş kıvrım gölgesi — düz plastik görünüm yok)
    for (let x = 0; x < 512; x += 42) {
      const kvr = g.createLinearGradient(x, 0, x + 42, 0);
      kvr.addColorStop(0, 'rgba(0,0,0,.14)'); kvr.addColorStop(.45, 'rgba(255,245,220,.05)'); kvr.addColorStop(1, 'rgba(0,0,0,.12)');
      g.fillStyle = kvr; g.fillRect(x, 0, 42, 512);
      g.fillStyle = f < .10 ? 'rgba(222,190,112,.30)' : `rgba(42,28,14,${.22 + f * .22})`;
      g.fillRect(x, 0, 2, 512);
    }
    // Yatay & dikey ince keten iplik dokusu
    g.fillStyle = 'rgba(0,0,0,.045)';
    for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 512, 1);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = rnd() < .55 ? `rgba(0,0,0,${.04 + f * .05})` : 'rgba(255,245,220,.035)';
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
    }
    // %0-10: ipek parıltısı
    if (f < .10) {
      const sh = g.createLinearGradient(0, 0, 512, 512);
      sh.addColorStop(0, 'rgba(255,255,245,.26)'); sh.addColorStop(.48, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,232,155,.18)');
      g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
    }
    // Kenar gölgesi (yüksek floatta belirgin kirlenme)
    const kenar = g.createRadialGradient(256, 235, 115, 256, 256, 380);
    kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, `rgba(42,26,12,${.18 + f * .46})`);
    g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);
    // Büyük, yüksek kontrastlı, uzaktan net okunan yelken deseni (her serinin kendi amblemi!)
    g.save(); g.translate(256, 256); g.globalAlpha = Math.max(.26, .96 - f * .68);
    const desen = esya.desen || 'pusula';
    g.strokeStyle = esya.amblem; g.fillStyle = esya.amblem; g.lineJoin = 'round'; g.lineCap = 'round';
    // İnce koyu dış kontur — desenin her renkte jilet gibi seçilmesi için
    const kontur = (fn) => {
      g.save(); g.strokeStyle = 'rgba(15,10,5,.65)'; g.lineWidth = 22; fn('stroke'); g.restore();
      fn('fill');
    };
    if (desen === 'kurukafa') {
      // Çapraz kılıç/kemikler + keskin korsan kurukafası
      g.lineWidth = 24;
      g.beginPath(); g.moveTo(-145, -110); g.lineTo(145, 130); g.moveTo(145, -110); g.lineTo(-145, 130); g.stroke();
      kontur(m => { g.beginPath(); g.arc(0, -18, 92, Math.PI * .82, Math.PI * 2.18); g.lineTo(54, 92); g.lineTo(-54, 92); g.closePath(); g[m](); });
      g.fillStyle = 'rgba(18,12,8,.92)';
      g.beginPath(); g.ellipse(-34, -14, 22, 24, 0, 0, 6.283); g.ellipse(34, -14, 22, 24, 0, 0, 6.283); g.fill();
      g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, 42); g.lineTo(14, 42); g.closePath(); g.fill();
      for (let tx = -32; tx <= 32; tx += 16) g.fillRect(tx - 3, 62, 6, 26);
    } else if (desen === 'tac') {
      // Kraliyet Tacı + dış halka
      g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 158, 0, 6.283); g.stroke();
      kontur(m => {
        g.beginPath(); g.moveTo(-112, 76); g.lineTo(-128, -56); g.lineTo(-56, 4); g.lineTo(0, -96); g.lineTo(56, 4); g.lineTo(128, -56); g.lineTo(112, 76); g.closePath(); g[m]();
      });
      g.fillStyle = esya.amblem2 || '#fff';
      g.fillRect(-108, 86, 216, 24);
      [-126, 0, 126].forEach((cx, ci) => { g.beginPath(); g.arc(cx, ci === 1 ? -112 : -72, 16, 0, 6.283); g.fill(); });
    } else if (desen === 'capa') {
      // Kalın Denizci Çapası
      g.lineWidth = 26;
      g.beginPath(); g.moveTo(0, -118); g.lineTo(0, 126); g.moveTo(-78, -64); g.lineTo(78, -64); g.stroke();
      g.beginPath(); g.arc(0, -140, 26, 0, 6.283); g.stroke();
      g.beginPath(); g.arc(0, 28, 114, .22 * Math.PI, .78 * Math.PI); g.stroke();
      [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 96, 108); g.lineTo(s * 136, 68); g.lineTo(s * 72, 70); g.closePath(); g.fill(); });
    } else if (desen === 'gunes') {
      // Güneş & 12 keskin ışın
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.283, rOut = i % 2 ? 172 : 138;
        g.beginPath(); g.moveTo(Math.cos(a - .16) * 76, Math.sin(a - .16) * 76); g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut); g.lineTo(Math.cos(a + .16) * 76, Math.sin(a + .16) * 76); g.closePath(); g.fill();
      }
      kontur(m => { g.beginPath(); g.arc(0, 0, 74, 0, 6.283); g[m](); });
      g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 34, 0, 6.283); g.fill();
    } else if (desen === 'simsek') {
      // Fırtına Kalkanı & Yıldırım
      g.lineWidth = 16;
      g.beginPath(); g.moveTo(0, -148); g.lineTo(120, -96); g.lineTo(106, 48); g.lineTo(0, 152); g.lineTo(-106, 48); g.lineTo(-120, -96); g.closePath(); g.stroke();
      kontur(m => { g.beginPath(); g.moveTo(24, -108); g.lineTo(-56, 8); g.lineTo(6, 8); g.lineTo(-26, 112); g.lineTo(62, -12); g.lineTo(0, -12); g.closePath(); g[m](); });
    } else {
      // Keskin 8 uçlu Altın Pusula Yıldızı (büyük ve net)
      g.lineWidth = 18; g.beginPath(); g.arc(0, 0, 134, 0, Math.PI * 2); g.stroke();
      const yildiz = (r1, r2, n, c, don) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
      yildiz(176, 36, 4, esya.amblem, -Math.PI / 2); yildiz(108, 28, 4, esya.amblem2 || esya.amblem, -Math.PI / 4);
      g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    // Yüzde dilimine göre belirgin dikişli çuval/bez yamaları
    const yamaTonlar = ['#9c7b52', '#7a5a38', '#ad8c62', '#684a2d', '#8c6d48'];
    for (let i = 0; i < yamaSayi; i++) {
      const px = 44 + rnd() * 345, py = 46 + rnd() * 355, pw = 56 + rnd() * 64, ph = 46 + rnd() * 56;
      g.save(); g.translate(px + pw / 2, py + ph / 2); g.rotate((rnd() - .5) * .35);
      g.fillStyle = yamaTonlar[i % yamaTonlar.length];
      g.globalAlpha = .72 + f * .22;
      g.fillRect(-pw / 2, -ph / 2, pw, ph);
      // Kaba çuval dokusu çizgileri
      g.strokeStyle = 'rgba(35,22,10,.28)'; g.lineWidth = 1.5;
      for (let xx = -pw / 2 + 6; xx < pw / 2; xx += 7) { g.beginPath(); g.moveTo(xx, -ph / 2); g.lineTo(xx, ph / 2); g.stroke(); }
      for (let yy = -ph / 2 + 6; yy < ph / 2; yy += 7) { g.beginPath(); g.moveTo(-pw / 2, yy); g.lineTo(pw / 2, yy); g.stroke(); }
      // Koyu kalın yama dikişleri (çapraz dikişler)
      g.globalAlpha = .9; g.strokeStyle = '#24160a'; g.lineWidth = 3; g.strokeRect(-pw / 2, -ph / 2, pw, ph);
      g.lineWidth = 2.4;
      for (let xx = -pw / 2 + 8; xx < pw / 2 - 4; xx += 12) {
        g.beginPath(); g.moveTo(xx, -ph / 2 - 5); g.lineTo(xx, -ph / 2 + 5); g.moveTo(xx, ph / 2 - 5); g.lineTo(xx, ph / 2 + 5); g.stroke();
      }
      for (let yy = -ph / 2 + 8; yy < ph / 2 - 4; yy += 12) {
        g.beginPath(); g.moveTo(-pw / 2 - 5, yy); g.lineTo(-pw / 2 + 5, yy); g.moveTo(pw / 2 - 5, yy); g.lineTo(pw / 2 + 5, yy); g.stroke();
      }
      g.restore();
    }
    // %45 üstü: barut isi lekeleri
    if (f >= .45) {
      const isSayi = Math.floor((f - .40) * 18);
      for (let i = 0; i < isSayi; i++) {
        const ix = rnd() * 512, iy = rnd() * 512, ir = 30 + rnd() * 75;
        const gr = g.createRadialGradient(ix, iy, 5, ix, iy, ir);
        gr.addColorStop(0, `rgba(22,14,8,${.32 + f * .35})`); gr.addColorStop(1, 'rgba(22,14,8,0)');
        g.fillStyle = gr; g.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
      }
    }
    // %75 üstü: gülle delikleri ve alt kenarda yıpranmış yırtık görünümü
    if (f >= .75) {
      const delik = Math.floor((f - .70) * 18);
      for (let i = 0; i < delik; i++) {
        const dx = 65 + rnd() * 380, dy = 70 + rnd() * 365, dr = 8 + rnd() * 14;
        g.fillStyle = 'rgba(18,12,7,.88)'; g.beginPath(); g.arc(dx, dy, dr, 0, 6.283); g.fill();
        g.strokeStyle = 'rgba(72,48,26,.7)'; g.lineWidth = 3; g.stroke();
      }
    }
    // Kenar halatı / %0–10'da çift altın dikişli şerit
    g.fillStyle = f < .10 ? '#f0c862' : 'rgba(62,44,26,.68)';
    g.fillRect(0, 0, 512, 10); g.fillRect(0, 502, 512, 10); g.fillRect(0, 0, 8, 512); g.fillRect(504, 0, 8, 512);
    if (f < .10) { g.strokeStyle = 'rgba(255,245,195,.85)'; g.lineWidth = 2; g.strokeRect(16, 16, 480, 480); }
  });
}

// Envanterden seçilen/sürüklenen yelkeni ana geminin tüm yelkenlerine uygular (koyu denizin üstünde canlı & sinematik parlar).
export function yelkenFloatUygula(esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  const d = floatYelkenDokusu(esya);
  if (M.yelken.map) M.yelken.map.dispose();
  M.yelken.map = M.yelken.emissiveMap = d;
  M.yelken.roughness = f < .10 ? .34 : Math.min(.96, .72 + f * .24);
  M.yelken.metalness = f < .10 ? .22 : 0;
  M.yelken.emissive.set(0xffffff);
  M.yelken.emissiveIntensity = f < .10 ? .42 : Math.max(.14, .28 - f * .14);
  M.yelken.needsUpdate = true;
  M.yelkenDuz.color.set(renk);
  M.yelkenDuz.emissive.set(renk);
  M.yelkenDuz.emissiveIntensity = f < .10 ? .36 : Math.max(.12, .24 - f * .12);
  M.yelkenDuz.roughness = M.yelken.roughness;
  M.yelkenDuz.needsUpdate = true;
}

const SABIT = { altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }), siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }) };
function sabitle(e, yelkenMat, kaplamaMat) {
  e.traverse(o => {
    if (o.material === M.yelken || o.material === M.yelkenDuz) { if (o.material === M.yelken) o.geometry = o.geometry.clone(); o.material = yelkenMat; }
    else if (o.material === M.altin) o.material = SABIT.altin;
    else if (o.material === M.siyah) o.material = SABIT.siyah;
    else if (Array.isArray(o.material)) o.material = [kaplamaMat, kaplamaMat, M.guverte, M.koyu, kaplamaMat, kaplamaMat];
  });
}

// Düşman gemisi: aynı gövde, kahverengi kaplama, renkli düz yelken ve bayrak.
export function dusmanGemisi(ana, stil) {
  const ym = new THREE.MeshStandardMaterial({ color: stil.yelken, roughness: .9, side: THREE.DoubleSide, emissive: 0x0c0c0c });
  const bm = new THREE.MeshStandardMaterial({ color: stil.bayrak, side: THREE.DoubleSide, roughness: .8 });
  const e = ana.grup.clone(); sabitle(e, ym, M.kahveYan);
  e.traverse(o => {
    if (o.material === ym && o.geometry.userData.base) yelkenSisir(o.geometry, 2);
    else if (o.geometry === ana.bayrakG) o.material = bm;
  });
  return e;
}

// Limanda demirli küçük tekne (yelkenler toplanmış).
const TEKNE_YELKEN = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: .9, side: THREE.DoubleSide });
export function tekne(ana) {
  const b = ana.grup.clone(); sabitle(b, TEKNE_YELKEN, M.kahveYan); b.scale.setScalar(.42);
  b.traverse(o => { if (o.material === TEKNE_YELKEN) o.scale.y = .15; }); b.rotation.order = 'YXZ'; return b;
}

// Gemiyi dalgaya oturtur. Oyuncu için yalpa (roll) hesabı, batarken yan yatma.
export function gemiPoz(mesh, s, t, oyuncu) {
  const c = Math.cos(s.h), sn = Math.sin(s.h), h0 = dalga(s.x, s.z, t);
  const hf = dalga(s.x + c * 7, s.z - sn * 7, t), hb = dalga(s.x - c * 7, s.z + sn * 7, t);
  const sk = s.hp > 0 ? 0 : s.dead;
  mesh.position.set(s.x, h0 * .75 - .2 - sk * 1.4, s.z); mesh.rotation.y = s.h;
  mesh.rotation.z = Math.atan((hf - hb) / 14) * .8 + sk * .06;
  if (oyuncu) {
    const hs1 = dalga(s.x + sn * 2.5, s.z + c * 2.5, t), hs2 = dalga(s.x - sn * 2.5, s.z - c * 2.5, t);
    s.roll += ((-Math.atan((hs1 - hs2) / 5) * .35 + s.turn * .12) - s.roll) * .045; // dönüşte yumuşak yatma
    mesh.rotation.x = s.roll + Math.min(.55, sk * .18);
  } else mesh.rotation.x = .04 * Math.sin(t * 1.3 + (s.ph || 0)) + Math.min(.55, sk * .18);
  mesh.visible = sk < 5;
  return h0;
}

// Yelkenler hep rüzgârla dolu (şişkinlik bir kez hesaplanır); her karede yalnız hafif nefes payı. Performans için köşe güncellemesi yok.
export function yelkenSisir(geo, bl) {
  const p = geo.attributes.position, b = geo.userData.base; if (!b || b.length !== p.count) return;
  for (let i = 0; i < b.length; i++) { p.setX(i, b[i][2] * bl); p.setZ(i, b[i][0] * (1 - .06 * bl * b[i][2])); }
  p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
}
export function yelkenGuncelle(ana, s, t, fr) {
  const fp = ana.bayrakG.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 2.6 - t * 7) * .18 * x); }
  fp.needsUpdate = true; ana.bayrak.rotation.y = Math.PI; // bayrak kıça doğru dalgalanır
}
