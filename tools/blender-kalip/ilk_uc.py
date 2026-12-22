"""İlk üç geminin (Korvet, Kalyon, Fırkateyn) ortak parça takımı + tahta kaplama dokusu.
Çalıştır: Blender -b -P tools/blender-kalip/ilk_uc.py -- client/src/render/ilkUcKalip.js client/public/gemi-kalip/ilkuc"""
import sys, os, random; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kalip as K; from kalip import *
JS, PNG = sys.argv[sys.argv.index('--') + 1:][:2]
baslat(); goruntuler(); pi = math.pi; random.seed(7)
hx = lambda h: [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]   # bu takımda renkler ekrandaki hex değeridir

def damar(ad, renk, guc=.34, kabart=.5, donem=0, sik=11, **k):
    """ahşap: lif boyunca (x) uzayan renk ve kabartı; donem: x'te kusursuz tekrar"""
    m = malzeme(ad, renk, **k); t = m.node_tree; L = t.links.new; e = t.nodes[m['c']['renk']]; b = t.nodes[m['c']['normal']]
    r = e.inputs[0].links[0].from_socket; n0 = b.inputs['Normal'].links[0].from_socket
    tc = t.nodes.new('ShaderNodeTexCoord'); sx = t.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sx.inputs[0])
    def gur(kay):
        mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (kay * .55, 0, 0); mp.inputs['Scale'].default_value = (.55, sik, sik); L(tc.outputs['Object'], mp.inputs[0])
        g = t.nodes.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 1.6; g.inputs['Detail'].default_value = 6; g.inputs['Roughness'].default_value = .62; g.inputs['Distortion'].default_value = .5; L(mp.outputs[0], g.inputs['Vector']); return g.outputs['Fac']
    g = gur(0)
    if donem:  # f(0) = f(donem)
        d = t.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; L(sx.outputs[0], d.inputs[0]); d.inputs[1].default_value = donem
        x = t.nodes.new('ShaderNodeMix'); x.data_type = 'FLOAT'; L(d.outputs[0], x.inputs[0]); L(g, x.inputs[2]); L(gur(-donem), x.inputs[3]); g = x.outputs[0]
    rp = t.nodes.new('ShaderNodeMapRange'); L(g, rp.inputs[0]); rp.inputs[1].default_value = .32; rp.inputs[2].default_value = .68; rp.inputs[3].default_value = 1 - guc; rp.inputs[4].default_value = 1 + guc * .35
    c = t.nodes.new('ShaderNodeMixRGB'); c.blend_type = 'MULTIPLY'; c.inputs[0].default_value = 1; L(r, c.inputs[1]); L(rp.outputs[0], c.inputs[2]); L(c.outputs[0], e.inputs[0])
    bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = kabart; bu.inputs['Distance'].default_value = .02; L(g, bu.inputs['Height']); L(n0, bu.inputs['Normal']); L(bu.outputs[0], b.inputs['Normal'])

NOTR = hx('#c9c4bc')          # renk oyunda köşe rengiyle verilir
damar('ahsap', NOTR, kenar=hx('#ece6dc'), puruz=.62, metal=0, donem=8)
damar('cerceve', hx('#54422f'), kenar=hx('#94795a'), puruz=.60, metal=0)
damar('kapi', hx('#76593e'), kenar=hx('#957a5b'), puruz=.62, metal=0)
damar('fici', hx('#87694a'), kenar=hx('#a58a68'), puruz=.62, metal=0, sik=16)
malzeme('demir', hx('#7b838b'), hx('#ccd4da'), .40, .55, leke=.7)
malzeme('demirN', hx('#bcc0c4'), hx('#f2f5f8'), .40, .5, leke=.7)      # nötr, köşe rengiyle boyanır
malzeme('dokum', hx('#727a83'), hx('#ccd4db'), .34, .55, hx('#9aa3ac'), leke=.8)
malzeme('parlak', hx('#a2aab1'), hx('#e3e9ee'), .28, .7)
malzeme('kemik', hx('#a59c8d'), hx('#e0d8c9'), .42, .45, leke=.8)
malzeme('cam', hx('#b27a3c'), hx('#dda45c'), .30, 0); malzeme('cam2', hx('#8c5c2e'), hx('#c08a4c'), .30, 0)
malzeme('siyah', [.010, .010, .011], None, 1, 0, isik=False)

