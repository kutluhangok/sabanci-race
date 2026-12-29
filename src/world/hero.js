// Oyuncuların ayrıntılı modeli. Kalabalık people.js'teki ucuz örgüyü kullanır; burada her karakter için yalnız
// seçilen parçalar üretilir (giyilmeyen eşya bedava). Kadın bedeni people.js gölgelendiricisiyle ortaktır, duruş anim.js'ten gelir.
// Kemik ve grup numaraları people.js'teki gibi; grup 24: hep görünür, etek gibi davranır.
// malzeme: 20 ten 21 kumaş 22 pantolon 23 saç 24 düz (w: pürüz) 25 metal 26 cam 27 örgü/lastik; 20'den küçükler eldeki yiyecekler
import * as THREE from 'three';
import {patch,U} from '../core.js';
import {N,oynat,ayna} from '../karakter/anim.js';
import {PHONE} from '../device.js';
import {COMMON,BODY,YEMEK,unpack,depth,personGeo} from './people.js';
import {oku,HAZIR,yaz,TEN,SAC,KUMAS,ALT,AYAK,AKS,GOZ,DUDAK,BASKI} from '../karakter/karakter.js';
const PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},ga=(x,s)=>Math.exp(-x*x/(s*s));
/** [[x, değer...]] tablosundan yumuşak eğri */
function tab(T){const n=T.length,m=T[0].length-1,E=T.map((_,j)=>{const a=T[Math.max(0,j-1)],b=T[Math.min(n-1,j+1)],r=[];for(let k=1;k<=m;k++)r.push((b[k]-a[k])/(b[0]-a[0]));return r});return x=>{let i=0;while(i<n-2&&x>T[i+1][0])i++;const a=T[i],b=T[i+1],h=b[0]-a[0],t=Math.min(1,Math.max(0,(x-a[0])/h)),t2=t*t,t3=t2*t,p=2*t3-3*t2+1,q=(t3-2*t2+t)*h,u=3*t2-2*t3,v=(t3-t2)*h,R=new Array(m);for(let k=0;k<m;k++)R[k]=p*a[k+1]+q*E[i][k]+u*b[k+1]+v*E[i+1][k];return R}}
const C=new THREE.Color(),lin=h=>{C.set(h);return[C.r,C.g,C.b]},koyu=(c,k)=>c.map(v=>v*k);
// beden: y, rx, rz
const GOV=tab([[.84,.114,.165],[.92,.126,.176],[1.0,.122,.168],[1.08,.117,.159],[1.16,.120,.165],[1.24,.128,.178],[1.32,.131,.188],[1.38,.125,.187],[1.42,.112,.176],[1.45,.094,.148],[1.472,.075,.102],[1.49,.061,.072],[1.505,.054,.058]]);
const KOL=tab([[1.13,.040,.232],[1.20,.044,.228],[1.28,.047,.218],[1.34,.049,.204],[1.39,.047,.186],[1.43,.039,.165],[1.455,.027,.146],[1.468,.010,.132]]);
const ON=tab([[.90,.024,.018],[.95,.030,.026],[1.02,.037,.034],[1.09,.042,.040],[1.155,.041,.041],[1.19,.026,.026]]);
const BAC=tab([[.07,.036],[.12,.040],[.25,.050],[.34,.055],[.43,.050],[.50,.052],[.56,.058],[.70,.073],[.84,.083],[.94,.078]]),bz=y=>.092*mix(1.14,1,sst(0,.84,y));
const PACA={0:tab([[.05,.069],[.22,.066],[.36,.070],[.5,.071],[.7,.088],[.82,.093]]),2:tab([[.07,.046],[.16,.049],[.33,.061],[.5,.060],[.7,.081],[.82,.090]]),3:tab([[.03,.090],[.25,.085],[.5,.081],[.7,.091],[.82,.094]]),4:tab([[.07,.063],[.25,.072],[.5,.076],[.7,.090],[.82,.094]]),5:tab([[.09,.041],[.125,.044],[.17,.066],[.3,.070],[.5,.071],[.7,.088],[.82,.093]]),6:tab([[.45,.094],[.7,.094],[.82,.094]]),
  9:tab([[.05,.066],[.22,.064],[.36,.068],[.5,.070],[.7,.087],[.82,.093]]),10:tab([[.06,.0405],[.12,.0430],[.25,.0535],[.34,.0585],[.43,.0540],[.50,.0560],[.56,.0620],[.70,.0765],[.82,.0875]]),11:tab([[.03,.086],[.25,.090],[.5,.090],[.7,.0905],[.82,.0915]]),12:tab([[.55,.0915],[.7,.0910],[.82,.0915]]),13:tab([[.45,.094],[.55,.0935],[.7,.0910],[.82,.0915]])};
// baş: y, ön x, arka x, yarı genişlik
const BAS=tab([[1.518,.040,-.012,.024],[1.532,.074,-.030,.036],[1.550,.086,-.052,.049],[1.575,.089,-.072,.060],[1.600,.090,-.086,.067],[1.630,.091,-.095,.072],[1.660,.091,-.100,.0755],[1.690,.093,-.102,.077],[1.715,.090,-.099,.0755],[1.740,.079,-.088,.069],[1.760,.060,-.070,.056],[1.775,.036,-.046,.036],[1.784,.008,-.014,.012]]);
const SACH=tab([[0,1.736],[.6,1.732],[.95,1.712],[1.18,1.665],[1.42,1.640],[1.62,1.676],[1.85,1.625],[2.2,1.575],[3.15,1.560]]);
const wa=t=>t-.5*Math.sin(t),us=(v,p)=>Math.sign(v)*Math.abs(v)**p;
/** gövde ve eşya sıklığı; yüz ve saç hep tam çizilir */
const SIK=PHONE?.55:.7;
class Kur{
  constructor(){this.P=[];this.B=[];this.K=[];this.I=[]}
  al(bone,mat,col,w=0,grp=0){this.m=[bone,mat,grp];this.k=[...col,w];return this}
  v(p){this.P.push(p[0],p[1],p[2]);this.B.push(...this.m);this.K.push(this.k[0],this.k[1],this.k[2],p[3]??this.k[3]);return this.P.length/3-1}
  /** u'da kapalı yüzey; f(u,v) -> [x,y,z,w?]. Yön hacimden bulunur, uçlar kapanır */
  yuz(nu,nv,f,kapak=true,tam=this.tam){if(!tam){nu=Math.max(6,Math.round(nu*SIK));nv=Math.max(1,Math.round(nv*SIK))}const s=this.P.length/3,q=this.I.length,P=this.P;for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++)this.v(f(i/nu,j/nv));
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*nu+i,b=s+j*nu+(i+1)%nu,c=a+nu,d=b+nu;this.I.push(a,c,b,b,c,d)}
    if(kapak)for(const j of[0,nv]){const e=s+j*nu,o=[0,0,0,this.K[e*4+3]];for(let i=0;i<nu;i++)for(let k=0;k<3;k++)o[k]+=P[(e+i)*3+k]/nu;const r=[];for(let i=0;i<nu;i++)r.push(this.v([P[(e+i)*3],P[(e+i)*3+1],P[(e+i)*3+2],this.K[(e+i)*4+3]]));const c=this.v(o);for(let i=0;i<nu;i++){const a=r[i],b=r[(i+1)%nu];j?this.I.push(c,b,a):this.I.push(c,a,b)}}
    let V=0,n=P.length/3-s,g=[0,0,0];for(let i=s;i<s+n;i++)for(let k=0;k<3;k++)g[k]+=P[i*3+k]/n;for(let i=q;i<this.I.length;i+=3){const[a,b,c]=[0,1,2].map(k=>{const o=this.I[i+k]*3;return[P[o]-g[0],P[o+1]-g[1],P[o+2]-g[2]]});V+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0])}
    if(V<0)for(let i=q;i<this.I.length;i+=3){const t=this.I[i+1];this.I[i+1]=this.I[i+2];this.I[i+2]=t}return this}
  /** dikey halka dizisi [y,rx,rz,cx,cz], aralar yumuşatılır */
  halka(R,nu=20,o={}){const e=tab(R),nv=o.nv||Math.max(2,R.length*2),y0=R[0][0],y1=R[R.length-1][0],p=o.p||1;return this.yuz(nu,nv,(u,v)=>{const y=mix(y0,y1,v),[rx,rz,cx=0,cz=0]=e(y),a=u*2*PI;return[cx+us(Math.cos(a),p)*rx,y,cz+us(Math.sin(a),p)*rz]})}
  /** noktalar boyunca boru; r: yarıçap ya da t=>[yan, kalın]; ref: kalınlık yönü */
  boru(pts,r,n=8,o={}){const T=pts.map((p,i)=>[i,...p]),e=tab(T),N=pts.length-1,nv=o.nv||N*4,ref=o.ref||[0,1,0];return this.yuz(n,nv,(u,v)=>{const t=v*N,p=e(t),a=e(Math.max(0,t-.05)),b=e(Math.min(N,t+.05)),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;d.forEach((_,k)=>d[k]/=l);const R=typeof ref==='function'?ref(p,v):ref;let s=[d[1]*R[2]-d[2]*R[1],d[2]*R[0]-d[0]*R[2],d[0]*R[1]-d[1]*R[0]];const m=Math.hypot(...s)||1;s=s.map(x=>x/m);const nn=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]],[A,B]=typeof r==='function'?r(v):Array.isArray(r)?r:[r,r],c=Math.cos(u*2*PI),q=Math.sin(u*2*PI);return[0,1,2].map(k=>p[k]+s[k]*c*A+nn[k]*q*B)},!o.don)}
  top(x,y,z,rx,ry,rz,n=12){return this.yuz(n,n>>1,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98;return[x+Math.cos(a)*Math.cos(b)*rx,y+Math.sin(b)*ry,z+Math.sin(a)*Math.cos(b)*rz]})}
  /** yuvarlak köşeli kutu */
  kutu(x,y,z,a,b,c,p=.35){return this.yuz(20,8,(u,v)=>{const t=u*2*PI,s=(v-.5)*PI*.98,k=Math.abs(Math.cos(s))**p;return[x+us(Math.cos(t),p)*k*a/2,y+us(Math.sin(s),p)*b/2,z+us(Math.sin(t),p)*k*c/2]})}
  /** önü açık giysi: dış ve iç yüz tek kapalı kesit. g(y): açıklığın yarı açısı, r(y,a): nokta */
  acik(y0,y1,nv,g,r,kal=.007,nu=56){return this.yuz(nu,nv,(u,v)=>{const y=mix(y0,y1,v),d=u<.5,q=g(y),t=d?u/.5*nu/(nu-2):(1-u)/.5*nu/(nu-2)-2/(nu-2),a=mix(q,2*PI-q,Math.min(1,Math.max(0,t))),p=r(y,a),m=Math.hypot(p[0],p[2])||1,k=d?1:1-kal/m;return[p[0]*k,p[1],p[2]*k]},true,true)}
}
/** kalça dolgunluğu: gövdenin arkasına eklenir */
const KAL=y=>.017*ga(y-.880,.062);
const gov=(y,a,s=0)=>{const[x,z]=GOV(y);return[(x+s+(Math.cos(a)<0?KAL(y):0))*us(Math.cos(a),.93),y,(z+s)*us(Math.sin(a),.93)]};
/** gövde yüzeyinin z'deki ön x'i (üst yoksa null) */
const onx=(y,z,s=0)=>{const[rx,rz]=GOV(y),q=1-(z/(rz+s))**2;return q>0?(rx+s)*Math.sqrt(q):null};
function bas(y,a,L,s=0){let[f,b,w]=BAS(Math.min(1.784,y));const alt=1-sst(1.56,1.64,y);w*=1+alt*[0,.10,.13,-.09][L.yuz]+(L.yuz===1?.03:L.yuz===3?-.03:0);if(!L.cins){w*=1-.05*alt;f-=.002*alt}const c=(f+b)/2,p=L.yuz===2?.90:.95;return[c+us(Math.cos(a),p)*((f-b)/2+s),y+s*sst(1.68,1.784,y),us(Math.sin(a),p)*(w+s)]}
/** yüz hatları: x'e eklenen kabartma */
function hat(y,z,L){const k=!L.cins,q=Math.abs(z),b=[.78,1,1.24][L.burun];let d=(k?.0025:.0055)*ga(y-1.685,.009)*ga(q-.028,.024)-.0095*ga(y-1.661,.0125)*ga(q-.032,.017)+.0035*ga(y-1.636,.013)*ga(q-.043,.016);
  const h=y>1.612?mix(.024,.004,sst(1.616,1.682,y)):.024*sst(1.600,1.612,y);d+=h*b*ga(z,mix(.0135,.0085,sst(1.612,1.65,y))*(b*.5+.5))+.0085*b*ga(y-1.6165,.0075)*ga(q-.0125*b,.0062);
  d+=(k?.0068:.0050)*(ga(y-1.5945,.0052)*ga(q-.006,.017)+1.05*ga(y-1.5835,.0056)*ga(z,.017))-.0032*ga(y-1.5893,.0022)*ga(z,.022)-.0035*ga(y-1.570,.006)*ga(z,.022)+(k?.005:.0085)*ga(y-1.547,.013)*ga(z,.021);return d}
