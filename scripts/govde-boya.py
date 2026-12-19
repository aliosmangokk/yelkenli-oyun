# Pişmiş gölgeyi ve renk düzenini gövde dokusuna işler, göz/boğaz ışığını ayrı doku olarak GLB'ye ekler.
# Kullanım: python govde-boya.py girdi.glb golge.bin cikti.glb
import sys, json, struct, io, numpy as np
from PIL import Image, ImageFilter
gir, golge, cik = sys.argv[1:4]
b = open(gir, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); B = b[28+n:]
pbr = j['materials'][0]['pbrMetallicRoughness']; src = j['textures'][pbr['baseColorTexture']['index']]['source']
bv = lambda i: B[j['bufferViews'][i].get('byteOffset', 0):][:j['bufferViews'][i]['byteLength']]
im = Image.open(io.BytesIO(bv(j['images'][src]['bufferView']))).convert('RGB'); S = im.size[0]
H = np.fromfile(golge, 'f4').reshape(S, S, 8); dolu = np.abs(H[..., 5:]).sum(-1) > 0
for _ in range(10): # ada kenarları dışa taşar: uzakta dikiş görünmez
    bos = ~dolu
    for ek, yon in ((0, 1), (0, -1), (1, 1), (1, -1)):
        k = np.roll(dolu, yon, ek) & bos & ~dolu; H[k] = np.roll(H, yon, ek)[k]; dolu = dolu | k
