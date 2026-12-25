// "Odayı internete aç": bu bilgisayardaki bir kapıya cloudflared ile geçici bir https adresi açar. Hesap gerekmez, adres her açılışta değişir
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {Resolver} from 'node:dns/promises';
import {join} from 'node:path';
const YER=[process.env.CLOUDFLARED,...['ProgramFiles(x86)','ProgramFiles'].map(k=>process.env[k]&&join(process.env[k],'cloudflared','cloudflared.exe')),'/opt/homebrew/bin/cloudflared','/usr/local/bin/cloudflared'];
/** cloudflared çıktısından adres; api.trycloudflare.com hata iletilerinde geçer, adres değildir */
export const adresBul=s=>s.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/)?.[0]||'';
/** Yeni adresin DNS'e yayılmasını bekler. Erken açan "site bulunamadı" görür, tarayıcısı da bunu bir süre hatırlar; o yüzden bu bilgisayarın DNS'ine değil 1.1.1.1'e sorulur. "Yok" yanıtında 30 sn'ye kadar beklenir; 1.1.1.1 kapalı ağda birkaç denemeden sonra vazgeçilir */
async function yayildi(ad){const r=new Resolver({timeout:1500,tries:1}),son=Date.now()+30000;let kapali=0;r.setServers(['1.1.1.1','1.0.0.1']);while(Date.now()<son){try{await r.resolve4(ad);return}catch(e){if(e.code!=='ENOTFOUND'&&e.code!=='ENODATA'&&++kapali>4)return}await new Promise(f=>setTimeout(f,500))}}
/** {url, kapat()} döner. Program yoksa hatanın code'u 'ENOENT' olur. bitti: tünel sonradan kapanırsa çağrılır */
export function tunel(port,bitti=()=>{},sure=40000){return new Promise((ok,no)=>{const p=spawn(YER.find(y=>y&&existsSync(y))||'cloudflared',['tunnel','--no-autoupdate','--url',`http://127.0.0.1:${port}`],{stdio:['ignore','ignore','pipe'],windowsHide:true});
  let s='',url='',hazir=false;const kapat=()=>{process.off('exit',kapat);p.kill()},tm=setTimeout(()=>{kapat();no(new Error('süre doldu'))},sure);process.on('exit',kapat);
  p.on('error',e=>{clearTimeout(tm);process.off('exit',kapat);no(e)});
  p.on('exit',()=>{clearTimeout(tm);process.off('exit',kapat);hazir?bitti():no(new Error(s.split('\n').filter(l=>/ERR/.test(l)).at(-1)||'cloudflared kapandı'))});
  p.stderr.on('data',d=>{if(hazir)return;s=(s+d).slice(-20000);url||=adresBul(s);if(url&&/Registered tunnel connection/.test(s)){hazir=true;clearTimeout(tm);yayildi(new URL(url).hostname).then(()=>ok({url,kapat}))}})})}
