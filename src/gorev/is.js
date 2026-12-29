// Kısa işlerin kuralları: derse yetişme, kuryelik, drift ve kaz kaçışı. Aynı anda tek iş sürer, motor (motor.js) her karede yürütür.
// Yalnız hesap: ekrana olay() ile haber verir (is-ekran.js çizer). Veri: isler.js. Kaldığın yer kaydındaki biçimi: sakla()
import {carpan} from '../denge.js';
import {ara} from '../devam.js';
import {kayma} from '../stil/kayma.js';
const karis=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(v=>v[1]),sn=t=>Math.max(0,Math.ceil(t))+' sn',say=v=>Math.round(v).toLocaleString('tr');

class Is{
  n=0;
  /** g: iş (isler.js), m: motor */
  constructor(g,m){this.g=g;this.m=m;this.d=m.dunya;this.t=this.top=g.sure}
  haber(ad,b={}){this.m.olay(ad,{is:this,...b})}
  /** iş kurulunca bir kez; false: şimdi başlayamaz */
  hazir(){return true}
  /** başladığı duyurulduktan sonra */
  basla(){}
  /** bitince de bırakılınca da */
  kapan(){}
  sakla(){return{id:this.g.id,t:+this.t.toFixed(1)}}
}

/** sırayla gidilen duraklar: her birinin kendi süresi var, yetişilemeyen durak kaybedilir ama iş sürer */
class Durak extends Is{
  pt=0;R=[];para=0;
  hazir(){const[A,B]=this.g.havuz,L=karis(A).slice(0,this.g.kac),K=B&&karis(B);this.L=L.map((v,i)=>K?[v,...K[i]]:v);return true}
  basla(){this.sira()}
  sira(){const q=this.L[this.n],s=this.g.sure;if(!q){this.m.isBitti(this.pt);return}const h=this.g.hedef(q),y=this.m.yer(h),p=this.d.kisi();this.h={...h,x:y.x,y:y.y,ad:h.ad||h.yer,r:Math.min(30,Math.max(13,y.R*.62))};
    this.t=this.top=this.d.uzaklik(p,y,s.yol)/s.hiz+s.ek;this.haber('isHedef')}
  /** k: 0..1 kalan süre payı, −1 geç kaldı */
  puan(k){const m=100/this.L.length;this.pt+=k<0?0:m*(.62+.38*Math.min(1,k/.4));this.n++;this.R.push(k>=0)}
  step(dt){this.t-=dt;const h=this.h,g=this.g,p=this.d.kisi(),v=h.oda?this.d.oda(p.x,p.y)?.id===h.oda:Math.hypot(p.x-h.x,p.y-h.y)<h.r&&p.hiz<g.yavas;
    if(v){const k=this.t/this.top,b=g.para?Math.round((g.para[0]+Math.max(0,k)*(g.para[1]-g.para[0]))*carpan(this.m.store,g.id)):0;this.para+=b;this.haber('isVardi',{para:b,satir:this.L[this.n]});this.puan(k);this.sira()}
    else if(this.t<=0){this.haber('isGecti');this.puan(-1);this.sira()}}
  yazi(){return[this.h.yaz,`${this.n+1} / ${this.L.length} · ${sn(this.t)}`]}
  sonuc(k,ek){const n=this.R.filter(Boolean).length,s=`${n} / ${this.L.length} ${this.g.birim}`;return this.para?[`${k.h} · ${this.para} ₺ kazandın`,`${s}, ${ek}`]:[`${k.h} · ${s}`,ek]}
  sakla(){return{...super.sakla(),top:+this.top.toFixed(1),L:this.L,n:this.n,pt:+this.pt.toFixed(1),R:this.R,para:this.para}}
  /** kayıttaki duraklar hâlâ varsa o duraktan; L satırı: havuzdaki satırın kendisi ya da [yer, yük...] */
  yukle(o){const{L,n}=o,[A,B]=this.g.havuz,ad=v=>B?v:v[0],D=A.filter(v=>this.m.yer(this.g.hedef(B?[v]:v))).map(ad);
    if(!Array.isArray(L)||L.length!==this.g.kac||!L.every(q=>Array.isArray(q)&&D.includes(q[0])&&q.slice(1).every(s=>typeof s==='string'))||!(Number.isInteger(n)&&n>=0&&n<L.length))return false;
    Object.assign(this,{L,n,pt:ara(o.pt,0,100),R:(Array.isArray(o.R)?o.R:[]).slice(0,n).map(Boolean),para:ara(o.para,0,(this.g.para?.[1]||0)*n)});return true}
  surdur(o){this.sira();this.top=ara(o.top,10,900,this.top);this.t=ara(o.t,5,this.top,this.top);const[a,b]=this.g.surdu;this.haber('isSurdu',{yazi:[a,`${this.n+1}. ${b} devam, ${sn(this.t)}`]})}
}