/** sakal örtüsü 0..1 */
function sakal(y,a,z,t){if(!t)return 0;const q=Math.abs(z),A=Math.abs(a),dud=sst(.75,1.25,Math.hypot((y-1.589)/.0088,q/.0245)),biyik=sst(1.5945,1.598,y)*sst(1.611-.20*q,1.606-.20*q,y)*sst(.035,.025,q);if(t===3)return biyik;const yan=sst(.024,.028,q)*sst(.040,.034,q)*sst(1.612,1.603,y);
  if(t===4)return sst(1.12,.86,Math.hypot((y-1.572)/.037,q/.034))*sst(1.611-.20*q,1.605-.20*q,y)*dud;const ust=A<.75?mix(1.578,1.606,sst(.30,.75,A)):mix(1.606,1.668,sst(.75,1.35,A)),m=Math.max(sst(ust+.005,ust-.007,y)*sst(1.62,1.45,A),biyik,yan)*Math.max(0,dud);return t===2?m*.52:m}
function yuzKur(k,L){const t=L.cins?L.sakal:0;
  k.al(2,20,lin(TEN[L.ten][1])).yuz(PHONE?44:60,PHONE?44:56,(u,v)=>{const a=wa(u*2*PI),A=a>PI?a-2*PI:a,y=mix(1.518,1.784,v),p=bas(y,a,L),on=sst(.05,.45,Math.cos(a)),m=sakal(y,A,p[2],t),s=m*(t===5?.013:t===2?0:.0045);p[0]+=hat(y,p[2],L)*on;const l=Math.hypot(p[0],p[2])||1;p[0]*=1+s/l;p[2]*=1+s/l;if(t===5)p[1]-=.045*m*sst(1.585,1.535,y);p[3]=m;return p});
  k.al(2,20,lin(TEN[L.ten][1]));k.halka([[1.44,.056,.056,.002],[1.50,.050,.050,.006],[1.56,.050,.049,.010],[1.59,.046,.046,.008]],20);
  for(const s of[1,-1])k.yuz(12,8,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.97,r=Math.cos(b),ic=ga(a-1.6,.9)*r;return[-.004+Math.cos(a)*r*.017-(v-.5)*.012,1.645+Math.sin(b)*.031,s*(.077+Math.sin(a)*r*.010+.004*(v)-ic*.004)]})}
function sacKur(k,L){const s=L.sac;if(s===3)return;const c=lin(SAC[L.sacR][1]),sp=L.sapka,ucus=s===4,kisa=s===10;k.al(2,23,c);
  // kalınlık: saç türüne göre; saç çizgisinin altında tenin içine girer, kenar kendiliğinden temiz çıkar
  const T=(y,A,a)=>{const on=Math.max(0,Math.cos(A)),te=sst(1.69,1.77,y);let t;if(kisa)t=.0035;else if(ucus)t=.042+.012*Math.sin(a*9+y*70)*Math.sin(y*95+a*4)+.012*te;else if(s===7)t=.007+.020*te+.012*on*te*(1+.6*Math.sin(A+.5));else if(s===0)t=.012+.012*te+.003*Math.sin(a*11+y*30)*te;else if(s===2||s===6||s===9)t=.010+.004*te;else t=.014+.008*te;if(sp)t=Math.min(t,mix(ucus?.035:.016,.004,sst(1.675,1.695,y)));return t};
  k.yuz(PHONE?48:64,PHONE?36:48,(u,v)=>{const a=wa(u*2*PI),A=a>PI?a-2*PI:a,q=Math.abs(A),y=mix(1.545,1.7838,v);let h=SACH(q)[0];if(s===0&&!sp)h-=.016*ga(A-.35,.5)+.004*Math.sin(A*17)*sst(1.1,.7,q);if(s===5&&!sp)h-=.036*sst(1.0,.75,q);if(ucus&&!sp)h-=.006*Math.sin(A*13);const m=sst(-.002,s===7||kisa?.030:.016,y-h);const p=bas(y,a,L,T(y,A,a)*m-.006*(1-m));p[1]-=0;return p});
  const sark=(yb,gen,dal)=>k.yuz(44,26,(u,v)=>{const y=mix(1.715,yb,v),d=u<.5,t=d?u/.5*44/42:(1-u)/.5*44/42-2/42,yy=Math.max(y,1.605),ac=mix(1.22,1.62,sst(1.60,1.50,y)),bir=sst(1.52,1.42,y),a=mix(ac+bir*.35,2*PI-ac-bir*.35,Math.min(1,Math.max(0,t))),dd=Math.sin(a*3+1)*dal*Math.sin(y*46)*sst(1.64,1.55,y),uc=1-.75*sst(.93,1,v),p=bas(yy,a,L,d?(.016+gen*sst(1.66,1.5,y)+dd)*uc:-.004);p[1]=y+(d?0:.003);p[0]-=.030*bir+(d?.010*bir:0);return p});
  if(s===5)sark(1.535,.012,0);if(s===1)sark(1.29,.010,.002);if(s===8)sark(1.27,.022,.010);
  if(s===2&&!sp){k.yuz(20,14,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,r=.042+.003*Math.sin(a*3+v*14);return[-.082+Math.cos(a)*Math.cos(b)*r,1.792+Math.sin(b)*r*.9,Math.sin(a)*Math.cos(b)*r]});k.al(2,24,[.02,.02,.022],.7).boru([[-.06,1.774,.030],[-.088,1.768,0],[-.06,1.774,-.030]],.005,6)}
  const kuy=(orgu)=>{const y0=sp?1.655:orgu?1.62:1.725;k.al(2,23,c).boru([[-.088,y0,0],[-.135,y0+(orgu?-.01:.012),0],[-.158,y0-.07,0],[-.160,y0-.17,0],[-.152,orgu?1.33:1.42,0]],v=>{const r=orgu?.020*(.72+.42*Math.abs(Math.sin(v*PI*7)))*(1-.45*v):mix(.020,.034,sst(0,.35,v))*(1-.85*sst(.6,1,v));return[r*1.15,r]},14,{ref:[1,0,0],nv:orgu?56:24});k.al(2,24,[.55,.03,.05],.7).boru([[-.104,y0,0],[-.114,y0+.001,0]],.019,10,{nv:2});if(orgu)k.boru([[-.153,1.352,0],[-.152,1.340,0]],.012,8,{nv:2})};
  if(s===6)kuy(false);if(s===9)kuy(true)}
function sapkaKur(k,L){const t=L.sapka;if(!t)return;const c=lin(AKS[L.aksR][1]),kab=(y0,sis,ek=()=>0)=>k.yuz(40,18,(u,v)=>{const a=u*2*PI,y=mix(y0,1.784,v),p=bas(y,a,L,sis);p[1]+=ek(v,a);return p});
  if(t<3){const y=t===2?-1:1;k.al(2,21,c,0);kab(1.700,.017,v=>.006*sst(.5,1,v));k.al(2,21,koyu(c,.8)).top(-.006,1.810,0,.008,.005,.008,8);
    k.al(2,21,koyu(c,.9)).yuz(28,10,(u,v)=>{const a=u*2*PI,w=Math.cos(a)*.083,r=v,x0=.055,x1=.180-3.2*w*w,x=mix(x0,x1,r),e=1-sst(.92,1,r)*.6;return[y*x-(y<0?.012:0),1.706-1.3*w*w-.012*r*r+Math.sin(a)*.0035*e,w*mix(1,.93,r*r)]});
    if(t===2)k.al(2,24,koyu(c,.55),.8).boru([[.108,1.722,-.030],[.114,1.722,0],[.108,1.722,.030]],[.009,.003],8,{ref:[1,0,0]})}
  if(t===3){k.al(2,27,c);kab(1.690,.021,v=>.022*sst(.35,1,v));k.al(2,27,koyu(c,.88)).yuz(40,8,(u,v)=>{const a=u*2*PI,b=v*2*PI;const p=bas(1.708,a,L,.024+.007*Math.cos(b));p[1]=1.708+.024*Math.sin(b);return p},false)}
  if(t===4){k.al(2,21,c);kab(1.695,.018,v=>.010*sst(.3,.8,v));k.al(2,21,koyu(c,.92)).yuz(44,10,(u,v)=>{const a=u*2*PI,q=v<.5?v*2:2-v*2,p=bas(1.705,a,L,.012+.050*q);p[1]=1.712-.036*q-(v<.5?0:.004);return p})}}
function gozlukKur(k,L){const t=L.gozluk;if(!t)return;const gu=t===1||t===4,y0=1.659,ce=t===1?[.0265,.0185,.55]:t===2?[.0225,.0225,1]:t===3?[.0245,.0175,.62]:[.0265,.0225,.85],c=t===4?[.62,.47,.20]:t===2?[.60,.60,.62]:t===3?[.055,.030,.018]:[.012,.012,.014],met=t===4||t===2,zc=t===2?.032:.033,rk=met?.0014:.0026,X=z=>.1085-3.4*z*z;
  const cer=(s,u)=>{const a=u*2*PI,dz=us(Math.cos(a),ce[2])*ce[0],dy=us(Math.sin(a),ce[2])*ce[1]*(t===4&&Math.sin(a)<0?1.18-.3*Math.cos(a)*-1*0:1),z=zc+dz*(t===4&&Math.sin(a)<0?.88:1);return[X(z),y0+dy,s*z]};
  for(const s of[1,-1]){k.al(2,met?25:24,c,.3).yuz(32,8,(u,v)=>{const p=cer(s,u),b=v*2*PI,m=[0,y0,s*zc],d=[p[1]-m[1],p[2]-m[2]],l=Math.hypot(...d);return[p[0]+Math.cos(b)*rk,p[1]+d[0]/l*Math.sin(b)*rk,p[2]+d[1]/l*Math.sin(b)*rk]},false);
    if(gu)k.al(2,26,t===4?[.05,.035,.012]:[.008,.009,.012]).yuz(32,3,(u,v)=>{const p=cer(s,u),q=[0,1,1,0][v*3|0],r=v*3<1.5?.0010:-.0010,z=zc+(p[2]*s-zc)*q;return[X(z)+r,y0+(p[1]-y0)*q,s*z]},false,true);
    const zu=zc+ce[0];k.al(2,met?25:24,c,.3).boru([[X(zu),y0+.007,s*zu],[.080,y0+.009,s*.074],[.035,y0+.010,s*.0825],[-.004,y0+.012,s*.0855],[-.016,y0-.006,s*.084]],[met?.0012:.0026,.0014],6)}
  k.boru([[X(.012),y0+.005,-.0105],[.1125,y0+.0085,0],[X(.012),y0+.005,.0105]],met?.0013:.0022,6);if(t===4)k.boru([[X(.014),y0+.015,-.016],[.111,y0+.017,0],[X(.014),y0+.015,.016]],.0012,6)}
/** her üst: [şişkinlik, etek y, kol 0 yok 1 kısa 2 uzun, kol şişkinliği, önü açık] */
const UST=[[.007,.885,1,.010],[.007,.885,2,.007],[.018,.905,2,.014],[.026,.915,2,.020],[.011,.865,2,.010],[.008,.885,1,.010],[.015,.900,2,.012],[.021,.915,2,.016,1],[.017,.925,2,.011,1],[.015,.840,2,.010,1],[.005,.885,0,0],[.022,.900,2,.015,1],[.004,.960,1,.007],
  /* 13 bol tişört, yelek, fermuarlı, boğazlı, hırka, forma, trençkot, kısa üst */[.023,.848,1,.021],[.027,.915,2,.008,1],[.019,.900,2,.014,1],[.013,.890,2,.011],[.017,.872,2,.013,1],[.014,.868,1,.013],[.020,.900,2,.013,1],[.006,1.128,1,.008]];
