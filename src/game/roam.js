// Serbest gezinti: ana kapı, GPS, keşif, yıkama, radyo, harita, E tuşu
import {hasarYaz} from '../car/hasar.js';
import {smooth} from '../core.js';
import {STATIONS} from '../ses/music.js';
import {DERS} from '../oyun/oyun.js';
import {GATEP,PLACES,WASHES} from '../world/landmarks.js';
import {cantaAc,cantali} from './bag.js';
import {tuneStart,tuneTus} from './garage.js';
import {study,examStart,mini,oyun} from './minigames.js';
import {getOut,unlock,lock} from './onfoot.js';
import {kovala} from './guvenlik.js';
import {footSpot,onRoad} from './places.js';
import {titre} from './kol.js';
import {fotoKapat} from './foto.js';
import {cepAc} from './phone.js';
import {rblip} from './sim.js';
import {stilHar} from './stil.js';
import {motor} from '../gorev/calisan.js';
import {gorevIsin} from '../gorev/oyunda.js';
import {in_} from './binek.js';
import {davetli} from './kesif.js';
import {w,S,ui,snd,D,raid,who,store,opt,nav,seen,foot,smoke,ski,lec,bulgu,M,net,camD,skids,post} from './state.js';

/** Ana kapı: dışarıdan gelen araç durur, E ile kimlik gösterir; bazen bagaj da kontrol edilir */
const GSPD=11.8; // 42 km/s üstünde gelen araç kolu kırar
function gate(dt){const g=w.spots.gate,p=S.me.p,c=Math.cos(GATEP.a),s=Math.sin(GATEP.a),dx=p.x-GATEP.x,dy=-p.z-GATEP.y,u=dx*c+dy*s,v=-dx*s+dy*c;g.near=0;if(Math.hypot(dx,dy)>34){g.ok=0;g.st=0;return}if(g.broken>0){g.ok=1;return}
  if(Math.abs(v)<5&&u>1){g.ok=1;return}if(g.ok||Math.abs(v)>5.5||u<-30)return;g.near=1;
  if(g.st===0&&u>-17){g.st=1;ui.msg('Güvenlik','Kapıda dur, kimliğini hazırla',2.4)}
  if(u>-3.6&&u<1&&p.wvx*c-p.wvz*s>GSPD){g.smash(p.wvx,p.wvz);g.ok=1;g.st=0;g.near=0;snd.hit(1,1);titre(1,320);setTimeout(()=>snd.hit(.45,1),120);D.shake=1;p.vx*=.86;S.me.dirt=Math.min(1,(S.me.dirt||0)+.05);kovala('kapi',true);store.set('kapi',store.get('kapi',0)+1);ui.msg('Kapıyı kırdın!','',2);return}
  if(u>-2.75&&u<1){const k=u+2.75;p.x-=c*k;p.z+=s*k;const f=p.vx*Math.cos(p.psi-0);if(Math.abs(p.speed)>5)snd.cal('uyari');if(f)p.vx*=-.12;p.vy*=.2;p.r*=.3}
  g.can=g.st===1&&u>-8.5&&p.speed<2.2;
  if(g.st===2&&(g.t+=dt)>1.5*g.kz){if(g.trunk){g.st=3;g.t=0;ui.msg('Güvenlik','Bagaja da bir bakalım',2.4)}else done()}
  else if(g.st===3&&(g.t+=dt)>5.4*g.kz)done();
  function done(){g.ok=1;g.st=0;snd.cal('onay');ui.msg('Geçebilirsin',g.trunk?'Bagaj temiz, iyi günler':'İyi günler',2)}}
function showId(){const g=w.spots.gate;g.kz=cantali()?.45:1; // kimlik çantanın ön gözünde hazır
  g.st=2;g.t=0;g.can=0;g.trunk=opt.sky==='night'||Math.random()<.38;ui.msg('Öğrenci kimliği','Güvenlik kontrol ediyor',1.4);snd.cal('kart')}
