// Sabancı Motorsports: araca uygulanan basit modifiyeler. Her araç için ayrı saklanır, kısa bir metin olarak ağdan da gönderilir.
import * as THREE from 'three';
import {patch,canvasTex,clamp} from '../core.js';
const STD=null;
export const COLORS=[['Fabrika',STD],['Kırmızı',0xb01116],['Turuncu',0xe2570c],['Sarı',0xe3b505],['Yeşil',0x0f6b3a],['Turkuaz',0x0a8f96],['Mavi',0x1450b4],['Mor',0x4c1d86],['Pembe',0xd8407f],['Beyaz',0xf0f1ef],['Gümüş',0x9aa0a4],['Mat siyah',0x0c0d0f]];
export const RIMS=[['Fabrika',null],['Siyah',[.035,.035,.038,.8]],['Altın',[.72,.47,.13,1]],['Bronz',[.36,.20,.10,1]],['Beyaz',[.86,.86,.85,.5]],['Kırmızı',[.62,.03,.03,.7]]];
export const STRIPES=[['Yok',null],['Beyaz',0xf2f2f0],['Siyah',0x0a0a0b],['Kırmızı',0xc01018]];
export const NEON=[['Kapalı',null],['Mavi',[.08,.35,1]],['Mor',[.65,.08,1]],['Yeşil',[.08,1,.25]],['Kırmızı',[1,.06,.05]],['Buz beyazı',[.75,.9,1]]];
export const WINGS=[['Fabrika'],['Dudak'],['Yarış kanadı']],HEIGHT=[['Fabrika'],['3 cm alçak'],['5 cm alçak']],ENGINE=[['Fabrika'],['Yazılım, +%12'],['Turbo, +%25']],TYRES=[['Fabrika'],['Spor'],['Yarı slick']];
/** [anahtar, başlık, seçenekler, tür] ; sıra kayıttaki basamak sırasıdır */
export const PARTS=[['c','Boya',COLORS,'sw'],['s','Şerit',STRIPES,'sw'],['r','Jant',RIMS,'sw'],['w','Spoyler',WINGS],['h','Süspansiyon',HEIGHT],['n','Neon',NEON,'sw'],['e','Motor',ENGINE],['t','Lastik',TYRES]];
const D='0123456789abcdef';
export const none=()=>Object.fromEntries(PARTS.map(p=>[p[0],0]));
export const encode=t=>PARTS.map(([k])=>D[t[k]||0]).join('');
export const decode=s=>{const t=none();if(/^[0-9a-f]{8}$/.test(s||''))PARTS.forEach(([k,,L],i)=>t[k]=clamp(D.indexOf(s[i]),0,L.length-1));return t};
export const plain=t=>PARTS.every(([k])=>!t[k]);
/** modifiyeli araç değerleri */
export const spec=(s,t)=>({...s,hp:Math.round(s.hp*[1,1.12,1.25][t.e]),tq:Math.round(s.tq*[1,1.12,1.25][t.e]),mu:+(s.mu+[0,.035,.075][t.t]+[0,.01,.02][t.h]).toFixed(3),drag:s.drag+(t.w===2?.015:0),bal:s.bal+(t.w===2?.012:0)});
let NT;const neonTex=()=>NT??=canvasTex(128,64,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.abs(x/w*2-1),v=Math.abs(y/h*2-1),q=Math.max(0,1-Math.max(0,Math.hypot(Math.max(0,u-.62)/.38,Math.max(0,v-.42)/.58)));const k=(y*w+x)*4,c=q*q*(.35+.65*Math.max(u>.55?1:.0,v>.40?1:.45))*255;d.data[k]=d.data[k+1]=d.data[k+2]=c;d.data[k+3]=255}g.putImageData(d,0,0)});
/** görünür parçalar; buildCar sonucuna eklenir */
export function dress(v,B,t,{hero=false}={}){const D=v.D,f=B.f,still=m=>patch(m,{key:'still',f:[['#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,.1);']]});v.low=[0,.03,.05][t.h];const st=STRIPES[t.s][1];if(st!==null)v.u.uStripe.value.set(new THREE.Color(st).r,new THREE.Color(st).g,new THREE.Color(st).b,1);
  if(t.c===11){v.paint.clearcoat=.12;v.paint.roughness=.62;v.paint.metalness=.2}
  const mk=(g,m)=>{const q=new THREE.Mesh(g,m);q.castShadow=hero;q.userData.dyn=1;v.chassis.add(q);return q};
  if(t.w){const hatch=D.ty&&D.ty!=='sedan',x0=hatch?D.rwin[0]-.02:D.rear+(t.w===2?.24:.10),y0=f.T(x0),W=t.w===2?1.52:hatch?1.10:1.34,sh=new THREE.Shape((t.w===2?[[-.17,.055],[-.13,.075],[.02,.05],[.13,.012],[.13,-.004],[.0,.014],[-.13,.035]]:[[-.13,.050],[-.10,.062],[.02,.036],[.12,-.004],[.08,-.030],[-.09,-.010]]).map(p=>new THREE.Vector2(...p)));
    const g=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,steps:1}),m=still(new THREE.MeshPhysicalMaterial({color:0x0b0b0c,roughness:.32,clearcoat:.9}));const h=t.w===2?(hatch?.13:.24):0,w=mk(g,m);w.position.set(x0,y0+h+.012,-W/2);
    if(t.w===2){const m2=still(new THREE.MeshStandardMaterial({color:0x111113,roughness:.45,metalness:.5}));for(const s of[1,-1]){const p=mk(new THREE.BoxGeometry(.13,h+.06,.016),m2);p.position.set(x0+.02,y0+h/2,s*.44);const e=mk(new THREE.BoxGeometry(.34,.15,.014),m2);e.position.set(x0-.02,y0+h+.03,s*W/2)}}}
  if(t.n){const c=NEON[t.n][1],g=new THREE.PlaneGeometry(D.front-D.rear+.9,2.75);g.rotateX(-Math.PI/2);const m=patch(new THREE.MeshBasicMaterial({map:neonTex(),color:new THREE.Color(...c),transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}),{key:'neon',f:[['#include <common>','#include <common>\nuniform float uLit;'],['#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.35,1.5,uLit);']]});const q=new THREE.Mesh(g,m);q.position.y=.045;q.renderOrder=3;q.userData.dyn=1;v.group.add(q)}
  return v}
