// Kaldığın yer kaydının biçimi ve denetimi: yalnız hesap, oyun durumu yok (tools/test.mjs de kullanır). Yazan ve geri kuran: src/game/devam.js
const sayi=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,dizi=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(q=>sayi(q,-9e3,9e3)),GOK=['day','sunset','night'];
/** araba: [x, z, bakış]; yaya: [x, z, yükseklik, bakış] ya da null; hedef: {n, x, y}; is: süren iş (Gorev.sakla). Araba ve yer sağlam değilse null, öbürleri bozuksa yalnız onlar düşer */
export function devamOku(o,araclar){if(!o||typeof o!=='object'||!dizi(o.araba,3)||!araclar.includes(o.car)||o.yaya&&!dizi(o.yaya,4))return null;const h=o.hedef;
  return{car:o.car,araba:o.araba,yaya:o.yaya||null,saat:sayi(o.saat,0,24)?o.saat%24:null,gok:GOK.includes(o.gok)?o.gok:'day',hedef:h&&typeof h.n==='string'&&dizi([h.x,h.y],2)?{n:h.n,x:h.x,y:h.y}:null,is:o.is&&typeof o.is==='object'?o.is:null}}
/** süren işin sayıları güvenli aralığa alınır */
export const ara=(v,a,b,d=a)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;
