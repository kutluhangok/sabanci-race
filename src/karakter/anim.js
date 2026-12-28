// Oyuncuların hareketleri: duruş burada, işlemcide hesaplanır; hero.js küçük bir dokuyla ekran kartına yollar.
// NPC'ler bunu kullanmaz, onların duruşu people.js'teki shader'dadır.
// Eksenler: x ileri, y yukarı, z sağ. Açılar radyan: omuz [ileri, yana, dirsek], gövde -x öne eğik, +y sola dönük, +z sağa yatık.
import {A,FL} from '../world/durus.js';
import {KLIP} from './mocap.js';
export const N=48;
const TX=0,TY=1,TZ=2,HX=3,HY=4,AL=5,AR=8,GL=11,LL=12,LR=14,RX=16,RY=17,RZ=18,GR=19,WL=20,HZ=23,WR=24,SIT=27,CR=28,PL=30,BT=31,AK=32,YN=34,PT=36,DX=37,TEL=38,IS=39,BL=40,BR=41,YT=42,XX=43;
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,max=Math.max,min=Math.min,abs=Math.abs;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mx=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=x=>x-Math.floor(x),wr=a=>a-TAU*Math.round(a/TAU);
/** ara: a'dan b'ye çıkar, c'den d'ye iner */
const ara=(x,a,b,c,d)=>ss(a,b,x)*(1-ss(c,d,x));
const tab=(T,v)=>{for(let i=1;i<T.length;i++)if(v<T[i][0]){const a=T[i-1],b=T[i];return mx(a[1],b[1],cl((v-a[0])/(b[0]-a[0])))}return T.at(-1)[1]};
const v3=(X,i,a,b,c)=>{X[i]=a;X[i+1]=b;X[i+2]=c},kar=(X,i,q,k)=>{for(let j=0;j<q.length;j++)X[i+j]=mx(X[i+j],q[j],k)};

// --- ters kinematik
const L1=.41,L2=.425,KAL=.915;
/** ayağı yere göre (x ileri, y yükseklik) koy; p ayak ucu açısı */
const uz=r=>Math.min(r,L1+L2-.003);
function ayak(X,s,x,y=0,p=0){const h=KAL+X[RX]-.08-y,r=uz(Math.hypot(x,h)),i=s?LR:LL,q=Math.atan2(x,h)+Math.acos(cl((L1*L1+r*r-L2*L2)/(2*L1*r),-1,1)),d=Math.acos(cl((L1*L1+L2*L2-r*r)/(2*L1*L2),-1,1))-PI;X[i]=q;X[i+1]=d;X[AK+s]=p-q-d}
const bas=(X,a=.02,b=-.02)=>{ayak(X,0,a);ayak(X,1,b)};
const E=[0,0,0];
function elFK(a,b,e,w){let x=0,y=-.305,z=.006,t;t=x*cos(e)-y*sin(e);y=x*sin(e)+y*cos(e);x=t;t=z*cos(w)-x*sin(w);x=z*sin(w)+x*cos(w);z=t;y-=.255;z+=.057;t=y*cos(b)+z*sin(b);z=z*cos(b)-y*sin(b);y=t;E[0]=x*cos(a)-y*sin(a);E[1]=x*sin(a)+y*cos(a);E[2]=z}
const Q=[0,0,0,0],J=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
/** eli gövdeye göre (x,y, z: dışa) noktasına uzat; ip: başlangıç duruşu [ileri, yana, dirsek, içe], k ağırlık */
function el(X,s,x,y,z,ip=[.6,.15,1.2,.3],k=1){const hx=x,hy=y-1.41,hz=z-.175;for(let i=0;i<4;i++)Q[i]=ip[i];
  for(let n=0;n<9;n++){elFK(...Q);const ex=hx-E[0],ey=hy-E[1],ez=hz-E[2];if(ex*ex+ey*ey+ez*ez<1e-6)break;const x0=E[0],y0=E[1],z0=E[2];
    for(let i=0;i<4;i++){const o=Q[i];Q[i]+=.002;elFK(...Q);J[i][0]=(E[0]-x0)*500;J[i][1]=(E[1]-y0)*500;J[i][2]=(E[2]-z0)*500;Q[i]=o}
    // sönümlü en küçük kareler: (J Jt + l) u = e
    let a=.004,b=0,c=0,d=.004,e=0,f=.004;for(const j of J){a+=j[0]*j[0];b+=j[0]*j[1];c+=j[0]*j[2];d+=j[1]*j[1];e+=j[1]*j[2];f+=j[2]*j[2]}
    const D=a*(d*f-e*e)-b*(b*f-c*e)+c*(b*e-c*d),u=((d*f-e*e)*ex+(c*e-b*f)*ey+(b*e-c*d)*ez)/D,v=((c*e-b*f)*ex+(a*f-c*c)*ey+(b*c-a*e)*ez)/D,w=((b*e-c*d)*ex+(b*c-a*e)*ey+(a*d-b*b)*ez)/D;
    for(let i=0;i<4;i++)Q[i]+=cl(J[i][0]*u+J[i][1]*v+J[i][2]*w,-.6,.6);Q[0]=cl(Q[0],-1.2,3.1);Q[1]=cl(Q[1],-.45,1.7);Q[2]=cl(Q[2],.02,2.45);Q[3]=cl(Q[3],-1.2,1.5)}
  const i=s?AR:AL,g=s?WR:WL;X[i]=mx(X[i],Q[0],k);X[i+1]=mx(X[i+1],Q[1],k);X[i+2]=mx(X[i+2],Q[2],k);X[g]=mx(X[g],Q[3],k)}
