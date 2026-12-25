// Yemek yarışları: kampüsten çıkıp gerçek yollarla McDonald's'a ya da Akademi Gurme'ye gidiş ve dönüş (tek tur)
import {lerp,clamp} from '../core.js';
import {GATEP} from './landmarks.js';
const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function resample(P,st){const R=[P[0]];let l=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=D(a,b);if(d<1e-6)continue;let q=st-l;while(q<=d){R.push([lerp(a[0],b[0],q/d),lerp(a[1],b[1],q/d)]);q+=st}l=d-(q-st)}return R}
/** kapalı eğriyi yumuşat; ikinci adım dışa iter, dar dönüşler büzülmez */
const soften=(P,n,hold)=>{const L=P.length,f=k=>P=P.map((p,i)=>{if(hold?.[i])return p;const a=P[(i+L-1)%L],b=P[(i+1)%L];return[lerp(p[0],(a[0]+b[0])/2,k),lerp(p[1],(a[1]+b[1])/2,k)]});for(let t=0;t<n;t++){f(.6);f(-.62)}return P};
/** otoparkların içindeki çizgi: McDonald's'ın önünden geçiş, Akademi Gurme'nin önünde dönüş */
const VIA={mcd:[[14,-2919.2],[17.6,-2919.6],[21.3,-2922.9],[25.1,-2927.2],[29.7,-2929.4],[35.1,-2928.0],[40.3,-2924.3],[44.7,-2919.8]],
  ak:(()=>{const C=[1937.1,-1228.1],d=[.736,.677],r=[.677,-.736],p=(t,o)=>[C[0]+d[0]*t+r[0]*o,C[1]+d[1]*t+r[1]*o],A=[];for(const[t,o]of[[-30,3.6],[-18,4.6],[-7,6.2]])A.push(p(t,o));for(let i=0;i<=8;i++){const a=i/8*Math.PI;A.push(p(6.6*Math.sin(a),6.6*Math.cos(a)))}for(const[t,o]of[[-7,-6.2],[-18,-4.6],[-30,-3.6]])A.push(p(t,o));return A})()};
