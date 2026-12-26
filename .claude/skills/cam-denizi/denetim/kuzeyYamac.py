#!/usr/bin/env python3
"""Kuzey'de su altı yamacını derine uzatır: kara eski net kaynaktan, suyun altı Flow'un uzattığı resimden gelir.
1) kuzeyYamac.py hazirla <ad> <tuval> <sx> <sy> <çıktı.jpg>   ada üstte, altı boş deniz (Flow'a yüklenir)
2) kuzeyYamac.py birlestir <ad> <tuval> <sx> <sy> <flow.jpg> [iç sol] [iç sağ] [buz]
   ada_<ad>_yamac.webp + kara_<ad>_yamac.png yazar. Tuval ve kayma 1024'lük ızgara birimi. İç sol/sağ: Flow resminde dikey dikiş varsa dikişin içi. buz: su altındaki parlak buzu yumuşatır (buzul, balina).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
KAY = '.claude/skills/cam-denizi/kaynak/kuzey'; HEDEF = np.array([27., 67., 87.]); EN = 4096
BUZ = sys.argv[-1] == 'buz'; sys.argv = [a for a in sys.argv if a != 'buz']
is_, ad = sys.argv[1:3]; T, sx, sy = map(int, sys.argv[3:6]); yol = sys.argv[6]
def yerlestir(im, en, zemin):
    k = en / T; n = round(1024 * k); c = Image.new(im.mode, (en, en), zemin)
    c.paste(im.resize((n, n), Image.LANCZOS), (round(sx * k), round(sy * k))); return c
eski = Image.open(f'{KAY}/ada_{ad}.webp').convert('RGB')
if is_ == 'hazirla':
    yerlestir(eski, 2048, (27, 67, 87)).save(yol, quality=94); sys.exit()
ic = [float(v) / T for v in sys.argv[7:9]] or [0., 1.]
def sm(a, b, v): v = np.clip((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v)
E = np.asarray(yerlestir(eski, EN, (27, 67, 87)), np.float32)
mk = yerlestir(Image.open(f'{KAY}/kara_{ad}.png').convert('L'), 1024, 0); mk.save(f'{KAY}/kara_{ad}_yamac.png', optimize=True)
kara = np.asarray(mk.resize((EN, EN), Image.BICUBIC), np.float32) / 255
yeni = Image.open(yol).convert('RGB').resize((EN, EN), Image.LANCZOS)
# hiza: iki resmin kara bölgesinde faz ilişkisi
g = lambda a: np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('L').resize((1024, 1024), Image.LANCZOS), np.float32)
w = np.asarray(mk, np.float32) / 255
A, B = np.fft.fft2((g(E) - 128) * w), np.fft.fft2((g(np.asarray(yeni)) - 128) * w); F = A * B.conj(); r = np.fft.ifft2(F / (np.abs(F) + 1e-3)).real
dy, dx = np.unravel_index(r.argmax(), r.shape); dy, dx = [(v + 512) % 1024 - 512 for v in (dy, dx)]
print('kayma', dx, dy, 'güven', round(float(r.max()), 3))
N = np.roll(np.asarray(yeni, np.float32), (dy * 4, dx * 4), (0, 1))
# açık su yüzeyi: her satırda iki kenar şeridi, yukarıdan aşağı yumuşak; resim bu yüzeyden fark olarak Kuzey denizine taşınır
s0, s1 = round(ic[0] * EN), round(ic[1] * EN); p = 150
serit = lambda a, b: np.stack([np.convolve(np.pad(np.median(N[:, a:b, c], 1), 400, 'edge'), np.ones(801) / 801, 'valid') for c in range(3)], -1)
L, R = serit(s0 + 16, s0 + 16 + p), serit(s1 - 16 - p, s1 - 16)
u = np.clip((np.arange(EN) - s0) / (s1 - s0), 0, 1)[None, :, None]
zemin = L[:, None] * (1 - u) + R[:, None] * u
fark = N - zemin
fark = np.where(fark < 0, fark * .55, fark)                       # koyu yarıklar açık denizi delmesin
if BUZ:  # yalnız adanın alt ucundan aşağısı: suyun altındaki buz yüzeydeymiş gibi beyaz parlamasın, yandaki yüzen buzlar beyaz kalsın
    t = np.array([54., 92., 94.]); alt = np.nonzero((kara > .5).any(1))[0].max()
    fark += (np.where(fark > 0, t * (1 - np.exp(-np.maximum(fark, 0) / t)), fark) - fark) * sm(alt - 120, alt + 160, np.arange(EN))[:, None, None]
x = np.arange(EN); y = np.arange(EN)
kenar = (sm(s0, s0 + 420, x) * sm(0, 420, s1 - x))[None, :] * sm(0, 420, EN - y)[:, None]
su = HEDEF + fark * kenar[..., None]
# kıyının dibinde eski resim (köpük birebir oturur), dışarı doğru yeni resme geçer
yak = np.asarray(Image.fromarray(((kara > .5) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9 * EN / T)), np.float32) / 255; eskiPay = np.maximum(sm(.10, .55, yak), kara)
son = E * eskiPay[..., None] + su * (1 - eskiPay[..., None])
Image.fromarray(np.clip(son + .5, 0, 255).astype('uint8')).save(f'{KAY}/ada_{ad}_yamac.webp', quality=93, method=5)
print(ad, 'zemin üst', L[300].round(), 'alt', L[-300].round())
