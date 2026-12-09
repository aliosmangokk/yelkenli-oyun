import * as THREE from 'three';
import { sahneKur } from './render/sahne.js';
import { denizKur } from './render/deniz.js';
import {
  gemiYap, gemiGovdeYap, yelkenArmasiYap, gemiPoz, yelkenGuncelle,
  govdeBoyaUygula, glbGovdeYerlestir, glbBoyaUygula, glbGovdeHazirDinle,
  yelkenFloatUygula, yelkenGorselleriHazir, YELKEN_GORSEL_URL, ozelYelkenGorseliKaydet,
  YELKEN_DNA_SECENEKLER, uyumluDnaUret, GOVDE_TIPLERI, GOVDE_PALETLERI
} from './render/gemi.js';
import { GEMI_MODELLERI } from '../../shared/ekipman.js';
import { OZEL_YELKEN_PAKETLERI, canliOzellestirmeUygula } from './envanter.js';
import { efektlerKur } from './render/efektler.js';

// ============================================================================
// YELKENLİ OYUN · GEMİ OLUŞTURMA STÜDYOSU V2
// - Yalnızca 3D Tripo Gövdeler (sıfır eski prosedürel kalabalık)
// - Gövde değişiminde boya, bitiş, yelken ve arma %100 kilitli kalır
// - Sıfırdan Oluştur · Mevcut Gemiyi Düzenle · Şablon Kopyala
// - Yeni yelken kesimleri, direk dizilimleri, pruva stilleri ve 6 hazır arketip
// - Tek tıkla: Yeni Özel Gemi · Mevcut Gemiyi Güncelle · Ana Elit · Elit Yelken · NPC Ailesi
// ============================================================================

const TRIPO_GOVDELER = GOVDE_TIPLERI.filter(g => !!g.glbGovde);
const YENI_KESIM_SET = new Set(['hayalet_yirtik', 'ok_kanat', 'cift_catal', 'imperyal', 'ejder_cunk']);
const YENI_DIREK_SET = new Set(['2dev', '3v', '3kale']);
const YENI_PRUVA_SET = new Set(['yuksek_yay', 'cift_flama', 'mahmuz_flok', 'fener_pruva', 'imparator_cift']);
const YENI_TEPE_SET = new Set(['korsan_alev', 'hilal_mizrak']);

const FAV_KEY = 'yelkenli_v2_favoriler_v1';
const NPC_AILE_KEY = 'yelkenli_npc_aileleri_v1';
const CANLI_KANAL = (() => { try { return new BroadcastChannel('yelkenli_canli_ozellestirme'); } catch { return null; } })();

const ARKETIPLER = [
  { id: 'suikastci_clipper', ad: '⚔ Suikastçi Clipper', direkTip: '3egik', kat: 1, kesim: 'latin', yanKanat: 'yok', pruva: 'flama', tepe: 'kartal', yelkenOlcek: 1.48, kavis: 0.94, egimDeg: 4 },
  { id: 'kartal_amiral', ad: '🦅 Altın Kartal Amiral', direkTip: '3yuksek', kat: 2, kesim: 'ok_kanat', yanKanat: 'yok', pruva: 'yuksek_yay', tepe: 'kartal', yelkenOlcek: 1.36, kavis: 0.96, egimDeg: 2 },
  { id: 'lanetli_hayalet', ad: '👻 Lanetli Hayalet', direkTip: '3v', kat: 1, kesim: 'hayalet_yirtik', yanKanat: 'ara', pruva: 'cift_flama', tepe: 'korsan_alev', yelkenOlcek: 1.44, kavis: 1.15, egimDeg: -2 },
  { id: 'ejder_cunk', ad: '🐉 Doğu Ejder Cunku', direkTip: '2dev', kat: 1, kesim: 'ejder_cunk', yanKanat: 'yok', pruva: 'fener_pruva', tepe: 'hilal_mizrak', yelkenOlcek: 1.34, kavis: 1.05, egimDeg: 0 },
  { id: 'imparator_birinci', ad: '👑 İmparator 1. Sınıf', direkTip: '4', kat: 2, kesim: 'imperyal', yanKanat: 'orta', pruva: 'imparator_cift', tepe: 'imparator', yelkenOlcek: 1.32, kavis: 1.08, egimDeg: 2 },
  { id: 'barbaros_akinci', ad: '🏴‍☠️ Barbaros Akıncısı', direkTip: '3kale', kat: 1, kesim: 'cift_catal', yanKanat: 'ara', pruva: 'mahmuz_flok', tepe: 'hilal_mizrak', yelkenOlcek: 1.42, kavis: 1.12, egimDeg: -5 }
];

const BILINEN_SANCAK = {
  suikastci: '🗡 Suikastçi',
  altin_kartal: '🦅 Altın Kartal',
  altin_kartal_v2: '🦅 Kartal V2',
  buz_ejderha: '❄ Buz Ejderha',
  lotus_ozel: '👁 Lotus Özel',
  mor_kraken: '🐙 Mor Kraken',
  cellat_sancagi: '☠ Cellat Sancağı',
  kara_lotus: '9 · Kara Lotus',
  elit_gemi: '4 · Elit Sancak',
  ana_elit_1: '1 · Beyaz Pamuk',
  elit_sv2: '2 · Altın Çapa',
  elit_sv5: '5 · Fırtına',
  elit_sv6: '6 · Kafatası',
  elit_sv7: '7 · Kan Çukuru',
  elit_sv8: '8 · Zehirli',
  elit_sv10: '10 · Efsane',
  obsidyen_anka: '🔥 Anka',
  kizil_korsan: '☠ Kızıl',
  zumrut_kraken: '🧭 Zümrüt',
  sancak_amiral: '👑 Amiral',
  sis_hayaleti_amiral: '👻 Hayalet',
  kraliyet_avci_3: '⚔ Avcı III',
  kuzey_flama: '❄ Kuzey Flama'
};

const PAKETLER = {};
for (const id of Object.keys(YELKEN_GORSEL_URL)) {
  PAKETLER[id] = {
    gorselId: id,
    etiket: BILINEN_SANCAK[id] || id.replace(/[_-]+/g, ' '),
    temelRenk: '#241e18',
    amblem: '#e8c45e',
    amblem2: '#fff2b0',
    desen: 'tac'
  };
}

// 3D Sahne Kurulumu
const wrap = document.getElementById('wrap');
const { S, C, kameraTakip, ciz } = sahneKur(wrap, {
  genislik: () => innerWidth,
  yukseklik: () => innerHeight,
  pikselOrani: Math.min(window.devicePixelRatio || 1, 1.5),
  golgeBoyu: 1024
});
const deniz = denizKur(S);
const fx = efektlerKur(S);

// Tek merkezi kilitli tasarım durumu — gövde değişiminde boya, bitiş, yelken ve arma ASLA sıfırlanmaz!
const urlGovde = new URLSearchParams(location.search).get('govde');
const ilkGovde = (urlGovde && TRIPO_GOVDELER.some(g => g.id === urlGovde))
  ? urlGovde
  : (TRIPO_GOVDELER[TRIPO_GOVDELER.length - 1]?.id || 'altin_melek_3d');

const durum = {
  calismaMod: 'yeni',        // 'yeni' | 'duzenle' | 'kopya'
  kaynakGemiId: null,        // düzenlenen/kopyalanan gemi id
  kaynakGemiAd: 'Yeni Gemi Tasarımı',
  govdeTip: ilkGovde,
  orijinalDoku: false,       // false = 3-Materyal Özel Boya aktif, true = 2K Orijinal PBR
  paletId: GOVDE_PALETLERI[0].id,
  boya: { bitis: 'lake', govde: '#16171c', guverte: '#2b241d', serit: '#e5ba4c', susleme: '#f8d676', direk: '#111216' },
  direkTip: '3yuksek',
  kat: 2,
  kesim: 'ok_kanat',
  yanKanat: 'yok',
  pruva: 'yuksek_yay',
  tepe: 'kartal',
  yelkenOlcek: 1.36,
  kavis: 0.98,
  egimDeg: 2,
  govdeOlcek: 1.24,
  paketId: PAKETLER.suikastci ? 'suikastci' : (PAKETLER.elit_gemi ? 'elit_gemi' : Object.keys(PAKETLER)[0]),
  fl: 0.04,
  zoom: 94,
  yaw: 0.56,
  otoDon: false,
  kiyasAcik: false,
  izAcik: true,
  kameraPreset: 'oyun'
};

