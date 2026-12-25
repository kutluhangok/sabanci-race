"""Adım 1b: data/blockout.json -> Blender sahnesi. Blender içinde çalışır (MCP ya da Scripting sekmesi).
1 birim = 1 m, +X doğu, +Y kuzey, Z=0 deniz seviyesinden 130 m yukarıda; oyunla aynı başlangıç noktası."""
import bpy, json, os
import numpy as np
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
HERE = r'C:\sabanci race\map rnd'; D = json.load(open(os.path.join(HERE, 'data', 'blockout.json'), encoding='utf8'))
OUT = os.path.join(HERE, 'sabanci-kampus-blockout.blend')
# yalnızca boş başlangıç dosyasında ya da kendi dosyamızda çalış: kullanıcının sahnesi silinmesin
names = {o.name for o in bpy.data.objects}
assert os.path.normcase(bpy.data.filepath) == os.path.normcase(OUT) or (not bpy.data.filepath and names <= {'Camera', 'Cube', 'Light'}), 'Açık dosyada başka iş var: %s %s' % (bpy.data.filepath, sorted(names)[:9])
if bpy.data.filepath:
    root = bpy.data.collections.get('Kampus'); mine = set(root.all_objects) if root else set()
    assert names <= {o.name for o in mine}, 'Dosyaya elle nesne eklenmiş, yeniden üretim durduruldu: %s' % sorted(names-{o.name for o in mine})[:9]
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for c in list(bpy.data.collections): bpy.data.collections.remove(c)
for c in (bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    for d in [d for d in c if not d.users]: c.remove(d)
sc = bpy.context.scene; sc.unit_settings.system = 'METRIC'; sc.unit_settings.scale_length = 1
def col(n, p): c = bpy.data.collections.new(n); p.children.link(c); return c
root = col('Kampus', sc.collection); CA, CY, CS, CB, CC, CR = [col(n, root) for n in ('Arazi', 'Yuzeyler', 'Su', 'Binalar', 'Cevre', 'Referans')]
COL = {'Zemin': (.34, .38, .22), 'Orman': (.09, .20, .08), 'Cim_OSM': (.25, .46, .15), 'Bahce_Tarh': (.50, .30, .22), 'Toprak_yol': (.48, .36, .23), 'Saha': (.12, .42, .20), 'Yaya_yolu': (.62, .58, .50), 'Merdiven': (.75, .62, .40), 'Otopark': (.24, .26, .32), 'Yol': (.08, .08, .09), 'Su': (.05, .22, .34),
       'Akademik': (.80, .42, .16), 'Hizmet': (.20, .28, .62), 'Spor': (.85, .70, .12), 'Yurt': (.12, .55, .70), 'Lojman': (.60, .14, .36), 'Cevre': (.55, .55, .55)}
M = {}
for n, c in COL.items():
    m = bpy.data.materials.get('BO_'+n) or bpy.data.materials.new('BO_'+n); m.diffuse_color = (*c, 1); m.use_nodes = True
    b = next((q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None)
    if b: b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .2 if n == 'Su' else .9
    M[n] = m
def mesh(n, v, f, mat, c, smooth=False):
    me = bpy.data.meshes.new(n); v = np.asarray(v, np.float32); f = np.asarray(f, np.int32)
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(len(f), dtype=np.int32)*3)
    me.materials.append(M[mat]); me.update(calc_edges=True); me.validate()
    me.shade_smooth() if smooth else me.shade_flat()
    o = bpy.data.objects.new(n, me); c.objects.link(o); return o
t = D['terrain']; nx, ny, s = t['nx'], t['ny'], t['s']; gx, gy = np.meshgrid(np.arange(nx)*s+t['x0'], np.arange(ny)*s+t['y0'])
k = (np.arange(ny-1)[:, None]*nx+np.arange(nx-1)[None]).ravel()
mesh('Arazi', np.c_[gx.ravel(), gy.ravel(), t['z']], np.r_[np.c_[k, k+1, k+nx+1], np.c_[k, k+nx+1, k+nx]], 'Zemin', CA, True)
for n, l in D['layers'].items():
    if l['f']: mesh(n, l['v'], l['f'], n, CY)
for i, w in enumerate(D['water']):
    v = np.array(w['t']).reshape(-1, 2)
    if len(v):
        f = np.arange(len(v)).reshape(-1, 3); a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; r = (b[:, 0]-a[:, 0])*(c[:, 1]-a[:, 1])-(b[:, 1]-a[:, 1])*(c[:, 0]-a[:, 0]) < 0; f[r] = f[r][:, ::-1]
        mesh('Su_%d' % (i+1), np.c_[v, np.full(len(v), w['y'])], f, 'Su', CS)
sub = {n: col(n, CB) for n in ('Akademik', 'Hizmet', 'Spor', 'Yurt', 'Lojman')}
for b in D['buildings']:
    cx, cy = b['c']; lo, hi = b['bottom']-b['ground'], b['h']; V, F = [], []
    for ring in b['rings']:                         # dış halka saat yönünün tersine, avlular saat yönünde
        o, n = len(V), len(ring); V += [(x-cx, y-cy, z) for z in (lo, hi) for x, y in ring]
        for i in range(n): j = (i+1) % n; F += [(o+i, o+j, o+n+j), (o+i, o+n+j, o+n+i)]
    top, bot, o = [], [], 0
    for ring in b['rings']: n = len(ring); bot += range(o, o+n); top += range(o+n, o+2*n); o += 2*n
    for tr in tessellate_polygon([[Vector((x, y, 0)) for x, y in ring] for ring in b['rings']]):
        p = [V[top[i]] for i in tr]; up = (p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]) > 0; tr = tr if up else tr[::-1]
        F += [tuple(top[i] for i in tr), tuple(bot[i] for i in tr[::-1])]
    ob = mesh(b['name'], V, F, b['kat'], sub.get(b['kat'], CC)); ob.location = (cx, cy, b['ground'])
    for key, v in {'osm_id': str(b['id']), 'kaynak': b['src'], 'kat': b['levels'], 'yukseklik_m': b['h'], 'yukseklik_kaynagi': b['hsrc'], 'ayak_izi_m2': b['area'], 'resmi_ad': b['resmi'] or '', 'resmi_brut_m2': b['gross'] or 0, 'zemin_egimi_m': b['slope']}.items(): ob[key] = v
