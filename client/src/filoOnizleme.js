// Filo kısaltması önizlemesi (yalnız geliştirme): oyunun gerçek sahnesi ve kendi isim plakası (canCubugu) üstünde
// seçilen Kılıçlı Kalkan arması gösterilir. Ana oyuna bağlı değildir.
import * as THREE from 'three';
import { salvo, yeniGemi } from '../../shared/sim.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { sahneKur, KAMERA_YUKARI } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiPoz, yelkenGorselleriHazir } from './render/gemi.js';
import { uzakKaptanGemisi, uzakKaptanYelkenGuncelle, uzakYelkenOnbellegiTemizle } from './render/yaratiklar.js';
import { efektlerKur, canCubugu, canCubuguKameraAyarla } from './render/efektler.js';
import { gulleHavuzKur } from './render/gulleHavuz.js';
import { namluUcu } from './render/namlular.js';
import { filoArma, FILO_RENKLERI, kisaltmaTemizle } from './filoArma.js';
import oyunHtml from '../index.html?raw';

const el = id => document.getElementById(id);
// Plaka stilleri kopyalanmaz, oyundan okunur: oyun değişirse önizleme de değişir
el('oyun-plaka').textContent = oyunHtml.slice(oyunHtml.indexOf('.gemi-etiket{'), oyunHtml.indexOf('}', oyunHtml.indexOf('.ge-guverteler img.inci')) + 1);

const D = { kisi: 3, detay: true, mesgul: false, renk: { biz: '#27b9cf', rakip: '#8e55d8' } };
const sahneEl = el('sahne'), katman = el('katman'), cv = el('deniz'), cizim = cv.getContext('2d');

// ---------------- 3D sahne ----------------
const o3 = sahneKur(el('motor'), { genislik: () => sahneEl.clientWidth, yukseklik: () => sahneEl.clientHeight, pikselOrani: 1.5, golgeBoyu: 1024 });
const deniz = denizKur(o3.S), fx = efektlerKur(o3.S), havuz = gulleHavuzKur(o3.S);
const HIZ = 7, v3 = new THREE.Vector3();
const FILO_AD = ['Kara Reis', 'Poyraz', 'Deniz Kurdu', 'Tuzlu Barba', 'Fırtına', 'Demir Pençe', 'Mavi Yelken', 'Gece Feneri', 'Son Dalga', 'Kılıç'];
const RAKIP_AD = ['Kızıl Kaptan', 'Karabatak', 'Zehir', 'Çakal', 'Kor', 'Baykuş', 'Yarasa', 'Engerek', 'Kanca', 'Duman'];
// Konumlar [ileri, ekranda aşağı]
const YER = {
  3: { f: [[0, -10], [-60, -10], [54, -14]], r: [[2, 42], [-54, 42], [56, 30]] },
  10: {
    f: [[0, -22], [-54, -18], [54, -16], [-108, -24], [108, -22], [-26, -58], [28, -60], [-80, -62], [82, -58], [116, -78]],
    r: [[0, 32], [-54, 36], [54, 34], [-108, 30], [108, 32], [-28, 76], [26, 74], [-80, 72], [80, 76], [-112, 62]]
  }
};
const GORUS = { 3: 104, 10: 190 }, KAMERA_Z = { 3: -13, 10: -10 };

let gemiler = [], T = 0, kare = 0, merkez = 0;
const filo = () => gemiler.filter(g => !g.rakip), rakipler = () => gemiler.filter(g => g.rakip);

function gemiEkle(ad, yer, rakip, i) {
  const model = GEMI_MODELLERI.find(m => m.id === (!rakip && !i ? 'sancak_amiral' : ['kalyon', 'korvet', 'salopa'][i % 3])) || GEMI_MODELLERI[0];
  const opt = { gemiModeli: model.id, yelkenPaket: rakip ? 'kizil_korsan' : 'elit_gemi', yelkenFloat: .04 };
  const mesh = uzakKaptanGemisi(null, opt);
  o3.S.add(mesh);
  const s = yeniGemi({ x: merkez + yer[0], z: yer[1], h: 0, v: HIZ, maxHp: model.maxHp, hp: model.maxHp, gemiOlcek: model.olcek || 1 });
  s.ph = i * 1.7 + (rakip ? .8 : 0);
  canCubuguKameraAyarla(o3.C, katman);
  const can = canCubugu(null, { tip: !rakip && !i ? 'oyuncu' : 'uzak', ad, maxCan: model.maxHp });
  const kok = katman.lastElementChild, arma = document.createElement('span');
  can.grupAyarla(!rakip);
  kok.firstElementChild.classList.toggle('rakipF', rakip);
  arma.className = 'filo-arma';
  kok.querySelector('.ge-ust').append(arma);
  return { ad, opt, mesh, s, yer, rakip, olcek: model.olcek || 1, kilitli: false, can, kok, arma };
}

