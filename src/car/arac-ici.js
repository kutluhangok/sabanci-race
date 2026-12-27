// Direksiyon kamerasında görünen araç içi: ön panel, direksiyon, göstergeler, kapı içleri, koltuklar.
// Cam çerçevesi ve direkler ayrıca çizilmez: gövdenin kendisidir, model.js bu kamerada camları açar (uIc). Ölçüler gövdeden türer.
import * as THREE from 'three';
import {Geo,canvasTex,clamp,lerp,patch,smooth} from '../core.js';
import {body,partMat} from './model.js';
import {simitAdim} from './direksiyon.js';

/** içi hazır gövdeler; öbür araçlarda direksiyon kamerası eski yerinde kalır */
export const ICLI=new Set(['coupe']);
// renk ve parlaklık (son sayı): partMat böyle okur
// ortam ışığı mavidir, bu yüzden sıcağa çekildi: ekranda nötr füme görünür
const PLASTIK=[.056,.045,.033,.10],YUMUSAK=[.086,.069,.050,0],KOYU=[.015,.0135,.012,.05],METAL=[.46,.43,.40,.9],DERI=[.030,.025,.020,.28],KUMAS=[.125,.098,.070,0],KIRMIZI=[.42,.018,.020,.25],EKRAN=[.004,.005,.007,1];

/** ızgara yüzey: f(u,v) -> [x,y,z]; normal ile üçgen yönü birbirini tutar, iki yüzlü malzemede ışık doğru kalır */
function yuzey(G,nu,nv,f,c){const k=G.count,e=1e-3;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,p=f(u,v),a=f(Math.min(1,u+e),v),b=f(Math.max(0,u-e),v),q=f(u,Math.min(1,v+e)),r=f(u,Math.max(0,v-e)),U=a.map((t,m)=>t-b[m]),V=q.map((t,m)=>t-r[m]);
    const n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(...n)||1;G.vert(...p,n[0]/l,n[1]/l,n[2]/l,u,v,c)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=k+i*(nv+1)+j,b=a+nv+1;G.i.push(a,b,a+1,a+1,b,b+1)}}
/** kenarları yuvarlak kutu. eg: z ekseninde eğim (radyan) */
function kutu(G,[x,y,z],[sx,sy,sz],r,c,eg=0){const H=[sx/2,sy/2,sz/2],R=Math.min(r,...H),ce=Math.cos(eg),se=Math.sin(eg),ince=R<.0101,L=h=>ince?[-h,-h+R,h-R,h]:[-h,-h+R*.3,-h+R,h-R,h-R*.3,h],m=ince?3:5; // küçük parçada yuvarlaklık seçilmez
 
  for(let n=0;n<3;n++)for(const s of[1,-1]){const a=s>0?(n+1)%3:(n+2)%3,b=s>0?(n+2)%3:(n+1)%3,A=L(H[a]),B=L(H[b]),k=G.count;
    for(const p of A)for(const q of B){const P=[0,0,0];P[n]=s*H[n];P[a]=p;P[b]=q;const I=P.map((t,i)=>clamp(t,-H[i]+R,H[i]-R)),N=P.map((t,i)=>t-I[i]),l=Math.hypot(...N)||1,n1=N.map(t=>t/l),O=I.map((t,i)=>t+n1[i]*R);G.vert(x+O[0]*ce-O[1]*se,y+O[0]*se+O[1]*ce,z+O[2],n1[0]*ce-n1[1]*se,n1[0]*se+n1[1]*ce,n1[2],0,0,c)}
    for(let i=0;i<m;i++)for(let j=0;j<m;j++){const v=k+i*(m+1)+j;G.i.push(v,v+m+1,v+1,v+1,v+m+1,v+m+2)}}}
const egri=L=>{const c=new THREE.SplineCurve(L.map(p=>new THREE.Vector2(...p))),o=new THREE.Vector2();return t=>{c.getPoint(t,o);return[o.x,o.y]}};

