// Tek komutla bütün görüntüsüz testler: npm test
// Fizik, 6 rotada yapay zekâ yarışı ve depodaki sıkıştırılmış haritaların güncelliği. Sınır aşılırsa 1 ile çıkar.
import {tavlaTest} from './test-tavla.mjs';
import {Denge} from '../src/oyun/ip-kural.js';
import {TEMA,SATIR,puanla,sonraki} from '../src/oyun/drip-kural.js';
import {KAYNAK} from '../src/oyun/kaynak-veri.js';
import {gorevTest} from './test-gorev.mjs';
import {tepsiTest} from './test-tepsi.mjs';
import {direksiyonTest} from './test-direksiyon.mjs';
import {girdiTest} from './test-girdi.mjs';
import {cekisTest} from './test-cekis.mjs';
import {aynaTest} from './test-ayna.mjs';
import {yikimTest} from './test-yikim.mjs';
import {motorTest} from './test-motor.mjs';
import {savrulmaTest} from './test-savrulma.mjs';
import {parcacikTest} from './test-parcacik.mjs';
import {execFile} from 'node:child_process';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {promisify} from 'node:util';
import {STEPS,karar} from '../src/goruntu/dynres.js';
import {AY,kod,tusVer,tusSifirla,tusYaz} from '../src/ayar.js';
import {Skor,ac,kisa,sikistir} from '../src/skor.js';
import {SKIES} from '../src/world/gok.js';
import {GUN,ILK,SABIT,YOGUN,agir,gok,nadir,ortak,sirada,yazi,yogun} from '../src/saat.js';
import {DERECE,KURAL,Stil,TUR} from '../src/stil/stil.js';
import {BOLGE,KAMERA,Yerler,yerel} from '../src/stil/stil-yer.js';
import {LISTE,TELEFON} from '../src/ses/sesler.js';
import {ONEKLER,SURUM,YERLER,kayitAc} from '../src/kayit.js';
import {PARA0,bakiye,islem,tl} from '../src/para.js';
import {Karne,ZORUNLU} from '../src/oyun/oyun.js';
import {Exam} from '../src/oyun/exam.js';
import {devamOku} from '../src/devam.js';
import {ADIM,IPUCU,Rehber} from '../src/rehber.js';
import {adresBul} from './tunel.mjs';
import {createServer} from 'node:http';
import {room} from './mp.mjs';
import {Net,durusYaz,itilir,itilmis} from '../src/net.js';
import {A,YEDEK} from '../src/world/durus.js';
import {heroGeo} from '../src/world/hero.js';
import {OPT,acik,ilk,oku as krOku,rastgele,yaz} from '../src/karakter/karakter.js';
import {odaSunucu} from './oda.mjs';
import {blenderBul,oku,ozet} from './bina.mjs';
import {binaNode} from './binalar.mjs';
import {elenen,hakemKarar,kapi} from '../src/eleme.js';
import {GAR,KAPI,garUzak} from '../src/world/garaj-yer.js';
import {ROTA,ekle,kisa as kisaS,temiz} from './skor.mjs';
const run=promisify(execFile),root=new URL('..',import.meta.url),bad=[];
const ok=(c,ad,ne)=>{console.log((c?'  tamam  ':'  HATA   ')+ad+': '+ne);if(!c)bad.push(ad)};
const sim=async(a,h='')=>(await run(process.execPath,['tools/test-sim.mjs',String(a),h],{cwd:root,timeout:300000})).stdout;
const num=(s,re)=>{const m=s.match(re);return m?+m[1]:NaN};

console.log('Haritalar');
// masaüstü de sıkıştırılmış haritayı açar: harita değişip build-mobile.py unutulursa oyun eskisini gösterir
const camp=JSON.parse(readFileSync(new URL('public/campus.json',root)));
// map.z içinde yükseklikler satır ve sütun farkı olarak durur (src/world/index.js heights ile aynı)
const topla=(b,m)=>{const[o,n]=m.H,nx=m.box[2]/m.cell+1,p=b.slice(o,o+n*2),h=new Int16Array(n);for(let i=0;i<n;i++)h[i]=p[i]|p[n+i]<<8;for(let i=nx;i<n;i++)h[i]+=h[i-nx];for(let i=0;i<n;i++)if(i%nx)h[i]+=h[i-1];b.set(new Uint8Array(h.buffer),o);return b};
for(const n of['map','guney']){const z=readFileSync(new URL(`public/m/${n}.z`,root)),b=readFileSync(new URL(`public/${n}.bin`,root));const u=Buffer.from(gunzipSync(z));if(n==='map')topla(u,camp);ok(u.equals(b),n+'.z',u.equals(b)?'güncel':'eski kalmış, çalıştır: python3 tools/build-mobile.py')}
// Yaya yolu yana yatmaz (#23): zemin düzeltilirken yolun iki kenarı farklı düzlüklere bağlanabiliyor. Bina içi, merdiven ve havuz kıyısı sayılmaz
{const b=readFileSync(new URL('public/map.bin',root)),[o,n]=camp.H,[X0,Y0,GX,GY]=camp.box,C=camp.cell,NX=GX/C+1,H=new Int16Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+n*2));
  const h=(x,y)=>{const u=(x-X0)/C,v=(Y0+GY-y)/C,i=u|0,j=v|0,a=u-i,c=v-j,k=j*NX+i;return((H[k]*(1-a)+H[k+1]*a)*(1-c)+(H[k+NX]*(1-a)+H[k+NX+1]*a)*c)/500},ic=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
  const uz=(x,y,P)=>Math.min(...P.slice(1).map((q,i)=>{const r=P[i],u=q[0]-r[0],v=q[1]-r[1],t=Math.max(0,Math.min(1,((x-r[0])*u+(y-r[1])*v)/(u*u+v*v||1)));return Math.hypot(r[0]+u*t-x,r[1]+v*t-y)})),BM=[110,18]/* büyük merdivenin altı ve yanı: yol çizgisi basamakları enine keser */,yatik=[];let say=0;
  for(const[i,f]of camp.foot.entries())if(f.k!=='steps')for(let k=1;k<f.p.length;k++){const[a,c]=[f.p[k-1],f.p[k]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<1)continue;const u=(c[0]-a[0])/l,v=(c[1]-a[1])/l,w=f.w*.45;
    for(let t=.5;t<l;t++){const x=a[0]+u*t,y=a[1]+v*t,e=Math.abs(h(x-v*w,y+u*w)-h(x+v*w,y-u*w))/(2*w);say++;if(e>.2&&Math.hypot(x-BM[0],y-BM[1])>9&&!camp.buildings.some(q=>ic(x,y,q.o))&&!camp.stair.some(q=>uz(x,y,q.p)<2.5)&&!camp.water.some(q=>uz(x,y,q.p)<w+2))yatik.push([e,i,x,y])}}
  yatik.sort((a,c)=>c[0]-a[0]);const y=yatik[0];ok(say>5000&&!y,'yaya yolları',y?`yana yatıyor: ${yatik.length} m, en çok %${(y[0]*100).toFixed(0)}, yol ${y[1]}, yeri ${y[2].toFixed(0)},${y[3].toFixed(0)}`:'yana yatan yok');
  // büyük merdivenin dibi (#71): meydan basamağa çukurlaşmadan gelir, tepedeki meydan tenteli köşeye kadar aynı düzlükte
  {const[a,b]=camp.stair.find(q=>Math.hypot(q.p[0][0]-101.07,q.p[0][1]-17.24)<.5)?.p||[[0,0,0],[1,0,0]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;let alt=0,ust=0;for(let d=.5;d<8;d+=.5)for(let e=-6;e<=6;e++)alt=Math.max(alt,Math.abs(h(a[0]-u*d-v*e,a[1]-v*d+u*e)+26-a[2]));for(const[x,y]of[[118,20],[128,12],[136,10],[140,6],[142,4],[143,9]])ust=Math.max(ust,Math.abs(h(x,y)+26-32.35));
    ok(alt<.3&&ust<.08,'Üniversite Merkezi meydanları',`merdivenin dibi en çok ${(alt*100).toFixed(0)} cm, üstü ${(ust*100).toFixed(0)} cm oynuyor`)}
  // FENS'in kuzeyi (#72): girişin önü zemin kat kotunda düz, çatılı yolun geldiği doğu ucu bir kat yukarıda. Çim yeniden kapıya doğru tepe yaparsa hol toprağa gömülür
  {const N=(t,d)=>h(88.6-.9606*t-.2778*d,-54.2-.2778*t+.9606*d)+26;let on=0,ust=0;for(let t=16;t<=44;t+=2)for(const d of[-2,0,3,6])on=Math.max(on,Math.abs(N(t,d)-25.8));for(const t of[2,4,6])ust=Math.max(ust,Math.abs(N(t,-1.5)-29.45));ok(on<.35&&ust<.15,"FENS'in önü",`giriş ${(on*100).toFixed(0)} cm, doğu ucu ${(ust*100).toFixed(0)} cm oynuyor`)}
  // FASS (#73): FENS'ten gelen çatılı yol, kuzeydoğu girişi ve doğu şeridi 23 m'de düz; kuzey ve batı revağının önü zemin kat kotunda. a güney cephesi boyunca doğuya, b kuzeye
  {const F=(a,b)=>h(-54.5+.9573*a-.2904*b,-175.3+.289*a+.9569*b)+26;let ust=0,alt=0;for(const a of[72,76,80,84])for(const b of[58,66,72,76])ust=Math.max(ust,Math.abs(F(a,b)-23));for(let a=2;a<=54;a+=4)for(const b of[76.5,80,84])alt=Math.max(alt,Math.abs(F(a,b)-(17.1+a*(a<30.4?.0296:.026))));ok(ust<.3&&alt<.35,"FASS'ın önü",`üst düzlük ${(ust*100).toFixed(0)} cm, kuzey revağı ${(alt*100).toFixed(0)} cm oynuyor`)}}
// Blender'dan gelen binalar campus.json'daki sıraya bağlıdır: bina eklenip çıkarılırsa cephe yanlış binaya oturur
const bas=f=>{const b=gunzipSync(readFileSync(new URL('public/m/'+f,root)));return JSON.parse(b.subarray(4,4+b.readUInt32LE(0)))};
const yerinde=q=>{const o=camp.buildings[q.b]?.o;return!!o&&q.P.every(p=>o.some((r,i)=>{const e=o[(i+1)%o.length],u=e[0]-r[0],v=e[1]-r[1],t=Math.max(0,Math.min(1,((p[0]-r[0])*u+(p[1]-r[1])*v)/(u*u+v*v||1)));return Math.hypot(r[0]+u*t-p[0],r[1]+v*t-p[1])<.2}))};
// kendi dosyası olan bina aşağıda denetlenir: oyunda onunki bina.z'dekinin yerine geçer, tabanı da onunla değişebilir
{const K=new URL('public/m/bina/',root),kendi=new Set(existsSync(K)?readdirSync(K).filter(f=>f.endsWith('.z')).map(f=>oku(new URL(f,K)).J.b[0].b):[]),L=bas('bina.z').b.filter(q=>q.b>=0),kayik=L.filter(q=>!kendi.has(q.b)&&!yerinde(q));ok(L.length>0&&!kayik.length,'bina.z',kayik.length?`${kayik.length} bina yerinde değil: ${kayik.map(q=>q.b)}`:L.length+' bina yerinde')}
// Kendi dosyası olan binalar (npm run bina <ad>): .blend değişip aktarma unutulursa oyun eskisini gösterir
{const K=new URL('public/m/bina/',root),D=existsSync(K)?readdirSync(K).filter(f=>f.endsWith('.z')).map(f=>f.slice(0,-2)):[],sira=new Map,kotu=[];
  for(const ad of D)try{const{J,V,F,bas}=oku(new URL(ad+'.z',K)),b=J.b[0],y=existsSync(new URL(`blender/${ad}.blend`,root));if(!y)kotu.push(`${ad}: blender/${ad}.blend yok`);else if(J.kaynak!==ozet(ad))kotu.push(`${ad}: .blend değişmiş, çalıştır: npm run bina ${ad}`);
    if(b.b>=0&&!yerinde(b))kotu.push(ad+': yerinde değil');if(b.b>=0&&sira.has(b.b))kotu.push(`${ad} ile ${sira.get(b.b)} aynı bina`);sira.set(b.b,ad);if(J.b.length!==1||F.length!==J.nf*2||V.length!==J.nv*3||bas[0]!==0)kotu.push(ad+': dosya bozuk')}catch(e){kotu.push(`${ad}: ${e.message}`)}
  ok(!kotu.length,'bina klasörü',kotu.length?kotu.join('; '):D.length?D.length+' bina kendi dosyasından, hepsi güncel':'henüz kendi dosyası olan bina yok')}
