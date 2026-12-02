import * as THREE from 'three';
import { doku } from './doku.js';
import { birlestir } from './birlestir.js';
import { dalga } from '../../../shared/sim.js';

// Kodla çizilen fırkateyn: gri çelik gövde, altın lumbozlar, üç direk, kare yelkenler, mahmuzlu pruva.
export const guverteY = x => 1.6 + .3 * (x / 8) ** 2;

const kahveYan = doku(1024, 256, g => {
  g.fillStyle = '#6e3a19'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 11) { g.fillStyle = y % 22 ? 'rgba(0,0,0,.2)' : 'rgba(255,200,140,.07)'; g.fillRect(0, y, 1024, 2); }
  g.fillStyle = '#e0a922'; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 56, 1024, 8); g.fillRect(0, 122, 1024, 7);
  for (let x = 40; x < 1000; x += 74) { g.fillStyle = '#e0a922'; g.fillRect(x, 76, 26, 26); g.fillStyle = '#17110c'; g.fillRect(x + 5, 81, 16, 16); }
  g.fillStyle = '#331a0b'; g.fillRect(0, 185, 1024, 71);
});
// ---- kaplamalar: ana geminin renkleri. İleride seviye atladıkça açılacak. ----
export const KAPLAMALAR = [
  { ad: 'Beyaz Yelken', govde: '#ece8df', serit: '#8f9aa6', susleme: '#c3cad2', direk: '#5a4636', yelken: '#f5f2ea', amblem: '#23262b', amblem2: '#23262b' },
  { ad: 'Gece Kartalı', govde: '#2b3138', serit: '#c9a227', susleme: '#d9b23a', direk: '#1b1b1d', yelken: '#1f2c33', amblem: '#e8b64a', amblem2: '#d0412f' },
  { ad: 'Kraliyet', govde: '#efe9dc', serit: '#2c4f8a', susleme: '#d8b44a', direk: '#3d2f24', yelken: '#2f5aa8', amblem: '#f2d27a', amblem2: '#f2d27a' },
  { ad: 'Kızıl Fırtına', govde: '#3a1d18', serit: '#d6a43a', susleme: '#d6a43a', direk: '#1b1b1d', yelken: '#a3271f', amblem: '#151515', amblem2: '#f0c05a' }
];
const govdeDokusu = k => doku(1024, 256, g => {
  g.fillStyle = k.govde; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 10) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y, 1024, 2); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, y + 2, 1024, 1); }
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(Math.random() * 1024, Math.floor(Math.random() * 26) * 10, 2, 10); }
  g.fillStyle = k.serit; g.fillRect(0, 0, 1024, 9); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 9, 1024, 2);
  g.fillStyle = k.serit; g.fillRect(0, 18, 1024, 4); g.fillRect(0, 98, 1024, 6);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 110, 1024, 146);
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
  yan: new THREE.MeshStandardMaterial({ map: govdeDokusu(KAPLAMALAR[0]), roughness: .55, metalness: .1 }),
  kahveYan: new THREE.MeshStandardMaterial({ map: kahveYan, roughness: .6, metalness: .05 }),
  guverte: new THREE.MeshStandardMaterial({ map: guverte, roughness: .85 }),
  koyu: new THREE.MeshStandardMaterial({ color: 0x2a160a, roughness: .9 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }),
  altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }),
  kahve: new THREE.MeshStandardMaterial({ color: 0x5a2f14, roughness: .7 }),
  yelken: new THREE.MeshStandardMaterial({ map: yelkenDokusu(KAPLAMALAR[0]), roughness: 1, side: THREE.DoubleSide }),
  yelkenDuz: new THREE.MeshStandardMaterial({ color: 0xf5f2ea, roughness: 1, side: THREE.DoubleSide }),
  demir: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .45, metalness: .6 }),
  delik: new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 1 }),
  celik: new THREE.MeshStandardMaterial({ color: 0x3b4249, roughness: .55, metalness: .25 })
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
  // direkler ve yelkenler
  const yelkenler = [], ipler = []; let anaTepe = 0;
  [[4.6, 13.5, 6.4], [.3, 16, 7.6], [-3.6, 12.5, 5.6]].forEach(([x, h, L], mi) => {
    const y0 = guverteY(x); mk(new THREE.CylinderGeometry(.13, .22, h, 10), M.siyah, x, y0 + h / 2, 0);
    for (let b = y0 + 1.2; b < y0 + h - .3; b += 1.6) mk(new THREE.CylinderGeometry(.25, .25, .2, 10), M.altin, x, b, 0);
    const lv = [.38, .64, .86].map(f => y0 + f * h), ln = [L, L * .8, L * .6];
    lv.forEach((yy, i) => {
      mk(new THREE.CylinderGeometry(.09, .09, ln[i], 6), M.siyah, x + .15, yy, 0).rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => { for (let k = .18; k < .5; k += .16) mk(new THREE.BoxGeometry(.22, .22, .22), M.altin, x + .15, yy, s * ln[i] * k * 2 * .98); });
      const bot = i ? lv[i - 1] + .15 : y0 + 2, wb = i ? ln[i - 1] * .9 : L * .95;
      const sm = new THREE.Mesh(yelkenGeo(ln[i] * .92, wb, yy - bot), M.yelken); sm.position.set(x + .35, yy - .1, 0); sm.castShadow = true; sm.receiveShadow = true; grup.add(sm);
      yelkenler.push({ m: sm, b: .9 + i * .1 });
    });
    if (mi === 1) { mk(new THREE.CylinderGeometry(.75, .6, .4, 12), M.kahve, x, y0 + h * .7, 0); mk(new THREE.CylinderGeometry(.78, .78, .08, 12), M.altin, x, y0 + h * .7 + .2, 0); anaTepe = y0 + h; }
    const top = y0 + h * .86; [-1, 1].forEach(s => { for (let k = -1; k <= 1; k++) ipler.push(x, top, 0, x + k * .9 - .6, y0 + .1, s * 2.35); });
  });
  // cıvadra, floklar, arka yelken
  const bd = new THREE.Vector3(Math.cos(.3), Math.sin(.3), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0), uc = bb.clone().addScaledVector(bd, 7);
  const bs = mk(new THREE.CylinderGeometry(.09, .16, 7, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, 3.5); bs.rotation.z = -(Math.PI / 2 - .3);
  const ucgen = (a, b, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M.yelkenDuz); m.castShadow = true; grup.add(m); };
  const fx = 4.6, fy = guverteY(4.6), orta = bb.clone().addScaledVector(bd, 4);
  ucgen(uc.toArray(), [fx + .2, fy + 13.5 * .84, 0], [fx + .8, fy + 2.2, 0]); ucgen(orta.toArray(), [fx + .2, fy + 13.5 * .6, 0], [fx + .9, fy + 1.8, 0]);
  const mz = -3.6, my = guverteY(-3.6), sp = new THREE.BufferGeometry();
  sp.setAttribute('position', new THREE.Float32BufferAttribute([mz - .2, my + 2.3, 0, mz - .2, my + 8.6, 0, mz - 5, my + 3.2, 0, mz - .2, my + 8.6, 0, mz - 5, my + 6.4, 0, mz - 5, my + 3.2, 0], 3)); sp.computeVertexNormals();
  const spk = new THREE.Mesh(sp, M.yelkenDuz); spk.castShadow = true; grup.add(spk);
  mk(new THREE.CylinderGeometry(.07, .07, 5, 6), M.siyah, mz - 2.6, my + 3.2, 0).rotation.z = Math.PI / 2;
  ipler.push(...uc.toArray(), fx, fy + 13.5, 0, fx, fy + 13.5, 0, .3, guverteY(.3) + 16, 0, .3, guverteY(.3) + 16, 0, -3.6, my + 12.5, 0, -3.6, my + 12.5, 0, -8, guverteY(-8) + 1.5, 0);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(ipler, 3)); grup.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x111111 })));
  const bayrakG = new THREE.PlaneGeometry(2.2, 1.3, 10, 4); bayrakG.translate(1.1, 0, 0);
  const bayrak = mk(bayrakG, new THREE.MeshStandardMaterial({ color: 0x6a2bb0, side: THREE.DoubleSide, roughness: .8 }), .3, anaTepe + .2, 0); bayrak.userData.bayrak = true;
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
  yelkenler.forEach(y => yelkenSisir(y.m.geometry, 2.2 * y.b));
  birlestir(grup, o => o === bayrak); // yelkenler dahil tüm sabit parçalar: malzeme başına tek çizim
  return { grup, yelkenler, bayrakG, bayrak };
}

