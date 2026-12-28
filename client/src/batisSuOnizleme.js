// Gemi batışında suyun tepkisi önizlemesi (yalnız geliştirme). Oyunun gerçek sahne, deniz, gemi ve parçacık modülleri kullanılır.
import * as THREE from 'three';
import { yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { kritikV41Kur } from './render/kritikV41.js';
import { batisSuKur } from './render/batisSu.js';
import { sesKur } from './ses.js';

const el = id => document.getElementById(id);
const kap = el('sahne');
const yerlesim = () => { kap.style.top = el('ust').offsetHeight + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S), fx = efektlerKur(o.S), v41 = kritikV41Kur({ S: o.S, C: o.C, fx, ses: sesKur() }), su = batisSuKur(o.S);

const SEC = [
  { ad: 'Şu anki (mavi halkalar)', x: -48, z: -42 },
  { ad: 'A · Su sıçraması', x: 48, z: -42, sicrama: true },
  { ad: 'B · Köpük dalgası', x: -48, z: 42, kopuk: 1 },
  { ad: 'C · Sıçrama + köpük dalgası', x: 48, z: 42, sicrama: true, kopuk: .85 }
];
const aile = Object.values(AILE_BY_ID)[0], kad = aile.kademeler[0];
for (const s of SEC) { s.et = Object.assign(document.createElement('div'), { className: 'et', textContent: s.ad }); kap.appendChild(s.et); }

let odak = -1, T = 0, kare = 0, batisT = 0, patladi = false;
const dugmeler = ['Dördü birden', ...SEC.map((s, i) => i ? s.ad[0] : 'Şu anki')].map((ad, i) => {
  const b = Object.assign(document.createElement('button'), { textContent: ad });
  b.onclick = () => { odak = i - 1; dugmeler.forEach(d => d.classList.toggle('secili', d === b)); kur(); };
  el('odak').append(b, ' '); return b;
});
dugmeler[0].classList.add('secili');

function kur() {
  for (const s of SEC) {
    if (s.mesh) o.S.remove(s.mesh);
    s.mesh = aileNpcGemisi(null, aile.id, kad.kademe, kad.olcek); o.S.add(s.mesh);
    s.s = yeniGemi({ maxHp: kad.maxHp, gemiOlcek: kad.olcek, tip: kad.tip, v: 0 });
    s.s.x = s.x; s.s.z = s.z; s.s.h = .5;
  }
  patladi = false; batisT = 0;
}
function patlat() {
  if (patladi) kur();
  patladi = true;
  SEC.forEach((s, i) => {
    if (odak >= 0 && odak !== i) return;
    s.s.hp = 0; s.s.dead = 0;
    fx.gemiPatlamasi(s.mesh, T, 1, i > 0);
    if (s.sicrama) v41.final(s.mesh, 1, { g: 0, gC: 0, benimVurus: false, sec: { deniz: true } });
    if (s.kopuk) su.ac(s.x, s.z, 1, s.kopuk);
  });
}
kur(); yelkenGorselleriHazir(aileYelkenleriniTazele);
el('patlat').onclick = patlat;

const v = new THREE.Vector3();
function adim(gdt, cizilsin = true) {
  const dt = gdt * +el('zaman').value; T += dt; kare++;
  v41.guncelle(dt, T); su.guncelle(dt, T);
  if (patladi) batisT += dt;
  for (const s of SEC) {
    if (s.s.hp <= 0) s.s.dead += dt;
    if (s.s.dead < 6) gemiPoz(s.mesh, s.s, T, false, dt); else s.mesh.visible = false;
  }
  if (el('oto').checked && (patladi ? batisT > 7 : (batisT -= dt) < -1.2)) { if (patladi) kur(); else { batisT = 0; patlat(); } }
  const f = SEC[odak], kx = f ? f.x : 0, kz = f ? f.z : 0;
  o.kameraTakip(kx, kz, f ? 95 : 190, gdt);
  fx.guncelle(dt, T, null); deniz.guncelle(T, o.C, kx, kz, 400, 600);
  if (!cizilsin) return;
  o.ciz();
  for (const s of SEC) {
    v.set(s.x, 0, s.z + 30).project(o.C);
    s.et.style.left = (v.x + 1) / 2 * kap.clientWidth + 'px'; s.et.style.top = (1 - v.y) / 2 * kap.clientHeight + 'px';
  }
}
// Geliştirme: kare kare ilerletme
let son = performance.now(), dur = false;
window.__dur = x => { dur = x; }; window.__patlat = patlat; window.__kur = kur; window.__odak = i => dugmeler[i + 1].click();
window.__ileri = sn => { for (let i = 0, n = Math.round(sn * 60); i < n; i++) adim(1 / 60, i === n - 1); };
requestAnimationFrame(function don(t) {
  const d = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t;
  if (!dur) adim(d);
  requestAnimationFrame(don);
});
