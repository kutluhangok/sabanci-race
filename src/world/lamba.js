// Gece ışığı ve yol boyu: sokak lambaları, yaya yollarındaki küre lambalar, otopark direkleri, bank ve çöp kutuları.
// Bütün lambaların ve kapı önlerinin ışığı yüklenirken tek haritaya işlenir; yüzeyler geceleri yalnız onu okur (core.js, LAMBA)
import * as THREE from 'three';
import {U,Geo,inPoly,segDist} from '../core.js';
import {TAS} from './ground.js';
const DEMIR=[.05,.055,.06,0],KOYU=[.06,.065,.07,0],AHSAP=[.36,.23,.13,0];
/** ışık havuzları: R yarıçap (m), g parlaklık, c ortadaki parlak yerin genişliği (m) */
const YOL={R:17,g:1,c:6.5},YAYA={R:17,g:.66,c:6.6},KAPI={R:8.5,g:.62,c:4};
const KURE=3.76; // küre lambanın ortasının yerden yüksekliği; ölçüsü renkli.js'teki lambayla aynı

const GECIT=[[92,6],[122,12],[122,24],[92,20]];
/** sonuk: yıkılmış lambanın ışımayan ampulü */
function direkGeo(sonuk){const g=new Geo;g.box(0,3.3,0,.13,6.8,.13,0,DEMIR);g.box(0,.25,0,.3,.6,.3,0,DEMIR);g.box(.75,6.72,0,1.6,.08,.09,0,DEMIR);g.box(1.45,6.66,0,.75,.11,.27,0,KOYU);g.box(1.45,6.595,0,.6,.02,.20,0,sonuk?[.42,.41,.38,0]:[.9,.88,.82,2]);return g.build()}
function kureGeo(sonuk){const g=new Geo,R=.23,n=10,k=6;g.box(0,.3,0,.2,.6,.2,0,DEMIR);g.box(0,1.85,0,.09,3.5,.09,0,DEMIR);g.box(0,3.54,0,.2,.06,.2,0,DEMIR);
  const V=g.count,c=sonuk?[.66,.65,.61,0]:[.93,.92,.86,3];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const u=i/n*6.28319,v=j/k*Math.PI,x=Math.sin(v)*Math.cos(u),y=-Math.cos(v),z=Math.sin(v)*Math.sin(u);g.vert(x*R,KURE+.1+y*R,z*R,x,y,z,i/n,j/k,c)}
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=V+j*(n+1)+i,b=a+n+1;g.i.push(a,b,b+1,a,b+1,a+1)}return g.build()}

