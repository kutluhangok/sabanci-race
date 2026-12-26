// Drip check puanı: kombine bakar, puanı ve nedenlerini söyler. Ekran ve sahne bilmez, testlerden de çağrılır.
import {OPT,KUMAS,ALT,AYAK,acik} from '../karakter/karakter.js';
const CANLI=[4,5,6,7,8,9,10,11,12],AY_CANLI=[2,3,5,6,7],SIY=[1],ISIK=h=>((h>>16&255)*.3+(h>>8&255)*.59+(h&255)*.11)/255;
const fark=(a,b)=>(Math.abs((a>>16&255)-(b>>16&255))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a&255)-(b&255)))/255;
const ad=(k,i)=>OPT.find(o=>o[0]===k)[3][i];
/** tema: uyan parçaların sıra numaraları; ic: "... için" yerine geçen yönelme hâli */
export const TEMA=[
 {ad:'Staj mülakatı',ic:'mülakata',ust:[9,4,11,6],alt:[2,8,3],ayakT:[3,1],sapka:[0]},
 {ad:'Offtown gecesi',ic:'Offtown\'a',ust:[8,10,7,0],alt:[4,2,1,3],ayakT:[2,1,0],sapka:[1,2,3,4]},
 {ad:'Final haftası',ic:'final haftasına',ust:[2,6,3],alt:[5,3,0],ayakT:[0,4],sapka:[3,1]},
 {ad:'Çimlerde pazar',ic:'çimlere',ust:[5,0,12,10],alt:[6,1,7,3],ayakT:[4,0],sapka:[4,1]}];
export const SATIR=[['ust','Üst'],['ustR','Üst rengi'],['alt','Alt'],['altR','Alt rengi'],['ayakT','Ayakkabı'],['ayak','Ayakkabı rengi'],['sapka','Şapka'],['gozluk','Gözlük'],['kolye','Kolye']];
/** {s: 0..100, N: [{k: satır, p: puan, t: söz}]} */
export function puanla(L,T){const N=[],y=(k,p,t)=>N.push({k,p,t}),elb=L.ust===12,ut=KUMAS[L.ustR][1],al=elb?ut:ALT[L.altR][1],ay=AYAK[L.ayak][1];
  const uy=(k,v,puan,b)=>{const ok=T[k].includes(v),n=ad(k,v);y(k,ok?puan:-puan*.45,ok?`${n} ${T.ic} tam uymuş.`:b||`${n} ${T.ic} olmamış.`)};
  uy('ust',L.ust,17);if(!elb)uy('alt',L.alt,14);else y('ust',14,'Elbise tek parça, işi çözmüş.');uy('ayakT',L.ayakT,12);if(L.sapka||T.sapka[0]===0)uy('sapka',L.sapka,6,T.sapka[0]===0?`Mülakatta ${ad('sapka',L.sapka).toLocaleLowerCase('tr')} çıkar.`:0);if(L.sapka===0&&T.sapka[0]===0)N.at(-1).t='Baş açık, yüz görünüyor. Doğru.';
  const ks=SIY.includes(L.ustR)&&(elb||L.altR===3)&&L.ayak===1;if(ks)y('ustR',22,'Baştan aşağı siyah. Risk yok, karizma var.');
  else{const c=(CANLI.includes(L.ustR)?1:0)+(!elb&&L.altR===8?1:0)+(AY_CANLI.includes(L.ayak)?1:0),es=AY_CANLI.includes(L.ayak)&&fark(ay,ut)<.42;y(c?'ustR':'ayak',c===1?14:c===0?7:es?12:c===2?2:-10,c===1?'Tek vurgu renk, tertemiz.':c===0?'Renkler güvenli. Biraz cesaret ister.':es?'Ayakkabı üstün rengini yakalamış.':c===2?'İki canlı renk, sınırdasın.':'Gökkuşağı oldu, bir rengi çıkar.');
    const d=elb?.3:Math.abs(ISIK(ut)-ISIK(al));y('altR',d>.16?12:-5,d>.16?'Üstle alt arasındaki kontrast oturmuş.':'Üstle alt birbirine karışıyor.')}
  const a=[L.sapka,L.gozluk,L.kolye].filter(Boolean).length;y('kolye',[-3,13,13,4][a],a===0?'Bir aksesuar şart.':a===3?'Aksesuarlar kalabalık, birini çıkar.':'Aksesuar dozunda.');
  const top=N.reduce((s,n)=>s+n.p,0);return{s:Math.max(0,Math.min(100,Math.round(18+top))),N}}
/** satırın sıradaki uygun değeri */
export function sonraki(L,k,y){const n=OPT.find(o=>o[0]===k)[3].length;let i=L[k];do i=(i+y+n)%n;while(!acik(L,k,i));return i}
export {ad};
