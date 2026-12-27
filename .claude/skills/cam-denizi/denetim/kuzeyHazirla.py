#!/usr/bin/env python3
"""Kuzey haritasının Flow resimlerini pişiriciye hazırlar: kareye tamamlar, denizi tek tona düzler, kara maskesini yazar.
Kullanım: python3 kuzeyHazirla.py <ada.jpg> <maske.webp> <kaynak klasörü> <ad> [en px]
Maske Flow'dan gelir (beyaz = su üstündeki her şey). 21:9 resmin maskesi 16:9'a tamamlanmış kopyadan alınır; ortalanınca aynı yere düşer.
Kar ve buz renkten ayrılamadığı için kara hiçbir yerde renkten bulunmaz."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
np.seterr(all='ignore')
yol, myol, kay, ad = sys.argv[1:5]
EN = int(sys.argv[5]) if len(sys.argv) > 5 else 4096
HEDEF = np.array([float(v) for v in os.environ.get('DENIZ', '27,67,87').split(',')])   # Kuzey'in açık denizi (camDenizi.js KUZEY_HAVA deniz tonunun ortası)
K = 1024
bul = lambda d, r: d.filter(ImageFilter.GaussianBlur(r))
img = Image.open(yol).convert('RGB'); EN = min(EN, img.width); H = round(EN * img.height / img.width)
im = img.resize((EN, H), Image.LANCZOS) if EN != img.width else img
y0 = (EN - H) // 2; g0, g1 = round(y0 / EN * K), round((y0 + H) / EN * K)

# 1) kara maskesi, 1024 kare ızgara
m = Image.open(myol).convert('L'); mh = round(EN * m.height / m.width)
kare = Image.new('L', (EN, EN)); kare.paste(m.resize((EN, mh), Image.BICUBIC), (0, (EN - mh) // 2))
kara = np.asarray(kare.resize((K, K), Image.LANCZOS)).astype(np.float32) / 255
kara = np.clip((kara - .25) / .5, 0, 1)
def parcalar(m):
    et = np.zeros(m.shape, np.int32); boy = [0]
    for a, b in zip(*np.where(m)):
        if et[a, b]: continue
        k = len(boy); et[a, b] = k; q = deque([(a, b)]); n = 0
        while q:
            y, x = q.popleft(); n += 1
            for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                if 0 <= yy < K and 0 <= xx < K and m[yy, xx] and not et[yy, xx]: et[yy, xx] = k; q.append((yy, xx))
        boy.append(n)
    return et, np.array(boy)
et, boy = parcalar(kara > .3); kara[(et > 0) & (boy[et] < 45)] = 0        # köpük beneği
et, boy = parcalar(kara <= .5); kara[(et > 0) & (boy[et] < 500)] = 1      # karanın içindeki delik
Image.fromarray((kara * 255).astype('uint8')).save(f'{kay}/kara_{ad}.png', optimize=True)

# 2) deniz: karadan uzak suya yumuşak yüzey oturtulur, tamamı hedef tona taşınır (dalga dokusu ve sığlık kalır)
kk = kara[g0:g1]; h = g1 - g0
t = np.asarray(bul(im, EN / 1024).resize((K, h), Image.LANCZOS)).astype(np.float32)
su = Image.fromarray(((kk < .3) * 255).astype('uint8'))
yy, xx = np.mgrid[0:h, 0:K]; xx = xx / (K - 1.) * 2 - 1; yy = yy / (h - 1.) * 2 - 1
for r in (46, 34, 24):
    uzak = np.asarray(su.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.BoxBlur(r))) > 253
    if uzak.mean() > .12: break
taban = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, x * y, y * y, y ** 3], -1)
lg = np.log(np.maximum(t, 2)); B = taban(xx[uzak], yy[uzak]); T = taban(xx, yy); kat = []
for c in range(3):
    v = lg[..., c][uzak]; w = np.ones(len(v), bool)
    for _ in range(5):
        p = np.linalg.lstsq(B[w], v[w], rcond=None)[0]; f = v - B @ p; w = np.abs(f) < 1.5 * f[w].std() + 1e-6
    kat.append(p)
yuz = np.stack([T @ p for p in kat], -1); kaz = np.log(HEDEF) - yuz
assert np.isfinite(kaz).all(), 'deniz yüzeyi oturtulamadı'
buyut = lambda d: np.asarray(Image.fromarray(d.astype(np.float32)).resize((EN, H), Image.BICUBIC))
ag = 1 - buyut(np.asarray(bul(Image.fromarray((kk * 255).astype('uint8')), .8)).astype(np.float32) / 255)
a = np.asarray(im).astype(np.float32); out = np.empty_like(a)
o = np.clip((a.mean(2) / buyut(np.exp(yuz.mean(-1))) - 1.35) / .9, 0, 1); parlak = o * o * (3 - 2 * o)  # köpük, yüzen buz: renk kaymaz
ort = buyut(kaz.mean(-1))
for c in range(3): out[..., c] = a[..., c] * np.exp((buyut(kaz[..., c]) * (1 - parlak) + ort * parlak * .35) * ag)

# 3) kareye tamamla: resmin üst ve alt kenarı düz denize erir
son = np.empty((EN, EN, 3), np.float32); son[:] = HEDEF
if H < EN:
    f = np.minimum(np.arange(H), np.arange(H)[::-1]) / (EN * .035); f = np.clip(f, 0, 1); f = (f * f * (3 - 2 * f))[:, None, None]
    karaB = (1 - ag)[..., None]; f = np.maximum(f, karaB)
    out = out * f + HEDEF * (1 - f)
son[y0:y0 + H] = out
Image.fromarray(np.clip(son + .5, 0, 255).astype('uint8')).save(f'{kay}/ada_{ad}.webp', quality=92, method=5)
s = np.asarray(Image.open(f'{kay}/ada_{ad}.webp').resize((K, K), Image.LANCZOS)).astype(float)
ds = np.zeros((K, K), bool); ds[g0:g1] = uzak
xs = np.where(kara.max(0) > .5)[0]
print(f'{ad}: {EN}×{EN} · kara eni %{(xs[-1] - xs[0]) / K * 100:.0f} · deniz {s[ds].mean(0).astype(int)} ±{s[ds].std(0).astype(int)} · üst {s[ds & (np.arange(K)[:, None] < g0 + h // 6)].mean(0).astype(int)} alt {s[ds & (np.arange(K)[:, None] > g1 - h // 6)].mean(0).astype(int)}')
