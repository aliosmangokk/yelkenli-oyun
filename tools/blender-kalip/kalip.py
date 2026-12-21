"""Blender kalıp aracı: ultra detaylı parça -> az üçgenli parça + ortak doku (renk, normal, pürüz/metal).
Eksenler oyunla aynıdır: x en, y yukarı, z dışarı. Renkler oyundaki gibi doğrusal 0-1 değerlerdir."""
import sys, time, bpy, bmesh, math, json, base64, os, struct
import numpy as np
from mathutils import Vector, Matrix, Euler
V = Vector
A = 2048                      # pişirme boyu; oyuna yarısı çıkar (kenar yumuşatma)
MAT, YUKSEK, PARCA = {}, [], {}

def baslat(ornek=8):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = ornek; s.view_settings.view_transform = 'Standard'
    try:  # ekran kartı varsa onunla pişir
        c = bpy.context.preferences.addons['cycles'].preferences; c.compute_device_type = 'METAL' if sys.platform == 'darwin' else 'CUDA'; c.get_devices()
        for d in c.devices: d.use = d.type != 'CPU'
        s.cycles.device = 'GPU'
    except Exception as e: print('CPU ile', e)
    s.world = bpy.data.worlds.new('w')

def hx(h): return [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]

def malzeme(ad, renk, kenar=None, puruz=.1, metal=1.0, yukari=None, pah=.012, isik=True, leke=.35):
    """renk: taban, kenar: aşınıp parlayan kenarlar, yukari: göğe bakan yüzde karışan renk (top namlusu)."""
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
    def N(tip, **k):
        n = t.nodes.new('ShaderNode' + tip)
        for a, b in k.items(): setattr(n, a, b)
        return n
    def mt(op, a, b=None, c=None, kis=False):
        n = N('Math', operation=op, use_clamp=kis)
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L(x, n.inputs[i])
        return n.outputs[0]
    def karis(f, a, b, tip='MIX'):
        n = N('MixRGB', blend_type=tip)
        for i, x in enumerate((f, a, b)):
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            elif isinstance(x, (list, tuple)): n.inputs[i].default_value = (*x, 1)
            else: L(x, n.inputs[i])
        return n.outputs[0]
    geo, bev, sx = N('NewGeometry'), N('Bevel', samples=4), N('SeparateXYZ')
    bev.inputs['Radius'].default_value = pah; L(geo.outputs['Normal'], sx.inputs[0]); ny = sx.outputs[1]
    d = N('VectorMath', operation='DOT_PRODUCT'); L(bev.outputs[0], d.inputs[0]); L(geo.outputs['Normal'], d.inputs[1])
    asin = mt('MULTIPLY', mt('SUBTRACT', 1.0, d.outputs['Value']), 7.0, kis=True)          # kenar aşınması
    ao = N('AmbientOcclusion', samples=6); ao.inputs['Distance'].default_value = .10
    gr = N('TexNoise'); gr.inputs['Scale'].default_value = 5.0; gr.inputs['Detail'].default_value = 5.0; tc = N('TexCoord'); L(tc.outputs['Object'], gr.inputs['Vector'])
    at = N('Attribute', attribute_name='koyu')                                             # 1 = karanlık oyuk
    r = karis(mt('MULTIPLY', asin, .8), renk, kenar or renk)
    if yukari:
        u = mt('MAXIMUM', ny, 0.0); r = karis(mt('MULTIPLY', mt('MULTIPLY', u, u), .55), r, yukari)
    ust, alt = mt('MAXIMUM', ny, 0.0), mt('MINIMUM', ny, 0.0)
    if isik: r = karis(1.0, r, mt('ADD', .78, mt('ADD', mt('MULTIPLY', ust, .22), mt('MULTIPLY', alt, .22))), 'MULTIPLY')
    r = karis(1.0, r, mt('ADD', .50, mt('MULTIPLY', ao.outputs['AO'], .50)), 'MULTIPLY')    # yalnız oyuklarda patina
    r = karis(at.outputs['Fac'], r, (.010, .010, .013))
    p = mt('ADD', puruz, mt('MULTIPLY', mt('SUBTRACT', gr.outputs['Fac'], .45), leke * puruz * 2))
    p = mt('ADD', p, mt('MULTIPLY', mt('SUBTRACT', 1.0, ao.outputs['AO']), .30)); p = mt('SUBTRACT', p, mt('MULTIPLY', asin, puruz * .4))
    p = mt('MAXIMUM', mt('ADD', p, at.outputs['Fac']), .045, kis=True)
    cb = N('CombineColor'); cb.inputs[0].default_value = 1; L(p, cb.inputs[1]); L(mt('MULTIPLY', mt('SUBTRACT', 1.0, at.outputs['Fac']), metal), cb.inputs[2])
    e1, e2, bs, o = N('Emission'), N('Emission'), N('BsdfPrincipled'), N('OutputMaterial')
    L(r, e1.inputs[0]); L(cb.outputs[0], e2.inputs[0]); L(bev.outputs[0], bs.inputs['Normal'])
    m['c'] = {'renk': e1.name, 'orm': e2.name, 'normal': bs.name}; m['o'] = o.name; MAT[ad] = m; return m

