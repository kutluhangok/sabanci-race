// Kampüsün ve çevresinin tanınan yapıları. Konumlar uydu görünümünden ölçüldü, cepheler sokak görünümüne bakılarak modellendi.
import {parcaVar} from './parca.js';
import * as THREE from 'three';import {AMP,ampY,PAD} from './ground.js';
import {canvasTex,lerp,rng,patch,U} from '../core.js';
const ST=0,BR=1,PL=2,RF=3,FL=4;
const RED=[.36,.055,.05],STONE=[.93,.92,.88];
export const WASH={x:0,z:0,y:0,a:0},TOWER={x:-188,y0:-9,y:0,g:0};/** Ana kapı: şeridin ortası, içeri giden yön */
export const GATEP={x:-368.2,y:-222.0,a:.887};export const WASHES=[WASH];
export const PLACES=[ // ad, x, y(kuzey), yarıçap, 1=gizli (haritada görünmez), oda kimliği (yalnız o odadayken bulunur)
 ['Öğrenci Birliği',168.6,-66,24],['Offtown Festival',-72,-26,48],['Büyük Halısaha',12,350,92],['Halısaha otoparkı',-292,376,22],['Starbucks',158,-14,18],['FASSHANE',31,-143,17],['Sokak 18',154,100,17],['SUSAM',-14,-184,26],['Şok Market',84,50,11],['Akbank',89,31,9],['B2 Yurdu',142,121,15],['RadyoSU DJ Stüdyosu',148.6,-70,9],['Coffy',-88.5,-129,9],['FMAN 1099',35.2,79.7,9],['Tosun Terzioğlu Bahçesi',-121,-104,20],['Güvenlik Merkezi',-367,-177,20],['Medline',359,9,20],['Konteyner',-96,-330,19],['Kule',-188,-9,26],['Göl balkonu',-243,322,13],
 ['AmfiBank (AB)',12,153,9,1],['Gizli göl',-24,546,13,1],['Bulldog',-138,311,12,1],['Do you want more?',248,-316,11,1],['FMAN üst kat',18.3,22.7,16,1,'fmanust'],
 ['Ana kapı',-380,-222,32],['Opet',-300,-360,48],['Pizza Bulls',21,-306,24],['Araba yıkama',3,-361,15],['Hangar',5,-345,38],['Muzikus',7.6,-340,8],['Offtown After Party',-354,103,0],['Bilgi Merkezi',-112,-150,52],['Üniversite Merkezi',122,-12,48],['Göl',-205,255,72],['Sabancı Motorsports',-275,387,13],['Jetski iskelesi',-238,344,11],
 ['Halı saha',-328,358,42],['Spor Merkezi',-320,240,62],['Gösteri Merkezi',-286,137,50],['Sabancı Odeon',65,180,48],["McDonald's",12,-2944,34],['Akademi Gurme',1946,-1248,34],['Helikopter pisti',-66,220,26],['SUCool',-282,357,32],['Göbek',-190,87,36],['Çeşmeli meydan',241,27,40],['Yurtlar',300,110,95],
 ['FENS',62,-85,50],['FASS',-22,-105,50],['FMAN',25,55,48],['SUNUM',78,-230,48],['Yemekhane',116,-5,20],['Küçükev',148,-37,11],['Susimit',78,25,11],['Piazza',240,46,13],['Köpüklü',262,21,11],['Subway',17,-299,9],['SU Tekel',-404,1154,16],['Bereket 2',-388,1156,15],['Orman yolu',300,690,170],['Kuzey kapısı',-600,262,48],['Dans stüdyosu',14.5,-354,9],
 ['Circus',-19.7,-4.5,9,1],['SuModa',36,2,8,1],['Yeraltı tüneli',298,0,60,1,'tunel']];

export class Signs{
  constructor(scene){this.s=scene}
  /** p:[x,yükseklik,y] n:[nx,ny] dışa bakan yön, w,h metre */
  add(t,p,n,w,h,{bg=null,fg='#fff',font='800',em=.12,lines=null,pad=.16,ls=0}={}){
    const S=w>14?2048:1024,H=Math.max(64,Math.round(S*h/w)),tx=canvasTex(S,H,(g)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,S,H)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=lines||[[t,1]],T=L.reduce((a,l)=>a+l[1],0);let y=0;for(const[s,f,c]of L){const lh=H*f/T;let z=lh*(1-pad);if(c)g.fillStyle=c;const F=()=>g.font=`${font} ${z}px "Avenir Next","Helvetica Neue",Arial`;F();if(ls)g.letterSpacing=ls*z+'px';const m=g.measureText(s).width;if(m>S*.94){z*=S*.94/m;F();if(ls)g.letterSpacing=ls*z+'px'}g.fillText(s,S/2,y+lh/2+z*.05);y+=lh}});
    const m=new THREE.MeshStandardMaterial({map:tx,roughness:.55,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:em,...(bg?{}:{alphaTest:.45})});if(!bg){m.emissiveIntensity=0;m.alphaToCoverage=true}
    const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);const l=Math.hypot(...n);q.position.set(p[0]+n[0]/l*.03,p[1],-(p[2]+n[1]/l*.03));q.rotation.y=Math.atan2(n[0],-n[1]);q.receiveShadow=true;q.updateMatrix();q.matrixAutoUpdate=false;this.s.add(q);return q}
}
export const face=(P,dx,dy)=>{let b=null,s=-1e9;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ux=c[0]-a[0],uy=c[1]-a[1],l=Math.hypot(ux,uy),n=[uy/l,-ux/l],v=(n[0]*dx+n[1]*dy)*Math.sqrt(l);if(l>2.5&&v>s){s=v;b={a,c,n,l,m:[(a[0]+c[0])/2,(a[1]+c[1])/2]}}}return b};
const edges=(P,f)=>P.forEach((a,i)=>f(a,P[(i+1)%P.length],i));
/** eğimli/konik blok */
export function taper(W,x,y,h0,h1,a,b,A,B,rot,col){const c=Math.cos(rot),s=Math.sin(rot),q=(u,v,h)=>[x+u*c-v*s,h,-(y+u*s+v*c)],p=(X,Y,h)=>[q(-X,-Y,h),q(X,-Y,h),q(X,Y,h),q(-X,Y,h)],L=p(a/2,b/2,h0),T=p(A/2,B/2,h1),uv=[[0,0],[3,0],[3,3],[0,3]];
  for(let i=0;i<4;i++){const j=(i+1)%4,e=[L[j][0]-L[i][0],L[j][1]-L[i][1],L[j][2]-L[i][2]],f=[T[i][0]-L[i][0],T[i][1]-L[i][1],T[i][2]-L[i][2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n);W.quad(L[i],L[j],T[j],T[i],n.map(v=>v/l),uv,col)}
  W.quad(...T,[0,1,0],uv,col);W.quad(L[3],L[2],L[1],L[0],[0,-1,0],uv,col)}
/** düzgün çokgen kesik koni */
export function prism(W,x,y,h0,h1,r0,r1,n,rot,col){const L=Math.hypot(h1-h0,r0-r1)||1;for(let i=0;i<n;i++){const a=rot+i/n*6.2832,b=rot+(i+1)/n*6.2832,m=(a+b)/2,p=(t,r,h)=>[x+Math.cos(t)*r,h,-(y+Math.sin(t)*r)],w=2*r0*Math.sin(Math.PI/n);W.quad(p(a,r0,h0),p(b,r0,h0),p(b,r1,h1),p(a,r1,h1),[Math.cos(m)*(h1-h0)/L,(r0-r1)/L,-Math.sin(m)*(h1-h0)/L],[[i*w,0],[i*w+w,0],[i*w+w,L],[i*w,L]],col)}
  if(r1>.05)W.poly(Array.from({length:n},(_,i)=>{const a=rot+i/n*6.2832;return[x+Math.cos(a)*r1,h1,-(y+Math.sin(a)*r1)]}),[0,1,0],p=>[p[0],p[2]],col)}
/** tonoz çatı */
function vault(W,G,x,y,w,l,rot,h,rise,col,wall){const c=Math.cos(rot),s=Math.sin(rot),q=(u,v,H)=>[x+u*c-v*s,H,-(y+u*s+v*c)],n=12,R=(w*w/4+rise*rise)/(2*rise),hz=u=>Math.sqrt(R*R-u*u)-(R-rise);
  for(let i=0;i<n;i++){const u0=-w/2+w*i/n,u1=-w/2+w*(i+1)/n,um=(u0+u1)/2,nn=[um/R*c,Math.sqrt(1-(um/R)**2),-um/R*s];W.quad(q(u0,-l/2,h+hz(u0)),q(u1,-l/2,h+hz(u1)),q(u1,l/2,h+hz(u1)),q(u0,l/2,h+hz(u0)),nn,[[u0,0],[u1,0],[u1,l],[u0,l]],[...col,FL]);
    for(const[e,d]of[[-l/2,-1],[l/2,1]]){const A=q(u0,e,h-3),B=q(u1,e,h-3),C=q(u1,e,h+hz(u1)),D=q(u0,e,h+hz(u0));W.quad(...(d<0?[A,B,C,D]:[B,A,D,C]),[-s*d,0,-c*d],[[0,0],[1,0],[1,3],[0,3]],[...wall,PL])}}
  for(const d of[-1,1]){const u=d*w/2;const A=q(u,-l/2*d,h-3),B=q(u,l/2*d,h-3),C=q(u,l/2*d,h),D=q(u,-l/2*d,h);W.quad(A,B,C,D,[c*d,0,-s*d],[[0,0],[l,0],[l,3],[0,3]],[...wall,PL]);const k=.06,g=p=>[p[0]+c*d*k,p[1],p[2]-s*d*k];const lo=p=>[p[0],h-2.2,p[2]],hi=p=>[p[0],h-.6,p[2]];G.quad(g(lo(A)),g(lo(B)),g(hi(B)),g(hi(A)),[c*d,0,-s*d],[[0,0],[l,0],[l,1.6],[0,1.6]],[l,1.6,.3,2])}}
const mainDir=P=>{let b=0,a=0;edges(P,(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>b){b=l;a=Math.atan2(q[1]-p[1],q[0]-p[0])}});return a};
function hall(c,{H,sign,vw,vl}){const{P,W,G,wall,flat,mn,mx,cx,cy,signs}=c,y0=mn-1,top=mn+H,A=mainDir(P);
  edges(P,(a,b,k)=>wall(a,b,w=>{w.rect(0,w.len,y0,top,0,PL,[.96,.95,.91]);w.rect(0,w.len,y0,mn+1.1,.05,ST,STONE);if(w.len<4)return;const n=Math.max(1,Math.round(w.len/7.4)),bw=w.len/n;
    for(let i=0;i<=n;i++){const t=i*bw;w.band(Math.max(0,t-.28),Math.min(w.len,t+.28),y0,top-.5,.22,FL,RED)}
    for(const h of[mn+3.3,mn+6.4,top-.9])w.band(0,w.len,h,h+.36,.18,FL,RED);
    for(let i=0;i<n;i++)if((i*3+k)%5<2){w.glass(i*bw+.5,(i+1)*bw-.5,mn+3.9,mn+6.2,.05,1.2)}else if((i+k)%7===3){w.rect(i*bw+bw/2-1.6,i*bw+bw/2+1.6,Math.max(w.gmin,mn-.5),w.gmin+3,.08,FL,[.88,.88,.86])}
    w.band(-.1,w.len+.1,top-.1,top+.5,.12,FL,[.55,.56,.57])}));
  flat(P,[],top+.1,[.34,.35,.36]);vault(W,G,cx,cy,vw,vl,A,top+3.2,2.4,[.86,.87,.87],[.80,.81,.81]);
  const f=face(P,-1,-.25);signs.add(sign,[f.m[0]+f.n[0]*.24,mn+H-2.2,f.m[1]+f.n[1]*.24],f.n,16,1.5,{fg:'#4a0f0d'});return{A,top}}

