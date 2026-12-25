// Oyuncuların hareketleri: duruş burada, işlemcide hesaplanır; hero.js küçük bir dokuyla ekran kartına yollar.
// NPC'ler bunu kullanmaz, onların duruşu people.js'teki shader'dadır.
// Eksenler: x ileri, y yukarı, z sağ. Açılar radyan: omuz [ileri, yana, dirsek], gövde -x öne eğik, +y sola dönük, +z sağa yatık.
import {A,FL} from './world/durus.js';
export const N=40;
const TX=0,TY=1,TZ=2,HX=3,HY=4,AL=5,AR=8,GL=11,LL=12,LR=14,RX=16,RY=17,RZ=18,GR=19,WL=20,HZ=23,WR=24,SIT=27,CR=28,PL=30,BT=31,AK=32,YN=34,PT=36,DX=37,TEL=38,IS=39;
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,max=Math.max,min=Math.min,abs=Math.abs;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mx=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},fr=x=>x-Math.floor(x),wr=a=>a-TAU*Math.round(a/TAU);
/** ara: a'dan b'ye çıkar, c'den d'ye iner */
const ara=(x,a,b,c,d)=>ss(a,b,x)*(1-ss(c,d,x));
const tab=(T,v)=>{for(let i=1;i<T.length;i++)if(v<T[i][0]){const a=T[i-1],b=T[i];return mx(a[1],b[1],cl((v-a[0])/(b[0]-a[0])))}return T.at(-1)[1]};
const v3=(X,i,a,b,c)=>{X[i]=a;X[i+1]=b;X[i+2]=c},kar=(X,i,q,k)=>{for(let j=0;j<q.length;j++)X[i+j]=mx(X[i+j],q[j],k)};

// --- ters kinematik
const L1=.41,L2=.425,KAL=.915;
/** ayağı yere göre (x ileri, y yükseklik) koy; p ayak ucu açısı */
// bacak tam açılmaya yaklaşırken yumuşakça durur, yoksa diz bir karede kilitlenip açılır
let YUM=0; // 0 dururken bacak düz, 1 koşarken yumuşak
const uz=r=>{const d=Math.min(r,L1+L2-.003);return r<.79||!YUM?d:mx(d,.79+.042*(1-Math.exp(-(r-.79)/.042)),YUM)};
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
const ADIM=[[0,.8],[.5,.85],[2,1.5],[3.5,2.35],[5.6,3.25],[8,4.1]],BAS=[[0,.66],[2,.6],[3.4,.42],[5.6,.29],[8,.24]];
/** [[w, değer]...] anahtarlarından yumuşak eğri */
const anah=(T,w)=>{const n=T.length;let i=0;while(i<n-2&&w>T[i+1][0])i++;const e=j=>{const a=T[max(0,j-1)],b=T[min(n-1,j+1)];return(b[1]-a[1])/(b[0]-a[0])},a=T[i],b=T[i+1],h=b[0]-a[0],t=cl((w-a[0])/h),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*h*e(i)+(3*t2-2*t3)*b[1]+(t3-t2)*h*e(i+1)};
const G0=new Float32Array(N),G1=new Float32Array(N);
/** bu hızda saniyede kaç tam adım çifti atılır: ayak yerde kaymasın diye boya bağlıdır */
export const adimHiz=v=>v/tab(ADIM,v);
function yuru(X,S){const v=S.v,ph=S.ph,b=tab(BAS,v),L=tab(ADIM,v),s=b*L/2,k=ss(2.4,4.6,v),a=TAU*(ph-b/2),c2=cos(2*a),r=cos(a);
  X[RX]=mx(-.032,-.052,k)+mx(.018,-.030,k)*c2-S.cok;X[RY]=mx(.018,.008,k)*-r;X[PL]=0;X[RZ]=mx(.07,.13,k)*r;
  YUM=mx(.5,1,k);
  for(let i=0;i<2;i++){const u=fr(ph+i*.5);let x,y,p;if(u<b){const w=u/b,q=ss(.5,1,w);x=s*(1-2*w);y=q*mx(.055,.09,k);p=-q*mx(.62,.85,k)+mx(.30,.06,k)*(1-ss(0,.22,w))}
    else{const w=(u-b)/(1-b),e=w*w*(3-2*w);x=-s+2*s*e;y=mx(.055,.09,k)*(1-w)*(1-w)*(1+2*w)+mx(.075,.29,k)*Math.pow(sin(PI*Math.pow(w,mx(.95,.84,k))),mx(1,1.25,k));p=mx(mx(-.62,-.85,k),mx(.30,.06,k),ss(.1,.95,w))}
    const c=mx(.02,-.07,k);ayak(X,i,x+c,y,p);
    // koşuda havadaki bacak ayağın yolunu değil eklem açılarını izler: topuk arkada toplanır, diz öne savrulur, baldır yere uzanır
    if(u>=b&&k>0){const w=(u-b)/(1-b),j=i?LR:LL;G0[RX]=G1[RX]=X[RX];ayak(G0,i,c-s,mx(.055,.09,k),-mx(.62,.85,k));ayak(G1,i,c+s,0,mx(.30,.06,k));
      const q0=G0[j],q1=G1[j],d0=G0[j+1],d1=G1[j+1],dm=-mx(1.25,1.75,ss(3,8,v));
      X[j]=mx(X[j],anah([[0,q0],[.13,q0-.03],[.48,mx(q0,q1,.62)],[.80,q1+.07],[1,q1]],w),k);X[j+1]=mx(X[j+1],anah([[0,d0],[.36,dm],[.60,dm*.80],[.88,d1-.16],[1,d1]],w),k);X[AK+i]=mx(X[AK+i],mx(G0[AK+i],G1[AK+i],ss(0,.7,w)),k)}}
  YUM=0;
  // kollar bacağın tersine; gövde kalçanın tersine döner
  X[TX]=mx(-.035,-.17,k)-.004*v*k;X[TY]=-X[RZ]-mx(.07,.20,k)*r;X[TZ]=.012*r;X[HX]=mx(.02,.13,k);X[HY]=mx(.05,.10,k)*r;
  const ge=(j,q)=>{const f=max(0,q),g=max(0,-q);v3(X,j,mx(.36,.64,k)*q+mx(.02,-.15,k),mx(.065,.08,k),mx(.22+.24*f,1.25+.18*f-.22*g,k))};ge(AL,-r);ge(AR,r);X[WL]=X[WR]=mx(.05,.20,k);X[GL]=X[GR]=mx(.075,.034,k)}
