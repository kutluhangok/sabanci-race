// Suda düzlemsel yansıma (masaüstü, Dengeli ve Yüksek): sahne, su yüzeyine göre aynalanmış kameradan yarım boyda bir kez daha çizilir.
// Her karede yalnız bir su, görünenlerin en baskını aynalanır; öbürleri isik.js'teki ekran uzayı yansımada kalır. Doku ground.js'teki su malzemesinde okunur.
import * as THREE from 'three';
import {U,AYNA} from '../core.js';
/** kaliteye göre: b aynanın boyu, sahnenin çizildiği boya oranı (0 kapalı); n kaç karede bir çizildiği */
export const AYNAK=[{b:0,n:1},{b:.5,n:2},{b:.5,n:1}];
const AZ=.004,PAY=1.08,GOMULU=.04; // AZ: bundan küçük görünen su aynalanmaz. PAY: dalga ekranın dışına uzanabilsin diye biraz geniş çizilir. GOMULU: kesme düzlemi yüzeyin bu kadar altında (m), kıyıda boşluk kalmasın
/** suyun görüşte kabaca kapladığı yer (steradyan). l: {y, b:[x0,x1,z0,z1], alan} */
export const pay=(l,x,y,z)=>{const h=y-l.y,dx=Math.max(l.b[0]-x,0,x-l.b[1]),dz=Math.max(l.b[2]-z,0,z-l.b[3]);return h<.05?0:h*l.alan/Math.pow(dx*dx+dz*dz+h*h,1.5)};
/** aynalanacak su ya da null. eski: geçen karedeki; iki su birbirine yakınken gidip gelmesin */
export const sec=(L,p,eski)=>{let e=null,n=AZ;for(const l of L){const k=pay(l,p.x,p.y,p.z)*(l===eski?1.3:1);if(k>n){n=k;e=l}}return e};
export const alan=P=>Math.abs(P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0)/2);
/** suda hiç görünmeyenler: yol ve saha gibi düz yerlere ayna kamerası alttan bakar; çim, çizgi ve çit çok ince */
const YOK=/^(road2d?|pave|walk|pitch|curb|mark|fence|grass|wake)$/;
/** uzaktaki küçük parça mı. d: uzaklık, r: yarıçap (m) */
export const ufak=(d,r)=>r<8&&r<d*.05;
const E=new THREE.Vector3(),B=new THREE.Vector3(),UP=new THREE.Vector3(),N=new THREE.Plane(),Q=new THREE.Vector4(),K=new THREE.Vector4();
/** m: cam'in y yüksekliğindeki yatay aynadaki eşi. İzdüşümün yakın düzlemi su yüzeyidir (Lengyel), suyun altı hiç çizilmez */
export function aynala(m,cam,y,pay=PAY){const e=cam.matrixWorld.elements;E.setFromMatrixPosition(cam.matrixWorld);m.position.set(E.x,2*y-E.y,E.z);
  B.set(E.x-e[8],2*y-E.y+e[9],E.z-e[10]);m.up.copy(UP.set(e[4],-e[5],e[6]));m.lookAt(B);m.updateMatrixWorld();m.far=cam.far;
  const p=m.projectionMatrix.copy(cam.projectionMatrix),q=p.elements;q[0]/=pay;q[5]/=pay;q[8]*=-1;
  N.set(UP.set(0,1,0),-(y-GOMULU)).applyMatrix4(m.matrixWorldInverse);K.set(N.normal.x,N.normal.y,N.normal.z,N.constant);
  Q.set((Math.sign(K.x)+q[8])/q[0],(Math.sign(K.y)+q[9])/q[5],-1,(1+q[10])/q[14]);K.multiplyScalar(2/K.dot(Q));q[2]=K.x;q[6]=K.y;q[10]=K.z+1;q[14]=K.w;m.projectionMatrixInverse.copy(p).invert();return m}
