// Ortak yardımcılar, paylaşılan shader değişkenleri ve malzeme yamaları
import * as THREE from 'three';
import {PHONE,asset} from './device.js';

import {clamp,lerp,rng} from './saf.js';
export {clamp,lerp,rng};
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const wrapDiff=(a,b,L)=>{let d=(a-b)%L;if(d>L/2)d-=L;if(d<-L/2)d+=L;return d};

function noiseTex(){
  const S=256,r=rng(77),out=new Float32Array(S*S);
  for(let o=0,f=4,a=1;o<6;o++,f*=2,a*=.55){
    const g=new Float32Array(f*f).map(()=>r());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const u=x/S*f,v=y/S*f,i=u|0,j=v|0,fu=smooth(0,1,u-i),fv=smooth(0,1,v-j),i1=(i+1)%f,j1=(j+1)%f;
      out[y*S+x]+=a*lerp(lerp(g[j*f+i],g[j*f+i1],fu),lerp(g[j1*f+i],g[j1*f+i1],fu),fv);
    }}
  let mn=1e9,mx=-1e9;for(const v of out){mn=Math.min(mn,v);mx=Math.max(mx,v)}
  const d=new Uint8Array(S*S*4);for(let i=0;i<S*S;i++){const v=(out[i]-mn)/(mx-mn)*255;d[i*4]=v;d[i*4+1]=(out[(i*7+913)%(S*S)]-mn)/(mx-mn)*255;d[i*4+2]=r()*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
export const U={
  uTime:{value:0},uBeat:{value:0},tNoise:{value:noiseTex()},tFarShadow:{value:null},tLamba:{value:null},uLamba:{value:new THREE.Vector4(0,0,1,1)},uFarMat:{value:new THREE.Matrix4()},uFarOn:{value:0},uSabit:{value:PHONE?1:0},
  uSunDir:{value:new THREE.Vector3(0,1,0)},uSunCol:{value:new THREE.Color(1,1,1)},uFogSun:{value:new THREE.Color(0,0,0)},uOrt:{value:new THREE.Color(1,1,1)},
  uLit:{value:0},uWet:{value:0},/* yağmurun şiddeti, bulutun rengi, bulut gölgesinin koyuluğu ve kayması: hava.js */uYag:{value:0},uGri:{value:new THREE.Color()},uBulut:{value:new THREE.Vector3()},tBulut:{value:null},tCube:{value:null},uCam:{value:new THREE.Vector3()},
};

U.tBulut.value=U.tNoise.value;
/** bu karede göl çizildi mi: yansıma geçişi yalnız gerekince çalışır */
export const SUDA={v:false};
/** düzlemsel yansıma (goruntu/ayna.js): doku, derinliği, dünyadan dokuya ve geri dönüşüm, aynalanan suyun yüksekliği */
export const AYNA={t:{value:null},d:{value:null},m:{value:new THREE.Matrix4()},i:{value:new THREE.Matrix4()},y:{value:-1e9}};
/** Su yüzeyi, eğim olarak (dx,dz). Göl malzemesi ve isik.js aynı dalgayı görsün diye ortak. L: kameraya uzaklık; kısa dalgalar uzakta söner, yoksa titrer */
export const DALGA=`
 vec2 dal(vec2 w,float t,float L,vec2 d,float b,float a){float k=6.2832/b;return d*(a*k*cos(dot(d,w)*k-sqrt(9.81*k)*t)*exp(-L/(b*26.)));}
 float gur(vec2 p,float t){return texture2D(tNoise,p/23.+t*.006).r+.5*texture2D(tNoise,p/9.-t*.011).r+.25*texture2D(tNoise,p/3.7+t*.02).r;}
 vec2 dalga(vec2 w,float t,float L){float g=.55+.9*texture2D(tNoise,w/140.+t*.0025).r;vec2 q=w+(texture2D(tNoise,w/37.).rg-.5)*5.;
  vec2 s=dal(q,t,L,vec2(.83,.56),7.3,.017)+dal(q,t,L,vec2(.97,-.24),4.1,.009)+dal(q,t,L,vec2(.42,.91),2.7,.005)+dal(q,t,L,vec2(.62,-.78),1.45,.0022);
  float h=gur(w,t),k=1.1*exp(-L/90.)+.22;return s*g+vec2(gur(w+vec2(.25,0.),t)-h,gur(w+vec2(0.,.25),t)-h)*k*.55;}
 float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
 // yağmur damlasının açtığı halkalar
 vec2 halka(vec2 w,float t,float L){if(L>26.)return vec2(0.);vec2 o=vec2(0.);for(int i=0;i<2;i++){vec2 p=w*(i==0?2.1:3.3)+float(i)*7.7,c=floor(p);float f=t*1.5+hh(c)*9.,n=floor(f),a=f-n;vec2 e=p-c-.3-.4*vec2(hh(c+n),hh(c+n+3.1));float r=length(e),z=r-a*.42;o+=e/(r+.01)*sin(z*42.)*exp(-z*z*260.)*(1.-a);}return o*.30*(1.-L/26.);}`;
// --- Global shader yamaları -------------------------------------------------
const C=THREE.ShaderChunk;
// Kademeli gölgenin bittiği yerde tüm kampüsün sabit gölge haritası devreye girer.
C.shadowmap_pars_fragment=C.shadowmap_pars_fragment
 // 5 örnek yerine tek dönüşle 3 örnek (her biri 2x2 süzülür): göze aynı, ekran kartına çok daha ucuz
 .replace(/shadow = \(\s*texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample[\s\S]*?\) \* 0\.2;/,`vec2 k=vec2(cos(phi),sin(phi))*radius*.82, j=vec2(-k.y,k.x)*.866;
				shadow=(texture(shadowMap,vec3(shadowCoord.xy+k,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy-k*.5+j,shadowCoord.z))+texture(shadowMap,vec3(shadowCoord.xy-k*.5-j,shadowCoord.z)))/3.;`)
 .replace('float getSunShadow(',`uniform sampler2D tFarShadow; uniform mat4 uFarMat; uniform float uFarOn;
  float farShadow(vec3 p){
    if(uFarOn<.5) return 1.;
    vec3 c=(uFarMat*vec4(p,1.)).xyz; if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.)))) return 1.;
    vec2 S=vec2(textureSize(tFarShadow,0)); vec2 q=c.xy*S-.5,f=fract(q); ivec2 b=ivec2(floor(q)); float z=c.z-.0005;
    float a=step(z,texelFetch(tFarShadow,b,0).r),d=step(z,texelFetch(tFarShadow,b+ivec2(1,0),0).r),e=step(z,texelFetch(tFarShadow,b+ivec2(0,1),0).r),g=step(z,texelFetch(tFarShadow,b+ivec2(1,1),0).r);
    return mix(mix(a,d,f.x),mix(e,g,f.x),f.y);
  }
  float getSunShadow(`)
 .replace(/(int cascadeOffset = shadowIndex \* SUN_LIGHT_CASCADES;\s*)float shadow = 1\.0;/,
  (_,a)=>a+'float shadow = viewDepth>sunShadowCascade[cascadeOffset+1].z ? farShadow(vSunShadowWorldPosition.xyz) : 1.0;');
// Telefon ve "Hızlı": duvar, ağaç gibi sabit cisimlerin gölgesi hep uzak haritadan gelir; yakın gölgede yalnız araçlar ve insanlar var
if(!PHONE){let a=C.shadowmap_pars_fragment.replace('uniform float uFarOn;',`uniform float uFarOn,uSabit; uniform vec3 uBulut; uniform sampler2D tBulut;
  float bulutG(vec2 w){if(uBulut.x<=0.)return 1.; vec2 q=w/1500.+uBulut.yz; return 1.-uBulut.x*smoothstep(.50,.66,texture2D(tBulut,q).r*.8+texture2D(tBulut,q*3.1+.37).r*.2);}`).replace('= viewDepth>sunShadowCascade[cascadeOffset+1].z ?','= uSabit<.5&&viewDepth>sunShadowCascade[cascadeOffset+1].z ?');const j=a.indexOf('return shadow;',a.indexOf('float getSunShadow('));
  C.shadowmap_pars_fragment=a.slice(0,j)+'return (uSabit>.5?min(shadow,farShadow(vSunShadowWorldPosition.xyz)):shadow)*bulutG(vSunShadowWorldPosition.xz);'+a.slice(j+14);if(j<0||!a.includes('uSabit<.5'))console.error('sabit gölge yaması uygulanamadı')}
else{const a=C.shadowmap_pars_fragment,i=a.indexOf('float getSunShadow('),j=a.indexOf('return shadow;',i);C.shadowmap_pars_fragment=(a.slice(0,j)+'return min(shadow,farShadow(vSunShadowWorldPosition.xyz));'+a.slice(j+14)).replace('viewDepth>sunShadowCascade[cascadeOffset+1].z ? farShadow(vSunShadowWorldPosition.xyz) : 1.0','false ? farShadow(vec3(0.)) : 1.0')}
if(!C.shadowmap_pars_fragment.includes('? farShadow(')||!C.shadowmap_pars_fragment.includes('radius*.82'))console.error('gölge yaması uygulanamadı');
// Far hep açık durur ki gölgelendiriciler akşam yeniden derlenmesin; ışığın değmediği yerde hesabı atlanır
{const a=C.lights_fragment_begin,i=a.indexOf('RE_Direct( directLight',a.indexOf('getSpotLightInfo('));if(i<0||!a.includes('getSpotLightInfo('))console.error('far yaması uygulanamadı');else C.lights_fragment_begin=a.slice(0,i)+'if(directLight.visible) '+a.slice(i)}
// Yağmurda parlak yüzeyler güneşli göğü değil bulutu yansıtır
{const a=C.envmap_physical_pars_fragment,b='vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );';if(!a.includes(b))console.error('bulut yansıması yaması uygulanamadı');
  C.envmap_physical_pars_fragment=a.replace(b,()=>b+'\n\t\t\tenvMapColor.rgb=mix(envMapColor.rgb,uGri*mix(.55,1.05,smoothstep(-.1,.35,reflectVec.y)),uYag*.94);').replace('#ifdef USE_ENVMAP','#ifdef USE_ENVMAP\n\tuniform float uYag; uniform vec3 uGri;')}
// Dağınık ışığın rengi: güneş almayan yer griye değil maviye döner. Yansımalar değişmez
{const a=C.envmap_physical_pars_fragment,b='return PI * envMapColor.rgb * envMapIntensity;';if(!a.includes(b))console.error('gölge rengi yaması uygulanamadı');C.envmap_physical_pars_fragment=a.replace(b,'return PI * envMapColor.rgb * envMapIntensity * uOrt;').replace('uniform float uYag;','uniform float uYag; uniform vec3 uOrt;')}
// Güneşe doğru parlayan hava perspektifi
C.fog_pars_vertex=`#ifdef USE_FOG
 varying vec3 vFogPos;
#endif`;
C.fog_vertex=`#ifdef USE_FOG
 vFogPos=mvPosition.xyz;
#endif`;
C.fog_pars_fragment=`#ifdef USE_FOG
 uniform vec3 fogColor; uniform float fogDensity; varying vec3 vFogPos; uniform vec3 uSunDir; uniform vec3 uFogSun;
#endif`;
C.fog_fragment=`#ifdef USE_FOG
 { float fd=length(vFogPos); float ff=1.-exp(-pow(fd*fogDensity,1.25)); vec3 sv=normalize((viewMatrix*vec4(uSunDir,0.)).xyz);
   float sc=pow(max(dot(vFogPos/fd,sv),0.),6.); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uFogSun*sc,ff); }
#endif`;

// Yamalanmamış malzemeler de ortak değişkenleri alsın (uzak gölge ve sis için gerekli)
THREE.Material.prototype.onBeforeCompile=function(s){for(const k in U)s.uniforms[k]=U[k]};

// Sokak lambalarının ışığı: yüklenirken bir kez hesaplanan harita (props.js). Gündüz okunmaz, gece piksel başına tek doku okumasıdır
const LAMBA=/^(road2d?|terrain(dis)?|walk|pave|curb|mark|hedge|prop|paint|partH?|teker|bark|leaf|grass|parcaB?|person|gobek[ZYC]?|camzemin)$/,lambaV=[['#include <common>','#include <common>\nvarying vec3 vLw;'],['#include <fog_vertex>',`#include <fog_vertex>
 { vec4 lw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 lw=instanceMatrix*lw;
 #endif
 vLw=(modelMatrix*lw).xzy; vLw.z=0.;
 #ifdef USE_INSTANCING
 vLw.z=max(0.,lw.y-instanceMatrix[3].y-3.5); // yerden yüksekliğin lambayı aşan payı
 #endif
 }`]],lambaF=[['#include <common>','#include <common>\nvarying vec3 vLw; uniform sampler2D tLamba; uniform vec4 uLamba; /*LIT*/'],['#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uLit>0.){ vec2 lq=(vLw.xy-uLamba.xy)/uLamba.zw; if(all(lessThan(abs(lq-.5),vec2(.499)))) totalEmissiveRadiance+=diffuseColor.rgb*textureLod(tLamba,lq,0.).r*uLit*vec3(1.15,.80,.44)/(1.+.16*vLw.z*vLw.z); }']];
/** Malzemeye ortak değişkenleri bağlar ve parça değiştirmeleri uygular. */
export function patch(mat,{uniforms={},v=[],f=[],key=''}={}){
  if(LAMBA.test(key)){const var_=f.some(q=>/uniform float [^;]*\buLit\b/.test(q[1]));v=[...lambaV,...v];f=[...lambaF.map(([a,b])=>[a,b.replace('/*LIT*/',var_?'':'uniform float uLit;')]),...f]}
  mat.onBeforeCompile=s=>{
    for(const k in U)s.uniforms[k]=U[k];
    Object.assign(s.uniforms,uniforms);
    const rep=(src,L)=>{for(const[a,b]of L){if(!src.includes(a)){console.error('yama hedefi yok:',a,key)}src=src.replace(a,()=>b)}return src};
    s.vertexShader=rep(s.vertexShader,v);s.fragmentShader=rep(s.fragmentShader,f);
  };
  mat.customProgramCacheKey=()=>key+(mat.type);
  return mat;
}

const TL=new THREE.TextureLoader();
const SH=new Map(); // telefonda aynı dosya tek doku olur
const TEX=new Set(); // masaüstünde kalite değişince yerinde yenilenecek dokular
/** Oyun açıkken dokuların seçilen kalitedeki boyuna geçer: hepsi arkada iner, sonra sırayla değişir. go() false dönerse bırakır */
export async function swapTextures(ren,go=()=>true){const by=new Map();for(const t of TEX){const u=asset(t.userData.url);if(t.userData.dosya!==u)by.set(u,[...(by.get(u)||[]),t])}
  const wait=n=>new Promise(r=>setTimeout(r,n)),L=await Promise.all([...by].map(async([u,ts])=>{try{const im=await new THREE.ImageLoader().loadAsync(u);await Promise.race([im.decode(),wait(1500)]).catch(()=>{});return[im,ts,u]}catch{return null}})); // decode() arka plandaki sekmede hiç dönmeyebiliyor
  for(const q of L){if(!q)continue;for(const t of q[1]){if(!go())return;t.dispose();t.image=t.userData.im=q[0];t.userData.dosya=q[2];t.needsUpdate=true;ren.initTexture(t);await wait(16)}}}
export function tex(url,{srgb=true,rep=true,aniso=8}={}){if(PHONE){if(SH.has(url))return SH.get(url);aniso=Math.min(aniso,4)}
  const t=TL.load(asset(url),q=>{const im=q.userData.im;if(im){q.image=im;q.needsUpdate=true}});if(!PHONE){t.userData.url=url;t.userData.dosya=asset(url);TEX.add(t)}if(PHONE){SH.set(url,t);t.onUpdate=()=>{t.source.data=null;t.onUpdate=null}}t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;
  if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t;
}
export function canvasTex(w,h,draw,{srgb=true,rep=false,aniso=8,px}={}){if(PHONE)return lazyTex(w,h,draw,{srgb,rep,px});
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h); // işlemcide çizilir: 330 tabelayı ekran kartından geri okumak açılışta ~4 sn alıyordu
  const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=aniso;
  if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
/** Telefon: tuval ancak ekranda ilk göründüğünde, küçültülmüş ölçüde çizilir; ekran kartına gidince bellekten silinir. src/goruntu/lite.js uzakta kalanları boşaltır. */
export const LAZY=new Set(),LAZY_PX=230000;
function lazyTex(w,h,draw,{srgb,rep,px=LAZY_PX}){const k=Math.min(1,Math.sqrt(px/(w*h))),W=Math.max(8,Math.round(w*k)),H=Math.max(8,Math.round(h*k)),t=new THREE.Texture();let c=null;
  const paint=()=>{if(c)return c;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.scale(W/w,H/h);(t.userData.paint||draw)(g,w,h);return c};
  t.source=new THREE.TextureSource(null);Object.defineProperty(t.source,'data',{get:paint,set(){}});t.onUpdate=()=>{if(c){c.width=c.height=0;c=null}t.userData.up=1};
  t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=2;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.userData.px=W*H;t.needsUpdate=true;LAZY.add(t);return t}
/** Kameranın yatay görüş alanı: örneklenmiş çizimler (ağaç, insan, araç) arkada kalanları atlar */
export const VIEW={x:0,z:0,fx:1,fz:0,k:-1,yaw:0,set(cam,force){const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10]);this.x=cam.position.x;this.z=cam.position.z;const fx=-e[8]/(l||1),fz=-e[10]/(l||1);if(!force&&fx*this.fx+fz*this.fz>.996&&cam.fov<this.fov+3)return;this.fx=fx;this.fz=fz;this.fov=cam.fov;const h=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+.24;this.k=Math.abs(e[9])>.62?-1:Math.cos(Math.min(h/Math.max(.55,l),3.1));this.yaw++},
  see(x,z,near){const dx=x-this.x,dz=z-this.z,d=dx*dx+dz*dz;return d<near*near||dx*this.fx+dz*this.fz>this.k*Math.sqrt(d)}};
