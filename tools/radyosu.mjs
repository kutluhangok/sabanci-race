// RadyoSU 102.4 kanalına ses ekler: şarkıların arasında çalan anons, program kesiti ya da cıngıl. ffmpeg gerekir.
//   node tools/radyosu.mjs kayit.mp3 "Program adı" program     ekle (tür: anons, program, cingil; yazılmazsa anons)
//   node tools/radyosu.mjs --liste                             ne var, ne kadar sürüyor
//   node tools/radyosu.mjs --sil anons-ilk-hafta.m4a           kaldır
//   node tools/radyosu.mjs --her 3                             kaç şarkıda bir konuşma girsin
//   node tools/radyosu.mjs --cingil                            koddan üretilen cıngılı yeniden yap (tarayıcıda açılan adresle)
// Yalnız kulübün kendi kayıtlarını ekle: depo herkese açık. İçinde ticari müzik geçen bölümü kesmeden önce müziği çıkar.
import {execFile} from 'node:child_process';
import {mkdir,readFile,rm,stat,writeFile} from 'node:fs/promises';
import {basename,dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
const run=promisify(execFile),KOK=join(dirname(fileURLToPath(import.meta.url)),'..'),D=join(KOK,'public','radyosu'),P=join(D,'liste.json'),TUR=['anons','program','cingil'],EN=180;
const oku=async()=>{try{const o=JSON.parse(await readFile(P,'utf8'));return{her:o.her||2,liste:Array.isArray(o.liste)?o.liste:[]}}catch(e){if(e.code!=='ENOENT')throw e;return{her:2,liste:[]}}};
const yaz=o=>writeFile(P,JSON.stringify(o,null,1)+'\n');
const ascii=s=>s.toLocaleLowerCase('tr').replace(/[ıçşğüöâî]/g,c=>({ı:'i',ç:'c',ş:'s',ğ:'g',ü:'u',ö:'o',â:'a',î:'i'})[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
const cik=t=>{console.error(t);process.exit(1)};
/** sesi oyunun biçimine getir: baştaki ve sondaki boşluk kırpılır, yükseklik öbür parçalara eşitlenir */
async function cevir(g,h,stereo){try{await run('ffmpeg',['-y','-v','error','-i',g,'-map','0:a:0','-t',String(EN+5),'-af','silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=9,apad=pad_dur=0.35','-ar','44100','-ac',stereo?'2':'1','-c:a','aac','-b:a',stereo?'112k':'72k','-movflags','+faststart',h])}
    catch(e){cik(e.code==='ENOENT'?'ffmpeg bulunamadı. Kur: Windows "winget install Gyan.FFmpeg", Mac "brew install ffmpeg".':'Ses çevrilemedi: '+(e.stderr||e.message))}
  const{stdout}=await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',h]);return+(+stdout).toFixed(3)}
export async function ekle(dosya,ad,tur='anons'){if(!TUR.includes(tur))cik('Tür şunlardan biri olmalı: '+TUR.join(', '));await stat(dosya).catch(()=>cik('Dosya yok: '+dosya));await mkdir(D,{recursive:true});const o=await oku(),n=(ad||basename(dosya).replace(/\.[^.]+$/,'')).trim().slice(0,48);
  let f=`${tur}-${ascii(n)||'kayit'}.m4a`;const d=await cevir(dosya,join(D,f),tur!=='anons');if(d>EN){await rm(join(D,f));cik(`Kayıt ${Math.round(d)} sn. En çok ${EN} sn olabilir, önce kes.`)}
  const i=o.liste.findIndex(q=>q.f===f),k={f,n,tur,d};if(i<0)o.liste.push(k);else o.liste[i]=k;await yaz(o);console.log(`Eklendi: ${f} · ${Math.round(d)} sn · ${Math.round((await stat(join(D,f))).size/1024)} KB`)}
/** cıngılı tarayıcı sentezler (Web Audio), dosyaya burada yazılır */
async function cingil(){const{createServer}=await import('node:http'),{createServer:vite}=await import('vite'),v=await vite({root:KOK,configFile:false,logLevel:'error',server:{middlewareMode:true,hmr:false,watch:null},appType:'custom'});
  const sayfa=`<!doctype html><meta charset=utf-8><title>cıngıl</title><pre id=o>hazırlanıyor</pre><script type=module>import {render} from '/src/ses/music.js';import {CINGIL} from '/tools/besteler.mjs';const b=await render(44100,'x',CINGIL,true),n=b.length,v=new DataView(new ArrayBuffer(44+n*4)),w=(p,s)=>[...s].forEach((c,i)=>v.setUint8(p+i,c.charCodeAt()));w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,44100,true);v.setUint32(28,176400,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);const l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,l[i]*.86))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,r[i]*.86))*32767,true)}await fetch('/__yaz',{method:'POST',body:v.buffer});o.textContent='bitti, bu sekmeyi kapatabilirsin'</script>`;
  const srv=createServer(async(q,r)=>{if(q.method==='POST'&&q.url==='/__yaz'){const c=[];for await(const x of q)c.push(x);const g=join(tmpdir(),'cingil-1.wav');await writeFile(g,Buffer.concat(c));await ekle(g,'RadyoSU cıngılı','cingil');await rm(g);r.end('ok');setTimeout(()=>process.exit(0),300);return}if(q.url==='/'){r.setHeader('content-type','text/html');r.end(sayfa);return}v.middlewares(q,r)});srv.listen(5313,'127.0.0.1',()=>console.log('Tarayıcıda aç: http://127.0.0.1:5313'))}
const[a,b,c]=process.argv.slice(2);
if(a==='--cingil')await cingil();
else if(a==='--liste'){const o=await oku();console.log(o.liste.length?`Her ${o.her} şarkıda bir konuşma\n`+o.liste.map(q=>`${q.f.padEnd(44)} ${String(Math.round(q.d)).padStart(4)} sn  ${q.tur}  ${q.n}`).join('\n'):'Liste boş')}
else if(a==='--sil'){const o=await oku(),i=o.liste.findIndex(q=>q.f===b);if(i<0)cik('Listede yok: '+b);o.liste.splice(i,1);await yaz(o);await rm(join(D,basename(b)),{force:true});console.log('Silindi: '+b)}
else if(a==='--her'){const n=+b|0;if(n<1||n>6)cik('1 ile 6 arasında bir sayı ver');const o=await oku();o.her=n;await yaz(o);console.log(`Her ${n} şarkıda bir konuşma`)}
else if(a)await ekle(a,b,c);
else console.log((await readFile(fileURLToPath(import.meta.url),'utf8')).split('\n').slice(0,7).map(l=>l.replace(/^\/\/ ?/,'')).join('\n'));
