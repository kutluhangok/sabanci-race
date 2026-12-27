// Kamera
import {icKapat,icKare} from '../car/arac-ici.js';
import {clamp,lerp,smooth} from '../core.js';
import {PHONE} from '../device.js';
import {bak,bakUygula} from './bakis.js';
import {karakterKamera} from './character.js';
import {fotoKamera} from './foto.js';
import {tc} from './input.js';
import {HCAM} from './setup.js';
import {garUzak} from '../world/garaj-yer.js';
import {foot,S,cam,D,G,w,wOut,keys,opt,camD} from './state.js';
import * as THREE from 'three';

let icAcik=false; // bu karede araç içi çizildi mi
/** direksiyon kamerası, içi hazır araçta: göz sürücü koltuğunda. Geriye bakınca iki koltuğun arasına kayar, yoksa kafalık her yeri kapatır */
function koltuk(e,dt,back,off){const v=e.v,[x,y,z]=v.ic.O.e,k=back<0?1:smooth(1.3,2.6,Math.abs(bak.y));icAcik=true;off.set(x+.10*k,y+.01*k,z*(1-k));icKare(v,e.p,dt,smooth(200,420,w.sky.K.far))}
// modifiye ekranında kameranın gittiği açı, parçaya göre (0 burun, artınca sol yan, π arka)
const PARCA={c:.85,s:.42,r:1.25,w:2.3,h:1.35,n:1.0,e:.32,t:1.3};
/** modifiye ekranı: araç panelin boş bıraktığı yerde durur. Duvar kamerayı yaklaştırınca açı genişler, araç aynı boyda kalır.
 *  700 pikselden dar pencerede panel alttadır (style.css), araç üst yarıya çıkar */
function garajKamera(p,g,dt){const T=S.tune;T.k+=dt;T.o+=((PARCA[T.foc]??.75)+.10*Math.sin(T.k*.35)-T.o)*(1-Math.exp(-dt*2.2));
  const W=innerWidth,alt=!PHONE&&W<=700,a=p.psi+T.o,R0=PHONE?4.6:W>900?4.75:5.6,R=garUzak(T.o,R0),t=Math.min(.78,.51*R0/R),yan=alt?0:PHONE||W>900?.95:.5*R*t*cam.aspect,q=smooth(1.6,2.2,T.o),k=1.7*q/* arkadan bakınca kuyruğa bak */,asagi=alt?(.4-.2*q)*R*t:0,x=g.position.x-Math.cos(p.psi)*k,z=g.position.z-Math.sin(p.psi)*k;
  cam.position.set(g.position.x+Math.cos(a)*R,g.position.y+1.32,g.position.z+Math.sin(a)*R);cam.lookAt(x+Math.sin(a)*yan,g.position.y+.55-asagi,z-Math.cos(a)*yan);cam.fov=lerp(cam.fov,Math.atan(t)*114.6,.2);cam.updateProjectionMatrix()}
