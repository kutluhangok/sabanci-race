// Oyun saati ve seyrek yağmur: yalnız hesap, ekran ve oyun durumu yok (tools/test.mjs de kullanır)
/** gökler arası geçişler: [başlangıç saati, bitiş, eski gök, yeni gök, yarısında çıkan yazı] */
export const GECIS=[[5,6.4,'night','sunset','Gün doğuyor'],[6.5,8,'sunset','day','Sabah oldu'],[17.4,18.9,'day','sunset','Akşam oluyor'],[19.6,21.1,'sunset','night','Gece oldu']];
/** gök menüden seçilince saat buradan başlar */
export const ILK={day:9,sunset:19,night:21.5};
export const mod24=s=>((s%24)+24)%24;
/** saatteki gök: {a, b, m} a göğünden b göğüne m kadar geçilmiş; geçiş yoksa b boş */
export function gok(s){s=mod24(s);for(const[x,y,a,b]of GECIS)if(s>x&&s<y){const t=(s-x)/(y-x);return{a,b,m:t*t*(3-2*t)}}let a='night';for(const g of GECIS)if(s>=g[1])a=g[3];return{a,b:null,m:0}}
/** saatte ağır basan gök */
export const agir=s=>{const g=gok(s);return g.b&&g.m>=.5?g.b:g.a};
/** sıradaki geçiş ve başlamasına kaç saat var */
export const sirada=s=>{let b=null,k=99;for(const g of GECIS){const d=mod24(g[0]-mod24(s))||24;if(d<k){k=d;b=g}}return{g:b,kalan:k}};
export const yazi=s=>{const d=Math.floor(mod24(s)*60+1e-6);return String(d/60|0).padStart(2,'0')+':'+String(d%60).padStart(2,'0')};
/** bir oyun günü 30 dakika */
export const GUN=1800;
/** Wi‑Fi'da herkes aynı saati görsün diye bilgisayarın saatinden türer */
export const ortak=ms=>mod24(ms/1000/GUN*24);
export const gercek=(d=new Date)=>d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;
const BLOK=GUN,rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/** seyrek yağmur: her oyun gününde bir kez, 80-150 saniye. sn: 1970'ten beri saniye; 0 ise yağmıyor, değilse şiddeti */
export function nadir(sn){const n=Math.floor(sn/BLOK),t=sn-n*BLOK,b=60+rnd(n)*1560,u=80+rnd(n+.37)*70;return t>=b&&t<b+u?.55+.45*rnd(n+.71):0}
