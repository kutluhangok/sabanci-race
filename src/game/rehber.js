// İlk iki dakikanın ekranı: hangi tuşun basılacağını çizer, yapılanı ölçer, sonra bir kez çıkan ipuçlarını gösterir. Kayıt: store 'rehber'
import '../css/rehber.css';
import {isTus,tusYaz} from '../ayar.js';
import {U} from '../core.js';
import {PHONE,say} from '../device.js';
import {kayma} from '../stil/kayma.js';
import {Rehber} from '../rehber.js';
import {BOLGE} from '../stil/stil-yer.js';
import {motor} from '../gorev/calisan.js';
import {oyun} from './minigames.js';
import {gpsTo} from './roam.js';
import {stil,yerler} from './stil.js';
import {PLACES} from '../world/landmarks.js';
import {D,Q,S,foot,kc,net,opt,seen,ski,snd,store,ui,who} from './state.js';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const ilk=store.get('rehber',null);
/** oyunu daha önce oynamış olana ilk adımlar gösterilmez, yalnız yeni ipuçları çıkar */
export const rehber=new Rehber(ilk||(seen.size>4||store.get('footTip',0)?{son:1}:null),k=>store.set('rehber',k));
const E=el('div');E.id='reh';E.hidden=true;const I=el('div');I.id='ipu';I.hidden=true;ui.q('#hud').append(E,I);
let kur=null,a0,isik=[],bek=0,sg=0,bs=0;
const OLC={yol:(p,dt)=>p.vx>1?p.speed*dt:0,donus:p=>{const d=a0===undefined?0:Math.abs(Math.atan2(Math.sin(p.psi-a0),Math.cos(p.psi-a0)));a0=p.psi;return p.speed>2?d:0},kay:(p,dt)=>kayma(p,dt,true)>0||p.in.hb&&p.speed>3&&Math.abs(p.steer)>.05?dt:0,hedef:()=>S.hb&&!S.map?1:0/* harita açıkken oyun durur: roam.js açılışı S.hb ile bildirir */,indi:()=>foot.on?1:0,adim:(p,dt)=>foot.speed*dt||0,cep:()=>S.map===3?1:0};
const KOSUL={bolge:()=>opt.stil&&opt.mode==='free'&&!foot.on&&BOLGE.some(b=>{const[x,y]=b.c||b.p[0],p=S.me.p;return Math.hypot(p.x-x,-p.z-y)<90}),zincir:()=>stil.puan>150&&!yerler.on,surus:()=>!foot.on&&S.me.p.speed>8&&sg>40,yagmur:()=>!foot.on&&U.uWet.value>.5&&!net.play,yaya:()=>foot.on&&foot.speed>.5,uzak:()=>foot.on&&opt.mode==='free'&&Math.hypot(S.me.p.x-foot.x,S.me.p.z-foot.z)>70,kesif:()=>opt.mode==='free'&&sg>90,/* hedefi, işi, görevi olmadan gezen */bosta:()=>opt.mode==='free'&&bs>75};
const sondur=()=>{for(const e of isik)e.classList.remove('rhI');isik=[]};
function ciz(a){kur=a?.id||null;sondur();E.className='';if(!a){E.hidden=true;return}E.hidden=false;const out=[el('b','',a.yaz)];
  if(!PHONE){const L=[...(a.tut||[]),...a.t],t=el('div','tk'+(L.length===4?' dort':''));for(const k of L){const i=el('i','bas',isTus(k));i.dataset.k=k;t.append(i)}out.push(t)}const c=el('div','cz');c.append(el('s'));out.push(c);
  if(PHONE){const g=el('button','','Rehberi geç');g.onclick=gec;out.push(g)}else out.push(el('em','','Sil tuşu: rehberi geç'));E.replaceChildren(...out)}
function gec(){if(rehber.k.son)return;rehber.gec();ciz(null);ui.msg('Rehber kapandı','Ayarlar > Oyun yardımı ile yeniden açılır',2.6)}
addEventListener('keydown',e=>{if(e.code==='Backspace'&&!E.hidden&&e.target.tagName!=='INPUT')gec()});
export function rehberBastan(){rehber.bastan();kur=null}
/** ilk hedef: haritayı kapatıp yer seçmeyene en yakın görülmemiş yer gösterilir */
function hedefVer(){if(S.gps||opt.mode!=='free')return;const w=who();let b=-1,d=1e9;PLACES.forEach((q,i)=>{const m=Math.hypot(q[1]-w.x,q[2]+w.z);if(!q[4]&&!seen.has(q[0])&&m>90&&m<d){d=m;b=i}});if(b>=0)gpsTo(b)}
export function rehberAdim(dt){D.rehberde=!rehber.k.son;const mesgul=S.state!=='race'||D.paused||S.pz||D.MG||D.S_ex||S.tune||S.wash||S.pas||ski.on||oyun.on||motor.is||Q.has('auto'),d={gez:opt.mode==='free',yaya:foot.on};if(!mesgul)sg+=dt;bs=mesgul||S.gps||motor.adim?0:bs+dt;
  if(bek>0){if((bek-=dt)<=0)ciz(null);return}
  if(mesgul||S.map===true||opt.mode==='time'){if(kur){ciz(null)}a0=undefined;return}
  const a=rehber.simdi(d);if(a){if(kur!==a.id){ciz(a);a0=undefined;I.hidden=true}
    E.classList.toggle('bekle',document.querySelector('#msg').className==='on');
    if(PHONE){if(!isik.length||!isik[0].isConnected||!isik[0].offsetWidth){sondur();const q=a.d.split(',').map(s=>document.querySelector(s)).find(e=>e?.offsetWidth);if(q){q.classList.add('rhI');isik=[q]}}}else for(const i of E.querySelectorAll('i'))i.classList.toggle('on',!!kc[i.dataset.k]);
    const ok=rehber.ilerle(a,OLC[a.olc](S.me.p,dt),dt);E.querySelector('.cz s').style.transform=`scaleX(${ok?1:rehber.oran(a).toFixed(3)})`;
    if(ok){S.hb=0;sondur();snd.cal('stilTemas',{perde:1+rehber.k.b.length*.09});E.className='tamam';bek=.5;if(a.id==='harita')hedefVer();if(rehber.k.son){setTimeout(()=>{ui.msg('Kampüs senin',opt.mode==='free'?say(tusYaz('X: telefon, Neler var: oyunlar, işler, yarışlar, gezi'),'Telefonda Neler var: oyunlar, işler, yarışlar, gezi'):'Gezintide oyunlar, işler ve gizli yerler var',5);snd.cal('kazan')},700)}}return}
  if(kur)ciz(null);if(S.map||document.querySelector('#msg.on'))return;const q=rehber.ipucu(dt,k=>KOSUL[k]?.());if(q){I.textContent=PHONE?q.yazD:tusYaz(q.yaz);I.hidden=true;void I.offsetWidth;I.hidden=false;clearTimeout(I.t);I.t=setTimeout(()=>I.hidden=true,7000)}}