function dur(X,S){const t=S.t*.9+S.o*40,s1=sin(t*.9),s2=sin(t*.31+1),ag=sin(t*.23)*.7+sin(t*.11+2)*.5;
  X[RX]=-.014+.004*s1-S.cok;X[RY]=.028*ag;X[PL]=1;X[RZ]=.04*s2;X[TX]=.012*s1-.01;X[TY]=.05*s2;X[TZ]=-.022*ag;X[HX]=.02*sin(t*.7);X[HY]=.12*s2;X[HZ]=.03*ag;
  v3(X,AL,.05+.02*s1,.068,.26);v3(X,AR,.03-.02*s1,.068,.30);X[WL]=X[WR]=.10;X[GL]=X[GR]=.070;ayak(X,0,.035);ayak(X,1,-.035);X[YN]=X[YN+1]=.025}
function yer(X,S){const k=ss(.12,1.0,S.v);if(k<1)dur(X,S);if(k<=0)return;if(k>=1){yuru(X,S);return}Y.set(X);yuru(X,S);for(let i=0;i<N;i++)X[i]=mx(Y[i],X[i],k)}
const Y=new Float32Array(N);
function hava(X,S){const c=ss(-3.2,3.2,S.vy),r=S.sag?1:0,k=ss(1,4,S.v);dur(X,S);X[RX]=.02;X[PL]=0;X[RY]=0;X[RZ]=0;X[TX]=mx(-.20,-.06,c);X[TY]=(r?1:-1)*.18*k;X[HX]=mx(-.16,.10,c);X[HY]=0;
  const o=r?LR:LL,a=r?LL:LR;X[o]=mx(.36,.70,c);X[o+1]=mx(-.44,-.95,c);X[a]=mx(.12,-.24-.25*k,c);X[a+1]=mx(-.36,-.50-.35*k,c);X[AK]=X[AK+1]=mx(-.10,-.45,c);
  const y=.5+.5*sin(S.kt*9);for(const[i,q]of[[AL,r?1:-1],[AR,r?-1:1]])v3(X,i,mx(.20,.25+.60*q*k,c),mx(.52+.05*y,.24,c),mx(.55,.95,c));X[GL]=X[GR]=.05}

