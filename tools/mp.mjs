// Aynı ağdaki oyuncular için küçük WebSocket aktarıcısı (RFC 6455) ve dist/ sunucusu. Ek paket gerektirmez.
import {createHash,randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readdir,realpath,stat} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {dirname,extname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {networkInterfaces} from 'node:os';
import {tunel} from './tunel.mjs';
import {skorServisi,SKOR_DOSYA} from './skor.mjs';
import {depo} from './depo.mjs';
import {ligServisi} from './lig.mjs';
const yerelLig=()=>ligServisi({depo:depo({dosya:SKOR_DOSYA.replace(/[^\\/]*$/,'lig.json'),ad:'lig',url:'',bek:0})});
export const MAX=4,PATH='/mp';
const LIMIT=4096,RATE=90,GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
/** bu bilgisayarın yerel ağ adresleri */
export const lan=()=>Object.values(networkInterfaces()).flat().filter(i=>i&&i.family==='IPv4'&&!i.internal&&!i.address.startsWith('169.254.')).map(i=>i.address);
const name=s=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14)||'Oyuncu';
const num=(v,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):a;
function frame(text){const b=Buffer.from(text),n=b.length;const h=n<126?Buffer.from([0x81,n]):n<65536?Buffer.from([0x81,126,n>>8,n&255]):null;return h?Buffer.concat([h,b]):Buffer.alloc(0)}
/** istek bu bilgisayardan mı geliyor (adres ve Host birlikte bakılır; tünelden gelen, adresi 127.0.0.1 olsa da konuktur) */
const tunelden=q=>q.headers['cf-connecting-ip']||q.headers['x-forwarded-for'];
const local=q=>!tunelden(q)&&/^(::1|::ffff:127\.0\.0\.1|127\.0\.0\.1)$/.test(q.socket.remoteAddress||'')&&/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(q.headers.host||'');
const newCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPRSTUVYZ'[randomInt(21)]).join('');
/** WebSocket el sıkışması */
const elSikis=(s,key)=>{s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(key+GUID).digest('base64')}\r\n\r\n`);s.setNoDelay(true);s.setTimeout(0)};
/** nedeni söyleyip kapat: tarayıcı reddedilen bağlantının nedenini göremez, o yüzden önce bağlanılır */
export const ret=(s,key,t)=>{s.on('error',()=>{});elSikis(s,key);s.write(frame(JSON.stringify({t})));s.end(Buffer.from([0x88,0]));s.resume()};
/** Oda: oyuncu listesi ve kod. bind() ile birden çok http sunucusuna bağlanabilir. Başka cihazlar kodu bilmeden giremez. */
export function room({log=()=>{},code=newCode(),sakla=20000,degis=()=>{}}={}){let lanPort=0;
  const P=new Map(); // yer (0..3) -> oyuncu
  const send=(p,o)=>{if(p.s.writable&&p.s.writableLength<1<<18)p.s.write(frame(typeof o==='string'?o:JSON.stringify(o)))},all=(o,but)=>{const t=JSON.stringify(o);for(const p of P.values())if(p!==but)send(p,t)};
  const host=()=>{let h=null;for(const p of P.values())if(!h||!p.uz&&h.uz||!p.uz===!h.uz&&p.n0<h.n0)h=p;return h};let seq=0;
  // Klasik yarışta yakın bitişler farklı sırada ulaşabilir. Her süre için
  // 800 ms bekle, onaylanmış sıraları koru. Ayrılanın derecesi odada kalır.
  let yaris=null;
  function kesinlestir(y){
    if(y!==yaris)return;
    y.bekleyen.sort((a,b)=>a.T-b.T||a.i-b.i);
    const simdi=Date.now();
    while(y.bekleyen.length&&y.bekleyen[0].z<=simdi){
      const {z,...satir}=y.bekleyen.shift();y.L.push(satir);
    }
    if(y.L.length)all({t:'bitis',at:y.at,L:y.L});
    if(y.bekleyen.length)y.saat=setTimeout(()=>kesinlestir(y),y.bekleyen[0].z-simdi);
  }
  function bitir(p,m){
    const y=yaris;
    if(!y||m.at!==y.at||y.kimler.get(p.i)!==p.n0)return;
    if(y.L.some(q=>q.i===p.i)){send(p,{t:'bitis',at:y.at,L:y.L});return}
    if(y.bekleyen.some(q=>q.i===p.i))return;
    y.bekleyen.push({i:p.i,n:p.n,T:num(m.T,0,1e5),b:num(m.b,0,1e5),z:Date.now()+800});
    if(y.bekleyen.length===1)y.saat=setTimeout(()=>kesinlestir(y),800);
  }
  let kalan=null; // eleme yarışı: henüz elenmemiş yerler
  /** eleme kararını kim verir: kurucu; o yarıştan çıktıysa yarıştaki en küçük numara */
  const hakem=()=>{const h=host();return h?.yr?h:[...P.values()].filter(p=>p.yr&&!p.uz).sort((a,b)=>a.i-b.i)[0]};
  const list=()=>{const h=host();all({t:'list',L:[...P.values()].map(p=>({i:p.i,n:p.n,c:p.c,pl:p.pl,m:p.m||'',g:p.g||'',o:p.o||'',h:p===h?1:0}))})};
  const drop=p=>{if(P.get(p.i)!==p)return;P.delete(p.i);clearInterval(p.tm);log(`${p.n} ayrıldı (${P.size}/${MAX})`);p.s.destroy();list();degis()};
  // bağlantı koptu: yeri bir süre tutulur, aynı jetonla dönen oyuncu yerini ve kuruculuğunu geri alır
  const kop=(p,s)=>{if(p.s!==s||p.uz)return;if(!p.ok||!sakla)return drop(p);p.uz=Date.now();s.destroy();list()};
  function message(p,m){if(!m||typeof m!=='object')return;
    if(m.t==='s'&&Array.isArray(m.d)&&m.d.length<=40&&m.d.every(Number.isFinite)){p.yr=m.d[22]>0;all({t:'s',i:p.i,d:m.d},p);return} // d[22]: yarışta mı
    if(m.t==='p'){send(p,{t:'p',c:num(m.c,0,1e15),s:Date.now()});return}
    if(m.t==='hi'){p.n=name(m.n);p.c=String(m.c||'').replace(/[^a-z0-9]/g,'').slice(0,16);p.pl=String(m.pl||'').replace(/[^A-Z0-9 ]/g,'').slice(0,11);p.m=String(m.m||'').replace(/[^0-9a-f]/g,'').slice(0,8);p.g=String(m.g||'').replace(/[^0-9a-z]/g,'').slice(0,40);p.o=String(m.o||'').replace(/[^0-9a-z]/g,'').slice(0,12);if(!p.ok){p.ok=1;log(`${p.n} katıldı (${P.size}/${MAX})`)}list();return}
    // eleme: yalnız hakem bildirir, yalnız yarıştaki biri bir kez elenir, kaçıncı olduğunu sunucu sayar
    if(m.t==='ele'){const A=kalan?[...kalan].filter(i=>P.get(i)?.yr):[];if(A.length<2||!A.includes(m.i)||p!==hakem())return;kalan.delete(m.i);all({t:'ele',i:m.i,p:A.length});if(A.length===2)kalan=null;return}
    if(m.t==='fin'){
      if(yaris?.klasik){bitir(p,m);return}
      if(m.at===yaris?.at)all({t:'fin',at:m.at,i:p.i,T:num(m.T,0,1e5),b:num(m.b,0,1e5)});
      return
    }
    // itilen park araçları: [sıra, x, z, yön] satırları
    if(m.t==='park'){if(Array.isArray(m.L)&&m.L.length&&m.L.length<=40&&m.L.every(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)))all({t:'park',L:m.L},p);return}
    // yıkılan eşyalar: [x, z, yön x, yön z, hız, kaç sn önce] satırları
    if(m.t==='yik'){if(Array.isArray(m.L)&&m.L.length&&m.L.length<=40&&m.L.every(q=>Array.isArray(q)&&q.length===6&&q.every(Number.isFinite)))all({t:'yik',L:m.L},p);return}
    // sohbet: 5 saniyede en çok 5 yazı; denetim ve yön karakterleri atılır, gönderen de sunucudan geri alır
    if(m.t==='yaz'){const x=[...String(m.m??'').replace(/[\p{Cc}\u2028-\u202e\u2066-\u2069]+/gu,' ').trim()].slice(0,160).join(''),z=Date.now();p.yz=(p.yz||[]).filter(t=>z-t<5000);if(!x||!p.ok||p.yz.length>=5)return;p.yz.push(z);all({t:'yaz',i:p.i,m:x});return}
    // mini oyun iletisi: yalnız hedef oyuncuya gider
    if(m.t==='mg'){const q=P.get(m.to);if(q&&q!==p&&/^[a-z]{1,8}$/.test(m.k)&&Array.isArray(m.d)&&m.d.length<=24&&m.d.every(Number.isFinite))send(q,{t:'mg',i:p.i,k:m.k,d:m.d});return}
    if(p!==host())return; // aşağıdakiler yalnız kurucunun
    if(m.t==='race'){const g=[...P.keys()].sort((a,b)=>a-b);kalan=m.e&&g.length>2?new Set(g):null;
      clearTimeout(yaris?.saat);
      const at=Math.max(Date.now()+7500,(yaris?.at||0)+1);
      yaris={at,klasik:!kalan,kimler:new Map(g.map(i=>[i,P.get(i).n0])),bekleyen:[],L:[]};
      all({t:'race',e:m.e?1:0,r:num(m.r,0,50)|0,l:num(m.l,1,10)|0,at,g,ortak:!kalan})}
    else if(m.t==='raid')all({t:'raid',i:num(m.i,0,1)|0})}
  const same=(a,b)=>{const x=Buffer.from(String(a).toUpperCase().padEnd(8).slice(0,8)),y=Buffer.from(b.padEnd(8));return x.length===y.length&&timingSafeEqual(x,y)};const bad=new Map(); // yanlış kod deneyenler bekletilir
  const bind=server=>server.on('upgrade',(q,s)=>{let u;try{u=new URL(q.url,'http://x')}catch{s.destroy();return}if(u.pathname!==PATH)return;
    const key=q.headers['sec-websocket-key'],no=(c,t)=>{s.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`)};let or='';try{or=new URL(q.headers.origin||'').host}catch{}
    if(!key||q.headers.upgrade?.toLowerCase()!=='websocket')return no(400,'Bad Request');if(or!==q.headers.host)return no(403,'Forbidden'); // başka sitelerden bağlanılamaz
    if(!local(q)){const ad=q.socket.remoteAddress,ip=/127\.0\.0\.1$|^::1$/.test(ad)?String(tunelden(q)||ad):ad,b=bad.get(ip)||{n:0,t:0};if(b.n>=8&&Date.now()-b.t<60000||!same(u.searchParams.get('k')||'',code)){bad.set(ip,{n:Date.now()-b.t<60000?b.n+1:1,t:Date.now()});return no(403,'Forbidden')}bad.delete(ip)}
    gir(s,key,u.searchParams.get('j')||'')});
  /** el sıkışıp oyuncuyu odaya al; jet eski oyuncununsa yeri geri verilir */
  function gir(s,key,jet=''){let p=null;if(jet)for(const o of P.values())if(o.j===jet)p=o;
    if(!p){let i=0;while(i<MAX&&P.has(i))i++;if(i>=MAX)return ret(s,key,'full');p={i,n:'Oyuncu',c:'',n0:seq++,j:randomBytes(12).toString('hex')};P.set(i,p);
      p.tm=setInterval(()=>{p.rate=0;const z=Date.now();if(p.uz){if(z-p.uz>sakla)drop(p)}else if(z-p.seen>20000)kop(p,p.s);else if(p.s.writable)p.s.write(Buffer.from([0x89,0]))},1000)}
    const eski=p.s;Object.assign(p,{s,uz:0,buf:Buffer.alloc(0),seen:Date.now(),rate:0});if(eski)eski.destroy();
    s.on('error',()=>kop(p,s));s.on('close',()=>kop(p,s));s.on('end',()=>kop(p,s));elSikis(s,key);send(p,{t:'you',i:p.i,j:p.j,k:code});list();degis();
    if(eski&&yaris?.L.length)send(p,{t:'bitis',at:yaris.at,L:yaris.L});
    const bit=()=>{if(p.s===s)drop(p)};
    s.on('data',d=>{if(p.s!==s)return;p.seen=Date.now();p.buf=p.buf.length?Buffer.concat([p.buf,d]):d;for(;;){const b=p.buf;if(b.length<2)return;const op=b[0]&15,fin=b[0]&128;let n=b[1]&127,o=2;if(!(b[1]&128)||!fin||n===127)return bit();if(n===126){if(b.length<4)return;n=b.readUInt16BE(2);o=4}if(n>LIMIT)return bit();if(b.length<o+4+n)return;
        const k=b.subarray(o,o+4),x=Buffer.from(b.subarray(o+4,o+4+n));for(let j=0;j<n;j++)x[j]^=k[j&3];p.buf=b.subarray(o+4+n);
        // oyuncu kendisi çıktıysa (1000, 1001 ya da kodsuz) yeri hemen boşalır, başka kapanış kopma sayılır
        if(op===8){const c=n>1?x.readUInt16BE(0):1000;return c===1000||c===1001?bit():kop(p,s)}
        if(op===9){s.write(Buffer.concat([Buffer.from([0x8a,n&127]),x.subarray(0,125)]));continue}if(op!==1)continue;if(++p.rate>RATE)continue;let m;try{m=JSON.parse(x.toString())}catch{continue}message(p,m)}})}
  /** /mp-info: davet bağlantıları ve kod yalnızca bu bilgisayara söylenir */
  const info=q=>{const me=local(q);return JSON.stringify({ok:1,max:MAX,n:P.size,need:me?0:1,code:me?code:'',links:me&&lanPort?lan().map(i=>`http://${i}:${lanPort}/#${code}`):[]})};
  return{bind,gir,/** deneme için: bağlantıyı habersiz kes */kes:i=>{const p=P.get(i);p?.s.destroy()},info,code,count:()=>P.size,set port(v){lanPort=v},get port(){return lanPort}}}
