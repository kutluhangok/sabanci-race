// Ayarlar ve sıralama ekranları: ana menüden de duraklatma ekranından da açılır
import '../ayar.css';
import {AY,SESLER,TUSLAR,ayarSakla,isTus,tusVer,tusSifirla} from '../ayar.js';
import {SPECS} from '../car/physics.js';
import {EN,koy,oku} from '../yedek.js';
import {PHONE} from '../device.js';
import {legend,short} from '../keys.js';
import {fmt} from '../ui.js';
import {HAVALAR} from '../world/hava.js';
import {start} from './flow.js';
import {haftaKapat} from './hafta.js';
import {kolBul,titre} from './kol.js';
import {D,M,S,net,opt,saveOpt,skor,snd,store,ui} from './state.js';
import {TRAFIK} from './trafik.js';
import {AKIS} from './zaman.js';
const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x!==undefined)q.textContent=x;return q};
const kutu=id=>{const s=el('section');s.id=id;s.hidden=true;s.append(el('div','panel'));ui.r.append(s);return s};
const A=kutu('ayr'),K=kutu('skr');
const seg=(k,L,ad)=>{const g=el('div','seg');g.dataset.k=k;g.setAttribute('role','group');g.setAttribute('aria-label',ad);for(const[v,t]of L){const b=el('button','',t);b.dataset.v=v;g.append(b)}return g};
const satir=(ad,x)=>{const d=el('div','ays');d.append(el('span','',ad),x);return d};
let geri=null; // panel kapanınca odak eski düğmeye döner
const ac=(e,q)=>{geri=q||null;e.hidden=false;ui.r.classList.add('ust');if(!PHONE)e.querySelector('button')?.focus({preventScroll:true})};
const kapat=e=>{e.hidden=true;bekle(null);if(A.hidden&&K.hidden)ui.r.classList.remove('ust');geri?.focus?.({preventScroll:true})};
export const acikPanel=()=>!A.hidden?A:!K.hidden?K:null;
export function panelKapat(){const e=acikPanel();if(!e)return false;kapat(e);return true}

// --- tuş atama
let bek=null;
function bekle(b,is){if(bek){bek.b.classList.remove('bek');bek.b.textContent=isTus(bek.is)}bek=b?{b,is}:null;if(b){b.classList.add('bek');b.textContent='Tuşa bas'}}
addEventListener('keydown',e=>{if(bek){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const{is}=bek;if(e.code==='Escape'){bekle(null);return}const ok=tusVer(is,e.code);bekle(null);if(!ok)ui.msg('Bu tuş değiştirilemez','',1.6);tusYenile();return}
  if(acikPanel()){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();panelKapat()}else if(e.target.tagName!=='INPUT'||e.code==='Enter')e.stopImmediatePropagation()}},true);
/** atama değişince bütün tuş listelerini yaz */
export function tusYenile(){A.querySelectorAll('[data-is]').forEach(b=>b.textContent=isTus(b.dataset.is));if(PHONE)return;ui.r.querySelectorAll('.lg').forEach(n=>n.innerHTML=legend());ui.r.querySelectorAll('.keys').forEach(n=>n.innerHTML=short());const m=ui.q('#mmw kbd');if(m)m.textContent=isTus('KeyM')}

/** kayıtları dosyaya al, dosyadan geri yükle */
function kayitKur(){const d=el('div','ayy'),al=el('button','','Yedeği indir'),ver=el('button','','Yedekten yükle'),f=el('input'),n=el('p','hint','Para, karakter, rekorlar ve ayarlar yalnız bu tarayıcıda durur. Yedeği indirip sakla, başka bilgisayarda ya da telefonda yükle. Galerideki fotoğraflar yedeğe girmez.');n.setAttribute('aria-live','polite');al.id='ayI';ver.id='ayV';f.type='file';f.accept='.json,application/json';f.hidden=true;let yeni=null;
  const sil=()=>{yeni=null;ver.textContent='Yedekten yükle';ver.classList.remove('bek')};
  al.onclick=()=>{sil();saveOpt();window.HATA?.indir();n.textContent='Yedek indirildi. Dosyayı kendine sakla: açan kişi kayıtlarını kullanabilir.'};
  ver.onclick=()=>{if(!yeni){f.value='';f.click();return}try{koy(localStorage,yeni.kayit);location.reload()}catch(e){sil();n.textContent=e.message}};
  f.onchange=async()=>{const q=f.files[0];if(!q)return;sil();try{if(q.size>EN)throw new Error('Bu dosya kayıt için fazla büyük');yeni=oku(await q.text());ver.textContent='Üzerine yaz';ver.classList.add('bek');n.textContent=`${yeni.tarih?yeni.tarih.toLocaleString('tr',{dateStyle:'long',timeStyle:'short'})+' tarihli yedek':'Yedek'} hazır. Şu anki kayıtların silinip yerine bu gelecek.${net.on?' Odadan da çıkarsın.':''}`}catch(e){n.textContent=e.message}};
  d.append(al,ver,f);return[el('h3','','Kayıtlar'),d,n]}
