// Oyunu aynı Wi‑Fi'daki cihazlara açar: node server.mjs  (önce: npm run build)
// Yalnızca dist/ klasörünü okur. Ctrl+C ile kapanır.
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {room,serveDist,lan,MAX} from './tools/mp.mjs';
const here=dirname(fileURLToPath(import.meta.url)),port=+process.env.PORT||5200,bind=process.env.HOST||'0.0.0.0';
const R=room({log:t=>console.log(' ',t)});
try{await serveDist(join(here,'dist'),R,port,bind)}catch(e){console.error(e.code==='EADDRINUSE'?`${port} kapısı dolu. Başka kapı: PORT=5300 npm run wifi`:e.code==='ENOENT'?'dist/ yok. Önce "npm run build" çalıştır.':e.message);process.exit(1)}
console.log(`\n  Sabancı Race açık (en çok ${MAX} kişi)   ODA KODU: ${R.code}\n\n  Bu bilgisayar:   http://localhost:${port}`);if(bind==='0.0.0.0')for(const a of lan())console.log(`  Arkadaşların:    http://${a}:${port}/#${R.code}`);console.log('\n  Aynı Wi‑Fi ağındaki arkadaşların bu adresi açsın. Kapatmak için Ctrl+C.\n');