const bilek=(X,s,b,c)=>{const g=s?WR:WL;X[g+1]=b;X[g+2]=c};

// --- yer: durma, yürüme, koşma, havada
const ADIM=[[0,.8],[.5,.9],[1,1.25],[2,1.75],[3.5,2.5],[5.6,3.2],[8,3.9]];
/** bu hızda saniyede kaç tam adım çifti atılır: ayak yerde kaymasın diye boya bağlıdır */
export const adimHiz=v=>v/tab(ADIM,v);
const W0=new Float32Array(30),W1=new Float32Array(30);
/** ayak tabanının yere uzaklığı (kalça hareketi hariç), iki ayağın alçak olanı */
const taban=D=>{let m=9;for(const i of[14,19]){const q=D[i],d=q+D[i+1],e=d+D[i+4],y=KAL-L1*cos(q)-.42*cos(d);m=min(m,y-.07*sin(e)-.085*cos(e),y+.15*sin(e)-.085*cos(e))}return m};
/** adım döngüsünden ph anı; bacak açıklığı g ile büyür, ayağın yerden yüksekliği kayıttaki gibi kalır */
function adimda(D,ad,ph,g){const c=klip(ad),d=c.d,n=d.length/30,u=fr(ph)*n,i=Math.floor(u)%n,j=(i+1)%n,f=u-Math.floor(u);if(!c.o){c.o=[0,0];for(let q=0;q<n;q++){c.o[0]+=d[q*30+14]/n;c.o[1]+=d[q*30+19]/n}}
  for(let k=0;k<30;k++)D[k]=d[i*30+k]+(d[j*30+k]-d[i*30+k])*f;const o=taban(D);D[14]=c.o[0]+(D[14]-c.o[0])*g;D[19]=c.o[1]+(D[19]-c.o[1])*g;D[27]+=o-taban(D)}
/** yürüme ve koşma gerçek kayıttan gelir; ikisi aynı fazda (0: sol ayak en önde) olduğu için aralarında kayar */
function yuru(X,S){const v=S.v,L=tab(ADIM,v),k=ss(2.3,3.7,v);if(k<1)adimda(W0,'yuru',S.ph,cl(L/klip('yuru').L,.5,1.25));if(k>0){adimda(W1,'kos',S.ph,cl(L/klip('kos').L,.8,1.3));W1[8]*=.86;W1[12]*=.86}
  for(let i=0;i<30;i++)X[MI[i]]=k<=0?W0[i]:k>=1?W1[i]:mx(W0[i],W1[i],k);X[PL]=0;X[GL]=X[GR]=mx(.075,.034,k);
  if(S.cok>.001){const a=Math.acos(1-S.cok/.83);for(const i of[LL,LR]){X[i]+=a;X[i+1]-=2*a}X[AK]+=a;X[AK+1]+=a}X[RX]-=S.cok}
