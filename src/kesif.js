// Kampüs turu: Serbest modda mini oyunlar ve yerler sırayla açılır, her birini telefondan bir arkadaş haber verir. Yalnız veri ve sıra; mesajı, yol tarifini ve ekranı game/kesif.js yapar.
// Hiçbir şeyi kilitlemez: oyuncu sırası gelmeyen oyunu kendisi bulup oynarsa o durak bitmiş sayılır. Bittiği ayrıca saklanmaz, transkriptten ve görülen yerlerden okunur.
// Yeni durak: istediğin halkaya satır ekle. Oyunun kimliği DERS'te (oyun/oyun.js), yerin adı PLACES'te (world/landmarks.js) olmalı, yoksa npm test geçmez.
// İlk halka gezmeyle başlar: önce iki yer, sonra iki kolay oyun. Yarış ve araba oyunları sonraki halkalarda kalır.
/** her halka bitince oyuncunun unvanı değişir. Durak: [kim (game/mesaj.js KISI), 'oyun' ya da 'yer', kimlik ya da yer adı, davet, bitince gelen cevap] */
export const HALKA=[
  {unvan:'Tanıdık yüz',L:[
    ['alper','yer','Göl','Kampüse hoş geldin, ben Selin. Önce bir etrafı gez. Göle in, en güzel yerimiz orası.','Orası hep sakin. Kazlara fazla yaklaşma ama.'],
    ['mete','yer','Amfi Tiyatro','Selam, ben Bora. Amfi Tiyatro’nun en üst sırasına çık, kampüse oradan bak.','Mezuniyet orada oluyor. Yerini şimdiden seç.'],
    ['onat','oyun','kahve','Ben Tuna. Starbucks’ta bir kişi eksik. Yemekhanenin üst katından geçip tezgâha gir, vardiya senin.','Kahveyi öğrendin. Yarın benimkini de sen yaparsın.'],
    ['mete','oyun','kafa','Piazza’nın üst katında kafa topu dönüyor. Merdiveni çık, kolu al, bekliyorum.','İyi maçtı. Rövanşı unutmam.']]},
  {unvan:'Kampüsün müdavimi',L:[
    ['onat','oyun','tepsi','Yemekhane dolu, elimde dört kap var. Gel, tepsiyi masaya sen taşı.','Dökmeden götürmek büyük iş.'],
    ['mete','oyun','penalti','Halı sahadayız. Kaleci çok konuşuyor, gel birkaç penaltı at.','Kaleci sustu, sağ ol.'],
    ['alper','oyun','balik','Göl balkonunda bir olta duruyor. Sabırlıysan uğra.','Balığı bıraktın değil mi? Bıraktın bıraktın.'],
    ['onat','oyun','kurye','Köpüklü’de üç paket birikti, yetişemiyorum. Bir tur atar mısın?','Paketler gitti, ellerine sağlık.'],
    ['alper','oyun','kayit','Ders kaydı açılmış, herkes Bilgi Merkezi’nde. Kontenjan dolmadan bir bilgisayar kap.','Kaydı hallettin, en zoru buydu.']]},
  {unvan:'Herkesin tanıdığı',L:[
    ['alper','oyun','dans','Gösteri Merkezi’nde dans ekibi bir kişi arıyor. Ritmin varsa gel.','Ekip seni sordu, bir daha gelsin diyorlar.'],
    ['mete','oyun','drift','Konteyner’in orada yer geniş. Arabayı al gel, altmış saniye kaydır.','Lastiklerin kokusu buraya geldi.'],
    ['onat','oyun','tavla','FASSHANE’de çaylar geldi, karşımdaki sandalye boş. Tavla?','Zarın iyiydi, yoksa alırdım.'],
    ['onat','oyun','yetis','B2’de yine alarm çalmamış. İn bakalım, derse yetişebilecek misin?','Hoca fark etmedi bile.'],
    ['mete','yer','Offtown Festival','Offtown’da müzik başladı. Uğra, sahneyi gör.','Akşam daha da kalabalık olur, haberin olsun.']]},
  {unvan:'Kampüsün yerlisi',L:[
    ['alper','oyun','proje','Grup projesinin teslimine on iki saat var, biri ortada yok. Küçükev’e gelir misin?','Teslim ettik. Adını en başa yazdım.'],
    ['mete','oyun','basket','Spor Merkezi’nde büyük salon boş. Bire bir, ilk topu sen kullan.','Salonda hâlâ o basketi konuşuyorlar.'],
    ['mete','oyun','gym','Salondan çıkma, gym aynı binada. Bir set beraber basalım.','Yarın merdiven inerken beni anarsın.'],
    ['onat','oyun','yer','Final haftası, Bilgi Merkezi’nde tek boş masa kaldı. Koş kap.','Masayı tut, geliyorum.'],
    ['alper','oyun','sinav','Son iş: FENS’te final. Arka sırada bir yer var, kalemini al.','Bitti. Artık bu kampüsün yerlisisin.']]}];
export const ILK_UNVAN='Yeni gelen';
/** bütün duraklar sırayla: {id, kim, tip, ne, davet, cevap, h: halka} */
export const DURAK=HALKA.flatMap((q,h)=>q.L.map(([kim,tip,ne,davet,cevap])=>({id:tip+'_'+ne,kim,tip,ne,davet,cevap,h})));
export const durak=id=>DURAK.find(a=>a.id===id)||null;
/** v: {karne: {oyun: {s}}, gorulen: Set}. Oyunda not önemli değildir, oynamak yeter */
export const bitti=(a,v)=>a.tip==='oyun'?!!v.karne[a.ne]:v.gorulen.has(a.ne);
/** sıradaki durak; "Bugün olmaz" denenler (gec) sona kalır. Hepsi bittiyse null */
export function siradaki(v,gec=[]){const L=DURAK.filter(a=>!bitti(a,v)),i=a=>gec.indexOf(a.id);return L.find(a=>i(a)<0)||L.sort((a,b)=>i(a)-i(b))[0]||null}
/** {n, top, unvan, halka: bitmemiş ilk halka ya da halka sayısı, hn, ht: o halkanın biten ve bütün durakları} */
export function durum(v){const say=h=>DURAK.filter(a=>a.h===h&&bitti(a,v)).length,b=HALKA.findIndex((q,h)=>say(h)<q.L.length),halka=b<0?HALKA.length:b;
  return{n:DURAK.filter(a=>bitti(a,v)).length,top:DURAK.length,halka,unvan:halka?HALKA[halka-1].unvan:ILK_UNVAN,hn:b<0?0:say(b),ht:b<0?0:HALKA[b].L.length}}
