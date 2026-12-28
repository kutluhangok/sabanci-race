// Kampüsün güneyi: McDonald's ve Akademi Gurme'ye giden gerçek yollar (gidiş ve dönüş ayrı), kendi arazisi, bariyerleri ve levhalarıyla
import * as THREE from 'three';
import {Geo,smooth,lerp,clamp} from '../core.js';
/** dörtgeni verilen normale bakacak yönde ekler */
const fq=(g,a,b,c,d,N,uv,col)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],k=(u[1]*v[2]-u[2]*v[1])*N[0]+(u[2]*v[0]-u[0]*v[2])*N[1]+(u[0]*v[1]-u[1]*v[0])*N[2];k<0?g.quad(d,c,b,a,N,[uv[3],uv[2],uv[1],uv[0]],col):g.quad(a,b,c,d,N,uv,col)};
const KIND=['pine','broad','light','blossom'];
export class South{
  constructor(js,bin){this.d=js;[this.rx,this.ry,this.nx,this.ny,this.st]=js.box;this.bin=bin;this.T=Float32Array.from(new Int16Array(bin,...js.T),v=>v/100);this.F=new Uint8Array(bin,...js.F);
    this.x1=this.rx+(this.nx-1)*this.st;this.z0=-(this.ry+(this.ny-1)*this.st);this.z1=-this.ry;
    // şeritler: hızlı arama için 16 m'lik hücreler
    const S=this.S=[],H=this.H=new Map();js.ch.forEach((c,k)=>{for(let i=1;i<c.p.length;i++){const a=c.p[i-1],b=c.p[i],s={ax:a[0],ay:a[1],az:a[2],dx:b[0]-a[0],dy:b[1]-a[1],dz:b[2]-a[2],w:c.w/2,k};s.l2=s.dx*s.dx+s.dy*s.dy;const n=S.push(s)-1,R=s.w+5;
      for(let u=Math.floor((Math.min(a[0],b[0])-R)/16);u<=Math.floor((Math.max(a[0],b[0])+R)/16);u++)for(let v=Math.floor((Math.min(a[1],b[1])-R)/16);v<=Math.floor((Math.max(a[1],b[1])+R)/16);v++){const q=u*8192+v;let l=H.get(q);if(!l)H.set(q,l=[]);l.push(n)}}});
    // yola kaba uzaklık (20 m'lik ızgara)
    const w=this.dw=Math.floor((this.nx-1)*this.st/20)+1,h=this.dh=Math.floor((this.ny-1)*this.st/20)+1,D=this.D=new Float32Array(w*h).fill(400);for(const c of js.ch)c.p.forEach((p,i)=>{if(i%2&&i<c.p.length-1)return;const u=(p[0]-this.rx)/20,v=(p[1]-this.ry)/20;for(let j=Math.max(0,Math.ceil(v-20));j<=Math.min(h-1,v+20);j++)for(let k=Math.max(0,Math.ceil(u-20));k<=Math.min(w-1,u+20);k++){const d=Math.hypot(k-u,j-v)*20-c.w/2,q=j*w+k;if(d<D[q])D[q]=d}})}
  in(x,z){return z>this.z0&&z<this.z1&&x>this.rx&&x<this.x1}
  /** yola yaklaşık uzaklık, en çok 400 m */
  near(x,z){if(!this.in(x,z))return 400;const u=(x-this.rx)/20,v=(-z-this.ry)/20,i=Math.min(u|0,this.dw-2),j=Math.min(v|0,this.dh-2),a=u-i,b=v-j,k=j*this.dw+i,D=this.D,w=this.dw;return(D[k]*(1-a)+D[k+1]*a)*(1-b)+(D[k+w]*(1-a)+D[k+w+1]*a)*b}
  fine(x,z){return this.F[Math.floor((-z-this.ry)/this.st)*(this.nx-1)+Math.floor((x-this.rx)/this.st)]===1}
  /** 10 m'lik arazi, çizilen üçgenlerle aynı */
  t(x,z){const u=clamp((x-this.rx)/this.st,0,this.nx-1.001),v=clamp((-z-this.ry)/this.st,0,this.ny-1.001),i=u|0,j=v|0,a=u-i,b=1-(v-j),n=this.nx,T=this.T,A=T[(j+1)*n+i],B=T[(j+1)*n+i+1],C=T[j*n+i],D=T[j*n+i+1];return a+b<1?A+(B-A)*a+(C-A)*b:D+(C-D)*(1-a)+(B-D)*(1-b)}
  /** en yakın şeritler: h kot, e kenara uzaklık (asfaltta eksi) */
  road(x,z,o){const y=-z,l=this.H.get(Math.floor(x/16)*8192+Math.floor(y/16));o.e=99;o.on=false;if(!l)return o;let sw=0,sh=0,k=-1,bd=1e9,bh=0,bw=0,n=0,e=99;const S=this.S,end=()=>{const q=bw+5-bd;if(q>0){sw+=q*q;sh+=q*q*bh;if(bd-bw<2.4)n++}if(bd-bw<e)e=bd-bw};
    for(const i of l){const s=S[i];if(s.k!==k){if(k>=0)end();k=s.k;bd=1e9;bw=s.w}const px=x-s.ax,py=y-s.ay,t=clamp((px*s.dx+py*s.dy)/s.l2,0,1),d=Math.hypot(px-s.dx*t,py-s.dy*t);if(d<bd){bd=d;bh=s.az+s.dz*t}}end();if(sw>0){o.h=sh/sw;o.e=e;o.on=e<=.02||n>1&&e<2.4}return o}
  surface(x,z,o){const q=this.road(x,z,Q);if(q.on){o.y=q.h;o.m=0;return o}const t=this.G.outer.h(x,z);o.y=q.e<.7?lerp(q.h,t,smooth(.05,.7,q.e)):t;o.m=2;return o}
  h(x,z){return this.surface(x,z,Q2).y}
  dA(x,z){const q=this.road(x,z,Q);return q.on?Math.min(q.e,-.2):clamp(q.e,-6.3,6.3)}
  /** dış arazinin kaba düğümü için kot; w: gerçek arazinin payı */
  mix(x,z,old){const w=smooth(0,280,x-this.rx)*smooth(0,280,this.x1-x)*smooth(0,280,this.z1-z)*(1-(1-smooth(0,280,z-this.z0))*smooth(0,280,x-760));return w>0?lerp(old,this.T[Math.round((-z-this.ry)/this.st)*this.nx+Math.round((x-this.rx)/this.st)],w):old}
  terrain(scene,mat,wood){const n=this.nx,m=this.ny,st=this.st,T=this.T,B=24;for(let bj=0;bj<m-1;bj+=B)for(let bi=0;bi<n-1;bi+=B){const P=[],N=[],L=[],I=[],id=new Map(),v=(i,j)=>{const k=j*n+i;let r=id.get(k);if(r!==undefined)return r;r=P.length/3;id.set(k,r);const x=this.rx+i*st,z=-(this.ry+j*st),a=Math.max(i-1,0),b=Math.min(i+1,n-1),c=Math.max(j-1,0),d=Math.min(j+1,m-1),gx=(T[j*n+b]-T[j*n+a])/((b-a)*st),gz=-(T[d*n+i]-T[c*n+i])/((d-c)*st),l=Math.hypot(gx,1,gz),D=this.near(x,z),w=wood(x,z);P.push(x,T[k],z);N.push(-gx/l,1/l,-gz/l);L.push(w*smooth(18,60,D),(1-w)*smooth(35,120,D));return r};
      for(let j=bj;j<Math.min(bj+B,m-1);j++)for(let i=bi;i<Math.min(bi+B,n-1);i++){if(!this.F[j*(n-1)+i])continue;const a=v(i,j+1),b=v(i+1,j+1),c=v(i,j),d=v(i+1,j);I.push(a,c,b,b,c,d)}
      if(!I.length)continue;const g=new THREE.BufferGeometry(),f=(a,k)=>new THREE.Float32BufferAttribute(a,k);g.setAttribute('position',f(P,3));g.setAttribute('normal',f(N,3));g.setAttribute('aLand',f(L,2));g.setIndex(I);g.computeBoundingSphere();const me=new THREE.Mesh(g,mat);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}}
  asphalt(scene,mat){const o={};for(const[a,n,b,k]of this.d.asphalt){const v=new Float32Array(this.bin,a,n),I=new Uint32Array(this.bin,b,k),c=n/2,P=new Float32Array(c*3),N=new Float32Array(c*3),E=new Float32Array(c),H=(x,z)=>this.road(x,z,o).e<90?o.h:this.t(x,z)+.38;
      for(let i=0;i<c;i++){const x=v[i*2],z=-v[i*2+1],y=H(x,z),e=o.e,gx=(H(x+1.5,z)-H(x-1.5,z))/3,gz=(H(x,z+1.5)-H(x,z-1.5))/3,l=Math.hypot(gx,1,gz);P.set([x,y,z],i*3);N.set([-gx/l,1/l,-gz/l],i*3);E[i]=clamp(-e,0,6)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aE',new THREE.BufferAttribute(E,1));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();const me=new THREE.Mesh(g,mat);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}}
  /** çizgiler, bariyerler, bordür ve çitler, otoyol viyadüğü, levhalar */
  props({strip,stat,col,G,signs}){const W=[.80,.80,.78,0],Yl=[.85,.56,.06,0],h=(x,y)=>this.h(x,-y),run=(P,w,c,o=0)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*o,ny=(b[0]-a[0])/l*o;strip(a[0]+nx,a[1]+ny,b[0]+nx,b[1]+ny,w,c)}};
    for(const d of this.d.dash)run(d,.14,W);for(const d of this.d.solid)run(d,.14,W);for(const d of this.d.mid){run(d,.12,Yl,.14);run(d,.12,Yl,-.14)}
    const hg=new Geo;for(const[k,P]of this.d.rail){let s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.05)continue;const A=Math.atan2(b[1]-a[1],b[0]-a[0]),n=[-Math.sin(A),Math.cos(A)],g=stat.at(a[0],-a[1]),p=(q,o,y)=>[q[0]-n[0]*o,y,-(q[1]-n[1]*o)],q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],hh=t=>{const e=q(t);return this.road(e[0]+n[0]*.3,-(e[1]+n[1]*.3),Q).e<90?Q.h:this.t(e[0],-e[1])},ha=hh(0),hb=hh(1),uv=[[0,0],[1,0],[1,1],[0,1]],out=[n[0]*-1,0,n[1]];
        // asfaltın yan yüzü
        fq(g,p(b,.0,hb-1.5),p(a,.0,ha-1.5),p(a,.0,ha),p(b,.0,hb),[-n[0],0,n[1]],uv,[.42,.41,.39,0]);
        if(!k){for(const[y0,y1,c]of[[.46,.58,.62],[.58,.64,.42],[.64,.76,.62]])fq(g,p(a,.18,ha+y0),p(b,.18,hb+y0),p(b,.18,hb+y1),p(a,.18,ha+y1),[n[0],0,-n[1]],uv,[c,c*1.02,c*1.03,0]);for(;s<d;s+=4){const e=q(s/d);g.box(e[0]-n[0]*.26,ha+(hb-ha)*s/d+.30,-(e[1]-n[1]*.26),.1,.9,.1,A,[.5,.51,.52,0])}s-=d}
        else{const c=[.62,.61,.58,0],T=.16;fq(g,p(a,0,ha-.02),p(b,0,hb-.02),p(b,.03,hb+T),p(a,.03,ha+T),[n[0],.2,-n[1]],uv,c);fq(g,p(a,.03,ha+T),p(b,.03,hb+T),p(b,1.5,hb+T),p(a,1.5,ha+T),[0,1,0],[[0,0],[d,0],[d,1],[0,1]],[.50,.49,.47,0]);
          const lot=this.d.ch.some(c=>c.k==='lot'&&c.p.some(q=>Math.hypot(q[0]-a[0],q[1]-a[1])<24)),t=lot?.62:.85,w=.42,o=1.15;const Hq=(u0,u1,y0,y1,N)=>fq(hg,[...p(a,u0,ha+y0)],[...p(b,u0,hb+y0)],[...p(b,u1,hb+y1)],[...p(a,u1,ha+y1)],N,[[s/1.6,0],[(s+d)/1.6,0],[(s+d)/1.6,.6],[s/1.6,.6]],[.9,1,.8,0]);Hq(o-w,o-w+.05,.1,t,[n[0],.25,-n[1]]);Hq(o-w+.05,o+w-.05,t,t,[0,1,0]);const z=[p(b,o+w,hb+.1),p(a,o+w,ha+.1),p(a,o+w-.05,ha+t),p(b,o+w-.05,hb+t)];fq(hg,...z,[-n[0],.25,n[1]],[[0,0],[d/1.6,0],[d/1.6,.6],[0,.6]],[.9,1,.8,0]);s+=d}
        col.seg(a[0],-a[1],b[0],-b[1],k?{yumusak:1}:undefined)}}
    // otoyol: yolumuzun üstünden viyadükle geçer
    for(const l of this.d.mw){let ps=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),f=l[Math.max(i-2,0)],e=l[Math.min(i+1,l.length-1)],N=(p,q)=>{const u=q[0]-p[0],v=q[1]-p[1],k=Math.hypot(u,v)||1;return[-v/k,u/k]},na=N(f,b),nb=N(a,e),w=7.6,g=stat.at(a[0],-a[1]),A=(o,z)=>[a[0]+na[0]*o,a[2]+z,-(a[1]+na[1]*o)],B=(o,z)=>[b[0]+nb[0]*o,b[2]+z,-(b[1]+nb[1]*o)],uv=[[0,0],[1,0],[1,1],[0,1]],gr=p=>this.G.outer.h(p[0],p[2]);
        const free=Math.min(this.road(a[0],-a[1],Q).e,this.road(b[0],-b[1],Q).e,...[-7,7].map(o=>this.road(a[0]+na[0]*o,-(a[1]+na[1]*o),Q).e))>5,ga=gr(A(0,0)),up=a[2]-ga>1.2;
        fq(g,A(-w,0),B(-w,0),B(w,0),A(w,0),[0,1,0],uv,[.13,.13,.135,0]);for(const o of[-6.9,6.9])fq(g,A(o-.09,.02),B(o-.09,.02),B(o+.09,.02),A(o+.09,.02),[0,1,0],uv,W);if(i%2)for(const o of[-3.2,.5])fq(g,A(o-.08,.02),B(o-.08,.02),B(o+.08,.02),A(o+.08,.02),[0,1,0],uv,W);
        for(const s of[-1,1]){const o=w*s,q=(o,z0,z1,c,f)=>{const v=[A(o,z0),B(o,z0),B(o,z1),A(o,z1)];fq(g,...(f*s<0?v:[v[1],v[0],v[3],v[2]]),[na[0]*f*s,0,-na[1]*f*s],uv,c)};q(o,up?-1.3:-.1,.85,[.58,.57,.55,0],1);q(o-s*.22,0,.85,[.62,.61,.59,0],-1);fq(g,A(o,.85),B(o,.85),B(o-s*.22,.85),A(o-s*.22,.85),[0,1,0],uv,[.66,.65,.63,0]);if(up&&free){const v=[[a[0]+na[0]*o,gr(A(o,0))-1,A(o,0)[2]],[b[0]+nb[0]*o,gr(B(o,0))-1,B(o,0)[2]],B(o,-1.3),A(o,-1.3)];fq(g,...(s<0?v:[v[1],v[0],v[3],v[2]]),[na[0]*s,0,-na[1]*s],uv,[.50,.49,.46,0])}}
        if(up&&!free){fq(g,B(-w,-1.3),A(-w,-1.3),A(w,-1.3),B(w,-1.3),[0,-1,0],uv,[.40,.40,.39,0]);ps+=d;if(ps>18&&this.road(a[0],-a[1],Q).e>1.6){const lo=ga-1,hi=a[2]-1.3,A2=Math.atan2(na[1],na[0]);let ok=true;for(const o of[-4,4])if(this.road(a[0]+na[0]*o,-(a[1]+na[1]*o),Q).e<1.4)ok=false;if(ok){ps=0;for(const o of[-4,4]){const c=A(o,0);g.box(c[0],(lo+hi)/2,c[2],1.2,hi-lo,1.2,A2,[.56,.55,.53,0]);col.circle(c[0],c[2],.8)}g.box(a[0],hi-.35,-a[1],14,.7,1.5,A2,[.56,.55,.53,0])}}}}}
    return hg}
  trees(){return this.d.trees.map(([x,y,k,s])=>[KIND[k],x,-y,this.G.outer.h(x,-y),s,0])}
}
const Q={},Q2={};
