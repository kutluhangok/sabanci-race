// Denge tablosu: oyundaki bütün fiyatlar ve ödüller. Sayı değişecekse yalnız burada değişir. Saf veri ve hesap: oyunu bilmez, tools/test.mjs dener.
// Bir arabanın kaç dakikada alınacağı ve bir saatte ne kazanıldığı: node tools/denge.mjs
import {islem} from './para.js';
export {PARA0} from './para.js';

/** araba fiyatları, ucuzdan pahalıya: koleksiyonun sırası da budur. 0: Yarış'ta baştan açık */
export const ARABA={kalos:0,i20:0,vitara:0,city:2500,jetta:3500,corsa:4500,b216:5500,p308:6500,qashqai:7500,b320:9500,byd:12000,karaca:14000,poyraz:18000,sahmeran:24000};
/** her modda baştan sahip olunanlar. Kampüs hayatında tek araba: ötekiler orada parayla */
export const BASTA={yaris:['kalos','i20','vitara'],hayat:['kalos']};
/** baştan açık arabaların Kampüs hayatı'ndaki fiyatı */
const HAYAT={i20:1500,vitara:2000};
export const fiyat=(k,mod)=>mod==='hayat'&&HAYAT[k]||ARABA[k]||0;
/** garajdaki parçalar (src/car/tune.js PARTS), araba başına bir kez ödenir; fabrika çıkışına dönmek ücretsizdir. Tek sayı: her seçenek aynı fiyat. Dizi: seçenek sırasıyla */
export const PARCA={c:400,s:250,r:900,w:[0,500,1500],h:[0,700,1200],n:1200,e:[0,3000,7500],t:[0,1200,2600]};
/** garajda yeni plaka, her değiştirmede */
export const PLAKA=300;
/** yurt odasına alınan eşyalar, bir kez ödenir (src/odam.js) */
export const ODA={harita:200,lamba:300,hali:350,puf:450,neon:600,pikap:800,dolap:900,gitar:1200};
export const parcaFiyat=(k,i)=>i?(Array.isArray(PARCA[k])?PARCA[k][i]:PARCA[k])??0:0;

/** yarış: birinciye kilometre başına, orta zorlukta. sira: ilk dördün payı; zor: rakip seviyesi (kolay, orta, zor) */
export const YARIS={km:100,sira:[1,.6,.4,.2],zor:[.7,1,1.35]};
/** haftanın yarışı: ilk üçe, haftada bir; daha iyi derece aradaki farkı kazandırır */
export const HAFTA=[1500,900,500];
/** rota madalyaları: ilk alışta bir kez (bronz, gümüş, altın) */
export const MADALYA=[150,300,600],MADALYA_AD=['Bronz','Gümüş','Altın'];
/** rota başına tur süreleri, saniye: bronz, gümüş, altın. Ölçü (tools/test-sim.mjs tur): bronz Kalos'la rahat, gümüş 320'yle ya da iyi sürülen Kalos'a yakın, altın hızlı araba ister. Anahtar skor.js kisa() */
export const SURE={'kampüsçevresi':[95,77,69.5],'gölturu':[76,63,56.5],'büyükkampüs':[156,132,119.5],'opetkaçamağı':[142,118,108.5],'tekelseferi':[183,155,138.5],'ormanrallisi':[243,206,191.5]};
/** Kampüs hayatı işleri: kuryelik paket başına [en az, en çok] */
export const IS={davet:200,foto:150,kurye:[50,150],kutu:500};
/** günün görevleri: her biri ve üçü birden bitince fazladan verilen */
export const GUNLUK={para:150,hepsi:250};
/** güvenliğin cezaları; hız cezası sınırı aşan her km/s ile büyür, bir tutanak en'i geçmez (src/tutanak.js) */
export const CEZA={hiz:80,hizKm:2,hizEn:180,carpma:200,kapi:200,drift:80,korna:50,kacmak:50,en:300};
/** Kampüs hayatı'nda ders ve mini oyun: geçer notta puan başına, ve dersi ilk geçişte burs */
export const DERS_ODUL={puan:.8,burs:250};
/** aynı işi art arda yapınca ödülün kaçta kaçı kalır; başka bir iş yapınca başa döner */
export const TEKRAR=[1,.85,.7,.55,.4];

export const YIYECEK={'Burger':180,'Patates':70,'Limonata':45,'Sosisli':90,'Powerade':45,'Red Bull':65,'Enerji içeceği':55,'Su':10,'Cips':40,'Sandviç':85,'Simit':20,'Çay':15,'Demleme Çay':20,'Peynirli poğaça':25,'Poğaça':25,'Kruvasan':60,'Ayran':25,'Soğuk içecek':50,'Buzlu çay':45,'Soda':15,'Kola':45,'Çikolata':30,'Tost':75,'Sütlaç':70,'Sıcak çikolata':85,'Türk Kahvesi':55,'Köfte Ekmek':130,'Market poşeti':120,'Paket servis':220,'Paket Servis':220,'Big Mac':210,'Double Cheeseburger':190,'Cheeseburger':110,'McChicken':130,'Karışık pizza':190,'Sucuklu pizza':190,'Margarita pizza':160,'New York pizza':210,'Dağ mantarlı schnitzel':260,'Çıtır fettuccine':230,'Quesadilla':210};
/** adı tabloda olmayan yiyecek, türüne göre */
export const TUR_FIYAT={bardak:95,kutu:45,simit:20,burger:180,pizza:190,poset:120,sandvic:95};

const on=v=>Math.round(v/10)*10;
/** m: koşulan yol (tur dahil, metre), p: sıra */
export const yarisOdul=(m,p,zor=1)=>on(m/1000*YARIS.km*(YARIS.sira[p-1]??YARIS.sira[3])*(YARIS.zor[zor]??1));
/** t süresinin madalyası: 0 yok, 1 bronz, 2 gümüş, 3 altın */
export const madalya=(rota,t)=>{const L=SURE[rota];return L&&t>0?L.filter(s=>t<=s).length:0};
/** eski madalyadan yenisine geçince ödenen: aradakiler de verilir */
export const madalyaOdul=(eski,yeni)=>MADALYA.slice(eski,yeni).reduce((a,b)=>a+b,0);
export const dersOdul=(puan,ilkGecis)=>puan>=60?on(puan*DERS_ODUL.puan)+(ilkGecis?DERS_ODUL.burs:0):0;

/** aynı iş üst üste kaçıncı kez yapılıyor: ödül çarpanı */
export const carpan=(s,is)=>{const q=s.get('tekrar',null);return q?.k===is?TEKRAR[Math.min(q.n|0,TEKRAR.length-1)]:1};
export const tekrarla=(s,is)=>{const q=s.get('tekrar',null);s.set('tekrar',{k:is,n:q?.k===is?(q.n|0)+1:1})};
/** ödülü tekrar payını düşüp öder; ödenen tutar */
export function kazan(s,ad,is,tutar){if(s.serbest||!(tutar>0))return 0;const o=on(tutar*carpan(s,is));tekrarla(s,is);if(o)islem(s,ad,o);return o}
