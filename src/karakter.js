// Oyuncu karakteri: seçenekler, kısa metne çevirme (kayıt ve Wi‑Fi) ve kişi modeline giydirme
import {FL} from './world/people.js';
/** renk listesi: [ad, renk] */
const TEN=[['Açık',0xf3d2b4],['Şeftali',0xf0c8a4],['Buğday',0xe5b48d],['Bal',0xd9a47c],['Bronz',0xc98f66],['Karamel',0xb67a52],['Kahve',0x8a5a3c],['Koyu',0x5e3b28]];
const SAC=[['Siyah',0x0f0d0c],['Koyu kahve',0x2b1b12],['Kahve',0x5a3a20],['Kumral',0x8a5f33],['Sarı',0xb08a52],['Kızıl',0x8c3317],['Gri',0x8d8f92],['Mavi',0x24539c],['Pembe',0xc25a86]];
const UST=[['Lacivert',0x14306e],['Siyah',0x111214],['Beyaz',0xe9e7e1],['Gri',0x8c8f94],['Kırmızı',0xb3121a],['Bordo',0x6b1d22],['Turuncu',0xd9722b],['Sarı',0xe3c46a],['Yeşil',0x1d6b3f],['Turkuaz',0x1f7f78],['Mavi',0x7fb0d8],['Mor',0x5b3b63],['Pembe',0xd98fa6],['Bej',0xd8c9ad]];
const ALT=[['Koyu kot',0x2a3546],['Kot',0x3d5170],['Açık kot',0x6c86a6],['Siyah',0x15161a],['Gri',0x5d6066],['Haki',0x4a4538],['Bej',0xc9c2b3],['Yeşil',0x34392d],['Bordo',0x5c0f16]];
/** [anahtar, başlık, tür, seçenekler, kameranın baktığı yer, yalnız şu cinsiyette]. Sıra kayıt biçimidir: yenisi sona eklenir */
export const OPT=[
  ['cins','Karakter','seg',['Kadın','Erkek'],'b'],
  ['ten','Ten','renk',TEN,'h'],
  ['sac','Saç','seg',['Kısa','Uzun','Topuz','Yok'],'h'],
  ['sacR','Saç rengi','renk',SAC,'h'],
  ['sakal','Sakal','seg',['Yok','Var'],'h',1],
  ['ust','Üst','seg',['Tişört','Uzun kol','Kapüşonlu','Mont'],'b'],
  ['ustR','Üst rengi','renk',UST,'b'],
  ['desen','Desen','seg',['Düz','Çizgili','Halka','Yazı','Baklava'],'b'],
  ['alt','Alt','seg',['Pantolon','Etek'],'b',0],
  ['altR','Alt rengi','renk',ALT,'b'],
  ['ayak','Ayakkabı','seg',['Beyaz','Siyah'],'b'],
  ['serit','Ayakkabı şeridi','seg',['Yok','Kırmızı','Mavi'],'b'],
  ['sapka','Şapka','ac',null,'h'],['gozluk','Gözlük','ac',null,'h'],['kolye','Kolye','ac',null,'h'],['kulak','Kulaklık','ac',null,'h'],['capraz','Çapraz çanta','ac',null,'b'],['sirt','Sırt çantası','ac',null,'b'],
  ['aksR','Şapka ve çanta rengi','seg',['Siyah','Beyaz','Kırmızı'],'b'],
  ['boy','Boy','seg',['Kısa','Orta','Uzun'],'b'],
  ['yapi','Yapı','seg',['İnce','Orta','Geniş'],'b']];
const adet=o=>o[2]==='ac'?2:o[3].length,ILK={cins:1,ten:2,sacR:1,ust:2,desen:3,boy:1,yapi:1};
export const ilk=()=>Object.fromEntries(OPT.map(o=>[o[0],ILK[o[0]]||0]));
export const yaz=L=>OPT.map(o=>(L[o[0]]|0).toString(36)).join('');
/** metinden karakter; boşsa null. Tanınmayan değer varsayılana döner */
export function oku(t){if(!/^[0-9a-z]{1,40}$/.test(t||''))return null;const L=ilk();OPT.forEach((o,i)=>{const v=parseInt(t[i],36);if(v>=0&&v<adet(o))L[o[0]]=v});return L}
export function rastgele(){const L={},r=n=>Math.floor(Math.random()*n);for(const o of OPT)L[o[0]]=o[2]==='ac'?+(Math.random()<.22):r(adet(o));if(L.sac===3&&r(4))L.sac=r(3);if(Math.random()<.5)L.desen=0;return L}
/** Ayakkabı, sakal ve desen kişi gölgelendiricisinde tek bir tohumdan (ph) türer: istenen birleşimi veren tohum aranır */
const TH=new Map();
export function tohum(L){const k=[L.cins&&L.sakal,L.desen,L.ayak,L.serit].join();if(TH.has(k))return TH.get(k);const f=(s,n)=>s*n-Math.floor(s*n),ara=(v,a,b)=>v>a&&v<b;const e=.006;
  // önce pantolon şeridi de olmasın; o birleşim yoksa (seyrek) şeride izin ver
  for(const serbest of[0,1])for(let i=1;i<60000;i++){const s=i/60000;if((serbest||f(s,13)<.7-e)&&(!L.cins||(L.sakal?f(s,17)>.72+e:f(s,17)<.72-e))&&(L.ayak?f(s,23)<.45-e:f(s,23)>.45+e)&&(L.serit?f(s,37)>.55+e&&(L.serit===1?f(s,41)>.5+e:f(s,41)<.5-e):f(s,37)<.55-e)&&(L.desen<2||f(s,51)<.6-e&&ara(f(s,29),[0,.33,.66][L.desen-2]+e,[.33,.66,1][L.desen-2]-e))){TH.set(k,s);return s}}
  TH.set(k,.5);return .5}
/** kişiye giydir */
export function giydir(p,L){const kadin=!L.cins;let f=[FL.SHORT,FL.LONG,FL.BUN,0][L.sac]|[0,FL.SLEEVE,FL.HOOD|FL.SLEEVE,FL.PUFF|FL.SLEEVE][L.ust]|(L.desen?L.desen===1?FL.STRIPE:FL.PRINT:0);
  if(kadin&&L.alt)f|=FL.SKIRT;if(L.sapka){f|=FL.CAP;if(f&FL.BUN)f=f&~FL.BUN|FL.LONG}if(L.gozluk)f|=FL.GLASS;if(L.kolye)f|=FL.CHAIN;if(L.kulak)f|=FL.PHONES;if(L.capraz)f|=FL.BAG;if(L.sirt)f|=FL.PACK;
  p.f=f;p.bd=(kadin?.4:.2)+.03*(L.aksR+1);p.c=[UST[L.ustR][1],ALT[L.altR][1],SAC[L.sacR][1],TEN[L.ten][1]];p.sc=(kadin?.945:1.015)*[.96,1,1.035][L.boy];p.w=(kadin?.93:1.02)*[.94,1.01,1.08][L.yapi];p.ph=tohum(L);return p}
