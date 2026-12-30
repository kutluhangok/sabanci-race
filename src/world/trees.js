// Ağaçlar (3 detay kademesi), çalılar, çit ve kameranın çevresinde dolaşan çim
import {TERAS,teras} from './ic/fasshane.js';
import {acik} from './yeni.js';import * as THREE from 'three';
import {yukle,U,VIEW,patch,tex,rng,polyDist,inPoly,Geo,segDist,tiles} from '../core.js';
import {X0,Z0,GX,GZ,CELL,NX,NZ} from './ground.js';
import {PHONE} from '../device.js';
import {Perde} from './perde.js';
import AGAC from './agac.json';

const V3=THREE.Vector3;
// tür: yaprak dokusu, boy, taç yarıçapı (devrilince yere değdiği yer), renk. Biçimleri Blender'dan gelir: blender/agaclar.blend, tools/agac.py
const KINDS={
  broad:{t:'f_broad',bark:'leaf',h:8.5,r:3.3,col:[.95,1,.9]},
  light:{t:'f_light',bark:'leaf',h:7,r:2.7,col:[1.1,1.08,.85]},
  blossom:{t:'f_blossom',bark:'leaf',h:5,r:2.3,col:[1,1,1]},
  pine:{t:'f_pine',bark:'pine_trunk_a',h:12.5,r:2.7,col:[.72,.82,.72]},
  // fıstık çamı: şemsiye taç; selvi (mazı): bina önlerindeki dar koni
  cam:{t:'f_pine',bark:'pine_trunk_a',h:7.6,r:3.5,col:[.80,.92,.72]},
  selvi:{t:'f_fir',bark:'pine_trunk_a',h:5,r:1.15,col:[.95,1.08,.62]},
  bush:{t:'f_broad',bark:'leaf',h:2.7,r:1.75,col:[.62,.78,.55]},
  fir:{t:'f_fir',bark:'pine_trunk_a',h:9,r:2.2,col:[.62,.76,.72]},
};
const OCT=[[.2,0],[.8,0],[1,.2],[1,.76],[.76,1],[.24,1],[0,.76],[0,.2]]; // köşeleri kesik kart: boş piksel az, kenarı belli olmaz
/** Taç iki parçadan oluşur: saydam olmayan kapalı kabuk ve üstünde kenarı tüylendiren az sayıda kart. Kabuk önce çizilir, arkasında kalan yapraklar hiç boyanmaz.
 *  Doku iki yarımdır: solda kart, sağda döşenen örtü. Kabuğun uv'si hep sağ yarıda durur, gölgelendirici onu bundan tanır (YAPRAK) */
function makeTree(k,lod){
  const K=KINDS[k],A=AGAC[k],leaf=new Geo,T=A.tac[lod],C=A.kart[lod],G=A.govde[lod],kare=lod?[[0,0],[1,0],[1,1],[0,1]]:OCT,r=rng(7+lod),kat=t=>K.col.map(c=>c*t/86);
  for(let i=0;i<T.t.length;i++){const p=i*3;leaf.vert(T.p[p]/100,T.p[p+1]/100,T.p[p+2]/100,T.n[p]/100,T.n[p+1]/100,T.n[p+2]/100,.75,.5,[...kat(T.t[i]*.86),0])}
  leaf.i.push(...T.i);
  for(let i=0;i<C.k.length;i+=8){const c=C.k.slice(i,i+8),n=new V3(c[3],c[4],c[5]).normalize(),p=new V3(c[0],c[1],c[2]).multiplyScalar(.01),s=C.s/100*(.75+.5*c[7]/100),a=r()*6.2832;
    // kart yüzeyden eğik çıkar: hem karşıdan hem tacın kenarında görünür
    const y=Math.abs(n.y)>.9?new V3(1,0,0):new V3(0,1,0),e=new V3().crossVectors(y,n).normalize(),f=new V3().crossVectors(n,e),up=e.multiplyScalar(Math.cos(a)).addScaledVector(f,Math.sin(a)).multiplyScalar(.8).addScaledVector(n,.6).normalize(),x=new V3().crossVectors(up,n).normalize().multiplyScalar(s*.5),o=p.addScaledVector(up,-s*.42),v=leaf.count,q=kat(c[6]);
    for(const[u,w]of kare)leaf.vert(o.x+x.x*(u*2-1)+up.x*s*w,o.y+x.y*(u*2-1)+up.y*s*w,o.z+x.z*(u*2-1)+up.z*s*w,n.x,n.y,n.z,.002+u*.496,w,[...q.map(z=>z*(.9+.2*w)),w]);
    for(let j=2;j<kare.length;j++)leaf.i.push(v,v+j-1,v+j)}
  if(!G)return{leaf:leaf.build()};const bark=new THREE.BufferGeometry,F=(a,n,m)=>new THREE.Float32BufferAttribute(a.map(z=>z/m),n);bark.setAttribute('position',F(G.p,3,100));bark.setAttribute('normal',F(G.n,3,100));bark.setAttribute('uv',F(G.u,2,100));bark.setIndex(G.i);
  return{bark,leaf:leaf.build()};
}
// kabukta örtü üç yönden giydirilir; türev döşemeden önce alınır, yoksa parça sınırlarında çizgi çıkar
const YAPRAK=`vec4 yaprak(sampler2D m,vec2 u,vec3 p,vec3 n){vec3 a=abs(n);vec2 q=a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;q/=1.9;vec2 dx=dFdx(q),dy=dFdy(q),ux=dFdx(u),uy=dFdy(u);
  float k=step(.6,u.x);q=fract(q)*.96+.02;vec4 c=textureGrad(m,mix(u,vec2(.5+.5*q.x,q.y),k),mix(ux,dx*vec2(.5,1.),k),mix(uy,dy*vec2(.5,1.),k));c.a=max(c.a,k);return c;}`;
