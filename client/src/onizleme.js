import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle,
  govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir,
  YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, uyumluDnaUret
} from './render/gemi.js';
import { efektlerKur } from './render/efektler.js';

// SONSUZ 3D GEMİ OLUŞTURMA SİMÜLASYONU (7 Genli Modüler Yelken DNA Motoru):
// 1) Sabit siyah gövde (1.14×) 1 kez inşa edilir — tüm 46.000+ kombinasyon sadece hafif yelken armasını 2ms'de swap eder!
// 2) "Rastgele Uyumlu Gemi Üret" estetik oran kurallarıyla %100 uyumlu sınırsız gemi şablonu üretir!
// 3) Beğenilen şablonlar tarayıcıda Favorilere kaydedilip tek tıkla kıyaslanabilir ve Onay Kodu kopyalanabilir!
// 4) Kamera mesafesi birebir oyun içi gibi 185 m'den başlar ve 250 m'ye kadar uzaklaşır!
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

// Klasörden otomatik keşfedilen tüm yelkenleri kaydet (+ sürükle-bırak edilenler de buraya eklenir!)
const PAKETLER = {};
for (const id of Object.keys(YELKEN_GORSEL_URL)) {
  const m = BILINEN_META[id];
  PAKETLER[id] = m
    ? { gorselId: id, ...m }
    : { gorselId: id, etiket: '★ ' + id.replace(/[_-]+/g, ' ').slice(0, 12), temelRenk: '#382a20', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'pusula' };
}

function sinifAdiHesapla(d) {
  const onEk = { duz: 'Kraliyet', kemer: 'Ejder', kirlancic: 'Fırtına', yelpaze: 'Doğu', latin: 'Barbaros', kalkan: 'Sancak' }[d.kesim] || 'Özel';
  const ortaEk = { yok: '', orta: ' Kanatlı', cift: ' Çift Kanatlı', ara: ' Rüzgâr' }[d.yanKanat] || '';
  const sonEk = { '2': 'Korvet', '3': d.kat === 3 ? 'Kalyon' : 'Fırkateyn', '3egik': 'Avcı Clipper', '4': 'Amiral Gemisi' }[d.direkTip] || 'Gemi';
  return `${onEk}${ortaEk} ${sonEk}`;
}

const durum = {
  // 7 Genli DNA başlangıç (İmparatorluk Ejder Kalyonu)
  direkTip: '3',
  kat: 3,
  kesim: 'kemer',
  yanKanat: 'orta',
  pruva: 'cift',
  tepe: 'imparator',
  yelkenOlcek: 1.32,
  kavis: 1.12,
  egimDeg: 0,
  govdeOlcek: 1.14,  // Gövde sabit oturdu!
  paketId: PAKETLER.obsidyen_anka ? 'obsidyen_anka' : Object.keys(PAKETLER)[0],
  fl: 0.04,
  zoom: 185,         // Oyun içi standart 185 m, 250 m'ye kadar uzaklaşabilir!
  yaw: 0.52,
  otoDon: false,
  izAcik: true,
  aktifFavId: null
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
  const t0 = performance.now();
  if (sagArma) {
    sagKapsayici.remove(sagArma.grup);
    grupTemizle(sagArma.grup);
  }
  sagArma = yelkenArmasiYap({
    direkTip: durum.direkTip,
    kat: durum.kat,
    kesim: durum.kesim,
    yanKanat: durum.yanKanat,
    pruva: durum.pruva,
    tepe: durum.tepe,
    yelkenOlcek: durum.yelkenOlcek,
    kavis: durum.kavis,
    egimDeg: durum.egimDeg
  });
  sagKapsayici.add(sagArma.grup);
  const ms = Math.max(0.2, performance.now() - t0).toFixed(1);
  const el = document.getElementById('dna-ozet-etiket');
  if (el) el.textContent = `${ms} ms swap`;
}

// Yüklenen bir görselin baskın ana rengini 1ms'de çıkar (ön flok & arka randa otomatik uyum sağlar!)
function baskinRenkBul(img) {
  try {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data;
    let r = 0, gg = 0, b = 0, n = 0;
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

// 6 Modüler DNA buton grubunu otomatik oluştur!
const DNA_ANAHTARLAR = ['direkTip', 'kat', 'kesim', 'yanKanat', 'pruva', 'tepe'];
function dnaBarlariCiz() {
  for (const key of DNA_ANAHTARLAR) {
    const el = document.getElementById('dna-' + key);
    if (!el) continue;
    const secenekler = YELKEN_DNA_SECENEKLER[key] || [];
    el.innerHTML = secenekler.map(s => {
      const aktif = String(durum[key]) === String(s.id);
      return `<button class="btn${aktif ? ' aktif' : ''}" data-key="${key}" data-val="${s.id}">${s.ad}</button>`;
    }).join('');
    el.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
      const val = key === 'kat' ? Number(btn.dataset.val) : btn.dataset.val;
      durum[key] = val;
      if (key === 'direkTip') {
        durum.egimDeg = val === '3egik' ? -9 : 0;
        slE.value = durum.egimDeg;
      }
      durum.aktifFavId = null;
      dnaAktifGuncelle();
      sagArmaYenile();
      favoriListeCiz();
      uiGuncelle();
    }));
  }
}

