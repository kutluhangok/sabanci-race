// Arabadan inme, binme ve yürüme girdisi
import {clamp} from '../core.js';
import {in_} from './binek.js';
import {say,PHONE} from '../device.js';
import {dogma} from '../dogma.js';
import {sync} from './cars.js';
import {pause,tc} from './input.js';
import {unboard,friendCar,board} from './multi.js';
import {fits,footSpot,onRoad} from './places.js';
import {tekerFare,tekerAcik} from './teker.js';
import {foot,S,ski,opt,D,ui,w,G,wOut,col,skids,snd,canvas,post,camD,store,kc,net} from './state.js';

/** T: arabayı yürüyen oyuncunun yanına getir */
export function summon(){if(!foot.on||S.pas||ski.on||opt.mode!=='free'||S.state!=='race'||D.paused||S.pz||S.map)return;const p=S.me.p,x=foot.x,z=foot.z;if(Math.hypot(p.x-x,p.z-z)<5&&Math.abs(p.y-foot.y)<1.6){ui.msg('Araban yanında',say('F: bin','Binmek için ortadaki düğmeye dokun'),1.6);return}let b=null;if(!w.rooms.at(x,-z))for(const R of[3.4,5,7,10,14]){for(let k=0;k<16&&!b;k++){const a=foot.yaw+(k%2?1:-1)*Math.ceil(k/2)*.39,X=x+Math.cos(a)*R,Z=z+Math.sin(a)*R;for(const o of[Math.PI/2,0]){const y=G.surface(X,Z,-1,wOut).y;if(Math.abs(y-foot.y)<1.1&&fits(X,Z,a+o)&&col.ray(x,z,X,Z,foot.y+.8)>=1){b=[X,Z,a+o];break}}}if(b)break}
  if(b)p.place(...b);else onRoad(S.me,x,-z);sync(S.me,0);skids.last.clear();snd.cal('cagri');const d=Math.hypot(p.x-x,p.z-z);ui.msg('Araban geldi',d<16?say('F: bin','Yanına git, Arabaya bin düğmesi çıkar'):`En yakın yolda, ${Math.round(d)} m ötede`,2.2)}

// --- arabadan inme, binme
export const lock=()=>{if(PHONE||D.S_ex||D.MG)return;try{const r=canvas.requestPointerLock?.();r?.catch?.(()=>{})}catch{}},unlock=()=>{if(document.pointerLockElement){D.freeing=performance.now();document.exitPointerLock()}};

/** gezintiye arabasız başla: seçilen yerde yaya, araba yakındaki yolda */
export function yayaBasla([,x,y,a]=dogma(opt.yer)){const k=net.play?net.slot*1.4:0,q=footSpot(x-Math.sin(a)*k,y-Math.cos(a)*k);if(!q)return;Object.assign(foot,{on:true,x:q[0],z:q[1],y:q[2],vx:0,vz:0,vy:0,a,yaw:a,pitch:.12,em:0,look:9,cy:undefined,d:undefined,air:0});foot.put();post.first=true;lock()}

