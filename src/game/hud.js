// Göstergeler
import {saat} from './zaman.js';
import {U} from '../core.js';
import {STATIONS} from '../ses/music.js';
import {PLACES} from '../world/landmarks.js';
import {haritada} from '../nav.js';
import {friendCar,paxOf} from './multi.js';
import {arabaEkran} from './phone.js';
import {elemeKapi,order} from './race.js';
import {event} from './roam.js';
import {LAPS} from './route.js';
import {rblip} from './sim.js';
import {sohbetKare} from './sohbet.js';
import {TUR} from '../karakter/binek.js';
import {S,opt,who,ski,lec,foot,w,D,bulgu,store,ui,net,seen,raid,nav,M} from './state.js';

const elemeYazi=()=>{const{k,son,m}=elemeKapi();return`Kapı ${k}/${son} · ${Math.ceil(m/10)*10} m`};
export function hud(){arabaEkran();sohbetKare();const me=S.me,p=(S.pas||me).p;if(opt.mode==='free'){const wh=who(),nr=S.pas||ski.on,ll=nr||foot.bk?'':lec.label(foot),a0=w.spots.acts.label(S.act=S.wash||S.tune||nr||foot.ride?.kilit||D.S_ex||D.MG?null:w.spots.acts.find(wh.x,-wh.z,wh.y,!foot.on)),bl=S.act?.mg&&!bulgu.has(S.act.mg)&&store.set('bulgu',[...bulgu.add(S.act.mg)]),al=S.study?'E: çalışmayı bırak':ll&&(lec.on||foot.pl||!a0)?ll:foot.pl?.an===2?'':a0||(foot.fl?'E: akıştan çık':(S.ev=nr||foot.bk?null:event())?'E: müziğin akışına gir':'');if(foot.on)S.ev=nr||foot.bk?null:event();ui.flow(foot.on&&foot.fl?U.uBeat.value:null);const fd=foot.on?Math.hypot(foot.x-p.x,foot.z-p.z):0,fr=friendCar(),pax=paxOf(),mine=pax.get(net.slot);ui.hudFree({foot:foot.on&&!S.pas,gz:ski.on,pax:S.pas?[S.pas.name+' sürüyor',...(pax.get(S.pas.net.i)||[])].join(', '):mine?'Yolcular: '+mine.join(', '):'',act:S.tune||D.MG||D.S_ex?'':S.wash?'Yıkanıyor':S.pas?(p.speed<2.4?'F: arabadan in':''):ski.on?(ski.speed<5&&ski.near?'E: jetskiden in':''):foot.bk?[al,`F: ${TUR[foot.bk.tur].den} in`].filter(Boolean).join('     '):foot.on?[foot.fl?'E: akıştan çık':al,fr?`F: ${fr.name} ile aynı arabaya bin`:fd<3.6?'F: arabaya bin':''].filter(Boolean).join('     '):w.spots.gate.near&&w.spots.gate.can?'E: kimlik göster':S.canWash?'E: arabayı yıka':al||(p.speed<.6?'F: arabadan in':''),radio:D.music?.place?.v?'♪ '+D.music.now:foot.on&&!S.pas&&!D.kulak||D.station<0?'':'♪ '+STATIONS[D.station][1]+(D.music?.now?' · '+D.music.now:''),car:S.me.p,v:(ski.on?ski:p).speed*3.6,rpm:ski.on?ski.rpm/ski.sp.red:p.rpm/p.sp.red,gear:ski.on?(ski.speed<.8?'N':'S'):p.gear===0?'R':p.speed<.6&&p.thr<.05?'N':S.pas?'D':p.gear,near:S.near,saat:saat(),yagmur:w.hava.r>.2,net:net.play?net:null,seen:PLACES.filter(q=>seen.has(q[0])).length,total:PLACES.length,pl:PLACES.filter(q=>haritada(q,seen)),gps:S.gps&&{n:S.gps.n,d:S.gps.d,p:S.gps.p},dirt:me.dirt,me:foot.on?{p:S.pas?S.pas.p:who()}:me,cars:raid.on?[...S.cars,rblip]:S.cars,nav});return}const o=order(),pos=o.indexOf(me)+1;let delta=null;if(opt.mode==='time'&&S.ghost&&me.laps>0){const d=S.ghost.d.p,t=S.raceT-me.lapT;S.gi??=0;let b=1e9,bi=0;const i0=Math.floor(t*20);for(let i=Math.max(0,i0-160);i<Math.min(d.length/7,i0+160);i++){const q=(d[i*7]-p.x)**2+(d[i*7+2]-p.z)**2;if(q<b){b=q;bi=i}}if(b<200)delta=t-bi/20}
  const wrong=S.state==='race'&&p.speed>5&&(p.wvx*D.T.tx[Math.max(0,p.hint)]+p.wvz*D.T.tz[Math.max(0,p.hint)])<-3;S.wr=wrong?(S.wr||0)+1:0;
  ui.hud({v:p.speed*3.6,rpm:p.rpm/p.sp.red,gear:p.gear===0?'R':p.speed<.6&&p.thr<.05?'N':p.gear,pos,n:o.length,leg:S.ele?me.elendi?'Elendin':elemeYazi():M.routes[opt.route].half?me.done?'Bitti':(((me.prog%D.T.L)+D.T.L)%D.T.L<M.routes[opt.route].half*D.T.L||me.prog<0?'Gidiş':'Dönüş'):'',lap:Math.max(1,Math.min(me.laps,LAPS())),laps:LAPS(),mode:opt.mode,t:S.raceT,lapT:me.laps>0?S.raceT-me.lapT:0,best:S.best??(me.times.length?Math.min(...me.times):null),delta,order:o,me,wrong:S.wr>40,cars:S.cars,nav,T:D.T,L:D.T.L,ghost:S.ghost?.v.group.visible?S.ghost.v.group.position:null})}
