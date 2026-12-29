// Sunucunun kalıcı kaydı. Adres verilirse Upstash Redis (REST), verilmezse dosya. Ücretsiz Render'da dosya her uykuda silinir (docs/sunucu.md)
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
/** {oku(): nesne ya da null, yaz(nesne)}. Yazmalar sıraya girer, art arda gelenler tek yazmada birleşir; bek: birleştirme süresi (ms) */
/* panele yapıştırırken kalan tırnak, boşluk ve satır sonu atılır */
const temiz=s=>(s||'').trim().replace(/^["']|["']$/g,'').trim();
export function depo({dosya,ad,url=temiz(process.env.UPSTASH_REDIS_REST_URL),jeton=temiz(process.env.UPSTASH_REDIS_REST_TOKEN),bek=2000}={}){
  const uzak=!!(url&&jeton),iste=async k=>{const r=await fetch(url,{method:'POST',headers:{authorization:'Bearer '+jeton,'content-type':'application/json'},body:JSON.stringify(k),signal:AbortSignal.timeout(8000)}),j=await r.json().catch(()=>({}));if(!r.ok||j.error)throw new Error(j.error||'depo '+r.status);return j.result};
  let son=null,zm=null,sira=Promise.resolve();
  // dosyada önce yan dosyaya yazılır: yarım kalan yazma kaydı bozmaz
  const simdi=()=>{clearTimeout(zm);zm=null;if(son===null)return sira;const t=JSON.stringify(son);son=null;return sira=sira.then(async()=>{if(uzak)await iste(['SET',ad,t]);else{await mkdir(dirname(dosya),{recursive:true});await writeFile(dosya+'.yeni',t);await rename(dosya+'.yeni',dosya)}}).catch(e=>console.error(ad+' yazılamadı:',e.message))};
  return{uzak,simdi,
    async oku(){if(uzak){const t=await iste(['GET',ad]);return t?JSON.parse(t):null}try{return JSON.parse(await readFile(dosya,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;return null}},
    yaz(o){son=o;if(!bek)return simdi();zm??=setTimeout(simdi,bek);return sira}}}
