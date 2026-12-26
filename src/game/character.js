// Karakter ekranı: menüde arabanın yanında duran kişi; seçim ekranında B2 yurdunun 004 numaralı odası, panel ve kamera
import {PHONE} from '../device.js';
import {OPT,SEKME,acik,uygun,ilk,oku,yaz,rastgele,giydir} from '../karakter/karakter.js';
import {A} from '../world/people.js';
import {HERO} from './setup.js';
import {S,G,w,cam,foot,store,net,ui,canvas,post,wOut} from './state.js';

/** kayıtlı karakter metni; seçilmediyse boş */
export const karakter=()=>store.get('karakter','');
net.g=karakter();
// ekranda kameranın sağı ve kameraya doğru yön (x, z)
const YON=2.38,DX=Math.cos(YON),DZ=-Math.sin(YON),SX=DZ,SZ=-DX; // HCAM ile aynı; döngüsel import yüzünden burada sabit
/** seçim ekranının yeri: kişi halının üstünde, kamera kapı tarafında, arkada yataklar. u, v: oda planındaki ölçü (interiors.js, B2) */
let od=null;
function oda(){if(od)return od;const R=w.rooms.rooms.find(r=>r.id==='b2'),d=R.doors[0],p=d.e.at(d.t+3.9,14.12),q=d.e.at(d.t+1.1,14.12),a=Math.atan2(q[1]-p[1],q[0]-p[0]);return od={x:p[0],z:-p[1],y:R.y,yon:a,dx:Math.cos(a),dz:-Math.sin(a)}}
let kok=null,L=null,eski='';
/** menüde: karakter arabanın yanında, kameraya dönük */
export function yerles(){const p=foot.p;if(S.kr){const o=oda();p.x=p.hx=o.x;p.z=p.hz=o.z;p.y=o.y;p.a=p.ca=o.yon+S.kr.a;p.an=A.IDLE;p.ind=true;p.hide=false;w.crowd.dirty=true;return}const x=HERO[0]+DX*2.1-SX*1.45,z=HERO[1]+DZ*2.1-SZ*1.45;p.x=p.hx=x;p.z=p.hz=z;p.y=G.surface(x,z,-1,wOut).y;p.a=p.ca=YON;p.an=A.IDLE;p.ind=false;p.hide=false;w.crowd.dirty=true}
const giy=()=>{giydir(foot.p,L);foot.base=foot.p.f;w.crowd.dirty=true};
export function karakterAc(){if(S.state!=='menu'||S.kr)return;eski=karakter();L=oku(eski)||ilk();S.kr={a:.25,foc:'b',R:2.7,h:.93,t:0};post.first=true;ui.q('#menu').hidden=true;sek=0;ad=store.get('name','');kur(true);giy();yerles();kok.hidden=false;if(!PHONE)kok.querySelector('button').focus({preventScroll:true})}
export function karakterKapat(kaydet){if(!S.kr)return;S.kr=null;if(cam.view)cam.clearViewOffset();kok.hidden=true;if(kaydet){const t=yaz(L);store.set('karakter',t);net.g=t;ui.q('#nm').value=ad;store.set('name',ui.name());net.hi(ui.name())}
  foot.look2(0,karakter());yerles();ui.q('#menu').hidden=false;post.first=true;if(!PHONE)ui.q('#krE').focus({preventScroll:true})}