/** Üçgen/dörtgen biriktirici: konum, normal, uv, renk (rgba = ton + malzeme bilgisi) */
export class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  get count(){return this.p.length/3}
  vert(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c[0],c[1],c[2],c[3]??0);return this.count-1}
  quad(a,b,c,d,n,uv,col){const k=this.count;[a,b,c,d].forEach((q,i)=>this.vert(q[0],q[1],q[2],n[0],n[1],n[2],uv[i][0],uv[i][1],col));this.i.push(k,k+1,k+2,k,k+2,k+3)}
  poly(pts,n,uvf,col){const k=this.count;for(const q of pts){const t=uvf(q);this.vert(q[0],q[1],q[2],n[0],n[1],n[2],t[0],t[1],col)}for(let i=1;i<pts.length-1;i++)this.i.push(k,k+i,k+i+1)}
  box(cx,cy,cz,sx,sy,sz,rot,col){ // rot: y ekseni
    const c=Math.cos(rot),s=Math.sin(rot),P=(x,y,z)=>[cx+x*c+z*s,cy+y,cz-x*s+z*c],N=(x,y,z)=>[x*c+z*s,y,-x*s+z*c],a=sx/2,b=sy/2,d=sz/2;
    const f=(p,n,w,h)=>this.quad(...p,n,[[0,0],[w,0],[w,h],[0,h]],col);
    f([P(-a,-b,d),P(a,-b,d),P(a,b,d),P(-a,b,d)],N(0,0,1),sx,sy);f([P(a,-b,-d),P(-a,-b,-d),P(-a,b,-d),P(a,b,-d)],N(0,0,-1),sx,sy);
    f([P(a,-b,d),P(a,-b,-d),P(a,b,-d),P(a,b,d)],N(1,0,0),sz,sy);f([P(-a,-b,-d),P(-a,-b,d),P(-a,b,d),P(-a,b,-d)],N(-1,0,0),sz,sy);
    f([P(-a,b,d),P(a,b,d),P(a,b,-d),P(-a,b,-d)],N(0,1,0),sx,sz);f([P(-a,-b,-d),P(a,-b,-d),P(a,-b,d),P(-a,-b,d)],N(0,-1,0),sx,sz);
  }
  /** kapı ve vitrin boşluklarını aç */
  carve(prisms){for(const q of prisms)q.b??=box(q);const p=this.p,near=(a,b,c)=>{const x=p[a*3],z=p[a*3+2],x1=p[b*3],z1=p[b*3+2],x2=p[c*3],z2=p[c*3+2],lx=x<x1?x<x2?x:x2:x1<x2?x1:x2,hx=x>x1?x>x2?x:x2:x1>x2?x1:x2,lz=z<z1?z<z2?z:z2:z1<z2?z1:z2,hz=z>z1?z>z2?z:z2:z1>z2?z1:z2;for(const q of prisms){const b=q.b;if(hx>b[0]&&lx<b[1]&&hz>b[2]&&lz<b[3])return true}return false};const I=[],g=k=>[this.p[k*3],this.p[k*3+1],this.p[k*3+2],this.n[k*3],this.n[k*3+1],this.n[k*3+2],this.u[k*2],this.u[k*2+1],this.c[k*4],this.c[k*4+1],this.c[k*4+2],this.c[k*4+3]];
    for(let i=0;i<this.i.length;i+=3){const a=this.i[i],b=this.i[i+1],c=this.i[i+2],x=this.p[a*3],z=this.p[a*3+2];if(!near(a,b,c)||!prisms.some(q=>Math.abs(q.P[0][0]-x)<90&&Math.abs(-q.P[0][1]-z)<90)||!carve([g(a),g(b),g(c)],prisms,T=>{const k=this.count;for(const v of T)this.vert(...v.slice(0,8),v.slice(8));for(let j=1;j<T.length-1;j++)I.push(k,k+j,k+j+1)}))I.push(a,b,c)}this.i=I}
  build(){const g=new THREE.BufferGeometry(),f=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('uv',f(this.u,2));g.setAttribute('color',f(this.c,4));g.setIndex(this.i);g.computeBoundingSphere();return g}
}
/** örneklenmiş dizinin yalnız ilk n öğesini ekran kartına gönderir */
export const yukle=(a,n)=>{a.clearUpdateRanges();if(n>0){a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}};
/** Büyük bir örgüyü kare bölgelere ayırır: görünmeyen bölgeler çizilmez. Her bölge için ayrı geometri döner */
export function tiles(g,size=110){const I=g.index.array,P=g.attributes.position.array,M=new Map();for(let i=0;i<I.length;i+=3){const a=I[i]*3,k=Math.floor(P[a]/size)*4096+Math.floor(P[a+2]/size);let L=M.get(k);if(!L)M.set(k,L=[]);L.push(I[i],I[i+1],I[i+2])}
  const out=[];for(const L of M.values()){const map=new Map(),ix=new Uint32Array(L.length);L.forEach((v,i)=>{let n=map.get(v);if(n===undefined)map.set(v,n=map.size);ix[i]=n});const q=new THREE.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],s=A.itemSize,B=new Float32Array(map.size*s);for(const[v,n]of map)for(let j=0;j<s;j++)B[n*s+j]=A.array[v*s+j];q.setAttribute(k,new THREE.BufferAttribute(B,s))}q.setIndex(new THREE.BufferAttribute(ix,1));q.computeBoundingSphere();out.push(q)}return out}
