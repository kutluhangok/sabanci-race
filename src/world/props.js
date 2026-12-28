import {KUBBE,CIZGI} from '../marka.js';
// Yol çizgileri, lambalar, bariyerler, çitler, saha çizgileri, park etmiş araçlar ve rotaya özel yarış donanımı
import * as THREE from 'three';
import {U,patch,Geo,rng,canvasTex,inPoly,segDist} from '../core.js';
import {START} from './track.js';
import {parkedCars} from '../car/model.js';
import {ARAC_RENK,parcaVar} from './parca.js';
import {Park} from '../car/park.js';
import {buildLambalar} from './lamba.js';
import {buildKaleler} from './kale.js';
const vc=(key,rough='.55',metal='0.')=>patch(new THREE.MeshStandardMaterial({side:THREE.DoubleSide}),{key,v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;']],f:[['#include <common>','#include <common>\nvarying vec4 vC; uniform float uLit;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;'],['#include <roughnessmap_fragment>',`float roughnessFactor=${rough};`],['#include <metalnessmap_fragment>',`float metalnessFactor=${metal};`],['#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.78,.48)*step(1.5,vC.a)*uLit*(vC.a>2.5?3.2:14.); // 2: küçük ve çok parlak ampul, 3: büyük ve yumuşak küre']]});
let PROP;const propMat=()=>PROP??=vc('prop');
/** çizgi boyunca eşit aralıklı noktalar */
function walk(P,step,fn){let acc=0,s=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];while(acc<=l){fn(a[0]+u[0]*acc,a[1]+u[1]*acc,u[0],u[1],s+acc);acc+=step}acc-=l;s+=l}}
class Cells{constructor(s=180){this.m=new Map();this.s=s}at(x,z){const k=Math.floor(x/this.s)+','+Math.floor(z/this.s);let g=this.m.get(k);if(!g)this.m.set(k,g=new Geo);return g}build(scene,mat,cast){for(const g of this.m.values()){if(!g.count)continue;const me=new THREE.Mesh(g.build(),mat);me.castShadow=!!cast;me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}}}

