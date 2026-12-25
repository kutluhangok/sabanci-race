// Telefondaki mesajlar: Mete yarışa çağırır, Onat iş ve ipucu yollar, Alper fotoğraf ister. Kayıt: store 'mesaj'.
// Yeni teklif türü: gelen() içinde yaz, kabul() içinde karşıla.
import {PHONE} from '../device.js';
import {islem} from '../para.js';
import {PLACES} from '../world/landmarks.js';
import {arabada} from './bakis.js';
import {begin} from './flow.js';
import {gorev,isle} from './minigames.js';
import {cepAc} from './phone.js';
import {gpsTo} from './roam.js';
import {S,D,M,foot,net,opt,saveOpt,seen,snd,store,ui} from './state.js';

export const KISI={mete:['Mete','#d9480f'],onat:['Onat','#2f9e5b'],alper:['Alper','#1c6fd0']};
const sec=L=>L[Math.floor(Math.random()*L.length)],YARIS=200,FOTO=80;
const FYER=['Göl','Kule','Bilgi Merkezi','Sabancı Odeon','Gösteri Merkezi','Göbek','Çeşmeli meydan','Helikopter pisti','Ana kapı'];
/** kişi başına {L: [[benMi, yazı]], y: okunmamış, t: açık teklif} */
const kayit=(()=>{const o=store.get('mesaj',null),r={};for(const k in KISI){const q=o?.[k],t=q?.t;r[k]={L:Array.isArray(q?.L)?q.L.filter(m=>Array.isArray(m)&&typeof m[1]==='string').slice(-30):[],y:+q?.y||0,t:t&&typeof t==='object'&&(t.tip!=='yaris'||M.routes[t.r])?t:null}}return r})();
const sakla=()=>store.set('mesaj',kayit);
export const kisi=k=>kayit[k],okunmamis=()=>Object.values(kayit).reduce((a,q)=>a+q.y,0);
export const okundu=k=>{if(kayit[k].y){kayit[k].y=0;sakla();rozet()}};
const ekle=(k,yazi,ben=0)=>{const q=kayit[k];q.L.push([ben,yazi]);if(q.L.length>30)q.L.shift();sakla()};
let bil=null,bt=0;
const rozet=()=>document.getElementById('tX')?.classList.toggle('yeni',okunmamis()>0);
function gelsin(k,yazi){kayit[k].y++;ekle(k,yazi);rozet();if(S.state==='menu')return;snd.beep(880,.06);setTimeout(()=>snd.beep(1320,.09),110);if(S.map===3)return;
  if(!bil){bil=document.createElement('button');bil.id='bil';bil.append(document.createElement('b'),document.createElement('span'),document.createElement('small'));bil.onclick=()=>{bil.className='';cepAc('Mesajlar')};document.body.append(bil)}
  bil.children[0].textContent=KISI[k][0];bil.children[1].textContent=yazi;bil.children[2].textContent=PHONE?'Açmak için dokun':arabada()?'Araç ekranında: Mesajlar':'X: telefon';bil.className='on';clearTimeout(bt);bt=setTimeout(()=>bil.className='',6500)}
export function bildirimKapat(){if(bil)bil.className=''}

function gelen(k){const q=kayit[k],yeni=PLACES.filter(p=>!p[4]&&!seen.has(p[0])&&Math.hypot(p[1],p[2])<700),ipucu=yeni.length&&Math.random()<.4;
  if(k==='mete'){const r=Math.floor(Math.random()*M.routes.length),n=M.routes[r].n;q.t={tip:'yaris',r};gelsin(k,sec([`${n} boş. Kapışalım mı? Birinci olana ${YARIS} ₺.`,`Arabayı yeni yıkattım, tozumu yutarsın. ${n}, ${YARIS} ₺’sine var mısın?`,`Onat’la Alper de geliyor. ${n}, birinciye ${YARIS} ₺. Gel.`]))}
  else if(ipucu){const y=sec(yeni)[0];q.t={tip:'yol',y};gelsin(k,sec([`${y} tarafına hiç uğradın mı? Bir bak derim.`,`Haritanda ${y} eksikmiş. Yolu atayım mı?`,`Az önce ${y} önünden geçtim, seni göremedim.`]))}
  else if(k==='onat'){q.t={tip:'kurye'};gelsin(k,sec(['Köpüklü’de üç paket birikti, yetişemiyorum. Sen alır mısın?','Kurye arıyorlar, parası fena değil. İlgilenir misin?','Bugün üç teslimat var, bende sınav var. Devralsana.']))}
  else{const y=sec(FYER),self=Math.random()<.4;q.t={tip:'foto',y,self};gelsin(k,self?sec([`${y} önünde bir özçekim atsana, ${FOTO} ₺ benden.`,`Kulüp sayfasına ${y} özçekimi lazım. ${FOTO} ₺ veriyoruz.`]):sec([`Dergiye ${y} fotoğrafı lazım. Çekene ${FOTO} ₺.`,`${y} için güzel bir kare arıyorum, ${FOTO} ₺. Yakındaysan çeker misin?`]))}
  sakla()}