// yapraklar mat: parlama hesabı yok, yüzlerce üst üste kartta fark ediyor
const leafMat=(map)=>{const m=patch(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.42,vertexColors:false}),{key:'leaf',
  v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec3 vCol,vYP,vYN; uniform float uTime;'],
     ['#include <begin_vertex>',`#include <begin_vertex>
      vYP=position; vYN=normal; vCol=color.rgb; vec3 ip=vec3(instanceMatrix[3]); float ph=ip.x*.13+ip.z*.17; vCol*=.82+.36*fract(ip.x*7.31+ip.z*3.77);
      float sw=sin(uTime*1.3+ph)*.5+sin(uTime*2.7+ph*2.+position.x)*.3; transformed.xz+=sw*.012*position.y; transformed+=color.a*.035*sin(uTime*4.+position.yzx*3.+ph);`]],
  f:[['#include <common>','#include <common>\nvarying vec3 vCol,vYP,vYN; uniform vec3 uSunCol;\n'+YAPRAK],
     ['#include <map_fragment>','diffuseColor*=yaprak(map,vMapUv,vYP,vYN);\ndiffuseColor.rgb*=vCol*1.5; diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.85); if(vMapUv.x>.6)diffuseColor.a=1.; else{vec3 fnn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); float fe=abs(dot(fnn,normalize(vViewPosition))); diffuseColor.a=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.0001)+.5+.42,0.,1.)*smoothstep(.12,.34,fe);}'],
     ['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal+vec3(0.,1e-3,1e-3)); vec3 nonPerturbedNormal=normal;'], // iki yüzün arasında normal sıfırlanabilir: parlayan nokta olur
     ['#include <lights_fragment_end>',`#include <lights_fragment_end>
      {vec3 sd=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); float tr=pow(max(dot(-geometryViewDir,sd),0.),3.)*1.1+.55; float wrap=.5+.5*dot(normal,-sd);
       reflectedLight.directDiffuse+=uSunCol*diffuseColor.rgb*vec3(1.,1.05,.45)*tr*wrap*.16*(.25+.75*vLitS); reflectedLight.indirectDiffuse*=1.25;}`],
     ['#include <lights_fragment_begin>','float vLitS=1.;\n#if NUM_SUN_LIGHT_SHADOWS>0\n vLitS=getSunShadow(sunShadowMap[0],sunLightShadows[0],0);\n#endif\n#define getSunShadow(a,b,c) vLitS\n#include <lights_fragment_begin>\n#undef getSunShadow']]});
  m.alphaToCoverage=true;return m};
const depthMat=map=>new THREE.MeshDepthMaterial({map,alphaTest:.45,side:THREE.DoubleSide});

// amfi çevresindeki tepelik ve çalılık: [çokgen, sıklık (m), ağaç payı]
const THICK=[[[[-38,196],[-34,176],[-16,160],[-2,146],[14,136],[34,127],[60,122],[84,124],[80,134],[56,136],[38,139],[27,144],[15,157],[27,172],[22,186],[8,180],[-14,192]],2.5,.20],
 [[[104,150],[122,168],[124,196],[116,220],[104,240],[86,252],[60,260],[30,254],[-4,242],[-2,230],[30,238],[58,242],[76,234],[84,230],[100,222],[106,200],[106,176],[98,160]],2.5,.24],
 [[[2,142],[24,142],[24,166],[0,166]],1.9,.10],[[[80,221],[106,221],[106,243],[80,243]],1.9,.12],
 [[[-146,300],[-128,300],[-126,322],[-146,322]],3.1,.10],[[[-46,528],[-8,528],[-8,560],[-46,560]],2.6,.25],[[[238,-322],[262,-322],[262,-311],[250,-309]],2.6,.05]];
