// Oyuncunun basketbol ve gym duruşları. anim.js'in duruş tablosuna eklenir; eller topa ve halterin barına ters kinematikle uzanır.
// Rakibin (kalabalık modeli) aynı duruşları people.js gölgelendiricisindedir: 29 şut, 30 top sürme, 31 savunma.
// Oyun her karede kişiye yazar: p.ev 0..1 hareketin evresi, p.el topun yeri [ileri, sağa, yerden yükseklik] ya da null.
import {A} from '../world/durus.js';
import {DURUS,SURER,EK,el,ayak,bilek,yer,v3} from '../karakter/anim.js';
const{TX,TY,TZ,HX,HY,GL,GR,RX,RY,RZ,PL,YN,PT,DX,XX,AL,AR,WL,WR}=EK;
const sin=Math.sin,cos=Math.cos,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mx=(a,b,k)=>a+(b-a)*k,yum=t=>t*t*(3-2*t);
/** eli dünyadaki yere (ileri, sağa, yerden yükseklik; metre) uzat: gövdenin eğimi ve dönüşü geri alınır */
function uzat(X,s,x,z,y,sc,ip,k=1){x=x/sc-X[XX];y=y/sc-X[RX]-.98;const a=-X[TX],b=-X[TY],x1=x*cos(a)-y*sin(a),y1=x*sin(a)+y*cos(a)+.98;z/=sc;const z1=z*cos(b)-x1*sin(b),x2=z*sin(b)+x1*cos(b);el(X,s,x2,y1,s?z1:-z1,ip,k)}
const temiz=X=>{X[TX]=X[TY]=X[TZ]=X[RY]=X[RZ]=X[PL]=X[HY]=0};

// --- halter: barın yeri de buradan okunur (gym.js), el ile bar ayrılmaz. k: 0 kollar düz / ayakta, 1 bar göğüste / çömelik
/** sırtüstü: barın sırttan yüksekliği ve omuzdan ayak ucuna kayması */
export const benchBar=k=>({h:.555-.325*yum(k),b:1.41-.02-.10*yum(k)});
const CO=.56,squat=k=>({rx:-CO*k,xx:-.20*k,ey:.60*k}); // ne kadar alçalır, kalça ne kadar geri gider, gövde ne kadar eğilir
/** ayakta: barın ayak ortasına göre ileri kayması ve yerden yüksekliği */
export const squatBar=k=>{const{rx,xx,ey}=squat(k),x=-.135,y=.475;return{x:x*cos(ey)+y*sin(ey)+xx,h:.98+y*cos(ey)-x*sin(ey)+rx}};
Object.assign(DURUS,{
  [A.BENCH](X,t,b,S,p){const k=cl(p.ev||0),q=benchBar(k);X.fill(0);X[PT]=Math.PI/2;X[RX]=-.785;X[DX]=-.055;X[HX]=.10;for(const i of[0,1]){el(X,i,q.h-.012,q.b,.36,[1.3,.55+.45*k,.3+1.3*k,-.2]);bilek(X,i,-1.45,.0)}X[GL]=X[GR]=.022;for(const i of[12,14]){X[i]=-.10;X[i+1]=-1.28}X[YN]=X[YN+1]=.16},
  [A.SQUAT](X,t,b,S,p){const k=cl(p.ev||0),{rx,xx,ey}=squat(k);temiz(X);X[RX]=rx;X[XX]=xx;X[TX]=-ey;X[HX]=.34*k;X[YN]=X[YN+1]=.10+.10*k;for(const i of[0,1]){ayak(X,i,.02-xx,.01);v3(X,i?AR:AL,.78,.71,2.09);X[i?WR:WL]=-1.8;bilek(X,i,.3,0)}X[GL]=X[GR]=.022},
  // --- basketbol
  [A.SUT](X,t,b,S,p){const k=cl(p.ev||0),c=1-cl(k/.45),u=yum(cl(k));temiz(X);X[RX]=-.13*c+.045*u;X[TX]=-.16*(1-u);X[HX]=.10*u;X[YN]=X[YN+1]=.06;ayak(X,0,-.06,.01,-.5*u);ayak(X,1,.08,.01,-.5*u);const q=p.el,sc=p.sc||1;
    if(q){uzat(X,1,q[0]-.075,q[1]+.03,q[2]-.095,sc,mx3([.7,.1,1.9,.1],[2.6,.15,.5,.1],u));uzat(X,0,q[0]-.01,q[1]-.145,q[2]-.02,sc,mx3([.7,.1,1.9,.3],[2.5,.1,.6,.3],u));bilek(X,1,1.2,.9);bilek(X,0,.3,.2)}else{v3(X,AR,2.55,.05,.18);v3(X,AL,2.30,.14,.55);bilek(X,1,1.2,-1.0);bilek(X,0,.3,0)}X[GL]=X[GR]=.12},
  [A.SUR](X,t,b,S,p){yer(X,S);const h=1-cl(S.v/1.6);X[TX]-=.17;X[HX]+=.14;X[RX]-=.07*h;if(h>.5){ayak(X,0,.14);ayak(X,1,-.12)}const q=p.el||[.26,.34,.9],sc=p.sc||1;uzat(X,1,q[0]-.02,q[1],Math.max(q[2]+.16,.86),sc,[.4,.2,1.0,.1]);bilek(X,1,1.35,.55);uzat(X,0,.34,-.42,1.12,sc,[.5,.4,1.2,.2]);X[GL]=.075;X[GR]=.12},
  [A.SAV](X,t,b,S,p){const k=cl(S.v/1.4),a=S.ph*Math.PI*2,s=sin(a),c=cos(a);temiz(X);X[RX]=-.15+.012*sin(t*5);X[TX]=-.30;X[HX]=.24;X[YN]=X[YN+1]=.24;ayak(X,0,.06+.09*s*k,.07*Math.max(0,c)*k);ayak(X,1,.06-.09*s*k,.07*Math.max(0,-c)*k);uzat(X,0,.38,-.62,1.20+.05*sin(t*4),1,[.9,.9,.6,.2]);uzat(X,1,.38,.62,1.36+.05*sin(t*4+1),1,[.9,.9,.6,.2]);bilek(X,0,.9,.5);bilek(X,1,.9,.5);X[GL]=X[GR]=.13}});
function mx3(a,b,k){return a.map((v,i)=>mx(v,b[i],k))}
for(const a of[A.SUT,A.SUR,A.SAV])SURER.add(a);
/** yürüyüşten kalan bilgileri sil: oyun kişiyi kendi sürerken adım ve hız yer değişiminden hesaplanır */
export function devral(p){p.hiz=p.adim=p.bak=p.kal=undefined;p.hr=0;p.tel=false;p.ev=0;p.el=null}
