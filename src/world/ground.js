// Zemin: yükseklik alanı, yüzey türleri, asfalt / kaldırım / taş / çizgi örgüleri, arazi, su
import * as THREE from 'three';
import {U,DALGA,SUDA,AYNA,patch,tex,smooth,lerp,clamp,Geo,segDist,polyDist,inPoly,carve} from '../core.js';
import {Outer} from './outer.js';
import {PHONE} from '../device.js';
/** haritanın güney kenarı ile oradan çıkan yolların birleştiği dar geçiş */
const SEAM=14;
export const CURB=.13;
/** ıslak yüzey ne kadar yansıttığını alfaya yazar (isik.js okur) */
const YANSI=['#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.+gYan;'];
/** Açık amfi: sahne düzlüğü, iki oturma kademesi, aradaki gezinti yolu ve en üstteki revaklı yürüyüş yolu */
export const AMP={x:54.38,y:188.41,a:-.62,hw:1.72,y0:14.7,rise:.48,rows:10,s:1.2,r0:12,r1:24,r2:27.5,r3:39.5,R:47.5,top:24.3};
/** Haritada bina altında kaldığı için çim görünen, ama üstü açık duran yerler: çevresindeki kampüs taşı buraya da serilir. Dörtgenler, [doğu, kuzey].
 *  Diller Okulu: güney revağı, batı geçidi, avluda cam girişin iki yanı (duvarları blender/sl.blend çizer). Rektörlük: güney revağı ve ortasındaki girinti (blender/rektorluk.blend).
 *  Üniversite Merkezi: güney kanadın batı revağı ve haritadakinden içeride duran güney duvarının önü (blender/universite-merkezi.blend).
 *  FENS: kuzey ve batı revağı, iki köşe girişi (blender/fens.blend). FASS: aynı iki revak, üç köşe girişi (blender/fass.blend) */
export const TAS=[[[-103.4,0.5],[-38.6,18.8],[-39.8,23.4],[-104.7,5.0]],[[-104.6,4.8],[-100.7,5.9],[-110.8,41.5],[-114.7,40.4]],[[-89.6,23.0],[-62.7,30.6],[-63.3,32.8],[-90.2,25.2]],[[-195.8,1.9],[-139.8,18.2],[-140.9,21.9],[-196.8,5.7]],[[-175.2,11.7],[-162.1,15.5],[-163.0,18.4],[-176.0,14.6]],[[107.5,-52.6],[119.7,-87.2],[128.2,-85.1],[115.8,-49.6]],[[106.2,-46.6],[107.5,-52.6],[115.8,-49.6],[113.8,-44.1]],[[128.2,-85.1],[150.7,-79.7],[150.3,-74.9],[126.8,-81.2]],[[150.7,-79.7],[160.6,-76.4],[159.5,-72.4],[150.3,-74.9]],[[88.6,-54.2],[81.1,-56.4],[83.1,-63.4],[90.6,-61.2]],[[81.1,-56.4],[25.1,-72.6],[26.0,-75.6],[82.0,-59.4]],[[25.1,-72.6],[17.7,-74.7],[20.0,-82.1],[27.2,-80.0]],[[20.0,-82.1],[38.0,-140.2],[41.1,-139.3],[23.0,-81.1]],[[38.0,-140.2],[40.3,-147.6],[47.7,-145.5],[45.6,-138.1]],[[-4.9,-78.7],[-12.3,-80.9],[-10.0,-88.3],[-2.7,-86.1]],[[-12.3,-80.9],[-69.8,-98.3],[-68.9,-101.3],[-11.3,-84.0]],[[-69.8,-98.3],[-77.2,-100.5],[-75.0,-107.9],[-67.6,-105.6]],[[-75.0,-107.9],[-56.7,-167.9],[-53.7,-167.0],[-71.9,-106.9]],[[-56.7,-167.9],[-54.5,-175.3],[-47.1,-173.1],[-49.4,-165.7]],
  /* çatılı yollar (#82) */[[-139.2,16.5],[-113.2,23.2],[-114.8,28.6],[-141.1,21.8]],[[-35.4,17.7],[-12.9,26.3],[-14.6,31.6],[-37.6,22.9]],[[63.7,27.0],[82.2,35.1],[80.6,40.4],[62.3,32.4]],[[-2.9,-85.6],[19.8,-81.5],[18.1,-76.1],[-4.3,-80.2]],[[90.5,-60.8],[108.5,-54.1],[107.3,-48.7],[89.0,-55.4]],
  /* SUNUM'un merdiveni */[[42.9,-229.0],[49.2,-230.3],[51.4,-219.5],[45.1,-218.2]],
  /* SUNUM'un güney kaldırımındaki çukur */[[86.4,-265.7],[90,-265.7],[90,-264.4],[86.4,-264.4]],[[-374.1,253.4],[-370.8,254.5],[-372.1,258.8],[-375.5,257.7]],
  /* servis alanındaki önü açık araç bakım yeri (blender/shuttle-alani-barakalari-3.blend) */[[-17.6,-357.7],[-15.0,-368.4],[-4.5,-365.8],[-7.2,-355.2]]];
/** Helikopter pisti: arazi burada düzlenir */
export const PAD={x:-62.4,y:217.8,R:10.4,h:0};
/** r yarıçapında basamak kotu; düz: eğim çizgisi */
export function ampY(r,flat){const q=AMP;if(r<q.r0)return q.y0;const f=flat?v=>v/q.s:v=>Math.min(q.rows,Math.floor(v/q.s+1e-6)+1);if(r<q.r1)return q.y0+q.rise*f(r-q.r0);if(r<q.r2)return q.y0+q.rise*q.rows;if(r<q.r3)return q.y0+q.rise*(q.rows+f(r-q.r2));return q.top}
export let X0,Z0,GX,GZ,CELL,NX,NZ;
/** uzun kenarlı üçgenleri böl */
function refine(v,I,mx){let V=[...v],T=[...I];for(let p=0;p<9;p++){const N=[],mid=new Map();let ch=false;const L=(a,b)=>Math.hypot(V[a*2]-V[b*2],V[a*2+1]-V[b*2+1]),M=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let i=mid.get(k);if(i===undefined){i=V.length/2;V.push((V[a*2]+V[b*2])/2,(V[a*2+1]+V[b*2+1])/2);mid.set(k,i)}return i};
  for(let i=0;i<T.length;i+=3){const a=T[i],b=T[i+1],c=T[i+2],s=[L(a,b)>mx,L(b,c)>mx,L(c,a)>mx],n=s.filter(Boolean).length;if(!n){N.push(a,b,c);continue}ch=true;const r=n===1?[[a,b,c],[b,c,a],[c,a,b]][s.indexOf(true)]:n===2?[[b,c,a],[c,a,b],[a,b,c]][s.indexOf(false)]:null;
    if(n===1){const m=M(r[0],r[1]);N.push(r[0],m,r[2],m,r[1],r[2])}else if(n===2){const m=M(r[0],r[1]),k=M(r[1],r[2]);N.push(m,r[1],k,r[0],m,k,r[0],k,r[2])}else{const x=M(a,b),y=M(b,c),z=M(c,a);N.push(a,x,z,x,b,y,z,y,c,x,y,z)}}
  T=N;if(!ch)break}return[new Float32Array(V),new Uint32Array(T)]}
