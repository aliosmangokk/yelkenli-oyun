import * as THREE from 'three';
import { ADALAR, LIMAN, RUZGAR, dalga } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { M, tekne } from './gemi.js';
import { GUNES } from './sahne.js';

// Adalar (ağaçlar, kayalar), başlangıç limanı (kasaba, kubbeli bina, rıhtım, iskeleler, kuleli dalgakıranlar),
// deniz feneri, demirli tekneler ve bulutlar.
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 1 }, o));
const kum = mat(0xe6d3a0), cimen = mat(0x4a7a32, { flatShading: true }), cimen2 = mat(0x3f6a2c, { flatShading: true }), kaya = mat(0x5d5a55, { flatShading: true }), dagKaya = mat(0x8a7a66, { flatShading: true });
const palmiye = mat(0x2f6b2a, { flatShading: true }), agac = mat(0x2a5222, { flatShading: true });
const duvar = [0xe4dccb, 0xd6c6a6, 0xcbb994, 0xeee6d6].map(c => mat(c, { roughness: .9 })), cati = [0xb4532a, 0xa0442a, 0x8c3b22, 0xc06535].map(c => mat(c, { roughness: .8, flatShading: true }));
const tahta = mat(0x6b4a2e, { roughness: .9 }), kubbe = mat(0x3f8f86, { roughness: .5, metalness: .2 });
// Taş blok dokusu (duvar, kule, rıhtım) — tekrar sayısı yüzeye göre ayarlanır.
const tasDoku = doku(256, 256, g => { g.fillStyle = '#7d725f'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { const o = (y / 32) % 2 ? 32 : 0; for (let x = -64; x < 256; x += 64) { const c = 150 + Math.random() * 34; g.fillStyle = `rgb(${c},${c - 9},${c - 26})`; g.fillRect(x + o + 2, y + 2, 60, 28); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + o + 2, y + 2, 60, 3); } } });
const tasMat = (rx, ry, koyu) => { const t = tasDoku.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return mat(koyu ? 0xcfc6b8 : 0xffffff, { map: t, roughness: .95 }); };
const tas = tasMat(8, 1), tasKoyu = tasMat(8, .4, true), tasKule = tasMat(5, 2), tasRihtim = tasMat(16, .6, true);
const evDoku = renk => doku(64, 64, g => { g.fillStyle = renk; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * 64, Math.random() * 64, 3, 2);
  [[9, 12], [41, 12]].forEach(([x, y]) => { g.fillStyle = '#efe7d6'; g.fillRect(x - 2, y - 2, 18, 20); g.fillStyle = '#2b3440'; g.fillRect(x, y, 14, 16); g.fillStyle = '#6a4a2a'; g.fillRect(x - 3, y + 16, 20, 3); });
  g.fillStyle = '#5b3a22'; g.fillRect(25, 38, 14, 26); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(25, 38, 14, 3); });
const catiDoku = renk => doku(64, 64, g => { g.fillStyle = renk; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 8) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, 64, 2); for (let x = (y / 8) % 2 * 4; x < 64; x += 8) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, y, 1, 8); } } });
const evMat = ['#e4dccb', '#d6c6a6', '#cbb994', '#eee6d6'].map(c => mat(0xffffff, { map: evDoku(c), roughness: .9 }));
const catiMat = ['#b4532a', '#a0442a', '#8c3b22', '#c06535'].map(c => mat(0xffffff, { map: catiDoku(c), roughness: .8 }));
const fici = mat(0x6e4524, { roughness: .8 }), sandik = mat(0xa07a48, { roughness: .9 }), demirKoyu = mat(0x222428, { roughness: .5, metalness: .5 });
const fenerIsik = new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc860, emissiveIntensity: 1.6 });
const kumas = [0xc23b2a, 0x2f6aa8, 0xe0b03a, 0x3d8a5a].map(c => mat(c, { roughness: .9, side: THREE.DoubleSide }));
const tepeY = (r, d) => .6 + .55 * Math.sqrt(Math.max(0, (r * .78) ** 2 - d * d));
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // sabit tohumlu: her açılışta aynı kasaba

function agacKoy(g, px, pz, y0, k) {
  if (k % 2) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 4.5, 6), M.kahve); tr.position.set(px, y0 + 2, pz); tr.rotation.z = .15; const lf = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.3, 7), palmiye); lf.position.set(px + .33, y0 + 4.4, pz); g.add(tr, lf); }
  else { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 2.4, 6), M.kahve); tr.position.set(px, y0 + 1.1, pz); const cn = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7 + (k % 3) * .4, 0), k % 4 ? agac : palmiye); cn.position.set(px, y0 + 3, pz); cn.scale.y = .85; g.add(tr, cn); }
}