// Sol referans kıyas gemisi (isteğe bağlı aç/kapa)
const solGemi = gemiYap({
  govdeTip: 'elit_uzun_3d', direkTip: '3egik', kat: 2, kesim: 'duz',
  pruva: 'burun', tepe: 'imparator', yelkenOlcek: 1.35, kavis: 0.80, egimDeg: 6, prototip: true
});
solGemi.grup.scale.setScalar(1.22);
solGemi.grup.visible = durum.kiyasAcik;
S.add(solGemi.grup);

// Ana tasarım gemisi
const anaKapsayici = new THREE.Group();
anaKapsayici.rotation.order = 'YXZ';
anaKapsayici.scale.setScalar(durum.govdeOlcek);
S.add(anaKapsayici);
let aktifGovdeGrup = null;
let aktifArma = null;

function toast(mesaj, hata = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = mesaj;
  el.style.borderColor = hata ? '#ff7864' : '#63e6a8';
  el.style.background = hata ? 'rgba(64,16,12,.96)' : 'rgba(12,42,26,.96)';
  el.style.display = 'block';
  clearTimeout(el._tm);
  el._tm = setTimeout(() => { el.style.display = 'none'; }, 4400);
}

function sinifAdiHesapla(d) {
  const onEk = {
    duz: 'Kraliyet', kuzgun: 'Kuzgun', ok_kanat: 'Şahin', kemer: 'Ejder', kirlancic: 'Fırtına',
    cift_catal: 'Barbaros', yarasa: 'Gölge', hayalet_yirtik: 'Lanetli', tac: 'İmparator',
    imperyal: 'Hükümdar', hilal_kesim: 'Hilal', yelpaze: 'Doğu', ejder_cunk: 'Ejder Cunk',
    latin: 'Akdeniz', kalkan: 'Sancak', viking: 'Kuzey'
  }[d.kesim] || 'Özel';
  const ortaEk = { yok: '', orta: ' Kanatlı', cift: ' Çift Kanatlı', ara: ' Rüzgâr' }[d.yanKanat] || '';
  const sonEk = {
    '1': 'Şalopa', '2': 'Korvet', '2egik': 'Avcı Şalopa', '2dev': 'Dev Kalyon',
    '3': d.kat === 3 ? 'Kalyon' : 'Fırkateyn', '3egik': 'Avcı Clipper', '3yuksek': 'Sancak Kalyonu',
    '3v': 'V-Kanat Avcısı', '3kale': 'Amiral Kalesi', '4': 'Amiral Gemisi'
  }[d.direkTip] || 'Gemi';
  return `${onEk}${ortaEk} ${sonEk}`;
}

function mevcutTripo() {
  return TRIPO_GOVDELER.find(g => g.id === durum.govdeTip) || TRIPO_GOVDELER[0];
}

// Kilitli boya uygulama: hem prosedürel direk/arma hem de 3D GLB gövdeye her zaman mevcut durum.boya uygulanır!
function boyaUygula() {
  const b = { id: 'elit_ozel', ...durum.boya };
  govdeBoyaUygula(b);
  if (aktifGovdeGrup?.userData?.glbKaynakUrl) {
    glbBoyaUygula(aktifGovdeGrup, durum.orijinalDoku ? null : b);
  }
}

function yelkenUygula() {
  const p = PAKETLER[durum.paketId] || Object.values(PAKETLER)[0];
  if (!p) return;
  yelkenFloatUygula({ ...p, float: durum.fl, tohum: 701 });
}

function govdeYenile() {
  const gt = mevcutTripo();
  if (aktifGovdeGrup) anaKapsayici.remove(aktifGovdeGrup);
  aktifGovdeGrup = gemiGovdeYap(gt.boyC, gt.id);
  const b = { id: 'elit_ozel', ...durum.boya };
  glbGovdeYerlestir(aktifGovdeGrup, {
    ...gt.glbGovde,
    tema: durum.orijinalDoku ? 'orijinal' : 'elit_ozel',
    boya: durum.orijinalDoku ? null : b
  });
  anaKapsayici.add(aktifGovdeGrup);
  boyaUygula();
}

function armaYenile() {
  const gt = mevcutTripo();
  if (aktifArma) anaKapsayici.remove(aktifArma.grup);
  aktifArma = yelkenArmasiYap({
    govdeTip: gt.id,
    govdeUzunluk: gt.boyC,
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
  anaKapsayici.add(aktifArma.grup);
  yelkenUygula();
}

function tamYenile() {
  anaKapsayici.scale.setScalar(durum.govdeOlcek);
  govdeYenile();
  armaYenile();
  uiEsitle();
}

// Asenkron yeni GLB yüklendiği anda seçili kilitli boyayı anında giydir!
glbGovdeHazirDinle(() => { boyaUygula(); });

// ============================================================================
// SANCAK GÖRSELİ YÜKLEME & İSTEĞE BAĞLI DIŞ BEYAZ TEMİZLEME (WEBP 512×512)
// ============================================================================
function gorselWebpHazirla(srcUrl, beyazTemizle = false) {
  return new Promise((ok, red) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const N = 512;
      const cv = document.createElement('canvas');
      cv.width = N; cv.height = N;
      const g = cv.getContext('2d');
      g.drawImage(img, 0, 0, N, N);
      const idata = g.getImageData(0, 0, N, N);
      const d = idata.data;
      if (beyazTemizle) {
        const vis = new Uint8Array(N * N);
        const q = [];
        const bgMi = i => {
          const r = d[i], gg = d[i + 1], b = d[i + 2];
          return r > 224 && gg > 224 && b > 224 && (Math.max(r, gg, b) - Math.min(r, gg, b)) < 28;
        };
        const ekle = (x, y) => {
          const idx = y * N + x;
          if (vis[idx]) return;
          if (!bgMi(idx * 4)) return;
          vis[idx] = 1; q.push(idx);
        };
        for (let x = 0; x < N; x++) { ekle(x, 0); ekle(x, N - 1); }
        for (let y = 0; y < N; y++) { ekle(0, y); ekle(N - 1, y); }
        for (let h = 0; h < q.length; h++) {
          const idx = q[h];
          d[idx * 4 + 3] = 0;
          const x = idx % N, y = (idx / N) | 0;
          if (x > 0) ekle(x - 1, y);
          if (x < N - 1) ekle(x + 1, y);
          if (y > 0) ekle(x, y - 1);
          if (y < N - 1) ekle(x, y + 1);
        }
        g.putImageData(idata, 0, 0);
      }
      let r = 0, gg = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 64) {
        if (d[i + 3] < 160) continue;
        r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
      }
      const hx = v => Math.max(0, Math.min(255, Math.round(v / (n || 1)))).toString(16).padStart(2, '0');
      ok({
        dataUrl: cv.toDataURL('image/webp', 0.90),
        temelRenk: n ? `#${hx(r)}${hx(gg)}${hx(b)}` : '#241e18'
      });
    };
    img.onerror = red;
    img.src = srcUrl;
  });
}

