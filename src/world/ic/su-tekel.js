// SU Tekel Şarküteri: koyu tavan, kehribar ışıklı şişe rafları, önde kasa ve atıştırmalıklar, dipte soğutucular
import {clean} from '../buildings.js';
import {edge,nearEdge} from './ortak.js';
import {A} from '../people.js';
/** SU Tekel'in olduğu köşe apartman: cadde cephesi tek düz kenar */
const planTekel={o:[[-397.04,1134.32],[-390.21,1138.56],[-384.82,1142.62],[-395.4,1156.67],[-408.09,1148.99]],i:0};

export function plan(m,G,{B,door,cut,fin}){
  const b=B('SU TEKEL');b.o=planTekel.o;const P=clean(b.o),e=nearEdge(P,-401.7,1152.8),R={name:'SU Tekel',H:2.85,shop:1};planTekel.i=P.findIndex(p=>Math.hypot(p[0]+408.09,p[1]-1148.99)<.1);door(R,e,9.4,1.9,2.4,{main:1,ramp:1.7});R.y+=.30;R.front=[[e,6.2,14.5]];cut(R,e,6.2,14.5,2.75,-.8);R.P=[e.at(6.1,.3),e.at(14.4,.3),e.at(13.35,10.7),e.at(6.1,10.7)];R.e=e;fin('tekel',R)
}

