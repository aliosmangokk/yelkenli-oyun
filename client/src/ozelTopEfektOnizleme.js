// Dört efsanevi topun eski ve yeni efektleri (yalnız geliştirme). Oyunun gerçek sahne, deniz, gemi, gülle ve parçacık modülleri kullanılır.
import * as THREE from 'three';
import { yeniGemi, dalga } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { OZEL_TOPLAR } from '../../shared/atisMekanik.js';
import { sahneKur } from './render/sahne.js';
import { camDeniziKur, SANTORINI_HAVA } from './render/camDenizi.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { gulleHavuzKur } from './render/gulleHavuz.js';
import { namluUcu } from './render/namlular.js';
import { ozelTopEfektKur, OZEL_TIP, NAMLU_RENKLERI } from './render/ozelTopEfekt.js';
import { hedefKiskaciKur } from './render/hedefKiskaci.js';

const el = id => document.getElementById(id), P = new URLSearchParams(location.search);
const kap = el('sahne');
const yerlesim = () => { kap.style.top = el('ust').offsetHeight + 'px'; };
yerlesim(); addEventListener('resize', yerlesim);
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = camDeniziKur(o.S, { santorini: true, adalar: [], hava: SANTORINI_HAVA });
deniz.gorunurAyarla(true); if (deniz.arkaplan) o.S.background = deniz.arkaplan;
const fx = efektlerKur(o.S), ofx = ozelTopEfektKur(o.S, { isik: o.namluIsigiYak, sarsit: o.sarsit }), havuz = gulleHavuzKur(o.S);
const SAR = OZEL_TOPLAR.find(t => t.id === 'sarapnel').pasifTablo, kiskaclar = [0, 1, 2].map(() => hedefKiskaciKur(o.S));

const ACIKLAMA = {
  kiyamet: 'Dört salvo sırayla atılır. İlk üçü olağan; dördüncüde namlular iki kat alev açar ve isabette Kıyamet Patlaması olur.',
  abis: 'Üçüncü salvodan 0,45 saniye sonra aynı bordadan hayalet yankı salvosu çıkar.',
  gazap: 'Har Barı salvo salvo dolar. İsabet büyür, geminin ardındaki kızıl iz koyulaşır.',
  sarapnel: 'Gülle hedefin üstünde havada patlar, çelik parçalar 100 metre içindeki en yakın gemilere saplanır.'
};
const HIZ = 5; let yol = 0;
let tip = P.get('top') || 'kiyamet', gor = P.get('gorunum') || 'yeni', gul = P.get('gulle') || 'demir', kis = P.has('kiskac'), sv = +P.get('sv') || 5, sayac = 0, T = 0, bekle = .6;
const aile = Object.values(AILE_BY_ID)[0], K = aile.kademeler, ARA = 44;
const sahneler = [];
function gemiKoy(x, z, h, i, yon) {
  const kad = K[Math.min(i, K.length - 1)], mesh = aileNpcGemisi(null, aile.id, kad.kademe, kad.olcek); o.S.add(mesh);
  const s = yeniGemi({ maxHp: 9999, gemiOlcek: kad.olcek, tip: kad.tip, v: 0 }); s.x = x; s.z = z; s.h = h;
  return { mesh, s, x0: x, z0: z, yon };
}
for (const yeni of [false, true]) {
  const z = yeni ? ARA : -ARA;
  sahneler.push({ yeni, z, atan: gemiKoy(-33, z + 6, Math.PI / 2 + .12, 2), hedef: gemiKoy(20, z - 3, Math.PI / 2 - .25, 2), yan: [gemiKoy(38, z - 15, 1.2, 0), gemiKoy(33, z + 17, 1.9, 0)], ek: yeni ? [gemiKoy(66, z - 31, 1.5, 0), gemiKoy(82, z + 27, 1.7, 0)] : [], har: 0, bek: [] });
}
const KOMSU = [[24, -20], [10, 52], [72, -48], [95, 75]]; // Şarapnel'de komşuların hedefe uzaklığı: 31, 53, 87, 121 m
const genis = () => tip === 'sarapnel' && gor === 'yeni';
// Sunucudaki kural: merkezden merkeze yarıçap içindekiler, en yakından, seviyenin hedef sayısı kadar
const sicrayan = s => !genis() ? s.yan : [...s.yan, ...s.ek].map(g => [Math.hypot(g.s.x - s.hedef.s.x, g.s.z - s.hedef.s.z), g]).filter(q => q[0] <= SAR[0].yaricapM).sort((a, b) => a[0] - b[0]).slice(0, SAR[sv - 1].hedefSayi).map(q => q[1]);
yelkenGorselleriHazir(aileYelkenleriniTazele);

