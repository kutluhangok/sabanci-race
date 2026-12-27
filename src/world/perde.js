// Binaların arkasında kalan ağaçları bulur: kameranın çevresindeki her yön için binaların ufukta nereye kadar yükseldiği tutulur.
// Yanlış gizlemektense fazla çizer: yalnız dolu duvarlı binalar sayılır (buildings.js) ve kameranın bir sonraki yenilemeye kadar gideceği yol pay bırakılır.
import {inPoly} from '../core.js';
const N=1024,TUR=Math.PI*2,UZAK=420,BANT=[35,60,100,170,280],R=BANT.map(()=>new Float32Array(N)),YOL=new Float32Array(N);
const yon=a=>((a/TUR%1)+1)%1*N;
export class Perde{
  /** L: [{P: taban [x,z], ust: duvarın tepesi}] */
  constructor(L){this.L=L.map(q=>{let x=0,z=0;for(const p of q.P){x+=p[0]/q.P.length;z+=p[1]/q.P.length}return{...q,x,z,r:Math.max(...q.P.map(p=>Math.hypot(p[0]-x,p[1]-z)))}})}
  /** pay: kameranın yenilemeden gidebileceği yol (m) */
  kur(x,y,z,pay){
    this.x=x;this.y=y;this.z=z;for(const r of R)r.fill(-9);
    for(const q of this.L){const D=Math.hypot(q.x-x,q.z-z);if(D-q.r>UZAK||q.ust-1<y||(D<q.r+pay&&inPoly(x,z,q.P)))continue;
      // köşelerin açısı ilk köşeden başlayarak açılır; bina bizi sarıyorsa atlanır
      const P=q.P,n=P.length;let a0=Math.atan2(P[0][1]-z,P[0][0]-x),a=a0,lo=a,hi=a,dl=Math.hypot(P[0][0]-x,P[0][1]-z),dh=dl;const A=[a];
      for(let i=1;i<=n;i++){const p=P[i%n],b=Math.atan2(p[1]-z,p[0]-x);let d=b-a;d-=Math.round(d/TUR)*TUR;a+=d;A.push(a);const l=Math.hypot(p[0]-x,p[1]-z);if(a<lo){lo=a;dl=l}if(a>hi){hi=a;dh=l}}
      if(hi-lo>3||dl<=pay*1.2||dh<=pay*1.2)continue;lo+=Math.asin(pay/dl);hi-=Math.asin(pay/dh);
      const k0=Math.ceil(lo/TUR*N),k1=Math.floor(hi/TUR*N);if(k1<=k0)continue;
      for(let k=k0;k<=k1;k++)YOL[k-k0]=1e9;
      for(let i=0;i<n;i++){const p=P[i],s=P[(i+1)%n],ex=s[0]-p[0],ez=s[1]-p[1],u=Math.max(k0,Math.ceil(Math.min(A[i],A[i+1])/TUR*N)),v=Math.min(k1,Math.floor(Math.max(A[i],A[i+1])/TUR*N));
        for(let k=u;k<=v;k++){const t=k/N*TUR,c=Math.cos(t),w=Math.sin(t),h=c*ez-w*ex;if(Math.abs(h)<1e-6)continue;const l=((p[0]-x)*ez-(p[1]-z)*ex)/h;if(l>0&&l<YOL[k-k0])YOL[k-k0]=l}}
      for(let k=k0;k<=k1;k++){const l=YOL[k-k0]+pay;if(l>1e8)continue;const e=(q.ust-1-y)/l,j=((k%N)+N)%N;for(let b=0;b<BANT.length;b++)if(l<BANT[b]&&e>R[b][j])R[b][j]=e}}
  }
  /** x,z: ağacın yeri, r: taç yarıçapı, ust: tepesi */
  gizli(x,z,r,ust){const dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz),on=d-r;let b=BANT.length-1;while(b>=0&&BANT[b]>on)b--;if(b<0)return false;
    const e=(ust-this.y)/on,a=yon(Math.atan2(dz,dx)),g=Math.asin(r/d)/TUR*N+1,H=R[b];for(let k=Math.floor(a-g);k<=Math.ceil(a+g);k++)if(H[(k+N)%N]<=e)return false;return true}
}
/** Blender'dan gelen binanın perdesi: taban, içine girilemeyen duvar hattıdır (revakın altından arkası görünür); yükseklik, çatının en alçak yerlerinden alınır.
 *  g: binanın yazıldığı Geo, i0: ilk yüzünün sırası, H: [[x,y]...] halkaları (y kuzeye) */
export function modelPerdesi(g,i0,H){
  const alan=P=>Math.abs(P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0)/2),P=H.reduce((a,b)=>alan(b)>alan(a)?b:a).map(p=>[p[0],-p[1]]);if(alan(P)<60)return null;
  const X=Math.min(...P.map(p=>p[0])),Z=Math.min(...P.map(p=>p[1])),D=1.5,nx=Math.ceil((Math.max(...P.map(p=>p[0]))-X)/D),nz=Math.ceil((Math.max(...P.map(p=>p[1]))-Z)/D),C=new Float32Array(nx*nz).fill(-1e9),q=g.p;
  for(let i=i0;i<g.i.length;i+=3){const[a,b,c]=[g.i[i]*3,g.i[i+1]*3,g.i[i+2]*3],ax=q[a],az=q[a+2],ux=q[b]-ax,uz=q[b+2]-az,vx=q[c]-ax,vz=q[c+2]-az,d=ux*vz-uz*vx;if(Math.abs(d)<1e-3)continue; // dik yüz
    const x0=Math.max(0,Math.ceil((Math.min(ax,q[b],q[c])-X)/D-.5)),x1=Math.min(nx-1,Math.floor((Math.max(ax,q[b],q[c])-X)/D-.5)),z0=Math.max(0,Math.ceil((Math.min(az,q[b+2],q[c+2])-Z)/D-.5)),z1=Math.min(nz-1,Math.floor((Math.max(az,q[b+2],q[c+2])-Z)/D-.5));
    for(let k=z0;k<=z1;k++)for(let j=x0;j<=x1;j++){const px=X+(j+.5)*D-ax,pz=Z+(k+.5)*D-az,s=(px*vz-pz*vx)/d,t=(ux*pz-uz*px)/d;if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;const y=q[a+1]+(q[b+1]-q[a+1])*s+(q[c+1]-q[a+1])*t;if(y>C[k*nx+j])C[k*nx+j]=y}}
  const Y=[];let n=0;for(let k=0;k<nz;k++)for(let j=0;j<nx;j++)if(inPoly(X+(j+.5)*D,Z+(k+.5)*D,P)){n++;if(C[k*nx+j]>-1e8)Y.push(C[k*nx+j])}
  if(Y.length<8||Y.length<n*.5)return null;Y.sort((a,b)=>a-b);return{P,ust:Y[Y.length*.04|0]};
}
