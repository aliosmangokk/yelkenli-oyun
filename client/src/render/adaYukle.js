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

const isciyle = (url, karli) => new Promise((tamam, hata) => {
  if (!isci) { hata('işçi yok'); return; }
  bekleyen.set(++sayac, { tamam, hata });
  isci.postMessage({ id: sayac, url: new URL(url, location.href).href, karli });
});

async function anaPencerede(url, karli) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return { ...adaMaskeUret(img, karli, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), String(url || '').includes('/unutulmuslar/')), img };
}

export function adaYukle(url, karli) {
  let p = suren.get(url);
  if (!p) {
    p = hazirlikIzle('ada', isciyle(url, karli).catch(() => anaPencerede(url, karli)).finally(() => suren.delete(url)));
    suren.set(url, p);
  }
  return p;
}

// Diğer haritanın ada dosyalarını oyun sırasında arka planda indirir (yalnız işçi varsa)
export function adaOnYukle(urller) {
  isci?.postMessage({ onYukle: urller.map(u => new URL(u, location.href).href) });
}