// Kaplamayı ana gemiye uygular (diğer gemiler etkilenmez).
export function kaplamaUygula(k) {
  // Yelkenler gölgede de rengini korusun diye kendi dokusuyla hafif ışık verir.
  M.yelken.emissive.set(0xffffff); M.yelken.emissiveIntensity = .16; M.yelkenDuz.emissive.set(k.yelken); M.yelkenDuz.emissiveIntensity = .14;
  M.yan.map = govdeDokusu(k); M.yan.needsUpdate = true;
  M.yelken.map = M.yelken.emissiveMap = yelkenDokusu(k); M.yelken.needsUpdate = true; M.yelkenDuz.color.set(k.yelken);
  M.altin.color.set(k.susleme); M.siyah.color.set(k.direk);
}

// Renk hex → [r,g,b] ve float değerine göre yıpranmış/soluk kahverengi geçişli nihai renk hesabı.
export function floatRenk(hex, f) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  // Float 0..0.07: ekstra canlı & parlak; 0.15..0.94: kahverengi/toprak tonuna ve solukluğa kayar; 0.95+: yosunlu hayalet tonu
  if (f < .07) {
    const boost = 1 + (.07 - f) * 1.9;
    r = Math.min(255, r * boost + 10); g = Math.min(255, g * boost + 10); b = Math.min(255, b * boost + 8);
  } else if (f >= .95) {
    // Lanetli / Hayalet yüksek float
    r = r * .42 + 62; g = g * .55 + 78; b = b * .48 + 64;
  } else {
    const w = Math.min(1, (f - .07) / .87);
    const gri = r * .3 + g * .59 + b * .11;
    // Önce doygunluk düşer, ardından yıpranmış kahverengi/eski bez tonuna (#785b3c) yaklaşır
    const desat = w * .52;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = Math.pow(w, 1.15) * .62;
    r = r * (1 - kahve) + 118 * kahve;
    g = g * (1 - kahve) + 90 * kahve;
    b = b * (1 - kahve) + 60 * kahve;
    const koyu = 1 - w * .18;
    r *= koyu; g *= koyu; b *= koyu;
  }
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

