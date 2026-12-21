"""Çelik Rüzgâr parça takımı + borda ve güverte kaplaması.
Çalıştır: Blender -b -P tools/blender-kalip/celik_ruzgar.py -- <çıktı.js> <doku öneki> [palet] [parca|borda|guverte]
Aşama verilirse yalnız o bölüm üretilir; üçü ayrı süreçte aynı anda çalışabilir."""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kalip as K; from kalip import *
ARG = sys.argv[sys.argv.index('--') + 1:]; JS, PNG = ARG[:2]; PALET = ARG[2] if len(ARG) > 2 else 'altin'; ASAMA = ARG[3] if len(ARG) > 3 else ''
P_ = {  # sus: tek parlak süsleme rengi; bant: top kuşağı, ust: küpeşte bordası, orta: su üstü, su: su hattı
    'altin': dict(sus='#c8963c', susP='#ffe6a8', celik='#39434f', celikP='#c3d2e2', top='#2a3038', topP='#a9b9ca', zemin='#1a1f26', ust='#46515f', bant='#262d36', orta='#39434f', su='#161a20', guv='#4b4c50'),
    'gumus': dict(sus='#d3dfec', susP='#ffffff', celik='#2b3a4e', celikP='#b4cdea', top='#222b36', topP='#a4bad2', zemin='#121b28', ust='#2c405c', bant='#182334', orta='#243550', su='#0f151e', guv='#44484f'),
    # kizil: obsidyen gövde. Tek parça yeşim alt tonlu siyah ahşap, dövme demir, kararmış pirinç; renk yalnız yılanda ve yelkende
    'kizil': dict(sus='#8a6026', susP='#dcae60', celik='#20292a', celikP='#6f8482', top='#1f2627', topP='#7d8f8d', zemin='#0c1212', ust='#14201f', bant='#0f1918', orta='#121c1b', su='#0b1111', guv='#3c4542', eski='#3a4d49'),
}
P_ = P_[PALET]
ESKI = P_.get('eski')  # verilirse boya yer yer aşınır, altından çıplak ahşap görünür; maden mat ve dövmedir
M_ = (.42, .30, .62) if ESKI else (.10, .075, .17)
baslat(); goruntuler(); pi = math.pi; rnd = random.Random(7)
malzeme('sus', hx(P_['sus']), hx(P_['susP']), M_[0]); malzeme('susP', hx(P_['susP']), hx('#e8c98a' if ESKI else '#ffffff'), M_[1])
malzeme('celik', hx(P_['celik']), hx(P_['celikP']), M_[2]); malzeme('koyu', hx(P_['zemin']), hx(P_['celik']), .34, .7)
malzeme('top', hx(P_['top']), hx(P_['topP']), .46 if ESKI else .14, 1, hx(P_['topP'])); malzeme('siyah', [.012, .012, .014], None, 1, 0, isik=False)

YILAN = dict(yjade='#1c9a80', yacik='#45bd9c', ykoyu='#0a3c3a', ykizil='#b3241a', yot='#d8962e', ykemik='#e2d2ac')  # gövde koyu, yılan canlı: uzaktan önce yılan okunur
def eskit(ad, bz):  # iri ölçekli aşınma: boya dökülür, ahşap ağarır; x yönünde dokunun kenarında birleşir
    t = MAT[ad].node_tree; L_ = t.links.new; N = lambda k: t.nodes.new('ShaderNode' + k)
    def mat(op, a, b=None):
        m = N('Math'); m.operation = op; L_(a, m.inputs[0])
        if b is not None: m.inputs[1].default_value = b
        return m.outputs[0]
    g, x, c = N('NewGeometry'), N('SeparateXYZ'), N('CombineXYZ'); L_(g.outputs['Position'], x.inputs[0]); a = mat('MULTIPLY', x.outputs[0], 2 * pi / 8)
    L_(mat('COSINE', a), c.inputs[0]); L_(mat('SINE', a), c.inputs[1]); L_(mat('MULTIPLY', x.outputs[1], 2.4), c.inputs[2]); e = t.nodes[MAT[ad]['c']['renk']]
    for olcek, p0, p1, renk, guc in ((2.6, .56, .66, hx(ESKI), bz), (1.1, .50, .72, hx('#070b0b'), .45)):
        nz, rp, mx, f = N('TexNoise'), N('ValToRGB'), N('MixRGB'), N('Math'); nz.inputs['Scale'].default_value = olcek; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .68; L_(c.outputs[0], nz.inputs['Vector']); L_(nz.outputs['Fac'], rp.inputs[0])
        rp.color_ramp.elements[0].position = p0; rp.color_ramp.elements[0].color = (0, 0, 0, 1); rp.color_ramp.elements[1].position = p1; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
        f.operation = 'MULTIPLY'; f.inputs[1].default_value = guc; L_(rp.outputs[0], f.inputs[0]); L_(f.outputs[0], mx.inputs[0]); L_(e.inputs[0].links[0].from_socket, mx.inputs[1]); mx.inputs[2].default_value = (*renk[:3], 1); L_(mx.outputs[0], e.inputs[0])