function ayarKur(){const P=A.firstElementChild,h=el('div','ayh'),x=el('button','','Kapat');x.id='ayK';x.onclick=()=>kapat(A);h.append(el('h2','','Ayarlar'),x);const G=el('div','ayg'),s1=el('div'),s2=el('div');
  s1.append(el('h3','','Ses'));for(const[k,ad]of SESLER){const i=el('input');i.type='range';i.min=0;i.max=100;i.step=1;i.id='ses_'+k;const o=el('output','',''),yaz=()=>o.textContent=Math.round(AY.ses[k]*100)+'%';i.value=Math.round(AY.ses[k]*100);yaz();i.oninput=()=>{AY.ses[k]=i.value/100;yaz();snd.duzey(S.state==='menu'||D.paused)};i.onchange=ayarSakla;const l=el('label','ays');l.append(el('span','',ad),i,o);s1.append(l)}
  s1.append(el('h3','','Görüntü'),satir('Kalite',seg('quality',[[0,'Hızlı'],[1,'Dengeli'],[2,'Yüksek']],'Görüntü kalitesi')),satir('Uzak pus',seg('haze',[[1,'Açık'],[0,'Kapalı']],'Uzak pus')));if(!PHONE)s1.append(satir('Araç ekranı',seg('arac',[[1,'Büyük'],[2,'Küçük']],'Araç ekranının boyu')));
  s1.append(el('h3','','Dünya'),satir('Zaman',seg('sky',[['day','Gündüz'],['sunset','Akşam'],['night','Gece']],'Zaman')),satir('Zaman akışı',seg('akis',AKIS,'Zaman akışı')),satir('Hava',seg('hava',HAVALAR,'Hava')),satir('Trafik',seg('trafik',TRAFIK,'Trafik')),satir('Görsel hasar',seg('hasar',[[1,'Açık'],[0,'Kapalı']],'Görsel hasar')),el('p','hint','Zaman akışı ve trafik gezintide çalışır. Oyun saatinde bir gün 24 dakikadır. “Ara sıra” yağmur yalnız gezintide yağar. Islak yolda tutuş azalır; Wi‑Fi oyununda azalmaz, trafik de olmaz. Hasar sürüşü değiştirmez; gezintide kalır, Sabancı Motorsports’ta onarılır.'));
  if(!PHONE){s2.append(el('h3','','Tuşlar'));const t=el('div','ayt');for(const[is,ad]of TUSLAR){const b=el('button','',isTus(is));b.dataset.is=is;b.setAttribute('aria-label',ad+' tuşunu değiştir');b.onclick=()=>bek?.b===b?bekle(null):(bekle(null),bekle(b,is));t.append(el('span','',ad),b)}const r=el('button','','Tuşları sıfırla');r.id='ayS';r.onclick=()=>{bekle(null);tusSifirla();tusYenile()};s2.append(t,el('p','hint','Oklar, Esc ve 1-4 sabittir. Mini oyunlardaki tuşlar değişmez.'),r)}
  const ti=el('button','',''),ty=()=>{ti.textContent=AY.titresim?'Açık':'Kapalı';ti.classList.toggle('on',!!AY.titresim)};ti.id='ayT';ti.onclick=()=>{AY.titresim=AY.titresim?0:1;ayarSakla();ty();titre(.7,220)};ty();const kd=el('p','hint','');kd.id='ayKol';
  s2.append(el('h3','','Oyun kolu'),satir('Titreşim',ti),kd,...kayitKur());G.append(s1,s2);P.replaceChildren(h,G)}
export function ayarAc(q){if(!A.firstElementChild.firstChild)ayarKur();const g=kolBul();A.querySelector('#ayKol').textContent=g?'Bağlı. A seç, B geri, X etkileşim, Y kamera, LB bin ve in, RB radyo, sol çubuğa basınca korna, Back harita, Start duraklat.':'Kol bağlı değil. Takıp bir düğmesine basınca tanınır.';ui.sync();ac(A,q)}

