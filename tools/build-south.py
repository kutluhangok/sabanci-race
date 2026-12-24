"""Kampüsten McDonald's Şekerpınar'a ve Akademi Gurme'ye giden gerçek yollar (OSM), gidiş ve dönüş ayrı.
Girdi: data/raw/osm.json, osm-guney.json, elevation-guney.json, public/campus.json + map.bin. Çıktı: public/guney.json, public/guney.bin"""
import json,math,heapq,collections
import numpy as np,shapely
from shapely.geometry import LineString,Polygon,Point,box
from shapely.ops import unary_union
from scipy.interpolate import RectBivariateSpline
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import lsqr
from scipy.spatial import cKDTree
LA,LO=40.8915,29.3785;KX=111320*math.cos(math.radians(LA));KY=110950;BX,BY,GX,GY=-960,-640,1720,2000
RX0,RY0,RX1,RY1=-960,-3400,2360,-640;ST=10;NX=(RX1-RX0)//ST+1;NY=(RY1-RY0)//ST+1
D=json.load(open('data/raw/osm.json'))['elements']+json.load(open('data/raw/osm-guney.json'))['elements']
N={e['id']:((e['lon']-LO)*KX,(e['lat']-LA)*KY) for e in D if e['type']=='node'};W={e['id']:e for e in D if e['type']=='way'}
WD={'trunk':9.5,'trunk_link':7,'primary':8.2,'primary_link':7,'tertiary':8.5,'service':6.5}
OK={'trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','unclassified','residential','service'}
# --- kampüs haritasıyla ortak: arazi ve kenardaki yollar
m=json.load(open('public/campus.json'));raw=open('public/map.bin','rb').read();o,n=m['H'];CH=(np.frombuffer(raw,np.int16,n,o)/500+26).reshape(GY//2+1,GX//2+1)
def gh(x,y):
    u=min(max((x-BX)/2,1),GX//2-2);v=min(max((GY+BY-y)/2,1),GY//2-2);i,j=int(u),int(v);a,b=u-i,v-j
    return (CH[j,i]*(1-a)+CH[j,i+1]*a)*(1-b)+(CH[j+1,i]*(1-a)+CH[j+1,i+1]*a)*b
e=json.load(open('data/raw/elevation-guney.json'));EH=np.array(e['h'],float).reshape(e['ny'],e['nx'])-130.0
sp=RectBivariateSpline(e['y0']+np.arange(e['ny'])*e['step'],e['x0']+np.arange(e['nx'])*e['step'],EH)
xs=RX0+np.arange(NX)*ST;ys=RY0+np.arange(NY)*ST
Z=gaussian_filter(sp(np.clip(ys,e['y0'],e['y0']+(e['ny']-1)*e['step']),np.clip(xs,e['x0'],e['x0']+(e['nx']-1)*e['step'])),2.4,mode='nearest')
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
XX,YY=np.meshgrid(xs,ys);edge=np.array([[gh(min(max(x,BX+3),BX+GX-3),BY+3) for x in xs]]);dB=np.hypot(np.maximum(XX-(BX+GX),0),np.maximum(BY-YY,0));NAT=edge*(1-sm(0,240,dB))+Z*sm(0,240,dB)
nsp=RectBivariateSpline(ys,xs,NAT,kx=1,ky=1);nat=lambda x,y:float(nsp(y,x)[0,0])
# --- rotalar
A=collections.defaultdict(list)
for w in W.values():
    t=w.get('tags',{})
    if t.get('highway') not in OK or t.get('access') in('private','no'):continue
    q=[x for x in w['nodes'] if x in N];ow=t.get('oneway') or('yes' if t.get('junction')=='roundabout' else'')
    for a,b in zip(q,q[1:]):
        l=math.dist(N[a],N[b])*(1.6 if t['highway']=='service' else 1)
        if ow!='-1':A[a].append((b,l,w['id']))
        if ow!='yes':A[b].append((a,l,w['id']))
near=lambda x,y:min(A,key=lambda n:math.dist(N[n],(x,y)))
def route(s,t):
    C={s:0};P={};H=[(0,s)]
    while H:
        c,u=heapq.heappop(H)
        if u==t:break
        if c>C[u]:continue
        for v,l,w in A[u]:
            if c+l<C.get(v,1e18):C[v]=c+l;P[v]=(u,w);heapq.heappush(H,(c+l,v))
    r=[];u=t
    while u!=s:p,w=P[u];r.append((p,u,w));u=p
    return r[::-1]
g0,mc,ak=near(-388,-250),near(33,-2928),near(1951,-1249);E={}
for a,b in((g0,mc),(mc,g0),(g0,ak),(ak,g0),(mc,ak),(ak,mc)):
    for p,u,w in route(a,b):
        if min(N[p][1],N[u][1])<BY:E[(p,u)]=w
# --- zincirler
out=collections.defaultdict(list);inn=collections.Counter()
for(p,u),w in E.items():out[p].append(u);inn[u]+=1
HW=lambda p,u:W[E[(p,u)]]['tags']['highway'];wd=lambda p,u:WD[HW(p,u)]
node=set(n for k in E for n in k);thru=lambda n:len(out[n])==1 and inn[n]==1
def prv(n):return next(p for(p,u) in E if u==n)
CH_=[]
for n in node:
    if thru(n) and wd(prv(n),n)==wd(n,out[n][0]) and HW(prv(n),n)==HW(n,out[n][0]):continue
    for u in out[n]:
        c=[n,u];
        while thru(c[-1]) and HW(c[-2],c[-1])==HW(c[-1],out[c[-1]][0]):c.append(out[c[-1]][0])
        CH_.append(c)
def smooth(p):
    l=LineString(p);n=max(2,int(round(l.length/6)));q=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)])
    for _ in range(4):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    return q
