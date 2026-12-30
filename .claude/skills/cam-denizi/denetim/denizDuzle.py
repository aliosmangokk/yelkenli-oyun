#!/usr/bin/env python3
"""Ada resmindeki açık denizin ton geçişini düzler (üst açık / alt koyu), kara piksellerine dokunmaz.
Kullanım: python3 denizDuzle.py girdi.jpg cikti.webp [R G B]   (varsayılan hedef deniz 20 62 74)
Yöntem: derin suya ikinci derece yumuşak yüzey oturtulur, su o yüzeye bölünüp hedef tona taşınır; dalga dokusu ve sığlık kalır."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

girdi, cikti = sys.argv[1:3]
np.seterr(all='ignore')   # macOS numpy matmul'da yersiz uyarı basıyor; sonuç aşağıda denetlenir
hedef = np.array([float(v) for v in sys.argv[3:6]] or [20., 62., 74.])
im = Image.open(girdi).convert('RGB'); W, H = im.size
K = 1024
k = np.asarray(im.resize((K, K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))).astype(float)
su = (k[..., 2] - k[..., 0] > 6) & (k[..., 1] - k[..., 0] > 4)
if os.environ.get('KARA'): su = np.asarray(Image.open(os.environ['KARA']).convert('L').resize((K, K), Image.BILINEAR)) < 128  # hazır kara maskesi (aynı kadraj)
# küçük kara lekeleri / delikler kapanır, kıyı 1-2 px yumuşar
m = Image.fromarray((su * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
uzak = np.asarray(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.BoxBlur(45))) > 253   # karadan uzak su

yy, xx = np.mgrid[0:K, 0:K] / (K - 1.) * 2 - 1
def taban(x, y): return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], -1)
B = taban(xx[uzak], yy[uzak]); log = np.log(np.maximum(k, 2))
kat = []
for c in range(3):
    v = log[..., c][uzak]; w = np.ones(len(v), bool)
    for _ in range(4):                       # sığlık ve parıltı aykırı kalır, dışlanır
        p = np.linalg.lstsq(B[w], v[w], rcond=None)[0]; f = v - B @ p; w = np.abs(f) < 1.5 * f[w].std() + 1e-6
    kat.append(p)
kazanc = np.stack([np.log(hedef[c]) - taban(xx, yy) @ kat[c] for c in range(3)], -1)
assert np.isfinite(kazanc).all(), 'deniz yüzeyi oturtulamadı'

ag = np.asarray(m.resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
a = np.asarray(im).astype(np.float32); out = np.empty_like(a)
buyut = lambda d: np.asarray(Image.fromarray(d.astype(np.float32)).resize((W, H), Image.BICUBIC))
# köpük, tuz ve ıslak parlak taş (taban suyundan çok parlak) renk kaymasın: üç kanala aynı kazanç
zemin = buyut(np.exp(taban(xx, yy) @ np.mean(kat, 0)))
oran = np.clip((a.mean(2) / zemin - 1.5) / .9, 0, 1); parlak = oran * oran * (3 - 2 * oran)
ort = buyut(kazanc.mean(-1))
for c in range(3):
    out[..., c] = a[..., c] * np.exp((buyut(kazanc[..., c]) * (1 - parlak) + ort * parlak) * ag)
# koyu suda kızıl kanalın büyütülmüş gürültüsü (mor leke) suyun kendi oranına çekilir
tavan = np.maximum(out[..., 1] * .5 + 2, 0)
out[..., 0] = np.where(out[..., 0] > tavan, out[..., 0] + (tavan - out[..., 0]) * ag * (1 - parlak), out[..., 0])
Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8')).save(cikti, quality=93, method=5)
s = 160
for ad, d in dict(once=a, sonra=out).items():
    print(ad, {n: tuple(int(v) for v in b.mean((0, 1))) for n, b in dict(ust=d[:s], alt=d[-s:], sol=d[:, :s], sag=d[:, -s:]).items()})
