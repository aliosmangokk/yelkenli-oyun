import * as THREE from 'three';
import { dalga } from '../../../shared/sim.js';
import { yumusakDoku, doku } from './doku.js';
import { guverteY } from './gemi.js';

// Parçacıklar (duman, alev, su), köpük izi, can çubukları ve kalkan balonları.
const SICAK = new Set([0xffb347, 0xff6a2a, 0xffd27a, 0x7fe8ff]);
const tmp = new THREE.Vector3();

// ---- patlama dokuları (bir kez çizilir) ----
// Ateş topu: üst üste binen karnabahar kümeleri; beyaz-sarı çekirdek, turuncu gövde, kahve is lekeleri.
const atesDoku = tohum => doku(128, 128, g => {
  let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 11; i++) {
    const a = r() * 6.283, d = r() * 30, x = 64 + Math.cos(a) * d, y = 66 + Math.sin(a) * d * .85, rad = 20 + r() * 20;
    const gr = g.createRadialGradient(x - rad * .25, y - rad * .3, rad * .1, x, y, rad);
    gr.addColorStop(0, 'rgba(255,253,235,1)'); gr.addColorStop(.35, 'rgba(255,214,110,1)'); gr.addColorStop(.7, 'rgba(240,130,40,.95)'); gr.addColorStop(1, 'rgba(160,60,20,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill();
  }
  for (let i = 0; i < 5; i++) { const x = 30 + r() * 68, y = 30 + r() * 68, rad = 6 + r() * 12, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(90,45,15,.55)'); gr.addColorStop(1, 'rgba(90,45,15,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
});
const ATES = [atesDoku(11), atesDoku(37), atesDoku(91)];
// Duman: koyu, kabarık, yumuşak kenarlı bulut.
const DUMAN = doku(128, 128, g => { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = Math.random() * 28, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, rad = 18 + Math.random() * 22, gr = g.createRadialGradient(x, y - rad * .2, 0, x, y, rad); gr.addColorStop(0, 'rgba(245,245,245,.75)'); gr.addColorStop(.6, 'rgba(200,200,200,.45)'); gr.addColorStop(1, 'rgba(160,160,160,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); } });
// Tahta kıymığı: uzun, kırık uçlu kalas parçası.
const KIYMIK = doku(64, 16, g => { g.fillStyle = '#7a5230'; g.beginPath(); g.moveTo(2, 5); g.lineTo(58, 3); g.lineTo(63, 8); g.lineTo(56, 13); g.lineTo(4, 12); g.lineTo(0, 9); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(4, 8, 52, 1.5); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(4, 4.5, 50, 1.2); });

export function efektlerKur(S) {
  // Parçacık havuzu: sabit sayıda sprite önceden yaratılır ve yeniden kullanılır (her efekt için yeni nesne/malzeme yok).
  const HAVUZ = 700, pts = []; let pi = 0;
  for (let i = 0; i < HAVUZ; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: yumusakDoku, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 4; S.add(m); pts.push({ m, l: 0 }); }
  // x,y,z konum · vx,vy,vz hız · c renk · s boy · L ömür · g yerçekimi · gr büyüme · add ışıltılı karışım
  function puf(x, y, z, vx, vy, vz, c, s, L, g, gr, add) {
    const ad = add || SICAK.has(c), P = pts[pi++ % HAVUZ], mt = P.m.material;
    mt.color.set(c); mt.blending = ad ? THREE.AdditiveBlending : THREE.NormalBlending; mt.opacity = .9; mt.depthTest = true;
    P.m.position.set(x, y, z); P.m.scale.setScalar(s * 2); P.m.visible = true;
    mt.map = yumusakDoku; mt.rotation = 0; P.m.scale.y = s * 2;
    Object.assign(P, { vx, vy, vz, s: s * 2, l: L, L, g, gr, o: ad ? 1 : .85, s2: 0, c2: null, vr: 0, egri: 0, oran: 1 });
  }
  // Gelişmiş parçacık: doku, renk geçişi (c→c2), hızlı kabarıp yavaş büyüme (s→s2), dönüş (vr), "tut sonra sön" saydamlık (egri=1).
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  function puf2({ x, y, z, vx = 0, vy = 0, vz = 0, tex = yumusakDoku, c = 0xffffff, c2: cc2 = null, s = 1, s2 = 0, L = 1, g = 0, add = false, rot = 0, vr = 0, o = 1, egri = 1, oran = 1, ust = false }) {
    const P = pts[pi++ % HAVUZ], mt = P.m.material; mt.depthTest = !ust; // ust: gemi/yelken arkasında kalmasın
    mt.map = tex; mt.color.set(c); mt.rotation = rot; mt.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; mt.opacity = o;
    P.m.position.set(x, y, z); P.m.scale.set(s * oran, s, 1); P.m.visible = true;
    Object.assign(P, { vx, vy, vz, s, s2, l: L, L, g, gr: 0, o, c1: c, c2: cc2, vr, egri, oran });
  }
  const FG = new THREE.PlaneGeometry(1, 1); FG.rotateX(-Math.PI / 2); const kopuk = []; let ki = 0;
  for (let i = 0; i < 320; i++) { const m = new THREE.Mesh(FG, new THREE.MeshBasicMaterial({ map: yumusakDoku, transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; S.add(m); kopuk.push({ m, l: 0, L: 1, vx: 0, vz: 0, s: 1, o: .45, b: 1.6 }); }
  function iz(x, z, vx, vz, s, L, o = .45, b = 1.6) { const f = kopuk[ki++ % kopuk.length]; f.m.position.set(x, 0, z); Object.assign(f, { vx, vz, s, l: L, L, o, b }); f.m.visible = true; }

  const R = Math.random;
  const zamanli = [], yazilar = [], parlayan = [];
  // İsabet parlaması: geminin ağlarının üstüne aynı şekilde, eklemeli beyaz bir katman (ilk isabette bir kez kurulur).
  function parla(grup, sure = .12) {
    let P = grup.userData.parlama;
    if (!P) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      mat.visible = false; const ekle = [];
      grup.traverse(o => { if (o.isMesh && !o.userData.parlamaKatmani) ekle.push(o); });
      ekle.forEach(o => { const m = new THREE.Mesh(o.geometry, mat); m.userData.parlamaKatmani = true; m.renderOrder = 5; o.add(m); });
      P = grup.userData.parlama = { mat, l: 0, L: sure };
    }
    P.l = P.L = sure; if (!parlayan.includes(P)) parlayan.push(P);
  }
  // KRİTİK yazısı: altın ışın patlaması, parlayan degrade harfler, altında hasar; "pat" diye büyüyüp oturur, sonra süzülüp söner.
  function kritikYazi(hasar, x, y, z) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), cx = 512, cy = 220;
    for (let i = 0; i < 18; i++) { // ışın patlaması
      const a = i / 18 * 6.283 + .08, a1 = a - .07, a2 = a + .07, r = i % 2 ? 330 : 250;
      const gr = g.createRadialGradient(cx, cy, 20, cx, cy, r); gr.addColorStop(0, 'rgba(255,240,170,.7)'); gr.addColorStop(1, 'rgba(255,170,40,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r * .62); g.lineTo(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r * .62); g.closePath(); g.fill();
    }
    const hale = g.createRadialGradient(cx, cy, 0, cx, cy, 230); hale.addColorStop(0, 'rgba(255,220,120,.55)'); hale.addColorStop(1, 'rgba(255,140,0,0)'); g.fillStyle = hale; g.fillRect(0, 0, 1024, 512);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const yaz = (metin, yy, boy, ust, orta, alt) => {
      g.font = `900 ${boy}px "Arial Black", Impact, sans-serif`;
      g.shadowColor = 'rgba(255,120,0,.95)'; g.shadowBlur = 34; g.lineWidth = boy * .2; g.strokeStyle = '#3a1000'; g.strokeText(metin, cx, yy);
      g.shadowBlur = 0; const gr = g.createLinearGradient(0, yy - boy / 2, 0, yy + boy / 2); gr.addColorStop(0, ust); gr.addColorStop(.5, orta); gr.addColorStop(1, alt);
      g.fillStyle = gr; g.fillText(metin, cx, yy); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.strokeText(metin, cx, yy - 2);
    };
    yaz('KRİTİK!', cy, 150, '#fffbe0', '#ffd23f', '#ff6a00');
    yaz('-' + hasar, cy + 165, 104, '#ffffff', '#ffe0d0', '#ff4a3a');
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.position.set(x, y, z); m.renderOrder = 13; m.scale.set(1, .5, 1); S.add(m); yazilar.push({ m, l: 1.7, L: 1.7, pop: true, w: 44 });
  }
  // Havada yükselip sönen yazı (ör. KRİTİK ATIŞ).
  function yazi(metin, x, y, z, renk, boy = 1) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.font = '900 64px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(30,10,0,.85)'; g.strokeText(metin, 256, 64); g.fillStyle = renk; g.fillText(metin, 256, 64);
    const t = new THREE.CanvasTexture(c), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
    m.scale.set(26 * boy, 6.5 * boy, 1); m.position.set(x, y, z); m.renderOrder = 12; S.add(m); yazilar.push({ m, l: 1.8, L: 1.8 });
  }
  const e = {
    yazi, kritikYazi, parla,
    puf, iz,
    // Güllenin arkasında sinematik duman + kıvılcım izi; W (ağır salvo) alevli kor izi bırakır!
    gulleIzi(ax, ay, az, bx, by, bz, dusman, agir = false) {
      const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.min(10, Math.round(L / .75)));
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k;
        if (agir) {
          puf2({ x, y, z, vy: .5, tex: ATES[(R() * 3) | 0], c: 0xffd27a, c2: 0xd94816, s: .78, s2: 1.5, L: .36 + R() * .1, o: .92, add: true, egri: 0 });
          if (R() < .45) puf2({ x, y, z, vx: (R() - .5) * 2.5, vy: 1 + R() * 2, vz: (R() - .5) * 2.5, c: 0xffa838, s: .24, L: .42, g: .6, add: true, egri: 0 });
        } else {
          puf2({ x, y, z, vy: .45, c: dusman ? 0xf5c8b4 : 0xf4ece0, c2: 0x8a8680, s: .44, s2: 1.15, L: .46 + R() * .12, o: .78, egri: 0 });
          if (R() < .22) puf2({ x, y, z, vx: (R() - .5) * 1.6, vy: .6 + R(), vz: (R() - .5) * 1.6, c: dusman ? 0xff7a4a : 0xffcf70, s: .2, L: .26, g: .5, add: true, egri: 0 });
        }
      }
    },
    // Düşmanın ateşten önceki fitil parlaması: bordadaki top ağızlarında kabaran turuncu kıvılcımlar (k: 0→1 ilerleme).
    fitil(px, py, pz, k) {
      puf2({ x: px + (R() - .5) * .4, y: py + R() * .3, z: pz + (R() - .5) * .4, c: k > .65 ? 0xfff4c0 : 0xffa53a, s: .7 + k * 1.3, L: .09 + R() * .05, add: true, egri: 0, ust: true });
      if (R() < .6) puf2({ x: px, y: py + .3, z: pz, vx: (R() - .5) * 3, vy: 2.5 + R() * 3, vz: (R() - .5) * 3, c: 0xffd27a, s: .18 + R() * .12, L: .35, g: .5, add: true, egri: 0, ust: true });
      if (R() < .2) puf2({ x: px, y: py + .5, z: pz, vy: 1.2, tex: DUMAN, c: 0xcfcac2, s: .6, s2: 1.6, L: .6, o: .45 });
    },
    namlu(o, dx, dz, agir = false) {
      const m = agir ? 1.45 : 1;
      // 1) Göz kamaştıran sıcak beyaz-turuncu namlu patlaması (Bloom ile sinematik parlar)
      puf2({ x: o.x + dx * 2.0, y: o.y + .2, z: o.z + dz * 2.0, vx: dx * 3, vz: dz * 3, tex: yumusakDoku, c: 0xfff8dc, s: 2.2 * m, s2: 5.2 * m, L: .14, add: true, egri: 0, ust: true });
      puf2({ x: o.x + dx * 2.1, y: o.y + .2, z: o.z + dz * 2.1, vx: dx * 4.8, vz: dz * 4.8, tex: ATES[(R() * 3) | 0], c: 0xffdc88, c2: 0xc84214, s: 2.4 * m, s2: 4.8 * m, L: .28, add: true, rot: R() * 6.28, egri: 0, ust: true });
      // 2) Koni şeklinde fışkıran kızgın kor kıvılcımları
      const ks = agir ? 12 : 7;
      for (let i = 0; i < ks; i++) {
        const sp = (8 + R() * 12) * m;
        puf2({ x: o.x + dx * 1.8, y: o.y + .2, z: o.z + dz * 1.8, vx: dx * sp + (R() - .5) * 6, vy: 1.5 + R() * 4.5, vz: dz * sp + (R() - .5) * 6, c: i % 2 ? 0xffe48a : 0xff7b28, s: (.22 + R() * .16) * m, L: .45 + R() * .3, g: .9, add: true, egri: 0, ust: true });
      }
      // 3) Ağır, yana doğru açılan barut dumanı bulutu
      for (let i = 0; i < (agir ? 9 : 6); i++) {
        puf2({ x: o.x + dx * (1.2 + R() * 1.8), y: o.y + R() * .4, z: o.z + dz * (1.2 + R() * 1.8), vx: dx * (2.4 + R() * 3.8) + (R() - .5) * 2.2, vy: .8 + R() * 1.4, vz: dz * (2.4 + R() * 3.8) + (R() - .5) * 2.2, tex: DUMAN, c: 0xd8cfc2, c2: 0x3b3733, s: (1.5 + R() * .8) * m, s2: (4.8 + R() * 2.0) * m, L: 1.9 + R() * .7, o: .82, rot: R() * 6.28, vr: (R() - .5) * .7 });
      }
    },
    // Sinematik heyecanlı isabet patlaması: parlak şok parlaması, güçlü alev topu, kıvılcım sağanağı, dönen tahta kıymıkları, şok halkası ve kara duman.
    patlama(p, t, b = 1.65) {
      const y = dalga(p.x, p.z, t) + 2.2;
      puf2({ x: p.x, y: y + .6, z: p.z, tex: yumusakDoku, c: 0xfff8de, s: 3.8 * b, s2: 8.8 * b, L: .19, add: true, egri: 0, ust: true });
      const n = 5 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, d = (.6 + R() * 1.7) * b;
        puf2({ x: p.x + Math.cos(a) * d, y: y + R() * 1.6 * b, z: p.z + Math.sin(a) * d, vx: Math.cos(a) * 2.2, vy: 1.5 + R() * 1.4, vz: Math.sin(a) * 2.2,
          tex: ATES[(R() * 3) | 0], c: 0xffffff, c2: 0x6e2e12, s: (2.8 + R()) * b, s2: (6.2 + R() * 2.2) * b, L: 1.05 + R() * .4, rot: R() * 6.28, vr: (R() - .5) * .9 });
      }
      for (let i = 0; i < 3; i++) puf2({ x: p.x + (R() - .5) * b, y: y + .9, z: p.z + (R() - .5) * b, tex: ATES[(R() * 3) | 0], c: 0xffdf8c, s: 2.5 * b, s2: 5.4 * b, L: .42, add: true, rot: R() * 6.28, ust: true });
      for (let i = 0; i < 5; i++) puf2({ x: p.x + (R() - .5) * 2 * b, y: y + 1.1, z: p.z + (R() - .5) * 2 * b, vx: (R() - .5) * 1.8, vy: 2.8 + R() * 2.2, vz: (R() - .5) * 1.8,
        tex: DUMAN, c: 0x6e5e4e, c2: 0x24201c, s: 2.7 * b, s2: (7.8 + R() * 2.5) * b, L: 2.5 + R() * .8, o: .84, rot: R() * 6.28, vr: (R() - .5) * .45 });
      for (let i = 0; i < 18; i++) {
        const a = R() * 6.283, sp = (6 + R() * 11) * Math.sqrt(b);
        puf2({ x: p.x, y: y + .8, z: p.z, vx: Math.cos(a) * sp, vy: 8 + R() * 10, vz: Math.sin(a) * sp, tex: KIYMIK, c: 0xffffff, s: (.24 + R() * .3) * b, oran: 4.6,
          L: 1.1 + R() * .5, g: 1.15, rot: R() * 6.28, vr: (R() - .5) * 20, egri: 1 });
      }
      // Kor kıvılcım sağanağı + suya yayılan şok dalgası
      for (let i = 0; i < 14; i++) {
        const a = R() * 6.283, sp = (7 + R() * 12) * Math.sqrt(b);
        puf2({ x: p.x, y: y + 1, z: p.z, vx: Math.cos(a) * sp, vy: 6 + R() * 10, vz: Math.sin(a) * sp, c: i % 2 ? 0xffe48a : 0xff7824, s: .34 * Math.sqrt(b), L: .65 + R() * .45, g: .95, add: true, egri: 0, ust: true });
      }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * 1.5, p.z + Math.sin(a) * 1.5, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 1.8, .9, .45, 1.8); }
    },
    // Kritik atış: beyaz-mavi şok dalgası, büyük ateş topu, havaya fırlayan kıvılcımlar.
    kritik(p, t) {
      const y = dalga(p.x, p.z, t) + 2.5;
      for (let i = 0; i < 3; i++) puf(p.x, y + 1, p.z, 0, .5, 0, i ? 0xbfe8ff : 0xffffff, 3 + i * 1.5, .35 + i * .12, 0, 4, true);
      for (let i = 0; i < 18; i++) { const a = R() * 6.283, sp = 6 + R() * 8; puf(p.x, y, p.z, Math.cos(a) * sp, 3 + R() * 6, Math.sin(a) * sp, i % 2 ? 0xffd27a : 0xfff0a0, .45 + R() * .3, .7, .6, -.3, true); }
      e.patlama(p, t, 2.1);
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; iz(p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, Math.cos(a) * 9, Math.sin(a) * 9, 2.2, 1.2, .6, 2); }
    },
    // Gemi batarken: gövde boyunca art arda patlamalar ve büyük duman.
    gemiPatlamasi(mesh, t) {
      [[0, -3], [.35, 4], [.7, -6], [1.05, 1], [1.5, 6]].forEach(([gec, x]) => zamanli.push({ k: gec, f: tt => {
        const w = mesh.localToWorld(tmp.set(x, guverteY(x) + .5, (R() - .5) * 2));
        e.patlama({ x: w.x, y: w.y, z: w.z }, tt, 1.9 + R() * .5);
      } }));
    },
    kalkanKivilcim(p, t) { const y = dalga(p.x, p.z, t) + 3; for (let i = 0; i < 10; i++) { const a = R() * 6.283; puf(p.x, y, p.z, Math.cos(a) * 5, 2 + R() * 3, Math.sin(a) * 5, 0x7fe8ff, .5 + R() * .4, .45, 0, 1); } },
    sicrama(p) {
      for (let i = 0; i < 7; i++) puf(p.x + (R() - .5) * .6, p.y + .3, p.z + (R() - .5) * .6, (R() - .5) * .6, 9 + R() * 7, (R() - .5) * .6, 0xffffff, .55 + R() * .3, 1.1, .75, 1.3);
      for (let i = 0; i < 10; i++) { const a = R() * 6.283, sp = 1.5 + R() * 3; puf(p.x, p.y + .3, p.z, Math.cos(a) * sp, 4 + R() * 5, Math.sin(a) * sp, 0xeefcff, .3 + R() * .2, 1, 1, .2); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; iz(p.x + Math.cos(a) * .8, p.z + Math.sin(a) * .8, Math.cos(a) * 4.5, Math.sin(a) * 4.5, 1.8, 1.8); }
    },
    // Hasarlı gemide güverte alevi ve duman (can < 60).
    yangin(mesh, hp, dt) {
      if (hp >= 60) return; const k = hp <= 0 ? 3 : hp < 30 ? 2 : 1; // hp<=0: batarken yoğun yangın
      if (R() < dt * 16 * k) { const rx = (R() - .5) * 10, rz = (R() - .5) * 2.5, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + .5, rz)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5) * .6, vy: 2.5 + R() * 2.5, vz: (R() - .5) * .6, tex: ATES[(R() * 3) | 0], c: 0xffffff, c2: 0xa04a1a, s: .9 + R() * .5, s2: .4, L: .6, rot: R() * 6.28, vr: (R() - .5) * 2 }); }
      if (R() < dt * 5 * k) { const rx = (R() - .5) * 10, w = mesh.localToWorld(tmp.set(rx, guverteY(rx) + 1.5, 0)); puf2({ x: w.x, y: w.y, z: w.z, vx: (R() - .5), vy: 3 + R() * 2, vz: (R() - .5), tex: DUMAN, c: k > 1 ? 0x3a3430 : 0x7a7068, c2: 0x222020, s: 1.4 + R() * .6, s2: 4.5 + R() * 1.5, L: 2.4, o: .75, rot: R() * 6.28, vr: (R() - .5) * .5 }); }
    },
    guncelle(dt, t) {
      for (let i = parlayan.length - 1; i >= 0; i--) { const P = parlayan[i]; P.l -= dt; const o = Math.max(0, P.l / P.L) * .85; P.mat.opacity = o; P.mat.visible = o > 0; if (P.l <= 0) parlayan.splice(i, 1); }
      for (let i = zamanli.length - 1; i >= 0; i--) { const z = zamanli[i]; z.k -= dt; if (z.k <= 0) { z.f(t); zamanli.splice(i, 1); } }
      for (let i = yazilar.length - 1; i >= 0; i--) {
        const Y = yazilar[i]; Y.l -= dt; if (Y.l <= 0) { S.remove(Y.m); Y.m.material.map.dispose(); Y.m.material.dispose(); yazilar.splice(i, 1); continue; }
        const k = Y.l / Y.L;
        if (Y.pop) { // pat diye büyü (0.12 sn), otur, hafif titre, sonra yüksel ve sön
          const t = Y.L - Y.l, b = t < .12 ? .3 + 1.15 * (t / .12) : t < .26 ? 1.45 - .45 * ((t - .12) / .14) : 1 + (t - .26) * .06;
          Y.m.scale.set(Y.w * b, Y.w * .5 * b, 1); Y.m.material.rotation = t < .4 ? Math.sin(t * 60) * .03 * (1 - t / .4) : 0;
          if (t > .7) Y.m.position.y += dt * 5; Y.m.material.opacity = Math.min(1, k * 3);
        } else { Y.m.position.y += dt * 6; Y.m.material.opacity = Math.min(1, k * 2.5); const b = 1 + (1 - k) * .25; Y.m.scale.set(26 * b, 6.5 * b, 1); }
      }
      for (let i = 0; i < HAVUZ; i++) {
        const P = pts[i]; if (P.l <= 0) continue; P.l -= dt;
        if (P.l <= 0) { P.m.visible = false; continue; }
        const k = P.l / P.L; P.vy -= P.g * 14 * dt; P.m.position.x += P.vx * dt; P.m.position.y += P.vy * dt; P.m.position.z += P.vz * dt; P.vx *= .97; P.vz *= .97;
        const sc = P.s2 ? P.s + (P.s2 - P.s) * (1 - k * k * k) : Math.max(.01, P.s * (1 + (1 - k) * P.gr));
        P.m.scale.set(sc * P.oran, sc, 1); const mt = P.m.material;
        mt.opacity = P.o * (P.egri ? Math.min(1, k * 2.2) : k);
        if (P.vr) mt.rotation += P.vr * dt;
        if (P.c2 !== null) { c1.set(P.c1); c2.set(P.c2); mt.color.copy(c1).lerp(c2, Math.min(1, Math.max(0, (1 - k) - .3) * 1.9)); } // önce sıcak beyaz-sarı, sonra kahve is
      }
      kopuk.forEach(f => {
        if (!f.m.visible) return; f.l -= dt; if (f.l <= 0) { f.m.visible = false; return; }
        const k = f.l / f.L; f.m.position.x += f.vx * dt; f.m.position.z += f.vz * dt; f.m.position.y = dalga(f.m.position.x, f.m.position.z, t) + .28;
        f.m.scale.setScalar(f.s * (1 + (1 - k) * f.b)); f.m.material.opacity = f.o * k;
      });
    }
  };
  return e;
}