// tools/build-routes.mjs oyunun kodunu Vite olmadan açar; Vite'a özgü bir içe aktarma onu sessizce bozar
binaNode();const[bufe,yeni]=await Promise.all(['kiosks','yeni'].map(f=>import(`../src/world/${f}.js`).catch(e=>e)));ok(bufe.COFFY&&yeni.yeniBilgi,'düz Node',bufe.COFFY&&yeni.yeniBilgi?'oyunun bina kodu Vite olmadan da açılıyor':'oyunun bina kodu açılmıyor, build-routes.mjs çalışmaz: '+(yeni.message||bufe.message));
// Coffy büfesinin tabanı iki yerde yazılı: harita (tools/build-map.py) ve büfenin ışığı, çalışanı, satış yeri (src/world/kiosks.js)
{const P=camp.buildings.find(b=>b.n==='Coffy')?.o||[],u=Math.max(...(bufe.COFFY?.o||[[1e3,1e3]]).map(q=>Math.min(99,...P.map(p=>Math.hypot(p[0]-q[0],p[1]-q[1])))));ok(P.length===4&&u<.03,'Coffy büfesi',u<.03?'haritadaki yeriyle aynı':`haritadaki yerinden ${u.toFixed(2)} m farklı`)}
// Revaklı bina ("Carpisma" nesnesi): çevresi kapıların durduğu çizgi, öteki halkalar serbest ayak. Yaya tarifi (yaya.z) ayakların içinden geçmemeli
{const y=JSON.parse(gunzipSync(readFileSync(new URL('public/m/yaya.z',root))).toString()),N=i=>[y.n[i*2]/10,y.n[i*2+1]/10],kotu=[];let ayak=0;
  const K=new URL('public/m/bina/',root);for(const f of readdirSync(K).filter(f=>f.endsWith('.z'))){const b=oku(new URL(f,K)).J.b[0];for(const h of(b.ic||[]).slice(1)){ayak++;const x=h.map(p=>p[0]),z=h.map(p=>p[1]),k=[Math.min(...x)-.3,Math.min(...z)-.3,Math.max(...x)+.3,Math.max(...z)+.3];
    for(let i=0;i<y.e.length;i+=3){const a=N(y.e[i]),c=N(y.e[i+1]),u=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let s=0;s<=u;s+=.1){const p=[a[0]+(c[0]-a[0])*s/u,a[1]+(c[1]-a[1])*s/u];if(p[0]<k[0]||p[0]>k[2]||p[1]<k[1]||p[1]>k[3])continue;
      if(h.some((q,j)=>{const w=h[(j+1)%h.length],dx=w[0]-q[0],dy=w[1]-q[1],t=Math.max(0,Math.min(1,((p[0]-q[0])*dx+(p[1]-q[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-q[0]-dx*t,p[1]-q[1]-dy*t)<.3})){kotu.push(`${f} (${p.map(v=>v.toFixed(0)).join(', ')})`);break}}}}}
  ok(!kotu.length,'yaya tarifi ve serbest ayaklar',kotu.length?'içinden geçiyor: '+kotu.join('; '):ayak+' ayak, hiçbirine değmiyor')}
// blender/oyun: oyunda bilerek farklı duran binaların değişikliği, her aktarmada yeniden uygulanır
{const K=new URL('blender/oyun/',root),D=existsSync(K)?readdirSync(K).filter(f=>f.endsWith('.z')):[],kotu=D.filter(f=>{try{const{J,F,V}=oku(new URL(f,K));return!existsSync(new URL('blender/'+f.replace(/z$/,'blend'),root))||F.length!==J.nf*2||V.length!==J.nv*3||!Array.isArray(J.camCik)}catch{return true}});ok(!kotu.length,'oyuna özel değişiklik',kotu.length?'bozuk: '+kotu.join(', '):D.length+' bina')}
{const F=o=>{const V=new Set(Object.entries(o).flatMap(([k,v])=>[k,...v.map(x=>k+'/'+x+'/blender.exe')]));return{var_:p=>V.has(p),liste:p=>o[p]||[]}},W='C:/Program Files/Blender Foundation',b=(platform,env,dosya)=>blenderBul({platform,env,...F(dosya)});
  ok(b('win32',{},{[W]:['Blender 5.2','Blender 5.10','Blender 4.5']})===W+'/Blender 5.10/blender.exe'&&b('win32',{Path:'C:/x;D:/b'},{'D:/b/blender.exe':[]})==='D:/b/blender.exe'&&b('linux',{PATH:'/usr/local/bin:/usr/bin'},{'/usr/bin/blender':[]})==='/usr/bin/blender'&&b('linux',{},{'/snap/bin/blender':[]})==='/snap/bin/blender'&&b('darwin',{HOME:'/U/a'},{'/U/a/Applications/Blender.app/Contents/MacOS/Blender':[]})?.startsWith('/U/a/')&&b('linux',{},{})===undefined,'Blender\'ı bulma','Windows, Linux ve Mac yerleri')}
{const p=bas('parca.z').p,eksik=p.filter(q=>q.k===0&&!p.some(r=>r.ad===q.ad&&r.k===1)),agir=p.filter(q=>q.i[1]/3>1500);ok(!eksik.length&&!agir.length,'parca.z',p.length/2+' parça, uzak hâlleri var, hepsi 1500 üçgenin altında')}

console.log('Tavla');
{/* sınavı baştan sona oynar: doğru şıkka tam zamanında basan geçer, hiç basmayan kalır; ikisinde de sınav kapanır */const oyna=bas=>{const ses=[];let son=null;const e=new Exam({exam(){},examMark(){},examRing(){}},{cal:a=>ses.push(a)},f=>son=f);e.start();for(let i=0;i<9000&&!e.fin;i++){e.step(.02);if(bas&&e.k&&!e.k.trap&&!e.done&&e.t>=e.T)e.key('ABCD'[e.k.a])}return{son,ses:ses.at(-1)}};
  let g,k,h='';try{g=oyna(1);k=oyna(0)}catch(e){h=e.message}ok(!h&&g.son?.ok&&g.ses==='kazan'&&k.son?.ok===false&&k.ses==='kaybet','final sınavı',h||`geçen ${g.son?.s}, kalan ${k.son?.s}; ikisinde de sınav bitiyor`)}
{const t=tavlaTest();ok(!t.bad.length,'kurallar',t.bad.length?t.bad.join('; '):t.ne)}

console.log('İp');
{let t=11;const R=()=>(t=t*16807%2147483647)/2147483647,yuru=f=>{let n=0;for(let i=0;i<200;i++){const g=new Denge(10.9,R);let r=null;while(!r&&g.t<90)r=g.adim(1/60,f(g),true);if(r==='son')n++;const p=g.puan(r==='son');if(!(p>=0&&p<=100)||r!=='son'&&p>=60)return-1}return n/200},a=yuru(()=>0),b=yuru(g=>{const q=g.d+.35*g.v;return q>.2?-1:q<-.2?1:0});ok(a>=0&&a<.02,'dokunmadan karşıya geçilmez',(a*100).toFixed(0)+'%');ok(b>.95,'dengeyi tutan geçer',(b*100).toFixed(0)+'%')}


console.log('Drip check');
for(const T of TEMA){let az=101,en=0,bozuk=0;for(let i=0;i<150;i++){const L=rastgele();for(let k=0;k<24;k++){const[q]=SATIR[Math.random()*SATIR.length|0];const e=puanla(L,T).s,o=L[q];L[q]=sonraki(L,q,1);const s=puanla(L,T).s;if(!(s>=0&&s<=100))bozuk++;az=Math.min(az,s);en=Math.max(en,s);if(s<e)L[q]=o}}ok(!bozuk&&en>=80&&az<50,T.ad,`en düşük ${az}, en yüksek ${en}`)}
console.log('Tepsi');
tepsiTest(ok);
aynaTest(ok,camp);

console.log('Görev motoru');
gorevTest(ok);

console.log('Fizik');
{const[s,i]=await Promise.all([sim('fizik'),sim('fizik','islak')]),a=num(s,/0-100: ([\d.]+)/),f=num(s,/fren: ([\d.]+)/),y=num(s,/ivme: ([\d.]+)/);
  ok(a>3.8&&a<4.9,'0-100',a+' sn (3,8-4,9)');ok(f>33&&f<42,'fren 100-0',f+' m (33-42)');ok(y>1&&y<1.25,'yanal ivme',y+' g (1,00-1,25)');
  const k=num(i,/fren: ([\d.]+)/),q=num(i,/ivme: ([\d.]+)/);ok(k>f*1.12&&k<f*1.45,'ıslak yolda fren',k+' m (kurudan %12-45 uzun)');ok(q<y*.9&&q>y*.65,'ıslak yolda ivme',q+' g (kurunun %65-90\'ı)')}

{const L=JSON.parse(await sim('tas'));ok(L.length>0&&L.every(q=>q.tas>.93&&!q.ters),'geçit zeminleri',L.length+' yer, taş payı en az %'+(Math.min(...L.map(q=>q.tas))*100).toFixed(0))}
{const L=JSON.parse(await sim('saha'));ok(L.length===2&&L.every(q=>q.egri<12&&q.yol<4),'spor sahaları',L.map(q=>`en çok ${q.egri.toFixed(0)} cm eğri, yanındaki yol ${q.yol.toFixed(1)} cm oynadı`).join('; '))}
{const d=JSON.parse(await sim('drift'));ok(d.kisa.sn>4&&d.kisa.mx<60,'el freniyle drift',`gaza basınca ${d.kisa.sn} sn sürer, en çok ${d.kisa.mx}°`);ok(d.uzun.mx<75,'uzun el freni',`spin yok, en çok ${d.uzun.mx}°`);ok(d.birak.son<4&&d.gazsiz.sn<3.5,'driftten çıkış','direksiyonu ya da gazı bırakınca biter');ok(d.ayni,'normal sürüş','drift yardımıyla değişmez')}
console.log('Rotalar (4 araç)');
const n=camp.routes.length;
const TEMAS=35; // en çok temas
for(const[i,s]of(await Promise.all([...[...Array(n).keys()].map(i=>sim(i)),sim(4,'islak')])).entries()){const ad=s.slice(0,16).trim()+(i===n?' (ıslak)':''),ilk=s.match(/ilk tur (.*?) \|/)?.[1]??'',t=num(s,/temas (\d+)/),r=num(s,/sıfırlama (\d+)/),c=num(s,/çimde %([\d.]+)/),mx=TEMAS;
  ok(/^[\d. ]+$/.test(ilk)&&t<=mx&&r<=2&&c<=4,ad,`tur ${ilk||'?'} | temas ${t}/${mx} | sıfırlama ${r}/2 | çimde %${c}/4`)}

console.log('Eleme yarışı');
{const A=(...p)=>p.map((prog,i)=>({prog,i})),k=(L,n=4,yol=3000)=>elenen(L,n,yol)?.i??null;
  ok(kapi(1,4,3000)===1000&&kapi(3,4,3000)===3000&&kapi(1,3,1300)===650,'kapılar','yol, araç sayısının bir eksiğine bölünür');
  ok(k(A(1200,1100,1050,999))===3&&k(A(1200,1100,999,998))===null&&k(A(2500,2001,1999))===2&&k(A(3000,2900))===1&&k(A(3100))===null,'sona kalan','kapıyı tek geçemeyen elenir, son kalan kazanır');
  ok(k(A(1001,1000,1003,1002))===1&&k(A(1200,1100,1050,NaN))===3&&k(A(900,800),2)===null,'sınır hâlleri','aynı anda geçişte en geri olan; iki kişide eleme yok');
  // odada hakem kurucudur (ben), konuk (net) gecikmeli görünür. f: [saat, benim ilerlemem, benim bitişim, konuğunki, konuğun bitişi]
  const oda=(ara,f)=>{const ben={},ko={net:1},on={prog:2900},K=new Map();for(const[t,a,at,b,bt]of f){Object.assign(ben,{prog:a,done:!!at,total:at});Object.assign(ko,{prog:b,done:!!bt,total:bt});const e=hakemKarar(ara?[ben,ko,on]:[ben,ko],3,3000,t,K,.15,.5);if(e)return(e===ben?'ben ':'konuk ')+t}return'yok'};
  ok(oda(0,[[70,2900,0,2985,69.9],[70.3,2950,0,2985,69.9],[70.6,2980,0,2985,69.9]])==='ben 70.6','finalde konuk önce bitirdi','son görünen yeri çizginin gerisinde kalsa da kazanır');
  ok(oda(0,[[70.26,3001,70.26,2990,0],[70.4,3004,70.26,2995,70.2],[70.8,3010,70.26,2995,70.2]])==='ben 70.8'&&oda(0,[[70.26,3001,70.26,2990,0],[70.4,3004,70.26,2995,70.31],[70.8,3010,70.26,2995,70.31]])==='konuk 70.8','kafa kafaya bitiş','haber geç gelse de bitiş saati küçük olan kazanır');
  ok(oda(1,[[30,1501,0,1490,0],[30.1,1505,0,1500,0],[30.4,1520,0,1515,0]])==='yok'&&oda(1,[[30,1501,0,1490,0],[30.1,1505,0,1500,0],[30.6,1530,0,1525,0]])==='ben 30.6'&&oda(1,[[30,1501,0,1400,0],[30.6,1530,0,1440,0]])==='konuk 30.6','ara kapı','ekrandaki gecikme hesaba katılır, karar yarım saniye sonra')}

console.log('Skor tablosu ve ayarlar');
{
  const s=kayitAc(null),rota='Göl turu',tur=t=>({rota,car:'kalos',t}),L=[];
  s.set('name','Deneme');s.set('paylas',1);
  const a=new Skor(s);a.iste=async()=>{throw Error('çevrimdışı')};
  await a.yolla(tur(90));const b=new Skor(s);
  b.iste=async(_,o)=>{L.push(JSON.parse(o.body).t);return{sira:2}};
  const p=await b.yolla(tur(91));await b.tekrar();
  ok(p===2&&L.join()==='90'&&!b.bekliyor(rota),'kesilen skor gönderimi','bağlantı dönünce en hızlı tur bir kez gider');
  await a.yolla(tur(89));b.kapat();s.set('paylas',1);await b.tekrar();
  ok(L.length===1&&!b.bekliyor(rota),'paylaşımı kapat','bekleyen tur silinir');
}
{const R=ROTA(),r=kisa(camp.routes[0].n),t0=R.get(r)+20,g=o=>temiz({r,n:'Deneme',c:'sahmeran',m:'',t:t0,k:'a'.repeat(24),h:'',...o},R);
  ok(camp.routes.every(q=>R.has(kisa(q.n))&&kisa(q.n)===kisaS(q.n)),'rota adları','oyun ile sunucu aynı');
  ok(g({})&&!g({t:5})&&!g({t:NaN})&&!g({r:'yok'})&&!g({n:'<>'})&&!g({k:'x'})&&!g({c:'../a'})&&g({n:'<b>Ada</b>'}).n==='bAdab','bozuk kayıt','reddedildi');
  const L=[];ekle(L,g({}),'g');ekle(L,g({k:'b'.repeat(24),t:t0-1}),'g');const geri=ekle(L,g({t:t0+5}),'g'),one=ekle(L,g({t:t0-2}),'g');ok(geri===2&&one===1&&L.length===2&&L[0].t<L[1].t,'sıralama','kişi başına en iyi tur');
  for(let i=0;i<60;i++)ekle(L,g({k:'c'.repeat(20)+String(i).padStart(4,'0'),t:t0+10+i,h:'AAAA'}),'g');ok(L.length===50&&L.filter(e=>e.h).length<=10&&!L.some(e=>e.k.length!==16),'tablo boyu',L.length+' kayıt, anahtarlar özet olarak');
  const p=[];for(let i=0;i<801;i++)p.push(i*.9-350,2,300-i*.4,3+i*.01,.03,-.02,0);const q=ac(sikistir(p));let m=0;for(let i=0;i<q.length;i++){let d=q[i]-p[i];if(i%7===3)d=Math.atan2(Math.sin(d),Math.cos(d));m=Math.max(m,Math.abs(d))}ok(q.length===5600&&m<.06,'hayalet',`en çok ${m.toFixed(3)} sapma`);
  tusVer('KeyE','KeyZ');const a=kod('KeyZ')==='KeyE'&&kod('KeyE')===''&&tusYaz('E: bin')==='Z: bin';tusVer('KeyF','KeyZ');const b=kod('KeyZ')==='KeyF'&&kod('KeyF')==='KeyE',c=!tusVer('KeyE','Escape');tusSifirla();tusVer('KeyE','KeyX');const d=kod('KeyX')==='KeyE'&&kod('KeyE')==='KeyX';tusSifirla();ok(a&&b&&c&&d&&kod('KeyE')==='KeyE'&&!Object.keys(AY.tus).length,'tuş atama','değişir, yer değiştirir, sıfırlanır')}

console.log('Kaldığın yer');
{const D={car:'a',araba:[1,2,.5],yaya:[3,4,5,.1],saat:20.5,gok:'night',hedef:{n:'Göl',x:1,y:2},is:{id:'drift'}},o=(e={})=>devamOku({...D,...e},['a']);
  ok(JSON.stringify(o())===JSON.stringify(D),'sağlam kayıt','olduğu gibi okunuyor');
  ok([null,'x',{},{...D,car:'yok'},{...D,araba:[1,null,2]},{...D,araba:[1,2]},{...D,araba:[1e9,2,0]},{...D,yaya:[1,2]}].every(q=>devamOku(q,['a'])===null),'yeri bozuk kayıt','sayılmıyor, düğme çıkmaz');
  const b=o({saat:'x',gok:'mor',hedef:{n:1},is:3,yaya:null});ok(b&&b.saat===null&&b.gok==='day'&&!b.hedef&&!b.is&&!b.yaya,'yan bilgisi bozuk kayıt','yer duruyor, bozuk olan atlanıyor')}
console.log('Kayıt');
{/* tarayıcının kayıt alanı gibi: sinir toplam harf sayısı */const alan=(o={},sinir=1e9)=>{const m=new Map(Object.entries(o));return{m,get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,removeItem:k=>{m.delete(k)},setItem(k,v){let n=k.length+v.length;for(const[a,b]of m)if(a!==k)n+=a.length+b.length;if(n>this.sinir)throw new Error('dolu');m.set(k,String(v))},sinir}},ana=d=>JSON.parse(d.m.get('sr_kayit'));
  const eski={atm:4321,hesap:[['Kurye',90]],canta:[['Su',128,2],null],karakter:'abcdef',name:'Batu',plate:'34 SU 7',seen:['Kule','Gizli göl'],karne:{kafa:{s:80,n:2}},opt:{car:'sahmeran',quality:0},ayar:{ses:{ana:.4}},tune_sahmeran:'x1',dirt_sahmeran:.25,hasar_sahmeran:'h',best_göl_sahmeran:71.5,kulak:true,iz_ps:1,yeniBirSey:{a:1}},E=Object.fromEntries(Object.entries(eski).map(([k,v])=>['sr_'+k,JSON.stringify(v)]));E['sr_ghost_göl_sahmeran']=JSON.stringify({t:71.5,p:[1,2]});E.baska='1';
  const ayni=(s,o)=>Object.entries(o).every(([k,v])=>{const m=s.modu;s.mod(k.startsWith('best_')?'yaris':'hayat');const q=JSON.stringify(s.get(k,null))===JSON.stringify(v);s.mod(m);return q});
  {const d=alan(E),s=kayitAc(d),b=ana(d);ok(s.kaynak==='eski'&&ayni(s,eski)&&s.get('ghost_göl_sahmeran').t===71.5&&b.v===SURUM&&b.b['hayat.para'].bakiye===4321&&b.b['yaris.rekor']['göl_sahmeran']===71.5&&d.m.get('sr_atm')==='4321'&&!JSON.stringify(b).includes('baska'),'eski kayıt',Object.keys(eski).length+' anahtar tek kayda geçti, eskileri duruyor');
    d.m.set('sr_atm','1');const t=kayitAc(d);ok(t.kaynak==='kayit'&&ayni(t,eski),'ikinci açılış','yalnız tek kayıttan okur')}
  {const d=alan(),s=kayitAc(d);const q=s.get('atm',1860);s.set('karne',{a:1});const k=s.get('karne');k.a=2;const x=s.get('karne').a;s.set('atm',50);s.yaz();const n=d.m.get('sr_kayit');s.set('atm',50);s.yaz();ok(s.kaynak==='bos'&&q===1860&&x===1&&kayitAc(d).get('atm')===50&&d.m.get('sr_kayit')===n,'boş kayıt','varsayılanla başlar, okuyanın değiştirdiği kayda sızmaz')}
  {const d=alan(E);kayitAc(d);kayitAc(d);const saglam=d.m.get('sr_kayit'),L=['{','null','[]','""','{"v":1}','{"v":1,"b":7}',saglam.slice(0,-40)];ok(L.every(t=>{const q=alan(Object.fromEntries(d.m));q.m.set('sr_kayit',t);const s=kayitAc(q);return s.kaynak==='yedek'&&ayni(s,eski)&&q.m.get('sr_kayit_bozuk')===t&&kayitAc(q).kaynak==='kayit'}),'bozuk kayıt',L.length+' tür: yedekten döner, bozuğu saklar');
    const q=alan({sr_kayit:'{',sr_kayit_yedek:'x'});ok(kayitAc(q).get('atm',1860)===1860,'yedek de bozuksa','boş kayıtla açılır');
    const z=JSON.parse(saglam);z.b['hayat.para'].bakiye='çok';z.b['hayat.ilerleme'].yerler={};z.b.oyuncu=5;const y=kayitAc(alan({sr_kayit:JSON.stringify(z)}));ok(y.get('atm',1860)===1860&&y.get('seen',[]).length===0&&y.get('name','')===''&&y.get('karne').kafa.s===80,'bozuk değer','yalnız o değer varsayılana döner')}
  {const d=alan(E),a=kayitAc(d),b=kayitAc(d);a.set('atm',9);a.yaz();b.set('name','Ada');b.yaz();a.degisti('sr_kayit',d.m.get('sr_kayit'));const c=kayitAc(d);ok(c.get('atm')===9&&c.get('name')==='Ada'&&a.get('name')==='Ada','iki sekme','birbirinin yazdığını silmez')}
  {const d=alan({'sr_ghost_a_x':'"'+'a'.repeat(400)+'"','sr_ghost_b_x':'"'+'b'.repeat(900)+'"'},1700),s=kayitAc(d);s.set('mesaj',{m:'c'.repeat(700)});const y=s.yaz();ok(y&&!d.m.has('sr_ghost_b_x')&&d.m.has('sr_ghost_a_x'),'yer kalmayınca','en büyük hayalet silinir, ilerleme yazılır');
    let n=0;s.sorun(()=>n++);d.sinir=0;s.set('atm',7);const h=s.yaz();s.set('atm',8);s.yaz();const g=s.get('atm');d.sinir=1e9;s.set('kapi',1);s.yaz();ok(!h&&n===1&&g===8&&kayitAc(d).get('atm')===8,'hiç yazılamazsa','oyun sürer, bir kez haber verir, yer açılınca yazar');
    const k=kayitAc(null);k.set('atm',3);k.yaz();ok(k.get('atm')===3,'kayıt alanı kapalıysa','bellekte sürer')}
  {const s=kayitAc(alan({sr_kayit:JSON.stringify({v:SURUM+1,b:{'hayat.para':{bakiye:5,altin:3},yeniBolum:{x:1},diger:{gym:4}}})})),d=alan({sr_kayit:JSON.stringify({v:SURUM+1,b:{'hayat.para':{bakiye:5,altin:3},yeniBolum:{x:1},diger:{gym:4}}})}),t=kayitAc(d);t.set('atm',6);t.yaz();const o=ana(d);ok(s.get('gym')===4&&o.v===SURUM+1&&o.b['hayat.para'].altin===3&&o.b.yeniBolum.x===1&&o.b['hayat.ilerleme'].gym===4,'yeni sürümün kaydı','tanınmayan bölümler korunur')}
  // modlar: birinde kazanılan ötekinde görünmez, ortak olanlar her yerde aynı
  {const d=alan(),s=kayitAc(d),M=['hayat','yaris','mini','sandbox','oda-abc','oda-xyz'],ayri={seen:['Göl'],karne:{kafa:{s:70,n:1}},tune_sahmeran:'ab',dirt_sahmeran:.5,hasar_sahmeran:'100000',best_x_sahmeran:60,iz_kutu:1,canta:[['Su',1]],gorev:{s:null,L:{},B:{g:1}}},ortak={name:'Ada',plate:'34 A 1',karakter:'zz',opt:{car:'poyraz'},rehber:{son:1}},say=o=>Object.keys(o).length;
    const yabanci=[];for(const m of M){s.mod(m);for(const k in ayri){if(s.get(k,null)!==null)yabanci.push(m+' '+k);s.set(k,ayri[k])}s.set('atm',M.indexOf(m)+1)}s.mod('yaris');for(const k in ortak)s.set(k,ortak[k]);s.yaz();
    const t=kayitAc(d),kalan=M.every((m,i)=>{t.mod(m);return t.get('atm')===i+1&&Object.entries({...ayri,...ortak}).every(([k,v])=>JSON.stringify(t.get(k,null))===JSON.stringify(v))});ok(!yabanci.length&&kalan,'mod başına kayıt',yabanci.length?'sızdı: '+yabanci.join():`${M.length} kayıtta ${say(ayri)} anahtar ayrı, ${say(ortak)} anahtar ortak; yenileyince yerinde`);
    let n=0;t.modda(()=>n++);t.mod('hayat');t.mod('hayat');ok(n===1,'mod değişimi','ilerlemeyi bellekte tutanlara bir kez haber verir')}
  {const d=alan(),s=kayitAc(d);s.mod('mini');s.set('karne',{tavla:{s:87,n:1}});
    const bos=s.oyunKesifleri().bulunan.size===0;
    s.mod('sandbox');s.set('bulgu',['gym']);s.mod('oda-abc');s.set('bulgu',['gym','kafa']);s.set('karne',{ip:{s:72,n:1}});s.mod('hayat');s.set('bulgu',['sinav']);s.yaz();
    const t=kayitAc(d);t.mod('mini');const {bulunan,oynanan}=t.oyunKesifleri(),L=[...bulunan].sort();
    ok(bos&&oynanan.has('ip')&&L.join()==='gym,kafa,sinav'&&t.modu==='mini'&&!t.get('bulgu',[]).length&&t.get('karne').tavla.s===87,'katalog keşifleri','konumlar yeniden açılışta hatırlanır, puanlar ve mod kayıtları değişmez')}
  {const s=kayitAc(alan());islem(s,'Kurye',40);s.mod('yaris');const y=bakiye(s);s.mod('sandbox');islem(s,'Tost',-90);const sb=bakiye(s),h=s.get('hesap',[]).length,k=new Karne(s);for(const q of ZORUNLU)k.add(q[0],100);const m1=k.mezun;s.mod('hayat');const m2=k.mezun;for(const q of ZORUNLU)k.add(q[0],100);ok(bakiye(s)===PARA0+40&&y===PARA0&&sb===Infinity&&tl(sb)==='Sınırsız'&&!h&&!m1&&!m2&&k.mezun,'cüzdanlar ve mezuniyet','Kampüs hayatı ve Yarış ayrı, Sandbox sınırsız; Sandbox dersleri mezun etmez')}
  {const v1={v:1,b:{ayar:{genel:{car:'poyraz'}},oyuncu:{ad:'Ada'},para:{bakiye:77},ilerleme:{transkript:{kafa:{s:80,n:2},kurye:{s:60,n:1}},hafta:{no:3,p:1,t:9},rehber:{son:1},yayaIpucu:1,tavla:2,yerler:['Göl']},parca:{poyraz:'cd'},rekor:{x_poyraz:50}}},ham=JSON.stringify(v1),d=alan({sr_kayit:ham}),s=kayitAc(d),g=(m,k)=>{s.mod(m);return s.get(k,null)};
    ok(ana(d).v===SURUM&&d.m.get('sr_kayit_v1')===ham&&g('hayat','atm')===77&&g('hayat','karne').kurye.s===60&&g('hayat','tune_poyraz')==='cd'&&g('hayat','seen')[0]==='Göl'&&g('hayat','hafta')===null&&g('yaris','best_x_poyraz')===50&&g('yaris','hafta').no===3&&g('yaris','atm')===null&&g('yaris','tune_poyraz')===null&&g('mini','karne').kafa.s===80&&!g('mini','karne').kurye&&g('mini','tavla')===2&&g('sandbox','seen')===null&&g('sandbox','rehber').son===1&&s.get('footTip')===1&&s.get('name')==='Ada','sürüm 1 kaydı','modlara dağıldı, eski metin sr_kayit_v1\'de duruyor')}
  const L=[];(function g(u){for(const f of readdirSync(u,{withFileTypes:true}))f.isDirectory()?g(new URL(f.name+'/',u)):f.name.endsWith('.js')&&L.push([f.name,readFileSync(new URL(f.name,u),'utf8')])})(new URL('src/',root));
  const bilinen=new Set(Object.values(YERLER).flatMap(b=>Object.keys(b))),ad=new Set(L.flatMap(([,t])=>[...t.matchAll(/\b(?:store|depo\??|this\.s|s)\.[gs]et\('(\w+)'/g)].map(m=>m[1]))),yok=[...ad].filter(k=>!bilinen.has(k)&&!Object.keys(ONEKLER).some(o=>k.startsWith(o))&&!/^(ghost_|tune_|hasar_|dirt_|best_)$/.test(k)),dis=L.filter(([n,t])=>n!=='kayit.js'&&t.includes('localStorage')).map(q=>q[0]);ok(ad.size>30&&!yok.length&&!dis.length,'anahtar tablosu',yok.length||dis.length?'tabloda yok: '+yok.join()+' | doğrudan yazan: '+dis.join():ad.size+' anahtar kodda, hepsi tabloda; kayda başka yerden yazan yok')}

console.log('Karakter');
{const sec=k=>OPT.find(o=>o[0]===k)[3],L0={...ilk(),cins:0},kot=[];let n=0;
  for(const k of['ust','alt','ayakT','canta'])sec(k).forEach((ad,i)=>{const L={...L0,[k]:i},g=heroGeo(L),ix=g.index.count/3;n++;if(yaz(krOku(yaz(L)))!==yaz(L)||[g.attributes.position,g.attributes.normal].some(a=>a.array.some(v=>!Number.isFinite(v)))||ix>42000)kot.push(ad);g.dispose()});
  ok(!kot.length,'kıyafetler',kot.length?'bozuk: '+kot.join():n+' seçenek: kayıttan aynı okunur, örgüsü sağlam');
  // yeni seçenek hep sona eklenir: eski kayıtlar kaymasın
  ok(sec('ust').slice(0,13).join()==='Tişört,Uzun kol,Kapüşonlu,Şişme mont,Gömlek,Polo,Süveter,Kolej ceketi,Deri ceket,Blazer,Atlet,Kaban,Elbise'&&sec('alt').slice(0,9).join()==='Kot,Etek,Dar paça,Bol paça,Kargo,Eşofman,Şort,Uzun etek,Pileli etek'&&OPT.every(o=>o[3].length<=36),'eski karakterler','sıraları aynı');
  const er=krOku(yaz({...ilk(),cins:1,ust:20,alt:8})),R_=Array.from({length:300},rastgele);ok(er.ust===0&&er.alt===0&&R_.every(L=>acik(L,'ust',L.ust)&&acik(L,'alt',L.alt))&&new Set(R_.map(L=>L.ust)).size>15,'rastgele','yalnız giyilebilenler, yeniler de gelir')}

console.log('Saat ve yağmur');
{ok(agir(12)==='day'&&agir(19)==='sunset'&&agir(0)==='night'&&agir(4.9)==='night'&&agir(6.45)==='sunset'&&agir(23.99)==='night'&&Object.entries(ILK).every(([k,s])=>gok(s).a===k&&!gok(s).b),'gökler','gündüz, akşam, gece, sabah');
  {const v=s=>{const g=gok(s),o={day:0,sunset:0,night:0};o[g.a]=1-g.m;if(g.b)o[g.b]+=g.m;return o};let m=0;for(let s=0;s<24;s+=.005){const a=v(s),b=v(s+.005);for(const k in a)m=Math.max(m,Math.abs(a[k]-b[k]))}ok(m<.01,'gök geçişi',`saatte sıçrama yok, en hızlı adım ${m.toFixed(4)}`)}
  ok(Object.values(SKIES).every(({ort:[r,g,b]})=>Math.abs(.2126*r+.7152*g+.0722*b-1)<.01&&b>=r)&&SKIES.day.ort[2]>1.1,'gölgenin rengi','mavi ya da nötr, parlaklığı değiştirmez');
  ok(Math.abs(ortak(GUN*500)-12)<1e-9&&GUN===1800,'gün uzunluğu','30 dakika');
  {const Y=Object.keys(YOGUN),S=[...Array(2400)].map((_,i)=>i/100),dz=Y.every(y=>{const L=YOGUN[y];return L[0][0]===0&&L.at(-1)[0]===24&&L[0][1]===L.at(-1)[1]&&L.every((q,i)=>(!i||q[0]>L[i-1][0])&&q[1]>=0&&q[1]<=1)}),sicra=Math.max(...Y.flatMap(y=>S.map(s=>Math.abs(yogun(y,s+.01)-yogun(y,s))))),top=s=>['yol','meydan','kahve','yemek','ders'].reduce((a,y)=>a+yogun(y,s),0);
    ok(dz&&sicra<.05&&yogun('konser',3)===1&&Object.keys(SABIT).join()===Object.keys(ILK).join(),'saate göre doluluk','0-1 arası, gece yarısında da kesintisiz, etkinlikler saate bakmaz');
    ok(yogun('yemek',12.7)>4*yogun('yemek',10)&&yogun('yol',10.6)>1.8*yogun('yol',10)&&top(3)<.15*top(12.5)&&yogun('kutuphane',20)>yogun('ders',20)&&yogun('yurt',22)>yogun('yurt',11),'günün akışı','öğlen yemekhane, ders arası yollar dolu; gece sakin')}
  ok(yazi(9.5)==='09:30'&&yazi(23.999)==='23:59'&&yazi(24)==='00:00'&&Math.abs(sirada(21.5).kalan-7.5)<1e-9,'saat yazısı','09:30, 23:59, 00:00');
  let y=0,bas=0,on=0;const N=GUN*200;for(let t=0;t<N;t++){const v=nadir(1.76e9+t)>0?1:0;y+=v;if(v&&!on)bas++;on=v}ok(y/N>.05&&y/N<.12&&bas>=199&&bas<=201,'seyrek yağmur',`sürenin %${(100*y/N).toFixed(1)}'i, 200 oyun gününde ${bas} kez`)}

console.log('Stil puanı, sesler ve rehber');
{const arac=o=>({x:0,z:0,psi:0,vx:20,vy:0,wvx:20,wvz:0,speed:20,air:false,surf:[0,0,0,0],...o}),kur=()=>{const o=[],s=new Stil((a,v)=>o.push([a,v]));return{o,s,say:a=>o.filter(q=>q[0]===a).length}},sur=(s,n,p,L,P)=>{for(let i=0;i<n;i++)s.adim(1/60,p,L,P)};
  {const{s,say}=kur();sur(s,1200,arac({}));ok(!s.puan&&!say('hamle')&&!say('banka'),'düz sürüş','puan vermez')}
  {const{o,s,say}=kur(),d=arac({vx:12,vy:-7,speed:14});sur(s,180,d);const p=s.puan;sur(s,60*KURAL.bekle+5,arac({}));const b=o.find(q=>q[0]==='banka')?.[1];ok(p>300&&say('hamle')===2&&b?.puan===s.toplam&&s.puan===0,'drift','zincire girer, sakin sürünce hesaba geçer')}
  {const{s,say}=kur(),d=arac({vx:12,vy:-7,speed:14});sur(s,120,d);s.carp(1);const var_=s.puan>0;s.carp(KURAL.kopar+.1);ok(var_&&s.puan===0&&say('koptu')===1&&s.toplam===0,'çarpma','hafif temas zinciri bozmaz, serti yakar')}
  {const t=(v,ek={},park)=>{const{s,o}=kur(),a=arac({}),b={x:8,z:v,psi:0,wvx:park?0:-12,wvz:0};for(let i=0;i<60;i++){a.x+=20/60;b.x+=b.wvx/60;s.adim(1/60,{...a,...ek},park?[]:[b],park?[b]:[])}return o.filter(q=>q[0]==='hamle').map(q=>q[1])};
    const y=t(2.4),u=t(3.6),p=t(2.4,{},true);ok(y.length===1&&y[0].cm===50&&!u.length&&p.length===1,'kıl payı','50 cm sayılır, 170 cm sayılmaz, park etmiş araç bir kez')}
  {const{s}=kur();for(let i=0;i<40;i++){s.ekle('drift',10);s.hamle('drift','a')}for(const k of Object.keys(TUR))s.hamle(k,'a');ok(s.carpan===KURAL.carpan&&Math.abs(s.paylar().reduce((a,b)=>a+b)-1)<1e-9,'çarpan','üst sınırı '+KURAL.carpan)}
  const yol=JSON.parse(readFileSync(new URL('public/campus.json',root))).routes,yakin=(x,y)=>Math.min(...yol.flatMap(r=>r.p.map(q=>Math.hypot(q[0]-x,q[1]-y))));
  ok(BOLGE.every(b=>b.c||b.p.every(q=>yakin(...q)<3))&&KAMERA.every(k=>yakin(k.x,k.y)<5)&&new Set([...BOLGE,...KAMERA].map(q=>q.id)).size===BOLGE.length+KAMERA.length,'bölgeler ve kameralar','yolun üstünde, kimlikleri ayrı');
  {const o=[],Y=new Yerler((a,v)=>o.push([a,v])),b=BOLGE.find(q=>q.p),L=yerel(b.p,...b.p[0]).L,at=u=>{let l=0;for(let i=1;i<b.p.length;i++){const[p,q]=[b.p[i-1],b.p[i]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(u<=l+d||i===b.p.length-1){const k=(u-l)/d;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]}l+=d}},bas=b.p[0],iki=b.p[1];
    for(let u=-20;u<L+20;u+=.2){const[x,y]=u<0?[bas[0]+(iki[0]-bas[0])*u/12,bas[1]+(iki[1]-bas[1])*u/12]:at(u);Y.adim(1/60,arac({x,z:-y,vx:10,vy:-6,speed:12,surf:[3,3,3,3]}))}ok(o.map(q=>q[0]).join()==='gir,bitti'&&o[1][1].puan>200,'drift bölgesi','bir uçtan girip öbüründen çıkınca biter')}
  {const o=[],Y=new Yerler((a,v)=>o.push([a,v])),k=KAMERA[0];for(let u=-30;u<30;u+=.5)Y.adim(1/60,arac({x:k.x+Math.cos(k.a)*u,z:-(k.y+Math.sin(k.a)*u),speed:32}));ok(o.length===1&&o[0][1].hiz===115&&o[0][1].ok===2,'hız kamerası','115 km/s, iki ok')}
  const kod=(d=>{const L=[];const g=u=>{for(const f of readdirSync(u,{withFileTypes:true}))f.isDirectory()?g(new URL(f.name+'/',u)):f.name.endsWith('.js')&&L.push(readFileSync(new URL(f.name,u),'utf8'))};g(d);return L.join('\n')})(new URL('src/',root)),ad=new Set([...kod.matchAll(/\bcal\(([^)]*)/g)].flatMap(m=>[...m[1].split(',{')[0].replace(/===?'\w+'/g,'').matchAll(/'([a-zA-Z]+)'/g)].map(q=>q[1])));
  const yok=[...ad].filter(a=>!LISTE[a]),belge=readFileSync(new URL('docs/sesler.md',root),'utf8');ok(ad.size>20&&!yok.length&&Object.keys(LISTE).every(a=>belge.includes('`'+a+'`')),'ses listesi',yok.length?'listede yok: '+yok.join():ad.size+' ses kodda, hepsi listede ve belgede');
  ok(Object.entries(TELEFON).every(([k,L])=>LISTE[k]&&L[0][0]===k&&L.every(([s])=>!s||LISTE[s])&&new Set(L.map(q=>q[1])).size===L.length),'telefon sesleri','seçilebilen her ses listede, ilki varsayılan');
  {const k=[],r=new Rehber(null,q=>k.push(JSON.stringify(q))),gez={gez:true,yaya:false},yaya={gez:true,yaya:true},sira=[];for(let i=0,d=gez;i<9;i++){const a=r.simdi(d);if(!a)break;sira.push(a.id);r.ilerle(a,a.hedef);if(a.id==='in')d=yaya}
    const r2=new Rehber(JSON.parse(k.at(-1))),y=new Rehber(null);const yar=[];for(let a;a=y.simdi({gez:false,yaya:false});){yar.push(a.id);y.ilerle(a,99)}
    const t=new Rehber(null),a=t.simdi(gez);let n=0;while(!t.ilerle(a,0,1)&&n<99)n++;ok(sira.join()===ADIM.map(q=>q.id).join()&&r2.simdi(gez)===null&&yar.join()==='gaz,don,kay'&&n<60,'ilk adımlar','sırayla, ikinci girişte yok, yarışta yalnız sürüş, kimse takılmaz');
    {const {GRUP,SINIF,neler,oneri}=await import('../src/neler.js'),{DERS}=await import('../src/oyun/oyun.js'),Y=[...readFileSync(new URL('../src/world/landmarks.js',import.meta.url),'utf8').split('export const PLACES')[1].split('];')[0].matchAll(/\[(?:'([^']+)'|"([^"]+)"),(-?[\d.]+),(-?[\d.]+),([\d.]+)(?:,(1))?/g)].map(m=>[m[1]||m[2],+m[3],+m[4],+m[5],+m[6]||0]),
      bak=(karne,gorulen,x=0,y=0)=>neler({ders:DERS,yerler:Y,stil:[{id:'a',ad:'A',x:5,y:5,tur:'drift',ok:null}],karne,harf:s=>'n'+s,gorulen:new Set(gorulen),uzak:(X,Z)=>Math.hypot(X-x,Z-y)}),G=bak({},[],0,0),T=bak(Object.fromEntries(DERS.map((d,i)=>[d[0],{s:60+i}])),Y.map(q=>q[0])),id=G.flatMap(g=>g.L.map(q=>q.id));
      ok(Y.length>50&&DERS.every(d=>id.filter(i=>i===d[0]).length===1&&(!d[5]||Y.some(q=>q[0]===d[5])))&&Object.keys(SINIF).every(k=>DERS.some(d=>d[0]===k)&&GRUP.some(g=>g.id===SINIF[k]))&&G.every(g=>g.L.length>1),'Neler var',`${DERS.length} oyunun her biri bir grupta, yeri haritada; ${Y.length} yer`);
      const o=oneri(G),p=oneri(T);ok(o.length===4&&o.every(q=>q.durum==='yeni')&&o.every(q=>q.d>40||q.id==='stil_a')&&p[0].id==='sinav'&&T[3].L.every(q=>q.durum!=='yeni'),'Neler var önerisi','her gruptan denenmemiş en yakın, hepsi denendiyse en düşük not');
      const {DURAK,HALKA,ILK_UNVAN,bitti,durum,siradaki}=await import('../src/kesif.js'),v={karne:{},gorulen:new Set()},yap=a=>a.tip==='oyun'?v.karne[a.ne]={s:0,n:1}:v.gorulen.add(a.ne),gizli=DERS.filter(d=>d[7]).map(d=>d[0]),
        kotu=DURAK.filter(a=>!['mete','onat','alper'].includes(a.kim)||!a.davet||!a.cevap||(a.tip==='oyun'?!DERS.some(d=>d[0]===a.ne)||gizli.includes(a.ne):!Y.some(q=>q[0]===a.ne&&!q[4]&&q[3]>0))).map(a=>a.id);
      ok(!kotu.length&&new Set(DURAK.map(a=>a.id)).size===DURAK.length,'kampüs turu',kotu.join()||`${DURAK.length} durak, oyunların ve yerlerin hepsi var, gizli oyun yok`);
      const ilk=siradaki(v),gec=siradaki(v,[ilk.id]),U=[durum(v).unvan],S=[];yap(DURAK[2]);const erken=siradaki(v,[ilk.id,gec.id]);for(let a;a=siradaki(v,[ilk.id]);){S.push(a.id);yap(a);const u=durum(v).unvan;if(u!==U.at(-1))U.push(u)}
      ok(ilk===DURAK[0]&&gec===DURAK[1]&&erken===DURAK[3]&&S.length===DURAK.length-1&&S.at(-1)===ilk.id&&U.join()===[ILK_UNVAN,HALKA.at(-1).unvan].join()&&durum(v).n===DURAK.length,'turun sırası','kendi bulduğu oyun atlanır, geçilen durak sona kalır, not ne olursa olsun sayılır');
      ok(HALKA[0].L.slice(0,2).every(q=>q[1]==='yer')&&!HALKA[0].L.some(q=>['drift','yetis','kurye','yaris'].includes(q[2])),'tur gezmeyle başlıyor','ilk halkada araba oyunu yok');
      const w2={karne:{},gorulen:new Set()},U2=[];for(let a;a=siradaki(w2);){a.tip==='oyun'?w2.karne[a.ne]={s:1}:w2.gorulen.add(a.ne);U2.push(durum(w2).unvan)}ok([...new Set(U2)].join()===[ILK_UNVAN,...HALKA.map(h=>h.unvan)].join(),'turun unvanları',[...new Set(U2)].join(', '))}
    const g=[];for(let i=0;i<60*600;i++){const q=r2.ipucu(1/60,()=>true);if(q)g.push([q.id,i/60])}ok(g.length===IPUCU.length&&g.every((q,i)=>!i||q[1]-g[i-1][1]>59),'ipuçları','her biri bir kez, en az bir dakika arayla')}}
direksiyonTest(ok);

console.log('Garaj kamerası');
// modifiye ekranında kamera arabanın çevresinde döner: hangi açıda olursa olsun arabayla arasına duvar girmemeli, açı değişince de sıçramamalı
{const PAY=.12+.1,hw=GAR.w/2,p=(o,r)=>[-.7-Math.sin(o)*r,.9-Math.cos(o)*r];let duvar=[],sicra=0,yakin=9,son;
  for(let i=0;i<=3600;i++){const o=i/3600*Math.PI*2;for(const R of[4.6,4.75,5.6]){const r=garUzak(o,R),[u,v]=p(o,r);yakin=Math.min(yakin,r);
      // ön duvar kapıda açık: ışın duvarın iki yüzünü de açıklıkta geçmeli
      const acik=[GAR.v0+PAY,GAR.v0-PAY].every(q=>{if(v>q)return true;const x=-.7+(u+.7)*(.9-q)/(.9-v);return x>KAPI[0]+.1&&x<KAPI[1]-.1});
      if(v>GAR.v1-PAY||Math.abs(u)>hw-PAY||!acik)duvar.push(o.toFixed(2)+'/'+R);if(R===4.75){if(son)sicra=Math.max(sicra,Math.abs(r-son));son=r}}}
  ok(!duvar.length,'duvar',duvar.length?duvar.length+' açıda duvarda: '+duvar.slice(0,4).join(' '):'her açıda odanın içinde ya da açık kapının önünde');
  ok(yakin>2.9&&sicra<.05,'uzaklık',`en yakın ${yakin.toFixed(2)} m, derecenin onda birinde en çok ${(sicra*100).toFixed(1)} cm değişir`)}

console.log('Güvenlik ve tutanak');
{const{Sinir,Kovalama,cezaKes,postaOku,SUC}=await import('../src/tutanak.js'),{CEZA}=await import('../src/denge.js'),sur=(g,n=12)=>{const s=new Sinir,L=[];for(let t=0;t<n;t+=.05){const r=s.adim(.05,g);if(r)L.push([r,t]);if(r&&r!=='uyari')break}return L};
  const h=sur({gor:1,hiz:80});ok(h[0]?.[0]==='uyari'&&h[1]?.[0]==='hiz'&&h[1][1]-h[0][1]>.6,'hız','önce uyarı, sonra kovalamaca',JSON.stringify(h));
  ok(!sur({gor:0,hiz:150,drift:1,korna:1}).length,'görmeyen güvenlik','kızmaz');ok(!sur({gor:1,hiz:50}).length,'sınırda giden','ceza yemez');ok(sur({gor:1,hiz:30,drift:1}).at(-1)[0]==='drift'&&sur({gor:1,hiz:0,korna:1}).at(-1)[0]==='korna','drift ve korna','kendi suçuyla yazılır');
  {const s=new Sinir;for(let i=0;i<14;i++)s.adim(.05,{gor:1,hiz:80});const v=s.v;for(let i=0;i<200;i++)s.adim(.05,{gor:1,hiz:40});ok(v>.3&&s.v===0&&!s.uyardi,'yavaşlayınca','siniri geçer')}
  const kov=(g,n=130)=>{const k=new Kovalama;for(let t=0;t<n;t+=.05){const r=k.adim(.05,g(t));if(r)return[r,t]}return[null,n]};
  const dur=kov(()=>({d:6,hiz:0,gor:1})),yav=kov(()=>({d:7,hiz:8,gor:1})),uz=kov(()=>({d:140,hiz:35,gor:0})),orta=kov(()=>({d:40,hiz:20,gor:1}),50);
  ok(dur[0]==='yakaladi'&&dur[1]<1.6,'duran','hemen yakalanır');ok(yav[0]==='yakaladi'&&yav[1]>3,'yanında yavaş giden','birkaç saniyede yakalanır');ok(uz[0]==='kactin'&&uz[1]>2,'uzaklaşan','kaçar');ok(orta[0]===null,'gözünün önündeki','ne kaçar ne yakalanır');ok(kov(()=>({d:40,hiz:20,gor:1}))[0]==='kactin','uzun kovalamaca','biter');
  const c=cezaKes(['hiz','hiz','carpma','yok'],90),b=cezaKes(['hiz'],400);ok(c.L.length===2&&c.top<=CEZA.en&&b.top===CEZA.hizEn&&Object.keys(SUC).every(k=>CEZA[k]>0),'ceza','aynı suç bir kez, üst sınır aşılmaz',JSON.stringify(c));
  const m={no:1,L:[['hiz',100]],top:100,kesilen:40,plaka:'34 SU 1999',yer:'Göl',gun:'1 Ocak',saat:'12:00',not:'x'};ok(postaOku([m,{...m,L:[['uydurma',1]]},null,{no:2}]).length===1&&!postaOku('x').length,'bozuk posta','atılır')}
console.log('Fakülteler ligi');
{const gor=new Set(),paket=[],gez=f=>{if(gor.has(f))return;gor.add(f);for(const[,m]of readFileSync(f,'utf8').matchAll(/(?:^|;) *(?:import|export)(?: *|[\w\s{},*$]*?\bfrom *)['"]([^'"\n]+)['"]/gm))if(m.startsWith('.'))gez(f.replace(/[^/]*$/,'')+m);else if(!m.startsWith('node:'))paket.push(f+': '+m)};gez('tools/oda.mjs');ok(!paket.length&&[...gor].some(f=>f.endsWith('hafta.js')),'internet sunucusu paketsiz açılır',paket.join(', ')||'Render\'da node_modules yok')}
{const {YEREL}=await import('../src/net.js');ok(['localhost','192.168.1.5','172.20.0.2','a-b.trycloudflare.com'].every(YEREL)&&!['kutluhangok.github.io','172.40.0.1','localhost.ornek.test'].some(h=>YEREL(h)),'internet sunucusu','Wi‑Fi ve tünelden açılan oyun kendi bilgisayarındaki odayı kullanır')}
{const {EN_AZ,GUNLUK,HAFTA_PUAN,durum,gunNo,isle:lisle,sirala,topla}=await import('../src/lig.js'),{cevir,ekle:lekle,ligServisi}=await import('./lig.mjs'),{depo}=await import('./depo.mjs'),{odaSunucu}=await import('./oda.mjs'),{hafta:haf}=await import('../src/hafta.js');
  const h=haf(Date.UTC(2027,0,6,12)),t=h.bas+2*864e5+36e5,k=c=>c.repeat(24);let e=null,o=0;for(let i=0;i<9;i++){const[y,p]=lisle(e,1,false,t);e=y;o+=p}
  ok(o===GUNLUK&&e.g[2]===GUNLUK&&gunNo(t)[1]===2,'günlük sınır',`dokuz birincilik ${o} puan`);
  {const[a,x]=lisle(e,3,true,t),[b,y]=lisle(a,1,true,t),[,z]=lisle(b,2,true,t);ok(x===HAFTA_PUAN[2]&&x+y===HAFTA_PUAN[0]&&z===0,'haftanın yarışı','sınıra girmez, bir kez, iyileşince farkı gelir');ok(topla(durum(b,h.bit+1))===0&&topla(durum({h:h.no,g:[999,0,0,60,60],b:999},t))===GUNLUK+HAFTA_PUAN[0],'hafta sınırı','yeni hafta boş, gelecek gün ve şişirilmiş puan sayılmaz')}
  {const L=sirala([...Array(10)].map(()=>({f:'FENS',g:[20,0,0,0,0,0,0],b:0})).concat([{f:'FMAN',g:[60,0,0,0,0,0,0],b:0}],[...Array(5)].map(()=>({f:'FASS',g:[30,0,0,0,0,0,0],b:0}))));ok(L.map(q=>q.f+q.p).join()==='FASS30,FENS20,FMAN12'&&EN_AZ===5,'sıralama','kişi başına; kalabalık ya da tek kişilik fakülte kazanmaz')}
  {let T=cevir(null,t);const s=lekle(T,{k:k('a'),f:'FENS',h:h.no,g:[10,20,30],b:40},t),s2=lekle(T,{k:k('a'),f:'FASS',h:h.no,g:[0,0,60],b:0},t),kotu=[{k:k('b'),f:'X',h:h.no,g:[1]},{k:k('b'),f:'FENS',h:h.no-1,g:[1]},{k:'<b>',f:'FENS',h:h.no,g:[1]},{k:k('b'),f:'FENS',h:h.no,g:[0]},null].map(o=>lekle(T,o,t));
    const Y=cevir(T,h.bit+1);ok(topla(s)===100&&s2.f==='FENS'&&topla(s2)===130&&kotu.every(q=>q===null)&&!JSON.stringify(T).includes(k('a')),'gelen puan','bozuğu alınmaz, fakülte hafta içinde değişmez, kimlik açık yazılmaz');ok(Y.h===h.no+1&&!Object.keys(Y.K).length&&Y.G[0].f==='FENS'&&cevir(Y,h.bit+2)===Y,'kazanan','hafta dönünce yazılır')}
  {let kayit=null,yazma=0;const up=(await import('node:http')).createServer(async(q,r)=>{let b='';for await(const d of q)b+=d;const[c,ad,v]=JSON.parse(b);if(q.headers.authorization!=='Bearer j'){r.writeHead(401);return r.end('{"error":"yetki"}')}if(c==='SET'){kayit=[ad,v];yazma++}r.end(JSON.stringify({result:c==='GET'?kayit?.[1]??null:'OK'}))});await new Promise(r=>up.listen(0,'127.0.0.1',r));
    const D=()=>depo({ad:'sr-lig',url:`http://127.0.0.1:${up.address().port}`,jeton:'j',bek:60}),site='https://ornek.test',ac=async d=>{const s=odaSunucu({servis:{'/lig':ligServisi({depo:d,kaynak:[site],saat:()=>t})}});await new Promise(r=>s.listen(0,'127.0.0.1',r));return[s,`http://127.0.0.1:${s.address().port}/lig`]},yolla=(u,o)=>fetch(u,{method:'POST',headers:{'content-type':'application/json',origin:site},body:JSON.stringify(o)});
    const d=D(),[s,u]=await ac(d),r=await yolla(u,{k:k('c'),f:'FASS',h:h.no,g:[5,5,5],b:0}),j=await r.json(),z=await yolla(u,{f:'FASS'}),yb=await fetch(u,{headers:{origin:'https://baska.test'}}),uzun=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:'"'+'x'.repeat(9000)+'"'});await d.simdi();const[s2,u2]=await ac(D()),j2=await(await fetch(u2+'?k='+k('c'))).json();
    ok(r.headers.get('access-control-allow-origin')===site&&!yb.headers.get('access-control-allow-origin')&&j.ben.p===15&&z.status===400&&uzun.status===413,'lig servisi','izinli siteye açık, bozuk ve uzun istek reddedilir');ok(j2.ben?.f==='FASS'&&j2.ben.p===15&&yazma===1,'sunucu yeniden açılınca','kayıt dış depodan geri gelir, art arda yazmalar birleşir');for(const q of[s,s2,up]){q.close();q.closeAllConnections()}}}

console.log('Mini oyunlar arkadaşla');
{const {SKOR,Yaris,tohumlu,sirala}=await import('../src/oyun/skor-yaris.js'),{YerMac,HED}=await import('../src/oyun/yer-mac.js'),{Mac}=await import('../src/oyun/basket-mac.js');
  {const a=tohumlu(77),b=tohumlu(77),A=[...Array(400)].map(a);ok(A.every(v=>v===b()&&v>=0&&v<1)&&Math.abs(A.reduce((x,y)=>x+y)/400-.5)<.06,'ortak tohum','iki bilgisayarda aynı sorular ve siparişler çıkar')}
  // üç oyuncu, sahte aktarıcı: lobi, başlama, puanlar, ayrılan
  {const N=3,Q=[],K=[...Array(N)].map((_,i)=>{const o={acilan:[],son:[],lobi:0};o.net={play:1,slot:i,peers:new Map([0,1,2].filter(j=>j!==i).map(j=>[j,{i:j,n:'O'+j}])),send:m=>Q.push([i,m])};o.y=new Yaris({net:o.net,ui:{msg:(...a)=>o.son.push(a)},cal(){},baslat:(id,yer)=>{o.acilan.push([id,yer,o.y.tohum(1)()]);return true},uygun:()=>!o.mesgul,in:()=>true,kapat(){},lobi:()=>o.lobi++,lobiKapa(){},sor:(j,y,kabul,ret)=>{o.soru={kabul,ret};return true},sorKapa:()=>{o.soru=null}});o.y.ciz=()=>{};return o}),akit=()=>{while(Q.length){const[i,m]=Q.shift();K[m.to].y.al({i,k:m.k,d:m.d})}};
    const bas=id=>{K[0].y.ac(id,1);K[0].y.cagir();akit();K[1].soru.kabul();K[2].soru.kabul();akit();K[0].y.adim(.1);akit()};bas('kahve');
    ok(K.every(o=>o.acilan.length===1&&o.acilan[0].join()===K[0].acilan[0].join()&&o.acilan[0][0]==='kahve'),'yarış lobisi','herkes cevap verince üçünde de aynı oyun aynı tohumla açılır');
    K[1].y.bitti('kahve',71.6);akit();const erken=!K[1].y.tamam&&K[0].y.Y.P.get(1).s===72;K[0].y.bitti('kahve',90);K[0].y.bitti('kahve',100);K[2].y.bitti('kahve',40);akit();
    ok(erken&&K.every(o=>o.y.tamam)&&K.map(o=>[o.y.Y.ben,...o.y.Y.P.values()].map(p=>p.s??p).sort((a,b)=>a-b).join('-')).every(s=>s==='40-72-90')&&K[0].y.Y.yazi==='Sen kazandın'&&K[2].y.Y.yazi==='O0 kazandı','yan yana skor','üç ekranda aynı puanlar, ilk puan sayılır');
    bas('dans');K[2].y.kapandi();K[0].y.bitti('dans',50);K[1].y.gitti(0);akit();K[1].y.bitti('dans',10);akit();ok(!K[2].y.Y&&K[1].y.tamam&&K[1].y.Y.P.get(2).cik===1,'çıkan oyuncu','ötekileri bekletmez');
    K.forEach(o=>o.y.sil());K[0].y.ac('gym');K[0].y.cagir();K[1].mesgul=1;akit();K[2].soru.kabul();akit();const red=K[0].y.L.P.get(1)==='yok';K[0].y.adim(.1);akit();ok(red&&K[2].y.suruyor&&!K[1].y.Y,'meşgul arkadaş','çağrı kendiliğinden geri döner, kalanlarla başlanır');
    for(const m of[{i:1,k:'lbasla',d:[0,0,5,1,2]},{i:1,k:'ldavet',d:[99,0]},{i:1,k:'lpuan',d:[]},{i:7,k:'lcik',d:[]}])K[2].y.al(m);ok(K[2].y.Y.id==='gym','davetsiz ileti','lobide olmayana oyun açtıramaz');ok(sirala([{s:3},{s:null},{s:9}])[0].s===9&&SKOR.length===9&&SKOR[8]==='yer','oyun listesi','sırası değişmez')}
  // Yer kapma: üç bilgisayar, 120 ms gecikme
  {let en=0,tut=0,bit=0,cift=0;for(let s=0;s<6;s++){const r=tohumlu(900+s),A=[0,1,2].map(ben=>new YerMac({r:tohumlu(s*10+ben),adlar:['a','b','c'],ben,ev:!ben})),Q=[],yol=(z,k,i,d)=>Q.push([z+.12,k,i,d]);let z=0;for(;z<80&&!A.every(m=>m.bit);z+=1/60){while(Q.length&&Q[0][0]<=z){const[,k,i,d]=Q.shift();if(k==='d')A.forEach((m,j)=>j&&m.uygula(d));else if(k==='p')A.forEach((m,j)=>j!==i&&m.yer(i,d));else A[0].kalk(A[0].P[i])}
        A.forEach((m,ben)=>{if(m.bit)return;const p=m.p;if(!p.me&&(z*60|0)%20===0){const h=m.S.filter(q=>q.d==='bos'||q.d==='mont').sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y))[ben%2];if(h){const w={x:p.x,y:p.y};m.git(w,h.x,h.y,40,1);p.h={x:w.x,y:w.y}}}if(p.me&&r()<.002)p.i_={l:1};else p.i_={};m.adim(1/60);m.kay(1/60);for(const e of m.E.splice(0))if(e.t==='kalktim'&&ben)yol(z,'k',ben);if((z*60|0)%4===0)yol(z,'p',ben,[p.x,p.y,p.a])});
        if((z*60|0)%5===0||A[0].bit)yol(z,'d',0,A[0].paket());const H=A[0].S.filter(q=>q.d==='insan');if(new Set(H.map(q=>q.p)).size!==H.length)cift++}
      if(A.every(m=>m.bit))bit++;for(let i=0;i<3;i++)en=Math.max(en,Math.abs(A[0].P[i].cal-A[i].P[i].cal));tut+=A[0].P[1].cal+A[0].P[2].cal}
    ok(bit===6&&en<.02&&!cift&&tut>40,'Yer kapma, üç kişi','gecikmeyle de üçünde aynı anda biter, süreler aynı çıkar',`fark ${en.toFixed(3)}, konuklar toplam ${tut.toFixed(0)} sn oturdu`);const m=new YerMac({adlar:['a','b']});m.oturt(m.P[1],Object.assign(m.S[3],{d:'bos'}));m.ayril(1);ok(m.S[3].d==='bos'&&!m.P[1].var&&m.B.length===2&&new YerMac().B.length===3&&m.paket().length===17,'ayrılan arkadaş','sandalyesi boşalır; boş kalan rakip yerlerini yapay rakip doldurur');ok(Math.abs(m.puan({cal:HED})-100)<1&&m.puan({cal:15})===42,'Yer kapma puanı','tek kişilikle aynı')}
  // Basketbol: ev sahibi yapay rakibin aklıyla, konuk kendi ekranından şut atarak oynar
  {let kac=0,sk=0,sut=0,gir=0,uz=[],top=0,n=0;for(let s=0;s<8;s++){const ev=new Mac(0,tohumlu(s+1),true),ko=new Mac(0,tohumlu(s+50),true),r=tohumlu(s+99),akil=new Mac(2,tohumlu(s+7)),Q=[],K=[],GEC=.09;ko.basla(1,1.2);let z=0,cN=0,sh=0,bas=0,nt=0,ni=0,evT=0;const dt=1/120;
      for(;z<400&&!(ev.bit&&ko.bit);z+=dt){while(Q.length&&Q[0][0]<=z)ko.uygula(Q.shift()[1]);while(K.length&&K[0][0]<=z)ev.tus(K.shift()[1]);
        const git=(m,p)=>{const L=Math.hypot(p.x,p.d);if(m.tut===0){if(!m.temiz)return{x:p.x/L,d:-p.d/L};if(L>4.2)return{x:-p.x/L,d:p.d/L};return{x:0,d:0,at:1}}const q=m.tut<0?m.b:m.P[1],a=q.x-p.x,b=q.d-p.d,l=Math.hypot(a,b)||1;return l>.9?{x:a/l,d:-b/l}:{x:0,d:0}};
        const g0=git(ev,ev.P[0]),g1=git(ko,ko.P[0]);evT=ev.P[0].sh!==null?ev.P[0].sh<.5:!!g0.at;ev.step(dt,{x:g0.x,d:g0.d,sut:evT,cal:r()<.004});
        const s1=ko.P[0].sh!==null?ko.P[0].sh<.5:!!g1.at&&!(ko.P[0].bek>0),v=ko.tah(dt,{x:g1.x,d:g1.d,sut:s1});if(v!==null){sh=v;ni=1}if(s1!==bas){bas=s1;ni=1}if(r()<.004){cN++;ni=1}if((ni+=dt)>=.045){ni=0;K.push([z+GEC,[g1.x,g1.d,bas?1:0,cN,sh]])}
        for(const e of ev.E.splice(0)){if(e.t==='sut'&&e.i===1){sut++;gir=Math.max(gir,Math.abs(e.e))}}ko.E.length=0;if((nt+=dt)>=1/30||ev.bit){nt=0;Q.push([z+GEC,ev.paket()])}if(!ev.bit&&ev.w<=0&&!(ev.sayi>0)&&(z*10|0)%5===0){n++;uz.push(Math.hypot(ev.P[1].x-ko.P[0].x,ev.P[1].d-ko.P[0].d));if(ev.tut<0===ko.tut<0)top++}}
      if(ev.bit&&ko.bit)kac++;if(ev.S[0]===ko.S[1]&&ev.S[1]===ko.S[0])sk++}
    uz.sort((a,b)=>a-b);ok(kac===8&&sk===8,'basketbol, iki kişi','90 ms gecikmeyle maç biter, skor iki ekranda aynı');ok(sut>20&&gir<.03,'konuğun şutu','gecikme bırakma anını bozmaz',`${sut} şut, en çok ${(gir*1000).toFixed(0)} ms sapma`);ok(uz[uz.length*.95|0]<1.1&&top/n>.9,'konuğun yeri','iki ekranda birbirine yakın',`ortanca ${uz[uz.length>>1].toFixed(2)} m, yüzde 95 ${uz[uz.length*.95|0].toFixed(2)} m`)}
  ok(!/Math\.random/.test(readFileSync('src/oyun/exam.js','utf8').replace("||Math.random",'')),'sınav soruları','ortak tohumdan gelir')}

console.log('Para ve arabalar');
{const {ARABA,HAFTA,MADALYA,SURE,TEKRAR,YIYECEK,fiyat,kazan,madalya,madalyaOdul,dersOdul,yarisOdul}=await import('../src/denge.js'),{binilecek,galeriKur,garaj,hedef,sahip,satinAl}=await import('../src/galeri.js'),{SPECS}=await import('../src/car/physics.js'),{bilgi}=await import('../src/canta.js'),D=await import('./denge.mjs');
  const dep=o=>{const m=new Map(Object.entries(o||{}));return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i]??null,get length(){return m.size}}},ac=(mod,o)=>{const s=kayitAc(dep(o));s.mod(mod);return s},R=camp.routes.map(r=>kisa(r.n));
  ok(Object.keys(SPECS).every(k=>k in ARABA)&&Object.keys(ARABA).length===Object.keys(SPECS).length&&R.every(r=>SURE[r]?.length===3&&SURE[r][0]>SURE[r][1]&&SURE[r][1]>SURE[r][2]),'tablo','her arabanın fiyatı, her rotanın madalya süresi var');
  ok(bilgi(['Su',0]).fiyat===YIYECEK.Su&&bilgi(['Red Bull',0]).fiyat===65&&bilgi(['Red Bull',0]).etki[0]===1.4,'yiyecek','fiyatlar tablodan, etkileri çantadan');
  {const s=ac('yaris');galeriKur(s,R);const once=garaj(s).join(),h=hedef(s),az=satinAl(s,'city','x');s.set('atm',2600);const al=satinAl(s,'city','Honda City'),iki=satinAl(s,'city','x');ok(once==='kalos,i20,vitara'&&h.k==='city'&&h.eksik===ARABA.city-PARA0&&!az&&al&&!iki&&s.get('atm')===2600-ARABA.city&&sahip(s,'city'),'satın alma','para yetmeyince olmaz, iki kez para istemez');
    ok(binilecek(s,'sahmeran')==='city'&&binilecek(s,'i20')==='i20','binilecek araba','kilitliyse eldekilerin en değerlisi');s.mod('sandbox');ok(sahip(s,'sahmeran'),'Sandbox','kilit yok');s.mod('hayat');galeriKur(s,R);ok(garaj(s).join()==='kalos'&&fiyat('i20','hayat')>0&&fiyat('i20','yaris')===0,'Kampüs hayatı','garajı ayrı, Kalos ile başlar')}
  {const s=ac('yaris');s.set('best_'+R[0]+'_poyraz',80);galeriKur(s,R);s.set('best_'+R[1]+'_karaca',60);galeriKur(s,R);s.mod('hayat');s.set('tune_byd','10000000');s.set('devam',{car:'jetta'});galeriKur(s,R);const g=garaj(s).join();s.mod('yaris');ok(garaj(s).join()==='kalos,i20,vitara,poyraz'&&g==='kalos,jetta,byd','eski oyuncu','kullandığı arabalar kalır, sonradan ödünç binilen sayılmaz')}
  {const {PARTS,none,encode}=await import('../src/car/tune.js'),{PARCA,PLAKA,parcaFiyat}=await import('../src/denge.js'),{hesapla,tak}=await import('../src/parca.js'),t=o=>({...none(),...o}),atm=s=>s.get('atm',PARA0);
    ok(PARTS.every(([k,,L])=>parcaFiyat(k,0)===0&&L.slice(1).every((_,i)=>parcaFiyat(k,i+1)>0)&&(!Array.isArray(PARCA[k])||PARCA[k].length===L.length))&&Object.keys(PARCA).length===PARTS.length&&PLAKA>0,'parça fiyatları','her seçeneğin fiyatı var, fabrika çıkışı ücretsiz');
    const s=ac('hayat'),ilk=t({c:1,r:2}),f=PARCA.c+PARCA.r;const h=hesapla(s,'kalos',ilk),bakma=atm(s)===PARA0&&s.get('tune_kalos',null)===null,o1=tak(s,'kalos',ilk),b1=atm(s),o2=tak(s,'kalos',none()),o3=tak(s,'kalos',ilk);
    ok(h.top===f&&bakma&&o1===f&&b1===PARA0-f&&o2===0&&o3===0&&atm(s)===b1&&s.get('tune_kalos')===encode(ilk),'parça satın alma','bakmak ücretsiz, alınan parça söküp takınca bir daha para istemez');
    ok(hesapla(s,'i20',ilk).top===f&&tak(s,'kalos',t({e:2}))===null&&atm(s)===b1&&s.get('tune_kalos')===encode(ilk)&&hesapla(s,'kalos',t({e:2})).eksik===PARCA.e[2]-b1,'para yetmeyince','parça takılmaz, kayıt değişmez; parça o arabanındır');
    s.set('atm',PLAKA);ok(tak(s,'kalos',ilk,true)===PLAKA&&atm(s)===0&&/plaka/.test(s.get('hesap')[0][0]),'plaka','garajda paralı');
    s.set('tune_jetta',encode(t({e:2,w:2})));ok(tak(s,'jetta',t({e:2,w:2,c:0}))===0&&tak(s,'jetta',none())===0&&tak(s,'jetta',t({e:2}))===0,'eskiden takılan parça','oyuncunundur, sökse de para istemez');
    s.mod('sandbox');ok(tak(s,'kalos',t({e:2,n:1}),true)===0&&s.get('alinan_kalos',null)===null,'Sandbox','parça ve plaka ücretsiz');s.mod('oda-abc');ok(hesapla(s,'kalos',t({e:2})).top===0,'oda','parçalar ücretsiz')}
  {// bisiklet ve kaykay: sürüş saf hesaptır
    const {TUR,BASAMAK,kadans,sur}=await import('../src/karakter/binek.js'),git=(tur,k,m,e,sn,b={})=>{b={tur,v:0,a:0,...b};for(let i=0;i<sn*60;i++)sur(b,k,m,e,1/60);return b},w={f:1},yakin=(a,b)=>Math.abs(a-b)<.05;
    for(const t in TUR){const T=TUR[t],duz=git(t,w,0,0,8).v,kos=git(t,{f:1,run:1},0,0,12).v,cim=git(t,w,2,0,8).v,cik=git(t,w,0,.08,10).v,in_=git(t,{},0,-.08,12,{v:1}).v,dur=git(t,{f:-1},0,0,2.5,{v:T.v[1]}).v;
      ok(yakin(duz,T.v[0])&&yakin(kos,T.v[1])&&kos>5.6&&yakin(cim,T.v[0]*T.cim)&&cik>duz*.6&&cik<duz*.9&&in_>1&&in_<=T.ust&&dur===0,T.ad,`düzde ${duz.toFixed(1)}, hızlı ${kos.toFixed(1)}, çimde ${cim.toFixed(1)}, %8 çıkışta ${cik.toFixed(1)}, inişte ${in_.toFixed(1)} m/sn; fren durdurur`)}
    const sag=git('bisiklet',{f:1,s:1},0,0,.5,{v:5}),yavas=git('bisiklet',{f:1,s:1},0,0,.5,{v:2}),geri=git('kaykay',{f:-1},0,0,3),it=git('kaykay',w,0,0,.5),kay=git('kaykay',w,0,0,8);
    ok(sag.a>0&&yavas.a>sag.a&&geri.v===0&&it.it&&!kay.it&&BASAMAK<.35&&kadans(0)===0&&kadans(7.8)<1.8,'binek dönüşü','D sağa döner, hızlıyken geniş döner, geri gidilmez, kaykay hızlanırken itilir sonra kayar');
    {const {sahipSec}=await import('../src/karakter/binek.js'),L=[{tur:'bisiklet',x:0,z:0},{tur:'bisiklet',x:5,z:0},{tur:'kaykay',x:1,z:0}],a=sahipSec(L,'bisiklet',1,0,8);a.sahip={};const b=sahipSec(L,'bisiklet',1,0,8),c=sahipSec(L,'bisiklet',1,0,3),d=sahipSec(L,'kaykay',1,0,8,()=>null);a.sahip=null;ok(a===L[0]&&b===L[1]&&!c&&!d&&sahipSec(L,'bisiklet',1,0,8)===a,'bineğe tek kişi','arkadaşın aldığı araç ikinci kişiye verilmez, inince açılır')}
    const {DURUS,SURER}=await import('../src/karakter/anim.js'),{A,YEDEK}=await import('../src/world/durus.js');await import('../src/karakter/binek-durus.js');
    ok([A.BISIKLET,A.KAYKAY,A.ITIS].every(a=>{const X=new Float32Array(48);if(!DURUS[a]||!SURER.has(a)||YEDEK[a]===undefined)return false;for(let i=0;i<40;i++){DURUS[a](X,i*.05,0,{ph:i*.03,yat:.1,v:6},{sc:.95+i*.002});if(X.some(v=>!Number.isFinite(v)))return false}return true}),'binek duruşları','üçü de tanımlı, eski sürümde karşılığı var, her anda sayı')}
  {const {ODA}=await import('../src/denge.js'),{ESYA,esyaAl,esyaFiyat,esyaKoy,odadaki}=await import('../src/odam.js'),s=ac('hayat'),L=()=>[...odadaki(s)].join(),cizim=readFileSync(new URL('../src/world/ic/oda-esya.js',import.meta.url),'utf8');
    ok(ESYA.length>=5&&ESYA.every(([k])=>ODA[k]>0&&cizim.includes(`yap('${k}'`))&&Object.keys(ODA).length===ESYA.length&&ESYA.every(([k],i)=>!i||ODA[k]>=ODA[ESYA[i-1][0]]),'oda eşyaları',ESYA.length+' eşya, her birinin fiyatı ve çizimi var');
    const al=esyaAl(s,'harita'),iki=esyaAl(s,'harita'),b=s.get('atm');s.set('atm',ODA.gitar-1);const az=esyaAl(s,'gitar'),yok=esyaAl(s,'taht')||esyaKoy(s,'gitar',1);esyaKoy(s,'harita',0);const k=L();esyaKoy(s,'harita',1);ok(al&&!iki&&b===PARA0-ODA.harita&&!az&&!yok&&k===''&&L()==='harita'&&s.get('atm')===ODA.gitar-1,'oda eşyası alma','bir kez ödenir, para yetmezse olmaz, kaldırıp koymak ücretsiz');
    s.set('odaEsya',{harita:'x',gitar:1,taht:1});const bz=L();s.mod('sandbox');ok(bz==='gitar'&&!L()&&esyaFiyat(s,'gitar')===0&&esyaAl(s,'gitar')&&L()==='gitar','oda eşyası kaydı','bozuk değer sayılmaz; her modun odası ayrı, Sandbox ücretsiz')}
  {const s=ac('yaris'),a=TEKRAR.concat(.4).map(()=>kazan(s,'x','a',1000));ok(a.join()==='1000,850,700,550,400,400'&&kazan(s,'x','b',1000)===1000&&kazan(s,'x','a',1000)===1000&&s.get('atm')===PARA0+5900,'aynı iş üst üste','giderek az verir, başka iş yapınca düzelir')}
  ok(yarisOdul(4000,1,1)===400&&yarisOdul(4000,4,1)===80&&yarisOdul(4000,1,2)===540&&dersOdul(59)===0&&dersOdul(100,true)===330&&HAFTA[0]>yarisOdul(6200,1,2),'ödüller','yola, sıraya ve zorluğa göre');
  ok(madalya(R[0],500)===0&&madalya(R[0],SURE[R[0]][0])===1&&madalya(R[0],10)===3&&madalyaOdul(0,3)===MADALYA.reduce((a,b)=>a+b)&&madalyaOdul(3,3)===0,'madalyalar','altını doğrudan alan aradakileri de alır');
  const T=await D.olc(),y=D.yarisHizi(T.kalos)*60,h=D.hayatHizi()*60,K=D.koleksiyon(T),ilk=(ARABA.city-PARA0)/y*60,son=K.at(-1)[2]/60;ok(T.kalos.every((r,i)=>r.t[0]<SURE[R[i]][0])&&T.sahmeran.every((r,i)=>r.t[1]>SURE[R[i]][2]*.94),'madalya süreleri','bronz Kalos\'la alınır, altın kolay gelmez');
  ok(y>4000&&y<7000&&h>2000&&h<4500&&ilk<15&&son>10&&son<30,'denge',`saatte Yarış ${Math.round(y)}, Kampüs hayatı ${Math.round(h)} ₺; ilk araba ${Math.round(ilk)} dk, hepsi ${son.toFixed(0)} saat`)}

