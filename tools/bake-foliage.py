"""CC0 yaprak/iğne parçalarından ağaç dalı, çit ve çim dokuları üretir."""
import math,random
import numpy as np
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter,label
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
T='public/textures/'
def rgba(n):
    c=Image.open(T+n+'_diff.jpg').convert('RGB');a=Image.open(T+n+'_alpha.jpg').convert('L').resize(c.size);c=c.copy();c.putalpha(a.point(lambda v:0 if v<90 else 255 if v>170 else int((v-90)*255/80)));return c
def crop(im,b): 
    w,h=im.size;x=im.crop([int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)]);return x.crop(x.getchannel('A').getbbox())
def iso(im,b):  # yalnız dalın kendisi: kenara değmeyen en büyük parça
    w,h=im.size;x=im.crop([int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)]);a=np.asarray(x).copy();l,n=label(a[...,3]>100,np.ones((3,3)))
    edge=set(l[0])|set(l[-1])|set(l[:,-1]);c=[(np.sum(l==i),i) for i in range(1,n+1) if i not in edge];k=max(c)[1]
    a[...,3]=np.where(l==k,a[...,3],0);x=Image.fromarray(a);return x.crop(x.getchannel('A').getbbox())
def tint(im,m,f=1):
    a=np.asarray(im).astype(float);a[...,:3]=np.clip((a[...,:3]*np.array(m)),0,255);return Image.fromarray(a.astype(np.uint8),'RGBA')
def bleed(im):  # saydam pikselleri komşu renkle doldur, kenarlarda siyah hale oluşmasın
    a=np.asarray(im).astype(np.float32);al=a[...,3:]/255;rgb=a[...,:3]*al;out=a[...,:3].copy();fill=np.zeros_like(out);w=np.zeros_like(al)
    for r in(2,6,20,80):
        f=lambda x:gaussian_filter(x,r,truncate=2.5)
        cr=np.stack([f(rgb[...,i]) for i in range(3)],-1);ca=f(al[...,0])[...,None]
        m=(w<.5)&(ca>.002);fill=np.where(m,cr/np.maximum(ca,1e-4),fill);w=np.where(m,1,w)
    fill=np.where(w<.5,(rgb.sum((0,1))/al.sum()),fill)
    out=np.where(al>.6,out,fill);return Image.fromarray(np.concatenate([np.clip(out,0,255),a[...,3:]],-1).astype(np.uint8),'RGBA')
def paste(cv,im,x,y,ang,h):
    s=h/im.height;im=im.resize((max(1,int(im.width*s)),max(1,int(h))),Image.LANCZOS)
    # alt ucu (sap) x,y noktasına gelsin
    pad=Image.new('RGBA',(im.width,im.height*2));pad.paste(im,(0,0));r=pad.rotate(-ang,expand=True,resample=Image.BICUBIC)
    cv.alpha_composite(r,(int(x-r.width/2),int(y-r.height/2))) if 0<=int(x-r.width/2) and 0<=int(y-r.height/2) and int(x-r.width/2)+r.width<=cv.width and int(y-r.height/2)+r.height<=cv.height else None
isl=rgba('isl_leaves');jac=rgba('jac_leaves');pine=rgba('pine_twig');fir=rgba('fir_twig')
JOBS=[]
LV=[crop(isl,b) for b in[(.0,.0,.16,.42),(.16,.0,.35,.42),(.35,.0,.49,.42),(.5,.0,.65,.42),(.67,.0,.85,.45),(.0,.6,.19,1),(.19,.55,.36,1),(.4,.58,.56,1)]]
def run(j): branch(*j[1:]).save(T+j[0]+'.webp',quality=90)
def branch(seed,leafs,size,nb,per,mul):
    random.seed(seed);S=1024;cv=Image.new('RGBA',(S,S));d=ImageDraw.Draw(cv);J=[]
    def grow(x,y,a,l,w,dep):
        for i in range(int(l/14)):
            x2=x+14*math.sin(a);y2=y-14*math.cos(a);d.line([x,y,x2,y2],fill=(74,60,42,255),width=max(2,int(w)));x,y=x2,y2;a+=random.uniform(-.1,.1);w*=.97
            if random.random()<per:J.append((x,y,a+random.choice([-1,1])*random.uniform(.5,1.2)))
            if dep and random.random()<.2:grow(x,y,a+random.choice([-1,1])*random.uniform(.5,.9),l*random.uniform(.4,.65),w*.6,dep-1)
        J.append((x,y,a))
    for i in range(nb):grow(S/2+random.uniform(-10,10),S*.95,(i-(nb-1)/2)*.42,S*.62,9,2)
    J=J[::-1] if len(J)<760 else random.sample(J,760);random.shuffle(J);leafs=[l.resize((max(1,round(l.width*size*1.2/l.height)),round(size*1.2)),Image.LANCZOS) for l in leafs]
    for i,(x,y,a) in enumerate(J):
        b=random.uniform(.62,1.18)*(.6+.4*i/len(J));m=[c*b for c in mul];m[0]*=random.uniform(.85,1.15)
        paste(cv,tint(random.choice(leafs),m),x,y,math.degrees(a),size*random.uniform(.7,1.2))
    return bleed(cv)
