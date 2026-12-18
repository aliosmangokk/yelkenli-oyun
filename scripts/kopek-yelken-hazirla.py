# Flow'dan inen 4K armayı C'nin yelkenine hazırlar: kırpar, armayı netleştirir, kumaşı koyultur, alt eteğe köz geçişi işler.
# Kullanım: python3 scripts/kopek-yelken-hazirla.py giris.jpg cikis.webp x0 x1 y0 y1
import sys, numpy as np
from PIL import Image, ImageFilter
src, out, *k = sys.argv[1:]; x0, x1, y0, y1 = map(float, k); N = 1024
im = Image.open(src).convert('RGB'); W = im.width
im = im.crop((int(x0*W), int(y0*W), int(x1*W), int(y1*W))).resize((N, N), Image.LANCZOS)
a = np.asarray(im).astype(float) / 255
lum = a @ [.3, .59, .11]; doy = a.max(2) - a.min(2)
# Arma maskesi: parlak ya da renkli bölgeler; siyah konturu da kapsasın diye hafif genişler
m = Image.fromarray((((lum > .30) | (doy > .20)) * 255).astype('uint8'))
m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))
m = np.asarray(m).astype(float)[..., None] / 255
arma = np.clip((a - .04) * 1.28, 0, 1); kumas = a * .72
# Köz eteği: düzensiz alev sınırı, tohum sabit
r = np.random.default_rng(7); x = np.linspace(0, 1, N); s = np.zeros(N)
for f in (3, 7, 13, 23, 41): s += np.sin(2*np.pi*(f*x + r.random())) / f**.65
s = (s - s.min()) / (s.max() - s.min())
y = np.linspace(0, 1, N)[:, None]
t = np.clip((y - (.74 + .13*s[None])) / .24, 0, 1)
kx = np.clip(1 - np.minimum(x, 1 - x) / .16, 0, 1)[None] ** 1.6 * np.clip((y - .25) / .7, 0, 1)
t = np.maximum(t, kx * .55)[..., None]
renk = np.array([.36, .03, .02])*(1 - t) + np.array([.95, .30, .05])*t
doku = .75 + lum[..., None] * 1.6
kumas = kumas*(1 - t**.8) + np.clip(renk*doku, 0, 1) * t**.8
s8 = (np.clip(kumas*(1 - m) + arma*m, 0, 1)*255).astype('uint8')
Image.fromarray(s8).filter(ImageFilter.UnsharpMask(2, 70, 2)).save(out, quality=90, method=6)
