// Bilgi Merkezi (kütüphane)
import {cosIci} from '../cospace.js';
import {lerp,inPoly} from '../../core.js';
import {prism} from '../landmarks.js';
import {clean} from '../buildings.js';
import {yeniBilgi} from '../yeni.js';
import {TAU,edge,inset,nearEdge,Loose,RB,mk,chairGeo} from './ortak.js';
import {A} from '../people.js';
const ICC=[-118,-152];

export function plan(m,G,{B,sf,door,cut,fin}){
  const yn=yeniBilgi(m.buildings.findIndex(b=>b.n==='Information Center')),P=clean(yn?.ic?.[0]??B('Information Center').o)/* revak dışarıda kalır */,e=nearEdge(P,-88.3,-144.3),R={name:'Bilgi Merkezi',H:3.7,car:1};door(R,e,e.l/2,6.4,3.5,{main:1});const s=nearEdge(P,-89.5,-185.3);let bt=0,bd=1e9;for(let t=5;t<s.l-5;t+=.5){const q=Math.abs(sf(...s.at(t,-2.5))-R.y);if(q<bd){bd=q;bt=t}}if(yn)bt=s.l*.7;/* gerçekteki yükleme kapısı, beş gözün dördüncüsü: yol oraya çıkar */door(R,s,bt,5.6,3.3,{ramp:4});R.P=inset(P,yn?.ic?.62:.32)/* içerideki duvar dıştaki pencerenin arkasında kalsın */;for(const d of R.doors)cut(R,d.e,d.t-d.w/2,d.t+d.w/2,d.h);
    const hs=P.map(p=>G.h(p[0],-p[1])),mn=Math.min(...hs),mx=Math.max(...hs);R.yeni=!!yn;R.top=(yn?23.75+yn.dz(p=>G.h(p[0],-p[1])):mn+(mx-mn)*.3-.2+12.6)-R.y;fin('ic',R)
}