cu = bpy.data.curves.new('Kampus_siniri', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); P = D['campus']; sp.points.add(len(P)-1); cu.bevel_depth = .4
for q, p in zip(sp.points, P): q.co = (*p, 1)
CR.objects.link(bpy.data.objects.new('Kampus_siniri', cu))
su = bpy.data.lights.new('Gunes', 'SUN'); su.energy = 3; so = bpy.data.objects.new('Gunes', su); so.rotation_euler = (.75, .15, .6); CR.objects.link(so)
def cam(n, loc, tgt, **kw):
    c = bpy.data.cameras.new(n); c.clip_end = 6000; c.clip_start = 10
    for a, v in kw.items(): setattr(c, a, v)
    o = bpy.data.objects.new(n, c); o.location = loc; o.rotation_euler = (0, 0, 0) if tgt is None else (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); CR.objects.link(o); return o
cam('Kam_ust', (-50, 190, 900), None, type='ORTHO', ortho_scale=1220); sc.camera = cam('Kam_genel', (-330, -830, 520), (30, 20, 0), lens=30)
for w in bpy.context.window_manager.windows:
    for a in w.screen.areas:
        if a.type == 'VIEW_3D':
            a.spaces[0].clip_end = 6000; a.spaces[0].clip_start = 1; a.spaces[0].shading.color_type = 'MATERIAL'; a.spaces[0].region_3d.view_perspective = 'CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=True)
result = {'file': bpy.data.filepath, 'MB': round(os.path.getsize(OUT)/1e6, 1), 'buildings': {c.name: len(c.objects) for c in (*sub.values(), CC)}, 'tris': sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')}
