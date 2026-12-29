// Hava: yağmur damlaları, gri bulut örtüsü, ıslak yol.
// Sayılar: r yağmurun şiddeti (0-1), islak yolun ıslaklığı (0-1; yavaş ıslanır, daha yavaş kurur)
import * as THREE from 'three';
import {U,clamp,lerp,smooth} from '../core.js';
import {PHONE} from '../device.js';
import {HAVA} from '../car/physics.js';
import {nadir} from '../saat.js';
export const HAVALAR=[[0,'Açık'],[1,'Yağmur'],[2,'Ara sıra']];
export const TUTUS=.80; // tam ıslak yolda tutuş
const KUTU=26,HIZ=13,BEYAZ=new THREE.Color(1,1,1);
export class Hava{
  constructor(scene,sky){this.scene=scene;this.sky=sky;this.r=0;this.hedef=0;this.islak=0;this.kip=0;this.gri=new THREE.Color();
    const n=this.n=PHONE?420:1500,P=new Float32Array(n*12),K=new Float32Array(n*8),I=new Uint16Array(n*6);
    for(let i=0;i<n;i++){const x=Math.random()*KUTU,y=Math.random()*KUTU,z=Math.random()*KUTU;for(let j=0;j<4;j++){P.set([x,y,z],(i*4+j)*3);K[(i*4+j)*2]=j%2?1:-1;K[(i*4+j)*2+1]=j>1?1:0}const a=i*4;I.set([a,a+1,a+2,a+1,a+3,a+2],i*6)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('k',new THREE.BufferAttribute(K,2));g.setIndex(new THREE.BufferAttribute(I,1));
    const alfa={blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,transparent:true,depthWrite:false};
    // damla dünyada sabit bir kutuyu doldurur, kutu kamerayla sarılarak tekrar eder; boyu kameraya göre hızı kadardır
    this.damla=new THREE.Mesh(g,new THREE.ShaderMaterial({...alfa,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Vector3()},v:{value:new THREE.Vector3()},t:{value:0},r:{value:0},renk:{value:new THREE.Color()}},
      vertexShader:`attribute vec2 k;uniform vec3 c,v;uniform float t;varying float a;void main(){vec3 d=vec3(1.6,-${HIZ}.,.7);vec3 p=mod(position+d*t-c,${KUTU}.)-${KUTU/2}.;float u=length(p);vec3 h=(d-v)*.028;float l=length(h);if(l>1.1)h*=1.1/l;p+=h*k.y;
        vec3 s=normalize(cross(h,p)+vec3(1e-5));p+=s*k.x*(.0035+u*.0009);a=smoothstep(1.2,3.5,u)*smoothstep(${KUTU/2}.,${KUTU/2-4}.,u)*(1.-k.y*.55);gl_Position=projectionMatrix*viewMatrix*vec4(p+c,1.);}`,
      fragmentShader:'uniform vec3 renk;uniform float r;varying float a;void main(){gl_FragColor=vec4(renk,a*r*.42);}'}));
    this.damla.renderOrder=6;
    // mavi gök yağmurda görünmesin: en uzakta, bütün saydamlardan önce çizilen bulut kubbesi
    this.kubbe=new THREE.Mesh(new THREE.SphereGeometry(6000,24,12),new THREE.ShaderMaterial({...alfa,side:THREE.BackSide,uniforms:{tNoise:U.tNoise,uTime:U.uTime,uSunDir:U.uSunDir,uSunCol:U.uSunCol,r:{value:0},renk:{value:this.gri}},
      vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform sampler2D tNoise;uniform float uTime,r;uniform vec3 renk,uSunDir,uSunCol;
        float yog(vec2 q){float t=uTime*.0016;vec2 b=(texture2D(tNoise,q*.05+t).rg-.5)*.35;return texture2D(tNoise,q*.055+b*.3+t).r*.62+texture2D(tNoise,q*.17+b+t*1.7).r*.26+texture2D(tNoise,q*.55-b+t*2.6).r*.12;}
        // bulutlar şiddet arttıkça ufuktan başlayıp göğü kaplar; güneşe dönük yanı açık, altı ve kalın yeri koyudur
        void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec2 q=e.xz/(y+.16),g=uSunDir.xz/(abs(uSunDir.y)+.4);float n=yog(q),k=smoothstep(0.,1.,r*1.5-.35*smoothstep(0.,.8,y)),a=smoothstep(.72-.75*k,.98-.75*k,n+.18*(1.-y));
          float g1=yog(q+g*.35),g2=yog(q+g*.9),ay=clamp(.5+(n-g1)*2.6+(n-g2)*1.3,0.,1.),kal=smoothstep(.35,.75,n);vec3 c=renk*mix(1.,mix(1.22,.62,kal)*mix(.72,1.30,ay),smoothstep(.01,.22,y));
          c+=uSunCol*.05*pow(max(dot(e,uSunDir),0.),10.)*(1.-kal);gl_FragColor=vec4(c,max(a*min(1.,r*4.),r*r*.97));}`}));
    this.kubbe.renderOrder=-10;
    for(const m of[this.damla,this.kubbe]){m.frustumCulled=false;m.visible=false;m.userData.dyn=1;m.castShadow=false;scene.add(m)}}
  /** kip: 0 açık, 1 yağmur, 2 ara sıra (yalnız gezintide yağar). aninda: menüde ya da yüklemede beklemeden geç */
  ayarla(kip,aninda){this.kip=kip;this.hedef=kip===1?1:0;if(aninda){this.r=this.hedef;this.islak=this.hedef}}
  /** k: {cam, vx, vz: kameranın hızı, ic: kapalı yerde mi, fizik: ıslak yol tutuşu değiştirsin mi, gez: gezinti mi} */
  adim(dt,{cam,vx=0,vz=0,ic=false,fizik=true,gez=false}){
    if(this.kip===2)this.hedef=gez?nadir(Date.now()/1000):0;
    this.r+=clamp(this.hedef-this.r,-dt/9,dt/7);this.islak+=clamp((this.r>.05?1:0)-this.islak,-dt/45,dt*this.r/14);
    const r=this.r,v=r>.01;U.uWet.value=this.islak;U.uYag.value=r;HAVA.mu=fizik?lerp(1,TUTUS,this.islak):1;
    this.damla.visible=v&&!ic;this.kubbe.visible=v;
    const S=this.sky,K=S.K;if(!K)return;const s=this.scene;this.gri.setRGB(...K.gri);U.uGri.value.copy(this.gri);{const t=U.uTime.value;U.uBulut.value.set(.55*(1-K.lit)*(1-smooth(0,.5,r)),t*.0021%1,t*.0011%1)}
    S.sun.intensity=K.int*(1-.82*r);s.environmentIntensity=K.env*(1-.30*r);U.uSunCol.value.setRGB(...K.sun).multiplyScalar(S.sun.intensity);
    U.uOrt.value.setRGB(...K.ort).lerp(BEYAZ,r*.6);s.fog.color.setRGB(...K.fog).lerp(this.gri,r);s.fog.density=(S.haze?K.haze:K.dens)+r*.0011;U.uFogSun.value.setRGB(...K.glow).multiplyScalar(1-r);
    if(v){const u=this.damla.material.uniforms,q=K.damla;u.c.value.copy(cam.position);u.v.value.set(vx,0,vz);u.t.value=(u.t.value+dt)%(KUTU*10);u.r.value=r;u.renk.value.setRGB(q,q*1.02,q*1.06);this.kubbe.material.uniforms.r.value=Math.min(1,r*1.25);this.kubbe.position.copy(cam.position)}}
}