async function sancakDosyasiYukle(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const temizAd = file.name.replace(/\.[^.]+$/, '').slice(0, 22);
  const id = 'yuk_' + Date.now().toString(36);
  const beyaz = !!document.getElementById('cb-beyaz-temizle')?.checked;
  const rawUrl = URL.createObjectURL(file);
  try {
    const { dataUrl, temelRenk } = await gorselWebpHazirla(rawUrl, beyaz);
    URL.revokeObjectURL(rawUrl);
    const img = new Image();
    img.onload = () => {
      ozelYelkenGorseliKaydet(id, img, dataUrl);
      PAKETLER[id] = {
        gorselId: id,
        etiket: '★ ' + temizAd,
        dosyaAd: file.name,
        dataUrl,
        temelRenk,
        amblem: '#f0ce7c',
        amblem2: '#ffffff',
        desen: 'tac'
      };
      durum.paketId = id;
      sancakGridCiz();
      yelkenUygula();
      uiEsitle();
      toast(`⛵ "${temizAd}" sancağı yüklendi ve 3D gemiye giydirildi!`);
    };
    img.src = dataUrl;
  } catch {
    URL.revokeObjectURL(rawUrl);
    toast('Sancak görseli işlenemedi.', true);
  }
}

// ============================================================================
// ADIM 1: SIFIRDAN BAŞLAT · MEVCUT GEMİYİ DÜZENLE · ŞABLON KOPYALA
// ============================================================================
function gemiModeliniYukle(model, mod = 'duzenle') {
  const dna = model?.armaDna || {};
  const url = dna.glbGovde?.url;
  let gt = TRIPO_GOVDELER.find(g => g.id === dna.govdeTip);
  if (!gt && url) gt = TRIPO_GOVDELER.find(g => g.glbGovde?.url === url);
  if (!gt) gt = TRIPO_GOVDELER[0];

  const boya = model.boya || dna.boya || gt.boya;
  const temaOrijinal = dna.glbGovde?.tema === 'orijinal';

  durum.calismaMod = mod;
  durum.kaynakGemiId = mod === 'duzenle' ? model.id : null;
  durum.kaynakGemiAd = mod === 'duzenle' ? model.ad : `${model.ad} (Kopya)`;
  durum.govdeTip = gt.id;
  durum.orijinalDoku = temaOrijinal;
  durum.paletId = null;
  durum.boya = {
    bitis: boya?.bitis || 'lake',
    govde: boya?.govde || '#16171c',
    guverte: boya?.guverte || '#2b241d',
    serit: boya?.serit || '#e5ba4c',
    susleme: boya?.susleme || '#f8d676',
    direk: boya?.direk || '#111216'
  };
  durum.direkTip = dna.direkTip || '3yuksek';
  durum.kat = dna.kat || 2;
  durum.kesim = dna.kesim || 'duz';
  durum.yanKanat = dna.yanKanat || 'yok';
  durum.pruva = dna.pruva || 'cift';
  durum.tepe = dna.tepe || 'flama';
  durum.yelkenOlcek = dna.yelkenOlcek || 1.32;
  durum.kavis = dna.kavis ?? 1.0;
  durum.egimDeg = dna.egimDeg ?? 0;
  durum.govdeOlcek = model.olcek || 1.24;

  const vyId = model.varsayilanYelken?.gorselId || model.varsayilanYelken?.paketId;
  if (vyId && PAKETLER[vyId]) durum.paketId = vyId;

  // Yayınlama formunu akıllı ön-doldur
  const ggSel = document.getElementById('gg-hedef');
  if (ggSel && mod === 'duzenle') ggSel.value = model.id;
  if (mod === 'kopya') {
    const ygAd = document.getElementById('yg-ad');
    if (ygAd) ygAd.value = `${model.ad} V2`;
    yayinModSec('yeni_gemi');
  } else {
    yayinModSec(model.id === 'elit_gemi' ? 'ana_elit' : 'gemi_guncelle');
  }

  tamYenile();
  tersaneListeCiz();
  adimSec('govde');
  toast(mod === 'duzenle'
    ? `✏️ "${model.ad}" düzenleme modunda yüklendi — gövde değiştirsen de renklerin korunur.`
    : `📋 "${model.ad}" şablon olarak kopyalandı — yeni gemi olarak özelleştirebilirsin!`);
}

function sifirdanBaslat() {
  durum.calismaMod = 'yeni';
  durum.kaynakGemiId = null;
  durum.kaynakGemiAd = 'Yeni Gemi Tasarımı';
  durum.govdeTip = TRIPO_GOVDELER[TRIPO_GOVDELER.length - 1]?.id || 'altin_melek_3d';
  durum.orijinalDoku = false;
  durum.paletId = GOVDE_PALETLERI[0].id;
  durum.boya = { ...GOVDE_PALETLERI[0] };
  durum.direkTip = '3yuksek';
  durum.kat = 2;
  durum.kesim = 'ok_kanat';
  durum.yanKanat = 'yok';
  durum.pruva = 'yuksek_yay';
  durum.tepe = 'kartal';
  durum.yelkenOlcek = 1.36;
  durum.kavis = 0.98;
  durum.egimDeg = 2;
  durum.govdeOlcek = 1.24;
  yayinModSec('yeni_gemi');
  tamYenile();
  tersaneListeCiz();
  adimSec('govde');
  toast('✨ Temiz stüdyo hazır! Önce 3D Tripo gövdeni ve renklerini seç.');
}

// ============================================================================
// UI ÇİZİM & SENKRONİZASYON
// ============================================================================
function adimSec(adim) {
  document.querySelectorAll('#adim-bar .adim-btn').forEach(b => {
    const a = b.dataset.adim === adim;
    b.classList.toggle('aktif', a && adim !== 'yayinla');
    b.classList.toggle('yayin-aktif', a && adim === 'yayinla');
  });
  document.querySelectorAll('.icerik[data-panel]').forEach(p => p.classList.toggle('aktif', p.dataset.panel === adim));
}

function yayinModSec(mod) {
  document.querySelectorAll('#yayin-mod-bar .btn').forEach(b => b.classList.toggle('aktif', b.dataset.ymod === mod));
  document.querySelectorAll('.yayin-panel[data-ypanel]').forEach(p => p.classList.toggle('aktif', p.dataset.ypanel === mod));
}

function tersaneListeCiz() {
  const kap = document.getElementById('tersane-liste');
  const say = document.getElementById('tersane-sayi');
  if (!kap) return;
  const liste = GEMI_MODELLERI.filter(m => !m.kuzeyOzel);
  if (say) say.textContent = `${liste.length} Gemi`;
  kap.innerHTML = liste.map(m => {
    const sec = durum.calismaMod === 'duzenle' && durum.kaynakGemiId === m.id;
    const etiket = m.anaElit ? '★ ANA ELİT' : m.kralKatili ? '🗡 KRAL KATİLİ' : m.koleksiyon ? '★ KOLEKSİYON' : '⚓ ANA FİLO';
    return `<div class="sablon-kart${sec ? ' secili' : ''}">
      <div class="sablon-renk" style="background:${m.renkKod || '#e8c45e'}"></div>
      <div class="sablon-bilgi">
        <b>${m.ad}</b>
        <small>${etiket} · ${m.maxHp} Can · ${m.toplamKap} Top</small>
      </div>
      <div class="sablon-aks">
        <button type="button" class="duz" data-ts-duz="${m.id}">✏️ Düzenle</button>
        <button type="button" class="kop" data-ts-kop="${m.id}">📋 Kopyala</button>
      </div>
    </div>`;
  }).join('');
  kap.querySelectorAll('[data-ts-duz]').forEach(b => b.addEventListener('click', () => {
    const m = GEMI_MODELLERI.find(x => x.id === b.dataset.tsDuz);
    if (m) gemiModeliniYukle(m, 'duzenle');
  }));
  kap.querySelectorAll('[data-ts-kop]').forEach(b => b.addEventListener('click', () => {
    const m = GEMI_MODELLERI.find(x => x.id === b.dataset.tsKop);
    if (m) gemiModeliniYukle(m, 'kopya');
  }));

  const ggSel = document.getElementById('gg-hedef');
  if (ggSel) {
    const onceki = ggSel.value;
    ggSel.innerHTML = liste.map(m => `<option value="${m.id}">${m.ad} (${m.id})</option>`).join('');
    if (onceki && liste.some(m => m.id === onceki)) ggSel.value = onceki;
    else if (durum.kaynakGemiId) ggSel.value = durum.kaynakGemiId;
  }
}

