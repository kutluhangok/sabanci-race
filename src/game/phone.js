// Oyun içi cep telefonu. S.map=3 iken açıktır: oyuncu durur ama dünya akmaya devam eder (süreli işler, müzik).
// Yeni uygulama: UYG listesine {ad, renk, d (simge), kur(ic, tik)} ekle; tik(f) yarım saniyede bir çalışır.
import '../cep.css';
import {PHONE} from '../device.js';
import {STATIONS} from '../music.js';
import {DERS,harf} from '../oyun/oyun.js';
import {bakiye,tl} from '../para.js';
import {PLACES} from '../world/landmarks.js';
import {fotoAc,fotoOlur,fotoSil,fotoTemiz,fotolar} from './foto.js';
import {EVET,KISI,bildirimKapat,engel,kabul,kisi,okundu,okunmamis,reddet} from './mesaj.js';
import {gorev,isle,oyun} from './minigames.js';
import {unlock,lock} from './onfoot.js';
import {gpsTo,kanal,mapOpen} from './roam.js';
import {S,D,foot,nav,opt,seen,ski,snd,store,who} from './state.js';

let kok=null,ic=null,acikU=null,zam=0,tikler=[];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},yaz=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const dug=(t,f,c='',kap=false)=>{const b=el('button',c,t);b.disabled=kap;b.onclick=f;return b};
const yol=(p,x,y)=>Math.hypot(x-p.x,y+p.z),mesafe=d=>d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m';
const yerNo=n=>PLACES.findIndex(p=>p[0]===n);
/** hedef koy ve telefonu kapat */
const git=n=>{gpsTo(yerNo(n));cepAc(false)};

/** v: true ana ekran, uygulama adı ya da false */
export function cepAc(v){if(v&&S.map===3&&typeof v==='string'){ac(UYG.find(u=>u.ad===v));return}if(v&&(opt.mode!=='free'||S.state!=='race'||D.MG||D.S_ex||D.paused||S.pz||S.map||S.wash||S.tune||ski.on))return;if(!v&&S.map!==3)return;
  if(v){S.map=3;unlock();foot.cep=foot.on&&!S.pas;foot.vx=foot.vz=0;kur();bildirimKapat();if(typeof v==='string')ac(UYG.find(u=>u.ad===v));else ev();kok.hidden=false;snd.beep(1180,.04);zam=setInterval(tik,500);if(!PHONE)ic.querySelector('button')?.focus({preventScroll:true})}
  else{S.map=false;cepKapat();if(foot.on&&!S.pas)lock()}
  if(foot.on)foot.put()}
/** oyun baştan kurulunca ekranı kaldırır */
export function cepKapat(){clearInterval(zam);foot.cep=false;tikler=[];sohbet=resim=null;birak();if(S.foto)fotoTemiz();if(kok)kok.hidden=true}
const saat=()=>new Date().toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});
function tik(){if(S.map!==3){cepKapat();return}yaz(kok.querySelector('.sa'),saat());for(const f of tikler)f()}
function kur(){if(kok)return;kok=el('section');kok.id='cep';kok.hidden=true;kok.onclick=e=>{if(e.target===kok)cepAc(false)};const g=el('div','gv'),st=el('div','st');st.append(el('b','sa',saat()),el('span','','SUWiFi'));ic=el('div','ic');
  const alt=el('nav'),h=dug('',()=>acikU?ev(1):cepAc(false),'ev');h.setAttribute('aria-label','Ana ekran');alt.append(h,dug(PHONE?'Kapat':'Kapat (X)',()=>cepAc(false),'kp'));g.append(st,ic,alt);kok.append(g);document.body.append(kok)}
