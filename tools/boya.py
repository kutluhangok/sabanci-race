#!/usr/bin/env python3
# Oyunun boyanmış dokularını ve göklerini üretir (docs/gdd.md, "Görsel dil"). Pillow, numpy ve scipy gerekir.
#   python tools/boya.py                 bütün dokular (birkaç saniye)
#   python tools/boya.py cim tugla       yalnız adı verilenler
#   python tools/boya.py gun batim       gökler; önce kaynağı indir: python tools/fetch-assets.py
# Her dokunun tek aslı vardır, boyları ondan çıkar: public/textures (Yüksek), public/textures/orta (Dengeli; yalnız 2048'likler), public/m/t ("Hızlı" ve telefon).
# Sonuç her çalıştırmada aynıdır: rastgelelik sabit tohumla başlar.
import os,sys,time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import fft,ndimage as nd
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');T=os.path.join(KOK,'public','textures');KT=os.path.join(KOK,'public','m','t');N=2048
# eski fotoğraf dokuların ortalama rengi: gölgelendiriciler bu parlaklığa göre ayarlı, yenisi de aynı ortalamada kalır
ORT={'grass':(151,131.3,89.1),'asphalt':(133.6,129.5,126.2),'brick':(106.2,83.5,75.2),'paving':(134.1,123,110.7),'stone':(177.4,156.8,121.5),'plaster':(141.7,135.3,122.4),'roof':(141.4,85.2,54.9),'leaf':(101.4,88,76.4),'pine_trunk_a':(66.4,57.2,44.5),'hedge':(63.2,86,19.6),
 'f_broad':(55.3,85.2,14.9),'f_light':(65.4,90.8,14.9),'f_blossom':(161.8,120.7,132.4),'f_pine':(65.2,83,33.5),'f_fir':(49.3,70.4,28.3),'f_grass':(71.7,94.4,37.1)}
Y=np.array([.2126,.7152,.0722])
hx=lambda s:np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
renk=lambda c,f=1:tuple(int(q) for q in np.clip(c*f,0,255))

# --- fırça
def gur(n,s,r):
    """döşenebilir yumuşak gürültü, 0-1"""
    a=nd.gaussian_filter(r.standard_normal((n,n)),s,mode='wrap');return (a-a.min())/(a.max()-a.min())
def ciz(d,P,c,n):
    """çokgen; kenardan taşanı öbür yandan sürer"""
    x=[p[0] for p in P];y=[p[1] for p in P]
    for ox in ([0]+([n] if min(x)<0 else [])+([-n] if max(x)>n else [])):
        for oy in ([0]+([n] if min(y)<0 else [])+([-n] if max(y)>n else [])):d.polygon([(a+ox,b+oy) for a,b in P],fill=c)
def firca(x,y,a,L,w,k,r):
    """uçları incelen, hafif kıvrık darbe. a: yön, L: boy, w: en, k: kıvrım"""
    s=[];t=[];m=7
    for i in range(m+1):
        u=i/m;q=a+k*(u-.5);px=x+np.cos(q)*L*(u-.5);py=y+np.sin(q)*L*(u-.5);h=w*np.sin(np.pi*(.12+.88*u))**.6*(.85+.3*r.random())/2
        s.append((px-np.sin(q)*h,py+np.cos(q)*h));t.append((px+np.sin(q)*h,py-np.cos(q)*h))
    return s+t[::-1]
def esle(im,ad,isik=0,carp=1):
    """ortalamayı ORT'a getirir. isik: yalnız parlaklık, renk tonu kalır"""
    a=np.asarray(im,float);b=np.array(ORT[ad]);k=b.mean()/a.mean() if isik else b/a.mean((0,1));return Image.fromarray(np.clip(a*k*carp,0,255).astype('uint8'))