# ==== 1. ŞERİTLER (8 birimde bir tekrar, dokunun tam eni) ====
SERIT = {}
def serit(ad, y0, pr, px):
    h = Hafif('_' + ad); y = [y0]
    for p in px: y.append(y[-1] + p)
    for i in range(len(px)):
        (d0, a0), (d1, a1) = pr[i], pr[i + 1]
        h.yuz([(0, a0, d0), (8, a0, d0), (8, a1, d1), (0, a1, d1)], [(0, y[i]), (A, y[i]), (A, y[i + 1]), (0, y[i + 1])])
    SERIT[ad] = [round(q / A, 5) for q in y]; pisir(h.nesne(), .06, .12)
# düz kereste: kutular bunu kullanır (.5 birim = 128 piksel)
kutu(10, .54, .2, 4, 0, 0, 'ahsap'); serit('ahsap', 6, [(.1, -.25), (.1, .25)], [128])
# düz maden
kutu(10, .3, .2, 4, 0, 0, 'demirN'); serit('maden', 146, [(.1, -.125), (.1, .125)], [64])
# ahşap kuşak: yuvarlatılmış kenar, çift çivi, geçme ek yeri
KP = [(0, -.12), (.115, -.12), (.16, -.053), (.16, .053), (.115, .12), (0, .12)]
def cubukla(P, mat): ag([(x, y, z) for x in (-1, 9) for z, y in P], [(i, (i + 1) % len(P), len(P) + (i + 1) % len(P), len(P) + i) for i in range(len(P))], mat)
cubukla(KP, 'ahsap')
for i in range(-1, 9):
    for y in (-.026, .026): kure(i + .5, y, .16, .016, 'demirN', (1, 1, .6), 12)
for x in (0, 4, 8): kutu(.018, .3, .02, x, 0, .157, 'siyah')
serit('kusak', 222, KP, [22, 20, 40, 20, 34])
# demir kuşak: perçinli
cubukla(KP, 'demirN')
for i in range(-2, 18): kure(i * .5 + .25, 0, .16, .030, 'demirN', (1, 1, .7), 16)
for y in (-.047, .047): tel([(-1, y, .16), (4, y, .16), (9, y, .16)], .007, 'demirN', 8)
serit('demir', 370, KP, [22, 20, 40, 20, 34])

# ==== 2. TOP: namlu (z ileri) ve cıvatalı flanş ====
def tornaH(ad, PR, n, ux, uy, uw, uh, kapak=None, sert=()):
    h = Hafif(ad); uz = [0]
    for (a, b), (c, d) in zip(PR, PR[1:]): uz.append(uz[-1] + math.hypot(c - a, d - b))
    N = []
    for (a, b), (c, d) in zip(PR, PR[1:]): e = V((c - a, d - b)).normalized(); N.append((-e.y, e.x))       # (z, r) normali
    for j in range(len(PR) - 1):
        for i in range(n):
            q, m, u = [], [], []
            for ii, jj in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                w = ii / n * 2 * pi; z, r = PR[jj]; nz, nr = N[j]
                q.append((math.cos(w) * r, math.sin(w) * r, z)); m.append((math.cos(w) * nr, math.sin(w) * nr, nz)); u.append((ux + ii / n * uw, uy + uz[jj] / uz[-1] * uh))
            if PR[j][1] < 1e-4: q, m, u = q[1:], m[1:], u[1:]
            elif PR[j + 1][1] < 1e-4: q, m, u = q[:3], m[:3], u[:3]
            h.yuz(q, u, m)
    return h
NP = [(-.46, .30), (-.40, .57), (.16, .64), (.33, .60), (.72, .52), (.76, .59), (.88, .58), (1.14, .47), (1.27, .61), (1.42, .62), (1.49, .52), (1.49, .37), (1.12, .33), (1.12, 0)]
h = tornaH('namlu', NP, 16, 6, 520, 700, 700)
torna([(-.47, .02), (-.47, .28), (-.44, .5), (-.40, .575), (-.1, .60), (.12, .60)], 80, 'dokum')
torna([(.10, .58), (.11, .655), (.15, .675), (.19, .655), (.20, .63), (.22, .66), (.27, .66), (.29, .60), (.34, .585), (.71, .525), (.73, .52)], 80, 'dokum')
torna([(.72, .5), (.725, .585), (.75, .61), (.78, .59), (.79, .575), (.80, .60), (.85, .60), (.87, .575), (.89, .52)], 80, 'parlak')
torna([(.88, .53), (.92, .505), (1.10, .468), (1.15, .475), (1.20, .53), (1.24, .60)], 80, 'dokum')
torna([(1.23, .56), (1.235, .61), (1.27, .632), (1.31, .61), (1.32, .60), (1.34, .635), (1.41, .635), (1.46, .60), (1.495, .53), (1.50, .47), (1.495, .375), (1.46, .345)], 80, 'parlak')
torna([(1.47, .347), (1.12, .335), (1.115, 0)], 48, 'siyah')
for i in range(14):
    a = (i + .5) / 14 * 2 * pi; kure(math.cos(a) * .665, math.sin(a) * .665, .245, .030, 'parlak', n=10)
