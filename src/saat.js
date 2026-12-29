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
/** Yerin saate göre doluluğu, 0-1: [saat, doluluk] noktalarının arası düz çizgi. Festival, maç ve konser gibi etkinlikler burada yok, onlar hep aynı kalır */
export const YOGUN={
  yol:[[0,.05],[2,.02],[6.5,.03],[7.6,.2],[8.3,1],[8.7,1],[9,.2],[10.3,.2],[10.5,1],[10.8,1],[11,.2],[12,.3],[12.4,1],[13.7,1],[14,.2],[14.4,.2],[14.6,1],[14.9,1],[15.1,.2],[16.3,.2],[16.5,1],[17.9,1],[18.6,.3],[20,.18],[22,.09],[24,.05]],
  meydan:[[0,.15],[2,.04],[7,.08],[8.5,.55],[10,.65],[12,1],[14,1],[17,.9],[19,.75],[21,.45],[23,.2],[24,.15]],
  kahve:[[0,.2],[1.5,.04],[7.5,.08],[9,.6],[10.5,.8],[12,.65],[14,1],[16.5,1],[19,.75],[22,.5],[24,.2]],
  yemek:[[0,.02],[6.8,.02],[7.6,.22],[8.6,.22],[9.4,.05],[11.4,.1],[12.1,1],[13.5,1],[14.3,.18],[17,.1],[17.9,.85],[19.2,.85],[20.2,.1],[21,.02],[24,.02]],
  lokanta:[[0,.3],[2,.08],[10,.12],[11.5,.35],[12.3,1],[13.6,1],[15,.45],[17.5,.5],[18.5,1],[20.5,.9],[22.5,.55],[24,.3]],
  ders:[[0,.03],[7.8,.03],[8.7,.9],[12.2,1],[12.6,.3],[13.5,.3],[13.8,1],[17.2,.9],[18,.35],[21,.2],[22.5,.03],[24,.03]],
  kutuphane:[[0,.6],[3,.25],[7,.2],[10,.6],[14,.9],[17,1],[21,1],[24,.6]],
  yurt:[[0,.8],[2,.35],[6,.25],[9,.3],[17,.5],[20,1],[23,1],[24,.8]],
  spor:[[0,.04],[7,.1],[9,.3],[16,.5],[18,1],[21,1],[22.5,.4],[23.5,.04],[24,.04]]};
export function yogun(yer,s){const L=YOGUN[yer];if(!L)return 1;s=mod24(s);let i=1;while(L[i][0]<s)i++;const[a,x]=L[i-1],[b,y]=L[i];return x+(y-x)*(s-a)/(b-a)}
/** saat akmıyorken göğün karşılığı olan saat: gündüz ders vakti */
export const SABIT={day:11.5,sunset:19,night:22.5};