export function insa(E,rooms,K){
  const{decks,sofa,register,pick,jig,r,EMP,OAK,STEEL,BLK,CREAM}=K,{C,col}=E;
  const R=rooms.ic,S=new RB(E,R),f=S.fr(ICC[0],ICC[1],0),W=S.w,NAVY=[.035,.045,.13,3],BLUE=[.025,.045,.19,8],RT=15.8,T=R.top;R.rot=.294;R.D=70;
    const zl=R.yeni?[3.75]:[3.75,7.35]/* kapıdan bakınca 2 kat; eski haritada 3 */,ring=(Rr,n=48)=>Array.from({length:n},(_,i)=>[ICC[0]+Math.cos(i/n*TAU)*Rr,ICC[1]+Math.sin(i/n*TAU)*Rr]);
    const west=e=>{const m=e.at(e.l/2);return m[0]<-131.5&&m[1]>-172},north=e=>e.at(0)[1]>-126,revak=e=>R.yeni&&e.l>14&&e.l<20&&e.n[0]>.9/* dışı tuğla, penceresiz */;
    S.shell({wall:CREAM,H:T,win:(i,e)=>{if(e.l<3)return[];const o=[];if(west(e)||north(e)){for(const z of[0,...zl])o.push([.35,e.l-.35,z+.35,z+3.1])}else{const n=Math.floor(e.l/6);for(let k=0;k<n;k++)for(const z of zl)o.push([(k+.25)*e.l/n,(k+.75)*e.l/n,z+1,z+2.8])}return o.filter(q=>!R.doors.some(d=>Math.abs((d.c[0]-e.a[0])*e.n[0]+(d.c[1]-e.a[1])*e.n[1])<.8&&Math.abs((d.c[0]-e.a[0])*e.u[0]+(d.c[1]-e.a[1])*e.u[1]-(q[0]+q[1])/2)<(d.w+q[1]-q[0])/2+.2))/* pencere kapıyı kapatmasın */.sort((a,b)=>a[0]-b[0])},skip:(i,e)=>e.l>3&&(west(e)||north(e)||!R.doors.some(d=>d.e.u[0]*e.u[0]+d.e.u[1]*e.u[1]>.999&&Math.abs((d.c[0]-e.a[0])*e.n[0]+(d.c[1]-e.a[1])*e.n[1])<.8))});
    // çok katlı pencereli duvarlar (kat kat örülür)
    for(let i=0;i<R.P.length;i++){const e=edge(R.P,i);if(e.l<=3||R.doors.some(d=>d.e.u[0]*e.u[0]+d.e.u[1]*e.u[1]>.999&&Math.abs((d.c[0]-e.a[0])*e.n[0]+(d.c[1]-e.a[1])*e.n[1])<.8))continue;const big=west(e)||north(e);{const a=e.at(0),b=e.at(e.l);col.seg(a[0],-a[1],b[0],-b[1])}
      const q=(t0,t1,z0,z1)=>{if(t1-t0<.01||z1-z0<.01)return;const A2=e.at(t1),B=e.at(t0);W.quad([A2[0],R.y+z0,-A2[1]],[B[0],R.y+z0,-B[1]],[B[0],R.y+z1,-B[1]],[A2[0],R.y+z1,-A2[1]],[-e.n[0],0,e.n[1]],[[-t1,z0],[-t0,z0],[-t0,z1],[-t1,z1]],CREAM)};
      if(revak(e)){q(0,e.l,0,T);continue}for(const[z,zt]of[0,...zl].map((z,i)=>[z,zl[i]??T])){const n=big?1:Math.max(1,Math.floor(e.l/6));for(let k=0;k<n;k++){const a=k*e.l/n,b=(k+1)*e.l/n,t0=big?a+.3:lerp(a,b,.25),t1=big?b-.3:lerp(a,b,.75),z0=z+(big?.35:1.0),z1=Math.min(zt-.4,z+3.0);q(a,t0,z,zt);q(t1,b,z,zt);q(t0,t1,z,z0);q(t0,t1,z1,zt);const m=Math.max(2,Math.round((t1-t0)/1.3));for(let j=0;j<=m;j++){const p=e.at(lerp(t0,t1,j/m),0);W.box(p[0],R.y+(z0+z1)/2,-p[1],.06,z1-z0,.12,e.ang,[.80,.81,.82,8])}for(const h of[z0,lerp(z0,z1,.7),z1]){const p=e.at((t0+t1)/2,0);W.box(p[0],R.y+h,-p[1],t1-t0,.06,.12,e.ang,[.80,.81,.82,8])}}}}
    S.slab(R.P,0,NAVY,true);
    // girişten salona mermer yol
    {const d=R.doors[0],q=(t,v)=>d.e.at(d.t+t,v);S.slab([q(-3.4,-.3),q(3.4,-.3),q(3.4,13.5),q(-3.4,13.5)],.012,[.80,.74,.62,2]);S.slab([q(-1.5,-.3),q(1.5,-.3),q(1.5,13.5),q(-1.5,13.5)],.02,[1,1,1,12]);const k=R.doors[1],g=(t,v)=>k.e.at(k.t+t,v);S.slab([g(-2.9,-.3),g(2.9,-.3),g(2.9,16),g(-2.9,16)],.012,[.80,.74,.62,2]);S.slab([g(-1.1,-.3),g(1.1,-.3),g(1.1,16),g(-1.1,16)],.02,[1,1,1,12])}
    // galeriler: döşeme, beyaz kavisli parapet, çelik korkuluk
    const n=48;for(const z of zl){const h=[ring(RT)];S.slab(R.P,z-.35,[.90,.90,.88,10],false,h);S.slab(R.P,z,NAVY,true,h);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,m=(a+b)/2,p=(t,q,y)=>[ICC[0]+Math.cos(t)*q,R.y+y,-(ICC[1]+Math.sin(t)*q)],N=[-Math.cos(m),0,Math.sin(m)],l=RT*(b-a);W.quad(p(b,RT,z-.75),p(a,RT,z-.75),p(a,RT,z+.42),p(b,RT,z+.42),N,[[0,0],[l,0],[l,1.2],[0,1.2]],[.95,.95,.94,0]);W.quad(p(a,RT+.18,z),p(b,RT+.18,z),p(b,RT+.18,z+.42),p(a,RT+.18,z+.42),N.map(v=>-v),[[0,0],[l,0],[l,.4],[0,.4]],[.95,.95,.94,0]);W.quad(p(b,RT,z+.42),p(a,RT,z+.42),p(a,RT+.18,z+.42),p(b,RT+.18,z+.42),[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.95,.95,.94,0]);W.quad(p(a,RT,z-.75),p(b,RT,z-.75),p(b,RT+.3,z-.75),p(a,RT+.3,z-.75),[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],[.9,.9,.88,0]);
        const c=[ICC[0]+Math.cos(m)*(RT+.08),ICC[1]+Math.sin(m)*(RT+.08)];for(const y of[.62,.80,1.0])W.box(c[0],R.y+z+y,-c[1],.045,.045,l+.03,m,STEEL);if(i%2===0){const c=[ICC[0]+Math.cos(a)*(RT+.08),ICC[1]+Math.sin(a)*(RT+.08)];W.box(c[0],R.y+z+.7,-c[1],.05,.6,.05,a,STEEL)}
        col.seg(p(a,RT+.1,0)[0],p(a,RT+.1,0)[2],p(b,RT+.1,0)[0],p(b,RT+.1,0)[2],{y0:R.y+z-.2,y1:R.y+z+2.6,low:1})}
      const xs=R.P.map(p=>p[0]),ys=R.P.map(p=>p[1]);decks.push({b:[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],in:(x,y)=>Math.hypot(x-ICC[0],y-ICC[1])>RT&&inPoly(x,y,R.P),y:()=>R.y+z})}
    S.slab(R.P,T-.05,[.90,.90,.88,10],false,[ring(RT)]);
    // kubbe: kare pencereli kasnak ve basık beyaz tavan
    {const PR=[[RT,T-.05],[RT-.2,T+.5],[RT-.5,T+1.35],[11,T+2.3],[5,T+3.0],[.05,T+3.2]];for(let j=0;j<PR.length-1;j++)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,m=(a+b)/2,[r0,h0]=PR[j],[r1,h1]=PR[j+1],p=(t,q,y)=>[ICC[0]+Math.cos(t)*q,R.y+y,-(ICC[1]+Math.sin(t)*q)],l=Math.hypot(h1-h0,r0-r1),N=[-Math.cos(m)*(h1-h0)/l,-(r0-r1)/l,Math.sin(m)*(h1-h0)/l];W.quad(p(b,r0,h0),p(a,r0,h0),p(a,r1,h1),p(b,r1,h1),N,[[0,0],[1,0],[1,1],[0,1]],j===1&&i%3?[.80,.90,1.0,9]:[.97,.97,.96,0])}}
    // lacivert kolonlar
    for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,x=ICC[0]+Math.cos(a)*(RT+1),y=ICC[1]+Math.sin(a)*(RT+1);if(!inPoly(x,y,R.P))continue;prism(W,x,y,R.y,R.y+.45,.62,.62,16,0,[.03,.03,.035,2]);prism(W,x,y,R.y+.45,R.y+T,.46,.46,18,0,BLUE);col.circle(x,-y,.55);S.sh.push([x,R.y,-y,2,2,0])}
    // iki kavisli merdiven
    for(const[a0,z0,z1,r0,r1]of[[2.2,0,zl[0],12.9,14.9],[3.75,zl[0],zl[1],RT-2.4,RT-.4]].slice(0,zl.length)){const sp=1.42,k=20,ang=(x,y)=>{let d=Math.atan2(y-ICC[1],x-ICC[0])-a0;return((d%TAU)+TAU)%TAU};const lv=z0?1:0;for(let i=0;i<k;i++){const a=a0+(i+.5)/k*sp,z=lerp(z0,z1,(i+1)/k),rm=(r0+r1)/2,x=ICC[0]+Math.cos(a)*rm,y=ICC[1]+Math.sin(a)*rm;W.box(x,R.y+z-.05,-y,r1-r0,.07,rm*sp/k+.05,a,[.70,.58,.42,6]);W.box(x,R.y+z-.22,-y,r1-r0-.2,.26,rm*sp/k+.02,a,[.94,.94,.93,0]);for(const q of[r0,r1]){const X=ICC[0]+Math.cos(a)*q,Y=ICC[1]+Math.sin(a)*q;W.box(X,R.y+z+.45,-Y,.035,.95,.035,a,STEEL);for(const h of[.95,.55])W.box(X,R.y+z+h,-Y,.05,.05,q*sp/k+.06,a,STEEL)}}
      for(let i=0;i<10;i++){const a=a0+i/10*sp,b=a0+(i+1)/10*sp;for(const q of[r0,r1])col.seg(ICC[0]+Math.cos(a)*q,-(ICC[1]+Math.sin(a)*q),ICC[0]+Math.cos(b)*q,-(ICC[1]+Math.sin(b)*q),{y0:R.y+z0-.3,y1:R.y+z1+2,low:1})}
      // varış sahanlığı parapetten geçer
      const la=a0+sp+.09;{const x=ICC[0]+Math.cos(la)*(r1-1+.6),y=ICC[1]+Math.sin(la)*(r1-.4);W.box(ICC[0]+Math.cos(la)*(RT-1.4),R.y+z1-.06,-(ICC[1]+Math.sin(la)*(RT-1.4)),3.2,.14,2.4,la,[.94,.94,.93,0])}
      decks.push({b:[ICC[0]-17,ICC[0]+17,ICC[1]-17,ICC[1]+17],in:(x,y)=>{const q=Math.hypot(x-ICC[0],y-ICC[1]),d=ang(x,y);return q>r0-.1&&q<r1+.1&&d<sp||q>RT-3&&q<RT+.6&&d>=sp&&d<sp+.18},y:(x,y)=>R.y+lerp(z0,z1,Math.min(1,ang(x,y)/sp))});R.gaps=(R.gaps||[]).concat([[la,z1]])}
    // sahanlıkların önündeki parapet engelini kaldır
    for(const L of col.h.values())for(const o of L)if(o.s&&o.y0!==undefined)for(const[la,z]of R.gaps){const mx=(o.a+o.c)/2-ICC[0],mz=-(o.b+o.d)/2-ICC[1],d=Math.atan2(mz,mx)-la;if(Math.abs(Math.hypot(mx,mz)-RT-.1)<.3&&Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.13&&Math.abs(o.y0-(R.y+z-.2))<.01)o.y0=o.y1=-1e4}
    // çalışma masaları: uzun lamba başlıklı ahşap masalar
    const desk=mk(b=>{b(0,.74,0,3.2,.05,1.5,[.66,.40,.20,6]);for(const x of[-1.45,1.45])b(x,.36,0,.10,.72,1.3,[.55,.32,.16,6]);b(0,1.02,0,3.0,.03,.05,[.60,.36,.18,6]);for(const x of[-1.3,1.3])b(x,.92,0,.05,.34,.05,[.60,.36,.18,6]);b(0,1.13,0,2.9,.14,.42,[.90,.88,.82,0]);b(0,1.055,0,2.8,.02,.32,[1,.92,.75,9]);b(-.9,.78,.45,.34,.02,.24,[.15,.15,.17,8]);b(-.9,.90,.34,.34,.22,.02,[.35,.45,.60,9]);b(.5,.785,-.45,.28,.05,.2,[.5,.12,.1,7]);b(1.0,.775,.42,.3,.03,.21,[.9,.9,.88,7])});
    const L=R.loose=new Loose(R,{desk:{geo:desk,sh:[4,2.4],r:.95,h:1.1},ch:{geo:chairGeo([.09,.17,.38,7],[.62,.38,.20,6],1),sh:[.85,.85],r:.24,h:.9}});
    for(const[x,y,a]of[[-6.5,6,.3],[-6.5,1.6,.3],[-7,-3,.3],[-6,-7.6,.3],[-1,-8.6,.3],[-1,8.8,.3],[4.6,-8,.3],[4.4,8.4,.3],[-11,3.8,.3],[-11,-1,.3]]){if(x>0&&Math.abs(y)<4.6)continue;const X=ICC[0]+x,Y=ICC[1]+y;L.add('desk',X,Y,a);for(const s of[-1,1])for(const d of[-1,0,1]){const u=d*.98,v=s*1.08,cx=X+u*Math.cos(a)-v*Math.sin(a),cy=Y+u*Math.sin(a)+v*Math.cos(a),ca=a-s*Math.PI/2;const ch=L.add('ch',cx,cy,ca);if(r()<.42)C.add(cx,cy,ca+jig(.15),{an:A.SIT,h:R.y+.05,room:R});else if(!(s>0&&d))E.acts.add({x:cx-Math.cos(ca)*.25,y:cy-Math.sin(ca)*.25,h:R.y,r:.8,t:'otur ve ders çalış',ok:()=>!ch.on,fn:({study})=>study({x:cx,y:cy,a:ca,h:R.y,R})})}}
    // girişin solunda ders kaydı bilgisayarları
    {const d0=R.doors[0],q=d0.e.at(d0.t-5.6,5.4),k=S.fr(q[0],q[1],d0.e.ang),SU=[.04,.16,.40,8];k.box(0,.72,0,.80,.05,4.4,OAK);for(const v of[-2.1,0,2.1])k.box(0,.36,v,.70,.70,.06,OAK);k.solid(-.45,-2.25,.45,2.25,{y0:R.y-1,y1:R.y+1.6});k.shade(0,0,1.5,5);for(const v of[-1.55,-.52,.52,1.55]){k.box(-.12,.76,v,.22,.02,.30,STEEL);k.box(-.16,.90,v,.05,.28,.05,STEEL);k.box(-.12,1.17,v,.035,.46,.76,BLK);k.sign('SuCourse',-.10,v,1.17,1,0,.71,.41,{bg:'#ffffff',lines:[['SuCourse',1.3,'#0b3b78'],['ders kaydı',.8,'#1459d9'],['09.00',.9,'#c2271b']],em:.8});k.box(.16,.755,v,.15,.02,.44,BLK);k.box(.16,.755,v+.32,.10,.025,.06,BLK)}
      for(const v of[-2.3,2.3])k.box(-.5,1.25,v,.05,2.5,.05,STEEL);k.box(-.5,2.35,0,.05,.55,4.65,SU);k.sign('SuCourse · DERS KAYDI',-.46,0,2.35,1,0,4.3,.42,{bg:'#0b3b78',fg:'#ffffff',em:.6});k.man(.80,-1.55,Math.PI,{an:A.IDLE});k.man(.82,1.55,Math.PI,{an:A.PHONE});R.kayit=k.at(1,0)}
    E.kit=mk(b=>{b(.02,.014,-.02,.24,.014,.34,[.95,.94,.90,7]);b(.02,.022,-.02,.235,.004,.004,[.5,.5,.5,7]);for(let i=0;i<9;i++)for(const s of[-1,1])b(.10-i*.022,.0225,-.02+s*.085,.003,.002,.13,[.15,.22,.5,7]);b(-.02,.032,.12,.13,.012,.012,[.85,.55,.05,8],.5);b(.22,.018,.34,.24,.018,.34,[.62,.63,.65,8]);b(.35,.125,.34,.02,.22,.34,[.62,.63,.65,8]);b(.338,.128,.34,.004,.19,.31,[.42,.62,.92,9]);b(.17,.029,.34,.11,.003,.29,[.05,.05,.055,7]);b(.16,.05,-.34,.07,.095,.07,[.10,.22,.40,2])});
    // kitaplıklar
    const shelf=(x,y,a,l,z=0,H=2.15,two=1)=>{const g=S.fr(x,y,a,R.y+z);g.box(0,.05,0,l,.1,.52,[.22,.10,.05,6]);g.box(0,H-.02,0,l,.05,.54,[.42,.19,.09,6]);for(const s of[-1,1])g.box(s*l/2,H/2,0,.06,H,.56,[.45,.20,.09,6]);for(const s of[-1,1]){g.box(s*(l/2+.035),H-.25,0,.012,.26,.34,[.05,.12,.42,0]);g.quad(W,s>0?[l/2,.24]:[-l/2,-.24],s>0?[-l/2,.24]:[l/2,-.24],.1,H-.05,[.55,.47,.36,5])}g.shade(0,0,l+.8,1.3);g.solid(-l/2,-.27,l/2,.27,{y0:R.y+z-.4,y1:R.y+z+H})};
    const ax=.294,lane=(x,y)=>R.doors.some(d=>{const dx=x-d.c[0],dy=y-d.c[1],v=-(dx*d.n[0]+dy*d.n[1]),t=dx*d.u[0]+dy*d.u[1];return v>-1&&v<16&&Math.abs(t)<4.4});const ok=(x,y,l)=>[-1,0,1].every(k=>{const X=x+k*Math.cos(ax+1.5708)*l/2,Y=y+k*Math.sin(ax+1.5708)*l/2;return inPoly(X,Y,R.P)&&Math.hypot(X-ICC[0],Y-ICC[1])>RT+2.6&&!lane(X,Y)&&[0,1,2,3].every(q=>inPoly(X+Math.cos(q*1.57)*1.1,Y+Math.sin(q*1.57)*1.1,R.P))});
    for(const z of[0,...zl])for(let u=-34;u<34;u+=2.05)for(let v=-24;v<18;v+=5.4){const x=-104+u*Math.cos(ax)-v*Math.sin(ax),y=-163+u*Math.sin(ax)+v*Math.cos(ax);if(z&&(Math.round((u+34)/2.05)%2||cosIci(u,v)))continue;if(ok(x,y,4.4))shelf(x,y,ax+Math.PI/2,4.4,z)}
    // batı camı önünde lacivert koltuklar
    for(let i=0;i<7;i++){const a=2.62+i*.19,q=18.6,x=ICC[0]+Math.cos(a)*q,y=ICC[1]+Math.sin(a)*q;if(!inPoly(x+Math.cos(a),y+Math.sin(a),R.P))continue;const g=S.fr(x,y,a+Math.PI);sofa(g,0,0,0,.95,[.03,.055,.36,7]);if(i%3===0)g.man(.05,0,0,{an:A.SIT})}
    // danışma bankosu
    {const d=R.doors[0],g=S.fr(...d.e.at(d.t+5.6,5),d.e.ang+Math.PI/2);g.box(0,.55,0,4.6,1.1,.8,[.62,.38,.19,6]);g.box(0,1.12,0,4.8,.05,.95,[.10,.10,.11,2]);g.solid(-2.3,-.4,2.3,.4);g.sign('DANIŞMA',0,.41,.62,0,1,2.2,.32,{fg:'#f2efe6'});g.sign('DANIŞMA',0,-.41,.62,0,-1,2.2,.32,{fg:'#f2efe6'});register(g,1.2,0,1.14);register(g,-1.2,0,1.14);g.man(-.6,1.1,-Math.PI/2,{an:A.SERVE,...EMP});g.man(.9,1.1,-Math.PI/2,{an:A.IDLE,...EMP});
      const e=S.fr(...d.e.at(d.t,1.4),d.e.ang);for(const s of[-1,1])e.box(s*3.5,.75,0,.12,1.5,.7,STEEL);e.sign('BİLGİ MERKEZİ',0,.25,3.95,0,1,5.4,.42,{fg:'#3a1a12'});const b=S.fr(...d.e.at(d.t,-.45),d.e.ang);}
    // galeride ve raflarda dolaşanlar
    for(let i=0;i<10;i++){const a=r()*TAU,q=RT+1.9,x=ICC[0]+Math.cos(a)*q,y=ICC[1]+Math.sin(a)*q;if(inPoly(x,y,R.P))C.add(x,y,a+(i%2?Math.PI:0),{an:pick([A.IDLE,A.PHONE,A.CROSS]),h:R.y+(i%3?zl[0]:0),room:R})}
    // tavan aydınlatması
    for(let i=0;i<34;i++){const a=i/34*TAU,q=RT+2.2;const x=ICC[0]+Math.cos(a)*q,y=ICC[1]+Math.sin(a)*q;if(inPoly(x,y,R.P))for(const z of zl.map(z=>z-.36))W.box(x,R.y+z,-y,.35,.03,.35,a,[1,.95,.85,9])}
    S.done();E.sounds.push({x:ICC[0],y:ICC[1],k:null,n:3})
}