for i in range(12):
    a = i / 12 * 2 * pi; tel([(math.cos(a) * r, math.sin(a) * r, z) for z, r in ((.40, .578), (.52, .558), (.65, .54))], .013, 'parlak', 8, .008)
pisir(h.nesne(), .06, .14)
# flanş: önden düz doku
h = Hafif('flans'); n = 20; duz = lambda x, y: (722 + (x / 1.08 + 1) * 208, 520 + (y / 1.08 + 1) * 208); c = lambda k, r, z: (math.cos(k / n * 2 * pi) * r, math.sin(k / n * 2 * pi) * r, z)
for i in range(n):
    for r0, z0, r1, z1 in ((.72, .02, .74, .17), (.74, .17, .97, .17), (.97, .17, 1.05, .08)):
        q = [c(i, r0, z0), c(i, r1, z1), c(i + 1, r1, z1), c(i + 1, r0, z0)]; h.yuz(q, [duz(p[0], p[1]) for p in q])
    q = [c(i, .52, .02), c(i, .72, .02), c(i + 1, .72, .02), c(i + 1, .52, .02)]; h.yuz(q, [duz(p[0], p[1]) for p in q])
torna([(.03, 0), (.03, .73)][::-1], 64, 'siyah')
torna([(-.05, 1.055), (.08, 1.05), (.13, 1.02), (.165, .97), (.17, .955), (.155, .945), (.155, .775), (.17, .765), (.165, .735), (.13, .715), (.0, .71)], 96, 'kemik')
for i in range(10): a = (i + .5) / 10 * 2 * pi; levha([(math.cos(a) * .86 + math.cos(b / 6 * 2 * pi) * .062, math.sin(a) * .86 + math.sin(b / 6 * 2 * pi) * .062) for b in range(6)], .14, .215, 'demir')
pisir(h.nesne(), .10, .24)

# ==== 3. PENCERE, KAPI ====
def panel(ad, X, Y, zf, ux, uy, olc, ic=None):
    """önden düz dokulu kasa: ic = (yarı en, yarı boy, derin) ise cam içeri çekilir"""
    h = Hafif(ad); P = lambda x, y: (ux + (x + X + zf) * olc, uy + (y + Y + zf) * olc)
    def on(x0, y0, x1, y1, z): h.yuz([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])
    if ic:
        a, b, z = ic; on(-X, b, X, Y, zf); on(-X, -Y, X, -b, zf); on(-X, -b, -a, b, zf); on(a, -b, X, b, zf); on(-a, -b, a, b, z)
        w = .02
        for q, u in (([(-a, b, z), (a, b, z), (a, b, zf), (-a, b, zf)], [P(-a, b - w), P(a, b - w), P(a, b), P(-a, b)]), ([(-a, -b, z), (-a, b, z), (-a, b, zf), (-a, -b, zf)], [P(-a + w, -b), P(-a + w, b), P(-a, b), P(-a, -b)]), ([(a, b, z), (a, -b, z), (a, -b, zf), (a, b, zf)], [P(a - w, b), P(a - w, -b), P(a, -b), P(a, b)]), ([(a, -b, z), (-a, -b, z), (-a, -b, zf), (a, -b, zf)], [P(a, -b + w), P(-a, -b + w), P(-a, -b), P(a, -b)])): h.yuz(q, u)
    else: on(-X, -Y, X, Y, zf)
    # yanlar açılmış kutu gibi dokunun kenarına dizilir
    for (x0, y0), (x1, y1), (dx, dy) in (((-X, -Y), (X, -Y), (0, -1)), ((X, -Y), (X, Y), (1, 0)), ((X, Y), (-X, Y), (0, 1)), ((-X, Y), (-X, -Y), (-1, 0))):
        h.yuz([(x0, y0, 0), (x1, y1, 0), (x1, y1, zf), (x0, y0, zf)], [P(x0 + dx * zf, y0 + dy * zf), P(x1 + dx * zf, y1 + dy * zf), P(x1, y1), P(x0, y0)])
    return h
