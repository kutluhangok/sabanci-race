// Haftanın yarışı: herkes aynı hafta aynı rotayı, aracı, saati ve havayı görür. Sunucu yoktur, hepsi haftanın numarasından türer.
// Saf hesap: oyunu bilmez, tools/test.mjs dener. Hafta pazartesi 00.00'da (Türkiye saati, UTC+3) değişir.
import {rng} from './core.js';
const GUN=864e5,TR=3*36e5;
export const GOK={day:'Gündüz',sunset:'Gün batımı',night:'Gece'},ZOR=['Kolay','Orta','Zor'];
export const ODUL=[300,150,75]; // ilk üçe, haftada bir; daha iyi derece aradaki farkı kazandırır
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
/** t anının haftası: no, bas ve bit (ms). 1 Ocak 1970 perşembedir, üç gün geriye alınca hafta pazartesi başlar */
export function hafta(t=Date.now()){const no=Math.floor((Math.floor((t+TR)/GUN)+3)/7),bas=(no*7-3)*GUN-TR;return{no,bas,bit:bas+7*GUN}}
/** "21-27 Aralık" ya da "28 Aralık - 3 Ocak" */
export function tarih(h){const a=new Date(h.bas+TR),b=new Date(h.bit+TR-1),g=d=>d.getUTCDate(),m=d=>AY[d.getUTCMonth()];return m(a)===m(b)?`${g(a)}-${g(b)} ${m(a)}`:`${g(a)} ${m(a)} - ${g(b)} ${m(b)}`}
/** "3 gün kaldı", son gün saat, son saat dakika */
export function kalan(h,t=Date.now()){const d=Math.max(0,h.bit-t);return d>=GUN?`${Math.floor(d/GUN)} gün kaldı`:d>=36e5?`${Math.floor(d/36e5)} saat kaldı`:`${Math.max(1,Math.ceil(d/6e4))} dakika kaldı`}
/** n öğelik desteyi karıştırıp sırayla dağıtır: deste bitmeden aynısı gelmez, iki deste arasında da üst üste gelmez */
function deste(no,n,tuz){const kar=c=>{const r=rng(c*7919+tuz),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},c=Math.floor(no/n),a=kar(c);if(n>2&&a[0]===kar(c-1)[n-1])[a[0],a[1]]=[a[1],a[0]];return a[no-c*n]}
/** rotalar: {n,len} dizisi, araclar: anahtar dizisi. Yemek yarışları bilerek dışarıdadır: haritada olmayabilirler */
export function secim(no,rotalar,araclar){const R=rotalar.map((r,i)=>[r,i]).filter(([r])=>!r.laps),r=rng(no*104729+17),[q,route]=R[deste(no,R.length,11)];const g=r(),y=r(),z=r();
  return{route,car:araclar[deste(no,araclar.length,29)],sky:g<.42?'day':g<.70?'sunset':'night',hava:y<.32?1:0,diff:z<.62?1:2,laps:Math.max(2,Math.min(4,Math.round(6200/q.len)))}}
/** yarış sonucu kayda işlenir: {no,p en iyi sıra,t o sıradaki en iyi süre,n deneme,o ödenen}. Döner: [yeni kayıt, bu sefer kazanılan para] */
export function isle(k,no,p,t){const e=k?.no===no?k:{no,p:99,t:null,n:0,o:0},iyi=p<e.p||p===e.p&&(e.t===null||t<e.t),o=Math.max(e.o,ODUL[p-1]||0);return[{no,p:iyi?p:e.p,t:iyi?t:e.t,n:e.n+1,o},o-e.o]}
