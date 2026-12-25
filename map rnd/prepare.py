"""Adım 1a: OSM + oyunun arazisi + üniversitenin alan tablosu -> data/blockout.json
Koordinatlar oyunla aynı: metre, x doğu, y kuzey, z = deniz seviyesi - 130 m, başlangıç 40.8915 K 29.3785 D.
Çalıştırma: python prepare.py   (numpy, shapely>=2.1)"""
import json, math, os, sys
import numpy as np, shapely
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
sys.stdout.reconfigure(encoding='utf8')
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); os.makedirs(os.path.join(HERE, 'data'), exist_ok=True)
LA, LO = 40.8915, 29.3785; KX = 111320*math.cos(math.radians(LA)); KY = 110950
OSM = os.path.join(HERE, 'data', 'osm-campus.json')
if not os.path.exists(OSM): OSM = os.path.join(ROOT, 'data', 'raw', 'osm.json')
load = lambda p: json.load(open(p, encoding='utf8'))
els = {(e['type'], e['id']): e for e in load(OSM)['elements']}
game = load(os.path.join(ROOT, 'public', 'campus.json')); raw = open(os.path.join(ROOT, 'public', 'map.bin'), 'rb').read()
xy = lambda i: ((els['node', i]['lon']-LO)*KX, (els['node', i]['lat']-LA)*KY)
def pts(w): return [xy(i) for i in w['nodes'] if ('node', i) in els]
def poly(p): return Polygon(p).buffer(0)
ways = [e for e in els.values() if e['type'] == 'way']
CAMPUS = poly(pts(els['way', 99141973]))

# ---- arazi: oyunun yol ve bina tabanına göre düzeltilmiş 2 m ızgarası, 4 m'ye seyreltilir
X0, Y0, GX, GY = game['box']; C = game['cell']; nx, ny = GX//C+1, GY//C+1
o, n = game['H']; H = np.frombuffer(raw, np.int16, n, o).reshape(ny, nx)/500+26
# map.bin satırları kuzeyden güneye mi, güneyden kuzeye mi: ham DEM ile karşılaştırıp bul
el = load(os.path.join(ROOT, 'data', 'raw', 'elevation.json')); E = np.array(el['h']).reshape(el['ny'], el['nx'])-130
def dem_err(A):
    d = []
    for j in range(el['ny']):
        for i in range(el['nx']):
            u = (el['x0']+i*el['step']-X0)/C; v = (el['y0']+j*el['step']-Y0)/C
            if 0 <= u < nx and 0 <= v < ny: d.append(abs(A[int(v), int(u)]-E[j, i]))
    return float(np.mean(d))
