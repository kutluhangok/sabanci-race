import {logo} from '../marka.js';
// Ana menünün iskeleti: açılışta dört mod, mod seçilince sol panel (seçimler) ve sağ panel (araba).
// data-m: öğe hangi ekranlarda görünür (anamenu.js açar, kapatır). ui.js kurulurken okuduğu için oyunun başka dosyasını import etmez
import {PHONE} from '../device.js';
import {HAYAT} from '../kilit.js';
import {DESTEK} from '../destek.js';
export const KAYNAK='Harita: © OpenStreetMap katkıcıları (ODbL). Gökyüzünün kaynağı: Poly Haven (CC0). Yükseklik: EU-DEM, OpenTopoData. Ders sesi: Allan Adams, MIT OpenCourseWare 8.04 (CC BY-NC-SA). Bazı apartmanlar ve uzak yapılar temsilîdir.';
/** "Fikrin var mı?" düğmesinin açtığı form: ana ekranın köşesinde ve Ayarlar'ın sonunda */
export const FORM='https://docs.google.com/forms/d/e/1FAIpQLSeCvlsU8sr3GR3wg--Iyty9nLG3bzbJQwf56eiErw4Bn7Ow-w/viewform';
export const INSTAGRAM='https://www.instagram.com/sureal_game/';
/** [ekran, ad, karttaki cümle]. Sıra karttaki sıradır: ilk açan kampüsü gezmek ister, o yüzden Serbest başta. Kayıtta ve kodda kimliği 'sandbox' kalır */
export const MODLAR=[
 ['sandbox','Serbest','Kampüsü gez, nerede ne var keşfet.'],
 ['mini','Mini oyunlar','Kampüste oyunları bul, yerinde oyna.'],
 ['yaris','Yarış','Rakiplere ya da kendi süresine karşı.'],
 ['hayat','Kampüs hayatı','Öğrenciliğin kampüste baştan başlıyor.']];
export const menuHtml=(seg,keys)=>`<section id="menu" data-e="ana" hidden>
<div id="ana" data-m="ana"><header><div><h1 class="logo">${logo('mk-menu')}</h1><p class="sub">Tuzla kampüsü ve çevresi, gerçek ölçülerle.</p></div></header>
 <div id="oner" class="panel" hidden></div>
 <div id="mK">${MODLAR.map(([k,n,t])=>`<button class="kart" data-git="${k}"${k==='hayat'&&!HAYAT?' disabled':''}><i class="g-${k}"></i><b>${n}</b><span>${k==='hayat'&&!HAYAT?'Yakında':t}</span></button>`).join('')}</div>
 <button id="krE">Karakteri düzenle</button>
 ${DESTEK?`<a id="dsT" href="${DESTEK}" target="_blank" rel="noopener">Destek ol</a>`:''}
 <a id="inS" href="${INSTAGRAM}" target="_blank" rel="noopener" title="@sureal_game">${PHONE?'Instagram':'Instagram’dan takip et'}</a>
 <nav id="kose"><a href="${FORM}" target="_blank" rel="noopener">Fikrin var mı?</a><button data-git="oda" id="odA">Arkadaşlarınla oyna</button><button data-a="ayarlar" id="ayA">Ayarlar</button>${PHONE?'<div id="tel1"></div>':''}</nav></div>
<div id="kat" data-m="yaris"><div class="mb"><button data-geri>Geri</button><h2>Yarış</h2><button data-a="siralama">Sıralama</button></div><p id="ktG"></p><aside id="hft"></aside><aside id="lig"></aside><div id="ktL"></div></div>
<div class="panel" id="mL"><div class="mb"><button id="mG" data-geri>Geri</button><h2 id="mT"></h2></div>
 <div data-m="hayat"><p class="hint" id="hyH"></p><div id="dvm" hidden></div></div>
 <div id="mO" data-m="mini"></div>
 <div data-m="hazirlik">${seg('mode',[['race','Rakiplerle'],['time','Süreli tur']])}</div>
 <div data-m="hazirlik sandbox oda"><p class="hint" id="modeH"></p></div>
 <div data-m="oda"><label>Ne oynuyorsun?</label>${HAYAT?seg('odaKayit',[[0,'Serbest'],[1,'Kampüs hayatı']]):seg('odaKayit',[[0,'Serbest'],[1,'Kampüs hayatı: yakında']]).replace('data-v="1"','data-v="1" disabled')}<p class="hint" id="okH"></p></div>
 <div id="netW"><label for="nm">Adın</label><input id="nm" maxlength="14" autocomplete="off" spellcheck="false"><label>Oyuncular</label><ul id="pl"></ul><div id="lnk"></div></div>
 <div id="rtW"><canvas id="rm" width="696" height="230"></canvas><p class="hint" id="rd"></p></div>
 <div data-m="sandbox oda"><div id="ygW"><label>Başlangıç yeri</label><div class="carsel"><button data-y="-1" aria-label="Önceki yer">‹</button><div><b id="yn"></b><span id="yd"></span></div><button data-y="1" aria-label="Sonraki yer">›</button></div>${seg('yaya',[[0,'Arabayla'],[1,'Yaya']])}</div></div>
 <div id="eleW"><label>Kural</label>${seg('eleme',[[0,'Klasik'],[1,'Eleme']])}</div>
 <div id="lapW"><label>Tur sayısı</label>${seg('laps',[[1,'1'],[3,'3'],[5,'5'],[10,'10']])}</div>
 <div id="diffW"><label>Rakipler</label>${seg('diff',[[0,'Kolay'],[1,'Orta'],[2,'Zor']])}</div>
 <div data-m="hazirlik sandbox oda"><label>Zaman</label>${seg('sky',[['day','Gündüz'],['sunset','Gün batımı'],['night','Gece']])}</div>
 <div data-m="sandbox"><label>Hava</label>${seg('hava',[[0,'Açık'],[1,'Yağmur'],[2,'Ara sıra']])}</div>
 <button class="go" id="go">Yarışa başla</button></div>
<div id="mR" data-m="hazirlik hayat sandbox oda"><div class="panel"><label>Araç</label><div class="carsel"><button data-c="-1" aria-label="Önceki araç">‹</button><div><b id="cn"></b><span id="cd"></span></div><button data-c="1" aria-label="Sonraki araç">›</button></div>
 <div class="stats" id="st"></div><div id="gal" hidden></div>
 <div class="plr"><div class="plate mini"><i>TR</i><b id="pt"></b></div><button id="ptE">Plakayı değiştir</button></div>
 <button class="genis" data-m="oda" data-a="karakter">Karakteri düzenle</button></div>
 ${PHONE?'':`<div class="keys">${keys}</div>`}</div>
<p class="credit">${PHONE?'Harita: © OpenStreetMap katkıcıları (ODbL)':KAYNAK}</p></section>`;
