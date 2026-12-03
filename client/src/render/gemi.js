import * as THREE from 'three';
import { doku } from './doku.js';
import { birlestir } from './birlestir.js';
import { dalga } from '../../../shared/sim.js';

// Otomatik yelken görseli keşfi: client/src/assets/yelkenler/ klasörüne eklenen her .webp/.png/.jpg otomatik tanınır!
const otoGorseller = import.meta.glob('../assets/yelkenler/*.{webp,png,jpg,jpeg}', { eager: true, import: 'default' });
export const YELKEN_GORSEL_URL = {};
const YELKEN_IMG = {};
const yukleDinleyiciler = [];
let yuklenenSayi = 0;

for (const [yol, url] of Object.entries(otoGorseller)) {
  const id = yol.split('/').pop().replace(/\.[^.]+$/, '');
  YELKEN_GORSEL_URL[id] = url;
}
const toplamGorsel = Object.keys(YELKEN_GORSEL_URL).length;
for (const [id, url] of Object.entries(YELKEN_GORSEL_URL)) {
  const img = new Image();
  img.onload = () => {
    yuklenenSayi++;
    if (yuklenenSayi >= toplamGorsel) yukleDinleyiciler.forEach(fn => fn());
  };
  img.src = url;
  YELKEN_IMG[id] = img;
}
export function yelkenGorselleriHazir(fn) {
  if (yuklenenSayi >= toplamGorsel) fn();
  else yukleDinleyiciler.push(fn);
}
// Sürükle-bırak / anında yüklenen özel yelken görselini 0.01 sn'de Float motoruna bağlar!
export function ozelYelkenGorseliKaydet(id, img, url) {
  YELKEN_IMG[id] = img;
  YELKEN_GORSEL_URL[id] = url;
}

// Kodla çizilen fırkateyn: gri çelik gövde, altın lumbozlar, üç direk, kare yelkenler, mahmuzlu pruva.
export const guverteY = x => 1.6 + .3 * (x / 8) ** 2;

const kahveYan = doku(1024, 256, g => {
  g.fillStyle = '#6e3a19'; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 11) { g.fillStyle = y % 22 ? 'rgba(0,0,0,.2)' : 'rgba(255,200,140,.07)'; g.fillRect(0, y, 1024, 2); }
  g.fillStyle = '#e0a922'; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 56, 1024, 8); g.fillRect(0, 122, 1024, 7);
  for (let x = 40; x < 1000; x += 74) { g.fillStyle = '#e0a922'; g.fillRect(x, 76, 26, 26); g.fillStyle = '#17110c'; g.fillRect(x + 5, 81, 16, 16); }
  g.fillStyle = '#331a0b'; g.fillRect(0, 185, 1024, 71);
});
// ---- kaplamalar: başlangıç klasik kahverengi ahşap gemi ----
export const KAPLAMALAR = [
  { ad: 'Klasik Meşe', govde: '#6a3c1d', guverte: '#54321a', serit: '#946a38', susleme: '#b88b4a', direk: '#362112', yelken: '#dfd5be', amblem: '#4a3520', amblem2: '#6b4d2e' }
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
const guverteDokusu = (renk = '#4c3828') => doku(512, 256, g => {
  g.fillStyle = renk; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = (y / 16) % 2 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.045)';
    g.fillRect(0, y, 512, 14);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 85; i++) { g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(Math.random() * 512, Math.floor(Math.random() * 16) * 16, 2, 16); }
});
const guverte = guverteDokusu('#4c3828');

export const M = {
  yan: new THREE.MeshStandardMaterial({ map: govdeDokusu(KAPLAMALAR[0]), roughness: .55, metalness: .1 }),
  kahveYan: new THREE.MeshStandardMaterial({ map: kahveYan, roughness: .6, metalness: .05 }),
  guverte: new THREE.MeshStandardMaterial({ map: guverte, roughness: .88 }),
  koyu: new THREE.MeshStandardMaterial({ color: 0x2a160a, roughness: .9 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }),
  altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }),
  kahve: new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: .75 }),
  yelken: new THREE.MeshStandardMaterial({ map: yelkenDokusu(KAPLAMALAR[0]), roughness: 1, side: THREE.DoubleSide, alphaTest: .42 }),
  yelkenDuz: new THREE.MeshStandardMaterial({ color: 0xdfd5be, roughness: 1, side: THREE.DoubleSide }),
  demir: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .45, metalness: .6 }),
  delik: new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 1 }),
  celik: new THREE.MeshStandardMaterial({ color: 0x3b4249, roughness: .55, metalness: .25 })
};

function yelkenGeo(wt, wb, h, sekil = 'duz', kanatYon = 0) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 10), p = g.attributes.position, base = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), vv = p.getY(i) + .5; // u: -0.5..0.5, vv: 0 (alt) .. 1 (üst)
    let wd = wb + (wt - wb) * vv;
    let y = -(1 - vv) * h;
    let bulge = Math.pow(Math.sin(Math.PI * (u + .5)), .8) * (.45 + .75 * Math.sin(Math.PI * (1 - vv * .8)));
    if (sekil === 'kemer') {
      // Ejder / Korsan kanadı: alt etek ortadan derin kemerli kalkar, yan köşeler aşağı sivri sarkar, üst uçlar hafif hilal gibi yukarı kıvrılır
      const kenar = Math.abs(u) * 2; // 0 merkez .. 1 dış uç
      wd *= (1 + .16 * Math.pow(kenar, 1.4) * (1 - vv * .4));
      const altKemer = (1 - vv) * Math.cos(u * Math.PI) * h * .24;
      const ustHilal = vv * Math.pow(kenar, 1.8) * h * .11;
      y += altKemer + ustHilal;
      bulge *= 1.15;
    } else if (sekil === 'kanat') {
      // Yan hız kanadı (studding sail): dışa doğru zarifçe daralan kavisli yan yelken
      const dis = kanatYon >= 0 ? (u + .5) : (.5 - u); // 0 iç kenar .. 1 dış uç
      y += dis * (1 - vv) * h * .16;
      bulge *= (.85 + .3 * Math.sin(Math.PI * dis));
    } else if (sekil === 'latin') {
      // Dev Akdeniz Latin yelkeni: eğik uzun seren boyunca yükselen keskin, şişkin yelken!
      const tU = u + .5; // 0 (alt-ön) .. 1 (üst-arka)
      const tepeY = (tU - .5) * h * .85;
      const altY = -h * (1 - tU * .38) + Math.sin(tU * Math.PI) * h * .12;
      y = altY + vv * (tepeY - altY);
      bulge *= 1.25;
    }
    base.push([u * wd, y, bulge]);
    p.setXYZ(i, 0, y, u * wd);
  }
  g.userData.base = base; return g;
}

const govdeGenislik = (x, y) => {
  const t = x / 8, yy = Math.min(1, Math.max(0, (y + 1.6) / 3.2));
  let w = t > .15 ? Math.cos((t - .15) / .85 * Math.PI / 2) * .94 + .06 : 1; if (t < -.8) w *= 1 - (-.8 - t) * .7;
  return 2.5 * w * (.42 + .58 * Math.pow(yy, .6));
};