function ev(g, x, z, y0, en, kat, k, don) {
  const h = 1.8 * kat, d = 2 + (k % 2) * .6;
  const w = new THREE.Mesh(new THREE.BoxGeometry(en, h, d), evMat[k % 4]); w.position.set(x, y0 + h / 2, z); w.rotation.y = don;
  const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(en, d) * .55, 1.4, 4), catiMat[k % 4]); r.position.set(x, y0 + h + .7, z); r.rotation.y = don + Math.PI / 4; r.scale.z = d / en;
  g.add(w, r);
}

function kule(S, x, z, yuk) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const gov = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, yuk, 16), tasKule); gov.position.y = yuk / 2 - .6;
  const bant = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .6, 14), tasKoyu); bant.position.y = yuk - .4;
  g.add(gov, bant);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, m = new THREE.Mesh(new THREE.BoxGeometry(.8, .8, .5), tas); m.position.set(Math.cos(a) * 2.35, yuk + .3, Math.sin(a) * 2.35); m.rotation.y = -a; g.add(m); }
  const direk = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 3, 5), M.kahve); direk.position.y = yuk + 1.6;
  const bayrak = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .8), mat(0xc23b2a, { side: THREE.DoubleSide })); bayrak.position.set(.7, yuk + 2.6, 0); g.add(direk, bayrak);
  const disari = Math.atan2(z - (-40), x); // kuleden denize bakan yöne top
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 2, 8), demirKoyu); top.rotation.z = Math.PI / 2; top.rotation.y = -disari; top.position.set(Math.cos(disari) * 1.4, yuk + .35, Math.sin(disari) * 1.4); g.add(top);
  const lamba = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), fenerIsik); lamba.position.set(-1.2, yuk + .9, 0); g.add(lamba);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g);
}

// Dalgakıran: iki nokta arasında mazgallı taş duvar.
function duvarParca(S, [ax, az], [bx, bz]) {
  const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bz - az, bx - ax), g = new THREE.Group();
  g.position.set((ax + bx) / 2, 0, (az + bz) / 2); g.rotation.y = -a;
  const gt = tasMat(L / 3.5, 1), gov = new THREE.Mesh(new THREE.BoxGeometry(L, 2.8, 3.2), gt); gov.position.y = .8; g.add(gov);
  const tab = new THREE.Mesh(new THREE.BoxGeometry(L, .9, 3.8), tasKoyu); tab.position.y = -.5; g.add(tab);
  for (let x = -L / 2 + .8; x < L / 2 - .5; x += 1.8) [-1.35, 1.35].forEach(zz => { const m = new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .5), tas); m.position.set(x, 2.55, zz); g.add(m); });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g);
}

