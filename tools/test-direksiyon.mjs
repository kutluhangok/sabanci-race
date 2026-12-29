// Direksiyon simidi: tekerleğin açısını abartmadan, sıçramadan izler
import {TAM,hedefAci,simitAdim} from '../src/car/direksiyon.js';
const sur=(steer,sn,fps,a={a:0,h:0})=>{let en=0;for(let i=0;i<Math.round(sn*fps);i++){const o=a.a;simitAdim(a,steer,1/fps);en=Math.max(en,Math.abs(a.a-o)*fps)}return{...a,en}};
export function direksiyonTest(ok){const der=r=>Math.round(r*57.3);
  const L=[0,.05,.1,.2,.4,.62].map(hedefAci);
  ok(L.every((q,i)=>!i||q>L[i-1])&&L[0]===0&&hedefAci(-.2)===-hedefAci(.2)&&Math.abs(hedefAci(9))<=TAM,'direksiyon açısı',`tekerlek döndükçe artar, iki yana eşit, en çok ${der(TAM)} derece`);
  const y=sur(.62,1.5,60);ok(Math.abs(y.a-TAM)<.03&&y.en<9.5,'direksiyonun hızı',`tam kırışta en çok saniyede ${der(y.en)} derece`);
  const f=[30,60,144].map(q=>sur(.3,.2,q).a),fark=Math.max(...f)-Math.min(...f);ok(fark<.12,'direksiyon ve kare hızı',`30 ile 144 kare arasında ${der(fark)} derece fark`);
  const g=sur(0,1.5,60,{a:y.a,h:0});ok(Math.abs(g.a)<.02,'direksiyon ortaya döner','bırakınca düzelir');
  const u={a:.5,h:3};let en=0;for(let i=0;i<400;i++){simitAdim(u,i%2?.62:-.62,.05);en=Math.max(en,Math.abs(u.a))}simitAdim(u,.3,0);simitAdim(u,NaN,1/60);ok(Number.isFinite(u.a)&&en<=TAM+1e-6,'direksiyonun sınırı','takılan karede ve bozuk değerde taşmaz')}
