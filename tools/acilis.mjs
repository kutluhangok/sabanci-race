// Oyunu gerçek bir tarayıcıda, görünmeden açar: menüye geliyor mu, gezinti başlıyor mu, hata ekranı ve yedek çalışıyor mu.
//   npm run test:acilis            (önce npm run build)
// Ek paket istemez: kurulu Chrome ya da Edge kullanılır (başka yerdeyse CHROME=yol). Ekran kartı gerekmez; çizim komutları
// boşa çevrilir, yoksa kartsız sunucuda tek kare saniyeler sürer. Görüntünün doğruluğunu DEĞİL, kodun hatasız açıldığını dener.
import {spawn} from 'node:child_process';
import {createReadStream,existsSync,mkdtempSync,rmSync,statSync} from 'node:fs';
import {createServer as http} from 'node:http';
import {tmpdir} from 'node:os';
import {extname,join,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer as vite} from 'vite';
const KOK=fileURLToPath(new URL('..',import.meta.url)),W=t=>new Promise(r=>setTimeout(r,t)),t0=Date.now(),bad=[];
const ok=(c,ad,ne)=>{console.log((c?'  tamam  ':'  HATA   ')+ad+': '+ne);if(!c)bad.push(ad)};
const yol=[process.env.CHROME,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p));
if(!yol){console.log('Chrome bulunamadı. CHROME=yol ile göster.');process.exit(process.env.CI?1:0)}
if(!existsSync(join(KOK,'dist/index.html'))){console.log('Önce npm run build çalıştır.');process.exit(1)}

// --- sunucular: geliştirme (dosyalar tek tek, sırası farklı) ve derlenmiş sürüm
const gel=await vite({root:KOK,logLevel:'error',server:{port:0,host:'127.0.0.1',hmr:false,watch:null}});await gel.listen();const GEL=`http://127.0.0.1:${gel.httpServer.address().port}/`;
const TUR={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const der=http((q,r)=>{const f=join(KOK,'dist',normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)).replace(/[\\/]$/,'/index.html'));if(!existsSync(f)||!statSync(f).isFile()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TUR[extname(f)]||'application/octet-stream'});createReadStream(f).pipe(r)});
await new Promise(r=>der.listen(0,'127.0.0.1',r));const DER=`http://127.0.0.1:${der.address().port}/`;

// --- tarayıcı
const prof=mkdtempSync(join(tmpdir(),'sr-acilis-')),P=spawn(yol,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=640,360','--mute-audio','--no-first-run','--disable-extensions','--disable-background-timer-throttling','--disable-renderer-backgrounding',...(process.env.CI?['--no-sandbox']:[]),'about:blank']);
const son=async k=>{clearTimeout(zam);await Promise.race([c('Browser.close').catch(()=>{}),W(1500)]);P.kill();await gel.close().catch(()=>{});der.close();await W(400);try{rmSync(prof,{recursive:true,force:true,maxRetries:4,retryDelay:300})}catch{}process.exit(k)};
const zam=setTimeout(()=>{console.error('Süre doldu');son(1)},+process.env.SURE||150e3);
const s=new WebSocket(await new Promise((r,no)=>{let b='';P.stderr.on('data',d=>{const m=(b+=d).match(/ws:\/\/\S+/);if(m)r(m[0])});P.on('exit',()=>no(new Error('Chrome kapandı: '+b.slice(-400))))}));await new Promise(r=>s.onopen=r);
let n=0;const B=new Map(),H=new Map();s.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const q=B.get(m.id);B.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result)}else if(m.method==='Runtime.exceptionThrown')H.get(m.sessionId)?.push((m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text).slice(0,500))};
const c=(method,params={},sessionId)=>new Promise((r,x)=>{const id=++n;B.set(id,[r,x]);s.send(JSON.stringify({id,method,params,sessionId}))});
const BOS="for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements','generateMipmap','texSubImage2D','texSubImage3D','blitFramebuffer','clear'])WebGL2RenderingContext.prototype[k]=()=>{};";
/** ayrı kayıtlı (gizli pencere gibi) yeni sayfa */
async function sayfa(url,{kayit={},once='',engel=[]}={}){const{browserContextId}=await c('Target.createBrowserContext'),{targetId}=await c('Target.createTarget',{url:'about:blank',browserContextId}),{sessionId:S}=await c('Target.attachToTarget',{targetId,flatten:true}),E=[];H.set(S,E);
  await Promise.all([c('Runtime.enable',{},S),c('Page.enable',{},S),c('Network.enable',{},S)]);if(engel.length)await c('Network.setBlockedURLs',{urls:engel},S);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:BOS+`try{if(!sessionStorage.getItem('kuruldu')){sessionStorage.setItem('kuruldu','1');const k=${JSON.stringify({oneri:'1',opt:'{"quality":0}',...kayit})};for(const a in k)localStorage.setItem('sr_'+a,k[a])}}catch{}`+once},S);await c('Page.navigate',{url},S);
  const js=async t=>{const r=await c('Runtime.evaluate',{expression:t,awaitPromise:true,returnByValue:true,userGesture:true},S);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  const bek=async(t,ms)=>{const b=Date.now();while(Date.now()-b<ms){if(await js(`!!(${t})`).catch(()=>false))return(Date.now()-b)/1000;await W(250)}return 0};
  return{js,bek,E,kapat:()=>c('Target.disposeBrowserContext',{browserContextId}).catch(()=>{})}}
