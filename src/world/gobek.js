// Göbek: Rektörlük'ün önündeki kavşağın ortası. Beton halka, tuğla kenar, çiçek tarhı, aralıklı alçak çit ve içindeki çim (Street View, 2014).
// Üstünden araba geçer: tampon bitkiyi iter, şasi yatırır, tekerlek ezer. Bitki bırakılınca yaylanır, bir süre yatık kalır, yavaşça doğrulur.
// Çit ve çiçekte her bitkinin eğimi burada hesaplanır, çimde ise küçük bir iz haritası (iz) tutulur; çizimi ekran kartı eğer.
import * as THREE from 'three';
import {U,patch,tex,rng,clamp,lerp,smooth} from '../core.js';
import {PHONE} from '../device.js';
import {X0,Z0,GX,GZ,CELL,NX,CURB} from './ground.js';
/** yarıçaplar (m): çim | çit ve toprak | tuğla kenar | beton */
const R_CIM=11.05,R_CIT=11.65,R_TARH=13.2,R_TUGLA=13.44,CIT_H=.86,CICEK_H=.27;
/** çitteki geçitler: [açı (derece), genişlik (m)] */
const GECIT=[[4,.5],[38,1.15],[75,.55],[108,1.15],[143,.5],[180,1.2],[216,.55],[250,1.15],[287,.5],[322,1.2]];
const N=PHONE?96:192,BOY=24; // iz haritası: kenarı BOY metre
/** araç gövdesi (m): yarı boy ve yarı en, çarpışma daireleriyle aynı */
const HL=2.3,HW=.9;

/** adanın asfaltla sınırı: açıya göre yarıçap */
function sinir(G,m,cx,cz){const[o,n,oi,ni]=m.mesh.curb,v=new Float32Array(G.bin,o,n),O=new Uint32Array(G.bin,oi,ni),K=360,S=new Float32Array(K);
  for(let l=0;l+1<ni;l++)for(let i=O[l];i+1<O[l+1];i++){const ax=v[i*2]-cx,az=-v[i*2+1]-cz,bx=v[i*2+2]-cx,bz=-v[i*2+3]-cz;if(Math.hypot(ax,az)>23||Math.hypot(bx,bz)>23)continue;const k=Math.ceil(Math.hypot(bx-ax,bz-az)/.1)+1;for(let s=0;s<=k;s++){const x=lerp(ax,bx,s/k),z=lerp(az,bz,s/k),a=Math.floor((Math.atan2(z,x)/(Math.PI*2)+1)%1*K)%K;S[a]=Math.max(S[a],Math.hypot(x,z))}}
  for(let i=0;i<K;i++)if(!S[i]){let a=1,b=1;while(a<K&&!S[(i-a+K)%K])a++;while(b<K&&!S[(i+b)%K])b++;S[i]=lerp(S[(i-a+K)%K]||20,S[(i+b)%K]||20,a/(a+b))}
  return t=>{const u=((t/(Math.PI*2)%1+1)%1)*K-.5,i=Math.floor(u),f=u-i;return lerp(S[(i+K)%K],S[(i+1)%K],f)}}

/** Arazi örülmeden önce: adanın yüzey türleri. Dönen işlev arazi örüldükten sonra çağrılır */
export function gobekZemin(G,m){const[cx,cy]=m.roundabout,cz=-cy,R=sinir(G,m,cx,cz),tarh=[];
  for(let j=Math.floor(cz-24-Z0);j<cz+24-Z0;j++)for(let i=Math.floor(cx-24-X0);i<cx+24-X0;i++){const x=X0+i+.5-cx,z=Z0+j+.5-cz,r=Math.hypot(x,z),e=R(Math.atan2(z,x)),k=j*GX+i;if(r>e-.3)continue;
    if(r>R_CIM){G.cls[k]=r>R_TARH?18:2;if(r<=R_TARH)tarh.push(k);G.sU[k]=Math.max(-120,-20*Math.min(r-R_CIM,e-r+.6))}}
  for(let j=Math.floor((cz-22-Z0)/CELL);j<=(cz+22-Z0)/CELL;j++)for(let i=Math.floor((cx-22-X0)/CELL);i<=(cx+22-X0)/CELL;i++){const x=X0+i*CELL-cx,z=Z0+j*CELL-cz;if(Math.hypot(x,z)<R(Math.atan2(z,x)))G.kot[j*NX+i]=1}
  G.gobek={cx,cz,R};
  return()=>{for(const k of tarh)G.cls[k]=8; // sürüşte tarh topraktır; örgüde kaplama gibi alçalması gerekiyordu
    for(let k=0,M=G.zb??=new Uint8Array(GX*GZ),j=Math.floor(cz-24-Z0);j<cz+24-Z0;j++)for(let i=Math.floor(cx-24-X0);i<cx+24-X0;i++){const r=Math.hypot(X0+i+.5-cx,Z0+j+.5-cz);k=j*GX+i;if(r>R_CIM+.3&&r<21&&G.cls[k]!==1)M[k]=1}}}

