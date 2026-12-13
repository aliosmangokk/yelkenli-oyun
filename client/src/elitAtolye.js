import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle, sabitGolgeYap,
  govdeBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir,
  YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, GOVDE_TIPLERI
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { OZEL_YELKEN_PAKETLERI, canliOzellestirmeUygula } from './envanter.js';

const CANLI_KANAL = (() => { try { return new BroadcastChannel('yelkenli_canli_ozellestirme'); } catch { return null; } })();

// 👑 ANA ELİT GEMİ & ELİT YELKEN OTOMASYON STÜDYOSU (Eko 30 FPS · Tek Tuşla Koda & Assets Klasörüne Direkt Yazım!)
const wrap = document.getElementById('wrap');
const { S, C, kameraTakip, ciz } = sahneKur(wrap, { genislik: () => innerWidth, yukseklik: () => innerHeight, pikselOrani: 1.25 });
const deniz = denizKur(S);

const elitModel = GEMI_MODELLERI.find(m => m.id === 'elit_gemi' || m.anaElit) || GEMI_MODELLERI[GEMI_MODELLERI.length - 1];
const bazDna = elitModel?.armaDna || {};
const bazBoya = elitModel?.boya || bazDna.boya || { id: 'obsidyen_kor', ad: 'Obsidyen & Kor', bitis: 'zirhli', govde: '#141214', guverte: '#241a18', serit: '#d65a28', susleme: '#ff8a48', direk: '#0e0c0d' };

const durum = {
  govdeTip: bazDna.govdeTip || 'okyanus_hukumdari',
  boya: { ...bazBoya },
  direkTip: bazDna.direkTip || '3',
  kat: bazDna.kat || 2,
  kesim: bazDna.kesim || 'duz',
  yanKanat: bazDna.yanKanat || 'yok',
  pruva: bazDna.pruva || 'burun',
  tepe: bazDna.tepe || 'imparator',
  olcek: elitModel?.olcek || 1.30,
  yelkenOlcek: bazDna.yelkenOlcek || 1.49,
  kavis: bazDna.kavis || 1.65,
  egimDeg: bazDna.egimDeg ?? 6,
  fl: 0.04,
  zoom: 175,
  yaw: 0.55
};

// Dinamik yerel çalışma listesi (OZEL_YELKEN_PAKETLERI kopyası)
const paketListe = OZEL_YELKEN_PAKETLERI.map((p, i) => ({ ...p, elitSira: p.elitSira || (i + 1) }));
let seciliMod = 'mevcut'; // 'mevcut' | 'yeni'
let seciliSira = 1;
let yuklenenWebpDataUrl = null;
let yuklenenTemelRenk = null;

// 3D Elit Gemi Kapsayıcısı
const kapsayici = new THREE.Group();
kapsayici.rotation.order = 'YXZ';
kapsayici.scale.setScalar(durum.olcek);
S.add(kapsayici);
let govdeMesh = null, armaObj = null, golgeMesh = null;

