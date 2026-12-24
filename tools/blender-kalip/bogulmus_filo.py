"""Boğulmuş Filo (Dipsiz Hükümdar & Lanetli Boğulmuşlar) Blender parça takımı + borda/güverte kaplamaları.
Çalıştır:
  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/blender-kalip/bogulmus_filo.py -- client/src/render/bogulmusFiloKalip.js client/public/gemi-kalip/bogulmus_filo
"""
import sys, os, math, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kalip as K
from kalip import *

ARG = sys.argv[sys.argv.index('--') + 1:]
JS, PNG = ARG[:2]
ASAMA = ARG[2] if len(ARG) > 2 else ''

# Abis Kabuğu paleti: LinearSRGBColorSpace + NoToneMapping altında siyaha gömülmemesi için
# zengin ve yüksek kontrastlı ıslak bazalt-meşe, okside ay-çeliği/verdigris, dövme karanlık demir ve kalsifiye kemik.
PAL = dict(
    sus='#2a889e',      # okside verdigris / ay-çeliği bronz
    susP='#a6e2f2',     # cilalı ay-çeliği pah & perçin parlaması
    celik='#283a47',    # dövme karanlık abis demiri
    celikP='#8cb0c4',   # dövme demir parlak kenar
    koyu='#1a2b38',     # derin ıslak demir-bazalt zemin
    top='#22313d',      # lanetli cellat top namlusu
    topP='#8aaac0',     # top sırtı ay-çeliği parlaması
    kemik='#cfe4ee',    # kalsifiye midye & ağarmış leviathan kemiği
    kemikP='#f2fbff',   # kemik yüksek kenar
    ust='#243b4d',      # üst küpeşte ıslak meşe
    bant='#162836',     # top kuşağı koyu meşe
    orta='#1d3343',     # orta borda bazalt-meşe
    su='#12222f',       # su hattı karanlık ıslak ahşap
    guv='#2b3f4e',      # ıslak güverte kalasları
    eski='#5a7a8c',     # tuz ağarması & yosunlu aşınma
)

baslat()
goruntuler()
pi = math.pi
rnd = random.Random(17)

def malzeme_kur():
    malzeme('sus', hx(PAL['sus']), hx(PAL['susP']), .22, .90, pah=.014)
    malzeme('susP', hx(PAL['susP']), hx('#ecfbff'), .13, .96, pah=.012)
    malzeme('celik', hx(PAL['celik']), hx(PAL['celikP']), .30, .86, pah=.014)
    malzeme('koyu', hx(PAL['koyu']), hx(PAL['celik']), .46, .58, pah=.014)
    malzeme('top', hx(PAL['top']), hx(PAL['topP']), .25, .96, hx(PAL['topP']), pah=.012)
    malzeme('kemik', hx(PAL['kemik']), hx(PAL['kemikP']), .54, .08, pah=.016, leke=.45)
    malzeme('siyah', [.008, .012, .016], None, 1.0, 0.0, isik=False)

def eskit(ad, bz, renk_hex=None):
    """Tuz ağarması ve su altı yosun-çürük lekesi; x=8 birim periyotlu kusursuz döngü."""
    t = MAT[ad].node_tree
    L_ = t.links.new
    N = lambda k: t.nodes.new('ShaderNode' + k)
    def mt(op, a, b=None):
        m = N('Math'); m.operation = op; L_(a, m.inputs[0])
        if b is not None: m.inputs[1].default_value = b
        return m.outputs[0]
    g, x, c = N('NewGeometry'), N('SeparateXYZ'), N('CombineXYZ')
    L_(g.outputs['Position'], x.inputs[0])
    a = mt('MULTIPLY', x.outputs[0], 2 * pi / 8)
    L_(mt('COSINE', a), c.inputs[0])
    L_(mt('SINE', a), c.inputs[1])
    L_(mt('MULTIPLY', x.outputs[1], 2.2), c.inputs[2])
    e = t.nodes[MAT[ad]['c']['renk']]
    tuz = hx(renk_hex or PAL['eski'])
    for olcek, p0, p1, renk, guc in (
        (2.4, .54, .67, tuz, bz),
        (1.2, .48, .72, hx('#071219'), .42),
    ):
        nz, rp, mx, f = N('TexNoise'), N('ValToRGB'), N('MixRGB'), N('Math')
        nz.inputs['Scale'].default_value = olcek
        nz.inputs['Detail'].default_value = 9
        nz.inputs['Roughness'].default_value = .68
        L_(c.outputs[0], nz.inputs['Vector'])
        L_(nz.outputs['Fac'], rp.inputs[0])
        rp.color_ramp.elements[0].position = p0
        rp.color_ramp.elements[0].color = (0, 0, 0, 1)
        rp.color_ramp.elements[1].position = p1
        rp.color_ramp.elements[1].color = (1, 1, 1, 1)
        f.operation = 'MULTIPLY'
        f.inputs[1].default_value = guc
        L_(rp.outputs[0], f.inputs[0])
        L_(f.outputs[0], mx.inputs[0])
        L_(e.inputs[0].links[0].from_socket, mx.inputs[1])
        mx.inputs[2].default_value = (*renk[:3], 1)
        L_(mx.outputs[0], e.inputs[0])

def uygula(o, tip, **k):
    m = o.modifiers.new('m', tip)
    for a, b in k.items():
        setattr(m, a, b)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier='m')

def barnacle(x, y, z, r, mat='kemik', n=10):
    """Kalsifiye midye/kaya kabuğu kümesi."""
    kure(x, y, z, r, mat, (1.0, .92, .75), n)
    kure(x, y, z + r * .46, r * .46, 'siyah', (1.0, .92, .45), max(6, n - 2))