// Prosedürel Float'lı yelken dokusu: düşük float parlak & altın dikişli; yüksek float kahverengi, yamalı ve barut isli.
function floatYelkenDokusu(esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  let s = (esya.tohum || 137) * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return doku(512, 512, g => {
    g.fillStyle = renk; g.fillRect(0, 0, 512, 512);
    // Kumaş panelleri & dikiş izleri
    for (let x = 0; x < 512; x += 40) {
      g.fillStyle = (x / 40) % 2 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.045)';
      g.fillRect(x, 0, 40, 512);
      g.fillStyle = f < .07 ? 'rgba(255,220,130,.24)' : `rgba(60,45,30,${.14 + f * .2})`;
      g.fillRect(x, 0, 2, 512);
    }
    // Kumaş dokuma taneciği
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${.03 + f * .04})` : 'rgba(255,255,255,.035)';
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
    }
    // Düşük float (<0.07): ipek parlama şeridi + altın kenar süsü
    if (f < .07) {
      const sh = g.createLinearGradient(0, 0, 512, 512);
      sh.addColorStop(0, 'rgba(255,255,240,.22)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,235,170,.16)');
      g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
    }
    // Kenar gölgesi ve alt kirlenme (float arttıkça koyulaşır)
    const kenar = g.createRadialGradient(256, 230, 110, 256, 256, 380);
    kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, `rgba(48,32,16,${.22 + f * .45})`);
    g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);
    // Pusula yıldızı arması (yüksek floatta biraz aşınmış ve soluk)
    g.save(); g.translate(256, 270); g.globalAlpha = Math.max(.38, .92 - f * .45);
    g.strokeStyle = esya.amblem; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
    const yildiz = (r1, r2, n, c, don) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    yildiz(152, 30, 4, esya.amblem, -Math.PI / 2); yildiz(88, 22, 4, esya.amblem2 || esya.amblem, -Math.PI / 4);
    g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
    g.restore();
    // Orta-yüksek float (>0.32): dikilmiş eski kumaş yamaları & barut isi lekeleri
    if (f > .32) {
      const yamaSayi = Math.floor((f - .25) * 11);
      for (let i = 0; i < yamaSayi; i++) {
        const px = 45 + rnd() * 360, py = 45 + rnd() * 380, pw = 36 + rnd() * 58, ph = 28 + rnd() * 50;
        g.save(); g.translate(px, py); g.rotate((rnd() - .5) * .3);
        g.fillStyle = `rgba(92,68,42,${.32 + f * .32})`; g.fillRect(0, 0, pw, ph);
        g.strokeStyle = 'rgba(35,22,10,.6)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(0, 0, pw, ph);
        g.restore();
      }
      const isSayi = Math.floor((f - .3) * 14);
      for (let i = 0; i < isSayi; i++) {
        const ix = rnd() * 512, iy = rnd() * 512, ir = 26 + rnd() * 68;
        const gr = g.createRadialGradient(ix, iy, 4, ix, iy, ir);
        gr.addColorStop(0, `rgba(28,18,10,${.28 + f * .35})`); gr.addColorStop(1, 'rgba(28,18,10,0)');
        g.fillStyle = gr; g.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
      }
    }
    // Çok yüksek float (>0.65): koyu barut yanığı / küçük gülle delikleri
    if (f > .65) {
      const delik = Math.floor((f - .6) * 12);
      for (let i = 0; i < delik; i++) {
        const dx = 60 + rnd() * 390, dy = 60 + rnd() * 390, dr = 6 + rnd() * 14;
        g.fillStyle = 'rgba(22,14,8,.82)'; g.beginPath(); g.arc(dx, dy, dr, 0, 6.283); g.fill();
        g.strokeStyle = 'rgba(75,52,32,.6)'; g.lineWidth = 3; g.stroke();
      }
    }
    // Kenar halatı / düşük floatta altın çerçeve
    g.fillStyle = f < .07 ? 'rgba(235,195,95,.85)' : 'rgba(65,48,32,.62)';
    g.fillRect(0, 0, 512, 9); g.fillRect(0, 503, 512, 9); g.fillRect(0, 0, 7, 512); g.fillRect(505, 0, 7, 512);
  });
}

// Envanterden seçilen/sürüklenen yelkeni ana geminin yelkenlerine uygular.
export function yelkenFloatUygula(esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  const d = floatYelkenDokusu(esya);
  if (M.yelken.map) M.yelken.map.dispose();
  M.yelken.map = M.yelken.emissiveMap = d;
  M.yelken.roughness = f < .07 ? .42 : Math.min(1, .75 + f * .25);
  M.yelken.metalness = f < .07 ? .18 : 0;
  M.yelken.emissive.set(f >= .95 ? 0x9effc8 : 0xffffff);
  M.yelken.emissiveIntensity = f < .07 ? .28 : f >= .95 ? .3 : .13;
  M.yelken.needsUpdate = true;
  M.yelkenDuz.color.set(renk);
  M.yelkenDuz.emissive.set(f >= .95 ? 0x6ef5b0 : renk);
  M.yelkenDuz.emissiveIntensity = f < .07 ? .24 : f >= .95 ? .24 : .12;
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
