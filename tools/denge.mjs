// Denge tablosunun hesabı: node tools/denge.mjs → arabaların kaç dakikada alındığı ve bir saatlik gelir (docs/denge.md'deki tablolar)
// Yarış süreleri yapay zekânın sürüşüyle ölçülür (test-sim.mjs tur), işlerin süresi elle yazılmış tahmindir (SURE_IS)
import {execFile} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ARABA,BASTA,DERS_ODUL,IS,MADALYA,PARA0,TEKRAR,YARIS,dersOdul,fiyat,yarisOdul} from '../src/denge.js';
/** menü, yükleme, geri sayım, sonuç: yarış başına saniye */
export const ARA=40;
/** Kampüs hayatı turu: dakika, gidiş dahil. Tahmindir, oyuncuyla ölçülmedi */
export const SURE_IS={kurye:4,foto:3,oyun:2.5};
const sim=(r,c)=>new Promise((ok,no)=>execFile(process.execPath,['tools/test-sim.mjs','tur',String(r),c],(e,o)=>e?no(e):ok(JSON.parse(o.trim().split('\n').pop()))));
export const olc=async()=>Object.fromEntries(await Promise.all(['kalos','b320','sahmeran'].map(async c=>[c,await Promise.all([0,1,2,3,4,5].map(r=>sim(r,c)))])));
/** rotalar sırayla koşulur, tekrar payı düşmez. sira: ortalama kaçıncı olunduğunun ödül payı. Döner: dakikada ₺ */
export function yarisHizi(R,{tur=3,pay=(YARIS.sira[0]+YARIS.sira[1])/2,zor=1}={}){let para=0,sn=0;for(const r of R){para+=yarisOdul(r.len*tur,1,zor)*pay;sn+=r.t[0]+r.t[1]*(tur-1)+ARA}return para/sn*60}
/** hep aynı rota: ödül TEKRAR'ın sonuna iner */
export const tekrarHizi=R=>yarisHizi(R)*TEKRAR.at(-1);
export function hayatHizi(){const L=[[SURE_IS.kurye,IS.kurye.reduce((a,b)=>a+b)/2*3],[SURE_IS.foto,IS.foto],[SURE_IS.oyun,dersOdul(80,false)],[SURE_IS.oyun,dersOdul(80,false)]];return L.reduce((a,q)=>a+q[1],0)/L.reduce((a,q)=>a+q[0],0)}
/** Yarış modunda ucuzdan pahalıya bütün arabalar: [araba, fiyat, başlangıçtan beri dakika]. Bronz madalyalar ilk turda gelir sayılır */
export function koleksiyon(T){let p=PARA0+MADALYA[0]*6,dk=0,hiz=yarisHizi(T.kalos);const L=[];for(const k of Object.keys(ARABA).filter(k=>!BASTA.yaris.includes(k)).sort((a,b)=>ARABA[a]-ARABA[b])){const e=Math.max(0,ARABA[k]-p);dk+=e/hiz;p=p+e-ARABA[k];L.push([k,ARABA[k],Math.round(dk)]);if(k==='b320')hiz=yarisHizi(T.b320)}return L}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const T=await olc(),s=v=>Math.round(v*60).toLocaleString('tr');
  console.log('Bir saatlik gelir (₺)');for(const c in T)console.log(`  Yarış, ${c}, orta, 1. ve 2. arası: ${s(yarisHizi(T[c]))}`);console.log(`  Yarış, kalos, kolay: ${s(yarisHizi(T.kalos,{zor:0}))}, zor: ${s(yarisHizi(T.kalos,{zor:2}))}\n  Hep aynı yarış: ${s(tekrarHizi(T.kalos))}\n  Kampüs hayatı işleri: ${s(hayatHizi())} (dersleri ilk geçiş ayrıca ${DERS_ODUL.burs})`);
  console.log('\n| Araba | Yarış fiyatı | Tek başına dakika | Sırayla toplam dakika | Hayat fiyatı | Hayat dakika |\n|---|---|---|---|---|---|');const K=new Map(koleksiyon(T).map(q=>[q[0],q[2]]));for(const k in ARABA){const f=fiyat(k,'hayat');console.log(`| ${k} | ${ARABA[k]||'baştan'} | ${ARABA[k]?Math.round(Math.max(0,ARABA[k]-PARA0)/yarisHizi(T.kalos)):0} | ${K.get(k)??0} | ${f||'baştan'} | ${Math.round(Math.max(0,f-PARA0)/hayatHizi())} |`)}}
