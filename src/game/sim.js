// Fizik adımı, takılma, dünya güncellemesi, lastik izi ve duman
import {hasarSoguma,hasarTop} from '../car/hasar.js';
import {carVsCar} from '../car/physics.js';
import {U,clamp} from '../core.js';
import {say} from '../device.js';
import {input,tc} from './input.js';
import {titre} from './kol.js';
import {netPeer} from './multi.js';
import {yieldTo} from './onfoot.js';
import {agacParcacik,aracParcacik,temas,temasParcacik} from './parcaciklar.js';
import {respawn} from './places.js';
import {guvenlikAdim,guvenlikCarp} from './guvenlik.js';
import {elemeAdim,progress} from './race.js';
import {freeStep} from './roam.js';
import {stilCarp} from './stil.js';
import {post,col,w,S,cam,smoke,snd,D,foot,keys,opt,raid,ui,net,who,skids,park,yikim} from './state.js';

// ağaca çarpınca: ağaç kırılır, yapraklar savrulur
col.onTree=(it,car,vx,vz,side,bush)=>{w.forest.hit(it,vx,vz,side);const me=car===S.me.p,uz=Math.hypot(car.x-cam.position.x,car.z-cam.position.z);if(uz<90){agacParcacik(it,vx,vz,bush);snd.crack(me?1:.5/(1+uz/12),bush)}if(me){if(!bush)stilCarp(car.speed);D.shake=Math.min(1,D.shake+(bush?.12:.4));titre(bush?.2:.7,bush?90:220)}};
// göbekteki çit ve çiçek: yaprak ve eğilme gobek.js'te, ses ve sarsıntı burada
const citVur=(p,v,n)=>{const me=p===S.me.p,uz=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);if(uz>90)return;snd.crack((me?1:.5/(1+uz/12))*clamp(.25+v/16,0,1),true);if(me&&!foot.on){D.shake=Math.min(1,D.shake+Math.min(.16,n*.012*v/6));titre(Math.min(.35,.08+v*.015),80)}},agda=p=>!!S.cars.find(e=>e.p===p)?.net;
export function step(dt){const go=S.state!=='count'&&S.state!=='menu',ps=S.pcars;for(const e of S.cars){if(e.net)continue;if(e.ai){e.ai.update(dt,ps,go);yieldTo(e.p)}else if(go&&foot.on){const i=e.p.in;i.thr=i.brk=i.steer=0;i.hb=1}else if(go)input(e.p,dt);else{e.p.in.thr=0;e.p.in.brk=0;e.p.in.steer=0}
    if(!go){const u=e.p.vx;e.p.step(dt);e.p.vx=e.p.vy=e.p.r=0;if(e.hero&&S.state==='count'){const th=keys.up||tc?.gas?1:0;e.p.thr=th;e.p.rpm+=((th?5200+Math.sin(D.time*31)*160:950)-e.p.rpm)*dt*7}continue}e.p.step(dt)}
  if(!go)return;park.adim(dt);yikim.adim(dt,ps);for(const e of S.cars){if(e.net){if(e.it>=0){col.resolve(e.p);D.rcol.resolve(e.p)}continue}hasarSoguma(e.p,dt);const h=Math.max(col.resolve(e.p,temas),D.rcol.resolve(e.p,temas));if(e.hero&&h>1.5){snd.hit(h/14,1);stilCarp(h);if(h>4)w.crowd.tepki(2,e.p.x,e.p.z,18,e.p.y);titre(h/12,160);D.shake=Math.min(1,D.shake+h*.06)}}
  for(let a=0;a<ps.length;a++)for(let b=a+1;b<ps.length;b++){const h=carVsCar(ps[a],ps[b],temas);if(h>1.2&&(ps[a]===S.me.p||ps[b]===S.me.p)){if(ps[a]===raid.p||ps[b]===raid.p)guvenlikCarp(h);snd.hit(h/12,1);stilCarp(h);titre(h/11,150);D.shake=Math.min(1,D.shake+h*.05)}}
  S.raceT+=dt;{const p=S.me.p,n=p.surf.filter(q=>q>1).length;S.me.dirt=clamp((S.me.dirt||0)+dt*Math.min(p.speed,22)*(n*.00045+.000008),0,1)}if(opt.mode==='free')freeStep(dt);else{for(const e of S.cars)if(!e.net)progress(e,dt);elemeAdim()}}