export function insa(E,rooms,K){
  const{shop,buy,register,pick,jig,EMP,STEEL,BLK,CAN,BAG}=K,{col}=E;
  shop('tekel',{floor:[.62,.60,.57,2],wall:[.15,.16,.19,0],ceil:[.05,.05,.055,10],front:{cl:[.03,.045,.11,4],bc:[.03,.045,.11,4],step:1.55},n:6,fill(S,f,R,d){const DR2=[[.10,.40,.16,8],[.70,.10,.08,8],[.90,.72,.18,8],[.15,.28,.70,8],[.90,.90,.90,8],[.38,.18,.07,8],[.85,.42,.08,8]],BT=[[.32,.13,.03,8],[.05,.20,.08,8],[.70,.72,.72,8],[.50,.26,.05,8],[.10,.05,.04,8],[.16,.30,.12,8],[.62,.40,.10,8]],AMB=[1,.62,.22,9],SN=[[.90,.70,.05,7],[.80,.10,.08,7],[.10,.50,.20,7],[.60,.20,.60,7],[.95,.45,.05,7],[.15,.35,.75,7]];
    // şişe rafı: g çerçevesinde v boyunca uzar, +u tarafına bakar
    const rack=(g,v0,v1,H=2.5)=>{const n=Math.round((v1-v0)/1.15),w=(v1-v0)/n;g.box(-.02,H/2,(v0+v1)/2,.04,H,v1-v0,[.22,.12,.06,6]);for(let i=0;i<=n;i++)g.box(.17,H/2,v0+i*w,.36,H,.045,[.16,.09,.05,6]);for(let z=0;z<6;z++){const y=.18+z*.40;g.box(.17,y,(v0+v1)/2,.36,.03,v1-v0,[.20,.11,.06,6]);if(z)g.box(.05,y-.03,(v0+v1)/2,.03,.025,v1-v0-.1,AMB);for(let i=0;i<n;i++){const c1=pick(BT),c2=pick(BT);for(let k=0;k<7;k++){const c=k%3===2?c2:c1,h=.21+.06*((z+i)%2),v=v0+i*w+.12+k*(w-.2)/6.6;g.box(.21,y+.015+h/2,v,.075,h,.075,c);g.box(.21,y+.045+h,v,.03,.08,.03,c)}}}g.box(.20,H+.05,(v0+v1)/2,.44,.12,v1-v0,[.08,.05,.04,6])};
    rack(S.fr(...f.at(-3.24,0),f.a),1.3,9.6);const g=S.fr(...f.at(4.86,.4),f.a+Math.PI+.10);rack(g,-9.2,-3.4);f.solid(-3.3,1.2,-2.85,9.6,{y0:R.y-1,y1:R.y+2.6});f.wall([4.10,3.6],[3.55,9.8],{y0:R.y-1,y1:R.y+2.6});
    // soğutucular
    for(let i=0;i<5;i++){const u=-2.55+i*1.27,v=10.25;f.box(u,1.05,v+.34,1.22,2.1,.10,[.80,.84,.88,0]);for(const s of[-.60,.60])f.box(u+s,1.05,v,.03,2.1,.7,[.05,.06,.08,8]);f.box(u,2.24,v,1.25,.30,.72,[.02,.08,.45,0]);f.box(u,2.05,v-.2,1.12,.04,.05,[.9,.96,1,9]);for(let z=0;z<5;z++){f.box(u,.18+z*.37,v,1.16,.02,.55,STEEL);const k=pick(DR2);for(let j=0;j<9;j++)f.box(u-.51+j*.127,.32+z*.37,v-.12,.075,.24+.05*(z%2),.075,j%3===2?pick(DR2):k)}f.glass(u,1.08,v-.35,1.16,1.8,.012,[1,1,1,0]);f.box(u+.49,1.1,v-.38,.03,.5,.03,STEEL)}f.wall([-3.2,9.85],[3.7,9.85]);f.sign('SOĞUK İÇECEKLER',0,9.86,2.24,0,-1,3.2,.24,{bg:'#0a2fa8',em:.8});
    // orta raf: cips ve çikolata
    f.box(-.35,.08,6.4,.8,.16,3.2,[.10,.11,.13,8]);f.box(-.35,.80,6.4,.04,1.5,3.2,[.30,.32,.35,8]);for(const s of[-1,1])for(let z=0;z<4;z++){f.box(-.35+s*.2,.20+z*.36,6.4,.38,.025,3.2,[.30,.32,.35,8]);for(let j=0;j<12;j++)f.box(-.35+s*.22,.35+z*.36,4.95+j*.264,.16,.25,.20,pick(SN),jig(.15))}f.solid(-.75,4.8,.05,8.0);f.shade(-.35,6.4,1.7,4.0);
    // kasa: önünde şekerleme rafı
    f.box(2.75,.52,3.0,2.3,1.04,.75,[.10,.11,.14,0]);f.box(2.75,1.06,3.0,2.4,.05,.90,[.16,.10,.06,6]);f.box(2.75,.10,2.61,2.2,.05,.02,AMB);f.solid(1.6,2.6,3.9,3.4,{y0:R.y-1,y1:R.y+1.3});register(f,3.35,3.02);for(let z=0;z<3;z++){f.box(2.5,.30+z*.27,2.50,1.7,.02,.22,[.30,.32,.35,8]);for(let i=0;i<13;i++)f.box(1.74+i*.127,.38+z*.27,2.48,.10,.13,.12,pick(SN))}for(let i=0;i<8;i++)f.box(1.80+i*.12,1.16,2.86,.09,.15,.12,pick(SN));f.box(4.35,1.35,2.2,.40,2.2,1.6,[.10,.11,.13,8]);for(let z=0;z<5;z++)for(let j=0;j<7;j++)f.box(4.12,.45+z*.42,1.55+j*.21,.08,.22,.12,pick(SN));f.solid(4.1,1.4,4.7,3.0,{y0:R.y-1,y1:R.y+2.4});
    buy(f,2.4,1.95,'SU Tekel',[['Kola',CAN],['Enerji içeceği',CAN],['Soda',CAN],['Cips',BAG]],2.2);f.man(2.7,3.85,-Math.PI/2,{an:A.SERVE,...EMP,top:0x0a2fa8});f.man(1.0,2.0,.9,{an:A.PHONE});f.man(-1.9,5.6,Math.PI,{an:A.IDLE});f.man(1.7,8.9,Math.PI/2,{an:A.CROSS});
    for(const[u,v]of[[-1.7,2.2],[1.8,1.6],[-1.7,5.2],[1.8,5.2],[-1.7,8.4],[1.8,8.4]]){f.box(u,R.H-.05,v,.9,.04,.12,[1,.90,.70,9]);f.box(u,R.H-.02,v,1.0,.05,.2,BLK)}
    // kapı önü: paletlerde su ve içecek kolileri, basamaklar
    for(let k=0;k<3;k++)f.out(0,-.055-k*.10,-.42-k*.36,2.3,.10,.38,[.46,.45,.43,4]);const y0=E.ground.surface(...(p=>[p[0],-p[1]])(f.at(-2.4,-.8)),0,{}).y-R.y;for(const[u,n]of[[-2.75,4],[-1.65,3],[2.1,4],[3.2,3]]){const p=f.at(u,-.75),y=E.ground.surface(p[0],-p[1],0,{}).y-R.y;f.out(u,y+.07,-.75,1.0,.13,.75,[.50,.36,.22,4]);for(let k=0;k<n;k++){f.out(u,y+.28+k*.29,-.75,.96,.27,.70,k%2?[.62,.78,.90,4]:[.72,.84,.93,4]);f.out(u,y+.28+k*.29,-.75,.97,.07,.71,[.12,.35,.75,4])}col.circle(p[0],-p[1],.5)}
    // dış cephe
    const W=S.E,top=R.H,sg=(t,u,v,z,nu,nv,w,h,o)=>{const p=f.at(u,v);E.signs.add(t,[p[0],R.y+z,p[1]],f.n(nu,nv),w,h,o)},BU=[.012,.075,.60,4];f.out(.85,top+.62,-.28,8.75,1.05,.60,BU);f.out(.85,top+.07,-.55,8.7,.05,1.1,[.05,.06,.10,4]);f.out(.85,top+.62,-.60,8.8,.05,.03,[.9,.9,.9,4]);
    for(const u of[-1.35,3.15])sg('',u,-.60,top+.62,0,-1,4.2,.95,{bg:'#0a34c4',lines:[['SU TEKEL',1.35,'#ffffff'],['ŞARKÜTERİ',.62,'#cfe0ff']],em:1.05});
    // köşeyi dönen bant ve dikey tabela
    {const e=edge(clean(planTekel.o),planTekel.i),g=S.fr(...e.at(0),e.ang);g.out(2.2,R.y-g.h+top+.62,-.30,5.0,1.05,.60,BU);const s2=(t,u,z,w,h,o)=>{const p=g.at(u,-.61);E.signs.add(t,[p[0],R.y+z,p[1]],e.n,w,h,o)};s2('SU TEKEL',2.3,top+.62,3.9,.80,{bg:'#0a34c4',em:1.05});g.out(2.2,R.y-g.h+1.3,-.06,4.2,2.6,.14,[.03,.045,.11,4]);g.out(2.2,R.y-g.h+1.5,-.14,3.6,1.9,.03,[.10,.13,.17,4]);for(const u of[.6,2.2,3.8])g.out(u,R.y-g.h+1.5,-.17,.08,2.0,.05,[.03,.045,.11,4]);
      const q=f.at(5.55,-.62),V=(t,p,n,z,w,h,o)=>E.signs.add(t,[p[0],R.y+z,p[1]],n,w,h,o);
      // yuvarlak çıkma tabelalar
      for(const u of[-3.2,5.0]){const n1=f.n(1,0);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;f.out(u,top+2.0+Math.sin(a)*.42,-.95+Math.cos(a)*.42,.10,.26,.26,BU)}f.out(u,top+2.0,-.95,.09,.72,.72,BU);f.out(u,top+2.0,-.25,.05,.05,.6,[.3,.3,.32,4]);for(const s of[-1,1]){const p=f.at(u+s*.055,-.95);V('',p,f.n(s,0),top+2.0,.74,.52,{bg:'#0a34c4',lines:[['SU',1.1,'#ffffff'],['TEKEL',.8,'#ffffff']],em:.9})}}
      f.out(4.95,top+4.3,-.42,.16,3.0,.62,BU);for(const s of[-1,1]){const p=f.at(4.95+s*.09,-.42);V('',p,f.n(s,0),top+4.3,.56,2.9,{bg:'#0a34c4',lines:[['S',1,'#fff'],['U',1,'#fff'],['',.4,'#fff'],['T',1,'#fff'],['E',1,'#fff'],['K',1,'#fff'],['E',1,'#fff'],['L',1,'#fff']],em:.95})}}
    f.sign('SU SHOP',.2,9.82,2.62,0,-1,1.6,.22,{bg:'#0a2fa8',em:.5})}});
}
