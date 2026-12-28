// SUSAM: sergi evi. Batıdaki çelik sundurmanın altından girilir (dışı blender/susam.blend); meşe basamaklı amfi, iki yanda taş merdiven, üst katta galeri
import {rng,lerp,clamp} from '../../core.js';
import {clean} from '../buildings.js';
import {inset,nearEdge} from './ortak.js';
import {A} from '../people.js';

/** batı cephesindeki üç büyük cam (kuzeybatı köşesinden metre), camın üstü ve kapının ortası; blender/susam.blend'deki boşluklarla aynı */
const CAM=[[1.08,7.22],[8.08,19],[19.78,26.1]],UST=9.15,KAPI=13.54;

export function plan(m,G,{B,door,cut,fin}){
  const P=clean(B('SUSAM').o),e=nearEdge(P,-39.5,-190.6),R={name:'SUSAM',H:9.25};door(R,e,KAPI,2.9,2.4,{main:1,ramp:1.6});R.e=e;R.P=inset(P,.32);const c=R.doors[0].c;R.fy=(x,y)=>{const v=-((x-c[0])*e.n[0]+(y-c[1])*e.n[1]);return R.y+3.6*clamp((v-14)/13,0,1)};for(const[a,b]of CAM)cut(R,e,a,b,UST);R.front=CAM.map(([a,b])=>[e,a,b]);fin('susam',R)
}

