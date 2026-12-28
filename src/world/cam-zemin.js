// Üniversite Merkezi'nin üst meydanı: pergolanın altındaki cam tuğla döşeme ve önündeki mazgal (Street View, 2014).
// Altından iki binayı bağlayan geçit geçer, gece camdan ışığı sızar. Yürünen kot meydanınkiyle aynıdır, bu yalnız kaplama.
import * as THREE from 'three';
import {patch} from '../core.js';
/** köşeler [doğu, kuzey]: ilk ikisi mazgal kenarı. Uçları iki binanın duvarına girer. Kot: umKot (tools/build-map.py) */
const P=[[120.3,15.5],[119.75,25.1],[114.55,24.8],[114.55,13.4]],KOT=32.35,MAZGAL=.26;

export function camZemin(scene){
  const[A,B]=P,l=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[u[1],-u[0]],D=[...[0,l].map(t=>[A[0]+u[0]*t+n[0]*MAZGAL,A[1]+u[1]*t+n[1]*MAZGAL]),...P.slice(1),A];
  const g=new THREE.BufferGeometry(),f=(a,d)=>g.setAttribute(a,new THREE.Float32BufferAttribute(d,a==='aM'?2:3));
  f('position',D.flatMap(q=>[q[0],KOT+.055,-q[1]]));f('normal',D.flatMap(()=>[0,1,0]));f('aM',D.flatMap(q=>[(q[0]-A[0])*n[0]+(q[1]-A[1])*n[1],(q[0]-A[0])*u[0]+(q[1]-A[1])*u[1]]));
  g.setIndex([0,1,2,0,2,5,5,2,3,5,3,4]);
  const m=patch(new THREE.MeshStandardMaterial({roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'camzemin',
    v:[['#include <common>','#include <common>\nattribute vec2 aM; varying vec2 vM;'],['#include <begin_vertex>','#include <begin_vertex>\nvM=aM;']],
    f:[['#include <common>','#include <common>\nvarying vec2 vM; uniform sampler2D tNoise; uniform float uWet; float gCam=0.;'],
      // vM.x: mazgalın iç kenarına uzaklık (cam eksi, mazgal artı). 20 cm'lik cam tuğlalar beşerli, aralarında 20 cm beton kiriş
      ['#include <map_fragment>',`vec2 fm=fwidth(vM)+1e-4,q=abs(fract((vM-.1)/.2)-.5)*.2,k=abs(fract(vM/1.2)-.5)*1.2; vec2 cq=1.-smoothstep(.086-fm,.086+fm,q),ck=1.-smoothstep(.5-fm,.5+fm,k); float uz=smoothstep(.06,.2,max(fm.x,fm.y));
       gCam=mix(cq.x*cq.y,.74,uz)*ck.x*ck.y*(1.-step(0.,vM.x)); float nn=texture2D(tNoise,vM/5.3).r,tk=texture2D(tNoise,floor((vM-.1)/.2)*.37).b;
       vec3 cz=mix(vec3(.33,.32,.30)*(.8+.4*nn),vec3(.150,.190,.178)*(.75+.3*tk+.35*nn),gCam); float iz=mix(smoothstep(.012-fm.y,.012+fm.y,abs(fract(vM.y/.05)-.5)*.05),.5,smoothstep(.015,.05,fm.y));
       diffuseColor.rgb=mix(cz,mix(vec3(.02),vec3(.17,.17,.18),iz),step(0.,vM.x))*(1.-.3*uWet);`],
      ['#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.85,.4,uWet),.22,gCam);'],
      ['#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gCam*uLit*vec3(.15,.135,.085);']]});
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;me.matrixAutoUpdate=false;scene.add(me);
}
