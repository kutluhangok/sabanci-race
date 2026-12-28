// Haftanın yarışı: menüdeki kart, yarışı kurma, sonuç ve ödül. Seçimin kendisi src/hafta.js içinde
import '../css/hafta.css';
import {SPECS} from '../car/physics.js';
import {GOK,ODUL,ZOR,hafta,isle,kalan,secim,tarih} from '../hafta.js';
import {islem,tl} from '../para.js';
import {fmt} from '../ui.js';
import {start} from './flow.js';
import {ligPuan} from './lig.js';
import {applySky,derle} from './quality.js';
import {PHONE} from '../device.js';
import {D,M,S,opt,saveOpt,snd,store,ui,w} from './state.js';
const SITE='https://kutluhangok.github.io/sabanci-race/',el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
const bu=()=>{const h=hafta();return{h,s:secim(h.no,M.routes,Object.keys(SPECS))}};
const kosul=s=>`${GOK[s.sky]}${s.hava?', yağmurlu':''}`;
/** menüdeki kart */
export function haftaKart(){const k=ui.q('#hft');if(!k)return;const{h,s}=bu(),e=store.get('hafta',null),b=el('button','go','Yarışa gir'),u=el('div','hu'),a=el('div','ha');b.id='hfG';b.onclick=()=>basla(b);u.append(el('b','','Haftanın yarışı'),el('span','',kalan(h)));
  a.append(b,el('p','',e?.no===h.no?`En iyin: ${e.p}. sıra, ${fmt(e.t)}`:`Birinciye ${tl(ODUL[0])}, ikinciye ${tl(ODUL[1])}`));k.replaceChildren(u,el('h2','',M.routes[s.route].n),el('p','hk',`${SPECS[s.car].name} · ${kosul(s)} · ${s.laps} tur · Rakipler: ${ZOR[s.diff]}`),a)}
async function basla(b){if(D.hafta||b.disabled)return;b.disabled=true;D.mod='yaris';const{h,s}=bu();D.hafta={h,s,eski:{mode:opt.mode,route:opt.route,car:opt.car,sky:opt.sky,laps:opt.laps,diff:opt.diff,hava:opt.hava}};Object.assign(opt,s,{mode:'race'});D.rakip=null;
  try{if(w.sky.name!==opt.sky)await gok();await start();ui.msg('Haftanın yarışı',`${M.routes[s.route].n} · ${SPECS[s.car].name}`,3)}finally{b.disabled=false}}
async function gok(){ui.busy(true);await new Promise(r=>setTimeout(r,30));try{await applySky();if(PHONE)await derle()}finally{ui.busy(false);w.forest.last=null}}
/** menüye ya da başka yarışa geçince oyuncunun kendi seçimleri geri gelir */
export async function haftaKapat(){const v=D.hafta;if(!v)return;D.hafta=null;Object.assign(opt,v.eski);saveOpt();w.hava.ayarla(opt.hava,true);if(w.sky.name!==opt.sky)await gok()}
/** bitiş çizgisi: kayıt ve ödül */
export function haftaBitti(p,t){const v=D.hafta;if(!v)return;const[k,o]=isle(store.get('hafta',null),v.h.no,p,t);store.set('hafta',k);v.son={p,t,k,o};const lp=ligPuan(p,true);if(o>0){islem(store,'Haftanın yarışı',o);setTimeout(()=>{if(S.state==='finish')ui.msg(`+${tl(o)}`,['Haftanın yarışı ödülü',lp].filter(Boolean).join(' · '),2.8);snd.cal('para')},3100)}}
/** sonuç ekranı için başlık ve paylaşılacak yazı */
export function haftaSonuc(){const v=D.hafta,q=v?.son;if(!q)return null;return{ad:`Haftanın yarışı · ${tarih(v.h)}`,metin:`Sureal, haftanın yarışı (${tarih(v.h)})\n${M.routes[v.s.route].n} · ${SPECS[v.s.car].name} · ${kosul(v.s)}\n${q.p}. oldum, sürem ${fmt(q.t)}. Geçebilir misin?\n${SITE}`}}
