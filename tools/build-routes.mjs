// Telefon için hazır yemek yarışı rotaları: node tools/build-routes.mjs  →  public/m/yemek.z
// Rotalar masaüstünde açılışta hesaplanır (src/world/gidis.js); telefonda bu uzun sürdüğü için aynı sonuç dosyadan okunur.
// Harita, yol ya da kapı verisi değişince yeniden çalıştır. Çalıştırılmazsa imza tutmaz, telefon da kendisi hesaplar.
import fs from 'node:fs';import {gzipSync} from 'node:zlib';import {binaNode} from './binalar.mjs';binaNode();
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}rect(){}arc(){}addPath(){}};
const {Ground}=await import('../src/world/ground.js'),{South}=await import('../src/world/south.js'),{Nav}=await import('../src/nav.js'),{foodRoutes,sign}=await import('../src/world/gidis.js');
const J=f=>JSON.parse(fs.readFileSync('public/'+f)),B=f=>{const b=fs.readFileSync('public/'+f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const M=J('campus.json'),G=new Ground(M,B('map.bin'),null,J('outer.json'),new South(J('guney.json'),B('guney.bin'))),R=foodRoutes(M,G,new Nav(M,G.far,G.south)),out=[...sign(M,G)];
for(const r of R){const n=r.p.length;out.push(n,Math.round(r.len*1000),r.climb,Math.round(r.half*n));for(let c=0;c<5;c++){let v=0;for(const p of r.p){const q=Math.round(p[c]*1000);out.push(q-v);v=q}}}
const z=gzipSync(Buffer.from(Int32Array.from(out).buffer),{level:9});fs.writeFileSync('public/m/yemek.z',z);console.log(R.map(r=>`${r.n}: ${r.p.length} nokta, ${(r.len/1000).toFixed(1)} km`).join(' | '),(z.length/1024).toFixed(0)+' KB');
const h=a=>{let x=2166136261;for(const v of new Uint32Array(a.buffer)){x^=v;x=Math.imul(x,16777619)}return x>>>0};if(process.argv[2]==='ozet')console.log(R.map(r=>h(new Float32Array(r.p.flat()))));
