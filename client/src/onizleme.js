import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle,
  govdeBoyaUygula, glbGovdeYerlestir, glbBoyaUygula, yelkenFloatUygula, yelkenGorselleriHazir,
  YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, uyumluDnaUret, GOVDE_TIPLERI, GOVDE_PALETLERI
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { OZEL_YELKEN_PAKETLERI, canliOzellestirmeUygula } from './envanter.js';
import { efektlerKur } from './render/efektler.js';

// 3D GEMİ & NPC AİLESİ ÜRETİM ATÖLYESİ (Eko Performanslı + Ana Elit Gemi Tasarımcısı + 1–10 Slot NPC Ailesi!)
const wrap = document.getElementById('wrap');
const { S, C, kameraTakip, ciz } = sahneKur(wrap, { genislik: () => innerWidth, yukseklik: () => innerHeight, pikselOrani: 1.25, golgeBoyu: 1024 });
const deniz = denizKur(S);
const fx = efektlerKur(S);

const OZEL_YELKEN_STORAGE = 'yelkenli_ozel_yelkenler_v1';
const OZEL_GEMI_STORAGE = 'yelkenli_ozel_gemiler_v1';
const ANA_ELIT_STORAGE = 'yelkenli_ana_elit_tasarim_v1';
const NPC_AILE_STORAGE = 'yelkenli_npc_aileleri_v1';
const FAV_KEY = 'yelkenli_favori_gemiler_v1';
const CANLI_KANAL = (() => { try { return new BroadcastChannel('yelkenli_canli_ozellestirme'); } catch { return null; } })();

function toastGoster(mesaj, hata = false) {
  const el = document.getElementById('oniz-toast');
  if (!el) return;
  el.textContent = mesaj;
  el.style.borderColor = hata ? '#ff7864' : '#58d898';
  el.style.background = hata ? 'rgba(64,16,12,.96)' : 'rgba(12,42,26,.96)';
  el.style.display = 'block';
  clearTimeout(el._tm);
  el._tm = setTimeout(() => { el.style.display = 'none'; }, 4200);
}

const BILINEN_META = {
  kizil_korsan:         { etiket: '☠ Kızıl',    temelRenk: '#85161e', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'kurukafa' },
  zumrut_kraken:        { etiket: '🧭 Zümrüt',   temelRenk: '#0e6036', amblem: '#e6c35a', amblem2: '#fff0b2', desen: 'pusula' },
  obsidyen_anka:        { etiket: '🔥 Anka',     temelRenk: '#171b22', amblem: '#ffbe2e', amblem2: '#ffe98a', desen: 'gunes' },
  sancak_amiral:        { etiket: '👑 Amiral',   temelRenk: '#2a1d14', amblem: '#f2ca68', amblem2: '#fff2be', desen: 'tac' },
  altin_kartal:         { etiket: '🦅 Altın Kartal', temelRenk: '#171715', amblem: '#e6b842', amblem2: '#ffe484', desen: 'tac' },
  altin_kartal_v2:      { etiket: '🦅 Kartal V2',   temelRenk: '#171715', amblem: '#e6b842', amblem2: '#ffe484', desen: 'tac' },
  buz_ejderha:          { etiket: '❄ Buz Ejderha', temelRenk: '#102235', amblem: '#7ce8ff', amblem2: '#e2f8ff', desen: 'tac' },
  lotus_ozel:           { etiket: '👁 Lotus Özel', temelRenk: '#0a3d42', amblem: '#2be4b8', amblem2: '#d8a64c', desen: 'pusula' },
  mor_kraken:           { etiket: '🐙 Mor Kraken', temelRenk: '#360d5c', amblem: '#9d42e8', amblem2: '#2ee89e', desen: 'pusula' },
  suikastci:            { etiket: '🗡 Suikastçi',  temelRenk: '#1c080a', amblem: '#e6392e', amblem2: '#ff9648', desen: 'kurukafa' },
  sis_hayaleti_amiral:  { etiket: '👻 Hayalet',  temelRenk: '#263038', amblem: '#c8e6f5', amblem2: '#ffffff', desen: 'tac' },
  kraliyet_avci_clipper:{ etiket: '⚔ Avcı I',    temelRenk: '#261816', amblem: '#ff9c54', amblem2: '#ffe4b8', desen: 'tac' },
  kraliyet_avci_2:      { etiket: '⚔ Avcı II',   temelRenk: '#2a1c14', amblem: '#ffd264', amblem2: '#fff4cc', desen: 'tac' },
  kraliyet_avci_3:      { etiket: '⚔ Avcı III',  temelRenk: '#1c2630', amblem: '#8ee6ff', amblem2: '#ffffff', desen: 'tac' },
  ana_elit_1:           { etiket: '1 · Beyaz Pamuk',   temelRenk: '#dde4ea', amblem: '#1f4f82', amblem2: '#ffffff', desen: 'pusula' },
  elit_sv2:             { etiket: '2 · Altın Çapa',    temelRenk: '#6b4e24', amblem: '#e6e0d4', amblem2: '#f5d27a', desen: 'pusula' },
  elit_gemi:            { etiket: '4 · Elit Sancak',   temelRenk: '#f0ece2', amblem: '#1c1c20', amblem2: '#ffe278', desen: 'tac' },
  elit_sv5:             { etiket: '5 · Fırtına',       temelRenk: '#1f2836', amblem: '#8ce6ff', amblem2: '#ffffff', desen: 'simsek' },
  elit_sv6:             { etiket: '6 · Kafatası Kr.',  temelRenk: '#1c2426', amblem: '#d8c492', amblem2: '#7effc0', desen: 'kurukafa' },
  elit_sv7:             { etiket: '7 · Kan Çukuru',    temelRenk: '#6e1014', amblem: '#ff6448', amblem2: '#ffd4a0', desen: 'kurukafa' },
  elit_sv8:             { etiket: '8 · Zehirli Cal.',  temelRenk: '#18381c', amblem: '#9cff4a', amblem2: '#e4ff9e', desen: 'kurukafa' },
  kara_lotus:           { etiket: '9 · Kara Lotus',    temelRenk: '#0e1013', amblem: '#dfe4ec', amblem2: '#ffffff', desen: 'gunes' },
  elit_sv10:            { etiket: '10 · Efsane SV.10', temelRenk: '#1a1524', amblem: '#ffe266', amblem2: '#fff6c8', desen: 'tac' }
};

const PAKETLER = {};
for (const id of Object.keys(YELKEN_GORSEL_URL)) {
  const m = BILINEN_META[id];
  PAKETLER[id] = m
    ? { gorselId: id, ...m }
    : { gorselId: id, etiket: '★ ' + id.replace(/[_-]+/g, ' ').slice(0, 12), temelRenk: '#382a20', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'pusula' };
}

function sinifAdiHesapla(d) {
  const onEk = { duz: 'Kraliyet', kuzgun: 'Kuzgun', kemer: 'Ejder', kirlancic: 'Fırtına', yarasa: 'Gölge', tac: 'İmparator', hilal_kesim: 'Hilal', yelpaze: 'Doğu', latin: 'Barbaros', kalkan: 'Sancak', viking: 'Kuzey' }[d.kesim] || 'Özel';
  const ortaEk = { yok: '', orta: ' Kanatlı', cift: ' Çift Kanatlı', ara: ' Rüzgâr' }[d.yanKanat] || '';
  const sonEk = { '1': 'Şalopa', '2': 'Korvet', '2egik': 'Avcı Şalopa', '3': d.kat === 3 ? 'Kalyon' : 'Fırkateyn', '3egik': 'Avcı Clipper', '3yuksek': 'Sancak Kalyonu', '4': 'Amiral Gemisi' }[d.direkTip] || 'Gemi';
  return `${onEk}${ortaEk} ${sonEk}`;
}

const urlParam = new URLSearchParams(location.search);
const urlGovde = urlParam.get('govde');
const seciliUrlGovde = (urlGovde && GOVDE_TIPLERI.some(g => g.id === urlGovde)) ? urlGovde : 'altin_melek_3d';

const durum = {
  govdeTip: seciliUrlGovde || 'altin_amiral',
  paletId: GOVDE_PALETLERI[0].id,
  boya: { ...GOVDE_PALETLERI[0] },
  direkTip: seciliUrlGovde ? '3yuksek' : '3',
  kat: seciliUrlGovde ? 2 : 3,
  kesim: seciliUrlGovde ? 'kuzgun' : 'kemer',
  yanKanat: seciliUrlGovde ? 'yok' : 'orta',
  pruva: seciliUrlGovde ? 'cift' : 'cift',
  tepe: seciliUrlGovde ? 'kartal' : 'imparator',
  yelkenOlcek: 1.32,
  kavis: seciliUrlGovde ? 0.92 : 1.12,
  egimDeg: seciliUrlGovde ? 4 : 0,
  govdeOlcek: seciliUrlGovde ? 1.22 : 1.14,
  paketId: seciliUrlGovde && PAKETLER.elit_gemi ? 'elit_gemi' : (PAKETLER.obsidyen_anka ? 'obsidyen_anka' : Object.keys(PAKETLER)[0]),
  fl: 0.04,
  zoom: seciliUrlGovde ? 105 : 250,
  yaw: 0.52,
  otoDon: false,
  izAcik: Boolean(seciliUrlGovde),
  ekoMod: false,
  anaElitMod: false,
  aktifFavId: null,
  aktifSablonId: null
};

// Sol referans gemisi (URL'de yeni 3D gövde açıldıysa mevcut Ana Elit Gemi ile birebir yan yana kıyasla!)
const solGemi = seciliUrlGovde
  ? gemiYap({ govdeTip: 'elit_uzun_3d', direkTip: '3egik', kat: 2, kesim: 'duz', pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, prototip: true })
  : gemiYap({ yelkenStil: 'klasik', yelkenOlcek: 1 });
