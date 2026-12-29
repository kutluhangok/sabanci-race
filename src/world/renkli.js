// Yemekhanenin önündeki çimden çıkan renkli merdiven: 30 alçak basamak, tuğla şerit, iki yanda kırılarak inen beton duvar, gül ve çalılar, küre lamba.
// Çizgisi haritadan gelir (campus.json "stair", r:1). Ölçü ve renk sırası Street View'dan: docs/raporlar/71-universite-merkezi.md
const N=30,DUVAR=.3,BR=1,PL=2,FL=4,BETON=[.70,.68,.63,PL],SAP=[.03,.03,.035,FL];
/** alttan üste ikişer basamak: sarı, turuncu, kırmızı, mor, mavi, yeşil */
const RENK=[[.66,.42,.05,FL],[.56,.15,.04,FL],[.46,.035,.04,FL],[.13,.08,.28,FL],[.02,.17,.40,FL],[.03,.22,.11,FL]];
export const renk=i=>RENK[(i>>1)%RENK.length];
/** merdivenin çizgisi: at(s) -> [x, y, kot], nok: basamak burunlarının yeri (yükseklikler eşit, derinlik araziye göre değişir) */
export function cizgi(p){const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=s.at(-1),z0=p[0][2],dz=p.at(-1)[2]-z0;
  const at=t=>{let i=1;while(i<s.length-1&&s[i]<t)i++;const k=(t-s[i-1])/(s[i]-s[i-1]),a=p[i-1],b=p[i];return[0,1,2].map(j=>a[j]+(b[j]-a[j])*k)};
  const nok=[];for(let i=0;i<=N;i++){const z=z0+dz*i/N;let k=1;while(k<p.length-1&&p[k][2]<z)k++;nok.push(i===N?T:s[k-1]+(s[k]-s[k-1])*(z-p[k-1][2])/(p[k][2]-p[k-1][2]))}
  return{T,at,nok,rh:dz/N,z0}}
const bul=m=>(m.stair||[]).find(q=>q.r);

