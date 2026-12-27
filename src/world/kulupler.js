// Kulüp köşeleri: Circus (ateş çemberi), SuModa (drip check çemberi), SuGastro (FMAN G098'de mantı atölyesi).
// spots.js, kalabalık kurulmadan hemen önce bir kez çağırır.
import * as THREE from 'three';
import {Geo,canvasTex} from '../core.js';
import {A,FL as PF} from './people.js';
import {Signs} from './landmarks.js';
import {im} from './ic/ortak.js';
import {FMANF} from './ic/fman.js';
import {cospace} from './cospace.js';
import {bilardoMasa} from './bilardo-masa.js';
import {cer,levha,yazi,ayri} from './yapi.js';
const FL=4,TAU=Math.PI*2,NO=PF.BAG|PF.PACK|PF.SKIRT|PF.PUFF,SIYAH=[.05,.05,.055,FL],GRI=[.55,.56,.58,FL],KIR=[.72,.07,.05,FL];
export const CIRCUS={x:-19.7,y:-4.5},SUMODA={x:36,y:2};
export function kulupler(E){const{C,col,acts}=E,W=new Geo;circus(E,W);sumoda(E,W);const m=new THREE.Mesh(W.build(),E.mats.w);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;E.scene.add(m);sugastro(E);cospace(E);bilardoMasa(E)}

