// Gemi patlaması önizlemesi (yalnız geliştirme): solda oyunun bugünkü patlaması, sağda aynı ateş ve duman + kayıtlı su. Oyuna hiçbir şey eklemez.
import * as THREE from 'three';
import { yeniGemi } from '../../shared/sim.js';
import { AILE_BY_ID } from '../../shared/aileler.js';
import { sahneKur, KAMERA_SAG } from './render/sahne.js';
import { camDeniziKur, SANTORINI_HAVA } from './render/camDenizi.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { aileNpcGemisi, aileYelkenleriniTazele } from './render/yaratiklar.js';
import { efektlerKur } from './render/efektler.js';
import { kritikV41Kur, BATIS_TURLERI } from './render/kritikV41.js';
import { batisSuKur } from './render/batisSu.js';
import { sesKur } from './ses.js';
import { kayitliSuKur } from './render/kayitliSu.js';

const el = id => document.getElementById(id), Q = new URLSearchParams(location.search), kap = el('sahne'), o = sahneKur(kap, { genislik: () => kap.clientWidth, yukseklik: () => kap.clientHeight });
const deniz = camDeniziKur(o.S, { santorini: true, adalar: [], hava: SANTORINI_HAVA }); deniz.gorunurAyarla(true); if (deniz.arkaplan) o.S.background = deniz.arkaplan;
const fx = efektlerKur(o.S), v41 = kritikV41Kur({ S: o.S, C: o.C, fx, ses: sesKur() }), batis = batisSuKur(o.S), DENIZ = { deniz: true };
const su = await kayitliSuKur(o.S, { koyu: SANTORINI_HAVA.deniz.koyu, acik: SANTORINI_HAVA.deniz.acik });

// Oyundaki zincirin aynısı (main.js, fx.gemiPatlamasi) ve yenisi: ateş, duman, tahta aynı; yalnız su değişir
const BUGUN = (mesh, t, m) => { fx.gemiPatlamasi(mesh, t, m, true); v41.final(mesh, m, { g: 0, gC: 0, benimVurus: false, sec: DENIZ }); batis.ac(mesh.position.x, mesh.position.z, m, .85); };
const suAc = (mesh, ek) => su.ac(mesh.position.x, mesh.position.z, mesh.rotation.y, Math.min(1.7, Math.max(.8, mesh.userData?.boyC || 1)), ek);
const YENI = (mesh, t, m) => { fx.gemiPatlamasi(mesh, t, m, true); suAc(mesh); };

// Son vuruş kritikse oyun ayrı bir zincir oynatır (main.js, npcKritikBatmaOynat): fünye, .48 sn sonra infilak, gemi parçalanır, kısa ağır çekim
let turNo = 0;
const KRITIK = (g, yeni) => { const { mesh, m } = g, tur = Object.keys(BATIS_TURLERI)[turNo % 3]; fx.kritikBatma(mesh, T, m, { dogalSu: true, onTak(i) { v41.tak(mesh, i); }, onArtci() { v41.artci(mesh); }, onFinal() { g.parcalandi = !!v41.final(mesh, m, { g: 0, gC: 0, benimVurus: true, tur, su: yeni ? { ac: q => suAc(q, { ort: false }), parca: (x, z, k) => su.parca(x, z, k) } : null }); } }); };

const AILELER = Object.values(AILE_BY_ID), GEMI = [['Küçük gemi', 0], ['Orta gemi', 1], ['Büyük gemi', 9]]; let gemiNo = 1, taraf = -1, gorus = 230, ACI = .35;
let filo = []; const etiket = ['Bugünkü', 'Yeni'].map(ad => { const e = Object.assign(document.createElement('div'), { className: 'et', textContent: ad }); kap.after(e); return e; });
let kritik = false, suT = 0; const oynat = (g, yeni) => kritik ? KRITIK(g, yeni) : (yeni ? YENI : BUGUN)(g.mesh, T, g.m);
function diz(liste) { v41.temizle(); // [x, z, h, yeni mi]
  for (const g of filo) { o.S.remove(g.mesh); } const a = AILELER[2], k = a.kademeler[Math.min(GEMI[gemiNo][1], a.kademeler.length - 1)];
  filo = liste.map(([x, z, h, yeni]) => { const mesh = aileNpcGemisi(null, a.id, k.kademe, k.olcek), s = yeniGemi({ maxHp: k.maxHp, gemiOlcek: k.olcek, tip: k.tip, v: 0 }); Object.assign(s, { x, z, h }); o.S.add(mesh); return { mesh, s, yeni, m: k.tip === 'boss' ? 1.45 : k.tip === 'buyuk' ? 1.22 : 1 }; });
}
let T = 0, kare = 0, patladi = false, sayac = 1.2, oto = true;
const EN = () => innerWidth / innerHeight, GOR = () => taraf < 0 && filo.length < 3 ? Math.max(gorus, 118 / EN()) : gorus, ARA = () => Math.min(gorus > 160 ? 58 : 44, GOR() * EN() * .25); // dar pencerede iki gemi de sığar
const YAN = new THREE.Vector2(KAMERA_SAG.x, KAMERA_SAG.z).normalize().negate(); // ekranda aynı hizada dursunlar
const kur = () => { const a = ARA(); diz([[-a * YAN.x, -a * YAN.y, ACI, false], [a * YAN.x, a * YAN.y, ACI, true]]); patladi = false; sayac = 1.2; };
function patlat() { if (patladi) kur(); patladi = true; sayac = 0; adim(1 / 60, false); filo.forEach((g, i) => { if (taraf >= 0 && taraf !== i && filo.length === 2) return; g.s.hp = 0; g.s.dead = 0; oynat(g, g.yeni); }); turNo++; }
const dugme = (yer, ad, al, koy) => { const b = Object.assign(document.createElement('button'), { textContent: ad }); b.onclick = () => { koy(); taze(); }; b._t = () => b.classList.toggle('secili', al()); el(yer).append(b); return b; };
const D = [...[['Normal batış', false], ['Kritik batış', true]].map(([ad, k]) => dugme('tur', ad, () => kritik === k, () => { kritik = k; kur(); })), ...[['Yan yana', -1], ['Bugünkü', 0], ['Yeni', 1]].map(([ad, i]) => dugme('taraf', ad, () => taraf === i, () => { taraf = i; kur(); })), ...[['Oyun kamerası', 380], ['Orta', 230], ['Yakın', 130]].map(([ad, g]) => dugme('kamera', ad, () => gorus === g, () => { gorus = g; kur(); })), ...GEMI.map(([ad], i) => dugme('gemi', ad, () => gemiNo === i, () => { gemiNo = i; kur(); }))], taze = () => D.forEach(b => b._t());
el('patlat').onclick = patlat; el('oto').onclick = () => { oto = !oto; el('oto').classList.toggle('secili', oto); }; addEventListener('wheel', e => { gorus = Math.max(70, Math.min(380, gorus + (e.deltaY > 0 ? 18 : -18))); taze(); }, { passive: true });

