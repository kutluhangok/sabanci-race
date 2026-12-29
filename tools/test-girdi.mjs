// Direksiyon girdisi: klavye, oyun kolu ve dokunmatiğin gerçek araçtaki etkisi (npm test çağırır)
import {Direksiyon} from '../src/car/girdi.js';
const DEG=180/Math.PI;
export function girdiTest(ok,{Car,SPECS}){
  console.log('Direksiyon girdisi');
  const DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},H=1/240;
  /** kmh hızda düz giden araca T saniye girdi ver; g(t) → {tus,kol,dok} */
  const sur=(k,kmh,g,T,H2=H)=>{const c=new Car(SPECS[k],DUZ),d=new Direksiyon,v=kmh/3.6,R=[];c.place(0,0,0);c.vx=v;c.destek=true;c.gear=4;
    for(let i=0;i<240;i++){c.in.thr=c.speed<v?.5:0;c.step(H)}const psi=c.psi;let n=0;
    for(let t=0;t<T;t+=H){c.in.thr=c.speed<v?.5:0;if(n--<=0){c.in.steer=d.adim(H2,g(t),c);n=Math.round(H2/H)-1}c.step(H);R.push({t,s:c.in.steer,r:c.r})}
    return{don:(c.psi-psi)*DEG,R,c}};
  const bas=s=>t=>({tus:t<s?1:0}),tut=()=>({tus:1}),ilk=(R,f)=>R.find(f)?.t??9;
  const K=Object.keys(SPECS),dok=K.map(k=>sur(k,90,bas(.15),2).don),az=Math.min(...dok),cok=Math.max(...dok);
  ok(az>1&&cok<=4,'klavyede kısa dokunuş',`90 km/s'de yönü ${az.toFixed(1)}-${cok.toFixed(1)}° değiştirir (1-4)`);
  // ilk tepki gecikirse tuşla çizgi tutmak zorlaşır, tur uzar (docs/raporlar/151-dengeli-surus.md)
  const sure=(v,n)=>ilk(sur('sahmeran',v,tut,1.5).R,q=>q.s>n);
  ok(sure(90,.38)<=.07&&sure(140,.38)<=.07,'ilk tepki',`90 ve 140 km/s'de kırmanın %40'ı ${sure(90,.38).toFixed(2)} ve ${sure(140,.38).toFixed(2)} sn`);
  ok(sure(15,.98)<=.16&&sure(90,.98)<=.7&&sure(140,.98)<=.7,'basılı tutunca tam kırma',`15, 90, 140 km/s: ${[15,90,140].map(v=>sure(v,.98).toFixed(2)).join(', ')} sn`);
  const b=sur('sahmeran',90,bas(1),2).R,birak=ilk(b,q=>q.t>1&&Math.abs(q.s)<.02)-1;ok(birak<=.08,'tuşu bırakınca toplar',birak.toFixed(2)+' sn');
  const z=sur('sahmeran',90,t=>({tus:t<1?1:-1}),2).R,ters=ilk(z,q=>q.t>1&&q.s<0)-1;ok(ters<=.08,'ters tuş',`${ters.toFixed(2)} sn'de öbür yana geçer`);
  // araba kayarken karşı direksiyon beklemez
  const kay=v=>{const d=new Direksiyon;let t=0;while(d.adim(H,{tus:1},{speed:25,beta:v})<.98&&t<2)t+=H;return t};ok(kay(.35)<=.16&&kay(-.35)>.25,'kayarken karşı direksiyon',`${kay(.35).toFixed(2)} sn, savrulmayı artıran yönde ${kay(-.35).toFixed(2)} sn`);
  // analog girdi: verilen değer korunur, yalnız ani hareket yumuşar
  for(const[ad,a]of[['oyun kolu','kol'],['dokunmatik','dok']]){const f=v=>sur('sahmeran',v,()=>({[a]:.4}),1).R,y=f(90).at(-1).s,t=ilk(sur('sahmeran',90,()=>({[a]:1}),1).R,q=>q.s>.98);ok(Math.abs(y-.4)<.01&&t>.05&&t<=.25,ad,`yarım çubuk aynı kalır, tam kırma ${t.toFixed(2)} sn`)}
  const hz=sur('sahmeran',90,bas(.2),2).don,h60=sur('sahmeran',90,bas(.2),2,1/60).don;ok(Math.abs(hz-h60)<.6,'kare hızından bağımsız',`240 ve 60 Hz: ${hz.toFixed(1)}°, ${h60.toFixed(1)}°`);
  {const d=new Direksiyon;for(let i=0;i<240;i++)d.adim(H,{tus:1},{speed:25,beta:0});d.sifirla();ok(d.adim(H,{},{speed:25,beta:0})===0,'sıfırlama','duraklatma ve haritadan sonra eski direksiyon kalmaz')}
  // klavyeyle el freni drifti çalışmaya devam eder
  {const c=new Car(SPECS.sahmeran,DUZ),d=new Direksiyon;c.place(0,0,0);c.vx=70/3.6;c.destek=true;let sn=0,mx=0;for(let i=0;i<1200;i++){const t=i*H;c.in.hb=t<.5;c.in.thr=t<.5?0:1;c.in.steer=d.adim(H,{tus:1},c);c.step(H);const a=Math.abs(Math.atan2(c.vy,c.vx))*DEG;mx=Math.max(mx,a);if(a>15)sn+=H}ok(sn>3.5&&mx<60,'klavyeyle drift',`${sn.toFixed(1)} sn sürer, en çok ${mx.toFixed(0)}°`)}
}
