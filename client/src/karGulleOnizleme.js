// Kar Güllesi görünüm önizlemesi (yalnız geliştirme): oyundaki hâli ile "kar topu" seçeneklerini aynı sahnede uçurur.
// Oyun koduna dokunmaz. Boy oyundakiyle aynı (gulleHavuz.js: küre .713, kar ölçeği 1.69). "Şu an" şeridi oyunun kendi kar izini kullanır.
import * as THREE from 'three';
import { yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { efektlerKur } from './render/efektler.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';

const el = id => document.getElementById(id);
const R = Math.random;
const ust = el('ust'), kap = el('sahne');
const yerlesim = () => { kap.style.top = ust.offsetHeight + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = denizKur(o.S), fx = efektlerKur(o.S);

// ── Kar topu şekli: küreyi düzensiz yumrularla bozar (aynı noktada aynı bozulma → dikiş yok)
function yumruGeo(r, guc, buyukYumru = 0) {
  const g = new THREE.SphereGeometry(r, 22, 16), p = g.attributes.position, v = new THREE.Vector3();
  const y1 = new THREE.Vector3(.6, .5, .62).normalize(), y2 = new THREE.Vector3(-.7, .1, .4).normalize(), y3 = new THREE.Vector3(.1, -.8, -.5).normalize();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let f = 1 + guc * (Math.sin(v.x * 5.1 + 1.3) * Math.sin(v.y * 4.7 + .4) * Math.sin(v.z * 5.3 + 2.0))
              + guc * .55 * Math.sin(v.x * 11.3 + v.y * 9.1 - v.z * 10.7);
    if (buyukYumru) f += buyukYumru * (Math.max(0, v.dot(y1)) ** 6 + Math.max(0, v.dot(y2)) ** 6 + Math.max(0, v.dot(y3)) ** 6);
    p.setXYZ(i, v.x * r * f, v.y * r * f, v.z * r * f);
  }
  g.computeVertexNormals();
  return g;
}

// ── Kar malzemesi: mat, sıkışmış kar taneleri (girintilerde hafif mavi), bakış açısına göre ufak buz pırıltıları
const GURULTU = /* glsl */`
float kH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float kN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(kH(i), kH(i + vec3(1,0,0)), f.x), mix(kH(i + vec3(0,1,0)), kH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(kH(i + vec3(0,0,1)), kH(i + vec3(1,0,1)), f.x), mix(kH(i + vec3(0,1,1)), kH(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function karMat() {
  const m = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: .95, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKarP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarP;' + GURULTU)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float tane = kN(vKarP * 7.0) * .6 + kN(vKarP * 19.0) * .4;
        diffuseColor.rgb *= mix(.80, 1.0, smoothstep(.25, .75, tane));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70, .82, .96), (1.0 - smoothstep(.2, .55, tane)) * .45); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float pir = step(.965, kH(floor(vKarP * 26.0))) * pow(clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += vec3(.85, .93, 1.0) * pir * .9; }`);
  };
  return m;
}

// ── Basit parçacıklar: kar tozu (yumuşak beyaz bulut, eklemesiz) ve düşen kar parçaları
const tozDoku = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(240,248,255,.55)'); r.addColorStop(1, 'rgba(230,242,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const tozlar = [], parcalar = [];
const parcaGeo = yumruGeo(1, .18), parcaMat = new THREE.MeshStandardMaterial({ color: 0xeef4fa, roughness: .95 });
function tozAt(x, y, z) {
  let t = tozlar.find(t => !t.sp.visible);
  if (!t) { if (tozlar.length > 500) return; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tozDoku, depthWrite: false, transparent: true })); o.S.add(sp); t = { sp }; tozlar.push(t); }
  Object.assign(t, { x, y, z, vy: .3 + R() * .3, L: .5 + R() * .2, t: 0, s0: .8 + R() * .3, s1: 2.0 + R() * .6 });
  t.sp.visible = true;
}
function parcaAt(x, y, z, vx, vz) {
  let p = parcalar.find(p => !p.m.visible);
  if (!p) { if (parcalar.length > 300) return; const m = new THREE.Mesh(parcaGeo, parcaMat); o.S.add(m); p = { m }; parcalar.push(p); }
  Object.assign(p, { x, y, z, vx: vx * .25 + (R() - .5) * 4, vy: (R() - .2) * 3, vz: vz * .25 + (R() - .5) * 4, s: .14 + R() * .16, t: 0 });
  p.m.rotation.set(R() * 6, R() * 6, R() * 6);
  p.m.visible = true;
}
function parcacikAdim(dt) {
  for (const t of tozlar) if (t.sp.visible) {
    t.t += dt; const k = t.t / t.L; if (k >= 1) { t.sp.visible = false; continue; }
    t.y += t.vy * dt; t.sp.position.set(t.x, t.y, t.z);
    t.sp.scale.setScalar(t.s0 + (t.s1 - t.s0) * k); t.sp.material.opacity = .42 * (1 - k) * (1 - k);
  }
  for (const p of parcalar) if (p.m.visible) {
    p.t += dt; p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < .4 || p.t > 1.6) { p.m.visible = false; continue; }
    p.m.position.set(p.x, p.y, p.z); p.m.scale.setScalar(p.s * Math.min(1, (1.6 - p.t) * 2)); p.m.rotation.x += dt * 5;
  }
}