solGemi.grup.scale.setScalar(seciliUrlGovde ? 1.22 : 1.14);
S.add(solGemi.grup);

// Sağ tasarım gemisi
const sagKapsayici = new THREE.Group();
sagKapsayici.rotation.order = 'YXZ';
sagKapsayici.scale.setScalar(durum.govdeOlcek);
let sagSabitGovde = null;
let sagArma = null;
S.add(sagKapsayici);

function grupTemizle(g) {
  if (!g) return;
  g.traverse(o => { if (o.geometry && !o.userData?.glbPaylasimli) o.geometry.dispose(); });
}
function sagGovdeYenile() {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  if (sagSabitGovde) { sagKapsayici.remove(sagSabitGovde); grupTemizle(sagSabitGovde); }
  sagSabitGovde = gemiGovdeYap(gt.boyC, gt);
  sagKapsayici.add(sagSabitGovde);
  if (gt.glbGovde) glbGovdeYerlestir(sagSabitGovde, gt.glbGovde);
  govdeBoyaUygula(durum.boya);
  const el = document.getElementById('govde-ozet-etiket');
  if (el) el.textContent = gt.sinif;
}
function sagArmaYenile() {
  const t0 = performance.now();
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  if (sagArma) { sagKapsayici.remove(sagArma.grup); grupTemizle(sagArma.grup); }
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
    govdeUzunluk: gt.boyC,
    govdeTip: gt.id,
    arma: gt.arma
  });
  sagKapsayici.add(sagArma.grup);
  const el = document.getElementById('dna-ozet-etiket');
  if (el) el.textContent = `${Math.max(0.2, performance.now() - t0).toFixed(1)} ms`;
}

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

let glbOzelBoyaAktif = false;
function boyaUygula(kullaniciDegistirdi = false) {
  govdeBoyaUygula(durum.boya);
  if (kullaniciDegistirdi) glbOzelBoyaAktif = true;
  if (glbOzelBoyaAktif && sagSabitGovde?.userData?.glbKaynakUrl) {
    glbBoyaUygula(sagSabitGovde, { ...durum.boya, id: 'elit_ozel' });
  }
}
function yelkenUygula() {
  const p = PAKETLER[durum.paketId] || Object.values(PAKETLER)[0];
  if (p) yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}
function gorunumUygula() {
  boyaUygula();
  yelkenUygula();
}
let armaRaf = 0;
function armaPlanla() {
  if (armaRaf) return;
  armaRaf = requestAnimationFrame(() => {
    armaRaf = 0;
    sagArmaYenile();
    uiGuncelle();
  });
}

// ---- Üst 4 Sekme Geçişi ----
document.querySelectorAll('#sekme-bar .sekme-btn').forEach(btn => btn.addEventListener('click', () => {
  const s = btn.dataset.sekme;
  document.querySelectorAll('#sekme-bar .sekme-btn').forEach(b => {
    b.classList.toggle('aktif', b === btn);
    b.classList.toggle('npc-aktif', b === btn && s === 'npc');
  });
  document.querySelectorAll('.sekme-icerik').forEach(p => p.classList.toggle('aktif', p.dataset.panel === s));
}));

// ---- SEKME 1: YARATICI GÖVDE PALETLERİ & BOYA STÜDYOSU ----
const cInputs = {
  govde: document.getElementById('c-govde'),
  guverte: document.getElementById('c-guverte'),
  serit: document.getElementById('c-serit'),
  susleme: document.getElementById('c-susleme')
};
function boyaKontrolleriniEsitle() {
  for (const [k, inp] of Object.entries(cInputs)) {
    if (inp && durum.boya[k]) inp.value = durum.boya[k];
  }
  const bitis = durum.boya.bitis || 'eskitme';
  document.querySelectorAll('#bitis-bar .btn').forEach(b => b.classList.toggle('aktif', b.dataset.bitis === bitis));
  const be = document.getElementById('bitis-etiket');
  if (be) be.textContent = bitis === 'lake' ? 'Parlak Lake' : bitis === 'zirhli' ? 'Zırhlı Metalik' : 'Eskitme Ahşap';
}
let boyaRaf = 0;
for (const [k, inp] of Object.entries(cInputs)) {
  inp?.addEventListener('input', () => {
    durum.boya = { ...durum.boya, [k]: inp.value };
    if (durum.paletId !== null) { durum.paletId = null; paletBarCiz(); }
    if (!boyaRaf) {
      boyaRaf = requestAnimationFrame(() => { boyaRaf = 0; boyaUygula(true); uiGuncelle(); });
    }
  });
}
document.querySelectorAll('#bitis-bar .btn').forEach(b => b.addEventListener('click', () => {
  durum.boya = { ...durum.boya, bitis: b.dataset.bitis };
  boyaKontrolleriniEsitle();
  boyaUygula(true);
  uiGuncelle();
}));

const paletBar = document.getElementById('palet-bar');
function paletBarCiz() {
  if (!paletBar) return;
  paletBar.innerHTML = GOVDE_PALETLERI.map(p =>
    `<button class="palet-btn${durum.paletId === p.id ? ' aktif' : ''}" data-palet="${p.id}">
      <span class="palet-renk" style="background:linear-gradient(120deg,${p.govde} 58%,${p.serit} 58%)"></span>
      <span>${p.ad}</span>
    </button>`
  ).join('');
  paletBar.querySelectorAll('[data-palet]').forEach(btn => btn.addEventListener('click', () => {
    const p = GOVDE_PALETLERI.find(x => x.id === btn.dataset.palet);
    if (!p) return;
    durum.paletId = p.id;
    durum.boya = { ...p };
    paletBarCiz();
    boyaKontrolleriniEsitle();
    boyaUygula(true);
    uiGuncelle();
  }));
}

// ---- ANA ELİT GEMİ TASARIMI MODU ----
const elitRozetEl = document.getElementById('elit-rozet');
const elitModDurumEl = document.getElementById('elit-mod-durum');
function anaElitKayitOku() {
  try { return JSON.parse(localStorage.getItem(ANA_ELIT_STORAGE) || 'null'); } catch { return null; }
}
function anaElitExportObj() {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  const armaDna = {
    govdeTip: gt.id,
    direkTip: durum.direkTip,
    kat: durum.kat,
    kesim: durum.kesim,
    yanKanat: durum.yanKanat,
    pruva: durum.pruva,
    tepe: durum.tepe,
    yelkenOlcek: +durum.yelkenOlcek.toFixed(2),
    kavis: +durum.kavis.toFixed(2),
    egimDeg: durum.egimDeg,
    govdeUzunluk: gt.boyC
  };
  if (gt.glbGovde) armaDna.glbGovde = { ...gt.glbGovde };
  return {
    id: 'elit_gemi',
    ad: 'ELİT GEMİ',
    anaElit: true,
    olcek: +durum.govdeOlcek.toFixed(2),
    govdeUzunluk: gt.boyC,
    boya: { ...durum.boya },
    armaDna,
    dnaOzet: `${durum.direkTip} Direk · ${durum.kat} Kat · ${gt.sinif}`
  };
}
function anaElitModAc() {
  durum.anaElitMod = true;
  elitRozetEl?.classList.add('acik');
  const bazModel = GEMI_MODELLERI.find(x => x.id === 'elit_gemi' || x.anaElit) || GEMI_MODELLERI[3] || GEMI_MODELLERI[0];
  const kayit = anaElitKayitOku();
  const kaynak = bazModel?.armaDna ? bazModel : (kayit || bazModel);
  const dna = kaynak?.armaDna || {};
  const gtId = dna.govdeTip || 'volkan_dovme';
  const gt = GOVDE_TIPLERI.find(g => g.id === gtId) || GOVDE_TIPLERI[0];
  Object.assign(durum, {
    aktifSablonId: 'elit_gemi',
    aktifFavId: null,
    govdeTip: gtId,
    boya: kaynak?.boya ? { bitis: 'zirhli', ...kaynak.boya } : { bitis: 'zirhli', ...gt.boya },
    paletId: null,
    direkTip: dna.direkTip || '3egik',
    kat: dna.kat || 2,
    kesim: dna.kesim || 'duz',
    yanKanat: dna.yanKanat || 'yok',
    pruva: dna.pruva || 'burun',
    tepe: dna.tepe || 'imparator',
    yelkenOlcek: dna.yelkenOlcek || 1.35,
    kavis: dna.kavis || 0.80,
    egimDeg: dna.egimDeg ?? 6,
    govdeOlcek: kaynak?.olcek || 1.22
  });
  sagKapsayici.scale.setScalar(durum.govdeOlcek);
  sSag.gemiOlcek = durum.govdeOlcek;
  surguleriEsitle(); boyaKontrolleriniEsitle(); paletBarCiz(); sablonBarCiz(); govdeBarCiz();
  dnaAktifGuncelle(); sagGovdeYenile(); sagArmaYenile(); boyaUygula(); uiGuncelle();
  if (elitModDurumEl) elitModDurumEl.textContent = 'ELİT GEMİ Yüklü';
}
document.getElementById('btn-ana-elit-mod')?.addEventListener('click', anaElitModAc);
document.getElementById('btn-ana-elit-kaydet')?.addEventListener('click', async e => {
  const veri = anaElitExportObj();
  try { localStorage.setItem(ANA_ELIT_STORAGE, JSON.stringify(veri)); } catch {}
  durum.anaElitMod = true;
  elitRozetEl?.classList.add('acik');
  const btn = e.currentTarget;
  btn.disabled = true;
  btn.textContent = '⏳ Dağıtılıyor...';
  let onlineOk = false, dosyaOk = false, oyuncuSay = 0;

  // 1) Online Colyseus Sunucusuna gönder → tüm bağlı kaptanlara anında dağıt!
  try {
    const r = await fetch('/api/canli-ozellestirme/ana-elit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(veri)
    });
    const j = await r.json();
    if (j.ok) {
      onlineOk = true;
      oyuncuSay = j.oyuncular || 0;
      CANLI_KANAL?.postMessage(j);
    }
  } catch {}

  // 2) Geliştirme ortamındaysa doğrudan shared/ekipman.js kaynak dosyasına da yaz!
  try {
    const r2 = await fetch('/api/atolye/ana-elit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(veri)
    });
    const j2 = await r2.json();
    if (j2.ok) dosyaOk = true;
  } catch {}

  if (!onlineOk) {
    CANLI_KANAL?.postMessage({
      surum: Date.now(),
      anaElit: veri,
      sonMesaj: '👑 Ana Elit Gemi şekli güncellendi!'
    });
  }

  canliOzellestirmeUygula({ anaElit: veri });
  const ozet = onlineOk
    ? `✓ Online Dağıtıldı (${oyuncuSay} Kaptan)${dosyaOk ? ' + Kod' : ''}`
    : dosyaOk
    ? '✓ Koda Kaydedildi (Sunucu kapalı)'
    : '✓ Yerel Tarayıcıya Aktarıldı';
  if (elitModDurumEl) elitModDurumEl.textContent = ozet;
  toastGoster(
    onlineOk
      ? `👑 Ana Elit Gemi şekli güncellendi ve online sunucuda herkese dağıtıldı! (${oyuncuSay} aktif kaptan${dosyaOk ? ' · shared/ekipman.js yazıldı' : ''})`
      : dosyaOk
      ? '👑 Ana Elit Gemi shared/ekipman.js içine kaydedildi ve açık oyun sekmelerine aktarıldı! (Online dağıtım için npm run server açık olmalı)'
      : '👑 Ana Elit Gemi yerel tarayıcıda güncellendi.'
  );
  btn.textContent = '✓ Dağıtıldı!';
  btn.disabled = false;
  setTimeout(() => { btn.textContent = '🚀 Güncelle & Dağıt'; }, 1800);
});
document.getElementById('btn-ana-elit-json')?.addEventListener('click', e => {
  navigator.clipboard?.writeText(JSON.stringify(anaElitExportObj(), null, 2)).catch(() => {});
  const btn = e.currentTarget;
  btn.textContent = '✓ JSON Kopyalandı!';
  setTimeout(() => { btn.textContent = '📋 Ana Elit JSON Kopyala'; }, 1600);
});
document.getElementById('btn-ana-elit-sifirla')?.addEventListener('click', async () => {
  try { localStorage.removeItem(ANA_ELIT_STORAGE); } catch {}
  try {
    const r = await fetch('/api/canli-ozellestirme/ana-elit-sifirla', { method: 'POST' });
    const j = await r.json();
    if (j.ok) CANLI_KANAL?.postMessage(j);
  } catch {
    CANLI_KANAL?.postMessage({ surum: Date.now(), anaElit: null, sonMesaj: '↺ Ana Elit Gemi varsayılana döndürüldü!' });
  }
  canliOzellestirmeUygula({ anaElit: null });
  if (elitModDurumEl) elitModDurumEl.textContent = 'Varsayılan';
  toastGoster('↺ Ana Elit Gemi varsayılan tasarımına döndürüldü ve dağıtıldı!');
  anaElitModAc();
});