CE=[]
for c in CH_:
    p=smooth([N[x] for x in c]);h=HW(c[0],c[1]);CE.append(dict(a=c[0],b=c[-1],p=p,w=WD[h],h=h,nm=W[E[(c[0],c[1])]]['tags'].get('name','')))
# haritanın kenarındaki yolla birebir birleştir
inb=[r for r in m['roads'] if r['w']==9.5];ends=[np.array(r['p'][k]) for r in inb for k in(0,-1) if abs(r['p'][k][1]+640)<.2 and -330<r['p'][k][0]<-120]
for c in CE:
    p=c['p'];k=p[:,1]>BY
    if not k.any():continue
    j=min(ends,key=lambda q:min(np.hypot(*(p-q).T)));q=p[~k];r=next(r for r in inb if any(np.hypot(*(np.array(r['p'][s])-j))<.1 for s in(0,-1)));L=[np.array(v) for v in r['p']];L=L if np.hypot(*(L[0]-j))<.1 else L[::-1];t=L[0]-L[2];t/=np.hypot(*t)
    f=[L[2],L[0]]+[L[0]+t*d for d in(6,12)]
    if k[0]:q=q[np.hypot(*(q-f[-1]).T)>5];q=q[(q@t)>(f[-1]@t)+3];c['p']=np.array(f+list(q));c['a']='kapı'
    else:q=q[(q@t)>(f[-1]@t)+3];c['p']=np.array(list(q)+f[::-1]);c['b']='kapı2'
    s=c['p'].copy()
    for _ in range(2):s[4:-4]=(s[3:-5]+2*s[4:-4]+s[5:-3])/4
    c['p']=s
# --- park alanları: geniş ve kısa şeritler
rot=lambda a:(np.array([math.cos(a),math.sin(a)]),np.array([-math.sin(a),math.cos(a)]))
LOT=[]
def lot(id,c,a,u0,u1,w,link):
    u,v=rot(a);c=np.array(c,float);n=int((u1-u0)/6);p=np.array([c+u*(u0+(u1-u0)*i/n) for i in range(n+1)]);CE.append(dict(a=id+'0',b=id+'1',p=p,w=w,h='lot',nm=id));LOT.append(dict(id=id,c=[float(k) for k in c],a=a))
    for q,r,ww in link:CE.append(dict(a=id+'l',b=id+'m',p=smooth([q,r]),w=ww,h='giris',nm=id))