// --- hareketler: f(X, t: başlangıçtan beri sn, b: müzik vuruşu, S); X'te durma ya da yürüme duruşu hazırdır
const zip=(x,k=3)=>Math.pow(abs(sin(x*PI)),1/k),vur=b=>.5-.5*cos(fr(b)*TAU);
const dans=(X)=>{X[PL]=1;X[HY]=X[HZ]=X[RZ]=X[TY]=X[TZ]=0;X[YN]=X[YN+1]=.05;X[GL]=X[GR]=.055};
const F={
  salla(X,t){const k=ara(t,0,.2,2.2,2.6),a=sin(t*10.5);X[TZ]-=.05*k;X[HZ]+=.10*k;kar(X,AR,[2.42,.32+.14*a,.62+.34*a],1);bilek(X,1,1.35,.06*a);X[GR]=.2},
  alkis(X,t){const f=fr(t*2.7),d=.030+.15*Math.pow(sin(PI*f),.8),y=1.27+.02*sin(t*3);X[TX]+=.03*cos(t*2.7*TAU);X[HX]+=.05;el(X,0,.36,y,d,[.7,.05,1.5,.5]);el(X,1,.38,y+.02,d+.004,[.7,.05,1.5,.5]);X[GL]=X[GR]=.2;bilek(X,0,0,.10);bilek(X,1,0,.10)},
  evet(X,t){const k=ara(t,0,.15,1.5,1.9),a=sin(t*TAU*1.75);X[HX]=mx(X[HX],-.10+.24*a,k);X[HY]*=1-k;X[TX]+=-.035*k+.02*a*k;el(X,1,.30,1.22,.24,[.5,.1,1.7,.1],k);bilek(X,1,-.4*k,.1);X[GR]=mx(.07,.022,k);X[IS]=2},
  hayir(X,t){const k=ara(t,0,.18,1.9,2.3),a=sin(t*TAU*1.55);X[HY]=.42*a*k;X[HX]=-.05*k;X[TY]+=-.05*a*k;el(X,1,.30,1.44,.24-.055*a,[1,.1,2,.2],k);X[WR]+=-.10*a*k;bilek(X,1,1.25*k,0);X[GR]=mx(.07,.022,k);X[IS]=1;el(X,0,.03,1.06,.235,[-.3,.6,1.5,.5],k*.9)},
  isaret(X,t){const k=ss(0,.22,t);X[TX]-=.06*k;X[TY]+=.24*k;X[HY]=-.16*k;kar(X,AR,[1.52+.02*sin(t*9),-.02,.05],k);X[WR]=0;bilek(X,1,0,0);X[GR]=mx(.07,.022,k);X[IS]=1;el(X,0,.04,1.05,.235,[-.3,.6,1.5,.5],k)},
  omuz(X,t){const k=ara(t,0,.24,1.25,1.75);X[HZ]=.20*k;X[HX]=.06*k;X[TX]+=.05*k;X[RX]-=.012*k;for(const s of[0,1]){el(X,s,.20,1.17+.03*k,.45,[.3,.25,1.5,-.6],k);bilek(X,s,-1.45*k,-.25*k);X[GL+s*8]=mx(.07,.2,k)}bas(X)},
  gul(X,t){const a=sin(t*19),d=ss(1.2,1.7,t)*(1-ss(2.6,3.1,t));X[RX]-=.03+.05*d-.010*a;X[TX]=mx(.16,-.55,d)+.035*a;X[HX]=mx(.24,.06,d)+.06*a;X[HY]=.12*sin(t*2.1);X[TZ]=.05*sin(t*1.7);el(X,0,.175,1.10,.02,[.3,.1,1.6,.9]);el(X,1,mx(.18,.26,d),mx(1.14,.80,d),mx(.05,.17,d),[.3,.1,1.4,.6]);X[GR]=X[GL]=.12;ayak(X,0,.06);ayak(X,1,-.06);X[YN]=X[YN+1]=.06},
  otur(X,t){const s=sin(t*.8);X[RX]=-.80;X[PL]=0;X[RY]=X[RZ]=0;X[SIT]=1;X[TX]=-.10+.02*s;X[TY]=.05*sin(t*.4);X[LL]=2.16;X[LL+1]=-1.58;X[LR]=1.62;X[LR+1]=-.32;X[AK]=.02;X[AK+1]=-.10;X[YN]=.05;X[YN+1]=.12;X[HX]=.04;X[HY]=.22*sin(t*.37);v3(X,AR,-.72,.24,.06);X[WR]=0;bilek(X,1,1.2,-1.0);X[GR]=.2;el(X,0,.44,1.10,.12,[1,.1,.8,.1])},
  // danslar
  halay(X,t,b){dans(X);const f=b%4,h=vur(b),y=sin(b*PI/2),sk=ss(1.9,2.3,f)*(1-ss(2.7,3.1,f)),so=ss(2.95,3.3,f)*(1-ss(3.7,4,f)),om=sin(b*TAU);X[RX]=-.075+.055*h;X[RY]=.07*y;X[TY]=.13*om;X[TZ]=-.05*y;X[HX]=.08;X[HY]=-.25*y;X[TX]=.03;for(const s of[0,1]){el(X,s,.12,1.36+.04*h,.47,[.5,.8,1.7,-.3]);bilek(X,s,0,.1);X[GL+s*8]=.026}ayak(X,0,.05+.30*so,.13*so+.03*sk,.15*so);ayak(X,1,-.03+.30*sk,.13*sk+.03*so,.15*sk);X[YN]=X[YN+1]=.05},
  zeybek(X,t,b){dans(X);const u=(b/16)%1,d=ss(.60,.70,u)*(1-ss(.80,.92,u)),s=sin(b*PI/4),y=ss(0,1,fr(b/2)),st=Math.floor(b/2)%2,k=1-d;X[RZ]=TAU*ss(.05,.55,u);X[RX]=-.045-.42*d-.02*vur(b/2);X[RY]=.05*s*k;X[TX]=-.02-.12*d;X[TZ]=.09*s*k;X[HX]=.06;X[HY]=-.30*s;for(const i of[0,1]){const g=i?s:-s;v3(X,i?AR:AL,.10,1.38+.20*g,.42+.12*vur(b));X[i?WR:WL]=-.6;bilek(X,i,0,.35*vur(b*2));X[GL+i*8]=.035}
    const l=sin(PI*y)*k;ayak(X,0,.03+.36*d+(st?0:.16*l),st?0:.20*l,-.25*(st?0:l));ayak(X,1,-.03-.34*d+(st?.16*l:0),(st?.20*l:0)+.10*d,-.9*d-.25*(st?l:0))},
  robot(X,t,b){dans(X);const n=Math.floor(b),q=ss(0,.22,fr(b)),P=[[1.55,.05,1.55, .1,.05,1.5, .5,0],[.1,.05,1.5, 1.55,.05,1.55, -.5,0],[.2,1.35,1.57, .2,1.35,1.57, 0,.1],[.2,1.35,.05, .2,1.35,1.57, .7,0],[1.5,.1,.1, .2,.9,1.57, 0,-.25],[.2,1.35,1.57, .2,1.35,.05, -.7,0],[.8,.1,1.57, .8,.1,1.57, 0,.2],[0,.12,.1, 0,.12,.1, .3,-.3]],a=P[(n+7)%8],c=P[n%8],m=i=>mx(a[i],c[i],q),ti=.02*Math.exp(-fr(b)*9)*sin(fr(b)*60);v3(X,AL,m(0)+ti,m(1),m(2));v3(X,AR,m(3)+ti,m(4),m(5));X[WL]=X[WR]=0;X[HY]=m(6);X[TX]=m(7);X[TY]=m(6)*.45;X[RX]=-.03-.03*(n%2?q:1-q);X[HX]=-m(7)*.5;bilek(X,0,0,0);bilek(X,1,0,0);X[GL]=X[GR]=.2;ayak(X,0,.03);ayak(X,1,-.03)},
  disko(X,t,b){dans(X);const k=(1-cos(b*PI))/2,y=-cos(b*PI),tr=Math.floor(b/8)%2,i=tr?0:1;X[RX]=-.05-.03*vur(b);X[RY]=.09*y*(tr?-1:1);X[RZ]=.16*y;X[TY]=-.18*y;X[TZ]=-.10*y*(tr?-1:1);X[HX]=.10*k;X[HY]=(tr?1:-1)*.35*k;el(X,i,mx(.24,.30,k)+.20*sin(PI*k),mx(1.00,1.92,k),mx(-.10,.46,k),[mx(.5,2.4,k),.1,.5,.3]);X[GL+i*8]=.022;X[IS]=1;el(X,1-i,.03,1.05,.24,[-.3,.6,1.5,.5]);bas(X,.05,-.03);const q=max(0,-y)*(tr?1:1);ayak(X,i,-.03,.06*q,-.5*q)},
  tekno(X,t,b){dans(X);const f=fr(b),n=Math.floor(b)%2,k=ss(0,.45,f),l=sin(PI*cl(f/.5)),kay=ss(.5,1,f),h=l;X[RX]=-.07+.045*h;X[TX]=-.10+.05*h;X[HX]=.06-.05*h;X[TY]=(n?1:-1)*.14*mx(-1,1,k);const O=n?0:1;ayak(X,O,mx(-.24,.24,k)-.0*kay,.15*l,-.30*l);ayak(X,1-O,mx(.24,-.24,k),0,-.45*k*(1-kay*.6));for(const s of[0,1]){const u=s===O?1-k:k;v3(X,s?AR:AL,mx(.20,.90,u),.16,mx(1.30,1.55,u));X[s?WR:WL]=.35;X[GL+s*8]=.024}},
  hiphop(X,t,b){dans(X);const q=sin(b*PI),r=sin(b*PI/2),h=vur(b),cr=ss(5.7,6,b%8)*(1-ss(7.6,8,b%8));X[RX]=-.12-.05*h;X[RY]=.10*r;X[RZ]=.32*r;X[TX]=-.16-.08*h;X[TY]=.28*r;X[TZ]=.09*q;X[HX]=.02+.14*h;X[HY]=-.3*r;kar(X,AL,[.75+.6*r,.45,1.35-.45*q],1);kar(X,AR,[.75-.6*r,.45,1.35+.45*q],1);X[WL]=X[WR]=.35;if(cr>0){el(X,0,.34,1.26,-.06,[.7,.1,1.4,1],cr);el(X,1,.40,1.32,-.06,[.7,.1,1.4,1],cr)}X[GL]=X[GR]=.03;X[YN]=X[YN+1]=.14;ayak(X,0,.08+.05*r,.05*max(0,r),0);ayak(X,1,-.06-.05*r,.05*max(0,-r),0)},
  dalga(X,t,b){dans(X);const w=b*PI/2,d=j=>sin(w-j*.75);X[RX]=-.045-.025*d(3);X[RY]=.06*sin(w*.5);X[TZ]=-.09*d(3);X[TY]=.10*d(2.5);X[HZ]=.14*d(3);X[HX]=.03;v3(X,AL,.12,1.42+.30*d(1.6),.30+.34*d(.8));v3(X,AR,.12,1.42+.30*-d(4.6),.30+.34*-d(5.4));X[WL]=X[WR]=-1.25;bilek(X,0,0,.55*d(0));bilek(X,1,0,-.55*d(6.2));X[GL]=X[GR]=.2;bas(X,.04,-.04)},
  zipla(X,t,b){dans(X);const f=fr(b),u=max(0,sin((f-.12)/.76*PI)),j=f>.12&&f<.88?.17*u:0,c=1-ss(0,.16,f)*(1-ss(.84,1,f));X[RX]=-.03-.085*c;X[TX]=-.03-.06*c;X[HX]=.12;X[TY]=.10*sin(b*PI);for(const s of[0,1]){v3(X,s?AR:AL,2.60-.18*c,.22,.30+.45*c);X[GL+s*8]=.03}ayak(X,0,.02,.05*u,-.5*u);ayak(X,1,-.02,.05*u,-.5*u);X[RX]+=j},
  // tepkiler
  sevinc(X,t){const f=fr(t/.72),u=f>.18&&f<.82?sin((f-.18)/.64*PI):0,c=1-ss(0,.2,f)*(1-ss(.8,1,f)),k=ss(0,.12,t);X[RX]=-.03-.10*c;X[TX]=.02-.12*c;X[HX]=.18*(1-c);X[PL]=0;v3(X,AR,mx(2.35,2.85,1-c),.16,mx(1.35,.25,1-c));v3(X,AL,mx(.6,2.4,1-c),.30,mx(1.8,1.2,1-c));X[GL]=X[GR]=.022;ayak(X,0,.04,.02*u,-.4*u);ayak(X,1,-.04,.16*u,-.5*u);X[RX]+=.24*u*k},
  yuz(X,t){const k=ara(t,0,.35,2.3,2.8);X[HX]=mx(X[HX],-.34,k);X[HY]=.10*sin(t*5)*k;X[TX]+=-.09*k;el(X,1,.165,1.60,-.015,[1.3,.05,2.1,.5],k);bilek(X,1,-1.2*k,-.25*k);X[GR]=.2;el(X,0,.17,1.10,-.02,[.3,.1,1.5,.9],k)},
  selam(X,t){const k=ara(t,.05,.75,1.5,2.3);X[TX]=mx(X[TX],-.92,k);X[HX]=mx(X[HX],-.18,k);X[RX]-=.05*k;X[RZ]=0;el(X,1,mx(.18,.20,k),1.14,-.04,[.4,.1,1.6,1],k);kar(X,AL,[-.45,1.05,.22],k);X[GL]=X[GR]=.2;ayak(X,0,mx(.03,.26,k));ayak(X,1,mx(-.03,-.10,k))},
  pazi(X,t){const n=Math.floor(t/1.35)%2,q=ss(0,.35,fr(t/1.35)),y=(n?1:-1)*mx(-1,1,q),s=.03*sin(t*24)*q;X[TY]=.26*y;X[HY]=.32*y;X[HX]=.05;X[TX]=.05;X[RX]-=.03;for(const i of[0,1]){const u=(i?-y:y)*.5+.5;v3(X,i?AR:AL,.18,1.42,mx(1.35,2.15,u)+s);X[i?WR:WL]=-1.30;X[GL+i*8]=.022;bilek(X,i,0,.35*u)}ayak(X,0,.07);ayak(X,1,-.07);X[YN]=X[YN+1]=.10},
  esne(X,t){const k=ara(t,0,.7,3.1,3.9),y=ara(t,1.1,1.6,2.0,2.5)-ara(t,2.1,2.5,2.8,3.2);X[RX]+=.02*k;X[TX]+=.10*k;X[HX]+=.22*k;X[TZ]=.20*y;el(X,0,.02,1.93,.05,[2.8,.2,.4,.3],k);el(X,1,.03,1.94,.05,[2.8,.2,.4,.3],k);X[GL]=X[GR]=.05;ayak(X,0,.03,.035*k,-.35*k);ayak(X,1,-.03,.035*k,-.35*k)},
  sinav(X,t){const k=ss(.1,.9,t),d=t>1?.5-.5*cos((t-1)*TAU*.72):0,fi=mx(.325,.135,d);X[PL]=0;X[RY]=X[RZ]=X[TY]=X[TZ]=0;X[PT]=-(PI/2-fi)*k;X[RX]=mx(-.25*sin(PI*k),.075+.915*sin(fi)-.915,k);X[LL]=X[LR]=mx(X[LL],0,k);X[LL+1]=X[LR+1]=mx(X[LL+1],0,k);X[AK]=X[AK+1]=.10*k;X[TX]=0;X[HX]=.42*k;X[HY]=0;const h=.075+1.41*sin(fi)-.045;for(const s of[0,1]){el(X,s,h*cos(fi),1.41-h*sin(fi)-.02,.27,[1.5,.35,.6,-.2],k);bilek(X,s,0,-1.35*k);X[GL+s*8]=.2}},
  takla(X,t){const a=ss(0,.26,t)*(1-ss(.26,.36,t)),u=cl((t-.30)/.72),h=u>0&&u<1?4*u*(1-u):0,q=ss(.06,.42,u)*(1-ss(.60,.94,u)),i=ara(t,1.0,1.08,1.14,1.5);X[PL]=0;X[RZ]=X[RY]=X[TY]=X[TZ]=0;X[RX]=-.28*a-.20*i;X[TX]=-.30*a-.22*i-.55*q;X[HX]=.12*a-.25*q;const y=ss(.14,.42,t)*(1-ss(.5,.8,t));bas(X,.05,-.03);{const g=ss(0,.16,u)*(1-ss(.84,1,u));for(const s of[LL,LR]){X[s]=mx(X[s],2.0*q,g);X[s+1]=mx(X[s+1],-2.1*q,g)}X[AK]=mx(X[AK],-.5*(1-q),g);X[AK+1]=mx(X[AK+1],-.5*(1-q),g)}X[RX]+=1.02*h;X[PT]=TAU*(u<=0?0:u>=1?1:mx(u,ss(0,1,u),.75));for(const s of[0,1]){const w=s?AR:AL;v3(X,w,mx(-.75,2.7,y)*max(a,y)+1.05*q+.5*i,.12+.5*i,.2+1.0*q+.4*i);X[GL+s*8]=.05}},
  uzan(X,t){const k=ss(0,.9,t);X[PL]=0;X[RY]=X[RZ]=0;X[PT]=1.50*k;X[RX]=mx(-.35*sin(PI*k)*.6,-.775,k);X[LL]=.95*k;X[LL+1]=-1.55*k;X[LR]=mx(X[LR],.62,k);X[LR+1]=mx(X[LR+1],-.25,k);X[LR]=mx(X[LR],1.15,k);X[AK]=X[AK+1]=0;X[TX]=-.05*k;X[HX]=-.28*k;X[HY]=.12*sin(t*.5);for(const s of[0,1]){el(X,s,-.05,1.70,.10,[2.6,1.0,2.2,.2],k)}X[YN]=0},
  kollar(X,t){X[CR]=1;v3(X,AL,.42,-.05,1.75);v3(X,AR,.42,-.05,1.65);X[WL]=X[WR]=0;X[TX]+=.03;X[HX]+=.03;X[HZ]+=.05*sin(t*.6);X[GL]=X[GR]=.07}};
