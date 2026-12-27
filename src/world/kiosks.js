// Sonradan baştan çizilen küçük yapılar: SUCool ve Susimit büfesi. Coffy büfesinin gövdesi Blender'dan gelir (blender/coffy.blend), burada yalnız ölçüleri var
import {lerp} from '../core.js';
import {taper} from './landmarks.js';
const ST=0,BR=1,PL=2,RF=3,FL=4;
/** SUCool ana kütlesinin güneydoğu kenarı (yerel çerçeve): u batı→doğu, v kuzeye */
export const COOL={x:-284.95,y:342.04,a:.2867,w:23.8,d:25.6};
const at=(F,u,v)=>{const c=Math.cos(F.a),s=Math.sin(F.a);return[F.x+u*c-v*s,F.y+u*s+v*c]};
export const coolAt=(u,v)=>at(COOL,u,v);
/** SUCool: beyaz, düz çatılı alçak kütle; çatıda güneş panelleri, güneyde çizgili ahşap sundurma */
export function sucool(c){const{W,G,wall,flat,ground,signs,col,solar}=c,F=COOL,P=[at(F,0,0),at(F,F.w,0),at(F,F.w,F.d),at(F,0,F.d)],gy=(p)=>ground.h(p[0],-p[1]),mn=Math.min(...P.map(gy)),y0=gy(at(F,F.w/2,-3)),H=4.7,top=y0+H,WH=[.93,.93,.91],DK=[.10,.105,.11];
  P.forEach((a,i)=>wall(a,P[(i+1)%4],w=>{const b=mn-1,g=y0,L=w.len;
    if(i===0){ // güney: boydan boya cam, ince koyu doğramalar
      w.rect(0,L,b,g+.12,0,PL,DK);w.rect(0,.9,g+.12,top,0,PL,WH);w.rect(L-.9,L,g+.12,top,0,PL,WH);w.rect(.9,L-.9,g+3.2,top,0,PL,WH);w.glass(.9,L-.9,g+.12,g+3.2,-.12,1.45);w.ledge(.9,L-.9,g+3.2,-.12,0,false,FL,DK);
      for(const t of[8.2,14.4]){w.rect(t,t+2.1,g+.05,g+2.5,.03,FL,DK);w.glass(t+.12,t+.99,g+.2,g+2.4,.05,1.2);w.glass(t+1.11,t+1.98,g+.2,g+2.4,.05,1.2)}}
    else{w.rect(0,L,b,g+.35,.02,PL,[.55,.55,.54]);const n=Math.round(L/4.2),bw=L/n,h0=g+1.05,h1=g+2.75;w.rect(0,L,g+.35,h0,0,PL,WH);w.rect(0,L,h1,top,0,PL,WH);for(let k=0;k<n;k++){const t0=k*bw,t1=t0+bw,a=t0+.55,d=t1-.55;w.rect(t0,a,h0,h1,0,PL,WH);w.rect(d,t1,h0,h1,0,PL,WH);w.glass(a,d,h0,h1,-.14,1.05);w.ledge(a,d,h0,-.14,.05,true,FL,DK);w.ledge(a,d,h1,-.14,0,false,PL,WH);w.side(a,h0,h1,-.14,0,true,PL,WH);w.side(d,h0,h1,-.14,0,false,PL,WH)}}
    w.band(-.08,L+.08,top-.1,top+.32,.10,FL,[.86,.86,.84])}));
  flat(P,[],top+.05,[.88,.88,.86]);
  // çatı: 2x2 güneş paneli grubu, klima üniteleri
  const box=(u,h,v,su,sh,sv,cl,r=0)=>{const p=at(F,u,v);W.box(p[0],h,-p[1],su,sh,sv,F.a+r,cl)};
  for(const U of[6.4,17.4])for(const V of[7,17.6])for(let k=0;k<4;k++)for(let j=0;j<5;j++){const v=V-3+k*2.0,u=U-3.7+j*1.85,p=(du,dv,h)=>{const q=at(F,u+du,v+dv);return[q[0],top+h,-q[1]]};const n=[Math.sin(F.a)*.34,.94,Math.cos(F.a)*.34];W.quad(p(-.88,-.7,.22),p(.88,-.7,.22),p(.88,.7,.72),p(-.88,.7,.72),n,[[0,0],[1,0],[1,1],[0,1]],[.035,.05,.12,FL]);W.quad(p(.88,-.7,.19),p(-.88,-.7,.19),p(-.88,.7,.69),p(.88,.7,.69),n.map(k=>-k),[[0,0],[1,0],[1,1],[0,1]],[.55,.56,.57,FL])}
  for(const[u,v]of[[12,4],[12,12.5],[11.7,22]]){box(u,top+.62,v,1.3,1.1,1.0,[.75,.76,.77,FL]);box(u,top+1.19,v,.9,.05,.9,[.25,.26,.27,FL])}
  // çizgili ahşap sundurma
  const D=6.6,hw=y0+3.35;for(let i=0;i<=5;i++){const u=.35+i*(F.w-.7)/5;box(u,(y0+hw)/2-.3,-D+.25,.17,hw-y0+.5,.17,[.16,.16,.17,FL]);const p=at(F,u,-D+.25);col.circle(p[0],-p[1],.2);box(u,hw+.02,-D/2,.12,.22,D,[.16,.16,.17,FL])}for(const v of[-D+.25,-.15])box(F.w/2,hw+.02,v,F.w,.24,.14,[.16,.16,.17,FL]);
  for(let i=0;i<66;i++){const u=.2+i*(F.w-.4)/65,k=.82+.3*((i*37%11)/11);box(u,hw+.18,-D/2-.05,.21,.05,D+.5,i%6===5?[.90,.89,.85,FL]:[.50*k,.33*k,.19*k,FL])}
  // teras kaplaması
  ground.bare([at(F,.4,-13.4),at(F,F.w-.4,-13.4),at(F,F.w-.4,0),at(F,.4,0)]);
  const s0=at(F,F.w/2,0),n=[Math.sin(F.a),-Math.cos(F.a)];signs.add('SUCool',[at(F,5.1,0)[0]+n[0]*.06,y0+4.02,at(F,5.1,0)[1]+n[1]*.06],n,4.6,.95,{fg:'#e4572e',ls:.02});
  {const e=[Math.cos(F.a),Math.sin(F.a)],q=at(F,F.w,4.6);signs.add('SUCool',[q[0]+e[0]*.06,y0+3.7,q[1]+e[1]*.06],e,4.4,.9,{fg:'#e4572e',ls:.02})}
  {const q=at(F,F.w,15);const e=[Math.cos(F.a),Math.sin(F.a)];signs.add('KULUÇKA MERKEZİ',[q[0]+e[0]*.06,y0+3.62,q[1]+e[1]*.06],e,6.2,.55,{fg:'#2b2f33'})}
  // arkadaki uzun metal depo ve küçük kiremit çatılı yapı
  {const A=[-265.4,383.6],B=[-253.6,365.4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),a=Math.atan2(B[1]-A[1],B[0]-A[0]),x=(A[0]+B[0])/2,y=(A[1]+B[1])/2,g=ground.h(x,-y);W.box(x,g+1.15,-y,l,2.9,3.8,a,[.60,.62,.63,FL]);W.box(x,g+2.66,-y,l+.4,.12,4.2,a,[.45,.47,.48,FL]);const nx=-Math.sin(a),ny=Math.cos(a);for(let i=0;i<9;i++){const t=(i-4)*2.5,px=x+Math.cos(a)*t,py=y+Math.sin(a)*t;for(const s of[-1,1])W.box(px+nx*1.92*s,g+1.2,-(py+ny*1.92*s),.08,2.7,.05,a,[.48,.50,.51,FL]);if(i%3===1)W.box(px-nx*1.93,g+1.05,-(py-ny*1.93),2,2.3,.05,a,[.30,.36,.42,FL])}for(const s of[-1,1])col.seg(A[0]+nx*1.9*s,-(A[1]+ny*1.9*s),B[0]+nx*1.9*s,-(B[1]+ny*1.9*s));col.seg(A[0]+nx*1.9,-(A[1]+ny*1.9),A[0]-nx*1.9,-(A[1]-ny*1.9));col.seg(B[0]+nx*1.9,-(B[1]+ny*1.9),B[0]-nx*1.9,-(B[1]-ny*1.9))}
  return y0}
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
