// Görev motorunun oyuna bağlantısı: hedefi haritaya ve ekrana koyar, konuşulan kişiyi durdurur, E tuşunu ve yarışı motora iletir. Kısa işlerin ekranı: is-ekran.js
import './gorev.css';
import {devamYaz} from '../game/devam.js';
import {begin} from '../game/flow.js';
import {oyun} from '../game/minigames.js';
import {gpsStep} from '../game/roam.js';
import {D,M,S,foot,net,opt,saveOpt,snd,ui,w,who} from '../game/state.js';
import {tl} from '../para.js';
import {FL} from '../world/people.js';
import {BAG,HABER,motor,yer} from './calisan.js';
import {IS_OLAY,isAdim} from './is-ekran.js';

const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},yaz=(e,t)=>{if(e.textContent!==t)e.textContent=t};

// --- ekrana haber
const mesaj=(a,b,sn)=>ui.msg(a,b,sn);
/** mini oyunun ya da kısa işin kendi sonucu ekrandayken gelen haber sırada bekler; gorevAdim boşta kalınca gösterir */
const SIRA=[],bekle=(f,sn=3)=>SIRA.push({f,t:oyun.on||D.S_ex?.5:sn});let oyunSonu=false;
/** oyun ya da kısa iş transkripte yazıldı (minigames.js) */
export function gorevOyun(id,puan){oyunSonu=true;try{motor.oyunBitti(id,puan)}finally{oyunSonu=false}}
const OLAY={
  basladi({g,a}){mesaj(g.ad,motor.hedef.yaz,3);snd.cal('gecis')},
  secildi({g}){mesaj(g.ad,motor.hedef.yaz,2.4);snd.cal('sec')},
  adim({once}){if(once.tip==='yaris')return;const f=()=>{if(!motor.hedef)return;mesaj('Tamam',motor.hedef.yaz,2.4);snd.cal('onay')};oyunSonu?bekle(f):f()},
  azPuan({a}){bekle(()=>mesaj('Görev sürüyor',a.puan?`En az ${a.puan} puan gerekiyor`:'Geçer not gerekiyor',3))},
  alindi({a}){mesaj(`${a.esya} sende`,a.ver.yaz,2.4);snd.cal('sec')},
  bitti({g,para,hepsi}){const f=()=>{mesaj(g.ad+' bitti',(para?`${tl(para)} kazandın`:'')+(hepsi?` · Günün üç görevi tamam, ${tl(hepsi)} daha`:''),hepsi?5:4);snd.cal(para?'odul':'kazan')};oyunSonu?bekle(f):S.state==='race'?f():setTimeout(f,3000)},
  olmadi({neden}){mesaj(neden==='isin'?'Işınlanınca olmaz':'Süre doldu',motor.hedef.yaz,3);snd.cal('hata')},
  gecemedi({a}){setTimeout(()=>mesaj('Görev sürüyor',`${a.sira}. sıra ya da üstü gerekiyordu`,3),3000)},
  soz({kim,yazi}){ui.say(kim,yazi);snd.cal('tik')},
  sustu(){ui.say(null)},
  birakildi({g}){mesaj('Görev bırakıldı',g.ad,2);snd.cal('sec')}};
Object.assign(BAG,{olay:(ad,b)=>(b.g?.arka?HABER[b.g.id]:b.is?IS_OLAY:OLAY)?.[ad]?.(b),not:(id,p)=>oyun.note(id,p),kredi:()=>oyun.karne.kredi,mesgul:()=>oyun.on});

// --- hedef: harita çizgisi, bekleyen kişi ve E
export const gorevIz=()=>motor.adim?motor.K.s+' '+motor.adim.id+motor.q.f:'';
let kisi=null,kurulu='',son=gorevIz(),kurME=null,gps=null,baska=false,hy=null;
const E=el('div'),eA=el('small'),eB=el('b'),eC=el('div','bar'),eI=el('i');E.id='grv';E.hidden=true;eC.append(eI);E.append(eA,eB,eC);ui.q('#hud').append(E);
const mesgul=()=>motor.is||oyun.on||D.S_ex||D.MG||S.tune||S.wash;
const isim=()=>motor.adim.tip==='yaris'?'yarışa başla':motor.n>=0?'devam et':motor.adim.tip==='konus'?'konuş':motor.q.f?'teslim et':'al';
/** öncelik (on): aynı yerdeki büfe ya da oyun düğmesi görevin önüne geçmesin */
const ACT=w.spots.acts.add({x:0,y:0,r:2.6,on:1,t:isim,ok:()=>!!hy&&!E.hidden,fn:()=>{if(motor.kullan())yarisaGit()}});
/** haritadaki yol. q: 1 varınca kendiliğinden silinmesin ve devam kaydına yazılmasın demek */
function yolKoy(){baska=false;S.gps=gps=hy?{i:null,n:hy.ad,q:1,R:0,x:hy.x,y:hy.y,p:null,t:0}:null;if(gps)gpsStep(1)}
/** ayni: adım değişmedi, yalnız yeniden kuruluyor; oyuncunun kendi seçtiği hedef kalır */
function kur(ayni){const h=motor.hedef,k=h&&(h.kim||motor.adim.tip==='yaris');hy=h&&(h.yer||h.x!==undefined)?yer(h):null;if(!hy){if(S.gps===gps)S.gps=null}else if(ayni&&S.gps&&!S.gps.q)baska=true;else yolKoy();
  const y=k&&hy;ACT.x=y?hy.x:1e6;ACT.y=y?hy.y:1e6;ACT.h=y?hy.h:undefined;ACT.r=y?h.kim?2.6:hy.r:2.6;ACT.car=motor.adim?.tip==='yaris'?2:0;
  if(h?.kim&&hy){kisi??=w.crowd.avatar({top:0x2b4a7a,bot:0x23262d,flags:FL.SLEEVE,no:FL.SKIRT});Object.assign(kisi,{x:hy.x,hx:hy.x,z:-hy.y,hz:-hy.y,y:hy.h,hide:false,room:w.rooms.at(hy.x,hy.y,hy.h)||undefined});w.crowd.dirty=true}else kisiSakla()}