/** çalıların arasında boş bırakılan yerler ve ağaç dikilmeyecek alanlar [x,y,r] */
export const CLEAR=[[12,154,9.5],[10,162,6],[6,172,5],[4,182,5],[1,192,5],[92,231,4.4],[-24,546,5],[-30,551,5.5],[-38,556,6],[-47,563,6.5],[-57,570,7],[-66,577,8],[-128,309.5,6],[-134,310.5,6],[-139,311.2,5.5],[-144,312,3.4],[-150,312.5,3],[-157,313,4],[79,24,5],[74,27,5],[88,-7.7,6],[80,-7.7,6.5],[88,12,6],[86,-25,7],[82,0,6],[71,-7.7,6],[-272,336,9],[-265,328,8],[-273,326,8],[-262,339,7],[-259,374,5],[-275,388,7],[248,-317,4.5],[244,-314,4],[250,-311,5],[241,-317,4]];
/** ip cambazlarının iki ağacı: aralarındaki ip kulupler.js'te kurulur */
export const IPAGAC=[[20,-10],[32.4,-10]];
/** ağaç dikilmeyen yeni yerler [x,y,r]: öteki ağaçların yeri kaymasın diye yalnız listeye eklenmez */
const BOS=[[-489,352,17.5],[26.2,-10,11],/* konteynerler, eski hangar, küçük ev (#93) */[-161,498,8],[-163,483,5],[-301.5,484.5,9],[-326.5,439.8,6]];
export class Forest{
  constructor(scene,m,ground){
    this.scene=scene;this.G=ground;this.perde=new Perde(m.perde||[]);this.items=[];this.kinds={};this.solid=[];this.down=[];
    const r=rng(11),G=ground,B=m.buildings.map(b=>({P:b.o.map(p=>[p[0],-p[1]]),b:b.o.reduce((a,p)=>[Math.min(a[0],p[0]),Math.max(a[1],p[0]),Math.min(a[2],-p[1]),Math.max(a[3],-p[1])],[1e9,-1e9,1e9,-1e9])}));
    const hash=new Map(),hk=(x,z)=>Math.floor(x/8)*5000+Math.floor(z/8);
    const free=(x,z,md)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of hash.get(hk(x+a*8,z+b*8))||[])if((q[0]-x)**2+(q[1]-z)**2<md*md)return false;return true};
    const clear=(x,z,d)=>{for(const b of B){if(x<b.b[0]-d||x>b.b[1]+d||z<b.b[2]-d||z>b.b[3]+d)continue;if(inPoly(x,z,b.P)||polyDist(x,z,b.P)<d)return false}return true};
    const lake=(x,z,d)=>{for(const l of G.lakes){if(x<l.b[0]-d||x>l.b[1]+d||z<l.b[2]-d||z>l.b[3]+d)continue;if(inPoly(x,z,l.P)||polyDist(x,z,l.P)<d)return true}return false};
    const noTree=[[-103,-328,14],[-90,-334,14],[-314,-345,12],[-386,-226,21],[-398,-205,20],[-352,-245,20],[-372,-212,16],[-345,-240,18],[-384,-250,14],[22,-300,14],[-292,-388,12],[3,-361,16],[-30,-352,16],[-72,-28,34],[-96,-34,17],[-46,-20,26],[-58,-44,18],[2,2,8],[2,-6,7],[13,-26,9],[22,-60,9],[-121,-104,14],[168.6,-66,17],[158,-14,15],[33,-142,9],[-243,322,9],[-353,270,6],[-367,-177,15],[-356,-190,12],[5,400,16],[25,405,16],[-18,396,16],[-292,378,18],[359,8,9],[m.roundabout[0],m.roundabout[1],m.roundabout[2]+.5],[154,100,14],[-188,-9,9],[104,-40,9],[-62.4,217.8,13.5],[-107,-34,17],...CLEAR];const hard=(x,z,d)=>noTree.some(t=>Math.hypot(t[0]-x,t[1]+z)<t[2])||G.kind(x,z)||G.kind(x+d,z)||G.kind(x-d,z)||G.kind(x,z+d)||G.kind(x,z-d);
    const pitch=m.pitch.map(p=>p.map(q=>[q[0],-q[1]]));
    const add=(k,x,z,s)=>{const it={k,x,z,y:G.h(x,z),s,a:r()*6.28,lod:-1};if(!(Math.hypot(x+96.7,z-192)<7&&acik('merkez'))&&!BOS.some(q=>Math.hypot(q[0]-x,q[1]+z)<q[2]))this.items.push(it);/* kütüphanenin güney kapısının önü açık; öteki ağaçların yeri değişmesin diye yalnız bu eklenmez */const h=hk(x,z);if(!hash.has(h))hash.set(h,[]);hash.get(h).push([x,z]);return it};
    // yol boyu ağaçları: iç halka sık, mahalle seyrek
    const walk=(P,step,fn)=>{let acc=2;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-6)continue;while(acc<=l){fn(a[0]+(b[0]-a[0])*acc/l,a[1]+(b[1]-a[1])*acc/l,(b[0]-a[0])/l,(b[1]-a[1])/l);acc+=step*(.8+.4*r())}acc-=l}};
    for(const R of m.roads){if(R.k===3||R.k===9)continue;const ring=R.c&&R.h==='unclassified';for(const side of[-1,1])walk(R.p,ring?11.5:R.c?15:24,(x,y,ux,uy)=>{const o=side*(R.w/2+(ring?3:3.6)+r()*1.4),X=x-uy*o,z=-(y+ux*o);if(hard(X,z,1.1)||G.dA(X,z)<2.2||!clear(X,z,3.2)||lake(X,z,2)||!free(X,z,5))return;const v=r(),dorm=X>110&&z<40&&R.c;const k=dorm?(v<.16?'blossom':v<.72?'light':v<.93?'broad':'selvi'):R.c?(v<.52?'light':v<.94?'broad':'cam'):(v<.6?'broad':v<.85?'light':'pine');add(k,X,z,.8+.45*r())})}
    // göl yürüyüş yolu ve yaya yolları boyunca
    for(const f of m.foot){if(f.k==='steps')continue;for(const side of[-1,1])walk(f.p,13,(x,y,ux,uy)=>{if(r()<.35)return;const o=side*(f.w/2+1.7),X=x-uy*o,z=-(y+ux*o);if(hard(X,z,1.2)||!clear(X,z,3.4)||lake(X,z,1.6)||!free(X,z,6))return;const v=r(),gol=X<-62&&-z>128;add(gol?(v<.48?'blossom':v<.92?'light':'cam'):v<.5?'light':v<.78?'broad':v<.86?'blossom':'selvi',X,z,.65+.4*r())})}
    // çimenlikler ve orman
    const camp=m.campus.map(p=>[p[0],-p[1]]);
    for(let gz=Z0+8;gz<Z0+GZ-8;gz+=6.8)for(let gx=X0+8;gx<X0+GX-8;gx+=6.8){
      const x=gx+(r()-.5)*5.6,z=gz+(r()-.5)*5.6,w=G.isWood(x,z),v=r();
      if(!w){const ic=inPoly(x,z,camp);if(v>(ic?.10:.035))continue}else if(v>.86)continue;
      if(hard(x,z,1.7)||G.dA(x,z)<3)continue;const[rx,rz]=[m.roundabout[0],-m.roundabout[1]];if(Math.hypot(x-rx,z-rz)<27)continue;
      if(!clear(x,z,3.6)||lake(x,z,3)||pitch.some(p=>inPoly(x,z,p)||polyDist(x,z,p)<4)||!free(x,z,w?3.4:6))continue;
      const u=r(),ic=!w&&inPoly(x,z,camp);add(w?(u<.72?'pine':u<.93?'broad':'fir'):ic?(u<.26?'broad':u<.52?'light':u<.58?'blossom':u<.86?'cam':u<.95?'selvi':'fir'):(u<.42?'broad':u<.7?'light':u<.76?'blossom':u<.9?'pine':'fir'),x,z,(w?.8:.75)+.5*r());
    }
    // çalılıklar
    for(const[P,st,tr]of THICK){const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y+=st)for(let x=Math.min(...xs);x<Math.max(...xs);x+=st){const X=x+(r()-.5)*st*.8,Y=y+(r()-.5)*st*.8,z=-Y;if(!inPoly(X,Y,P)||hard(X,z,.6)||G.dA(X,z)<2.4||!clear(X,z,1.5)||lake(X,z,.8))continue;const big=r()<tr;if(!free(X,z,big?2.6:1.5))continue;const v=r();add(big?(v<.45?'pine':v<.8?'broad':'fir'):v<.93?'bush':'blossom',X,z,big?.62+.4*r():.75+.5*r())}}
    // yurt ve fakülte cephelerinin önünde tek tük mazılar
    for(const b of m.buildings){if(!(b.s==='dorm'&&b.l>2)&&b.s!=='academic')continue;for(let i=0;i<b.o.length;i++){const a=b.o[i],c=b.o[(i+1)%b.o.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<14)continue;for(const t of[.12,.88]){if(r()>.42)continue;const X=a[0]+(c[0]-a[0])*t+(c[1]-a[1])/l*3.1,z=-(a[1]+(c[1]-a[1])*t-(c[0]-a[0])/l*3.1);if(hard(X,z,.9)||!clear(X,z,1.9)||!free(X,z,3))continue;add('selvi',X,z,.75+.35*r())}}}
    add('broad',-147.4,-315.9,1.1);add('broad',-149.6,-308.2,.95); // Bulldog'un ağacı
    {const[x,y]=teras(...TERAS.agac);this.items.push({k:'light',x,z:-y,y:G.h(x,-y),s:.9,a:1,lod:-1})} // FASSHANE terasının ağacı
    // amfi girişindeki sıra: iki yanda koyu selviler
    for(const[x,y]of[[101,137],[104.5,133.5],[111,142],[114,138.5],[98,141],[108,146]])if(!hard(x,-y,.7))add('fir',x,-y,.72+.2*r());
    {const dr=[];for(const R of m.roads)if(R.k===9)R.p.forEach((p,i)=>{if(!i)return;const a=R.p[i-1],w=R.w/2+2.4;dr.push([a,p,w,Math.min(a[0],p[0])-w,Math.max(a[0],p[0])+w,Math.min(a[1],p[1])-w,Math.max(a[1],p[1])+w])});const ok=it=>{const x=it.x,y=-it.z;for(const q of dr)if(x>=q[3]&&x<=q[4]&&y>=q[5]&&y<=q[6]&&segDist(x,y,q[0],q[1])<q[2])return false;return true};for(const k in this.kinds)if(this.kinds[k].list)this.kinds[k].list=this.kinds[k].list.filter(ok);this.items=this.items.filter(ok)}
    // servi ve köknar yere kadar dallıdır: tacı başka ağacın içine girenler dikilmez (sık orman hariç)
    {const ig=q=>q.k==='selvi'||q.k==='fir',B=this.items.filter(q=>q.k!=='bush'),kes=new Set();for(const q of B){if(!ig(q)||G.isWood(q.x,q.z))continue;for(const o of B)if(o!==q&&!kes.has(o)&&Math.abs(o.x-q.x)<5&&Math.abs(o.z-q.z)<5&&Math.hypot(o.x-q.x,o.z-q.z)<(ig(o)?2.6:4.8)){kes.add(q);break}}this.items=this.items.filter(q=>!kes.has(q))}
    IPAGAC.forEach(([x,y],i)=>this.items.push({k:'broad',x,z:-y,y:G.h(x,-y),s:i?1.2:1.28,a:1.3+i*2.2,lod:-1}));
    for(const it of this.items)this.solid.push([it.x,it.z,it.k==='bush'?.6:.28,it]);
    // harita sınırının ötesi: yakındakiler ayrıntılı, uzaktakiler sabit kart
    this.far=[];for(const[k,x,z,y,s,d]of G.outer.trees()){const it={k,x,z,y,s,a:r()*6.28,lod:-1};(d<70?this.items:this.far).push(it)}
    console.info('ağaç',this.items.length,'uzak',this.far.length);
    for(const k in KINDS)this.initKind(k);
    {const g=new Geo,n=9;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),S=Math.sin(b),h=.36+.1*Math.sin(i*2.3),h2=.36+.1*Math.sin(((i+1)%n)*2.3);g.quad([c*.22,-.3,-s*.22],[C*.22,-.3,-S*.22],[C*.20,h2,-S*.20],[c*.20,h,-s*.20],[c,0,-s],[[0,0],[1,0],[1,1],[0,1]],[.13,.09,.06,0]);g.poly([[0,.33,0],[c*.20,h,-s*.20],[C*.20,h2,-S*.20]],[0,1,0],()=>[0,0],[.62,.44,.24,0])}
      const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),q=g.build();const ca=q.attributes.color,c3=new Float32Array(ca.count*3);for(let i=0;i<ca.count;i++){c3[i*3]=ca.getX(i);c3[i*3+1]=ca.getY(i);c3[i*3+2]=ca.getZ(i)}q.setAttribute('color',new THREE.BufferAttribute(c3,3));this.stump=new THREE.InstancedMesh(q,mt,90);this.stump.count=0;this.stump.frustumCulled=false;this.stump.visible=false;this.stump.receiveShadow=true;this.stump.userData.dyn=1;scene.add(this.stump)}
  }
  initKind(k){
    const K=KINDS[k],list=this.items.filter(i=>i.k===k);if(!list.length)return;
    const map=tex(`textures/${K.t}.webp`,{rep:false}),lm=leafMat(map),bm=patch(new THREE.MeshStandardMaterial({map:tex(`textures/${K.bark}_diff.webp`),normalMap:tex(`textures/${K.bark}_nor.webp`,{srgb:false}),roughness:.95}),{key:'bark'}),dm=depthMat(map);
    const L=[];for(let l=0;l<2;l++){const g=makeTree(k,PHONE?1:l),cap=l?Math.min(list.length,PHONE?220:900):Math.min(list.length,PHONE?60:140),mk=(ge,ma)=>{const me=new THREE.InstancedMesh(ge,ma,cap);me.count=0;me.frustumCulled=false;me.castShadow=me.receiveShadow=true;me.userData.tree=1;this.scene.add(me);return me};
      const a=mk(g.bark,bm),b=mk(g.leaf,lm);b.customDepthMaterial=dm;L.push({a,b,cap,g})}
    // gölgeyi yaprakların kendisi değil, ayrı, en sade taç düşürür; yalnız gölge haritasına çizilir
    for(const q of L)q.b.castShadow=false;const sh=new THREE.InstancedMesh(makeTree(k,2).leaf,lm,L[0].cap+L[1].cap);sh.count=0;sh.n=0;sh.frustumCulled=false;sh.castShadow=true;sh.userData.tree=1;sh.customDepthMaterial=dm;sh.onBeforeShadow=()=>{sh.count=sh.n};sh.onAfterShadow=()=>{sh.count=0};this.scene.add(sh);
    const mf=(ge,ma)=>{const me=new THREE.InstancedMesh(ge,ma,40);me.count=0;me.visible=false;me.frustumCulled=false;me.castShadow=me.receiveShadow=true;me.userData.tree=1;this.scene.add(me);return me},F={a:mf(L[0].g.bark,bm),b:mf(L[0].g.leaf,lm),cap:40};if(!PHONE)F.a.userData.yik=F.b.userData.yik=1;F.b.customDepthMaterial=dm;
    {let R=0;const P=L[0].g.leaf.attributes.position;for(let i=0;i<P.count;i++)R=Math.max(R,Math.hypot(P.getX(i),P.getZ(i)));this.kinds[k]={K,R,list,L,F,sh,map,lm,bm,dm}}
  }
  /** Uzak ağaçlar için kart görüntüsünü oyun açılırken çizer: her tür dört yandan, 2x2 tek dokuda */
  bakeImpostors(ren){
    const S=PHONE?256:512,scene=new THREE.Scene(),old=ren.getClearColor(new THREE.Color()).clone(),oa=ren.getClearAlpha();
    for(const k in this.kinds){const o=this.kinds[k],t=makeTree(k,0),P=t.leaf.attributes.position;let w=0,h=0;for(let i=0;i<P.count;i++){w=Math.max(w,Math.hypot(P.getX(i),P.getZ(i)));h=Math.max(h,P.getY(i))}w*=2.02;h*=1.01; // kart taca tam oturur: boş piksel az
      const rt=new THREE.WebGLRenderTarget(S*2,S*2,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});
      const g=new THREE.Group(),lf=new THREE.ShaderMaterial({uniforms:{t:{value:o.map}},vertexShader:'attribute vec4 color;varying vec2 u;varying vec3 c,p,n;void main(){u=uv;p=position;n=normal;c=color.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;varying vec3 c,p,n;'+YAPRAK+'void main(){vec4 q=yaprak(t,u,p,n);if(q.a<.4)discard;gl_FragColor=vec4(q.rgb*c*1.25,1.);}',side:THREE.DoubleSide});
      g.add(new THREE.Mesh(t.leaf,lf),new THREE.Mesh(t.bark,new THREE.MeshBasicMaterial({color:0x3a3026})));scene.clear();scene.add(g);
      const cam=new THREE.OrthographicCamera(-w/2,w/2,h,-.0,.1,60);cam.position.set(0,0,30);cam.updateMatrixWorld();
      ren.setRenderTarget(rt);ren.setClearColor(k==='blossom'?0x9a6a82:k==='pine'||k==='fir'||k==='cam'||k==='selvi'?0x22331c:0x35501a,0);ren.clear();const ac=ren.autoClear;ren.autoClear=false;for(let v=0;v<4;v++){g.rotation.y=v*Math.PI/2;rt.viewport.set(v%2*S,(v>>1)*S,S,S);ren.setRenderTarget(rt);ren.render(scene,cam)}ren.autoClear=ac;rt.viewport.set(0,0,S*2,S*2);ren.setRenderTarget(null);
      const ge=new THREE.PlaneGeometry(w,h);ge.translate(0,h/2,0);
      const mat=patch(new THREE.MeshLambertMaterial({map:rt.texture,alphaTest:.35}),{key:'imp',
        v:[['#include <common>','#include <common>\nvarying float vT;'],
          ['#include <beginnormal_vertex>',`vec3 ipos=(modelMatrix*vec4(vec3(instanceMatrix[3]),1.)).xyz; vec2 tc=normalize(cameraPosition.xz-ipos.xz); if(isOrthographic) tc=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2])+1e-5); vec3 bR=vec3(tc.y,0.,-tc.x); vec3 bF=vec3(tc.x,0.,tc.y);
            vec3 objectNormal=normalize(bR*(uv.x-.5)*1.5+vec3(0.,(uv.y-.45)*1.4+.3,0.)+bF*.6); vT=.8+.4*fract(ipos.x*7.31+ipos.z*3.77);`],
          ['#include <defaultnormal_vertex>','vec3 transformedNormal=normalize((viewMatrix*vec4(objectNormal,0.)).xyz);'],
          ['#include <begin_vertex>',`vec3 rn=fract(ipos.x*vec3(.371,.713,.129)+ipos.z*vec3(.617,.233,.891)); vec3 transformed=bR*position.x*(.86+.28*rn.z)+vec3(0.,position.y*(.94+.12*rn.y),0.);
            {vec2 q=uv; if(rn.y>.5)q.x=1.-q.x; float vi=floor(rn.x*4.); vMapUv=(q+vec2(mod(vi,2.),floor(vi*.5)))*.5;}`],
          ['#include <project_vertex>','float isc=length(instanceMatrix[1].xyz); vec4 mvPosition=viewMatrix*vec4(ipos+transformed*isc,1.); gl_Position=projectionMatrix*mvPosition;'],
          ['#include <worldpos_vertex>','vec4 worldPosition=vec4(ipos+transformed*isc,1.);']],
        f:[['#include <common>','#include <common>\nvarying float vT;'],['#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv,.4); /* bir kademe yumuşak: uzakta keskin durmasın */\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.85)*vT*1.75; diffuseColor.a=clamp((diffuseColor.a-.35)/max(fwidth(diffuseColor.a)*1.6,.0001)+.6,0.,1.);'],
          ['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]});
      mat.alphaToCoverage=true;const me=new THREE.InstancedMesh(ge,mat,o.list.length);me.count=0;me.frustumCulled=false;me.receiveShadow=true;me.userData.imp=1;this.scene.add(me);o.imp=me;
      // dört yana bölünmüş sabit uzak ağaçlar
      const F=[[],[],[],[]],cx=X0+GX/2,cz=Z0+GZ/2;for(const it of this.far)if(it.k===k){const u=(it.x-cx)/GX,v=(it.z-cz)/GZ;F[Math.abs(u)>Math.abs(v)?(u>0?0:1):(v>0?2:3)].push(it)}for(const l of F){if(!l.length)continue;const q=new THREE.InstancedMesh(ge,mat,l.length);l.forEach((it,i)=>q.setMatrixAt(i,this.mat(it)));q.computeBoundingSphere();q.boundingSphere.radius+=20;q.receiveShadow=false;q.userData.imp=1;this.scene.add(q)}
    }
    ren.setClearColor(old,oa);
  }
  mat(it,m=new THREE.Matrix4()){const c=Math.cos(it.a)*it.s,s=Math.sin(it.a)*it.s;m.set(c,0,s,it.x,0,it.s,0,it.y-.05,-s,0,c,it.z,0,0,0,1);return m}
  update(cam,force,q=1){
    if(!force&&!this.dirty&&this.last&&this.yaw===VIEW.yaw&&cam.position.distanceTo(this.last)<4)return;this.dirty=false;this.yaw=VIEW.yaw;const pr=this.perde;pr.kur(cam.position.x,cam.position.y,cam.position.z,4.5);(this.last??=new V3).copy(cam.position);const M=new THREE.Matrix4(),cx=cam.position.x,cz=cam.position.z,d0=(34*q)**2,d1=(115*q)**2;
    for(const k in this.kinds){const o=this.kinds[k],n=[0,0,0],N=[];let s=0;const H=o.K.h*1.06,Y=o.R;for(const it of o.list){if(it.f||!VIEW.see(it.x,it.z,70))continue;it.d=(it.x-cx)**2+(it.z-cz)**2;it.g=pr.gizli(it.x,it.z,Y*it.s,it.y+H*it.s);if(it.d<d1)N.push(it);else if(!it.g)o.imp?.setMatrixAt(n[2]++,this.mat(it,M))}
      N.sort((a,b)=>a.d-b.d); // yakındaki önce çizilir, arkada kalan yapraklar boşuna boyanmaz
      for(const it of N){if(it.g){if(s<o.sh.instanceMatrix.count)o.sh.setMatrixAt(s++,this.mat(it,M));continue}/* görünmüyor ama gölgesi görünen yere düşebilir */let l=it.d<d0?0:1;while(l<2&&n[l]>=o.L[l].cap)l++;this.mat(it,M);if(l<2){o.L[l].a.setMatrixAt(n[l],M);o.L[l].b.setMatrixAt(n[l],M);if(s<o.sh.instanceMatrix.count)o.sh.setMatrixAt(s++,M)}else o.imp?.setMatrixAt(n[2],M);n[l]++}
      o.sh.n=s;yukle(o.sh.instanceMatrix,s);
      for(let l=0;l<2;l++)for(const me of[o.L[l].a,o.L[l].b]){me.count=n[l];me.visible=n[l]>0;yukle(me.instanceMatrix,n[l])}
      if(o.imp){o.imp.count=n[2];yukle(o.imp.instanceMatrix,n[2])}}
  }
  /** Araç çarptı: gövde dipten kırılır, ağaç yana devrilir */
  hit(it,vx,vz,side){if(it.f)return;const v=Math.hypot(vx,vz)||1,a=Math.atan2(vz,vx)+side*(.45+.5*Math.random()),K=KINDS[it.k];it.f={t:0,a:0,w:.55+Math.min(1.6,v*.06),dx:Math.cos(a),dz:Math.sin(a),h:K.h*it.s,n:0};
    // düştüğü yönde zeminin eğimi: gövde yere yatınca dursun
    const L=it.f.h*.6,g=this.G.h(it.x+it.f.dx*L,it.z+it.f.dz*L)-it.y;it.f.max=Math.PI/2-Math.atan2(g+(it.k==='bush'?.5:K.r*it.s*.42),L);this.down.push(it);if(this.down.length>90)this.down.shift();this.dirty=this.moving=true}
  reset(){for(const it of this.items)it.f=null;this.down=[];this.dirty=true;this.moving=true}
  fell(dt){if(!this.moving)return;let mv=false;for(const it of this.down){const f=it.f;if(!f||f.n>3)continue;f.t+=dt;f.w+=(1.55*9.81/f.h*Math.sin(f.a+.05)-f.w*.25)*dt;f.a+=f.w*dt;if(f.a>f.max){f.a=f.max;f.n++;f.w*=-.22;if(f.n>3||Math.abs(f.w)<.08){f.n=9;f.w=0}}mv=true}
    this.moving=mv;const M=new THREE.Matrix4(),R=new THREE.Matrix4(),ax=new V3(),T=new THREE.Matrix4();let st=0;
    for(const k in this.kinds){const F=this.kinds[k].F;let n=0;for(const it of this.down){if(it.k!==k||!it.f||n>=F.cap)continue;const f=it.f;ax.set(f.dz,0,-f.dx);R.makeRotationAxis(ax,f.a);this.mat(it,M);const y=it.y+(k==='bush'?.05:.42*it.s);T.makeTranslation(it.x,y,it.z).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-it.x,-y,-it.z)).multiply(M);F.a.setMatrixAt(n,T);F.b.setMatrixAt(n,T);n++;
        if(k!=='bush'&&st<90){T.makeScale(it.s*KINDS[k].h/8.5,it.s,it.s*KINDS[k].h/8.5).setPosition(it.x,it.y-.05,it.z);this.stump.setMatrixAt(st++,T)}}
      for(const me of[F.a,F.b]){me.count=n;me.visible=n>0;me.instanceMatrix.needsUpdate=true}}
    this.stump.count=st;this.stump.visible=st>0;this.stump.instanceMatrix.needsUpdate=true}
  /** Uzak gölge haritası için bütün ağaçların orta detaylı hali */
  /** farCasters'ın parça parça hâli: ağaçlar bir kez hesaplanır, her parçaya yalnız oraya düşenler girer. V: ışığın görüş matrisi, n: bir kenardaki parça sayısı, pay: taşma payı */
  farParca(V,n,pay){const M=new THREE.Matrix4,p=new THREE.Vector3,T=Array.from({length:n*n},()=>[]);
    for(const k in this.kinds){const o=this.kinds[k],P=T.map(()=>[]);for(const it of o.list){if(it.f)continue;this.mat(it,M);p.setFromMatrixPosition(M).applyMatrix4(V);const x=(p.x+1)/2*n,y=(1-p.y)/2*n,e=M.elements;
        for(let b=Math.max(0,Math.floor(y-pay*n));b<=Math.min(n-1,Math.floor(y+pay*n));b++)for(let a=Math.max(0,Math.floor(x-pay*n));a<=Math.min(n-1,Math.floor(x+pay*n));a++)for(let j=0;j<16;j++)P[b*n+a].push(e[j])}
      P.forEach((q,i)=>{if(q.length)T[i].push([o,q])})}
    return i=>{const g=new THREE.Group();for(const[o,q]of T[i]){const me=new THREE.InstancedMesh(o.L[1].g.leaf,o.dm,q.length/16);me.instanceMatrix.array.set(q);me.frustumCulled=false;g.add(me)}return g}}
  farCasters(){const g=new THREE.Group(),M=new THREE.Matrix4();for(const k in this.kinds){const o=this.kinds[k],D=o.list.filter(it=>!it.f),me=new THREE.InstancedMesh(o.L[1].g.leaf,o.dm,Math.max(1,D.length));me.count=D.length;D.forEach((it,i)=>me.setMatrixAt(i,this.mat(it,M)));me.frustumCulled=false;g.add(me)}return g}
}

