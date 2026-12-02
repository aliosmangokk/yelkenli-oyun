import * as THREE from 'three';
import { ADALAR, RUZGAR, dalga } from '../../../shared/sim.js';
import { doku } from './doku.js';
import { M, tekne } from './gemi.js';
import { GUNES } from './sahne.js';

// Adalar (ağaçlar, kayalar), liman kasabası, iskele, deniz feneri, demirli tekneler ve bulutlar.
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 1 }, o));
const kum = mat(0xe6d3a0), cimen = mat(0x4a7a32, { flatShading: true }), cimen2 = mat(0x3f6a2c, { flatShading: true }), kaya = mat(0x5d5a55, { flatShading: true });
const palmiye = mat(0x2f6b2a, { flatShading: true }), agac = mat(0x2a5222, { flatShading: true });
const duvar = [0xd8cfc0, 0xc4b294, 0xb8a990].map(c => mat(c, { roughness: .9 })), cati = [0x7a3b25, 0x4a4f55, 0x6b4a2e].map(c => mat(c, { roughness: .8, flatShading: true })), tahta = mat(0x6b4a2e, { roughness: .9 });
const tepeY = (r, d) => .6 + .55 * Math.sqrt(Math.max(0, (r * .78) ** 2 - d * d));

export function dunyaKur(S, anaGemi) {
  ADALAR.forEach(([x, z, r], ii) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.3, 2.4, 32), kum); s.position.y = -.5;
    const hl = new THREE.Mesh(new THREE.SphereGeometry(r * .78, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), ii % 2 ? cimen : cimen2); hl.scale.y = .55; hl.position.y = .6; g.add(s, hl);
    for (let k = 0; k < 7; k++) { const a = k * .9 + x, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1 + ((k * 7) % 3) * .7), kaya); rk.position.set(Math.cos(a) * r * 1.2, .1, Math.sin(a) * r * 1.2); rk.rotation.set(k, k * 2, 0); g.add(rk); }
    for (let k = 0; k < (ii === 1 ? 12 : 22); k++) {
      const a = k * 1.3 + z, d = r * (.15 + .6 * ((k * 37) % 10) / 10), px = Math.cos(a) * d, pz = Math.sin(a) * d, y0 = tepeY(r, d);
      if (k % 2) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 4.5, 6), M.kahve); tr.position.set(px, y0 + 2, pz); tr.rotation.z = .15; const lf = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.3, 7), palmiye); lf.position.set(px + .33, y0 + 4.4, pz); g.add(tr, lf); }
      else { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, 2.4, 6), M.kahve); tr.position.set(px, y0 + 1.1, pz); const cn = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7 + (k % 3) * .4, 0), k % 4 ? agac : palmiye); cn.position.set(px, y0 + 3, pz); cn.scale.y = .85; g.add(tr, cn); }
    }
    if (ii === 1) { // liman kasabası ve iskele
      for (let k = 0; k < 11; k++) {
        const a = -2.25 + k * .42, d = r * (.55 + .25 * (k % 2)), px = Math.cos(a) * d, pz = Math.sin(a) * d, y0 = tepeY(r, d), en = 2 + (k % 3) * .5;
        const wl = new THREE.Mesh(new THREE.BoxGeometry(en, 1.8, 2), duvar[k % 3]); wl.position.set(px, y0 + .9, pz); wl.rotation.y = -a;
        const rf = new THREE.Mesh(new THREE.ConeGeometry(en * .8, 1.5, 4), cati[k % 3]); rf.position.set(px, y0 + 2.5, pz); rf.rotation.y = -a + Math.PI / 4; rf.scale.z = .75; g.add(wl, rf);
      }
      const da = Math.atan2(95, 75), dk = new THREE.Mesh(new THREE.BoxGeometry(14, .35, 2.6), tahta); dk.position.set(Math.cos(da) * (r * 1.25 + 6), .9, Math.sin(da) * (r * 1.25 + 6)); dk.rotation.y = -da; g.add(dk);
      for (let k = 0; k < 6; k++) { const pp = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 2.4, 6), tahta), dd = r * 1.25 + k * 2.6; pp.position.set(Math.cos(da) * dd + Math.sin(da) * 1.4, 0, Math.sin(da) * dd - Math.cos(da) * 1.4); g.add(pp); }
    }
    if (ii === 0) { // deniz feneri
      const lt = new THREE.Group(), tw = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 9, 12), mat(0xf1ede4, { roughness: .8 })); tw.position.y = 4.5; lt.add(tw);
      [2.5, 6].forEach(y => { const b = new THREE.Mesh(new THREE.CylinderGeometry(1.45 - y * .04, 1.5 - y * .04, 1, 12), mat(0xb3261e, { roughness: .8 })); b.position.y = y; lt.add(b); });
      const lamba = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffc040, emissiveIntensity: 1.4 })); lamba.position.y = 9.6;
      const kapak = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.4, 10), mat(0x3a3a3a)); kapak.position.y = 10.9; lt.add(lamba, kapak); lt.position.set(r * .95, 1, -r * .35); g.add(lt);
    }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(g);
  });
  for (let k = 0; k < 14; k++) { // açık denizde kayalar
    const a = k * 2.1, d = 40 + ((k * 53) % 9) * 14, rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + (k % 3) * .8), kaya);
    rk.position.set(Math.cos(a) * d + 20, .2, Math.sin(a) * d - 10); rk.rotation.set(k, k, k); rk.castShadow = true;
    if (ADALAR.every(([ix, iz, ir]) => Math.hypot(rk.position.x - ix, rk.position.z - iz) > ir + 8) && Math.hypot(rk.position.x, rk.position.z) > 25) S.add(rk);
  }
  const tekneler = []; { const [ix, iz, ir] = ADALAR[1]; for (let k = 0; k < 6; k++) { const a = Math.atan2(95, 75) + (k - 2.5) * .28, d = ir * 1.25 + 12 + (k % 2) * 4, b = tekne(anaGemi); S.add(b); tekneler.push({ m: b, x: ix + Math.cos(a) * d, z: iz + Math.sin(a) * d, h: -a + Math.PI / 2 + (k % 2) * .4, p: k }); } }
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
        if (c.x - px > 220) c.x -= 440; if (c.x - px < -220) c.x += 440; if (c.z - pz > 220) c.z -= 440; if (c.z - pz < -220) c.z += 440;
        c.m.position.set(c.x, c.y, c.z); c.sd.position.set(c.x - GUNES.x / GUNES.y * c.y, .5, c.z - GUNES.z / GUNES.y * c.y);
      });
    }
  };
}
