// GEMİ ATÖLYESİ (sade sürüm): tek gemi · 4 adım · Kaydet / Export / Oyuna ekle (dosya indirir).
// Eski atölye: eski-surumler/gemi-atolyesi-eski/
import './render/renkYonetimi.js';
import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiPoz, yelkenGuncelle, govdeBoyaUygula, yelkenFloatUygula,
  yelkenGorselleriHazir, YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, GOVDE_TIPLERI, GOVDE_PALETLERI
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';

const $ = id => document.getElementById(id);
const KAYIT_ANAHTAR = 'yelkenli_atolye_tasarimlar_v2';
const SV3_FLOAT = 0.04; // Yelkenler her zaman Float Sv.3 · Tersane Çıkışı (en canlı) görünür

// ---- Seçenekler (birbirinin aynısı görünenler birleştirildi) ----
const GOVDE_LISTESI = [
  ['elit_uzun_3d', 'Elit Uzun Amiral'],
  ['elit_uzun_pruva_3d', 'Elit Uzun Pruva'],
  ['kuzgun_amiral_3d', 'Kuzgun Amiral'],
  ['kartal_amiral_3d', 'Kartal Kafa'],
  ['altin_melek_3d', 'Altın Melek Amiral'],
  ['ejderha_sancak_3d', 'Ejderha Sancak'],
  ['yeni_nesil_2_3d', 'Yeni Nesil'],
  ['dev_top_kalyon_1_3d', 'Dev Top Kalyon'],
  ['dev_top_firkateyn_2_3d', 'Dev Top Fırkateyn'],
  ['dev_top_avci_3_3d', 'Dev Top Avcı'],
  ['dev_top_amiral_4_3d', 'Dev Top Amiral'],
  ['dev_top_sancak_5_3d', 'Dev Top Sancak'],
  ['klasik_mese', 'Klasik Ahşap (basit)']
].map(([id, ad]) => ({ id, ad, gt: GOVDE_TIPLERI.find(g => g.id === id) })).filter(x => x.gt);
// Aynı GLB dosyasını kullanan eski gövde adları → listedeki karşılığı
const GLB_URL_GOVDE = Object.fromEntries(GOVDE_LISTESI.filter(x => x.gt.glbGovde).map(x => [x.gt.glbGovde.url, x.id]));
GLB_URL_GOVDE['/modeller3d/kartal_amiral_3x.glb'] = 'kartal_amiral_3d';
GLB_URL_GOVDE['/modeller3d/tripo_segment.glb'] = 'yeni_nesil_2_3d';

const KESIM_GORUNEN = ['duz', 'kemer', 'kirlancic', 'kuzgun', 'kalkan', 'yelpaze', 'latin'];
const KESIM_BIRLESTIR = { viking: 'duz', hilal_kesim: 'kemer', yarasa: 'kirlancic', tac: 'kalkan' };
const SECENEK = {
  direkTip: YELKEN_DNA_SECENEKLER.direkTip,
  kat: YELKEN_DNA_SECENEKLER.kat,
  kesim: YELKEN_DNA_SECENEKLER.kesim.filter(k => KESIM_GORUNEN.includes(k.id)),
  yanKanat: YELKEN_DNA_SECENEKLER.yanKanat,
  pruva: YELKEN_DNA_SECENEKLER.pruva,
  tepe: YELKEN_DNA_SECENEKLER.tepe
};
const SURGULER = ['olcek', 'govUz', 'govEn', 'govYuk', 'govSu', 'yelkenOlcek', 'kavis', 'egimDeg'];
const surguYazi = (k, v) => k === 'egimDeg' ? `${v > 0 ? '+' : ''}${v}°` : k === 'govSu' ? `${v > 0 ? '+' : ''}${(+v).toFixed(2)}` : /^gov/.test(k) ? `%${Math.round(v * 100)}` : `${(+v).toFixed(2)}×`;
const BITISLER = [['eskitme', 'Mat ahşap'], ['lake', 'Parlak lake'], ['zirhli', 'Metalik zırh']];

