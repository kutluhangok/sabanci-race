// Fakülteler ligi: yarışan herkes fakültesine puan taşır, hafta sonunda ortalaması en yüksek fakülte kazanır.
// Saf hesap: oyun da sunucu da (tools/lig.mjs) buradan okur, tools/test.mjs dener
import {hafta} from './hafta.js';
export const FAKULTE=['FENS','FASS','FMAN'];
/** sıradan yarışta sıraya göre puan ve kişi başına günlük üst sınır */
export const PUAN=[10,7,5,3],GUNLUK=60;
/** haftanın yarışı: haftada bir, en iyi sıra. Günlük sınıra girmez */
export const HAFTA_PUAN=[40,28,20,12];
/** bu kadar oyuncusu olmayan fakültenin ortalaması bu kişi sayısına bölünür: tek kişi ligi kazanmasın */
export const EN_AZ=5;
const GUN=864e5;
export const gunNo=(t=Date.now())=>{const h=hafta(t);return[h.no,Math.min(6,Math.floor((t-h.bas)/GUN))]};
const n=(v,ust)=>Number.isFinite(v)?Math.max(0,Math.min(ust,Math.round(v))):0;
/** kayıttaki ya da ağdan gelen durum: {h hafta, g gün gün puan, b haftanın yarışı}; başka haftanınsa boş başlar, gelecek günler silinir */
export function durum(k,t=Date.now()){const[h,d]=gunNo(t),e=k&&k.h===h&&Array.isArray(k.g)?k:{g:[]};return{h,g:Array.from({length:7},(_,i)=>i<=d?n(e.g[i],GUNLUK):0),b:n(e.b,HAFTA_PUAN[0])}}
/** p. bitti; haftaninki: haftanın yarışı mı. Döner: [yeni durum, kazanılan puan] */
export function isle(k,p,haftaninki=false,t=Date.now()){const e=durum(k,t),d=gunNo(t)[1],o=topla(e);if(haftaninki)e.b=Math.max(e.b,HAFTA_PUAN[p-1]||0);else e.g[d]=Math.min(GUNLUK,e.g[d]+(PUAN[p-1]??PUAN[3]));return[e,topla(e)-o]}
export const topla=e=>e.g.reduce((a,b)=>a+b,0)+e.b;
/** oyuncular [{f,g,b}] → fakülte sırası: {f, p kişi başına, n kişi, t toplam} */
export function sirala(L){return FAKULTE.map(f=>{const K=L.filter(e=>e.f===f&&topla(e)>0),t=K.reduce((a,e)=>a+topla(e),0);return{f,n:K.length,t,p:K.length?Math.round(t/Math.max(EN_AZ,K.length)*10)/10:0}}).sort((a,b)=>b.p-a.p||b.t-a.t)}
