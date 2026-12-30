# Korsan Hisarı kuleleri: Flow'un 4K sayfalarından dört sağlam ve dört yıkık kuleyi keser, gölgelerini çizer.
# Çalıştırma: python3 docs/filo-kule/korsanKule.py  (proje kökünden, PIL ve numpy gerekir)
# Çıktı: client/public/atolye_haritalar/map3/kule/{saglam,yikik,g_saglam,g_yikik}1-4.webp + kule.js GOVDE satırları
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
B = 'client/public/atolye_haritalar/map3/kule/'
TABAN = .9115                       # taş tabanın eni (yer genişliği w biriminde)
PX = 614                            # çıktıda w başına piksel
GOLGE = (-.9001, -1.3507, 2.6986, 2.2493)   # kule.js ile aynı kutu
F = ImageFilter

def kes(ad):
    im = Image.open(f'docs/filo-kule/kuleler/korsan-{ad}-4k.jpg').convert('RGB'); W, H = im.size
    a = np.asarray(im).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    zemin = (b > r * 1.4) & (b - r > 8) & (a.mean(2) < 64) & (b >= g * .96)
    dolu = Image.fromarray((~zemin * 255).astype('uint8')).filter(F.MinFilter(5)).filter(F.MaxFilter(5))
    kutular = {}
    for i in range(4):
        orta = round((843 + i * 1480.5) * W / 6122); x0, x1 = max(0, orta - 690), min(W, orta + 690)
        k = Image.new('L', (W, H)); k.paste(dolu.crop((x0, 0, x1, H)), (x0, 0))
        # gövdeye bağlı parça: komşu kule ve zemindeki lekeler dışarıda kalır
        s = k.filter(F.MaxFilter(9)); ImageDraw.floodfill(s, (orta, round(H * .86)), 128)
        m = (np.asarray(k) > 127) & (np.asarray(s) == 128)
        # Bakır çatı zemin rengine yakın: içeride kalan delikler kapanır, yalnız dıştan ulaşılan yer zemindir
        d = Image.fromarray((m * 255).astype('uint8')).crop((x0, 0, x1, H)).filter(F.MaxFilter(13)).filter(F.MinFilter(13))
        dis = Image.new('L', (d.width // 4 + 2, H // 4 + 2)); dis.paste(d.resize((d.width // 4, H // 4), Image.BOX).point(lambda v: 255 * (v > 100)), (1, 1))
        ImageDraw.floodfill(dis, (0, 0), 64); dis = dis.point(lambda v: 255 * (v == 64)).filter(F.MaxFilter(3)).crop((1, 1, dis.width - 1, dis.height - 1))
        ic = np.zeros_like(m); ic[:, x0:x1] = (np.asarray(d) > 127) | (np.asarray(dis.resize(d.size, Image.NEAREST)) == 0); m = ic
        ys, xs = np.where(m); alt = ys.max()
        kat = np.where(m[alt - 420:alt - 200].any(0))[0]; mx = (kat.min() + kat.max() + 1) / 2; ten = kat.max() + 1 - kat.min()
        if i == 0: pw = ten / TABAN     # px/w: bütün kuleler aynı ölçekte
        my = alt - ten * .25            # taban elipsi yer elipsiyle aynı: boy = en / 2
        # Kenar pikselinde zemin rengi kalmasın: maske bir tık içeri alınır, renk içeriden dışarı yayılır
        ic = Image.fromarray((m * 255).astype('uint8')).filter(F.MinFilter(3))
        kt = (max(0, xs.min() - 6), ys.min() - 6, min(W, xs.max() + 7), min(H, alt + 7)); ren, mas = im.crop(kt), ic.crop(kt)
        q = np.asarray(ren).astype(float); w = np.asarray(mas.filter(F.MinFilter(3))).astype(float) / 255
        bl = np.asarray(Image.fromarray((q * w[..., None]).astype('uint8')).filter(F.BoxBlur(5))).astype(float)
        bw = np.asarray(Image.fromarray((w * 255).astype('uint8')).filter(F.BoxBlur(5))) / 255
        yay = bl / np.maximum(bw, 1e-3)[..., None]; q = np.where(w[..., None] > .5, q, np.where(bw[..., None] > .03, yay, q))
        ol = PX / pw; yeni = (round(ren.width * ol), round(ren.height * ol))
        c = Image.fromarray(np.clip(q, 0, 255).astype('uint8')).resize(yeni, Image.LANCZOS); al = mas.resize(yeni, Image.LANCZOS)
        c = c.filter(F.UnsharpMask(1.1, 45, 2)); c.putalpha(al)
        c.save(f'{B}{ad}{i + 1}.webp', quality=90, method=6, alpha_quality=95)
        v = kutular[i + 1] = [(kt[0] - mx) / pw, (kt[1] - my) / pw, (kt[2] - kt[0]) / pw, (kt[3] - kt[1]) / pw]
        golge(ad, i + 1, -v[1])
        print(f"{ad}{i + 1}: [{', '.join(f'{x:.4f}' for x in v)}],  {c.width}x{c.height}  24 m yerde {v[3] * 24:.1f} m")

def golge(ad, n, tepe):
    # taban lekesi + sağa düşen kısa yumuşak gölge
    K = 2; en, boy = 416 * K, 346 * K; p = en / GOLGE[2]; ox, oy = -GOLGE[0] * p, -GOLGE[1] * p
    def elips(x, y, r, a): 
        t = Image.new('L', (en, boy)); d = ImageDraw.Draw(t); d.ellipse([x - r, y - r * .5, x + r, y + r * .5], fill=a); return t
    taban = elips(ox, oy, .475 * p, 146).filter(F.GaussianBlur(.012 * p)); uz = Image.new('L', (en, boy))
    for j in range(24):
        t = j / 23; uz = ImageChops.lighter(uz, elips(ox + t * tepe * .24 * p, oy + t * tepe * .035 * p, (.45 - .06 * t) * p, round(146 - 60 * t)))
    al = ImageChops.lighter(taban, uz.filter(F.GaussianBlur(.03 * p))).resize((416, 346), Image.LANCZOS)
    g = Image.new('RGBA', al.size, (14, 19, 29, 0)); g.putalpha(al); g.save(f'{B}g_{ad}{n}.webp', quality=90, exact=True)

if __name__ == '__main__':
    for ad in ('saglam', 'yikik'): kes(ad)
