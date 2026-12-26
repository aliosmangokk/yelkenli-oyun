// NPC Atölyesi (yalnız geliştirme): shared/npc/ içindeki gemileri oyunun gerçek gemi, deniz ve efekt modülleriyle gösterir.
import * as THREE from 'three';
import { AYAR, salvo, yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { DONMUS_FILO_REF, KAR_BOSS_REF } from '../../shared/kuzeyIcerik.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, bossGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { gulleHavuzKur } from './render/gulleHavuz.js';
import { namluUcu } from './render/namlular.js';

const el = id => document.getElementById(id);
const gemiler = Object.values(AILE_BY_ID).flatMap(a => a.kademeler.map(k => ({
  id: `${a.id}_k${k.kademe}`,
  ad: `${a.kisaAd} · ${k.ad}`,
  k,
  yap: () => aileNpcGemisi(null, a.id, k.kademe, k.olcek)
})));
const eslikci = DONMUS_FILO_REF.eslikci;
gemiler.push({ id: 'donmus_hayalet_korvet', ad: `Donmuş Filo · ${eslikci.ad}`, k: eslikci, yap: () => aileNpcGemisi(null, 'kuzey_filo', 2, eslikci.olcek, true) });
gemiler.push({ id: 'karli_fiyort_boss', ad: `Karlı Boss · ${KAR_BOSS_REF.ad}`, k: KAR_BOSS_REF, yap: () => bossGemisi(null, { ...KAR_BOSS_REF, aileId: 'kuzey_filo' }) });
const boss = DONMUS_FILO_REF.boss;
gemiler.push({ id: 'donmus_amiral_boss', ad: `Gece 12 Boss · ${boss.ad}`, k: boss, yap: () => bossGemisi(null, { ...boss, aileId: 'kuzey_filo' }) });
el('gemi').innerHTML = gemiler.map((g, i) => `<option value="${i}">${g.ad}</option>`).join('');
window.__npcGemiler = gemiler.map((g, i) => ({ i, id: g.id, ad: g.ad }));

const v3 = new THREE.Vector3();
const yon = s => ({ hx: Math.cos(s.h), hz: -Math.sin(s.h), sx: Math.sin(s.h), sz: Math.cos(s.h) });

function sahne(kapId) {
  const kap = el(kapId), o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
  const deniz = denizKur(o.S), fx = efektlerKur(o.S), havuz = gulleHavuzKur(o.S);
  let mesh = null, s = null, top = 0, T = 0, kare = 0, bekle = 1, fitil = 0;
  const kaynak = {};
  return {
    kur(g) {
      if (mesh) { o.S.remove(mesh); fx.kurdeleGizle(s); havuz.kaynakTemizle(kaynak); }
      mesh = g.yap(); o.S.add(mesh);
      s = yeniGemi({ maxHp: g.k.maxHp, gemiOlcek: g.k.olcek, tip: g.k.tip, v: 11.8 });
      s.muhimmat = g.k.muhimmat === 'kar' ? 'kar' : 'demir';
      bekle = .8; fitil = 0;
    },
    adim(dt, sg, yakin, topSec) {
      T += dt; kare++;
      s.h = Math.sin(T * .32) * .38; s.turn = Math.cos(T * .32) * .12;
      const y = yon(s);
      s.x += y.hx * s.v * dt; s.z += y.hz * s.v * dt;
      const eh = gemiPoz(mesh, s, T, false, dt);
      fx.gemiSuIzi(s, eh, T, kare, false, dt, mesh.userData.boyC || 1);
      if (fitil > 0) {
        const k = 1 - fitil / AYAR.fitilSure;
        for (let j = 0; j < 5; j++) if (namluUcu(mesh, s, sg, j / 4, 0, v3)) fx.fitil(v3.x, v3.y, v3.z, k, y.hx * s.v, y.hz * s.v);
        if ((fitil -= dt) <= 0) {
          bekle = 1.1;
          const gl = salvo(s.x, s.z, s.h, s.x + y.sx * sg * 70 + y.hx * 8, s.z + y.sz * sg * 70 + y.hz * 8, 'e', Math.random, 0, s.tip === 'boss', 1, s.muhimmat, 1);
          for (const g of gl) havuz.ekle(g, 2, .4, kaynak);
        }
      } else if ((bekle -= dt) <= 0) { fitil = AYAR.fitilSure; top = topSec(); }
      const { cikan, inen } = havuz.adim(dt, null, (B, ...p) => fx.gulleIzi(...p, true, B.agir, B.muhimmat === 'kar'), null, B => {
        if (!namluUcu(mesh, s, B.sg, top, 0, v3)) return;
        B.ox = B.cx = v3.x; B.oy = B.cy = v3.y; B.oz = B.cz = v3.z;
        s.recoilRollV -= B.sg * (s.tip === 'boss' ? 1.4 : s.tip === 'buyuk' ? 1.7 : 1.95);
      });
      for (const B of cikan) {
        fx.namlu(v3.set(B.ox, B.oy, B.oz), y.sx * B.sg, y.sz * B.sg, B.agir, y.hx * s.v, y.hz * s.v, s.gemiOlcek);
        o.namluIsigiYak(B.ox + y.sx * B.sg * 1.3, B.oy + 1, B.oz + y.sz * B.sg * 1.3, 2.2, .14);
      }
      for (const B of inen) fx.sicrama(v3.set(B.px, B.py, B.pz));
      o.kameraTakip(s.x, s.z, yakin, dt);
      fx.guncelle(dt, T, null);
      deniz.guncelle(T, o.C, s.x, s.z, 400, 600);
      o.ciz();
    },
    indir(dosyaAdi) {
      o.ciz();
      const cv = o.R?.domElement || kap.querySelector('canvas');
      if (!cv) return false;
      const a = document.createElement('a');
      a.href = cv.toDataURL('image/png');
      a.download = dosyaAdi;
      a.click();
      return true;
    }
  };
}

const gosterim = sahne('sahne');
const sec = () => gosterim.kur(gemiler[+el('gemi').value]);
el('gemi').onchange = sec;
sec();
yelkenGorselleriHazir(aileYelkenleriniTazele);
window.__gemiSec = (id, yakin = 48) => {
  const idx = gemiler.findIndex(g => g.id === id);
  if (idx < 0) return false;
  el('gemi').value = String(idx);
  el('yakin').value = String(yakin);
  sec();
  return true;
};
window.__gemiIndir = dosyaAdi => gosterim.indir(dosyaAdi);

let son = performance.now();
requestAnimationFrame(function don(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000)) * +el('zaman').value; son = t;
  gosterim.adim(dt, +el('borda').value, +el('yakin').value, () => Math.floor(Math.random() * 5) / 4);
  requestAnimationFrame(don);
});
