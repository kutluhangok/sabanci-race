// Wi‑Fi oyuncuları: araçları, kişileri, ad etiketleri, yolculuk
import {hasarKur,hasarYaz} from '../car/hasar.js';
import {SPECS} from '../car/physics.js';
import {PHONE,say} from '../device.js';
import {COLORS,durusYaz,itilir,itilmis} from '../net.js';
import {skiMesh} from '../world/ski.js';
import {decode} from '../car/tune.js';
import {cleanPlate} from '../ui.js';
import {avatar,giyin} from '../karakter/walk.js';
import {FL} from '../world/people.js';
import {A} from '../world/durus.js';
import {TUR} from '../karakter/binek.js';
import {pedalla} from './binek.js';
import {entry,drop} from './cars.js';
import {begin} from './flow.js';
import {oyun,es,study} from './minigames.js';
import {unlock,lock} from './onfoot.js';
import {hasarParcacik} from './parcaciklar.js';
import {hasarNokta} from '../goruntu/parcacik-kural.js';
import {safeSpot} from './places.js';
import {bitisAl,ele,showResults} from './race.js';
import {yikAg,yikYolla} from './yikim.js';
import {S,park,yikim,w,net,scene,foot,opt,ski,ui,raid,D,M,PL,store,cam,lec,post,camD,snd,G,wOut} from './state.js';
import * as THREE from 'three';

// --- Wi‑Fi oyuncuları: araç ve kişi, gelen duruma göre çizilir
const AV=[],ITEMS=[0,FL.CUP,FL.CAN,FL.SAND,FL.PIZZA,FL.SIMIT,FL.BURGER,FL.PAD,FL.BAGP];
const PSKI=[];
export function addPeer(q){if(S.cars.some(e=>e.net===q))return;const k=SPECS[q.c]?q.c:'sahmeran',e=entry(k,COLORS[q.i],cleanPlate(q.pl)||'34 SU 200'+q.i,q.n,false,decode(q.m));e.net=q;itilir(e,()=>S.me.p,()=>net.yanit);e.p.uzak=1;e.prog=-1e3;AV[q.i]??=avatar(w.crowd,q.i);giyin(AV[q.i],q.i,q.g);S.cars.push(e);netPeer(e,0)}
function dropPeer(q){const i=S.cars.findIndex(e=>e.net===q);if(PSKI[q.i])PSKI[q.i].visible=false;if(i>=0){if(S.pas===S.cars[i])unboard(1);drop(S.cars[i]);S.cars.splice(i,1)}if(AV[q.i]){AV[q.i].hide=true;w.crowd.dirty=true}}
export function netPeer(e,dt){const o=net.sample(e.net),p=e.p;if(!o)return;itilmis(e,o,dt);e.name=e.net.n;e.st=o;p.x=o.x;p.y=o.y;p.z=o.z;p.psi=o.psi;p.r=o.r;p.speed=Math.hypot(o.vx,o.vz);const c=Math.cos(o.psi),s=Math.sin(o.psi),la=-o.vx*s+o.vz*c;p.vx=o.vx*c+o.vz*s;p.vy=la;for(const k of['steer','rpm','thr','brk','gp','gr','pitch','roll'])p[k]=o[k];p.spin+=p.vx*dt/.345;p.fspin+=p.vx*dt/.345;p.hb=0;p.air=false;p.kor=o.kor?(p.kor||0)+dt:0;if(o.has!==e.hs&&opt.hasar){const eski=e.hs===undefined?null:p.has;e.hs=o.has;hasarKur(p,o.has?String(o.has).padStart(6,'0'):'');if(eski)hasarParcacik(p,hasarNokta(eski,p.has))}p.slip.fill(Math.min(1.4,Math.abs(la)*.22));for(let i=0;i<4;i++)p.wheelY(i);
  if(!e.done){e.prog=o.race>0?o.prog:-1e3;e.laps=o.laps}const a=e.kisi=AV[e.net.i];if(a){a.hide=!o.foot||o.ride>0&&o.ride<9||oyun.gizle===e.net.i;const sk=o.foot&&o.ride===10;if(sk||PSKI[e.net.i]){const m=PSKI[e.net.i]??=scene.add(skiMesh()).children.at(-1);m.visible=!!sk;if(sk){m.position.set(o.fx-Math.cos(o.fa)*-.28,o.fy-.26,o.fz-Math.sin(o.fa)*.28);m.rotation.set(0,o.fa,.03,'YXZ')}}if(o.foot){a.x=a.hx=o.fx;a.z=a.hz=o.fz;a.y=o.fy+(o.an===A.KAYKAY||o.an===A.ITIS?TUR.kaykay.y:0);a.a=a.ca=o.fa;a.an=o.an;pedalla(a,dt,a.S?.v||0);a.b0??=a.f;a.f=a.b0|(ITEMS[o.esya]||0);const k=o.kod;a.hr=k&31;a.tel=!!(k&32);a.hs=k>>6&3;a.isir=k>>8&15;a.kal=k>>12?((k>>12)-1)/14:undefined;a.bak=o.bak===undefined?null:[o.bak,0]}w.crowd.dirty=true}}
