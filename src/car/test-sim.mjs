// Fizik ve yapay zekâ için görüntüsüz test: node src/car/test-sim.mjs [rota no | fizik] [islak]
import fs from 'fs';
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const {Track}=await import('../world/track.js'),{Ground}=await import('../world/ground.js'),{Car,SPECS,HAVA,carVsCar}=await import('./physics.js'),{racingLine,Driver,HUY}=await import('./ai.js');
const m=JSON.parse(fs.readFileSync('public/campus.json')),b=fs.readFileSync('public/map.bin'),G=new Ground(m,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),null),arg=process.argv[2]??'fizik';
if(process.argv[3]==='islak')HAVA.mu=.8; // hava.js TUTUS
if(arg==='fizik'){const c=new Car(SPECS.sahmeran,{surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}});c.place(0,0,0);c.in.thr=1;let t=0,t100=0;while(t<30&&!(c.vx>200/3.6)){c.step(1/240);t+=1/240;if(!t100&&c.vx>100/3.6)t100=t}console.log('0-100:',t100.toFixed(2),'s, 0-200:',t.toFixed(2),'s');c.vx=100/3.6;c.in.thr=0;c.in.brk=1;const x0=c.x;while(c.vx>.5)c.step(1/240);console.log('100-0 fren:',(c.x-x0).toFixed(1),'m');
 c.place(0,0,0);c.vx=20;c.in.brk=0;let mx=0;for(let i=0;i<240*6;i++){c.in.thr=c.vx<20?.6:0;c.in.steer=1;c.step(1/240);if(i>480)mx=Math.max(mx,Math.abs(c.ay))}console.log('yanal ivme:',(mx/9.81).toFixed(2),'g');process.exit()}
const T=new Track(m.routes[+arg]),L=racingLine(T);L.soft=soft(T,G);
export function soft(T,G){const s=new Float32Array(T.n);for(let i=0;i<T.n;i++)s[i]=G.surface(T.x[i],T.z[i],0,{}).m===3?.78:1;return s}
const run=(n,sec)=>{const cs=[],ds=[],K=Object.keys(SPECS);let hits=0,res=0,off=0,air=0;for(let i=0;i<n;i++){const c=new Car(SPECS[K[i%3]],G),p=T.pos(-6-i*8,i%2?1.7:-1.7);c.T=T;c.hint=-1;c.place(p.x,p.z,Math.atan2(p.tz,p.tx));c.p=-6-i*8;c.ps=c.t.s;c.laps=[];c.vm=0;cs.push(c);const d=new Driver(c,T,L,(n>1?.965:1)-.02*i,i+1,Object.values(HUY)[i%3]),r=d.reset.bind(d);d.reset=q=>{res++;r(q)};ds.push(d)}
  for(let k=0;k<240*sec;k++){ds.forEach(d=>d.update(1/240,cs,true));for(const c of cs){c.step(1/240);let e=c.t.s-c.ps;if(e>T.L/2)e-=T.L;if(e<-T.L/2)e+=T.L;c.p+=e;c.ps=c.t.s;c.vm=Math.max(c.vm,c.speed);if(c.surf.filter(q=>q===2).length>2)off++;if(c.air)air++;if(c.p>=T.L*(c.laps.length+1))c.laps.push(k/240)}for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(carVsCar(cs[a],cs[b])>1)hits++}
  return`${n} araç ${sec} sn: ilk tur ${cs.map(c=>c.laps[0]?.toFixed(1)??'—').join(' ')} | ilerleme ${cs.map(c=>(c.p/T.L).toFixed(2)).join(' ')} | temas ${hits} sıfırlama ${res} | çimde %${(100*off/(240*sec*n)).toFixed(1)} havada %${(100*air/(240*sec*n)).toFixed(1)} | en yüksek ${(Math.max(...cs.map(c=>c.vm))*3.6).toFixed(0)} km/s`};
console.log(T.name.padEnd(16),Math.round(T.L)+' m',run(4,Math.max(130,T.L/14)));
