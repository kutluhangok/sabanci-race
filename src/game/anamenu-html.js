// Ana menünün iskeleti: açılışta dört mod, mod seçilince sol panel (seçimler) ve sağ panel (araba).
// data-m: öğe hangi ekranlarda görünür (anamenu.js açar, kapatır). ui.js kurulurken okuduğu için oyunun başka dosyasını import etmez
import {PHONE} from '../device.js';
export const KAYNAK='Harita: © OpenStreetMap katkıcıları (ODbL). Gökyüzünün kaynağı: Poly Haven (CC0). Yükseklik: EU-DEM, OpenTopoData. Ders sesi: Allan Adams, MIT OpenCourseWare 8.04 (CC BY-NC-SA). Bazı apartmanlar ve uzak yapılar temsilîdir.';
/** [ekran, ad, karttaki cümle] */
export const MODLAR=[
 ['yaris','Yarış','Rakiplere ya da kendi süresine karşı.'],
 ['mini','Mini oyunlar','Kampüsün kısa oyunları tek listede.'],
 ['hayat','Kampüs hayatı','Öğrenciliğin kampüste baştan başlıyor.'],
 ['sandbox','Sandbox','Bütün kampüs açık, istediğin gibi gez.']];
const HFT='<aside id="hft" data-m="yaris"></aside>';
export const menuHtml=(seg,keys)=>`<section id="menu" data-e="ana" hidden>
<div id="ana" data-m="ana"><header><div><h1>SABANCI RACE</h1><p class="sub">Tuzla kampüsü ve çevresi, gerçek ölçülerle.</p></div></header>
 <div id="oner" class="panel" hidden></div>
 <div id="mK">${MODLAR.map(([k,n,t])=>`<button class="kart" data-git="${k}"><i class="g-${k}"></i><b>${n}</b><span>${t}</span></button>`).join('')}</div>
 <button id="krE">Karakteri düzenle</button>
 <nav id="kose"><button data-git="oda" id="odA">Arkadaşlarınla oyna</button><button data-a="ayarlar" id="ayA">Ayarlar</button>${PHONE?'<div id="tel1"></div>':''}</nav></div>
<div class="panel" id="mL"><div class="mb"><button id="mG">Geri</button><h2 id="mT"></h2></div>
 <div data-m="hayat"><p class="hint" id="hyH"></p><div id="dvm" hidden></div></div>
 <div id="mO" data-m="mini"></div>
 <div data-m="yaris">${seg('mode',[['race','Rakiplerle'],['time','Süreli tur']])}</div>
 <div data-m="yaris sandbox oda"><p class="hint" id="modeH"></p></div>
 <div data-m="oda"><label>Ne oynuyorsun?</label>${seg('odaKayit',[[0,'Sandbox'],[1,'Kampüs hayatı']])}<p class="hint" id="okH"></p></div>
 <div id="netW"><label for="nm">Adın</label><input id="nm" maxlength="14" autocomplete="off" spellcheck="false"><label>Oyuncular</label><ul id="pl"></ul><div id="lnk"></div></div>
 <div id="rtW"><label>Rota</label><div class="carsel"><button data-r="-1" aria-label="Önceki rota">‹</button><div><b id="rn"></b><span id="rd"></span></div><button data-r="1" aria-label="Sonraki rota">›</button></div><canvas id="rm" width="696" height="230"></canvas></div>
 <div data-m="sandbox oda"><div id="ygW"><label>Başlangıç yeri</label><div class="carsel"><button data-y="-1" aria-label="Önceki yer">‹</button><div><b id="yn"></b><span id="yd"></span></div><button data-y="1" aria-label="Sonraki yer">›</button></div>${seg('yaya',[[0,'Arabayla'],[1,'Yaya']])}</div>
 <label>Zaman</label>${seg('sky',[['day','Gündüz'],['sunset','Gün batımı'],['night','Gece']])}</div>
 <div id="eleW"><label>Kural</label>${seg('eleme',[[0,'Klasik'],[1,'Eleme']])}</div>
 <div id="lapW"><label>Tur sayısı</label>${seg('laps',[[1,'1'],[3,'3'],[5,'5'],[10,'10']])}</div>
 <div id="diffW"><label>Rakipler</label>${seg('diff',[[0,'Kolay'],[1,'Orta'],[2,'Zor']])}</div>
 <button class="go" id="go">Yarışa başla</button></div>
<div id="mR" data-m="yaris sandbox oda">${PHONE?'':HFT}<div class="panel">${PHONE?HFT:''}<label>Araç</label><div class="carsel"><button data-c="-1" aria-label="Önceki araç">‹</button><div><b id="cn"></b><span id="cd"></span></div><button data-c="1" aria-label="Sonraki araç">›</button></div>
 <div class="stats" id="st"></div>
 <div class="plr"><div class="plate mini"><i>TR</i><b id="pt"></b></div><button id="ptE">Plakayı değiştir</button></div>
 <button class="genis" data-m="yaris" data-a="siralama">Sıralama</button><button class="genis" data-m="oda" data-a="karakter">Karakteri düzenle</button></div>
 ${PHONE?'':`<div class="keys">${keys}</div>`}</div>
<p class="credit">${PHONE?'Harita: © OpenStreetMap katkıcıları (ODbL)':KAYNAK}</p></section>`;