export function gpsTo(i,x,y){S.gps=i==null&&x===undefined?null:{i,n:i==null?'İşaret':PLACES[i][0],R:i==null?14:Math.max(20,PLACES[i][3]*.8),x:x??PLACES[i][1],y:y??PLACES[i][2],p:null,t:0};if(S.gps)gpsStep(1)}
export function gpsStep(dt){const g=S.gps,p=who();if(!g)return;g.t-=dt;if(g.t<=0){g.t=.7;g.p=nav[foot.on&&!S.pas?'yuru':'path'](p.x,-p.z,g.x,g.y);g.d=0;if(g.p)for(let i=1;i<g.p.length;i++)g.d+=Math.hypot(g.p[i][0]-g.p[i-1][0],g.p[i][1]-g.p[i-1][1])}const r=Math.hypot(p.x-g.x,-p.z-g.y);if(!g.q&&(r<g.R||g.d<12&&g.p)){ui.msg('Hedefe vardın',g.i==null?'':g.n,2.6);snd.cal('vardin');S.gps=null}}
export function freeStep(dt){const p=S.me.p,wh=who();gpsStep(dt);let n=null;const oda=foot.on&&!S.pas?w.rooms.at(foot.x,-foot.z,foot.y)?.id:null;for(const q of PLACES){if(q[5]){if(q[5]===oda)n=[q,-1];continue}const d=Math.hypot(wh.x-q[1],-wh.z-q[2]);if(d<q[3]&&(!n||d/q[3]<n[1]))n=[q,d/q[3]]}const nm=n?n[0][0]:null;if(nm!==S.near){S.near=nm;if(nm){const nw=!seen.has(nm);if(nw){seen.add(nm);store.set('seen',[...seen])}const gz=q=>q[4]===1||q[4]===2,eg=gz(n[0]),H=PLACES.filter(gz);ui.place(nm,nw?eg?`Gizli yer bulundu: ${H.filter(q=>seen.has(q[0])).length}/${H.length}`:`Keşfedildi: ${PLACES.filter(q=>!gz(q)&&seen.has(q[0])).length}/${PLACES.length-H.length}`:'');if(nw)snd.cal(eg?'gizli':'kesif')}}
  S.sv=(S.sv||0)+dt;if(S.sv>3&&p.speed<60&&!S.wash){S.sv=0;store.set('dirt_'+opt.car,+S.me.dirt.toFixed(3));if(p.has&&p.hasN!==S.hsN){S.hsN=p.hasN;store.set('hasar_'+opt.car,hasarYaz(p.has))}}
  const ws=WASHES.reduce((a,b)=>Math.hypot(p.x-b.x,p.z-b.z)<Math.hypot(p.x-a.x,p.z-a.z)?b:a),wd=Math.hypot(p.x-ws.x,p.z-ws.z);S.ws=ws;if(!foot.on)gate(dt);S.canWash=!foot.on&&!S.wash&&wd<9&&p.speed<4;if(S.wash){const q=S.wash;q.t+=dt;const k=q.t;S.me.dirt=q.d*(1-smooth(1.5,6.2,k));p.vx=p.vy=p.r=0;const c=Math.cos(p.psi),s=Math.sin(p.psi);
      if(k<6.6)for(let i=0;i<3;i++){const u=(Math.random()-.5)*5,sd=Math.random()<.5?-1.35:1.35,h=.3+Math.random()*1.7;smoke.emit(p.x+c*u-s*sd,p.y+h,p.z+s*u+c*sd,s*sd*1.2,-c*sd*1.2,k>1.2&&k<3.6?.42:.20,0)}snd.spray(k<6.4?1:0);if(k>7.4){S.wash=null;S.me.dirt=0;store.set('dirt_'+opt.car,0);snd.spray(0);ui.msg('Pırıl pırıl!','',2);snd.cal('onay')}}}
