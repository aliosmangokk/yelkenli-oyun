import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import { gemiYap, gemiPoz, yelkenGuncelle, govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir } from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';

// Birebir oyun içi Three.js 3D sahnesi: YALNIZCA Koyu Lagün denizi + Mevcut Büyük Fırkateyn vs. Yeni Büyük Gemi!
// Sıfır NPC, ada, top, ses, WebSocket, envanter — <0.2 sn açılış, 120 FPS canlı önizleme.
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

const durum = {
  govdeOlcek: 1.32,
  yelkenOlcek: 1.20,
  ciftKat: false,
  paketId: 'kizil_korsan',
  fl: 0.04,
  zoom: 142,
  yaw: 0.45,
  otoDon: false,
  izAcik: true
};

// Sol referans gemisi: oyundaki mevcut Büyük Fırkateyn (1.14× gövde, 1.00× standart yelken)
const solGemi = gemiYap();
solGemi.grup.scale.setScalar(1.14);
S.add(solGemi.grup);

// Sağ yeni gemi: gövde + ekstra yelken ölçeği + opsiyonel 2 katlı yelken canlı yeniden kurulur!
let sagGemi = null;
function sagGemiKur() {
  if (sagGemi) S.remove(sagGemi.grup);
  sagGemi = gemiYap({ yelkenOlcek: durum.yelkenOlcek, ciftKat: durum.ciftKat });
  sagGemi.grup.scale.setScalar(durum.govdeOlcek);
  S.add(sagGemi.grup);
}

function gorunumUygula() {
  govdeBoyaUygula(SIYAH_BOYA);
  const p = PAKETLER[durum.paketId] || PAKETLER.kizil_korsan;
  yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}

sagGemiKur();
gorunumUygula();
yelkenGorselleriHazir(() => gorunumUygula());

// Gemi simülasyon durumları (sadece dalga + su izi hareketi için hafif durum)
const sSol = { x: -24, z: 6, h: durum.yaw, v: 11, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.14 };
const sSag = { x: 14,  z: -6, h: durum.yaw, v: 11, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };

// ---- Sağ Panel Kontrolleri ----
const slG = document.getElementById('sl-govde');
const slY = document.getElementById('sl-yelken');
const slZ = document.getElementById('sl-zoom');
const cbCift = document.getElementById('cb-cift');
const cbDon = document.getElementById('cb-don');
const cbIz = document.getElementById('cb-iz');

function uiGuncelle() {
  document.getElementById('v-govde').textContent = durum.govdeOlcek.toFixed(2) + '×';
  document.getElementById('v-yelken').textContent = '×' + durum.yelkenOlcek.toFixed(2);
  document.getElementById('v-zoom').textContent = durum.zoom + ' m' + (durum.zoom === 142 ? ' (Oyun İçi)' : '');
  const toplamYel = durum.govdeOlcek * durum.yelkenOlcek;
  const gFark = Math.round(((durum.govdeOlcek / 1.14) - 1) * 100);
  const yFark = Math.round(((toplamYel / 1.14) - 1) * 100);
  document.getElementById('st-toplam').textContent = toplamYel.toFixed(2) + '×';
  document.getElementById('st-fark').textContent = `+${gFark}% Gövde · +${yFark}% Yelken`;
  document.getElementById('st-kod').textContent = `Gövde ${durum.govdeOlcek.toFixed(2)}× · Yelken ×${durum.yelkenOlcek.toFixed(2)}${durum.ciftKat ? ' · 2 Kat' : ''}`;
  document.getElementById('yeni-rozet').innerHTML =
    `SAĞ: YENİ BÜYÜK GEMİ · Gövde ${durum.govdeOlcek.toFixed(2)}× · Yelken ×${durum.yelkenOlcek.toFixed(2)}${durum.ciftKat ? ' (2 Kat)' : ''}` +
    `<small>Birebir oyun motoru · Aynı Koyu Lagün denizi &amp; 55° 2.5D kamera</small>`;
}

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
cbCift.addEventListener('change', () => {
  durum.ciftKat = cbCift.checked;
  sagGemiKur();
  uiGuncelle();
});
slZ.addEventListener('input', () => { durum.zoom = +slZ.value; uiGuncelle(); });
cbDon.addEventListener('change', () => { durum.otoDon = cbDon.checked; });
cbIz.addEventListener('change', () => { durum.izAcik = cbIz.checked; });

const PRESETLER = { a: [1.24, 1.14], b: [1.32, 1.20], c: [1.42, 1.28] };
document.querySelectorAll('#preset-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  const [g, y] = PRESETLER[btn.dataset.preset];
  durum.govdeOlcek = g; durum.yelkenOlcek = y;
  sSag.gemiOlcek = g;
  slG.value = g; slY.value = y;
  document.querySelectorAll('#preset-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  sagGemiKur();
  uiGuncelle();
}));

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
  durum.zoom = Math.max(72, Math.min(175, Math.round(durum.zoom + (e.deltaY > 0 ? 8 : -8))));
  slZ.value = durum.zoom;
  uiGuncelle();
}, { passive: false });

uiGuncelle();

// Canlı 60/120 FPS döngü (sadece 2 gemi + Koyu Lagün denizi!)
const saat = new THREE.Clock();
let T = 0, fr = 0, seyirX = 0, seyirZ = 0;
function dongu() {
  const dt = Math.min(saat.getDelta(), .05);
  T += dt; fr++;
  if (durum.otoDon) durum.yaw += dt * 0.45;

  // Gemiler suda gerçekçi seyir hissiyle ilerlerken kamera ikisinin tam ortasını takip eder
  const hiz = durum.izAcik ? 10.5 : 0;
  const cx = Math.cos(durum.yaw), sn = -Math.sin(durum.yaw);
  const sx = Math.sin(durum.yaw), sz = Math.cos(durum.yaw);
  seyirX += cx * hiz * dt;
  seyirZ += sn * hiz * dt;

  // Sol ve sağ gemiyi kameraya göre hep yan yana temiz aralıkta tut
  sSol.x = seyirX - 22; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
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
  // Sağ paneli telafi etmek için kamerayı hafifçe sağa kaydır (gemiler sol-orta alanda tam merkezde!)
  kameraTakip(seyirX + 7, seyirZ + 2, durum.zoom, dt, 0, 0);
  ciz();
  requestAnimationFrame(dongu);
}
dongu();