// 1) SABİT GÖVDE (1 kez inşa edilir: gövde, güverte, 12 top lumbozu, 2 çapa, altın şeritler, kıç fenerleri, gaga)
export function gemiGovdeYap() {
  const grup = new THREE.Group();
  const mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; grup.add(o); return o; };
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
  // kıç kaptan kamarası: 3 sıcak parlayan pirinç fener
  const fenerCam = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa630, emissiveIntensity: 1.4, roughness: .2 });
  [-1.05, 0, 1.05].forEach((fz, fi) => {
    const fy0 = guverteY(-7.7) + 1.7 + (fi === 1 ? .28 : 0);
    mk(new THREE.CylinderGeometry(.22, .18, .48, 6), fenerCam, -7.85, fy0, fz);
    mk(new THREE.ConeGeometry(.27, .24, 6), M.altin, -7.85, fy0 + .34, fz);
  });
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
  birlestir(grup);
  return grup;
}

// 2) DEĞİŞTİRİLEBİLİR YELKEN ARMASI (Sadece direkler, serenler, yelkenler, ipler ve bayrak — gövdeyi yeniden inşa etmeden 2ms'de değişir!)
export function yelkenArmasiYap(opt = {}) {
  const yo = opt.yelkenOlcek || 1;
  const stil = opt.yelkenStil || (opt.ciftKat ? 'amiral_piramit' : 'klasik');
  const kavisC = opt.kavis ?? 1;
  const grup = new THREE.Group();
  const mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; grup.add(o); return o; };

  // Yardımcılar: seren + altın başlık, kavisli yelken, düz üçgen yelken
  const yelkenler = [], ipler = []; let anaTepe = 0, bayrakX = .1;
  const dKal = Math.min(1.28, 1 + (yo - 1) * .45);
  const serenEkle = (x, y, gen, r = .10, altinUc = false) => {
    const s = mk(new THREE.CylinderGeometry(r, r, gen, 6), M.siyah, x, y, 0);
    s.rotation.x = Math.PI / 2;
    if (altinUc) {
      mk(new THREE.SphereGeometry(r * 1.55, 8, 6), M.altin, x, y, gen / 2);
      mk(new THREE.SphereGeometry(r * 1.55, 8, 6), M.altin, x, y, -gen / 2);
    }
  };
  const yelkenEkle = (x, yy, genUst, genAlt, boy, b = .92, sekil = 'duz', zOff = 0, kanatYon = 0, mat = M.yelken) => {
    const sm = new THREE.Mesh(yelkenGeo(genUst, genAlt, boy, sekil, kanatYon), mat);
    sm.position.set(x, yy, zOff); sm.castShadow = true; sm.receiveShadow = false;
    grup.add(sm);
    yelkenler.push({ m: sm, b });
    return sm;
  };
  const ucgen = (a, b, c) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.yelkenDuz); m.castShadow = true; m.receiveShadow = false; grup.add(m);
  };
  const sepetEkle = (x, y) => {
    mk(new THREE.CylinderGeometry(.78, .62, .42, 12), M.kahve, x, y, 0);
    mk(new THREE.CylinderGeometry(.84, .84, .09, 12), M.altin, x, y + .22, 0);
  };
  const direkGovde = (x, y0, h) => {
    mk(new THREE.CylinderGeometry(.14 * dKal, .24 * dKal, h, 10), M.siyah, x, y0 + h / 2, 0);
    for (let b = y0 + 1.4; b < y0 + h - .4; b += 2.0) mk(new THREE.CylinderGeometry(.25 * dKal, .25 * dKal, .2, 10), M.altin, x, b, 0);
    const top = y0 + h * .86;
    [-1, 1].forEach(s => { for (let k = -1; k <= 1; k += 2) ipler.push(x, top, 0, x + k * .8 - .4, y0 + .1, s * 2.35); });
  };
  const flamaMat = new THREE.MeshStandardMaterial({ color: 0xd4a438, side: THREE.DoubleSide, roughness: .55 });
  const ekFlama = (x, y, boy = 2.2) => {
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute([0, .42, 0, -boy, .05, 0, 0, -.38, 0], 3));
    fg.computeVertexNormals();
    const m = new THREE.Mesh(fg, flamaMat); m.position.set(x, y, 0); grup.add(m);
  };

  // ---- 5 FARKLI 3D YELKEN SİSTEMİ MİMARİSİ ----
  let onDirekX = 4.8, onDirekH = 13.0 * yo, arkaDirekX = -4.4, arkaDirekH = 11.4 * yo;
  if (stil === 'amiral_piramit') {
    // 1) İMPARATORLUK KALYONU: 3 katlı piramit şişkin yelkenler (Ana + Gabya + Babafingo) + orta direkte iki yan hız kanadı + çift flok!
    const direkler = [
      { x: 4.8,  h: 14.8 * yo, g: 6.8 * yo },
      { x: .1,   h: 18.2 * yo, g: 8.8 * yo, ana: true },
      { x: -4.4, h: 13.0 * yo, g: 5.6 * yo }
    ];
    onDirekH = direkler[0].h; arkaDirekH = direkler[2].h;
    direkler.forEach(({ x, h, g, ana }) => {
      const y0 = guverteY(x);
      direkGovde(x, y0, h);
      const katlar = ana
        ? [[.18, .48, g * 1.02, g * 1.08], [.51, .76, g * .78, g * .92], [.79, .95, g * .52, g * .68]]
        : [[.20, .54, g * .98, g * 1.04], [.57, .85, g * .66, g * .84]];
      katlar.forEach(([a, u, gu, ga], ki) => {
        const yU = y0 + u * h, yA = y0 + a * h;
        serenEkle(x + .18, yU, gu + .9, ki === 0 ? .11 : .085, true);
        if (ki === 0) serenEkle(x + .22, yA, ga + .5, .08, false);
        yelkenEkle(x + .38, yU - .04, gu, ga, yU - yA, .96 - ki * .05, 'duz');
      });
      if (ana) {
        // Orta direkte iki yana açılan dev hız kanatları (Studding Sails)!
        const yU = y0 + .49 * h, yA = y0 + .20 * h, kGen = g * .42;
        [-1, 1].forEach(yon => {
          const zMer = yon * (g * .56 + kGen * .46);
          serenEkle(x + .22, yU + .05, g * 1.05 + kGen * 2.1, .07, true);
          yelkenEkle(x + .42, yU - .04, kGen * .88, kGen * 1.05, yU - yA, .88, 'kanat', zMer, yon);
        });
        sepetEkle(x, y0 + h * .50);
        sepetEkle(x, y0 + h * .77);
        anaTepe = y0 + h;
      } else {
        sepetEkle(x, y0 + h * .55);
        ekFlama(x, y0 + h + .1, 2.6 * yo);
      }
    });
    // Çift pruva floku
    const fy = guverteY(onDirekX);
    const civBoy = 8.4 * Math.min(1.4, 1 + (yo - 1) * .65);
    const bd = new THREE.Vector3(Math.cos(.3), Math.sin(.3), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0);
    const uc1 = bb.clone().addScaledVector(bd, civBoy), uc2 = bb.clone().addScaledVector(bd, civBoy * .62);
    const bs = mk(new THREE.CylinderGeometry(.09, .16, civBoy, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - .3);
    ucgen(uc1.toArray(), [onDirekX + .2, fy + onDirekH * .88, 0], [onDirekX + 1.0, fy + 3.2, 0]);
    ucgen(uc2.toArray(), [onDirekX + .2, fy + onDirekH * .62, 0], [onDirekX + .7, fy + 2.1, 0]);
    ipler.push(...uc1.toArray(), onDirekX, fy + onDirekH, 0, onDirekX, fy + onDirekH, 0, .1, anaTepe, 0, .1, anaTepe, 0, arkaDirekX, guverteY(arkaDirekX) + arkaDirekH, 0);
  } else if (stil === 'ejder_kanat') {
    // 2) EJDER KANADI: Derin kemerli alt etek + hilal kıvrımlı seren uçları + direkler arası üçgen ara yelkenler + burun altı kemerli yelken!
    const direkler = [
      { x: 4.8,  h: 14.4 * yo, g: 7.4 * yo },
      { x: .1,   h: 17.6 * yo, g: 9.6 * yo, ana: true },
      { x: -4.4, h: 12.6 * yo, g: 6.2 * yo }
    ];
    onDirekH = direkler[0].h; arkaDirekH = direkler[2].h;
    direkler.forEach(({ x, h, g, ana }) => {
      const y0 = guverteY(x);
      direkGovde(x, y0, h);
      const katlar = [[.20, .60, g * 1.08, g * 1.16], [.64, .92, g * .74, g * .90]];
      katlar.forEach(([a, u, gu, ga], ki) => {
        const yU = y0 + u * h, yA = y0 + a * h;
        serenEkle(x + .18, yU, gu + 1.4, ki === 0 ? .11 : .085, true);
        yelkenEkle(x + .42, yU - .04, gu, ga, yU - yA, 1.06 - ki * .08, 'kemer');
      });
      if (ana) { sepetEkle(x, y0 + h * .62); anaTepe = y0 + h; }
      else ekFlama(x, y0 + h + .1, 2.8 * yo);
    });
    // Direkler arası gergin ara üçgen yelkenler (staysails)
    const fy = guverteY(4.8), my0 = guverteY(.1), ay = guverteY(-4.4);
    ucgen([4.5, fy + onDirekH * .24, 0], [.1, my0 + 17.6 * yo * .78, 0], [.5, my0 + 17.6 * yo * .34, 0]);
    ucgen([-.1, my0 + 17.6 * yo * .26, 0], [-4.4, ay + arkaDirekH * .76, 0], [-3.9, ay + arkaDirekH * .32, 0]);
    // Uzun cıvadra + üst flok + burun altı kemerli spritsail!
    const civBoy = 8.2 * Math.min(1.4, 1 + (yo - 1) * .65);
    const bd = new THREE.Vector3(Math.cos(.28), Math.sin(.28), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0), uc = bb.clone().addScaledVector(bd, civBoy);
    const bs = mk(new THREE.CylinderGeometry(.09, .16, civBoy, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - .28);
    ucgen(uc.toArray(), [4.8, fy + onDirekH * .88, 0], [5.4, fy + 2.4, 0]);
    const spritP = bb.clone().addScaledVector(bd, civBoy * .62);
    serenEkle(spritP.x, spritP.y - .15, 5.2 * yo, .08, true);
    yelkenEkle(spritP.x + .25, spritP.y - .2, 4.6 * yo, 4.2 * yo, 3.2 * yo, .95, 'kemer');
    ipler.push(...uc.toArray(), 4.8, fy + onDirekH, 0, 4.8, fy + onDirekH, 0, .1, anaTepe, 0, .1, anaTepe, 0, -4.4, ay + arkaDirekH, 0);
  } else if (stil === 'latin_korsan') {
    // 3) AKDENİZ KADIRGASI / XEBEC: Ön ve arkada dev eğik serenli Latin yelkenleri + ortada heybetli 2 katlı korsan savaş yelkeni!
    const fy = guverteY(4.9), my0 = guverteY(.2), ay = guverteY(-4.6);
    onDirekX = 4.9; onDirekH = 14.0 * yo; arkaDirekX = -4.6; arkaDirekH = 12.2 * yo;
    const ortaH = 17.8 * yo;
    direkGovde(onDirekX, fy, onDirekH);
    direkGovde(.2, my0, ortaH);
    direkGovde(arkaDirekX, ay, arkaDirekH);

    // Orta ana direkte 2 katlı geniş şişkin savaş yelkeni
    const gOrta = 9.0 * yo;
    [[.18, .58, gOrta, gOrta * 1.08], [.62, .91, gOrta * .70, gOrta * .86]].forEach(([a, u, gu, ga], ki) => {
      const yU = my0 + u * ortaH, yA = my0 + a * ortaH;
      serenEkle(.2 + .18, yU, gu + 1.0, ki === 0 ? .11 : .085, true);
      yelkenEkle(.2 + .40, yU - .04, gu, ga, yU - yA, 1.0, 'kemer');
    });
    sepetEkle(.2, my0 + ortaH * .60);
    anaTepe = my0 + ortaH; bayrakX = .2;

    // Ön & Arka direkte DEV eğik serenli Latin Korsan Yelkenleri!
    [[onDirekX, fy, onDirekH, 10.6 * yo, 11.4 * yo], [arkaDirekX, ay, arkaDirekH, 8.8 * yo, 9.6 * yo]].forEach(([dx, dy0, dh, lEn, lBoy]) => {
      const sMerY = dy0 + dh * .62;
      const latSeren = mk(new THREE.CylinderGeometry(.08, .11, lEn * 1.18, 6), M.siyah, dx + .24, sMerY, 0);
      latSeren.rotation.x = Math.PI / 2;
      latSeren.rotation.z = .58; // keskin Akdeniz Latin seren eğimi!
      const sm = yelkenEkle(dx + .42, sMerY + lBoy * .24, lEn, lEn * .92, lBoy * .72, 1.05, 'latin');
      sm.rotation.x = .28;
      ekFlama(dx, dy0 + dh + .1, 2.8 * yo);
    });
    // Uzun ince Xebec cıvadrası + 2 keskin flok
    const civBoy = 8.8 * Math.min(1.4, 1 + (yo - 1) * .65);
    const bd = new THREE.Vector3(Math.cos(.26), Math.sin(.26), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0);
    const uc = bb.clone().addScaledVector(bd, civBoy), uc2 = bb.clone().addScaledVector(bd, civBoy * .58);
    const bs = mk(new THREE.CylinderGeometry(.08, .15, civBoy, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - .26);
    ucgen(uc.toArray(), [onDirekX + .2, fy + onDirekH * .88, 0], [onDirekX + 1.0, fy + 2.4, 0]);
    ucgen(uc2.toArray(), [onDirekX + .2, fy + onDirekH * .58, 0], [onDirekX + .6, fy + 2.0, 0]);
    ipler.push(...uc.toArray(), onDirekX, fy + onDirekH, 0, onDirekX, fy + onDirekH, 0, .2, anaTepe, 0, .2, anaTepe, 0, arkaDirekX, ay + arkaDirekH, 0);
  } else if (stil === 'dort_direk') {
    // 4) 4 DİREKLİ DEV SAVAŞ FIRKATEYNİ: Aynı gövde üstünde 4 direk × 2 kat = 8 şişkin yelken + 3'lü basamaklı flok + burun altı yelkeni!
    const direkler = [
      { x: 5.5,  h: 13.6 * yo, g: 6.0 * yo },
      { x: 1.9,  h: 17.6 * yo, g: 8.2 * yo, ana: true },
      { x: -1.8, h: 16.4 * yo, g: 7.4 * yo, sepet: true },
      { x: -5.2, h: 12.2 * yo, g: 5.2 * yo }
    ];
    onDirekX = 5.5; onDirekH = direkler[0].h; arkaDirekX = -5.2; arkaDirekH = direkler[3].h;
    direkler.forEach(({ x, h, g, ana, sepet }) => {
      const y0 = guverteY(x);
      direkGovde(x, y0, h);
      [[.20, .56, g, g * 1.06], [.60, .89, g * .68, g * .85]].forEach(([a, u, gu, ga], ki) => {
        const yU = y0 + u * h, yA = y0 + a * h;
        serenEkle(x + .18, yU, gu + .85, ki === 0 ? .105 : .08, true);
        if (ki === 0) serenEkle(x + .22, yA, ga + .5, .075, false);
        yelkenEkle(x + .36, yU - .04, gu, ga, yU - yA, .95 - ki * .05, 'duz');
      });
      if (ana) { sepetEkle(x, y0 + h * .58); anaTepe = y0 + h; bayrakX = x; }
      else {
        if (sepet) sepetEkle(x, y0 + h * .58);
        ekFlama(x, y0 + h + .1, 2.3 * yo);
      }
    });
    // 3'lü basamaklı flok + burun altı spritsail!
    const fy = guverteY(onDirekX);
    const civBoy = 8.6 * Math.min(1.4, 1 + (yo - 1) * .65);
    const bd = new THREE.Vector3(Math.cos(.3), Math.sin(.3), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0);
    const bs = mk(new THREE.CylinderGeometry(.09, .16, civBoy, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - .3);
    [.98, .70, .44].forEach((k, i) => {
      const u = bb.clone().addScaledVector(bd, civBoy * k);
      ucgen(u.toArray(), [onDirekX + .2, fy + onDirekH * (.90 - i * .16), 0], [onDirekX + .9 - i * .2, fy + 2.4, 0]);
    });
    const spP = bb.clone().addScaledVector(bd, civBoy * .55);
    serenEkle(spP.x, spP.y - .15, 4.8 * yo, .075, true);
    yelkenEkle(spP.x + .22, spP.y - .2, 4.4 * yo, 4.0 * yo, 2.9 * yo, .9, 'duz');
    ipler.push(...bb.clone().addScaledVector(bd, civBoy).toArray(), onDirekX, fy + onDirekH, 0, onDirekX, fy + onDirekH, 0, 1.9, anaTepe, 0, 1.9, anaTepe, 0, -1.8, guverteY(-1.8) + 16.4 * yo, 0, -1.8, guverteY(-1.8) + 16.4 * yo, 0, arkaDirekX, guverteY(arkaDirekX) + arkaDirekH, 0);
  } else {
    // 0) KLASİK: Oyunun mevcut 3 direkli sade ve net yelkenleri (ana oyuna %0 dokunulmadı!)
    [
      { x: 4.8,  h: 13.0 * yo, ustY: .82, altY: .26, genUst: 6.0 * yo, genAlt: 6.6 * yo },
      { x: .1,   h: 15.8 * yo, ustY: .84, altY: .24, genUst: 7.6 * yo, genAlt: 8.4 * yo },
      { x: -4.4, h: 11.4 * yo, ustY: .80, altY: .28, genUst: 4.8 * yo, genAlt: 5.4 * yo }
    ].forEach(({ x, h, ustY, altY, genUst, genAlt }, mi) => {
      const y0 = guverteY(x);
      direkGovde(x, y0, h);
      const yy = y0 + ustY * h, bot = y0 + altY * h;
      serenEkle(x + .18, yy, genUst + .8, .10, false);
      serenEkle(x + .22, bot, genAlt + .5, .08, false);
      yelkenEkle(x + .38, yy - .05, genUst, genAlt, yy - bot, .9, 'duz');
      if (mi === 1) { sepetEkle(x, y0 + h * .87); anaTepe = y0 + h; }
    });
    const civBoy = 6.8 * Math.min(1.35, 1 + (yo - 1) * .65);
    const bd = new THREE.Vector3(Math.cos(.3), Math.sin(.3), 0), bb = new THREE.Vector3(7.1, guverteY(7.1) + .45, 0), uc = bb.clone().addScaledVector(bd, civBoy);
    const bs = mk(new THREE.CylinderGeometry(.09, .16, civBoy, 8), M.siyah, 0, 0, 0); bs.position.copy(bb).addScaledVector(bd, civBoy / 2); bs.rotation.z = -(Math.PI / 2 - .3);
    const fx = 4.8, fy = guverteY(4.8);
    ucgen(uc.toArray(), [fx + .25, fy + 13.0 * yo * .82, 0], [fx + .85, fy + 2.4, 0]);
    ipler.push(...uc.toArray(), fx, fy + 13.0 * yo, 0, fx, fy + 13.0 * yo, 0, .1, guverteY(.1) + 15.8 * yo, 0, .1, guverteY(.1) + 15.8 * yo, 0, -4.4, guverteY(-4.4) + 11.4 * yo, 0);
  }

  // Arka randa yelkeni (tüm stillerde kıç siluetini tamamlar)
  const mz = arkaDirekX, my = guverteY(mz), sp = new THREE.BufferGeometry();
  const randaUst = Math.min(arkaDirekH * .76, 9.2 * yo), randaUz = (stil === 'klasik' ? 4.6 : 5.6) * Math.min(1.35, 1 + (yo - 1) * .5);
  sp.setAttribute('position', new THREE.Float32BufferAttribute([mz - .2, my + 2.4, 0, mz - .2, my + randaUst, 0, mz - randaUz, my + 3.2, 0, mz - .2, my + randaUst, 0, mz - randaUz, my + randaUst * .72, 0, mz - randaUz, my + 3.2, 0], 3)); sp.computeVertexNormals();
  const spk = new THREE.Mesh(sp, M.yelkenDuz); spk.castShadow = true; spk.receiveShadow = false; grup.add(spk);
  mk(new THREE.CylinderGeometry(.07, .07, randaUz, 6), M.siyah, mz - randaUz / 2, my + 3.2, 0).rotation.z = Math.PI / 2;
  ipler.push(mz, my + arkaDirekH, 0, -8, guverteY(-8) + 1.5, 0);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(ipler, 3)); grup.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x111111 })));
  const bayrakG = new THREE.PlaneGeometry(stil === 'klasik' ? 2.6 : 3.6, stil === 'klasik' ? 1.25 : 1.55, 10, 4); bayrakG.translate(stil === 'klasik' ? 1.3 : 1.8, 0, 0);
  const bayrak = mk(bayrakG, new THREE.MeshStandardMaterial({ color: 0x6a2bb0, side: THREE.DoubleSide, roughness: .8 }), bayrakX, anaTepe + .2, 0); bayrak.userData.bayrak = true;
  yelkenler.forEach(y => yelkenSisir(y.m.geometry, .95 * y.b * kavisC));
  birlestir(grup, o => o === bayrak);
  return { grup, yelkenler, bayrakG, bayrak };
}