/** tekerlek hareketi, telefon, lokma tek sayıda: tekerlek 0-31, telefon 32, yineleme x64, lokma x256, kalan x4096 */
const hareketKod=p=>(p.hr|0)+(p.tel?32:0)+(p.hs&3)*64+(p.isir&15)*256+(p.kal===undefined?0:1+Math.round(p.kal*14))*4096;
export const netState=()=>{const p=S.me.p,[an,tam]=foot.on?durusYaz(foot.p.an,ITEMS.indexOf(foot.cep?0:foot.item?.k||0)):[0,0];return[p.x,p.z,p.y,p.psi,p.wvx,p.wvz,p.r,p.steer,p.rpm,p.thr,p.brk,p.gp,p.gr,p.pitch,p.roll,foot.on?1:0,foot.x,foot.z,foot.y,-foot.a,an,S.state==='menu'?-1:opt.mode==='race'?1:0,Math.max(-1e4,S.me.prog||0),S.me.laps||0,S.pas?1+S.pas.net.i:ski.on?10:0,S.me.p.kor?1:0,+hasarYaz(p.has)||0,foot.on?hareketKod(foot.p):0,-foot.yaw,tam]};
// park etmiş aracı iten oyuncu yerini saniyede dört kez ve durunca yollar; sonradan gelene kurucu, oynamış olanların hepsini yollar
let pt=0;const parkYolla=L=>{for(let i=0;i<L.length;i+=40)net.send({t:'park',L:L.slice(i,i+40).map(park.satir)})};
park.durdu=l=>{if(net.play)parkYolla([l])};
export function parkAg(dt){yikAg();if(!net.play||!park.A.length||(pt+=dt)<.25)return;pt=0;parkYolla(park.A)}
net.cb={...net.cb,yik:m=>{if(net.play&&Array.isArray(m.L))for(const q of m.L)if(Array.isArray(q))yikim.uzak(...q)},park:m=>{if(net.play&&Array.isArray(m.L))for(const q of m.L)park.koy(...q)},join:q=>{if(net.play){if(net.host){parkYolla(park.L.filter(l=>l.oynadi&&!l.p));yikYolla(yikim.A)}addPeer(q);if(performance.now()-net.don>4e3)ui.msg(q.n+' geldi','',2)}},leave:q=>{if(net.on&&net.play&&S.cars.some(e=>e.net===q))ui.msg(q.n+' ayrıldı','',2);es?.gitti(q.i);dropPeer(q)},car:q=>{dropPeer(q);if(net.play)addPeer(q)},list:()=>ui.net(net),raid:m=>{if(net.play&&opt.mode==='free')raid.start(m.i)},
  lost:()=>{if(net.play&&net.err==='koptu'){rejoin();return}if(net.play){net.play=false;S.pz=false;ui.pause(false);ui.msg('Bağlantı koptu','Tek başına devam ediyorsun',4)}},
  race:m=>{if(!net.play||!M.routes[m.r])return;opt.mode='race';opt.route=m.r;opt.laps=m.l;S.grid=m.g;S.at=m.at;S.eleN=m.e?1:0;begin();if(m.ortak)S.klasik={at:m.at,ben:net.slot,L:[],odendi:false};ui.msg('Yarış!',M.routes[m.r].n+(M.routes[m.r].laps?', gidiş dönüş':', '+m.l+' tur')+(S.ele?', eleme':m.e?'. Eleme için 3 kişi gerekir':''),3)},
  ele:m=>{if(net.play&&S.ele&&opt.mode==='race')ele(m.i===net.slot?S.me:S.cars.find(e=>e.net?.i===m.i),m.p)},
  bitis:bitisAl,
  fin:m=>{if(S.klasik||m.at!=null&&m.at!==S.at)return;const e=S.cars.find(e=>e.net?.i===m.i);if(!e||opt.mode!=='race')return;e.done=true;e.total=m.T;e.times=m.b?[m.b]:[];if(S.results)showResults()}};
