// Fakülteler liginin sunucu tarafı. GET /lig?k=kimlik: tablo; POST /lig {k,f,h,g,b}: oyuncunun bu haftaki durumu.
// Oyuncu toplamını her seferinde baştan yollar: sunucu kaydı kaybolsa da oynayanlar geldikçe tablo yeniden dolar. Ad istenmez, kimliğin yalnız özeti saklanır
import {createHash} from 'node:crypto';
import {FAKULTE,durum,gunNo,sirala,topla} from '../src/lig.js';
import {hafta} from '../src/hafta.js';
import {json} from './istek.mjs';
const EN=20000,ozet=k=>createHash('sha256').update('lig'+k).digest('hex').slice(0,16);
/** hafta değiştiyse kazananı yaz, yeni haftayı boş aç */
export function cevir(T,t=Date.now()){const[h]=gunNo(t);if(T?.h===h)return T;const L=T?sirala(Object.values(T.K)):[],G=[...(L[0]?.p>0?[{h:T.h,f:L[0].f,p:L[0].p}]:[]),...(T?.G||[])].slice(0,60);return{h,K:{},G}}
/** gelen durumu işle; geçersizse null. Fakülte hafta içinde değişmez, puan geri gitmez */
export function ekle(T,o,t=Date.now()){if(!o||!FAKULTE.includes(o.f)||!/^[a-z0-9]{16,40}$/.test(o.k)||o.h!==T.h||!Array.isArray(o.g))return null;const id=ozet(o.k),e=T.K[id],y=durum({h:o.h,g:o.g,b:o.b},t);if(!e&&(Object.keys(T.K).length>=EN||!topla(y)))return null;return T.K[id]={f:e?.f||o.f,g:y.g.map((v,i)=>Math.max(v,e?.g[i]||0)),b:Math.max(y.b,e?.b||0)}}
export function ligServisi({depo,saat=Date.now,...ayar}){let T=null,bek=null;const ac=async()=>{if(!T)T=await(bek??=depo.oku().finally(()=>bek=null));const y=cevir(T,saat());if(y!==T){T=y;depo.yaz(T)}return T};
  const goster=k=>{const e=k&&T.K[ozet(k)];return{h:T.h,bit:hafta(saat()).bit,L:sirala(Object.values(T.K)),son:T.G[0]?.h===T.h-1?T.G[0]:null,ben:e?{f:e.f,p:topla(e)}:null}};
  return json(ayar,async(q,u,govde)=>{await ac();if(q.method==='GET')return[200,goster(u.searchParams.get('k'))];const o=await govde();if(!ekle(T,o,saat()))return[400,{hata:'geçersiz'}];depo.yaz(T);return[200,goster(o.k)]})}