// ---- Tasarım durumu (tek kaynak) ----
const VARSAYILAN = () => ({
  ad: '',
  govdeTip: 'elit_uzun_3d',
  olcek: 1.3,
  boya: { bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' },
  direkTip: '3', kat: 2, kesim: 'duz', yanKanat: 'yok', pruva: 'tek', tepe: 'sade',
  yelkenOlcek: 1.3, kavis: 1.0, egimDeg: 0,
  govUz: 1, govEn: 1, govYuk: 1, govSu: 0, // 3D gövde oranları (1 = orijinal)
  sancak: { gorselId: 'ana_elit_1', dataUrl: null, float: SV3_FLOAT }
});
let t = VARSAYILAN();

function temizle(x) {
  const v = VARSAYILAN();
  const d = { ...v, ...x, boya: { ...v.boya, ...(x?.boya || {}) }, sancak: { ...v.sancak, ...(x?.sancak || {}) } };
  if (!GOVDE_LISTESI.some(g => g.id === d.govdeTip)) d.govdeTip = 'elit_uzun_3d';
  d.kesim = KESIM_BIRLESTIR[d.kesim] || d.kesim;
  if (!KESIM_GORUNEN.includes(d.kesim)) d.kesim = 'duz';
  d.kat = +d.kat || 1;
  d.sancak.float = SV3_FLOAT;
  return d;
}

// ---- Sahne ----
const { R, S, C, kameraTakip, ciz } = sahneKur($('wrap'), { genislik: () => innerWidth, yukseklik: () => innerHeight, pikselOrani: 1.25, golgeBoyu: 1024 });
const deniz = denizKur(S);
const kap = new THREE.Group();
S.add(kap);
let gemi = null;
const poz = { x: 0, z: 0, h: 2.3, v: 0, hp: 100, maxHp: 100, dead: 0, turn: 0, ph: 0, gemiOlcek: 1 };
let zoom = 75;

// 3D gövdeyi boy/en/yükseklik/su çizgisine göre ölçekler; direk ve ipleri de gövdeyle birlikte taşır.
function govdeOlculeri(d = t) {
  const gt = GOVDE_TIPLERI.find(g => g.id === d.govdeTip);
  if (!gt?.glbGovde) return { glbGovde: null, arma: null };
  const uz = +d.govUz || 1, en = +d.govEn || 1, yuk = +d.govYuk || 1, su = +d.govSu || 0;
  const g0 = gt.glbGovde;
  const glbGovde = {
    ...g0,
    hedefBoy: +(g0.hedefBoy * uz).toFixed(2),
    enOlcek: +((g0.enOlcek ?? 1) * en).toFixed(3),
    yukOlcek: +((g0.yukOlcek ?? 1) * yuk).toFixed(3),
    suY: +((g0.suY ?? -0.35) + su).toFixed(2),
    kaymaX: +((g0.kaymaX ?? 0) * uz).toFixed(2)
  };
  if (uz === 1 && en === 1 && yuk === 1 && su === 0) return { glbGovde, arma: gt.arma || null };
  const a0 = gt.arma || {};
  // Güverte yüksekliği: suyun üstündeki kısım yükseklikle büyür, su çizgisi kayınca onunla iner/çıkar
  const yY = v => +(((v + 1.2) * yuk - 1.2) + su).toFixed(2);
  const arma = { ...a0,
    guverteY: yY(a0.guverteY ?? 1.6),
    bordaZ: +((a0.bordaZ ?? 2.52) * en).toFixed(2),
    direkKaymaX: +((a0.direkKaymaX ?? 0) * uz).toFixed(2),
    direkYayilim: +((a0.direkYayilim ?? 1) * uz).toFixed(3)
  };
  if (a0.pruvaBasX != null) arma.pruvaBasX = +(a0.pruvaBasX * uz).toFixed(2);
  if (a0.kicX != null) arma.kicX = +(a0.kicX * uz).toFixed(2);
  if (a0.pruvaBasY != null) arma.pruvaBasY = yY(a0.pruvaBasY);
  if (a0.kicY != null) arma.kicY = yY(a0.kicY);
  return { glbGovde, arma };
}

function boyaNesnesi() { return { id: 'elit_ozel', ...t.boya }; }

function gemiKur() {
  // Her değişiklikte gövde + yelken birlikte baştan kurulur (eski yelken/gövde asılı kalmaz).
  if (gemi) {
    kap.remove(gemi.grup);
    gemi.grup.traverse(o => { if (o.geometry && !o.userData?.glbPaylasimli) o.geometry.dispose(); });
  }
  const gt = GOVDE_TIPLERI.find(g => g.id === t.govdeTip);
  const olc = govdeOlculeri();
  gemi = gemiYap({
    govdeTip: gt.id, glbGovde: olc.glbGovde, ...(olc.arma ? { arma: olc.arma } : {}),
    direkTip: t.direkTip, kat: t.kat, kesim: t.kesim, yanKanat: t.yanKanat, pruva: t.pruva, tepe: t.tepe,
    yelkenOlcek: t.yelkenOlcek, kavis: t.kavis, egimDeg: t.egimDeg
  });
  govdeBoyaUygula(boyaNesnesi());
  gemi.grup.scale.setScalar(t.olcek);
  kap.add(gemi.grup);
  poz.gemiOlcek = t.olcek;
  sancakUygula();
}
function sadeceBoya() { govdeBoyaUygula(boyaNesnesi()); }
function sancakUygula() {
  const id = t.sancak.gorselId;
  yelkenFloatUygula({ gorselId: id, temelRenk: '#dfd5be', float: SV3_FLOAT, tohum: 701 });
}

// Yüklenen görseli (dataUrl) oyunun yelken motoruna kaydeder
function ozelSancakKaydet(dataUrl, id) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => { ozelYelkenGorseliKaydet(id, img, dataUrl); res(); };
    img.onerror = () => res();
    img.src = dataUrl;
  });
}

