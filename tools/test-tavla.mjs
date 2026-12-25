// Tavla kuralları ve bilgisayar oyuncusu: elle kurulmuş durumlar ve kendi kendine oynanan oyunlar
import {yeni,zarlar,olur,oyna,adimlar,dusun,bitti,kalan} from '../src/oyun/tavla-kural.js';
const bos=()=>[new Array(26).fill(0),new Array(26).fill(0)],kur=(a,b)=>{const s=bos();for(const[k,n]of a)s[0][k]=n;for(const[k,n]of b)s[1][k]=n;for(const q of s)q[0]=15-q.reduce((x,y)=>x+y,0);return s};
let tohum=7;const rnd=()=>{tohum=(tohum*1103515245+12345)&0x7fffffff;return tohum/0x7fffffff},zar=()=>1+Math.floor(rnd()*6);
export function tavlaTest(){const bad=[],ok=(c,t)=>{if(!c)bad.push(t)},var_=(L,f,z)=>L.some(q=>q[0]===f&&q[1]===z);
  {const s=yeni();ok(kalan(s[0])===167,'başlangıç 167 hane');ok(!olur(s,0,24,5),'rakibin kapısına girilmez');ok(olur(s,0,24,6),'boş hane açık')}
  {const s=kur([[25,1],[6,3]],[[3,2]]);const L=adimlar(s,0,[4,3]);ok(L.length&&L.every(q=>q[0]===25),'kırık taş önce girer');ok(!var_(L,25,3),'kapalı haneden girilmez')} // rakibin 3 hanesi, benim 22'im
  {const s=kur([[6,1],[2,2]],[]);ok(olur(s,0,6,6),'tam zarla toplanır');ok(!olur(s,0,2,5),'arkada taş varken küçük haneden toplanmaz');ok(olur(kur([[4,1],[2,1]],[]),0,4,6),'büyük zar en arkadakini toplar')}
  {const s=kur([[7,1],[5,1]],[]);ok(!olur(s,0,5,5),'hepsi evde değilken toplanmaz')}
  {const s=kur([[24,1]],[[4,2],[6,2]]);/* 24-1=23, 24-6=18; 23-6=17, 18-1=17: rakibin 8 hanesi 17 */s[1][8]=2;s[1][0]-=2;const L=adimlar(s,0,[6,1]);ok(L.length===1&&L[0][1]===6,'tek zar oynanabiliyorsa büyüğü')}
  {const[n,k]=oyna(kur([[10,1]],[[18,1]]),0,10,3);ok(k&&n[1][25]===1&&n[0][7]===1,'açık taş kırılır')}
  // kendi kendine: taş sayısı hep 15, oyun biter, iyi oyuncu rastgeleyi yener
  let kaz=0,tur=0,mx=0;const N=60;for(let g=0;g<N;g++){let s=yeni(),p=g&1,t=0;while(bitti(s)<0&&t<600){let Z=zarlar(zar(),zar());if(p===0)for(const[f,z]of dusun(s,0,Z,0,rnd)){ok(var_(adimlar(s,0,Z),f,z),'bot kural dışı oynadı');s=oyna(s,0,f,z)[0];Z=[...Z];Z.splice(Z.indexOf(z),1)}else for(;;){const L=adimlar(s,1,Z);if(!L.length)break;const[f,z]=L[Math.floor(rnd()*L.length)];s=oyna(s,1,f,z)[0];Z=[...Z];Z.splice(Z.indexOf(z),1)}if(s.some(q=>q.reduce((x,y)=>x+y,0)!==15||q.some(n=>n<0)))ok(false,'taş kayboldu');for(let k=1;k<25;k++)if(s[0][k]&&s[1][25-k])ok(false,'aynı hanede iki renk');p=1-p;t++}ok(bitti(s)>=0,'oyun bitmedi');tur+=t;mx=Math.max(mx,t);if(bitti(s)===0)kaz++}
  ok(kaz>=N*.93,`bot rastgeleyi yener (${kaz}/${N})`);return{bad:[...new Set(bad)],ne:`${N} oyun, bot ${kaz} kazandı, ortalama ${Math.round(tur/N)} tur`}}
