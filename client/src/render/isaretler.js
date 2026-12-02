import * as THREE from 'three';
import { AYAR, dalga } from '../../../shared/sim.js';
import { doku } from './doku.js';

// Zemindeki işaretler: oyma antik pirinç denizci pusula halkaları, hedef halkası, nişan yayı, menzil çemberi.
const duz = (geo, renk, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };

// İnce, zarif antik pirinç denizci pusula halkası (neon yeşil/kırmızı çocuksu çemberlerin yerine!)
function pusulaHalkaDokusu(anaRenk, vurguRenk, oyuncuMu) {
  return doku(512, 512, g => {
    const cx = 256, cy = 256, r = 216;
    g.strokeStyle = anaRenk;
    // İnce dış & iç eş merkezli oyma çemberler
    g.lineWidth = oyuncuMu ? 4.5 : 3.8; g.beginPath(); g.arc(cx, cy, r, 0, 6.283); g.stroke();
    g.globalAlpha = .5; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r - 14, 0, 6.283); g.stroke();
    // Derece çentikleri (denizci pusulası detayı)
    const n = oyuncuMu ? 36 : 24;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283, ana = i % (n / 4) === 0, ara = i % 3 === 0;
      const r0 = ana ? r - 24 : ara ? r - 14 : r - 8;
      g.globalAlpha = ana ? .95 : ara ? .6 : .35;
      g.lineWidth = ana ? 4 : 2;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (r + (ana ? 6 : 0)), cy + Math.sin(a) * (r + (ana ? 6 : 0))); g.stroke();
    }
    // 4 ana yönde küçük oyma pirinç halkacıklar
    g.globalAlpha = .9; g.strokeStyle = vurguRenk; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, oyuncuMu ? 10 : 7, 0, 6.283); g.stroke();
    }
  });
}
const OYUNCU_HALKA_DOKU = pusulaHalkaDokusu('#d8b670', '#f4dc9e', true);
const DUSMAN_HALKA_DOKU = pusulaHalkaDokusu('#a84236', '#d46656', false);
const halkaDuzlemG = new THREE.PlaneGeometry(24.5, 24.5);

export function gemiHalkasi(S, renk, oyuncuMu = false) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    map: oyuncuMu ? OYUNCU_HALKA_DOKU : DUSMAN_HALKA_DOKU,
    transparent: true, opacity: oyuncuMu ? .72 : .58, depthWrite: false
  });
  const m = new THREE.Mesh(halkaDuzlemG, mat); m.rotation.x = -Math.PI / 2; g.add(m);
  S.add(g); return g;
}

export function isaretlerKur(S) {
  const hedef = duz(new THREE.RingGeometry(1.2, 1.55, 40), 0xe6cb94, .65); S.add(hedef);
  const yay = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 32 }, () => new THREE.Vector3())), new THREE.LineDashedMaterial({ color: 0xdfb972, dashSize: 1.4, gapSize: .9, transparent: true, opacity: .88 }));
  yay.frustumCulled = false; yay.visible = false; S.add(yay);
  const nisan = duz(new THREE.RingGeometry(2.1, 2.65, 40), 0xc9523c, .85); nisan.visible = false; S.add(nisan);
  const menzil = duz(new THREE.RingGeometry(AYAR.menzilMax - .4, AYAR.menzilMax, 160), 0xd8be88, .15); menzil.visible = false; S.add(menzil);
  const v = new THREE.Vector3();
  return {
    hedefGoster(p, t) { hedef.visible = !!p; if (p) { hedef.position.set(p.x, dalga(p.x, p.z, t) + .3, p.z); hedef.scale.setScalar(1 + .12 * Math.sin(t * 5)); } },
    // o: çıkış noktası, p: düşme noktası, h: yay yüksekliği
    nisanGoster(acik, o, p, h, gemi, h0, t, yayNoktasi, renk = 0xdfb972) {
      yay.visible = nisan.visible = menzil.visible = acik; if (!acik) return;
      yay.material.color.setHex(renk); nisan.material.color.setHex(renk === 0xffd27a || renk === 0xdfb972 ? 0xc9523c : renk);
      const lp = yay.geometry.attributes.position;
      for (let i = 0; i < 32; i++) { yayNoktasi(o, p, h, i / 31, v); lp.setXYZ(i, v.x, v.y, v.z); }
      lp.needsUpdate = true; yay.computeLineDistances();
      nisan.position.set(p.x, p.y + .15, p.z); nisan.scale.setScalar(1 + .08 * Math.sin(t * 8)); menzil.position.set(gemi.x, h0 + .6, gemi.z);
    }
  };
}
