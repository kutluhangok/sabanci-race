"""Ağaç modelleri. Blender'ın içinde çalışır:
  blender -b --python tools/agac.py              modelleri baştan kurar, blender/agaclar.blend'e yazar ve oyuna aktarır
  blender -b --python tools/agac.py -- aktar     dosyada elle yapılan değişikliği aktarır, modele dokunmaz
Her türün iki nesnesi var: <tür>_tac (kapalı kabuk) ve <tür>_govde. Yaprak kartlarını, sade hâlini ve köşe gölgesini aktarma hesaplar.
Çıktı: src/world/agac.json (santimetre, y yukarı). Boylar src/world/trees.js KINDS ile aynı olmalı."""
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.noise import noise

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BLEND, CIKTI = os.path.join(KOK, 'blender', 'agaclar.blend'), os.path.join(KOK, 'src', 'world', 'agac.json')


def halka(n, z, uz, r, rz=None, a0=0.):
    return [(math.cos(a0 + i * math.tau / n) * uz, math.sin(a0 + i * math.tau / n) * uz, z + (.12 if i % 2 else -.12) * r, r * (1 + .08 * math.sin(i * 2.3)), rz or r * .92) for i in range(n)]


# tac: kürecikler (x, y, z, yatay yarıçap, dikey yarıçap); ucgen: kabuğun yakın, orta ve yalnız gölge düşüren hâli; kart: sayısı ve boyu (aynı sırayla); govde: (yarıçap, çatal sayısı)
TUR = {
    'broad': dict(tac=[(0, 0, 5.3, 2.3, 2.5)] + halka(5, 4.35, 1.65, 1.6) + halka(4, 6.05, 1.25, 1.5, a0=.6) + [(.15, .1, 7.05, 1.4, 1.3)], ucgen=(340, 110, 44), kart=((120, 1.35), (30, 2.2), (15, 2.2)), govde=(.21, 5), h=8.5, trunk=2.3),
    'light': dict(tac=[(0, 0, 4.4, 1.85, 2.1)] + halka(4, 3.35, 1.2, 1.25) + halka(4, 4.85, 1.0, 1.2, a0=.8) + [(.1, 0, 5.95, 1.0, .95)], ucgen=(300, 100, 40), kart=((105, 1.2), (28, 1.9), (14, 1.9)), govde=(.17, 4), h=7., trunk=1.9),
    'blossom': dict(tac=[(0, 0, 3.15, 1.6, 1.15)] + halka(5, 2.8, 1.25, .95) + halka(3, 3.7, .75, .92, a0=.5) + [(0, .05, 4.25, .7, .65)], ucgen=(280, 90, 36), kart=((100, 1.0), (26, 1.6), (13, 1.6)), govde=(.13, 5), h=5., trunk=1.4),
    'pine': dict(tac=[(0, 0, 8.6, 1.45, 3.3)] + halka(4, 6.4, 1.3, 1.2, .95) + halka(4, 8.2, 1.15, 1.2, .95, .8) + halka(3, 9.9, .8, 1.1, .95, .3) + [(0, 0, 11.35, .95, 1.1)], ucgen=(340, 110, 44), kart=((115, 1.4), (30, 2.2), (15, 2.2)), govde=(.2, 0), h=12.5, trunk=5.2),
    'cam': dict(tac=[(0, 0, 5.75, 2.7, .95)] + halka(6, 5.5, 2.1, 1.2, .8) + halka(3, 6.25, .95, 1.35, .95, .5), ucgen=(300, 100, 40), kart=((105, 1.3), (28, 2.1), (14, 2.1)), govde=(.2, 6), h=7.6, trunk=2.7),
    'selvi': dict(tac=[(0, 0, .95, .92, .85), (0, 0, 1.7, .98, 1.0), (.03, 0, 2.6, .8, .95), (0, .03, 3.4, .57, .85), (0, 0, 4.1, .36, .65), (0, 0, 4.6, .18, .42)], ucgen=(220, 80, 36), kart=((85, .8), (22, 1.2), (11, 1.2)), govde=(.1, 0), h=5., trunk=.15),
    'fir': dict(kat=6, r=2.2, ucgen=(380, 120, 48), kart=((150, 1.05), (36, 1.7), (18, 1.7)), govde=(.16, 0), h=9., trunk=.8),
    'bush': dict(tac=[(0, 0, 1.05, 1.15, .95)] + halka(5, .8, .9, .75) + halka(2, 1.65, .4, .72, a0=.7), ucgen=(200, 70, 36), kart=((70, .85), (18, 1.4), (9, 1.4)), govde=(.09, 0), h=2.7, trunk=.35),
}


