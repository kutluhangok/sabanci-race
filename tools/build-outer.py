"""Harita kutusunun dışında görünen uzak çevre: OSM'deki gerçek yollar ve binalar, sanayi/konut alanlarında temsilî binalar.
Çıktı: public/outer.json. Bu bölgeye araçla girilmez; yalnızca ufuk boş görünmesin diye çizilir."""
import json,math,collections
import numpy as np
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import STRtree,make_valid
X0,Y0,GX,GY=-960,-640,1720,2000;BOX=box(X0,Y0,X0+GX,Y0+GY);LIM=BOX.buffer(4200)
# önce tools/build-south.py çalışır: sürülebilen güney yolları burada çizilmez
_s=json.load(open('public/guney.json'));COR=make_valid(Polygon(_s['cor'][0],_s['cor'][1:]));REG=box(-960,-3400,2360,-640)
d=json.load(open('data/raw/osm.json'))['elements']+json.load(open('data/raw/osm-guney.json'))['elements'];LA,LO=40.8915,29.3785;KX=111320*math.cos(math.radians(LA));KY=110950
N={e['id']:((e['lon']-LO)*KX,(e['lat']-LA)*KY) for e in d if e['type']=='node'};W=list({e['id']:e for e in d if e['type']=='way'}.values())
P=lambda w:[N[n] for n in w['nodes'] if n in N]
WD={'motorway':15,'motorway_link':7,'trunk':9.5,'trunk_link':6.5,'primary':8.2,'primary_link':6.5,'secondary':8,'secondary_link':6,'tertiary':8.5,'tertiary_link':6,'unclassified':7.2,'residential':6.6,'service':6,'living_street':5.5,'track':3.6}
deg=collections.Counter(n for w in W if w.get('tags',{}).get('highway') in WD for n in set(w['nodes']))
rng=np.random.default_rng(9);roads=[]
def smooth(p):
    l=LineString(p)
    n=max(2,int(l.length/9));q=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)])
    for _ in range(3):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    return q
for w in W:
    h=w.get('tags',{}).get('highway')
    if h not in WD or w['tags'].get('tunnel'):continue
    p=P(w)
    if len(p)<2 or BOX.contains(LineString(p)):continue
    # ucu boşta kalan yolu ufka doğru uzat
    for end in(0,-1):
        n=w['nodes'][end]
        if deg[n]>1 or n not in N or BOX.buffer(4).contains(Point(N[n])) or h in('service','track'):continue
        
        if REG.contains(Point(p[end])) or WD[h]<6.5 and p[end][1]<-640:continue
        a=np.array(p[end]);b=np.array(p[1 if end==0 else -2]);v=(a-b)/max(np.hypot(*(a-b)),1e-6);L=2200 if WD[h]>9 else 700;ang=math.atan2(v[1],v[0]);ad=[]
        turn=rng.uniform(-.05,.05)
        for k in range(int(L/60)):
            ang+=turn+rng.uniform(-.03,.03);a=a+60*np.array([math.cos(ang),math.sin(ang)])
            if BOX.buffer(120).contains(Point(a)):break
            ad.append(tuple(a))
        p=ad[::-1]+p if end==0 else p+ad
    g=LineString(smooth(p)).difference(BOX.buffer(-1)).intersection(LIM).difference(COR.buffer(1.5))
    if h=='motorway':g=g.difference(REG)
    for l in getattr(g,'geoms',[g]):
        if l.geom_type=='LineString' and l.length>6:roads.append((WD[h],3 if h=='motorway' else 9 if h=='track' else 0,l))
RB=unary_union([l.buffer(w/2+3.5) for w,k,l in roads]+[COR.buffer(6)]+[LineString([q[:2] for q in p]).buffer(13) for p in _s['mw']]);occ=[];out=[]
def put(g,t,h):
    r=g.minimum_rotated_rectangle;c=list(r.exterior.coords);a=np.array(c[0]);b=np.array(c[1]);e=np.array(c[2]);l=np.hypot(*(b-a));w=np.hypot(*(e-b));u=(b-a) if l>=w else (e-b);m=(a+e)/2
    out.append([round(float(m[0]),1),round(float(m[1]),1),round(float(max(l,w)),1),round(float(min(l,w)),1),round(math.atan2(u[1],u[0]),3),round(h,1),t]);occ.append(r.buffer(2))
