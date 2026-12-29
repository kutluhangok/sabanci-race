// Lastik izleri ve gerçek zamanlı araç yansımaları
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
/** Her karede küpün bir yüzünü çizen araç yansıması */
export class LiveCube{
  constructor(ren,size=160){this.ren=ren;this.rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearMipmapLinearFilter});this.c=new THREE.CubeCamera(.4,140,this.rt);this.c.coordinateSystem=ren.coordinateSystem;this.c.updateCoordinateSystem();this.f=0;this.empty=new THREE.WebGLCubeRenderTarget(1);U.tCube.value=this.rt.texture}
  update(scene,pos,hide,faces=1){if(!this.kucuk){this.kucuk=[];scene.traverse(o=>{if(o.isMesh&&/^(person|hedge|prop|curb|mark|fence|glow|gobek)$/.test((o.material.customProgramCacheKey?.()||'').replace(/Mesh.*$/,'')))this.kucuk.push(o)})}hide=hide.concat(this.kucuk);const r=this.ren,v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);this.c.position.copy(pos);this.c.position.y+=.75;this.c.updateMatrixWorld();const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;U.tCube.value=this.empty.texture; // küp kendini okumasın
    for(let k=0;k<faces;k++){this.rt.texture.generateMipmaps=this.f===5;r.setRenderTarget(this.rt,this.f);r.clear();r.render(scene,this.c.children[this.f]);this.f=(this.f+1)%6}
    r.setRenderTarget(null);U.tCube.value=this.rt.texture;r.shadowMap.autoUpdate=au;hide.forEach((o,i)=>o.visible=v[i])}
}
