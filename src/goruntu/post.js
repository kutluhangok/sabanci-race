// Görüntü sonrası işlemler: hareket bulanıklığı, parlama, ton eşleme
import * as THREE from 'three';
import {PHONE} from '../device.js';
import {SUDA} from '../core.js';
import {Isik} from './isik.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post{
  constructor(ren){this.ren=ren;this.samples=4;this.lite=PHONE;this.prev=new THREE.Matrix4();this.first=true;this.blur=1;this.isik=new Isik(ren);
    const dn=this.down=new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},vertexShader:VS,fragmentShader:`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;
      vec3 s(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(40.));return c;}
      void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.)))*.125+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;
       if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*3.5,l);}gl_FragColor=vec4(c,1.);}`,depthTest:false,depthWrite:false});
    this.up=new THREE.ShaderMaterial({uniforms:{t:{value:null},px:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vUv).rgb*.25;
       c+=(texture2D(t,vUv+px*vec2(1.,1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv-px).rgb)*.125;
       c+=(texture2D(t,vUv+px*vec2(1.4,0.)).rgb+texture2D(t,vUv-px*vec2(1.4,0.)).rgb+texture2D(t,vUv+px*vec2(0.,1.4)).rgb+texture2D(t,vUv-px*vec2(0.,1.4)).rgb)*.0625;gl_FragColor=vec4(c,1.);}`,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true});
    this.fin=new THREE.ShaderMaterial({uniforms:{t:{value:null},tb:{value:null},td:{value:null},inv:{value:new THREE.Matrix4()},prev:{value:new THREE.Matrix4()},ex:{value:1},mb:{value:1},time:{value:0},px:{value:new THREE.Vector2()},warm:{value:0},fade:{value:1},rad:{value:0},th:{value:null},tl:{value:null},ty:{value:null},kh:{value:0},kl:{value:0},ky:{value:0},hr:{value:new THREE.Color()}},vertexShader:VS,fragmentShader:`
      varying vec2 vUv;uniform sampler2D t,tb,td,th,tl,ty;uniform float kh,kl,ky;uniform vec3 hr;uniform mat4 inv,prev;uniform float ex,mb,time,warm,fade,rad;uniform vec2 px;
      vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec4 c0=texture2D(t,vUv);vec3 c=c0.rgb;
        if(mb>0.){float d=texture2D(td,vUv).r;vec4 w=inv*vec4(vec3(vUv,d)*2.-1.,1.);w/=w.w;vec4 p=prev*w;vec2 v=(vUv-(p.xy/p.w*.5+.5))*mb;float l=length(v);if(l>.045)v*=.045/l;v*=smoothstep(.0,.5,c0.a);
          if(l>.0008){float j=h(gl_FragCoord.xy+time*61.)-.5;vec4 a=vec4(0.);for(int i=0;i<9;i++){vec4 s=texture2D(t,vUv+v*((float(i)+j)/8.-.5));float k=.02+min(s.a,1.);a+=vec4(min(s.rgb,vec3(30.)),1.)*k;}if(c0.a>.5)c=a.rgb/a.a;}}
        vec3 n=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c0.rgb-n)*.28,-.12,.12),0.);
        if(ky>0.&&c0.a>1.02){vec4 y=vec4(0.);if(c0.a>2.2)y=texture2D(ty,vUv)*.4+(texture2D(ty,vUv+px*vec2(2.,1.5))+texture2D(ty,vUv-px*vec2(2.,1.5))+texture2D(ty,vUv+px*vec2(-2.,1.5))+texture2D(ty,vUv-px*vec2(-2.,1.5)))*.15;else for(int i=-2;i<=2;i++)y+=texture2D(ty,vUv+vec2(0.,float(i)*px.y*3.))*(i==0?.28:i==1||i==-1?.22:.14);c=c*(1.-min(y.a,1.))+y.rgb;}
        c+=texture2D(tb,vUv).rgb*.055;if(kh>0.)c+=hr*texture2D(th,vUv).r*kh*(texture2D(td,vUv).r>=1.?.03:.17);if(kl>0.)c+=texture2D(tl,vUv).rgb*vec3(.55,.8,1.25)*.34;c*=ex;vec2 q=vUv-.5;c*=1.-dot(q,q)*.62;
        c=aces(c*1.45);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.16);
        c=mix(c,c*vec3(1.04,1.,.95)+vec3(.012,.004,0.),warm);c+=(h(gl_FragCoord.xy+fract(time)*300.)-.5)*.016;gl_FragColor=vec4(c*fade,1.);}`,depthTest:false,depthWrite:false});
    // küçük çizilen sahneyi büyütür: kenarı koruyan bikübik süzgeç, sonra komşuların sınırını aşmayan keskinleştirme
    this.buyut=new THREE.ShaderMaterial({uniforms:{t:{value:null},sz:{value:new THREE.Vector2()}},vertexShader:VS,fragmentShader:`varying vec2 vUv;uniform sampler2D t;uniform vec2 sz;
      void main(){vec2 p=vUv*sz,c=floor(p-.5)+.5,f=p-c,q=1./sz;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(c+w2/w)*q,a=(c-1.)*q,b=(c+2.)*q;
        vec3 M=texture2D(t,m).rgb,L=texture2D(t,vec2(a.x,m.y)).rgb,R=texture2D(t,vec2(b.x,m.y)).rgb,A=texture2D(t,vec2(m.x,a.y)).rgb,B=texture2D(t,vec2(m.x,b.y)).rgb;
        float k=w.x*w.y,l=w0.x*w.y,r=w3.x*w.y,d=w.x*w0.y,u=w.x*w3.y;vec3 o=(M*k+L*l+R*r+A*d+B*u)/(k+l+r+d+u);
        vec3 lo=min(M,min(min(L,R),min(A,B))),hi=max(M,max(max(L,R),max(A,B)));o+=(o-(L+R+A+B)*.25)*.24;gl_FragColor=vec4(clamp(o,lo,hi),1.);}`,depthTest:false,depthWrite:false});
    this.q=new FullScreenQuad(this.fin);
  }
  /** w,h: sahnenin çizildiği boy; W,H: ekrandaki tuvalin boyu, farklıysa sonda büyütülür */
  setSize(w,h,W=w,H=h){this.w=w;this.h=h;this.ldr?.dispose();this.ldr=w!==W||h!==H?new THREE.WebGLRenderTarget(w,h,{depthBuffer:false}):null;this.rt?.dispose();this.rt?.depthTexture?.dispose();this.lv?.forEach(r=>r.dispose());
    const dt=this.lite?null:new THREE.DepthTexture(w,h,THREE.UnsignedIntType);this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:this.samples,depthTexture:dt});
    this.lv=[];for(let i=0,l=this.lite?2:1,a=w>>l,b=h>>l;i<(this.lite?4:6);i++,a>>=1,b>>=1)this.lv.push(new THREE.WebGLRenderTarget(Math.max(a,2),Math.max(b,2),{type:THREE.HalfFloatType,depthBuffer:false}));this.first=true}
  pass(m,rt){this.q.material=m;this.ren.setRenderTarget(rt);this.q.render(this.ren)}
  render(scene,cam,dt,time){const r=this.ren;r.setRenderTarget(this.rt);SUDA.v=false;r.clear();r.render(scene,cam);const ac=r.autoClear;r.autoClear=false;
    let src=this.rt;this.lv.forEach((l,i)=>{this.down.uniforms.t.value=src.texture;this.down.uniforms.px.value.set(1/src.width,1/src.height);this.down.uniforms.th.value=i?0:1.1;this.pass(this.down,l);src=l});
    const u=this.fin.uniforms,vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(!this.lite)this.isik.ciz(this,cam,vp,u.inv.value.copy(vp).invert());
    for(let i=this.lv.length-1;i>0;i--){const a=this.lv[i],b=this.lv[i-1];this.up.uniforms.t.value=a.texture;this.up.uniforms.px.value.set(1/a.width,1/a.height);this.pass(this.up,b)}
    u.t.value=this.rt.texture;u.tb.value=this.lv[0].texture;u.td.value=this.rt.depthTexture;u.inv.value.copy(vp).invert();u.prev.value.copy(this.first?vp:this.prev);u.mb.value=this.lite||this.first||!this.blur?0:this.blur*Math.min(1.6,(1/60)/Math.max(dt,.004))*.9;u.time.value=time%10;u.px.value.set(1/this.w,1/this.h);
    this.pass(this.fin,this.ldr);if(this.ldr){this.buyut.uniforms.t.value=this.ldr.texture;this.buyut.uniforms.sz.value.set(this.w,this.h);this.pass(this.buyut,null)}r.autoClear=ac;this.prev.copy(vp);this.first=false}
}