/** paneli kurar: her seçim karakterde hemen görünür, kaydedilene kadar saklanmaz */
let sek=0,ad='';
function kur(bas){if(!kok){kok=document.createElement('section');kok.id='kar';kok.hidden=true;document.body.append(kok)}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},P=el('div','panel'),ust=bas?0:kok.querySelector('.ic')?.scrollTop||0,odak=q=>kok.querySelector(q)?.focus({preventScroll:true});
  const sec=(o,i,x)=>{const v=L[o[0]]===i,b=el('button',v?'on':'',x);b.setAttribute('aria-pressed',v);b.dataset.o=o[0]+i;b.onclick=()=>{L[o[0]]=i;uygun(L);bak(o[4]);giy();kur();odak(`[data-o="${o[0]+i}"]`)};return b};
  const sk=el('div','sek'),ic=el('div','ic');sk.setAttribute('role','tablist');ic.setAttribute('role','tabpanel');ic.id='krI';
  SEKME.forEach(([n],i)=>{const b=el('button',i===sek?'on':'',n);b.setAttribute('role','tab');b.setAttribute('aria-selected',i===sek);b.setAttribute('aria-controls','krI');b.dataset.s=i;b.onclick=()=>{sek=i;bak('b');kur(true);odak(`[data-s="${i}"]`)};sk.append(b)});
  if(!sek){const lb=el('label','','Adın'),nm=el('input');lb.htmlFor=nm.id='krN';nm.maxLength=14;nm.autocomplete='off';nm.spellcheck=false;nm.placeholder='Oyuncu';nm.value=ad;nm.oninput=()=>{ad=nm.value};ic.append(lb,nm)}
  for(const k of SEKME[sek][1]){const o=OPT.find(q=>q[0]===k);if(o[5]&&!o[5](L))continue;const r=o[2]==='renk',g=el('div',r?'sws':o[3].length>4?'izg':'seg');g.setAttribute('role','group');g.setAttribute('aria-label',o[1]);ic.append(el('label','',o[1]+(r?': '+o[3][L[k]][0]:'')),g);
    o[3].forEach((v,i)=>{if(!acik(L,k,i))return;const b=sec(o,i,r?undefined:v);if(r){if(v[1])b.style.background='#'+v[1].toString(16).padStart(6,'0');else b.classList.add('oto');b.title=v[0];b.setAttribute('aria-label',v[0])}g.append(b)})}
  const R=el('div','row'),rs=el('button','','Rastgele'),vz=el('button','','Vazgeç'),ok=el('button','go','Kaydet');rs.title='Yalnız açık sekmeyi değiştirir';rs.id='krR';rs.onclick=()=>{const y=rastgele();for(const k of SEKME[sek][1])L[k]=y[k];uygun(L);bak('b');giy();kur();odak('#krR')};vz.onclick=()=>karakterKapat(false);ok.onclick=()=>karakterKapat(true);R.append(rs,vz);P.append(el('h2','','Karakterin'),sk,ic,R,ok);
  const D2=el('div','don');for(const[t,n,d]of[['‹','Sola döndür',-1],['›','Sağa döndür',1]]){const b=el('button','',t);b.setAttribute('aria-label',n);b.onclick=()=>{S.kr.h2=(S.kr.h2??S.kr.a)+d*.6;S.kr.oto=false};D2.append(b)}
  D2.insertBefore(el('span','',PHONE?'Döndürmek için kaydır':'Döndürmek için sürükle'),D2.lastChild);kok.replaceChildren(D2,P);ic.scrollTop=ust}
/** kamerayı seçilen parçaya çevir: h yüz, u üst, b boy, a ayak, s sırt (kişi arkasını döner) */
function bak(f){const k=S.kr;if(typeof f==='function')f=f(L);k.foc=f;if(f==='s'){k.h2=2.6;k.oto=true}else if(k.oto){k.h2=.25;k.oto=false}}
// sürükleyerek döndür
let px=null;canvas.addEventListener('pointerdown',e=>{if(S.kr)px=e.clientX});addEventListener('pointermove',e=>{if(px===null||!S.kr)return;S.kr.a+=(e.clientX-px)*.011;S.kr.h2=null;S.kr.oto=false;px=e.clientX;yerles()});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{px=null});
addEventListener('keydown',e=>{if(!S.kr)return;if(e.code==='Escape'){e.preventDefault();karakterKapat(false)}else if(e.target.tagName!=='INPUT'&&!e.target.closest?.('.panel')&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault();S.kr.h2=(S.kr.h2??S.kr.a)+(e.code==='ArrowLeft'?-.25:.25);S.kr.oto=false}});
/** saç, yüz ve şapka seçilirken yaklaşır; panelin kapladığı yere göre kişiyi boş alana ortalar */
export function karakterKamera(dt){const k=S.kr,p=foot.p,u=1-Math.exp(-dt*5),dar=innerWidth<=700,{dx,dz}=oda(),sx=dz,sz=-dx,[R1,h1]={h:[1.05,1.62],u:[1.70,1.22],s:[1.75,1.20],a:[1.25,.26],b:[2.76,.95]}[k.foc];k.R+=(R1-k.R)*u;k.h+=(h1*p.sc-k.h)*u;if(k.h2!=null){k.a+=(k.h2-k.a)*u;if(Math.abs(k.h2-k.a)<.004)k.h2=null;yerles()}cam.fov=46;const en=kok.lastChild.offsetWidth+30,o1=dar?0:en/innerHeight*k.R*Math.tan(cam.fov/2/57.3),o=Math.min(o1,.225*k.R),x=p.x+dx*k.R+sx*o,z=p.z+dz*k.R+sz*o;
  cam.position.set(x,p.y+k.h+.10,z);cam.lookAt(p.x+sx*o,p.y+k.h,p.z+sz*o);
  // oda dar: kaymanın kalanı dolaba girmesin diye görüntü kaydırılarak verilir
  if(o1>o)cam.setViewOffset(innerWidth,innerHeight,en/2*(1-o/o1),0,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset();cam.updateProjectionMatrix()}