/** tekerlekteki hareketler: [ad, işlev, süre (0: yürüyene kadar), tam: 1 bütün beden, NPC modeline düşünce yerine geçen duruş, öbek] */
export const HAREKET=[
  ['El salla','salla',2.6,0,A.WAVE],['Alkışla','alkis',4,0,A.IDLE],['Evet','evet',1.9,0,A.IDLE],['Hayır, olmaz','hayir',2.3,0,A.IDLE],['İşaret et','isaret',2.4,0,A.IDLE],['Omuz silk','omuz',1.75,0,A.IDLE],['Gül','gul',3.4,1,A.IDLE],['Kol kavuştur','kollar',0,0,A.CROSS],
  ['Halay','halay',0,1,A.BOUNCE],['Zeybek','zeybek',0,1,A.SWAY],['Robot','robot',0,1,A.DANCE],['Disko','disko',0,1,A.SWAY],['Tekno','tekno',0,1,A.BOUNCE],['Hip-hop','hiphop',0,1,A.HIPHOP],['Dalga','dalga',0,1,A.SWAY],['Zıpla','zipla',0,1,A.HANDS],
  ['Sevin','sevinc',2.88,1,A.HANDS],['Yüzünü kapat','yuz',2.8,0,A.IDLE],['Selam ver','selam',2.3,1,A.IDLE],['Pazı göster','pazi',5.4,1,A.IDLE],['Esne','esne',3.9,1,A.IDLE],['Şınav çek','sinav',0,1,A.IDLE],['Ters takla','takla',1.55,1,A.JUMP],['Otur','otur',0,1,A.GROUND]];
