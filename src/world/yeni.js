// Blender'da Street View'a bakılarak modellenen bina dış cepheleri (public/m/bina.z). Oyunun kendi ürettiği cephenin yerine, parça parça geçer.
// Kapı ve vitrin boşluklarını, dokuları ve camı oyunun ortak yolu verir (buildings.js). ?harita=eski: hiçbiri, ?harita=yeni: hazır olmayanlar da.
import {unzip} from '../device.js';
/** açık: herkes görür. Yeni parça önce false ile eklenir, ?harita=yeni ile karşılaştırılır */
export const PARCA={yurt:true,akademik:true,merkez:true,gecit:true,arac:true,bitki:true,yol:true};
const SEC=new URLSearchParams(globalThis.location?.search||'').get('harita');
export const acik=p=>SEC==='eski'?false:SEC==='yeni'||!!PARCA[p];
// malzeme -> [renk, doku katmanı]: 1 tuğla, 2 sıva, 3 kiremit, 4 düz (buildings.js L)
const M={Tas:[.93,.90,.82,2],Tugla:[1,1,1,1],Siva:[.93,.91,.87,2],Kiremit:[1,1,1,3],Beton:[.62,.61,.58,2],Panel:[.88,.88,.86,2],Celik:[.42,.46,.49,4],Metal:[.55,.57,.58,4],Sacak:[.86,.84,.80,4],Cati:[.44,.43,.41,2],Tavan:[.78,.77,.73,4],Cam:[.10,.17,.22,4],Cam_cati:[.62,.72,.75,4],Denizlik:[.80,.78,.73,4],Korkuluk:[.80,.80,.79,4],Koyu:[.05,.05,.05,4],Tente:[.42,.06,.10,4],Ahsap:[.40,.28,.18,4],Mozaik:[.40,.24,.30,4],Su:[.05,.22,.34,4],Dograma:[.8,.81,.8,4]};
/** kenarı (interiors.js edge) duvara dik d metre içeri alır; t ölçüsü aynı kalır */
export const icerde=(e,d)=>{const a=e.at(0,d),b=e.at(e.l,d);return{...e,a,b,at:(t,v=0)=>e.at(t,v+d)}};
/** bina sırası -> kur({W,G,gh}), dönüşü tabelanın asılacağı duvar üstü (yoksa undefined). gecit: binalar arası sütunlu çatılar [{kur,sutun}] */
let sozu=null,B=null;
/** plan (interiors.js) ve çizim aynı sonucu kullanır; dosya inmezse ikisi de eski binaya göre kurulur */
export const yeniBinalar=()=>sozu??=yukleBina().then(m=>B=m);
/** bina yeni cepheyle mi: {ic: çarpışma halkaları, ayak: sütunlar, dz(gh): zemin farkı} ya da undefined */
export const yeniBilgi=i=>B?.get(i)?.bilgi;
async function yukleBina(){
  const out=new Map();const buf=await unzip('m/bina.z');if(!buf)return out;
  const n=new DataView(buf).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),{nv,nf,nc}=J,o=4+n,V=new Int16Array(buf,o,nv*3),C=new Int16Array(buf,o+nv*6,nc*7),F=new Uint8Array(buf,o+nv*6+nc*14,nf*2);
  let v0=0;const bas=J.b.map(b=>{const s=v0;for(let i=b.f[0];i<b.f[0]+b.f[1];i++)v0+=F[nf+i];return s});
  J.b.forEach((b,bi)=>{const fman=b.t===31.3;if(!acik(b.p)&&!fman)return;/* FMAN'ın iç katları mutlak kotta: cephesi kaymaz, eskisi seçilemez */const fark=gh=>{if(fman)return 0;const D=b.P.map((p,i)=>gh(p)-b.y[i]).sort((a,c)=>a-c);return D[D.length>>1]};const kur=({W,G,gh})=>{
    // iki haritanın zemini yol kenarlarında birkaç santim ayrılır: köşelerdeki ortanca fark kadar kaydır
    const dz=fark(gh),yer=Math.min(...b.P.map(gh));let v=bas[bi];
    for(let i=b.f[0];i<b.f[0]+b.f[1];i++){const c=M[J.mat[F[i]]],k=F[nf+i],P=[];for(let j=0;j<k;j++,v++)P.push([b.c[0]+V[v]/50,V[2*nv+v]/50+dz,-(b.c[1]+V[nv+v]/50)]);
      let x=0,y=0,z=0;for(let j=0;j<k;j++){const a=P[j],q=P[(j+1)%k];x+=(a[1]-q[1])*(a[2]+q[2]);y+=(a[2]-q[2])*(a[0]+q[0]);z+=(a[0]-q[0])*(a[1]+q[1])}const l=Math.hypot(x,y,z);if(l<1e-5)continue;x/=l;y/=l;z/=l;
      const h=Math.hypot(x,z),dik=h>.1,tx=dik?z/h:1,tz=dik?-x/h:0,uv=Math.abs(y)>.95?p=>[p[0],p[2]]:c[3]===3?p=>[p[0]*tx+p[2]*tz,(p[1]-yer)/Math.max(h,.2)]:p=>[p[0]*tx+p[2]*tz,p[1]-yer];if(k===4&&dik&&J.mat[F[i]]==='Cam'){const w=Math.hypot(P[1][0]-P[0][0],P[1][2]-P[0][2]),H=P[2][1]-P[1][1];if(w>.1&&H>.1){G.quad(...P,[x,y,z],[[0,0],[w,0],[w,H],[0,H]],[w,H,.3,w]);continue}}W.poly(P,[x,y,z],uv,c)}
    for(let i=b.g[0];i<b.g[0]+b.g[1];i++){const q=k=>C[k*nc+i],a=q(3)/5000,w=q(4)/100,h=q(5)/100,X=b.c[0]+q(0)/50,Y=b.c[1]+q(1)/50,y=q(2)/50+dz,ca=Math.cos(a),sa=Math.sin(a),p=(u,z)=>[X+u*ca+sa*.04,z,-(Y+u*sa-ca*.04)];
      G.quad(p(-w/2,y),p(w/2,y),p(w/2,y+h),p(-w/2,y+h),[sa,0,ca],[[0,0],[w,0],[w,h],[0,h]],[w,h,(Math.abs(Math.sin(i*12.9898))*43758.5453)%1,q(6)/100])}return b.t&&b.t+dz};if(b.b<0)(out.gecit??=[]).push({kur,sutun:b.P});else{kur.bilgi={ic:b.ic,ayak:b.ayak,dz:fark};out.set(b.b,kur)}});
  return out;
}
