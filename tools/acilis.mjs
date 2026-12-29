// Oyunu gerçek bir tarayıcıda, görünmeden açar: menüye geliyor mu, gezinti başlıyor mu, hata ekranı çalışıyor mu.
//   npm run test:acilis            (önce npm run build)
// Ek paket istemez: kurulu Chrome ya da Edge kullanılır (başka yerdeyse CHROME=yol). Ekran kartı gerekmez; çizim komutları
// boşa çevrilir, yoksa kartsız sunucuda tek kare saniyeler sürer. Görüntünün doğruluğunu DEĞİL, kodun hatasız açıldığını dener.
import {spawn} from 'node:child_process';
import {createReadStream,existsSync,mkdtempSync,readFileSync,readdirSync,rmSync,statSync} from 'node:fs';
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
const HK=process.env.HATALAR=mkdtempSync(join(tmpdir(),'sr-hata-')); // denenen bildirimler depoya yazılmasın
const gel=await vite({root:KOK,logLevel:'error',server:{port:0,host:'127.0.0.1',hmr:false,watch:null}});await gel.listen();const GEL=`http://127.0.0.1:${gel.httpServer.address().port}/`;
const TUR={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const der=http((q,r)=>{const f=join(KOK,'dist',normalize(decodeURIComponent(new URL(q.url,'http://x').pathname)).replace(/[\\/]$/,'/index.html'));if(!existsSync(f)||!statSync(f).isFile()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TUR[extname(f)]||'application/octet-stream'});createReadStream(f).pipe(r)});
await new Promise(r=>der.listen(0,'127.0.0.1',r));const DER=`http://127.0.0.1:${der.address().port}/`;

