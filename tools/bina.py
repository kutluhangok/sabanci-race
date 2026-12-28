"""Blender'ın içinde çalışır, elle çağrılmaz: npm run bina <ad> (tools/bina.mjs) açar.
Bina dosyalarındaki nesneleri olduğu gibi okuyup JSON'a yazar; hangi yüzün oyuna gideceğine bina.mjs karar verir."""
import bpy, json, os, sys

cikti, *girdi = sys.argv[sys.argv.index('--') + 1:]


def icbukey(p, V):
    """köşeleri dışbükey olmayan yüz oyunda yelpaze gibi açılamaz, üçgenlere bölünür"""
    k = [V[i].co for i in p.vertices]
    n = len(k)
    return any((k[i] - k[i - 1]).cross(k[(i + 1) % n] - k[i]).dot(p.normal) < -1e-6 for i in range(n))


def orgu(me):
    ucgen = {}
    for t in me.loop_triangles:
        ucgen.setdefault(t.polygon_index, []).append(list(t.vertices))
    F = []
    for p in me.polygons:
        for k in ucgen[p.index] if len(p.vertices) > 3 and icbukey(p, me.vertices) else [list(p.vertices)]:
            F.append([p.material_index, k])
    return {'V': [[round(x, 5) for x in v.co] for v in me.vertices], 'F': F,
            'mat': [m.name if m else None for m in me.materials]}


def oku(yol):
    bpy.ops.wm.open_mainfile(filepath=yol, load_ui=False)
    s = {'ad': os.path.basename(yol)[:-6], 'orgu': {}, 'nesne': [], 'gizli': [], 'zemin': [], 'kaplama': [], 'carpisma': []}
    kol = bpy.data.collections.get('Bina')
    if not kol:
        return {**s, 'hata': '"Bina" koleksiyonu yok, adı değişmiş olabilir'}
    bina, zemin = set(kol.all_objects), bpy.data.collections.get('Zemin (dokunma)')
    disari = [o.name for o in bpy.data.objects if o.type in {'MESH', 'CURVE', 'FONT', 'SURFACE'}
              and o not in bina and not (zemin and o in set(zemin.all_objects)) and o.users_collection]
    dg = bpy.context.evaluated_depsgraph_get()
    gorulen = set()
    # değiştiriciler (Mirror, Array, Bevel) ve koleksiyon kopyaları uygulanmış hâliyle gelir
    for i in dg.object_instances:
        o = i.object.original
        sahip = i.parent.original if i.is_instance and i.parent else o
        if o.name.startswith('Carpisma') or sahip not in bina or i.object.type not in {'MESH', 'CURVE', 'FONT', 'SURFACE'}:
            continue
        gorulen.add(o)
        if sahip.hide_render:
            continue
        ad = o.data.name if o.type == 'MESH' and not o.modifiers else 'nesne:' + o.name
        if ad not in s['orgu']:
            me = i.object.to_mesh()
            me.calc_loop_triangles()
            s['orgu'][ad] = orgu(me)
            i.object.to_mesh_clear()
        s['nesne'].append({'ad': o.name, 'veri': o.data.name, 'orgu': ad, 'M': [[round(x, 6) for x in r] for r in i.matrix_world],
                           'ust': o.parent.name if o.parent else None, 'osm': o.get('osm_id'), 'kat': o.get('kat'), 'tabela': o.get('tabela'), 'zemin': o.get('zemin')})
    s['gizli'] = sorted(o.name for o in bina if not o.name.startswith('Carpisma') and o.type in {'MESH', 'CURVE', 'FONT', 'SURFACE'} and (o.hide_render or o not in gorulen))
    s['disari'] = disari
    # "Carpisma": oyunun duvar çizgisi. Her dik yüz bir duvar parçası, dışarıdan bakınca sağdan sola
    for o in bina:
        if o.type != 'MESH' or not o.name.startswith('Carpisma'):
            continue
        for p in o.data.polygons:
            k = sorted((o.matrix_world @ o.data.vertices[i].co for i in p.vertices), key=lambda q: q.z)[:2]
            n = (o.matrix_world.to_3x3() @ p.normal)
            if (k[1].x - k[0].x) * -n.y + (k[1].y - k[0].y) * n.x < 0:
                k.reverse()
            s['carpisma'].append([[round(q.x, 2), round(q.y, 2)] for q in k])
    for o in zemin.all_objects if zemin else []:
        if o.type == 'MESH' and not o.name.startswith('Zemin Merdiven'):
            yer = s['zemin' if o.name.startswith('Zemin Arazi') else 'kaplama']
            V = [o.matrix_world @ v.co for v in o.data.vertices]
            for p in o.data.polygons:
                k = p.vertices
                yer += [[[round(x, 3) for x in V[j]] for j in (k[0], k[a], k[a + 1])] for a in range(1, len(k) - 1)]
    return s


if bpy.app.version < (5, 2, 0):
    json.dump({'hata': 'Blender 5.2 ya da yenisi gerekiyor, bu sürüm ' + bpy.app.version_string}, open(cikti, 'w'))
else:
    json.dump({'surum': bpy.app.version_string, 'bina': [oku(y) for y in girdi]}, open(cikti, 'w', encoding='utf8'))