function ustKur(k,L){const t=L.ust,[S,yy0,kt,ks,ac]=UST[t],y0=[0,1,4,5,10].includes(t)&&[1,7,8].includes(L.alt)?1.012:yy0,c=lin(KUMAS[L.ustR][1]),dn=L.desen===12?14:L.desen,des=ac?0:dn||(t===18?13:0),mt=t===8?24:[6,16,17].includes(t)?27:21,w=t===8?.42:des,ten=lin(TEN[L.ten][1]),ic=lin(KUMAS[L.icR][1]),fer=[.45,.45,.47];
  const kiv=(y,a)=>.0022*Math.sin(a*3+y*21)*Math.sin(y*37+a)*sst(1.30,1.0,y),sis=(y,a)=>t===3||t===14?S+.013*Math.abs(Math.sin(PI*(y-.915)/.078))**.7:S+kiv(y,a)*(t===13?1.9:1)+(t===13?.010*sst(1.25,.90,y):0)+(t===2||t===6||t===16?.008*ga(y-(y0+.055),.035):0),etek=(y,r)=>r;
  const cekirdek=(col,m,s,yb,yt,ww)=>k.al(1,m,col,ww).yuz(PHONE?36:48,PHONE?26:40,(u,v)=>{const a=u*2*PI;if(v<.05)return gov(yb+.012,a,s-.012);const y=mix(yb,yt,(v-.05)/.95);return gov(y,a,typeof s==='function'?0:s+(m===21?kiv(y,a):0))});
  if(t===10){k.al(1,20,ten).yuz(40,24,(u,v)=>gov(mix(.95,1.505,v),u*2*PI));k.al(1,21,c,des).yuz(48,30,(u,v)=>{const a=u*2*PI,yt=1.365+.045*ga(Math.abs(Math.sin(a))-.62,.22)-.03*sst(.8,1,Math.abs(Math.sin(a))),y=mix(y0,yt,v);return gov(y,a,S+kiv(y,a)*(1-v))});for(const s of[1,-1])askı(k,s*.095,1.36,.020,S+.001,.004)}
  else if(ac){if(t===14||t===17)cekirdek(ic,21,.006,.885,1.489,dn);else cekirdek(ic,21,.005,.885,1.488,dn);k.al(1,27,koyu(ic,.93)).yuz(28,8,(u,v)=>{const a=u*2*PI,b=v*2*PI;return[(.060+.006*Math.cos(b))*Math.cos(a)+.004,1.486+.008*Math.sin(b)+.006*-Math.cos(a),(.068+.006*Math.cos(b))*Math.sin(a)]},false)}
  else{if(t===20)k.al(1,20,ten).yuz(40,24,(u,v)=>gov(mix(.95,1.40,v),u*2*PI));const yt=t===4||t===5?1.485:1.488;k.al(1,mt,c,w).yuz(PHONE?40:56,PHONE?34:56,(u,v)=>{const a=u*2*PI;if(v<.04)return gov(y0+.012,a,S-.012);const y=mix(y0,yt,(v-.04)/.96);return gov(y,a,sis(y,a)*mix(1,.45,sst(1.44,1.49,y)))})}
  // önü açık giysiler
  if(ac){const acik=t===7?tab([[.9,.020],[1.2,.028],[1.38,.045],[1.5,.066]]):t===8?tab([[.9,.030],[1.1,.030],[1.3,.055],[1.42,.075],[1.5,.066]]):t===14?tab([[.9,.034],[1.1,.034],[1.3,.044],[1.42,.054],[1.5,.062]]):t===15?tab([[.9,.016],[1.1,.022],[1.28,.034],[1.40,.050],[1.5,.066]]):t===17?tab([[.87,.016],[1.04,.007],[1.16,.013],[1.32,.050],[1.42,.068],[1.5,.070]]):t===9?tab([[.84,.050],[.95,.012],[1.08,.004],[1.2,.030],[1.36,.066],[1.5,.070]]):tab([[.5,.045],[.9,.030],[1.1,.022],[1.3,.045],[1.42,.066],[1.5,.066]]),g=y=>Math.asin(Math.min(.9,acik(y)[0]/(GOV(Math.min(1.44,Math.max(.84,y)))[1]+S))),r=(y,a)=>gov(y,a,(t===14?sis(y,a):S+kiv(y,a))*mix(1,.6,sst(1.45,1.49,y)));
    k.al(1,mt,c,w).acik(y0,1.486,PHONE?26:40,g,r);
    // yaka ve klapa: açıklığın kenarını izler
    const kenar=(y,s,d)=>{const z=acik(y)[0]+d;return[(onx(y,z,S)??.05)+.004,y,s*z]};
    if(t===11||t===19)k.al(0,mt,koyu(c,.97),0,24).acik(t===19?.55:.56,.93,16,y=>.20+.25*(.93-y),(y,a)=>{const q=(.93-y)/.37;return[(.150+.045*q)*Math.cos(a),y,(.198+.030*q)*Math.sin(a)]});
    if(t===19){k.al(1,mt,koyu(c,.80)).yuz(48,6,(u,v)=>gov(mix(1.030,1.072,v),u*2*PI,S+.006+.002*Math.sin(PI*v)));k.al(1,24,[.10,.07,.045],.35).kutu((onx(1.05,0,S)||.13)+.009,1.051,0,.010,.052,.048,.35);k.al(1,mt,koyu(c,.78)).boru([[(onx(1.05,.02,S)||.13)+.010,1.045,.024],[(onx(1.0,.05,S)||.13)+.012,.985,.050],[(onx(.95,.055,S)||.13)+.012,.915,.056]],[.018,.003],8,{ref:[1,0,0]});
      for(const y of[1.24,1.14])for(const s of[1,-1])k.al(1,24,[.03,.028,.026],.35).top((onx(y,.062,S)||.13)+.004,y,s*.062,.004,.0075,.0075,8);for(const s of[1,-1])k.al(1,mt,koyu(c,.88)).boru([[.028,1.474,s*.085],[.006,1.476,s*.120],[-.004,1.452,s*.158]],[.017,.003],8,{ref:[0,1,0]})}
    if(t===17){for(const s of[1,-1]){k.al(1,27,koyu(c,.80)).boru([.885,1.0,1.1,1.2,1.3,1.4,1.468].map(y=>kenar(y,s,.004)),[.012,.0035],8,{ref:p=>[.7,.1,p[2]*4],nv:26});k.al(1,27,koyu(c,.88)).yuz(24,8,(u,v)=>{const y=mix(.925,1.020,v),d=u<.5,t2=d?u*2:2-u*2,z=s*mix(.055,.125,t2);return[(onx(y,z,S)||.08)+(d?.007:-.003),y,z]})}for(const y of[.93,1.0,1.07,1.14,1.21])k.al(1,24,[.20,.13,.08],.4).top(...kenar(y,1,.004).map((q,i)=>q+(i?0:.004)),.003,.0065,.0065,8)}
    if(t===14||t===15)for(const s of[1,-1])k.al(1,25,fer,.35).boru([y0+.01,1.0,1.1,1.2,1.3,1.4,1.455].map(y=>{const p=kenar(y,s,.001);return[(t===14?gov(y,Math.asin(Math.min(.9,acik(y)[0]/GOV(y)[1])),sis(y,0))[0]:p[0]),p[1],p[2]]}),[.0035,.0025],6,{ref:[1,0,0],nv:24});
    if([8,9,11,19].includes(t))for(const s of[1,-1]){const yb=t===8?1.20:1.13;k.al(1,mt,koyu(c,t===8?1.25:.86),w).boru([0,.25,.5,.75,1].map(q=>kenar(mix(yb,1.455,q),s,.016*Math.sin(PI*Math.min(1,q*1.15)*.8)+.003)),v=>[.004+(t===11||t===19?.027:.021)*Math.sin(PI*Math.min(1,v*1.1)*.82),.0035],10,{ref:p=>[.8,.25,p[2]*4],nv:18})}
    const yk=t===7?27:mt;if(t===14)k.al(1,21,koyu(c,.95)).acik(1.455,1.535,8,()=>.55,(y,a)=>{const q=(y-1.455)/.080;return[(.082-.004*q+.009*Math.sin(PI*q))*Math.cos(a)-.004,y-.012*Math.cos(a),(.094-.012*q+.009*Math.sin(PI*q))*Math.sin(a)]},.013,40);else if(t!==15&&t!==17)k.al(1,yk,t===7?koyu(c,.62):koyu(c,.9),w).acik(1.462,t===7?1.505:1.522,6,()=>t===7?.62:.75,(y,a)=>{const q=(y-1.462)/.06,b=t===7?.004:.012*(1-q);return[(.074-.010*q+b)*Math.cos(a)-.004,y+.010*-Math.cos(a),(.086-.014*q+b)*Math.sin(a)]},.008,36);
    if(t===7||t===8||t===15||t===17)k.al(1,t===8?24:27,koyu(c,t===7?.62:t===8?.8:.85),.5).acik(y0-.012,y0+.045,5,g,(y,a)=>gov(y,a,S+.002));
    if(t===9||t===11)for(const y of t===9?[1.075,.985]:[1.09,.98])k.al(1,24,[.03,.028,.026],.35).top((onx(y,.012,S)||.13)+.004,y,-.010,.004,.007,.007,8);
    if(t===8)for(const s of[1,-1]){k.al(1,25,fer,.3).boru([.95,1.05,1.15,1.25].map(y=>kenar(y,s,.002)),.0022,6);k.boru([[onx(1.05,.10,S)+.004,1.07,s*.085],[onx(1.03,.125,S)+.004,1.03,s*.125]],.0022,6)}
    if(t===7)for(const y of[.97,1.05,1.13,1.21,1.29])k.al(1,24,[.75,.74,.70],.35).top(...kenar(y,1,.008),.003,.006,.006,8);
    if(t===7)k.al(1,24,[.78,.76,.70],.8).kutu((onx(1.30,.09,S))+.002,1.30,.088,.008,.045,.040,.5)}
  // yakalar
  const bis=(y,r,m,col,rr=.007)=>k.al(1,m,col).yuz(32,8,(u,v)=>{const a=u*2*PI,b=v*2*PI;return[(.060+r+rr*Math.cos(b))*Math.cos(a)+.003,y+rr*1.25*Math.sin(b)-.008*Math.cos(a),(.069+r+rr*Math.cos(b))*Math.sin(a)]},false);
  if([0,1,12,13,20].includes(t))bis(1.489,t===13?.007:.005,21,koyu(c,.88),t===13?.009:.007);if(t===18){bis(1.489,.005,21,[.78,.77,.74],.007);k.al(1,21,[.78,.77,.74]).boru([[onx(1.462,.040,S*.6)+.003,1.468,-.040],[onx(1.425,0,S)+.002,1.428,0],[onx(1.462,.040,S*.6)+.003,1.468,.040]],[.008,.003],8,{ref:[1,0,0]})}
  if(t===16)k.al(1,27,koyu(c,.95)).yuz(36,14,(u,v)=>{const a=u*2*PI,q=v<.62?v/.62:1-(v-.62)/.38*.72,y=1.468+.066*q,r=v<.62?.0:.0085*Math.sin(PI*Math.min(1,(v-.62)/.38+.25));return[(.0615-.004*q+r)*Math.cos(a)+.004,y-.012*Math.cos(a),(.0665-.007*q+r)*Math.sin(a)]},false);if(t===6)bis(1.490,.004,27,koyu(c,.85),.010);
  if(t===4||t===5){k.al(1,21,koyu(c,1.06),0).acik(0,1,8,()=>.16,(q,a)=>{const on=Math.max(0,Math.cos(a))**5,y=q<.35?mix(1.480,1.520,q/.35):mix(1.520,1.482-.030*on,(q-.35)/.65),r=q<.35?0:.004+.020*(q-.35)/.65;return[(.061+r+on*.010*q)*Math.cos(a)+.002,y-.008*Math.cos(a),(.070+r)*Math.sin(a)]},.004,44);
    const yb=t===4?y0+.01:1.34;k.al(1,21,koyu(c,.93),0).boru([0,.33,.66,1].map(q=>{const y=mix(yb,1.458,q);return[onx(y,0,S)+.002,y,0]}),[.013,.0028],8,{ref:[1,0,0]});for(let y=yb+.03;y<1.455;y+=t===4?.075:.045)k.al(1,24,[.80,.79,.75],.3).top(onx(y,0,S)+.0055,y,0,.0022,.0052,.0052,8)}
  if(t===2||t===15){k.al(1,21,koyu(c,.94)).boru([[.088,1.440,-.052],[.040,1.482,-.086],[-.040,1.500,-.086],[-.088,1.502,0],[-.040,1.500,.086],[.040,1.482,.086],[.088,1.440,.052]],v=>{const b=Math.sin(PI*v);return[.012+.024*b,.012+.016*b]},12,{ref:p=>[p[0],.5*.1,p[2]]});
    k.yuz(24,14,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,r=Math.cos(b);return[-.128+Math.cos(a)*r*.034-(v-.5)*-.030,1.432+Math.sin(b)*.078,Math.sin(a)*r*(.070+.035*v)]});
    if(t===2)k.al(1,21,koyu(c,.88)).yuz(28,10,(u,v)=>{const y=mix(.945,1.085,v),d=u<.5,t2=d?u*2:2-u*2,g=.115-.040*sst(.35,1,v),z=mix(-g,g,t2),x=(onx(y,z,S)||0);return[x+(d?.015*Math.min(1,Math.sin(PI*t2)*3)*(1-.5*v):-.004),y,z]});
    for(const s of[1,-1])k.al(1,24,[.80,.79,.75],.8).boru([[.108,1.445,s*.036],[onx(1.40,.035,S)+.008,1.40,s*.036],[onx(1.33,.035,S)+.004,1.33,s*.034],[onx(1.29,.035,S)+.004,1.288,s*.035]],.0028,6)}
  if(t===2||t===6||t===16)k.al(1,27,koyu(c,.85)).yuz(44,6,(u,v)=>gov(mix(y0-.012,y0+.042,v),u*2*PI,S+.001-.006*Math.abs(v-.5)*2));
  if(t===3){k.al(1,21,koyu(c,.95)).acik(1.452,1.535,8,()=>.10,(y,a)=>{const q=(y-1.452)/.083;return[(.082-.004*q+.008*Math.sin(PI*q))*Math.cos(a)-.002,y-.010*Math.cos(a),(.094-.012*q+.008*Math.sin(PI*q))*Math.sin(a)]},.012,40);k.al(1,25,fer,.35).boru([.92,1.05,1.18,1.31,1.42,1.50].map(y=>[(y>1.46?.078:onx(y,0,S+.010))+.002,y,0]),[.0045,.003],6,{ref:[1,0,0]})}
  if(t===12)k.al(0,21,c,0,24).yuz(56,22,(u,v)=>{const a=u*2*PI,q=Math.min(1,v/.9),y=v>.9?.60+(v-.9):mix(1.035,.60,q),r=(1+.030*Math.sin(a*9)*q)*(v>.9?.93:1);return[(.116+.115*q)*r*Math.cos(a),y,(.158+.080*q)*r*Math.sin(a)]});
  // kollar ve eller
  for(const s of[-1,1]){const b=s<0?3:5,kol=(y,a,q)=>{const[r,z]=KOL(y),kk=q*mix(1,.4,sst(1.34,1.45,y));return[(r+kk)*Math.cos(a),y+kk*.4*sst(1.40,1.468,y)-.016*sst(1.34,1.468,y),s*(z+(r+kk)*Math.sin(a))]},sleeve=t===7?lin(KUMAS[2][1]):t===14?ic:c,sm=t===7?24:mt,sw=t===7?.5:t===8?.42:des===1||des===5?des:des===6?12:des===14?15:0;
    if(kt<2){k.al(b,20,ten).yuz(18,16,(u,v)=>kol(mix(1.125,kt?1.42:1.468,v),u*2*PI,0))}
    if(kt)k.al(b,sm,sleeve,sw).yuz(PHONE?18:26,PHONE?14:26,(u,v)=>{const a=u*2*PI,yb=kt===1?(t===12?1.27:t===13?1.178:t===20?1.262:1.215):1.125;if(v<.05)return kt===2?kol(yb-.014,a,ks-.018):kol(yb+.012,a,ks-.010);const y=mix(yb,1.468,(v-.05)/.95),e=t===3?ks+.010*Math.abs(Math.sin(PI*(y-1.12)/.078))**.7:ks+.0025*Math.sin(y*85+a*2)*sst(1.26,1.14,y)+(kt===1?(t===13?.012:.005)*sst(1.30,1.215,y):0);return kol(y,a,e)});
    if(kt===1&&t!==12){const yb=t===13?1.178:t===20?1.262:1.215;k.al(b,21,t===18?[.78,.77,.74]:koyu(sleeve,.88),0).yuz(22,4,(u,v)=>kol(mix(yb-.004,yb+(t===18?.018:.011),v),u*2*PI,ks+(t===13?.0165:.0095)))}
    k.al(b+1,20,ten).yuz(18,14,(u,v)=>{const y=mix(.888,1.19,v),[rx,rz]=ON(Math.max(.9,y));return[.004+rx*Math.cos(u*2*PI),y,s*(mix(.240,.232,(y-.89)/.27)+rz*Math.sin(u*2*PI))]});
    if(kt===2){const m=y=>s*mix(.240,.232,(y-.89)/.27),fk=(y,a,q)=>{const[rx,rz]=ON(Math.max(.93,y));return[.004+(rx+q)*Math.cos(a),y,m(y)+(rz+q+.002)*Math.sin(a)]};k.al(b+1,sm,sleeve,sw).yuz(PHONE?18:26,PHONE?16:28,(u,v)=>{const a=u*2*PI;if(v<.05)return fk(.922,a,ks-.010);const y=mix(.912,1.194,(v-.05)/.95),e=t===3?ks+.010*Math.abs(Math.sin(PI*(y-.92)/.078))**.7:ks+.003*Math.sin(y*90+a*2)*(ga(y-1.13,.04)+ga(y-.95,.03));return fk(y,a,y>1.16?e+.002:e)});
      if([2,3,6,7,15,16,17].includes(t))k.al(b+1,27,koyu(t===7?c:sleeve,t===7?.62:.86)).yuz(22,6,(u,v)=>fk(mix(.898,.938,v),u*2*PI,.006+.004*Math.sin(PI*v)));if(t===4)k.al(b+1,21,koyu(c,1.05)).yuz(22,4,(u,v)=>fk(mix(.900,.945,v),u*2*PI,ks+.003));if(t===19)k.al(b+1,mt,koyu(c,.80)).yuz(22,4,(u,v)=>fk(mix(.950,.968,v),u*2*PI,ks+.004))}
    // el: avuç, dört parmak, başparmak
    k.al(b+1,20,ten).halka([[.832,.024,.009,.010,s*.239],[.845,.033,.0135,.009,s*.239],[.870,.034,.0155,.008,s*.240],[.895,.026,.0165,.006,s*.240],[.915,.022,.018,.005,s*.240]],14,{p:.85});
    k.al(b+1,20,ten,0,27);[[-.018,.800,.0070],[-.001,.789,.0077],[.016,.786,.0080],[.032,.794,.0076]].forEach(([x,y,r])=>k.boru([[x*.95+.004,.850,s*.240],[x+.004,.823,s*.2405],[x+.003,y+.006,s*.234],[x+.002,y,s*.231]],v=>[r*(1-.45*sst(.85,1,v)),r*(1-.45*sst(.85,1,v))],8));
    k.al(b+1,20,ten,0,26).boru([[.024,.892,s*.238],[.044,.868,s*.231],[.049,.846,s*.226],[.049,.836,s*.225]],v=>[.0095*(1-.4*sst(.8,1,v)),.0095*(1-.4*sst(.8,1,v))],8);
    if(s<0&&L.saat){const q=kt===2?ks+.004:.003,z=s*.2395,rz=.022+q;k.al(b+1,L.saat===1?25:24,L.saat===1?[.62,.62,.64]:[.02,.02,.022],L.saat===1?.3:.7).yuz(22,5,(u,v)=>{const a=u*2*PI,h=Math.sin(PI*v)*.002;return[.004+(.029+q+h)*Math.cos(a),mix(.918,.936,v),z+(rz+h)*Math.sin(a)]});k.al(b+1,L.saat===1?25:26,L.saat===1?[.85,.85,.83]:[.01,.012,.018],.2).kutu(.004,.927,z-rz-.003,.032,.034,.009,L.saat===1?1:.45);if(L.saat===1)k.al(b+1,24,[.02,.04,.10],.2).kutu(.004,.927,z-rz-.0072,.024,.024,.002,1)}}
  return S}