function sahneyiDiz() {
  for (const g of gemiler) { o3.S.remove(g.mesh); fx.kurdeleGizle(g.s); havuz.kaynakTemizle(g); g.can.sil(); }
  const y = YER[D.kisi];
  gemiler = [...y.f.map((p, i) => gemiEkle(FILO_AD[i], p, false, i)), ...y.r.map((p, i) => gemiEkle(RAKIP_AD[i], p, true, i))];
  adlariYaz(); detayYaz();
}
function adlariYaz() {
  for (const t of ['biz', 'rakip']) {
    const kisa = kisaltmaTemizle(el('k-' + t).value);
    const svg = kisa ? filoArma(kisa, D.renk[t]) : '', y = el('y-' + t), ad = document.createElement('span');
    ad.textContent = el('i-' + t).value.trim(); y.innerHTML = svg; y.append(ad);
    for (const g of gemiler) if (g.rakip === (t === 'rakip')) g.arma.innerHTML = svg;
  }
}
for (const t of ['biz', 'rakip']) {
  el('r-' + t).innerHTML = FILO_RENKLERI.map(([ad, h]) => `<button class="renk" style="--r:${h}" data-h="${h}" title="${ad}" aria-label="${ad}"></button>`).join('');
  const isaretle = () => el('r-' + t).querySelectorAll('.renk').forEach(b => { const a = b.dataset.h === D.renk[t]; b.classList.toggle('aktif', a); b.setAttribute('aria-pressed', a); });
  el('r-' + t).onclick = e => { const b = e.target.closest('[data-h]'); if (b) { D.renk[t] = b.dataset.h; isaretle(); adlariYaz(); } };
  el('i-' + t).oninput = adlariYaz;
  el('k-' + t).oninput = e => { if (!e.isComposing) e.target.value = kisaltmaTemizle(e.target.value); adlariYaz(); };
  isaretle();
}
function detayYaz() {
  gemiler.forEach((g, i) => {
    const lider = i === 0 || i === D.kisi; // iki filonun ilk gemisi
    g.can.pvpSeriAyarla(D.detay && lider ? (g.rakip ? 6 : 3) : 0);
    g.can.guverteAyarla(D.detay ? (lider ? [1, 1, 2, 2, 2, 2] : [1, 2]) : []);
  });
}

// ---------------- Olaylar ----------------
// Bekleme sahne saatiyle işler: kare hızı düşse de top ve can barı birlikte gider
let bekleyen = [], nesil = 0;
const bekle = ms => new Promise(ok => bekleyen.push({ t: T + ms / 1000, ok }));
function bekleyenleriIsle() {
  const hazir = bekleyen.filter(b => b.t <= T);
  if (hazir.length) { bekleyen = bekleyen.filter(b => b.t > T); hazir.forEach(b => b.ok()); }
}
function atesEt(a, h) {
  for (const b of salvo(a.s.x, a.s.z, a.s.h, h.s.x + HIZ * .9, h.s.z, a.rakip ? 'e' : 'p', Math.random, 0, false, 1, 'demir', 5)) havuz.ekle(b, 2.4, 2.2, a);
}
async function savas() {
  if (D.mesgul) return;
  const n = nesil, f = filo(), r = rakipler();
  D.mesgul = el('b-savas').disabled = true;
  r[0].kilitli = true;
  for (let tur = 0; tur < 3 && n === nesil; tur++) {
    for (let i = 0; i < 3; i++) { atesEt(f[i], r[i]); atesEt(r[i], f[i]); }
    await bekle(1000);
    for (let i = 0; i < 3; i++) { r[i].s.hp -= r[i].s.maxHp * (i ? .18 : .27); f[i].s.hp -= f[i].s.maxHp * .1; }
    await bekle(900);
  }
  await bekle(1800);
  if (n === nesil) for (const g of gemiler) { g.s.hp = g.s.maxHp; g.kilitli = false; }
  D.mesgul = el('b-savas').disabled = false;
}
el('b-savas').onclick = savas;
el('b-detay').onclick = e => { D.detay = !D.detay; e.currentTarget.classList.toggle('aktif', D.detay); e.currentTarget.setAttribute('aria-pressed', D.detay); detayYaz(); };
const secici = (id, fn) => el(id).addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  el(id).querySelectorAll('.btn').forEach(x => x.classList.toggle('aktif', x === b)); fn(b.dataset.v);
});
secici('g-boy', v => { D.kisi = +v; nesil++; sahneyiDiz(); });
secici('g-renk', v => katman.classList.toggle('kizilRakip', v === 'kizil'));

