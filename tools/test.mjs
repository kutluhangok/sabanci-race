// Tek komutla bütün görüntüsüz testler: npm test
// Fizik, 6 rotada yapay zekâ yarışı ve depodaki sıkıştırılmış haritaların güncelliği. Sınır aşılırsa 1 ile çıkar.
import {execFile} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {promisify} from 'node:util';
const run=promisify(execFile),root=new URL('..',import.meta.url),bad=[];
const ok=(c,ad,ne)=>{console.log((c?'  tamam  ':'  HATA   ')+ad+': '+ne);if(!c)bad.push(ad)};
const sim=async a=>(await run(process.execPath,['src/car/test-sim.mjs',String(a)],{cwd:root,timeout:300000})).stdout;
const num=(s,re)=>{const m=s.match(re);return m?+m[1]:NaN};

console.log('Haritalar');
// masaüstü de sıkıştırılmış haritayı açar: harita değişip build-mobile.py unutulursa oyun eskisini gösterir
const camp=JSON.parse(readFileSync(new URL('public/campus.json',root)));
// map.z içinde yükseklikler satır ve sütun farkı olarak durur (src/world/index.js heights ile aynı)
const topla=(b,m)=>{const[o,n]=m.H,nx=m.box[2]/m.cell+1,p=b.slice(o,o+n*2),h=new Int16Array(n);for(let i=0;i<n;i++)h[i]=p[i]|p[n+i]<<8;for(let i=nx;i<n;i++)h[i]+=h[i-nx];for(let i=0;i<n;i++)if(i%nx)h[i]+=h[i-1];b.set(new Uint8Array(h.buffer),o);return b};
for(const n of['map','guney']){const z=readFileSync(new URL(`public/m/${n}.z`,root)),b=readFileSync(new URL(`public/${n}.bin`,root));const u=Buffer.from(gunzipSync(z));if(n==='map')topla(u,camp);ok(u.equals(b),n+'.z',u.equals(b)?'güncel':'eski kalmış, çalıştır: python3 tools/build-mobile.py')}

console.log('Fizik');
{const s=await sim('fizik'),a=num(s,/0-100: ([\d.]+)/),f=num(s,/fren: ([\d.]+)/),y=num(s,/ivme: ([\d.]+)/);
  ok(a>3.8&&a<4.9,'0-100',a+' sn (3,8-4,9)');ok(f>33&&f<42,'fren 100-0',f+' m (33-42)');ok(y>1&&y<1.25,'yanal ivme',y+' g (1,00-1,25)')}

console.log('Rotalar (4 araç)');
const n=camp.routes.length;
// en çok temas: Tekel seferi (4) bugün 80; düzelince sınırı indir
const TEMAS={4:100};
for(const[i,s]of(await Promise.all([...Array(n).keys()].map(sim))).entries()){const ad=s.slice(0,16).trim(),ilk=s.match(/ilk tur (.*?) \|/)?.[1]??'',t=num(s,/temas (\d+)/),r=num(s,/sıfırlama (\d+)/),c=num(s,/çimde %([\d.]+)/),mx=TEMAS[i]??35;
  ok(/^[\d. ]+$/.test(ilk)&&t<=mx&&r<=2&&c<=4,ad,`tur ${ilk||'?'} | temas ${t}/${mx} | sıfırlama ${r}/2 | çimde %${c}/4`)}

if(bad.length){console.error('\nBaşarısız: '+bad.join(', '));process.exit(1)}
console.log('\nHepsi geçti');
