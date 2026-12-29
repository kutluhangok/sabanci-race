// Bilgi Merkezi (kütüphane). Üç kat: giriş ortadadır (R.y). Okuma salonu bir kat aşağıda, göl hizasında; ortası kubbeye kadar açık.
// Kat düzeni, çıkıntılar, merdivenler ve masalar üniversitenin kendi fotoğraflarından: docs/raporlar/24-kutuphane-ici.md
// Ölçüler: açı i, 7,5 derecelik dilim (0 doğu, saat yönünün tersine); q salonun merkezinden uzaklık; z giriş katından yükseklik.
import {cosIci} from '../cospace.js';
import {lerp,inPoly,rng} from '../../core.js';
import {prism} from '../landmarks.js';
import {clean} from '../buildings.js';
import {yeniBilgi} from '../yeni.js';
import {TAU,edge,inset,nearEdge,Loose,RB,mk} from './ortak.js';
import {A} from '../people.js';
const ICC=[-118,-152],RT=15.8,KAT=3.75,ALT=-KAT,N=48,DLM=TAU/N;
/** galerilerin salona taşan yerleri: [kat, ilk dilim, son dilim]. Giriş katındaki kapının tam karşısına düşer */
const CIK=[[0,-1,3],[KAT,10,15]],CD=2.4;
/** merdivenler, ortalarında sahanlık: [ilk dilim, son dilim, alt kot, üst kot]. Biri salondan giriş katına, öbürü oradan üst galeriye */
const MER=[[-7.6,-1,ALT,0],[3,10,0,KAT]],M0=RT-CD,M1=RT-.3;
/** t 0-1 boyunca merdivenin kotu */
const mk01=t=>t<.42?t/.84:t<.58?.5:.5+(t-.58)/.84;
/** salonun doğusu toprağa dayanır: grup çalışma odaları burada, içlerine girilmez */
const ODA=[-6,8],OQ=RT+5.4;
const aci=(x,y)=>Math.atan2(y-ICC[1],x-ICC[0])/DLM,uzak=(x,y)=>Math.hypot(x-ICC[0],y-ICC[1]),mod=(a,n)=>((a%n)+n)%n,arada=(a,b,c)=>mod(a-b,N)<=c-b;
/** giriş katının döşemesi: galeri ve çıkıntısı. Gerisi salona açık boşluk */
const giris=(x,y)=>{const q=uzak(x,y);return q>=RT||q>M0-.05&&arada(aci(x,y),CIK[0][1],CIK[0][2])};

export function plan(m,G,{B,sf,door,cut,fin}){
  const yn=yeniBilgi(m.buildings.findIndex(b=>b.n==='Information Center')),P=clean(yn?.ic?.[0]??B('Information Center').o)/* revak dışarıda kalır */,e=nearEdge(P,-88.3,-144.3),R={name:'Bilgi Merkezi',H:3.7,car:1,fy:(x,y)=>R.y+(giris(x,y)?0:ALT)};door(R,e,e.l/2,6.4,3.5,{main:1});const s=nearEdge(P,-89.5,-185.3);let bt=0,bd=1e9;for(let t=5;t<s.l-5;t+=.5){const q=Math.abs(sf(...s.at(t,-2.5))-R.y);if(q<bd){bd=q;bt=t}}if(yn)bt=s.l*.7;/* gerçekteki yükleme kapısı, beş gözün dördüncüsü: yol oraya çıkar */door(R,s,bt,5.6,3.3,{ramp:4});R.P=inset(P,yn?.ic?.62:.32)/* içerideki duvar dıştaki pencerenin arkasında kalsın */;for(const d of R.doors)cut(R,d.e,d.t-d.w/2,d.t+d.w/2,d.h);
    const hs=P.map(p=>G.h(p[0],-p[1])),mn=Math.min(...hs),mx=Math.max(...hs);R.yeni=!!yn;R.top=(yn?26.05+yn.dz(p=>G.h(p[0],-p[1])):mn+(mx-mn)*.3-.2+12.6)-R.y;fin('ic',R)
}

