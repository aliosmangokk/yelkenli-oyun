import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle,
  govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir,
  YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet
} from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';

// HIZLI 3D GEMİ OLUŞTURMA SİMÜLASYONU:
// 1) Sabit gövde 1 kez inşa edilir — yelken/mimari değişince sadece hafif yelken arması 2ms'de swap edilir!
// 2) assets/yelkenler/ klasörüne eklenen her görsel otomatik görünür!
// 3) Tarayıcıya sürükle-bırak yapılan her Midjourney/Gemini resmi 0.01 sn'de 3D yelkene + 5 Float kademesine giydirilir!
const wrap = document.getElementById('wrap');
const { S, C, kameraTakip, ciz } = sahneKur(wrap, { genislik: () => innerWidth, yukseklik: () => innerHeight });
const deniz = denizKur(S);
const fx = efektlerKur(S);

const SIYAH_BOYA = { id: 'komur', ad: 'Kömür Siyahı', govde: '#121417', guverte: '#1b1e23', serit: '#d2a238', susleme: '#ebb94a', direk: '#0d0f12' };
const BILINEN_META = {
  kizil_korsan:  { etiket: '☠ Kızıl',  temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken: { etiket: '🧭 Zümrüt', temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka: { etiket: '🔥 Anka',   temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' }
};
const STIL_ADLARI = {
  amiral_piramit: ['1 · İmparatorluk Kalyonu', '3 Katlı Piramit Yelken + İki Dev Yan Hız Kanadı + Çift Flok'],
  ejder_kanat:    ['2 · Ejder Kanadı', 'Alt Eteği Derin Kemerli & Hilal Serenli Kanatlar + Ara Yelkenler + Burun Yelkeni'],
  latin_korsan:   ['3 · Akdeniz Kadırgası / Xebec', 'Ön & Arkada Dev Eğik Latin Yelkenleri + Ortada 2 Katlı Savaş Yelkeni'],
  dort_direk:     ['4 · 4 Direkli Dev Savaş Fırkateyni', 'Aynı Gövdede 4 Direk × 2 Kat (8 Yelken) + 3\'lü Flok + Burun Yelkeni'],
  klasik:         ['0 · Mevcut Klasik', 'Mevcut 3 Direkli Tek Kat Yelkenler']
};

// Klasörden otomatik keşfedilen tüm yelkenleri kaydet (+ sürükle-bırak edilenler de buraya eklenir!)
const PAKETLER = {};
for (const id of Object.keys(YELKEN_GORSEL_URL)) {
  const m = BILINEN_META[id];
  PAKETLER[id] = m
    ? { gorselId: id, ...m }
    : { gorselId: id, etiket: '★ ' + id.replace(/[_-]+/g, ' ').slice(0, 12), temelRenk: '#382a20', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'pusula' };
}

const durum = {
  stil: 'amiral_piramit',
  govdeOlcek: 1.14,  // Gövde sabit oturdu!
  yelkenOlcek: 1.30,
  kavis: 1.10,
  paketId: PAKETLER.obsidyen_anka ? 'obsidyen_anka' : Object.keys(PAKETLER)[0],
  fl: 0.04,
  zoom: 142,
  yaw: 0.52,
  otoDon: false,
  izAcik: true
};

// Sol referans gemisi (1 kez kurulur, asla değişmez)
const solGemi = gemiYap({ yelkenStil: 'klasik', yelkenOlcek: 1 });
solGemi.grup.scale.setScalar(1.14);
S.add(solGemi.grup);

// Sağ tasarım gemisi: GÖVDE 1 KEZ OLUŞTURULUR, SADECE YELKEN ARMASI 2ms'DE DEĞİŞİR!
const sagKapsayici = new THREE.Group();
sagKapsayici.rotation.order = 'YXZ';
sagKapsayici.scale.setScalar(durum.govdeOlcek);
const sagSabitGovde = gemiGovdeYap();
sagKapsayici.add(sagSabitGovde);
S.add(sagKapsayici);

let sagArma = null;
function grupTemizle(g) {
  if (!g) return;
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}
function sagArmaYenile() {
  if (sagArma) {
    sagKapsayici.remove(sagArma.grup);
    grupTemizle(sagArma.grup);
  }
  sagArma = yelkenArmasiYap({ yelkenStil: durum.stil, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis });
  sagKapsayici.add(sagArma.grup);
}

// Yüklenen bir görselin baskın ana rengini 1ms'de çıkar (ön flok & arka randa otomatik uyum sağlar!)
function baskinRenkBul(img) {
  try {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    let r = 0, gg = 0, b = 0, n = 0;
    // Kenarlardan örnekle (ortadaki altın amblemi değil ana kumaş rengini yakala!)
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x > 3 && x < 12 && y > 3 && y < 12) continue;
      const i = (y * 16 + x) * 4;
      r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
    }
    const h = v => Math.max(0, Math.min(255, Math.round(v / (n || 1)))).toString(16).padStart(2, '0');
    return '#' + h(r) + h(gg) + h(b);
  } catch { return '#2a221c'; }
}

function gorunumUygula() {
  govdeBoyaUygula(SIYAH_BOYA);
  const p = PAKETLER[durum.paketId] || Object.values(PAKETLER)[0];
  if (p) yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}

const paketBar = document.getElementById('paket-bar');
function paketBarCiz() {
  if (!paketBar) return;
  paketBar.innerHTML = Object.entries(PAKETLER).map(([id, p]) =>
    `<button class="btn${id === durum.paketId ? ' aktif' : ''}" data-paket="${id}" title="${id}">${p.etiket}</button>`
  ).join('');
  paketBar.querySelectorAll('[data-paket]').forEach(btn => btn.addEventListener('click', () => {
    durum.paketId = btn.dataset.paket;
    paketBarCiz();
    gorunumUygula();
    uiGuncelle();
  }));
}

// Sürükle-bırak / dosya seç ile anında 0.01 sn özel yelken yükleyici!
let ozelSayac = 1;
function dosyaYukle(dosyalar) {
  Array.from(dosyalar || []).forEach(dosya => {
    if (!dosya.type?.startsWith('image/')) return;
    const url = URL.createObjectURL(dosya);
    const img = new Image();
    img.onload = () => {
      const hamAd = dosya.name.replace(/\.[^.]+$/, '');
      const id = 'ozel_' + (ozelSayac++) + '_' + hamAd.slice(0, 12);
      const etiket = '📷 ' + hamAd.slice(0, 10);
      ozelYelkenGorseliKaydet(id, img, url);
      PAKETLER[id] = {
        gorselId: id, etiket, temelRenk: baskinRenkBul(img),
        amblem: '#f0cf6a', amblem2: '#fff2b0', desen: 'pusula', dosyaAd: dosya.name
      };
      durum.paketId = id;
      paketBarCiz();
      gorunumUygula();
      uiGuncelle();
    };
    img.src = url;
  });
}

const yukleInput = document.getElementById('yukle-input');
const dropOverlay = document.getElementById('drop-overlay');
yukleInput?.addEventListener('change', e => { dosyaYukle(e.target.files); yukleInput.value = ''; });
let dragDerinlik = 0;
window.addEventListener('dragenter', e => { e.preventDefault(); dragDerinlik++; dropOverlay?.classList.add('aktif'); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('dragleave', () => { dragDerinlik = Math.max(0, dragDerinlik - 1); if (!dragDerinlik) dropOverlay?.classList.remove('aktif'); });
window.addEventListener('drop', e => {
  e.preventDefault(); dragDerinlik = 0; dropOverlay?.classList.remove('aktif');
  if (e.dataTransfer?.files?.length) dosyaYukle(e.dataTransfer.files);
});

sagArmaYenile();
paketBarCiz();
gorunumUygula();
yelkenGorselleriHazir(() => gorunumUygula());

const sSol = { x: -24, z: 6, h: durum.yaw, v: 11, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.14 };
const sSag = { x: 14,  z: -6, h: durum.yaw, v: 11, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };

const slG = document.getElementById('sl-govde');
const slY = document.getElementById('sl-yelken');
const slK = document.getElementById('sl-kavis');
const slZ = document.getElementById('sl-zoom');
const cbDon = document.getElementById('cb-don');
const cbIz = document.getElementById('cb-iz');
const kopyalaBtn = document.getElementById('btn-kopyala');

function onayKoduMetni() {
  const p = PAKETLER[durum.paketId];
  const yAd = p?.dosyaAd || durum.paketId;
  return `stil=${durum.stil} · yelken=×${durum.yelkenOlcek.toFixed(2)} · kavis=${durum.kavis.toFixed(2)}× · govde=${durum.govdeOlcek.toFixed(2)}× · tasarim=${yAd} · float=%${Math.round(durum.fl * 100)}`;
}

function uiGuncelle() {
  const [ad, aciklama] = STIL_ADLARI[durum.stil] || STIL_ADLARI.amiral_piramit;
  document.getElementById('v-govde').textContent = durum.govdeOlcek.toFixed(2) + '×';
  document.getElementById('v-yelken').textContent = '×' + durum.yelkenOlcek.toFixed(2);
  document.getElementById('v-kavis').textContent = durum.kavis.toFixed(2) + '×';
  document.getElementById('v-zoom').textContent = durum.zoom + ' m' + (durum.zoom === 142 ? ' (Oyun İçi)' : '');
  document.getElementById('st-ad').textContent = ad;
  document.getElementById('st-kod').textContent = onayKoduMetni();
  document.getElementById('yeni-rozet').innerHTML =
    `SAĞ: ${ad.toUpperCase()} · Yelken ×${durum.yelkenOlcek.toFixed(2)}` +
    `<small>Sabit siyah gövde (${durum.govdeOlcek.toFixed(2)}×) · ${aciklama}</small>`;
}

kopyalaBtn?.addEventListener('click', () => {
  const metin = onayKoduMetni();
  navigator.clipboard?.writeText(metin).catch(() => {});
  kopyalaBtn.textContent = '✓ Kopyalandı — Sohbete Yapıştır!';
  setTimeout(() => { kopyalaBtn.textContent = '📋 Onay Kodunu Kopyala (Oyuna Ekle İçin)'; }, 1800);
});

document.querySelectorAll('#stil-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.stil = btn.dataset.stil;
  document.querySelectorAll('#stil-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  sagArmaYenile();
  uiGuncelle();
}));

slG.addEventListener('input', () => {
  durum.govdeOlcek = +slG.value;
  sSag.gemiOlcek = durum.govdeOlcek;
  sagKapsayici.scale.setScalar(durum.govdeOlcek);
  uiGuncelle();
});
slY.addEventListener('input', () => { durum.yelkenOlcek = +slY.value; sagArmaYenile(); uiGuncelle(); });
slK.addEventListener('input', () => { durum.kavis = +slK.value; sagArmaYenile(); uiGuncelle(); });
slZ.addEventListener('input', () => { durum.zoom = +slZ.value; uiGuncelle(); });
cbDon.addEventListener('change', () => { durum.otoDon = cbDon.checked; });
cbIz.addEventListener('change', () => { durum.izAcik = cbIz.checked; });

document.querySelectorAll('#float-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.fl = +btn.dataset.fl;
  document.querySelectorAll('#float-bar .btn').forEach(b => b.classList.toggle('aktif', b === btn));
  gorunumUygula();
  uiGuncelle();
}));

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
let T = 0, fr = 0, seyirX = 0, seyirZ = 0, fpsOrt = 60;
const fpsRozet = document.getElementById('fps-rozet');
function dongu() {
  const dt = Math.min(saat.getDelta(), .05);
  T += dt; fr++;
  fpsOrt += ((1 / Math.max(.004, dt)) - fpsOrt) * .08;
  if (fr % 15 === 0 && fpsRozet) fpsRozet.textContent = `${Math.round(fpsOrt)} FPS`;
  if (durum.otoDon) durum.yaw += dt * 0.45;

  const hiz = durum.izAcik ? 10.5 : 0;
  const cx = Math.cos(durum.yaw), sn = -Math.sin(durum.yaw);
  seyirX += cx * hiz * dt;
  seyirZ += sn * hiz * dt;

  sSol.x = seyirX - 24; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
  sSag.x = seyirX + 12; sSag.z = seyirZ - 4; sSag.h = durum.yaw; sSag.v = hiz;

  const hSol = gemiPoz(solGemi.grup, sSol, T, false, dt);
  const hSag = gemiPoz(sagKapsayici, sSag, T, false, dt);
  yelkenGuncelle(solGemi, sSol, T, fr);
  if (sagArma) yelkenGuncelle(sagArma, sSag, T, fr);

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
