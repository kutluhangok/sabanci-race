// Görev defteri: telefondaki ve araç ekranındaki Görevler uygulaması. Takip edilen, bekleyen, mesajla gelen ve alınabilecek görevler, kısa işler, bitenler
import {arabada} from '../game/bakis.js';
import {KISI} from '../game/mesaj.js';
import {oyun} from '../game/minigames.js';
import {cepAc} from '../game/phone.js';
import {mapOpen} from '../game/roam.js';
import {DEV,S,store,ui,who} from '../game/state.js';
import {GUNLUK} from '../denge.js';
import {kalan} from '../hafta.js';
import {DERS,harf} from '../oyun/oyun.js';
import {tl} from '../para.js';
import {motor} from './calisan.js';
import {GRUP,gunlukMu} from './gunluk.js';
import {LISTE} from './liste.js';
import {GTUR} from './motor.js';
import {gorevIz,gorevKoy,gorevYazi} from './oyunda.js';

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},yaz=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const TUR=Object.keys(GTUR),turu=g=>g.tur||'yan',gorunur=g=>g&&!g.arka&&(!g.dene||DEV),sn=t=>Math.max(0,Math.ceil(t))+' sn';
const KISA=[['kurye','Üç paketi sırayla teslim et. Hızlı olana bahşiş var.'],['yetis','B2 Yurdu’ndaki alarmı kapat, üç derse yetiş.'],['drift','Arabanla Containerlar’a gel, 60 saniye kay.']];

