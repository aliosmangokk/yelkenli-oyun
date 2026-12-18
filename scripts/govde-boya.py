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
buz = ton(k, [(.02, .065, .105), (.14, .37, .53), (.50, .81, .96)]) # baş ve toplar: buz mavisi
ahsap = ton(k, [(.02, .024, .032), (.115, .13, .155), (.40, .45, .52)])
guverte = ton(k, [(.03, .034, .042), (.165, .18, .205), (.44, .48, .54)])
deri = bas * st(.335, .355, Z) * st(.235, .22, Y) * (1-dis) # diş eti ve çene derisi koyu kalır, dişler öne çıkar
kemik = ton(st(.2, .6, L), [(.42, .45, .47), (.80, .84, .86), (.97, .98, .97)])
def gurultu(x, y, z): # 3B değer gürültüsü: doku adalarında dikiş yapmaz
    i = [np.floor(v).astype('i8') for v in (x, y, z)]; f = [v-np.floor(v) for v in (x, y, z)]; f = [v*v*(3-2*v) for v in f]; t = 0
    for a in (0, 1):
        for e in (0, 1):
            for d in (0, 1): h = ((i[0]+a)*73856093 ^ (i[1]+e)*19349663 ^ (i[2]+d)*83492791)*2654435761 & 0xffffffff; t = t + (((h ^ h >> 15) & 1023)/1023.)*(f[0] if a else 1-f[0])*(f[1] if e else 1-f[1])*(f[2] if d else 1-f[2])
    return t
# Boyun geçişi: buz tahtanın damarı boyunca kıça yürür, başın arkası da siyah çeliğe iner; iki renk ortada buluşur
damar = gurultu(gx*.9, gy*5, gz*2)*.6 + gurultu(gx*2.6, gy*14, gz*6)*.4
dis_yuz = st(.05, .3, N[..., 0]*np.sign(X)) # yalnız dışa bakan borda: küpeşte içi ve merdiven yanı lekelenmez
don = st(-9.5, 1.2, gx + (damar-.5)*6)**1.1 * dis_yuz * (1-bas) * (1-guv) * st(.75, .5, np.abs(N[..., 1])) * ((gy < 4.3) | (gx < 3)) * (gz > 2)
ara = ton(k, [(.018, .05, .08), (.095, .235, .34), (.42, .72, .88)]); boyun = st(12.4, 7.2, gx + (damar-.5)*1.2)*.85 # burundan enseye tek uzun geçiş
kiris = st(6.95, 7.1, gx)*st(7.7, 7.6, gx)*(gy > 4.45)*.8; guv = guv*(1-kiris)
ahsap = ahsap + (ara-ahsap)*np.maximum(don*.9, kiris)[..., None]; buz = buz + (ara-buz)*boyun[..., None]
karin = st(-9., 7.4, gx + (damar-.5)*5)*st(2., .5, gy)*(np.abs(N[..., 1]) < .97)*st(11.8, 9.8, gx) # boğaz derisi karna iner: çene altı siyaha kesilmez
ahsap = ahsap + (ara-ahsap)*(karin*.95)[..., None]
kir = st(-3., 7.3, gx + (damar-.5)*5)**2. * (gy > 2.4)*.7 # ön güverteye kırağı: damar boyunca söner
guverte = guverte + (ara-guverte)*kir[..., None]
r = ahsap*(1-guv[..., None]) + guverte*guv[..., None]
r = r*(1-bas[..., None]) + buz*bas[..., None]; top = np.zeros_like(L)
for x, y0, z0, z1 in ((2.1, 3.62, 1.25, 3.1), (-.5, 3.72, 1.65, 3.1), (-2.78, 3.74, 2.5, 3.15)): top = np.maximum(top, st(.30, .24, np.abs(gx-x))*st(y0-.04, y0, gy)*st(4.3, 4.2, gy)*(gz > z0)*(gz < z1))
r = r*(1-top[..., None]) + ton(k, [(.02, .065, .105), (.16, .42, .6), (.58, .94, 1.1)])*top[..., None]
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
# Tek akış: gövde baştan kıça aynı hatta iner. Orta gövde daralır; su hattı ve omurga çeneden yumuşak açılır. Aynı eğri kopekKic.js'te: en/kalk
def yuzey(ad): return j['accessors'][j['meshes'][0]['primitives'][0]['attributes'][ad]]
aP, aN = yuzey('POSITION'), yuzey('NORMAL'); P = np.frombuffer(bv(aP['bufferView']), 'f4').reshape(-1, 3).copy(); nb = np.frombuffer(bv(aN['bufferView']), 'i1').reshape(-1, 4).copy()
def en(x, y): # genişlik çarpanı: alt=1 su altı, ust=1 küpeşte hizası
    alt = st(1.8, -.2, y); ust = st(2.6, 4., y); return 1 - (.235+.045*alt)*st(-10., -3.2, x)*st(8.6+.6*alt+.8*ust, 4.2+2.4*alt, x)
