import * as THREE from 'three';

// Aktif grafik sürümleri:
// - V4.2 (Hasarlı Gemiler): kilitli referans profili, hiçbir ayarı değiştirilmez.
// - V4.3 (Serin · 120 FPS): V4.2 ile birebir aynı görsel çıktı + Mac GPU/CPU/VRAM ısı optimizasyonları.
export const GRAFIK_AYAR = {
  v42: {
    ad: 'V4.2 (Hasarlı Gemiler)',
    msaaOrnek: 4,           // Tam Retina çözünürlükte 4× MSAA
    pikselButce: 0,         // 0 = tam ekran çözünürlüğü
    keskinBuyutme: true,    // Çözünürlük düşürülürse Catmull-Rom bikübik büyütme + keskinleştirme
    buyutKeskinlik: 0.5,
    limanFps: 60,           // Liman bölgesinde / liman menüsünde 60 FPS (savaş ve seyirde 120)
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: false,
    golgeZoomUyarla: false,
    gercekCas: false,
    casGuc: 0.145,
    turkuazDolgu: 0,
    gemiMikroNormal: true,  // Gemi gövdesinde mikro ahşap/perçin kabartması
    glbDetayBoy: 512,
    yelkenKumas: false,
    temasGolge: true,       // Gemi–su temas gölgesi (1 draw call)
    denizNormalKipirti: false,
    denizNoiseDoku: true,   // Doku okumalı deniz detayları + harita sınırı kırpma
    yagmurHalka: false,
    adaAnisotropy: 8,
    adaMipBias: -0.45,      // 4K adalar uzaktan keskin
    suGolgeRenk: 0x000000,
    kritikV41: true,        // Kritik Şov katmanları (render/kritikV41.js)
    hasarGorunum: 'agirArti' // Hasarlı gemi görünümü (render/hasarYonetici.js)
  },
  v43: {
    ad: 'V4.3 (Serin · 120 FPS)',
    msaaOrnek: 4,           // Tam Retina çözünürlükte 4× MSAA (V4.2 ile aynı görsel kalite)
    pikselButce: 0,         // 0 = tam ekran çözünürlüğü
    keskinBuyutme: true,    // Çözünürlük düşürülürse Catmull-Rom bikübik büyütme + keskinleştirme
    buyutKeskinlik: 0.5,
    limanFps: 60,           // Liman bölgesinde / tam ekran menüde 60 FPS (savaş ve seyirde 120)
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: true,    // 75+ FPS'te gölge haritası 2 karede 1 (~60 Hz, texel-snapped sıfır titreme)
    golgeZoomUyarla: true,  // Gölge frustumu aktif görüş alanına uyarlanır (daha keskin + daha az çizim)
    tekMsaaTampon: true,    // Kullanılmayan ikinci MSAA render tamponu kapalı (~95-160 MB VRAM tasarrufu)
    sisNoiseDoku: true,     // Atmosfer sisi 12x sin() yerine doku okuması + Early-Z iç halka genişletme
    hasarErkenCikis: true,  // Gövde hasar shader'ında matematiksel birebir erken çıkışlar
    gercekEkranKirma: true, // Ortografik ekran frustumu dışı gemilerin animasyon/matrislerini uyutur
    akilliUyku: true,       // Tam ekran panelde 3D uyku + GPU timer yalnızca ölçümde + hassas VRR sınır
    gercekCas: false,
    casGuc: 0.145,
    turkuazDolgu: 0,
    gemiMikroNormal: true,
    glbDetayBoy: 512,
    yelkenKumas: false,
    temasGolge: true,
    denizNormalKipirti: false,
    denizNoiseDoku: true,
    yagmurHalka: false,
    adaAnisotropy: 8,
    adaMipBias: -0.45,
    suGolgeRenk: 0x000000,
    kritikV41: true,
    hasarGorunum: 'agirArti'
  },
  v44: {
    ad: 'V4.4 (50 Gemi · 120 FPS)',
    msaaOrnek: 4,           // Tam Retina çözünürlükte 4× MSAA (V4.2 ile aynı görsel kalite)
    pikselButce: 0,         // 0 = tam ekran çözünürlüğü
    keskinBuyutme: true,    // Çözünürlük düşürülürse Catmull-Rom bikübik büyütme + keskinleştirme
    buyutKeskinlik: 0.5,
    limanFps: 60,           // Liman bölgesinde / tam ekran menüde 60 FPS (savaş ve seyirde 120)
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: true,    // 75+ FPS'te gölge haritası 2 karede 1 (~60 Hz, texel-snapped sıfır titreme)
    golgeZoomUyarla: true,  // Gölge frustumu aktif görüş alanına uyarlanır
    tekMsaaTampon: true,    // Kullanılmayan ikinci MSAA render tamponu kapalı (~95-160 MB VRAM tasarrufu)
    sisNoiseDoku: true,     // Atmosfer sisi 12x sin() yerine doku okuması + Early-Z iç halka genişletme
    hasarErkenCikis: true,  // Gövde hasar shader'ında matematiksel birebir erken çıkışlar
    gercekEkranKirma: true, // Ortografik ekran frustumu dışı gemilerin animasyon/matrislerini uyutur
    akilliUyku: true,       // Tam ekran panelde 3D uyku + GPU timer yalnızca ölçümde + hassas VRR sınır
    yelkenBirlestir: true,      // Kalyon & Elit V2 yelkenleri aYelkenMeta ile tek mesh batch (~1200 DC kazanç)
    instancedHalkaKalkan: true, // Gemi halkaları ve kalkan balonları paylaşımlı InstancedMesh (240 DC → 3 DC)
    olcekliHavuz50: true,       // 512 FIFO gülle + 128 temas AO + 2400 parçacık + 900 köpük
    sesPolifoni: true,          // Oyuncu öncelikli aktif ses bütçesi
    domGpuOlcek: true,          // Can barı GPU scaleX + yüzen hasar/hitmarker DOM havuzu + ekran dışı 3. şahıs efekt kırpma
    gercekCas: false,
    casGuc: 0.145,
    turkuazDolgu: 0,
    gemiMikroNormal: true,
    glbDetayBoy: 512,
    yelkenKumas: false,
    temasGolge: true,
    denizNormalKipirti: false,
    denizNoiseDoku: true,
    yagmurHalka: false,
    adaAnisotropy: 8,
    adaMipBias: -0.45,
    suGolgeRenk: 0x000000,
    kritikV41: true,
    hasarGorunum: 'agirArti'
  },
  v45: {
    ad: 'V4.5 (50 Gemi · 120 FPS)',
    msaaOrnek: 4,           // Tam Retina çözünürlükte 4× MSAA (V4.2 ile aynı görsel kalite)
    pikselButce: 0,         // 0 = tam ekran çözünürlüğü
    keskinBuyutme: true,    // Çözünürlük düşürülürse Catmull-Rom bikübik büyütme + keskinleştirme
    buyutKeskinlik: 0.5,
    limanFps: 60,           // Liman bölgesinde / tam ekran menüde 60 FPS (savaş ve seyirde 120)
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: true,    // 75+ FPS'te gölge haritası 2 karede 1 (~60 Hz, texel-snapped sıfır titreme)
    golgeZoomUyarla: true,  // Gölge frustumu aktif görüş alanına uyarlanır
    tekMsaaTampon: true,    // Kullanılmayan ikinci MSAA render tamponu kapalı (~95-160 MB VRAM tasarrufu)
    sisNoiseDoku: true,     // Atmosfer sisi 12x sin() yerine doku okuması + Early-Z iç halka genişletme
    hasarErkenCikis: true,  // Gövde hasar shader'ında matematiksel birebir erken çıkışlar
    gercekEkranKirma: true, // Ortografik ekran frustumu dışı gemilerin animasyon/matrislerini uyutur
    akilliUyku: true,       // Tam ekran panelde 3D uyku + GPU timer yalnızca ölçümde + hassas VRR sınır
    yelkenBirlestir: true,      // Kalyon & Elit V2 yelkenleri aYelkenMeta ile tek mesh batch (~1200 DC kazanç)
    instancedHalkaKalkan: true, // Gemi halkaları ve kalkan balonları paylaşımlı InstancedMesh (240 DC → 3 DC)
    olcekliHavuz50: true,       // 512 FIFO gülle + 128 temas AO + 2400 parçacık + 900 köpük
    sesPolifoni: true,          // Oyuncu öncelikli aktif ses bütçesi
    domGpuOlcek: true,          // Can barı GPU scaleX + yüzen hasar/hitmarker DOM havuzu + ekran dışı 3. şahıs efekt kırpma
    gercekCas: false,
    casGuc: 0.145,
    turkuazDolgu: 0,
    gemiMikroNormal: true,
    glbDetayBoy: 512,
    yelkenKumas: false,
    temasGolge: true,
    denizNormalKipirti: false,
    denizNoiseDoku: true,
    yagmurHalka: false,
    adaAnisotropy: 8,
    adaMipBias: -0.45,
    suGolgeRenk: 0x000000,
    kritikV41: true,
    hasarGorunum: 'agirArti'
  }
};

