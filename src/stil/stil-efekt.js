// Stil puanının görünüşü: arabanın çevresinde yere yazılan ışık halkası, ışık taneleri, yol işaretleri ve ekrandaki yazı.
// Halkanın renkleri zincirin neyle kurulduğunu, boyu ne kadar süre kaldığını, parlaklığı çarpanı söyler.
import * as THREE from 'three';
import '../css/stil.css';
import {clamp,lerp} from '../core.js';
import {TUR,KURAL} from './stil.js';
import {BOLGE,KAMERA} from './stil-yer.js';
const RENK=Object.values(TUR).map(t=>new THREE.Color(...t.renk)),ANAHTAR=Object.keys(TUR),KARISIM={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
const css=tur=>TUR[tur].css;
/** arabanın çevresindeki halka. Kare köşeli elips: gövdeyi izler */
class Halka{
  constructor(scene){const N=144,P=[],I=[];for(let i=0;i<=N;i++)P.push(i/N,0,0,i/N,1,0);for(let i=0;i<N;i++){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
    const u=this.u={t:{value:0},gor:{value:0},dol:{value:1},pay:{value:new THREE.Vector4(1,0,0,0)},guc:{value:1},vur:{value:0},ac:{value:0},kir:{value:0},gece:{value:0},R:{value:RENK.map(c=>new THREE.Vector3(c.r,c.g,c.b))}};
    const m=this.m=new THREE.ShaderMaterial({...KARISIM,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:u,
      vertexShader:`uniform float t,ac,kir,vur,guc;varying vec2 q;varying float par;
void main(){q=position.xy;float a=q.x*6.28318+3.14159,c=cos(a),s=sin(a),k=pow(pow(abs(c),2.7)+pow(abs(s),2.7),-1./2.7);
float en=.20+.045*guc+.16*vur;float r=1.+ac*.9;vec2 p=vec2(c*2.62,s*1.36)*k*r+vec2(c,s)*(q.y-.5)*en;
par=floor(q.x*18.);float h=fract(sin(par*127.1)*43758.5);p+=vec2(c,s)*kir*(1.2+h*2.6)+vec2(-s,c)*kir*(h-.5)*1.6;
vec4 w=modelViewMatrix*vec4(p.x,.09+ac*.35+kir*(1.-kir)*1.6*h,p.y,1.);gl_Position=projectionMatrix*w;}`,
      fragmentShader:`uniform float t,gor,dol,guc,vur,ac,kir,gece;uniform vec4 pay;uniform vec3 R[4];varying vec2 q;varying float par;
void main(){float x=abs(q.x-.5)*2.;/* 0 ön, 1 arka: iki yandan arkaya doğru kısalır */ float e=abs(q.y-.5)*2.;
float g=fract(q.x*1.+t*.10);vec3 c=R[3];float a=0.;for(int i=0;i<4;i++){float b=a+pay[i];if(pay[i]>.001){float w=.035;c=mix(c,R[i],smoothstep(a-w,a+w,g));}a=b;}
float w2=smoothstep(.965,1.,g);int ilk=pay.x>.001?0:pay.y>.001?1:pay.z>.001?2:3;c=mix(c,R[ilk],w2);
float d=smoothstep(dol+.015,dol-.015,x),akim=.72+.28*sin(q.x*75.4-t*(5.+guc*2.4))*sin(q.x*31.4+t*3.1);
float cek=smoothstep(1.,.25,e),hat=smoothstep(.45,.12,e);if(kir>0.){float f=fract(q.x*18.);cek*=step(.08,f)*step(f,.92);c=mix(c,vec3(.55,.10,.08),smoothstep(0.,.4,kir));}
float s=(cek*.55+hat*.75)*akim*(1.+vur*1.4)*mix(.10,1.,d)*(1.-ac)*(1.-kir*kir)*gor;
gl_FragColor=vec4(mix(c,vec3(1.),hat*(.02+.25*vur))*s*mix(1.25,1.05,gece)*(1.+.10*guc),clamp(s*mix(1.15,.55,gece),0.,1.));}`});
    const me=this.me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=3;me.visible=false;me.userData.dyn=1;scene.add(me)}
}
/** ışık taneleri: arkadan çıkar, bankada halkadan yükselir */
export class Tane{
  constructor(scene,n=260){this.n=n;this.i=0;this.P=new Float32Array(n*3);this.C=new Float32Array(n*4);this.v=Array.from({length:n},()=>({o:0}));const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('d',new THREE.BufferAttribute(this.C,4).setUsage(THREE.DynamicDrawUsage));
    this.m=new THREE.ShaderMaterial({...KARISIM,uniforms:{h:{value:720},gece:{value:0}},vertexShader:'attribute vec4 d;varying vec4 q;uniform float h;void main(){q=d;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=d.a<=0.?0.:clamp((.035+.075*d.a)*h/max(-p.z,.2),1.5,40.);}',fragmentShader:'varying vec4 q;uniform float gece;void main(){float r=length(gl_PointCoord-.5)*2.,k=smoothstep(1.,.0,r),c=smoothstep(.45,.0,r);float a=k*k*min(1.,q.a*1.6);gl_FragColor=vec4(mix(q.rgb,vec3(1.),c*.28)*a*mix(1.7,1.7,gece),a*mix(1.,.35,gece));}'});
    const me=this.me=new THREE.Points(g,this.m);me.frustumCulled=false;me.renderOrder=6;me.userData.dyn=1;me.visible=false;scene.add(me);this.can=0}
  at(x,y,z,vx,vy,vz,c,o=1,yer=-1.6){const i=this.i++%this.n,q=this.v[i];Object.assign(q,{o,s:.7+Math.random()*.7,vx,vy,vz,yer});this.P[i*3]=x;this.P[i*3+1]=y;this.P[i*3+2]=z;this.C.set([c.r,c.g,c.b,o],i*4);this.can=2}
  adim(dt,h,gece){if(this.can<=0){this.me.visible=false;return}this.can-=dt;this.me.visible=true;this.m.uniforms.h.value=h;this.m.uniforms.gece.value=gece;const k=Math.exp(-dt*1.7);for(let i=0;i<this.n;i++){const q=this.v[i];if(q.o<=0){this.C[i*4+3]=0;continue}q.o-=dt*q.s;q.vx*=k;q.vz*=k;q.vy+=q.yer*dt;this.P[i*3]+=q.vx*dt;this.P[i*3+1]+=q.vy*dt;this.P[i*3+2]+=q.vz*dt;this.C[i*4+3]=Math.max(0,q.o)}this.g.attributes.position.needsUpdate=this.g.attributes.d.needsUpdate=true}
}
/** yoldaki işaretler: drift bölgesinin iki kapısında oklar, hız kamerasında çizgi ve direk */
class Isaret{
  constructor(scene,yuzey,col){const yikim=scene.userData.yikim,E=this.E=[],g=this.gr=new THREE.Group();g.visible=false;scene.add(g);const V=[],C=[],I=[],Y=(x,y)=>yuzey(x,-y),A=TUR.drift.renk,H=TUR.hiz.renk;
    // yere oturan dörtgen: yol boyunca u, yana v
    const dort=(x,y,a,q,c)=>{const k=V.length/3,cs=Math.cos(a),sn=Math.sin(a);for(const[u,v]of q){const X=x+u*cs-v*sn,Z=y+u*sn+v*cs;V.push(X,Y(X,Z)+.03,-Z);C.push(...c)}I.push(k,k+1,k+2,k,k+2,k+3)};
    const kapi=(x,y,a,w)=>{for(let n=0;n<3;n++)for(const s of[1,-1])for(let j=0;j<3;j++){const v0=s*w*j/3,v1=s*w*(j+1)/3,f=v=>n*2.1+1.9-Math.abs(v)/w*1.9;dort(x,y,a,[[f(v0),v0],[f(v1),v1],[f(v1)+.62,v1],[f(v0)+.62,v0]],A.map(k=>k*(1-n*.22)))}};
    for(const b of BOLGE)if(b.p){const P=b.p,n=P.length-1,y=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);kapi(...P[0],y(P[0],P[1]),2.7);kapi(...P[n],y(P[n],P[n-1]),2.7)}else for(let i=0;i<48;i++){if(i%4>1)continue;const a=i/48*6.2832,r=b.R-1.5;dort(b.c[0]+Math.cos(a)*r,b.c[1]+Math.sin(a)*r,a+1.5708,[[-2,-.2],[2,-.2],[2,.2],[-2,.2]],A)}
    for(const k of KAMERA)for(const u of[-1.1,0,1.1])for(let j=-3;j<3;j++)dort(k.x,k.y,k.a,[[u-.2,j*k.w/3],[u-.2,(j+.82)*k.w/3],[u+.2,(j+.82)*k.w/3],[u+.2,j*k.w/3]],H);
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));q.setIndex(I);
    this.m=new THREE.ShaderMaterial({...KARISIM,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{gece:{value:0}},vertexShader:'attribute vec3 color;varying vec3 c;varying float u;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);u=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 c;varying float u;uniform float gece;void main(){float a=(1.-smoothstep(120.,190.,u))*mix(.78,.6,gece);gl_FragColor=vec4(c*a*mix(.95,.75,gece),a);}'});
    const y=new THREE.Mesh(q,this.m);y.renderOrder=1;y.userData.dyn=1;g.add(y);
    // direk ve kutu: hepsi iki örnekli örgü
    const D=new THREE.MeshStandardMaterial({color:0x3a3f44,roughness:.55,metalness:.5}),K=new THREE.MeshStandardMaterial({color:0xe4e6e3,roughness:.45}),n=KAMERA.length,d=new THREE.InstancedMesh(new THREE.CylinderGeometry(.055,.07,3.1,8).translate(0,1.55,0),D,n),t=new THREE.InstancedMesh(new THREE.BoxGeometry(.42,.40,.34).translate(0,3.1,0),K,n),o=new THREE.Object3D();
    this.goz=KAMERA.map((k,i)=>{const s=k.w+1.5,x=k.x+Math.sin(k.a)*s,y=k.y-Math.cos(k.a)*s,h=Y(x,y);o.position.set(x,h,-y);o.rotation.set(0,k.a,0);o.updateMatrix();d.setMatrixAt(i,o.matrix);t.setMatrixAt(i,o.matrix);E.push({tur:'kamera',x,y:h,z:-y,a:k.a,P:[[d,i],[t,i]]});return new THREE.Vector3(x,h+3.1,-y)});
    const L=[];for(const b of BOLGE)if(b.p){const P=b.p,m=P.length-1;for(const[p,q]of[[P[0],P[1]],[P[m],P[m-1]]]){const a=Math.atan2(q[1]-p[1],q[0]-p[0]);for(const s of[-1,1])L.push([p[0]-Math.sin(a)*s*3.5,p[1]+Math.cos(a)*s*3.5,a])}}
    const lv=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.035,1.5,6).translate(0,.75,0),D,L.length),ok=new THREE.Shape([[-.42,-.36],[0,-.06],[.42,-.36],[.42,-.02],[0,.32],[-.42,-.02]].map(q=>new THREE.Vector2(...q))),lo=new THREE.InstancedMesh(new THREE.ExtrudeGeometry(ok,{depth:.04,bevelEnabled:false}).translate(0,1.62,-.02),new THREE.MeshStandardMaterial({color:0xff8a12,emissive:0xff6a00,emissiveIntensity:.35,roughness:.5}),L.length);
    L.forEach(([x,y,a],i)=>{o.position.set(x,Y(x,y),-y);o.rotation.set(0,a-Math.PI/2,0);o.updateMatrix();lv.setMatrixAt(i,o.matrix);lo.setMatrixAt(i,o.matrix);E.push({tur:'levha',x,y:o.position.y,z:-y,a:a-Math.PI/2,P:[[lv,i],[lo,i]]})});
    for(const e of[d,t,lv,lo]){e.castShadow=true;e.computeBoundingSphere();g.add(e)}for(const o of E)yikim.ekle({...o,c:o.c=col.circle(o.x,o.z,.08,undefined,{y0:1e6,y1:1e7})})}
  /** görünmezken çarpmasın */
  goster(v){if(this.gr.visible===v)return;this.gr.visible=v;for(const{c}of this.E){c.y0=v?-1e6:1e6;c.y1=1e7}}
}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},sayi=v=>Math.round(v).toLocaleString('tr');
/** basamakları kayan sayı. Şeritleri kod döndürür: CSS geçişi her basamağa ayrı katman açtırıp kareyi 2 ms'ye kadar uzatıyordu */
class Sayac{constructor(e){this.e=e;this.H=[];this.son=''}
  yaz(v){const s=sayi(v);if(s===this.son)return;if(s.length!==this.H.length){this.e.replaceChildren();this.H=[...s].map(k=>{const r=/\d/.test(k),h=el('span',r?'hn':'nk',r?undefined:k),q={y:+k||0,h:+k||0};if(r){const i=q.i=el('i');for(let n=0;n<10;n++)i.append(el('em','',String(n)));i.style.transform=`translateY(${-q.y*10}%)`;h.append(i)}this.e.append(h);return q})}else[...s].forEach((k,i)=>{this.H[i].h=+k||0});this.son=s}
  adim(dt){const f=Math.min(1,dt*18);for(const q of this.H){if(!q.i||q.y===q.h)continue;q.y=Math.abs(q.h-q.y)<.02?q.h:q.y+(q.h-q.y)*f;q.i.style.transform=`translateY(${(-q.y*10).toFixed(2)}%)`}}}
