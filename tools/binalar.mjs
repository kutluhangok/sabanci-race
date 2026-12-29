// public/m/bina klasöründeki bina dosyalarını oyuna bildirir (src/world/yeni.js 'virtual:binalar'). Elle tutulan bir liste yoktur:
// iki kişi iki binayı ayrı dalda aktarınca aynı satıra dokunmasın. Geliştirmede dosya değişince sayfa yenilenir.
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import * as modul from 'node:module'; // adıyla alınmaz: registerHooks olmayan eski Node'da npm run dev de açılmazdı
import {fileURLToPath} from 'node:url';
const YER=fileURLToPath(new URL('../public/m/bina/',import.meta.url)),AD='virtual:binalar',ID='\0'+AD,duz=p=>p.replaceAll('\\','/');
/** {ad: içeriğin özeti}; özet adrese eklenir, tarayıcı eski dosyayı göstermez */
const liste=()=>existsSync(YER)?Object.fromEntries(readdirSync(YER).filter(f=>f.endsWith('.z')).sort().map(f=>[f.slice(0,-2),createHash('sha256').update(readFileSync(YER+f)).digest('hex').slice(0,8)])):{};
export const binaPlugin=()=>({name:'sabanci-bina',resolveId:i=>i===AD?ID:null,load:i=>i===ID?'export default '+JSON.stringify(liste()):null,
  configureServer(v){let z;const yenile=p=>{if(!duz(p).startsWith(duz(YER))||!p.endsWith('.z'))return;clearTimeout(z);z=setTimeout(()=>{const m=v.moduleGraph.getModuleById(ID);if(m)v.moduleGraph.invalidateModule(m);v.ws.send({type:'full-reload'})},200)};for(const e of['add','change','unlink'])v.watcher.on(e,yenile)}});
/** oyunun kodunu Vite olmadan açan araçlar için (tools/build-routes.mjs): 'virtual:binalar' düz Node'da da çözülür. Oyun kodu içe aktarılmadan önce çağrılır */
export const binaNode=()=>{if(!modul.registerHooks)throw new Error('Node 22.15 ya da yenisi gerekiyor, bu sürüm '+process.version);modul.registerHooks({resolve:(s,c,sonra)=>s===AD?{url:'data:text/javascript,'+encodeURIComponent('export default '+JSON.stringify(liste())),shortCircuit:true}:sonra(s,c)})};
