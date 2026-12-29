// Çizim yükü: ekranda birkaç piksel kalan nesneleri gizler (far: kaliteye göre mesafe çarpanı), telefonda ve "Hızlı"da sabit
// gölgeleri uzak gölge haritasına bırakır. Yalnız telefonda: görünmeyen tabelaların dokusu boşalır, örgüler bellekten silinir.
import * as THREE from 'three';
import {LAZY,U} from '../core.js';
/** malzemeye göre en uzak görünme mesafesi (m) */
const FAR={curb:95,mark:170,prop:230,glass:420,hedge:260,gobek:260,gobekC:36,room:90,walk:320,pave:320,pitch:420};
const V=new THREE.Vector3();
export class Lite{
  constructor(ren,scene,w){this.s=scene;this.L=[];this.t=0;w.sky.lite=this;this.scan();this.far=1}
  /** sabit örgüleri bir kez listele */
  scan(){this.L.length=0;this.s.updateMatrixWorld();this.s.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.frustumCulled)return;for(let q=o;q;q=q.parent)if(q.userData.dyn)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere,c=V.copy(b.center).applyMatrix4(o.matrixWorld),r=b.radius*o.matrixWorld.getMaxScaleOnAxis();if(!(r>0))return;
      const k=(o.material.customProgramCacheKey?.()||'').replace(/Mesh.*$/,''),tx=[];for(const n of['map','emissiveMap'])if(LAZY.has(o.material[n])&&!tx.includes(o.material[n]))tx.push(o.material[n]);
      this.L.push({o,x:c.x,y:c.y,z:c.z,r,m:Math.min(FAR[k]??1e9,Math.max(38,r*62)),tx,on:1})})}
  /** kameraya göre göster / gizle; katman kullanır, oyunun kendi görünürlük ayarına karışmaz */
  update(cam,force){const p=cam.position;if(!force&&this.p&&this.p.distanceToSquared(p)<9&&this.fv===this.far)return;(this.p??=new THREE.Vector3).copy(p);this.fv=this.far;const now=++this.t;
    for(const q of this.L){const d=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)-q.r,on=d<q.m*this.far*(q.on?1.08:1);if(on!==!!q.on||force){q.on=on?1:0;q.o.layers.mask=on?1:2}if(on)for(const t of q.tx)t.userData.seen=now}
    // uzun süredir görünmeyen tabela ve afişlerin dokusu ekran kartından silinir; yaklaşınca yeniden çizilir
    let n=0;for(const t of LAZY)if(t.userData.up){n+=t.userData.px;if(t.userData.seen!==undefined&&now-t.userData.seen>40&&n>12e6){t.userData.up=0;t.dispose()}}}
  /** uzak gölge haritası çizilmeden önce: her şey görünür ve gölge verir */
  before(cam){cam.layers.enable(1);this.geri()}
  geri(){for(const o of this.cast||[])o.castShadow=true;this.cast=[]}
  /** kalite: sabit gölgeler yalnız uzak haritadan mı gelsin */
  sabit(v){this.geri();this.sb=v;U.uSabit.value=v;this.after()}
  /** sonra: sabit cisimler yakın gölgeye girmez, yalnız araçlar ve insanlar girer */
  after(){if(!this.sb)return;this.cast=[];this.s.traverse(o=>{if(!o.isMesh||!o.castShadow||o.userData.yik)return;if(!o.userData.tree)for(let q=o;q;q=q.parent)if(q.userData.dyn)return;this.cast.push(o);o.castShadow=false})}
  /** yükleme bitince: normal ve renkleri küçült, ekran kartına giden dizileri bırak */
  pack(){const seen=new Set();this.s.traverse(o=>{const g=o.geometry;if(!g||seen.has(g)||!(o.isMesh)||g.isInstancedBufferGeometry)return;seen.add(g);let dyn=false;for(let q=o;q;q=q.parent)if(q.userData.dyn)dyn=true;if(dyn||o.isInstancedMesh)return;if(!g.boundingSphere)g.computeBoundingSphere();
      const n=g.attributes.normal,c=g.attributes.color;if(n?.array instanceof Float32Array&&!n.isInterleavedBufferAttribute){const a=new Int8Array(n.count*4);for(let i=0;i<n.count;i++){a[i*4]=n.array[i*3]*127;a[i*4+1]=n.array[i*3+1]*127;a[i*4+2]=n.array[i*3+2]*127}g.setAttribute('normal',new THREE.BufferAttribute(a,4,true))}
      if(c?.array instanceof Float32Array&&c.itemSize===4&&typeof Float16Array!=='undefined'){g.setAttribute('color',new THREE.BufferAttribute(new Float16Array(c.array),4))}
      const free=function(){this.array=new this.array.constructor(0)};for(const k in g.attributes){const a=g.attributes[k];if(a.isBufferAttribute&&!a.isInstancedBufferAttribute)a.onUpload(free)}})}
}
