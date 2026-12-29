# Boyanmış göklerin kaynağı: Poly Haven (CC0) gökyüzleri -> data/gok (depoya girmez). Sonra: python tools/boya.py gun batim
import json,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'campus-map-tool/1.0'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
H=[('kloofendal_48d_partly_cloudy_puresky','4k','day'),('qwantani_sunset_puresky','4k','sunset')]
jobs=[]
for a,res,out in H:
    f=json.loads(get('https://api.polyhaven.com/files/'+a));jobs.append((f['hdri'][res]['hdr']['url'],'data/gok/%s.hdr'%out))
os.makedirs('data/gok',exist_ok=True)
def dl(j):
    if not os.path.exists(j[1]): open(j[1],'wb').write(get(j[0]))
    return j[1],os.path.getsize(j[1])
with ThreadPoolExecutor(8) as ex:
    for p,s in ex.map(dl,jobs): print(p,round(s/1e6,2))