/** Kişisel müzik klasörü (muzik/): telifli parçalar yalnız bu bilgisayardaki tarayıcıya verilir, ağdaki konuklara gitmez. */
export async function serveMusic(q,r,root){const no=c=>{r.statusCode=c;r.end()};if(!local(q))return no(404);try{const n=decodeURIComponent(new URL(q.url,'http://x').pathname).split('/').pop();if(!/^[a-z0-9-]+\.(m4a|json)$/.test(n))return no(404);const f=join(root,'muzik',n),s=await stat(f),m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');let a=0,b=s.size-1;if(m&&(m[1]||m[2])){if(m[1]){a=+m[1];if(m[2])b=Math.min(b,+m[2])}else a=Math.max(0,s.size-+m[2]);if(a>b){r.setHeader('content-range','bytes */'+s.size);return no(416)}r.statusCode=206;r.setHeader('content-range',`bytes ${a}-${b}/${s.size}`)}
    r.setHeader('content-type',n.endsWith('json')?'application/json':'audio/mp4');r.setHeader('accept-ranges','bytes');r.setHeader('content-length',b-a+1);r.setHeader('cache-control','no-cache');if(q.method==='HEAD')return r.end();createReadStream(f,{start:a,end:b}).on('error',()=>r.destroy()).pipe(r)}catch{no(404)}}
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.bin':'application/octet-stream','.hdr':'application/octet-stream','.svg':'image/svg+xml','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm','.webmanifest':'application/manifest+json','.z':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
/** dist/ klasörünü yerel ağa açar (yalnız okunur) */
export async function serveDist(dist,R,port,host=process.env.HOST||'0.0.0.0'){const root=await realpath(dist),skor=skorServisi({dosya:SKOR_DOSYA}),lig=yerelLig();
  const srv=createServer(async(q,r)=>{try{if(new URL(q.url,'http://x').pathname==='/skor'){await skor(q,r);return}if(new URL(q.url,'http://x').pathname==='/lig'){await lig(q,r);return}if(q.method!=='GET'&&q.method!=='HEAD'){r.writeHead(405).end();return}let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p==='/mp-info'){r.writeHead(200,{'content-type':'application/json','cache-control':'no-store'}).end(R.info(q));return}if(p.startsWith('/muzik/')){await serveMusic(q,r,join(root,'..'));return}if(p.endsWith('/'))p+='index.html';if(p.includes('\0')||/(^|\/)\./.test(p)){r.writeHead(404).end();return}
    const f=await realpath(join(root,p));if(!f.startsWith(root+sep)){r.writeHead(404).end();return}const s=await stat(f);if(!s.isFile()){r.writeHead(404).end();return}
    const m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||''),H={'content-type':TYPE[extname(f)]||'application/octet-stream','accept-ranges':'bytes','cache-control':p.endsWith('.html')?'no-cache':'public, max-age=3600','x-content-type-options':'nosniff'};let a=0,b=s.size-1,part=0;if(m&&(m[1]||m[2])){part=1;if(m[1]){a=+m[1];if(m[2])b=Math.min(b,+m[2])}else a=Math.max(0,s.size-+m[2]);if(a>b){r.writeHead(416,{'content-range':`bytes */${s.size}`}).end();return}H['content-range']=`bytes ${a}-${b}/${s.size}`} // iPhone sesi parça parça ister
    r.writeHead(part?206:200,{...H,'content-length':b-a+1});if(q.method==='HEAD'||!s.size){r.end();return}createReadStream(f,{start:a,end:b}).on('error',()=>r.destroy()).pipe(r)}catch{if(!r.headersSent)r.writeHead(404);r.end()}});
  R.bind(srv);await new Promise((ok,no)=>{srv.once('error',no);srv.listen(port,host,ok)});if(host==='0.0.0.0')R.port=srv.address().port;return srv}