/** gövdenin iç ölçüleri (metre): e göz, xd panelin sürücüye bakan kenarı, yd panelin üstü */
export function icOlcu(kind){const{D,f}=body(kind),cx=D.wind[0],wt=D.wind[1],ex=wt-.37,ez=-f.G(ex)*.62,yd=f.T(cx)-.02,ey=Math.min(f.T(ex)-.18,yd+.25);return{D,f,cx,wt,yd,xd:ex+.72,e:[ex,ey,ez],s:[ex+.50,ey-.255,ez]}}

function sabit(O){const{D,f,cx,wt,yd,xd,e,s}=O,G=new Geo,gen=x=>f.belt(x)-.03,zemin=.29;
  // ön panel: üstü yumuşak, yüzü sürücüye doğru yuvarlanır; yanlara doğru camın altında kalacak kadar alçalır
  const on=egri([[cx+.11,yd-.060],[cx-.02,yd-.018],[lerp(cx,xd+.09,.55),yd+.002],[xd+.09,yd],[xd+.015,yd-.022],[xd,yd-.075],[xd+.035,yd-.14]]),yuz=(p,v)=>{const z=(v*2-1)*gen(Math.min(p[0],.7));const k=(z/.76)**2;return[p[0]-.11*k*smooth(cx-.15,cx+.1,p[0]),p[1]-.045*k,z]}; // cam kenarı gibi ortada öne kavisli
  yuzey(G,22,20,(u,v)=>yuz(on(u),v),YUMUSAK);
  const alt=egri([[xd+.035,yd-.14],[xd+.05,yd-.16],[xd+.055,yd-.30],[xd+.16,yd-.44],[xd+.30,zemin]]);yuzey(G,12,16,(u,v)=>yuz(alt(u),v),PLASTIK);
  yuzey(G,3,24,(u,v)=>{const q=yuz([xd+.022,yd-.137-.007*u],lerp(.56,.97,v));return[q[0]-.006,q[1],q[2]]},METAL); // ince metal çizgi
  // havalandırma: iki yanda ve ortada
  for(const z of[-gen(.5)+.10,-.085,.085,gen(.5)-.10]){const y=yd-.082-.045*(z/.76)**2;kutu(G,[xd+.012,y,z],[.05,.074,.135],.016,KOYU);for(let i=-1;i<=1;i++)kutu(G,[xd-.012,y+i*.019,z],[.016,.004,.118],.002,PLASTIK,.25);kutu(G,[xd-.018,y,z],[.012,.060,.005],.002,METAL)}
  // orta ekran, düğmeler, konsol, vites
  kutu(G,[xd+.030,yd-.205,0],[.03,.125,.215],.010,KOYU,-.10);kutu(G,[xd+.016,yd-.205,0],[.008,.106,.196],.003,EKRAN,-.10);
  for(let i=-1;i<=1;i++)kutu(G,[xd+.028,yd-.300,i*.066],[.03,.036,.036],.015,METAL,-.10);
  kutu(G,[xd-.34,zemin+.13,0],[1.05,.26,.205],.035,PLASTIK);kutu(G,[xd-.24,zemin+.262,0],[.30,.010,.13],.004,KOYU);kutu(G,[xd-.20,zemin+.315,0],[.020,.11,.020],.009,METAL,.12);kutu(G,[xd-.207,zemin+.385,0],[.052,.062,.046],.021,DERI,.12);kutu(G,[xd-.66,zemin+.30,0],[.34,.08,.19],.030,DERI);
  // gösterge yuvası ve direksiyon mili
  const gx=xd+.075,gw=.196,gh=.122,gy=yd-.022,yay=(u,k=1)=>{const a=Math.PI*u,c=Math.cos(a),q=Math.sin(a);return[gy+Math.pow(q,.62)*gh*k,e[2]-Math.sign(c)*Math.pow(Math.abs(c),.55)*gw*k]};
  yuzey(G,26,5,(u,v)=>{const[y,z]=yay(u,1-.10*v*v);return[lerp(xd-.045,xd+.21,v),y-.028*v,z]},YUMUSAK);yuzey(G,26,2,(u,v)=>{const[y,z]=yay(u,1-.07*v);return[xd-.045+.02*v,y,z]},PLASTIK);yuzey(G,26,4,(u,v)=>{const[y,z]=yay(u,.95*(1-v));return[gx+.010,y,z]},KOYU);
  const c=Math.cos(EGIM),q=Math.sin(EGIM);kutu(G,[s[0]+.13*c,s[1]-.13*q,s[2]],[.20,.085,.085],.030,PLASTIK,-EGIM);
  for(const k of[1,-1])kutu(G,[s[0]+.062*c,s[1]-.062*q+.012,s[2]+k*.100],[.016,.018,.135],.007,DERI);
  // kapılar: pencerenin altına kadar kaplama, kolçak ve kol
  const a0=cx-.10,a1=D.rwin[0]-.62;for(const k of[1,-1]){const yan=(u,v)=>{const x=lerp(a0,a1,u),ust=f.S(x)+.034,y=lerp(zemin,ust,v),z=lerp(f.W(x)-.13,f.belt(x)-.004,smooth(.45,1,v));return[x,y,k*z]};yuzey(G,18,10,yan,PLASTIK);
    const x=e[0]+.30,z=f.W(x)-.135;kutu(G,[x-.10,f.S(x)-.155,k*z],[.62,.055,.085],.024,DERI);kutu(G,[x+.17,f.S(x)-.065,k*(z-.005)],[.13,.022,.022],.010,METAL);kutu(G,[x-.10,f.S(x)-.045,k*(z+.005)],[.80,.008,.016],.003,METAL)}
  // yan aynaların sürücüye bakan yüzü (kapağı model.js'te)
  for(const k of[1,-1]){const x=D.side[0]-.17,y=f.S(x)+.105,z=k*(f.W(x)+.085);kutu(G,[x-.045,y,z],[.075,.128,.232],.036,KOYU);kutu(G,[x-.0835,y,z],[.004,.104,.206],.002,[.30,.33,.37,1])}
  // zemin
  yuzey(G,1,1,(u,v)=>[lerp(cx,a1,u),zemin,(1-v*2)*(f.W(0)-.10)],KOYU);
  // koltuklar: iki ön, arkada sıra
  const tavan=x=>f.T(x)-.05;for(const k of[1,-1]){const z=k*Math.abs(e[2]),x=e[0]-.02,b=x-.26,h=Math.min(.60,tavan(b-.1)-.56-.18);
    kutu(G,[x+.10,zemin+.15,z],[.50,.16,.46],.055,KUMAS,.10);for(const m of[1,-1])kutu(G,[x+.10,zemin+.185,z+m*.205],[.46,.15,.075],.035,DERI,.10);
    kutu(G,[b,zemin+.22+h/2,z],[.13,h,.44],.055,KUMAS,.20);for(const m of[1,-1])kutu(G,[b+.035,zemin+.20+h*.45,z+m*.20],[.14,h*.72,.085],.038,DERI,.20);
    kutu(G,[b-.105,zemin+.22+h+.075,z],[.085,.15,.25],.038,DERI,.15);for(const m of[1,-1])kutu(G,[b-.085,zemin+.22+h-.01,z+m*.06],[.012,.09,.012],.005,METAL,.15)}
  const r=a1+.30;kutu(G,[r+.22,zemin+.14,0],[.44,.20,1.10],.06,KUMAS,.08);for(const k of[1,-1])kutu(G,[r-.04,zemin+.40,k*.262],[.13,.42,.53],.05,KUMAS,.30);
  const ra=egri([[r-.10,zemin],[r-.17,zemin+.30],[r-.20,f.S(r)-.10],[lerp(r-.2,D.rwin[1],.5),f.S(r)-.05],[D.rwin[1]-.10,f.S(D.rwin[1])-.03]]);yuzey(G,16,6,(u,v)=>{const p=ra(u);return[...p,(v*2-1)*(f.belt(Math.max(p[0],D.rwin[1]))-.02)]},PLASTIK); // sırtlığın arkası ve pandizot
  // dikiz aynası
  const mx=wt+.03,my=f.T(mx)-.095;kutu(G,[mx,my,0],[.030,.062,.215],.026,KOYU,.12);kutu(G,[mx-.0155,my+.0015,0],[.004,.048,.198],.002,[.30,.33,.37,1],.12);kutu(G,[mx+.035,my+.050,0],[.018,.075,.018],.007,KOYU,-.5);
  return G.build()}

