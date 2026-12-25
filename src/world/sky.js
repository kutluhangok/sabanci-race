// Gökyüzü, güneş, ortam ışığı ve uzak gölge haritası
import * as THREE from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {SunLight} from 'three/addons/lights/SunLight.js';
import {U,rng} from '../core.js';
import {PHONE,FILES} from '../device.js';

export const SKIES={
  day:{file:'sky/day.hdr',u:.59497,el:47.9,sun:0xfff1dc,int:3.6,env:.95,bg:.95,ground:[.21,.23,.15],fog:[.60,.72,.88],dens:.00042,haze:.00073,glow:[.22,.18,.1],exp:1.12,lit:0},
  sunset:{file:'sky/sunset.hdr',u:.59985,el:9.5,sun:0xffa65c,int:3.9,env:.95,bg:.85,ground:[.20,.165,.12],fog:[.80,.62,.52],dens:.00062,haze:.0009,glow:[1.5,.62,.18],exp:.95,lit:1},
  night:{gen:1,u:.62,el:38,sun:0xa9c2ff,int:.62,env:1,bg:1,ground:[.030,.034,.042],fog:[.030,.042,.075],dens:.00055,haze:.0008,glow:[.02,.03,.05],exp:1.5,lit:1},
};
/** gece göğü: yıldızlar, ay ve ufuktaki şehir ışıkları burada hesaplanır */
function nightSky(K){const w=2048,h=1024,H=THREE.DataUtils.toHalfFloat,d=new Uint16Array(w*h*4),r=rng(1923),f=new Float32Array(w*h*3);
  for(let y=0;y<h;y++){const e=(.5-(y+.5)/h)*Math.PI,up=Math.max(0,Math.sin(e)),hz=Math.exp(-Math.abs(e)*7.5);for(let x=0;x<w;x++){const a=x/w*6.2832,o=(y*w+x)*3,c=.55+.45*Math.sin(a*1+.6)+.25*Math.sin(a*3+2),n=.5+.5*Math.sin(a*5+e*9+Math.sin(a*3+e*14)*1.7),mw=Math.exp(-((e-.75-.35*Math.sin(a+1.1))**2)*22)*(.6+.4*n);
      f[o]=.010+.012*(1-up)+hz*.115*c+mw*.010;f[o+1]=.016+.018*(1-up)+hz*.070*c+mw*.011;f[o+2]=.036+.030*(1-up)+hz*.045*c+mw*.018}}
  for(let i=0;i<5200;i++){const u=r(),e=Math.asin(r()*.98+.015),x=u*w|0,y=(.5-e/Math.PI)*h|0,m=.10+1.9*r()**7,t=r(),o=(y*w+x)*3,k=Math.min(1,e*4);f[o]+=m*k*(t<.2?1.2:.9);f[o+1]+=m*k*.95;f[o+2]+=m*k*(t<.2?.7:1.15);if(m>.9){for(const q of[-3,3,-w*3,w*3])if(f[o+q]!==undefined){f[o+q]+=m*.3;f[o+q+1]+=m*.3;f[o+q+2]+=m*.33}}}
  const mx=K.u*w,my=(.5-K.el/180)*h,R=8.5;for(let y=-60;y<=60;y++)for(let x=-60;x<=60;x++){const X=(Math.round(mx)+x+w)%w,Y=Math.round(my)+y,D=Math.hypot(x*Math.cos(K.el*Math.PI/180),y),o=(Y*w+X)*3,m=D<R?3.2*(.80+.2*Math.sin(x*.9+y*.6)*Math.cos(y*.8)):0,g=.22*Math.exp(-D/9)+.03*Math.exp(-D/28);f[o]+=m+g*.8;f[o+1]+=m+g*.9;f[o+2]+=m*.95+g*1.2}
  for(let i=0;i<w*h;i++){d[i*4]=H(f[i*3]);d[i*4+1]=H(f[i*3+1]);d[i*4+2]=H(f[i*3+2]);d[i*4+3]=H(1)}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.flipY=true;t.magFilter=t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.LinearSRGBColorSpace;return t}
/** telefon ve "Hızlı" kalite: logaritmik eğriyle sıkıştırılmış gökyüzü (tools/build-mobile.py) */
async function smallSky(file){const im=new Image;await new Promise((y,n)=>{im.onload=y;im.onerror=()=>n(new Error('gökyüzü okunamadı'));im.src='m/'+file.replace(/^.*\/|\.hdr$/g,'')+'.jpg'});const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const p=g.getImageData(0,0,w,h).data;c.width=c.height=0;
  const L=new Uint16Array(256),K=Math.log2(1+60*64);for(let i=0;i<256;i++)L[i]=THREE.DataUtils.toHalfFloat((2**(i/255*K)-1)/64);const d=new Uint16Array(w*h*4),one=THREE.DataUtils.toHalfFloat(1);for(let i=0;i<d.length;i+=4){d[i]=L[p[i]];d[i+1]=L[p[i+1]];d[i+2]=L[p[i+2]];d[i+3]=one}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.flipY=true;t.magFilter=t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.LinearSRGBColorSpace;return t}