const newest=async d=>{let m=0;for(const e of await readdir(d,{withFileTypes:true})){const p=join(d,e.name);m=Math.max(m,e.isDirectory()?await newest(p):(await stat(p)).mtimeMs)}return m};
/** vite geliştirme sunucusu eklentisi: menüdeki "Odayı Wi‑Fi'ya aç" düğmesi oyunu derleyip ağa açar */
export const mpPlugin=()=>({name:'sabanci-mp',configurePreviewServer(v){v.middlewares.use('/muzik',(q,r)=>serveMusic(q,r,join(dirname(fileURLToPath(import.meta.url)),'..')))},configureServer(v){v.middlewares.use('/muzik',(q,r)=>serveMusic(q,r,join(dirname(fileURLToPath(import.meta.url)),'..')));{const f=skorServisi({dosya:SKOR_DOSYA});v.middlewares.use('/skor',(q,r)=>f(q,r));const g=yerelLig();v.middlewares.use('/lig',(q,r)=>g(q,r))}if(!v.httpServer)return;const R=room(),root=join(dirname(fileURLToPath(import.meta.url)),'..'),dist=join(root,'dist');R.bind(v.httpServer);let st='',srv=null;
  let der=null;const derle=()=>der??=(async()=>{const src=Math.max(await newest(join(root,'src')),await newest(join(root,'public')),(await stat(join(root,'index.html'))).mtimeMs),old=await stat(join(dist,'index.html')).then(s=>s.mtimeMs,()=>0);
      if(old<src)await new Promise((ok,no)=>{const p=spawn(process.execPath,[join(root,'node_modules/vite/bin/vite.js'),'build'],{cwd:root,stdio:'ignore'});p.on('error',no);p.on('exit',c=>c?no(new Error('derleme '+c)):ok())})})().finally(()=>der=null);
  const open=async()=>{if(st==='derleniyor'||st==='acik')return;st='derleniyor';try{await derle();
      for(let port=5200;port<5210&&!srv;port++)srv=await serveDist(dist,R,port).catch(e=>{if(e.code!=='EADDRINUSE')throw e;return null});if(!srv)throw new Error('kapı yok');st='acik'}catch(e){console.error('Wi‑Fi odası açılamadı:',e.message);st='hata'}};
  // internet: ayrı bir sunucu yalnız 127.0.0.1'i dinler, dışarıya cloudflared çıkarır; Wi‑Fi'ya açmak gerekmez
  const T={st:'',url:''};let tn=null,ts=null,tur=0;const netKapat=()=>{tur++;tn?.kapat();ts?.close();ts?.closeAllConnections();tn=ts=null;T.st=T.url=''};
  const netAc=async()=>{if(T.st&&T.st!=='hata'&&T.st!=='yok')return;netKapat();const n=tur;T.st='hazirlaniyor';let s=null;try{await derle();for(let port=5210;port<5220&&!s;port++)s=await serveDist(dist,R,port,'127.0.0.1').catch(e=>{if(e.code!=='EADDRINUSE')throw e;return null});if(!s)throw new Error('kapı yok');if(n!==tur){s.close();return}ts=s;
      const t=await tunel(s.address().port,()=>{if(n===tur){netKapat();T.st='hata'}});if(n!==tur){t.kapat();return}tn=t;T.url=`${t.url}/#${R.code}`;T.st='acik'}catch(e){if(n!==tur)return;console.error('İnternet odası açılamadı:',e.message);netKapat();T.st=e.code==='ENOENT'?'yok':'hata'}};
  v.httpServer.on('close',()=>{srv?.close();netKapat()});
  v.middlewares.use('/mp-info',(q,r)=>{r.setHeader('content-type','application/json');r.setHeader('cache-control','no-store');const o=JSON.parse(R.info(q));if(local(q)){o.can=1;o.st=st;o.net=T}r.end(JSON.stringify(o))});
  v.middlewares.use('/mp-open',(q,r)=>{let or='';try{or=new URL(q.headers.origin||'').host}catch{}if(q.method!=='POST'||!local(q)||or!==q.headers.host||!['1','net','kapat'].includes(q.headers['x-oda'])){r.statusCode=403;r.end();return}({1:open,net:netAc,kapat:netKapat})[q.headers['x-oda']]();r.statusCode=202;r.end()})}});
