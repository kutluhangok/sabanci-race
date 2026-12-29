// Gökyüzü, güneş, ortam ışığı ve uzak gölge haritası. Gezintide iki gök birbirine karışarak değişir (karis)
import * as THREE from 'three';
import {SunLight} from 'three/addons/lights/SunLight.js';
import {U,lerp} from '../core.js';
import {PHONE,FILES} from '../device.js';
import {SKIES,gokHazirla} from './gok.js';

/** işçi: açılamazsa aynı hesap ana iş parçacığında yapılır */
let isci,no=0;const bek=new Map();
function hazirla(o){if(isci===undefined)try{isci=new Worker(new URL('./gokisci.js',import.meta.url),{type:'module'});isci.onmessage=({data})=>{const b=bek.get(data.no);bek.delete(data.no);data.hata?b[1](new Error(data.hata)):b[0](data.r)};isci.onerror=()=>{isci=null;for(const b of bek.values())b[1](new Error('işçi açılmadı'));bek.clear()}}catch{isci=null}
  if(!isci)return gokHazirla(o);return new Promise((y,n)=>{o.no=++no;bek.set(o.no,[y,n]);isci.postMessage(o)}).catch(()=>gokHazirla(o))}
const kare=()=>new Promise(r=>{let b=0;const f=()=>b++||r();requestAnimationFrame(f);setTimeout(f,60)});
const DILIM=4; // uzak gölge haritası geçişte 4x4 parçada, her karede bir parça çizilir
const yumusak=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const D3=[0,1,2];
export class Sky{
  constructor(ren,scene){this.ren=ren;this.scene=scene;this.cache={};this.iner={};this.m=0;
    const s=this.sun=new SunLight(0xffffff,3);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.camera.far=120;s.shadow.camera.near=.5;s.shadow.bias=-.00025;s.shadow.normalBias=.035;s.shadow.radius=1.6;scene.add(s);
    scene.fog=new THREE.FogExp2(0xffffff,.0005);this.pm=new THREE.PMREMGenerator(ren);
    // geçişte gelen göğü, duranın üstünde yavaşça beliren bir kubbe çizer
    this.kubbe=new THREE.Mesh(new THREE.SphereGeometry(6100,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{t:{value:null},m:{value:0},k:{value:1}},
      vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform ${PHONE?'samplerCube':'sampler2D'} t;uniform float m,k;void main(){vec3 e=normalize(d);gl_FragColor=vec4(${PHONE?'textureCube(t,e)':'texture2D(t,vec2(atan(e.z,e.x)*.15915494+.5,asin(clamp(e.y,-1.,1.))*.31830989+.5))'}.rgb*k,m);}`}));
    const q=this.kubbe;q.renderOrder=-11;q.frustumCulled=false;q.visible=false;q.castShadow=false;q.userData.dyn=1;scene.add(q);
    // iki göğün ortam ışığını (küp doku, pürüzlülüğe göre katman katman) tek küpte toplar
    this.kar=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:null},b:{value:null},x:{value:0},y:{value:0},l:{value:0},f:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 v;uniform samplerCube a,b;uniform float x,y,l;uniform int f;void main(){vec3 d=f==0?vec3(1.,-v.y,-v.x):f==1?vec3(-1.,-v.y,v.x):f==2?vec3(v.x,1.,v.y):f==3?vec3(v.x,-1.,-v.y):f==4?vec3(v.x,-v.y,1.):vec3(-v.x,-v.y,-1.);gl_FragColor=vec4(textureLod(a,d,l).rgb*x+textureLod(b,d,l).rgb*y,1.);}'}));this.kar.frustumCulled=false;this.ks=new THREE.Scene;this.ks.add(this.kar);this.kc=new THREE.Camera}
  /** karışık ortam ışığının bir yüzünü yenile */
  ortamYuz(f){const r=this.ren,q=this.kar.material.uniforms,T=this.ert,o=r.getRenderTarget(),au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;q.f.value=f;for(let l=0;l<T.texture.mipmaps.length;l++){q.l.value=l;T.viewport.set(0,0,T.width>>l,T.width>>l);r.setRenderTarget(T,f,l);r.render(this.ks,this.kc)}T.viewport.set(0,0,T.width,T.width);r.setRenderTarget(o);r.shadowMap.autoUpdate=au}
  key(name){return SKIES[name].gen||PHONE?name:name+(FILES.small?'-k':'-b')}
  /** göğü indirir, açar ve ekran kartına parça parça yükler; ekranda bir şey değişmez */
  yukle(name){const key=this.key(name);if(this.cache[key])return Promise.resolve(this.cache[key]);if(this.akar&&performance.now()<(this.bekle??0))return Promise.reject(new Error('gök inmedi, birazdan yeniden denenecek'));
    return this.iner[key]??=this.kur(name,key).catch(e=>{this.bekle=performance.now()+1e4;throw e}).finally(()=>delete this.iner[key])}
  async kur(name,key){const K=SKIES[name],small=PHONE||FILES.small,file=K.gen?'':small?'m/'+name+'.jpg':K.file,r=await hazirla({name,ew:PHONE?512:1024,url:new URL(file,document.baseURI).href});
    const dt=(d,w,h)=>{const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.colorSpace=THREE.LinearSRGBColorSpace;t.mapping=THREE.EquirectangularReflectionMapping;t.generateMipmaps=false;t.needsUpdate=true;return t},t=dt(r.d,r.w,r.h);
    if(this.akar){t.source.dataReady=false;this.ren.initTexture(t);t.source.dataReady=true;for(let y=0;y<r.h;){for(let i=0;i<128&&y<r.h;i++,y++)t.addUpdateRange(y*r.w*4,r.w*4);t.needsUpdate=true;this.ren.initTexture(t);await kare()}}
    const et=dt(r.e,r.ew,r.eh),rt=this.pm.fromEquirectangular(et);et.dispose();
    const a=(K.u-.5)*Math.PI*2,el=K.el*Math.PI/180;let bg=t,cb=null;if(PHONE){cb=new THREE.WebGLCubeRenderTarget(640);cb.fromEquirectangularTexture(this.ren,t);t.dispose();bg=cb.texture}
    return this.cache[key]={key,name,K,bg,rt,cb,env:rt.texture,dir:new THREE.Vector3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el))}}
  /** gerekmeyen gökler bellekten silinir: telefonda gösterilmeyenlerin hepsi, bilgisayarda öbür kalitenin dosyaları */
  temizle(){for(const k in this.cache){const c=this.cache[k];if(c===this.A||c===this.B||!PHONE&&k===this.key(c.name))continue;(c.cb||c.bg).dispose();c.rt.dispose();delete this.cache[k]}}
  /** tek göğe hemen geç */
  async set(name){const key=this.want=this.key(name),c=await this.yukle(name);if(this.want!==key)return;this.dilim=null;this.saf(c)}
  saf(c){this.A=c;this.B=null;this.m=0;const s=this.scene;s.background=c.bg;s.environment=c.env;this.kubbe.visible=false;this.yon(c);this.K={...c.K};this.name=c.name;this.uygula();this.temizle()}
  yon(c){this.taraf=c;U.uSunDir.value.copy(c.dir);this.sun.position.copy(c.dir).multiplyScalar(100)}
  /** a göğünden b göğüne m (0-1) kadar geçilmiş hâl. Doğrudan ışık ortada söner: güneşin yönü ve uzak gölgeler o sırada değişir */
  karis(a,b,m,forest){
    if(this.A!==a||this.B!==b){this.A=a;this.B=b;this.scene.background=a.bg;this.kubbe.material.uniforms.t.value=b.bg;this.kubbe.visible=true;this.em=-1}
    this.m=m;const x=a.K,y=b.K,gece=y.gen?1-(1-m)**2:x.gen?m*m:m,t=m<.5?a:b; // göz karanlığa yavaş alışır: geceye giderken ışık başta çabuk azalır
    if(this.taraf!==t&&!this.dilim&&Math.abs(m-.5)<.5){this.yon(t);this.dilim={i:0}}
    if(this.dilim)this.bakeDilim(forest);
    const l=k=>lerp(x[k],y[k],gece),v=k=>D3.map(i=>lerp(x[k][i],y[k][i],gece)),s=this.taraf.K,g=this.dilim||this.taraf!==t?0:yumusak(.05,.5,Math.abs(m-.5));
    this.K={sun:s.sun,int:s.int*g,glow:s.glow.map(q=>q*g),env:1,bg:x.bg,fog:v('fog'),ort:v('ort'),gri:v('gri'),duman:v('duman'),lit:yumusak(.35,.8,lerp(x.lit,y.lit,m))};for(const k of['dens','haze','exp','damla','far','garaj','warm'])this.K[k]=l(k);
    const u=this.kubbe.material.uniforms;u.m.value=gece;u.k.value=y.bg;this.name=t.name;
    const q=this.kar.material.uniforms;q.a.value=a.env;q.b.value=b.env;q.x.value=x.env*(1-gece);q.y.value=y.env*gece;
    if(!this.ert||this.ert.width!==a.rt.width){this.ert?.dispose();const T=this.ert=new THREE.WebGLCubeRenderTarget(a.rt.width,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:false,type:THREE.HalfFloatType,colorSpace:THREE.LinearSRGBColorSpace,depthBuffer:false});T.texture.mipmaps=a.env.mipmaps.map(m=>({...m}));T.texture.isPMREMTexture=true;this.em=-1}
    if(this.em<0){for(let i=0;i<6;i++)this.ortamYuz(i);this.em=0;this.scene.environment=this.ert.texture}else{this.ortamYuz(this.em);this.em=(this.em+1)%6} // her karede bir yüz
    this.uygula()}
  uygula(){const K=this.K,s=this.scene;s.environmentIntensity=K.env;s.backgroundIntensity=K.bg;this.sun.color.setRGB(...K.sun);this.sun.intensity=K.int;U.uSunCol.value.setRGB(...K.sun).multiplyScalar(K.int);s.fog.color.setRGB(...K.fog);this.setHaze(this.haze);U.uFogSun.value.setRGB(...K.glow);U.uLit.value=K.lit;U.uOrt.value.setRGB(...K.ort)}
  /** uzak pus: menüden kapatılınca yalnız eski, çok hafif pus kalır */
  setHaze(on){this.haze=on;if(this.K)this.scene.fog.density=on?this.K.haze:this.K.dens}
  /** uzak gölge haritasını baştan çiz. d: yalnız bu parça ({i} sıra) */
  bakeFar(forest,size=PHONE?3072:6144,d=null){if(!d)this.dilim=null;
    const ren=this.ren,dir=U.uSunDir.value,cx=-100,cz=-360,R=1180;
    const cam=new THREE.OrthographicCamera(-R,R,R,-R,1,3600);cam.position.set(cx,30,cz).addScaledVector(dir,1800);cam.lookAt(cx,30,cz);cam.updateMatrixWorld();cam.updateProjectionMatrix();const P=cam.projectionMatrix.clone();this.lite?.before(cam);
    if(!this.rt){const dt=new THREE.DepthTexture(size,size,THREE.UnsignedShortType);dt.minFilter=dt.magFilter=THREE.NearestFilter;this.rt=new THREE.WebGLRenderTarget(size,size,{depthTexture:dt,format:THREE.RedFormat,type:THREE.UnsignedByteType,generateMipmaps:false})}
    if(d){const n=size/DILIM,x=d.i%DILIM,y=d.i/DILIM|0;cam.setViewOffset(size,size,x*n,y*n,n,n);this.rt.viewport.set(x*n,size-(y+1)*n,n,n)}else this.rt.viewport.set(0,0,size,size);this.rt.scissor.copy(this.rt.viewport);this.rt.scissorTest=!!d;
    this.scene.userData.parked?.bake(true);const hid=[],s=this.scene,g=d?(d.agac??=forest.farParca(new THREE.Matrix4().multiplyMatrices(P,cam.matrixWorldInverse),DILIM,24/(2*R)))(d.i):forest.farCasters();s.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible&&!(o.isMesh&&o.castShadow&&!o.userData.tree&&!o.userData.dyn)){o.visible=false;hid.push(o)}});
    if(!this.none){this.none=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);this.none.needsUpdate=true}U.tFarShadow.value=this.none;U.uFarOn.value=0; // harita çizilirken kendini okumasın
    s.add(g);const bg=s.background;s.background=null;const sh=this.sun.castShadow;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(this.rt);ren.clear();ren.render(s,cam);ren.setRenderTarget(null);ren.shadowMap.autoUpdate=true;s.background=bg;s.remove(g);g.children.forEach(m=>m.dispose());hid.forEach(o=>o.visible=true);s.userData.parked?.bake(false);this.lite?.after();
    if(d&&++d.i<DILIM*DILIM)return;this.dilim=null;U.tFarShadow.value=this.rt.depthTexture;U.uFarMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(P).multiply(cam.matrixWorldInverse);U.uFarOn.value=1;
  }
  bakeDilim(forest){this.bakeFar(forest,PHONE?3072:6144,this.dilim)}
}