def parcalar():
    global SERIT
    SERIT = {}
    malzeme_kur()
    eskit('kemik', .24, '#7395a6')
    eskit('celik', .16, '#4c6d7d')

    # ==== 1. ŞERİTLER (8 birimde bir tekrar eder, sıfır UV çakışması) ====
    def serit(ad, y0, pr, px, ters=False):
        h = Hafif('_' + ad)
        y = [y0]
        for p in px:
            y.append(y[-1] + p)
        for i in range(len(px)):
            (d0, a0), (d1, a1) = pr[i], pr[i + 1]
            q = [(0, a0, d0), (8, a0, d0), (8, a1, d1), (0, a1, d1)]
            uv = [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])]
            h.yuz(q[::-1] if ters else q, uv[::-1] if ters else uv)
        SERIT[ad] = {'p': pr, 'v': [round(q / A, 5) for q in y]}
        pisir(h.nesne(), .09, .14)

    def cizgi(y, z, r, mat):
        tel([(-1, y, z), (4, y, z), (9, y, z)], r, mat, 12)

    def pah(y0, z0, y1, z1, zi, mat='susP'):
        ag([
            (-1, y0, z0 + .002), (9, y0, z0 + .002),
            (9, y1 + .002, z1), (-1, y1 + .002, z1),
            (9, y1 + .002, zi), (-1, y1 + .002, zi)
        ], [(0, 1, 2, 3), (3, 2, 4, 5)], mat, kapali=False)

    # 1a. kusak: perçinli zırh kuşağı + cilalı 45° ay-çeliği pah + midye kabukları (y = 4..160)
    kutu(10, .34, .21, 4, -.005, .105, 'celik')
    for i in range(-1, 10):
        kutu(.17, .28, .232, i, -.025, .116, 'sus')
        for y in (-.115, .055):
            kure(i, y, .232, .036, 'susP', (1, 1, .75), 14)
        for x in (.27, .50, .73):
            for y in (-.115, .055):
                kure(i + x, y, .210, .022, 'celik', (1, 1, .8), 10)
        if i % 2 == 0:
            barnacle(i + .38, -.12, .208, .042, 'kemik', 10)
            barnacle(i + .45, -.09, .205, .028, 'kemik', 8)
    cizgi(-.03, .212, .014, 'koyu')
    cizgi(-.135, .206, .015, 'sus')
    pah(.10, .22, .17, .15, 0, 'susP')
    serit('kusak', 4, [(0, -.175), (.175, -.175), (.22, -.12), (.22, .10), (.15, .17), (0, .17)], [24, 20, 60, 28, 24])

    # 1b. zincir: birbirine geçen 3D dövme zindan zinciri şeridi (y = 172..288)
    kutu(10, .19, .065, 4, 0, .0325, 'koyu')
    for y in (-.082, .082):
        cizgi(y, .064, .015, 'celik')
    # 16 halka / 8 birim = 0.5 birim adım, dönüşümlü yatık & dik oval dövme halkalar
    for i in range(-2, 19):
        cx = i * .5
        # yatık halka (dışarı doğru hafif eğimli)
        P_h = []
        for k in range(20):
            t = k / 20 * 2 * pi
            rx, ry = math.cos(t) * .185, math.sin(t) * .078
            ang = .46 if i % 2 == 0 else -.46
            P_h.append((cx + rx, ry * math.cos(ang), .098 + ry * math.sin(ang)))
        tel(P_h, .032, 'celik' if i % 2 == 0 else 'sus', 10, kapali=True)
        # bağlantı perçini
        if i % 2 == 0:
            kure(cx + .25, 0, .072, .022, 'susP', (1, 1, .7), 10)
    serit('zincir', 172, [(0, -.10), (.115, -.068), (.145, 0), (.115, .068), (0, .10)], [28, 30, 30, 28])

    # 1c. baslik: pahlı küpeşte başlığı (y = 300..440)
    P_b = [(-.26, -.02), (-.26, .08), (-.20, .13), (.14, .13), (.20, .06), (.20, -.05)]
    ag([(x, y, z) for x in (-1, 9) for z, y in P_b],
       [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], 'celik', kapali=False)
    q_b = [V((x, P_b[k][1] + .003, P_b[k][0] + .003)) for x, k in ((-1, 3), (9, 3), (9, 4), (-1, 4))]
    ag(q_b, [(3, 2, 1, 0)], 'susP', kapali=False)
    for z in (-.17, .10):
        cizgi(.13, z, .014, 'sus')
    for i in range(-1, 10):
        kutu(.014, .022, .25, i, .126, -.03, 'koyu')
        for x in (-.10, .10):
            kure(i + x, .132, -.03, .022, 'susP', (1, .6, 1), 12)
    serit('baslik', 300, P_b, [18, 16, 72, 18, 16], True)

    # 1d. friz: sivri Gotik katedral kemerleri + midye kabartması (y = 452..624)
    kutu(10, .62, .055, 4, 0, .0275, 'koyu')
    for y in (-.28, .28):
        cizgi(y, .058, .022, 'sus')
    for y in (-.24, .24):
        cizgi(y, .054, .012, 'celik')
    # 16 sivri Gotik kemer (adım 0.50)
    for i in range(-2, 18):
        x0 = i * .50
        # sol ve sağ sivri kemer kolu
        sol = [(x0 + .04 + .21 * (t / 10) ** .85, -.22 + .44 * math.sin(t / 10 * pi / 2), .066) for t in range(11)]
        sag = [(x0 + .46 - .21 * (t / 10) ** .85, -.22 + .44 * math.sin(t / 10 * pi / 2), .066) for t in range(11)]
        tel(sol, .022, 'sus', 8)
        tel(sag, .022, 'sus', 8)
        # kemer tepesinde sivri gotik rozet/diken
        kure(x0 + .25, .225, .072, .036, 'susP', (.7, 1.2, .7), 10)
        # iç üç yapraklı gotik oyma (trefoil) + dikey direk
        tel([(x0 + .04, -.22, .062), (x0 + .04, .02, .062)], .018, 'celik', 8)
        kure(x0 + .25, .02, .060, .055, 'celik', (.85, 1.15, .45), 10)
        kure(x0 + .25, .02, .074, .026, 'susP', (.8, 1.0, .6), 10)
        if i % 3 == 0:
            barnacle(x0 + .06, -.18, .068, .038, 'kemik', 10)
            barnacle(x0 + .12, -.21, .064, .026, 'kemik', 8)
    serit('friz', 452, [(0, -.315), (.062, -.295), (.062, .295), (0, .315)], [10, 152, 10])

    # ==== Ortak halka kurucu ====
    def daire(n):
        return lambda i, o: (math.cos(i / n * 2 * pi) * o, math.sin(i / n * 2 * pi) * o)

    def halka(h, pr, n, yer, x0, y0, w, hh, duz=False):
        uz = [0]
        for (a, b), (c, d) in zip(pr, pr[1:]):
            uz.append(uz[-1] + math.hypot(c - a, d - b))
        px = lambda i, j: (x0 + i / n * w, y0 + uz[j] / uz[-1] * hh)
        for j in range(len(pr) - 1):
            e = V((pr[j + 1][0] - pr[j][0], pr[j + 1][1] - pr[j][1])).normalized()
            for i in range(n):
                q, m = [], []
                for ii, jj in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    x, y = yer(ii, pr[jj][1])
                    q.append((x, y, pr[jj][0]))
                    r = V((x, y)).normalized() if abs(x) + abs(y) > 1e-6 else V((1, 0))
                    m.append((r.x * e.x, r.y * e.x, -e.y))
                h.yuz(q, [px(i, j), px(i + 1, j), px(i + 1, j + 1), px(i, j + 1)], None if duz else m)

    # ==== 2. PARCA: kurukafa (Bölünmüş İmparatorluk Taçlı Lanetli Kurukafa · x ileri, ayna=True, ~500 üçgen) ====
    # UV: x = [6..690], y = [640..1290]
    def eli(c, r_, mat='kemik', rot=(0, 0, 0)):
        kure(*c, 1, mat, r_, 34, Euler(rot).to_matrix())

    # 2a. Kafatası (voksel yontma -> kemik)
    eli((-.10, .22, 0), (.68, .54, .47))             # ana kafatası kubbesi
    eli((.20, .28, 0), (.42, .36, .41))              # alın
    eli((.12, .00, 0), (.42, .25, .34))              # üst yüz kütlesi
    for s in (-1, 1):
        # öfkeli çatık kaş kemeri
        eli((.50, .21, s * .21), (.14, .076, .225), 'kemik', (s * .42, 0, -.12))
        # keskin elmacık kemiği
        eli((.42, -.11, s * .31), (.165, .092, .125), 'kemik', (0, s * .52, 0))
        # şakak kemeri
        tel([(.39, -.11, s * .38), (.18, -.06, s * .46), (-.08, -.02, s * .46)], .054, 'kemik', 12)
        # agresif alt çene kemeri
        tel([(-.02, -.05, s * .40), (.02, -.38, s * .37), (.12, -.55, s * .32), (.34, -.62, s * .21), (.48, -.64, s * .06)], .092, 'kemik', 14)
        eli((.05, -.48, s * .35), (.135, .125, .065))
    eli((.56, .06, 0), (.092, .165, .065))           # burun köprüsü
    eli((.41, -.21, 0), (.21, .16, .24))             # üst diş kavisi
    eli((.45, -.63, 0), (.125, .10, .165))           # çene ucu
    eli((.25, -.35, 0), (.20, .12, .20))
    # keskin sırıtan dişler (üst ve alt çene)
    for y, b, k in ((-.375, .086, 1.0), (-.505, .078, .94)):
        for i in range(8):
            z = (i - 3.5) * .064 * k
            eli((.59 * k - z * z * 1.85, y, z), (.046, b, .028))

    # Kafatasını birleştir, voksel yont ve göz/burun/alın çatlağını oy
    bpy.ops.object.select_all(action='DESELECT')
    for o in YUKSEK:
        o.select_set(True)
    bpy.context.view_layer.objects.active = YUKSEK[0]
    bpy.ops.object.join()
    kf = bpy.context.view_layer.objects.active
    YUKSEK.clear()
    YUKSEK.append(kf)

    uygula(kf, 'REMESH', mode='VOXEL', voxel_size=.015)

    # Derin oyuklar: göz çukurları, burun deliği, şakak çukuru + alından aşağı inen V-çatlak
    OY = (
        [((.585, .04, s * .205), (.225, .135, .145), s * -.26) for s in (-1, 1)]
        + [((.67, -.08, s * .034), (.14, .098, .038), s * -.32) for s in (-1, 1)]
        + [((.16, .06, s * .60), (.24, .20, .145), 0) for s in (-1, 1)]
    )
    for c, rr, t in OY:
        kes = kure(*c, 1, 'kemik', rr, 28, Matrix.Rotation(t, 3, 'X'))
        YUKSEK.remove(kes)
        uygula(kf, 'BOOLEAN', operation='DIFFERENCE', object=kes, solver='EXACT')
        bpy.data.objects.remove(kes)

    # Alnın ortasından aşağı inen çatlak (Bölünmüş Taç yarığı)
    catlak = kutu(.85, .58, .075, .28, .44, 0, 'kemik', M=Matrix.Rotation(.28, 4, 'Y'))
    YUKSEK.remove(catlak)
    uygula(kf, 'BOOLEAN', operation='DIFFERENCE', object=catlak, solver='EXACT')
    bpy.data.objects.remove(catlak)

    uygula(kf, 'REMESH', mode='VOXEL', voxel_size=.015)
    uygula(kf, 'SMOOTH', factor=.48, iterations=3)
    kf.data.materials.clear()
    kf.data.materials.append(MAT['kemik'])
    for p in kf.data.polygons:
        p.use_smooth = True

    def kf_oyuk(p):
        e = 0.0
        for c, rr, t in OY[:4]:
            q = Matrix.Rotation(-t, 3, 'X') @ (p - V(c))
            d = math.sqrt(sum((q[i] / rr[i]) ** 2 for i in range(3)))
            derin = (c[0] - p.x) / rr[0]
            if d < 1.15:
                e = max(e, min(1.0, max(0.0, derin * 1.55 - .02)))
        # alın yarığının içini karart
        if p.y > .18 and p.x > .0 and abs(p.z) < .055:
            e = max(e, min(1.0, (.055 - abs(p.z)) / .045 * .92))
        return e

    at = kf.data.attributes.get('koyu') or kf.data.attributes.new('koyu', 'FLOAT', 'POINT')
    at.data.foreach_set('value', [kf_oyuk(v.co) for v in kf.data.vertices])

    # 2b. Bölünmüş İmparatorluk Tacı (okside verdigris 'sus' + cilalı ay-çeliği 'susP' sivri uçlar)
    # Tam ortada (|z| < 0.068) temiz yarıkla iki parçaya ayrılmış taç!
    tac_objs = []
    def tac_ekle(o):
        tac_objs.append(o)
        return o

    for s in (-1, 1):
        # Taç ana çemberi (alında yarıktan başlayıp şakaktan arkaya kıvrılır)
        cember_p = []
        for k in range(18):
            ang = .15 + k / 17 * (pi * .88)  # 0 = tam ön, pi = arka; 0.15'ten başlaması ortada yarık bırakır!
            cx = -.04 + math.cos(ang) * .56
            cz = s * math.sin(ang) * .48
            cy = .46 - .08 * math.cos(ang)
            cember_p.append((cx, cy, cz))
        tac_ekle(tel(cember_p, .068, 'sus', 12))
        # Taç alt ve üst parlayan silme
        tac_ekle(tel([(p[0], p[1] - .055, p[2] * 1.02) for p in cember_p], .024, 'susP', 8))
        tac_ekle(tel([(p[0], p[1] + .062, p[2] * 1.04) for p in cember_p], .024, 'susP', 8))
        # Yarık kenarı kırık pürüzlü uç
        p0 = cember_p[0]
        tac_ekle(kutu(.08, .17, .05, p0[0] + .01, p0[1] + .02, p0[2], 'celik'))
        # 4 adet yüksek sivri Gotik taç dişi (öndekiler en uzun, çatlağın iki yanında görkemli yükseliş)
        for ang, h_dis, w_dis in ((.24, .54, .068), (.68, .44, .058), (1.22, .34, .050), (1.85, .25, .042)):
            bx = -.04 + math.cos(ang) * .56
            bz = s * math.sin(ang) * .48
            by = .51 - .08 * math.cos(ang)
            # dışa hafif açılan sivri gotik mızrak ucu
            tx = bx + math.cos(ang) * .12
            tz = bz + s * math.sin(ang) * .11
            ty = by + h_dis
            tac_ekle(tel([(bx, by, bz), ((bx + tx) * .5, by + h_dis * .55, (bz + tz) * .5), (tx, ty, tz)], w_dis, 'sus', 10, .012))
            # perçin & kabartma taş
            tac_ekle(kure(bx + math.cos(ang) * .04, by - .02, bz + s * math.sin(ang) * .04, .036, 'susP', n=10))
            tac_ekle(kure(tx, ty, tz, .026, 'susP', n=10))

    # Hafif kurukafa+taç kafesi: kafatası + taç kopyalanıp voksel birleştirilir, yarısı alınır, ~250 üçgene düşürülür -> aynalanınca ~500 üçgen!
    kopyalar = []
    for src in [kf] + tac_objs:
        c_ = src.copy()
        c_.data = src.data.copy()
        bpy.context.scene.collection.objects.link(c_)
        c_.data.materials.clear()
        kopyalar.append(c_)
    bpy.ops.object.select_all(action='DESELECT')
    for c_ in kopyalar:
        c_.select_set(True)
    bpy.context.view_layer.objects.active = kopyalar[0]
    bpy.ops.object.join()
    lo = bpy.context.view_layer.objects.active
    lo.name = 'kurukafa'

    uygula(lo, 'REMESH', mode='VOXEL', voxel_size=.017)
    uygula(lo, 'SMOOTH', factor=.38, iterations=2)
    bm = bmesh.new()
    bm.from_mesh(lo.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, 1), clear_inner=True)
    bm.to_mesh(lo.data)
    bm.free()

    mevcut_uc = max(1, sum(len(p.vertices) - 2 for p in lo.data.polygons))
    uygula(lo, 'DECIMATE', ratio=min(1.0, 1150 / mevcut_uc), use_collapse_triangulate=True)

    bpy.ops.object.select_all(action='DESELECT')
    lo.select_set(True)
    bpy.context.view_layer.objects.active = lo
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(72), island_margin=.016)
    bpy.ops.object.mode_set(mode='OBJECT')
    for l in lo.data.uv_layers[0].data:
        l.uv = ((8 + l.uv.x * 678) / A, (644 + l.uv.y * 640) / A)
    for p in lo.data.polygons:
        p.use_smooth = True

    bm = bmesh.new()
    bm.from_mesh(lo.data)
    sinir = {v.index for v in bm.verts if v.is_boundary}
    bm.free()
    for i in sinir:
        lo.data.vertices[i].co.z = 0
    nr = [V(v.normal) for v in lo.data.vertices]
    for i in sinir:
        nr[i].z = 0
        if nr[i].length > 1e-6:
            nr[i].normalize()
    lo.data.normals_split_custom_set_from_vertices([tuple(q) for q in nr])
    pisir(lo, .06, .14, ayna=True)

    # ==== 3. PARCA: dis_kaburga (Leviathan dış kemik-demir kaburga kemeri) ====
    # y: -1.35 .. +1.35, z dışarı (+Z kabartma). UV: x = [706..1106], y = [640..1280]
    h = Hafif('dis_kaburga')
    NS = 12
    # kesit: (dx, dz) 5 nokta: sol taban -> sol omuz -> sırt -> sağ omuz -> sağ taban
    def kab_eksen(t):
        # t in [0, 1]: y alttan üste, dışarı doğru yay çizer, üstte içeri pençe gibi kıvrılır
        y = -1.35 + t * 2.70
        z = .02 + .24 * math.sin(t * pi) ** .82 + .07 * math.sin(t * pi * 2) * (1 - t)
        w = .145 * (.52 + .48 * math.sin(t * pi) ** .7)
        d = .165 * (.48 + .52 * math.sin(t * pi) ** .65)
        return y, z, w, d

    KES = [(-1.0, 0.0), (-.65, .75), (0.0, 1.0), (.65, .75), (1.0, 0.0)]
    u_kes = [0.0, .25, .50, .75, 1.0]
    for j in range(NS):
        t0, t1 = j / NS, (j + 1) / NS
        y0, z0, w0, d0 = kab_eksen(t0)
        y1, z1, w1, d1 = kab_eksen(t1)
        for i in range(4):
            a0, b0 = KES[i]
            a1, b1 = KES[i + 1]
            q = [
                (a0 * w0, y0, z0 + b0 * d0),
                (a1 * w0, y0, z0 + b1 * d0),
                (a1 * w1, y1, z1 + b1 * d1),
                (a0 * w1, y1, z1 + b0 * d1),
            ]
            uv = [
                (712 + u_kes[i] * 388, 646 + t0 * 628),
                (712 + u_kes[i + 1] * 388, 646 + t0 * 628),
                (712 + u_kes[i + 1] * 388, 646 + t1 * 628),
                (712 + u_kes[i] * 388, 646 + t1 * 628),
            ]
            h.yuz(q, uv)
    # Alt ve üst kapatma üçgenleri
    for t_cap, ters_c in ((0.0, True), (1.0, False)):
        yc, zc, wc, dc = kab_eksen(t_cap)
        uc = 646 + t_cap * 628
        for i in range(1, 3):
            pA = (KES[0][0] * wc, yc, zc)
            pB = (KES[i][0] * wc, yc, zc + KES[i][1] * dc)
            pC = (KES[i + 1][0] * wc, yc, zc + KES[i + 1][1] * dc)
            q = [pA, pC, pB] if ters_c else [pA, pB, pC]
            h.yuz(q, [(712, uc), (906, uc), (1100, uc)])

    # Yüksek detay kaburga: omurgalı kemik + dövme demir kelepçe bantları + perçinler + midye kümeleri
    spine_p = []
    for k in range(36):
        t = k / 35
        y, z, w, d = kab_eksen(t)
        spine_p.append((0, y, z + d * .42))
    tel(spine_p, .135, 'kemik', 16, .085)
    # keskin sırt omurgası
    tel([(0, p[1], p[2] + .078) for p in spine_p], .038, 'kemik', 10, .022)
    # yan kemik kabartmaları
    for s in (-1, 1):
        tel([(s * .072, p[1], p[2] - .015) for p in spine_p], .042, 'kemik', 8, .024)
    # 3 adet dövme demir kelepçe bileziği + ay-çeliği perçinler
    for t_b in (.22, .50, .78):
        yb, zb, wb, db = kab_eksen(t_b)
        bant_p = [(math.cos(a / 16 * pi) * wb * 1.06, yb, zb + math.sin(a / 16 * pi) * db * 1.12) for a in range(17)]
        tel(bant_p, .046, 'celik', 10)
        for a in (3, 8, 13):
            ang = a / 16 * pi
            kure(math.cos(ang) * wb * 1.08, yb, zb + math.sin(ang) * db * 1.16, .026, 'susP', n=10)
    # alt ve orta bölümde kalsifiye midye kabukları
    for t_m, ox, rm in ((.14, .06, .048), (.18, -.05, .040), (.34, .05, .036), (.64, -.06, .032)):
        ym, zm, wm, dm = kab_eksen(t_m)
        barnacle(ox, ym, zm + dm * .88, rm, 'kemik', 10)
    pisir(h.nesne(), .08, .16)

    # ==== 4. PARCA: lombar (Dikenli-perçinli derin koyu top yuvası) ====
    # UV: x = [1124..1544], y = [640..1120]
    en, bo, kal, zf, p_pah = .46, .43, .135, .215, .055
    X, Y = en + kal, bo + kal
    h = Hafif('lombar')
    ON = 280
    kx, ky = 1124, 640
    sira_l = [0]
    onUV = lambda pt: (kx + 6 + (pt[0] + .68) / 1.36 * (ON - 12), ky + 6 + (pt[1] + .68) / 1.36 * (ON - 12))
    def l_on(x0, y0, x1, y1, z):
        q = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]
        h.yuz(q, [onUV(pt) for pt in q])
    def l_sr(o, a, b):
        yy = ky + 4 + sira_l[0] * 26
        sira_l[0] += 1
        x0_, x1_ = kx + ON + 8, kx + 416
        o, a, b = V(o), V(a), V(b)
        h.yuz([o, o + a, o + a + b, o + b], [(x0_, yy), (x1_, yy), (x1_, yy + 20), (x0_, yy + 20)])
    def l_yan(x0, y0, x1, y1, z0, z1, ters, pah_=0):
        d = z1 - z0
        for i, (o, a) in enumerate((
            ((x0, y0, z0), (x1 - x0, 0, 0)),
            ((x1, y0, z0), (0, y1 - y0, 0)),
            ((x1, y1, z0), (x0 - x1, 0, 0)),
            ((x0, y1, z0), (0, y0 - y1, 0)),
        )):
            if ters > 0:
                l_sr(o, a, (0, 0, d - (pah_ if i == 2 else 0)))
            else:
                l_sr(V(o) + V(a), -V(a), (0, 0, d))

    l_on(-X, bo, X, Y - p_pah, zf)
    l_on(-X, -Y, X, -bo, zf)
    l_on(-X, -bo, -en, bo, zf)
    l_on(en, -bo, X, bo, zf)
    l_on(-en, -bo, en, bo, .05)
    l_sr((-X, Y - p_pah, zf), (X * 2, 0, 0), (0, p_pah, -p_pah))
    l_yan(-X, -Y, X, Y, -.09, zf, 1, p_pah)
    l_yan(-en, -bo, en, bo, .05, zf, -1)

    # Yüksek detay lombar
    kutu(en * 2.1, bo * 2.1, .02, 0, 0, .04, 'siyah')
    D_l = zf + .07
    zc_l = zf - .02 - D_l / 2 + .005
    zs_l = zc_l + D_l / 2
    for s in (-1, 1):
        kutu(kal, bo * 2 + kal * 2, D_l, s * (en + kal / 2), 0, zc_l, 'celik')
        kutu(en * 2 + kal * 2, kal - (p_pah if s > 0 else 0), D_l, 0, s * (bo + kal / 2) - (p_pah / 2 if s > 0 else 0), zc_l, 'celik')
        tel([(s * (en + .018), -bo - .018, zs_l), (s * (en + .018), 0, zs_l), (s * (en + .018), bo + .018, zs_l)], .018, 'sus')
        tel([(-en - .018, s * (bo + .018), zs_l), (0, s * (bo + .018), zs_l), (en + .018, s * (bo + .018), zs_l)], .018, 'sus')
    # Cilalı 45° üst pah
    ag([(-X, Y - p_pah, zf + .003), (X, Y - p_pah, zf + .003), (X, Y + .002, zf - p_pah + .003), (-X, Y + .002, zf - p_pah + .003)], [(0, 1, 2, 3)], 'susP', kapali=False)
    # Köşe zırh köşebentleri + sivri diken perçinler
    for s in (-1, 1):
        for u in (-1, 1):
            levha([
                (s * (en - .03), u * (bo - .03)),
                (s * (X - .005), u * (bo - .10)),
                (s * (X - .005), u * (Y - .005 - (p_pah if u > 0 else 0))),
                (s * (en - .10), u * (Y - .005 - (p_pah if u > 0 else 0))),
            ], zs_l - .06, zs_l + .022, 'sus')
            # sivri köşe dikeni
            cx_, cy_ = s * (en + .06), u * (bo + .055)
            tel([(cx_, cy_, zs_l + .01), (cx_ + s * .02, cy_ + u * .02, zs_l + .075)], .032, 'susP', 8, .005)
        kure(s * (en + .072), 0, zs_l, .034, 'susP', (1, 1, .7), 12)
        kure(0, s * (bo + .068), zs_l, .034, 'susP', (1, 1, .7), 12)
    # İç halka: zırhlı dövme bilezik
    r_ic = en * .90
    tel([(math.cos(i / 36 * 2 * pi) * r_ic, math.sin(i / 36 * 2 * pi) * r_ic, .125) for i in range(36)], .052, 'celik', 12, kapali=True)
    for i in range(12):
        a = (i + .5) / 12 * 2 * pi
        kure(math.cos(a) * r_ic, math.sin(a) * r_ic, .178, .024, 'susP', n=10)
    pisir(h.nesne(), .12, .22)

    # ==== 5. PARCA: top (Lanetli cellat top namlusu · 16 kenar, z ileri, r=.32, boy=2.0) ====
    # UV: x = [1560..2040], y = [640..1120]
    r_t, BO = .32, 2.0
    PR = [(.24, .98), (.43, .90), (.47, 1.10), (.515, .88), (.78, .72), (.835, .74), (.87, 1.02), (.94, 1.14), (1.0, .98), (1.0, .58), (.78, .53)]
    h = Hafif('top')
    nt = 16
    halka(h, [(t * BO, k * r_t) for t, k in PR], nt, daire(nt), 1564, 644, 472, 444)
    for i in range(0, nt, 2):
        h.yuz(
            [(0, 0, .78 * BO), *((*daire(nt)(k, .53 * r_t), .78 * BO) for k in (i, i + 2))],
            [(1576, 1102), (1614, 1098), (1614, 1114)],
            [(0, 0, 1)] * 3,
        )
    TT = lambda l: [(t * BO, q * r_t) for t, q in l]
    torna(TT([(.20, 1.0), (.25, .98), (.42, .905), (.44, .88)]), 96, 'top')
    torna(TT([(.505, .885), (.53, .87), (.78, .72), (.80, .715), (.835, .74), (.85, .82), (.86, .92)]), 96, 'top')
    # kalın okside verdigris takviye bilezikleri
    torna(TT([(.425, .85), (.43, .99), (.442, 1.05), (.455, 1.0), (.47, 1.11), (.485, 1.05), (.498, 1.0), (.512, .84)]), 96, 'sus')
    torna(TT([(.852, .76), (.86, .98), (.875, 1.04), (.89, 1.0), (.915, 1.10), (.94, 1.15), (.97, 1.10), (.995, 1.02), (1.002, .96), (1.003, .72), (.992, .62), (.97, .58)]), 96, 'sus')
    torna(TT([(.975, .585), (.78, .535), (.775, 0)]), 64, 'siyah')
    torna(TT([(.245, .96), (.25, 1.06), (.27, 1.07), (.28, .95)]), 96, 'sus')
    torna(TT([(.64, .78), (.646, .86), (.662, .85), (.668, .77)]), 96, 'sus')
    # namlu ağzında sivri perçin çemberi + 12 kaburga yiv
    for i in range(24):
        a = i / 24 * 2 * pi
        kure(math.cos(a) * r_t * 1.10, math.sin(a) * r_t * 1.10, .47 * BO, .025, 'susP', n=10)
        kure(math.cos(a) * r_t * 1.13, math.sin(a) * r_t * 1.13, .94 * BO, .022, 'susP', n=10)
    for i in range(12):
        M_ = Matrix.Rotation((i + .5) / 12 * 2 * pi, 3, 'Z')
        tel([tuple(M_ @ V((r_t * (.98 - (t - .25) * .45), 0, t * BO))) for t in (.29, .35, .41)], .015, 'celik', 8, .010)
        tel([tuple(M_ @ V((r_t * (.875 - (t - .515) * .60), 0, t * BO))) for t in (.53, .60, .635)], .014, 'susP', 8, .010)
    pisir(h.nesne(), .05, .12)

    # ==== 6. PARCA: pencere (Sivri Gotik katedral lancet pencere kasası) ====
    # UV: x = [6..1016], y = [1310..1540]
    def gotik_kemer(w, a, b, tepe, k):
        # sağ alt -> sağ dikme -> sağ sivri ogive yay -> tepe -> sol ogive yay -> sol dikme -> sol alt
        pts = [(w, -a), (w, b)]
        for i in range(1, k):
            t = i / k
            x = w * math.cos(t * pi / 2) ** .82
            y = b + (tepe - b) * math.sin(t * pi / 2) ** .88
            pts.append((x, y))
        pts.append((0.0, tepe))
        for i in range(1, k):
            t = 1 - i / k
            x = -w * math.cos(t * pi / 2) ** .82
            y = b + (tepe - b) * math.sin(t * pi / 2) ** .88
            pts.append((x, y))
        pts += [(-w, b), (-w, -a)]
        return pts

    def dis_norm(L):
        N_ = []
        for i in range(len(L)):
            a, b, c = V(L[i - 1]), V(L[i]), V(L[(i + 1) % len(L)])
            n1, n2 = (b - a).normalized(), (c - b).normalized()
            n1, n2 = V((n1.y, -n1.x)), V((n2.y, -n2.x))
            m = n1 + n2
            N_.append(m / max(.38, m.dot(n1)))
        return N_

    L = gotik_kemer(.27, .50, .20, .70, 5)
    N_ = dis_norm(L)
    nl = len(L)
    yer_p = lambda i, o: (L[i % nl][0] + N_[i % nl].x * o, L[i % nl][1] + N_[i % nl].y * o)
    h = Hafif('pencere')
    halka(h, [(-.04, .125), (.12, .115), (.165, .072), (.150, .014), (.03, 0.0)], nl, yer_p, 8, 1314, 1004, 222, duz=True)

    L2 = gotik_kemer(.27, .50, .20, .70, 18)
    N2 = dis_norm(L2)
    nn = len(L2)
    PF = [(-.05, .125), (.10, .125), (.115, .11), (.15, .098), (.155, .028), (.14, .012), (.03, 0)]
    ag([(L2[i][0] + N2[i].x * o, L2[i][1] + N2[i].y * o, z) for z, o in PF for i in range(nn)],
       [(j * nn + i, j * nn + (i + 1) % nn, (j + 1) * nn + (i + 1) % nn, (j + 1) * nn + i) for j in range(len(PF) - 1) for i in range(nn)],
       'celik', kapali=False)
    tel([(p[0] + q.x * .085, p[1] + q.y * .085, .152) for p, q in zip(L2, N2)], .022, 'sus', 10, kapali=True)
    tel([(p[0] + q.x * .026, p[1] + q.y * .026, .154) for p, q in zip(L2, N2)], .014, 'susP', 8, kapali=True)
    for i in range(0, nn, 2):
        kure(L2[i][0] + N2[i].x * .056, L2[i][1] + N2[i].y * .056, .156, .017, 'susP', n=8)
    # Tepe sivri gotik finial
    tel([(0, .74, .14), (0, .86, .12)], .026, 'susP', 8, .005)
    pisir(h.nesne(), .06, .12)

    # ==== 7. PARCA: baba (Gotik torna korkuluk dikmesi · z yukarı) ====
    # UV: x = [1034..1354], y = [1310..1510]
    h = Hafif('baba')
    nb = 8
    BP = [(0, .090), (.06, .090), (.11, .044), (.24, .082), (.41, .038), (.47, .074), (.54, .074)]
    halka(h, BP, nb, daire(nb), 1038, 1314, 312, 192)
    torna([(0, .090), (.05, .090), (.065, .072), (.08, .048), (.105, .044), (.12, .054), (.17, .070), (.24, .084), (.29, .072), (.35, .048), (.41, .038), (.43, .055), (.47, .074), (.54, .074)], 48, 'celik')
    torna([(.225, .086), (.24, .096), (.255, .086)], 48, 'susP')
    for i in range(8):
        a = i / 8 * 2 * pi
        kure(math.cos(a) * .092, math.sin(a) * .092, .24, .016, 'susP', n=8)
    pisir(h.nesne(), .04, .08)

    # ==== 8. PARCA: fener_alt & fener_ust (Yüksek sivri Gotik katedral demir kafes feneri · z yukarı) ====
    # fener_alt UV: x = [1374..1684], y = [1310..1460]
    h = Hafif('fener_alt')
    nf = 8
    halka(h, [(-.46, .045), (-.18, .075), (-.11, .22), (.0, .28), (.055, .28), (.055, .17)], nf, daire(nf), 1378, 1314, 302, 142)
    torna([(-.46, .045), (-.32, .055), (-.28, .092), (-.24, .055), (-.17, .072), (-.12, .17), (-.07, .23), (-.02, .25), (0, .285), (.055, .285), (.06, .265), (.055, .16)], 48, 'celik')
    for i in range(8):
        a = i / 8 * 2 * pi
        tel([(math.cos(a) * .06, math.sin(a) * .06, -.36), (math.cos(a) * .21, math.sin(a) * .21, -.12), (math.cos(a) * .288, math.sin(a) * .288, .02)], .018, 'sus', 8)
        kure(math.cos(a) * .288, math.sin(a) * .288, .025, .026, 'susP', n=10)
    pisir(h.nesne(), .05, .10)

    # fener_ust UV: x = [1374..1684], y = [1480..1700] (keskin sivri Gotik kule külahı)
    h = Hafif('fener_ust')
    halka(h, [(.64, .20), (.64, .36), (.70, .35), (.92, .22), (1.14, .08), (1.24, .11), (1.32, .06), (1.62, .003)], nf, daire(nf), 1378, 1484, 302, 212)
    torna([(.64, .20), (.635, .36), (.67, .375), (.70, .35), (.78, .30), (.92, .22), (1.06, .13), (1.14, .075), (1.20, .095), (1.24, .11), (1.29, .085), (1.35, .042), (1.62, .004)], 48, 'celik')
    for i in range(8):
        a = i / 8 * 2 * pi
        tel([(math.cos(a) * q, math.sin(a) * q, z) for z, q in ((.67, .375), (.80, .305), (.94, .225), (1.14, .085))], .018, 'susP', 8)
        # köşede dışa taşan gotik pençe dikeni
        tel([(math.cos(a) * .35, math.sin(a) * .35, .67), (math.cos(a) * .42, math.sin(a) * .42, .74)], .020, 'sus', 6, .005)
    pisir(h.nesne(), .05, .10)

    # ==== 9. DUZ malzeme yamaları (kodla çizilen diş, organ borusu, zincir, kasa aynı malzemeyi paylaşır) ====
    # UV: y = [1740..1820], x = 20 + i*100
    DUZ = {}
    for i, ad in enumerate(('sus', 'susP', 'celik', 'koyu', 'top', 'kemik')):
        x0 = 20 + i * 100
        y0 = 1740
        h = Hafif('_d' + ad)
        h.yuz([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [(x0, y0), (x0 + 80, y0), (x0 + 80, y0 + 80), (x0, y0 + 80)])
        kutu(3, 3, .1, .5, .5, -.05, ad)
        DUZ[ad] = [round((x0 + 40) / A, 5), round((y0 + 40) / A, 5)]
        pisir(h.nesne(), .05, .10)

    for k in list(PARCA):
        if k[0] == '_':
            del PARCA[k]
    yaz(JS, PNG)
    open(JS, 'a').write('export const SERIT = ' + json.dumps(SERIT) + ';\nexport const DUZ = ' + json.dumps(DUZ) + ';\n')


if ASAMA in ('', 'parca'):
    parcalar()


# ==== 10. BORDA (8x8 birim) ve GÜVERTE (4x4 birim) KAPLAMASI ====
def damar(ad, guc, koy):
    """Ahşap damarı: hem bump hem renk koyuluğu."""
    t = MAT[ad].node_tree
    L_ = t.links.new
    N = lambda k: t.nodes.new('ShaderNode' + k)
    tc, mp, nz, bp, mx, rp = N('NewGeometry'), N('Mapping'), N('TexNoise'), N('Bump'), N('MixRGB'), N('ValToRGB')
    mp.inputs['Scale'].default_value = (1.1, 26, 1)
    nz.inputs['Scale'].default_value = 1.65
    nz.inputs['Detail'].default_value = 7
    L_(tc.outputs['Position'], mp.inputs[0])
    L_(mp.outputs[0], nz.inputs['Vector'])
    bs = t.nodes[MAT[ad]['c']['normal']]
    e = t.nodes[MAT[ad]['c']['renk']]
    bv = bs.inputs['Normal'].links[0].from_socket
    rk = e.inputs[0].links[0].from_socket
    bp.inputs['Strength'].default_value = guc
    bp.inputs['Distance'].default_value = .013
    L_(nz.outputs['Fac'], bp.inputs['Height'])
    L_(bv, bp.inputs['Normal'])
    L_(bp.outputs[0], bs.inputs['Normal'])
    rp.color_ramp.elements[0].position = .35
    rp.color_ramp.elements[0].color = (koy, koy, koy, 1)
    rp.color_ramp.elements[1].position = .63
    rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    mx.blend_type = 'MULTIPLY'
    mx.inputs[0].default_value = 1
    L_(nz.outputs['Fac'], rp.inputs[0])
    L_(rk, mx.inputs[1])
    L_(rp.outputs[0], mx.inputs[2])
    L_(mx.outputs[0], e.inputs[0])


def kaplama(ad, B_, sira, renk, uz, puruz, metal, guc, koy, civi, midye=False):
    PARCA.clear()
    goruntuler()
    MAT.clear()
    H = B_ / sira
    malzeme('siyah', [.008, .012, .016], None, .92, 0, isik=False)
    malzeme('civi', hx(PAL['celikP']), hx('#c8e4f0'), .32, .82)
    malzeme('midye', hx(PAL['kemik']), hx(PAL['kemikP']), .55, .08, pah=.014)
    tn = {}
    for i in range(sira):
        c = renk((i + .5) / sira * B_)
        for t in range(3):
            k = f'{c}{t}'
            if k not in tn:
                tn[k] = 1
                malzeme(k, [min(1, v * (.86 + t * .13)) for v in hx(c)], [min(1, v * 1.48 + .035) for v in hx(c)], puruz * (1.12 - t * .10), metal, pah=.02)
                damar(k, guc, koy)
                eskit(k, .24)
        m = round(B_ / uz)
        x0 = -rnd.random() * uz
        kes = [x0 + (k + (rnd.random() - .5) * .5 * (0 < k < m)) * B_ / m for k in range(m + 1)]
        for a, b in zip(kes, kes[1:]):
            t = rnd.randrange(3)
            dz = rnd.random() * .026
            ar = .030
            for o in (0, B_):
                kutu(b - a - ar, H - ar - .002, .10, (a + b) / 2 + o, (i + .5) * H, -.05 + dz, f'{c}{t}')
                if civi:
                    for q in (a + .08, b - .08):
                        for yy in (.27, .73):
                            kure(q + o, (i + yy) * H, dz + .003, .017, 'civi', (1, 1, .55), 8)
                # Su hattı ve alt sıralarda kabartma midye kümeleri
                if midye and i < 12 and rnd.random() < (.38 if i < 6 else .16):
                    mx_ = a + .22 + rnd.random() * max(.1, b - a - .44)
                    my_ = (i + .25 + rnd.random() * .5) * H
                    for _ in range(rnd.randint(2, 4)):
                        ox = (rnd.random() - .5) * .14
                        oy = (rnd.random() - .5) * .10
                        rm = .024 + rnd.random() * .024
                        kure(mx_ + ox + o, my_ + oy, dz + .008, rm, 'midye', (1, .9, .65), 8)
                        kure(mx_ + ox + o, my_ + oy, dz + .008 + rm * .45, rm * .42, 'siyah', (1, .9, .4), 6)
    kutu(B_ * 3, B_ * 3, .02, B_ / 2, B_ / 2, -.07, 'siyah')
    h = Hafif('_k')
    h.yuz([(0, 0, 0), (B_, 0, 0), (B_, B_, 0), (0, B_, 0)], [(0, 0), (A, 0), (A, A), (0, A)])
    pisir(h.nesne(), .09, .22)
    PARCA.clear()
    yaz(os.devnull, PNG + ad)


def bordaRenk(y):
    y -= 6
    return PAL['su'] if y < -4.2 else PAL['orta'] if y < -3.3 else PAL['bant'] if y < -1.55 else PAL['orta'] if y < -.85 else PAL['ust']


if ASAMA in ('', 'borda'):
    kaplama('_borda', 8, 28, bordaRenk, 2.6, .66, .18, .75, .52, True, midye=True)
if ASAMA in ('', 'guverte'):
    kaplama('_guverte', 4, 18, lambda y: PAL['guv'], 1.9, .78, .08, .68, .56, False, midye=False)

print('BITTI', flush=True)
