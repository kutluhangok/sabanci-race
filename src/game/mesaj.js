// Telefondaki mesajlar: Bora yarışa çağırır, Tuna iş ve ipucu yollar, Selin fotoğraf ister. Kayıt: store 'mesaj'.
// Kişilerin kimliği eski adlarıdır (mete: Bora, onat: Tuna, alper: Selin). Kayıtlar ve süren görevler onlarla yazılı, değiştirme.
// İşi yürüten görev motorudur: yarış ve fotoğraf arka plan görevi (src/gorev/liste.js 'davet', 'foto'), kuryelik kısa iş. Buradaki yalnız konuşma.
// Yeni teklif türü: gelen() içinde yaz, kabul() içinde karşıla.
import {PHONE} from '../device.js';
import {HABER,motor} from '../gorev/calisan.js';
import {yarisaGit} from '../gorev/oyunda.js';
import {PLACES} from '../world/landmarks.js';
import {arabada} from './bakis.js';
import {turGec,turKabul,turStep} from './kesif.js';
import {cepAc} from './phone.js';
import {okunmamisPosta} from './posta.js';
import {gpsTo} from './roam.js';
import {S,D,M,foot,net,seen,snd,store,ui} from './state.js';

export const KISI={mete:['Bora','#d9480f'],onat:['Tuna','#2f9e5b'],alper:['Selin','#1c6fd0']};
const sec=L=>L[Math.floor(Math.random()*L.length)],odul=id=>motor.T.get(id).odul.para,YARIS=odul('davet'),FOTO=odul('foto');
const FYER=['Göl','Kule','Bilgi Merkezi','Amfi Tiyatro','Gösteri Merkezi','Göbek','Çeşmeli meydan','Helikopter pisti','Ana kapı'];
/** kişi başına {L: [[benMi, yazı]], y: okunmamış, t: açık teklif} */
const kayit={},yukle=()=>{const o=store.get('mesaj',null),r=kayit;for(const k in KISI){const q=o?.[k],t=q?.t;r[k]={L:Array.isArray(q?.L)?q.L.filter(m=>Array.isArray(m)&&typeof m[1]==='string').slice(-30):[],y:+q?.y||0,t:t&&typeof t==='object'&&(t.tip!=='yaris'||M.routes[t.r])?t:null}}};yukle();
export const sakla=()=>store.set('mesaj',kayit);
export const kisi=k=>kayit[k],okunmamis=()=>Object.values(kayit).reduce((a,q)=>a+q.y,0);
export const okundu=k=>{if(kayit[k].y){kayit[k].y=0;sakla();rozet()}};
const ekle=(k,yazi,ben=0)=>{const q=kayit[k];q.L.push([ben,yazi]);if(q.L.length>30)q.L.shift();sakla()};
let bil=null,bt=0;
const rozet=()=>document.getElementById('tX')?.classList.toggle('yeni',okunmamis()+okunmamisPosta()>0);
export function gelsin(k,yazi){kayit[k].y++;ekle(k,yazi);bildir(KISI[k][0],yazi,'Mesajlar')}
/** sağ üstteki bildirim; uyg: dokununca açılan uygulama */
export function bildir(ad,yazi,uyg){rozet();if(S.state==='menu')return;snd.cal('mesaj');if(S.map===3)return;
  if(!bil){bil=document.createElement('button');bil.id='bil';bil.append(document.createElement('b'),document.createElement('span'),document.createElement('small'));document.body.append(bil)}bil.onclick=()=>{bil.className='';cepAc(uyg)};
  bil.children[0].textContent=ad;bil.children[1].textContent=yazi;bil.children[2].textContent=PHONE?'Açmak için dokun':arabada()?'Araç ekranında: '+uyg:'X: telefon';bil.className='on';clearTimeout(bt);bt=setTimeout(()=>bil.className='',6500)}
export function bildirimKapat(){if(bil)bil.className=''}

function gelen(k){const q=kayit[k],yeni=PLACES.filter(p=>!p[4]&&!seen.has(p[0])&&Math.hypot(p[1],p[2])<700),ipucu=yeni.length&&(store.serbest||Math.random()<.4);
  if(store.serbest&&!ipucu)return; // Sandbox'ta görev ve ücretli iş yok, arkadaşlar yalnız görmediğin yerleri söyler
  if(k==='mete'&&!store.serbest){const r=Math.floor(Math.random()*M.routes.length),n=M.routes[r].n;q.t={tip:'yaris',r};gelsin(k,sec([`${n} boş. Kapışalım mı? Birinci olana ${YARIS} ₺.`,`Arabayı yeni yıkattım, tozumu yutarsın. ${n}, ${YARIS} ₺’sine var mısın?`,`Tuna’yla Selin de geliyor. ${n}, birinciye ${YARIS} ₺. Gel.`]))}
  else if(ipucu){const y=sec(yeni)[0];q.t={tip:'yol',y};gelsin(k,sec([`${y} tarafına hiç uğradın mı? Bir bak derim.`,`Haritanda ${y} eksikmiş. Yolu atayım mı?`,`Az önce ${y} önünden geçtim, seni göremedim.`]))}
  else if(k==='onat'){q.t={tip:'kurye'};gelsin(k,sec(['Köpüklü’de üç paket birikti, yetişemiyorum. Sen alır mısın?','Kurye arıyorlar, parası fena değil. İlgilenir misin?','Bugün üç teslimat var, bende sınav var. Devralsana.']))}
  else{const y=sec(FYER),self=Math.random()<.4;q.t={tip:'foto',y,self};gelsin(k,self?sec([`${y} önünde bir özçekim atsana, ${FOTO} ₺ benden.`,`Kulüp sayfasına ${y} özçekimi lazım. ${FOTO} ₺ veriyoruz.`]):sec([`Dergiye ${y} fotoğrafı lazım. Çekene ${FOTO} ₺.`,`${y} için güzel bir kare arıyorum, ${FOTO} ₺. Yakındaysan çeker misin?`]))}
  sakla()}
