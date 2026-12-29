// Skor tablosu sunucusu: rota başına en hızlı turlar. Ek paket gerektirmez.
// Tek başına: node tools/skor.mjs (PORT, SKOR_DOSYA, SKOR_KAYNAK; ters vekil arkasındaysa SKOR_VEKIL=1). Wi‑Fi odası ve geliştirme sunucusu da aynı işlevi /skor adresinde açar.
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {depo as depoAc} from './depo.mjs';
import {json} from './istek.mjs';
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
/** (istek, yanıt) işlevi. dosya ya da depo; kaynak: izinli site ya da siteler. GET ?r=rota: tablo; GET ?r=rota&h=sıra: hayalet; POST: kayıt */
export function skorServisi({dosya,depo=depoAc({dosya,ad:'skor',url:'',bek:0}),kaynak=[],vekil=''}={}){const R=ROTA();let T=null,bek=null;
  const ac=async()=>{T??=await(bek??=depo.oku().then(o=>o||{}).finally(()=>bek=null));return T};
  const goster=(L,k)=>L.map(({n,c,m,t,d,h,k:x})=>({n,c,m,t,d,h:h?1:0,...(k&&k===x?{b:1}:{})}));
  return json({kaynak:[].concat(kaynak).filter(Boolean),vekil,sinir:120,en:GOVDE},async(q,u,govde)=>{await ac();const kim=u.searchParams.get('k')||'',ben=kim?createHash('sha256').update(kim).digest('hex').slice(0,16):'';
      if(q.method==='GET'){const r=u.searchParams.get('r')||'';if(!R.has(r))return[404,{hata:'rota'}];const L=T[r]||[];if(u.searchParams.has('h')){const e=L[(u.searchParams.get('h')|0)-1];return e?.h?[200,{n:e.n,c:e.c,t:e.t,h:e.h}]:[404,{hata:'hayalet'}]}return[200,{L:goster(L,ben)}]}
      const e=temiz(await govde(),R);if(!e)return[400,{hata:'geçersiz'}];const L=T[e.r]??=[],sira=ekle(L,e,new Date().toISOString().slice(0,10));await depo.yaz(T);return[200,{sira,L:goster(L,e.k)}]})}
export const SKOR_DOSYA=process.env.SKOR_DOSYA||join(KOK,'skor','tablo.json');
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const port=+process.env.PORT||5300,f=skorServisi({dosya:SKOR_DOSYA,kaynak:process.env.SKOR_KAYNAK||'https://kutluhangok.github.io',vekil:process.env.SKOR_VEKIL?'x-forwarded-for':''});createServer(f).listen(port,()=>console.log(`Skor tablosu: http://localhost:${port}`))}
