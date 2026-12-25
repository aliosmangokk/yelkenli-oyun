#!/usr/bin/env python3
"""Elle ayrılmış kara maskesi (çarpışma + görünürlük): mercanlı ve batıklı sığlıkta renk kuralı su altını kara sanıyor.
Kullanım: python3 karaMaske.py <ada_ad.webp> <kara_ad.png> <üst üste bakış.jpg> [bolgeler.json]
bolgeler.json: her ada adı için {"kara": [[[x,y],...], ...], "su": [...], "dolu": [...]} · 1024 ızgarası.
  kara: yalnız bu çokgenlerin içi kara olabilir (içinde renk kuralı karar verir); boşsa tüm resim
  dolu: çokgenin tamamı kara · su: çokgenin tamamı su. Sıra: kara, dolu, su."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from collections import deque
G = 1024

def ciz(liste):
    m = Image.new('L', (G, G)); d = ImageDraw.Draw(m)
    for p in liste: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 0

def parcalar(m):
    """(etiket, boylar) · 4 komşuluk"""
    et = np.zeros(m.shape, np.int32); boy = [0]
    for y0, x0 in zip(*np.where(m)):
        if et[y0, x0]: continue
        k = len(boy); et[y0, x0] = k; q = deque([(y0, x0)]); n = 0
        while q:
            y, x = q.popleft(); n += 1
            for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1)):
                if 0 <= yy < G and 0 <= xx < G and m[yy, xx] and not et[yy, xx]: et[yy, xx] = k; q.append((yy, xx))
        boy.append(n)
    return et, np.array(boy)

def maske(yol, bolge, enAz=170):
    a = np.asarray(Image.open(yol).convert('RGB').resize((G, G), Image.LANCZOS)).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    su = (((np.minimum(g, b) - r > 14) & (b > g * .8)) | ((g < 52) & (b >= g * .95) & (g >= r))) & ((g > 110) | (r < g * .5 + 4))
    kara = ~su
    if bolge.get('kara'): kara &= ciz(bolge['kara'])
    im = Image.fromarray((kara * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))  # kapama
    im = im.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # tek piksel beneği temizle
    kara = np.asarray(im) > 0
    if bolge.get('dolu'): kara = kara | ciz(bolge['dolu'])
    if bolge.get('su'): kara = kara & ~ciz(bolge['su'])
    et, boy = parcalar(kara); kara = kara & (boy[et] >= enAz)
    et, _ = parcalar(~kara)  # açık denize bağlı olmayan su (çukur göl, ağaç gölgesi): gemi giremez, dolu say
    dis = np.unique(np.concatenate([et[0], et[-1], et[:, 0], et[:, -1]])); kara = kara | ~np.isin(et, dis)
    return kara

if __name__ == '__main__':
    yol, cikti, bak = sys.argv[1:4]
    bolge = json.load(open(sys.argv[4])).get(yol.split('ada_')[-1][:-5], {}) if len(sys.argv) > 4 else {}
    k = maske(yol, bolge)
    Image.fromarray((k * 255).astype('uint8')).save(cikti, optimize=True)
    im = Image.open(yol).convert('RGB').resize((G, G), Image.LANCZOS)
    kenar = np.asarray(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) > 0
    a = np.asarray(im).copy(); a[k] = (a[k] * .62 + np.array([255, 40, 40]) * .38).astype('uint8'); a[kenar & ~k] = (255, 255, 0)
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for i in range(0, G, 128): d.line([(i, 0), (i, 8)], fill='white'); d.text((i + 2, 8), str(i), fill='white'); d.text((2, i), str(i), fill='white')
    im.save(bak, quality=90); print(cikti, 'kara', round(float(k.mean()), 3))