function grupTemizle(g) { g?.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
function govdeYenile() {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  if (govdeMesh) { kapsayici.remove(govdeMesh); grupTemizle(govdeMesh); }
  if (golgeMesh) kapsayici.remove(golgeMesh);
  govdeMesh = gemiGovdeYap(gt.boyC, gt);
  golgeMesh = sabitGolgeYap(gt.boyC);
  kapsayici.add(govdeMesh, golgeMesh);
  govdeBoyaUygula(durum.boya);
  const el = document.getElementById('govde-etiket');
  if (el) el.textContent = gt.ad;
}
function armaYenile() {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  if (armaObj) { kapsayici.remove(armaObj.grup); grupTemizle(armaObj.grup); }
  armaObj = yelkenArmasiYap({
    direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat,
    pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek,
    kavis: durum.kavis, egimDeg: durum.egimDeg, govdeUzunluk: gt.boyC,
    govdeTip: gt.id, arma: gt.arma
  });
  kapsayici.add(armaObj.grup);
}
let armaRaf = 0;
const armaPlanla = () => { if (!armaRaf) armaRaf = requestAnimationFrame(() => { armaRaf = 0; armaYenile(); }); };

function toast(mesaj, hata = false) {
  const t = document.getElementById('durum-toast');
  if (!t) return;
  t.textContent = mesaj;
  t.style.borderColor = hata ? '#ff7864' : '#58d898';
  t.style.background = hata ? 'rgba(62,16,12,.96)' : 'rgba(14,44,28,.96)';
  t.style.display = 'block';
  clearTimeout(t._tm);
  t._tm = setTimeout(() => { t.style.display = 'none'; }, 3600);
}

// Sekme geçişi
document.querySelectorAll('.sekme-btn').forEach(btn => btn.addEventListener('click', () => {
  const s = btn.dataset.sekme;
  document.querySelectorAll('.sekme-btn').forEach(b => b.classList.toggle('aktif', b === btn));
  document.querySelectorAll('.sekme-icerik').forEach(p => p.classList.toggle('aktif', p.dataset.panel === s));
}));

// ---- SEKME 1: ANA ELİT GEMİ KONTROLLERİ ----
const govdeBar = document.getElementById('govde-bar');
function govdeBarCiz() {
  govdeBar.innerHTML = GOVDE_TIPLERI.map(g =>
    `<button class="btn${durum.govdeTip === g.id ? ' aktif' : ''}" data-g="${g.id}">${g.ad}</button>`
  ).join('');
  govdeBar.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
    durum.govdeTip = b.dataset.g;
    govdeBarCiz(); govdeYenile(); armaYenile();
  }));
}

const cInputs = {
  govde: document.getElementById('c-govde'),
  guverte: document.getElementById('c-guverte'),
  serit: document.getElementById('c-serit'),
  susleme: document.getElementById('c-susleme'),
  direk: document.getElementById('c-direk')
};
for (const [k, inp] of Object.entries(cInputs)) {
  if (inp && durum.boya[k]) inp.value = durum.boya[k];
  inp?.addEventListener('input', () => {
    durum.boya = { ...durum.boya, [k]: inp.value };
    govdeBoyaUygula(durum.boya);
  });
}
document.querySelectorAll('#bitis-bar .btn').forEach(b => {
  b.classList.toggle('aktif', b.dataset.bitis === (durum.boya.bitis || 'zirhli'));
  b.addEventListener('click', () => {
    durum.boya = { ...durum.boya, bitis: b.dataset.bitis };
    document.querySelectorAll('#bitis-bar .btn').forEach(x => x.classList.toggle('aktif', x === b));
    govdeBoyaUygula(durum.boya);
  });
});

const DNA_KEYS = ['direkTip', 'kat', 'kesim', 'yanKanat', 'pruva', 'tepe'];
function dnaCiz() {
  for (const key of DNA_KEYS) {
    const el = document.getElementById('dna-' + key);
    if (!el) continue;
    el.innerHTML = (YELKEN_DNA_SECENEKLER[key] || []).map(s =>
      `<button class="btn${String(durum[key]) === String(s.id) ? ' aktif' : ''}" data-k="${key}" data-v="${s.id}">${s.ad}</button>`
    ).join('');
    el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      durum[key] = key === 'kat' ? Number(b.dataset.v) : b.dataset.v;
      dnaCiz(); armaYenile();
    }));
  }
}

