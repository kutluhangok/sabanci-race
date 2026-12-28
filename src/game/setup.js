// Oyunu ya da menüyü sıfırdan kurma
import {Driver,HUY} from '../car/ai.js';
import {SPECS,oyuncuCekisi} from '../car/physics.js';
import {hasarKur} from '../car/hasar.js';
import {dogma} from '../dogma.js';
import {COLORS} from '../net.js';
import {karakter,yerles} from './character.js';
import {drop,entry,gridPos,rivals,sync,tuneOf} from './cars.js';
import {motor} from '../gorev/calisan.js';
import {examEnd,oyun,study} from './minigames.js';
import {addPeer} from './multi.js';
import {onRoad} from './places.js';
import {mkGhost} from './race.js';
import {useRoute,rk,route} from './route.js';
import {trafikKur} from './trafik.js';
import {guvenlikSifir} from './guvenlik.js';
import {binekSifir} from './binek.js';
import {D,S,park,yikim,ui,lec,foot,ski,raid,net,scene,skids,smoke,w,opt,store,isFree,NAMES,LIV,Q,camD,camP,post} from './state.js';

/** giriş ekranı: araç hep göl kıyısında, kamera hep açık tarafta durur */
export const HERO=[-253,-319,-2.95],HCAM=2.38;
export function setup(menu){if(D.S_ex)examEnd();oyun.close(true);motor.isBirak();if(S.tune){S.tune=null;ui.tune(null)}S.pas=null;lec.stop();study(null);useRoute();if(foot.on)foot.leave();binekSifir();ski.reset();raid.reset();guvenlikSifir();foot.look2(net.play?net.slot:0,karakter());foot.p.hide=true;
  S.cars.forEach(drop);if(S.ghost)scene.remove(S.ghost.v.group);skids.clear();smoke.sil();w.rooms.reset();S.cars=[];S.ghost=null;w.forest.reset();park.hasar=!!opt.hasar;park.sifirla();yikim.sifirla();
  const me=entry(opt.car,net.play?COLORS[net.slot]:SPECS[opt.car].color,store.get('plate','34 SU 1999'),net.play?net.name:'Sen',true,D.hafta?null:tuneOf(opt.car));S.me=me;const race=opt.mode==='race',free=isFree();me.p.easy=free;me.dirt=store.get('dirt_'+opt.car,0);if(opt.hasar&&(free||menu&&opt.mode==='free'))hasarKur(me.p,store.get('hasar_'+opt.car,'')); // yarışa herkes sağlam başlar
  S.gps=null;S.wash=null;S.near=null;
  if(menu){me.p.T=null;me.p.hint=-1;me.p.place(...HERO);S.cars=[me];if(!free)me.s=0}else if(free){freeStart(me);S.cars=[me];if(net.play)net.peers.forEach(addPeer);else freeBots()}else if(net.play){const g=S.grid||[net.slot];gridPos(me,Math.max(0,g.indexOf(net.slot)));S.cars=[me];net.peers.forEach(addPeer)}else if(race){const ks=rivals(opt.car),slot=3,sk=[.80,.885,.965][opt.diff];let g=0;for(let i=0;i<=NAMES.length;i++){if(i===slot){gridPos(me,i);S.cars.push(me);continue}const e=entry(ks[g%3],LIV[g],['06 KMP 14','35 FEN 77','34 FSS 08'][g],NAMES[g],false);gridPos(e,i);e.ai=new Driver(e.p,D.T,D.line,sk*(1-.012*g+.012),g+3,HUYLAR[g]);S.cars.push(e);g++}}
  else{gridPos(me,0);S.cars.push(me);const gh=store.get('ghost_'+rk(),null);S.best=store.get('best_'+rk(),null);const rq=D.rakip?.rota===opt.route?D.rakip:null;if(rq||gh)mkGhost(rq||gh)}
  S.klasik=null;S.ele=menu||!race||D.hafta?0:net.play?(S.eleN&&S.grid?.length>2?S.grid.length:0):opt.eleme?S.cars.length:0;S.eleU=S.eleG=0;S.eleK=null;S.sonB=false; // eleme yarışı: race.js
  if(Q.has('auto')&&!free)me.ai=new Driver(me.p,D.T,D.line,+Q.get('auto')||.95,1);
  w.crowd.near=menu?49:0;w.crowd.last=null;S.t=0;S.raceT=0;D.acc=0;D.ghostRec=[];S.results=null;S.me.p.assist=true;S.me.p.destek=S.me.p.denge=true;oyuncuCekisi(S.me.p);S.cars.forEach(e=>sync(e,0));camD.set(Math.cos(me.p.psi),0,Math.sin(me.p.psi));camP.set(0,0,0);w.forest.last=null;post.first=true;if(menu)yerles();else w.crowd.dirty=true;
}
/** Selin atak, Bora temkinli, Tuna hızlı ama dalgın */
const HUYLAR=[HUY.selin,HUY.bora,HUY.tuna];
/** araba seçilen yerin en yakın yolunda başlar; odada aynı yeri seçenler yan yana değil arka arkaya durur */
function freeStart(e){e.p.T=null;e.p.hint=-1;e.s=0;e.prog=0;e.laps=0;e.times=[];const[,x,y,a]=dogma(opt.yer),psi=opt.yer?null:a,P=[...(net.play?net.peers.values():[])].map(p=>net.sample(p)).filter(Boolean),n=net.play?net.slot:0;
  // sıra oyuncu numarasından çıkar: arkadaşın konumu henüz gelmemiş olsa da arabalar üst üste binmez
  const ev=D.davet&&P.length?P[0]:null;D.davet=0;ev?onRoad(e,ev.x,-ev.z,ev.psi):onRoad(e,x,y,psi);const o={x:e.p.x,z:e.p.z,c:Math.cos(e.p.psi),s:Math.sin(e.p.psi)};
  for(let k=0,i=0;k<24;k++){const m=(k+1>>1)*(k&1?-8:8);if(k)onRoad(e,o.x+o.c*m,-o.z-o.s*m,psi);const q={x:e.p.x,z:e.p.z};if(P.some(h=>Math.hypot(h.x-q.x,h.z-q.z)<7))continue;if(i++>=n)break;P.push(q)}}
function freeBots(){['poyraz','karaca','sahmeran'].forEach((k,i)=>{const r=route([1,0,2][i]),e=entry(k,LIV[i],['06 KMP 14','35 FEN 77','34 FSS 08'][i],NAMES[i],false);e.p.T=r.T;e.p.hint=-1;const p=r.T.pos(r.T.L*[.3,.55,.8][i],1.2);e.p.place(p.x,p.z,Math.atan2(p.tz,p.tx));e.ai=new Driver(e.p,r.T,r.line,[.62,.70,.58][i],i+3,HUYLAR[i]);e.ai.v=e.ai.v.map(v=>Math.min(v,21));e.s=0;e.prog=0;e.times=[];S.cars.push(e)});S.kuruluyor=1;trafikKur();S.kuruluyor=0}
