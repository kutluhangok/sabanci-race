// Tavla, basketbol ve gym'in haritadaki yerleri (mekan.js çağırır)
export function salonlar({acts,oda,bos,h}){const F=oda('fass'),d=F.doors[0],p=d.e.at(d.t+.75,3.5);acts.add({x:p[0],y:p[1],h:F.y,r:1.3,t:'tavla oyna',ok:bos,fn:()=>h.oyun('tavla')});
  const S=oda('sport'),b=S.basket,q=b.f.at(b.cu,b.vc-6);acts.add({x:q[0],y:q[1],h:S.y,r:6,t:'basketbol oyna, teke tek maç',ok:bos,fn:()=>h.oyun('basket',b)});
  const g=S.gym,bant=[S.e.l/2-.35-2.3,27.1];for(const[ilk,u,v,r,t]of[['kosu',bant[0]-1.6,bant[1],1.5,'koşu bandına çık, antrenman yap'],['bench',28.4,29.7,1.6,'bench press yap'],['squat',24.2,29.8,1.7,'squat yap']]){const w=g.f.at(u,v);acts.add({x:w[0],y:w[1],h:S.y,r,t,ok:bos,fn:()=>h.oyun('gym',{...g,bant,ilk})})}}
