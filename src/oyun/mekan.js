// Mini oyunların haritadaki yerleri: her biri E ile açılır
import {A} from '../world/people.js';
/** h: {oyun(ad,veri), gorev(ad), mesgul()} */
export function mekanlar(w,M,h){const acts=w.spots.acts,bos=()=>!h.mesgul(),oda=id=>w.rooms.rooms.find(r=>r.id===id),gor=(x,y)=>w.ground.surface(x,-y,0,{}).y,ic=(R,u,v)=>R.doors[0].e.at(R.doors[0].t+u,v);
  for(const g of M.goals||[]){const d=g.hw>3?10:6.5,x=g.c[0]-Math.cos(g.a)*d,y=g.c[1]-Math.sin(g.a)*d;acts.add({x,y,r:4.5,t:'penaltı at',ok:bos,fn:()=>h.oyun('penalti',{...g,h:gor(x,y)})})}
  const ek=(id,u,v,r,t,fn,o={})=>{const R=oda(id),p=ic(R,u,v);acts.add({x:p[0],y:p[1],...(v>0?{h:R.y}:{}),r,t,ok:bos,fn,...o})};
  ek('ic',3.1,5.4,2,'ders kaydına gir',()=>h.oyun('kayit'));
  ek('sbux',-5.6,2.3,1.5,'tezgâha geç, vardiyaya başla',()=>h.oyun('kahve'));
  ek('dine',0,5,1.8,'tepsiyi al, masaya yürü',()=>h.oyun('tepsi'));
  ek('sgm',0,-12,3.4,'dans kapışmasına katıl',()=>h.oyun('dans','hiphop'));
  ek('b2',0,2.4,1.7,'alarmı kapat, derse koş',()=>h.gorev('yetis'));
  ek('kopuklu',0,2.4,1.7,'paketleri al, kuryeliğe çık',()=>h.gorev('kurye'));
  acts.add({x:-246.7,y:321.5,h:w.ground.lakes.find(l=>l.big).y+.55,r:3,t:'oltayı al, balık tut',ok:bos,fn:()=>h.oyun('balik')});
  const K=[-94,-343];acts.add({x:K[0],y:K[1],r:17,car:1,t:'drift gösterisine başla',ok:()=>bos()&&h.hiz()<3,fn:()=>h.gorev('drift')})}
