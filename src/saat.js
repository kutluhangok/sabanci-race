// Oyun saati ve seyrek yağmur: yalnız hesap, ekran ve oyun durumu yok (tools/test.mjs de kullanır)
/** başlangıç saati, gök, [evre başından geçen saat, gün ışığı çarpanı]..., yazı */
export const EVRE=[[5.5,'sunset',[[0,.5],[2,1]],'Gün doğuyor'],[7.5,'day',[[0,.72],[1.5,1],[9.5,1],[11,.72]],'Sabah oldu'],[18.5,'sunset',[[0,.95],[2,.5]],'Akşam oluyor'],[20.5,'night',[[0,1],[1.5,.8],[7.5,.8],[9,1]],'Gece oldu']];
/** gök menüden seçilince saat buradan başlar */
export const ILK={day:9,sunset:18.6,night:21.5};
export const mod24=s=>((s%24)+24)%24;
export const evre=s=>{s=mod24(s);let i=EVRE.length-1;while(i>=0&&EVRE[i][0]>s)i--;return i<0?EVRE.length-1:i};
/** bir sonraki evreye kaç saat var */
export const kalan=s=>mod24(EVRE[(evre(s)+1)%EVRE.length][0]-mod24(s))||24;
export function isik(s){const e=EVRE[evre(s)],t=mod24(mod24(s)-e[0]),K=e[2];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const[a,x]=K[i-1],[b,y]=K[i];return x+(y-x)*(t-a)/(b-a)}return K.at(-1)[1]}
export const yazi=s=>{const d=Math.floor(mod24(s)*60+1e-6);return String(d/60|0).padStart(2,'0')+':'+String(d%60).padStart(2,'0')};
/** oyun saati: 1 saniye = 1 oyun dakikası, bir gün 24 dakika. Wi‑Fi'da herkes aynı saati görsün diye bilgisayarın saatinden türer */
export const ortak=ms=>mod24(ms/60000);
export const gercek=(d=new Date)=>d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;
const BLOK=1440,rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/** seyrek yağmur: her 24 dakikada bir kez, 80-150 saniye. sn: 1970'ten beri saniye; 0 ise yağmıyor, değilse şiddeti */
export function nadir(sn){const n=Math.floor(sn/BLOK),t=sn-n*BLOK,b=60+rnd(n)*1200,u=80+rnd(n+.37)*70;return t>=b&&t<b+u?.55+.45*rnd(n+.71):0}
