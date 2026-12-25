"""Baba Ölüm baş figürü kalıbı: keskin, simetrik kafatası + oturan taç (Blender'da kurulur), boynuz / kol / zincir (oyundan gelir).
Her parça tek tanımdan iki kez üretilir: oyuna giden tek pahlı az üçgenli ağ, dokuya pişen çok pahlı ayrıntılı ağ.
Çalıştır: tools/baba-olum/figur.sh"""
import sys, os, json, math
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, '..', 'blender-kalip'))
from kalip import *
from mathutils.geometry import tessellate_polygon
from mathutils.bvhtree import BVHTree

HAM, JS, PNG = sys.argv[sys.argv.index('--') + 1:]
ham = json.load(open(HAM))
KM, KO, DON = V(ham['kafaYeri']['KM']), ham['kafaYeri']['KO'], ham['kafaYeri']['donK']
R = Matrix.Rotation(DON, 3, 'Z')
kf = lambda p: R @ (V(p) * KO) + KM

baslat()
# kemik beyazı (bordadaki kemiklerle aynı aile), dövme demir, kararmış altın — doğrusal renk
malzeme('kemik', (.64, .66, .66), kenar=(.98, 1.0, 1.0), puruz=.22, metal=.16, pah=.020, isik=False, leke=.45)
malzeme('demir', (.085, .095, .115), kenar=(.55, .60, .68), puruz=.24, metal=1.0, pah=.016)
malzeme('pirinc', (.50, .34, .11), kenar=(1.0, .80, .42), puruz=.18, metal=1.0, pah=.012)
malzeme('koyu', (.008, .007, .007), puruz=.9, metal=0.0, pah=.004, isik=False)
for m in MAT.values():                       # göz çukuru ve diş arası gölgesi
    for n in m.node_tree.nodes:
        if n.type == 'AMBIENT_OCCLUSION': n.inputs['Distance'].default_value = .34

HAFIF = []                                    # oyuna giden ağlar
BVH = []                                      # taç bu yüzeye oturur (kafa uzayında)

def pahla(vs, fs, mat, pah, dilim):
    me = bpy.data.meshes.new('p'); me.from_pydata([tuple(kf(v)) for v in vs], [], fs)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(35))
    o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o)
    if pah:
        b = o.modifiers.new('pah', 'BEVEL'); b.width = pah * KO; b.segments = dilim; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35); b.harden_normals = True
        yeni = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear(); o.data = yeni
    return o

def parca(vs, fs, mat='kemik', pah=.035, otur=False):
    vs = [V(v) for v in vs]
    HAFIF.append(pahla(vs, fs, mat, pah, 1))
    y = pahla(vs, fs, mat, pah, 4); bpy.context.scene.collection.objects.unlink(y)
    nesne(y.data, mat); bpy.data.objects.remove(y)
    if otur: BVH.append(([tuple(v) for v in vs], [list(f) for f in fs]))

def dilimler(halkalar, kapak=True):
    """eş köşe sayılı halkaları birbirine bağlar"""
    n = len(halkalar[0]); vs = [p for h in halkalar for p in h]; fs = []
    for j in range(len(halkalar) - 1):
        for i in range(n): fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    if kapak: fs += [tuple(range(n))[::-1], tuple(range((len(halkalar) - 1) * n, len(halkalar) * n))]
    return vs, fs

# ---- kafa tası: enine kesitlerden, düzgün ve simetrik ----
def kesit(x, yc, hy, hz, n=20, us=2.5):
    P = []
    for i in range(n):
        a = i / n * 2 * math.pi; c, s = math.cos(a), math.sin(a)
        P.append(V((x, yc + hy * math.copysign(abs(c) ** (2 / us), c), hz * math.copysign(abs(s) ** (2 / us), s))))
    return P
TAS_KESIT = [(-1.06, .22, .20, .24), (-.92, .24, .50, .60), (-.60, .26, .66, .79), (-.15, .26, .70, .83), (.20, .24, .66, .80), (.42, .22, .54, .74)]
vs, fs = dilimler([kesit(*k) for k in TAS_KESIT])
parca(vs, fs, pah=.025, otur=True)

