#!/usr/bin/env python3
"""[M] dünya haritasının parşömen görselini pişirir: HARITA_DUZENI sırasıyla 15 haritaya birer sembol çizim.
Çizimler eski elle çizilmiş haritalardan alınır; orada karşılığı olmayan harita kendi adasının mürekkep ve
suluboyaya çevrilmiş resmini kullanır. Kullanım: dunya_haritasi_pisir.py cerceve.webp cikti.webp"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cerceve, cikti = sys.argv[1:3]
KOK = os.path.join(os.path.dirname(__file__), '..', 'client', 'public')
V2, V1, REF = 'stil_c_7harita_v2', 'stil_c_7harita_v1', 'referans_stil_c_korsan_siginagi'
# Çizim: (eski harita, etrafından geçen çokgen) ya da (ada resmi, None); shared/haritaDuzeni.js sırası
CIZIM = [
    [(REF, [(150, 520), (200, 420), (310, 340), (350, 342), (352, 410), (322, 450), (385, 540), (450, 560), (462, 520), (505, 522), (512, 600), (400, 655), (330, 680), (200, 610)]), ('cam/selale', None),
     (V2, [(355, 185), (430, 130), (530, 100), (640, 118), (712, 155), (690, 200), (655, 215), (645, 250), (570, 285), (400, 285), (360, 220)]),
     (REF, [(370, 230), (380, 150), (480, 100), (640, 88), (725, 160), (740, 230), (705, 310), (690, 340), (570, 388), (480, 365), (430, 330)]),
     (V2, [(712, 520), (745, 485), (800, 480), (850, 455), (925, 445), (940, 465), (915, 495), (960, 530), (985, 580), (960, 660), (850, 665), (740, 610), (710, 575)])],
    [(REF, [(575, 540), (600, 470), (700, 415), (810, 410), (900, 450), (945, 530), (915, 600), (880, 650), (740, 650), (650, 610)]),
     ('endulus/kizilsaray', None),
     (V2, [(175, 440), (185, 350), (240, 328), (380, 328), (420, 380), (395, 410), (392, 540), (408, 560), (360, 605), (240, 610), (195, 560)]),
     (V2, [(615, 300), (650, 245), (740, 215), (850, 215), (885, 265), (910, 310), (900, 345), (850, 375), (835, 415), (760, 432), (650, 420), (640, 360), (660, 335)]),
     (V2, [(855, 190), (880, 145), (960, 108), (1020, 108), (1130, 165), (1145, 215), (1110, 250), (1050, 290), (960, 295), (880, 235)])],
    [(V2, [(405, 520), (420, 440), (480, 432), (560, 440), (600, 480), (645, 500), (660, 545), (640, 610), (610, 660), (540, 655), (455, 640), (450, 585), (440, 545)]),
     ('afrika/altin', None), ('misir/piramit', None),
     (REF, [(815, 250), (840, 150), (900, 95), (1000, 110), (1060, 150), (1150, 170), (1175, 230), (1165, 300), (1140, 360), (1140, 405), (1000, 410), (985, 330), (920, 360), (830, 320)]),
     (V1, [(620, 330), (640, 240), (690, 200), (830, 195), (880, 250), (880, 330), (800, 370), (720, 388), (630, 375)])],
]
W = 2400
C = Image.open(cerceve).convert('RGB'); H = round(W * C.height / C.width); C = C.resize((W, H), Image.LANCZOS)
# Çerçevenin içindeki deniz dikdörtgeni (oran); index.html .atlas-k-izgara ile aynı olmalı
L, U, R, D = .0672, .0735, .9344, .9305
x0, y0, x1, y1 = round(L * W), round(U * H), round(R * W), round(D * H)
gw, gh = x1 - x0, y1 - y0
ESYA = [[(.060, .060), (.0935, .060), (.0790, .0905), (.0700, .1000), (.0765, .1200), (.0785, .1330), (.0755, .1420), (.0715, .1420), (.0690, .1330), (.0705, .1240), (.0670, .1080), (.060, .1000)],
        [(.9642 + .0365 * np.cos(t), .8845 + .0650 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 72)]]
sat, sut = len(CIZIM), len(CIZIM[0])

# Parşömen: benekli kâğıt, su lekeleri, kat izleri, koyulaşan kenar
rng = np.random.default_rng(15)
def bulut(n, us=1.0):
    g = Image.fromarray((rng.random((max(2, n * gh // gw), n)) * 255).astype(np.uint8)).resize((gw, gh), Image.BICUBIC)
    return np.asarray(g, float) / 255 * us
def olcekle(d): return (d - d.min()) / (d.max() - d.min())
buyuk = olcekle(bulut(5) + bulut(11, .6) + bulut(26, .35) + bulut(60, .18))
leke = olcekle(bulut(7) + bulut(17, .5) + bulut(48, .22) + bulut(130, .08))
Yk, Xk = np.mgrid[0:gh, 0:gw]
kenar = np.minimum.reduce([Xk, gw - 1 - Xk, (Yk) * 1.0, (gh - 1 - Yk) * 1.0]) / (gh * .30)
kenar = np.clip(kenar + (buyuk - .5) * .5, 0, 1)
koyu = 1 - kenar ** .6
kagit = np.array([222, 199, 156.])[None, None] * (.93 + .13 * buyuk)[..., None]
kagit = kagit * (1 - koyu[..., None] * np.array([.17, .22, .30]))
for esik in (.36, .63):  # su lekesinin ince koyu kıyısı
    halka = np.exp(-((leke - esik) / .006) ** 2) * .10 + np.clip((esik - leke) * 3, 0, .05)
    kagit *= (1 - halka[..., None] * np.array([.75, 1, 1.3]))
def kat(d, uz):  # 15 kata katlanmış harita: kareleri çizgi değil kat izi ayırır
    d = d - (bulut(8) - .5) * 4; guc = .55 + .75 * uz
    return (1 + (.13 * np.exp(-((d - 2.4) / 1.7) ** 2) - .27 * np.exp(-(d / 1.5) ** 2) - .06 * np.exp(-(d / 22) ** 2)) * guc)[..., None]
for i in range(1, sut): kagit *= kat(Xk - gw * i / sut, bulut(40))
for i in range(1, sat): kagit *= kat(Yk - gh * i / sat, bulut(40))
tane = np.asarray(Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)), float) / 255 - .5
kagit *= (1 + tane * .16)[..., None]
kagit = np.clip(kagit, 0, 255)

# Rüzgâr çizgileri: tek merkezden bütün haritaya, çok soluk
cz = Image.new('L', (gw * 2, gh * 2), 0); cd = ImageDraw.Draw(cz)
for i in range(16):
    t = np.pi * i / 16; u = gw * 3
    cd.line([(gw - np.cos(t) * u, gh - np.sin(t) * u), (gw + np.cos(t) * u, gh + np.sin(t) * u)], fill=70, width=2)
cizgi = np.asarray(cz.resize((gw, gh), Image.LANCZOS), float) / 255
MUREKKEP = np.array([74, 50, 28.])
cizgisiz = kagit
kagit = kagit * (1 - cizgi[..., None]) + MUREKKEP * cizgi[..., None]

# Çizimler kâğıda oran olarak basılır (çizim / kendi kâğıdı), böylece eski kâğıdın sınırı görünmez
CW, CH = gw / sut, gh / sat
def bul(d, r): return np.asarray(Image.fromarray(np.clip(d * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) / 255
eski = {}
def eskiden(ad, cokgen):
    if ad not in eski: eski[ad] = Image.open(os.path.join(KOK, 'atlas', ad + '.jpg')).convert('RGB')
    m = Image.new('L', eski[ad].size, 0); ImageDraw.Draw(m).polygon(cokgen, fill=255)
    pay = 22; xs, ys = zip(*cokgen); kutu = (min(xs) - pay, min(ys) - pay, max(xs) + pay, max(ys) + pay)
    r = np.asarray(eski[ad].crop(kutu), float) / 255; m = np.asarray(m.crop(kutu).filter(ImageFilter.GaussianBlur(9)), float) / 255
    kenar = (m > .04) & (m < .35)
    return np.clip(r / np.median(r[kenar], 0), 0, 1.5), m
def kutula(d, n):  # n x n kutu ortalaması
    c = np.cumsum(np.cumsum(np.pad(d, ((n, 0), (n, 0)) + ((0, 0),) * (d.ndim - 2), mode='edge'), 0), 1)
    return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n]) / n / n
def suluboya(d, n):  # Kuwahara: düz boya lekeleri, keskin kenar
    k = kutula(d, n); g = d.mean(-1); v = kutula(g ** 2, n) - kutula(g, n) ** 2
    en, iyi = np.full(g.shape, 9.), d.copy()
    for dy in (0, n - 1):
        for dx in (0, n - 1):
            kk, vv = np.roll(k, (-dy, -dx), (0, 1)), np.roll(v, (-dy, -dx), (0, 1)); s = vv < en; en[s] = vv[s]; iyi[s] = kk[s]
    return iyi
def adadan(ad):
    im = Image.open(os.path.join(KOK, ad + '_k.webp')).convert('RGBA'); pay = 60
    t = Image.new('RGBA', (im.width + 2 * pay, im.height + 2 * pay), (0, 0, 0, 0)); t.paste(im, (pay, pay)); d = np.asarray(t, float) / 255
    r, A = d[..., :3], d[..., 3]
    su = np.clip((r[..., 2] - r[..., 0]) * 6 - .15, 0, 1) * np.clip((r.max(-1) - r.min(-1)) * 6 - .3, 0, 1)
    K = np.clip((bul(A * (1 - bul(su, 2)), 2.5) - .42) * 6, 0, 1)
    dolu = r * A[..., None] + .6 * (1 - A[..., None])
    boya = suluboya(suluboya(dolu, 7), 5); g = dolu.mean(-1)
    cizgi = np.clip((bul(g, 3.2) - bul(g, .8)) * 13 - .30, 0, 1) * K
    gri = boya.mean(-1, keepdims=True); boya = gri + (boya - gri) * .78
    boya = np.clip(boya, 0, 1) ** .48 * .84 + .27                       # soluk, açık boya
    kiyi = np.clip(1 - np.abs(bul(K, 1.6) - .5) * 3.2, 0, 1)       # dış mürekkep çizgisi
    uzak = bul(K, 16); yikama = np.clip(uzak * 1.7, 0, 1) * (1 - K)
    o = np.ones_like(r) * (1 - .34 * yikama[..., None] * np.array([1, .52, .42]))
    for e, gg in ((.34, .5), (.20, .35), (.10, .22)):              # kıyıdaki dalga çizgileri
        dal = np.exp(-((uzak - e) / .012) ** 2) * (np.sin(np.arange(o.shape[1]) / 23 + e * 40)[None] * .5 + .5) * (1 - K); o *= (1 - gg * dal)[..., None]
    o = o * (1 - K[..., None]) + boya * K[..., None]
    m = np.clip(cizgi * .8 + kiyi * .75, 0, .88)[..., None]; o = o * (1 - m) + np.array([.27, .20, .15]) * m
    return o, np.clip(bul(np.pad(np.ones((A.shape[0] - 24, A.shape[1] - 24)), 12), 9), 0, 1)
sonuc = kagit.copy()
for r, sira in enumerate(CIZIM):
    for c, (ad, cokgen) in enumerate(sira):
        o, m = eskiden(ad, cokgen) if cokgen else adadan(ad)
        yy, xx = np.where(m > .5) if cokgen else np.where(np.abs(o - 1).sum(-1) > .25)
        bx0, bx1, by0, by1 = xx.min(), xx.max(), yy.min(), yy.max()
        k = min(CW * .78 / (bx1 - bx0), CH * (.70 if cokgen else .62) / (by1 - by0)); en, boy = round(o.shape[1] * k), round(o.shape[0] * k)
        yukle = lambda d: np.asarray(Image.fromarray(np.clip(d * 170, 0, 255).astype(np.uint8)).resize((en, boy), Image.LANCZOS), float) / 170
        o, m = yukle(o), np.clip(yukle(m), 0, 1)[..., None]
        px = round((c + .5) * CW - (bx0 + bx1) / 2 * k); py = round((r + .44) * CH - (by0 + by1) / 2 * k)
        a0, b0, a1, b1 = max(0, px), max(0, py), min(gw, px + en), min(gh, py + boy)
        d = (slice(b0 - py, b1 - py), slice(a0 - px, a1 - px)); y = (slice(b0, b1), slice(a0, a1))
        oo = 1 + (o[d] - 1) * .88                                   # hafif soluk
        sonuc[y] = sonuc[y] * (1 - m[d]) + np.clip(cizgisiz[y] * oo, 0, 250) * m[d]
tuval = Image.fromarray(np.clip(sonuc, 0, 255).astype(np.uint8))

# Hançerin ucu ve pusula denizin üstünde kalsın: köşede boyalı eşyanın çokgeni çerçeveden gelir
esya = Image.new('L', (W, H), 0); ciz = ImageDraw.Draw(esya)
for cokgen in ESYA: ciz.polygon([(x * W, y * H) for x, y in cokgen], fill=255)
esya = esya.crop((x0, y0, x1, y1))
ic = np.asarray(C.crop((x0, y0, x1, y1)), int); mavi = Image.fromarray(((ic[..., 2] - ic[..., 0] > -4) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
esya = Image.fromarray(np.where(np.asarray(mavi) > 0, 0, np.asarray(esya)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))
son = Image.composite(C.crop((x0, y0, x1, y1)), tuval, esya)
C.paste(son, (x0, y0))

# Kareleri Fırtına Güvertesi işlemesi ayırır: alt barın boyalı lacivert zemini ve pirinç kenarı (altbar_alt.webp),
# kesişimde kaptan portresi çerçevesinin perçinli elması, hücre köşelerinde panellerin ince pirinç gönyesi
YARI = 15                                                            # şeridin yarı eni (px)
bar = np.asarray(Image.open(os.path.join(KOK, '..', 'src', 'assets', 'hud', 'altbar_alt.webp')).convert('RGB'), float)
kes = np.median(bar[84:84 + YARI, 800:1100], 1); kes[:4] *= np.array([1.42, 1.18, 1.06, .8])[:, None]   # kenar: parlak → gölgeli pirinç
kes[5:] = kes[5:] * np.linspace(.85, .5, YARI - 5)[:, None] * .8 + kes[5:].mean(1, keepdims=True) * .1; kes[0] = (58, 38, 18); kes = np.concatenate([kes, kes[::-1]])                 # ortası derinleşir
def yipranma(uz): return 1 + (np.asarray(Image.fromarray((rng.random((1, uz // 7 + 2)) * 255).astype(np.uint8)).resize((uz, 1), Image.BICUBIC), float)[0] / 255 - .5) * .22
golge = Image.new('L', C.size, 0); gd = ImageDraw.Draw(golge)
sx = [x0 + gw * i / sut for i in range(sut + 1)]; sy = [y0 + gh * i / sat for i in range(sat + 1)]
for X in sx[1:-1]: gd.rectangle([X - YARI, y0, X + YARI, y1], fill=165)
for Y in sy[1:-1]: gd.rectangle([x0, Y - YARI, x1, Y + YARI], fill=165)
golge = golge.filter(ImageFilter.GaussianBlur(7)); ic_kare = Image.new('L', C.size, 0); ic_kare.paste(golge.crop((x0, y0, x1, y1)), (x0, y0))
C.paste((30, 20, 12), (0, 0), ic_kare)
T = np.asarray(C, float).copy()
for X in sx[1:-1]: X = round(X); T[y0:y1, X - YARI:X + YARI] = kes[None] * yipranma(gh)[:, None, None]
for Y in sy[1:-1]:
    Y = round(Y); T[Y - YARI:Y + YARI, x0:x1] = kes[:, None] * yipranma(gw)[None, :, None]
    for X in sx[1:-1]: X = round(X); T[Y - YARI + 4:Y + YARI - 4, X - YARI:X + YARI] = kes[YARI]; T[Y - YARI:Y + YARI, X - YARI + 4:X + YARI - 4] = kes[YARI]
C = Image.fromarray(np.clip(T, 0, 255).astype(np.uint8))
PIRINC = (150, 108, 48); gonye = Image.new('L', (W * 2, H * 2), 0); gd = ImageDraw.Draw(gonye)
for i in range(sut):
    for j in range(sat):
        for ex, yon in ((sx[i], 1), (sx[i + 1], -1)):
            for ey, yonY in ((sy[j], 1), (sy[j + 1], -1)):
                p, q = (ex + yon * (YARI + 7)) * 2, (ey + yonY * (YARI + 7)) * 2
                gd.line([(p + yon * 44, q), (p, q), (p, q + yonY * 44)], fill=235, width=5)
gonye = gonye.resize((W, H), Image.LANCZOS)
esya_tam = Image.new('L', C.size, 0); esya_tam.paste(esya, (x0, y0)); gonye = Image.fromarray(np.where(np.asarray(esya_tam) > 20, 0, np.asarray(gonye)).astype(np.uint8))
C.paste(PIRINC, (0, 0), gonye)
K = np.asarray(Image.open(os.path.join(KOK, 'kaptan-kart', 'flow', 'portre-cerceve.webp')).convert('RGB'), float)
Z, O = 70, 29; dy, dx = np.mgrid[-Z:Z + 1, -Z:Z + 1]                 # dört kollu elmas: yatay ve dikey parça köşegende birleşir
elmas = np.where((np.abs(dx) >= np.abs(dy))[..., None], K[np.clip(O + dy, 0, None), 650 + dx], K[714 + dy, np.clip(O + dx, 0, None)])
u, v = np.maximum(np.abs(dx), np.abs(dy)), np.minimum(np.abs(dx), np.abs(dy))
elmas_m = np.clip((7.5 + 31.5 * np.exp(-u / 27)) * np.clip((Z - u) / 26, 0, 1) ** .7 - v + 1, 0, 1)
def bas(p, m, mx, my, k):  # (mx,my) merkezli, gölgeli yapıştır
    n = round(p.shape[0] * k); im = Image.fromarray(np.clip(p * 1.12, 0, 255).astype(np.uint8)).resize((n, n), Image.LANCZOS)
    mm = Image.fromarray((m * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS); yer = (round(mx - n / 2), round(my - n / 2))
    g = Image.new('L', C.size, 0); g.paste(mm, (yer[0] + 1, yer[1] + 3)); C.paste((14, 12, 12), (0, 0), g.filter(ImageFilter.GaussianBlur(3)).point(lambda a: int(a * .7))); C.paste(im, yer, mm)
for i, X in enumerate(sx):
    for j, Y in enumerate(sy):
        ic_x, ic_y = 0 < i < sut, 0 < j < sat
        if ic_x or ic_y: bas(elmas, elmas_m, X, Y, .72 if ic_x and ic_y else .56)
C.save(cikti, quality=86, method=6)
print(C.size, os.path.getsize(cikti) // 1024, 'KB')
