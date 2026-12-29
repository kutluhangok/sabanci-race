// Kısa işler: haritada süreyle yapılan, bitince transkripte not yazılan koşular. Yalnız veri; yürüten: is.js. Anlatımı: docs/gorevler.md
// Durak işi: havuz'dan kac satır seçilir, hedef(satır) gidilecek yeri ve ekrandaki yazıyı verir.
//   sure: yol / hiz + ek saniye (yol: 1 ise yollardan ölçülür); para: [en az, en çok] ₺, hızlı gelen çok alır; yavas: bu hızın üstünde teslim edilmez
// Yazılar: [başlık, alt yazı, dokunmatikteki alt yazı]
import {IS} from '../denge.js';
export const ISLER=[
  {id:'yetis',ad:'Derse yetişme',tur:'durak',kac:3,sure:{hiz:4.1,ek:11},
    havuz:[[['fens','PHYS 113','FENS'],['fman','ACC 201','FMAN'],['ic','Grup çalışması','Bilgi Merkezi'],['sgm','Oryantasyon semineri','Gösteri Merkezi'],['sport','Spor dersi','Spor Merkezi'],['dine','Kulüp toplantısı','Yemekhane']]],
    hedef:([oda,ders,ad])=>({oda,ad,yaz:`${ders}, ${ad}`}),
    basla:['Alarm çalmamış!','Üç derse yetiş. T: arabanı getir','Üç derse yetiş. Araban da bir dokunuş uzakta'],surdu:['Ders beklemez','derse'],
    vardi:['Yoklamaya yetiştin',['Hoca daha yeni başladı.','En arkada bir yer var.','Kimse fark etmedi.']],gecti:['Kapı kapandı','Yoklama alındı, sıradakine koş'],birim:'yoklama',ses:'vardin'},
  {id:'kurye',ad:'Kuryelik',tur:'durak',kac:3,sure:{hiz:10.5,ek:17,yol:1},yavas:4.5,para:IS.kurye,
    havuz:[['Öğrenci Birliği','Bilgi Merkezi','FENS','FMAN','Spor Merkezi','Göl','Halı saha','Kule','SUNUM','Medline','Hangar','SUCool','Göbek','Çeşmeli meydan','FASS'],
      [['Türk kahvesi','Köpüğü inmesin.'],['Tost','Kaşarı bol olsun demişti.'],['Sütlaç','Sallama, dağılır.'],['Limonata','Nane koymayı unutmadılar.'],['Dört çay','Biri şekersiz, hangisi belli değil.'],['Islak kek','Çatal da istedi.'],['Ayran ve gözleme','Kampüsün en ciddi siparişi.']]],
    hedef:([yer,yuk])=>({yer,yaz:`${yuk}, ${yer}`}),
    basla:['Üç paket hazır','Sırayla teslim et, hızlıya bahşiş var'],surdu:['Paketler sende','teslimata'],
    vardi:['Teslim edildi'],gecti:['Sipariş soğudu','Müşteri iptal etti'],birim:'teslimat',ses:'para'},
  {id:'drift',ad:'Drift',tur:'drift',sure:60,tam:12000,basla:['Drift','60 saniye, bütün kampüs senin']},
  // hak: kaç kez gagalanınca biter; hiz: kazların ilk ve son hızı (oyuncu koşarken 5,6 m/sn); ara: yarım kalınca ve bitince kaç sn sonra yeniden kızarlar
  {id:'kaz',ad:'Kaz kaçışı',tur:'kaz',sure:30,hak:3,hiz:[3.8,6.5],ara:[60,90],basla:['Kazı kızdırdın!','Shift ile koş, dönerek kaç. 30 saniye dayan','Koş, dönerek kaç. 30 saniye dayan'],
    gaga:['Pantolon gitti.','Tıslaması daha beterdi.','Göl kıyısı artık onların.']}];
