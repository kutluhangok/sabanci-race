"""OSM + yükseklik verisini oyunun haritasına çevirir (gerçek metre ölçüsünde).
Çıktı: public/campus.json (binalar, rotalar, yol ağı), public/map.bin (örgüler, yükseklik), public/splat.png (zemin boyası)
Koordinatlar metre: x = doğu, y = kuzey (oyunda z = -y)."""
import json,math,os,sys,time,collections,heapq,builtins,functools
open=functools.partial(builtins.open,encoding='utf8') if os.name=='nt' else builtins.open # Windows'ta varsayılan kodlama UTF-8 değil
if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf8')
import numpy as np
from PIL import Image,ImageDraw
from scipy import sparse
from scipy.sparse.linalg import spsolve
from scipy.ndimage import gaussian_filter1d,gaussian_filter,map_coordinates,distance_transform_edt
from scipy.spatial import cKDTree
import shapely
from shapely import affinity
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union
t00=time.time()
def log(*a): print('%5.1fs'%(time.time()-t00),*a)
X0,Y0,GX,GY=-960,-640,1720,2000        # harita kutusu
CELL=2;NX,NY=GX//CELL+1,GY//CELL+1
BOX=box(X0,Y0,X0+GX,Y0+GY);IN=box(X0+9,Y0+9,X0+GX-9,Y0+GY-9)
d=json.load(open('data/raw/osm.json'))['elements']
N={e['id']:e for e in d if e['type']=='node'};W={e['id']:e for e in d if e['type']=='way'};R=[e for e in d if e['type']=='relation']
LA,LO=40.8915,29.3785;KX=111320*math.cos(math.radians(LA));KY=110950
def xy(n): n=N[n];return((n['lon']-LO)*KX,(n['lat']-LA)*KY)
def pts(w): return[xy(n) for n in w['nodes'] if n in N]
el=json.load(open('data/raw/elevation.json'));E=np.array(el['h']).reshape(el['ny'],el['nx']);BASE=130.0
def dem(x,y): return map_coordinates(E,[(np.asarray(y,float)-el['y0'])/el['step'],(np.asarray(x,float)-el['x0'])/el['step']],order=3,mode='nearest')-BASE
CAMP=Polygon(pts(W[99141973])).buffer(5);TOWN=Polygon(pts(W[664198073])).buffer(0)
ROUND=179741824
# Halka yol: uyduda (Haziran 2025) ölçülen asfalt OSM çizgisinden yer yer 3-4 m yanda ve daha geniş. Düğümler kaydırılır, bağlı yollar ve rotalar da gelir.
# HKAY: (yol boyunca metre, sola kayma); CEPLER: (başlangıç, bitiş, yan +1 sol/-1 sağ) çapraz park cepleri
HALKA=[179741843,1387817995,916673038,1387817994,916673039];HW_=9.4;CEPD=5
HKAY=[(0,0),(35,3.4),(290,3.6),(320,4),(450,4),(500,2.8),(600,2),(650,-.3),(735,-.6),(770,-3),(890,-3.3),(1010,-3.4),(1040,-2),(1120,-2.2),(1330,-2.6),(1360,-1.5),(1470,-1),(1540,0),(1620,.5),(1700,.4),(1745,0),(1853,0)]
CEPLER=[(306,371,-1),(382,412,1),(422,450,1),(512,580,-1),(592,620,-1)]
_h=[]
for i in HALKA:
    a=[n for n in W[i]['nodes'] if n in N];_h+=a if not _h else a[1:]
_hp=np.array([xy(n) for n in _h]);_hs=np.r_[0,np.cumsum(np.hypot(*np.diff(_hp,axis=0).T))]
def halka(s,o):                                # yol boyunca s, OSM çizgisinden sola o metre
    p=lambda q:np.array([np.interp(q,_hs,_hp[:,0]),np.interp(q,_hs,_hp[:,1])]);t=p(min(s+6,_hs[-1]))-p(max(s-6,0));t/=np.hypot(*t);q=p(s);return(float(q[0]-t[1]*o),float(q[1]+t[0]*o))
kay=lambda s:float(np.interp(s,*zip(*HKAY)))
ceps=[];CEPL=[]
for a,b,y in CEPLER:
    e=lambda s,d:halka(s,kay(s)+y*(HW_/2+d));ss=np.linspace(a,b,int((b-a)/4)+2)
    ceps.append((Polygon([e(a-4,-1.5),e(a-4,0)]+[e(s,CEPD) for s in ss]+[e(b+4,0),e(b+4,-1.5)]+[e(s,-1.5) for s in ss[::-1]]).buffer(0),y))
    CEPL.append([[round(v,2) for v in e(s,.15)+e(s+2.6,CEPD-.1)] for s in np.arange(a,b-2.4,3.05)])