/** radyo: Q ile kanal değişir; tercih saklanır */
export function radio(){kanal(D.station+1>=STATIONS.length?-1:D.station+1)}
export function kanal(i){D.station=i;store.set('radio',D.station);const k=D.station<0?null:STATIONS[D.station][0];D.music?.radio(k);ui.msg(k?STATIONS[D.station][1]:'Radyo kapalı',k?D.music?.place?'Buranın müziği çalıyor, uzaklaşınca duyulur':D.music?.ready&&D.music.deck(k).name||'Radyo':'',1.5)}
/** yaya bir sahnenin önündeyse oranın müzik kaynağı. "Müziğin akışına gir" yalnız akis:1 olan yerlerde çıkar: iki Offtown sahnesi, RadyoSU stüdyosu, hangar */
export function event(){if(!foot.on||S.wash)return null;const h=w.rooms.at(foot.x,-foot.z,foot.y);let b=null,bd=1e9;for(const q of w.spots.sounds){if(!q.akis||!q.k||!q.v||q.room&&q.room!==h||!q.room&&h)continue;const d=Math.hypot(q.x-foot.x,q.y+foot.z);if((q.room||d<(q.zone||q.R*1.7))&&d<bd){bd=d;b=q}}return b}
const keyOf=q=>typeof q.k==='function'?q.k():q.k;
function flow(q){foot.flow(q?keyOf(q):null);if(q)ui.msg('Müziğin akışındasın',D.music?.now||'Yürüyünce çıkarsın',2)}
export function act(){if(S.state!=='race'||D.paused||S.pz||S.map||S.pas||foot.ride?.kilit)return;if(S.tune){tuneTus();return}if(ski.on){getOut();return}if(S.study){study(null,1);return}if(lec.label(foot)&&(lec.on||!S.act||foot.pl)){lec.toggle(foot);return}if(!foot.on&&w.spots.gate.can&&w.spots.gate.near){showId();return}if(!foot.on&&S.canWash){wash();return}if(foot.bk&&(!in_()||!S.act))return;if(foot.on&&foot.fl){foot.flow(null);return}const a=S.act;if(!a){if(S.ev)flow(S.ev);return}if(a.items)cantaAc(true,a);else a.fn({foot,ui,snd,S,store,wash,music:D.music,lec,study,tune:tuneStart,exam:examStart,oyun:mini,gorev:id=>motor.isBasla(id)})}
export function wash(){if(opt.mode!=='free'||!S.canWash)return;const p=S.me.p;S.wash={t:0,d:S.me.dirt};let a=S.ws.a;if(Math.cos(a-p.psi)<0)a+=Math.PI;p.place(S.ws.x,S.ws.z,a);S.cy=undefined}
/** haritadaki oyunlar: yanına gidilmiş ya da oynanmış olanlar. Not yazılmaz, haritayı kalabalıklaştırıyordu */
/** yeri haritada görünmeyen oyunların noktası da çizilmez */
const HARITASIZ=new Set(DERS.filter(d=>PLACES.find(p=>p[0]===d[5])?.[4]>1).map(d=>d[0]));
const oyunHar=()=>{const L=oyun.karne.L;return w.oyunlar.filter(o=>!HARITASIZ.has(o.id)&&(L[o.id]||bulgu.has(o.id)||o.id==='drift'||davetli(o.id))).map(o=>({x:o.x,y:o.y,ad:DERS.find(d=>d[0]===o.id)[2]})).concat(opt.stil?stilHar():[])};
export const showMap=()=>{const free=opt.mode==='free';ui.map({nav,oyun:free?oyunHar():[],places:PLACES,seen,free,me:who(),car:foot.on?S.me.p:null,sel:S.gps?.i,gps:S.gps,cars:raid.on?[...S.cars,rblip]:S.cars,route:free?null:M.routes[opt.route].p})};
export function mapOpen(v){if(S.map===2){cantaAc(false);return}if(S.map===3){cepAc(false);return}if(S.map===4){fotoKapat(false);return}if(D.MG||S.state!=='race'||v&&(S.pz||D.paused)||S.wash||S.tune)return;S.map=v;if(v)unlock();else if(foot.on&&!S.pas)lock();D.paused=v&&!net.play;if(!net.play)snd.mute(v);if(v){showMap();S.hb=1}else ui.map(null);D.last=performance.now()}
/** haritadaki hedefe geç: yayayken noktanın kendisine, araba yerinde kalır; arabadayken arabayla en yakın yola */
export function teleport(){const g=S.gps;if(!g||opt.mode!=='free')return;in_(true);const q=foot.on&&footSpot(g.x,g.y);if(q===null){ui.msg('Buraya ışınlanılamıyor','Başka bir yer seç.',2);return}motor.isBirak('Işınlanmak yok');
  let uz=0;if(q){S.pas=null;lec.stop();study(null);if(ski.on){ski.on=false;foot.ride=null}foot.pl=foot.fl=null;Object.assign(foot,{x:q[0],z:q[1],y:q[2],vx:0,vz:0,vy:0,air:0,em:0,cy:undefined,d:undefined});foot.put();uz=q[3]}else onRoad(S.me,g.x,g.y);S.gps=null;S.stk=0;camD.set(Math.cos(S.me.p.psi),0,Math.sin(S.me.p.psi));S.cy=undefined;skids.last.clear();smoke.sil();post.first=true;w.forest.last=null;mapOpen(false);if(uz>4)ui.msg('En yakın uygun yere indin','Seçtiğin noktada durulamıyordu.',2.2);gorevIsin()}
