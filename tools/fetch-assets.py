# Poly Haven (CC0) doku ve gökyüzleri -> public/textures, public/sky
import json,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'campus-map-tool/1.0'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
T=[('asphalt_04','2k',['Diffuse','nor_gl','arm'],'asphalt'),('leafy_grass','2k',['Diffuse','nor_gl'],'grass'),
('concrete_pavement_02','1k',['Diffuse','nor_gl','arm'],'paving'),('red_brick_03','1k',['Diffuse','nor_gl'],'brick'),
('marble_01','1k',['Diffuse','nor_gl'],'stone'),('white_plaster_02','1k',['Diffuse','nor_gl'],'plaster'),
('clay_roof_tiles_03','1k',['Diffuse','nor_gl'],'roof'),
('pine_tree_01','1k',['twig_diff','twig_alpha','trunk_a_diff','trunk_a_nor_gl'],'pine'),
('tree_small_02','1k',['leaves_diff','leaves_alpha','Diffuse','nor_gl'],'leaf'),
('jacaranda_tree','1k',['leaves_diff','leaves_alpha'],'jac'),('island_tree_02','1k',['leaves_diff','leaves_alpha'],'isl'),
('fir_tree_01','1k',['twig_diff','twig_alpha'],'fir'),('shrub_04','1k',['Diffuse','Alpha'],'shrub')]
H=[('kloofendal_48d_partly_cloudy_puresky','4k','day'),('qwantani_sunset_puresky','4k','sunset')]
jobs=[]
for a,res,maps,out in T:
    f=json.loads(get('https://api.polyhaven.com/files/'+a))
    for m in maps:
        v=f[m][res];x=v.get('jpg') or v['png'];jobs.append((x['url'],'public/textures/%s_%s.%s'%(out,m.lower().replace('diffuse','diff').replace('nor_gl','nor'),x['url'].rsplit('.',1)[1])))
for a,res,out in H:
    f=json.loads(get('https://api.polyhaven.com/files/'+a));jobs.append((f['hdri'][res]['hdr']['url'],'public/sky/%s.hdr'%out))
os.makedirs('public/sky',exist_ok=True)
def dl(j):
    if not os.path.exists(j[1]): open(j[1],'wb').write(get(j[0]))
    return j[1],os.path.getsize(j[1])
with ThreadPoolExecutor(8) as ex:
    for p,s in ex.map(dl,jobs): print(p,round(s/1e6,2))
