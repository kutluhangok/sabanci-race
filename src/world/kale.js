// Kaleler: yuvarlak beyaz direkler, arkaya yatan taşıyıcılar ve örülmüş file. Top girince file o noktadan şişip sallanır (fileVur).
import * as THREE from 'three';
import {patch,canvasTex,U,lerp} from '../core.js';
/** Yandan kesit: üstte td, yerde bd kadar geriye uzanır */
const KESIT=big=>big?{td:1.1,bd:2.0,r:.06}:{td:.8,bd:1.5,r:.05};
/** h yüksekliğinde filenin direk çizgisine uzaklığı */
export const derinlik=(hw,gh,h)=>{const k=KESIT(hw>3);return lerp(k.bd,k.td,Math.min(1,Math.max(0,h/gh)))};
const vur={value:new THREE.Vector4(0,-999,0,-99)},yon={value:new THREE.Vector3()};
/** file x,y,z noktasından dx,dy,dz kadar (m) dışarı itilir, sonra sönerek sallanır */
export function fileVur(x,y,z,dx,dy,dz){vur.value.set(x,y,z,U.uTime.value);yon.value.set(dx,dy,dz)}
// Yerel eksenler: x sahadan dışarı, y yukarı, z kale çizgisi boyunca
function iskelet(hw,gh,{td,bd,r}){const P=[],N=[],I=[],V=(x,y,z)=>new THREE.Vector3(x,y,z),q=new THREE.Quaternion(),m=new THREE.Matrix4(),n=new THREE.Matrix3();
  const ekle=(g,mat)=>{const p=g.attributes.position,o=g.attributes.normal,b=P.length/3,v=new THREE.Vector3();n.getNormalMatrix(mat);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mat);P.push(v.x,v.y,v.z);v.fromBufferAttribute(o,i).applyMatrix3(n).normalize();N.push(v.x,v.y,v.z)}for(const i of g.index.array)I.push(b+i)};
  const boru=(a,b,R,s=12)=>{const d=b.clone().sub(a),l=d.length();q.setFromUnitVectors(V(0,1,0),d.divideScalar(l));ekle(new THREE.CylinderGeometry(R,R,l,s,1,true),m.compose(a.clone().add(b).multiplyScalar(.5),q,V(1,1,1)))},top=(a,R)=>ekle(new THREE.SphereGeometry(R,12,8),m.makeTranslation(a.x,a.y,a.z)),i=.026;
  boru(V(0,gh,-hw),V(0,gh,hw),r);for(const s of[-1,1]){const z=s*hw;boru(V(0,-.15,z),V(0,gh,z),r);top(V(0,gh,z),r);boru(V(0,gh,z),V(td,gh-.03,z),i,8);boru(V(td,gh-.03,z),V(bd,.03,z),i,8);boru(V(0,.03,z),V(bd,.03,z),i,8);top(V(td,gh-.03,z),i);top(V(bd,.03,z),i)}boru(V(bd,.03,-hw),V(bd,.03,hw),i,8);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g}
/** file: üst ve arka tek parça, yanlar ayrı. aP: o noktanın ne kadar esneyebildiği (bağlı olduğu yerde 0) */
function orgu(hw,gh,{td,bd}){const P=[],N=[],T=[],A=[],I=[],a=Math.hypot(td,.03),b=Math.hypot(bd-td,gh),L=a+b,izgara=(nu,nv,f)=>{const k=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);P.push(q[0],q[1],q[2]);N.push(q[3],q[4],q[5]);T.push(q[6],q[7]);A.push(q[8])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=k+j*(nu+1)+i;I.push(o,o+1,o+nu+2,o,o+nu+2,o+nu+1)}};
  const na=[gh/b,(bd-td)/b];izgara(Math.round(hw*8),20,(u,v)=>{const s=v*L,z=lerp(-hw,hw,u),e=Math.sin(u*Math.PI),us=s<a,t=us?s/a:(s-a)/b,x=us?t*td:lerp(td,bd,t),y=us?gh-.03*t:lerp(gh-.03,.03,t),sa=(us?Math.sin(t*2.2)*.09:-.06*Math.sin(t*Math.PI))*Math.min(1,e*2.2);/* üstü sarkar, arkası hafif içe düşer */return[x+(us?0:sa*na[0]),y-(us?sa:0)+(us?0:sa*na[1]),z,us?0:na[0],us?1:na[1],0,z,s,Math.min(1,e*2.4)*Math.min(1,Math.min(v*4,(1-v)*5))]});
  for(const s of[-1,1])izgara(8,12,(u,v)=>{const y=lerp(.03,gh-.03,v),x=u*lerp(bd,td,v);return[x,y,s*(hw+.03*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)),0,0,s,x,y,.7*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)]});
  const g=new THREE.BufferGeometry();for(const[n,d,k]of[['position',P,3],['normal',N,3],['uv',T,2],['aP',A,1]])g.setAttribute(n,new THREE.Float32BufferAttribute(d,k));g.setIndex(I);return g}
