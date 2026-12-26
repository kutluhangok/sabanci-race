// Yeni mekânların ortak küçük yardımcıları: çerçeve, yazılı yüz, ortak rastgele diziye dokunmadan kişi ekleme
import * as THREE from 'three';
import {rng,canvasTex} from '../core.js';
import {prism} from './landmarks.js';
/** (x doğu, y kuzey) noktasında a yönüne dönük çerçeve: u ileri, v sola, z yukarı */
export function cer(G,x,y,a,h){const c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[x+u*c-v*s,y+u*s+v*c];return{x,y,a,h,at,
  box:(u,z,v,su,sh,sv,cl,r=0)=>{const p=at(u,v);G.box(p[0],h+z,-p[1],su,sh,sv,a+r,cl)},
  sil:(u,z0,v,z1,r0,r1,cl,n=16)=>{const p=at(u,v);prism(G,p[0],p[1],h+z0,h+z1,r0,r1,n,0,cl)},
  /** çerçevedeki noktanın sahnedeki yeri */
  p3:(u,z,v)=>{const p=at(u,v);return new THREE.Vector3(p[0],h+z,-p[1])}}}
/** dik duran resimli yüz: n yönüne bakar */
export function levha(g,[x,y],h,yon,w,H,px,ciz,em=.15){const t=canvasTex(px,Math.round(px*H/w),ciz),q=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:em}));q.position.set(x,h,-y);q.rotation.y=yon+Math.PI/2;q.updateMatrix();q.matrixAutoUpdate=false;g.add(q);return q}
export const F='"Avenir Next","Helvetica Neue",Arial';
export const yazi=(g,t,x,y,s,c='#fff',k=700,al='left')=>{g.fillStyle=c;g.font=`${k} ${s}px ${F}`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
/** kişi eklerken ortak sayı dizisi ve kadın erkek dengesi değişmesin: başkalarının yeri ve kıyafeti kaymaz */
export const ayri=(C,t,f)=>{const e=C.r,b=C.bal;C.r=rng(t);try{return f(C.r)}finally{C.r=e;C.bal=b}};