const PROFILLER = ['v42', 'v43', 'v45'];
const _gecerli = p => (p === 'v44' ? 'v45' : (PROFILLER.includes(p) ? p : 'v45'));

const STORAGE_KEY = 'yelkenli_grafik_surum_v45';
let _aktif = (() => {
  try {
    if (typeof localStorage === 'undefined') return 'v45';
    return _gecerli(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('yelkenli_grafik_surum_v44'));
  } catch {
    return 'v45';
  }
})();
const _dinleyiciler = new Set();

// Çözünürlük: 3D sahnenin çizildiği satır sayısı (evrensel oyun standardı: yükseklik sabit, genişlik ekran oranına uyar).
// 16:9 ekranda birebir 1280×720 / 1920×1080 / 2560×1440; 16:10 ve geniş ekranda siyah bant ya da gerilme olmaz.
// Tuval ve arayüz hep tam netlikte kalır. 'tam' = profilin kendi ayarı. Ekran zaten küçükse büyütülmez.
export const COZUNURLUKLER = {
  tam: { ad: 'Tam (Retina)', yukseklik: 0 },
  '2k': { ad: '2K (1440p)', yukseklik: 1440 },
  '1080': { ad: '1080p', yukseklik: 1080 },
  '720': { ad: '720p', yukseklik: 720 }
};
const COZ_KEY = 'yelkenli_cozunurluk';
let _coz = (() => { try { const c = localStorage.getItem(COZ_KEY); return COZUNURLUKLER[c] ? c : 'tam'; } catch { return 'tam'; } })();
const _cozOnbellek = new Map();

