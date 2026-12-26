"""Gerçek hareket kayıtlarını (BVH) karakterin eklemlerine çevirip src/karakter/mocap.js yazar.
Kayıtlar: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, NSF EIA-0196217), BVH: github.com/Shriinivas/cmubvh.
Kullanım: python tools/mocap.py <bvh klasörü> [önbellek klasörü]"""
import sys,os,json,base64
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.optimize import least_squares
FPS=30
# eklem sırası: gövde3 baş3 | sol kol3+içe | sağ kol3+içe | sol bacak: kalça diz burma açma bilek | sağ | dönüş eğim yatma | yükseklik x z
IDX=[0,1,2,3,4,23, 5,6,7,20, 8,9,10,24, 12,13,40,34,32, 14,15,41,35,33, 18,36,42, 16,43,17]
def Rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
M=np.array([[0,0,1],[0,1,0],[-1,0,0]],float) # bvh (sol,yukarı,ileri) -> oyun (ileri,yukarı,sağ)
def oku(f):
    J=[];st=[];L=open(f,encoding='latin1').read().split('\n');i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w:
            if w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=st[-1] if st else -1,o=None,c=[]));cur=len(J)-1
            elif w[0]=='End':cur=None
            elif w[0]=='{':st.append(cur)
            elif w[0]=='}':st.pop()
            elif w[0]=='OFFSET' and cur is not None:J[cur]['o']=np.array(list(map(float,w[1:4])))
            elif w[0]=='CHANNELS':J[cur]['c']=w[2:]
        i+=1
    D=np.array([list(map(float,l.split())) for l in L[i+3:] if l.strip()]);return J,D
def fk(J,d):
    k=0;P=[];R=[];F=dict(X=Rx,Y=Ry,Z=Rz)
    for j in J:
        t=j['o'].copy();r=np.eye(3)
        for c in j['c']:
            v=d[k];k+=1
            if c[1:]=='position':t['XYZ'.index(c[0])]=v
            else:r=r@F[c[0]](np.radians(v))
        if j['p']<0:P.append(t);R.append(r)
        else:P.append(P[j['p']]+R[j['p']]@t);R.append(R[j['p']]@r)
    return np.array(P),np.array(R)
def ayir(R): # Rz(x)Ry(y)Rx(z)
    y=np.arcsin(np.clip(-R[2,0],-1,1));return[np.arctan2(R[1,0],R[0,0]),y,np.arctan2(R[2,1],R[2,2])]
def kok(R): # Ry(yaw)Rz(pitch)Rx(roll)
    p=np.arcsin(np.clip(R[1,0],-1,1));return[np.arctan2(-R[2,0],R[0,0]),p,np.arctan2(-R[1,2],R[1,1])]