const dugme = (yer, ad, deger, al, koy) => {
  const b = Object.assign(document.createElement('button'), { textContent: ad });
  b.onclick = () => { koy(deger); sifirla(); }; b._sec = () => b.classList.toggle('secili', al() === deger); el(yer).append(b); return b;
};
const dugmeler = [
  ...OZEL_TOPLAR.map(t => dugme('toplar', t.kisaAd, t.id, () => tip, v => { tip = v; })),
  ...[['Eski', 'eski'], ['Yeni', 'yeni'], ['Yan yana', 'iki']].map(([a, d]) => dugme('gorunum', a, d, () => gor, v => { gor = v; })),
  ...[['Demir gülle', 'demir'], ['Alevli gülle', 'alevli']].map(([a, d]) => dugme('gulle', a, d, () => gul, v => { gul = v; })),
  dugme('alan', 'Hedef Kıskacı', true, () => kis, () => { kis = !kis; tip = 'sarapnel'; gor = 'yeni'; }),
  ...[1, 3, 5].map(d => dugme('seviye', `Sv.${d}: ${SAR[d - 1].hedefSayi} gemi`, d, () => sv, v => { sv = v; }))
];
for (const s of sahneler) { s.et = Object.assign(document.createElement('div'), { className: 'et', textContent: s.yeni ? 'Yeni' : 'Eski' }); kap.append(s.et); }
const acik = s => gor === 'iki' || (gor === 'yeni') === s.yeni;
function sifirla() {
  sayac = 0; bekle = .7; ofx.temizle(); yazilar.splice(0).forEach(y => y.e.remove());
  for (const s of sahneler) { s.har = 0; s.bek.length = 0; }
  dugmeler.forEach(b => b._sec()); el('bilgi').textContent = ACIKLAMA[tip];
  el('alan').style.display = el('seviye').style.display = tip === 'sarapnel' ? '' : 'none'; yerlesim();
  for (const s of sahneler) for (const g of [s.atan, s.hedef, ...s.yan]) g.mesh.visible = acik(s);
  for (const s of sahneler) for (const g of s.ek) g.mesh.visible = genis();
  for (const s of sahneler) if (s.yeni) { [...s.yan, ...s.ek].forEach((g, i) => { const u = KOMSU[i]; g.s.x = genis() ? 20 + u[0] : g.x0; g.z0 = s.z + (genis() ? u[1] - 3 : i ? 17 : -15); }); } // sonuncusu 121 m'de, menzil dışı
}