// İnce, koyu demir ve antik pirinç çerçeveli olgun savaş can çubuğu.
export function canCubugu(S, iyiRenk) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 24;
  const t = new THREE.CanvasTexture(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, fog: false })); s.scale.set(11.5, 1.08, 1); s.renderOrder = 10; S.add(s);
  let son = -1;
  const ciz = v => {
    const k = Math.max(0, Math.min(1, v));
    if (Math.abs(k - son) < .004) return; son = k;
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 24);
    // Dış koyu demir + ince antik pirinç kenar
    g.fillStyle = 'rgba(10,12,15,.88)'; g.fillRect(0, 2, 256, 20);
    g.strokeStyle = 'rgba(196,158,92,.72)'; g.lineWidth = 2; g.strokeRect(1, 3, 254, 18);
    // Dolgu (olgun degrade — neon parlaklık yok)
    const dolgu = k > .45 ? iyiRenk : k > .22 ? '#b88332' : '#962b22';
    const w = Math.round(246 * k);
    if (w > 0) {
      const gr = g.createLinearGradient(0, 5, 0, 19);
      gr.addColorStop(0, dolgu); gr.addColorStop(1, 'rgba(0,0,0,.45)');
      g.fillStyle = dolgu; g.fillRect(5, 6, w, 12);
      g.fillStyle = 'rgba(255,245,220,.16)'; g.fillRect(5, 6, w, 4);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(5, 14, w, 4);
    }
    // %25 bölme çizgileri
    g.fillStyle = 'rgba(0,0,0,.55)';
    for (let x = 64; x < 250; x += 64) g.fillRect(x, 6, 2, 12);
    t.needsUpdate = true;
  };
  ciz(1); return { s, ciz };
}

