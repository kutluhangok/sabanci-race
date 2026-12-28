// Oyun kolu: tuşlar, titreşim ve menülerde gezinme. Sürüş ve yürüme çubukları input.js ile onfoot.js içinde okunur
import {AY} from '../ayar.js';
import {D,S,foot,ski,opt} from './state.js';
export const kolBul=()=>[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected!==false)||null;
/** guc 0-1; kısa darbe. Ayardan kapatılabilir, desteklemeyen kolda sessizce geçer */
export function titre(guc,ms=140,ince=guc*.6){if(!AY.titresim||!(guc>.02))return;const a=kolBul()?.vibrationActuator;try{a?.playEffect?.('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:Math.min(1,guc),weakMagnitude:Math.min(1,ince)})?.catch?.(()=>{})}catch{}}
const PANEL=['#skr','#ayr','#plk','#kar','#mg','#ex','#tun','#cep','#cnt','#pause','#res','#map','#menu'];
const gorunur=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled&&getComputedStyle(e).visibility!=='hidden'};
/** en üstteki açık ekran: gezinme yalnız onun içinde kalır */
export function panel(){for(const s of PANEL){const e=document.querySelector(s);if(e&&!e.hidden&&e.getClientRects().length&&(s!=='#mg'||e.querySelector('.son,.trs')))return e}return null}
const L=p=>[...p.querySelectorAll('button,a[href],input')].filter(gorunur);
let son=null;
/** odağı yöne en yakın düğmeye taşı; sağa sola basınca önce aynı sıradakiler, sırada yoksa öbürleri */
export function git(p,dx,dy){const B=L(p);if(!B.length)return null;const o=p.contains(document.activeElement)&&B.includes(document.activeElement)?document.activeElement:B.includes(son)?son:null;let y=null;
  if(!o)y=B.find(b=>b.classList.contains('go'))||B[0];else{if(o.type==='range'&&dx){o.value=+o.value+dx*(+o.step||1)*5;o.dispatchEvent(new Event('input',{bubbles:true}));return o}
    const a=o.getBoundingClientRect(),ax=(a.left+a.right)/2,ay=(a.top+a.bottom)/2;let bd=1e9;for(const b of B){if(b===o)continue;const r=b.getBoundingClientRect(),X=(r.left+r.right)/2-ax,Y=(r.top+r.bottom)/2-ay,ile=dx?X*dx:Y*dy;if(ile<=2)continue;
      const yan=dx?Math.max(0,r.top-a.bottom,a.top-r.bottom):Math.max(0,r.left-a.right,a.left-r.right),d=ile+yan*3+(dx?Math.abs(Y):Math.abs(X))*.25+(dx&&yan?1e5:0);if(d<bd){bd=d;y=b}}}
  if(y){son=y;y.focus({preventScroll:true,focusVisible:true});y.scrollIntoView({block:'nearest'})}return y}
const once={};let tut=null,tt=0;
/** her karede: key oyunun tuş işlevi, geri açık paneli kapatır */
export function kol(dt,key,geri){const g=kolBul();if(!g)return;const b=i=>!!g.buttons[i]?.pressed,yeni=i=>{const n=b(i),o=once[i];once[i]=n;return n&&!o},E={};for(let i=0;i<16;i++)E[i]=yeni(i);
  const p=panel();if(p){const x=g.axes[0]||0,y=g.axes[1]||0,dx=b(15)||x>.6?1:b(14)||x<-.6?-1:0,dy=dx?0:b(13)||y>.6?1:b(12)||y<-.6?-1:0,k=dx+','+dy;
    if(!dx&&!dy)tut=null;else if(tut!==k){tut=k;tt=.38;git(p,dx,dy)}else if((tt-=dt)<0){tt=.11;git(p,dx,dy)}
    if(E[0]){const o=p.contains(document.activeElement)&&document.activeElement!==p?document.activeElement:son&&p.contains(son)&&gorunur(son)?son:null;if(o){const e=o.id;o.click();if(e&&!document.contains(o))son=document.getElementById(e)}else git(p,0,1)}
    if(E[1]||E[9]&&p.id!=='menu')geri(p);else if(E[9])L(p).find(b=>b.classList.contains('go'))?.click();return}
  if(D.MG||D.S_ex)return;const yaya=foot.on&&!S.pas;
  if(E[9])key('Escape');if(E[8]||E[12])key('KeyM');if(E[2])key('KeyE');if(E[3])key('KeyV');if(E[4])key('KeyF');if(E[1]&&!yaya&&!ski.on)key('KeyR');if(E[5]&&!yaya)key('KeyQ');if(E[13]&&yaya)key('KeyT');if(E[14])key('KeyX');if(E[15])key('KeyB')}
let rt=0;
/** sürerken yol ve kayma titreşimi */
export function yolTitre(dt){if((rt-=dt)>0)return;rt=.09;if(foot.on||S.state!=='race'||D.paused||!S.me)return;const p=S.me.p;if(p.speed<3||p.air)return;const cim=p.surf.filter(q=>q>1).length/4,ky=Math.max(0,Math.max(...p.slip)-.45);const v=cim*Math.min(1,p.speed/22)*.3+Math.min(.45,ky*.35);if(v>.05)titre(cim?v:0.02+v*.3,110,v)}
