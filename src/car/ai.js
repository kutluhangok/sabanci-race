// Yarış çizgisi, hız profili ve yapay zekâ sürücüsü
import {clamp,lerp,wrapDiff,rng} from '../core.js';
export function racingLine(T){
  const n=T.n,o=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n);for(let i=0;i<n;i++){lo[i]=-Math.max(.35,T.wl[i]-1.35);hi[i]=Math.max(.35,T.wr[i]-1.35)}
  const X=i=>T.x[i]-T.tz[i]*o[i],Z=i=>T.z[i]+T.tx[i]*o[i];
  for(let step=16;step>=1;step>>=1)for(let it=0;it<(step>1?260:140);it++)for(let i=0;i<n;i++){const a=(i+n-step)%n,b=(i+step)%n,mx=(X(a)+X(b))/2,mz=(Z(a)+Z(b))/2,d=(mx-T.x[i])*-T.tz[i]+(mz-T.z[i])*T.tx[i];o[i]=clamp(lerp(o[i],d,.5),lo[i],hi[i])}
  const k=new Float64Array(n);for(let i=0;i<n;i++){const a=(i+n-4)%n,b=(i+4)%n,x1=X(i)-X(a),z1=Z(i)-Z(a),x2=X(b)-X(i),z2=Z(b)-Z(i);k[i]=Math.atan2(x1*z2-z1*x2,x1*x2+z1*z2)/((Math.hypot(x1,z1)+Math.hypot(x2,z2))/2)}
  return{o,k,lo,hi,profile(mu,brake=8.6,vmax=78,soft=null){const v=new Float64Array(n);for(let i=0;i<n;i++){let q=0;for(let j=-2;j<=2;j++)q+=Math.abs(k[(i+j+n)%n])/5;v[i]=Math.min(vmax,Math.sqrt(mu*(soft?soft[i]:1)*(q>.09?.7:1)*9.81/Math.max(q,1e-4)))}
    for(let p=0;p<2;p++)for(let i=n-1;i>=0;i--){const j=(i+1)%n;v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*(brake*(soft?soft[i]:1)+9.81*T.g[i])*T.step))}return v}}
}
export class Driver{
  constructor(car,T,line,skill,seed){this.c=car;this.T=T;this.l=line;this.v=line.profile(car.sp.mu*skill*.93,7.6*skill,78,line.soft);this.skill=skill;this.off=0;this.want=0;this.r=rng(seed);this.t=0;this.wob=0;this.stuck=0;this.rubber=1}
  update(dt,cars,go){
    const c=this.c,T=this.T,n=T.n;const i=c.hint>=0?c.hint:(this.li??0);this.li=i;const HL=this.l.lo[i]-.35,HR=this.l.hi[i]+.35;if(!go){c.in.thr=0;c.in.brk=.4;c.in.steer=0;return}
    this.t-=dt;if(this.t<0){this.t=1.2+this.r()*2;this.wob=(this.r()-.5)*.7}
    // önündeki araçtan kaçın / solla
    let slow=1,block=null,bd=99;const s=i*T.step,d0=T.find(c.x,c.z,i)?.d??0;for(const o of cars){if(o===c||Math.abs(o.x-c.x)+Math.abs(o.z-c.z)>70)continue;const oi=o.T===T?o.hint:(T.find(o.x,o.z,-1,{})?.i??-1);if(oi<0)continue;const ds=wrapDiff(oi*T.step,s,T.L);if(ds>-3.5&&ds<22+c.speed*.35&&ds<bd){const od=T.find(o.x,o.z,oi,{})?.d??0;if(ds>3||Math.abs(od-d0)>1){bd=ds;block={o,od,ds}}}}
    const lo=this.l.o[i];let want=this.wob;if(block&&(c.speed>block.o.speed-1.5||block.ds<5)){const room=block.od>(HL+HR)/2?-1:1,side=Math.abs(block.od)<.8?(lo>block.od?1:-1):room;const tgt=clamp(block.od+side*2.3,HL,HR);const mine=lo+this.off;if(Math.abs(mine-block.od)<2.1||block.ds<4)want=tgt-lo;if(block.ds<8&&block.ds>2.5&&Math.abs(d0-block.od)<1.75)slow=clamp((block.o.speed-.5+block.ds*.25)/Math.max(c.speed,1),.55,1)}
    this.off+=clamp(want-this.off,-dt*2.3,dt*2.3);
    const la=5.5+c.speed*.36,j=(i+Math.round(la/T.step))%n,d=clamp(this.l.o[j]+this.off,this.l.lo[j]-.35,this.l.hi[j]+.35),px=T.x[j]-T.tz[j]*d,pz=T.z[j]+T.tx[j]*d;let e=Math.atan2(pz-c.z,px-c.x)-c.psi;e=Math.atan2(Math.sin(e),Math.cos(e));
    const cv=2*Math.sin(e)/Math.hypot(px-c.x,pz-c.z),del=Math.atan(cv*2.69*1.12),sp=c.speed,dm=Math.min(.60,Math.atan(2.69*c.sp.mu*9.81*1.12/Math.max(sp*sp,16))+.095);c.in.steer=clamp(del/dm*1.15,-1,1);
    const jv=(i+Math.round((2+sp*.10)/T.step))%n;let vt=Math.min(this.v[i],this.v[jv])*this.rubber*slow;const dv=vt-c.vx;c.in.thr=dv>0?clamp(.25+dv*.45,0,1):0;c.in.brk=dv<-.6?clamp(-dv*.22,0,1):0;c.in.hb=0;if(Math.abs(e)>1.2)c.in.thr=Math.min(c.in.thr,.35);
    this.stuck=sp<1.5?this.stuck+dt:0;if(this.stuck>2.6||c.hint<0||c.t.dist>16){this.stuck=0;this.reset(i)}
  }
  reset(i){const T=this.T,p=T.pos(i*T.step+2,this.l.o[i]);this.c.hint=Math.round(i+2/T.step)%T.n;this.c.place(p.x,p.z,Math.atan2(p.tz,p.tx));this.c.vx=8;this.off=0}
}
