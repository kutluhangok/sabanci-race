#!/usr/bin/env python3
# Telefon sürümünün küçük dosyalarını üretir: python3 tools/build-mobile.py  (Pillow ve numpy gerekir)
# Yalnız harita değiştiyse: python3 tools/build-mobile.py harita
# public/ içindeki asıl dosyaları okur, public/m/ içine yazar. Masaüstü sürümü bu dosyaları kullanmaz.
import gzip,json,os,re,sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public');M=os.path.join(R,'m');os.makedirs(os.path.join(M,'t'),exist_ok=True)
rd=lambda p:open(os.path.join(R,p),'rb').read()
def out(n,b):
    open(os.path.join(M,n),'wb').write(b);print(f'{n:28}{len(b)/1024:9.0f} KB')

# --- dokular
def tex(n,px,q=80):
    im=Image.open(os.path.join(R,'textures',n));w,h=im.size;im=im.convert('RGBA' if n.startswith('f_') else 'RGB').resize((px,px*h//w),Image.LANCZOS)
    im.save(os.path.join(M,'t',n.rsplit('.',1)[0]+'.webp'),quality=q,method=6,alpha_quality=85)
T=[(n+s,512,82)for n in['grass','asphalt','paving','stone','brick','plaster','roof']for s in['_diff.jpg','_nor.jpg']]
T+=[(n+s,256,80)for n in['leaf','pine_trunk_a']for s in['_diff.jpg','_nor.jpg']]+[(n+'.webp',512,80)for n in['f_blossom','f_broad','f_fir','f_light','f_pine']]+[('f_grass.webp',256,80),('hedge.jpg',256,80)]
def dokular():print('dokular',sum(os.path.getsize(os.path.join(M,'t',f)) for f in os.listdir(os.path.join(M,'t')))//1024,'KB')

# --- arazi boyaması: 1 metre = 1 piksel
def splat():
    im=Image.open(os.path.join(R,'splat.png')).convert('RGB');im=im.resize((im.width//2,im.height//2),Image.BOX);p=os.path.join(M,'splat.webp');im.save(p,lossless=True,quality=60,method=4);print('splat.webp',os.path.getsize(p)//1024,'KB')

# --- gökyüzü: HDR değerleri logaritmik eğriyle 8 bite sığar (src/world/sky.js geri açar)
LOG=64.;CAP=60.
def hdr(p):
    b=rd(p);i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=map(int,re.match(rb'-Y (\d+) \+X (\d+)',b[i:j]).groups());d=np.frombuffer(b,np.uint8)[j+1:];o=np.zeros((h,w,4),np.uint8);k=0
    for y in range(h):
        assert d[k]==2 and d[k+1]==2;k+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(d[k]);k+=1
                if n>128:o[y,x:x+n-128,c]=d[k];k+=1;x+=n-128
                else:o[y,x:x+n,c]=d[k:k+n];k+=n;x+=n
    e=o[...,3:].astype(np.float32);return np.where(e>0,o[...,:3].astype(np.float32)*np.exp2(e-136),0)
def sky(n):
    a=np.minimum(hdr(f'sky/{n}.hdr'),CAP);h,w,_=a.shape;f=w//2048;a=a.reshape(h//f,f,w//f,f,3).mean((1,3));u=np.log2(1+a*LOG)/np.log2(1+CAP*LOG)
    Image.fromarray((u*255+.5).astype(np.uint8)).save(os.path.join(M,n+'.jpg'),quality=93,subsampling=0,optimize=True);print(n+'.jpg',os.path.getsize(os.path.join(M,n+'.jpg'))//1024,'KB',a.shape)

# --- harita: yükseklikler fark olarak yazılır, sonra gzip (src/world/index.js geri toplar)
def harita():
    m=json.loads(rd('campus.json'));b=bytearray(rd('map.bin'));o,n=m['H'];nx=m['box'][2]//m['cell']+1
    H=np.frombuffer(bytes(b[o:o+n*2]),'<i2').reshape(-1,nx).astype(np.int64)
    d=np.diff(np.diff(H,axis=1,prepend=0),axis=0,prepend=0).astype('<i2');q=np.frombuffer(d.tobytes(),np.uint8).reshape(-1,2);b[o:o+n*2]=q[:,0].tobytes()+q[:,1].tobytes()
    out('map.z',gzip.compress(bytes(b),9,mtime=0));out('guney.z',gzip.compress(rd('guney.bin'),9,mtime=0))

if __name__=='__main__':
    with ProcessPoolExecutor(max_workers=4)as X:
        L=[X.submit(splat),X.submit(harita)]
        if 'harita' not in sys.argv[1:]:L+=[X.submit(sky,'day'),X.submit(sky,'sunset')]+[X.submit(tex,*t)for t in T]
        for f in L:f.result()
    dokular()
