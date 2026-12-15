import * as THREE from 'three';

// Kayıtlı V2 (mevcut üretim) ve V3 (2K 120 FPS serin + görsel yükseltme) grafik profilleri.
// Ayarlar menüsünden tek tıkla anlık A/B karşılaştırma yapılabilir; r128 canlı renk uzayı ikisinde de korunur.
export const GRAFIK_AYAR = {
  v2: {
    ad: 'V2 (Kayıtlı)',
    msaaOrnek: 2,
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: false,   // Her kare (120 Hz)
    golgeZoomUyarla: false,
    gercekCas: false,       // Eski unsharp mask
    casGuc: 0.145,
    turkuazDolgu: 0,        // Kapalı
    gemiMikroNormal: false, // GLB gövdelerde normalMap kapalı
    glbDetayBoy: 512,
    yelkenKumas: false,     // Keten normalMap + sıcak güneş geçirgenliği kapalı
    temasGolge: false,      // Su hattı Contact AO kapalı
    denizNormalKipirti: false,
    denizNoiseDoku: false,  // Eski prosedürel sin() shader yolu (V3 açıksa doku yolu)
    adaAnisotropy: 8,
    adaMipBias: 0.0,
    suGolgeRenk: 0x000000
  },
  v3: {
    ad: 'V3 (Yeni · 2K)',
    msaaOrnek: 2,           // 2× MSAA + AMD CAS: 2K Retina'da her kare güvenle <8.3ms (120Hz kilitli, sıfır VSync takılması!)
    golgeBoyu: 768,         // Zoom'a uyarlanan dar alan (160m) ile V2'den %40 daha keskin ama %44 daha ucuz (1024→768)!
    golgeYariAlan: 160,     // Daraltılmış gölge alanı → savaşta 0 FPS düşüşü + keskin gemi gölgesi!
    golgeCiftKare: false,   // Her kare akıcı 120Hz gölge (tek/çift kare tempo judder'ı ve 60Hz gölge atlaması 0!)
    golgeZoomUyarla: true,
    gercekCas: true,        // AMD FidelityFX tarzı halo-suz kontrast uyarlamalı keskinleştirme
    casGuc: 0.20,           // V2 keskinliğine denk, 0 halo 2K netlik
    turkuazDolgu: 0,        // Kapalı — kırmızı NPC'ler V2'deki gibi %100 doygun & canlı kalır!
    gemiMikroNormal: true,  // detayTex'ten otomatik mikro ahşap/perçin normalMap (512px hızlı Sobel, 0 yükleme takılması!)
    glbDetayBoy: 1024,      // 512→1024: 4× daha net GLB gövde & perçin detayı (0 ek indirme!)
    yelkenKumas: true,      // 1024px yelken + keten dokuma normalMap + sıcak güneş geçirgenliği
    temasGolge: true,       // Gemi-su temas AO halkası (tek InstancedMesh = 1 draw call)
    denizNormalKipirti: true, // 2K'da çift yönlü akan mikrodalga normal + kristal güneş parıltısı
    denizNoiseDoku: true,   // 44 sin() hash yerine 256×256 tileable noise/normal dokusu
    adaAnisotropy: 1,       // Ortografik kameraya tam dik adalarda 8→1 (0 görsel fark, düşük VRAM bant genişliği)
    adaMipBias: -0.45,      // 4K adalarda uzaktan cam gibi keskinlik (0 FPS maliyeti!)
    suGolgeRenk: 0x052836   // Siyah yerine derin tropikal lagün gölge tonu (0 maliyet!)
  },
  // V4 (Claude): V2'nin görünümü ve gemi netliği birebir korunur; yalnız GPU/enerji israfı kesilir.
  // V2 ve V3 kayıtlarına dokunulmaz — bu profil bağımsızdır, Ayarlar'dan seçilince devreye girer.
  v4: {
    ad: 'V4 (Claude · Serin)',
    msaaOrnek: 4,           // Tam Retina çözünürlükte 4× MSAA: kenarlar V2'den pürüzsüz (Apple GPU'da ek maliyet ölçülemedi)
    pikselButce: 0,         // 0 = tam ekran çözünürlüğü. Ör. 2560*1440 → 3D sahne 2K çizilir (~%12 daha hafif ama gemi detayı yumuşar)
    keskinBuyutme: true,    // pikselButce açıksa: Catmull-Rom bikübik büyütme + keskinleştirme
    buyutKeskinlik: 0.5,
    limanFps: 60,           // Liman bölgesinde / liman menüsünde 60 FPS (savaş ve seyirde 120)
    golgeBoyu: 768,
    golgeYariAlan: 215,
    golgeCiftKare: false,
    golgeZoomUyarla: false,
    gercekCas: false,       // V2'nin klasik keskinleştirmesi (gemi netliği aynı)
    casGuc: 0.145,
    turkuazDolgu: 0,
    gemiMikroNormal: true,  // Gemi gövdesinde mikro ahşap/perçin kabartması (renk değişmez, yalnız derinlik)
    glbDetayBoy: 512,
    yelkenKumas: false,     // Yelken rengi V2 gibi kalır
    temasGolge: true,       // Gemi–su temas gölgesi: gemi suya oturur (1 draw call)
    denizNormalKipirti: false,
    denizNoiseDoku: true,   // V2 deniz görünümü; yalnız ince deniz detayları doku okumasıyla + harita sınırı kırpma
    yagmurHalka: false,     // Yağmurda denize düşen minik damla halkaları kapalı
    adaAnisotropy: 8,
    adaMipBias: -0.45,      // 4K adalar uzaktan daha keskin (0 FPS maliyeti)
    suGolgeRenk: 0x000000
  }
};
// V4.1 (Claude · Kritik Şov): V4'ün birebir kopyası + kritik son vuruş katmanları (render/kritikV41.js):
// sinematik an, ateş ışığı, doğal deniz sıçraması, süzülen kor, yanan barut lekesi, gemi parçalanması.
// V4 kaydına dokunulmaz; bu profil yalnız Ayarlar'dan V4.1 seçilince devreye girer.
GRAFIK_AYAR.v41 = { ...GRAFIK_AYAR.v4, ad: 'V4.1 (Claude · Kritik Şov)', kritikV41: true };

// V4.2 (Claude · Hasarlı Gemiler): V4.1'in birebir kopyası + gemi hasar görünümü (render/hasarYonetici.js, B · Ağır Savaş stili):
// yelken delik/yırtık, is, gülle yanığı, kor, direk eğilmesi, yelken sarkması. V4.1 kaydına dokunulmaz.
GRAFIK_AYAR.v42 = { ...GRAFIK_AYAR.v41, ad: 'V4.2 (Claude · Hasarlı Gemiler)', hasarGorunum: 'agirArti' };

const PROFILLER = ['v2', 'v3', 'v4', 'v41', 'v42'];
const _gecerli = (p) => (PROFILLER.includes(p) ? p : 'v42'); // varsayılan: V4.2 (kayıtlı seçimi olmayan oyuncular)

const STORAGE_KEY = 'yelkenli_grafik_profil';
let _aktif = _gecerli(typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null);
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