function dur(X,S){const t=S.t*.9+S.o*40,s1=sin(t*.9),s2=sin(t*.31+1),ag=sin(t*.23)*.7+sin(t*.11+2)*.5;
  X[RX]=-.014+.004*s1-S.cok;X[RY]=.028*ag;X[PL]=1;X[RZ]=.04*s2;X[TX]=.012*s1-.01;X[TY]=.05*s2;X[TZ]=-.022*ag;X[HX]=.02*sin(t*.7);X[HY]=.12*s2;X[HZ]=.03*ag;
  v3(X,AL,.05+.02*s1,.068,.26);v3(X,AR,.03-.02*s1,.068,.30);X[WL]=X[WR]=.10;X[GL]=X[GR]=.070;ayak(X,0,.035);ayak(X,1,-.035);X[YN]=X[YN+1]=.025}
function yer(X,S){const k=ss(.12,1.0,S.v);if(k<1)dur(X,S);if(k<=0)return;if(k>=1){yuru(X,S);return}Y.set(X);yuru(X,S);for(let i=0;i<N;i++)X[i]=mx(Y[i],X[i],k)}
const Y=new Float32Array(N);
function hava(X,S){const c=ss(-3.2,3.2,S.vy),r=S.sag?1:0,k=ss(1,4,S.v);dur(X,S);X[RX]=.02;X[PL]=0;X[RY]=0;X[RZ]=0;X[TX]=mx(-.20,-.06,c);X[TY]=(r?1:-1)*.18*k;X[HX]=mx(-.16,.10,c);X[HY]=0;
  const o=r?LR:LL,a=r?LL:LR;X[o]=mx(.36,.70,c);X[o+1]=mx(-.44,-.95,c);X[a]=mx(.12,-.24-.25*k,c);X[a+1]=mx(-.36,-.50-.35*k,c);X[AK]=X[AK+1]=mx(-.10,-.45,c);
  const y=.5+.5*sin(S.kt*9);for(const[i,q]of[[AL,r?1:-1],[AR,r?-1:1]])v3(X,i,mx(.20,.25+.60*q*k,c),mx(.52+.05*y,.24,c),mx(.55,.95,c));X[GL]=X[GR]=.05}

