// Korna: oyuncunun, trafiğin ve arkadaşların. Araçta p.kor: kaç saniyedir basılı (0 susuyor); yayalar, kazlar ve trafik buna bakar
import {tc} from './input.js';
import {kolBul} from './kol.js';
import {trafikte} from './trafik.js';
import {D,S,cam,foot,keys,ski,snd,w} from './state.js';
/** araca göre iki ses (Hz): spor, küçük, büyük */
const TIZ={sahmeran:[392,494],poyraz:[349,440],karaca:[440,554],kalos:[494,587],i20:[466,587],corsa:[466,554],byd:[311,392],qashqai:[330,415],vitara:[294,370]};
export const ses=k=>TIZ[k]||[370,466];
let once=false,cevap=null;
export function kornaAdim(dt){const p=S.me?.p;if(!p)return;const sur=S.state!=='menu'&&!foot.on&&!S.pas&&!ski.on&&!D.paused&&!S.pz&&!S.map&&!S.tune&&!S.wash&&!S.results;
  const b=sur&&!!(keys.kor||tc?.kor||kolBul()?.buttons[10]?.pressed);p.kor=b?(p.kor||0)+dt:0;
  if(b&&!once)w.crowd.tepki(2,p.x,p.z,15,p.y);
  // trafikten biri arada karşılık verir
  if(b&&!once&&!cevap&&Math.random()<.35){let y=null,m=38;for(const e of trafikte()){const d=Math.hypot(e.p.x-p.x,e.p.z-p.z);if(d<m){m=d;y=e}}if(y)cevap={e:y,t:-.55}}once=b;
  if(cevap){cevap.t+=dt;if(cevap.t>.32||!S.cars.includes(cevap.e))cevap=null}
  for(const e of S.cars){const c=e.p,cal=c.kor>0||cevap?.e===e&&cevap.t>0,d=e.hero?0:Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(cal&&d<170)snd.korna(e,ses(e.key),e.hero?null:c,cam);else snd.korna(e,null)}
  snd.kornaTemizle(S.cars)}
