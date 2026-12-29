// Sabancı Motorsports: modifiye ekranı
import {parcaFiyat,PLAKA} from '../denge.js';
import {kilitliMod} from '../galeri.js';
import {tl} from '../para.js';
import {hesapla,parcalari,tak} from '../parca.js';
import {hasarKur,hasarTop,hasarYaz} from '../car/hasar.js';
import {icKur} from '../car/arac-ici.js';
import {buildCar} from '../car/model.js';
import {SPECS,oyuncuCekisi} from '../car/physics.js';
import {say} from '../device.js';
import {spec,none,encode} from '../car/tune.js';
import {BAY} from '../world/garage.js';
import {sync,tuneOf} from './cars.js';
import {galeriSecti,kilitKart,kilitli,komsu} from './galeri.js';
import {PL,w,ski,S,foot,post,snd,ui,scene,QUAL,opt,skids,store,net,camD,saveOpt} from './state.js';

w.spots.acts.add(Object.defineProperties({r:2.9,t:'jetskiye bin',ok:()=>!ski.on&&!S.pas,fn:()=>{ski.mount(foot);post.first=true;snd.door();ui.msg('Jetski',say('W: gaz · A D: dön · Shift: hızlan · E: in','Solda direksiyon, sağda gaz ve Hızlan'),3.4)}},{x:{get:()=>ski.x},y:{get:()=>-ski.z}}));
w.spots.acts.add({x:BAY.x,y:-BAY.z,r:4.2,car:1,t:'aracı modifiye et',ok:()=>S.me.p.speed<3&&!S.tune,fn:()=>tuneStart()});w.spots.acts.add({x:BAY.x,y:-BAY.z,r:4.4,t:'ustaya sor',ok:()=>!w.spots.acts.L.some(a=>a.busy),fn:()=>ui.msg('Arabanla içeri gir',say('T: arabanı getir, F: bin, sonra E: modifiye et','Arabam düğmesiyle arabanı getir, bin, sonra modifiye et'),3)});

// --- Sabancı Motorsports: modifiye ekranı
function refit(t){const e=S.me,o=e.v;o.group.traverse(q=>{if(q.isMesh&&q.geometry&&q.geometry.type!=='BufferGeometry')q.geometry.dispose()});scene.remove(o.group);const s=SPECS[e.key];e.v=buildCar({kind:s.kind||'coupe',color:s.kind?s.color:e.color,plateText:e.plate,hero:true,tune:t});icKur(e.v,s.kind||'coupe',s);e.v.u.uCubeOn.value=QUAL[opt.quality].cube?1:0;e.v.group.userData.dyn=1;e.v.group.traverse(q=>q.userData.dyn=1);scene.add(e.v.group);e.p.donat(spec(s,t));oyuncuCekisi(e.p);sync(e,0);post.first=true}
export function tuneStart(){if(S.tune||opt.mode!=='free'||foot.on)return;const p=S.me.p;p.place(BAY.x,BAY.z,BAY.psi);skids.last.clear();const t=tuneOf(opt.car);S.tune={t:{...t},old:t,car:opt.car,pl:PL(),k:0,o:.75};S.cy=undefined;const show=()=>ui.tune({hesap:hesap(),fiyat:kilitliMod(store)?(B=>(k,i)=>[parcaFiyat(k,i),B.has(k+i)])(parcalari(store,opt.car)):null,plaka:S.me.plate,plakaFiyat:S.me.plate!==S.tune.pl||!kilitliMod(store)?0:PLAKA,plakaSor:()=>ui.askPlate(S.me.plate,v=>{S.me.plate=v;refit(S.tune.t);snd.wrench();show()}),ust:net.play?null:arabaSec(show),kilitli:kilitli(opt.car),t:S.tune.t,name:SPECS[opt.car].name,a:spec(SPECS[opt.car],none()),b:spec(SPECS[opt.car],S.tune.t),set:(k,i)=>{S.tune.t[k]=i;refit(S.tune.t);snd.wrench();S.tune.foc=k;show()},reset:()=>{S.tune.t=none();S.me.plate=S.tune.pl;refit(S.tune.t);snd.wrench();show()},onar:hasarTop(p.has)>.01?()=>{hasarKur(p);store.set('hasar_'+opt.car,'');sync(S.me,0);snd.wrench();setTimeout(()=>snd.wrench(),260);show()}:null,ok:()=>tuneEnd(true),no:()=>tuneEnd(false)});show();ui.msg('','',.01)}
/** garajda arabaya bakmak ücretsizdir; kilitliyse binilmez, vazgeçince geldiğin araba geri gelir */
function arabaKoy(k){const e=S.me,p=e.p;if(!kilitli(e.key))store.set('hasar_'+e.key,p.has?hasarYaz(p.has):'');opt.car=e.key=k;e.color=SPECS[k].color;const t=tuneOf(k);S.tune.t={...t};S.tune.old=t;e.dirt=store.get('dirt_'+k,0);refit(t);if(opt.hasar)hasarKur(p,store.get('hasar_'+k,''));sync(e,0);snd.wrench()}
function arabaSec(show){const d=document.createElement('div'),c=document.createElement('div'),o=document.createElement('div'),b=document.createElement('b');d.className='gal';c.className='carsel';b.textContent=SPECS[opt.car].name;o.append(b);const g=(t,y,a)=>{const q=document.createElement('button');q.textContent=t;q.setAttribute('aria-label',a);q.onclick=()=>{arabaKoy(komsu(opt.car,y));show()};return q};c.append(g('‹',-1,'Önceki araç'),o,g('›',1,'Sonraki araç'));d.append(c,...kilitKart(opt.car,show));return d}
const hesap=()=>hesapla(store,opt.car,S.tune.t,S.me.plate!==S.tune.pl);
/** garajda eylem tuşu: ücretsizse kaydeder. Para harcamak için düğmeye basılır, tuş sormadan ödemesin */
export function tuneTus(){const h=hesap();if(h.top&&!kilitli(opt.car))ui.msg(h.eksik?`${tl(h.eksik)} eksik`:`Toplam ${tl(h.top)}`,h.eksik?'Parçalardan birini çıkar ya da vazgeç':'Almak için "Satın al" düğmesine bas',2.6);else tuneEnd(true)}
export function tuneEnd(keep){const T=S.tune;if(!T)return;if(kilitli(opt.car)){keep=false;arabaKoy(T.car)}let ode=0;if(keep&&(ode=tak(store,opt.car,T.t,S.me.plate!==T.pl))===null)return;const pl=S.me.plate;if(!keep)S.me.plate=T.pl;S.tune=null;ui.tune(null);if(opt.car!==T.car){galeriSecti();saveOpt();net.hi(undefined,opt.car)}if(keep){if(pl!==T.pl)ui.plate(pl);net.hi(undefined,undefined,undefined,encode(T.t));ui.msg('Hazır, hayırlı olsun',ode?`${tl(ode)} ödendi`:'',1.8);snd.cal(ode?'para':'onay')}else refit(T.old);S.cy=undefined;post.first=true;camD.set(Math.cos(S.me.p.psi),0,Math.sin(S.me.p.psi))}