function bankGeo(){const g=new Geo;for(let i=0;i<4;i++)g.box(0,.45,-.13+i*.125,1.7,.04,.10,0,AHSAP);for(let i=0;i<3;i++)g.box(0,.60+i*.13,-.235,1.7,.10,.035,0,AHSAP);for(const s of[-1,1]){g.box(s*.68,.21,.05,.07,.44,.42,0,DEMIR);g.box(s*.68,.55,-.21,.07,.66,.05,0,DEMIR)}return g.build()}
function copGeo(){const g=new Geo;g.box(0,.40,0,.40,.82,.40,0,[.10,.13,.12,0]);g.box(0,.83,0,.44,.05,.44,0,DEMIR);g.box(0,.62,0,.415,.10,.415,0,[.12,.36,.60,0]);return g.build()}
/** lamba başlarının çevresindeki yumuşak hale: tek çizim, gündüz hiç çizilmez. H: [x, yükseklik, z, çap] */
function hale(scene,H){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(H.flatMap(q=>q.slice(0,3)),3));g.setAttribute('cap',new THREE.Float32BufferAttribute(H.map(q=>q[3]),1));
  const px={value:360},V=new THREE.Vector4,m=new THREE.ShaderMaterial({uniforms:{uPx:px},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float cap; uniform float uPx,uLit; varying float vA;
      void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float d=max(.1,-p.z),s=cap*uPx*projectionMatrix[1][1]/d; p.z+=.35; // kürenin kendisi haleyi kapatmasın
        gl_Position=projectionMatrix*p; gl_PointSize=clamp(s,2.,110.); vA=uLit*min(1.,s*s*.25)*exp(-d*.0022)*smoothstep(1.,5.,d); if(uLit<=0.) gl_Position=vec4(0.,0.,2.,1.); }`,
    fragmentShader:`varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r); gl_FragColor=vec4(vec3(1.,.70,.38)*(a*a*a*.42+a*.07)*vA,1.); }`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.matrixAutoUpdate=false;p.renderOrder=5;p.userData.dyn=1;p.onBeforeRender=r=>{r.getCurrentViewport(V);px.value=V.w/2};p.name='hale';scene.add(p);return g.attributes.cap}

/** walk: çizgi boyunca nokta (props.js), yikim: yıkılabilen eşyalar (car/yikim.js), rooms: içine girilen yerler (kapı önleri aydınlanır) */
export function buildLambalar(scene,m,G,col,{walk,yikim,mat,rooms}){
  const yarisa=(x,y)=>m.routes.some(q=>q.p.some(e=>(e[0]-x)**2+(e[1]-y)**2<11)),yakin=(L,x,y,d)=>L.some(q=>Math.abs(q[0]-x)<d&&Math.abs(q[1]-y)<d&&(q[0]-x)**2+(q[1]-y)**2<d*d);
  // --- araç yolları: kolu yola bakan yüksek direkler
  const L=[],SR=G.south?G.south.d.ch.filter(c=>c.w>8&&c.w<12&&c.k!=='giris').map(c=>({p:c.p,w:c.w,k:0,o:1})):[];for(const R of[...m.roads,...SR]){if(R.k===9||R.k===3||R.p.length<3||(R.h==='service'&&R.c))continue;let k=0;walk(R.p,R.c?28:36,(x,y,ux,uy,s)=>{if(s<9)return;const sd=R.o?-1:(k++%2?1:-1),o=(R.w/2+(R.c?2.15:2.35))*sd,px=x-uy*o,py=y+ux*o,d=G.dA(px,-py);if(d<1.2||yarisa(px,py)||G.c(px,-py)&(128|32|64)||L.some(q=>Math.abs(q[0]-px)<13&&Math.abs(q[1]-py)<13))return;L.push([px,py,Math.atan2(ux*-sd,-uy*-sd)])})}
  /** duvar, ağaç, çit ve araçlara r'den yakın mı */
  const dolu=(x,y,r)=>{const z=-y,C=col.C,I=Math.floor(x/C),J=Math.floor(z/C);for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(const o of col.h.get(i*7919+j)||[])if(o.s?segDist(x,z,[o.a,o.b],[o.c,o.d])<r:Math.hypot(o.x-x,o.z-z)<r+o.r)return true;return false};
  /** yer boş mu. tas: meydanın taş zemini de olur */
  const bos=(x,y,r,tas)=>{for(const[u,v]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(G.c(x+u,-y-v)&(tas?1|8|16|32|64|128:1|2|8|16|32|64|128))return false;return G.dA(x,-y)>.7&&!dolu(x,y,r+.25)&&!yarisa(x,y)};
  /** çatılı yolun altı: iki sütunun arasına ya da çaprazına yakın yer */
  const catili=(x,y)=>(col.gecit||[]).some(S=>S.some((a,i)=>S.some((b,j)=>j>i&&Math.hypot(a[0]-b[0],a[1]-b[1])<7&&segDist(x,y,a,b)<1.3)));
  // --- otoparklar: kenarda, içeri bakan direkler
  for(const P of m.parking){const Q=[...P,P[0]];walk(Q,6,(x,y,ux,uy)=>{const s=inPoly(x-uy*2,y+ux*2,P)?1:-1,px=x+uy*s*.9,py=y-ux*s*.9;if(yakin(L,px,py,26)||!bos(px,py,.3))return;L.push([px,py,Math.atan2(ux*s,-uy*s)])})}
  // --- kampüsün yaya yolları ve merdivenleri: küre lambalar, bir solda bir sağda
  const Y=[],B=[],ayak=(x,y)=>m.foot.some(f=>f.p.some((p,i)=>i&&segDist(x,y,f.p[i-1],p)<f.w/2+.3));let sira=0;
  for(const f of m.foot){let sd=1;walk(f.p,3,(x,y,ux,uy,s)=>{if(s<2||yakin(Y,x,y,16)||yakin(L,x,y,11))return;
    for(const tas of[false,true])for(const k of[sd,-sd]){const o=(f.w/2+.65)*k,px=x-uy*o,py=y+ux*o;if(!bos(px,py,.25,tas)||catili(px,py)||tas&&(ayak(px,py)||TAS.some(q=>inPoly(px,py,q))))continue; // geçitlerin altına lamba konmaz
     Y.push([px,py]);sd=-k;
      // her üç lambadan birinin yanında yola bakan bank ve çöp kutusu
      if(f.k!=='steps'&&sira++%3===0){const e=(f.w/2+.75)*k,bx=x+ux*2.3-uy*e,by=y+uy*2.3+ux*e,cx=x-ux*.9-uy*e,cy=y-uy*.9+ux*e;if(bos(bx,by,.95)&&Math.abs(G.h(bx+ux*.8,-by-uy*.8)-G.h(bx-ux*.8,-by+uy*.8))<.22)B.push([bx,by,Math.atan2(uy,ux)+(k>0?0:Math.PI),bos(cx,cy,.3)?[cx,cy]:null])}
      return}})}
  // Susimit ile Starbucks arasındaki geniş merdivenin önü ve üstü boş kalır; ışığı durur, direği konmaz
  const gecit=([x,y])=>inPoly(x,y,GECIT),D2=Y.filter(q=>!gecit(q));
  {const C=B.filter(q=>q[3]),M=new THREE.Matrix4(),kur=(n,ge)=>{const e=new THREE.InstancedMesh(ge,mat,Math.max(1,n));e.count=n;e.castShadow=e.receiveShadow=true;scene.add(e);return e},b=kur(B.length,bankGeo()),k=kur(C.length,copGeo());
    B.forEach(([x,y,a],i)=>{const z=-y,h=G.h(x,z),c=Math.cos(a)*.85,s=Math.sin(a)*.85;b.setMatrixAt(i,M.makeRotationY(a).setPosition(x,h,z));yikim.ekle({tur:'bank',x,y:h,z,a,P:[[b,i]],c:col.seg(x-c,z+s,x+c,z-s,{low:1,y0:h-.3,y1:h+.85})})});
    C.forEach(([,,a,[x,y]],i)=>{const h=G.h(x,-y);k.setMatrixAt(i,M.makeRotationY(a).setPosition(x,h,-y));yikim.ekle({tur:'cop',x,y:h,z:-y,a,P:[[k,i]],c:col.circle(x,-y,.26)})})}
  // --- ışık haritası: metrede bir örnek
  const kapi=Object.values(rooms||{}).flatMap(R=>(R.doors||[]).map(d=>[d.c[0]+d.n[0]*1.4,d.c[1]+d.n[1]*1.4])),bas=([x,y,a])=>[x+Math.cos(a)*1.45,y+Math.sin(a)*1.45];
  const[bx,by,gx,gy]=m.box,z0=-(by+gy),Z=[...L.map(q=>[...bas(q),YOL,1]),...Y.map(q=>[...q,YAYA,1]),...kapi.map(q=>[...q,KAPI,1])],u=new Uint8Array(gx*gy); // Z: [x, y, havuz, açıklık 0-1]
  {const D=new Float32Array(gx*gy);for(const[x,y,{R,g,c}]of Z){const X=x-bx,V=-y-z0;for(let j=Math.max(0,V-R|0);j<Math.min(gy,V+R);j++)for(let i=Math.max(0,X-R|0);i<Math.min(gx,X+R);i++){const d=Math.hypot(i+.5-X,j+.5-V);if(d<R)D[j*gx+i]+=g*(1-(d/R)**2)**2/(1+(d/c)**2)}}for(let i=0;i<u.length;i++)u[i]=Math.min(255,D[i]*230)}
  const doku=()=>{const t=new THREE.DataTexture(u,gx,gy,THREE.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t},t=doku(),kaynak=doku();U.tLamba.value=t;U.uLamba.value.set(bx,z0,gx,gy);
  /** n. lambayı kıs ya da yak (k 0-1): haritanın yalnız altındaki parçası yeniden hesaplanır ve ekran kartına gider */
  const yak=(n,k,ren)=>{const q=Z[n];if(!q||q[3]===k)return;q[3]=k;cap.setX(n,CAP[n]*k);cap.needsUpdate=true;const R=q[2].R,i0=Math.max(0,Math.floor(q[0]-bx-R)),i1=Math.min(gx,Math.ceil(q[0]-bx+R)),j0=Math.max(0,Math.floor(-q[1]-z0-R)),j1=Math.min(gy,Math.ceil(-q[1]-z0+R)),N=Z.filter(e=>e[3]&&Math.abs(e[0]-q[0])<R+e[2].R&&Math.abs(e[1]-q[1])<R+e[2].R);if(i1<=i0||j1<=j0)return;
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){let s=0;for(const[x,y,{R,g,c},a]of N){const d=Math.hypot(i+.5-x+bx,j+.5+y+z0);if(d<R)s+=a*g*(1-(d/R)**2)**2/(1+(d/c)**2)}u[j*gx+i]=Math.min(255,s*230)}
    ren?.copyTextureToTexture(kaynak,t,new THREE.Box2(new THREE.Vector2(i0,j0),new THREE.Vector2(i1,j1)),new THREE.Vector2(i0,j0))};
  // --- çizim: 170 metrelik parçalar hâlinde
  const M=new THREE.Matrix4(),diz=(A,ge,tur,n0,sonuk)=>{const P=new Map(),yedek=new THREE.InstancedMesh(sonuk,mat,60);A.forEach((q,n)=>{const k=Math.floor(q[0]/170)+'_'+Math.floor(q[1]/170);P.has(k)?P.get(k).push([q,n0+n]):P.set(k,[[q,n0+n]])});
    // yedek: yıkılanların ışığı sönük kopyaları, yalnız gerektikçe dolar
    M.makeScale(0,0,0);for(let i=0;i<60;i++)yedek.setMatrixAt(i,M);yedek.frustumCulled=false;yedek.castShadow=yedek.receiveShadow=true;scene.add(yedek);
    for(const C of P.values()){const e=new THREE.InstancedMesh(ge,mat,C.length);C.forEach(([[x,y,a]],i)=>e.setMatrixAt(i,M.makeRotationY(a||0).setPosition(x,G.h(x,-y)-.1,-y)));e.castShadow=e.receiveShadow=true;e.computeBoundingSphere();scene.add(e);C.forEach(([[x,y,a],no],i)=>yikim.ekle({tur,x,y:G.h(x,-y)-.1,z:-y,a:a||0,no,yedek,olunca,P:[[e,i]],c:col.circle(x,-y,.12)}))}};
  // kopan direğin yerinde kalan kısa dip: kırık ağzı açık renk
  const kg=new Geo;kg.box(0,.06,0,.24,.12,.24,0,DEMIR);kg.box(.02,.15,0,.11,.08,.11,.3,DEMIR);kg.box(.02,.195,0,.08,.012,.08,.3,[.55,.54,.50,0]);
  const kutuk=new THREE.InstancedMesh(kg.build(),mat,60),bosK=[];M.makeScale(0,0,0);for(let i=0;i<60;i++){kutuk.setMatrixAt(i,M);bosK.push(i)}kutuk.frustumCulled=false;kutuk.receiveShadow=true;scene.add(kutuk);
  const olunca=function(v){if(v){this.kt=bosK.pop();if(this.kt===undefined)return;M.makeRotationY(this.a).setPosition(this.x,this.y+.08,this.z)}else{if(this.kt===undefined)return;bosK.push(this.kt);M.makeScale(0,0,0)}kutuk.setMatrixAt(this.kt,M);kutuk.instanceMatrix.needsUpdate=true;if(!v)this.kt=undefined};
  diz(L,direkGeo(),'lamba',0,direkGeo(1));diz(D2,kureGeo(),'kure',L.length,kureGeo(1));
  const cap=hale(scene,[...L.map(q=>{const[x,y]=bas(q);return[x,G.h(q[0],-q[1])+6.42,-y,2.6]}),...D2.map(([x,y])=>[x,G.h(x,-y)+KURE,-y,2.1])]),CAP=cap.array.slice();
  return{direk:L.length,kure:D2.length,bank:B.length,L,Y:D2,B,yak}}
