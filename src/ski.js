// Göldeki jetski: iskeleden binilir, suyun üstünde kayar, kıyıda her yerde inilir
import * as THREE from 'three';
import {clamp,lerp,inPoly,U,patch} from './core.js';
import {Loft,loftMat} from './world/loft.js';
import {A} from './world/people.js';
/** iskele: kıyı kenarı (-241.9,341.4)→(-237.9,349.4) üstünde, göle doğru */
export const DOCK=(()=>{const a=[-241.9,341.4],b=[-237.9,349.4],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[d[1],-d[0]],s=[(a[0]+b[0])/2,(a[1]+b[1])/2];return{a,b,d,n,s,W:2,L:7.2,at:(u,v)=>[s[0]+d[0]*u+n[0]*v,s[1]+d[1]*u+n[1]*v],home:null}})();
{const h=DOCK.at(-2.0,4.9);DOCK.home=[h[0],h[1],Math.atan2(DOCK.n[1],DOCK.n[0])]}
/** göl kenarı engeli: iskelenin önünde boşluk bırakır */
export function shoreSegs(p,q){const D=DOCK,e=(a,b)=>Math.hypot(a[0]-b[0],a[1]+b[1])<.3;if(!(e(p,D.a)&&e(q,D.b)||e(p,D.b)&&e(q,D.a)))return[[p[0],p[1],q[0],q[1]]];const m=D.at(-D.W/2,0),k=D.at(D.W/2,0),[x,y]=e(p,D.a)?[m,k]:[k,m];return[[p[0],p[1],x[0],-x[1]],[y[0],-y[1],q[0],q[1]]]}
export function buildDock(S,E,col,decks,lakeY){const D=DOCK,a=Math.atan2(D.n[1],D.n[0]),y=lakeY+.52,sh=E.gy(...D.at(0,-1)),W=[.46,.34,.23,4],DK=[.20,.15,.11,4];const f=S.fr(D.s[0],D.s[1],a,y);
  for(let i=0;i<24;i++)f.box(-.9+i*.345,-.04,0,.31,.07,D.W,[W[0]*(.86+.28*((i*7%5)/5)),W[1]*(.86+.28*((i*7%5)/5)),W[2],4]);for(const v of[-D.W/2+.1,D.W/2-.1])f.box(D.L/2-.5,-.14,v,D.L+1,.16,.12,DK);
  for(const u of[.8,3.6,D.L-.3])for(const v of[-D.W/2,D.W/2]){f.box(u,-.55,v,.17,2.1,.17,DK);f.box(u,.50,v,.19,.05,.19,[.85,.85,.82,4])}
  for(const v of[-D.W/2+.12])for(const u of[4.2,6.2]){f.box(u,.06,v,.26,.10,.09,[.55,.56,.58,4]);f.box(u,.12,v,.34,.05,.06,[.55,.56,.58,4])}
  // can yeleği ve can simidi askısı
  f.box(-.4,1.0,1.5,.08,2.1,.08,DK);f.box(-.4,1.0,2.7,.08,2.1,.08,DK);f.box(-.4,1.95,2.1,.10,.10,1.4,DK);for(let i=0;i<3;i++){f.box(-.4,1.52,1.75+i*.36,.13,.55,.28,[[.90,.32,.02,4],[.95,.78,.05,4],[.90,.32,.02,4]][i]);f.box(-.33,1.52,1.75+i*.36,.02,.06,.29,[.9,.9,.88,4])}
  const y0=sh-y;if(Math.abs(y0)>.1)f.box(-1.5,y0/2-.05,0,1.2,.10,D.W,W,0);
  const rail=(u0,v0,u1,v1)=>{const p=f.at(u0,v0),q=f.at(u1,v1);col.seg(p[0],-p[1],q[0],-q[1],{low:1,y0:y-2,y1:y+1})};rail(0,-1,D.L,-1);rail(D.L,-1,D.L,1);rail(D.L,1,0,1);
  const xs=[f.at(-1.2,-1),f.at(D.L,-1),f.at(D.L,1),f.at(-1.2,1)];decks.push({b:[Math.min(...xs.map(p=>p[0])),Math.max(...xs.map(p=>p[0])),Math.min(...xs.map(p=>p[1])),Math.max(...xs.map(p=>p[1]))],in:(x,Y)=>{const dx=x-D.s[0],dy=Y-D.s[1],u=dx*D.n[0]+dy*D.n[1],v=dx*D.d[0]+dy*D.d[1];return u>-1.2&&u<D.L&&Math.abs(v)<1.02},y:(x,Y)=>{const u=(x-D.s[0])*D.n[0]+(Y-D.s[1])*D.n[1];return u<-.6?lerp(sh,y,clamp((u+1.2)/.6,0,1)):y}});
  return f}
