// Saklı kaynaklar: video, özgün sayfa ve okuma penceresi. Liste ya da sayaç yoktur, bulan bulur.
import './kaynak.css';
import {el} from './oyun.js';import {PHONE,say} from '../device.js';
import {kaynak} from './kaynak-veri.js';
const dis=(u,t)=>{const a=el('a','kyd',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
const dug=(t,f,c='')=>{const b=el('button',c,t);b.onclick=f;return b};
/** arg: {id, son()} ; son: pencere kapanınca çağrılır */
export class Kaynak{
  constructor(O,arg){this.O=O;this.k=kaynak(arg.id);this.son=arg.son;this.video=!!(this.k.yt||this.k.gom);this.full=true}
  start(){const O=this.O,k=this.k;if(k.yt){O.snd.ctx&&O.snd.mute(true);this.sustu=1;this.izle()}else{O.snd.beep(420,.08);k.gom&&k.ozet?this.asli():this.oku()}}
  alt(...L){const s=el('div','kya');s.append(...L,dug(say('Kapat (Esc)','Kapat'),()=>this.O.close(),'go'));return s}
  kunye(){const k=this.k,s=el('div','kyk');s.lang='en';s.append(el('b','',k.ad),el('span','',k.kim+(k.dk?`, ${k.dk} min`:'')));return s}
  /** başka sitenin sayfasını pencerede aç */
  pencere(u,bek){const O=this.O,k=this.k,f=el('div','kyf'),s=el('div');s.append(f);if(navigator.onLine===false){f.append(el('p','','İnternet bağlantısı yok. Bağlanınca yeniden aç.'));return f}
    f.append(el('p','',bek));const i=this.i=el('iframe');i.title=k.ad;i.referrerPolicy='strict-origin-when-cross-origin';i.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';i.allowFullscreen=true;i.src=u;f.append(i);return f}
  /** pencereye tıklanınca klavye ona geçer; fare dışına çıkınca Esc yeniden oyuna gelsin */
  odak(s){if(!PHONE)s.onpointermove=e=>{if(e.target!==this.i&&document.activeElement===this.i){this.i.blur();window.focus()}}}
  izle(){const k=this.k,s=this.O.sheet(this.pencere(`https://www.youtube-nocookie.com/embed/${k.yt}?autoplay=1&rel=0&playsinline=1`,'Video açılıyor'),this.kunye(),this.alt(dis('https://www.youtube.com/watch?v='+k.yt,'YouTube\'da aç')));s.classList.add('kyv');this.odak(s)}
  asli(){const k=this.k,s=this.O.sheet(this.pencere(k.gom,'Sayfa açılıyor'),this.alt(dug('Summary',()=>this.oku()),dis(k.gom,'Yeni sekmede aç')));s.classList.add('kyv','kys');this.odak(s)}
  oku(){const k=this.k,m=el('div','kym');this.i=null;m.lang='en';if(k.abs)m.append(el('h3','','Abstract'),el('p','',k.abs));for(const[b,p]of k.ozet||[])m.append(el('h3','',b),el('p','',p));if(k.ozet)m.append(el('p','not',(k.not?k.not+' ':'')+'This is a summary written for the game, not the article itself.'));else if(k.not)m.append(el('p','not',k.not));
    const s=this.O.sheet(this.kunye(),m,this.alt(...(k.gom?[dug(k.gomAd,()=>this.asli())]:[]),dis(k.url,k.gom&&k.ozet?'Yeni sekmede aç':'Read the original')));s.classList.add('kyo');m.tabIndex=0}
  key(c,b){if(!b)return;const m=this.O.root.querySelector('.kym');if(m&&(c==='ArrowDown'||c==='ArrowUp'))m.scrollBy({top:c==='ArrowDown'?90:-90});else if(m&&(c==='KeyE'||c==='Enter'))this.O.close()}
  stop(){if(this.i)this.i.src='about:blank';const O=this.O;if(this.sustu&&O.snd.ctx)O.snd.mute(false);this.son?.()}
}
