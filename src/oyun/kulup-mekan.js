// Kulüp köşelerinin ve yeni salonların E ile açılan yerleri
import {IP,SUMODA,SUGASTRO} from '../world/kulupler.js';
/** h: {oyun(ad,veri), mesgul(), kombin(metin)} */
export function kulupMekan(w,h){const ok=()=>!h.mesgul(),ek=(mg,o)=>{const a=w.spots.acts.add({ok,mg,...o});w.oyunlar.push({id:mg,x:a.x,y:a.y});return a};
  const ip=uc=>{const p=IP.at(uc?IP.L-.7:.7,.9);return{x:p[0],y:p[1],r:2.1,t:'ipte yürü',ok:()=>ok()&&!IP.oyuncu,mg:'ip',fn:()=>h.oyun('ip',{uc})}};ek('ip',ip(0));w.spots.acts.add(ip(1));
  ek('drip',{x:SUMODA.x,y:SUMODA.y,r:2.4,t:'drip check, kombinini göster',fn:()=>h.oyun('drip',{sakla:h.kombin})});
  ek('manti',{x:SUGASTRO.x,y:SUGASTRO.y,h:SUGASTRO.h,r:1.7,t:'tezgâha geç, mantı kapat',fn:()=>h.oyun('manti')});
  const m=w.rooms.rooms.find(r=>r.id==='sport')?.bilardo;if(m)ek('bilardo',{...m.act,r:1.5,t:'bilardo oyna',fn:()=>h.oyun('bilardo',{masa:m})})}