// --- tarayıcı
const prof=mkdtempSync(join(tmpdir(),'sr-acilis-')),P=spawn(yol,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=640,360','--mute-audio','--no-first-run','--disable-extensions','--disable-background-timer-throttling','--disable-renderer-backgrounding',...(process.env.CI?['--no-sandbox']:[]),'about:blank']);
const son=async k=>{clearTimeout(zam);await Promise.race([c('Browser.close').catch(()=>{}),W(1500)]);P.kill();await gel.close().catch(()=>{});der.close();await W(400);try{rmSync(HK,{recursive:true,force:true});rmSync(prof,{recursive:true,force:true,maxRetries:4,retryDelay:300})}catch{}process.exit(k)};
const zam=setTimeout(()=>{console.error('Süre doldu');son(1)},+process.env.SURE||240e3);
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
/** oyuncu kayıtları: eski (tek kayıttan önceki dağınık anahtarlar), bozuk, boş ve dolu. Aynı sayfa sırayla yenilenir; bakılan yer oyuncunun gördüğü menü ve tarayıcıdaki kayıttır */
// kabul edilmiş fotoğraf işi: görev motoruna açılışta taşınır (src/game/mesaj.js mesajKur)
const FOTO='{"alper":{"L":[],"y":0,"t":{"tip":"foto","y":"Göl","self":false,"aktif":1}}}',ESKI={mesaj:FOTO,opt:'{"car":"yok","sky":7,"mode":"x","quality":9,"route":-3}',plate:'"34 KYT 16"',name:'"Deneme"',atm:'4321',karne:'{"kafa":{"s":80,"n":2}}'};
const GOR="(()=>{let k=null;try{k=JSON.parse(localStorage.getItem('sr_kayit'))}catch{}return{ekran:document.querySelector('#menu').dataset.e,plaka:document.querySelector('#pt').textContent,ad:document.querySelector('#nm').value,para:k?.b?.['hayat.para']?.bakiye,surum:k?.v,transkript:k?.b?.['hayat.ilerleme']?.transkript?.kafa?.s,bozuk:localStorage.getItem('sr_kayit_bozuk'),uyari:document.querySelector('#msg').textContent,devam:!document.querySelector('#dvm').hidden}})()";
async function kayitlar(){const[p,m]=await acilis('eski kayıt, ayarı bozuk',DER+'?mobil',{kayit:ESKI});if(!m){await p.kapat();return}
  const bak=async(ad,f,ne)=>{const g=await p.js(GOR).catch(e=>({hata:e.message})),d=f(g)&&!p.E.length;ok(d,ad,d?ne:p.E[0]||JSON.stringify(g));p.E.length=0};
  /** kaydı değiştir, sayfayı yenile, menüyü bekle */
  const yeniden=async(ad,kur)=>{await p.js(`${kur};window.once=1;location.reload()`).catch(()=>{});const t=await p.bek(`!window.once&&(${MENU}||${HATA})`,100e3),v=t&&await p.js(`!${HATA}`);if(!v)ok(false,ad,p.E[0]||await ilk(p));return v};
  const tam=g=>g.plaka==='34 KYT 16'&&g.ad==='Deneme'&&g.para===4321&&g.surum>=1&&g.transkript===80;
  await bak('eski kayıt taşındı',tam,'plaka, ad, para ve transkript tek kayıtta');
  if(await yeniden('bozuk kayıt',"localStorage.setItem('sr_kayit_yedek',localStorage.getItem('sr_kayit'));for(const k of Object.keys(localStorage))if(!/^sr_kayit/.test(k))localStorage.removeItem(k);localStorage.setItem('sr_kayit','{\"v\":1,\"b\":{\"par')"))await bak('bozuk kayıt',g=>tam(g)&&!!g.bozuk,'yedekten döndü, bozuğu sakladı');
  if(await yeniden('kayıt da yedek de bozuk',"localStorage.setItem('sr_kayit','{');localStorage.setItem('sr_kayit_yedek','x')"))await bak('kayıt da yedek de bozuk',g=>g.plaka==='34 SU 1999'&&!g.uyari,'baştan başladı, menü açık');
  // davet bağlantısıyla gelen yeni oyuncu: doğrudan oda ekranı
  if(await yeniden('boş kayıt',"localStorage.clear();location.hash='ABCD'"))await bak('boş kayıt, davet bağlantısı',g=>g.ekran==='oda'&&g.plaka==='34 SU 1999'&&g.ad===''&&!g.devam&&!g.uyari,'yeni oyuncu gibi, oda ekranında açıldı');
  // alanı oyunun silemeyeceği başka bir anahtar doldurur: eski kayıt okunur ama tek kayda yazılamaz
  if(await yeniden('dolu kayıt alanı',`localStorage.clear();for(const[k,v]of Object.entries(${JSON.stringify(ESKI)}))localStorage.setItem('sr_'+k,v);{let t='',n=1<<22;while(n>=1){try{localStorage.setItem('dolgu',t+'x'.repeat(n));t+='x'.repeat(n)}catch{}n=n>>1}}`))await bak('dolu kayıt alanı',g=>g.plaka==='34 KYT 16'&&g.ad==='Deneme'&&g.surum===undefined&&/Kayıt yazılamıyor/.test(g.uyari),'açıldı, ilerleme görünüyor, oyuncuya söylendi');
  await p.kapat()}
/** ana menü: dört mod, klavye ve oyun koluyla gezinme, modların devam kaydı birbirine karışmıyor */
const GEZ=`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),R=[],q=s=>document.querySelector(s),ok=(c,ad)=>{if(!c)R.push(ad)},ek=()=>q('#menu').dataset.e,gor=s=>!!q(s)?.getClientRects().length;
    const tus=c=>(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true,cancelable:true})),bek=async f=>{for(let i=0;i<300&&!f();i++)await W(100);return!!f()},devam=()=>G.store.get('devam',null);
    await bek(()=>window.READY);ok(ek()==='ana'&&!G.net.on,'eski oda ayarı dört modla açılmadı');ok([...document.querySelectorAll('#menu button')].filter(b=>b.getClientRects().length&&b.classList.contains('kart')).length===4&&gor('#krE')&&!gor('#mL')&&!gor('#mR'),'açılışta dört mod ve karakter');ok(q('#mK .kart').dataset.git==='sandbox'&&/Serbest/.test(q('#mK .kart').textContent),'ilk kart Serbest değil');
    for(const e of['yaris','mini','hayat','sandbox']){q('[data-git='+e+']').click();ok(ek()===e&&gor(e==='yaris'?'#kat':'#mL')&&!gor('#ana'),e+' açılmadı');ok(gor('#go')===(e!=='mini'&&e!=='yaris'),e+' başlat düğmesi');tus('Escape');ok(ek()==='ana',e+' geri dönmedi')}
    ok(document.querySelectorAll('#mO li').length===13,'mini oyun listesi');
    {const n=G.w.spots.acts.L.filter(a=>a.t==='oyunun ekibine destek ol').length;ok(n===(q('#dsT')?3:0),'bağış düğmesi ve panolar birlikte değil: '+n)}
    document.activeElement?.blur();tus('ArrowRight');tus('ArrowRight');ok(document.activeElement?.dataset.git==='mini','ok tuşları: '+document.activeElement?.id);
    const kol={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))},bas=async i=>{kol.buttons[i]={pressed:true,value:1};const t=G.D.time;await bek(()=>G.D.time>t+.03);kol.buttons[i]={pressed:false,value:0};const u=G.D.time;await bek(()=>G.D.time>u+.03)};navigator.getGamepads=()=>[kol];await bas(0);ok(ek()==='mini','kolda A');await bas(1);ok(ek()==='ana','kolda B');navigator.getGamepads=()=>[];
    q('[data-git=sandbox]').click();q('#go').click();ok(await bek(()=>G.S.state==='race')&&G.foot.on,'sandbox seçilen yerde yaya başlamadı');let t=G.D.time;await bek(()=>G.D.time-t>3.5);G.menu();await W(50);ok(ek()==='ana'&&!devam(),'sandbox devam kaydı yazdı');
    q('[data-git=hayat]').click();ok(!gor('#dvB'),'kayıt yokken devam düğmesi');q('#go').click();ok(await bek(()=>G.S.state==='race')&&!G.foot.on,'kampüs hayatı ana kapıda arabayla başlamadı');await W(50);ok(G.opt.yer===2&&G.opt.yaya===1,'sandbox seçimi değişti');G.menu();await W(50);ok(!!devam(),'kampüs hayatı devam kaydı yazmadı');
    q('[data-git=hayat]').click();ok(gor('#dvB'),'devam düğmesi yok');document.activeElement?.blur();document.querySelector('#ui').dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true}));ok(await bek(()=>G.S.state==='race')&&/Kaldığın|yakın/.test(q('#msg').textContent),'Enter devam etmedi');G.menu();
    q('[data-git=yaris]').click();const K=[...document.querySelectorAll('[data-rota]')];ok(G.opt.mode==='race'&&gor('#hfG')&&K.length===G.M.routes.length&&K.length>=6&&!gor('#mL')&&!gor('#mR'),'yarış kataloğu');
    for(let i=0;i<K.length;i++){q('[data-rota="'+i+'"]').click();ok(ek()==='hazirlik'&&G.opt.route===i&&q('#mT').textContent===G.M.routes[i].n&&gor('#rtW')&&gor('#cn')&&gor('#ptE')&&gor('[data-k=sky]')&&gor('#lapW')===!G.M.routes[i].laps,'hazırlık '+i);tus('Escape');ok(ek()==='yaris','hazırlıktan kataloğa dönmedi')}
    {const oy=()=>q('#go').disabled,ad=()=>q('#cn').textContent,ileri=()=>q('#mR [data-c="1"]').click();q('[data-rota="0"]').click();ok(gor('#gal')&&!oy()&&['kalos','i20','vitara'].includes(G.opt.car),'yeni oyuncu açık arabayla başlamadı: '+G.opt.car);for(let i=0;i<14&&G.opt.car!=='city';i++)ileri();ok(oy()&&/eksik/.test(q('#gal').textContent)&&!q('#glA'),'kilitli araba: '+q('#gal').textContent);const b=G.store.get('atm',1860);G.store.set('atm',3000);G.ui.sync();q('#glA')?.click();ok(!oy()&&G.store.get('atm')===500&&G.store.get('araba')==='city','satın alma');ileri();ok(oy(),'kilit');tus('Escape');ok(G.opt.car==='city','kilitli araba seçili kaldı');G.store.set('atm',b)}
    q('[data-rota="1"]').click();ok(G.D.T.L===G.M.routes[1].len||Math.abs(G.D.T.L-G.M.routes[1].len)<30,'seçilen rota kurulmadı');q('#mG').click();ok(ek()==='yaris','Geri düğmesi');q('[data-rota="0"]').click();q('[data-v=time]').click();ok(!gor('#eleW')&&!gor('#lapW')&&!gor('#diffW'),'süreli turda gereksiz seçim');ok(G.opt.mode==='time','süreli tur');q('[data-v=race]').click();document.activeElement?.blur();document.querySelector('#ui').dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter',bubbles:true}));ok(await bek(()=>G.S.state==='count'||G.S.state==='race')&&G.S.cars.length===4,'yarış başlamadı');G.menu();ok(ek()==='yaris','yarıştan kataloğa dönmedi');q('#kat [data-geri]').click();ok(ek()==='ana','katalogdan dört moda dönmedi');Object.assign(G.opt,{yer:0,yaya:0});return R.join(', ')})()`;
/** her mod kendi kaydıyla oynanıyor mu: bellekte duran görev ve stil puanı da değişmeli. Oda: kurucunun kimliği, odada iki seçenek */
const MODGEZ=`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),R=[],q=s=>document.querySelector(s),ok=(c,ad)=>{if(!c)R.push(ad+' ('+G.store.modu+')')},bek=async f=>{for(let i=0;i<300&&!f();i++)await W(100);return!!f()},oyna=async()=>{q('#go').click();return bek(()=>G.S.state!=='menu')},m=()=>G.store.modu;
    q('[data-git=hayat]').click();ok(m()==='hayat','hayat ekranı');const para=G.store.get('atm',1860);q('#mG').click();
    q('[data-git=sandbox]').click();ok(await oyna()&&m()==='sandbox','sandbox kaydı');G.motor.K.B.deneme=1;G.motor.kaydet();G.stilKayit().en=777;G.store.set('stil',G.stilKayit());G.store.set('tune_'+G.opt.car,'1');G.menu();
    q('[data-git=hayat]').click();ok(m()==='hayat'&&!G.motor.K.B.deneme&&G.stilKayit().en!==777&&G.store.get('tune_'+G.opt.car,'')!=='1'&&G.store.get('atm',1860)===para,'sandbox ilerlemesi hayata sızdı');ok(await oyna()&&m()==='hayat','hayat oynanırken');
    {const s=G.store,b=s.get('atm',1860),z=()=>q('#tuG').textContent,boya=i=>q('#tun .sws').children[i].click();s.set('atm',1000);G.tuneStart();boya(1);ok(/400/.test(z())&&s.get('atm')===1000,'garajda önizleme: '+z());q('#tuG').click();ok(!G.S.tune&&s.get('atm')===600,'parça satın alma: '+s.get('atm'));G.tuneStart();boya(0);boya(1);ok(z()==='Kaydet ve çık','alınan parça yine para istedi: '+z());G.tuneEnd(false);s.set('atm',b)}G.menu();
    q('[data-git=yaris]').click();q('[data-rota="0"]').click();ok(await oyna()&&m()==='yaris','yarış kaydı');G.menu();q('#kat [data-geri]').click();q('[data-git=sandbox]').click();ok(G.motor.K.B.deneme===1&&G.stilKayit().en===777,'sandbox ilerlemesi geri gelmedi');q('#mG').click();
    q('[data-git=oda]').click();ok(await bek(()=>G.net.on&&G.net.oda),'oda kimliği gelmedi');q('[data-k=odaKayit] [data-v="1"]').click();const o='oda-'+G.net.odaBen;ok(m()===o,'oda kaydı');ok(await oyna()&&m()===o&&G.net.play&&!G.motor.K.B.deneme,'odada kampüs hayatı');
    q('[data-a=race]').click();ok(await bek(()=>G.opt.mode==='race')&&m()===o,'odada hayat içinden yarış');G.menu();q('[data-k=odaKayit] [data-v="0"]').click();ok(m()==='sandbox','odada sandbox');ok(await oyna()&&m()==='sandbox','odada sandbox oynanırken');q('[data-a=race]').click();ok(await bek(()=>G.opt.mode==='race')&&m()==='yaris','odada yarış');G.menu();q('#mG').click();return R.join(', ')})()`;
/** yayında Kampüs hayatı kilitli (src/kilit.js): kart, klavye, oyun kolu ve oda. Oyuncunun kaydı durur */
const KILIT=`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),R=[],q=s=>document.querySelector(s),ok=(c,ad)=>{if(!c)R.push(ad)},ek=()=>q('#menu').dataset.e,k=q('[data-git=hayat]'),oku=()=>{const b=JSON.parse(localStorage.getItem('sr_kayit')).b;return JSON.stringify(Object.keys(b).filter(a=>a.startsWith('hayat.')||a.startsWith('oda-')).sort().map(a=>[a,b[a]]))};
    const tus=(c,o=document.activeElement||document.body)=>o.dispatchEvent(new KeyboardEvent('keydown',{code:c,key:c,bubbles:true,cancelable:true})),once=oku(),gezilen=new Set;
    ok(k.disabled&&/Yakında/.test(k.textContent),'kart kilitli değil');k.click();k.dispatchEvent(new MouseEvent('click',{bubbles:true}));k.querySelector('b').click();ok(ek()==='ana','karta basınca açıldı');
    for(let i=0;i<8;i++){tus(i<4?'ArrowRight':'ArrowLeft');gezilen.add(document.activeElement?.dataset?.git)}ok(!gezilen.has('hayat')&&gezilen.has('mini')&&gezilen.has('sandbox'),'ok tuşları: '+[...gezilen]);k.focus();tus('Enter',q('#ui'));await W(60);ok(ek()==='ana','Enter açtı');
    const kol={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))},bas=async i=>{for(const v of[1,0]){kol.buttons[i]={pressed:!!v,value:v};await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))}};navigator.getGamepads=()=>[kol];const K=new Set;for(let i=0;i<4;i++){await bas(15);K.add(document.activeElement?.dataset?.git)}navigator.getGamepads=()=>[];ok(!K.has('hayat')&&K.has('mini')&&K.has('yaris'),'oyun kolu: '+[...K]);
    q('[data-git=oda]').click();const o=q('[data-k=odaKayit] [data-v="1"]'),on=()=>q('[data-k=odaKayit] .on')?.dataset.v;ok(ek()==='oda'&&o.disabled&&on()==='0','oda Sandbox a dönmedi: '+on());o.click();ok(on()==='0','odada seçildi');q('#mG').click();
    q('[data-git=sandbox]').click();ok(ek()==='sandbox','sandbox açılmadı');q('#mG').click();dispatchEvent(new Event('pagehide'));await W(100);ok(oku()===once&&/4321/.test(once),'kayıt değişti');return R.join(', ')})()`;
async function kilit(){const[p,m]=await acilis('Kampüs hayatı kilitli',DER+'?mobil',{kayit:{...ESKI,opt:'{"quality":0,"odaKayit":1}'}});if(m){const z=await p.js(KILIT).catch(e=>e.message);ok(!z&&!p.E.length,'yayında kilit',p.E[0]||z||'kart, klavye, kol ve odadan girilemiyor, kayıt duruyor')}await p.kapat()}
/** Sandbox'ın başlangıcı: araba, yer, saat ve hava seçilip başlanıyor, hatırlanıyor, öbür modlara karışmıyor; kilit ve görev yok */
const SANDBOX=`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),R=[],q=s=>document.querySelector(s),ok=(c,ad)=>{if(!c)R.push(ad)},gor=s=>!!q(s)?.getClientRects().length,bek=async f=>{for(let i=0;i<300&&!f();i++)await W(100);return!!f()},sec=(k,v)=>q('#mL [data-k='+k+'] [data-v="'+v+'"]').click(),o=G.opt;
    const mesaj=await import(new URL('src/game/mesaj.js',location.href).href),gelen=k=>{for(let i=0;i<8;i++)mesaj.mesajStep(1e4);return mesaj.kisi(k).t?.tip};
    if(q('#menu').dataset.e!=='ana')q('#mG').click();const genel=o.hava;ok(genel===2,'baştaki hava '+genel);q('[data-git=sandbox]').click();ok(gor('[data-k=hava]')&&gor('[data-k=sky]')&&gor('#yn')&&gor('#cn')&&gor('#ptE'),'seçimlerden biri yok');
    const A=new Set();for(let i=0;i<14;i++){q('#mR [data-c="1"]').click();A.add(o.car);if(q('#go').disabled||gor('#gal'))R.push('kilitli araba '+o.car)}ok(A.size===14&&G.store.serbest,'araba sayısı '+A.size);
    for(let i=0;i<14&&o.car!=='byd';i++)q('#mR [data-c="1"]').click();for(let i=0;i<6&&o.yer!==4;i++)q('[data-y="1"]').click();sec('yaya',1);sec('hava',1);ok(G.w.hava.r===1,'yağmur menüde görünmedi');sec('sky','sunset');ok(await bek(()=>G.w.sky.name==='sunset'),'saat değişmedi');
    q('#go').click();ok(await bek(()=>G.S.state==='race')&&G.foot.on&&o.car==='byd'&&Math.hypot(G.foot.x+253,G.foot.z+319)<40&&G.w.hava.kip===1,'seçimle başlamadı');
    // kampüs turu: ilk adımlar bitmeden davet gelmez; sonra tek tek gelir, oynanınca sıradaki açılır, geçilen sona kalır
    {const tur=await import(new URL('src/game/kesif.js',location.href).href),{DURAK}=await import(new URL('src/kesif.js',location.href).href),st=await import(new URL('src/game/state.js',location.href).href),D=G.D,K=['mete','onat','alper'],acik=()=>K.filter(k=>mesaj.kisi(k).t).map(k=>k+':'+mesaj.kisi(k).t.id).join(),adim=()=>{D.rehberde=false;mesaj.mesajStep(300)},eski=[...st.seen];st.seen.clear();
      D.rehberde=true;mesaj.mesajStep(1e4);ok(!acik(),'ilk adımlar sürerken davet: '+acik());adim();ok(acik()==='alper:yer_Göl','ilk davet: '+acik());adim();ok(acik()==='alper:yer_Göl','ikinci davet erken geldi: '+acik());
      mesaj.kabul('alper');ok(G.S.gps?.n==='Göl'&&acik(),'yol tarifi: '+G.S.gps?.n);st.seen.add('Göl');adim();ok(!acik()&&!G.S.gps&&tur.turDurum().n===1,'gidilen durak bitmedi');adim();ok(acik()==='mete:yer_Amfi Tiyatro','ikinci durak: '+acik());mesaj.reddet('mete');ok(!acik(),'geçilen durak kaldı');adim();ok(acik()==='onat:oyun_kahve'&&tur.davetli('kahve'),'geçince sıradaki: '+acik());
      for(const a of DURAK)a.tip==='oyun'?G.oyun.karne.add(a.ne,60):st.seen.add(a.ne);adim();ok(!acik()&&tur.turDurum().unvan==='Kampüsün yerlisi','tur bitmedi: '+acik());D.rehberde=false;G.turGeri=()=>{G.store.set('karne',null);G.store.set('tur',null);st.seen.clear();for(const q of eski)st.seen.add(q)}}
    ok(gelen('mete')==='yol'&&['onat','alper'].every(k=>mesaj.kisi(k).t?.tip==='yol'),'sandboxta görev geldi: '+['mete','onat','alper'].map(k=>mesaj.kisi(k).t?.tip));mesaj.reddet('mete');ok(!mesaj.kisi('mete').t&&!/Korktun|garajda/.test(mesaj.kisi('mete').L.at(-1)[1]),'mete yer önerisine yarış cevabı verdi');G.turGeri();
    G.menu();await W(50);ok(o.hava===genel&&G.w.hava.r===0,'yağmur menüye sızdı');q('[data-git=yaris]').click();q('[data-rota="0"]').click();ok(o.hava===genel&&!gor('[data-k=hava]')&&o.car!=='byd','yarışa sızdı: '+o.hava+' '+o.car);q('#mG').click();q('#kat [data-geri]').click();
    q('[data-git=sandbox]').click();ok(o.car==='byd'&&o.yer===4&&o.yaya===1&&o.hava===1&&o.sky==='sunset','son seçim: '+[o.car,o.yer,o.yaya,o.hava,o.sky]);await W(50);const b=JSON.parse(localStorage.getItem('sr_kayit')).b;ok(b['sandbox.ilerleme']?.hava===1&&b['sandbox.para']?.sonAraba==='byd'&&b.ayar.genel.hava===genel,'kayda yazılmadı');q('#mG').click();
    q('[data-git=hayat]').click();q('#go').click();ok(await bek(()=>G.S.state==='race')&&o.hava===genel&&gelen('mete')==='yaris','kampüs hayatında mesajlar değişti: '+mesaj.kisi('mete').t?.tip);G.menu();Object.assign(o,{yer:0,yaya:0});return R.join(', ')})()`;
// Katalog salt okunur. Sandbox'taki gerçek etkileşim noktalarına yaya gidilir.
const KATALOG=`(async()=>{
  const q=s=>document.querySelector(s),satirlar=()=>[...document.querySelectorAll('#mO li')];
  const tus=code=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code,key:code,bubbles:true,cancelable:true}));
  const bek=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
  const liste=()=>{
    q('[data-git=mini]').click();
    if(satirlar().length!==13||q('#mO button,#mO a,#mO [tabindex]')||q('#go').getClientRects().length)throw Error('katalogda başlatma denetimi var veya sayı yanlış');
    for(const satir of satirlar())satir.click();
    tus('Enter');q('#go').click();
    if(G.S.state!=='menu'||G.oyun.on||G.D.S_ex||q('#menu').dataset.e!=='mini')throw Error('katalogdan oyun açıldı');
  };
  liste();
  if(satirlar().some(l=>!l.querySelector('b')||l.querySelector('span')?.textContent!=='Keşfedilmedi'))return 'ilk keşif durumu yanlış';
  const adlar=satirlar().map(l=>l.querySelector('b').textContent),eski={yer:G.opt.yer,yaya:G.opt.yaya};
  q('#mG').click();q('[data-git=sandbox]').click();q('[data-k=yaya] [data-v="1"]').click();q('#go').click();await bek();
  const {DERS}=await import('/src/oyun/oyun.js');
  for(const [id,,ad] of DERS){
    if(!adlar.includes(ad))continue;
    const yer=G.w.spots.acts.L.find(a=>a.mg===id);
    if(!yer)return ad+' için etkileşim yeri yok';
    Object.assign(G.foot,{x:yer.x,z:-yer.y,y:yer.h??G.w.ground.surface(yer.x,-yer.y,0,{}).y,vx:0,vz:0,vy:0,air:0});
    G.foot.put();G.hud();
    if(G.S.act?.mg!==id||!G.store.get('bulgu',[]).includes(id))return ad+' yerinde keşfedilmedi';
    tus('KeyE');await bek();
    if(!(id==='sinav'?G.D.S_ex:G.oyun.on&&G.oyun.id===id))return ad+' yerinde açılmadı';
    tus('Escape');await bek();
    if(G.S.state!=='race'||G.oyun.on||G.D.S_ex)return ad+' kampüse dönmedi';
  }
  G.menu();Object.assign(G.opt,eski);liste();
  if(satirlar().some((l,i)=>l.textContent!==adlar[i]))return 'keşiften sonra yalnızca oyun adı görünmeli';
  q('#mG').click();return ''
})()`;
// Gerçek yerel oda, bir tarayıcı ve ikinci bir oyuncu. Çizgiye kadarki sürüşü atla.
const BITIS=`(async()=>{
  const {progress,showResults}=await import('/src/game/race.js'),{net,S,D,store}=G;
  const q=s=>document.querySelector(s),bek=async f=>{for(let i=0;i<120&&!f();i++)await new Promise(r=>setTimeout(r,50));if(!f())throw Error('Wi-Fi bekleme süresi: '+f)};
  q('#odA').click();await bek(()=>net.host);
  const b=new WebSocket('ws://'+location.host+'/mp'),yolla=m=>b.send(JSON.stringify(m));
  try{
    await bek(()=>b.readyState===1);yolla({t:'hi',n:'Konuk',c:'kalos'});await bek(()=>net.L.length===2);
    q('#go').click();await bek(()=>net.play);net.send({t:'race',r:0,l:1,e:0});await bek(()=>S.klasik);
    const at=S.at,a=S.me,fin={t:'fin',T:89.98,b:89,at};
    store.set('atm',1860);store.set('lig',null);store.set('tekrar',{});
    S.state='race';S.raceT=90;G.mapOpen(true);if(q('#map').hidden)return 'harita açılmadı';
    Object.assign(a,{s:0,prog:D.T.L-.1,laps:1,lapT:1});Object.assign(a.p.t,{i:0,dist:0,s:.2});progress(a,.004);
    if(store.get('atm')!==1860||S.map||!q('#map').hidden)return 'erken ödeme veya harita açık';
    yolla(fin);yolla(fin);await bek(()=>S.klasik.odendi);
    b.close(1000);await bek(()=>net.L.length===1);
    showResults();if(S.results[0].n!=='Konuk'||!S.results[1]?.me||store.get('atm')!==1980||store.get('lig').g.reduce((a,b)=>a+b,0)!==7)return 'sıra veya ödül yanlış: '+JSON.stringify(S.results);
    q('#res [data-a=menu]').click();if(q('#menu').hidden||!q('#map').hidden)return 'menüye dönmedi';
    q('#mG').click();return ''
  }finally{b.close()}
})()`;
const isler=[
  // geliştirme sunucusu: modül sırası derlenmiş sürümden farklıdır, yalnız burada çıkan hatalar olur
  async()=>{const[p,m]=await acilis('geliştirme sürümü',GEL+'?mobil&dev',{kayit:{mesaj:FOTO,opt:'{"quality":0,"mode":"net","yer":2,"yaya":1}'}});if(m){const z=await p.js(GEZ).catch(e=>e.message);ok(!z&&!p.E.length,'menüde gezinme',p.E[0]||z||'klavye, kol, dört mod ve devam kaydı tamam');
    const y=await p.js(MODGEZ).catch(e=>e.message);ok(!y&&!p.E.length,'modların kaydı',p.E[0]||y||'dört mod ve oda ayrı, görev ve stil puanı karışmıyor');
    const x=await p.js(SANDBOX).catch(e=>e.message);ok(!x&&!p.E.length,'sandbox başlangıcı',p.E[0]||x||'araba, yer, saat ve hava hatırlanıyor, 14 araba açık, görev gelmiyor');
    const wifi=await p.js(BITIS).catch(e=>e.message);ok(!wifi&&!p.E.length,'Wi-Fi bitişi',p.E[0]||wifi||'20 ms fark, ayrılan birinci, ikinciye tek ödeme, harita kapandı');
    const mini=await p.js(KATALOG).catch(e=>e.message);ok(!mini&&!p.E.length,'mini oyun kataloğu',p.E[0]||mini||'13 oyun yalnızca yerinde açıldı, keşifler listede');
    const r=await p.js(`(async()=>{for(let i=0;i<80&&!window.READY;i++)await new Promise(r=>setTimeout(r,100));G.opt.mode='free';await G.start();const t=G.D.time;for(let i=0;i<450&&G.D.time-t<.5;i++)await new Promise(r=>setTimeout(r,100));return[G.S.state,G.D.time-t>=.5,!!document.querySelector('#hata')].join()})()`).catch(e=>e.message);ok(r==='race,true,false'&&!p.E.length,'gezinti',p.E[0]||(r==='race,true,false'?'başladı, hata yok':r));
    // hata düğmesi: kutu açılınca oyun durur, kaydedince klasöre yazılır, oyun sürer
    const h=await p.js(`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s);for(let i=0;i<100&&!q('#htb');i++)await W(100);dispatchEvent(new KeyboardEvent('keydown',{code:'KeyK',key:'k',bubbles:true}));if(q('.hbK').hidden)return'K tuşu kutuyu açmadı';await W(300);const t=G.D.time;await W(500);if(G.D.time!==t)return'oyun durmadı';q('#htb input').value='deneme | satırı';q('.hbK').requestSubmit();for(let i=0;i<300&&!/hatalar\\/|Kaydedilemedi/.test(q('.hbS').textContent);i++)await W(100);const u=G.D.time;for(let i=0;i<300&&G.D.time===u;i++)await W(100);return G.D.time>u?q('.hbS').textContent:'oyun sürmedi'})()`).catch(e=>e.message),hk=readdirSync(HK)[0],ht=hk?readFileSync(join(HK,hk,'rapor.md'),'utf8'):'';
    ok(/^Kaydedildi/.test(h)&&/^# deneme ' satırı\n/.test(ht)&&/\| Koordinat [^|]*\| -?[\d.]+, -?[\d.]+ \|/.test(ht)&&existsSync(join(HK,hk,'ekran.webp')),'hata düğmesi',/^Kaydedildi/.test(h)?'görüntü, mod ve koordinat yazıldı':h);
    // gerçek bir direğe çarpılır: yavaşken eğilir, hızlıyken yıkılır, yeni oyunda yerine gelir
    const yk=await p.js(`(()=>{const p=G.S.me.p,Y=G.yikim,o=Y.L.find(o=>o.tur==='lamba'),vur=v=>{p.x=o.x-.9;p.z=o.z;p.psi=0;p.r=0;p.setW(v,0);p.speed=v;G.D.shake=0;G.col.resolve(p)};vur(9);const e=!!o.e&&!o.f;Y.sifirla();vur(20);const f=!!o.f&&G.D.shake>0&&p.wvx>14&&p.wvx<20;Y.sifirla();return[e,f,!o.f&&!Y.A.length].join()})()`).catch(e=>e.message);ok(yk==='true,true,true','direğe çarpma',yk==='true,true,true'?'32 km/s eğdi, 72 km/s yıktı, yeni oyunda düzeldi':yk);
    // gerçek bir ağaca ve çalıya oyuncunun arabasıyla çarpılır: hata yok, ekran sarsılıyor, araba yavaşlıyor
    const g=await p.js(`(()=>{const p=G.S.me.p,o=[...G.col.h.values()].flat().filter(o=>o.tree&&!o.tree.f&&o.y1===undefined);return[0,1].map(b=>{const a=o.find(o=>(o.tree.k==='bush')==b);if(!a)return'yok';p.x=a.x-1.8;p.z=a.z;p.psi=0;p.setW(9,0);p.speed=9;G.D.shake=0;G.col.resolve(p);return!!a.tree.f&&G.D.shake>0&&p.wvx<9}).join()})()`).catch(e=>e.message);ok(g==='true,true','ağaca ve çalıya çarpma',g==='true,true'?'sarsıldı, yavaşladı':g)}await p.kapat()},
  // masaüstü düzeni: son aşama kartsız sunucuda dakikalar sürdüğü için, bütün kodun yüklendiği yere kadar beklenir
  async()=>{const p=await sayfa(GEL),S="/^(Son hazırlık|Hazır)$/.test(document.querySelector('#load p')?.textContent)",t=await p.bek(`${S}||${HATA}`,100e3),m=t&&!p.E.length&&!await p.js(`!!${HATA}`).catch(()=>false);ok(m,'masaüstü düzeni',m?`son aşamaya ${t.toFixed(0)} sn`:p.E[0]||await ilk(p));await p.kapat()},
  // derlenmiş sürüm
  async()=>{const h=readFileSync(join(KOK,'dist/index.html'),'utf8'),k=readdirSync(join(KOK,'dist/assets')).some(f=>/\.js$/.test(f)&&readFileSync(join(KOK,'dist/assets',f),'utf8').includes('hata-bildir'));ok(!/HATAB/.test(h)&&!k,'yayında hata düğmesi','yok, yalnız geliştirme sunucusunda')},
  kayitlar,
  kilit,
  async()=>{const p=await sayfa(DER+'?mobil',{engel:['*campus.json*']}),t=await p.bek(HATA,40e3);ok(t,'inmeyen dosya','hata ekranı '+(t?`${t.toFixed(0)} sn sonra çıktı`:'çıkmadı'));await p.kapat()},
  async()=>{const p=await sayfa(DER+'?mobil',{once:"HTMLCanvasElement.prototype.getContext=()=>null;"}),t=await p.bek(HATA,40e3),y=t?await p.js(`${HATA}.innerText`):'';ok(/3B/.test(y),'3B görüntü yoksa',t?'hata ekranı nedenini söylüyor':'hata ekranı çıkmadı');await p.kapat()},
];
console.log('Tarayıcıda açılış');await Promise.all(isler.map(f=>f().catch(e=>ok(false,'test',e.message))));
console.log(bad.length?'\nBaşarısız: '+bad.join(', '):`\nHepsi geçti (${Math.round((Date.now()-t0)/1000)} sn)`);await son(bad.length?1:0);
