// Tek komutla bütün görüntüsüz testler: npm test
// Fizik, 6 rotada yapay zekâ yarışı ve depodaki sıkıştırılmış haritaların güncelliği. Sınır aşılırsa 1 ile çıkar.
import {tavlaTest} from './test-tavla.mjs';
import {bilardoTest} from './test-bilardo.mjs';
import {TEMA,SATIR,puanla,sonraki} from '../src/oyun/drip-kural.js';
import {rastgele} from '../src/karakter.js';
import {KAYNAK} from '../src/oyun/kaynak-veri.js';
import {execFile} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {promisify} from 'node:util';
import {STEPS,karar} from '../src/dynres.js';
import {AY,kod,tusVer,tusSifirla,tusYaz} from '../src/ayar.js';
import {ac,kisa,sikistir} from '../src/skor.js';
import {GUN,ILK,agir,gok,nadir,ortak,sirada,yazi} from '../src/saat.js';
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
// Blender'dan gelen binalar campus.json'daki sıraya bağlıdır: bina eklenip çıkarılırsa cephe yanlış binaya oturur
const bas=f=>{const b=gunzipSync(readFileSync(new URL('public/m/'+f,root)));return JSON.parse(b.subarray(4,4+b.readUInt32LE(0)))};
{const L=bas('bina.z').b.filter(q=>q.b>=0),kayik=L.filter(q=>{const o=camp.buildings[q.b]?.o;return!o||!q.P.every(p=>o.some((r,i)=>{const e=o[(i+1)%o.length],u=e[0]-r[0],v=e[1]-r[1],t=Math.max(0,Math.min(1,((p[0]-r[0])*u+(p[1]-r[1])*v)/(u*u+v*v||1)));return Math.hypot(r[0]+u*t-p[0],r[1]+v*t-p[1])<.2}))});ok(L.length>0&&!kayik.length,'bina.z',kayik.length?`${kayik.length} bina yerinde değil: ${kayik.map(q=>q.b)}`:L.length+' bina yerinde')}
{const p=bas('parca.z').p,eksik=p.filter(q=>q.k===0&&!p.some(r=>r.ad===q.ad&&r.k===1)),agir=p.filter(q=>q.i[1]/3>1500);ok(!eksik.length&&!agir.length,'parca.z',p.length/2+' parça, uzak hâlleri var, hepsi 1500 üçgenin altında')}

console.log('Tavla');
{const t=tavlaTest();ok(!t.bad.length,'kurallar',t.bad.length?t.bad.join('; '):t.ne)}

console.log('Bilardo');
{const t=bilardoTest();ok(!t.bad.length,'fizik ve kurallar',t.bad.length?t.bad.join('; '):t.ne)}

console.log('Drip check');
for(const T of TEMA){let az=101,en=0,bozuk=0;for(let i=0;i<150;i++){const L=rastgele();for(let k=0;k<24;k++){const[q]=SATIR[Math.random()*SATIR.length|0];const e=puanla(L,T).s,o=L[q];L[q]=sonraki(L,q,1);const s=puanla(L,T).s;if(!(s>=0&&s<=100))bozuk++;az=Math.min(az,s);en=Math.max(en,s);if(s<e)L[q]=o}}ok(!bozuk&&en>=80&&az<50,T.ad,`en düşük ${az}, en yüksek ${en}`)}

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
{ok(agir(12)==='day'&&agir(19)==='sunset'&&agir(0)==='night'&&agir(4.9)==='night'&&agir(6.45)==='sunset'&&agir(23.99)==='night'&&Object.entries(ILK).every(([k,s])=>gok(s).a===k&&!gok(s).b),'gökler','gündüz, akşam, gece, sabah');
  {const v=s=>{const g=gok(s),o={day:0,sunset:0,night:0};o[g.a]=1-g.m;if(g.b)o[g.b]+=g.m;return o};let m=0;for(let s=0;s<24;s+=.005){const a=v(s),b=v(s+.005);for(const k in a)m=Math.max(m,Math.abs(a[k]-b[k]))}ok(m<.01,'gök geçişi',`saatte sıçrama yok, en hızlı adım ${m.toFixed(4)}`)}
  ok(Math.abs(ortak(GUN*500)-12)<1e-9&&GUN===1800,'gün uzunluğu','30 dakika');
  ok(yazi(9.5)==='09:30'&&yazi(23.999)==='23:59'&&yazi(24)==='00:00'&&Math.abs(sirada(21.5).kalan-7.5)<1e-9,'saat yazısı','09:30, 23:59, 00:00');
  let y=0,bas=0,on=0;const N=GUN*200;for(let t=0;t<N;t++){const v=nadir(1.76e9+t)>0?1:0;y+=v;if(v&&!on)bas++;on=v}ok(y/N>.05&&y/N<.12&&bas>=199&&bas<=201,'seyrek yağmur',`sürenin %${(100*y/N).toFixed(1)}'i, 200 oyun gününde ${bas} kez`)}

