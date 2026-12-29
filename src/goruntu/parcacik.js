// Arabadan çıkan parçacıkların çizimi: yumuşaklar (duman, toz, su) ve sertler (ot, yaprak, kıvılcım) ayrı havuzlarda. Buharın (jetski, yıkama köpüğü, kaput dumanı) havuzu da ayrı ve hep 320: yıkama saniyede 720 köpük atar, görünüşü yeninin eskiyi silmesine bağlı.
// Neyin ne kadar çıkacağı parcacik-kural.js'te. Alfa kanalına yazılmaz: isik.js yansımayı oradan okur
import * as THREE from 'three';
import {U} from '../core.js';
import {OMUR,SERT,TUR} from './parcacik-kural.js';
/** boy: doğunca ve sönerken metre, bus: büyüme eğrisi, tut: havanın yavaşlatması, dus: düşme ivmesi (artısı yükselme), gel: belirme, git: sönme eğrisi */
const HAL={
  buhar:{boy:[.5,3.7],bus:1,tut:1.5,dus:0,gel:8,git:2},
  duman:{boy:[.5,4.5],bus:.7,tut:1.4,dus:.05,gel:12,git:1.4},
  toz:{boy:[.7,3.8],bus:.7,tut:1.7,dus:-.12,gel:10,git:1.6},
  su:{boy:[.45,2.4],bus:.8,tut:1.6,dus:-3.4,gel:14,git:1.5},
  ot:{boy:[.14,.14],bus:1,tut:1.2,dus:-9,gel:60,git:.4},
  yaprak:{boy:[.18,.18],bus:1,tut:2.4,dus:-3.2,gel:60,git:.3},
  kivilcim:{boy:[.030,.018],bus:1,tut:.8,dus:-9.8,gel:200,git:.7},
};
const KARISIM={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor};
// d: boy (m), saydamlık, tür, kendine özgü sayı. Ölü parça ekranın dışına atılır, piksel harcamaz.
// Parça kameraya dönük düz bir karedir, zemini ya da kaportayı kesince düz çizgi çıkar: s kadar kameraya çekilir, zemine (zem) inen yeri söner. e: ortanın zeminden yüksekliği, aşağı doğru düşüşü (m). Buhar eskisi gibi kalır
const YUMUSAK={vertexShader:`attribute vec4 d;attribute float zem;varying vec4 q;varying vec2 e;uniform float h;
void main(){q=d;vec4 p=modelViewMatrix*vec4(position,1.);float z=max(-p.z,.1);gl_PointSize=min(d.x*h/z,420.);e=vec2(9.,0.);
if(d.z>.5){q.y*=smoothstep(.8,2.5,z);float s=1.-min(min(d.x*.5,1.2),z*.4)/z;p.xyz*=s;
e=vec2(cameraPosition.y+(position.y-cameraPosition.y)*s-zem,viewMatrix[1][1]*s*gl_PointSize*z/(projectionMatrix[1][1]*h*.4));}
gl_Position=q.y<=0.?vec4(2.,2.,2.,1.):projectionMatrix*p;}`,
fragmentShader:`varying vec4 q;varying vec2 e;uniform vec3 c;uniform sampler2D tNoise;
float n(vec2 p){return sin(p.x*7.+q.w*9.)*sin(p.y*8.-q.w*5.);}
void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;
if(q.z<.5){float a=smoothstep(1.,.15,r+.16*n(u*2.));gl_FragColor=vec4(c*.75,a*q.y);return;}
float s=q.w*6.2832,cs=cos(s),sn=sin(s);vec2 k=mat2(cs,-sn,sn,cs)*u;
float t=texture2D(tNoise,k*.34+vec2(q.w*3.7,q.w*1.9)).r,a=smoothstep(1.,.1,r+(t-.5)*.95)*smoothstep(1.,.65,r)*smoothstep(.02,.40,e.x-u.y*e.y);
vec3 m=q.z<1.5?c*.86:q.z<2.5?c*vec3(.60,.47,.32):c*1.12;
gl_FragColor=vec4(m*(1.-.34*u.y+(t-.5)*.30),a*q.y);}`};
const KESKIN={vertexShader:`attribute vec4 d;attribute vec3 v;varying vec4 q;varying vec3 y;uniform float h;
void main(){q=d;vec4 p=modelViewMatrix*vec4(position,1.);float b=d.x*h/max(-p.z,.2);y=vec3(1.,0.,1.);
if(d.z>5.5){vec4 e=modelViewMatrix*vec4(position-v*.034,1.);vec2 w=(p.xy/max(-p.z,.2)-e.xy/max(-e.z,.2))*h;float l=length(w),k=max(b,1.3);b=clamp(l,k,90.);y=vec3(l>.01?w/l:vec2(1.,0.),k/b);}
else b=max(b,2.);
gl_Position=q.y<=0.?vec4(2.,2.,2.,1.):projectionMatrix*p;gl_PointSize=min(b,90.);}`,
fragmentShader:`varying vec4 q;varying vec3 y;uniform vec3 c;uniform float uTime;
void main(){vec2 u=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*2.;
if(q.z>5.5){float x=dot(u,y.xy),z=abs(dot(u,vec2(-y.y,y.x)))/y.z;float a=smoothstep(1.,.2,z)*smoothstep(-1.,.6,x)*smoothstep(1.,.8,x);gl_FragColor=vec4(mix(vec3(3.2,1.05,.22),vec3(4.2,2.7,1.2),q.y),a*min(1.,q.y*1.6));return;}
float s=q.w*40.+uTime*(5.+q.w*9.)*(q.w>.5?1.:-1.),cs=cos(s),sn=sin(s);vec2 k=mat2(cs,-sn,sn,cs)*u;float f=.35+.65*abs(sin(s*.7+q.w*9.));
float a=q.z<4.5?step(abs(k.x),.20*(1.-abs(k.y))+.05)*step(abs(k.y),.95):smoothstep(1.,.86,length(k/vec2(.62*f,.95)));
vec3 m=q.z<4.5?mix(vec3(.17,.27,.07),vec3(.30,.31,.12),fract(q.w*7.)):mix(vec3(.13,.23,.05),vec3(.36,.25,.08),step(.7,fract(q.w*7.))*.8);
gl_FragColor=vec4(m*c*1.6*(.75+.45*f),a*min(1.,q.y));}`};
const dizi=(g,ad,a,n)=>g.setAttribute(ad,new THREE.BufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage));
class Havuz{
  constructor(scene,kaynak,u,sira,n){this.m=new THREE.ShaderMaterial({...KARISIM,...kaynak,uniforms:u});const me=this.me=new THREE.Points(new THREE.BufferGeometry(),this.m);me.frustumCulled=false;me.renderOrder=sira;me.userData.dyn=1;this.boy(n);scene.add(me)}
  boy(n){if(n===this.n)return;this.n=n;this.i=0;this.canli=0;this.P=new Float32Array(n*3);this.V=new Float32Array(n*3);this.D=new Float32Array(n*4);this.Z=new Float32Array(n);this.v=Array.from({length:n},()=>({can:0}));
    const g=new THREE.BufferGeometry();dizi(g,'position',this.P,3);dizi(g,'v',this.V,3);dizi(g,'d',this.D,4);dizi(g,'zem',this.Z,1);this.me.geometry.dispose();this.me.geometry=g}
  at(tur,x,y,z,vx,vy,vz,yog,zem){const i=this.i++%this.n,o=this.v[i];if(o.can<=0)this.canli++;o.can=1;o.om=OMUR[tur];o.h=HAL[tur];o.y=yog;this.P.set([x,y,z],i*3);this.Z[i]=zem;this.V.set([vx,vy,vz],i*3);this.D.set([o.h.boy[0],0,TUR[tur],Math.random()],i*4)}
  sil(){this.canli=0;for(const o of this.v)o.can=0;this.D.fill(0);this.yaz();this.me.visible=false}
  yaz(){const a=this.me.geometry.attributes;a.position.needsUpdate=a.v.needsUpdate=a.d.needsUpdate=a.zem.needsUpdate=true}
  adim(dt){this.me.visible=this.canli>0;if(!this.canli)return;const{P,V,D}=this;
    for(let i=0;i<this.n;i++){const o=this.v[i];if(o.can<=0)continue;const h=o.h,j=i*3,k=Math.max(0,1-dt*h.tut);o.can-=dt/o.om;if(o.can<=0){D[i*4+1]=0;this.canli--;continue}
      V[j]*=k;V[j+2]*=k;V[j+1]+=h.dus*dt;P[j]+=V[j]*dt;P[j+1]+=V[j+1]*dt;P[j+2]+=V[j+2]*dt;const t=1-o.can;D[i*4]=h.boy[0]+(h.boy[1]-h.boy[0])*t**h.bus;D[i*4+1]=o.y*Math.min(1,t*h.gel)*o.can**h.git}
    this.yaz()}
}
export class Parcacik{
  constructor(scene,b={yumusak:320,sert:80}){this.c={value:new THREE.Color(1,1,1)};this.h={value:720};const o={c:this.c,h:this.h};
    this.yumusak=new Havuz(scene,YUMUSAK,{...o,tNoise:U.tNoise},5,b.yumusak);this.buhar=new Havuz(scene,YUMUSAK,{...o,tNoise:U.tNoise},5,320);this.sert=new Havuz(scene,KESKIN,{...o,uTime:U.uTime},6,b.sert)}
  /** kalite değişince havuzlar yeniden boyutlanır, yaşayan parçalar söner */
  kur(b){this.yumusak.boy(b.yumusak);this.sert.boy(b.sert)}
  /** göğün duman rengi (gok.js) */
  renk(r,g,b){this.c.value.setRGB(r,g,b)}
  /** hız m/sn, yoğunluk 0-1, zem: altındaki zeminin yüksekliği */
  at(tur,x,y,z,vx,vy,vz,yogunluk,zem=y-.15){(SERT.has(tur)?this.sert:tur==='buhar'?this.buhar:this.yumusak).at(tur,x,y,z,vx,vy,vz,yogunluk,zem)}
  /** jetskinin serpintisi, yıkamanın köpüğü, göçmüş kaputun dumanı */
  emit(x,y,z,vx,vz,dens){this.at('buhar',x,y+.12,z,vx*.25+(Math.random()-.5)*1.4,.5+Math.random()*.7,vz*.25+(Math.random()-.5)*1.4,dens)}
  update(dt,h){this.h.value=h;this.yumusak.adim(dt);this.buhar.adim(dt);this.sert.adim(dt)}
  /** ışınlanınca ve yeni yarışta eski yerin dumanı kalmasın */
  sil(){this.yumusak.sil();this.buhar.sil();this.sert.sil()}
  sayi(){return{yumusak:this.yumusak.canli+this.buhar.canli,sert:this.sert.canli}}
}
