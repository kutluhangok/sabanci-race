// Kısa işlerin ekranı: üst ortadaki gösterge, mesajlar, sesler ve haritadaki yol. Kurallar is.js'te, yazılar isler.js'te
import {gpsStep} from '../game/roam.js';
import {S,snd,ui} from '../game/state.js';
import {say} from '../device.js';
import {motor} from './calisan.js';
const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e},yaz=(e,t)=>{if(e.textContent!==t)e.textContent=t},pick=a=>a[Math.random()*a.length|0];
const msg=(a,b,sn)=>ui.msg(a,b,sn),yol=h=>{if(!h){if(S.gps?.q)S.gps=null;return}S.gps={i:null,n:h.ad,q:1,R:0,x:h.x,y:h.y,p:null,t:0};gpsStep(1)};
export const IS_OLAY={
  isBasladi({is}){const[a,b,c]=is.g.basla;msg(a,c?say(b,c):b,is.g.tur==='durak'?3:is.g.tur==='kaz'?2.6:2.2);if(is.g.tur==='kaz')snd.cal('uyari');if(is.g.tur!=='durak')isGoster()},
  isSurdu({yazi}){msg(...yazi,3)},
  isYuklendi(){isGoster()},
  isHedef({is}){yol(is.h);isGoster()},
  isVardi({is,para,satir}){const[a,L]=is.g.vardi;msg(a,para?`${para} ₺. ${satir[2]}`:pick(L),2);snd.cal(is.g.ses)},
  isGecti({is}){msg(...is.g.gecti,2.2);snd.cal('hata')},
  gaga({is}){msg('Gagalandın',pick(is.g.gaga),1.3);snd.hit?.(.4);snd.cal('hata')},
  zincirKoptu(){msg('Zincir koptu','',1)},
  zincirBitti(){snd.cal('stilBanka')},
  isBirakildi({neden}){E.hidden=true;yol(null);if(neden)msg(neden,'Bu sayılmaz',2)},
  isBitti({is,puan,k}){E.hidden=true;yol(null);msg(...is.sonuc(k,`${Math.round(Math.max(0,Math.min(100,puan)))} puan`+(k.rek?', yeni rekorun':'')),4.5);snd.cal(puan>=60?'kazan':'kaybet')}};
const E=ui.q('#gor'),b=el('b'),s=el('span'),cu=el('div','bar'),i=el('i');cu.append(i);E.append(b,s,cu);
/** gezintide her kare */
export function isAdim(dt){motor.isStep(dt);isGoster()}
function isGoster(){const q=motor.is;E.hidden=!q;if(!q)return;const[x,y]=q.yazi();yaz(b,x);yaz(s,y);i.style.width=Math.max(0,Math.min(100,q.t/q.top*100))+'%';i.className=q.t<Math.min(10,q.top*.25)?'az':''}
