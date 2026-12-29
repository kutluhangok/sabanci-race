// Mini oyunların haritadaki yerleri: her biri E ile açılır
import {A} from '../world/people.js';import {AMP} from '../world/ground.js';import {salonlar} from './salon-mekan.js';
/** h: {oyun(ad,veri), gorev(ad), mesgul()} */
export function mekanlar(w,M,h){const acts=w.spots.acts,bos=()=>!h.mesgul(),oda=id=>w.rooms.rooms.find(r=>r.id===id),gor=(x,y)=>w.ground.surface(x,-y,0,{}).y,ic=(R,u,v)=>R.doors[0].e.at(R.doors[0].t+u,v);
  w.kale=i=>{const g=M.goals[i];return g&&{...g,gi:i,h:gor(g.c[0]-Math.cos(g.a)*3,g.c[1]-Math.sin(g.a)*3)}};for(const[gi,g]of(M.goals||[]).entries()){const d=g.hw>3?10:6.5,x=g.c[0]-Math.cos(g.a)*d,y=g.c[1]-Math.sin(g.a)*d;acts.add({x,y,r:4.5,t:'penaltı at',ok:bos,fn:()=>h.oyun('penalti',{...g,gi,h:gor(x,y)})})}
  const ek=(id,u,v,r,t,fn,o={})=>{const R=oda(id),p=ic(R,u,v);acts.add({x:p[0],y:p[1],...(v>0?{h:R.y}:{}),r,t,ok:bos,fn,...o})};
  const nok=(id,k,r,t,fn)=>{const R=oda(id),p=R[k];acts.add({x:p[0],y:p[1],h:p[2]??R.y,r,t,ok:bos,fn})};
  nok('ic','kayit',2.4,'SuCourse\'u aç, ders kaydına gir',()=>h.oyun('kayit'));
  ek('ic',-1.5,14,2.2,'final haftası, yer kap',()=>h.oyun('yer'));nok('ic','yer',1.9,'final haftası, yer kap',()=>h.oyun('yer')); // galeriden ve salondan
  acts.add({x:AMP.x,y:AMP.y,r:9,t:'mezuniyet törenine katıl',ok:()=>bos()&&h.mezun(),fn:()=>h.oyun('toren')});
  ek('kev',0,2.2,1.6,'grup projesine otur',()=>h.oyun('proje'));
  ek('sbux',-5.6,2.3,1.5,'tezgâha geç, vardiyaya başla',()=>h.oyun('kahve'));
  {const R=oda('dine');for(const p of R.tepsi)acts.add({x:p[0],y:p[1],h:R.y,r:2.2,t:'tepsiyi al, masaya yürü',ok:bos,fn:()=>h.oyun('tepsi')})}
  {const R=oda('stud'),s=R.sahne;acts.add({x:s.p[0],y:s.p[1],h:R.y,r:3.4,t:'aynanın karşısına geç, dans et',ok:bos,fn:({foot})=>{Object.assign(foot,{x:s.p[0],z:-s.p[1],y:R.y,vx:0,vz:0,yaw:s.yaw,a:s.yaw,pitch:.10,cy:undefined});foot.put();h.iz('iz_ayna');h.oyun('dans','studyo')}});
    // oyuncunun aynadaki eşi
    const C=w.crowd,q=C.avatar({});w.ayna=foot=>{const p=foot.p,ic=foot.on&&w.rooms.at(p.x,-p.z)===R&&!p.hide;if(!ic){if(!q.hide){q.hide=true;C.dirty=true}return}const A0=R.ayna,d=(p.x-A0.a[0])*A0.n[0]+(-p.z-A0.a[1])*A0.n[1];q.x=q.hx=p.x-2*d*A0.n[0];q.z=q.hz=p.z+2*d*A0.n[1];q.y=p.y;const na=Math.atan2(A0.n[1],A0.n[0]);q.a=q.ca=2*na+Math.PI-p.a;q.an=p.an;q.kop=p;q.f=p.f;q.c=p.c;q.sc=p.sc;q.w=p.w;q.bd=p.bd;q.look=p.look;q.ph=1+p.ph%1;q.ind=true;q.hide=false;C.dirty=true}}
  ek('sgm',0,-12,3.4,'dans kapışmasına katıl',()=>h.oyun('dans','hiphop'));
  nok('b2','alarm',1.1,'alarmı kapat, derse koş',()=>h.gorev('yetis'));
  nok('b2','kutu',.95,'yatağın altındaki kutuya bak',()=>h.oyun('kutu'));
  nok('b2','ps',1.2,'PlayStation oyna',()=>{h.iz('iz_ps');h.oyun('kafa')});
  ek('kopuklu',0,2.4,1.7,'paketleri al, kuryeliğe çık',()=>h.gorev('kurye'));
  acts.add({x:-246.7,y:321.5,h:w.ground.lakes.find(l=>l.big).y+.55,r:3,t:'oltayı al, balık tut',ok:bos,fn:()=>h.oyun('balik')});
  const K=[-488,337];acts.add({x:K[0],y:K[1],r:15,car:1,t:'drift gösterisine başla',ok:()=>bos()&&h.hiz()<3,fn:()=>h.gorev('drift')})
  salonlar({acts,oda,bos,h});
  // haritada görünecek oyunlar: her oyunun yeri bir kez (iki ayrı saha gibi uzak olanlar iki kez); yurttaki PlayStation sır
  const T=[['penaltı at','penalti'],['SuCourse','kayit'],['tepsiyi al','tepsi'],['final haftası','yer'],['grup projesine','proje'],['tezgâha geç','kahve'],['dans kapış','dans'],['aynanın','dans'],['alarmı kapat','yetis'],['paketleri al','kurye'],['oltayı al','balik'],['drift göst','drift'],['otur ve sınava','sinav'],['PlayStation','kafa'],['tavla oyna','tavla'],['basketbol oyna','basket'],['bench press','gym'],['squat yap','gym'],['koşu bandına','gym'],['panele katıl','panel']],L=w.oyunlar=[{id:'kaz',x:-262,y:214}],ps=oda('b2').ps;
  for(const a of acts.L){if(typeof a.t!=='string')continue;const q=T.find(([t])=>a.t.startsWith(t));if(!q||Math.hypot(a.x-ps[0],a.y-ps[1])<1)continue;a.mg=q[1];if(!L.some(o=>o.id===q[1]&&Math.hypot(o.x-a.x,o.y-a.y)<60))L.push({id:q[1],x:a.x,y:a.y})}}
