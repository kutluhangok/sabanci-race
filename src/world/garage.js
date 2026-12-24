// Sabancı Motorsports: SUCool'un yanındaki küçük modifiye garajı
import {taper} from './landmarks.js';
import {A,FL as PF} from './people.js';
const PL=2,RF=3,FL=4,BR=1;
export const GAR={x:-275,y:388,a:.29,w:9.6,v0:-2.4,v1:4.7};
const c=Math.cos(GAR.a),s=Math.sin(GAR.a);
export const garAt=(u,v)=>[GAR.x+u*c-v*s,GAR.y+u*s+v*c];
/** aracın garajdaki yeri: burnu kapıya bakar */
export const BAY=(()=>{const p=garAt(-.7,.9);return{x:p[0],z:-p[1],psi:-(GAR.a-Math.PI/2)}})();
export function buildGarage(S,E){const{col,C,signs,ground}=E,G=GAR,g0=E.sf(...garAt(0,-1)),f=S.fr(G.x,G.y,G.a,g0),hw=G.w/2,H=3.15,WL=[.80,.76,.68,PL],DK=[.05,.05,.055,FL],ST=[.55,.56,.58,FL],RD=[.62,.03,.04,FL],YE=[.92,.66,.03,FL],BL=[.06,.12,.30,FL],r=C.r,pick=l=>l[r()*l.length|0];
  ground.bare([garAt(-hw-.6,G.v1+.6),garAt(-hw-.6,G.v0-1),garAt(hw+.6,G.v0-1),garAt(hw+.6,G.v1+.6)]);
  // zemin: araziyi izleyen boyalı beton
  {const N=8,M=6,P=(i,j)=>{const p=garAt(-hw+G.w*i/N,G.v0+(G.v1-G.v0)*j/M);return[p[0],Math.max(E.sf(p[0],p[1]),g0-.05)+.05,-p[1]]};for(let i=0;i<N;i++)for(let j=0;j<M;j++){const e=i===0||i===N-1;S.w.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),[0,1,0],[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],(i+j)%2?[.30,.31,.32,FL]:[.36,.37,.38,FL])}for(const u of[-2.35,.95])f.box(u,.055,.8,.09,.02,5.0,YE)}
  const wall=(u0,v0,u1,v1,z0=-.6,z1=H,cl=WL,t=.24)=>{const L=Math.hypot(u1-u0,v1-v0);f.box((u0+u1)/2,(z0+z1)/2,(v0+v1)/2,L+.02,z1-z0,t,cl,Math.atan2(v1-v0,u1-u0))},seg=(u0,v0,u1,v1)=>{const p=f.at(u0,v0),q=f.at(u1,v1);col.seg(p[0],-p[1],q[0],-q[1])};
  wall(-hw,G.v1,hw,G.v1);wall(-hw,G.v0,-hw,G.v1);wall(hw,G.v0,hw,G.v1);seg(-hw,G.v1,hw,G.v1);seg(-hw,G.v0,-hw,G.v1);seg(hw,G.v0,hw,G.v1);
  // ön cephe: geniş kapı, sağda küçük vitrin duvarı
  wall(-hw,G.v0,-3.05,G.v0);wall(2.05,G.v0,hw,G.v0);wall(-3.05,G.v0,2.05,G.v0,2.62,H);seg(-hw,G.v0,-3.05,G.v0);seg(2.05,G.v0,hw,G.v0);
  f.box(-.5,2.60,G.v0+.02,5.2,.16,.34,DK);f.box(-.5,2.80,G.v0+.30,5.0,.42,.42,ST);for(const u of[-3.08,2.08])f.box(u,1.25,G.v0,.12,2.7,.32,[.75,.05,.05,FL]);for(let i=0;i<7;i++)for(const u of[-3.08,2.08])if(i%2)f.box(u,.2+i*.37,G.v0-.165,.125,.37,.01,[.92,.92,.90,FL]);
  f.box(3.4,1.55,G.v0-.13,2.0,1.25,.06,DK);f.lit(3.4,1.55,G.v0-.165,1.84,1.10,.02,[.95,.62,.25,4]);for(const u of[2.95,3.85])for(let k=0;k<8;k++){const t=k/8*Math.PI*2;f.box(u+Math.cos(t)*.24,1.55+Math.sin(t)*.24,G.v0-.19,.17,.17,.05,DK,0)}
  // tavan, kiremit çatı, saçak
  f.box(0,H-.03,(G.v0+G.v1)/2,G.w,.08,G.v1-G.v0,[.30,.30,.31,FL]);{const p=f.at(0,(G.v0+G.v1)/2);taper(S.w,p[0],p[1],g0+H,g0+H+1.45,G.w+.9,G.v1-G.v0+.9,G.w-3.2,.3,G.a,[1,1,1,RF]);f.box(0,H-.02,(G.v0+G.v1)/2,G.w+.86,.10,G.v1-G.v0+.86,[.86,.84,.80,FL])}
  // tabela
  {const n=f.n(0,-1),sg=(t,u,v,z,w,h,o,m=n)=>{const p=f.at(u,v);signs.add(t,[p[0],g0+z,p[1]],m,w,h,o)};f.box(0,3.62,G.v0-.42,8.4,1.0,.16,[.03,.03,.035,FL]);sg('',0,G.v0-.52,3.62,8.2,.92,{bg:'#0b0b0d',lines:[['SABANCI MOTORSPORTS',1.35,'#ffffff'],['MODİFİYE · JANT · KAPLAMA · YAZILIM',.55,'#ff3b30']],em:1.05});for(const u of[-4.35,4.35])f.lit(u,3.62,G.v0-.42,.10,1.0,.18,[1,.12,.08,4]);
    sg('',0,G.v1-.14,2.12,4.6,.92,{bg:'#101216',lines:[['SABANCI',.8,'#e9ecef'],['MOTORSPORTS',1.2,'#ff3b30']],em:1.2});sg('BOYA · ŞERİT · NEON',-hw+.14,2.0,2.35,2.6,.40,{bg:'#17191d',fg:'#ffd23a',em:.7},f.n(1,0))}
  // arka duvar: tezgâh, alet panosu, dolaplar
  f.box(-1.0,.86,G.v1-.52,4.4,.07,.72,[.45,.30,.17,FL]);for(const u of[-3.05,-1,1.05])f.box(u,.42,G.v1-.5,.09,.84,.6,DK);f.box(-1,1.42,G.v1-.15,4.2,.56,.03,[.20,.21,.23,FL]);for(let i=0;i<20;i++){const u=-2.95+i*.205;f.box(u,1.40+.05*(i%3),G.v1-.18,.035,.22+.10*(i%2),.02,i%4===1?RD:ST);if(i%3===0)f.box(u,1.55,G.v1-.18,.10,.06,.02,ST)}
  f.box(-2.5,.98,G.v1-.55,.30,.18,.26,RD);f.box(-1.7,.93,G.v1-.5,.42,.07,.22,DK);f.box(.4,1.00,G.v1-.5,.36,.24,.05,DK);f.lit(.4,1.01,G.v1-.53,.32,.20,.01,[.25,.55,.95,0]);
  for(const[u,cl]of[[1.75,RD],[2.55,RD],[3.35,BL]]){f.box(u,.52,G.v1-.48,.72,.95,.58,cl);for(let k=0;k<5;k++){f.box(u,.20+k*.17,G.v1-.785,.66,.14,.02,cl.map((q,i)=>i<3?q*1.25:q));f.box(u,.24+k*.17,G.v1-.80,.40,.018,.02,ST)}f.box(u,1.01,G.v1-.48,.74,.04,.60,DK)}
  // jant duvarı ve lastikler
  const rim=(u,z,v,cl)=>{for(let k=0;k<10;k++){const t=k/10*Math.PI*2;f.box(u,z+Math.sin(t)*.205,v+Math.cos(t)*.205,.09,.14,.14,DK)}for(let k=0;k<5;k++){const t=k/5*Math.PI*2+.3;f.box(u-.03,z+Math.sin(t)*.085,v+Math.cos(t)*.085,.05,.075,.075,cl)}f.box(u-.03,z,v,.06,.08,.08,cl)};for(let i=0;i<4;i++)for(let j=0;j<2;j++)rim(hw-.24,1.35+j*.62,-1.2+i*.66,[[.75,.76,.78,FL],[.62,.40,.10,FL],[.08,.08,.085,FL],[.75,.76,.78,FL],[.86,.86,.85,FL],[.45,.04,.04,FL],[.62,.40,.10,FL],[.08,.08,.085,FL]][i*2+j]);f.box(hw-.14,1.68,-.2,.03,1.5,2.9,[.16,.17,.18,FL]);
  for(const[u,v,n]of[[hw-.55,2.3,5],[hw-.55,1.55,3],[-hw+.55,3.6,4]]){for(let k=0;k<n;k++)for(let q=0;q<3;q++)f.box(u,.12+k*.225,v,.60,.20,.36,[.022,.022,.024,FL],q*1.047);const p=f.at(u,v);col.circle(p[0],-p[1],.36)}
  // sol duvar: spoyler rafı, tüpler, kompresör
  f.box(-hw+.35,1.75,-.1,.5,.05,3.4,DK);f.box(-hw+.35,1.90,-.8,.34,.03,1.4,[.03,.03,.034,FL]);f.box(-hw+.35,1.84,-1.3,.10,.14,.02,DK);f.box(-hw+.35,1.84,-.3,.10,.14,.02,DK);f.box(-hw+.35,1.90,.9,.30,.22,1.1,BL);f.box(-hw+.45,.42,-1.2,.5,.42,1.1,RD);f.box(-hw+.45,.72,-1.2,.34,.24,.5,DK);f.box(-hw+.38,.62,.6,.24,1.2,.24,[.05,.30,.55,FL]);f.box(-hw+.38,.62,.95,.24,1.2,.24,[.55,.06,.05,FL]);
  {const p=f.at(-hw+.4,-.3);seg(-hw+.75,-1.8,-hw+.75,1.2);seg(-hw,1.2,-hw+.75,1.2);seg(-3.2,G.v1-.95,3.8,G.v1-.95)}
  // ışıklar
  for(const v of[-.9,1.3,3.2])for(const u of[-2.4,.9]){f.box(u,H-.14,v,1.5,.05,.18,DK);f.lit(u,H-.175,v,1.42,.02,.12,[.85,.93,1,4])}f.lit(-.7,.06,G.v1-.17,7.4,.05,.04,[1,.10,.08,4]);
  // ustalar
  const OV={top:0x1b1d22,bot:0x1b1d22,flags:PF.CAP,no:PF.SKIRT|PF.HOOD|PF.PUFF|PF.PRINT|PF.STRIPE|PF.BAG|PF.PACK|PF.GLASS|PF.CHAIN,fixed:1};const man=(u,v,da,o)=>{const p=f.at(u,v);return C.add(p[0],p[1],G.a+da,{...OV,...o})};man(-1.9,G.v1-1.25,Math.PI/2,{an:A.SERVE});man(2.75,-.2,2.7,{an:A.CROSS});man(3.0,G.v0-1.1,-1.9,{an:A.PHONE});
  E.cars.push([...garAt(7.2,.9),G.a-Math.PI/2,'coupe',0x4c1d86]);
  return f}
