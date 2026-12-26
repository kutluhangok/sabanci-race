// Kulüp köşelerinin ve yeni salonların E ile açılan yerleri
import {SUMODA,SUGASTRO} from '../world/kulupler.js';
/** h: {oyun(ad,veri), mesgul(), kombin(metin)} */
export function kulupMekan(w,h){const ok=()=>!h.mesgul(),ek=(mg,o)=>{const a=w.spots.acts.add({ok,mg,...o});w.oyunlar.push({id:mg,x:a.x,y:a.y});return a};
  ek('drip',{x:SUMODA.x,y:SUMODA.y,r:2.4,t:'drip check, kombinini göster',fn:()=>h.oyun('drip',{sakla:h.kombin})});
  ek('manti',{x:SUGASTRO.x,y:SUGASTRO.y,h:SUGASTRO.h,r:1.7,t:'tezgâha geç, mantı kapat',fn:()=>h.oyun('manti')});
  const m=w.rooms.rooms.find(r=>r.id==='sport')?.bilardo;if(m)ek('bilardo',{...m.act,r:1.5,t:'bilardo oyna',fn:()=>h.oyun('bilardo',{masa:m})})}
