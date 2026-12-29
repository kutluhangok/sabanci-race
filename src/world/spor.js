// Spor Merkezi'nin oynanan eşyaları (potalar, toplar, serbest ağırlık köşesi) ve Fasshane'deki tavla masası.
// ic/spor-merkezi.js ve ic/fasshane.js tek satırla çağırır. Kendi rastgele dizisini kullanır, öbür mekânlardaki insanlar yer değiştirmez.
import * as THREE from 'three';
import {Geo,rng} from '../core.js';
import {A,FL} from './people.js';
import {CR,CH,TR,PANO} from '../oyun/basket-fizik.js';
const BLK=[.03,.03,.035,8],STEEL=[.62,.63,.64,8],TUR=[.86,.30,.06,0],MAVI=[.05,.14,.42,8],TAU=Math.PI*2;
const NO=FL.SKIRT|FL.HOOD|FL.PUFF|FL.PRINT|FL.STRIPE|FL.BAG|FL.PACK|FL.GLASS|FL.CUP|FL.CAP;
/** C.add rastgele dizisini kaydırmadan kişi ekle */
const ayri=(C,t,f)=>{const e=C.r,b=C.bal;C.r=rng(t);try{return f()}finally{C.r=e;C.bal=b}};
/** top: turuncu küre, siyah dikişler */
function kure(G,x,y,z,r,n=26){const D=1.9/n,P=(i,j)=>{const a=i/n*TAU,b=j/(n/2)*Math.PI;return[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]};for(let i=0;i<n;i++)for(let j=0;j<n/2;j++){const q=[P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j)],m=P(i+.5,j+.5),dik=Math.abs(m[1])<D||Math.abs(m[0])<D||Math.abs(Math.abs(m[2])-.62-.25*m[1]*m[1])<D*.8;G.quad(...q.reverse().map(p=>[x+p[0]*r,y+p[1]*r,z+p[2]*r]),m,[[0,0],[.1,0],[.1,.1],[0,.1]],dik?[.05,.03,.02,0]:[.80,.30,.07,0])}}
/** z ekseni boyunca silindir */
function silindir(G,x,y,z,r,l,c,n=20){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t,s)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,z+s*l/2],m=(a+b)/2;G.quad(p(a,-1),p(b,-1),p(b,1),p(a,1),[Math.cos(m),Math.sin(m),0],[[0,0],[.1,0],[.1,l],[0,l]],c);for(const s of[-1,1]){const k=G.count;for(const q of[[x,y,z+s*l/2],p(a,s),p(b,s)])G.vert(...q,0,0,s,q[0],q[1],c);G.i.push(k,s>0?k+1:k+2,s>0?k+2:k+1)}}}
const orgu=(b,mat,g)=>{const G=new Geo;b(G);const m=new THREE.Mesh(G.build(),mat);m.userData.dyn=1;m.castShadow=m.receiveShadow=true;g.add(m);return m};
/** f çerçevesindeki (u,v,z) -> sahne */
const yer=(f,u,v,z)=>{const p=f.at(u,v);return[p[0],f.h+z,-p[1]]};
/** iki pota: direk çizginin gerisinde, çember gerçek ölçüde sahanın içinde. cu, cv: sahanın ortası */
export function potalar(S,f,R,cu,cv,mat){const N=[];for(const s of[-1,1]){const v=cv+s*14.9,vc=cv+s*12.4,vp=vc-s*PANO.d;
    f.box(cu,1.65,v+s*1,.22,3.3,.22,MAVI);f.box(cu,.35,v+s*1.2,1.4,.7,2,[.05,.14,.42,7]);const L=Math.abs(v+s*1-vp)-.04;f.box(cu,3.30,(v+s*1+vp)/2,.14,.16,L,MAVI);f.box(cu,3.62,(v+s*1+vp)/2,.08,.08,L,MAVI);f.solid(cu-.7,v+Math.min(0,s*2.2),cu+.7,v+Math.max(0,s*2.2));
    const y=(PANO.h0+PANO.h1)/2;f.box(cu,y,vp+s*.025,PANO.x*2,PANO.h1-PANO.h0,.05,[.93,.94,.95,0]);const on=vp-s*.006,K=[.75,.12,.08,0];for(const q of[-1,1]){f.box(cu+q*.285,3.32,on,.045,.45,.012,K);f.box(cu,3.32+q*.21,on,.6,.045,.012,K);f.box(cu+q*(PANO.x-.02),y,on,.04,PANO.h1-PANO.h0,.012,MAVI);f.box(cu,y+q*(.505),on,PANO.x*2,.04,.012,MAVI)}
    for(let i=0;i<24;i++){const a=(i+.5)/24*TAU;f.box(cu+Math.cos(a)*(CR+.009),CH,vc+Math.sin(a)*(CR+.009),.018,.018,.064,TUR,a)}f.box(cu,CH-.01,vc+s*(CR+.07),.13,.03,.15,TUR);
    // file: çemberin merkezinden sarkar, sayı olunca oyun oynatır
    const P=[],n=12,H=4;for(let j=0;j<H;j++)for(let i=0;i<n;i++){const q=(k,m)=>{const r=CR-.012-.10*Math.pow(m/H,.7),a=(k+m*.5)/n*TAU;return[Math.cos(a)*r,-.42*m/H,Math.sin(a)*r]};P.push(...q(i,j),...q(i,j+1),...q(i+1,j),...q(i,j+1))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const m=new THREE.LineSegments(g,potalar.m??=new THREE.LineBasicMaterial({color:0xf2f2ee}));m.position.set(...yer(f,cu,vc,CH));m.userData.dyn=1;S.g.add(m);N.push(m)}
  // kenarda top arabası
  const u=cu-9.4,v=cv+4;for(const z of[.35,.85])for(const s of[-1,1])f.box(u+s*.13,z,v,.03,.03,1.5,STEEL);for(const s of[-1,1])for(const q of[-1,1])f.box(u+q*.16,.5,v+s*.75,.04,1,.04,MAVI);for(const z of[.35,.85])for(let i=0;i<5;i++)if(z>.5||i!==2)kure(S.w,...yer(f,u,v-.56+i*.28,z+TR+.04),TR,18);f.solid(u-.25,v-.8,u+.25,v+.8);f.shade(u,v,.9,1.9);
  const top=orgu(G=>kure(G,0,0,0,TR,48),mat,S.g);top.visible=false;R.basket={f,cu,vc:cv+12.4,top,file:N[1],hy:R.y}}
const HALTER=(G,l,W)=>{silindir(G,0,0,0,.016,l,STEEL,10);for(const s of[-1,1]){let z=l/2-.36;for(const[r,w,c]of W){silindir(G,0,0,s*z,r,w,c);z+=w+.012}silindir(G,0,0,s*z,.030,.05,STEEL,10)}};
/** fitness salonunun ucundaki boş köşe: bench press sehpası ve squat askısı */
export function agirlik(S,f,R,C,mat){const KZ=[.62,.07,.05,8],SI=[.05,.05,.055,8],MV=[.05,.16,.50,8];
  // yerel çerçeve: +u kişinin önü (salona bakar), v halterin ekseni
  const kose=(u,v)=>S.fr(...f.at(u,v),f.a-Math.PI/2);
  S.slab([f.at(21.4,28.7),f.at(31.2,28.7),f.at(31.2,32.8),f.at(21.4,32.8)],.028,[.13,.13,.14,13]);
  const b=kose(28.4,30.9);b.box(-.12,.42,0,1.30,.10,.30,[.62,.10,.07,7]);b.box(-.12,.34,0,1.24,.06,.24,BLK);for(const x of[-.62,.42])for(const s of[-1,1])b.box(x,.17,s*.12,.05,.34,.05,STEEL);for(const s of[-1,1]){b.box(-.74,.56,s*.56,.07,1.12,.07,STEEL);b.box(-.70,1.06,s*.56,.14,.05,.05,BLK);b.box(-.74,.03,s*.56,.6,.06,.07,STEEL)}b.box(-.74,.30,0,.05,.05,1.1,STEEL);b.shade(-.1,0,2.2,1.6);b.solid(-.85,-.62,.6,.62);
  const q=kose(24.2,31.1);for(const s of[-1,1]){q.box(-.42,1.05,s*.60,.08,2.1,.08,STEEL);q.box(-.33,1.40,s*.60,.16,.05,.05,BLK);q.box(-.42,.03,s*.60,1.1,.06,.09,STEEL)}q.box(-.42,2.08,0,.08,.08,1.28,STEEL);q.shade(-.2,0,1.8,1.8);for(const s of[-1,1])q.solid(-.5,s*.60-.06,-.3,s*.60+.06);
  for(const[u,v]of[[30.6,32.2],[22.2,32.3]]){const w=kose(u,v);w.box(0,.35,0,.10,.7,.5,STEEL);const m=orgu(G=>{for(let i=0;i<4;i++)silindir(G,(i%2?.17:-.17),.23-.02*i,(i<2?-1:1)*.12,.20-.02*i,.035,[SI,KZ,MV,SI][i],18)},mat,S.g);m.position.set(...yer(w,0,0,0));m.rotation.y=w.a}
  const h=(k,W,x,y)=>{const m=orgu(G=>HALTER(G,2.1,W),mat,S.g);m.rotation.y=k.a;const g=(X,Y)=>m.position.set(...yer(k,X,0,Y));g(x,y);return{m,k,g,x0:x,y0:y}};
  R.gym={f,y:R.y,bench:h(b,[[.21,.035,MV],[.17,.03,SI]],-.66,1.105),squat:h(q,[[.225,.04,KZ],[.225,.035,SI]],-.30,1.445)};
  ayri(C,911,()=>f.man(26.3,31.9,-Math.PI/2+.35,{an:A.CROSS,no:NO,top:0x14306e,bot:0x15161a}))}
/** Fasshane'de iki sandalyeli tavla masası; karşı sandalyede bekleyen biri */
export function tavlaMasa(S,f,C,chair){const u=.75,v=4.15,WD=[.40,.22,.11,6],K=[.30,.14,.06,6],AC=[.80,.60,.36,1],T1=[.92,.80,.60,0],T2=[.36,.13,.06,0];f.box(u,.72,v,.78,.04,.78,WD);f.box(u,.36,v,.07,.70,.07,BLK);f.box(u,.02,v,.45,.03,.45,BLK);f.shade(u,v,1.5,1.5);f.circ(u,v,.38,{ped:0});chair(f,u,v-.66,Math.PI/2);chair(f,u,v+.66,-Math.PI/2);
  f.box(u,.752,v,.60,.022,.52,K);for(const s of[-1,1]){f.box(u+s*.146,.766,v,.262,.006,.47,AC);for(const e of[-1,1])for(let i=0;i<6;i++)for(let j=0;j<3;j++)f.box(u+s*.146+(i-2.5)*.042,.770,v+e*(.205-j*.055),.030-j*.009,.003,.055,(i+(e>0?1:0))%2?T1:T2)}
  for(const s of[-1,1])f.box(u+s*.29,.775,v,.02,.03,.52,K);for(const s of[-1,1])f.box(u,.775,v+s*.25,.60,.03,.02,K);f.box(u,.775,v,.022,.026,.50,K);
  for(const[x,z,n,c]of[[.25,.215,4,0],[-.02,.215,2,1],[-.25,-.215,4,1],[.10,-.215,3,0],[.04,.215,3,0],[-.17,-.215,2,1]])for(let i=0;i<n;i++){const p=f.at(u+x,v+z-Math.sign(z)*i*.037);silindirDik(S.w,p[0],f.h+.772,-p[1],.0165,.011,c?[.30,.10,.07,0]:[.93,.88,.74,0])}
  f.box(u-.09,.782,v+.02,.018,.018,.018,[.96,.95,.90,0],.4);f.box(u-.14,.782,v-.03,.018,.018,.018,[.96,.95,.90,0],1.1);
  for(const[x,z]of[[.34,-.31],[-.34,.31]]){const p=f.at(u+x,v+z);silindirDik(S.w,p[0],f.h+.742,-p[1],.045,.010,[.90,.90,.88,2]);silindirDik(S.w,p[0],f.h+.752,-p[1],.022,.075,[.55,.13,.03,8])}
  ayri(C,417,()=>f.man(u,v+.66,-Math.PI/2,{an:A.SIT,no:NO,top:0x5b2f92}))}
/** dik silindir (taş, çay bardağı); y tabanı */
function silindirDik(G,x,y,z,r,h,c,n=12){for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,m=(a+b)/2,p=(t,k)=>[x+Math.cos(t)*r,y+k*h,z+Math.sin(t)*r];G.quad(p(b,0),p(a,0),p(a,1),p(b,1),[Math.cos(m),0,Math.sin(m)],[[0,0],[.1,0],[.1,h],[0,h]],c);const k=G.count;for(const q of[[x,y+h,z],p(b,1),p(a,1)])G.vert(...q,0,1,0,q[0],q[2],c);G.i.push(k,k+1,k+2)}}