/** telefon: komşu parçaları tek örgüde topla, çizim sayısı azalsın */
function gather(g,S){const M=new Map();for(const me of g.children){const c=me.geometry.boundingSphere.center,k=Math.floor(c.x/S)+','+Math.floor(c.z/S);let l=M.get(k);if(!l)M.set(k,l=[]);l.push(me)}
  for(const l of M.values()){if(l.length<2)continue;let n=0,m=0;for(const q of l){n+=q.geometry.attributes.position.count;m+=q.geometry.index.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),I=new Uint32Array(m),W=l[0].geometry.attributes.aW&&new Float32Array(n*2);let a=0,b=0;for(const q of l){const e=q.geometry,J=e.index.array;P.set(e.attributes.position.array,a*3);N.set(e.attributes.normal.array,a*3);W?.set(e.attributes.aW.array,a*2);for(let i=0;i<J.length;i++)I[b+i]=J[i]+a;a+=e.attributes.position.count;b+=J.length;if(q!==l[0])g.remove(q)}
    const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(P,3));e.setAttribute('normal',new THREE.BufferAttribute(N,3));if(W)e.setAttribute('aW',new THREE.BufferAttribute(W,2));e.setIndex(new THREE.BufferAttribute(I,1));e.computeBoundingSphere();l[0].geometry=e}}
// Düzlemsel yansımayı okur (goruntu/ayna.js). Yansıyan şeyin sudan uzaklığı derinlikten bulunur: yakındaki korkuluk az, karşı kıyı çok dalgalanır
const AYNAF=`uniform sampler2D tAyna,tAynaD; uniform mat4 uAynaM,uAynaI; uniform float uAyna;
 vec3 aynada(vec3 P,vec2 e){vec3 V=normalize(P-cameraPosition),R=reflect(V,normalize(vec3(-e.x,1.,-e.y)));R.y=max(R.y,.012);R=normalize(R);
  vec4 q=uAynaM*vec4(P,1.);vec2 u=q.xy/q.w;for(int i=0;i<2;i++){vec4 w=uAynaI*vec4(u,textureLod(tAynaD,u,0.).r,1.);float d=w.w<=0.?400.:clamp(distance(w.xyz/w.w,P),.2,400.);q=uAynaM*vec4(P+R*d,1.);u=clamp(q.xy/q.w,.002,.998);}
  // yarım boydaki yapraklar keskin okunursa kamera yürürken kıpırdar: yumuşak ve dikeyde üç noktadan okunur, suda yansıma zaten dikey uzar
  vec3 c=vec3(0.);for(int i=-1;i<2;i++)c+=min(textureLod(tAyna,vec2(u.x,clamp(u.y+float(i)*.008,.002,.998)),1.5).rgb,vec3(6.));return c/3.;}`;
