// Performans testi: adrese ?dev&perf ekleyince açılış bitince çalışır, sonucu konsola ve window.PERF'e yazar.
// Araba yansıması 3 karede bir çizildiği için kare sayısı 3 ve katı olmalı.
// Aynı dört yerden aynı bakışla çizer; ekran kartı işini bitirene kadar beklediği için ekran yenileme hızından etkilenmez.
const wait=t=>new Promise(r=>setTimeout(r,t));
/** sahneler: [ad, bakılan yerden konum x,y, yükseklik, hedef x,y] (y kuzeye doğru) */
function scenes({w,M}){
  const on=(r,k,b=14)=>{const P=M.routes[r].p,n=P.length,i=Math.round(n*k),p=P[i%n],q=P[(i+b)%n];return[p[0],p[1],2.2,q[0],q[1]]};
  const L=w.ground.lakes.find(l=>l.big)||w.ground.lakes[0],c=[0,1].map(k=>L.P.reduce((a,p)=>a+p[k],0)/L.P.length);
  return[['yaris',...on(0,0)],['orman',...on(5,.5)],['gol',-253,319,2.2,c[0],c[1]],['festival',-112,-30,2.4,-72,-26]];
}
/** ekran kartının adı */
export const card=ren=>{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))};
/** açılış aşamaları (ms) ve indirilen dosyaların açılmış toplamı */
export function boot(){
  const a=performance.getEntriesByType('mark').filter(e=>e.name.startsWith('acilis:')),m=a.slice(0,a.findIndex(e=>e.name==='acilis:Hazır')+1),end=m.at(-1)?.startTime||0;
  const R=performance.getEntriesByType('resource').filter(e=>e.startTime<end&&!/\/(src|node_modules|@vite)\//.test(e.name));
  return{hazir:Math.round(end),asama:m.slice(0,-1).map((e,i)=>[e.name.slice(7),Math.round(m[i+1].startTime-e.startTime)]),indirme:+(R.reduce((a,e)=>a+e.encodedBodySize,0)/1e6).toFixed(1)};
}
export async function run(G,{kalite=[0,1,2],tur=7,kare=3}={}){
  const ui=document.getElementById('ui');ui.style.display='none'; // panellerin bulanıklığı da ekran kartını kullanır
  const S=scenes(G),old=G.opt.quality,out={acilis:boot(),kart:card(G.ren),sonuc:{}};
  for(const q of kalite){await G.quality(q);await wait(250);const T={};
    for(let t=0;t<=tur;t++)for(const[n,...v]of S){G.view(...v);const ms=parseFloat(G.bench(kare)),i=G.ren.info.render,o=T[n]??={ms:[]};if(t)o.ms.push(ms);o.cizim=i.calls;o.ucgen=+(i.triangles/1e6).toFixed(2);await wait(0)} // ilk tur ısınma
    for(const n in T){const o=T[n];const s=o.ms.sort((a,b)=>a-b);o.sapma=+(s[s.length>>1]-s[0]).toFixed(1);o.ms=s[0]} // en düşük süre: araya giren başka işlerden en az etkilenen
    out.sonuc[['hizli','dengeli','yuksek'][q]]=T}
  out.cozunurluk=G.bench(1).split('kare ')[1];await G.quality(old);G.freeze(false);ui.style.display='';console.info('PERF',JSON.stringify(out));return window.PERF=out;
}
