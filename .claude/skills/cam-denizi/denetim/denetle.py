#!/usr/bin/env python3
"""Ada kalite kapısı: aday ada resmini bir referans adaya göre ölçer.
Kullanım: python3 denetle.py [--hedef onayli_ada.webp] aday1.jpg [aday2.webp ...]
--hedef verilmezse Niflheim ana adası kullanılır. Yeni haritada onaylanan ilk ada hedef olur:
deniz rengi ve ışık seviyesi harita havasına bağlıdır, Niflheim ile aynı olması gerekmez.
Yalnız okur; oyun dosyasına dokunmaz. --referans: Niflheim adalarının ölçümü."""
import sys, os
import numpy as np
from PIL import Image
from collections import deque

KAYNAK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kaynak')
G = 512  # maske ızgarası
P = 2048 # keskinliğin ölçüldüğü ortak boy

def su_maskesi(im):
    """pisir.js karaBul ile aynı renk kuralı; yalnız resim kenarına bağlı su sayılır."""
    a = np.asarray(im.resize((G, G), Image.LANCZOS)).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    aday = ((np.minimum(g, b) - r > 14) & (b > g * .8)) | ((g < 52) & (b >= g * .95) & (g >= r))
    su = np.zeros((G, G), bool); q = deque()
    for k in range(G):
        for y, x in ((0, k), (G - 1, k), (k, 0), (k, G - 1)):
            if aday[y, x] and not su[y, x]: su[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= yy < G and 0 <= xx < G and aday[yy, xx] and not su[yy, xx]: su[yy, xx] = True; q.append((yy, xx))
    return su, a

def olc(yol):
    im = Image.open(yol).convert('RGB'); w, h = im.size
    su, a = su_maskesi(im); kara = ~su
    satir, sutun = np.where(kara.sum(1) > 4)[0], np.where(kara.sum(0) > 4)[0]
    if not len(satir) or not len(sutun): return dict(px=min(w, h), hata='kara bulunamadı')
    y0, y1, x0, x1 = satir[0], satir[-1], sutun[0], sutun[-1]
    gri = np.asarray(im.convert('L').resize((P, P), Image.LANCZOS)).astype(float)
    lap = np.abs(4 * gri[1:-1, 1:-1] - gri[:-2, 1:-1] - gri[2:, 1:-1] - gri[1:-1, :-2] - gri[1:-1, 2:])
    K = np.asarray(Image.fromarray(kara).resize((P, P), Image.NEAREST))[1:-1, 1:-1]
    kenar = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    parlak = a.sum(2) / 3.; kp = parlak[kara]
    # liman ağzı: karanın alt %12 şeridinde en geniş kesintisiz su
    bant = kara[int(y1 - (y1 - y0) * .12):y1 + 1].any(0); agiz = 0
    en = 0
    for x in range(x0, x1 + 1):
        en = 0 if bant[x] else en + 1
        agiz = max(agiz, en) if x0 + (x1 - x0) * .15 < x < x0 + (x1 - x0) * .85 else agiz
    return dict(px=min(w, h), kare=round(w / h, 3), en=round(float(x1 - x0) / G, 3), bosluk=round(float(min(x0, y0, G - 1 - x1, G - 1 - y1)) / G, 3),
        keskin=round(float(lap[K].mean()), 2), deniz=tuple(int(v) for v in kenar.mean(0)), parlak=round(float(kp.mean()), 1),
        zit=round(float(kp.std()), 1), agiz=round(float(agiz / max(1, x1 - x0)), 3))

def karar(m, ref):
    if 'hata' in m: return ['KARA YOK']
    k = []
    if m['px'] < 4096: k.append(f"çözünürlük {m['px']} < 4096 (4K indir)")
    if abs(m['kare'] - 1) > .01: k.append('kare değil')
    if m['bosluk'] < .02: k.append('ada kenara değiyor')
    if m['keskin'] < ref['keskin'] * .85: k.append(f"keskinlik düşük ({m['keskin']} / {ref['keskin']})")
    f = max(abs(a - b) for a, b in zip(m['deniz'], ref['deniz']))
    if f > 22: k.append(f'deniz rengi sapıyor ({f})')
    if abs(m['parlak'] - ref['parlak']) > 35: k.append(f"ışık seviyesi farklı ({m['parlak']} / {ref['parlak']})")
    return k

if __name__ == '__main__':
    arg, hedef = sys.argv[1:], os.path.join(KAYNAK, 'ada_ana.webp')
    if arg[:1] == ['--hedef']: hedef, arg = arg[1], arg[2:]
    ref = olc(hedef)
    if arg == ['--referans']:
        for f in sorted(os.listdir(KAYNAK)):
            if f.startswith('ada'): print(f, olc(os.path.join(KAYNAK, f)))
        sys.exit()
    print('REFERANS', ref)
    for yol in arg:
        m = olc(yol); k = karar(m, ref)
        print('GEÇTİ ' if not k else 'KALDI ', os.path.basename(yol), m, '' if not k else ' | ' + '; '.join(k))