def normal(h,g):
    """yükseklikten kabartma"""
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*g;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*g;l=np.sqrt(dx*dx+dy*dy+1);return Image.fromarray(((np.stack([-dx/l,dy/l,1/l],2)*.5+.5)*255).astype('uint8'))
gri=lambda im:np.asarray(im.convert('L'),float)/255
yum=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
def yaz(ad,im,s,ks,q=88):
    """üç boyu da yazar. s: Yüksek boyu, ks: küçük boy"""
    b=lambda z:im.resize(z if isinstance(z,tuple) else (z,z),Image.LANCZOS);os.makedirs(T+'/orta',exist_ok=True);os.makedirs(KT,exist_ok=True)
    b(s).save(f'{T}/{ad}.webp',quality=q,method=6);b(ks).save(f'{KT}/{ad}.webp',quality=84,method=6)
    if s==N:b(1024).save(f'{T}/orta/{ad}.webp',quality=q,method=6)
def cift(ad,f,n,s,ks=512):yaz(ad+'_diff',f,s,ks);yaz(ad+'_nor',n,s,ks)

# --- zemin
def cim():
    r=np.random.default_rng(4);b=.5+(gur(N,60,r)-.5)*.6;Q=[hx(q) for q in ('46592c','596e36','6d8340','83974a','9cab58','bcbd70')]
    im=Image.fromarray(np.uint8(Q[1]*(1-b[...,None])+Q[3]*b[...,None]));d=ImageDraw.Draw(im)
    for L,w,n,ac,s in ((150,42,1300,0,.16),(95,20,3400,.3,.18),(74,10,7000,.6,.2),(58,6,11000,1,.2)):  # leke, tutam, yaprak, ince uç
        for x,y in r.random((n,2))*N:
            v=b[int(y),int(x)]+r.normal(0,s)+ac*.1;ciz(d,firca(x,y,-np.pi/2+r.normal(0,.5),L*r.uniform(.6,1.3),w,r.normal(0,.8),r),renk(Q[int(np.clip(v*6,0,5))],1+r.normal(0,.03)),N)
    for _ in range(16):  # yonca öbekleri
        X,Y_=r.random(2)*N
        for _ in range(26):
            x,y=X+r.normal(0,60),Y_+r.normal(0,60);a=r.uniform(0,6);c=Q[r.choice([2,3,4])]*np.array([.86,1.02,.95])
            for k in range(3):
                q=a+k*2.094;z=11;u,w=x+np.cos(q)*z*.8,y+np.sin(q)*z*.8;ciz(d,[(u+np.cos(j)*z*.75,w+np.sin(j)*z*.75) for j in np.arange(0,6.28,.7)],renk(c,1+k*.05),N)
    im=im.filter(ImageFilter.GaussianBlur(.6));cift('grass',esle(im,'grass'),normal(yum(gri(im),1.6),7),N)
def asfalt():
    r=np.random.default_rng(8);b=gur(N,130,r);B=hx('6b6c74');P=lambda v:renk(B,v);im=Image.fromarray(np.uint8(B*(.92+.18*b[...,None])));d=ImageDraw.Draw(im)
    for L,w,n,k in ((300,95,500,.07),(170,46,1100,.075),(80,18,2600,.08)):
        for x,y in r.random((n,2))*N:ciz(d,firca(x,y,r.normal(.3,.5),L*r.uniform(.6,1.3),w,r.normal(0,.5),r),P(.92+.18*b[int(y),int(x)]+r.normal(0,k*.7)),N)
    for x,y in r.random((15000,2))*N:  # taneler: sıcak ve serin tonlar
        s=min(9,r.gamma(3,1.1));v=.92+.18*b[int(y),int(x)]+r.choice([-.17,-.1,.1,.2,.32],p=[.22,.3,.28,.15,.05]);a0=r.uniform(0,6);c=B*v*(np.array([1.05,1.,.93]) if r.random()<.35 else 1)
        ciz(d,[(x+np.cos(a0+i*1.257)*s*r.uniform(.7,1.2),y+np.sin(a0+i*1.257)*s*r.uniform(.7,1.2)) for i in range(5)],renk(c),N)
    for _ in range(5):  # ince çatlak
        x,y=r.random(2)*N;a=r.uniform(0,6.28)
        for _ in range(r.integers(10,20)):
            a+=r.normal(0,.45);L=r.uniform(26,60);u,v=x+np.cos(a)*L,y+np.sin(a)*L;q=firca((x+u)/2,(y+v)/2,a,L*1.25,6,0,r);ciz(d,[(p[0]+3,p[1]+3) for p in q],P(1.16),N);ciz(d,q,P(.62),N);x,y=u%N,v%N
    im=im.filter(ImageFilter.GaussianBlur(.6));cift('asphalt',esle(im,'asphalt'),normal(yum(gri(im),1.5),6),N)

