// Orka önizlemesi (yalnız geliştirme): oyunun gerçek denizi, gemisi, ışığı ve kamerası. Oyuna hiçbir şey eklemez.
import { yeniGemi, AYAR } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur } from './render/sahne.js';
import { camDeniziKur, SANTORINI_HAVA } from './render/camDenizi.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { canliKur } from './render/denizCanlisi.js';

const el = id => document.getElementById(id), Q = new URLSearchParams(location.search), kap = el('sahne');
const o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = camDeniziKur(o.S, { santorini: true, adalar: [], hava: SANTORINI_HAVA }); deniz.gorunurAyarla(true); if (deniz.arkaplan) o.S.background = deniz.arkaplan;
const fx = efektlerKur(o.S);

// ---- Gemi: oyundaki gerçek NPC gemisi, gerçek boyu ----
const aile = Object.values(AILE_BY_ID)[+Q.get('aile') || 2], kad = aile.kademeler[Math.min(2, aile.kademeler.length - 1)], mesh = aileNpcGemisi(null, aile.id, kad.kademe, kad.olcek); o.S.add(mesh);
const g = yeniGemi({ maxHp: 9999, gemiOlcek: kad.olcek, tip: kad.tip, v: 0 }); g.x = 0; g.z = 0; g.h = .35; g.v = 12; g.turn = 0;
yelkenGorselleriHazir(aileYelkenleriniTazele);
const suru = await canliKur(o.S, { url: `/canli/${Q.get('tur') || 'orka'}.bin`, koyu: SANTORINI_HAVA.deniz.koyu, acik: SANTORINI_HAVA.deniz.acik, sarsit: o.sarsit });

// ---- Gösteri: orka geminin çevresinde gezer ----
let T = 0, kare = 0, gorus = +Q.get('gorus') || 230, oto = true, adimNo = 0, bekle = 0, serit = -30, tek = null;
const HAR = [['Nefes', 'nefes'], ['Yunuslama', 'yunus3'], ['Sıçrayış', 'sicra'], ['Dalış', 'dalis']];
// Baş orka geminin yanında gösteri yapar; diğerleri kendi başına gezer
const SIRA = [[0, 5], [34, 3, 'nefes'], [38, 2, 'yunus3'], [44, 2, 'sicra'], [38, 5], [-38, 8], [-44, 1, 'sicra'], [-40, 3, 'nefes'], [-36, 1, 'dalis'], [-10, 4, 'suz']];
let bas = null, rast = 77; const rs = () => (rast = (rast * 16807) % 2147483647) / 2147483647;
function basla(i) { adimNo = i % SIRA.length; const a = SIRA[adimNo]; serit = a[0]; bekle = a[1]; if (a[2]) suru.yap(bas, a[2]); }
function doldur(n) { // sürü: gövdeler üst üste binmesin diye aralıklı dağılır, çoğu yetişkin, birkaçı yavru
  while (suru.hepsi.length > n) suru.sil(suru.hepsi[suru.hepsi.length - 1]);
  while (suru.hepsi.length < n) { const i = suru.hepsi.length, a = i * 2.39996, r = i ? 26 * Math.sqrt(i) : 0, c = suru.ekle({ x: g.x + Math.cos(a) * r * 1.25 + (i ? 0 : -30), z: g.z + Math.sin(a) * r * .8 + (i ? 0 : 38), h: g.h + (rs() - .5) * .5, olcek: i % 5 === 4 ? .55 + rs() * .15 : .85 + rs() * .2, faz: rs() }); if (!i) { c.olcek = suru.oran; c.hiz = 1 / Math.sqrt(c.olcek); } c.sn = 1 + rs() * 14; c.rota = c.h; c.a = a; c.r0 = r; }
  bas = suru.hepsi[0] || null;
}
function yonet(dt) {
  const c = Math.cos(g.h), q = -Math.sin(g.h);
  for (const s of suru.hepsi) {
    const dx = s.x - g.x, dz = s.z - g.z, yan = -dx * q + dz * c, on = dx * c + dz * q;
    if (s === bas) { s.hedefH = g.h - Math.atan2(serit - yan, 42); s.hiz = 1 / Math.sqrt(s.olcek) + Math.max(-.18, Math.min(.35, (4 - on) * .010)); if (!suru.mesgul(s)) bekle -= dt; if (oto && bekle <= 0 && !suru.mesgul(s)) basla(adimNo + 1); continue; }
    // gemiyle aynı yöne akar, kendi yerini gevşekçe korur
    const hy = Math.sin(s.a) * s.r0 * .8, hx = Math.cos(s.a) * s.r0 * 1.25; s.hedefH = g.h - Math.atan2(hy - yan, 60) + Math.sin(T * .11 + s.a * 3) * .25; s.hiz = (1 + Math.max(-.25, Math.min(.4, (hx - on) * .006))) / Math.sqrt(s.olcek);
    if (!suru.mesgul(s) && (s.sn -= dt) < 0) { s.sn = 7 + rs() * 16; const k = rs(); suru.yap(s, k < .62 ? 'nefes' : k < .78 ? 'yunus' : k < .86 ? 'yunus3' : k < .95 ? 'sicra' : 'nefes'); }
  }
}
const dugme = (yer, ad, al, koy) => { const b = Object.assign(document.createElement('button'), { textContent: ad }); b.onclick = () => { koy(); taze(); }; b._t = () => b.classList.toggle('secili', al()); el(yer).append(b); return b; };
const tekYap = ad => { oto = false; tek = ad; serit = serit || 38; suru.yap(bas, ad); };
let SAYI = +Q.get('sayi') || 1;
const D = [dugme('hareket', 'Gösteri', () => oto, () => { oto = true; tek = null; basla(0); }), ...HAR.map(([ad, id]) => dugme('hareket', ad, () => tek === id, () => tekYap(id))),
  dugme('kamera', 'Oyun kamerası', () => gorus > 160, () => { gorus = 230; }), dugme('kamera', 'Yakın', () => gorus <= 160, () => { gorus = 110; }),
  ...[0, 1, 10, 50].map(n => dugme('acma', n ? n + ' orka' : 'Orkasız', () => SAYI === n, () => { SAYI = n; doldur(n); }))];
