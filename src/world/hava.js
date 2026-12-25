// Hava: yağmur damlaları, gri bulut örtüsü, ıslak yol ve gün ışığının azalıp çoğalması.
// Sayılar: r yağmurun şiddeti (0-1), islak yolun ıslaklığı (0-1; yavaş ıslanır, daha yavaş kurur), isik gün ışığı çarpanı
import * as THREE from 'three';
import {U,clamp,lerp} from '../core.js';
import {PHONE} from '../device.js';
import {HAVA} from '../car/physics.js';
export const HAVALAR=[[0,'Açık'],[1,'Yağmur'],[2,'Değişken']];
export const TUTUS=.80; // tam ıslak yolda tutuş
/** bulutun ve yağmur pusunun rengi, göğe göre */
const GRI={day:[.43,.47,.51],sunset:[.36,.31,.30],night:[.020,.024,.034]};
const KUTU=26,HIZ=13;
export class Hava{
  constructor(scene,sky){this.scene=scene;this.sky=sky;this.r=0;this.hedef=0;this.islak=0;this.isik=1;this.kip=0;this.t=0;this.gri=new THREE.Color();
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
    this.kubbe=new THREE.Mesh(new THREE.SphereGeometry(6000,24,12),new THREE.ShaderMaterial({...alfa,side:THREE.BackSide,uniforms:{tNoise:U.tNoise,uTime:U.uTime,r:{value:0},renk:{value:this.gri}},
      vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform sampler2D tNoise;uniform float uTime,r;uniform vec3 renk;void main(){vec3 e=normalize(d);vec2 q=e.xz/(max(e.y,0.)+.22);float n=texture2D(tNoise,q*.09+uTime*.0012).r*.65+texture2D(tNoise,q*.27-uTime*.002).r*.35;
        gl_FragColor=vec4(renk*mix(1.,.66+.62*n,smoothstep(0.,.25,e.y)),r*.97);}`}));
    this.kubbe.renderOrder=-10;
    for(const m of[this.damla,this.kubbe]){m.frustumCulled=false;m.visible=false;m.userData.dyn=1;m.castShadow=false;scene.add(m)}}
  /** kip: 0 açık, 1 yağmur, 2 değişken. aninda: menüde ya da yüklemede beklemeden geç */
  ayarla(kip,aninda){if(kip!==this.kip||aninda){this.kip=kip;this.hedef=kip===1?1:0;this.t=kip===2?50+Math.random()*60:0}if(aninda){this.r=this.hedef;this.islak=this.hedef}}
  /** k: {cam, vx, vz: kameranın hızı, ic: kapalı yerde mi, fizik: ıslak yol tutuşu değiştirsin mi} */
  adim(dt,{cam,vx=0,vz=0,ic=false,fizik=true}){
    if(this.kip===2&&(this.t-=dt)<0){this.hedef=this.hedef?0:.55+.45*Math.random();this.t=this.hedef?70+Math.random()*70:110+Math.random()*120}
    this.r+=clamp(this.hedef-this.r,-dt/9,dt/7);this.islak+=clamp((this.r>.05?1:0)-this.islak,-dt/45,dt*this.r/14);
    const r=this.r,v=r>.01;U.uWet.value=this.islak;HAVA.mu=fizik?lerp(1,TUTUS,this.islak):1;
    this.damla.visible=v&&!ic;this.kubbe.visible=v;
    const S=this.sky,K=S.K,m=this.isik;if(!K)return;const g=GRI[S.name]||GRI.day,s=this.scene;this.gri.setRGB(g[0]*m,g[1]*m,g[2]*m);
    S.sun.intensity=K.int*m*(1-.82*r);s.environmentIntensity=K.env*m*(1-.30*r);s.backgroundIntensity=K.bg*m;U.uSunCol.value.set(K.sun).multiplyScalar(S.sun.intensity);
    s.fog.color.setRGB(K.fog[0]*m,K.fog[1]*m,K.fog[2]*m).lerp(this.gri,r);s.fog.density=(S.haze?K.haze:K.dens)+r*.0011;U.uFogSun.value.setRGB(...K.glow).multiplyScalar(m*(1-r));
    if(v){const u=this.damla.material.uniforms,q=S.name==='night'?.16:S.name==='sunset'?.62:.85;u.c.value.copy(cam.position);u.v.value.set(vx,0,vz);u.t.value=(u.t.value+dt)%(KUTU*10);u.r.value=r;u.renk.value.setRGB(q*m,q*m*1.02,q*m*1.06);this.kubbe.material.uniforms.r.value=Math.min(1,r*1.25);this.kubbe.position.copy(cam.position)}}
}