/** omuz askısı: önden omuz üstünden arkaya */
function askı(k,z,yb,gen,s,kal,ya=yb){const N=[],q=Math.abs(z);let ym=1.40;while(ym<1.50&&GOV(ym)[1]+s>q+.012)ym+=.004;for(let i=0;i<=5;i++){const y=mix(yb,ym,i/5);N.push([(onx(y,q,s)||0)+kal,y+(i===5?.006:0),z])}N.push([0,ym+.014,z]);for(let i=5;i>=0;i--){const y=mix(ya,ym,i/5);N.push([-(onx(y,q,s)||0)-kal,y+(i===5?.006:0),z])}k.boru(N,[gen,kal],10,{ref:p=>[p[0],p[1]>ym-.01?.09:.01,0],nv:44})}
/** bacağın yandan görünen hafif S'i: uyluk önde, baldır geride */
const egri=y=>.006*ga(y-.68,.12)-.011*ga(y-.34,.13)-.004*sst(.2,.05,y);
// kalça kesiti: y, ön, arka, yarı genişlik
const KALCA=tab([[.79,.094,.106,.166],[.83,.104,.124,.172],[.87,.110,.134,.174],[.91,.113,.132,.173],[.96,.112,.120,.167],[1.0,.110,.112,.160],[1.035,.108,.108,.156]]);
/** pantolonun bir yarısı, tek örgü: paçadan ağa kadar boru, üstünde kalçanın yarısı. İki yarı z=0'da (iç dikiş) birleşir */
function pantolon(k,s,y0,r,topuk){const nu=PHONE?18:24,nv=PHONE?26:40,nd=nu*2/3,i0=k.P.length/3,Y=v=>v<.03?y0+.014:mix(y0,1.035,(v-.03)/.97);k.tam=true;
  k.yuz(nu,nv,(u,v)=>{const y=Y(v),c=bz(y),[on,ar,en]=KALCA(Math.max(.79,y)),i=Math.round(u*nu),a1=Math.atan2(-c,on),a2=PI+Math.atan2(c,ar),a=i<=nd?mix(a1,a2,i/nd):mix(a2,a1+2*PI,(i-nd)/(nu-nd)),C=Math.cos(a),D=Math.sin(a),q=sst(.755,.835,y)*(y0<.8?1:0),x0=egri(y),
      R=r(y,a)*(v<.03?.84:1);let x=x0+R*1.04*C,z=c+R*D;
    if(q>0){const rx=C>0?on:ar,A=(C/rx)**2+(D/en)**2,B=c*D/(en*en),E=(c/en)**2-1,t1=(-B+Math.sqrt(Math.max(0,B*B-A*E)))/A,t=D<0?Math.min(t1,-c/D):t1;x=mix(x,C*t,q);z=mix(z,c+D*t,q)}
    if(topuk&&C<0)x+=.024*C*sst(.15,.06,y);return[x,y,s*Math.max(z,0)]});k.tam=false;for(let i=i0;i<k.P.length/3;i++)if(Math.abs(k.P[i*3+2])<1e-4)(k.dikis??=[]).push(i);return k}
function altKur(k,L){const elb=L.ust===12,t=elb?1:L.alt,etek=[1,7,8].includes(t),c=lin(ALT[L.altR][1]),ten=lin(TEN[L.ten][1]),kot=L.altR<3&&[0,2,3,9,12].includes(t)?0:t===5?2:1,cor=L.corap,sort=[6,12,13].includes(t),dip={6:.545,12:.612,13:.505}[t];
  // çıplak bacak: kalçadan bileğe tek parça
  if(etek||sort)for(const s of[-1,1]){const b=s<0?7:9;k.al(b,20,ten).yuz(20,34,(u,v)=>{const q=u*2*PI,y=mix(.05,sort?.72:.90,v),r=BAC(Math.max(.07,y))[0];return[egri(y)+r*1.04*Math.cos(q)+.004*ga(y-.50,.03)*Math.max(0,Math.cos(q)),y,s*bz(y)+r*Math.sin(q)]});
    const h=cor%3?.33:.155;if(![4,7].includes(L.ayakT)||cor)k.al(b+1,27,cor>1?[.015,.015,.017]:[.72,.71,.68]).yuz(20,12,(u,v)=>{const y=mix(.05,h,v),r=BAC(Math.max(.07,y))[0]+.004+.002*sst(.9,1,v);return[egri(y)+r*1.05*Math.cos(u*2*PI),y,s*bz(y)+r*Math.sin(u*2*PI)]})}
  if(!etek){const R=PACA[t];
    for(const s of[-1,1]){const b=s<0?7:9,y0=sort?dip:t===3||t===11?.030:t===2?.075:t===10?.062:t===5?.092:.050,bt=t===3||t===11||sort?0:L.ayakT===1?.168:L.ayakT===2?.220:L.ayakT===6?.395:0,kal=(y,a)=>bt&&y<bt+.02?mix(.032,R(y)[0],sst(bt-.012,bt+.02,y)):R(y)[0]+(t===11?.008*Math.exp(-((Math.atan2(Math.sin(a),Math.cos(a))/.20)**2))*sst(.98,.86,y):0)+(t===10?.0006:t===5?.002:.0035)*Math.sin(y*70+a*2+s)*ga(y-.50,.06)+(t!==2&&t!==10&&!sort?.0045*Math.sin(y*115+Math.sin(a+s)*1.2)*sst(.24,.08,y):(t===10?.0008:.003)*Math.sin(y*140+a)*sst(.2,.08,y));
      pantolon(k.al(b,22,c,kot),s,y0,kal,!bt&&(t===0||t===4||t===9));if(t===5)k.al(b,27,koyu(c,.85)).yuz(20,6,(u,v)=>{const y=mix(.088,.135,v);return[egri(y)+.045*Math.cos(u*2*PI),y,s*bz(y)+.045*Math.sin(u*2*PI)]});
      if(t===9)for(const[ym,h,am,g]of s>0?[[.505,.034,.10,.62],[.665,.017,-.25,.44]]:[[.525,.019,-.05,.52],[.400,.013,.2,.40]]){ // yırtık: kumaşın yarım milim üstünde ten, kenarında beyaz iplik
        const yuzey=(y,a,d)=>{const r=kal(y,a)+d;return[egri(y)+r*1.04*Math.cos(a),y,s*(bz(y)+r*Math.sin(a))]};k.al(b,20,koyu(ten,.86)).yuz(22,5,(u,v)=>{const q=u*2*PI,e=v*(1+.10*Math.sin(q*5+ym*40));return yuzey(ym+Math.sin(q)*h*e,am+Math.cos(q)*g*e,.0022-.0030*sst(.8,1,v))},false);
        k.al(b,24,[.62,.64,.66],.9);for(let i=-2;i<=2;i++){const y=ym+i*h*.36,w=g*Math.sqrt(Math.max(0,1-(i*.36)**2))*.98;k.boru([-1,-.5,0,.5,1].map(q=>yuzey(y+.0022*Math.sin(i*5+q*4),am+q*w,.0032)),.0011,5,{nv:8})}}
      if(t===12)k.al(b,22,koyu(c,1.28),kot).yuz(26,5,(u,v)=>{const a=u*2*PI,y=mix(dip-.004,dip+.026,v),r=R(y)[0]+.0065;return[egri(y)+r*1.04*Math.cos(a),y,s*Math.max(.002,bz(y)+r*Math.sin(a))]});
      if(t===13)k.al(b,22,koyu(c,.9),1).kutu(.004,.640,s*(bz(.64)+.093),.110,.110,.030,.35).al(b,22,koyu(c,.8),1).kutu(.004,.684,s*(bz(.68)+.098),.114,.034,.028,.35);
      if(t===4)k.al(b,22,koyu(c,.9),1).kutu(.004,.655,s*(bz(.65)+.086),.110,.125,.030,.35).al(b,22,koyu(c,.8),1).kutu(.004,.700,s*(bz(.7)+.093),.114,.036,.028,.35)}
    if(t===5)for(const s of[1,-1])k.al(1,24,[.80,.79,.75],.8).boru([[.150,.90,s*.012],[.150,.86,s*.018],[.146,.825,s*.020]],.0028,6)}
  else if(!elb){const yb=t===7?.26:t===8?.60:.57,gx=t===7?.105:t===8?.105:.052,gz=t===7?.075:t===8?.080:.030,pl=t===8?.045:t===7?.022:0,n=t===8?20:9;
    k.al(0,21,c,0,24).yuz(t===8?(k.tam=true,80):60,t===8?14:24,(u,v)=>{const a=u*2*PI,ka=v>.9,q=Math.min(1,v/.9),y=ka?yb+(v-.9)*.8:mix(1.035,yb,q),pp=t===8?(Math.abs(((u*n)%1)-.5)*4-1):Math.sin(a*n),r=(1+pl*pp*sst(0,.6,q))*(ka?.94:1),e=sst(0,.38,q);return[(.124+.010*e+gx*q)*r*Math.cos(a),y,(.170+.016*e+gz*q)*r*Math.sin(a)]});k.tam=false;k.al(0,21,koyu(c,.85),0).yuz(40,4,(u,v)=>{const a=u*2*PI;return[.139*Math.cos(a),mix(.998,1.046,v),.187*Math.sin(a)]})}}