const pcars=()=>{const L=S.cars.map(e=>e.p);if(raid.on)L.push(raid.p);for(const l of park.A)L.push(l.p);return L};
// uyanan park aracı aynı adımda çarpışmaya katılsın
park.uyandi=p=>{S.pcars?.push(p)};
/** gaza basıp ilerleyemeyen oyuncu: önce ipucu, sonra kendiliğinden yola al */
function stuck(dt){const p=S.me.p,i=p.in;if(S.state!=='race'||foot.on||S.wash||S.tune||S.me.ai||S.pz||S.map){S.stk=0;return}const mv=Math.hypot(p.x-(S.sx??1e9),p.z-(S.sz??1e9));if(mv>2.2||!S.stk){S.sx=p.x;S.sz=p.z}
  if((i.thr>.4||i.brk>.4)&&!i.hb&&mv<2.2)S.stk=(S.stk||0)+dt;else if(mv>2.2)S.stk=0;if(S.stk>2.4&&!S.sh){S.sh=1;ui.msg('Sıkıştın mı?',say('R: yola dön','Yukarıdaki Yola dön düğmesine dokun'),2.2)}if(S.stk<1)S.sh=0;if(S.stk>5.5){S.stk=0;respawn();ui.msg('Yola alındın','',1.6)}}
/** her karede: ağ oyuncuları ve güvenlik baskını */
export function world(dt){if(net.play&&opt.mode==='race'){const q=(net.now()-S.at)/1000;if(S.state==='count')S.t=4+q;else if(S.state==='race')S.raceT=Math.max(0,q)} // herkes aynı saate bakar
  for(const e of S.cars)if(e.net)netPeer(e,dt);if(opt.mode==='free'&&S.state==='race'){const ev=raid.update(dt,{cars:S.cars.map(e=>e.p),me:who(),auto:!net.play||net.host,tur:true});guvenlikAdim(dt,ev);if(ev==='yola'&&net.play&&net.host)net.send({t:'raid',i:raid.i});if(ev==='geldi'||ev==='gitti'){const p=who(),c=raid.T.c;if(Math.hypot(p.x-c[0],-p.z-c[1])<170)ev==='geldi'?ui.msg('Güvenlik geldi!','Herkes dağılıyor',3):ui.msg('Güvenlik gitti','Millet geri dönüyor',2.6)}}S.pcars=pcars();stuck(dt)}
export const rblip={p:raid.p,v:{paint:{color:{getStyle:()=>D.time%.5<.25?'#ff2a2a':'#2f7bff'}}}};
export function effects(dt){w.gobek.adim(dt,S.pcars||[],foot.on?foot:null,{uzak:agda,vur:citVur,yaris:opt.mode!=='free'});for(const e of S.cars){const p=e.p;if(!e.hero&&Math.hypot(p.x-cam.position.x,p.z-cam.position.z)>90)continue;
  const vx=p.wvx,vz=p.wvz,v=Math.hypot(vx,vz)||1;p.q.forEach((q,i)=>{const sl=p.slip[i],hard=q.m<2,al=hard&&!p.air?clamp((sl-.22)*.75,0,.72):v>4&&!p.air?.16:0;skids.add(e.key+e.name+i,q.x,q.y,q.z,vx/v,vz/v,al)});aracParcacik(p,dt)}temasParcacik(dt);skids.flush();smoke.update(dt,post.h*1.25)}