# ---------- yüksek detay gövdeleri ----------
def ag(v, f, mat, duz=False, koyu=None, kapali=True):
    # kapali=False: açık yüzeyde yönü köşe sırası belirler (otomatik düzeltme ters çevirebiliyor)
    me = bpy.data.meshes.new('h'); me.from_pydata([tuple(x) for x in v], [], f); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if kapali: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = duz
    if duz: me.set_sharp_from_angle(angle=math.radians(40))
    return nesne(me, mat, koyu)
def nesne(me, mat, koyu=None):
    a = me.attributes.new('koyu', 'FLOAT', 'POINT')
    if koyu: a.data.foreach_set('value', [koyu(x.co) for x in me.vertices])
    o = bpy.data.objects.new('h', me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(MAT[mat]); YUKSEK.append(o); return o
def kutu(w, h, d, x, y, z, mat, koyu=None, M=None):
    v = [V((x + a * w / 2, y + b * h / 2, z + c * d / 2)) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    if M: v = [M @ q for q in v]
    return ag(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, koyu=koyu)
def kure(x, y, z, r, mat, ol=(1, 1, 1), n=20, M=None):
    v, f = [], []; k = n // 2
    for j in range(k + 1):
        for i in range(n):
            a, b = i / n * 2 * math.pi, j / k * math.pi; q = V((math.cos(a) * math.sin(b) * r * ol[0], math.cos(b) * r * ol[1], math.sin(a) * math.sin(b) * r * ol[2]))
            v.append((M @ q if M else q) + V((x, y, z)))
    for j in range(k):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    return ag(v, f, mat, True)
def torna(pr, n, mat, koyu=None):
    """z ekseni çevresinde [z, r] profili"""
    v = [(math.cos(i / n * 2 * math.pi) * max(r, 1e-4), math.sin(i / n * 2 * math.pi) * max(r, 1e-4), z) for z, r in pr for i in range(n)]
    return ag(v, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)], mat, True, koyu, False)
def tel(P, r, mat, n=10, r1=None, kapali=False):
    """nokta dizisi boyunca boru (kabartma çizgi, sarmaşık, halka)"""
    P = [V(p) for p in P]; m = len(P); v, f = [], []; onc = None
    for i, p in enumerate(P):
        t = (P[(i + 1) % m] - P[i - 1]) if kapali else (P[min(m - 1, i + 1)] - P[max(0, i - 1)]); t.normalize()
        y = onc if onc is not None else (V((0, 0, 1)) if abs(t.z) < .9 else V((0, 1, 0))); a = (y - t * y.dot(t)).normalized(); onc = a; b = t.cross(a)
        rr = r if r1 is None else r + (r1 - r) * i / (m - 1)
        v += [p + (a * math.cos(k / n * 6.28318) + b * math.sin(k / n * 6.28318)) * rr for k in range(n)]
    for i in range(m if kapali else m - 1):
        for k in range(n): f.append((i * n + k, i * n + (k + 1) % n, (i + 1) % m * n + (k + 1) % n, (i + 1) % m * n + k))
    if not kapali: f += [tuple(range(n)), tuple(range((m - 1) * n, m * n))]
    return ag(v, f, mat, True)
