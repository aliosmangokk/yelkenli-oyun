import * as THREE from 'three';
import { AYAR, RUZGAR, LIMAN, limanda, dalga, yeniGemi, oyuncuSur, kalkanAdim, kalkanAc, salvo, gulleAdim, isabet, dusmanYerlestir, dusmanAdim, oyuncuOlumAdim, yayYuksekligi } from '../../shared/sim.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiYap, dusmanGemisi, gemiPoz, yelkenGuncelle, KAPLAMALAR, kaplamaUygula } from './render/gemi.js';
import { dunyaKur } from './render/dunya.js';
import { efektlerKur, canCubugu, kalkanBalonu } from './render/efektler.js';
import { isaretlerKur, gemiHalkasi } from './render/isaretler.js';
import { modelYukle } from './render/model.js';
import { girdiKur } from './girdi.js';

// ---- kurulum ----
const hud = document.getElementById('hud'), wa = document.getElementById('wa');
const { S, C, cv, kameraTakip, ciz } = sahneKur(document.getElementById('wrap'), { genislik: () => innerWidth, yukseklik: () => innerHeight });
const deniz = denizKur(S);
const ana = gemiYap(); S.add(ana.grup);
const dunya = dunyaKur(S, ana);
const fx = efektlerKur(S);
const isaret = isaretlerKur(S);

const oyuncu = yeniGemi({ ...LIMAN.baslangic }); // oyun başlangıç limanının içinden başlar
let kaplamaNo = 0, bildirim = '', bildirimSure = 0;
kaplamaUygula(KAPLAMALAR[0]);
const oyuncuG = { halka: gemiHalkasi(S, 0x6be38a, 0x3bbf5a), can: canCubugu(S, '#4fb3e8'), kalkan: kalkanBalonu(S, 0x55f0b0) };
const STILLER = [{ yelken: 0x35312d, bayrak: 0xb3261e }, { yelken: 0x8a2a20, bayrak: 0x151515 }, { yelken: 0x2f4060, bayrak: 0xd9a521 }];
const dusmanlar = STILLER.map((stil, i) => {
  const s = yeniGemi({ ph: i * 1.7 }); dusmanYerlestir(s, oyuncu, true);
  const mesh = dusmanGemisi(ana, stil); S.add(mesh);
  return { s, mesh, halka: gemiHalkasi(S, 0xe2483d), can: canCubugu(S, '#5fd16f'), kalkan: kalkanBalonu(S, 0xff4a3a) };
});
modelYukle(ana.grup, dusmanlar.map(d => d.mesh));

// ---- gülleler ----
const gulleler = [], gulleMesh = new Map();
const gulleG = new THREE.SphereGeometry(.43, 10, 8), gulleM = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .4, metalness: .3 });
const yayNoktasi = (o, p, h, k, out) => out.set(o.x + (p.x - o.x) * k, o.y + (p.y - o.y) * k + 4 * h * k * (1 - k), o.z + (p.z - o.z) * k);
let T = 0, fr = 0;
function gulleEkle(liste, y0) {
  for (const B of liste) {
    B.oy = y0; B.py = dalga(B.px, B.pz, T) + .2;
    const m = new THREE.Mesh(gulleG, gulleM); m.castShadow = true; m.visible = false; m.position.set(B.ox, y0, B.oz); S.add(m);
    gulleMesh.set(B, m); gulleler.push(B);
  }
}

// ---- girdi ----
const UZAK = 5.6; // kamera uzaklığı (büyüdükçe daha geriden bakar)
let hedef = null, menzil = 0, yakinlik = UZAK, batirilan = 0;
const nisanP = new THREE.Vector3();
const girdi = girdiKur(cv, C, {
  hedef: p => { if (oyuncu.hp > 0) hedef = p; },
  yakinlik: () => { yakinlik = yakinlik > 1.5 ? .9 : UZAK; },
  kalkan: () => kalkanAc(oyuncu),
  kaplama: () => { kaplamaNo = (kaplamaNo + 1) % KAPLAMALAR.length; kaplamaUygula(KAPLAMALAR[kaplamaNo]); bildirim = 'Kaplama: ' + KAPLAMALAR[kaplamaNo].ad; bildirimSure = 2.5; },
  nisanBasla: () => { if (oyuncu.hp <= 0) return false; menzil = AYAR.menzilMin; return true; },
  ates: () => gulleEkle(salvo(oyuncu.x, oyuncu.z, oyuncu.h, nisanP.x, nisanP.z, 'p'), ana.grup.position.y + 2.2)
});