function kisiSakla(){if(kisi&&!kisi.hide){kisi.hide=true;w.crowd.dirty=true}}
/** kişi yaklaşan oyuncuya döner */
function don(p){const d=Math.hypot(p.x-kisi.x,p.z-kisi.z);if(d>9||d<.3)return;const a=Math.atan2(-(p.z-kisi.z),p.x-kisi.x);if(Math.abs(Math.atan2(Math.sin(a-kisi.a),Math.cos(a-kisi.a)))<.12)return;kisi.a=kisi.ca=a;w.crowd.dirty=true}
/** takip edilen görevin ekrandaki yazısı: {ad: görev ve kaçıncı adım, yaz: yapılacak ve kalan süre}; yoksa null */
export function gorevYazi(){const a=motor.adim,g=motor.gorev,s=motor.sure;return a&&{ad:g.ad+(g.adim.length>1?` · ${g.adim.indexOf(a)+1}/${g.adim.length}`:''),yaz:motor.hedef.yaz+(s?` · ${Math.max(0,Math.ceil(s.t))} sn`:'')}}
/** defterden: takip değişince yol, kişi ve E hemen kurulur. Telefon açıkken oyun durduğu için gorevAdim beklenmez */
export function gorevKoy(){if(mesgul()||!motor.adim&&!gps)return;kurulu=son=gorevIz();kurME=S.me;baska=false;kur();if(!motor.adim)E.hidden=true}
function goster(){const s=motor.sure,q=gorevYazi();yaz(eA,q.ad);yaz(eB,q.yaz);eC.hidden=!s;if(s){eI.style.width=Math.max(0,Math.min(100,s.t/s.top*100))+'%';eI.className=s.t<Math.min(10,s.top*.25)?'az':''}}
/** gezintide her kare. Kuryelik gibi süreli bir iş ya da mini oyun sürerken görev bekler */
export function gorevAdim(dt){isAdim(dt);if(SIRA.length&&!mesgul()&&(SIRA[0].t-=dt)<=0)SIRA.shift().f();const a=motor.adim,bos=a&&!mesgul();if(E.hidden===!!bos){E.hidden=!bos;if(!bos){motor.sus();kisiSakla();if(!a&&gps&&S.gps===gps)S.gps=gps=null}kurulu=''}if(!bos)return;
  const iz=gorevIz();if(iz!==kurulu||S.me!==kurME){const ayni=iz===son;kurulu=son=iz;kurME=S.me;kur(ayni)}
  // oyuncu haritadan başka bir yer seçebilir; oraya varınca görevin yolu geri gelir
  if(S.gps&&S.gps!==gps)baska=true;else if(!S.gps&&baska&&hy)yolKoy();
  const p=who();if(kisi&&!kisi.hide)don(p);motor.step(dt,{x:p.x,y:-p.z,yaya:foot.on&&!S.pas,hiz:p.speed});if(motor.adim)goster()}
/** haritadan ışınlanınca süreli adım baştan başlar */
export function gorevIsin(){if(motor.sure&&!mesgul())motor.olmadi('isin');kurulu=''}

// --- yarış adımı
let eski=null;
export function yarisaGit(r=motor.adim.rota){const i=r?M.routes.findIndex(q=>q.n===r):opt.route;if(net.play||i<0){mesaj('Şimdi olmaz','Birlikte oynarken yarışı kurucu başlatır',2.4);return}devamYaz();eski={mode:opt.mode,route:opt.route};opt.mode='race';opt.route=i;begin()}
/** oyuncu yarışı pos. sırada bitirdi */
export const gorevYaris=pos=>motor.yarisBitti(pos,M.routes[opt.route].n);
/** yeni oyun kurulurken: yarışta görev ekranı görünmez, gezintide gorevAdim yeniden açar */
export function gorevGizle(){E.hidden=true;motor.sus();kisiSakla()}
/** menüye dönünce oyuncunun eski mod ve rota seçimi geri gelir */
export function gorevKapat(){gorevGizle();if(eski){Object.assign(opt,eski);eski=null;saveOpt()}}
addEventListener('pagehide',()=>{if(motor.sure)motor.kaydet()});