export function buildProps(scene,m,G,col,rooms){
  const r=rng(21),mark=new Cells,stat=new Cells,yikim=scene.userData.yikim;
  const W=[.80,.80,.78,0],Y=[.85,.56,.06,0];
  // --- zemine boyanan çizgi: (x,y) kuzey yukarı
  const strip=(ax,ay,bx,by,w,c)=>{const l=Math.hypot(bx-ax,by-ay);if(l<.05)return;const n=Math.max(1,Math.ceil(l/2.2)),ux=(bx-ax)/l,uy=(by-ay)/l,px=-uy*w/2,py=ux*w/2,g=mark.at(ax,-ay);for(let i=0;i<n;i++){const x0=ax+ux*l*i/n,y0=ay+uy*l*i/n,x1=ax+ux*l*(i+1)/n,y1=ay+uy*l*(i+1)/n,q=(x,y)=>[x,G.h(x,-y)+.014,-y];g.quad(q(x0-px,y0-py),q(x1-px,y1-py),q(x1+px,y1+py),q(x0+px,y0+py),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],c)}};
  const inJ=(x,y,w,o=0)=>{const d=G.dA(x,-y);return d>-.15||d<-(w/2-Math.abs(o)+.75)};
  for(const R of m.roads){if(R.k===9)continue;const w=R.w,P=R.p;
    const lane=(o,on,off,wd,c=W)=>walk(P,on+off,(x,y,ux,uy)=>{const ax=x-uy*o,ay=y+ux*o,bx=ax+ux*on,by=ay+uy*on;if((w<8.9||R.c)&&(inJ(x,y,w)||inJ(x+ux*on,y+uy*on,w)))return;if(G.dA(ax,-ay)>-.12||G.dA(bx,-by)>-.12)return;strip(ax,ay,bx,by,wd,c)});
    if(R.k===3){for(const o of[-3.6,0,3.6])lane(o-.9,3,6,.14);for(const o of[-6.6,5.4])lane(o,8,0,.18)}
    else if(R.h==='trunk'){lane(0,3,5,.13);lane(-w/2+.55,6,0,.14);lane(w/2-.55,6,0,.14)}
    else if(R.k===2){if(w>8)lane(0,3,5,.13);lane(-w/2+.35,5,0,.12);lane(w/2-.35,5,0,.12)}
    else if(R.h==='tertiary'){if(P[0][1]>400)lane(0,3,4.5,.12)}
    else if(R.h==='unclassified'&&!R.o&&(R.c||P[0][1]<900))lane(0,3,4.5,.12)}
  // yaya geçitleri: yaya yollarının araç yollarını kestiği yerler
  const seen=[];for(const f of m.foot){if(f.k==='steps')continue;for(const R of m.roads){if(!R.c||R.k||R.w<7)continue;for(let i=0;i+1<R.p.length;i++){const a=R.p[i],b=R.p[i+1];for(let j=0;j+1<f.p.length;j++){const c=f.p[j],d=f.p[j+1],rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],q=rx*sy-ry*sx;if(Math.abs(q)<1e-9)continue;const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/q,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/q;if(t<0||t>1||u<-.15||u>1.15)continue;const x=a[0]+rx*t,y=a[1]+ry*t;if(seen.some(p=>Math.hypot(p[0]-x,p[1]-y)<14))continue;seen.push([x,y]);const l=Math.hypot(rx,ry),ux=rx/l,uy=ry/l;
    for(let o=-R.w/2+.45;o<=R.w/2-.4;o+=1)strip(x-uy*o-ux*1.6,y+ux*o-uy*1.6,x-uy*o+ux*1.6,y+ux*o+uy*1.6,.5,W)}}}}
  // --- otoparklar: çizgili yerler ve araçlar
  const cars=scene.userData.cars=[],npc=scene.userData.npc=parcaVar()?[[-60.4,-338.4],[-64.4,-337.6]].map(([x,y])=>({ad:'otobus',x,y,a:1.35})):[],noPark=scene.userData.noPark||[],cols=[0xe8e8e6,0xe8e8e6,0xd9dadb,0x9da1a5,0x2a2c30,0x101113,0x1d3d73,0x7a1214,0x4b5a50,0xb9b4a8];
  const put=(x,y,a,kind,color)=>{if(!color&&noPark.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]))return;const z=-y,h=(u,v)=>G.h(x+Math.cos(a)*u-Math.sin(a)*v,-(y+Math.sin(a)*u+Math.cos(a)*v)),gp=(h(1.3,0)-h(-1.3,0))/2.6,gr=(h(0,.8)-h(0,-.8))/1.6;const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-Math.atan(-gr)*-1,a,Math.atan(gp),'YZX')).setPosition(x,h(0,0),z),k=color??cols[r()*cols.length|0];if(npc.some(o=>o.ad==='otobus'&&Math.abs((x-o.x)*Math.cos(o.a)+(y-o.y)*Math.sin(o.a))<8&&Math.abs((y-o.y)*Math.cos(o.a)-(x-o.x)*Math.sin(o.a))<3.6))return;
    // otoparktaki araçların küçük bir bölümü NPC aracı olur; seçim yere bağlıdır, öbür araçların sırası değişmez
    const f=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;if(color===undefined&&parcaVar()&&f<.06&&y<480&&y>-400)npc.push({ad:f<.025?'minibus':f<.048?'kargo':'kamyonet',x,y,a,c:ARAC_RENK[f*1e4%ARAC_RENK.length|0]});else cars.push({kind,m:M,color:k,x,z,psi:-a})}; // engel daireleri: src/car/park.js
  const cell=new Map();for(const R of m.roads)if(R.k!==9)for(let i=0;i+1<R.p.length;i++){const a=R.p[i],k=Math.floor(a[0]/14)*8192+Math.floor(a[1]/14);cell.has(k)?cell.get(k).push([a,R.p[i+1],R.w]):cell.set(k,[[a,R.p[i+1],R.w]])}
  const near=(x,y,d)=>{const u=Math.floor(x/14),v=Math.floor(y/14);for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++)for(const[a,b,w]of cell.get(i*8192+j)||[]){if(Math.abs(a[0]-x)>14||Math.abs(a[1]-y)>14)continue;if(segDist(x,y,a,b)<w/2+d)return true}return false};
  for(const P of m.parking){let bl=0,A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>bl){bl=l;A=Math.atan2(b[1]-a[1],b[0]-a[0])}}
    const c=Math.cos(A),s=Math.sin(A),us=P.map(p=>p[0]*c+p[1]*s),vs=P.map(p=>-p[0]*s+p[1]*c),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),X=(u,v)=>[u*c-v*s,u*s+v*c],camp=P[0][1]<480&&P[0][1]>-400,ok=(u,v)=>{const q=X(u,v);return inPoly(...q,P)};
    const rows=[];const D=v1-v0;if(D<9)rows.push([v0+.2,1]);else for(let v=v0+.3;v+4.8<=v1+.2;){rows.push([v,1]);v+=4.8+6.2;if(v+4.8<=v1+.2){rows.push([v,-1]);v+=4.9}}
    for(const[v,dir]of rows){let run=null;for(let u=u0+.4;u+2.5<=u1;u+=2.5){const C=[[u+.1,v+.2],[u+2.4,v+.2],[u+2.4,v+4.6],[u+.1,v+4.6],[u+1.25,v+2.4]];const good=C.every(q=>ok(...q))&&C.every(q=>!near(...X(...q),.75));if(!good){run=null;continue}
      const a=X(u,v),b=X(u,v+4.8),sv=(m.servis||[]).some(S=>inPoly(...X(u+1.25,v+2.4),S))/* servis avlusu: çizgi ve araç yok, sıradaki araçlar değişmesin diye rastgele sayılar yine çekilir */;if(!run&&!sv)strip(...a,...b,.1,W);const a2=X(u+2.5,v),b2=X(u+2.5,v+4.8);if(!sv)strip(...a2,...b2,.1,W);run=sv?null:1;if(r()<(camp?.40:.30)){if(sv){for(let i=0;i<5;i++)r();continue}const q=X(u+1.25,v+2.4+(r()-.5)*.4);put(q[0],q[1],A+Math.PI/2+(r()<.4?Math.PI:0)+(r()-.5)*.04,r()<.55?'hatch':'sedan')}}}}
  // halka yoldaki çapraz park cepleri (tools/build-map.py CEPLER)
  for(const C of m.cep||[])C.forEach((q,i)=>{strip(...q,.1,W);const n=C[i+1];if(!n||r()>.58)return;const a=Math.atan2(q[3]-q[1],q[2]-q[0]);put((q[0]+n[2])/2+(r()-.5)*.2,(q[1]+n[3])/2+(r()-.5)*.2,a+(r()<.85?0:Math.PI)+(r()-.5)*.04,r()<.55?'hatch':'sedan')});
  // ana kapının içi: iki yandaki boş park yerleri (yalnız çizgi, araç yok; yarış ve trafik buradan geçiyor)
  for(const[ax,ay,bx,by,sd]of[[-372,-199,-332,-156,-1],[-352,-209,-322,-177,1],[-346,-215,-316,-183,-1]]){const l=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/l,uy=(by-ay)/l,nx=-uy*sd,ny=ux*sd;for(let t=0;t<=l;t+=2.5){const x=ax+ux*t,y=ay+uy*t;let ok=true;for(let k=0;k<=5;k++)if(G.dA(x+nx*k,-(y+ny*k))>-.15)ok=false;if(ok)strip(x,y,x+nx*4.8,y+ny*4.8,.1,W)}}
  // mahallede yol kenarına park etmiş araçlar
  for(const R of m.roads){if(R.h!=='residential'||R.p[0][1]<960||R.p[0][0]>250||R.p[0][0]<-470)continue;walk(R.p,7,(x,y,ux,uy,s)=>{if(r()>.24||s<9)return;const o=R.w/2-1.02,ax=x-uy*o,ay=y+ux*o;if(inJ(x,y,R.w)||inJ(x+ux*6,y+uy*6,R.w)||inJ(x-ux*6,y-uy*6,R.w))return;if(m.roads.some(Q=>Q!==R&&Q.p.some((p,i)=>i&&segDist(ax,ay,Q.p[i-1],p)<Q.w/2+1.9)))return;if(m.routes.some(t=>t.p.some(p=>Math.abs(p[0]-ax)<7&&Math.abs(p[1]-ay)<7)))return;put(ax,ay,Math.atan2(uy,ux)+Math.PI,r()<.6?'hatch':'sedan')})}
  for(const q of scene.userData.extraCars||[])put(...q);
  const parked=scene.userData.parked=parkedCars(scene,cars);parked.park=new Park(col,G,cars,parked);
  // --- lambalar, banklar ve gece ışığı
  const isik=scene.userData.lamba=buildLambalar(scene,m,G,col,{walk,yikim,mat:propMat(),rooms});
  // --- otoyol bariyeri
  for(const l of m.rail||[]){for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,d=Math.hypot(b[0]-a[0],b[1]-a[1]),A=Math.atan2(b[1]-a[1],b[0]-a[0]);if(d<.3)continue;const g=stat.at(x,-y),ha=G.h(a[0],-a[1]),hb=G.h(b[0],-b[1]),n=[-Math.sin(A),0,-Math.cos(A)];for(const[h0,h1,c]of[[.5,.62,.62],[.62,.68,.42],[.68,.80,.62]])g.quad([a[0],ha+h0,-a[1]],[b[0],hb+h0,-b[1]],[b[0],hb+h1,-b[1]],[a[0],ha+h1,-a[1]],n,[[0,0],[1,0],[1,1],[0,1]],[c,c*1.02,c*1.03,0]);for(let k=0;k<d;k+=4){const t=k/d;g.box(a[0]+(b[0]-a[0])*t,ha+(hb-ha)*t+.38,-(a[1]+(b[1]-a[1])*t),.1,.8,.1,A,[.5,.51,.52,0])}col.seg(a[0],-a[1],b[0],-b[1])}}
  // --- harita sınırı: yol çalışması bariyeri ve görünmez duvar
  for(const[x,y,a,w]of m.closed){if(G.south&&w===9.5&&y<-620)continue;const c=Math.cos(a),s=Math.sin(a),n=Math.ceil((w+2)/2);for(let i=0;i<=n;i++){const o=-w/2-1+(w+2)*i/n,X=x-s*o,Yy=y+c*o,h=G.h(X,-Yy),g=stat.at(X,-Yy);g.box(X,h+.16,-Yy,.62,.32,1.9,a,i%2?[.80,.80,.78,0]:[.62,.04,.03,0]);g.box(X,h+.58,-Yy,.24,.56,1.9,a,i%2?[.80,.80,.78,0]:[.62,.04,.03,0])}}
  {const[bx,by,gx,gy]=m.box,a=bx+11,b=bx+gx-11,c=-(by+11),d=-(by+gy-11),Y={yumusak:1};// güneye çıkan iki yol açık
    const gap=G.south?m.roads.filter(R=>R.w===9.5&&R.p.some(p=>p[1]<by+1)).map(R=>{const P=R.p[0][1]<by+1?R.p:[...R.p].reverse(),e=P[0],f=P.find(p=>p[1]>by+22),t=(by+11-e[1])/(f[1]-e[1]),x=e[0]+(f[0]-e[0])*t,l=Math.hypot(f[0]-e[0],f[1]-e[1]),q=R.w/2*l/(f[1]-e[1]);for(const s of[-1,1])col.seg(x+s*q,c,e[0]+s*q,-by+.5,Y);return[x-q,x+q]}).sort((p,q)=>p[0]-q[0]):[];let g0=a;for(const[u,v]of gap){col.seg(g0,c,u,c,Y);g0=v}col.seg(g0,c,b,c,Y);col.seg(a,d,b,d,Y);col.seg(a,c,a,d,Y);col.seg(b,c,b,d,Y)}
  // --- saha çizgileri ve kaleler, file çitler
  const fence=[];
  for(const P of m.pitch){if(P.length<4||P[0][1]>1000)continue;const C=[0,1].map(k=>P.slice(0,4).reduce((s,p)=>s+p[k],0)/4),big=C[0]>-100,sh=k=>P.slice(0,4).map(p=>[C[0]+(p[0]-C[0])*k,C[1]+(p[1]-C[1])*k]),Q=sh(big?.93:.91);let e=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])>Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1])?0:1;const q=i=>Q[(i+e)%4],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],B=(u,v)=>mix(mix(q(0),q(1),u),mix(q(3),q(2),u),v);
    const ln=(a,b)=>{const y0=mark;strip3(B(...a),B(...b))};function strip3(a,b){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/6),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,g=mark.at(a[0],-a[1]),o=.055;for(let i=0;i<n;i++){const p=mix(a,b,i/n),z=mix(a,b,(i+1)/n),f=(x,y)=>[x,G.h(x,-y)+.095,-y];g.quad(f(p[0]+uy*o,p[1]-ux*o),f(z[0]+uy*o,z[1]-ux*o),f(z[0]-uy*o,z[1]+ux*o),f(p[0]-uy*o,p[1]+ux*o),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],W)}}
    ln([0,0],[1,0]);ln([1,0],[1,1]);ln([1,1],[0,1]);ln([0,1],[0,0]);ln([.5,0],[.5,1]);const Lx=Math.hypot(q(1)[0]-q(0)[0],q(1)[1]-q(0)[1]),Ly=Math.hypot(q(3)[0]-q(0)[0],q(3)[1]-q(0)[1]),R0=big?9.15:4.5;for(let i=0;i<28;i++){const a=i/28*6.2832,b=(i+1)/28*6.2832;ln([.5+Math.cos(a)*R0/Lx,.5+Math.sin(a)*R0/Ly],[.5+Math.cos(b)*R0/Lx,.5+Math.sin(b)*R0/Ly])}
    for(const s of[0,1]){const f=u=>s?1-u:u,pd=(big?16.5:7)/Lx,ph=(big?20:7.5)/Ly;ln([f(0),.5-ph],[f(pd),.5-ph]);ln([f(pd),.5-ph],[f(pd),.5+ph]);ln([f(pd),.5+ph],[f(0),.5+ph]);const gw=(big?3.66:2.2),gh=big?2.44:2.1,A=Math.atan2(q(1)[1]-q(0)[1],q(1)[0]-q(0)[0]);const p0=B(f(0),.5-gw/Ly),p1=B(f(0),.5+gw/Ly),c=mix(p0,p1,.5);(m.goals??=[]).push({c,a:s?A:A+Math.PI,hw:gw,gh,h:G.h(c[0],-c[1])+.07})}
    const F=sh(big?1.05:1.03);for(let i=0;i<4;i++){const a=F[i],b=F[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),H=big?3:6;/* uzun kenarlarda 3 metrelik yaya girişi */if((i+e)%2===0){fence.push([a,mix(a,b,.36-1.5/l),H,0],[mix(a,b,.36+1.5/l),b,H,0])}else fence.push([a,b,H,0])}}
  buildKaleler(scene,m.goals||[],col);
  // kampüs çevre çiti
  {const P=m.campus;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/6));for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];let bad=false;for(let t=0;t<=1;t+=.25){const x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;if(G.dA(x,-y)<2||G.c(x,-y)&(1|2|8|16|32|128))bad=true;for(const[u,v]of[[2,0],[-2,0],[0,2],[0,-2]])if(G.c(x+u,-y+v)&(8|16))bad=true}if(!bad)fence.push([p,q,2.1,2])}}}
  const ft=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}},{rep:true,srgb:false});
  const fm=patch(new THREE.MeshStandardMaterial({alphaMap:ft,transparent:true,side:THREE.DoubleSide,roughness:.7,depthWrite:false}),{key:'fence',v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;']],f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;'],['#include <alphamap_fragment>','diffuseColor.a*=max(texture2D(alphaMap,vAlphaMapUv).g,0.)*.85;']]});
  // her 5 metrelik parça ve direği ayrı bir örnektir: araba yalnız çarptığı parçayı yatırır (car/yikim.js)
  {const renk=[.04,.20,.10,0],P=new Map(),M=new THREE.Matrix4();for(const[a,b,h]of fence){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/5)),A=Math.atan2(b[1]-a[1],b[0]-a[0]),k=h+'_'+Math.floor(a[0]/260)+'_'+Math.floor(a[1]/260);if(!P.has(k))P.set(k,[]);for(let i=0;i<n;i++)P.get(k).push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n,A,h])}
    const ge={};for(const L of P.values()){const h=L[0][5],[gt,gd]=ge[h]??=(()=>{const t=new Geo,d=new Geo;t.quad([0,0,0],[1,0,0],[1,h,0],[0,h,0],[0,0,1],[[0,0],[3.75,0],[3.75,h*.75],[0,h*.75]],renk);d.box(0,h/2,0,.08,h+.1,.08,0,renk);return[t.build(),d.build()]})(),tel=new THREE.InstancedMesh(gt,fm,L.length),dir=new THREE.InstancedMesh(gd,propMat(),L.length),Y=L.map(q=>[G.h(q[0],-q[1]),G.h(q[2],-q[3])]);
      L.forEach(([x0,y0,x1,y1,A],i)=>{const[g0,g1]=Y[i];M.set(x1-x0,0,-Math.sin(A),x0,g1-g0,1,0,g0,y0-y1,0,-Math.cos(A),-y0,0,0,0,1);tel.setMatrixAt(i,M);dir.setMatrixAt(i,M.makeRotationY(A).setPosition(x0,g0,-y0))});
      dir.castShadow=dir.receiveShadow=true;for(const e of[tel,dir]){e.computeBoundingSphere();scene.add(e)}
      L.forEach(([x0,y0,x1,y1,A],i)=>yikim.ekle({tur:'cit',x:(x0+x1)/2,z:-(y0+y1)/2,y:(Y[i][0]+Y[i][1])/2,a:A,H:h,en:Math.hypot(x1-x0,y1-y0),P:[[tel,i],[dir,i]],c:col.seg(x0,-y0,x1,-y1)}))}}
  if(G.south){const hg=G.south.props({strip,stat,col,G});const hm=new THREE.Mesh(hg.build(),scene.userData.hedgeMat);hm.receiveShadow=true;scene.add(hm)}
  const mm=patch(new THREE.MeshStandardMaterial({roughness:.7,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,depthWrite:false}),{key:'mark',v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC; varying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;vW=position;']],f:[['#include <common>','#include <common>\nvarying vec4 vC; varying vec3 vW; uniform sampler2D tNoise;'],['#include <map_fragment>','float mn=texture2D(tNoise,vW.xz/2.3).g*.55+texture2D(tNoise,vW.xz/13.).r*.45; diffuseColor=vec4(vC.rgb*(.8+.3*mn),.93*(.55+.45*smoothstep(.2,.55,mn)));']]});
  mark.build(scene,mm);stat.build(scene,propMat(),true);
  console.info('park etmiş araç',cars.length,'lamba',isik.direk,'yaya yolu lambası',isik.kure,'bank',isik.bank,'çit',fence.length);
}

/** Yarış rotasına özel: başlangıç takı, viraj okları, sapakları kapatan bariyerler */
export function buildRouteProps(scene,m,T,G,col){
  const grp=new THREE.Group(),geo=new Geo,yikim=scene.userData.yikim,BR=[[],[]],M4=new THREE.Matrix4(),at=(s,d,o={})=>{const p=T.pos(s,d,o);p.a=Math.atan2(p.tz,p.tx);return p};
  const chev=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#c8161d';g.fillRect(0,0,w,h);g.fillStyle='#f4f4f0';for(let i=0;i<3;i++){const x=20+i*80;g.beginPath();g.moveTo(x,12);g.lineTo(x+34,12);g.lineTo(x+68,64);g.lineTo(x+34,116);g.lineTo(x,116);g.lineTo(x+34,64);g.fill()}});
  // rota dışına çıkan sapaklara su bariyeri (araya araç sığmaz), rotaya yakın başka kollar hariç
  const q={},onR=(x,z,d)=>{const t=T.find(x,z,-1,q);return t&&Math.abs(t.d)<d};let k=0;const done=[];
  for(const R of m.roads){if(R.p.length<2||R.k===3)continue;let prev=null;walk(R.p,1,(x,y,ux,uy)=>{const z=-y,t=T.find(x,z,-1,q),w=t?(t.d>0?T.v(T.wr,t):T.v(T.wl,t)):0,d=t?Math.abs(t.d):99,out=d>w+2.4;if(prev&&prev.o!==out&&d<w+9&&d>w){const cr=t?Math.abs(ux*T.tz[t.i]+uy*T.tx[t.i]):0; // rotaya paralel yolları atla
        const cx=x,cy=y;if(!done.some(p=>Math.hypot(p[0]-cx,p[1]-cy)<R.w*.7)){done.push([cx,cy]);const n=Math.ceil((R.w+1.2)/1.45);const A=Math.atan2(uy,ux);for(let i=0;i<=n;i++){const o=-R.w/2-.6+(R.w+1.2)*i/n,px=x-uy*o,py=y+ux*o;if(onR(px,-py,w+.9))continue;BR[k++%2].push([px,G.surface(px,-py,0,{}).y,-py,A])}}}prev={o:out}})}
  yikim.grupSil('rota');yikim.hazir(col);
  BR.forEach((L,i)=>{if(!L.length)return;const g=new Geo,c=i?[.78,.78,.76,0]:[.66,.04,.03,0];g.box(0,.13,0,.52,.28,1.4,0,c);g.box(0,.52,0,.20,.55,1.4,0,c);const me=new THREE.InstancedMesh(g.build(),propMat(),L.length);me.castShadow=me.receiveShadow=true;L.forEach(([x,y,z,a],j)=>me.setMatrixAt(j,M4.makeRotationY(a).setPosition(x,y,z)));grp.add(me);L.forEach(([x,y,z,a],j)=>yikim.ekle({tur:'bariyer',grup:'rota',col,x,y,z,a,P:[[me,j]],c:col.circle(x,z,.72)}))});
  // yön levhaları
  const cm=new THREE.MeshStandardMaterial({map:chev,roughness:.5,side:THREE.DoubleSide}),cp=[];let last=-99;
  for(let i=0;i<T.n;i++){const s=i*T.step;if(Math.abs(T.k[i])>.0135&&s-last>8){const side=T.k[i]>0?-1:1,p=T.at(s),e=side<0?p.wl:p.wr,q2=at(s,side*(e+1.7));last=s;if(onR(q2.x,q2.z,e+.6)||G.c(q2.x,q2.z)&(1|128|32))continue;const y=G.h(q2.x,q2.z);cp.push([q2,y,side])}}
  const pg=new THREE.PlaneGeometry(1.5,.72),dg=new Geo;dg.box(0,.6,-.045,.07,1.2,.07,0,[.4,.4,.42,0]);const dir=cp.length?new THREE.InstancedMesh(dg.build(),propMat(),cp.length):null;if(dir){dir.castShadow=dir.receiveShadow=true;grp.add(dir)}let nd=0;for(const s of[1,-1]){const L=cp.filter(c=>c[2]===s);if(!L.length)continue;const g=pg.clone();if(s>0){const u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,1-u.getX(i))}const im=new THREE.InstancedMesh(g,cm,L.length),M=new THREE.Matrix4();L.forEach(([p,y],i)=>{const a=Math.atan2(-p.tx,-p.tz),j=nd++;im.setMatrixAt(i,M.makeRotationY(a).setPosition(p.x,y+1.15,p.z));dir.setMatrixAt(j,M.makeRotationY(a).setPosition(p.x,y,p.z));yikim.ekle({tur:'levha',grup:'rota',col,x:p.x,y,z:p.z,a,P:[[im,i],[dir,j]],c:col.circle(p.x,p.z,.1)})});im.castShadow=true;im.frustumCulled=false;grp.add(im)}
  // başlangıç köprüsü ve ızgara
  {const p=at(START+1.2,0),A=-p.a,off=d=>[p.x-p.tz*d,p.z+p.tx*d],D=Math.max(p.wl,p.wr)+2.2,c=[.13,.135,.145,0],y=p.y;
    for(const d of[-D,D]){const[x,z]=off(d),g=G.h(x,z);for(const o of[-.28,.28])for(const q of[-.28,.28])geo.box(x+p.tx*o-p.tz*q,(y+6.5+g-.3)/2,z+p.tz*o+p.tx*q,.07,y+6.8-g,.07,A,c);for(let h=g+.2;h<y+6.4;h+=.62){geo.box(x,h,z,.62,.05,.05,A,c);geo.box(x,h+.3,z,.05,.05,.62,A,c)}geo.box(x,g+.12,z,1.3,.3,1.3,A,[.35,.35,.36,0]);col.circle(x,z,.7)}
    geo.box(p.x,y+5.0,p.z,.5,.09,D*2,A,c);geo.box(p.x,y+6.55,p.z,.5,.09,D*2,A,c);
    const tx=canvasTex(2048,220,(g,w,h)=>{g.fillStyle='#201A2C';g.fillRect(0,0,w,h);
      {g.save();g.translate(w/2-420,h/2);g.scale(.8,.8);g.translate(-128,-130);const d=g.createLinearGradient(0,29,0,230);d.addColorStop(0,'#FFF4DF');d.addColorStop(.46,'#FFD3A0');d.addColorStop(1,'#D97969');g.fillStyle=d;g.fill(new Path2D(KUBBE));for(const r of CIZGI)g.fillRect(...r);g.restore()}
      g.fillStyle='#FFF4DF';g.font='500 160px "Helvetica Neue",Helvetica,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('sureal',w/2+100,h/2+4);for(const s of[0,1])for(let i=0;i<10;i++)for(let j=0;j<5;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(s?w-440+i*44:i*44,j*44,44,44)}});
    for(const s of[1,-1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(D*2-.2,1.42),new THREE.MeshStandardMaterial({map:tx,roughness:.6,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.12}));b.position.set(p.x+p.tx*.27*s,y+5.78,p.z+p.tz*.27*s);b.rotation.y=Math.atan2(p.tx*s,p.tz*s);b.castShadow=s>0;grp.add(b)}
    const g2=new Geo,sq=(s0,s1,d0,d1,c)=>{const q=(s,d)=>{const u=T.pos(s,d);return[u.x,G.h(u.x,u.z)+.02,u.z]};g2.quad(q(s0,d0),q(s0,d1),q(s1,d1),q(s1,d0),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],c)};const wl=p.wl-.2,wr=p.wr-.2;for(let i=0;i<4;i++)for(let d=-wl,j=0;d<wr;d+=.4,j++)sq(-.8+i*.4,-.4+i*.4,d,Math.min(wr,d+.4),(i+j)%2?[.82,.82,.80,0]:[.015,.015,.017,0]);
    for(let g=0;g<4;g++){const d=(g%2?1:-1)*1.7,s=-4.4-g*8;sq(s-.14,s,d-1.05,d+1.05,[.8,.8,.78,0]);for(const e of[-1.05,1.0])sq(s-1.5,s,d+e,d+e+.1,[.8,.8,.78,0])}
    const gm=new THREE.Mesh(g2.build(),patch(new THREE.MeshStandardMaterial({roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,side:THREE.DoubleSide}),{key:'grid',v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;']],f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;']]}));gm.receiveShadow=true;grp.add(gm)}
  if(geo.count){const gm=new THREE.Mesh(geo.build(),propMat());gm.castShadow=gm.receiveShadow=true;gm.frustumCulled=false;grp.add(gm)}
  scene.add(grp);return grp;
}
