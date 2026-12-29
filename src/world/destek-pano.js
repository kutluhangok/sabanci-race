// "Oyunun ekibine destek ol" panoları: ana kapı, Üniversite Merkezi'nin önü, göl kıyısı. E ile PayPal sayfasını açar (src/destek.js).
// Bağlantı boşken hiç kurulmaz
import {DESTEK,destekAc} from '../destek.js';
const FL=4,KOYU=[.10,.12,.14,FL],AHSAP=[.36,.24,.15,FL];
/** [x, y (kuzey), yazının baktığı yön] */
export const PANO=[[-346.8,-224.2,2.62],[80.3,5,0],[-252.4,333,Math.PI]];
export function destekPano(S,{sign,acts,col,sf}){if(!DESTEK)return;
  for(const[x,y,a]of PANO){const f=S.fr(x,y,a,sf(x,y)),n=f.n(1,0);
    for(const s of[-1,1]){const p=f.at(0,s*.98),alt=sf(...p)-f.h;f.box(0,(2.2+alt)/2-.1,s*.98,.09,2.4-alt,.09,KOYU)}
    f.box(0,1.55,0,.07,1.08,1.88,KOYU);f.box(0,2.2,0,.34,.05,2.16,AHSAP);
    const q=f.at(.036,0);sign('',[q[0],f.h+1.55,q[1]],n,1.76,.96,{bg:'#f4efe4',fg:'#1b2226',em:.22,pad:.24,lines:[['Oyunun ekibine',1,'#4a5358'],['Destek ol',1.7,'#b3541e']]});
    const b=f.at(0,-1),c=f.at(0,1);col.seg(b[0],-b[1],c[0],-c[1]);const o=f.at(1.1,0);
    acts.add({x:o[0],y:o[1],r:1.9,t:'oyunun ekibine destek ol',fn:({ui,snd})=>{snd.cal('sec');if(!destekAc())ui.msg('Sayfa açılamadı','Ana menüdeki "Destek ol" düğmesini dene.',2.6)}})}}
