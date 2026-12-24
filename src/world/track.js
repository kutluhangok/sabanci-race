// Yarış rotası: kapalı merkez çizgisi, genişlikler, en yakın nokta sorgusu
import {lerp,clamp} from '../core.js';
export const START=0;
export class Track{
  constructor(r){
    const T=r.p,n=this.n=T.length;this.name=r.n;this.desc=r.d;this.climb=r.climb;this.L=r.len;this.step=this.L/n;
    const F=()=>new Float32Array(n);
    this.x=F();this.z=F();this.y=F();this.tx=F();this.tz=F();this.k=F();this.g=F();this.wl=F();this.wr=F();
    for(let i=0;i<n;i++){this.x[i]=T[i][0];this.z[i]=-T[i][1];this.y[i]=T[i][2];this.wl[i]=T[i][3];this.wr[i]=T[i][4]}
    for(let i=0;i<n;i++){const a=(i+n-1)%n,b=(i+1)%n,dx=this.x[b]-this.x[a],dz=this.z[b]-this.z[a],l=Math.hypot(dx,dz);this.tx[i]=dx/l;this.tz[i]=dz/l;this.g[i]=(this.y[b]-this.y[a])/l}
    for(let i=0;i<n;i++){const a=(i+n-2)%n,b=(i+2)%n;this.k[i]=(this.tx[a]*this.tz[b]-this.tz[a]*this.tx[b])/(4*this.step)} // + sağa dönüş
    this.grid=new Map();
    for(let i=0;i<n;i+=2){const cx=Math.floor(this.x[i]/16),cz=Math.floor(this.z[i]/16);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const k=(cx+a)*4096+cz+b;let l=this.grid.get(k);if(!l)this.grid.set(k,l=[]);l.push(i)}}
    this.out={s:0,d:0,i:0,f:0,dist:0};
  }
  /** En yakın rota noktası. hint verilirse önce çevresi taranır (rota kendini kesse de doğru kolda kalır). 48 m'den uzaksa null. */
  find(x,z,hint=-1,o=this.out){
    let b=-1,bd=1e9;const n=this.n,X=this.x,Z=this.z;
    if(hint>=0)for(let k=-8;k<=8;k++){const i=(hint+k+n)%n,d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}
    if(hint<0||bd>900){const l=this.grid.get(Math.floor(x/16)*4096+Math.floor(z/16));if(!l)return null;bd=1e9;for(const i of l){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}
      for(const i of[(b+1)%n,(b+n-1)%n]){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}}
    let dx=x-X[b],dz=z-Z[b],a=dx*this.tx[b]+dz*this.tz[b];if(a<0){b=(b+n-1)%n}
    const c=(b+1)%n,ex=X[c]-X[b],ez=Z[c]-Z[b],f=clamp(((x-X[b])*ex+(z-Z[b])*ez)/(ex*ex+ez*ez),0,1);
    const tx=lerp(this.tx[b],this.tx[c],f),tz=lerp(this.tz[b],this.tz[c],f),px=X[b]+ex*f,pz=Z[b]+ez*f;
    o.i=b;o.f=f;o.s=(b+f)*this.step;o.d=(x-px)*-tz+(z-pz)*tx;o.dist=Math.hypot(x-px,z-pz);return o;
  }
  at(s,o={}){s=((s%this.L)+this.L)%this.L;const q=s/this.step,i=Math.floor(q)%this.n,f=q-Math.floor(q),j=(i+1)%this.n,l=A=>lerp(A[i],A[j],f);o.x=l(this.x);o.z=l(this.z);o.y=l(this.y);o.tx=l(this.tx);o.tz=l(this.tz);const h=Math.hypot(o.tx,o.tz);o.tx/=h;o.tz/=h;o.k=l(this.k);o.g=l(this.g);o.wl=l(this.wl);o.wr=l(this.wr);return o}
  pos(s,d,o={}){this.at(s,o);o.x+=-o.tz*d;o.z+=o.tx*d;return o}
  v(A,q){const j=(q.i+1)%this.n;return lerp(A[q.i],A[j],q.f)}
}