/** Yaprak, çiçek ve dal dokusu tek karede: 0 sık yaprak, 1 yeşil sürgün, 2 bakır uçlu sürgün, 3 çiçek | papatya | çiçek yaprağı | dal */
function doku(){const S=PHONE?512:1024,H=S/2,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true}),r=rng(41);g.scale(H/256,H/256);
  const yap=(x,y,l,a,R,k=1)=>{g.save();g.translate(x,y);g.rotate(a);const w=l*.27*k,q=g.createLinearGradient(0,-w,0,w);q.addColorStop(0,`rgb(${R.map(v=>v*1.16|0)})`);q.addColorStop(.48,`rgb(${R})`);q.addColorStop(.52,`rgb(${R.map(v=>v*.80|0)})`);q.addColorStop(1,`rgb(${R.map(v=>v*.66|0)})`);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.25,-w*1.25,l*.7,-w*1.1,l,0);g.bezierCurveTo(l*.7,w*1.1,l*.25,w*1.25,0,0);g.fill();g.strokeStyle=`rgba(${R.map(v=>Math.min(255,v*1.5)|0)},.55)`;g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(l*.94,0);g.stroke();g.restore()};
  const yes=()=>{const k=.78+.5*r();return[96*k,124*k,54*k].map(v=>v|0)},bak=()=>{const k=.8+.45*r();return[158*k,84*k,60*k].map(v=>v|0)};
  g.fillStyle='rgb(40,50,26)';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const x=r()*256,y=r()*256,l=11+r()*9,a=r()*6.28,R=(r()<.07?bak():yes()).map(v=>v*(.55+.45*i/2600)|0);for(const dx of[-256,0,256])for(const dy of[-256,0,256])if(x+dx>-30&&x+dx<286&&y+dy>-30&&y+dy<286){g.save();g.beginPath();g.rect(0,0,256,256);g.clip();yap(x+dx,y+dy,l,a,R);g.restore()}}
  const sur=(ox,oy,uc)=>{g.save();g.beginPath();g.rect(ox+2,oy+2,252,252);g.clip();const dal=(x,y,a,L,n,d)=>{g.strokeStyle='rgb(74,54,38)';g.lineWidth=d?1.6:3;g.beginPath();g.moveTo(x,y);const X=x+Math.cos(a)*L,Y=y+Math.sin(a)*L;g.lineTo(X,Y);g.stroke();for(let i=0;i<n;i++){const t=.12+.88*i/n,s=i%2?1:-1,px=lerp(x,X,t),py=lerp(y,Y,t),b=uc&&oy+256-py>120+60*r();yap(px,py,(38+r()*18)*(1-.25*t),a+s*(.6+.5*r()),b?bak():yes(),1.25)}yap(X,Y,38+r()*10,a+(r()-.5)*.3,uc?bak():yes())};
    for(let i=0;i<6;i++)dal(ox+128,oy+252,-1.57+(i-2.5)*.27+(r()-.5)*.12,132+r()*42,8,1);dal(ox+128,oy+254,-1.57,190,11,0);g.restore()};
  sur(256,0,false);sur(0,256,true);
  // çiçek kafası: iç içe dalgalı taç yapraklar. Rengi bitkiden gelir, doku yalnız ton verir
  const taç=(x,y,R,kat,n,ic)=>{for(let k=0;k<kat;k++){const q=R*(1-k/kat*.86),t=.62+.38*k/kat;for(let i=0;i<n;i++){const a=(i+k*.5)/n*6.283+r()*.15,v=(t*(.86+.2*r())*255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.ellipse(x+Math.cos(a)*q*.62,y+Math.sin(a)*q*.62,q*.40,q*.27,a,0,6.3);g.fill()}}if(ic){g.fillStyle=ic;g.beginPath();g.arc(x,y,R*.3,0,6.3);g.fill()}};
  taç(320,320,59,5,11);taç(448,320,59,1,13,'rgb(236,170,30)');
  for(let i=0;i<230;i++){const t=r(),x=320+(r()-.5)*112,h=(1-((x-320)/62)**2)*96,y=508-t*Math.max(8,h),k=(.55+.55*t)*(.8+.4*r());yap(x,y,13+r()*10,-1.57+(r()-.5)*2.6,[86*k,122*k,48*k].map(v=>v|0),1.05)}
  g.strokeStyle='rgb(78,60,44)';for(let i=0;i<9;i++){const x=392+i*14;g.lineWidth=2+2.4*r();g.beginPath();g.moveTo(448+(x-448)*.55,510);g.quadraticCurveTo(x+(r()-.5)*16,450,x+(r()-.5)*22,386);g.stroke()}
  // saydam yerin rengi de yaprak rengi olsun: uzakta kenarlar kararmasın
  const d=g.getImageData(0,0,S,S).data,B=new Uint8Array(d.buffer.slice(0));for(let i=0;i<B.length;i+=4)if(B[i+3]<12){const y=(i/4/S|0)/S,x=(i/4%S)/S,f=x>.5&&y>.5&&y<.75;B[i]=f?205:58;B[i+1]=f?205:74;B[i+2]=f?205:36;B[i+3]=0}
  const t=new THREE.DataTexture(B,S,S);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
/** doku karesi: [x,y,boy] */
const KARE={sik:[0,0,.5],yesil:[.5,0,.5],bakir:[0,.5,.5],cicek:[.5,.5,.25],papatya:[.75,.5,.25],yaprak:[.5,.75,.25],dal:[.75,.75,.25]};

/** Tek bitkinin örgüsü. renk: rgb ton, a: köke göre yükseklik (0..1); tac: 1 ise rengi bitkinin çiçek renginden alır */
class Bitki{constructor(H){this.H=H;this.p=[];this.n=[];this.u=[];this.c=[];this.t=[];this.i=[]}
  v(p,n,u,c,t){this.p.push(...p);this.n.push(...n);this.u.push(...u);this.c.push(...c,clamp(p[1]/this.H,0,1.15));this.t.push(t);return this.t.length-1}
  /** o: alt orta, x ve y: kenar yönleri (boyuyla) */
  kart(o,x,y,n,k,c,t=0){const[a,b,s]=KARE[k],e=.004,q=[[-.5,0],[.5,0],[.5,1],[-.5,1]].map(([f,g])=>this.v([0,1,2].map(j=>o[j]+x[j]*f+y[j]*g),n,[a+e+(f+.5)*(s-2*e),b+e+(1-g)*(s-2*e)],c.map(z=>z*(.80+.25*g)),t));this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
  /** çiçek kafası: ortası kabarık kare */
  kafa(o,X,Y,n,k,h){const[a,b,s]=KARE[k],e=.004,V=(f,g,y)=>this.v([0,1,2].map(j=>o[j]+X[j]*f+Y[j]*g+(j===1?y:0)),n,[a+e+(f+.5)*(s-2*e),b+e+(.5-g)*(s-2*e)],y?[1.08,1.08,1.08]:[.86,.86,.86],1),q=[V(-.5,-.5,0),V(.5,-.5,0),V(.5,.5,0),V(-.5,.5,0)],m=V(0,0,h);for(let i=0;i<4;i++)this.i.push(q[i],q[(i+1)%4],m)}
  yap(L,harita,ek){const g=new THREE.InstancedBufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n),I=(a,n)=>new THREE.InstancedBufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('renk',F(this.c,4));g.setAttribute('tac',F(this.t,1));g.setIndex(this.i);
    const P=new Float32Array(L.length*4),C=new Float32Array(L.length*4);L.forEach((l,i)=>{P.set([l.x,l.y,l.z,l.a],i*4);C.set([...l.c,l.s],i*4)});g.setAttribute('aP',I(P,4));g.setAttribute('aC',I(C,4));const B=I(new Float32Array(L.length*4),4);B.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aB',B);g.instanceCount=L.length;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(ek.cx,L.reduce((s,l)=>s+l.y,0)/L.length,ek.cz),15);
    const m=patch(new THREE.MeshLambertMaterial({map:harita,side:THREE.DoubleSide,alphaTest:.4}),{key:'gobek',v:[['#include <common>','#include <common>\n'+EG+' varying vec3 vC;'],['#include <beginnormal_vertex>','vec3 gN,gP=eg(position,normal,gN); vec3 objectNormal=gN;'],['#include <begin_vertex>','vec3 transformed=gP; vC=renk.rgb*mix(vec3(1.),aC.rgb,tac)*mix(vec3(1.),vec3(.80,.74,.62),aB.z*(1.-.5*tac));']],
      f:[['#include <common>','#include <common>\nvarying vec3 vC;'],['#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vC;'],['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]});
    m.alphaToCoverage=true;const me=new THREE.Mesh(g,m);me.matrixAutoUpdate=false;me.receiveShadow=true;
    const dm=new THREE.MeshDepthMaterial();dm.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+EG).replace('#include <begin_vertex>','vec3 gN,transformed=eg(position,vec3(0.,1.,0.),gN);')};dm.customProgramCacheKey=()=>'gobekD';me.customDepthMaterial=dm;return me}}
/** Eğme: aB = eğim yönü ve açısı (xz, radyan), ezilme 0..1, titreme. Kök yerinde kalır, uç daha çok yatar; yere değen dal yerin üstünde birikir */
const EG=`attribute vec4 renk,aP,aB,aC; attribute float tac; uniform float uTime;
 vec3 eg(vec3 p,vec3 n,out vec3 m){float c=cos(aP.w),s=sin(aP.w),h=renk.a; p*=aC.w; p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z); n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);
  float th=length(aB.xy); vec2 d=th>1e-4?aB.xy/th:vec2(1.,0.); float f=min(th,1.5)*(.60+.40*min(h,1.)),cf=cos(f),sf=sin(f),al=dot(p.xz,d); vec2 pe=(p.xz-al*d)*(1.+.35*aB.z); al*=mix(1.,.42-.22*aB.z,smoothstep(.55,1.25,th)); // yatan bitki yassılır
  float y=p.y*(1.-.18*aB.z),b=fract(p.x*7.3+p.z*11.7+p.y*5.1); vec3 q=vec3(0.,y*cf-al*sf,0.); q.xz=d*(al*cf+y*sf)+pe;
  q.y=max(q.y,min(p.y,.02+.20*b*h*(1.-.72*aB.z)));
  q.xz+=h*h*(.012*vec2(sin(uTime*1.7+aP.x*1.3+aP.z*.6),cos(uTime*1.3+aP.z*1.1))+.030*aB.w*vec2(sin(uTime*41.+aP.x*9.+p.y*8.),cos(uTime*37.+aP.z*9.)));
  float na=dot(n.xz,d); m=normalize(vec3(n.xz-na*d+d*(na*cf+n.y*sf),max(n.y*cf-na*sf,.12)).xzy); return q+aP.xyz;}`;

/** çit bitkisi: içte sık ve koyu kütle, dışında sürgün kartları, altta çıplak dallar. x çit boyunca, z enine */
function citOrgu(){const b=new Bitki(CIT_H),r=rng(9),A=.30,D=.31;
  // kütle: köşeleri yuvarlak, pürüzlü kutu
  const W=8,K=4,k0=b.t.length,[a,c,s]=KARE.sik;for(let j=0;j<=K+1;j++)for(let i=0;i<=W;i++){const t=(i%W)/W*6.283,j1=Math.min(j,K),e=j>K?.0:j1===K?.80:j1===0?.62:1,q=Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)))**.85,ny=j>=K?.9:.25,l=Math.hypot(1,ny),y=.17+(j>K?.60:.57*j1/K);
    b.v([Math.cos(t)/q*A*e,y,Math.sin(t)/q*D*e*.92],[Math.cos(t)/l,ny/l,Math.sin(t)/l],[a+.01+i/W*(s-.02),c+.01+(1-j/(K+1))*(s*.62)],[1,1,1].map(z=>z*(.50+.42*j1/K)),0)}
  for(let j=0;j<=K;j++)for(let i=0;i<W;i++){const v=k0+j*(W+1)+i;b.i.push(v,v+W+1,v+1,v+1,v+W+1,v+W+2)}
  for(const q of[0,1])b.kart([0,-.02,0],q?[0,0,.5]:[.5,0,0],[0,.36,0],[0,.6,.8],'dal',[.9,.9,.9]);
  const n=PHONE?14:38;for(let i=0;i<n;i++){const ust=i%5<2,yan=i%2?1:-1,x=(r()-.5)*2*A,y=ust?CIT_H-.33+r()*.05:.08+r()*.44,z=ust?(r()-.5)*D*1.6:yan*(D-.10+r()*.07),t=1+.3*r(),S=.25+.10*r(),eg=ust?(r()-.5)*.5:yan*(.24+.22*r()),d=(r()-.5)*1.3,o=ust?r()*3.1:(r()-.5)*.9;
    const Y=[d*.35*S,S,eg*S],X=[Math.cos(o)*S*.95,0,Math.sin(o)*S*.95],m=[x*1.2,ust?1:.55,z*2.4],l=Math.hypot(...m);b.kart([x,y,z],X,Y,m.map(v=>v/l),r()<(ust?.62:.16)?'bakir':'yesil',[t*(.74+.5*y),t*(.74+.5*y),t*(.74+.5*y)])}
  return b}