const pv=new THREE.Vector3(),sg=new THREE.Vector3();
export class StilEfekt{
  constructor(scene,ui,yuzey,telefon,col){this.h=new Halka(scene);this.t=new Tane(scene,telefon?120:260);this.i=new Isaret(scene,yuzey,col);this.az=matchMedia('(prefers-reduced-motion:reduce)').matches;this.z=0;this.gor=0;this.kr=0;this.bk=0;this.X=this.Y=null;
    const e=this.e=el('div');e.id='stil';e.setAttribute('aria-hidden','true');e.append(this.ha=el('div','ha'),this.go=el('div','go2'));this.go.append(this.ca=el('b','ca'),this.pu=el('div','pu'),this.se=el('div','se'));this.se.append(...ANAHTAR.map(k=>{const s=el('i');s.style.background=css(k);return s}));this.sy=new Sayac(this.pu);
    const b=this.b=el('div');b.id='stilB';b.hidden=true;b.append(this.bA=el('b'),this.bO=el('div','ok'),this.bS=el('span'));this.bO.append(...[0,1,2].map(()=>{const s=el('s');s.append(el('i'));return s}));this.fl=el('div');this.fl.id='stilF';ui.q('#hud').append(e,b);ui.r.append(this.fl)}
  sifir(){this.gor=this.kr=this.bk=0;this.h.me.visible=false;this.e.className='';this.ha.replaceChildren();this.b.hidden=true;this.bt=0;this.X=null;for(const q of this.t.v)q.o=0;this.t.can=0;this.t.me.visible=false}
  /** hamlenin adı arabanın yanında doğar ve sayının altına iner */
  hamle(v){const d=el('div','hm');d.style.setProperty('--r',css(v.tur));d.append(el('b','',v.ad),el('span','',v.cm?v.cm+' cm':v.aci?v.aci+'°':v.kmh?v.kmh+' km/s':v.sn?v.sn.toFixed(1).replace('.',',')+' sn':''));this.ha.append(d);while(this.ha.children.length>3)this.ha.firstChild.remove();setTimeout(()=>d.remove(),1700);this.vur=1;this.renk=v.tur;
    if(v.tur==='kil'&&!this.az&&this.p){const p=this.p,c=Math.cos(p.psi),s=Math.sin(p.psi),R=RENK[1];for(let i=0;i<26;i++){const u=Math.random()*4-2;this.t.at(p.x+c*u-s*v.yan*1.15,p.y+.3+Math.random()*.8,p.z+s*u+c*v.yan*1.15,p.wvx*.45-s*v.yan*Math.random()*2,Math.random()*1.4,p.wvz*.45+c*v.yan*Math.random()*2,R,.9)}}}
  kat(){this.ca.classList.remove('kt');void this.ca.offsetWidth;this.ca.classList.add('kt');this.vur=1.4}
  banka(v,rekor){this.bk=.001;this.son(v.derece||'',v.puan,'bn',rekor?'yeni rekorun':'');const p=this.p;if(!p||this.az)return;const n=clamp(24+v.puan/90,24,110)|0,c=Math.cos(p.psi),s=Math.sin(p.psi);let k=0;const S=v.pay.map(q=>k+=q);for(let i=0;i<n;i++){const a=i/n*6.283,u=Math.cos(a)*2.6,w=Math.sin(a)*1.4,r=S.findIndex(q=>q>=i/n-1e-6);this.t.at(p.x+c*u-s*w,p.y+.2,p.z+s*u+c*w,p.wvx*.82+(c*u-s*w)*.5,1.6+Math.random()*3.4,p.wvz*.82+(s*u+c*w)*.5,RENK[Math.max(0,r)],1,-2.6)}}
  koptu(v){this.kr=.001;this.son('',v.puan,'kp','')}
  /** zincirin kapanışı: bankada söz ve puan, kopunca basamaklar dağılır */
  son(soz,puan,c,alt){const d=el('div','sn '+c);if(soz)d.append(el('b','',soz));const s=el('div','sp2');for(const k of sayi(puan)){const x=el('span','',k);x.style.setProperty('--a',(Math.random()*90-45).toFixed(0)+'deg');x.style.setProperty('--x',(Math.random()*60-30).toFixed(0)+'px');x.style.setProperty('--g',(Math.random()*.12).toFixed(2)+'s');s.append(x)}d.append(s);if(alt)d.append(el('em','',alt));this.e.querySelectorAll('.sn').forEach(q=>q.remove());this.e.append(d);setTimeout(()=>d.remove(),c==='kp'?900:1900)}
  /** drift bölgesi ve hız kamerası şeridi; k: üç okun doluluğu 0-1 */
  bant(ad,k,alt,sure=0,bitti=false){const b=this.b;b.hidden=false;b.classList.toggle('bt',bitti);if(this.bA.textContent!==ad)this.bA.textContent=ad;if(this.bS.textContent!==alt)this.bS.textContent=alt;k.forEach((v,i)=>{const s=this.bO.children[i];s.firstChild.style.transform=`scaleX(${clamp(v,0,1).toFixed(3)})`;s.classList.toggle('on',v>=1)});this.bt=sure}
  bantKapat(){this.b.hidden=true;this.bt=0}
  flas(){if(this.az)return;this.fl.className='';void this.fl.offsetWidth;this.fl.className='on'}
  /** st: Stil, e: oyuncunun aracı {p, v}, kip: halka görünsün mü; gez: yol işaretleri */
  adim(dt,{st,e,cam,gece,yuk,ic,gez}){this.z+=dt;this.i.goster(gez);this.i.m.uniforms.gece.value=gece;if(this.bt>0&&(this.bt-=dt)<=0)this.b.hidden=true;const u=this.h.u,p=this.p=e.p,var_=st.puan>=60;
    this.gor+=((var_?1:0)-this.gor)*Math.min(1,dt*(var_?9:14));this.vur=Math.max(0,(this.vur||0)-dt*3.2);if(this.bk)this.bk=this.bk>=1?0:Math.min(1,this.bk+dt*2.4);if(this.kr)this.kr=this.kr>=1?0:Math.min(1,this.kr+dt*1.5);
    const g=this.h.me,son=this.bk||this.kr;g.visible=!ic&&(this.gor>.02||!!son);if(g.visible){const o=e.v.group;g.position.copy(o.position);g.quaternion.copy(o.quaternion);u.t.value=this.z;u.gor.value=son?1:this.gor;if(var_){const P=st.paylar();u.pay.value.set(...P);u.guc.value=st.carpan;u.dol.value=lerp(u.dol.value,st.akt>0?1:clamp(st.kalan/KURAL.bekle,0,1),Math.min(1,dt*14))}u.vur.value=this.vur;u.ac.value=var_?0:this.bk;u.kir.value=var_?0:this.kr;u.gece.value=gece}
    // kayan arka tekerlerden ışık taneleri
    if(var_&&st.akt>0&&st.d&&!this.az&&!ic){const c=RENK[0];for(const i of[2,3])if(Math.random()<dt*(34+st.carpan*9)){const q=p.q[i];this.t.at(q.x+(Math.random()-.5)*.3,q.y+.12,q.z+(Math.random()-.5)*.3,p.wvx*.35+(Math.random()-.5)*2.4,.8+Math.random()*2.2,p.wvz*.35+(Math.random()-.5)*2.4,Math.random()<.2?RENK[ANAHTAR.indexOf(st.son)]||c:c,.8,-4.2)}}
    this.t.adim(dt,yuk,gece);
    // yazı arabanın solunda durur (sağ altta araç ekranı var), onunla birlikte yumuşakça gezer
    let X=.36,Y=.52;if(!ic){sg.setFromMatrixColumn(cam.matrixWorld,0);pv.set(p.x,p.y+1.15,p.z).addScaledVector(sg,-2.1).project(cam);if(pv.z<1){X=clamp(pv.x*.5+.5,.20,.60);Y=clamp(.5-pv.y*.5,.24,.54)}}const f=this.X===null?1:Math.min(1,dt*9);this.X=lerp(this.X??X,X,f);this.Y=lerp(this.Y??Y,Y,f);const W=innerWidth,H=innerHeight;this.e.style.transform=`translate(${(this.X*W).toFixed(1)}px,${(this.Y*H).toFixed(1)}px)`;
    this.e.classList.toggle('on',var_);if(var_){if((this.yz=(this.yz||0)-dt)<=0){this.yz=.09;this.sy.yaz(st.puan)}this.sy.adim(this.az?1:dt);const c='×'+(Math.round(st.carpan*4)/4).toLocaleString('tr');if(this.ca.textContent!==c)this.ca.textContent=c;this.ca.style.color=css(st.son||'drift');st.paylar().forEach((v,i)=>this.se.children[i].style.flexGrow=v.toFixed(3));this.se.style.transform=`scaleX(${u.dol.value.toFixed(3)})`}}
}