// ---- Panel çizimi ----
function secenekCiz(kapId, liste, deger, sec, etiket = x => x.ad) {
  const el = $(kapId);
  el.innerHTML = '';
  for (const x of liste) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sec' + (String(x.id) === String(deger) ? ' aktif' : '');
    b.textContent = etiket(x);
    b.onclick = () => sec(x);
    el.appendChild(b);
  }
}

function panelCiz() {
  $('gemi-ad').value = t.ad || '';
  secenekCiz('govdeler', GOVDE_LISTESI, t.govdeTip, x => { if (x.id !== t.govdeTip) Object.assign(t, { govUz: 1, govEn: 1, govYuk: 1, govSu: 0 }); t.govdeTip = x.id; degisti(true); });
  const glbVar = !!GOVDE_TIPLERI.find(g => g.id === t.govdeTip)?.glbGovde;
  $('gov-oran').style.display = glbVar ? '' : 'none';
  $('gov-oran-not').style.display = glbVar ? 'none' : '';
  // Paletler
  const pk = $('paletler'); pk.innerHTML = '';
  for (const p of GOVDE_PALETLERI) {
    const b = document.createElement('button');
    b.type = 'button';
    const ayni = ['govde', 'guverte', 'serit', 'susleme', 'direk'].every(k => (p[k] || '').toLowerCase() === (t.boya[k] || '').toLowerCase());
    b.className = 'sec palet' + (ayni ? ' aktif' : '');
    const i = document.createElement('i');
    i.style.background = `linear-gradient(90deg,${p.govde} 0 50%,${p.serit} 50% 100%)`;
    b.append(i, document.createTextNode(p.ad));
    b.onclick = () => { t.boya = { bitis: p.bitis || t.boya.bitis, govde: p.govde, guverte: p.guverte, serit: p.serit, susleme: p.susleme, direk: p.direk || t.boya.direk }; degisti(false); };
    pk.appendChild(b);
  }
  secenekCiz('bitisler', BITISLER.map(([id, ad]) => ({ id, ad })), t.boya.bitis, x => { t.boya.bitis = x.id; degisti(false); });
  document.querySelectorAll('[data-renk]').forEach(inp => { inp.value = t.boya[inp.dataset.renk] || '#000000'; });
  for (const k of Object.keys(SECENEK)) {
    secenekCiz('o-' + k, SECENEK[k], t[k], x => { t[k] = x.id; degisti(true); });
  }
  for (const k of SURGULER) {
    const s = $('s-' + k); if (!s) continue;
    s.value = t[k];
    $('v-' + k).textContent = surguYazi(k, t[k]);
  }
  sancakCiz();
  ozetCiz();
}