// aşağıdaki dosyalar three.js'i de çağırır: tarayıcı olmadığı için boş bir tuval verilir
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const {Car,Colliders,SPECS,carVsCar,oyuncuCekisi}=await import('../src/car/physics.js'),{Park}=await import('../src/car/park.js'),{darbe,hasarKur,hasarOku,hasarSoguma,hasarTop,hasarYaz}=await import('../src/car/hasar.js');
const {ODUL,hafta,isle,kalan:kalanH,secim,tarih}=await import('../src/hafta.js'),{konusmalar,serpistir}=await import('../src/ses/music.js');
const DUZ={surface:(x,z,h,o)=>{o.y=0;o.m=0;return o}},H=1/240,arac=(k,x,z=0,psi=0)=>{const c=new Car(SPECS[k],DUZ);c.place(x,z,psi);return c};

girdiTest(ok,{Car,SPECS});cekisTest(ok,{Car,SPECS,oyuncuCekisi});savrulmaTest(ok,{Car,SPECS,oyuncuCekisi});await yikimTest(ok,{Car,SPECS,Colliders});await motorTest(ok);
await parcacikTest(ok,{Car,Colliders,SPECS,carVsCar});
console.log('İtme ve hasar');
{const it=(x,hb,gaz,v=0)=>{const a=arac('sahmeran',x),b=arac('i20',0);a.vx=v;b.in.hb=hb;for(let i=0;i<960;i++){a.in.thr=gaz;a.step(H);b.step(H);carVsCar(a,b)}return b.x},bos=it(-4.4,0,1),fren=it(-4.4,1,1),az=it(-4.4,0,.25),vur=it(-6,1,0,10);
  ok(bos>15&&fren>10&&fren<bos,'dayanıp itme',`4 sn'de ${bos.toFixed(1)} m, el freniyle ${fren.toFixed(1)} m`);ok(az>2,'hafif gazla itme',az.toFixed(1)+' m');ok(vur>5,'36 km/s çarpma',`el freni çekili araç ${vur.toFixed(1)} m gider`);
  const d=arac('i20',0);for(let i=0;i<960;i++)d.step(H);ok(Math.hypot(d.x,d.z)<.001,'dokunulmayan araç','yerinde durur');
  const ga=arac('sahmeran',4.4),gb=arac('i20',0);gb.in.hb=1;for(let i=0;i<960;i++){ga.in.brk=1;ga.step(H);gb.step(H);carVsCar(ga,gb)}ok(gb.x<-3,'geri viteste itme',`4 sn'de ${(-gb.x).toFixed(1)} m`);
  // iki bilgisayar: herkes kendi arabasını yürütür, öbürünü gecikmeyle görür. L: tek yön gecikme (ms), kb: arkadaşın gazı (bana dönük), dv: arkadaşın arkası duvar
  {const ag=(L,{v=0,vb=0,ga=1,kb=0,dv=0,x=-4.4,yon=0}={})=>{let T=1e5;const gn=performance.now;performance.now=()=>T;globalThis.location??={hash:''};try{
      const M=[0,1].map(i=>{const n=new Net,me=arac(i?'i20':'sahmeran',i?0:x,0,i?yon:0),e={p:arac(i?'sahmeran':'i20',i?x:0)};n.slot=i;n.on=true;n.rtt=L;n.L=[{i:1-i,n:'x'}];itilir(e,()=>me,()=>n.yanit);return{n,e,me,q:[],i}});M[0].me.vx=v;M[1].me.vx=vb;
      const dur=c=>{if(dv&&c.x>.5){c.x=.5;c.setW(Math.min(0,c.wvx),c.wvz)}};let ic=9;for(const m of M)m.n.send=o=>{if(o.t==='s')M[1-m.i].q.push([T+L,{t:'s',i:m.i,d:o.d}])};
      for(let f=0;f<276;f++){T+=1000/60;for(const m of M){while(m.q[0]?.[0]<=T)m.n.msg(m.q.shift()[1]);const k=m.n.peers.get(1-m.i),p=m.e.p,q=m.me;
          if(k){const o=m.n.sample(k);itilmis(m.e,o,1/60);Object.assign(p,{x:o.x,z:o.z,psi:o.psi,r:o.r,speed:Math.hypot(o.vx,o.vz),thr:o.thr});p.setW(o.vx,o.vz)}
          if(f>=36){q.in.thr=m.i?kb:ga;for(let j=0;j<4;j++){q.step(H);if(m.i)dur(q);if(k){if(!m.i&&m.e.it>=0)dur(p);carVsCar(q,p)}}}
          m.n.tick(1/60,()=>[q.x,q.z,q.y,q.psi,q.wvx,q.wvz,q.r,0,0,q.thr,q.brk,...Array(19).fill(0)])}
        ic=Math.min(ic,M[1].me.x-M[0].me.x)}
      return{b:M[1].me.x,a:M[0].me.x,ic}}finally{performance.now=gn}},y=v=>v.toFixed(1);
    const E=[5,60,140],it=E.map(L=>ag(L)),cz=E.map(L=>ag(L,{x:-6,v:10,ga:0})),kf=E.map(L=>ag(L,{x:-12,v:10,vb:10,ga:0,yon:Math.PI})),kr=E.map(L=>ag(L,{kb:1,yon:Math.PI})),dv=E.map(L=>ag(L,{dv:1}));
    ok(it.every(q=>q.b>10)&&cz.every(q=>q.b>5),'arkadaşın arabasını itme',`gecikme ${E.join(', ')} ms: 4 sn'de ${it.map(q=>y(q.b)).join(', ')} m; 36 km/s çarpınca ${cz.map(q=>y(q.b)).join(', ')} m`);
    ok(kf.every(q=>q.b-q.a<20&&q.ic>1.8)&&kr.every(q=>q.ic>2.2)&&dv.every(q=>q.b<=.5&&q.ic>4),'arkadaşla kafa kafaya','sekip gitmezler, karşılıklı gazda iç içe geçmezler, arkası duvar olan yerinde kalır')}
  const YK={surface:(x,z,h,o)=>{o.y=-x*.07;o.m=0;return o}},y=[0,4.3,8.6].map(x=>{const c=new Car(SPECS.i20,YK);c.place(x,0,0);return c});for(let i=0;i<240*6;i++){for(const c of y)c.step(H);carVsCar(y[0],y[1]);carVsCar(y[1],y[2])}const y0=y[2].x;for(let i=0;i<960;i++){for(const c of y)c.step(H);carVsCar(y[0],y[1]);carVsCar(y[1],y[2])}ok(Math.abs(y[2].x-y0)<.001,'yokuşta dayanan üç araç','birbirini itip kaymaz');
  const col=new Colliders(),L=[{kind:'sedan',x:0,z:0,psi:0},{kind:'party',x:0,z:30,psi:0}].map(l=>({...l,m:{clone(){return this},compose(){},copy(){}}})),n0=col.n,p=new Park(col,DUZ,L,null);
  const sur=(z,sn)=>{const a=arac('sahmeran',-5,z);for(let i=0;i<240*sn;i++){a.in.thr=1;a.in.steer=0;a.step(H);col.resolve(a);for(const l of p.A)carVsCar(a,l.p);p.adim(H);if(i%4===0)p.kare(1/60)}return a};let g=0;p.durdu=l=>{g=p.satir(l)};
  sur(0,3);const x=L[0].x;for(let i=0;i<240*6;i++){p.adim(H);if(i%4===0)p.kare(1/60)}ok(x>4&&!p.A.length&&L[0].o?.length===2&&g[1]===Math.round(L[0].x*100)/100,'park etmiş araç',`${L[0].x.toFixed(1)} m gider, durunca yeniden sabitlenir`);
  sur(30,2);ok(L[1].x===0&&!L[1].p,'festival aracı','yerinden oynamaz');
  p.koy(0,3,1,.2);for(let i=0;i<120;i++)p.kare(1/60);p.koy(9,1,1,1);p.koy(0,NaN,1,1);ok(Math.abs(L[0].x-3)<.05&&!p.H.length&&L[0].o.length===2,'ağdan gelen yer','kayarak yerleşir, bozuk satır atlanır');
  p.sifirla();ok(L[0].x===0&&L[0].o.length===2,'yeni oyun','araçlar ilk yerine döner');
  const h=hasarKur(arac('sahmeran',0));darbe(h,2.2,0,1.5);const az2=hasarTop(h.has);darbe(h,2.2,-.7,9);const s=hasarYaz(h.has);ok(az2===0&&h.has[0]>h.has[1]&&h.has[4]===0&&h.has[5]===0&&/^\d{6}$/.test(s)&&hasarYaz(hasarOku(s))===s,'hasar bölgesi',`ön sola 32 km/s: ${s}, 5 km/s iz bırakmaz`);
  const o=h.has[0];darbe(h,2.2,-.7,9);const ayni=h.has[0]===o;hasarSoguma(h,1);darbe(h,2.2,-.7,9);ok(ayni&&h.has[0]>o,'aynı çarpışma','bir kez sayılır, ikincisi üstüne biner')}

