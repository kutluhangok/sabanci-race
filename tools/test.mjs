// Tek komutla bütün görüntüsüz testler: npm test
// Fizik, 6 rotada yapay zekâ yarışı ve depodaki sıkıştırılmış haritaların güncelliği. Sınır aşılırsa 1 ile çıkar.
import {execFile} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {promisify} from 'node:util';
import {STEPS,karar} from '../src/dynres.js';
import {AY,kod,tusVer,tusSifirla,tusYaz} from '../src/ayar.js';
import {ac,kisa,sikistir} from '../src/skor.js';
import {EVRE,evre,isik,kalan,nadir,yazi} from '../src/saat.js';
import {adresBul} from './tunel.mjs';
import {createServer} from 'node:http';
import {room} from './mp.mjs';
import {odaSunucu} from './oda.mjs';
import {ROTA,ekle,kisa as kisaS,temiz} from './skor.mjs';
const run=promisify(execFile),root=new URL('..',import.meta.url),bad=[];
const ok=(c,ad,ne)=>{console.log((c?'  tamam  ':'  HATA   ')+ad+': '+ne);if(!c)bad.push(ad)};
const sim=async(a,h='')=>(await run(process.execPath,['src/car/test-sim.mjs',String(a),h],{cwd:root,timeout:300000})).stdout;
const num=(s,re)=>{const m=s.match(re);return m?+m[1]:NaN};

console.log('Haritalar');
// masaüstü de sıkıştırılmış haritayı açar: harita değişip build-mobile.py unutulursa oyun eskisini gösterir
const camp=JSON.parse(readFileSync(new URL('public/campus.json',root)));
// map.z içinde yükseklikler satır ve sütun farkı olarak durur (src/world/index.js heights ile aynı)
const topla=(b,m)=>{const[o,n]=m.H,nx=m.box[2]/m.cell+1,p=b.slice(o,o+n*2),h=new Int16Array(n);for(let i=0;i<n;i++)h[i]=p[i]|p[n+i]<<8;for(let i=nx;i<n;i++)h[i]+=h[i-nx];for(let i=0;i<n;i++)if(i%nx)h[i]+=h[i-1];b.set(new Uint8Array(h.buffer),o);return b};
for(const n of['map','guney']){const z=readFileSync(new URL(`public/m/${n}.z`,root)),b=readFileSync(new URL(`public/${n}.bin`,root));const u=Buffer.from(gunzipSync(z));if(n==='map')topla(u,camp);ok(u.equals(b),n+'.z',u.equals(b)?'güncel':'eski kalmış, çalıştır: python3 tools/build-mobile.py')}

console.log('Fizik');
{const[s,i]=await Promise.all([sim('fizik'),sim('fizik','islak')]),a=num(s,/0-100: ([\d.]+)/),f=num(s,/fren: ([\d.]+)/),y=num(s,/ivme: ([\d.]+)/);
  ok(a>3.8&&a<4.9,'0-100',a+' sn (3,8-4,9)');ok(f>33&&f<42,'fren 100-0',f+' m (33-42)');ok(y>1&&y<1.25,'yanal ivme',y+' g (1,00-1,25)');
  const k=num(i,/fren: ([\d.]+)/),q=num(i,/ivme: ([\d.]+)/);ok(k>f*1.12&&k<f*1.45,'ıslak yolda fren',k+' m (kurudan %12-45 uzun)');ok(q<y*.9&&q>y*.65,'ıslak yolda ivme',q+' g (kurunun %65-90\'ı)')}

console.log('Rotalar (4 araç)');
const n=camp.routes.length;
const TEMAS=35; // en çok temas
for(const[i,s]of(await Promise.all([...[...Array(n).keys()].map(i=>sim(i)),sim(4,'islak')])).entries()){const ad=s.slice(0,16).trim()+(i===n?' (ıslak)':''),ilk=s.match(/ilk tur (.*?) \|/)?.[1]??'',t=num(s,/temas (\d+)/),r=num(s,/sıfırlama (\d+)/),c=num(s,/çimde %([\d.]+)/),mx=TEMAS;
  ok(/^[\d. ]+$/.test(ilk)&&t<=mx&&r<=2&&c<=4,ad,`tur ${ilk||'?'} | temas ${t}/${mx} | sıfırlama ${r}/2 | çimde %${c}/4`)}