function dnaAktifGuncelle() {
  for (const key of DNA_ANAHTARLAR) {
    const el = document.getElementById('dna-' + key);
    if (!el) continue;
    el.querySelectorAll('button').forEach(b => b.classList.toggle('aktif', String(b.dataset.val) === String(durum[key])));
  }
}

// Favoriler (localStorage — beğenilen sonsuz şablonları kalıcı sakla!)
const FAV_KEY = 'yelkenli_favori_gemiler_v1';
let favoriler = [];
try { favoriler = JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch { favoriler = []; }
function favorileriKaydet() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favoriler)); } catch {}
}

const favListe = document.getElementById('fav-liste');
function favoriListeCiz() {
  if (!favListe) return;
  favListe.innerHTML = favoriler.map(f =>
    `<span class="fav-cip${durum.aktifFavId === f.id ? ' aktif' : ''}" data-fav="${f.id}" title="${f.ad}">★ ${f.ad}<span class="sil" data-sil="${f.id}" title="Sil">×</span></span>`
  ).join('');
  favListe.querySelectorAll('.fav-cip').forEach(cip => cip.addEventListener('click', e => {
    if (e.target.dataset.sil) {
      e.stopPropagation();
      favoriler = favoriler.filter(x => x.id !== e.target.dataset.sil);
      if (durum.aktifFavId === e.target.dataset.sil) durum.aktifFavId = null;
      favorileriKaydet();
      favoriListeCiz();
      return;
    }
    const f = favoriler.find(x => x.id === cip.dataset.fav);
    if (!f) return;
    Object.assign(durum, {
      direkTip: f.direkTip, kat: f.kat, kesim: f.kesim, yanKanat: f.yanKanat,
      pruva: f.pruva, tepe: f.tepe, yelkenOlcek: f.yelkenOlcek, kavis: f.kavis,
      egimDeg: f.egimDeg, govdeOlcek: f.govdeOlcek, fl: f.fl, aktifFavId: f.id
    });
    if (f.paketId && PAKETLER[f.paketId]) durum.paketId = f.paketId;
    surguleriEsitle();
    dnaAktifGuncelle();
    paketBarCiz();
    floatBarAktifGuncelle();
    sagKapsayici.scale.setScalar(durum.govdeOlcek);
    sSag.gemiOlcek = durum.govdeOlcek;
    sagArmaYenile();
    gorunumUygula();
    favoriListeCiz();
    uiGuncelle();
  }));
}