function limanKur(S, g, r) {
  // arkada kayalık tepe
  [[0, -12, 9, 4], [-9, -8, 6, 3], [9, -10, 7, 3.5], [3, -3, 5, 2]].forEach(([x, z, s, y]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), dagKaya); m.position.set(x, tepeY(r, Math.hypot(x, z)) + y, z); m.scale.y = 1.15; m.rotation.set(x, z, 0); g.add(m); });
  // kubbeli yönetim binası
  const sar = new THREE.Group(); sar.position.set(-9, tepeY(r, 9.5), 2);
  const t1 = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.3, 4, 16), duvar[3]); t1.position.y = 2;
  const kb = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), kubbe); kb.position.y = 4;
  const uc = new THREE.Mesh(new THREE.ConeGeometry(.35, 1.4, 8), M.altin); uc.position.y = 7.6; sar.add(t1, kb, uc);
  [[-4, 0], [4, 0]].forEach(([x, z]) => { const mn = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, 6.5, 10), duvar[3]); mn.position.set(x, 3.25, z); const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2, 10), kubbe); c.position.set(x, 7.5, z); sar.add(mn, c); });
  g.add(sar);
  // kasaba: güneye (limana) bakan yamaçta evler
  for (let k = 0; k < 34; k++) {
    const x = -24 + rnd() * 48, z = 4 + rnd() * 21, d = Math.hypot(x, z); if (d > r * .95 || Math.hypot(x + 9, z - 2) < 5.5) continue;
    ev(g, x, z, tepeY(r, d), 2 + rnd() * 1.4, rnd() < .3 ? 2 : 1, k, (rnd() - .5) * .5);
  }
  for (let k = 0; k < 16; k++) { const a = rnd() * Math.PI * 2, d = r * (.5 + rnd() * .55), x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 2 && Math.abs(x) < 26) continue; agacKoy(g, x, z, tepeY(r, d), k); }
  // rıhtım ve iskeleler
  const rh = new THREE.Mesh(new THREE.BoxGeometry(58, 1.6, 6), tasRihtim); rh.position.set(0, .3, r + 3); g.add(rh);
  const ust = r + 3, yY = 1.1; // rıhtım üstü
  for (let x = -25; x <= 25; x += 10) { const d = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, 3, 6), demirKoyu); d.position.set(x, yY + 1.5, ust + 2.5); const l = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), fenerIsik); l.position.set(x, yY + 3.1, ust + 2.5); g.add(d, l); }
  [[-24, -1], [-21.5, .6], [-8, -1.2], [6, .8], [8, -.8], [22, 0], [24.5, 1]].forEach(([x, z], k) => {
    if (k % 2) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 1.2, 10), fici); f.position.set(x, yY + .6, ust + z); g.add(f); const f2 = f.clone(); f2.position.x += 1.2; g.add(f2); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.3), sandik); b.position.set(x, yY + .55, ust + z); b.rotation.y = k; g.add(b); const b2 = b.clone(); b2.position.y += 1.1; b2.scale.setScalar(.8); g.add(b2); }
  });
  // yük vinci
  const vd = new THREE.Mesh(new THREE.BoxGeometry(.6, 7, .6), tahta); vd.position.set(2, yY + 3.5, ust + 1.5); const vk = new THREE.Mesh(new THREE.BoxGeometry(6, .45, .45), tahta); vk.position.set(4.5, yY + 6.6, ust + 1.5); vk.rotation.z = .15;
  const ip = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 4, 4), demirKoyu); ip.position.set(7.2, yY + 5, ust + 1.5); const yuk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), sandik); yuk.position.set(7.2, yY + 2.6, ust + 1.5); g.add(vd, vk, ip, yuk);
  // pazar tezgâhları (rıhtım arkası)
  [-14, -6, 10, 18].forEach((x, k) => { const z = ust - 4.5, masa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, 1.4), sandik); masa.position.set(x, 1.2, z); const tente = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), kumas[k % 4]); tente.position.set(x, 3, z); tente.rotation.x = -1.1; g.add(masa, tente);
    [-1.3, 1.3].forEach(o => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 2.6, 5), tahta); c.position.set(x + o, 2, z - .6); g.add(c); }); });
  // kıyı palmiyeleri
  for (let k = 0; k < 10; k++) { const a = -.15 + (k % 2 ? 1 : -1) * (.95 + k * .06), d = r * .97; agacKoy(g, Math.cos(Math.PI / 2 + a) * d, Math.sin(Math.PI / 2 + a) * d, .6, 1); }
  [-18, 14].forEach(x => {
    const isk = new THREE.Mesh(new THREE.BoxGeometry(3.2, .4, 15), tahta); isk.position.set(x, .95, r + 13); g.add(isk);
    for (let k = 0; k < 5; k++) [-1.5, 1.5].forEach(o => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 2.4, 6), tahta); p.position.set(x + o, 0, r + 7 + k * 3.2); g.add(p); });
  });
  // dalgakıranlar ve kuleler
  LIMAN.duvarlar.forEach(c => { for (let i = 1; i < c.length; i++) duvarParca(S, c[i - 1], c[i]); c.forEach((p, i) => kule(S, p[0], p[1], i === c.length - 1 ? 7 : 5)); });
}