const v = new THREE.Vector3(), nm = new THREE.Vector3(), N = 7;
function salvo(s, { yuklu = false, yanki = false } = {}) {
  const a = s.atan.s, h = s.hedef.s, ti = OZEL_TIP[tip], sx = Math.sin(a.h), sz = Math.cos(a.h), guc = yanki ? 1.1 : yuklu ? 1.5 : 1;
  for (let i = 0; i < N; i++) {
    const oran = (i + .5) / N;
    if (!namluUcu(s.atan.mesh, a, 1, oran, 0, nm)) {
      const b = (oran - .5) * 9 * a.gemiOlcek, c = Math.cos(a.h), sn = -Math.sin(a.h);
      nm.set(a.x + c * b + sx * 2.3 * a.gemiOlcek, s.atan.mesh.position.y + 1.1 * a.gemiOlcek, a.z + sn * b + sz * 2.3 * a.gemiOlcek);
    }
    const x = nm.x, y = nm.y, z0 = nm.z, yol0 = yol, gec = (yuklu ? .02 : .035) * i;
    s.bek.push({ k: gec, f: () => {
      const z = z0 - (yol - yol0);
      { fx.namlu(v.set(x, y, z), sx, sz, s.yeni && yuklu, 0, 0, a.gemiOlcek, true, false, s.yeni ? NAMLU_RENKLERI[yanki ? 'yanki' : tip] : undefined); o.namluIsigiYak(x + sx, y + 1, z + sz, 3, .23); }
      const px = h.x + (oran - .5) * 3.5, pz = h.z + (oran - .5) * -9 - HIZ * 1.05;
      const B = havuz.ekle({ ox: x, oz: z, px, pz, h: 5, t: 0, ft: Math.hypot(px - x, pz - z) / 62, dx: sx, dz: sz, yankiAtis: yanki, sahip: 'p' }, y, null, h ? dalga(px, pz, T) + 2 : 2);
      if (B) { B._s = s; B._son = i === N - 1; B._bas = i === 0; B._yuklu = yuklu; B._yanki = yanki; B._o = null; ucan.add(B); if (s.yeni) ofx.gulle(ti, x, y, z, B.px, B.py, B.pz, B.h, B.ft, { guc: yanki ? 1 : guc, hayalet: yanki, sade: gul === 'demir', isi: tip === 'gazap' ? s.har : undefined, t: B.t }); }
    } });
  }
}
// Oyundaki hasar yazısının aynısı (main.js → hasarEkrana)
const yazilar = [];
function hasar(g) { const e = Object.assign(document.createElement('div'), { className: 'hasar', textContent: '💥 -184' }); kap.append(e); yazilar.push({ e, g, t: 0 }); }
function vur(B) {
  const s = B._s, x = B.px, y = B.py, z = B.pz, ti = tip === 'abis' ? 0 : OZEL_TIP[tip];
  if (!s) return;
  const h = s.hedef.s, mx = h.x, mz = h.z;
  if (s.yeni) {
    if (tip === 'sarapnel') { ofx.isabet(3, x, y, z, .62); if (B._bas) ofx.sarapnel(mx, y, mz, sicrayan(s).map(g => ({ x: g.s.x, y: 1.5, z: g.s.z, yon: g.s.h, boy: 24 * g.s.gemiOlcek, vz: -HIZ }))); if (B._bas) sicrayan(s).forEach((g, i) => s.bek.push({ k: .22 + i * .11 + Math.hypot(g.s.x - mx, g.s.z - mz) * .0019, f: () => { fx.parla(g.mesh); hasar(g); } })); return; }
    if (B._yanki) { if (B._bas) ofx.yanki(mx, y, mz); return; }
    ofx.isabet(ti, x, y, z, .72);
    if (B._bas && !B._yuklu && tip !== 'gazap') ofx.salvoIsabet(ti, mx, y, mz);
    if (B._yuklu && B._bas) ofx.kiyamet(mx, y, mz);
    if (tip === 'gazap' && B._bas) ofx.har(mx, y, mz, s.har);
    return;
  }
  // Eski yol: main.js → vurusGeldi ile aynı çağrılar
  v.set(x, y, z);
  fx.patlama(v, T, B._yuklu ? 2.25 : 1.75, 0, 0);
  if (B._yuklu && B._bas) fx.kiyametPatlama(v);
  if (B._yanki) fx.yankiPatlama(v);
  if (tip === 'sarapnel' && B._bas) s.yan.forEach(g => { fx.sarapnelSicrama(x, y + 1.2, z, g.s.x, y + 1.2, g.s.z); fx.parla(g.mesh); hasar(g); });
}
function atesle() {
  sayac++;
  for (const s of sahneler) {
    if (!acik(s)) continue;
    const yuklu = tip === 'kiyamet' && sayac % 4 === 0;
    s.har = tip === 'gazap' ? Math.min(1, s.har + .2) : 0;
    salvo(s, { yuklu });
    if (tip === 'abis' && sayac % 3 === 0) s.bek.push({ k: .45, f: () => salvo(s, { yanki: true }) });
  }
}
el('ates').onclick = atesle;
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); atesle(); } });