function rastgeleUyumluGemiUret() {
  const dna = uyumluDnaUret();
  Object.assign(durum, {
    direkTip: dna.direkTip,
    kat: dna.kat,
    kesim: dna.kesim,
    yanKanat: dna.yanKanat,
    pruva: dna.pruva,
    tepe: dna.tepe,
    yelkenOlcek: dna.yelkenOlcek,
    kavis: dna.kavis,
    egimDeg: dna.egimDeg,
    aktifFavId: null
  });
  surguleriEsitle();
  dnaAktifGuncelle();
  sagArmaYenile();
  favoriListeCiz();
  uiGuncelle();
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
function floatBarAktifGuncelle() {
  document.querySelectorAll('#float-bar .btn').forEach(b => b.classList.toggle('aktif', Math.abs(+b.dataset.fl - durum.fl) < 0.01));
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

const sSol = { x: -26, z: 6, h: durum.yaw, v: 11, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.14 };
const sSag = { x: 16,  z: -6, h: durum.yaw, v: 11, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };

const slG = document.getElementById('sl-govde');
const slY = document.getElementById('sl-yelken');
const slK = document.getElementById('sl-kavis');
const slE = document.getElementById('sl-egim');
const slZ = document.getElementById('sl-zoom');
const cbDon = document.getElementById('cb-don');
const cbIz = document.getElementById('cb-iz');
const kopyalaBtn = document.getElementById('btn-kopyala');
const rastgeleBtn = document.getElementById('btn-rastgele');
const favoriBtn = document.getElementById('btn-favori');

function surguleriEsitle() {
  slY.value = durum.yelkenOlcek;
  slK.value = durum.kavis;
  slE.value = durum.egimDeg;
  slG.value = durum.govdeOlcek;
  slZ.value = durum.zoom;
}

function onayKoduMetni() {
  const p = PAKETLER[durum.paketId];
  const yAd = p?.dosyaAd || durum.paketId;
  return `DNA[d=${durum.direkTip}|kat=${durum.kat}|kes=${durum.kesim}|kan=${durum.yanKanat}|pru=${durum.pruva}|tep=${durum.tepe}|y=${durum.yelkenOlcek.toFixed(2)}|k=${durum.kavis.toFixed(2)}|e=${durum.egimDeg}|g=${durum.govdeOlcek.toFixed(2)}|t=${yAd}|fl=${Math.round(durum.fl * 100)}%]`;
}

function secenekAd(key, val) {
  return (YELKEN_DNA_SECENEKLER[key] || []).find(s => String(s.id) === String(val))?.ad || val;
}

function uiGuncelle() {
  const ad = sinifAdiHesapla(durum);
  document.getElementById('v-govde').textContent = durum.govdeOlcek.toFixed(2) + '×';
  document.getElementById('v-yelken').textContent = '×' + durum.yelkenOlcek.toFixed(2);
  document.getElementById('v-kavis').textContent = durum.kavis.toFixed(2) + '×';
  document.getElementById('v-egim').textContent = (durum.egimDeg > 0 ? '+' : '') + durum.egimDeg + '°';
  document.getElementById('v-zoom').textContent = durum.zoom + ' m' + (durum.zoom === 185 ? ' (Oyun İçi)' : '');
  document.getElementById('st-ad').textContent = ad;
  document.getElementById('st-kod').textContent = onayKoduMetni();
  document.getElementById('yeni-rozet').innerHTML =
    `SAĞ: ${ad.toUpperCase()} · Yelken ×${durum.yelkenOlcek.toFixed(2)}` +
    `<small>${secenekAd('direkTip', durum.direkTip)} · ${secenekAd('kat', durum.kat)} · ${secenekAd('kesim', durum.kesim)} · ${secenekAd('yanKanat', durum.yanKanat)} · ${secenekAd('pruva', durum.pruva)} · ${secenekAd('tepe', durum.tepe)}</small>`;
}

rastgeleBtn?.addEventListener('click', rastgeleUyumluGemiUret);
favoriBtn?.addEventListener('click', () => {
  const id = 'fav_' + Date.now().toString(36);
  const kayit = {
    id, ad: sinifAdiHesapla(durum),
    direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat,
    pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis,
    egimDeg: durum.egimDeg, govdeOlcek: durum.govdeOlcek, paketId: durum.paketId, fl: durum.fl
  };
  favoriler.unshift(kayit);
  if (favoriler.length > 16) favoriler.pop();
  durum.aktifFavId = id;
  favorileriKaydet();
  favoriListeCiz();
  favoriBtn.textContent = '✓ Kaydedildi';
  setTimeout(() => { favoriBtn.textContent = '★ Kaydet'; }, 1200);
});

kopyalaBtn?.addEventListener('click', () => {
  const metin = `${sinifAdiHesapla(durum)} → ${onayKoduMetni()}`;
  navigator.clipboard?.writeText(metin).catch(() => {});
  kopyalaBtn.textContent = '✓ Kopyalandı — Sohbete Yapıştır!';
  setTimeout(() => { kopyalaBtn.textContent = '📋 Onay Kodunu Kopyala (Oyuna Ekle İçin)'; }, 1800);
});

slG.addEventListener('input', () => {
  durum.govdeOlcek = +slG.value;
  sSag.gemiOlcek = durum.govdeOlcek;
  sagKapsayici.scale.setScalar(durum.govdeOlcek);
  uiGuncelle();
});
slY.addEventListener('input', () => { durum.yelkenOlcek = +slY.value; durum.aktifFavId = null; sagArmaYenile(); uiGuncelle(); });
slK.addEventListener('input', () => { durum.kavis = +slK.value; durum.aktifFavId = null; sagArmaYenile(); uiGuncelle(); });
slE.addEventListener('input', () => { durum.egimDeg = +slE.value; durum.aktifFavId = null; sagArmaYenile(); uiGuncelle(); });
slZ.addEventListener('input', () => { durum.zoom = +slZ.value; uiGuncelle(); });
cbDon.addEventListener('change', () => { durum.otoDon = cbDon.checked; });
cbIz.addEventListener('change', () => { durum.izAcik = cbIz.checked; });

document.querySelectorAll('#float-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.fl = +btn.dataset.fl;
  floatBarAktifGuncelle();
  gorunumUygula();
  uiGuncelle();
}));

// Boşluk (Space) tuşuyla tek dokunuşta sınırsız uyumlu gemi gez!
window.addEventListener('keydown', e => {
  if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName || '')) {
    e.preventDefault();
    rastgeleUyumluGemiUret();
  }
});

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
  durum.zoom = Math.max(85, Math.min(250, Math.round(durum.zoom + (e.deltaY > 0 ? 10 : -10))));
  slZ.value = durum.zoom;
  uiGuncelle();
}, { passive: false });

dnaBarlariCiz();
paketBarCiz();
favoriListeCiz();
sagArmaYenile();
gorunumUygula();
yelkenGorselleriHazir(() => gorunumUygula());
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

  sSol.x = seyirX - 26; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
  sSag.x = seyirX + 14; sSag.z = seyirZ - 4; sSag.h = durum.yaw; sSag.v = hiz;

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
  kameraTakip(seyirX + 10, seyirZ + 2, durum.zoom, dt, 0, 0);
  ciz();
  requestAnimationFrame(dongu);
}
dongu();