for k, c in YILAN.items(): malzeme(k, hx(c), hx('#a48a60'), .72, 0, pah=.022); ESKI and eskit(k, .16)  # oyma ahşap üstünde yer yer aşınmış canlı boya

kis_ = lambda x: max(0, min(1, x))
def parcalar():
    # ==== 1. ŞERİTLER (8 birimde bir tekrar eder) ====
    global SERIT
    SERIT = {}
    def serit(ad, y0, pr, px, ters=False):
        h = Hafif('_' + ad); y = [y0]
        for p in px: y.append(y[-1] + p)
        for i in range(len(px)):
            (d0, a0), (d1, a1) = pr[i], pr[i + 1]
            q, uv = [(0, a0, d0), (8, a0, d0), (8, a1, d1), (0, a1, d1)], [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])]
            h.yuz(q[::-1] if ters else q, uv[::-1] if ters else uv)
        SERIT[ad] = {'p': pr, 'v': [round(q / A, 5) for q in y]}; pisir(h.nesne(), .08, .12)
    def cizgi(y, z, r, mat): tel([(-1, y, z), (4, y, z), (9, y, z)], r, mat, 12)
    def pah(y0, z0, y1, z1, zi, mat):
        ag([(-1, y0, z0 + .002), (9, y0, z0 + .002), (9, y1 + .002, z1), (-1, y1 + .002, z1), (9, y1 + .002, zi), (-1, y1 + .002, zi)], [(0, 1, 2, 3), (3, 2, 4, 5)], mat, kapali=False)
    # ağır çelik kuşak: perçinli levhalar, cilalı üst pah
    kutu(10, .33, .20, 4, -.005, .10, 'celik')
    for i in range(-1, 10):
        kutu(.16, .27, .222, i, -.03, .111, 'celik')
        for y in (-.115, .045): kure(i, y, .222, .034, 'susP', (1, 1, .7), 14)
        for x in (.28, .50, .72):
            for y in (-.115, .045): kure(i + x, y, .20, .020, 'celik', (1, 1, .8), 12)
    cizgi(-.035, .20, .012, 'koyu')
    pah(.10, .21, .17, .15, 0, 'celik')
    serit('kusak', 4, [(0, -.17), (.17, -.17), (.21, -.12), (.21, .10), (.15, .17), (0, .17)], [22, 20, 58, 26, 22])
    # altın halat silme: burgulu halat, iki yanında ince fitil
    kutu(10, .16, .07, 4, 0, .035, 'sus')
    for y in (-.066, .066): cizgi(y, .062, .017, 'susP')
    for i in range(-8, 137): kure(i * .0625, 0, .078, .056, 'sus', (.46, 1, .95), 14, Matrix.Rotation(-.60, 3, 'Z'))
    serit('halat', 176, [(0, -.085), (.105, -.052), (.132, 0), (.105, .052), (0, .085)], [24, 20, 20, 24])
    # küpeşte başlığı: koyu çelik, dış kenarı parlak silmeli
    P = [(-.25, -.02), (-.25, .07), (-.20, .12), (.13, .12), (.19, .06), (.19, -.05)]
    ag([(x, y, z) for x in (-1, 9) for z, y in P], [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], 'celik', kapali=False)
    q = [V((x, P[k][1] + .003, P[k][0] + .003)) for x, k in ((-1, 3), (9, 3), (9, 4), (-1, 4))]; ag(q, [(3, 2, 1, 0)], 'susP', kapali=False)
    for z in (-.165, .095): cizgi(.12, z, .013, 'sus')
    for i in range(-1, 10):
        kutu(.012, .02, .24, i, .116, -.035, 'koyu')
        for x in (-.09, .09): kure(i + x, .12, -.035, .020, 'susP', (1, .6, 1), 12)
    serit('baslik', 276, P, [16, 14, 70, 18, 16], True)
    # kıvrım dal frizi: koyu zemin üstünde işlemeli altın
    kutu(10, .60, .05, 4, 0, .025, 'koyu')
    for y in (-.275, .275): cizgi(y, .052, .020, 'sus')
    if ESKI:  # basamaklı kıvrım (Orta Amerika step-fret): merdiven + köşeli sarmal
        for i in range(-1, 9):
            b_ = lambda x0, y0, x1, y1, m='sus': kutu(x1 - x0, y1 - y0, .055, i + (x0 + x1) / 2, (y0 + y1) / 2, .070, m)
            for k in range(4): b_(.03 + k * .085, -.235, .03 + (k + 1) * .085 + .002, -.235 + (k + 1) * .112, 'celik')
            b_(.44, -.235, .505, .235); b_(.44, .170, .95, .235); b_(.885, -.115, .95, .235); b_(.60, -.115, .95, -.050); b_(.60, -.115, .665, .085); b_(.60, .020, .80, .085)
            b_(.505, -.235, .97, -.180, 'celik')
    else:
        def yaprak(x, y, a, b, mat='sus'):
            kure(x, y, .055, b, mat, (1, .34, .26), 14, Matrix.Rotation(a, 3, 'Z'))
        for i in range(-1, 9):
            s = 1 if i % 2 == 0 else -1
            tel([(i + t / 20, s * .135 * math.sin(t / 20 * pi) * -1, .058) for t in range(21)], .022, 'sus', 10)
            c = (i + .5, s * .045); tel(sarmal(c[0], c[1], .060, .165, 1.7, s, -s * pi / 2 + (pi if s < 0 else pi)), .026, 'sus', 12, .012); kure(c[0], c[1], .062, .040, 'susP', (1, 1, .8), 16)
            for a, b, t in ((.05, .16, .9), (.24, .215, .25), (.78, .215, -.25), (.95, .16, -.9)): yaprak(i + a, s * b, s * t, .085)
            for a in (.12, .88): yaprak(i + a, -s * .19, -s * (.5 if a < .5 else -.5), .060, 'susP')
    serit('friz', 426, [(0, -.31), (.055, -.295), (.055, .295), (0, .31)], [8, 156, 8])

    # ==== 2. Halka kurucu: kapalı bir çizgi boyunca profil gezdirir ====
    def daire(n): return lambda i, o: (math.cos(i / n * 2 * pi) * o, math.sin(i / n * 2 * pi) * o)
    def halka(h, pr, n, yer, x0, y0, w, hh, kapali=True, duz=False):
        """pr: [(z, uzaklık)], yer(i, uzaklık) -> x, y"""
        uz = [0]
        for (a, b), (c, d) in zip(pr, pr[1:]): uz.append(uz[-1] + math.hypot(c - a, d - b))
        px = lambda i, j: (x0 + i / n * w, y0 + uz[j] / uz[-1] * hh)
        for j in range(len(pr) - 1):
            e = V((pr[j + 1][0] - pr[j][0], pr[j + 1][1] - pr[j][1])).normalized()
            for i in range(n):
                q, m = [], []
                for ii, jj in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    x, y = yer(ii, pr[jj][1]); q.append((x, y, pr[jj][0])); r = V((x, y)).normalized() if abs(x) + abs(y) > 1e-6 else V((1, 0)); m.append((r.x * e.x, r.y * e.x, -e.y))
                h.yuz(q, [px(i, j), px(i + 1, j), px(i + 1, j + 1), px(i, j + 1)], None if duz else m)

    # ==== 4. UZUN TOP (z ileri; r=.30, boy=2.0) ====
    r, BO = .30, 2.0
    PR = [(.24, .98), (.43, .90), (.47, 1.08), (.515, .88), (.78, .70), (.835, .72), (.865, .98), (.935, 1.10), (1, .98), (1, .60), (.80, .55)]
    h = Hafif('top'); n = 14; halka(h, [(t * BO, k * r) for t, k in PR], n, daire(n), 1014, 606, 500, 470)
    for i in range(0, n, 2): h.yuz([(0, 0, .80 * BO), *((*daire(n)(k, .55 * r), .80 * BO) for k in (i, i + 2))], [(520, 930), (560, 926), (560, 940)], [(0, 0, 1)] * 3)
    T = lambda l: [(t * BO, q * r) for t, q in l]
    torna(T([(.20, 1.0), (.25, .98), (.42, .905), (.44, .88)]), 96, 'top'); torna(T([(.505, .885), (.53, .87), (.78, .70), (.80, .695), (.835, .72), (.85, .80), (.858, .90)]), 96, 'top')
    torna(T([(.425, .85), (.43, .97), (.44, 1.03), (.452, .98), (.458, 1.02), (.47, 1.08), (.482, 1.03), (.49, .97), (.50, 1.0), (.508, .95), (.512, .84)]), 96, 'sus')
    torna(T([(.85, .74), (.856, .95), (.868, 1.0), (.88, .97), (.888, .985), (.91, 1.07), (.935, 1.11), (.965, 1.08), (.99, 1.02), (1.001, .96), (1.003, .74), (.995, .64), (.975, .60)]), 96, 'sus')
    torna(T([(.98, .605), (.80, .555), (.795, 0)]), 64, 'siyah')
    torna(T([(.245, .96), (.25, 1.04), (.268, 1.05), (.276, .95)]), 96, 'sus'); torna(T([(.640, .77), (.645, .835), (.660, .83), (.665, .76)]), 96, 'sus')
    for i in range(36): a = i / 36 * 2 * pi; kure(math.cos(a) * r * 1.06, math.sin(a) * r * 1.06, .47 * BO, .022, 'susP', n=10)
    for i in range(12):
        M_ = Matrix.Rotation((i + .5) / 12 * 2 * pi, 3, 'Z'); tel([tuple(M_ @ V((r * (.98 - (t - .25) * .45), 0, t * BO))) for t in (.29, .35, .41)], .013, 'susP', 10, .009)
        tel([tuple(M_ @ V((r * (.875 - (t - .515) * .66), 0, t * BO))) for t in (.53, .58, .628)], .012, 'celik', 10, .010)
    pisir(h.nesne(), .05, .12)

    # ==== 6. KEMERLİ PENCERE KASASI (iç .56 x .98) ====
    def kemer(w, a, b, k):  # sağ alttan saat yönü tersine
        return [(w, -a), (w, b)] + [(math.cos(t / k * pi) * w, b + math.sin(t / k * pi) * w * .85) for t in range(1, k)] + [(-w, b), (-w, -a)]
    def dis(L):  # kapalı çizginin köşe dışa normali
        N_ = []
        for i in range(len(L)):
            a, b, c = V(L[i - 1]), V(L[i]), V(L[(i + 1) % len(L)]); n1, n2 = (b - a).normalized(), (c - b).normalized(); n1, n2 = V((n1.y, -n1.x)), V((n2.y, -n2.x)); m = (n1 + n2); N_.append(m / max(.3, m.dot(n1)))
        return N_
    L = kemer(.28, .46, .26, 6); N_ = dis(L); nl = len(L)
    yer = lambda i, o: (L[i % nl][0] + N_[i % nl].x * o, L[i % nl][1] + N_[i % nl].y * o)
    h = Hafif('pencere'); halka(h, [(-.04, .125), (.12, .115), (.165, .075), (.150, .015), (.03, .0)], nl, yer, 6, 1096, 990, 190, duz=True)
    L2 = kemer(.28, .46, .26, 30); N2 = dis(L2)
    def dolas(o, z, r_, m): tel([(p[0] + q.x * o, p[1] + q.y * o, z) for p, q in zip(L2, N2)], r_, m, 12, kapali=True)
    nn = len(L2); PF = [(-.05, .125), (.10, .125), (.115, .11), (.15, .10), (.155, .03), (.14, .012), (.03, 0)]
    ag([(L2[i][0] + N2[i].x * o, L2[i][1] + N2[i].y * o, z) for z, o in PF for i in range(nn)], [(j * nn + i, j * nn + (i + 1) % nn, (j + 1) * nn + (i + 1) % nn, (j + 1) * nn + i) for j in range(len(PF) - 1) for i in range(nn)], 'sus', kapali=False)
    dolas(.085, .150, .022, 'susP'); dolas(.028, .152, .014, 'susP')
    for i in range(0, nn): kure(L2[i][0] + N2[i].x * .057, L2[i][1] + N2[i].y * .057, .155, .016, 'susP', n=10)
    for t in range(9): 
        for s in (-1, 1): kure(s * .337, -.40 + t * .082, .155, .016, 'susP', n=10)
    pisir(h.nesne(), .06, .12)

    # ==== 8. TORNA BABA + FENER (z yukarı) ====
    h = Hafif('baba'); n = 8; BP = [(0, .085), (.06, .085), (.10, .045), (.22, .078), (.40, .040), (.46, .070), (.52, .070)]
    halka(h, BP, n, daire(n), 1014, 1096, 320, 180)
    torna([(0, .085), (.05, .085), (.062, .072), (.075, .050), (.09, .046), (.10, .052), (.115, .048), (.15, .066), (.21, .080), (.26, .072), (.33, .050), (.39, .040), (.405, .052), (.42, .044), (.44, .060), (.46, .070), (.52, .070)], 48, 'sus'); torna([(.20, .082), (.21, .087), (.22, .082)], 48, 'susP')
    pisir(h.nesne(), .04, .08)
    h = Hafif('fener_alt'); n = 8; halka(h, [(-.42, .05), (-.16, .075), (-.10, .21), (.0, .27), (.05, .27), (.05, .16)], n, daire(n), 1528, 1126, 300, 130)
    torna([(-.42, .05), (-.30, .055), (-.27, .085), (-.24, .055), (-.17, .07), (-.12, .16), (-.08, .22), (-.03, .235), (-.01, .27), (.05, .275), (.055, .26), (.052, .15)], 48, 'sus')
    for i in range(16): a = i / 16 * 2 * pi; kure(math.cos(a) * .272, math.sin(a) * .272, .02, .026, 'susP', n=10)
    pisir(h.nesne(), .05, .10)
    h = Hafif('fener_ust'); halka(h, [(.62, .20), (.62, .34), (.68, .335), (.86, .20), (.96, .07), (1.04, .10), (1.12, .07), (1.34, .002)], n, daire(n), 1528, 1262, 300, 200)
    torna([(.62, .20), (.615, .34), (.65, .35), (.68, .335), (.72, .30), (.78, .275), (.86, .20), (.92, .10), (.95, .065), (.98, .07), (1.01, .095), (1.04, .10), (1.08, .09), (1.12, .055), (1.18, .035), (1.34, .003)], 48, 'sus')
    for i in range(8): a = (i + .0) / 8 * 2 * pi; tel([(math.cos(a) * q, math.sin(a) * q, z) for z, q in ((.66, .342), (.74, .292), (.86, .205), (.94, .08))], .016, 'susP', 8)
    pisir(h.nesne(), .05, .10)
    # ==== 8b. TÜYLÜ YILAN DERİSİ: u baştan kuyruğa, alttan üste karın plakaları, pullar, sırt tüyleri (8 birimde tekrar eder) ====
    h = Hafif('_yilan'); YH = 1.72; h.yuz([(0, 0, .13), (8, 0, .13), (8, YH, .13), (0, YH, .13)], [(0, 1590), (A, 1590), (A, 2030), (0, 2030)])
    kutu(10, YH + .3, .04, 4, YH / 2, -.02, 'siyah'); eg = lambda a, b=0: Matrix.Rotation(b, 3, 'Z') @ Matrix.Rotation(-a, 3, 'Y')
    def pul(x, y, z, w, b, m, a=.30, yon=0, om=True):  # bindirmeli sivri pul: ucu kuyruğa bakar, ortası omurgalı
        M = eg(a, yon); n = 12; L = [(-w * .75, 0)] + [(w * (-.75 + 1.75 * k / 6), b * math.sin(pi * min(1, (k / 6) ** .62)) ** .8) for k in range(1, 6)] + [(w, 0)]; L += [(x_, -y_) for x_, y_ in L[1:-1][::-1]]
        k = len(L); v = [V((x, y, z)) + M @ V((0, 0, .30 * b))]; v += [V((x, y, z)) + M @ V((u * .72, t * .72, .24 * b)) for u, t in L] + [V((x, y, z)) + M @ V((u, t, 0)) for u, t in L] + [V((x, y, z)) + M @ V((u, t, -.5 * b)) for u, t in L]
        f = [(0, 1 + (i + 1) % k, 1 + i) for i in range(k)] + [(1 + q * k + i, 1 + q * k + (i + 1) % k, 1 + (q + 1) * k + (i + 1) % k, 1 + (q + 1) * k + i) for q in range(2) for i in range(k)]
        ag(v, f, m, True); om and tel([V((x, y, z)) + M @ V((w * t, 0, .27 * b)) for t in (-.4, .2, .80)], .10 * b, m, 6, .03 * b)
    for i in range(-3, 36): kure(i * .25, .15, .005, .17, 'yot', (.86, 1.35, .42), 18, eg(.16))                                # karın plakaları: geniş, sakin
    tel([(-1, .375, .085), (4, .375, .085), (9, .375, .085)], .026, 'yot', 10)
    for q in range(7):                                                                                                       # pullar: yeşim; sırtta açık kenarlı koyu baklavalar, ortasında tek altın pul
        for i in range(-3, 54):
            c = (i * 2 + q % 2) % 20; e = min(c, 20 - c) + abs(q - 3); pul(i * .16 + (q % 2) * .08, .455 + q * .118, .035, .125, .080, 'yot' if e == 0 or (e == 1 and q == 3) else 'ykoyu' if e <= 4 else 'yacik' if e <= 5 else 'yjade')
    for i in range(-3, 36):                                                                                                  # sırt tüyleri: kuyruğa yatık, iki kat
        for y, b, m in ((1.60, .27, 'yjade'), (1.36, .24, 'ykizil')):
            t = i * .25 + (.125 if m == 'ykizil' else 0); kure(t, y, .035 if m == 'yjade' else .055, b, m, (1, .42, .20), 18, eg(.16, .55)); c = eg(.16, .55); tel([V((t, y, .055 if m == 'yjade' else .075)) + c @ V((k * b, 0, .20 * b * math.sqrt(max(0, 1 - k * k)))) for k in (-.9, -.4, .1, .5, .85)], .013, 'ykemik' if m == 'yjade' else 'yot', 6)
    pisir(h.nesne(), .14, .30)
    # ==== 8c. BAŞ DERİSİ: x enseden (0) buruna (3), y dudaktan (0) tepe çizgisine (1). Dudak plakaları, göz bandı, iri tepe plakaları, burun deliği ====
    h = Hafif('_bas'); h.yuz([(0, 0, .13), (3, 0, .13), (3, 1, .13), (0, 1, .13)], [(6, 606), (996, 606), (996, 936), (6, 936)]); kutu(3.6, 1.6, .04, 1.5, .5, -.02, 'siyah'); GERI = pi
    for i in range(-1, 22): kure(i * .15, .055, .02, .085, 'yacik' if i > 1 else 'yjade', (1.0, 1.15, .50), 14)                 # dudak plakaları
    for q in range(5):                                                                                                       # yanak ve şakak: gözden enseye koyu bant
        for i in range(-1, 25):
            x, y = 3.0 - i * .13 - (q % 2) * .065, .20 + q * .095; bant = .24 < y - .07 * (1.2 - x) * (x < 1.2) < .50 and x < 1.55
            if x > -.2: pul(x, y, .03, .105, .068, 'ykoyu' if bant else 'yjade', .26, GERI)
    for q in range(3):                                                                                                       # tepe: buruna doğru küçülen iri plakalar
        x = 3.05 - (q % 2) * .10
        while x > -.2: w = .13 + .06 * kis_(3 - x); pul(x - w * .5, .70 + q * .135, .045 + q * .01, w, .092, 'yot' if q == 2 and .75 < x < 2.2 else 'yacik' if q == 1 and x > 1.4 else 'yjade', .20, GERI); x -= w * 1.35
    kure(2.74, .52, .07, .085, 'yjade', (1.5, 1, .8), 18); kure(2.76, .51, .13, .045, 'siyah', (1.5, .8, .9), 14)
    pisir(h.nesne(), .16, .30)
    # ==== 8d. TÜYLER: yelkendeki quetzal tüyünün oyması. x dipten (0) uca (5), y en (0..1) ====
    for ad, x0, zem, dal, kenar in (('_tyesim', 8, 'ykoyu', 'yjade', 'yacik'), ('_tkizil', 708, 'ykizil', 'ykizil', 'yot')):
        h = Hafif(ad); h.yuz([(0, 0, .12), (5, 0, .12), (5, 1, .12), (0, 1, .12)], [(x0, 1322), (x0 + 680, 1322), (x0 + 680, 1458), (x0, 1458)]); kutu(6, 1.6, .04, 2.5, .5, -.02, zem)
        for i in range(-6, 58):                                                                                              # tüy telleri: uca yatık
            for t in (-1, 1): x = i * .092; tel([(x, .5, .015), (x + .16, .5 + t * .26, .035), (x + .42, .5 + t * .56, .010)], .036, dal if (i * 7 + t) % 9 else zem, 6, .022)
        tel([(-.5, .5, .05), (2.5, .5, .05), (4.4, .5, .035)], .055, 'ykemik', 10, .018)
        if ad == '_tyesim':                                                                                                  # göz: altın, kızıl, kara
            for a, b, m, z in ((.56, .36, 'yot', .03), (.42, .27, 'ykoyu', .055), (.33, .21, 'ykizil', .075), (.16, .11, 'siyah', .105)): kure(4.28, .5, z, 1, m, (a, b, .05), 28)
        else: [kure(4.72, .5, .03, 1, 'yot', (.34, .5, .05), 24)]
        pisir(h.nesne(), .10, .20)
    # düz maden yamaları: kodla çizilen küçük parçalar aynı malzemeyi kullanır
    DUZ = {}
    for i, (ad, m) in enumerate((('sus', 'sus'), ('celik', 'celik'), ('koyu', 'koyu'), ('top', 'top'), ('yjade', 'yjade'), ('ykizil', 'ykizil'), ('yot', 'yot'), ('ykemik', 'ykemik'), ('ykoyu', 'ykoyu'))):
        x, y = (1500 + i * 100, 1500) if i < 4 else (500 + (i - 4) * 100, 950); h = Hafif('_d' + ad); h.yuz([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [(x, y), (x + 80, y), (x + 80, y + 80), (x, y + 80)]); kutu(3, 3, .1, .5, .5, -.05, m); DUZ[ad] = [(x + 40) / A, (y + 40) / A]; pisir(h.nesne(), .05, .1)
    for k in list(PARCA):
        if k[0] == '_': del PARCA[k]
    yaz(JS, PNG); open(JS, 'a').write('export const SERIT = ' + json.dumps(SERIT) + ';\nexport const DUZ = ' + json.dumps(DUZ) + ';\n')

if ASAMA in ('', 'parca'): parcalar()

# ==== 9. BORDA (8 x 8 birim) ve GÜVERTE (4 x 4 birim) KAPLAMASI ====
def damar(ad, guc, koy):  # ahşap damarı: hem kabartma hem renk
    t = MAT[ad].node_tree; L_ = t.links.new; N = lambda k: t.nodes.new('ShaderNode' + k)
    tc, mp, nz, bp, mx, rp = N('NewGeometry'), N('Mapping'), N('TexNoise'), N('Bump'), N('MixRGB'), N('ValToRGB')
    mp.inputs['Scale'].default_value = (1.1, 26, 1); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 7; L_(tc.outputs['Position'], mp.inputs[0]); L_(mp.outputs[0], nz.inputs['Vector'])
    bs = t.nodes[MAT[ad]['c']['normal']]; e = t.nodes[MAT[ad]['c']['renk']]; bv = bs.inputs['Normal'].links[0].from_socket; rk = e.inputs[0].links[0].from_socket
    bp.inputs['Strength'].default_value = guc; bp.inputs['Distance'].default_value = .012; L_(nz.outputs['Fac'], bp.inputs['Height']); L_(bv, bp.inputs['Normal']); L_(bp.outputs[0], bs.inputs['Normal'])
    rp.color_ramp.elements[0].position = .36; rp.color_ramp.elements[0].color = (koy, koy, koy, 1); rp.color_ramp.elements[1].position = .62; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L_(nz.outputs['Fac'], rp.inputs[0]); L_(rk, mx.inputs[1]); L_(rp.outputs[0], mx.inputs[2]); L_(mx.outputs[0], e.inputs[0])
def kaplama(ad, B_, sira, renk, uz, puruz, metal, guc, koy, civi):
    PARCA.clear(); goruntuler(); MAT.clear(); H = B_ / sira
    malzeme('siyah', [.010, .011, .013], None, .9, 0, isik=False); malzeme('civi', hx('#0c1010') if ESKI else hx(P_['celikP']), None, .8 if ESKI else .25, 0 if ESKI else .8); tn = {}
    for i in range(sira):
        c = renk((i + .5) / sira * B_)
        for t in range(3):
            k = f'{c}{t}'
            if k not in tn: tn[k] = 1; malzeme(k, [min(1, v * (.86 + t * .13)) for v in hx(c)], [min(1, v * 1.45 + .03) for v in hx(c)], puruz * (1.12 - t * .10), metal, pah=.02); damar(k, guc, koy); ESKI and eskit(k, .20)
        m = round(B_ / uz); x0 = -rnd.random() * uz; kes = [x0 + (k + (rnd.random() - .5) * .5 * (0 < k < m)) * B_ / m for k in range(m + 1)]  # tam tur: uçlar dokunun kenarında birleşir
        for a, b in zip(kes, kes[1:]):
            t = rnd.randrange(3); dz = rnd.random() * (.024 if ESKI else .010); ar = .030 if ESKI else .016
            for o in (0, B_):
                kutu(b - a - ar, H - ar - .002, .10, (a + b) / 2 + o, (i + .5) * H, -.05 + dz, f'{c}{t}')
                if civi:
                    for q in (a + .07, b - .07):
                        for y in (.27, .73): kure(q + o, (i + y) * H, dz, .016, 'civi', (1, 1, .5), 10)
    kutu(B_ * 3, B_ * 3, .02, B_ / 2, B_ / 2, -.07, 'siyah')
    h = Hafif('_k'); h.yuz([(0, 0, 0), (B_, 0, 0), (B_, B_, 0), (0, B_, 0)], [(0, 0), (A, 0), (A, A), (0, A)]); pisir(h.nesne(), .08, .2); PARCA.clear(); yaz(os.devnull, PNG + ad)
def bordaRenk(y):
    y -= 6; return P_['su'] if y < -4.5 else P_['orta'] if y < -3.65 else P_['bant'] if y < -1.80 else P_['orta'] if y < -1.05 else P_['ust']  # 0 = güverte hattı
if ASAMA in ('', 'borda'): kaplama('_borda', 8, 30, bordaRenk, 2.7, *((.82, 0, .75, .50) if ESKI else (.40, .50, .30, .80)), True)
if ASAMA in ('', 'guverte'): kaplama('_guverte', 4, 18, lambda y: P_['guv'], 1.9, .85 if ESKI else .62, 0, *((.7, .55) if ESKI else (.35, .72)), False)
print('BITTI')
