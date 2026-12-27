// Gece ışığı ve yol boyu: sokak lambaları, yaya yollarındaki küre lambalar, otopark direkleri, bank ve çöp kutuları.
// Bütün lambaların ve kapı önlerinin ışığı yüklenirken tek haritaya işlenir; yüzeyler geceleri yalnız onu okur (core.js, LAMBA)
import * as THREE from 'three';
import {U,Geo,inPoly,segDist} from '../core.js';
const DEMIR=[.05,.055,.06,0],KOYU=[.06,.065,.07,0],AHSAP=[.36,.23,.13,0];
/** ışık havuzları: R yarıçap (m), g parlaklık, c ortadaki parlak yerin genişliği (m) */
const YOL={R:17,g:1,c:6.5},YAYA={R:17,g:.66,c:6.6},KAPI={R:8.5,g:.62,c:4};
const KURE=3.76; // küre lambanın ortasının yerden yüksekliği; ölçüsü renkli.js'teki lambayla aynı

const GECIT=[[92,6],[122,12],[122,24],[92,20]];
function direkGeo(){const g=new Geo;g.box(0,3.3,0,.13,6.8,.13,0,DEMIR);g.box(0,.25,0,.3,.6,.3,0,DEMIR);g.box(.75,6.72,0,1.6,.08,.09,0,DEMIR);g.box(1.45,6.66,0,.75,.11,.27,0,KOYU);g.box(1.45,6.595,0,.6,.02,.20,0,[.9,.88,.82,2]);return g.build()}
function kureGeo(){const g=new Geo,R=.23,n=10,k=6;g.box(0,.3,0,.2,.6,.2,0,DEMIR);g.box(0,1.85,0,.09,3.5,.09,0,DEMIR);g.box(0,3.54,0,.2,.06,.2,0,DEMIR);
  const V=g.count,c=[.93,.92,.86,3];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const u=i/n*6.28319,v=j/k*Math.PI,x=Math.sin(v)*Math.cos(u),y=-Math.cos(v),z=Math.sin(v)*Math.sin(u);g.vert(x*R,KURE+.1+y*R,z*R,x,y,z,i/n,j/k,c)}
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=V+j*(n+1)+i,b=a+n+1;g.i.push(a,b,b+1,a,b+1,a+1)}return g.build()}