# --- duvar, çatı, kaldırım: hepsi aynı elden
def blok(ad,R,K,g,ton,pay,derz,kay,doku,puruz,iz,seed):
    """R sıra, K sütun; g: derz payı, ton/pay: renkler ve oranları, kay: tek sıraların kayması, doku: nokta, puruz: kenar, iz: fırça izi"""
    n=N;r=np.random.default_rng(seed);Q=[hx(q) for q in ton];M=hx(derz);h=n/R;w=n/K;im=Image.new('RGB',(n,n),renk(M,.9));d=ImageDraw.Draw(im);H=Image.new('L',(n,n),40);e=ImageDraw.Draw(H)
    for x,y in r.random((2600,2))*n:ciz(d,firca(x,y,r.normal(0,.6),r.uniform(20,70),r.uniform(5,14),0,r),renk(M,r.uniform(.82,1.08)),n)
    for i in range(R):
        for j in range(K):
            x0=j*w+(i%2)*w*kay+g+r.uniform(-1,1)*g*.25;y0=i*h+g+r.uniform(-1,1)*g*.2;x1=j*w+(i%2)*w*kay+w-g;y1=i*h+h-g;c=Q[r.choice(len(Q),p=pay)]*r.uniform(.94,1.06);J=lambda:r.normal(0,puruz);m=9
            P=[(x0+(x1-x0)*u/m,y0+J()) for u in range(m+1)]+[(x1+J(),y0+(y1-y0)*q) for q in (.33,.66)]+[(x0+(x1-x0)*u/m,y1+J()) for u in range(m,-1,-1)]+[(x0+J(),y0+(y1-y0)*q) for q in (.66,.33)]
            ciz(d,[(a+g*.35,b+g*.5) for a,b in P],renk(M,.58),n);ciz(d,P,renk(c),n);ciz(e,P,int(r.uniform(185,225)),n);A=(x1-x0)*(y1-y0)
            for _ in range(int(iz*A/9000)+4):  # kısa, üst üste fırça izleri
                L=min((x1-x0)*.6,r.uniform(30,150));q=r.uniform(6,min(24,(y1-y0)*.3));ciz(d,firca(r.uniform(x0+L*.5,max(x0+L*.5+1,x1-L*.5)),r.uniform(y0+q,y1-q),r.normal(0,.12),L,q,r.normal(0,.25),r),renk(c*(1+r.normal(0,.02,3)),1+r.normal(0,.085)),n)
            for _ in range(int(doku*A/2500)):  # nokta ve küçük kopuk
                x,y=r.uniform(x0+5,x1-5),r.uniform(y0+5,y1-5);s=r.uniform(1.5,5);f=r.choice([.72,.84,1.18]);q=[(x+np.cos(k)*s*r.uniform(.6,1.2),y+np.sin(k)*s*r.uniform(.6,1.2)) for k in np.arange(0,6.2,1.1)];ciz(d,q,renk(c,f),n)
                if f<.8:ciz(e,q,130,n)
            z=max(5,(y1-y0)*.07);u=r.uniform(.03,.2)*(x1-x0);ciz(d,firca((x0+x1)/2+u*.3,y0+z*.7,0,(x1-x0)*.93-u,z,0,r),renk(c,1.2),n);ciz(d,firca((x0+x1)/2-u*.3,y1-z*.6,0,(x1-x0)*.95-u*.5,z,0,r),renk(c,.77),n)  # üst ışık, alt gölge
            if r.random()<.35:x,y=(x0,y0) if r.random()<.5 else (x1,y1);s=r.uniform(8,20);q=[(x+np.cos(k)*s*r.uniform(.5,1.1),y+np.sin(k)*s*r.uniform(.4,.9)) for k in np.arange(0,6.2,.9)];ciz(d,q,renk(M,.85),n);ciz(e,q,70,n)  # kırık köşe
    im=im.filter(ImageFilter.GaussianBlur(.9)).resize((1024,1024),Image.LANCZOS);cift(ad,esle(im,ad,1),normal(yum(gri(H.resize((1024,1024)))+gri(im)*.35,1.5),2.4),1024)