const ONCE=-20; // ekranın yarısını kaplar: önce çizilir, arkasında kalan dünya boyanmaz
const EGIM=.40; // direksiyon milinin yatayla açısı
/** simidin kendisi, kendi düzleminde: x sağ, y yukarı, z sürücüye */
function simit(){const G=new Geo,R=.180,TT=Math.PI*2;
  yuzey(G,64,12,(u,v)=>{const a=u*TT,b=v*TT,tut=Math.exp(-Math.pow((Math.abs(Math.sin(a)-.45)-0)/.22,2)),r=.0148+.0022*tut,q=R+Math.cos(b)*r;return[Math.cos(a)*q,Math.sin(a)*q,Math.sin(b)*r*1.12]},DERI);
  yuzey(G,4,10,(u,v)=>{const a=Math.PI/2+(u-.5)*.13,b=v*TT,r=.0176,q=R+Math.cos(b)*r;return[Math.cos(a)*q,Math.sin(a)*q,Math.sin(b)*r*1.1]},KIRMIZI); // tepedeki şerit: dönüş buradan okunur
  for(const k of[1,-1]){kutu(G,[k*.112,-.004,-.012],[.136,.034,.014],.006,PLASTIK);kutu(G,[k*.104,-.002,-.003],[.060,.024,.008],.003,KOYU);kutu(G,[k*.112,-.0235,-.010],[.122,.004,.014],.0015,METAL)}
  kutu(G,[0,-.110,-.012],[.040,.130,.014],.006,METAL);kutu(G,[0,-.012,-.012],[.118,.100,.040],.019,YUMUSAK);
  yuzey(G,24,2,(u,v)=>[-Math.cos(u*TT)*.019*v,Math.sin(u*TT)*.019*v-.010,.0092],METAL);
  return G.build()}