function ayakKur(k,L){const T=L.ayakT,kalin=T===5,cizme=T===6,t=kalin?0:cizme?2:T,c=lin(AYAK[L.ayak][1]),se=[null,[.42,.012,.016],[.02,.09,.36],[.012,.012,.014],[.70,.69,.66]][L.serit],ten=lin(TEN[L.ten][1]);
  for(const s of[-1,1]){const b=s<0?8:10,z=s*.105,iz=(a,rx,rz,cx,y)=>{const co=Math.cos(a),si=Math.sin(a),g=1+.16*sst(-.4,.7,co)-.10*sst(.3,-1,co);return[cx+us(co,.86)*rx,y,z+us(si,.86)*rz*g+s*.010*sst(.2,1,co)*(1-co*.4)]},kat=(R,nv,kal=1)=>{const e=tab(R);k.yuz(28,nv,(u,v)=>{const y=mix(R[0][0],R[R.length-1][0],v),[rx,rz,cx]=e(y);return iz(u*2*PI,rx,rz,cx,y+(y>.03?.010*Math.max(0,Math.cos(u*2*PI))*sst(.03,.06,y)*0:0))},!!kal)};
    if(T===7){k.al(b,24,[.30,.20,.12],.8);kat([[0,.140,.050,.046],[.010,.144,.052,.046],[.020,.140,.050,.046]],4);k.al(b,20,ten);kat([[.020,.128,.040,.044],[.036,.122,.041,.038],[.052,.092,.039,.018],[.070,.062,.037,-.004],[.11,.046,.036,-.010]],10);k.al(b,24,c,.55);
      for(const[x,h]of[[.100,.046],[.050,.066]])k.boru([[x,.016,z-.056],[x+.004,h-.004,z-.040],[x,h+.004,z],[x+.004,h-.004,z+.046],[x,.016,z+.060]],[.013,.004],10,{ref:p=>[.1,p[1]-.01,(p[2]-z)]});k.yuz(24,4,(u,v)=>{const a=u*2*PI;const e=.004*Math.sin(PI*v);return[-.009+(.0500+e)*Math.cos(a),mix(.086,.103,v)+.005*Math.cos(a),z+(.0435+e)*Math.sin(a)]});k.al(b,25,[.68,.60,.42],.3).kutu(.0405,.099,z,.004,.014,.012,.4);continue}
    if(t===4){k.al(b,24,koyu(c,.9),.8);kat([[0,.140,.050,.046],[.012,.144,.052,.046],[.024,.140,.050,.046]],4);k.al(b,20,ten);kat([[.024,.128,.040,.044],[.040,.122,.041,.038],[.056,.092,.039,.018],[.072,.062,.037,-.004],[.10,.046,.036,-.010]],10);k.al(b,24,c,.6).boru([[.066,.022,z-.056],[.072,.058,z-.044],[.066,.072,z],[.072,.058,z+.048],[.066,.022,z+.060]],[.034,.005],10,{ref:p=>[.1,p[1]-.01,(p[2]-z)]});continue}
    const taban=t===2?[.055,.050,.042]:t===3?[.055,.038,.028]:[.74,.73,.70],h=kalin?.044:t===2?.036:t===3?.018:.030,kl=t===3?.9:1;
    k.al(b,24,taban,.75);kat([[0,.146,.051*kl,.047],[h*.25,.150,.053*kl,.048],[h*.8,.150,.053*kl,.048],[h,.146,.051*kl,.047]],6);
    k.al(b,t===2||t===3?24:21,c,t===3?.22:t===2?.55:0);const bil=t===1?[[.150,.054,.045,-.014],[.172,.057,.047,-.012]]:cizme?[[.140,.051,.045,-.012],[.165,.043,.040,-.010]]:t===2?[[.150,.058,.050,-.012],[.200,.062,.054,-.010],[.225,.065,.057,-.010]]:t===3?[]:[[.118,.058,.043,-.016]];
    kat([[h-.004,.142,.049*kl,.046],[h+.018,.138,.049*kl,.044],[h+.034,.120,.046,.030],[h+.050,.094,.043,.010],[h+.066,.070,.041,-.007],...(t===3?[[h+.076,.060,.040,-.014]]:[[.112,.056,.042,-.015]]),...bil],22);
    if(t===3){k.al(b,24,koyu(c,.6),.3).boru([[.085,h+.030,z-.036],[.072,h+.047,z],[.085,h+.030,z+.036]],[.012,.003],8,{ref:[.4,1,0]});continue}
    if(kalin){k.al(b,24,[.70,.69,.66],.7);const e=tab([[0,.150,.055,.046],[.018,.157,.058,.045],[.036,.154,.056,.046],[h+.006,.146,.051,.046]]);k.yuz(36,9,(u,v)=>{const a=u*2*PI,[rx,rz,cx]=e(mix(0,h+.006,v)),d=1+.018*Math.sin(a*7)*Math.sin(PI*v);return iz(a,rx*d,rz*d,cx,mix(0,h+.006,v))});k.al(b,24,koyu(c,.62),.6).boru([[-.092,h+.012,z-.030],[-.104,h+.030,z],[-.092,h+.012,z+.030]],[.016,.004],8,{ref:[0,1,0]})}
    if(cizme){ // koncu dize kadar, baldırı izler
      const pac=![1,7,8,3,11].includes(L.ust===12?1:L.alt)&&![6,12,13].includes(L.alt),kn=y=>Math.max(BAC(Math.max(.07,y))[0]+.008,pac&&y>.30?PACA[L.alt](y)[0]-.004:0)*(y>.33?mix(1,1.05,sst(.33,.41,y)):1);
      k.al(b,24,c,.42).yuz(28,26,(u,v)=>{const a=u*2*PI,y=mix(.118,.408,v),r=Math.max(kn(y),mix(.052,.049,sst(.12,.2,y)))+.0022*Math.sin(y*150+a)*sst(.26,.17,y)*sst(.12,.15,y);return[egri(y)+r*1.05*Math.cos(a),y,s*bz(y)+r*Math.sin(a)]});k.al(b,24,koyu(c,.72),.6).yuz(28,8,(u,v)=>{const a=u*2*PI,q=v*2*PI,r=kn(.408)-.002+.0045*Math.cos(q);return[egri(.408)+r*1.05*Math.cos(a),.406+.006*Math.sin(q),s*bz(.408)+r*Math.sin(a)]},false);k.al(b,25,[.62,.46,.18],.3).kutu(egri(.36)-.004,.372,s*(bz(.37)+kn(.37)+.003),.020,.026,.005,.4);continue}
    // bağcık, dil, burun
    k.al(b,t===2?24:21,koyu(c,.82),t===2?.6:0).boru([[.100,h+.031,z],[.070,h+.052,z],[.046,.108,z],[t?.044:.046,t===2?.165:t?.152:.130,z]],[.021,.005],8,{ref:[1,.6,0]});const bag=L.ayak===0?[.60,.59,.56]:[.80,.79,.75];for(let i=0;i<(t?5:4);i++){const q=i/4,x=mix(.098,.050,q)+(i===4?-.002:0),y=mix(h+.040,.118,q)+(i===4?.028:0);k.al(b,24,bag,.8).boru([[x-.012,y-.007,z-.028],[x+.003,y+.002,z],[x-.012,y-.007,z+.028]],.0032,6)}
    if(t<2){k.al(b,24,t===1?[.74,.73,.70]:koyu(c,.85),.7);const e=tab([[h-.002,.150,.052,.047],[h+.014,.147,.051,.045],[h+.026,.134,.049,.040]]);k.acik(0,1,5,()=>2.28,(q,a)=>{const y=mix(h-.002,h+.024,q),[rx,rz,cx]=e(y),p=iz(a+PI,rx,rz,cx,y);return[p[0],p[1],p[2]]},.004,28)}
    if(se&&t<2)for(const y2 of[1,-1])for(const x of[0,.018])k.al(b,24,se,.6).boru([[x+.034,h+.004,z+y2*.052],[x+.018,h+.026,z+y2*.0505],[x+.004,h+.048,z+y2*.045]],[.0052,.0022],8,{ref:[0,.3,y2]})}}
