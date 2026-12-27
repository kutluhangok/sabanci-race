// Sabancı Motorsports: modifiye ekranı
import {hasarKur,hasarTop} from '../car/hasar.js';
import {icKur} from '../car/arac-ici.js';
import {buildCar} from '../car/model.js';
import {SPECS} from '../car/physics.js';
import {say} from '../device.js';
import {spec,none,encode} from '../car/tune.js';
import {BAY} from '../world/garage.js';
import {sync,tuneOf} from './cars.js';
import {w,ski,S,foot,post,snd,ui,scene,QUAL,opt,skids,store,net,camD} from './state.js';

w.spots.acts.add(Object.defineProperties({r:2.9,t:'jetskiye bin',ok:()=>!ski.on&&!S.pas,fn:()=>{ski.mount(foot);post.first=true;snd.door();ui.msg('Jetski',say('W: gaz · A D: dön · Shift: hızlan · E: in','Solda direksiyon, sağda gaz ve Hızlan'),3.4)}},{x:{get:()=>ski.x},y:{get:()=>-ski.z}}));
w.spots.acts.add({x:BAY.x,y:-BAY.z,r:4.2,car:1,t:'aracı modifiye et',ok:()=>S.me.p.speed<3&&!S.tune,fn:()=>tuneStart()});w.spots.acts.add({x:BAY.x,y:-BAY.z,r:4.4,t:'ustaya sor',ok:()=>!w.spots.acts.L.some(a=>a.busy),fn:()=>ui.msg('Arabanla içeri gir',say('T: arabanı getir, F: bin, sonra E: modifiye et','Arabam düğmesiyle arabanı getir, bin, sonra modifiye et'),3)});

// --- Sabancı Motorsports: modifiye ekranı
function refit(t){const e=S.me,o=e.v;o.group.traverse(q=>{if(q.isMesh&&q.geometry&&q.geometry.type!=='BufferGeometry')q.geometry.dispose()});scene.remove(o.group);const s=SPECS[e.key];e.v=buildCar({kind:s.kind||'coupe',color:s.kind?s.color:e.color,plateText:e.plate,hero:true,tune:t});icKur(e.v,s.kind||'coupe',s);e.v.u.uCubeOn.value=QUAL[opt.quality].cube?1:0;e.v.group.userData.dyn=1;e.v.group.traverse(q=>q.userData.dyn=1);scene.add(e.v.group);e.p.sp=spec(s,t);sync(e,0);post.first=true}
export function tuneStart(){if(S.tune||opt.mode!=='free'||foot.on)return;const p=S.me.p;p.place(BAY.x,BAY.z,BAY.psi);skids.last.clear();const t=tuneOf(opt.car);S.tune={t:{...t},old:t,k:0,o:.75};S.cy=undefined;const show=()=>ui.tune({t:S.tune.t,name:SPECS[opt.car].name,a:spec(SPECS[opt.car],none()),b:spec(SPECS[opt.car],S.tune.t),set:(k,i)=>{S.tune.t[k]=i;refit(S.tune.t);snd.wrench();S.tune.foc=k;show()},reset:()=>{S.tune.t=none();refit(S.tune.t);snd.wrench();show()},onar:hasarTop(p.has)>.01?()=>{hasarKur(p);store.set('hasar_'+opt.car,'');sync(S.me,0);snd.wrench();setTimeout(()=>snd.wrench(),260);show()}:null,ok:()=>tuneEnd(true),no:()=>tuneEnd(false)});show();ui.msg('','',.01)}
export function tuneEnd(keep){const T=S.tune;if(!T)return;S.tune=null;ui.tune(null);if(keep){store.set('tune_'+opt.car,encode(T.t));net.hi(undefined,undefined,undefined,encode(T.t));ui.msg('Hazır, hayırlı olsun','',1.8);snd.cal('onay')}else refit(T.old);S.cy=undefined;post.first=true;camD.set(Math.cos(S.me.p.psi),0,Math.sin(S.me.p.psi))}
