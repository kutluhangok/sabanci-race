// Zaman akışı: gezintide gündüz, akşam, gece ve sabah birbirini izler. Gök değişirken ekran kısa süre kararır
import {applySky,refresh} from './quality.js';
import {D,S,opt,post,w,ui,net} from './state.js';
import {PHONE} from '../device.js';
/** gök, süre (sn), başındaki ve sonundaki ışık, değişince yazan */
export const EVRE=[['day',240,1,.72,'Güneş yükseldi'],['sunset',130,.95,.5,'Akşam oluyor'],['night',200,.72,.85,'Gece oldu'],['sunset',110,.5,1,'Gün doğuyor']];
const RAMPA=40;
let i=0,t=0,fade=1,yon=0,hazir=0;
/** gök menüden seçilince ya da oyun başlayınca evre baştan başlar */
export function zamanSifirla(){i=Math.max(0,EVRE.findIndex(e=>e[0]===opt.sky));t=0;hazir=0;w.hava.isik=1}
export const zaman=()=>({i,t,fade});
async function gec(){D.don=true;const n=(i+1)%EVRE.length;try{opt.sky=EVRE[n][0];await applySky();i=n;t=0;hazir=0;ui.sync();ui.msg(EVRE[n][4],'',2.2)}catch(e){console.warn('gök değişmedi',e);opt.sky=w.sky.name;t=0}finally{D.don=false;yon=1;D.last=performance.now();post.first=true;w.forest.last=null}}
export function zamanAdim(dt){if(yon){fade=Math.min(1,Math.max(0,fade+yon*dt*1.8));post.fin.uniforms.fade.value=fade;if(yon<0&&fade<=0){yon=0;gec();return}if(yon>0&&fade>=1)yon=0}
  const ak=opt.akis&&opt.mode==='free'&&S.state==='race';if(!ak){if(!opt.akis)w.hava.isik=1;return}if(yon)return;t+=dt;const e=EVRE[i];
  // sıradaki göğün dosyası önceden iner, karanlıkta beklenmez. Telefonda tek gök bellekte durduğu için inmez
  if(!hazir&&t>20&&!PHONE){hazir=1;const s=EVRE[(i+1)%EVRE.length][0];w.sky.set(s,true).catch(()=>{})}
  const a=Math.min(1,t/RAMPA),b=Math.min(1,Math.max(0,(t-e[1]+RAMPA)/RAMPA));w.hava.isik=1+(e[2]-1)*(1-a)+(e[3]-1)*b;
  if(t>=e[1]&&!S.map&&!S.tune&&!D.MG&&!D.S_ex)yon=-1}
/** denemek için: evreyi bitir */
export const zamanAtla=()=>{t=EVRE[i][1]};
