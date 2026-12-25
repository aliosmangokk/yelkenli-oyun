"""Sis Hayaleti parça takımı + borda ve güverte tahtası (Gece Laciverti · Buz Grisi).
Çalıştır: Blender -b -P tools/blender-kalip/sis_hayaleti.py -- client/src/render/sisHayaletiKalip.js client/public/gemi-kalip/sis_hayaleti [parca|borda|guverte]"""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kalip import *
ARG = sys.argv[sys.argv.index('--') + 1:]; JS, PNG = ARG[:2]; ASAMA = ARG[2] if len(ARG) > 2 else ''
pi = math.pi; rnd = random.Random(11)
def rk(h, k=1): return [min(1, c * k) for c in hx(h)]  # oyun #renk değerini ham okur (renkYonetimi.js): dönüştürmeden pişirilir
baslat(); goruntuler()

def daire(n, f=0): return lambda i, o: (math.cos(i / n * 2 * pi + f) * o, math.sin(i / n * 2 * pi + f) * o)
def halka(h, pr, n, yer, x0, y0, w, hh, duz=False):
    """pr: [(z, uzaklık)] kapalı çizgi boyunca gezer; yer(i, uzaklık) -> x, y"""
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
def gezdir(pr, L, mat, koyu=None):
    """köşeli kapalı çizgi boyunca profil: L(o) -> o kadar dışarıdaki köşeler"""
    n = len(L(0)); ag([(x, y, z) for z, o in pr for x, y in L(o)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)], mat, koyu=koyu, kapali=False)
def blok(h, w, hh, d, p, x0, y0, s):
    """ön yüzü 45 derece pahlı, arkası açık kutu; doku yüzler açılmış halde (s piksel/birim)"""
    X, Y = [-w / 2, -w / 2, -w / 2 + p, w / 2 - p, w / 2, w / 2], [-hh / 2, -hh / 2, -hh / 2 + p, hh / 2 - p, hh / 2, hh / 2]
    k = p * 1.414; U = [0, d, d + k, d + k + w - 2 * p, d + 2 * k + w - 2 * p, 2 * d + 2 * k + w - 2 * p]; W = [0, d, d + k, d + k + hh - 2 * p, d + 2 * k + hh - 2 * p, 2 * d + 2 * k + hh - 2 * p]
    Z = lambda i: (0, d - p, d)[min(i, 5 - i)]
    def y4(k_):  # (i, j, z) köşeleri
        h.yuz([(X[i], Y[j], z) for i, j, z in k_], [(x0 + U[i] * s, y0 + W[j] * s) for i, j, z in k_])
    a, b = d - p, d
    y4([(2, 2, b), (3, 2, b), (3, 3, b), (2, 3, b)])
    y4([(1, 1, a), (4, 1, a), (3, 2, b), (2, 2, b)]); y4([(2, 3, b), (3, 3, b), (4, 4, a), (1, 4, a)]); y4([(1, 1, a), (2, 2, b), (2, 3, b), (1, 4, a)]); y4([(3, 2, b), (4, 1, a), (4, 4, a), (3, 3, b)])
    y4([(1, 0, 0), (4, 0, 0), (4, 1, a), (1, 1, a)]); y4([(1, 4, a), (4, 4, a), (4, 5, 0), (1, 5, 0)]); y4([(0, 1, 0), (1, 1, a), (1, 4, a), (0, 4, 0)]); y4([(4, 1, a), (5, 1, 0), (5, 4, 0), (4, 4, a)])
def pahliKutu(w, h, d, p, mat):
    v = [(x, y, z) for z, q in ((0, 0), (d - p, 0), (d, p)) for x, y in ((-w / 2 + q, -h / 2 + q), (w / 2 - q, -h / 2 + q), (w / 2 - q, h / 2 - q), (-w / 2 + q, h / 2 - q))]
    ag(v, [(3, 2, 1, 0), (8, 9, 10, 11)] + [(j * 4 + i, j * 4 + (i + 1) % 4, j * 4 + 4 + (i + 1) % 4, j * 4 + 4 + i) for j in (0, 1) for i in range(4)], mat)