/** süre dolana kadar kayma puanı: uzayan zincir çarpanı büyütür, sert çarpma zinciri koparır. ham: hesaba geçen, zin: süren zincir */
class Drift extends Is{
  ham=0;zin=0;zt=0;bos=0;carp=1;en=0;v0=0;w=2.2;
  basla(){this.d.araba().kay=1}
  kapan(){this.d.araba().kay=0}
  banka(){const k=this.zin*this.carp;this.ham+=k;this.en=Math.max(this.en,k);this.zin=0;return k}
  step(dt){const p=this.d.araba(),k0=kayma(p,dt),v=p.speed;if(this.d.ayak().on){this.m.isBirak('Arabadan indin');return}if(this.w>0){this.w-=dt;this.v0=v;return}
    this.t-=dt;if(this.v0-v>4.2){if(this.zin>60)this.haber('zincirKoptu');this.zin=0;this.carp=1;this.zt=0}this.v0=v;
    if(k0>0){this.zt+=dt;this.bos=0;this.carp=Math.min(4,1+Math.floor(this.zt/1.5)*.5);this.zin+=k0}else if(this.zin>0&&(this.bos+=dt)>.9){if(this.banka()>400)this.haber('zincirBitti');this.carp=1;this.zt=0}
    if(this.t<=0){this.banka();this.m.isBitti(this.ham/this.g.tam*100)}}
  yazi(){return[say(this.ham),this.zin>1?`+${say(this.zin*this.carp)}  x${this.carp.toFixed(1).replace('.',',')}`:sn(this.t)]}
  sonuc(k,ek){return[`${k.h} · ${say(this.ham)}`,`En uzun zincir ${say(this.en)}, ${ek}`]}
  sakla(){return{...super.sakla(),ham:Math.round(this.ham),en:Math.round(this.en)}}
  yukle(){return!this.d.ayak().on}
  surdur(o){this.haber('isBasladi');this.basla();this.t=ara(o.t,5,60,60);this.ham=ara(o.ham,0,1e6);this.en=ara(o.en,0,1e6)}
}

/** kazlar kovalar, süre boyunca kaçılır */
class Kaz extends Is{
  gag=0;sv=0;
  hazir(){const p=this.d.kisi();this.H=this.d.kazlar.kovala(p.x,-p.y,5);return this.H.length>0}
  kapan(){this.d.kazlar.dur()}
  step(dt){const f=this.d.ayak(),g=this.g,k=1-this.t/this.top;if(!f.on){this.m.isBirak('Arabaya sığındın');return}if(this.d.oda(f.x,-f.z)){this.m.isBirak('İçeri sığındın');return}
    this.t-=dt;this.sv-=dt;for(const q of this.H){const K=q.kov;if(!K)continue;K.x=f.x+f.vx*.25;K.z=f.z+f.vz*.25;K.v=g.hiz[0]+(g.hiz[1]-g.hiz[0])*k;const dx=f.x-q.x,dz=f.z-q.z,d=Math.hypot(dx,dz);
      if(d<.8&&K.bek<=0&&this.sv<=0&&K.uc<.5){K.bek=1.7;this.sv=1.6;this.gag++;f.vx+=dx/(d||1)*4;f.vz+=dz/(d||1)*4;this.haber('gaga')}}
    if(this.gag>=g.hak)this.m.isBitti(20+k*38);else if(this.t<=0)this.m.isBitti(100-this.gag*17)}
  yazi(){return['Kazlar peşinde',`${this.gag} / ${this.g.hak} gaga · ${sn(this.t)}`]}
  sonuc(k,ek){return[`${k.h} · ${this.gag>=this.g.hak?'Göl kazların':'Kazlar pes etti'}`,`${this.gag?`${this.gag} kez gagalandın`:'Hiç gagalanmadın'}, ${ek}`]}
  sakla(){return null} // kazların yeri kayıtta yok
}
export const TUR={durak:Durak,drift:Drift,kaz:Kaz};

/** kaza fazla yaklaşıp oyalanan yayayı kazlar fark eder. bek: yeniden kızmalarına kalan süre */
export class KazNobeti{
  bek=0;kt=0;ks=0;
  /** true: kovalama başlasın */
  step(dt,d){const f=d.ayak();if(!f.on||f.ride||this.bek>0||d.mesgul()||!d.kazlar)return false;if((this.kt+=dt)<.2)return false;this.kt=0;this.ks=d.kazlar.dibinde(f.x,f.z)?this.ks+.2:0;if(this.ks<.4)return false;this.ks=0;return true}
}
