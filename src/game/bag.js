// Sırt çantası ve dükkân ekranı. Harita gibi açılır: S.map=2 iken oyun girdileri kapalıdır.
import '../canta.css';
import {PHONE} from '../device.js';
import {FL} from '../world/people.js';
import {OPT,oku,ilk,yaz,giydir} from '../karakter.js';
import {GOZ,HATIRA,SIMGE,bilgi,cantaOku,etkiYazi} from '../canta.js';
import {bakiye,islem,tl} from '../para.js';
import {unlock,lock} from './onfoot.js';
import {S,D,foot,net,opt,seen,snd,store,ui} from './state.js';

let kok=null,dk=null,sec=null; // dk: açık dükkân, sec: seçili göz (sayı ya da 'el')
const L=()=>cantaOku(store.get('canta',[])),para=()=>bakiye(store);
const gorunum=()=>oku(foot.p.look)||ilk();
/** üstünde herhangi bir çanta var mı */
export const cantali=()=>gorunum().canta>0;
function tak(i){const k=gorunum();k.canta=i;const t=yaz(k);store.set('karakter',t);net.g=t;giydir(foot.p,k);foot.base=foot.p.f;foot.put();net.hi(ui.name());snd.beep(660,.08);ciz()}
export function cantaAc(v,dukkan=null){if(D.MG||D.S_ex||S.state!=='race'||opt.mode!=='free'||v&&(S.pz||D.paused||S.map)||S.wash||S.tune)return;
  if(v){S.map=2;dk=dukkan;sec=null;unlock();ciz();kok.hidden=false;if(!PHONE)kok.querySelector('.kapa').focus({preventScroll:true})}else{S.map=false;dk=null;kapat();if(foot.on&&!S.pas)lock()}
  D.paused=v&&!net.play;if(!net.play)snd.mute(v);D.last=performance.now()}
/** oyun başka yerden sıfırlanınca (yarış başladı, menü) ekranı kaldırır */
export const kapat=()=>{if(kok)kok.hidden=true};
/** yenen, içilen şeyin etkisi; elde bitince de çalışır */
export function ye(q){const b=bilgi([q.n,q.k]);foot.hiz(...b.etki);ui.msg(b.icilir?'Afiyet olsun':'Karnın doydu',etkiYazi(b.etki),2.2)}
foot.done=ye;
/** her lokma: koşu etkisi pay pay gelir */
foot.lokma=(q,n)=>{const b=bilgi([q.n,q.k]);snd.lokma?.(b.icilir);foot.hiz(b.etki[0],b.etki[1]/n,b.etki[1]);if(!q.kal)ui.msg(b.icilir?'Afiyet olsun':'Karnın doydu',etkiYazi(b.etki),2.2)};
const eldeki=o=>o.kal>0?[o.n,o.k,o.kal]:[o.n,o.k];
const ver=e=>foot.give(e[0],e[1],55,e[2]);
function koy(e){const a=L(),i=a.indexOf(null);if(i<0)return false;a[i]=e;store.set('canta',a);return true}
function al(e){const b=bilgi(e),p=para();if(p<b.fiyat)return;if(cantali()&&koy([b.n,b.k]));else if(!foot.item&&foot.on)foot.give(b.n,b.k);else return;islem(store,b.n,-b.fiyat);snd.beep(980,.07);setTimeout(()=>snd.beep(1310,.09),90);ciz()}
const EL={
  eline(i){const a=L(),e=a[i],o=foot.item;a[i]=o?eldeki(o):null;store.set('canta',a);ver(e);sec='el'},
  ye(i){if(foot.on&&!S.pas&&(i==='el'?foot.item.k:L()[i][1])!==FL.BAGP){if(i!=='el')EL.eline(i);cantaAc(false);foot.isT=9;foot.isir(true);foot.hep=true;return}const a=L(),e=i==='el'?[foot.item.n,foot.item.k]:a[i];if(i==='el')foot.item=null;else{a[i]=null;store.set('canta',a)}sec=null;ye({n:e[0],k:e[1]})},
  koy(){if(koy(eldeki(foot.item))){foot.item=null;sec=null}},
  at(i){if(i==='el')foot.item=null;else{const a=L();a[i]=null;store.set('canta',a)}sec=null}};