/** çiçek öbeği: alçak yaprak kümesi ve üstünde göğe bakan kafalar */
function cicekOrgu(){const b=new Bitki(CICEK_H),r=rng(23);
  for(let i=0;i<(PHONE?2:4);i++){const a=i*.79+.2,S=.43;b.kart([(r()-.5)*.12,-.02,(r()-.5)*.12],[Math.cos(a)*S,0,Math.sin(a)*S],[(r()-.5)*.08,.21,(r()-.5)*.08],[0,1,0],'yaprak',[1,1,1])}
  const K=PHONE?6:11;for(let i=0;i<K;i++){const a=i*2.4,q=.03+.165*Math.sqrt(i/K),S=.058+.026*r(),x=Math.cos(a)*q,z=Math.sin(a)*q,f=r()*6.28,ex=x*1.6+(r()-.5)*.5,ez=z*1.6+(r()-.5)*.5,X=[S*Math.cos(f),-S*(ex*Math.cos(f)+ez*Math.sin(f)),S*Math.sin(f)],Y=[-S*Math.sin(f),-S*(-ex*Math.sin(f)+ez*Math.cos(f)),S*Math.cos(f)];b.kafa([x,.165+.07*r()-.05*q/.2,z],X,Y,[x*1.5,.95,z*1.5],'cicek',S*.42)}
  return b}