def parcalar():
    malzeme('sus', rk('#c3d6ea'), rk('#ffffff'), .20); malzeme('susP', rk('#eaf4ff'), rk('#ffffff'), .12)
    malzeme('demir', rk('#26324a'), rk('#8fa8cc'), .34); malzeme('koyu', rk('#0d121d'), rk('#33435f'), .6, .3)
    malzeme('serit', rk('#8fa5c8'), rk('#e2edf8'), .28, .35); malzeme('mavi', rk('#4db4ff'), rk('#a8dcff'), .45, 0)
    malzeme('top', rk('#4a5c7c'), rk('#c3d6ea'), .22, 1, rk('#9db6d8')); malzeme('siyah', [.006, .006, .008], None, 1, 0, isik=False)
    SERIT = {}
    # ==== 1. Kuşak: sırtlı buz grisi silme, iki yanında oluk ve sık perçin (8 birimde tekrar eder) ====
    ks = [(0, -.11), (.165, -.092), (.22, 0), (.165, .092), (0, .11)]; px = [30, 64, 64, 30]; h = Hafif('_serit'); y = [4]
    for q in px: y.append(y[-1] + q)
    for i in range(4): h.yuz([(0, ks[i][1], ks[i][0]), (8, ks[i][1], ks[i][0]), (8, ks[i + 1][1], ks[i + 1][0]), (0, ks[i + 1][1], ks[i + 1][0])], [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])])
    SERIT['kusak'] = [round(q / A, 5) for q in y]
    ag([(x, b, a) for x in (-1, 9) for a, b in ks], [(5 + i, 6 + i, i + 1, i) for i in range(4)], 'serit', kapali=False)
    tel([(-1, 0, .212), (4, 0, .212), (9, 0, .212)], .020, 'susP', 12)
    for s in (-1, 1):
        tel([(-1, s * .036, .203), (4, s * .036, .203), (9, s * .036, .203)], .006, 'koyu', 8)
        for i in range(-2, 34): kure(i * .25 + .125, s * .066, .184, .015, 'susP', (1, 1, .8), 12)
    for i in range(-1, 6): kutu(.020, .23, .02, i * 2, 0, .200, 'koyu')  # levha ek yerleri
    pisir(h.nesne(), .05, .10)

    # ==== 1b. İşlemeli kuşaklar (4 birimde tekrar eder): yüzü yukarı eğik, oyun kamerası kabartmayı görür ====
    malzeme('zemin', rk('#131b2d'), rk('#4a5f86'), .42, .6)
    def islemeli(ad, y0, H, D, px):
        pr = [(k * D, q * H) for k, q in KESIT]; h = Hafif('_' + ad); y = [y0]
        for q in px: y.append(y[-1] + q)
        for i in range(4): h.yuz([(0, pr[i][1], pr[i][0]), (4, pr[i][1], pr[i][0]), (4, pr[i + 1][1], pr[i + 1][0]), (0, pr[i + 1][1], pr[i + 1][0])], [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])])
        SERIT[ad] = [round(q / A, 5) for q in y]; ag([(x, b, a) for x in (-1, 5) for a, b in pr], [(5 + i, 6 + i, i + 1, i) for i in range(4)], 'zemin', kapali=False); return h
    KESIT = [(0, -.5), (1, -.40), (.80, .16), (.62, .42), (0, .5)]
    def yz(y, H, D):  # kuşak yüzünün y'deki derinliği
        q = y / H
        for (a, b), (c, d) in zip(KESIT[1:], KESIT[2:]):
            if q <= d or c == 0: return D * (a + (c - a) * (q - b) / (d - b))
    # sis kuşağı: kıvrılan sis dalgaları, iki birimde bir göz elması, üstte inci dizisi
    H, D = .30, .20; h = islemeli('sis', 1600, H, D, [30, 88, 46, 40]); Z = lambda y, e=0: yz(y, H, D) + e
    duzTel = lambda y, r, m: tel([(-1, y, Z(y)), (2, y, Z(y)), (5, y, Z(y))], r, m, 12)
    duzTel(-.112, .013, 'sus'); duzTel(.048, .012, 'sus'); duzTel(.122, .012, 'susP')
    def elmas(x, y, w, b, e, m):
        k = [(x - w, y), (x, y - b), (x + w, y), (x, y + b)]; v = [(a, c, Z(c, -.004)) for a, c in k] + [(x + (a - x) * .72, y + (c - y) * .72, Z(y + (c - y) * .72, e)) for a, c in k]
        ag(v, [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4, 5, 6, 7)], m, kapali=False)
    for i in range(-2, 11):
        x = i * .5 + .25; cy = -.030; r = .056
        if i % 4 == 0:
            elmas(x, -.032, .125, .070, .022, 'susP'); elmas(x, -.032, .078, .044, .030, 'zemin'); kure(x, -.032, Z(-.032, .030), .024, 'mavi', (1.25, 1, .7), 18)
            for q in (-1, 1): kure(x + q * .165, -.032, Z(-.032), .018, 'susP', n=12)
            continue
        P = []
        for t in range(15):  # tabandan yükselip kendi içine kıvrılan dalga
            t /= 15; a, b, c, d = 2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t; P.append((a * (x - .26) + b * .30 + c * x + d * .20, a * -.090 + c * (cy + r)))
        P += [(p[0], p[1]) for p in sarmal(x, cy, 0, r, 1.45, -1, pi / 2, 44)]
        tel([(a, b, Z(b, .004)) for a, b in P], .017, 'sus', 10, .009); kure(P[-1][0], P[-1][1], Z(cy, .004), .015, 'susP', n=12)
        kure(x + .115, -.078, Z(-.078), .013, 'susP', n=10); kure(x + .150, -.050, Z(-.050), .009, 'susP', n=10)
    for i in range(-8, 41): kure(i * .125, .085, Z(.085), .027, 'susP', n=14)
    pisir(h.nesne(), .06, .12)
    # göz kuşağı: elmas ve inci dizisi, üstte burma halat
    H, D = .18, .17; h = islemeli('goz', 1820, H, D, [24, 54, 26, 30]); Z = lambda y, e=0: yz(y, H, D) + e
    duzTel(-.066, .009, 'sus'); duzTel(.030, .008, 'sus')
    for i in range(-2, 11): x = i * .5; elmas(x, -.018, .095, .040, .018, 'sus'); kure(x, -.018, Z(-.018, .018), .013, 'zemin', n=12); kure(x + .25, -.018, Z(-.018), .026, 'susP', n=16); [kure(x + .25 + q * .062, -.018, Z(-.018), .011, 'sus', n=10) for q in (-1, 1)]
    for i in range(-16, 81): kure(i * .0625, .054, Z(.054), .031, 'sus', (.55, 1, .6), 12, Matrix.Rotation(-.62, 3, 'Z'))
    pisir(h.nesne(), .05, .10)

    # ==== 2. Ağır top (z ileri; r=.30, boy=2.0): yalnız yuvadan çıkan bölüm; arkası iç duvarı delip güvertede görünüyordu ====
    r, BO, n = .30, 2.0, 16
    PR = [(.515, .88), (.78, .70), (.835, .72), (.865, .98), (.935, 1.10), (1, .98), (1, .60), (.80, .55)]
    h = Hafif('top'); halka(h, [(t * BO, k * r) for t, k in PR], n, daire(n), 1030, 212, 1010, 760)
    for i in range(0, n, 2): h.yuz([(0, 0, .80 * BO), *((*daire(n)(k, .55 * r), .80 * BO) for k in (i, i + 2))], [(1500, 990), (1540, 986), (1540, 998)], [(0, 0, 1)] * 3)
    T = lambda l: [(t * BO, q * r) for t, q in l]
    torna(T([(.505, .885), (.53, .87), (.78, .70), (.80, .695), (.835, .72), (.85, .80), (.858, .90)]), 96, 'top')
    torna(T([(.85, .74), (.856, .95), (.868, 1.0), (.88, .97), (.888, .985), (.91, 1.07), (.935, 1.11), (.965, 1.08), (.99, 1.02), (1.001, .96), (1.003, .74), (.995, .64), (.975, .60)]), 96, 'sus')
    torna(T([(.98, .605), (.80, .555), (.795, 0)]), 64, 'siyah')
    torna(T([(.640, .77), (.645, .835), (.660, .83), (.665, .76)]), 96, 'sus')
    for i in range(24): a = i / 24 * 2 * pi; kure(math.cos(a) * r * .835, math.sin(a) * r * .835, .6525 * BO, .013, 'susP', n=10)
    for i in range(8):  # namlu boyunca ince buz çizgileri
        M_ = Matrix.Rotation((i + .5) / 8 * 2 * pi, 3, 'Z'); tel([tuple(M_ @ V((r * (.875 - (t - .515) * .66), 0, t * BO))) for t in (.525, .58, .636)], .011, 'susP', 10); tel([tuple(M_ @ V((r * (.875 - (t - .515) * .66), 0, t * BO))) for t in (.672, .73, .80)], .010, 'susP', 10, .006)
    pisir(h.nesne(), .05, .12)

    # ==== 3. Top yuvası: sekizgen döküm kasa. Yüzey z=-.065; dış yarıçap .66, içi gerçek oyuk ====
    ks8 = lambda o: [((o / math.cos(pi / 8)) * math.cos((k + .5) / 8 * 2 * pi), (o / math.cos(pi / 8)) * math.sin((k + .5) / 8 * 2 * pi)) for k in range(8)]
    yer = lambda i, o: ks8(o)[i % 8]
    PF = [(-.09, .60), (.06, .60), (.115, .545), (.125, .505), (.205, .465), (.205, .385), (.17, .35), (-.05, .325)]
    h = Hafif('lombar'); halka(h, PF, 8, yer, 6, 212, 1014, 420, duz=True)
    gezdir([(-.12, .60), (.06, .60), (.115, .545), (.115, .50)], ks8, 'sus'); gezdir([(.08, .515), (.128, .505), (.205, .465), (.205, .372)], ks8, 'demir')
    gezdir([(.18, .392), (.222, .388), (.222, .366), (.17, .352)], ks8, 'mavi'); gezdir([(.18, .356), (-.02, .335), (-.055, .28)], ks8, 'siyah')
    kose = lambda o, z, r_, m: tel([(x, y, z) for x, y in ks8(o)], r_, m, 10, kapali=True)
    kose(.522, .118, .012, 'koyu'); kose(.455, .204, .010, 'susP')
    for k in range(8):
        (x0, y0), (x1, y1) = ks8(.425)[k - 1], ks8(.425)[k]
        for t in (.22, .5, .78): kure(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .204, .024 if t == .5 else .018, 'susP', (1, 1, .8), 14)
        (x0, y0), (x1, y1) = ks8(.575)[k - 1], ks8(.575)[k]
        for t in (.12, .31, .69, .88): kure(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .092, .013, 'demir', n=12)
        if k % 2 == 0: kure((x0 + x1) / 2, (y0 + y1) / 2, .10, .040, 'susP', n=18)
    pisir(h.nesne(), .06, .14)

    # ==== 4. Toplar arası dikme ve kuşağı ====
    s = 540; h = Hafif('dikme'); blok(h, .28, .86, .14, .045, 6, 652, s); pahliKutu(.28, .86, .14, .045, 'demir')
    for q in (-1, 1): kutu(.012, .60, .012, q * .072, 0, .142, 'susP')
    for q in (-1, 1): kutu(.156, .012, .012, 0, q * .30, .142, 'susP')
    pisir(h.nesne(), .05, .12)
    h = Hafif('kayis'); blok(h, .46, .16, .24, .035, 330, 652, s); pahliKutu(.46, .16, .24, .035, 'serit')
    for q in (-1, 1): kure(q * .165, 0, .240, .030, 'susP', (1, 1, .7), 18)
    for q in (-1, 1): kutu(.24, .010, .010, 0, q * .032, .241, 'koyu')
    pisir(h.nesne(), .05, .12)

    # ==== 5. Kıç penceresi kasası (iç .42 x .28) ====
    dik = lambda o: [(-.21 - o, -.14 - o), (.21 + o, -.14 - o), (.21 + o, .14 + o), (-.21 - o, .14 + o)]
    yd = lambda i, o: dik(o)[i % 4]
    h = Hafif('pencere'); halka(h, [(0, .05), (.045, .05), (.07, .03), (.07, .012), (.03, 0)], 4, yd, 330, 1040, 690, 240, duz=True)
    gezdir([(-.02, .05), (.045, .05), (.07, .03), (.07, .012), (.02, 0)], dik, 'sus'); tel([(x, y, .072) for x, y in dik(.02)], .006, 'susP', 8, kapali=True)
    for x, y_ in dik(.022): kure(x, y_, .070, .014, 'susP', n=14)
    pisir(h.nesne(), .04, .10)

    # ==== 6. Küpeşte babası ve kıç feneri (z yukarı) ====
    h = Hafif('baba'); n = 6; halka(h, [(0, .085), (.06, .085), (.10, .045), (.22, .078), (.40, .040), (.46, .070), (.52, .070)], n, daire(n), 1030, 1012, 500, 270)
    torna([(0, .085), (.05, .085), (.062, .072), (.075, .050), (.09, .046), (.10, .052), (.115, .048), (.15, .066), (.21, .080), (.26, .072), (.33, .050), (.39, .040), (.405, .052), (.42, .044), (.44, .060), (.46, .070), (.52, .070)], 48, 'sus'); torna([(.20, .082), (.21, .088), (.22, .082)], 48, 'susP')
    pisir(h.nesne(), .04, .08)
    n = 8; f = pi / 8; h = Hafif('fener_alt'); halka(h, [(-.02, .17), (.08, .17), (.14, .11), (.46, .10), (.56, .17), (.66, .17), (.68, .09)], n, daire(n, f), 1540, 1012, 500, 270)
    torna([(-.02, .17), (.07, .17), (.09, .15), (.12, .12), (.15, .105), (.20, .112), (.30, .102), (.44, .10), (.48, .115), (.52, .15), (.55, .165), (.65, .17), (.67, .16), (.685, .08)], 64, 'sus')
    torna([(.27, .10), (.285, .122), (.31, .122), (.325, .10)], 64, 'susP')
    for i in range(16): a = i / 16 * 2 * pi; kure(math.cos(a) * .168, math.sin(a) * .168, .605, .017, 'susP', n=10)
    pisir(h.nesne(), .05, .10)
    h = Hafif('fener_ust'); halka(h, [(1.04, .10), (1.04, .18), (1.08, .175), (1.18, .09), (1.24, .03), (1.29, .045), (1.40, .002)], n, daire(n, f), 6, 1310, 590, 270)
    torna([(1.04, .09), (1.035, .175), (1.055, .184), (1.08, .175), (1.11, .15), (1.14, .13), (1.18, .09), (1.22, .035), (1.24, .03), (1.26, .042), (1.29, .046), (1.32, .032), (1.40, .002)], 48, 'sus')
    for i in range(8): a = i / 8 * 2 * pi; tel([(math.cos(a) * q, math.sin(a) * q, z) for z, q in ((1.07, .180), (1.11, .155), (1.18, .094), (1.23, .036))], .009, 'susP', 8)
    pisir(h.nesne(), .05, .10)

    # düz maden yamaları: kodla çizilen küçük parçalar aynı malzemeyi kullanır
    DUZ = {}
    for i, m in enumerate(('sus', 'demir', 'serit', 'mavi', 'koyu')):
        x, y_ = 620 + i * 100, 1310; h = Hafif('_d' + m); h.yuz([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [(x, y_), (x + 80, y_), (x + 80, y_ + 80), (x, y_ + 80)]); kutu(3, 3, .1, .5, .5, -.05, m); DUZ[m] = [(x + 40) / A, (y_ + 40) / A]; pisir(h.nesne(), .05, .1)
    for k in list(PARCA):
        if k[0] == '_': del PARCA[k]
    yaz(JS, PNG); open(JS, 'a').write('export const SERIT = ' + json.dumps(SERIT) + ';\nexport const DUZ = ' + json.dumps(DUZ) + ';\n')
if ASAMA in ('', 'parca'): parcalar()

# ==== 7. Borda (8 x 4 birim) ve güverte (4 x 4 birim) tahtası ====
def damar(ad, guc, koy):  # ahşap damarı: hem kabartma hem renk
    t = MAT[ad].node_tree; L_ = t.links.new; N = lambda k: t.nodes.new('ShaderNode' + k)
    tc, mp, nz, bp, mx, rp = N('NewGeometry'), N('Mapping'), N('TexNoise'), N('Bump'), N('MixRGB'), N('ValToRGB')
    mp.inputs['Scale'].default_value = (1.1, 26, 1); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 7; L_(tc.outputs['Position'], mp.inputs[0]); L_(mp.outputs[0], nz.inputs['Vector'])
    bs = t.nodes[MAT[ad]['c']['normal']]; e = t.nodes[MAT[ad]['c']['renk']]; bv = bs.inputs['Normal'].links[0].from_socket; k_ = e.inputs[0].links[0].from_socket
    bp.inputs['Strength'].default_value = guc; bp.inputs['Distance'].default_value = .012; L_(nz.outputs['Fac'], bp.inputs['Height']); L_(bv, bp.inputs['Normal']); L_(bp.outputs[0], bs.inputs['Normal'])
    rp.color_ramp.elements[0].position = .36; rp.color_ramp.elements[0].color = (koy, koy, koy, 1); rp.color_ramp.elements[1].position = .62; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L_(nz.outputs['Fac'], rp.inputs[0]); L_(k_, mx.inputs[1]); L_(rp.outputs[0], mx.inputs[2]); L_(mx.outputs[0], e.inputs[0])
def kaplama(ad, bx, by, sira, renkler, fark, uz, puruz, guc, koy, civi):
    PARCA.clear(); goruntuler(); MAT.clear(); H = by / sira
    malzeme('siyah', rk('#05070c'), None, .95, 0, isik=False); malzeme('civi', rk('#3d4f6e'), rk('#5a7096'), .4, 0, isik=False); tn = []
    for c in renkler:
        for t in (1 - fark, 1.0, 1 + fark): k = f't{len(tn)}'; tn.append(k); malzeme(k, rk(c, t), rk(c, t * 1.5), puruz * (1.1 - t * .1), 0, pah=.022, isik=False); damar(k, guc, koy)
    for i in range(sira):
        m = round(bx / uz); x0 = -rnd.random() * uz; ks = [(k + (rnd.random() - .5) * .5) * bx / m for k in range(m)]; kes = [x0 + q - ks[0] for q in ks] + [x0 + bx]  # tam tur: uçlar dokunun kenarında birleşir
        for a, b in zip(kes, kes[1:]):
            t = tn[(3 if rnd.random() < .3 else 0) + rnd.randrange(3)]; dz = rnd.random() * .014
            for o in (0, bx):
                for oy in ((0, by) if i == 0 else (0, -by) if i == sira - 1 else (0,)): kutu(b - a - .018, H - .020, .10, (a + b) / 2 + o, (i + .5) * H + oy, -.05 + dz, t)
                if civi:
                    for q in (a + .08, b - .08):
                        for y in (.27, .73): kure(q + o, (i + y) * H, dz, .017, 'civi', (1, 1, .5), 10)
    kutu(bx * 3, by * 3, .02, bx / 2, by / 2, -.07, 'siyah')
    h = Hafif('_k'); h.yuz([(0, 0, 0), (bx, 0, 0), (bx, by, 0), (0, by, 0)], [(0, 0), (A, 0), (A, A), (0, A)]); pisir(h.nesne(), .08, .2); PARCA.clear(); yaz(os.devnull, PNG + ad)
if ASAMA in ('', 'borda'): kaplama('_borda', 8, 4, 14, ['#2c3a54', '#243047'], .09, 2.2, .74, .45, .60, True)
if ASAMA in ('', 'guverte'): kaplama('_guverte', 6, 6, 22, ['#7284a4', '#667896'], .06, 2.2, .84, .35, .78, False)
print('BITTI')