def siva():
    n=N;r=np.random.default_rng(31);b=gur(n,120,r);B=hx('d9cfbd');im=Image.fromarray(np.uint8(B*(.95+.1*b[...,None])));d=ImageDraw.Draw(im)
    for L,w,m,k in ((380,90,420,.022),(220,40,900,.026),(120,12,1800,.03)):
        for x,y in r.random((m,2))*n:ciz(d,firca(x,y,r.normal(.25,.7),L*r.uniform(.6,1.3),w,r.normal(0,.8),r),renk(B*(1+r.normal(0,.008,3)),.95+.1*b[int(y),int(x)]+r.normal(0,k)),n)
    im=im.filter(ImageFilter.GaussianBlur(1)).resize((1024,1024),Image.LANCZOS);cift('plaster',esle(im,'plaster',1),normal(yum(gri(im),2.2),3.2),1024)

# --- ağaç
def kabuk(ad,ton,catlak,plaka,seed,acik):
    """plaka: levha sayısı, boyu, eni. acik: eskisine göre parlaklık (fotoğraf gövdeler gölgede kapkara kalıyordu)"""
    n=N;r=np.random.default_rng(seed);Q=[hx(q) for q in ton];K=hx(catlak);im=Image.new('RGB',(n,n),renk(K));d=ImageDraw.Draw(im);H=Image.new('L',(n,n),30);e=ImageDraw.Draw(H)
    for x,y in r.random((900,2))*n:ciz(d,firca(x,y,np.pi/2+r.normal(0,.06),r.uniform(150,420),r.uniform(12,30),0,r),renk(K,r.uniform(.75,1.3)),n)
    for x,y in r.random((plaka[0],2))*n:
        L=plaka[1]*r.uniform(.6,1.35);w=plaka[2]*r.uniform(.6,1.3);a=np.pi/2+r.normal(0,.07);c=Q[r.integers(len(Q))]*r.uniform(.93,1.07);P=np.array(firca(x,y,a,L,w,r.normal(0,.08),r));P=[tuple(p) for p in P+r.normal(0,plaka[2]*.06,P.shape)]
        ciz(d,[(p[0]+7,p[1]+8) for p in P],renk(K,.72),n);ciz(d,P,renk(c),n);ciz(e,P,int(r.uniform(170,225)),n)
        for _ in range(9):ciz(d,firca(x+r.normal(0,w*.17),y+r.normal(0,L*.2),a+r.normal(0,.05),L*r.uniform(.12,.4),w*r.uniform(.07,.17),0,r),renk(c,r.choice([.8,.9,1.1,1.2])),n)
        ciz(d,firca(x-w*.27,y,a,L*.62,w*.1,0,r),renk(c,1.28),n)
    im=im.filter(ImageFilter.GaussianBlur(1)).resize((1024,1024),Image.LANCZOS);cift(ad,esle(im,ad,1,acik*np.array([1.08,1.,.86])),normal(yum(gri(H.resize((1024,1024))),1.8),2.6),1024,256)