// ------------------------------------------------------------------ CIRCUS
/** alev: yukarı doğru incelen, içi açık dil */
const alevTx=()=>canvasTex(64,128,g=>{g.clearRect(0,0,64,128);const q=(w,h,c0,c1)=>{const r=g.createLinearGradient(0,126,0,126-h);r.addColorStop(0,c0);r.addColorStop(1,c1);g.fillStyle=r;g.beginPath();g.moveTo(32,126-h);g.bezierCurveTo(32+w*.5,126-h*.6,32+w,126-h*.35,32+w*.75,126-h*.12);g.quadraticCurveTo(32,132,32-w*.75,126-h*.12);g.bezierCurveTo(32-w,126-h*.35,32-w*.5,126-h*.6,32,126-h);g.fill()};g.filter='blur(3px)';q(24,120,'rgba(255,96,10,.95)','rgba(255,40,0,0)');g.filter='blur(2px)';q(16,84,'rgba(255,190,40,1)','rgba(255,130,10,.2)');q(9,48,'rgba(255,250,210,1)','rgba(255,220,90,.4)')});
function circus(E,W){const{C,scene,col}=E,X=CIRCUS.x,Y=CIRCUS.y,ON=Math.atan2(-34.5-Y,-91.5-X),on=(u,v)=>[X+Math.cos(ON)*u-Math.sin(ON)*v,Y+Math.sin(ON)*u+Math.cos(ON)*v];
  // dört kişi: [ileri, yana, duruş, çember: tür, yarıçap, hız, fitil]
  const KISI=[[1.5,-3.0,A.SWAY,'bel',.46,7.2,5,{fem:1,top:0x14161a,bot:0x5c0f16}],[-.2,-1.0,A.HANDS,'dev',1.06,3.6,8,{top:0x9c1f12,bot:0x15161a}],[-.1,1.5,A.WAVE,'el',.42,9.0,5,{fem:1,top:0xc9722b,bot:0x15161a}],[1.4,3.4,A.SWAY,'cift',.44,8.1,5,{top:0x14161a,bot:0x2b2c30}]],H=[];
  ayri(C,5150,()=>{for(const[u,v,an,tur,r,hz,n,o]of KISI){const p=on(u,v),q=C.add(p[0],p[1],ON,{an,fixed:1,no:NO|PF.CAP|PF.HOOD|PF.GLASS|PF.CUP,...o});q.ph=.5;for(const k of tur==='cift'?[0,1]:[0])H.push({p:q,tur,r:r*(k?.92:1),hz:hz*(k?-1.12:1),n,k})}
    // uzak duran izleyiciler
    for(let i=0;i<9;i++){const t=(i-4)*.27,R=6.4+(i%3)*.5,p=[X+Math.cos(ON+t)*R,Y+Math.sin(ON+t)*R];C.add(p[0],p[1],ON+t+Math.PI,{an:[A.CROSS,A.PHONE,A.IDLE,A.HANDS,A.DRINK][i%5]})}const s=on(-2.2,4.6);C.add(s[0],s[1],ON-.5,{an:A.CROSS,fixed:1,top:0xf2b21a,no:NO})});
  for(const h of H)col.circle(h.p.hx,h.p.hz,h.r+.12);
  // güvenlik köşesi: kova, söndürücü, ıslak battaniye; pankart
  const k=on(-2.4,3.6),f=cer(W,k[0],k[1],ON,E.sf(...k));f.sil(0,0,0,.34,.17,.20,GRI);f.sil(0,.3,0,.31,.18,.18,[.1,.25,.35,FL]);f.sil(.1,0,-.55,.46,.08,.08,KIR);f.sil(.1,.46,-.55,.54,.035,.03,SIYAH);f.box(-.1,.05,-1.25,.6,.10,.7,[.35,.36,.33,FL]);col.circle(k[0],-k[1],.3);
  const b=on(-2.9,0),q=cer(W,b[0],b[1],ON,E.sf(...b));for(const v of[-1.75,1.75]){q.box(0,1.2,v,.06,2.6,.06,SIYAH);const p=q.at(0,v);col.circle(p[0],-p[1],.12)}levha(scene,q.at(.02,0),q.h+1.95,ON,3.4,.95,1024,(g,w,h)=>{g.fillStyle='#1a0f12';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle=i%2?'#c9261a':'#f3e7cf';g.beginPath();g.moveTo(i*w/16,0);g.lineTo((i+1)*w/16,0);g.lineTo((i+.5)*w/16,h*.2);g.fill()}yazi(g,'Circus',w/2,h*.62,h*.52,'#ffb52e',800,'center')},.35);const arka=levha(scene,q.at(-.02,0),q.h+1.95,ON+Math.PI,3.4,.95,256,(g,w,h)=>{g.fillStyle='#1a0f12';g.fillRect(0,0,w,h)},0);arka.receiveShadow=true;
  // çemberler ve alevler
  const g=new THREE.Group();scene.add(g);const demir=new THREE.MeshStandardMaterial({color:0x2a2c30,roughness:.45,metalness:.6});for(const h of H){h.m=new THREE.Mesh(new THREE.TorusGeometry(h.r,.013,6,40),demir);h.m.castShadow=true;g.add(h.m)}
  const IZ=4,N=H.reduce((a,h)=>a+h.n,0)*IZ,geo=new THREE.PlaneGeometry(1,1);geo.translate(0,.42,0);const mt=new THREE.MeshBasicMaterial({map:alevTx(),transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,color:new THREE.Color(2.2,2.2,2.2)}),me=new THREE.InstancedMesh(geo,mt,N);me.frustumCulled=false;me.userData.dyn=1;me.renderOrder=4;g.add(me);
  const yer=new THREE.Mesh(new THREE.PlaneGeometry(15,15),new THREE.MeshBasicMaterial({map:canvasTex(128,128,c=>{const r=c.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,130,40,.55)');r.addColorStop(.5,'rgba(255,90,20,.2)');r.addColorStop(1,'rgba(255,70,10,0)');c.fillStyle=r;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));{const e=2,n=new THREE.Vector3((E.sf(X-e,Y)-E.sf(X+e,Y))/(2*e),1,-(E.sf(X,Y-e)-E.sf(X,Y+e))/(2*e)).normalize();yer.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);yer.position.set(X,E.sf(X,Y)+.09,-Y);yer.visible=false;yer.userData.dyn=1;g.add(yer)}E.nights.push(v=>{yer.visible=v});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S3=new THREE.Vector3(),B=new THREE.Vector3(),U1=new THREE.Vector3(),V1=new THREE.Vector3(),n3=new THREE.Vector3(),Z3=new THREE.Vector3(0,0,1),EK=new THREE.Vector3(),Y3=new THREE.Vector3(0,1,0),DN=new THREE.Quaternion();let t=0;
  /** çemberin t anındaki merkezi (B) ve iki ekseni (U1,V1) */
  const yerles=(h,t)=>{const p=h.p,x=p.x,y=p.y,z=p.z,s=p.sc,w=t*h.hz,c=Math.cos(w),d=Math.sin(w),a=p.a;
    if(h.tur==='bel'||h.tur==='cift'){const yk=h.k?1.30:.99,e=h.r-.15;B.set(x+c*e*.62,y+(yk+.02*Math.sin(w*.5))*s,z+d*e*.62);n3.set(-c*.16,1,-d*.16).normalize()}
    else if(h.tur==='dev'){const q=t*.9;B.set(x,y+1.14,z);n3.set(Math.cos(q),.10*Math.sin(t*1.3),Math.sin(q)).normalize()}
    else{const X2=Math.cos(a),Z2=-Math.sin(a);B.set(x+X2*.18-Z2*.34+c*.16,y+2.06*s,z+Z2*.18+X2*.34+d*.16);n3.set(-c*.22,1,-d*.22).normalize()}
    U1.set(1,0,0).addScaledVector(n3,-n3.x);if(U1.lengthSq()<.05)U1.set(0,0,1).addScaledVector(n3,-n3.z);U1.normalize();V1.crossVectors(n3,U1)};
  E.tick.push((dt,cam)=>{const d=Math.hypot(cam.position.x-X,cam.position.z+Y),on2=d<150;if(on2!==g.visible)g.visible=on2;if(!on2||!dt)return;t+=Math.min(dt,.1);let i=0;const uz=d>45;
    yer.material.opacity=.8+.2*Math.sin(t*17)*Math.sin(t*5.3);
    for(const h of H){yerles(h,t);h.m.position.copy(B);h.m.quaternion.setFromUnitVectors(Z3,n3);
      for(let j=0;j<IZ;j++){const g2=t-j*(uz?.03:.022);yerles(h,g2);const dn=h.tur==='dev'?g2*h.hz*.55:g2*h.hz;for(let k=0;k<h.n;k++){const w=dn+k/h.n*TAU;P.copy(B).addScaledVector(U1,Math.cos(w)*h.r).addScaledVector(V1,Math.sin(w)*h.r);const f2=.78+.22*Math.sin(t*(21+k*3.1)+k*2+h.k)+.12*Math.sin(t*37+k),b=(h.tur==='dev'?.40:.34)*(1-j*.19)*f2;P.y+=j*.035;EK.set(cam.position.x-P.x,0,cam.position.z-P.z).normalize();Q.setFromUnitVectors(Z3,EK);DN.setFromAxisAngle(EK,.35*Math.sin(t*9+k*1.7+j));Q.premultiply(DN);S3.set(b*.62,b*1.25,1);me.setMatrixAt(i++,M.compose(P,Q,S3))}}}
    me.instanceMatrix.needsUpdate=true});
  E.sounds.push({x:X,y:Y,k:null,n:12})}

// ------------------------------------------------------------------ SUMODA
/** on kişi gevşek bir çemberde bekler; mini oyun başlayınca yaklaşırlar (src/oyun/drip.js) */
function sumoda(E,W){const{C,col,scene}=E,{x,y}=SUMODA,R=3.5,D=SUMODA.halka=[];ayri(C,2718,r=>{for(let i=0;i<10;i++){const t=.31+i/10*TAU,p=[x+Math.cos(t)*R,y+Math.sin(t)*R],q=C.add(p[0],p[1],t+Math.PI,{an:[A.PHONE,A.CROSS,A.IDLE,A.DRINK,A.CROSS][i%5],drip:1,fixed:1,fem:i%2?0:1,no:PF.BAG|PF.PACK});q.t0=t;q.an1=q.an;D.push(q)}});SUMODA.R=R;
  // ayna, askı ve tabela: çemberin dışında
  const a=Math.PI/2+.31+TAU*.05,k=[x+Math.cos(a)*5.6,y+Math.sin(a)*5.6],f=cer(W,k[0],k[1],a+Math.PI,E.sf(...k));for(const v of[-1.1,1.1]){f.box(0,.80,v,.04,1.6,.04,GRI);f.box(0,.03,v,.5,.05,.05,GRI)}f.box(0,1.6,0,.04,.04,2.24,GRI);const RK=[[.72,.07,.05],[.9,.88,.82],[.08,.10,.22],[.55,.60,.24],[.9,.66,.12],[.35,.16,.40],[.12,.12,.13],[.18,.45,.62]];for(let i=0;i<13;i++)f.box(.0,1.18-.05*(i%3),-.95+i*.158,.40,.72+.1*(i%3),.05,[...RK[i*3%8],FL],.08*Math.sin(i*2.1));for(const v of[-1.1,0,1.1]){const p=f.at(0,v);col.circle(p[0],-p[1],.3)}
  const s=f.at(.0,1.95);W.box(s[0],f.h+.95,-s[1],.05,1.9,.05,0,SIYAH);levha(scene,f.at(.05,1.95),f.h+1.55,a+Math.PI,1.25,.78,768,(g,w,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);yazi(g,'SuModa',w/2,h*.36,h*.36,'#111',800,'center');yazi(g,'drip check',w/2,h*.72,h*.20,'#b3123a',700,'center')},.12);levha(scene,f.at(.01,1.95),f.h+1.55,a,1.25,.78,128,(g,w,h)=>{g.fillStyle='#e4e0d6';g.fillRect(0,0,w,h)},.05);col.circle(s[0],-s[1],.12);E.sounds.push({x,y,k:'house',v:.34,R:7,n:10})}

// ------------------------------------------------------------------ SUGASTRO
/** G098: altı yuvarlak masada hamur, önde ocaklı tezgâh ve ustası. Masalar ve oturanlar odanın kendi düzeninden */
function sugastro(E){const R=E.rooms.rooms.find(r=>r.id==='fman'),G=new Geo,f=cer(G,FMANF.x,FMANF.y,FMANF.a,R.y),UN=[.95,.94,.90,0],HAMUR=[.91,.82,.63,0],AHSAP=[.62,.43,.25,6],CELIK=[.70,.71,.73,8],BEYAZ=[.93,.93,.92,0],{C,col}=E;
  for(let i=0;i<3;i++)for(const v of[18.2,21.9]){const u=30.6+i*4.2,z=.762,k=i*2+(v>20?1:0);f.sil(u,z,v,z+.012,.40,.40,AHSAP,20);f.sil(u,z+.012,v,z+.018,.30,.33,UN,14);f.sil(u-.05,z+.018,v+.04,z+.026,.20,.20,HAMUR,18);for(let j=0;j<9;j++){const t=j*.7+k,q=.47+.05*(j%2);f.box(u+Math.cos(t)*q,z+.012,v+Math.sin(t)*q,.035,.028,.035,HAMUR,t)}f.sil(u+.24,z,v-.34,z+.07,.07,.11,CELIK,12);f.sil(u+.24,z+.06,v-.34,z+.072,.085,.09,[.42,.17,.10,7],12);const t=k*.9;f.box(u-.12,z+.045,v-.18,.44,.045,.045,AHSAP,t);for(const s of[-1,1])f.box(u-.12+Math.cos(t)*s*.26,z+.045,v-.18+Math.sin(t)*s*.26,.09,.025,.025,[.45,.28,.14,6],t)}
  // ön tezgâh: ocak, tencere, kapatılmış mantı tepsisi
  const tu=28.72,tv=20.05;f.box(tu,.44,tv,.52,.88,2.2,BEYAZ);f.box(tu,.90,tv,.58,.04,2.3,CELIK);f.box(tu,.925,tv-.62,.40,.012,.44,[.03,.03,.035,8]);f.sil(tu,.93,tv-.62,1.13,.15,.16,CELIK,18);f.sil(tu,1.12,tv-.62,1.135,.145,.145,[.90,.86,.76,8],18);for(const s of[-1,1])f.box(tu,1.07,tv-.62+s*.18,.05,.03,.05,[.05,.05,.05,8]);f.box(tu,.935,tv+.42,.42,.02,.80,[.30,.31,.33,8]);for(let i=0;i<5;i++)for(let j=0;j<10;j++){const a=f.at(tu-.16+i*.08,tv+.08+j*.075);G.box(a[0],R.y+.955,-a[1],.034,.026,.034,f.a+.78,HAMUR)}f.sil(tu+.12,.92,tv+.95,1.08,.045,.045,[.55,.10,.05,7],10);f.sil(tu-.08,.92,tv+.98,1.02,.09,.12,[.96,.96,.94,0],14);
  const m=new THREE.Mesh(G.build(),im());m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;R.g.add(m);
  {const a=f.at(tu-.29,tv-1.15),b=f.at(tu+.29,tv-1.15),c=f.at(tu+.29,tv+1.15),d=f.at(tu-.29,tv+1.15),y={y0:R.y-.4,y1:R.y+1.2,low:1};for(const[p,q]of[[a,b],[b,c],[c,d],[d,a]])col.seg(p[0],-p[1],q[0],-q[1],y)}
  ayri(C,808,()=>{const p=f.at(tu-.62,tv+.15);C.add(p[0],p[1],f.a,{an:A.SERVE,h:R.y,room:R,fixed:1,fem:1,top:0xf2f0ea,bot:0x15161a,no:NO|PF.CUP|PF.PRINT|PF.STRIPE,flags:PF.CAP});for(const[u,v,w]of[[32.75,19.2,.6],[36.9,20.9,-2.2]]){const q=f.at(u,v);C.add(q[0],q[1],f.a+w,{an:w>0?A.SERVE:A.IDLE,h:R.y,room:R,fixed:1,no:NO|PF.CUP,top:0xf2f0ea})}});
  const S=new Signs(R.g),n=(u,v)=>[u*Math.cos(f.a)-v*Math.sin(f.a),u*Math.sin(f.a)+v*Math.cos(f.a)],w=f.at(34.9,15.56);S.add('',[w[0],R.y+1.45,w[1]],n(0,-1),.66,.94,{bg:'#f3e9d6',lines:[['SuGastro',1,'#b3261e'],['mantı atölyesi',.55,'#2a2a2a'],['içeride, şimdi',.45,'#6a5a48']],em:.35});
  const o=f.at(tu+.72,tv);SUGASTRO.x=o[0];SUGASTRO.y=o[1];SUGASTRO.h=R.y}
export const SUGASTRO={};