// --- sıralama
let rota=0,istek=0;
const ARAC=Object.keys(SPECS),td=(x,c)=>el('td',c||'',x);
async function tabloYaz(){const R=M.routes[rota],P=K.firstElementChild,T=P.querySelector('tbody'),D2=P.querySelector('#skD'),n=++istek;P.querySelector('#skN').textContent=R.n;T.replaceChildren();D2.textContent='Yükleniyor';const L=await skor.tablo(R.n);if(n!==istek)return;
  const Y=skor.yerel(R.n,ARAC);if(!L){D2.textContent=Y.length?'Skor sunucusuna ulaşılamadı. Bu tarayıcıdaki rekorların:':'Skor sunucusuna ulaşılamadı. Bu rotada kayıtlı turun da yok.';Y.forEach((e,i)=>{const r=el('tr');r.append(td(i+1),td('Sen'),td(SPECS[e.c].name),td(fmt(e.t)),td(''));T.append(r)});return}
  D2.textContent=L.length?skor.acik?'En iyi turun kendiliğinden gönderilir.':'':'Bu rotada henüz tur yok, ilk sen ol.';
  L.forEach((e,i)=>{const r=el('tr',e.b?'me':''),b=td('');if(e.h&&!net.play){const g=el('button','','Hayaletiyle yarış');g.id='skH'+i;g.onclick=()=>yaris(i+1,g);b.append(g)}r.append(td(i+1),td(e.n),td((SPECS[e.c]?.name||e.c)+(e.m?' · modifiyeli':'')),td(fmt(e.t)),b);T.append(r)})}
/** tablodaki birinin hayaletine karşı süreli tur */
async function yaris(sira,b){b.disabled=true;b.textContent='İniyor';try{const R=M.routes[rota],h=await skor.hayalet(R.n,sira);await haftaKapat();D.rakip={...h,rota};opt.route=rota;opt.mode='time';D.paused=false;ui.pause(false);kapat(K);await start();ui.msg(h.n,fmt(h.t)+' süresini geç',3)}catch(e){console.warn(e);b.textContent='Açılamadı'}}
function skorKur(){const P=K.firstElementChild,h=el('div','ayh'),x=el('button','','Kapat');x.id='skK';x.onclick=()=>kapat(K);h.append(el('h2','','Kampüsün en hızlıları'),x);
  const c=el('div','carsel'),ok=(t,d,n)=>{const b=el('button','',t);b.id='sk'+n;b.setAttribute('aria-label',d<0?'Önceki rota':'Sonraki rota');b.onclick=()=>{rota=(rota+d+M.routes.length)%M.routes.length;tabloYaz()};return b},m=el('div'),n=el('b');n.id='skN';const d=el('span');d.id='skD';d.setAttribute('role','status');m.append(n,d);c.append(ok('‹',-1,'G'),m,ok('›',1,'I'));
  const t=el('table');t.innerHTML='<thead><tr><th></th><th>Sürücü</th><th>Araç</th><th>En iyi tur</th><th></th></tr></thead><tbody></tbody>';const w=el('div','skt');w.append(t);
  const f=el('div','skf'),l=el('label','','Tablodaki adın'),i=el('input');l.htmlFor=i.id='skA';i.maxLength=14;i.autocomplete='off';i.spellcheck=false;i.placeholder='Adını yaz';const p=el('button','','');p.id='skP';
  const y=()=>{p.textContent=skor.acik?'Paylaşımı kapat':'Turlarımı paylaş';p.classList.toggle('go',!skor.acik)};p.onclick=()=>{if(skor.acik)store.set('paylas',0);else{ui.q('#nm').value=i.value;const ad=i.value.trim()?ui.name():'';if(!ad){i.focus();return}i.value=ad;store.set('name',ad);store.set('paylas',1)}y();tabloYaz()};
  i.onchange=()=>{if(!i.value.trim())return;ui.q('#nm').value=i.value;i.value=ui.name();store.set('name',i.value);net.hi(i.value)};f.append(l,i,p);K.yenile=()=>{i.value=store.get('name','');y()};P.replaceChildren(h,c,w,f,el('p','hint','Açarsan adın, aracın, tur süren ve süreli turdaki sürüş çizgin herkese açık tabloya gider. Varsayılan kapalıdır.'))}
export function skorAc(q){if(!K.firstElementChild.firstChild)skorKur();rota=opt.route;K.yenile();ac(K,q);tabloYaz()}