function tripoGridCiz() {
  const kap = document.getElementById('tripo-grid');
  const say = document.getElementById('tripo-sayi');
  if (say) say.textContent = String(TRIPO_GOVDELER.length);
  if (!kap) return;
  kap.innerHTML = TRIPO_GOVDELER.map(g => {
    const temizAd = g.ad.replace(/^\d+\s*·\s*★?\s*/, '').replace(/\s*\(3D.*?\)/, '');
    return `<button type="button" class="tripo-btn${durum.govdeTip === g.id ? ' aktif' : ''}" data-tripo="${g.id}">
      <b>★ ${temizAd}</b>
      <small>${g.sinif}</small>
    </button>`;
  }).join('');
  kap.querySelectorAll('[data-tripo]').forEach(btn => btn.addEventListener('click', () => {
    // KRİTİK V2 KURALI: Sadece govdeTip değişir; boya, bitiş, orijinalDoku, yelken ve arma %100 korunur!
    durum.govdeTip = btn.dataset.tripo;
    tripoGridCiz();
    govdeYenile();
    armaYenile();
    uiEsitle();
  }));
}

function paletGridCiz() {
  const kap = document.getElementById('palet-grid');
  if (!kap) return;
  kap.innerHTML = GOVDE_PALETLERI.map(p =>
    `<button type="button" class="palet-btn${!durum.orijinalDoku && durum.paletId === p.id ? ' aktif' : ''}" data-palet="${p.id}">
      <span class="palet-chip" style="background:linear-gradient(135deg,${p.govde} 52%,${p.serit} 52%)"></span>
      <span>${p.ad}</span>
    </button>`
  ).join('');
  kap.querySelectorAll('[data-palet]').forEach(btn => btn.addEventListener('click', () => {
    const p = GOVDE_PALETLERI.find(x => x.id === btn.dataset.palet);
    if (!p) return;
    durum.orijinalDoku = false;
    durum.paletId = p.id;
    durum.boya = { bitis: p.bitis, govde: p.govde, guverte: p.guverte, serit: p.serit, susleme: p.susleme, direk: p.direk };
    boyaUygula();
    uiEsitle();
  }));
}

function arketipBarCiz() {
  const kap = document.getElementById('arketip-bar');
  if (!kap) return;
  kap.innerHTML = ARKETIPLER.map(a => `<button type="button" class="btn" data-ark="${a.id}">${a.ad}</button>`).join('');
  kap.querySelectorAll('[data-ark]').forEach(btn => btn.addEventListener('click', () => {
    const a = ARKETIPLER.find(x => x.id === btn.dataset.ark);
    if (!a) return;
    Object.assign(durum, {
      direkTip: a.direkTip, kat: a.kat, kesim: a.kesim, yanKanat: a.yanKanat,
      pruva: a.pruva, tepe: a.tepe, yelkenOlcek: a.yelkenOlcek, kavis: a.kavis, egimDeg: a.egimDeg
    });
    armaYenile();
    uiEsitle();
    toast(`⚡ "${a.ad}" tarzı uygulandı!`);
  }));
}

function dnaGrubuCiz(key, containerId, yeniSet) {
  const kap = document.getElementById(containerId);
  if (!kap) return;
  const secenekler = YELKEN_DNA_SECENEKLER[key] || [];
  kap.innerHTML = secenekler.map(s => {
    const aktif = String(durum[key]) === String(s.id);
    const yeniBadge = yeniSet?.has(s.id) ? `<span class="btn-yeni-etiket">YENİ</span>` : '';
    return `<button type="button" class="btn${aktif ? ' aktif' : ''}" data-val="${s.id}">${s.ad}${yeniBadge}</button>`;
  }).join('');
  kap.querySelectorAll('.btn').forEach(btn => btn.addEventListener('click', () => {
    durum[key] = key === 'kat' ? Number(btn.dataset.val) : btn.dataset.val;
    if (key === 'direkTip' && (durum.direkTip === '3egik' || durum.direkTip === '2egik') && durum.egimDeg === 0) {
      durum.egimDeg = -8;
    }
    armaYenile();
    uiEsitle();
  }));
}

function sancakGridCiz() {
  const kap = document.getElementById('sancak-grid');
  const say = document.getElementById('sancak-sayi');
  const ids = Object.keys(PAKETLER);
  if (say) say.textContent = `${ids.length} Sancak`;
  if (!kap) return;
  kap.innerHTML = ids.map(id => {
    const p = PAKETLER[id];
    const url = YELKEN_GORSEL_URL[p.gorselId] || p.dataUrl || '';
    return `<button type="button" class="sancak-kart${durum.paketId === id ? ' aktif' : ''}" data-pkt="${id}">
      <img src="${url}" alt="${p.etiket}" loading="lazy">
      <span>${p.etiket}</span>
    </button>`;
  }).join('');
  kap.querySelectorAll('[data-pkt]').forEach(btn => btn.addEventListener('click', () => {
    durum.paketId = btn.dataset.pkt;
    sancakGridCiz();
    yelkenUygula();
    uiEsitle();
  }));
}

function tasarimKodu() {
  const p = PAKETLER[durum.paketId];
  const boyaStr = durum.orijinalDoku ? 'orijinal_pbr' : `${durum.boya.govde}/${durum.boya.serit}/${durum.boya.bitis}`;
  return `GEMI[gt=${durum.govdeTip}|boya=${boyaStr}|d=${durum.direkTip}|kat=${durum.kat}|kes=${durum.kesim}|kan=${durum.yanKanat}|pru=${durum.pruva}|tep=${durum.tepe}|y=${durum.yelkenOlcek.toFixed(2)}|g=${durum.govdeOlcek.toFixed(2)}|s=${p?.dosyaAd || durum.paketId}]`;
}

