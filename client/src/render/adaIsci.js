// Arka plan işçisi: 4K ada görselini indirir, çözer ve maskelerini üretir → oyun karesi hiç beklemez.
import { adaMaskeUret } from './adaMaske.js';

const tuval = (w, h) => new OffscreenCanvas(w, h);

onmessage = async ({ data: { id, url, karli } }) => {
  try {
    const yanit = await fetch(url);
    if (!yanit.ok) throw new Error(`${yanit.status} ${url}`);
    const img = await createImageBitmap(await yanit.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const m = adaMaskeUret(img, karli, tuval);
    m.kucuk = m.kucuk.transferToImageBitmap();
    postMessage({ id, veri: { ...m, img } }, [img, m.kucuk, m.kiyi.buffer, m.kara.buffer]);
  } catch (e) {
    postMessage({ id, hata: String(e) });
  }
};
