// Skor tablosu sunucusu: rota başına en hızlı turlar. Ek paket gerektirmez.
// Tek başına: node tools/skor.mjs (PORT, SKOR_DOSYA, SKOR_KAYNAK; ters vekil arkasındaysa SKOR_VEKIL=1). Wi‑Fi odası ve geliştirme sunucusu da aynı işlevi /skor adresinde açar.
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const KOK=join(dirname(fileURLToPath(import.meta.url)),'..'),EN=50,GOVDE=65536,HAYALET=10;
/** oyundaki rk() ile aynı kısaltma, araç olmadan */
export const kisa=n=>String(n).toLowerCase().replace(/[^a-zçğıöşü]+/g,'');
/** en hızlı olabilecek tur: ortalama 45 m/sn. Yemek rotaları oyunda hesaplandığı için elle yazıldı */
export const ROTA=()=>{const M=JSON.parse(readFileSync(join(KOK,'public/campus.json')));return new Map([...M.routes.map(r=>[kisa(r.n),r.len/45]),[kisa('Çok AÇIM!'),90],[kisa('Ziyafet'),60]])};
const ad=s=>String(s??'').replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,14);
/** gelen kaydı denetle; bozuksa null */
export function temiz(o,R){if(!o||typeof o!=='object')return null;const n=ad(o.n),r=String(o.r||''),t=Number(o.t);if(!n||!R.has(r)||!Number.isFinite(t)||t<R.get(r)||t>3600)return null;if(!/^[a-z0-9]{2,16}$/.test(o.c)||!/^[a-z0-9]{16,40}$/.test(o.k))return null;
  const h=typeof o.h==='string'&&o.h.length<48000&&/^[A-Za-z0-9+/=]+$/.test(o.h)?o.h:'';return{r,n,c:o.c,m:/^[0-9a-f]{8}$/.test(o.m)&&o.m!=='00000000'?1:0,t:Math.round(t*1000)/1000,k:createHash('sha256').update(o.k).digest('hex').slice(0,16),h}}
/** tabloya ekle: kişi başına tek kayıt, en iyisi. Sırası (1'den) ya da tabloya giremediyse 0 */
export function ekle(L,q,gun){const i=L.findIndex(e=>e.k===q.k);if(i>=0&&L[i].t<=q.t){L[i].n=q.n;return i+1}if(i>=0)L.splice(i,1);let j=L.findIndex(e=>e.t>q.t);if(j<0)j=L.length;L.splice(j,0,{n:q.n,c:q.c,m:q.m,t:q.t,k:q.k,d:gun,...(q.h?{h:q.h}:{})});L.length=Math.min(L.length,EN);for(const e of L.slice(HAYALET))delete e.h;return j<EN?j+1:0}
/** (istek, yanıt) işlevi. GET ?r=rota: tablo; GET ?r=rota&h=sıra: hayalet; POST: kayıt */
export function skorServisi({dosya,kaynak=''}={}){const R=ROTA(),hiz=new Map();let T=null,yaz=Promise.resolve();
  const ac=async()=>{if(T)return T;try{T=JSON.parse(await readFile(dosya,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;T={}}return T};
  // önce yan dosyaya yazılır, yarım kalan yazma tabloyu bozmaz
  const sakla=()=>yaz=yaz.then(async()=>{await mkdir(dirname(dosya),{recursive:true});await writeFile(dosya+'.yeni',JSON.stringify(T));await rename(dosya+'.yeni',dosya)}).catch(e=>console.error('skor yazılamadı:',e.message));
  const goster=(L,k)=>L.map(({n,c,m,t,d,h,k:x})=>({n,c,m,t,d,h:h?1:0,...(k&&k===x?{b:1}:{})}));
  return async(q,s)=>{const H={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...(kaynak?{'access-control-allow-origin':kaynak,'access-control-allow-headers':'content-type',vary:'origin'}:{})},son=(c,o)=>{s.writeHead(c,H);s.end(o===undefined?'':JSON.stringify(o))};
    try{if(q.method==='OPTIONS')return son(204);await ac();const u=new URL(q.url,'http://x'),kim=u.searchParams.get('k')||'',ben=kim?createHash('sha256').update(kim).digest('hex').slice(0,16):'';
      if(q.method==='GET'){const r=u.searchParams.get('r')||'';if(!R.has(r))return son(404,{hata:'rota'});const L=T[r]||[];if(u.searchParams.has('h')){const e=L[(u.searchParams.get('h')|0)-1];return e?.h?son(200,{n:e.n,c:e.c,t:e.t,h:e.h}):son(404,{hata:'hayalet'})}return son(200,{L:goster(L,ben)})}
      if(q.method!=='POST')return son(405);if(!/^application\/json/.test(q.headers['content-type']||''))return son(415);
      const ip=(process.env.SKOR_VEKIL&&String(q.headers['x-forwarded-for']||'').split(',').at(-1).trim())||q.socket.remoteAddress||'',z=Date.now(),b=hiz.get(ip);if(!b||z-b.z>60000){if(hiz.size>5000)hiz.clear();hiz.set(ip,{z,n:1})}else if(++b.n>30)return son(429,{hata:'çok sık'});
      let n=0;const P=[];for await(const d of q){n+=d.length;if(n>GOVDE){son(413,{hata:'büyük'});q.destroy();return}P.push(d)}let o;try{o=JSON.parse(Buffer.concat(P).toString())}catch{return son(400,{hata:'okunamadı'})}
      const e=temiz(o,R);if(!e)return son(400,{hata:'geçersiz'});const L=T[e.r]??=[],sira=ekle(L,e,new Date().toISOString().slice(0,10));await sakla();return son(200,{sira,L:goster(L,e.k)})}catch(e){console.error('skor:',e.message);if(!s.headersSent)son(500,{hata:'sunucu'})}}}
export const SKOR_DOSYA=process.env.SKOR_DOSYA||join(KOK,'skor','tablo.json');
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const port=+process.env.PORT||5300,f=skorServisi({dosya:SKOR_DOSYA,kaynak:process.env.SKOR_KAYNAK||'https://kutluhangok.github.io'});createServer(f).listen(port,()=>console.log(`Skor tablosu: http://localhost:${port}`))}
