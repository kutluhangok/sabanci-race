// Yumuşak hatlı küçük modeller: bir yol boyunca dizilen elips kesitlerden örgü (hayvanlar, jetski, uçak)
import * as THREE from 'three';
import {patch} from '../core.js';
export class Loft{
  constructor(){this.p=[];this.c=[];this.w=[];this.i=[]}
  /** R: [x,y,z, yan yarıçap, dik yarıçap] kesitleri; col: renk ya da (x,y,z)=>renk; sway: (x,y,z)=>[tür,ağırlık] */
  tube(R,col,{seg=12,sway=null,pw=1}={}){const n=R.length,k=this.p.length/3,V=THREE.Vector3,U=new V(0,1,0);let ps=null;
    for(let j=0;j<n;j++){const a=R[Math.max(0,j-1)],b=R[Math.min(n-1,j+1)],t=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();let s=new V().crossVectors(t,U);if(s.lengthSq()<.02)s=ps?ps.clone():new V(0,0,1);s.normalize();if(ps&&s.dot(ps)<0)s.negate();ps=s;const q=new V().crossVectors(s,t).normalize();
      for(let i=0;i<seg;i++){const f=i/seg*Math.PI*2,e=v=>Math.sign(v)*Math.pow(Math.abs(v),pw),c=e(Math.cos(f))*R[j][3],d=e(Math.sin(f))*R[j][4];this.vert(R[j][0]+s.x*c+q.x*d,R[j][1]+s.y*c+q.y*d,R[j][2]+s.z*c+q.z*d,col,sway)}}
    for(let j=0;j<n-1;j++)for(let i=0;i<seg;i++){const a=k+j*seg+i,b=k+j*seg+(i+1)%seg;this.i.push(a,b,a+seg,b,b+seg,a+seg)}
    for(const[j,f]of[[0,1],[n-1,0]]){const c=this.p.length/3;this.vert(R[j][0],R[j][1],R[j][2],col,sway);for(let i=0;i<seg;i++){const a=k+j*seg+i,b=k+j*seg+(i+1)%seg;f?this.i.push(c,b,a):this.i.push(c,a,b)}}return this}
  /** elipsoit; yatık ekseni x */
  ball(x,y,z,a,b,c,col,o={}){const R=[],n=o.n||7;for(let i=0;i<=n;i++){const f=-Math.PI/2+Math.PI*i/n,r=Math.max(.04,Math.cos(f));R.push([x+Math.sin(f)*a,y,z,c*r,b*r])}return this.tube(R,col,o)}
  box(x,y,z,a,b,c,col,o={}){const s=o.taper??1;for(const[ax,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const d=[0,0,0];d[ax]=sg;d[(ax+1)%3]=u;d[(ax+2)%3]=v;return d});const k=this.p.length/3;for(const d of q){const t=d[1]>0?s:1;this.vert(x+d[0]*a/2*t,y+d[1]*b/2,z+d[2]*c/2*t,col,o.sway)}sg>0?this.i.push(k,k+1,k+2,k,k+2,k+3):this.i.push(k,k+2,k+1,k,k+3,k+2)}return this}
  /** düz levha: köşeler sırayla; iki yüzlü */
  plate(P,col){const k=this.p.length/3;for(const s of[0,1])for(const q of P)this.vert(...q,col);const n=P.length;for(let i=1;i<n-1;i++){this.i.push(k,k+i,k+i+1);this.i.push(k+n,k+n+i+1,k+n+i)}return this}
  vert(x,y,z,col,sway){this.p.push(x,y,z);const c=typeof col==='function'?col(x,y,z):col;this.c.push(c[0],c[1],c[2],c[3]??.75);const w=sway?sway(x,y,z):[0,0];this.w.push(w[0],w[1])}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,4));g.setAttribute('aw',new THREE.Float32BufferAttribute(this.w,2));g.setIndex(this.i);g.computeVertexNormals();
    // sarım yönü ne olursa olsun normaller dışarı baksın diye malzeme iki yüzlü çizilir
    return g}
}
/** kesit renkleri: rgb + pürüzlülük. aw.x türü: 1 kuyruk, 2 ve 3 karşılıklı bacaklar, 4 baş */
let M;export const loftMat=()=>M??=patch(new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide}),{key:'loft',
  v:[['#include <common>',`#include <common>
    attribute vec4 color; attribute vec2 aw; varying vec4 vC; uniform float uTime;`],
   ['#include <begin_vertex>',`#include <begin_vertex>
    vC=color; float ph=0.;
    #ifdef USE_INSTANCING
     ph=instanceMatrix[3].x*3.7+instanceMatrix[3].z*2.3;
    #endif
    if(aw.x>.5){ if(aw.x<1.5) transformed.z+=aw.y*(sin(uTime*1.4+ph)*.7+.3*sin(uTime*3.1+ph*2.)); else if(aw.x<3.5) transformed.x+=aw.y*sin(uTime*8.5+(aw.x>2.5?3.14159:0.)); else transformed.z+=aw.y*sin(uTime*.6+ph)*step(.2,sin(uTime*.23+ph)); }`]],
  f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','diffuseColor.rgb=vC.rgb;'],['#include <roughnessmap_fragment>','float roughnessFactor=vC.a;'],['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.1);']]});
