import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle,
  govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir,
  YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, uyumluDnaUret, GOVDE_TIPLERI
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { efektlerKur } from './render/efektler.js';

// SONSUZ 3D GEMİ OLUŞTURMA SİMÜLASYONU (20 Özgün Gövde + 7 Genli Yelken DNA + Sadece Yelken Mağaza Yayını):
const wrap = document.getElementById('wrap');
// 2× Retina piksel oranı + 2048px gölge + 4× MSAA → sıfır kenar titremesi, jilet gibi net gövdeler!
const { S, C, kameraTakip, ciz } = sahneKur(wrap, { genislik: () => innerWidth, yukseklik: () => innerHeight, pikselOrani: 2, golgeBoyu: 2048 });
const deniz = denizKur(S);
const fx = efektlerKur(S);

const OZEL_YELKEN_STORAGE = 'yelkenli_ozel_yelkenler_v1';
const OZEL_GEMI_STORAGE = 'yelkenli_ozel_gemiler_v1';
const BILINEN_META = {
  kizil_korsan:       { etiket: '☠ Kızıl',    temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken:      { etiket: '🧭 Zümrüt',   temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka:      { etiket: '🔥 Anka',     temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' },
  sancak_amiral:        { etiket: '👑 Amiral',   temelRenk: '#2a1d14', amblem: '#f2ca68', amblem2: '#fff2be', desen: 'tac' },
  sis_hayaleti_amiral:  { etiket: '👻 Hayalet',  temelRenk: '#263038', amblem: '#c8e6f5', amblem2: '#ffffff', desen: 'tac' },
  kraliyet_avci_clipper:{ etiket: '⚔ Avcı I',    temelRenk: '#261816', amblem: '#ff9c54', amblem2: '#ffe4b8', desen: 'tac' },
  kraliyet_avci_2:      { etiket: '⚔ Avcı II',   temelRenk: '#2a1c14', amblem: '#ffd264', amblem2: '#fff4cc', desen: 'tac' },
  kraliyet_avci_3:      { etiket: '⚔ Avcı III',  temelRenk: '#1c2630', amblem: '#8ee6ff', amblem2: '#ffffff', desen: 'tac' }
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
  // 20 Özgün Gövde + 7 Genli DNA başlangıç
  govdeTip: 'altin_amiral',
  direkTip: '3',
  kat: 3,
  kesim: 'kemer',
  yanKanat: 'orta',
  pruva: 'cift',
  tepe: 'imparator',
  yelkenOlcek: 1.32,
  kavis: 1.12,
  egimDeg: 0,
  govdeOlcek: 1.14,
  paketId: PAKETLER.obsidyen_anka ? 'obsidyen_anka' : Object.keys(PAKETLER)[0],
  fl: 0.04,
  zoom: 270,
  yaw: 0.52,
  otoDon: false,
  izAcik: true,
  aktifFavId: null,
  aktifSablonId: null
};

// Sol referans gemisi (1 kez kurulur, asla değişmez)
const solGemi = gemiYap({ yelkenStil: 'klasik', yelkenOlcek: 1 });
solGemi.grup.scale.setScalar(1.14);
S.add(solGemi.grup);

// Sağ tasarım gemisi: 20 Özgün Gövde & 7 Genli Yelken Arması 2ms'de swap edilir!
const sagKapsayici = new THREE.Group();
sagKapsayici.rotation.order = 'YXZ';
sagKapsayici.scale.setScalar(durum.govdeOlcek);
let sagSabitGovde = null;
S.add(sagKapsayici);

let sagArma = null;
function grupTemizle(g) {
  if (!g) return;
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}
function sagGovdeYenile() {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  if (sagSabitGovde) {
    sagKapsayici.remove(sagSabitGovde);
    grupTemizle(sagSabitGovde);
  }
  sagSabitGovde = gemiGovdeYap(gt.boyC, gt);
  sagKapsayici.add(sagSabitGovde);
  govdeBoyaUygula(gt.boya);
  const el = document.getElementById('govde-ozet-etiket');
  if (el) el.textContent = gt.sinif;
}
function sagArmaYenile() {
  const t0 = performance.now();
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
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
    egimDeg: durum.egimDeg,
    govdeUzunluk: gt.boyC
  });
  sagKapsayici.add(sagArma.grup);
  const ms = Math.max(0.2, performance.now() - t0).toFixed(1);
  const el = document.getElementById('dna-ozet-etiket');
  if (el) el.textContent = `${ms} ms swap`;
}
sagGovdeYenile();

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
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  govdeBoyaUygula(gt.boya);
  const p = PAKETLER[durum.paketId] || Object.values(PAKETLER)[0];
  if (p) yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}