let SG;function skiGeo(){if(SG)return SG;const L=new Loft(),WH=[.90,.90,.89,.22],RD=[.72,.03,.05,.2],BK=[.018,.018,.02,.7],GY=[.16,.17,.18,.6],CH=[.7,.7,.72,.25];
  L.tube([[-1.48,.13,0,.44,.16],[-1.40,.13,0,.54,.21],[-.6,.13,0,.58,.25],[.3,.16,0,.55,.27],[.9,.23,0,.42,.24],[1.35,.32,0,.21,.15],[1.62,.40,0,.03,.03]],(x,y)=>y>.20?RD:y>.13?[.03,.03,.032,.3]:WH,{seg:22,pw:.72});
  L.tube([[-1.46,.30,0,.30,.06],[-1.1,.36,0,.36,.12],[-.3,.36,0,.30,.13],[.25,.42,0,.31,.20],[.62,.52,0,.31,.27],[1.0,.49,0,.25,.20],[1.35,.44,0,.13,.10],[1.60,.41,0,.03,.02]],(x,y,z)=>x>.2&&Math.abs(z)<.10?BK:x<-.95?GY:WH,{seg:20,pw:.8});
  L.tube([[-1.18,.52,0,.12,.05],[-1.08,.60,0,.17,.12],[-.55,.62,0,.17,.12],[-.45,.58,0,.16,.12],[.05,.58,0,.155,.12],[.22,.62,0,.12,.10]],(x)=>x<-.50?[.05,.05,.055,.75]:BK,{seg:14,pw:.7});
  for(const s of[1,-1]){L.box(-.45,.335,s*.42,1.25,.03,.17,GY);L.tube([[.42,.93,s*.04,.022,.022],[.36,.97,s*.22,.020,.020],[.33,.98,s*.40,.024,.024]],BK,{seg:8});L.box(.62,.84,s*.33,.05,.09,.15,BK);L.tube([[-1.3,.42,s*.20,.022,.022],[-1.34,.56,s*.20,.022,.022]],CH,{seg:7})}L.tube([[-1.34,.56,-.20,.022,.022],[-1.34,.56,.20,.022,.022]],CH,{seg:7});
  L.tube([[.62,.70,0,.16,.10],[.52,.84,0,.13,.08],[.42,.95,0,.10,.05]],BK,{seg:12});L.box(.47,.98,0,.05,.10,.17,[.03,.10,.16,.1]);L.tube([[.70,.76,0,.24,.04],[.60,.98,0,.19,.02],[.55,1.05,0,.12,.01]],[.02,.02,.025,.08],{seg:14});L.tube([[-1.46,.12,0,.12,.10],[-1.62,.12,0,.10,.09]],[.10,.10,.11,.5],{seg:12});
  return SG=L.build()}
export const skiMesh=()=>{const m=new THREE.Mesh(skiGeo(),loftMat());m.castShadow=m.receiveShadow=true;m.userData.dyn=1;return m};
/** suda sönen köpük izi */
class Wake{constructor(scene,n=150){this.n=n;this.i=0;const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const a=this.a=new THREE.InstancedBufferAttribute(new Float32Array(n),1);g.setAttribute('aA',a);const m=patch(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}),{key:'wake',v:[['#include <common>','#include <common>\nattribute float aA; varying float vA; varying vec2 vQ,vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvA=aA; vQ=uv; vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;']],f:[['#include <common>','#include <common>\nvarying float vA; varying vec2 vQ,vW; uniform sampler2D tNoise; uniform vec3 uSunCol; uniform float uLit;'],['#include <map_fragment>','float r=length(vQ-.5)*2.,n=texture2D(tNoise,vW*.35).r*.6+texture2D(tNoise,vW*1.3).g*.5; diffuseColor=vec4(vec3(mix(.75,.10,uLit)),clamp(vA*smoothstep(1.,.35,r)*smoothstep(.35,.75,n+vA*.35),0.,.8));']]});
    const me=this.m=new THREE.InstancedMesh(g,m,n);me.frustumCulled=false;me.renderOrder=2;me.count=n;me.visible=false;me.userData.dyn=1;scene.add(me);this.L=Array.from({length:n},()=>({t:0,x:0,z:0,s:0,a:0}))}
  put(x,z,s,a){Object.assign(this.L[this.i++%this.n],{x,z,s,a,t:1})}
  update(dt,y){let on=0;const M=new THREE.Matrix4();this.L.forEach((o,i)=>{if(o.t>0){o.t-=dt*.28;o.s+=dt*.75;on++}M.makeScale(o.s||.001,1,o.s||.001);M.setPosition(o.x,y+.025,o.z);this.m.setMatrixAt(i,M);this.a.array[i]=Math.max(0,o.t)*o.a});this.m.visible=on>0;if(on){this.m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true}}}