export function grafikProfilAl() {
  return _aktif;
}

export function grafikAyarAl(profil = _aktif) {
  const temel = GRAFIK_AYAR[_gecerli(profil)];
  if (_coz === 'tam') return temel;
  const anahtar = _gecerli(profil) + '|' + _coz;
  if (!_cozOnbellek.has(anahtar)) _cozOnbellek.set(anahtar, { ...temel, cozYukseklik: COZUNURLUKLER[_coz].yukseklik });
  return _cozOnbellek.get(anahtar);
}

export function cozunurlukAl() {
  return _coz;
}

export function cozunurlukAyarla(yeni) {
  if (!COZUNURLUKLER[yeni] || yeni === _coz) return;
  _coz = yeni;
  try { localStorage.setItem(COZ_KEY, _coz); } catch {}
  const cfg = grafikAyarAl();
  _cozDinleyiciler.forEach(fn => { try { fn(_aktif, cfg); } catch {} }); // yalnız sahne boyutu (materyaller yeniden derlenmez)
}
const _cozDinleyiciler = new Set();
export function cozunurlukDinle(fn) {
  _cozDinleyiciler.add(fn);
  return () => _cozDinleyiciler.delete(fn);
}

export function grafikProfilAyarla(yeni) {
  const hedef = _gecerli(yeni);
  if (hedef === _aktif) return grafikAyarAl();
  _aktif = hedef;
  try { localStorage.setItem(STORAGE_KEY, _aktif); } catch {}
  const cfg = grafikAyarAl();
  _dinleyiciler.forEach(fn => { try { fn(_aktif, cfg); } catch {} });
  return cfg;
}

