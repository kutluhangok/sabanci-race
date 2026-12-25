// Yarış çizgisi, hız profili ve yapay zekâ sürücüsü
import {clamp,lerp,wrapDiff,rng} from '../core.js';
import {HAVA} from './physics.js';
let SIRA=0;const NO=new WeakMap(),c2=o=>{let k=NO.get(o);if(!k)NO.set(o,k=++SIRA);return k};
export function racingLine(T){
  const n=T.n,o=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n);for(let i=0;i<n;i++){lo[i]=-Math.max(.35,T.wl[i]-1.35);hi[i]=Math.max(.35,T.wr[i]-1.35)}
  const X=i=>T.x[i]-T.tz[i]*o[i],Z=i=>T.z[i]+T.tx[i]*o[i];
  for(let step=16;step>=1;step>>=1)for(let it=0;it<(step>1?260:140);it++)for(let i=0;i<n;i++){const a=(i+n-step)%n,b=(i+step)%n,mx=(X(a)+X(b))/2,mz=(Z(a)+Z(b))/2,d=(mx-T.x[i])*-T.tz[i]+(mz-T.z[i])*T.tx[i];o[i]=clamp(lerp(o[i],d,.5),lo[i],hi[i])}
  const k=new Float64Array(n);for(let i=0;i<n;i++){const a=(i+n-4)%n,b=(i+4)%n,x1=X(i)-X(a),z1=Z(i)-Z(a),x2=X(b)-X(i),z2=Z(b)-Z(i);k[i]=Math.atan2(x1*z2-z1*x2,x1*x2+z1*z2)/((Math.hypot(x1,z1)+Math.hypot(x2,z2))/2)}
  return{o,k,lo,hi,profile(mu,brake=8.6,vmax=78,soft=null){const v=new Float64Array(n);for(let i=0;i<n;i++){let q=0;for(let j=-2;j<=2;j++)q+=Math.abs(k[(i+j+n)%n])/5;v[i]=Math.min(vmax,Math.sqrt(mu*(soft?soft[i]:1)*(q>.09?.7:1)*9.81/Math.max(q,1e-4)))}
    for(let p=0;p<2;p++)for(let i=n-1;i>=0;i--){const j=(i+1)%n;v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*(brake*(soft?soft[i]:1)+9.81*T.g[i])*T.step))}return v}}
}
/** Rakiplerin huyu. atak: sollamaya ne kadar erken ve dar yerde girişir; mesafe: önündekine bıraktığı pay (m); hata: dakikada kaç kez freni kaçırır; salla: çizgiden sapması; viraj, duz: virajda ve düzlükte hız payı */
export const HUY={
  alper:{atak:1,mesafe:5.6,hata:.9,salla:.55,viraj:.985,duz:1.02},
  mete:{atak:.35,mesafe:8,hata:.1,salla:.25,viraj:1.005,duz:.985},
  onat:{atak:.7,mesafe:6.6,hata:1.8,salla:.95,viraj:1.02,duz:1},
  sakin:{atak:0,mesafe:11,hata:0,salla:.2,viraj:.9,duz:1}};
