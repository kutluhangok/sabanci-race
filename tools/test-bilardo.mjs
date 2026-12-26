// Bilardo kuralları ve fiziği: node tools/test-bilardo.mjs
import assert from 'node:assert/strict';
import {HX,HY,R,CEP,diz,vur,adim,duruyor,nisan,bos,oyunYeni,hedefler,sonuc,dusun,koy,kalan,tur} from '../src/oyun/bilardo-kural.js';
let s=7;const r=()=>(s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0,(s>>>0)/4294967296);
const kos=(B,O)=>{let t=0;while(!duruyor(B)&&t<40){adim(B,1/60,O);t+=1/60;for(const b of B)assert(!b.on||Math.abs(b.x)<HX+.1&&Math.abs(b.y)<HY+.12,'top masadan çıktı')}assert(t<40,'toplar durmadı');return t};
const tek=(...L)=>{const B=diz(r);for(const b of B)b.on=false;for(const[i,x,y]of L)Object.assign(B[i],{on:true,x,y});return B};
/** npm test bunu çağırır: {bad: hatalar, ne: özet} */
export function bilardoTest(){try{
// dizilim: 15 top, çakışma yok, siyah ortada
{const B=diz(r);assert.equal(B.length,16);for(let i=0;i<16;i++)for(let j=0;j<i;j++)assert(Math.hypot(B[i].x-B[j].x,B[i].y-B[j].y)>2*R*.999);assert(Math.abs(B[8].y)<1e-9)}
// düz vuruş: top cebe girer
{const c=CEP[2],B=tek([0,.3,0],[3,.9,.32]);const l=Math.hypot(c[0]-.9,c[1]-.32),ox=(c[0]-.9)/l,oy=(c[1]-.32)/l;B[0].x=.9-ox*.5;B[0].y=.32-oy*.5;const O=vur(B,Math.atan2(oy,ox),2,-.6);kos(B,O);assert.deepEqual(O.giren,[3]);assert.equal(O.ilk,3)}
// takip ileri, çekme geri götürür
{const son=d=>{const B=tek([0,-.5,0],[1,0,0]);const O=vur(B,0,2.2,d);let g=0;while(!duruyor(B)&&g++<2000){adim(B,1/60,O);if(!B[1].on)break}return B[0].x};assert(son(1)>son(-1)+.25,'takip ve çekme farkı yok')}
// nişan çizgisi gerçek çarpışmayla aynı
{const B=tek([0,-.6,.1],[5,.2,.13]),n=nisan(B,.02);assert.equal(n.i,5);const O=vur(B,.02,1.5);while(O.ilk===null)adim(B,1/900,O);const v=Math.hypot(B[5].vx,B[5].vy);assert(Math.abs(B[5].vx/v-n.ox)<.03&&Math.abs(B[5].vy/v-n.oy)<.03)}
// kurallar
{let D=oyunYeni();D.acilis=false;let B=tek([0,0,0],[1,.3,0],[9,.5,0],[8,.6,.2]);let q=sonuc(B,D,{ilk:1,bant:true,giren:[]},[1,9]);assert(!q.faul&&D.sira===1);D=oyunYeni();D.acilis=false;B[1].on=false;q=sonuc(B,D,{ilk:1,bant:false,giren:[1]},[1,9]);assert(q.devam&&D.grup[0]===0&&D.grup[1]===1&&D.sira===0);assert.deepEqual(hedefler(B,D).map(b=>b.i),[8]);
  q=sonuc(B,{...D},{ilk:9,bant:true,giren:[]},[8]);assert.equal(q.faul,'Önce rakibin topuna değdi');let E={...D};q=sonuc(B,E,{ilk:8,bant:false,giren:[8]},[8]);assert.equal(E.bitti.kazanan,0);E={...D};sonuc(B,E,{ilk:8,bant:false,giren:[8,0]},[8]);assert.equal(E.bitti.kazanan,1);E={...D,grup:[1,0]};sonuc(B,E,{ilk:9,bant:false,giren:[8]},[9]);assert.equal(E.bitti.kazanan,1)}
// rastgele vuruşlar: hiçbir top kaçmaz, enerji artmaz
for(let k=0;k<40;k++){const B=diz(r);const O=vur(B,r()*6.283,1+r()*7,r()*2-1);let e=1e9,n=0;while(!duruyor(B)){adim(B,1/60,O);const q=B.reduce((a,b)=>a+(b.vx**2+b.vy**2)+.4*(b.wx**2+b.wy**2),0);assert(q<=e*1.02+.02,'enerji arttı');e=q;assert(++n<2400)}for(let i=0;i<16;i++)for(let j=0;j<i;j++)if(B[i].on&&B[j].on)assert(Math.hypot(B[i].x-B[j].x,B[i].y-B[j].y)>2*R*.97,'iç içe toplar')}
// bilgisayar kendine karşı: oyunlar biter
const T=[],K=[0,0];for(let m=0;m<14;m++){const B=diz(r),D=oyunYeni(m%2);let n=0;while(!D.bitti){assert(++n<160,'oyun bitmedi');if(D.elde){const[x,y]=koy(B,D,r);Object.assign(B[0],{on:true,x,y,vx:0,vy:0,wx:0,wy:0});assert(bos(B,x,y));D.elde=false}const once=hedefler(B,D).map(b=>b.i),q=dusun(B,D,D.sira?.012:.045,r),O=vur(B,q.a,q.v,q.dik);kos(B,O);sonuc(B,D,O,once);if(!D.elde&&!D.bitti)assert(B[0].on)}T.push(n);K[D.bitti.kazanan]++}
return{bad:[],ne:`14 oyun, ortalama ${(T.reduce((a,b)=>a+b)/T.length).toFixed(0)} vuruş, en uzun ${Math.max(...T)}, keskin olan ${K[1]} kez kazandı`}}catch(e){return{bad:[e.message],ne:''}}}
if(process.argv[1]?.endsWith('test-bilardo.mjs')){const t=bilardoTest();console.log(t.bad.length?'HATA '+t.bad.join('; '):t.ne);process.exitCode=t.bad.length?1:0}
