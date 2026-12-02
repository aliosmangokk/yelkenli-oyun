import * as THREE from 'three';
import { AYAR, dalga } from '../../../shared/sim.js';

// Zemindeki işaretler: gemi halkaları, hedef halkası, nişan yayı, menzil çemberi.
const halkaG = new THREE.RingGeometry(10.2, 10.9, 72);
const duz = (geo, renk, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };

export function gemiHalkasi(S, renk, dolgu) {
  const g = new THREE.Group(), r = duz(halkaG, renk, renk === 0x6be38a ? .55 : .6); g.add(r);
  if (dolgu) { const d = duz(new THREE.CircleGeometry(10.2, 72), dolgu, .1); d.position.y = -.02; g.add(d); }
  S.add(g); return g;
}

export function isaretlerKur(S) {
  const hedef = duz(new THREE.RingGeometry(1.3, 1.7, 40), 0xffffff, .7); S.add(hedef);
  const yay = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 32 }, () => new THREE.Vector3())), new THREE.LineDashedMaterial({ color: 0xffd27a, dashSize: 1.4, gapSize: .9, transparent: true, opacity: .95 }));
  yay.frustumCulled = false; yay.visible = false; S.add(yay);
  const nisan = duz(new THREE.RingGeometry(2.2, 2.9, 40), 0xff7a4a, .9); nisan.visible = false; S.add(nisan);
  const menzil = duz(new THREE.RingGeometry(AYAR.menzilMax - .5, AYAR.menzilMax, 160), 0xffffff, .2); menzil.visible = false; S.add(menzil);
  const v = new THREE.Vector3();
  return {
    hedefGoster(p, t) { hedef.visible = !!p; if (p) { hedef.position.set(p.x, dalga(p.x, p.z, t) + .3, p.z); hedef.scale.setScalar(1 + .15 * Math.sin(t * 6)); } },
    // o: çıkış noktası, p: düşme noktası, h: yay yüksekliği, bordaMenzil: takılı borda toplarının gerçek menzili
    nisanGoster(acik, o, p, h, gemi, h0, t, yayNoktasi, renk = 0xffd27a, bordaMenzil = AYAR.menzilMax) {
      yay.visible = nisan.visible = menzil.visible = acik; if (!acik) return;
      yay.material.color.setHex(renk); nisan.material.color.setHex(renk === 0xffd27a ? 0xff7a4a : renk);
      const lp = yay.geometry.attributes.position;
      for (let i = 0; i < 32; i++) { yayNoktasi(o, p, h, i / 31, v); lp.setXYZ(i, v.x, v.y, v.z); }
      lp.needsUpdate = true; yay.computeLineDistances();
      nisan.position.set(p.x, p.y + .15, p.z); nisan.scale.setScalar(1 + .1 * Math.sin(t * 10));
      menzil.position.set(gemi.x, h0 + .6, gemi.z);
      menzil.scale.setScalar(Math.max(.2, (bordaMenzil || AYAR.menzilMax) / AYAR.menzilMax));
      menzil.material.color.setHex(renk === 0xff5a4a ? 0xff6a52 : 0xffe4a8);
      menzil.material.opacity = renk === 0xff5a4a ? .42 : .26;
    }
  };
}
