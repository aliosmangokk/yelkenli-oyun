// Ada görselinden sığlık maskesi, kuru kara ızgarası ve mini harita küçük resmi üretir.
// Hem arka plan işçisi (adaIsci.js, OffscreenCanvas) hem yedek ana iş parçacığı yolu aynı fonksiyonu kullanır.
export const MPAY = 0.60; // Kilitlenen tropikal sığlık payı
const BLUR_PX = 6; // Kilitlenen keskin-yumuşak kıyı sığlık bulanıklığı (256px maskede)
const KUCUK_EN = 640;

// R: geniş raf, G: orta kum, B: keskin kıyı (256px Gaussian blur) + piksel-doğru 240px kuru kara ızgarası.
export function adaMaskeUret(img, karli, tuval, esik238 = false) {
  const W = 256;
  const oran = img.height / img.width;
  const iw = W / (1 + 2 * MPAY);
  const ih = iw * oran;
  const p = iw * MPAY;
  const H = Math.max(2, Math.round(ih + 2 * p));

  const bulanikCiz = px => {
    const g = tuval(W, H).getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.filter = `blur(${px}px)`;
    g.drawImage(img, p, p, iw, ih);
    return g.getImageData(0, 0, W, H).data;
  };
  const [genis, orta, keskin] = [BLUR_PX, Math.max(3, Math.round(BLUR_PX * 0.45)), 2.5].map(bulanikCiz);
  const kiyi = new Uint8Array(W * H * 4);
  for (let i = 0; i < kiyi.length; i += 4) {
    kiyi[i] = genis[i + 3];
    kiyi[i + 1] = orta[i + 3];
    kiyi[i + 2] = keskin[i + 3];
    kiyi[i + 3] = 255;
  }

  // shared/adaMaskeleri.js ile birebir kuru-kara kuralı: dış şeffaf su yüzülebilir, kara kesin katı!
  const karaUret = (kw, kh) => {
    const kg = tuval(kw, kh).getContext('2d');
    kg.imageSmoothingQuality = 'high';
    kg.drawImage(img, 0, 0, kw, kh);
    const d = kg.getImageData(0, 0, kw, kh).data;
    const kara = new Uint8Array(kw * kh);
    for (let i = 0; i < kara.length; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
      if (esik238) {
        const acikSu = (b > r + 10 && g > r + 6 && a < 248);
        kara[i] = (a >= 238 && !acikSu) ? 1 : 0;
      } else {
        const acikSu = karli
          ? (b > r + 24 && g > r + 18 && a < 245)
          : (b > r + 14 && g > r + 10 && a < 245);
        kara[i] = (a > 120 && !acikSu) ? 1 : 0;
      }
    }
    return kara;
  };
  const kw = 240, kh = Math.max(2, Math.round(kw * oran));
  const kara = karaUret(kw, kh);
  // Kıyı dalgası için ince ızgara (yalnız Santorini'nin geniş adaları): 240 sütun orada 2 metrelik karelere düşüyor. Çarpışma yine 240'tan okunur.
  const inceKw = esik238 && img.width >= 4096 ? img.width >> 3 : 0;
  const ince = inceKw ? { w: inceKw, h: Math.round(inceKw * oran) } : null;
  if (ince) ince.kara = karaUret(ince.w, ince.h);

  const kucuk = tuval(KUCUK_EN, Math.round(KUCUK_EN * oran));
  const sg = kucuk.getContext('2d');
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(img, 0, 0, kucuk.width, kucuk.height);
  return { kiyi, W, H, kara, kw, kh, ince, kucuk };
}
