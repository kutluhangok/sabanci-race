// İç mekânların ortak kodu: malzeme, bina kenarı hesapları, devrilen eşyalar ve odayı ören RB
import * as THREE from 'three';
import {patch,Geo,canvasTex,lerp,inPoly} from '../../core.js';
import {Signs} from '../landmarks.js';
import {A} from '../people.js';

export const TAU=6.2832;
// iç malzeme katmanları (renk.a)
export const KATMAN={PAINT:0,WOOD:1,TILE:2,CARPET:3,BRICK:4,BOOK:5,PANEL:6,FAB:7,METAL:8,LAMP:9,CEIL:10,STRIPE:11,DIA:12,RUB:13,SUBT:14};

const imat=()=>patch(new THREE.MeshStandardMaterial({roughness:.8,side:THREE.FrontSide}),{key:'room',
  v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC; varying vec2 vQ; varying vec3 vWN;'],['#include <begin_vertex>',`#include <begin_vertex>
    vC=color; vQ=uv; vWN=normal;
    #ifdef USE_INSTANCING
    vWN=normalize(mat3(instanceMatrix)*normal);
    #endif`]],
  f:[['#include <common>',`#include <common>
    varying vec4 vC; varying vec2 vQ; varying vec3 vWN; uniform sampler2D tNoise; uniform float uLit; float gRo,gEm;
    float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float gr(float x,float w,float f){return 1.-smoothstep(w,w+f*1.3+.0005,abs(x));}`],
   ['#include <map_fragment>',`float L=floor(vC.a+.5); vec2 q=vQ,fw=fwidth(vQ); float ff=max(fw.x,fw.y); vec3 c=vC.rgb; gRo=.82; gEm=0.;
    float n1=texture2D(tNoise,q/3.1).r,n2=texture2D(tNoise,q/.43).g;
    if(L<.5){c*=.95+.09*n1;}
    else if(L<1.5){float r=floor(q.y/.14); float o=hh(vec2(r,3.))*1.3; float id=hh(vec2(r,floor((q.x+o)/1.3))); float g=max(gr(fract(q.y/.14)*.14,.002,fw.y),gr(mod(q.x+o,1.3),.002,fw.x)); c*=.72+.42*id+.18*(texture2D(tNoise,vec2(q.x*.35+id*7.,q.y*5.)).r-.5); c*=1.-.5*g*(1.-smoothstep(.02,.08,ff)); gRo=.30+.12*n2;}
    else if(L<2.5){vec2 t=fract(q/.9)*.9; float g=max(gr(t.x,.003,fw.x),gr(t.y,.003,fw.y)); c*=.90+.12*hh(floor(q/.9))+.10*(n1-.5); c*=1.-.35*g*(1.-smoothstep(.03,.12,ff)); gRo=.17+.10*n2;}
    else if(L<3.5){c*=.74+.40*texture2D(tNoise,q*2.3).b*(1.-smoothstep(.01,.05,ff))+.20*n1*(1.)+.1*smoothstep(.01,.05,ff); gRo=1.;}
    else if(L<4.5){float r=floor(q.y/.078),x=q.x/.245+.5*mod(r,2.); float g=max(gr(fract(q.y/.078)*.078,.006,fw.y),gr(fract(x)*.245,.006,fw.x)); c*=.75+.45*hh(vec2(r,floor(x))); c=mix(c,vec3(.52,.48,.43),g*(1.-smoothstep(.015,.07,ff))); }
    else if(L<5.5){float sh=.355,y=mod(q.y,sh),r=floor(q.y/sh); float x=q.x+hh(vec2(r,1.))*3.,k=floor(x/.17),u=fract(x/.17); float s=0.,w=0.,id=0.; for(int i=0;i<5;i++){float ww=.10+.20*hh(vec2(k*7.+float(i),r)); if(u>=s&&u<s+ww){id=hh(vec2(k*13.+float(i),r+5.));w=min(u-s,s+ww-u);} s+=ww;}
      float ht=.20+.11*fract(id*17.); float bk=step(y,ht+.025)*step(.025,y)*step(.0001,id); vec3 a=vec3(fract(id*3.7),fract(id*7.3),fract(id*11.9)); vec3 b=mix(vec3(dot(a,vec3(.33))),a,.62)*.55+.03; b=mix(b,vec3(.62,.58,.50),step(.80,fract(id*23.))); b*=.55+.9*smoothstep(0.,.05,w); b=mix(b,vec3(.75,.68,.45),step(.62,fract(id*31.))*step(abs(y-ht*.7),.012));
      vec3 av=mix(vec3(.17,.14,.12),vec3(.25,.22,.19),hh(vec2(k,r))); float far=smoothstep(.012,.05,ff); vec3 d=mix(vec3(.018,.014,.012),b,bk); d=mix(d,av*(y<.24?1.:.35),far); c=y<.024?c:d; gRo=.75;}
    else if(L<6.5){c*=.80+.34*texture2D(tNoise,vec2(q.x*2.7,q.y*.22)).r+.12*(texture2D(tNoise,vec2(q.x*11.,q.y*.5)).g-.5); float g=gr(mod(q.x,1.2),.004,fw.x); c*=1.-.55*g*(1.-smoothstep(.02,.1,ff)); gRo=.42;}
    else if(L<7.5){c*=.86+.22*n2; gRo=.95;}
    else if(L<8.5){c*=.93+.12*n1; gRo=.26;}
    else if(L<9.5){gEm=1.;}
    else if(L<10.5){vec2 t=fract(q/.6)*.6; float g=max(gr(t.x,.008,fw.x),gr(t.y,.008,fw.y)); c*=.96+.06*n2; c*=1.-.22*g*(1.-smoothstep(.05,.2,ff));}
    else if(L<11.5){float y=mod(q.y,.86); float s=smoothstep(.43-fw.y,.43+fw.y,y)*(1.-smoothstep(.86-2.*fw.y,.86,y)); c*=mix(vec3(1.),vec3(.80,.735,.66),s)*(.95+.1*n1); c*=1.-.25*max(gr(y-.43,.004,fw.y),gr(mod(q.x,.9),.003,fw.x)); gRo=.5;}
    else if(L<12.5){vec2 p=vec2(q.x+q.y,q.x-q.y)/1.5; vec2 f=floor(p); float h=mod(f.x+f.y,3.); vec3 d=h<.5?vec3(.025,.03,.04):h<1.5?vec3(.82,.79,.72):vec3(.20,.15,.11); float v=smoothstep(.47,.5,texture2D(tNoise,q/1.7+texture2D(tNoise,q/4.).rg*.2).r)*.16; c=d*(1.-v)+v*.4; gRo=.14;}
    else if(L<13.5){float h=mod(floor(q.x)+floor(q.y),2.); c=mix(c,c*.2+.03,h)*(.8+.35*texture2D(tNoise,q*3.).b); gRo=.95;}
    else {float r=floor(q.y/.1),x=q.x/.2+.5*mod(r,2.); float g=max(gr(fract(q.y/.1)*.1,.003,fw.y),gr(fract(x)*.2,.003,fw.x)); c*=.94+.08*hh(vec2(r,floor(x))); c*=1.-.35*g*(1.-smoothstep(.015,.06,ff)); gRo=.22;}
    diffuseColor.rgb=c;`],
   ['#include <roughnessmap_fragment>','float roughnessFactor=gRo;'],
   ['#include <emissivemap_fragment>',`{vec3 N=normalize(vWN); float up=N.y; float a=.50-.10*up+.05*N.x-.035*N.z+.04*abs(N.z); vec3 am=mix(vec3(1.02,1.,.96),vec3(1.10,.96,.80),uLit)*a*mix(1.,.86,uLit);
     vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(dot(V,normalize(vNormal)),0.,1.),4.)*(1.-gRo)*step(.5,up);
     totalEmissiveRadiance+=gEm>.5?diffuseColor.rgb*mix(1.7,2.3,uLit):diffuseColor.rgb*am+vec3(.42,.41,.39)*fr*mix(1.,.9,uLit);}`],
   ['#include <lights_fragment_maps>',`#include <lights_fragment_maps>
     #if defined(RE_IndirectDiffuse)
     irradiance*=.12;
     #endif
     #if defined(RE_IndirectSpecular)
     radiance*=.10;
     #endif`]]});