export const LM={
  sport(c){const{A,top}=hall(c,{H:10,sign:'SPOR MERKEZİ',vw:47,vl:55}),{W,G,mn,P}=c;
    // kuzeybatı köşesindeki genişleyen saçaklı cam giriş kulesi
    let k=P[0];for(const p of P)if(Math.hypot(p[0]+360,p[1]-262)<Math.hypot(k[0]+360,k[1]-262))k=p;const x=k[0]-3,y=k[1]-3.5,h=mn+15;
    const cs=Math.cos(A),sn=Math.sin(A),at=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs];for(const[u,v]of[[-4.2,-4.2],[4.2,-4.2],[-4.2,4.2],[4.2,4.2]]){const q=at(u,v);W.box(q[0],(h+mn-1)/2,-q[1],1.5,h-mn+1,1.5,A,[...STONE,ST])}
    const C=[at(-3.9,-4.1),at(3.9,-4.1),at(3.9,4.1),at(-3.9,4.1)];C.forEach((a,i)=>{const b=C[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];G.quad([a[0],mn,-a[1]],[b[0],mn,-b[1]],[b[0],h,-b[1]],[a[0],h,-a[1]],[n[0],0,-n[1]],[[0,0],[l,0],[l,h-mn],[0,h-mn]],[l,h-mn,.4,1.3])});
    taper(W,x,y,h,h+2.6,9.8,9.8,17,17,A,[.88,.86,.80,PL]);c.col.circle(x,-y,5)},
  show(c){hall(c,{H:11,sign:'GÖSTERİ MERKEZİ',vw:40,vl:44})},
  sunum(c){const{P,b,wall,flat,mn,signs,R}=c,h=mn+10.4;edges(P,(a,q)=>wall(a,q,w=>{
    // kavisli yüz: camın önünde beyaz baklava kafes, üstünde ince geniş saçak
    const yuz=w.len<14&&(a[1]+q[1])/2<-196;if(yuz){w.rect(0,w.len,mn-1.5,mn+1,0,ST,[.95,.88,.8]);w.glass(0,w.len,mn+1,h-.5,0,2.4);const n=Math.max(1,Math.round(w.len/1.7)),d=w.len/n,k=4,H=(h-1.5-mn)/k,N=[w.n[0],0,-w.n[1]],e=.11;for(let i=0;i<n;i++)for(let j=0;j<k;j++)for(const s of[0,1]){const t0=(i+s)*d,t1=(i+1-s)*d,y0=mn+1+j*H,A=w.Q(t0-e,y0,.22),B=w.Q(t0+e,y0,.22),D=w.Q(t1+e,y0+H,.22),E=w.Q(t1-e,y0+H,.22);c.W.quad(A,B,D,E,N,[[0,0],[1,0],[1,1],[0,1]],[.90,.89,.86,FL])}w.band(-.2,w.len+.2,h-.5,h+.25,1.9,FL,[.70,.68,.63]);return}
    w.rect(0,w.len,mn-1.5,h,0,PL,[.86,.86,.84]);for(const y of[mn+1.2,mn+6]){w.band(0,w.len,y-.18,y,.14,FL,[.62,.64,.66]);w.glass(0,w.len,y,y+2.5,.05,1.5);w.band(0,w.len,y+2.5,y+2.68,.14,FL,[.62,.64,.66])}w.band(-.05,w.len+.05,h-.2,h+.7,.16,FL,[.9,.9,.89])}));flat(P,b.h,h+.1,[.74,.70,.62]);const f=face(P,-1,.2);signs.add('SUNUM',[f.m[0]+f.n[0]*.2,h-.9,f.m[1]+f.n[1]*.2],f.n,Math.min(f.l,9),1.6,{fg:'#1b3f7a'});
    for(let i=0;i<6;i++)c.W.box(80+R()*8-4,h+1,215+R()*24,3,1.6,2.4,.3,[.7,.71,.72,FL])},
  gatewall(c){const{P,W,V,cx,cy,signs,ground}=c,g=[-369,-217],D=p=>Math.hypot(p[0]-g[0],p[1]-g[1]),far=Math.max(...P.map(D)),b=ground.h(cx,-cy)-2.5,yb=ground.h(-369,217),h=p=>yb+lerp(4.7,2.7,D(p)/far),C=[1.08,.97,.81,PL];
    edges(P,(a,q)=>{const l=Math.hypot(q[0]-a[0],q[1]-a[1]),n=[(q[1]-a[1])/l,-(q[0]-a[0])/l];W.quad(V(a[0],b,a[1]),V(q[0],b,q[1]),V(q[0],h(q),q[1]),V(a[0],h(a),a[1]),[n[0],0,-n[1]],[[0,0],[l,0],[l,4],[0,4]],C)});
    const T=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]),k=W.count;for(const p of P)W.vert(p[0],h(p),-p[1],0,1,0,p[0],p[1],C);for(const t of T)W.i.push(...t.map(i=>i+k));
    const nw=cx<-370;let S=P.slice().sort((a,q)=>D(a)-D(q)),dirn=[S[S.length-1][0]-S[0][0],S[S.length-1][1]-S[0][1]],L=Math.hypot(...dirn),n=[dirn[1]/L,-dirn[0]/L];if(n[0]+n[1]>0)n=n.map(v=>-v);const m=[S[0][0]+dirn[0]*.40,S[0][1]+dirn[1]*.40];
    let best=0;for(const p of P)best=Math.max(best,0);let off=0;edges(P,(a,q)=>{for(let i=0;i<=10;i++){const x=lerp(a[0],q[0],i/10),y=lerp(a[1],q[1],i/10),u=((x-m[0])*dirn[0]+(y-m[1])*dirn[1])/L;if(Math.abs(u)<9)off=Math.max(off,(x-m[0])*n[0]+(y-m[1])*n[1])}});
    signs.add(nw?'SABANCI':'ÜNİVERSİTESİ',[m[0]+n[0]*(off+.12),yb+2.15,m[1]+n[1]*(off+.12)],n,nw?15:21,2.1,{fg:'#59665f',font:'600',ls:.06})},
  gatehouse(c){const{P,wall,flat,W,ground,signs,cx,cy,col}=c,y=ground.h(cx,-cy),h=y+3.9;edges(P,(a,q)=>wall(a,q,w=>{w.rect(0,w.len,y-.6,y+.55,0,PL,[.92,.82,.68]);w.rect(0,w.len,y+3.1,h,0,PL,[.92,.82,.68]);w.glass(0,w.len,y+.55,y+3.1,0,.95);w.band(-.5,w.len+.5,h-.35,h,.6,FL,[.88,.79,.66])}));flat(P,[],h,[.84,.78,.68]);
    const f=face(P,-.75,-.66),g=face(P,.75,.66);for(const q of[f,g])signs.add('GÜVENLİK',[q.m[0]+q.n[0]*.64,h-.17,q.m[1]+q.n[1]*.64],q.n,2.6,.3,{fg:'#1f2a3a'})},
  opetroof(c){const{P,W,V,flat,wall,mn,gh,cx,cy,signs,col,area}=c,h=mn+5.3,B=[.02,.10,.42];flat(P,[],h+1,[.80,.81,.82]);W.poly([...P].reverse().map(p=>V(p[0],h,p[1])),[0,-1,0],p=>[p[0],p[2]],[.93,.94,.95,FL]);
    edges(P,(a,q)=>wall(a,q,w=>{w.rect(0,w.len,h,h+.3,0,FL,[.95,.95,.95]);w.rect(0,w.len,h+.3,h+1.05,.02,FL,B)}));
    if(area(P)<150)return;const A=mainDir(P),cs=Math.cos(A),sn=Math.sin(A);for(const u of[-6.5,0,6.5])for(const v of[-3.6,3.6]){const x=cx+u*cs-v*sn,y=cy+u*sn+v*cs;if(c.onRoad(x,y,2.3))continue;const g=c.ground.h(x,-y);W.box(x,g+.1,-y,3.6,.2,1.1,A,[.75,.75,.73,FL]);W.box(x,(g+h)/2,-y,.42,h-g,.42,A,[.95,.66,.02,FL]);for(const o of[-1.05,1.05]){const X=x+o*cs,Y=y+o*sn;W.box(X,g+1,-Y,.95,1.7,.55,A,[.93,.94,.95,FL]);W.box(X,g+1.62,-Y,.97,.42,.57,A,[...B,FL])}col.circle(x,-y,.75)}
    for(const d of[[-1,-.5],[-.5,-1]]){const f=face(P,...d);signs.add('OPET',[f.m[0]+f.n[0]*.05,h+.67,f.m[1]+f.n[1]*.05],f.n,3.6,.74,{bg:'#06287a',em:.5})}},
  opetshop(c){const{P,b,wall,flat,mn,signs}=c,h=mn+7.4;edges(P,(a,q)=>wall(a,q,w=>{w.rect(0,w.len,mn-1,h,0,FL,[.13,.14,.15]);if(w.n[0]<-.1||w.n[1]<-.3)if(w.len>6){w.glass(.8,w.len-.8,w.gmin+.2,w.gmin+3.4,.05,1.8);w.band(.4,w.len-.4,w.gmin+3.5,w.gmin+4.4,.3,FL,[.02,.10,.42])}w.band(-.1,w.len+.1,h-.3,h+.3,.12,FL,[.2,.21,.22])}));flat(P,b.h,h+.1,[.87,.87,.86]);const f=face(P,-.8,-.6);signs.add('MARKET',[f.m[0]+f.n[0]*.34,mn+4.5,f.m[1]+f.n[1]*.34],f.n,5,.8,{bg:'#06287a',em:.4})},
  pizza(c){const{P,wall,flat,mn,W,cx,cy,signs,ground,col}=c,h=mn+4;edges(P,(a,q,i)=>wall(a,q,w=>{const br=i%2;w.rect(0,w.len,mn-1,w.gmin+.9,0,BR,[1,1,1]);w.rect(0,w.len,w.gmin+.9,h,0,br?BR:ST,br?[1,1,1]:STONE);if(w.len>3)w.glass(.7,w.len-.7,w.gmin+.95,w.gmin+2.7,.04,1.1);w.band(-.3,w.len+.3,h-.3,h+.25,.35,FL,[.88,.86,.8])}));flat(P,[],h+.2,[.5,.48,.46]);/* Subway ile aradaki yarım metrelik yarık */W.box(21.1,mn+1.2,306.76,7.8,5,.9,.25,[...STONE,ST]);
    const f=face(P,-.3,.95);signs.add('PIZZABULLS',[f.m[0]+f.n[0]*.4,h+.75,f.m[1]+f.n[1]*.4],f.n,4.4,.95,{bg:'#b3121a',em:.45});const g=face(P,-1,-.2);signs.add('PIZZABULLS',[g.m[0]+g.n[0]*.4,h+.75,g.m[1]+g.n[1]*.4],g.n,4,.9,{bg:'#b3121a',em:.45});
    // beyaz pergola ve kırmızı bayrak
    const x=cx-9,y=cy+1,y0=ground.h(x,-y);for(const[u,v]of[[-3.4,-2.6],[3.4,-2.6],[-3.4,2.6],[3.4,2.6]])W.box(x+u,y0+1.4,-(y+v),.14,2.8,.14,0,[.94,.94,.92,FL]);for(let i=0;i<13;i++)W.box(x-3.4+i*.567,y0+2.85,-y,.08,.16,5.8,0,[.94,.94,.92,FL]);for(const v of[-1.4,1.2])for(const u of[-2,1])table(W,x+u,y0,y+v,[.85,.84,.8]);
    W.box(cx-13.5,y0+2.4,-(cy+4.5),.09,4.8,.09,0,[.7,.7,.72,FL]);signs.add('PIZZABULLS',[cx-13.1,y0+3.3,cy+4.5],[0,1],.75,2.7,{bg:'#b3121a',lines:[['P',1],['I',1],['Z',1],['Z',1],['A',1]]});signs.add('',[cx-13.1,y0+3.3,cy+4.48],[0,-1],.75,2.7,{bg:'#b3121a'})},
  // Açık amfi: dik iki kademe, ışınsal merdivenler, üstte beyaz kavisli revak, sahne arkasında yeşil çitli beton duvar
  amphi(c){const{W,G,ground,col}=c,q=AMP,CN=[.70,.69,.66,PL],TP=[.86,.84,.79,ST],LO=.5,at=(a,r)=>[q.x+Math.cos(a)*r,q.y+Math.sin(a)*r],V=(a,r,h)=>{const p=at(a,r);return[p[0],h,-p[1]]},a0=q.a-q.hw,sp=q.hw*2;
    const ring=(r0,r1,h,cl,n=64,A0=a0,S=sp)=>{for(let i=0;i<n;i++){const a=A0+S*i/n,b=A0+S*(i+1)/n;W.quad(V(a,r0,h),V(a,r1,h),V(b,r1,h),V(b,r0,h),[0,1,0],[[r0,a*r0],[r1,a*r0],[r1,b*r0],[r0,b*r0]],cl)}},face=(r,h0,h1,cl,out=false,n=64,A0=a0,S=sp)=>{for(let i=0;i<n;i++){const a=A0+S*i/n,b=A0+S*(i+1)/n,m=(a+b)/2,l=r*(b-a),s=out?1:-1,Q=out?[V(a,r,h0),V(b,r,h0),V(b,r,h1),V(a,r,h1)]:[V(b,r,h0),V(a,r,h0),V(a,r,h1),V(b,r,h1)];W.quad(...Q,[Math.cos(m)*s,0,-Math.sin(m)*s],[[0,0],[l,0],[l,h1-h0],[0,h1-h0]],cl)}};
    // sahne düzlüğü
    {const n=64;W.poly(Array.from({length:n},(_,i)=>V(i/n*6.2832,q.r0+.6,q.y0+.03)),[0,1,0],p=>[p[0],p[2]],[.64,.63,.60,PL]);W.poly(Array.from({length:n},(_,i)=>V(i/n*6.2832,8.4,q.y0+.045)),[0,1,0],p=>[p[0],p[2]],[.80,.78,.73,PL]);ring(8.4,8.75,q.y0+.05,[.45,.20,.14,PL],72,0,6.2832)}
    // sıralar: alın, oturma taşı ve ayak boşluğu
    const tier=(r,k0)=>{for(let k=0;k<q.rows;k++){const R=r+k*q.s,h=q.y0+q.rise*(k0+k+1);face(R,h-q.rise-.05,h-.07,CN);face(R-.05,h-.07,h,TP);ring(R-.05,R+.46,h,TP);ring(R+.46,R+q.s+.02,h-.004,CN)}};tier(q.r0,0);ring(q.r1-.02,q.r2+.02,q.y0+q.rise*q.rows,[.60,.58,.55,PL]);tier(q.r2,q.rows);ring(q.r3-.02,q.R,q.top,[.66,.64,.60,PL],72);face(q.R,q.top-2.5,q.top+.02,CN,true);
    // yan duvarlar
    for(const s of[-1,1]){const a=q.a+s*q.hw,n=[-Math.sin(a)*s,0,-Math.cos(a)*s];const RL=[];for(const t of[q.r0,q.r2])for(let k=0;k<q.rows;k++)RL.push(t+k*q.s);for(let r=q.r1;r<q.r2;r+=1.17)RL.push(r);for(let r=q.r3;r<q.R-.1;r+=1)RL.push(r);RL.sort((x,y)=>x-y);for(let i=0;i<RL.length;i++){const r=RL[i],r9=RL[i+1]??q.R,h=ampY(r+.01),A=V(a,r,q.y0-3),B=V(a,r9,q.y0-3),Q=[A,B,[B[0],h+.02,B[2]],[A[0],h+.02,A[2]]];if(s<0)W.quad(Q[0],Q[1],Q[2],Q[3],n,[[r,0],[r+1,0],[r+1,h],[r,h]],CN);else W.quad(Q[1],Q[0],Q[3],Q[2],n,[[r,0],[r+1,0],[r+1,h],[r,h]],CN);const p=at(a+s*.15/r,(r+r9)/2);W.box(p[0],h+.42,-p[1],r9-r+.02,.95,.30,a,TP)}}
    // ışınsal merdivenler: her sırada iki basamak
    const AI=[-1.02,-.51,0,.51,1.02].map(k=>q.a+k*q.hw*.93);for(const a of AI)for(const[r,k0]of[[q.r0,0],[q.r2,q.rows]])for(let k=0;k<q.rows;k++){const h=q.y0+q.rise*(k0+k+1),p=at(a,r+k*q.s-.24);W.box(p[0],h-q.rise+.12,-p[1],.52,.24,1.5,a,[.55,.54,.51,PL]);const e=at(a,r+k*q.s-.47);W.box(e[0],h-q.rise+.245,-e[1],.05,.012,1.5,a,[.85,.62,.10,FL])}
    // gezinti yolunun ve sahne kenarının korkulukları
    const rail=(r,h,step=.09)=>{for(let a=a0+.03;a<a0+sp-.03;a+=step){if(AI.some(x=>Math.abs(x-a)*r<1.3))continue;const p=at(a,r);W.box(p[0],h+.5,-p[1],.05,1,.05,a,[.80,.81,.82,FL]);const m=at(a+step/2,r);if(AI.some(x=>Math.abs(x-a-step)*r<1.3))continue;for(const z of[.55,.98])W.box(m[0],h+z,-m[1],.045,.045,step*r+.03,a+step/2,[.80,.81,.82,FL])}};rail(q.r2-.18,q.y0+q.rise*q.rows,.075);
    // en üstte beyaz kavisli revak
    {const A=q.a-1.18,S=2.36,n=22,rI=41.6,rO=46.2,h=q.top;for(let i=0;i<=n;i++){const a=A+S*i/n;for(const r of[rI,rO]){const p=at(a,r);W.box(p[0],h+1.75,-p[1],.26,3.5,.26,a,[.95,.95,.93,FL]);col.circle(p[0],-p[1],.2,undefined,{})}const m=at(a,(rI+rO)/2);W.box(m[0],h+3.45,-m[1],rO-rI+.9,.24,.16,a,[.95,.95,.93,FL])}for(let i=0;i<n*2;i++){const a=A+S*i/(n*2),b=A+S*(i+1)/(n*2),m=(a+b)/2;for(let k=0;k<6;k++){const r=lerp(rI-.8,rO+.8,k/6),R=lerp(rI-.8,rO+.8,(k+1)/6),z=t=>h+3.6+.55*Math.sin(Math.PI*t),y0=z(k/6),y1=z((k+1)/6),sl=(y0-y1)/(R-r),l=Math.hypot(1,sl),N=[Math.cos(m)*sl/l,1/l,-Math.sin(m)*sl/l],uv=[[0,0],[1,0],[1,1],[0,1]];W.quad(V(a,r,y0),V(a,R,y1),V(b,R,y1),V(b,r,y0),N,uv,[.96,.96,.95,FL]);W.quad(V(b,r,y0-.2),V(b,R,y1-.12),V(a,R,y1-.12),V(a,r,y0-.2),N.map(v=>-v),uv,[.86,.86,.85,FL])}face(rI-.8,h+3.46,h+3.62,[.97,.97,.96,FL],false,1,a,b-a);face(rO+.8,h+3.46,h+3.62,[.97,.97,.96,FL],true,1,a,b-a)}
      for(let i=0;i<9;i++){const a=A+S*(i+.5)/9,p=at(a,44.6);W.box(p[0],h+.45,-p[1],.5,.08,2.2,a,[.50,.33,.18,FL]);W.box(p[0],h+.22,-p[1],.3,.42,1.7,a,[.72,.71,.68,PL])}}
    // sahne arkası: kavisli beton duvar, üstünde yeşil çit
    {const A=q.a+Math.PI-1.02,S=2.04,r=13.4,h=q.y0;face(r,h-1.5,h+2.9,[.72,.71,.68,PL],false,40,A,S);face(r+.45,h-2.5,h+2.9,[.72,.71,.68,PL],true,40,A,S);ring(r-.06,r+.52,h+2.92,[.86,.85,.82,PL],40,A,S);for(let i=0;i<=26;i++){const a=A+S*i/26,p=at(a,r+.22);W.box(p[0],h+3.6,-p[1],.06,1.4,.06,a,[.07,.30,.16,FL])}for(let i=0;i<26;i++){const m=at(A+S*(i+.5)/26,r+.22);for(let k=0;k<6;k++)W.box(m[0],h+3.05+k*.24,-m[1],.03,.035,S*r/26+.03,A+S*(i+.5)/26,[.07,.32,.17,FL])}for(let i=0;i<40;i++){const a=A+S*i/40,b=A+S*(i+1)/40,p=at(a,r+.2),t=at(b,r+.2);col.seg(p[0],-p[1],t[0],-t[1])}for(const s of[-1,1])W.box(...(p=>[p[0],h+.7,-p[1]])(at(A+(s>0?S:0),r+.22)),1,4.4,.5,A+(s>0?S:0),[.72,.71,.68,PL])}
    // araçlar sahneye ve basamaklara giremez; yürüyen girer
    for(let i=0;i<40;i++){const a=a0+sp*i/40,b=a0+sp*(i+1)/40;for(const r of[q.r0,q.R]){const p=at(a,r),t=at(b,r);col.seg(p[0],-p[1],t[0],-t[1],{cars:1,low:1})}}for(const s of[-1,1])for(let r=q.r0;r<q.R;r+=4){const a=q.a+s*(q.hw+.15/r),p=at(a,r),t=at(a,Math.min(q.R,r+4));col.seg(p[0],-p[1],t[0],-t[1],{y1:ampY(r+3.9)+.7,y0:0})}},
  // kampüs kulesi: payandalı taş kaide, metal gövde, balkonlu cam fener
  rotunda(c){const{W,G,mn,col}=c,x=-188,y=-9,g=mn,M=[.70,.71,.72,FL],D=[.55,.57,.59,FL],S=[...STONE,ST];
    c.b.tw=g;W.box(x+4.35,g+1.25,-y,.5,2.5,1.5,0,[.30,.31,.33,FL]);W.box(x+4.62,g+1.15,-y,.06,2.2,1.1,0,[.10,.24,.52,FL]);prism(W,x,y,g-1.5,g+6.5,4.3,3.9,8,.39,[1,1,1,BR]);for(let i=0;i<8;i++){const a=i/8*6.2832,q=(r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r],p=q(4.7);taper(W,p[0],p[1],g-1.5,g+10.5,3.4,1.15,.7,.9,a,S)}
    prism(W,x,y,g+6.5,g+9.6,4.3,4.1,8,.39,S);prism(W,x,y,g+9.6,g+30.5,3.35,3.35,8,.39,M);
    for(let i=0;i<8;i++){const a=i/8*6.2832+.39+.3927,r=3.35*Math.cos(.3927)+.04,n=[Math.cos(a),0,-Math.sin(a)],t=[-Math.sin(a),Math.cos(a)],p=(u,h)=>[x+Math.cos(a)*r+t[0]*u,h,-(y+Math.sin(a)*r+t[1]*u)];for(let k=0;k<5;k++){const h0=g+10.6+k*3.9;G.quad(p(-.62,h0),p(.62,h0),p(.62,h0+3.3),p(-.62,h0+3.3),n,[[0,0],[1.24,0],[1.24,3.3],[0,3.3]],[1.24,3.3,.13*i+.07*k,11.24])}}
    for(let k=0;k<5;k++)prism(W,x,y,g+13.95+k*3.9,g+14.2+k*3.9,3.5,3.5,8,.39,D);
    prism(W,x,y,g+30.5,g+32,3.4,5.3,8,.39,[.86,.86,.84,FL]);prism(W,x,y,g+32,g+33.3,5.3,5.3,8,.39,[.93,.92,.89,FL]);
    for(let i=0;i<8;i++){const a=i/8*6.2832+.39+.3927,r=3.0,n=[Math.cos(a),0,-Math.sin(a)],t=[-Math.sin(a),Math.cos(a)],w=1.24,p=(u,h)=>[x+Math.cos(a)*r+t[0]*u,h,-(y+Math.sin(a)*r+t[1]*u)];G.quad(p(-w,g+33.2),p(w,g+33.2),p(w,g+35.8),p(-w,g+35.8),n,[[0,0],[2*w,0],[2*w,2.6],[0,2.6]],[2*w,2.6,.11*i,1.2])}
    prism(W,x,y,g+35.7,g+36.2,3.9,3.9,8,.39,[.9,.9,.88,FL]);for(let k=0;k<5;k++){const r=q=>3.6*Math.cos(q*.3),h=q=>g+36.2+2.5*Math.sin(q*.3);prism(W,x,y,h(k),h(k+1),r(k),r(k+1),16,0,D)}W.box(x,g+41.2,-y,.14,5.4,.14,0,[.85,.85,.85,FL]);
    col.circle(x,-y,5.6,undefined,{y0:g-9,y1:g+14});TOWER.y=g+33.3;TOWER.g=g;
    // balkon korkuluğu; kürsüde yürünür
    for(let i=0;i<32;i++){const a=i/32*6.2832,b=(i+1)/32*6.2832,m=(a+b)/2,r=5.0,p=[x+Math.cos(a)*r,y+Math.sin(a)*r],t=[x+Math.cos(b)*r,y+Math.sin(b)*r];W.box(p[0],g+33.85,-p[1],.05,1.1,.05,a,[.75,.76,.78,FL]);for(const h of[33.65,34.0,34.4])W.box(x+Math.cos(m)*r,g+h,-(y+Math.sin(m)*r),.05,.05,2*r*Math.sin(Math.PI/32)+.04,m,[.75,.76,.78,FL]);col.seg(p[0],-p[1],t[0],-t[1],{y0:g+31,y1:g+37,low:1})}
    for(let i=0;i<16;i++){const a=i/16*6.2832,b=(i+1)/16*6.2832;col.seg(x+Math.cos(a)*3.05,-(y+Math.sin(a)*3.05),x+Math.cos(b)*3.05,-(y+Math.sin(b)*3.05),{y0:g+31,y1:g+37})}},
  // Üniversite Merkezi: çizgili beyaz taş, iki katlı cam açıklıklar, kemerli giriş revakı ve metal kubbe
  uc(c){const{P,W,G,wall,flat,base,ground,signs,col,dome,b,cx,cy}=c,S=[1.04,1.03,.99],H=8.6,top=Math.max(base,ground.h(cx,-cy)-.3)+H,main=P.length>14;
    P.forEach((a,i)=>{const q=P[(i+1)%P.length];wall(a,q,w=>{const y0=w.gmin-1.2,y=Math.max(w.gmin,base-3),n=Math.max(1,Math.round(w.len/5.8)),bw=w.len/n,end=main&&w.n[1]<-.85&&w.len>20||!main&&w.n[1]>.85&&w.len>20;
      if(w.len<4){w.rect(0,w.len,y0,top,0,ST,S)}else if(end){w.rect(0,w.len,y0,top,0,ST,S);for(let j=0;j<n;j++){const t=(j+.5)*bw;w.band(t-bw*.36,t-bw*.36+.62,y0,top-1.1,.14,BR,[1,1,1]);w.band(t+bw*.36-.62,t+bw*.36,y0,top-1.1,.14,BR,[1,1,1]);if(j%3)w.glass(t-bw*.24,t+bw*.24,top-3,top-1.5,.05,1.1,1);else w.glass(t-1.1,t+1.1,y+.05,y+2.6,.06,1.1,1)}}
      else for(let j=0;j<n;j++){const t0=j*bw,t1=t0+bw,p=.55;w.rect(t0,t1,y0,y+.45,0,ST,S);w.glass(t0+p,t1-p,y+.45,y+3.75,-.25,1.25);w.rect(t0,t1,y+3.75,y+4.5,.06,ST,S);w.glass(t0+p,t1-p,y+4.5,top-1,-.25,1.25);w.rect(t0,t1,top-1,top,0,ST,S);w.ledge(t0+p,t1-p,y+.45,-.25,0,true,ST,S);w.ledge(t0+p,t1-p,y+4.5,-.25,.06,true,ST,S);w.ledge(t0+p,t1-p,y+3.75,-.25,.06,false,FL,[.6,.6,.58]);w.ledge(t0+p,t1-p,top-1,-.25,0,false,FL,[.6,.6,.58]);
        for(const[u,d]of[[t0,0],[t1,1]]){const e=Math.max(-.2,u-p),f=Math.min(w.len+.2,u+p);if(d&&j<n-1)continue;w.rect(e,f,y0,top,.42,ST,S);w.side(e,y0,top,-.25,.42,false,ST,S);w.side(f,y0,top,-.25,.42,true,ST,S);w.band(e+.12,f-.12,y,y+3.6,.47,BR,[1,1,1])}}
      w.band(-.3,w.len+.3,top,top+1.05,.5,PL,[.95,.94,.91]);w.band(-.38,w.len+.38,top+1.05,top+1.2,.6,FL,[.86,.85,.81])})});
    flat(P,b.h,top+.2,[.50,.49,.47]);
    if(!main){c.m.ucN=top;const x=108,y=50;W.box(x,top+1.9,-y,24,3.4,15,.27,[...S,ST]);W.box(x,top+3.7,-y,24.8,.3,15.8,.27,[.86,.85,.82,FL]);return}
    dome(121.8,-5.7,20.5,top+1.1,6.4);
    for(const[x,y,r]of[[124,-66,2],[134,-48,1.5]]){prism(W,x,y,top,top+4.6,r,r*.55,8,.39,[.42,.44,.47,FL]);prism(W,x,y,top+4.6,top+5,r*.7,r*.7,8,.39,[.3,.32,.35,FL])}
    // güney kanadın iç avlu çatı ışıklığı ve güneş panelleri
    for(let i=0;i<5;i++){const x=133-i*0+(i-2)*3.1,y=-66-(i-2)*-.9;W.box(x,top+.55,-y,2.5,.14,9.5,.27,[.035,.05,.10,FL])}
    // giriş revakı
    const a=Math.atan2(-8,16),X=108,Y=-33,cs=Math.cos(a),sn=Math.sin(a),at=(u,v)=>[X+u*cs-v*sn,Y+u*sn+v*cs],g=ground.h(X-2,-(Y-4)),bx=(u,h,v,su,sh,sv,cl)=>{const p=at(u,v);W.box(p[0],h,-p[1],su,sh,sv,a,cl)},WH=[.95,.94,.91,PL];
    for(const u of[-7.6,-2.7,2.7,7.6]){bx(u,g+3.9,-4.4,1.35,9.4,1.35,[...S,ST]);const p=at(u,-4.4);col.circle(p[0],-p[1],.95)}
    const N=14;for(let i=0;i<N;i++){const u0=-8.6+17.2*i/N,u1=u0+17.2/N,um=(u0+u1)/2,r=1.25*Math.sqrt(1-(um/10)**2);bx(um,g+8.6+(1.5+r)/2,-4.4,17.2/N+.02,1.5+r,.7,WH)}bx(0,g+8.55,-2.2,17,.3,4.6,WH);
    const p=at(0,-4.76);signs.add('ÜNİVERSİTE MERKEZİ',[p[0],g+10,p[1]],[sn,-cs],9.2,.85,{fg:'#4b1411',font:'700',ls:.05});
    // üçgen çelik güneşlik
    for(let i=0;i<15;i++){const t=i/14,w=15.4*(1-t*.82);bx(0,g+6.7+t*.5,-5.3-t*5.4,w,.07,.26,[.60,.62,.65,FL])}for(const s of[-1,1]){const n=9;for(let i=0;i<n;i++){const t=(i+.5)/n;bx(s*7.7*(1-t*.82),g+6.62+t*.5,-5.3-t*5.4,.72,.16,.66,[.48,.50,.53,FL])}const q=at(s*4.4,-8.2);for(let k=0;k<14;k++){const f=(k+.5)/14;bx(s*(4.4+2.4*(1-f)),g+6.95+(1-f)*2.6,-8.2+(1-f)*3.6,.07,.07,.5,[.62,.64,.67,FL])}}
    // giriş kapıları
    for(const u of[-5.1,0,5.1]){const q=at(u,-.28),w=2,A=[sn,0,cs],e=(d,h)=>[q[0]+cs*d,h,-(q[1]+sn*d)];G.quad(e(-w,g+.05),e(w,g+.05),e(w,g+7.6),e(-w,g+7.6),[sn,0,cs],[[0,0],[2*w,0],[2*w,7.55],[0,7.55]],[2*w,7.55,.3+u*.05,1.3])}},
  // FASSHANE: batı yarısı kapalı kafe, doğu yarısı üstü açık teras
  fasshane(c){const{W,G,ground,signs,flat,V}=c,a=.27,X=21.2,Y=-143.8,cs=Math.cos(a),sn=Math.sin(a),at=(u,v)=>[X+u*cs-v*sn,Y+u*sn+v*cs],g=ground.h(X+4,-Y),bx=(u,h,v,su,sh,sv,cl)=>{const p=at(u,v);W.box(p[0],h,-p[1],su,sh,sv,a,cl)},WD=[.42,.27,.16,FL],WH=[.94,.93,.90,PL],BK=[.05,.05,.055,FL];
    // kapalı kısım: u -5.6..0
    /* arka duvar FASS'a bitişik ve yamacın altına iner: arada ve altta boşluk kalmaz */bx(-5.98,g+.65,0,1.1,7.1,15.4,[1,1,1,BR]);for(const v of[-7.55,7.55])bx(-3.2,g+.65,v,6.4,7.1,.3,[1,1,1,BR]);bx(-3.1,g+4.25,0,7.4,.3,15.8,WH);bx(.4,g+3.75,0,.35,.8,15.4,BK);
    {const p=at(5.75,-7.4),q=at(5.75,7.4);c.col.seg(p[0],-p[1],q[0],-q[1])}
    const q=at(.62,0);signs.add('FASSHANE',[q[0],g+3.75,q[1]],[cs,sn],5.6,.62,{bg:'#0d0d0f',fg:'#ffb23a',em:.7});
    // açık kısım: pergola kirişleri ve direkler
    for(const v of[-7,-2.4,2.4,7])bx(5.5,g+1.55,v,.16,3.3,.16,BK);for(let i=0;i<9;i++)bx(3,g+3.25,-7+i*1.75,5.4,.14,.08,WD);bx(5.5,g+3.2,0,.14,.2,14.2,BK);for(let i=0;i<10;i++)bx(5.7,g+.35,-7+i*1.55,.45,.7,1.2,i%5===2?[.6,.6,.58,PL]:WD)},
  greenhouse(c){ // cam sera: açık renk cam, beyaz profiller, uzun kenar boyunca beşik çatı
    const{P,wall,mn,W}=c,CM=[.60,.72,.70,FL],BZ=[.93,.94,.93,FL],h=mn+2.7,hr=mn+4.3;edges(P,(a,q)=>wall(a,q,w=>{w.rect(0,w.len,mn-.8,mn+.45,0,PL,[.8,.8,.78]);w.rect(0,w.len,mn+.45,h,0,FL,CM);const n=Math.max(1,Math.round(w.len/1.5));for(let i=0;i<=n;i++){const t=Math.min(w.len-.04,Math.max(.04,i/n*w.len));w.band(t-.035,t+.035,mn+.45,h,.05,FL,BZ)}for(const z of[mn+.45,mn+1.7,h-.08])w.band(0,w.len,z,z+.08,.06,FL,BZ)}));
    let[A,B,C,D]=P;if(Math.hypot(B[0]-A[0],B[1]-A[1])<Math.hypot(C[0]-B[0],C[1]-B[1]))[A,B,C,D]=[B,C,D,A];const o=(p,y)=>[p[0],y,-p[1]],m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],E=m(A,D),F=m(B,C),L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],uv=[[0,0],[1,0],[1,1],[0,1]],yuz=(p,q,r,s,col,e=0)=>{let u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[s[0]-p[0],s[1]-p[1],s[2]-p[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(k=>k/l);if(n[1]<-.01){[q,s]=[s,q];n=n.map(k=>-k)}W.quad(...[p,q,r,s].map(k=>[k[0]+n[0]*e,k[1]+n[1]*e,k[2]+n[2]*e]),n,uv,col)};
    for(const[p,q]of[[A,B],[D,C]]){yuz(o(p,h),o(q,h),o(F,hr),o(E,hr),CM);const n=12;for(let i=0;i<=n;i++){const t=Math.min(.996,i/n);yuz(o(L(p,q,t),h),o(L(p,q,t+.004),h),o(L(E,F,t+.004),hr),o(L(E,F,t),hr),BZ,.04)}}
    const cx=(A[0]+C[0])/2,cy=(A[1]+C[1])/2;for(const[p,q,r]of[[A,D,E],[B,C,F]]){let nx=r[0]-cx,ny=r[1]-cy,l=Math.hypot(nx,ny);nx/=l;ny/=l;const T=[o(p,h),o(q,h),o(r,hr)],k=(T[1][0]-T[0][0])*0,cr=((q[0]-p[0])*ny-(q[1]-p[1])*nx);W.poly(cr<0?T:[T[1],T[0],T[2]],[nx,0,-ny],v=>[v[0],v[1]],CM)}},
};
export function umbrella(W,x,y,z,c){W.box(x,y+1.25,-z,.07,2.5,.07,0,[.8,.8,.8,FL]);taper(W,x,z,y+2.25,y+2.85,3,3,.2,.2,.5,[...c,FL]);table(W,x,y,z,[.35,.25,.17])}
export function table(W,x,y,z,c){W.box(x,y+.74,-z,1,.05,1,.4,[...c,FL]);W.box(x,y+.37,-z,.08,.74,.08,0,[.2,.2,.2,FL]);for(const[a,b]of[[.85,.2],[-.85,-.1],[.1,-.9]]){W.box(x+a,y+.45,-(z+b),.42,.05,.42,.2,[...c,FL]);W.box(x+a*1.24,y+.68,-(z+b*1.24),.42*(Math.abs(b)>.5?1:.12),.45,.42*(Math.abs(b)>.5?.12:1),.2,[...c,FL])}}

