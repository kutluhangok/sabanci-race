// Yüksek hızda savrulma: basılı tutunca dönüş dalgalanmaz, drift ve rakipler değişmez (npm test çağırır)
import {Direksiyon} from '../src/car/girdi.js';
const DEG=180/Math.PI,H=1/240;
export function savrulmaTest(ok,{Car,SPECS,oyuncuCekisi}){
  console.log('Yüksek hızda savrulma');
  const DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},K=Object.keys(SPECS);
  const arac=(k,kmh,denge=true)=>{const c=new Car(SPECS[k],DUZ);c.place(0,0,0);c.vx=kmh/3.6;c.gear=4;c.destek=true;c.denge=denge;oyuncuCekisi(c);return c};
  /** 140 km/s'de 4 sn tam kırma. oran: tepeden sonraki en düşük dönüş hızı / tepe; teker: ön tekerin en ters açısı; don: 6 sn'deki toplam dönüş (4. saniyede eski dalganın neresinde olduğuna bağlı) */
  const tut=(k,a,denge)=>{const v=140/3.6,c=arac(k,140,denge),d=new Direksiyon,gaz=()=>{c.in.thr=c.speed<v?.5:0};for(let i=0;i<240;i++){gaz();c.step(H)}
    let tepe=0,az=0,teker=1;const psi=c.psi;for(let t=0;t<6;t+=H){gaz();c.in.steer=d.adim(H,{[a]:1},c);c.step(H);if(t>=4)continue;if(c.r>tepe)tepe=az=c.r;else az=Math.min(az,c.r);if(t>.3)teker=Math.min(teker,c.steer)}return{oran:az/tepe,teker:teker*DEG,don:(c.psi-psi)*DEG}};
  for(const[ad,a]of[['klavye','tus'],['oyun kolu','kol'],['dokunmatik','dok']]){const R=K.map(k=>tut(k,a)),o=Math.min(...R.map(q=>q.oran)),t=Math.min(...R.map(q=>q.teker));
    ok(o>=.4&&t>0,`${ad}, tam kırma`,`dönüş tepe değerinin en az %${(o*100).toFixed(0)}'inde kalır (40), ön teker en az ${t.toFixed(1)}° içeride`)}
  // dalgalanma dönüşten çalarak bitmemeli
  const F=K.map(k=>tut(k,'tus').don/tut(k,'tus',false).don);ok(Math.min(...F)>.97,'toplam dönüş',`6 sn'de eskisinin %${(Math.min(...F)*100).toFixed(0)}-${(Math.max(...F)*100).toFixed(0)}'i`);
  // çarpınca savrulan araba, direksiyon bırakılmışken eskisi kadar çabuk toparlanır
  const vur=(k,denge)=>{const c=arac(k,110,denge);c.r=1.5;let b=0,son=0;for(let i=0;i<960;i++){c.in.thr=.5;c.step(H);const a=Math.abs(c.beta)*DEG;b=Math.max(b,a);if(a>3)son=i*H}return{b,son}};
  const V=K.map(k=>[vur(k,true),vur(k,false)]);ok(V.every(([y,e])=>y.b<=e.b&&y.son<=e.son+.05),'darbeden sonra',`en geç ${Math.max(...V.map(v=>v[0].son)).toFixed(1)} sn'de toparlar (önce ${Math.max(...V.map(v=>v[1].son)).toFixed(1)})`);
  const drift=(k,kmh,denge)=>{const c=arac(k,kmh,denge);let iz='';for(let i=0;i<1200;i++){const t=i*H;c.in.steer=1;c.in.hb=t<.5;c.in.thr=t<.5?0:1;c.step(H);if(i%60===0)iz+=[c.x,c.z,c.psi].join()+';'}return iz};
  ok(K.every(k=>[70,110].every(v=>drift(k,v,true)===drift(k,v,false))),'el freniyle drift','70 ve 110 km/s\'de birebir aynı');
  ok(new Car(SPECS.i20,DUZ).denge===false,'rakipler ve trafik','kapalı başlar, yalnız oyuncuda açılır');
}
