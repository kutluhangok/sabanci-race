// Oyunun internet sunucusu: birçok odayı yöneten aktarıcı, skor tablosu (/skor) ve fakülteler ligi (/lig). Ek paket gerektirmez, oyun dosyası sunmaz.
// Çalıştır: npm run oda. Ortam: PORT (5400), ODA_KAYNAK (izinli siteler, virgülle), ODA_EN (en çok oda), ODA_VEKIL (yalnız ters vekil arkasında; oyuncu adresini vekilin yazdığı başlık, ör. cf-connecting-ip. 1: X-Forwarded-For'un son değeri)
// Bağlantı: /mp?yeni=1 oda kurar, /mp?k=KOD girer, &j=jeton kopan oyuncuyu eski yerine alır. İletiler Wi‑Fi odasıyla aynıdır (mp.mjs)
import {createServer} from 'node:http';
import {randomInt} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {room,ret,PATH} from './mp.mjs';
import {depo} from './depo.mjs';
import {ligServisi} from './lig.mjs';
import {SKOR_DOSYA,skorServisi} from './skor.mjs';
export const KOD=5,KAYNAK=['https://kutluhangok.github.io','http://localhost:5199'];
const DK=60000;
export function lobi({kaynak=KAYNAK,enOda=100,bosBekle=DK,sakla=20000,vekil='',enKur=20,enYanlis=20,enSoket=60,log=()=>{}}={}){
  const O=new Map(),H=new Map(),A=new Map(); // odalar; adres başına dakikalık sayaçlar; adres başına açık bağlantı
  const yeniKod=()=>{let k;do k=Array.from({length:KOD},()=>'ABCDEFGHJKLMNPRSTUVYZ'[randomInt(21)]).join('');while(O.has(k));return k};
  const adres=q=>(vekil&&String(q.headers[vekil]||'').split(',').at(-1).trim())||q.socket.remoteAddress||'';
  const say=(ip,ne,art=1)=>{const k=ne+ip,z=Date.now();let b=H.get(k);if(!b||z-b.z>DK)H.set(k,b={z,n:0});return b.n+=art};
  const kisi=()=>{let n=0;for(const r of O.values())n+=r.count();return n};
  const kur=()=>{const code=yeniKod(),r=room({code,sakla,degis:()=>{r.bos=r.count()?0:Date.now()}});r.bos=Date.now();O.set(code,r);log(`oda açıldı (${O.size})`);return r};
  const tm=setInterval(()=>{const z=Date.now();for(const[k,r]of O)if(r.bos&&z-r.bos>bosBekle){O.delete(k);log(`oda kapandı (${O.size})`)}for(const[k,b]of H)if(z-b.z>DK)H.delete(k)},Math.min(5000,bosBekle));tm.unref();
  const bind=srv=>srv.on('upgrade',(q,s)=>{s.on('error',()=>{});const no=(c,t)=>s.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`);let u;try{u=new URL(q.url,'http://x')}catch{return no(400,'Bad Request')}
    const key=q.headers['sec-websocket-key'];if(u.pathname!==PATH||!key||q.headers.upgrade?.toLowerCase()!=='websocket')return no(400,'Bad Request');
    if(!kaynak.includes(q.headers.origin))return no(403,'Forbidden'); // yalnız bizim siteden
    const ip=adres(q),n=A.get(ip)||0;if(n>=enSoket)return no(429,'Too Many Requests');A.set(ip,n+1);s.once('close',()=>{const m=A.get(ip)-1;m>0?A.set(ip,m):A.delete(ip)});
    if(u.searchParams.has('yeni')){if(say(ip,'kur')>enKur||O.size>=enOda)return ret(s,key,'mesgul');kur().gir(s,key);return}
    if(say(ip,'yanlis',0)>=enYanlis)return ret(s,key,'mesgul');
    const r=O.get(String(u.searchParams.get('k')||'').toUpperCase());if(!r){say(ip,'yanlis');return ret(s,key,'yok')}
    r.gir(s,key,u.searchParams.get('j')||'')});
  return{bind,odalar:O,kisi,kapat:()=>clearInterval(tm)}}
/** http sunucusu: / durum bilgisi verir (kod vermez). servis: {'/yol': (istek, yanıt)} */
export function odaSunucu(o){const L=lobi(o),srv=createServer((q,r)=>{const f=o?.servis?.[q.url.split('?')[0]];if(f)return f(q,r);const ok=q.url==='/'&&(q.method==='GET'||q.method==='HEAD');r.writeHead(ok?200:404,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});r.end(ok&&q.method==='GET'?JSON.stringify({ok:1,oda:L.odalar.size,kisi:L.kisi()}):'')});L.bind(srv);srv.on('close',L.kapat);return Object.assign(srv,{lobi:L})}
/** iki kaydın deposu: UPSTASH_REDIS_REST_URL ve _TOKEN varsa orada, yoksa skor/ klasöründe */
export const servisler=o=>{const S=depo({dosya:SKOR_DOSYA,ad:'sr-skor'}),L=depo({dosya:SKOR_DOSYA.replace(/[^\\/]*$/,'lig.json'),ad:'sr-lig'});return{kalici:S.uzak,simdi:()=>Promise.all([S.simdi(),L.simdi()]),servis:{'/skor':skorServisi({depo:S,...o}),'/lig':ligServisi({depo:L,...o})}}};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const E=process.env,port=+E.PORT||5400,kaynak=E.ODA_KAYNAK?E.ODA_KAYNAK.split(',').map(s=>s.trim()).filter(Boolean):KAYNAK,vekil=E.ODA_VEKIL==='1'?'x-forwarded-for':(E.ODA_VEKIL||'').toLowerCase(),V=servisler({kaynak,vekil});
  odaSunucu({kaynak,enOda:+E.ODA_EN||100,vekil,servis:V.servis,log:t=>console.log(t)}).listen(port,E.HOST||'0.0.0.0',()=>console.log(`Oda sunucusu: http://localhost:${port} (kayıt: ${V.kalici?'Upstash':'dosya'})`));
  process.on('SIGTERM',()=>V.simdi().finally(()=>process.exit(0)))}