export class Ground{
  constructor(m,bin,splat,far,south){
    this.south=south;this.m=m;this.far=far;[X0,,GX,GZ]=m.box;Z0=-(m.box[1]+GZ);CELL=m.cell;NX=GX/CELL+1;NZ=GZ/CELL+1;this.splatImg=splat;
    const V=(C,[o,n])=>new C(bin,o,n);this.bin=bin;const q=V(Int16Array,m.H);const H=this.H=new Float32Array(q.length);for(let i=0;i<q.length;i++)H[i]=q[i]/500+26;
    {const q=AMP,C=(x,y)=>Math.round((-y-Z0)/CELL)*NX+Math.round((x-X0)/CELL),D=H.slice(),i0=Math.floor((q.x-60-X0)/CELL),i1=Math.ceil((q.x+60-X0)/CELL),j0=Math.floor((-q.y-60-Z0)/CELL),j1=Math.ceil((-q.y+60-Z0)/CELL);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i*CELL-q.x,y=-(Z0+j*CELL)-q.y,r=Math.hypot(x,y);if(r>57)continue;const k=j*NX+i,h0=D[k],a=Math.atan2(y,x),da=Math.abs(Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a))),R=Math.max(r,41),far=D[C(q.x+Math.cos(a)*R,q.y+Math.sin(a)*R)],st=r<13?q.y0:lerp(q.y0,far,smooth(13,41,r)),sd=smooth(0,1,(da-q.hw)*Math.max(r,1)/8),h=lerp(ampY(r,1)-(r>q.r0-1?.55:.35),st-(r<13.6?.35:0),sd);H[k]=lerp(h,h0,smooth(46.5,56,r))}}
    {const q=PAD,R0=q.R+1.4+CELL*1.5,R1=R0+11,i0=Math.floor((q.x-R1-X0)/CELL),i1=Math.ceil((q.x+R1-X0)/CELL),j0=Math.floor((-q.y-R1-Z0)/CELL),j1=Math.ceil((-q.y+R1-Z0)/CELL);let s=0,n=0;const each=f=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=X0+i*CELL-q.x,r=Math.hypot(x,-(Z0+j*CELL)-q.y);f(j*NX+i,r,smooth(0,.7,-x/r))}};each((k,r)=>{if(r<q.R){s+=H[k];n++}});q.h=s/n;each((k,r,b)=>{if(r<R1)H[k]=lerp(q.h,H[k],smooth(R0-3.3*b,R1-6.3*b,r))})/* batıdaki etek kısa: göl koşu yolu yana yatmasın. Doğusundan araba yolu geçer, orası değişmez */}
    this.sA=V(Int8Array,m.sA);this.sU=V(Int8Array,m.sU);this.cls=V(Uint8Array,m.cls);this.lakes=m.water.map(l=>{const P=l.p.map(q=>[q[0],-q[1]]),x=P.map(q=>q[0]),z=P.map(q=>q[1]);return{P,y:l.y,big:l.big,b:[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]}});this.sahaDuz();this.kotKur();
  }
  /** TAS dörtgenlerini taş yola çevirir: ayak sesi, çim ve arazi kotu haritadaki taş yolla aynı kuraldan gelir. Dönen: drape'in sereceği örgüler */
  tasKur(){return this.tas=TAS.map(q=>{const P=q.map(p=>[p[0],-p[1]]),x=P.map(p=>p[0]),z=P.map(p=>p[1]);
    for(let j=Math.floor(Math.min(...z)-Z0);j<=Math.max(...z)-Z0;j++)for(let i=Math.floor(Math.min(...x)-X0);i<=Math.max(...x)-X0;i++){const X=X0+i+.5,Z=Z0+j+.5,k=j*GX+i;if(this.cls[k]&3||!inPoly(X,Z,P))continue;this.cls[k]=2;this.sU[k]=-20*clamp(polyDist(X,Z,P),.5,6)}this.bare(q);
    const[A,B,C,D]=q,n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/1.5),m=Math.ceil(Math.hypot(D[0]-A[0],D[1]-A[1])/1.5),v=[],I=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)for(const k of[0,1])v.push(lerp(lerp(A[k],B[k],i/n),lerp(D[k],C[k],i/n),j/m));
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b+1,a,b+1,b)}return[new Float32Array(v),new Uint32Array(I)]})}
  /** Spor sahaları terazide durur: saha tek kota iner, çevresi çim şevle araziye bağlanır. Asfalta yaklaşınca etki azalıp biter, yol yerinde kalır */
  sahaDuz(){for(const q of this.m.pitch){if(q[0][1]>1000)continue;/* güney parçası kendi arazisini kullanır */const P=q.map(p=>[p[0],-p[1]]),x=P.map(p=>p[0]),z=P.map(p=>p[1]),H=this.H,L=[],buyuk=Math.max(...z)-Math.min(...z)>80,pay=buyuk?4.2:.8;let s=0,n=0;/* halı sahanın yanından yaya yolu geçer, payı dardır */
    for(let j=Math.floor((Math.min(...z)-14-Z0)/CELL);j<=(Math.max(...z)+14-Z0)/CELL;j++)for(let i=Math.floor((Math.min(...x)-14-X0)/CELL);i<=(Math.max(...x)+14-X0)/CELL;i++){const X=X0+i*CELL,Z=Z0+j*CELL,ic=inPoly(X,Z,P),d=polyDist(X,Z,P)*(ic?-1:1);if(d>14)continue;const k=j*NX+i;if(ic){s+=H[k];n++}L.push([k,d,this.dA(X,Z)])}
    const h=s/n;for(const[k,d,a]of L){const e=clamp(Math.abs(H[k]-h)*3.5,2.5,11);H[k]=lerp(H[k],h,(1-smooth(pay,pay+e,d))*(buyuk?smooth(2.2,5,a):smooth(.8,3,a)))}}}

  /** pürüzsüz (karesel B-spline) yükseklik */
  h(x,z){if(this.south&&z>Z0+GZ-1){const y=this.south.h(x,z),k=z-Z0-GZ;return k<SEAM?lerp(this.h0(x,z),y,smooth(0,SEAM,k)):y}return this.h0(x,z)}
  h0(x,z){let u=clamp((x-X0)/CELL,1,NX-2.01),v=clamp((z-Z0)/CELL,1,NZ-2.01);const i=Math.round(u),j=Math.round(v),a=u-i,b=v-j,H=this.H,k=j*NX+i,x0=.5*(.5-a)**2,x1=.75-a*a,x2=.5*(.5+a)**2;
    return(H[k-NX-1]*x0+H[k-NX]*x1+H[k-NX+1]*x2)*.5*(.5-b)**2+(H[k-1]*x0+H[k]*x1+H[k+1]*x2)*(.75-b*b)+(H[k+NX-1]*x0+H[k+NX]*x1+H[k+NX+1]*x2)*.5*(.5+b)**2}
  sd(A,x,z){let u=clamp(x-X0-.5,0,GX-1.01),v=clamp(z-Z0-.5,0,GZ-1.01);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*GX+i;return((A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+GX]*(1-a)+A[k+GX+1]*a)*b)/20}
  /** asfalt kenarına uzaklık (içeride eksi, en çok 6,3 m) */
  dA(x,z){if(this.south&&z>Z0+GZ)return this.south.dA(x,z);return this.sd(this.sA,x,z)}
  c(x,z){const i=(x-X0)|0,j=(z-Z0)|0;return i>=0&&j>=0&&i<GX&&j<GZ?this.cls[j*GX+i]:0}
  off(d){return clamp(d*.06-.02,-.28,.10)}
  /** Araç için: yükseklik + yüzey (0 asfalt, 1 kaldırım/taş, 2 çim, 3 toprak yol) */
  surface(x,z,_,o,raw=false){
    const q=raw?null:this.zone(x,z);if(q){o.y=q.y(x,-z);o.m=1;return o}
    if(this.south&&z>Z0+GZ){this.south.surface(x,z,o);if(z<Z0+GZ+SEAM)o.y=this.h(x,z);return o}const h=this.h(x,z),a=this.sd(this.sA,x,z);if(a<=0){o.y=h;o.m=0;return o}const c=this.c(x,z);
    if(c&16){o.y=h+CURB*smooth(0,.3,a);o.m=1}else if(c&2){o.y=h+.04+(CURB-.04)*this.kt(x,z);o.m=1}else if(c&64){o.y=h+.07;o.m=2}else{o.y=h+lerp(this.off(this.sd(this.sU,x,z)),CURB-.035,this.kt(x,z))*smooth(0,.8,a);o.m=c&1?0:c&8?3:2}return o}
  /** bina içi zeminler ve kapı rampaları: {P, y(x,kuzey)} */
  setZones(Z){this.zones=Z;const M=this.zm=new Uint8Array(GX*GZ);Z.forEach((q,k)=>{const xs=q.P.map(p=>p[0]),ys=q.P.map(p=>-p[1]);for(let j=Math.floor(Math.min(...ys)-Z0)-1;j<=Math.max(...ys)-Z0+1;j++)for(let i=Math.floor(Math.min(...xs)-X0)-1;i<=Math.max(...xs)-X0+1;i++)M[j*GX+i]=1})}
  /** çim bitmeyen döşeme alanı */
  bare(P){const M=this.zb??=new Uint8Array(GX*GZ),xs=P.map(p=>p[0]),ys=P.map(p=>-p[1]);for(let j=Math.floor(Math.min(...ys)-Z0);j<=Math.max(...ys)-Z0;j++)for(let i=Math.floor(Math.min(...xs)-X0);i<=Math.max(...xs)-X0;i++)if(inPoly(X0+i+.5,-(Z0+j+.5),P))M[j*GX+i]=1}
  zone(x,z){const M=this.zm;if(!M)return null;if(z>Z0+GZ){for(const q of this.zoneS??=this.zones.filter(q=>-q.P[0][1]>Z0+GZ))if(inPoly(x,-z,q.P))return q;return null}const i=(x-X0)|0,j=(z-Z0)|0;if(i<0||j<0||i>=GX||j>=GZ||!M[j*GX+i])return null;for(const q of this.zones)if(inPoly(x,-z,q.P))return q;return null}
  /** yürüyen kişi için: y yüksekliğindekinin ayak basacağı kot (üst katlar ve merdivenler dahil) */
  foot(x,z,y,o){this.surface(x,z,0,o);let b=o.y;for(const d of this.decks||[]){if(x<d.b[0]||x>d.b[1]||-z<d.b[2]||-z>d.b[3]||!d.in(x,-z))continue;const h=d.y(x,-z);if(h<=y+.62&&(h>b||b>y+.62))b=h}return b}
  /** arazi ve kaplama örgülerinde bina içlerini boşalt */
  hollow(prisms){const todo=[...this.chunks.map(c=>c.L[0])];for(const g of this.drapes)todo.push(...g.children);for(const me of todo){const s=me.geometry.boundingSphere,L=prisms.filter(q=>Math.hypot(q.P[0][0]-s.center.x,-q.P[0][1]-s.center.z)<s.radius+70);if(!L.length)continue;
      const p=me.geometry.attributes.position.array,n=me.geometry.attributes.normal.array,w=me.geometry.attributes.aW?.array,I=me.geometry.index.array,P=[],N=[],Q=[],J=[],g=k=>[p[k*3],p[k*3+1],p[k*3+2],n[k*3],n[k*3+1],n[k*3+2],w?w[k*2]:0,w?w[k*2+1]:0],put=T=>{const k=P.length/3;for(const v of T){P.push(v[0],v[1],v[2]);N.push(v[3],v[4],v[5]);Q.push(v[6],v[7])}for(let j=1;j<T.length-1;j++)J.push(k,k+j,k+j+1)};let ch=false;
      const old=[];for(let i=0;i<I.length;i+=3){if(carve([g(I[i]),g(I[i+1]),g(I[i+2])],L,put))ch=true;else old.push(I[i],I[i+1],I[i+2])}if(!ch)continue;
      const k=p.length/3,A=new Float32Array(p.length+P.length),B=new Float32Array(A.length);A.set(p);A.set(P,p.length);B.set(n);B.set(N,p.length);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(A,3));ge.setAttribute('normal',new THREE.BufferAttribute(B,3));if(w){const C=new Float32Array(w.length+Q.length);C.set(w);C.set(Q,w.length);ge.setAttribute('aW',new THREE.BufferAttribute(C,2))}/* kaplama türü kaybolmasın */ge.setIndex([...old,...J.map(v=>v+k)]);ge.computeBoundingSphere();me.geometry=ge}}
  /** ağaç, lamba vb. için boş mu */
  kind(x,z){return this.c(x,z)&(1|2|8|16|32|64|128)?1:0}
  isWood(x,z){return this.c(x,z)&4?1:0}
  verts(e){if(e.length===2)return e;const[o,n,oi,ni]=e;return[new Float32Array(this.bin,o,n),new Uint32Array(this.bin,oi,ni)]}

  /** merdivenin ağzındaki düz taş (campus.json "stair", d 2): arazi 2 m'lik ızgarada keskin kenar yapamaz, meydan basamağın dibine kadar kendi deseniyle uzar */
  duzTas(mat,tur,scene){for(const{w,p:[a,b],d}of this.m.stair||[]){if(d!==2)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*w/2,ny=(b[0]-a[0])/l*w/2,V=[[a[0]-nx,a[1]-ny],[b[0]-nx,b[1]-ny],[b[0]+nx,b[1]+ny],[a[0]+nx,a[1]+ny]],y=a[2]+.045,g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(V.flatMap(q=>[q[0],y,-q[1]]),3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));if(tur)g.setAttribute('aW',new THREE.Float32BufferAttribute(V.flatMap(q=>tur(...q)),2));g.setIndex([0,1,2,0,2,3]);const me=new THREE.Mesh(g,mat);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}}
  /** önceden üçgenlenmiş düz örgüyü araziye oturtur */
  drape(list,mat,lift,scene,shadow=true,fine=0,tur=null,tas=false){
    const g=new THREE.Group();for(const e of list){let[v,I]=this.verts(e);if(fine)[v,I]=refine(v,I,fine);const n=v.length/2,P=new Float32Array(n*3),N=new Float32Array(n*3);
      for(let i=0;i<n;i++){const x=v[i*2],z=-v[i*2+1],e=1.2,dx=(this.h(x+e,z)-this.h(x-e,z))/(2*e),dz=(this.h(x,z+e)-this.h(x,z-e))/(2*e),l=Math.hypot(dx,1,dz);P[i*3]=x;P[i*3+1]=this.h(x,z)+lift+(tas?this.kt(x,z)*(CURB-lift):0);P[i*3+2]=z;N[i*3]=-dx/l;N[i*3+1]=1/l;N[i*3+2]=-dz/l}
      const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('normal',new THREE.BufferAttribute(N,3));ge.setIndex(new THREE.BufferAttribute(I,1));if(tur){const A=new Float32Array(n*2);for(let i=0;i<n;i++){const q=tur(v[i*2],v[i*2+1]);A[i*2]=q[0];A[i*2+1]=q[1]}ge.setAttribute('aW',new THREE.BufferAttribute(A,2))}ge.computeBoundingSphere();
      const me=new THREE.Mesh(ge,mat);me.receiveShadow=shadow;me.matrixAutoUpdate=false;g.add(me)}
    if(PHONE)gather(g,170);
    scene.add(g);(this.drapes??=[]).push(g);return g}

  /** yaya yüzeyinin türü: 0 mahalle taşı, 1 kampüs betonu (yol boyunca tuğla şeritli), 2 çim, 3 göl çevresindeki kiremit koşu yolu.
   *  Halka yolun yalnız iç yanında kaldırım vardır; dışı ve göl yolu çimle biter. Dönen: [yol boyunca metre, tür] */
  yayaTuru(){
    const m=this.m,S=16,g=new Map(),ad=(P,w,o)=>{let s=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e={a,b,l,s,w,...o};s+=l;for(let x=Math.floor((Math.min(a[0],b[0])-9)/S);x<=Math.floor((Math.max(a[0],b[0])+9)/S);x++)for(let y=Math.floor((Math.min(a[1],b[1])-9)/S);y<=Math.floor((Math.max(a[1],b[1])+9)/S);y++){const k=x+'_'+y;g.has(k)?g.get(k).push(e):g.set(k,[e])}}};
    const R=m.roads.filter(r=>r.c&&r.k===0),halka=R.reduce((a,b)=>b.p.length>a.p.length&&b.h==='unclassified'?b:a,{p:[],h:''}),gol=R.find(r=>r.h==='unclassified'&&r.p.some(p=>Math.hypot(p[0]+178,p[1]-433)<6)),kos=m.foot.find(f=>Math.hypot(f.p[0][0]+112,f.p[0][1]-125.4)<1&&f.p.length>30);
    for(const r of R)ad(r.p,r.w,{r});if(kos)ad(kos.p,kos.w,{kos:1});
    const A=(x,y)=>this.c(x,-y)&1,bul=(x,y,k)=>{let b=null,d=9;for(const e of g.get(Math.floor(x/S)+'_'+Math.floor(y/S))||[]){if(!!e.kos!==k)continue;const ux=e.b[0]-e.a[0],uy=e.b[1]-e.a[1],t=clamp(((x-e.a[0])*ux+(y-e.a[1])*uy)/(e.l*e.l||1),0,1),q=Math.hypot(e.a[0]+ux*t-x,e.a[1]+uy*t-y)-e.w/2;if(q<d){d=q;b={e,d,s:e.s+t*e.l,n:[-uy/(e.l||1),ux/(e.l||1)]}}}return b};
    const kampus=(x,y)=>inPoly(x,y,m.campus)||inPoly(x,y,halka.p);
    return{walk:(x,y)=>{const b=bul(x,y,false);if(!b)return[0,kampus(x,y)?1:0];const r=b.e.r;let t=1;if(r===halka)t=inPoly(x,y,halka.p)?1:2;else if(r===gol){const k=bul(x,y,true);t=k&&k.s<14&&k.d<.5?1:2}/* koşu yolunun ağzı taş, yola çimden çıkılmaz */
        // ana kapının içindeki orta refüj çimdir: iki yanında da asfalt var
        if(x>-402&&x<-292&&y>-262&&y<-146){let k=0;for(const s of[-1,1])for(let o=1;o<8;o+=1.5)if(A(x+b.n[0]*o*s,y+b.n[1]*o*s)){k++;break}if(k===2)t=2}
        return[b.s,t]},
      pave:(x,y)=>{const b=bul(x,y,true);return[b?b.s:0,b&&b.d<1.4?3:kampus(x,y)?1:0]}}}

  /** KATMANLAR. Bordür ve kaldırım kenarında (kot=1) zemin bordür hizasına yükselir; çim ve taş yol aynı alanı izler:
   *  çim CURB-.035, taş yol ve kaldırım CURB. Uzakta çim off(d), taş .04. Böylece çim hep kaplamanın altında kalır. */
  kotKur(){
    const kot=this.kot=new Uint8Array(NX*NZ),B=this.bord=new Uint8Array(GX*GZ),{curb,skirt}=this.m.mesh,yur=([o,n,oi,ni],bord)=>{const v=new Float32Array(this.bin,o,n),O=new Uint32Array(this.bin,oi,ni);for(let l=0;l+1<ni;l++)for(let i=O[l];i+1<O[l+1];i++){const ax=v[i*2],az=-v[i*2+1],dx=v[i*2+2]-ax,dz=-v[i*2+3]-az,L=Math.hypot(dx,dz)||1,k=Math.ceil(L/.7);
      if(!bord&&!(this.c(ax+dx/2+dz/L*.3,az+dz/2-dx/L*.3)&16))continue;
      for(let s=0;s<=k;s++){const x=ax+dx*s/k,z=az+dz*s/k,a=Math.round((x-X0)/CELL),b=Math.round((z-Z0)/CELL);for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if(a+p>=0&&b+q>=0&&a+p<NX&&b+q<NZ)kot[(b+q)*NX+a+p]=1;
        if(bord){const c=Math.floor(x-X0),d=Math.floor(z-Z0);for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if(c+p>=0&&d+q>=0&&c+p<GX&&d+q<GZ)B[(d+q)*GX+c+p]=1}}}};
    if(curb)yur(curb,true);if(skirt)yur(skirt,false)}
  /** bordür hizasına yükselme payı 0..1 */
  kt(x,z){const u=clamp((x-X0)/CELL,0,NX-1.01),v=clamp((z-Z0)/CELL,0,NZ-1.01),i=u|0,j=v|0,a=u-i,b=v-j,K=this.kot,k=j*NX+i;return(K[k]*(1-a)+K[k+1]*a)*(1-b)+(K[k+NX]*(1-a)+K[k+NX+1]*a)*b}
  /** arazinin asfalt altında kalan, çizilmeyecek kısmı (eksi = çizilmez): bordürlü kenarda tam bordürün altından, diğerlerinde 20 cm içeriden */
  kesDoku(){const kes=this.kes=new Uint8Array(GX*GZ);for(let i=0;i<kes.length;i++)kes[i]=clamp(128+Math.min(this.sA[i]+4,this.bord[i]?this.sA[i]-3:127),0,255);
    const t=new THREE.DataTexture(kes,GX,GZ,THREE.RedFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t}

  buildTerrain(scene){
    this.tasKur();const kn=this.kesDoku();
    const st=new THREE.Texture(this.splatImg);st.flipY=false;st.colorSpace=THREE.NoColorSpace;st.anisotropy=8;st.generateMipmaps=true;st.minFilter=THREE.LinearMipmapLinearFilter;st.needsUpdate=true;this.splatTex=st;if(PHONE){this.splatImg=null;st.onUpdate=()=>{st.source.data=null;st.onUpdate=null}}
    const mk=out=>patch(new THREE.MeshStandardMaterial({roughness:.95}),{key:'terrain'+out,
      uniforms:{tS:{value:st},tG:{value:this.grassTex=tex('textures/grass_diff.webp')},tGn:{value:tex('textures/grass_nor.webp',{srgb:false})},tA:{value:tex('textures/asphalt_diff.webp')},tP:{value:tex('textures/paving_diff.webp')},tK:{value:kn},uB:{value:new THREE.Vector4(X0,Z0,GX,GZ)}},
      v:[['#include <common>','#include <common>\nvarying vec3 vW;'+(out?' attribute vec2 aLand; varying vec2 vL;':'')],['#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'+(out?'vL=aLand;':'')]],
      f:[['#include <common>',`#include <common>
        varying vec3 vW; uniform sampler2D tS,tG,tGn,tA,tP,tNoise; uniform vec4 uB; ${out?'':'uniform sampler2D tK;'} uniform float uWet; float gHard; vec3 gN; ${out?'varying vec2 vL; float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}':''}`],
       ['#include <map_fragment>',`
        vec2 w=vW.xz; ${out?'':'if(texture2D(tK,(w-uB.xy)/uB.zw).r<.5)discard;'} vec4 sp=texture2D(tS,(w-uB.xy)/uB.zw); if(any(greaterThan(abs((w-uB.xy)/uB.zw-.5),vec2(.499)))) sp=vec4(0.);
        float dist=length(vViewPosition);
        float n1=texture2D(tNoise,w/173.).r,n2=texture2D(tNoise,w/31.+.3).r,n3=texture2D(tNoise,w/2.7).r;
        vec2 wr=mat2(.8,-.6,.6,.8)*w;
        vec3 ga=texture2D(tG,w/2.6).rgb,gb=texture2D(tG,wr/7.3).rgb; vec3 g0=mix(ga,gb,clamp(.35+dist/60.,.35,.75));
        float gl=dot(g0,vec3(.3,.55,.15));
        vec3 fresh=vec3(.53,.94,.26)*gl*1.40,dry=vec3(.88,.95,.40)*gl*1.36;
        vec3 grass=mix(mix(fresh,dry,smoothstep(.50,.92,n1*.6+n2*.5)),g0,.14);
        grass*=.72+.5*n2;
        vec3 floorC=mix(vec3(.75,.58,.40)*gl*1.15,fresh*.5,smoothstep(.45,.62,n2));
        float fw=min(.18+dist*.002,.4); float dirt=smoothstep(.22,.62,min(sp.r,sp.g)+(n3-.5)*.35);
        float aA=smoothstep(.5-fw,.5+fw,sp.r)*(1.-dirt),aP=0.*sp.g,aB=smoothstep(.25,.75,sp.b+(n2-.5)*.5);
        vec3 asp=vec3(dot(texture2D(tA,w/3.7).rgb,vec3(.3,.5,.2)))*mix(.74,1.0,n2)*1.04, pav=mix(texture2D(tP,w/2.4).rgb,vec3(.42,.385,.32),.75)*mix(.85,1.15,n2);
        float dl=dot(texture2D(tA,w/2.9).rgb,vec3(.33)),dl2=dot(texture2D(tA,wr/9.).rgb,vec3(.33)); vec3 drt=mix(vec3(.56,.44,.31),vec3(.70,.60,.46),n2)*(.45+1.6*mix(dl,dl2,.4))*mix(.8,1.15,n3)*.95;
        vec3 col=mix(grass,floorC,aB); ${out?`{vec2 fq=mat2(.94,.34,-.34,.94)*w+18.*vec2(n1,n2),fs=vec2(150.,92.),fc=floor(fq/fs),ff=abs(fract(fq/fs)-.5)*fs; float fh=h2(fc),row=.92+.08*sin((fh>.5?fq.x:fq.y)*2.2)*exp(-dist/160.);
          vec3 fl=(fh<.34?vec3(.36,.29,.13):fh<.52?vec3(.17,.115,.07):fh<.70?vec3(.24,.27,.09):vec3(.12,.19,.05))*(.75+.6*n2)*row; float ed=smoothstep(2.,5.,min(fs.x*.5-ff.x,fs.y*.5-ff.y)); col=mix(col,mix(grass*.55,fl,ed),vL.y*step(.18,fh)*.9); col=mix(col,vec3(.055,.085,.025)*(.7+.7*n2),smoothstep(.25,.7,vL.x)*.85);}`:''} col=mix(col,drt,dirt*.96); col=mix(col,pav,aP); col=mix(col,asp,aA);
        diffuseColor.rgb=col*(1.-uWet*mix(.22,.42,aA+aP)); gHard=aA+aP; gN=texture2D(tGn,w/2.6).xyz*2.-1.;`],
       ['#include <roughnessmap_fragment>','float roughnessFactor=mix(1.,.86,gHard)-uWet*gHard*.45;'],
       ['#include <normal_fragment_maps>','{float k=(1.-gHard)*.55*exp(-length(vViewPosition)/45.); normal=normalize(normal+(viewMatrix*vec4(gN.x*k,0.,-gN.y*k,0.)).xyz);}']]});
    const mat=this.mat=mk('');
    const cs=PHONE?80:40,g=new THREE.Group(),H=this.H;this.chunks=[];
    const Y=new Float32Array(NX*NZ);
    const sahaYan=(x,z)=>{for(let q=-CELL;q<=CELL;q+=CELL)for(let p=-CELL;p<=CELL;p+=CELL)if(this.c(x+p,z+q)&64)return true;return false};/* sahaya bitişik köşe: çim kenarı basamaklanmasın */
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*CELL,z=Z0+j*CELL,d=this.sd(this.sU,x,z);let y=this.h0(x,z);const c=this.c(x,z);if(c&64)y-=.03+(i&&j&&i<NX-1&&j<NZ-1?.18*smooth(.04,.2,Math.hypot(H[j*NX+i+1]-H[j*NX+i-1],H[(j+1)*NX+i]-H[(j-1)*NX+i])/(2*CELL)):0);/* şevde çim yüzeyi kaba örülür, arazi onu delmesin */else if(this.kot[j*NX+i])y+=CURB-.035-(c&2?.09*smooth(.6,1.6,-d):0);/* kaplamanın iyice altındaki köşe biraz aşağıda: çim kaplamayı delmesin */else if(!(c&32))y+=sahaYan(x,z)?Math.min(.05,this.off(d)):this.off(d);Y[j*NX+i]=y}
    const nrm=(i,j)=>{const a=H[j*NX+Math.max(i-1,0)],b=H[j*NX+Math.min(i+1,NX-1)],c=H[Math.max(j-1,0)*NX+i],d=H[Math.min(j+1,NZ-1)*NX+i];const x=(a-b)/(2*CELL),z=(c-d)/(2*CELL),l=Math.hypot(x,1,z);return[x/l,1/l,z/l]};
    const mn=(i,j,r)=>{let m=1e9;for(let b=-r;b<=r;b+=2)for(let a=-r;a<=r;a+=2)m=Math.min(m,Y[clamp(j+b,0,NZ-1)*NX+clamp(i+a,0,NX-1)]);return m};
    const cache={};
    for(let cj=0;cj+1<NZ;cj+=cs)for(let ci=0;ci+1<NX;ci+=cs){const L=[];
      for(const st of[1,4]){const n=Math.floor(Math.min(cs,NX-1-ci)/st),k=Math.floor(Math.min(cs,NZ-1-cj)/st),W=n+3,P=new Float32Array(W*(k+3)*3),N=new Float32Array(P.length);let q=0;
        for(let b=-1;b<=k+1;b++)for(let a=-1;a<=n+1;a++){const i=ci+clamp(a,0,n)*st,j=cj+clamp(b,0,k)*st,sk=a<0||b<0||a>n||b>k?3:0,u=nrm(i,j);P[q]=X0+i*CELL;P[q+1]=(st>1?mn(i,j,2)-.06:Y[j*NX+i])-sk;P[q+2]=Z0+j*CELL;N[q]=u[0];N[q+1]=u[1];N[q+2]=u[2];q+=3}
        const key=n+'_'+k;let I=cache[key];if(!I){const l=[];for(let b=0;b<k+2;b++)for(let a=0;a<n+2;a++){const v=b*W+a;l.push(v,v+W,v+1,v+1,v+W,v+W+1)}I=cache[key]=new THREE.BufferAttribute(new Uint16Array(l),1)}
        const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('normal',new THREE.BufferAttribute(N,3));ge.setIndex(I);ge.computeBoundingSphere();const me=new THREE.Mesh(ge,mat);me.receiveShadow=true;me.matrixAutoUpdate=false;g.add(me);L.push(me)}
      this.chunks.push({x:X0+(ci+cs/2)*CELL,z:Z0+(cj+cs/2)*CELL,L})}
    this.lod({x:0,z:0});
    scene.add(g);this.terrain=g;
    // haritanın bittiği yerin ötesi
    const o=this.outer=new Outer(this,this.far);o.terrain(scene,this.outMat=mk('dis'));o.roads(scene);o.buildings(scene);
  }
  lod(p){for(const[L,b,R]of this.yakin||[]){const g=Math.hypot(Math.max(b[0]-p.x,p.x-b[1],0),Math.max(b[2]-p.z,p.z-b[3],0))<R;for(const o of L)o.visible=g} // uzakta gizlenenler (kiyi.js)
    for(const c of this.chunks){const n=Math.max(Math.abs(c.x-p.x),Math.abs(c.z-p.z))<(PHONE?150:165);c.L[0].visible=n;c.L[1].visible=!n}}

  buildRoads(scene){
    const m=this.m,u8=new Uint8Array(GX*GZ);for(let i=0;i<u8.length;i++)u8[i]=this.sA[i]+128;
    const ts=new THREE.DataTexture(u8,GX,GZ,THREE.RedFormat);ts.magFilter=ts.minFilter=THREE.LinearFilter;ts.unpackAlignment=1;ts.needsUpdate=true;const uB={value:new THREE.Vector4(X0,Z0,GX,GZ)};
    const T={tA:{value:tex('textures/asphalt_diff.webp',{aniso:16})},tAn:{value:tex('textures/asphalt_nor.webp',{srgb:false,aniso:16})},tP:{value:tex('textures/paving_diff.webp',{aniso:16})},tPn:{value:tex('textures/paving_nor.webp',{srgb:false})}};
    const vs=[['#include <common>','#include <common>\nvarying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvW=position;']],nf=['#include <normal_fragment_maps>','{float k=gNk*exp(-length(vViewPosition)/30.); normal=normalize(normal+(viewMatrix*vec4(gNt.x*k,0.,-gNt.y*k,0.)).xyz);}'];
    const road=out=>patch(new THREE.MeshStandardMaterial(),{key:'road2'+(out?'d':''),uniforms:{...T,tSd:{value:ts},uB},v:out?[[vs[0][0],vs[0][1]+' attribute float aE; varying float vE;'],[vs[1][0],vs[1][1]+'vE=aE;']]:vs,
      f:[['#include <common>',`#include <common>
        varying vec3 vW; ${out?'varying float vE;':''} uniform sampler2D tA,tAn,tSd,tNoise; uniform vec4 uB; uniform float uWet; float gR; vec3 gNt; float gNk; float gYan=0.;
        float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`],
       ['#include <map_fragment>',`vec2 w=vW.xz; float e=${out?'vE':'(128.-texture2D(tSd,(w-uB.xy)/uB.zw).r*255.)/20.'};
        float n1=texture2D(tNoise,w/61.).r,n2=texture2D(tNoise,w/13.).r,n3=texture2D(tNoise,w/2.3).g,n4=texture2D(tNoise,w/310.).r;
        vec3 a1=texture2D(tA,w/3.1).rgb,a2=texture2D(tA,(mat2(.6,-.8,.8,.6)*w)/8.7).rgb; vec3 asp=mix(a1,a2,.42); asp=mix(vec3(dot(asp,vec3(.3,.5,.2))),asp,.3)*vec3(1.02,1.,.965)*mix(.74,.98,smoothstep(.3,.7,n4));
        float band=exp(-pow((e-.95)/.38,2.))+.9*exp(-pow((e-2.55)/.38,2.)); asp*=mix(1.,.87,band)*mix(.84,1.12,n1)*mix(.94,1.05,n2);
        vec2 cr=mat2(.766,.643,-.643,.766)*w; vec2 pc=floor(cr/19.); float ph=h2(pc); if(ph>.72){vec2 q=abs(cr-(pc+.3+.4*vec2(h2(pc+3.),h2(pc+7.)))*19.)-vec2(.8+3.*h2(pc+1.),.5+1.4*h2(pc+5.)); float mm=max(q.x,q.y),fw=fwidth(mm); asp=mix(asp,asp*(.68+.14*h2(pc+9.)),1.-smoothstep(-fw,fw,mm)); asp*=1.-.4*(1.-smoothstep(.03,.05+fw,abs(mm)));}
        float crack=smoothstep(.006,.0,abs(texture2D(tNoise,w/9.+texture2D(tNoise,w/3.).rg*.05).r-.5))*smoothstep(.60,.74,n1); asp*=1.-.45*crack;
        asp*=mix(.72,1.,smoothstep(0.,.5,e+(n3-.5)*.2))*vec3(1.2,1.17,1.11);
        diffuseColor.rgb=asp; gR=mix(.93,.80,band*.8); gNt=(texture2D(tAn,w/3.1).xyz*2.-1.); gNk=.75; if(uWet>0.){float gol=smoothstep(.40,.66,n2*.55+n1*.45+band*.10)*uWet; diffuseColor.rgb*=1.-.40*uWet-.12*gol; gR=mix(mix(gR,.42,uWet),.07,gol); gNk*=1.-.92*gol; gYan=uWet*(.30+.70*gol);}`],
       ['#include <roughnessmap_fragment>','float roughnessFactor=gR;'],nf,YANSI]});this.roadMat=road(0);this.south?.asphalt(scene,road(1));
    const pav=(key,sc,red)=>patch(new THREE.MeshStandardMaterial(),{key,uniforms:{...T,tG:{value:this.grassTex}},v:[[vs[0][0],vs[0][1]+' attribute vec2 aW; varying vec2 vA;'],[vs[1][0],vs[1][1]+'vA=aW;']],
      f:[['#include <common>','#include <common>\nvarying vec3 vW; varying vec2 vA; uniform sampler2D tP,tPn,tNoise,tA,tG; uniform float uWet; vec3 gNt; float gNk; float gYan=0.;'],
       ['#include <map_fragment>',`vec2 w=mat2(.966,.259,-.259,.966)*vW.xz; float n1=texture2D(tNoise,w/47.).r,n2=texture2D(tNoise,w/9.).r,n3=texture2D(tNoise,w/1.7).g;
        vec3 p=texture2D(tP,w/${sc}).rgb*mix(.84,1.14,n1)*mix(.92,1.06,n2); ${red?'float b=mod(w.x+w.y*0.,6.),fw=fwidth(w.x); vec3 brk=vec3(.40,.15,.10)*(.6+.7*n3); p=mix(p,brk,(1.-smoothstep(.17-fw,.17+fw,abs(b-3.)))*(1.-smoothstep(.2,.6,fw)));':''}
        // kampüs betonu: açık bej döküm, derz ve enine tuğla şerit
        vec2 z=vW.xz; float sp=dot(texture2D(tA,z/1.9).rgb,vec3(.33)),kir=texture2D(tNoise,z/19.).r; vec3 bt=vec3(.44,.40,.335)*mix(.80,1.14,kir)*(.82+.62*sp);
        ${red?'vec2 dz=abs(fract(w/1.8)-.5)*1.8,df=fwidth(w); float dj=max(1.-smoothstep(.012,.012+df.x,.9-dz.x),1.-smoothstep(.012,.012+df.y,.9-dz.y))*(1.-smoothstep(.1,.4,df.x)); bt*=1.-.38*dj; vec3 tr=vec3(.40,.15,.10)*(.6+.7*n3); float fr=fwidth(w.x); bt=mix(bt,tr,(1.-smoothstep(.16-fr,.16+fr,abs(mod(w.x,5.4)-2.7)))*(1.-smoothstep(.2,.7,fr)));'
          :'float s=vA.x,fs=fwidth(s); float dj=1.-smoothstep(.014,.014+fs,.8-abs(fract(s/1.6)-.5)*1.6); bt*=1.-.36*dj*(1.-smoothstep(.1,.45,fs)); float tb=1.-smoothstep(.17-fs,.17+fs,abs(mod(s,3.2)-1.6)); bt=mix(bt,vec3(.42,.155,.095)*(.62+.7*n3),tb*(1.-smoothstep(.35,1.2,fs)));'}
        float t=vA.y; p=mix(p,bt,step(.5,t)); gNk=.8*(1.-.7*step(.5,t)); gNt=texture2D(tPn,w/${sc}).xyz*2.-1.;
        ${red?'vec3 kk=vec3(.37,.155,.085)*mix(.82,1.12,kir)*(.75+.8*sp); p=mix(p,kk,step(2.5,t)); gNk*=1.-step(2.5,t);'
          :`{float m2=texture2D(tNoise,z/31.+.3).r,m1=texture2D(tNoise,z/173.).r; vec3 g0=mix(texture2D(tG,z/2.6).rgb,texture2D(tG,(mat2(.8,-.6,.6,.8)*z)/7.3).rgb,clamp(.35+length(vViewPosition)/60.,.35,.75)); float gl=dot(g0,vec3(.3,.55,.15));
          vec3 ot=mix(mix(vec3(.53,.94,.26)*gl*1.40,vec3(.88,.95,.40)*gl*1.36,smoothstep(.50,.92,m1*.6+m2*.5)),g0,.14)*(.72+.5*m2); float ct=smoothstep(1.45,1.55,t); p=mix(p,ot,ct); gNk*=1.-ct;}`}
        diffuseColor.rgb=p*(1.-.34*uWet); gYan=uWet*.32${red?'':'*(1.-step(1.5,vA.y))'};`],
       ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.85,.40,uWet);'],nf,YANSI]});
    const tur=this.tur=this.yayaTuru();this.drape(m.mesh.asphalt,this.roadMat,0,scene);this.drape(m.mesh.walk,pav('walk','1.9',false),CURB,scene,true,0,tur.walk);{const tasM=pav('pave','2.4',true);this.drape([...m.mesh.pave,...this.tas],tasM,.04,scene,true,0,tur.pave,true);this.duzTas(tasM,tur.pave,scene)}
    this.pitchMat=patch(new THREE.MeshStandardMaterial({roughness:.95}),{key:'pitch',v:vs,f:[['#include <common>','#include <common>\nvarying vec3 vW; uniform sampler2D tNoise;'],['#include <map_fragment>',`vec2 w=mat2(.978,.208,-.208,.978)*vW.xz; float s=smoothstep(-.05,.05,sin(w.y*3.14159/5.)); float n=texture2D(tNoise,vW.xz*1.7).b,n2=texture2D(tNoise,vW.xz/19.).r;
        diffuseColor.rgb=mix(vec3(.045,.16,.05),vec3(.07,.22,.065),s)*(.75+.5*n)*(.8+.4*n2);`]]});
    this.drape(m.mesh.pitch,this.pitchMat,.07,scene,true,3);
    this.buildCurbs(scene);
  }
  buildCurbs(scene){
    const cells=new Map(),cell=(x,z)=>{const k=Math.floor(x/160)+','+Math.floor(z/160);let c=cells.get(k);if(!c)cells.set(k,c=new Geo);return c};
    const yat=n=>[n[0]*.75,.66,n[1]*.75];/* yan yüzün normali yukarı yatık: yuvarlak kenar gökyüzünden ışık alır, gölgede kararmaz */const run=([o,n,oi,ni],fn)=>{const v=new Float32Array(this.bin,o,n),O=new Uint32Array(this.bin,oi,ni);for(let l=0;l+1<ni;l++){let s=0;for(let i=O[l];i+1<O[l+1];i++){const ax=v[i*2],az=-v[i*2+1],bx=v[i*2+2],bz=-v[i*2+3],L=Math.hypot(bx-ax,bz-az);if(L<.02)continue;const pr=i>O[l]?i-1:i,nx=i+2<O[l+1]?i+2:i+1;const N=(a,b)=>{const dx=v[b*2]-v[a*2],dz=-(v[b*2+1]-v[a*2+1]),q=Math.hypot(dx,dz)||1;return[-dz/q,dx/q]};fn(ax,az,bx,bz,N(pr,i+1),N(i,nx),s,L);s+=L}}};
    const g1=[1,1,1,0],tugla=[1.12,.47,.33,0],q=this.gobek; // göbeğin bordürü tuğladır
    // asfalt solda (kuzey yukarı); dışarı yön: sağ. three'de sağ = (-dz, dx)
    run(this.m.mesh.curb,(ax,az,bx,bz,na,nb,s,L)=>{const g0=q&&Math.hypot(ax-q.cx,az-q.cz)<23?tugla:g1,G=cell(ax,az),ya=this.h(ax,az),yb=this.h(bx,bz),w=.22,c=CURB+.012,O=(x,z,n,o,y)=>[x+n[0]*o,y,z+n[1]*o];
      const t=yat([-na[0],-na[1]]);G.quad(O(bx,bz,nb,0,yb-.05),O(ax,az,na,0,ya-.05),O(ax,az,na,.02,ya+c),O(bx,bz,nb,.02,yb+c),t,[[s+L,0],[s,0],[s,.18],[s+L,.18]],g0);
      G.quad(O(bx,bz,nb,.02,yb+c),O(ax,az,na,.02,ya+c),O(ax,az,na,w,ya+c),O(bx,bz,nb,w,yb+c),[0,1,0],[[s+L,.2],[s,.2],[s,.4],[s+L,.4]],g0);
      G.quad(O(ax,az,na,w,ya+c),O(ax,az,na,w,ya-.2),O(bx,bz,nb,w,yb-.2),O(bx,bz,nb,w,yb+c),yat(na),[[s,.4],[s,.7],[s+L,.7],[s+L,.4]],g0)});
    run(this.m.mesh.skirt,(ax,az,bx,bz,na,nb,s,L)=>{const mx=(ax+bx)/2+na[0]*-.3,mz=(az+bz)/2+na[1]*-.3,sw=this.c(mx,mz)&16?CURB:0,G=cell(ax,az),ya=this.h(ax,az)+sw,yb=this.h(bx,bz)+sw,n=yat(na),ot=sw&&this.tur.walk(mx,-mz)[1]===2;if(!sw&&this.kt(ax,az)>.3)return;/* bordürle kaldırım arasındaki artık parça */G.quad([ax,ya,az],[ax,ya-.5,az],[bx,yb-.5,bz],[bx,yb,bz],n,[[s,0],[s,.5],[s+L,.5],[s+L,0]],ot?[.60,1.02,.24,0]:[.72,.70,.66,0])});
    const mat=patch(new THREE.MeshStandardMaterial({roughness:.88,side:THREE.DoubleSide}),{key:'curb',uniforms:{tP:{value:tex('textures/paving_diff.webp')}},v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC; varying vec2 vQ; varying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;vQ=uv;vW=position;']],
      f:[['#include <common>','#include <common>\nvarying vec4 vC; varying vec2 vQ; varying vec3 vW; uniform sampler2D tP,tNoise;'],['#include <map_fragment>','vec3 c=mix(texture2D(tP,vQ/3.).rgb*.95+.06,vec3(.40,.375,.33),.6); float fw=fwidth(vQ.x)*.7; float j=1.-smoothstep(.009,.009+fw+.001,abs(fract(vQ.x)-.5)); diffuseColor.rgb=c*vC.rgb*(1.-.5*j*(1.-smoothstep(.05,.3,fw)))*mix(.72,1.1,texture2D(tNoise,vW.xz/13.).r);'],['#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal); // çift yüzlü malzeme arkadan bakınca normali ters çeviriyor, kenar siyah çizgiye dönüyordu']]});
    for(const G of cells.values()){const me=new THREE.Mesh(G.build(),mat);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}
  }
  buildWater(scene){
    // kıyıya uzaklık (0-1, 9 m'de 1): sığ yerin rengi ve kıyı köpüğü için, göl başına küçük bir doku
    const kiyi=l=>{const n=PHONE?48:96,[a,b,c,d]=l.b,u=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)u[j*n+i]=Math.min(1,polyDist(a+(b-a)*(i+.5)/n,c+(d-c)*(j+.5)/n,l.P)/9)*255;const t=new THREE.DataTexture(u,n,n,THREE.RedFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
    // Yüzey düz kalır (jetski, kazlar ve kıyı aynı yükseklikte); dalga yalnız ışıkta. Yansıtır, o yüzden saydam değil (isik.js)
    const su=l=>patch(new THREE.MeshStandardMaterial({color:l.big?0x0c1f22:0x3f8fa8,roughness:.06}),{key:'water',uniforms:{tKiyi:{value:kiyi(l)},uKb:{value:new THREE.Vector4(l.b[0],l.b[2],l.b[1]-l.b[0],l.b[3]-l.b[2])},uBuyuk:{value:l.big?1:0},...(PHONE?{}:{tAyna:AYNA.t,tAynaD:AYNA.d,uAynaM:AYNA.m,uAynaI:AYNA.i,uAyna:l.ayna={value:0}})},
      v:[['#include <common>','#include <common>\nvarying vec3 vW;'],['#include <begin_vertex>','#include <begin_vertex>\nvW=position;']],
      f:[['#include <common>','#include <common>\nvarying vec3 vW; uniform float uTime,uBuyuk; uniform sampler2D tNoise,tKiyi; uniform vec4 uKb; float gKop; vec2 gE;'+DALGA+(PHONE?'':AYNAF)],
       ['#include <map_fragment>',`{vec2 w=vW.xz; float s=texture2D(tKiyi,(w-uKb.xy)/uKb.zw).r*9.,n=texture2D(tNoise,w/2.1+uTime*.012).r,m=texture2D(tNoise,w/6.7-uTime*.008).r;
         diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.105,.060),diffuseColor.rgb,.25),uBuyuk*exp(-s*.55));
         float v=sin(s*3.4+uTime*.9+m*7.)*.5+.5; gKop=uBuyuk*(smoothstep(.55,.0,s)*smoothstep(.30,.62,n)*.75+smoothstep(2.6,.5,s)*smoothstep(.80,1.,v)*smoothstep(.46,.68,n)*.5)*exp(-length(vViewPosition)/120.);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.64),gKop);}`],
       ['#include <roughnessmap_fragment>','float roughnessFactor=mix(.05+.10*smoothstep(15.,160.,length(vViewPosition)),.8,gKop);'],
       ['#include <normal_fragment_maps>',`{float L=length(vViewPosition); vec2 g=dalga(vW.xz,uTime,L)*mix(.6,1.,uBuyuk); gE=g*.22; if(uYag>.01){vec2 h=halka(vW.xz,uTime,L)*uYag;g+=h;gE+=h*.7;} normal=normalize((viewMatrix*vec4(-g.x,1.,-g.y,0.)).xyz);}`],
       ...(PHONE?[]:[['#include <lights_fragment_maps>','#include <lights_fragment_maps>\nif(uAyna>.5)radiance=aynada(vW,gE);']]),
       ['#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=3.-min(1.9,gKop*2.);']]});
    for(const l of this.lakes){const g=new THREE.ShapeGeometry(new THREE.Shape(l.P.map(q=>new THREE.Vector2(q[0],-q[1]))));g.rotateX(-Math.PI/2);g.translate(0,l.y,0);const me=new THREE.Mesh(g,su(l));me.receiveShadow=true;me.onBeforeRender=()=>{if(!l.ayna?.value)SUDA.v=true};me.renderOrder=1;/* opakların sonuncusu: önü kapalıysa boyanmaz, ayna.js de bunu görür */l.su=me;scene.add(me)}
  }
}