console.log('Skor tablosu ve ayarlar');
{const R=ROTA(),r=kisa(camp.routes[0].n),t0=R.get(r)+20,g=o=>temiz({r,n:'Deneme',c:'sahmeran',m:'',t:t0,k:'a'.repeat(24),h:'',...o},R);
  ok(camp.routes.every(q=>R.has(kisa(q.n))&&kisa(q.n)===kisaS(q.n)),'rota adları','oyun ile sunucu aynı');
  ok(g({})&&!g({t:5})&&!g({t:NaN})&&!g({r:'yok'})&&!g({n:'<>'})&&!g({k:'x'})&&!g({c:'../a'})&&g({n:'<b>Ada</b>'}).n==='bAdab','bozuk kayıt','reddedildi');
  const L=[];ekle(L,g({}),'g');ekle(L,g({k:'b'.repeat(24),t:t0-1}),'g');const geri=ekle(L,g({t:t0+5}),'g'),one=ekle(L,g({t:t0-2}),'g');ok(geri===2&&one===1&&L.length===2&&L[0].t<L[1].t,'sıralama','kişi başına en iyi tur');
  for(let i=0;i<60;i++)ekle(L,g({k:'c'.repeat(20)+String(i).padStart(4,'0'),t:t0+10+i,h:'AAAA'}),'g');ok(L.length===50&&L.filter(e=>e.h).length<=10&&!L.some(e=>e.k.length!==16),'tablo boyu',L.length+' kayıt, anahtarlar özet olarak');
  const p=[];for(let i=0;i<801;i++)p.push(i*.9-350,2,300-i*.4,3+i*.01,.03,-.02,0);const q=ac(sikistir(p));let m=0;for(let i=0;i<q.length;i++){let d=q[i]-p[i];if(i%7===3)d=Math.atan2(Math.sin(d),Math.cos(d));m=Math.max(m,Math.abs(d))}ok(q.length===5600&&m<.06,'hayalet',`en çok ${m.toFixed(3)} sapma`);
  tusVer('KeyE','KeyZ');const a=kod('KeyZ')==='KeyE'&&kod('KeyE')===''&&tusYaz('E: bin')==='Z: bin';tusVer('KeyF','KeyZ');const b=kod('KeyZ')==='KeyF'&&kod('KeyF')==='KeyE',c=!tusVer('KeyE','Escape');tusSifirla();tusVer('KeyE','KeyX');const d=kod('KeyX')==='KeyE'&&kod('KeyE')==='KeyX';tusSifirla();ok(a&&b&&c&&d&&kod('KeyE')==='KeyE'&&!Object.keys(AY.tus).length,'tuş atama','değişir, yer değiştirir, sıfırlanır')}

console.log('Saat ve yağmur');
{const g=s=>EVRE[evre(s)][1];ok(g(12)==='day'&&g(19)==='sunset'&&g(0)==='night'&&g(5.4)==='night'&&g(6)==='sunset'&&g(23.99)==='night','gökler','gündüz, akşam, gece, sabah');
  let alt=9,ust=0;for(let s=0;s<24;s+=.01){const v=isik(s);alt=Math.min(alt,v);ust=Math.max(ust,v)}ok(alt>=.5-1e-9&&ust<=1&&isik(12)===1&&isik(20.4)<isik(18.6)&&isik(7.4)>isik(5.6),'gün ışığı',`${alt.toFixed(2)}-${ust.toFixed(2)}, akşam kararır, sabah açılır`);
  ok(yazi(9.5)==='09:30'&&yazi(23.999)==='23:59'&&yazi(24)==='00:00'&&Math.abs(kalan(21)-8.5)<1e-9,'saat yazısı','09:30, 23:59, 00:00');
  let y=0,bas=0,on=0;const N=1440*200;for(let t=0;t<N;t++){const v=nadir(1.76e9+t)>0?1:0;y+=v;if(v&&!on)bas++;on=v}ok(y/N>.05&&y/N<.12&&bas>=199&&bas<=201,'seyrek yağmur',`sürenin %${(100*y/N).toFixed(1)}'i, 200 oyun gününde ${bas} kez`)}

console.log('Akıllı çözünürlük');
// yapay ekran kartları: sabit yük + piksel yükü (ms, tam boyda); 60 sn oynanınca nerede durur, kaç kez değişir
for(const[ad,f,p,en,encok]of[['güçlü kart',2,5,0,0],['sınırda kart',5,13,1,3],['zayıf kart',16,34,3,3]]){const st={i:0};let n=0;for(let t=0;t<60;t+=.4){const s=STEPS[st.i];if(karar(st,(f+p*s*s)*(1+.04*Math.sin(t*7)),.4,t))n++}ok(st.i>=en&&(en>0||st.i===0)&&n<=encok,ad,`ölçek ${STEPS[st.i]}, ${n} değişim (en çok ${encok})`)}