JOBS.append(('f_broad',3,LV,120,5,.95,(.8,1.12,.62)))
JOBS.append(('f_light',8,LV,92,5,.99,(.95,1.22,.6)))
PT=[iso(pine,(.0,.0,.27,.46)),iso(pine,(.6,.28,1,.55)).rotate(65,expand=True)]
PT=[p.crop(p.getchannel('A').getbbox()) for p in PT]
JOBS.append(('f_pine',5,PT,190,5,.8,(.95,1.25,.8)))
FT=[iso(fir,b) for b in[(.18,.02,.44,.32),(.64,.02,.98,.38),(.3,.4,.65,.8),(.63,.45,.97,.85)]]
JOBS.append(('f_fir',6,FT,250,3,.7,(.8,.95,.8)))
# çiçekli dal (kampüsteki erguvan/kiraz ağaçları)
random.seed(4);fl=Image.new('RGBA',(64,64));q=ImageDraw.Draw(fl)
for i in range(5):
    a=i*2*math.pi/5;cx,cy=32+15*math.cos(a),32+15*math.sin(a);q.ellipse([cx-13,cy-13,cx+13,cy+13],fill=(238,170+i*6,205,255))
q.ellipse([26,26,38,38],fill=(200,90,130,255))
JOBS.append(('f_blossom',9,[fl,fl,fl,LV[2]],58,5,.99,(1,.96,1)))
# çit: döşenebilir sık yaprak
random.seed(2);S=512;hd=Image.new('RGBA',(S,S),(16,24,10,255))
for i in range(2600):
    b=.35+.75*i/2600;l=tint(random.choice(LV),(b*.8*random.uniform(.8,1.2),b,b*.7)).resize((14,34)).rotate(random.uniform(0,360),expand=True);x,y=random.randrange(S),random.randrange(S)
    for ox in(0,-S):
        for oy in(0,-S):
            if x+ox+l.width>0 and y+oy+l.height>0:
                X,Y=x+ox,y+oy;c=l.crop((max(0,-X),max(0,-Y),l.width,l.height));
                if max(0,X)<S and max(0,Y)<S:
                    c=c.crop((0,0,min(c.width,S-max(0,X)),min(c.height,S-max(0,Y))));hd.alpha_composite(c,(max(0,X),max(0,Y)))
hd.convert('RGB').save(T+'hedge.jpg',quality=90)
# çim demeti
random.seed(1);S=1024;g=Image.new('RGBA',(S,S//2));q=ImageDraw.Draw(g)
for i in range(150):
    x=random.uniform(90,S-90);h=random.uniform(.35,.95)*S/2;bend=random.uniform(-90,90);w=random.uniform(5,9);v=random.uniform(.7,1.15);dry=random.random()<.12
    prev=None
    for k in range(17):
        t=k/16;cx=x+bend*t*t;cy=S/2-h*t;ww=w*(1-t)**.7;c=(150,140,80) if dry else(92,128,48);cc=tuple(int(min(255,u*v*(.45+.65*t))) for u in c)
        if prev:q.polygon([(prev[0]-prev[2],prev[1]),(prev[0]+prev[2],prev[1]),(cx+ww,cy),(cx-ww,cy)],fill=cc+(255,))
        prev=(cx,cy,ww)
bleed(g.resize((512,256),Image.LANCZOS)).save(T+'f_grass.webp',quality=90)
if __name__=='__main__':
    with Pool(5) as p:p.map(run,JOBS)
    sh=Image.new('RGB',(5*300,300),(120,150,190))
    for i,n in enumerate(['f_broad','f_light','f_pine','f_blossom','f_grass']):
        a=Image.open(T+n+'.webp').convert('RGBA');a.thumbnail((296,296));sh.paste(a,(i*300,0),a)
    sh.save('/private/tmp/claude-501/s/201132714995/scratchpad/fol.png')