/** bağlantı koptuysa oyunu durdurmadan geri katıl; telefon uykudaysa ekran açılınca. Sunucu yeri 20 saniye tutar, sonra boş yer varsa yeni oyuncu olarak girilir */
async function rejoin(){ui.msg('Bağlantı koptu','Odaya dönülüyor…',4);while(document.hidden)await new Promise(r=>setTimeout(r,400));for(let i=0;i<5;i++){if(!net.play||S.state==='menu')return;if(await net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,''))){if(!net.play)return;net.don=performance.now();if(S.klasik?.bildirim&&!S.klasik.odendi)net.send(S.klasik.bildirim);ui.msg('Odaya geri döndün','',2);return}if(net.err!=='sunucu'&&net.err!=='koptu')break;await new Promise(r=>setTimeout(r,1200+i*900))}if(!net.play)return;net.play=false;S.pz=false;ui.pause(false);ui.msg('Bağlantı koptu','Tek başına devam ediyorsun',4)}
/** ekrandaki ad etiketleri */
const tv=new THREE.Vector3();export function tags(){if(!net.play){ui.tags([]);return}const L=[];const pas=paxOf();for(const e of S.cars){if(!e.net||!e.st||e.st.ride>0&&e.st.ride<9||oyun.gizle===e.net.i)continue;const f=e.st.foot,x=f?e.st.fx:e.p.x,y=(f?e.st.fy+2.05:e.p.y+1.75),z=f?e.st.fz:e.p.z,d=Math.hypot(x-cam.position.x,z-cam.position.z);if(d>320)continue;tv.set(x,y,z).project(cam);if(tv.z>1||Math.abs(tv.x)>1.05||Math.abs(tv.y)>1.05)continue;L.push({i:e.net.i,n:[e.name,...(pas.get(e.net.i)||[])].join(' + '),x:(tv.x*.5+.5)*100,y:(.5-tv.y*.5)*100,o:e.st.old>1500?.45:1,k:Math.max(.62,Math.min(1,26/d)),c:e.v.paint.color.getStyle()})}ui.tags(L)}
/** hangi arabada kimler yolcu: sürücünün yeri → adlar */
export function paxOf(){const m=new Map();for(const e of S.cars){const r=e.net&&e.st?.ride;if(r>0&&r<9){const k=r-1;m.set(k,[...(m.get(k)||[]),e.name])}}if(S.pas){const k=S.pas.net.i;m.set(k,[...(m.get(k)||[]),net.name||'Sen'])}return m}
/** arkadaşın arabası: yanında duran, içinde ya da başında sürücüsü olan araç */
export function friendCar(){if(!net.play||opt.mode!=='free'||!foot.on||S.pas||ski.on)return null;let b=null,bd=3.7;for(const e of S.cars){if(!e.net||!e.st||e.st.ride||e.p.speed>3||Math.abs(e.p.y-foot.y)>1.7)continue;const d=Math.hypot(e.p.x-foot.x,e.p.z-foot.z);if(d<bd){bd=d;b=e}}return b}
export function board(e){const n=(paxOf().get(e.net.i)||[]).length;if(n>=3){ui.msg('Araba dolu','En çok dört kişi binilir',2);return}lec.stop();study(null);S.pas=e;foot.pl=foot.fl=null;foot.em=0;foot.p.hide=true;w.crowd.dirty=true;unlock();post.first=true;S.cy=undefined;camD.set(Math.cos(e.p.psi),0,Math.sin(e.p.psi));snd.door();ui.msg(e.name+' sürüyor',say('Yolcusun. Durunca F ile inersin','Yolcusun. Durunca Arabadan in düğmesi çıkar'),3)}
export function unboard(force){const e=S.pas;if(!e)return;if(!force&&e.p.speed>2.4){ui.msg('Araba durunca inebilirsin','',1.5);return}S.pas=null;const q={x:e.p.x,z:e.p.z,y:e.p.y,psi:e.p.psi};foot.on=true;if(!foot.exit(q)){const s=safeSpot(q.x,-q.z);if(s){const y=G.surface(s[0],s[1],-1,wOut).y;Object.assign(foot,{x:s[0],z:s[1],y,vx:0,vz:0,vy:0,cy:undefined});foot.put()}}post.first=true;lock();snd.door()}
/** her karede: yolcu arabayla birlikte taşınır */
export function ride(){const e=S.pas;if(!e)return;if(!S.cars.includes(e)){S.pas=null;return}Object.assign(foot,{x:e.p.x,z:e.p.z,y:e.p.y,a:e.p.psi,vx:0,vz:0});foot.p.hide=true}