function aksKur(k,L,S){const fer=[.62,.46,.18],gum=[.68,.68,.70],cr=lin(AKS[L.cantaR][1]);
  if(L.kupe)for(const s of[1,-1]){if(L.kupe===1)k.al(2,25,fer,.25).yuz(20,6,(u,v)=>{const a=u*2*PI,b=v*2*PI,r=.0125+.0013*Math.cos(b);return[.002+Math.cos(a)*r,1.602+Math.sin(a)*r,s*(.0835+.0013*Math.sin(b))]},false);else k.al(2,25,[.85,.87,.92],.08).top(.002,1.617,s*.087,.004,.004,.003,8)}
  if(L.kulak===1){k.al(2,24,[.018,.018,.02],.4).boru([...Array(11)].map((_,i)=>{const a=i/10*PI;return[-.004,1.655+Math.sin(a)*(L.sapka?.166:.152+(L.sac===4?.03:0)),Math.cos(a)*(.101+(L.sac===4?.012:0))]}),[.012,.005],10,{ref:p=>[0,p[1]-1.655,p[2]]});for(const s of[1,-1]){k.al(2,24,[.018,.018,.02],.35).top(-.004,1.648,s*.106,.034,.040,.014,18);k.al(2,24,[.05,.05,.055],.8).top(-.004,1.648,s*.094,.031,.037,.014,16);k.al(2,25,gum,.25).top(-.004,1.648,s*.1185,.014,.014,.003,12)}}
  if(L.kulak===2){k.al(1,24,[.018,.018,.02],.4).boru([[.062,1.470,-.082],[-.010,1.505,-.088-S*.4],[-.078-S*.5,1.520,0],[-.010,1.505,.088+S*.4],[.062,1.470,.082]],[.005,.011],10,{ref:p=>[p[0],0,p[2]]});for(const s of[1,-1]){k.al(1,24,[.018,.018,.02],.35).yuz(18,8,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,r=Math.cos(b);return[.100+S*.8+Math.sin(b)*.014,1.440+Math.sin(a)*r*.036,s*.072+Math.cos(a)*r*.032]});k.al(1,25,gum,.25).top(.1135+S*.8,1.440,s*.072,.0025,.013,.013,12)}}
  if(L.kulak===3)for(const s of[1,-1])k.al(2,24,[.80,.80,.80],.2).top(.009,1.640,s*.083,.007,.008,.007,10).boru([[.012,1.638,s*.086],[.016,1.615,s*.084]],.0032,6);
  const kol=(dus,gen)=>[...Array(13)].map((_,i)=>{const q=i/12*2-1,z=q*gen,y=1.474-dus*(1-q*q)-.012*(1-Math.abs(q));return[Math.max(.045,(onx(Math.min(1.47,y),z,S*(y>1.44?.6:1))??.05))+.005,y,z]});
  if(L.kolye===1)k.al(1,25,fer,.25).boru(kol(.105,.066),v=>{const r=.0034+.0014*Math.sin(v*PI*44);return[r,r]},6,{nv:120});
  if(L.kolye===2)kol(.062,.066).forEach((p,i,A)=>{for(const q of i<12?[0,.5]:[0]){const n=A[i+1]||p;k.al(1,24,[.80,.77,.71],.15).top(...p.map((v,j)=>mix(v,n[j],q)),.0062,.0062,.0062,8)}});
  if(L.kolye===3){const p=kol(.135,.062);k.al(1,25,gum,.25).boru(p,.0018,6,{nv:40});k.al(1,25,gum,.3).kutu(p[6][0]+.003,p[6][1]-.022,.004,.004,.036,.021,.5)}
  if(L.atki){const a=lin(AKS[L.atkiR][1]);k.al(1,27,a).yuz(36,12,(u,v)=>{const t=u*2*PI,b=v*2*PI,o=.004*Math.sin(t*5+b*2);return[(.074+S*.4+(.024+o)*Math.cos(b))*Math.cos(t)+.004,1.500+(.034+o)*Math.sin(b)-.014*Math.cos(t),(.084+S*.4+(.024+o)*Math.cos(b))*Math.sin(t)]},false);k.al(1,27,koyu(a,.93)).boru([[.094+S,1.478,.030],[onx(1.40,.045,S)+.018,1.40,.045],[onx(1.28,.05,S)+.014,1.28,.050],[onx(1.13,.052,S)+.013,1.13,.052]],[.034,.008],12,{ref:[1,0,0],nv:18})}
  const c0=k.B.length;cantaKur(k,L,S,cr,gum,fer);for(let i=c0+2;i<k.B.length;i+=3)k.B[i]=28}
/** çantalar: askı hep bedenin yüzeyini izler, omuzdan ya da koltuk altından geçip çantaya bağlanır; çanta kolun sallandığı yerin dışında durur */
function cantaKur(k,L,S,cr,gum,fer){const t=L.canta;if(!t)return;const as=koyu(cr,.62),ek=L.ust===3||L.ust===14?.019:L.ust===2||L.ust===15?.004:L.ust===13?.003:0,yz=(y,a,d=.006)=>gov(y,a,S+d+ek),on=(y,z,s=1)=>[s*((onx(y,Math.abs(z),S*(y>1.44?.6:1))??.03)+.006+ek),y,z],ref=p=>[p[0],p[1]>1.45?.14:0,p[2]*.55];
  // yerel çerçevede (dışarı +x) üretip bedenin a açısındaki yüzeyine oturt
  const otur=(a,y,d,f)=>{const p=gov(y,a,S),[rx,rz]=GOV(y),q=Math.atan2(Math.sin(a)/rz,Math.cos(a)/rx),c=Math.cos(q),s=Math.sin(q),x0=p[0]+c*d,z0=p[2]+s*d,i0=k.P.length;f();for(let i=i0;i<k.P.length;i+=3){const x=k.P[i],z=k.P[i+2];k.P[i]=x0+x*c-z*s;k.P[i+1]+=y;k.P[i+2]=z0+x*s+z*c}return(x,h,z)=>[x0+x*c-z*s,y+h,z0+x*s+z*c]};
  if(t===1){const uc=otur(2.42,.965,.033,()=>{k.al(1,24,cr,.55).kutu(0,0,0,.058,.140,.190,.3);k.al(1,24,koyu(cr,.8),.5).kutu(.009,.028,0,.054,.092,.196,.3);k.al(1,25,gum,.3).kutu(.037,-.012,0,.005,.014,.024,.4)});
    k.al(1,24,as,.6).boru([uc(0,.055,.094),on(1.10,.028,-1),on(1.24,-.025,-1),on(1.36,-.072,-1),on(1.43,-.100,-1),[0,1.480+ek*.6,-.110],on(1.43,-.092),on(1.34,-.040),on(1.22,.030),on(1.10,.098),yz(1.035,1.25),yz(1.015,1.75),uc(0,.055,-.094)],[.014,.0034],10,{ref,nv:96})}
  if(t===2){k.al(1,24,as,.6).yuz(48,6,(u,v)=>gov(mix(.950,.977,v),u*2*PI,S+ek*.6+.013+.002*Math.sin(PI*v)));k.al(1,24,cr,.55).yuz(28,12,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,e=Math.abs(Math.cos(b))**.5,z=us(Math.sin(a),.7)*e*.092;return[(onx(.96,z,S)||.1)+.020+us(Math.cos(a),.7)*e*.024,.957+us(Math.sin(b),.55)*.043,z]});k.al(1,25,gum,.3).boru([[onx(.96,.06,S)+.046,.975,-.055],[onx(.96,0,S)+.0455,.978,0],[onx(.96,.06,S)+.046,.975,.055]],.002,6)}
  if(t===3||t===4){const d=t===4,Y=L.ust===2||L.ust===15?1.150:1.195,x=-(GOV(1.24)[0]+S+.040);
    // sırta bakan yüzü düz ve bedene gömülü, arkası yuvarlak
    k.al(1,d?24:21,cr,d?.45:0).yuz(36,20,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,e=Math.abs(Math.cos(b))**.34,q=.88+.12*sst(1,.3,v),c=us(Math.cos(a),.55);return[x+c*e*(c>0?.040:.082-.018*sst(.6,1,v)),Y+us(Math.sin(b),.42)*.205,us(Math.sin(a),.45)*e*.138*q]});
    k.al(1,d?24:21,koyu(cr,.82),d?.4:0).yuz(28,12,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,e=Math.abs(Math.cos(b))**.34;return[x-.074+us(Math.cos(a),.55)*e*.026,Y+(d?.080:-.090)+us(Math.sin(b),.42)*(d?.100:.085),us(Math.sin(a),.45)*e*(d?.128:.105)]});
    if(d)for(const s of[1,-1]){k.al(1,24,as,.5).kutu(x-.098,Y-.045,s*.062,.006,.150,.020,.5);k.al(1,25,fer,.3).kutu(x-.103,Y-.010,s*.062,.006,.020,.026,.5)}else{k.al(1,24,[.03,.03,.032],.5).boru([[x-.050,Y+.130,-.118],[x-.074,Y+.157,-.07],[x-.077,Y+.163,0],[x-.074,Y+.157,.07],[x-.050,Y+.130,.118]],.0028,6);k.boru([[x-.095,Y-.019,-.080],[x-.101,Y-.016,0],[x-.095,Y-.019,.080]],.0026,6)}
    k.al(1,24,as,.7).boru([[x+.010,Y+.193,-.030],[x+.002,Y+.228,-.020],[x+.002,Y+.228,.020],[x+.010,Y+.193,.030]],[.006,.004],8);
    for(const s of[1,-1]){const g=(y,a)=>{const p=yz(y,a);return[p[0],p[1],s*p[2]]};k.al(1,d?24:21,as,d?.6:0).boru([[x+.012,Y+.165,s*.082],on(1.425,s*.092,-1),[-.045,1.468+ek*.7,s*.098],[.020,1.476+ek*.7,s*.100],on(1.435,s*.100),on(1.36,s*.106),on(1.27,s*.112),on(1.19,s*.128),g(1.135,1.18),g(1.105,1.62),g(1.085,2.05),[x+.008,Y-.135,s*.122]],v=>[mix(.023,.011,sst(.52,.70,v)),.0065-.003*sst(.52,.70,v)],10,{ref,nv:72})}}
  if(t===5){const uc=otur(-2.30,.905,.034,()=>{k.al(1,21,cr,0).yuz(32,16,(u,v)=>{const a=u*2*PI,b=(v-.5)*PI*.98,e=Math.abs(Math.cos(b))**.22,y=us(Math.sin(b),.3);return[us(Math.cos(a),.6)*e*(.030-.008*y)+.003*Math.sin(a*3+y*4),y*.170,us(Math.sin(a),.35)*e*.150]});k.al(1,21,koyu(cr,.72),0).kutu(0,.158,0,.050,.018,.296,.3);k.al(1,24,koyu(cr,cr[0]+cr[1]+cr[2]>.7?.35:3.2).map(q=>Math.min(.8,q+.02)),.8).yuz(28,4,(u,v)=>{const a=u*2*PI,b=v*2*PI,r=.046+.007*Math.cos(b);return[.0325+.0015*Math.sin(b),-.010+Math.sin(a)*r,Math.cos(a)*r]},false)});
    k.al(1,21,as,0).boru([uc(0,.155,-.085),yz(1.15,-2.42,.010),yz(1.22,-2.46,.010),on(1.30,-.116,-1),on(1.37,-.110,-1),on(1.425,-.108,-1),[-.052-ek,1.462+ek*.8,-.107],[0,1.484+ek*.6,-.106],[.050,1.466+ek*.6,-.106],on(1.40,-.108),on(1.28,-.132),yz(1.19,-1.05),yz(1.12,-1.55),uc(0,.155,.085)],[.013,.0034],10,{ref,nv:72})}
  if(t===6){const x=-(GOV(1.05)[0]+S+.076),Y=1.045;k.al(1,21,cr,0).yuz(28,20,(u,v)=>{const a=u*2*PI,b=(v-.5)*2,r=.086*(1-Math.abs(b)**7)**.4+.001;return[x+Math.cos(a)*r,Y+Math.sin(a)*r*.98,b*.190]});for(const s of[1,-1]){k.al(1,24,as,.6).yuz(28,4,(u,v)=>{const a=u*2*PI;return[x+Math.cos(a)*.0885,Y+Math.sin(a)*.0870,s*mix(.088,.112,v)]});k.boru([[x-.040,Y+.078,s*.075],[x-.025,Y+.120,s*.045],[x-.025,Y+.124,0]],.0055,8)}k.al(1,24,[.03,.03,.032],.5).boru([[x-.030,Y+.084,-.150],[x-.030,Y+.0855,0],[x-.030,Y+.084,.150]],.003,6);
    k.al(1,24,as,.6).boru([[x+.010,Y+.040,-.186],[x+.052,Y+.095,-.158],yz(1.19,-2.42,.012),on(1.26,-.118,-1),on(1.34,-.114,-1),on(1.42,-.108,-1),[0,1.480+ek*.6,-.108],on(1.43,-.092),on(1.34,-.040),on(1.24,.030),on(1.14,.098),yz(1.09,1.25),yz(1.07,1.75),[x+.010,Y+.040,.186]],[.018,.0038],10,{ref,nv:96})}}
let YEM=null;
/** eldeki yiyecekler people.js modelinden alınır */
function yemek(k){if(!YEM){const g=personGeo(0),b=g.attributes.aB.array,p=g.attributes.position.array,ix=g.index.array,m=new Map();YEM={P:[],B:[],I:[]};for(let i=0;i<ix.length;i+=3){const q=b[ix[i]*3+2];if(q!==6&&q!==25&&(q<17||q>23))continue;for(let j=0;j<3;j++){const o=ix[i+j];if(!m.has(o)){m.set(o,m.size);YEM.P.push(p[o*3],p[o*3+1],p[o*3+2]);YEM.B.push(b[o*3],b[o*3+1],b[o*3+2])}YEM.I.push(m.get(o))}}g.dispose()}
  const s=k.P.length/3;for(const v of YEM.P)k.P.push(v);for(const v of YEM.B)k.B.push(v);for(let i=0;i<YEM.P.length/3;i++)k.K.push(0,0,0,0);for(const i of YEM.I)k.I.push(s+i)}
