#!/usr/bin/env python3
"""Filo adasının kara maskesi: dört seviye resminin hepsinde kara olan her yer (dolu ada).
Kullanım: python3 filoKara.py <s1..s4.jpg klasörü> <kaynak klasörü> [denetim.jpg]
Yazar: <klasör>/kara.png (resim kadrajı, denizDuzle KARA için) ve <kaynak>/kara_filo.png (kare, pişirici için).
Elle düzeltme: <kaynak>/filo_elle.json {"kaya": [çokgen...], "su": [çokgen...]} · 1584 px genişlikteki resme göre."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, KAYNAK = sys.argv[1:3]; OL = 1584
def oku(n):
    i = Image.open(f'{D}/s{n}.jpg').convert('RGB'); return i.resize((OL, round(OL * i.height / i.width)), Image.LANCZOS)
def suBul(im):
    d = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2))).astype(float); r, g, b = d[..., 0], d[..., 1], d[..., 2]; L = d.mean(2)
    return (np.minimum(g, b) - r > np.maximum(12, .16 * L)) & (b > g * .74) & (L < 175) | (L < 46) & (b >= g * .9) & (g >= r)
def dolas(m):   # yalnız resim kenarına bağlı su
    k = Image.fromarray((m * 255).astype('uint8')).convert('L'); k = k.copy(); W, H = k.size
    c = Image.new('L', (W + 2, H + 2), 255); c.paste(k, (1, 1)); ImageDraw.floodfill(c, (0, 0), 128); return np.asarray(c)[1:-1, 1:-1] == 128
F = lambda m: Image.fromarray((m * 255).astype('uint8'))
im = [oku(n) for n in (1, 4)]; su = suBul(im[0]) & suBul(im[1])
su = np.asarray(F(su).filter(ImageFilter.MedianFilter(5))) > 127
# dar gölge çatlakları kapanır (daralt → doldur → genişlet), açık su kıyıya kadar geri gelir
dar = dolas(np.asarray(F(su).filter(ImageFilter.MinFilter(7))) > 127); su = su & (np.asarray(F(dar).filter(ImageFilter.MaxFilter(11))) > 127)
kara = ~su
e = f'{KAYNAK}/filo_elle.json'; e = json.load(open(e)) if os.path.exists(e) else {}
k = F(kara)
# küçük lekeler atılır
def leke(m, en):
    a = np.asarray(m) > 127; gor = np.zeros(a.shape, bool); H, W = a.shape; o = a.copy()
    for y, x in zip(*np.nonzero(a)):
        if gor[y, x]: continue
        yg = [(y, x)]; gor[y, x] = True; j = 0
        while j < len(yg):
            cy, cx = yg[j]; j += 1
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < H and 0 <= nx < W and a[ny, nx] and not gor[ny, nx]: gor[ny, nx] = True; yg.append((ny, nx))
        if len(yg) < en:
            for cy, cx in yg: o[cy, cx] = False
    return F(o)
k = leke(k, 160); c = ImageDraw.Draw(k)
for p in e.get('su', []): c.polygon([tuple(q) for q in p], fill=0)
for p in e.get('kaya', []): c.polygon([tuple(q) for q in p], fill=255)
k.save(f'{D}/kara.png'); W, H = k.size
kare = Image.new('L', (W, W)); kare.paste(k, (0, (W - H) // 2)); kare.filter(ImageFilter.GaussianBlur(.8)).save(f'{KAYNAK}/kara_filo.png')
if len(sys.argv) > 3: Image.composite(Image.blend(im[1], Image.new('RGB', im[1].size, (255, 30, 30)), .4), im[1], k).save(sys.argv[3], quality=88)
print(D, 'kara %', round((np.asarray(k) > 127).mean() * 100, 1))
