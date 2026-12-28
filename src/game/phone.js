// Oyun içi cep telefonu. S.map=3 iken açıktır: oyuncu durur ama dünya akmaya devam eder (süreli işler, müzik).
// Arabada (bilgisayarda) aynı uygulamalar sağ alttaki araç ekranında (#crp) açılır; S.map değişmez, sürüş sürer.
// Yeni uygulama: UYG listesine {ad, renk, d (simge), kur(ic, tik)} ekle; tik(f) yarım saniyede bir çalışır.
import '../css/cep.css';
import {isTus} from '../ayar.js';
import {PHONE} from '../device.js';
import {STATIONS} from '../ses/music.js';
import {yazi} from '../saat.js';
import {saat as oyunSaati} from './zaman.js';
import {DERS,harf} from '../oyun/oyun.js';
import {bakiye,tl} from '../para.js';
import {haritada} from '../nav.js';
import {PLACES} from '../world/landmarks.js';
import {fotoAc,fotoOlur,fotoSil,fotoTemiz,fotolar} from './foto.js';
import {EVET,KISI,bildirimKapat,engel,kabul,kisi,okundu,okunmamis,reddet} from './mesaj.js';
import {oyun} from './minigames.js';
import {motor} from '../gorev/calisan.js';
import {defter} from '../gorev/defter.js';
import {gorevYazi} from '../gorev/oyunda.js';
import {arabada} from './bakis.js';
import {unlock,lock} from './onfoot.js';
import {gpsTo,kanal,mapOpen} from './roam.js';
import {odam,odamKur} from './odam.js';
import {duvarFoto,duvarSil,duvarYap,telefonum} from './telefonum.js';
import {okunmamisPosta,posta,postaKapat} from './posta.js';
import {giris,okunmamisYazi,yazilar,yaziOkundu} from './sohbet.js';
import {nelerVar} from './neler.js';
import {S,D,foot,nav,net,opt,seen,ski,snd,store,ui,who} from './state.js';

let kok=null,ic=null,icC=null,acikU=null,zam=0,tikler=[],canli=[]; // canli: her karede çizilenler (harita)
let crp=null,icA=null,dk=null,aMod=false,zamA=0,panoda=true,kucuk=!!store.get('aracKucuk',false),ekr=null,ipu=null,saA=null,boyu=-1; // araç ekranı; kucuk: yalnız hız ve devir
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},yaz=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const dug=(t,f,c='',kap=false)=>{const b=el('button',c,t);b.disabled=kap;b.onclick=f;return b};
const yol=(p,x,y)=>Math.hypot(x-p.x,y+p.z),mesafe=d=>d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m';
const yerNo=n=>PLACES.findIndex(p=>p[0]===n);
/** hedef koy ve telefonu kapat */
const git=n=>{gpsTo(yerNo(n));cepAc(false)};

/** v: true ana ekran, uygulama adı ya da false */
export function cepAc(v){if(aMod){if(S.map||S.pz||D.paused)return;if(v)boy(false);if(typeof v==='string'){const u=uygun().find(u=>u.ad===v);if(u)ac(u)}else if(v)ev();else pano();return}if(v&&S.map===3&&typeof v==='string'){ac(UYG.find(u=>u.ad===v));return}if(v&&(opt.mode!=='free'||S.state!=='race'||D.MG||D.S_ex||D.paused||S.pz||S.map||S.wash||S.tune||ski.on))return;if(!v&&S.map!==3)return;
  if(v){S.map=3;unlock();foot.cep=foot.on&&!S.pas;foot.vx=foot.vz=0;kur();ic=icC;kok.classList.toggle('araba',arabada());bildirimKapat();if(typeof v==='string')ac(UYG.find(u=>u.ad===v));else ev();kok.hidden=false;snd.cal('acil');zam=setInterval(tik,500);if(!PHONE)ic.querySelector('button')?.focus({preventScroll:true})}
  else{S.map=false;cepKapat();if(foot.on&&!S.pas)lock()}
  if(foot.on)foot.put()}
