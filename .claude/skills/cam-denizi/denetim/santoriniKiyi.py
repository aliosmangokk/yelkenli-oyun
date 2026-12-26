#!/usr/bin/env python3
"""Santorini adalarının kıyı uzaklık haritaları (hareketli köpük için; çarpışmaya dokunmaz).
Kullanım: python3 santoriniKiyi.py [denetim klasörü] · ada resmi ya da santoriniKiyi.json değişince çalıştır.
Çıktı: client/public/atolye_haritalar/map3/kiyi/<ada>.png · gri değer = kıyıya uzaklık × 16 (metre), 0 = kara.
santoriniKiyi.json: ada numarası → {"kara": [[[x,y],...]], "su": [...]} · 1000 birim genişlik, y aynı ölçekte. Rengin yanıldığı yer elle düzelir."""
import sys, os, re, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
B = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.abspath(B + '/../../../..')
KL = KOK + '/client/public/atolye_haritalar/map3/'; W = 1000

def ciz(liste, H):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for p in liste: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 0
def suz(m, *f):
    im = Image.fromarray((m * 255).astype('uint8'))
    for x in f: im = im.filter(x)
    return np.asarray(im) > 127
def bagli(m):
    """Resmin kenarından ulaşılan bölge"""
    s = np.zeros_like(m); s[0] = m[0]; s[-1] = m[-1]; s[:, 0] |= m[:, 0]; s[:, -1] |= m[:, -1]
    while True:
        y = s.copy()
        for _ in range(12):
            y[1:] |= y[:-1]; y[:-1] |= y[1:].copy(); y[:, 1:] |= y[:, :-1]; y[:, :-1] |= y[:, 1:].copy(); y &= m
        if (y == s).all(): return s
        s = y
def uzaklik(kara, enM):
    """Tam Öklid uzaklığı (metre), 16 m'ye kadar"""
    H = kara.shape[0]; n = int(16 * W / enM) + 1; d = np.full(kara.shape, 1e6)
    g = np.full(kara.shape, 1e3)  # sütunda en yakın kara
    for yon in (range(H), range(H - 1, -1, -1)):
        k = np.full(W, 1e3)
        for y in yon: k = np.where(kara[y], 0, k + 1); g[y] = np.minimum(g[y], k)
    g = np.minimum(g, 1e3) ** 2
    for dx in range(-n, n + 1):
        a, b = max(0, dx), min(W, W + dx); d[:, a:b] = np.minimum(d[:, a:b], g[:, a - dx:b - dx] + dx * dx)
    return np.sqrt(d) * enM / W

if __name__ == '__main__':
    bak = sys.argv[1] if len(sys.argv) > 1 else None
    duz = json.load(open(B + '/santoriniKiyi.json')); os.makedirs(KL + 'kiyi', exist_ok=True)
    for ad, en in re.findall(r"map3/(santorini_\w+)\.webp',.*?genislik: (\d+)", open(KOK + '/shared/haritalar.js').read()):
        im = Image.open(KL + ad + '.webp').convert('RGBA'); H = round(W * im.height / im.width); no = ad[10:12]
        r, g, b, a = [np.asarray(x.resize((W, H), Image.LANCZOS)).astype(int) for x in im.split()]  # saydam altındaki renk bozulmaz
        p = duz.get(no, {}); ust = np.maximum(g, b); el = ciz(p.get('su', []), H)
        su = (a < 90) | ((np.minimum(g, b) - r > 12) & (np.minimum(g, b) > r * 1.28) & (b > g * .72)) | el
        su |= (ust > 78) & (g - r > ust * .055) & (b - r > ust * .02)  # yeşile çalan sığ su
        kopuk = (np.minimum(g, b) > 95) & (b - r > -9) & (g - r > -4)  # boyalı köpük: yalnız suya değiyorsa su sayılır
        su = bagli(suz(su, ImageFilter.MedianFilter(3)))
        for _ in range(5): su |= kopuk & suz(su, ImageFilter.MaxFilter(3))
        kara = suz(~su, ImageFilter.MaxFilter(5), ImageFilter.MinFilter(5), ImageFilter.MinFilter(3), ImageFilter.MaxFilter(3))
        kara = (kara | ciz(p.get('kara', []), H) & (a > 170)) & ~el  # elle kara yalnız boyalı yerde geçer, açık denize taşmaz
        kara = ~bagli(~kara)  # denize bağlı olmayan su (şelale, kubbe, gölge) karadır
        d = uzaklik(kara, int(en))
        Image.fromarray(np.clip(d * 16, 0, 255).astype('uint8')).save(KL + 'kiyi/' + ad + '.png', optimize=True)
        if bak:
            S = 2; z = Image.new('RGBA', (W * S, H * S), (15, 69, 84, 255)); z.alpha_composite(im.resize((W * S, H * S), Image.LANCZOS)); o = np.asarray(z.convert('RGB')).copy()
            m = np.asarray(Image.fromarray((kara * 255).astype('uint8')).resize((W * S, H * S), Image.BILINEAR)) > 127
            e = np.zeros_like(m); e[1:] |= m[1:] != m[:-1]; e[:, 1:] |= m[:, 1:] != m[:, :-1]; o[e] = (255, 0, 60)
            z = Image.fromarray(o); c = ImageDraw.Draw(z)
            for i in range(0, W, 100): c.text((i * S, 2), str(i), fill='yellow'); c.text((2, i * S), str(i), fill='yellow'); c.line([(i * S, 0), (i * S, H * S)], fill=(60, 110, 120)); c.line([(0, i * S), (W * S, i * S)], fill=(60, 110, 120))
            z.save(f'{bak}/m_{no}.jpg', quality=90)
        print(ad, en, 'kara', round(float(kara.mean()), 3))
