"""Filo Adası ölçüm araçları (depo kökünden çalıştır; numpy + PIL ister).
  kayma  <s1.jpg> <s2.jpg> ...                      seviye resimleri birbirine göre kaymış mı; çıktı (0, 0) olmalı
  izgara <s1.jpg> <çıktı.jpg> x,y x,y ...           kule yerlerini ızgarayla büyütür (x,y: 4K resim pikseli); kare = 50 px
  yer    <merkezX,merkezY,genislikPx> ... <en,boy> <kirp x,y,w,h> <ada genişliği m>   KULE_YERLERI satırlarını yazar
  maske  <shared/adaMaskeleriX.js> <doku.webp> <çıktı.jpg>   listenin SON adasının çarpışma maskesini resme kırmızı bindirir
"""
import base64, json, re, sys
from PIL import Image, ImageDraw
is_, a = sys.argv[1], sys.argv[2:]
if is_ == 'kayma':
    import numpy as np
    g = []
    for d in a:
        im = Image.open(d).convert('L'); g.append(np.asarray(im.resize((1584, 1584 * im.height // im.width))).astype(float))
    for d, x in zip(a[1:], g[1:]):
        r = np.fft.fft2(g[0] - g[0].mean()) * np.conj(np.fft.fft2(x - x.mean())); c = np.abs(np.fft.ifft2(r / (np.abs(r) + 1e-6)))
        k = np.unravel_index(c.argmax(), c.shape); print(d, 'kayma', tuple(int(v) for v in k), 'TAMAM' if k == (0, 0) else 'KAYMIŞ: bu resmi kullanma')
elif is_ == 'izgara':
    im = Image.open(a[0]).convert('RGB'); N = [tuple(map(float, p.split(','))) for p in a[2:]]
    o = Image.new('RGB', (1600, 340 * ((len(N) + 3) // 4)))
    for i, (x, y) in enumerate(N):
        c = im.crop((int(x - 250), int(y - 200), int(x + 250), int(y + 200))).resize((400, 320)); d = ImageDraw.Draw(c)
        for t in range(0, 400, 40): d.line([(t, 0), (t, 320)], fill=(255, 0, 0) if t == 200 else (90, 200, 255))
        for t in range(0, 320, 40): d.line([(0, t), (400, t)], fill=(255, 0, 0) if t == 160 else (90, 200, 255))
        o.paste(c, (i % 4 * 400, i // 4 * 340))
    o.save(a[1])
elif is_ == 'yer':
    W, H = map(int, a[-3].split(',')); kx, ky, kw, kh = map(float, a[-2].split(',')); en = float(a[-1])
    for p in a[:-3]:
        x, y, w = map(float, p.split(','))
        print([round((x / W - kx) / kw, 4), round(((y + (W - H) / 2) / W - (1 - ky - kh)) / kh, 4), round(w / W / kw * en, 1)])
elif is_ == 'maske':
    m = json.loads(re.search(r'\{.*\}', [l for l in open(a[0]).read().splitlines() if '"b64"' in l][-1]).group(0)); b = base64.b64decode(m['b64']); W, H = m['kw'], m['kh']
    k = Image.new('L', (W, H)); k.putdata([255 if b[i >> 3] >> (i & 7) & 1 else 0 for i in range(W * H)])
    im = Image.open(a[1]).convert('RGB'); im = im.resize((1600, 1600 * im.height // im.width)); k = k.resize(im.size, 0)
    Image.composite(Image.blend(im, Image.new('RGB', im.size, (255, 30, 30)), .35), im, k).save(a[2])
else: print(__doc__)