console.log('Honda City');
{const S=SPECS.city||{},c=new Car({...SPECS.i20,...S},DUZ);c.place(0,0,0);c.in.thr=1;let t=0;for(let i=1;i<=240*60;i++){c.step(H);if(!t&&c.vx>100/3.6)t=i*H}const v=c.vx*3.6;
  ok(S.hp===121&&S.tq===145,'güç ve tork','121 bg, 145 Nm');ok(t>9&&t<11,'0-100',t.toFixed(1)+' sn, gerçeği 10,2-10,6');ok(v>188&&v<202,'son hız',v.toFixed(0)+' km/s, gerçeği 196-198')}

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
  {const ac=()=>new Promise((r,no)=>{const w=new WebSocket(u.replace('http','ws')+'mp',{headers:{origin:u.slice(0,-1)}});w.L=[];w.onmessage=e=>w.L.push(JSON.parse(e.data));w.onopen=()=>r(w);w.onerror=no}),bek=t=>new Promise(r=>setTimeout(r,t)),/* sabit süre yoğun bilgisayarda yetmiyordu: gelene kadar bekler, en çok 5 sn */ gelsin=async f=>{const s=Date.now();while(!f()&&Date.now()-s<5e3)await bek(10)},kac=(w,t)=>w.L.filter(m=>m.t===t).length,a=await ac(),b=await ac(),yaz=(w,m)=>w.send(JSON.stringify({t:'yaz',m}));yaz(a,'adsiz');a.send(JSON.stringify({t:'hi',n:'Ali'}));b.send(JSON.stringify({t:'hi',n:'Ece'}));yaz(a,'  mer\u202ehaba\n ');yaz(a,'x'.repeat(400));yaz(a,'   ');for(let i=0;i<9;i++)yaz(a,'s'+i);for(const L of[[[3,1.5,2,.1]],[[1,2,3]],[['x',1,2,3]],[],Array(41).fill([1,1,1,1])])a.send(JSON.stringify({t:'park',L}));for(const L of[[[3,1.5,1,0,9,.1]],[[1,2,3,4]],[['x',1,2,3,4,5]],[]])a.send(JSON.stringify({t:'yik',L}));await gelsin(()=>kac(a,'yaz')>4&&kac(b,'yaz')>4&&kac(b,'park')&&kac(b,'yik'));await bek(150)/* fazlası gelmesin */;
    const Y=b.L.filter(m=>m.t==='yaz');ok(Y[0]?.m==='mer haba'&&Y[1]?.m.length===160&&Y.length===5&&a.L.filter(m=>m.t==='yaz').length===5,'sohbet','temizlenir, 160 harfte kesilir, hız sınırı var');const K=b.L.filter(m=>m.t==='park');ok(K.length===1&&K[0].L[0].join()==='3,1.5,2,0.1'&&!a.L.some(m=>m.t==='park'),'itilen araçlar','diğer oyunculara gider, bozuk ileti gitmez');const YI=b.L.filter(m=>m.t==='yik');ok(YI.length===1&&YI[0].L[0].join()==='3,1.5,1,0,9,0.1'&&!a.L.some(m=>m.t==='yik'),'yıkılan eşyalar','diğer oyunculara gider, bozuk ileti gitmez');
    // duruş: 31'den büyüğü de aynı odadan geçer. Eski sürüm 30. alanı bilmez, 21'deki yakın duruşu gösterir
    globalThis.location??={hash:''};A.DENEME=40;YEDEK[40]=A.CROSS;const coz=async(w,d)=>{const n=w.L.length;(w===a?b:a).send(JSON.stringify({t:'s',d}));await gelsin(()=>w.L.slice(n).some(m=>m.t==='s'));const m=w.L.slice(n).find(m=>m.t==='s'),N=new Net;N.slot=1;N.L=[{i:0,n:'Ali'}];N.msg(m);return{...N.sample(N.peers.get(0)),d:m.d}},
      durum=(an,esya)=>{const d=Array(31).fill(0);d[0]=performance.now();d[16]=1;[d[21],d[30]]=durusYaz(an,esya);return d};
    const y=await coz(b,durum(40,2)),e=await coz(b,durum(A.RUN,8)),es=await coz(b,durum(A.SIT,3).slice(0,30)),bi=await coz(b,Object.assign(durum(A.WAVE,1),{30:77}));delete A.DENEME;delete YEDEK[40];
    ok(y.an===40&&y.esya===2&&e.an===A.RUN&&e.esya===8,'yeni duruş','31\'den büyük numara odadan geçer, eldeki eşya karışmaz');ok(y.d[21]%32===A.CROSS&&y.d[21]>>5===2&&es.an===A.SIT&&es.esya===3&&bi.an===A.WAVE&&bi.esya===1,'eski sürümle aynı oda','bilinmeyen duruşun yerine yakını görünür');
    // Dört kişilik yerel oda: geç ulaşan birinci, aynı bildirimin tekrarı ve rövanş.
    const c=await ac(),d=await ac(),gonder=(w,m)=>w.send(JSON.stringify(m)),son=(w,t)=>w.L.filter(m=>m.t===t).at(-1);
    gonder(c,{t:'hi',n:'Ada'});gonder(d,{t:'hi',n:'Can'});await gelsin(()=>son(a,'list')?.L.length===4);
    const basla=async()=>{const eski=son(a,'race')?.at;gonder(a,{t:'race',r:0,l:1});await gelsin(()=>son(d,'race')?.at!==eski);return son(d,'race').at};
    const at=await basla(),bit=(w,T,id=at)=>gonder(w,{t:'fin',at:id,T,b:T});
    bit(a,90);await bek(30);bit(b,89.98);bit(b,89.98);bit(d,91);
    const sira=w=>son(w,'bitis')?.L.map(q=>q.i).join();
    await gelsin(()=>[a,b,c,d].every(w=>sira(w)==='1,0,3'));
    ok([a,b,c,d].every(w=>sira(w)==='1,0,3'),'Wi-Fi yakın bitiş','dört ekranda aynı sıra, tekrarlı bildirim tek sıra');
    b.close();await gelsin(()=>son(a,'list').L.length===3);bit(c,95);
    await gelsin(()=>sira(a)==='1,0,3,2');ok(sira(a)==='1,0,3,2','ayrılan birinci','yarış bitmeden ayrılsa da listede kalır');
    const yeni=await basla();bit(d,70,at);bit(a,85,yeni);await gelsin(()=>son(a,'bitis')?.at===yeni);
    ok(sira(a)==='0'&&yeni!==at,'rövanş','eski yarışın bildirimi alınmaz');
    c.close();d.close();a.close()}srv.close();srv.closeAllConnections?.();
  {const V=Object.values(A),k=V.filter(v=>v>31&&!(YEDEK[v]<32));ok(new Set(V).size===V.length&&!k.length,'duruş numaraları',k.length?'eski karşılığı yok: '+k:V.length+' duruş, numaralar tek')}
  ok(adresBul('x https://api.trycloudflare.com/tunnel y')===''&&adresBul('|  https://ab-cd-1.trycloudflare.com  |')==='https://ab-cd-1.trycloudflare.com','tünel adresi','çıktıdan okunur')}