export function grafikProfilDinle(fn) {
  _dinleyiciler.add(fn);
  return () => _dinleyiciler.delete(fn);
}

// ---- Tek Seferlik 256×256 Tileable Gürültü & Mikrodalga Normal Dokusu ----
// R: 1 oktav periyodik yumuşak gürültü (period = 16) — vn() karşılığı
// G: 3 oktav periyodik FBM (0..0.875 aralığı) — fbm() karşılığı (tek doku okuması!)
// B, A: Çok frekanslı su mikrodalgasının normalize (dH/dx, dH/dz) eğimi (0.5 merkezli)
let _gurultuDoku = null;

function _hash2(ix, iy, p) {
  const x = ((ix % p) + p) % p;
  const y = ((iy % p) + p) % p;
  const s = Math.sin(x * 127.1 + y * 311.7 + p * 19.19) * 43758.5453123;
  return s - Math.floor(s);
}

function _periyodikVn(u, v, p) {
  const x = u * p, y = v * p;
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = _hash2(ix, iy, p);
  const b = _hash2(ix + 1, iy, p);
  const c = _hash2(ix, iy + 1, p);
  const d = _hash2(ix + 1, iy + 1, p);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}

export function gurultuDokusuAl() {
  if (_gurultuDoku) return _gurultuDoku;
  const N = 256;
  const yuk = new Float32Array(N * N);
  const data = new Uint8Array(N * N * 4);

  for (let y = 0; y < N; y++) {
    const v = y / N;
    for (let x = 0; x < N; x++) {
      const u = x / N;
      const n16 = _periyodikVn(u, v, 16);
      const n32 = _periyodikVn(u + 0.17, v + 0.31, 32);
      const n64 = _periyodikVn(u + 0.43, v + 0.71, 64);
      const fbm = n16 * 0.50 + n32 * 0.25 + n64 * 0.125; // V2 fbm aralığı: [0..0.875]
      // Mikrodalga yükseklik alanı (yüksek frekans + organik karışım)
      const dalgaH = n16 * 0.35 + n32 * 0.40 + n64 * 0.25;
      yuk[y * N + x] = dalgaH;
      const k = (y * N + x) * 4;
      data[k] = Math.max(0, Math.min(255, Math.round(n16 * 255)));
      data[k + 1] = Math.max(0, Math.min(255, Math.round(fbm * 255)));
    }
  }
  // Periyodik merkezi fark ile (dH/dx, dH/dz) normal türevleri
  for (let y = 0; y < N; y++) {
    const ym = (y - 1 + N) & (N - 1), yp = (y + 1) & (N - 1);
    for (let x = 0; x < N; x++) {
      const xm = (x - 1 + N) & (N - 1), xp = (x + 1) & (N - 1);
      const dx = (yuk[y * N + xp] - yuk[y * N + xm]) * 2.6;
      const dz = (yuk[yp * N + x] - yuk[ym * N + x]) * 2.6;
      const k = (y * N + x) * 4;
      data[k + 2] = Math.max(0, Math.min(255, Math.round((dx * 0.5 + 0.5) * 255)));
      data[k + 3] = Math.max(0, Math.min(255, Math.round((dz * 0.5 + 0.5) * 255)));
    }
  }

  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _gurultuDoku = tex;
  return _gurultuDoku;
}