const slO = document.getElementById('sl-olcek'), slY = document.getElementById('sl-yelken'), slK = document.getElementById('sl-kavis'), slE = document.getElementById('sl-egim');
slO.value = durum.olcek; slY.value = durum.yelkenOlcek; slK.value = durum.kavis; slE.value = durum.egimDeg;
const surguYazi = () => {
  document.getElementById('v-olcek').textContent = durum.olcek.toFixed(2) + '×';
  document.getElementById('v-yelken').textContent = durum.yelkenOlcek.toFixed(2) + '×';
  document.getElementById('v-kavis').textContent = durum.kavis.toFixed(2) + '×';
  document.getElementById('v-egim').textContent = (durum.egimDeg > 0 ? '+' : '') + durum.egimDeg + '°';
};
surguYazi();
slO.addEventListener('input', () => { durum.olcek = +slO.value; kapsayici.scale.setScalar(durum.olcek); gemiDurum.gemiOlcek = durum.olcek; surguYazi(); });
slY.addEventListener('input', () => { durum.yelkenOlcek = +slY.value; surguYazi(); armaPlanla(); });
slK.addEventListener('input', () => { durum.kavis = +slK.value; surguYazi(); armaPlanla(); });
slE.addEventListener('input', () => { durum.egimDeg = +slE.value; surguYazi(); armaPlanla(); });

