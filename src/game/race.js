// Yarış kuralları: tur, sıralama, bitiş, hayalet araç
import {haftaBitti,haftaSonuc} from './hafta.js';
import {davetBitti} from './mesaj.js';
import {Driver} from '../car/ai.js';
import {buildCar} from '../car/model.js';
import {wrapDiff,lerp} from '../core.js';
import {fmt} from '../ui.js';
import {oyun} from './minigames.js';
import {LAPS,rk} from './route.js';
import {scene,S,D,M,opt,snd,ui,store,net,skor,DEV,Q,E} from './state.js';

export function mkGhost(d){const v=buildCar({kind:'coupe',ghost:true});v.group.userData.dyn=1;v.group.traverse(o=>o.userData.dyn=1);scene.add(v.group);S.ghost={v,d}}

// --- yarış kuralları
export function progress(e,dt){const c=e.p.t;if(c.i<0||c.dist>40){return}let d=wrapDiff(c.s,e.s,D.T.L);if(Math.abs(d)>70)return;e.s=c.s;e.prog+=d;e.dir=d;
  if(e.done)return;if(e.hero&&!e.ate&&M.routes[opt.route].half&&e.prog>M.routes[opt.route].half*D.T.L){e.ate=1;const r=M.routes[opt.route],o=order();snd.beep(880,.1);setTimeout(()=>snd.beep(1175,.14),120);ui.msg(r.eat,r.eat2,3);S.half=S.raceT}const L=Math.floor(e.prog/D.T.L);if(e.prog>=0&&e.started===undefined)e.started=1;
  if(L+1>e.laps&&e.prog>=0){if(e.laps>0){const t=S.raceT-e.lapT;e.times.push(t);if(e.hero)lapDone(t)}e.lapT=S.raceT;e.laps=L+1;if(e.hero&&opt.mode==='time')D.ghostRec=[];if(opt.mode==='race'&&e.laps>LAPS()){e.done=true;e.total=S.raceT;if(!e.ai)e.ai=new Driver(e.p,D.T,D.line,.7,9);if(e.hero)finish()}}}
function lapDone(t){const key='best_'+rk(),b=store.get(key,null),rec=!b||t<b;if(rec){store.set(key,t);S.best=t}
  if(!net.play&&!DEV&&!Q.has('auto')&&(rec||S.gonder!==key)){S.gonder=key;const r=M.routes[opt.route].n;skor.yolla({rota:r,car:opt.car,tune:D.hafta?'':store.get('tune_'+opt.car,''),t,p:opt.mode==='time'&&D.ghostRec.length>40?D.ghostRec.flat():null}).then(s=>{if(s)ui.msg('Kampüs sıralaması',`${r}: ${s}. sıradasın`,3)})}
  // hayalet rekordan ayrı tutulur: rekor yarışta kırılmış olabilir
  if(opt.mode==='time'&&D.ghostRec.length>40&&t<(store.get('ghost_'+rk(),null)?.t??1e9)){const d={t,p:D.ghostRec.flat().map(v=>+v.toFixed(2))};store.set('ghost_'+rk(),d);if(D.rakip){if(t<D.rakip.t)ui.msg(D.rakip.n+' geçildi!',fmt(t),3)}else if(S.ghost)S.ghost.d=d;else mkGhost(d)}
  ui.msg(rec?'Yeni rekor tur!':'Tur tamamlandı',fmt(t)+(rec?'':'  (+'+(t-b).toFixed(2)+')'),2.4)}
export function order(){return S.cars.filter(e=>!e.net||e.done||e.prog>-1e3).sort((a,b)=>a.done&&b.done?a.total-b.total:a.done?-1:b.done?1:b.prog-a.prog)}
function finish(){S.state='finish';S.fin=0;if(net.play)net.send({t:'fin',T:S.me.total,b:S.me.times.length?Math.min(...S.me.times):0});const o=order(),pos=o.indexOf(S.me)+1;if(opt.mode==='race'&&!Q.has('auto'))oyun.note('yaris',([100,84,70,48][pos-1]||40)-(net.play?0:[8,0,-6][opt.diff]||0));davetBitti(pos);haftaBitti(pos,S.me.total);ui.msg(pos===1?'KAZANDIN!':pos+'. OLDUN','',3)}
export function ghost(){const g=S.ghost;if(!g)return;const t=S.raceT-S.me.lapT,d=g.d.p,i=Math.floor(t*20),n=d.length/7;if(S.me.laps<1||i+1>=n){g.v.group.visible=false;return}g.v.group.visible=true;const f=t*20-i,a=i*7,b=a+7,q=k=>lerp(d[a+k],d[b+k],f);let da=d[b+3]-d[a+3];g.v.group.position.set(q(0),q(1),q(2));E.set(-q(5),-(d[a+3]+da*f),Math.atan(q(4)),'YZX');g.v.group.quaternion.setFromEuler(E)}
export function record(){if(opt.mode!=='time'||S.me.laps<1)return;const t=S.raceT-S.me.lapT,p=S.me.p;while(D.ghostRec.length<t*20)D.ghostRec.push([p.x,p.y,p.z,p.psi,p.gp,p.gr,0])}

export function showResults(){const o=order();const v0=D.T.L*LAPS();S.results=o.map((e,i)=>({n:e.name,me:e.hero,t:e.done?e.total:null,gap:e.done?null:Math.max(0,(v0-e.prog)/45),best:e.times.length?Math.min(...e.times):null,color:e.v.paint.color.getStyle()}));let lt=o[0].total;if(!net.play)S.results.forEach(r=>{if(r.t===null){r.t=S.raceT+r.gap;r.est=true}});ui.results(S.results,net.play?net:null,haftaSonuc())}