/** lamba başlarının çevresindeki yumuşak hale: tek çizim, gündüz hiç çizilmez. H: [x, yükseklik, z, çap] */
function hale(scene,H){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(H.flatMap(q=>q.slice(0,3)),3));g.setAttribute('cap',new THREE.Float32BufferAttribute(H.map(q=>q[3]),1));
  const px={value:360},V=new THREE.Vector4,m=new THREE.ShaderMaterial({uniforms:{uPx:px},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float cap; uniform float uPx,uLit; varying float vA;
      void main(){ vec4 p=modelViewMatrix*vec4(position,1.); float d=max(.1,-p.z),s=cap*uPx*projectionMatrix[1][1]/d; p.z+=.35; // kürenin kendisi haleyi kapatmasın
        gl_Position=projectionMatrix*p; gl_PointSize=clamp(s,2.,110.); vA=uLit*min(1.,s*s*.25)*exp(-d*.0022)*smoothstep(1.,5.,d); if(uLit<=0.) gl_Position=vec4(0.,0.,2.,1.); }`,
    fragmentShader:`varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(0.,1.-r); gl_FragColor=vec4(vec3(1.,.70,.38)*(a*a*a*.42+a*.07)*vA,1.); }`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.matrixAutoUpdate=false;p.renderOrder=5;p.onBeforeRender=r=>{r.getCurrentViewport(V);px.value=V.w/2};p.name='hale';scene.add(p)}

/** walk: çizgi boyunca nokta (props.js), stat: sabit eşyaların örgüsü, rooms: içine girilen yerler (kapı önleri aydınlanır) */
export function buildLambalar(scene,m,G,col,{walk,stat,mat,rooms}){
  const yarisa=(x,y)=>m.routes.some(q=>q.p.some(e=>(e[0]-x)**2+(e[1]-y)**2<11)),yakin=(L,x,y,d)=>L.some(q=>Math.abs(q[0]-x)<d&&Math.abs(q[1]-y)<d&&(q[0]-x)**2+(q[1]-y)**2<d*d);
  // --- araç yolları: kolu yola bakan yüksek direkler
  const L=[],SR=G.south?G.south.d.ch.filter(c=>c.w>8&&c.w<12&&c.k!=='giris').map(c=>({p:c.p,w:c.w,k:0,o:1})):[];for(const R of[...m.roads,...SR]){if(R.k===9||R.k===3||R.p.length<3||(R.h==='service'&&R.c))continue;let k=0;walk(R.p,R.c?28:36,(x,y,ux,uy,s)=>{if(s<9)return;const sd=R.o?-1:(k++%2?1:-1),o=(R.w/2+(R.c?2.15:2.35))*sd,px=x-uy*o,py=y+ux*o,d=G.dA(px,-py);if(d<1.2||yarisa(px,py)||G.c(px,-py)&(128|32|64)||L.some(q=>Math.abs(q[0]-px)<13&&Math.abs(q[1]-py)<13))return;L.push([px,py,Math.atan2(ux*-sd,-uy*-sd)])})}
  /** duvar, ağaç, çit ve araçlara r'den yakın mı */
  const dolu=(x,y,r)=>{const z=-y,C=col.C,I=Math.floor(x/C),J=Math.floor(z/C);for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++)for(const o of col.h.get(i*7919+j)||[])if(o.s?segDist(x,z,[o.a,o.b],[o.c,o.d])<r:Math.hypot(o.x-x,o.z-z)<r+o.r)return true;return false};
  /** yer boş mu. tas: meydanın taş zemini de olur */
  const bos=(x,y,r,tas)=>{for(const[u,v]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(G.c(x+u,-y-v)&(tas?1|8|16|32|64|128:1|2|8|16|32|64|128))return false;return G.dA(x,-y)>.7&&!dolu(x,y,r+.25)&&!yarisa(x,y)};
  // --- otoparklar: kenarda, içeri bakan direkler
  for(const P of m.parking){const Q=[...P,P[0]];walk(Q,6,(x,y,ux,uy)=>{const s=inPoly(x-uy*2,y+ux*2,P)?1:-1,px=x+uy*s*.9,py=y-ux*s*.9;if(yakin(L,px,py,26)||!bos(px,py,.3))return;L.push([px,py,Math.atan2(ux*s,-uy*s)])})}
  // --- kampüsün yaya yolları ve merdivenleri: küre lambalar, bir solda bir sağda
  const Y=[],B=[],ayak=(x,y)=>m.foot.some(f=>f.p.some((p,i)=>i&&segDist(x,y,f.p[i-1],p)<f.w/2+.3));let sira=0;
  for(const f of m.foot){let sd=1;walk(f.p,3,(x,y,ux,uy,s)=>{if(s<2||yakin(Y,x,y,16)||yakin(L,x,y,11))return;
    for(const tas of[false,true])for(const k of[sd,-sd]){const o=(f.w/2+.65)*k,px=x-uy*o,py=y+ux*o;if(!bos(px,py,.25,tas)||tas&&ayak(px,py))continue;Y.push([px,py]);sd=-k;
      // her üç lambadan birinin yanında yola bakan bank ve çöp kutusu
      if(f.k!=='steps'&&sira++%3===0){const e=(f.w/2+.75)*k,bx=x+ux*2.3-uy*e,by=y+uy*2.3+ux*e,cx=x-ux*.9-uy*e,cy=y-uy*.9+ux*e;if(bos(bx,by,.95)&&Math.abs(G.h(bx+ux*.8,-by-uy*.8)-G.h(bx-ux*.8,-by+uy*.8))<.22)B.push([bx,by,Math.atan2(uy,ux)+(k>0?0:Math.PI),bos(cx,cy,.3)?[cx,cy]:null])}
      return}})}
  // Susimit ile Starbucks arasındaki geniş merdivenin önü ve üstü boş kalır; ışığı durur, direği konmaz
  const gecit=([x,y])=>inPoly(x,y,GECIT),D2=Y.filter(q=>!gecit(q));
  for(const[x,y,a,c]of B){const z=-y,h=G.h(x,z),g=stat.at(x,z),C=Math.cos(a),D=Math.sin(a),kut=(u,v,w,sx,sy,sz,r)=>g.box(x+C*u+D*w,h+v,z-D*u+C*w,sx,sy,sz,a,r);
    for(let i=0;i<4;i++)kut(0,.45,-.13+i*.125,1.7,.04,.10,AHSAP);for(let i=0;i<3;i++)kut(0,.60+i*.13,-.235,1.7,.10,.035,AHSAP);for(const s of[-1,1]){kut(s*.68,.21,.05,.07,.44,.42,DEMIR);kut(s*.68,.55,-.21,.07,.66,.05,DEMIR)}
    col.seg(x-C*.85,z+D*.85,x+C*.85,z-D*.85,{low:1,y0:h-.3,y1:h+.85});
    if(c){const[X,Q]=c,k=G.h(X,-Q),e=stat.at(X,-Q);e.box(X,k+.40,-Q,.40,.82,.40,a,[.10,.13,.12,0]);e.box(X,k+.83,-Q,.44,.05,.44,a,DEMIR);e.box(X,k+.62,-Q,.415,.10,.415,a,[.12,.36,.60,0]);col.circle(X,-Q,.26)}}
  // --- ışık haritası: metrede bir örnek
  const kapi=Object.values(rooms||{}).flatMap(R=>(R.doors||[]).map(d=>[d.c[0]+d.n[0]*1.4,d.c[1]+d.n[1]*1.4])),bas=([x,y,a])=>[x+Math.cos(a)*1.45,y+Math.sin(a)*1.45];
  {const[bx,by,gx,gy]=m.box,D=new Float32Array(gx*gy),z0=-(by+gy),yak=(x,y,{R,g,c})=>{const X=x-bx,Z=-y-z0;for(let j=Math.max(0,Z-R|0);j<Math.min(gy,Z+R);j++)for(let i=Math.max(0,X-R|0);i<Math.min(gx,X+R);i++){const d=Math.hypot(i+.5-X,j+.5-Z);if(d<R)D[j*gx+i]+=g*(1-(d/R)**2)**2/(1+(d/c)**2)}};
    for(const q of L)yak(...bas(q),YOL);for(const q of Y)yak(...q,YAYA);for(const q of kapi)yak(...q,KAPI);
    const u=new Uint8Array(gx*gy);for(let i=0;i<u.length;i++)u[i]=Math.min(255,D[i]*230);const t=new THREE.DataTexture(u,gx,gy,THREE.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.tLamba.value=t;U.uLamba.value.set(bx,z0,gx,gy)}
  // --- çizim: 170 metrelik parçalar hâlinde
  const M=new THREE.Matrix4(),diz=(A,ge)=>{const P=new Map();for(const q of A){const k=Math.floor(q[0]/170)+'_'+Math.floor(q[1]/170);P.has(k)?P.get(k).push(q):P.set(k,[q])}for(const C of P.values()){const e=new THREE.InstancedMesh(ge,mat,C.length);C.forEach(([x,y,a],i)=>{M.makeRotationY(a||0).setPosition(x,G.h(x,-y)-.1,-y);e.setMatrixAt(i,M);col.circle(x,-y,.12)});e.castShadow=e.receiveShadow=true;e.computeBoundingSphere();scene.add(e)}};
  diz(L,direkGeo());diz(D2,kureGeo());
  hale(scene,[...L.map(q=>{const[x,y]=bas(q);return[x,G.h(q[0],-q[1])+6.42,-y,2.6]}),...D2.map(([x,y])=>[x,G.h(x,-y)+KURE,-y,2.1])]);
  return{direk:L.length,kure:D2.length,bank:B.length,L,Y:D2,B}}