let IM,GM,SM;export const im=()=>IM??=imat();
export const glass=()=>GM??=new THREE.MeshStandardMaterial({color:0x9fc0c8,transparent:true,opacity:.16,roughness:.04,metalness:0,depthWrite:false,side:THREE.DoubleSide});
export const shade=()=>SM??=new THREE.MeshBasicMaterial({map:canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.55,'rgba(0,0,0,.36)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});

// ------------------------------------------------------------------ plan: P bir çokgen, kenarı edge
export const edge=(P,i)=>{const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{a,b,l,u,n:[u[1],-u[0]],ang:Math.atan2(u[1],u[0]),at:(t,v=0)=>[a[0]+u[0]*t-u[1]*v,a[1]+u[1]*t+u[0]*v]}};
export const inset=(P,e)=>P.map((p,i)=>{const a=edge(P,(i+P.length-1)%P.length),b=edge(P,i),k=1+a.n[0]*b.n[0]+a.n[1]*b.n[1];return[p[0]-(a.n[0]+b.n[0])*e/Math.max(k,.35),p[1]-(a.n[1]+b.n[1])*e/Math.max(k,.35)]});
export const nearEdge=(P,x,y)=>{let k=0,d=1e9;P.forEach((p,i)=>{const e=edge(P,i),m=e.at(e.l/2),q=Math.hypot(m[0]-x,m[1]-y);if(q<d){d=q;k=i}});return edge(P,k)};

// ------------------------------------------------------------------ devrilen eşyalar
export const M4=new THREE.Matrix4(),Qt=new THREE.Quaternion(),V3=new THREE.Vector3(),S3=new THREE.Vector3(1,1,1),EU=new THREE.Euler();
export class Loose{
  constructor(R,types){this.R=R;this.T=types;this.L=[];this.act=new Set()}
  add(k,x,y,a){const i={k,hx:x,hy:y,ha:a,x,z:-y,y:0,a,rx:0,rz:0,on:0};this.L.push(i);return i}
  build(g){this.me={};this.g=new Map();for(const k in this.T){const L=this.L.filter(i=>i.k===k),t=this.T[k];if(!L.length)continue;const me=new THREE.InstancedMesh(t.geo,im(),L.length);me.castShadow=me.receiveShadow=true;me.frustumCulled=false;me.userData.dyn=1;const pg=new THREE.PlaneGeometry(t.sh[0],t.sh[1]);pg.rotateX(-Math.PI/2);const sh=new THREE.InstancedMesh(pg,shade(),L.length);sh.frustumCulled=false;sh.userData.dyn=1;sh.renderOrder=1;g.add(me,sh);this.me[k]={me,sh};L.forEach((i,n)=>{i.n=n;const c=Math.floor(i.x/2)+','+Math.floor(i.z/2);(this.g.get(c)||this.g.set(c,[]).get(c)).push(i);this.put(i)})}}
  put(i){const m=this.me[i.k];if(i.on)Qt.setFromEuler(EU.set(i.rx,i.a,i.rz,'YXZ'));else Qt.setFromEuler(EU.set(0,i.a,0));M4.compose(V3.set(i.x,this.R.y+i.y,i.z),Qt,S3);m.me.setMatrixAt(i.n,M4);m.me.instanceMatrix.needsUpdate=true;if(i.on===0||i.fresh){Qt.setFromEuler(EU.set(0,i.a,0));M4.compose(V3.set(i.x,this.R.y+.012,i.z),Qt,i.on?new THREE.Vector3(0,0,0):S3);m.sh.setMatrixAt(i.n,M4);m.sh.instanceMatrix.needsUpdate=true;i.fresh=0}}
  reset(){for(const i of this.act){Object.assign(i,{x:i.hx,z:-i.hy,y:0,a:i.ha,rx:0,rz:0,on:0});this.put(i)}this.act.clear()}
  /** çevredeki eşyalar */
  *near(x,z,r){const n=Math.ceil(r/2);const X=Math.floor(x/2),Z=Math.floor(z/2);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const o of this.g.get((X+i)+','+(Z+j))||[])if(!o.on)yield o}
  walk(p){for(const o of this.near(p.x,p.z,1)){const r=this.T[o.k].r+.24,dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-3){p.x+=dx/d*(r-d);p.z+=dz/d*(r-d)}}}
  step(dt,cars){let hits=0;const R=this.R;for(const c of cars){if(Math.hypot(c.x-R.cx,c.z+R.cy)>R.R+6||c.speed<.7)continue;const cs=Math.cos(c.psi),sn=Math.sin(c.psi);const kick=o=>{const dx=o.x-c.x,dz=o.z-c.z,a=dx*cs+dz*sn,b=-dx*sn+dz*cs,r=this.T[o.k].r*.75;if(Math.abs(a)>2.25+r||Math.abs(b)>.95+r||o.y>1.3)return;const v=Math.min(c.speed,22),s=b>=0?1:-1;o.vx=c.wvx*(.7+.5*Math.random())-sn*s*v*.35;o.vz=c.wvz*(.7+.5*Math.random())+cs*s*v*.35;o.vy=1+v*.16+Math.random()*1.6;o.wx=(Math.random()-.5)*v*1.1;o.wz=(Math.random()-.5)*v*1.1;o.wa=(Math.random()-.5)*v*.8;if(!o.on){o.fresh=1;c.setW(c.wvx*.988,c.wvz*.988);hits++}o.on=1;this.act.add(o)};
      for(const o of this.near(c.x,c.z,4))kick(o);if(c.speed>2)for(const o of this.act)if(o.on===2||o.y<.6)kick(o)}
    for(const o of this.act){if(o.on===2)continue;const h=this.T[o.k].h;o.vy-=12*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.rx+=o.wx*dt;o.rz+=o.wz*dt;o.a+=o.wa*dt;if(!inPoly(o.x,-o.z,R.P)){o.x-=o.vx*dt*2;o.z-=o.vz*dt*2;o.vx*=-.35;o.vz*=-.35}
      // yatık dururken merkezin yüksekliği
      const c=Math.abs(Math.cos(o.rx)*Math.cos(o.rz)),low=lerp(h*.32,0,c)+(Math.cos(o.rx)*Math.cos(o.rz)<0?h:0);if(o.y<low){o.y=low;if(o.vy<0)o.vy*=-.28;const f=Math.exp(-dt*5);o.vx*=f;o.vz*=f;o.wa*=f;const near=v=>Math.round(v/(Math.PI/2))*Math.PI/2;o.wx+=((near(o.rx)-o.rx)*60-o.wx*9)*dt;o.wz+=((near(o.rz)-o.rz)*60-o.wz*9)*dt;if(Math.hypot(o.vx,o.vz)<.12&&Math.abs(o.vy)<.35&&Math.abs(o.wx)+Math.abs(o.wz)<.25)o.on=2}this.put(o)}
    return hits}
}
export const mk=f=>{const g=new Geo;f((x,y,z,a,b,c,col,r=0)=>g.box(x,y,z,a,b,c,r,col),g);return g.build()};
export const chairGeo=(c,leg=[.05,.05,.055,8],wood=0)=>mk(b=>{b(0,.45,0,.42,.045,.42,c);b(-.20,.70,0,.035,.34,.40,c);if(wood){b(-.2,.50,.18,.035,.9,.035,leg);b(-.2,.50,-.18,.035,.9,.035,leg)}for(const x of[-.18,.18])for(const z of[-.18,.18])b(x,.22,z,.032,.44,.032,leg);for(const z of[-.18,.18])b(-.2,.58,z,.028,.28,.028,leg)});
export const tableGeo=(w,d,c,leg=[.05,.05,.055,8])=>mk(b=>{b(0,.735,0,w,.035,d,c);b(0,.69,0,w-.12,.05,d-.12,leg);for(const x of[-1,1])for(const z of[-1,1])b(x*(w/2-.07),.35,z*(d/2-.07),.045,.7,.045,leg)});