kalk = lambda x, y: .10*st(2.5, 7.4, x)*st(10.4, 7.8, x)*np.maximum(0, 1.2-y)**2 # omurganın burnu yukarı süzülür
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
px, py, pz = -P[:, 2]*27+1.2, P[:, 1]*27-2.2, P[:, 0]*27; e = .01; tur = lambda g, i: (g(px+e*(i == 0), py+e*(i == 1))-g(px-e*(i == 0), py-e*(i == 1)))/(2*e)
f = en(px, py); v = nb[:, :3]/127.; nz = v[:, 0]/f; ny = (v[:, 1]-pz*tur(en, 1)*nz)/(1+tur(kalk, 1)); nx = -v[:, 2]-tur(kalk, 0)*ny-pz*tur(en, 0)*nz
v = np.c_[nz, ny, -nx]; v /= np.linalg.norm(v, axis=1, keepdims=True)+1e-9
P[:, 1] += kalk(px, py)/27; P[:, 0] *= f; nb[:, :3] = np.round(v*127); aP['min'] = [float(q) for q in P.min(0)]; aP['max'] = [float(q) for q in P.max(0)]
yeni = {aP['bufferView']: P.astype('f4').tobytes(), aN['bufferView']: nb.tobytes(), j['images'][src]['bufferView']: kaydet(r, S, 92)}; ek = kaydet(isik, 1024, 90)
cikti, yer = [], 0
for i, v in enumerate(j['bufferViews']):
    d = yeni.get(i) or bv(i); v['byteOffset'] = yer; v['byteLength'] = len(d); v['buffer'] = 0; d += b'\0'*(-len(d) % 4); cikti.append(d); yer += len(d)
j['bufferViews'].append({'buffer': 0, 'byteOffset': yer, 'byteLength': len(ek)}); ek += b'\0'*(-len(ek) % 4); cikti.append(ek); yer += len(ek)
j['images'].append({'name': 'Isik', 'bufferView': len(j['bufferViews'])-1, 'mimeType': 'image/jpeg'}); j['textures'].append({'sampler': 0, 'source': len(j['images'])-1})
m = j['materials'][0]; m['emissiveTexture'] = {'index': len(j['textures'])-1}; m['emissiveFactor'] = [1, 1, 1]; j['buffers'] = [{'byteLength': yer}]
s = json.dumps(j, separators=(',', ':')).encode(); s += b' '*(-len(s) % 4)
open(cik, 'wb').write(b'glTF'+struct.pack('<II', 2, 28+len(s)+yer)+struct.pack('<I', len(s))+b'JSON'+s+struct.pack('<I', yer)+b'BIN\0'+b''.join(cikti))
print('suY', round(float(P[:, 1].min())*27-2.2, 3), 'goz', int((goz > .3).sum()), 'dis', int((dis > .5).sum()), 'bogaz', int((ic > .3).sum()), 'MB', round((28+len(s)+yer)/1e6, 2))