// ---- oyun döngüsü ----
const saat = new THREE.Clock(), o3 = new THREE.Vector3(), p3 = new THREE.Vector3();
function dongu() {
  const dt = Math.min(saat.getDelta(), .05); T += dt; fr++;
  girdi.guncelle(); const fare = girdi.durum.fare;

  // oyuncu
  if (oyuncuOlumAdim(oyuncu, dt)) { Object.assign(oyuncu, LIMAN.baslangic); hedef = null; oyuncuG.can.ciz(1); dusmanlar.forEach(d => { dusmanYerlestir(d.s, oyuncu, false); d.can.ciz(1); }); }
  if (girdi.durum.sagBasili && oyuncu.hp > 0) hedef = fare.clone();
  if (hedef && !girdi.durum.sagBasili && Math.hypot(hedef.x - oyuncu.x, hedef.z - oyuncu.z) < 7) hedef = null;
  oyuncuSur(oyuncu, hedef, dt); kalkanAdim(oyuncu, dt);
  const h0 = gemiPoz(ana.grup, oyuncu, T, true); yelkenGuncelle(ana, oyuncu, T, fr);
  oyuncuG.halka.visible = oyuncuG.can.s.visible = oyuncu.hp > 0;
  oyuncuG.halka.position.set(oyuncu.x, h0 + .75, oyuncu.z); oyuncuG.can.s.position.set(oyuncu.x, h0 + 22, oyuncu.z);
  fx.yangin(ana.grup, oyuncu.hp, dt); oyuncuG.kalkan.guncelle(oyuncu, h0, T, dt);
  isaret.hedefGoster(hedef, T);

  // nişan (Q basılıyken menzil uzar)
  const q = girdi.durum.qBasili && oyuncu.hp > 0;
  if (q) menzil = Math.min(AYAR.menzilMax, menzil + AYAR.menzilHiz * dt);
  let ax = fare.x - oyuncu.x, az = fare.z - oyuncu.z; const al = Math.hypot(ax, az);
  if (al < 1) { ax = Math.cos(oyuncu.h); az = -Math.sin(oyuncu.h); } else { ax /= al; az /= al; }
  nisanP.set(oyuncu.x + ax * menzil, 0, oyuncu.z + az * menzil); nisanP.y = dalga(nisanP.x, nisanP.z, T) + .2;
  isaret.nisanGoster(q, o3.set(oyuncu.x, ana.grup.position.y + 3, oyuncu.z), nisanP, yayYuksekligi(menzil), oyuncu, h0, T, yayNoktasi);

  // gülleler
  const { cikan, inen } = gulleAdim(gulleler, dt);
  cikan.forEach(B => { gulleMesh.get(B).visible = true; fx.namlu(o3.set(B.ox, B.oy, B.oz), B.dx, B.dz); });
  gulleler.forEach(B => {
    if (B.t < 0) return; const m = gulleMesh.get(B);
    yayNoktasi({ x: B.ox, y: B.oy, z: B.oz }, { x: B.px, y: B.py, z: B.pz }, B.h, Math.min(1, B.t / B.ft), m.position);
    if (Math.random() < .3) fx.puf(m.position.x, m.position.y, m.position.z, 0, .3, 0, 0xdedbd4, .22, .45, 0, 1.5);
  });
  inen.forEach(B => {
    S.remove(gulleMesh.get(B)); gulleMesh.delete(B);
    const p = p3.set(B.px, B.py, B.pz); let r = 0;
    if (B.sahip === 'p') {
      for (const d of dusmanlar) { r = isabet(d.s, p.x, p.z); if (r) { if (r === 2) d.kalkan.vur(); else { d.can.ciz(d.s.hp / 100); if (d.s.hp === 0) batirilan++; } break; } }
    } else {
      r = isabet(oyuncu, p.x, p.z);
      if (r === 2) oyuncuG.kalkan.vur(); else if (r === 1) { oyuncuG.can.ciz(oyuncu.hp / 100); if (oyuncu.hp === 0) { hedef = null; girdi.durum.qBasili = false; } }
    }
    r === 1 ? fx.patlama(p, T) : r === 2 ? fx.kalkanKivilcim(p, T) : fx.sicrama(p);
  });

  // düşmanlar
  for (const d of dusmanlar) {
    const s = d.s, istek = dusmanAdim(s, oyuncu, dt);
    if (istek) gulleEkle(istek, d.mesh.position.y + 2.2);
    if (s.dirildi) { s.dirildi = false; d.can.ciz(1); }
    if (s.hp > 0) { if (s.v > .8 && fr % 3 === 0) fx.iz(s.x - Math.cos(s.h) * 8, s.z + Math.sin(s.h) * 8, 0, 0, 1.2, 2); fx.yangin(d.mesh, s.hp, dt); }
    const eh = gemiPoz(d.mesh, s, T, false);
    d.halka.visible = d.can.s.visible = s.hp > 0; d.halka.position.set(s.x, eh + .75, s.z); d.can.s.position.set(s.x, eh + 22, s.z);
    d.kalkan.guncelle(s, eh, T, dt);
  }

  // dünya, efektler, kamera
  if (oyuncu.v > .8 && fr % 2 === 0) fx.iz(oyuncu.x - Math.cos(oyuncu.h) * 8 + (Math.random() - .5) * .6, oyuncu.z + Math.sin(oyuncu.h) * 8 + (Math.random() - .5) * .6, 0, 0, 1.3, 2.4);
  fx.guncelle(dt, T); dunya.guncelle(T, dt, oyuncu.x, oyuncu.z); deniz.guncelle(T, C, oyuncu.x, oyuncu.z);
  kameraTakip(oyuncu.x, oyuncu.z, yakinlik, dt);
  if (bildirimSure > 0) bildirimSure -= dt;
  if (fr % 8 === 0) {
    hud.textContent = bildirimSure > 0 ? bildirim : oyuncu.hp > 0
      ? (limanda(oyuncu.x, oyuncu.z) ? 'Limanda (güvenli) · ' : '') + 'Can ' + oyuncu.hp + ' · Kalkan ' + (oyuncu.sh > 0 ? 'açık' : oyuncu.shCd > 0 ? Math.ceil(oyuncu.shCd) + ' sn' : 'hazır') + ' · Hız ' + (oyuncu.v * 1.2).toFixed(1) + ' knot · Batırılan ' + batirilan
      : 'Gemin battı · ' + Math.max(0, Math.ceil(AYAR.oyuncuDirilme - oyuncu.dead)) + ' sn sonra yeniden';
    wa.style.transform = 'rotate(' + (90 - RUZGAR * 180 / Math.PI) + 'deg)';
  }
  ciz(); requestAnimationFrame(dongu);
}
dongu();

// Geliştirme ve test için oyun durumuna konsoldan erişim.
window.oyun = { oyuncu, dusmanlar, gulleler, kamera: C, girdi, adim: dongu, get T() { return T; }, get batirilan() { return batirilan; } };
