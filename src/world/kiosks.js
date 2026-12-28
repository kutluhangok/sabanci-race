// Küçük yapılar: Susimit büfesi baştan burada çizilir. SuCool ve Coffy büfesinin gövdesi Blender'dan gelir (blender/sucool.blend, blender/coffy.blend); burada çevreleri ve ölçüleri var
import {lerp} from '../core.js';
import {taper} from './landmarks.js';
const ST=0,BR=1,PL=2,RF=3,FL=4;
/** SuCool'un yerel çerçevesi (ölçüler: docs/raporlar/91-sucool.md): u doğuya, v kuzeye; F zemin kat döşemesinin kotu */
export const COOL={x:-284.95,y:342.04,a:.28676,F:5,teras:4.34};
const at=(F,u,v)=>{const c=Math.cos(F.a),s=Math.sin(F.a);return[F.x+u*c-v*s,F.y+u*s+v*c]};
export const coolAt=(u,v)=>at(COOL,u,v);
/** SuCool'un çevresi. Gövdesi blender/sucool.blend'den gelir; burada basılan yüzeyler (basamak, rampa, sahanlık, ahşap teras), tabelalar ve arkadaki metal depo var */
export function sucoolCevre({W,ground,signs,col}){const Q=COOL,{F}=Q,c=Math.cos(Q.a),s=Math.sin(Q.a),n=(u,v)=>[u*c-v*s,u*s+v*c];
  /** ayak basılan dikdörtgen: h sabit kot ya da u'ya göre eğim */
  const bas=(u0,u1,v0,v1,h)=>{const P=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(q=>coolAt(...q)),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),yer=(x,y)=>[(x-Q.x)*c+(y-Q.y)*s,-(x-Q.x)*s+(y-Q.y)*c];
    ground.basamak.push({b:[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)],in:(x,y)=>{const[u,v]=yer(x,y);return u>=u0&&u<=u1&&v>=v0&&v<=v1},y:typeof h==='function'?(x,y)=>h(yer(x,y)[0]):()=>h})};
  const kenar=(u0,v0,u1,v1,o)=>{const a=coolAt(u0,v0),b=coolAt(u1,v1);col.seg(a[0],-a[1],b[0],-b[1],o)},alcak={y0:F-2,y1:F-.35}/* araç sahanlığa girmesin, yaya basamaktan çıksın */;
  // batı girişi: sahanlık, dört basamak, yanında rampa
  bas(-.2,2.4,8.95,14.7,F);for(let i=0;i<4;i++)bas(-.54-.34*i,-.2-.34*i,8.95,13.2,F-.15*(i+1));const r0=ground.h(...(p=>[p[0],-p[1]])(coolAt(-6.6,14)))+.05;bas(-6.6,-.2,13.2,14.7,u=>r0+(F-r0)*(u+6.6)/6.4);
  kenar(-.2,8.95,-.2,14.7,alcak);kenar(-2.6,13.2,-.2,13.2,{y0:F-2,y1:F-.7});
  // kuzey kapılarının sahanlıkları; doğudakinin yanında rampa
  for(const[a,b,k]of[[15.36,19.26,1],[3.3,7,2]]){bas(a,b,26.9,28.45,F);for(let i=1;i<=k;i++)bas(a-.4*i,a-.4*i+.4,26.9,28.45,F-.14*i)}{const z=ground.h(...(p=>[p[0],-p[1]])(coolAt(23.6,27.7)))+.05;bas(19.26,23.6,26.9,28.45,u=>F+(z-F)*(u-19.26)/4.34)}
  // ahşap teras
  bas(-3.5,14.5,-18,-4.6,Q.teras);bas(-1.2,2.3,-4.6,4.3,Q.teras);for(const[u0,u1,v0,v1]of[[-3.5,14.5,-18,-4.6],[-1.2,2.3,-4.6,4.3],[-11,-1.5,8.95,12.9]])ground.bare([coolAt(u0,v0),coolAt(u1,v0),coolAt(u1,v1),coolAt(u0,v1)]);
  const yazi=(t,u,v,z,nu,nv,w,h,o)=>{const p=coolAt(u,v),m=n(nu,nv);signs.add(t,[p[0]+m[0]*.06,F+z,p[1]+m[1]*.06],m,w,h,o)};
  yazi('SUCool',14.12,1.93,5.3,0,-1,1.12,.36,{fg:'#ffffff',ls:.02,em:.5});yazi('SUCool',26.12,12.6,3.75,1,0,4.4,.9,{fg:'#e4572e',ls:.02});yazi('KULUÇKA MERKEZİ',26.12,12.6,2.95,1,0,6.2,.55,{fg:'#2b2f33'});
  // arkadaki uzun metal depo ve küçük kiremit çatılı yapı
  {const A=[-265.4,383.6],B=[-253.6,365.4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),x=(A[0]+B[0])/2,y=(A[1]+B[1])/2,g=ground.h(x,-y);W.box(x,g+1.15,-y,l,2.9,3.8,a,[.60,.62,.63,FL]);W.box(x,g+2.66,-y,l+.4,.12,4.2,a,[.45,.47,.48,FL]);const nx=-Math.sin(a),ny=Math.cos(a);for(let i=0;i<9;i++){const t=(i-4)*2.5,px=x+Math.cos(a)*t,py=y+Math.sin(a)*t;for(const s of[-1,1])W.box(px+nx*1.92*s,g+1.2,-(py+ny*1.92*s),.08,2.7,.05,a,[.48,.50,.51,FL]);if(i%3===1)W.box(px-nx*1.93,g+1.05,-(py-ny*1.93),2,2.3,.05,a,[.30,.36,.42,FL])}for(const s of[-1,1])col.seg(A[0]+nx*1.9*s,-(A[1]+ny*1.9*s),B[0]+nx*1.9*s,-(B[1]+ny*1.9*s));col.seg(A[0]+nx*1.9,-(A[1]+ny*1.9),A[0]-nx*1.9,-(A[1]-ny*1.9));col.seg(B[0]+nx*1.9,-(B[1]+ny*1.9),B[0]-nx*1.9,-(B[1]-ny*1.9))}}