const MENU="document.querySelector('#menu')&&!document.querySelector('#menu').hidden",HATA="document.querySelector('#hata')";
const ilk=p=>p.js(`document.querySelector('#hata pre')?.textContent||document.querySelector('#load p')?.textContent||'sayfa boş'`).catch(e=>e.message);

async function acilis(ad,url,o={}){const p=await sayfa(url,o),t=await p.bek(`${MENU}||${HATA}`,100e3),m=t&&await p.js(`!!(${MENU})&&!${HATA}`);ok(m&&!p.E.length,ad,m&&!p.E.length?`menü ${t.toFixed(0)} sn`:p.E[0]||await ilk(p));return[p,m]}
const isler=[
  // geliştirme sunucusu: modül sırası derlenmiş sürümden farklıdır, yalnız burada çıkan hatalar olur
  async()=>{const[p,m]=await acilis('geliştirme sürümü',GEL+'?mobil&dev');if(m){const r=await p.js(`(async()=>{for(let i=0;i<80&&!window.READY;i++)await new Promise(r=>setTimeout(r,100));G.opt.mode='free';await G.start();const t=G.D.time;for(let i=0;i<450&&G.D.time-t<.5;i++)await new Promise(r=>setTimeout(r,100));return[G.S.state,G.D.time-t>=.5,!!document.querySelector('#hata')].join()})()`).catch(e=>e.message);ok(r==='race,true,false'&&!p.E.length,'gezinti',p.E[0]||(r==='race,true,false'?'başladı, hata yok':r))}await p.kapat()},
  // masaüstü düzeni: son aşama kartsız sunucuda dakikalar sürdüğü için, bütün kodun yüklendiği yere kadar beklenir
  async()=>{const p=await sayfa(GEL),S="document.querySelector('#load p')?.textContent==='Son hazırlık'",t=await p.bek(`${S}||${HATA}`,100e3),m=t&&!p.E.length&&!await p.js(`!!${HATA}`).catch(()=>false);ok(m,'masaüstü düzeni',m?`son aşamaya ${t.toFixed(0)} sn`:p.E[0]||await ilk(p));await p.kapat()},
  async()=>{const[p,m]=await acilis('derlenmiş sürüm, bozuk ayar kaydıyla',DER+'?mobil',{kayit:{opt:'{"car":"yok","sky":7,"mode":"x","quality":9,"route":-3}'}});
    if(m){const r=await p.js(`(async()=>{const once=JSON.parse(HATA.yedek());document.querySelector('[data-a=ayarlar]')?.click();await new Promise(r=>setTimeout(r,300));const f=document.querySelector('#ayr input[type=file]');if(!f)return'yedek düğmesi yok';once.kayit.name='"Yedekten"';const koy=async t=>{const d=new DataTransfer();d.items.add(new File([t],'k.json'));f.files=d.files;f.dispatchEvent(new Event('change'));await new Promise(r=>setTimeout(r,300))};await koy('{}');const red=document.querySelector('#ayV').textContent;await koy(JSON.stringify(once));const hazir=document.querySelector('#ayV').textContent;document.querySelector('#ayV').click();return[red,hazir].join()})()`).catch(e=>e.message);
      await W(600);const ad=await p.js(`localStorage.getItem('sr_name')`).catch(()=>null);ok(r==='Yedekten yükle,Üzerine yaz'&&ad==='"Yedekten"','kayıt yedeği',ad==='"Yedekten"'?'bozuk dosya girmez, doğru dosya yüklenir':r)}await p.kapat()},
  async()=>{const p=await sayfa(DER+'?mobil',{engel:['*campus.json*']}),t=await p.bek(HATA,40e3);ok(t,'inmeyen dosya','hata ekranı '+(t?`${t.toFixed(0)} sn sonra çıktı`:'çıkmadı'));await p.kapat()},
  async()=>{const p=await sayfa(DER+'?mobil',{once:"HTMLCanvasElement.prototype.getContext=()=>null;"}),t=await p.bek(HATA,40e3),y=t?await p.js(`${HATA}.innerText`):'';ok(/3B/.test(y),'3B görüntü yoksa',t?'hata ekranı nedenini söylüyor':'hata ekranı çıkmadı');await p.kapat()},
];
console.log('Tarayıcıda açılış');await Promise.all(isler.map(f=>f().catch(e=>ok(false,'test',e.message))));
console.log(bad.length?'\nBaşarısız: '+bad.join(', '):`\nHepsi geçti (${Math.round((Date.now()-t0)/1000)} sn)`);await son(bad.length?1:0);