console.log('İnternet odaları');
{const site='https://ornek.test',srv=odaSunucu({kaynak:[site],sakla:700,bosBekle:300,enYanlis:3,vekil:'x-kim'});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const W=t=>new Promise(r=>setTimeout(r,t)),P=srv.address().port;
  const gir=(q,o=site,kim='a')=>new Promise(r=>{const s=new WebSocket(`ws://127.0.0.1:${P}/mp?${q}`,{headers:{origin:o,'x-kim':kim}}),c={s,M:[],al:t=>c.M.filter(m=>m.t===t),yolla:m=>s.send(JSON.stringify(m))};s.onmessage=e=>{const m=JSON.parse(e.data);c.M.push(m);if(['you','yok','full','mesgul'].includes(m.t)){c.i=m.i;c.k=m.k;c.j=m.j;c.t=m.t;if(m.t==='you')c.yolla({t:'hi',n:'Oyuncu',c:'karaca'});r(c)}};s.onerror=()=>{c.t??='ret';r(c)}});
  const son=c=>c.al('list').at(-1)?.L??[],a=await gir('yeni=1'),b=await gir('k='+a.k.toLowerCase()),x=await gir('yeni=1');await W(60);
  ok(a.t==='you'&&/^[A-Z]{5}$/.test(a.k)&&b.i===1&&x.k!==a.k&&son(a).length===2&&son(x).length===1,'oda kur, kodla gir','iki ayrı oda');
  {const N=new Net,M=new Net;a.yolla({t:'hi',n:'A',o:'abc123def456'});b.yolla({t:'hi',n:'B',o:'<kötü>zzz'});await W(60);N.msg({t:'list',L:son(b)});const ilk=N.oda;N.msg({t:'list',L:[{i:1,n:'B',o:'zzzzzzzzzzzz',h:1}]});M.msg({t:'list',L:[{i:0,n:'A',h:1}]});ok(ilk==='abc123def456'&&N.oda===ilk&&M.oda===''&&son(a)[1].o==='kötüzzz'.replace(/[^0-9a-z]/g,''),'oda kimliği','kurucununki geçer, kurucu değişince aynı kalır, eski sunucuda boş')}
  b.yolla({t:'s',d:[1,2,3]});await W(60);ok(a.al('s').length===1&&!x.al('s').length,'iletiler','yalnız kendi odasına gider');
  b.yolla({t:'race',r:1,l:3});await W(40);const r0=a.al('race').length;a.yolla({t:'race',r:1,l:3});await W(60);ok(!r0&&b.al('race').length===1,'yarış','yalnız kurucu başlatır');
  const c=await gir('k='+a.k),d=await gir('k='+a.k),e=await gir('k='+a.k);ok(d.t==='you'&&e.t==='full','dolu oda','beşinci kişi giremez');
  // eleme: hakemlik sunucuda denetlenir. kon: oyuncu yarışta mı
  {const kon=(p,y)=>p.yolla({t:'s',d:[...Array(22).fill(0),y]}),E=()=>b.al('ele').map(m=>m.i+':'+m.p).join(),el=(p,i)=>p.yolla({t:'ele',i,p:9});for(const p of[a,b,c,d])kon(p,1);
    a.yolla({t:'race',r:1,l:1});await W(40);el(a,3);await W(40);const klasik=E();a.yolla({t:'race',r:1,l:1,e:1});await W(40);el(b,0);el(c,1);el(d,3);await W(40);const hile=E();
    el(a,3);el(a,3);el(a,7);el(a,'x');await W(40);const bir=E();el(a,0);await W(40);kon(a,0);await W(40);el(a,1);el(c,1);await W(40);const cikti=E();el(b,2);await W(40);el(b,1);await W(40);
    ok(!klasik&&!hile&&bir==='3:4'&&cikti==='3:4,0:3'&&E()==='3:4,0:3,2:2','eleme hakemi','yalnız kurucu, o çıktıysa yarıştaki en küçük numara; bir kişi bir kez elenir')}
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