// aşağıdaki dosyalar three.js'i de çağırır: tarayıcı olmadığı için boş bir tuval verilir
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const {Car,Colliders,SPECS,carVsCar}=await import('../src/car/physics.js'),{Park}=await import('../src/car/park.js'),{darbe,hasarKur,hasarOku,hasarSoguma,hasarTop,hasarYaz}=await import('../src/car/hasar.js');
const {ODUL,hafta,isle,kalan:kalanH,secim,tarih}=await import('../src/hafta.js'),{konusmalar,serpistir}=await import('../src/music.js');
const DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},H=1/240,arac=(k,x,z=0,psi=0)=>{const c=new Car(SPECS[k],DUZ);c.place(x,z,psi);return c};

console.log('İtme ve hasar');
{const it=(x,hb,gaz,v=0)=>{const a=arac('sahmeran',x),b=arac('i20',0);a.vx=v;b.in.hb=hb;for(let i=0;i<960;i++){a.in.thr=gaz;a.step(H);b.step(H);carVsCar(a,b)}return b.x},bos=it(-4.4,0,1),fren=it(-4.4,1,1),az=it(-4.4,0,.25),vur=it(-6,1,0,10);
  ok(bos>15&&fren>10&&fren<bos,'dayanıp itme',`4 sn'de ${bos.toFixed(1)} m, el freniyle ${fren.toFixed(1)} m`);ok(az>2,'hafif gazla itme',az.toFixed(1)+' m');ok(vur>5,'36 km/s çarpma',`el freni çekili araç ${vur.toFixed(1)} m gider`);
  const d=arac('i20',0);for(let i=0;i<960;i++)d.step(H);ok(Math.hypot(d.x,d.z)<.001,'dokunulmayan araç','yerinde durur');
  const ga=arac('sahmeran',4.4),gb=arac('i20',0);gb.in.hb=1;for(let i=0;i<960;i++){ga.in.brk=1;ga.step(H);gb.step(H);carVsCar(ga,gb)}ok(gb.x<-3,'geri viteste itme',`4 sn'de ${(-gb.x).toFixed(1)} m`);
  const YK={surface:(x,z,h,o)=>{o.y=-x*.07;o.m=0;return o}},y=[0,4.3,8.6].map(x=>{const c=new Car(SPECS.i20,YK);c.place(x,0,0);return c});for(let i=0;i<240*6;i++){for(const c of y)c.step(H);carVsCar(y[0],y[1]);carVsCar(y[1],y[2])}const y0=y[2].x;for(let i=0;i<960;i++){for(const c of y)c.step(H);carVsCar(y[0],y[1]);carVsCar(y[1],y[2])}ok(Math.abs(y[2].x-y0)<.001,'yokuşta dayanan üç araç','birbirini itip kaymaz');
  const col=new Colliders(),L=[{kind:'sedan',x:0,z:0,psi:0},{kind:'party',x:0,z:30,psi:0}].map(l=>({...l,m:{clone(){return this},compose(){},copy(){}}})),n0=col.n,p=new Park(col,DUZ,L,null);
  const sur=(z,sn)=>{const a=arac('sahmeran',-5,z);for(let i=0;i<240*sn;i++){a.in.thr=1;a.in.steer=0;a.step(H);col.resolve(a);for(const l of p.A)carVsCar(a,l.p);p.adim(H);if(i%4===0)p.kare(1/60)}return a};let g=0;p.durdu=l=>{g=p.satir(l)};
  sur(0,3);const x=L[0].x;for(let i=0;i<240*6;i++){p.adim(H);if(i%4===0)p.kare(1/60)}ok(x>4&&!p.A.length&&L[0].o?.length===2&&g[1]===Math.round(L[0].x*100)/100,'park etmiş araç',`${L[0].x.toFixed(1)} m gider, durunca yeniden sabitlenir`);
  sur(30,2);ok(L[1].x===0&&!L[1].p,'festival aracı','yerinden oynamaz');
  p.koy(0,3,1,.2);for(let i=0;i<120;i++)p.kare(1/60);p.koy(9,1,1,1);p.koy(0,NaN,1,1);ok(Math.abs(L[0].x-3)<.05&&!p.H.length&&L[0].o.length===2,'ağdan gelen yer','kayarak yerleşir, bozuk satır atlanır');
  p.sifirla();ok(L[0].x===0&&L[0].o.length===2,'yeni oyun','araçlar ilk yerine döner');
  const h=hasarKur(arac('sahmeran',0));darbe(h,2.2,0,1.5);const az2=hasarTop(h.has);darbe(h,2.2,-.7,9);const s=hasarYaz(h.has);ok(az2===0&&h.has[0]>h.has[1]&&h.has[4]===0&&h.has[5]===0&&/^\d{6}$/.test(s)&&hasarYaz(hasarOku(s))===s,'hasar bölgesi',`ön sola 32 km/s: ${s}, 5 km/s iz bırakmaz`);
  const o=h.has[0];darbe(h,2.2,-.7,9);const ayni=h.has[0]===o;hasarSoguma(h,1);darbe(h,2.2,-.7,9);ok(ayni&&h.has[0]>o,'aynı çarpışma','bir kez sayılır, ikincisi üstüne biner')}