function ciz(){if(!kok){kok=document.createElement('section');kok.id='cnt';kok.hidden=true;document.body.append(kok);kok.onclick=e=>{if(e.target===kok)cantaAc(false)}}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},ik=(k,c='ik')=>{const e=el('span',c);e.innerHTML=SIMGE[k];return e};
  const odak=document.activeElement?.dataset?.q,ust=kok.querySelector('.dk')?.scrollTop||0,P=el('div','panel'+(dk?' iki':'')),var_=cantali(),a=L(),dolu=a.filter(Boolean).length;
  const h=el('header'),kp=el('button','kapa',PHONE?'Kapat':'Kapat (B)');kp.dataset.q='kapa';kp.onclick=()=>cantaAc(false);h.append(el('h2','',dk?dk.n||'Dükkân':'Çantan'),el('b','para',tl(para())),kp);P.append(h);
  const go=el('div','go2');P.append(go);
  if(dk){const D1=el('div','dk'),yer=var_?dolu<GOZ:foot.on&&!foot.item;D1.append(el('h3','','Ne alırsın?'));for(const e of dk.items){const b=bilgi(e),B=el('button','ur');B.dataset.q='al'+b.n;const t=el('span','ad',b.n);const yk=dk.yok?.includes(b.n);t.append(el('i','',yk?'Tükendi':etkiYazi(b.etki)));B.append(ik(b.simge),t,el('b','',tl(b.fiyat)));B.disabled=yk||!yer||para()<b.fiyat;B.onclick=()=>al(e);D1.append(B)}
    if(!yer)D1.append(el('p','uy',var_?'Çantan dolu. Bir şey ye ya da bırak.':'Elin dolu. Çanta takarsan üstüne alabilirsin.'));else if(dk.items.every(e=>bilgi(e).fiyat>para()))D1.append(el('p','uy','Paran yetmiyor. Kurye işiyle kazanabilirsin.'));go.append(D1)}
  const C=el('div','cn');go.append(C);C.append(el('h3','',var_?`${dk?"Çantan":"Eşyalar"} ${dolu}/${GOZ}`:'Çantan yok'));
  if(var_){const g=el('div','gz');a.forEach((e,i)=>{const b=el('button',sec===i?'on':'');b.dataset.q='g'+i;if(e){b.append(ik(bilgi(e).simge),el('i','',e[0]));b.setAttribute('aria-pressed',sec===i);b.onclick=()=>{sec=sec===i?null:i;ciz()}}else{b.disabled=true;b.setAttribute('aria-label','Boş göz')}g.append(b)});C.append(g)}
  else{C.append(el('p','uy','Bir çanta seç, aldıkların içinde dursun. Rengini ana menüde, karakter ekranında değiştirirsin.'+(dolu?` Eski çantandaki ${dolu} eşya duruyor.`:'')));const g=el('div','tk');OPT.find(o=>o[0]==='canta')[3].forEach((n,i)=>{if(!i)return;const b=el('button','',n);b.dataset.q='t'+i;b.onclick=()=>tak(i);g.append(b)});C.append(g)}
  // elindeki ve seçilen göz
  const it=foot.item,sb=el('div','sb');if(it){const b=el('button','elde'+(sec==='el'?' on':''));b.dataset.q='el';b.append(ik(bilgi([it.n,it.k]).simge),el('span','','Elinde: '+it.n));b.onclick=()=>{sec=sec==='el'?null:'el';ciz()};C.append(b)}
  const e=sec==='el'?it&&[it.n,it.k]:sec===null?null:a[sec];if(e){const b=bilgi(e),R=el('div','row'),dg=(t,f,x)=>{const q=el('button',x||'',t);q.dataset.q='d'+t;q.onclick=()=>{f(sec);foot.put();ciz()};R.append(q);return q};sb.append(el('b','',b.n),el('i','',etkiYazi(b.etki)),R);dg(b.icilir?'İç':'Ye',EL.ye,'go');if(sec==='el'){if(var_)dg('Çantaya koy',EL.koy).disabled=dolu>=GOZ}else if(foot.on)dg('Eline al',EL.eline);dg('Bırak',EL.at)}else sb.append(el('i','',dolu||it?'Kullanmak için bir eşyaya dokun.':'Büfe, kafe ve marketlerden yiyecek içecek alabilirsin.'));C.append(sb);
  if(!dk){const H=el('div','ht'),bl=HATIRA.filter(q=>seen.has(q[0])).length;H.append(el('h3','',`Hatıralar ${bl}/${HATIRA.length}`));const g=el('div','hg'),k=el('span','bul');k.append(ik('kimlik'),el('i','','Öğrenci kimliği'));k.title='Çantan varken kapıda kontrol daha kısa sürer';g.append(k);for(const[y,n]of HATIRA){const v=seen.has(y),s=el('span',v?'bul':'');s.append(v?ik('hatira'):el('span','ik','?'),el('i','',v?n:'Bulunmadı'));if(v)s.title=y;g.append(s)}H.append(g);go.append(H)}
  kok.replaceChildren(P);const d=kok.querySelector('.dk');if(d)d.scrollTop=ust;if(e)sb.scrollIntoView({block:'nearest'});if(odak)(kok.querySelector(`[data-q="${CSS.escape(odak)}"]:not(:disabled)`)||kp).focus({preventScroll:true})}