const tripoGovdeBar = document.getElementById('tripo-govde-bar');
const tripoSayiEl = document.getElementById('tripo-sayi');
const govdeBar = document.getElementById('govde-bar');
document.getElementById('btn-tripo-orijinal')?.addEventListener('click', () => {
  glbOzelBoyaAktif = false;
  if (sagSabitGovde?.userData?.glbKaynakUrl) glbBoyaUygula(sagSabitGovde, null);
  toastGoster('↺ Orijinal 2K Tripo PBR dokusuna dönüldü.');
});
function govdeButonlariBagla(kap, tripoMu = false) {
  kap?.querySelectorAll('[data-govde]').forEach(btn => btn.addEventListener('click', () => {
    const gt = GOVDE_TIPLERI.find(x => x.id === btn.dataset.govde);
    durum.govdeTip = btn.dataset.govde;
    durum.aktifSablonId = null;
    if (tripoMu) glbOzelBoyaAktif = Boolean(gt?.glbGovde?.segmentli);
    if (gt?.boya && (!durum.paletId || gt?.glbGovde?.segmentli)) {
      durum.boya = { bitis: durum.boya.bitis || 'lake', ...gt.boya };
      boyaKontrolleriniEsitle();
    }
    govdeBarCiz();
    sablonBarCiz();
    sagGovdeYenile();
    sagArmaYenile();
    gorunumUygula();
    uiGuncelle();
  }));
}
function govdeBarCiz() {
  const tripolar = GOVDE_TIPLERI.filter(g => g.glbGovde);
  const kodlar = GOVDE_TIPLERI.filter(g => !g.glbGovde);
  if (tripoSayiEl) tripoSayiEl.textContent = String(tripolar.length);
  if (tripoGovdeBar) {
    tripoGovdeBar.innerHTML = tripolar.map(g =>
      `<button class="btn${durum.govdeTip === g.id ? ' aktif' : ''}" data-govde="${g.id}">${g.ad.replace(/^\d+\s*·\s*/, '')}<small>${g.sinif}</small></button>`
    ).join('');
    govdeButonlariBagla(tripoGovdeBar, true);
  }
  if (!govdeBar) return;
  govdeBar.innerHTML = kodlar.map(g =>
    `<button class="btn${durum.govdeTip === g.id ? ' aktif' : ''}" data-govde="${g.id}">${g.ad}<small>${g.sinif}</small></button>`
  ).join('');
  govdeButonlariBagla(govdeBar, false);
}

// ---- SEKME 3: NPC AİLESİ OLUŞTURUCU (1–10 SLOT KADEMELİ SİSTEM) ----
const MAX_NPC_SLOT = 10;
// Küçükten büyüğe doğru önerilen 10 aşamalı filo profili
const SLOT_ONERI = [
  { ek: 'Gözcüsü',    rol: 'gozcu',  hp: 80,   hasar: 6,  olcek: 0.82, direkTip: '1', kat: 1, yelkenOlcek: 0.94, pruva: 'tek',   tepe: 'sade' },
  { ek: 'Akıncısı',   rol: 'korsan', hp: 120,  hasar: 8,  olcek: 0.92, direkTip: '1', kat: 1, yelkenOlcek: 1.00, pruva: 'tek',   tepe: 'sade' },
  { ek: 'Korveti',    rol: 'korsan', hp: 170,  hasar: 10, olcek: 1.00, direkTip: '2', kat: 1, yelkenOlcek: 1.04, pruva: 'tek',   tepe: 'flama' },
  { ek: 'Avcısı',     rol: 'korsan', hp: 220,  hasar: 12, olcek: 1.06, direkTip: '2', kat: 2, yelkenOlcek: 1.08, pruva: 'cift',  tepe: 'flama' },
  { ek: 'Fırkateyni', rol: 'buyuk',  hp: 290,  hasar: 14, olcek: 1.14, direkTip: '3', kat: 1, yelkenOlcek: 1.14, pruva: 'cift',  tepe: 'flama' },
  { ek: 'Kalyonu',    rol: 'buyuk',  hp: 360,  hasar: 16, olcek: 1.22, direkTip: '3', kat: 2, yelkenOlcek: 1.22, pruva: 'cift',  tepe: 'fener' },
  { ek: 'Savaşçısı',  rol: 'buyuk',  hp: 430,  hasar: 18, olcek: 1.28, direkTip: '3', kat: 2, yelkenOlcek: 1.28, pruva: 'uclu',  tepe: 'fener' },
  { ek: 'Zırhlısı',   rol: 'buyuk',  hp: 520,  hasar: 21, olcek: 1.34, direkTip: '4', kat: 2, yelkenOlcek: 1.34, pruva: 'burun', tepe: 'fener' },
  { ek: 'Komutanı',   rol: 'boss',   hp: 680,  hasar: 24, olcek: 1.40, direkTip: '4', kat: 2, yelkenOlcek: 1.42, pruva: 'uclu',  tepe: 'imparator' },
  { ek: 'Hükümdarı',  rol: 'boss',   hp: 950,  hasar: 28, olcek: 1.48, direkTip: '4', kat: 3, yelkenOlcek: 1.48, pruva: 'uclu',  tepe: 'imparator' }
];

function npcAileleriOku() {
  try {
    const arr = JSON.parse(localStorage.getItem(NPC_AILE_STORAGE) || '[]');
    if (Array.isArray(arr) && arr.length) return arr;
  } catch {}
  return [{ id: 'aile_lotus', ad: 'Lotusun Soysuzları', gemiler: new Array(MAX_NPC_SLOT).fill(null) }];
}
let npcAileler = npcAileleriOku();
let aktifAileId = npcAileler[0].id;
let aktifSlot = 0; // 0..9

function npcAileleriKaydet() {
  try { localStorage.setItem(NPC_AILE_STORAGE, JSON.stringify(npcAileler)); } catch {}
}
function aktifAileAl() {
  return npcAileler.find(a => a.id === aktifAileId) || npcAileler[0];
}