export class Sky{
  constructor(ren,scene){this.ren=ren;this.scene=scene;this.cache={};
    const s=this.sun=new SunLight(0xffffff,3);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.camera.far=120;s.shadow.camera.near=.5;s.shadow.bias=-.00025;s.shadow.normalBias=.035;s.shadow.radius=1.6;scene.add(s);
    scene.fog=new THREE.FogExp2(0xffffff,.0005);this.pm=new THREE.PMREMGenerator(ren)}
  /** pre: yalnız hazırla, gösterme */
  async set(name,pre=false){
    const K=SKIES[name],small=PHONE||FILES.small,key=K.gen||PHONE?name:name+(small?'-k':'-b');if(!pre)this.want=key;let c=this.cache[key];
    if(!c){const t=K.gen?nightSky(K):small?await smallSky(K.file):await new HDRLoader().loadAsync(K.file);if(!pre&&this.want!==key){t.dispose();return} // yüklenirken başka gökyüzü istendi
      const d=t.image.data,w=t.image.width,h=t.image.height,H=THREE.DataUtils.toHalfFloat;
      // güneş diskini kıs: doğrudan ışığı SunLight veriyor
      const cap=H(60);for(let i=0;i<d.length;i++)if((i&3)!==3&&d[i]>cap)d[i]=cap;
      t.mapping=THREE.EquirectangularReflectionMapping;t.generateMipmaps=false;t.needsUpdate=true;
      // ortam ışığı için küçültülmüş kopya: alt yarı yerine zemin rengi
      const ew=PHONE?512:1024,eh=ew/2,f=w/ew,e=new Uint16Array(ew*eh*4),g=K.ground.map(H),one=H(1),capE=H(14),F=THREE.DataUtils.fromHalfFloat,flip=t.flipY!==false;
      for(let y=0;y<eh;y++){const v=(y+.5)/eh;const lower=flip?v>.5:v<.5;const dist=Math.abs(v-.5);for(let x=0;x<ew;x++){const o=(y*ew+x)*4;for(let k=0;k<3;k++){let val=d[(Math.floor(y*f)*w+Math.floor(x*f))*4+k];if(val>capE)val=capE;if(lower){const m=Math.min(1,dist*26);val=H(F(val)*(1-m)+K.ground[k]*m)}e[o+k]=val}e[o+3]=one}}
      const et=new THREE.DataTexture(e,ew,eh,THREE.RGBAFormat,THREE.HalfFloatType);et.mapping=THREE.EquirectangularReflectionMapping;et.flipY=t.flipY;et.magFilter=et.minFilter=THREE.LinearFilter;et.needsUpdate=true;
      const rt=this.pm.fromEquirectangular(et),env=rt.texture;et.dispose();
      const a=(K.u-.5)*Math.PI*2,el=K.el*Math.PI/180;let bg=t,cb=null;if(PHONE){for(const k in this.cache){const q=this.cache[k];q.cb.dispose();q.rt.dispose();delete this.cache[k]}cb=new THREE.WebGLCubeRenderTarget(640);cb.fromEquirectangularTexture(this.ren,t);t.dispose();bg=cb.texture} // telefonda tek gökyüzü saklanır
      c=this.cache[key]={bg,rt,cb,env,dir:new THREE.Vector3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el))}}
    if(pre)return;
    const s=this.scene,o=!PHONE&&!K.gen&&name+(small?'-b':'-k');s.background=c.bg;s.environment=c.env;s.environmentIntensity=K.env;s.backgroundIntensity=K.bg;
    this.sun.position.copy(c.dir).multiplyScalar(100);this.sun.color.set(K.sun);this.sun.intensity=K.int;U.uSunDir.value.copy(c.dir);U.uSunCol.value.set(K.sun).multiplyScalar(K.int);
    s.fog.color.setRGB(...K.fog);this.K=K;this.setHaze(this.haze);U.uFogSun.value.setRGB(...K.glow);U.uLit.value=K.lit;this.name=name;if(o&&this.cache[o]){this.cache[o].bg.dispose();this.cache[o].rt.dispose();delete this.cache[o]} // aynı göğün öbür boyu bellekte kalmasın
  }
  /** uzak pus: menüden kapatılınca yalnız eski, çok hafif pus kalır */
  setHaze(on){this.haze=on;if(this.K)this.scene.fog.density=on?this.K.haze:this.K.dens}
  bakeFar(forest,size=PHONE?3072:6144){
    const ren=this.ren,d=U.uSunDir.value,cx=-100,cz=-360,R=1180;
    const cam=new THREE.OrthographicCamera(-R,R,R,-R,1,3600);cam.position.set(cx,30,cz).addScaledVector(d,1800);cam.lookAt(cx,30,cz);cam.updateMatrixWorld();cam.updateProjectionMatrix();this.lite?.before(cam);
    if(!this.rt){const dt=new THREE.DepthTexture(size,size,THREE.UnsignedShortType);dt.minFilter=dt.magFilter=THREE.NearestFilter;this.rt=new THREE.WebGLRenderTarget(size,size,{depthTexture:dt,format:THREE.RedFormat,type:THREE.UnsignedByteType,generateMipmaps:false})}
    this.scene.userData.parked?.bake(true);const hid=[],s=this.scene,g=forest.farCasters();s.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible&&!(o.isMesh&&o.castShadow&&!o.userData.tree&&!o.userData.dyn)){o.visible=false;hid.push(o)}});
    if(!this.none){this.none=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.none.needsUpdate=true}U.tFarShadow.value=this.none;U.uFarOn.value=0; // harita çizilirken kendini okumasın
    s.add(g);const bg=s.background;s.background=null;const sh=this.sun.castShadow;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(this.rt);ren.clear();ren.render(s,cam);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=true;s.background=bg;s.remove(g);g.children.forEach(m=>m.dispose());hid.forEach(o=>o.visible=true);s.userData.parked?.bake(false);this.lite?.after();
    U.tFarShadow.value=this.rt.depthTexture;U.uFarMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);U.uFarOn.value=1;
  }
}