// 3) TAM GEMİ: Sabit gövde + seçilen yelken arması (ana oyunla %100 uyumlu!)
export function gemiYap(opt = {}) {
  const grup = new THREE.Group(); grup.rotation.order = 'YXZ';
  const govde = gemiGovdeYap();
  const arma = yelkenArmasiYap(opt);
  grup.add(govde, arma.grup);
  return { grup, govde, arma: arma.grup, yelkenler: arma.yelkenler, bayrakG: arma.bayrakG, bayrak: arma.bayrak };
}

// Gövde boyasını (yanlar + güverte + ambar kapakları + süslemeler + direkler) ana gemiye uygular.
export function govdeBoyaUygula(boya) {
  if (M.yan.map) M.yan.map.dispose();
  M.yan.map = govdeDokusu(boya); M.yan.needsUpdate = true;
  const guvRenk = boya.guverte || boya.govde || '#4c3828';
  if (M.guverte.map && M.guverte.map !== guverte) M.guverte.map.dispose();
  M.guverte.map = guverteDokusu(guvRenk); M.guverte.needsUpdate = true;
  M.kahve.color.set(guvRenk).multiplyScalar(.72);
  M.altin.color.set(boya.susleme);
  M.siyah.color.set(boya.direk);
}

// Kaplamayı ana gemiye uygular (diğer gemiler etkilenmez).
export function kaplamaUygula(k) {
  govdeBoyaUygula(k);
  M.yelken.emissive.set(0xffffff); M.yelken.emissiveIntensity = .18; M.yelkenDuz.emissive.set(k.yelken); M.yelkenDuz.emissiveIntensity = .16;
  M.yelken.map = M.yelken.emissiveMap = yelkenDokusu(k); M.yelken.needsUpdate = true; M.yelkenDuz.color.set(k.yelken);
}