let sure=25,son=null;
/** gezintide akar; iş, sınav ya da mini oyun sürerken susar */
export function mesajStep(dt){if(net.play||gorev.on||D.S_ex||D.MG||S.tune||S.wash)return;if((sure-=dt)>0)return;sure=100+Math.random()*80;const L=Object.keys(KISI).filter(k=>!kayit[k].t&&k!==son);if(L.length)gelen(son=sec(L))}

export const EVET={yaris:'Geliyorum',kurye:'Ben alırım',foto:'Çekerim',yol:'Yolu at'};
/** null: olur; yazı: neden olmaz */
export const engel=t=>gorev.on?'Önce elindeki işi bitir.':net.play&&(t.tip==='yaris')?'Birlikte oynarken yarışı kurucu başlatır.':null;
export function kabul(k){const q=kayit[k],t=q.t;if(!t||t.aktif||engel(t))return;ekle(k,EVET[t.tip],1);
  if(t.tip==='foto'){t.aktif=1;ekle(k,t.self?'Süper. Telefondan Kamera’yı aç, ön kameraya geç.':'Süper. Yakınına gidip Kamera’yla çek, gerisi bende.');gpsTo(PLACES.findIndex(p=>p[0]===t.y));return}
  q.t=null;sakla();cepAc(false);if(t.tip==='kurye')isle('kurye');else if(t.tip==='yol')gpsTo(PLACES.findIndex(p=>p[0]===t.y));
  else{D.davet={k,eski:{mode:opt.mode,route:opt.route}};opt.mode='race';opt.route=t.r;begin()}}
export function reddet(k){const q=kayit[k],a=q.t?.aktif;if(!q.t)return;q.t=null;ekle(k,a?'Bu işi yapamayacağım':'Bugün olmaz',1);ekle(k,sec(k==='mete'?['Korktun tabii.','Tamam, garajda pas tutsun araban.']:['Sorun değil, başkasına sorarım.','Tamam, haber ederim yine.']))}
/** kamera her çekimde sorar; iş tamamsa ekrana yazılacak yazıyı döndürür */
export function fotoIsi(self){for(const k in kayit){const t=kayit[k].t;if(t?.tip!=='foto'||!t.aktif)continue;const p=PLACES.find(q=>q[0]===t.y);if(!p)continue;const dx=p[1]-foot.x,dz=-p[2]-foot.z,d=Math.hypot(dx,dz),c=(dx*Math.cos(foot.yaw)+dz*Math.sin(foot.yaw))/(d||1);
    if(d>p[3]+(self?10:45))continue;if(!!t.self!==self)return t.self?'Alper özçekim istiyordu: kamerayı çevir':`Alper özçekim değil, ${t.y} fotoğrafı istiyordu`;if(!self&&d>p[3]*.6&&c<.8)return`${t.y} karede yok, ona dön`;
    kayit[k].t=null;islem(store,'Fotoğraf işi',FOTO);if(S.gps?.n===t.y)gpsTo(null);gelsin(k,sec([`Çok iyi olmuş! ${FOTO} ₺ hesabında.`,`Tam istediğim kare. ${FOTO} ₺ yolladım.`]));return`Alper’e gönderildi, +${FOTO} ₺`}return null}
/** davetle gelinen yarış bitti */
export function davetBitti(pos){const v=D.davet;if(!v||v.bitti)return;v.bitti=1;if(pos===1){islem(store,'Yarış ödülü',YARIS);gelsin(v.k,sec([`Tamam, bu sefer sen aldın. ${YARIS} ₺ hesabında.`,`Şansına. ${YARIS} ₺’yi yolladım, rövanşı isterim.`]));bildirimKapat();setTimeout(()=>ui.msg(`+${YARIS} ₺`,'Mete ödülünü yolladı',2.6),3000)}else gelsin(v.k,sec(['Demiştim. Biraz daha antrenman yap.','Fena değildin ama yetmedi. Yine çağırırım.']))}
/** menüye dönünce oyuncunun eski mod ve rota seçimi geri gelir */
export function davetKapat(){const v=D.davet;if(!v)return;D.davet=null;if(!v.bitti)gelsin(v.k,'Yarışın ortasında nereye? Bunu yazdım bir kenara.');Object.assign(opt,v.eski);saveOpt()}
