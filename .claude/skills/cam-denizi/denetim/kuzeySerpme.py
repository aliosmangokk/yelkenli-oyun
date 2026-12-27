#!/usr/bin/env python3
"""Tek resimdeki 3×2 küçük kayalık/buz sayfasını altı ayrı ada kaynağına böler (Kuzey serpmeleri).
Kullanım: python3 kuzeySerpme.py <kuzeyHazirla çıktısı ada_sN.webp> <Flow maskesi 16:9> <kaynak klasörü> <ad1,ad2,...,ad6; '-' atlar>"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
yol, myol, kay, adlar = sys.argv[1:5]
HEDEF = np.array([float(v) for v in os.environ.get('DENIZ', '27,67,87').split(',')])
a = Image.open(yol).convert('RGB'); W = a.width; H = round(W * 9 / 16); y0 = (W - H) // 2
a = np.asarray(a.crop((0, y0, W, y0 + H))).astype(np.float32)
m = np.asarray(Image.open(myol).convert('L').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
b = m > .5
ayir = lambda v, c, g: min(range(c - g, c + g), key=lambda i: (v[i], abs(i - c)))
yk = ayir(b.sum(1), H // 2, 140); ad = iter(adlar.split(','))
for s0, s1 in ((0, yk), (yk, H)):
    t = b[s0:s1].sum(0); xs = [0, ayir(t, W // 3, 160), ayir(t, 2 * W // 3, 160), W]
    for x0, x1 in zip(xs, xs[1:]):
        n = next(ad)
        if n == '-': continue
        r, k = a[s0:s1, x0:x1], np.clip((m[s0:s1, x0:x1] - .25) / .5, 0, 1); h, w = k.shape
        yy, xx = np.where(k > .5); ew, eh = np.ptp(xx) + 1, np.ptp(yy) + 1
        E = int(max(ew / .72, eh / .72)); E += E % 2; ox, oy = E // 2 - (xx.min() + ew // 2), E // 2 - (yy.min() + eh // 2)
        # hücre kenarına doğru su düz denize erir; kara hiç solmaz
        fx = np.minimum(np.arange(w), np.arange(w)[::-1]); fy = np.minimum(np.arange(h), np.arange(h)[::-1])
        f = np.clip(np.minimum(fx[None], fy[:, None]) / 90, 0, 1); f = f * f * (3 - 2 * f)
        f = np.maximum(f, np.asarray(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(6))) / 255.)[..., None]
        son = np.empty((E, E, 3), np.float32); son[:] = HEDEF; kk = np.zeros((E, E), np.float32)
        X0, Y0, X1, Y1 = max(0, ox), max(0, oy), min(E, ox + w), min(E, oy + h); dil = np.s_[Y0 - oy:Y1 - oy, X0 - ox:X1 - ox]
        son[Y0:Y1, X0:X1] = r[dil] * f[dil] + HEDEF * (1 - f[dil]); kk[Y0:Y1, X0:X1] = k[dil]
        Image.fromarray(np.clip(son + .5, 0, 255).astype('uint8')).save(f'{kay}/ada_{n}.webp', quality=93, method=5)
        Image.fromarray((kk * 255).astype('uint8')).resize((1024, 1024), Image.LANCZOS).save(f'{kay}/kara_{n}.png', optimize=True)
        print(n, E, 'kara', ew, eh)
