// Saklı kaynakların E ile açılan yerleri
import {A} from '../world/people.js';
/** h: {oyun(ad,veri), mesgul(), snd} */
export function kaynaklar(w,h){const acts=w.spots.acts,Y=w.kaynak,ok=()=>!h.mesgul(),ac=(id,son)=>h.oyun('kaynak',{id,son});
  for(const[id,t]of[['odak','laptopa bak'],['wiki','laptopa bak'],['psikoz','sehpadaki dergiyi oku'],['neuro','posteri oku'],['bolluk','sehpadaki dergiyi oku'],['rastgele','yarım çekilmiş kitaba bak']]){const{x,y,h:q,r}=Y[id];acts.add({x,y,h:q,r,t,ok,fn:()=>ac(id)})}
  for(const[id,t]of[['cin','boş yere otur, dersi dinle'],['bilinc','açık kalmış bilgisayara bak']]){const{x,y,h:q,r,otur:o}=Y[id];acts.add({x,y,h:q,r,t,ok,fn:({foot})=>{foot.x=o.x;foot.z=-o.y;foot.yaw=-o.a;foot.pitch=0;foot.play(A.SIT,3600,-o.a);foot.y=q;foot.put();ac(id)}})}
  // teleskop: önce video, kapanınca eskisi gibi manzaradan bir söz
  const T=acts.L.find(a=>a.t==='teleskoba bak'),laf=T.fn;T.ok=ok;T.fn=c=>ac('robot',()=>laf(c))}