const SECENEK = [
  { ad: 'Şu an', golge: false, oyunIzi: true,
    geo: new THREE.SphereGeometry(.713, 12, 10),
    mat: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdcf0ff, emissiveIntensity: 0.42, roughness: .84, metalness: 0 }) },
  { ad: 'D · Kar topu', golge: true, toz: true, parca: 0, donme: 5,
    geo: yumruGeo(.713, .07), mat: karMat() },
  { ad: 'E · Kar topu + dökülen kar', golge: true, toz: true, parca: .05, donme: 6,
    geo: yumruGeo(.713, .08), mat: karMat() },
  { ad: 'F · Elle sıkılmış kar topu', golge: true, toz: true, parca: .035, donme: 4,
    geo: yumruGeo(.68, .09, .22), mat: karMat() }
];
const OLCEK = 1.69;

// Yumuşak gölge lekesi
const lekeDoku = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.55, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const lekeGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const SIRA_ARA = 14, SURE = 2.2, YOL = 80, TEPE = 9;
const sira = SECENEK.map((sc, i) => {
  const z = (i - 1.5) * SIRA_ARA;
  const gulleler = [0, .5].map(faz => {
    const m = new THREE.Mesh(sc.geo, sc.mat); m.scale.setScalar(OLCEK); o.S.add(m);
    const lm = new THREE.MeshBasicMaterial({ map: lekeDoku, transparent: true, depthWrite: false, opacity: .5 });
    const leke = new THREE.Mesh(lekeGeo, lm); leke.renderOrder = 2; o.S.add(leke);
    return { m, leke, lm, faz, px: null, py: 0, pz: 0, tozB: 0, parcaB: 0 };
  });
  const et = document.createElement('div'); et.className = 'etiket'; et.textContent = sc.ad; document.body.appendChild(et);
  return { sc, z, gulleler, et };
});

// Boyut ölçüsü için bir gemi
const aile = Object.values(AILE_BY_ID)[0], k = aile.kademeler[1];
const gemi = aileNpcGemisi(null, aile.id, k.kademe, k.olcek); o.S.add(gemi);
const s = yeniGemi({ maxHp: k.maxHp, gemiOlcek: k.olcek, tip: k.tip, v: 0 });
s.x = -10; s.z = -2 * SIRA_ARA - 14; s.h = 0;
yelkenGorselleriHazir(aileYelkenleriniTazele);

const _v = new THREE.Vector3();
let T = 0, son = performance.now();
function adim(gdt) {
  const dt = gdt * (el('yavas').checked ? .25 : 1);
  T += dt;
  const golgeAcik = el('golge').checked, izAcik = el('iz').checked;
  for (const r of sira) {
    for (const g of r.gulleler) {
      const k = ((T / SURE) + g.faz) % 1;
      const x = -YOL / 2 + YOL * k, y = 1.2 + 4 * TEPE * k * (1 - k), z = r.z;
      const yeniTur = g.px === null || x < g.px; // yol başa döndü
      g.m.position.set(x, y, z);
      if (r.sc.donme) { g.m.rotation.z -= r.sc.donme * dt; g.m.rotation.x += r.sc.donme * .35 * dt; }
      if (izAcik && !yeniTur) {
        if (r.sc.oyunIzi) fx.gulleIzi(g.px, g.py, g.pz, x, y, z, false, false, true, false, 0);
        if (r.sc.toz && (g.tozB += dt) > .012) { g.tozB = 0; tozAt(x - 1.0, y, z); }
        if (r.sc.parca && (g.parcaB += dt) > r.sc.parca) { g.parcaB = 0; parcaAt(x - .8, y, z + (R() - .5), YOL / SURE, 0); }
      }
      g.px = x; g.py = y; g.pz = z;
      const gorun = r.sc.golge && golgeAcik;
      g.leke.visible = gorun;
      if (gorun) {
        g.leke.position.set(x + y * .18, .55, z + y * .1);
        const boy = 2.2 + y * .1; g.leke.scale.set(boy, 1, boy);
        g.lm.opacity = .55 * (1 - Math.min(.65, y / 30));
      }
    }
    _v.copy(r.gulleler[0].m.position).project(o.C);
    const kr = kap.getBoundingClientRect();
    r.et.style.left = (kr.left + (_v.x + 1) / 2 * kr.width) + 'px';
    r.et.style.top = (kr.top + (1 - _v.y) / 2 * kr.height) + 'px';
  }
  parcacikAdim(dt);
  gemiPoz(gemi, s, T, false, dt);
  o.kameraTakip(0, 0, +el('kamera').value, gdt);
  fx.guncelle(dt, T, null);
  deniz.guncelle(T, o.C, 0, 0, 400, 600);
  o.ciz();
}
requestAnimationFrame(function don(tms) {
  const dt = Math.min(.05, Math.max(0, (tms - son) / 1000)); son = tms;
  adim(dt);
  requestAnimationFrame(don);
});
