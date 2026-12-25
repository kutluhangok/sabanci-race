// Gezinti trafiği: kampüs yollarında sağdan, sakin giden günlük araçlar
import {Driver,HUY} from '../car/ai.js';
import {SPECS} from '../car/physics.js';
import {clamp} from '../core.js';
import {PHONE} from '../device.js';
import {drop,entry,sync} from './cars.js';
import {route} from './route.js';
import {S,net,opt,store} from './state.js';
import {ARAC_RENK,npcGiydir,parcaVar} from '../world/parca.js';
export const TRAFIK=[[0,'Yok'],[1,'Normal'],[2,'Yoğun']];
const SAYI=PHONE?[0,2,4]:[0,5,9],YOL=[0,2,3,1,4,5],HARF='ABCDEFGHJKLMNPRSTUVYZ';
const plaka=i=>{const r=n=>Math.random()*n|0;return`${['34','34','06','41','16','35'][r(6)]} ${HARF[r(21)]}${HARF[r(21)]} ${100+r(900)}`};
export const trafikte=()=>S.cars.filter(e=>e.trf);
/** araç sayısını ayara uydur; oyun açıkken de çağrılabilir */
export function trafikKur(){const L=trafikte(),n=opt.mode==='free'&&!net.play&&S.state!=='menu'||S.kuruluyor&&opt.mode==='free'&&!net.play?SAYI[clamp(opt.trafik??1,0,2)]:0;
  while(L.length>n){const e=L.pop();S.cars.splice(S.cars.indexOf(e),1);drop(e)}
  const K=Object.keys(SPECS).filter(k=>SPECS[k].kind&&k!==opt.car);for(let i=L.length;i<n;i++){const r=route(YOL[i%YOL.length]),e=entry(K[(i*5+2)%K.length],0,plaka(i),'Trafik',false);e.trf=1;if(i%5<2&&parcaVar())npcGiydir(e.v,i%5?'kargo':'minibus',ARAC_RENK[i%ARAC_RENK.length]);e.p.T=r.T;e.p.hint=-1;
    let s=0;for(let k=0;k<12;k++){s=r.T.L*((i*.37+.18+k*.083)%1);const q=r.T.pos(s,1.4);if(S.cars.every(o=>Math.hypot(o.p.x-q.x,o.p.z-q.z)>45))break}const q=r.T.pos(s,1.4);e.p.place(q.x,q.z,Math.atan2(q.tz,q.tx));
    e.ai=new Driver(e.p,r.T,r.line,.62,i+20,HUY.sakin);const vm=10.5+i%4*1.2;e.ai.v=e.ai.v.map(v=>Math.min(v,vm));e.s=0;e.prog=0;e.times=[];S.cars.push(e);sync(e,0)}}
