"""Su altı yamacını derine uzatır (Fırtına Kıyısı'nın imza adaları).
Kaynaktaki boyalı resif, kıyıdan dışarıya doğru esnetilir: desen tekrarı ve dikiş yok, kara ve kıyı köpüğü oynamaz.
Kullanım: yamacUzat.py <ada> <esneme> [klasör]   kullanılan: atol 2.1, resif 1.5, balikci 1.8
Girdi: ada_<ad>.webp + kara_<ad>.png   Çıktı: ada_<ad>_yamac.webp + kara_<ad>_yamac.png (tuval 5120)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter


def yumusat(a, sigma):   # halka üzerinde Gauss
    n = np.arange(-4 * sigma, 4 * sigma + 1); g = np.exp(-n * n / (2. * sigma * sigma)); g /= g.sum()
    return np.convolve(np.concatenate([a[-4 * sigma:], a, a[:4 * sigma]]), g, 'valid')
def oku(R, y, x):        # çift doğrusal
    y0 = np.clip(y.astype(int), 0, R.shape[0] - 2); x0 = np.clip(x.astype(int), 0, R.shape[1] - 2)
    v = (np.clip(y, 0, R.shape[0] - 1) - y0)[..., None].astype(np.float32); u = (np.clip(x, 0, R.shape[1] - 1) - x0)[..., None].astype(np.float32)
    return (R[y0, x0] * (1 - u) + R[y0, x0 + 1] * u) * (1 - v) + (R[y0 + 1, x0] * (1 - u) + R[y0 + 1, x0 + 1] * u) * v

ad, esneme = sys.argv[1], float(sys.argv[2])
D = sys.argv[3] if len(sys.argv) > 3 else '.claude/skills/cam-denizi/kaynak/karayip'
KN, T = 4096, 5120                      # kaynak ve çıktı tuvali
KX, KY = (T - KN) // 2, 260             # kaynağın çıktıdaki yeri: boşluk çoğunlukla altta (ön yamaç)
R = np.asarray(Image.open(f'{D}/ada_{ad}.webp').convert('RGB'), np.float32)
K = np.asarray(Image.open(f'{D}/kara_{ad}.png').convert('L').resize((1024, 1024), Image.NEAREST)) > 127

yy, xx = np.nonzero(K)
cx, cy = (xx.min() + xx.max()) * 2., (yy.min() + yy.max()) * 2.   # kaynak pikseli
A = 720
aci = ((np.degrees(np.arctan2(yy * 4 - cy, xx * 4 - cx)) + 360) % 360 / 360 * A).astype(int) % A
r0 = np.zeros(A); np.maximum.at(r0, aci, np.hypot(xx * 4 - cx, yy * 4 - cy))
r0 = yumusat(np.max([np.roll(r0, k) for k in range(-20, 21)], 0), 16)
der = np.arange(A) / A * 2 * np.pi
on = np.clip((np.sin(der) - .08) / .72, 0, 1); on = on * on * (3 - 2 * on)   # yalnız bize bakan ön yüz; yanlar ve arka 0
rs = np.random.default_rng(sum(map(ord, ad)))
g = yumusat(rs.standard_normal(A), 13); g /= np.abs(g).max()
s = 1 + (esneme - 1) * on * (1 + .38 * g)      # her parmak farklı boyda uzar

Y, X = np.mgrid[0:T, 0:T].astype(np.float32)
X -= KX; Y -= KY
dx, dy = X - cx, Y - cy
r = np.hypot(dx, dy) + 1e-3
t = (np.arctan2(dy, dx) + 2 * np.pi) % (2 * np.pi) / (2 * np.pi) * A
al = lambda a: np.interp(t, np.arange(A + 1), np.append(a, a[0])).astype(np.float32)
R0, SS = al(r0), al(s)
q = np.maximum(r - R0, 0); L = 170.
f = q / SS + (1 - 1 / SS) * L * (1 - np.exp(-q / L))   # kıyının dibinde esneme yok
o = np.where(r > R0, (R0 + f) / r, 1)
def bulut(adim):          # yumuşak rastgele alan, -1..1
    n = T // adim + 2
    a = np.asarray(Image.fromarray(rs.uniform(-1, 1, (n, n)).astype(np.float32)).resize((T, T), Image.BICUBIC))
    return a
kiv = np.clip(q / 420, 0, 1) * np.clip(SS - 1, 0, 1)   # dışa doğru artan kıvrım: parmaklar ışın gibi düz inmez
sx = cx + dx * o + kiv * (bulut(620) * 120 + bulut(210) * 46 + bulut(70) * 13)
sy = cy + dy * o + kiv * (bulut(620) * 90 + bulut(210) * 40 + bulut(70) * 13)

# Açık denizin tonu dört köşeden (pisir.js ile aynı hesap): resim, çıktının kendi zeminine taşınır
kose = [R[y:y + 160, x:x + 160].reshape(-1, 3).mean(0) for y, x in ((16, 16), (16, KN - 176), (KN - 176, 16), (KN - 176, KN - 176))]
def zemin(u, v):
    u, v = np.clip(u, 0, 1)[..., None], np.clip(v, 0, 1)[..., None]
    return (kose[0] * (1 - u) + kose[1] * u) * (1 - v) + (kose[2] * (1 - u) + kose[3] * u) * v
kenar = np.minimum.reduce([sx, sy, KN - 1 - sx, KN - 1 - sy])
w = np.clip(kenar / 420, 0, 1); w = (w * w * (3 - 2 * w))[..., None]
c = oku(R, sy, sx)
c = zemin((X + KX) / T, (Y + KY) / T) + (c - zemin(sx / KN, sy / KN)) * w
# Derine indikçe yumuşar; esneyen yüzey parıltıları silinir (dipte parıltı olmaz)
res = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
b1, b2 = (np.asarray(res.filter(ImageFilter.GaussianBlur(n)), np.float32) for n in (7, 34))
dip = (np.clip((q - 60) / 520, 0, 1) * np.clip((SS - 1) * 2, 0, 1))[..., None]
c = c + (np.minimum(c, b2 + 7) - c) * np.clip(dip * 3, 0, 1)
c = c + (b1 - c) * dip * .6
bat = np.clip((q - 300) / 1100, 0, 1) * np.clip((SS - 1) * 2, 0, 1); bat = (bat * bat * (3 - 2 * bat))[..., None]
c = c + (zemin((X + KX) / T, (Y + KY) / T) - c) * bat * .85   # ışık uca doğru söner: yamaç derine batar
Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(f'{D}/ada_{ad}_yamac.webp', quality=95)
k = K[np.clip(sy / 4, 0, 1023).astype(int), np.clip(sx / 4, 0, 1023).astype(int)] * (kenar > 0)
Image.fromarray((k * 255).astype(np.uint8)).resize((1024, 1024), Image.NEAREST).save(f'{D}/kara_{ad}_yamac.png')
print(ad, 'kara', int(K.sum()), 'esneme', s.min().round(2), s.max().round(2))
