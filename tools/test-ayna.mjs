// Suda düzlemsel yansıma (src/goruntu/ayna.js): hangi suyun aynalandığı ve ayna kamerasının doğruluğu. Çizim gerekmez.
import * as THREE from 'three';
import {alan,aynala,pay,sec,ufak} from '../src/goruntu/ayna.js';
export function aynaTest(ok,camp){
  console.log('Suda yansıma');
  const L=camp.water.map(l=>{const P=l.p.map(q=>[q[0],-q[1]]),x=P.map(q=>q[0]),z=P.map(q=>q[1]);return{y:l.y,alan:alan(P),b:[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]}}),[G]=L,S=L[4],orta=l=>[(l.b[0]+l.b[1])/2,(l.b[2]+l.b[3])/2];
  const p=(l,h,dx=0)=>({x:orta(l)[0]+dx,y:l.y+h,z:orta(l)[1]});
  ok(sec(L,p(G,2))===G,'göl kıyısı','büyük göl aynalanır');
  ok(sec([G,S],p(S,2))===S,'gölet başı','yakındaki gölet uzaktaki göle üstün');
  ok(sec([G],p(G,-1))===null&&sec([G],p(G,2,5000))===null&&sec([],p(G,2))===null,'aynasız','suyun altından, çok uzaktan ve su yokken ayna çizilmez');
  {// iki suyun eşitlendiği yerde seçim, geçen karedekinde kalır
    const a={y:0,alan:100,b:[-20,-10,-5,5]},b={y:0,alan:100,b:[10,20,-5,5]},q={x:.2,y:2,z:0};ok(pay(b,q.x,q.y,q.z)>pay(a,q.x,q.y,q.z)&&sec([a,b],q,a)===a&&sec([a,b],{...q,x:8},a)===b,'seçim','iki su arasında gidip gelmez, belirgin farkta değişir')}
  ok(ufak(100,3)&&!ufak(20,3)&&!ufak(900,12),'eleme','yalnız uzaktaki küçük parça elenir, bina elenmez');
  // sudaki görüntü, cismin su altındaki eşinin göründüğü yere düşmeli
  const y=2.93,c=new THREE.PerspectiveCamera(62,1.9,.14,9000),m=new THREE.PerspectiveCamera,a=new THREE.Vector3,b=new THREE.Vector3;let hata=0,kes=true;
  for(const[e,h]of[[[3,y+2,5],[60,y-1,-40]],[[-8,y+14,2],[-9,y,-30]],[[0,y+1.2,0],[-50,y+6,20]]]){c.position.set(...e);c.lookAt(...h);c.updateMatrixWorld();aynala(m,c,y,1);
    const yon=c.getWorldDirection(new THREE.Vector3);for(const[d,u]of[[4,.3],[20,3],[90,12],[600,40]]){const x=e[0]+yon.x*d+.1*d*yon.z,z=e[2]+yon.z*d-.1*d*yon.x;a.set(x,2*y-(y+u),z).project(c);b.set(x,y+u,z).project(m);hata=Math.max(hata,Math.abs(Math.abs(a.x)-Math.abs(b.x)),Math.abs(Math.abs(a.y)-Math.abs(b.y)));
      if(!(b.z>-1&&b.z<=1))kes=false;b.set(x,y-.5,z).project(m);if(b.z>-1)kes=false}}
  ok(hata<1e-4,'ayna kamerası',`görüntü yerinde, en büyük sapma ${hata.toExponential(1)}`);ok(kes,'kesme düzlemi','suyun üstü çizilir, altı çizilmez');
}
