// Birlikte oynayanların sohbeti. Enter ile ekranda yazılır, telefondaki Sohbet uygulaması aynı listeyi gösterir. Kayıt tutulmaz
import '../css/sohbet.css';
import {kod} from '../ayar.js';
import {PHONE} from '../device.js';
import {lock,unlock} from './onfoot.js';
import {cepYeniYazi} from './phone.js';
import {D,S,foot,kc,net,snd,ui} from './state.js';

export const UZUN=160;
/** {i, n, c, m, ben} */
export const yazilar=[];
let oda='',okun=0,kap=null,gir=null,acik=false,son=[];
export const okunmamisYazi=()=>okun,yaziOkundu=()=>{okun=0;rozet()};
const rozet=()=>document.getElementById('tY')?.classList.toggle('yeni',okun>0);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function kur(){if(kap)return;kap=el('div');kap.id='soh';const L=el('div','sl');L.setAttribute('role','log');gir=giris('Mesaj yaz, Enter ile gönder',()=>kapat());gir.hidden=true;kap.append(L,gir);kap.addEventListener('focusout',()=>setTimeout(()=>{if(acik&&!kap.contains(document.activeElement))kapat()}));ui.q('#hud').after(kap)}
/** yazı kutusu ve Gönder düğmesi; telefondaki uygulama da kullanır. bitti: gönderilince ya da Esc'de */
export function giris(ip,bitti){const f=el('form','sg'),i=el('input'),b=el('button','','Gönder');i.maxLength=UZUN;i.autocomplete='off';i.placeholder=ip;i.setAttribute('aria-label','Mesaj');i.enterKeyHint='send';b.type='submit';
  const yolla=()=>{const t=i.value.trim();if(t&&!gonder(t)){i.value=t;f.classList.add('dur');setTimeout(()=>f.classList.remove('dur'),900);return}i.value='';bitti?.(i)};
  f.onsubmit=e=>{e.preventDefault();yolla()};
  // oyunun tuşları yazarken çalışmaz; kutu açılırken basılı kalan tuş da yazıya karışmaz
  i.onkeydown=e=>{e.stopPropagation();if(e.repeat&&kc[kod(e.code)])e.preventDefault();else if(e.key==='Escape'){e.preventDefault();i.value='';i.blur();bitti?.(i)}};f.append(i,b);return f}
export function gonder(t){const n=performance.now();son=son.filter(x=>n-x<5000);if(!net.on||son.length>=5)return false;son.push(n);net.send({t:'yaz',m:[...t].slice(0,UZUN).join('')});return true}
export function yazAc(){if(acik||S.map||S.pz||D.paused||D.MG||D.S_ex||S.tune||S.wash)return;if(!net.play){ui.msg('Sohbet','Birlikte modunda arkadaşlarınla yazışırsın',2);return}kur();acik=true;unlock();gir.hidden=false;kap.classList.add('ac');yaziOkundu();const L=kap.firstChild;if(!L.childElementCount)for(const y of yazilar.slice(PHONE?-3:-5))satir(y);gir.firstChild.focus({preventScroll:true})}
function kapat(){if(!acik)return;acik=false;gir.hidden=true;gir.firstChild.value='';gir.firstChild.blur();kap.classList.remove('ac');for(const s of kap.querySelectorAll('.eski'))s.remove();if(foot.on&&!S.pas&&!S.map&&!S.pz&&!D.paused&&S.state!=='menu')lock()}
/** menüye dönünce ya da oda bitince */
export function sohbetKapat(){kapat();kap?.firstChild.replaceChildren()}
function satir(y){const L=kap.firstChild,p=el('p'),b=el('b','',y.n+': ');b.style.color=y.c;p.append(b,y.m);L.append(p);while(L.childElementCount>(PHONE?4:6))L.firstChild.remove();setTimeout(()=>{if(acik)p.classList.add('eski');else p.remove()},9000)}
/** oyuncu renkleri (net.js COLORS), koyu zeminde okunan açık tonlarıyla */
const RENK=['#ff7a7f','#86b4ff','#ffd24a','#6fe39a'];
net.cb.yaz=m=>{if(typeof m.m!=='string')return;if(oda!==net.jetK){oda=net.jetK;yazilar.length=0;okun=0}const ben=m.i===net.slot,y={i:m.i,n:net.L.find(p=>p.i===m.i)?.n||'Oyuncu',c:RENK[m.i]||'#fff',m:m.m,ben};yazilar.push(y);y.no=(yazilar.no=(yazilar.no||0)+1);if(yazilar.length>100)yazilar.shift();if(!net.play||S.state==='menu')return;if(!ben){okun++;snd.cal('sohbet')}if(!cepYeniYazi()){kur();satir(y);rozet()}};
/** her karede: dokunmatik düğme yalnız odadayken görünür */
export function sohbetKare(){if(PHONE&&D.oda!==net.play){D.oda=net.play;document.body.classList.toggle('oda',!!net.play)}}
