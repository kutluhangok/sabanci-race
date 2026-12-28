// Ana menü: açılışta dört mod, her modun kendi ilk ekranı. İskeleti anamenu-html.js, oyunu başlatan flow.js
// opt.mode oyunun içindeki eski ad olarak kalır: Yarış race ya da time, Kampüs hayatı ve Sandbox free, oda net. Oynanan mod D.mod'da
import '../css/anamenu.css';
import {PHONE} from '../device.js';
import {HAYAT} from '../kilit.js';
import {DERS} from '../oyun/oyun.js';
import {MODLAR} from './anamenu-html.js';
import {devamKart} from './devam.js';
import {menu,start} from './flow.js';
import {katalogOyna} from './minigames.js';
import {katalog} from './katalog.js';
import {kilitli} from './galeri.js';
import {git,panel} from './kol.js';
import {ekranKayit,havaMod} from './modkayit.js';
import {setup} from './setup.js';
import {D,M,S,net,opt,store,ui} from './state.js';

let ek='ana';
/** açık ekran: ana, yaris (katalog), hazirlik (rota seçildi: araba, plaka, kurallar), mini, hayat, sandbox, oda */
export const ekran=()=>ek;
const AD={oda:'Arkadaşlarınla oyna',...Object.fromEntries(MODLAR.map(m=>[m[0],m[1]]))};
/** haritaya bağlı oldukları için katalogda olmayanlar (docs/gdd.md, Mini oyunlar modu) */
const HARITALI=['kaz','yetis','kurye','drift','yaris'];
const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
const kip=e=>e==='yaris'||e==='hazirlik'?opt.mode==='time'?'time':'race':e==='oda'?'net':e==='ana'&&opt.mode!=='net'?opt.mode:'free';

export function ekranAc(e){if(e==='hayat'&&!HAYAT)e='ana';const m=ui.q('#menu'),eski=ek,k=kip(e),yeni=ekranKayit(e);havaMod(e==='sandbox');ek=e;m.dataset.e=e;m.querySelectorAll('[data-m]').forEach(q=>q.hidden=!q.dataset.m.split(' ').includes(e));ui.q('#mL').hidden=e==='ana'||e==='yaris';ui.q('#mL').scrollTop=0;ui.q('#mT').textContent=e==='hazirlik'?M.routes[opt.route].n:AD[e]||'';
  if(k!==opt.mode){opt.mode=k;ui.on.change('mode')}else if(yeni&&S.state==='menu')setup(true)
  if(e==='yaris')katalog();if(e==='hayat')hayatKart();if(e==='mini')miniListe();ui.sync();ui.net(net);
  // geri dönünce odak gelinen kartta kalır
  if(!PHONE&&eski!==e){if(e==='ana')m.querySelector(`[data-git="${eski}"]`)?.focus({preventScroll:true});else if(e==='yaris'&&eski==='hazirlik')m.querySelector(`[data-rota="${opt.route}"]`)?.focus()}}
/** katalogdan rota seçildi */
function hazirla(i){const yeni=opt.route!==i;opt.route=i;ekranAc('hazirlik');if(yeni)ui.on.change('route')}
/** oyundan çıkınca: odadaysa oda ekranı, yarış ve mini oyunlardaysa ilgili katalog, diğerlerinde ana ekran */
export const menuEkran=()=>ekranAc(opt.mode==='net'?'oda':D.mod==='yaris'?'yaris':D.mod==='mini'?'mini':'ana');
export function menuGeri(){if(ek==='ana')return false;ekranAc(ek==='hazirlik'?'yaris':'ana');return true}

function hayatKart(){devamKart();ui.q('#hyH').textContent=ui.q('#dvm').hidden?'Kampüse ana kapıdan girersin. Derslerin, işlerin ve arkadaşların içeride.':'Kaldığın yerden sürdür ya da ana kapıdan gir. İkisinde de paran ve derslerin yerinde durur.'}
function miniListe(){const K=store.get('karne',{}),u=el('ul');for(const[id,,ad]of DERS){if(HARITALI.includes(id))continue;const l=el('li'),b=el('button','');b.dataset.oyun=id;
    b.append(el('b','',ad),el('span','',K[id]?'En iyin '+K[id].s+' puan':'Daha oynamadın'));l.append(b);u.append(l)}
  ui.q('#mO').replaceChildren(el('p','hint','Tek başına oynamak için bir oyun seç. Arkadaşlarınla oynamak için Wi-Fi odasında buluş.'),u)}
async function miniBasla(id){
  if(ek!=='mini'||S.state!=='menu')return;
  D.mod='mini';await start();
  if(!katalogOyna(id)){menu();ui.msg('Oyun açılamadı','Başka bir oyun seç.',3)}
}

/** başlat düğmesinin yazısı; boşsa ui.js moda göre yazar */
export const goYazi=()=>ek==='hayat'?ui.q('#dvm').hidden?'Kampüse gir':'Ana kapıdan gir':'';
/** Enter: devam kaydı varsa kaldığın yerden, katalogda son seçilen rota, yoksa başlat düğmesi */
export const menuEnter=()=>ek==='yaris'?hazirla(opt.route):ek==='hayat'&&!ui.q('#dvm').hidden?ui.q('#dvB').click():menuBasla();
/** başlat düğmesi */
export function menuBasla(){if(S.state!=='menu'||ek==='ana'||ek==='mini'||ek==='yaris'||ek==='hazirlik'&&kilitli(opt.car))return;D.mod=ek==='hazirlik'?'yaris':ek;return ek==='hayat'?hayatBasla():start()}
/** Kampüs hayatı seçim sormaz: Sandbox'ta seçilen başlangıç yeri burada geçmez ve değişmeden kalır */
async function hayatBasla(){const e={yer:opt.yer,yaya:opt.yaya};Object.assign(opt,{yer:0,yaya:0});D.yerEski=e;try{await start()}finally{Object.assign(opt,e);D.yerEski=null}}
/** duraklatmadaki "Baştan başla" */
export const yeniden=()=>D.mod==='hayat'&&opt.mode==='free'?hayatBasla():start();

ui.r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||S.state!=='menu')return;if(b.dataset.oyun)miniBasla(b.dataset.oyun);else if('geri'in b.dataset)menuGeri();else if(b.dataset.rota)hazirla(+b.dataset.rota);else if(b.dataset.git)ekranAc(b.dataset.git)});
const OK={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
addEventListener('keydown',e=>{if(S.state!=='menu'||e.defaultPrevented||panel()?.id!=='menu')return;if(e.target.tagName==='INPUT'){if(e.code==='Escape')e.target.blur();return}
  if(e.code==='Escape'){if(!e.repeat)menuGeri()}else if(OK[e.code]){e.preventDefault();git(panel(),...OK[e.code])}});