/** Kitle üretildikten sonra eklenen tabelalar ve dükkân cepheleri */
const NAMES={FASS:'FASS',FENS:'FENS',FMAN:'YÖNETİM BİLİMLERİ',SL:'SL','SUSAM 2':'SUSAM','Information Center':'BİLGİ MERKEZİ','Machine Shop':'MAKİNE ATÖLYESİ',Hangar:'HANGAR','Eski Spor Salonu':'ESKİ SPOR SALONU','Amazon IST2':'IST2',D2:'D2'};
export function POST(c){const{b,P,wall,W,G,base,top,signs,ground,cx,cy,col,R}=c,g=(p,n,o)=>ground.h(p[0]+n[0]*o,-(p[1]+n[1]*o));
  if(NAMES[b.n]){const L=P.map((p,i)=>{const q=P[(i+1)%P.length];return{p,q,l:Math.hypot(q[0]-p[0],q[1]-p[1])}}).sort((a,b)=>b.l-a.l).slice(0,b.n==='University Center'?3:2);for(const{p,q,l}of L){if(l<5)continue;const n=[(q[1]-p[1])/l,-(q[0]-p[0])/l],w=Math.min(l*.7,NAMES[b.n].length*.85+1.5),ac=b.s==='academic'||b.s==='library';signs.add(NAMES[b.n],[(p[0]+q[0])/2+n[0]*.4,top+(ac?.48:-.36),(p[1]+q[1])/2+n[1]*.4],n,ac?w:w*.6,ac?.8:.62,{fg:ac?'#4b1411':'#1f2a3a'})}}
  if(b.n==='SUNUM'){const f=face(P,-1,.2);signs.add('SUNUM',[f.m[0]+f.n[0]*.25,top-8.9,f.m[1]+f.n[1]*.25],f.n,Math.min(f.l,9),1.5,{fg:'#1b3f7a'})} // camın altındaki düz taş kuşak
  if(b.n==='Subway'){const f=face(P,-.3,.95);signs.add('SUBWAY',[f.m[0]+f.n[0]*.15,base+2.95,f.m[1]+f.n[1]*.15],f.n,Math.min(4,f.l),.7,{bg:'#0a6b35',fg:'#ffd21f',em:.45})}
  // Köşe apartman: batı yarısında SU Tekel (interiors.js), doğu yarısında Bereket 2; taş kaplama, sütunlar ve dişli korniş
  if(b.n==='SU TEKEL'){const ix=(x,y)=>P.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<.1),iA=ix(-395.4,1156.67),A=P[iA],D=P[(iA+1)%P.length],Bk=P[(iA+P.length-1)%P.length],BG=[.93,.88,.78],BRN=[.30,.20,.13],BLKK=[.03,.03,.034],r=rng(4);
    const y=g(A,[-.52,.855],1.5),yM=g([(A[0]+D[0])/2,(A[1]+D[1])/2],[-.52,.855],1.5);
    wall(A,D,w=>{const n=w.len;for(const t of[.28,5.85,n-.26]){w.rect(t-.27,t+.27,yM-1.2,top+.1,.13,ST,BG);w.side(t-.27,yM-1.2,top+.1,0,.13,false,ST,BG);w.side(t+.27,yM-1.2,top+.1,0,.13,true,ST,BG)}
      w.band(-.35,n+.35,top-.15,top+.35,.42,FL,BG);for(let i=0;i<30;i++)w.band(i*n/30+.08,i*n/30+.34,top-.42,top-.15,.26,FL,BG);w.rect(6.15,n-.55,yM+3.98,yM+4.35,.05,FL,BRN);w.rect(.6,5.5,yM+3.98,yM+4.35,.05,FL,BRN);for(const t of[2.9,8.2,12.2])w.rect(t-.35,t+.35,yM+4.6,top-.5,.04,FL,BRN);
      // Bereket 2
      w.rect(.55,5.58,y-1.4,y+.45,.10,FL,BLKK);w.rect(.55,5.58,y+.45,y+2.9,.08,FL,BLKK);w.glass(.75,3.0,y+.5,y+2.65,.12,1.2);w.glass(3.15,4.15,y+.05,y+2.55,.12,1.1);w.glass(4.3,5.4,y+.5,y+2.65,.12,1.2);w.band(.05,5.66,y+2.85,y+4.0,.62,FL,BLKK)});
    const u=[(D[0]-A[0])/Math.hypot(D[0]-A[0],D[1]-A[1]),(D[1]-A[1])/Math.hypot(D[0]-A[0],D[1]-A[1])],n=[u[1],-u[0]],LN=[['BEREKET 2',1.35,'#ff3a1f'],['FIRIN & PASTA & CAFE',.62,'#ff6a3a']],at=(t,o)=>[A[0]+u[0]*t+n[0]*o,A[1]+u[1]*t+n[1]*o];{const p=at(2.86,.65);signs.add('',[p[0],y+3.42,p[1]],n,5.4,1.05,{bg:'#0d0d0f',lines:LN,em:.95})}
    wall(Bk,A,w=>{const n=w.len,z=g(A,[.8,.6],1.5),z1=z+.5;for(const t of[n-.28,n-6.9]){w.rect(t-.27,t+.27,z-1.2,top+.1,.13,ST,BG)}w.band(-.1,n+.35,top-.15,top+.35,.42,FL,BG);for(let i=0;i<34;i++)w.band(i*n/34+.08,i*n/34+.34,top-.42,top-.15,.26,FL,BG);w.rect(n-6.6,n-.55,z-1.4,z1+.35,.10,FL,BLKK);w.rect(n-6.6,n-.55,z1+.35,z+2.9,.08,FL,BLKK);for(let i=0;i<3;i++)w.glass(n-6.45+i*1.97,n-4.62+i*1.97,z1+.4,z+2.65,.12,1.8);w.band(n-7.1,n+.05,z+2.85,z+4.0,.62,FL,BLKK);const q=w.Q(n-3.5,z+3.42,.65);signs.add('',[q[0],q[1],-q[2]],w.n,6.2,1.05,{bg:'#0d0d0f',lines:LN,em:.95});
      for(const t of[n-5.4,n-2.4]){const p=w.Q(t,0,1.55),x=p[0],Y=-p[2];table(W,x,ground.surface(x,-Y,0,{}).y,Y,[.12,.12,.13]);col.circle(x,-Y,.55)}});
    wall(D,P[(iA+2)%P.length],w=>{w.band(-.35,w.len+.1,top-.15,top+.35,.42,FL,BG);for(let i=0;i<34;i++)w.band(i*w.len/34+.08,i*w.len/34+.34,top-.42,top-.15,.26,FL,BG);w.rect(.0,.52,yM-1.2,top+.1,.13,ST,BG);w.rect(4.6,5.1,yM-1.2,top+.1,.13,ST,BG)})}
  // karşı köşedeki gri apartman: tel çit dükkânı
  if(b.n==='BEREKET 2')for(const[d,main]of[[[-.45,.89],1],[[-.89,-.45],0]]){const f=face(P,...d),y=g(f.m,f.n,1.5);wall(f.a,f.c,w=>{const n=w.len;w.rect(0,n,y-1.4,y+3.0,.08,FL,[.40,.41,.43]);const k=Math.max(1,Math.floor(n/3.4)),bw=n/k;for(let i=0;i<k;i++){const a=i*bw+.3,c=(i+1)*bw-.3;w.rect(a,c,y,y+2.55,.12,FL,[.56,.58,.60]);for(let j=0;j<12;j++)w.rect(a,c,y+j*.212,y+j*.212+.02,.135,FL,[.34,.35,.37])}w.band(-.05,n+.05,y+2.95,y+3.85,.30,FL,[.86,.87,.86])});
      if(main){signs.add('TEL ÇİT',[f.m[0]+f.n[0]*.33,y+3.40,f.m[1]+f.n[1]*.33],f.n,Math.min(f.l*.6,6),.74,{bg:'#e9ebe8',fg:'#0b5a2c',em:.35});const u=[-f.n[1],f.n[0]];for(const t of[-3.6,-2.9,3.4]){const x=f.m[0]+u[0]*t+f.n[0]*.62,z=f.m[1]+u[1]*t+f.n[1]*.62,q=g([x,z],[0,0],0);for(let i=0;i<8;i++){const a=i/8*6.283;W.box(x+Math.cos(a)*.2,q+.65,-(z+Math.sin(a)*.2),.12,1.3,.12,-a,[.42,.47,.45,FL])}col.circle(x,-z,.35)}}}
}