/** Çalılar ve yol kenarı çitleri (göbeğinki gobek.js) */
export function buildHedges(scene,m,ground){
  const g=new Geo,r=rng(5);
  const blob=(x,z,rx,ry,rz,col,kalk=0)=>{const y=ground.h(x,z)+kalk,k=g.count,A=12,B=6;for(let b=0;b<=B;b++)for(let a=0;a<=A;a++){const t=a/A*Math.PI*2,p=b/B*Math.PI*.55,w=1+.10*Math.sin(t*5+x)*Math.sin(p*7+z)+.06*Math.sin(t*9),n=[Math.sin(p)*Math.cos(t),Math.cos(p),Math.sin(p)*Math.sin(t)];const s=.55+.5*n[1];g.vert(x+n[0]*rx*w,y+n[1]*ry*w-.05,z+n[2]*rz*w,...n,a/A*rx*5,b/B*ry*3,[col[0]*s,col[1]*s,col[2]*s,0])}
    for(let b=0;b<B;b++)for(let a=0;a<A;a++){const v=k+b*(A+1)+a;g.i.push(v,v+1,v+A+1,v+1,v+A+2,v+A+1)}};
  // Spor ve Gösteri merkezlerinin arasındaki iki tarhın çiti (tools/build-map.py TARH)
  for(const T of[[[-343.9,179.5],[-316.4,188],[-312,173],[-339,164.4]],[[-302.8,191.7],[-275,200.6],[-270.9,185.4],[-297.9,177.2]]]){const mx=T.reduce((s,p)=>s+p[0]/4,0),my=T.reduce((s,p)=>s+p[1]/4,0),I=T.map(p=>{const l=Math.hypot(p[0]-mx,p[1]-my);return[p[0]+(mx-p[0])*3/l,p[1]+(my-p[1])*3/l]});I.forEach((p,i)=>{const q=I[(i+1)%4],n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/1.15);for(let k=0;k<n;k++){const x=p[0]+(q[0]-p[0])*k/n,y=p[1]+(q[1]-p[1])*k/n;blob(x,-y,.85*(.92+.16*r()),.72*(.92+.16*r()),.85*(.92+.16*r()),[.88,1.02,.66])}})}
  // FASSHANE terasının servi çiti ve yol kenarındaki saksılar (kendi rastgele dizisi: öbür çitler yer değiştirmez)
  {const q=rng(89),servi=(t,d,k)=>{const[x,y]=teras(t,d);blob(x,-y,.34*(.9+.25*q()),1.15*(.8+.45*q()),.34*(.9+.25*q()),q()<.08?[1.5,.78,.5]:[.9,1.05,.6],k)};for(const[a,b,c,d]of TERAS.cit){const n=Math.round(Math.hypot(c-a,d-b)/.48);for(let i=0;i<=n;i++)servi(a+(c-a)*i/n,b+(d-b)*i/n,0)}for(const[a,b]of TERAS.saksi)for(let t=a+.25;t<b;t+=.5)servi(t,TERAS.saksiD,.58)}
  // yol kenarında seyrek, yayvan ardıç öbekleri (halkanın iç yanı)
  let ac=0;for(const R of m.roads){if(!R.c||R.k)continue;for(let i=0;i+1<R.p.length;i++){const a=R.p[i],b=R.p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;for(;ac<l;ac+=2.3)for(const side of[-1,1]){const x0=a[0]+ux*ac,y0=a[1]+uy*ac;if(Math.sin(x0*.045+side*1.7+y0*.031)+.5*Math.sin(x0*.11-y0*.09)<1.12)continue;const o=side*(R.w/2+2.9+r()*.9),x=x0-uy*o,z=-(y0+ux*o);if(ground.kind(x,z)||ground.kind(x+1.1,z)||ground.kind(x-1.1,z)||ground.kind(x,z+1.1)||ground.kind(x,z-1.1)||ground.dA(x,z)<1.9)continue;blob(x,z,1.1+.6*r(),.45+.3*r(),1.1+.6*r(),[.82,1.0,.70])}ac-=l}}
  const mat=patch(new THREE.MeshStandardMaterial({map:tex('textures/hedge.webp'),roughness:.9}),{key:'hedge',v:[['#include <common>','#include <common>\nattribute vec4 color; varying vec4 vC;'],['#include <begin_vertex>','#include <begin_vertex>\nvC=color;']],f:[['#include <common>','#include <common>\nvarying vec4 vC;'],['#include <map_fragment>','#include <map_fragment>\nfloat hl=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=diffuseColor.rgb*vC.rgb*1.9; '],['#include <normal_fragment_maps>','normal=normalize(normal+(vec3(diffuseColor.r,hl,diffuseColor.g)-hl)*3.);']]});
  scene.userData.hedgeMat=mat;for(const q of tiles(g.build(),90)){const me=new THREE.Mesh(q,mat);me.castShadow=me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me)}
}