def yaprak1(d,x,y,a,L,w,c,r,parlak=1):
    """tek yaprak: iki yarım, alttaki koyu, üsttekinde ışık lekesi"""
    t=np.linspace(0,1,8);e=np.sin(np.pi*t**.85)*w/2;b=r.normal(0,.12)*L*np.sin(np.pi*t);u=np.array([np.cos(a),np.sin(a)]);v=np.array([-u[1],u[0]]);M=np.array([x,y])+np.outer(t*L,u)+np.outer(b,v);A=M+np.outer(e,v);B=M-np.outer(e,v);q=lambda P:[tuple(p) for p in P]
    ust,alt=(A,B) if A[4][1]<B[4][1] else (B,A);d.polygon(q(A)+q(B[::-1]),fill=renk(c)+(255,));d.polygon(q(M)+q(alt[::-1]),fill=renk(c,.78)+(255,))
    if parlak>1:I=M+(ust-M)*.72;J=M+(ust-M)*.25;d.polygon(q(I[2:6])+q(J[2:6][::-1]),fill=renk(c,parlak)+(255,))
    d.line(q(M[:7]),fill=renk(c,1.1)+(255,),width=max(2,int(w*.04)))
def kart(ad,im,s,ks,kitle=None):
    """saydam yaprak kartı: renk eskisine yaklaştırılır, kenar rengi dışa taşınır (yoksa uzakta koyu hale olur). kitle: sağ yarıya konan, saydam olmayan ve döşenen yaprak örtüsü; tacın kabuğu onu kullanır (src/world/trees.js)"""
    a=np.asarray(im.resize(s,Image.LANCZOS)).astype(float);al=a[...,3]/255;c=a[...,:3];m=al>.5;ix=nd.distance_transform_edt(~(al>.9),return_distances=False,return_indices=True);c=c[ix[0],ix[1]]
    o=c[m].mean(0);b=np.array(ORT[ad]);k=(b@Y)/(o@Y);k=k*(b/o/k)**.6;o=np.dstack([np.clip(c*k,0,255),a[...,3]])
    if kitle:q=np.asarray(kitle.convert('RGB').resize(s,Image.LANCZOS)).astype(float);o=np.hstack([o,np.dstack([np.clip(q*k,0,255),np.full(q.shape[:2],255.)])]);s=(s[0]*2,s[1])
    yaz(ad,Image.fromarray(np.uint8(o),'RGBA'),s,ks);return f'kaplama {m.mean():.2f}'
def tuval(w=N,h=N):im=Image.new('RGBA',(w,h),(0,0,0,0));return im,ImageDraw.Draw(im)
def yerler(r,n,k=.43):
    P=[]
    while len(P)<n:
        x,y=r.uniform(-1,1,2)
        if abs(x)**2.6+abs(y)**2.6<1:P.append((N*(.5+x*k),N*(.47+y*k)))
    return P
def dal(d,r,n=16):
    for _ in range(n):
        x,y=N*.5,N*.97;a=-np.pi/2+r.uniform(-.95,.95);P=[(x,y)]
        for _ in range(9):a+=r.normal(0,.13);x+=np.cos(a)*N*.085;y+=np.sin(a)*N*.085;P.append((x,min(y,N*.985)))
        for i in range(9):d.line(P[i:i+2],fill=renk(hx('5b4636'),1+r.normal(0,.05))+(255,),width=max(3,int(15-i*1.5)))
def ort(cizer,n,zemin,r):
    """döşenen örtü: her öğe kenardan taşarsa öbür yandan sürer"""
    im=Image.new('RGBA',(N,N),renk(zemin)+(255,));d=ImageDraw.Draw(im)
    for i in range(n):
        x,y=r.random(2)*N;st=r.bit_generator.state
        for ox in (-N,0,N):
            for oy in (-N,0,N):
                if -260<x+ox<N+260 and -260<y+oy<N+260:r.bit_generator.state=st;cizer(d,x+ox,y+oy,i/n,r.uniform(0,6.28))
    return im