// ---------------- Döngü ----------------
function adim(dt) {
  T += dt; kare++; merkez += HIZ * dt;
  bekleyenleriIsle();
  for (const g of gemiler) {
    const s = g.s;
    s.h = Math.sin(T * .4 + s.ph) * .07; s.turn = Math.cos(T * .4 + s.ph) * .06;
    s.x = merkez + g.yer[0] + Math.sin(T * .31 + s.ph) * 1.6; s.z = g.yer[1] + Math.sin(T * .23 + s.ph) * 1.2;
    g.eh = gemiPoz(g.mesh, s, T, false, dt);
    fx.gemiSuIzi(s, g.eh, T, kare, false, dt, g.mesh.userData.boyC || 1);
  }
  const { cikan, inen } = havuz.adim(dt, null, (B, ...p) => fx.gulleIzi(...p, B.kaynak?.rakip, B.agir), null, B => {
    const a = B.kaynak;
    if (a && namluUcu(a.mesh, a.s, B.sg, Math.random(), 0, v3)) { B.ox = B.cx = v3.x; B.oy = B.cy = v3.y; B.oz = B.cz = v3.z; }
  });
  for (const B of cikan) {
    fx.namlu(v3.set(B.ox, B.oy, B.oz), 0, B.sg, false, HIZ, 0, 1);
    o3.namluIsigiYak(B.ox, B.oy + 1, B.oz + B.sg * 1.3, 2, .14);
  }
  for (const B of inen) fx.sicrama(v3.set(B.px, B.py, B.pz));
  o3.kameraTakip(merkez, KAMERA_Z[D.kisi], GORUS[D.kisi], dt, .001); // sıfırdan farklı kayma ileri bakışı kapatır
  fx.guncelle(dt, T, null);
  deniz.guncelle(T, o3.C, merkez, 0, 400, 600);
  o3.ciz();
}
function ekranaBas(dt) {
  const kay = o3.R.domElement;
  o3.C.updateMatrixWorld();
  const w = sahneEl.clientWidth, h = sahneEl.clientHeight;
  if (cv.width !== kay.width || cv.height !== kay.height) { cv.width = kay.width; cv.height = kay.height; }
  cizim.drawImage(kay, 0, 0);
  for (const g of gemiler) {
    const yuk = 17.5 * g.olcek; // oyundaki canBariOturt ile aynı yükseklik
    v3.set(g.s.x + KAMERA_YUKARI.x * yuk, g.eh + 2.5 + KAMERA_YUKARI.y * yuk, g.s.z + KAMERA_YUKARI.z * yuk);
    g.can.s.position.copy(v3); g.can.guncelle(g.s.hp / g.s.maxHp, dt, { kilitli: g.kilitli });
    v3.project(o3.C);
    // canCubugu pencereye göre yerleştirir; burada sahnenin ölçüsüne çevrilir
    g.kok.style.transform = `translate3d(${((v3.x + 1) / 2 * w).toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px,0)`;
  }
}
sahneyiDiz();
yelkenGorselleriHazir(() => { uzakYelkenOnbellegiTemizle(); for (const g of gemiler) uzakKaptanYelkenGuncelle(g.mesh, g.opt); });
let son = performance.now();
requestAnimationFrame(function don(t) {
  const dt = Math.min(.05, Math.max(.001, (t - son) / 1000)); son = t;
  adim(dt); ekranaBas(dt);
  requestAnimationFrame(don);
});
// Deneme kolu: sahneyi kare beklemeden ileri sarar
window.__filo = { D, get gemiler() { return gemiler; }, async ilerlet(sn) { for (let i = 0; i < sn * 20; i++) { adim(.05); ekranaBas(.05); for (let j = 0; j < 6; j++) await null; } } };