/** ana ekran */
function ev(odak){const son=acikU;acikU=null;sohbet=resim=null;birak();tikler=[];const t=new Date(),sa=el('div','bs',saat()),k=el('div','bl'),g=el('div','uy');ic.className='ic ana';
  tikler.push(()=>yaz(sa,saat()),()=>{const m=gorev.on?`${isAd(gorev.on)}: ${Math.max(0,Math.ceil(gorev.t))} sn`:S.gps?`${S.gps.n}: ${mesafe(S.gps.d||0)}`:'';k.hidden=!m;yaz(k,m)});
  UYG.forEach(u=>{const b=el('button'),i=el('i');i.style.background=u.renk;i.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" fill-rule="evenodd" d="${u.d}"/></svg>`;b.append(i,el('span','',u.ad));b.onclick=()=>ac(u);if(u.rozet){const r=el('em','rz');tikler.push(()=>{const n=u.rozet();r.hidden=!n;yaz(r,String(n))});b.append(r)}g.append(b);u.b=b});
  ic.replaceChildren(sa,el('div','gn',t.toLocaleDateString('tr',{weekday:'long',day:'numeric',month:'long'})),k,g);for(const f of tikler)f();if(odak&&son&&!PHONE)son.b.focus({preventScroll:true})}
function ac(u,ust=0){const yeni=acikU!==u;acikU=u;tikler=[];ic.className='ic';birak();const h=el('header'),b=dug('‹',()=>{if(sohbet||resim){sohbet=resim=null;yenile()}else ev(1)},'gr');b.setAttribute('aria-label','Geri');h.append(b,el('h2','',sohbet?KISI[sohbet][0]:u.ad));ic.replaceChildren(h);u.kur(ic,f=>{tikler.push(f);f()});ic.scrollTop=ust;if(yeni&&!PHONE)b.focus({preventScroll:true})}
const yenile=()=>{if(acikU)ac(acikU,ic.scrollTop)};
const isAd=id=>DERS.find(d=>d[0]===id)?.[2]||'Görev';

// --- uygulamalar
let zoom=1;
function harita(ic,tik){const c=el('canvas'),W=280,H=250,dp=Math.min(2,devicePixelRatio||1);c.width=W*dp;c.height=H*dp;const z=el('div','zm');for(const[t,n,k]of[['+','Yakınlaş',1.6],['−','Uzaklaş',1/1.6]]){const b=dug(t,()=>{zoom=Math.max(.2,Math.min(3,zoom*k));ciz()});b.setAttribute('aria-label',n);z.append(b)}const kap=el('div','hr');kap.append(c,z);
  const g=c.getContext('2d');function ciz(){const p=who(),k=zoom,X=p.x,Y=-p.z;g.setTransform(1,0,0,1,0,0);g.fillStyle='#4a5150';g.fillRect(0,0,c.width,c.height);g.setTransform(k*dp,0,0,-k*dp,(W/2-X*k)*dp,(H/2+Y*k)*dp);nav.paint(g,k);const L=S.gps?.p;if(L){g.beginPath();L.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.lineWidth=5/k;g.strokeStyle='#c46bff';g.stroke()}
    g.setTransform(dp,0,0,dp,0,0);g.textBaseline='middle';g.lineJoin='round';const at=(x,y)=>[W/2+(x-X)*k,H/2-(y-Y)*k],nk=(a,b,r,cl)=>{g.beginPath();g.arc(a,b,r,0,7);g.fillStyle=cl;g.fill();g.lineWidth=2;g.strokeStyle='#0b0d0f';g.stroke()},K=[];
    PLACES.map((q,i)=>[q,i,yol(p,q[1],q[2])]).sort((a,b)=>a[2]-b[2]).forEach(([q])=>{if(q[4]&&!seen.has(q[0]))return;const[a,b]=at(q[1],q[2]);if(a<0||b<0||a>W||b>H)return;nk(a,b,4,seen.has(q[0])?'#ffd84a':'#fff');g.font='700 12px Arial';const w=g.measureText(q[0]).width;if(a+w+9>W||K.some(o=>Math.abs(o[1]-b)<14&&a<o[0]+o[2]+12&&o[0]<a+w+12))return;K.push([a,b,w]);g.lineWidth=3;g.strokeStyle='rgba(11,13,15,.9)';g.strokeText(q[0],a+8,b);g.fillStyle='#fff';g.fillText(q[0],a+8,b)});
    if(foot.on){const[a,b]=at(S.me.p.x,-S.me.p.z);nk(a,b,5,'#ff9f2e')}if(S.gps){const[a,b]=at(S.gps.x,S.gps.y);nk(a,b,6,'#c46bff')}
    g.translate(W/2,H/2);g.rotate(p.psi+Math.PI/2);g.beginPath();g.moveTo(0,-11);g.lineTo(8,9);g.lineTo(0,5);g.lineTo(-8,9);g.closePath();g.lineWidth=3;g.strokeStyle='#0b0d0f';g.stroke();g.fillStyle='#fff';g.fill()}
  const h=el('p','al'),is=!!gorev.on;tik(()=>{yaz(h,S.gps?`Hedef: ${S.gps.n}, ${mesafe(S.gps.d||0)}`:'Bir yer seç, yolu çizeyim.');ciz()});const r=el('div','row');r.append(dug('Büyük harita',()=>{cepAc(false);mapOpen(true)}));if(S.gps&&!is)r.append(dug('Hedefi kaldır',()=>{gpsTo(null);yenile()}));ic.append(kap,h,r,el('h3','','Yakındaki yerler'));
  const p=who();PLACES.map((q,i)=>[q,i,yol(p,q[1],q[2])]).filter(([q])=>!q[4]||seen.has(q[0])).sort((a,b)=>a[2]-b[2]).slice(0,14).forEach(([q,i,d])=>{const b=dug('',()=>{gpsTo(i);yenile();ic.scrollTop=0},'sr'+(S.gps?.i===i?' on':''),is);b.append(el('span','',q[0]),el('i','',mesafe(d)));ic.append(b)});if(is)ic.append(el('p','al','Görev bitene kadar hedef değişmez.'))}
function muzik(ic,tik){const c=el('div','cl'),a=el('b'),b=el('span');c.append(a,b);ic.append(c);tik(()=>{const m=D.music,y=m?.place;yaz(a,y?m.now||'Müzik':D.station<0?'Kapalı':STATIONS[D.station][1]);yaz(b,y?'Buranın müziği çalıyor':D.station<0?'Bir kanal seç':foot.on&&!S.pas&&!D.kulak?'Arabanda çalıyor':m?.cur?.r&&m.now||'Radyo')});
  const k=dug('',()=>{D.kulak=!D.kulak;store.set('kulak',D.kulak);yenile()},'sr an'+(D.kulak?' on':''));k.setAttribute('role','switch');k.setAttribute('aria-checked',!!D.kulak);k.append(el('span','','Kulaklıkla dinle'),el('i','',D.kulak?'Açık':'Kapalı'));ic.append(k,el('p','al','Açıkken yürürken de duyarsın. Kapalıyken müzik arabadan gelir.'),el('h3','','Kanallar'));
  const sec=i=>{kanal(i);if(i>=0&&foot.on&&!S.pas&&!D.kulak){D.kulak=true;store.set('kulak',true)}yenile()};[...STATIONS.map(s=>s[1]),'Kapat'].forEach((n,j)=>{const i=j<STATIONS.length?j:-1;ic.append(dug(n,()=>sec(i),'sr'+(D.station===i?' on':'')))})}
function banka(ic,tik){const c=el('div','cl'),a=el('b','bk');c.append(el('span','','Bakiyen'),a);ic.append(c,el('h3','','Son hareketler'));tik(()=>yaz(a,tl(bakiye(store))));const L=store.get('hesap',[]);if(!Array.isArray(L)||!L.length)ic.append(el('p','al','Henüz hareket yok. Kuryelik para kazandırır, büfeler harcatır.'));else for(const[n,t]of L){const r=el('div','sr');r.append(el('span','',n),el('i',t>0?'art':'',(t>0?'+':'−')+tl(Math.abs(t))));ic.append(r)}}
function gorevler(ic,tik){const L=oyun.karne.L;if(gorev.on){const c=el('div','cl'),a=el('b','',isAd(gorev.on)),b=el('span');c.append(a,b,dug('Bırak',()=>{gorev.iptal('Görevi bıraktın');yenile()}));ic.append(c);const o=gorev.on;tik(()=>{if(gorev.on!==o){yenile();return}yaz(b,`${Math.max(0,Math.ceil(gorev.t))} sn kaldı`+(gorev.h&&S.gps?`, ${S.gps.n}`:''))})}
  for(const[id,t]of[['kurye','Üç paketi sırayla teslim et. Hızlı olana bahşiş var.'],['yetis','B2 Yurdu’ndaki alarmı kapat, üç derse yetiş.'],['drift','Arabanla Konteyner’e gel, 60 saniye kay.']]){const d=DERS.find(q=>q[0]===id),c=el('div','cl'),r=el('div','row');c.append(el('b','',d[2]),el('span','',t),el('i','',L[id]?`En iyi notun ${harf(L[id].s)[1]}`:'Henüz denemedin'));if(id==='kurye')r.append(dug('Kabul et',()=>{cepAc(false);isle('kurye')},'go',!!gorev.on));r.append(dug('Yol tarifi',()=>git(d[5]),'',!!gorev.on));c.append(r);ic.append(c)}}
function sucourse(ic){const k=oyun.karne,L=k.L,g=k.gno,c=el('div','cl');c.append(el('span','','GNO'),el('b','bk',g===null?'–':g.toFixed(2).replace('.',',')),el('span','',`${k.kredi} / ${k.top} kredi`));ic.append(c,el('h3','','Derslerin'));
  for(const d of DERS){const q=L[d[0]],bil=q||!d[5]||seen.has(d[5]),r=el(d[5]&&bil?'button':'div','sr');const s=el('span','',bil?d[2]:'?');s.append(el('small','',bil?`${d[1]}, ${d[3]} kredi`:d[4]));r.append(s,el('i',q?q.s>=60?'art':'eks':'',q?harf(q.s)[1]:'–'));if(d[5]&&bil){r.disabled=!!gorev.on;r.title='Yol tarifi al';r.onclick=()=>git(d[5])}ic.append(r)}ic.append(el('p','al','Bildiğin bir derse dokun, yolunu tarif edeyim.'))}
let sohbet=null,resim=null,url=[];
const birak=()=>{url.forEach(u=>URL.revokeObjectURL(u));url=[]},adres=b=>{const u=URL.createObjectURL(b);url.push(u);return u};
function mesajlar(ic,tik){if(!sohbet){for(const k in KISI){const q=kisi(k),b=dug('',()=>{sohbet=k;yenile()},'sr ks'),a=el('i','av',KISI[k][0][0]),s=el('span','',KISI[k][0]);a.style.background=KISI[k][1];s.append(el('small','',q.L.at(-1)?.[1]||'Henüz mesaj yok'));b.append(a,s);if(q.y)b.append(el('em','rz',String(q.y)));ic.append(b)}
    const n=okunmamis();tik(()=>{if(okunmamis()!==n)yenile()});return}
  const k=sohbet,q=kisi(k),n=q.L.length,x=q.L.at(-1);okundu(k);if(!n)ic.append(el('p','al','Henüz mesaj yok. Kampüste gezerken yazarlar.'));for(const[b,t]of q.L)ic.append(el('p','bn'+(b?' b':''),t));
  if(q.t){const e=engel(q.t),r=el('div','row');if(!q.t.aktif)r.append(dug(EVET[q.t.tip],()=>{kabul(k);if(S.map===3)yenile()},'go',!!e));else if(q.t.tip==='foto')r.append(dug('Kamerayı aç',()=>fotoAc(!!q.t.self),'go',!fotoOlur()));r.append(dug(q.t.aktif?'Vazgeç':'Bugün olmaz',()=>{reddet(k);yenile()}));ic.append(r);if(e||q.t.aktif&&!fotoOlur())ic.append(el('p','al',e||'Fotoğraf çekmek için arabadan in.'))}
  setTimeout(()=>{if(sohbet===k)ic.scrollTop=1e6});tik(()=>{if(q.L.length!==n||q.L.at(-1)!==x)yenile()})}
function kamera(ic){const o=fotoOlur(),c=el('div','cl'),r=el('div','row');c.append(el('b','','Fotoğraf çek'),el('span','',o?'Vizörde sürükleyerek bak, tekerlekle ya da + ile yakınlaş.':'Fotoğraf çekmek için arabadan in.'));r.append(dug('Arka kamera',()=>fotoAc(false),'go',!o),dug('Özçekim',()=>fotoAc(true),'',!o));c.append(r);ic.append(c)}
const tarih=f=>new Date(f.id).toLocaleDateString('tr',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
async function galeri(ic){const kap=el('div');ic.append(kap);const L=await fotolar();if(!kap.isConnected)return;
  if(resim){const i=L.findIndex(f=>f.id===resim),f=L[i];if(!f){resim=null;yenile();return}const m=el('img','fb1'),r=el('div','row'),a=adres(f.blob);m.src=a;m.alt=f.yer;let emin=false;const s=dug('Sil',async()=>{if(!emin){emin=true;s.textContent='Silinsin mi?';setTimeout(()=>{emin=false;s.textContent='Sil'},3000);return}await fotoSil(f.id);resim=null;yenile()});
    r.append(dug('İndir',()=>{const d=el('a');d.href=a;d.download=`sabanci-race-${new Date(f.id).toISOString().slice(0,19).replace(/[T:]/g,'-')}.jpg`;document.body.append(d);d.click();d.remove()},'go'),s);const y=el('div','row');y.append(dug('Önceki',()=>{resim=L[i-1].id;yenile()},'',i<1),dug('Sonraki',()=>{resim=L[i+1].id;yenile()},'',i>=L.length-1));
    kap.append(m,el('p','al',`${f.yer}, ${tarih(f)}`),r,y);return}
  if(!L.length){kap.append(el('p','al','Henüz fotoğraf yok.'),dug('Kamerayı aç',()=>fotoAc(false),'go',!fotoOlur()));return}
  const g=el('div','fgr');for(const f of L){const b=dug('',()=>{resim=f.id;yenile()});b.setAttribute('aria-label',`${f.yer}, ${tarih(f)}`);b.style.backgroundImage=`url(${adres(f.blob)})`;g.append(b)}kap.append(el('p','al',`${L.length} fotoğraf. Yalnız bu tarayıcıda durur, saklamak istediğini indir.`),g)}
const UYG=[
  {ad:'Mesajlar',renk:'#1f9d8a',d:'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H11l-5 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM6 7v2h12V7zM6 11v2h8v-2z',kur:mesajlar,rozet:()=>okunmamis()},
  {ad:'Kamera',renk:'#495057',d:'M9 4h6l1.500 2.500H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.500a2 2 0 0 1 2-2h3.500zM12 8.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 10.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',kur:kamera},
  {ad:'Galeri',renk:'#7048e8',d:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM4.500 17.500h15l-5-7-3.500 4.500-2.500-3zM7.500 7a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z',kur:galeri},
  {ad:'Harita',renk:'#2f9e5b',d:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 5.200v11.900l6 2V7.200z',kur:harita},
  {ad:'Müzik',renk:'#d6336c',d:'M9 3l11-2v14a3.500 3 0 1 1-2-2.700V6l-7 1.300V18a3.500 3 0 1 1-2-2.700z',kur:muzik},
  {ad:'Banka',renk:'#c92a2a',d:'M12 2l10 5v2H2V7zM4 11h3v7H4zM10.500 11h3v7h-3zM17 11h3v7h-3zM2 20h20v2H2z',kur:banka},
  {ad:'Görevler',renk:'#e8860c',d:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.500 16.500l7-7-1.700-1.700-5.300 5.300-2.300-2.300-1.700 1.700z',kur:gorevler},
  {ad:'SuCourse',renk:'#0b1f4d',d:'M12 3l11 5.500-11 5.500L1 8.500zM5 12.500l7 3.500 7-3.500V17c0 1.700-3.500 3.500-7 3.500S5 18.700 5 17z',kur:sucourse}];
D.kulak=!!store.get('kulak',false);