export class Ayna{
  /** L: ground.lakes; her birinde su örgüsü (su) ve aç/kapa değeri (ayna) durur */
  constructor(ren,L){this.ren=ren;this.L=L;this.k=AYNAK[0];this.no=0;this.yer=new THREE.Vector3(1e9,0,0);this.s=null;this.ana=false;this.m=new THREE.PerspectiveCamera;this.F=new THREE.Frustum;this.M=new THREE.Matrix4;const gl=this.gl=ren.getContext();
    for(const l of L){const b=l.b;l.alan=alan(l.P);l.kutu=new THREE.Box3(new THREE.Vector3(b[0],l.y,b[2]),new THREE.Vector3(b[1],l.y,b[3]));l.gor=true;l.ic=false;
      // önü kapalı su için sahne boşuna ikinci kez çizilmesin: ekran kartına "bir noktası göründü mü" diye sorulur, cevap bir iki kare sonra gelir
      const o=l.su.onBeforeRender;l.su.onBeforeRender=()=>{o();if(!this.ana||l.bek||!this.k.b)return;gl.beginQuery(gl.ANY_SAMPLES_PASSED,l.q??=gl.createQuery());l.bek=1};
      l.su.onAfterRender=()=>{if(l.bek===1){gl.endQuery(gl.ANY_SAMPLES_PASSED);l.bek=2}}}}
  boy(w,h){w=Math.max(2,Math.round(w*this.k.b));h=Math.max(2,Math.round(h*this.k.b));if(this.rt?.width===w&&this.rt.height===h)return;this.sil();
    // örnek sayısı 2: yaprakların kenarı ancak çok örnekli hedefte kesilir
    this.rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:2,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});AYNA.t.value=this.rt.texture;AYNA.d.value=this.rt.depthTexture}
  sil(){this.rt?.depthTexture.dispose();this.rt?.dispose();this.rt=null;AYNA.t.value=AYNA.d.value=null}
  /** bu karede hangi su. ilk: kamera sıçradı, görünürlük cevabı beklenmez */
  bul(cam,ilk){const gl=this.gl;this.F.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    return sec(this.L.filter(l=>{if(l.bek===2&&gl.getQueryParameter(l.q,gl.QUERY_RESULT_AVAILABLE)){l.gor=!!gl.getQueryParameter(l.q,gl.QUERY_RESULT);l.bek=0}
      const ic=this.F.intersectsBox(l.kutu);if(ilk||ic&&!l.ic)l.gor=true;l.ic=ic;return ic&&l.gor}),E.setFromMatrixPosition(cam.matrixWorld),this.s)}
  /** kalite değişti */
  ayar(k){this.k=k;if(!k.b)this.sil()}
  /** suda görünmeyecekler; kamera 6 m gidince yenilenir. S: lite.L */
  gizli(scene,S){const p=E.setFromMatrixPosition(this.m.matrixWorld);if(this.G&&this.yer.distanceToSquared(p)<36)return this.G;this.yer.copy(p);
    if(!this.duz){this.duz=this.L.map(l=>l.su);scene.traverse(o=>{if(o.isPoints&&o.material.uniforms?.h/* taneler boyunu ekranın yüksekliğinden alır, yarım boyda iki kat büyür */||o.isMesh&&YOK.test((o.material.customProgramCacheKey?.()||'').replace(/Mesh.*$/,'')))this.duz.push(o)})}
    return this.G=[...new Set([...this.duz,...S.filter(q=>ufak(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z),q.r)).map(q=>q.o)])]}
  /** post.render'dan önce çağrılır. w,h: sahnenin çizildiği boy; gizle: suda görünmeyecek öbür örgüler; S: sabit örgülerin listesi (lite.L); ilk: kamera sıçradı */
  ciz(scene,cam,w,h,gizle,S,ilk){const e=this.s,s=this.s=this.k.b?this.bul(cam,ilk):null;for(const l of this.L)l.ayna.value=l===s?1:0;AYNA.y.value=s?s.y:-1e9;if(!s)return;const rt=this.rt;this.boy(w,h);
    if(s===e&&rt===this.rt&&!ilk&&++this.no%this.k.n)return; // ara karede eski görüntü, çizildiği kameranın matrisiyle okunur: duran şeyler kaymaz
    const m=aynala(this.m,cam,s.y),H=[...gizle,...this.gizli(scene,S)],v=H.map(o=>o.visible),r=this.ren,au=r.shadowMap.autoUpdate,sb=U.uSabit.value;
    H.forEach(o=>o.visible=false);r.shadowMap.autoUpdate=false;U.uSabit.value=1; // gölge yeniden çizilmez: sabitler hazır haritadan, araç ve insan geçen kareden
    AYNA.m.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);AYNA.i.value.copy(AYNA.m.value).invert();
    r.setRenderTarget(this.rt);r.clear();r.render(scene,m);r.setRenderTarget(null);
    U.uSabit.value=sb;r.shadowMap.autoUpdate=au;H.forEach((o,i)=>o.visible=v[i])}
}