# ---- yüz plakası: sivri orta sırtlı iki düz yüzey, keskin göz ve burun oyukları ----
on = lambda z: .82 - .17 * abs(z)
DIS = [(0, .64), (.48, .62), (.76, .42), (.84, .04), (.78, -.30), (.54, -.44), (.47, -.76), (0, -.76), (0, -.55), (.075, -.51), (.14, -.47), (0, -.17)]
GOZ = [(.11, -.03), (.20, .15), (.58, .29), (.66, .06), (.52, -.19), (.24, -.21)]
def plaka(dis, delik, arka, onF, ekseni_kapatma=True):
    d2 = [[V((z, y, 0)) for z, y in dis]] + [[V((z, y, 0)) for z, y in h] for h in delik]
    duz = [p for l in [dis] + delik for p in l]
    uc = tessellate_polygon(d2)
    for s in (1, -1):
        n = len(duz); vs = [V((onF(z), y, s * z)) for z, y in duz] + [V((arka, y, s * z)) for z, y in duz]
        fs = [tuple(t) for t in uc] + [tuple(n + i for i in t[::-1]) for t in uc]
        b = 0
        for l in [dis] + delik:
            k = len(l)
            for i in range(k):
                a, c = b + i, b + (i + 1) % k
                if duz[a][0] == 0 and duz[c][0] == 0: continue          # orta dikiş: iki yarı kaynar
                fs.append((a, c, n + c, n + a))
            b += k
        yield vs, fs
(va, fa), (vb, fb) = plaka(DIS, [GOZ], .34, on)
parca(va + vb, fa + [tuple(i + len(va) for i in f[::-1]) for f in fb], pah=.035, otur=True)

# göz ve burun dibinde karanlık levha
for s in (-1, 1):
    g = [(.09, -.24), (.09, .20), (.68, .32), (.68, -.22)]
    vs = [V((x, y, s * z)) for x in (.40, .445) for z, y in g]
    parca(vs, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], 'koyu', 0)
vs = [V((x, y, z)) for x in (.40, .445) for z, y in ((-.18, -.52), (0, -.14), (.18, -.52))]
parca(vs, [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], 'koyu', 0)

# ---- süpürülen kemik çubuklar (kaş, elmacık, çene) ----
def cubuk(noktalar, kesitF, mat='kemik', pah=.03, otur=False):
    """noktalar: (konum, dışa bakan yön, dışa kalınlık, yükseklik)"""
    P = [V(n[0]) for n in noktalar]; halka = []
    for i, (p, dis, w, h) in enumerate(noktalar):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        d = V(dis); d = (d - t * d.dot(t)).normalized(); u = t.cross(d).normalized()
        if u.y < 0: u = -u
        halka.append([V(p) + d * (a * w) + u * (b * h) for a, b in kesitF])
    vs, fs = dilimler(halka); parca(vs, fs, mat, pah, otur)

BESGEN = [(-.5, -.5), (.35, -.5), (.6, 0), (.35, .5), (-.5, .5)]
for s in (-1, 1):
    # kaş: ortada alçak, dışa doğru yükselen çatık kemer
    cubuk([((.80, .10, s * .05), (1, 0, s * .1), .16, .12), ((.84, .17, s * .22), (1, 0, s * .2), .20, .17),
           ((.76, .31, s * .52), (1, .1, s * .4), .22, .18), ((.64, .38, s * .74), (.7, .1, s * .7), .20, .16),
           ((.44, .30, s * .83), (.3, 0, s * 1), .14, .12)], BESGEN, otur=True)
    # elmacık: yanaktan şakağa uzanan dolgun köşeli kemer
    cubuk([((.66, -.30, s * .66), (1, -.2, s * .5), .18, .30), ((.42, -.25, s * .82), (.4, 0, s * 1), .20, .34),
           ((0, -.14, s * .83), (0, 0, s * 1), .18, .32), ((-.42, -.02, s * .74), (0, 0, s * 1), .16, .26)], BESGEN)
# üst çene gövdesi: yüz plakasının arkasını doldurur, yandan ince levha görünmez
def yanal(x, yu, ya, z): return [V((x, ya, -z)), V((x, ya, z)), V((x, yu, z + .08)), V((x, yu, -z - .08))]
vs, fs = dilimler([yanal(-.30, .02, -.34, .46), yanal(.05, .00, -.58, .46), yanal(.36, -.12, -.73, .45)])
parca(vs, fs, pah=.04)