export function camera(dt,ex){icAcik=false;yerlestir(dt,ex);if(!icAcik&&S.me)icKapat(S.me.v)}
function yerlestir(dt,ex){cam.near=.14;if(S.foto){fotoKamera();return}if(foot.on&&!S.pas){foot.camera(cam,dt);return}if(S.pas)ex=0;const e=S.pas||S.me,p=e.p,g=e.v.group,sp=p.speed;let fov=62;
  if(S.kr){karakterKamera(dt);return}
  if(S.state==='menu'){D.orbit+=dt;const n=innerWidth/innerHeight,fr=innerWidth>860?Math.max(.24,(innerWidth-800-innerWidth*.068)/innerWidth):.9,a=HCAM+.26*Math.sin(D.orbit*.16),R=9,x=p.x+Math.cos(a)*R,y=-p.z+Math.sin(a)*R;cam.position.set(x,Math.max(G.surface(x,-y,-1,wOut).y+.55,g.position.y+1.15+.2*Math.sin(D.orbit*.23)),-y);cam.lookAt(g.position.x,g.position.y+.72,g.position.z);cam.fov=clamp(2*Math.atan(5.2/(2*n*fr*R))*57.3,30,60);cam.updateProjectionMatrix();return}
  if(S.tune){garajKamera(p,g,dt);return}
  if(S.wash){D.orbit+=dt*.45;const a=D.orbit+p.psi+.7,R=5.2,h=1.15+.35*Math.sin(D.orbit*.7),x=g.position.x+Math.cos(a)*R,z=g.position.z+Math.sin(a)*R;cam.position.set(x,Math.max(G.surface(x,z,-1,wOut).y+.45,g.position.y+h),z);cam.lookAt(g.position.x,g.position.y+.55,g.position.z);cam.fov=lerp(cam.fov,42,.2);cam.updateProjectionMatrix();return}
  const back=keys.back||tc?.back?-1:1,fx=Math.cos(p.psi+p.r*ex),fz=Math.sin(p.psi+p.r*ex);D.shake=Math.max(0,D.shake-dt*2.6);const rough=(p.surf.filter(q=>q>1).length*.009+.0022)*Math.min(1,sp/30)+D.shake*.10,sh=()=>(Math.random()-.5)*rough;
  if(opt.cam===2||opt.cam===1){const off=opt.cam===2?new THREE.Vector3(2.5,.62,0):new THREE.Vector3(.98,1.17,0),ic=opt.cam===1&&!S.pas&&!!e.v.ic;if(ic){koltuk(e,dt,back,off);off.add(e.v.chassis.position)}off.applyEuler(e.v.chassis.rotation).applyQuaternion(g.quaternion).add(g.position);cam.position.copy(off);const d=new THREE.Vector3(back,opt.cam===2?0:-.055,p.steer*.05).applyQuaternion(g.quaternion);cam.up.set(0,1,0).lerp(new THREE.Vector3(0,1,0).applyQuaternion(g.quaternion),.6);cam.lookAt(off.x+d.x*10+sh()*4,off.y+d.y*10+sh()*4,off.z+d.z*10);cam.up.set(0,1,0);bakUygula(dt,true,g);fov=ic?66+Math.min(8,sp*.12):68+Math.min(16,sp*.22)}
  else{const vx=p.wvx,vz=p.wvz,m=clamp((sp-4)/10,0,1)*.42;let dx=lerp(fx,vx/(sp||1),p.vx>0?m:0),dz=lerp(fz,vz/(sp||1),p.vx>0?m:0);const k=1-Math.exp(-dt*(5.2+sp*.06));camD.x+=(dx-camD.x)*k;camD.z+=(dz-camD.z)*k;const l=Math.hypot(camD.x,camD.z)||1,ux=camD.x/l*back,uz=camD.z/l*back;const dist=5.35+Math.min(1.1,sp*.018)-clamp(p.ax*.035,-.35,.3);const gx=g.position.x-ux*dist,gz=g.position.z-uz*dist;const gyy=G.surface(gx,gz,p.hint,wOut).y,hy=Math.max(g.position.y+1.62-p.gp*dist*.45*back,gyy+.75);S.cy=S.cy===undefined||Math.abs(S.cy-hy)>4?hy:S.cy+(hy-S.cy)*(1-Math.exp(-dt*11));cam.position.set(gx+sh(),S.cy+sh(),gz+sh());cam.lookAt(g.position.x+ux*2.4,g.position.y+.98+p.gp*2*back,g.position.z+uz*2.4);bakUygula(dt,false,g,ux*2.4,uz*2.4);cam.near=.3;/* dış kamerada derinlik payı: uzak cephe şeritleri titremez */fov=58+Math.min(20,sp*.30)}
  D.fovS+=(fov-D.fovS)*(1-Math.exp(-dt*5));cam.fov=D.fovS;cam.updateProjectionMatrix()}

// kameranın içine giren rakibi gösterme
export function hideNear(){for(const e of S.cars){if(e.hero)continue;const p=e.p,dx=cam.position.x-p.x,dz=cam.position.z-p.z,c=Math.cos(p.psi),s=Math.sin(p.psi);const a=dx*c+dz*s,b=-dx*s+dz*c;e.v.group.visible=(!e.trf||dx*dx+dz*dz<9e4)&&(foot.on||!(Math.abs(a)<3.1&&Math.abs(b)<1.35&&cam.position.y-p.y<2.6))}}