def nesne(ad, bm):
    me = bpy.data.meshes.new(ad)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(ad, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def uygula(o, tur, **k):
    m = o.modifiers.new(tur, tur)
    for a, v in k.items():
        setattr(m, a, v)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = me


def tac_kur(ad, K):
    bm = bmesh.new()
    if 'kat' in K:  # köknar: üst üste binen etekler
        n = K['kat']
        for i in range(n):
            t = i / n
            z0, r = K['trunk'] + .1 + (K['h'] - K['trunk']) * t * .93, K['r'] * (1 - t) ** .85 + .12
            boy = (K['h'] - K['trunk']) / n * 1.75
            boy = min(boy, K['h'] - z0)
            g = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=.05, depth=boy)
            for v in g['verts']:
                a = math.atan2(v.co.y, v.co.x)
                if v.co.z < 0:
                    v.co.x *= 1 + .05 * math.sin(a * 7 + i * 1.7)
                    v.co.y *= 1 + .05 * math.sin(a * 7 + i * 1.7)
                    v.co.z -= .07 * math.sin(a * 7 + i * 1.7)
                v.co.z += z0 + boy / 2
    else:
        for x, y, z, r, rz in K['tac']:
            g = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
            for v in g['verts']:
                v.co = Vector((v.co.x * r + x, v.co.y * r + y, v.co.z * rz + z))
    o = nesne(ad + '_tac', bm)
    e = max(o.dimensions.x, 1.)
    bpy.context.view_layer.update()
    e = max(o.dimensions)
    uygula(o, 'REMESH', mode='VOXEL', voxel_size=e / 62)  # iç içe kürecikler tek dış yüzeye iner
    uygula(o, 'SMOOTH', factor=.5, iterations=3 if 'kat' in K else 5)
    for v in o.data.vertices:  # hafif tümsek: top gibi durmasın
        v.co += v.normal * noise(v.co * (2.6 / e * 3)) * e * .028
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def govde_kur(ad, K):
    """dibi genişleyen, hafif kıvrık gövde ve tacın içine giren dallar. Doku koordinatı metre cinsinden"""
    r0, dal = K['govde']
    rnd = random.Random(ad)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('uv')

    def boru(P, R, seg):
        onceki, boy = None, 0.
        for i, (p, r) in enumerate(zip(P, R)):
            d = ((P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)])).normalized()
            x = d.cross(Vector((0, 1, 0)) if abs(d.y) < .9 else Vector((1, 0, 0))).normalized()
            y = d.cross(x)
            if i:
                boy += (p - P[i - 1]).length
            h = [bm.verts.new(p + (x * math.cos(a) + y * math.sin(a)) * r) for a in (j * math.tau / seg for j in range(seg))]
            if onceki:
                for j in range(seg):
                    q = (j + 1) % seg
                    f = bm.faces.new((onceki[0][j], onceki[0][q], h[q], h[j]))
                    f.smooth = True
                    en = max(1, round(R[0] * 6))
                    for l, (u, v) in zip(f.loops, ((j, onceki[1]), (j + 1, onceki[1]), (j + 1, boy), (j, boy))):
                        l[uv].uv = (u / seg * en, v / 1.6)
            onceki = (h, boy)

    h, t = K['h'], K['trunk']
    ust = h * (.9 if not dal else .62)
    eg = lambda z: Vector((math.sin(z * .9 + r0 * 9) * .05 * z ** .5, math.cos(z * .7) * .04 * z ** .5, z))
    if 'bush' in ad:
        ust = h * .4
    Z = [-.4, .05, .45, max(.8, t), (t + ust) / 2 + .3, ust]
    boru([eg(max(z, 0)) + Vector((0, 0, min(z, 0))) for z in Z], [r0 * f for f in (1.75, 1.5, 1.08, .92, .62, .25)], 8)
    for i in range(dal):
        a = i * math.tau / dal + rnd.uniform(-.3, .3)
        z = t * rnd.uniform(.86, 1.08)
        u = h * rnd.uniform(.2, .26)
        b = eg(z)
        boru([b, b + Vector((math.cos(a) * u * .35, math.sin(a) * u * .35, u * .4)), b + Vector((math.cos(a) * u * .75, math.sin(a) * u * .75, u * .95))], [r0 * .55, r0 * .4, r0 * .15], 5)
    return nesne(ad + '_govde', bm)