export function renkliMerdiven({W,ground,col,m}){const q=bul(m);if(!q)return;const{at,nok,rh,z0}=cizgi(q.p),w=q.w-DUVAR*2,L=ground.basamak;
  const kot=i=>z0+(i+1)*rh+.05;
  for(let i=0;i<N;i++){const a=at(nok[i]),b=at(nok[i+1]),l=nok[i+1]-nok[i],A=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(A),s=Math.sin(A),h=kot(i),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,on=d=>[a[0]+c*d,-(a[1]+s*d)];
    W.box(x,h-.3,-y,l+.02,.6,w,A,BETON);
    {const[X,Z]=on(-.012);W.box(X,h-rh/2-.008,Z,.03,rh-.012,w-.02,A,renk(i))} // boyalı ön yüz
    {const g=Math.min(.24,l*.4),[X,Z]=on(.1+g/2);W.box(X,h+.002,Z,g,.012,w-.3,A,[1,1,1,BR])} // iki sıra tuğla
    const r=l/2+w/2;L.push({b:[x-r,x+r,y-r,y+r],in:(X,Y)=>Math.abs((X-x)*c+(Y-y)*s)<=l/2+.01&&Math.abs((Y-y)*c-(X-x)*s)<=w/2+.02,y:()=>h})}
  // yan duvarlar: beş eğik parça, aralarında kısa düzlük
  const son=nok[N-1]+.3,z=t=>{let i=0;while(i<N-1&&nok[i+1]<=t)i++;return kot(i)},K=[];for(let k=0;k<=5;k++)K.push(-.35+(son+.35)*k/5);
  const ust=[];K.forEach((t,k)=>{const h=(k?z(t):z0)+(k?.4:.22);if(k&&k<5)ust.push([t-.7,h]);ust.push([t,h])});
  for(const yan of[-1,1])for(let i=0;i+1<ust.length;i++){const[s0,h0]=ust[i],[s1,h1]=ust[i+1],a=at(Math.max(s0,0)),b=at(s1),A=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(A),s=Math.sin(A),t0=Math.min(s0,0),l=s1-s0,dip=Math.min(h0,h1)-1.1;
    const P=(k,v,h)=>{const d=t0-.03+(l+.06)*k/* parçalar birbirine girsin */,o=yan*(w/2+DUVAR*v);return[a[0]+c*d-s*o,h,-(a[1]+s*d+c*o)]},yuz=(v,n)=>{const d=[P(0,v,dip),P(1,v,dip),P(1,v,h1),P(0,v,h0)],uv=[[0,0],[l,0],[l,h1-dip],[0,h0-dip]];if(n>0){d.reverse();uv.reverse()}W.quad(...d,[-s*n,0,-c*n],uv,BETON)};
    yuz(0,-yan);yuz(1,yan);
    {const e=(h1-h0)/l,k=Math.hypot(1,e),d=yan>0?[P(0,0,h0),P(1,0,h1),P(1,1,h1),P(0,1,h0)]:[P(0,1,h0),P(1,1,h1),P(1,0,h1),P(0,0,h0)];W.quad(...d,[-c*e/k,1/k,s*e/k],[[0,0],[l,0],[l,DUVAR],[0,DUVAR]],BETON)}
    if(!i||i===ust.length-2){const k=i?1:0,h=i?h1:h0,n=i?1:-1,d=[P(k,0,dip),P(k,1,dip),P(k,1,h),P(k,0,h)];if(n*yan<0)d.reverse();W.quad(...d,[c*n,0,-s*n],[[0,0],[DUVAR,0],[DUVAR,1],[0,1]],BETON)}
    const e0=P(0,.5,0),e1=P(1,.5,0);col.seg(e0[0],e0[2],e1[0],e1[2],{low:1,y0:dip,y1:Math.max(h0,h1)})}
  // küre lamba, yukarı çıkarken sağda
  {const a=at(nok[21]),b=at(nok[22]),A=Math.atan2(b[1]-a[1],b[0]-a[0]),o=-(q.w/2+.7),x=a[0]-Math.sin(A)*o,y=a[1]+Math.cos(A)*o,h=ground.h(x,-y);W.box(x,h+.2,-y,.2,.5,.2,A,SAP);W.box(x,h+1.75,-y,.09,3.5,.09,A,SAP);W.box(x,h+3.52,-y,.2,.06,.2,A,SAP);
    const R=.23,Y=h+3.76,n=10,k=6,p=(i,j)=>{const u=i/n*6.28319,v=j/k*Math.PI;return[Math.sin(v)*Math.cos(u),-Math.cos(v),Math.sin(v)*Math.sin(u)]};
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){const u=p(i+.5,j+.5),d=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)].map(e=>[x+e[0]*R,Y+e[1]*R,-y+e[2]*R]);W.quad(...d,u,[[0,0],[0,1],[1,1],[1,0]],[.93,.92,.86,FL])}col.circle(x,-y,.12)}}

/** iki yanda üst yarıda güller, altta çalılar (parca.js çizer) */
export function renkliBitki(m){const q=bul(m);if(!q)return[];const{at,T}=cizgi(q.p),out=[];
  for(const yan of[-1,1])for(let i=0;i<13;i++){const t=T*(.30+i*.049),a=at(t),b=at(t+.5),A=Math.atan2(b[1]-a[1],b[0]-a[0]),k=(i*7+(yan>0?3:0))%5/5,o=yan*(q.w/2+1.25+k*.5),lamba=yan<0&&i>7&&i<11;if(lamba)continue;const gul=i%3!==1;
    out.push({ad:gul?'gul':'cali',x:a[0]-Math.sin(A)*o,y:a[1]+Math.cos(A)*o,a:i*2.4+yan,s:gul?1.15+k*.3:.95+k*.3,c:gul?[0xd01c2e,0xf2a6b8,0xf2a6b8][i%3]:0xf2a6b8})}
  return out}
