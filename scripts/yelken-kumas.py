# Shark 7. yelken takımının kumaş atlası: armalı kare yelken, düz kare yelken, yüzgeç yelkeni, flama. Renk + kabartma + ışık.
# Kullanım: python yelken-kumas.py arma.jpg cikti-klasoru
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
arma, cik = sys.argv[1:3]; N = 1024
st = lambda a, c, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(c-a), 0, 1))
v, u = np.mgrid[0:N, 0:N].astype('f4')/(N-1)
rng = np.random.default_rng(7)
def gur(sx, sy, tohum): # yumuşak değer gürültüsü
    r = np.random.default_rng(tohum).random((sy, sx)).astype('f4')
    return np.asarray(Image.fromarray(r).resize((N, N), Image.BICUBIC))
orgu = (np.sin(u*N*np.pi/2.2)*np.sin(v*N*np.pi/2.2)*.5+.5)*.5 + rng.random((N, N)).astype('f4')*.5
def rampa(t, renk): # 0 seren, 1 etek
    d = np.linspace(0, 1, len(renk)); return np.stack([np.interp(t, d, [c[i] for c in renk]) for i in range(3)], -1)
GECE = [(.040, .082, .145), (.050, .112, .205), (.066, .165, .300), (.135, .390, .590), (.300, .680, .880)]
def bul(a, s): # kayan noktalı bulanıklık
    n = int(s*3)+1; k = np.exp(-np.arange(-n, n+1)**2/(2*s*s)); k /= k.sum()
    for ek in (0, 1): a = np.apply_along_axis(lambda q: np.convolve(np.pad(q, n, 'edge'), k, 'valid'), ek, a)
    return a.astype('f4')
def dikis(p, en): # dikişe uzaklık (panel 0..1)
    return np.minimum(p, 1-p)*en
def kare(panel=9):
    h = np.zeros((N, N), 'f4'); r = rampa(v + (gur(10, 4, 3)-.5)*.10, GECE)
    p = u*panel; k = np.floor(p); f = p-k
    ton = np.array([.93, 1.06, .97, 1.04, .95, 1.05, .98, 1.07, .94])[np.clip(k, 0, 8).astype(int)]
    # her kumaş eni hafif şişer, dikişte çöker
    h += .55*np.sin(np.pi*f)**.7
    d = dikis(f, N/panel)
    r *= (ton*(1-.62*st(3.2, .8, d))*(1-.22*st(16, 2, d)))[..., None]; r += (np.exp(-((d-4.6)/1.3)**2)*.035)[..., None]*np.array([.7, .95, 1.1])
    tek = ((v*N/7) % 1 > .42); r += (np.exp(-((d-8.5)/.9)**2)*tek*.045)[..., None]*np.array([.7, .95, 1.1])
    # gergi kıvrımları: dört köşeden ve seren bağlarından yayılır
    kiv = np.zeros_like(h)
    for cx, cy, g, t, n in ((0, 1.02, .95, 1.4, 9), (1, 1.02, .95, 1.4, 9), (0, -.02, .5, 2.3, 8), (1, -.02, .5, 2.3, 8)):
        dx, dy = np.abs(u-cx), np.abs(v-cy); a = np.arctan2(dy, dx+1e-4); m = np.hypot(dx, dy)
        kiv += np.sin(a*n*3.2+gur(5, 5, n)*4)*np.exp(-m*t*1.7)*st(.02, .12, m)*g
    bag = np.cos(u*np.pi*2*18)*np.exp(-v/.055)*.55
    h += kiv*.9 + bag*.5 + (gur(14, 22, 5)-.5)*.5
    r *= (1 + .26*kiv + .30*bag)[..., None]
    r *= (1 - .50*np.exp(-v/.045))[..., None]                          # serenin gölgesi
    r *= (.90 + .20*np.exp(-((v-.40)/.26)**2))[..., None]              # karnın ışığı
    # camadan bantları ve uçları
    for y in (.085,):
        b = st(.0125, .0105, np.abs(v-y)); r = r*(1-.30*b[..., None]); h += b*.28
        kb = np.exp(-((np.abs(v-y)-.0118)/.0012)**2); r += kb[..., None]*np.array([.05, .085, .11])
        uc = st(.0026, .0012, np.abs(((u*18) % 1)-.5)/18)*st(0, .004, v-y)*st(.052, .046, v-y); r += uc[..., None]*np.array([.16, .22, .27]); h += uc*.5
    # kenar: çelik bant + buz ipi
    e = np.minimum(u, 1-u); bant = st(.030, .027, e); r = r*(1-bant[..., None]) + (rampa(v, [(.060, .095, .135), (.125, .22, .31)])*(1+.25*np.sin((v*46)*np.pi*2)[..., None]*.4))*bant[..., None]
    ip = np.exp(-((e-.0335)/.0034)**2); r += ip[..., None]*np.array([.20, .40, .52]); h += ip*.7
    et = 1-v; b2 = st(.050, .046, et); r = r*(1-b2[..., None]) + np.array([.115, .215, .31])*(1+.35*st(.0, .04, et)[..., None])*b2[..., None]
    ip2 = np.exp(-((et-.054)/.0040)**2); r += ip2[..., None]*np.array([.26, .52, .66]); h += ip2*.8
    r *= (.955+.09*orgu)[..., None]; h += orgu*.07
    return r, h