/** kısa biçilmiş çim: her yaprak bir üçgen. Kökündeki ize bakıp yatar; rengi zeminle aynı formülden gelir (ground.js), 30 m'de zemine karışır */
function cim(G,{cx,cz},uIz){const r=rng(17),B=PHONE?20:52,A=.34,P=[],K=[],L=[];for(let i=0;i<B;i++){const x=(r()-.5)*A*1.25,z=(r()-.5)*A*1.25,a=r()*6.28,w=.0042+.0026*r(),h=.045+.042*r(),e=r()*6.28,d=.028*r();P.push(-Math.cos(a)*w,0,-Math.sin(a)*w,Math.cos(a)*w,0,Math.sin(a)*w,Math.cos(e)*d,h,Math.sin(e)*d);const q=r();for(let k=0;k<3;k++)K.push(x,z,q)}
  const R=R_CIM-.02,n=Math.ceil(R/A);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const x=(i+(r()-.5)*.5)*A,z=(j+(r()-.5)*.5)*A;if(Math.hypot(x,z)<R-A*.4)L.push([cx+x,G.h(cx+x,cz+z)+CURB-.037,cz+z,r()*6.28])}
  for(let i=L.length-1;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]} // sıra karışık: kalite düşünce her yerden eşit eksilir
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,3));g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(L.flat()),4));
  const E=new Float32Array(L.length*2);L.forEach((l,i)=>{E[i*2]=(G.h(l[0]+.5,l[2])-G.h(l[0]-.5,l[2]));E[i*2+1]=(G.h(l[0],l[2]+.5)-G.h(l[0],l[2]-.5))});g.setAttribute('aE',new THREE.InstancedBufferAttribute(E,2));g.instanceCount=L.length;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx,G.h(cx,cz),cz),R_CIM+1);
  const m=patch(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),{key:'gobekC',uniforms:{...uIz,tG:{value:G.grassTex}},v:[['#include <common>','#include <common>\nattribute vec4 aP; attribute vec3 aK; attribute vec2 aE; uniform sampler2D tEz,tG,tNoise; uniform vec3 uEz,uCam; uniform float uTime; varying vec3 vG;'],
    ['#include <begin_vertex>',`float c=cos(aP.w),s=sin(aP.w); vec2 k=mat2(c,s,-s,c)*aK.xy,w=aP.xz+k,b=mat2(c,s,-s,c)*position.xz; vec4 e=texture2D(tEz,(w-uEz.xy)/uEz.z); float t=step(.01,position.y),ez=e.b*(.86+.14*aK.z),y=position.y*(1.-smoothstep(18.,32.,distance(w,uCam.xz)));
      b=b*(1.-.6*ez*t)+(e.rg*2.-1.)*y*1.15*ez+t*(1.-ez)*.010*vec2(sin(uTime*2.+w.x*.7+w.y*.4),cos(uTime*1.6+w.y*.8)); y*=1.-.84*ez; vec3 transformed=vec3(w.x+b.x,aP.y+dot(aE,k+b)+y,w.y+b.y);
      {float n=texture2D(tNoise,w/31.+.3).r,n1=texture2D(tNoise,w/173.).r; vec3 g0=textureLod(tG,w/2.6,4.).rgb; float gl=dot(g0,vec3(.3,.55,.15)); vG=mix(mix(vec3(.53,.94,.26)*gl*1.40,vec3(.88,.95,.40)*gl*1.36,smoothstep(.50,.92,n1*.6+n*.5)),g0,.14)*(.72+.5*n)*mix(.66,1.22,t)*(.86+.28*aK.z)*mix(vec3(1.),vec3(.80,.77,.64),ez);}`]],
    f:[['#include <common>','#include <common>\nvarying vec3 vG;'],['#include <map_fragment>','diffuseColor.rgb=vG;'],['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]});
  const me=new THREE.Mesh(g,m);me.matrixAutoUpdate=false;me.receiveShadow=true;me.userData.n=L.length;return me}

/** beton, tuğla ve toprak: tek örgü, deseni merkeze uzaklık ve açıdan gelir */
function zemin(G,scene,{cx,cz,R}){const A=PHONE?96:180,Q=[R_CIM-.12,R_CIM+.12,R_CIT,12.3,12.8,R_TARH-.03,R_TARH,R_TUGLA,R_TUGLA+.01,14.6,15.8,17,18.2],W=Q.length+1,P=[],Nn=[],I=[];
  const kot=r=>r<R_CIM?.085:r<R_TARH-.02?.115+.05*Math.sin(clamp((r-R_CIM)/(R_TARH-R_CIM),0,1)*Math.PI):r<R_TUGLA+.005?CURB+.010:CURB+.004;
  for(let i=0;i<=A;i++){const t=i/A*Math.PI*2,c=Math.cos(t),s=Math.sin(t),e=R(t)-.06;for(let j=0;j<W;j++){const r=Math.min(j<Q.length?Q[j]:e,e),x=cx+c*r,z=cz+s*r,d=.6,a=(G.h(x+d,z)-G.h(x-d,z))/(2*d),b=(G.h(x,z+d)-G.h(x,z-d))/(2*d),l=Math.hypot(a,1,b);P.push(x,G.h(x,z)+kot(r),z);Nn.push(-a/l,1/l,-b/l);if(i<A&&j+1<W){const v=i*W+j;I.push(v,v+W,v+1,v+1,v+W,v+W+1)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(I);g.computeBoundingSphere();
  const m=patch(new THREE.MeshStandardMaterial(),{key:'gobekZ',uniforms:{tA:{value:tex('textures/asphalt_diff.webp')},uM:{value:new THREE.Vector2(cx,cz)}},v:[['#include <common>','#include <common>\nvarying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvW=position;']],
    f:[['#include <common>','#include <common>\nvarying vec3 vW; uniform sampler2D tA,tNoise; uniform vec2 uM; uniform float uWet; float gYan=0.;'],
     ['#include <map_fragment>',`vec2 z=vW.xz,q=z-uM; float r=length(q),a=atan(q.y,q.x),fr=fwidth(r),n1=texture2D(tNoise,z/19.).r,n2=texture2D(tNoise,z/1.7).g,n3=texture2D(tNoise,z/.9).r,sp=dot(texture2D(tA,z/1.9).rgb,vec3(.33)),uz=length(vViewPosition);
      // beton: on iki dilim, aralarında tuğla şerit; ortadan bir derz geçer
      vec3 bt=vec3(.43,.395,.33)*mix(.84,1.12,n1)*(.84+.58*sp); float dl=(abs(fract(a/6.2832*12.+.5)-.5)/12.*6.2832)*r,dz=min(abs(r-16.3),(abs(fract(a/6.2832*12.)-.5)/12.*6.2832)*r);
      bt*=1.-.34*(1.-smoothstep(.012,.012+fr,dz))*(1.-smoothstep(.05,.3,fr)); vec3 tg=vec3(.40,.155,.10)*(.66+.6*n2);
      float dr=(1.-smoothstep(.02,.02+fr,abs(fract(r/.21)-.5)*-.21+.105))*(1.-smoothstep(.03,.12,fr)); bt=mix(bt,tg*(1.-.35*dr),1.-smoothstep(.13-fr,.13+fr,dl));
      float dt=(1.-smoothstep(.0,.012+fr,(.5-abs(fract(a*12.6/.21)-.5))*.21))*(1.-smoothstep(.03,.12,fr)); vec3 kn=tg*(1.-.35*dt);
      // toprak: yakında koyu ve pürüzlü, uzakta çiçeklerin rengi karışır (çiçek o uzaklıkta çizilmez)
      vec3 tp=vec3(.150,.092,.050)*(.55+.75*n3)*(.8+.5*n1); float cc=smoothstep(.40,.62,n2)*step(12.05,r); tp=mix(tp,mix(vec3(.10,.15,.05),mix(vec3(.80,.24,.02),vec3(.85,.52,.05),step(.55,n1)),cc),smoothstep(70.,125.,uz)*step(12.,r)*.85);
      vec3 c=mix(tp,kn,smoothstep(${R_TARH}-fr,${R_TARH}+fr,r)); c=mix(c,bt,smoothstep(${R_TUGLA}-fr,${R_TUGLA}+fr,r)); float ser=step(${R_TARH},r); diffuseColor.rgb=c*(1.-uWet*.34); gYan=uWet*.32*ser;`],
     ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.97,mix(.86,.40,uWet),ser);'],['#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.+gYan;']]});
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me);
  // haritadan gelen eski kaldırım halkası bu betonun altında kalırdı: iki kat çizilmesin
  for(const d of G.drapes)for(const o of d.children){if(!/^walk/.test(o.material.customProgramCacheKey()))continue;const s=o.geometry.boundingSphere;if(Math.hypot(s.center.x-cx,s.center.z-cz)>s.radius+22)continue;const J=o.geometry.index.array,p=o.geometry.attributes.position.array,ic=k=>Math.hypot(p[k*3]-cx,p[k*3+2]-cz)<22.5,L=[];for(let i=0;i<J.length;i+=3)if(!(ic(J[i])&&ic(J[i+1])&&ic(J[i+2])))L.push(J[i],J[i+1],J[i+2]);if(L.length<J.length)o.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(L),1))}}

export class Gobek{
  constructor(scene,G,col){const{cx,cz}=this.o=G.gobek,r=rng(61),O={};this.G=G;this.t=0;this.uyanik=false;
    zemin(G,scene,this.o);const yer=(x,z)=>G.h(x,z)+.10,L=this.L=[];
    // çit: bitkiler 0,43 m arayla, geçitlerde yok
    const n=Math.round(R_CIT*6.2832/.43);for(let i=0;i<n;i++){const a=i/n*6.2832;if(GECIT.some(([d,w])=>{const f=a-d*Math.PI/180;return Math.abs(Math.atan2(Math.sin(f),Math.cos(f)))*R_CIT<w/2+.2}))continue;const q=R_CIT+(r()-.5)*.07,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,t=.88+.24*r();
      L.push({cit:1,x,z,y:yer(x,z)+.02,a:a+Math.PI/2+(r()<.5?Math.PI:0)+(r()-.5)*.16,s:.95+.11*r(),c:[t,t,t]})}
    const nc=this.nc=L.length;for(const l of L)l.e=col.circle(l.x,l.z,.27,null,{ped:1,y0:-1e9}); // yalnız yayayı durdurur; araba için duvar yok
    // çiçek: dört sıra, renkler öbek öbek
    const RK=[[1,.30,.015],[1,.42,.02],[1,.62,.06],[1,.72,.12],[.95,.93,.86],[.80,.12,.02]];for(let s=0;s<4;s++){const q0=12.22+s*.27,k=Math.round(q0*6.2832/(PHONE?.52:.36));for(let i=0;i<k;i++){const a=(i+s*.5)/k*6.2832+(r()-.5)*.02,q=q0+(r()-.5)*.12,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,b=Math.sin(a*5+1)+Math.sin(a*11+s)*.6+(r()-.5)*1.5,u=r();L.push({x,z,y:yer(x,z)+.045,a:r()*6.28,s:.85+.35*r(),c:RK[u<.09?4:u<.13?5:b>.55?(r()<.6?3:2):r()<.55?0:1]})}}
    // her bitkinin durumu: eğim, hızı, kalıcı eğim, ezilme, titreme, bekleme
    for(const l of L)Object.assign(l,{lx:0,lz:0,vx:0,vz:0,sx:0,sz:0,e1:0,tt:0,bek:0,deg:0});
    const D=doku();this.cit=citOrgu().yap(L.slice(0,nc),D,this.o);this.cicek=cicekOrgu().yap(L.slice(nc),D,this.o);this.cit.castShadow=true;this.cicek.castShadow=false;scene.add(this.cit,this.cicek);
    // çimdeki iz: yön (rg), yatıklık (b)
    this.A=new Float32Array(N*N);this.V=new Uint8Array(N*N*4).fill(128);for(let i=0;i<N*N;i++)this.V[i*4+2]=0;const iz=this.iz=new THREE.DataTexture(this.V,N,N);iz.magFilter=iz.minFilter=THREE.LinearFilter;iz.needsUpdate=true;this.uIz={tEz:{value:iz},uEz:{value:new THREE.Vector3(cx-BOY/2,cz-BOY/2,BOY)}};scene.add(this.cim=cim(G,this.o,this.uIz));this.son=new Map;this.izVar=false;this.izT=0;
    // yatık çimin zemindeki koyuluğu: alttaki rengi çarpar, gece de doğru kalır
    {const K=24,P=[],Uv=[],I=[];for(let j=0;j<=K;j++)for(let i=0;i<=K;i++){const x=cx+(i/K-.5)*BOY,z=cz+(j/K-.5)*BOY;P.push(x,G.h(x,z)+CURB-.035+.022,z);Uv.push(i/K,j/K);if(i<K&&j<K){const v=j*(K+1)+i;I.push(v,v+K+1,v+1,v+1,v+K+1,v+K+2)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(I);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{t:{value:iz},tN:U.tNoise},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D t,tN;void main(){vec4 q=texture2D(t,u);float r=length(u-.5)*${BOY.toFixed(1)},a=q.b*step(r,${(R_CIM-.05).toFixed(2)})*(.72+.5*texture2D(tN,u*9.).r);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.66,.64,.50),clamp(a,0.,1.)),1.);}`,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
      const me=this.izM=new THREE.Mesh(g,m);me.matrixAutoUpdate=false;me.visible=false;me.renderOrder=1;scene.add(me)}
    // uçuşan yaprak ve taç yaprakları: süzülür, yere konar, bir süre sonra kaybolur
    {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,0,.05,-.24,.5,0,0,0,.05,.24],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);const K=PHONE?90:260,me=this.yap=new THREE.InstancedMesh(g,patch(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),{key:'gobekY',f:[['#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 nonPerturbedNormal=normal;']]}),K);me.setColorAt(0,new THREE.Color(1,1,1));me.count=0;me.frustumCulled=false;me.receiveShadow=true;scene.add(me);this.Y=[];this.K=K}
  }
  /** kaliteye göre çim sıklığı */
  kalite(k){this.cim.geometry.instanceCount=this.cim.userData.n*Math.min(1,k*1.25)|0;this.cim.visible=k>0}
  /** bitkiden n yaprak savur; (vx,vz): çarpanın hızı */
  savur(l,n,vx,vz){const H=l.cit?CIT_H:CICEK_H;for(let i=0;i<n;i++){if(this.Y.length>=this.K)this.Y.shift();const u=Math.random(),k=.7+.6*Math.random(),c=l.cit?(u<.24?[.50,.16,.09]:[.19,.31,.08]):u<.7?l.c:[.17,.30,.07];
      this.Y.push({x:l.x+(Math.random()-.5)*.6,y:l.y+H*(.3+.8*Math.random()),z:l.z+(Math.random()-.5)*.6,vx:vx*(.15+.35*Math.random())+(Math.random()-.5)*2.2,vy:.6+Math.random()*(1+Math.min(2.2,Math.hypot(vx,vz)*.14)),vz:vz*(.15+.35*Math.random())+(Math.random()-.5)*2.2,a:Math.random()*6.28,b:Math.random()*6.28,w:4+Math.random()*7,s:(l.cit?.07:.045)*(.7+.6*Math.random()),t:9+Math.random()*9,yer:0,c:c.map(q=>q*k)})}}
  /** tekerlek ya da ayak izi: (x0,z0)-(x1,z1) boyunca çimi yatır */
  bas(x0,z0,x1,z1,w,g){const{cx,cz}=this.o,k=N/BOY,L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/(L||1),dz=(z1-z0)/(L||1),n=Math.ceil(L/.1)+1,q=Math.ceil((w+.08)*k)+1;for(let s=0;s<=n;s++){const u=(lerp(x0,x1,s/n)-cx+BOY/2)*k-.5,v=(lerp(z0,z1,s/n)-cz+BOY/2)*k-.5,i0=Math.round(u),j0=Math.round(v);
      for(let j=j0-q;j<=j0+q;j++)for(let i=i0-q;i<=i0+q;i++){if(i<1||j<1||i>=N-1||j>=N-1)continue;const d=Math.hypot(i-u,j-v)/k,a=g*clamp((w+.08-d)/.11,0,1),p=j*N+i;if(a<=0||a<this.A[p]*.8)continue;this.A[p]=Math.max(a,this.A[p]);this.V[p*4]=128+dx*126;this.V[p*4+1]=128+dz*126;this.V[p*4+2]=this.A[p]*255;this.izVar=this.izYeni=true}}}
  /** Her karede. cars: fizik nesneleri, uzak(p): hızı bu bilgisayarda hesaplanmayan (ağdaki) araç mı, ayak: yürüyen kişi ya da null, vur(araç, hız, bitki sayısı).
   *  yaris: göbekten kestirme kazandırmasın diye çit daha çok tutar, toprak yumuşaktır (çevresi 4,7 sn, içinden 4,9-5,5 sn) */
  adim(dt,cars,ayak,{uzak,vur,yaris}){const{cx,cz}=this.o,Y=[];for(const p of cars)if(Math.hypot(p.x-cx,p.z-cz)<16&&Math.abs(p.y-this.G.h(p.x,p.z))<1.2)Y.push(p);if(ayak&&Math.hypot(ayak.x-cx,ayak.z-cz)>14)ayak=null;
    // çim: tekerlek ve ayak izleri
    for(const p of Y)if(!p.air)p.q.forEach((q,i)=>this.iz1(p,i,q.x,q.z,.13,1));if(ayak)this.iz1(ayak,0,ayak.x,ayak.z,.12,.5);if(!Y.length&&!ayak&&this.son.size)this.son.clear();
    if(this.izVar){this.izT+=dt;if(this.izT>.12){const d=this.izT;this.izT=0;let v=false;for(let i=0,A=this.A,V=this.V;i<A.length;i++){if(!A[i])continue;const a=A[i]-(A[i]>.62?d*.30:d*.021);A[i]=a>.01?a:0;V[i*4+2]=A[i]*255;v=true}this.izVar=v;this.izYeni=true}if(this.izYeni){this.iz.needsUpdate=true;this.izYeni=false}}this.izM.visible=this.izVar;
    if(yaris)for(const p of Y)if(!p.air&&!uzak(p)&&Math.hypot(p.x-cx,p.z-cz)<R_TARH){const k=Math.exp(-dt*1.3*Math.min(1,p.speed/10));p.setW(p.wvx*k,p.wvz*k)}
    if(Y.length||ayak||this.uyanik)this.bitkiler(dt,Y,ayak,uzak,vur,yaris?.03:.014);if(this.Y.length||this.yap.count)this.yapraklar(dt)}
  iz1(p,i,x,z,w,g){let m=this.son.get(p);if(!m)this.son.set(p,m=[]);const o=m[i];if(!o){m[i]=[x,z];return}const L=Math.hypot(x-o[0],z-o[1]);if(L<.05)return;if(L<4&&Math.hypot(x-this.o.cx,z-this.o.cz)<R_CIM+.4)this.bas(o[0],o[1],x,z,w,g);o[0]=x;o[1]=z}
  bitkiler(dt,Y,ayak,uzak,vur,tut){const L=this.L,nc=this.nc,C=Y.map(p=>({p,c:Math.cos(p.psi),s:Math.sin(p.psi),v:Math.hypot(p.wvx,p.wvz),n:0,yan:0}));let uy=false;
    for(let i=0;i<L.length;i++){const l=L[i],cit=i<nc,rp=cit?.32:.10;let m=0,dx=0,dz=0,ez=0,kal=0,on=null;
      for(const o of C){const p=o.p,X=l.x-p.x,Z=l.z-p.z,u=X*o.c+Z*o.s,v=Z*o.c-X*o.s;if(Math.abs(u)>HL+rp||Math.abs(v)>HW+rp)continue;const ic=Math.abs(u)<HL&&Math.abs(v)<HW;let a,ax,az,e=0,k;
        if(!ic){if(!cit)continue;const ou=u-clamp(u,-HL,HL),ov=v-clamp(v,-HW,HW),d=Math.hypot(ou,ov),pen=rp-d;if(pen<=0)continue;a=Math.atan2(pen*1.1,.42);ax=(ou*o.c-ov*o.s)/d;az=(ou*o.s+ov*o.c)/d;k=.14;if(ax*p.wvx+az*p.wvz<-.2)continue} // uzaklaşan araç bitkiyi peşinden çekmez
        else{const dp=Math.min(HL-Math.abs(u),HW-Math.abs(v));a=cit?.69+.63*Math.min(1,dp/.5):.34;k=cit?.76:.25;
          if(o.v>.5){ax=p.wvx/o.v;az=p.wvz/o.v}else{const q=Math.hypot(l.lx,l.lz);if(q>.2){ax=l.lx/q;az=l.lz/q}else{const y=u<0?-1:1;ax=o.c*y;az=o.s*y}}}
        if(!p.air)for(const q of p.q)if((q.x-l.x)**2+(q.z-l.z)**2<(cit?.105:.055)){a=1.42;e=1;k=cit?.90:.86;break}
        if(a>m){m=a;dx=ax;dz=az;ez=e;kal=k;on=o}}
      if(ayak&&!cit&&(ayak.x-l.x)**2+(ayak.z-l.z)**2<.045&&m<1){m=1;ez=.4;kal=.6;const q=Math.hypot(l.lx,l.lz);dx=q>.05?l.lx/q:Math.cos(i);dz=q>.05?l.lz/q:Math.sin(i)}
      const bas=m>0;if(bas)l.uy=1;if(l.uy){
        // sönümlü yay kalıcı eğime döner; bekleme bitince kalıcı eğim de yavaşça silinir
        const w=cit?8.5:13,z=cit?.20:.34,n=dt>.02?3:2,h=dt/n;for(let k=0;k<n;k++){l.vx+=(-(w*w)*(l.lx-l.sx)-2*z*w*l.vx)*h;l.vz+=(-(w*w)*(l.lz-l.sz)-2*z*w*l.vz)*h;l.lx+=l.vx*h;l.lz+=l.vz*h}
        l.tt*=Math.exp(-dt*4);if(!bas&&(l.bek-=dt)<0){const k=Math.exp(-dt/(cit?3.2:4.5));l.sx*=k;l.sz*=k;l.e1*=k}}
      if(bas){const h=on?on.v:1,k=Math.min(1,dt*(9+h*5)),yat=l.lx*dx+l.lz*dz;
        // araç yalnız iter: bitki zaten o kadar yatıksa dokunmaz
        if(yat<m){const e=(m-yat)*k;l.lx+=dx*e;l.lz+=dz*e;const q=l.vx*dx+l.vz*dz,v=Math.min(7,e/dt)-q;if(v>0){l.vx+=dx*v;l.vz+=dz*v}}
        const L1=Math.hypot(l.lx,l.lz);if(L1>1.46){l.lx*=1.46/L1;l.lz*=1.46/L1}l.e1=Math.max(l.e1,l.e1+(ez-l.e1)*Math.min(1,dt*(6+h*3)));
        if(m*kal>Math.hypot(l.sx,l.sz)){l.sx=dx*m*kal;l.sz=dz*m*kal}l.bek=16+(i*7%9);l.tt=Math.min(1,l.tt+dt*h*.8);
        if(on&&!l.deg&&h>.8&&(cit?m>.3:ez)){l.deg=1;const p=on.p;this.savur(l,cit?2+Math.min(PHONE?3:7,h*.45)|0:1+Math.random()*2|0,p.wvx,p.wvz);
          if(cit){on.n++;const v=(l.z-p.z)*on.c-(l.x-p.x)*on.s;on.yan+=v>0?1:-1;for(let j=-3;j<=3;j++){const q=L[i+j];if(!j||!q||i+j>=nc)continue;const d=Math.hypot(q.x-l.x,q.z-l.z);if(d<1.5){const f=Math.min(h,14)*.16*(1-d/1.5);q.vx+=dx*f;q.vz+=dz*f;q.tt=Math.min(1,q.tt+f*.3);q.uy=1}}}}
        }
      if(l.uy&&!bas){if(l.deg&&l.lx*l.lx+l.lz*l.lz<.2)l.deg=0;
        if(Math.abs(l.lx)+Math.abs(l.lz)+Math.abs(l.vx)+Math.abs(l.vz)+l.e1<.012&&l.tt<.02)l.uy=l.lx=l.lz=l.vx=l.vz=l.sx=l.sz=l.e1=l.tt=l.deg=0}
      if(l.uy)uy=true;if(l.e)l.e.y1=l.lx*l.lx+l.lz*l.lz>.4?-1e9:1e9; // yatık çitin üstünden yürünür
      const B=(cit?this.cit:this.cicek).geometry.attributes.aB.array,b=(cit?i:i-nc)*4;B[b]=l.lx;B[b+1]=l.lz;B[b+2]=l.e1;B[b+3]=l.tt}
    // çit arabayı tutar: her bitki hızdan küçük bir pay alır, tek yandan çarpınca burnu hafif çeker
    for(const o of C)if(o.n){const p=o.p,v=o.v;if(!uzak(p)&&v>1){const k=Math.max(.72,1-o.n*(tut+.05/v));p.setW(p.wvx*k,p.wvz*k);p.r+=clamp(o.yan,-3,3)*.010*Math.min(1,v/12)}vur?.(p,v,o.n)}
    this.uyanik=uy;this.cit.geometry.attributes.aB.needsUpdate=this.cicek.geometry.attributes.aB.needsUpdate=true}
  yapraklar(dt){const me=this.yap,M=this._m??=new THREE.Matrix4,q=this._q??=new THREE.Quaternion,e=this._e??=new THREE.Euler,p=this._p??=new THREE.Vector3,s=this._s??=new THREE.Vector3,c=this._c??=new THREE.Color,O=this._o??={};this.Y=this.Y.filter(y=>(y.t-=dt)>0);
    this.Y.forEach((y,i)=>{if(!y.yer){const k=Math.exp(-dt*2.3);y.vx*=k;y.vz*=k;y.vy=Math.max(y.vy-9.8*dt,-1.15);if(y.vy<0){y.x+=Math.sin(y.b+y.t*5)*dt*.55;y.z+=Math.cos(y.b*1.7+y.t*4.3)*dt*.55}y.x+=y.vx*dt;y.y+=y.vy*dt;y.z+=y.vz*dt;y.a+=y.w*dt;y.b+=y.w*.4*dt;const h=this.G.surface(y.x,y.z,-1,O).y+.02;if(y.y<h){y.y=h;y.yer=1}}
      e.set(y.yer?.12:Math.sin(y.a)*1.2,y.b,y.yer?.1:Math.cos(y.a*.8)*1.2);const b=y.s*smooth(0,1.5,y.t);me.setMatrixAt(i,M.compose(p.set(y.x,y.y,y.z),q.setFromEuler(e),s.set(b,b,b)));me.setColorAt(i,c.setRGB(...y.c))});me.count=this.Y.length;me.instanceMatrix.needsUpdate=me.instanceColor.needsUpdate=true}
}