def nearest_on(h,q):
    b=None
    for c in CE:
        if c['h'] in('lot','giris'):continue
        l=LineString(c['p']);d=l.distance(Point(q))
        if b is None or d<b[0]:s=l.project(Point(q));b=(d,np.array(l.interpolate(s).coords[0]),np.array(l.interpolate(min(s+3,l.length)).coords[0])-np.array(l.interpolate(max(0,s-3)).coords[0]),c)
    return b
MA=math.radians(37.4);mu,mv=rot(MA);MC=np.array([15.,-2951.]) # McDonald's: bina ekseni
lc=MC+mu*4+mv*9
def linkto(q):
    d,f,t,c=nearest_on('',q);return[tuple(q),tuple(f),8.5]
lot('mcd',lc,MA,-22,30,36,[linkto(lc+mu*22+mv*12),linkto(lc+mu*24-mv*8)])
d,f,t,c=nearest_on('',(1944,-1246));AA=math.atan2(t[1],t[0]);au,av=rot(AA);AC=f-av*(4.25+13+.0)
lot('ak',AC,AA,-20,20,26.6,[])
# --- kot profili: araziye yakın, pürüzsüz; ortak düğümlerde aynı
ids={};P=[]
def pid(k,p):
    if k is None or k not in ids:
        P.append(p)
        if k is not None:ids[k]=len(P)-1
        return len(P)-1
    return ids[k]
for c in CE:
    n=len(c['p']);c['i']=[pid(('n',c['a']) if j==0 and c['h'] not in('lot','giris') else ('n',c['b']) if j==n-1 and c['h'] not in('lot','giris') else None,c['p'][j]) for j in range(n)]
P=np.array(P);R=[];C_=[];V=[];B=[];row=0
def eq(t,b):
    global row
    for i,v in t:R.append(row);C_.append(i);V.append(v)
    B.append(b);row+=1
for i,p in enumerate(P):
    if p[1]>-645:eq([(i,20)],20*gh(*p))
    else:eq([(i,.05)],.05*nat(*p))
for c in CE:
    q=c['i'];k=8 if c['h']=='lot' else 1.6
    for a,b,d in zip(q,q[1:],q[2:]):eq([(a,k),(b,-2*k),(d,k)],0)
road=[c for c in CE if c['h'] not in('lot','giris')];RP=np.concatenate([c['p'] for c in road]);RI=np.concatenate([c['i'] for c in road]).astype(int);RT=cKDTree(RP)
for c in road: # düğümlerden düz geçiş
    for d in road:
        if c['b']==d['a']:
            u=c['p'][-1]-c['p'][-2];v=d['p'][1]-d['p'][0]
            if u@v/np.hypot(*u)/np.hypot(*v)>.8:eq([(c['i'][-2],1),(c['i'][-1],-2),(d['i'][1],1)],0)
for c in CE:
    if c['h']=='lot' and c['nm']=='ak':
        for j,p in zip(c['i'],c['p']):
            q=p+av*(13+4.25);k=RT.query(q)[1];eq([(j,3),(RI[k],-3)],0)
    if c['h']=='giris':
        L=next(d for d in CE if d['h']=='lot' and d['nm']==c['nm']);k=int(np.argmin(np.hypot(*(L['p']-c['p'][0]).T)));eq([(c['i'][0],6),(L['i'][k],-6)],0);k=RT.query(c['p'][-1])[1];eq([(c['i'][-1],6),(RI[k],-6)],0)
# bitişik şeritler (kavşak ağızları) birbirine yakın kotta kalsın
for i,j in cKDTree(P).query_pairs(7.5):
    if abs(i-j)>2:eq([(i,.5),(j,-.5)],0)