const YAN=2.55; // yan yana iki aracın merkezleri arasında istenen en az açıklık
export class Driver{
  constructor(car,T,line,skill,seed,huy=HUY.mete){this.c=car;this.T=T;this.l=line;this.h=huy;const v=this.v=line.profile(car.sp.mu*skill*.93*huy.viraj,7.6*skill,78,line.soft);for(let i=0;i<v.length;i++)if(Math.abs(line.k[i])<.004)v[i]*=huy.duz;this.skill=skill;this.off=0;this.want=0;this.r=rng(seed);this.t=0;this.wob=0;this.stuck=0;this.rubber=1;this.yan=0;this.hk=0;this.ht=8+this.r()*30}
  update(dt,cars,go){
    const c=this.c,T=this.T,n=T.n,h=this.h,l=this.l;const i=c.hint>=0?c.hint:(this.li??0);this.li=i;const at=m=>(i+Math.round(m/T.step))%n;
    if(!go){c.in.thr=0;c.in.brk=.4;c.in.steer=0;return}
    this.t-=dt;if(this.t<0){this.t=1.2+this.r()*2;this.wob=(this.r()-.5)*1.4*h.salla}
    // arada bir fren noktasını kaçırır: kısa süre fazla hızlı gelir, viraj dışına açılır
    this.hk=Math.max(0,this.hk-dt);if(h.hata&&(this.ht-=dt)<0){this.ht=60/h.hata*(.5+this.r());this.hk=1.3}
    // yolun ileride daralan yerine göre kullanılabilir genişlik
    let HL=-99,HR=99;for(const m of[0,10,20+c.speed*.5]){const j=at(m);HL=Math.max(HL,l.lo[j]-.35);HR=Math.min(HR,l.hi[j]+.35)}if(HR<HL)HL=HR=(HL+HR)/2;
    const s=i*T.step,d0=T.find(c.x,c.z,i)?.d??0,lo=l.o[i];let vmax=99,want=h.atak?this.wob:clamp(1.5,HL,HR)-lo+this.wob*.5,acil=0,on=null,od0=99;
    for(const o of cars){if(o===c||Math.abs(o.x-c.x)+Math.abs(o.z-c.z)>70)continue;const oi=o.T===T&&o.hint>=0?o.hint:(T.find(o.x,o.z,-1,{})?.i??-1);if(oi<0)continue;const ds=wrapDiff(oi*T.step,s,T.L);if(o.kor>.1&&!h.atak&&ds<0&&ds>-26&&Math.cos(o.psi-c.psi)>.3)this.yol=3.2; // arkadan korna çalındı: trafik sağa yanaşır
      if(ds<-5.2||ds>24+c.speed*.35)continue;const od=T.find(o.x,o.z,oi,{})?.d??0;
      if(Math.cos(o.psi-c.psi)<-.3&&o.speed>1){if(ds>0&&Math.abs(d0-od)<YAN){want=clamp(Math.max(1.6,od+YAN),HL,HR)-lo;acil=1;vmax=Math.min(vmax,7)}continue}
      if(Math.abs(ds)<5.2){const sep=d0-od,yon=Math.abs(sep)<.35?(lo>od?1:-1):Math.sign(sep),tg=clamp(od+yon*YAN,HL,HR);if(Math.abs(lo+want-od)<YAN||Math.sign(lo+want-od)!==yon){want=tg-lo;acil=1}
        // araya sığmıyorsa geride olan yol verir
        if((ds>.6||ds>-.6&&this.sonra(o))&&Math.abs(tg-od)<YAN-.25)vmax=Math.min(vmax,Math.max(3,o.speed-1.8));else if(ds>2.6&&Math.abs(sep)<1.95)vmax=Math.min(vmax,Math.max(3,o.speed-1))}
      else if(ds>0&&ds<od0){od0=ds;on={o,od,ds}}}
    if(on){const{o,od,ds}=on,sol=od-HL,sag=HR-od,yer=Math.max(sol,sag),hizli=c.speed>o.speed-1.5;
      // sollama: yanından geçecek yer varsa; atak sürücü daha erken ve daha dar yere girer
      const gir=yer>YAN-.1+(1-h.atak)*.9&&hizli&&h.atak>0&&ds<9+c.speed*(.18+.3*h.atak);
      if(gir&&!acil){if(!this.yan||Math.min(sol,sag)<YAN)this.yan=Math.min(sol,sag)>=YAN?(lo>od?1:-1):sag>sol?1:-1;want=clamp(od+this.yan*(YAN+.1),HL,HR)-lo}
      if(Math.abs(d0-od)<2.1||!gir){const pay=ds-h.mesafe;if(Math.abs(d0-od)<2.4)vmax=Math.min(vmax,Math.max(h.atak?2:0,o.speed+pay*(pay>0?.55:1)))}}
    else this.yan=0;
    if(this.yol>0){this.yol-=dt;if(!acil){want=HR-.1-lo;vmax=Math.min(vmax,7)}}
    // önünde duran oyuncuya kısa kısa korna çalar
    if(!h.atak){const b=on?.o.oyuncu&&c.speed<1?this.bek||0:0,k=b%4.5;c.kor=b>2.6&&(k<.22||k>.36&&k<.85)?1:0}
    const hz=acil?3.2:2.3;this.off+=clamp(want-this.off,-dt*hz,dt*hz);
    const la=5.5+c.speed*.36,j=(i+Math.round(la/T.step))%n,d=clamp(this.l.o[j]+this.off,this.l.lo[j]-.35,this.l.hi[j]+.35),px=T.x[j]-T.tz[j]*d,pz=T.z[j]+T.tx[j]*d;let e=Math.atan2(pz-c.z,px-c.x)-c.psi;e=Math.atan2(Math.sin(e),Math.cos(e));
    const cv=2*Math.sin(e)/Math.hypot(px-c.x,pz-c.z),del=Math.atan(cv*2.69*1.12),sp=c.speed,dm=Math.min(.60,Math.atan(2.69*c.sp.mu*9.81*1.12/Math.max(sp*sp,16))+.095);c.in.steer=clamp(del/dm*1.15,-1,1);
    const jv=(i+Math.round((2+sp*.10)/T.step))%n;let vt=Math.min(this.v[i],this.v[jv])*this.rubber*(this.hk?1.07:1)*Math.sqrt(HAVA.mu);vt=Math.min(vt,vmax);const dv=vt-c.vx;c.in.thr=dv>0?clamp(.25+dv*.45,0,1):0;c.in.brk=dv<-.6?clamp(-dv*.22,0,1):0;c.in.hb=0;if(Math.abs(e)>1.2)c.in.thr=Math.min(c.in.thr,.35);
    this.stuck=sp<1.5&&(vt>1.5||(this.bek=(this.bek||0)+dt)>14)?this.stuck+dt:0;if(sp>3)this.bek=0;if(this.stuck>2.6||c.hint<0||c.t.dist>16){this.stuck=0;this.reset(i)}
  }
  /** tam yan yana iki sürücüden hep aynı biri yol versin */
  sonra(o){return c2(this.c)>c2(o)}
  reset(i){const T=this.T,p=T.pos(i*T.step+2,this.l.o[i]);this.c.hint=Math.round(i+2/T.step)%T.n;this.c.place(p.x,p.z,Math.atan2(p.tz,p.tx));this.c.vx=8;this.off=0}
}