/** Dışbükey prizmaları ({P: saat yönü tersine [x,kuzey], y0, y1}) üçgenlerden oyar. tri: köşeleri [x,y,z,...] dizileri; out(çokgen) ile döner. Dokunmuyorsa false */
const box=q=>[Math.min(...q.P.map(p=>p[0])),Math.max(...q.P.map(p=>p[0])),Math.min(...q.P.map(p=>-p[1])),Math.max(...q.P.map(p=>-p[1]))];
export function carve(tri,prisms,out){let a0=1e9,c0=-1e9,d0=1e9,e0=-1e9;for(const v of tri){if(v[0]<a0)a0=v[0];if(v[0]>c0)c0=v[0];if(v[2]<d0)d0=v[2];if(v[2]>e0)e0=v[2]}
  let L=[tri],hit=false;for(const q of prisms){const b=q.b??=box(q);if(c0<=b[0]||a0>=b[1]||e0<=b[2]||d0>=b[3])continue; // parçalar üçgenin içinde kalır: üçgen değmiyorsa parçası da değmez
    if(!L.some(T=>{let a=1e9,c=-1e9,d=1e9,e=-1e9,f=1e9,g=-1e9;for(const v of T){a=Math.min(a,v[0]);c=Math.max(c,v[0]);d=Math.min(d,v[2]);e=Math.max(e,v[2]);f=Math.min(f,v[1]);g=Math.max(g,v[1])}return c>b[0]&&a<b[1]&&e>b[2]&&d<b[3]&&g>q.y0&&f<q.y1}))continue;
    const F=q.F??=[...q.P.map((p,i)=>{const n=q.P[(i+1)%q.P.length],dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy);return v=>(dx*(-v[2]-p[1])-dy*(v[0]-p[0]))/l}),v=>v[1]-q.y0,v=>q.y1-v[1]];const N=[];
    for(const T of L){let R=T,O=[];for(const f of F){const D=R.map(f);if(D.every(d=>d<=1e-5)){O=null;break}const I=[],X=[];for(let i=0;i<R.length;i++){const p=R[i],n=R[(i+1)%R.length],d=D[i],e=D[(i+1)%R.length];(d>=0?I:X).push(p);if(d*e<0){const t=d/(d-e),m=p.map((a,k)=>a+(n[k]-a)*t);I.push(m);X.push(m)}}if(X.length>2)O.push(X);R=I;if(R.length<3)break}
      if(!O)N.push(T);else{hit=true;N.push(...O)}}L=N}
  if(!hit)return false;for(const T of L)out(T);return true}
export function inPoly(x,y,P){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r}
export function segDist(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
export function polyDist(x,y,P){let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++)m=Math.min(m,segDist(x,y,P[j],P[i]));return m}
