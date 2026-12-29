#!/usr/bin/env python3
# Haritanın sıkıştırılmış hâlini ve telefonun arazi boyamasını üretir: python3 tools/build-mobile.py  (Pillow ve numpy gerekir)
# public/ içindeki asıl dosyaları okur, public/m/ içine yazar. Dokuları ve gökleri tools/boya.py üretir.
import gzip,json,os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public');M=os.path.join(R,'m');os.makedirs(M,exist_ok=True)
rd=lambda p:open(os.path.join(R,p),'rb').read()
def out(n,b):
    open(os.path.join(M,n),'wb').write(b);print(f'{n:28}{len(b)/1024:9.0f} KB')

# --- arazi boyaması: 1 metre = 1 piksel
def splat():
    im=Image.open(os.path.join(R,'splat.png')).convert('RGB');im=im.resize((im.width//2,im.height//2),Image.BOX);p=os.path.join(M,'splat.webp');im.save(p,lossless=True,quality=60,method=4);print('splat.webp',os.path.getsize(p)//1024,'KB')

# --- harita: yükseklikler fark olarak yazılır, sonra gzip (src/world/index.js geri toplar)
def harita():
    m=json.loads(rd('campus.json'));b=bytearray(rd('map.bin'));o,n=m['H'];nx=m['box'][2]//m['cell']+1
    H=np.frombuffer(bytes(b[o:o+n*2]),'<i2').reshape(-1,nx).astype(np.int64)
    d=np.diff(np.diff(H,axis=1,prepend=0),axis=0,prepend=0).astype('<i2');q=np.frombuffer(d.tobytes(),np.uint8).reshape(-1,2);b[o:o+n*2]=q[:,0].tobytes()+q[:,1].tobytes()
    out('map.z',gzip.compress(bytes(b),9,mtime=0));out('guney.z',gzip.compress(rd('guney.bin'),9,mtime=0))

if __name__=='__main__':
    with ProcessPoolExecutor(max_workers=4)as X:
        for f in [X.submit(splat),X.submit(harita)]:f.result()
