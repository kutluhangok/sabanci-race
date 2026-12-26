// SuCourse girişi: telefona SMS ile altı haneli kod gelir, kod yazılınca kayıt sayfası açılır.
import './dogrula.css';
import {el} from './oyun.js';import {PHONE,say} from '../device.js';
const N=6,OMUR=45;
export class Dogrula{
  /** oy: Kayit oyunu (site(), O) ; bitti(): kod doğru */
  constructor(oy,bitti){this.oy=oy;this.O=oy.O;this.bitti=bitti;this.y='';this.t=0;this.gel=1.6;this.kod=null;this.kur()}
  kur(){const O=this.O,h=this.h=el('div','dgk');h.setAttribute('aria-label','Doğrulama kodu');for(let i=0;i<N;i++)h.append(el('i'));this.m=el('p','km','Telefonuna altı haneli bir kod gönderiyoruz.');const L=[el('h2','','Girişini doğrula'),this.m,h];
    const p=el('div','dgp');for(const n of['1','2','3','4','5','6','7','8','9','Sil','0','Yeni kod']){const b=el('button',n.length>1?'uz':'',n);b.onclick=()=>n==='Sil'?this.sil():n==='Yeni kod'?this.yeni():this.bas(n);if(n==='Yeni kod')this.yb=b;p.append(b)}L.push(p);if(!PHONE)L.push(el('p','dim','Rakamları klavyeden de yazabilirsin. Esc: çık'));this.oy.site(...L);
    // telefon: ekranın sağ altından çıkar
    const t=this.tel=el('div','dgt');t.append(el('small','','Şimdi'),el('b','','SuCourse'),el('span'));t.setAttribute('role','status');O.root.append(t);this.ciz()}
  yeni(){if(this.gel>0||this.tm)return;this.tel.classList.remove('on');this.gel=1.4;this.kod=null;this.y='';this.de('Yeni kod yolda.');this.ciz()}
  gonder(){let k;do k=String(100000+Math.floor(Math.random()*900000));while(k===this.eski);this.kod=this.eski=k;this.t=0;this.tel.lastChild.textContent=`Doğrulama kodun: ${k.slice(0,3)} ${k.slice(3)}. Kimseyle paylaşma.`;this.tel.classList.add('on');this.de('Kod telefonuna geldi.');this.O.snd.beep(880,.06);setTimeout(()=>this.O.on&&this.O.snd.beep(1320,.09),110);navigator.vibrate?.(60)}
  de(t){this.m.textContent=t}
  bas(d){if(this.tm||this.y.length>=N)return;if(!this.kod){this.de('Kod daha gelmedi, telefonuna bak.');return}this.y+=d;this.O.snd.beep(700,.03);this.ciz();if(this.y.length===N)this.bak()}
  sil(){if(this.tm)return;this.y=this.y.slice(0,-1);this.ciz()}
  bak(){if(this.y===this.kod){this.tm=.7;this.h.classList.add('ok');this.de('Doğrulandı, kayıt sayfası açılıyor.');this.tel.classList.remove('on');this.O.snd.beep(990,.12)}else{this.y='';this.h.classList.remove('no');void this.h.offsetWidth;this.h.classList.add('no');this.de('Kod yanlış. Telefondaki kodu yeniden yaz.');this.O.snd.beep(190,.18);this.ciz()}}
  ciz(){[...this.h.children].forEach((q,i)=>{q.textContent=this.y[i]||'';q.className=i===this.y.length?'im':''});this.yb.disabled=this.gel>0}
  key(c,b){if(!b)return;const m=/^(?:Digit|Numpad)(\d)$/.exec(c);if(m)this.bas(m[1]);else if(c==='Backspace')this.sil()}
  step(dt){if(this.tm){if((this.tm-=dt)<=0){this.tel.remove();this.bitti()}return}if(this.gel>0){if((this.gel-=dt)<=0){this.gonder();this.ciz()}return}
    if(this.kod&&(this.t+=dt)>OMUR){this.kod=null;this.y='';this.gel=1.4;this.tel.classList.remove('on');this.de('Kodun süresi doldu, yenisi yolda.');this.ciz()}}
}
