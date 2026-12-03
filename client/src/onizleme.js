import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenGuncelle, govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir } from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';

// Birebir oyun içi Three.js 3D Gemi Oluşturma Simülasyonu:
// YALNIZCA Koyu Lagün denizi + Sol: Mevcut Fırkateyn vs. Sağ: 5 Farklı 3D Yelken Mimarisi (ana oyundan tamamen bağımsız!)
const wrap = document.getElementById('wrap');
const { S, C, kameraTakip, ciz } = sahneKur(wrap, { genislik: () => innerWidth, yukseklik: () => innerHeight });
const deniz = denizKur(S);
const fx = efektlerKur(S);

const SIYAH_BOYA = { id: 'komur', ad: 'Kömür Siyahı', govde: '#121417', guverte: '#1b1e23', serit: '#d2a238', susleme: '#ebb94a', direk: '#0d0f12' };
const PAKETLER = {
  kizil_korsan:  { gorselId: 'kizil_korsan',  temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken: { gorselId: 'zumrut_kraken', temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka: { gorselId: 'obsidyen_anka', temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' }
};
const STIL_ADLARI = {
  amiral_piramit: ['1 · İmparatorluk Kalyonu', '3 Katlı Piramit Yelken + İki Dev Yan Hız Kanadı + Çift Flok'],
  ejder_kanat:    ['2 · Ejder Kanadı', 'Alt Eteği Derin Kemerli & Hilal Serenli Kanatlar + Ara Yelkenler + Burun Yelkeni'],
  latin_korsan:   ['3 · Akdeniz Kadırgası / Xebec', 'Ön & Arkada Dev Eğik Latin Yelkenleri + Ortada 2 Katlı Savaş Yelkeni'],
  dort_direk:     ['4 · 4 Direkli Dev Savaş Fırkateyni', 'Aynı Gövdede 4 Direk × 2 Kat (8 Yelken) + 3\'lü Flok + Burun Yelkeni'],
  klasik:         ['0 · Mevcut Klasik', 'Mevcut 3 Direkli Tek Kat Yelkenler']
};

const durum = {
  stil: 'amiral_piramit',
  govdeOlcek: 1.14,  // Sabit siyah gövde!
  yelkenOlcek: 1.30,
  kavis: 1.10,
  paketId: 'obsidyen_anka',
  fl: 0.04,
  zoom: 142,
  yaw: 0.52,
  otoDon: false,
  izAcik: true
};

// Sol referans gemisi: oyundaki mevcut Büyük Fırkateyn (sabit gövde 1.14×, klasik yelkenler)
const solGemi = gemiYap({ yelkenStil: 'klasik', yelkenOlcek: 1 });
solGemi.grup.scale.setScalar(1.14);
S.add(solGemi.grup);

// Sağ yeni tasarım gemisi: aynı gövde üstünde seçilen 3D yelken mimarisi canlı yeniden kurulur!
let sagGemi = null;
function sagGemiKur() {
  if (sagGemi) S.remove(sagGemi.grup);
  sagGemi = gemiYap({ yelkenStil: durum.stil, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis });
  sagGemi.grup.scale.setScalar(durum.govdeOlcek);
  S.add(sagGemi.grup);
}

function gorunumUygula() {
  govdeBoyaUygula(SIYAH_BOYA);
  const p = PAKETLER[durum.paketId] || PAKETLER.obsidyen_anka;
  yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}

sagGemiKur();
gorunumUygula();
yelkenGorselleriHazir(() => gorunumUygula());

const sSol = { x: -24, z: 6, h: durum.yaw, v: 11, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.14 };
const sSag = { x: 14,  z: -6, h: durum.yaw, v: 11, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };

// ---- Sağ Panel Kontrolleri ----
const slG = document.getElementById('sl-govde');
const slY = document.getElementById('sl-yelken');
const slK = document.getElementById('sl-kavis');
const slZ = document.getElementById('sl-zoom');
const cbDon = document.getElementById('cb-don');
const cbIz = document.getElementById('cb-iz');

function uiGuncelle() {
  const [ad, aciklama] = STIL_ADLARI[durum.stil] || STIL_ADLARI.amiral_piramit;
  document.getElementById('v-govde').textContent = durum.govdeOlcek.toFixed(2) + '×';
  document.getElementById('v-yelken').textContent = '×' + durum.yelkenOlcek.toFixed(2);
  document.getElementById('v-kavis').textContent = durum.kavis.toFixed(2) + '×';
  document.getElementById('v-zoom').textContent = durum.zoom + ' m' + (durum.zoom === 142 ? ' (Oyun İçi)' : '');
  document.getElementById('st-ad').textContent = ad;
  document.getElementById('st-kod').textContent = `${durum.stil} · Yelken ×${durum.yelkenOlcek.toFixed(2)} · Kavis ${durum.kavis.toFixed(2)}× · Gövde ${durum.govdeOlcek.toFixed(2)}×`;
  document.getElementById('yeni-rozet').innerHTML =
    `SAĞ: ${ad.toUpperCase()} · Yelken ×${durum.yelkenOlcek.toFixed(2)}` +
    `<small>Gövde ${durum.govdeOlcek.toFixed(2)}× · ${aciklama}</small>`;
}

document.querySelectorAll('#stil-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.stil = btn.dataset.stil;
  document.querySelectorAll('#stil-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  sagGemiKur();
  uiGuncelle();
}));

slG.addEventListener('input', () => {
  durum.govdeOlcek = +slG.value;
  sSag.gemiOlcek = durum.govdeOlcek;
  if (sagGemi) sagGemi.grup.scale.setScalar(durum.govdeOlcek);
  uiGuncelle();
});
slY.addEventListener('input', () => {
  durum.yelkenOlcek = +slY.value;
  sagGemiKur();
  uiGuncelle();
});
slK.addEventListener('input', () => {
  durum.kavis = +slK.value;
  sagGemiKur();
  uiGuncelle();
});
slZ.addEventListener('input', () => { durum.zoom = +slZ.value; uiGuncelle(); });
cbDon.addEventListener('change', () => { durum.otoDon = cbDon.checked; });
cbIz.addEventListener('change', () => { durum.izAcik = cbIz.checked; });

document.querySelectorAll('#paket-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.paketId = btn.dataset.paket;
  document.querySelectorAll('#paket-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  gorunumUygula();
}));

document.querySelectorAll('#float-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.fl = +btn.dataset.fl;
  document.querySelectorAll('#float-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  gorunumUygula();
}));

