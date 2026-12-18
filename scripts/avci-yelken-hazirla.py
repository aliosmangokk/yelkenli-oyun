# Flow'dan inen avcı yelken kumaşlarını hazırlar: arma büyür, kumaş siyahlaşır, mavi bölgeler ayrı ışık dokusu olur.
# Kullanım: python avci-yelken-hazirla.py giris.jpg cikis-klasoru ad [arma payı]
import sys, numpy as np
from PIL import Image, ImageFilter
src, out, ad = sys.argv[1:4]; pay = float(sys.argv[4]) if len(sys.argv) > 4 else .09; N = 1024
im = Image.open(src).convert('RGB'); W = im.width; k = int(pay*W)
im = im.crop((k, k, W-k, W-k)).resize((N, N), Image.LANCZOS); a = np.asarray(im).astype('f4')/255
lum = a[..., 0]*.3 + a[..., 1]*.59 + a[..., 2]*.11; st = lambda p, q, x: (lambda t: t*t*(3-2*t))(np.clip((x-p)/(q-p), 0, 1))
mavi = st(.10, .30, a[..., 2]-a[..., 0]) * st(.22, .45, a[..., 2])
# Kemik beji soğuk kemiğe çekilir: sıcak renk kalmaz
sicak = st(.02, .10, a[..., 0]-a[..., 2])[..., None]; a = a*(1-sicak) + (lum[..., None]*np.array([.97, 1.0, 1.03]))*sicak
m = np.maximum(st(.20, .34, lum), mavi)[..., None]
r = a*.50*(1-m) + np.clip((a-.10)*1.32, 0, 1)*m
# Kumaş dümdüz siyah kalmasın: dikey panellerin yumuşak rüzgâr dolgunluğu
y, x = np.mgrid[0:N, 0:N]/(N-1); kat = np.sin(np.pi*((x*8) % 1))**.7*(.55+.45*np.sin(np.pi*y))
r += (1-m)*(.045+.095*kat)[..., None]*np.array([.80, .95, 1.22])
# Çelik grisi kenar dikişi
u = np.minimum(np.minimum(x, 1-x), np.minimum(y, 1-y))
h = (st(.030, .026, u)*(.80+.2*np.sin((x+y)*N*.35)))[..., None]; r = r*(1-h) + np.array([.34, .40, .47])*h; r *= (1-.55*(st(.026, .030, u)*st(.040, .034, u)))[..., None]
kay = lambda v, ek, b, q: Image.fromarray((np.clip(v, 0, 1)*255).astype('u1')).resize((b, b), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.5, 60, 2)).save(f'{out}/{ad}{ek}.webp', quality=q, method=6)
kay(r, '', N, 90); kay(a*mavi[..., None]*np.array([.75, 1, 1.1]), '-isik', 512, 85)