console.log('Birlikte oyun: bu bilgisayardan açılan oda');
{const R=room(),srv=createServer((q,r)=>r.end(R.info(q)));R.bind(srv);await new Promise(r=>srv.listen(0,'127.0.0.1',r));const u=`http://127.0.0.1:${srv.address().port}/`,sor=async h=>JSON.parse(await(await fetch(u,{headers:h})).text()),ev=await sor({}),dis=await sor({'cf-connecting-ip':'203.0.113.9'});
  ok(ev.code===R.code&&!ev.need&&dis.need&&!dis.code,'tünelden gelen','kodu göremez, kod sorulur');
  {const ac=()=>new Promise((r,no)=>{const w=new WebSocket(u.replace('http','ws')+'mp',{headers:{origin:u.slice(0,-1)}});w.L=[];w.onmessage=e=>w.L.push(JSON.parse(e.data));w.onopen=()=>r(w);w.onerror=no}),bek=t=>new Promise(r=>setTimeout(r,t)),a=await ac(),b=await ac(),yaz=(w,m)=>w.send(JSON.stringify({t:'yaz',m}));yaz(a,'adsiz');a.send(JSON.stringify({t:'hi',n:'Ali'}));b.send(JSON.stringify({t:'hi',n:'Ece'}));yaz(a,'  mer\u202ehaba\n ');yaz(a,'x'.repeat(400));yaz(a,'   ');for(let i=0;i<9;i++)yaz(a,'s'+i);await bek(250);
    const Y=b.L.filter(m=>m.t==='yaz');ok(Y[0]?.m==='mer haba'&&Y[1]?.m.length===160&&Y.length===5&&a.L.filter(m=>m.t==='yaz').length===5,'sohbet','temizlenir, 160 harfte kesilir, hız sınırı var');a.close();b.close()}srv.close();srv.closeAllConnections?.();
  ok(adresBul('x https://api.trycloudflare.com/tunnel y')===''&&adresBul('|  https://ab-cd-1.trycloudflare.com  |')==='https://ab-cd-1.trycloudflare.com','tünel adresi','çıktıdan okunur')}
console.log('İnternet odaları');
{const site='https://ornek.test',srv=odaSunucu({kaynak:[site],sakla:700,bosBekle:300,enYanlis:3,vekil:'x-kim'});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const W=t=>new Promise(r=>setTimeout(r,t)),P=srv.address().port;
  const gir=(q,o=site,kim='a')=>new Promise(r=>{const s=new WebSocket(`ws://127.0.0.1:${P}/mp?${q}`,{headers:{origin:o,'x-kim':kim}}),c={s,M:[],al:t=>c.M.filter(m=>m.t===t),yolla:m=>s.send(JSON.stringify(m))};s.onmessage=e=>{const m=JSON.parse(e.data);c.M.push(m);if(['you','yok','full','mesgul'].includes(m.t)){c.i=m.i;c.k=m.k;c.j=m.j;c.t=m.t;if(m.t==='you')c.yolla({t:'hi',n:'Oyuncu',c:'karaca'});r(c)}};s.onerror=()=>{c.t??='ret';r(c)}});
  const son=c=>c.al('list').at(-1)?.L??[],a=await gir('yeni=1'),b=await gir('k='+a.k.toLowerCase()),x=await gir('yeni=1');await W(60);
  ok(a.t==='you'&&/^[A-Z]{5}$/.test(a.k)&&b.i===1&&x.k!==a.k&&son(a).length===2&&son(x).length===1,'oda kur, kodla gir','iki ayrı oda');
  b.yolla({t:'s',d:[1,2,3]});await W(60);ok(a.al('s').length===1&&!x.al('s').length,'iletiler','yalnız kendi odasına gider');
  b.yolla({t:'race',r:1,l:3});await W(40);const r0=a.al('race').length;a.yolla({t:'race',r:1,l:3});await W(60);ok(!r0&&b.al('race').length===1,'yarış','yalnız kurucu başlatır');
  const c=await gir('k='+a.k),d=await gir('k='+a.k),e=await gir('k='+a.k);ok(d.t==='you'&&e.t==='full','dolu oda','beşinci kişi giremez');
  // kopma: kapanış iletisi olmadan soketi kes
  const kes=p=>{for(const r of srv.lobi.odalar.values())if(r.code===p.k)r.kes(p.i)};kes(a);await W(80);const L1=son(b),h1=L1.find(p=>p.h)?.i,a2=await gir(`k=${a.k}&j=${a.j}`);await W(80);
  ok(L1.length===4&&h1===1&&a2.i===0&&son(b).find(p=>p.h)?.i===0,'kopup dönme','yer ve kuruculuk geri gelir');
  kes(c);await W(2000);ok(son(b).length===3,'dönmeyen','yeri boşalır');d.s.close(1000);await W(80);ok(son(b).length===2,'çıkan','yeri hemen boşalır');
  const bos=(await(await fetch(`http://127.0.0.1:${P}/`)).text());ok(JSON.parse(bos).oda===2&&!bos.includes(a.k),'durum sayfası','kod vermez');
  x.s.close(1000);await W(800);ok(srv.lobi.odalar.size===1,'boş oda','kendiliğinden kapanır');
  const z=await gir('yeni=1','https://baska.test'),y=[];for(let i=0;i<4;i++)y.push((await gir('k=QQQQ'+i)).t);const v=await gir('k=QQQQ9',site,'b');ok(z.t==='ret'&&y.join()==='yok,yok,yok,mesgul'&&v.t==='yok','koruma','başka site giremez, kod denemesi kişi başına sınırlı');
  for(const p of[a2,b])p.s.close();srv.closeAllConnections?.();srv.close()}

if(bad.length){console.error('\nBaşarısız: '+bad.join(', '));process.exit(1)}
console.log('\nHepsi geçti');process.exit(0);