def coz(ad_f):
    ad,kl=ad_f;J,D=oku(os.path.join(kl,ad+'.bvh'));N={j['n']:i for i,j in enumerate(J)};P0,R0=fk(J,D[0]);bacak=np.linalg.norm(P0[N['LeftLeg']]-P0[N['LeftUpLeg']])+np.linalg.norm(P0[N['LeftFoot']]-P0[N['LeftLeg']]);S=.835/bacak
    Dn=D[1:][::120//FPS];out=[];pk=[np.array([0,.1,.3,0.]),np.array([0,.1,.3,0.])];pb=[np.array([0,-.1,0,.03,0.]),np.array([0,-.1,0,.03,0.])];asg=np.array([0,-1.,0]);ile=np.array([1.,0,0])
    g=lambda R,n:M@R[N[n]]@R0[N[n]].T@M.T
    for d in Dn:
        P,R=fk(J,d);B=g(R,'Hips');G=g(R,'Spine1');H=g(R,'Head');rel=B.T@G;row=ayir(rel)+[0]*3;h=ayir(G.T@H);row[3],row[4],row[5]=h
        for s,(n1,n2,n3) in enumerate((('LeftArm','LeftForeArm','LeftHand'),('RightArm','RightForeArm','RightHand'))):
            sd=-1 if s==0 else 1;u=G.T@M@(P[N[n2]]-P[N[n1]]);f=G.T@M@(P[N[n3]]-P[N[n2]]);u/=np.linalg.norm(u);f/=np.linalg.norm(f);q0=pk[s]
            def e(q):A=Rz(q[0])@Rx(-sd*q[1]);return np.concatenate([A@asg-u,A@Ry(sd*q[3])@Rz(q[2])@asg-f,.045*(q-q0)*[1,1,.3,1],.02*np.minimum(0,[0,0,q[2],0])*50])
            q=least_squares(e,q0,method='lm').x;pk[s]=q;row+=list(q)
        for s,(n1,n2,n3) in enumerate((('LeftUpLeg','LeftLeg','LeftFoot'),('RightUpLeg','RightLeg','RightFoot'))):
            sd=-1 if s==0 else 1;u=B.T@M@(P[N[n2]]-P[N[n1]]);f=B.T@M@(P[N[n3]]-P[N[n2]]);u/=np.linalg.norm(u);f/=np.linalg.norm(f);ft=B.T@g(R,n3)@ile;q0=pb[s] # q diz burma açma bilek
            def e(q):A=Rx(-sd*q[3])@Rz(q[0])@Ry(sd*q[2]);K=A@Rz(q[1]);return np.concatenate([1.5*(A@asg-u),1.2*(K@asg-f),.35*(K@Rz(q[4])@ile-ft),.03*(q-q0),[max(0,q[1]+.02),.1*max(0,abs(q[2])-.6)]])
            q=least_squares(e,q0,method='lm').x;pb[s]=q;row+=list(q)
        c=M@((P[N['LeftUpLeg']]+P[N['RightUpLeg']])/2)*S;row+=kok(B)+[c[1]-.915,c[0],c[2]];out.append(row)
    X=np.array(out);X[:,24]=np.unwrap(X[:,24])
    for k in list(range(6))+[26]:X[:,k]=np.unwrap(X[:,k])
    # hafif yumuşatma (titreme) ve ayağı yere oturtma
    w=np.array([1,2,1.])/4;Y=np.pad(X,((1,1),(0,0)),'edge');X=w[0]*Y[:-2]+w[1]*Y[1:-1]+w[2]*Y[2:]
    m=np.array([alt(x) for x in X]);X[:,27]-=np.percentile(m,8);m-=np.percentile(m,8);X[:,27]-=np.minimum(m,0);return ad,X
def bilekler(x):
    B=Ry(x[24])@Rz(x[25])@Rx(x[26]);r=[]
    for s in(0,1):
        sd=-1 if s==0 else 1;q=x[14+5*s:19+5*s];A=Rx(-sd*q[3])@Rz(q[0])@Ry(sd*q[2]);K=A@Rz(q[1]);F=K@Rz(q[4]);a=np.array([0,0,sd*.092])+A@[0,-.41,0]+K@[0,-.42,0];r.append([np.array([x[28],.915+x[27],x[29]])+B@(a+F@v) for v in([0,0,0],[-.07,-.085,0],[.15,-.085,0])])
    return np.array(r)
def alt(x):return bilekler(x)[:,:,1].min()
def dongu(X,a,b,sure,pay=9):
    """[a,b] sn içinde kendi başına en iyi dönen parça; uç, başın öncesiyle karıştırılır"""
    v=np.gradient(X,axis=0);W=np.ones(30);W[[24,28,29]]=0;W[[18,23]]=.3;lo,hi=[int(s*FPS) for s in sure];best=(1e9,)
    for i in range(max(pay,int(a*FPS)),min(len(X),int(b*FPS))-lo):
        for j in range(i+lo,min(i+hi,len(X)-1,int(b*FPS))+1):
            dy=X[j,24]-X[i,24];dy-=2*np.pi*round(dy/2/np.pi);c=(W*(X[i]-X[j])**2).sum()+12*(W*(v[i]-v[j])**2).sum()+.5*dy*dy+.25*((X[i,28:]-X[j,28:])**2).sum()
            if c<best[0]:best=(c,i,j)
    c,i,j=best;Y=X[i:j].copy();n=j-i;d=X[j]-X[i];d[24]-=2*np.pi*round(d[24]/2/np.pi);t=np.arange(n)/n
    for k in(24,28,29):Y[:,k]-=d[k]*t
    for q in range(pay):
        w=(q+1)/(pay+1);w=w*w*(3-2*w);k=n-pay+q;z=X[i-pay+q].copy();z[24]=Y[k,24];z[28:]=Y[k,28:];Y[k]=Y[k]*(1-w)+z*w
    Y[:,28:]-=Y[:,28:].mean(0);Y[:,24]-=Y[0,24];return Y,(round(i/FPS,2),round(j/FPS,2),round(float(c),3))
def ayna(A):
    """sağ ile sol yer değişir"""
    B=A.copy();B[:,6:10],B[:,10:14],B[:,14:19],B[:,19:24]=A[:,10:14],A[:,6:10],A[:,19:24],A[:,14:19]
    for k in(1,2,4,5,24,26,29):B[:,k]=-A[:,k]
    return B
def cift(X,a,b,sure,pay=7):
    """[a,b] sn içinde sonu, başının aynası olan parça: parça + aynası kusursuz sağ-sol döngü olur"""
    X=X[max(0,int(a*FPS)-pay):int(b*FPS)+pay].copy();yaw=np.median(X[:,24]);X[:,24]-=yaw;c,sn=np.cos(yaw),np.sin(yaw);X[:,28:]=X[:,28:]@np.array([[c,sn],[-sn,c]]);X[:,28:]-=X[:,28:].mean(0)
    M=ayna(X);v=np.gradient(X,axis=0);mv=ayna(v);W=np.ones(30);W[[28,29]]=0;W[[18,23]]=.3;W[24]=.5;best=(1e9,)
    for i in range(pay,len(X)-pay):
        for j in range(i+int(sure[0]*FPS),min(i+int(sure[1]*FPS),len(X)-pay)):
            c=(W*(M[i]-X[j])**2).sum()+8*(W*(mv[i]-v[j])**2).sum()+.5*((M[i,28:]-X[j,28:])**2).sum()
            if c<best[0]:best=(c,i,j)
    c,i,j=best;n=j-i;Y=X[i:j].copy()
    for q in range(pay):
        w=(q+1)/(pay+1);w=w*w*(3-2*w);k=n-pay+q;Y[k]=Y[k]*(1-w)+M[i-pay+q]*w
    Y=np.vstack([Y,ayna(Y)]);t=np.arange(len(Y));d=Y[:,28:];Y[:,28:]=d-d.mean(0);return Y,(round(a+(i-pay)/FPS,2),round(a+(j-pay)/FPS,2),round(float(c),2))
def yuruyus(X,n=32,sure=(.55,1.35)):
    """bir tam adım çifti: kendine en benzeyen aralık bulunur, sol ayak en öndeyken başlar, sağ yarıyla ortalanır. Döner: tablo, adım boyu, süre, fark"""
    W=np.ones(30);W[[24,28,29]]=0;best=(1e9,);v=np.gradient(X,axis=0)
    for p in range(int(sure[0]*FPS),int(sure[1]*FPS)+1):
        for i in range(2,len(X)-p-2):
            c=(W*(X[i]-X[i+p])**2).sum()+3*(W*(v[i]-v[i+p])**2).sum()
            if c<best[0]:best=(c,i,i+p)
    c,a,b=best;t=a+(b-a)*np.arange(n)/n;Z=np.array([np.interp(t,np.arange(len(X)),X[:,k]) for k in range(30)]).T;d=X[b]-X[a];yol=float(np.hypot(*d[28:]));Z-=np.outer(np.arange(n)/n,d)
    yaw=np.arctan2(-d[29],d[28]);Z[:,24]-=yaw;Z[:,28:]=0;y=[bilekler(q)[0,0,0] for q in Z];Z=np.roll(Z,-int(np.argmax(y)),0) # yön: gidiş yönü
    A=Z.copy();ay=np.roll(Z,n//2,0);A[:,6:10],A[:,10:14],A[:,14:19],A[:,19:24]=ay[:,10:14],ay[:,6:10],ay[:,19:24],ay[:,14:19]
    for k in range(30):
        if k in(1,2,4,5,24,26,29):A[:,k]=-ay[:,k]
        elif k in(0,3,25,27,28):A[:,k]=ay[:,k]
    Z=(Z+A)/2;return Z,yol,(b-a)/FPS,round(float(c),3)
def hepsi(kl,on):
    A=[f[:-4] for f in sorted(os.listdir(kl)) if f.endswith('.bvh')];C={}
    is_=[a for a in A if not os.path.exists(os.path.join(on,a+'.npy'))]
    with ProcessPoolExecutor(6) as p:
        for ad,X in p.map(coz,[(a,kl) for a in is_]):np.save(os.path.join(on,ad+'.npy'),X)
    return{a:np.load(os.path.join(on,a+'.npy')) for a in A}
if __name__=='__main__':
    kl=sys.argv[1];on=sys.argv[2] if len(sys.argv)>2 else kl;C=hepsi(kl,on)
    O={};son={}
    # danslar: çöküş anı müziğin vuruşuna oturur; v: döngü kaç vuruş sürer
    def oturt(Y,v):
        n=len(Y);h=Y[:,27]-Y[:,27].mean();k=min(range(n),key=lambda k:sum(np.interp((k+n*i/v)%n,np.arange(n+1),np.append(h,h[0])) for i in range(v)));return np.roll(Y,-k,0)
    def boy(Y,n):return np.array([np.interp(np.arange(n)*len(Y)/n,np.arange(len(Y)+1),np.append(Y[:,k],Y[0,k])) for k in range(30)]).T
    def kafa(Y,v,g):Y[:,3]-=g*(.5+.5*np.cos(2*np.pi*v*np.arange(len(Y))/len(Y)));return Y
    # techno: koşunun ayak ve kolları yerinde, küçük adımla; basan ayak hep yerde
    T=yuruyus(C['09_01'])[0];m=T.mean(0);i1=0
    for k,g in((14,.42),(19,.42),(15,.62),(20,.62),(6,.62),(10,.62),(0,.5),(1,1.3),(2,1.6),(26,1.5)):T[:,k]=m[k]+(T[:,k]-m[k])*g
    T[:,[14,19]]-=m[14]-.30;T[:,[15,20]]-=T[:,[15,20]].max(0)+.34;T[:,[8,12]]-=.15;T[:,0]+=-.10-m[0];T[:,25]=0;T[:,[17,22]]+=.07
    for q in T:
        a=[q[14]+q[15]+q[18],q[19]+q[20]+q[23]];q[18]-=.75*a[0];q[23]-=.75*a[1];q[27]=0;q[27]=-alt(q)
    H,i2=cift(C['85_14'],.6,2.9,(.7,1.5));R,i3=cift(C['111_05'],.3,7.4,(.7,2.4));E,i4=dongu(C['55_02'],2,17.8,(1.7,4.5))
    T=kafa(oturt(T,2),2,.12);H=oturt(H,4);R=kafa(oturt(R,4),4,.06);E=oturt(E,8);kol=boy(np.vstack([R,R]),len(E));E[:,6:14]=kol[:,6:14];E[:,[6,10]]+=.12;E[:,[8,12]]+=.75;E=kafa(E,8,.07)
    for ad,Y,v in(('techno',T,2),('house',E,8),('hiphop',H,4),('rahat',R,4)):Y[:,24]-=Y[:,24].mean();Y[:,3]-=Y[:,[0,3,25]].mean(0).sum()+.05;O[ad]=(Y,dict(v=v))
    print(i1,i2,i3,i4,{a:round(len(O[a][0])/FPS,2) for a in O})
    # tek seferlik
    for ad,(k,a,b) in dict(salla=('141_16',0,2.1),gul=('79_70',.2,6.1)).items():
        Y=C[k][int(a*FPS):int(b*FPS)].copy();Y[:,24]-=Y[0,24];Y[:,28:]-=Y[0,28:];O[ad]=(Y,dict(t=1));son[ad]=len(Y)/FPS
    # yürüyüş ve koşu: baş ufka baksın
    for ad,k in dict(yuru='07_01',kos='09_01').items():
        Y,yol,sn,c=yuruyus(C[k]);Y[:,3]+=-Y[:,3].mean()-.8*(Y[:,0].mean()+Y[:,25].mean());O[ad]=(Y,dict(L=round(yol,3)));son[ad]=(yol,sn)
    with open(os.path.join(os.path.dirname(__file__),'../src/karakter/mocap.js'),'w',encoding='utf8',newline='\n') as f:
        f.write("// Gerçek insanların hareket kayıtları; tools/mocap.py üretir, elle değiştirme.\n// The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.\nexport const KLIP={\n")
        for ad,(Y,o) in O.items():f.write(f" {ad}:"+json.dumps(o)[:-1]+(', ' if o else '')+'"b":"'+base64.b64encode(np.clip(np.round(Y*5000),-32767,32767).astype('<i2').tobytes()).decode()+'"},\n')
        f.write('};\n')
    print(son)