// Tarihi deniz savaşı kalkanı: bilim-kurgu cam balonu yerine su üstünde dönen antik pirinç/demir koruma halkası + hafif savunma halesi.
function kalkanHalkaDokusu(renkHex) {
  return doku(512, 512, g => {
    const cx = 256, cy = 256;
    const gr = g.createRadialGradient(cx, cy, 130, cx, cy, 246);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.72, 'rgba(0,0,0,0)');
    gr.addColorStop(.86, renkHex + '55'); gr.addColorStop(.95, renkHex + 'cc'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = renkHex; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 224, 0, 6.283); g.stroke();
    g.globalAlpha = .75; g.lineWidth = 2.5; g.setLineDash([18, 12]); g.beginPath(); g.arc(cx, cy, 206, 0, 6.283); g.stroke();
    g.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.beginPath(); g.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 224, 7, 0, 6.283); g.stroke();
    }
  });
}
const KALKAN_ALTIN = kalkanHalkaDokusu('#e0b96a');
const KALKAN_KIZIL = kalkanHalkaDokusu('#c94d3c');
const kalkanGeo = new THREE.PlaneGeometry(29, 29);

export function kalkanBalonu(S, renk) {
  const kizil = renk === 0xff4a3a || renk === 0xb84032;
  const g = new THREE.Group();
  const halkaMat = new THREE.MeshBasicMaterial({ map: kizil ? KALKAN_KIZIL : KALKAN_ALTIN, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const halka = new THREE.Mesh(kalkanGeo, halkaMat); halka.rotation.x = -Math.PI / 2; g.add(halka);
  // İnce alçak su çizgisi parıltı çemberi (neon küre yok!)
  const kemerMat = new THREE.MeshBasicMaterial({ color: kizil ? 0xc94d3c : 0xe4c278, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const kemer = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.0, 2.2, 48, 1, true), kemerMat);
  kemer.position.y = 1.1; g.add(kemer);
  g.visible = false; g.renderOrder = 6; S.add(g);
  let a = 0, darbe = 0;
  return {
    m: g,
    vur() { darbe = 1; },
    guncelle(s, h0, t, dt) {
      a += ((s.sh > 0 ? 1 : 0) - a) * Math.min(1, dt * 5);
      if (darbe > 0) darbe = Math.max(0, darbe - dt * 3.5);
      g.visible = a > .02;
      if (!g.visible) return;
      g.position.set(s.x, h0 + .85, s.z);
      halka.rotation.z = t * .45;
      const nabiz = .85 + .15 * Math.sin(t * 4);
      halkaMat.opacity = Math.min(1, a * (.78 * nabiz + darbe * .5));
      kemerMat.opacity = Math.min(.55, a * (.18 * nabiz + darbe * .35));
    }
  };
}
