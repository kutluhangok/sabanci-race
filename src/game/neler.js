// Neler var uygulaması: yapılabilecekler dört grupta, dokununca yol tarifi. Gruplar ve öneri src/neler.js
import {neler,oneri} from '../neler.js';
import {DERS,harf} from '../oyun/oyun.js';
import {motor} from '../gorev/calisan.js';
import {BOLGE,KAMERA,okSay} from '../stil/stil-yer.js';
import {PLACES} from '../world/landmarks.js';
import {durakAd,turDurum,turGit} from './kesif.js';
import {oyun} from './minigames.js';
import {gpsTo} from './roam.js';
import {stilKayit} from './stil.js';
import {S,opt,seen,w,who} from './state.js';
export function nelerVar(ic,{el,dug,git,mesafe,kapat,ac}){const p=who(),R=stilKayit().b,is=!!motor.is,
    stil=opt.stil?[...BOLGE.map(b=>[b,...(b.c||b.p[0]),'drift']),...KAMERA.map(k=>[k,k.x,k.y,'hız'])].map(([b,x,y,tur])=>({id:b.id,ad:b.ad,x,y,tur,ok:R[b.id]?okSay(b.s,R[b.id]):null})):[],
    G=neler({ders:DERS,yerler:PLACES,stil,karne:oyun.karne.L,harf:s=>harf(s)[1],gorulen:seen,uzak:(x,y)=>Math.hypot(x-p.x,y+p.z),konum:Object.fromEntries(w.oyunlar.map(o=>[o.id,[o.x,o.y]]))}),
    satir=(q,o)=>{const f=q.uyg?()=>ac(q.uyg):q.x!==undefined?()=>{if(q.yer)git(q.yer);else{gpsTo(null,q.x,q.y);if(S.gps)S.gps.n=q.ad;kapat()}}:null,r=f?dug('',f,'sr',is&&!q.uyg):el('div','sr'),s=el('span','',q.ad);s.append(el('small','',[q.alt,q.d!==undefined?mesafe(q.d):''].filter(Boolean).join(', ')));r.append(s,el('i',q.durum==='yeni'?'art':'',o?'Yol tarifi':q.durum));ic.append(r)};
  const t=turDurum();if(t){ic.append(el('h3','',`Kampüs turu: ${t.n}/${t.top}`),el('p','al',t.n===t.top?`${t.unvan}. Bütün durakları bitirdin.`:`${t.unvan}. Sonraki unvana ${t.ht-t.hn} durak kaldı.`));
    if(t.acik){const f=()=>{turGit(t.acik);kapat()},r=dug('',f,'sr',is),s=el('span','',durakAd(t.acik));s.append(el('small','',t.acik.davet));r.append(s,el('i','','Yol tarifi'));ic.append(r)}else if(t.n<t.top)ic.append(el('p','al','Sıradaki durak birazdan mesajla gelir.'))}
  ic.append(el('h3','','Önerilenler'));for(const q of oneri(G))satir(q,1);
  for(const g of G){ic.append(el('h3','',g.ad),el('p','al',g.yazi));for(const q of g.L)satir(q)}
  if(is)ic.append(el('p','al',`${motor.is.g.ad} sürerken yol tarifi değişmez.`))}