def yaprak(ad,n,L,w,ton,seed,cicek=0):
    r=np.random.default_rng(seed);im,d=tuval();dal(d,r);Q=[hx(q) for q in ton];C=[hx(z) for z in ('c97a9c','e39ab6','f2b8cb','f9d6de')]
    def tek(d,x,y,v,a):
        c=Q[int(v*len(Q))]*r.uniform(.94,1.06);s=r.uniform(.75,1.2)
        if cicek and r.random()<cicek:
            c=C[int(v*4)];R=L*.36*s;b=r.uniform(0,6);f=r.uniform(.65,1)
            for j in range(5):
                g=b+j*1.2566;X,Z=x+np.cos(g)*R*.62,y+np.sin(g)*R*.62*f;e=lambda z,ox=0,oy=0:[(X+ox+np.cos(h)*R*z,Z+oy+np.sin(h)*R*z*f) for h in np.arange(0,6.2,.6)]
                d.polygon(e(.52),fill=renk(c,.86)+(255,));d.polygon(e(.42,-R*.05,-R*.08),fill=renk(c,1.02+j*.015)+(255,))
            d.polygon([(x+np.cos(h)*R*.2,y+np.sin(h)*R*.2) for h in np.arange(0,6.2,.8)],fill=renk(hx('a8466a'))+(255,));return
        yaprak1(d,x-np.cos(a)*L*s/2,y-np.sin(a)*L*s/2,a,L*s,w*s,c,r,1.22 if v>.5 else 1)
    for i,(x,y) in enumerate(yerler(r,n)):a=np.arctan2(y-N*.99,x-N*.5)+r.normal(0,.75);tek(d,x,y,np.clip(i/n*.75+(1-y/N)*.25+r.normal(0,.12),0,.999),a)
    k=ort(lambda d,x,y,t,a:tek(d,x,y,np.clip(t*.9+r.normal(0,.12),0,.999),a),int(n*2.6),(C[0] if cicek else Q[0])*.62,r);return kart(ad,im,(1024,1024),(1024,512),k)
def igne(ad,n,L,ton,seed,cam):
    r=np.random.default_rng(seed);im,d=tuval();dal(d,r);Q=[hx(q) for q in ton];f_=lambda *z:[tuple(p) for p in firca(*z,r)]
    def tek(d,x,y,v,a):
        c=Q[int(v*len(Q))]*r.uniform(.94,1.06);s=r.uniform(.75,1.2)*L
        if cam:  # demet: yelpaze gibi açılan iğneler
            for g in r.uniform(-1.25,1.25,20):h=a+g;l=s*r.uniform(.55,.95)*(1-.25*abs(g));d.polygon(f_(x+np.cos(h)*l/2,y+np.sin(h)*l/2,h,l,13,r.normal(0,.2)),fill=renk(c,r.choice([.78,.95,1.08,1.25]))+(255,))
        else:  # köknar sürgünü: ortada sap, iki yanda kısa iğneler
            u=np.array([np.cos(a),np.sin(a)]);p0=np.array([x,y])-u*s/2;d.line([tuple(p0),tuple(p0+u*s)],fill=renk(c,.6)+(255,),width=7)
            for j in range(13):
                f=j/12;l=s*.36*(1-f*.72)
                for yan in (-1,1):h=a+yan*(.95-f*.35)+r.normal(0,.08);q=p0+u*s*f+np.array([np.cos(h),np.sin(h)])*l/2;d.polygon(f_(q[0],q[1],h,l,15,0),fill=renk(c,(1.14 if np.sin(h)<np.sin(a) else .84)*r.uniform(.93,1.07))+(255,))
    for i,(x,y) in enumerate(yerler(r,n,.42)):a=np.arctan2(y-N*.99,x-N*.5)+r.normal(0,.6);tek(d,x,y,np.clip(i/n*.75+(1-y/N)*.25+r.normal(0,.1),0,.999),a)
    k=ort(lambda d,x,y,t,a:tek(d,x,y,np.clip(t*.9+r.normal(0,.1),0,.999),a-1.57 if cam else np.sin(a)*.8+1.57),int(n*1.9),Q[0]*.62,r);return kart(ad,im,(1024,1024),(1024,512),k)