console.log('Haftanın yarışı ve RadyoSU');
{const A=Object.keys(SPECS),R=camp.routes.map(r=>({...r,len:r.len??3000})),t=Date.UTC(2026,11,25,12),h=hafta(t),sn=Date.UTC(2026,11,27,20,59,59);
  ok(tarih(h)==='21-27 Aralık'&&hafta(sn).no===h.no&&hafta(sn+1000).no===h.no+1&&tarih(hafta(sn+1000))==='28 Aralık - 3 Ocak','hafta sınırı','pazartesi 00.00, Türkiye saati');ok(kalanH(h,t)==='2 gün kaldı'&&kalanH(h,h.bit-5*36e5)==='5 saat kaldı'&&kalanH(h,h.bit-1)==='1 dakika kaldı','kalan süre','gün, saat, dakika');
  let ust=0,yemek=0,bozuk=0,on=null;const rs=new Set(),cs=new Set(),gk=new Set();for(let i=0;i<520;i++){const s=secim(h.no+i,R,A);rs.add(s.route);cs.add(s.car);gk.add(s.sky);if(R[s.route].laps)yemek++;if(on&&(on.route===s.route||on.car===s.car))ust++;if(s.laps<2||s.laps>4||JSON.stringify(s)!==JSON.stringify(secim(h.no+i,R,A)))bozuk++;on=s}
  ok(!ust&&!yemek&&!bozuk&&rs.size===R.filter(r=>!r.laps).length&&cs.size===A.length&&gk.size===3,'520 hafta',`${rs.size} rota, ${cs.size} araç; art arda aynısı gelmez, herkeste aynı`);
  let[k,o1]=isle(null,5,3,100);const[k2,o2]=isle(k,5,1,99),[k3,o3]=isle(k2,5,2,80),[k4,o4]=isle(k3,6,1,90);ok(o1===ODUL[2]&&o1+o2===ODUL[0]&&o3===0&&k3.p===1&&k3.t===99&&o4===ODUL[0]&&k4.n===1,'ödül','haftada bir kez, iyileşince farkı ödenir');
  const L=serpistir(['a','b','c'],['X','Y'],2);ok(L.join('').startsWith('abXcaY')&&!/[XY][XY]/.test(L.join(''))&&L.at(-1)>'W'&&serpistir(['a'],[],2).join()==='a','yayın sırası','iki şarkıda bir konuşma, konuşmasız da çalar');
  const y=JSON.parse(readFileSync(new URL('public/radyosu/liste.json',root)));ok(konusmalar({liste:[{f:'../x.m4a',d:3},{f:'a.mp3',d:3},{f:'a.m4a'},{f:'iyi.m4a',d:3}]}).length===1&&konusmalar(null).length===0,'yayın listesi','bozuk satır atlanır');ok(konusmalar(y).length===y.liste.length&&y.liste.every(q=>existsSync(new URL('public/radyosu/'+q.f,root))),'public/radyosu',y.liste.length+' kayıt, dosyaları yerinde')}

