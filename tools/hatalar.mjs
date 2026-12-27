// Oyundaki "Hata" düğmesinin geliştirme sunucusu tarafı: gelen bildirimi hatalar/ klasörüne yazar (hatalar/README.md).
// Yalnız `npm start` ile açılan sunucuda çalışır; derlenen oyunda düğme de bu adres de yoktur.
import {execFile} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
const KOK=join(dirname(fileURLToPath(import.meta.url)),'..'),EN=12e6,run=promisify(execFile);
const git=(...a)=>run('git',a,{cwd:KOK}).then(r=>r.stdout.trim(),()=>'');
/** tek satır, tabloyu ve kod çitini bozmayan yazı */
const satir=(t,n=200)=>String(t??'').replace(/[\p{Cc}\s]+/gu,' ').replace(/[|`<>]/g,"'").trim().slice(0,n);
const uzanti=b=>b.subarray(0,4).toString('latin1')==='RIFF'&&b.subarray(8,12).toString('latin1')==='WEBP'?'webp':b[0]===0x89&&b[1]===0x50?'png':b[0]===0xff&&b[1]===0xd8?'jpg':'';
/** bildirimin rapor.md metni. o: {not, mod, bilgi:[[ad,değer]], ac, hata:[]} */
export function rapor(o,{tarih,surum='',resim=''}){
  const B=(Array.isArray(o.bilgi)?o.bilgi:[]).slice(0,40).filter(q=>Array.isArray(q)&&q[1]!==null&&q[1]!==undefined&&q[1]!=='').map(([a,b])=>`| ${satir(a,40)} | ${satir(b)} |`),
    H=(Array.isArray(o.hata)?o.hata:[]).slice(-10).map(h=>String(h).replace(/`/g,"'").replace(/[^\P{Cc}\n]/gu,' ').slice(0,1200)),ac=/^\?dev&bak=[-\d.,]+$/.test(o.ac)?o.ac:'';
  return[`# ${satir(o.not,300)||'(not yazılmadı)'}`,resim?`![Ekran](${resim})`:'Ekran görüntüsü alınamadı.',
    ['| Alan | Değer |','|---|---|',`| Mod | ${satir(o.mod,60)} |`,...B,`| Tarih | ${tarih} |`,surum&&`| Sürüm | ${satir(surum)} |`].filter(Boolean).join('\n'),
    ac&&`Aynı yeri açmak için (\`npm start\` çalışırken): http://localhost:5199/${ac}`,
    '## Konsol hataları\n\n'+(H.length?'```\n'+H.join('\n---\n')+'\n```':'Yok.')].filter(Boolean).join('\n\n')+'\n'}
/** bildirimi yaz, klasörün adını döndür */
export async function kaydet(o,klasor=process.env.HATALAR||join(KOK,'hatalar'),an=new Date()){
  if(!o||typeof o!=='object')throw new Error('bildirim boş');const i=n=>String(n).padStart(2,'0'),gun=`${an.getFullYear()}-${i(an.getMonth()+1)}-${i(an.getDate())}`,
    mod=String(o.mod||'').toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,24)||'oyun',
    b=typeof o.resim==='string'?Buffer.from(o.resim,'base64'):Buffer.alloc(0),u=uzanti(b);
  const[k,dal,kirli]=await Promise.all([git('rev-parse','--short','HEAD'),git('branch','--show-current'),git('status','--porcelain','--untracked-files=no')]),kok=`${gun}-${i(an.getHours())}${i(an.getMinutes())}${i(an.getSeconds())}-${mod}`;
  await mkdir(klasor,{recursive:true});let ad=kok;for(let n=2;;n++)try{await mkdir(join(klasor,ad));break}catch(e){if(e.code!=='EEXIST'||n>50)throw e;ad=kok+'-'+n}
  if(u)await writeFile(join(klasor,ad,'ekran.'+u),b);
  await writeFile(join(klasor,ad,'rapor.md'),rapor(o,{tarih:`${gun} ${i(an.getHours())}:${i(an.getMinutes())}`,surum:k&&`${k} (${dal||'dalsız'}${kirli?', gönderilmemiş değişiklik var':''})`,resim:u&&'ekran.'+u}));return ad}
/** yalnız bu bilgisayardaki oyun sayfası yazabilir: başka cihaz, tünel ve başka site giremez */
const yerel=q=>/^(::1|::ffff:127\.0\.0\.1|127\.0\.0\.1)$/.test(q.socket.remoteAddress||'')&&/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(q.headers.host||'')&&!q.headers['x-forwarded-for']&&q.headers.origin==='http://'+q.headers.host;
export async function hataServisi(q,r){const son=(c,o)=>{r.writeHead(c,{'content-type':'application/json','cache-control':'no-store'});r.end(JSON.stringify(o))};
  if(q.method!=='POST')return son(405,{});if(!yerel(q)||!/^application\/json/.test(q.headers['content-type']||''))return son(403,{});
  try{const L=[];let n=0;for await(const d of q){if((n+=d.length)>EN)return son(413,{});L.push(d)}const ad=await kaydet(JSON.parse(Buffer.concat(L)));console.log('  Hata kaydedildi: hatalar/'+ad);son(200,{ad})}catch(e){console.error('Hata kaydedilemedi:',e.message);son(500,{})}}
// Oyundan önce çalışır: açılıştaki hatalar da toplanır, K tuşu mini oyun ve sınav tuşlarından önce görülür
const ONCE=`(()=>{const L=[],Y=e=>e&&e.stack||String(e&&e.message||e),K=t=>{L.push(new Date().toTimeString().slice(0,8)+' '+t);if(L.length>10)L.shift()};window.HATAB={L,tus:null};
addEventListener('error',e=>{if(e.message)K(Y(e.error||e.message))});addEventListener('unhandledrejection',e=>K(Y(e.reason)));
for(const n of['error','warn']){const f=console[n];console[n]=(...a)=>{K(n+': '+a.map(Y).join(' '));f.apply(console,a)}}
addEventListener('keydown',e=>{if(window.HATAB.tus?.(e)){e.preventDefault();e.stopImmediatePropagation()}},true)})()`;
export const hataPlugin=()=>({name:'sabanci-hata',apply:'serve',configureServer(v){v.middlewares.use('/hata-bildir',hataServisi)},
  transformIndexHtml:()=>[{tag:'script',children:ONCE,injectTo:'head-prepend'},{tag:'script',attrs:{type:'module',src:'/src/hata/bildir.js'},injectTo:'body'}]});
