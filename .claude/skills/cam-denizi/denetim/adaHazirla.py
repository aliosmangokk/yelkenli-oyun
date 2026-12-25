#!/usr/bin/env python3
"""Flow'un üç resminden (temiz + sisli + maske) pişiricinin kaynaklarını çıkarır (Çin haritası).
Kullanım: python3 adaHazirla.py <ham klasörü> <kaynak klasörü> <ad> [R G B]
Girdi:  <ham>/<ad>.jpg (4K temiz), <ad>_sis.jpg (aynı ada sisli), <ad>_kara.jpg (beyaz = su üstündeki kara)
Çıktı:  ada_<ad>.webp (denizi düzlenmiş), kara_<ad>.png (yumuşak kenarlı kara), sis_<ad>.png (sisin yeri ve gücü)
Kara maskeden geldiği için gri kaya suya, sığlık karaya karışmaz (renk kuralının iki hatası)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
np.seterr(all='ignore')
ham, kay, ad = sys.argv[1:4]
hedef = np.array([float(v) for v in sys.argv[4:7]] or [42., 91., 83.])
K = 1024
im = Image.open(f'{ham}/{ad}.jpg').convert('RGB'); W, H = im.size
bul = lambda d, r: d.filter(ImageFilter.GaussianBlur(r))
kucuk = lambda d: np.asarray(d.resize((K, K), Image.LANCZOS)).astype(np.float32)
buyut = lambda d: np.asarray(Image.fromarray(d.astype(np.float32)).resize((W, H), Image.BICUBIC))

# 1) kara: maske resmi temiz resme oturuyor mu? (kenar benzerliği, ±6 px arama)
mk = Image.open(f'{ham}/{ad}_kara.jpg').convert('L')
kara = np.clip((kucuk(mk) - 64) / 128, 0, 1)
t = kucuk(im)
def kenar(a): g = np.gradient(a); return np.hypot(*g)
def kayma(a, b, R=6):
    a, b = a - a.mean(), b - b.mean(); s = slice(R + 40, K - R - 40)
    return max((float((a[s, s] * b[R + 40 + dy:K - R - 40 + dy, R + 40 + dx:K - R - 40 + dx]).sum()), dx, dy) for dy in range(-R, R + 1) for dx in range(-R, R + 1))[1:]
su_ = t[..., 1] - t[..., 0]                       # yeşimde büyük, taş ve ağaçta küçük
k1 = kayma(kenar(np.asarray(bul(Image.fromarray(np.clip(su_ * 3 + 60, 0, 255).astype('uint8')), 1)).astype(np.float32)), kenar(kara))
if max(map(abs, k1)) > 1: kara = np.roll(kara, (-k1[1], -k1[0]), (0, 1))
Image.fromarray((kara * 255).astype('uint8')).save(f'{kay}/kara_{ad}.png', optimize=True)

# 2) deniz düzleme: yalnız derin suya oturtulan yumuşak yüzey hedef tona taşınır
su = kara < .5
uzak = np.asarray(Image.fromarray((su * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.BoxBlur(40))) > 253
yy, xx = np.mgrid[0:K, 0:K] / (K - 1.) * 2 - 1
taban = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1)
lg = np.log(np.maximum(kucuk(bul(im, 4)), 2)); B = taban(xx[uzak], yy[uzak]); kat = []
for c in range(3):
    v = lg[..., c][uzak]; w = np.ones(len(v), bool)
    for _ in range(4):
        p = np.linalg.lstsq(B[w], v[w], rcond=None)[0]; f = v - B @ p; w = np.abs(f) < 1.4 * f[w].std() + 1e-6
    kat.append(p)
kaz = np.stack([np.log(hedef[c]) - taban(xx, yy) @ kat[c] for c in range(3)], -1)
assert np.isfinite(kaz).all(), 'deniz yüzeyi oturtulamadı'
ag = 1 - np.asarray(bul(Image.fromarray((kara * 255).astype('uint8')).resize((W, H), Image.BICUBIC), 2)).astype(np.float32) / 255
a = np.asarray(im).astype(np.float32); out = a.copy()
zemin = buyut(np.exp(taban(xx, yy) @ np.mean(kat, 0)))
o = np.clip((a.mean(2) / zemin - 1.35) / .9, 0, 1); parlak = o * o * (3 - 2 * o)   # köpük, kum: renk kaymaz
ort = buyut(kaz.mean(-1))
for c in range(3): out[..., c] = a[..., c] * np.exp((buyut(kaz[..., c]) * (1 - parlak) + ort * parlak * .4) * ag)
Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8')).save(f'{kay}/ada_{ad}.webp', quality=93, method=5)

# 3) sis: sisli - temiz farkı. Resmin tümüne binen hafif pus (açık denizde) çıkarılır
s = kucuk(Image.open(f'{ham}/{ad}_sis.jpg').convert('RGB'))
k2 = kayma(kenar(t.mean(2)), kenar(s.mean(2)))
if max(k2, key=abs): s = np.roll(s, (-k2[1], -k2[0]), (0, 1))
M = np.array([214., 219., 214.])
al = np.clip(((s - t) / np.maximum(M - t, 25)).mean(2), 0, 1)
pus = np.percentile(al[uzak], 35)
al = np.clip((al - np.where(su, pus + .03, .03)) / .97, 0, 1)
al = np.asarray(bul(Image.fromarray((al * 255).astype('uint8')), 1.6)).astype(np.float32) / 255
kn = np.minimum(np.minimum(xx + 1, 1 - xx), np.minimum(yy + 1, 1 - yy)) * K / 2
al *= np.clip(kn / 90, 0, 1)
Image.fromarray((al * 255).astype('uint8')).save(f'{kay}/sis_{ad}.png', optimize=True)

# 4) keskinlik: yalnız kara üstünde, 2048 ortak boyda (denetle.py ile aynı ölçü)
g = np.asarray(im.convert('L').resize((2048, 2048), Image.LANCZOS)).astype(float)
lap = np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:])
kk = np.asarray(Image.fromarray(((kara > .5) * 255).astype('uint8')).resize((2048, 2048)))[1:-1, 1:-1] > 127
kd = np.concatenate([out[:90].reshape(-1, 3), out[-90:].reshape(-1, 3)]).mean(0)
print(f'{ad}: {W}px · maske kayması {k1} · sis kayması {k2} · keskinlik {lap[kk].mean():.1f} · kara %{kara.mean()*100:.0f} · sis kara {al[~su].mean():.3f} deniz {al[su].mean():.3f} · kenar denizi {kd.astype(int)}')
# göz denetimi: düzlenmiş ada, kara sınırı, sis
v = np.asarray(Image.open(f'{kay}/ada_{ad}.webp').resize((K, K), Image.LANCZOS)).copy(); q = v.copy()
e = np.abs(np.gradient((kara > .5).astype(float))[0]) + np.abs(np.gradient((kara > .5).astype(float))[1]) > 0; q[e] = (255, 40, 40)
sv = np.clip(v * (1 - np.clip(al * 1.7, 0, .9)[..., None]) + M * np.clip(al * 1.7, 0, .9)[..., None], 0, 255).astype('uint8')
Image.fromarray(np.concatenate([v, q, sv], 1)).resize((1920, 640), Image.LANCZOS).save(f'{ham}/bak_{ad}.jpg', quality=90)
