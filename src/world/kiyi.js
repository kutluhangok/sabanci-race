// Göl kıyısı: kayalar, çakıl ve çamur bandı, kamış kümeleri, nilüferler. Yalnız büyük göllerde; harita dosyası değişmez, yerler kıyı çizgisinden türer.
// Göl başına dört çizim, hepsi durağan; kamış ve nilüfer gölgelendiricide kıpırdar. Hiçbiri engel değildir (jetski kıyıda her yerde iner).
import * as THREE from 'three';
import {patch,rng,inPoly,polyDist} from '../core.js';
import {PHONE} from '../device.js';
/** boş kalacak yerler [x, y kuzey, yarıçap]: jetski iskelesi, beton balkon, batıdaki ahşap iskele */
const BOS=[[-240,345,9],[-245,322,8],[-262,196,7],[-250,199,8],[-238,203,8],[-225,206,8]];
const bos=(x,z)=>BOS.some(q=>Math.hypot(x-q[0],-z-q[1])<q[2]);
const G2=(P,N,I,ek={})=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));for(const k in ek)g.setAttribute(k,new THREE.Float32BufferAttribute(ek[k],ek[k].boy||1));g.setIndex(I);return g};
/** kaya: bozulmuş küre, altı düz */
function kaya(){const g0=new THREE.IcosahedronGeometry(1,PHONE?1:2),p=g0.attributes.position.array,m=new Map(),P=[],I=[],r=rng(5),D=[...Array(9)].map(()=>{const a=r()*6.28,b=Math.acos(2*r()-1);return[Math.sin(b)*Math.cos(a),Math.cos(b)*.8,Math.sin(b)*Math.sin(a),.62+r()*.25]});
  for(let i=0;i<p.length;i+=3){const k=[p[i],p[i+1],p[i+2]].map(v=>v.toFixed(3)).join();if(!m.has(k)){m.set(k,P.length/3);let[x,y,z]=[p[i],p[i+1],p[i+2]],q=1;for(const d of D)q=Math.min(q,d[3]/Math.max(.01,x*d[0]+y*d[1]+z*d[2]));q+=.05*Math.sin(x*5+y*3)*Math.sin(z*6+1);P.push(x*q,Math.max(-.45,y*q*.72),z*q)}I.push(m.get(k))}
  const g=G2(P,null,I);g.computeVertexNormals();return g}
/** kamış kümesi: ince yapraklar ve birkaç başak. aT: boy boyunca 0-1, renk türü (0 yaprak, 1 başak) */
function kamis(){const r=rng(8),P=[],N=[],T=[],I=[];T.boy=2;const n=PHONE?12:22;
  for(let i=0;i<n;i++){const a=r()*6.28,R=Math.sqrt(r())*.42,x=Math.cos(a)*R,z=Math.sin(a)*R,h=1.0+r()*.95,w=.011+r()*.010,b=r()*6.28,eg=.10+r()*.34,c=Math.cos(b),s=Math.sin(b),k=P.length/3;for(const[t,g]of[[0,1],[.5,.9],[.82,.55],[1,0]]){const o=eg*t*t,X=x+c*o,Z=z+s*o,Y=h*t*(1-.10*eg*t);for(const q of g?[-1,1]:[0]){P.push(X-s*w*g*q,Y,Z+c*w*g*q);N.push(c*.35,.85,s*.35);T.push(t,0)}}I.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4,k+3,k+5,k+4,k+4,k+5,k+6)}
  for(let i=0;i<(PHONE?2:4);i++){const a=r()*6.28,R=.08+r()*.26,x=Math.cos(a)*R,z=Math.sin(a)*R,h=1.55+r()*.45;for(const[y0,y1,w,t]of[[0,h,.006,0],[h-.10,h+.08,.021,1]]){const k=P.length/3;for(const y of[y0,y1])for(let j=0;j<4;j++){const b=j*1.5708;P.push(x+Math.cos(b)*w,y,z+Math.sin(b)*w);N.push(Math.cos(b),.2,Math.sin(b));T.push(Math.min(1,y/h),t)}for(let j=0;j<4;j++){const q=(j+1)%4;I.push(k+j,k+4+j,k+q,k+q,k+4+j,k+4+q)}if(t)I.push(k+4,k+6,k+5,k+4,k+7,k+6)}}
  return G2(P,N,I,{aT:T})}
