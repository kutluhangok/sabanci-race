// Arabadan çıkan parçacıklar: neyin ne zaman çıktığı (npm test çağırır; tek başına: node tools/test-parcacik.mjs)
import {pathToFileURL} from 'node:url';
import {OMUR,butce,hasarNokta,surtmeHizi,tekerden,vurusAdet} from '../src/goruntu/parcacik-kural.js';
export async function parcacikTest(ok,{Car,Colliders,SPECS,carVsCar}){
  console.log('Parçacıklar');
  const T=o=>Object.fromEntries(tekerden({m:0,slip:0,hiz:15,islak:0,hava:false,arka:true,...o}).map(([t,n,y])=>[t,{n,y}]));
  ok(!T({slip:.75}).duman&&T({slip:.76}).duman&&T({m:1,slip:.76}).duman,'duman eşiği','asfalt ve kaldırımda kayma 0,75');
  ok(T({slip:2.5}).duman.y>T({slip:1}).duman.y,'duman koyuluğu','kaymayla artar');
  ok(T({m:2}).ot&&T({m:2}).toz&&!T({m:2}).duman,'çim','ot ve toz');
  ok(T({m:3}).toz.y>T({m:2}).toz.y&&!T({m:3}).ot,'toprak','çimden yoğun toz, ot yok');
  ok(!T({m:3,islak:1}).toz||T({m:3,islak:1}).toz.n<T({m:3}).toz.n/2,'ıslak toprak','toz yarıdan az');
  ok(T({islak:1}).su.n>T({islak:1,arka:false}).su.n&&T({islak:1,arka:false}).su.n>0,'ıslak yol','dört teker, önde daha az');
  ok(T({islak:1,hiz:30}).su.n>T({islak:1,hiz:12}).su.n&&!T({islak:.3}).su,'serpinti','hızla artar, 0,35 ıslaklıkta başlar');
  ok([0,1,2,3].every(m=>!tekerden({m,slip:3,hiz:30,islak:1,hava:true,arka:true}).length),'havadaki teker','hiçbir şey çıkmaz');
  ok([0,1,2,3].every(m=>!tekerden({m,slip:0,hiz:0,islak:1,hava:false,arka:true}).length),'duran araba','hiçbir şey çıkmaz');
  ok(vurusAdet(2.4)===0&&vurusAdet(6)>=4&&vurusAdet(99)===36,'vuruş kıvılcımı','2,5 m/sn altında yok, en çok 36');
  ok(surtmeHizi(0)===0&&surtmeHizi(5)===0&&surtmeHizi(12)>0&&surtmeHizi(99)===60,'sürtünme kıvılcımı','5 m/sn altında yok, en çok saniyede 60');
  const S=[0,0,0,0,0,0],V=(i,v=.6)=>S.map((q,k)=>k===i?v:q);
  ok(hasarNokta(S,V(0))[0]>0&&hasarNokta(S,V(5))[0]<0&&hasarNokta(S,V(2))[1]<0&&hasarNokta(S,V(3))[1]>0&&hasarNokta(V(0),V(0))===null,'arkadaşın hasar bölgesi','ön önde, arka arkada, sol solda; artış yoksa yok');
  const B=[0,1,2].map(k=>[butce(k,false),butce(k,true)]);
  ok(B.every(([a,b])=>b.yumusak<a.yumusak&&b.sert<a.sert&&b.oran<a.oran)&&B[0][0].yumusak<B[1][0].yumusak&&B[1][0].yumusak<B[2][0].yumusak,'bütçe','kaliteyle artar, telefonda az');
  // çarpma noktası: fizik yalnız haber verir, sürüşü değiştirmez
  const H=1/240,DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},duvar=()=>{const c=new Colliders();c.seg(10,-200,10,200);return c};
  const sur=(col,x,psi,v,sn,gaz,dinle=true)=>{const c=new Car(SPECS.sahmeran,DUZ),L=[];c.place(x,0,psi);c.vx=v;c.gear=v>8?3:1;for(let i=0;i<240*sn;i++){c.in.thr=gaz;c.step(H);col.resolve(c,dinle?(car,x,z,vn,vt)=>L.push({t:i*H,car,x,z,vn,vt}):undefined)}return{c,L,iz:[c.x,c.z,c.psi,c.vx,c.vy,c.r].join()}};
  const dik=sur(duvar(),0,0,15,1,0),en=(L,k)=>L.reduce((a,q)=>q[k]>a[k]?q:a,L[0]||{vn:0,vt:0,x:99});
  ok(en(dik.L,'vn').vn>10&&Math.abs(en(dik.L,'vn').x-10)<.1&&dik.L[0].car===dik.c,'duvara dik çarpma',`${en(dik.L,'vn').vn.toFixed(1)} m/sn, nokta duvarda`);
  const egik=sur(duvar(),7,Math.PI/2-.17,20,1.5,0);ok(en(egik.L,'vt').vt>15,'duvara sürtünme',`en çok ${en(egik.L,'vt').vt.toFixed(1)} m/sn`);
  const daya=sur(duvar(),8,0,0,3,1),son=daya.L.filter(q=>q.t>2);ok(son.length>0&&son.every(q=>!vurusAdet(q.vn)&&!surtmeHizi(q.vt)),'duvara dayanıp gaz','kıvılcım çıkmaz');
  const sinir=new Colliders();sinir.seg(10,-200,10,200,{yumusak:1});const sn=sur(sinir,0,0,15,1,0);ok(sn.L.length===0&&sn.iz===dik.iz,'görünmez sınır ve çalı','araba durur, kıvılcım çıkmaz');
  const agac=()=>{const c=new Colliders();c.circle(10,0,.4,{k:'cinar'});c.onTree=o=>{o.f={}};return c};ok(sur(agac(),0,0,15,1,0).L.length===0,'ağaca çarpma','kıvılcım noktası bildirilmez');
  ok([[duvar,0,0,15,1,0],[duvar,7,Math.PI/2-.17,20,1.5,0],[duvar,8,0,0,3,1]].every(([k,...a])=>sur(k(),...a).iz===sur(k(),...a,false).iz),'sürüş','çarpma dinlenince bire bir aynı');
  const iki=dinle=>{const a=new Car(SPECS.sahmeran,DUZ),b=new Car(SPECS.i20,DUZ),L=[];a.place(0,0,0);b.place(8,.3,0);a.vx=14;for(let i=0;i<240;i++){a.step(H);b.step(H);carVsCar(a,b,dinle?(car,x,z,vn,vt)=>L.push({car,x,z,vn,vt}):undefined)}return{a,b,L,iz:[a.x,a.z,a.psi,a.vx,b.x,b.z,b.psi,b.vx].join()}},cc=iki(true);
  ok(cc.L.length>0&&en(cc.L,'vn').vn>8&&cc.L.every(q=>q.car===cc.a&&Number.isFinite(q.vt))&&cc.iz===iki(false).iz,'araca çarpma',`${en(cc.L,'vn').vn?.toFixed(1)} m/sn, sürüş aynı`);
  // çizim havuzları: sahne yerine boş nesne yeter
  const{Parcacik}=await import('../src/goruntu/parcacik.js'),SAHNE={add(){},remove(){}},K=butce(0,false),P=(b=K)=>{const p=new Parcacik(SAHNE);p.kur(b);return p},at=(p,t,n)=>{for(let i=0;i<n;i++)p.at(t,i,0,0,3,1,2,.3)};
  {const p=P();at(p,'duman',K.yumusak*3);ok(p.sayi().yumusak===K.yumusak,'havuz','bütçeyi aşmaz');at(p,'kivilcim',500);const n=p.sayi();ok(n.yumusak===K.yumusak&&n.sert===K.sert,'kıvılcım yağmuru','dumanı silmez');p.sil();ok(!p.sayi().yumusak&&!p.sayi().sert,'ışınlanma','eski duman kalmaz')}
  {const kotu=Object.keys(OMUR).filter(t=>{const p=P(),n=()=>p.sayi().yumusak+p.sayi().sert,ilerle=s=>{for(let i=0;i<Math.round(s*60);i++)p.update(1/60,720)};at(p,t,5);ilerle(OMUR[t]-.15);const a=n();ilerle(.25);return a!==5||n()!==0});ok(!kotu.length,'ömür',kotu.length?kotu.join():'her tür süresinde söner')}
  {const p=P(butce(2,false));at(p,'duman',900);at(p,'ot',200);p.kur(K);p.update(1/60,720);at(p,'duman',900);at(p,'ot',200);p.update(1/60,720);const n=p.sayi(),y=[p.yumusak,p.sert].every(h=>[...h.P,...h.D].every(Number.isFinite));ok(n.yumusak===K.yumusak&&n.sert===K.sert&&y,'kalite değişimi','havuz küçülür, sayılar bozulmaz')}
  {const p=P(),h=p.buhar;p.emit(1,2,3,4,0,.3,0);const y0=h?.P[1];for(let i=0;i<30;i++)p.update(1/60,720);ok(h&&Math.abs(y0-2.12)<1e-5&&p.sayi().yumusak===1&&Math.abs(h.D[0]-(.5+.425*3.2))<.03,'jetski ve yıkama','boyu ve yeri eskisi gibi')}
  // yıkama saniyede 720 köpük atar: eski görüntü 320'lik havuzun eskiyi silmesine bağlı, kaliteye göre değişmemeli
  {const L=[0,1,2].flatMap(k=>[false,true].map(t=>{const p=P(butce(k,t));for(let f=0;f<120;f++){for(let i=0;i<12;i++)p.emit(0,1,0,0,0,.42,0);p.update(1/60,720)}const h=p.buhar;let n=0,en=0;for(let i=0;i<h?.n;i++)if(h.v[i].can>0){n++;en=Math.max(en,h.D[i*4])}return[n,en]}));ok(L.every(([n,en])=>n===320&&en>1.6&&en<1.85),'yıkama köpüğü',L.map(([n,en])=>n+'/'+en.toFixed(1)).join(' ')+': her kalitede eskisi gibi')}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){let h=0;const F=await import('../src/car/physics.js');await parcacikTest((c,a,n)=>{console.log((c?'  tamam  ':'  HATA   ')+a+': '+n);if(!c)h++},F);process.exit(h?1:0)}