const npcAileAdInp = document.getElementById('npc-aile-ad');
const npcAileSec = document.getElementById('npc-aile-sec');
const npcSlotBar = document.getElementById('npc-slot-bar');
const npcGemiAdInp = document.getElementById('npc-gemi-ad');
const npcRolSel = document.getElementById('npc-rol');
const npcHpInp = document.getElementById('npc-hp');
const npcHasarInp = document.getElementById('npc-hasar');
const npcEkleBtn = document.getElementById('btn-npc-slota-ekle');
const npcRozetEl = document.getElementById('npc-rozet');

function slotOnerisiniUygula(slotIdx, sahneyeUygula = true) {
  const aile = aktifAileAl();
  const on = SLOT_ONERI[Math.max(0, Math.min(MAX_NPC_SLOT - 1, slotIdx))];
  const kisaAile = (aile?.ad || 'Filo').split(/\s+/)[0];
  if (npcGemiAdInp) npcGemiAdInp.value = `${kisaAile} ${on.ek}`;
  if (npcRolSel) npcRolSel.value = on.rol;
  if (npcHpInp) npcHpInp.value = on.hp;
  if (npcHasarInp) npcHasarInp.value = on.hasar;
  if (sahneyeUygula) {
    Object.assign(durum, {
      govdeOlcek: on.olcek,
      direkTip: on.direkTip,
      kat: on.kat,
      yelkenOlcek: on.yelkenOlcek,
      pruva: on.pruva,
      tepe: on.tepe
    });
    sagKapsayici.scale.setScalar(durum.govdeOlcek);
    sSag.gemiOlcek = durum.govdeOlcek;
    surguleriEsitle();
    dnaAktifGuncelle();
    sagArmaYenile();
    uiGuncelle();
  }
}

function slottanYukle(kayit) {
  if (!kayit) return;
  Object.assign(durum, {
    govdeTip: kayit.govdeTip || durum.govdeTip,
    boya: kayit.boya ? { ...kayit.boya } : durum.boya,
    paletId: kayit.paletId || null,
    govdeOlcek: kayit.olcek || 1.1,
    direkTip: kayit.armaDna?.direkTip || '2',
    kat: kayit.armaDna?.kat || 1,
    kesim: kayit.armaDna?.kesim || 'duz',
    yanKanat: kayit.armaDna?.yanKanat || 'yok',
    pruva: kayit.armaDna?.pruva || 'tek',
    tepe: kayit.armaDna?.tepe || 'sade',
    yelkenOlcek: kayit.armaDna?.yelkenOlcek || 1,
    kavis: kayit.armaDna?.kavis || 1,
    egimDeg: kayit.armaDna?.egimDeg || 0,
    fl: kayit.yelken?.float ?? 0.22
  });
  if (kayit.yelken?.paketId && PAKETLER[kayit.yelken.paketId]) durum.paketId = kayit.yelken.paketId;
  if (npcGemiAdInp) npcGemiAdInp.value = kayit.ad || '';
  if (npcRolSel) npcRolSel.value = kayit.rol || 'korsan';
  if (npcHpInp) npcHpInp.value = kayit.hp || 120;
  if (npcHasarInp) npcHasarInp.value = kayit.hasar || 10;
  sagKapsayici.scale.setScalar(durum.govdeOlcek);
  sSag.gemiOlcek = durum.govdeOlcek;
  surguleriEsitle();
  boyaKontrolleriniEsitle();
  paletBarCiz();
  govdeBarCiz();
  dnaAktifGuncelle();
  paketBarCiz();
  floatBarAktifGuncelle();
  sagGovdeYenile();
  sagArmaYenile();
  gorunumUygula();
  uiGuncelle();
}

function npcAileUiCiz() {
  const aile = aktifAileAl();
  if (!aile) return;
  if (!Array.isArray(aile.gemiler) || aile.gemiler.length !== MAX_NPC_SLOT) {
    aile.gemiler = Array.from({ length: MAX_NPC_SLOT }, (_, i) => aile.gemiler?.[i] || null);
  }
  const doluSayi = aile.gemiler.filter(Boolean).length;
  if (npcAileSec) {
    npcAileSec.innerHTML = npcAileler.map(a => {
      const n = (a.gemiler || []).filter(Boolean).length;
      return `<option value="${a.id}"${a.id === aile.id ? ' selected' : ''}>☠ ${a.ad} (${n}/${MAX_NPC_SLOT})</option>`;
    }).join('');
  }
  const sayacEl = document.getElementById('npc-sayac');
  if (sayacEl) sayacEl.textContent = `${doluSayi}/${MAX_NPC_SLOT} Gemi`;
  const slEtiket = document.getElementById('npc-slot-etiket');
  if (slEtiket) slEtiket.textContent = `Slot ${aktifSlot + 1} Seçili`;
  if (npcEkleBtn) {
    const mevcut = aile.gemiler[aktifSlot];
    npcEkleBtn.textContent = mevcut ? `✓ Slot ${aktifSlot + 1} Gemisini Güncelle` : `＋ NPC Ailesine Ekle (Slot ${aktifSlot + 1})`;
  }
  const adimNot = document.getElementById('npc-adim-not');
  if (adimNot) {
    const mevcut = aile.gemiler[aktifSlot];
    adimNot.innerHTML = mevcut
      ? `<b>${aile.ad} · Slot ${aktifSlot + 1}:</b> ${mevcut.ad} (${mevcut.hp} HP · ${mevcut.armaDna.direkTip} Direk). Düzenleyip güncelleyebilir veya sonraki boş slota geçebilirsin.`
      : `<b>${aile.ad} · Slot ${aktifSlot + 1}/${MAX_NPC_SLOT}:</b> Gövde ve Yelken sekmelerinden gemiyi tasarla, ardından <b>NPC Ailesine Ekle</b> butonuna bas — otomatik <b>Slot ${Math.min(MAX_NPC_SLOT, aktifSlot + 2)}</b> açılır!`;
  }
  if (npcRozetEl) {
    npcRozetEl.classList.toggle('acik', doluSayi > 0 || aktifAileId !== null);
    npcRozetEl.innerHTML = `☠ NPC AİLESİ: ${aile.ad.toUpperCase()} (${doluSayi}/${MAX_NPC_SLOT})<small>Aktif Üretim: Slot ${aktifSlot + 1} · Harita otomasyonuna hazır</small>`;
  }
  if (npcSlotBar) {
    npcSlotBar.innerHTML = aile.gemiler.map((g, i) => {
      const sinif = `npc-slot${g ? ' dolu' : ''}${i === aktifSlot ? ' aktif-slot' : ''}`;
      return `<div class="${sinif}" data-slot="${i}" title="${g ? `${g.ad} (${g.hp} HP)` : `Boş Slot ${i + 1}`}">
        ${g ? `<span class="slot-sil" data-slotsil="${i}" title="Slottan kaldır">×</span>` : ''}
        <span>#${i + 1}</span>
        <small>${g ? g.ad.slice(0, 9) : 'Boş'}</small>
      </div>`;
    }).join('');
    npcSlotBar.querySelectorAll('[data-slot]').forEach(el => el.addEventListener('click', e => {
      if (e.target.dataset.slotsil !== undefined) {
        e.stopPropagation();
        const si = Number(e.target.dataset.slotsil);
        aile.gemiler[si] = null;
        npcAileleriKaydet();
        npcAileUiCiz();
        return;
      }
      aktifSlot = Number(el.dataset.slot);
      const mevcut = aile.gemiler[aktifSlot];
      if (mevcut) slottanYukle(mevcut);
      else slotOnerisiniUygula(aktifSlot, false);
      npcAileUiCiz();
    }));
  }
}

document.getElementById('btn-npc-yeni')?.addEventListener('click', () => {
  const ad = (npcAileAdInp?.value || '').trim();
  if (!ad) { npcAileAdInp?.focus(); return; }
  const id = 'aile_' + Date.now().toString(36);
  npcAileler.unshift({ id, ad, gemiler: new Array(MAX_NPC_SLOT).fill(null) });
  aktifAileId = id;
  aktifSlot = 0;
  if (npcAileAdInp) npcAileAdInp.value = '';
  npcAileleriKaydet();
  slotOnerisiniUygula(0, true);
  npcAileUiCiz();
});
npcAileSec?.addEventListener('change', () => {
  aktifAileId = npcAileSec.value;
  const aile = aktifAileAl();
  const ilkBos = (aile.gemiler || []).findIndex(x => !x);
  aktifSlot = ilkBos >= 0 ? ilkBos : 0;
  if (aile.gemiler[aktifSlot]) slottanYukle(aile.gemiler[aktifSlot]);
  else slotOnerisiniUygula(aktifSlot, false);
  npcAileUiCiz();
});
document.getElementById('btn-npc-aile-sil')?.addEventListener('click', () => {
  if (npcAileler.length <= 1) return;
  npcAileler = npcAileler.filter(a => a.id !== aktifAileId);
  aktifAileId = npcAileler[0].id;
  aktifSlot = 0;
  npcAileleriKaydet();
  npcAileUiCiz();
});
document.getElementById('btn-npc-boyut-oner')?.addEventListener('click', () => {
  slotOnerisiniUygula(aktifSlot, true);
});
npcEkleBtn?.addEventListener('click', () => {
  const aile = aktifAileAl();
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  const on = SLOT_ONERI[aktifSlot] || SLOT_ONERI[0];
  const ad = (npcGemiAdInp?.value || '').trim() || `${aile.ad.split(/\s+/)[0]} ${on.ek}`;
  const kayit = {
    slot: aktifSlot + 1,
    ad,
    rol: npcRolSel?.value || on.rol,
    hp: Math.max(40, Number(npcHpInp?.value) || on.hp),
    hasar: Math.max(3, Number(npcHasarInp?.value) || on.hasar),
    olcek: +durum.govdeOlcek.toFixed(2),
    govdeTip: gt.id,
    paletId: durum.paletId || null,
    boya: { ...durum.boya },
    armaDna: {
      govdeTip: gt.id,
      direkTip: durum.direkTip,
      kat: durum.kat,
      kesim: durum.kesim,
      yanKanat: durum.yanKanat,
      pruva: durum.pruva,
      tepe: durum.tepe,
      yelkenOlcek: +durum.yelkenOlcek.toFixed(2),
      kavis: +durum.kavis.toFixed(2),
      egimDeg: durum.egimDeg,
      govdeUzunluk: gt.boyC
    },
    yelken: {
      paketId: durum.paketId,
      dosyaAd: PAKETLER[durum.paketId]?.dosyaAd || null,
      float: durum.fl
    }
  };
  aile.gemiler[aktifSlot] = kayit;
  npcAileleriKaydet();

  // Otomatik bir sonraki boş slota geç (1 → 2 → 3 ... → 10)!
  const sonraki = aile.gemiler.findIndex((g, idx) => idx > aktifSlot && !g);
  const ilkBos = sonraki >= 0 ? sonraki : aile.gemiler.findIndex(g => !g);
  if (ilkBos >= 0) {
    aktifSlot = ilkBos;
    slotOnerisiniUygula(aktifSlot, true);
  }
  npcAileUiCiz();
  const oncekiMetin = npcEkleBtn.textContent;
  npcEkleBtn.textContent = `✓ Slot ${kayit.slot} Kaydedildi!`;
  setTimeout(() => { npcEkleBtn.textContent = oncekiMetin; }, 1200);
});

