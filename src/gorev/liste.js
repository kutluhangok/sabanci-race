// Oyundaki görevler. Yalnız veri: motor (motor.js) hiçbir görevi adıyla tanımaz. Yazım hatasını npm test söyler. Anlatımı: docs/gorevler.md
// Görev: {id, ad, tur?: 'ana' | 'yan' | 'gunluk', tanit, adim: [...], kosul?: {bitti, yer, para, kredi}, odul?: {para}, tekrar?: 1, dene?: 1 (yalnız ?dev ile başlatılır), arka?: 1, gecici?: 1}
// Adım kimlikleri kayda yazılır: yayınlanmış bir adımın id'si değişirse o adımdaki oyuncu görevin başına döner
export const LISTE=[
  // telefondaki mesajlarla gelen işler (src/game/mesaj.js): yeri ya da rotası başlarken verilir, ad hesap hareketlerinde görünür
  {id:'davet',ad:'Yarış ödülü',arka:1,gecici:1,tekrar:1,odul:{para:200},adim:[{id:'yaris',tip:'yaris',sira:1,yaz:'Yarışı birinci bitir'}]},
  {id:'foto',ad:'Fotoğraf işi',arka:1,tekrar:1,odul:{para:80},adim:[{id:'cek',tip:'foto',yaz:'İstenen yerin fotoğrafını çek'}]},
  {id:'deneme',ad:'Deneme görevi',dene:1,tekrar:1,tanit:'Git, konuş ve süreli taşı: üç adım.',odul:{para:60},adim:[
    {id:'git',tip:'git',yer:'Çeşmeli meydan',yaz:'Çeşmeli meydana git'},
    {id:'konus',tip:'konus',yer:'Çeşmeli meydan',kim:'Görevli',yaz:'Görevliyle konuş',soz:['Hah, tam zamanında geldin.','Köpüklü’de bir koli bekliyor, Piazza’ya gidecek.','Aldıktan sonra iki dakikan var.']},
    {id:'koli',tip:'tasi',esya:'Koli',sure:120,al:{yer:'Köpüklü',yaz:'Koliyi al'},ver:{yer:'Piazza',kim:'Teslim alan',yaz:'Koliyi teslim et',soz:['Bana ver, ben hallederim.']}}]},
  {id:'denemeYaris',ad:'Deneme yarışı',tur:'gunluk',dene:1,tekrar:1,tanit:'Yarış adımı: ilk üçe gir.',odul:{para:100},adim:[
    {id:'yaris',tip:'yaris',yer:'Göbek',rota:'Kampüs çevresi',sira:3,yaz:'Göbekte yarışa başla, ilk üçe gir'}]}];