// Tek Tuşla Ana Elit Gemi'yi online sunucuda herkese dağıt & shared/ekipman.js dosyasına yaz!
document.getElementById('btn-ana-yaz')?.addEventListener('click', async e => {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  const armaDna = {
    govdeTip: gt.id, direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim,
    yanKanat: durum.yanKanat, pruva: durum.pruva, tepe: durum.tepe,
    yelkenOlcek: +durum.yelkenOlcek.toFixed(2), kavis: +durum.kavis.toFixed(2),
    egimDeg: durum.egimDeg, govdeUzunluk: gt.boyC
  };
  const payload = {
    olcek: +durum.olcek.toFixed(2),
    govdeUzunluk: gt.boyC,
    boya: { ...durum.boya },
    armaDna,
    dnaOzet: `${durum.direkTip} Direk · ${durum.kat} Kat · ${gt.sinif}`
  };
  try { localStorage.setItem('yelkenli_ana_elit_tasarim_v1', JSON.stringify(payload)); } catch {}
  const btn = e.currentTarget;
  btn.disabled = true;
  let onlineOk = false, dosyaOk = false, oyuncuSay = 0;
  try {
    const r = await fetch('/api/canli-ozellestirme/ana-elit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (j.ok) { onlineOk = true; oyuncuSay = j.oyuncular || 0; CANLI_KANAL?.postMessage(j); }
  } catch {}
  try {
    const r2 = await fetch('/api/atolye/ana-elit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j2 = await r2.json();
    if (j2.ok) dosyaOk = true;
  } catch {}
  if (!onlineOk) CANLI_KANAL?.postMessage({ surum: Date.now(), anaElit: payload, sonMesaj: '👑 Ana Elit Gemi şekli güncellendi!' });
  canliOzellestirmeUygula({ anaElit: payload });
  if (onlineOk) toast(`✓ ELİT GEMİ güncellendi ve online sunucuda herkese dağıtıldı! (${oyuncuSay} kaptan${dosyaOk ? ' · shared/ekipman.js yazıldı' : ''})`);
  else if (dosyaOk) toast('✓ ELİT GEMİ shared/ekipman.js içine kaydedildi ve açık sekmelere aktarıldı!');
  else toast('✓ Yerel önizlemeye kaydedildi.');
  btn.disabled = false;
});

// ---- SEKME 2: ELİT YELKEN OTOMASYONU (GEÇMİŞ SEVİYE GÜNCELLE + N+1 YENİ SEVİYE EKLE) ----
const svGrid = document.getElementById('sv-grid');
const btnYeniSv = document.getElementById('btn-yeni-seviye');
const editBaslik = document.getElementById('edit-baslik');
const editKod = document.getElementById('edit-kod');
const previewImg = document.getElementById('preview-img');
const dropMetin = document.getElementById('drop-metin');
const inpAd = document.getElementById('inp-ad');
const inpRenk = document.getElementById('inp-renk');
const inpAciklama = document.getElementById('inp-aciklama');

function aktifPaketiGemiyeGiy(pkt) {
  if (!pkt) return;
  yelkenFloatUygula({ ...pkt, float: durum.fl, tohum: 701 });
}

function svListesiCiz() {
  const sonrakiNo = paketListe.length + 1;
  document.getElementById('sv-toplam').textContent = `${paketListe.length} Seviye`;
  btnYeniSv.textContent = `＋ ${sonrakiNo}. Seviye Elit Yelken Oluştur`;
  svGrid.innerHTML = paketListe.map(p => {
    const url = YELKEN_GORSEL_URL[p.gorselId] || '';
    const aktif = seciliMod === 'mevcut' && seciliSira === p.elitSira;
    return `<button class="sv-kart${aktif ? ' aktif' : ''}" data-sira="${p.elitSira}">
      <img src="${url}" alt="">
      <div style="min-width:0">
        <b style="color:${p.renkKod}">${p.elitSira}. ${p.ad}</b>
        <small>${p.gorselId}.webp</small>
      </div>
    </button>`;
  }).join('');
  svGrid.querySelectorAll('[data-sira]').forEach(b => b.addEventListener('click', () => {
    seciliMod = 'mevcut';
    seciliSira = Number(b.dataset.sira);
    yuklenenWebpDataUrl = null;
    formuDoldur();
    svListesiCiz();
  }));
}

function formuDoldur() {
  if (seciliMod === 'yeni') {
    const yeniNo = paketListe.length + 1;
    editBaslik.textContent = `＋ ${yeniNo}. Seviye Yeni Elit Yelken`;
    editKod.textContent = `elit_sv${yeniNo}.webp`;
    inpAd.value = '';
    inpRenk.value = '#ffe278';
    inpAciklama.value = `${yeniNo}. Seviye Elit Yelken — Özel koleksiyon sancağı.`;
    previewImg.style.display = yuklenenWebpDataUrl ? 'block' : 'none';
    if (yuklenenWebpDataUrl) previewImg.src = yuklenenWebpDataUrl;
    dropMetin.textContent = yuklenenWebpDataUrl ? '✓ Yeni 1:1 görsel hazır (değiştirmek için bırak)' : `📷 ${yeniNo}. Seviye için 1:1 Yelken Görselini Sürükle-Bırak`;
  } else {
    const p = paketListe.find(x => x.elitSira === seciliSira) || paketListe[0];
    if (!p) return;
    editBaslik.textContent = `✏️ ${p.elitSira}. Seviyeyi Güncelle`;
    editKod.textContent = `${p.gorselId}.webp`;
    inpAd.value = p.ad;
    inpRenk.value = p.renkKod || '#ffe278';
    inpAciklama.value = p.aciklama || '';
    const url = yuklenenWebpDataUrl || YELKEN_GORSEL_URL[p.gorselId] || '';
    if (url) { previewImg.src = url; previewImg.style.display = 'block'; }
    dropMetin.textContent = yuklenenWebpDataUrl ? '✓ Yeni 1:1 görsel yüklendi — Kaydet’e bas!' : `📷 ${p.elitSira}. Seviye yelkenini değiştirmek için görsel bırak`;
    aktifPaketiGemiyeGiy(p);
  }
}

btnYeniSv?.addEventListener('click', () => {
  seciliMod = 'yeni';
  yuklenenWebpDataUrl = null;
  formuDoldur();
  svListesiCiz();
});

function gorselIsle(dosya) {
  if (!dosya || !dosya.type?.startsWith('image/')) return;
  const url = URL.createObjectURL(dosya);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 512, 512);
    yuklenenWebpDataUrl = c.toDataURL('image/webp', 0.85);
    // Baskın kenar rengi
    const d = g.getImageData(0, 0, 512, 512).data;
    const i0 = (24 * 512 + 24) * 4;
    const hx = v => v.toString(16).padStart(2, '0');
    yuklenenTemelRenk = '#' + hx(d[i0]) + hx(d[i0 + 1]) + hx(d[i0 + 2]);

    const onizId = '__atolye_oniz_' + Date.now();
    const img2 = new Image();
    img2.onload = () => {
      ozelYelkenGorseliKaydet(onizId, img2, yuklenenWebpDataUrl);
      yelkenFloatUygula({ gorselId: onizId, temelRenk: yuklenenTemelRenk, float: durum.fl, tohum: 701 });
    };
    img2.src = yuklenenWebpDataUrl;
    formuDoldur();
    toast('✓ 1:1 Görsel 512×512 WebP olarak hazırlandı ve 3D gemide önizleniyor!');
  };
  img.src = url;
}