# tepe sırtı ve şakak çizgileri: kubbe boş yumurta gibi durmaz, ışık kenarlarda kırılır
def sirt(noktalar, w, h): cubuk([(p, d, w, h) for p, d in noktalar], [(-.5, -.5), (.5, -.28), (.7, 0), (.5, .28), (-.5, .5)], pah=.012)
sirt([((-1.02, .34, 0), (-1, .3, 0)), ((-.86, .70, 0), (-.6, .8, 0)), ((-.58, .90, 0), (-.2, 1, 0)), ((-.15, .955, 0), (0, 1, 0)), ((.20, .895, 0), (.2, 1, 0)), ((.44, .72, 0), (.7, .7, 0))], .10, .12)

# burun sırtı
parca([(.76, .20, -.075), (.76, .20, .075), (.95, .12, 0), (.76, -.17, -.03), (.76, -.17, .03), (.90, -.14, 0)],
      [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4)], pah=.018)

# ---- alt çene: köşeli arka kol (levha) + düz yüzlü gövde + kare çene ucu ----
KOL = [(-.44, .06), (-.22, .08), (-.15, -.30), (.07, -.12), (.04, -.66), (.18, -1.08), (-.10, -1.32), (-.36, -1.10)]
for s in (-1, 1):
    n = len(KOL); vs = [V((x, y, s * z)) for z in (.56, .84) for x, y in KOL]
    parca(vs, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], pah=.04)
    # kolun dış yüzünde çiğneme kası sırtı
    parca([(-.30, -.10, s * .82), (-.20, -.08, s * .82), (.04, -1.02, s * .82), (-.08, -1.10, s * .82), (-.15, -.55, s * .89)],
          [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], pah=.012)
# gövde: (x, z, alt, kalınlık); üst kenar düz dişeti çizgisi
G = [(-.16, .71, -1.40, .12), (.24, .64, -1.45, .13), (.60, .52, -1.48, .13), (.88, .32, -1.54, .14), (.96, .15, -1.58, .14), (.97, 0, -1.58, .14)]
tumG = G + [(x, -z, a_, w) for x, z, a_, w in G[-2::-1]]
UST = -1.12
halka_ = []
for i, (x, z, alt_, w) in enumerate(tumG):
    q, r_ = tumG[max(i - 1, 0)], tumG[min(i + 1, len(tumG) - 1)]
    t = V((r_[0] - q[0], 0, r_[1] - q[1])).normalized(); d = V((-t.z, 0, t.x))
    if d.dot(V((x + .3, 0, z))) < 0: d = -d
    o = V((x, 0, z))
    halka_.append([o + d * a_ + V((0, y, 0)) for a_, y in ((-w, UST), (w, UST), (w + .05, UST - .09), (w + .02, alt_ + .06), (w - .05, alt_), (-w, alt_))])
