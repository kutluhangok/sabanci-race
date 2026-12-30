// Blender'da Street View'a bakılarak modellenen bina dış cepheleri. Oyunun kendi ürettiği cephenin yerine geçer.
// Bina kendi dosyasından gelir (public/m/bina/<ad>.z, npm run bina <ad> yazar); dosyası yoksa public/m/bina.z içindeki eski hâli kullanılır.
// Kapı ve vitrin boşluklarını, dokuları ve camı oyunun ortak yolu verir (buildings.js). ?harita=eski: hiçbiri, ?harita=yeni: hazır olmayanlar da.
import BINALAR from 'virtual:binalar'; // tools/binalar.mjs
import {unzip} from '../device.js';
import {MALZEME as M,coz} from './bina-oku.js';
/** açık: herkes görür. Yeni parça önce false ile eklenir, ?harita=yeni ile karşılaştırılır */
export const PARCA={yurt:true,akademik:true,merkez:true,gecit:true,kendi:true,arac:true,bitki:true,yol:true};
const SEC=new URLSearchParams(globalThis.location?.search||'').get('harita');
export const acik=p=>SEC==='eski'?false:SEC==='yeni'||!!PARCA[p];
/** kenarı (ic/ortak.js edge) duvara dik d metre içeri alır; t ölçüsü aynı kalır */
export const icerde=(e,d)=>{const a=e.at(0,d),b=e.at(e.l,d);return{...e,a,b,at:(t,v=0)=>e.at(t,v+d)}};
/** bina sırası -> kur({W,G,gh}), dönüşü tabelanın asılacağı duvar üstü (yoksa undefined). gecit: binalar arası sütunlu çatılar [{kur,sutun}], ek: haritada olmayan yapılar [{kur,P,c,ic}] */
let sozu=null,B=null;
/** plan (interiors.js) ve çizim aynı sonucu kullanır; dosya inmezse ikisi de eski binaya göre kurulur */
export const yeniBinalar=()=>sozu??=yukleBina().then(m=>B=m);
/** bina yeni cepheyle mi: {ic: çarpışma halkaları, ayak: sütunlar, dz(gh): zemin farkı} ya da undefined */
export const yeniBilgi=i=>B?.get(i)?.bilgi;
async function yukleBina(){
  const out=new Map(),[eski,...kendi]=await Promise.all([unzip('m/bina.z'),...Object.entries(BINALAR).map(([ad,o])=>unzip(`m/bina/${ad}.z?${o}`))]);
  for(const buf of[eski,...kendi])if(buf)ekle(out,coz(buf)); // sonra gelen aynı binanın yerine geçer
  return out;
}
function ekle(out,{J,V,C,F,bas}){
  const{nv,nf,nc}=J;
  J.b.forEach((b,bi)=>{const fman=b.t===31.3;if(!acik(b.p)&&!fman)return;/* FMAN'ın iç katları mutlak kotta: cephesi kaymaz, eskisi seçilemez */const fark=gh=>{if(fman)return 0;const D=b.P.map((p,i)=>gh(p)-b.y[i]).sort((a,c)=>a-c);return D[D.length>>1]};const kur=({W,G,gh})=>{
    // iki haritanın zemini yol kenarlarında birkaç santim ayrılır: köşelerdeki ortanca fark kadar kaydır
    const dz=fark(gh),yer=Math.min(...b.P.map(gh));let v=bas[bi];
    for(let i=b.f[0];i<b.f[0]+b.f[1];i++){const c=M[J.mat[F[i]]],k=F[nf+i],P=[];for(let j=0;j<k;j++,v++)P.push([b.c[0]+V[v]/50,V[2*nv+v]/50+dz,-(b.c[1]+V[nv+v]/50)]);
      let x=0,y=0,z=0;for(let j=0;j<k;j++){const a=P[j],q=P[(j+1)%k];x+=(a[1]-q[1])*(a[2]+q[2]);y+=(a[2]-q[2])*(a[0]+q[0]);z+=(a[0]-q[0])*(a[1]+q[1])}const l=Math.hypot(x,y,z);if(l<1e-5)continue;x/=l;y/=l;z/=l;
      const h=Math.hypot(x,z),dik=h>.1,tx=dik?z/h:1,tz=dik?-x/h:0,uv=Math.abs(y)>.95?p=>[p[0],p[2]]:c[3]===3?p=>[p[0]*tx+p[2]*tz,(p[1]-yer)/Math.max(h,.2)]:p=>[p[0]*tx+p[2]*tz,p[1]-yer];if(k===4&&dik&&J.mat[F[i]]==='Cam'){const w=Math.hypot(P[1][0]-P[0][0],P[1][2]-P[0][2]),H=P[2][1]-P[1][1];if(w>.1&&H>.1){G.quad(...P,[x,y,z],[[0,0],[w,0],[w,H],[0,H]],[w,H,.3,w]);continue}}W.poly(P,[x,y,z],uv,c)}
    for(let i=b.g[0];i<b.g[0]+b.g[1];i++){const q=k=>C[k*nc+i],a=q(3)/5000,w=q(4)/100,h=q(5)/100,X=b.c[0]+q(0)/50,Y=b.c[1]+q(1)/50,y=q(2)/50+dz,ca=Math.cos(a),sa=Math.sin(a),p=(u,z)=>[X+u*ca+sa*.04,z,-(Y+u*sa-ca*.04)];
      G.quad(p(-w/2,y),p(w/2,y),p(w/2,y+h),p(-w/2,y+h),[sa,0,ca],[[0,0],[w,0],[w,h],[0,h]],[w,h,(Math.abs(Math.sin((i+(b.r||0))*12.9898))*43758.5453)%1,q(6)/100])}return b.t&&b.t+dz};if(b.b===-2)(out.ek??=[]).push({kur,P:b.P,c:b.c,ic:b.ic});else if(b.b<0){const L=out.gecit??=[],i=L.findIndex(q=>Math.hypot(q.c[0]-b.c[0],q.c[1]-b.c[1])<8),q={kur,sutun:b.P,c:b.c};i<0?L.push(q):L[i]=q}else{kur.bilgi={ic:b.ic,ayak:b.ayak,dz:fark};out.set(b.b,kur)}});
}
