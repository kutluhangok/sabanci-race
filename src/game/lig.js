// Fakülteler liginin oyundaki yüzü: katalogdaki kart, fakülte seçimi, yarış puanının gönderilmesi. Kurallar: src/lig.js, sunucu: tools/lig.mjs
import '../css/lig.css';
import {FAKULTE,GUNLUK,HAFTA_PUAN,PUAN,durum,gunNo,isle,topla} from '../lig.js';
import {STATIK,UZAK} from '../net.js';
import {Q,skor,snd,store,ui} from './state.js';
const ADRES=()=>UZAK?UZAK+'/lig':new URL('lig',new URL('.',location.href)).href;
const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q},sayi=v=>String(v).replace('.',',');
const fak=()=>{const f=store.get('fakulte','');return FAKULTE.includes(f)?f:''};
let T=null,yok=false,sira=0;
/** fakülte seçilmediyse yalnız tabloyu okur; seçildiyse bu haftaki durumu yollar. Ad gitmez */
async function esle(){if(STATIK)return;const e=durum(store.get('lig',null)),f=fak(),n=++sira,c=new AbortController(),z=setTimeout(()=>c.abort(),UZAK?70000:7000);try{const y=f&&topla(e)>0,r=await fetch(ADRES()+(y?'':'?k='+skor.kim),{signal:c.signal,cache:'no-store',...y?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:skor.kim,f,h:e.h,g:e.g,b:e.b})}:{}});if(!r.ok||!/json/.test(r.headers.get('content-type')||''))throw 0;const j=await r.json();if(!Array.isArray(j.L)||!('h'in j))throw 0;if(n===sira){T=j;yok=false}}catch{if(n===sira)yok=true}finally{clearTimeout(z)}if(n===sira)ciz()}
function sec(f){store.set('fakulte',f);snd.cal('sec');ciz();esle()}
function ciz(){const k=ui.q('#lig');if(!k)return;const f=fak(),e=durum(store.get('lig',null)),bas=el('div','lu'),L=T?.L||FAKULTE.map(f=>({f,p:0,n:0})),t=el('div','lt'),en=Math.max(1,...L.map(q=>q.p));bas.append(el('b','','Fakülteler ligi'),el('span','',T?.son?`Geçen hafta ${T.son.f} kazandı`:'Hafta pazartesi biter'));
  for(const q of L){const r=el('div',q.f===(T?.ben?.f||f)?'ben':''),c=el('em'),i=el('i');i.style.width=q.p/en*100+'%';c.append(i);r.append(el('b','',q.f),c,el('span','',T?sayi(q.p):'-'));t.append(r)}
  const a=el('div','la');if(!f){a.append(el('p','','Fakülteni seç, yarışların ona puan taşısın.'));const w=el('div','row');for(const q of FAKULTE){const b=el('button','',q);b.onclick=()=>sec(q);w.append(b)}a.append(w)}
  else{const g=e.g[gunNo()[1]];a.append(el('p','',`Bu hafta ${f} için ${topla(e)} puanın var, bugün ${g} / ${GUNLUK}.`),el('p','dim',T?.ben&&T.ben.f!==f?`Bu hafta puanların ${T.ben.f} için sayılıyor, değişiklik pazartesi geçer.`:yok?'Lig sunucusuna ulaşılamadı. Puanların bu tarayıcıda duruyor, sonra gönderilir.':`Birinciye ${PUAN[0]}, haftanın yarışında ${HAFTA_PUAN[0]} puan. Sıralama kişi başına.`));const b=el('button','','Fakülteyi değiştir');b.onclick=()=>{store.set('fakulte','');ciz()};a.append(b)}
  k.replaceChildren(bas,t,a)}
/** katalog açılınca */
export function ligKart(){if(STATIK){ui.q('#lig').hidden=true;return}ciz();esle()}
/** yarış p. bitti: puanı yaz ve yolla. Ekrana yazılacak cümle ya da boş */
export function ligPuan(p,haftaninki=false){if(STATIK||Q.has('auto'))return'';const[e,o]=isle(store.get('lig',null),p,haftaninki);store.set('lig',e);const f=fak();if(!f)return'';esle();return o?`${f} için ${o} puan`:haftaninki?'':'Bugünkü lig puanın doldu'}
