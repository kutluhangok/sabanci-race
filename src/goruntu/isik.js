// Işık efektleri (masaüstü): köşe gölgesi, güneş hüzmeleri, anamorfik lens çizgisi ve ekran uzayı yansıma. post.js sahneyi çizdikten sonra çağırır.
// Yansıyan yüzey kendini alfa kanalında söyler: 1 + yansıma (0-1) ıslak yol, 3 göl (ground.js). 1 ve altı yansıtmaz.
import * as THREE from 'three';
import {U,DALGA,SUDA,AYNA} from '../core.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export const DUZ='float duz(float z){return 2.*.14*9000./(9000.14-z*8999.86);}'; // derinlikten metreye; kameranın yakın ve uzak sınırı: state.js
const IGN='float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
/** kaliteye göre: g köşe gölgesi örneği, h hüzme, l lens, y yansıma adımı (0 kapalı). "Hızlı"da ve telefonda hepsi kapalı */
export const ISIK=[{g:0,h:0,l:0,y:0},{g:8,h:1,l:1,y:20},{g:14,h:1,l:1,y:32}];
const mat=(uniforms,fragmentShader,defines={})=>new THREE.ShaderMaterial({uniforms,vertexShader:VS,fragmentShader,defines,depthTest:false,depthWrite:false});
const v=x=>({value:x}),V2=()=>v(new THREE.Vector2()),M4=()=>v(new THREE.Matrix4());
export class Isik{
  constructor(ren){this.ren=ren;this.k=ISIK[0];this.d=new THREE.Vector4();this.ak=new THREE.Color();
    // göğün göründüğü yer, güneşe yaklaştıkça parlak
    this.maske=mat({td:v(null),g:V2(),en:v(1)},`varying vec2 vUv;uniform sampler2D td;uniform vec2 g;uniform float en;
      void main(){vec2 q=(vUv-g)*vec2(en,1.);float a=step(1.,texture2D(td,vUv).r);gl_FragColor=vec4(a*exp(-dot(q,q)*9.),0.,0.,1.);}`);
    // güneşe doğru üst üste iki kez süzülür: 12x12 örnek
    this.suz=mat({t:v(null),g:V2(),b:v(1)},`varying vec2 vUv;uniform sampler2D t;uniform vec2 g;uniform float b;${IGN}
      void main(){vec2 s=(g-vUv)*b/12.;float j=ign(gl_FragCoord.xy),a=0.;for(int i=0;i<12;i++)a+=texture2D(t,vUv+s*(float(i)+j)).r;gl_FragColor=vec4(a/12.,0.,0.,1.);}`);
    // parlamadan yalnız küçük ve çok parlak noktaları ayırır, sonra yatayda açar
    this.nokta=mat({t:v(null),g:v(null)},`varying vec2 vUv;uniform sampler2D t,g;void main(){vec3 c=texture2D(t,vUv).rgb-texture2D(g,vUv).rgb*2.2;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(max(c,0.),12.)*smoothstep(.25,1.6,l),1.);}`);
    this.yatay=mat({t:v(null),s:v(1)},`varying vec2 vUv;uniform sampler2D t;uniform float s;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float f=float(i),k=exp(-f*f*.09);c+=texture2D(t,vUv+vec2(f*s,0.)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`);
    // köşe gölgesinin 4x4'lük örnek desenini siler; başka uzaklıktaki yüzeyi karıştırmaz
    this.yum=mat({t:v(null)},`uniform sampler2D t;void main(){ivec2 c=ivec2(gl_FragCoord.xy),e=textureSize(t,0)-1;float z=texelFetch(t,c,0).g,a=0.,w=0.;
      for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 s=texelFetch(t,clamp(c+ivec2(x,y),ivec2(0),e),0).rg;float k=max(1e-3,1.-abs(s.g-z)/(.05*z+.08));a+=s.r*k;w+=k;}gl_FragColor=vec4(a/w,z,0.,1.);}`);
    this.kos={};this.yan={};this.w=this.h=0}
  /** köşe gölgesi, yarım boyda: çevresi kapalı kalan nokta koyulaşır. Çıkan: r açıklık (0-1), g uzaklık (m). pr: görüş açısının yarısının tanjantı (x,y) */
  kose(n){return this.kos[n]??=mat({td:v(null),pr:V2(),px:V2()},`uniform sampler2D td;uniform vec2 pr,px;${DUZ}
      vec3 yer(vec2 u){u=(floor(u/px)+.5)*px;float z=duz(texture2D(td,u).r*2.-1.);return vec3((u*2.-1.)*pr*z,-z);} // tam piksel ortası: yoksa eğik duvarda çizgiler çıkar
      void main(){vec2 o=(floor(gl_FragCoord.xy)*2.+.5)*px;vec3 P=yer(o);float L=-P.z;gl_FragColor=vec4(1.,min(L,900.),0.,1.);if(L>170.)return;
        vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);vec3 x1=yer(o+a)-P,x2=P-yer(o-a),y1=yer(o+b)-P,y2=P-yer(o-b);
        vec3 N=normalize(cross(dot(x1,x1)<dot(x2,x2)?x1:x2,dot(y1,y1)<dot(y2,y2)?y1:y2));
        // yakında küçük, uzakta geniş çevreye bakar; ekranda en çok boyun %14'ü
        float R=mix(1.1,3.2,smoothstep(3.,45.,L)),r=R/(2.*L*pr.y);if(r>.14){R*=.14/r;r=.14;}
        ivec2 q=ivec2(gl_FragCoord.xy)&3;float j=float(((q.x+q.y*4)*7)&15)/16.,s=0.,e=.10+L*.0016;
        for(int i=0;i<ADIM;i++){float t=(float(i)+.25+j*.75)/float(ADIM),f=j*6.2832+float(i)*2.39996;vec3 V=yer(o+vec2(cos(f)*pr.y/pr.x,sin(f))*r*sqrt(t))-P;float l=dot(V,V);
          s+=max(1.-l/(R*R),0.)*max(dot(V,N)/sqrt(l+1e-4)-e,0.);}
        gl_FragColor.r=mix(clamp(1.-s*3.8/float(ADIM),0.,1.),1.,smoothstep(90.,170.,L));}`,{ADIM:n})}
  yansima(n){return this.yan[n]??=mat({t:v(null),td:v(null),inv:M4(),vp:M4(),cam:v(new THREE.Vector3()),px:V2(),uTime:U.uTime,tNoise:U.tNoise,uYag:U.uYag,ya:AYNA.y},`varying vec2 vUv;uniform sampler2D t,td,tNoise;uniform mat4 inv,vp;uniform vec3 cam;uniform vec2 px;uniform float uTime,uYag,ya;${IGN}${DALGA}
      vec3 yer(vec2 u,float d){vec4 w=inv*vec4(vec3(u,d)*2.-1.,1.);return w.xyz/w.w;}
      ${DUZ}
      void main(){gl_FragColor=vec4(0.);float r=texture2D(t,vUv).a-1.;if(r<.02)return;bool su=r>1.2;r=min(r,1.);
        float d=texture2D(td,vUv).r;vec3 P=yer(vUv,d),V=P-cam;if(su&&abs(P.y-ya)<.4)return;/* aynalanan su: ayna.js */float L=length(V);V/=L;vec3 N=vec3(0.,1.,0.);
        if(su){vec2 g=dalga(P.xz,uTime,L)*.45;if(uYag>.01)g+=halka(P.xz,uTime,L)*uYag;N=normalize(vec3(-g.x,1.,-g.y));}
        else{vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);vec3 x1=yer(vUv+a,texture2D(td,vUv+a).r)-P,x2=P-yer(vUv-a,texture2D(td,vUv-a).r),y1=yer(vUv+b,texture2D(td,vUv+b).r)-P,y2=P-yer(vUv-b,texture2D(td,vUv-b).r);
          vec3 n=normalize(cross(dot(x1,x1)<dot(x2,x2)?x1:x2,dot(y1,y1)<dot(y2,y2)?y1:y2));if(n.y>.8)N=normalize(mix(n,N,smoothstep(12.,45.,L)));if(uYag>.01){vec2 g=halka(P.xz,uTime,L)*uYag;N=normalize(N-vec3(g.x,0.,g.y));}}
        vec3 R=reflect(V,N);R.y=max(R.y,.012);R=normalize(R);float F=pow(1.-clamp(dot(N,-V),0.,1.),5.),k=r*clamp(su?.05+1.1*F:.10+1.25*F,0.,.92);
        vec4 A=vp*vec4(P+N*(.03+L*.002),1.),B=vp*vec4(P+R*500.,1.);if(B.w<.2)B=mix(A,B,(A.w-.2)/(A.w-B.w));
        vec3 a=A.xyz/A.w,b=B.xyz/B.w,q=b-a;vec2 m=(sign(q.xy)-a.xy)/(q.xy+vec2(1e-6)*sign(q.xy+1e-9));q*=clamp(min(m.x,m.y),0.,1.);
        float j=ign(gl_FragCoord.xy),s0=0.;vec3 C=vec3(0.);float iy=0.;
        for(int i=0;i<ADIM;i++){float s=pow((float(i)+.2+.8*j)/float(ADIM),1.35);vec3 p=a+q*s;float z=texture2D(td,p.xy*.5+.5).r*2.-1.;
          if(p.z>z&&z<1.){float lo=s0,hi=s;for(int n=0;n<5;n++){float o=(lo+hi)*.5;vec3 e=a+q*o;if(e.z>texture2D(td,e.xy*.5+.5).r*2.-1.)hi=o;else lo=o;}
            vec3 e=a+q*hi;vec2 u=e.xy*.5+.5;float ze=duz(texture2D(td,u).r*2.-1.);vec4 h=texture2D(t,u);if(duz(e.z)-ze<.5+ze*.03&&h.a<1.02){C=h.rgb;vec2 f=smoothstep(vec2(0.),vec2(.10,.06),min(u,1.-u));iy=f.x*f.y;break;}}
          s0=s;}
        // hiçbir şeye çarpmadı: baktığı yön ekrandaysa oradaki gök
        if(iy==0.){vec4 H=vp*vec4(R,0.);if(H.w>0.){vec2 u=H.xy/H.w*.5+.5;if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))&&texture2D(td,u).r>=1.){C=texture2D(t,u).rgb;vec2 f=smoothstep(vec2(0.),vec2(.10,.12),min(u,1.-u));iy=f.x*f.y;}}}
        gl_FragColor=vec4(min(C,vec3(6.)),1.)*k*iy;}`,{ADIM:n})}
  boy(w,h){if(w===this.w&&h===this.h)return;this.w=w;this.h=h;this.sil();const f=(n,ek)=>new THREE.WebGLRenderTarget(Math.max(2,Math.round(w/n)),Math.max(2,Math.round(h/n)),{type:THREE.HalfFloatType,depthBuffer:false,...ek}),rg={format:THREE.RGFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter};this.K=[f(2,rg),f(2,rg)];this.R=[f(4),f(4)];this.L=[f(4),f(4)];this.Y=f(2)}
  /** gölgelendiricileri baştan derler: ilk yağmurda ya da göle gelince takılmaz */
  derle(p){const k=this.k;if(p.lite||!k.y||!p.w)return;this.boy(p.w,p.h);const s=new THREE.Scene(),g=new THREE.PlaneGeometry(2,2),c=new THREE.Camera();for(const m of[this.kose(k.g),this.yum,this.maske,this.suz,this.nokta,this.yatay,this.yansima(k.y)]){const q=new THREE.Mesh(g,m);q.frustumCulled=false;s.add(q)}this.ren.setRenderTarget(this.Y);this.ren.compile(s,c);this.ren.setRenderTarget(null);g.dispose()}
  sil(){for(const r of[...(this.K||[]),...(this.R||[]),...(this.L||[]),this.Y])r?.dispose()}
  /** p: Post, sahne p.rt'ye ve parlama p.lv'ye çizilmiş olmalı. Son geçişin değişkenlerini doldurur */
  ciz(p,cam,vp,inv){const u=p.fin.uniforms,k=p.lite?ISIK[0]:this.k;u.kg.value=u.kh.value=u.kl.value=u.ky.value=0;if(!k.g&&!k.h&&!k.l&&!k.y)return;this.boy(p.w,p.h);const td=p.rt.depthTexture;
    if(k.g){const m=this.kose(k.g),q=m.uniforms,e=cam.projectionMatrix.elements;q.td.value=td;q.pr.value.set(1/e[0],1/e[5]);q.px.value.set(1/p.w,1/p.h);p.pass(m,this.K[0]);this.yum.uniforms.t.value=this.K[0].texture;p.pass(this.yum,this.K[1]);u.tg.value=this.K[1].texture;
      const c=U.uSunCol.value;u.kg.value=.55+.45*Math.min(1,Math.max(0,(Math.max(c.r,c.g,c.b)-.6)/1.4))} // gece ve yağmurda daha hafif: karanlık yer okunur kalsın
    if(k.h){const d=this.d.set(U.uSunDir.value.x,U.uSunDir.value.y,U.uSunDir.value.z,0).applyMatrix4(vp),c=U.uSunCol.value,x=d.x/d.w*.5+.5,y=d.y/d.w*.5+.5,dis=Math.max(0,-x,x-1,-y,y-1),g=d.w>0?Math.max(0,1-dis/.35):0,ek=Math.max(c.r,c.g,c.b);
      if(g>0&&ek>.8){const m=this.maske.uniforms,s=this.suz.uniforms;m.td.value=td;m.g.value.set(x,y);m.en.value=p.w/p.h;s.g.value.set(x,y);p.pass(this.maske,this.R[0]);
        for(const[i,b]of[[0,.85],[1,.10]]){s.t.value=this.R[i].texture;s.b.value=b;p.pass(this.suz,this.R[1-i])}
        u.th.value=this.R[0].texture;u.kh.value=g*g;u.hr.value.copy(c).lerp(this.ak.setScalar(ek),.22)}}
    if(k.l){const s=this.yatay.uniforms,n=this.nokta.uniforms;n.t.value=p.lv[1].texture;n.g.value=p.lv[4].texture;p.pass(this.nokta,this.L[0]);[[0,.0022],[1,.0095],[0,.036]].forEach(([i,a])=>{s.t.value=this.L[i].texture;s.s.value=a*.72;p.pass(this.yatay,this.L[1-i])});u.tl.value=this.L[1].texture;u.kl.value=1}
    if(k.y&&(U.uWet.value>.02||SUDA.v)){const m=this.yansima(k.y),q=m.uniforms;q.t.value=p.rt.texture;q.td.value=td;q.inv.value.copy(inv);q.vp.value.copy(vp);q.cam.value.setFromMatrixPosition(cam.matrixWorld);q.px.value.set(1/p.w,1/p.h);p.pass(m,this.Y);u.ty.value=this.Y.texture;u.ky.value=1}}
}
