// Arka plan işçisi: 4K ada görselini indirir, çözer ve maskelerini üretir → oyun karesi hiç beklemez.
import { adaMaskeUret } from './adaMaske.js';

const tuval = (w, h) => new OffscreenCanvas(w, h);

// Sıkıştırılmış dosyalar RAM'de kalır (2 harita ≈ 14 MB): haritaya dönüşte ve ön yüklemede ağ beklenmez
const dosyalar = new Map(); // url → Promise<Blob>
function dosyaAl(url, priority = 'auto') {
  let p = dosyalar.get(url);
  if (!p) {
    p = fetch(url, { priority }).then(y => {
      if (!y.ok) throw new Error(`${y.status} ${url}`);
      return y.blob();
    });
    p.catch(() => dosyalar.delete(url));
    dosyalar.set(url, p);
  }
  return p;
}

onmessage = async ({ data: { id, url, karli, maxBoyut, onYukle } }) => {
  if (onYukle) { // sırayla ve düşük öncelikle: oyun paketlerinin hattını doldurmaz
    for (const u of onYukle) { try { await dosyaAl(u, 'low'); } catch {} }
    return;
  }
  try {
    let img = await createImageBitmap(await dosyaAl(url), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const limit = maxBoyut > 0 ? maxBoyut : 4096;
    if (img.width > limit || img.height > limit) {
      const olcek = limit / Math.max(img.width, img.height);
      const rw = Math.max(1, Math.round(img.width * olcek));
      const rh = Math.max(1, Math.round(img.height * olcek));
      const olcekli = await createImageBitmap(img, { resizeWidth: rw, resizeHeight: rh, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      img.close?.();
      img = olcekli;
    }
    const esik238 = String(url || '').includes('/unutulmuslar/') || String(url || '').includes('/atolye_haritalar/');
    const m = adaMaskeUret(img, karli, tuval, esik238);
    m.kucuk = m.kucuk.transferToImageBitmap();
    postMessage({ id, veri: { ...m, img } }, [img, m.kucuk, m.kiyi.buffer, m.kara.buffer, ...(m.ince ? [m.ince.kara.buffer] : [])]);
  } catch (e) {
    postMessage({ id, hata: String(e) });
  }
};