/** direksiyon kamerasında ekran ön paneli kapatmasın diye küçük açılır; orada büyütülürse oyun kapanana kadar öyle kalır, asıl seçim değişmez */
let icte=false,icKucuk=true;
function icBak(){const v=!!opt.arac&&!S.pas&&!!S.me?.v.ic?.g.visible;if(v===icte)return;icte=v;const k=v?icKucuk:!!store.get('aracKucuk',false);if(k===kucuk)return;kucuk=k;crp.classList.toggle('kucuk',k);tikA()}
/** araç ekranını küçült ya da aç; seçim saklanır */
function boy(v){if(v===kucuk)return;kucuk=v;if(icte)icKucuk=v;else store.set('aracKucuk',v);crp.classList.toggle('kucuk',v);tikA();if(v&&crp.contains(document.activeElement))document.activeElement.blur()}
/** X tuşu ve dokunmatikteki telefon düğmesi. Arabada ekranı yalnız hız ve devire indirir, tekrar basınca kaldığı yerden açar */
export const cepTus=()=>{if(!aMod)cepAc(S.map!==3);else if(!S.map&&!S.pz&&!D.paused)boy(!kucuk)};
/** oyun baştan kurulunca ekranı kaldırır */
export function cepKapat(){aracKapat();clearInterval(zam);foot.cep=false;tikler=[];canli=[];sohbet=resim=null;birak();if(S.foto)fotoTemiz();if(kok)kok.hidden=true}
/** her karede: arabaya binince ekranı açar, inince göstergeleri eski yerine koyar; açık haritayı çizer */
export function arabaEkran(){const v=!PHONE&&arabada()&&(S.state==='race'||S.state==='count')&&!S.tune&&!S.wash&&!D.MG&&!D.S_ex;if(v!==aMod){if(v){kurA();aMod=true;ic=icA;ekr.prepend(ui.q('.br'));pano();zamA=setInterval(tikA,500)}else aracKapat()}
  if(aMod){if(crp.hidden!==!!S.map)crp.hidden=!!S.map;if(boyu!==opt.arac)boyut();icBak()}if(canli.length&&(aMod?!kucuk&&!crp.hidden:S.map===3))for(const f of canli)f()}