console.log('Akıllı çözünürlük');
// yapay ekran kartları: sabit yük + piksel yükü (ms, tam boyda); 60 sn oynanınca nerede durur, kaç kez değişir
for(const[ad,f,p,en,encok]of[['güçlü kart',2,5,0,0],['sınırda kart',5,13,1,3],['zayıf kart',16,34,3,3]]){const st={i:0};let n=0;for(let t=0;t<60;t+=.4){const s=STEPS[st.i];if(karar(st,(f+p*s*s)*(1+.04*Math.sin(t*7)),.4,t))n++}ok(st.i>=en&&(en>0||st.i===0)&&n<=encok,ad,`ölçek ${STEPS[st.i]}, ${n} değişim (en çok ${encok})`)}

console.log('Birlikte oyun: bu bilgisayardan açılan oda');
{const R=room(),srv=createServer((q,r)=>r.end(R.info(q)));R.bind(srv);await new Promise(r=>srv.listen(0,'127.0.0.1',r));const u=`http://127.0.0.1:${srv.address().port}/`,sor=async h=>JSON.parse(await(await fetch(u,{headers:h})).text()),ev=await sor({}),dis=await sor({'cf-connecting-ip':'203.0.113.9'});
  ok(ev.code===R.code&&!ev.need&&dis.need&&!dis.code,'tünelden gelen','kodu göremez, kod sorulur');
  {const ac=()=>new Promise((r,no)=>{const w=new WebSocket(u.replace('http','ws')+'mp',{headers:{origin:u.slice(0,-1)}});w.L=[];w.onmessage=e=>w.L.push(JSON.parse(e.data));w.onopen=()=>r(w);w.onerror=no}),bek=t=>new Promise(r=>setTimeout(r,t)),a=await ac(),b=await ac(),yaz=(w,m)=>w.send(JSON.stringify({t:'yaz',m}));yaz(a,'adsiz');a.send(JSON.stringify({t:'hi',n:'Ali'}));b.send(JSON.stringify({t:'hi',n:'Ece'}));yaz(a,'  mer\u202ehaba\n ');yaz(a,'x'.repeat(400));yaz(a,'   ');for(let i=0;i<9;i++)yaz(a,'s'+i);for(const L of[[[3,1.5,2,.1]],[[1,2,3]],[['x',1,2,3]],[],Array(41).fill([1,1,1,1])])a.send(JSON.stringify({t:'park',L}));await bek(250);
    const Y=b.L.filter(m=>m.t==='yaz');ok(Y[0]?.m==='mer haba'&&Y[1]?.m.length===160&&Y.length===5&&a.L.filter(m=>m.t==='yaz').length===5,'sohbet','temizlenir, 160 harfte kesilir, hız sınırı var');const K=b.L.filter(m=>m.t==='park');ok(K.length===1&&K[0].L[0].join()==='3,1.5,2,0.1'&&!a.L.some(m=>m.t==='park'),'itilen araçlar','diğer oyunculara gider, bozuk ileti gitmez');a.close();b.close()}srv.close();srv.closeAllConnections?.();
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

console.log('Kaynaklar');
{const t=n=>new Set(KAYNAK.map(k=>k[n])).size===KAYNAK.length,eksik=KAYNAK.filter(k=>!k.ad||!k.kim||!(/^[\w-]{11}$/.test(k.yt||'')&&k.dk||/^https:\/\//.test(k.url||'')&&(k.ozet?.length||k.abs))),uzun=KAYNAK.filter(k=>k.ozet&&k.ozet.flat().join(' ').length<600);
  ok(t('id')&&t('ad')&&!eksik.length,'liste',eksik.map(k=>k.id).join(', ')||`${KAYNAK.length} kaynak, hepsi tam`);ok(!uzun.length,'özetler',uzun.map(k=>k.id+' çok kısa').join(', ')||'bölüm bölüm, aslına bağlantı var')}

if(bad.length){console.error('\nBaşarısız: '+bad.join(', '));process.exit(1)}
console.log('\nHepsi geçti');process.exit(0);