for (x,y),n in zip([halka(s,kay(s)) for s in _hs],_h):N[n]={**N[n],'lon':LO+x/KX,'lat':LA+y/KY}
# ---------------------------------------------------------------- yollar
WD={'motorway':15,'trunk':9.5,'trunk_link':6.5,'primary':8.2,'primary_link':6.5,'secondary':8,'tertiary':8.5,'tertiary_link':6,'unclassified':7.2,'residential':6.6,'service':5.6,'living_street':5.5,'track':3.6}
FW={'footway':3.0,'path':2.0,'steps':3.2,'pedestrian':5}
SKIPB={31551583,187213425}
roads=[];foot=[]
# AmfiBank'ın arkasından girilen toprak yol: sahne arkasındaki servis yolundan ayrılır (OSM'de yok)
AB=[(-3,200.3),(1.5,191),(4.5,180),(7,170),(10,161),(12.5,153)]
for i,(x,y) in enumerate(AB):N[-10-i]={'id':-10-i,'lon':LO+x/KX,'lat':LA+y/KY}
_w,_i=min(((w,i) for w in W.values() if w.get('tags',{}).get('highway') in WD for i in range(len(w['nodes'])-1) if w['nodes'][i] in N and w['nodes'][i+1] in N),key=lambda q:LineString([xy(q[0]['nodes'][q[1]]),xy(q[0]['nodes'][q[1]+1])]).distance(Point(AB[0])))
_w['nodes'].insert(_i+1,-10);W[-1]={'id':-1,'type':'way','nodes':[-10-i for i in range(len(AB))],'tags':{'highway':'track','surface':'gravel'}}
for w in W.values():
    t=w.get('tags',{});h=t.get('highway')
    if t.get('area')=='yes' or t.get('tunnel') or t.get('bridge') or t.get('layer')=='-1':continue
    ids=[n for n in w['nodes'] if n in N]
    if len(ids)<2 or not LineString([xy(n) for n in ids]).intersects(BOX):continue
    if h in WD:
        wd=WD[h];mid=Point(xy(ids[len(ids)//2]));camp=CAMP.contains(mid)
        if w['id']==ROUND:wd=8.4
        elif w['id'] in HALKA:wd=HW_
        elif h=='unclassified' and t.get('oneway')=='yes':wd=5.8
        elif h=='service' and not camp:wd=6
        roads.append({'id':w['id'],'n':ids,'w':wd,'h':h,'camp':camp,'one':t.get('oneway')=='yes','name':t.get('name','')})
    elif h in FW:
        p=[xy(n) for n in ids];wd=FW[h]
        if h=='footway' and CAMP.contains(Point(p[0])) and LineString(p).length>90:wd=4.6
        foot.append({'p':p,'w':wd,'h':h})
# B4 yurdunun kuzeydoğu ucundan geçen yol: OSM duvarın dibine çizmiş, uyduda 3 m açıkta
_yk={(324.9,25.06):(326,25.06),(325.36,18.1):(327.2,18.6),(327.28,14.71):(331,14.6),(337.21,4.59):(339,6.2)}
# B4'ün kuzeyindeki geniş merdiven ve ona gelen yol: OSM 2,5 m duvara yakın çizmiş (docs/raporlar/240-meydan.md)
_yk|={(288.73,30.5):(288.7,32.4),(309.69,32.39):(309.4,34.9)}
# Lojmanların arasındaki yollar: OSM duvarların içinden geçirmiş. İki sıranın arasındaki aralık 3,8 m, geçen yol da dar (docs/raporlar/87-lojmanlar.md)
_yk|={(165.68,-195.41):(165.34,-194.19),(196.42,-186.87):(196.08,-185.65),(169.1,-102.52):(168.68,-101.17),(198.11,-93.4):(197.69,-92.05)}
for f in foot:f['p']=[_yk.get((round(float(q[0]),2),round(float(q[1]),2)),q) for q in f['p']]
f=next(f for f in foot if f['p'][:2]==[(165.34,-194.19),(196.08,-185.65)]);foot.append({**f,'p':f['p'][1:]});f['p']=f['p'][:2];f['w']=2.6
# Rektör Evi'nin iki merdiveni: OSM çizgileri 1 m kaymış, uyduda düz ve koşut
for f in foot:
    if f['h']=='steps':
        for v,q in((-4.2,((-43.1,-4.6),(-29.7,-4.2),(-13.8,-4.2))),(-14.3,((-47.3,-14.4),(-29.7,-14.3),(-13.8,-14.3)))):
            if LineString(f['p']).distance(Point(449.36+.95372*-20-.30071*v,98.85+.30071*-20+.95372*v))<1.2:f['p']=[f['p'][0]]+[(round(449.36+.95372*a-.30071*b,2),round(98.85+.30071*a+.95372*b,2)) for a,b in q[1:]]
# dört katlı iki lojmanın dört girişi caddeye bağlanır (uyduda görünüyor, OSM'de çizilmemiş)
foot+=[{'p':p,'w':3.4,'h':'footway'} for p in([(310.69,-140.23),(298.1,-136.6)],[(317.65,-116.11),(305.5,-112.6)],[(283.42,-207.29),(270.9,-201.17)],[(294.43,-184.73),(284.6,-179.93)])]
# B13 ile H'nin çevresindeki beton yollar (uydu ve Street View, OSM'de yok): caddeden B13'ün kuzeyine, oradan H'nin çevresine (docs/raporlar/88-duz-bloklar.md)
foot+=[{'p':p,'w':w,'h':'footway'} for w,p in((3,[(203,-251.9),(211.5,-258.2),(224,-257.4)]),(2,[(224,-257.4),(230,-255.2),(274.3,-255.2),(275.2,-252.4),(275.2,-250)]),(2,[(246.6,-226.3),(246,-229),(246,-250),(289.4,-250),(289.4,-231)]))]
# Sağlık Merkezi ile B4'ün arasındaki beton meydan: yurdun duvarına kadar düz (uydu ve Street View)
f=next(f for f in foot if (331,14.6) in [tuple(q) for q in f['p']]);f['p']=[(327.2,19.5),(330.4,14.4)]+f['p'][[tuple(q) for q in f['p']].index((331,14.6))+1:];f['w']=3.4
foot.append({'p':[(327,36.6),(327,17.6)],'w':5.6,'h':'footway'});next(f for f in foot if f['h']=='steps' and f['p'][0]==(309.4,34.9))['w']=4.5
# ana kapının önündeki iki şeridi bağlayan açıklık (OSM'de çizilmemiş, uyduda görünüyor)
_un=[n for r in roads if r['h']=='unclassified' for n in r['n']];_nn=lambda x,y:min(_un,key=lambda n:math.dist(xy(n),(x,y)))
roads.append({'id':0,'n':[_nn(-392,-224),_nn(-384,-250)],'w':6,'h':'unclassified','camp':True,'one':True,'name':''})
deg=collections.Counter(n for r in roads for n in r['n'])
ends=collections.Counter(n for r in roads for n in(r['n'][0],r['n'][-1]))
# aynı yolun parçalarını birleştir (köşeler yumuşatılırken kırılmasın)
def head(r,n):
    i=r['n'] if r['n'][0]==n else r['n'][::-1];a,b=xy(i[0]),xy(i[1]);return math.atan2(b[1]-a[1],b[0]-a[0])
chains=[dict(r) for r in roads];merged=True
byend=collections.defaultdict(list)
for r in chains:
    if r['n'][0]!=r['n'][-1]:byend[r['n'][0]].append(r);byend[r['n'][-1]].append(r)
for n in list(byend):
    while True:
        L=[r for r in byend[n]];best=None
        for i in range(len(L)):
            for j in range(i):
                a,b=L[i],L[j]
                if a is b or a['h']!=b['h'] or abs(a['w']-b['w'])>.1:continue
                q=abs((head(a,n)-head(b,n))%(2*math.pi)-math.pi)
                if q<.75 and(best is None or q<best[0]):best=(q,a,b)
        if not best:break
        _,a,b=best;A=a['n'] if a['n'][-1]==n else a['n'][::-1];B=b['n'] if b['n'][0]==n else b['n'][::-1]
        for r in(a,b):
            for e in{r['n'][0],r['n'][-1]}:byend[e]=[q for q in byend[e] if q is not r]
        chains=[r for r in chains if r is not b];a['n']=A+B[1:]
        if a['n'][0]!=a['n'][-1]:
            byend[a['n'][0]].append(a);byend[a['n'][-1]].append(a)
        else:break
def resample(p,step,closed=False):
    p=np.array(p,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(round(s[-1]/step))+1);t=np.linspace(0,s[-1],n);return np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
def smooth_line(p,sig,closed):
    q=resample(p,1)
    if len(q)<6:return q
    if closed:
        r=gaussian_filter1d(q[:-1],sig,axis=0,mode='wrap');return np.r_[r,r[:1]]
    n=min(len(q)-1,int(sig*4));a=2*q[0]-q[n:0:-1];b=2*q[-1]-q[-2:-n-2:-1]      # uçlar sabit kalır
    return gaussian_filter1d(np.r_[a,q,b],sig,axis=0)[n:n+len(q)]
for r in chains:
    r['p']=smooth_line([xy(n) for n in r['n']],2.2 if r['w']<6 else 4,r['n'][0]==r['n'][-1]);r['l']=LineString(r['p'])
log(len(roads),'yol parçası',len(chains),'zincir')
# ---------------------------------------------------------------- binalar
def P_(p):
    q=Polygon(p).buffer(0);return max(q.geoms,key=lambda g:g.area) if q.geom_type!='Polygon' and not q.is_empty else q
blds=[]
def add(outer,holes,t,i=0):
    p=Polygon(outer,holes).buffer(0)
    if p.is_empty:return
    if p.geom_type!='Polygon':p=max(p.geoms,key=lambda g:g.area)
    if p.area<12 or not IN.contains(p):return
    blds.append({'g':p,'t':t,'i':i})
used={339364925}                              # oto yıkama çatısı oyunda ayrıca modellenir
for r in R:
    t=r.get('tags',{})
    if 'building' in t:
        o=[pts(W[m['ref']]) for m in r['members'] if m['role']=='outer' and m['ref'] in W];h=[pts(W[m['ref']]) for m in r['members'] if m['role']=='inner' and m['ref'] in W]
        used|={m['ref'] for m in r['members']}
        if o and len(o[0])>3:add(o[0],[x for x in h if len(x)>3],t,r['id'])
for w in W.values():
    if 'building' in w.get('tags',{}) and w['id'] not in used:
        p=pts(w)
        if len(p)>3:add(p,[],w['tags'],w['id'])
# OSM'de olmayan, uydu görünümüne bakılarak ölçülen yapılar (Demokrasi Cd. / SU Tekel çevresi)
q_=lambda P:[(-378.7+(a-620)*.254,1098.4+(443-b)*.254) for a,b in P]
MAN={'SU TEKEL':[(497,248),(572,205),(607,262),(533,308)],'BEREKET 2':[(605,215),(672,165),(718,220),(640,263)]}
MANL=[[(455,265),(482,247),(520,300),(478,325)],[(493,330),(530,310),(570,355),(535,385)],[(543,320),(615,280),(645,335),(580,372)],[(607,372),(670,335),(697,390),(638,428)],[(648,440),(715,405),(740,455),(678,490)],[(690,512),(760,465),(790,535),(730,568)],[(667,135),(712,115),(765,172),(715,205)],[(765,120),(815,95),(865,170),(800,200)],[(735,215),(770,198),(795,235),(765,262)],[(770,265),(830,215),(860,260),(800,300)],[(825,330),(885,300),(915,345),(855,380)],[(865,385),(940,345),(968,405),(900,455)],[(780,455),(830,440),(858,505),(815,527)],[(575,430),(610,415),(640,465),(600,490)],[(915,270),(975,232),(1015,285),(945,325)],[(945,320),(1000,300),(1025,345),(980,380)],[(1020,330),(1085,308),(1125,370),(1060,415)],[(985,395),(1055,360),(1085,430),(1030,465)],[(1040,200),(1095,160),(1140,225),(1085,270)],[(1105,165),(1150,140),(1210,285),(1155,312)],[(945,515),(1010,470),(1055,535),(985,585)],[(880,590),(940,540),(990,620),(940,660)],[(825,705),(895,665),(915,710),(845,752)]]
for P,nm in[(p,k) for k,p in MAN.items()]+[(p,'') for p in MANL]:
    g=P_(q_(P));o=[b for b in blds if b['g'].intersection(g).area>.15*g.area]
    if o and not nm:continue
    for b in o:blds.remove(b)
    blds.append({'g':g,'t':{'building':'apartments','name':nm,'building:levels':'4'},'i':0,'man':1})
rb=unary_union([r['l'].buffer(r['w']/2+1.6) for r in chains if r['h']!='track' and r['l'].distance(Point(-360,1120))<160])
for b in blds:
    if b.get('man'):b['g']=P_(P_(b['g'].difference(rb).buffer(-1.2).buffer(1.2,join_style='mitre')).minimum_rotated_rectangle.intersection(P_(b['g'].difference(rb)).buffer(.6,join_style='mitre')))
for b in blds:                               # Pizza Bulls: OSM'de 3 m derinlik var, yemek salonuyla birlikte 8 m
    if b['t'].get('name','').lower()=='pizzabulls':b['g']=P_([(18.9,-315.9),(27.3,-314.1),(25.5,-306),(17.1,-308)])
# Uydudan ölçülen düzeltmeler: Opet çatıları ve marketi, doğudaki depolar (OSM'de yok)
OPET={1421046465:[(-311.5,-341.9),(-279,-342.5),(-265.5,-360),(-279.4,-372),(-290,-357),(-299.4,-355.6)],1421046466:[(-314,-373),(-301.3,-364.4),(-286,-384.4),(-298.4,-395)],1421046468:[(-301.1,-364.3),(-290,-356.7),(-279.6,-372),(-289,-380.2)]}
for b in blds:
    if b['i'] in OPET:b['g']=P_(OPET[b['i']])
for p in([(476,-52),(503,-70),(442.5,-157.8),(419,-137.5)],[(532.5,-63),(613.5,-110),(548,-218),(470,-174)],[(622,-121),(649,-141),(622.5,-190.6),(587.4,-171)],[(584,79),(602,76),(582,-11.5),(567.6,-7)],[(615.7,78.5),(667.5,69.5),(640.5,-38.5),(591,-31.7)],[(683,65),(736,60.5),(703.5,-52),(658.5,-43)]):
    g=P_(p)
    if not any(b['g'].intersects(g) for b in blds):blds.append({'g':g,'t':{'building':'industrial'},'i':0})
depo=P_([(575,100),(725,74),(740,56),(704,-68),(655,-48),(582,-38),(560,-36),(486,-28),(496,-14),(560,82)]) # depo avlusu
# Yola taşan binaları asfalttan 70 cm geri kırp, birbirine giren komşuları ayır. Kapı kulübesi, amfi ve kütüphane yerinde kalır; orada yol kısalır.
KAL={'roof'};_yol=unary_union([r['l'].buffer(r['w']/2+.7) for r in chains if r['h']!='track']);kirp=0
for b in blds:
    if b['t']['building'] in KAL or b['i'] in(1421046466,1421046468,339357743) or CAMP.contains(b['g'].centroid):continue
    if b['g'].intersection(_yol).area>.3:
        g=P_(b['g'].difference(_yol).simplify(.5).buffer(-.6,join_style='mitre').buffer(.6,join_style='mitre'));kirp+=1
        if not g.is_empty and g.area>.45*b['g'].area:b['g']=g
        else:print('   kırpılamadı',b['i'],round(b['g'].area),round(g.area))
_t=shapely.STRtree([b['g'] for b in blds])
for i,b in enumerate(blds):
    for j in _t.query(b['g'],predicate='intersects'):
        c=blds[j]
        if j>i and b['t']['building']!='roof' and c['t']['building']!='roof' and .3<b['g'].intersection(c['g']).area<.3*min(b['g'].area,c['g'].area):c['g']=P_(c['g'].difference(b['g'].buffer(.4,join_style='mitre')));kirp+=1
# Coffy: kütüphanenin revakının altında 4,2 x 2,1 m'lik büfe (OSM'deki 100 m²'lik taban gerçekte yok). Modeli blender/coffy.blend, ölçüleri src/world/kiosks.js COFFY
for b in blds:
    if b['t'].get('name')=='Coffy':b['g']=P_([(-90.82,-126.7),(-93.96,-123.91),(-95.35,-125.48),(-92.21,-128.27)])
# F yurdu: OSM'deki en 18,4-19 m, uyduda çatı saçaklarıyla 15 m (yanındaki G de öyle). İki yandan eşit daraltıldı
for b in blds:
    if b['i']==339374538:b['g']=P_([(408.45,-44.77),(419.24,-53.85),(442.47,-25.77),(431.69,-16.69)])
# L biçimli yurtlar: A1-A6 bir kalıp, köşeli B'ler onun uzunu (Street View ve uydu, docs/raporlar/83-a-yurtlari.md ve 84-koseli-b-yurtlari.md). OSM kolları 13-15 m çizmiş, gerçekte 9,7 m; köşe çıkması, uçlardaki merdiven kuleleri ve avlu köşesi de yok.
# no:(dış köşe, uzun kolun yönü (derece), kısa kol solda mı (1) sağda mı (-1), çevresindeki zemin kotu; yamaçtaki B1, B6, B8 ve B9'da köşedeki kot, uzun ve kısa kol boyunca metredeki iniş)
YURTA={339370483:((276,40.2),106,-1,37.1),339370492:((349.6,63.2),106,1,40.7),339372958:((390,78.1),106.7,1,42.9),339372957:((362.2,167.2),-73.9,-1,41.7),339372956:((321,156),-72.8,-1,39.6),339370485:((249.3,133.4),-72.6,1,36.4)}
YURTB={339372968:((205.4,109.5),106,-1,(34.6,-.035,0)),339372969:((246.8,182.5),-163.5,1,(34,0,.025)),339372971:((302.3,199.2),-163.9,1,36.1),339374519:((212.7,233),108.8,1,(33.9,0,-.04)),339374520:((182.8,328.7),-74,-1,(31,0,-.08)),339374536:((375.2,-32.7),-39,-1,39.5),339374535:((376.3,-107.5),140.6,-1,37.5)}
YURTL={**YURTA,**YURTB}
def yurtL(i):
    (x,y),a,g,_=YURTL[i];c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
    return P_([(x+c*u-g*s*v,y+s*u+g*c*v) for u,v in(((-1.25,-1.25),(3.5,-1.25),(4.35,0),(38.1,0),(38.1,4),(41.5,4),(41.5,9.7),(17.2,9.7),(9.7,15.7),(9.7,31.8),(4,31.8),(4,28.3),(0,28.3),(0,4.6),(-1.25,4.2)) if i in YURTA else ((-1.9,-0.2),(2.65,-2.2),(4,0),(41.3,0),(41.3,4),(44.7,4),(44.7,9.7),(17.2,9.7),(9.7,15.7),(9.7,34.5),(4,34.5),(4,31),(0,31),(0,3.6)))])
for b in blds:
    if b['i'] in YURTL:b['g']=yurtL(b['i'])
# Tuğla yurtlar B3 ve B4: iki kanat, köşe holü, kuleler (uydudaki kiremit izi ve Street View, docs/raporlar/85-tugla-yurtlar.md). Kanatları bağlayan geçitlerin altı açık, tabana girmez.
YURTT={339374534:([(259.44,-12.15),(248.91,-15.33),(258.07,-45.68),(258.36,-45.59),(259.05,-47.89),(264.3,-46.31),(262.49,-48.71),(266.8,-52.59),(268.07,-51.18),(269.71,-52.65),(266.03,-56.74),(274.2,-64.1),(302.37,-32.81),(294.2,-25.45),(274.36,-47.48),(268.6,-42.5)],36.5),339374533:([(285.5,17),(313.93,18.94),(319.6,14.6),(325.22,8.83),(300.13,-19.04),(308.3,-26.4),(336.27,4.66),(328.1,12.02),(328.63,12.62),(324.17,16.63),(321.23,13.36),(321.2,19.4),(323.6,20.5),(323.6,31.3),(317.9,31),(317.9,30.2),(284.75,27.97)],((285.5,17),3.9,1,(36.6,.008,.035)))}
for b in blds:
    if b['i'] in YURTT:b['g']=P_(YURTT[b['i']][0])
# D1'in güney yurdu: avluya bakan yüz 1,2 m içeride (OSM saçağı çizmiş), ortasından iki kat yüksek bir geçit avluya çıkar, altı taş (docs/raporlar/86-d1-yurtlari.md)
D1GEC=P_([(255.72,17.47),(251.84,13.3),(261.73,4.08),(265.62,8.25)])
for b in blds:
    if b['i']==339370491:b['g']=P_([(259.08,25.26),(258.2,21.12),(256.91,18.23),(255.12,15.62),(251.97,12.64),(247.97,10.43),(244.87,9.52),(239.85,9.2),(244.75,-7.42),(258.05,-3.66),(256.65,1.11),(259.22,2.81),(261.6,4.77),(263.77,6.96),(265.7,9.36),(267.37,11.95),(268.78,14.69),(275.95,14.59),(274.45,28.13),(259.36,27.18)])
# Lojmanlar (docs/raporlar/87-lojmanlar.md). Dört uzun sıra tek kalıp: 10,3 m'lik yarım birimler, aralarında 4,55 m'lik merdiven çekirdekleri. OSM çizgisi yer yer 4 m yandaydı.
# no:[(balkonlu cephenin başı, yönü (derece), birimlerin boyu, zemin katın kotu)]; aynı sıradaki öbekleri haritada ince bir boyun bağlar, oyunda aradan geçilir (Carpisma)
LOJS={1050637258:[((218.29,-121.08),-73,(10.3,10.3),33.2),((194.45,-43.09),-73,(12.3,20.6,20.6,10.3),34.6)],1050637259:[((222.81,-200.35),107,(12.05,20.6,10.3),29.9),((207.59,-150.57),107,(10.3,10.6),31.7),((198.75,-121.64),107,(10.3,10.3),32.6)],1050637260:[((155.38,-142.79),-72.8,(10.3,20.6,10.3),28.1)],1050637261:[((171.26,-194.97),-72.9,(10.3,20.6,10.3),25.6)]}
def lojS(q):
    (x,y),a,T,_=q;c,s=math.cos(math.radians(a)),math.sin(math.radians(a));A=[];B=[];u=0
    for i,l in enumerate(T):
        A+=([(u,1.25),(u+2.86,1.25),(u+2.86,0)] if i else [(u,0)])+([(u+l-2.86,0),(u+l-2.86,1.25),(u+l,1.25)] if i<len(T)-1 else [(u+l,0)]);B+=[(u,15.2),(u+l,15.2)];u+=l
        if i<len(T)-1:A+=[(u,3.3),(u+4.55,3.3)];B+=[(u,10.4),(u+.78,10.4),(u+.78,13.2),(u+3.77,13.2),(u+3.77,10.4),(u+4.55,10.4)];u+=4.55
    return P_([(x+c*u-s*v,y+s*u+c*v) for u,v in A+B[::-1]])
# dört katlı iki lojman: kuzeyden güneye dört blok, komşu bloklar yarım kat (1,6 m) kaçık
LOJN={549545798:((321.72,-104.54),-106.1,33.9),549545799:((300.42,-174.02),-116,30.9)}
def lojN(q,p=None):
    (x,y),a,_=q;c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
    if p:return P_([(x+c*u-s*v,y+s*u+c*v) for u,v in((p[0],0),(p[1],0),(p[1],11.5),(p[0],11.5))])
    return P_([(x+c*u-s*v,y+s*u+c*v) for u,v in((0,2.2),(1.5,2.2),(1.5,0),(8.4,0),(8.4,2.2),(10,2.2),(10,3.4),(14.5,3.4),(14.5,2.2),(16.2,2.2),(16.2,0),(23.2,0),(23.2,2.2),(26.5,2.2),(26.5,0),(33.15,0),(33.15,2.2),(34.85,2.2),(34.85,3.4),(39.6,3.4),(39.6,2.2),(41.3,2.2),(41.3,0),(48.2,0),(48.2,2.2),(49.4,2.2),(49.4,10.2),(46.7,10.2),(46.7,11.5),(26.3,11.5),(26.3,9),(23.4,9),(23.4,11.5),(2.8,11.5),(2.8,10.2),(0,10.2))])
# Düz çatılı iki blok: B13'ün batısındaki dar kalkan, kuzeyindeki camlı çıkma; H'nin iki yandan simetrik balkon çıkmaları (docs/raporlar/88-duz-bloklar.md)
# Sağlık Merkezi (D2): beş Street View karesinin ortak çözümü (docs/raporlar/90-saglik-merkezi.md). u güney duvarı boyunca doğuya, v kuzeye. Kuzeydeki revak taban dışında kalır
D2X=lambda u,v:(round(333.9+.99756*u-.06976*v,2),round(20.73+.06976*u+.99756*v,2))
SUS=lambda u,v:(round(-42.58+0.96029*u-0.27899*v,2),round(-177.5+0.27899*u+0.96029*v,2)) # SUSAM: u doğuya, v kuzeye, docs/raporlar/91-susam.md
COO=lambda u,v:(round(-284.95+.95917*u-.28284*v,2),round(342.04+.28284*u+.95917*v,2)) # SuCool: u doğuya, v kuzeye, docs/raporlar/91-sucool.md
SUST=(((-7.2,-26.8),(41.5,-26.8),(41.5,-31),(47.2,-31),(49,-22),(49,12),(-7.2,12)),((-14.6,-19.6),(-7,-19.6),(-7,-11),(-14.6,-11)),((-14.8,-1.9),(-7,-1.9),(-7,3.3),(-14.8,3.3)),((44,-37.5),(46.6,-37.5),(46.6,-35),(44,-35))) # sundurmanın altı, FASS'la arası ve doğudaki alan; batı yolundan iki geçit; merdivenin başı (uydu)
REV=lambda u,v:(round(449.36+.95372*u-.30071*v,2),round(98.85+.30071*u+.95372*v,2)) # Rektör Evi: u doğuya, v kuzeye, docs/raporlar/90-rektor-evi.md
REVT=(((1.9,-16.4),(2,-50.5),(9,-51.5),(12.5,-51),(20,-47.5),(27,-46.5),(27.5,-20),(26.5,6),(18.5,7),(18.5,10.5),(2.2,10.5),(2.2,-1)),((-2.9,-15.5),(5.1,-15.5),(5.1,-1),(-2.9,-1)),((-10.8,-10.8),(-2.8,-10.8),(-2.8,-6.8),(-10.8,-6.8)),((-13.9,-15.7),(-10.6,-15.7),(-10.6,-2.8),(-13.9,-2.8)),((-36.5,-16.4),(-29.6,-16.4),(-29.6,-2.6),(-36.5,-2.6))) # avlu, batı kapısının önü, iki merdivenin üst ve alt sahanlığı (uydu)
KRES=(228.9,-154.1) # yayların merkezi; r metre, a derece (doğu 0, saat yönünün tersine), docs/raporlar/90-kres.md
kr=lambda r,a:(round(KRES[0]+r*math.cos(math.radians(a)),2),round(KRES[1]+r*math.sin(math.radians(a)),2))
yay_=lambda r,a,b:[kr(r,a+(b-a)*i/max(1,round(abs(b-a)/5))) for i in range(max(1,round(abs(b-a)/5))+1)]
DUZB={339349396:[COO(*q) for q in((2.39,-4.6),(25.4,-4.6),(25.4,1.11),(25.8,1.11),(25.8,26.93),(2.39,26.93))],840492223:[SUS(*q) for q in((-.66,.09),(-.66,-26.81),(40.02,-26.81),(40.02,-20.02),(36.26,-20.02),(36.26,-7.04),(40.02,-7.04),(40.02,.09))],339374547:[REV(*q) for q in[(2.12,-.91),(2.12,-6.4),(5,-6.4),(5,-10.81),(2.12,-10.81),(2.12,-16.3),(8.35,-16.3),(8.35,-18.3),(11.34,-18.3),(11.34,-16.3),(12.6,-16.3),(12.6,-21.2),(17.4,-21.2),(17.4,-16.3),(17.55,-16.3),(17.55,-.91),(15.5,-.91)]+[(10.5+5.86*math.cos(math.radians(a)),-3.97+5.86*math.sin(math.radians(a))) for a in(45,60,75,90,105,120,135)]+[(5.5,-.91)]],339374549:yay_(35.6,-72,-32.2)+yay_(33.9,-32.2,-22.5)+yay_(34.6,-22.5,16.5)+yay_(26.2,16.5,22.5)+yay_(22.2,22.5,15)+yay_(17.7,15,-72),339374531:[D2X(*q) for q in((0,0),(0,-3.7),(-1.5,-5.3),(5.74,-11.9),(13.98,-2.9),(13.98,0),(30.91,0),(30.91,1.2),(34.9,1.2),(34.9,0),(48.9,0),(48.9,12),(33.04,12),(33.04,13.5),(0,13.5))],
 1481402690:[(228.3,-273.1),(269.4,-273.1),(269.4,-261.2),(259.3,-261.2),(259.3,-260.2),(253.4,-260.2),(253.4,-262.1),(250.6,-262.1),(250.6,-261.2),(228.3,-261.2),(228.3,-263.1),(224.65,-263.1),(224.65,-268.85),(228.3,-268.85)],
 1481402689:[(248.3,-248),(253.4,-248),(253.4,-246.9),(257.9,-246.9),(257.9,-247.2),(262.2,-247.2),(262.2,-248),(266.3,-248),(266.3,-246.9),(269.2,-246.9),(269.2,-248),(273.3,-248),(273.3,-247.2),(277.6,-247.2),(277.6,-246.9),(282.1,-246.9),(282.1,-248),(287.2,-248),(287.2,-243.1),(287.8,-243.1),(287.8,-235.8),(287.2,-235.8),(287.2,-231.5),(282.12,-231.5),(282.12,-232.1),(273.89,-232.1),(273.89,-231.5),(261.61,-231.5),(261.61,-232.1),(253.38,-232.1),(253.38,-231.5),(248.3,-231.5),(248.3,-235.8),(247.7,-235.8),(247.7,-243.1),(248.3,-243.1)]}
for b in blds:
    if b['i'] in DUZB:b['g']=P_(DUZB[b['i']])
for b in blds:
    if b['i'] in LOJS:
        g=[lojS(q) for q in LOJS[b['i']]]
        for p,q in zip(g,g[1:]):
            if p.distance(q)>.3:a,c=shapely.shortest_line(p.centroid,q.centroid).coords;g.append(LineString([a,c]).buffer(.15,cap_style='flat'))
        b['g']=P_(unary_union([k.buffer(.05,join_style='mitre') for k in g]).buffer(-.05,join_style='mitre'))
    if b['i'] in LOJN:b['g']=lojN(LOJN[b['i']])
log('kırpılan bina',kirp)
BU=unary_union([b['g'] for b in blds if b['t']['building']!='roof'])
# ---------------------------------------------------------------- alanlar
def areas(f): return[P_(pts(w)) for w in W.values() if len(pts(w))>3 and f(w.get('tags',{})) and Polygon(pts(w)).buffer(0).intersects(BOX)]
water=[g for g in areas(lambda t:t.get('natural')=='water') if IN.contains(g)]
# gölün kuzeybatı kıyısı: uydu görüntüsünden ölçülen çizgi (SUCool'a OSM'dekinden 9-20 m daha yakın)
SHORE=[(-280.6,293.3),(-267.3,301.3),(-257.9,306.7),(-251.8,313.4),(-248,324),(-246.4,333.4),(-241.9,341.4),(-237.9,349.4),(-236.6,356),(-229.9,362.8),(-219.2,368.1),(-203.2,381.5),(-192.5,392.1),(-181.8,402.8),(-173.8,409.5),(-161.8,414.8),(-150,416.5)]
water=[P_(g.union(P_(SHORE+[(-150,340),(-230,290)]))) if g.area>20000 and g.contains(Point(-200,300)) else g for g in water]
parks=areas(lambda t:t.get('amenity')=='parking');pitch=[g for g in areas(lambda t:t.get('leisure')=='pitch') if IN.contains(g)]
d2ot=next(i for i,g in enumerate(parks) if g.contains(Point(355,5)));parks[d2ot]=P_(parks[d2ot].union(P_([D2X(*q) for q in((14.2,-7),(14.2,-2.3),(28.3,-2.3),(28.3,-.02),(31,-.02),(31,-8.5),(27,-12),(16,-12))])).difference(P_([D2X(*q) for q in((-1.5,-5.3),(5.74,-11.9),(8.5,-14.4),(14.2,-7.6),(14.2,-2.3),(13.98,0))])).simplify(.05)) # otopark Sağlık Merkezi'nin kapısına kadar
WU=unary_union(water).buffer(.6)
apron=[]                                   # benzinlik ve yıkama sahası betonu
opet=P_([(-335,-338),(-300,-331),(-262,-338),(-252,-346),(-262,-368),(-278,-392),(-300,-398),(-312,-388),(-338,-352)])
wash=P_([(-19,-346),(-3,-344),(8,-343),(12,-370),(2,-378),(-12,-374),(-19,-366)])   # oto yıkama avlusu
party=P_([(-34,381),(-12,384.5),(46,396.5),(43,420),(-8,411),(-32,402)])            # Büyük Halısaha otoparkı
# Öğrenci Birliği önü: uydu görüntüsünde çim; kapı önünde küçük taş sahanlık, bankın yanından geçen patika ve çıplak toprak lekeleri
obpark=P_([(159.2,-72.9),(157.7,-67.6),(160.4,-66.9),(161.9,-72.2)])
obdirt=unary_union([LineString([(161.4,-69.4),(164,-66.2),(167,-67.6),(170.9,-69.2),(174.7,-71.5),(181,-74.5),(190.5,-76)]).buffer(.55),affinity.scale(Point(174.2,-59).buffer(1),1.5,2.4),affinity.scale(Point(175.3,-82.8).buffer(1),1.3,2.5),affinity.scale(Point(168.6,-65).buffer(1),3.1,3.4)])
guard=P_([(-372,-197),(-349,-174),(-362,-157),(-385,-180)])                         # Güvenlik Merkezi park alanı
apron=[opet,wash,party,guard]
shopap=P_(q_([(470,250),(570,190),(605,200),(680,150),(725,215),(700,245),(640,275),(600,290),(610,320),(530,325)]))
# ---------------------------------------------------------------- yol yüzeyi poligonları
hard=[r for r in chains if r['h']!='track'];dirt=[r for r in chains if r['h']=='track']
buf=lambda r,e=0:r['l'].buffer(r['w']/2+e,quad_segs=6)
A=unary_union([buf(r) for r in hard]+[p.buffer(.3) for p in parks]+[c for c,_ in ceps]+[depo]+apron).intersection(BOX)
A=A.buffer(2.7,quad_segs=5).buffer(-2.7,quad_segs=5)            # kavşak köşelerinde gerçek dönüş yarıçapı
ADA=LineString([(-369.5,-215.5),(-364.8,-210),(-360.6,-205),(-356,-200),(-351.5,-195),(-347.5,-190.5)]).buffer(1.6,quad_segs=6).union(LineString([(-374.5,-220),(-371,-216)]).buffer(2.2)) # giriş adası: güvenlik kulübesi ve Starbucks terası
A=A.difference(ADA)
A=A.difference(BU.buffer(.25)).difference(WU)
A=unary_union([g for g in getattr(A,'geoms',[A]) if g.area>30]).simplify(.04)
D=unary_union([buf(r) for r in dirt]+[Point(12,155).buffer(8.5),obdirt]).intersection(BOX).difference(A).difference(BU.buffer(.3)).difference(WU).simplify(.06)
CURBH={'unclassified','residential','service','tertiary','primary','living_street','tertiary_link'}
sw=unary_union([buf(r,1.75 if r['camp'] else 2.0) for r in hard if r['h'] in('unclassified','residential','primary','living_street') and not(r['h']=='unclassified' and not r['camp'] and not TOWN.buffer(60).intersects(r['l']))])
S=unary_union([sw,shopap,ADA]+[c.buffer(1.75) for c,y in ceps if y<0]).intersection(BOX).difference(A).difference(D.buffer(.3)).difference(BU.buffer(.02)).difference(WU).simplify(.05)
S=unary_union([g for g in getattr(S,'geoms',[S]) if g.area>3])
# Blender haritasından: akademik binaların çevresinde 4,5 m yürüme yolu, yurtların dibinde 1,8 m kaldırım
AKA={4809141,4809176,4808700,339366985,339355593,339366979,339364950}
YURT={339370483,339370485,339370491,339370492,339372956,339372957,339372958,339372968,339372969,339372971,339374519,339374520,339374529,339374530,339374533,339374534,339374535,339374536,339374537,339374538,549545797,1420944145,1481402690}
_fm=lambda q:P_([(-5.4+.95292*u-.30314*v,2.8+.30314*u+.95292*v) for u,v in q])   # FMAN'ın eksenleri; güney revakının önü doğrudan çim (Street View)
apr=unary_union([b['g'].buffer(4.5,join_style='mitre',mitre_limit=1.5) if b['i'] in AKA else b['g'].buffer(1.8,join_style='mitre',mitre_limit=1.5) if b['i'] in YURT else b['g'].buffer(.01) if b['i'] in(339374531,339374549,339374547,840492223,339349396) else b['g'].buffer(3.2 if b['t']['building'] in('university',) or b['t'].get('name') in('SUSAM 2','D2','D1A') else 1.3) for b in blds if CAMP.contains(b['g'].centroid)])
apr=apr.difference(_fm([(5,-7),(74.5,-7),(74.5,-.05),(5,-.05)]))
TARH=[P_([(-343.9,179.5),(-316.4,188),(-312,173),(-339,164.4)]),P_([(-302.8,191.7),(-275,200.6),(-270.9,185.4),(-297.9,177.2)])] # iki salonun arasındaki çitli çim tarhlar (uydu)
plaza=[obpark,P_([(20.6,-151.2),(27.3,-149.4),(23.2,-134.6),(16.5,-136.4)]),P_([(146,-24),(151,-14),(147,3),(152,6),(166,6),(172,-12),(168,-30),(153,-33)]),P_([(29,-156),(46,-150),(41,-131),(24,-137)]),Point(92,231).buffer(4.2),P_([(-134,-96),(-108,-94),(-108,-113),(-128,-114)]),P_([(-84.2,-108.3),(-93.1,-121.7),(-85.3,-131.7),(-80.3,-142.8),(-71.4,-140.6),(-80.3,-107.2)]),Point(241,27).buffer(24),Point(121.8,-5.7).buffer(34),LineString([(88,19),(131,22),(224,25)]).buffer(4.6),P_([(99,-29),(116,-37),(112,-47),(104,-46),(92,-37)]),P_([(-352,194),(-349,197),(-280,219),(-268,205),(-262,172),(-250,165),(-262,112),(-300,95),(-330,150),(-342,162),(-346,178)]).difference(unary_union(TARH)),P_([(-385,-222),(-362,-203),(-350,-215),(-372,-236)]),P_([(8,-318),(36,-311),(34,-296),(6,-303)]),LineString([(-36,555),(-46,566),(-56,572)]).buffer(1.1),P_([(-189.6,37.0),(-191.1,43.9),(-192.4,51.8),(-195.5,64.5),(-168.6,72.3),(-166.9,59.2),(-166.8,51.0),(-165.1,44.1)]),P_([D2X(*q) for q in((-4.4,-1.2),(0,-1.2),(0,13.5),(33.04,13.5),(33.04,12),(49.6,12),(49.6,17),(-4.4,17))]),P_([(242.4,-136.7),(256.5,-135),(260.2,-135.6),(260.2,-143.4),(253.6,-144.2),(243.5,-144.7)]),P_([(229.3,-165.5),(232.5,-166.6),(234.6,-171.5),(236.2,-177.6),(232.6,-178.6),(231.2,-173.6),(228.4,-170)])]+[P_([REV(*q) for q in Q]) for Q in(REVT)]+[P_([SUS(*q) for q in Q]) for Q in SUST] # son ikisi kreşin kuzey ve batı kapısının önü; ondan sonraki Rektörlük'ün kuzey avlusu, sonuncusu Sağlık Merkezi'nin revağı ve batısındaki meydan
CIMDIP=unary_union([P_([D2X(*q) for q in((-4.4,14.4),(-4.4,-4),(-8.75,-4),(-8.75,14.4))]),P_([SUS(*q) for q in((50,-1),(63,-1),(63,6.4),(50,6.4))])]+[P_(q) for q in([(-192.7,-0.4),(-191.0,-6.1),(-135.0,10.2),(-136.6,15.9)],[(-204.5,19.2),(-207.8,30.5),(-208.9,36.6),(-190.7,41.9),(-189.6,37.0),(-187.5,35.6),(-204.4,30.6)],[(-169.9,40.7),(-170.4,44.2),(-165.5,46.4),(-166.3,50.0),(-146.2,55.9),(-143.5,46.8),(-148.3,45.4),(-149.7,46.6)],[(-102.6,-2.5),(-101.0,-8.2),(-32.7,11.1),(-34.3,16.8)])]) # Rektörlük'ün dibinde taş değil çim olan yerler: revağın önü, batı merdiveninin yanı, kuzey duvarının dibi ve otopark yamacı; sonuncusu Diller Okulu'nun güneyi (Street View); en baştakiler Sağlık Merkezi ile yurdun arası ve FASS'ın güneydoğusundaki yamaç
P=unary_union([LineString(f['p']).buffer(f['w']/2,quad_segs=4) for f in foot]+[apr.difference(CIMDIP)]+plaza).intersection(BOX).difference(A).difference(S).difference(BU).difference(WU).difference(D).buffer(-.05).buffer(.05).simplify(.05)
P=unary_union([g for g in getattr(P,'geoms',[P]) if g.area>2])
# Katman düzeni (alttan üste): çim, toprak, taş, kaldırım, asfalt. Kampüste iki sert yüzey ya da duvar arasında 1,6 m'den dar çim şeridi ve 30 m²'den küçük çim adası bırakma; sivri uçları törpüle.
geo=lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon']
_dis=unary_union([A,S,BU,WU,D]);_sert=unary_union([A,S,P,BU]);kal=_sert.buffer(.8,quad_segs=4).buffer(-.82,quad_segs=4).difference(_dis).intersection(CAMP)
_n=P.area;P=unary_union([P]+[g for g in geo(kal) if g.area>.05]);_bos=CAMP.difference(unary_union([_dis,P]))
P=unary_union([P]+[g for g in geo(_bos) if g.area<30 and g.distance(P)<.1]).difference(_dis)
P=P.buffer(.02).buffer(-.32,quad_segs=4).buffer(.3,quad_segs=4).difference(_dis).simplify(.03);P=unary_union([g for g in geo(P) if g.area>2]);log('doldurulan çim kıymığı %.0f m²'%(P.area-_n))
# asfalt ile kaldırım/taş arasında kalan 80 cm'den dar aralık en yakın kaplamaya katılır, yoksa bordürün yanında çim çizgisi çıkar
_h=unary_union([A,S,P]);_ar=[g for g in geo(_h.buffer(.4,quad_segs=4).buffer(-.42,quad_segs=4).difference(unary_union([_h,BU,WU,D])).intersection(CAMP)) if g.area>.02]
S=unary_union([S]+[g.buffer(.03).difference(A) for g in _ar if g.distance(S)<=g.distance(P)]);P=unary_union([P]+[g.buffer(.03).difference(A) for g in _ar if g.distance(S)>g.distance(P)]).difference(S);S=unary_union([g for g in geo(S) if g.area>.5]);P=unary_union([g for g in geo(P) if g.area>.5]);log('kapatılan aralık %.0f m²'%sum(g.area for g in _ar))
# revak altı ve FASSHANE'nin açık bölümü: akademik binaların dış çizgisinin 4,2 m içi de taş, sütunların arkasından yürünüyor
KREV=P_([(-85.4,-134.7),(-88.6,-130),(-91.6,-126.4),(-96.2,-122.8),(-96.3,-123.1),(-91.6,-138.4),(-90.3,-138)]) # kütüphanenin revakı daha derin (blender/bilgi-merkezi.blend)
UMB=lambda t,v:(74.69+.3317*t+.9434*v,56.73-.9434*t+.3317*v) # Üniversite Merkezi'nin batı yüzü: t kuzey köşesinden güneye, v içeri
UMREV=P_([UMB(*q) for q in((0,0),(23.5,0),(23.5,-7),(36.4,-7),(38,0),(37.8,9.5),(.9,9.5))]) # batısındaki sütunlu geçit ve Susimit ile taş duvarın dibi (blender/universite-merkezi-2.blend)
_rv=unary_union([b['g'].intersection(b['g'].boundary.buffer(4.2)) for b in blds if b['i'] in AKA]+[b['g'] for b in blds if b['t'].get('name')=='FASSHANE']+[KREV,D1GEC,UMREV]).difference(unary_union([A,S,WU]));P=unary_union([P,_rv.buffer(.03).difference(unary_union([A,S]))]);P=unary_union([g for g in geo(P) if g.area>.5])
log('asfalt %.0f m², kaldırım %.0f m², taş %.0f m², toprak %.0f m²'%(A.area,S.area,P.area,D.area))
# ---------------------------------------------------------------- yol kotları: kavşaklarda ortak, boyunca yumuşak
key={};PX=[];rows=[];cols=[];vals=[];rhs=[];nr=0
def node(p):
    k=(round(p[0]*2),round(p[1]*2))
    if k not in key:key[k]=len(PX);PX.append(p)
    return key[k]
for r in chains:
    q=resample(r['p'],4);r['q']=q;r['k']=[node(p) for p in q]
# yolun ortasına bağlanan yan yolları en yakın noktaya sabitle
PXa=np.array(PX);tree=cKDTree(PXa);Z=dem(PXa[:,0],PXa[:,1]);n=len(PXa)
def row(ix,vx,b):
    global nr
    for i,v in zip(ix,vx):rows.append(nr);cols.append(i);vals.append(v)
    rhs.append(b);nr+=1
for i in range(n):row([i],[.10],.10*Z[i])
GOB=(-188.77,87.33,8.4) # göbek: ortası ve kotu. Adası, halka yolu ve kaldırımı düz (Street View); bağlanan yollar 31 m'den sonra kendi eğimine geçer
for i in np.flatnonzero(np.hypot(PXa[:,0]-GOB[0],PXa[:,1]-GOB[1])<31):row([i],[40],40*GOB[2])
# göbeğin doğusundaki çatal: yan yol, asfaltı ana yoldan ayrılana kadar onun kotunda kalır (yoksa ana yolun yarısı göle doğru yatar)
_a=next(r for r in chains if r['w']>9 and LineString(r['p']).distance(Point(-134.3,104.6))<.5);_l=LineString(_a['q'][:40] if math.dist(_a['q'][0],GOB[:2])<40 else _a['q'][-40:]);_k=_a['k'][:40] if math.dist(_a['q'][0],GOB[:2])<40 else _a['k'][-40:];_s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(_l.coords),axis=0).T))]
for r in chains:
    if r is _a:continue
    for i,q in zip(r['k'],r['q']):
        if -152<q[0]<-112 and 92<q[1]<126 and i not in _k and _l.distance(Point(*q))<(r['w']+_a['w'])/2+1:v=_l.project(Point(*q));j=min(int(np.searchsorted(_s,v,'right'))-1,len(_k)-2);t=(v-_s[j])/(_s[j+1]-_s[j]);row([i,_k[j],_k[j+1]],[20,-20*(1-t),-20*t],0)