export function dunyaKur(S, anaGemi) {
  ADALAR.forEach(([x, z, r], ii) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.3, 2.4, 40), kum); s.position.y = -.5;
    const hl = new THREE.Mesh(new THREE.SphereGeometry(r * .78, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), ii % 2 ? cimen : cimen2); hl.scale.y = .55; hl.position.y = .6; g.add(s, hl);
    if (ii !== LIMAN.ada) for (let k = 0; k < 7; k++) { const a = k * .9 + x, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + ((k * 7) % 3) * .7), kaya); rk.position.set(Math.cos(a) * r * 1.2, .1, Math.sin(a) * r * 1.2); rk.rotation.set(k, k * 2, 0); g.add(rk); }
    if (ii === LIMAN.ada) limanKur(S, g, r);
    else for (let k = 0; k < 22; k++) { const a = k * 1.3 + z, d = r * (.15 + .6 * ((k * 37) % 10) / 10); agacKoy(g, Math.cos(a) * d, Math.sin(a) * d, tepeY(r, d), k); }
    if (ii === 0) { // deniz feneri
      const lt = new THREE.Group(), tw = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 9, 12), mat(0xf1ede4, { roughness: .8 })); tw.position.y = 4.5; lt.add(tw);
      [2.5, 6].forEach(y => { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.45 - y * .04, 1.5 - y * .04, 1, 12), mat(0xb3261e, { roughness: .8 })); b.position.y = y; lt.add(b); });
      const lamba = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffc040, emissiveIntensity: 1.4 })); lamba.position.y = 9.6;
      const kapak = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.4, 10), mat(0x3a3a3a)); kapak.position.y = 10.9; lt.add(lamba, kapak); lt.position.set(r * .95, 1, -r * .35); g.add(lt);
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g);
  });
  const L = ADALAR[LIMAN.ada];
  for (let k = 0; k < 14; k++) { // açık denizde kayalar (liman çevresine koyma)
    const a = k * 2.1, d = 40 + ((k * 53) % 9) * 14, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + (k % 3) * .8), kaya);
    rk.position.set(Math.cos(a) * d + 20, .2, Math.sin(a) * d - 10); rk.rotation.set(k, k, k); rk.castShadow = true;
    if (ADALAR.every(([ix, iz, ir]) => Math.hypot(rk.position.x - ix, rk.position.z - iz) > ir + 8) && Math.hypot(rk.position.x - L[0], rk.position.z - (L[1] + 45)) > 55) S.add(rk);
  }
  // iskelelerde demirli tekneler
  const tekneler = [];
  const iskZ = L[1] + L[2] + 13;
  [[-22.5, iskZ, Math.PI / 2], [-13.5, iskZ + 2, -Math.PI / 2], [9.5, iskZ - 1, Math.PI / 2], [18.5, iskZ + 3, -Math.PI / 2], [-30, L[1] + L[2] + 9, .2], [-8, iskZ + 9, 1.2, .2], [26, iskZ + 12, -.6, .2], [3, iskZ + 4, 2.1, .18]].forEach(([x, z, h, boy], k) => {
    const b = tekne(anaGemi); if (boy) b.scale.setScalar(boy); S.add(b); tekneler.push({ m: b, x, z, h, p: k });
  });
  const bulutDoku = doku(256, 256, g => { for (let i = 0; i < 16; i++) { const x = 50 + Math.random() * 156, y = 70 + Math.random() * 116, r = 28 + Math.random() * 48, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } });
  const bulutlar = [];
  for (let i = 0; i < 14; i++) {
    const sx = 40 + Math.random() * 45, sz = 30 + Math.random() * 30, y = 20 + Math.random() * 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bulutDoku, transparent: true, depthWrite: false, opacity: .38, fog: false })); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.renderOrder = 8;
    const sd = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bulutDoku, color: 0x000000, transparent: true, depthWrite: false, opacity: .13 })); sd.rotation.x = -Math.PI / 2; sd.scale.set(sx, sz, 1);
    S.add(m, sd); bulutlar.push({ m, sd, x: (Math.random() - .5) * 420, z: (Math.random() - .5) * 420, y });
  }
  const cwx = Math.cos(RUZGAR) * 2.2, cwz = -Math.sin(RUZGAR) * 2.2;
  return {
    guncelle(t, dt, px, pz) {
      tekneler.forEach(b => { b.m.position.set(b.x, dalga(b.x, b.z, t) * .6 - .1, b.z); b.m.rotation.y = b.h + .05 * Math.sin(t * .4 + b.p); b.m.rotation.x = .05 * Math.sin(t * 1.1 + b.p); });
      bulutlar.forEach(c => {
        c.x += cwx * dt; c.z += cwz * dt;
        if (c.x - px > 300) c.x -= 600; if (c.x - px < -300) c.x += 600; if (c.z - pz > 300) c.z -= 600; if (c.z - pz < -300) c.z += 600;
        c.m.position.set(c.x, c.y, c.z); c.sd.position.set(c.x - GUNES.x / GUNES.y * c.y, .5, c.z - GUNES.z / GUNES.y * c.y);
      });
    }
  };
}
