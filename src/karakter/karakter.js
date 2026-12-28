// Oyuncu karakteri: seçenekler, kısa metne çevirme (kayıt ve Wi‑Fi) ve kişiye giydirme. Modeli src/world/hero.js çizer
import {FL} from '../world/people.js';
/** renk listeleri: [ad, renk]. Yeni renk sona eklenir */
export const TEN=[['Açık',0xf3d2b4],['Şeftali',0xf0c8a4],['Buğday',0xe5b48d],['Bal',0xd9a47c],['Bronz',0xc98f66],['Karamel',0xb67a52],['Kahve',0x8a5a3c],['Koyu',0x5e3b28]];
export const SAC=[['Siyah',0x0f0d0c],['Koyu kahve',0x2b1b12],['Kahve',0x5a3a20],['Kumral',0x8a5f33],['Sarı',0xb08a52],['Kızıl',0x8c3317],['Gri',0x8d8f92],['Mavi',0x24539c],['Pembe',0xc25a86],['Platin',0xd9cba8],['Bakır',0xa8542a],['Mor',0x5f3a86],['Yeşil',0x2d7a55]];
export const KUMAS=[['Lacivert',0x14306e],['Siyah',0x111214],['Beyaz',0xe9e7e1],['Gri',0x8c8f94],['Kırmızı',0xb3121a],['Bordo',0x6b1d22],['Turuncu',0xd9722b],['Sarı',0xe3c46a],['Yeşil',0x1d6b3f],['Turkuaz',0x1f7f78],['Mavi',0x7fb0d8],['Mor',0x5b3b63],['Pembe',0xd98fa6],['Bej',0xd8c9ad],['Haki',0x5a5a3c],['Kahve',0x6b4a30],['Krem',0xf0e1c2]];
export const ALT=[['Koyu kot',0x2a3546],['Kot',0x3d5170],['Açık kot',0x6c86a6],['Siyah',0x15161a],['Gri',0x5d6066],['Haki',0x4a4538],['Bej',0xc9c2b3],['Yeşil',0x34392d],['Bordo',0x5c0f16],['Beyaz',0xe4e2dc],['Lacivert',0x162447],['Kahve',0x5a3f2a]];
export const AYAK=[['Beyaz',0xdcdad4],['Siyah',0x17181b],['Kırmızı',0xa8161c],['Mavi',0x1f4f9c],['Kahve',0x6a4326],['Yeşil',0x2c6a45],['Pembe',0xd48aa2],['Sarı',0xdcb443],['Gri',0x84878c]];
export const AKS=[['Siyah',0x17181b],['Beyaz',0xe2e0da],['Kırmızı',0xa8161c],['Lacivert',0x14306e],['Yeşil',0x2c5a40],['Bej',0xc4b089],['Kahve',0x6a4326],['Pembe',0xd48aa2],['Sarı',0xdcb443],['Gri',0x74777d]];
export const GOZ=[['Kahve',0x4a2a14],['Koyu',0x1c110b],['Ela',0x7a5a26],['Yeşil',0x3f6f45],['Mavi',0x3a6fa8],['Gri',0x71808c]];
export const DUDAK=[['Doğal',0],['Pembe',0xc4606f],['Kırmızı',0xa81420],['Bordo',0x5e1620]];
export const BASKI=[['Otomatik',0],['Beyaz',0xe9e7e1],['Siyah',0x111214],['Kırmızı',0xc0141c],['Sarı',0xe8b93a],['Mavi',0x2f6fd0],['Yeşil',0x2f8a55],['Pembe',0xe08aa8]];
/** [anahtar, başlık, tür, seçenekler, bakılan yer h yüz | b boy | u üst | a ayak | s sırt (ya da L=>yer), koşul]
 *  Sıra kayıt biçimidir: yeni satır da yeni seçenek de hep SONA eklenir, yoksa eski kayıtlar kayar. Ekrandaki sıra SEKME'dedir */