export class Ski{
  constructor(w,scene){const L=w.ground.lakes.find(l=>l.big);Object.assign(this,{w,P:L.P,wy:L.y,on:false,sp:{red:7000,m:320},gear:1,slip:[0,0,0,0],surf:[0,0,0,0],tcAct:0,shift:0,rpm:0,thr:0});this.m=skiMesh();scene.add(this.m);this.wake=new Wake(scene);this.reset();
    // sudaki engeller: batı iskelesi, uçtaki platform, beton balkon ve kendi iskelemiz
    const c=[[-223.6,207.2,3.4],[-245.0,321.0,3.6]];for(let i=0;i<=9;i++)c.push([lerp(-262,-226,i/9),lerp(195.5,206.5,i/9),1.9]);for(let i=0;i<5;i++){const p=DOCK.at(0,i*1.6);c.push([p[0],p[1],1.35])}this.O=c}
  reset(){const h=DOCK.home;this.on=false;this.x=h[0];this.z=-h[1];this.psi=-h[2];this.vx=this.vz=this.r=this.thr=this.steer=this.speed=0;this.t=0;this.put(0)}
  get wvx(){return this.vx}get wvz(){return this.vz}
  mount(foot){this.on=true;foot.ride=this;foot.fl=foot.pl=null;foot.em=0;foot.item=null;foot.vx=foot.vz=0;foot.yaw=this.psi;foot.first=false;this.carry(foot)}
  carry(f){f.x=this.x-Math.cos(this.psi)*.28;f.z=this.z-Math.sin(this.psi)*.28;f.y=this.y+.26;f.a=this.psi;f.vx=f.vz=0;const p=f.p;p.x=p.hx=f.x;p.z=p.hz=f.z;p.y=f.y;p.a=p.ca=-f.a;p.an=A.RIDE;p.hr=0;p.tel=false;p.kal=p.bak=undefined;p.f=f.base;p.hide=false;p.ind=false;this.w.crowd.dirty=true}
  /** kıyıda ya da iskelede inilecek yer */
  land(){const G=this.w.ground,o={},q=[-(this.z),0],D=DOCK,dx=this.x-D.s[0],dy=-this.z-D.s[1],v=dx*D.n[0]+dy*D.n[1],u=dx*D.d[0]+dy*D.d[1];if(v>-1&&v<D.L+3&&Math.abs(u)<4.5){const p=D.at(0,clamp(v,1,D.L-1));return[p[0],-p[1],this.wy+.52]}
    let b=null,bd=5.5;const P=this.P;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l,t=clamp((this.x-a[0])*ux+(this.z-a[1])*uz,0,l),x=a[0]+ux*t,z=a[1]+uz*t,d=Math.hypot(this.x-x,this.z-z);if(d>=bd)continue;const nx=(x-this.x)/(d||1),nz=(z-this.z)/(d||1);for(const k of[1,1.6,2.4]){const X=x+nx*k,Z=z+nz*k;if(inPoly(X,Z,P))continue;const s={x:X,z:Z,y:G.surface(X,Z,0,o).y};this.w.col.walk(s);if(Math.hypot(s.x-X,s.z-Z)<.5&&!inPoly(s.x,s.z,P)){b=[s.x,s.z,G.surface(s.x,s.z,0,o).y];bd=d;break}}}return b}
  leave(foot){const p=this.land();if(!p)return false;this.on=false;foot.ride=null;Object.assign(foot,{x:p[0],z:p[1],y:p[2],vx:0,vz:0,vy:0,air:0,cy:undefined,d:undefined,yaw:this.psi});foot.put();return true}
  step(dt,k,snd,smoke){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++)this.sub(h,this.on?k:{f:0,s:0},snd);const v=this.speed;this.t+=dt;
    if(v>1.2){this.wt=(this.wt||0)+dt*v;while(this.wt>.55){this.wt-=.55;const c=Math.cos(this.psi),s=Math.sin(this.psi);for(const o of[-.45,.45])this.wake.put(this.x-c*1.5-s*o,this.z-s*1.5+c*o,.8,clamp(v/9,.25,1))}
      if(smoke&&v>4)for(let i=0;i<(v>10?2:1);i++)if(Math.random()<dt*60*.7){const c=Math.cos(this.psi),s=Math.sin(this.psi),o=(Math.random()<.5?-1:1)*.55;smoke.emit(this.x-c*(1.2+Math.random())-s*o,this.y+.05,this.z-s*(1.2+Math.random())+c*o,this.vx*.7-s*o*4,this.vz*.7+c*o*4,.10+.16*clamp(v/16,0,1),0)}}
    this.wake.update(dt,this.wy);this.put(dt)}
  sub(dt,k,snd){const turn=clamp((k.s||0)+(k.turn||0),-1,1);this.thr+=clamp(Math.max(0,k.f)-this.thr,-dt*4,dt*3);this.steer=(this.steer||0)+(turn-(this.steer||0))*Math.min(1,dt*6);
    const c=Math.cos(this.psi),s=Math.sin(this.psi);let u=this.vx*c+this.vz*s,w=-this.vx*s+this.vz*c;const boost=k.run?1.18:1;
    u+=(this.thr*7.6*boost-(k.f<0?(u>0?6:2.2):0)-u*Math.abs(u)*.022-u*.10)*dt;u=Math.max(u,-2.2);w*=Math.exp(-dt*(1.5+Math.abs(u)*.09));
    const auth=clamp(Math.abs(u)/4,.12,1)*(.45+.55*this.thr)+.10;this.r=(this.r||0)+(this.steer*auth*(1.75-clamp(Math.abs(u)/40,0,.6))*(u<-.2?-1:1)-(this.r||0))*Math.min(1,dt*4.5);this.psi+=this.r*dt;
    const C=Math.cos(this.psi),S=Math.sin(this.psi);
    // yön değişince hız yavaşça yeni yöne döner: suda kayma
    const X=u*c-w*s,Z=u*s+w*c,U2=X*C+Z*S,W2=-X*S+Z*C;this.vx=U2*C-W2*S;this.vz=U2*S+W2*C;this.x+=this.vx*dt;this.z+=this.vz*dt;
    // kıyı
    const P=this.P;let hit=0;const push=(nx,nz,pen)=>{this.x+=nx*pen;this.z+=nz*pen;const vn=this.vx*nx+this.vz*nz;if(vn<0){this.vx-=nx*vn*1.35;this.vz-=nz*vn*1.35;hit=Math.max(hit,-vn)}},ins=inPoly(this.x,this.z,P);let bd=1e9,bx=0,bz=0;
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((this.x-a[0])*dx+(this.z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),x=a[0]+dx*t,z=a[1]+dz*t,d=Math.hypot(this.x-x,this.z-z);if(d<bd){bd=d;bx=x;bz=z}}
    if(!ins||bd<1.15){const l=bd||1,q=ins?1:-1;push((this.x-bx)/l*q,(this.z-bz)/l*q,ins?1.15-bd:bd+1.15)}
    for(const[x,y,R]of this.O){const dx=this.x-x,dz=this.z+y,d=Math.hypot(dx,dz);if(d<R+.55&&d>.01)push(dx/d,dz/d,R+.55-d)}
    if(hit>2)snd?.hit(clamp(hit/22,.05,.6));this.speed=Math.hypot(this.vx,this.vz);this.rpm=this.on?lerp(this.rpm||1100,1300+this.thr*4300+this.speed*70,Math.min(1,dt*6)):900}
  put(dt){const t=this.t,v=this.speed;this.y=this.wy-.02+.035*Math.sin(t*1.7)+.02*Math.sin(t*2.9+1)+clamp(v*.008,0,.12);const c=clamp(v/9,0,1);this.pt=(this.pt||0)+(.035*Math.sin(t*1.3)+c*.09+this.thr*.07-(this.pt||0))*Math.min(1,dt*5||1);this.rl=(this.rl||0)+(this.steer*c*.34+.03*Math.sin(t*1.1)-(this.rl||0))*Math.min(1,dt*6||1);this.m.position.set(this.x,this.y,this.z);this.m.rotation.set(this.rl,-this.psi,this.pt,'YXZ')}
  camera(cam,dt,foot){const yaw=this.psi;foot.yaw+=Math.atan2(Math.sin(yaw-foot.yaw),Math.cos(yaw-foot.yaw))*(1-Math.exp(-dt*(foot.look>1.2?3.2:0)));foot.look+=dt;const c=Math.cos(foot.yaw),s=Math.sin(foot.yaw),D=4.9+this.speed*.05,p=clamp(foot.pitch,-.1,.9);cam.position.set(this.x-c*D*Math.cos(p),this.y+1.35+Math.sin(p)*D,this.z-s*D*Math.cos(p));cam.position.y=Math.max(cam.position.y,this.w.ground.surface(cam.position.x,cam.position.z,0,{}).y+.5,this.wy+.5);cam.lookAt(this.x+c*2.5,this.y+1.0,this.z+s*2.5);cam.fov=60+Math.min(16,this.speed*.7);cam.updateProjectionMatrix()}
}