const dosyaInp = document.getElementById('yelken-dosya');
const dropOverlay = document.getElementById('drop-overlay');
dosyaInp?.addEventListener('change', e => { if (e.target.files?.[0]) gorselIsle(e.target.files[0]); dosyaInp.value = ''; });
let dragSay = 0;
window.addEventListener('dragenter', e => { e.preventDefault(); dragSay++; dropOverlay.classList.add('aktif'); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('dragleave', () => { dragSay = Math.max(0, dragSay - 1); if (!dragSay) dropOverlay.classList.remove('aktif'); });
window.addEventListener('drop', e => {
  e.preventDefault(); dragSay = 0; dropOverlay.classList.remove('aktif');
  if (e.dataTransfer?.files?.[0]) {
    document.querySelector('[data-sekme="yelken"]')?.click();
    gorselIsle(e.dataTransfer.files[0]);
  }
});

document.querySelectorAll('#float-onizle .btn').forEach(b => b.addEventListener('click', () => {
  durum.fl = +b.dataset.fl;
  document.querySelectorAll('#float-onizle .btn').forEach(x => x.classList.toggle('aktif', x === b));
  const p = paketListe.find(x => x.elitSira === seciliSira);
  if (p) aktifPaketiGemiyeGiy(p);
}));

document.getElementById('btn-yelken-kaydet')?.addEventListener('click', async e => {
  const ad = (inpAd.value || '').trim();
  const renkKod = inpRenk.value || '#ffe278';
  const aciklama = (inpAciklama.value || '').trim();
  let hedefId;

  if (seciliMod === 'yeni') {
    const yeniNo = paketListe.length + 1;
    if (!yuklenenWebpDataUrl) { toast('Önce yeni seviye için 1:1 yelken görseli sürükle-bırak!', true); return; }
    hedefId = `elit_sv${yeniNo}`;
    const sonAd = ad || `${yeniNo}. Seviye Elit Yelken`;
    paketListe.push({
      id: hedefId, elitSira: yeniNo, ad: sonAd, kisaAd: `${yeniNo} · ${sonAd.slice(0, 14)}`,
      fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci', gorselId: hedefId,
      temelRenk: yuklenenTemelRenk || '#241e18', amblem: renkKod, amblem2: '#ffffff', desen: 'tac',
      renkKod, aciklama: aciklama || `${yeniNo}. Seviye Elit Yelken.`
    });
    seciliMod = 'mevcut';
    seciliSira = yeniNo;
  } else {
    const p = paketListe.find(x => x.elitSira === seciliSira);
    if (!p) return;
    hedefId = p.gorselId;
    if (ad) { p.ad = ad; p.kisaAd = `${p.elitSira} · ${ad.slice(0, 14)}`; }
    p.renkKod = renkKod;
    if (aciklama) p.aciklama = aciklama;
    if (yuklenenTemelRenk) p.temelRenk = yuklenenTemelRenk;
  }

  const btn = e.currentTarget; btn.disabled = true;
  const guncelPkt = paketListe.find(x => x.elitSira === seciliSira);
  const bodyObj = {
    liste: paketListe,
    yeniGorselId: yuklenenWebpDataUrl ? hedefId : null,
    imageDataUrl: yuklenenWebpDataUrl,
    degisenSira: seciliSira,
    degisenAd: guncelPkt?.ad || ''
  };
  let onlineOk = false, dosyaOk = false, oyuncuSay = 0;
  try {
    const r1 = await fetch('/api/canli-ozellestirme/yelken', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bodyObj) });
    const j1 = await r1.json();
    if (j1.ok) { onlineOk = true; oyuncuSay = j1.oyuncular || 0; CANLI_KANAL?.postMessage(j1); }
  } catch {}
  try {
    const r = await fetch('/api/atolye/yelken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj)
    });
    const j = await r.json();
    if (j.ok) dosyaOk = true;
  } catch {}

  if (yuklenenWebpDataUrl) {
    const img = new Image(); img.src = yuklenenWebpDataUrl;
    ozelYelkenGorseliKaydet(hedefId, img, yuklenenWebpDataUrl);
  }
  if (!onlineOk) {
    CANLI_KANAL?.postMessage({ surum: Date.now(), elitYelkenler: paketListe, sonMesaj: `⛵ ${seciliSira}. Seviye Elit Yelken güncellendi!` });
  }
  yuklenenWebpDataUrl = null;
  svListesiCiz(); formuDoldur();
  if (onlineOk) toast(`✓ ${seciliSira}. Seviye Elit Yelken (${hedefId}.webp) güncellendi ve online dağıtıldı! (${oyuncuSay} kaptan${dosyaOk ? ' · koda yazıldı' : ''})`);
  else if (dosyaOk) toast(`✓ ${seciliSira}. Seviye Elit Yelken (${hedefId}.webp) doğrudan oyuna yazıldı!`);
  else toast('✓ Açık oyun sekmelerine aktarıldı (Online dağıtım için sunucu açık olmalı).');
  btn.disabled = false;
});

