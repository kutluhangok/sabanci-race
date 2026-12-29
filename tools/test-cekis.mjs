// Önden çekiş: hangi araba nereden çeker ve virajda gazın etkisi (npm test çağırır)
const DEG=180/Math.PI,H=1/240,ONDEN=['p308','kalos','corsa','i20','jetta','byd','qashqai','b216','city'];
export function cekisTest(ok,{Car,SPECS,oyuncuCekisi}){
  console.log('Önden çekiş');
  const DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},K=Object.keys(SPECS);
  /** kmh hızla başlayan araca T saniye g(t) → [direksiyon, gaz, el freni]; oy: oyuncunun arabası */
  const sur=(k,kmh,g,T,oy=true)=>{const c=new Car(SPECS[k],DUZ);c.place(0,0,0);c.vx=kmh/3.6;c.gear=kmh>30?3:1;c.destek=true;if(oy)oyuncuCekisi(c);let b=0,sn=0,t100=0;for(let i=0;i<T*240;i++){const[s,gz,hb=0]=g(i*H);c.in.steer=s;c.in.thr=gz;c.in.hb=hb;c.step(H);const a=Math.abs(Math.atan2(c.vy,Math.abs(c.vx)+.5))*DEG;b=Math.max(b,a);if(a>15)sn+=H;if(!t100&&c.vx>27.78)t100=i*H}return{c,b,sn,t100,iz:[c.x,c.z,c.psi,c.vx].join()}};
  ok(K.filter(k=>SPECS[k].on).sort().join()===[...ONDEN].sort().join(),'önden çekişliler',ONDEN.length+' araba; öbürleri arkadan iter');
  const v=ONDEN.map(k=>sur(k,60,()=>[1,1],3).b);ok(Math.max(...v)<=6,'virajda tam gaz',`60 km/s'de en çok ${Math.max(...v).toFixed(0)}° kayar (6)`);
  // aynı tam gazda, arkadan iten hâline göre: arkası dışarı kaçmadığı için daha az döner ama hızını korur
  const L=ONDEN.map(k=>[true,false].map(oy=>sur(k,60,()=>[1,1],1.5,oy).c)),az=L.map(([o,a])=>1-o.psi/a.psi),hz=L.map(([o,a])=>(o.speed-a.speed)*3.6);
  ok(Math.min(...az)>.05&&Math.min(...hz)>1,'gazda geniş dönüş',`1,5 sn'de arkadan itişe göre %${(Math.min(...az)*100).toFixed(0)}-${(Math.max(...az)*100).toFixed(0)} az döner, ${Math.min(...hz).toFixed(0)}-${Math.max(...hz).toFixed(0)} km/s hızlı çıkar`);
  const f=ONDEN.map(k=>sur(k,0,()=>[0,1],20).t100-sur(k,0,()=>[0,1],20,false).t100);ok(f.every(q=>Math.abs(q)<.5),'kalkış',`0-100 farkı ${Math.min(...f).toFixed(2)} ile ${Math.max(...f).toFixed(2)} sn arası`);
  // el freniyle drift kararı bütün arabalarda sürer: gazda tutulur, spin atmaz
  const d=ONDEN.map(k=>sur(k,70,t=>[1,t<.5?0:1,t<.5],5));ok(d.every(q=>q.sn>2.5&&q.b<70),'el freniyle drift',`${Math.min(...d.map(q=>q.sn)).toFixed(1)}-${Math.max(...d.map(q=>q.sn)).toFixed(1)} sn sürer, en çok ${Math.max(...d.map(q=>q.b)).toFixed(0)}°`);
  const g=t=>[Math.sin(t*2),t<2?1:.4],ayni=K.every(k=>{const a=sur(k,60,g,4,false).iz,s=SPECS[k],on=s.on;delete s.on;const b=sur(k,60,g,4,false).iz;if(on)s.on=on;return a===b});ok(ayni,'rakipler','sürüşü değişmedi');
  ok(K.filter(k=>!SPECS[k].on).every(k=>sur(k,60,g,4).iz===sur(k,60,g,4,false).iz),'arkadan itişliler','sürüşü değişmedi');
  const ger=sur('i20',0,()=>[0,0],0).c;oyuncuCekisi(ger);for(let i=0;i<480;i++){ger.in.brk=1;ger.step(H)}ok(ger.vx<-3,'geri vites',`2 sn'de ${(-ger.vx*3.6).toFixed(0)} km/s`);
}
