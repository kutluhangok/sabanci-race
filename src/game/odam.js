// Odam uygulaması: yurt odasına eşya alma, kaldırma. Odadayken E de burayı açar. Kural ve kayıt src/odam.js, çizim src/world/ic/oda-esya.js
import {ESYA,esyaAl,esyaFiyat,esyaKoy,esyaVar,odadaki} from '../odam.js';
import {bakiye,tl} from '../para.js';
import {snd,store,w} from './state.js';
const R=w.rooms.rooms.find(r=>r.id==='b2'),tazele=()=>{R.esya(odadaki(store));w.crowd.dirty=true};
tazele();store.modda(tazele);
/** telefonu açan işlev verilir: phone.js bu dosyayı içe aktarır, çember olmasın */
export const odamKur=ac=>w.spots.acts.add({x:R.odam[0],y:R.odam[1],h:R.y,r:1.5,t:'odanı döşe',fn:ac});
export function odam(ic,{el,dug,yenile,git}){const B=bakiye(store),ucretsiz=!esyaFiyat(store,ESYA[0][0]),H=odadaki(store);
  const u=el('div','sr');u.append(el('span','',ucretsiz?'Burada eşyalar ücretsiz':'Bakiyen'),el('i','',ucretsiz?'':tl(B)));ic.append(u,dug('Odana git',()=>git('B2 Yurdu')),el('p','al','Odan B2 Yurdu’nun giriş katında, 004 numara.'));
  for(const[k,ad,yazi]of ESYA){const f=esyaFiyat(store,k),v=esyaVar(store,k),c=el('div','cl'),r=el('div','row');c.append(el('b','',ad),el('span','',yazi));
    if(v){const d=H.has(k);r.append(dug(d?'Kaldır':'Odana koy',()=>{esyaKoy(store,k,!d);tazele();snd.cal('sec');yenile()},d?'':'go'))}
    else{if(f)c.append(el('i','',B<f?`${tl(f)}, ${tl(f-B)} eksik`:tl(f)));r.append(dug(f?'Satın al':'Al',()=>{if(!esyaAl(store,k))return;tazele();snd.cal(f?'para':'onay');yenile()},'go',B<f))}
    c.append(r);ic.append(c)}}