export function insa(E,rooms,K){
  const{decks,sofa,register,EMP,OAK,STEEL,BLK,CREAM}=K,{C,col,ground}=E;
  const R=rooms.ic,S=new RB(E,R),W=S.w,NAVY=[.035,.045,.13,3],BLUE=[.016,.034,.125,8],BEYAZ=[.95,.95,.94,0],CER=[.80,.81,.82,8],MER_=[.80,.74,.62,2],KIRAZ=[.46,.20,.085,6],T=R.top;R.rot=.294;R.D=70;
    // mekânlar tek rastgele diziyi paylaşır. Burası kendi dizisini kullanır, ortak diziden eski düzen kadar zar atılır: öbür mekânlardaki insanlar değişmez
    const ortak=C.r,r=C.r=rng(24);
    const GL=[0,KAT],KATLAR=[[ALT,0],[0,KAT],[KAT,T]],p=(i,q,z)=>[ICC[0]+Math.cos(i*DLM)*q,R.y+z,-(ICC[1]+Math.sin(i*DLM)*q)],ring=(q,n=N)=>Array.from({length:n},(_,i)=>[ICC[0]+Math.cos(i/n*TAU)*q,ICC[1]+Math.sin(i/n*TAU)*q]);
    /** i0-i1 dilimleri, q0-q1 uzaklıkları arasında kalan halka parçası */
    const dilim=(i0,i1,q0,q1)=>{const A=[],B=[];for(let i=i0;i<=i1;i++){A.push([ICC[0]+Math.cos(i*DLM)*q1,ICC[1]+Math.sin(i*DLM)*q1]);B.unshift([ICC[0]+Math.cos(i*DLM)*q0,ICC[1]+Math.sin(i*DLM)*q0])}return[...A,...B]};
    const gol=e=>{const m=e.at(e.l/2);return uzak(...m)<22.7&&m[0]<-124},west=e=>{const m=e.at(e.l/2);return m[0]<-131.5&&m[1]>-172},north=e=>e.at(0)[1]>-126,revak=e=>R.yeni&&e.l>14&&e.l<20&&e.n[0]>.9/* dışı tuğla, penceresiz */;
    const kapili=e=>R.doors.some(d=>d.e.u[0]*e.u[0]+d.e.u[1]*e.u[1]>.999&&Math.abs((d.c[0]-e.a[0])*e.n[0]+(d.c[1]-e.a[1])*e.n[1])<.8);
    // kapılı duvarlar (giriş ve üst kat)
    S.shell({wall:CREAM,H:T,win:(i,e)=>{const o=[],n=Math.floor(e.l/6);for(let k=0;k<n;k++)o.push([(k+.25)*e.l/n,(k+.75)*e.l/n,KAT+1,KAT+2.8]);return o},skip:(i,e)=>!kapili(e)});
    // öbür duvarlar kat kat örülür: göle bakan yay baştan aşağı cam, dışarıda toprak yüksekse alt kat penceresiz
    for(let i=0;i<R.P.length;i++){const e=edge(R.P,i);if(e.l<.02)continue;const big=(west(e)||north(e))&&e.l>3,kp=kapili(e),dis=ground.h(...(q=>[q[0],-q[1]])(e.at(e.l/2,-1.5)))-R.y;if(!kp){const a=e.at(0),b=e.at(e.l);col.seg(a[0],-a[1],b[0],-b[1])}
      const q=(t0,t1,z0,z1,c=CREAM)=>{if(t1-t0<.01||z1-z0<.01)return;const A2=e.at(t1),B=e.at(t0);W.quad([A2[0],R.y+z0,-A2[1]],[B[0],R.y+z0,-B[1]],[B[0],R.y+z1,-B[1]],[A2[0],R.y+z1,-A2[1]],[-e.n[0],0,e.n[1]],[[-t1,z0],[-t0,z0],[-t0,z1],[-t1,z1]],c)},cub=(t,z,su,sh,d=.12,c=CER)=>{const k=e.at(t,0);W.box(k[0],R.y+z,-k[1],su,sh,d,e.ang,c)};
      if(gol(e)){cub(0,(ALT+T)/2,.10,T-ALT,.16);for(const[z,zt]of KATLAR){cub(e.l/2,z+.08,e.l,.16);for(const k of[.95,2.05,2.85])cub(e.l/2,z+k,e.l,.06);if(z>ALT)q(0,e.l,z-.75,z,BEYAZ);if(zt===T)q(0,e.l,T-.9,T)}continue}
      for(const[z,zt]of KATLAR){if(kp&&z>=0)continue;if(revak(e)||e.l<3||z===ALT&&dis>ALT+.9){q(0,e.l,z,zt);continue}
        const n=big?1:Math.max(1,Math.floor(e.l/6));for(let k=0;k<n;k++){const a=k*e.l/n,b=(k+1)*e.l/n,t0=big?a+.3:lerp(a,b,.25),t1=big?b-.3:lerp(a,b,.75),z0=z+(big?.35:1.0),z1=Math.min(zt-.4,z+3.0);q(a,t0,z,zt);q(t1,b,z,zt);q(t0,t1,z,z0);q(t0,t1,z1,zt);const m=Math.max(2,Math.round((t1-t0)/1.3));for(let j=0;j<=m;j++)cub(lerp(t0,t1,j/m),(z0+z1)/2,.06,z1-z0);for(const h of[z0,lerp(z0,z1,.7),z1])cub((t0+t1)/2,h,t1-t0,.06)}}}
    // okuma salonunun zemini: ortada lacivert halı, kolonların altında desenli mermer yol, cam önünde mermer
    S.slab(R.P,ALT,NAVY,true);S.slab(ring(RT+2.7),ALT+.012,MER_,true,[ring(13.6)]);S.slab(ring(RT+1.75),ALT+.02,[1,1,1,12],true,[ring(RT-.75)]);
    {const G=R.P.filter(q=>uzak(...q)<22.7&&q[0]<-124),a0=Math.ceil(mod(aci(...G[0]),N)),a1=Math.floor(mod(aci(...G.at(-1)),N));S.slab([...G,...Array.from({length:a1-a0+1},(_,k)=>(a=>[ICC[0]+Math.cos(a)*(RT+2.6),ICC[1]+Math.sin(a)*(RT+2.6)])((a1-k)*DLM))],ALT+.012,MER_)}
    // girişten salona mermer yol
    {const d=R.doors[0],q=(t,v)=>d.e.at(d.t+t,v);S.slab([q(-3.4,-.3),q(3.4,-.3),q(3.4,13.5),q(-3.4,13.5)],.012,[.80,.74,.62,2]);S.slab([q(-1.5,-.3),q(1.5,-.3),q(1.5,13.5),q(-1.5,13.5)],.02,[1,1,1,12]);const k=R.doors[1],g=(t,v)=>k.e.at(k.t+t,v);S.slab([g(-2.9,-.3),g(2.9,-.3),g(2.9,16),g(-2.9,16)],.012,[.80,.74,.62,2]);S.slab([g(-1.1,-.3),g(1.1,-.3),g(1.1,16),g(-1.1,16)],.02,[1,1,1,12])}
    // galeriler: döşeme, beyaz kavisli parapet, çelik korkuluk. Çıkıntı olan dilimlerde parapet öne kayar
    const parapet=(i,q0,z)=>{const m=i+.5,l=q0*DLM,n=[-Math.cos(m*DLM),0,Math.sin(m*DLM)],Q=(a,b,c,d,nn,h)=>W.quad(a,b,c,d,nn,[[0,0],[l,0],[l,h],[0,h]],BEYAZ),A=(q,y)=>p(i,q,y),B=(q,y)=>p(i+1,q,y);
        Q(B(q0,z-.75),A(q0,z-.75),A(q0,z+.42),B(q0,z+.42),n,1.2);Q(A(q0+.18,z),B(q0+.18,z),B(q0+.18,z+.42),A(q0+.18,z+.42),n.map(v=>-v),.4);Q(B(q0,z+.42),A(q0,z+.42),A(q0+.18,z+.42),B(q0+.18,z+.42),[0,1,0],.2);Q(A(q0,z-.75),B(q0,z-.75),B(q0+.3,z-.75),A(q0+.3,z-.75),[0,-1,0],.3);
        const c=p(m,q0+.08,z);for(const y of[.62,.80,1.0])W.box(c[0],c[1]+y,c[2],.045,.045,l+.03,m*DLM,STEEL);if(mod(i,2)===0){const k=p(i,q0+.08,z);W.box(k[0],k[1]+.7,k[2],.05,.6,.05,i*DLM,STEEL)}
        const a=p(i,q0+.1,0),b=p(i+1,q0+.1,0);col.seg(a[0],a[2],b[0],b[2],{y0:R.y+z-.2,y1:R.y+z+2.6,low:1})};
    const xs=R.P.map(q=>q[0]),ys=R.P.map(q=>q[1]),kutu=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],orta=[ICC[0]-RT-1,ICC[0]+RT+1,ICC[1]-RT-1,ICC[1]+RT+1];
    decks.push({b:kutu,in:(x,y)=>giris(x,y)&&inPoly(x,y,R.P),y:()=>R.y+ALT}); // galerinin altı; giriş katı odanın kendi zemini (R.fy)
    for(const z of GL){S.slab(R.P,z-.35,[.90,.90,.88,10],false,[ring(RT)]);S.slab(R.P,z,NAVY,true,[ring(RT)]);const[,i0,i1]=CIK.find(c=>c[0]===z);for(let i=i1;i<i0+N;i++)parapet(i,RT,z);for(let i=i0;i<i1;i++)parapet(i,M0,z);
      const D=dilim(i0,i1,M0,RT);S.slab(D,z,NAVY,true);S.slab(D,z-.75,[.93,.93,.92,0],false);if(z)decks.push({b:orta,in:(x,y)=>{const q=uzak(x,y);return q>M0-.05&&q<=RT+.02&&arada(aci(x,y),i0,i1)},y:()=>R.y+z});if(z)decks.push({b:kutu,in:(x,y)=>uzak(x,y)>RT&&inPoly(x,y,R.P),y:()=>R.y+z})}
    {const[z,,i]=CIK[1],k=p(i,(M0+RT)/2,z);W.box(k[0],k[1]-.165,k[2],CD,1.17,.18,i*DLM,BEYAZ);for(const y of[.62,.80,1.0])W.box(k[0],k[1]+y,k[2],CD,.045,.045,i*DLM,STEEL);const a=p(i,M0,0),b=p(i,RT,0);col.seg(a[0],a[2],b[0],b[2],{y0:R.y+z-.2,y1:R.y+z+2.6,low:1})} // üst çıkıntının merdivensiz ucu
    for(const i of CIK[0].slice(1)){const a=p(i,M0-.2,0),b=p(i,RT+.2,0);col.seg(a[0],a[2],b[0],b[2],{cars:1,low:1,y0:R.y-.3,y1:R.y+1.5})} // araba merdivene giremez
    S.slab(R.P,T-.05,[.90,.90,.88,10],false,[ring(RT)]);
    // kubbe: dörtlü pencere kümeleri olan kasnak ve basık beyaz tavan
    {const n=72,PR=[[RT,T-.05],[RT-1.0,T+.28],[RT-1.25,T+1.45],[10.5,T+2.4],[5,T+3.0],[.05,T+3.2]],P=(i,j)=>{const a=i/n*TAU,[q,z]=PR[j];return[ICC[0]+Math.cos(a)*q,R.y+z,-(ICC[1]+Math.sin(a)*q)]};for(let j=0;j<PR.length-1;j++)for(let i=0;i<n;i++){const m=(i+.5)/n*TAU,[q0,h0]=PR[j],[q1,h1]=PR[j+1],l=Math.hypot(h1-h0,q0-q1),cam=j===1&&i%6<4;W.quad(P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1),[-Math.cos(m)*(h1-h0)/l,-(q0-q1)/l,Math.sin(m)*(h1-h0)/l],[[0,0],[1,0],[1,1],[0,1]],cam?[.80,.90,1.0,9]:[.97,.97,.96,0]);
        if(j===1&&i%6<5){const a=P(i,1),b=P(i,2);W.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.10,1.2,.09,i/n*TAU,BEYAZ)}}}
    // lacivert kolonlar: ön sıra galerinin kenarında, arka sıra dışarıda; her katta bir aplik
    const ax=.294,lane=(x,y)=>R.doors.some(d=>{const dx=x-d.c[0],dy=y-d.c[1],v=-(dx*d.n[0]+dy*d.n[1]),t=dx*d.u[0]+dy*d.u[1];return v>-1&&v<16&&Math.abs(t)<4.4}),odada=(x,y)=>uzak(x,y)>OQ-.4&&arada(aci(x,y),...ODA),SUT=[];
    for(let k=0;k<12;k++)for(const q of[RT+.15,RT+5]){const i=2+k*4,c=p(i,q,0),x=c[0],y=-c[2];if(q>RT+1&&(lane(x,y)||arada(i,...ODA)||[0,1,2,3].some(j=>!inPoly(x+Math.cos(j*TAU/4)*1.6,y+Math.sin(j*TAU/4)*1.6,R.P))))continue;
      SUT.push([x,y]);prism(W,x,y,R.y+ALT,R.y+ALT+.45,.64,.64,16,0,[.03,.03,.035,2]);prism(W,x,y,R.y+ALT+.45,R.y+T,.46,.46,18,0,BLUE);col.circle(x,-y,.55);S.sh.push([x,R.y+ALT,-y,2,2,0]);for(const[z]of KATLAR){const w=p(i,q-.52,z+2.55);W.box(...w,.12,.34,.16,i*DLM,[1,.95,.86,9]);for(const s of[-.2,.2])W.box(w[0],w[1]+s,w[2],.16,.05,.20,i*DLM,STEEL)}}
    // iki merdiven: salondan giriş katındaki çıkıntıya, oradan üst galerinin çıkıntısına
    for(const[i0,i1,z0,z1]of MER){const sp=(i1-i0)*DLM,Z=t=>lerp(z0,z1,mk01(t)),qm=(M0+M1)/2,koy=(t0,t1,z,...B)=>{const i=lerp(i0,i1,(t0+t1)/2);for(const[q,h,su,sh,c]of B){const k=p(i,q,z+h);W.box(...k,su,sh,q*sp*(t1-t0)+.03,i*DLM,c)}};
      const KR=[[M0,-.12,.09,.34,BEYAZ],[M1,-.12,.09,.34,BEYAZ],...[M0,M1].flatMap(q=>[.55,.78,1.0].map(h=>[q,h,.045,.045,STEEL]))];
      for(const[a,b]of[[0,.42],[.58,1]])for(let s=0;s<11;s++){const t0=lerp(a,b,s/11),t1=lerp(a,b,(s+1)/11),z=Z(t1);koy(t0,t1,z,[qm,-.025,M1-M0,.05,[.78,.70,.56,2]],[qm,-.16,M1-M0-.1,.22,BEYAZ],...KR);if(s%2===0)for(const q of[M0,M1]){const k=p(lerp(i0,i1,t0),q,z+.5);W.box(...k,.045,1,.045,lerp(i0,i1,t0)*DLM,STEEL)}}
      for(const[a,b]of[[.42,.5],[.5,.58]])koy(a,b,Z(.5),[qm,-.025,M1-M0,.05,[.78,.70,.56,2]],[qm,-.18,M1-M0,.26,BEYAZ],...KR);
      const sg=(t0,q0,t1,q1,y0,y1)=>{const a=p(lerp(i0,i1,t0),q0,0),b=p(lerp(i0,i1,t1),q1,0);col.seg(a[0],a[2],b[0],b[2],{y0:R.y+y0,y1:R.y+y1,low:1})};
      for(let s=0;s<16;s++)for(const q of[M0,M1])sg(s/16,q,(s+1)/16,q,Z(s/16)-.35,Z((s+1)/16)+2);
      sg(.42,M0,.42,M1,z0-.1,z0+.9); // altından alçak yere girilmez
      decks.push({b:orta,in:(x,y)=>{const q=uzak(x,y);return q>M0-.1&&q<M1+.1&&arada(aci(x,y),i0,i1)},y:(x,y)=>R.y+Z(mod(aci(x,y)-i0,N)/(i1-i0))})}
    // çalışma masaları: uzun lamba başlıklı ahşap masalar
    const mz=(l,d)=>mk(b=>{b(0,.74,0,l,.05,d,[.66,.36,.17,6]);for(const s of[-1,1])b(s*(l/2-.15),.36,0,.08,.72,d-.25,[.50,.25,.11,6]);const h=l-.5;for(const s of[-1,1])b(s*(h/2-.25),.94,0,.05,.38,.10,CER);b(0,1.17,0,h,.05,.50,[.86,.86,.84,0]);b(0,1.23,0,h-.06,.08,.24,[.90,.90,.88,0]);b(0,1.138,0,h-.12,.015,.34,[1,.95,.82,9]);b(-l*.27,.78,d*.3,.34,.02,.24,[.15,.15,.17,8]);b(-l*.27,.90,d*.3-.11,.34,.22,.02,[.35,.45,.60,9]);b(l*.16,.785,-d*.3,.28,.05,.2,[.5,.12,.1,7]);b(l*.3,.775,d*.28,.3,.03,.21,[.9,.9,.88,7])});
    const HUS=[.74,.45,.21,6],isk=mk(b=>{b(0,.45,0,.44,.05,.44,[.07,.20,.30,7]);for(const x of[-.19,.19])for(const z of[-.19,.19])b(x,x<0?.44:.22,z,.036,x<0?.88:.44,.036,HUS);for(const y of[.66,.82])b(-.20,y,0,.026,.10,.40,HUS);b(0,.40,0,.40,.05,.40,HUS)});
    const AR=Object.create(R,{y:{value:R.y+ALT}}),L=R.loose=new Loose(AR,{desk:{geo:mz(3.2,1.5),sh:[4,2.4],r:.95,h:1.2},kucuk:{geo:mz(1.9,1.3),sh:[2.6,2],r:.8,h:1.2},ch:{geo:isk,sh:[.85,.85],r:.24,h:.9}});
    const masa=(k,X,Y,a,dx,dv,o)=>{L.add(k,X,Y,a);for(const s of[-1,1])for(const d of[-1,1]){const u=d*dx,v=s*dv,cx=X+u*Math.cos(a)-v*Math.sin(a),cy=Y+u*Math.sin(a)+v*Math.cos(a),ca=a-s*Math.PI/2,ch=L.add('ch',cx,cy,ca);if(r()<o)C.add(cx,cy,ca+(r()-.5)*.3,{an:A.SIT,h:AR.y+.05,room:R});else E.acts.add({x:cx-Math.cos(ca)*.25,y:cy-Math.sin(ca)*.25,h:AR.y,r:.8,t:'otur ve ders çalış',ok:()=>!ch.on,fn:({study})=>study({x:cx,y:cy,a:ca,h:AR.y,R})})}};
    {const a=-40*TAU/360,at=(s,w)=>[ICC[0]+s*Math.cos(a-TAU/4)+w*Math.cos(a),ICC[1]+s*Math.sin(a-TAU/4)+w*Math.sin(a)];for(const s of[-5.4,-1.9,1.6,5.1])for(const w of[.9,4.15])masa('desk',...at(s,w),a,.8,1.08,.5);for(const s of[-3.4,.2])masa('kucuk',...at(s,-4.4),a+.35,.45,.98,.5);
      for(const g of[184,206,228]){const b=g*TAU/360;masa('kucuk',ICC[0]+Math.cos(b)*11.9,ICC[1]+Math.sin(b)*11.9,b+TAU/4,.45,.98,.4)}R.yer=[...at(-.1,-1.9),AR.y]}
    // girişin solunda ders kaydı bilgisayarları
    {const d0=R.doors[0],q=d0.e.at(d0.t-5.6,5.4),k=S.fr(q[0],q[1],d0.e.ang),SU=[.04,.16,.40,8];k.box(0,.72,0,.80,.05,4.4,OAK);for(const v of[-2.1,0,2.1])k.box(0,.36,v,.70,.70,.06,OAK);k.solid(-.45,-2.25,.45,2.25,{y0:R.y-1,y1:R.y+1.6});k.shade(0,0,1.5,5);for(const v of[-1.55,-.52,.52,1.55]){k.box(-.12,.76,v,.22,.02,.30,STEEL);k.box(-.16,.90,v,.05,.28,.05,STEEL);k.box(-.12,1.17,v,.035,.46,.76,BLK);k.sign('SuCourse',-.10,v,1.17,1,0,.71,.41,{bg:'#ffffff',lines:[['SuCourse',1.3,'#0b3b78'],['ders kaydı',.8,'#1459d9'],['09.00',.9,'#c2271b']],em:.8});k.box(.16,.755,v,.15,.02,.44,BLK);k.box(.16,.755,v+.32,.10,.025,.06,BLK)}
      for(const v of[-2.3,2.3])k.box(-.5,1.25,v,.05,2.5,.05,STEEL);k.box(-.5,2.35,0,.05,.55,4.65,SU);k.sign('SuCourse · DERS KAYDI',-.46,0,2.35,1,0,4.3,.42,{bg:'#0b3b78',fg:'#ffffff',em:.6});k.man(.80,-1.55,Math.PI,{an:A.IDLE});k.man(.82,1.55,Math.PI,{an:A.PHONE});R.kayit=k.at(1,0)}
    E.kit=mk(b=>{b(.02,.014,-.02,.24,.014,.34,[.95,.94,.90,7]);b(.02,.022,-.02,.235,.004,.004,[.5,.5,.5,7]);for(let i=0;i<9;i++)for(const s of[-1,1])b(.10-i*.022,.0225,-.02+s*.085,.003,.002,.13,[.15,.22,.5,7]);b(-.02,.032,.12,.13,.012,.012,[.85,.55,.05,8],.5);b(.22,.018,.34,.24,.018,.34,[.62,.63,.65,8]);b(.35,.125,.34,.02,.22,.34,[.62,.63,.65,8]);b(.338,.128,.34,.004,.19,.31,[.42,.62,.92,9]);b(.17,.029,.34,.11,.003,.29,[.05,.05,.055,7]);b(.16,.05,-.34,.07,.095,.07,[.10,.22,.40,2])});
    // kitaplıklar: yan yüzleri kiraz ağacı, ortasında açık renk kakma
    const shelf=(x,y,a,l,z=0,H=2.15)=>{const g=S.fr(x,y,a,R.y+z);g.box(0,.05,0,l,.1,.52,[.22,.10,.05,6]);g.box(0,H-.02,0,l,.05,.54,KIRAZ);for(const s of[-1,1]){g.box(s*l/2,H/2,0,.06,H,.56,KIRAZ);g.box(s*(l/2+.033),H/2,0,.008,H-.12,.07,[.80,.56,.22,6]);if(H>2)g.box(s*(l/2+.037),H-.25,0,.012,.26,.34,[.05,.12,.42,0]);g.quad(W,s>0?[l/2,.24]:[-l/2,-.24],s>0?[-l/2,.24]:[l/2,-.24],.1,H-.05,[.74,.70,.58,5])}g.shade(0,0,l+.8,1.3);g.solid(-l/2,-.27,l/2,.27,{y0:R.y+z-.4,y1:R.y+z+H})};
    const ok=(x,y,l,z)=>(z===ALT?!odada(x,y):true)&&[-1,-.5,0,.5,1].every(k=>{const X=x+k*Math.cos(ax+1.5708)*l/2,Y=y+k*Math.sin(ax+1.5708)*l/2;return inPoly(X,Y,R.P)&&uzak(X,Y)>RT+(z===ALT?3:2.6)&&!(z===ALT?odada(X,Y):lane(X,Y))&&SUT.every(q=>Math.hypot(q[0]-X,q[1]-Y)>1.05)&&[0,1,2,3].every(q=>inPoly(X+Math.cos(q*1.57)*1.1,Y+Math.sin(q*1.57)*1.1,R.P))});
    for(const[z]of KATLAR)for(let u=-34;u<34;u+=2.05)for(let v=-24;v<(z===ALT?36:18);v+=5.4){const x=-104+u*Math.cos(ax)-v*Math.sin(ax),y=-163+u*Math.sin(ax)+v*Math.cos(ax);if(z>0&&(Math.round((u+34)/2.05)%2||cosIci(u,v)))continue;if(ok(x,y,4.4,z)){shelf(x,y,ax+Math.PI/2,4.4,z);if(z===ALT){const g=S.fr(x,y,ax+Math.PI/2,AR.y);g.box(0,2.9,1.02,3.6,.05,.16,[1,.97,.90,9]);g.box(0,2.95,1.02,3.7,.05,.26,CER)}}}
    // salonun kuzeyinde, halının kenarında yelpaze gibi alçak kitaplıklar
    for(let k=0;k<10;k++){const b=(62+k*9.6)*TAU/360;shelf(ICC[0]+Math.cos(b)*11.5,ICC[1]+Math.sin(b)*11.5,b,3.3,ALT,1.2)}
    // dergilik: ön yüzü masalara, düz ahşap arkası cama bakar
    for(let k=0;k<4;k++){const b=(191+k*10)*TAU/360,g=S.fr(ICC[0]+Math.cos(b)*8.9,ICC[1]+Math.sin(b)*8.9,b,AR.y);g.box(.06,.56,0,.42,1.12,1.58,[.80,.60,.38,6]);g.box(0,1.14,0,.62,.05,1.62,[.05,.06,.06,2]);g.quad(W,[-.16,.78],[-.16,-.78],.1,1.08,[.74,.70,.58,5]);g.solid(-.27,-.79,.27,.79,{y0:AR.y-.4,y1:AR.y+1.2});g.shade(0,0,1.3,1.9)}
    // doğuda grup çalışma odalarının duvarı
    {const kn=i=>{let q=OQ;for(;q<60;q+=.1){const c=p(i,q,0);if(!inPoly(c[0],-c[2],R.P))break}return q-.1},yuz=(a,b,z0,z1,n,c)=>W.quad([a[0],R.y+z0,a[2]],[b[0],R.y+z0,b[2]],[b[0],R.y+z1,b[2]],[a[0],R.y+z1,a[2]],n,[[0,z0],[Math.hypot(b[0]-a[0],b[2]-a[2]),z0],[Math.hypot(b[0]-a[0],b[2]-a[2]),z1],[0,z1]],c),Y={y0:AR.y-.4,y1:AR.y+3.3};let no=0;
      for(let i=ODA[0];i<ODA[1];i++){const a=p(i+1,OQ,0),b=p(i,OQ,0),m=(i+.5)*DLM;yuz(a,b,ALT,-.35,[-Math.cos(m),0,Math.sin(m)],CREAM);col.seg(a[0],a[2],b[0],b[2],Y);const k=S.fr(...(q=>[q[0],-q[2]])(p(i+.5,OQ,0)),m+Math.PI,AR.y);k.box(.02,.10,0,.04,.20,OQ*DLM,[.05,.05,.055,2]);if(mod(i,3)!==1)continue;
        k.box(.03,1.10,0,.06,2.2,1.12,CER);k.box(.05,1.08,0,.06,2.08,.96,KIRAZ);k.box(.085,1.45,.22,.01,.9,.22,[.55,.66,.72,8]);k.box(.12,1.02,-.36,.06,.04,.14,STEEL);k.sign('GRUP ÇALIŞMA '+ ++no,.07,0,2.42,1,0,1.25,.20,{bg:'#0b3b78',fg:'#ffffff',em:.5})}
      for(const[i,s]of[[ODA[0],-1],[ODA[1],1]]){const a=p(i,OQ,0),b=p(i,kn(i),0),n=[-Math.sin(i*DLM)*s,0,-Math.cos(i*DLM)*s];if(s>0)yuz(a,b,ALT,-.35,n,CREAM);else yuz(b,a,ALT,-.35,n,CREAM);col.seg(a[0],a[2],b[0],b[2],Y)}}
    // göl camının önünde lacivert koltuklar, ikişer ikişer
    for(let i=0;i<8;i++){const a=2.72+(i>>1)*.36+(i%2)*.078,q=18.7,x=ICC[0]+Math.cos(a)*q,y=ICC[1]+Math.sin(a)*q;if(!inPoly(x+Math.cos(a),y+Math.sin(a),R.P))continue;const f=S.fr(x,y,a+Math.PI,AR.y),g={...f,circ:(u,v,w)=>f.circ(u,v,w,{y0:AR.y-.4,y1:AR.y+1.2})};sofa(g,0,0,0,.95,[.03,.055,.36,7]);if(i%3===0)g.man(.05,0,0,{an:A.SIT})}
    // danışma bankosu
    {const d=R.doors[0],g=S.fr(...d.e.at(d.t+5.6,5),d.e.ang+Math.PI/2);g.box(0,.55,0,4.6,1.1,.8,[.62,.38,.19,6]);g.box(0,1.12,0,4.8,.05,.95,[.10,.10,.11,2]);g.solid(-2.3,-.4,2.3,.4);g.sign('DANIŞMA',0,.41,.62,0,1,2.2,.32,{fg:'#f2efe6'});g.sign('DANIŞMA',0,-.41,.62,0,-1,2.2,.32,{fg:'#f2efe6'});register(g,1.2,0,1.14);register(g,-1.2,0,1.14);g.man(-.6,1.1,-Math.PI/2,{an:A.SERVE,...EMP});g.man(.9,1.1,-Math.PI/2,{an:A.IDLE,...EMP});
      const e=S.fr(...d.e.at(d.t,1.4),d.e.ang);for(const s of[-1,1])e.box(s*3.5,.75,0,.12,1.5,.7,STEEL);e.sign('BİLGİ MERKEZİ',0,.25,3.95,0,1,5.4,.42,{fg:'#3a1a12'});const b=S.fr(...d.e.at(d.t,-.45),d.e.ang);}
    // galerilerde ve raflarda dolaşanlar
    for(let i=0;i<14;i++){const a=r()*TAU,q=RT+1.9,x=ICC[0]+Math.cos(a)*q,y=ICC[1]+Math.sin(a)*q,h=[ALT,0,KAT][i%3];if(inPoly(x,y,R.P))C.add(x,y,a+(i%2?Math.PI:0),{an:[A.IDLE,A.PHONE,A.CROSS][r()*3|0],h:R.y+h,room:R})}
    // tavan aydınlatması
    for(let i=0;i<24;i++)for(const[,z]of KATLAR){const c=p(i*2+1,RT+2.2,z-(z===T?.07:.37));if(inPoly(c[0],-c[2],R.P))W.box(...c,.35,.03,.35,(i*2+1)*DLM,[1,.95,.85,9])}
    S.done();E.sounds.push({x:ICC[0],y:ICC[1],k:null,n:3});
    C.r=ortak;C.bal=-1;for(let i=0;i<965;i++)ortak()
}