for r in chains:
    k=r['k'];sm=3.2 if r['h']!='track' else 1.2
    for a,b,c in zip(k,k[1:],k[2:]):row([a,b,c],[sm,-2*sm,sm],0)
for i,j in tree.query_pairs(3.4):row([i,j],[1.5,-1.5],0)
M=sparse.csr_matrix((vals,(rows,cols)),(nr,n));HZ=spsolve((M.T@M).tocsc(),M.T@np.array(rhs))
gr=[];[gr.extend(np.abs(np.diff(HZ[r['k']]))/4) for r in chains if r['h'] not in('track',)]
log('yol kotu: arazi farkı ort %.2f m, en dik %%%.1f'%(np.abs(HZ-Z).mean(),100*max(gr)))
# ---------------------------------------------------------------- yükseklik alanı
gx,gy=np.meshgrid(X0+np.arange(NX)*CELL,Y0+np.arange(NY)*CELL);H=dem(gx.ravel(),gy.ravel()).reshape(NY,NX)
QP=[];QH=[];QW=[]
for r in chains:
    q=resample(r['p'],1.5);s=np.linspace(0,1,len(q));QP.append(q);QH.append(np.interp(s,np.linspace(0,1,len(r['k'])),HZ[r['k']]));QW.append(np.full(len(q),r['w']/2))
QP=np.concatenate(QP);QH=np.concatenate(QH);QW=np.concatenate(QW);qt=cKDTree(QP)
G=np.c_[gx.ravel(),gy.ravel()];K=48;dd,ii=qt.query(G,k=K,distance_upper_bound=26,workers=-1);ok=dd[:,0]<26
dd=dd[ok];ii=np.minimum(ii[ok],len(QP)-1);u=(dd/(QW[ii]*.62+.6))**2;u=np.where(np.isfinite(dd),u,1e9);w=np.exp(-(u-u.min(1,keepdims=True)));RH=(w*QH[ii]).sum(1)/w.sum(1)
e=(dd-QW[ii]).min(1);t=np.clip((e-3.2)/18,0,1);t=t*t*(3-2*t);h=H.ravel();h[ok]=RH*(1-t)+h[ok]*t;H=h.reshape(NY,NX)
def raster(geoms,s,fill=1,holes=True):       # s: metre başına piksel
    im=Image.new('L',(int(GX*s),int(GY*s)),0);g=ImageDraw.Draw(im);f=lambda c:[((x-X0)*s-.5,(Y0+GY-y)*s-.5) for x,y in c]
    for ge in geoms:
        for p in(getattr(ge,'geoms',[ge])):
            if p.geom_type!='Polygon' or p.is_empty:continue
            g.polygon(f(p.exterior.coords),fill=fill)
            for i in p.interiors:g.polygon(f(i.coords),fill=0)
    return im
def rasterD(ge,s):
    """Çokgenin içi (satır 0 = kuzey). PIL kesirli köşeleri aşağı yuvarlar ve kenarı taşırır: -.5 kaydırınca sonuç yarım piksel kuzeybatıya kayıyordu.
    Dört kat sık çizip hücrenin en az yarısı doluysa dolu saymak kaymayı sıfıra indirir (aşağıdaki 'raster payı' satırı ölçer)."""
    K=4;a=np.zeros((int(GY*s),int(GX*s)),bool)
    for p in getattr(ge,'geoms',[ge]):
        if p.geom_type!='Polygon' or p.is_empty:continue
        x0,y0,x1,y1=p.bounds;i0,i1=max(0,int((x0-X0)*s)-1),min(a.shape[1],int((x1-X0)*s)+2);j0,j1=max(0,int((Y0+GY-y1)*s)-1),min(a.shape[0],int((Y0+GY-y0)*s)+2)
        if i1<=i0 or j1<=j0:continue
        im=Image.new('1',((i1-i0)*K,(j1-j0)*K),0);g=ImageDraw.Draw(im);f=lambda c:[(((x-X0)*s-i0)*K,((Y0+GY-y)*s-j0)*K) for x,y in c];g.polygon(f(p.exterior.coords),fill=1)
        for q in p.interiors:g.polygon(f(q.coords),fill=0)
        m=np.array(im);a[j0:j1,i0:i1]|=sum(m[u::K,v::K].astype(np.uint8) for u in range(K) for v in range(K))>=K*K//2
    return a                                   # satır 0 = kuzey = en küçük z
# göller: kıyı ve taban
lakes=[];Hz=H[::-1]                            # Hz[j]: z = -(Y0+GY)+j*CELL
wz=-(Y0+GY)
for g in water:
    c=np.array(g.exterior.coords);hs=np.sort(dem(c[:,0],c[:,1]));ly=float(hs[int(len(hs)*.2)])-.35;lakes.append({'p':[[round(a,2),round(b,2)] for a,b in c[:-1]],'y':round(ly,2),'big':g.area>4000,'nat':bool(g.distance(Point(-97,581))<5 or g.distance(Point(-121,-104))<4)})
    x0,y0,x1,y1=g.bounds;i0,i1=int((x0-16-X0)/CELL),int((x1+16-X0)/CELL)+1;j0,j1=int((y0-16-Y0)/CELL),int((y1+16-Y0)/CELL)+1
    sx,sy=gx[j0:j1,i0:i1],gy[j0:j1,i0:i1];pp=shapely.points(sx,sy);ins=shapely.contains(g,pp);ds=shapely.distance(g.exterior,pp);R_=14 if g.area>4000 else 4;dp=2.2 if g.area>4000 else .7
    s1=np.clip(ds/(9 if g.area>4000 else 1.5),0,1);s1=s1*s1*(3-2*s1);s2=np.clip(ds/R_,0,1);s2=s2*s2*(3-2*s2);cur=H[j0:j1,i0:i1]
    near=np.zeros_like(cur);
    H[j0:j1,i0:i1]=np.where(ins,ly-.1-(dp-.1)*s1,np.where(ds<R_,(ly+.15)*(1-s2)+cur*s2,cur))
# park ve saha zeminlerini düzelt
flat=np.zeros((NY,NX),bool)
for g in pitch+[p for p in parks if p.area>250]+apron:
    x0,y0,x1,y1=g.bounds;b=g.buffer(3);i0,i1=max(0,int((x0-6-X0)/CELL)),int((x1+6-X0)/CELL)+2;j0,j1=max(0,int((y0-6-Y0)/CELL)),int((y1+6-Y0)/CELL)+2
    sx,sy=gx[j0:j1,i0:i1],gy[j0:j1,i0:i1]
    if not sx.size:continue
    ins=shapely.contains(b,shapely.points(sx,sy))
    if ins.sum()<6:continue
    X=np.c_[sx[ins],sy[ins],np.ones(ins.sum())];co=np.linalg.lstsq(X,H[j0:j1,i0:i1][ins],rcond=None)[0];pl=co[0]*sx+co[1]*sy+co[2]
    if g in pitch and g.area<5000:pl=pl*0+pl[ins].mean() if abs(co[:2]).max()<.12 else pl
    ds=shapely.distance(b.exterior,shapely.points(sx,sy));m=np.where(ins,np.clip(ds/4+.3,0,1),np.clip(.3-ds/8,0,1))
    rd=np.zeros((NY*NX),bool);rd[np.flatnonzero(ok)]=e<1.2;rd=rd.reshape(NY,NX)[j0:j1,i0:i1]
    if g not in pitch:m=np.where(rd,m*.0,m)
    H[j0:j1,i0:i1]=H[j0:j1,i0:i1]*(1-m)+pl*m
