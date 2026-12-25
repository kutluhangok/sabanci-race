// Arabadayken etrafa bakış: fareyle sağ tuş basılıyken sürüklenir, dokunmatikte ekranın sağında parmak kaydırılır. Bırakınca yavaşça öne döner
import {clamp} from '../core.js';
import {PHONE} from '../device.js';
import {D,G,S,foot,ski,cam,wOut} from './state.js';
import * as THREE from 'three';

/** y: yana (radyan), p: yukarı aşağı, tut: bakılıyor mu, t: bırakalı kaç sn */
export const bak={y:0,p:0,tut:false,t:0};
export const arabada=()=>!ski.on&&(!foot.on||!!S.pas);
const olur=()=>arabada()&&(S.state==='race'||S.state==='count')&&!S.map&&!S.pz&&!D.paused&&!S.tune&&!S.wash&&!D.MG&&!D.S_ex;
export function bakCevir(dx,dy){if(!olur())return;bak.y+=dx;bak.p=clamp(bak.p+dy,-.45,1.1)}
export function bakTut(v){if(v===bak.tut)return;bak.tut=v;bak.t=0;if(!v)bak.y=Math.atan2(Math.sin(bak.y),Math.cos(bak.y))} // geri dönüş kısa yoldan
let menu=false;
if(!PHONE){addEventListener('pointerdown',e=>{if(e.button!==2)return;menu=olur()&&!e.target.closest?.('#crp,input');if(!menu)return;bakTut(true);try{document.documentElement.setPointerCapture(e.pointerId)}catch{}});
  addEventListener('pointermove',e=>{if(!bak.tut)return;if(!(e.buttons&2)){bakTut(false);return}bakCevir(clamp(e.movementX,-150,150)*.0052,clamp(e.movementY,-150,150)*.0042)});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(n==='pointercancel'||e.button===2||!(e.buttons&2))bakTut(false)});addEventListener('blur',()=>bakTut(false));
  addEventListener('contextmenu',e=>{if(menu){e.preventDefault();menu=false}})}
const v=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
/** kamera yerleştikten sonra çağrılır. ic: direksiyon ya da tampon kamerası; g: arabanın grubu; hx,hz: arkadan kameranın baktığı noktanın arabaya uzaklığı */
export function bakUygula(dt,ic,g,hx,hz){if(!bak.tut){bak.t+=dt;if(!olur())bak.y=bak.p=0;else if(bak.t>.12){const k=Math.exp(-dt*2.6);bak.y*=k;bak.p*=k;if(Math.abs(bak.y)+Math.abs(bak.p)<.002)bak.y=bak.p=0}}if(!bak.y&&!bak.p)return;
  if(ic){cam.rotateOnWorldAxis(Y,-bak.y);cam.rotateX(-clamp(bak.p,-.45,.6));return}
  const ty=g.position.y+1;v.set(cam.position.x-g.position.x,cam.position.y-ty,cam.position.z-g.position.z);const R=v.length(),e=clamp(Math.asin(clamp(v.y/R,-1,1))+bak.p,-.12,1.35),a=Math.atan2(v.z,v.x)+bak.y,x=g.position.x+Math.cos(a)*Math.cos(e)*R,z=g.position.z+Math.sin(a)*Math.cos(e)*R;
  cam.position.set(x,Math.max(ty+Math.sin(e)*R,G.surface(x,z,-1,wOut).y+.4),z);const c=Math.cos(bak.y),s=Math.sin(bak.y);cam.lookAt(g.position.x+hx*c-hz*s,ty,g.position.z+hx*s+hz*c)}