export const OBEK=['Hareketler','Danslar','Tepkiler'];
export const hareket=ad=>HAREKET.findIndex(h=>h[1]===ad)+1;
/** oturur gibi alçalan hareketlerde kamera ne kadar iner */
export const ALCAK={otur:-.72,sinav:-.70,uzan:-.75};

// --- oyunun başlattığı duruşlar (yatma, jetski, dans oyunu, telefon...)
const K={
  [A.SIT](X,t){const s=sin(t);X[RX]=-.44;X[PL]=X[RY]=X[RZ]=0;X[SIT]=1;X[LL]=X[LR]=1.42;X[LL+1]=X[LR+1]=-1.42;X[AK]=X[AK+1]=0;X[YN]=X[YN+1]=.10;X[TX]=-.08+.02*s;for(const i of[0,1])el(X,i,.36,1.04,.12,[.5,.1,.8,.2]);X[HY]=.18*sin(t*.4)},
  [A.LIE](X){X.fill(0);X[PT]=PI/2;X[RX]=-.785;X[DX]=-.055;v3(X,AL,.02,.14,.12);v3(X,AR,.02,.14,.12);X[HX]=.12;X[GL]=X[GR]=.07},
  [A.RIDE](X,t){X[RX]=-.44;X[PL]=X[RY]=X[RZ]=0;X[TX]=-.20+.02*sin(t*2.6);X[TY]=X[TZ]=0;X[HX]=.16;X[HY]=.10*sin(t);v3(X,AL,1.18,.14,.20);v3(X,AR,1.18,.14,.20);X[WL]=X[WR]=0;X[LL]=X[LR]=1.12;X[LL+1]=X[LR+1]=-1.48;X[YN]=X[YN+1]=.34;X[AK]=X[AK+1]=.3;X[GL]=X[GR]=.022},
  [A.PLAY](X,t){const s=.02*sin(t*7);v3(X,AL,.27+s,-.04,1.06);v3(X,AR,.27-s,-.04,1.06);v3(X,WL,.41,.04,.45);v3(X,WR,.41,.04,.45);X[GL]=X[GR]=.040;X[HX]=-.12+.04*sin(t);X[HY]=.05*sin(t*1.7);X[TX]=-.04},
  [A.SELFIE](X,t){X[HX]=.03;X[HY]=-.10;X[TY]=.10;v3(X,AR,1.38,.20,.22);v3(X,WR,.15,-.4,0);v3(X,AL,.75,.30,2.05);X[GL]=.022;X[IS]=3;X[HZ]=.10*sin(t*.7)},
  [A.DANCE](X,t,b){const q=sin(b*PI),r=sin(b*PI/2),h=.5-.5*cos(b*TAU),c=b%16,k=ss(7.6,8,c)-ss(15.6,16,c);dans(X);X[RX]=-.05*h-.01;X[RY]=.09*q;X[RZ]=mx(.25*r,-.55*r,k);X[TX]=.04-.10*h;X[TY]=.22*r;X[TZ]=.10*q;X[HX]=.10;X[HY]=.25*r;const p=max(0,r),n=max(0,-r);v3(X,AL,mx(1.35+.9*p,2.5+.35*q,k),mx(1.05-.4*p,.35+.3*r,k),.35);v3(X,AR,mx(1.35+.9*n,2.5-.35*q,k),mx(1.05-.4*n,.35-.3*r,k),.35);ayak(X,0,.02+.10*max(0,q),.16*max(0,q),-.5*max(0,q));ayak(X,1,-.02+.10*max(0,-q),.16*max(0,-q),-.5*max(0,-q))},
  [A.DJ](X,t,b){const h=.5-.5*cos(b*TAU),k=ss(.5,.62,sin(b*.0982+1)),q=sin(t*2.6);X[RX]=-.03*h-.012;X[TX]=-.14+.04*h;X[HX]=-.10-.14*h;X[HY]=.16*sin(t*.7);v3(X,AL,.86+.05*q,.12,.75);v3(X,AR,mx(.86-.05*q,2.55,k),.14,mx(.75,.30+.3*h,k));for(let i=0;i<2;i++)ayak(X,i,i?-.02:.05,0,0)},
  [A.HIPHOP]:F.hiphop,[A.BOUNCE]:F.tekno,[A.HANDS]:F.zipla,[A.SWAY]:F.disko,[A.WAVE]:F.salla,[A.CROSS]:F.kollar,[A.GROUND]:F.otur};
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
  // ne oynuyor
  const h=p.hr>0?HAREKET[p.hr-1]:null,yurur=an===A.WALK||an===A.RUN||S.v>.6,oz=!h&&!yurur&&!hv?K[an]:null,tel=p.tel||an===A.PHONE;
  const bos=!h&&!oz&&!hv&&!yurur&&!tel&&(an===A.IDLE||an===A.DRINK)&&!(p.f&(FL.CUP|FL.CAN|FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER|FL.BAGP));
  if(!bos){S.bs=9+7*Math.random();S.bi=-1}else if(S.bi>=0){if(S.bt+dt>BOSS[S.bi]){S.bi=-1;S.bs=8+9*Math.random()}}else if((S.bs-=dt)<0){S.bi=Math.random()*BOS.length|0;S.bt=0}
  const elde=p.f&(FL.CUP|FL.CAN|FL.SAND|FL.PIZZA|FL.SIMIT|FL.BURGER|FL.BAGP),key=(hv?'h':h?'e'+p.hr+(p.hs||''):oz?'o'+an:'y')+(tel?'t':'')+(elde||'')+(S.bi>=0?'b'+S.bi:'');
  const yeni=key!==S.k;if(yeni){const o=S.k[0];S.T=S.ilk?0:hv?.12:o==='h'?.18:key[0]==='e'&&h[3]||o==='e'||o==='o'?.34:.26;S.k=key;S.kt=0}else S.kt+=dt;if(S.bi>=0)S.bt=S.kt;
  // hedef duruş
  const H=S.H;H.fill(0);if(hv)hava(H,S);else if(h&&h[3]){dur(H,S);F[h[1]](H,S.kt,b,S)}else if(oz){dur(H,S);oz(H,S.kt,b,S)}else{yer(H,S);if(h)F[h[1]](H,S.kt,b,S);else if(S.bi>=0)BOS[S.bi](H,S.kt)}
  const tam=h&&h[3]||oz&&!USTU.has(an);if(tel&&!tam)telefon(H,S);else if(elde&&!(h&&!h[3])&&!oz)ust(H,S,p);if(elde&&p.kal!==undefined)H[BT]=1-p.kal;
  // dönüşe yatma, bakış
  if(!tam){H[TZ]+=-S.yat;H[RY]+=0;const bk=p.bak,e=1-Math.exp(-dt*8),iy=bk&&!h&&!tel&&!hv&&S.isT>ISIRSN?cl(wr(bk[0]-p.a),-1.9,1.9):0,git=abs(iy)>1.85?0:cl(iy,-1.05,1.05);S.by+=(git-S.by)*e;S.bx+=((bk&&!h&&!tel&&S.isT>ISIRSN?cl(-bk[1]*.55,-.35,.35):0)-S.bx)*e;H[HY]=cl(H[HY]+S.by*.72,-1.15,1.15);H[TY]+=S.by*.20;H[HX]+=S.bx}
  if(yeni){for(let i=0;i<N;i++)S.D[i]=S.ilk?0:X[i]-H[i];S.D[RZ]=wr(S.D[RZ]);S.D[PT]=wr(S.D[PT]);S.D[BT]=S.D[TEL]=S.D[IS]=0;S.w=0;S.ilk=0}else S.w+=dt;
  const u=S.T>0?cl(S.w/S.T):1,q=1-u*u*u*(u*(6*u-15)+10);for(let i=0;i<N;i++)X[i]=H[i]+S.D[i]*q;return X}
/** aynadaki eş: sağ ile sol yer değişir */
export function ayna(p,o){const X=p.X??=new Float32Array(N),Y=o.X;if(!Y)return;X.set(Y);for(const[a,b,n]of[[AL,AR,3],[LL,LR,2],[WL,WR,3],[GL,GR,1],[AK,AK+1,1],[YN,YN+1,1]])for(let i=0;i<n;i++){X[a+i]=Y[b+i];X[b+i]=Y[a+i]}for(const i of[TY,TZ,HY,HZ,RY,RZ])X[i]=-Y[i]}
