"""Paladin parça takımı. Çalıştır: Blender -b -P tools/blender-kalip/paladin.py -- <çıktı.js> <doku öneki>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kalip as K; from kalip import *
JS, PNG = sys.argv[sys.argv.index('--') + 1:][:2]
baslat(); goruntuler(); pi = math.pi
malzeme('gumus', hx('#dde8f4'), hx('#ffffff'), .085)
malzeme('altin', hx('#e6eff8'), hx('#ffffff'), .070)
malzeme('celik', hx('#2d3744'), hx('#b8cae0'), .15)
malzeme('kiris', hx('#222830'), hx('#5b6673'), .42, .55)
malzeme('bronz', hx('#505e6e'), hx('#ffffff'), .12)
malzeme('top', hx('#1e252d'), hx('#a6b9ce'), .13, 1, hx('#a6b9ce'))
malzeme('koyu', hx('#2a323d'), hx('#8fa3b8'), .20, .8)
malzeme('beyaz', hx('#f6faff'), hx('#ffffff'), .22, .12)
malzeme('siyah', [.012, .012, .014], None, 1, 0, isik=False)

# ==== 1. KUŞAK ŞERİTLERİ (8 birimde bir tekrar eder, dokunun tam eni) ====
SERIT = {}
def serit(ad, y0, pr, px, ters=False):
    h = Hafif('_' + ad); y = [y0]
    for p in px: y.append(y[-1] + p)
    for i in range(len(px)):
        (d0, a0), (d1, a1) = pr[i], pr[i + 1]
        q, uv = [(0, a0, d0), (8, a0, d0), (8, a1, d1), (0, a1, d1)], [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])]
        h.yuz(q[::-1] if ters else q, uv[::-1] if ters else uv)
    SERIT[ad] = {'p': pr, 'v': [round((q) / A, 5) for q in y]}; pisir(h.nesne(), .08, .12)
def cizgi(y, z, r, mat): tel([(-1, y, z), (4, y, z), (9, y, z)], r, mat, 12)
def pah(y0, z0, y1, z1, zi):  # ışığı yakalayan cilalı eğik kenar + temiz üst yüz
    ag([(-1, y0, z0 + .002), (9, y0, z0 + .002), (9, y1 + .002, z1), (-1, y1 + .002, z1), (9, y1 + .002, zi), (-1, y1 + .002, zi)], [(0, 1, 2, 3), (3, 2, 4, 5)], 'altin', kapali=False)
# çelik zırh kuşağı + gümüş halat
kutu(10, .28, .24, 4, 0, .12, 'celik'); kutu(10, .10, .262, 4, .175, .131, 'gumus')
for y in (-.108, .108): cizgi(y, .24, .013, 'gumus')
for i in range(-2, 19):
    x = i * .5; kure(x, 0, .24, .048, 'gumus', (1, 1, .8), 18)
    levha([(x + .25 + a, b) for a, b in ((-.12, 0), (0, -.066), (.12, 0), (0, .066))], .22, .254, 'gumus'); kure(x + .25, 0, .254, .024, 'celik', n=12)
for i in range(-10, 139): kure(i * .0625, .145, .262, .046, 'gumus', (.55, 1, .5), 14, Matrix.Rotation(-.62, 3, 'Z'))
pah(.175, .285, .245, .205, 0)
serit('celik', 4, [(0, -.14), (.25, -.14), (.285, .11), (.285, .175), (.205, .245), (0, .245)], [14, 68, 22, 28, 22])
# gümüş sarmaşık kuşağı + inci dizisi
kutu(10, .22, .25, 4, 0, .125, 'gumus'); kutu(10, .10, .275, 4, .16, .1375, 'altin')
for y in (-.095, .092): cizgi(y, .25, .013, 'altin')
tel([(x / 24 - 1, .042 * math.sin(x / 24 * 2 * pi), .252) for x in range(241)], .013, 'altin', 8)
for i in range(-2, 19):
    x = i * .5; y = 1 if i % 2 == 0 else -1
    tel(sarmal(x + .25, -y * .012, .252, .068, 1.4, y), .012, 'altin', 8, .008); kure(x + .25, -y * .012, .252, .020, 'altin', n=12)
    kure(x + .06, y * .052, .25, .05, 'altin', (.9, .36, .4), 12, Matrix.Rotation(y * .6, 3, 'Z'))
for i in range(-8, 73): kure(i * .125, .135, .272, .034, 'altin', n=14)
pah(.158, .292, .225, .218, 0)
serit('sarmasik', 168, [(0, -.11), (.262, -.11), (.292, .10), (.292, .158), (.218, .225), (0, .225)], [14, 54, 20, 28, 22])
# koyu kiriş + demir kuşaklar
kutu(10, .36, .20, 4, 0, .10, 'kiris')
for i in range(-1, 10):
    kutu(.13, .372, .212, i, 0, .106, 'celik')
    for y in (-.11, .11): kure(i, y, .212, .034, 'gumus', n=14)
cizgi(.0, .20, .010, 'celik')
pah(.13, .205, .18, .155, 0)
serit('kiris', 316, [(0, -.18), (.205, -.18), (.205, .13), (.155, .18), (0, .18)], [14, 90, 18, 26])
# küpeşte başlığı
P = [(-.34, -.02), (-.34, .09), (-.28, .16), (.18, .16), (.24, .09), (.24, -.06)]
ag([(x, y, z) for x in (-1, 9) for z, y in P], [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], 'celik', kapali=False)
for a, b in ((1, 2), (3, 4)):
    q = [V((x, P[k][1] + .003, P[k][0] + (.003 if a == 3 else -.003))) for x, k in ((-1, a), (9, a), (9, b), (-1, b))]
    ag(q, [(3, 2, 1, 0)], 'altin', kapali=False)
for z in (-.225, .125): cizgi(.16, z, .016, 'gumus')
for i in range(-1, 10): kure(i, .16, -.05, .030, 'gumus', (1, .7, 1), 16)
serit('baslik', 464, P, [18, 16, 72, 16, 14], True)

# ==== 2. TOP PENCERELERİ ====
def pencere(tip, en, bo, kx, ky=600):
    h = Hafif('pencere_' + tip); sira = [0]; ON = 352
    onUV = lambda p: (kx + 6 + (p[0] + .66) / 1.32 * (ON - 12), ky + 6 + (p[1] + .66) / 1.32 * (ON - 12))
    def on(x0, y0, x1, y1, z): q = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]; h.yuz(q, [onUV(p) for p in q])
    def sr(o, a, b):
        y = ky + 3 + sira[0] * 25; sira[0] += 1; x = kx + ON + 6; e = kx + 506; o, a, b = V(o), V(a), V(b)
        h.yuz([o, o + a, o + a + b, o + b], [(x, y), (e, y), (e, y + 19), (x, y + 19)])
    def yan(x0, y0, x1, y1, z0, z1, ters, pah=0):
        d = z1 - z0
        for i, (o, a) in enumerate((((x0, y0, z0), (x1 - x0, 0, 0)), ((x1, y0, z0), (0, y1 - y0, 0)), ((x1, y1, z0), (x0 - x1, 0, 0)), ((x0, y1, z0), (0, y0 - y1, 0)))):
            if ters > 0: sr(o, a, (0, 0, d - (pah if i == 2 else 0)))
            else: sr(V(o) + V(a), -V(a), (0, 0, d))
    kal, zf = {'ahsap': (.11, .19), 'celik': (.13, .215), 'altin': (.10, .20)}[tip]; X = en + kal; Y = bo + (.08 if tip == 'altin' else kal); p = .055
    on(-X, bo, X, Y - p if tip == 'celik' else Y, zf); on(-X, -Y, X, -bo, zf); on(-X, -bo, -en, bo, zf); on(en, -bo, X, bo, zf); on(-en, -bo, en, bo, .06)
    if tip == 'celik': sr((-X, Y - p, zf), (X * 2, 0, 0), (0, p, -p))
    yan(-X, -Y, X, Y, -.09, zf, 1, p if tip == 'celik' else 0); yan(-en, -bo, en, bo, .06, zf, -1)
    def kir(w, hh, d, y, z):
        sr((-w / 2, y - hh / 2, z + d / 2), (w, 0, 0), (0, hh - p, 0)); sr((-w / 2, y + hh / 2 - p, z + d / 2), (w, 0, 0), (0, p, -p)); yan(-w / 2, y - hh / 2, w / 2, y + hh / 2, z - d / 2, z + d / 2, 1, p)
    # yüksek detay
    kutu(en * 2.1, bo * 2.1, .02, 0, 0, .05, 'siyah'); D = zf + .07; zc = zf - .02 - D / 2 + .005
    m = {'ahsap': 'celik', 'celik': 'gumus', 'altin': 'bronz'}[tip]
    for s in (-1, 1): kutu(kal, bo * 2 + kal * 2, D, s * (en + kal / 2), 0, zc, m); kutu(en * 2 + kal * 2, kal - (p if tip == 'celik' and s > 0 else 0), D, 0, s * (bo + kal / 2) - (p / 2 if tip == 'celik' and s > 0 else 0), zc, m)
    dk = lambda e, b, z: [(-e, -b, z), (0, -b, z), (e, -b, z), (e, 0, z), (e, b, z), (0, b, z), (-e, b, z), (-e, 0, z)]
    zs = zc + D / 2
    for s in (-1, 1):  # iç kenarda parlak gümüş silme
        tel([(s * (en + .018), -bo - .018, zs), (s * (en + .018), 0, zs), (s * (en + .018), bo + .018, zs)], .017, 'gumus'); tel([(-en - .018, s * (bo + .018), zs), (0, s * (bo + .018), zs), (en + .018, s * (bo + .018), zs)], .017, 'gumus')
    def kirY(w, hh, d, y, z, mat):
        kutu(w, hh - p - .004, d, 0, y - p / 2, z, mat); kutu(w, p * 2, d - p - .01, 0, y + hh / 2 - p - .004, z - p / 2 - .005, mat); f = z + d / 2; q = ag([(-w / 2, y + hh / 2 - p, f + .001), (w / 2, y + hh / 2 - p, f + .001), (w / 2, y + hh / 2 + .001, f - p), (-w / 2, y + hh / 2 + .001, f - p)], [(0, 1, 2, 3)], 'altin', kapali=False); return f
    if tip == 'ahsap':
        for s in (-1, 1):
            for t in (-.27, 0, .27): kure(s * (en + .066), t, zs, .030, 'gumus', (1, 1, .8), 14)
            for t in (-.24, 0, .24): kure(t, s * (bo + .066), zs, .030, 'gumus', (1, 1, .8), 14)
            for u in (-1, 1): kutu(.105, .105, .03, s * (en + .055), u * (bo + .055), zs, 'bronz'); kure(s * (en + .055), u * (bo + .055), zs + .014, .036, 'altin', (1, 1, .8), 16)
        w = en * 2 + .32; f = kirY(w, .12, .34, bo + kal + .04, .09, 'celik'); kir(w, .12, .34, bo + kal + .04, .09)
        for i in range(-4, 5): kure(i * w / 9.4, bo + kal + .012, f, .024, 'gumus', n=12)
    if tip == 'celik':
        ag([(-X, Y - p, zf + .003), (X, Y - p, zf + .003), (X, Y + .002, zf - p + .003), (-X, Y + .002, zf - p + .003)], [(0, 1, 2, 3)], 'altin', kapali=False)
        for s in (-1, 1):
            for u in (-1, 1):
                o = levha([(s * (en - .03), u * (bo - .03)), (s * (X - .005), u * (bo - .10)), (s * (X - .005), u * (Y - .005 - (p if u > 0 else 0))), (s * (en - .10), u * (Y - .005 - (p if u > 0 else 0)))], zs - .06, zs + .020, 'celik'); kure(s * (en + .055), u * (bo + .055), zs + .018, .040, 'altin', (1, 1, .7), 16)
            tel([(s * (en + .075), -.20, zs), (s * (en + .075), 0, zs), (s * (en + .075), .20, zs)], .014, 'celik'); kure(s * (en + .07), 0, zs, .034, 'altin', (1, 1, .7), 14); kure(0, s * (bo + .07), zs, .034, 'altin', (1, 1, .7), 14)
        r = en * .92; tel([(math.cos(i / 48 * 2 * pi) * r, math.sin(i / 48 * 2 * pi) * r, .13) for i in range(48)], .055, 'celik', 14, kapali=True)
        for i in range(12): a = (i + .5) / 12 * 2 * pi; kure(math.cos(a) * r, math.sin(a) * r, .18, .026, 'gumus', n=12)
    if tip == 'altin':
        for s in (-1, 1):
            for dx in (-.022, .022): tel([(s * (en + .058) + dx, -bo + .05, zs), (s * (en + .058) + dx, 0, zs), (s * (en + .058) + dx, bo - .05, zs)], .011, 'gumus', 8)
            tel(sarmal(s * (en - .085), bo - .10, .10, .085, 1.4, -s, pi / 2), .018, 'altin', 10, .010)
        r = en * .90; tel([(math.cos(i / 32 * pi) * r, bo * .30 + math.sin(i / 32 * pi) * r * .72, .10) for i in range(33)], .045, 'altin', 12)
        for w, hh, d, y, z, mt in ((en * 2 + .32, .13, .34, bo + .07, .09, 'altin'), (en * 2 + .28, .12, .32, -(bo + .06), .08, 'bronz')):
            f = kirY(w, hh, d, y, z, mt); kir(w, hh, d, y, z)
            for i in range(-5, 6): kure(i * w / 11.5, y - .026, f, .026, 'altin', n=12)
    pisir(h.nesne(), .13, .22)
pencere('ahsap', .44, .41, 0); pencere('celik', .45, .42, 512); pencere('altin', .39, .36, 1024)

# ==== 3. TOP NAMLUSU (z ileri; r=.34, boy=1.72) ====
r, B = .34, 1.72
PR = [(.26, .94), (.495, .86), (.545, 1.035), (.595, .82), (.80, .74), (.875, 1.0), (.955, 1.075), (1, .95), (1, .54), (.74, .50)]
h = Hafif('top'); n = 16; uz = [0]
for (a, b), (c, d) in zip(PR, PR[1:]): uz.append(uz[-1] + math.hypot((c - a) * B, (d - b) * r))
def px(i, j): return (1542 + i / n * 500, 606 + uz[j] / uz[-1] * 480)
for j in range(len(PR) - 1):
    (a, b), (c, d) = PR[j], PR[j + 1]; e = V(((c - a) * B, (d - b) * r)).normalized()
    for i in range(n):
        q, m = [], []
        for ii, (t, k) in ((i, PR[j]), (i + 1, PR[j]), (i + 1, PR[j + 1]), (i, PR[j + 1])):
            w = ii / n * 2 * pi; q.append((math.cos(w) * k * r, math.sin(w) * k * r, t * B)); m.append((math.cos(w) * e.x, math.sin(w) * e.x, -e.y))
        h.yuz(q, [px(i, j), px(i + 1, j), px(i + 1, j + 1), px(i, j + 1)], m)
for i in range(0, n, 2):
    q = [(math.cos(k / n * 2 * pi) * .5 * r, math.sin(k / n * 2 * pi) * .5 * r, .74 * B) for k in (i, i + 2)]; h.yuz([(0, 0, .74 * B), *q], [(1560, 1098), (1580, 1096), (1580, 1104)], [(0, 0, 1)] * 3)
T = lambda l: [(t * B, q * r) for t, q in l]
torna(T([(.20, .96), (.27, .945), (.49, .865), (.50, .84)]), 96, 'top'); torna(T([(.59, .82), (.62, .80), (.80, .735), (.835, .755), (.865, .86), (.885, .97)]), 96, 'top')
torna(T([(.495, .80), (.497, .93), (.507, .98), (.52, .93), (.528, .97), (.545, 1.03), (.562, .97), (.57, .93), (.583, .98), (.593, .93), (.597, .78)]), 96, 'altin')
torna(T([(.868, .84), (.872, .985), (.885, 1.02), (.898, .99), (.905, .985), (.925, 1.055), (.955, 1.08), (.98, 1.05), (1, .96), (1.004, .90), (1.0, .62), (.985, .545), (.96, .535)]), 96, 'altin')
torna(T([(.965, .537), (.74, .505), (.735, 0)]), 64, 'siyah')
torna(T([(.262, .93), (.266, 1.0), (.285, 1.01), (.292, .93)]), 96, 'altin')
for i in range(40): a = i / 40 * 2 * pi; kure(math.cos(a) * r * 1.0, math.sin(a) * r * 1.0, .545 * B, .024, 'gumus', n=10)
for i in range(16):  # namlu boyunca ince oluklar
    R3 = Matrix.Rotation((i + .5) / 16 * 2 * pi, 3, 'Z')
    tel([tuple(R3 @ V((r * (.812 - (t - .60) * .36), 0, t * B))) for t in (.625, .70, .775)], .013, 'gumus', 10, .009); tel([tuple(R3 @ V((r * (.94 - (t - .27) * .364), 0, t * B))) for t in (.315, .39, .465)], .015, 'gumus', 10, .011)
pisir(h.nesne(), .05, .12)

# ==== 4. KURUKAFA (x ileri; voksel yontma) ====
def eli(c, r_, rot=(0, 0, 0)): kure(*c, 1, 'gumus', r_, 40, Euler(rot).to_matrix())
eli((-.10, .24, 0), (.68, .53, .48)); eli((.20, .31, 0), (.40, .36, .40)); eli((.10, .02, 0), (.42, .26, .34))
for s in (-1, 1):
    eli((.485, .215, s * .20), (.125, .070, .215), (s * .34, 0, 0)); eli((.40, -.115, s * .30), (.155, .085, .115), (0, s * .5, 0))
    tel([(.38, -.11, s * .37), (.18, -.07, s * .455), (-.08, -.02, s * .46)], .052, 'gumus', 14); tel([(-.02, -.05, s * .39), (.02, -.36, s * .36), (.10, -.52, s * .32), (.32, -.585, s * .21), (.45, -.60, s * .06)], .085, 'gumus', 16)
    eli((.045, -.46, s * .345), (.13, .12, .06))
eli((.545, .07, 0), (.085, .16, .062)); eli((.40, -.20, 0), (.20, .16, .235)); eli((.43, -.60, 0), (.115, .095, .155)); eli((.24, -.33, 0), (.20, .12, .20))
for y, b, k in ((-.365, .078, 1), (-.475, .070, .93)):
    for i in range(8):
        z = (i - 3.5) * .062 * k; eli((.575 * k - z * z * 1.9, y, z), (.045, b, .029))
bpy.ops.object.select_all(action='DESELECT')
for o in YUKSEK: o.select_set(True)
bpy.context.view_layer.objects.active = YUKSEK[0]; bpy.ops.object.join(); kf = bpy.context.view_layer.objects.active; YUKSEK.clear(); YUKSEK.append(kf)
def uygula(o, tip, **k):
    m = o.modifiers.new('m', tip)
    for a, b in k.items(): setattr(m, a, b)
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='m')
uygula(kf, 'REMESH', mode='VOXEL', voxel_size=.0125)
OY = [((.575, .045, s * .205), (.21, .128, .140), s * -.22) for s in (-1, 1)] + [((.66, -.075, s * .032), (.13, .092, .036), s * -.30) for s in (-1, 1)] + [((.16, .06, s * .60), (.24, .20, .145), 0) for s in (-1, 1)]
for c, rr, t in OY:
    kes = kure(*c, 1, 'gumus', rr, 32, Matrix.Rotation(t, 3, 'X')); YUKSEK.remove(kes); uygula(kf, 'BOOLEAN', operation='DIFFERENCE', object=kes, solver='EXACT'); bpy.data.objects.remove(kes)
uygula(kf, 'REMESH', mode='VOXEL', voxel_size=.0125); uygula(kf, 'SMOOTH', factor=.5, iterations=3)
kf.data.materials.clear(); kf.data.materials.append(MAT['gumus'])
for p in kf.data.polygons: p.use_smooth = True
def oyuk(p):
    e = 0
    for c, rr, t in OY[:4]:
        q = Matrix.Rotation(-t, 3, 'X') @ (p - V(c)); d = math.sqrt(sum((q[i] / rr[i]) ** 2 for i in range(3))); derin = (c[0] - p.x) / rr[0]
        if d < 1.12: e = max(e, min(1, max(0, derin * 1.5 - .02)))
    return e
at = kf.data.attributes.get('koyu') or kf.data.attributes.new('koyu', 'FLOAT', 'POINT'); at.data.foreach_set('value', [oyuk(v.co) for v in kf.data.vertices])
lo = kf.copy(); lo.data = kf.data.copy(); lo.name = 'kurukafa'; bpy.context.scene.collection.objects.link(lo); lo.data.materials.clear()
# yalnız yarısı azaltılır, öbür yarı aynalanır: katlanan üçgen çıkmaz, doku ayrıntısı iki katı olur
bm = bmesh.new(); bm.from_mesh(lo.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True); bm.to_mesh(lo.data); bm.free()
uygula(lo, 'DECIMATE', ratio=460 / sum(len(p.vertices) - 2 for p in lo.data.polygons), use_collapse_triangulate=True)
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active = lo; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.014); bpy.ops.object.mode_set(mode='OBJECT')
for l in lo.data.uv_layers[0].data: l.uv = ((4 + l.uv.x * 696) / A, (1118 + l.uv.y * 690) / A)
for p in lo.data.polygons: p.use_smooth = True
bm = bmesh.new(); bm.from_mesh(lo.data); sinir = {v.index for v in bm.verts if v.is_boundary}; bm.free()
for i in sinir: lo.data.vertices[i].co.z = 0
nr = [V(v.normal) for v in lo.data.vertices]
for i in sinir: nr[i].z = 0; nr[i].normalize()
lo.data.normals_split_custom_set_from_vertices([tuple(q) for q in nr])
pisir(lo, .05, .10, ayna=True)

# ==== 5. KALKAN ARMASI (ölçek 1.40 dâhil) ====
o_ = 1.40
def ikinci(a, b, c, k): return [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * c[1]) for t in (i / k for i in range(1, k + 1))]
def hat(k, e=1.0):
    P = [(0, -.78)] + ikinci((0, -.78), (.60, -.46), (.62, .42), k) + [(.50, .66)] + ikinci((.50, .66), (0, .78), (-.50, .66), k) + [(-.62, .42)] + ikinci((-.62, .42), (-.60, -.46), (0, -.78), k)[:-1]; return [(x * o_ * e, y * o_ * e) for x, y in P]
h = Hafif('kalkan'); ouv = lambda x, y: (1032 + x * 236, 1432 + (y - .22) * 236); L = hat(5); zO = .215; sr = [0]
def ks(q):
    y = 1118 + sr[0] * 22; sr[0] += 1; h.yuz(q, [(1366, y), (1500, y), (1500, y + 16), (1366, y + 16)][:len(q)])
for i in range(len(L)):
    a, b = L[i], L[(i + 1) % len(L)]; m = [V((0, 0, 1)), *(V((p[0] * .12, p[1] * .12, 1)).normalized() for p in (a, b))]; h.yuz([(0, 0, .30), (*a, zO), (*b, zO)], [ouv(0, 0), ouv(*a), ouv(*b)], m)
    y = 1118 + i / len(L) * 640; y2 = 1118 + (i + 1) / len(L) * 640; h.yuz([(*a, -.16), (*b, -.16), (*b, zO), (*a, zO)], [(1510, y), (1510, y2), (1540, y2), (1540, y)])
# taç
h.yuz([(-.40, .90, .20), (.40, .90, .20), (.44, 1.20, .20), (-.44, 1.20, .20)], [ouv(-.40, .90 + .22), ouv(.40, 1.12), ouv(.44, 1.42), ouv(-.44, 1.42)])
ks([(.44, 1.20, .20), (.40, .90, .20), (.40, .90, -.04), (.44, 1.20, -.04)]); ks([(-.40, .90, .20), (-.44, 1.20, .20), (-.44, 1.20, -.04), (-.40, .90, -.04)]); ks([(-.44, 1.20, .20), (.44, 1.20, .20), (.44, 1.20, -.04), (-.44, 1.20, -.04)])
for x, b, w in ((-.33, .20, .11), (0, .34, .15), (.33, .20, .11)):
    t = (x * 1.08, 1.20 + b, .08); c = [(x - w, 1.20, .18), (x + w, 1.20, .18), (x + w, 1.20, -.02), (x - w, 1.20, -.02)]
    h.yuz([c[0], c[1], t], [ouv(c[0][0], 1.42), ouv(c[1][0], 1.42), ouv(t[0], 1.42 + b)])
    for i in (1, 3): ks([c[i], c[(i + 1) % 4], t])
# arka örtü + kanatlar
bx, by0, by1 = 1.078, -.844, .724; buv = lambda x, y: (1370 + (x + 1.1) / 2.2 * 122, 1500 + (y + .9) / 1.7 * 94)
q = [(-bx, by0, -.04), (bx, by0, -.04), (bx, by1, -.04), (-bx, by1, -.04)]; h.yuz(q, [buv(*p[:2]) for p in q])
for i in (1, 2, 3): a, b = q[i], q[(i + 1) % 4]; ks([a, (a[0], a[1], -.16), (b[0], b[1], -.16), b])
KN = lambda s: [(s * x * o_, y * o_, z) for x, y, z in ((.44, -.56, .02), (.66, -.34, .05), (.82, -.10, .06), (.82, .18, .06), (.74, .42, .06), (.60, .60, .06), (.46, .70, .06))]
for si, s in enumerate((-1, 1)):
    P = [V(p) for p in KN(s)]; hal = []
    for i, p in enumerate(P):
        t = (P[min(6, i + 1)] - P[max(0, i - 1)]).normalized(); y = V((0, 0, 1)); a = t.cross(y).normalized(); rr = R0 = .125 + (.075 - .125) * i / 6; hal.append([p + (a * math.cos(w) + y * math.sin(w)) * rr for w in (0, pi / 3, 2 * pi / 3, pi, 1.5 * pi)])
    for i in range(6):
        for k in range(4):
            u0 = 1550 + si * 44 + k * 13; q = [hal[i][k], hal[i][(k + 1) % 5], hal[i + 1][(k + 1) % 5], hal[i + 1][k]]; uv = [(u0, 1118 + i * 100), (u0 + 11, 1118 + i * 100), (u0 + 11, 1218 + i * 100), (u0, 1218 + i * 100)]
            if (q[1] - q[0]).cross(q[2] - q[0]).dot((q[0] + q[1]) / 2 - P[i]) < 0: q, uv = q[::-1], uv[::-1]
            h.yuz(q, uv)
by = [(-bx, by0, -.16), (-bx, by1, -.16), (bx, by1, -.16), (bx, by0, -.16)]; h.yuz(by, [buv(*p[:2]) for p in by])
for i in range(1, len(L) - 1): h.yuz([(*L[0], -.155), (*L[i + 1], -.155), (*L[i], -.155)], [buv(*(c * .8 for c in p)) for p in (L[0], L[i + 1], L[i])])
q = [(.40, .90, -.04), (-.40, .90, -.04), (-.44, 1.20, -.04), (.44, 1.20, -.04)]; h.yuz(q, [ouv(p[0], p[1] + .22) for p in q])
for x, b, w in ((-.33, .20, .11), (0, .34, .15), (.33, .20, .11)): q = [(x + w, 1.20, -.02), (x - w, 1.20, -.02), (x * 1.08, 1.20 + b, .08)]; h.yuz(q, [ouv(p[0], p[1] + .22) for p in q])
# yüksek detay
kutu(bx * 2, by1 - by0, .12, 0, (by0 + by1) / 2, -.10, 'koyu')
for s in (-1, 1):
    tel(KN(s), .105, 'gumus', 20, .062)
    for d, rr in ((-.05, .035), (.05, .035), (0, .045)): tel([(p[0] + d, p[1], p[2] + .085 - i * .006) for i, p in enumerate(KN(s))], rr, 'altin', 10, rr * .5)
buyuk = hat(24); levha(buyuk, -.16, .13, 'celik')
tel([(x * .955, y * .955, .13) for x, y in buyuk], .075, 'gumus', 16, kapali=True)
ic = hat(24, .86)
def alan(sx, sy, mat):  # çeyrek
    P = [p for p in ic if p[0] * sx >= -1e-6 and p[1] * sy >= -1e-6]; P = sorted(P, key=lambda p: math.atan2(p[1], p[0]) % (2 * pi) if sx > 0 or sy < 0 else math.atan2(p[1], p[0])); e = max(abs(p[0]) for p in P); t = max(abs(p[1]) for p in P)
    U = [(0, 0)] + sorted(set([(sx * e, 0.0), (0.0, sy * t)] + [p for p in P if abs(p[0]) > .01 and abs(p[1]) > .01]), key=lambda p: abs(math.atan2(abs(p[1]), abs(p[0])))); levha(U, .10, .185, mat)
alan(-1, 1, 'koyu'); alan(1, 1, 'beyaz'); alan(-1, -1, 'beyaz'); alan(1, -1, 'koyu')
zambak(-.40, .40, .19, .27, 'altin'); zambak(.36, -.36, .19, .25, 'altin'); zambak(.40, .40, .19, .27, 'celik'); zambak(-.36, -.36, .19, .25, 'celik')
kutu(.12, 1.80, .10, 0, -.02, .20, 'altin'); kutu(1.46, .12, .10, 0, 0, .20, 'altin')
torna([(.20, .24), (.27, .23), (.28, .20), (.26, .17)], 48, 'gumus'); kure(0, 0, .25, .15, 'altin', (1, 1, .7), 32)
for i in range(0, len(buyuk), 3): x, y = buyuk[i]; kure(x * .955, y * .955, .195, .035, 'altin', n=14)
D3 = .0
for o in YUKSEK[-1:]: pass
t0 = len(YUKSEK)
levha([(-.40, .92), (.40, .92), (.44, 1.18), (-.44, 1.18)], -.03, .17, 'altin')
for y, w in ((.94, .41), (1.17, .44)): tel([(-w, y, .17), (0, y, .17), (w, y, .17)], .028, 'gumus', 12)
for i in range(-2, 3): kure(i * .155, 1.055, .17, .055, 'koyu' if i % 2 else 'gumus', (1, 1.1, .6), 18)
for x, b, w in ((-.33, .20, .11), (0, .34, .15), (.33, .20, .11)): levha([(x - w, 1.18), (x + w, 1.18), (x * 1.08 + .02, 1.17 + b), (x * 1.08 - .02, 1.17 + b)], .03, .13, 'altin'); kure(x * 1.05, 1.20 + b * .35, .13, .04, 'gumus', n=14)
pisir(h.nesne(), .10, .22)

# ==== 6. KUBBE DİLİMİ (1/8) + KABURGA ====
RK, FM = 1.52, .54 * pi; boyY = 2.6
def kubbeN(a, f, z=0): return V((math.sin(a) * math.sin(f) * (RK + z), math.cos(f) * (RK + z) * 1.24, math.cos(a) * math.sin(f) * (RK + z)))
h = Hafif('kubbe'); N1, N2 = 3, 10; g = pi / 4
for j in range(N2):
    for i in range(N1):
        k = [(-g / 2 + g * i / N1, FM * (j + 1) / N2), (-g / 2 + g * (i + 1) / N1, FM * (j + 1) / N2), (-g / 2 + g * (i + 1) / N1, FM * j / N2), (-g / 2 + g * i / N1, FM * j / N2)]
        if j == 0: k = k[:3]
        h.yuz([kubbeN(*q) for q in k], [(1874 + q[0] / g * 320, 1812 - q[1] / FM * 690) for q in k], [V((math.sin(a) * math.sin(f), math.cos(f) / 1.24, math.cos(a) * math.sin(f))).normalized() for a, f in k])
def bukul(bas):  # düz desen -> kubbe
    for o in YUKSEK[bas:]:
        for v in o.data.vertices: v.co = kubbeN(v.co.x / RK, FM * (1 - v.co.y / boyY), v.co.z)
gx, gy = 40, 90; ag([(-.66 + 1.32 * i / gx, boyY * j / gy, 0) for j in range(gy + 1) for i in range(gx + 1)], [(j * (gx + 1) + i, j * (gx + 1) + i + 1, (j + 1) * (gx + 1) + i + 1, (j + 1) * (gx + 1) + i) for j in range(gy) for i in range(gx)], 'gumus', True, kapali=False)
cer = [(s * .44, .14 + 2.2 * t, .0) for s, tt in ((-1, range(0, 25)), (1, range(24, -1, -1))) for t in (q / 24 for q in tt)]; tel(cer, .020, 'altin', 10, kapali=True)
zambak(0, .62, .0, .34, 'altin')
for s in (-1, 1): tel(sarmal(s * .17, 1.12, 0, .13, 1.4, s, 0 if s < 0 else pi), .018, 'altin', 10, .010)
tel([(0, 1.05 + i * .1, 0) for i in range(8)], .016, 'altin', 8); kure(0, 1.80, 0, .05, 'altin', n=16)
for s in (-1, 1):
    for i in range(12): kure(s * .515, .12 + i * .19, .0, .022, 'gumus', n=12)
bukul(0); pisir(h.nesne(), .06, .12)
h = Hafif('kaburga'); M = 9
def kb(f, dx, z): return V((dx, math.cos(f) * (1.90 + z), math.sin(f) * (1.56 + z)))
for j in range(M):
    f0, f1 = .52 * pi * j / M, .52 * pi * (j + 1) / M
    for s in (-1, 1):
        q = [kb(f1, 0, .075), kb(f1, .078, -.03), kb(f0, .078, -.03), kb(f0, 0, .075)]; u = [1670, 1698, 1698, 1670]
        if s < 0: q = [V((-p.x, p.y, p.z)) for p in q][::-1]; u = [1670, 1642, 1642, 1670]; fs = (f0, f0, f1, f1)
        else: fs = (f1, f1, f0, f0)
        h.yuz(q, [(a, 1812 - f / (.52 * pi) * 690) for a, f in zip(u, fs)])
tel([kb(.52 * pi * i / 40, 0, 0) for i in range(41)], .066, 'celik', 20); tel([kb(.52 * pi * i / 40, 0, .060) for i in range(41)], .024, 'altin', 10)
for i in range(1, 14): kure(*kb(.52 * pi * i / 14, 0, .062), .040, 'altin', n=14)
pisir(h.nesne(), .06, .12)

del PARCA['_celik'], PARCA['_sarmasik'], PARCA['_kiris'], PARCA['_baslik']
yaz(JS, PNG); open(JS, 'a').write('export const SERIT = ' + json.dumps(SERIT) + ';\n'); print('BITTI')
