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

const isciyle = (url, karli, maxBoyut) => new Promise((tamam, hata) => {
  if (!isci) { hata('işçi yok'); return; }
  bekleyen.set(++sayac, { tamam, hata });
  isci.postMessage({ id: sayac, url: new URL(url, location.href).href, karli, maxBoyut });
});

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
  if (kucukCache.size >= 64) { // en kalabalık harita 39 ada: açık haritanın resmi asla kapatılmaz
    // close() çağrılmaz: resmi mini harita hâlâ çiziyor olabilir; kullanan kalmayınca bellek kendiliğinden boşalır
    kucukCache.delete(kucukCache.keys().next().value);
  }
  kucukCache.set(url, kucuk);
}

export function adaYukle(url, karli, maxBoyut = aktifMaxBoyut) {
  let p = suren.get(url);
  if (!p) {
    p = hazirlikIzle('ada', isciyle(url, karli, maxBoyut).catch(() => anaPencerede(url, karli, maxBoyut)).then(M => {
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
  return isciyle(url, karli, 512).catch(() => anaPencerede(url, karli, 512)).then(M => {
    M?.img?.close?.();
    if (M?.kucuk) kucukKaydet(url, M.kucuk);
    return M?.kucuk || null;
  });
}

// Diğer haritanın ada dosyalarını oyun sırasında arka planda indirir (yalnız işçi varsa)
export function adaOnYukle(urller) {
  isci?.postMessage({ onYukle: urller.map(u => new URL(u, location.href).href) });
}