def levha(P, z0, z1, mat):
    """xy çokgeninden levha"""
    n = len(P); v = [(x, y, z) for z in (z0, z1) for x, y in P]
    return ag(v, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat)
def sarmal(x, y, z, r, tur=1.35, yon=1, bas=0.0, n=40):
    return [(x + math.cos(bas + yon * t * tur * 6.283) * r * (1 - t * .86), y + math.sin(bas + yon * t * tur * 6.283) * r * (1 - t * .86), z) for t in (i / n for i in range(n + 1))]
def zambak(x, y, z, b, mat):
    """fleur-de-lis kabartması, b = yarı boy"""
    kure(x, y + b * .30, z, b, mat, (.20, .70, .12), 18)
    for s in (-1, 1):
        tel([(x + s * b * a, y + b * c, z) for a, c in ((.08, -.30), (.20, .05), (.42, .34), (.62, .30), (.64, .10), (.50, .06))], b * .10, mat, 8, b * .05)
        tel([(x + s * b * a, y + b * c, z) for a, c in ((.05, -.36), (.14, -.60), (.30, -.72))], b * .07, mat, 8, b * .03)
    kutu(b * .72, b * .14, b * .22, x, y - b * .34, z, mat)

# ---------- hafif parça ----------
class Hafif:
    def __init__(s, ad): s.ad, s.v, s.n, s.u, s.f = ad, [], [], [], []
    def yuz(s, q, uv, nr=None):
        """q: 3-4 köşe (dıştan bakınca saat yönü tersi), uv piksel"""
        q = [V(p) for p in q]; n = (q[1] - q[0]).cross(q[2] - q[0]).normalized() if nr is None else None; b = len(s.v)
        s.v += q; s.n += [n] * len(q) if nr is None else [V(a) for a in nr]; s.u += [(a / A, c / A) for a, c in uv]
        s.f += [(b, b + 1, b + 2)] + ([(b, b + 2, b + 3)] if len(q) == 4 else [])
    def nesne(s):
        me = bpy.data.meshes.new(s.ad); me.from_pydata([tuple(p) for p in s.v], [], s.f); l = me.uv_layers.new(name='uv')
        for i, k in enumerate(k for f in s.f for k in f): l.data[i].uv = s.u[k]
        for p in me.polygons: p.use_smooth = True
        me.normals_split_custom_set([tuple(s.n[k]) for f in s.f for k in f]); o = bpy.data.objects.new(s.ad, me); bpy.context.scene.collection.objects.link(o); return o

IM = {}
def goruntuler():
    for a, c in (('renk', 'sRGB'), ('normal', 'Non-Color'), ('orm', 'Non-Color')):
        i = bpy.data.images.new(a, A, A, alpha=True, float_buffer=True); i.colorspace_settings.name = 'Non-Color'; i.generated_color = {'renk': (.2, .22, .25, 1), 'normal': (.5, .5, 1, 1), 'orm': (1, .3, 1, 1)}[a]; IM[a] = i