function aileExportObj() {
  const aile = aktifAileAl();
  return {
    id: aile.id,
    ad: aile.ad,
    olusturmaTarihi: new Date().toISOString(),
    gemiSayisi: aile.gemiler.filter(Boolean).length,
    gemiler: aile.gemiler.filter(Boolean)
  };
}
document.getElementById('btn-npc-json-kopyala')?.addEventListener('click', e => {
  const json = JSON.stringify(aileExportObj(), null, 2);
  navigator.clipboard?.writeText(json).catch(() => {});
  const btn = e.currentTarget;
  btn.textContent = '✓ JSON Kopyalandı!';
  setTimeout(() => { btn.textContent = '📋 Aile JSON Kopyala'; }, 1600);
});
document.getElementById('btn-npc-json-indir')?.addEventListener('click', () => {
  const data = aileExportObj();
  const slug = data.ad.toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, '_').replace(/^_|_$/g, '') || 'npc_ailesi';
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `npc_ailesi_${slug}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---- SEKME 4: KAYITLI ŞABLONLAR, TERSANEYE EKLE & FAVORİLER ----
const SABLON_GOVDE_MAP = {
  salopa: 'klasik_mese', korvet: 'firtina_avcisi', kalyon: 'kraliyet_kalyonu',
  buyuk_firkateyn: 'armada_zirhli', dogu_firkateyn: 'dogu_cunk',
  sancak_amiral: 'altin_amiral', sis_hayaleti_amiral: 'sis_hayaleti',
  kraliyet_avci_clipper: 'volkan_dovme', kraliyet_avci_2: 'volkan_dovme', kraliyet_avci_3: 'volkan_dovme'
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
    const gtId = dna.govdeTip || SABLON_GOVDE_MAP[m.id] || 'klasik_mese';
    const gt = GOVDE_TIPLERI.find(g => g.id === gtId) || GOVDE_TIPLERI[0];
    Object.assign(durum, {
      aktifSablonId: m.id, aktifFavId: null, govdeTip: gtId,
      boya: { bitis: 'lake', ...gt.boya }, paletId: null,
      direkTip: dna.direkTip || '3', kat: dna.kat || 1, kesim: dna.kesim || 'duz',
      yanKanat: dna.yanKanat || 'yok', pruva: dna.pruva || 'tek', tepe: dna.tepe || 'sade',
      yelkenOlcek: dna.yelkenOlcek || 1, kavis: dna.kavis || 1, egimDeg: dna.egimDeg || 0,
      govdeOlcek: Math.max(0.92, m.olcek || 1.14)
    });
    if (m.varsayilanYelken && PAKETLER[m.varsayilanYelken.paketId]) {
      durum.paketId = m.varsayilanYelken.paketId;
      durum.fl = m.varsayilanYelken.float ?? 0.04;
    }
    sagKapsayici.scale.setScalar(durum.govdeOlcek);
    sSag.gemiOlcek = durum.govdeOlcek;
    surguleriEsitle(); boyaKontrolleriniEsitle(); paletBarCiz(); sablonBarCiz(); govdeBarCiz();
    dnaAktifGuncelle(); paketBarCiz(); floatBarAktifGuncelle(); sagGovdeYenile(); sagArmaYenile(); gorunumUygula(); uiGuncelle();
  }));
}

// ---- ELİT YELKEN SEVİYELERİ (GEÇMİŞE DÖNÜK GÜNCELLE + N+1 YENİ SEVİYE → DİREKT OYUNA & ONLİNE SUNUCUYA DAĞITIM!) ----
const yelkenAdInput = document.getElementById('yelken-ad-input');
const yelkenRenkInput = document.getElementById('yelken-renk-input');
const yelkenAciklamaInput = document.getElementById('yelken-aciklama-input');
const cbYelkenGorselUygula = document.getElementById('cb-yelken-gorsel-uygula');
const yelkenEkleBtn = document.getElementById('btn-yelken-ekle');
const elitSvIzgara = document.getElementById('elit-sv-izgara');
const elitSvToplamEl = document.getElementById('elit-sv-toplam');
const elitSvYeniBtn = document.getElementById('btn-elit-sv-yeni');
const elitSvBaslikEl = document.getElementById('elit-sv-baslik');
const elitSvKodEl = document.getElementById('elit-sv-kod');
const ozelYelkenListeEl = document.getElementById('ozel-yelken-liste');

const ozelYelkenleriOku = () => { try { const a = JSON.parse(localStorage.getItem(OZEL_YELKEN_STORAGE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
const ozelYelkenleriYaz = arr => { try { localStorage.setItem(OZEL_YELKEN_STORAGE, JSON.stringify(arr)); } catch {} };

// Elit Seviyeler çalışma kopyası (1..N · sunucudan canlı veri gelince otomatik eşitlenir)
let elitYelkenListe = OZEL_YELKEN_PAKETLERI
  .filter(p => !String(p.id || '').startsWith('sat_yelken_'))
  .map((p, i) => ({ ...p, elitSira: p.elitSira || (i + 1) }));
let elitSvMod = 'mevcut'; // 'mevcut' | 'yeni'
let elitSeciliSira = elitYelkenListe[0]?.elitSira || 1;

function gorselWebpCevir(srcUrl) {
  return new Promise((ok, red) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      ok({ dataUrl: c.toDataURL('image/webp', 0.85), temelRenk: baskinRenkBul(img) });
    };
    img.onerror = () => red(new Error('Görsel okunamadı'));
    img.src = srcUrl;
  });
}

function elitSvFormDoldur(gemiyeGiy = false) {
  const sonrakiNo = elitYelkenListe.length + 1;
  if (elitSvToplamEl) elitSvToplamEl.textContent = `${elitYelkenListe.length} Seviye`;
  if (elitSvYeniBtn) elitSvYeniBtn.textContent = `＋ ${sonrakiNo}. Seviye Yeni Elit Yelken Oluştur`;

  if (elitSvMod === 'yeni') {
    if (elitSvBaslikEl) elitSvBaslikEl.textContent = `＋ ${sonrakiNo}. Seviye Yeni Elit Yelken`;
    if (elitSvKodEl) elitSvKodEl.textContent = `elit_sv${sonrakiNo}.webp`;
    if (yelkenAdInput && !yelkenAdInput.value.trim()) yelkenAdInput.value = '';
    if (yelkenRenkInput) yelkenRenkInput.value = '#ffe278';
    if (yelkenAciklamaInput) yelkenAciklamaInput.value = `${sonrakiNo}. Seviye Elit Yelken — Özel koleksiyon sancağı.`;
    if (yelkenEkleBtn) yelkenEkleBtn.textContent = `🚀 ${sonrakiNo}. Elit Seviyeyi Ekle (Online Dağıt)`;
  } else {
    const p = elitYelkenListe.find(x => x.elitSira === elitSeciliSira) || elitYelkenListe[0];
    if (!p) return;
    elitSeciliSira = p.elitSira;
    if (elitSvBaslikEl) elitSvBaslikEl.textContent = `✏️ ${p.elitSira}. Elit Seviyeyi Güncelle`;
    if (elitSvKodEl) elitSvKodEl.textContent = `${p.gorselId}.webp`;
    if (yelkenAdInput) yelkenAdInput.value = p.ad || '';
    if (yelkenRenkInput) yelkenRenkInput.value = p.renkKod || '#ffe278';
    if (yelkenAciklamaInput) yelkenAciklamaInput.value = p.aciklama || '';
    if (yelkenEkleBtn) yelkenEkleBtn.textContent = `🚀 ${p.elitSira}. Elit Seviyeyi Güncelle (Online Dağıt)`;
    if (gemiyeGiy && PAKETLER[p.gorselId]) {
      durum.paketId = p.gorselId;
      paketBarCiz();
      yelkenUygula();
      uiGuncelle();
    }
  }
}

function elitSvIzgaraCiz() {
  if (!elitSvIzgara) return;
  elitSvIzgara.innerHTML = elitYelkenListe.map(p => {
    const url = p.gorselUrl || YELKEN_GORSEL_URL[p.gorselId] || '';
    const aktif = elitSvMod === 'mevcut' && elitSeciliSira === p.elitSira;
    return `<button class="elit-sv-kart${aktif ? ' aktif' : ''}" data-elitsira="${p.elitSira}" title="${p.elitSira}. Seviye · ${p.ad} (Seçip geçmişe dönük güncelleyebilirsin)">
      <img src="${url}" alt="">
      <div style="min-width:0;flex:1">
        <b style="color:${p.renkKod || '#ffe278'}">${p.elitSira}. ${p.ad}</b>
        <small>${p.gorselId}.webp</small>
      </div>
    </button>`;
  }).join('');
  elitSvIzgara.querySelectorAll('[data-elitsira]').forEach(btn => btn.addEventListener('click', () => {
    elitSvMod = 'mevcut';
    elitSeciliSira = Number(btn.dataset.elitsira);
    elitSvIzgaraCiz();
    elitSvFormDoldur(true);
  }));
}

elitSvYeniBtn?.addEventListener('click', () => {
  elitSvMod = 'yeni';
  elitSvIzgaraCiz();
  elitSvFormDoldur(false);
  yelkenAdInput?.focus();
});

function ozelYelkenListeCiz() {
  if (!ozelYelkenListeEl) return;
  const kayitlar = ozelYelkenleriOku();
  if (!kayitlar.length) { ozelYelkenListeEl.innerHTML = ''; return; }
  ozelYelkenListeEl.innerHTML = `<div style="width:100%;font-size:9px;color:#b8c8bc;margin-top:2px">Önceki yerel yüklemeler (tıkla → 3D gemiye al &amp; Elit Seviye olarak yayınla):</div>` + kayitlar.map(y =>
    `<span class="oy-cip" data-oysec="${y.id}" title="Tıkla: 3D gemiye giy ve Elit Seviye formuna al">★ ${y.ad}<button data-oysil="${y.id}" title="Yerel listeden kaldır">×</button></span>`
  ).join('');
  ozelYelkenListeEl.querySelectorAll('[data-oysec]').forEach(el => el.addEventListener('click', ev => {
    if (ev.target?.dataset?.oysil) return;
    const y = ozelYelkenleriOku().find(x => x.id === el.dataset.oysec);
    if (!y) return;
    if (PAKETLER[y.id]) {
      durum.paketId = y.id;
      paketBarCiz(); yelkenUygula(); uiGuncelle();
    }
    if (yelkenAdInput) yelkenAdInput.value = y.ad || '';
    if (cbYelkenGorselUygula) cbYelkenGorselUygula.checked = true;
    toastGoster(`⛵ "${y.ad}" 3D gemiye alındı! Yukarıdan bir Elit Seviye (veya +Yeni Seviye) seçip "Elit Seviyeyi Güncelle" butonuna bas.`);
  }));
  ozelYelkenListeEl.querySelectorAll('[data-oysil]').forEach(b => b.addEventListener('click', ev => {
    ev.stopPropagation();
    ozelYelkenleriYaz(ozelYelkenleriOku().filter(x => x.id !== b.dataset.oysil));
    ozelYelkenListeCiz();
  }));
}
for (const y of ozelYelkenleriOku()) {
  if (!PAKETLER[y.id] && y.dataUrl) {
    const img = new Image(); img.src = y.dataUrl;
    ozelYelkenGorseliKaydet(y.id, img, y.dataUrl);
    PAKETLER[y.id] = { gorselId: y.id, etiket: '★ ' + y.ad.slice(0, 10), temelRenk: y.temelRenk || '#382a20', amblem: '#e8c45e', amblem2: '#fff2b0', desen: 'pusula', dosyaAd: y.ad };
  }
}

yelkenEkleBtn?.addEventListener('click', async () => {
  const ad = (yelkenAdInput?.value || '').trim();
  const renkKod = yelkenRenkInput?.value || '#ffe278';
  const aciklama = (yelkenAciklamaInput?.value || '').trim();
  const aktifPkt = PAKETLER[durum.paketId];
  const aktifSrcUrl = aktifPkt ? YELKEN_GORSEL_URL[aktifPkt.gorselId] : null;
  const gorselDegissinMi = elitSvMod === 'yeni' || !!cbYelkenGorselUygula?.checked;

  let webpDataUrl = null;
  let baskinRenk = aktifPkt?.temelRenk || '#241e18';
  if (gorselDegissinMi) {
    if (!aktifSrcUrl) {
      toastGoster('Önce bir sancak görseli seç veya ekrana sürükle-bırak!', true);
      return;
    }
    try {
      const sonuc = await gorselWebpCevir(aktifSrcUrl);
      webpDataUrl = sonuc.dataUrl;
      baskinRenk = sonuc.temelRenk || baskinRenk;
    } catch {
      toastGoster('Seçili sancak görseli WebP formatına çevrilemedi!', true);
      return;
    }
  }

  let hedefId, hedefSira, hedefAd;
  if (elitSvMod === 'yeni') {
    hedefSira = elitYelkenListe.length + 1;
    hedefId = `elit_sv${hedefSira}`;
    hedefAd = ad || `${hedefSira}. Seviye Elit Yelken`;
    elitYelkenListe.push({
      id: hedefId, elitSira: hedefSira, ad: hedefAd, kisaAd: `${hedefSira} · ${hedefAd.slice(0, 14)}`,
      fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci', gorselId: hedefId,
      temelRenk: baskinRenk, amblem: renkKod, amblem2: '#ffffff', desen: 'tac',
      renkKod, aciklama: aciklama || `${hedefSira}. Seviye Elit Yelken.`
    });
    elitSvMod = 'mevcut';
    elitSeciliSira = hedefSira;
  } else {
    const p = elitYelkenListe.find(x => x.elitSira === elitSeciliSira);
    if (!p) return;
    hedefId = p.gorselId;
    hedefSira = p.elitSira;
    if (ad) { p.ad = ad; p.kisaAd = `${p.elitSira} · ${ad.slice(0, 14)}`; }
    hedefAd = p.ad;
    p.renkKod = renkKod;
    if (aciklama) p.aciklama = aciklama;
    if (gorselDegissinMi) p.temelRenk = baskinRenk;
  }

  yelkenEkleBtn.disabled = true;
  yelkenEkleBtn.textContent = '⏳ Güncelleniyor & Dağıtılıyor...';
  const payload = {
    liste: elitYelkenListe,
    yeniGorselId: webpDataUrl ? hedefId : null,
    imageDataUrl: webpDataUrl,
    degisenSira: hedefSira,
    degisenAd: hedefAd
  };

  let onlineOk = false, dosyaOk = false, oyuncuSay = 0;

  // 1) Online sunucuya yaz + tüm bağlı kaptanlara anında broadcast et!
  try {
    const r = await fetch('/api/canli-ozellestirme/yelken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if (j.ok) {
      onlineOk = true;
      oyuncuSay = j.oyuncular || 0;
      if (Array.isArray(j.elitYelkenler)) elitYelkenListe = j.elitYelkenler.map(x => ({ ...x }));
      CANLI_KANAL?.postMessage(j);
    }
  } catch {}

  // 2) Geliştirme ortamındaysa doğrudan assets/yelkenler/*.webp ve client/src/envanter.js içine yaz!
  try {
    const r2 = await fetch('/api/atolye/yelken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const j2 = await r2.json();
    if (j2.ok) dosyaOk = true;
  } catch {}

  if (webpDataUrl) {
    const img = new Image(); img.src = webpDataUrl;
    ozelYelkenGorseliKaydet(hedefId, img, webpDataUrl);
    PAKETLER[hedefId] = {
      gorselId: hedefId,
      etiket: `${hedefSira} · ${hedefAd.slice(0, 11)}`,
      temelRenk: baskinRenk, amblem: renkKod, amblem2: '#ffffff', desen: 'tac'
    };
    durum.paketId = hedefId;
  } else if (PAKETLER[hedefId]) {
    PAKETLER[hedefId].etiket = `${hedefSira} · ${hedefAd.slice(0, 11)}`;
  }

  if (!onlineOk) {
    const yerelListe = elitYelkenListe.map(p => (p.gorselId === hedefId && webpDataUrl) ? { ...p, dataUrl: webpDataUrl } : p);
    CANLI_KANAL?.postMessage({
      surum: Date.now(),
      elitYelkenler: yerelListe,
      sonMesaj: `⛵ ${hedefSira}. Seviye Elit Yelken güncellendi: ${hedefAd}!`
    });
  }

  // Eğer önceki yerel listede aynı isimle eklenmiş eski kayıt varsa çakışmayı temizle
  const kalanYerel = ozelYelkenleriOku().filter(x => (x.ad || '').toLowerCase() !== hedefAd.toLowerCase());
  if (kalanYerel.length !== ozelYelkenleriOku().length) {
    ozelYelkenleriYaz(kalanYerel);
    ozelYelkenListeCiz();
  }

  paketBarCiz();
  elitSvIzgaraCiz();
  elitSvFormDoldur(false);
  yelkenUygula();
  uiGuncelle();

  toastGoster(
    onlineOk
      ? `⛵ ${hedefSira}. Seviye (${hedefAd}) güncellendi ve online sunucuda herkese dağıtıldı! (${oyuncuSay} aktif kaptan${dosyaOk ? ' · koda işlendi' : ''})`
      : dosyaOk
      ? `⛵ ${hedefSira}. Seviye (${hedefAd}) koda & assets klasörüne yazıldı ve açık oyun sekmelerine aktarıldı!`
      : `⛵ ${hedefSira}. Seviye (${hedefAd}) açık oyun sekmelerine aktarıldı! (Kalıcı yazım için npm run dev veya npm run server açık olmalı)`
  );
  yelkenEkleBtn.disabled = false;
});

const gemiAdInput = document.getElementById('gemi-ad-input');
const gemiElitSvSelect = document.getElementById('gemi-elit-sv');
const gemiEkleBtn = document.getElementById('btn-gemi-ekle');
const ozelGemiListeEl = document.getElementById('ozel-gemi-liste');
const ozelGemileriOku = () => { try { const a = JSON.parse(localStorage.getItem(OZEL_GEMI_STORAGE) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
const ozelGemileriYaz = arr => { try { localStorage.setItem(OZEL_GEMI_STORAGE, JSON.stringify(arr)); } catch {} };
function ozelGemiListeCiz() {
  if (!ozelGemiListeEl) return;
  ozelGemiListeEl.innerHTML = ozelGemileriOku().map(g =>
    `<span class="oy-cip" style="border-color:rgba(255,213,107,.55);background:rgba(110,74,20,.38);color:#fff0c4">👑 ${g.elitSv ? `Sv.${g.elitSv} · ` : ''}${g.ad}<button data-ogsil="${g.id}">×</button></span>`
  ).join('');
  ozelGemiListeEl.querySelectorAll('[data-ogsil]').forEach(b => b.addEventListener('click', () => {
    ozelGemileriYaz(ozelGemileriOku().filter(x => x.id !== b.dataset.ogsil));
    ozelGemiListeCiz();
  }));
}
gemiEkleBtn?.addEventListener('click', () => {
  const gt = GOVDE_TIPLERI.find(g => g.id === durum.govdeTip) || GOVDE_TIPLERI[0];
  const ad = (gemiAdInput?.value || '').trim() || sinifAdiHesapla(durum);
  const elitSv = Math.max(1, Math.min(10, Number(gemiElitSvSelect?.value || 1)));
  const p = PAKETLER[durum.paketId], srcUrl = p ? YELKEN_GORSEL_URL[p.gorselId] : null;
  const kaydetGemi = (yelkenDataUrl, yelkenId) => {
    const liste = ozelGemileriOku();
    liste.push({
      id: 'ozel_gemi_' + Date.now().toString(36), ad,
      kategori: 'elit', elitSv,
      sinif: `Elit Sv.${elitSv} · Özel Elit Tasarım`,
      para: 'inci', fiyat: 450 + elitSv * 35, maxHp: 480 + elitSv * 18, olcek: durum.govdeOlcek, govdeUzunluk: gt.boyC,
      solKap: 10, sagKap: 10, onKap: 5, toplamKap: 25,
      hizEk: 9 + Math.floor(elitSv * 0.8), donusEk: 11 + Math.floor(elitSv * 0.6),
      hasarC: +(1.18 + elitSv * 0.012).toFixed(2), menzilEk: 11 + elitSv,
      renkKod: '#ffe066', kaliteSinif: 5, boya: { ...durum.boya },
      yelkenDataUrl: yelkenDataUrl || null,
      varsayilanYelken: yelkenId ? { paketId: yelkenId, gorselId: yelkenId, float: durum.fl } : null,
      armaDna: { govdeTip: gt.id, direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat, pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis, egimDeg: durum.egimDeg, govdeUzunluk: gt.boyC },
      dnaOzet: `${durum.direkTip} Direk · ${gt.sinif}`,
      aciklama: `${ad} — Elit Sv.${elitSv} özel tasarım · 25 Top.`
    });
    ozelGemileriYaz(liste); ozelGemiListeCiz();
    if (gemiAdInput) gemiAdInput.value = '';
    gemiEkleBtn.textContent = '✓ Eklendi!';
    setTimeout(() => { gemiEkleBtn.textContent = '+ Elit Tasarım Olarak Ekle'; }, 1500);
  };
  if (srcUrl && p) {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      const oran = Math.min(1, 512 / Math.max(img.width || 1, img.height || 1));
      c.width = Math.max(64, Math.round((img.width || 512) * oran));
      c.height = Math.max(64, Math.round((img.height || 512) * oran));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      kaydetGemi(c.toDataURL('image/webp', 0.84), 'og_y_' + Date.now().toString(36));
    };
    img.onerror = () => kaydetGemi(null, null);
    img.src = srcUrl;
  } else kaydetGemi(null, null);
});

// ---- 6 DNA Buton Grubu & Favoriler ----
const DNA_ANAHTARLAR = ['direkTip', 'kat', 'kesim', 'yanKanat', 'pruva', 'tepe'];
function dnaBarlariCiz() {
  for (const key of DNA_ANAHTARLAR) {
    const el = document.getElementById('dna-' + key);
    if (!el) continue;
    const secenekler = YELKEN_DNA_SECENEKLER[key] || [];
    el.innerHTML = secenekler.map(s => `<button class="btn${String(durum[key]) === String(s.id) ? ' aktif' : ''}" data-key="${key}" data-val="${s.id}">${s.ad}</button>`).join('');
    el.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
      const val = key === 'kat' ? Number(btn.dataset.val) : btn.dataset.val;
      durum[key] = val;
      if (key === 'direkTip') { durum.egimDeg = val === '3egik' ? -9 : 0; slE.value = durum.egimDeg; }
      durum.aktifFavId = null;
      dnaAktifGuncelle(); sagArmaYenile(); favoriListeCiz(); uiGuncelle();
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

let favoriler = [];
try { favoriler = JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch { favoriler = []; }
const favorileriKaydet = () => { try { localStorage.setItem(FAV_KEY, JSON.stringify(favoriler)); } catch {} };
const favListe = document.getElementById('fav-liste');
function favoriListeCiz() {
  if (!favListe) return;
  favListe.innerHTML = favoriler.map(f =>
    `<span class="fav-cip${durum.aktifFavId === f.id ? ' aktif' : ''}" data-fav="${f.id}">★ ${f.ad}<span class="sil" data-sil="${f.id}">×</span></span>`
  ).join('');
  favListe.querySelectorAll('.fav-cip').forEach(cip => cip.addEventListener('click', e => {
    if (e.target.dataset.sil) {
      e.stopPropagation();
      favoriler = favoriler.filter(x => x.id !== e.target.dataset.sil);
      favorileriKaydet(); favoriListeCiz(); return;
    }
    const f = favoriler.find(x => x.id === cip.dataset.fav);
    if (!f) return;
    Object.assign(durum, {
      govdeTip: f.govdeTip || durum.govdeTip, boya: f.boya ? { ...f.boya } : durum.boya,
      direkTip: f.direkTip, kat: f.kat, kesim: f.kesim, yanKanat: f.yanKanat,
      pruva: f.pruva, tepe: f.tepe, yelkenOlcek: f.yelkenOlcek, kavis: f.kavis,
      egimDeg: f.egimDeg, govdeOlcek: f.govdeOlcek, fl: f.fl, aktifFavId: f.id
    });
    if (f.paketId && PAKETLER[f.paketId]) durum.paketId = f.paketId;
    surguleriEsitle(); boyaKontrolleriniEsitle(); dnaAktifGuncelle(); paketBarCiz(); floatBarAktifGuncelle();
    sagKapsayici.scale.setScalar(durum.govdeOlcek); sSag.gemiOlcek = durum.govdeOlcek;
    sagGovdeYenile(); sagArmaYenile(); gorunumUygula(); favoriListeCiz(); uiGuncelle();
  }));
}

function rastgeleUyumluGemiUret() {
  const dna = uyumluDnaUret();
  Object.assign(durum, {
    direkTip: dna.direkTip, kat: dna.kat, kesim: dna.kesim, yanKanat: dna.yanKanat,
    pruva: dna.pruva, tepe: dna.tepe, yelkenOlcek: dna.yelkenOlcek, kavis: dna.kavis, egimDeg: dna.egimDeg, aktifFavId: null
  });
  surguleriEsitle(); dnaAktifGuncelle(); sagArmaYenile(); favoriListeCiz(); uiGuncelle();
}

const paketBar = document.getElementById('paket-bar');
function paketBarCiz() {
  if (!paketBar) return;
  paketBar.innerHTML = Object.entries(PAKETLER).map(([id, p]) =>
    `<button class="btn${id === durum.paketId ? ' aktif' : ''}" data-paket="${id}">${p.etiket}</button>`
  ).join('');
  paketBar.querySelectorAll('[data-paket]').forEach(btn => btn.addEventListener('click', () => {
    durum.paketId = btn.dataset.paket;
    paketBarCiz(); gorunumUygula(); uiGuncelle();
  }));
}
function floatBarAktifGuncelle() {
  document.querySelectorAll('#float-bar .btn').forEach(b => b.classList.toggle('aktif', Math.abs(+b.dataset.fl - durum.fl) < 0.01));
}

let ozelSayac = 1;
function dosyaYukle(dosyalar) {
  Array.from(dosyalar || []).forEach(dosya => {
    if (!dosya.type?.startsWith('image/')) return;
    const url = URL.createObjectURL(dosya);
    const img = new Image();
    img.onload = () => {
      const hamAd = dosya.name.replace(/\.[^.]+$/, '');
      const id = 'ozel_' + (ozelSayac++) + '_' + hamAd.slice(0, 12);
      ozelYelkenGorseliKaydet(id, img, url);
      PAKETLER[id] = { gorselId: id, etiket: '📷 ' + hamAd.slice(0, 10), temelRenk: baskinRenkBul(img), amblem: '#f0cf6a', amblem2: '#fff2b0', desen: 'pusula', dosyaAd: dosya.name };
      durum.paketId = id;
      paketBarCiz(); gorunumUygula(); uiGuncelle();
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
window.addEventListener('drop', e => { e.preventDefault(); dragDerinlik = 0; dropOverlay?.classList.remove('aktif'); if (e.dataTransfer?.files?.length) dosyaYukle(e.dataTransfer.files); });

const sSol = { x: -26, z: 6, h: durum.yaw, v: 11, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.14 };
const sSag = { x: 16,  z: -6, h: durum.yaw, v: 11, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };

const slG = document.getElementById('sl-govde');
const slY = document.getElementById('sl-yelken');
const slK = document.getElementById('sl-kavis');
const slE = document.getElementById('sl-egim');
const slZ = document.getElementById('sl-zoom');
const cbDon = document.getElementById('cb-don');
const cbIz = document.getElementById('cb-iz');
const cbEko = document.getElementById('cb-eko');

function surguleriEsitle() {
  slY.value = durum.yelkenOlcek; slK.value = durum.kavis; slE.value = durum.egimDeg; slG.value = durum.govdeOlcek; slZ.value = durum.zoom;
}
function onayKoduMetni() {
  const p = PAKETLER[durum.paketId];
  return `GEMI[gt=${durum.govdeTip}|boya=${durum.boya.govde}/${durum.boya.serit}/${durum.boya.bitis || 'eskitme'}|d=${durum.direkTip}|kat=${durum.kat}|kes=${durum.kesim}|pru=${durum.pruva}|y=${durum.yelkenOlcek.toFixed(2)}|g=${durum.govdeOlcek.toFixed(2)}|s=${p?.dosyaAd || durum.paketId}]`;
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
  document.getElementById('v-zoom').textContent = durum.zoom + ' m';
  document.getElementById('st-ad').textContent = ad;
  document.getElementById('st-kod').textContent = onayKoduMetni();
  document.getElementById('yeni-rozet').innerHTML =
    `SAĞ: ${ad.toUpperCase()}` +
    `<small>${secenekAd('direkTip', durum.direkTip)} · ${secenekAd('kat', durum.kat)} · ${secenekAd('kesim', durum.kesim)} · ${secenekAd('pruva', durum.pruva)}</small>`;
}

document.getElementById('btn-rastgele')?.addEventListener('click', rastgeleUyumluGemiUret);
document.getElementById('btn-favori')?.addEventListener('click', e => {
  const id = 'fav_' + Date.now().toString(36);
  favoriler.unshift({ id, ad: sinifAdiHesapla(durum), govdeTip: durum.govdeTip, boya: { ...durum.boya }, direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat, pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis, egimDeg: durum.egimDeg, govdeOlcek: durum.govdeOlcek, paketId: durum.paketId, fl: durum.fl });
  if (favoriler.length > 16) favoriler.pop();
  durum.aktifFavId = id; favorileriKaydet(); favoriListeCiz();
  const btn = e.currentTarget; btn.textContent = '✓ Kaydedildi';
  setTimeout(() => { btn.textContent = '★ Kaydet'; }, 1200);
});
document.getElementById('btn-kopyala')?.addEventListener('click', e => {
  navigator.clipboard?.writeText(`${sinifAdiHesapla(durum)} → ${onayKoduMetni()}`).catch(() => {});
  const btn = e.currentTarget; btn.textContent = '✓ Kopyalandı!';
  setTimeout(() => { btn.textContent = '📋 Tasarım Kodunu Kopyala'; }, 1600);
});

slG.addEventListener('input', () => { durum.govdeOlcek = +slG.value; sSag.gemiOlcek = durum.govdeOlcek; sagKapsayici.scale.setScalar(durum.govdeOlcek); uiGuncelle(); });
slY.addEventListener('input', () => { durum.yelkenOlcek = +slY.value; armaPlanla(); });
slK.addEventListener('input', () => { durum.kavis = +slK.value; armaPlanla(); });
slE.addEventListener('input', () => { durum.egimDeg = +slE.value; armaPlanla(); });
slZ.addEventListener('input', () => { durum.zoom = +slZ.value; uiGuncelle(); });
cbDon.addEventListener('change', () => { durum.otoDon = cbDon.checked; });
cbIz.addEventListener('change', () => { durum.izAcik = cbIz.checked; });
cbEko?.addEventListener('change', () => { durum.ekoMod = cbEko.checked; });
document.querySelectorAll('#float-bar .btn').forEach(btn => btn.addEventListener('click', () => {
  durum.fl = +btn.dataset.fl; floatBarAktifGuncelle(); yelkenUygula(); uiGuncelle();
}));

window.addEventListener('keydown', e => {
  if (e.code === 'Space' && !/INPUT|TEXTAREA|BUTTON|SELECT/.test(document.activeElement?.tagName || '')) {
    e.preventDefault(); rastgeleUyumluGemiUret();
  }
});

let surukle = false, sonX = 0;
wrap.addEventListener('pointerdown', e => { surukle = true; sonX = e.clientX; });
window.addEventListener('pointermove', e => { if (!surukle) return; durum.yaw -= (e.clientX - sonX) * 0.009; sonX = e.clientX; });
window.addEventListener('pointerup', () => { surukle = false; });
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  durum.zoom = Math.max(85, Math.min(290, Math.round(durum.zoom + (e.deltaY > 0 ? 10 : -10))));
  slZ.value = durum.zoom; uiGuncelle();
}, { passive: false });

// İlk kurulum
paletBarCiz();
boyaKontrolleriniEsitle();
sablonBarCiz();
govdeBarCiz();
ozelYelkenListeCiz();
ozelGemiListeCiz();
elitSvIzgaraCiz();
elitSvFormDoldur(false);
dnaBarlariCiz();
paketBarCiz();
favoriListeCiz();
sagGovdeYenile();
sagArmaYenile();
gorunumUygula();
surguleriEsitle();
if (cbIz) cbIz.checked = durum.izAcik;
if (cbEko) cbEko.checked = durum.ekoMod;
yelkenGorselleriHazir(() => { gorunumUygula(); elitSvIzgaraCiz(); });
slotOnerisiniUygula(0, false);
npcAileUiCiz();
uiGuncelle();

// Sunucuda daha önce yayınlanmış canlı Ana Elit & Elit Yelken Seviyelerini otomatik çek
fetch('/api/canli-ozellestirme', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : null)
  .then(d => {
    if (!d || !d.ok) return;
    if (d.anaElit) canliOzellestirmeUygula({ anaElit: d.anaElit });
    if (Array.isArray(d.elitYelkenler) && d.elitYelkenler.length) {
      elitYelkenListe = d.elitYelkenler.map(x => ({ ...x }));
      canliOzellestirmeUygula({ elitYelkenler: d.elitYelkenler }, () => {
        for (const p of elitYelkenListe) {
          if (p.gorselUrl) {
            PAKETLER[p.gorselId] = {
              gorselId: p.gorselId,
              etiket: `${p.elitSira} · ${p.ad.slice(0, 11)}`,
              temelRenk: p.temelRenk || '#241e18',
              amblem: p.amblem || '#ffe278',
              amblem2: p.amblem2 || '#ffffff',
              desen: p.desen || 'tac'
            };
          }
        }
        paketBarCiz();
        elitSvIzgaraCiz();
        yelkenUygula();
      });
      elitSvIzgaraCiz();
      elitSvFormDoldur(false);
    }
  })
  .catch(() => {});

let T = 0, fr = 0, seyirX = 0, seyirZ = 0, fpsOrt = 30, sonKareMs = 0, donguRaf = 0;
const fpsRozet = document.getElementById('fps-rozet');
function dongu(simdi) {
  donguRaf = 0;
  if (document.hidden) return;
  donguRaf = requestAnimationFrame(dongu);
  const minAralik = durum.ekoMod ? (surukle ? 1000 / 45 : 1000 / 30) : (1000 / 60);
  if (sonKareMs && (simdi - sonKareMs) < minAralik - 1) return;
  const dt = Math.min((simdi - (sonKareMs || simdi)) / 1000, .05) || 0.016;
  sonKareMs = simdi;
  T += dt; fr++;
  fpsOrt += ((1 / Math.max(.004, dt)) - fpsOrt) * .12;
  if (fr % 12 === 0 && fpsRozet) fpsRozet.textContent = `${Math.round(fpsOrt)} FPS${durum.ekoMod ? ' · Eko' : ''}`;
  if (durum.otoDon) durum.yaw += dt * 0.45;
  const hiz = durum.izAcik ? 10.5 : 0;
  seyirX += Math.cos(durum.yaw) * hiz * dt;
  seyirZ -= Math.sin(durum.yaw) * hiz * dt;
  sSol.x = seyirX - 26; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
  sSag.x = seyirX + 14; sSag.z = seyirZ - 4; sSag.h = durum.yaw; sSag.v = hiz;
  const hSol = gemiPoz(solGemi.grup, sSol, T, false, dt);
  const hSag = gemiPoz(sagKapsayici, sSag, T, false, dt);
  yelkenGuncelle(solGemi, sSol, T, fr);
  if (sagArma) yelkenGuncelle(sagArma, sSag, T, fr);
  if (durum.izAcik) {
    fx.gemiSuIzi(sSol, hSol, T, fr, false, dt);
    fx.gemiSuIzi(sSag, hSag, T, fr, false, dt);
    fx.guncelle(dt, T);
  }
  deniz.guncelle(T, C, seyirX, seyirZ);
  kameraTakip(seyirX + 10, seyirZ + 2, durum.zoom, dt, 0, 0);
  ciz();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !donguRaf) { sonKareMs = 0; donguRaf = requestAnimationFrame(dongu); }
});
donguRaf = requestAnimationFrame(dongu);
