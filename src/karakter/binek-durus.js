// Bisiklet ve kaykay duruşları (anim.js'in tablosuna eklenir). Ölçüler modelle (world/binek-model.js) ortaktır: ayak pedala, el gidona değer.
import {A} from '../world/durus.js';
import {DURUS,SURER,EK,el,ayak,bilek,v3} from './anim.js';
const{TX,TY,TZ,HX,HY,GL,GR,RX,RY,RZ,PL,YN,YT,XX,AL,AR}=EK,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k;
/** bisiklet, kişinin durduğu noktaya göre (m): r teker, arka/on aks, gx gy pedal ortası, kol pedal kolu, gid gidon tutamağı [ileri, yükseklik, yana], sele [ileri, yükseklik] */
export const BIS={r:.33,arka:-.54,on:.53,gx:.02,gy:.29,kol:.165,gid:[.40,1.06,.25],sele:[-.20,.90]};
export const ITIS=.95; // kaykayda bir itişin süresi (sn)
// kök eksenleri: XX ileri, RX yukarı, RY yana kayma; RZ dönme (+ sola), YT kalçadan yana yatma
const temiz=X=>{X[XX]=X[YT]=0;X[TX]=X[TY]=X[TZ]=X[RY]=X[RZ]=X[PL]=X[HY]=0};
/** dönüşe yatma açısı (+ sağa): hız ile dönüş hızından; çizim de aynı sayıyı kullanır. anim.js S.yat'ı dönüş hızının -.045 katı tutar */
export const yatma=p=>{const S=p.S;return S?Math.max(-.42,Math.min(.42,-S.yat/.045*S.v/9.8*.8)):0};
Object.assign(DURUS,{
  [A.BISIKLET](X,t,b,S,p){temiz(X);const f=(S.ph||0)*TAU,k=1/(p.sc||1);X[RX]=(BIS.sele[1]+.05)*k-.915;X[XX]=BIS.sele[0]*k;X[TX]=-.40;X[HX]=.32;X[YT]=yatma(p);
    // gidon tutamağı gövdenin kendi eksenlerinde: eğim geri alınır
    const gx=BIS.gid[0]*k-X[XX]-.03,gy=BIS.gid[1]*k-X[RX]-.98+.035,ex=gx*cos(-X[TX])-gy*sin(-X[TX]),ey=gx*sin(-X[TX])+gy*cos(-X[TX])+.98;
    for(const i of[0,1]){const a=f+i*Math.PI,x=BIS.gx-BIS.sele[0]+cos(a)*BIS.kol,y=BIS.gy-sin(a)*BIS.kol+.03;ayak(X,i,x*k,y*k,-.12-.16*sin(a));el(X,i,ex,ey,BIS.gid[2]*k,[.9,.1,.5,.1]);bilek(X,i,1.2,.1)}
    X[YN]=X[YN+1]=.05;X[GL]=X[GR]=.030},
  // yan durur: sol ayak önde, göğüs sağa dönük, baş gidişe bakar
  [A.KAYKAY](X,t,b,S,p){temiz(X);const s=sin(t*1.7),k=yatma(p);X[RX]=-.085+.010*s;X[RZ]=-1.47;X[RY]=-.055;X[TX]=-.13-k*.8;X[TY]=.32;X[HX]=.06;X[HY]=.98;ayak(X,0,.03);ayak(X,1,-.01);X[YN]=X[YN+1]=.17;v3(X,AL,.22,.50+.05*s,.42);v3(X,AR,.10,.62-.05*s,.50);X[GL]=X[GR]=.09},
  // sol ayak tahtada, sağ ayak yeri iter
  [A.ITIS](X,t,b,S){temiz(X);const u=(t/ITIS)%1,yer=u<.55,k=yer?u/.55:(u-.55)/.45,c=cos(u*TAU);X[RX]=-.10-.03*(yer?sin(k*Math.PI):0);X[RZ]=-.30;X[RY]=.075;X[TX]=-.24;X[TY]=.10*c;X[HX]=.18;X[HY]=.22;
    ayak(X,0,.10);ayak(X,1,yer?mx(.24,-.44,k):mx(-.44,.24,ss(0,1,k)),yer?-.10:-.10+.17*sin(k*Math.PI),yer?-.55*ss(.6,1,k):-.55*(1-ss(0,.6,k)));X[YN]=.02;X[YN+1]=.12;v3(X,AL,.10-.38*c,.24,.50);v3(X,AR,.10+.38*c,.24,.50);X[GL]=X[GR]=.07}});
for(const a of[A.BISIKLET,A.KAYKAY,A.ITIS])SURER.add(a);