// 1) Oyundaki Kayıtlı 6 Gemi Şablonu (Tek tıkla birebir yüklenir!)
const SABLON_GOVDE_MAP = {
  salopa: 'klasik_mese',
  korvet: 'firtina_avcisi',
  kalyon: 'kraliyet_kalyonu',
  buyuk_firkateyn: 'armada_zirhli',
  dogu_firkateyn: 'dogu_cunk',
  sancak_amiral: 'altin_amiral',
  sis_hayaleti_amiral: 'sis_hayaleti',
  kraliyet_avci_clipper: 'volkan_dovme',
  kraliyet_avci_2: 'volkan_dovme',
  kraliyet_avci_3: 'volkan_dovme'
};
const sablonBar = document.getElementById('sablon-bar');
function sablonBarCiz() {
  if (!sablonBar) return;
  sablonBar.innerHTML = GEMI_MODELLERI.map(m =>
    `<button class="btn${durum.aktifSablonId === m.id ? ' aktif' : ''}" data-sablon="${m.id}" title="${m.sinif}">${m.ad}</button>`
  ).join('');
  sablonBar.querySelectorAll('[data-sablon]').forEach(btn => btn.addEventListener('click', () => {
    const m = GEMI_MODELLERI.find(x => x.id === btn.dataset.sablon);
    if (!m) return;
    const dna = m.armaDna || {};
    Object.assign(durum, {
      aktifSablonId: m.id,
      aktifFavId: null,
      govdeTip: SABLON_GOVDE_MAP[m.id] || 'klasik_mese',
      direkTip: dna.direkTip || '3',
      kat: dna.kat || 1,
      kesim: dna.kesim || 'duz',
      yanKanat: dna.yanKanat || 'yok',
      pruva: dna.pruva || 'tek',
      tepe: dna.tepe || 'sade',
      yelkenOlcek: dna.yelkenOlcek || 1,
      kavis: dna.kavis || 1,
      egimDeg: dna.egimDeg || 0,
      govdeOlcek: Math.max(0.96, m.olcek || 1.14)
    });
    if (m.varsayilanYelken && PAKETLER[m.varsayilanYelken.paketId]) {
      durum.paketId = m.varsayilanYelken.paketId;
      durum.fl = m.varsayilanYelken.float ?? 0.04;
    }
    sagKapsayici.scale.setScalar(durum.govdeOlcek);
    sSag.gemiOlcek = durum.govdeOlcek;
    surguleriEsitle();
    sablonBarCiz();
    govdeBarCiz();
    dnaAktifGuncelle();
    paketBarCiz();
    floatBarAktifGuncelle();
    sagGovdeYenile();
    sagArmaYenile();
    gorunumUygula();
    uiGuncelle();
  }));
}

// 2) 20 Özgün Gövde Seçici
const govdeBar = document.getElementById('govde-bar');
function govdeBarCiz() {
  if (!govdeBar) return;
  govdeBar.innerHTML = GOVDE_TIPLERI.map(g =>
    `<button class="btn${durum.govdeTip === g.id ? ' aktif' : ''}" data-govde="${g.id}">${g.ad}<small>${g.sinif}</small></button>`
  ).join('');
  govdeBar.querySelectorAll('[data-govde]').forEach(btn => btn.addEventListener('click', () => {
    durum.govdeTip = btn.dataset.govde;
    durum.aktifSablonId = null;
    govdeBarCiz();
    sablonBarCiz();
    sagGovdeYenile();
    sagArmaYenile();
    gorunumUygula();
    uiGuncelle();
  }));
}

// 3) Sadece Yelken Üret → Mağaza > Satılan Yelkenler Kataloğuna Ekle (localStorage)
const yelkenAdInput = document.getElementById('yelken-ad-input');
const yelkenEkleBtn = document.getElementById('btn-yelken-ekle');
const ozelYelkenListeEl = document.getElementById('ozel-yelken-liste');