const taze = () => D.forEach(b => b._t());
addEventListener('wheel', e => { gorus = Math.max(80, Math.min(380, gorus + (e.deltaY > 0 ? 18 : -18))); taze(); }, { passive: true });

const ciz = () => o.ciz();
let kx = 0, kz = 0, islem = 0;
function adim(dt, cizilsin = true) {
  T += dt; kare++; g.x += Math.cos(g.h) * g.v * dt; g.z -= Math.sin(g.h) * g.v * dt; g.h += Math.sin(T * .05) * .012 * dt; g.turn = 0;
  const h0 = gemiPoz(mesh, g, T, false, dt); fx.gemiSuIzi(g, h0, T, kare, false, dt, mesh.userData?.boyC || 1);
  yonet(dt); const tc = performance.now(); suru.guncelle(dt, T, o.C, o.R.domElement.height); islem += (performance.now() - tc - islem) * .02;
  const u = !bas || SAYI > 1 && gorus > 160 ? 0 : gorus <= 160 ? .85 : .42, hx = g.x + ((bas?.x ?? 0) - g.x) * u, hz = g.z + ((bas?.z ?? 0) - g.z) * u, k = 1 - Math.exp(-dt * 2.2); kx += (hx - kx) * k + Math.cos(g.h) * g.v * dt * (1 - k); kz += (hz - kz) * k - Math.sin(g.h) * g.v * dt * (1 - k);
  o.kameraTakip(kx, kz, gorus, dt); fx.guncelle(dt, T, null); deniz.guncelle(T, o.C, kx, kz, 400, 600);
  if (cizilsin) ciz();
}
doldur(SAYI); basla(0); kx = g.x; kz = g.z; taze();
adim(1 / 60); await suru.hazirla(o.R, o.C); adim(1 / 60);
let son = performance.now(), dur = Q.has('dur'), fT = son, fN = 0;
Object.assign(window, { __suru: suru, __doldur: n => { SAYI = n; doldur(n); taze(); }, __bas0: () => bas, __islem: () => islem, __o: o, __gemi: mesh, __g: g, __ciz: ciz, __dur: x => { dur = x; son = performance.now(); }, __gorus: x => { gorus = x; }, __bas: basla, __tek: tekYap, __oto: x => { oto = x; }, __serit: x => { serit = x; }, __ileri: (sn, f = 60) => { for (let i = 0, n = Math.max(1, Math.round(sn * f)); i < n; i++) adim(1 / f, i === n - 1); }, __T: () => T, __adim: adim });
requestAnimationFrame(function don(t) {
  const dt = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t; if (!dur) adim(dt);
  if (++fN, t - fT > 500) { el('fps').textContent = Math.round(fN * 1000 / (t - fT)) + ' FPS'; fN = 0; fT = t; }
  requestAnimationFrame(don);
});
if (Q.has('olc')) import('./canliOlc.js').then(m => m.olc(`http://127.0.0.1:${+Q.get('olc')}/log`));