def ot():
    r=np.random.default_rng(12);im,d=tuval(2048,1024);Q=[hx(q) for q in ('3f5a2a','567333','6d8b3d','8aa84c','a9bf62')]
    for i in range(145):
        k=i/145;x=r.uniform(90,1958);h=r.uniform(380,960)*(1-.25*k);b=r.normal(0,.17)*h;w=r.uniform(15,27);t=np.linspace(0,1,9);X=x+b*t**2;Z=1024-h*t;e=w*(1-t**1.8);c=Q[int(np.clip(k*4.2+r.normal(0,.6),0,4))];s=1 if r.random()<.5 else -1
        d.polygon(list(zip(X-e,Z))+list(zip(X+e,Z))[::-1],fill=renk(c)+(255,));d.polygon(list(zip(X,Z))+list(zip(X+e*s,Z))[::-1],fill=renk(c,.8)+(255,))
    return kart('f_grass',im,(512,256),(256,128))
def cit():
    n=1024;r=np.random.default_rng(51);Q=[hx(q) for q in ('2f4722','3f5f2a','55793a','6f9445','8fac55')];im=Image.new('RGBA',(n,n),renk(Q[0],.8)+(255,));d=ImageDraw.Draw(im)
    for i in range(2600):
        k=i/2600;x,y=r.random(2)*n;a=r.uniform(0,6.28);L=r.uniform(38,62);c=Q[int(np.clip(k*5+r.normal(0,.7),0,4))]*r.uniform(.94,1.06);st=r.bit_generator.state
        for ox in (-n,0,n):
            for oy in (-n,0,n):
                if -80<x+ox<n+80 and -80<y+oy<n+80:r.bit_generator.state=st;yaprak1(d,x+ox,y+oy,a,L,L*.46,c,r,1.2 if k>.5 else 1)
    yaz('hedge',esle(im.convert('RGB').resize((512,512),Image.LANCZOS),'hedge',1),512,256)

# --- gök: fotoğrafın bulutları geniş fırça lekesine çevrilir. HDR değerleri logaritmik eğriyle 8 bite sığar (src/world/gok.js geri açar)
LOG=64.;CAP=60.;KL=np.log2(1+CAP*LOG)
def rgbe(f):
    b=open(f,'rb').read();p=b.index(b'\n-Y ')+1;q=b.index(b'\n',p);w=int(b[p:q].split()[3]);h=int(b[p:q].split()[1]);B=np.frombuffer(b,np.uint8);p=q+1;o=np.empty((h,4,w),np.uint8)
    for y in range(h):
        p+=4
        for k in range(4):
            i=0
            while i<w:
                n=int(B[p]);p+=1
                if n>128:n-=128;o[y,k,i:i+n]=B[p];p+=1
                else:o[y,k,i:i+n]=B[p:p+n];p+=n
                i+=n
    return o[:,:3].transpose(0,2,1)*(2.**(o[:,3].astype(float)-128)/255)[...,None]
def kuwahara(a,R,q):
    """her noktada en sakin dilimin ortalaması (sekiz yumuşak dilim): kenar keskin, içi düz leke"""
    h,w,_=a.shape;p=2*R;A=np.pad(np.pad(a,((p,p),(0,0),(0,0)),mode='edge'),((0,0),(p,p),(0,0)),mode='wrap');sh=[fft.next_fast_len(v,True) for v in A.shape[:2]];L=A.mean(2);F=[fft.rfft2(z,sh,workers=4) for z in (A[...,0],A[...,1],A[...,2],L*L)]
    y,x=np.mgrid[-R:R+1,-R:R+1];g=np.exp(-(x*x+y*y)/(2*(R/2.2)**2));t=np.arctan2(y,x);S=0;W=0
    for k in range(8):
        d=np.angle(np.exp(1j*(t-k*np.pi/4)));K=g*np.exp(-(d/.42)**2);K/=K.sum();fk=fft.rfft2(K,sh,workers=4);r=[fft.irfft2(f*fk,sh,workers=4)[p+R:p+R+h,p+R:p+R+w] for f in F];m=np.stack(r[:3],2);v=np.maximum(r[3]-m.mean(2)**2,0);u=1/(1+(255*np.sqrt(v))**q);S=S+m*u[...,None];W=W+u
    return S/W[...,None]