H[..., 4] *= -1; H[..., 7] *= -1 # modelin pruvası -z yönündedir
ya, ge, X, Y, Z = [H[..., i] for i in range(5)]; N = H[..., 5:]
st = lambda a, c, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(c-a), 0, 1))
c = np.asarray(im).astype('f4')/255; L = c[..., 0]*.3 + c[..., 1]*.59 + c[..., 2]*.11
yum = np.asarray(Image.fromarray((L*255).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype('f4')/255
L = np.clip(L + (L-yum)*1.3, .01, 1)                      # çizgi ve perçinler keskinleşir
bas = st(.195, .235, Z) * (1 - st(.262, .270, Y)*st(.262, .25, Z)); mavi = st(.10, .25, c[..., 2]-c[..., 0])
gx, gy, gz = Z*27+1.2, Y*27-2.2, np.abs(X)*27 # gövde metresi
bas *= 1 - ((gx < 7.32) & (gy > 4.2)); bas = np.maximum(bas, st(7.3, 7.5, gx)*(1-((gz > 2.08) & (gy > 4.5) & (gx < 8.2)))) # güverte ve kasara ahşap, ense kesintisiz deri
goz = mavi * st(.05, .035, np.sqrt((Z-.389)**2 + (Y-.265)**2))
duz = np.asarray(im.filter(ImageFilter.GaussianBlur(2.5))).astype('f4')/255; dl = duz @ np.array([.3, .59, .11], 'f4')
dis = bas * st(.47, .56, dl) * st(.10, .05, duz[..., 0]-duz[..., 2]) * st(.345, .365, Z) * st(.245, .235, Y) * (1-mavi)
guv = st(.6, .85, N[..., 1]) * (1-bas) * st(.125, .135, .164-np.abs(X)+.12) * st(.10, .13, Y)
def ton(k, renkler):
    k = np.clip(k, 0, 1)[..., None]; r = [np.array(x, 'f4') for x in renkler]
    return np.where(k < .5, r[0]+(r[1]-r[0])*k*2, r[1]+(r[2]-r[1])*(k*2-1))
# Kaydırılan güverte topunun pişmiş gölgesi: eski yerinden silinir, yeni yerine konur
yer = (gy > 3.3) & (gy < 3.56) & (N[..., 1] > .6) & (gz > 1.4) & (gz < 3.2); izi = lambda x: yer * st(.52, .36, np.abs(gx-x)) * st(1.5, 1.7, gz)
ornek = yer & ((np.abs(gx-.45) < .3) | (np.abs(gx-1.2) < .3)); print('golge izi', int((izi(-.49) > .5).sum()), 'ornek', int(ornek.sum()), 'eski/ornek', [round(float(np.median(q[m])), 2) for q in (ya, ge, L) for m in (izi(-.49) > .9, ornek)])
for q in (ya, ge, L):
    hedef = float(np.median(q[ornek])); t = izi(-.49); q += np.maximum(0, hedef-q)*t*(.9 if q is not L else .6)
for q in (ya, ge): q *= 1-.6*izi(-.87)
k = np.clip((L-.06)/.42, 0, 1)
buz = ton(k, [(.022, .072, .118), (.155, .405, .575), (.54, .85, .99)]) # baş: V2'deki canlı açık buz mavisi
ahsap = ton(k, [(.020, .026, .036), (.115, .135, .165), (.40, .46, .54)])
guverte = ton(k, [(.030, .036, .046), (.165, .185, .215), (.45, .50, .57)])
deri = bas * st(.335, .355, Z) * st(.235, .22, Y) * (1-dis) # diş eti ve çene derisi koyu kalır, dişler öne çıkar
kemik = ton(st(.2, .6, L), [(.42, .45, .47), (.80, .84, .86), (.97, .98, .97)])
def gurultu(x, y, z): # 3B değer gürültüsü: doku adalarında dikiş yapmaz
    i = [np.floor(v).astype('i8') for v in (x, y, z)]; f = [v-np.floor(v) for v in (x, y, z)]; f = [v*v*(3-2*v) for v in f]; t = 0
    for a in (0, 1):
        for e in (0, 1):
            for d in (0, 1): h = ((i[0]+a)*73856093 ^ (i[1]+e)*19349663 ^ (i[2]+d)*83492791)*2654435761 & 0xffffffff; t = t + (((h ^ h >> 15) & 1023)/1023.)*(f[0] if a else 1-f[0])*(f[1] if e else 1-f[1])*(f[2] if d else 1-f[2])
    return t
# V3 Buz Mavisi Akışı: önden arkaya canlı buz mavisinden koyu çeliğe pürüzsüz geçiş (V2'nin sevilen açık buz mavisi tonu)
damar = gurultu(gx*.85, gy*4.6, gz*2)*.6 + gurultu(gx*2.4, gy*13, gz*6)*.4
dis_yuz = st(.05, .3, N[..., 0]*np.sign(X)) # yalnız dışa bakan borda: küpeşte içi ve merdiven yanı lekelenmez
don = st(-10.8, 5.8, gx + (damar-.5)*5.5)**1.15 * dis_yuz * (1-bas) * (1-guv) * st(.78, .48, np.abs(N[..., 1])) * ((gy < 4.5) | (gx < 3.5)) * (gz > 1.8)
ara = ton(k, [(.020, .060, .098), (.125, .315, .455), (.48, .80, .96)]); boyun = st(12.6, 7.0, gx + (damar-.5)*1.4)*.78 # burundan enseye parlak buz geçişi
kiris = st(6.95, 7.1, gx)*st(7.7, 7.6, gx)*(gy > 4.45)*.85; guv = guv*(1-kiris)
ahsap = ahsap + (ara-ahsap)*np.maximum(don*.94, kiris)[..., None]; buz = buz + (ara-buz)*boyun[..., None]
karin = st(-10.5, 7.6, gx + (damar-.5)*5)*st(2.2, .45, gy)*(np.abs(N[..., 1]) < .97)*st(11.8, 9.8, gx) # boğaz buz mavisi karından arkaya akar
ahsap = ahsap + (ara-ahsap)*(karin*.95)[..., None]
kir = st(-5.5, 7.4, gx + (damar-.5)*4.5)**1.65 * (gy > 2.4)*.72 # ön güverteye açık buz kırağısı
guverte = guverte + (ara-guverte)*kir[..., None]
r = ahsap*(1-guv[..., None]) + guverte*guv[..., None]
r = r*(1-bas[..., None]) + buz*bas[..., None]; top = np.zeros_like(L)
for x, y0, z0, z1 in ((2.1, 3.62, 1.25, 3.1), (-.5, 3.72, 1.65, 3.1), (-2.78, 3.74, 2.5, 3.15)): top = np.maximum(top, st(.30, .24, np.abs(gx-x))*st(y0-.04, y0, gy)*st(4.3, 4.2, gy)*(gz > z0)*(gz < z1))
r = r*(1-top[..., None]) + ton(k, [(.025, .075, .12), (.18, .45, .64), (.60, .94, 1.08)])*top[..., None]
r = r*(1-.45*deri[..., None]); r = r*(1-dis[..., None]) + kemik*dis[..., None]
g = np.clip(ya, 0, 1)**.75*.62 + np.clip(ge, 0, 1)**.6*.38; g = .16 + .84*g; g = g + (1-g)*dis*.55; g = g + np.maximum(0, .8-g)*karin*.8
r = r*g[..., None]; r = r*(1+1.5*karin*(1-dis))[..., None] # karın aşağı baktığı için az ışık alır, renk telafi eder
# Boğaz ışığı: içeriden gelen buz mavisi, yalnız ağzın içine bakan yüzeyler alır
O = np.array([0, .17, .345], 'f4'); d = O - H[..., 2:5]; u = np.sqrt((d*d).sum(-1)) + 1e-6
bak = np.clip((N*d).sum(-1)/u, 0, 1); ic = bas * bak**.7 * np.exp(-(u/.12)**2) * st(.85, .45, ge)
isik = np.clip(ic*1.9, 0, 1)[..., None]*np.array([.30, .70, .84]) + np.clip(ic*1.6-.7, 0, 1)[..., None]*np.array([.5, .3, .16])
isik = isik*(.45+.9*np.clip(L/.3, 0, 1.2))[..., None] + goz[..., None]*(np.array([.12, .62, 1.])*.75 + st(.4, .75, L)[..., None]*np.array([.6, .5, .3]))
def kaydet(a, boy, q):
    f = io.BytesIO(); i = Image.fromarray((np.clip(a, 0, 1)*255).astype('u1'))
    (i if boy == S else i.resize((boy, boy), Image.LANCZOS)).save(f, 'JPEG', quality=q, subsampling=0); return f.getvalue()
# V3 Tek Akış: burundan kıç aynasına pürüzsüz yırtıcı kalyon eğrisi (kafa şişkinliği ve kıç kulak çıkıntısı yok; kopekKic.js enCarpan/yYeni ile birebir aynı!)
def yuzey(ad): return j['accessors'][j['meshes'][0]['primitives'][0]['attributes'][ad]]
aP, aN = yuzey('POSITION'), yuzey('NORMAL'); P = np.frombuffer(bv(aP['bufferView']), 'f4').reshape(-1, 3).copy(); nb = np.frombuffer(bv(aN['bufferView']), 'i1').reshape(-1, 4).copy()
def en(x, y): # partition-of-unity genişlik çarpanı (%15 inceltilmiş atletik yırtıcı gövde; kopekKic.js ile birebir aynı!)
    alt = st(2.2, -.4, y); ust = st(2.8, 4.6, y)
    t_bas = st(6.6, 9.6, x); t_kic = st(-7.0, -10.0, x)
    w_bas = .895 - .040*st(9.6, 14.2, x)
    w_orta = .875 + .028*alt - .022*ust
    w_kic = (.815 + .022*alt) * (1 - .050*st(-8.1, -9.1, x)*st(-11.7, -10.4, x))
    dar = .85 + .025*st(8.5, 13.5, x) # gövde tam %15 daralır, burun ucu orantılı keskin kalır
    bel = 1 - .115*st(-10.2, -2.6, x)*st(8.8, 2.2, x) # ince bel: orta gövdenin tombulluğu alınır, baş ve kıç aynı kalır
    # Oran: baş irileşir, yanak-omuz-borda tek eğri olur (çene altı ve küpeşte hizasındaki çöküntü dolar), yan kamaralar gövdeye gömülür
    oran = 1 + .09*st(5.4, 9.2, x) + .08*st(9.5, 13.5, x) - .06*st(-7.2, -8.6, x)*st(2.2, 3.0, y)*st(5.9, 5.2, y) + .10*st(1.8, .2, y)*st(5.6, 8.2, x)*st(11.8, 9.6, x) + .10*ust*st(5.0, 7.2, x)*st(9.6, 8.0, x) + .075*st(4.9, 6.9, x)*st(8.7, 7.2, x) - .02*st(7.6, 8.6, x)*st(10.6, 9.4, x)
    return (w_orta*(1 - t_bas - t_kic) + w_bas*t_bas + w_kic*t_kic) * dar * bel * oran
def y_yeni(x, y): # alçak yırtıcı siluet (.885) + yükselen pruva + heybetli kıç kasarası
    y0 = -2.2 + (y + 2.2)*.885
    pruva = .42*st(2.8, 13.8, x)**1.35 + .12*st(2.5, 7.5, x)*st(10.8, 7.8, x)*np.maximum(0, 1.2-y)**2
    kic_yuk = .05*st(-4.5, -12.0, x)**1.4 - .10*np.maximum(0, y0-2.6)*st(-3.8, -7.5, x) # kıç kasarası alçak: baş öne çıkar
    return y0 + pruva + kic_yuk + (y0 - 2.1)*.11*st(6.8, 10.6, x) # baş aynı oranda yükselir
kalk = lambda x, y: y_yeni(x, y) - y
# Güverte topları dışarı çıkan ağızların tam arkasına alınır (ayrı parçalardır; gövde köşesi oynamaz). Ağız yerleri: kopekKic.js USTTOP
ix = j['accessors'][j['meshes'][0]['primitives'][0]['indices']]; ucg = np.frombuffer(bv(ix['bufferView']), {5123: 'u2', 5125: 'u4'}[ix['componentType']])[:ix['count']].reshape(-1, 3)
_, es = np.unique(np.round(P*27, 3), axis=0, return_inverse=True); es = es.ravel(); F = es[ucg]; kok = np.arange(es.max()+1)
while True:
    y2 = kok.copy(); enk = kok[F].min(1)
    for q in range(3): np.minimum.at(y2, F[:, q], enk)
    y2 = y2[y2]
    if (y2 == kok).all(): break
    kok = y2
kok = kok[es]
for x0, x1, y0, y1, z0, z1, dx in ((-.86, -.18, 3.45, 4.14, 1.7, 3.08, -.376), (1.78, 2.44, 3.32, 3.98, 1.29, 3.04, -.046)):
    ic2 = (-P[:, 2]*27+1.2 > x0) & (-P[:, 2]*27+1.2 < x1) & (P[:, 1]*27-2.2 > y0) & (P[:, 1]*27-2.2 < y1) & (np.abs(P[:, 0])*27 > z0) & (np.abs(P[:, 0])*27 < z1)
    disi = np.zeros(len(P), bool); disi[kok[~ic2]] = True; sec = ic2 & ~disi[kok]; P[sec, 2] -= dx/27; print('guverte topu', int(sec.sum()))
# Ense duvarı kalkar: ön kasaranın korkuluğu, babaları ve köşe kancaları ayrı parçalardır, sökülür (yerini kopekKic.js'teki sırt alır)
wx, wy = -P[:, 2]*27+1.2, P[:, 1]*27-2.2; tk = kok[ucg[:, 0]]; at = np.zeros(len(ucg), bool)
for q in np.unique(tk):
    m = tk == q; i = ucg[m]; x0, x1, y0 = wx[i].min(), wx[i].max(), wy[i].min()
    if x0 > 3.5 and x1 < 8.2 and y0 > 3.8 and not (3.68 < x0 and x1 < 3.83) and not (x0 > 3.6 and y0 < 4.3 and x1 > 7.4 and x0 < 3.7): at |= m
print('sokulen ucgen', int(at.sum())); ucg0 = ucg; ucg = ucg[~at]; ix['count'] = int(ucg.size)
for q in np.unique(tk): # uzun küpeşte kalasının ön ucu yanağın içine yatar, dışarı çıkıntı bırakmaz
    i = np.unique(ucg0[tk == q]); t = st(6.7, 7.3, wx[i])
    if wx[i].min() < -11 and wx[i].max() > 7.3 and wy[i].min() > 3.8: P[i, 1] -= .42*t/27; P[i, 0] *= 1-.10*t
# Gövde yüzeyi tablosu + pruva düzeltmesi: yanak-boyun-borda genişliği boydan boya yumuşatılır (kopekKic.js aynı dosyayı okur)
def yay1(a, s, ek): # gauss
    r = int(s*3+1); w = np.exp(-.5*(np.arange(-r, r+1)/s)**2); w /= w.sum(); a = np.pad(a, [(r, r) if k == ek else (0, 0) for k in range(2)], mode='edge')
    return np.apply_along_axis(lambda v: np.convolve(v, w, 'valid'), ek, a)
TX, TY, TA = np.arange(0, 12.01, .2), np.arange(-2.4, 5.21, .2), .2
hk = np.isin(tk[~at], [kok[ucg].ravel()[np.argmax(wx[ucg].ravel())], kok[ucg].ravel()[np.argmin(wy[ucg].ravel())]]); U = np.stack([wx, wy, np.abs(P[:, 0])*27], 1)[ucg[hk]]
q = np.random.default_rng(1).dirichlet([1, 1, 1], (len(U), 400)); Q = np.einsum('tkc,tcd->tkd', q, U).reshape(-1, 3)
Zt = np.zeros((len(TX), len(TY))); i, k = np.round((Q[:, 0]-TX[0])/TA).astype(int), np.round((Q[:, 1]-TY[0])/TA).astype(int); m = (i >= 0) & (i < len(TX)) & (k >= 0) & (k < len(TY)); np.maximum.at(Zt, (i[m], k[m]), Q[m, 2])
from itertools import product
def morf(a, n, f): return np.stack([np.roll(a, s, 1) for s in range(-n, n+1)]).__getattribute__(f)(0)
Zt = np.minimum(Zt, morf(morf(Zt, 2, 'min'), 2, 'max')+.06) # raf ve kapaklar yüzey sayılmaz
Zy = yay1(yay1(Zt, .9, 0), .7, 1); gX, gY = np.meshgrid(TX, TY, indexing='ij')
W = Zt*en(gX, gY); hedef = yay1(yay1(W, 1.8/TA, 0), .25/TA, 1); oran = np.where(W > .25, hedef/np.maximum(W, .25), 1)
w = st(2.0, 4.6, gX)*st(11.2, 9.4, gX)*st(2.7, 1.3, gY); DUZ = yay1(yay1(1+(np.clip(oran, .5, 1.55)-1)*w, 1.0, 0), .8, 1)
Zy, DUZ = np.round(Zy, 3), np.round(DUZ, 4); open('client/src/render/kopekYuzey.json', 'w').write(json.dumps({'x0': 0, 'y0': -2.4, 'a': TA, 'ny': len(TY), 'z': Zy.ravel().tolist(), 'd': DUZ.ravel().tolist()}, separators=(',', ':')))
def tablo(T, x, y):
    u, v = np.clip((x-TX[0])/TA, 0, len(TX)-1.001), np.clip((y-TY[0])/TA, 0, len(TY)-1.001); i, k = u.astype(int), v.astype(int); u, v = u-i, v-k
    return (T[i, k]*(1-v)+T[i, k+1]*v)*(1-u) + (T[i+1, k]*(1-v)+T[i+1, k+1]*v)*u
en0 = en; en = lambda x, y: en0(x, y)*tablo(DUZ, x, y)
px, py, pz = -P[:, 2]*27+1.2, P[:, 1]*27-2.2, P[:, 0]*27; e = .01; tur = lambda g, i: (g(px+e*(i == 0), py+e*(i == 1))-g(px-e*(i == 0), py-e*(i == 1)))/(2*e)
f = en(px, py); v = nb[:, :3]/127.; nz = v[:, 0]/f; ny = (v[:, 1]-pz*tur(en, 1)*nz)/(1+tur(kalk, 1)); nx = -v[:, 2]-tur(kalk, 0)*ny-pz*tur(en, 0)*nz
v = np.c_[nz, ny, -nx]; v /= np.linalg.norm(v, axis=1, keepdims=True)+1e-9
# Boy oranı: orta gövde %8, ense daha çok kısalır; baş %13 uzar (kopekKic.js xKisa ile birebir aynı!)
x_kisa = lambda x: x - .08*np.clip(x + 8, 0, 13.8) - 1.3*st(6.3, 11.3, x) + .13*np.maximum(0, x - 10.6)
v[:, 2] /= (x_kisa(px+e) - x_kisa(px-e))/(2*e); v /= np.linalg.norm(v, axis=1, keepdims=True)+1e-9; P[:, 2] += (px - x_kisa(px))/27
P[:, 1] += kalk(px, py)/27; P[:, 0] *= f; nb[:, :3] = np.round(v*127); aP['min'] = [float(q) for q in P.min(0)]; aP['max'] = [float(q) for q in P.max(0)]
yeni = {ix['bufferView']: ucg.astype({5123: '<u2', 5125: '<u4'}[ix['componentType']]).tobytes(), aP['bufferView']: P.astype('f4').tobytes(), aN['bufferView']: nb.tobytes(), j['images'][src]['bufferView']: kaydet(r, S, 92)}; ek = kaydet(isik, 1024, 90)
cikti, yer = [], 0
for i, v in enumerate(j['bufferViews']):
    d = yeni.get(i) or bv(i); v['byteOffset'] = yer; v['byteLength'] = len(d); v['buffer'] = 0; d += b'\0'*(-len(d) % 4); cikti.append(d); yer += len(d)
j['bufferViews'].append({'buffer': 0, 'byteOffset': yer, 'byteLength': len(ek)}); ek += b'\0'*(-len(ek) % 4); cikti.append(ek); yer += len(ek)
j['images'].append({'name': 'Isik', 'bufferView': len(j['bufferViews'])-1, 'mimeType': 'image/jpeg'}); j['textures'].append({'sampler': 0, 'source': len(j['images'])-1})
m = j['materials'][0]; m['emissiveTexture'] = {'index': len(j['textures'])-1}; m['emissiveFactor'] = [1, 1, 1]; j['buffers'] = [{'byteLength': yer}]
s = json.dumps(j, separators=(',', ':')).encode(); s += b' '*(-len(s) % 4)
open(cik, 'wb').write(b'glTF'+struct.pack('<II', 2, 28+len(s)+yer)+struct.pack('<I', len(s))+b'JSON'+s+struct.pack('<I', yer)+b'BIN\0'+b''.join(cikti))
print('boy', round(float(np.ptp(P[:, 2]))*27, 3), 'orta', round(float(-(P[:, 2].max()+P[:, 2].min())/2)*27+1.2, 3)); print('suY', round(float(P[:, 1].min())*27-2.2, 3), 'goz', int((goz > .3).sum()), 'dis', int((dis > .5).sum()), 'bogaz', int((ic > .3).sum()), 'MB', round((28+len(s)+yer)/1e6, 2))