/** nilüfer: yarıklı yaprak ve ortasında çiçek (aT 1) */
function nilufer(){const P=[],T=[],I=[],n=12;P.push(0,.006,0);T.push(0);for(let i=0;i<=n;i++){const a=.22+i/n*(6.2832-.44),q=1+.03*Math.sin(a*5);P.push(Math.cos(a)*q,.010+.030*(i%2),Math.sin(a)*q);T.push(0)}for(let i=1;i<=n;i++)I.push(0,i+1,i);
  for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=(i+k*.5)/7*6.2832,b=P.length/3,R=k?.20:.34,h=k?.24:.14;for(const[d,q,y]of[[-.26,R*.55,h*.35],[.26,R*.55,h*.35],[0,R,h],[0,.03,.03]]){P.push(Math.cos(a+d)*q,y,Math.sin(a+d)*q);T.push(1+k)}I.push(b+3,b,b+2,b+3,b+2,b+1)}
  const g=G2(P,null,I,{aT:T});g.computeVertexNormals();return g}
const say=a=>{const m=new THREE.InstancedBufferAttribute(new Float32Array(a),1);return m};
/** @returns {{kaya:number,kamis:number,nilufer:number}} kaç tane konduğu */
export function buildKiyi(scene,G){const r=rng(9),adet={kaya:0,kamis:0,nilufer:0},M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),gur=(x,z,b)=>.5+.25*Math.sin(x/b+1.3)+.25*Math.sin(z/b*1.17+x/b*.6);
  // her göl ayrı örgü: görünmeyen göl çizilmez
  for(const l of G.lakes){if(!l.big)continue;const P=l.P,Y=[],K=[],L=[],SP=[],SN=[],SA=[],SI=[];SA.boy=2;let yol=0,son=0;const parca=[];(G.yakin??=[]).push([parca,l.b,PHONE?160:280]);
    for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<.01)continue;let nx=(q[1]-p[1])/d,nz=-(q[0]-p[0])/d;if(inPoly((p[0]+q[0])/2+nx*.4,(p[1]+q[1])/2+nz*.4,P)){nx=-nx;nz=-nz} // n: göl dışı
      const at=(t,o)=>[p[0]+(q[0]-p[0])*t/d+nx*o,p[1]+(q[1]-p[1])*t/d+nz*o];
      // çakıl ve çamur bandı
      const n=Math.max(1,Math.round(d/1.1));for(let j=0;j<n;j++){const t=j/n*d,[cx,cz]=at(t,0),en=.7+1.5*gur(cx,cz,7);[-.55,.05,.5*en,en].forEach((o,k)=>{const[x,z]=at(t,o);SP.push(x,Math.max(l.y-.10,G.h(x,z))+[.02,.035,.035,.012][k],z);SN.push(0,1,0);SA.push([.0,.35,.62,1][k],l.y)});son++}
      // kayalar: öbek öbek, araları seyrek
      for(let t=0;t<d;){const[cx,cz]=at(t,0),s0=gur(cx,cz,11);t+=s0>.62?.55+r()*.9:1.9+r()*3.4;const s=(.24+r()*r()*.70)*(s0>.62?1.2:.85),en=s*(1+r()*.5),o=Math.max(r()*1.7-1.15,en-.48),[x,z]=at(Math.min(t,d),o); // suya en çok .6 m uzanır: jetski kıyıya 1.15 m'den çok yaklaşmaz
        if(bos(x,z)||inPoly(x,z,P)&&polyDist(x,z,P)+en>.6)continue;Y.push([x,Math.max(l.y-.22,G.h(x,z)-.04)+s*.16,z,en,s*(.55+r()*.4),s,r()*6.28,l.y,r()])}
      // kamış: suyun içinde ve kenarında, kümeler hâlinde
      for(let t=0;t<d;t+=.42){const[cx,cz]=at(t,0);if(gur(cx+40,cz-17,9)<.70||bos(cx,cz)||r()<.25)continue;const o=.35-r()*r()*2.3,[x,z]=at(t,o);K.push([x,Math.max(l.y-.35,G.h(x,z)-.05),z,.75+r()*.45,r()*6.28,r()])}
      yol+=d}
    for(let j=0;j<son;j++){const a=j*4,b=(j+1)%son*4;for(let k=0;k<3;k++)SI.push(a+k,b+k,a+k+1,b+k,b+k+1,a+k+1)}
    // nilüfer: kıyıya 2-9 m, dingin köşelerde
    const N=Math.round(yol/95);for(let c=0,dene=0;c<N&&dene<400;dene++){const i=r()*P.length|0,a=r()*6.28,R=5+r()*4,x0=P[i][0]+Math.cos(a)*R,z0=P[i][1]+Math.sin(a)*R;if(!inPoly(x0,z0,P)||polyDist(x0,z0,P)<4||bos(x0,z0)||BOS.some(q=>Math.hypot(x0-q[0],-z0-q[1])<17))continue;c++;for(let k=0,n=16+r()*18;k<n;k++){const b=r()*6.28,q=Math.sqrt(r())*2.9,x=x0+Math.cos(b)*q,z=z0+Math.sin(b)*q*.7,s=.17+r()*.21;if(!inPoly(x,z,P)||polyDist(x,z,P)<.9||L.some(e=>Math.hypot(e[0]-x,e[2]-z)<(e[3]+s)*.86))continue;L.push([x,l.y+.004,z,s,r()*6.28,r()])}}
  const kur=(g,mat,D,yaz,ek)=>{const me=new THREE.InstancedMesh(g,mat,D.length),a=say(D.length);D.forEach((q,i)=>{yaz(q);me.setMatrixAt(i,M);a.array[i]=q[q.length-1]});g.setAttribute('aR',a);me.receiveShadow=true;Object.assign(me,ek);scene.add(me);parca.push(me);return me},V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const ortak='#include <common>\nvarying vec3 vK; varying float vR; attribute float aR;',fo='#include <common>\nvarying vec3 vK; varying float vR; uniform sampler2D tNoise;';
  // kaya: gri taş, üstü yosunlu, suya değen yeri koyu ve parlak
  {const g=kaya(),w=say(Y.length);Y.forEach((q,i)=>{w.array[i]=q[7]});g.setAttribute('aW',w);kur(g,patch(new THREE.MeshStandardMaterial({roughness:.9}),{key:'kiyiKaya',v:[['#include <common>',ortak+' attribute float aW; varying vec3 vN2; varying float vW2;'],['#include <begin_vertex>','#include <begin_vertex>\nvK=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vN2=normalize(mat3(instanceMatrix)*normal);vR=aR;vW2=vK.y-aW;']],
    f:[['#include <common>',fo+' varying vec3 vN2; varying float vW2; float gI;'],['#include <map_fragment>',`{/* üç yönden giydirilir: yan yüzde doku çekilmez */ vec3 w3=pow(abs(vN2),vec3(4.));w3/=w3.x+w3.y+w3.z; vec3 q3=vK+vR*17.;
      #define UC(f,h) dot(w3,vec3(texture2D(tNoise,q3.zy*f).h,texture2D(tNoise,q3.xz*f).h,texture2D(tNoise,q3.xy*f).h))
      float n=UC(.27,r); q3+=n*.9; float k=UC(.61,g),d3=UC(1.37,b); vec3 c=mix(vec3(.165,.148,.120),vec3(.300,.275,.225),vR)*(.45+.45*n+.45*k+.35*d3); float ys=smoothstep(.45,.85,vN2.y+(n-.5)*.9)*smoothstep(.10,.32,vW2)*smoothstep(.25,.6,fract(vR*7.3)+.2);
      c=mix(c,vec3(.085,.125,.035)*(.6+.9*k),ys*.85); gI=1.-smoothstep(.02,.16,vW2+(n-.5)*.07); diffuseColor.rgb=c*mix(1.,.42,gI);}`],['#include <roughnessmap_fragment>','float roughnessFactor=mix(.92,.28,gI);']]}),Y,q=>{M.compose(V(q[0],q[1],q[2]),Q.setFromEuler(E.set(Math.sin(q[6]*3)*.22,q[6],Math.cos(q[6]*5)*.22)),V(q[3],q[4],q[5]))},{castShadow:true,name:'kiyiKaya'})}
  // bant: çamurdan çakıla, dışta çime karışır
  {const g=G2(SP,SN,SI,{aT:SA});const me=new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({roughness:.95,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}),{key:'kiyiBant',v:[['#include <common>','#include <common>\nvarying vec3 vK; varying vec2 vT; attribute vec2 aT;'],['#include <begin_vertex>','#include <begin_vertex>\nvK=position;vT=aT;']],
    f:[['#include <common>','#include <common>\nvarying vec3 vK; varying vec2 vT; uniform sampler2D tNoise; float gI;'],['#include <map_fragment>',`{float n=texture2D(tNoise,vK.xz/5.3).r,k=texture2D(tNoise,vK.xz*.83).g,b=texture2D(tNoise,vK.xz*2.9).b; float is=1.-smoothstep(.0,.17,vK.y-vT.y+(n-.5)*.08); vec3 c=mix(vec3(.150,.120,.078),vec3(.30,.27,.205),smoothstep(.35,.75,k*.6+b*.5)); c*=.70+.6*b; c=mix(c,c*vec3(.42,.40,.38),is); gI=is; diffuseColor.rgb=c; diffuseColor.a=smoothstep(1.,.45,vT.x+(n-.5)*.85+(k-.5)*.45)*smoothstep(0.,.10,vT.x);}`],['#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.35,gI);']]}));me.receiveShadow=true;me.renderOrder=1;me.name='kiyiBant';scene.add(me);parca.push(me)}
  // kamış: uçtan sallanır
  const sal='float t0=aT.x*aT.x;transformed.xz+=vec2(sin(uTime*1.3+vF),cos(uTime*1.05+vF*1.7))*.045*t0+vec2(.05,.02)*t0*sin(uTime*.37+vF*.4);';
  kur(kamis(),patch(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),{key:'kiyiKamis',v:[['#include <common>',ortak+' attribute vec2 aT; uniform float uTime; varying vec2 vT;'],['#include <begin_vertex>','#include <begin_vertex>\nfloat vF=instanceMatrix[3].x*.31+instanceMatrix[3].z*.23;vT=aT;vR=aR;'+sal]],
    f:[['#include <common>','#include <common>\nvarying float vR; varying vec2 vT;'],['#include <map_fragment>','diffuseColor.rgb=vT.y>.5?vec3(.115,.055,.022):mix(mix(vec3(.055,.080,.022),vec3(.10,.145,.036),vR),mix(vec3(.17,.215,.060),vec3(.30,.27,.105),vR*vR),smoothstep(.1,1.,vT.x));'],['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]}),K,q=>{M.compose(V(q[0],q[1],q[2]),Q.setFromEuler(E.set(0,q[4],0)),V(q[3],q[3],q[3]))},{name:'kiyiKamis'});
  kur(nilufer(),patch(new THREE.MeshStandardMaterial({roughness:.42,side:THREE.DoubleSide}),{key:'kiyiNilufer',v:[['#include <common>',ortak+' attribute float aT; uniform float uTime; varying float vT;'],['#include <begin_vertex>','#include <begin_vertex>\nvK=position;vR=aR;vT=aT;if(aT>.5&&aR<.80)transformed=vec3(0.);transformed.y+=.012*sin(uTime*.9+instanceMatrix[3].x*2.);']],
    f:[['#include <common>',fo+' varying float vT;'],['#include <map_fragment>','{float a=atan(vK.z,vK.x),r=length(vK.xz);vec3 y=mix(vec3(.050,.115,.026),vec3(.105,.175,.040),vR)*(.82+.22*smoothstep(.55,1.,abs(sin(a*7.))))*mix(1.12,.80,r);y=mix(y,vec3(.20,.085,.045),smoothstep(.90,1.03,r)*.7);diffuseColor.rgb=vT<.5?y:vT<1.5?mix(vec3(.80,.74,.76),vec3(.78,.36,.50),fract(vR*13.)):vec3(.86,.80,.66);}']]}),L,q=>{M.compose(V(q[0],q[1],q[2]),Q.setFromEuler(E.set(0,q[4],0)),V(q[3],q[3],q[3]))},{name:'kiyiNilufer'});
  adet.kaya+=Y.length;adet.kamis+=K.length;adet.nilufer+=L.length}
  return adet}