export function insa(E,rooms,K){
  const{deck,shop,gsign,art,pick,jig,r,BLK,WHT}=K;
  const fr=rooms.susam.doors[0];shop('susam',{floor:[.60,.60,.59,2],wall:[.93,.92,.90,0],ceil:[.13,.13,.14,10],front:{cl:[.09,.09,.10,4],bc:[.09,.09,.10,4],base:.14,h:UST+.12,step:1.22},n:18,win:(i,e)=>{if(e.l<30)return[];const g=e.n[1]<0,o=[];for(let k=0;k<6;k++){const a=.6+6.05*k,t=g?a:e.l-a-5.08;o.push([t,t+5.08,7.15,8.95]);if(g&&k<2)o.push([t,t+5.08,.76,3.14])}return o},fill(S,_,R,d){const f=S.fr(...R.e.at(8.6,0),R.e.ang)/* içerisi kapıya değil cepheye göre yerleşir */,cb=S.fr(...R.e.at(0,.05),R.e.ang);
    for(const[a,b]of CAM){for(let z=2.47;z<UST-.4;z+=.96)cb.out((a+b)/2,z,0,b-a,.06,.10,[.09,.09,.10,4]);for(const t of[a+.12,b-.12])cb.out(t,UST/2,0,.24,UST,.14,[.09,.09,.10,4]);cb.out((a+b)/2,UST-.12,0,b-a,.24,.14,[.09,.09,.10,4])}for(const t of[10.9,16.1])cb.out(t,UST/2,0,.22,UST,.15,[.09,.09,.10,4]);
    const UP=3.6,OK=[.74,.56,.36,6],ST=[.55,.55,.54,2],P=R.P,V=P.map(p=>[(p[0]-f.x)*Math.cos(f.a)+(p[1]-f.y)*Math.sin(f.a),-(p[0]-f.x)*Math.sin(f.a)+(p[1]-f.y)*Math.cos(f.a)]),cl=(v0)=>{const o=[];for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length],s=a[1]-v0,t=b[1]-v0;if(s>=0)o.push(a);if(s*t<0){const k=s/(s-t);o.push([lerp(a[0],b[0],k),v0])}}return o.map(q=>f.at(...q))};
    const uS=v=>{let m=20;for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];if((a[1]-v)*(b[1]-v)<0){const u=lerp(a[0],b[0],(v-a[1])/(b[1]-a[1]));if(u>5)m=Math.min(m,u)}}return m};
    S.slab(cl(27),UP,[.70,.69,.66,2],true);
    // taş merdivenler ve meşe oturma basamakları
    const u1=12.6;for(let i=0;i<20;i++){const v=14+13*(i+.5)/20,h=UP*(i+1)/20,r1=uS(v);for(const[a,b]of[[-8.3,-4.2],[u1,r1]]){f.box((a+b)/2,h/2-.3,v,b-a,h+.6,.66,ST);f.box((a+b)/2,h-.01,v-.30,b-a,.03,.05,[.22,.22,.22,2])}}
    for(let i=0;i<6;i++){const v0=14+13*i/6,h=UP*(i+1)/6,dv=13/6;f.box((u1-4.2)/2,h/2-.15,v0+dv/2,u1+4.2,h+.3,dv,OK);f.box((u1-4.2)/2,h-.09,v0-.006,u1+4.2,.02,.012,[.30,.20,.12,6]);deck(f,-4.2,v0,u1,v0+dv,h);for(let k=0;k<3;k++){const u=-2.6+r()*13.5;f.box(u,h+.05,v0+1.2,.5,.10,.5,pick([[.75,.12,.10,7],[.12,.25,.5,7],[.85,.6,.15,7],[.3,.32,.34,7]]))}if(i<5)for(let k=0;k<3;k++)if(r()<.62)f.man(-3+k*5+r()*3,v0+.42,-Math.PI/2+jig(.3),{an:pick([A.SITCUP,A.SIT,A.SIT]),up:h-.02})}
    for(const u of[-4.2,u1])for(let i=0;i<=13;i++){const v=14+i,h=UP*clamp(i/13,0,1);f.box(u,h+.55,v,.04,1.1,.04,BLK);if(i<13)for(const z of[.45,.8,1.12]){f.box(u,h+UP/26+z,v+.5,.04,.04,1.04,BLK)}}
    // giriş: danışma, çubuk heykel, sergi panoları
    f.box(-5.6,.55,4.4,.8,1.1,3,OK);f.box(-5.6,1.12,4.4,.9,.05,3.1,WHT);f.solid(-6,2.9,-5.2,5.9);f.man(-6.7,4.4,0,{an:A.SERVE});f.box(-5.7,1.3,3.7,.05,.32,.5,BLK);
    const sticks=(u,v,z,s)=>{const R2=rng(77+u*3|0);for(let i=0;i<70;i++){const a=R2()*6.28,q=R2()*.9*s,h=(1.4+R2()*1.6)*s,m=.45+.4*R2(),l=[.62*m+.2,.42*m+.1,.22*m,6];const p=f.at(u+Math.cos(a)*q*.6,v+Math.sin(a)*q*.6),t=f.at(u+Math.cos(a+1.6)*q,v+Math.sin(a+1.6)*q),b=[p[0],R.y+z,-p[1]],e=[t[0],R.y+z+h,-t[1]],D=[e[0]-b[0],e[1]-b[1],e[2]-b[2]],w=.022*s,uv=[[0,0],[.05,0],[.05,h],[0,h]];for(const[x,y]of[[1,0],[0,1]]){const A2=[b[0]-x*w,b[1],b[2]-y*w],B=[b[0]+x*w,b[1],b[2]+y*w],C2=[e[0]+x*w,e[1],e[2]+y*w],D2=[e[0]-x*w,e[1],e[2]-y*w];S.w.quad(A2,B,C2,D2,[y,.1,x],uv,l);S.w.quad(B,A2,D2,C2,[-y,.1,-x],uv,l)}}f.box(u,z+.1,v,1.6*s,.2,1.6*s,WHT);f.circ(u,v,.95*s,{y0:R.y+z-1,y1:R.y+z+2});f.shade(u,v,2.4*s,2.4*s,z)};sticks(8.2,7.2,0,1.25);
    let k=0;for(const v of[8.2,11.2])art(S,f,-8.22,v,1.95,1,0,1.9,1.5,k++);
    const panel=(u,v,z,w=3.6)=>{f.box(u,z+1.35,v,w,2.7,.16,WHT);f.solid(u-w/2,v-.1,u+w/2,v+.1,{y0:R.y+z-.6,y1:R.y+z+2.5});f.shade(u,v,w+.6,1,z);art(S,f,u-w*.24,v-.09,z+1.55,0,-1,1.35,1.55,k++);art(S,f,u+w*.24,v-.09,z+1.55,0,-1,1.35,1.55,k++);art(S,f,u,v+.09,z+1.55,0,1,2.4,1.6,k++)};panel(1.6,9.6,0);panel(13,10.5,0,3.2);
    // üst kat galerisi
    for(const v of[29.4,32.2,35,37.8])art(S,f,-8.22,v,UP+1.75,1,0,1.7,2.0,k++);for(const[u,v]of[[-2.5,32],[4,32],[10.5,32]])panel(u,v,UP);sticks(13.4,37,UP,.9);for(const[u,v]of[[-4.6,35],[4,35.2],[10.6,35.2]]){f.box(u,UP+.42,v,1.8,.10,.5,OK);f.box(u,UP+.2,v,1.5,.4,.4,BLK);f.shade(u,v,2.4,1,UP)}
    for(const[u,v,a,z]of[[-6.4,9.4,Math.PI,0],[-6.2,10.4,Math.PI,0],[1.2,8.1,Math.PI/2,0],[6,8.6,-.8,0],[1.6,3.6,1.2,0],[2.6,4,-2.2,0],[-6.6,32.4,Math.PI,UP],[-2.8,30.5,Math.PI/2,UP],[4.4,30.4,Math.PI/2,UP],[10.6,33.6,-Math.PI/2,UP],[-5.6,36.4,Math.PI,UP],[7,33.6,Math.PI/2,UP]])f.man(u,v,a+jig(.2),{an:pick([A.CROSS,A.IDLE,A.PHONE]),up:z});
    // açık tavan: borular ve ray ışıkları
    for(const u of[-6,2.5,11]){f.box(u,8.65,18.4,.55,.5,35,[.42,.43,.45,8]);f.box(u+1.6,8.85,18.4,.12,.12,35,[.6,.18,.12,8])}for(let i=0;i<8;i++)for(const u of[-7,-2,3.5,8.5]){f.box(u,8.45,3+i*4.5,.10,.24,.10,BLK);f.box(u,8.32,3+i*4.5,.13,.03,.13,[1,.94,.82,9])}
    gsign(S,d,'SUSAM',1.9,5.2,.95,{fg:'#f4f4f2',em:.35},4.15,-.06);f.sign('SERGİ: KAMPÜSTEN İZLER',-8.2,5.2,3.2,1,0,3.6,.4,{fg:'#1b1b1d'})}});
}