export const OPT=[
  ['cins','Karakter','seg',['Kadın','Erkek'],'b'],
  ['ten','Ten','renk',TEN,'h'],
  ['sac','Saç','seg',['Kısa','Uzun','Topuz','Yok','Kıvırcık','Küt','At kuyruğu','Yandan','Dalgalı','Örgü','Sıfır'],'h'],
  ['sacR','Saç rengi','renk',SAC,'h'],
  ['sakal','Sakal','seg',['Yok','Kısa','Kirli','Bıyık','Keçi','Uzun'],'h',L=>L.cins],
  ['ust','Üst','seg',['Tişört','Uzun kol','Kapüşonlu','Şişme mont','Gömlek','Polo','Süveter','Kolej ceketi','Deri ceket','Blazer','Atlet','Kaban','Elbise','Bol tişört','Şişme yelek','Fermuarlı','Boğazlı kazak','Hırka','Forma','Trençkot','Kısa üst'],'u'],
  ['ustR','Üst rengi','renk',KUMAS,'u'],
  ['desen','Desen','seg',['Düz','Çizgili','Halka','Sabancı','Baklava','Ekose','İki renk','Araba','Şimşek','34','Dalga','Kedi','Sarmaşık'],'u'],
  ['alt','Alt','seg',['Kot','Etek','Dar paça','Bol paça','Kargo','Eşofman','Şort','Uzun etek','Pileli etek','Yırtık kot','Tayt','Bol kumaş','Kot şort','Kargo şort'],'b',L=>L.ust!==12],
  ['altR','Alt rengi','renk',ALT,'b',L=>L.ust!==12],
  ['ayak','Ayakkabı rengi','renk',AYAK,'a'],
  ['serit','Ayakkabı şeridi','seg',['Yok','Kırmızı','Mavi','Siyah','Beyaz'],'a',L=>L.ayakT<2],
  ['sapka','Şapka','seg',['Yok','Kep','Ters kep','Bere','Kova'],'h'],
  ['gozluk','Gözlük','seg',['Yok','Güneş','Yuvarlak','Numaralı','Damla'],'h'],
  ['kolye','Kolye','seg',['Yok','Zincir','İnci','Künye'],'u'],
  ['kulak','Kulaklık','seg',['Yok','Kafada','Boyunda','Kablosuz'],'h'],
  ['canta','Çanta','seg',['Yok','Çapraz','Bel','Okul sırt','Deri sırt','Bez','Spor'],L=>L.canta===2?'u':'s'],
  ['sirt','','seg',['Yok','Okul','Deri'],'s'], // eski kayıtlar için: oku() bunu canta'ya çevirir, ekranda yok
  ['aksR','Şapka rengi','renk',AKS,'h',L=>L.sapka],
  ['boy','Boy','seg',['Kısa','Orta','Uzun'],'b'],
  ['yapi','Yapı','seg',['İnce','Orta','Geniş'],'b'],
  ['goz','Göz rengi','renk',GOZ,'h'],
  ['kas','Kaş','seg',['İnce','Orta','Kalın'],'h'],
  ['yuz','Yüz şekli','seg',['Oval','Yuvarlak','Köşeli','İnce'],'h'],
  ['burun','Burun','seg',['Küçük','Orta','Büyük'],'h'],
  ['dudak','Dudak','renk',DUDAK,'h'],
  ['cil','Çil','seg',['Yok','Var'],'h'],
  ['ayakT','Ayakkabı','seg',['Spor','Bilekli','Bot','Klasik','Terlik','Kalın taban','Uzun çizme','Sandalet'],'a'],
  ['corap','Çorap','seg',['Kısa','Beyaz uzun','Siyah uzun','Siyah kısa'],'a',L=>L.ust===12||[1,6,8,12,13].includes(L.alt)],
  ['desenR','Desen rengi','renk',BASKI,'u',L=>L.desen],
  ['icR','İçindeki tişört','renk',KUMAS,'u',L=>[7,8,9,11,14,15,17,19].includes(L.ust)],
  ['kupe','Küpe','seg',['Yok','Halka','Taş'],'h'],
  ['saat','Saat','seg',['Yok','Metal','Akıllı'],'u'],
  ['atki','Atkı','seg',['Yok','Var'],'u'],
  ['cantaR','Çanta rengi','renk',AKS,L=>L.canta===2?'u':'s',L=>L.canta],
  ['atkiR','Atkı rengi','renk',AKS,'u',L=>L.atki]];
/** ekran sekmeleri ve içlerindeki sıra */
export const SEKME=[['Kişi',['cins','boy','yapi','ten','yuz','goz','kas','burun','dudak','cil','sac','sacR','sakal']],
  ['Kıyafet',['ust','ustR','icR','desen','desenR','alt','altR','ayakT','ayak','serit','corap']],
  ['Aksesuar',['sapka','aksR','gozluk','kupe','kulak','kolye','atki','atkiR','saat','canta','cantaR']]];
