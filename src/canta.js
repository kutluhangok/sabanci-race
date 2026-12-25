// Çantaya giren eşyalar: fiyat, tür, etki. Yalnız veri ve saf işlevler; ekranı src/game/bag.js
import {FL} from './world/people.js';
export const GOZ=12;
// etki: [koşu çarpanı, saniye]
const KAHVE=[1.32,75],ENERJI=[1.4,60],CAY=[1.15,75],YEMEK=[1.12,150],ATIS=[1.08,75],SU=[1.05,45];
// ad: fiyat, etki (verilmezse türünden)
const F={'Burger':[180],'Patates':[70],'Limonata':[45],'Sosisli':[90],'Powerade':[45],'Red Bull':[65,ENERJI],'Enerji içeceği':[55,ENERJI],'Su':[10],'Cips':[40,ATIS],'Sandviç':[85],'Simit':[20,ATIS],'Çay':[15],'Demleme Çay':[20],'Peynirli poğaça':[25,ATIS],'Poğaça':[25,ATIS],'Kruvasan':[60,ATIS],'Ayran':[25],'Soğuk içecek':[50],'Buzlu çay':[45,CAY],'Soda':[15],'Kola':[45],'Çikolata':[30,ATIS],'Tost':[75],'Sütlaç':[70,ATIS],'Sıcak çikolata':[85,CAY],'Türk Kahvesi':[55],'Köfte Ekmek':[130],'Market poşeti':[120,YEMEK],'Paket servis':[220,YEMEK],'Paket Servis':[220,YEMEK],'Big Mac':[210],'Double Cheeseburger':[190],'Cheeseburger':[110],'McChicken':[130],'Karışık pizza':[190],'Sucuklu pizza':[190],'Margarita pizza':[160],'New York pizza':[210],'Dağ mantarlı schnitzel':[260],'Çıtır fettuccine':[230],'Quesadilla':[210]};
/** [simge, varsayılan fiyat, varsayılan etki, içilir mi] */
const T=k=>k===FL.CUP?['bardak',95,KAHVE,1]:k===FL.CAN?['kutu',45,SU,1]:k===FL.SIMIT?['simit',20,ATIS,0]:k===FL.BURGER?['burger',180,YEMEK,0]:k===FL.PIZZA?['pizza',190,YEMEK,0]:k===FL.BAGP?['poset',120,YEMEK,0]:['sandvic',95,YEMEK,0];
export function bilgi([n,k]){const t=T(k),f=F[n]||[],su=['Limonata','Kola','Soğuk içecek','Çay','Demleme Çay'].includes(n);return{n,k,simge:n==='Çikolata'?'cikolata':t[0],fiyat:f[0]??t[1],etki:f[1]||(su?(/Çay/.test(n)?CAY:SU):t[2]),icilir:t[3]}}
export const etkiYazi=e=>`Koşu %${Math.round((e[0]-1)*100)} hızlı, ${e[1]} sn`;
/** kayıttan okunan çanta: bozuk satır boş göz olur */
export const cantaOku=a=>Array.from({length:GOZ},(_,i)=>{const q=Array.isArray(a)?a[i]:null;return Array.isArray(q)&&typeof q[0]==='string'&&q[0].length<40&&Number.isInteger(q[1])?q[2]>0&&q[2]<9?[q[0],q[1],q[2]|0]:[q[0],q[1]]:null});
/** hatıralar bulunan yerlerden gelir (store 'seen'); göz kaplamaz, kaybolmaz */
export const HATIRA=[['AmfiBank (AB)','Amfi bileti'],['Gizli göl','Göl taşı'],['Bulldog','Bulldog rozeti'],['Do you want more?','Duvar çıkartması'],['Kule','Kule kartpostalı'],['Göl balkonu','Kozalak'],['Helikopter pisti','Pervane anahtarlığı'],['Orman yolu','Kuru yaprak']];
const s=(d,x='')=>`<svg viewBox="0 0 48 48" aria-hidden="true">${d}${x}</svg>`,p=(c,d)=>`<path fill="${c}" d="${d}"/>`;
export const SIMGE={
  bardak:s(p('#f3efe6','M13 14h22l-3 28H16z')+p('#8a5a35','M14.300 22h19.400l-1.200 11H15.500z')+p('#5b3a22','M11 9h26v5H11z')),
  kutu:s(p('#c9ced6','M15 8h18l2 4v26l-2 4H15l-2-4V12z')+p('#2f7de0','M13 15h22v20H13z')+p('#fff','M20 19h8v3h-8z')),
  simit:s('<circle cx="24" cy="24" r="13" fill="none" stroke="#c07a34" stroke-width="9"/><g fill="#f6e3b5"><circle cx="24" cy="10" r="1.500"/><circle cx="34" cy="15" r="1.500"/><circle cx="38" cy="25" r="1.500"/><circle cx="33" cy="34" r="1.500"/><circle cx="23" cy="38" r="1.500"/><circle cx="13" cy="33" r="1.500"/><circle cx="10" cy="22" r="1.500"/><circle cx="16" cy="13" r="1.500"/></g>'),
  burger:s(p('#d9933f','M8 21c0-8 7-12 16-12s16 4 16 12z')+p('#5aa845','M7 23h34v4H7z')+p('#6e3b22','M8 28h32v5H8z')+p('#d9933f','M8 35h32c0 4-3 6-6 6H14c-3 0-6-2-6-6z')),
  pizza:s(p('#c98338','M7 13c10-6 24-6 34 0l-2 5c-9-5-21-5-30 0z')+p('#f3c64f','M10 18c9-4 19-4 28 0L24 43z')+'<g fill="#c0392b"><circle cx="20" cy="22" r="3"/><circle cx="29" cy="24" r="3"/><circle cx="24" cy="32" r="2.600"/></g>'),
  sandvic:s(p('#d9a45a','M7 18c3-7 31-7 34 0v5H7z')+p('#5aa845','M6 23h36v4H6z')+p('#e8605a','M8 27h32v3H8z')+p('#d9a45a','M7 31h34v3c0 4-3 6-6 6H13c-3 0-6-2-6-6z')),
  poset:s(p('#e9e4d8','M11 16h26l3 26H8z')+'<path d="M17 20v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#9b9382" stroke-width="3"/>'+p('#d3231c','M17 27h14v5H17z')),
  cikolata:s(p('#5b3322','M11 8h26v32H11z')+p('#7a4a33','M14 11h9v8h-9zM25 11h9v8h-9zM14 21h9v8h-9zM25 21h9v8h-9z')+p('#d9433a','M9 30h30v12H9z')),
  hatira:s(p('#ffd84a','M24 6l5 11 12 1.500-9 8 2.500 12L24 32.500 13.500 38.500 16 26.500l-9-8L19 17z')),
  kimlik:s(p('#f4f4f0','M6 12h36v25H6z')+p('#1d4fa0','M6 12h36v7H6z')+p('#9aa3ad','M10 22h10v11H10z')+p('#5b636c','M24 23h14v2.500H24zM24 28h10v2.500H24z'))};