/** Susimit: kırmızı-krem büfe; batıya ve güneye açılan servis pencereleri */

/** Susimit: tek pencereli küçük büfe; cephe orta noktası M, dışa bakan yön n */
export const SIMIT={M:[80.6,26.7],n:[-.945,-.328],at(t,o){const{M,n}=this;return[M[0]-n[1]*t+n[0]*o,M[1]+n[0]*t+n[1]*o]}};SIMIT.o=[[-2.7,0],[2.7,0],[2.7,-3],[-2.7,-3]].map(q=>SIMIT.at(...q));
export function susimit(c){const{P,W,wall,flat,ground,signs}=c,y0=ground.surface(77.5,-26.5,0,{}).y,H=2.95,top=y0+H,CR=[.95,.90,.78],RD=[.70,.05,.04],WO=[.45,.28,.15];
  const mn=Math.min(...P.map(p=>ground.h(p[0],-p[1])));
  P.forEach((a,i)=>{const b=P[(i+1)%P.length];wall(a,b,w=>{const L=w.len,front=w.n[0]<-.8,h0=y0+1.02,h1=y0+2.25;w.rect(0,L,mn-1,h0,0,PL,RD);w.rect(0,L,h1,top,0,PL,CR);
    if(!front){w.rect(0,L,h0,h1,0,PL,CR);return}
    const n=L>6?3:1,bw=L/n;for(let k=0;k<n;k++){const s=k*bw,p=s+(n>1?.5:.35),q=s+bw-(n>1?.5:.35);w.rect(s,p,h0,h1,0,PL,CR);w.rect(q,s+bw,h0,h1,0,PL,CR);w.rect(p,q,h0,h1,-1.2,PL,[.80,.62,.36]);w.ledge(p,q,h1,-1.2,0,false,PL,CR);w.ledge(p,q,h0,-1.2,.42,true,FL,WO);w.rect(p,q,h0-.09,h0,.42,FL,WO);w.side(p,h0,h1,-1.2,0,true,PL,CR);w.side(q,h0,h1,-1.2,0,false,PL,CR);
      // simit rafları: iki sıra susamlı halka
      for(const h of[h0+.36,h0+.72]){w.ledge(p+.1,q-.1,h,-1.18,-.80,true,FL,WO);w.rect(p+.1,q-.1,h-.04,h,-.80,FL,WO)}
      const A=Math.atan2(w.u[1],w.u[0]),ring=(t,h,o)=>{for(let j=0;j<8;j++){const f=j/8*6.2832,m=w.Q(t+Math.cos(f)*.075,h+Math.sin(f)*.075,o);W.box(m[0],m[1],m[2],.066,.05,.05,A,[j%2?.62:.54,j%2?.34:.28,.10,PL])}};
      for(const h of[h0+.13,h0+.49,h0+.85])for(let t=p+.28;t<q-.2;t+=.23)ring(t,h,h<h0+.2?-.55:-.92);
      // çizgili tente
      const m=Math.max(4,Math.round((q-p+.5)/.36));for(let j=0;j<m;j++){const t0=lerp(p-.25,q+.25,j/m),t1=lerp(p-.25,q+.25,(j+1)/m),C=j%2?[.94,.92,.86,FL]:[.72,.05,.04,FL],N=[w.n[0]*.42,.9,-w.n[1]*.42],uv=[[0,0],[1,0],[1,1],[0,1]];W.quad(w.Q(t0,y0+2.12,1.15),w.Q(t1,y0+2.12,1.15),w.Q(t1,y0+2.55,.02),w.Q(t0,y0+2.55,.02),N,uv,C);W.quad(w.Q(t1,y0+2.10,1.15),w.Q(t0,y0+2.10,1.15),w.Q(t0,y0+2.53,.02),w.Q(t1,y0+2.53,.02),N.map(k=>-k),uv,C);W.quad(w.Q(t0,y0+1.94,1.15),w.Q(t1,y0+1.94,1.15),w.Q(t1,y0+2.12,1.15),w.Q(t0,y0+2.12,1.15),[w.n[0],0,-w.n[1]],uv,C)}}
    const f=w.Q(L/2,y0+3.30,.42);signs.add('SUSİMİT',[f[0],f[1],-f[2]],w.n,3.4,.62,{fg:'#ffe08a'});{const g=w.Q(L/2,y0+2.72,.06);signs.add('',[g[0],g[1],-g[2]],w.n,4.4,.24,{bg:'#f2e6c8',lines:[['simit · poğaça · açma · çay · ayran',1,'#5a2a12']],em:.1})}})});
  // düz çatı ve kırmızı alınlık
  for(let i=0;i<P.length;i++)wall(P[i],P[(i+1)%P.length],w=>w.band(-.3,w.len+.3,top-.08,top+.82,.36,FL,RD));flat(P,[],top+.7,[.55,.53,.50])}

/** Coffy: kütüphanenin revakının altında, ikinci gözde duran konteyner büfe. t duvar boyunca (karşıdan bakınca soldan sağa), v duvardan dışarı; gövde t -0,15..4,05, v 0..2,1.
 *  Aynı taban tools/build-map.py içinde, aynı ölçüler blender/coffy.blend içinde: biri değişirse üçü birlikte değişir */
export const COFFY={A:[-92.32,-128.17],n:[.6633,.7483],a:Math.atan2(.7483,.6633),at(t,v){const{A,n}=this;return[A[0]-n[1]*t+n[0]*v,A[1]+n[0]*t+n[1]*v]}};COFFY.o=[[-.15,2.1],[4.05,2.1],[4.05,0],[-.15,0]].map(q=>COFFY.at(...q));