/** esya: yalnız o kişinin elindekileri örgüye ekleyen işlev */
export function heroGeo(L,esya){const k=new Kur();k.tam=true;yuzKur(k,L);sacKur(k,L);k.tam=false;sapkaKur(k,L);gozlukKur(k,L);const S=ustKur(k,L);altKur(k,L);ayakKur(k,L);aksKur(k,L,S);yemek(k);if(esya){k.tam=true;esya(k)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(k.P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(k.B,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(k.K,4));g.setIndex(k.I);g.computeVertexNormals();const n=g.attributes.normal;for(const i of k.dikis||[]){const x=n.getX(i),y=n.getY(i),l=Math.hypot(x,y)||1;n.setXYZ(i,x/l,y/l,0)}return g}
/** tişört baskıları: 9 göz yan yana, beyaz üstüne şeffaf */
function baski(){const N=256,c=document.createElement('canvas');c.width=N*9;c.height=N;const g=c.getContext('2d');g.fillStyle=g.strokeStyle='#fff';g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle';const goz=(i,f)=>{g.save();g.translate(i*N+N/2,N/2);f();g.restore()},P=(...a)=>{g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  goz(8,()=>{for(const s of[1,-1]){g.save();g.scale(s,1);const e=(w,...a)=>{g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=6)g.bezierCurveTo(...a.slice(i,i+6));g.stroke()};
    e(5,2,-8,30,-40,62,-12,88,-44,104,-62,112,-84,100,-100);e(4,88,-44,70,-66,52,-60,58,-44);e(4,4,6,34,-14,56,22,92,-4,112,-20,118,-44,104,-46);e(3.5,60,6,74,34,102,26,96,10);e(3.5,30,-24,24,-58,46,-84,64,-74);e(3,46,-84,60,-100,78,-90,72,-80);e(4,6,20,24,18,40,34,34,50);e(3,34,50,28,62,18,52,24,44);e(3,82,-2,100,8,116,2,120,-14);g.restore()}
    P([0,-40],[9,-8],[26,2],[8,12],[5,60],[0,116],[-5,60],[-8,12],[-26,2],[-9,-8])});
  goz(0,()=>{g.lineWidth=20;g.beginPath();g.arc(0,0,78,0,7);g.stroke();g.lineWidth=6;g.beginPath();g.arc(0,0,55,0,7);g.stroke()});
  goz(1,()=>{g.font='900 50px Arial';g.fillText('SABANCI',0,-14);g.fillRect(-112,20,224,5);g.font='700 24px Arial';g.fillText('TUZLA · 34',0,46)});
  goz(2,()=>{for(let i=-1;i<2;i++){P([i*70,-62],[i*70+32,0],[i*70,62],[i*70-32,0])}});
  goz(3,()=>{g.beginPath();g.moveTo(-112,30);g.lineTo(-108,4);g.quadraticCurveTo(-80,-8,-52,-10);g.quadraticCurveTo(-18,-46,22,-44);g.quadraticCurveTo(58,-42,74,-10);g.quadraticCurveTo(108,-6,112,14);g.lineTo(110,30);g.closePath();g.fill();g.globalCompositeOperation='destination-out';for(const x of[-66,66]){g.beginPath();g.arc(x,30,27,0,7);g.fill()}P([-36,-12],[-10,-34],[12,-35],[12,-12]);P([20,-35],[42,-32],[56,-12],[20,-12]);g.globalCompositeOperation='source-over';for(const x of[-66,66]){g.beginPath();g.arc(x,30,19,0,7);g.fill()}});
  goz(4,()=>P([22,-98],[-52,14],[-6,14],[-24,98],[54,-22],[8,-22]));
  goz(5,()=>{g.font='900 170px Arial';g.fillText('34',0,6)});
  goz(6,()=>{g.lineWidth=15;for(let k=-1;k<2;k++){g.beginPath();for(let x=-104;x<=104;x+=4){const y=k*44+Math.sin(x/208*PI*4)*17;x===-104?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}});
  goz(7,()=>{P([-66,-22],[-62,-92],[-18,-56]);P([66,-22],[62,-92],[18,-56]);g.beginPath();g.ellipse(0,8,74,66,0,0,7);g.fill();g.globalCompositeOperation='destination-out';for(const x of[-28,28]){g.beginPath();g.ellipse(x,-4,9,14,0,0,7);g.fill()}P([-9,20],[9,20],[0,31]);g.lineWidth=5;g.beginPath();g.moveTo(0,30);g.quadraticCurveTo(-10,46,-22,38);g.moveTo(0,30);g.quadraticCurveTo(10,46,22,38);for(const s of[-1,1]){g.moveTo(s*40,22);g.lineTo(s*92,14);g.moveTo(s*40,32);g.lineTo(s*90,38)}g.stroke()});
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}

// Oyuncunun duruşu shader'da hesaplanmaz: anim.js'in ürettiği sayılar dokudan okunur (satır: kişi, 12 göz)
const SATIR=32,GOZEN=N/4,poz=new Float32Array(N*SATIR),tPoz=new THREE.DataTexture(poz,GOZEN,SATIR,THREE.RGBAFormat,THREE.FloatType);tPoz.minFilter=tPoz.magFilter=THREE.NearestFilter;tPoz.needsUpdate=true;
const PU={tPoz:{value:tPoz}};
const ORTAK=()=>COMMON.slice(0,COMMON.indexOf(' attribute vec4 aK;'))+`uniform highp sampler2D tPoz;
 vec4 pz(int i){return texelFetch(tPoz,ivec2(i,int(aS.x+.5)),0);}
 /* etek: önü en öndeki, arkası en gerideki bacağı izler; dizden aşağısı öne taşan dizden sarkar */
 void etek(inout vec3 p,inout vec3 n,vec2 L,vec2 R,float yl,float yr){
  float y=p.y,k=smoothstep(-.10,.10,p.z),f=smoothstep(-.09,.09,p.x),w=1.-smoothstep(mix(.80,.865,f),mix(1.0,.985,f),y);
  vec2 q=mix(L,R,k),o=L.x>R.x?L:R,g=L.x>R.x?R:L; q=mix(mix(q,g,.55),mix(q,o,.55),f);
  float d=mix(min(q.y,0.),max(q.y,-max(q.x,0.)),f);
  jz(p,n,vec3(0.,.505,0.),d*(1.-smoothstep(.40,.60,y))); jz(p,n,vec3(0.,.915,0.),q.x*w);
  jx(p,n,vec3(0.,.915,0.),(mix(yl,-yr,k))*w);}
 void pose(inout vec3 p,inout vec3 n){
  float b=aB.x; vec4 a0=pz(0),a1=pz(1),a2=pz(2),a3=pz(3),a4=pz(4),a5=pz(5),a6=pz(6),a7=pz(7),a8=pz(8),a9=pz(9),a10=pz(10);
  if(aB.z>24.5&&aB.z<25.5&&a9.z<.5){p=vec3(0.,-9.,0.);return;}
  vec3 T=a0.xyz,H=vec3(a0.w,a1.x,a5.w),AL=a1.yzw,AR=a2.xyz,RO=a4.xyz,WL=a5.xyz,WR=a6.xyz; vec2 LL=a3.xy,LR=a3.zw; float gl=a2.w,gr=a4.w,sit=a6.w,bi=a7.w;
  if(bi>.001&&aB.z>17.5&&aB.z<21.5){float z0=aB.z<18.5?.098:aB.z<19.5?.070:aB.z<20.5?.106:.127,z1=aB.z<19.5?.224:.232; float k=mix(z0,z1,bi)+.006*sin(p.x*150.+p.y*110.); if(p.z<k){p.z=k;n=vec3(0.,0.,-1.);}}
  if(b>3.5&&b<4.5||b>5.5&&b<6.5){float sd=b<4.5?-1.:1.,R=b<4.5?gl:gr,ez=.238-eZ; vec3 w=b<4.5?WL:WR; bool es=aB.z>5.5&&aB.z<25.5||aB.z>27.5; float y0=p.y;
   if(aB.z>25.5&&aB.z<27.5){ bool duz=sd>0.&&a9.w>.5&&(a9.w<1.5?(aB.z>26.5&&p.x>.024):(a9.w<2.5&&aB.z<26.5));
    if(!duz){ if(aB.z>26.5){float a=min((.850-p.y)/R,2.7),o=p.z*sd-ez; if(a>0.){p.y=.850-(R+o)*sin(a);p.z=sd*(ez-R+(R+o)*cos(a));n.yz=rt(n.yz,sd*a);}}
     else{float a=mix(1.30,.10,smoothstep(.05,.16,R));if(R>.12&&R<.13)a=.35;jx(p,n,vec3(0.,.888,sd*(ez-.002)),sd*a);if(R<.1){p.y+=min(R-.042,.008);p.x-=.018;}} } }
   jz(p,n,vec3(.004,.905,0.),w.z*(es?1.:1.-smoothstep(.900,.945,y0)));jy(p,n,vec3(.004,0.,sd*(.24-eZ)),sd*w.y*(es?1.:1.-smoothstep(.92,1.13,y0)));}
  if(b>2.5&&b<6.5){float sd=b<4.5?-1.:1.; vec3 q=sd<0.?AL:AR; float up=mod(b-3.,2.)>.5&&aB.z>5.5?1.:dirsek(p.y);
   if(up>0.){jz(p,n,vec3(0.,1.155,sd*.232),q.z*up);jy(p,n,vec3(0.,1.155,sd*.232),sd*up*((sd<0.?WL.x:WR.x)+1.15*a7.x));}
   jx(p,n,vec3(0.,1.41,sd*.175),-sd*q.y);jz(p,n,vec3(0.,1.41,sd*.175),q.x);}
  if(b>1.5&&b<2.5){p=(p-vec3(0.,1.49,0.))*1.07+vec3(0.,1.49,0.);jx(p,n,vec3(0.,1.52,0.),H.z);jy(p,n,vec3(0.,1.5,0.),H.y);jz(p,n,vec3(0.,1.52,0.),H.x);}
  bool et=aB.z>7.5&&aB.z<8.5||aB.z>23.5&&aB.z<24.5; float y1=p.y; if(b<1.5&&aB.z<.5&&y1<1.)bacak(p,n,p.z<0.?-1.:1.,LL,LR,a8.z,a8.w,a10.xy); if(et&&y1<1.)etek(p,n,LL,LR,a8.z,a8.w);
  if(b<6.5){float t=b<1.5&&aB.z<27.5?bel(y1):1.; if(t>0.){jx(p,n,vec3(0.,1.,0.),T.z*t);jy(p,n,vec3(0.),T.y*t);jz(p,n,vec3(0.,.98,0.),T.x*t);}}
  if(b>6.5){float sd=b<8.5?-1.:1.; vec2 q=sd<0.?LL:LR; if(p.y<.16)jz(p,n,vec3(-.006,.085,sd*.10),(sd<0.?a8.x:a8.y)*(1.-smoothstep(.075,.150,p.y)));
   bacak(p,n,sd,LL,LR,a8.z,a8.w,a10.xy);p.z-=RO.y*a7.z*clamp((.9-p.y)/.9,0.,1.);}
  if(abs(a9.x)+abs(a10.z)>.0001){p.y-=.915;p.yz=rt(p.yz,a10.z);n.yz=rt(n.yz,a10.z);p.xy=rt(p.xy,a9.x);n.xy=rt(n.xy,a9.x);p.y+=.915;}
  p.x+=a9.y; jy(p,n,vec3(0.),RO.z); p.x+=a10.w; p.y+=RO.x; p.z+=RO.y;
 }`;