function ozetCiz() {
  const g = GOVDE_LISTESI.find(x => x.id === t.govdeTip);
  $('ozet-govde').textContent = `${g?.ad || ''} · ${t.olcek.toFixed(2)}×`;
  $('ozet-boya').textContent = BITISLER.find(b => b[0] === t.boya.bitis)?.[1] || '';
  const ad = id => SECENEK.kesim.find(x => x.id === id)?.ad || '';
  $('ozet-arma').textContent = `${t.direkTip} direk · ${t.kat} kat · ${ad(t.kesim)}`;
  $('ozet-sancak').textContent = t.sancak.dataUrl ? 'Yüklenen görsel' : (t.sancak.gorselId || '');
  $('gemi-ad').placeholder = otoAd();
}

function otoAd() {
  const on = { duz: 'Kraliyet', kuzgun: 'Kuzgun', kemer: 'Ejder', kirlancic: 'Fırtına', kalkan: 'Sancak', yelpaze: 'Doğu', latin: 'Barbaros' }[t.kesim] || 'Özel';
  const son = { '1': 'Şalopa', '2': 'Korvet', '2egik': 'Avcı Şalopa', '3': t.kat === 3 ? 'Kalyon' : 'Fırkateyn', '3egik': 'Avcı Clipper', '3yuksek': 'Sancak Kalyonu', '4': 'Amiral Gemisi' }[t.direkTip] || 'Gemi';
  return `${on} ${son}`;
}
const gemiAdi = () => (t.ad || '').trim() || otoAd();

function sancakCiz() {
  const el = $('sancaklar'); el.innerHTML = '';
  const kutu = (id, url, ad, aktif, tik) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sancak' + (aktif ? ' aktif' : '');
    b.style.backgroundImage = `url("${url}")`;
    const s = document.createElement('span'); s.textContent = ad; b.appendChild(s);
    b.onclick = tik; el.appendChild(b);
  };
  if (t.sancak.dataUrl) kutu('ozel', t.sancak.dataUrl, 'Yüklenen', true, () => {});
  for (const [id, url] of Object.entries(YELKEN_GORSEL_URL)) {
    if (id.startsWith('atolye_')) continue;
    kutu(id, url, id.replace(/_/g, ' '), !t.sancak.dataUrl && t.sancak.gorselId === id, () => {
      t.sancak = { gorselId: id, dataUrl: null, float: SV3_FLOAT };
      sancakUygula(); sancakCiz(); ozetCiz();
    });
  }
}

let kurRaf = 0;
function degisti(yenidenKur) {
  if (yenidenKur) {
    cancelAnimationFrame(kurRaf);
    kurRaf = requestAnimationFrame(() => { kurRaf = 0; gemiKur(); });
  } else sadeceBoya();
  panelCiz();
}