function ozelYelkenleriOku() {
  try {
    const arr = JSON.parse(localStorage.getItem(OZEL_YELKEN_STORAGE) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function ozelYelkenleriYaz(arr) {
  try { localStorage.setItem(OZEL_YELKEN_STORAGE, JSON.stringify(arr)); } catch {}
}
function ozelYelkenListeCiz() {
  if (!ozelYelkenListeEl) return;
  const arr = ozelYelkenleriOku();
  ozelYelkenListeEl.innerHTML = arr.map(y =>
    `<span class="oy-cip">★ ${y.ad}<button data-oysil="${y.id}" title="Satılan Yelkenlerden Kaldır">×</button></span>`
  ).join('');
  ozelYelkenListeEl.querySelectorAll('[data-oysil]').forEach(b => b.addEventListener('click', () => {
    const kalan = ozelYelkenleriOku().filter(x => x.id !== b.dataset.oysil);
    ozelYelkenleriYaz(kalan);
    ozelYelkenListeCiz();
  }));
}
// Daha önce eklenen özel yelkenleri stüdyoya da geri yükle
for (const y of ozelYelkenleriOku()) {
  if (!PAKETLER[y.id] && y.dataUrl) {
    const img = new Image();
    img.src = y.dataUrl;
    ozelYelkenGorseliKaydet(y.id, img, y.dataUrl);
    PAKETLER[y.id] = { gorselId: y.id, etiket: '★ ' + y.ad.slice(0, 10), temelRenk: y.temelRenk || '#382a20', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'pusula', dosyaAd: y.ad };
  }
}
yelkenEkleBtn?.addEventListener('click', () => {
  const p = PAKETLER[durum.paketId];
  const srcUrl = p ? YELKEN_GORSEL_URL[p.gorselId] : null;
  if (!p || !srcUrl) return;
  const ad = (yelkenAdInput?.value || '').trim() || (p.dosyaAd ? p.dosyaAd.replace(/\.[^.]+$/, '') : p.etiket.replace(/^[^A-Za-zÇĞİÖŞÜçğıöşü0-9]+/, '').trim()) || 'Özel Sancak';
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const c = document.createElement('canvas');
    const maxKenar = 512;
    const oran = Math.min(1, maxKenar / Math.max(img.width || 1, img.height || 1));
    c.width = Math.max(64, Math.round((img.width || 512) * oran));
    c.height = Math.max(64, Math.round((img.height || 512) * oran));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/webp', 0.84);
    const id = 'sat_yelken_' + Date.now().toString(36);
    const liste = ozelYelkenleriOku();
    liste.push({
      id,
      ad,
      kisaAd: '★ ' + ad,
      dataUrl,
      temelRenk: p.temelRenk || baskinRenkBul(img),
      renkKod: '#ffd875',
      aciklama: `${ad} — Gemi Atölyesi'nde üretilmiş özel koleksiyon sancağı. Sadece Satılan Yelkenler vitrininde!`
    });
    ozelYelkenleriYaz(liste);
    ozelYelkenListeCiz();
    if (yelkenAdInput) yelkenAdInput.value = '';
    yelkenEkleBtn.textContent = '✓ Mağazaya Eklendi!';
    setTimeout(() => { yelkenEkleBtn.textContent = '+ Yelken Ekle'; }, 1600);
  };
  img.src = srcUrl;
});
sablonBarCiz();
govdeBarCiz();
ozelYelkenListeCiz();

// 4) "+ Gemi Ekle" → Mevcut 3D gemiyi (gövde + 7 gen DNA + özel yelken) anında Tersane > Gemiler vitrinine ekler!
const gemiAdInput = document.getElementById('gemi-ad-input');
const gemiEkleBtn = document.getElementById('btn-gemi-ekle');
const ozelGemiListeEl = document.getElementById('ozel-gemi-liste');

function ozelGemileriOku() {
  try {
    const arr = JSON.parse(localStorage.getItem(OZEL_GEMI_STORAGE) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}
function ozelGemileriYaz(arr) {
  try { localStorage.setItem(OZEL_GEMI_STORAGE, JSON.stringify(arr)); } catch {}
}
function ozelGemiListeCiz() {
  if (!ozelGemiListeEl) return;
  const arr = ozelGemileriOku();
  ozelGemiListeEl.innerHTML = arr.map(g =>
    `<span class="oy-cip" style="border-color:rgba(255,213,107,.55);background:rgba(110,74,20,.38);color:#fff0c4">⚓ ${g.ad}<button data-ogsil="${g.id}" title="Tersaneden Kaldır">×</button></span>`
  ).join('');
  ozelGemiListeEl.querySelectorAll('[data-ogsil]').forEach(b => b.addEventListener('click', () => {
    ozelGemileriYaz(ozelGemileriOku().filter(x => x.id !== b.dataset.ogsil));
    ozelGemiListeCiz();
  }));
}
gemiEkleBtn?.addEventListener('click', () => {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  const ad = (gemiAdInput?.value || '').trim() || sinifAdiHesapla(durum);
  const p = PAKETLER[durum.paketId];
  const srcUrl = p ? YELKEN_GORSEL_URL[p.gorselId] : null;
  const kaydetGemi = (yelkenDataUrl, yelkenId) => {
    const id = 'ozel_gemi_' + Date.now().toString(36);
    const liste = ozelGemileriOku();
    liste.push({
      id,
      ad,
      sinif: `Özel Atölye · ${gt.sinif}`,
      para: 'inci',
      fiyat: 450,
      maxHp: 520,
      olcek: durum.govdeOlcek,
      govdeUzunluk: gt.boyC,
      solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
      hizEk: 10, donusEk: 12, hasarC: 1.20, menzilEk: 13,
      renkKod: '#ffe066',
      kaliteSinif: 5,
      yelkenDataUrl: yelkenDataUrl || null,
      varsayilanYelken: yelkenId ? { paketId: yelkenId, gorselId: yelkenId, float: durum.fl } : null,
      armaDna: {
        govdeTip: gt.id,
        direkTip: durum.direkTip,
        kat: durum.kat,
        kesim: durum.kesim,
        yanKanat: durum.yanKanat,
        pruva: durum.pruva,
        tepe: durum.tepe,
        yelkenOlcek: durum.yelkenOlcek,
        kavis: durum.kavis,
        egimDeg: durum.egimDeg,
        govdeUzunluk: gt.boyC
      },
      dnaOzet: `${gt.ad.replace(/^\d+\s*·\s*/, '')} · ${durum.direkTip} Direk · ${durum.kesim} · %${Math.round(durum.fl * 100)} Float`,
      aciklama: `${ad} — Gemi Atölyesi'nde üretilmiş özel savaş gemisi · 520 Can · 25 Top.`
    });
    ozelGemileriYaz(liste);
    ozelGemiListeCiz();
    if (gemiAdInput) gemiAdInput.value = '';
    gemiEkleBtn.textContent = '✓ Tersaneye Eklendi!';
    setTimeout(() => { gemiEkleBtn.textContent = '+ Gemi Ekle'; }, 1600);
  };
  if (srcUrl && p) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      const oran = Math.min(1, 512 / Math.max(img.width || 1, img.height || 1));
      c.width = Math.max(64, Math.round((img.width || 512) * oran));
      c.height = Math.max(64, Math.round((img.height || 512) * oran));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const yId = 'og_y_' + Date.now().toString(36);
      kaydetGemi(c.toDataURL('image/webp', 0.84), yId);
    };
    img.onerror = () => kaydetGemi(null, null);
    img.src = srcUrl;
  } else {
    kaydetGemi(null, null);
  }
});
ozelGemiListeCiz();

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
  return `DNA[gt=${durum.govdeTip}|d=${durum.direkTip}|kat=${durum.kat}|kes=${durum.kesim}|kan=${durum.yanKanat}|pru=${durum.pruva}|tep=${durum.tepe}|y=${durum.yelkenOlcek.toFixed(2)}|k=${durum.kavis.toFixed(2)}|e=${durum.egimDeg}|g=${durum.govdeOlcek.toFixed(2)}|t=${yAd}|fl=${Math.round(durum.fl * 100)}%]`;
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
  document.getElementById('v-zoom').textContent = durum.zoom + ' m' + (durum.zoom === 270 ? ' (Oyun İçi)' : '');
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
  durum.zoom = Math.max(85, Math.min(290, Math.round(durum.zoom + (e.deltaY > 0 ? 10 : -10))));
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