def yuzgec(): # u: ön kenar 0 -> arka 1, v: tepe 0 -> dip 1
    r = rampa(np.clip(u*.72+v*.22+(gur(6, 8, 11)-.5)*.12, 0, 1), [(.042, .090, .160), (.058, .140, .250), (.105, .270, .440), (.290, .580, .760)]); h = np.zeros((N, N), 'f4')
    p = v*5; f = p-np.floor(p); d = dikis(f, N/5)
    h += .9*np.sin(np.pi*f)**.6; r *= ((1-.45*st(26, 3, d))*(1-.35*st(5, 1, d)))[..., None]; r += (np.exp(-((d-11)/2)**2)*.05)[..., None]*np.array([.7, 1, 1.15])
    kiv = np.sin((u*9+f*2+gur(5, 9, 12)*2)*np.pi)*(1-np.abs(2*f-1))*.5; h += kiv*.5; r *= (1+.16*kiv)[..., None]
    e = 1-u; b = st(.045, .041, e); r = r*(1-b[..., None])+np.array([.15, .30, .42])*b[..., None]; ip = np.exp(-((e-.050)/.005)**2); r += ip[..., None]*np.array([.24, .48, .62]); h += ip*.7
    r *= (1-.45*np.exp(-u/.06))[..., None]*(.955+.09*orgu)[..., None]; return r, h+orgu*.07
def flama(): # v .64-.86 flama, .90-1 kemik ve çelik
    r = rampa(1-u, [(.055, .125, .220), (.090, .240, .400), (.240, .540, .720)]); y = np.abs(v-.75)/.11
    ip = np.exp(-((y-.80)/.05)**2); r += ip[..., None]*np.array([.24, .50, .64]); h = .4*np.sin(u*14)+ip*.4
    s = v > .895; k = rampa(u, [(.17, .42, .58), (.36, .68, .84), (.58, .88, 1.)]); r = np.where(s[..., None], k, r); return r, h*(~s)