const v = new THREE.Vector3(); let kx = 0, kz = 0;
function adim(gdt, cizilsin = true) {
  const dt = gdt * +el('zaman').value; T += dt; kare++; const k = v41.guncelle(dt, T); batis.guncelle(dt * k, T); suT += dt * k; su.guncelle(suT); // kritik anda ağır çekim suya da işler
  for (const g of filo) { if (g.s.hp <= 0) g.s.dead += dt; gemiPoz(g.mesh, g.s, T, false, dt); if (g.parcalandi) g.mesh.visible = false; else if (g.s.hp > 0 || g.s.dead < 3.25) fx.gemiSuIzi?.(g.s, 0, T, kare, false, dt, g.mesh.userData?.boyC || 1); }
  if (oto && filo.length === 2) { sayac += patladi ? dt : -dt; if (patladi ? sayac > (kritik ? 7.4 : 6.6) : sayac < 0) { if (patladi) kur(); else patlat(); } }
  const hu = taraf < 0 ? 0 : taraf ? ARA() : -ARA(), yk = 1 - Math.exp(-gdt * 5); kx += (hu * YAN.x - kx) * yk; kz += (hu * YAN.y - kz) * yk; o.kameraTakip(kx, kz, GOR(), gdt); fx.guncelle(dt * k, T, null); deniz.guncelle(T, o.C, kx, kz, 400, 600); if (!cizilsin) return; o.ciz();
  etiket.forEach((e, i) => { const g = filo[i]; e.hidden = filo.length !== 2 || taraf >= 0 && taraf !== i; if (e.hidden) return; v.set(g.s.x, 0, g.s.z).project(o.C); e.style.left = (v.x + 1) / 2 * innerWidth + 'px'; e.style.top = Math.max(14, (1 - v.y) / 2 * innerHeight - innerHeight * 62 / GOR()) + 'px'; });
}
kur(); taze(); yelkenGorselleriHazir(aileYelkenleriniTazele); adim(1 / 60); await su.hazirla(o.R, o.C);
let son = performance.now(), dur = Q.has('dur'), fT = son, fN = 0;
Object.assign(window, { __o: o, __su: su, __fx: fx, __patlat: patlat, __kur: kur, __diz: diz, __filo: () => filo, __adim: adim, __T: () => T, __sag: YAN, __hepsi: mod => { for (const g of filo) { g.s.hp = 0; g.s.dead = 0; if (mod) oynat(g, mod === 2); } }, __kritik: x => { kritik = x; kur(); taze(); }, __yer: () => filo.map(g => { v.set(g.s.x, 6, g.s.z).project(o.C); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }), __oto: x => { oto = x; }, __gorus: x => { gorus = x; }, __aci: x => { ACI = x; kur(); }, __taraf: i => D[i + 3].click(), __gemi: i => { gemiNo = i; kur(); taze(); }, __dur: x => { dur = x; son = performance.now(); }, __ileri: (sn, f = 60) => { for (let i = 0, n = Math.max(1, Math.round(sn * f)); i < n; i++) adim(1 / f, i === n - 1); }, __hazir: true });
requestAnimationFrame(function don(t) { const dt = Math.min(.05, Math.max(0, (t - son) / 1000)); son = t; if (!dur) adim(dt); if (++fN, t - fT > 500) { el('fps').textContent = Math.round(fN * 1000 / (t - fT)) + ' FPS'; fN = 0; fT = t; } requestAnimationFrame(don); });