const YAY_ACI=Math.PI*1.5,ibreAci=k=>YAY_ACI/2-YAY_ACI*clamp(k,0,1); // sol alttan sağ alta 270 derece
/** iki yuvarlak gösterge: solda devir (x1000), sağda hız */
function kadran(dv,kz,vm){return canvasTex(768,288,(g,W,H)=>{g.fillStyle='#050607';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';
  const ciz=(cx,n,ara,yazi,red,ad)=>{const R=124,cy=H/2,A=k=>-Math.PI/2-ibreAci(k);g.lineCap='butt';g.strokeStyle='#2b3036';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R+4,A(0),A(1));g.stroke();if(red<1){g.strokeStyle='#d8262a';g.lineWidth=9;g.beginPath();g.arc(cx,cy,R-3,A(red),A(1));g.stroke()}
    for(let i=0;i<=n*ara;i++){const a=A(i/n/ara),b=i%ara===0,r=R-(b?20:11);g.strokeStyle=b?'#f3f5f6':'#8b949b';g.lineWidth=b?5:2.5;g.beginPath();g.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.stroke();if(b){g.fillStyle='#f3f5f6';g.font='bold '+(yazi(i/ara).length>2?25:32)+'px Arial Narrow, Arial';g.fillText(yazi(i/ara),cx+Math.cos(a)*(R-43),cy+Math.sin(a)*(R-41))}}
    g.fillStyle='#9aa3aa';g.font='bold 20px Arial Narrow, Arial';g.fillText(ad,cx,cy+72)};
  ciz(W*.25,dv,2,i=>String(i),kz/dv,'x1000');const m=vm/40;ciz(W*.75,m,2,i=>String(i*40),2,'km/sa')},{px:120000})}

