// Oyundaki görevler. Yalnız veri: motor (motor.js) hiçbir görevi adıyla tanımaz. Yazım hatasını npm test söyler. Anlatımı: docs/gorevler.md
// Görev: {id, ad, tur?: 'ana' | 'yan' | 'gunluk', grup?: 'oyun' | 'is' | 'yaris' (günlükte), tanit, adim: [...], kosul?: {bitti, yer, para, kredi}, odul?: {para}, tekrar?: 1, dene?: 1 (yalnız ?dev ile başlatılır), arka?: 1, gecici?: 1}
// Adım kimlikleri kayda yazılır: yayınlanmış bir adımın id'si değişirse o adımdaki oyuncu görevin başına döner
import {IS} from '../denge.js';
export const LISTE=[
  // telefondaki mesajlarla gelen işler (src/game/mesaj.js): yeri ya da rotası başlarken verilir, ad hesap hareketlerinde görünür
  {id:'davet',ad:'Yarış ödülü',arka:1,gecici:1,tekrar:1,odul:{para:IS.davet},adim:[{id:'yaris',tip:'yaris',sira:1,yaz:'Yarışı birinci bitir'}]},
  {id:'foto',ad:'Fotoğraf işi',arka:1,tekrar:1,odul:{para:IS.foto},adim:[{id:'cek',tip:'foto',yaz:'İstenen yerin fotoğrafını çek'}]},
  {id:'deneme',ad:'Deneme görevi',dene:1,tekrar:1,tanit:'Git, konuş ve süreli taşı: üç adım.',odul:{para:60},adim:[
    {id:'git',tip:'git',yer:'Çeşmeli meydan',yaz:'Çeşmeli meydana git'},
    {id:'konus',tip:'konus',yer:'Çeşmeli meydan',kim:'Görevli',yaz:'Görevliyle konuş',soz:['Hah, tam zamanında geldin.','Köpüklü’de bir koli bekliyor, Piazza’ya gidecek.','Aldıktan sonra iki dakikan var.']},
    {id:'koli',tip:'tasi',esya:'Koli',sure:120,al:{yer:'Köpüklü',yaz:'Koliyi al'},ver:{yer:'Piazza',kim:'Teslim alan',yaz:'Koliyi teslim et',soz:['Bana ver, ben hallederim.']}}]},
  {id:'denemeYaris',ad:'Deneme yarışı',tur:'gunluk',dene:1,tekrar:1,tanit:'Yarış adımı: ilk üçe gir.',odul:{para:100},adim:[
    {id:'yaris',tip:'yaris',yer:'Göbek',rota:'Kampüs çevresi',sira:3,yaz:'Göbekte yarışa başla, ilk üçe gir'}]},

  // --- günün görevleri: her gün her gruptan biri gelir (gunluk.js). Sıra değişirse o günün görevi de değişir, yenisini gruba sondan ekle. Ödülü denge.js GUNLUK
  ...[['kahve','Kasada sen varsın','Starbucks’ta bir kişi eksik, vardiyayı sen al.','Starbucks','Barista vardiyasını geç'],
    ['tepsi','Dökmeden','Dört kap, bir tepsi, dolu bir yemekhane.','Yemekhane','Tepsiyi masaya götür'],
    ['penalti','On bir adım','Halı sahada kaleci bekliyor.','Halı saha','Penaltılardan geç'],
    ['balik','Sabırla','Göl balkonunda olta hazır.','Göl balkonu','Balık tutmadan geç'],
    ['dans','Ritmi yakala','Gösteri Merkezi’nde ekip bir kişi eksik.','Gösteri Merkezi','Dans kapışmasından geç'],
    ['kayit','Kontenjan iki','SuCourse açılıyor, bekleyen dört yüz kişi.','Bilgi Merkezi','Ders kaydından geç'],
    ['yer','Tek boş masa','Bilgi Merkezi dolu, bir yer kap.','Bilgi Merkezi','Yer kapmadan geç'],
    ['basket','Son periyot','Büyük salonda bir maçlık yer var.','Spor Merkezi','Basketbol maçından geç'],
    ['proje','On iki saat kaldı','Grup projesinin teslimi bugün.','Küçükev','Grup projesinden geç'],
    ['gym','Bir set daha','Gym’de sehpa boş.','Spor Merkezi','Gym’den geç'],
    ['sinav','Arka sıra','FENS’te sınav var, kalemini al.','FENS','Final sınavından geç'],
    ['tavla','Çaylar geldi','FASSHANE’de karşı sandalye dolu.','FASSHANE','Tavladan geç']
  ].map(([oyun,ad,tanit,yer,yaz])=>({id:'g_'+oyun,ad,tur:'gunluk',grup:'oyun',tanit,adim:[{id:'oyun',tip:'oyun',oyun,yer,yaz}]})),
  ...[['kitap','Geciken kitap','FENS’te unutulan kitabı Bilgi Merkezi’ne yetiştir.','Kitap',150,'FENS','Kitabı al','Bilgi Merkezi','Görevli','Kitabı iade et','Son günüydü. Cezadan kurtardın.'],
    ['top','Top yok','Halı sahadakiler Spor Merkezi’nden top istiyor.','Top',120,'Spor Merkezi','Topu al','Halı saha','Kaptan','Topu kaptana ver','Sonunda. Kaleci bile ısındı.'],
    ['kahve','Soğutma','Coffy’den alınan kahve Çeşmeli meydan’da bekleniyor.','Kahve',200,'Coffy','Kahveyi al','Çeşmeli meydan','Asistan','Kahveyi asistana ver','Hâlâ sıcak. Çok teşekkür ederim.'],
    ['tripod','Çekim var','Fotoğraf kulübünün tripodu Öğrenci Birliği’nde kalmış.','Tripod',190,'Öğrenci Birliği','Tripodu al','Amfi Tiyatro','Fotoğrafçı','Tripodu fotoğrafçıya ver','Işık kaçmadan geldin.'],
    ['anahtar','Kayıp anahtar','Yurtta düşen anahtar güvenliğe gidecek.','Anahtar',260,'Çeşmeli meydan','Anahtarı al','Güvenlik Merkezi','Güvenlik görevlisi','Anahtarı teslim et','Sahibi sabahtan beri arıyor.']
  ].map(([k,ad,tanit,esya,sure,al,alYaz,ver,kim,verYaz,soz])=>({id:'g_is_'+k,ad,tur:'gunluk',grup:'is',tanit,adim:[{id:'gotur',tip:'tasi',esya,sure,al:{yer:al,yaz:`${alYaz}, ${al}`},ver:{yer:ver,kim,yaz:verYaz,soz:[soz]}}]})),
  {id:'g_is_kurye',ad:'Siparişler birikti',tur:'gunluk',grup:'is',tanit:'Köpüklü’de paketler bekliyor. Bir tur kuryelik yap.',adim:[{id:'oyun',tip:'oyun',oyun:'kurye',yer:'Köpüklü',yaz:'Kuryelikte üç paketin ikisini yetiştir'}]},
  {id:'g_is_afis',ad:'Üç afiş',tur:'gunluk',grup:'is',tanit:'Konser afişlerini üç yere as.',adim:[
    {id:'yemek',tip:'git',nasil:'yaya',yer:'Yemekhane',yaz:'İlk afiş Yemekhane’ye'},{id:'fman',tip:'git',nasil:'yaya',yer:'FMAN',yaz:'İkinci afiş FMAN’a'},{id:'gosteri',tip:'git',nasil:'yaya',yer:'Gösteri Merkezi',yaz:'Son afiş Gösteri Merkezi’ne'}]},
  ...[['cevre','Bir tur daha','Kampüs çevresi',2,'Göbek'],['gol','Suyun kıyısı','Göl turu',2,'Göbek'],['buyuk','Uzun yol','Büyük kampüs',3,'Göbek'],['opet','Depo dolu','Opet kaçamağı',3,'Ana kapı'],['orman','Toz kalkacak','Orman rallisi',3,'Göbek']
  ].map(([k,ad,rota,sira,yer])=>({id:'g_yaris_'+k,ad,tur:'gunluk',grup:'yaris',tanit:`${rota}: ilk ${sira===2?'ikiye':'üçe'} gir.`,adim:[{id:'yaris',tip:'yaris',yer,rota,sira,yaz:`${yer==='Göbek'?'Göbekte':'Ana kapıda'} yarışa başla, ilk ${sira===2?'ikiye':'üçe'} gir`}]})),
  {id:'g_yaris_drift',ad:'Lastik kokusu',tur:'gunluk',grup:'yaris',tanit:'Containerlar’da 60 saniyelik drift gösterisi.',adim:[{id:'oyun',tip:'oyun',oyun:'drift',yer:'Containerlar',yaz:'Drift gösterisinden geç'}]}];