def armala(r, h):
    im = Image.open(arma).convert('RGB').resize((N, N), Image.LANCZOS); ks = np.asarray(im.filter(ImageFilter.GaussianBlur(2))).max(-1)
    m = Image.fromarray(np.where(ks > 20, 255, 0).astype('u1')).convert('L'); ImageDraw.floodfill(m, (2, 2), 128)
    dis = Image.fromarray(np.where(np.asarray(m) == 128, 0, 255).astype('u1'))
    ys, xs = np.where(np.asarray(dis) > 0); kut = (xs.min()-6, ys.min()-6, xs.max()+6, ys.max()+6); print('arma kutusu', kut)
    # yelken eninden kısa olduğu için arma dokuda yatay daraltılır: gemide gerçek oranında görünür
    H = int(N*.87); W = int(H*(kut[2]-kut[0])/(kut[3]-kut[1])/1.36); x0 = (N-W)//2; y0 = int(N*.085)
    a = np.zeros((N, N, 3), 'f4'); al = np.zeros((N, N), 'f4')
    a[y0:y0+H, x0:x0+W] = np.asarray(im.crop(kut).resize((W, H), Image.LANCZOS)).astype('f4')/255
    al[y0:y0+H, x0:x0+W] = np.asarray(dis.filter(ImageFilter.GaussianBlur(1)).crop(kut).resize((W, H), Image.LANCZOS)).astype('f4')/255
    hale = np.asarray(Image.fromarray((al*255).astype('u1')).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(7))).astype('f4')/255
    L = a @ np.array([.3, .59, .11], 'f4')
    b = np.stack([np.interp(L, [0, .12, .35, .62, .85, 1], q) for q in ([.012, .022, .10, .36, .62, .76], [.026, .060, .29, .66, .88, .95], [.045, .115, .45, .82, .98, 1.])], -1)
    # ağız içi: gövdedeki gibi dipten gelen buz ışığı
    Y, X = np.mgrid[0:N, 0:N].astype('f4'); ex, ey = ((X-x0)/W-.498)/.175, ((Y-y0)/H-.617)/.19; agiz = st(1.02, .86, np.hypot(ex, ey))*st(.16, .06, L)
    isi = np.exp(-(ex**2*1.1+(ey-.95)**2*1.5)); b = b*(1-agiz[..., None]) + (np.array([.004, .020, .055])+isi[..., None]*np.array([.02, .27, .50]))*agiz[..., None]
    kum = np.clip(r.mean(-1)/(bul(r.mean(-1), 40)+1e-4), .55, 1.35) # dikiş ve kıvrım armadan da geçer
    r = r*(1-.72*hale*(1-al))[..., None]; r = r*(1-al[..., None]) + b*(.35+.65*kum)[..., None]*al[..., None]; h = h + L*al*.35
    goz = al*st(.10, .28, a[..., 2]-a[..., 0])*st(.6, .85, a[..., 2]) + agiz*isi*.10
    return r, h, goz
def kabart(h, g): # yükseklikten yön dokusu
    h = bul(h, .8); dx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*g; dy = (np.roll(h, -1, 0)-np.roll(h, 1, 0))*g
    dx[:, [0, -1]] = 0; dy[[0, -1]] = 0; n = np.stack([-dx, dy, np.ones_like(h)], -1); return n/np.linalg.norm(n, axis=-1, keepdims=True)*.5+.5
def main():
    r1, h1 = kare(); r0, h0, goz = armala(r1.copy(), h1.copy()); r2, h2 = yuzgec(); r3, h3 = flama()
    at = lambda a, b, c, d: np.concatenate([np.concatenate([a, b], 1), np.concatenate([c, d], 1)], 0)
    yaz = lambda a, ad, boy, q: Image.fromarray((np.clip(a, 0, 1)*255).astype('u1')).resize((boy, boy), Image.LANCZOS).save(f'{cik}/{ad}.webp', quality=q)
    yaz(at(r0, r1, r2, r3), 'shark-yelken', 2048, 92); yaz(at(*[kabart(h, 7) for h in (h0, h1, h2, h3)]), 'shark-yelken-kabarti', 1024, 92)
    z = np.zeros_like(r1); yaz(at(goz[..., None]*np.array([.35, .85, 1.]), z, z, z), 'shark-yelken-isik', 512, 88)
main()
