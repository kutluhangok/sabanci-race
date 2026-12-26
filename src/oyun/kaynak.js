// Saklı kaynaklar: video penceresi, okuma sayfası ve bulunanların listesi
import './kaynak.css';
import {el} from './oyun.js';import {PHONE,say} from '../device.js';
import {KAYNAK,kaynak} from './kaynak-veri.js';
/** bulunan kaynakların kimlikleri, kayıt anahtarı: kaynak */
export const bulunan=store=>store.get('kaynak',[]).filter(kaynak);
const dis=(u,t)=>{const a=el('a','kyd',t);a.href=u;a.target='_blank';a.rel='noopener noreferrer';return a};
const dug=(t,f,c='')=>{const b=el('button',c,t);b.onclick=f;return b};
/** arg: {id, son()} ; son: pencere kapanınca çağrılır */
export class Kaynak{
  constructor(O,arg){this.O=O;this.k=kaynak(arg.id);this.son=arg.son;this.video=this.full=!!this.k.yt}
  start(){const O=this.O,k=this.k,L=bulunan(O.store);this.yeni=!L.includes(k.id);if(this.yeni){L.push(k.id);O.store.set('kaynak',L)}this.n=L.length;if(k.yt){O.snd.ctx&&O.snd.mute(true);this.izle()}else{O.snd.beep(420,.08);this.oku()}}
  alt(u,t){const s=el('div','kya'),q=el('span','',(this.yeni?'Yeni kaynak. ':'')+`${this.n} / ${KAYNAK.length}`);s.append(q,dug('Kaynaklar',()=>this.liste()),dis(u,t),dug(say('Kapat (Esc)','Kapat'),()=>this.O.close(),'go'));return s}
  kunye(){const k=this.k,s=el('div','kyk');s.append(el('small','',k.yer),el('b','',k.ad),el('span','',k.kim+(k.dk?`, ${k.dk} dakika`:'')));return s}
  izle(){const O=this.O,k=this.k,f=el('div','kyf'),u='https://www.youtube.com/watch?v='+k.yt,s=O.sheet(f,this.kunye(),this.alt(u,'YouTube\'da aç'));s.classList.add('kyv');
    if(navigator.onLine===false){f.append(el('p','','İnternet bağlantısı yok. Bağlanınca yeniden aç.'));return}
    f.append(el('p','','Video açılıyor'));const i=this.i=el('iframe');i.title=k.ad;i.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';i.allowFullscreen=true;i.referrerPolicy='strict-origin-when-cross-origin';i.src=`https://www.youtube-nocookie.com/embed/${k.yt}?autoplay=1&rel=0&playsinline=1`;f.append(i);
    // oynatıcıya tıklanınca klavye ona geçer; fare dışına çıkınca Esc yeniden oyuna gelsin
    if(!PHONE)s.onpointermove=e=>{if(e.target!==i&&document.activeElement===i){i.blur();window.focus()}}}
  oku(){const O=this.O,k=this.k,m=el('div','kym');for(const p of k.ozet)m.append(el('p','',p));if(k.not)m.append(el('p','not',k.not));const s=O.sheet(this.kunye(),m,this.alt(k.url,'Aslını oku'));s.classList.add('kyo')}
  liste(){const O=this.O;this.i=null;kaynakSayfa(s=>O.root.replaceChildren(s),O.store,()=>O.close(),id=>{O.close(true);O.kaynakAc(id)})}
  key(c,b){if(b&&!this.video&&(c==='KeyE'||c==='Enter'))this.O.close()}
  stop(){if(this.i)this.i.src='about:blank';const O=this.O;if(this.video&&O.snd.ctx)O.snd.mute(false);this.son?.()}
}
/** bulunanlar listesi; ac: bulunanı yeniden açar, yoksa yalnız okunur */
export function kaynakSayfa(koy,store,kapat,ac){const L=new Set(bulunan(store)),s=el('div','sheet kyl'),h=el('div','mgh');h.append(el('b','','Kaynaklar'),el('span','mgr',`${L.size} / ${KAYNAK.length}`),dug('Kapat',kapat,'mgx'));const t=el('div','kyt');
  for(const k of KAYNAK){const v=L.has(k.id),r=el('div',v?'':'yok');r.append(el('b','',v?k.ad:'???'),el('span','',v?`${k.yer}. ${k.kim}`:''));if(v&&ac)r.append(dug(k.yt?'İzle':'Oku',()=>ac(k.id)));t.append(r)}
  s.append(h,t);koy(s)}
