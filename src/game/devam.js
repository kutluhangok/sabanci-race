// Kaldığın yerden devam: gezintide yeri, saati, arabayı, hedefi ve süren işi saklar; menüde "Devam et" çıkarır. Kayıt: store 'devam'.
// Odada yazılmaz: orada saat ve araçlar ortaktır, tek başına gezintinin kaydı olduğu gibi durur
import '../css/devam.css';
import {SPECS} from '../car/physics.js';
import {APP,PHONE} from '../device.js';
import {devamOku} from '../devam.js';
import {DERS} from '../oyun/oyun.js';
import {agir,gercek,yazi} from '../saat.js';
import {full} from '../touch.js';
import {PLACES} from '../world/landmarks.js';
import {sync} from './cars.js';
import {begin} from './flow.js';
import {motor} from '../gorev/calisan.js';
import {lock} from './onfoot.js';
import {fits,footSpot,onRoad,yerinde} from './places.js';
import {applySky,derle} from './quality.js';
import {gpsTo} from './roam.js';
import {zaman,zamanAtla} from './zaman.js';
import {D,G,S,camD,foot,nav,net,opt,post,seen,store,ui,w} from './state.js';

const SIK=3,y2=v=>Math.round(v*100)/100,O={};
const oku=()=>devamOku(store.get('devam',null),Object.keys(SPECS));
// yalnız Kampüs hayatı: Sandbox bu kaydın üstüne yazmaz (D.mod boşsa konsoldan açılmıştır)
const olur=()=>(!D.mod||D.mod==='hayat')&&S.state==='race'&&opt.mode==='free'&&!net.play&&!D.hafta&&S.me;
let bek=0,izi='';
export function devamYaz(){if(!olur())return;const p=S.me.p,g=S.gps;bek=0;
  store.set('devam',{car:opt.car,araba:[y2(p.x),y2(p.z),y2(p.psi)],yaya:foot.on?[y2(foot.x),y2(foot.z),y2(foot.air?G.foot(foot.x,foot.z,foot.y,O):foot.y),y2(foot.yaw)]:null,saat:y2(zaman().s),gok:opt.sky,hedef:g&&!g.q?{n:g.n,x:y2(g.x),y:y2(g.y)}:null,is:motor.isSakla()})}
/** iş başlayınca, ilerleyince ve bitince beklemeden yazılır: biten iş yenileyince geri gelip ikinci kez para vermez */
export function devamAdim(dt){const i=motor.is?motor.is.g.id+motor.is.n:'';if((bek+=dt)<SIK&&i===izi)return;izi=i;devamYaz()}
for(const n of['pagehide','visibilitychange'])(n==='pagehide'?window:document).addEventListener(n,()=>{if(n==='pagehide'||document.hidden)devamYaz()});

const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
/** menüdeki düğme; kayıt yoksa gizli */
export function devamKart(){const k=ui.q('#dvm'),d=oku();k.hidden=!d;if(!d)return;const[x,z]=d.yaya||d.araba,Y=PLACES.filter(q=>!q[4]||seen.has(q[0])).map(q=>[Math.hypot(q[1]-x,q[2]+z),q[0]]).sort((a,b)=>a[0]-b[0])[0],b=el('button','go','Devam et'),is=d.is&&DERS.find(q=>q[0]===d.is.id)?.[2];b.id='dvB';b.onclick=()=>devamEt(b);
  k.replaceChildren(b,el('p','',[Y?.[1],d.yaya?'Yaya':SPECS[d.car].name,d.saat!==null&&opt.akis===1?yazi(d.saat):null,is].filter(Boolean).join(' · ')))}
async function devamEt(b){const d=oku();if(!d||b.disabled)return;b.disabled=true;try{if(PHONE&&!APP)full();if(net.on)net.close();D.rakip=null;D.mod='hayat';opt.mode='free';opt.car=d.car;
    if(opt.akis===1&&d.saat!==null)zamanAtla(d.saat);else if(opt.akis===2)zamanAtla(gercek());opt.sky=opt.akis?agir(zaman().s):d.gok;
    if(w.sky.name!==opt.sky||w.sky.B){ui.busy(true);await new Promise(r=>setTimeout(r,30));try{await applySky();if(PHONE)await derle()}finally{ui.busy(false);w.forest.last=null}}
    begin(d)}finally{b.disabled=false}}
/** haritanın içi: yolların kapladığı alan ve 300 m çevresi */
const haritada=(x,z)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[X,Y]of nav.N){a=Math.min(a,X);b=Math.max(b,X);c=Math.min(c,Y);d=Math.max(d,Y)}return x>a-300&&x<b+300&&-z>c-300&&-z<d+300};
/** gezinti kurulduktan sonra oyuncuyu yerine koyar. Orada artık durulamıyorsa en yakın uygun yer; harita dışındaysa seçili başlangıç yeri */
export function devamKoy(d){const p=S.me.p,[x,z,a]=d.araba;let uzak=0;if(!haritada(x,z))uzak=1e4;else if(fits(x,z,a))p.place(x,z,a);else onRoad(S.me,x,-z,a);
  if(d.yaya){const[X,Z,h,yaw]=haritada(d.yaya[0],d.yaya[1])?d.yaya:[p.x,p.z,1e4,p.psi],y=yerinde(X,Z,h),q=y===null?footSpot(X,-Z):[X,Z,y,0];if(q){uzak=y===null?Math.hypot(q[0]-d.yaya[0],q[1]-d.yaya[1]):0;Object.assign(foot,{on:true,x:q[0],z:q[1],y:q[2],vx:0,vz:0,vy:0,a:yaw,yaw,pitch:.12,em:0,look:9,cy:undefined,d:undefined,air:0});foot.put();lock()}}else uzak=Math.hypot(p.x-x,p.z-z);
  camD.set(Math.cos(p.psi),0,Math.sin(p.psi));S.cy=undefined;sync(S.me,0);post.first=true;w.forest.last=null;w.crowd.last=null;
  const h=d.hedef;if(h){const i=PLACES.findIndex(q=>q[0]===h.n);i<0?gpsTo(null,h.x,h.y):gpsTo(i)}
  const is=motor.isYukle(d.is);if(!is)ui.msg(uzak>4?'En yakın uygun yerdesin':'Kaldığın yerdesin',uzak>4?'Kaldığın noktada durulamıyordu':'',2.4);devamYaz()}