/** Tek çizimde, kamerayı izleyen çim: biçilmiş ve kısa; ormanda ve göl kıyısında uzun. Rengi zeminle aynı formülden gelir (ground.js), bu yüzden bittiği yer belli olmaz */
export class Grass{
  constructor(scene,ground,count=PHONE?9000:26000){
    const g=new THREE.InstancedBufferGeometry(),q=[];const P=[],Uv=[],I=[],Nn=[];for(let c=0;c<2;c++){const a=c*Math.PI/2+.3,x=Math.cos(a)*.5,z=Math.sin(a)*.5,k=P.length/3;P.push(-x,0,-z,x,0,z,x,.30,z,-x,.30,-z);Uv.push(0,0,1,0,1,1,0,1);Nn.push(0,1,0,0,1,0,0,1,0,0,1,0);I.push(k,k+1,k+2,k,k+2,k+3)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));g.setIndex(I);
    const r=rng(3),o=new Float32Array(count*4);for(let i=0;i<count;i++){o[i*4]=r();o[i*4+1]=r();o[i*4+2]=r();o[i*4+3]=r()}g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=count;
    const ht=new THREE.DataTexture(ground.H,NX,NZ,THREE.RedFormat,THREE.FloatType);ht.needsUpdate=true;
    // bina içlerinde ve kapı önlerinde çim yok
    const zm=new Uint8Array(GX*GZ);for(const M of[ground.zm,ground.zb])if(M)for(let i=0;i<zm.length;i++)if(M[i])zm[i]=255;
    // göl kıyısı: uzun ot kuşağı
    for(const l of ground.lakes)for(let i=0;i<l.P.length;i++){const a=l.P[i],b=l.P[(i+1)%l.P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))||1;for(let k=0;k<n;k++){const x=Math.round(a[0]+(b[0]-a[0])*k/n-X0),z=Math.round(a[1]+(b[1]-a[1])*k/n-Z0);for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const q=(z+v)*GX+x+u;if(u*u+v*v<6&&x+u>=0&&x+u<GX&&z+v>=0&&z+v<GZ&&!zm[q])zm[q]=100}}}
    const zt=new THREE.DataTexture(zm,GX,GZ,THREE.RedFormat);zt.unpackAlignment=1;zt.minFilter=zt.magFilter=THREE.NearestFilter;zt.needsUpdate=true;
    const map=tex('textures/f_grass.webp',{rep:false});
    const mat=patch(new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,alphaTest:.4}),{key:'grass',uniforms:{tH:{value:ht},tS:{value:ground.splatTex},uB:{value:new THREE.Vector4(X0,Z0,GX,GZ)},tZ:{value:zt},tG:{value:ground.grassTex}},
      v:[['#include <common>',`#include <common>
        attribute vec4 aO; uniform sampler2D tH,tS,tNoise,tZ,tG; uniform vec4 uB; uniform vec3 uCam; uniform float uTime; varying vec3 vG;
        float hAt(vec2 w){vec2 q=(w-uB.xy)/${CELL.toFixed(2)};ivec2 b=ivec2(floor(q));vec2 f=fract(q);return mix(mix(texelFetch(tH,b,0).r,texelFetch(tH,b+ivec2(1,0),0).r,f.x),mix(texelFetch(tH,b+ivec2(0,1),0).r,texelFetch(tH,b+ivec2(1,1),0).r,f.x),f.y);}`],
       ['#include <begin_vertex>',`const float R=24.; vec2 w=uCam.xz+(fract(aO.xy-uCam.xz/(2.*R))-.5)*2.*R; w=uCam.xz+mod(aO.xy*2.*R-uCam.xz,2.*R)-R;
        vec4 sp=texture2D(tS,(w-uB.xy)/uB.zw); float n=texture2D(tNoise,w/31.+.3).r,n1=texture2D(tNoise,w/173.).r; float dd=distance(w,uCam.xz),zn=texture2D(tZ,(w-uB.xy)/uB.zw).r;
        float wood=smoothstep(.3,.6,sp.b),wild=max(wood*step(.5,n)*step(.55,aO.z),step(.3,zn));
        float sc=step(max(max(sp.r,sp.g),sp.b*1.4*(1.-wild)),.12)*(1.-smoothstep(R*.5,R*.98,dd))*step(zn,.5)*step(w.y,uB.y+uB.w-1.)*step(uB.y,w.y)*step(uB.x,w.x)*step(w.x,uB.x+uB.z-1.);
        float ca=cos(aO.w*6.28),sa=sin(aO.w*6.28); float hh=mix(.24+.20*aO.z,.55+.65*aO.z,wild),ww=mix(.42,.6,wild); vec3 p=position*vec3(ww,hh,ww)*sc; p.xz=mat2(ca,-sa,sa,ca)*p.xz; p.x+=position.y*hh*sc*.5*sin(uTime*2.+w.x*.4+w.y*.3)*.4;
        vec3 transformed=vec3(w.x+p.x,hAt(w)+p.y-.02,w.y+p.z); {vec3 g0=textureLod(tG,w/2.6,5.).rgb; float gl=dot(g0,vec3(.3,.55,.15)); vec3 fr=vec3(.53,.94,.26)*gl*1.40,dr=vec3(.88,.95,.40)*gl*1.36;
          vG=mix(mix(fr,dr,smoothstep(.50,.92,n1*.6+n*.5)),g0,.14)*(.72+.5*n)*mix(1.,.62,wood)*mix(vec3(1.),vec3(.58,.68,.62),wild)*mix(mix(.86,.62,wild),mix(1.12,1.3,wild),uv.y)*(.92+.16*aO.w);}`]],
      f:[['#include <common>','#include <common>\nvarying vec3 vG;'],['#include <map_fragment>','#include <map_fragment>\nfloat gl0=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=vG*clamp(.7+gl0*3.2,.7,1.35);'],['#include <normal_fragment_begin>','vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;']]});
    mat.alphaToCoverage=true;const me=this.mesh=new THREE.Mesh(g,mat);me.frustumCulled=false;me.receiveShadow=true;scene.add(me);
  }
}
