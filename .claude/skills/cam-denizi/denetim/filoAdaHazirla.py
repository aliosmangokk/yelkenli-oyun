#!/usr/bin/env python3
"""Filo adası: aynı kadrajdaki dört Flow resminden (seviye 1-4) kare taban resmi, dolu ada resmi (maske için)
ve her iş yerinin seviye katmanlarını hazırlar.
Kullanım: python3 filoAdaHazirla.py <s1..s4.jpg klasörü> <kaynak klasörü>      → ada_filo.webp, dolu_filo.webp
          python3 filoAdaHazirla.py <klasör> <kaynak> <kirp x,y,w,h> <doku px> <çıktı klasörü>  → filo_<yer><seviye>.webp + yamalar.json"""
import sys, json, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.dirname(os.path.abspath(__file__))
D, KAYNAK = sys.argv[1:3]
OLCU = 1584   # bölge çokgenleri bu genişlikteki resme göre
BOLGE = {ad: [tuple(k) for k in kose] for ad, kose in json.load(open(f'{KAYNAK}/filo_bolge.json')).items()}  # dört iş yerinin çevresi
once = lambda yol: Image.open(yol).convert('RGB')
HEDEF = [float(v) for v in os.environ.get('DENIZ', '20,62,74').split(',')]  # haritanın ada resimlerindeki açık deniz tonu
im = [once(f'{D}/s{i}.jpg') for i in (1, 2, 3, 4)]
W, H = im[0].size
a = [np.asarray(i).astype(np.float32) for i in im]
def fark(n):
    d = np.abs(a[n] - a[0]).mean(2)
    k = Image.fromarray(np.clip(d * 4, 0, 255).astype('uint8')).resize((OLCU, round(OLCU * H / W)), Image.BOX).filter(ImageFilter.GaussianBlur(2))
    m = Image.fromarray(((np.asarray(k) > 34) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(3))
    return m
katman = {}
for ad, kose in BOLGE.items():
    z = Image.new('L', (OLCU, round(OLCU * H / W))); ImageDraw.Draw(z).polygon(kose, fill=255)
    for n in (1, 2, 3):
        m = np.minimum(np.asarray(fark(n)), np.asarray(z)).astype('uint8')
        katman[ad, n + 1] = Image.fromarray(m).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(7))
def yama(taban, n):
    o = taban.copy()
    for ad in BOLGE:
        w = np.asarray(katman[ad, n]).astype(np.float32)[..., None] / 255
        o = o * (1 - w) + a[n - 1] * w
    return o
def kareYap(d, yol):
    # denizi düzle, sonra kenarları deniz tonuna eriterek kareye tamamla
    Image.fromarray(np.clip(d + .5, 0, 255).astype('uint8')).save(f'{D}/_g.png')
    subprocess.run([sys.executable, f'{KOK}/denizDuzle.py', f'{D}/_g.png', f'{D}/_c.png', *map(str, HEDEF)], check=True)
    c = np.asarray(once(f'{D}/_c.png')).astype(np.float32); hedef = np.array(HEDEF)
    y, x = np.mgrid[0:H, 0:W]; k = np.clip(np.minimum(np.minimum(y, H - 1 - y), np.minimum(x, W - 1 - x)) / 190., 0, 1); k = (k * k * (3 - 2 * k))[..., None]
    kare = np.empty((W, W, 3), np.float32); kare[:] = hedef; o = (W - H) // 2
    kare[o:o + H] = c * k + hedef * (1 - k)
    r = Image.fromarray(np.clip(kare + .5, 0, 255).astype('uint8'))
    if yol: r.save(yol, quality=93, method=5)
    return r
if len(sys.argv) < 5:
    kareYap(a[0], f'{KAYNAK}/ada_filo.webp'); kareYap(yama(a[0], 4), f'{KAYNAK}/dolu_filo.webp')
else:
    kx, ky, kw, kh = map(float, sys.argv[3].split(',')); px = int(sys.argv[4]); cik = sys.argv[5]
    X0, Y0, KW, KH = kx * W, (1 - ky - kh) * W, kw * W, kh * W; o = (W - H) // 2; yer = {}
    for n in (2, 3, 4):
        r = kareYap(yama(a[0], n), None)
        for ad in BOLGE:
            m = Image.new('L', (W, W)); m.paste(katman[ad, n], (0, o))
            x0, y0, x1, y1 = m.point(lambda v: 255 if v > 3 else 0).getbbox()
            x0 -= 4; y0 -= 4; x1 += 4; y1 += 4
            c = r.crop((x0, y0, x1, y1)); c.putalpha(m.crop((x0, y0, x1, y1)))
            c = c.resize((round((x1 - x0) * px / W), round((y1 - y0) * px / W)), Image.LANCZOS)
            c.save(f'{cik}/filo_{ad}{n}.webp', quality=91, method=6, exact=True)
            yer.setdefault(ad, {})[n] = [round(v, 5) for v in ((x0 - X0) / KW, (y0 - Y0) / KH, (x1 - x0) / KW, (y1 - y0) / KH)]
            print(ad, n, c.size, yer[ad][n])
    json.dump(yer, open(f'{D}/yamalar.json', 'w'))
