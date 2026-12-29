// Tepsi taşıma: geç gören, eli yavaş sanal oyuncular tepsiyi taşır; zorluk ayarı bu sayılara göre yapıldı
import {Denge,KAP,SURE,YOL} from '../src/oyun/tepsi-kural.js';
const rast=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/** gec: gördüğünü kaç sn sonra uygular, el: elini saniyede en çok kaç kez değiştirir, hizli: fırsat bulunca hızlanır */
export function oyna(tohum,{gec,el,hizli}){const r=rast(tohum),g=new Denge(r),H=[],dt=1/120,n=Math.round(gec*120);let b=0,e=0,u=false,kay=0;
  while(!g.bit){H.push([g.a,g.w]);const[a,w]=H[Math.max(0,H.length-1-n)];b-=dt;if(el&&b<=0){const p=a+w*(.22+gec)+(r()-.5)*.05,y=p>.05?-1:p<-.05?1:0,h=!!hizli&&Math.abs(a)<.09&&Math.abs(w)<.25;if(y!==e||h!==u){e=y;u=h;b=1/el}}for(const[q]of g.adim(dt,e,u))if(q==='kurtuldu')kay++}
  return{s:g.puan(),n:g.kalan.length,sure:SURE-g.t,x:g.x,kay}}
export const OYUNCU={usta:{gec:.12,el:8,hizli:1},iyi:{gec:.20,el:6,hizli:1},orta:{gec:.28,el:4.5,hizli:1},acemi:{gec:.36,el:3.5},'hiç dokunmayan':{gec:0,el:0}};
export function olc(o,N=300){const L=Array.from({length:N},(_,i)=>oyna(i*7+1,o)),P=L.map(q=>q.s).sort((a,b)=>a-b),ort=k=>L.reduce((a,q)=>a+q[k],0)/N;return{orta:P[N>>1],p10:P[N*.1|0],p90:P[N*.9|0],gecen:P.filter(p=>p>=60).length/N,kap:ort('n'),sure:ort('sure'),kurtarma:ort('kay')}}
export function tepsiTest(ok){const R=Object.fromEntries(Object.entries(OYUNCU).map(([k,o])=>[k,olc(o,160)])),y=k=>Math.round(R[k].gecen*100);
  ok(R['hiç dokunmayan'].gecen===0&&y('acemi')>=10&&y('acemi')<=50&&y('orta')>=45&&y('orta')<=80&&y('iyi')>=75&&y('usta')>=90,'tepsinin zorluğu',`geçen: acemi %${y('acemi')}, orta %${y('orta')}, iyi %${y('iyi')}, usta %${y('usta')}`);
  const g=new Denge(rast(5));g.gir=0;g.K.forEach(k=>k.u=0);g.a=KAP[2][2]+.02;g.w=0;let n=0;while(!g.K[2].d&&n++<240){g.a=KAP[2][2]+.02;g.w=0;g.adim(1/120)}ok(n>50&&n<70&&g.kalan.length===3,'kap düşmeden önce kayar',`${(n/120).toFixed(2)} sn pay`);
  const b=new Denge(rast(9));b.gir=0;b.x=YOL;b.t=20;b.adim(1/120);ok(b.bit.v&&Math.round(b.puan())===100,'kusursuz tepsi','100 puan')}
if(process.argv[1]?.endsWith('test-tepsi.mjs'))for(const[k,o]of Object.entries(OYUNCU)){const q=olc(o);console.log(k.padEnd(15),'ortanca',q.orta.toFixed(0).padStart(3),' %10',q.p10.toFixed(0).padStart(3),' %90',q.p90.toFixed(0).padStart(3),' geçen %'+(q.gecen*100).toFixed(0).padStart(3),' kap',q.kap.toFixed(1),' süre',q.sure.toFixed(0),' kurtarma',q.kurtarma.toFixed(1))}
