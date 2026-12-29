// Oyundaki tek görev motoru ve dünyaya bakan gözleri. Ekranı, sesi ve transkripti bilmez: onları BAG'a oyunda.js ve minigames.js takar.
// Yalnız state ve places'ı içe aktarır; böylece her dosya çember kurmadan motoru alabilir.
import {footSpot} from '../game/places.js';
import {S,foot,nav,seen,store,w,who} from '../game/state.js';
import {bakiye} from '../para.js';
import {PLACES} from '../world/landmarks.js';
import {ISLER} from './isler.js';
import {LISTE} from './liste.js';
import {Gorevler} from './motor.js';

/** olay(ad, bilgi): ekrana haber; not(iş, puan): transkript; kredi(): bitirilen kredi; mesgul(): mini oyun açık mı */
export const BAG={olay(){},not:()=>({}),kredi:()=>0,mesgul:()=>false};
/** arka plan görevlerinin haberi başlatan dosyaya gider: {görev: {olay(bilgi)}} (mesaj.js) */
export const HABER={};
/** hedefin yeri bir kez bulunur. Kişi, yerin ortasına en yakın durulabilen noktada bekler; hedefte x ve y varsa orada. oda: iç mekânın kapısı */
const yerler=new WeakMap();
export function yer(h){let q=yerler.get(h);if(q!==undefined)return q;const P=h.yer&&PLACES.find(p=>p[0]===h.yer);q=null;
  if(h.oda){const R=w.rooms.rooms.find(r=>r.id===h.oda),d=(R?.kapi||R?.doors)?.[0],p=d?.e.at(d.t,0);if(p)q={x:p[0],y:p[1],r:0}}
  else{const x=h.x??P?.[1],y=h.y??P?.[2];if(x!==undefined)if(h.kim){const s=footSpot(x,y);if(s)q={x:s[0],y:-s[1],h:s[2],r:2.6}}else q={x,y,r:h.r||(P?Math.max(12,P[3]*.8):12),R:P?.[3]}}
  if(q)q.ad=h.ad||h.yer||h.kim||'Görev';yerler.set(h,q);return q}
const uzaklik=(p,q,yol)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);if(!yol)return d;const P=nav.path(p.x,p.y,q.x,q.y);let l=0;if(P)for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l||d*1.4};
const dunya={kisi(){const p=who();return{x:p.x,y:-p.z,yaya:foot.on&&!S.pas,hiz:p.speed}},uzaklik,oda:(x,y)=>w.rooms.at(x,y),araba:()=>S.me.p,ayak:()=>foot,kazlar:w.spots.animals,mesgul:()=>BAG.mesgul()};
export const motor=new Gorevler({liste:LISTE,isler:ISLER,store,yer,dunya,durum:()=>({para:bakiye(store),kredi:BAG.kredi(),yer:seen}),olay:(ad,b)=>BAG.olay(ad,b||{}),not:(id,p)=>BAG.not(id,p),gunluk:()=>store.modu==='hayat'||store.modu.startsWith('oda-')});
store.modda(()=>motor.oku());