// Kamera & Eko 30 FPS Döngü
let surukle = false, sonX = 0;
wrap.addEventListener('pointerdown', e => { surukle = true; sonX = e.clientX; });
window.addEventListener('pointermove', e => { if (!surukle) return; durum.yaw -= (e.clientX - sonX) * 0.009; sonX = e.clientX; });
window.addEventListener('pointerup', () => { surukle = false; });
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  durum.zoom = Math.max(95, Math.min(280, Math.round(durum.zoom + (e.deltaY > 0 ? 10 : -10))));
}, { passive: false });

const gemiDurum = { x: 0, z: 0, h: durum.yaw, v: 6, hp: 680, maxHp: 680, dead: 0, turn: 0, ph: 0, gemiOlcek: durum.olcek };

govdeBarCiz();
dnaCiz();
govdeYenile();
armaYenile();
svListesiCiz();
formuDoldur();
yelkenGorselleriHazir(() => {
  const p = paketListe.find(x => x.elitSira === seciliSira);
  if (p) aktifPaketiGemiyeGiy(p);
});

let T = 0, fr = 0, sonMs = 0, raf = 0;
function dongu(simdi) {
  raf = 0;
  if (document.hidden) return;
  raf = requestAnimationFrame(dongu);
  const aralik = surukle ? 1000 / 45 : 1000 / 30;
  if (sonMs && (simdi - sonMs) < aralik - 1) return;
  const dt = Math.min((simdi - (sonMs || simdi)) / 1000, .05) || 0.016;
  sonMs = simdi;
  T += dt; fr++;
  gemiDurum.h = durum.yaw;
  gemiPoz(kapsayici, gemiDurum, T, false, dt);
  if (armaObj) yelkenGuncelle(armaObj, gemiDurum, T, fr);
  deniz.guncelle(T, C, 0, 0);
  kameraTakip(14, 0, durum.zoom, dt, 0, 0);
  ciz();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !raf) { sonMs = 0; raf = requestAnimationFrame(dongu); }
});
raf = requestAnimationFrame(dongu);