AMP=next(b['g'] for b in blds if 'Amfitiyatrosu' in b['t'].get('name',''))
def berm(line,hgt,wid):
    global H
    L=LineString(line);x0,y0,x1,y1=L.buffer(wid*2.2).bounds;i0,i1=int((x0-X0)/CELL),int((x1-X0)/CELL)+2;j0,j1=int((y0-Y0)/CELL),int((y1-Y0)/CELL)+2
    pp=shapely.points(gx[j0:j1,i0:i1],gy[j0:j1,i0:i1]);b=hgt*np.exp(-(shapely.distance(L,pp)/wid)**2)
    sm=lambda a,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((a-lo)/(hi-lo),0,1))
    HW=unary_union([buf(r) for r in hard]);b*=sm(shapely.distance(HW,pp),2.2,11)*sm(shapely.distance(AMP,pp),.3,4.5)*(.25+.75*sm(shapely.distance(LineString(AB),pp),3,13)) # AmfiBank yolu tepeyi yararak çıkar
    H[j0:j1,i0:i1]+=b
berm([(-34,186),(-14,172),(4,160),(18,146),(36,134),(56,128),(76,130)],4.2,11)
berm([(116,172),(116,196),(106,218),(94,234),(78,246),(60,252)],3.4,10)
berm([(-6,232),(14,240),(40,246),(60,252)],2.4,10)
def bowl(): # amfi çanağı: oturma sıralarının altında kalan zemin sıralarla birlikte yükselir
    A_,B_,D_=(56.9,140.5),(102.1,183.4),(82.9,227.);M=np.array([[2*(q[0]-A_[0]),2*(q[1]-A_[1])] for q in(B_,D_)]);cx,cy=np.linalg.solve(M,[q[0]**2-A_[0]**2+q[1]**2-A_[1]**2 for q in(B_,D_)]);R=np.hypot(A_[0]-cx,A_[1]-cy)
    r=np.hypot(gx-cx,gy-cy);a0=np.arctan2(150-cy,24-cx);a1=np.arctan2(222-cy,76-cx);am=(a0+a1)/2;da=np.abs((np.arctan2(gy-cy,gx-cx)-am+np.pi)%(2*np.pi)-np.pi);hw=(a1-a0)/2
    I=lambda x,y:float(H[int(round((y-Y0)/CELL)),int(round((x-X0)/CELL))]);y0=I(cx,cy);yR=max(I(cx+np.cos(am+k*hw)*(R-1),cy+np.sin(am+k*hw)*(R-1)) for k in(-.6,0,.6))
    t=np.clip((r-15)/(R-17),0,1);pr=y0-.05+t*max(yR-y0,.4)-.35*t;side=np.clip((da-hw)*np.maximum(r,1)/7,0,1);sd=side*side*(3-2*side)*np.clip((r-15.5)/13,0,1)
    k=np.clip((R+.5-r)/3,0,1)*(1-sd);k=np.where(gx<-60,0,k);pr=np.where(r<16,y0-.05,pr)
    log('amfi merkez %.1f,%.1f R %.1f  %.2f → %.2f'%(cx,cy,R,y0,yR));H[:]=H*(1-k)+np.where(r<16,pr,np.minimum(H,pr))*k
    q=np.clip((r-16)/22,0,1);H[:]=H+np.maximum(0,y0-.05-H)*(1-q*q*(3-2*q))*(r<38) # sahne arkası yumuşak şev
bowl()
roadm=np.zeros(NY*NX,bool);roadm[np.flatnonzero(ok)]=e<1.0;roadm=roadm.reshape(NY,NX);pk=np.zeros((NY,NX),bool)
pm=rasterD(unary_union(parks+apron).buffer(3),1/CELL)[::-1];pk[:pm.shape[0],:pm.shape[1]]=pm
for _ in range(10):Hs=gaussian_filter(H,1);H=np.where(pk&~roadm,Hs,H)
log('yükseklik %.1f..%.1f'%(H.min(),H.max()))
def yayaKot():
    """Yaya yolları yana yatmasın: Blender haritasındaki yol boyu kotlar (map rnd/kot_aktar.py) araziye işlenir, kaplama en yakın yolun kotunu alır.
    Araba yolunun kendisi değişmez; amfi ayrı kurulur. Merdivenin altında arazi 12 cm aşağıda, basamakları oyun çizer (STAIR)."""
    global H;q=[];z=[];w=[];st=[];OP=unary_union([p for p in parks if CAMP.contains(p.centroid)]).buffer(.5);shapely.prepare(OP)
    for t,g,p in json.load(open('data/raw/yaya-kot.json')):
        p=np.array(p,float)/[10,10,100];L=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]
        if L[-1]<.3 or t==1:continue              # kaldırım oyunda zaten yola bağlı; Blender'daki çizgisi halka yolda 3-4 m yanda, göl kıyısında tümsek yapıyordu
        s=np.linspace(0,L[-1],max(2,int(L[-1]/.8)+1));dz=.12 if t==2 and abs(p[-1,2]-p[0,2])>.45 else 0
        c_=np.c_[np.interp(s,L,p[:,0]),np.interp(s,L,p[:,1])];m_=~shapely.contains_xy(OP,c_[:,0],c_[:,1])
        q.append(c_[m_]);z.append((np.interp(s,L,p[:,2])-dz)[m_]);w.append(np.full(m_.sum(),max(g,2)/2))
        if t==2 and dz:st.append({'w':g,'p':[[round(float(v),2) for v in k] for k in p]})
    q=np.concatenate(q);z=np.concatenate(z);w=np.concatenate(w);dd,ii=cKDTree(q).query(G,k=32,distance_upper_bound=9,workers=-1);k=dd[:,0]<9;dd=dd[k];ii=np.minimum(ii[k],len(q)-1)
    u=(dd/(w[ii]*.62+.6))**2;u=np.where(np.isfinite(u),u,1e9);a=np.exp(-(u-u.min(1,keepdims=True)));T=(a*z[ii]).sum(1)/a.sum(1);e_=(dd-w[ii]).min(1)
    # büyük çimin üst ucundaki dik set (Blender: prepare.py set_yap): yükseklik verisi bunu 60 m'ye yayıp yumuşatmış, Street View'da 20'den çok basamak var
    sx,sy=G[:,0]-59.13,G[:,1]+30.34;s_=sx*.9576+sy*.2882;t_=-sx*.2882+sy*.9576;f_=np.where(s_>0,1-s_/30,1+s_/60).clip(0,1);w_=np.where(t_<0,(32+t_)/24,(44-t_)/32).clip(0,1)
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;H=H-(3*f_*w_*w_*(3-2*w_)*np.clip((ym-1.2)/6,0,1)).reshape(NY,NX)
    t=np.clip((e_-1.7)/5,0,1);t=1-t*t*(3-2*t);pp=shapely.points(G[k]);t*=np.clip((np.hypot(G[k][:,0]-54.4,G[k][:,1]-188.4)-57)/6,0,1);t*=np.clip(shapely.distance(WU,pp)/2.5,0,1)
    yol=np.full(NY*NX,99.);yol[np.flatnonzero(ok)]=e;t*=np.clip((yol[k]-1.2)/1.6,0,1);h=H.ravel().copy();d_=T-h[k];d_=np.where(np.abs(d_)>4.5,0,d_)
    h[k]+=d_*t;H=h.reshape(NY,NX);log('yaya kotu: %d hücre, değişim ort %.2f m, en çok %.2f m, merdiven %d'%(k.sum(),np.abs(d_*t).mean(),np.abs(d_*t).max(),len(st)));return st
def otoparkKot():
    """Kampüs otoparkı tek, pürüzsüz bir yüzeydir: içinden geçen yolun, yaya yolunun ve set kenarının dalgası düzlenir.
    Hedef, otoparkın kendi kotlarına oturan ikinci derece yüzey; dışarıda 7 m içinde araziye karışır."""
    ms=shapely.STRtree([LineString([k[:2] for k in s['p']]) for s in STAIR])
    for p in parks:
        if not CAMP.contains(p.centroid) or p.area<200:continue
        b=p.buffer(1.5);x0,y0,x1,y1=b.bounds;i0,i1=int((x0-9-X0)/CELL),int((x1+9-X0)/CELL)+2;j0,j1=int((y0-9-Y0)/CELL),int((y1+9-Y0)/CELL)+2
        sx,sy=gx[j0:j1,i0:i1],gy[j0:j1,i0:i1];pp=shapely.points(sx,sy);d=shapely.distance(b,pp);ic=d<=0;h=H[j0:j1,i0:i1];cx,cy=p.centroid.coords[0];u,v=(sx-cx)/30,(sy-cy)/30
        A_=np.stack([np.ones_like(u),u,v,u*u,u*v,v*v],-1);wt=np.ones(ic.sum());co=None
        for _ in range(4):                    # aykırı kenar hücreleri (set dibi) yüzeyi çekmesin
            co=np.linalg.lstsq(A_[ic]*wt[:,None],h[ic]*wt,rcond=None)[0];wt=1/np.sqrt(1+((h[ic]-A_[ic]@co)/.12)**2)
        t=np.clip(d/7,0,1);t=1-t*t*(3-2*t);sd=np.full(d.shape,99.)
        for g in ms.query(b.buffer(12)):sd=np.minimum(sd,shapely.distance(ms.geometries[g],pp))
        t=np.where(ic,1,t*np.clip((sd-1.6)/3,0,1)*np.clip(shapely.distance(WU,pp)/3,0,1)*np.clip(shapely.distance(AMP,pp)/4,0,1));f=(A_@co-h)*t;H[j0:j1,i0:i1]=h+f
        gr=np.hypot(*np.gradient(H[j0:j1,i0:i1],CELL))[ic];log('otopark %d,%d: en çok %.2f m, eğim ort %%%.1f en dik %%%.1f'%(cx,cy,np.abs(f).max(),gr.mean()*100,gr.max()*100))
def fmanKot():
    """FMAN'ın kapı önleri bina planındaki kotta düz: batı revakı 22,0, doğu girişi ve güneydoğudaki iniş merdiveninin başı 26,2.
    Yükseklik verisi 25 m aralıklı olduğundan buradaki setleri yumuşatmış. Bina altı ve avlu burada kazılmaz: o zemini oyun kendi örer (src/world/ic/fman.js)."""
    o=np.array([-5.4,2.8]);us=np.array([70.1,22.3]);us/=np.hypot(*us);u=(gx-o[0])*us[0]+(gy-o[1])*us[1];v=-(gx-o[0])*us[1]+(gy-o[1])*us[0]
    # güney: revakın önü çimin ortasına kadar düz, doğu ucunda dik çim yamaçla Üniversite Merkezi önüne çıkar (Street View)
    d=np.hypot(np.maximum((-9-u)/9,0)+np.maximum((u-57)/17,0),np.maximum((-24-v)/22,0)+np.maximum((v-3)/5,0));t=np.clip(1-d,0,1);t=t*t*(3-2*t);f=(21.96-H)*t;log('FMAN çimi: en çok %.2f m'%np.abs(f).max());H[:]+=f
    for u0,v0,u1,v1,k,w in((-5,-3,2,76,21.96,13),(-3,-4,7,2,21.96,9),(69,-3,79,11,26.17,11),(70,54,82,63.5,26.17,10)):
        d=np.hypot(np.maximum(np.maximum(u0-u,u-u1),0),np.maximum(np.maximum(v0-v,v-v1),0));t=np.clip(1-d/w,0,1);t=t*t*(3-2*t);f=(k-H)*t
        log('FMAN önü %.1f: en çok %.2f m'%(k,np.abs(f).max()));H[:]+=f
def umKot():
    """Üniversite Merkezi'nin iki binası arasındaki dış merdiven ve üst meydan (Street View, docs/raporlar/71-universite-merkezi.md).
    Yükseklik verisi burayı düz yokuş yapmıştı: gerçekte batı meydanından 26 basamakla çıkılır, üst meydan doğudaki kotla aynı düzlüktür.
    u ikinci binanın güney duvarı boyunca (doğuya), v ona dik (kuzeye); başlangıç o duvarın güneybatı köşesi."""
    global H,STAIR;o=np.array([86.32,23.65]);d_=np.array([45.03,2.93]);d_/=np.hypot(*d_);UST,ALT=32.35,28.2
    u=(gx-o[0])*d_[0]+(gy-o[1])*d_[1];v=-(gx-o[0])*d_[1]+(gy-o[1])*d_[0];sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
    U0,U1,U2,U3=14.3,21.6,22.8,25;Z1=ALT+(UST-ALT)*20/26 # alt kol 20, üst kol 6 basamak, arada sahanlık
    # batı meydanı: x 84'teki yolun kotundan merdivenin dibine (28,2) ve kubbeli bölümün batı duvarına tek düz yüzey iner. Güneyde duvar boyunca ana girişin kotuna çıkar
    yol=np.array([np.interp(84,gx[j],H[j]) for j in range(NY)])[:,None];wx=np.where(gy>9.5,101.3,101.9-(9.8-gy)*.514);wz=np.interp(gy,[-7,-3,8,11],[29.08,28.94,28.3,ALT])
    bk=sm((gx-82)/2)*sm((wx+5-gx)/3)*sm((gy+11)/5)*sm((30-gy)/4);H=H+(yol+(wz-yol)*np.clip((gx-84)/(wx-84),0,1)-H)*np.where(u<U0+.2,bk,0)
    # merdivenin altı basamakların altında kalır, dibinde bir hücre boyunca düz durur: ızgara 2 m'lik, yoksa yokuş meydana taşar
    z=np.interp(u,[U0+1.6,U1,U2,U3],[ALT,Z1-.12,Z1-.12,UST-.12]);z=np.where(u>U3+.6,UST,z)
    k=np.where(u<U0+.2,0,1)*sm((v+17+6*(u>U3))/5)*sm((9-v)/6)*sm((74-u)/14)
    # doğuda tenteli kapının önü meydanla aynı düzlükte; Starbucks kapısının önü (x 147) kendi kotunda kalır
    k*=1-sm((u-46)/8)*sm((-17-v)/7);k=np.maximum(k,sm(1-shapely.distance(Polygon([(126,14),(126,4),(136,3),(138,-3),(143.6,-2.5),(144.4,3),(146,6),(146,14)]),shapely.points(gx,gy))/4.5))
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;k*=np.clip((ym.reshape(NY,NX)-1.2)/5,0,1);f=(z-H)*k;H=H+f
    log('Üniversite Merkezi üst meydanı: %d hücre, en çok %.2f m'%((np.abs(f)>.05).sum(),np.abs(f).max()))
    P2=lambda a,b,h:[round(float(o[0]+d_[0]*a-d_[1]*b),2),round(float(o[1]+d_[1]*a+d_[0]*b),2),round(h,2)]
    STAIR=[s for s in STAIR if not(94<s['p'][0][0]<108 and 9<s['p'][0][1]<17)] # yokuşun eski üç basamağı
    # güney kenarı (g) kubbeli bölümün eğik duvarını izler: parça parça daralır, yoksa basamaklar içerideki koridora taşar.
    # Sondaki parça (d 2) basamak değil: 2 m'lik arazi ızgarasının yuvarladığı ağzı meydanın kendi taşıyla örter (src/world/ground.js duzTas)
    UA=U0+(U1-U0)*.6;ZA=ALT+(Z1-ALT)*.6
    for a,b,za,zb,g in((U0,UA,ALT,ZA,-14.5),(UA,U1,ZA,Z1,-13.6),(U1,U2,Z1,Z1,-13.35),(U2,U3,Z1,UST,-12.85),(U3,U3+2.8,UST,UST,-12.3)):
        m=(g-.2)/2;STAIR.append({'w':round(-.2-g,2),**({'d':2 if a==U3 else 1} if za==zb else {}),'p':[P2(a,m,za),P2(b,m,zb)]})
def zemOrt(bolge,koru,izler):
    """Zemini ölçülen çizgilere oturtur: izler [(x0,y0,z0,x1,y1,z1)] boyunca kot verilir, arası gergin bir örtü gibi dolar.
    Bölgenin dışı ve `koru` (yol, otopark, komşu bina) olduğu yerde kalır; değişim kenarda eğimiyle birlikte sıfıra iner."""
    x0,y0,x1,y1=bolge.bounds;i0,i1=int((x0-X0)/CELL)-2,int((x1-X0)/CELL)+4;j0,j1=int((y0-Y0)/CELL)-2,int((y1-Y0)/CELL)+4;pp=shapely.points(gx[j0:j1,i0:i1],gy[j0:j1,i0:i1])
    oy=shapely.contains(bolge,pp)&(shapely.distance(koru,pp)>.2);oy[:2]=oy[-2:]=False;oy[:,:2]=oy[:,-2:]=False;ny,nx=oy.shape;no=np.full(oy.shape,-1);no[oy]=np.arange(oy.sum());R=[[],[],[]];b=[];n=0
    def satir(k,w,d):
        nonlocal n
        for (j,i),a in k:
            if no[j,i]>=0:R[0].append(n);R[1].append(no[j,i]);R[2].append(a*w)
        b.append(d*w);n+=1
    for j in range(1,ny-1):
        for i in range(1,nx-1):
            if not oy[j-1:j+2,i-1:i+2].any():continue
            satir([((j,i),-4),((j+1,i),1),((j-1,i),1),((j,i+1),1),((j,i-1),1)],1,0);satir([((j,i),-1),((j,i+1),1)],.35,0);satir([((j,i),-1),((j+1,i),1)],.35,0)
    h=H[j0:j1,i0:i1]
    for a,c,za,d,f,zb in izler:
        for t in np.linspace(0,1,max(2,int(math.hypot(d-a,f-c))+1)):
            u=(a+(d-a)*t-X0)/CELL-i0;v=(c+(f-c)*t-Y0)/CELL-j0;i,j=int(u),int(v);u-=i;v-=j;k=[((j,i),(1-u)*(1-v)),((j,i+1),u*(1-v)),((j+1,i),(1-u)*v),((j+1,i+1),u*v)];satir(k,9,za+(zb-za)*t-sum(h[q]*w for q,w in k))
    A_=sparse.csr_matrix((R[2],(R[0],R[1])),shape=(n,int(oy.sum())));f=np.zeros(oy.shape);f[oy]=spsolve((A_.T@A_).tocsc(),A_.T@np.array(b));h+=f;return f