/** Binaya bağlı olmayan yapılar */
/** Gerçek basamaklı merdivenler (m.stair: Blender haritasından yol boyu kot). Yaya basamağa basar, araç alttaki rampayı izler. */
export function basamaklar({W,ground,m}){const C1=[.74,.72,.67,PL],C2=[.62,.60,.56,PL],L=ground.basamak=[];
  for(const{w,p}of m.stair||[]){const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=s.at(-1),dz=p.at(-1)[2]-p[0][2],n=Math.max(3,Math.round(Math.abs(dz)/.16)),up=dz>0?1:0;
    const at=t=>{t=Math.min(Math.max(t,0),T);let i=1;while(i<s.length-1&&s[i]<t)i++;const k=(t-s[i-1])/(s[i]-s[i-1]||1),a=p[i-1],b=p[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
    for(let i=0;i<n;i++){const a=at(i*T/n),b=at((i+1)*T/n),l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,h=(up?b:a)[2]+.05,A=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(A),q=Math.sin(A);W.box(x,h-.3,-y,l+.02,.6,w,A,C1);
      const u=(up?-1:1)*(l/2-.04);W.box(x+c*u,h+.004,-(y+q*u),.07,.012,w,A,C2);const r=l/2+w/2;L.push({b:[x-r,x+r,y-r,y+r],in:(X,Y)=>Math.abs((X-x)*c+(Y-y)*q)<=l/2+.01&&Math.abs((Y-y)*c-(X-x)*q)<=w/2,y:()=>h})}}}
export function extras({W,G,V,signs,col,ground,R,scene,m,gecit}){
  basamaklar({W,ground,m});
  const gy=(x,y)=>ground.h(x,-y),sf=(x,y)=>ground.surface(x,-y,0,{}).y;
  // fakülteler arasında üst geçit yok, yalnız sütunlu çatı var (Blender haritası); else satırı eski haritanın geçitleri
  if(gecit)for(const q of gecit){q.kur({W,G,gh:p=>gy(p[0],p[1])});for(const[x,y]of q.sutun)col.circle(x,-y,.25)}else
  for(const[a,b]of[[[-139,22],[-113.5,30]],[[-35.6,22],[-14.7,31.5]],[[-1.5,-83],[21.9,-73.8]],[[88,-61.6],[110.5,-53.5]]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),A=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,h=Math.max(gy(...a),gy(...b),gy(x,y))+(l>40?3.4:6.4);
    W.box(x,h,-y,l,.35,3.8,A,[.93,.93,.92,FL]);if(l<40){W.box(x,h-3.1,-y,l,.3,3.4,A,[.85,.84,.8,FL]);for(const s of[-1,1])W.box(x-Math.sin(A)*1.7*s,h-2.5,-(y+Math.cos(A)*1.7*s),l,1,.06,A,[.5,.56,.6,FL])}
    const n=Math.max(2,Math.round(l/5));for(let i=0;i<=n;i++)for(const s of[-1,1]){const t=i/n,px=lerp(a[0],b[0],t)-Math.sin(A)*1.55*s,py=lerp(a[1],b[1],t)+Math.cos(A)*1.55*s,g=gy(px,py);W.box(px,(g+h)/2-.1,-py,.36,h-g+.2,.36,A,[.95,.8,.75,BR]);col.circle(px,-py,.25)}}
  // araba yıkama
  {const a=.25,c=Math.cos(a),s=Math.sin(a),X=3,Y=-361,at=(u,v)=>[X+u*c-v*s,Y+u*s+v*c],y=gy(X,Y),q=(u,h,v,sx,sy,sz,col_)=>{const p=at(u,v);W.box(p[0],y+h,-p[1],sx,sy,sz,a,[...col_,FL])};
    for(const u of[-5.6,0,5.6])for(const v of[-4,4]){q(u,1.8,v,.32,3.7,.32,[.86,.87,.88]);const p=at(u,v);col.circle(p[0],-p[1],.25)}
    q(0,3.85,0,12.4,.42,9.4,[.04,.22,.55]);q(0,3.55,0,12,.12,9,[.93,.94,.95]);for(const u of[-5.6,0,5.6])q(u,1.1,0,.10,2.1,7.6,[.72,.84,.90]);
    for(const u of[-4.7,-.95,.95,4.7])for(const v of[-1.5,1.7]){const p=at(u,v);for(let k=0;k<3;k++)for(let j=0;j<7;j++)W.box(p[0],y+.7+k*.75,-p[1],.74-.06*(k%2),.73,.05,a+j*.449,[...[[.04,.20,.62],[.62,.07,.06]][(k+(u>0?1:0))%2].map(c=>c*(.8+.06*j)),FL]);W.box(p[0],y+1.6,-p[1],.1,3.3,.1,a,[.7,.7,.72,FL])}
    q(-2.8,3.2,-1.5,4.4,.28,.28,[.75,.1,.08]);q(2.8,3.2,-1.5,4.4,.28,.28,[.05,.25,.75]);q(7.4,1.1,2.4,1.6,2.2,1.6,[.85,.86,.87]);q(7.4,.9,-1,1.1,1.8,.7,[.95,.75,.1]);
    for(const d of[1,-1]){const p=at(0,4.75*d);signs.add('OTO YIKAMA',[p[0],y+4.62,p[1]],[-s*d,c*d],8.4,1.1,{bg:'#0b57c4',em:.5});q(0,4.62,4.7*d,8.6,1.2,.08,[.03,.15,.4])}
    const w=at(-2.8,0);Object.assign(WASH,{x:w[0],z:-w[1],y,a:Math.atan2(c,s)})}
  // Opet fiyat totemi
  {const x=-309,y=-386,g=gy(x,y);W.box(x,g+3.6,-y,1.9,7.2,.5,-1,[.03,.12,.46,FL]);for(const n of[[-.54,-.84],[.54,.84]]){signs.add('OPET',[x+n[0]*.27,g+6.2,y+n[1]*.27],n,1.75,1.1,{bg:'#06287a',em:.6});signs.add('',[x+n[0]*.27,g+3.6,y+n[1]*.27],n,1.7,3.4,{bg:'#0d1013',lines:[['BENZİN',1,'#ffd21f'],['MOTORİN',1,'#fff'],['LPG',1,'#7fe08a']],em:.6})}col.circle(x,-y,1)}
  // helikopter pisti
  {const x=-62.4,y=217.8,HR=8.9,n=40,at=(a,q)=>[x+Math.cos(a)*q,y+Math.sin(a)*q],ring=q=>Array.from({length:n},(_,i)=>at(i/n*6.2832,q));ground.bare(ring(HR+1.6));const t=canvasTex(512,512,g=>{g.fillStyle='#77787a';g.beginPath();g.arc(256,256,255,0,7);g.fill();g.fillStyle='#5f6164';for(let i=0;i<900;i++)g.fillRect(Math.random()*512,Math.random()*512,3,2);g.strokeStyle='#ffffff';g.lineWidth=16;g.beginPath();g.arc(256,256,225,0,7);g.stroke();g.strokeStyle='#ffcf1a';g.lineWidth=10;g.beginPath();g.arc(256,256,176,0,7);g.stroke();g.fillStyle='#ffffff';g.fillRect(168,130,40,252);g.fillRect(304,130,40,252);g.fillRect(168,236,176,40)});const y0=PAD.h+.17;
    // dümdüz beton daire; çevresi araziye yumuşak rampayla iner
    const P=[x,y0,-y],N=[0,1,0],Uv=[.5,.5],I=[];for(let i=0;i<=n;i++){const a=i/n*6.2832,p=at(a,HR);P.push(p[0],y0,-p[1]);N.push(0,1,0);Uv.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);if(i<n)I.push(0,i+1,i+2)}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));ge.setIndex(I);const me=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({map:t,roughness:.9}));me.receiveShadow=true;scene.add(me);
    for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=at(a,HR),q=at(b,HR),u=at(a,HR+.9),v=at(b,HR+.9),m=(a+b)/2;W.quad([u[0],y0-.2,-u[1]],[v[0],y0-.2,-v[1]],[q[0],y0,-q[1]],[p[0],y0,-p[1]],[Math.cos(m)*.13,.99,-Math.sin(m)*.13],[[0,0],[1,0],[1,1],[0,1]],[.62,.61,.58,PL])}
    ground.setZones([...(ground.zones||[]),{P:ring(HR+.4),y:()=>y0}]);for(let i=0;i<12;i++){const p=at(i/12*6.2832,HR-.25);W.box(p[0],y0+.05,-p[1],.18,.10,.18,0,[.95,.75,.10,FL])}}
  // gölün batı kıyısındaki iskele: suya uzanan dikmeler ve uçtaki yuvarlak platform
  {const L=ground.lakes.find(l=>l.big),a=[-262,195.5],b=[-226,206.5],A=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<9;i++){const x=lerp(a[0],b[0],i/8),y=lerp(a[1],b[1],i/8);W.box(x,L.y+.45,-y,3.1,.16,1.7,A,[.50,.38,.26,FL]);for(const s of[-.7,.7])W.box(x-Math.sin(A)*s,L.y-.4,-(y+Math.cos(A)*s),.18,2,.18,A,[.36,.27,.19,FL])}for(let k=0;k<3;k++)W.box(b[0]+2.4,L.y+.45,-(b[1]+.7),4.4,.18,4.4,A+k*.524,[.52,.40,.27,FL]);W.box(b[0]+2.4,L.y+2,-(b[1]+.7),.1,3,.1,0,[.15,.15,.16,FL]);
    // kıyı taşları
    const r=rng(9);for(const l of ground.lakes){if(!l.big)continue;const P=l.P;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let t=0;t<d;t+=1.1+r()*1.6){const o=r()*1.8-.6,nx=(q[1]-p[1])/d,nz=-(q[0]-p[0])/d,x=p[0]+(q[0]-p[0])*t/d+nx*o,z=p[1]+(q[1]-p[1])*t/d+nz*o,s=.35+r()*r()*1.1,c=.38+r()*.25;W.box(x,Math.max(l.y-.12,ground.h(x,z)-.05)+s*.12,z,s*1.3,s*.6,s,r()*3,[c,c*.97,c*.90,ST])}}}
    // banklar
    for(let i=0;i<9;i++){const t=i/8,x=lerp(-281,-247,t)+3,y=lerp(300,175,t),g=sf(x,y),A2=-1.3;W.box(x,g+.45,-y,1.8,.07,.45,A2,[.45,.30,.18,FL]);W.box(x-.2,g+.75,-y,1.8,.4,.06,A2,[.45,.30,.18,FL]);for(const s of[-.7,.7])W.box(x+Math.cos(A2)*s,g+.2,-(y+Math.sin(A2)*s),.08,.45,.4,A2,[.12,.12,.13,FL]);col.circle(x,-y,.5)}}
  // çeşme
  {const x=241,y=27,g=gy(x,y);const n=28;for(let i=0;i<n;i++){const a=(i+.5)/n*6.2832;W.box(x+Math.cos(a)*7.1,g+.42,-(y+Math.sin(a)*7.1),.55,.9,1.66,-a+0,[.80,.79,.76,ST])}for(let k=0;k<3;k++)W.box(x,g+.5+k*.55,-y,2.4-k*.7,.5,2.4-k*.7,k*.4,[.8,.79,.76,ST]);for(let i=0;i<12;i++){const a=i/12*6.2832;col.seg(x+Math.cos(a)*7.4,-(y+Math.sin(a)*7.4),x+Math.cos(a+.5236)*7.4,-(y+Math.sin(a+.5236)*7.4))}
    for(let i=0;i<7;i++){const a=.35+i*.82;umbrella(W,x+Math.cos(a)*13.5,sf(x+Math.cos(a)*13.5,y+Math.sin(a)*13.5),y+Math.sin(a)*13.5,i%2?[.55,.06,.07]:[.22,.22,.2]);col.circle(x+Math.cos(a)*13.5,-(y+Math.sin(a)*13.5),.6)}}
  // ana kapı: kulübe önü kollu bariyerler (açık)
  for(const[x,y,a,s]of[]){const g=gy(x,y);W.box(x,g+.55,-y,.42,1.1,.42,a,[.9,.55,.05,FL]);for(let k=0;k<8;k++){const t=.35+k*.5;W.box(x+Math.cos(a+1.57*s)*t*.25,g+1+t*.96,-(y+Math.sin(a+1.57*s)*t*.25),.09,.5,.12,a,[...(k%2?[.75,.05,.04]:[.94,.94,.93]),FL])}col.circle(x,-y,.35)}
  // futbol stadyumu tribünü ve ışık direkleri, halı saha direkleri
  const mast=(x,y,h,c)=>{if(ground.dA(x,-y)<.8)return;const g=gy(x,y);W.box(x,g+h/2,-y,.34,h,.34,.4,[...c,FL]);W.box(x,g+h,-y,2.8,1.1,.25,.2,[.55,.56,.57,FL]);W.box(x,g+h-.1,-y+.16,2.6,.9,.1,.2,[.95,.95,.9,FL]);col.circle(x,-y,.3)};
  for(const P of m.pitch){const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cy=P.reduce((s,p)=>s+p[1],0)/P.length;if(cy>1000)continue;const big=cy>300&&cx>-100;P.slice(0,4).forEach((p,i)=>{const q=P[(i+1)%4],o=big?1.09:1.07;mast(cx+(p[0]-cx)*o,cy+(p[1]-cy)*o,big?19:11,big?[.6,.61,.62]:[.80,.66,.30]);if(!big)mast(cx+((p[0]+q[0])/2-cx)*1.12,cy+((p[1]+q[1])/2-cy)*1.12,11,[.80,.66,.30])});
    if(big){const A=Math.atan2(345-485,1165-1200);const px=(a,b)=>[-235.6+(a-620)*.509,344+(443-b)*.509],s0=px(1192,432),s1=px(1203,488),L=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]),a=Math.atan2(s1[1]-s0[1],s1[0]-s0[0]),x=(s0[0]+s1[0])/2,y=(s0[1]+s1[1])/2,g=gy(x,y),n=[-Math.sin(a),Math.cos(a)];for(let k=0;k<5;k++){W.box(x+n[0]*k*.85,g+.25+k*.42,-(y+n[1]*k*.85),L,.5+k*.42,.85,a,[.82,.82,.80,FL]);for(let t=-L/2+.5;t<L/2;t+=.62)W.box(x+n[0]*(k*.85+.1)+Math.cos(a)*t,g+.62+k*.63,-(y+n[1]*(k*.85+.1)+Math.sin(a)*t),.42,.3,.4,a,[...(k%2?[.05,.2,.5]:[.9,.9,.9]),FL])}}}
  // Hangar durağındaki servis otobüsleri
  for(const[x,y,a]of[[-60.4,-338.4,1.35],[-64.4,-337.6,1.35]]){const g=gy(x,y),c=Math.cos(a),s=Math.sin(a),b=(u,h,v,sx,sy,sz,cl)=>W.box(x+u*c-v*s,g+h,-(y+u*s+v*c),sx,sy,sz,a,[...cl,FL]);if(!parcaVar()){b(0,1.75,0,11.6,2.6,2.5,[.92,.92,.91]);b(0,2.15,0,11.4,1.05,2.54,[.04,.05,.06]);b(5.72,1.9,0,.2,1.7,2.3,[.04,.05,.06]);b(0,.9,0,11.62,.25,2.53,[.05,.2,.5]);for(const u of[-3.6,3.9])for(const v of[-1.1,1.1])b(u,.5,v,1,1,.32,[.03,.03,.03]);b(0,3.15,0,3,.3,1.6,[.85,.85,.85])}signs.add('SABANCI ÜNİVERSİTESİ',[x+s*1.29,g+(parcaVar()?1.2:1.35),y-c*1.29],[s,-c],6,.42,{fg:'#1a3c7a'});signs.add('SABANCI ÜNİVERSİTESİ',[x-s*1.29,g+(parcaVar()?1.2:1.35),y+c*1.29],[-s,c],6,.42,{fg:'#1a3c7a'});for(const u of[-4,-1.3,1.3,4])col.circle(x+u*c,-(y+u*s),1.35)}
  // enerji nakil hattı direkleri
  for(const[x,y]of m.pylon||[]){const g=gy(x,y),H=34,c=[.52,.54,.55,FL];for(let k=0;k<11;k++){const t=k/11,w=lerp(6.4,1.1,Math.min(1,t*1.25)),w2=lerp(6.4,1.1,Math.min(1,(k+1)/11*1.25)),h=g+t*H;for(const[sx,sz]of[[1,1],[1,-1],[-1,1],[-1,-1]])W.box(x+sx*(w+w2)/4,h+H/22,-(y+sz*(w+w2)/4),.16,H/11+.1,.16,0,c);for(const s of[1,-1]){W.box(x,h+.1,-(y+s*w/2),w,.09,.09,0,c);W.box(x+s*w/2,h+.1,-y,.09,.09,w,0,c)}}for(const[h,w]of[[22,11],[27,9],[32,6]])W.box(x,g+h,-y,w,.3,.3,.5,c);col.circle(x,-y,3)}
}