/** yalnız kadın karakterde seçilenler */
const KADIN={ust:[12,20],alt:[1,7,8]};
export const acik=(L,k,i)=>!L.cins||!KADIN[k]?.includes(i);
const adet=o=>o[3].length,ILK={cins:1,ten:2,sacR:1,ust:2,desen:3,boy:1,yapi:1,kas:1,burun:1,icR:2};
export const ilk=()=>Object.fromEntries(OPT.map(o=>[o[0],ILK[o[0]]||0]));
/** birlikte olamayan seçimleri düzelt */
export function uygun(L){for(const k in KADIN)if(!acik(L,k,L[k]))L[k]=0;return L}
export const yaz=L=>OPT.map(o=>(L[o[0]]|0).toString(36)).join('');
/** metinden karakter; boşsa null. Eksik ya da tanınmayan değer varsayılana döner */
export function oku(t){if(!/^[0-9a-z]{1,40}$/.test(t||''))return null;const L=ilk();OPT.forEach((o,i)=>{const v=parseInt(t[i],36);if(v>=0&&v<adet(o))L[o[0]]=v});if(L.sirt){L.canta||=2+L.sirt;L.sirt=0}return uygun(L)}
export function rastgele(){const r=n=>Math.floor(Math.random()*n),L=ilk(),az=(k,p)=>L[k]=Math.random()<p?1+r(OPT.find(o=>o[0]===k)[3].length-1):0;for(const o of OPT)L[o[0]]=r(adet(o));
  if(L.sac===3&&r(4))L.sac=0;if(L.sacR>5&&r(3))L.sacR=r(6);L.boy=r(3);for(const[k,p]of[['sakal',.45],['desen',.45],['sapka',.28],['gozluk',.3],['kolye',.25],['kulak',.2],['canta',.5],['sirt',0],['cil',.18],['kupe',L.cins?.12:.45],['saat',.35],['atki',.12],['serit',.5],['dudak',L.cins?0:.45]])az(k,p);L.desenR=r(2)?0:r(BASKI.length);for(const k of['ust','alt'])while(!acik(L,k,L[k]))L[k]=r(adet(OPT.find(o=>o[0]===k)));return uygun(L)}
/** karakter seçmemiş oyuncular: oda sırasına göre */
export const HAZIR=[{...ilk(),sac:7},{...ilk(),cins:0,ten:1,sac:6,sacR:3,ust:7,ustR:4,desen:0,alt:2,altR:3,ayak:0},{...ilk(),ten:4,sac:0,ust:4,ustR:8,desen:5,gozluk:3,altR:6,ayakT:3,ayak:4,sakal:1},{...ilk(),cins:0,ten:3,sac:4,ust:0,ustR:7,desen:8,alt:4,altR:5,ayakT:1,ayak:1,canta:3}];
/** kişiye giydir. Yakında hero.js'in ayrıntılı modeli çizilir; f, c, bd uzaktaki sade modelin benzeridir */
export function giydir(p,L){const kadin=!L.cins,u=L.ust,elb=u===12;let f=L.sac===3||L.sac===10?0:[1,5,6,8,9].includes(L.sac)?FL.LONG:L.sac===2?FL.BUN:FL.SHORT;
  f|=[0,5,10,12,13,18,20].includes(u)?0:u===2||u===15?FL.HOOD|FL.SLEEVE:u===3||u===14?FL.PUFF|FL.SLEEVE:FL.SLEEVE;if(L.desen===1)f|=FL.STRIPE;if(elb||[1,7,8].includes(L.alt))f|=FL.SKIRT;
  if(L.sapka){f|=FL.CAP;if(f&FL.BUN)f=f&~FL.BUN|FL.LONG}if(L.gozluk)f|=FL.GLASS;if(L.kulak===1)f|=FL.PHONES;if([1,5,6].includes(L.canta))f|=FL.BAG;if(L.canta===3||L.canta===4)f|=FL.PACK;
  p.look=yaz(L);p.f=f;p.bd=kadin?.4:.2;p.c=[KUMAS[L.ustR][1],elb?KUMAS[L.ustR][1]:ALT[L.altR][1],SAC[L.sacR][1],TEN[L.ten][1]];p.sc=(kadin?.945:1.015)*[.96,1,1.035][L.boy];p.w=(kadin?.95:1.02)*[.94,1.01,1.09][L.yapi];p.ph=.37;return p}
