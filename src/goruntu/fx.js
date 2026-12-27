// Lastik izleri, duman ve gerçek zamanlı araç yansımaları
import * as THREE from 'three';
import {U,patch} from '../core.js';
export class Skids{
  constructor(scene,cap=2400){this.cap=cap;this.i=0;const g=this.g=new THREE.BufferGeometry();this.p=new Float32Array(cap*12);this.a=new Float32Array(cap*4);const I=[];for(let i=0;i<cap;i++){const k=i*4;I.push(k,k+1,k+2,k+1,k+3,k+2)}
    g.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('al',new THREE.BufferAttribute(this.a,1).setUsage(THREE.DynamicDrawUsage));g.setIndex(I);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.012,.012,.013,a);}',blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
    const me=this.mesh=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=1;scene.add(me);this.last=new Map()}
  add(key,x,y,z,dx,dz,al,w=.11){const L=this.last.get(key),q=[x-dz*w,y+.012,z+dx*w,x+dz*w,y+.012,z-dx*w,al];if(al<=.02){this.last.delete(key);return}if(L){const d=Math.hypot(x-(L[0]+L[3])/2,z-(L[2]+L[5])/2);if(d<.22)return;if(d<3){const i=this.i++%this.cap;this.p.set([L[0],L[1],L[2],L[3],L[4],L[5],q[0],q[1],q[2],q[3],q[4],q[5]],i*12);this.a.set([L[6],L[6],al,al],i*4);this.dirty=true}}this.last.set(key,q)}
  flush(){if(this.dirty){this.g.attributes.position.needsUpdate=this.g.attributes.al.needsUpdate=true;this.dirty=false}}
  clear(){this.a.fill(0);this.last.clear();this.dirty=true}
}
export class Smoke{
  constructor(scene,n=320){this.n=n;this.i=0;this.P=new Float32Array(n*3);this.D=new Float32Array(n*4);this.v=[];for(let i=0;i<n;i++)this.v.push({life:0,vx:0,vy:0,vz:0,d:1});const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('d',new THREE.BufferAttribute(this.D,4).setUsage(THREE.DynamicDrawUsage));
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:720},c:{value:new THREE.Color(1,1,1)}},vertexShader:'attribute vec4 d;varying vec4 q;uniform float h;void main(){q=d;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(d.x*h/max(-p.z,.1),420.);}',fragmentShader:'varying vec4 q;uniform vec3 c;float n(vec2 p){return sin(p.x*7.+q.w*9.)*sin(p.y*8.-q.w*5.);}void main(){vec2 u=gl_PointCoord-.5;float r=length(u)*2.;float a=smoothstep(1.,.15,r+.16*n(u*2.));vec3 k=mix(c*.75,vec3(.33,.25,.15)*c,q.z);gl_FragColor=vec4(k,a*q.y);}',blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
    const me=new THREE.Points(g,this.m);me.frustumCulled=false;me.renderOrder=5;scene.add(me)}
  emit(x,y,z,vx,vz,dens,dirt){const i=this.i++%this.n,o=this.v[i];this.P[i*3]=x;this.P[i*3+1]=y+.12;this.P[i*3+2]=z;o.life=1;o.vx=vx*.25+(Math.random()-.5)*1.4;o.vz=vz*.25+(Math.random()-.5)*1.4;o.vy=.5+Math.random()*.7;o.d=dens;this.D[i*4+2]=dirt;this.D[i*4+3]=Math.random()}
  update(dt,h){this.m.uniforms.h.value=h;for(let i=0;i<this.n;i++){const o=this.v[i];if(o.life<=0){this.D[i*4+1]=0;continue}o.life-=dt*.85;const k=1-dt*1.5;o.vx*=k;o.vz*=k;this.P[i*3]+=o.vx*dt;this.P[i*3+1]+=o.vy*dt;this.P[i*3+2]+=o.vz*dt;const t=1-o.life;this.D[i*4]=.5+t*3.2;this.D[i*4+1]=Math.max(0,o.d*Math.min(1,t*8)*o.life*o.life)}this.g.attributes.position.needsUpdate=this.g.attributes.d.needsUpdate=true}
}
/** Her karede küpün bir yüzünü çizen araç yansıması */
export class LiveCube{
  constructor(ren,size=160){this.ren=ren;this.rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter});this.c=new THREE.CubeCamera(.4,140,this.rt);this.c.coordinateSystem=ren.coordinateSystem;this.c.updateCoordinateSystem();this.f=0;this.empty=new THREE.WebGLCubeRenderTarget(1);U.tCube.value=this.rt.texture}
  update(scene,pos,hide,faces=1){if(!this.kucuk){this.kucuk=[];scene.traverse(o=>{if(o.isMesh&&/^(person|hedge|prop|curb|mark|fence|glow|gobek)$/.test((o.material.customProgramCacheKey?.()||'').replace(/Mesh.*$/,'')))this.kucuk.push(o)})}hide=hide.concat(this.kucuk);const r=this.ren,v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);this.c.position.copy(pos);this.c.position.y+=.75;this.c.updateMatrixWorld();const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;U.tCube.value=this.empty.texture; // küp kendini okumasın
    for(let k=0;k<faces;k++){this.rt.texture.generateMipmaps=this.f===5;r.setRenderTarget(this.rt,this.f);r.clear();r.render(scene,this.c.children[this.f]);this.f=(this.f+1)%6}
    r.setRenderTarget(null);U.tCube.value=this.rt.texture;r.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=v[i])}
}
