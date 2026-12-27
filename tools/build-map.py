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
log('kırpılan bina',kirp)
BU=unary_union([b['g'] for b in blds if b['t']['building']!='roof'])
# ---------------------------------------------------------------- alanlar
def areas(f): return[P_(pts(w)) for w in W.values() if len(pts(w))>3 and f(w.get('tags',{})) and Polygon(pts(w)).buffer(0).intersects(BOX)]
water=[g for g in areas(lambda t:t.get('natural')=='water') if IN.contains(g)]
# gölün kuzeybatı kıyısı: uydu görüntüsünden ölçülen çizgi (SUCool'a OSM'dekinden 9-20 m daha yakın)
SHORE=[(-280.6,293.3),(-267.3,301.3),(-257.9,306.7),(-251.8,313.4),(-248,324),(-246.4,333.4),(-241.9,341.4),(-237.9,349.4),(-236.6,356),(-229.9,362.8),(-219.2,368.1),(-203.2,381.5),(-192.5,392.1),(-181.8,402.8),(-173.8,409.5),(-161.8,414.8),(-150,416.5)]
water=[P_(g.union(P_(SHORE+[(-150,340),(-230,290)]))) if g.area>20000 and g.contains(Point(-200,300)) else g for g in water]
parks=areas(lambda t:t.get('amenity')=='parking');pitch=[g for g in areas(lambda t:t.get('leisure')=='pitch') if IN.contains(g)]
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
AKA={4809141,4809176,4808700,840492223,339366985,339355593,339366979,339364950}
YURT={339370483,339370485,339370491,339370492,339372956,339372957,339372958,339372968,339372969,339372971,339374519,339374520,339374529,339374530,339374533,339374534,339374535,339374536,339374537,339374538,549545797,1420944145,1481402690}
_fm=lambda q:P_([(-5.4+.95292*u-.30314*v,2.8+.30314*u+.95292*v) for u,v in q])   # FMAN'ın eksenleri; güney revakının önü doğrudan çim (Street View)
apr=unary_union([b['g'].buffer(4.5,join_style='mitre',mitre_limit=1.5) if b['i'] in AKA else b['g'].buffer(1.8,join_style='mitre',mitre_limit=1.5) if b['i'] in YURT else b['g'].buffer(3.2 if b['t']['building'] in('university',) or b['t'].get('name') in('SUSAM 2','D2','D1A') else 1.3) for b in blds if CAMP.contains(b['g'].centroid)])
apr=apr.difference(_fm([(5,-7),(74.5,-7),(74.5,-.05),(5,-.05)]))
TARH=[P_([(-343.9,179.5),(-316.4,188),(-312,173),(-339,164.4)]),P_([(-302.8,191.7),(-275,200.6),(-270.9,185.4),(-297.9,177.2)])] # iki salonun arasındaki çitli çim tarhlar (uydu)
plaza=[obpark,P_([(20.6,-151.2),(27.3,-149.4),(23.2,-134.6),(16.5,-136.4)]),P_([(146,-24),(151,-14),(147,3),(152,6),(166,6),(172,-12),(168,-30),(153,-33)]),P_([(29,-156),(46,-150),(41,-131),(24,-137)]),Point(92,231).buffer(4.2),P_([(-134,-96),(-108,-94),(-108,-113),(-128,-114)]),P_([(-84.2,-108.3),(-93.1,-121.7),(-85.3,-131.7),(-80.3,-142.8),(-71.4,-140.6),(-80.3,-107.2)]),Point(241,27).buffer(24),Point(121.8,-5.7).buffer(34),LineString([(88,19),(131,22),(224,25)]).buffer(4.6),P_([(99,-29),(116,-37),(112,-47),(104,-46),(92,-37)]),P_([(-352,194),(-349,197),(-280,219),(-268,205),(-262,172),(-250,165),(-262,112),(-300,95),(-330,150),(-342,162),(-346,178)]).difference(unary_union(TARH)),P_([(-385,-222),(-362,-203),(-350,-215),(-372,-236)]),P_([(8,-318),(36,-311),(34,-296),(6,-303)]),LineString([(-36,555),(-46,566),(-56,572)]).buffer(1.1)]
P=unary_union([LineString(f['p']).buffer(f['w']/2,quad_segs=4) for f in foot]+[apr]+plaza).intersection(BOX).difference(A).difference(S).difference(BU).difference(WU).difference(D).buffer(-.05).buffer(.05).simplify(.05)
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
_rv=unary_union([b['g'].intersection(b['g'].boundary.buffer(4.2)) for b in blds if b['i'] in AKA]+[b['g'] for b in blds if b['t'].get('name')=='FASSHANE']+[KREV]).difference(unary_union([A,S,WU]));P=unary_union([P,_rv.buffer(.03).difference(unary_union([A,S]))]);P=unary_union([g for g in geo(P) if g.area>.5])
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
    # merdivenin altı basamakların 12 cm altında; dibinde batı meydanı 28,2, güneye doğru bugünkü kota karışır
    z=np.interp(u,[U0-.4,U1,U2,U3],[ALT,Z1-.12,Z1-.12,UST-.12]);z=np.where(u>U3+.6,UST,z)
    k=sm((u-U0+9)/8)*sm((v+17+6*(u>U3))/5)*sm((9-v)/6)*sm((74-u)/14);k=np.where(u<U0,k*sm((v+15)/12),k)
    # güneyde kubbeli bölümün duvarı: Starbucks kapısının önü (x 146) bugünkü kotunda kalır
    k*=1-sm((u-46)/8)*sm((-17-v)/7)
    ym=np.full(NY*NX,99.);ym[np.flatnonzero(ok)]=e;k*=np.clip((ym.reshape(NY,NX)-1.2)/5,0,1);f=(z-H)*k;H=H+f
    log('Üniversite Merkezi üst meydanı: %d hücre, en çok %.2f m'%((np.abs(f)>.05).sum(),np.abs(f).max()))
    P2=lambda a,b,h:[round(float(o[0]+d_[0]*a-d_[1]*b),2),round(float(o[1]+d_[1]*a+d_[0]*b),2),round(h,2)]
    STAIR=[s for s in STAIR if not(94<s['p'][0][0]<108 and 9<s['p'][0][1]<17)] # yokuşun eski üç basamağı
    # güney kenarı (g) kubbeli bölümün eğik duvarını izler: parça parça daralır, yoksa basamaklar içerideki koridora taşar. Sondaki düz taş 2 m'lik arazi ızgarasının yuvarladığı ağzı örter
    UA=U0+(U1-U0)*.6;ZA=ALT+(Z1-ALT)*.6
    for a,b,za,zb,g in((U0,UA,ALT,ZA,-14.5),(UA,U1,ZA,Z1,-13.6),(U1,U2,Z1,Z1,-13.35),(U2,U3,Z1,UST,-12.85),(U3,U3+2.4,UST-.04,UST-.04,-12.3)):
        m=(g-.2)/2;STAIR.append({'w':round(-.2-g,2),**({'d':1} if za==zb else {}),'p':[P2(a,m,za),P2(b,m,zb)]})
STAIR=yayaKot();otoparkKot();fmanKot();umKot()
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
 'stair':STAIR,'parking':[f2(p.exterior.coords[:-1]) for p in parks if IN.contains(p)],'water':lakes,'pitch':[f2(p.exterior.coords[:-1]) for p in pitch],'forest':[f2(p.exterior.simplify(1).coords[:-1]) for p in getattr(FU,'geoms',[FU])],
 'nodes':[[round(a,1),round(b,1)] for a,b in nodes],'edges':edges,'mesh':meta,'H':put(H16),'sA':put(np.round(sA*20).clip(-127,127).astype(np.int8)),'sU':put(np.round(sU*20).clip(-127,127).astype(np.int8)),'cls':put(cls)})
json.dump(JS,open('public/campus.json','w'),separators=(',',':'),ensure_ascii=False);builtins.open('public/map.bin','wb').write(bin_)
log(collections.Counter(b['s'] for b in out),{f:'%d KB'%(os.path.getsize('public/'+f)//1024) for f in('campus.json','map.bin','splat.png')},'kapalı uç',len(bl))