// Renk hex → 5 kademeli Float yüzdesine göre:
// %0-10: parlak canlı ipek · %10-30: hafif matlaşmış · %30-55: soluk paslı/eski bez · %55-80: kahverengimsi soluk bez · %80-100: sıradan kahverengi çuval bezi.
export function floatRenk(hex, f) {
  const n = parseInt(hex.replace('#', ''), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < .10) {
    // %0–10 Tersane Çıkışı: ekstra canlı, mücevher gibi parlak ipek
    const boost = 1.08 + (.10 - f) * 1.6;
    r = Math.min(255, r * boost + 12); g = Math.min(255, g * boost + 6); b = Math.min(255, b * boost + 4);
  } else if (f < .30) {
    // %10–30 Tuz Görmemiş: hafif matlaşmış, hâlâ net ana renk
    const w = (f - .10) / .20;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .14 + w * .18;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .06 + w * .12;
    r = r * (1 - kahve) + 126 * kahve;
    g = g * (1 - kahve) + 96 * kahve;
    b = b * (1 - kahve) + 66 * kahve;
    r *= .94; g *= .94; b *= .94;
  } else if (f < .55) {
    // %30–55 Açık Deniz: soluklaşıp eski/paslı beze kayar
    const w = (f - .30) / .25;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .34 + w * .26;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .26 + w * .28;
    r = r * (1 - kahve) + 132 * kahve;
    g = g * (1 - kahve) + 102 * kahve;
    b = b * (1 - kahve) + 70 * kahve;
    r *= .86; g *= .86; b *= .86;
  } else if (f < .80) {
    // %55–80 Sıradan / Yıpranmış: belirgin kahverengimsi soluk bez
    const w = (f - .55) / .25;
    const gri = r * .3 + g * .59 + b * .11;
    const desat = .66 + w * .20;
    r = r * (1 - desat) + gri * desat;
    g = g * (1 - desat) + gri * desat;
    b = b * (1 - desat) + gri * desat;
    const kahve = .62 + w * .22;
    r = r * (1 - kahve) + 124 * kahve;
    g = g * (1 - kahve) + 96 * kahve;
    b = b * (1 - kahve) + 66 * kahve;
    r *= .80; g *= .80; b *= .80;
  } else {
    // %80–100 Ağır Savaş Eskisi: tamamen sıradan kahverengi çuval / eski bez
    const w = Math.min(1, (f - .80) / .20);
    const gri = r * .3 + g * .59 + b * .11;
    r = r * .08 + gri * .92; g = g * .08 + gri * .92; b = b * .08 + gri * .92;
    const kahve = .90 + w * .08;
    r = r * (1 - kahve) + 112 * kahve;
    g = g * (1 - kahve) + 84 * kahve;
    b = b * (1 - kahve) + 56 * kahve;
    r *= (.72 - w * .08); g *= (.72 - w * .08); b *= (.72 - w * .08);
  }
  const c = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}