function aracKapat(){if(!aMod)return;aMod=false;clearInterval(zamA);tikler=[];canli=[];acikU=sohbet=resim=null;birak();crp.hidden=true;ui.q('#hud').append(ui.q('.br'));icA.replaceChildren()}
function tikA(){yaz(ipu.firstChild,isTus('KeyX'));yaz(ipu.lastChild,kucuk?'Ekranı aç':'Yalnız hız ve devir');if(kucuk)return;yaz(saA,saat());for(const b of dk.querySelectorAll('.rz')){const n=b.u.rozet();b.hidden=!n;yaz(b,String(n))}for(const f of tikler)f()}
/** oyuncunun seçtiği boy (opt.arac: 1 büyük, 2 küçük, 0 henüz sorulmadı), pencereye göre ölçeklenir */
function boyut(){boyu=opt.arac;const z=Math.max(.8,Math.min(1.6,innerWidth/1950,innerHeight/930)),az=boyu===2;crp.classList.toggle('az',az);crp.style.zoom=(az?Math.max(.9,Math.min(1.2,z*.73)):z).toFixed(3)}
/** düğmeler odağı almaz, yoksa el freni ve Enter düğmeye basar */
function kurA(){if(crp)return;if(!opt.arac)kucuk=false;crp=el('div');crp.id='crp';crp.setAttribute('aria-label','Araç ekranı');crp.classList.toggle('kucuk',kucuk);crp.addEventListener('mousedown',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});ipu=dug('',()=>cepTus(),'ipu');ipu.append(el('kbd'),el('span'));ekr=el('div','ek');saA=el('div','sa',saat());dk=el('div','dk');icA=el('div','ic');ekr.append(saA,dk,icA);crp.append(ipu,ekr);ui.q('#hud').after(crp);boyut();tikA();addEventListener('resize',boyut)}
const simge=u=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="${u.d}"/></svg>`;
/** şu an açılabilen uygulamalar: arabada kamera yok, yarışta yalnız müzik ve sohbet */
const uygun=()=>UYG.filter(u=>(!u.oda||net.play)&&(!aMod||u.ad!=='Kamera')&&(opt.mode==='free'||u.yaris));
const EV='M12 3l10 9h-3v8h-5v-5h-4v5H5v-8H2z',HEP='M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z';
/** soldaki sabit düğmeler; hangi sayfanın açık olduğunu gösterir */
function rafAc(){const L=uygun();dk.replaceChildren();const koy=(ad,d,renk,acik,f,u)=>{const b=dug('',f,acik?'on':''),i=el('i');i.style.background=renk;i.innerHTML=simge({d});b.append(i,el('span','',ad));if(acik)b.setAttribute('aria-current','page');if(u?.rozet){const r=el('em','rz');r.u=u;r.hidden=!u.rozet();r.textContent=u.rozet();b.append(r)}dk.append(b)};
  koy('Ana ekran',EV,'#495057',panoda,pano);for(const n of['Harita','Müzik',net.play?'Sohbet':'Mesajlar']){const u=L.find(q=>q.ad===n);if(u)koy(n,u.d,u.renk,acikU===u,()=>ac(u),u)}if(opt.mode==='free')koy('Tümü',HEP,'#495057',!panoda&&!L.some(u=>u===acikU&&['Harita','Müzik','Sohbet','Mesajlar'].includes(u.ad)),()=>ev())}
/** ilk binişte bir kez sorulur, sonra Ayarlar'dan değişir */
function boySor(){ic.className='ic sor';ic.append(el('b','','Araç ekranı ne kadar büyük olsun?'));const r=el('div','row');for(const[v,t]of[[1,'Büyük'],[2,'Küçük']]){const b=dug('',()=>{opt.arac=v;ui.sync();ui.on.change?.('arac');pano()});b.append(el('i','b'+v),el('span','',t));r.append(b)}ic.append(r,el('p','al','Sonra Ayarlar’dan değiştirebilirsin.'))}
const PL='M7 4l13 8-13 8z',DUR='M6 4h4v16H6zM14 4h4v16h-4z',GERI='M5 4h3v16H5zM20 4v16L9 12z',ILERI='M16 4h3v16h-3zM4 4l11 8-11 8z';
/** önceki, çal ya da durdur, sonraki */
function calar(tik){const mk=el('div','mk'),N=STATIONS.length,at=d=>{kanal(D.station<0?d>0?0:N-1:(D.station+d+N)%N);tikA()},P=[];for(const[d,ad,f]of[[GERI,'Önceki kanal',()=>at(-1)],[PL,'Radyoyu aç, kapat',()=>{kanal(D.station<0?store.get('sonKanal',0):(store.set('sonKanal',D.station),-1));tikA()}],[ILERI,'Sonraki kanal',()=>at(1)]]){const b=dug('',f);b.innerHTML=simge({d});b.setAttribute('aria-label',ad);mk.append(b);P.push(b)}let son=null;tik(()=>{const c=D.station>=0;if(c!==son){son=c;P[1].innerHTML=simge({d:c?DUR:PL})}});return mk}
const calan=()=>{const q=D.music,yer=q?.place;return[yer?q.now||'Müzik':D.station<0?'Radyo kapalı':STATIONS[D.station][1],yer?'Buranın müziği':D.station<0?'':q?.cur?.r&&q.now||'Radyo']};
/** araç ekranının ilk sayfası: canlı harita, müzik ve son haber */
function pano(){panoda=true;acikU=sohbet=resim=null;birak();tikler=[];canli=[];ic.className='ic pano';ic.scrollTop=0;ic.replaceChildren();if(!opt.arac){boySor();rafAc();return}
  const kart=(c,f)=>{const k=el(f?'button':'div','kt '+c);if(f)k.onclick=f;ic.append(k);return k},t=f=>{tikler.push(f);f()},free=opt.mode==='free';
  if(free){const y=kart('hrt',()=>cepAc('Harita')),c=el('canvas'),a=el('span','ust'),q=el('small'),b=el('b'),d=el('span');y.setAttribute('aria-label','Haritayı aç');a.append(q,b,d);y.append(c,a);haritaCiz(c);t(()=>{const g=S.gps,v=!motor.is&&(!g||g.q)&&gorevYazi();q.hidden=!v;if(v)yaz(q,v.ad);yaz(b,v?v.yaz:g?g.n:'Nereye?');yaz(d,motor.is?isYazi():g?(v?g.n+', ':'')+mesafe(g.d||0):v?'':'Yer seçmek için dokun')})}
  else{const y=kart('hrt yr'),a=el('small','','Yarış'),b=el('b'),d=el('span');y.append(a,b,d);t(()=>{yaz(b,`Tur ${Math.max(1,(S.me.laps||0)+(S.state==='count'?1:0))}`);yaz(d,S.state==='count'?'Hazır ol':'İyi yarışlar')})}
  const m=kart('mz'),mb=el('b'),mc=el('span');m.append(mb,mc,calar(t));t(()=>{const[x,z]=calan();yaz(mb,x);yaz(mc,z)});
  if(free||net.play){const h=kart('hb',()=>cepAc(net.play?'Sohbet':'Mesajlar')),ha=el('b'),hb=el('span');h.append(ha,hb);t(()=>{const s=net.play?yazilar.at(-1):null,n=okunmamis();yaz(ha,net.play?s?s.ben?'Sen':s.n:'Sohbet':'Mesajlar');yaz(hb,net.play?s?s.m:'Enter ile yaz':n?`${n} yeni mesaj`:'Yeni mesaj yok')})}rafAc()}
// gezintide oyunun saati: ekranda iki ayrı saat görünmesin
const saat=()=>{const o=oyunSaati();return o==null?new Date().toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'}):yazi(o)};
function tik(){if(S.map!==3){cepKapat();return}yaz(kok.querySelector('.sa'),saat());for(const f of tikler)f()}
function kur(){if(kok)return;kok=el('section');kok.id='cep';kok.hidden=true;kok.onclick=e=>{if(e.target===kok)cepAc(false)};const g=el('div','gv'),st=el('div','st');st.append(el('b','sa',saat()),el('span','','SUWiFi'));icC=ic=el('div','ic');
  const alt=el('nav'),h=dug('',()=>acikU?ev(1):cepAc(false),'ev');h.setAttribute('aria-label','Ana ekran');alt.append(h,dug(PHONE?'Kapat':'Kapat (X)',()=>cepAc(false),'kp'));g.append(st,ic,alt);kok.append(g);document.body.append(kok)}
/** ana ekran */
function ev(odak){panoda=false;const son=acikU;acikU=null;sohbet=resim=null;birak();tikler=[];canli=[];const t=new Date(),sa=el('div','bs',saat()),k=el('div','bl'),g=el('div','uy');ic.className='ic ana';
  tikler.push(()=>yaz(sa,saat()),()=>{const v=gorevYazi(),m=motor.is?isYazi():v&&(!S.gps||S.gps.q)?`${v.ad}: ${v.yaz}`:S.gps?`${S.gps.n}: ${mesafe(S.gps.d||0)}`:'';k.hidden=!m;yaz(k,m)});
  uygun().forEach(u=>{const b=el('button'),i=el('i');i.style.background=u.renk;i.innerHTML=simge(u);b.append(i,el('span','',u.ad));b.onclick=()=>ac(u);if(u.rozet){const r=el('em','rz');tikler.push(()=>{const n=u.rozet();r.hidden=!n;yaz(r,String(n))});b.append(r)}g.append(b);u.b=b});
  ic.replaceChildren(sa,el('div','gn',t.toLocaleDateString('tr',{weekday:'long',day:'numeric',month:'long'})),k,g);for(const f of tikler)f();if(aMod)rafAc();else if(odak&&son&&!PHONE)son.b?.focus({preventScroll:true})}
function ac(u,ust=0){const yeni=acikU!==u;acikU=u;if(yeni)postaKapat();panoda=false;if(yeni)yerler=false;if(aMod)rafAc();tikler=[];canli=[];ic.className='ic';birak();const h=el('header'),b=dug('‹',()=>{if(postaKapat())yenile();else if(sohbet||resim){sohbet=resim=null;yenile()}else ev(1)},'gr');b.setAttribute('aria-label','Geri');h.append(b,el('h2','',sohbet?KISI[sohbet][0]:u.ad));ic.replaceChildren(h);u.kur(ic,f=>{tikler.push(f);f()});ic.scrollTop=ust;if(yeni&&!PHONE&&!aMod)b.focus({preventScroll:true})}
const yenile=()=>{if(acikU)ac(acikU,ic.scrollTop)};
const isYazi=()=>`${motor.is.g.ad}: ${Math.max(0,Math.ceil(motor.is.t))} sn`;

// --- uygulamalar
let zoom=1,yerler=false;
/** canlı harita. Yollar biraz geniş bir parçaya bir kez çizilir, her karede yalnız o resim kaydırılır; parça, kenarına yaklaşınca yenilenir.
 *  Arabada gidiş yönü yukarı bakar, telefonda kuzey yukarıdır. */
const gen=new Map;
function haritaCiz(c){const g=c.getContext('2d'),t=document.createElement('canvas'),tg=t.getContext('2d'),PAY=150;let W=0,H=0,o=1,tx=0,ty=0,tk=0,R=0;
  const olc=()=>{const w=c.offsetWidth,h=c.offsetHeight,r=c.getBoundingClientRect().width/(w||1),q=Math.min(2,(devicePixelRatio||1)*(r||1));if(!w||w===W&&h===H&&q===o)return;W=w;H=h;o=q;c.width=Math.round(W*o);c.height=Math.round(H*o);tk=0};
  const ciz=()=>{if(!W)olc();if(!W)return;const p=who(),k=zoom,X=p.x,Y=-p.z,yon=aMod,rot=yon?-p.psi-Math.PI/2:0,cx=W/2,cy=yon?H*.64:H/2,co=Math.cos(rot),si=Math.sin(rot);
    if(k!==tk||Math.max(Math.abs(X-tx),Math.abs(Y-ty))*k>PAY){tk=k;tx=X;ty=Y;R=Math.ceil(Math.hypot(W/2,Math.max(cy,H-cy))+PAY);const n=Math.round(2*R*o);if(t.width!==n)t.width=t.height=n;tg.setTransform(1,0,0,1,0,0);tg.fillStyle='#4a5150';tg.fillRect(0,0,n,n);tg.setTransform(k*o,0,0,-k*o,(R-X*k)*o,(R+Y*k)*o);nav.paint(tg,k)}
    const a=o*co,b=o*si;g.setTransform(a,b,-b,a,cx*o,cy*o);g.drawImage(t,(tx-X)*k-R,(Y-ty)*k-R,2*R,2*R);
    const L=S.gps?.p;if(L){g.beginPath();g.moveTo(0,0);for(let i=1;i<L.length;i++)g.lineTo((L[i][0]-X)*k,(Y-L[i][1])*k);g.lineJoin=g.lineCap='round';g.lineWidth=9;g.strokeStyle='#5b2a86';g.stroke();g.lineWidth=5.5;g.strokeStyle='#d08bff';g.stroke()}
    g.setTransform(o,0,0,o,0,0);g.textBaseline='middle';g.lineJoin='round';g.font='700 14px Arial';const at=(x,y)=>{const u=(x-X)*k,v=(Y-y)*k;return[cx+u*co-v*si,cy+u*si+v*co]},nk=(a,b,r,cl)=>{g.beginPath();g.arc(a,b,r,0,7);g.fillStyle=cl;g.fill();g.lineWidth=2;g.strokeStyle='#0b0d0f';g.stroke()},K=[];
    for(const q of PLACES){if(!haritada(q,seen))continue;const[a,b]=at(q[1],q[2]);if(a<0||b<0||a>W||b>H)continue;nk(a,b,4.5,seen.has(q[0])?'#FFD3A0':'#fff');let w=gen.get(q[0]);if(!w)gen.set(q[0],w=g.measureText(q[0]).width);if(a+w+9>W||K.some(o=>Math.abs(o[1]-b)<17&&a<o[0]+o[2]+12&&o[0]<a+w+12))continue;K.push([a,b,w]);g.lineWidth=3.5;g.strokeStyle='rgba(11,13,15,.9)';g.strokeText(q[0],a+9,b);g.fillStyle='#fff';g.fillText(q[0],a+9,b)}
    if(foot.on){const[a,b]=at(S.me.p.x,-S.me.p.z);nk(a,b,5,'#ff9f2e')}if(S.gps){const[a,b]=at(S.gps.x,S.gps.y);nk(a,b,7,'#d08bff')}
    g.translate(cx,cy);if(!yon)g.rotate(p.psi+Math.PI/2);g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.lineWidth=3.5;g.strokeStyle='#0b0d0f';g.stroke();g.fillStyle='#fff';g.fill()};
  tikler.push(olc);canli.push(ciz)}
function harita(ic,tik){const is=!!motor.is;
  const liste=n=>{const p=who();PLACES.map((q,i)=>[q,i,yol(p,q[1],q[2])]).filter(([q])=>haritada(q,seen)).sort((a,b)=>a[2]-b[2]).slice(0,n).forEach(([q,i,d])=>{const b=dug('',()=>{gpsTo(i);yerler=false;yenile();ic.scrollTop=0},'sr'+(S.gps?.i===i?' on':''),is);b.append(el('span','',q[0]),el('i','',mesafe(d)));ic.append(b)});if(is)ic.append(el('p','al','Görev bitene kadar hedef değişmez.'))};
  if(aMod&&yerler){const h=ic.querySelector('header');h.lastChild.textContent='Nereye?';h.firstChild.onclick=()=>{yerler=false;yenile()};liste(30);return}
  const c=el('canvas'),z=el('div','zm'),kap=el('div','hr');for(const[t,n,k]of[['+','Yakınlaş',1.6],['−','Uzaklaş',1/1.6]]){const b=dug(t,()=>zoom=Math.max(.2,Math.min(3,zoom*k)));b.setAttribute('aria-label',n);z.append(b)}kap.append(c,z);const buyuk=()=>{cepAc(false);mapOpen(true)};
  if(aMod){ic.className='ic tam';const a=el('div','alt'),b=el('b'),d=el('span'),m=el('div');m.append(b,d);a.append(m);if(S.gps&&!is)a.append(dug('Kaldır',()=>{gpsTo(null);yenile()}));if(!is)a.append(dug(S.gps?'Değiştir':'Yer seç',()=>{yerler=true;yenile();ic.scrollTop=0},'go'));const t=dug('Büyük harita',buyuk,'bh');kap.append(t,a);ic.replaceChildren(kap);const o=!!S.gps;tik(()=>{if(!!S.gps!==o){yenile();return}yaz(b,S.gps?S.gps.n:'Hedef yok');yaz(d,S.gps?mesafe(S.gps.d||0):'Bir yer seç, yolu çizeyim')});haritaCiz(c);return}
  const h=el('p','al');tik(()=>yaz(h,S.gps?`Hedef: ${S.gps.n}, ${mesafe(S.gps.d||0)}`:'Bir yer seç, yolu çizeyim.'));const r=el('div','row');r.append(dug('Büyük harita',buyuk));if(S.gps&&!is)r.append(dug('Hedefi kaldır',()=>{gpsTo(null);yenile()}));ic.append(kap,h,r,el('h3','','Yakındaki yerler'));haritaCiz(c);liste(14)}
/** araçta müzik: üstte çalan ve büyük düğmeler, altta kanallar */
function muzikA(ic,tik){ic.className='ic mza';const u=el('div','cln'),m=el('div'),a=el('b'),b=el('span'),g=el('div','kn'),B=STATIONS.map((s,i)=>dug(s[1],()=>{kanal(i);tikA()}));m.append(a,b);u.append(m,calar(tik));g.append(...B);ic.replaceChildren(u,g);tik(()=>{const[x,y]=calan();yaz(a,x);yaz(b,y);B.forEach((q,i)=>{q.classList.toggle('on',D.station===i)})})}
function muzik(ic,tik){if(aMod){muzikA(ic,tik);return}const c=el('div','cl'),a=el('b'),b=el('span');c.append(a,b);ic.append(c);tik(()=>{const m=D.music,y=m?.place;yaz(a,y?m.now||'Müzik':D.station<0?'Kapalı':STATIONS[D.station][1]);yaz(b,y?'Buranın müziği çalıyor':D.station<0?'Bir kanal seç':foot.on&&!S.pas&&!D.kulak?'Arabanda çalıyor':m?.cur?.r&&m.now||'Radyo')});
  const k=dug('',()=>{D.kulak=!D.kulak;store.set('kulak',D.kulak);yenile()},'sr an'+(D.kulak?' on':''));k.setAttribute('role','switch');k.setAttribute('aria-checked',!!D.kulak);k.append(el('span','','Kulaklıkla dinle'),el('i','',D.kulak?'Açık':'Kapalı'));ic.append(k,el('p','al','Açıkken yürürken de duyarsın. Kapalıyken müzik arabadan gelir.'),el('h3','','Kanallar'));
  const sec=i=>{kanal(i);if(i>=0&&foot.on&&!S.pas&&!D.kulak){D.kulak=true;store.set('kulak',true)}yenile()};[...STATIONS.map(s=>s[1]),'Kapat'].forEach((n,j)=>{const i=j<STATIONS.length?j:-1;ic.append(dug(n,()=>sec(i),'sr'+(D.station===i?' on':'')))})}
function banka(ic,tik){const c=el('div','cl'),a=el('b','bk');c.append(el('span','','Bakiyen'),a);ic.append(c,el('h3','','Son hareketler'));tik(()=>yaz(a,tl(bakiye(store))));const L=store.get('hesap',[]);if(!Array.isArray(L)||!L.length)ic.append(el('p','al',store.serbest?'Sandbox’ta para sınırsız, hareketler yazılmaz.':'Henüz hareket yok. Kuryelik para kazandırır, büfeler harcatır.'));else for(const[n,t]of L){const r=el('div','sr');r.append(el('span','',n),el('i',t>0?'art':'',(t>0?'+':'−')+tl(Math.abs(t))));ic.append(r)}}
const gorevler=(ic,tik)=>defter(ic,tik,{yenile,git,mesafe});
function sucourse(ic){const k=oyun.karne,L=k.L,g=k.gpa,c=el('div','cl');c.append(el('span','','GPA'),el('b','bk',g===null?'–':g.toFixed(2).replace('.',',')),el('span','',`${k.kredi} / ${k.top} kredi`));ic.append(c,el('h3','','Derslerin'));
  for(const d of DERS){const q=L[d[0]],bil=q||!d[5]||seen.has(d[5]),r=el(d[5]&&bil?'button':'div','sr');const s=el('span','',bil?d[2]:'?');s.append(el('small','',bil?`${d[1]}, ${d[3]} kredi`:d[4]));r.append(s,el('i',q?q.s>=60?'art':'eks':'',q?harf(q.s)[1]:'–'));if(d[5]&&bil){r.disabled=!!motor.is;r.title='Yol tarifi al';r.onclick=()=>git(d[5])}ic.append(r)}ic.append(el('p','al','Bildiğin bir derse dokun, yolunu tarif edeyim.'))}
let sohbet=null,resim=null,url=[];
const birak=()=>{url.forEach(u=>URL.revokeObjectURL(u));url=[]},adres=b=>{const u=URL.createObjectURL(b);url.push(u);return u};
function mesajlar(ic,tik){if(!sohbet){for(const k in KISI){const q=kisi(k),b=dug('',()=>{sohbet=k;yenile()},'sr ks'),a=el('i','av',KISI[k][0][0]),s=el('span','',KISI[k][0]);a.style.background=KISI[k][1];s.append(el('small','',q.L.at(-1)?.[1]||'Henüz mesaj yok'));b.append(a,s);if(q.y)b.append(el('em','rz',String(q.y)));ic.append(b)}
    const n=okunmamis();tik(()=>{if(okunmamis()!==n)yenile()});return}
  const k=sohbet,q=kisi(k),n=q.L.length,x=q.L.at(-1);okundu(k);if(!n)ic.append(el('p','al','Henüz mesaj yok. Kampüste gezerken yazarlar.'));for(const[b,t]of q.L)ic.append(el('p','bn'+(b?' b':''),t));
  if(q.t){const e=engel(q.t),r=el('div','row');if(!q.t.aktif)r.append(dug(EVET[q.t.tip],()=>{kabul(k);if(S.map===3||aMod)yenile()},'go',!!e));else if(q.t.tip==='foto')r.append(dug('Kamerayı aç',()=>fotoAc(!!q.t.self),'go',!fotoOlur()));r.append(dug(q.t.aktif?'Vazgeç':'Bugün olmaz',()=>{reddet(k);yenile()}));ic.append(r);if(e||q.t.aktif&&!fotoOlur())ic.append(el('p','al',e||'Fotoğraf çekmek için arabadan in.'))}
  setTimeout(()=>{if(sohbet===k)ic.scrollTop=1e6});tik(()=>{if(q.L.length!==n||q.L.at(-1)!==x)yenile()})}
/** odadaki arkadaşlarla sohbet: liste bir kez kurulur, yeni yazılar sona eklenir ki kutudaki yazı silinmesin */
function yazisma(ic,tik){const k=el('div','yk'),L=el('div');ic.append(k);if(!net.play){k.append(el('p','al','Bir odaya girince arkadaşlarınla buradan yazışırsın.'));tik(()=>{if(net.play)yenile()});return}const g=giris('Mesaj yaz'),bos=el('p','al',`Odada: ${net.L.map(p=>p.i===net.slot?'sen':p.n).join(', ')}`);k.append(bos,L,g);let no=0;
  tik(()=>{if(!net.play){yenile();return}yaziOkundu();const alt=!no||ic.scrollHeight-ic.scrollTop-ic.clientHeight<60;let ek=false;for(const y of yazilar)if(y.no>no){const p=el('p','bn'+(y.ben?' b':''));if(!y.ben){const b=el('b','',y.n);b.style.color=y.c;p.append(b)}p.append(y.m);L.append(p);no=y.no;ek=true}while(L.childElementCount>100)L.firstChild.remove();if(ek&&alt)setTimeout(()=>ic.scrollTop=1e6)});yazismaTik=tikler.at(-1);if(!aMod&&!PHONE)setTimeout(()=>g.firstChild.focus({preventScroll:true}))}
let yazismaTik=null;
/** yeni yazı gelince beklemeden göster; Sohbet uygulaması açıksa true */
export const cepYeniYazi=()=>{if((aMod||S.map===3)&&tikler.includes(yazismaTik)){if(aMod&&kucuk){tikA();return false}yazismaTik();return true}if(aMod)tikA();return false};
function kamera(ic){const o=fotoOlur(),c=el('div','cl'),r=el('div','row');c.append(el('b','','Fotoğraf çek'),el('span','',o?'Vizörde sürükleyerek bak, tekerlekle ya da + ile yakınlaş.':'Fotoğraf çekmek için arabadan in.'));r.append(dug('Arka kamera',()=>fotoAc(false),'go',!o),dug('Özçekim',()=>fotoAc(true),'',!o));c.append(r);ic.append(c)}
const tarih=f=>new Date(f.id).toLocaleDateString('tr',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
async function galeri(ic){const kap=el('div');ic.append(kap);const L=await fotolar();if(!kap.isConnected)return;
  if(resim){const i=L.findIndex(f=>f.id===resim),f=L[i];if(!f){resim=null;yenile();return}const m=el('img','fb1'),r=el('div','row'),a=adres(f.blob);m.src=a;m.alt=f.yer;let emin=false;const s=dug('Sil',async()=>{if(!emin){emin=true;s.textContent='Silinsin mi?';setTimeout(()=>{emin=false;s.textContent='Sil'},3000);return}await fotoSil(f.id);duvarSil(f.id);resim=null;yenile()});
    r.append(dug('İndir',()=>{const d=el('a');d.href=a;d.download=`sureal-${new Date(f.id).toISOString().slice(0,19).replace(/[T:]/g,'-')}.jpg`;document.body.append(d);d.click();d.remove()},'go'),s);const w=dug(duvarFoto(f.id)?'Duvar kağıdın bu':'Duvar kağıdı yap',()=>{duvarYap(f.id);w.textContent='Duvar kağıdın bu';w.disabled=true},'',duvarFoto(f.id)),wr=el('div','row');wr.append(w);const y=el('div','row');y.append(dug('Önceki',()=>{resim=L[i-1].id;yenile()},'',i<1),dug('Sonraki',()=>{resim=L[i+1].id;yenile()},'',i>=L.length-1));
    kap.append(m,el('p','al',`${f.yer}, ${tarih(f)}`),r,wr,y);return}
  if(!L.length){kap.append(el('p','al','Henüz fotoğraf yok.'),dug('Kamerayı aç',()=>fotoAc(false),'go',!fotoOlur()));return}
  const g=el('div','fgr');for(const f of L){const b=dug('',()=>{resim=f.id;yenile()});b.setAttribute('aria-label',`${f.yer}, ${tarih(f)}`);b.style.backgroundImage=`url(${adres(f.blob)})`;g.append(b)}kap.append(el('p','al',`${L.length} fotoğraf. Yalnız bu tarayıcıda durur, saklamak istediğini indir.`),g)}
const UYG=[
  {ad:'Mesajlar',renk:'#1f9d8a',d:'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11l-5 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM6 7v2h12V7zM6 11v2h8v-2z',kur:mesajlar,rozet:()=>okunmamis()},
  {ad:'Posta',renk:'#1864ab',d:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4 7v2.200l8 5 8-5V7l-8 5z',kur:(ic,tik)=>posta(ic,tik,{el,dug,yenile}),rozet:()=>okunmamisPosta()},
  {ad:'Sohbet',renk:'#1c7ed6',yaris:1,oda:1,d:'M5 2h9a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H9l-4 3.500V13a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM19 7a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3v3.500L15 18h-3a3 3 0 0 1-2.800-2H15a4 4 0 0 0 4-4z',kur:yazisma,rozet:()=>okunmamisYazi()},
  {ad:'Kamera',renk:'#495057',d:'M9 4h6l1.500 2.500H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.500a2 2 0 0 1 2-2h3.500zM12 8.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 10.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',kur:kamera},
  {ad:'Galeri',renk:'#7048e8',d:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4.500 17.500h15l-5-7-3.500 4.500-2.500-3zM7.500 7a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z',kur:galeri},
  {ad:'Harita',renk:'#2f9e5b',d:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 5.200v11.900l6 2V7.200z',kur:harita},
  {ad:'Müzik',yaris:1,renk:'#d6336c',d:'M9 3l11-2v14a3.500 3 0 1 1-2-2.700V6l-7 1.300V18a3.500 3 0 1 1-2-2.700z',kur:muzik},
  {ad:'Banka',renk:'#c92a2a',d:'M12 2l10 5v2H2V7zM4 11h3v7H4zM10.500 11h3v7h-3zM17 11h3v7h-3zM2 20h20v2H2z',kur:banka},
  {ad:'Görevler',renk:'#e8860c',d:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.500 16.500l7-7-1.700-1.700-5.300 5.300-2.300-2.300-1.700 1.700z',kur:gorevler},
  {ad:'Neler var',renk:'#0ca678',d:'M12 2a10 10 0 1 1-.01 0zM12 4.500a7.500 7.500 0 1 0 .01 0zM16.500 7.500l-3 6-6 3 3-6zM12 10.800a1.200 1.200 0 1 0 .01 0z',kur:ic=>nelerVar(ic,{el,dug,git,mesafe,kapat:()=>cepAc(false),ac:n=>cepAc(n)})},
  {ad:'SuCourse',renk:'#0b1f4d',d:'M12 3l11 5.500-11 5.500L1 8.500zM5 12.500l7 3.500 7-3.500V17c0 1.700-3.500 3.500-7 3.500S5 18.700 5 17z',kur:sucourse},
  {ad:'Odam',renk:'#b3541e',d:'M12 3l10 8h-3v9h-5v-6h-4v6H5v-9H2z',kur:ic=>odam(ic,{el,dug,yenile,git})},
  {ad:'Telefonum',renk:'#5c677d',d:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM7.500 5v12h9V5zM10.500 18.600v1.400h3v-1.400zM12 7.200l1.100 2.300 2.500.300-1.800 1.700.500 2.500-2.300-1.200-2.300 1.200.500-2.500-1.800-1.700 2.500-.300z',kur:ic=>telefonum(ic,{el,dug,adres})}];
odamKur(()=>cepAc('Odam'));
D.kulak=!!store.get('kulak',false);
