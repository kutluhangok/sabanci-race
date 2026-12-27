// "Hata" düğmesi ve K tuşu: ekranın görüntüsünü, modu ve yeri depodaki hatalar/ klasörüne kaydeder.
// Oyunun içinden import edilmez; yalnız geliştirme sunucusu sayfaya ekler (tools/hatalar.mjs), derlenen oyunda yoktur.
import './bildir.css';
import {kod} from '../ayar.js';
import {SPECS} from '../car/physics.js';
import {PHONE} from '../device.js';
import {lock,unlock} from '../game/onfoot.js';
import {oyun} from '../game/minigames.js';
import {dyn,render} from '../game/quality.js';
import {D,Q,S,cam,canvas,foot,kc,keys,lec,net,opt,seen,snd,w,M} from '../game/state.js';
import {zaman} from '../game/zaman.js';
import {yazi} from '../saat.js';
import {PLACES} from '../world/landmarks.js';
import {goruntu} from './goruntu.js';

const MOD={yaris:'Yarış',hayat:'Kampüs hayatı',sandbox:'Sandbox',mini:'Mini oyun',oda:'Oda'},GOK={day:'gündüz',sunset:'akşam',night:'gece'},KAL=['Hızlı','Dengeli','Yüksek'],y1=v=>Math.round(v*10)/10;
/** o anki durum; kişisel bilgi (oyuncu adı, sohbet, plaka) girmez */
function durum(){const menu=S.state==='menu',B=[],ek=(a,b)=>B.push([a,b]),e=document.querySelector('#menu')?.dataset.e;let ac='';
  const mod=menu?'Menü':net.play?'Oda':MOD[D.mod]||(opt.mode==='free'?'Serbest gezinti':'Yarış');
  if(menu)ek('Ekran',S.kr?'karakter':e);else{
    const f=foot.on&&!S.pas,p=f?foot:(S.pas||S.me).p,x=p.x,y=-p.z,d=cam.getWorldDirection(cam.position.clone()),R=w.rooms.at(x,y,p.y+.2),
      [m,n]=PLACES.filter(q=>!q[4]||seen.has(q[0])).map(q=>[Math.hypot(q[1]-x,q[2]-y),q[0]]).sort((a,b)=>a[0]-b[0])[0];
    if(opt.mode!=='free'){ek('Yarış türü',opt.mode==='time'?'süreli tur':'yarış');ek('Rota',M.routes[opt.route]?.n)}
    ek('Koordinat (x doğu, y kuzey)',`${y1(x)}, ${y1(y)}`);ek('Yükseklik',y1(p.y)+' m');ek('Kamera yönü (0 kuzey, 90 doğu)',(Math.round(Math.atan2(d.x,-d.z)*180/Math.PI)+360)%360+'°');
    ek('En yakın yer',`${n} (${Math.round(m)} m)`);ek('İç mekân',R?.id);ek('Oyuncu',S.pas?'arkadaşın arabasında':f?'yaya':'arabada');ek('Araba',SPECS[opt.car]?.name);if(!f)ek('Hız',Math.round((p.speed||0)*3.6)+' km/s');
    ac=`?dev&bak=${[x,y,x+d.x*20,y-d.z*20].map(y1).join()}`;ek('Mini oyun',oyun.on?oyun.id:D.S_ex?'sınav':'');ek('Açık ekran',S.map===2?'çanta':S.map===4?'telefon kamerası':S.map===true?'harita':S.map===3?'cep telefonu':S.tune?'garaj':D.paused||S.pz?'duraklatma':'');
    ek('Oyun saati',opt.mode==='free'&&opt.akis?yazi(zaman().s):'sabit')}
  ek('Gök',GOK[opt.sky]||opt.sky);ek('Yağmur',w.hava.r>.05?'%'+Math.round(w.hava.r*100):'yok');ek('Kalite',KAL[opt.quality]);ek('Kare hızı',D.frameAvg?Math.round(1000/D.frameAvg)+' FPS':'');
  ek('Ekran boyu',`${innerWidth}x${innerHeight}${PHONE?', dokunmatik düzen':''}`);ek('Adres eki',Q.toString()?'?'+Q:'');ek('Tarayıcı',navigator.userAgent);
  return{mod,bilgi:B,ac,hata:[...window.HATAB.L]}}

const el=(t,c,x)=>{const q=document.createElement(t);if(c)q.className=c;if(x)q.textContent=x;return q};
const kok=el('div'),dug=el('button','hbD',PHONE?'Hata':'Hata (K)'),kut=el('form','hbK'),not=el('input'),son=el('p','hbS');kok.id='htb';dug.type='button';dug.setAttribute('aria-label','Hata bildir');son.setAttribute('role','status');
{const s=el('button','go','Kaydet'),v=el('button','','Vazgeç'),a=el('div','hbA');v.type='button';v.onclick=()=>kapat();not.maxLength=300;not.placeholder='Boş bırakabilirsin';not.setAttribute('aria-label','Ne oldu?');not.autocomplete='off';a.append(s,v);kut.append(el('b','','Ne oldu?'),not,a,el('small','','Ekran görüntüsü ve yerin de kaydedilir. Depo herkese açık.'));kut.hidden=true;son.hidden=true;kut.setAttribute('role','dialog');kut.setAttribute('aria-label','Hata bildir')}
kok.append(dug,kut,son);
// kutudaki tuş ve dokunuşlar oyuna gitmez
for(const n of['keydown','keyup','pointerdown','pointerup','mousedown','touchstart','click','wheel'])kok.addEventListener(n,e=>e.stopPropagation());
let is=null,kilit=false,zam=0;
const soyle=t=>{son.textContent=t;son.hidden=false;clearTimeout(zam);zam=setTimeout(()=>son.hidden=true,4000)};
function ac(){if(is)return;kilit=!!document.pointerLockElement;son.hidden=true;const o=durum();
  is={o,r:goruntu(canvas,kok,()=>{if(oyun.full)return;dyn.begin();render(1/60);dyn.end()}).catch(e=>{console.warn('görüntü alınamadı',e);return''})};
  for(const k in keys)keys[k]=0;for(const k in kc)kc[k]=0;if(!net.play){D.dur=true;snd.mute(true);D.music?.hush(true);lec.hold(true)}unlock();not.value='';kut.hidden=false;not.focus()}
function kapat(){if(!is)return;is=null;kut.hidden=true;not.blur();dug.blur();if(D.dur){D.dur=false;D.last=performance.now();snd.mute(D.paused||S.state==='menu')}if(kilit)lock()}
dug.onclick=ac;kut.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();kapat()}};
kut.onsubmit=async e=>{e.preventDefault();const q=is;if(!q)return;const t=not.value.trim();kapat();soyle('Kaydediliyor');
  try{const r=await fetch('/hata-bildir',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...q.o,not:t,resim:await q.r})});if(!r.ok)throw new Error(r.status);soyle('Kaydedildi: hatalar/'+(await r.json()).ad)}catch(x){console.warn('hata kaydedilemedi',x);soyle('Kaydedilemedi, npm start penceresine bak')}};
window.HATAB.tus=e=>!is&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&kod(e.code)==='KeyK'&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&!document.querySelector('.bek')&&(ac(),true);
document.body.append(kok);