// Yüzde dilimli yamalı Float yelken tuvalini çizer (hem 3D doku hem 2D vitrin önizlemesi paylaşır):
// %0-10: 0 yama parlak ipek + altın kenar dikişi · %10-30: ince kenar tuz izi + 1 köşe yaması
// %30-55: 2 kumaş yama + hafif kir · %55-80: 4 kahve yama + barut isi + soluk arma · %80-100: 6 kalın yama + yoğun is + yırtık & gülle delikleri.
function cizFloatYelkenTuval(g, esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  let s = (esya.tohum || 137) * 9301 + 49297;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const yamaSayi = f < .10 ? 0 : f < .30 ? 1 : f < .55 ? 2 : f < .80 ? 4 : 6;
  const ozelImg = esya.gorselId ? YELKEN_IMG[esya.gorselId] : null;
  const ozelHazir = !!(ozelImg && ozelImg.complete && ozelImg.naturalWidth > 0);

  g.clearRect(0, 0, 512, 512);

  if (ozelHazir) {
    // GERÇEK SANAT ESERİ + 5 KADEMELİ FLOAT DÖNÜŞÜMÜ (%0 parlak ipek → %92 yamalı kahverengi çuval & gülle delikleri!)
    g.save();
    if (f < .10) g.filter = 'saturate(1.14) contrast(1.06) brightness(1.05)';
    else if (f < .30) g.filter = 'saturate(0.72) sepia(0.16) contrast(0.98) brightness(0.95)';
    else if (f < .55) g.filter = 'saturate(0.42) sepia(0.46) contrast(0.92) brightness(0.86)';
    else if (f < .80) g.filter = 'saturate(0.20) sepia(0.76) contrast(0.86) brightness(0.76)';
    else g.filter = 'saturate(0.08) sepia(0.96) contrast(0.82) brightness(0.68)';
    g.drawImage(ozelImg, 0, 0, 512, 512);
    g.filter = 'none';
    g.restore();

    // Yüksek floatlarda soluk eski bez / kahverengi çuval örtüsü (tasarım altından kademeli solarak görünür)
    if (f >= .30) {
      const ortuOp = f < .55 ? .30 : f < .80 ? .54 : .70;
      g.fillStyle = `rgba(116, 86, 56, ${ortuOp})`;
      g.fillRect(0, 0, 512, 512);
      // Kaba çuval dokusu taneciği
      for (let i = 0; i < 900; i++) {
        g.fillStyle = rnd() < .5 ? `rgba(25,14,6,${.04 + f * .06})` : 'rgba(220,195,155,.04)';
        g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
      }
    }
    if (f < .10) {
      const sh = g.createLinearGradient(0, 0, 512, 512);
      sh.addColorStop(0, 'rgba(255,252,235,.18)'); sh.addColorStop(.45, 'rgba(255,255,255,0)');
      sh.addColorStop(.62, 'rgba(255,240,190,.14)'); sh.addColorStop(1, 'rgba(255,230,150,.10)');
      g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
    }
  } else {
    g.fillStyle = renk; g.fillRect(0, 0, 512, 512);

    // Kumaş panelleri & dikiş izleri
    for (let x = 0; x < 512; x += 42) {
      g.fillStyle = (x / 42) % 2 ? 'rgba(0,0,0,.045)' : 'rgba(255,255,255,.045)';
      g.fillRect(x, 0, 42, 512);
      g.fillStyle = f < .10 ? 'rgba(255,226,138,.24)' : `rgba(48,32,16,${.15 + f * .24})`;
      g.fillRect(x, 0, 2, 512);
    }
    // Kumaş dokuma taneciği
    for (let i = 0; i < 1300; i++) {
      g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${.03 + f * .055})` : 'rgba(255,255,255,.03)';
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1);
    }

    // %0–10 Tersane Çıkışı: zengin ipek parıltı kıvrımları
    if (f < .10) {
      const sh = g.createLinearGradient(0, 0, 512, 512);
      sh.addColorStop(0, 'rgba(255,255,245,.28)'); sh.addColorStop(.32, 'rgba(255,255,255,.02)');
      sh.addColorStop(.52, 'rgba(255,242,200,.22)'); sh.addColorStop(.75, 'rgba(0,0,0,.06)');
      sh.addColorStop(1, 'rgba(255,232,155,.18)');
      g.fillStyle = sh; g.fillRect(0, 0, 512, 512);
    }
  }

  // %10–35 Tuz Görmemiş: alt ve yan kenarlarda gerçekçi ince beyaz deniz tuzu izleri
  if (f >= .10 && f < .45) {
    const tuzGuc = f < .30 ? .42 : .24;
    const altTuz = g.createLinearGradient(0, 452, 0, 512);
    altTuz.addColorStop(0, 'rgba(235,240,238,0)'); altTuz.addColorStop(1, `rgba(232,238,232,${tuzGuc})`);
    g.fillStyle = altTuz; g.fillRect(0, 452, 512, 60);
    const solTuz = g.createLinearGradient(0, 0, 38, 0);
    solTuz.addColorStop(0, `rgba(232,238,232,${tuzGuc * .82})`); solTuz.addColorStop(1, 'rgba(235,240,238,0)');
    g.fillStyle = solTuz; g.fillRect(0, 0, 38, 512);
    const sagTuz = g.createLinearGradient(474, 0, 512, 0);
    sagTuz.addColorStop(0, 'rgba(235,240,238,0)'); sagTuz.addColorStop(1, `rgba(232,238,232,${tuzGuc * .82})`);
    g.fillStyle = sagTuz; g.fillRect(474, 0, 38, 512);
  }

  // Kenar gölgesi (yüksek floatta belirgin kirlenme)
  const kenar = g.createRadialGradient(256, 235, 110, 256, 256, 375);
  kenar.addColorStop(0, 'rgba(0,0,0,0)'); kenar.addColorStop(1, `rgba(38,22,10,${(ozelHazir ? .08 : .16) + f * .50})`);
  g.fillStyle = kenar; g.fillRect(0, 0, 512, 512);

  // Büyük, yüksek kontrastlı prosedürel yelken arması (yalnızca özel görsel yoksa çizilir!)
  if (!ozelHazir) {
  g.save(); g.translate(256, 256);
  const armaOp = f < .10 ? .98 : f < .30 ? .88 : f < .55 ? .68 : f < .80 ? .38 : .18;
  g.globalAlpha = armaOp;
  const desen = esya.desen || 'pusula';
  const ambRenk = floatRenk(esya.amblem, Math.min(.92, f * .78));
  const amb2Renk = floatRenk(esya.amblem2 || esya.amblem, Math.min(.92, f * .78));
  g.strokeStyle = ambRenk; g.fillStyle = ambRenk; g.lineJoin = 'round'; g.lineCap = 'round';
  const kontur = (fn) => {
    g.save(); g.strokeStyle = 'rgba(15,10,5,.65)'; g.lineWidth = 22; fn('stroke'); g.restore();
    fn('fill');
  };
  if (desen === 'kurukafa') {
    g.lineWidth = 24;
    g.beginPath(); g.moveTo(-145, -110); g.lineTo(145, 130); g.moveTo(145, -110); g.lineTo(-145, 130); g.stroke();
    kontur(m => { g.beginPath(); g.arc(0, -18, 92, Math.PI * .82, Math.PI * 2.18); g.lineTo(54, 92); g.lineTo(-54, 92); g.closePath(); g[m](); });
    g.fillStyle = 'rgba(18,12,8,.92)';
    g.beginPath(); g.ellipse(-34, -14, 22, 24, 0, 0, 6.283); g.ellipse(34, -14, 22, 24, 0, 0, 6.283); g.fill();
    g.beginPath(); g.moveTo(0, 14); g.lineTo(-14, 42); g.lineTo(14, 42); g.closePath(); g.fill();
    for (let tx = -32; tx <= 32; tx += 16) g.fillRect(tx - 3, 62, 6, 26);
  } else if (desen === 'tac') {
    g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 158, 0, 6.283); g.stroke();
    kontur(m => {
      g.beginPath(); g.moveTo(-112, 76); g.lineTo(-128, -56); g.lineTo(-56, 4); g.lineTo(0, -96); g.lineTo(56, 4); g.lineTo(128, -56); g.lineTo(112, 76); g.closePath(); g[m]();
    });
    g.fillStyle = amb2Renk;
    g.fillRect(-108, 86, 216, 24);
    [-126, 0, 126].forEach((cx, ci) => { g.beginPath(); g.arc(cx, ci === 1 ? -112 : -72, 16, 0, 6.283); g.fill(); });
  } else if (desen === 'capa') {
    g.lineWidth = 26;
    g.beginPath(); g.moveTo(0, -118); g.lineTo(0, 126); g.moveTo(-78, -64); g.lineTo(78, -64); g.stroke();
    g.beginPath(); g.arc(0, -140, 26, 0, 6.283); g.stroke();
    g.beginPath(); g.arc(0, 28, 114, .22 * Math.PI, .78 * Math.PI); g.stroke();
    [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 96, 108); g.lineTo(s * 136, 68); g.lineTo(s * 72, 70); g.closePath(); g.fill(); });
  } else if (desen === 'gunes') {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283, rOut = i % 2 ? 172 : 138;
      g.beginPath(); g.moveTo(Math.cos(a - .16) * 76, Math.sin(a - .16) * 76); g.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut); g.lineTo(Math.cos(a + .16) * 76, Math.sin(a + .16) * 76); g.closePath(); g.fill();
    }
    kontur(m => { g.beginPath(); g.arc(0, 0, 74, 0, 6.283); g[m](); });
    g.fillStyle = renk; g.beginPath(); g.arc(0, 0, 34, 0, 6.283); g.fill();
  } else if (desen === 'simsek') {
    g.lineWidth = 16;
    g.beginPath(); g.moveTo(0, -148); g.lineTo(120, -96); g.lineTo(106, 48); g.lineTo(0, 152); g.lineTo(-106, 48); g.lineTo(-120, -96); g.closePath(); g.stroke();
    kontur(m => { g.beginPath(); g.moveTo(24, -108); g.lineTo(-56, 8); g.lineTo(6, 8); g.lineTo(-26, 112); g.lineTo(62, -12); g.lineTo(0, -12); g.closePath(); g[m](); });
  } else {
    // Keskin 8 uçlu Altın Pusula Yıldızı (görseldeki gibi keskin çift tonlu pusula!)
    const yildiz = (r1, r2, n, c, don) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, r = i % 2 ? r2 : r1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    g.save(); g.strokeStyle = 'rgba(20,10,4,.55)'; g.lineWidth = 10;
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r = i % 2 ? 36 : 168; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.restore();
    yildiz(168, 34, 4, ambRenk, -Math.PI / 2);
    yildiz(106, 24, 4, amb2Renk, -Math.PI / 4);
    g.fillStyle = '#3b240b'; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
  }
  // %35+ armada yıpranma çizikleri
  if (f >= .35) {
    g.fillStyle = renk;
    for (let i = 0; i < Math.floor(f * 26); i++) {
      g.fillRect((rnd() - .5) * 280, (rnd() - .5) * 280, 8 + rnd() * 26, 4 + rnd() * 10);
    }
  }
  g.restore();
  } // (!ozelHazir sonu)

  // Yüzde dilimine göre belirgin dikişli çuval/bez yamaları (resimdeki yerlere benzer doğal dağılım)
  const sabitYama = [
    [332, 362, 74, 68, .12],
    [296, 86, 82, 66, -.10],
    [98, 330, 86, 76, .08],
    [136, 98, 84, 72, -.14],
    [354, 246, 78, 86, .16],
    [156, 376, 94, 74, -.09]
  ];
  const yamaTonlar = ['#b4936a', '#8c6a45', '#a68258', '#785838', '#9c7850', '#6d4e30'];
  for (let i = 0; i < yamaSayi; i++) {
    const sy = sabitYama[i % sabitYama.length];
    const px = sy[0] + (rnd() - .5) * 32, py = sy[1] + (rnd() - .5) * 32;
    const pw = sy[2] + (rnd() - .5) * 16, ph = sy[3] + (rnd() - .5) * 16;
    const rot = sy[4] + (rnd() - .5) * .12;
    g.save(); g.translate(px + pw / 2, py + ph / 2); g.rotate(rot);
    g.fillStyle = 'rgba(14,8,4,.36)'; g.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph);
    g.fillStyle = yamaTonlar[i % yamaTonlar.length];
    g.globalAlpha = .86 + f * .12;
    g.fillRect(-pw / 2, -ph / 2, pw, ph);
    // Kaba çuval dokusu çizgileri
    g.strokeStyle = 'rgba(35,22,10,.30)'; g.lineWidth = 1.6;
    for (let xx = -pw / 2 + 6; xx < pw / 2; xx += 7) { g.beginPath(); g.moveTo(xx, -ph / 2); g.lineTo(xx, ph / 2); g.stroke(); }
    for (let yy = -ph / 2 + 6; yy < ph / 2; yy += 7) { g.beginPath(); g.moveTo(-pw / 2, yy); g.lineTo(pw / 2, yy); g.stroke(); }
    // Koyu kalın yama dikişleri (çapraz iplikler)
    g.globalAlpha = .94; g.strokeStyle = '#241509'; g.lineWidth = 3; g.strokeRect(-pw / 2, -ph / 2, pw, ph);
    g.lineWidth = 2.4;
    for (let xx = -pw / 2 + 8; xx < pw / 2 - 4; xx += 11) {
      g.beginPath(); g.moveTo(xx, -ph / 2 - 5); g.lineTo(xx, -ph / 2 + 5); g.moveTo(xx, ph / 2 - 5); g.lineTo(xx, ph / 2 + 5); g.stroke();
    }
    for (let yy = -ph / 2 + 8; yy < ph / 2 - 4; yy += 11) {
      g.beginPath(); g.moveTo(-pw / 2 - 5, yy); g.lineTo(-pw / 2 + 5, yy); g.moveTo(pw / 2 - 5, yy); g.lineTo(pw / 2 + 5, yy); g.stroke();
    }
    g.restore();
  }

  // %35+ hafif kir, %55+ barut isi bulutları, %80+ yoğun siyah yanık izleri!
  if (f >= .35) {
    const isSayi = f < .55 ? 3 : f < .80 ? 7 : 12;
    for (let i = 0; i < isSayi; i++) {
      const ix = 40 + rnd() * 432, iy = 40 + rnd() * 432, ir = 40 + rnd() * (f >= .80 ? 96 : 68);
      const gr = g.createRadialGradient(ix, iy, 6, ix, iy, ir);
      const op = f < .55 ? .24 : f < .80 ? .48 : .74;
      gr.addColorStop(0, `rgba(18,12,8,${op})`); gr.addColorStop(1, 'rgba(18,12,8,0)');
      g.fillStyle = gr; g.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
    }
  }

  // %55–80: alt kenarda hafif tırtıklanma · %80–100: GERÇEK şeffaf gülle delikleri ve derin alt kenar yırtıkları!
  if (f >= .55) {
    if (f >= .78) {
      const delik = Math.floor(4 + (f - .78) * 28);
      for (let i = 0; i < delik; i++) {
        const dx = 72 + rnd() * 368, dy = 96 + rnd() * 320, dr = 11 + rnd() * 17;
        g.save();
        // Gülle deliği etrafı kara yanık halka
        const yg = g.createRadialGradient(dx, dy, dr * .8, dx, dy, dr + 20);
        yg.addColorStop(0, 'rgba(18,10,5,.92)'); yg.addColorStop(1, 'rgba(18,10,5,0)');
        g.fillStyle = yg; g.beginPath(); g.arc(dx, dy, dr + 20, 0, 6.283); g.fill();
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        g.beginPath(); g.arc(dx, dy, dr, 0, 6.283); g.fill();
        g.restore();
      }
    }
    const yirtik = f >= .80 ? 11 : 4;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    for (let i = 0; i < yirtik; i++) {
      const yx = 24 + rnd() * 464, yw = (f >= .80 ? 22 : 14) + rnd() * 32, yh = (f >= .80 ? 32 : 12) + rnd() * (f >= .80 ? 56 : 18);
      g.beginPath(); g.moveTo(yx - yw / 2, 512); g.lineTo(yx, 512 - yh); g.lineTo(yx + yw / 2, 512); g.closePath(); g.fill();
    }
    g.restore();
  }

  // Kenar halatı / %0–10'da çift altın dikişli parlak kraliyet şeridi (özel sanat eserlerinde kendi altın çerçevesi korunur!)
  if (!ozelHazir) {
    if (f < .10) {
      g.strokeStyle = '#f5d26b'; g.lineWidth = 9; g.strokeRect(5, 5, 502, 502);
      g.setLineDash([10, 6]); g.strokeStyle = 'rgba(255,248,200,.95)'; g.lineWidth = 3; g.strokeRect(18, 18, 476, 476);
      g.setLineDash([]);
    } else {
      g.fillStyle = 'rgba(54,38,22,.65)';
      g.fillRect(0, 0, 512, 9); g.fillRect(0, 0, 7, 512); g.fillRect(505, 0, 7, 512);
      if (f < .78) g.fillRect(0, 503, 512, 9);
    }
  }
}

function floatYelkenDokusu(esya) {
  return doku(512, 512, g => cizFloatYelkenTuval(g, esya));
}

export function floatYelkenOnizlemeURL(esya) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d'); g.scale(.5, .5);
  cizFloatYelkenTuval(g, esya);
  return cv.toDataURL('image/png');
}

// Envanterden seçilen/sürüklenen yelkeni ana geminin tüm yelkenlerine uygular.
export function yelkenFloatUygula(esya) {
  const f = esya.float ?? 0, renk = floatRenk(esya.temelRenk, f);
  const d = floatYelkenDokusu(esya);
  if (M.yelken.map) M.yelken.map.dispose();
  M.yelken.map = M.yelken.emissiveMap = d;
  // %0–10 parlak ipek ışıltısı → %45+ tamamen mat, ışıltısız sönük çuval bezi
  const parlaklik = f < .10 ? .36 : f < .28 ? .14 : f < .45 ? .04 : 0;
  M.yelken.roughness = f < .10 ? .30 : Math.min(1, .84 + f * .16);
  M.yelken.metalness = f < .10 ? .24 : 0;
  M.yelken.emissive.set(0xffffff);
  M.yelken.emissiveIntensity = parlaklik;
  M.yelken.needsUpdate = true;
  // Ön flok & arka randa yelkenleri de aynı yıpranmış tona ve matlığa düşer (asla cırtlak parlamaz!)
  M.yelkenDuz.color.set(renk);
  M.yelkenDuz.emissive.set(f < .20 ? renk : '#000000');
  M.yelkenDuz.emissiveIntensity = f < .10 ? .22 : f < .20 ? .08 : 0;
  M.yelkenDuz.roughness = M.yelken.roughness;
  M.yelkenDuz.needsUpdate = true;
}

const SABIT = {
  altin: new THREE.MeshStandardMaterial({ color: 0xe0a920, roughness: .35, metalness: .55 }),
  siyah: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .55 }),
  guverte: new THREE.MeshStandardMaterial({ map: guverteDokusu('#463222'), roughness: .9 }),
  kahve: new THREE.MeshStandardMaterial({ color: 0x352417, roughness: .8 })
};
function sabitle(e, yelkenMat, kaplamaMat) {
  e.traverse(o => {
    if (o.material === M.yelken || o.material === M.yelkenDuz) { if (o.material === M.yelken) o.geometry = o.geometry.clone(); o.material = yelkenMat; }
    else if (o.material === M.altin) o.material = SABIT.altin;
    else if (o.material === M.siyah) o.material = SABIT.siyah;
    else if (o.material === M.kahve) o.material = SABIT.kahve;
    else if (Array.isArray(o.material)) o.material = [kaplamaMat, kaplamaMat, SABIT.guverte, M.koyu, kaplamaMat, kaplamaMat];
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

// 4-noktalı hidrostatik su fiziği: gemi dalgaların içinde ataletle yüzüp süzülür, dönüşte hıza göre yan yatar, top ateşinde geri teper.
export function gemiPoz(mesh, s, t, oyuncu, dt = 1 / 60) {
  const c = Math.cos(s.h), sn = Math.sin(s.h);
  const olcek = s.tip === 'boss' ? 1.48 : s.tip === 'buyuk' ? 1.24 : s.tip === 'tuccar' ? .86 : (s.gemiOlcek || 1);
  const L = 7.4 * olcek, W = 2.9 * olcek;
  // Merkez + Pruva / Kıç + İskele / Sancak gerçek dalga örneklemesi
  const h0 = dalga(s.x, s.z, t);
  const hf = dalga(s.x + c * L, s.z - sn * L, t);
  const hb = dalga(s.x - c * L, s.z + sn * L, t);
  const hs1 = dalga(s.x + sn * W, s.z + c * W, t);
  const hs2 = dalga(s.x - sn * W, s.z - c * W, t);
  const sk = s.hp > 0 ? 0 : s.dead;

  // 1-C Top ateşi geri tepme (recoil) yay-sönüm fiziği: Q/E yan yatma, W pruva geri tepmesi
  const step = Math.min(.05, dt || 1 / 60);
  if (s.recoilRoll || s.recoilRollV) {
    s.recoilRollV += (-s.recoilRoll * 28 - s.recoilRollV * 5.2) * step;
    s.recoilRoll += s.recoilRollV * step;
    if (Math.abs(s.recoilRoll) < .0008 && Math.abs(s.recoilRollV) < .002) { s.recoilRoll = 0; s.recoilRollV = 0; }
  }
  if (s.recoilPitch || s.recoilPitchV) {
    s.recoilPitchV += (-s.recoilPitch * 24 - s.recoilPitchV * 5.0) * step;
    s.recoilPitch += s.recoilPitchV * step;
    if (Math.abs(s.recoilPitch) < .0008 && Math.abs(s.recoilPitchV) < .002) { s.recoilPitch = 0; s.recoilPitchV = 0; }
  }

  // Ağırlıklı kaldırma yüksekliği + yumuşak su ataleti (heave damping) — gemi suya gömülü ve organik süzülür!
  const hizOran = Math.min(1.25, (s.v || 0) / 15);
  const hOrt = h0 * .44 + (hf + hb) * .18 + (hs1 + hs2) * .10;
  const dalgaNefes = Math.sin(t * (1.85 + hizOran * .55) + (s.ph || 0)) * (.15 + hizOran * .07);
  const suCekimi = .78 * olcek + hizOran * .18;
  const hedefY = hOrt * .86 - suCekimi + dalgaNefes;
  if (s.suY === undefined || Number.isNaN(s.suY)) s.suY = hedefY;
  else s.suY += (hedefY - s.suY) * Math.min(1, step * 6.2);

  // Dalga eğimine yumuşak pitch (baş-kıç vurma) + hızlanınca hafif burun kalkışı
  const hizPruva = hizOran * .048 + Math.sin(t * 2.4 + (s.ph || 0)) * (.016 + hizOran * .014);
  const hedefPitch = Math.atan((hf - hb) / (L * 2)) * 1.18 + hizPruva;
  if (s.pitch === undefined || Number.isNaN(s.pitch)) s.pitch = hedefPitch;
  else s.pitch += (hedefPitch - s.pitch) * Math.min(1, step * 5.4);

  // Gerçek yan dalga yalpalaması + dönüşte kontrollü, gerçekçi yan yatış (asla aşırı devrilmez!)
  const dalgaRoll = -Math.atan((hs1 - hs2) / (W * 2)) * .48;
  const hamDonus = oyuncu ? (s.turn || 0) * (.052 + hizOran * .038) : .032 * Math.sin(t * 1.35 + (s.ph || 0));
  const donusYatis = Math.max(-.13, Math.min(.13, hamDonus));
  const hedefRoll = Math.max(-.19, Math.min(.19, dalgaRoll + donusYatis));
  if (s.roll === undefined || Number.isNaN(s.roll)) s.roll = hedefRoll;
  else s.roll += (hedefRoll - s.roll) * Math.min(1, step * (oyuncu ? 4.6 : 4.2));

  mesh.position.set(s.x, s.suY - sk * 1.4, s.z);
  mesh.rotation.y = s.h;
  mesh.rotation.z = s.pitch + sk * .065 + (s.recoilPitch || 0);
  mesh.rotation.x = s.roll + (s.recoilRoll || 0) + Math.min(.55, sk * .18);
  mesh.visible = sk < 5;
  return hOrt;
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