export function getOut(){if(opt.mode!=='free'||S.state!=='race'||S.wash||S.tune||D.paused||S.pz||S.map)return;const p=S.me.p;if(S.pas){unboard();return}
  if(ski.on){if(ski.speed>5)ui.msg('Önce yavaşla','',1.4);else if(ski.leave(foot)){snd.foot(3,1);post.first=true}else ui.msg('Kıyıya ya da iskeleye yanaş','',1.8);return}
  if(foot.bk){in_();return}
  if(foot.on){const e=friendCar();if(e&&Math.abs(e.p.y-foot.y)<2.5&&Math.hypot(e.p.x-foot.x,e.p.z-foot.z)<Math.hypot(foot.x-p.x,foot.z-p.z)){board(e);return}}
  if(foot.on){const d=Math.hypot(foot.x-p.x,foot.z-p.z);if(d>3.6||Math.abs(foot.y-p.y)>1.6){ui.msg('Araban uzakta',`${Math.round(d)} m ötede. Haritada sarı nokta.`,2);return}foot.leave();unlock();post.first=true;S.cy=undefined;camD.set(Math.cos(p.psi),0,Math.sin(p.psi));snd.door();return}
  if(p.speed>2.2){ui.msg('Önce dur','',1.4);return}if(!foot.exit(p)){onRoad(S.me,p.x,-p.z,p.psi);sync(S.me,0);if(!foot.exit(p))return;ui.msg('Araba yola alındı','Olduğu yerde kapı açılmıyordu.',2.4)}p.vx=p.vy=p.r=0;post.first=true;lock();snd.door();if(!store.get('footTip',0)){store.set('footTip',1);ui.msg('Yürüyorsun',say('Fare: bak · Shift: koş · Boşluk: zıpla · G: hareketler · F: arabaya bin','Solda yürü, sağda parmağını kaydırıp etrafa bak'),5)}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){/* kilit geç geldi, bu arada harita, çanta, telefon, mini oyun ya da sınav açıldı: fareyi bırak */if(S.map||S.pz||D.paused||D.MG||D.S_ex)unlock();return}/* fareyi oyun kendisi bıraktı (art arda iki kez de olabilir), Esc değil */if(D.MG||D.S_ex||performance.now()-D.freeing<400)return;if(foot.on&&!S.pas&&S.state==='race'&&!D.paused&&!S.map&&!S.pz)pause(true)});
addEventListener('mousemove',e=>{if(PHONE||!foot.on||S.pas||D.paused||!(document.pointerLockElement||e.buttons&1))return;if(tekerFare(e.movementX,e.movementY))return;foot.turn(clamp(e.movementX,-120,120)*.0024,clamp(e.movementY,-120,120)*.0021)});
canvas.addEventListener('mousedown',()=>{if(foot.on&&!D.MG&&!D.S_ex&&!S.pas&&!D.paused&&!S.pz&&!S.map&&!document.pointerLockElement)lock()});
// sol tık: elindekinden bir lokma
addEventListener('mousedown',e=>{if(e.button===0&&document.pointerLockElement&&!S.map&&!S.pz&&!D.paused&&!tekerAcik())foot.isir()});
export function footInput(){if(S.pz||S.map||D.S_ex||D.MG)return{f:foot.bk?-1:0,s:0};/* telefona bakan bisikletli durur */let f=(kc.KeyW||kc.ArrowUp?1:0)-(kc.KeyS||kc.ArrowDown?1:0),s=(kc.KeyD?1:0)-(kc.KeyA?1:0),turn=(kc.ArrowRight?1:0)-(kc.ArrowLeft?1:0),run=kc.ShiftLeft||kc.ShiftRight,jump=kc.Space;const g=[...(navigator.getGamepads?.()||[])].find(Boolean);if(g){const d=v=>Math.abs(v)>.14?v:0;s+=d(g.axes[0]||0);f-=d(g.axes[1]||0);if(!tekerAcik())foot.turn(d(g.axes[2]||0)*.045,d(g.axes[3]||0)*.03);run=run||g.buttons[7]?.pressed;jump=jump||g.buttons[0]?.pressed;if(g.buttons[1]?.pressed)foot.isir()}if(tc){s+=tc.x;f+=ski.on?(tc.gas?1:0)-(tc.brk?1:0):-tc.y;run=run||tc.run||tc.lock||tc.boost;jump=jump||tc.jump}return{f,s,turn,run,jump}}
/** yolun ortasında duran oyuncuya bot çarpmasın */
export function yieldTo(p){if(!foot.on)return;const dx=foot.x-p.x,dz=foot.z-p.z,c=Math.cos(p.psi),s=Math.sin(p.psi),a=dx*c+dz*s,b=-dx*s+dz*c;if(a>0&&a<6+p.speed*1.5&&Math.abs(b)<1.9){p.in.thr=0;p.in.brk=1;if(p.speed<1.5)p.in.brk=p.in.thr=0,p.in.hb=1}}