def pisir(o, cage=.10, derin=.30, ayna=False):
    """YUKSEK listesindeki her şeyi o'nun dokusuna işler, sonra listeyi boşaltır.
    ayna=True: o yalnız z>=0 yarısıdır; öbür yarı aynı dokuyu kullanarak eklenir"""
    t0 = time.time(); bpy.context.view_layer.update()
    # Tek gövdede birleştir: ışınlar piksel başına nesne sayısıyla çarpılmasın
    if len(YUKSEK) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for q in YUKSEK: q.select_set(True)
        bpy.context.view_layer.objects.active = YUKSEK[0]; bpy.ops.object.join(); YUKSEK[:] = [bpy.context.view_layer.objects.active]
    hm = bpy.data.materials.new('hafif'); hm.use_nodes = True; nd = hm.node_tree.nodes.new('ShaderNodeTexImage'); hm.node_tree.nodes.active = nd
    if not o.data.materials: o.data.materials.append(hm)
    else: o.data.materials[0] = hm
    for q in bpy.context.scene.objects: q.hide_render = not (q is o or q in YUKSEK); q.select_set(q is o or q in YUKSEK)
    bpy.context.view_layer.objects.active = o
    for a in ('renk', 'normal', 'orm'):
        for m in MAT.values():
            t = m.node_tree; k = t.nodes[m['o']].inputs[0]
            for l in list(k.links): t.links.remove(l)
            t.links.new(t.nodes[m['c'][a]].outputs[0], k)
        nd.image = IM[a]
        bpy.ops.object.bake(type='NORMAL' if a == 'normal' else 'EMIT', use_selected_to_active=True, cage_extrusion=cage, max_ray_distance=derin + cage, margin=5, use_clear=False)
    us = sum(len(q.data.polygons) for q in YUKSEK); us = sum(len(p.vertices) - 2 for q in YUKSEK for p in q.data.polygons)
    me = o.data; me.calc_loop_triangles(); uv = me.uv_layers[0].data; cn = me.corner_normals; hz, V_, I_ = {}, [], []
    for t in me.loop_triangles:
        for l in t.loops:
            k = tuple(round(x, 4) for x in (*me.vertices[me.loops[l].vertex_index].co, *cn[l].vector, *uv[l].uv))
            if k not in hz: hz[k] = len(V_); V_.append(k)
            I_.append(hz[k])
    if ayna:
        b = len(V_); V_ += [(x, y, -z, n1, n2, -n3, a, c) for x, y, z, n1, n2, n3, a, c in V_]
        for k in range(0, len(I_), 3): I_ += [b + I_[k], b + I_[k + 2], b + I_[k + 1]]
    PARCA[o.name] = (V_, I_, us); print('KALIP', o.name, 'yuksek', us, 'hafif', len(I_) // 3, f'{time.time() - t0:.1f} sn', flush=True)
    for q in YUKSEK: bpy.data.objects.remove(q, do_unlink=True)
    YUKSEK.clear(); o.hide_render = True

def yaz(js, png, boy=1024):
    """dokuları küçültüp yazar, geometriyi tek JS modülüne sıkıştırır"""
    for a, i in IM.items():
        x = np.empty(A * A * 4, np.float32); i.pixels.foreach_get(x); k = A // boy; x = x.reshape(boy, k, boy, k, 4).mean((1, 3))
        if a == 'normal':
            n = x[..., :3] * 2 - 1; n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-5); x[..., :3] = n * .5 + .5
        x = np.clip(x, 0, 1); x[..., 3] = 1
        if a == 'renk': x[..., :3] = np.where(x[..., :3] <= .0031308, x[..., :3] * 12.92, 1.055 * np.power(x[..., :3], 1 / 2.4) - .055)
        q = bpy.data.images.new('c_' + a, boy, boy); q.colorspace_settings.name = 'Non-Color'; q.pixels.foreach_set(x.astype(np.float32).ravel()); q.filepath_raw = f'{png}_{a}.webp'; q.file_format = 'WEBP'; q.save(quality=100 if a == 'normal' else 94)  # 100 = kayıpsız: parıltıyı normal dokusu taşır
    b64 = lambda a: base64.b64encode(a.tobytes()).decode(); s = '// Otomatik üretildi (tools/blender-kalip). Elle düzenleme.\nexport const PARCA = {\n'
    for ad, (v, i, us) in PARCA.items():
        v = np.array(v); m = float(np.abs(v[:, :3]).max())
        s += f"  {ad}: {{ olcek: {m:.6f}, yuksek: {us}, konum: '{b64((v[:, :3] / m * 32767).round().astype('<i2'))}', normal: '{b64((v[:, 3:6] * 127).round().astype('i1'))}', uv: '{b64((np.clip(v[:, 6:8], 0, 1) * 65535).round().astype('<u2'))}', sira: '{b64(np.array(i, '<u2'))}' }},\n"
    open(js, 'w').write(s + '};\n')