h=lsqr(coo_matrix((V,(R,C_)),shape=(row,len(P))).tocsr(),np.array(B),atol=1e-10,btol=1e-10,iter_lim=20000)[0]
for c in CE:c['z']=h[c['i']]
g=[abs((c['z'][j+1]-c['z'][j])/np.hypot(*(c['p'][j+1]-c['p'][j]))) for c in CE for j in range(len(c['p'])-1)];print('eğim en çok %.1f%%'%(100*max(g)),'nokta',len(P))
# --- otoyol: kavşakta viyadükle üstten geçer (yalnız görüntü)
def allpts(step=4):
    X=[];Y=[];HH=[];HW_=[]
    for c in CE:
        l=np.r_[0,np.cumsum(np.hypot(*np.diff(c['p'],axis=0).T))];n=max(2,int(l[-1]/step));s=np.linspace(0,l[-1],n+1);q=np.c_[np.interp(s,l,c['p'][:,0]),np.interp(s,l,c['p'][:,1])];zz=np.interp(s,l,c['z']);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None];nn=np.c_[-t[:,1],t[:,0]]
        off=[0] if c['w']<14 else np.arange(-c['w']/2+4,c['w']/2-3.9,4)
        for o in off:X.append(q+nn*o);HH.append(zz);HW_.append(np.full(len(q),c['w']/2 if len(off)==1 else 4.))
    return np.concatenate(X),np.concatenate(HH),np.concatenate(HW_)
SX,SH,SW=allpts();KT=cKDTree(SX)
strip=lambda c:LineString(c['p']).buffer(c['w']/2,cap_style='flat' if c['h']=='lot' else 'round',join_style='round')
cut=box(-1e5,-1e5,1e5,BY)
COR=unary_union([strip(c) for c in CE]).buffer(3.5).buffer(-3.5).intersection(cut);COR=max(getattr(COR,'geoms',[COR]),key=lambda g:g.area)
holes=[r for r in COR.interiors if Polygon(r).area>12];COR=Polygon(COR.exterior,holes)
MW=[]
for w in W.values():
    if w.get('tags',{}).get('highway')!='motorway':continue
    p=[N[x] for x in w['nodes'] if x in N]
    if len(p)>1:MW.append(LineString(p))
mg=shapely.line_merge(unary_union(MW));REG=box(RX0,RY0,RX1,RY1);mws=[]
for l in getattr(mg,'geoms',[mg]):
    l=l.intersection(REG)
    for l in getattr(l,'geoms',[l]):
        if l.geom_type!='LineString' or l.length<60:continue
        n=int(l.length/10);q=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)])
        for _ in range(3):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
        r=[];cc=[];v=[];b=[];k=0
        for i,p in enumerate(q):
            d,j=KT.query(p);near_=d<SW[j]+16;t=(SH[j]+7.0) if near_ else nat(*p)+.25;ww=3 if near_ else .02 if d<400 else .3
            if p[1]>-700:t=nat(*p)+.1;ww=3
            r+=[k];cc+=[i];v+=[ww];b+=[ww*t];k+=1
        for i in range(1,n):r+=[k]*3;cc+=[i-1,i,i+1];v+=[2.2,-4.4,2.2];b+=[0];k+=1
        zz=lsqr(coo_matrix((v,(r,cc)),shape=(k,n+1)).tocsr(),np.array(b),iter_lim=20000)[0];zz=np.maximum(zz,[nat(*p)+.12 for p in q]);mws.append((q,zz))
