// Blender'da üretilen ucuz parçalar (public/m/parca.z): NPC araçları, bisiklet, skuter, çiçek ve çalı. Her tür tek örgüdür, kopyaları
// örneklenerek çizilir: yakında ayrıntılı, uzakta sade hâli, daha uzakta hiç. Parçaları açıp kapatmak: yeni.js PARCA ('arac', 'bitki').
import {renkliBitki} from './renkli.js';
import * as THREE from 'three';
import {U,VIEW,patch,rng,yukle} from '../core.js';
import {PHONE,unzip} from '../device.js';
import {temasCok,temasMat} from '../car/temas.js';
import {acik} from './yeni.js';

/** tür -> [ayrıntılı, sade] en uzak mesafe (m) */
const UZAK={otobus:[70,520],minibus:[60,420],kargo:[60,420],kamyonet:[60,420],golf:[45,220],bisiklet:[26,90],skuter:[26,90],gul:[24,95],lavanta:[22,80],tarh:[22,90],cali:[26,130],ot:[22,80]};
const BITKI=new Set(['gul','lavanta','tarh','cali','ot']);
export const ARAC_RENK=[0xe9e9e6,0xe9e9e6,0xf0efe9,0xc9cccf,0x33373c,0x24406e];
let K=null; // ad -> {g:[yakın,uzak], t: teker ölçüleri}

export async function parcaYukle(){
  if(!acik('arac')&&!acik('bitki'))return;const b=await unzip('m/parca.z');if(!b)return;
  const n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const I=new Uint16Array(b,o,J.ni);o+=J.ni*2;const P=new Int16Array(b,o,J.nv*3);o+=J.nv*6;const N=new Int8Array(b,o,J.nv*3);o+=J.nv*3;const C=new Uint8Array(b,o,J.nv*4);
  const T={};for(const p of J.p){const[v,k]=p.v,q=T[p.ad]??={d:[],t:p.t};q.d[p.k]={p:Float32Array.from(P.subarray(v*3,(v+k)*3),a=>a/1000),n:N.slice(v*3,(v+k)*3),c:C.slice(v*4,(v+k)*4),i:Array.from(I.subarray(p.i[0],p.i[0]+p.i[1]))}}
  const geo=(L)=>{let k=0;for(const l of L)k+=l.p.length/3;const p=new Float32Array(k*3),m=new Int8Array(k*3),c=new Uint8Array(k*4),ix=[];k=0;for(const l of L){p.set(l.p,k*3);m.set(l.n,k*3);c.set(l.c,k*4);for(const i of l.i)ix.push(i+k);k+=l.p.length/3}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(m,3,true));g.setAttribute('renk',new THREE.BufferAttribute(c,4,true));g.setIndex(ix);g.computeBoundingSphere();return g};
  // teker örgüsü yarıçap 1, genişlik 1; sol tekerde ayna yerine yarım dönüş
  const tk=(k,x,r,w,z,s)=>{const d=T.teker.d[k],p=d.p.slice(),m=d.n.slice();for(let i=0;i<p.length;i+=3){p[i]=x+p[i]*r*s;p[i+1]=r+p[i+1]*r;p[i+2]=z*s+p[i+2]*w*s;m[i]*=s;m[i+2]*=s}return{p,n:m,c:d.c,i:d.i}};
  K={};for(const ad in T){if(ad==='teker')continue;const q=T[ad],t=q.t;K[ad]={t,govde:geo([q.d[0]]),g:[0,1].map(k=>geo([q.d[k],...(t?[[t[0],1],[t[0],-1],[t[1],1],[t[1],-1]].map(([x,s])=>tk(k,x,t[3],t[4],t[2],s)):[])]))}}K.teker=geo([T.teker.d[0]]);
}
export const parcaVar=(ad='arac')=>!!K&&acik(ad);