// Renk kutuları ve sürgüler
document.querySelectorAll('[data-renk]').forEach(inp => inp.addEventListener('input', () => {
  t.boya[inp.dataset.renk] = inp.value; sadeceBoya();
}));
document.querySelectorAll('[data-renk]').forEach(inp => inp.addEventListener('change', () => panelCiz()));
for (const k of SURGULER) {
  $('s-' + k).addEventListener('input', e => {
    t[k] = +e.target.value;
    $('v-' + k).textContent = surguYazi(k, t[k]);
    if (k === 'olcek') { gemi.grup.scale.setScalar(t.olcek); poz.gemiOlcek = t.olcek; ozetCiz(); }
    else { cancelAnimationFrame(kurRaf); kurRaf = requestAnimationFrame(() => { kurRaf = 0; gemiKur(); }); }
  });
}
$('gemi-ad').addEventListener('input', e => { t.ad = e.target.value; });

// Oyundaki gemiden başla
for (const m of GEMI_MODELLERI.filter(m => m.armaDna)) {
  const o = document.createElement('option'); o.value = m.id; o.textContent = m.ad; $('hazir-gemi').appendChild(o);
}
$('hazir-gemi').addEventListener('change', e => {
  const m = GEMI_MODELLERI.find(x => x.id === e.target.value); e.target.value = '';
  if (!m) return;
  const a = m.armaDna;
  const govdeId = (a.glbGovde?.url && GLB_URL_GOVDE[a.glbGovde.url]) || a.govdeTip;
  const boya = a.boya || m.boya || {};
  const y = m.varsayilanYelken || {};
  t = temizle({
    ad: m.ad, govdeTip: govdeId, olcek: m.olcek || 1.2,
    ...(() => { const g0 = GOVDE_TIPLERI.find(g => g.id === govdeId)?.glbGovde, g1 = a.glbGovde; if (!g0 || !g1) return {};
      return { govUz: +((g1.hedefBoy ?? g0.hedefBoy) / g0.hedefBoy).toFixed(2), govEn: +((g1.enOlcek ?? 1) / (g0.enOlcek ?? 1)).toFixed(2), govYuk: +((g1.yukOlcek ?? 1) / (g0.yukOlcek ?? 1)).toFixed(2), govSu: +((g1.suY ?? g0.suY) - g0.suY).toFixed(2) }; })(),
    boya: { bitis: boya.bitis, govde: boya.govde, guverte: boya.guverte, serit: boya.serit, susleme: boya.susleme, direk: boya.direk },
    direkTip: a.direkTip, kat: a.kat, kesim: a.kesim, yanKanat: a.yanKanat, pruva: a.pruva, tepe: a.tepe,
    yelkenOlcek: a.yelkenOlcek, kavis: a.kavis, egimDeg: a.egimDeg,
    sancak: { gorselId: YELKEN_GORSEL_URL[y.gorselId] ? y.gorselId : 'ana_elit_1', dataUrl: null, float: SV3_FLOAT }
  });
  gemiKur(); panelCiz();
  toast(`“${m.ad}” yüklendi`);
});

// ---- Sancak yükleme (buton + sürükle-bırak) ----
function gorselKucult(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const o = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/webp', 0.9));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(); };
    img.src = url;
  });
}
async function sancakDosyasi(file) {
  if (!file || !file.type.startsWith('image/')) return toast('Bu bir görsel dosyası değil', true);
  try {
    const dataUrl = await gorselKucult(file);
    const id = 'atolye_' + Date.now().toString(36);
    await ozelSancakKaydet(dataUrl, id);
    t.sancak = { gorselId: id, dataUrl, float: SV3_FLOAT };
    sancakUygula(); sancakCiz(); ozetCiz();
    toast('Sancak görseli takıldı');
  } catch { toast('Görsel okunamadı', true); }
}
$('sancak-yukle').onclick = () => $('sancak-dosya').click();
$('sancak-dosya').onchange = e => { sancakDosyasi(e.target.files[0]); e.target.value = ''; };
let surukSay = 0;
addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { surukSay++; $('suruk').classList.add('acik'); } });
addEventListener('dragleave', () => { if (--surukSay <= 0) { surukSay = 0; $('suruk').classList.remove('acik'); } });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => {
  e.preventDefault(); surukSay = 0; $('suruk').classList.remove('acik');
  const f = e.dataTransfer.files?.[0];
  if (f?.name?.endsWith('.json')) dosyadanAc(f); else sancakDosyasi(f);
});

