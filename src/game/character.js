// Karakter ekranı: menüde arabanın yanında duran kişi, seçim paneli, kamera
import {PHONE} from '../device.js';
import {OPT,ilk,oku,yaz,rastgele,giydir} from '../karakter.js';
import {A} from '../world/people.js';
import {HERO} from './setup.js';
import {S,G,w,cam,foot,store,net,ui,canvas,post,wOut} from './state.js';

/** kayıtlı karakter metni; seçilmediyse boş */
export const karakter=()=>store.get('karakter','');
net.g=karakter();
// ekranda kameranın sağı ve kameraya doğru yön (x, z)
const YON=2.38,DX=Math.cos(YON),DZ=-Math.sin(YON),SX=DZ,SZ=-DX; // HCAM ile aynı; döngüsel import yüzünden burada sabit
let kok=null,L=null,eski='';
/** menüde: karakter arabanın yanında, kameraya dönük */
export function yerles(){const p=foot.p,x=HERO[0]+DX*2.1-SX*1.45,z=HERO[1]+DZ*2.1-SZ*1.45;p.x=p.hx=x;p.z=p.hz=z;p.y=G.surface(x,z,-1,wOut).y;p.a=p.ca=YON+(S.kr?.a||0);p.an=A.IDLE;p.ind=false;p.hide=false;w.crowd.dirty=true}
const giy=()=>{giydir(foot.p,L);foot.base=foot.p.f;w.crowd.dirty=true};
export function karakterAc(){if(S.state!=='menu'||S.kr)return;eski=karakter();L=oku(eski)||ilk();S.kr={a:.25,foc:'b',R:4.4,h:1,t:0};ui.q('#menu').hidden=true;kur();giy();yerles();kok.hidden=false;if(!PHONE)kok.querySelector('button').focus({preventScroll:true})}
export function karakterKapat(kaydet){if(!S.kr)return;S.kr=null;kok.hidden=true;if(kaydet){const t=yaz(L);store.set('karakter',t);net.g=t;const n=kok.querySelector('input').value;ui.q('#nm').value=n;store.set('name',ui.name());net.hi(ui.name())}
  foot.look2(0,karakter());yerles();ui.q('#menu').hidden=false;post.first=true;if(!PHONE)ui.q('#krE').focus({preventScroll:true})}
/** paneli kurar: her seçim karakterde hemen görünür, kaydedilene kadar saklanmaz */
function kur(){if(!kok){kok=document.createElement('section');kok.id='kar';kok.hidden=true;document.body.append(kok)}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},P=el('div','panel'),ust=kok.querySelector('.ic')?.scrollTop||0,ad=kok.querySelector('input')?.value??store.get('name','');
  const btn=(o,i,x,c)=>{const b=el('button',c,x);b.setAttribute('aria-pressed',L[o[0]]===i);if(L[o[0]]===i)b.classList.add('on');b.dataset.o=o[0]+i;b.onclick=()=>{L[o[0]]=o[2]==='ac'?+!L[o[0]]:i;S.kr.foc=o[4];giy();kur();kok.querySelector(`[data-o="${b.dataset.o}"]`)?.focus({preventScroll:true})};return b};
  const ic=el('div','ic');P.append(el('h2','','Karakterin'));const lb=el('label','','Adın'),nm=el('input');lb.htmlFor=nm.id='krN';nm.maxLength=14;nm.autocomplete='off';nm.spellcheck=false;nm.placeholder='Oyuncu';nm.value=ad;ic.append(lb,nm);let ac=null;
  for(const o of OPT){if(o[5]!==undefined&&o[5]!==L.cins)continue;if(o[2]==='ac'){if(!ac){ic.append(el('label','','Aksesuarlar'));ac=el('div','aks');ac.setAttribute('role','group');ac.setAttribute('aria-label','Aksesuarlar');ic.append(ac)}const b=btn(o,1,o[1]);ac.append(b);continue}
    if(o[0]==='aksR'&&!(L.sapka||L.capraz||L.sirt))continue;const r=o[2]==='renk',g=el('div',r?'sws':'seg');g.setAttribute('role','group');g.setAttribute('aria-label',o[1]);ic.append(el('label','',o[1]+(r?': '+o[3][L[o[0]]][0]:'')),g);
    o[3].forEach((v,i)=>{const b=btn(o,i,r?undefined:v);if(r){b.style.background='#'+v[1].toString(16).padStart(6,'0');b.title=v[0];b.setAttribute('aria-label',v[0])}g.append(b)})}
  const R=el('div','row'),rs=el('button','','Rastgele'),vz=el('button','','Vazgeç'),ok=el('button','go','Kaydet');rs.onclick=()=>{L=rastgele();S.kr.foc='b';giy();kur()};vz.onclick=()=>karakterKapat(false);ok.onclick=()=>karakterKapat(true);R.append(rs,vz);P.append(ic,R,ok);
  const D2=el('div','don');for(const[t,n,d]of[['‹','Sola döndür',-1],['›','Sağa döndür',1]]){const b=el('button','',t);b.setAttribute('aria-label',n);b.onclick=()=>{S.kr.a+=d*.6;yerles()};D2.append(b)}
  D2.insertBefore(el('span','',PHONE?'Döndürmek için kaydır':'Döndürmek için sürükle'),D2.lastChild);kok.replaceChildren(D2,P);ic.scrollTop=ust}
// sürükleyerek döndür
let px=null;canvas.addEventListener('pointerdown',e=>{if(S.kr)px=e.clientX});addEventListener('pointermove',e=>{if(px===null||!S.kr)return;S.kr.a+=(e.clientX-px)*.011;px=e.clientX;yerles()});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{px=null});
addEventListener('keydown',e=>{if(!S.kr)return;if(e.code==='Escape'){e.preventDefault();karakterKapat(false)}else if(e.target.tagName!=='INPUT'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){e.preventDefault();S.kr.a+=e.code==='ArrowLeft'?-.25:.25;yerles()}});
/** saç, yüz ve şapka seçilirken yaklaşır; panelin kapladığı yere göre kişiyi boş alana ortalar */
export function karakterKamera(dt){const k=S.kr,p=foot.p,u=1-Math.exp(-dt*5),dar=innerWidth<=700,b=k.foc==='h';k.R+=((b?1.75:4.1)-k.R)*u;k.h+=((b?1.60:.93)*p.sc-k.h)*u;cam.fov=32;const en=kok.lastChild.offsetWidth+30,o=dar?0:en/innerHeight*k.R*Math.tan(cam.fov/2/57.3),x=p.x+DX*k.R+SX*o,z=p.z+DZ*k.R+SZ*o;
  cam.position.set(x,Math.max(G.surface(x,z,-1,wOut).y+.3,p.y+k.h+.12),z);cam.lookAt(p.x+SX*o,p.y+k.h,p.z+SZ*o);cam.updateProjectionMatrix()}