/** goals: [{c:[x,y], a: dışarı bakan yön, hw, gh, h}] ; col: yanlar ve arka geçilmez */
export function buildKaleler(scene,goals,col){
  const demir=new THREE.MeshStandardMaterial({color:0xf4f5f3,roughness:.32,metalness:.05}),goz=.12,ip=canvasTex(256,256,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=5;for(let i=0;i<4;i++){const c=(i+.5)*w/4;g.beginPath();g.moveTo(c,0);g.lineTo(c,w);g.moveTo(0,c);g.lineTo(w,c);g.stroke();for(let j=0;j<4;j++){g.beginPath();g.arc(c,(j+.5)*w/4,4.6,0,7);g.fill()}}},{srgb:false,rep:true,aniso:16});ip.repeat.set(1/(goz*4),1/(goz*4));
  const file=patch(new THREE.MeshStandardMaterial({color:0xe4e8e9,alphaMap:ip,transparent:true,side:THREE.DoubleSide,roughness:.8,depthWrite:false}),{key:'kaleFile',uniforms:{uVur:vur,uYon:yon},v:[['#include <common>','#include <common>\nattribute float aP; uniform float uTime; uniform vec4 uVur; uniform vec3 uYon;'],['#include <begin_vertex>',`#include <begin_vertex>
    {vec3 w=(modelMatrix*vec4(position,1.)).xyz;float d=distance(w,uVur.xyz),t=uTime-uVur.w-d/13.,k=t<0.?0.:t<.07?t/.07:exp(-(t-.07)*3.1)*cos((t-.07)*10.5);
    vec3 o=uYon*k*(exp(-d*d/.55)+.26*exp(-d*d/4.5))+vec3(.012,0.,.009)*sin(uTime*1.7+w.x*1.9+w.y*2.6+w.z*1.4);transformed+=transpose(mat3(modelMatrix))*o*aP;}`]],
    f:[['#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 nonPerturbedNormal=normal;/* ip her yönden ışık alır, arkadan bakınca mavi gölgeye düşmesin */']]});
  const G={};for(const q of goals){const k=KESIT(q.hw>3),g=G[q.hw]??={d:iskelet(q.hw,q.gh,k),f:orgu(q.hw,q.gh,k)},c=Math.cos(q.a),s=Math.sin(q.a),at=(o,u)=>[q.c[0]+c*o-s*u,-(q.c[1]+s*o+c*u)];for(const[ge,ma,n]of[[g.d,demir,'kaleDirek'],[g.f,file,'kaleFile']]){const me=new THREE.Mesh(ge,ma);me.position.set(q.c[0],q.h,-q.c[1]);me.rotation.y=q.a;me.name=n;me.castShadow=n==='kaleDirek';me.receiveShadow=true;scene.add(me)}
    const K=[at(0,-q.hw),at(k.bd,-q.hw),at(k.bd,q.hw),at(0,q.hw)];for(let i=0;i<3;i++)col.seg(...K[i],...K[i+1]);for(const i of[0,3])col.circle(...K[i],.1)}}