def sade(o, n):
    """üçgen sayısını n'e indirilmiş kopya"""
    k = o.copy()
    k.data = o.data.copy()
    bpy.context.scene.collection.objects.link(k)
    uygula(k, 'TRIANGULATE')
    uygula(k, 'DECIMATE', ratio=min(1, n / len(k.data.polygons)), use_collapse_triangulate=True)
    return k


yon = lambda v: (v.x, v.z, -v.y)  # Blender -> oyun
cm = lambda v: [round(a * 100) for a in yon(v)]
bir = lambda v: [round(a * 100) for a in yon(v)]


def golge(bvh, p, n, R, rnd):
    """köşe gölgesi: noktadan dışarı bakan ışınların kaçı tacın başka yerine çarpıyor"""
    c = 0
    for _ in range(28):
        d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
        if d.dot(n) < 0:
            d = -d
        if bvh.ray_cast(p + n * .04, d, R)[0]:
            c += 1
    return 1 - c / 28


def aktar(ad, K):
    tac, gov = bpy.data.objects[ad + '_tac'], bpy.data.objects[ad + '_govde']
    rnd = random.Random(ad)
    dg = bpy.context.evaluated_depsgraph_get()
    bvh = BVHTree.FromObject(tac, dg)
    alt, ust = min(v.co.z for v in tac.data.vertices), max(v.co.z for v in tac.data.vertices)
    ton = lambda p, n: round(100 * (.45 + .55 * golge(bvh, p, n, (ust - alt) * .4, rnd)) * (.72 + .28 * (p.z - alt) / (ust - alt)))
    S = {'tac': [], 'kart': [], 'govde': []}
    for l in range(3):
        k = sade(tac, K['ucgen'][l])
        me = k.data
        S['tac'].append({'p': [a for v in me.vertices for a in cm(v.co)], 'n': [a for v in me.vertices for a in bir(v.normal)], 't': [ton(v.co, v.normal) for v in me.vertices], 'i': [i for p in me.polygons for i in p.vertices]})
        # kartlar kabuğun yüzeyine eşit aralıkla dağılır (en uzak aday seçilir)
        n, boy = K['kart'][l]
        me.calc_loop_triangles()
        W = [t.area for t in me.loop_triangles]
        sec = []
        while len(sec) < n:
            A = []
            for t in rnd.choices(me.loop_triangles, W, k=14):
                a, b = sorted((rnd.random(), rnd.random()))
                V = [me.vertices[i] for i in t.vertices]
                w = (a, b - a, 1 - b)
                A.append((sum((v.co * q for v, q in zip(V, w)), Vector()), sum((v.normal * q for v, q in zip(V, w)), Vector()).normalized()))
            sec.append(max(A, key=lambda q: min(((q[0] - s[0]).length for s in sec), default=0)))
        S['kart'].append({'s': round(boy * 100), 'k': [a for p, nn in sec for a in cm(p) + bir(nn) + [ton(p, nn), rnd.randrange(100)]]})
        bpy.data.objects.remove(k)
    for l in range(2):
        k = gov if not l else sade(gov, 44)
        me = k.data
        me.calc_loop_triangles()
        uv = me.uv_layers[0].data
        ix, P, I = {}, {'p': [], 'n': [], 'u': []}, []
        for t in me.loop_triangles:
            for li in t.loops:
                v = me.vertices[me.loops[li].vertex_index]
                q = (v.index, round(uv[li].uv.x, 3), round(uv[li].uv.y, 3))
                if q not in ix:
                    ix[q] = len(ix)
                    P['p'] += cm(v.co)
                    P['n'] += bir(v.normal)
                    P['u'] += [round(q[1] * 100), round(q[2] * 100)]
                I.append(ix[q])
        S['govde'].append({**P, 'i': I})
        if l:
            bpy.data.objects.remove(k)
    print(ad, 'kabuk', [len(t['i']) // 3 for t in S['tac']], 'gövde', [len(t['i']) // 3 for t in S['govde']], 'alt', round(alt, 2), 'üst', round(ust, 2), 'en', round(max(tac.dimensions.x, tac.dimensions.y), 2))
    return S


if __name__ == '__main__':
    if 'aktar' in sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else False:
        bpy.ops.wm.open_mainfile(filepath=BLEND, load_ui=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        for ad, K in TUR.items():
            t, g = tac_kur(ad, K), govde_kur(ad, K)
        bpy.ops.wm.save_as_mainfile(filepath=BLEND, compress=True)
    J = {ad: aktar(ad, K) for ad, K in TUR.items()}
    open(CIKTI, 'w', newline='\n').write(json.dumps(J, separators=(',', ':')))
    print('agac.json', os.path.getsize(CIKTI) // 1024, 'KB')