let sure=25,son=null,gunB=8;
/** gezintide akar; iş, sınav ya da mini oyun sürerken susar */
export function mesajStep(dt){if(net.play||motor.is||D.S_ex||D.MG||S.tune||S.wash)return;
  // günde bir kez, ilk adımlar rehberi bitmişse
  if((gunB-=dt)<0){gunB=5;if(store.get('rehber',null)?.son&&motor.gunHaber())bildir('Günün görevleri',motor.bugun().L.map(id=>motor.T.get(id).ad).join(', '),'Görevler')}
  if(store.serbest&&turStep(dt))return; // Sandbox'ta önce kampüs turu; bitince yalnız görülmemiş yerler önerilir
  if((sure-=dt)>0)return;sure=100+Math.random()*80;const L=Object.keys(KISI).filter(k=>!kayit[k].t&&k!==son);if(L.length)gelen(son=sec(L))}

export const EVET={yaris:'Geliyorum',kurye:'Ben alırım',foto:'Çekerim',yol:'Yolu at',tur:'Yolu at'};
/** null: olur; yazı: neden olmaz */
export const engel=t=>motor.is?'Önce elindeki işi bitir.':net.play&&(t.tip==='yaris')?'Birlikte oynarken yarışı kurucu başlatır.':null;
export function kabul(k){const q=kayit[k],t=q.t;if(!t||t.aktif||engel(t))return;if(t.tip==='tur'){turKabul(t);return}ekle(k,EVET[t.tip],1);
  if(t.tip==='foto'){t.aktif=1;fotoKoy(k,t);ekle(k,t.self?'Süper. Telefondan Kamera’yı aç, ön kameraya geç.':'Süper. Yakınına gidip Kamera’yla çek, gerisi bende.');gpsTo(PLACES.findIndex(p=>p[0]===t.y));return}
  q.t=null;sakla();cepAc(false);if(t.tip==='kurye')motor.isBasla('kurye');else if(t.tip==='yol')gpsTo(PLACES.findIndex(p=>p[0]===t.y));
  else{const rota=M.routes[t.r].n;motor.basla('davet',{k,rota});yarisaGit(rota)}}
export function reddet(k){const q=kayit[k],a=q.t?.aktif,yr=q.t?.tip==='yaris';if(!q.t)return;if(q.t.tip==='tur')turGec(q.t);q.t=null;if(a)motor.birak('foto');ekle(k,a?'Bu işi yapamayacağım':'Bugün olmaz',1);ekle(k,sec(yr?['Korktun tabii.','Tamam, garajda pas tutsun araban.']:['Sorun değil, başkasına sorarım.','Tamam, haber ederim yine.']))}
/** kamera her çekimde sorar; iş tamamsa ekrana yazılacak yazıyı döndürür */
export function fotoIsi(self){const s=motor.foto({x:foot.x,y:-foot.z,yon:foot.yaw,on:self});if(!s)return null;const{k,yer,on}=s.v,ad=KISI[k][0];
  if(s.neden==='kamera')return on?`${ad} özçekim istiyordu: kamerayı çevir`:`${ad} özçekim değil, ${yer} fotoğrafı istiyordu`;if(s.neden)return`${yer} karede yok, ona dön`;
  kayit[k].t=null;if(S.gps?.n===yer)gpsTo(null);gelsin(k,sec([`Çok iyi olmuş! ${FOTO} ₺ hesabında.`,`Tam istediğim kare. ${FOTO} ₺ yolladım.`]));return`${ad}’e gönderildi, +${FOTO} ₺`}
store.modda(()=>{yukle();mesajKur();rozet()});
function fotoKoy(k,t){motor.basla('foto',{k,yer:t.y,on:t.self?1:0})}
/** açılışta bir kez (main.js; dosyalar yüklenirken değil, görev ekranı hazır olunca): kabul edilmiş fotoğraf işi motorda yoksa (eski kayıt) konur, mesajı kalmamışsa silinir */
export function mesajKur(){const k=Object.keys(kayit).find(k=>kayit[k].t?.tip==='foto'&&kayit[k].t.aktif);if(!k)motor.birak('foto');else if(!motor.K.L.foto)fotoKoy(k,kayit[k].t)}
/** davetle gelinen yarış bitti */
HABER.davet={
  bitti({v}){gelsin(v.k,sec([`Tamam, bu sefer sen aldın. ${YARIS} ₺ hesabında.`,`Şansına. ${YARIS} ₺’yi yolladım, rövanşı isterim.`]));bildirimKapat();setTimeout(()=>ui.msg(`+${YARIS} ₺`,`${KISI[v.k][0]} ödülünü yolladı`,2.6),3000)},
  kaybetti({v}){gelsin(v.k,sec(['Demiştim. Biraz daha antrenman yap.','Fena değildin ama yetmedi. Yine çağırırım.']))}};
/** menüye dönünce yarım kalan davet düşer; mod ve rotayı gorevKapat geri getirir */
export function davetKapat(){const q=motor.K.L.davet;if(!q)return;motor.birak('davet');gelsin(q.v.k,'Yarışın ortasında nereye? Bunu yazdım bir kenara.')}
