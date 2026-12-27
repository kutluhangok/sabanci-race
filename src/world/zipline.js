// Kuleden FMAN terasına tel hattı. Teller, direkler ve biniş yeri yalnız oyuncu kule balkonundayken (ya da tel üzerindeyken) vardır:
// aşağıdan ve haritada görünmez.
import * as THREE from 'three';
import {TOWER} from './landmarks.js';
import {FMANF} from './ic/fman.js';
import {A} from './durus.js';
import {DURUS,SURER,EK,el,v3} from '../karakter/anim.js';
const SARK=5,ASKI=2.45,YAN=.42,cl=(x,a,b)=>x<a?a:x>b?b:x,HZ0=1.2;
A.ASILI=28; // yalnız oyuncuda; ağın taşıdığı sayılar içinde
DURUS[A.ASILI]=(X,t,b,S,p)=>{const v=p.ev||0,s=Math.sin(t*2.1),c=Math.sin(t*1.3+1);X.fill(0);X[EK.TX]=.05+.10*v;X[EK.TZ]=.03*c;X[EK.HX]=.06-.10*v;for(const i of[0,1]){el(X,i,.06,1.90,.21,[2.75,.12,.35,.1]);const l=i?14:12;X[l]=.10+.42*v+.05*(i?s:-s);X[l+1]=-.28-.35*v-.05*c}X[EK.GL]=X[EK.GR]=.02;X[EK.YN]=X[EK.YN+1]=.05};
SURER.add(A.ASILI);
/** h: {scene, foot, snd, kes(): kamera sıçradı, de(başlık, alt)} */
export function zipline(w,h){const a0=FMANF.a-Math.PI/2,c=Math.cos(FMANF.a),s=Math.sin(FMANF.a),T0=[FMANF.x-78.4*s,FMANF.y+78.4*c],T=(u,v)=>[T0[0]+u*Math.cos(a0)-v*Math.sin(a0),T0[1]+u*Math.sin(a0)+v*Math.cos(a0)],yT=31.34,E1=T(6,5.4),ya=Math.atan2(E1[1]-TOWER.y0,E1[0]-TOWER.x);
  const E0=[TOWER.x+Math.cos(ya)*3.9,TOWER.y0+Math.sin(ya)*3.9],L=Math.hypot(E1[0]-E0[0],E1[1]-E0[1]),dx=(E1[0]-E0[0])/L,dy=(E1[1]-E0[1])/L,H0=TOWER.y+2.62,H1=yT+2.55,yon=Math.atan2(dy,dx),kot=k=>H0+(H1-H0)*k-4*SARK*k*(1-k),egim=k=>((H1-H0)-4*SARK*(1-2*k))/L;
  // --- görünen kısım
  const g=new THREE.Group();g.visible=false;h.scene.add(g);const sari=new THREE.MeshStandardMaterial({color:0xf2b21a,roughness:.5}),celik=new THREE.MeshStandardMaterial({color:0x9aa2aa,roughness:.35,metalness:.7}),koyu=new THREE.MeshStandardMaterial({color:0x1b1f25,roughness:.7});
  const kutu=(m,x,y,h2,sx,sy,sz,r=yon,p=g)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);q.position.set(x,h2,-y);q.rotation.y=r;q.castShadow=true;p.add(q);return q},yan=(o,d,v)=>[o[0]+dx*d-dy*v,o[1]+dy*d+dx*v];
  for(const[o,y,d]of[[E0,TOWER.y,-.5],[E1,yT,.5]]){for(const v of[-.95,.95]){const p=yan(o,d,v);kutu(sari,p[0],p[1],y+1.4,.12,2.8,.12)}const p=yan(o,d,0);kutu(sari,p[0],p[1],y+2.74,.14,.14,2.1);kutu(koyu,p[0],p[1],y+2.62,.62,.10,.22)}
  // kuledeki tabela: ne olduğunu söyler
  {const q=document.createElement('canvas');q.width=512;q.height=128;const x=q.getContext('2d');x.fillStyle='#f2b21a';x.fillRect(0,0,512,128);x.fillStyle='#1b1f25';x.textAlign='center';x.textBaseline='middle';x.font='800 76px "Avenir Next","Helvetica Neue",Arial';x.fillText('ZIPLINE',256,68);const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),new THREE.MeshStandardMaterial({map:t,roughness:.6})),p=yan(E0,-.58,0);m.position.set(p[0],TOWER.y+2.98,-p[1]);m.rotation.y=yon-Math.PI/2;g.add(m)}
  // tel
  {const n=60,P=[];for(let i=0;i<=n;i++){const k=i/n;P.push(new THREE.Vector3(E0[0]+dx*L*k,kot(k),-(E0[1]+dy*L*k)))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n,.022,5),celik);m.frustumCulled=false;g.add(m)}
  // makara ve tutma kolu
  const mk=new THREE.Group();g.add(mk);const ku=(m,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);q.position.set(x,y,z);q.castShadow=true;mk.add(q)};ku(koyu,0,-.02,0,.34,.13,.07);for(const x of[-.10,.10]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.03,14),celik);q.rotation.x=Math.PI/2;q.position.set(x,.04,0);mk.add(q)}for(const z of[-.16,.16])ku(koyu,.02,-.28,z*.55,.035,.46,.02);ku(sari,.02,-.51,0,.04,.04,.58);
  const koy=(k,sal=0)=>{const x=E0[0]+dx*L*k,y=E0[1]+dy*L*k;mk.position.set(x,kot(k),-y);mk.rotation.set(0,yon,0);mk.rotateX(sal);return[x,y]};koy(0);
  // --- ses: rüzgâr ve makara
  let ses=null;const sesAc=()=>{const S=h.snd,C=S.ctx;if(!C||!S.on)return;const b=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<d.length;i++){q=q*.86+(Math.random()*2-1)*.14;d[i]=q*3}const n=C.createBufferSource(),f=C.createBiquadFilter(),G=C.createGain(),o=C.createOscillator(),of=C.createBiquadFilter(),og=C.createGain();n.buffer=b;n.loop=true;f.type='bandpass';f.Q.value=.7;G.gain.value=0;n.connect(f).connect(G).connect(S.efk);o.type='sawtooth';of.type='bandpass';of.Q.value=6;og.gain.value=0;o.connect(of).connect(og).connect(S.efk);n.start();o.start();ses={n,f,G,o,of,og}},
   sesSus=()=>{if(!ses)return;const t=h.snd.ctx.currentTime,q=ses;ses=null;q.G.gain.setTargetAtTime(0,t,.12);q.og.gain.setTargetAtTime(0,t,.05);q.n.stop(t+.8);q.o.stop(t+.8)};
  // --- biniş
  const Z={on:false,kilit:1,k:0,v:0,t:0,
    camera(cam,dt,f){const cp=Math.cos(f.pitch),sn=Math.sin(f.pitch),fx=Math.cos(f.yaw),fz=Math.sin(f.yaw),hz=cl(this.v/18,0,1),t=this.t,sr=.012*hz*Math.sin(t*31)+.008*hz*Math.sin(t*47);if(f.first){cam.position.set(f.x+fx*.12,f.y+1.60+sr,f.z+fz*.12);cam.lookAt(cam.position.x+fx*cp,cam.position.y-sn,cam.position.z+fz*cp)}else{const d=3.1+.9*hz;cam.position.set(f.x-fx*cp*d,f.y+1.35+sn*d+sr,f.z-fz*cp*d);cam.lookAt(f.x+fx*3,f.y+1.25-sn*3/Math.max(cp,.3)+sr,f.z+fz*3)}cam.fov=62+16*hz;cam.updateProjectionMatrix()},
    bas(f){this.on=true;this.k=0;this.v=HZ0;this.t=0;this.son=0;f.ride=this;f.pl=f.fl=null;f.em=0;f.cep=0;f.vx=f.vz=f.vy=0;f.air=0;f.yaw=-yon;f.pitch=.16;f.cy=undefined;f.d=undefined;const p=f.p;p.hiz=0;p.bak=undefined;p.hr=0;p.tel=false;p.ev=0;p.an=A.ASILI;p.f=f.base;sesAc();h.snd.cal('sec');h.kes();this.tas(f)},
    tas(f){const[x,y]=koy(this.k,Math.sin(this.t*1.7)*.05*cl(this.v/10,0,1));f.x=x;f.z=-y;f.y=kot(this.k)-ASKI;f.a=-yon;const p=f.p;p.x=p.hx=x;p.z=p.hz=-y;p.y=f.y;p.a=p.ca=yon;p.an=A.ASILI;p.ev=cl(this.v/17,0,1);p.hide=!!f.first;p.ind=false;w.crowd.dirty=true},
    step(dt,f){this.t+=dt;const kal=(1-this.k)*L;this.v+=(-9.81*egim(this.k)-.0036*this.v*this.v)*dt;this.v=Math.max(this.v,2.2);if(kal<20)this.v=Math.min(this.v,Math.sqrt(2.6*2.6+2*7.5*kal));this.k+=this.v*dt/L;if(ses){const C=h.snd.ctx.currentTime,q=this.v/17;ses.G.gain.setTargetAtTime(.10+.75*q*q,C,.1);ses.f.frequency.setTargetAtTime(320+900*q,C,.1);ses.o.frequency.setTargetAtTime(60+16*this.v,C,.05);ses.of.frequency.setTargetAtTime(500+90*this.v,C,.05);ses.og.gain.setTargetAtTime(.035+.05*q,C,.08)}
      if(this.k>=1){this.k=1;this.in(f);return}this.tas(f)},
    in(f){this.on=false;f.ride=null;sesSus();const q=T(6,4.4);Object.assign(f,{x:q[0],z:-q[1],y:yT,vx:0,vz:0,vy:0,air:0,cy:undefined,d:undefined,yaw:-yon,a:-yon,pitch:.10});f.p.ev=0;f.put();h.snd.foot?.(1,1);this.son=7;h.kes();h.de('FMAN terası',`${Math.round(L)} metre, ${this.t.toFixed(0)} saniye`)}};
  const B=[E0[0]-dx*.55,E0[1]-dy*.55];w.spots.acts.add({x:B[0],y:B[1],h:TOWER.y,r:1.35,t:'zipline ile FMAN terasına in',ok:()=>!Z.on,fn:({foot})=>Z.bas(foot)});
  w.spots.E.tick.push(dt=>{const f=h.foot;if(Z.on&&f.ride!==Z){Z.on=false;sesSus()}if(Z.on&&dt)Z.step(Math.min(dt,.05),f);if(Z.son>0)Z.son-=dt;const v=Z.on||Z.son>0||f.on&&Math.abs(f.y-TOWER.y)<1.5&&Math.hypot(f.x-TOWER.x,f.z+TOWER.y0)<7;if(v!==g.visible){g.visible=v;if(v&&!Z.on)koy(0)}});
  return Z}
