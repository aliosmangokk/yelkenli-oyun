import * as THREE from 'three';
import { adaMaskeUret } from './adaMaske.js';
import { hazirlikIzle } from '../hazirlik.js';

// Ada görseli + maskeleri + mini harita küçük resmi: arka plan işçisinde hazırlanır.
// Dünya ve mini harita aynı anda istediğinde iş tek sefer yapılır. İşçi desteklenmiyorsa eski ana iş parçacığı yolu çalışır.
const bekleyen = new Map(); // istek id → { tamam, hata }
const suren = new Map(); // url → Promise
let isci = null, sayac = 0;
if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined') {
  try {
    isci = new Worker(new URL('./adaIsci.js', import.meta.url), { type: 'module' });
    isci.onmessage = ({ data }) => {
      const b = bekleyen.get(data.id);
      bekleyen.delete(data.id);
      if (data.hata) b?.hata(data.hata); else b?.tamam(data.veri);
    };
    isci.onerror = () => { isci = null; bekleyen.forEach(b => b.hata('ada işçisi açılamadı')); bekleyen.clear(); };
  } catch { isci = null; }
}

const isciyle = is => new Promise((tamam, hata) => {
  if (!isci) { hata('işçi yok'); return; }
  bekleyen.set(++sayac, { tamam, hata });
  isci.postMessage({ id: sayac, ...is });
});

// ---- Ada dokusu (resim, maske, sis, köprü, bina) ----
// İşçide çözülür, ekran kartına kare başına bir tane yüklenir: ada ilk kez görününce oyun donmaz.
// Renk, saydamlık ve yön THREE.TextureLoader ile bayt bayt aynıdır.
let cizici = null;
export function adaCiziciAyarla(R) { cizici = R; }
const dokuSirasi = [];
let dokuRaf = 0;
function dokuSirasiIsle() {
  const { t, gecerli, tamam } = dokuSirasi.shift();
  dokuRaf = dokuSirasi.length ? requestAnimationFrame(dokuSirasiIsle) : 0;
  if (!gecerli()) { t.onUpdate?.(); tamam(null); return; } // harita değişti: çözülmüş resmi bırak
  cizici?.initTexture(t);
  tamam(t);
}

export const adaDosyasi = url => fetch(url).then(y => {
  if (!y.ok) throw new Error(`${y.status} ${url}`);
  return y.blob();
});

// dosya: Blob. ayar(doku) yüklemeden önce çağrılır. gecerli() false dönerse yüklenmez, sonuç null olur
export async function adaDokusu(dosya, ayar, { cevir = true, gecerli = () => true } = {}) {
  let t;
  try {
    const img = await isciyle({ dosya, cevir });
    t = new THREE.Texture(img);
    t.flipY = false; // işçide çevrildi
    t.onUpdate = () => { img.close(); t.onUpdate = null; }; // ekran kartına geçince RAM kopyasını bırak
    t.needsUpdate = true;
  } catch { // işçi yoksa eski yol: tarayıcı ilk çizimde çözer
    const adres = URL.createObjectURL(dosya);
    try { t = await new THREE.TextureLoader().loadAsync(adres); } finally { URL.revokeObjectURL(adres); }
    t.flipY = cevir;
  }
  ayar?.(t);
  return new Promise(tamam => {
    dokuSirasi.push({ t, gecerli, tamam });
    if (!dokuRaf) dokuRaf = requestAnimationFrame(dokuSirasiIsle);
  });
}

async function anaPencerede(url, karli, maxBoyut) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const limit = maxBoyut > 0 ? maxBoyut : 4096;
  let kaynak = img;
  if (img.naturalWidth > limit || img.naturalHeight > limit) {
    const olcek = limit / Math.max(img.naturalWidth, img.naturalHeight);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * olcek));
    c.height = Math.max(1, Math.round(img.naturalHeight * olcek));
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    kaynak = c;
  }
  const esik238 = String(url || '').includes('/unutulmuslar/') || String(url || '').includes('/atolye_haritalar/');
  return { ...adaMaskeUret(kaynak, karli, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), esik238), img: kaynak };
}

const cihazDusuk = typeof navigator !== 'undefined' && (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.deviceMemory && navigator.deviceMemory <= 4));
let aktifMaxBoyut = cihazDusuk ? 2048 : 5120; // 5120: geniş Santorini limanı, metre başına keskinlik öteki adalarla aynı kalsın

export function adaMaxBoyutAyarla(gpuMax) {
  if (gpuMax > 0) aktifMaxBoyut = Math.min(gpuMax, cihazDusuk ? 2048 : 5120);
}

const kucukCache = new Map(); // url → küçük önizleme (mini-harita 4K görseli tekrar çözmesin ve ImageBitmap sızdırmasın)
function kucukKaydet(url, kucuk) {
  if (!kucuk) return;
  if (kucukCache.has(url)) {
    const mevcut = kucukCache.get(url);
    if (mevcut && mevcut !== kucuk) kucuk?.close?.();
    return;
  }
  if (kucukCache.size >= 64) { // en kalabalık harita 39 ada: açık haritanın resmi asla kapatılmaz
    const eskiAnahtar = kucukCache.keys().next().value;
    const eski = kucukCache.get(eskiAnahtar);
    kucukCache.delete(eskiAnahtar);
    if (eski?.close) setTimeout(() => { try { eski.close(); } catch {} }, 2500);
  }
  kucukCache.set(url, kucuk);
}

export function adaYukle(url, karli, maxBoyut = aktifMaxBoyut) {
  let p = suren.get(url);
  if (!p) {
    p = hazirlikIzle('ada', isciyle({ url: new URL(url, location.href).href, karli, maxBoyut }).catch(() => anaPencerede(url, karli, maxBoyut)).then(M => {
      if (M?.kucuk) kucukKaydet(url, M.kucuk);
      return M;
    }).finally(() => suren.delete(url)));
    suren.set(url, p);
  }
  return p;
}

// Mini-harita için hafif küçük resim okuyucu: önbellekte varsa 0 decode, yükleniyorsa bekle, yoksa 512px çözüp ham ImageBitmap'i anında kapat!
export function adaKucukAl(url, karli) {
  if (kucukCache.has(url)) { // kullanılan sona geçer, en eski haritanınki silinir
    const k = kucukCache.get(url); kucukCache.delete(url); kucukCache.set(url, k);
    return Promise.resolve(k);
  }
  if (suren.has(url)) return suren.get(url).then(M => M?.kucuk || null);
  return isciyle({ url: new URL(url, location.href).href, karli, maxBoyut: 512, sadeceKucuk: true }).catch(() => anaPencerede(url, karli, 512)).then(M => {
    M?.img?.close?.();
    if (M?.kucuk) kucukKaydet(url, M.kucuk);
    return kucukCache.get(url) || M?.kucuk || null;
  });
}

// Diğer haritanın ada dosyalarını oyun sırasında arka planda indirir (yalnız işçi varsa)
export function adaOnYukle(urller) {
  isci?.postMessage({ onYukle: urller.map(u => new URL(u, location.href).href) });
}