vs, fs = dilimler(halka_); parca(vs, fs, pah=.03)
# çene ucu: öne çıkan kare tümsek
parca([(1.03, -1.28, -.20), (1.03, -1.28, .20), (1.03, -1.60, .14), (1.03, -1.60, -.14), (1.20, -1.38, -.11), (1.20, -1.38, .11), (1.20, -1.55, .09), (1.20, -1.55, -.09)],
      [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pah=.03)
# üst dişeti sırtı: üst dişler yuvaya oturur
cubuk([((on(z) - .02, -.73, z), (1, 0, .2 if z > 0 else -.2 if z < 0 else 0), .10, .11) for z in (-.47, -.32, -.16, 0, .16, .32, .47)], BESGEN, pah=.012)

# dişler: kalın keski ağızlı ön dişler, sivri köpek dişleri; iki yanda eş
def dis(x, y, z, h, en, asagi, sivri=False):
    s = -1 if asagi else 1; u = en * (.08 if sivri else .72); k = .02 if sivri else .035
    parca([(x - .06, y, z - en), (x + .07, y, z - en), (x + .07, y, z + en), (x - .06, y, z + en),
           (x + .02, y + s * h, z - u), (x + .02 + k, y + s * h, z - u), (x + .02 + k, y + s * h, z + u), (x + .02, y + s * h, z + u)],
          [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pah=.01)
for z, h, en in ((.065, .24, .058), (.19, .23, .056), (.325, .40, .066), (.45, .19, .048)):
    for s in (-1, 1): dis(on(z) - .06, -.76, s * z, h, en, True, en > .06)
def alt_x(z):                                  # alt dişler gövde yayını izler
    P_ = sorted((g[1], g[0]) for g in G)
    for (z0, x0), (z1, x1) in zip(P_, P_[1:]):
        if z0 <= z <= z1: return x0 + (x1 - x0) * (z - z0) / (z1 - z0)
    return P_[-1][1]
for z, h, en in ((.065, .17, .056), (.19, .17, .054), (.41, .34, .064), (.53, .14, .046)):
    for s in (-1, 1): dis(alt_x(z) - .01, UST - .02, s * z, h, en, False, en > .06)

# ---- taç: kafanın yüzeyine ışın atılarak oturtulur ----
agac = []
for vs, fs in BVH: agac.append(BVHTree.FromPolygons(vs, fs))
MX, TY, N = -.22, .60, 28                     # taç ekseni ve alt kenar yüksekliği
def yaricap(a, y):
    d = V((math.cos(a), 0, math.sin(a))); o = V((MX, y, 0)) + d * 3
    r = 0.0
    for t in agac:
        h = t.ray_cast(o, -d, 3)
        if h[0] is not None: r = max(r, 3 - h[3])
    return r
ham_r = [max(yaricap(i / N * 2 * math.pi, TY + k * .08) for k in range(4)) for i in range(N)]
RAD = [max(ham_r[i], (ham_r[i - 1] + ham_r[(i + 1) % N]) / 2) for i in range(N)]
RAD = [max(RAD[i], RAD[(N - i) % N]) for i in range(N)]                  # iki yan eş
tn = lambda i, dr, dy: V((MX + math.cos(i / N * 2 * math.pi) * (RAD[i % N] + dr), TY + dy, math.sin(i / N * 2 * math.pi) * (RAD[i % N] + dr)))
def halka(profil, mat, pah):
    H = [[tn(i, dr, dy) for dr, dy in profil] for i in range(N)]
    vs, fs = dilimler(H + [H[0]], kapak=False); parca(vs, fs, mat, pah)
halka([(-.06, .05), (.05, .05), (.05, .23), (-.06, .23)], 'demir', .010)
halka([(-.06, -.02), (.095, -.02), (.095, .055), (-.06, .055)], 'pirinc', .018)
halka([(-.06, .225), (.095, .225), (.095, .295), (-.06, .295)], 'pirinc', .018)
TEPE = .29
# fildişi dişler: ön ortadaki en uzun, iki yana eşit kademeyle kısalır; hepsi dışa açılıp ucunda yukarı döner
for i in range(10):
    a = i / 10 * 2 * math.pi; j = a / (2 * math.pi) * N; j0 = int(j); f = j - j0
    r = RAD[j0 % N] * (1 - f) + RAD[(j0 + 1) % N] * f + .02
    d = V((math.cos(a), 0, math.sin(a))); yan = V((-d.z, 0, d.x)); p = V((MX, TY + TEPE - .04, 0)) + d * r
    k = min(i, 10 - i); h = (.98, .74, .62, .52, .46, .44)[k]; kok_r = (.135, .112, .10, .09, .085, .082)[k]
    yol = [(0, 0), (.20, .34), (.27, .60), (.24, .83), (.15, 1.0)]                 # (dışa, yukarı), boya oranla
    kalin = (1.0, .84, .62, .36, .04)
    halkalar = [[p + d * (o * h) + V((0, u * h, 0)) + (d * math.cos(q) + yan * math.sin(q)) * (kok_r * t)
                 for q in (m / 6 * 2 * math.pi for m in range(6))] for (o, u), t in zip(yol, kalin)]
    vs, fs = dilimler(halkalar); parca(vs, fs, 'kemik', .006)
    bilezik = [[p + d * 0 + V((0, y, 0)) + (d * math.cos(q) + yan * math.sin(q)) * (kok_r * g)
                for q in (m / 6 * 2 * math.pi for m in range(6))] for y, g in ((-.02, 1.28), (.075, 1.20))]
    vs, fs = dilimler(bilezik); parca(vs, fs, 'pirinc', .008)
for i in range(24):                            # perçinler
    a = (i + .5) / 24 * 2 * math.pi; j = a / (2 * math.pi) * N; j0 = int(j); f = j - j0
    r = RAD[j0 % N] * (1 - f) + RAD[(j0 + 1) % N] * f + .055
    q = kf((MX + math.cos(a) * r, TY + .14, math.sin(a) * r)); kure(q.x, q.y, q.z, .046, 'pirinc', n=14)
# renkli taşların yeri (oyunda palet rengiyle çizilir)
TAS = []
for a, r in ((0, .13), (math.pi / 3, .085), (-math.pi / 3, .085)):
    j = (a / (2 * math.pi) * N) % N; j0 = int(j); f = j - j0
    d = (RAD[j0] * (1 - f) + RAD[(j0 + 1) % N] * f) + .085
    q = kf((MX + math.cos(a) * d, TY + .14, math.sin(a) * d)); TAS.append([round(q.x, 3), round(q.y, 3), round(q.z, 3), round(r * KO, 3), round(a, 4)])
goz = [list(kf((.50, .03, s * .36))) for s in (-1, 1)]

# ---- ARMA=yol.png: aynı kurukafayı dev boynuzlarla yelken resmi için önden çiz, çık ----
if os.environ.get('ARMA'):
    for s_ in (-1, 1):                          # koç boynuzu: dışa ve yukarı kıvrılan, boğumlu
        yol = [(.0, .62, .78), (.0, 1.00, 1.30), (-.05, 1.20, 1.90), (-.10, 1.62, 2.34), (-.10, 2.20, 2.50), (-.08, 2.78, 2.38), (-.05, 3.20, 2.02)]
        kal = (.34, .31, .26, .21, .15, .09, .012)
        P_ = [V((x, y, s_ * z)) for x, y, z in yol]; n_ = len(P_) - 1; N = 30; halkalar = []
        def yay(t):                              # Catmull-Rom: kesintisiz tek boynuz
            i = min(int(t * n_), n_ - 1); f = t * n_ - i; p0, p1, p2, p3 = P_[max(i - 1, 0)], P_[i], P_[i + 1], P_[min(i + 2, n_)]
            return (p1 * 2 + (p2 - p0) * f + (p0 * 2 - p1 * 5 + p2 * 4 - p3) * f * f + (-p0 + p1 * 3 - p2 * 3 + p3) * f * f * f) * .5
        for j in range(N + 1):
            t = j / N; d_ = (yay(min(1, t + .01)) - yay(max(0, t - .01))).normalized(); u_ = d_.cross(V((1, 0, 0))).normalized(); w_ = d_.cross(u_)
            r_ = (.36 * (1 - t) ** .75 + .012) * (1.13 if j % 3 == 0 and t < .8 else 1.0)
            halkalar.append([yay(t) + (u_ * math.cos(q) + w_ * math.sin(q)) * r_ for q in (m / 14 * 2 * math.pi for m in range(14))])
        vs, fs = dilimler(halkalar); parca(vs, fs, 'kemik', .012)
    def boya(ad, renk, puruz, metal=0.0, isik=None):
        m = MAT[ad]; nt = m.node_tree; nt.nodes.clear()
        cik = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(b.outputs['BSDF'], cik.inputs['Surface'])
        b.inputs['Roughness'].default_value = puruz; b.inputs['Metallic'].default_value = metal
        if ad == 'kemik':                       # oyuklarda kahverengi gölge
            ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .45
            r_ = nt.nodes.new('ShaderNodeValToRGB'); e = r_.color_ramp.elements; e[0].position = .35; e[0].color = (.035, .022, .018, 1); e[1].position = .95; e[1].color = (*renk, 1)
            nt.links.new(ao.outputs['AO'], r_.inputs['Fac']); nt.links.new(r_.outputs['Color'], b.inputs['Base Color'])
        else: b.inputs['Base Color'].default_value = (*renk, 1)
        if isik: b.inputs['Emission Color'].default_value = (*isik, 1); b.inputs['Emission Strength'].default_value = 3.0
    boya('kemik', (.74, .70, .60), .42); boya('pirinc', (.55, .36, .10), .28, 1.0); boya('demir', (.10, .10, .12), .32, 1.0); boya('koyu', (.004, .003, .003), 1.0)
    malzeme('goz', (.2, .9, .7)); boya('goz', (.1, .6, .45), .5, 0.0, (.25, 1.0, .75))
    for s_ in (-1, 1): kure(*kf(V((.66, .02, s_ * .34))), .115 * KO, 'goz')
    sc = bpy.context.scene; orta = V((0, .55, 0)); on = (kf(orta + V((1, 0, 0))) - kf(orta)).normalized()
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 5.9 * KO; c = bpy.data.objects.new('c', cam); sc.collection.objects.link(c)
    c.location = kf(orta) + on * 20; c.rotation_euler = (-on).to_track_quat('-Z', 'Y').to_euler(); sc.camera = c
    def gunes(yon, renk, guc):
        l = bpy.data.lights.new('s', 'SUN'); l.color = renk; l.energy = guc; l.angle = .2; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o)
        o.rotation_euler = (-(kf(orta + V(yon)) - kf(orta)).normalized()).to_track_quat('-Z', 'Y').to_euler()
    gunes((.8, .9, -.45), (1.0, .93, .80), 3.6); gunes((-.35, .25, 1.0), (1.0, .08, .06), 6.0); gunes((-.35, .25, -1.0), (1.0, .08, .06), 6.0); gunes((.6, -.7, .5), (.25, .30, .45), .8)
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = sc.render.resolution_y = 1400; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    for o in sc.objects:
        if o in HAFIF: o.hide_render = True
    sc.render.filepath = os.environ['ARMA']; bpy.ops.render.render(write_still=True); print('BITTI ARMA'); sys.exit(0)

# ---- boynuz, kol, zincir: oyundan gelen ağ (köşe ve normaller aynen) ----
P = {k: [V(a['konum'][i:i + 3]) for i in range(0, len(a['konum']), 3)] for k, a in ham['parca'].items()}
N_ = {k: [V(a['normal'][i:i + 3]) for i in range(0, len(a['normal']), 3)] for k, a in ham['parca'].items()}
for k in P:
    vs = P[k]; me = bpy.data.meshes.new('oyun_' + k); me.from_pydata([tuple(v) for v in vs], [], [(i, i + 1, i + 2) for i in range(0, len(vs), 3)])
    for p in me.polygons: p.use_smooth = True
    y = me.copy(); bm = bmesh.new(); bm.from_mesh(y); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4); bm.to_mesh(y); bm.free()
    y.set_sharp_from_angle(angle=math.radians(46)); nesne(y, k)
    me.normals_split_custom_set([tuple(n) for n in N_[k]])
    o = bpy.data.objects.new('oyun_' + k, me); bpy.context.scene.collection.objects.link(o); HAFIF.append(o)

if os.environ.get('HEYKEL'):   # yalnız yüksek ayrıntılı heykeli .blend olarak yaz (bakmak için), pişirme yok
    bpy.data.libraries.write(os.environ['HEYKEL'], set(YUKSEK), fake_user=True); print('HEYKEL', len(YUKSEK), json.dumps(goz)); sys.exit(0)

bpy.ops.object.select_all(action='DESELECT')
for o in YUKSEK: o.select_set(False)
for o in HAFIF: o.select_set(True)
bpy.context.view_layer.objects.active = HAFIF[0]; bpy.ops.object.join()
low = bpy.context.view_layer.objects.active; low.name = low.data.name = 'figur'
low.data.materials.clear()
while low.data.uv_layers: low.data.uv_layers.remove(low.data.uv_layers[0])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
goruntuler()
pisir(low, .05, .14)
yaz(JS, PNG)
open(JS, 'a').write('export const TAS = ' + json.dumps(TAS) + ';\nexport const GOZ = ' + json.dumps([[round(c, 3) for c in g] for g in goz]) + ';\n'); print('BITTI')
