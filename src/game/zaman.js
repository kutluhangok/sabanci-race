// Zaman akışı: gezintide saat işler, gök saate göre değişir. Gök değişirken ekran kısa süre kararır
import {EVRE,ILK,evre,gercek,isik,kalan,mod24,ortak} from '../saat.js';
import {applySky} from './quality.js';
import {D,S,opt,post,w,ui,net} from './state.js';
import {PHONE} from '../device.js';
export const AKIS=[[0,'Sabit'],[1,'Oyun saati'],[2,'Gerçek saat']];
let s=ILK.day,fade=1,yon=0,hazir='';
/** gök menüden seçilince ya da oyun başlayınca: saat göğe uymuyorsa o göğün saatine alınır */
export function zamanSifirla(){if(EVRE[evre(s)][1]!==opt.sky)s=ILK[opt.sky]??ILK.day;hazir='';w.hava.isik=1}
export const zaman=()=>({s,fade});
/** ekrandaki saat; akış kapalıysa null */
export const saat=()=>opt.akis&&opt.mode==='free'?s:null;
async function gec(){D.don=true;const e=EVRE[evre(s)];try{opt.sky=e[1];await applySky();hazir='';ui.sync();ui.msg(e[3],'',2.2)}catch(x){console.warn('gök değişmedi',x);opt.sky=w.sky.name}finally{D.don=false;yon=1;D.last=performance.now();post.first=true;w.forest.last=null}}
export function zamanAdim(dt){if(yon){fade=Math.min(1,Math.max(0,fade+yon*dt*1.8));post.fin.uniforms.fade.value=fade;if(yon<0&&fade<=0){yon=0;gec();return}if(yon>0&&fade>=1)yon=0}
  if(!opt.akis||opt.mode!=='free'||S.state!=='race'){w.hava.isik=1;return}
  s=opt.akis===2?gercek():net.play?ortak(Date.now()):mod24(s+dt/60);const e=EVRE[evre(s)];
  // sıradaki göğün dosyası önceden iner, karanlıkta beklenmez. Telefonda tek gök bellekte durduğu için inmez
  if(!PHONE&&kalan(s)<1.5){const n=EVRE[(evre(s)+1)%EVRE.length][1];if(hazir!==n){hazir=n;w.sky.set(n,true).catch(()=>{})}}
  if(e[1]===opt.sky)w.hava.isik=isik(s);else if(!yon&&!S.map&&!S.tune&&!D.MG&&!D.S_ex)yon=-1}
/** denemek için saati ayarla */
export const zamanAtla=v=>{s=mod24(v??s+kalan(s))};