function mal(){return patch(new THREE.MeshStandardMaterial({roughness:.85}),{key:'hero',uniforms:{tBaski:{value:baski()},...PU},
  v:[['#include <common>','#include <common>\nattribute vec4 aK; attribute vec4 aD; varying vec4 vK; flat varying vec4 vD;\n'+ORTAK()],['#include <beginnormal_vertex>',BODY.replace('PN','normal')+'\nvec3 objectNormal=pN; vP=position; vS=aS; vS.y=fract(aS.y); vCol=aC; vD=aD; vK=aK; vM=aB.y+aB.x*64.;'],['#include <begin_vertex>','vec3 transformed=pP;']],
  f:[['#include <common>','#include <common>\nvarying vec3 vP; varying vec4 vS,vK; flat varying vec4 vCol,vD; flat varying float vM; uniform sampler2D tNoise,tBaski; uniform float uBeat,uLit; float gRo,gMe,gH; float baskiAl(vec2 q,float k,float en){vec2 a=dFdx(vP.zy)/en,b=dFdy(vP.zy)/en;return textureGrad(tBaski,vec2((q.x+k)/9.,q.y),vec2(a.x/9.,a.y),vec2(b.x/9.,b.y)).a;} '+unpack],
   ['#include <map_fragment>',`float bone=floor(vM/64.+.001),mt=vM-bone*64.; vec3 c=vK.rgb; gRo=.86; gMe=0.; gH=0.; float cn=fract(vS.w+.001);
    float w=texture2D(tNoise,vP.xy*3.1+vP.z*2.3).r,w2=texture2D(tNoise,vP.zy*vec2(6.,2.2)).g;
    if(mt<19.5){${YEMEK} else if(mt<5.5){c=vec3(.012);gRo=.25;} else {c=vec3(.78,.77,.73);if(abs(vP.x-.008)<.022)c=vec3(.02,.20,.12);gRo=.5;}}
    else if(mt<20.5){gRo=.52; c*=.95+.10*w; float nz=texture2D(tNoise,vP.xy*23.+vP.z*17.).b;
     if(bone>1.5&&bone<2.5){ float az=abs(vP.z); vec3 hair=up3(vD.x),lip=up3(vCol.y); int ms=int(vCol.w+.5); float ka=float(ms&3),kd=float(ms>>2&1); float on=step(.03,vP.x);
      c=mix(c,c*vec3(1.10,.80,.76),on*.55*(exp(-dot(vec2(az-.044,vP.y-1.628),vec2(az-.044,vP.y-1.628))/.00026)+.8*exp(-(vP.z*vP.z+pow(vP.y-1.619,2.))/.00012)));
      vec2 e=vec2((az-.0325)/.0152,(vP.y-1.6600)/.0088); float e2=1.-e.x*e.x, ust=e2*mix(.90,1.05,kd)+.10*e.x,al=-e2*.62; float px=max(fwidth(e.y),.05);
      float ic=smoothstep(-px,px,ust-e.y)*smoothstep(-px,px,e.y-al)*step(0.,e2)*on;
      vec2 ir=vec2(az-.0322,vP.y-1.6603); float r=length(ir); vec3 gz=mix(vec3(.86,.84,.82),up3(vCol.x)*(1.25-.7*smoothstep(.0028,.0063,r)),1.-smoothstep(.0058,.0067,r)); gz=mix(gz,vec3(.006),1.-smoothstep(.0021,.0028,r)); gz=mix(gz,vec3(.95),1.-smoothstep(.0008,.0014,length(vec2(vP.z+.002-sign(vP.z)*.0322,vP.y-1.6628)))); gz*=mix(.62,1.,smoothstep(0.,.45,ust-e.y));
      float kap=exp(-pow((e.y-ust-.05)/mix(.13,.20,kd),2.))*smoothstep(-.15,.12,e2+kd*.10)*on; float kiv=exp(-pow((e.y-ust-.62)/.11,2.))*smoothstep(0.,.3,e2)*on;
      c*=1.-.30*kiv; c=mix(c,gz,ic); gRo=mix(gRo,.12,ic); c=mix(c,vec3(.014,.009,.008),kap*mix(.75,.95,kd));
      float bx=az-.0325,by=1.6850+.0035*smoothstep(-.02,.006,bx)-.0075*smoothstep(.004,.024,bx)+.0012*kd,bk=mix(.0016,.0040,ka*.5)*mix(1.12,.80,kd)*(1.-.62*smoothstep(-.004,.022,bx));
      float brow=(1.-smoothstep(bk*.55,bk*1.35,abs(vP.y-by)+(nz-.5)*.0016))*smoothstep(-.0215,-.0165,bx)*(1.-smoothstep(.017,.023,bx))*on; c=mix(c,hair*.55,brow*.90);
      float lx=clamp(az/.0215,0.,1.),yu=1.5895+(.0072*(1.-lx*lx)-.0016*exp(-az*az/.000018)),yd=1.5890-.0092*(1.-lx*lx*lx); float du=smoothstep(-.0010,.0008,yu-vP.y)*smoothstep(-.0010,.0008,vP.y-yd)*(1.-smoothstep(.0195,.0220,az))*on;
      float boya=step(.5,vCol.y); c=mix(c,mix(c*mix(vec3(.86,.56,.54),vec3(.88,.50,.50),kd),lip,boya),du*mix(.75,.92,boya)); gRo=mix(gRo,mix(.45,.28,boya),du); c*=1.-.72*(1.-smoothstep(.0006,.0017,abs(vP.y-1.5893-az*.03)))*(1.-smoothstep(.0205,.0235,az))*on;
      c*=1.-.62*on*exp(-(pow((az-.0072)/.0034,2.)+pow((vP.y-1.6088)/.0022,2.)));
      if((ms>>3&1)==1){float f=smoothstep(.70,.80,texture2D(tNoise,vP.zy*31.).b)*on*exp(-pow((vP.y-1.634)/.014,2.))*(1.-smoothstep(.045,.062,az)); c=mix(c,c*vec3(.62,.44,.34),f*.75);}
      float kil=texture2D(tNoise,vec2(vP.z*38.+vP.x*21.,vP.y*13.)).b,m=smoothstep(.30,.62,vK.w+(kil-.5)*.42)*mix(.60,1.,smoothstep(.55,.75,vK.w))*(1.-du); c=mix(c,hair*(.55+.8*kil),m*.93); gRo=mix(gRo,.75,m); gH+=m*kil*.0008; }
     else if(bone>7.5&&vP.y<.06) c*=.93; }
    else if(mt<21.5){ float p=floor(vK.w+.5); vec3 ko=c; float ac1=dot(c,vec3(.33)); vec3 dc=vD.y>.5?up3(vD.y):(ac1>.22?vec3(.012,.013,.016):vec3(.78,.77,.73));
      if(p>.5&&p<1.5)c=mix(c,dc,smoothstep(.47,.53,abs(fract(vP.y*13.)-.5)*2.));
      else if(p>4.5&&p<5.5){vec2 q=vec2(bone>.5&&bone<1.5?vP.z:vP.x,vP.y)*17.;vec2 a=smoothstep(.44,.50,abs(fract(q)-.5)*2.),b=1.-smoothstep(.05,.09,abs(fract(q+.25)-.5));c=mix(c,dc,(a.x+a.y)*.34);c=mix(c,c*.45,max(b.x,b.y)*.6);}
      else if(p>5.5&&p<6.5){float s=smoothstep(1.2375,1.2395,vP.y);c=mix(c,dc,s);float l=(1.-smoothstep(.006,.0075,abs(vP.y-1.222)));c=mix(c,dc,l);}
      else if(p>11.5&&p<12.5)c=dc;
      else if(p>12.5&&p<13.5){if(bone>.5&&bone<1.5){c=mix(c,dc,smoothstep(.149,.151,abs(vP.z))*step(vP.y,1.36)*.9);bool ar=vP.x<-.02;if(ar||vP.x>.02){vec2 q=ar?vec2(.5+vP.z/.230,(vP.y-1.130)/.230):vec2(.5-(vP.z-.062)/.070,(vP.y-1.300)/.070);if(q.x>.02&&q.x<.98&&q.y>.02&&q.y<.98)c=mix(c,dc,baskiAl(q,5.,ar?.230:.070)*.94);}}}
      else if(p>13.5){vec2 q=p<14.5?vec2(.5-vP.z/.29,(vP.y-1.245)/.225):vec2(.5+vP.x/.115,(vP.y-(vP.y>1.1?1.21:.925))/(vP.y>1.1?.13:.075)); // sarmaşık: yakada, üst kolda ve bilekte
        if((p>14.5?abs(vP.z)>.20:bone<1.5&&vP.x>0.)&&q.x>.01&&q.x<.99&&q.y>.01&&q.y<.99)c=mix(c,dc,baskiAl(q,8.,p<14.5?.29:.115)*.92);}
      else if(p>1.5&&bone>.5&&bone<1.5&&vP.x>.02){float k=p<4.5?p-2.:p-4.;vec2 q=vec2(.5-vP.z/.200,(vP.y-1.190)/.200);if(q.x>.02&&q.x<.98&&q.y>.02&&q.y<.98){float m=baskiAl(q,k,.200);c=mix(c,dc,m*.94);}}
      c*=.90+.12*smoothstep(.2,.7,w)+.04*(w2-.5); gH=w*.0016; gRo=.90; }
    else if(mt<22.5){ if(vK.w<.5){float tw=texture2D(tNoise,vec2(vP.y*60.+vP.x*60.,vP.y*8.+vP.z*70.)).b; float sol=bone>6.5?exp(-pow((vP.y-.66)/.15,2.))*smoothstep(-.02,.07,vP.x)+.6*exp(-pow((vP.y-.44)/.06,2.))*smoothstep(0.,.05,vP.x):0.; c*=.80+.34*w+.22*(tw-.5); c=mix(c,c*1.55+.02,sol*.55); if(bone>6.5){float se=abs(vP.x+.002);float ds=1.-smoothstep(.0008,.0022,abs(se-.004));c=mix(c,vec3(.42,.24,.08),ds*.45*step(.1,abs(vP.z)));c*=1.-.35*(1.-smoothstep(0.,.0015,se));}}
      else {c*=.84+.26*w; if(vK.w>1.5&&bone>6.5){float l=min(abs(vP.x-.012),abs(vP.x+.012));c=mix(c,vec3(.74,.73,.70),(1.-smoothstep(.0035,.0050,l))*step(.12,abs(vP.z)));}} gH=w*.0035+w2*.0008; }
    else if(mt<23.5){ float an=atan(vP.z,vP.x+.01)/6.28318; float s1=textureLod(tNoise,vec2(an*9.,vP.y*.8+.3),0.).g,s2=textureLod(tNoise,vec2(an*23.,vP.y*1.7),0.).b; float st=s1*.6+s2*.4; c*=.42+1.05*st; gH=s1*.0016; gRo=.58; }
    else if(mt<24.5){gRo=vK.w;c*=.90+.16*w;gH=w2*.0006*vK.w;}
    else if(mt<25.5){gMe=1.;gRo=max(.18,vK.w);}
    else if(mt<26.5){gRo=.05;}
    else {float a=atan(vP.z-(bone>2.5?sign(vP.z)*(bone>6.5?.1:.235):0.),vP.x)*(bone>.5&&bone<2.5?34.:14.);float r=.5+.5*sin(a);c*=.78+.26*r+.10*(w-.5);gH=r*.0022;gRo=.92;}
    diffuseColor.rgb=c;`],
   ['#include <roughnessmap_fragment>','float roughnessFactor=gRo;'],['#include <metalnessmap_fragment>','float metalnessFactor=gMe;'],
   ['#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition),R1=cross(Y,normal),R2=cross(normal,X);float de=dot(X,R1);vec3 gr=sign(de)*(dFdx(gH)*R1+dFdy(gH)*R2);normal=normalize(abs(de)*normal-gr*(1.-smoothstep(4.,14.,length(vViewPosition))));}`],
   ['#include <emissivemap_fragment>','if(vS.w>1.5) totalEmissiveRadiance+=diffuseColor.rgb*mix(.10,.62,uLit); else if(vS.w>.5){float bb=floor(uBeat/4.); vec3 lc=clamp(abs(fract(bb*.13+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); totalEmissiveRadiance+=diffuseColor.rgb*mix(lc,vec3(1.),.25)*(.4+1.4*exp(-fract(uBeat)*3.))*mix(.05,.55,uLit);}']]})}
/** çizilen oyuncular: her görünüm bir örgü, aynı görünümdekiler (aynadaki kopya) onu paylaşır */
export class Oyuncular{
  constructor(scene){this.s=scene;this.M=new Map();this.mat=mal();this.dm=depth(ORTAK(),PU,'heroD');this.al(yaz(HAZIR[0]));this.say=0}
  al(k,esya){const ad=esya?k+esya.name:k;let b=this.M.get(ad);if(b)return b;const L=oku(k)||HAZIR[0],cap=6,g=heroGeo(L,esya),A=()=>new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4),s=A(),c=A(),d=A();g.setAttribute('aS',s);g.setAttribute('aC',c);g.setAttribute('aD',d);
    const me=new THREE.InstancedMesh(g,this.mat,cap);me.frustumCulled=false;me.castShadow=me.receiveShadow=true;me.customDepthMaterial=this.dm;me.userData.dyn=1;me.count=0;me.visible=false;this.s.add(me);
    const renk=[GOZ[L.goz][1],DUDAK[L.dudak][1],0,L.kas+(L.cins?0:4)+L.cil*8],ek=[SAC[L.sacR][1],BASKI[L.desenR][1],0,0];b={me,s,c,cap,d,renk,ek,n:0,t:0};this.M.set(ad,b);return b}
  /** her karede: görünen oyuncuların duruşunu ilerlet */
  canlandir(L,dt){let n=0;for(const p of L){if(!p.dyn)break;if(!p.look||p.room&&!p.room.on)continue;if(p.hide&&!p.kop){p.S=null;continue}if(p.kop){if(p.hide)continue;ayna(p,p.kop)}else oynat(p,dt,U.uBeat.value);poz.set(p.X,p.sira*N);n++}if(n)tPoz.needsUpdate=true}
  bas(){for(const b of this.M.values())b.n=0;this.say++}
  /** kişiyi ekle; sığmazsa false */
  koy(crowd,p){const b=this.al(p.look,p.esya);if(b.n>=b.cap)return false;const i=b.n++;b.t=this.say;crowd.put(b,i,p);b.s.array[i*4]=p.sira;b.c.array.set(b.renk,i*4);b.d.array.set(b.ek,i*4);return true}
  bitir(){for(const[k,b]of this.M){b.me.count=b.n;b.me.visible=b.n>0;if(b.n)b.me.instanceMatrix.needsUpdate=b.s.needsUpdate=b.c.needsUpdate=b.d.needsUpdate=true;else if(this.M.size>8&&this.say-b.t>4){this.s.remove(b.me);b.me.geometry.dispose();b.me.dispose();this.M.delete(k)}}}
}