// Fare sürüklemesiyle gemileri çevir + tekerlekle zoom yap
let surukle = false, sonX = 0;
wrap.addEventListener('pointerdown', e => { surukle = true; sonX = e.clientX; });
window.addEventListener('pointermove', e => {
  if (!surukle) return;
  durum.yaw -= (e.clientX - sonX) * 0.009;
  sonX = e.clientX;
});
window.addEventListener('pointerup', () => { surukle = false; });
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  durum.zoom = Math.max(72, Math.min(185, Math.round(durum.zoom + (e.deltaY > 0 ? 8 : -8))));
  slZ.value = durum.zoom;
  uiGuncelle();
}, { passive: false });

uiGuncelle();

const saat = new THREE.Clock();
let T = 0, fr = 0, seyirX = 0, seyirZ = 0;
function dongu() {
  const dt = Math.min(saat.getDelta(), .05);
  T += dt; fr++;
  if (durum.otoDon) durum.yaw += dt * 0.45;

  const hiz = durum.izAcik ? 10.5 : 0;
  const cx = Math.cos(durum.yaw), sn = -Math.sin(durum.yaw);
  seyirX += cx * hiz * dt;
  seyirZ += sn * hiz * dt;

  sSol.x = seyirX - 24; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
  sSag.x = seyirX + 12; sSag.z = seyirZ - 4; sSag.h = durum.yaw; sSag.v = hiz;

  const hSol = gemiPoz(solGemi.grup, sSol, T, false, dt);
  const hSag = gemiPoz(sagGemi.grup, sSag, T, false, dt);
  yelkenGuncelle(solGemi, sSol, T, fr);
  yelkenGuncelle(sagGemi, sSag, T, fr);

  if (durum.izAcik) {
    fx.gemiSuIzi(sSol, hSol, T, fr, false, dt);
    fx.gemiSuIzi(sSag, hSag, T, fr, false, dt);
  }
  fx.guncelle(dt, T);
  deniz.guncelle(T, C, seyirX, seyirZ);
  kameraTakip(seyirX + 8, seyirZ + 2, durum.zoom, dt, 0, 0);
  ciz();
  requestAnimationFrame(dongu);
}
dongu();
