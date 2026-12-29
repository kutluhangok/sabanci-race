// Dönen tekerin bulanıklığı: jant kolları hızlanınca birbirine karışır. Kol tek tek çizilirse hızda titrer ya da ters dönüyor gibi görünür;
// onun yerine kolların önünde, dönmeyen ve kolların ortalama rengini taşıyan bir disk belirir. Ölçüler model.js wheelGeo ile aynıdır.
import * as THREE from 'three';
import {Geo,lerp,patch,smooth} from '../core.js';

const POZ=.9/60; // saniye: post.js'teki hareket bulanıklığıyla aynı pozlama süresi
const ARKA=[.12,.03]; // kolların arasından görünen: fren diski, onun dışında jantın karanlık içi
const cacheG={};
/** kolların süpürdüğü yüzey; renk: kol ve boşluk karışımı, uv.x: kolların kapladığı pay */
function diskGeo(D,n,rim){return cacheG[[D.wr,D.tw,n,rim]]??=(()=>{const G=new Geo,R=D.wr,h=D.tw/2,r0=R*.12,r1=R*.755*.955,c=rim||[.62,.63,.65,1],H=9,seg=40;
  for(let j=0;j<=H;j++){const t=j/H,r=lerp(r0,r1,t),k=Math.min(1,n*2*R*lerp(.055,.038,t)/(2*Math.PI*r)),yan=Math.min(1-k,k*.35),z=lerp(h*.70,h*.808,t),s=ARKA[r<R*.53?0:1],q=[0,1,2].map(i=>c[i]*k+c[i]*.4*yan+s*(1-k-yan));
    for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;G.vert(Math.cos(a)*r,Math.sin(a)*r,z,0,0,1,k+yan,t,[...q,c[3]*(k+yan)+.5*(1-k-yan)])}}
  for(let j=0;j<H;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;G.i.push(a,b,b+1,a,b+1,a+1)}
  return G.build()})()}

/** iki dingilin diskleri: el freninde yalnız arka teker durur. kal: fren kaliperinin rengi, rim: seçilen jantın rengi */
export function diskKur(v,rim,kal){const D=v.D,n=D.sp||10,g=diskGeo(D,n,rim);
  const M=[0,1].map(arka=>patch(new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,opacity:0,roughness:.5,
    // saydam çizilse de aracın bulanıklaşmama işaretini (alfa) bozmaz
    blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}),
    {key:'teker',uniforms:{uKal:{value:kal.color},uKx:{value:arka?.13:-.13}},
      v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC; varying vec3 vT;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color; vT=vec3(position.xy,uv.x);']],
      f:[['#include <common>','#include <common>\nvarying vec4 vC; varying vec3 vT; uniform vec3 uKal; uniform float uKx;'],
        // kaliper dönmez, kolların arasından görünür
        ['#include <map_fragment>','vec2 kq=smoothstep(vec2(.060,.090),vec2(.050,.080),abs(vT.xy-vec2(uKx,.045))); float kp=kq.x*kq.y*(1.-vT.z); diffuseColor.rgb=mix(vC.rgb,uKal,kp);'],
        ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.82,.28,vC.a);'],['#include <metalnessmap_fragment>','float metalnessFactor=vC.a*.9*(1.-kp);']]}));
  v.diskM=M;v.diskN=n;v.wheels.forEach((w,i)=>{const m=w.disk=new THREE.Mesh(g,M[i<2?0:1]);m.receiveShadow=true;m.visible=false;m.renderOrder=1;w.st.add(m)})}

/** vx: ileri hız (m/s), kilit: arka teker el frenindeyse, yakin: kameraya yakın mı */
export function diskYenile(v,vx,kilit,yakin=true){if(!v.diskM)return;
  // pozlama boyunca teker, kol aralığının ne kadarını süpürüyor: beşte birinde belirir, tamamına yaklaşınca kollar hiç seçilmez
  const o=yakin?smooth(.2,.9,Math.abs(vx)/v.D.wr*POZ*v.diskN/(2*Math.PI)):0;
  v.diskM.forEach((m,i)=>{m.opacity=i&&kilit?0:o;m.depthWrite=m.opacity>.5}); // derinliğe yazmazsa köşe gölgesi arkadaki kolları çizer
  v.wheels.forEach(w=>{if(w.disk)w.disk.visible=w.disk.material.opacity>.01})}
