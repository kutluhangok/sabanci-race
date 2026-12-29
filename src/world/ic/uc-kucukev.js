// Küçükev: Üniversite Merkezi'nin doğu kanadında ahşap çatılı ev görünümü, ev yemekleri
import * as THREE from 'three';
import {Geo,lerp} from '../../core.js';
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{door,cut,fin}){
  const P=clean(m.buildings.find(b=>b.s==='uc'&&b.o.length>14).o);
  const k=nearEdge(P,153,-48.8),Q={name:'Küçükev',H:3.1,shop:1},t=43.2;door(Q,k,t+2.6,1.9,2.4,{main:1,ramp:1.6});Q.front=[[k,t-5.2,t+5.2]];Q.P=[k.at(t-6.2,.3),k.at(t+6.2,.3),k.at(t+6.2,8.6),k.at(t-6.2,8.6)];cut(Q,k,t-5.2,t+5.2,2.9);Q.t=t;fin('kev',Q)
}

export function insa(E,rooms,K){
  const{menu,shop,table,lamp,plant,showcase,register,pick,jig,EMP,STEEL}=K,{col}=E;
  const S=shop('kev',{floor:[.62,.42,.25,1],wall:[.93,.88,.76,0],ceil:[.80,.66,.48,6],front:{cl:[.36,.20,.10,4],bc:[.36,.20,.10,4],base:.7,step:1.5},n:16,fill(S,f,R,d){const u0=R.t-d.t,DK=[.45,.27,.14,6];f.x;const g=S.fr(...d.e.at(R.t,0),d.e.ang); // g: dükkânın ortası
      for(const u of[-6.1,6.1])for(let i=0;i<4;i++)g.box(u*.99,1.5,1+i*2.3,.12,3,.14,DK);for(let i=0;i<7;i++)g.box(-5.4+i*1.8,2.98,4.4,.14,.16,8.2,DK);
      showcase(g,-5,.6,6.1,{c:[.80,.64,.42,6],items:'food'});menu(g,-3.6,8.5,2.3,0,-1,2.2,.9,[['GÜNÜN YEMEKLERİ',1,'#ffe9b0'],['kuru fasulye · pilav',.8,'#fff'],['karnıyarık · mantı',.8,'#fff']],'#2b2b26',.35);menu(g,-1,8.5,2.3,0,-1,2,.9,[['ÇORBALAR',1,'#ffe9b0'],['mercimek · ezogelin',.8,'#fff'],['yayla · tarhana',.8,'#fff']],'#2b2b26',.35);
      g.box(-2.2,.45,8.1,5.6,.9,.7,STEEL);for(let i=0;i<5;i++){g.box(-4.4+i*1.1,1.05,8.1,.5,.3,.5,[.6,.6,.62,8]);g.box(-4.4+i*1.1,1.22,8.1,.42,.04,.42,pick([[.75,.35,.1,7],[.8,.6,.2,7],[.5,.15,.08,7]]))}for(const u of[-3.6,-1])g.man(u,7.1,-Math.PI/2,{an:A.SERVE,...EMP,top:0xf2ead8,flags:PF.CAP});register(g,.2,6.15);
      for(const[u,v]of[[-4.3,1.5],[-4.3,3.7],[-1.6,1.5],[-1.6,3.7],[4.6,4.2],[4.6,6.4],[1.6,3.9]]){g.box(u,.765,v,1.0,.012,.82,[.72,.10,.09,7]);table(g,u,v,{w:1.1,d:.8,c:[.70,.48,.28,6],cc:[.52,.31,.16,6],leg:DK,sit:.7,food:.9,n:4})}
      for(let i=0;i<5;i++)lamp(g,-4.6+i*2.3,2.6,2.3,[.34,.2,.34],[1,.75,.42,9],.6);g.box(5.95,1.9,2,.05,.7,1,[.25,.40,.55,0]);g.box(5.9,1.9,4.4,.05,.9,.7,[.7,.55,.3,0]);plant(g,5.5,.8,1);for(let i=0;i<3;i++)g.man(1.2+i*.7,5.1-.15*i,Math.PI/2,{an:pick([A.IDLE,A.PHONE])})}});
   // dış cephe: sıvalı duvar, beşik çatı saçağı, panjurlar, çiçek kasaları, tabela
   const R=rooms.kev,k=R.doors[0].e,g=S.fr(...k.at(R.t,0),k.ang),o=S=>S,G2=new Geo,DK=[.40,.22,.11,4],TI=[1,1,1,3];const out=(u,z,v,a,b,c,cl,r=0)=>{const p=g.at(u,v);G2.box(p[0],R.y+z,-p[1],a,b,c,k.ang+r,cl)};
   for(const u of[-5.45,5.45])out(u,1.5,-.12,.5,3.2,.5,[.95,.90,.78,2]);out(0,3.15,-.15,11.4,.5,.5,[.95,.90,.78,2]);for(let i=0;i<9;i++)out(-5.2+i*1.3,2.98,-1.0,.12,.14,1.9,DK);
   // beşik alınlık
   {const q=(u,z,v)=>{const p=g.at(u,v);return[p[0],R.y+z,-p[1]]},n=g.n(0,-1),N=[n[0],0,-n[1]],hw=6.2,h0=3.05,h1=6.0,v=-1.95;G2.poly([q(-hw+.5,h0+.2,-.5),q(hw-.5,h0+.2,-.5),q(0,h1-.15,-.5)],N,p=>[0,p[1]],[.95,.90,.78,2]);for(const s of[-1,1]){const nn=g.n(-s*0,0),l=Math.hypot(hw,h1-h0),up=[(h1-h0)/l*s*Math.cos(k.ang),hw/l,-(h1-h0)/l*s*Math.sin(k.ang)];const A1=q(s*hw,h0,v),B1=q(0,h1,v),C1=q(0,h1,.6),D1=q(s*hw,h0,.6),uv=[[0,0],[l,0],[l,2.5],[0,2.5]];G2.quad(...(s>0?[A1,D1,C1,B1]:[A1,B1,C1,D1]),up,s>0?[[0,0],[0,2.5],[l,2.5],[l,0]]:uv,TI);G2.quad(...(s>0?[B1,C1,D1,A1]:[D1,C1,B1,A1]),up.map(x=>-x),uv,DK)}
     for(const s of[-1,1])for(let i=0;i<12;i++){const t=(i+.5)/12;out(s*hw*(1-t),lerp(h0,h1,t)-.06,v,hw/12+.08,.22,.08,DK)}out(0,h1-1.0,-.62,.9,.9,.1,DK);out(0,h1-1.0,-.68,.7,.7,.06,[.55,.70,.80,4])}
   for(const s of[-5.1,5.1]){out(s,.02,-1.85,.16,6.1,.16,DK);col.circle(...(p=>[p[0],-p[1],.15])(g.at(s,-1.85)))}for(const u of[-3.6,-1.4]){out(u,.62,-.32,1.5,.22,.28,[.45,.20,.10,4]);for(let i=0;i<9;i++)out(u-.6+i*.15,.80,-.32+jig(.06),.13,.15,.13,pick([[.85,.10,.14,4],[.95,.75,.80,4],[.9,.6,.05,4],[.2,.42,.14,4]]),i)}
   const me=new THREE.Mesh(G2.build(),E.mats.w);me.castShadow=me.receiveShadow=true;me.matrixAutoUpdate=false;E.scene.add(me);const p=g.at(0,-.66);E.signs.add('KÜÇÜKEV',[p[0],R.y+3.95,p[1]],k.n,4.6,.95,{bg:'#5a2f17',lines:[['KÜÇÜKEV',1.6,'#ffe9c4'],['ev yemekleri',.7,'#ffd08a']],font:'700',em:.35});
   for(const[u,v,um]of[[-4.2,-4.6,1],[-.8,-4.9,0],[3.4,-4.4,1]]){const q=g.at(u,v);E.cafe(q[0],q[1],um?[.45,.10,.08]:null,3)}
}