function uiEsitle() {
  const gt = mevcutTripo();
  const sinif = sinifAdiHesapla(durum);
  document.getElementById('st-ad').textContent = sinif;
  document.getElementById('st-govde-kisa').textContent = gt.ad.replace(/^\d+\s*·\s*/, '').replace(/\s*\(3D.*?\)/, '');
  document.getElementById('st-kod').textContent = tasarimKodu();

  document.getElementById('hud-gemi-ad').textContent = durum.kaynakGemiAd || sinif;
  const roz = document.getElementById('hud-mod-rozet');
  if (roz) {
    roz.className = 'hud-badge ' + (durum.calismaMod === 'duzenle' ? 'duzenle' : 'yeni');
    roz.textContent = durum.calismaMod === 'duzenle' ? '✏️ DÜZENLEME' : durum.calismaMod === 'kopya' ? '📋 ŞABLON KOPYA' : '✨ SIFIRDAN';
  }
  document.getElementById('hud-detay').innerHTML =
    `<b>${sinif}</b> · ${durum.orijinalDoku ? 'Orijinal 2K PBR' : `${durum.boya.bitis} Boya`} · ${durum.govdeOlcek.toFixed(2)}×`;

  // Boya kontrolleri
  document.getElementById('btn-mod-boya')?.classList.toggle('aktif', !durum.orijinalDoku);
  document.getElementById('btn-mod-orijinal')?.classList.toggle('aktif', durum.orijinalDoku);
  document.getElementById('doku-mod-etiket').textContent = durum.orijinalDoku ? 'Orijinal 2K PBR' : '3-Materyal Boya';
  document.querySelectorAll('#bitis-bar .btn').forEach(b => b.classList.toggle('aktif', b.dataset.bitis === durum.boya.bitis));
  ['govde', 'guverte', 'serit', 'susleme', 'direk'].forEach(k => {
    const inp = document.getElementById('c-' + k);
    if (inp && /^#[0-9a-f]{6}$/i.test(durum.boya[k] || '')) inp.value = durum.boya[k];
  });
  paletGridCiz();
  tripoGridCiz();

  // DNA butonları
  dnaGrubuCiz('direkTip', 'dna-direkTip', YENI_DIREK_SET);
  dnaGrubuCiz('kat', 'dna-kat');
  dnaGrubuCiz('kesim', 'dna-kesim', YENI_KESIM_SET);
  dnaGrubuCiz('pruva', 'dna-pruva', YENI_PRUVA_SET);
  dnaGrubuCiz('yanKanat', 'dna-yanKanat');
  dnaGrubuCiz('tepe', 'dna-tepe', YENI_TEPE_SET);

  // Sürgüler
  document.getElementById('sl-govde').value = durum.govdeOlcek;
  document.getElementById('v-govde').textContent = durum.govdeOlcek.toFixed(2) + '×';
  document.getElementById('sl-yelken').value = durum.yelkenOlcek;
  document.getElementById('v-yelken').textContent = '×' + durum.yelkenOlcek.toFixed(2);
  document.getElementById('sl-kavis').value = durum.kavis;
  document.getElementById('v-kavis').textContent = durum.kavis.toFixed(2) + '×';
  document.getElementById('sl-egim').value = durum.egimDeg;
  document.getElementById('v-egim').textContent = durum.egimDeg + '°';

  // Float
  document.querySelectorAll('#float-bar .btn').forEach(b => b.classList.toggle('aktif', Math.abs(Number(b.dataset.fl) - durum.fl) < 0.02));
}

// ============================================================================
// EXPORT PAYLOAD & ADIM 5: DOĞRUDAN KODA YAZMA (YAYINLA)
// ============================================================================
async function ortakExportPayload() {
  const gt = mevcutTripo();
  const p = PAKETLER[durum.paketId] || Object.values(PAKETLER)[0];
  let imageDataUrl = p?.dataUrl || null;
  if (!imageDataUrl && p?.gorselId && String(p.gorselId).startsWith('yuk_')) {
    const src = YELKEN_GORSEL_URL[p.gorselId];
    if (src) imageDataUrl = (await gorselWebpHazirla(src, false)).dataUrl;
  }
  const armaDna = {
    govdeTip: gt.id,
    boya: { ...durum.boya },
    glbGovde: { ...gt.glbGovde, tema: durum.orijinalDoku ? 'orijinal' : (durum.kaynakGemiId || 'ozel') },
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
  return {
    olcek: +durum.govdeOlcek.toFixed(2),
    govdeUzunluk: gt.boyC,
    orijinalDoku: durum.orijinalDoku,
    boya: { ...durum.boya },
    armaDna,
    dnaOzet: `${sinifAdiHesapla(durum)} · ${gt.ad.replace(/^\d+\s*·\s*/, '')}`,
    varsayilanYelken: p ? {
      paketId: p.gorselId,
      gorselId: p.gorselId,
      ad: p.etiket,
      temelRenk: p.temelRenk || '#241e18',
      amblem: p.amblem || '#e8c45e',
      amblem2: p.amblem2 || '#ffffff',
      desen: p.desen || 'tac',
      float: 0.04
    } : null,
    imageDataUrl
  };
}

// 1) Yeni Özel Gemi Ekle
document.getElementById('yg-kategori')?.addEventListener('change', e => {
  const f = document.getElementById('yg-fiyat');
  if (!f) return;
  f.value = e.target.value === 'kral_katili' ? 100 : e.target.value === 'ana' ? 12000 : 2400;
});
document.getElementById('btn-yeni-gemi-kaydet')?.addEventListener('click', async e => {
  const ad = (document.getElementById('yg-ad')?.value || '').trim();
  if (!ad) { toast('Önce yeni gemi için bir ad yaz!', true); return; }
  const btn = e.currentTarget;
  btn.disabled = true; btn.textContent = '⏳ Koda Yazılıyor...';
  try {
    const baz = await ortakExportPayload();
    const kat = document.getElementById('yg-kategori')?.value || 'koleksiyon';
    const payload = {
      ...baz,
      ad,
      kategori: kat,
      para: kat === 'kral_katili' ? 'sikke' : kat === 'ana' ? 'altin' : 'inci',
      fiyat: Number(document.getElementById('yg-fiyat')?.value) || 2400,
      maxHp: Number(document.getElementById('yg-hp')?.value) || 600,
      zirh: Number(document.getElementById('yg-zirh')?.value) || 10,
      hizEk: Number(document.getElementById('yg-hiz')?.value) || 11,
      hasarC: Number(document.getElementById('yg-hasar')?.value) || 1.24,
      menzilEk: Number(document.getElementById('yg-menzil')?.value) || 14,
      aciklama: (document.getElementById('yg-aciklama')?.value || '').trim()
    };
    const r = await fetch('/api/atolye/yeni-gemi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.hata || 'Kaydedilemedi');
    toast(`✨ "${ad}" (${j.id}) shared/ekipman.js + GLB temasına eklendi! Sayfa yenilendiğinde listede görünür.`);
  } catch (err) {
    toast(`Hata: ${err.message}`, true);
  } finally {
    btn.disabled = false; btn.textContent = '✨ Yeni Özel Gemiyi Oyuna Ekle';
  }
});

// 2) Tersanedeki Mevcut Gemiyi Güncelle
document.getElementById('btn-gemi-guncelle')?.addEventListener('click', async e => {
  const id = document.getElementById('gg-hedef')?.value;
  if (!id) return;
  const btn = e.currentTarget;
  btn.disabled = true; btn.textContent = '⏳ Güncelleniyor...';
  try {
    const baz = await ortakExportPayload();
    const payload = {
      ...baz,
      id,
      yelkenGuncelle: !!document.getElementById('gg-yelken-guncelle')?.checked
    };
    const r = await fetch('/api/atolye/gemi-guncelle', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.hata || 'Güncellenemedi');
    toast(`🚀 "${id}" gemisi shared/ekipman.js ve GLB_TEMA_BOYALAR içinde güncellendi!`);
  } catch (err) {
    toast(`Hata: ${err.message}`, true);
  } finally {
    btn.disabled = false; btn.textContent = '🚀 Seçili Gemiyi Koda Kaydet';
  }
});

// 3) Ana Elit Gemi Güncelle
document.getElementById('btn-ana-elit-kaydet')?.addEventListener('click', async e => {
  const btn = e.currentTarget;
  btn.disabled = true; btn.textContent = '⏳ Güncelleniyor...';
  try {
    const baz = await ortakExportPayload();
    const veri = { id: 'elit_gemi', ad: 'ELİT GEMİ', anaElit: true, ...baz };
    const r = await fetch('/api/atolye/ana-elit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.hata || 'Kaydedilemedi');
    try {
      await fetch('/api/canli-ozellestirme/ana-elit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });
    } catch {}
    CANLI_KANAL?.postMessage({ surum: Date.now(), anaElit: veri, sonMesaj: '👑 Ana Elit Gemi V2 Stüdyo\'dan güncellendi!' });
    canliOzellestirmeUygula({ anaElit: veri });
    toast('👑 Ana Elit Gemi shared/ekipman.js + GLB 3D temasına başarıyla kaydedildi!');
  } catch (err) {
    toast(`Hata: ${err.message}`, true);
  } finally {
    btn.disabled = false; btn.textContent = '👑 Ana Elit Gemi\'yi Güncelle & Dağıt';
  }
});

// 4) Elit Yelken Seviyeleri (1 -> N+1)
let elitYelkenListe = OZEL_YELKEN_PAKETLERI.map(p => ({ ...p }));
let elitSeciliSira = elitYelkenListe[0]?.elitSira || 1;
let elitSvMod = 'mevcut';

function elitSvGridCiz() {
  const kap = document.getElementById('elit-sv-grid');
  const top = document.getElementById('elit-sv-toplam');
  if (top) top.textContent = `${elitYelkenListe.length} Seviye`;
  if (!kap) return;
  kap.innerHTML = elitYelkenListe.map(p => {
    const url = YELKEN_GORSEL_URL[p.gorselId] || '';
    const aktif = elitSvMod === 'mevcut' && elitSeciliSira === p.elitSira;
    return `<button type="button" class="elit-sv-kart${aktif ? ' aktif' : ''}" data-esv="${p.elitSira}">
      <img src="${url}" alt="${p.ad}">
      <div><b>${p.elitSira}. ${p.ad}</b><small>${p.gorselId}.webp</small></div>
    </button>`;
  }).join('');
  kap.querySelectorAll('[data-esv]').forEach(b => b.addEventListener('click', () => {
    elitSvMod = 'mevcut';
    elitSeciliSira = Number(b.dataset.esv);
    const p = elitYelkenListe.find(x => x.elitSira === elitSeciliSira);
    if (p) {
      document.getElementById('ey-ad').value = p.ad || '';
      document.getElementById('ey-renk').value = p.renkKod || '#ff8a48';
      document.getElementById('ey-aciklama').value = p.aciklama || '';
      if (PAKETLER[p.gorselId]) { durum.paketId = p.gorselId; sancakGridCiz(); yelkenUygula(); }
    }
    elitSvGridCiz();
  }));
}
document.getElementById('btn-elit-sv-yeni')?.addEventListener('click', () => {
  elitSvMod = 'yeni';
  const no = elitYelkenListe.length + 1;
  document.getElementById('ey-ad').value = `${no}. Seviye Elit Yelken`;
  document.getElementById('ey-aciklama').value = '';
  elitSvGridCiz();
  toast(`＋ ${no}. Seviye yeni Elit Yelken modu seçildi.`);
});
document.getElementById('btn-ey-kaydet')?.addEventListener('click', async e => {
  const btn = e.currentTarget;
  btn.disabled = true; btn.textContent = '⏳ Kaydediliyor...';
  try {
    const ad = (document.getElementById('ey-ad')?.value || '').trim();
    const renkKod = document.getElementById('ey-renk')?.value || '#ff8a48';
    const aciklama = (document.getElementById('ey-aciklama')?.value || '').trim();
    const gorselDeg = elitSvMod === 'yeni' || !!document.getElementById('ey-gorsel-uygula')?.checked;
    const pAkt = PAKETLER[durum.paketId];
    let webpUrl = null, baskin = pAkt?.temelRenk || '#241e18';
    if (gorselDeg) {
      const src = pAkt?.dataUrl || YELKEN_GORSEL_URL[pAkt?.gorselId];
      if (!src) throw new Error('Önce bir sancak görseli seç.');
      const res = await gorselWebpHazirla(src, false);
      webpUrl = res.dataUrl; baskin = res.temelRenk || baskin;
    }
    let hedefId, hedefSira, hedefAd;
    if (elitSvMod === 'yeni') {
      hedefSira = elitYelkenListe.length + 1;
      hedefId = `elit_sv${hedefSira}`;
      hedefAd = ad || `${hedefSira}. Seviye Elit Yelken`;
      elitYelkenListe.push({
        id: hedefId, elitSira: hedefSira, ad: hedefAd, kisaAd: `${hedefSira} · ${hedefAd.slice(0, 14)}`,
        fiyat: 80, minFiyat: 80, maxFiyat: 250, para: 'inci', gorselId: hedefId,
        temelRenk: baskin, amblem: renkKod, amblem2: '#ffffff', desen: 'tac',
        renkKod, aciklama: aciklama || `${hedefSira}. Seviye Elit Yelken.`
      });
      elitSvMod = 'mevcut'; elitSeciliSira = hedefSira;
    } else {
      const item = elitYelkenListe.find(x => x.elitSira === elitSeciliSira);
      if (!item) throw new Error('Seviye bulunamadı');
      hedefId = item.gorselId; hedefSira = item.elitSira;
      if (ad) { item.ad = ad; item.kisaAd = `${item.elitSira} · ${ad.slice(0, 14)}`; }
      hedefAd = item.ad; item.renkKod = renkKod;
      if (aciklama) item.aciklama = aciklama;
      if (gorselDeg) item.temelRenk = baskin;
    }
    const payload = { liste: elitYelkenListe, yeniGorselId: webpUrl ? hedefId : null, imageDataUrl: webpUrl, degisenSira: hedefSira, degisenAd: hedefAd };
    const r = await fetch('/api/atolye/yelken', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error(j.hata || 'Kaydedilemedi');
    elitSvGridCiz();
    toast(`⛵ ${hedefSira}. Seviye Elit Yelken (${hedefAd}) envanter.js + .webp olarak kaydedildi!`);
  } catch (err) {
    toast(`Hata: ${err.message}`, true);
  } finally {
    btn.disabled = false; btn.textContent = '🚀 Elit Yelkeni Güncelle & Kaydet';
  }
});

// 5) NPC Ailesi Oluşturucu (1-10 Slot)
const SLOT_ONERI = [
  { ek: 'Gözcüsü', rol: 'gozcu', hp: 100, hasar: 7, olcek: 0.90 },
  { ek: 'Akıncısı', rol: 'korsan', hp: 150, hasar: 9, olcek: 1.00 },
  { ek: 'Avcısı', rol: 'korsan', hp: 210, hasar: 11, olcek: 1.08 },
  { ek: 'Korveti', rol: 'korsan', hp: 270, hasar: 13, olcek: 1.14 },
  { ek: 'Fırkateyni', rol: 'buyuk', hp: 340, hasar: 15, olcek: 1.20 },
  { ek: 'Kalyonu', rol: 'buyuk', hp: 420, hasar: 17, olcek: 1.26 },
  { ek: 'Savaşçısı', rol: 'buyuk', hp: 520, hasar: 19, olcek: 1.32 },
  { ek: 'Muhafızı', rol: 'buyuk', hp: 640, hasar: 22, olcek: 1.36 },
  { ek: 'Komutanı', rol: 'boss', hp: 820, hasar: 25, olcek: 1.42 },
  { ek: 'Hükümdarı', rol: 'boss', hp: 1100, hasar: 30, olcek: 1.48 }
];
let npcAileler = (() => {
  try {
    const k = JSON.parse(localStorage.getItem(NPC_AILE_KEY) || '[]');
    if (Array.isArray(k) && k.length) return k;
  } catch {}
  return [{ id: 'aile_1', ad: 'Gölge Filosu', gemiler: new Array(10).fill(null) }];
})();
let aktifAileIdx = 0, aktifSlot = 0;
const npcKaydet = () => { try { localStorage.setItem(NPC_AILE_KEY, JSON.stringify(npcAileler)); } catch {} };

function npcUiCiz() {
  const aile = npcAileler[aktifAileIdx] || npcAileler[0];
  if (!aile) return;
  const sel = document.getElementById('npc-aile-sec');
  if (sel) sel.innerHTML = npcAileler.map((a, i) => `<option value="${i}"${i === aktifAileIdx ? ' selected' : ''}>${a.ad} (${a.gemiler.filter(Boolean).length}/10)</option>`).join('');
  document.getElementById('npc-sayac').textContent = `${aile.gemiler.filter(Boolean).length}/10 Gemi`;
  const grid = document.getElementById('npc-slot-grid');
  if (grid) {
    grid.innerHTML = aile.gemiler.map((g, i) => `
      <div class="npc-slot${g ? ' dolu' : ''}${i === aktifSlot ? ' aktif-slot' : ''}" data-slot="${i}">
        <b>${i + 1}</b>
        <small>${g ? g.ad : 'Boş'}</small>
        ${g ? `<span class="slot-sil" data-ssil="${i}">×</span>` : ''}
      </div>`).join('');
    grid.querySelectorAll('[data-slot]').forEach(el => el.addEventListener('click', ev => {
      if (ev.target.dataset.ssil !== undefined) {
        aile.gemiler[Number(ev.target.dataset.ssil)] = null;
        npcKaydet(); npcUiCiz(); return;
      }
      aktifSlot = Number(el.dataset.slot);
      const on = SLOT_ONERI[aktifSlot] || SLOT_ONERI[0];
      const m = aile.gemiler[aktifSlot];
      document.getElementById('npc-gemi-ad').value = m ? m.ad : `${aile.ad.split(' ')[0]} ${on.ek}`;
      document.getElementById('npc-rol').value = m ? m.rol : on.rol;
      document.getElementById('npc-hp').value = m ? m.maxHp : on.hp;
      document.getElementById('npc-hasar').value = m ? m.bazHasar : on.hasar;
      npcUiCiz();
    }));
  }
}
document.getElementById('npc-aile-sec')?.addEventListener('change', e => { aktifAileIdx = Number(e.target.value) || 0; aktifSlot = 0; npcUiCiz(); });
document.getElementById('btn-npc-yeni')?.addEventListener('click', () => {
  const ad = (document.getElementById('npc-aile-ad')?.value || '').trim() || `Filo ${npcAileler.length + 1}`;
  npcAileler.push({ id: 'aile_' + Date.now().toString(36), ad, gemiler: new Array(10).fill(null) });
  aktifAileIdx = npcAileler.length - 1; aktifSlot = 0;
  document.getElementById('npc-aile-ad').value = '';
  npcKaydet(); npcUiCiz();
  toast(`☠ "${ad}" NPC ailesi oluşturuldu!`);
});
document.getElementById('btn-npc-sil')?.addEventListener('click', () => {
  if (npcAileler.length <= 1) return;
  npcAileler.splice(aktifAileIdx, 1); aktifAileIdx = 0; aktifSlot = 0;
  npcKaydet(); npcUiCiz();
});
document.getElementById('btn-npc-oner')?.addEventListener('click', () => {
  const on = SLOT_ONERI[aktifSlot] || SLOT_ONERI[0];
  durum.govdeOlcek = on.olcek;
  document.getElementById('npc-rol').value = on.rol;
  document.getElementById('npc-hp').value = on.hp;
  document.getElementById('npc-hasar').value = on.hasar;
  tamYenile();
});
document.getElementById('btn-npc-ekle')?.addEventListener('click', () => {
  const aile = npcAileler[aktifAileIdx];
  const on = SLOT_ONERI[aktifSlot] || SLOT_ONERI[0];
  const ad = (document.getElementById('npc-gemi-ad')?.value || '').trim() || `${aile.ad.split(' ')[0]} ${on.ek}`;
  aile.gemiler[aktifSlot] = {
    slot: aktifSlot + 1,
    ad,
    rol: document.getElementById('npc-rol').value,
    maxHp: Number(document.getElementById('npc-hp').value) || on.hp,
    bazHasar: Number(document.getElementById('npc-hasar').value) || on.hasar,
    olcek: +durum.govdeOlcek.toFixed(2),
    govdeTip: durum.govdeTip,
    orijinalDoku: durum.orijinalDoku,
    boya: { ...durum.boya },
    armaDna: {
      direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat,
      pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis, egimDeg: durum.egimDeg
    },
    yelken: { gorselId: durum.paketId, float: durum.fl }
  };
  if (aktifSlot < 9) aktifSlot++;
  npcKaydet(); npcUiCiz();
  toast(`☠ "${ad}" Slot ${aile.gemiler.filter(Boolean).length} olarak NPC ailesine eklendi!`);
});
document.getElementById('btn-npc-kopyala')?.addEventListener('click', () => {
  navigator.clipboard?.writeText(JSON.stringify(npcAileler[aktifAileIdx], null, 2)).catch(() => {});
  toast('📋 NPC Ailesi JSON panoya kopyalandı!');
});
document.getElementById('btn-npc-indir')?.addEventListener('click', () => {
  const aile = npcAileler[aktifAileIdx];
  const blob = new Blob([JSON.stringify(aile, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${aile.ad.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.json`;
  a.click();
});

// ============================================================================
// FAVORİLER & OLAY BAĞLANTILARI
// ============================================================================
function favorileriOku() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } }
function favoriCiz() {
  const kap = document.getElementById('fav-liste');
  if (!kap) return;
  const liste = favorileriOku();
  if (!liste.length) { kap.innerHTML = `<span style="font-size:10.5px;color:var(--soluk)">Henüz favori yok — alttaki ★ butonuyla beğendiğin gemiyi sakla.</span>`; return; }
  kap.innerHTML = liste.map(f => `<span class="chip" data-fav="${f.id}">${f.ad}<span class="sil" data-fsil="${f.id}">×</span></span>`).join('');
  kap.querySelectorAll('[data-fav]').forEach(el => el.addEventListener('click', ev => {
    if (ev.target.dataset.fsil) {
      const n = favorileriOku().filter(x => x.id !== ev.target.dataset.fsil);
      localStorage.setItem(FAV_KEY, JSON.stringify(n));
      favoriCiz(); return;
    }
    const f = favorileriOku().find(x => x.id === el.dataset.fav);
    if (!f) return;
    Object.assign(durum, f.veri);
    tamYenile();
    toast(`★ "${f.ad}" favorisi yüklendi!`);
  }));
}
document.getElementById('btn-favori')?.addEventListener('click', () => {
  const liste = favorileriOku();
  const ad = sinifAdiHesapla(durum);
  liste.unshift({
    id: 'f_' + Date.now().toString(36),
    ad,
    veri: {
      govdeTip: durum.govdeTip, orijinalDoku: durum.orijinalDoku, boya: { ...durum.boya },
      direkTip: durum.direkTip, kat: durum.kat, kesim: durum.kesim, yanKanat: durum.yanKanat,
      pruva: durum.pruva, tepe: durum.tepe, yelkenOlcek: durum.yelkenOlcek, kavis: durum.kavis,
      egimDeg: durum.egimDeg, govdeOlcek: durum.govdeOlcek, paketId: durum.paketId, fl: durum.fl
    }
  });
  localStorage.setItem(FAV_KEY, JSON.stringify(liste.slice(0, 16)));
  favoriCiz();
  toast(`★ "${ad}" favorilere eklendi!`);
});

function rastgeleStilUret() {
  const dna = uyumluDnaUret();
  Object.assign(durum, {
    direkTip: dna.direkTip, kat: dna.kat, kesim: dna.kesim, yanKanat: dna.yanKanat,
    pruva: dna.pruva, tepe: dna.tepe, yelkenOlcek: dna.yelkenOlcek, kavis: dna.kavis, egimDeg: dna.egimDeg
  });
  armaYenile();
  uiEsitle();
}

// Sekme, buton ve sürgü olayları
document.querySelectorAll('#adim-bar .adim-btn').forEach(b => b.addEventListener('click', () => adimSec(b.dataset.adim)));
document.querySelectorAll('#yayin-mod-bar .btn').forEach(b => b.addEventListener('click', () => yayinModSec(b.dataset.ymod)));
document.getElementById('btn-sifirdan')?.addEventListener('click', sifirdanBaslat);
document.getElementById('btn-rastgele-komple')?.addEventListener('click', () => {
  durum.govdeTip = TRIPO_GOVDELER[Math.floor(Math.random() * TRIPO_GOVDELER.length)].id;
  const pal = GOVDE_PALETLERI[Math.floor(Math.random() * GOVDE_PALETLERI.length)];
  durum.orijinalDoku = false; durum.paletId = pal.id; durum.boya = { ...pal };
  rastgeleStilUret();
  govdeYenile();
  uiEsitle();
  adimSec('arma');
});
document.getElementById('btn-rastgele-alt')?.addEventListener('click', rastgeleStilUret);

document.getElementById('btn-mod-boya')?.addEventListener('click', () => { durum.orijinalDoku = false; boyaUygula(); uiEsitle(); });
document.getElementById('btn-mod-orijinal')?.addEventListener('click', () => { durum.orijinalDoku = true; boyaUygula(); uiEsitle(); });
document.querySelectorAll('#bitis-bar .btn').forEach(b => b.addEventListener('click', () => {
  durum.orijinalDoku = false;
  durum.boya.bitis = b.dataset.bitis;
  boyaUygula(); uiEsitle();
}));
['govde', 'guverte', 'serit', 'susleme', 'direk'].forEach(k => {
  document.getElementById('c-' + k)?.addEventListener('input', e => {
    durum.orijinalDoku = false;
    durum.paletId = null;
    durum.boya[k] = e.target.value;
    boyaUygula(); uiEsitle();
  });
});

document.getElementById('sl-govde')?.addEventListener('input', e => {
  durum.govdeOlcek = Number(e.target.value);
  anaKapsayici.scale.setScalar(durum.govdeOlcek);
  uiEsitle();
});
document.getElementById('sl-yelken')?.addEventListener('input', e => { durum.yelkenOlcek = Number(e.target.value); armaYenile(); uiEsitle(); });
document.getElementById('sl-kavis')?.addEventListener('input', e => { durum.kavis = Number(e.target.value); armaYenile(); uiEsitle(); });
document.getElementById('sl-egim')?.addEventListener('input', e => { durum.egimDeg = Number(e.target.value); armaYenile(); uiEsitle(); });

document.querySelectorAll('#float-bar .btn').forEach(b => b.addEventListener('click', () => {
  durum.fl = Number(b.dataset.fl);
  yelkenUygula(); uiEsitle();
}));

document.getElementById('yukle-input')?.addEventListener('change', e => {
  for (const f of (e.target.files || [])) sancakDosyasiYukle(f);
  e.target.value = '';
});
const dropOverlay = document.getElementById('drop-overlay');
let dragSay = 0;
addEventListener('dragenter', e => { e.preventDefault(); dragSay++; dropOverlay?.classList.add('aktif'); });
addEventListener('dragover', e => e.preventDefault());
addEventListener('dragleave', () => { dragSay = Math.max(0, dragSay - 1); if (!dragSay) dropOverlay?.classList.remove('aktif'); });
addEventListener('drop', e => {
  e.preventDefault(); dragSay = 0; dropOverlay?.classList.remove('aktif');
  for (const f of (e.dataTransfer?.files || [])) sancakDosyasiYukle(f);
});

document.getElementById('btn-kod-kopyala')?.addEventListener('click', () => {
  navigator.clipboard?.writeText(tasarimKodu()).catch(() => {});
  toast('📋 Tasarım kodu panoya kopyalandı!');
});

// Kamera presetleri ve fare etkileşimi
const KAM_PRESET = {
  oyun:   { yaw: 0.56, zoom: 96 },
  vitrin: { yaw: 0.92, zoom: 82 },
  pruva:  { yaw: -0.25, zoom: 74 },
  kic:    { yaw: 2.35, zoom: 82 }
};
document.querySelectorAll('#kam-bar [data-kam]').forEach(btn => btn.addEventListener('click', () => {
  const k = KAM_PRESET[btn.dataset.kam];
  if (!k) return;
  durum.kameraPreset = btn.dataset.kam;
  durum.yaw = k.yaw;
  durum.zoom = k.zoom;
  durum.otoDon = false;
  document.querySelectorAll('#kam-bar [data-kam]').forEach(b => b.classList.toggle('aktif', b === btn));
  document.getElementById('btn-kam-don')?.classList.remove('aktif');
}));
document.getElementById('btn-kam-don')?.addEventListener('click', e => {
  durum.otoDon = !durum.otoDon;
  e.currentTarget.classList.toggle('aktif', durum.otoDon);
});
document.getElementById('btn-kiyas-ac')?.addEventListener('click', e => {
  durum.kiyasAcik = !durum.kiyasAcik;
  solGemi.grup.visible = durum.kiyasAcik;
  e.currentTarget.classList.toggle('aktif', durum.kiyasAcik);
  durum.zoom = durum.kiyasAcik ? 116 : 94;
});
document.getElementById('btn-iz-ac')?.addEventListener('click', e => {
  durum.izAcik = !durum.izAcik;
  e.currentTarget.classList.toggle('aktif', durum.izAcik);
});
document.getElementById('btn-iz-ac')?.classList.toggle('aktif', durum.izAcik);

let suruk = false, sonX = 0;
wrap.addEventListener('pointerdown', e => { suruk = true; sonX = e.clientX; });
addEventListener('pointerup', () => { suruk = false; });
addEventListener('pointermove', e => {
  if (!suruk) return;
  durum.yaw += (e.clientX - sonX) * 0.011;
  sonX = e.clientX;
});
wrap.addEventListener('wheel', e => {
  e.preventDefault();
  durum.zoom = Math.max(58, Math.min(220, durum.zoom + e.deltaY * 0.09));
}, { passive: false });
addEventListener('keydown', e => {
  if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    rastgeleStilUret();
  }
});

// İlk kurulum
arketipBarCiz();
tersaneListeCiz();
sancakGridCiz();
elitSvGridCiz();
npcUiCiz();
favoriCiz();
tamYenile();
yelkenGorselleriHazir(() => { yelkenUygula(); sancakGridCiz(); elitSvGridCiz(); });

// ============================================================================
// CANLI 3D RENDER DÖNGÜSÜ (60 FPS · Sıfır Takılma)
// ============================================================================
const fpsEl = document.getElementById('fps-rozet');
const sSol = { x: -24, z: 4, h: durum.yaw, v: 0, hp: 250, maxHp: 250, dead: 0, turn: 0, ph: 0, gemiOlcek: 1.22 };
const sSag = { x: 0, z: 0, h: durum.yaw, v: 0, hp: 320, maxHp: 320, dead: 0, turn: 0, ph: 1.4, gemiOlcek: durum.govdeOlcek };
let t0 = performance.now(), T = 0, fr = 0, seyirX = 0, seyirZ = 0, fpsOrt = 60;
function dongu(simdi) {
  requestAnimationFrame(dongu);
  if (document.hidden) { t0 = simdi; return; }
  const dt = Math.min(0.05, Math.max(0.004, (simdi - t0) / 1000));
  t0 = simdi;
  T += dt; fr++;
  if (durum.otoDon) durum.yaw += dt * 0.42;

  const hiz = durum.izAcik ? 10.5 : 0;
  seyirX += Math.cos(durum.yaw) * hiz * dt;
  seyirZ -= Math.sin(durum.yaw) * hiz * dt;

  sSol.x = seyirX - 24; sSol.z = seyirZ + 4; sSol.h = durum.yaw; sSol.v = hiz;
  sSag.x = durum.kiyasAcik ? seyirX + 14 : seyirX - 4;
  sSag.z = durum.kiyasAcik ? seyirZ - 4 : seyirZ;
  sSag.h = durum.yaw; sSag.v = hiz; sSag.gemiOlcek = durum.govdeOlcek;

  const hSol = durum.kiyasAcik ? gemiPoz(solGemi.grup, sSol, T, false, dt) : 0;
  const hSag = gemiPoz(anaKapsayici, sSag, T, false, dt);

  if (durum.kiyasAcik) yelkenGuncelle(solGemi, sSol, T, fr);
  if (aktifArma) yelkenGuncelle(aktifArma, sSag, T, fr);

  if (durum.izAcik) {
    if (durum.kiyasAcik) fx.gemiSuIzi(sSol, hSol, T, fr, false, dt);
    fx.gemiSuIzi(sSag, hSag, T, fr, false, dt);
    fx.guncelle(dt, T);
  }
  deniz.guncelle(T, C, seyirX, seyirZ);
  kameraTakip(seyirX + (durum.kiyasAcik ? 10 : 12), seyirZ + 2, durum.zoom, dt, 0, 0);
  ciz();

  fpsOrt += ((1 / dt) - fpsOrt) * 0.12;
  if (fr % 12 === 0 && fpsEl) fpsEl.textContent = `${Math.round(fpsOrt)} FPS`;
}
requestAnimationFrame(dongu);