print('otoyol',[(len(q),[round(float(v)) for v in q[0]],[round(float(v)) for v in q[-1]]) for q,_ in mws])
# --- arazi: yolun altına oturur, 60 m içinde doğal hâline döner
pts=np.c_[XX.ravel(),YY.ravel()];d,j=KT.query(pts,k=16,distance_upper_bound=130);ok=np.isfinite(d);wt=np.where(ok,1/(np.where(ok,d,1e9)**2+16),0);SH_=np.append(SH,0);SW_=np.append(SW,0)
hr=(wt*SH_[j]).sum(1)/np.maximum(wt.sum(1),1e-12);de=np.where(ok,d-SW_[j],1e9).min(1);T=NAT.ravel().copy();k=de<75;f=sm(15,70,de[k]);T[k]=(hr[k]-.38)*(1-f)+T[k]*f;T=T.reshape(NY,NX);de=de.reshape(NY,NX)
# ayrıntılı (10 m) hücreler: dış arazinin hücreleriyle hizalı bloklar
AXX=list(range(RX0,BX+GX,20))+list(range(BX+GX,RX1+1,40));AXY=list(range(RY0,RY1+1,40));FN=np.zeros((NY-1,NX-1),np.uint8)
for a,b in zip(AXX,AXX[1:]):
    for c_,d_ in zip(AXY,AXY[1:]):
        i0,i1,j0,j1=[(a-RX0)//ST,(b-RX0)//ST,(c_-RY0)//ST,(d_-RY0)//ST]
        if de[j0:j1+1,i0:i1+1].min()<34:FN[j0:j1,i0:i1]=1
pad=np.pad(FN,1);
for(ax,o) in((AXX,0),(AXY,1)):
    pass
# kaba komşu kenarındaki ara düğümler doğrusal olsun (çatlak kalmasın)
for a,b in zip(AXX,AXX[1:]):
    i0,i1=(a-RX0)//ST,(b-RX0)//ST
    for y in AXY:
        j=(y-RY0)//ST
        if pad[j,i0+1] and pad[j+1,i0+1] or not(pad[j,i0+1] or pad[j+1,i0+1]):continue
        for i in range(i0+1,i1):T[j,i]=T[j,i0]+(T[j,i1]-T[j,i0])*(i-i0)/(i1-i0)
for a,b in zip(AXY,AXY[1:]):
    j0,j1=(a-RY0)//ST,(b-RY0)//ST
    for x in AXX:
        i=(x-RX0)//ST
        if pad[j0+1,i] and pad[j0+1,i+1] or not(pad[j0+1,i] or pad[j0+1,i+1]):continue
        for j_ in range(j0+1,j1):T[j_,i]=T[j0,i]+(T[j1,i]-T[j0,i])*(j_-j0)/(j1-j0)
# yolun üstüne çıkan arazi var mı
def tri(x,y):
    u=(x-RX0)/ST;v=(y-RY0)/ST;i,j=int(u),int(v);a,b=u-i,1-(v-j);A_,B_,C2,D2=T[j+1,i],T[j+1,i+1],T[j,i],T[j,i+1];return A_+(B_-A_)*a+(C2-A_)*b if a+b<1 else D2+(C2-D2)*(1-a)+(B_-D2)*(1-b)
bad=[(round(float(tri(*p)-z),2),[round(float(v)) for v in p]) for p,z in zip(SX,SH) if p[1]<BY and p[1]>RY0 and tri(*p)>z-.1];print('yol altı kalan nokta',len(bad),'/',len(SX),sorted(bad,reverse=True)[:4])
# --- örgü
bin_=bytearray()
def put(a):
    while len(bin_)%4:bin_.append(0)
    o=len(bin_);bin_.extend(a.tobytes());return[o,int(a.size)]
def tiles(ge,c,TILE=240):
    out=[];x0,y0,x1,y1=ge.bounds
    for tx in range(int(x0//TILE),int(x1//TILE)+1):
        for ty in range(int(y0//TILE),int(y1//TILE)+1):
            sub=ge.intersection(box(tx*TILE,ty*TILE,(tx+1)*TILE,(ty+1)*TILE))
            if sub.is_empty:continue
            V={};I=[];vv=[]
            def vid(x,y):
                k=(round(x*1000),round(y*1000))
                if k not in V:V[k]=len(vv);vv.append((x,y))
                return V[k]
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
            if I:out.append(put(np.array(vv,np.float32))+put(np.array(I,np.uint32)))
    return out
AS=tiles(COR,5)
# --- kenar: çelik bariyer (0), çit (1); asfalt solda
urb=unary_union([strip(c).buffer(9) for c in CE if c['h'] in('lot','giris','tertiary','primary','primary_link','service')])
rail=[]
for r in [COR.exterior]+list(COR.interiors):
    q=shapely.geometry.polygon.orient(Polygon(r),1 if r is COR.exterior else -1).exterior if r is COR.exterior else LineString(list(r.coords) if not r.is_ccw else list(r.coords)[::-1])
    p=list(LineString(q.coords).simplify(.06).segmentize(6).coords);cur=[];ck=None
    for a,b in zip(p,p[1:]):
        k=-1 if a[1]>BY-.2 and b[1]>BY-.2 else int(urb.contains(Point((a[0]+b[0])/2,(a[1]+b[1])/2)))
        if k!=ck:
            if len(cur)>1 and ck>=0:rail.append([ck,cur])
            cur=[a];ck=k
        cur.append(b)
    if len(cur)>1 and ck>=0:rail.append([ck,cur])
# --- çizgiler
dash=[];solid=[]
for i,c in enumerate(CE):
    if c['h'] in('lot','giris') or c['w']<8:continue
    oth=unary_union([strip(d) for j,d in enumerate(CE) if j!=i and not(len({c['a'],c['b']}&{d['a'],d['b']}) and d['w']==c['w'] and LineString(d['p']).buffer(1).intersection(LineString(c['p'])).length<4)])
    l=LineString(c['p']).difference(oth)
    for g in getattr(l,'geoms',[l]):
        s=0
        while s+4<g.length:q=[g.interpolate(s+k) for k in(0,2,4)];dash.append([[v.x,v.y] for v in q]);s+=12
# bölünmüş yolun ortasında orta refüj yoksa çift düz çizgi
mid=[]
for i,c in enumerate(road):
    for d in road[i+1:]:
        run=[];ld=LineString(d['p'])
        for j in range(1,len(c['p'])-1):
            p=c['p'][j];s=ld.project(Point(p));q=np.array(ld.interpolate(s).coords[0]);t=c['p'][j+1]-c['p'][j-1];u=np.array(ld.interpolate(min(s+2,ld.length)).coords[0])-np.array(ld.interpolate(max(s-2,0)).coords[0]);D_=np.hypot(*(p-q));g=t@u/(np.hypot(*t)*np.hypot(*u)+1e-9);a=(p+q)/2
            if 5<D_<14 and g<-.9 and 2<s<ld.length-2 and COR.buffer(-.8).contains(Point(a)):run.append([float(a[0]),float(a[1])])
            else:
                if len(run)>3:mid.append(run)
                run=[]
        if len(run)>3:mid.append(run)
nolot=unary_union([strip(c).buffer(2) for c in CE if c['h'] in('lot','giris')]);inner=COR.buffer(-.55)
for g0_ in getattr(inner,'geoms',[inner]):
    for r in [g0_.exterior]+list(g0_.interiors):
        l=LineString(r.coords).difference(nolot).difference(box(-1e5,BY-.7,1e5,1e5))
        for g in getattr(l,'geoms',[l]):
            if g.length>4:solid.append([list(v) for v in g.simplify(.05).segmentize(5).coords])
# --- gezinme düğümleri (tek yön)
NN=[];NE=[];nid={}
for c in CE:
    if c['h']=='lot':continue
    p=c['p'];ks=sorted(set(list(range(0,len(p)-1,4))+[len(p)-1]));pv=None
    for s in ks:
        key=(c['a'] if s==0 else c['b'] if s==len(p)-1 else None) if c['h']!='giris' else None
        if key in nid and key is not None:i=nid[key]
        else:
            NN.append([round(float(p[s][0]),1),round(float(p[s][1]),1)]);i=len(NN)-1
            if key is not None:nid[key]=i
        if pv is not None:NE.append([pv,i,0,0 if c['h']=='giris' else 1])
        pv=i
    if c['h']=='giris':
        k=min((j for j in range(len(NN)) if any(j in e[:2] and e[3]==1 for e in NE)),key=lambda j:math.dist(NN[j],NN[pv]));NE.append([pv,k,0,0]);c['ni']=pv
gi=[e for e in NE if e[3]==0]
first=[i for i in range(len(NN)) if any(math.dist(NN[i],c['p'][0])<.2 for c in CE if c['h']=='giris')]
for l in LOT:
    c=l['c'];NN.append([round(v,1) for v in c]);k=len(NN)-1;l['n']=k
    F=[i for i in first if math.dist(NN[i],c)<60]
    if F:
        for i in F:NE.append([i,k,0,0])
    else:
        J=sorted(range(k),key=lambda j:math.dist(NN[j],c))[:2]
        for j in J:NE.append([j,k,0,0])
# --- yol boyu ağaçları
rg=np.random.default_rng(5);trees=[];hit=COR.buffer(3.2);mwp=unary_union([LineString(q).buffer(11) for q,_ in mws]);bl=[]
for w in W.values():
    if 'building' in w.get('tags',{}):
        p=[N[x] for x in w['nodes'] if x in N]
        if len(p)>3:bl.append(Polygon(p).buffer(3))
oth=[]
for w in W.values():
    if w.get('tags',{}).get('highway') in OK|{'secondary','tertiary'}:
        p=[N[x] for x in w['nodes'] if x in N]
        if len(p)>1 and min(q[1] for q in p)<BY:oth.append(LineString(p).buffer(6))
BLK=unary_union(bl+oth+[mwp]);shapely.prepare(hit);shapely.prepare(BLK)
used=[]
for k,p in rail:
    l=LineString(p);s=5
    while s<l.length:
        a=l.interpolate(s);b=l.interpolate(min(s+1,l.length));dx,dy=b.x-a.x,b.y-a.y;n=math.hypot(dx,dy) or 1
        if rg.random()<.62:
            o=rg.uniform(4.5,8) if rg.random()<.6 else rg.uniform(8,26);x=a.x+dy/n*o;y=a.y-dx/n*o;q=Point(x,y)
            if y<BY-6 and not hit.contains(q) and not BLK.contains(q) and all((x-u)**2+(y-v)**2>30 for u,v in used[-60:]):used.append((x,y));trees.append([round(x,1),round(y,1),int(rg.integers(0,4)),round(float(rg.uniform(.7,1.15)),2)])
        s+=13
r1=lambda P,k=2:[[round(float(v),k) for v in p] for p in P]
js=dict(box=[RX0,RY0,NX,NY,ST],T=put(np.round(T*100).astype(np.int16)),F=put(FN),asphalt=AS,
 ch=[dict(w=c['w'],k=c['h'],n=c['nm'],p=[[round(float(x),2),round(float(y),2),round(float(z),3)] for (x,y),z in zip(c['p'],c['z'])]) for c in CE],
 rail=[[k,r1(p)] for k,p in rail],dash=[r1(d) for d in dash],solid=[r1(d) for d in solid],mid=[r1(d) for d in mid],nodes=NN,edges=NE,lots=LOT,trees=trees,mw=[[[round(float(x),1),round(float(y),1),round(float(z),2)] for (x,y),z in zip(q,zz)] for q,zz in mws],
 mcd=dict(c=[round(float(v),2) for v in MC],a=MA),ak=dict(c=[round(float(v),2) for v in AC],a=AA),cor=[r1(LineString(COR.exterior.coords).simplify(.4).coords,1)]+[r1(LineString(r.coords).simplify(.4).coords,1) for r in COR.interiors])
json.dump(js,open('public/guney.json','w'),separators=(',',':'));open('public/guney.bin','wb').write(bin_)
import os
print('yol %.1f km'%(sum(LineString(c['p']).length for c in CE)/1000),'karo',len(AS),'bariyer',len(rail),'ağaç',len(trees),'ince hücre',int(FN.sum()),'json',os.path.getsize('public/guney.json')//1000,'KB bin',len(bin_)//1000,'KB')
if __name__=='__main__':
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    f,ax=plt.subplots(1,3,figsize=(27,9))
    for a,(x0,x1,y0,y1) in zip(ax,((450,1000,-2150,-1400),(-110,130,-3090,-2850),(1860,2010,-1310,-1170))):
        a.fill(*COR.exterior.xy,color='#888')
        for r in COR.interiors:a.fill(*r.xy,color='w')
        for d in dash:a.plot(*zip(*d),color='w',lw=1)
        for k,p in rail:a.plot(*zip(*p),color='g' if k else 'r',lw=1)
        for i,j,_,ow in NE:a.annotate('',NN[j],NN[i],arrowprops=dict(arrowstyle='->' if ow else '-',color='b'))
        for l,c0,L_,Wd in(('mcd',MC,26,13),('ak',AC-av*3,28,12)):
            u,v=(mu,mv) if l=='mcd' else (au,av);q=[c0+u*s*L_/2+v*t*Wd/2 for s,t in((-1,-1),(1,-1),(1,1),(-1,1))];a.fill(*zip(*q),color='#c33',alpha=.6)
        for q,_ in mws:a.plot(*q.T,color='#e90',lw=6,alpha=.5)
        a.plot([t[0] for t in trees],[t[1] for t in trees],'g^',ms=4);a.set_xlim(x0,x1);a.set_ylim(y0,y1);a.set_aspect('equal')
    plt.tight_layout();plt.savefig('/private/tmp/claude-501/s/201132714995/scratchpad/guney.png',dpi=60)