for w in W:
    t=w.get('tags',{});p=P(w)
    if 'building' not in t or len(p)<4:continue
    g=Polygon(p).buffer(0)
    if g.is_empty or g.area<30 or BOX.buffer(-9).contains(g) or COR.buffer(4).intersects(g) or not LIM.contains(g):continue
    if any(math.dist(q,(g.centroid.x,g.centroid.y))<26 for q in((_s['mcd']['c'],_s['ak']['c']))):continue
    lv=t.get('building:levels');k=0 if g.area>420 or t['building'] in('industrial','warehouse') else 1 if t['building'] in('apartments','residential') else 2;put(g,k,float(lv)*3.1 if lv and lv.isdigit() else 9 if k==0 else 14 if k==1 else 6.4)
real=len(out)
ind=[];res=[]
for w in W:
    t=w.get('tags',{});p=P(w)
    if len(p)<4 or t.get('landuse') not in('industrial','commercial','residential'):continue
    g=Polygon(p).buffer(0).difference(BOX.buffer(12)).intersection(LIM)
    if not g.is_empty:(res if t['landuse']=='residential' else ind).append(g)
def fits(g):
    if RB.intersects(g) or BOX.buffer(14).intersects(g):return False
    return not any(o.intersects(g) for o in occ if abs(o.centroid.x-g.centroid.x)<90 and abs(o.centroid.y-g.centroid.y)<90)
def rect(x,y,l,w,a):
    c,s=math.cos(a),math.sin(a);return Polygon([(x+u*c-v*s,y+u*s+v*c) for u,v in((-l/2,-w/2),(l/2,-w/2),(l/2,w/2),(-l/2,w/2))])
def fill(g,step,lr,wr,t,hr,p,cap):
    mr=g.minimum_rotated_rectangle.exterior.coords;a=math.atan2(mr[1][1]-mr[0][1],mr[1][0]-mr[0][0]);x0,y0,x1,y1=g.bounds;n=0
    for y in np.arange(y0,y1,step):
        for x in np.arange(x0,x1,step):
            if n>=cap or rng.random()>p:continue
            X,Y=x+rng.uniform(-.25,.25)*step,y+rng.uniform(-.25,.25)*step;r=rect(X,Y,rng.uniform(*lr),rng.uniform(*wr),a)
            if g.contains(r) and fits(r):put(r,t,rng.uniform(*hr));n+=1
for g in ind:fill(g,58,(26,58),(18,36),0,(7.5,13),.8,45)
for g in res:fill(g,24,(12,18),(10,13),1,(9,17),.75,120)
# yol boyu yerleşim: kuzey ve batıda mahalle, güneyde sanayi, doğuda seyrek
seen=[]
for w,k,l in roads:
    if k or w<6.1 or w>8.6:continue
    s=20
    while s<l.length-20:
        q=l.interpolate(s);e=l.interpolate(s+1);D=BOX.distance(q)
        if D>18 and D<1900:
            town=q.y>1360 or (q.x<-960 and q.y>300);south=q.y<-640
            pr=.62 if town else .5 if south else .12
            for sd in(1,-1):
                if rng.random()>pr*(1-D/2600):continue
                a=math.atan2(e.y-q.y,e.x-q.x);big=south or rng.random()<.12;L_,W_=(rng.uniform(24,46),rng.uniform(16,28)) if big else (rng.uniform(11,18),rng.uniform(9,13));o=w/2+5+W_/2+rng.uniform(0,5)
                r=rect(q.x-math.sin(a)*o*sd,q.y+math.cos(a)*o*sd,L_,W_,a)
                if fits(r):put(r,0 if big else 1 if rng.random()<.62 else 2,rng.uniform(8,12) if big else rng.uniform(9,17) if town else 6.5)
        s+=26
f=lambda l:[[round(x,1),round(y,1)] for x,y in l.simplify(.25).segmentize(14).coords]
json.dump({'roads':[{'w':w,'k':k,'p':f(l)} for w,k,l in roads],'b':out,'ind':[[[round(x),round(y)] for x,y in q.exterior.simplify(3).coords[:-1]] for g in ind+res for q in getattr(g,'geoms',[g]) if q.area>800]},open('public/outer.json','w'),separators=(',',':'))
print('yol',len(roads),'%.0f km'%(sum(l.length for _,_,l in roads)/1000),'gerçek bina',real,'temsilî',len(out)-real,collections.Counter(b[6] for b in out))