/** büyük harita oyuncuyla hedefi birlikte gösterecek kadar uzaklaşır */
function sigdir(){const g=S.gps,p=who();if(!ui.mp||!g)return;const x=p.x,y=-p.z;ui.mv={x:(x+g.x)/2,y:(y+g.y)/2,k:Math.max(.2,Math.min(1.35,innerWidth*.36/(Math.abs(g.x-x)+1),innerHeight*.6/(Math.abs(g.y-y)+1)))};ui.drawMap()}
/** ic: uygulamanın içi; tik(f): yarım saniyede bir çağrılır; yenile(): sayfayı baştan kurar; git(yer adı): yol tarifi; mesafe(m): yazısı */
export function defter(ic,tik,{yenile,git,mesafe}){
  const once=gorevIz(),is=motor.is,L=oyun.karne.L,acik=motor.acik().filter(g=>g!==motor.gorev),yeni=(store.serbest?[]:LISTE).filter(g=>gorunur(g)&&!gunlukMu(g)&&motor.alinir(g.id)).sort((a,b)=>TUR.indexOf(turu(a))-TUR.indexOf(turu(b)));
  const dug=(t,f,c='',kap=false)=>{const b=el('button',c,t);b.disabled=kap;b.onclick=f;return b},baslik=t=>ic.append(el('h3','',t));
  /** D: düğmeler; dönen: sonradan değişen parçalar */
  const kart=(tur,ust,ad,yazi,D,c='')=>{const k=el('div','cl '+c),u=el('small','gt '+tur,ust),y=el('span','',yazi),r=el('div','row');if(ust)k.append(u);k.append(el('b','',ad),y);r.append(...D);k.append(r);ic.append(k);return{k,y,r}};
  const birak=id=>dug('Bırak',()=>{motor.birak(id);gorevKoy();yenile()});

  if(is){const{y}=kart('','',is.g.ad,'',[dug('Bırak',()=>{motor.isBirak('Görevi bıraktın');gorevKoy();yenile()})]);tik(()=>{if(motor.is===is)yaz(y,`${sn(is.t)} kaldı`+(is.h&&S.gps?`, ${S.gps.n}`:''))})}
  if(motor.adim){const g=motor.gorev,n=g.adim.indexOf(motor.adim),{k,y,r}=kart(turu(g),`Takipte · ${GTUR[turu(g)]}`,g.ad,'',[dug('Haritada gör',()=>{gorevKoy();cepAc(false);mapOpen(true);sigdir()},'go',!!is),birak(g.id)],'tkp'),m=el('i');
    if(g.adim.length>1){const a=el('div','adm');a.setAttribute('role','img');a.setAttribute('aria-label',`${n+1}. adım, toplam ${g.adim.length}`);g.adim.forEach((_,i)=>a.append(el('i',i<n?'ta':i===n?'su':'')));k.insertBefore(a,r)}k.insertBefore(m,r);
    tik(()=>{const q=gorevYazi();if(!q)return;yaz(y,q.yaz);yaz(m,motor.is?`${motor.is.g.ad} bitince sürer`:S.gps?.q?`${S.gps.n}, ${mesafe(S.gps.d||0)}`:'');m.hidden=!m.textContent})}
  if(acik.length){baslik('Bekleyen görevler');for(const g of acik){const a=g.adim.find(a=>a.id===motor.K.L[g.id].a);kart(turu(g),GTUR[turu(g)],g.ad,(a.tip==='tasi'?motor.K.L[g.id].f?a.ver:a.al:a).yaz,[dug('Takip et',()=>{motor.sec(g.id);gorevKoy();yenile()},'go'),birak(g.id)])}}
  const bu=motor.bugun();if(bu.L.length){const k=motor.gunK;baslik(`Bugün, ${kalan(bu)}`);
    for(const id of bu.L){const g=motor.T.get(id),t=GRUP[g.grup];if(k.b.includes(id)||motor.K.L[id]){const r=el('div','sr'),s=el('span','',g.ad),bit=k.b.includes(id);s.append(el('small','',t));r.append(s,el('i',bit?'art':'',bit?'Bitti':'Sürüyor'));ic.append(r)}
      else{const{k:c,r}=kart('gunluk',t,g.ad,g.tanit,[dug('Başla',()=>{if(!arabada())cepAc(false);motor.basla(id);gorevKoy();if(arabada())yenile()},'go',!!is)]);c.insertBefore(el('i','','Ödül '+tl(GUNLUK.para)),r)}}
    ic.append(el('p','gnl',k.h?`Üçünü de bitirdin, ${tl(GUNLUK.hepsi)} hesabında.`:`Üçü de bitince ${tl(GUNLUK.hepsi)} daha.`))}
  const arka=motor.arkada();if(arka.length){baslik('Mesajla gelenler');for(const g of arka){const v=motor.K.L[g.id].v||{},{k,r}=kart('',KISI[v.k]?.[0]||'',g.ad,g.adim[0].yaz,v.yer?[dug('Yol tarifi',()=>git(v.yer),'',!!is)]:[]);k.insertBefore(el('i','',[v.yer,v.on?'özçekim':'',g.odul?tl(g.odul.para):''].filter(Boolean).join(' · ')),r)}}
  if(yeni.length){baslik('Yeni görevler');for(const g of yeni){const{k,r}=kart(turu(g),GTUR[turu(g)],g.ad,g.tanit||'',[dug('Başla',()=>{if(!arabada())cepAc(false);motor.basla(g.id);gorevKoy();if(arabada())yenile()},'go',!!is)]);if(g.odul)k.insertBefore(el('i','','Ödül '+tl(g.odul.para)),r)}}
  if(ic.querySelector('.cl'))baslik('Her zaman açık');
  for(const[id,t]of KISA){const d=DERS.find(q=>q[0]===id),{k,r}=kart('','',d[2],t,[]);k.insertBefore(el('i','',L[id]?`En iyi notun ${harf(L[id].s)[1]}`:'Henüz denemedin'),r);if(id==='kurye')r.append(dug('Kabul et',()=>{cepAc(false);motor.isBasla('kurye')},'go',!!is));r.append(dug('Yol tarifi',()=>git(d[5]),'',!!is))}
  const biten=LISTE.filter(g=>gorunur(g)&&!gunlukMu(g)&&motor.K.B[g.id]&&!motor.K.L[g.id]);if(biten.length){baslik('Bitirdiklerin');for(const g of biten){const r=el('div','sr'),s=el('span','',g.ad),n=motor.K.B[g.id];s.append(el('small','',GTUR[turu(g)]));r.append(s,el('i','art',n>1?n+' kez':'Bitti'));ic.append(r)}}
  tik(()=>{if(gorevIz()!==once||motor.is!==is)yenile()})}
