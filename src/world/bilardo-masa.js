// Spor Merkezi fitness salonu: kapıdan girince hemen solda bilardo masası. Topları ve ıstakayı oyun (oyun/bilardo.js) oynatır.
import * as THREE from 'three';
import {Geo,canvasTex,patch} from '../core.js';
import {A,FL as PF} from './people.js';
import {im} from './interiors.js';
import {cer,yazi,ayri} from './yapi.js';
import {HX,HY,R as TR,CEP,AX,AY,diz} from '../oyun/bilardo-kural.js';
const CU=21.95,CV=10.15,Z=.80,CUHA=[.025,.30,.33,7],CUHB=[.02,.24,.27,7],AHSAP=[.30,.13,.06,6],SIY=[.03,.03,.035,8],PIR=[.72,.55,.24,8];
export const RENKT=['#f7f4ea','#f2b705','#1f4fbf','#d3221c','#5b2a91','#ef6a10','#12753a','#7c1a22','#111214'];
export function bilardoMasa(E){const R=E.rooms.rooms.find(r=>r.id==='sport');if(!R?.gym)return;const g0=R.gym.f,G=new Geo,o=g0.at(CU,CV),a=g0.a+Math.PI/2,f=cer(G,o[0],o[1],a,R.y);
  // gövde, ayaklar, çuha; f: u uzun kenar, v kısa kenar, oyunun x,y'siyle aynı
  f.box(0,Z-.02,0,2*HX+.20,.04,2*HY+.20,CUHA);f.box(0,.64,0,2*HX+.10,.24,2*HY+.10,AHSAP);f.box(0,.50,0,2*HX-.1,.06,2*HY-.1,SIY);for(const s of[-1,1])for(const t of[-1,1]){f.box(s*.98,.25,t*.42,.17,.50,.17,AHSAP);f.box(s*.98,.03,t*.42,.20,.06,.20,PIR)}
  const D=.055,K=.13;for(const s of[-1,1]){for(const t of[-1,1]){const l=HX-AX-AY,u=t*(AY+l/2);f.box(u,Z+.018,s*(HY+D/2),l,.036,D,CUHB);f.box(u,Z+.012,s*(HY+D+K/2),l+.03,.07,K,AHSAP);for(const q of[.25,.5,.75])f.box(t*HX*q,Z+.048,s*(HY+D+K/2),.018,.004,.018,[.95,.93,.86,8],.785)}
    f.box(s*(HX+D/2),Z+.018,0,D,.036,2*(HY-AX),CUHB);f.box(s*(HX+D+K/2),Z+.012,0,K,.07,2*(HY-AX)+.03,AHSAP);for(const q of[-.5,0,.5])f.box(s*(HX+D+K/2),Z+.048,HY*q,.018,.004,.018,[.95,.93,.86,8],.785)}
  for(const c of CEP){const k=c[0]?1.02:1.0,x=c[0]*k+Math.sign(c[0])*.012,y=c[1]*(c[0]?1.04:1.02);f.sil(x,Z-.20,y,Z+.044,.105,.105,[.10,.09,.09,7],20);f.sil(x,Z+.044,y,Z+.047,.105,.098,PIR,20);f.sil(x-Math.sign(c[0])*.012,Z+.0475,y-Math.sign(c[1])*.012,Z+.0485,.068,.068,[.004,.004,.005,7],20)}
  f.box(-HX/2,Z+.0012,0,.004,.0012,2*HY,[.75,.82,.80,7]);f.sil(HX/2,Z+.0005,0,Z+.0016,.012,.012,[.75,.82,.80,7],10);
  // ıstaka askısı: masanın arkasında ayaklı sehpa; tebeşirler
  const RK=[1.0,1.34];f.box(HX+RK[0],.06,0,.36,.10,1.1,AHSAP);f.box(HX+RK[0]+.14,.9,0,.05,1.7,1.1,AHSAP);f.box(HX+RK[0]+.06,1.35,0,.10,.05,1.0,PIR);for(let i=0;i<4;i++)f.sil(HX+RK[0]+.05,.11,-.36+i*.24,1.55,.013,.006,i%2?[.55,.32,.14,6]:[.70,.48,.24,6],10);f.box(.5,Z+.055,HY+D+K/2,.024,.022,.024,[.1,.35,.75,7]);f.box(-HX-D-K/2,Z+.055,.3,.024,.022,.024,[.1,.35,.75,7]);
  // ışık çerçevesi: tavandan iner, ortası açık
  for(const s of[-1,1]){f.box(0,2.62,s*.98,3.1,.05,.07,SIY);f.box(0,2.592,s*.98,3.0,.008,.05,[1,.97,.90,9]);f.box(s*1.53,2.62,0,.07,.05,1.96,SIY);f.box(s*1.53,2.592,0,.05,.008,1.9,[1,.97,.90,9]);for(const t of[-1,1])f.box(s*1.4,2.64+(R.H-2.64)/2,t*.98,.012,R.H-2.64,.012,SIY)}
  const m=new THREE.Mesh(G.build(),im());m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;R.g.add(m);
  for(const[u0,v0,u1,v1]of[[-HX-.2,-HY-.2,HX+.2,HY+.2],[HX+RK[0]-.2,-.56,HX+RK[0]+.2,.56]]){const q=[f.at(u0,v0),f.at(u1,v0),f.at(u1,v1),f.at(u0,v1)];q.forEach((p,i)=>{const n=q[(i+1)%4];E.col.seg(p[0],-p[1],n[0],-n[1],{y0:R.y-.5,y1:R.y+1.2,low:1})})}
  // toplar: tek örgü, tek doku, 16 örnek
  const at=canvasTex(1024,512,g=>{for(let i=0;i<16;i++){const x=(i%4)*256,y=(i>>2)*128,c=RENKT[i>8?i-8:i];g.save();g.beginPath();g.rect(x,y,256,128);g.clip();g.fillStyle=i>8?RENKT[0]:c;g.fillRect(x,y,256,128);if(i>8){g.fillStyle=c;g.fillRect(x,y+34,256,60)}if(i)for(const u of[64,192]){g.fillStyle='#fbf9f1';g.beginPath();g.ellipse(x+u,y+64,19,20,0,0,7);g.fill();yazi(g,''+i,x+u,y+66,i>9?23:27,'#111',800,'center');if(i===6||i===9)g.fillRect(x+u-7,y+77,14,2.5)}else for(const u of[40,128,216]){g.fillStyle='#c22';g.beginPath();g.ellipse(x+u,y+64,4,4,0,0,7);g.fill()}g.restore()}});at.anisotropy=8;
  const sg=new THREE.SphereGeometry(TR,28,18),mt=new THREE.MeshStandardMaterial({map:at,roughness:.12,metalness:0,envMapIntensity:.8});patch(mt,{v:[['#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vMapUv*.25+vec2(float(gl_InstanceID%4),float(3-gl_InstanceID/4))*.25;']],key:'bilardo'});
  const top=new THREE.InstancedMesh(sg,mt,16);top.castShadow=top.receiveShadow=true;top.frustumCulled=false;top.userData.dyn=1;R.g.add(top);
  const cg=new THREE.CylinderGeometry(.0062,.0145,1.46,14);cg.translate(0,-.73,0);const is=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({color:0xb27a3c,roughness:.35})),uc=new THREE.Mesh(new THREE.CylinderGeometry(.0064,.0064,.02,12),new THREE.MeshStandardMaterial({color:0x2a63b8,roughness:.8})),sap=new THREE.Mesh(new THREE.CylinderGeometry(.0128,.0148,.42,14),new THREE.MeshStandardMaterial({color:0x17181c,roughness:.5}));uc.position.y=.004;sap.position.y=-1.26;is.add(uc,sap);is.castShadow=true;is.visible=false;is.userData.dyn=1;R.g.add(is);
  const M=new THREE.Matrix4(),P=new THREE.Vector3,Q0=new THREE.Quaternion,S=new THREE.Vector3,yon=t=>a+t;
  const B={f,y:R.y+Z,a,HX,HY,g:R.g,top,is,
    /** oyundaki nokta -> sahne */
    p(x,y,z=0){const q=f.at(x,y);return new THREE.Vector3(q[0],R.y+Z+z,-q[1])},
    /** topları yerleştir: b.q dönüş, b.dus düşme (0-1) */
    ciz(L){for(const b of L){const q=f.at(b.x,b.y),k=b.on?1:b.dus===undefined||b.dus>=1?0:1;P.set(q[0],R.y+Z+TR-(b.on?0:(b.dus||0)*.14),-q[1]);S.setScalar(k||1e-5);top.setMatrixAt(b.i,M.compose(P,b.q||Q0,S))}top.instanceMatrix.needsUpdate=true},
    /** ıstaka: ucu beyazın d metre gerisinde */
    istaka(x,y,t,d,go=true){is.visible=go;if(!go)return;const w=yon(t),e=.115,q=f.at(x-Math.cos(t)*(TR+d),y-Math.sin(t)*(TR+d)),v=new THREE.Vector3(Math.cos(w)*Math.cos(e),-Math.sin(e),-Math.sin(w)*Math.cos(e));is.position.set(q[0],R.y+Z+TR+.004+d*Math.sin(e),-q[1]);is.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v)},
    topla(){let s=5;const L=diz(()=>(s=(s*16807)%2147483647)/2147483647);L.forEach((b,i)=>{b.q=new THREE.Quaternion().setFromEuler(new THREE.Euler(i*1.3,i*2.1,i*.7))});B.ciz(L);is.visible=false}};
  B.topla();R.bilardo=B;const s=f.at(-HX-.62,0);B.act={x:s[0],y:s[1],h:R.y};
  ayri(E.C,5151,()=>{const k=(u,v,b,o)=>{const p=f.at(u,v);return E.C.add(p[0],p[1],a+b,{h:R.y,room:R,fixed:1,no:PF.BAG|PF.PACK|PF.CUP,...o})};B.kisi=[k(1.75,1.25,Math.PI+.62,{an:A.CROSS,top:0x14306e}),k(.55,-1.42,Math.PI/2,{an:A.DRINK})]})}