// ------------------------------------------------------------------ inşa
export class RB{
  constructor(E,R){this.E=E;this.R=R;this.w=new Geo;this.o=new Geo;this.og=new Geo;this.gl=new Geo;this.dk=new Geo;this.g=new THREE.Group();this.sh=[];E.scene.add(this.g);this.sg=new Signs(this.g);this.uv=null;R.g=this.g;R.on=true}
  fr(x,y,a,h=this.R.y){const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+u*c-v*s,y+u*s+v*c],mkb=G=>(u,z,v,su,sh,sv,cl,r=0)=>{const p=at(u,v);G.box(p[0],h+z,-p[1],su,sh,sv,a+r,cl)};const f={x,y,a,h,at,G:this.w,n:(u,v)=>[u*c-v*s,u*s+v*c],box:mkb(this.w),out:mkb(this.o),glass:mkb(this.gl),
    quad:(G,p,q,z0,z1,col)=>{const A=at(...p),B=at(...q),l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[(B[1]-A[1])/l,0,(B[0]-A[0])/l];G.quad([A[0],h+z0,-A[1]],[B[0],h+z0,-B[1]],[B[0],h+z1,-B[1]],[A[0],h+z1,-A[1]],n,[[0,0],[l,0],[l,z1-z0],[0,z1-z0]],col)},
    solid:(u0,v0,u1,v1,x)=>{const q=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];q.forEach((p,i)=>{const n=q[(i+1)%4];this.E.col.seg(p[0],-p[1],n[0],-n[1],x)})},wall:(p,q,x)=>{const A=at(...p),B=at(...q);this.E.col.seg(A[0],-A[1],B[0],-B[1],x)},
    circ:(u,v,r,x)=>{const p=at(u,v);this.E.col.circle(p[0],-p[1],r,undefined,x)},shade:(u,v,su,sv,z=0)=>{const p=at(u,v);this.sh.push([p[0],h+z,-p[1],su,sv,a])},
    man:(u,v,da,o={})=>{const p=at(u,v);return this.E.C.add(p[0],p[1],a+da,{h:h+(o.up||0)+((o.an===A.SIT||o.an===A.SITCUP)?.05:0),room:this.R,...o,up:0})},
    sign:(t,u,v,z,nu,nv,w,H,o)=>{const p=at(u,v);this.sg.add(t,[p[0],h+z,p[1]],f.n(nu,nv),w,H,o)}};return f}
  /** odanın açılıp kapanan parçası: aynı ölçülerle örülür, kendi grubundadır. bitir() örgüyü kurar */
  parca(){const p=Object.create(RB.prototype),g=new THREE.Group();Object.assign(p,{E:this.E,R:this.R,w:new Geo,o:new Geo,gl:new Geo,sh:[],g,sg:new Signs(g)});this.g.add(g);
    p.bitir=()=>{const m=new THREE.Mesh(p.w.build(),im());m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;g.add(m);return g};return p}
  /** düz çokgen (zemin/tavan) */
  slab(P,z,col,up=true,holes=[],rot=this.R.rot||0,G=this.w){const s=P.map(p=>new THREE.Vector2(...p)),H=holes.map(r=>r.map(p=>new THREE.Vector2(...p))),T=THREE.ShapeUtils.triangulateShape(s,H),al=[...s,...H.flat()],k=G.count,c=Math.cos(rot),q=Math.sin(rot),h=this.R.y+z;for(const p of al)G.vert(p.x,h,-p.y,0,up?1:-1,0,p.x*c+p.y*q,-p.x*q+p.y*c,col);for(const t of T)G.i.push(k+t[0],k+t[up?1:2],k+t[up?2:1])}
  /** odanın iç duvarları. win(i,e): kenardaki pencereler [t0,t1,z0,z1] */
  shell({wall=[.9,.88,.84,0],win,frame=[.85,.85,.84,8],H:H0=this.R.H,ust,skirt=[.12,.12,.13,2],skip,col=true,mull=1.4,temel=0}={}){const{R,w}=this,P=R.P,y=R.y;for(let i=0;i<P.length;i++){const e=edge(P,i),H=ust?.(e)??H0;if(skip?.(i,e))continue;
      if(temel){const A=e.at(0),B=e.at(e.l);w.quad([A[0],y-temel,-A[1]],[B[0],y-temel,-B[1]],[B[0],y+.02,-B[1]],[A[0],y+.02,-A[1]],[e.n[0],0,-e.n[1]],[[0,0],[e.l,0],[e.l,temel],[0,temel]],[.62,.60,.57,2])} // döşemenin altı dışarıdan boş görünmesin
      const D=R.doors.filter(d=>Math.abs((d.c[0]-e.a[0])*e.n[0]+(d.c[1]-e.a[1])*e.n[1])<.8&&Math.abs(d.n[0]*e.n[0]+d.n[1]*e.n[1]-1)<.02).map(d=>{const t=(d.c[0]-e.a[0])*e.u[0]+(d.c[1]-e.a[1])*e.u[1];return[t-d.w/2,t+d.w/2,0,d.h,1]}).filter(d=>d[1]>0&&d[0]<e.l);
      const F=(R.front||[]).map(([f,a,b])=>{if(Math.abs((f.a[0]-e.a[0])*e.n[0]+(f.a[1]-e.a[1])*e.n[1])>.8||f.n[0]*e.n[0]+f.n[1]*e.n[1]<.99)return null;const t=(f.a[0]-e.a[0])*e.u[0]+(f.a[1]-e.a[1])*e.u[1];return[Math.max(0,t+a),Math.min(e.l,t+b),0,Math.min(H,R.H)-.05,2]}).filter(o=>o&&o[1]-o[0]>.05);
      const O=[...(F.length?F:D),...(win?.(i,e)||[])].sort((a,b)=>a[0]-b[0]);let c=0;const q=(t0,t1,z0,z1)=>{if(t1-t0<.01||z1-z0<.01)return;const A=e.at(t1),B=e.at(t0);w.quad([A[0],y+z0,-A[1]],[B[0],y+z0,-B[1]],[B[0],y+z1,-B[1]],[A[0],y+z1,-A[1]],[-e.n[0],0,e.n[1]],[[-t1,z0],[-t0,z0],[-t0,z1],[-t1,z1]],wall);if(z0<.01&&skirt){const a=e.at((t0+t1)/2,.02);w.box(a[0],y+.06,-a[1],t1-t0,.12,.03,e.ang,skirt)}};
      const sg=(t0,t1)=>{if(col&&t1-t0>.05){const a=e.at(t0),b=e.at(t1);this.E.col.seg(a[0],-a[1],b[0],-b[1])}};
      const bar=(t,z,su,sh,d=.14)=>{const a=e.at(t,-.02);w.box(a[0],y+z,-a[1],su,sh,d,e.ang,frame)};
      for(const o of O){q(c,o[0],0,H);sg(c,o[0]);q(o[0],o[1],0,o[2]);q(o[0],o[1],o[3],H);if(!o[4]){if(o[2]<2)sg(o[0],o[1]);const n=Math.max(1,Math.round((o[1]-o[0])/mull));for(let k=0;k<=n;k++)bar(lerp(o[0],o[1],k/n),(o[2]+o[3])/2,.06,o[3]-o[2]);for(const z of[o[2],o[3],...(o[3]-o[2]>2.6?[lerp(o[2],o[3],.36),lerp(o[2],o[3],.70)]:[])])bar((o[0]+o[1])/2,z,o[1]-o[0],.07)}else if(o[4]===1){for(const t of[o[0],o[1]]){const a=e.at(t,-.28);w.box(a[0],y+o[3]/2,-a[1],.16,o[3],.85,e.ang,frame)}const a=e.at((o[0]+o[1])/2,-.28);w.box(a[0],y+o[3]+.06,-a[1],o[1]-o[0]+.16,.14,.85,e.ang,frame)}c=Math.max(c,o[1])}
      q(c,e.l,0,H);sg(c,e.l)}}
  /** vitrin: kasa, cam ve kapı boşluğu (hep görünür) */
  front({cl=[.05,.05,.055,4],base=.35,bc=null,h=null,step=1.7}={}){const R=this.R;for(const[e,a,b]of R.front){const H=(h??R.H)-.12,D=R.doors.filter(d=>d.e.a[0]===e.a[0]&&d.e.a[1]===e.a[1]),f=this.fr(...e.at(0,.05),e.ang);const col=(x,y)=>{const p=e.at(x,.1),q=e.at(y,.1);this.E.col.seg(p[0],-p[1],q[0],-q[1])};
      const pane=(x,y)=>{if(y-x<.12)return;const n=Math.max(1,Math.round((y-x)/step));for(let i=0;i<=n;i++)f.out(lerp(x,y,i/n),H/2,0,.07,H,.12,cl);f.out((x+y)/2,base/2,0,y-x,base,.14,bc||cl);f.glass((x+y)/2,(H+base)/2,0,y-x,H-base,.012,[1,1,1,0]);col(x,y)};
      let c=a;for(const d of D){pane(c,d.t-d.w/2);for(const s of[-1,1])f.out(d.t+s*d.w/2,H/2,0,.09,H,.16,cl);f.out(d.t,d.h+.05,0,d.w,.10,.14,cl);f.glass(d.t,(H+d.h)/2,0,d.w,H-d.h,.012,[1,1,1,0]);
        // açık duran kapı kanatları
        for(const s of[-1,1])if(d.w>1.7)f.glass(d.t+s*(d.w/2-.03),d.h/2,-.45,.015,d.h-.1,.85,[1,1,1,0]);c=d.t+d.w/2}pane(c,b);f.out((a+b)/2,H+.04,0,b-a,.14,.16,cl);
      f.quad(this.dk,[a,.55],[b,.55],0,H,[1,1,1,0])}}
  /** kapı önündeki rampa ve yanakları (hep görünür) */
  ramps(){const R=this.R,G=this.o,E=this.E,sf=(p)=>E.ground.surface(p[0],-p[1],0,{}).y,h=p=>E.ground.h(p[0],-p[1])+.05;for(const d of R.doors){const v0=-d.ramp,V=[v0,-.15,1.4],a=d.t-d.w/2,b=d.t+d.w/2,C=[.30,.285,.265,2],Y=v=>d.y(...d.e.at(d.t,v))-.012,P=(t,v,y)=>{const p=d.e.at(t,v);return[p[0],y,-p[1]]};
      for(let i=0;i<2;i++){const x=V[i],y=V[i+1];G.quad(P(a,x,Y(x)),P(b,x,Y(x)),P(b,y,Y(y)),P(a,y,Y(y)),[0,1,0],[[0,0],[d.w,0],[d.w,y-x],[0,y-x]],C)}
      const N=6;for(const[t,s]of[[a,1],[b,-1]])for(let i=0;i<N;i++){const x=lerp(v0,.3,i/N),y=lerp(v0,.3,(i+1)/N),hx=Math.max(Y(x),h(d.e.at(t-s*.06,x))),hy=Math.max(Y(y),h(d.e.at(t-s*.06,y))),n=[d.u[0]*s,0,-d.u[1]*s],q=[P(t,y,Y(y)-1),P(t,x,Y(x)-1),P(t,x,hx),P(t,y,hy)],uv=[[0,0],[.5,0],[.5,1],[0,1]];if(s<0)q.reverse();G.quad(...q,n,uv,C);G.quad(q[3],q[2],q[1],q[0],n.map(k=>-k),uv,C)}
      G.quad(P(b,v0,Y(v0)),P(a,v0,Y(v0)),P(a,v0-.02,Y(v0)-.8),P(b,v0-.02,Y(v0)-.8),[d.n[0],0,-d.n[1]],[[0,0],[1,0],[1,1],[0,1]],C);
      // önündeki kaldırım rampadan yüksekse aradaki dik yüz (yoksa altından gökyüzü görünür)
      const y0=Y(v0),ust=t=>Math.max(y0,sf(d.e.at(t,v0-.06)));for(let i=0;i<N;i++){const x=lerp(a,b,i/N),y=lerp(a,b,(i+1)/N),hx=ust(x),hy=ust(y);if(Math.max(hx,hy)<y0+.03)continue;const q=[P(x,v0,y0-.02),P(y,v0,y0-.02),P(y,v0,hy),P(x,v0,hx)],n=[-d.n[0],0,d.n[1]],uv=[[0,0],[.5,0],[.5,.2],[0,.2]];G.quad(...q,n,uv,C);G.quad(q[3],q[2],q[1],q[0],n.map(k=>-k),uv,C)}}}
  done(){this.ramps();const{E,R}=this,add=(G,m,g,cs,rs)=>{if(!G.count)return;const me=new THREE.Mesh(G.build(),m);me.castShadow=cs;me.receiveShadow=rs;me.matrixAutoUpdate=false;g.add(me);return me};
    add(this.w,im(),this.g,true,true);add(this.o,E.mats.w,E.scene,true,true);add(this.og,E.mats.g,E.scene,false,true);const gm=add(this.gl,glass(),E.scene,false,false);if(gm)gm.renderOrder=3;R.dark=add(this.dk,E.dark,E.scene,false,false);
    if(this.sh.length){const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);const s=new THREE.InstancedMesh(pg,shade(),this.sh.length);this.sh.forEach(([x,y,z,a,b,r],i)=>{Qt.setFromEuler(EU.set(0,r,0));s.setMatrixAt(i,M4.compose(V3.set(x,y+.012,z),Qt,new THREE.Vector3(a,1,b)))});s.userData.dyn=1;s.renderOrder=1;s.computeBoundingSphere();this.g.add(s)}
    if(R.loose){R.loose.build(this.g)}}
}