def yurtKot():
    """B2, B12 ve B5'in çevresi (Street View, docs/raporlar/76-duz-yurtlar.md). Yükseklik verisi 25 m aralıklı olduğundan burayı düz yokuş yapmıştı:
    gerçekte iki düzlük var, aradaki fark B2'nin ve B5'in güneydoğu ucundaki iki merdivenle çıkılır.
    u yurdun güneybatı duvarı boyunca (güneydoğuya), v içeri (kuzeydoğuya); B12 aynı eksende v -18,65 ile -3,35 arasında."""
    global STAIR
    def eks(a,b):a,b=np.array(a),np.array(b);d=(b-a)/np.hypot(*(b-a));return lambda u,v,z:(*(a+d*u+np.array([-d[1],d[0]])*v),z)
    B,C=eks((130.39,124.15),(180.62,78.49)),eks((183.1,77.02),(212.11,52.87));L=[];iz=lambda e,*q:[L.append((*e(*a),*e(*b))) for a,b in zip(q,q[1:])]
    M1=(58,68.3,28.15,31.5);M2=(28,35.2,33.1,35.95) # merdivenler: başı, sonu, alt ve üst kot. İlkinin basamakları Sokak 18'in (src/world/spots.js), ikincisinin altında arazi 12 cm aşağıda
    iz(B,(-2,-1.7,27.95),(57,-1.7,M1[2]));iz(B,(M1[0],-1.7,M1[2]),(M1[1],-1.7,M1[3]));iz(B,(68.8,-1.7,M1[3]),(71,-1.2,31.75)) # B2 ile B12'nin arası
    iz(C,(1,-2,31.95),(13,-2,33),(27.4,-2,M2[2]-.03));iz(C,(M2[0]+.4,-2,M2[2]-.12),(M2[1],-2,M2[3]-.12));iz(C,(35.8,-2,M2[3]),(38,-2,M2[3]));iz(C,(2,-10,32.7),(22,-10,33.2)) # B5 boyu ve önündeki çim
    iz(B,(-.8,-19.4,28.05),(56,-19.4,28.15),(63,-19.4,28.5),(69,-19.4,29.4));iz(B,(6,-25,27.95),(50,-25,28.05)) # B12'nin güneybatısı
    iz(B,(-.8,-18,28),(-.8,-4,28));iz(B,(-.8,1,28),(-.8,15,28.2));iz(B,(69,-18.5,29.6),(69,-4,31.4)) # uçlar
    iz(B,(0,16,28.2),(45,16,28.7),(54,16,29),(68.5,16,31.6));iz(B,(3,22,28.35),(44,22,28.9));iz(B,(68.8,1,31.3),(68.8,15,31.5)) # B2'nin kuzeydoğusu
    f=zemOrt(Polygon([(96,132),(122,138),(136,152),(160,158),(182,150),(200,102),(206,98),(203,84),(226,62),(217,46),(200,38),(180,40),(160,42),(146,40),(133,50),(124,66)]),
        unary_union([A.buffer(1.4)]+[p.buffer(.6) for p in parks]+[b['g'].buffer(2) for b in blds if b['g'].distance(Point(170,90))<90 and b['i'] not in(339374529,339374530,1420944145)]),L)
    log('yurtların önü: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    P2=lambda q:[round(float(v),2) for v in q]
    STAIR=[s for s in STAIR if not(math.dist(s['p'][0][:2],(181,76.8))<1 or math.dist(s['p'][0][:2],(211.8,51.9))<1)]
    q=np.array([C(u,-2,0)[:2] for u in np.linspace(M2[0]-.4,M2[1]+1,9)]);z=map_coordinates(H,[(q[:,1]-Y0)/CELL,(q[:,0]-X0)/CELL],order=1)+.08*np.sin(np.linspace(0,np.pi,9)) # basamaklar arazinin eğrisine oturur: uçları yolla aynı kotta
    STAIR.append({'w':3,'p':[P2((*a,b)) for a,b in zip(q,z)]})
def kolEkle(E,kollar):
    """Merdiven kolları: (genişlik, ((u,v,z),(u,v,z))). İki ucu aynı kotta olan sahanlıktır. Arazinin basamaktan ne kadar taştığı günlüğe yazılır."""
    for w,(p,q) in kollar:
        a,b=np.array(E(*p[:2])),np.array(E(*q[:2]));STAIR.append({'w':w,**({'d':1} if p[2]==q[2] else {}),'p':[[round(float(k),2) for k in(*c,z)] for c,z in((a,p[2]),(b,q[2]))]})
        d=(b-a)/np.hypot(*(b-a));t,k=(m.ravel() for m in np.meshgrid(np.linspace(0,1,17),np.linspace(-.48,.48,9)));x=a+np.outer(t,b-a)+np.outer(k*w,(-d[1],d[0]));e_=map_coordinates(H,[(x[:,1]-Y0)/CELL,(x[:,0]-X0)/CELL],order=1)-(p[2]*(1-t)+q[2]*t);log('  merdiven: arazi basamak çizgisine göre %.2f..%.2f m'%(e_.min(),e_.max()))
def eksen(a,b):a,b=np.array(a),np.array(b);d=(b-a)/np.hypot(*(b-a));return lambda u,v:tuple(a+d*u+np.array([-d[1],d[0]])*v)
def rekKot():
    """Rektörlük'ün çevresi (Street View, docs/raporlar/78-rektorluk.md): güneyi ve revağı düz, kuzey avlusu 3,7 m aşağıda. Aradaki fark batıda dış merdivenle,
    revağın içinde doğu ucundaki merdivenle çıkılır. Yükseklik verisi 25 m aralıklı olduğundan burayı tek yokuş yapmıştı. u güney duvarı boyunca (doğuya), v içeri (kuzeye)."""
    E=eksen((-195.21,-1.05),(-138.33,15.49));L=[];iz=lambda *q:[L.append((*E(*p[:2]),p[2],*E(*k[:2]),k[2])) for p,k in zip(q,q[1:])]
    F,K,D=13.05,9.35,14.95 # güney düzlüğü, kuzey avlusu, revağın doğu ucu (çatılı yolun kotu)
    for v in(.5,3.5,6.4,8.5,11):iz((-1.5,v,F),(36.6,v,F));iz((37.4,v,F),(41,v,D-.12));iz((41.8,v,D),(59.5,v,D)) # revak ve içindeki merdivenin altı
    for v in(3,10,17,22):iz((-8,v,F-.05),(-1,v,F))
    iz((-5.6,-7,F-.1),(-5.6,22.3,F))
    for u in(-7.9,-5.6,-3.3,-1):iz((u,32.1,K-.04),(u,28,11.06));iz((u,27.8,11.08),(u,26.7,11.08));iz((u,26.4,11.1),(u,22.8,F-.12)) # batıdaki merdivenin altı
    iz((-5.6,33,K),(-5.6,46,9.5),(-5.6,57,9.75))
    for v in(30,33,35.5,39,44):iz((-1,v,K),(47,v,K))
    iz((8,50,9.7),(46,50,9.7));iz((48,34.5,K+.1),(57,34.5,11.3)) # kuzeydoğuda otoparka çıkan yamaç
    iz((-1,-1.5,F-.1),(36.6,-1.5,F-.1));iz((37.4,-1.5,F),(41,-1.5,D-.1));iz((41.8,-1.5,D),(60,-1.5,D+.1)) # güney
    iz((-5,-6,F-.25),(36,-6,F-.25));iz((0,-13,12.5),(34,-13,12.6));iz((46,-6,15.3),(60,-6,15.7))
    f=zemOrt(Polygon([E(*q) for q in((-26,-28),(-27,30),(-22,57),(-8,61),(14,64),(60,64),(71,52),(71,30),(77,8),(73,-14),(50,-38),(0,-42))]),unary_union([A.buffer(1.4)]+[p.buffer(.6) for p in parks]+[g['g'].buffer(2) for g in blds if g['t'].get('name')=='SL']),L)
    log('Rektörlük çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    kolEkle(E,((4,((-5.6,32,K+.03),(-5.6,28,11.2))),(4,((-5.6,28,11.2),(-5.6,26.6,11.2))),(4,((-5.6,26.6,11.2),(-5.6,22.6,F))),(4,((-5.6,22.6,F+.01),(-5.6,21,F+.01))),(5,((37,3.8,F+.03),(41,3.8,D))),(5,((41,3.8,D+.01),(42.8,3.8,D+.01))))) # sondaki düz taş 2 m'lik arazi ızgarasının yuvarladığı ağzı örter
def slKot():
    """Diller Okulu'nun çevresi (Street View, docs/raporlar/77-diller-okulu.md): güney çimi, revak, batı geçidi ve avlu aynı düzlükte; revağın doğu ucunda iki kol merdivenle
    FMAN'a giden yolun kotuna çıkılır. u güney duvarı boyunca (doğuya), v içeri (kuzeye)."""
    E=eksen((-105.1,-3.1),(-35.1,16.7));L=[];iz=lambda *q:[L.append((*E(*p[:2]),p[2],*E(*k[:2]),k[2])) for p,k in zip(q,q[1:])]
    F,O,D=14.97,17.46,19.95 # düzlük, sahanlık, doğudaki yolun kotu
    for v in(.5,3.5,6.6,9):iz((-1.5,v,F),(58.8,v,F));iz((59.5,v,F),(63.9,v,O-.12));iz((64.1,v,O-.12),(65.2,v,O-.12));iz((65.5,v,O-.1),(70.1,v,D-.12));iz((70.8,v,D),(74,v,D)) # revak ve merdivenin altı
    for v in(13,19):iz((-1.5,v,F),(56,v,F))
    for u in(.5,3,6.5):iz((u,9,F),(u,35,F),(u,45,14.15)) # batı geçidi, kuzey ağzı otoparka iner
    for v in(25,30,35,40):iz((8,v,F),(56,v,F)) # avlu
    iz((-7.8,-16,F+.05),(-7.8,24,F));iz((-14,27,F-.05),(-2,31,F-.05)) # batıdaki yol ve çatılı yolun ağzı
    iz((-5,-1.5,F-.05),(58.8,-1.5,F-.05));iz((59.5,-1.5,F),(70.1,-1.5,D-.15),(74,-1.5,D)) # güney
    iz((-5,-7,F),(58,-7,F));iz((64,-6,16.2),(74,-6,19.2));iz((-4,-14,F+.1),(50,-14,F+.15));iz((-2,-24,F+.3),(40,-24,F+.6))
    f=zemOrt(Polygon([E(*q) for q in((-14,-34),(-15,33),(-3,36),(-2,48),(56,48),(58,30),(62,14),(74.5,11),(78,6),(82,-6),(78,-30),(60,-52),(10,-52))]),unary_union([A.buffer(1.4)]+[p.buffer(.6) for p in parks]+[g['g'].buffer(2) for g in blds if g['i']!=339366985 and g['t'].get('name')!='SL' and g['g'].distance(Point(-70,10))<90]),L)
    log('Diller Okulu çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    kolEkle(E,((5,((59.2,3.7,F+.03),(63.9,3.7,O))),(5,((63.9,3.7,O),(65.4,3.7,O))),(5,((65.4,3.7,O),(70.1,3.7,D))),(5,((70.1,3.7,D+.01),(72,3.7,D+.01)))))
def enineDuz(p,kot,w,pay=5,serbest=()):
    """Yaya yolunu enine düzler: p yolun orta çizgisi, kot [(yol boyu metre, yükseklik)], w en. Yanlardaki çim `pay` metre içinde eski yerine iner; araba yolu, otopark ve bina altı kıpırdamaz (`serbest`: altı değişebilen binalar)."""
    p=np.array(p,float);S_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];s=np.arange(kot[0][0],kot[-1][0]+.1,1.);q=np.c_[np.interp(s,S_,p[:,0]),np.interp(s,S_,p[:,1])];z=np.interp(s,*np.array(kot,float).T)
    d=np.gradient(q,axis=0);d/=np.hypot(*d.T)[:,None];n=np.c_[-d[:,1],d[:,0]];L=[]
    for v in np.linspace(-w/2-.4,w/2+.4,5):a=q+n*v;L+=[(*a[i],z[i],*a[i+1],z[i+1]) for i in range(len(a)-1)]
    f=zemOrt(LineString(q).buffer(w/2+pay,cap_style='flat'),unary_union([A.buffer(1.4)]+[b['g'].buffer(.3) for b in blds if b['i'] not in serbest and b['t']['building']!='roof']+[k.buffer(.6) for k in parks]),L);log('enine düz yol (%d,%d): %d hücre, %.2f..%.2f m'%(*q[0],(np.abs(f)>.05).sum(),f.min(),f.max()))
def fensKot():
    """FENS'in kuzeyi (Street View, docs/raporlar/72-fens.md). Yükseklik verisi binaya doğru tek yokuş yapmıştı: gerçekte cephenin önü zemin kat kotunda düz,
    yalnız doğu ucu çatılı yolun geldiği orta kata çıkar. t cephe boyunca kuzeydoğu köşesinden batıya, d cepheden dışarı; revağın içi d -3,2'ye kadar."""
    global H;o=np.array([88.6,-54.2]);d_=np.array([-70.9,-20.5]);d_/=np.hypot(*d_);UST,ALT=29.45,25.8;sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
    t=(gx-o[0])*d_[0]+(gy-o[1])*d_[1];d=(gx-o[0])*d_[1]-(gy-o[1])*d_[0]
    k=sm((t-1)/4)*sm((52-t)/10)*sm((24-d)/17)*sm((d+10)/6);f=(np.interp(t,[7.1,13.6],[UST,ALT])-H)*k;H=H+f;log('FENS kuzeyi: %d hücre, en çok %.2f m'%((np.abs(f)>.05).sum(),np.abs(f).max()))
    P2=lambda a,h:[round(float(o[0]+d_[0]*a-d_[1]*2.25),2),round(float(o[1]+d_[1]*a+d_[0]*2.25),2),round(h,2)] # revağın içindeki merdiven, d -2,25
    STAIR.append({'w':1.8,'d':2,'p':[P2(8.3,UST),P2(5.4,UST)]});STAIR.append({'w':1.8,'p':[P2(15.1,ALT),P2(8.3,UST)]})
BMF=17.3 # kütüphanenin giriş katı, önündeki meydan ve FASS'ın alt katı (#229)
def fassKot():
    """FASS'ın çevresi (Street View, docs/raporlar/73-fass.md): kuzey ve batı revağının önü zemin kat kotunda düze yakın, doğu yüzünün kuzey ucu, köşe girişi ve FENS'ten gelen
    çatılı yol bir kat yukarıda aynı düzlükte. Yükseklik verisi burayı batıya tek yokuş yapmıştı. a güney cephesi boyunca doğuya, b kuzeye (güneybatı köşesinden)."""
    global H;o=np.array([-54.5,-175.3]);U=np.array([72.2,21.8]);U/=np.hypot(*U);V=np.array([-22.7,74.8]);V/=np.hypot(*V);sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
    UST,ALT,LA,LB=23.0,18.7,75.4,78.2;D=U[0]*V[1]-U[1]*V[0];X,Y=gx-o[0],gy-o[1];a=(X*V[1]-Y*V[0])/D;b=(Y*U[0]-X*U[1])/D;t,w=LA-a,LB-b;H0=H.copy()
    H=H+np.maximum(0,UST-H)*sm((b-34)/16)*sm((LB+24-b)/17)*sm((a-65)/2.5)*sm((104-a)/8)*(1-sm(t/3)*(b>LB)) # doğu şeridi ve kuzeydoğu köşesi: yalnız dolar
    kuzey=(a>=0)&(LB-b<=a);T=np.where(kuzey,np.interp(t,[8.2,15.2,45,LA],[UST,ALT,18.0,BMF]),np.interp(w,[0,50,LB],[BMF,BMF,18.0]))
    dis=np.hypot(np.maximum(-a,0),np.maximum(b-LB,0));ic=np.minimum(np.where(a>0,a,0),np.where(b<LB,LB-b,0))
    k=sm((24-dis)/15)*sm((13-ic)/3.5)*sm(t/3+(b<=LB)*1.)*sm((b+14)/14)*np.where(b<=LB,(a<LA-7.5)*1.,1);H=H+(T-H)*k;f=H-H0
    log('FASS çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    P2=lambda q,h:[round(float(o[0]+U[0]*(LA-q)+V[0]*(LB-2.25)),2),round(float(o[1]+U[1]*(LA-q)+V[1]*(LB-2.25)),2),round(h,2)] # revağın içindeki merdiven
    STAIR.append({'w':1.8,'d':2,'p':[P2(8.6,UST),P2(5.7,UST)]});STAIR.append({'w':1.8,'p':[P2(16.4,ALT),P2(8.6,UST)]})
def d2Kot():
    """Sağlık Merkezi'nin çevresi (Street View, docs/raporlar/90-saglik-merkezi.md): doğusu, kuzeyindeki çim ve revak orta kat kotunda düz; batıdaki meydan bir kat aşağıda,
    aradaki merdiven revağın içinde. Güneyde otopark kapıya doğru hafifçe yükselir, yanındaki bahçe beton duvarın arkasında yukarıda kalır."""
    L=[];iz=lambda *q:[L.append((*D2X(*p[:2]),p[2],*D2X(*k[:2]),k[2])) for p,k in zip(q,q[1:])];F=43.15;U,A_=F+.2,F-2.87 # orta kat kuşağının altı, revak, batı meydanı
    for v in(12.5,14.4,16.4):iz((49.6,v,U),(33.4,v,U))
    for v in(13.9,15.4,16.8):iz((33.4,v,U),(11.9,v,U));iz((11.5,v,U-.13),(4.4,v,A_-.13));iz((4,v,A_),(-.6,v,A_-.08))
    iz((-.7,-2,A_-.08),(-.7,17,A_-.08));iz((-4.4,-2,40.05),(-4.4,17,40.05))
    iz((49.6,18.4,F),(8,18.4,F-.05),(1,18.4,41.1),(-2,18.4,40.1));iz((54,22.5,F-.1),(8,22.5,F-.1),(-2,22.5,40.6))
    iz((50.3,-.5,F),(50.3,11.8,F+.05));iz((53,0,F-.15),(53,20,F-.1))
    for v,z in((-.7,F),(-4,F-.8),(-8,F-1.8)):iz((33.2,v,z),(48.5,v,z))
    iz((15,-2.6,39.72),(24,-2.6,40.1),(28,-1,F-2.68),(30.3,-1,F-2.66));iz((15,-5,39.66),(24,-5,39.95),(28,-4.5,F-2.78),(30.3,-4.5,F-2.76));iz((28,-7.5,40.15),(30.3,-7.5,40.2))
    f=zemOrt(Polygon([D2X(*q) for q in((-8.6,-2),(-8.6,12),(-9,19),(-5,31),(60,33),(58.5,18),(57,0),(53,-14),(36,-16),(31,-13),(8,-14),(5.7,-12),(-1.5,-5.3))]),unary_union([buf(r).buffer(1.4) for r in hard]+[c for c,_ in ceps]+[p.buffer(.6) for i,p in enumerate(parks) if i!=d2ot]+[b['g'].buffer(1) for b in blds if b['i']!=339374531 and b['t']['building']!='roof']),L)
    # doğudaki yol oyunda gerçeğinden 2,6 m alçak: kaldırım yola oturur, çim ondan duvara doğru yamaç olur
    q=Polygon([D2X(*q) for q in((33,-1),(33,-13),(44,-22),(66,4),(72,24),(49.2,24),(49.2,-1))]);yl=unary_union([buf(r) for r in hard]);pp=shapely.points(gx,gy);m=np.argwhere(shapely.contains(q,pp)&~shapely.contains(yl,pp))
    n=shapely.points(gx[m[:,0],m[:,1]],gy[m[:,0],m[:,1]]);d=shapely.distance(yl,n);k=shapely.get_coordinates(shapely.line_interpolate_point(shapely.shortest_line(yl,n),0));z=map_coordinates(H,[(k[:,1]-Y0)/CELL,(k[:,0]-X0)/CELL],order=1);e=H[m[:,0],m[:,1]];H[m[:,0],m[:,1]]=np.clip(e,z-.08,z+.06+.85*np.maximum(0,d-2.6))
    enineDuz([D2X(-13.2,16),D2X(-3.8,15.8)],[(0,37.97),(2.5,38.1),(9.4,40.08)],3,2.5,(339374531,))
    log('Sağlık Merkezi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    kolEkle(D2X,((2.5,((.05,14.78,A_-.03),(4.4,14.78,A_-.03))),(2.5,((4.4,14.78,A_),(11.5,14.78,U)))));STAIR.append({'w':2.5,'d':2,'p':[[*D2X(11.45,14.78),U],[*D2X(13.4,14.78),U]]}) # revağın duvardan ayaklara kadar tam eni; sondaki taş ızgaranın yuvarladığı üst ağzı örter
def meydanKot():
    """Sağlık Merkezi (D2), B4 ve A2'nin arası (Street View, docs/raporlar/240-meydan.md). Gerçekte iki düzlük var: batıdaki beton meydan B4'ün ikinci kat döşemesiyle aynı kotta ve yurdun duvarına
    kadar düz; kuzeydeki çim D2'nin revağı ile A2'nin güneydoğu ucunu aynı düzlükte bağlar. Meydandan batıya geniş merdivenle inilir. Yükseklik verisi hepsini tek yokuş yapmıştı."""
    global STAIR;L=[];iz=lambda *q:[L.append((*p,*k)) for p,k in zip(q,q[1:])];M,C=40.15,43.25 # meydan ve çim
    for y in(34.2,36.4,38.4):iz((317,y,M),(332.4,y,M))
    for x in(325,327,329,331.2):iz((x,18.4,M),(x,38.4,M))
    iz((322.6,16.6,M),(331,16.6,M));iz((322.4,14.6,M),(322.4,19,M));iz((328.3,14.4,M),(331,14.8,M),(334.6,11,39.9),(339,6.2,39.12),(340.2,4.4,38.85));iz((330,12.6,M),(333.4,9.6,39.95),(337.2,6,39.3));iz((332,17,M),(332.3,14,M))
    iz((337,3.8,39.1),(334.4,.9,38.5),(331.7,-2.1,37.9),(327.7,-6.6,37.3)) # B4'ün doğu yüzü: köşeden otoparka inen set
    iz((313.6,17.7,37),(319,13.6,37),(324.4,7.9,37),(316,-1.5,37));iz((300,16.9,36.9),(312.5,17.8,37)) # avlu tarafı yurdun alt katında kalır
    iz((286,29.2,37),(309.6,30.8,37.2));iz((288.7,32.4,37.05),(309.4,34.9,37.25));iz((290,35.4,37.05),(309.2,37.2,37.3)) # batıdaki yol
    for v in(-1.9,0,1.9):iz((309.9-.07*v,34.9+v,37.2),(315.8-.07*v,35.3+v,39.98)) # merdivenin altı
    iz((312.4,31.4,39.9),(318,31.8,M)) # kuzey girişinin sahanlığı
    iz((318.8,37,M),(315.1,46.7,40.25),(311.3,58.1,39.95),(310.5,60.6,39.7));iz((321,38,M),(319,49,40.4));iz((326,42,40.25),(325,50,40.55)) # kuzeye giden yol
    a2=lambda s,t,z:(349.6-.27564*s-.96126*t,63.2+.96126*s-.27564*t,z) # A2: s uzun kol, t kısa kol boyunca
    iz(a2(-1,33,40.45),a2(-1,19,40.75),a2(-1,11,C+.2),a2(-1.6,-1,C+.2),a2(4,-1.4,C+.1),a2(14,-1.4,42.3),a2(24,-1.4,41.65))
    iz((331.6,43,40.5),(331.2,53,40.8));iz((340.6,42.6,C-.1),(340,55,C+.1))
    for q in(((342,43.4),(396,46)),((342,48),(396,51)),((342,53),(394,58)),((342,56.2),(353.8,59.4),(383.4,67.5))):iz(*[(*k,C-(.12 if k[0]>380 else 0)) for k in q])
    iz((345.3,42.3,C),(341.4,56,C+.1))
    f=zemOrt(Polygon([(284,27),(284,38),(297,41),(303,50),(306,63),(312,67),(330,72),(341,98),(351,98),(356,74),(372,71),(396,70),(400,60),(399,42.4),(384,41.8),(384,37),(335,33.6),(337,24),(342,15),(343.5,8.5),(343,2),(336,-9),(322,-14),(298,10),(298,22)]),
        unary_union([buf(r).buffer(1.4) for r in hard]+[c for c,_ in ceps]+[p.buffer(.6) for p in parks]+[b['g'].buffer(1) if b['i']!=339374531 else b['g'].difference(box(328,4,343,25)) for b in blds if b['i'] not in(339374533,339370492) and b['t']['building']!='roof']),L)
    log('Medline ile yurtların arası: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    STAIR=[s for s in STAIR if not(308<s['p'][0][0]<320 and 30<s['p'][0][1]<38)]
    kolEkle(lambda u,v:(309.4+.99813*u-.06105*v,34.9+.06105*u+.99813*v),((4.5,((0,0,37.28),(6.5,0,M+.03))),));STAIR.append({'w':2.7,'d':2,'p':[[311.4,31.45,M+.15],[317.9,31.85,M+.15]]})
def kresKot():
    """Kreş düz bir setin üstünde (Street View, docs/raporlar/90-kres.md); yükseklik verisi altını batıya doğru 4 m eğik bırakmıştı. Bahçesi de binanın kotunda, güneybatı ucunda toprak alçalır."""
    Z=34.55;L=[];cz=lambda q:L.extend((*u[0],u[1],*w[0],w[1]) for u,w in zip(q,q[1:]))
    for r in(35.9,37.6):cz([(kr(r,a),Z-(0 if a>-50 else 1.2*(-50-a)/22)-(.12 if r>36 else 0)) for a in range(-72,17,8)])
    for r in(17.2,13,8):cz([(kr(r,a),Z) for a in range(-72,18,10)])
    ucu=lambda r,w:(lambda q:(round(q[0]-.951*w,2),round(q[1]-.309*w,2)))(kr(r,-72))
    for w in(.4,2):cz([(ucu(r,w),z) for r,z in((8,Z),(17.7,Z),(26.2,Z-.35),(35.6,Z-1.25))])
    cz([((262.4,-144.8),Z-.15),((262.6,-139),Z-.35)]);cz([((255,-143.6),Z),((248.5,-144),Z)]);cz([((245.5,-141.3),Z-.15),((261,-141.3),Z-.15)]);cz([((248,-138),Z-.6),((261,-137),Z-.6)])
    B=P_([(217,-152.6),(222,-150.8),(232,-147.4),(243,-142.5),(245.5,-136),(262,-133.5),(277,-131),(284,-140),(281,-165),(272,-186),(262,-199),(248,-207),(233,-207),(226,-190),(220,-170)])
    yl=[LineString(q['p']).buffer(q['w']/2+.4) for q in foot if LineString(q['p']).distance(Point(245.17,-143.67))>1]
    f=zemOrt(B,unary_union(yl+[buf(r).buffer(3.2) for r in hard]+[c for c,_ in ceps]+[p.buffer(1) for p in parks]+[b['g'].buffer(1) for b in blds if b['i']!=339374549 and b['t']['building']!='roof']),L)
    log('kreşin seti: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    enineDuz([(221,-151.65),(246.5,-143.23)],[(0,31.05),(12,32.75),(26.8,34.4)],4.6,3,(339374549,))
def susamKot():
    """SUSAM'ın çevresi (Street View, docs/raporlar/91-susam.md): önündeki sundurma, FASS'la arasındaki geçit ve doğusundaki alan aynı düzlükte. Güneyindeki çim doğuya doğru
    1 m yükselir, otoparkın kaldırımına yamaçla çıkar; doğudaki alana güneydoğu köşesindeki merdivenle inilir. Yükseklik verisi burayı doğuya tek yokuş yapmıştı, FASS'ın alt katı gömülüydü."""
    global H;F=18.08;L=[];iz=lambda *q:[L.append((*SUS(*a[:2]),a[2],*SUS(*b[:2]),b[2])) for a,b in zip(q,q[1:])]
    for v in(-26,-21,-15,-9,-3):iz((-7.2,v,F-.06),(-.6,v,F-.03),(36,v,F-.1))
    for v in(-24,-3.5):iz((36,v,F-.08),(40,v,F-.05))
    for v in(.9,3,5,7,9,11):iz((-6,v,F-.05),(41,v,F-.05),(47.5,v,F-.03))
    for u in(38.2,42,45,48):iz((u,-8 if u<40 else 5.5,F-.05),(u,-19 if u<40 else -29.6,F-.05))
    iz((-7,-27.6,F-.05),(0,-27.6,F),(11,-27.6,F+.12),(18,-27.6,F+.5),(24,-27.6,F+.55),(30,-27.6,F+.95),(36,-27.6,F+.95),(40,-27.6,F+.3))
    B=Polygon([SUS(*q) for q in((-14.3,6.5),(-14.3,-37),(62,-37),(63,-8),(62,17),(-8,17),(-8,6.5))])
    f=zemOrt(B,unary_union([buf(r).buffer(2.6) for r in hard]+[LineString(f['p']).buffer(f['w']/2+.3) for f in foot]+[c for c,_ in ceps]+[p.buffer(1) for p in parks]+[b['g'].buffer(1) for b in blds if b['i']!=840492223 and b['t'].get('name')!='FASS' and b['t']['building']!='roof']),L)
    log('SUSAM çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()));ust=float(map_coordinates(H,[[(SUS(45.3,-36)[1]-Y0)/CELL],[(SUS(45.3,-36)[0]-X0)/CELL]],order=1)[0])
    kolEkle(SUS,[(2.2,((45.3,-36,ust),(45.3,-29.8,F)))])
def sucoolKot():
    """SuCool'un güneyindeki ahşap teras düzdür (Street View, docs/raporlar/91-sucool.md); altındaki çim ona göre düzlenir, teras bir basamak yukarıda kalır."""
    F=4.14;L=[(*COO(-3.8,v),F,*COO(14.8,v),F) for v in(-5,-8,-11,-14,-17,-18.4)]+[(*COO(-1.6,v),F+.02,*COO(2.2,v),F+.02) for v in(-1,3.6)]
    f=zemOrt(Polygon([COO(*q) for q in((-9,-24.5),(18.5,-24.5),(20,-10),(20,-4.6),(2.39,-4.6),(2.39,8),(-7,8))]),unary_union([LineString(f['p']).buffer(f['w']/2+.3) for f in foot]+[buf(r).buffer(2.6) for r in hard]),L)
    log('SuCool terası: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def gobekKot():
    """Göbek dümdüzdür (Street View, docs/raporlar/228-gobek.md); yükseklik verisi göle doğru 3 m eğmişti. Kaldırımın dış kenarından sonra zemin 20 m içinde, göl tarafında kıyıya kadar eski yerine iner."""
    global H;r=np.hypot(gx-GOB[0],gy-GOB[1]);k=r<60;pp=shapely.points(gx[k],gy[k]);r=r[k];ds=shapely.distance(WU,pp);ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=ym.reshape(NY,NX)[k]
    by=1-(1-np.clip((ym-1.2)/3.5,0,1))*np.clip((r-27.4-ym)/2,0,1) # başka bir yolun dibinde o yolun kotu geçerli
    w=np.where(r<=31,1,np.clip(1-(r-31)/np.minimum(20,r-31+ds+1e-6),0,1)*np.where(ds>0,1,0)*by);f=(GOB[2]-H[k])*w;H[k]+=f
    # göl kıyısı doğudan gelen yolun bir yanını aşağı çekiyordu: asfalt kendi kotuna döner, eğim kaldırımdan sonra başlar
    y_=np.full(NY*NX,0.);y_[np.flatnonzero(ok)]=RH;y_=y_.reshape(NY,NX);r=np.hypot(gx-GOB[0],gy-GOB[1]);ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=ym.reshape(NY,NX);w=np.clip((r-30)/3,0,1)*np.clip((95-r)/10,0,1)*np.clip(1-(ym-2.6)/3,0,1)*(gx>-170)*(gy>70)
    b=(y_-H)*w;H=H+b;log('göbeğin doğusundaki yol: %.2f..%.2f m'%(b.min(),b.max()));log('göbek: %d hücre, %.2f..%.2f m, kot %.2f'%((np.abs(f)>.05).sum(),f.min(),f.max(),GOB[2]))
def bilgiKot():
    """Bilgi Merkezi'nin çevresi (Street View, docs/raporlar/229-coffy-onu.md): önündeki meydan, Coffy'nin önü ve doğu yüzü FASS'ın alt katıyla aynı düzlükte. Kuzeydeki yay boyunca batıya,
    güney yüzünde yükleme kapısından sonra batıya bir kat aşağı iner. Yükseklik verisi meydanı batıya 2,7 m eğmişti."""
    F=BMF;L=[];iz=lambda *q:[L.append((*a,*b)) for a,b in zip(q,q[1:])];fx=lambda y:-77+.3067*(-100-y);g=next(b['g'] for b in blds if b['t'].get('name')=='Information Center')
    for y,x in((-111,-97),(-113.5,-100),(-116,-101),(-118.5,-100),(-121,-98),(-124,-94),(-127,-91),(-130,-88.5),(-133,-86.5),(-136,-86),(-139,-90),(-142,-89),(-145,-88),(-148,-87)):iz((x,y,F),(fx(y)-1,y,F))
    iz((-83.6,-101,17.2),(-81,-109,F),(-68.2,-150,F),(-60,-179,17.95));iz((-79,-149,F),(-70,-180.5,F));iz((-75.5,-148,F),(-66.5,-179,F+.15))
    P=lambda s,v,z:(-71-.9615*s+.2747*v,-180-.2747*s-.9615*v,z)
    for v in(.8,2.2,3.8):iz(P(-2,v,F),P(17,v,F),P(38,v,14.0))
    for u in(-2.4,0,2.4):iz(*[(x+u,y,z) for x,y,z in((-80,-183,F),(-78,-188,17.0),(-76.6,-193,16.65),(-74.8,-199,16.3),(-73.3,-204,16.0),(-71.8,-209,15.7))])
    for o in(.8,2.4,4):
        q=[c for c in g.buffer(o).exterior.coords if c[1]>-125 and -144<c[0]<-99];q=sorted(q,key=lambda c:-c[0]);iz(*[(*c,float(np.interp(-c[0],[101,121,134,143],[F,13.35,13.0,12.5]))) for c in q])
    B=Polygon([(-92,-86),(-90,-97),(-84,-99),(-79,-103),(-76,-112),(-71,-128),(-63,-155),(-57,-176),(-57,-184),(-65,-188),(-66,-214),(-78,-214),(-84,-198),(-95,-201),(-109,-202),(-112,-185),(-112,-150),(-125,-140),(-133,-133),(-147,-133),(-150,-120),(-140,-108),(-131,-106),(-118,-88)])
    f=zemOrt(B,unary_union([w.buffer(.6) for w in water]+[p.buffer(1) for p in parks]+[b['g'].buffer(1) for b in blds if b['t'].get('name') not in('Information Center','Coffy') and b['t']['building']!='roof']),L)
    log('Bilgi Merkezi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def starbucksKot():
    """Starbucks'ın önündeki meydan tek düzgün eğimdir: binanın önünden doğudaki yola %4 yükselir. Yükseklik verisi ortasında 30 cm'lik bir çukur ve kuzeyden güneye dalga bırakmıştı."""
    T=lambda x:float(np.interp(x,[149,176],[32.4,33.6]));L=[]
    for y,a,b in[(25,147,177),(22.5,147,177),(20,147,177),(17.5,147,177),(14.5,147,174),(11.5,147,172.5)]+[(y,145 if y>-14 else 144,172.5-(y-8)*.29 if y>-13 else 172-(-13-y)*.25) for y in(8.5,6,3.5,1,-1.5,-4,-6.5,-9,-11.5,-14,-16.5,-19,-21.5,-24)]:L+=[(a,y,32.4,149,y,32.4),(149,y,32.4,b,y,T(b))]
    f=zemOrt(Polygon([(143,31),(143,3),(140,-1),(145,-14),(141,-20),(147,-35),(171,-34),(176,-22),(183,-12),(180,10),(186,14),(186,29),(170,34),(150,34)]),unary_union([buf(r).buffer(2.6) for r in hard]+[p.buffer(1) for p in parks]+[b['g'].buffer(1) for b in blds if b['t'].get('name')!='University Center' and b['t']['building']!='roof']),L)
    log('Starbucks meydanı: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
SERVIS=[[[117.5,-322],[116,-338],[125,-366],[190,-398],[222,-366],[246,-332],[240,-309],[125.5,-346.5]]] # İşletme Merkezi'nin servis avlusu: otopark asfaltının park yeri çizilmeyen bölümü
def isletmeKot():
    """İşletme Merkezi'nin çevresi (Street View ve uydu, docs/raporlar/92-isletme-atolyeler.md): güneydeki servis avlusu ve otopark baştan sona düzdür, doğusunda yeşil şev vardır.
    Kuzeyde çim duvara doğru yükselir, bina toprağa gömülüdür. Yükseklik verisi avluyu batıdan doğuya 7 m eğmişti."""
    Z=15.8;L=[];cx,cy=124.4,-346.9;YR=lambda u,v:(cx+.9573*u-.2891*v,cy+.2891*u+.9573*v);iz=lambda *q:[L.append((*a,*b)) for a,b in zip(q,q[1:])]
    lot=min(parks,key=lambda p:p.distance(Point(150,-350)));evler=[b['g'] for b in blds if b['i'] in(339364945,339364949)];avlu=unary_union([lot,evler[0],evler[1]]).buffer(.8);ev=max(evler,key=lambda g:g.area);zb=lambda x:float(np.interp(x,[64,90],[15.4,Z]))
    for v in np.arange(-66,26,2.5):
        k=LineString([YR(-62,v),YR(1 if v>0 else 134,v)]).intersection(avlu).difference(ev.buffer(-1.5))
        for g in getattr(k,'geoms',[k]):
            if g.length>1:a,b=g.coords[0],g.coords[-1];iz((*a,zb(a[0])),(*b,zb(b[0])))
    for v in(1.2,-.6):iz((*YR(.5,v),Z),(*YR(129,v),Z))
    KD=[(69.3,-314.9,16.1),(78,-309.9,16.2),(87.2,-304.6,16.4),(95,-301.3,16.5),(105.4,-296.8,16.8),(113,-294.6,17.2),(121,-292.4,18.1),(128.6,-290.2,19.0),(133,-289.3,19.5),(143,-287.4,20.6),(158.5,-284.4,21.8),(163,-284.1,22.0),(170.1,-283.5,22.9),(185,-284.1,24.1),(195.2,-284.5,24.4),(199.5,-297.6,24.2),(220,-291.6,24.4),(241.3,-285.3,24.7),(245.1,-297.3,21.6),(248.9,-309.3,15.9)]
    for d in(.8,-1.):q=[(*ev.exterior.interpolate(ev.exterior.project(Point(x,y))).coords[0],z) for x,y,z in KD];o=Point(158,-312);iz(*[(x+(x-o.x)/math.hypot(x-o.x,y-o.y)*d,y+(y-o.y)/math.hypot(x-o.x,y-o.y)*d,z) for x,y,z in q])
    iz((203,-291,24.0),(214,-289,24.1),(228,-285,24.2),(241,-281.5,24.4));iz((186,-279,23.7),(196,-280,23.8))
    yol=min((r for r in hard),key=lambda r:r['l'].distance(Point(61,-311)));c=yol['l'];t0=c.project(Point(53.5,-283));t1=c.project(Point(69,-338.7))
    for o in(-3,0,3):g=c.parallel_offset(abs(o),'left' if o>0 else 'right') if o else c;iz(*[(*g.interpolate(g.project(Point(*c.interpolate(t0+(t1-t0)*k).coords[0]))).coords[0],float(np.interp(k,[0,.35,1],[16.2,15.7,15.45]))) for k in(0,.17,.35,.6,.8,1)])
    B=Polygon([(40,-282),(50,-279.5),(70,-274),(100,-269.5),(130,-265),(160,-261),(186,-257),(194,-262),(207,-270),(222,-276),(262,-276),(262,-300),(262,-330),(250,-350),(236,-374),(222,-396),(206,-406),(190,-399),(172,-385),(150,-377),(120,-371),(95,-371),(66,-374),(50,-368),(42,-340)])
    f=zemOrt(B,unary_union([buf(r).buffer(2.6) for r in hard if r is not yol]+[p.buffer(1) for p in parks if p is not lot]+[b['g'].buffer(1) for b in blds if b['i'] not in(339364945,339364949) and b['t']['building']!='roof']),L)
    log('İşletme Merkezi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def umGecitKot():
    """Üniversite Merkezi'nin batısındaki sütunlu geçit enine düzdür: her yerde yanındaki taş yolun kotunda, kuzeyden güneye 1 m kadar yükselir (docs/raporlar/71-universite-merkezi.md)."""
    t=np.arange(0,36.1,2.);z=np.array([float(map_coordinates(H,[[(UMB(k,-1)[1]-Y0)/CELL],[(UMB(k,-1)[0]-X0)/CELL]],order=1)[0]) for k in t]);z=np.interp(t,*np.array([(0,z[0]),(12,z[6]),(36,z[18])]).T)
    L=[(*UMB(a,v),h,*UMB(b,v),k) for v in(1,3,5,7,8.6) for a,b,h,k in zip(t,t[1:],z,z[1:])]
    f=zemOrt(Polygon([UMB(*q) for q in((-.2,.2),(37,.2),(38.5,12),(1.5,12))]),unary_union([A.buffer(.6)]),L);log('Üniversite Merkezi geçidi: %d hücre, %.2f..%.2f m, kot %.2f-%.2f'%((np.abs(f)>.05).sum(),f.min(),f.max(),z[0],z[-1]))
def rektorEviKot():
    """Rektör Evi'nin çevresi (Street View, docs/raporlar/90-rektor-evi.md): ev, avlusu ve batı kapısının önü tek düzlükte; caddeden buraya iki geniş merdivenle çıkılır, aralarında bitkili yamaç var."""
    global H;Z=46.6;L=[];iz=lambda *q:[L.append((*REV(*a[:2]),a[2],*REV(*b[:2]),b[2])) for a,b in zip(q,q[1:])];M=((-29.7,44.0),(-13.8,46.5))
    for u in(-13.6,-12,-10.8):iz((u,-16,Z-.1),(u,-2.4,Z-.1))
    for u in(-8,-5.5,-2.5,.5,3,5.5):iz((u,-16.5,Z-.03),(u,.4,Z-.03))
    for v in(-19,-23,-28):iz((1.5,v,Z-.03),(26.5,v,Z-.03))
    for v,z in((-34,Z-.05),(-40,Z-.1),(-46,Z-.15)):iz((1.5,v,z),(26,v,z))
    for u in(18.4,21,24,26.5):iz((u,-17,Z-.03),(u,5.5,Z+(.1 if u>23 else 0)))
    for v in(-.4,2.6,6,10):iz((1.5,v,Z-.05),(18.5,v,Z-.05))
    for v in(-3,-4.2,-5.4,-7.5,-9.5,-11.5,-13.1,-14.3,-15.5):k=.12 if v>-5.5 or v<-13 else 0;iz(*[(u,v,z-k) for u,z in M])
    for u in(-31.5,-34.5):iz((u,-16,43.95),(u,-3,43.95))
    B=Polygon([REV(*q) for q in((-36.5,-18),(-36.5,-1),(-29,3),(-14,6),(-4,12),(0,17),(20,17),(28,12),(33,4),(33,-46),(24,-52),(14,-56),(6,-56),(-3,-50),(-8,-24),(-20,-20))])
    f=zemOrt(B,unary_union([buf(r).buffer(2.6) for r in hard]+[c for c,_ in ceps]+[p.buffer(1) for p in parks]+[b['g'].buffer(1) for b in blds if b['i']!=339374547 and b['t']['building']!='roof']),L)
    log('Rektör Evi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    e=[LineString([REV(-42,v),REV(-13,v)]) for v in(-4.4,-13.8)];n=len(STAIR);STAIR[:]=[s for s in STAIR if min(k.distance(LineString([q[:2] for q in s['p']]).centroid) for k in e)>1.5];log('eski merdiven: %d'%(n-len(STAIR)))
    kolEkle(REV,[(2.5,((u0,v,z0),(u1,v,z1))) for v in(-4.2,-14.3) for (u0,z0),(u1,z1) in(M,)])
def sunumKot():
    """SUNUM'un batısı (Street View, docs/raporlar/79-sunum.md): camın önü ve kuzeyden gelen yol salonla aynı düzlükte, batı kaldırımından geniş merdivenle çıkılır.
    Yükseklik verisi burayı güneye tek yokuş yapmıştı. Güneydeki istinat duvarı ve çalılık binanın dosyasında."""
    global H,STAIR;UST,ALT=24.1,20.7;sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1));pp=shapely.points(gx,gy);H0=H.copy()
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=np.clip((ym.reshape(NY,NX)-1.2)/4,0,1)
    for q,z,l in(([(45.5,-191.5),(50,-189.5),(57,-190.5),(66,-192),(84,-200),(84,-250),(72,-252),(61,-251.5),(57,-245.5),(54,-237),(49.4,-232),(49.8,-219.6),(49.7,-212),(47,-203),(43.6,-192.5)],UST,7),):
        H=H+(z-H)*sm(1-shapely.distance(Polygon(q),pp)/l)*ym
    A_,B_=np.array([44.,-223.6]),np.array([50.3,-224.9]);L=np.hypot(*(B_-A_));u=(B_-A_)/L;a=(gx-A_[0])*u[0]+(gy-A_[1])*u[1];b=-(gx-A_[0])*u[1]+(gy-A_[1])*u[0]
    # merdivenin altı basamakların altında kalır; dibi bir hücre boyunca düz
    k=sm((7.4-np.abs(b))/1.8)*sm((a+2.6)/2.4)*(a<L+1.5);H=H+(np.where(a>L,UST,np.interp(a,[1.6,L],[ALT,UST-.12]))-H)*k
    STAIR=[s for s in STAIR if not(38<s['p'][0][0]<54 and -230<s['p'][0][1]<-223)]+[{'w':11,'p':[[*map(float,A_),ALT],[*map(float,B_),UST]]},{'w':11,'d':2,'p':[[*map(float,B_),UST],[*(round(float(v),2) for v in B_+u*2.4),UST]]}] # sondaki taş, ızgaranın yuvarladığı üst ağzı örter
    f=H-H0;log('SUNUM çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def gosteriKot():
    """Gösteri Merkezi'nin önü ve yanları (Street View, docs/raporlar/80-gosteri-merkezi.md): revak ve iki köşe çardağı tek düzlükte durur, zemin duvarların dibinde giriş kotuna yaklaşır.
    Yükseklik verisi önündeki meydanı batıya 2,3 m eğmişti."""
    global H;NE,NW,SW,SE=(np.array(q) for q in((-275.12,166.58),(-329.88,148.33),(-308.36,84.2),(-253.6,102.45)));KOT=4.75;H0=H.copy()
    sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1));u=(NW-NE)/np.hypot(*(NW-NE));v=(SE-NE)/np.hypot(*(SE-NE));P=lambda t,a:tuple(NE+u*t+v*a);pp=shapely.points(gx,gy)
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=np.clip((ym.reshape(NY,NX)-1.2)/5,0,1);ot=np.clip(shapely.distance(unary_union([q for q in parks if CAMP.contains(q.centroid)]),pp)/6,0,1)
    a=(gx-NE[0])*v[0]+(gy-NE[1])*v[1]
    # doğuda çim duvarın dibine iner, göl yolu yerinde kalır; batıda otoparka kadar yükselir
    for q,z,l in(([P(-1,8),P(-3,8),P(-3,66),P(-1,66)],np.interp(a,[8,30,66],[4.8,5.2,6.2]),9),([P(58,8),P(61,8),P(60,40),P(58,40)],4.7,6),([P(-10,-10),P(68,-10),P(68,10),P(-10,10)],KOT,11)):
        H=H+(z-H)*sm(1-shapely.distance(Polygon(q),pp)/l)*ym*ot
    f=H-H0;log('Gösteri Merkezi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def sporKot():
    """Spor Merkezi'nin çevresi (Street View, docs/raporlar/81-spor-merkezi.md): bina, önündeki meydan ve batıdaki otopark gerçekte aynı düzlükte.
    Yükseklik verisi otoparkı binaya doğru 2,8 m çukurda bırakmıştı. t ön cephe boyunca doğuya, a cepheden kuzeye; otoparkın batı ucu ve yollar yerinde kalır."""
    global H;SW=np.array([-349.3,193.15]);u=np.array([.95088,.30956]);v=np.array([-.30956,.95088]);H0=H.copy();P=lambda t,a:tuple(SW+u*t+v*a);pp=shapely.points(gx,gy)
    sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1));t=(gx-SW[0])*u[0]+(gy-SW[1])*u[1];su=np.clip((shapely.distance(WU,pp)-1)/4,0,1)
    ot=min(parks,key=lambda q:q.centroid.distance(Point(-392,215)));H=H+(2.4-H)*np.clip((t+62)/56,0,1)*sm(1-shapely.distance(ot,pp)/11)
    for q,z,l in(([P(-3,2),P(0,2),P(0,71),P(-3,71)],2.5,7),([P(-2,64),P(74,64),P(74,67),P(7,71),P(-2,71)],np.interp(t,[0,73],[2.5,2.75]),15),([P(73,2),P(76,2),P(76,66),P(73,66)],2.75,6),([P(-1,-10),P(74,-10),P(74,2),P(-1,2)],2.8,13)):
        H=H+(z-H)*sm(1-shapely.distance(Polygon(q),pp)/l)*su
    f=H-H0;log('Spor Merkezi çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def yurtLK(q):
    (x,y),a,g,k=q
    if not isinstance(k,tuple):return k
    c,s=math.cos(math.radians(a)),math.sin(math.radians(a));return k[0]+k[1]*np.clip((gx-x)*c+(gy-y)*s,0,45)+k[2]*np.clip((gx-x)*-g*s+(gy-y)*g*c,0,35)
def yurtLKot():
    """L biçimli yurtların çevresi: gerçekte her biri kendi düzlüğünde durur, duvar diplerindeki tuğla kaide boydan boya aynı yükseklikte görünür. Yükseklik verisi 25 m aralıklı
    olduğundan yurtlar 1-2 m'lik yokuşların üstünde kalmıştı. Duvardan 2,5 m'ye kadar eğimin üçte biri kalır, 10 m'de eski zemine döner.
    İki yurdun arasındaki dar geçitlerde zemin yerinde bırakılır (yoksa yol yana yatar); yollar ve öbür binaların dibi de öyle."""
    global H,STAIR;sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1));pp=shapely.points(gx,gy)
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=np.clip((ym.reshape(NY,NX)-1.2)/5,0,1)
    for K in(YURTA,YURTB,YURTT):
        H0=H.copy();T=np.zeros_like(H);G=T.copy();Q=[(b['g'],yurtLK(K[b['i']]) if K is not YURTT else (lambda k:yurtLK(k) if isinstance(k,tuple) else k)(YURTT[b['i']][1])) for b in blds if b['i'] in K]
        ob=np.clip(shapely.distance(unary_union([b['g'] for b in blds if b['i'] not in K and any(b['g'].distance(q)<25 for q,_ in Q)]+[p for p in parks if any(p.distance(q)<25 for q,_ in Q)]),pp)/6,0,1)
        for q,k in Q:w=sm(1-(shapely.distance(q,pp)-2.5)/7.5);T+=w*.7*(k-H0)*np.clip((shapely.distance(unary_union([r for r,_ in Q if r is not q]),pp)-8)/14,0,1);G+=w
        H=H+T/np.maximum(G,1)*ym*ob;f=H-H0;log('L yurtların çevresi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
    STAIR=[s for s in STAIR if not any(math.dist(s['p'][0][:2],q)<1 for q in((327.3,148),(293.8,149.4),(309.6,34)))] # A5'in kuzeyindeki ve batı ucundaki, B4'ün kuzey girişindeki basamaklar: orası artık yokuş
def lojKot():
    """Lojmanların dibi: her öbeğin katı boydan boya aynı kotta, 25 m aralıklı yükseklik verisi ise sıra boyunca 3 m iniyor. Zemin katın üstüne çıkan toprak kat kotuna iner,
    1,8 m'den aşağıda kalan yükselir; 8 m'de eski zemine döner, yollar yerinde kalır."""
    global H;sm=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1));pp=shapely.points(gx,gy);ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;ym=np.minimum(ym.reshape(NY,NX),shapely.distance(unary_union([LineString(f['p']).buffer(f['w']/2) for f in foot]),pp));ym=np.clip((ym-1.4)/3.5,0,1);H0=H.copy();T=np.zeros_like(H);G=T.copy()
    for g,a,b in [(lojS(q),q[3]-1.8,q[3]-.1) for k in LOJS.values() for q in k]+[(lojN(q,p),q[2]+z-1.8,q[2]+z-.1) for q in LOJN.values() for z,p in((3.2,(0,14)),(1.6,(14,37.5)),(0,(37.5,49.4)))]:
        w=sm(1-(shapely.distance(g,pp)-1.5)/6.5);T+=w*(np.clip(H0,a,b)-H0);G+=w
    H=H0+T/np.maximum(G,1)*ym;f=H-H0;log('Lojmanların dibi: %d hücre, %.2f..%.2f m'%((np.abs(f)>.05).sum(),f.min(),f.max()))
def yolDuz():
    """Yana yatan yollar (#23): B12 ile B2'nin ucundan geçen yol iki düzlüğün arasında kalmıştı, öbürü ona inen patika."""
    enineDuz([(165.49,19.25),(164.28,58.25)],[(18,32.77),(22,32.55),(26,31.9),(30,31.1),(34,30.35),(36.5,30)],2,3)
    enineDuz([(137.63,28.77),(164.28,58.25),(181.05,76.78),(203.02,101.08)],[(0,32.35),(3,32.2),(12,31.45),(18,31.35),(25,30.9),(31,30.4),(37,30),(43,29.75),(48,29.8),(52,30.15),(58,30.75),(64,31.2),(70,31.3),(80,31.3),(84,31.7),(89,33.1),(95,34.75)],4.6,5,(339374529,339374530,1420944145))
    enineDuz([(264,-255.2),(274.3,-255.2),(275.2,-250)],[(0,26.77),(4,27.05),(8,27.4),(10.3,27.65),(15.5,28.05)],2,3);enineDuz([(246,-250),(289.4,-250)],[(20,27.2),(26,27.6),(29,28.05),(34,28.8),(38,29.3),(43.4,29.6)],2,3) # B13 ile H'nin arası
STAIR=yayaKot();otoparkKot();fmanKot();umKot();yurtKot();rekKot();slKot();fensKot();fassKot();sunumKot();gosteriKot();sporKot();yurtLKot();lojKot();d2Kot();meydanKot();kresKot();rektorEviKot();susamKot();sucoolKot();umGecitKot();gobekKot();bilgiKot();starbucksKot();isletmeKot();yolDuz()
for s in STAIR:
    if abs(s['p'][0][0]-59.1)<.5 and abs(s['p'][0][1]+30.3)<.5:s['r']=1 # çimdeki renkli merdiven, src/world/renkli.js çizer
Hf=lambda x,y:map_coordinates(H,[(np.asarray(y)-Y0)/CELL,(np.asarray(x)-X0)/CELL],order=1,mode='nearest')
# ---------------------------------------------------------------- uzaklık alanları ve sınıflar
rA=rasterD(A,2);rS=rasterD(S,2);rP=rasterD(P,2);rD=rasterD(D,2)
def sdf(m):s=(distance_transform_edt(~m)-distance_transform_edt(m))/2;s=np.where(s>0,s-.25,s+.25);return s.reshape(GY,2,GX,2).mean((1,3))
_pr=np.random.default_rng(1);_t=sdf(rA);_L=unary_union([g.exterior for g in geo(A)]);_q=[_L.interpolate(v) for v in _pr.uniform(0,_L.length,1500)];_v=[_t[int(Y0+GY-p.y),int(p.x-X0)]-(lambda c:(-1 if A.contains(c) else 1)*c.distance(A.boundary))(Point(X0+int(p.x-X0)+.5,Y0+GY-int(Y0+GY-p.y)-.5)) for p in _q if X0+2<p.x<X0+GX-2 and Y0+2<p.y<Y0+GY-2]
log('raster payı: ortalama %.3f m, sapma %.3f m'%(np.mean(_v),np.std(_v)))
sA=sdf(rA);sU=sdf(rA|rS|rP);log('uzaklık alanları')
rough=[P_(pts(w)) for w in W.values() if w.get('tags',{}).get('natural')=='wood' and len(pts(w))>3]
px=lambda q:Polygon([(-189+(a-545)*2.13,87-(b-346)*2.13) for a,b in q])
forest=[px([(604,75),(640,40),(720,22),(840,30),(900,60),(975,110),(985,150),(955,165),(880,180),(800,215),(748,222),(738,210),(715,212),(700,262),(676,262),(676,200),(660,178),(622,172),(606,130)]),
 px([(296,250),(330,260),(372,240),(405,262),(420,330),(448,352),(470,372),(440,400),(420,470),(400,440),(352,372),(318,330)]),px([(480,60),(560,70),(560,120),(500,140),(455,180),(420,190),(430,150)]),
 Polygon([(-230,520),(-120,470),(60,430),(240,400),(420,390),(600,470),(740,560),(740,700),(560,640),(380,660),(200,690),(60,700),(-60,690),(-150,640),(-215,590)]),
 Polygon([(-455,325),(-430,250),(-425,170),(-400,110),(-345,50),(-290,20),(-330,-20),(-420,60),(-480,170),(-520,280)]),
 Polygon([(620,200),(740,330),(740,520),(640,440),(560,380),(500,300),(470,230),(520,120)]),
 Polygon([(98,272),(100,236),(122,212),(150,206),(158,226),(150,262),(166,300),(140,330),(78,300)])]+rough
FU=unary_union([f.buffer(0) for f in forest]).intersection(BOX)
rW=rasterD(FU,1);rT=rasterD(unary_union(pitch),1)
cls=np.zeros((GY,GX),np.uint8);m1=lambda m:m.reshape(GY,2,GX,2).mean((1,3))>.5
cls|=np.where(m1(rA),1,0).astype(np.uint8)|np.where(m1(rP|rS),2,0).astype(np.uint8)|np.where(rW,4,0).astype(np.uint8)|np.where(m1(rD),8,0).astype(np.uint8)|np.where(m1(rS),16,0).astype(np.uint8)|np.where(rasterD(unary_union(water),1),32,0).astype(np.uint8)|np.where(rT,64,0).astype(np.uint8)|np.where(rasterD(BU.buffer(.6),1),128,0).astype(np.uint8)
# kaba asfalt kenarı: bordürsüz yolların toprak banketi
sh=unary_union([buf(r,2.2) for r in hard if r['h'] in('trunk','trunk_link','motorway','tertiary','primary_link')]).intersection(BOX).difference(A).difference(S)
g2=lambda m,k:gaussian_filter(m.astype(np.float32),k)
R_=np.maximum(g2(rA,.8),g2(rD|rasterD(sh,2),1.6)*.95);G_=np.maximum(np.maximum(g2(rP|rS,.8),np.repeat(np.repeat(rT,2,0),2,1)),g2(rD|rasterD(sh,2),1.6)*.95);B_=np.repeat(np.repeat(g2(rW,5),2,0),2,1)
Image.fromarray((np.stack([R_,G_,B_],-1).clip(0,1)*255).astype(np.uint8)).save('public/splat.png');log('zemin boyası')
# ---------------------------------------------------------------- örgüler
TILE=100
def tiles(ge,c):
    out=[];parts=[p for p in getattr(ge,'geoms',[ge]) if p.geom_type=='Polygon'];tr=shapely.STRtree(parts)
    for tx in range(math.floor(X0/TILE),math.ceil((X0+GX)/TILE)):
        for ty in range(math.floor(Y0/TILE),math.ceil((Y0+GY)/TILE)):
            b=box(tx*TILE,ty*TILE,(tx+1)*TILE,(ty+1)*TILE);l=tr.query(b,predicate='intersects')
            if not len(l):continue
            V={};I=[];vv=[]
            def vid(x,y):
                k=(round(x*1000),round(y*1000))
                if k not in V:V[k]=len(vv);vv.append((x,y))
                return V[k]
            sub=unary_union([parts[i].intersection(b) for i in l])
            n=TILE//c;cx,cy=np.meshgrid(tx*TILE+np.arange(n)*c,ty*TILE+np.arange(n)*c);bx=shapely.box(cx.ravel(),cy.ravel(),cx.ravel()+c,cy.ravel()+c);shapely.prepare(sub);full=shapely.contains(sub,bx);hit=shapely.intersects(sub,bx)
            for q in bx[full]:
                x,y,X,Y=q.bounds;a,b2,c2,d2=vid(x,y),vid(X,y),vid(X,Y),vid(x,Y);I+=[a,b2,c2,a,c2,d2]
            for g in shapely.intersection(sub,bx[hit&~full]):
                for p in getattr(g,'geoms',[g]):
                    if p.geom_type!='Polygon' or p.area<1e-4:continue
                    for t in shapely.constrained_delaunay_triangles(p).geoms:
                        k=list(t.exterior.coords)[:3]
                        if (k[1][0]-k[0][0])*(k[2][1]-k[0][1])-(k[1][1]-k[0][1])*(k[2][0]-k[0][0])<0:k=k[::-1]
                        I+=[vid(*q) for q in k]
            if I:out.append((np.array(vv,np.float32),np.array(I,np.uint32)))
    return out
bin_=bytearray();meta={}
def put(a):
    while len(bin_)%4:bin_.append(0)
    o=len(bin_);bin_.extend(a.tobytes());return[o,int(a.size)]
# taş yol arazi ızgarasıyla aynı köşelerde (CELL) üçgenlenir: ikisi aynı yükseklik alanını izler, çim taşın üstüne çıkamaz
for nm,ge,c in(('asphalt',A,5),('walk',S,CELL),('pave',P,CELL),('pitch',unary_union(pitch),20)):
    T=tiles(ge,c);meta[nm]=[put(v)+put(i) for v,i in T]
    log(nm,len(T),'karo',sum(len(i) for _,i in T)//3,'üçgen')
# bordür: asfaltın kaldırım/çim tarafı; otoyol, toprak yol ve plazalar hariç
cz=unary_union([buf(r,1.2) for r in hard if r['h'] in CURBH]+[p.buffer(1.2) for p in parks]+[c.buffer(1.2) for c,_ in ceps]).difference(unary_union([buf(r,1.4) for r in hard if r['h'] in('motorway','trunk','trunk_link','primary_link')]+[D.buffer(.8)]+[a.buffer(1.5) for a in apron])).difference(BU.buffer(1))
def lines(g):
    if g.is_empty:return[]
    m=shapely.line_merge(g) if g.geom_type!='LineString' else g
    return[l for l in getattr(m,'geoms',[m]) if l.geom_type=='LineString' and l.length>1]
def putlines(L,orient=None):
    P_=[];O=[0]
    for l in L:
        l=l.segmentize(5);c=np.array(l.coords)
        P_.append(c);O.append(O[-1]+len(c))
    return put(np.concatenate(P_).astype(np.float32))+put(np.array(O,np.uint32))
def orient(L,ge):                             # asfalt solda kalsın
    shapely.prepare(ge);o=[]
    for l in L:
        votes=0
        for f in(.21,.5,.77):
            m=l.interpolate(f,normalized=True);m2=l.interpolate(min(1,f+.02),normalized=True);dx,dy=m2.x-m.x,m2.y-m.y;q=math.hypot(dx,dy) or 1;votes+=1 if ge.contains(Point(m.x-dy/q*.15,m.y+dx/q*.15)) else -1
        o.append(l if votes>0 else l.reverse())
    return o
cb=orient(lines(A.boundary.intersection(cz)),A);meta['curb']=putlines(cb)
sk=orient(lines(unary_union([S,A]).boundary.difference(cz.buffer(-.6)).difference(P.buffer(.06))),unary_union([A,S]));meta['skirt']=putlines(sk);log('bordür %.0f m'%sum(l.length for l in cb))
ml=[r for r in hard if r['h']=='motorway'];rail=unary_union([r['l'].buffer(r['w']/2+1.3) for r in ml]).boundary.difference(unary_union([buf(r,1.6) for r in hard if r['h']!='motorway'])).intersection(IN)
RAIL=[f2_ for f2_ in[[[round(x,2),round(y,2)] for x,y in l.simplify(.1).segmentize(16).coords] for l in lines(rail) if l.length>8]]
PYL=[[round(v,1) for v in xy(k)] for k,e_ in N.items() if (e_.get('tags') or {}).get('power')=='tower' and IN.contains(Point(xy(k)))]
# ---------------------------------------------------------------- yol ağı (yol tarifi) ve rotalar
idx={};nodes=[];edges=[];adj=collections.defaultdict(list)
def nid(n):
    if n not in idx:idx[n]=len(nodes);nodes.append(xy(n))
    return idx[n]
for r in roads:
    if r['h']=='motorway':continue
    for a,b in zip(r['n'],r['n'][1:]):
        i,j=nid(a),nid(b);l=math.dist(nodes[i],nodes[j]);edges.append([i,j,1 if r['h']=='track' else 0]);c=l*(3 if r['h']=='track' else 1);adj[i].append((j,c,r['w'],r['h']));adj[j].append((i,c,r['w'],r['h']))
NA=np.array(nodes);nt=cKDTree(NA)
comp=np.full(len(nodes),-1);cid=0
for i in range(len(nodes)):
    if comp[i]<0:
        st=[i];comp[i]=cid
        while st:
            u_=st.pop()
            for v,*_ in adj[u_]:
                if comp[v]<0:comp[v]=cid;st.append(v)
        cid+=1
main=collections.Counter(comp).most_common(1)[0][0];log('yol ağı',len(nodes),'düğüm, ana parça',int((comp==main).sum()),'kopuk',[(int(k),v,[round(q) for q in nodes[int(np.argmax(comp==k))]]) for k,v in collections.Counter(comp).most_common(12)[1:]])
def near(p):
    for i in nt.query(p,k=60)[1]:
        if comp[i]==main:return int(i)
def path(a,b,ban=()):
    D_={a:0};pr={};q=[(0,a)]
    while q:
        c,u_=heapq.heappop(q)
        if u_==b:break
        if c>D_[u_]:continue
        for v,l,*_ in adj[u_]:
            k=c+l*(1.15 if(min(u_,v),max(u_,v)) in ban else 1)
            if k<D_.get(v,1e18):D_[v]=k;pr[v]=u_;heapq.heappush(q,(k,v))
    p=[b]
    while p[-1]!=a:p.append(pr[p[-1]])
    return p[::-1]
def route(nm,way,start,desc):
    ban=set();p=[];ns=[near(q) for q in way]
    for a,b in zip(ns,ns[1:]+ns[:1]):
        s=path(a,b,ban);ban|={(min(u_,v),max(u_,v)) for u_,v in zip(s,s[1:])};p+=s[:-1]
    dup=len(p)-len(set(p));L=np.array([nodes[i] for i in p+p[:1]]);wd=[]
    for a,b in zip(p,p[1:]+p[:1]):wd.append(min(w_ for v,_,w_,_ in adj[a] if v==b))
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];n=int(round(s[-1]));t=np.linspace(0,s[-1],n,endpoint=False);Q=np.c_[np.interp(t,s,L[:,0]),np.interp(t,s,L[:,1])];wv=np.array(wd)[np.clip(np.searchsorted(s,t,side='right')-1,0,len(wd)-1)]
    Q=gaussian_filter1d(Q,4.2,axis=0,mode='wrap');wv=-gaussian_filter1d(-np.minimum.reduce([np.roll(wv,k) for k in range(-6,7)]),4,mode='wrap')
    for sg in(6,8,10,12):
        T1=np.roll(Q,-1,0)-np.roll(Q,1,0);a=np.unwrap(np.arctan2(T1[:,1],T1[:,0]));k1=np.abs(np.roll(a,-2)-np.roll(a,2));k1=np.minimum(k1,np.abs(2*math.pi-k1))/4
        m1=gaussian_filter1d(np.maximum.reduce([np.roll((k1>1/9.5)*1.,q) for q in range(-14,15)]),4,mode='wrap')[:,None];Q=Q*(1-m1)+gaussian_filter1d(Q,sg,axis=0,mode='wrap')*m1
    L=np.r_[Q,Q[:1]];s=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))];LEN=s[-1];n=int(round(LEN/2));t=np.linspace(0,LEN,n,endpoint=False);Q=np.c_[np.interp(t,s,L[:,0]),np.interp(t,s,L[:,1])];wv=np.interp(t,s[:-1],wv)
    # yarı genişlik: iki yandaki asfalt kenarına gerçek uzaklık
    T_=np.roll(Q,-1,0)-np.roll(Q,1,0);T_/=np.hypot(*T_.T)[:,None];k=np.abs(np.gradient(np.unwrap(np.arctan2(T_[:,1],T_[:,0])),2))
    cepte=shapely.distance(unary_union([c for c,_ in ceps]),shapely.points(Q[:,0],Q[:,1]))<9
    def edge(sgn):
        o=np.full(n,2.0)
        for dd_ in np.arange(2,7.01,.25):
            x,y=Q[:,0]-T_[:,1]*sgn*dd_,Q[:,1]+T_[:,0]*sgn*dd_;a=map_coordinates(sA,[(Y0+GY-y)-.5,(x-X0)-.5],order=1);o=np.where((a<0)&(o>=dd_-.26),dd_,o)
        return np.minimum(o,wv/2+np.where(cepte,-.35,1.6)) # park ceplerindeki araçlara doğru açılma
    l=edge(1);r=edge(-1)
    f=lambda a:-gaussian_filter1d(-np.minimum.reduce([np.roll(a,q) for q in range(-3,4)]),2,mode='wrap')
    l,r=f(l),f(r);h=Hf(Q[:,0],Q[:,1]);si=int(np.argmin(np.hypot(Q[:,0]-start[0],Q[:,1]-start[1])))
    Q,l,r,h=[np.roll(a,-si,0) for a in(Q,l,r,h)]
    log('rota',nm,'%.0f m'%LEN,'kot farkı %.0f m'%(h.max()-h.min()),'dar %.1f m'%(l+r).min(),'viraj R=%.0f'%(1/k.max()),'tekrar',dup)
    return{'n':nm,'d':desc,'len':round(LEN,3),'climb':round(float(h.max()-h.min())),'p':[[round(float(a),2),round(float(b),2),round(float(c),2),round(float(d1),2),round(float(d2),2)] for(a,b),c,d1,d2 in zip(Q,h,l,r)]}
RT=[route('Kampüs çevresi',[(-190,111),(107,125),(290,216),(405,40),(300,-160),(60,-280),(-210,-280),(-309,-100),(-275,15)],(-40,107),'Göbekten yurtların önüne, SUNUM ve otoparklardan geri. Klasik halka.'),
 route('Göl turu',[(-275,15),(-400,130),(-470,340),(-145,440),(-57,230),(-140,100),(-190,111)],(-425,250),'Spor merkezi, halı saha, SUCool ve Basancı Göleti kıyısı.'),
 route('Büyük kampüs',[(-275,15),(-400,130),(-470,340),(-145,440),(-57,230),(-190,111),(-214,87),(-190,62),(107,125),(290,216),(405,40),(300,-160),(60,-280),(-210,-280),(-309,-100)],(-425,250),'Göl ve ana halka tek turda.')]
RT+=[route('Opet kaçamağı',[(-190,111),(107,125),(290,216),(405,40),(300,-160),(60,-280),(-210,-280),(-307,-155),(-312,-147),(-392,-224),(-388,-275),(-344,-355),(-285,-370),(-289,-437),(-385,-300),(-388,-262),(-360,-215),(-307,-155),(-309,-100),(-275,15)],(-40,107),'Halka, ana kapı, Opet pompalarının arasından geçiş ve geri dönüş.'),
 route('Tekel seferi',[(-309,-100),(-312,-147),(-398,-224),(-600,220),(-720,520),(-860,900),(-640,1110),(-428,1145),(-440,1085),(-410,1030),(-490,890),(-525,615),(-690,530),(-630,262),(-470,340),(-400,130),(-275,15)],(-425,250),'Kampüsten Üniversite ve Demokrasi caddeleriyle SU Tekel’e, mahalle içinden geri.'),
 route('Orman rallisi',[(107,125),(290,216),(405,40),(300,-160),(195,-256),(212,-288),(450,-60),(674,245),(622,435),(400,690),(20,733),(-135,650),(-230,555),(-152,443),(-57,230),(-190,111),(-214,87),(-190,62)],(-40,107),'Çit boyu ve orman içi toprak yollar. En uzun ve en kaygan tur.')]
JS={'box':[X0,Y0,GX,GY],'cell':CELL,'campus':[[round(a),round(b)] for a,b in pts(W[99141973])]}
# ---------------------------------------------------------------- bina sınıfları
ACA={'FASS','FENS','FMAN','SL','University Center','SUSAM 2','FASSHANE','Security Center'}
def classify(b):
    t=b['t'];nm=t.get('name','');k=t['building'];c=b['g'].centroid;i=b['i']
    if i==173306621:return'sport',0
    if i==173306622:return'show',0
    if nm=='SUNUM':return'sunum',2
    if nm=='Information Center':return'library',3
    if nm=='University Center':return'uc',2
    if nm=='FASSHANE':return'fasshane',1
    if i==339366979:return'academic',2
    if 'Amfitiyatrosu' in nm:return'amphi',1
    if i in(1105009931,1105009932):return'gatewall',1
    if i==339357743:return'gatehouse',1
    if i==1421046465:return'opetshop',2
    if i in(1421046466,1421046468):return'opetroof',1
    if nm in('SU TEKEL','BEREKET 2'):return'shop',4
    if nm=='Pizzabulls':return'pizza',1
    if i==339366980:return'rotunda',1
    if k=='roof':return'canopy',1
    if k=='greenhouse':return'greenhouse',1
    inc=CAMP.contains(c)
    if nm in ACA or(k=='university' and nm not in('D2',)and i not in(339350647,)):return'academic',{'Security Center':1,'FASSHANE':1}.get(nm,3 if b['g'].area>600 else 1)
    if k in('dormitory','kindergarten') or 'Lojman' in nm or nm in('D2','D1A','B13',"Rector's Residence"):return'dorm',{'D2':2,'D1A':2,"Rector's Residence":2}.get(nm,1 if k=='kindergarten' else 2 if 'Lojman' in nm else 3)
    if inc:return'generic',1 if b['g'].area<250 else 2
    if b.get('fill') or b.get('man'):return'apt',4
    if b['g'].area>650:return'industrial',2
    if c.y>760 and c.x>-460:return'apt',3
    return'house',2
# mahallede OSM'de çizilmemiş parsellere sokak boyunca apartman yerleştir (temsili)
rng=np.random.default_rng(5);occ=[b['g'].buffer(2.5) for b in blds];tr=shapely.STRtree(occ);fill=[];ftr=[];zone=TOWN.buffer(-4).intersection(box(-460,985,200,1352));au=A.union(D);shapely.prepare(au);shapely.prepare(zone);pks=unary_union([p.buffer(2) for p in areas(lambda t:t.get('leisure') in('park','pitch') or t.get('amenity') in('school','place_of_worship') or t.get('landuse')=='industrial')])
for r in hard:
    if r['h'] not in('residential','tertiary') or not r['l'].intersects(zone):continue
    L=r['l'].length;s=8
    while s<L-8:
        a=r['l'].interpolate(s);b=r['l'].interpolate(s+1);tx,ty=b.x-a.x,b.y-a.y;wd_=rng.uniform(12,17);dp=rng.uniform(11,14)
        for sd in(1,-1):
            o=r['w']/2+3.4;c=[(a.x+tx*u_-ty*sd*v,a.y+ty*u_+tx*sd*v) for u_,v in((-wd_/2,o),(wd_/2,o),(wd_/2,o+dp),(-wd_/2,o+dp))];g=Polygon(c).buffer(0)
            if not zone.contains(g) or g.distance(au)<1.6 or g.intersects(pks) or len(tr.query(g,predicate='intersects')) or any(g.intersects(f) for f in ftr[-400:]):continue
            if rng.random()<.86:fill.append({'g':g,'t':{'building':'apartments','building:levels':str(int(rng.integers(3,6)))},'i':0,'fill':1});ftr.append(g.buffer(2.6))
        s+=6
log('temsili apartman',len(fill));blds+=fill
out=[];f2=lambda r:[[round(a,2),round(b,2)] for a,b in r]
for b in blds:
    st,lv=classify(b);p=shapely.simplify(b['g'],.06);nm=b['t'].get('name','');lv=int(float(b['t'].get('building:levels',lv))) if st not in('sport','show') else 0
    if st=='dorm' and lv==3 and nm!='Sabancı Lojmanları':lv=4 # yurtlar 4 katlı (Street View, Nisan 2023)
    ov=p.intersection(unary_union([buf(r) for r in hard if r['l'].distance(p)<r['w']/2])).area if st not in('canopy','opetroof') else 0
    if ov>4:print('   yolla kesişen bina',b['i'],nm,st,'%.0f m²'%ov,[round(q) for q in p.centroid.coords[0]])
    o=list(p.exterior.coords)[:-1];o=o if p.exterior.is_ccw else o[::-1];hs=[(list(h.coords)[:-1] if not h.is_ccw else list(h.coords)[:-1][::-1]) for h in p.interiors];out.append({'n':nm,'s':st,'l':lv,'o':f2(o),'h':[f2(h) for h in hs],**({'f':1} if b.get('fill') else {})})
c=np.mean(np.array(pts(W[ROUND])),0)
VT={'motorway':3,'trunk':2,'trunk_link':2,'primary':2,'primary_link':2}
ex=lambda p:[x for x in([list(map(lambda v:round(v,2),q)) for q in p])]
rl=[]
for r in chains:
    g=r['l'].intersection(BOX).difference(BU.buffer(-.4)) # binanın içine giren çıkmaz uçlar kesilir
    for l in getattr(g,'geoms',[g]):
        if l.geom_type=='LineString' and l.length>3:rl.append({'w':r['w'],'k':3 if r['h']=='motorway' else 2 if r['h'] in('trunk','primary','trunk_link','primary_link') else 0 if r['h']!='track' else 9,'h':r['h'],'c':int(r['camp']),'o':int(r['one'] or r['h'] in('trunk','motorway','primary')),'p':f2(l.simplify(.03).segmentize(6).coords)})
bl=[]                                         # harita sınırında biten yollar
for r in chains:
    for g in getattr(r['l'].intersection(BOX.exterior),'geoms',[r['l'].intersection(BOX.exterior)]):
        if g.is_empty or g.geom_type!='Point':continue
        s=r['l'].project(g);a=r['l'].interpolate(max(0,s-14));b=r['l'].interpolate(min(r['l'].length,s+14));m_=a if IN.contains(a) else b;o_=b if m_ is a else a;bl.append([round(m_.x,1),round(m_.y,1),round(math.atan2(o_.y-m_.y,o_.x-m_.x),3),r['w'],int(r['h']=='motorway')])
H16=np.round((H[::-1]-26)*500).clip(-32767,32767).astype(np.int16)
JS.update({'cep':CEPL,'rail':RAIL,'pylon':PYL,'roundabout':[round(float(c[0]),2),round(float(c[1]),2),24.5],'routes':RT,'buildings':out,'roads':rl,'closed':bl,'foot':[{'w':q['w'],'k':q['h'],'p':f2(q['p'])} for q in foot if LineString(q['p']).intersects(IN)],
 'stair':STAIR,'parking':[f2(p.exterior.coords[:-1]) for p in parks if IN.contains(p)],'servis':SERVIS,'water':lakes,'pitch':[f2(p.exterior.coords[:-1]) for p in pitch],'forest':[f2(p.exterior.simplify(1).coords[:-1]) for p in getattr(FU,'geoms',[FU])],
 'nodes':[[round(a,1),round(b,1)] for a,b in nodes],'edges':edges,'mesh':meta,'H':put(H16),'sA':put(np.round(sA*20).clip(-127,127).astype(np.int8)),'sU':put(np.round(sU*20).clip(-127,127).astype(np.int8)),'cls':put(cls)})
json.dump(JS,open('public/campus.json','w'),separators=(',',':'),ensure_ascii=False);builtins.open('public/map.bin','wb').write(bin_)
log(collections.Counter(b['s'] for b in out),{f:'%d KB'%(os.path.getsize('public/'+f)//1024) for f in('campus.json','map.bin','splat.png')},'kapalı uç',len(bl))