let MA=null;const mal=()=>MA??=[0,1].map(b=>patch(new THREE.MeshStandardMaterial({roughness:.6,side:b?THREE.DoubleSide:THREE.FrontSide}),{key:'parca'+(b?'B':''),
  v:[['#include <common>','#include <common>\nattribute vec4 renk; attribute vec3 aR; varying vec4 vC;'+(b?' uniform float uTime;':'')],['#include <begin_vertex>','#include <begin_vertex>\nvC=vec4(pow(renk.rgb,vec3(2.2)),renk.a); if(renk.a>.99) vC=vec4(vC.rgb*aR,.75);'+(b?' { vec3 o=instanceMatrix[3].xyz; float k=position.y*position.y; transformed.x+=sin(uTime*1.7+o.x*.7+o.z*.4)*.045*k; transformed.z+=cos(uTime*1.3+o.z*.8)*.035*k; }':'')]],
  f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;'],['#include <roughnessmap_fragment>',b?'float roughnessFactor=.85;':'float roughnessFactor=mix(.85,.22,vC.a);'],
    // yaprağın arkası da öne bakan gibi aydınlanır, yoksa çalı benek benek kararır
    ...(b?[['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]:[])]}));
const ornek=(g,n,b)=>{const y=new THREE.BufferGeometry();y.index=g.index;for(const k in g.attributes)y.setAttribute(k,g.attributes[k]);y.boundingSphere=g.boundingSphere;const r=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);y.setAttribute('aR',r);const m=new THREE.InstancedMesh(y,mal()[b],n);m.frustumCulled=false;m.receiveShadow=true;m.renk=r;return m};

/** dört tekerli mi (bisiklet ve skuter değil) */
const arac=ad=>{const t=K[ad].t;return!!t&&t[2]>.3};
const npcTemas=ad=>{const[fa,ra,tr,,tw]=K[ad].t,b=(K[ad].govde.boundingBox||(K[ad].govde.computeBoundingBox(),K[ad].govde.boundingBox));return temasMat({x0:b.min.x,x1:b.max.x,w:Math.max(b.max.z,-b.min.z),fa,ra,tr,tw})};

/** L: {ad,x,y (kuzey),a: yön, s: ölçek, c: renk} */
export class Parcalar{
  constructor(scene,G,L){this.S=[];const c=new THREE.Color,O={},e=new THREE.Euler,q=new THREE.Quaternion,p=new THREE.Vector3,s=new THREE.Vector3;
    for(const ad of new Set(L.map(l=>l.ad))){const b=BITKI.has(ad)?1:0,H=(x,y)=>G.surface(x,-y,-1,O).y,T=L.filter(l=>l.ad===ad).map(l=>{const f=K[ad].t?K[ad].t[0]:0,ca=Math.cos(l.a),sa=Math.sin(l.a),k=l.s||1;let gp=0,gr=0,h=H(l.x,l.y);
        if(f){const a=H(l.x+ca*f,l.y+sa*f),d=H(l.x-ca*f,l.y-sa*f),u=H(l.x-sa*.8,l.y+ca*.8),v=H(l.x+sa*.8,l.y-ca*.8);gp=Math.atan((a-d)/2/f);gr=Math.atan((u-v)/1.6);h=(a+d)/2}
        c.set(l.c??0xffffff);return{x:l.x,z:-l.y,m:new THREE.Matrix4().compose(p.set(l.x,h-(b?.03:0),-l.y),q.setFromEuler(e.set(gr,l.a,gp,'YZX')),s.set(k,k,k)),c:[c.r,c.g,c.b]}});
      const M=[0,1].map(k=>{const m=ornek(K[ad].g[k],T.length,b);m.castShadow=!k&&!(b&&PHONE);m.count=0;scene.add(m);return m});this.S.push({T,M,G:arac(ad)?M.map(m=>temasCok(scene,npcTemas(ad),m)):[],u:UZAK[ad].map(v=>PHONE?v*.6:v),r:ad==='otobus'?8:4})}}
  update(p,zorla){if(!zorla&&this.p&&this.yw===VIEW.yaw&&Math.hypot(p.x-this.p.x,p.z-this.p.z)<3)return;this.p={x:p.x,z:p.z};this.yw=VIEW.yaw;
    for(const s of this.S){const n=[0,0],a=s.u[0]**2,b=s.u[1]**2;for(const t of s.T){const d=(t.x-p.x)**2+(t.z-p.z)**2;if(d>b||!VIEW.see(t.x,t.z,s.r+6))continue;const k=d<a?0:1,m=s.M[k];m.setMatrixAt(n[k],t.m);m.renk.array.set(t.c,n[k]*3);n[k]++}
      s.M.forEach((m,k)=>{m.count=n[k];m.visible=n[k]>0;yukle(m.instanceMatrix,n[k]);yukle(m.renk,n[k])});s.G.forEach((m,k)=>{m.count=n[k];m.visible=n[k]>0})}}
}
/** trafikteki bir aracın görünüşünü NPC aracına çevirir; fizik ve çarpışma aynı kalır */
export function npcGiydir(v,ad,renk){const q=K[ad],[xf,xr,z,r,w]=q.t,tek=g=>{const m=ornek(g,1,0);m.setMatrixAt(0,new THREE.Matrix4);m.castShadow=true;const c=new THREE.Color(renk);m.renk.array.set([c.r,c.g,c.b]);return m};
  for(const c of[...v.chassis.children])v.chassis.remove(c);v.chassis.add(tek(q.govde));v.paint.color.set(renk);v.temas.material=npcTemas(ad);
  for(const t of v.wheels){t.st.clear();t.sp=tek(K.teker);t.sp.scale.set(r,r,w);t.st.add(t.sp);t.st.position.set(t.x>0?xf:xr,r,t.side*z)}}

/** nereye ne konacak: araçlar otoparklarda (props.js), bisikletler yurt duvarında, çiçekler yaya yolu kenarındaki çimde */
export function parcaYerleri(m,G,col,agac,npc=[]){
  const L=[...npc],r=rng(77),ev=m.buildings.filter(b=>b.s!=='canopy').map(b=>({o:b.o,x0:Math.min(...b.o.map(p=>p[0])),x1:Math.max(...b.o.map(p=>p[0]))})),
    icte=(x,y)=>ev.some(({o,x0,x1})=>{if(x<x0||x>x1)return false;let c=false;for(let i=0,j=o.length-1;i<o.length;j=i++){const a=o[i],b=o[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}),
    cim=(x,y,d=1.2)=>G.c(x,-y)===0&&G.dA(x,-y)>d&&!icte(x,y);
  if(parcaVar('arac'))for(const b of m.buildings){if(b.s!=='dorm'||b.f||b.l<3)continue;let bi=0,bl=0;b.o.forEach((p,i)=>{const q=b.o[(i+1)%b.o.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>bl){bl=l;bi=i}});const p=b.o[bi],q=b.o[(bi+1)%b.o.length],u=[(q[0]-p[0])/bl,(q[1]-p[1])/bl],n=[u[1],-u[0]],t0=bl*(.2+.15*r());
    for(let k=0,N=2+r()*4|0;k<N;k++){const t=t0+k*.75,x=p[0]+u[0]*t+n[0]*1.05,y=p[1]+u[1]*t+n[1]*1.05,sk=r()<.3;if(G.dA(x,-y)<1.5)continue;L.push({ad:sk?'skuter':'bisiklet',x,y,a:Math.atan2(n[1],n[0])+(r()-.5)*.25,c:sk?0x2fae4e:[0xb3202a,0x1d4f9c,0x22252a,0xd9a21b,0x2e7d4f][r()*5|0]})}}
  if(parcaVar('bitki')){const B=[];for(const b of m.buildings)if(!b.f&&(b.s==='dorm'||b.s==='academic'||b.s==='uc'||b.s==='library'))B.push([b.o.reduce((a,p)=>a+p[0],0)/b.o.length,b.o.reduce((a,p)=>a+p[1],0)/b.o.length,b.s==='dorm']);
    const cizgi=(x,y)=>m.routes.some(t=>t.p.some(p=>Math.abs(p[0]-x)<5&&Math.abs(p[1]-y)<5)),dolu=(x,y)=>agac.some(t=>(t[0]-x)**2+(t[1]+y)**2<1.7),RG=[0xd01c2e,0xf2a6b8,0xf4efe6,0xe8b51c],RT=[0xe23a2a,0xf0c020,0xf3f0ea,0xd457a0,0x7a45c8];
    for(const f of m.foot){if(f.k==='steps')continue;let sonraki=6+r()*14,s=0;for(let i=0;i+1<f.p.length;i++){const a=f.p[i],b=f.p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;const u=[(b[0]-a[0])/l,(b[1]-a[1])/l];
        while(s+l>sonraki){const t=sonraki-s,x=a[0]+u[0]*t,y=a[1]+u[1]*t;sonraki+=(PHONE?46:24)+r()*22;const yan=r()<.5?1:-1,tur=r(),renk=r(),kay=r();let en=null,ed=1e9;for(const q of B){const d=Math.hypot(q[0]-x,q[1]-y);if(d<ed){ed=d;en=q}}if(!en||ed>75)continue;
          const ad=en[2]?(tur<.4?'gul':tur<.75?'tarh':'cali'):(tur<.35?'lavanta':tur<.6?'ot':tur<.8?'cali':'gul'),ara={gul:.95,lavanta:.7,tarh:.9,cali:1.15,ot:.8}[ad],n=ad==='cali'?4:7,o=((f.w||2)/2+.95)*yan,D=[];
          for(let k=0;k<n;k++){const v=(k-(n-1)/2)*ara,X=x+u[0]*v-u[1]*(o+(kay-.5)*.2),Y=y+u[1]*v+u[0]*(o+(kay-.5)*.2);if(!cim(X,Y)||!cim(X-u[1]*yan*.5,Y+u[0]*yan*.5)||dolu(X,Y))break;D.push({ad,x:X,y:Y,a:r()*6.28,s:.82+.36*r(),c:ad==='gul'?RG[renk*RG.length|0]:RT[(renk*RT.length+(ad==='tarh'?k%2:0)|0)%RT.length]})}
          if(D.length===n&&!cizgi(x,y))L.push(...D)}s+=l}}L.push(...renkliBitki(m))}
  for(const l of npc){const t=K[l.ad].t,d=l.ad==='otobus'?[]:l.ad==='golf'?[0]:[1.6,0,-1.6];for(const k of d)col.circle(l.x+Math.cos(l.a)*k,-(l.y+Math.sin(l.a)*k),l.ad==='golf'?.75:1)}
  return L}