// --- gerçek hareket kayıtları (tools/mocap.py üretir): 30 sayı x kare, 16 bit, 1/5000 radyan ya da metre
const MI=[TX,TY,TZ,HX,HY,HZ,AL,AL+1,AL+2,WL,AR,AR+1,AR+2,WR,LL,LL+1,BL,YN,AK,LR,LR+1,BR,YN+1,AK+1,RZ,PT,YT,RX,XX,RY],COZ={};
const klip=ad=>COZ[ad]??=(()=>{const k=KLIP[ad];if(k.d)return k;const s=atob(k.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const q=new Int16Array(u.buffer),d=new Float32Array(q.length);for(let i=0;i<d.length;i++)d[i]=q[i]/5000;return{...k,d}})();
/** kaydı t anında duruşa yaz; k.t: tek seferlik, k.v: döngü kaç vuruş sürer (b: müziğin vuruşu) */
function kayit(X,ad,t,b){const{d,v,t:tek}=klip(ad),n=d.length/30;let u=v?b/v*n:t*30;u=tek?cl(u,0,n-1.001):max(0,u);u%=n;const i=min(n-1,Math.floor(u)),f=u-i,j=(i+1)%n;X.fill(0);for(let k=0;k<30;k++){const a=d[i*30+k],e=d[j*30+k]-a;X[MI[k]]=a+(k===24?wr(e):e)*f}X[GL]=X[GR]=.07}
/** kaydın yalnız sağ kolu ve başı: yürürken de el sallanır */
const Z0=new Float32Array(N);function ustKayit(X,ad,t){const n=klip(ad).d.length/900,k=ara(t,0,.18,n-.3,n);kayit(Z0,ad,t);for(const i of[AR,AR+1,AR+2,WR])X[i]=mx(X[i],Z0[i],k);X[HZ]+=.06*k;X[WR+1]=1.2*k;X[GR]=mx(X[GR],.2,k)}
const yap=(ad,X,t,b,S)=>ad.startsWith('k:')?kayit(X,ad.slice(2),t,b):F[ad](X,t,b,S);
// --- hareketler: f(X, t: başlangıçtan beri sn, b: müzik vuruşu, S); X'te durma ya da yürüme duruşu hazırdır
const dans=(X)=>{X[PL]=1;X[HY]=X[HZ]=X[RZ]=X[TY]=X[TZ]=0;X[YN]=X[YN+1]=.05;X[GL]=X[GR]=.055};
const F={
  salla:(X,t)=>ustKayit(X,'salla',t),
  alkis(X,t){const f=fr(t*2.7),d=.030+.15*Math.pow(sin(PI*f),.8),y=1.27+.02*sin(t*3);X[TX]+=.03*cos(t*2.7*TAU);X[HX]+=.05;el(X,0,.36,y,d,[.7,.05,1.5,.5]);el(X,1,.38,y+.02,d+.004,[.7,.05,1.5,.5]);X[GL]=X[GR]=.2;bilek(X,0,0,.10);bilek(X,1,0,.10)},
  evet(X,t){const k=ara(t,0,.15,1.5,1.9),a=sin(t*TAU*1.75);X[HX]=mx(X[HX],-.10+.24*a,k);X[HY]*=1-k;X[TX]+=-.035*k+.02*a*k;el(X,1,.30,1.22,.24,[.5,.1,1.7,.1],k);bilek(X,1,-.4*k,.1);X[GR]=mx(.07,.022,k);X[IS]=2},
  hayir(X,t){const k=ara(t,0,.18,1.9,2.3),a=sin(t*TAU*1.55);X[HY]=.42*a*k;X[HX]=-.05*k;X[TY]+=-.05*a*k;el(X,1,.30,1.44,.24-.055*a,[1,.1,2,.2],k);X[WR]+=-.10*a*k;bilek(X,1,1.25*k,0);X[GR]=mx(.07,.022,k);X[IS]=1;el(X,0,.03,1.06,.235,[-.3,.6,1.5,.5],k*.9)},
  otur(X,t){const s=sin(t*.8);X[RX]=-.80;X[PL]=0;X[RY]=X[RZ]=0;X[SIT]=1;X[TX]=-.10+.02*s;X[TY]=.05*sin(t*.4);X[LL]=2.16;X[LL+1]=-1.58;X[LR]=1.62;X[LR+1]=-.32;X[AK]=.02;X[AK+1]=-.10;X[YN]=.05;X[YN+1]=.12;X[HX]=.04;X[HY]=.22*sin(t*.37);v3(X,AR,-.72,.24,.06);X[WR]=0;bilek(X,1,1.2,-1.0);X[GR]=.2;el(X,0,.44,1.10,.12,[1,.1,.8,.1])},
  zipla(X,t,b){dans(X);const f=fr(b),u=max(0,sin((f-.12)/.76*PI)),j=f>.12&&f<.88?.17*u:0,c=1-ss(0,.16,f)*(1-ss(.84,1,f));X[RX]=-.03-.085*c;X[TX]=-.03-.06*c;X[HX]=.12;X[TY]=.10*sin(b*PI);for(const s of[0,1]){v3(X,s?AR:AL,2.60-.18*c,.22,.30+.45*c);X[GL+s*8]=.03}ayak(X,0,.02,.05*u,-.5*u);ayak(X,1,-.02,.05*u,-.5*u);X[RX]+=j},
  esne(X,t){const k=ara(t,0,.7,3.1,3.9),y=ara(t,1.1,1.6,2.0,2.5)-ara(t,2.1,2.5,2.8,3.2);X[RX]+=.02*k;X[TX]+=.10*k;X[HX]+=.22*k;X[TZ]=.20*y;el(X,0,.02,1.93,.05,[2.8,.2,.4,.3],k);el(X,1,.03,1.94,.05,[2.8,.2,.4,.3],k);X[GL]=X[GR]=.05;ayak(X,0,.03,.035*k,-.35*k);ayak(X,1,-.03,.035*k,-.35*k)},
  kollar(X,t){X[CR]=1;v3(X,AL,.42,-.05,1.75);v3(X,AR,.42,-.05,1.65);X[WL]=X[WR]=0;X[TX]+=.03;X[HX]+=.03;X[HZ]+=.05*sin(t*.6);X[GL]=X[GR]=.07}};
/** tekerlekteki hareketler: [ad, işlev, süre (0: yürüyene kadar), tam: 1 bütün beden, NPC modeline düşünce yerine geçen duruş, öbek] */
export const HAREKET=[
  ['El salla','salla',2.1,0,A.WAVE],['Alkışla','alkis',4,0,A.IDLE],['Evet','evet',1.9,0,A.IDLE],['Hayır, olmaz','hayir',2.3,0,A.IDLE],['Gül','k:gul',5.9,1,A.IDLE],['Otur','otur',0,1,A.GROUND],
  ['Techno','k:techno',0,1,A.BOUNCE],['House','k:house',0,1,A.DANCE],['Hip-hop','k:hiphop',0,1,A.HIPHOP],['Rahat dans','k:rahat',0,1,A.SWAY]];
/** bu numaradan sonrası dans: çevredekiler alkışlar */
export const DANS=7;
/** oturur gibi alçalan hareketlerde kamera ne kadar iner */
export const ALCAK={otur:-.72};

// --- oyunun başlattığı duruşlar (yatma, jetski, dans oyunu, telefon...)
const K={
  [A.SIT](X,t){const s=sin(t);X[RX]=-.44;X[PL]=X[RY]=X[RZ]=0;X[SIT]=1;X[LL]=X[LR]=1.42;X[LL+1]=X[LR+1]=-1.42;X[AK]=X[AK+1]=0;X[YN]=X[YN+1]=.10;X[TX]=-.08+.02*s;for(const i of[0,1])el(X,i,.36,1.04,.12,[.5,.1,.8,.2]);X[HY]=.18*sin(t*.4)},
  [A.LIE](X){X.fill(0);X[PT]=PI/2;X[RX]=-.785;X[DX]=-.055;v3(X,AL,.02,.14,.12);v3(X,AR,.02,.14,.12);X[HX]=.12;X[GL]=X[GR]=.07},
  [A.RIDE](X,t){X[RX]=-.44;X[PL]=X[RY]=X[RZ]=0;X[TX]=-.20+.02*sin(t*2.6);X[TY]=X[TZ]=0;X[HX]=.16;X[HY]=.10*sin(t);v3(X,AL,1.18,.14,.20);v3(X,AR,1.18,.14,.20);X[WL]=X[WR]=0;X[LL]=X[LR]=1.12;X[LL+1]=X[LR+1]=-1.48;X[YN]=X[YN+1]=.34;X[AK]=X[AK+1]=.3;X[GL]=X[GR]=.022},
  [A.PLAY](X,t){const s=.02*sin(t*7);v3(X,AL,.27+s,-.04,1.06);v3(X,AR,.27-s,-.04,1.06);v3(X,WL,.41,.04,.45);v3(X,WR,.41,.04,.45);X[GL]=X[GR]=.040;X[HX]=-.12+.04*sin(t);X[HY]=.05*sin(t*1.7);X[TX]=-.04},
  [A.SELFIE](X,t){X[HX]=.03;X[HY]=-.10;X[TY]=.10;v3(X,AR,1.38,.20,.22);v3(X,WR,.15,-.4,0);v3(X,AL,.75,.30,2.05);X[GL]=.022;X[IS]=3;X[HZ]=.10*sin(t*.7)},
  [A.DJ](X,t,b){const h=.5-.5*cos(b*TAU),k=ss(.5,.62,sin(b*.0982+1)),q=sin(t*2.6);X[RX]=-.03*h-.012;X[TX]=-.14+.04*h;X[HX]=-.10-.14*h;X[HY]=.16*sin(t*.7);v3(X,AL,.86+.05*q,.12,.75);v3(X,AR,mx(.86-.05*q,2.55,k),.14,mx(.75,.30+.3*h,k));for(let i=0;i<2;i++)ayak(X,i,i?-.02:.05,0,0)},
  [A.HANDS]:F.zipla,...Object.fromEntries([[A.HIPHOP,'hiphop'],[A.BOUNCE,'techno'],[A.DANCE,'house'],[A.SWAY,'rahat']].map(([a,k])=>[a,(X,t,b)=>kayit(X,k,t,b)])),[A.WAVE]:F.salla,[A.CROSS]:F.kollar,[A.GROUND]:F.otur};
/** başka dosyalar buraya duruş ekler (oyun/spor-durus.js); SURER: hareket ederken de geçerli olanlar */
export {K as DURUS,el,ayak,bilek,yer,v3};export const SURER=new Set(),EK={TX,TY,TZ,HX,HY,HZ,GL,GR,RX,RY,RZ,PL,YN,PT,YT,DX,XX,AL,AR,WL,WR};
const USTU=new Set([A.PLAY,A.SELFIE,A.WAVE,A.CROSS]); // yalnız üst bedeni kullananlar

// --- uzun durunca küçük hareketler
const BOS=[
  (X,t)=>{const k=ara(t,0,.4,1.7,2.2);el(X,0,.27,1.30,.02,[.6,.3,1.8,.6],k);bilek(X,0,.7*k,0);X[HX]=mx(X[HX],-.34,k);X[HY]=mx(X[HY],.16,k)}, // saate bak
  (X,t)=>{const k=ara(t,0,.5,2.7,3.2),y=sin((t-.4)*2);X[HY]=mx(X[HY],.75*y,k);X[TY]=mx(X[TY],.22*y,k)}, // etrafa bak
  (X,t)=>{const k=ara(t,0,.4,1.8,2.3);el(X,1,-.02,1.76+.012*sin(t*17),.10,[1.9,.8,2.2,.3],k);X[HX]+=-.10*k;X[HZ]+=.10*k;X[GR]=.05}, // başını kaşı
  (X,t)=>F.esne(X,t),
  (X,t)=>{const k=ara(t,0,.5,3.4,4);el(X,0,.03,1.05,.235,[-.3,.6,1.5,.5],k);el(X,1,.03,1.05,.235,[-.3,.6,1.5,.5],k);X[TX]+=.04*k}],BOSS=[2.3,3.2,2.4,3.9,4];

// --- elde tutma, yeme, içme, telefon: üst bedene biner
const TUT={},grip=f=>f&(FL.CUP|FL.CAN)?.042:f&FL.SIMIT?.022:f&FL.BURGER?.058:.046;
export const ISIRSN=1.25;
function ust(X,S,p){const f=p.f,ic=!!(f&(FL.CUP|FL.CAN)),yi=!!(f&(FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER));
  if(f&FL.BAGP){X[GR]=.022;X[AR]*=.35;X[AR+1]=max(X[AR+1],.13);X[AR+2]=.10;X[WR]=0}
  if(ic||yi){const t=S.isT,k=t<ISIRSN?ara(t,0,.34,.80,ISIRSN):0,ko=ss(2.5,5,S.v),sar=(.04*ko)*sin(S.ph*TAU*2),bur=f&FL.BURGER?1:0;
    v3(X,AR,.10+X[TX]*-.6,.07,1.44+sar);v3(X,WR,.30,-.09,.07-sar);X[GR]=grip(f);
    if(k>0){const Z=ic?[1.33,-.12,1.94]:[1.32,-.12,1.71],W=ic?[.68,-.34,-.60]:[.71,-1.31,-.42],di=ic?.16*ara(t,.30,.48,.66,.85):0,ck=ic?0:.05*ara(t,.40,.47,.50,.58);kar(X,AR,Z,k);kar(X,WR,W,k);X[WR+2]-=di;X[HX]=mx(X[HX],(ic?.10+di*.9:-.12)+ck,k);X[HY]*=1-k;X[HZ]*=1-k;X[TX]*=1-.4*k;
      if(bur){kar(X,AL,Z,k);kar(X,WL,W,k);X[GL]=mx(X[GL],.058,k)}}
    else if(!ic&&t<ISIRSN+1.8){const c=1-ss(ISIRSN+1.3,ISIRSN+1.8,t);X[HX]+=.022*sin(t*15)*c} // çiğneme
    if(bur&&k<1&&S.v<.4){const q=(1-k);el(X,0,.30,1.12,.0,[.4,.0,1.5,.7],q*.0)}
    X[BT]=p.kal===undefined?0:1-p.kal}}
function telefon(X,S){const w=ss(.5,1.5,S.v);X[HX]=-.42+.12*w;X[HY]*=.2;X[HZ]=0;v3(X,AR,.44+.02*sin(S.t*1.3),-.06,1.75);v3(X,WR,.78,-1.05,.60);X[GR]=.125;X[TEL]=1}

/** kişinin duruşunu dt kadar ilerlet; p.X sonuçtur. b müzik vuruşu */
export function oynat(p,dt,b){let S=p.S;const X=p.X??=new Float32Array(N);
  if(!S){S=p.S={H:new Float32Array(N),D:new Float32Array(N),v:0,vy:0,ph:0,t:0,kt:0,w:1,T:.2,k:'',cok:0,cv:0,o:fr(p.ph),x:p.x,y:p.y,z:p.z,yat:0,a:p.a,is:p.isir|0,isT:9,bs:7+6*Math.random(),bi:-1,bl:0,by:0,bx:0};S.ilk=1}
  S.t+=dt;const dx=p.x-S.x,dz=p.z-S.z,dy=p.y-S.y,d=Math.hypot(dx,dz);
  if(dt>0){const v=p.hiz??(d/dt>16?S.v:d/dt);S.v+=(v-S.v)*(p.hiz===undefined?1-Math.exp(-dt*12):1);if(d/dt<16){const e=1-Math.exp(-dt*20);S.vy+=(dy/dt-S.vy)*e;S.yat+=(cl(wr(p.a-S.a)/dt*.045*cl(S.v/4),-.24,.24)-S.yat)*(1-Math.exp(-dt*7))}
    if(p.adim!==undefined)S.ph=p.adim;else S.ph+=dt*adimHiz(S.v)}
  S.x=p.x;S.y=p.y;S.z=p.z;S.a=p.a;const an=p.an,hv=an===A.JUMP&&!p.hr;
  // iniş: yay gibi çöküp doğrulur
  if(S.hv&&!hv){S.cv+=cl(-S.ivy,0,8)*.28}if(hv)S.ivy=S.vy;else if(!S.hv)S.ivy=0;for(let i=0,n=Math.ceil(dt/.012),h=dt/n;i<n;i++){S.cv+=(-170*S.cok-17*S.cv)*h;S.cok+=S.cv*h}S.cok=cl(S.cok,-.02,.26);
  if(hv&&!S.hv)S.sag=fr(S.ph)>.25&&fr(S.ph)<.75?1:0;S.hv=hv;
  if((p.isir|0)!==S.is){S.is=p.isir|0;S.isT=0}else S.isT+=dt;
  // müzik değişince vuruş sıçrar: dans yeni yerine karışarak geçer
  if(Math.abs(b-S.lb)>.4+dt*4)S.vz=(S.vz|0)+1;S.lb=b;S.vz|=0;
  // ne oynuyor
  const h=p.hr>0?HAREKET[p.hr-1]:null,yurur=an===A.WALK||an===A.RUN||S.v>.6,oz=!h&&(!yurur||SURER.has(an))&&!hv?K[an]:null,tel=p.tel||an===A.PHONE;
  const bos=!h&&!oz&&!hv&&!yurur&&!tel&&(an===A.IDLE||an===A.DRINK)&&!(p.f&(FL.CUP|FL.CAN|FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER|FL.BAGP));
  if(!bos){S.bs=9+7*Math.random();S.bi=-1}else if(S.bi>=0){if(S.bt+dt>BOSS[S.bi]){S.bi=-1;S.bs=8+9*Math.random()}}else if((S.bs-=dt)<0){S.bi=Math.random()*BOS.length|0;S.bt=0}
  const elde=p.f&(FL.CUP|FL.CAN|FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER|FL.BAGP),key=(hv?'h':h?'e'+p.hr+(p.hs||''):oz?'o'+an:'y')+(tel?'t':'')+(elde||'')+(S.bi>=0?'b'+S.bi:'')+(h&&h[3]&&!h[2]||oz?'v'+S.vz:'');
  const yeni=key!==S.k;if(yeni){const o=S.k[0];S.T=S.ilk?0:hv||SURER.has(an)?.12:o==='h'?.18:key[0]==='e'&&h[3]||o==='e'||o==='o'?.34:.26;S.k=key;S.kt=0}else S.kt+=dt;if(S.bi>=0)S.bt=S.kt;
  // hedef duruş
  const H=S.H;H.fill(0);if(hv)hava(H,S);else if(h&&h[3]){dur(H,S);yap(h[1],H,S.kt,b,S)}else if(oz){dur(H,S);oz(H,S.kt,b,S,p)}else{yer(H,S);if(h)yap(h[1],H,S.kt,b,S);else if(S.bi>=0)BOS[S.bi](H,S.kt)}
  const tam=h&&h[3]||oz&&!USTU.has(an);if(tel&&!tam)telefon(H,S);else if(elde&&!(h&&!h[3])&&!oz)ust(H,S,p);if(elde&&p.kal!==undefined)H[BT]=1-p.kal;
  // dönüşe yatma, bakış
  if(!tam){H[TZ]+=-S.yat;H[RY]+=0;const bk=p.bak,e=1-Math.exp(-dt*8),iy=bk&&!h&&!tel&&!hv&&S.isT>ISIRSN?cl(wr(bk[0]-p.a),-1.9,1.9):0,git=abs(iy)>1.85?0:cl(iy,-1.05,1.05);S.by+=(git-S.by)*e;S.bx+=((bk&&!h&&!tel&&S.isT>ISIRSN?cl(-bk[1]*.55,-.35,.35):0)-S.bx)*e;H[HY]=cl(H[HY]+S.by*.72,-1.15,1.15);H[TY]+=S.by*.20;H[HX]+=S.bx}
  if(yeni){for(let i=0;i<N;i++)S.D[i]=S.ilk?0:X[i]-H[i];S.D[RZ]=wr(S.D[RZ]);S.D[PT]=wr(S.D[PT]);S.D[BT]=S.D[TEL]=S.D[IS]=0;S.w=0;S.ilk=0}else S.w+=dt;
  const u=S.T>0?cl(S.w/S.T):1,q=1-u*u*u*(u*(6*u-15)+10);for(let i=0;i<N;i++)X[i]=H[i]+S.D[i]*q;return X}
/** aynadaki eş: sağ ile sol yer değişir */
export function ayna(p,o){const X=p.X??=new Float32Array(N),Y=o.X;if(!Y)return;X.set(Y);for(const[a,b,n]of[[AL,AR,3],[LL,LR,2],[WL,WR,3],[GL,GR,1],[AK,AK+1,1],[YN,YN+1,1],[BL,BR,1]])for(let i=0;i<n;i++){X[a+i]=Y[b+i];X[b+i]=Y[a+i]}for(const i of[TY,TZ,HY,HZ,RY,RZ,YT])X[i]=-Y[i]}
