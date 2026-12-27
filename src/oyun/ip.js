// Circus: iki ağacın arasındaki ipte yürü. Denge kuralları ip-kural.js'te, ip ve cambazlar src/world/kulupler.js'te.
import './salon.css';
import {el,pick} from './oyun.js';import {PHONE,say} from '../device.js';import {A,HELD} from '../world/people.js';import {devral} from './spor-durus.js';import {IP} from '../world/kulupler.js';import {Denge,YOL} from './ip-kural.js';
const W=720,H=96;
export class Ip{
  /** k: {uc: 0 ya da 1, hangi ağaçtan başlanıyor} */
  constructor(O,k){this.O=O;this.uc=k?.uc?1:0;this.free=true}
  start(){const O=this.O,f=O.foot;this.p=f.p;this.gz=f.p.hide;this.p.f&=~HELD;devral(this.p);this.g=new Denge(IP.L-1.5);this.i={};this.w=1.4;this.T=0;this.dus=0;this.son=0;this.sy=0;IP.oyuncu=this;f.vx=f.vz=0;f.ride={on:true,camera:(c,dt)=>this.kamera(c,dt)};
    this.ms=el('p','ip bkm','Kollarını aç, karşı ağaca yürü');this.ms.setAttribute('aria-live','polite');const c=this.c=el('canvas','gyc');c.width=W*2;c.height=H*2;c.style.width=PHONE?'44vw':'min(560px,60vw)';this.c2=c.getContext('2d');O.root.append(...(PHONE?[c,this.ms]:[this.ms,c]));/* telefonda düğmeler altta, gösterge üstte */
    if(PHONE){const d=el('div','pd gyd');d.append(O.btn('Sola','KeyA'),O.btn('Yürü','KeyW','go'),O.btn('Sağa','KeyD'));O.root.append(d,O.quit())}else O.root.append(el('p','ip','W: yürü · A ve D: ters yana yaslan · Esc: çık'));O.cut();this.koy(0);this.ciz()}
  stop(){const O=this.O,f=O.foot;IP.oyuncu=null;devral(this.p);this.p.hide=this.gz;f.ride=null;const u=this.son?IP.L-.75:Math.min(IP.L-.75,Math.max(.75,this.g.x+.75)),q=IP.at(this.uc?IP.L-u:u,this.dus?this.yan*1.0:1.0),a=-(IP.yon+(this.uc?Math.PI:0));Object.assign(f,{x:q[0],z:-q[1],y:IP.zemin(q),vx:0,vz:0,vy:0,air:0,cy:undefined,d:undefined,yaw:a,a,pitch:.12});f.put();O.crowd.dirty=true;O.cut()}
  key(c,b){const k={KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',KeyW:'w',ArrowUp:'w',Space:'w'}[c];if(k)this.i[k]=b}
  yaz(t,s=1.4){this.ms.textContent=t;this.mt=s}
  step(dt){dt=Math.min(dt,.05);this.T+=dt;if((this.mt=(this.mt??1.8)-dt)<0&&this.ms.textContent)this.ms.textContent='';
    if(this.w>0){this.w-=dt;this.koy(dt);this.ciz();return}
    if(this.dus){this.dt+=dt;this.koy(dt);if(this.dt>1.5)this.bitir(false);return}
    if(this.son){this.st+=dt;this.koy(dt);if(this.st>1.3)this.bitir(true);return}
    const g=this.g,o=g.x,r=g.adim(dt,(this.i.d?1:0)-(this.i.a?1:0),!!this.i.w);if((g.x/.42|0)!==(o/.42|0))this.O.snd.foot?.(3,.22);
    if(!this.uy&&Math.abs(g.d)>.66){this.uy=1;this.yaz(g.d>0?'Sola yaslan':'Sağa yaslan',.7)}else if(Math.abs(g.d)<.35)this.uy=0;
    if(r==='dus'){this.dus=1;this.dt=0;this.yan=g.d>0?-1:1;this.yaz('Düştün',1.4);this.O.snd.cal('hata')}else if(r==='son'){this.son=1;this.st=0;this.yaz('Karşıya geçtin',1.3);this.O.snd.cal('alkis');IP.alkis=4}
    this.koy(dt);this.ciz()}
  bitir(ok){const g=this.g,s=g.puan(ok),n=g.x.toFixed(1).replace('.',',');this.O.finish({s,h:ok?s>=93?'Ekip seni kadroya aldı':'Karşıya geçtin':'Çimen yumuşakmış',p:[ok?`${n} metre, ${g.t.toFixed(0)} saniye.`:`${n} metre yürüdün, ${(g.L-g.x).toFixed(1).replace('.',',')} metre kalmıştı.`,ok?s>=93?'İp senden daha çok sallandı.':'Daha dik durursan puanın artar.':pick(['Karşıya bak, ayağına değil.','Yana kaçınca hemen ters yana yaslan.'])]})}
  /** ip üstündeki yer: düşünce yana ve aşağı iner */
  koy(dt){const p=this.p,g=this.g,u=g.x+.75,t=this.dus?Math.min(1,this.dt/.45):0,U=this.uc?IP.L-u:u,s=this.dus?this.yan*(this.uc?-1:1)*.75*t:0,q=IP.at(U,s),z=IP.zemin(q);p.x=p.hx=q[0];p.z=p.hz=-q[1];p.a=p.ca=IP.yon+(this.uc?Math.PI:0);p.y=this.dus?Math.max(z,IP.kot(U,U)-t*t*(IP.kot(U,U)-z)):IP.kot(U,U);p.hide=false;p.hiz=0;p.ind=false;p.f&=~HELD;p.an=this.dus&&t>=1?A.IDLE:A.IP;p.yol=g.x;p.ev=g.d;IP.yuk=U;this.O.crowd.dirty=true}
  kamera(cam,dt){const g=this.g,u=g.x+.75,U=this.uc?IP.L-u:u,y=this.uc?-1:1,a=IP.at(U-y*2.9,-y*2.7),b=IP.at(U+y*1.5,0),z=IP.zemin(IP.at(U,0));cam.up.set(0,1,0);cam.position.set(a[0],Math.max(IP.zemin(a)+.4,z+2.0),-a[1]);cam.lookAt(b[0],z+1.62,-b[1]);cam.fov=54;cam.updateProjectionMatrix()}
  /** denge göstergesi ve yol */
  ciz(){const g=this.c2,q=this.g,X=v=>W/2+v*(W/2-46);g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);g.fillStyle='rgba(12,15,18,.82)';g.beginPath();g.roundRect(0,0,W,H,14);g.fill();g.fillStyle='rgba(255,90,74,.75)';g.fillRect(X(-1),26,X(1)-X(-1),22);g.fillStyle='rgba(255,210,26,.8)';g.fillRect(X(-.72),26,X(.72)-X(-.72),22);g.fillStyle='#2fd07a';g.fillRect(X(-.36),26,X(.36)-X(-.36),22);
    const x=X(Math.max(-1,Math.min(1,q.d)));g.fillStyle='#fff';g.strokeStyle='#0b0d0f';g.lineWidth=3;g.beginPath();g.roundRect(x-6,17,12,40,4);g.stroke();g.fill();
    g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.roundRect(X(-1),72,X(1)-X(-1),8,4);g.fill();g.fillStyle='#ffd21a';g.beginPath();g.roundRect(X(-1),72,Math.max(8,(X(1)-X(-1))*q.x/q.L),8,4);g.fill()}
}
