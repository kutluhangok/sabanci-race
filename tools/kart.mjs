// Ana menüdeki dört mod kartının resimlerini oyundan çeker: src/css/menu/*.webp. Dokular ya da ışık değişince yeniden çalıştır.
//   node tools/kart.mjs [ad...]    (ad: yaris, mini, hayat, sandbox; yazılmazsa hepsi. Ekran kartı olan bilgisayarda; Chrome başka yerdeyse CHROME=yol)
import {spawn} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
const SEC=process.argv.slice(2),KOK=fileURLToPath(new URL('..',import.meta.url)),W=t=>new Promise(r=>setTimeout(r,t)),yol=[process.env.CHROME,'/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p));
if(!yol){console.error('Chrome bulunamadı. CHROME=yol ile göster.');process.exit(1)}
const v=await createServer({root:KOK,logLevel:'error',server:{port:0,host:'127.0.0.1',hmr:false,watch:null}});await v.listen();
const prof=mkdtempSync(join(tmpdir(),'sr-kart-')),P=spawn(yol,['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--window-size=1280,720','--enable-gpu','--mute-audio','--no-first-run','about:blank']);
const son=async k=>{P.kill();await v.close().catch(()=>{});await W(500);try{rmSync(prof,{recursive:true,force:true,maxRetries:4,retryDelay:300})}catch{}process.exit(k)};setTimeout(()=>{console.error('Süre doldu');son(1)},150e3);
const s=new WebSocket(await new Promise(r=>{let b='';P.stderr.on('data',d=>{const m=(b+=d).match(/ws:\/\/\S+/);if(m)r(m[0])})}));await new Promise(r=>s.onopen=r);
let n=0;const B=new Map();s.onmessage=e=>{const m=JSON.parse(e.data),q=B.get(m.id);if(q){B.delete(m.id);m.error?q[1](new Error(m.error.message)):q[0](m.result)}};const c=(method,params={},sessionId)=>new Promise((r,x)=>{const id=++n;B.set(id,[r,x]);s.send(JSON.stringify({id,method,params,sessionId}))});
const{targetId}=await c('Target.createTarget',{url:'about:blank'}),{sessionId:S}=await c('Target.attachToTarget',{targetId,flatten:true});await c('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false},S);await c('Page.navigate',{url:`http://127.0.0.1:${v.httpServer.address().port}/?dev&quality=2`},S);
const js=async t=>{const r=await c('Runtime.evaluate',{expression:t,awaitPromise:true,returnByValue:true,userGesture:true},S);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value};
for(let i=0;i<400&&!await js('!!window.READY').catch(()=>0);i++)await W(250);
const D=join(KOK,'src/css/menu');mkdirSync(D,{recursive:true});
/** ad, oyunu kuran kod, bekleme (ms), ekrandan alınan 16:9 parça */
const cek=async(ad,kur,ms,[x,y,width]=[0,0,1280])=>{if(SEC.length&&!SEC.includes(ad))return;await js(`(async()=>{${kur}})()`);await W(ms);writeFileSync(join(D,ad+'.webp'),Buffer.from((await c('Page.captureScreenshot',{format:'webp',quality:80,clip:{x,y,width,height:width*9/16,scale:640/width}},S)).data,'base64'));console.log(ad)};
const gez=(yer,yaya)=>`G.menu();Object.assign(G.opt,{mode:'free',yer:${yer},yaya:${yaya}});await G.start()`;
try{await js("document.querySelector('#ui').style.visibility='hidden';document.querySelector('#htb')?.remove()");
  await cek('yaris',"Object.assign(G.opt,{mode:'race',route:0,cam:0,hava:0});await G.start()",2500);
  await cek('hayat',gez(5,1),3000);
  await cek('sandbox',"G.menu();G.opt.sky='sunset';await G.ui.on.change('sky');"+gez(4,1),3500);
  await cek('mini',"document.querySelector('#ui').style.visibility='';G.oyun.open('tavla')",2500,[20,62,1000]);await son(0)}catch(e){console.error(e);await son(1)}