e0, e1 = dem_err(H), dem_err(H[::-1])
if e1 < e0: H = H[::-1]
print('arazi - DEM ortalama fark: %.2f m (ters yön %.2f m)' % (min(e0, e1), max(e0, e1)))
S = 4; x0, y0, x1, y1 = -740, -540, 760, 868
i0, j0 = (x0-X0)//C, (y0-Y0)//C; st = S//C
T = H[j0:(y1-Y0)//C+1:st, i0:(x1-X0)//C+1:st].copy(); NY, NX = T.shape
AREA = box(x0, y0, x1, y1)
water = []
gx, gy = np.meshgrid(x0+np.arange(NX)*S, y0+np.arange(NY)*S)
for w in game['water']:
    g = poly(w['p']).intersection(AREA)
    if g.is_empty: continue
    m = shapely.contains_xy(g, gx, gy); T[m] = np.minimum(T[m], w['y']-1.2)   # göl tabanı
    water.append((g, w['y']))
def hz(x, y):
    """Üçgenlenmiş arazinin tam yüksekliği (köşegen: sol alt - sağ üst)."""
    u = np.clip((np.asarray(x, float)-x0)/S, 0, NX-1.000001); v = np.clip((np.asarray(y, float)-y0)/S, 0, NY-1.000001)
    i, j = u.astype(int), v.astype(int); a, b = u-i, v-j
    p, q, r, s = T[j, i], T[j, i+1], T[j+1, i], T[j+1, i+1]
    return np.where(a >= b, p+a*(q-p)+b*(s-q), p+b*(r-p)+a*(s-r))

# ---- yüzey katmanları: arazi üçgenleriyle kesilir, bu yüzden araziye gömülmez
def drape(geom, off):
    V, idx, F = [], {}, []
    def vid(x, y):
        k = (round(x, 3), round(y, 3))
        if k not in idx: idx[k] = len(V); V.append(k)
        return idx[k]
    geom = geom.intersection(AREA)
    for tx in range(x0, x1, 80):
        for ty in range(y0, y1, 80):
            g = geom.intersection(box(tx, ty, min(tx+80, x1), min(ty+80, y1)))
            if g.is_empty: continue
            a, b = np.meshgrid(np.arange(tx, min(tx+80, x1), S), np.arange(ty, min(ty+80, y1), S)); a, b = a.ravel(), b.ravel()
            t = np.concatenate([np.stack([np.c_[a, b], np.c_[a+S, b], np.c_[a+S, b+S], np.c_[a, b]], 1), np.stack([np.c_[a, b], np.c_[a+S, b+S], np.c_[a, b+S], np.c_[a, b]], 1)])
            P = shapely.polygons(t); shapely.prepare(g); full = shapely.contains_properly(g, P); part = shapely.intersects(g, P) & ~full
            for q in t[full]: F.append([vid(*c) for c in q[:3]])
            q = shapely.get_parts(shapely.intersection(P[part], g)); q = q[(shapely.get_type_id(q) == 3) & (shapely.area(q) > 1e-3)]
            if not len(q): continue
            c = shapely.get_coordinates(shapely.get_parts(shapely.constrained_delaunay_triangles(q))).reshape(-1, 4, 2)[:, :3]
            ters = (c[:, 1, 0]-c[:, 0, 0])*(c[:, 2, 1]-c[:, 0, 1])-(c[:, 1, 1]-c[:, 0, 1])*(c[:, 2, 0]-c[:, 0, 0]) < 0; c[ters] = c[ters][:, ::-1]
            for k in c.tolist():
                f = [vid(*m) for m in k]
                if len(set(f)) == 3: F.append(f)
    V = np.array(V) if V else np.zeros((0, 2)); z = hz(V[:, 0], V[:, 1])+off
    return {'v': [[a, b, round(float(c), 3)] for (a, b), c in zip(V, z)], 'f': F}
def areas(f): return unary_union([poly(pts(w)) for w in ways if f(w.get('tags', {})) and len(pts(w)) > 3]+[shapely.Polygon()])
FW = {'footway': 3.0, 'path': 2.0, 'steps': 3.2, 'pedestrian': 5}
rd = [(LineString(r['p']), r) for r in game['roads'] if len(r['p']) > 1]     # oyunun yolları: OSM + uyduyla düzeltilmiş halka yol
road = unary_union([l.buffer(r['w']/2, cap_style='flat' if l.length > 12 else 'round') for l, r in rd if r.get('h') != 'track']+[l.interpolate(e, normalized=True).buffer(r['w']/2) for l, r in rd if r.get('h') != 'track' for e in (0, 1)])
dirt = unary_union([l.buffer(r['w']/2) for l, r in rd if r.get('h') == 'track']+[shapely.Polygon()])
isarea = lambda w: w['nodes'][0] == w['nodes'][-1] and w['tags'].get('area') == 'yes'
foot = [w for w in ways if w.get('tags', {}).get('highway') in FW and len(pts(w)) > 1]
path = unary_union([poly(pts(w)) if isarea(w) else LineString(pts(w)).buffer(FW[w['tags']['highway']]/2) for w in foot if w['tags']['highway'] != 'steps'])
steps = unary_union([LineString(pts(w)).buffer(1.6, cap_style='flat') for w in foot if w['tags']['highway'] == 'steps'])
for r in els.values():                                    # yaya alanı olan çoklu çokgen
    t = r.get('tags', {})
    if r['type'] == 'relation' and t.get('highway') in FW and t.get('type') == 'multipolygon':
        g = {k: unary_union([poly(pts(els['way', m['ref']])) for m in r['members'] if m['role'] == k and ('way', m['ref']) in els]+[shapely.Polygon()]) for k in ('outer', 'inner')}; path = path.union(g['outer'].difference(g['inner']))

# ---- binalar
# Resmî tablo (sabanciuniv.edu, "ek-1 SU Tuzla kampüs bina alanları"): brüt m2. Aynı satırı paylaşan ayak izleri listelenir.
OFF = {  # ad: (brüt m2, [OSM kimlikleri])
 'FENS - Mühendislik ve Doğa Bilimleri': (14564, [4809141]), 'FMAN - Yönetim Bilimleri': (12580, [4809176]), 'FASS - Sanat ve Sosyal Bilimler': (11779, [4808700]),
 'SUSAM - Sanat Atölye': (2035, [840492223]), 'SL - Diller Okulu': (4244, [339366985]), 'Üniversite Merkezi': (10363, [339366995, 339366997]),
 'Bilgi Merkezi (kütüphane)': (10206, [339355593]), 'Sabancı Gösteri Merkezi': (6576, [173306622]), 'Spor Merkezi': (6023, [173306621]), 'Amfitiyatro': (500, [339372953]),
 'Rektörlük': (3664, [339366979]), 'Gözlem Kulesi': (569, [339366980]), 'Ana Giriş': (228, [1105009931, 339357743, 1105009932]), 'İşletme Merkezi': (6200, [339364945]),
 'Arıtma Tesisi': (1087, [-1]), 'D2 Sağlık Merkezi': (2914, [339374531]), 'Kreş': (632, [339374549]), 'Rektör Evi': (698, [339374547]),
 'Lojman A-G': (3936*2+4343+2496*2+2017*2, [1050637258, 1050637259, 1050637260, 1050637261, 549545798, 549545799]), 'Lojman H': (1947, [1481402689]),
 'Yurt D1': (2743, [549545797, 339370491]), 'Yurt A1': (2500, [339370483]), 'Yurt A2': (2511, [339370492]), 'Yurt A3': (2499, [339372958]), 'Yurt A4': (2450, [339372957]), 'Yurt A5': (2813, [339372956]), 'Yurt A6': (2500, [339370485]),
 'Yurt B1': (3723, [339372968]), 'Yurt B2': (2731, [339374530]), 'Yurt B3': (2805, [339374534]), 'Yurt B4': (2943, [339374533]), 'Yurt B5': (1615, [339374529]), 'Yurt B6': (3555, [339372969]), 'Yurt B7': (3784, [339372971]), 'Yurt B8': (3996, [339374519]), 'Yurt B9': (3196, [339374520]), 'Yurt B10': (3723, [339374536]), 'Yurt B11': (3723, [339374535]), 'Yurt B12': (2860, [1420944145]), 'Yurt B13': (1738, [1481402690]),
 'Kapalı Tenis Kortu': (1522, [339350105]), 'Machine Shop': (490, [339350647]), 'Sera ve Binası': (659, [339364952, 339364953, 339364954, 339364951]), 'Shuttle Alanı Barakaları': (476, [339364921, 339364930, 1013492889, 339364925, 339364926]), 'Start-up Ofisleri (SuCool)': (570, [339349396]),
 'Marangozhane': (208, []) }
OWN = {i: k for k, (_, l) in OFF.items() for i in l}
NAME = {-2: 'Kuzeybatı kapı barakası 1', -3: 'Kuzeybatı kapı barakası 2', -4: 'Kulübe (Machine Shop kuzeyi)', -5: 'Kulübe (tenis kortu doğusu)', -6: 'Barakalar (toprak yol) 1', -7: 'Barakalar (toprak yol) 2', -8: 'Konteynerler', -9: 'Kulübe (güneydoğu)',
        339364949: 'Teknik bina (İşletme Merkezi güneyi)', 1516969302: 'Marangozhane (olası)', 1214636983: 'Kulübe (doğu)', 339374538: 'Yurt F', 339374537: 'Yurt G', 1013492012: 'Coffy', 1013495727: 'Sabancı Simit', 339364961: 'FASSHANE', 339364950: 'SUNUM'}
# kat hesabı işe yaramayan yapılar: (kat, yükseklik m)
SPEC = {'Sabancı Gösteri Merkezi': (2, 14), 'Spor Merkezi': (2, 13), 'Amfitiyatro': (1, 4), 'Gözlem Kulesi': (7, 25), 'Ana Giriş': (1, 4.5), 'İşletme Merkezi': (1, 8), 'Kapalı Tenis Kortu': (1, 9), 'Machine Shop': (1, 6), 'Sera ve Binası': (1, 4), 'Arıtma Tesisi': (1, 3), 'Kreş': (1, 4)}
z1 = lambda P: [(-520+a*.3, 560-b*.3) for a, b in P]; z2 = lambda P: [(-40+a*.3, -240-b*.3) for a, b in P]
TRACED = {-1: z1([(273, 552), (365, 487), (430, 575), (340, 628)]), -2: z1([(78, 722), (155, 685), (162, 703), (85, 742)]), -3: z1([(42, 738), (72, 722), (80, 742), (48, 757)]), -4: z1([(683, 250), (730, 228), (740, 245), (695, 267)]), -5: z1([(620, 405), (655, 385), (665, 402), (632, 428)]), -6: z1([(1168, 200), (1184, 200), (1195, 270), (1180, 278)]), -7: z1([(1183, 283), (1197, 278), (1218, 330), (1205, 336)]), -8: z1([(1002, 382), (1028, 382), (1028, 425), (1002, 425)]), -9: z2([(745, 498), (765, 488), (775, 505), (755, 522)])}
src = [(i, poly(p), {'building': 'yes'}, 'uydudan elle çizildi') for i, p in TRACED.items()]; used = set()
for r in [e for e in els.values() if e['type'] == 'relation' and 'building' in e.get('tags', {})]:
    ok = [m for m in r['members'] if ('way', m['ref']) in els and len(pts(els['way', m['ref']])) > 3]
    if not ok: continue
    used |= {m['ref'] for m in ok}; g = unary_union([poly(pts(els['way', m['ref']])) for m in ok if m['role'] == 'outer']).difference(unary_union([poly(pts(els['way', m['ref']])) for m in ok if m['role'] == 'inner']+[shapely.Polygon()])); src.append((r['id'], g, r['tags'], 'OSM'))
for w in ways:
    if 'building' in w.get('tags', {}) and w['id'] not in used and len(pts(w)) > 3: src.append((w['id'], poly(pts(w)), w['tags'], 'OSM'))
foota = {k: sum(g.area for i, g, _, _ in src if i in l) for k, (_, l) in OFF.items()}
def num(v):
    try: return float(str(v).split()[0])
    except ValueError: return None
def cat(i, t, k, inside):
    if not inside: return 'Cevre'
    s = OWN.get(i, '') or k
    if s.startswith('Yurt'): return 'Yurt'
    if s.startswith('Lojman') or s == 'Rektör Evi': return 'Lojman'
    if any(q in s for q in ('Spor', 'Tenis')): return 'Spor'
    if i in (4809141, 4809176, 4808700, 840492223, 339366985, 339355593, 339366979, 339364950): return 'Akademik'
    return 'Hizmet'
B, say = [], {}
for i, g, t, source in src:
    if g.is_empty: continue
    c = g.centroid; inside = CAMPUS.buffer(5).contains(c)
    if not inside and not AREA.contains(g): continue
    own = OWN.get(i); nm = NAME.get(i) or own or t.get('name') or ('Bina %d' % i)
    k = cat(i, t, nm, inside); say[nm] = say.get(nm, 0)+1; nm += ' (%d)' % say[nm] if say[nm] > 1 else ''; fh = {'Akademik': 4.2, 'Yurt': 3.05, 'Lojman': 3.05}.get(k, 3.5)
    if own in ('Üniversite Merkezi',): fh = 4.5
    ratio = OFF[own][0]/foota[own] if own and foota[own] else None
    ol, oh = num(t.get('building:levels')), num(t.get('height'))
    if own in SPEC: lv, h = SPEC[own]; hs = 'tahmin (salon, kule ya da özel yapı)'
    elif ratio: lv = max(1, int(ratio+.6)); h = lv*fh; hs = 'resmî brüt alan / ayak izi'
    elif ol: lv = int(ol); h = lv*fh; hs = 'OSM kat sayısı'
    elif i == 339364950: lv, h, hs = 2, 10, 'tahmin'
    elif k == 'Yurt': lv, h, hs = 3, 9.15, 'tahmin (benzer yurtlar)'
    else: lv = 1 if g.area < 250 or k == 'Hizmet' else 2; h = lv*(4 if inside else 4.5); hs = 'tahmin'
    if oh: h = oh; hs = 'OSM yüksekliği'
    parts = sorted([p for p in shapely.get_parts(g) if p.area > 2], key=lambda p: -p.area)
    if not parts: continue
    P = parts[0].simplify(.05); ring = np.array(P.exterior.coords); pz = hz(ring[:, 0], ring[:, 1]); ref = float(np.median(pz))
    tri = [np.array(q.exterior.coords)[:3] for q in shapely.get_parts(shapely.constrained_delaunay_triangles(P))]
    B.append({'id': i, 'name': nm, 'kat': k, 'src': source, 'levels': lv, 'h': round(h, 2), 'hsrc': hs, 'ratio': ratio and round(ratio, 2), 'osm_levels': ol, 'area': round(P.area, 1), 'gross': OFF[own][0] if own else None, 'resmi': own,
              'c': [round(c.x, 3), round(c.y, 3)], 'ground': round(ref, 3), 'bottom': round(float(pz.min())-.5, 3), 'slope': round(float(np.ptp(pz)), 2),
              'rings': [[[round(a, 3), round(b, 3)] for a, b in list(shapely.geometry.polygon.orient(P).exterior.coords)[:-1]]]+[[[round(a, 3), round(b, 3)] for a, b in list(r.coords)[:-1]] for r in shapely.geometry.polygon.orient(P).interiors]})
bu = unary_union([Polygon(b['rings'][0], b['rings'][1:]) for b in B]); wat = unary_union([g for g, _ in water])
road = road.difference(wat); park = areas(lambda t: t.get('amenity') == 'parking').difference(unary_union([road, bu, wat]))
pitch = areas(lambda t: t.get('leisure') == 'pitch'); hard = unary_union([road, park, bu, wat])
path = unary_union([path.difference(steps)]).difference(hard); steps = steps.difference(hard); dirt = dirt.difference(unary_union([hard, path])); pitch = pitch.difference(hard)
rest = unary_union([hard, path, steps, dirt, pitch])
bed = areas(lambda t: t.get('landuse') == 'flowerbed' or t.get('leisure') == 'garden').difference(rest)
osmgreen = areas(lambda t: t.get('landuse') == 'grass' or t.get('natural') in ('grassland', 'scrub'))
wood_osm = areas(lambda t: t.get('natural') == 'wood' or t.get('landuse') == 'forest'); wood_game = unary_union([poly(p) for p in game['forest']])
wood = wood_osm.union(wood_game).difference(unary_union([rest, bed])); grass = osmgreen.difference(unary_union([rest, bed, wood]))
L = {n: drape(g, o) for n, g, o in [('Orman', wood, .10), ('Cim_OSM', grass, .10), ('Bahce_Tarh', bed, .12), ('Toprak_yol', dirt, .14), ('Saha', pitch, .14), ('Yaya_yolu', path, .18), ('Merdiven', steps, .18), ('Otopark', park, .20), ('Yol', road, .22)]}
out = {'terrain': {'x0': x0, 'y0': y0, 's': S, 'nx': NX, 'ny': NY, 'z': [round(float(v), 3) for v in T.ravel()]}, 'layers': L, 'buildings': B,
       'water': [{'y': y, 't': [np.round(np.array(q.exterior.coords)[:3], 3).tolist() for q in shapely.get_parts(shapely.constrained_delaunay_triangles(g))]} for g, y in water], 'campus': [[round(a, 2), round(b, 2), round(float(hz(a, b))+.3, 2)] for a, b in shapely.segmentize(CAMPUS.exterior, 5).coords]}
open(os.path.join(HERE, 'data', 'blockout.json'), 'w', encoding='utf8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
ins = lambda g: g.intersection(CAMPUS).area/1e4
print('kampüs %.1f ha | yol %.1f, otopark %.1f, yaya %.1f, su %.1f, saha %.1f, OSM çim+bahçe %.1f, orman OSM %.1f / oyun %.1f ha' % (CAMPUS.area/1e4, ins(road), ins(park), ins(path)+ins(steps), ins(wat), ins(pitch), ins(osmgreen)+ins(bed), ins(wood_osm), ins(wood_game)))
print('sınıfsız zemin: %.1f ha' % ins(CAMPUS.difference(unary_union([rest, bed, osmgreen, wood_osm]))))
print('resmî tabloda olup eşleşmeyen:', [k for k, (_, l) in OFF.items() if not foota[k]], '| bulunamayan kimlik:', [i for i in OWN if i not in {b['id'] for b in B}])
print('kampüste', sum(b['kat'] != 'Cevre' for b in B), 'çevrede', sum(b['kat'] == 'Cevre' for b in B))
for b in B:
    if b['kat'] != 'Cevre': print('%-38s %-9s iz %6.0f oran %-5s osm %-4s kat %d h %5.1f eğim %4.1f %s' % (b['name'][:38], b['kat'], b['area'], b['ratio'], b['osm_levels'], b['levels'], b['h'], b['slope'], b['hsrc']))
print({k: len(v['f']) for k, v in L.items()})
