// Yakındaki havalimanına alçalan yolcu uçakları: arada bir kampüsün kuzeyinden geçer, sesi uzaktan gelir
import * as THREE from 'three';
import {clamp,U} from './core.js';
import {Loft,loftMat} from './world/loft.js';
function geo(tail){const L=new Loft(),W=[.88,.89,.90,.35],G=[.52,.54,.56,.4],DK=[.05,.06,.07,.3];
  L.tube([[19.2,-.35,0,.15,.15],[18.6,-.25,0,.9,.85],[17.2,0,0,1.55,1.5],[15,.1,0,1.9,1.95],[-8,.1,0,1.9,1.95],[-13,.45,0,1.4,1.5],[-17.5,1.0,0,.55,.65],[-19,1.15,0,.15,.2]],(x,y,z)=>x>16.6&&x<17.9&&y>.45?DK:y<-.7?G:Math.abs(y-.55)<.22&&x<14&&x>-12&&Math.abs(z)>1?[.10,.12,.15,.2]:W,{seg:20});
  for(const s of[1,-1]){const wing=(P,t)=>{const up=P.map(p=>[p[0],p[1]+t,p[2]*s]),dn=P.map(p=>[p[0],p[1]-t,p[2]*s]);L.plate(up,[.66,.68,.70,.4]);L.plate(dn,G);L.plate([up[0],up[1],dn[1],dn[0]],G);L.plate([up[2],up[3],dn[3],dn[2]],G)};
    wing([[4.2,-1.0,1.5],[-4.0,.55,17.0],[-5.6,.55,17.0],[-3.2,-1.0,1.5]],.16);wing([[-14.2,1.2,.5],[-17.0,1.6,6.4],[-18.3,1.6,6.4],[-17.6,1.2,.5]],.09);L.plate([[-4.1,.55,17*s],[-5.6,.55,17*s],[-6.4,2.6,17.5*s],[-5.6,2.6,17.5*s]],tail);
    L.tube([[4.6,-2.2,5.6*s,1.0,1.0],[4.0,-2.2,5.6*s,1.15,1.15],[1.6,-2.15,5.6*s,1.0,1.0],[.2,-2.1,5.6*s,.6,.6]],(x)=>x>4.4?DK:tail,{seg:14});
    // iniş takımı açık
    L.tube([[-1.6,-1.2,2.9*s,.14,.14],[-1.6,-3.5,2.9*s,.14,.14]],G,{seg:6});for(const o of[-.6,.6])L.ball(-1.6+o,-3.7,2.9*s,.55,.55,.35,DK,{seg:8,n:5})}
  L.tube([[14,-1.6,0,.1,.1],[14,-3.5,0,.1,.1]],G,{seg:6});L.ball(14,-3.7,0,.42,.42,.3,DK,{seg:8,n:5});
  for(const o of[-.12,.12])L.plate([[-12.6,1.5,o],[-17.0,7.4,o],[-19.2,7.4,o],[-18.4,1.4,o]],tail);return L.build()}
export class Planes{
  constructor(scene){this.s=scene;this.on=false;this.wait=35;this.g=new THREE.Group();this.g.visible=false;this.g.userData.dyn=1;const T=[[.06,.10,.32,.4],[.55,.05,.06,.4],[.02,.30,.34,.4]];this.v=T.map(t=>{const m=new THREE.Mesh(geo(t),loftMat());m.visible=false;m.userData.dyn=1;this.g.add(m);return m});
    const lt=(x,y,z,r,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),new THREE.MeshBasicMaterial({color:c,fog:false}));m.position.set(x,y,z);m.userData.dyn=1;this.g.add(m);return m};this.nav=[lt(-4.4,.6,-17.2,.35,new THREE.Color(9,.3,.2)),lt(-4.4,.6,17.2,.35,new THREE.Color(.3,9,1.2))];this.st=[lt(-19.2,1.3,0,.4,new THREE.Color(12,12,12)),lt(0,-2.2,0,.4,new THREE.Color(12,1,.6))];this.ld=[lt(6.2,-1,2.4,.5,new THREE.Color(16,15,12)),lt(6.2,-1,-2.4,.5,new THREE.Color(16,15,12))];scene.add(this.g)}
  /** SAW yaklaşma hattı: doğu-kuzeydoğudan batı-güneybatıya, alçalarak */
  go(){this.on=true;this.t=0;const a=(90-238)*Math.PI/180,h=this.h=[Math.cos(a),Math.sin(a)],off=550+Math.random()*900;this.c=[-50+h[1]*off,120-h[0]*off];this.v.forEach((m,i)=>m.visible=i===(this.k??0));this.k=((this.k??0)+1)%3;this.V=74+Math.random()*8;this.H=430+Math.random()*120}
  update(dt,cam,snd,inside){if(!this.on){this.wait-=dt;if(this.wait<=0)this.go();else{snd?.plane?.(null);return}}this.t+=dt;const s=-4200+this.V*this.t;if(s>4200){this.on=false;this.g.visible=false;this.wait=95+Math.random()*130;snd?.plane?.(null);return}
    const x=this.c[0]+this.h[0]*s,y=this.c[1]+this.h[1]*s,H=this.H-s*.052;this.g.visible=true;this.g.position.set(x,H,-y);this.g.rotation.set(0,Math.atan2(this.h[1],this.h[0]),0);this.g.rotateZ(.03);const b=U.uTime.value%1.3;this.st[0].visible=b<.07||b>.16&&b<.22;this.st[1].visible=b>.6&&b<.72;for(const l of this.nav)l.visible=true;
    const dx=x-cam.position.x,dz=-y-cam.position.z,dy=H-cam.position.y,D=Math.hypot(dx,dy,dz),vr=(this.h[0]*dx-this.h[1]*dz)/D;snd?.plane?.({D,pan:(dx*cam.matrixWorld.elements[0]+dz*cam.matrixWorld.elements[2])/D,dop:1-vr*this.V/343,back:clamp(vr,-1,1),inside})}
}
