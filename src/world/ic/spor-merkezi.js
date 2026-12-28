// Spor Merkezi. Potalar, ağırlıklar ve tavla ../spor.js içinde
import * as THREE from 'three';
import {lerp} from '../../core.js';
import {clean} from '../buildings.js';
import {potalar,agirlik} from '../spor.js';
import {TAU,inset,nearEdge,im,RB,mk,M4,Qt,V3,S3,EU} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,fin}){
  // cam cephe ve kapı taban çizgisinde durur; ayaklı revak onun önündedir (blender/spor-merkezi.blend). R.pen: göl duvarındaki gerçek pencereler, güneydoğu köşesinden metre
  const P=clean(B(null,'sport').o),e=nearEdge(P,-314.6,204.5),R={name:'Spor Merkezi',H:4.4};door(R,e,e.l/2,7,3,{main:1,ramp:3.4});R.P=inset(P,.32);R.e=e;R.lake=nearEdge(P,-290,246);R.pen=[0,1,2,3].flatMap(k=>(k===2?[[1.05,1.95],[4.95,5.85]]:[0,1,2,3].map(i=>[1.1+1.325*i,2.1+1.325*i])).map(q=>q.map(x=>.5+7.297*k+x)));fin('sport',R);
}

export function insa(E,rooms,K){
  const{deck,sofa,plant,pick,r,EMP,STEEL,BLK,WHT}=K,{C}=E;
  const R=rooms.sport,S=new RB(E,R),e=R.e,f=S.fr(...e.at(e.l/2,0),e.ang),W=S.w,hw=e.l/2-.35,MB=[.88,.87,.84,2];R.D=62;R.rot=e.ang;const HUx=19.5;
    S.shell({wall:WHT,H:4.4,temel:2,win:(i,q)=>q.u[0]*e.u[0]+q.u[1]*e.u[1]>.99?[[8,q.l/2-3.7,.15,4.0],[q.l/2+3.7,q.l-8,.15,4.0]]:q.n[0]*R.lake.n[0]+q.n[1]*R.lake.n[1]>.99?R.pen.map(([a,b])=>[a-.32,b-.32,.7,2.44]):[],mull:1.25});
    S.slab(R.P,0,MB,true);
    // fuaye
    S.slab([f.at(-hw,.3),f.at(hw,.3),f.at(hw,11.5),f.at(-hw,11.5)],4.38,[.95,.95,.94,10],false);for(let i=0;i<14;i++)f.box(-32+i*4.9,4.35,5.8,1.5,.03,.3,[1,.97,.92,9]);
    for(let i=0;i<9;i++){const u=-28+i*7;if(i===4)continue;f.box(u,2.2,3,.75,4.4,.75,WHT);f.circ(u,3,.5);f.shade(u,3,1.6,1.6)}
    f.box(-13,.55,8.6,6.5,1.1,.9,[.60,.42,.25,6]);f.box(-13,1.12,8.6,6.7,.05,1.05,[.85,.85,.83,2]);f.solid(-16.3,8.1,-9.7,9.1);f.man(-13,9.6,-Math.PI/2,{an:A.SERVE,...EMP,top:0x14306e});f.sign('SPOR MERKEZİ',-13,8.13,.62,0,-1,3,.4,{fg:'#ffffff'});f.quad(W,[-9,11.3],[-17,11.3],0,2.2,[.55,.42,.30,5]);
    sofa(f,11,5.2,-Math.PI/2,2.6,[.86,.85,.82,7]);sofa(f,15.2,5.2,-Math.PI/2,2.6,[.86,.85,.82,7]);f.man(11,5.2,-Math.PI/2,{an:A.SIT});plant(f,8.8,5,1.3);plant(f,17.6,5,1.3);
    // masa tenisi
    for(const u of[-27.5,-22.9]){f.box(u,.76,6,1.52,.04,2.74,[.05,.16,.12,8]);f.box(u,.785,6,.02,.006,2.74,WHT);f.box(u,.86,6,1.7,.15,.02,[.85,.85,.85,7]);for(const a of[-.6,.6])for(const b of[-1,1])f.box(u+a,.38,6+b,.05,.76,.05,BLK);f.solid(u-.76,4.63,u+.76,7.37);f.shade(u,6,2.4,3.6)}f.man(-27.4,3.9,Math.PI/2,{an:A.SWAY});f.man(-27.6,8.2,-Math.PI/2,{an:A.SWAY});
    // iç duvarlar: (u0,v0)-(u1,v1) iki yüzlü, kapı aralıklı
    const wall=(p,q,H,c,gaps=[])=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),at=t=>[lerp(p[0],q[0],t/l),lerp(p[1],q[1],t/l)];let x=0;for(const[a,b]of[...gaps,[l,l]]){if(a>x){f.quad(W,at(x),at(a),0,H,c);f.quad(W,at(a),at(x),0,H,c);f.wall(at(x),at(a))}if(b>a){f.quad(W,at(a),at(b),2.6,H,c);f.quad(W,at(b),at(a),2.6,H,c)}x=b}};
    wall([-hw,11.5],[HUx,11.5],4.4,WHT,[[hw-26,hw-23],[hw-3.4,hw+3.4]]);f.sign('ANA SALON',0,11.42,3.1,0,-1,3,.45,{fg:'#14306e'});f.sign('SQUASH · TIRMANMA DUVARI',-24.5,11.42,3.1,0,-1,4.8,.4,{fg:'#14306e'});
    // ana salon: parke, saha çizgileri, mavi çelik çatı, mavi koltuklu tribün
    const HU=19.5,V0=11.6,V1=55.6,HH=8.6,CW=[.94,.93,.89,0];for(const s of[-1,1])wall(s<0?[-HU,V0]:[HU,V1],s<0?[-HU,V1]:[HU,V0],HH+1.2,CW);f.quad(W,[-HU,V1],[HU,V1],0,HH,CW);f.wall([-HU,V1],[HU,V1]);f.quad(W,[HU,V0],[-HU,V0],4.3,HH,CW);
    S.slab([f.at(-HU,V0),f.at(HU,V0),f.at(HU,V1),f.at(-HU,V1)],.012,[.74,.50,.27,1]);const cv=37.5,cu=-4,LN=(u,v,su,sv)=>f.box(cu+u,.022,cv+v,su,.012,sv,[.95,.95,.93,8]),PA=(u,v,su,sv)=>f.box(cu+u,.018,cv+v,su,.012,sv,[.03,.08,.30,8]);PA(0,-11.1,4.9,5.8);PA(0,11.1,4.9,5.8);for(const s of[-1,1]){LN(s*7.5,0,.06,28);LN(0,s*14,15,.06);LN(0,s*8.2,4.9,.06);for(const t of[-1,1])LN(t*2.45,s*11.1,.06,5.8)}LN(0,0,15,.06);for(let i=0;i<28;i++){const a=(i+.5)/28*TAU;f.box(cu+Math.cos(a)*1.8,.022,cv+Math.sin(a)*1.8,.06,.012,.42,[.95,.95,.93,8],a);if(i<14)for(const s of[-1,1]){const b=(i+.5)/14*Math.PI;f.box(cu+Math.cos(b)*6.6,.022,cv+s*(12.4-Math.sin(b)*6.6),.06,.012,1.5,[.95,.95,.93,8],s>0?-b:b)}}
    potalar(S,f,R,cu,cv,im());
    {const N=9,u0=10.2;for(let k=0;k<N;k++){const u=u0+k*.95,h=.45+k*.42;f.box(u+.47,h/2,cv,.95,h,34,[.55,.56,.58,0]);}deck(f,u0,cv-17,HU-.2,cv+17,u=>.45+.42*Math.floor((u-u0)/.95));f.wall([u0,cv-17],[u0,cv-1.2],{y0:R.y-1,y1:R.y+.4,low:1});f.wall([u0,cv+1.2],[u0,cv+17],{y0:R.y-1,y1:R.y+.4,low:1});for(const h of[.5,1])for(const s of[-1,1])f.box(u0-.06,h+.4,cv+s*9,.05,.05,15.6,WHT);
      const sg=mk(b=>{b(0,.30,0,.42,.05,.44,[.02,.10,.62,8]);b(-.2,.50,0,.05,.38,.44,[.02,.10,.62,8])}),pos=[];for(let k=0;k<N;k++)for(let v=-16.6;v<=16.6;v+=.52)if(Math.abs(Math.abs(v)-5.6)>.5)pos.push([u0+k*.95+.55,.45+k*.42,cv+v]);const me=new THREE.InstancedMesh(sg,im(),pos.length);pos.forEach(([u,z,v],i)=>{const p=f.at(u,v);Qt.setFromEuler(EU.set(0,e.ang+Math.PI,0));me.setMatrixAt(i,M4.compose(V3.set(p[0],R.y+z,-p[1]),Qt,S3))});me.receiveShadow=true;me.userData.dyn=1;me.computeBoundingSphere();S.g.add(me);for(let i=0;i<16;i++){const q=pick(pos);f.man(q[0],q[2],Math.PI,{an:pick([A.SIT,A.SIT,A.SITCUP]),up:q[1]-.12})}}
    // çatı: kavisli beyaz örtü ve mavi uzay kafes
    {const n=14,ar=u=>HH+4.4*(1-(u/HU)**2)-.2,q=(u,v,z)=>{const p=f.at(u,v);return[p[0],R.y+z,-p[1]]},BL=[.03,.08,.36,8];for(let i=0;i<n;i++){const a=lerp(-HU,HU,i/n),b=lerp(-HU,HU,(i+1)/n);W.quad(q(b,V0,ar(b)+1.2),q(a,V0,ar(a)+1.2),q(a,V1,ar(a)+1.2),q(b,V1,ar(b)+1.2),[0,-1,0],[[b,V0],[a,V0],[a,V1],[b,V1]],[.70,.74,.80,0]);for(const v of[V0+.02,V1-.02]){const o=v<20?[b,a]:[a,b];f.quad(W,[o[0],v],[o[1],v],HH-.3,Math.max(ar(a),ar(b))+1.2,CW)}}
      const bar=(A1,B1,w)=>{const d=[B1[0]-A1[0],B1[1]-A1[1],B1[2]-A1[2]],l=Math.hypot(...d);const a=q(...A1),b=q(...B1),v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),s=new THREE.Vector3(0,1,0).cross(v).normalize().multiplyScalar(w),t=new THREE.Vector3().crossVectors(v,s);for(const[x,y]of[[s,t],[t,s.clone().negate()],[s.clone().negate(),t.clone().negate()],[t.clone().negate(),s]]){const nn=x.clone().normalize();const c=(p,o,k)=>[p[0]+o.x+k.x,p[1]+o.y+k.y,p[2]+o.z+k.z];const k1=y.clone(),k2=y.clone().negate();W.quad(c(a,x,k2),c(b,x,k2),c(b,x,k1),c(a,x,k1),[nn.x,nn.y,nn.z],[[0,0],[l,0],[l,.1],[0,.1]],BL)}};
      for(let k=0;k<9;k++){const v=lerp(V0+2,V1-2,k/8);for(let i=0;i<n;i++){const a=lerp(-HU,HU,i/n),b=lerp(-HU,HU,(i+1)/n),m=(a+b)/2;bar([a,v,ar(a)],[b,v,ar(b)],.05);bar([a,v,ar(a)],[m,v+2.6,ar(m)+1],.028);bar([b,v,ar(b)],[m,v+2.6,ar(m)+1],.028);if(k<8){const v2=lerp(V0+2,V1-2,(k+1)/8);bar([a,v,ar(a)],[a,v2,ar(a)],.035);bar([m,v+2.6,ar(m)+1],[a,v2,ar(a)],.028)}}}
      for(let k=0;k<5;k++)for(let i=0;i<6;i++){const u=-15+i*6,v=17+k*9;f.box(u,ar(u)-.15,v,.9,.10,.9,[1,.98,.94,9])}for(let i=0;i<10;i++){const v=V0+3+i*4.4;for(const s of[-1,1])f.box(s*(HU-.05),HH-1.3,v,.06,1.5,3.4,[.72,.86,1,9])}}
    for(const[u,v,a,an]of[[-6,30,1.4,A.HANDS],[-4.2,29,2,A.SWAY],[-2,31.5,2.6,A.RUN],[-7,34,.6,A.RUN],[-3.4,33.4,1.7,A.IDLE],[-1,41,-1.5,A.HANDS],[-5,45,-1.2,A.RUN]])f.man(u,v,a,{an,no:EMP.no|PF.CUP,top:pick([0x1b1b1d,0xd8421d,0x14306e]),bot:0x15161a});agirlik(S,f,R,C,im());
    // fitness salonu: sağda, uzun kenarı göle bakar, cephenin yarısına kadar uzanır
    {const FV=33,X0=HU+.02,q=(a,b,c,d)=>[f.at(a,b),f.at(c,b),f.at(c,d),f.at(a,d)];S.slab(q(X0,.3,hw,FV),.012,[.10,.10,.11,13]);S.slab(q(X0+4.6,.3,hw,FV),.02,[.30,.20,.12,1]);S.slab(q(X0,.3,hw,FV),4.2,[.16,.165,.17,10],false);wall([HU,FV],[hw,FV],4.4,WHT);
      for(let k=0;k<7;k++){f.box(27.6,4.13,2.4+k*4.6,14.5,.05,.09,[1,.98,.94,9]);f.box(21.6,4.13,2.4+k*4.6,.09,.05,2.6,[1,.98,.94,9])}
      // fuayeden camlı giriş
      for(const[a,b]of[[.3,4.6],[7.4,11.5]]){f.glass(HU,2.1,(a+b)/2,.02,4.2,b-a,[1,1,1,0]);f.wall([HU,a],[HU,b]);for(const v of[a+.03,b-.03,(a+b)/2])f.box(HU,2.1,v,.10,4.2,.07,BLK)}f.box(HU,3.45,6,.10,1.7,2.9,[.10,.11,.12,8]);f.sign('FITNESS',HU-.07,6,3.45,-1,0,2.5,.52,{bg:'#14306e',fg:'#ffffff',em:.7});
      // göl cephesi: gerçekteki gibi dörtlü pencere sıraları
      {const L=S.fr(...R.lake.at(0,-.17),R.lake.ang);for(const[a,b]of R.pen){L.glass((a+b)/2,1.57,0,b-a,1.74,.012,[1,1,1,0]);L.quad(S.dk,[a,.1],[b,.1],.7,2.44,[1,1,1,0])}}
      f.box(HU+.06,1.6,22,.04,2.3,19,[.62,.68,.72,8]);
      // koşu bantları göle bakar
      for(let i=0;i<11;i++){const v=2.6+i*2.45,u=hw-2.3;f.box(u,.14,v,1.9,.18,.8,[.12,.12,.13,8]);f.box(u,.24,v,1.6,.02,.5,BLK);f.box(u+.85,.75,v,.10,1.3,.75,[.70,.71,.73,8]);f.box(u+.75,1.38,v,.08,.35,.55,BLK);f.box(u+.70,1.40,v,.01,.26,.42,[.25,.55,.85,9]);for(const s of[-1,1])f.box(u+.45,1.0,v+s*.38,.8,.05,.05,[.70,.71,.73,8]);f.solid(u-.95,v-.42,u+.95,v+.42);f.shade(u,v,2.4,1.4);if(i%3!==1)f.man(u-.1,v,0,{an:A.RUN,up:.22,...EMP})}
      // ağırlık makineleri: iki sıra
      for(const[u,n]of[[29.4,8],[25.6,8]])for(let i=0;i<n;i++){const v=3+i*3.5;f.box(u,.42,v,1.2,.10,.35,[.75,.30,.10,7]);f.box(u-.5,.75,v,.5,.10,.35,[.75,.30,.10,7]);f.box(u-1.1,1.1,v,.25,2.2,.8,[.55,.56,.58,8]);for(let k=0;k<8;k++)f.box(u-1.1,.25+k*.13,v,.32,.11,.5,BLK);f.box(u-.4,2.15,v,1.6,.07,.9,[.55,.56,.58,8]);f.solid(u-1.3,v-.5,u+.6,v+.5);f.shade(u-.3,v,2.6,1.6);if((i+(u>27?0:1))%2)f.man(u+.1,v,0,{an:A.SIT,...EMP})}
      // dambıllar, halter sehpaları, minderler
      for(let k=0;k<2;k++){f.box(20.5,.45+k*.5,22,.45,.07,17,[.45,.46,.48,8]);for(let i=0;i<32;i++){const p=f.at(20.5,13.9+i*.52);W.box(p[0],R.y+.56+k*.5,-p[1],.34,.14,.14,e.ang,BLK)}}f.solid(20.2,13.5,20.8,30.5);
      for(const v of[15.5,20.5,25.5]){f.box(22.9,.42,v,.4,.1,1.3,[.10,.10,.11,7]);for(const s of[-.5,.5])f.box(22.9+s,.65,v+.5,.06,1.3,.06,STEEL);f.box(22.9,1.18,v+.5,2.0,.04,.04,STEEL);for(const s of[-.85,.85])f.box(22.9+s,1.18,v+.5,.10,.42,.42,BLK);f.solid(22.5,v-.7,23.3,v+.7)}f.man(22.9,16.9,-Math.PI/2,{an:A.IDLE,...EMP});f.man(21.6,22.8,Math.PI,{an:A.CROSS,...EMP});for(let i=0;i<3;i++)f.box(22+i*1.6,.05,2.4,.8,.05,1.9,pick([[.1,.3,.6,7],[.6,.15,.3,7],[.15,.45,.3,7]]))}
    // squash kortları (cam arkalıklı) ve tırmanma duvarı: solda
    S.slab([f.at(-hw,11.5),f.at(-HU,11.5),f.at(-HU,44),f.at(-hw,44)],.012,[.45,.52,.58,2]);S.slab([f.at(-hw,11.5),f.at(-HU,11.5),f.at(-HU,44),f.at(-hw,44)],4.32,[.94,.94,.93,10],false);wall([-hw,44],[-HU,44],4.4,WHT);
    for(const v0 of[17,23.8]){const u0=-HU-6.2,u1=-hw+.1;S.slab([f.at(u1,v0),f.at(u0,v0),f.at(u0,v0+6.4),f.at(u1,v0+6.4)],.018,[.80,.62,.38,1]);for(const[a,b]of[[[u0,v0],[u1,v0]],[[u1,v0],[u1,v0+6.4]],[[u1,v0+6.4],[u0,v0+6.4]]]){f.quad(W,b,a,0,4.3,[.93,.91,.84,0]);f.quad(W,a,b,0,4.3,[.93,.91,.84,0]);f.wall(a,b)}for(const z of[.48,1.8,4])f.box(u1+.03,z,v0+3.2,.02,.05,6.3,[.70,.07,.05,0]);for(const s of[.03,6.37])f.box((u0+u1)/2,3.1,v0+s,u0-u1,.05,.02,[.70,.07,.05,0]);for(const t of[1.45,4.95])f.glass(u0,1.15,v0+t,.02,2.3,2.8,[1,1,1,0]);f.wall([u0,v0],[u0,v0+2.7]);f.wall([u0,v0+3.8],[u0,v0+6.4]);f.box((u0+u1)/2,4.25,v0+3.2,4,.03,.5,[1,.98,.94,9]);f.man(u0-3.2,v0+1.8,Math.PI-.2,{an:A.SWAY,...EMP});f.man(u0-4.2,v0+4.6,Math.PI+.3,{an:A.RUN,...EMP})}
    {const B=[.45,.32,.19,0];for(let i=0;i<8;i++){const u=-HU-1.4-i*1.9;f.box(u,2.1,43.4-(i%3)*.22,1.92,4.2,.5,B)}for(let i=0;i<120;i++)f.box(-HU-.6-r()*14.6,.4+r()*3.6,43.02-.22*(((r()*3)|0)),.10+r()*.13,.08+r()*.10,.12,pick([[.8,.15,.1,7],[.1,.4,.75,7],[.9,.7,.1,7],[.2,.6,.3,7],[.85,.85,.8,7],[.55,.2,.6,7]]),r()*3);f.box(-HU-8,.15,41.4,15,.3,3,[.05,.12,.35,7]);f.wall([-hw,42.9],[-HU,42.9]);f.sign('SUDOSK TIRMANMA DUVARI',-HU-8,42.55,4.0,0,-1,5,.36,{bg:'#ffffff',fg:'#b3121a'});f.man(-HU-5,42.35,Math.PI/2,{an:A.HANDS,up:1.6,...EMP});f.man(-HU-6.2,40.6,Math.PI/2,{an:A.CROSS,...EMP})}
    f.quad(S.dk,[-hw+8,.36],[hw-8,.36],0,4,[1,1,1,0]);
    S.done();E.sounds.push({x:f.at(0,36)[0],y:f.at(0,36)[1],k:null,n:14})
}
