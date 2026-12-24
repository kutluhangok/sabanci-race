# Arazi yükseklikleri: opentopodata.org (EU-DEM 25 m, yedek SRTM 30 m)
import json,math,time,urllib.request
la0,lo0=40.8915,29.3785
X0,Y0,S,NX,NY=-1050,-700,40,51,56
pts=[(la0+(Y0+j*S)/110950, lo0+(X0+i*S)/(111320*math.cos(math.radians(la0)))) for j in range(NY) for i in range(NX)]
out=[]
for k in range(0,len(pts),100):
    loc='|'.join('%.6f,%.6f'%p for p in pts[k:k+100])
    req=urllib.request.Request('https://api.opentopodata.org/v1/eudem25m,srtm30m',data=json.dumps({'locations':loc,'interpolation':'cubic'}).encode(),headers={'Content-Type':'application/json','User-Agent':'campus-map-tool/1.0'})
    out+=[r['elevation'] for r in json.load(urllib.request.urlopen(req,timeout=20))['results']]
    time.sleep(1.1)
json.dump({'x0':X0,'y0':Y0,'step':S,'nx':NX,'ny':NY,'h':out},open('data/raw/elevation.json','w'))
print(len(out),min(out),max(out))
for j in range(NY-1,-1,-3): print(' '.join('%4d'%out[j*NX+i] for i in range(0,NX,3)))