/** gövde parçalarının malzemesi, artı gece göstergelerden yayılan hafif ışık: göze dönük yüz biraz daha açık */
const isik={value:0};function icMat(){const m=partMat(),f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.uIs=isik;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uIs;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.90,.78)*uIs*(1.-.93*vC.a)*(.35+.65*max(normal.z,0.));')};m.customProgramCacheKey=()=>'icpart';return m}
const alfa0=m=>patch(m,{key:'icyuz',f:[['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,0.);']]}),geoM={},kadM={};let MAT,SIMIT,IBRE,IBM;
/** oyuncunun arabasına içini ekler; görünürlüğünü camera.js yönetir. sp: aracın değerleri (SPECS) */
export function icKur(v,kind,sp){if(!ICLI.has(kind))return null;const O=icOlcu(kind);MAT??=icMat();SIMIT??=simit();
  if(!IBRE){const G=new Geo;kutu(G,[0,.019,0],[.0021,.058,.0016],.0006,[1,1,1,0]);yuzey(G,16,1,(u,v)=>[Math.cos(u*Math.PI*2)*.0062*v,Math.sin(u*Math.PI*2)*.0062*v,.0015],[1,1,1,0]);IBRE=G.build();IBM=alfa0(new THREE.MeshBasicMaterial({color:0xff4a22,fog:false}))}
  const g=new THREE.Group(),ek=(q,m,p=g)=>{const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.userData.dyn=1;o.renderOrder=ONCE;p.add(o);return o};g.visible=false;ek(geoM[kind]??=sabit(O),MAT);
  const mil=new THREE.Group(),c=Math.cos(EGIM),s=Math.sin(EGIM);mil.position.set(...O.s);mil.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(s,c,0),new THREE.Vector3(-c,s,0)));g.add(mil);const si=ek(SIMIT,MAT,mil);
  // göstergeler göze dik durur
  const dv=Math.ceil(sp.red/1000)+1,vm=sp.hp>300?320:sp.hp>140?240:200,k=dv+'|'+sp.red+'|'+vm,yuz=new THREE.Group(),gz=new THREE.Vector3(...O.e);yuz.position.set(O.xd+.062,O.yd+.024,O.e[2]);const z=gz.clone().sub(yuz.position).normalize(),x=new THREE.Vector3(0,0,1);yuz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,z.clone().cross(x),z));g.add(yuz);
  if(!geoM.yuz){const G=new Geo,a=.166,b=.0623;G.quad([-a,-b,0],[a,-b,0],[a,b,0],[-a,b,0],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],[1,1,1,0]);geoM.yuz=G.build()}
  const mk=kadM[k]??=alfa0(new THREE.MeshBasicMaterial({map:kadran(dv,sp.red/1000,vm),fog:false}));ek(geoM.yuz,mk,yuz);const ib=[-.083,.083].map(q=>{const o=ek(IBRE,IBM,yuz);o.position.set(q,0,.003);return o});
  v.chassis.add(g);return v.ic={g,si,ib,mk,O,dv:dv*1000,vm,y:{a:0,h:0},rk:0}}
/** her karede, yalnız direksiyon kamerasında. gece: 0-1 */
export function icKare(v,p,dt,gece){const I=v.ic;if(!I.g.visible){I.g.visible=true;v.u.uIc.value=1;v.chassis.children[0].renderOrder=ONCE;simitAdim(I.y,p.steer,1)}
  simitAdim(I.y,p.steer,dt);I.si.rotation.z=-I.y.a;I.rk+=((p.rpm||0)/I.dv-I.rk)*(1-Math.exp(-dt*14));I.ib[0].rotation.z=ibreAci(I.rk);I.ib[1].rotation.z=ibreAci(p.speed*3.6/I.vm);
  isik.value=.19*gece;const k=lerp(.62,.34,gece);I.mk.color.setScalar(k);IBM.color.setRGB(1.5*k,.24*k,.08*k)}
export function icKapat(v){if(v.ic?.g.visible){v.ic.g.visible=false;v.u.uIc.value=0;v.chassis.children[0].renderOrder=0}}