def cerceve(a, b, X, Y, z0, z1, mat, alt=0):
    for s in (-1, 1): kutu(X - a, Y * 2, z1 - z0, s * (X + a) / 2, 0, (z0 + z1) / 2, mat); kutu(a * 2 + .01, Y - b, z1 - z0, 0, s * (Y + b) / 2, (z0 + z1) / 2, mat)
h = panel('pencere', .46, .49, .15, 1150, 520, 300, (.33, .36, .07))
cerceve(.33, .36, .46, .49, -.02, .15, 'cerceve')
for s in (-1, 1): tel([(s * .335, -.365, .15), (s * .335, .365, .15)], .012, 'parlak', 8); tel([(-.335, s * .365, .15), (.335, s * .365, .15)], .012, 'parlak', 8); 
for sx in (-1, 1):
    for sy in (-1, 1): kure(sx * .395, sy * .425, .15, .022, 'parlak', (1, 1, .7), 12)
    kutu(.022, .74, .05, sx * .11, 0, .075, 'cerceve')
for y in (-.13, .13): kutu(.68, .022, .05, 0, y, .075, 'cerceve')
for i in range(3):
    for j in range(3): kutu(.215, .255, .02, (i - 1) * .22, (j - 1) * .25, .055, 'cam' if (i * 2 + j) % 3 else 'cam2')
kutu(1.0, .07, .20, 0, -.49, .09, 'cerceve')
pisir(h.nesne(), .08, .2)
h = panel('kapi', .45, .66, .12, 1530, 520, 270)
cerceve(.34, .56, .45, .66, -.02, .12, 'cerceve')
for i in range(4): kutu(.165, 1.12, .05, (i - 1.5) * .17, 0, .055, 'kapi')
for y in (-.34, .34): kutu(.60, .075, .02, -.03, y, .088, 'demir'); [kure(x, y, .098, .018, 'parlak', n=10) for x in (-.27, -.12, .03, .18)]
tel([(.21 + math.cos(i / 24 * 2 * pi) * .05, -.02 + math.sin(i / 24 * 2 * pi) * .05, .10) for i in range(24)], .013, 'parlak', 8, kapali=True)
pisir(h.nesne(), .08, .18)

# ==== 4. IZGARA, SANDIK, FENER, FIÇI ====
h = panel('izgara', .5, .5, .2, 1150, 915, 280)
cerceve(.40, .40, .50, .50, 0, .2, 'cerceve'); kutu(.9, .9, .02, 0, 0, .05, 'siyah')
for i in range(-3, 4): kutu(.045, .82, .05, i * .115, 0, .155, 'kapi'); kutu(.82, .045, .05, 0, i * .115, .150, 'kapi')
pisir(h.nesne(), .07, .22)
h = panel('sandik', .40, .30, .56, 1150, 1320, 210)
kutu(.78, .58, .56, 0, 0, .28, 'fici')
for x in (-.3, .3): kutu(.09, .61, .575, x, 0, .2875, 'demir'); [kure(x, y, .575, .02, 'parlak', n=10) for y in (-.2, 0, .2)]
kutu(.14, .12, .59, 0, -.24, .295, 'demir')
for y in (-.15, .15): kutu(.8, .012, .01, 0, y, .56, 'siyah')
for s in (-1, 1): kutu(.8, .02, .03, 0, s * .295, .42, 'siyah'); kutu(.02, .6, .03, s * .395, 0, .42, 'siyah')
pisir(h.nesne(), .06, .14)
FP = [(0, .15), (.05, .20), (.08, .15), (.10, .165), (.52, .235), (.55, .32), (.60, .32), (.80, .12), (.86, .06), (.98, 0)]
h = tornaH('fener', FP, 8, 6, 1240, 330, 400)
torna([(0, .02), (0, .15), (.05, .21), (.08, .14)], 40, 'demir'); torna([(.08, .16), (.52, .228)], 40, 'cam'); torna([(.51, .20), (.53, .33), (.57, .345), (.61, .32), (.70, .20), (.80, .125), (.84, .06), (.90, .07), (.98, .002)], 40, 'demir')
for i in range(8): a = i / 8 * 2 * pi; tel([(math.cos(a) * .165, math.sin(a) * .165, .07), (math.cos(a) * .24, math.sin(a) * .24, .53)], .018, 'demir', 8)
torna([(.28, .19), (.285, .21), (.31, .215), (.315, .19)], 40, 'demir')
pisir(h.nesne(), .06, .14)
FC = [(0, .25), (.2, .31), (.4, .33), (.6, .31), (.8, .25), (.8, .21), (.75, .21), (.75, 0)]
h = tornaH('fici', FC, 12, 346, 1240, 380, 400)
for i in range(16):
    a0, a1 = (i + .04) / 16 * 2 * pi, (i + .96) / 16 * 2 * pi; P, F = [], []
    for z, r in ((0, .25), (.1, .285), (.2, .31), (.3, .325), (.4, .33), (.5, .325), (.6, .31), (.7, .285), (.8, .25)): P += [(math.cos(a) * r, math.sin(a) * r, z) for a in (a0, (a0 + a1) / 2, a1)]
    F = [(j * 3 + k, j * 3 + k + 1, j * 3 + k + 4, j * 3 + k + 3) for j in range(8) for k in range(2)]; ag(P, F, 'fici', True, kapali=False)