def gok(ad):
    a=np.minimum(rgbe(os.path.join(KOK,'data','gok',ad+'.hdr')),CAP);l=np.log2(1+a*LOG)/KL;s=l.reshape(1024,2,2048,2,3).mean((1,3))
    for R in (10,6):s=kuwahara(s,R,7)
    L=s.mean(2,keepdims=True);m=np.clip((s[...,2:]-s[...,:1])*6,0,1);s=np.clip(L+(s-L)*1.08+(m*np.array([-.012,.022,.008]) if ad=='day' else 0),0,1)
    s=np.stack([np.asarray(Image.fromarray(s[...,c].astype('f4')).resize((4096,2048),Image.BICUBIC)) for c in range(3)],2);g=nd.gaussian_filter((l.mean(2)>.86).astype('f4'),6)[...,None];v=(2**(np.clip(s,0,1)*KL)-1)/LOG*(1-g)+a*g  # güneşin kendisi fotoğraftaki gibi kalır
    im=Image.fromarray(np.uint8(np.clip(np.log2(1+v*LOG)/KL,0,1)*255+.5));im.save(os.path.join(KOK,'public','sky',ad+'.webp'),quality=96,method=6);im.resize((2048,1024),Image.LANCZOS).save(os.path.join(KOK,'public','m',ad+'.jpg'),quality=93,subsampling=0,optimize=True)

I={'cim':cim,'asfalt':asfalt,'siva':siva,
 'tugla':lambda:blok('brick',18,6,6,('8a3d33','9c483a','a95444','74322f','b9654f','6a3a3c'),(.26,.27,.2,.12,.09,.06),'c9bba5',.5,1,2.2,2.6,15),
 'kaldirim':lambda:blok('paving',6,6,6,('b3a999','a59b8d','beb5a6','9a948c'),(.35,.3,.22,.13),'857d72',0,1.3,2,1.6,21),
 'tas':lambda:blok('stone',4,3,5,('d8c6a0','cdb98f','e0d1b0','c2ad84'),(.35,.3,.2,.15),'a3916d',.5,.35,2.2,1.5,27),
 'cati':lambda:blok('roof',8,12,4,('ab5f47','a3573f','b26a50','99523f','ba7859','8d4a3d'),(.27,.25,.2,.15,.08,.05),'5a2f2b',.5,.7,2.4,2.2,37),
 'kabuk':lambda:kabuk('leaf',('8a7a6a','9b8a78','7a6b5e','a89a88'),'4a3d36',(520,420,84),41,1.2),
 'camkabuk':lambda:kabuk('pine_trunk_a',('8f6248','a5745a','7b5240','b08468'),'3d2b28',(620,260,130),43,1.75),
 'genis':lambda:yaprak('f_broad',800,185,84,('35501f','466a28','5b8433','77a03f','97b850'),3),
 'acik':lambda:yaprak('f_light',560,165,76,('466222','5f8230','7ba03c','9bb94c','b9cd66'),8),
 'cicek':lambda:yaprak('f_blossom',370,175,70,('4a6a2c','6a8a3a','86a048'),9,.86),
 'cam':lambda:igne('f_pine',300,330,('2c4a30','3b6038','4f7842','6b9150','8ba860'),5,1),
 'koknar':lambda:igne('f_fir',330,400,('24452f','2f5838','3f6e44','558551','74a066'),6,0),'ot':ot,'cit':cit}
G={'gun':lambda:gok('day'),'batim':lambda:gok('sunset')}
def yap(a):t=time.time();q=(I|G)[a]();return f'{a:10}{time.time()-t:5.1f} sn  {q or ""}'
if __name__=='__main__':
    L=sys.argv[1:] or list(I);yok=[a for a in L if a not in I|G]
    if yok:sys.exit('Bilinmeyen: '+', '.join(yok)+'\nOlanlar: '+' '.join(I|G))
    with ProcessPoolExecutor(min(5,len(L))) as p:
        for q in p.map(yap,L):print(q,flush=True)