// ---- Dosya ve kayıt işlemleri ----
function toast(m, hata = false) {
  const el = $('toast'); el.textContent = m;
  el.style.borderColor = hata ? '#ff7864' : '#58d898';
  el.style.background = hata ? 'rgba(64,16,12,.96)' : 'rgba(12,42,26,.96)';
  el.style.display = 'block'; clearTimeout(el._tm);
  el._tm = setTimeout(() => { el.style.display = 'none'; }, 3200);
}
const dosyaAdi = s => (s || 'gemi').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'gemi';
function indir(nesne, ad) {
  const blob = new Blob([JSON.stringify(nesne, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = ad;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
// Dışa aktarılan tasarım: oyuna birebir eklemek için gereken her şey (gövde dosyası, boya, arma, sancak görseli)
function tasarimPaketi(d = t) {
  const gt = GOVDE_TIPLERI.find(g => g.id === d.govdeTip);
  const sancakUrl = d.sancak.dataUrl || null;
  return {
    ad: (d.ad || '').trim() || otoAd(),
    govdeTip: d.govdeTip,
    ...(() => { const o = govdeOlculeri(d); return { glbGovde: o.glbGovde, ...(o.arma ? { arma: o.arma } : {}), govdeOran: { uzunluk: d.govUz, genislik: d.govEn, yukseklik: d.govYuk, suCizgisi: d.govSu } }; })(),
    olcek: +(+d.olcek).toFixed(2),
    boya: { ...d.boya },
    direkTip: d.direkTip, kat: d.kat, kesim: d.kesim, yanKanat: d.yanKanat, pruva: d.pruva, tepe: d.tepe,
    yelkenOlcek: +(+d.yelkenOlcek).toFixed(2), kavis: +(+d.kavis).toFixed(2), egimDeg: d.egimDeg,
    sancak: { gorselId: sancakUrl ? null : d.sancak.gorselId, gorsel: sancakUrl, float: SV3_FLOAT }
  };
}
function kareAl() {
  try {
    ciz();
    const k = R.domElement, c = document.createElement('canvas');
    const w = 240, h = 160, kw = Math.min(k.width, k.height * 1.5), kh = kw / 1.5;
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(k, (k.width - kw) / 2 - k.width * 0.1, (k.height - kh) / 2, kw, kh, 0, 0, w, h);
    return c.toDataURL('image/webp', 0.75);
  } catch { return null; }
}

const kayitlar = () => { try { return JSON.parse(localStorage.getItem(KAYIT_ANAHTAR) || '[]'); } catch { return []; } };
function kayitlariYaz(a) {
  try { localStorage.setItem(KAYIT_ANAHTAR, JSON.stringify(a)); return true; }
  catch { toast('Tarayıcı hafızası doldu. Eski bir tasarımı silip tekrar dene.', true); return false; }
}
$('b-kaydet').onclick = () => {
  const ad = gemiAdi();
  const liste = kayitlar();
  const i = liste.findIndex(k => k.ad === ad);
  const kayit = { id: i >= 0 ? liste[i].id : 'k' + Date.now().toString(36), ad, tarih: Date.now(), resim: kareAl(), tasarim: JSON.parse(JSON.stringify({ ...t, ad })) };
  if (i >= 0) liste[i] = kayit; else liste.unshift(kayit);
  if (kayitlariYaz(liste)) { toast(i >= 0 ? `“${ad}” güncellendi` : `“${ad}” kaydedildi`); kayitListeCiz(); }
};
function kayitListeCiz() {
  const el = $('kayit-liste'); el.innerHTML = '';
  const liste = kayitlar();
  if (!liste.length) { el.innerHTML = '<p class="not">Henüz kayıt yok. Gemini kurup “Kaydet”e bas.</p>'; return; }
  for (const k of liste) {
    const d = document.createElement('div'); d.className = 'kayit';
    const img = document.createElement('img'); if (k.resim) img.src = k.resim;
    const orta = document.createElement('div');
    const ad = document.createElement('div'); ad.className = 'ad'; ad.textContent = k.ad;
    const tr = document.createElement('div'); tr.className = 'tarih'; tr.textContent = new Date(k.tarih).toLocaleString('tr-TR');
    orta.append(ad, tr);
    const is = document.createElement('div'); is.className = 'islem';
    const ac = document.createElement('button'); ac.textContent = 'Aç';
    ac.onclick = async () => { await tasarimYukle(k.tasarim); $('tasarimlar').classList.remove('acik'); toast(`“${k.ad}” açıldı`); };
    const sil = document.createElement('button'); sil.textContent = 'Sil';
    sil.onclick = () => { if (confirm(`“${k.ad}” silinsin mi?`)) { kayitlariYaz(kayitlar().filter(x => x.id !== k.id)); kayitListeCiz(); } };
    is.append(ac, sil);
    d.append(img, orta, is); el.appendChild(d);
  }
}
$('b-tasarimlar').onclick = () => { kayitListeCiz(); $('tasarimlar').classList.toggle('acik'); };

async function tasarimYukle(x) {
  t = temizle(x);
  if (t.sancak.dataUrl) {
    t.sancak.gorselId = 'atolye_' + Math.random().toString(36).slice(2, 8);
    await ozelSancakKaydet(t.sancak.dataUrl, t.sancak.gorselId);
  } else if (!YELKEN_GORSEL_URL[t.sancak.gorselId]) t.sancak.gorselId = 'ana_elit_1';
  gemiKur(); panelCiz();
}

$('b-export').onclick = () => {
  const p = tasarimPaketi();
  indir({ tur: 'gemi_tasarimi', surum: 2, tarih: new Date().toISOString(), gemi: p }, `${dosyaAdi(p.ad)}.gemi.json`);
  toast('Dosya İndirilenler klasörüne indi');
};
async function dosyadanAc(file) {
  try {
    const j = JSON.parse(await file.text());
    const g = j.gemi || j.gemiler?.[0];
    if (!g) throw 0;
    const o = g.govdeOran || {};
    await tasarimYukle({ ...g, govUz: o.uzunluk ?? 1, govEn: o.genislik ?? 1, govYuk: o.yukseklik ?? 1, govSu: o.suCizgisi ?? 0, sancak: { gorselId: g.sancak?.gorselId, dataUrl: g.sancak?.gorsel || null, float: SV3_FLOAT } });
    toast(`“${g.ad}” açıldı`);
  } catch { toast('Bu dosya bir gemi dosyası değil', true); }
}
$('b-ac').onclick = () => $('ac-dosya').click();
$('ac-dosya').onchange = e => { const f = e.target.files[0]; if (f) dosyadanAc(f); e.target.value = ''; };
$('b-yeni').onclick = () => { t = VARSAYILAN(); gemiKur(); panelCiz(); toast('Yeni gemi'); };

// ---- Oyuna ekle (hepsi İndirilenler'e dosya indirir) ----
$('b-ekle').onclick = e => { e.stopPropagation(); $('ekle-menu').classList.toggle('acik'); };
addEventListener('click', e => {
  if (!$('ekle-menu').contains(e.target)) $('ekle-menu').classList.remove('acik');
  if (!$('tasarimlar').contains(e.target) && e.target !== $('b-tasarimlar')) $('tasarimlar').classList.remove('acik');
});
$('ekle-menu').querySelectorAll('[data-tur]').forEach(b => b.onclick = () => {
  $('ekle-menu').classList.remove('acik');
  const tur = b.dataset.tur;
  const p = tasarimPaketi();
  if (tur === 'npc_ailesi') return aileAc();
  if (tur === 'elit_yelken') {
    indir({ tur, surum: 2, tarih: new Date().toISOString(), yelken: { ad: p.ad, ...p.sancak } }, `${dosyaAdi(p.ad)}.elit-yelken.json`);
  } else {
    indir({ tur, surum: 2, tarih: new Date().toISOString(), gemi: p }, `${dosyaAdi(p.ad)}.${tur === 'ozel_gemi' ? 'ozel-gemi' : 'elit-gemi'}.json`);
  }
  toast('Dosya İndirilenler klasörüne indi. Bana “ekle” de, oyuna ekleyeyim.');
});

function aileAc() {
  const el = $('aile-liste'); el.innerHTML = '';
  const secenekler = [{ id: '_simdiki', ad: `${gemiAdi()} (şu anki gemi)`, tasarim: { ...t, ad: gemiAdi() } }, ...kayitlar()];
  secenekler.forEach((k, i) => {
    const s = document.createElement('label'); s.className = 'satir';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = k.id; cb.checked = i === 0;
    const sp = document.createElement('span'); sp.textContent = k.ad;
    s.append(cb, sp); el.appendChild(s);
  });
  $('aile-indir').onclick = () => {
    const ad = $('aile-ad').value.trim();
    if (!ad) return toast('Aile adını yaz', true);
    const secili = [...el.querySelectorAll('input:checked')].map(c => secenekler.find(k => k.id === c.value));
    if (!secili.length) return toast('En az bir gemi seç', true);
    if (secili.length > 10) return toast('En fazla 10 gemi seçebilirsin', true);
    indir({ tur: 'npc_ailesi', surum: 2, tarih: new Date().toISOString(), aile: ad, gemiler: secili.map(k => tasarimPaketi(temizle(k.tasarim))) }, `${dosyaAdi(ad)}.npc-ailesi.json`);
    $('perde').classList.remove('acik');
    toast('Aile dosyası İndirilenler klasörüne indi');
  };
  $('perde').classList.add('acik');
}
$('aile-iptal').onclick = () => $('perde').classList.remove('acik');

// ---- Kamera: sürükle döndür, tekerlek yakınlaş ----
let surukX = null;
R.domElement.addEventListener('pointerdown', e => { surukX = e.clientX; R.domElement.setPointerCapture(e.pointerId); });
R.domElement.addEventListener('pointermove', e => { if (surukX == null) return; poz.h -= (e.clientX - surukX) * 0.01; surukX = e.clientX; });
R.domElement.addEventListener('pointerup', () => { surukX = null; });
R.domElement.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(55, Math.min(260, zoom + Math.sign(e.deltaY) * 10)); }, { passive: false });

// ---- Döngü ----
let T = 0, fr = 0, son = 0;
function dongu(simdi) {
  requestAnimationFrame(dongu);
  if (document.hidden) return;
  const dt = Math.min(((simdi - (son || simdi)) / 1000) || 0.016, 0.05); son = simdi;
  T += dt; fr++;
  if (gemi) { gemiPoz(kap, poz, T, false, dt); yelkenGuncelle(gemi, poz, T, fr); }
  deniz.guncelle(T, C, 0, 0);
  // Gemi, sağ panelin solunda kalan boş alanın ortasında dursun
  const panelPay = innerWidth > 900 ? 210 / innerWidth : 0;
  kameraTakip(0, 0, zoom, dt, -zoom * (innerWidth / innerHeight) * panelPay, -zoom * 0.04);
  ciz();
}

gemiKur();
panelCiz();
yelkenGorselleriHazir(() => { sancakUygula(); sancakCiz(); });
requestAnimationFrame(dongu);

$('gov-oran-sifirla').onclick = () => { Object.assign(t, { govUz: 1, govEn: 1, govYuk: 1, govSu: 0 }); degisti(true); };
