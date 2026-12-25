import {PHONE} from './device.js';import {ico} from './touch.js';
// Tuşlar ve ne işe yaradıkları: duraklatma ekranı, harita ve menü aynı listeyi kullanır
export const KEYS=[
  ['Arabada',[['W S','Gaz, fren','Dururken S geri vites'],['A D','Direksiyon',''],['Boşluk','El freni','Duran arabayı yokuşta tutar'],['Q','Radyo','Kanal değiştir, son kanaldan sonra kapanır'],['R','Yola dön','Takılınca en yakın yola koyar'],['V','Kamera','Arkadan, direksiyondan, tampondan'],['C','Arkaya bak','Basılı tut'],['F','Arabadan in','Durunca']]],
  ['Yürürken',[['W A S D','Yürü','Shift ile koş'],['Fare','Etrafa bak',''],['E','Etkileşim','Alışveriş, kullan, çal, kapıyı aç'],['T','Arabayı getir','Araban yanına gelir'],['F','Arabaya bin','Kendi arabana ya da arkadaşının arabasına'],['Boşluk','Zıpla',''],['1 2 3 4','Hareketler','El salla, dans et, zıpla, otur'],['V','Kendi gözünden bak','']]],
  ['Her zaman',[['M','Harita','Hedef koy, ışınlan'],['B','Çanta','Gezintide: ye, iç, eline al, hatıralar'],['E','Yakındaki şeyi kullan','Yıkama, garaj, jetski, ders, kediler'],['N','Sesi aç, kapat',''],['Esc','Duraklat','Menü ve bu liste']]]];
/** telefondaki karşılıkları: simge adı, işlev, açıklama */
export const TOUCH=[
  ['Arabada',[['stick','Direksiyon','Sol başparmağını koy, sağa sola kaydır'],['gas','Gaz',''],['brk','Fren','Dururken basılı tut: geri vites'],['hb','El freni','Duran arabayı yokuşta tutar'],['cam','Kamera','Arkadan, direksiyondan, tampondan'],['back','Arkaya bak','Basılı tut'],['radio','Radyo','Kanal değiştir, son kanaldan sonra kapanır'],['road','Yola dön','Takılınca en yakın yola koyar']]],
  ['Yürürken',[['stick','Yürü','Sonuna kadar itersen koşarsın'],['look','Etrafa bak','Ekranın sağında parmağını kaydır'],['run','Koş','Açık kalır, tekrar dokununca kapanır'],['jump','Zıpla',''],['bag','Çanta','Ye, iç, eline al, hatıralar'],['emo','Hareketler','El salla, dans et, zıpla, otur'],['car','Arabayı getir','Araban yanına gelir'],['cam','Kendi gözünden bak','']]],
  ['Her zaman',[['act','Ortadaki mavi düğme','Al, kullan, çal, kapıyı aç, bin, in'],['map','Harita','Sol üstteki küçük haritaya dokun'],['snd','Sesi aç, kapat',''],['boost','Hızlan','Jetskide'],['pause','Duraklat','Menü ve bu liste']]]];
const kb=k=>PHONE?`<kbd>${ico(k)}</kbd>`:k.split(' ').map(q=>`<kbd>${q}</kbd>`).join('');
export const legend=()=>(PHONE?TOUCH:KEYS).map(([h,L])=>`<div><h3>${h}</h3>${L.map(([k,t,d])=>`<p><span>${kb(k)}</span><b>${t}${d?`<i>${d}</i>`:''}</b></p>`).join('')}</div>`).join('');
export const short=()=>[['W S','gaz, fren'],['A D','direksiyon'],['Boşluk','el freni'],['E','etkileşim'],['F','in, bin'],['T','arabayı getir'],['Q','radyo'],['B','çanta'],['M','harita'],['Esc','bütün tuşlar']].map(([k,t])=>`<span>${kb(k)} ${t}</span>`).join('');