const ucan = new Set();
const gulleIzi = (B, ax, ay, az, bx, by, bz) => { if (B._s?.yeni && gul !== 'demir') ofx.iz(OZEL_TIP[tip], ax, ay, az, bx, by, bz, B._yuklu ? 1.5 : 1, B._yanki); };
function adim(g, cizilsin = true) {
  const dt = g * +el('zaman').value; T += dt; yol += HIZ * dt;
  if (el('oto').checked && (bekle -= dt) < 0) { atesle(); bekle = 2.6; }
  for (const s of sahneler) {
    for (let i = s.bek.length - 1; i >= 0; i--) if ((s.bek[i].k -= dt) <= 0) s.bek.splice(i, 1)[0].f();
    if (!acik(s)) continue;
    for (const gm of [s.atan, s.hedef, ...s.yan, ...s.ek]) gm.s.z = gm.z0 - yol, gemiPoz(gm.mesh, gm.s, T, false, dt);
    s.atan.s.harOran = s.yeni ? 0 : s.har;
    if (s.yeni && tip === 'gazap' && s.har >= .3) ofx.harIzi(s.atan.s.x, s.atan.s.z, s.atan.s.h, s.har, dt, s.atan.s.gemiOlcek);
  }
  const { inen } = havuz.adim(dt, null, null);
  for (const B of ucan) { if (!B.aktif || !B._s) { ucan.delete(B); continue; } const n = [B.cx, B.cy, B.cz]; if (B.t > 0 && B._o) gulleIzi(B, ...B._o, ...n); B._o = B.t > 0 ? n : null; }
  for (const B of inen) { vur(B); B._s = null; }
  const f = gor === 'iki' ? { z: 0, g: 176 } : { z: gor === 'yeni' ? ARA : -ARA, g: genis() ? 215 : 128 };
  f.z -= yol;
  o.kameraTakip(genis() ? 40 : 2, f.z + (genis() ? 10 : 0), +P.get('gorus') || f.g, g);
  fx.guncelle(dt, T, null); ofx.guncelle(dt); { const g = genis() && kis ? sicrayan(sahneler[1]) : []; kiskaclar.forEach((k, i) => k.guncelle(dt, !!g[i], g[i]?.s)); } deniz.guncelle(T, o.C, 2, f.z, 400, 600);
  if (!cizilsin) return;
  o.ciz();
  for (let i = yazilar.length - 1; i >= 0; i--) {
    const y = yazilar[i]; if ((y.t += dt) > 1.3) { y.e.remove(); yazilar.splice(i, 1); continue; }
    v.set(y.g.s.x, 18 + y.t * 4, y.g.s.z).project(o.C); y.e.style.left = (v.x + 1) / 2 * kap.clientWidth + 'px'; y.e.style.top = (1 - v.y) / 2 * kap.clientHeight + 'px'; y.e.style.opacity = Math.min(1, (1.3 - y.t) * 3);
  }
  for (const s of sahneler) {
    s.et.style.display = gor === 'iki' ? '' : 'none';
    v.set(-60, 0, s.z - 30 - yol).project(o.C);
    s.et.style.left = (v.x + 1) / 2 * kap.clientWidth + 'px'; s.et.style.top = (1 - v.y) / 2 * kap.clientHeight + 'px';
  }
}
sifirla();
el('zaman').oninput = () => { el('zamanY').textContent = (+el('zaman').value).toLocaleString('tr') + '×'; };
let son = performance.now(), dur = false, fpsT = 0, fpsN = 0;
Object.assign(window, { __dur: x => { dur = x; }, __ates: atesle, __sec: (t, g) => { tip = t || tip; gor = g || gor; sifirla(); }, __sayac: n => { sayac = n; }, __har: n => sahneler.forEach(s => { s.har = n; }), __o: o, __ileri: sn => { for (let i = 0, n = Math.max(1, Math.round(sn * 60)); i < n; i++) adim(1 / 60, i === n - 1); } });
requestAnimationFrame(function don(t) {
  const d = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t;
  if (!dur) adim(d);
  if ((fpsN++, t - fpsT) > 500) { el('fps').textContent = Math.round(fpsN * 1000 / (t - fpsT)) + ' FPS'; fpsN = 0; fpsT = t; }
  requestAnimationFrame(don);
});