torna([(0, .24), (.8, .24)], 40, 'siyah'); torna([(.8, .25), (.805, .23), (.80, .205), (.752, .205), (.75, 0)], 48, 'fici')
for z, r in ((.06, .275), (.20, .315), (.60, .315), (.74, .275)): torna([(z - .035, r - .012), (z - .03, r + .008), (z + .03, r + .008), (z + .035, r - .012)], 48, 'demir')
pisir(h.nesne(), .05, .12)

for a in ('_ahsap', '_maden', '_kusak', '_demir'): del PARCA[a]
yaz(JS, PNG); s = open(JS).read() + 'export const SERIT = ' + json.dumps(SERIT) + ';\n'; open(JS, 'w').write(s)

# ==== 5. TAHTA KAPLAMA (10 birim x 8 sıra, iki yönde kusursuz tekrar): borda, güverte, çatı ====
malzeme('ara', hx('#4a4038'), None, .9, 0, isik=False)
IM.clear(); PARCA.clear(); goruntuler(); SH = .34; EN = 10
for i, c in enumerate(('#d6d0c7', '#cbc4b9', '#ddd7cd', '#c4bcb0', '#d1c9bc')): damar(f't{i}', hx(c), kenar=hx('#ece6da'), puruz=.60, metal=0, guc=.30, kabart=.55, donem=0, sik=9, pah=.02)
kutu(EN + 4, SH * 10, .02, EN / 2, SH * 4, -.05, 'ara')
for j in range(8):
    n = 2; bas = (j * 3.7) % 5; kes = sorted([(bas + k * 5 + random.uniform(-.5, .5)) % EN for k in range(n)]); x0 = kes[-1] - EN
    for k in range(n):
        x1 = kes[k]; m = f't{(j * 2 + k * 3) % 5}'
        for kx in (0, EN):
            for ky in (0, 8, -8):
                if not -1 <= j + ky <= 8: continue
                y = (j + ky + .5) * SH; e = .006; p = .016; X0, X1 = x0 + kx + e, x1 + kx - e; a = SH / 2 - e
                v = [(x, y + sy * (a - q), z) for x_, q, z in () for sy in ()]
                U = [(X0, y - a, -.04), (X1, y - a, -.04), (X1, y + a, -.04), (X0, y + a, -.04), (X0, y - a, -.012), (X1, y - a, -.012), (X1, y + a, -.012), (X0, y + a, -.012), (X0 + p, y - a + p, .006), (X1 - p, y - a + p, .006), (X1 - p, y + a - p, 0), (X0 + p, y + a - p, 0)]
                ag(U, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11), (8, 9, 10, 11)], m)
                for ex in (X0 + .09, X1 - .09, (X0 + X1) / 2):
                    for sy in (-.075, .075): kure(ex, y + sy, .002, .017, 'demir', (1, 1, .35), 10)
        x0 = x1
h = Hafif('_tahta'); h.yuz([(0, 0, 0), (EN, 0, 0), (EN, SH * 8, 0), (0, SH * 8, 0)], [(0, 0), (A, 0), (A, A), (0, A)]); pisir(h.nesne(), .05, .1)
yaz('/dev/null', PNG + '-tahta'); print('BITTI')
