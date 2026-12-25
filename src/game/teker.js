// Hareket tekerleği: G basılıyken açılır, bırakınca seçilen hareket oynar. Dokunmatikte düğmeye basıp kaydırılır ya da dokunulur.
import '../teker.css';
import {HAREKET,OBEK} from '../anim.js';
import {PHONE} from '../device.js';
import {kolBul} from './kol.js';
import {S,D,foot,ski,snd} from './state.js';
let kok=null,sayfa=0,sec=-1,x=0,y=0,t0=0,kalici=false,son=0,kolda=false;
export const tekerAcik=()=>!!kok&&!kok.hidden;
const olur=()=>foot.on&&!foot.air&&!foot.ride&&!S.pas&&!ski.on&&S.state==='race'&&!S.map&&!S.pz&&!D.paused&&!D.MG&&!D.S_ex&&!foot.pl;
function kur(){kok=document.createElement('div');kok.id='tkr';kok.hidden=true;kok.setAttribute('role','menu');const P=(r,a)=>(50+r*Math.sin(a)).toFixed(2)+' '+(50-r*Math.cos(a)).toFixed(2);let s='',e='';
  for(let i=0;i<8;i++){const a=i*Math.PI/4,b=Math.PI/8-.018;s+=`<path role="menuitem" data-i="${i}" d="M${P(50,a-b)}A50 50 0 0 1 ${P(50,a+b)}L${P(19,a+b)}A19 19 0 0 0 ${P(19,a-b)}Z"/>`;e+=`<span style="left:${50+35*Math.sin(a)}%;top:${50-35*Math.cos(a)}%"></span>`}
  kok.innerHTML=`<div class="d"><svg viewBox="0 0 100 100">${s}</svg>${e}<div class="or"><b></b><i></i><div>${OBEK.map((o,i)=>`<button type="button" data-s="${i}" aria-label="${o}"></button>`).join('')}</div></div></div>`;document.body.append(kok);
  kok.addEventListener('pointerdown',v=>{if(!kalici)return;v.preventDefault();const b=v.target.closest('[data-s]'),p=v.target.closest('[data-i]');if(b){sayfa=+b.dataset.s;sec=-1;ciz()}else{sec=p?+p.dataset.i:-1;kapa(sec>=0)}})}
function ciz(){kok.querySelectorAll('.d>span').forEach((e,i)=>e.textContent=HAREKET[sayfa*8+i][0]);kok.querySelectorAll('path').forEach((e,i)=>{e.classList.toggle('on',i===sec);e.setAttribute('aria-label',HAREKET[sayfa*8+i][0])});kok.querySelectorAll('[data-s]').forEach((e,i)=>e.classList.toggle('on',i===sayfa));kok.querySelector('b').textContent=OBEK[sayfa];kok.querySelector('i').textContent=PHONE?'Noktalar: sayfa':kolda?'Yön tuşları: sayfa':'Tekerlek: sayfa'}
const yon=()=>{const o=sec;sec=Math.hypot(x,y)>26?(Math.round(Math.atan2(x,-y)/(Math.PI/4))+8)%8:-1;if(o!==sec){ciz();if(sec>=0)snd.beep(520,.02)}};
export function tekerAc(){if(tekerAcik()||!olur())return false;if(!kok)kur();x=y=0;sec=-1;kalici=false;kok.classList.remove('dok');t0=performance.now();kok.hidden=false;ciz();return true}
/** kapat; oyna: seçileni başlat. Seçmeden kısa dokunuş son hareketi yineler */
export function kapa(oyna){if(!tekerAcik())return;kok.hidden=true;kolda=false;if(!oyna||!olur())return;if(sec<0&&!son)return;if(sec<0&&(PHONE||performance.now()-t0>260))return;son=sec<0?son:sayfa*8+sec+1;foot.emote(son)}
/** fare hareketi: seçim yönü */
export function tekerFare(dx,dy){if(!tekerAcik())return false;x+=dx;y+=dy;const d=Math.hypot(x,y);if(d>90){x*=90/d;y*=90/d}yon();return true}
const cevir=n=>{sayfa=(sayfa+n+OBEK.length)%OBEK.length;ciz()};
if(!PHONE)addEventListener('wheel',e=>{if(!tekerAcik())return;e.preventDefault();cevir(e.deltaY>0?1:-1)},{passive:false});
/** dokunmatik düğme: basıp kaydırınca bırakınca oynar, kısa dokununca açık kalır */
export function tekerDugme(b){let p=null,ax=0,ay=0;b.addEventListener('pointerdown',e=>{e.preventDefault();if(tekerAcik()){kapa(false);return}if(!tekerAc())return;p=e.pointerId;ax=e.clientX;ay=e.clientY;try{b.setPointerCapture(p)}catch{}});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==p)return;x=e.clientX-ax;y=e.clientY-ay;yon()});for(const n of['pointerup','pointercancel'])b.addEventListener(n,e=>{if(e.pointerId!==p)return;p=null;if(n==='pointerup'&&sec<0){kalici=true;kok.classList.add('dok')}else kapa(n==='pointerup')})}
/** oyun kolu: R1 basılıyken sağ çubukla seçilir, yön tuşlarıyla sayfa değişir */
let r1=false,yo=0;export function tekerKol(){const g=kolBul();if(!g)return;const b=!!g.buttons[5]?.pressed;if(b&&!r1&&foot.on&&tekerAc()){kolda=true;ciz()}if(kolda&&tekerAcik()){const X=g.axes[2]||0,Y=g.axes[3]||0;if(Math.hypot(X,Y)>.45){x=X*90;y=Y*90;yon()}const q=(g.buttons[15]?.pressed?1:0)-(g.buttons[14]?.pressed?1:0);if(q&&q!==yo)cevir(q);yo=q;if(!b)kapa(true)}r1=b}
/** hareket sürerken tekerlek açılamaz olduysa (harita, duraklatma, arabaya binme) kaldır */
export function tekerBak(){tekerKol();if(tekerAcik()&&!olur())kapa(false)}