/** dar kavşak dönüşleri: aracın dönebileceği yarıçapta çizilir */
const TURN={mcd:[[-60,-2945.6],[-67,-2949.6],[-74.4,-2952.9],[-80.2,-2956.4],[-82.3,-2960.6],[-80.4,-2965.2],[-76,-2968.6],[-70.6,-2968],[-65.4,-2964.4],[-59.5,-2960.2],[-53,-2956]],ak:[[830,-1674.4],[820.5,-1683.6],[814.8,-1690],[811.8,-1695],[807,-1697.2],[802.1,-1695.3],[800.2,-1690.4],[801.3,-1684],[804.4,-1674.6],[808,-1664.6]].reverse()};
/** yolun sağ ve sol kenarına uzaklık (m) */
function edges(G,P,i,max=6.5){const L=P.length,a=P[(i+L-2)%L],b=P[(i+2)%L],l=D(a,b)||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l,go=s=>{let d=0;while(d<max&&G.dA(P[i][0]+nx*s*(d+.25),-(P[i][1]+ny*s*(d+.25)))<-.12)d+=.25;return d};return{r:go(1),l:go(-1),nx,ny}}
/** base: kampüsten kapıya çıkıp dönen hazır rota; yer: varış; dönüş: M.routes ile aynı biçim */
function trip(G,nav,base,id,to,o){const V=VIA[id];const B=base.p,g=[GATEP.x,GATEP.y],c=Math.cos(GATEP.a),s=Math.sin(GATEP.a),near=[];B.forEach((p,i)=>{if(D(p,g)<13)near.push(i)});const cut=near.findIndex((v,i)=>i&&v-near[i-1]>20);if(cut<0)return null;const i0=near[cut-1],i1=near[cut]; // kapıdan çıkış ve giriş
  let a=i0,b=i1;while(a<i1&&D(B[a],g)<26)a++;while(b>i0&&D(B[b],g)<26)b--;const A=B[a],Z=B[b],go=nav.path(A[0],A[1],...V[0]),back=nav.path(...V.at(-1),Z[0],Z[1]);if(!go||!back)return null;
  const out=[...go.slice(1,-1).filter(p=>D(p,V[0])>6),...V,...back.slice(1,-1).filter(p=>D(p,V.at(-1))>6)];let P=resample([...B.slice(0,a+1).map(p=>[p[0],p[1]]),...out,...B.slice(b).map(p=>[p[0],p[1]]),[B[0][0],B[0][1]]],2);if(D(P.at(-1),P[0])<1)P.pop();
  {const Q=TURN[id],nr=(q,f)=>{let b=-1,m=1e9;P.forEach((p,i)=>{if(i<f)return;const d=D(p,q);if(d<m){m=d;b=i}});return b},n0=nr(Q[0],0),n1=nr(Q.at(-1),n0+4);P=resample([...P.slice(0,n0),...Q,...P.slice(n1+1),P[0]],2);if(D(P.at(-1),P[0])<1)P.pop()}
  const inV=p=>[V,TURN[id]].some(V=>V.some((q,i)=>i&&(()=>{const a=V[i-1],l=D(a,q),t=clamp(((p[0]-a[0])*(q[0]-a[0])+(p[1]-a[1])*(q[1]-a[1]))/(l*l),0,1);return D(p,[lerp(a[0],q[0],t),lerp(a[1],q[1],t)])<.6})())),fix=P.map((p,i)=>i*2<a*2-20||(P.length-i)*2<(B.length-b)*2-20),lot=P.map(p=>!!inV(p));
  // köşeleri yuvarla, sonra yolun ortasına oturt
  const keep=P.map(p=>[...p]);P=soften(P,6);for(let k=0;k<14;k++){const S=P.map((_,i)=>{if(fix[i]||lot[i])return 0;const e=edges(G,P,i);return clamp((e.r-e.l)/2,-1.2,1.2)*(e.r+e.l>1?.6:0)});const n=P.length;P=P.map((p,i)=>{if(fix[i])return keep[i];const e=edges(G,P,i,.3);let m=0,w=0;for(let j=-5;j<=5;j++){m+=S[(i+j+n)%n];w++}return[p[0]+e.nx*m/w,p[1]+e.ny*m/w]});P=soften(P,4)}
  P=resample([...P,P[0]],2);if(D(P.at(-1),P[0])<1)P.pop();
  {const L=P.length,K=P.map((p,i)=>{const a=P[(i+L-2)%L],b=P[(i+2)%L];let d=Math.atan2(b[1]-p[1],b[0]-p[0])-Math.atan2(p[1]-a[1],p[0]-a[0]);return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))/4}),H=P.map((_,i)=>{for(let j=-3;j<=3;j++)if(K[(i+j+L)%L]>.075)return 1;return 0}); // dar köşeler dışında dalgaları ütüle
    for(let t=0;t<45;t++)P=P.map((p,i)=>{if(H[i])return p;const a=P[(i+L-1)%L],b=P[(i+1)%L];return[(p[0]*2+a[0]+b[0])/4,(p[1]*2+a[1]+b[1])/4]});P=soften(P,2)}const n=P.length;let W=P.map((_,i)=>{const e=edges(G,P,i,5);return[clamp(e.l,1.7,4.6),clamp(e.r,1.7,4.6)]});W=W.map((_,i)=>[0,1].map(k=>{let m=9;for(let j=-4;j<=4;j++)m=Math.min(m,W[(i+j+n)%n][k]);return m}));
  let len=0,climb=0,hi=-1e9,lo=1e9;const p=P.map((q,i)=>{len+=D(q,P[(i+1)%n]);const y=G.surface(q[0],-q[1],0,{}).y;hi=Math.max(hi,y);lo=Math.min(lo,y);return[q[0],q[1],y,W[i][0],W[i][1]]});climb=Math.round(hi-lo);
  let half=0;for(let i=0;i<n;i++)if(D(P[i],to)<D(P[half],to))half=i;return{...o,len,climb,p,half:half/n,laps:1}}
/** hazır rotalar bu verilerle mi hesaplanmış? */
export const sign=(M,G)=>{const b=M.routes.find(r=>r.n.startsWith('Opet')),S=G.south;return[b?.p.length|0,S?.S.length|0,Math.round((b?.len||0)*100),Math.round((GATEP.x+GATEP.y*7+GATEP.a*31)*1000)]};
/** hazir (m/yemek.z): imza 4, sonra rota başına [nokta, boy mm, tırmanış, dönüş noktası, 5 sütun mm farkı] */
const baked=(M,G,buf)=>{if(!buf||buf.byteLength%4)return null;const a=new Int32Array(buf);if(sign(M,G).some((v,i)=>v!==a[i]))return null;const R=[];for(let k=4;k<a.length;){const n=a[k],q={len:a[k+1]/1000,climb:a[k+2],half:a[k+3]/n,laps:1,p:Array.from({length:n},()=>[0,0,0,0,0])};k+=4;for(let c=0;c<5;c++){let v=0;for(let i=0;i<n;i++)q.p[i][c]=(v+=a[k++])/1000}R.push(q)}return R};
export function foodRoutes(M,G,nav,hazir){const S=G.south?.d,base=M.routes.find(r=>r.n.startsWith('Opet'));if(!S||!base)return[];const H=baked(M,G,hazir);return[['mcd',{n:'Çok AÇIM!',d:'Kampüsten McDonald’s’a gidip menüyü kaptığın gibi geri dön.',eat:'Menü paketlendi',eat2:'Patatesler soğumadan geri dön!',key:'cokacim'}],['ak',{n:'Ziyafet',d:'Akademi Gurme’de sofra kuruldu. Gidiş ve dönüş, tek tur.',eat:'Afiyet olsun',eat2:'Şimdi kampüse dönüş!',key:'ziyafet'}]].map(([id,o],i)=>H?.[i]?{...o,...H[i]}:trip(G,nav,base,id,S.lots.find(l=>l.id===id).c,o)).filter(Boolean)}
