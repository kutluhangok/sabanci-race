// Köpüklü: çeşmeli meydanın güney kanadı. Türk kahvesi, bakır cezveler, kilim renkleri
import {inPoly} from '../../core.js';
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A} from '../people.js';

export function plan(m,G,{door,cut,fin}){
  const b=m.buildings.find(b=>b.s==='dorm'&&b.o.some(p=>Math.hypot(p[0]-259.1,p[1]-25.3)<1)),q=clean(b.o),f=nearEdge(q,258.6,23.2),g=nearEdge(q,257.5,19.6),S={name:'Köpüklü',H:3.0,shop:1};door(S,f,f.l/2+.3,2,2.5,{main:1,ramp:1.6});S.front=[[f,.4,f.l],[g,0,g.l]];for(const[x,a,c]of S.front)cut(S,x,a,c,2.85);S.P=[[260.1,26.5],f.at(.2,.3),f.at(f.l,.3),g.at(g.l,.3),[262.6,11.4],[269.4,15.4],[275.3,15.4],[274.1,27.4]];fin('kopuklu',S)
}

export function insa(E,rooms,K){
  const{menu,shop,gsign,table,lamp,showcase,register,pick,EMP,WHT}=K;
  shop('kopuklu',{floor:[.40,.26,.16,1],wall:[.86,.76,.60,0],front:{cl:[.16,.09,.05,4],bc:[.25,.12,.07,4],base:.5},n:24,fill(S,f,R,d){gsign(S,d,'KÖPÜKLÜ',3.32,3.4,.6,{bg:'#3b1f12',fg:'#ffe2b8',em:.35});const DK=[.28,.15,.08,6],CU=[.72,.33,.16,8];const c=(u,v)=>{const p=f.at(u,v);return inPoly(p[0],p[1],R.P)&&[0,1,2,3].every(q=>inPoly(p[0]+Math.cos(q*1.57)*.7,p[1]+Math.sin(q*1.57)*.7,R.P))};
    showcase(f,-3.4,2.6,8.4,{c:DK,items:'pasta',top:CU});for(let i=0;i<7;i++){f.box(-3+i*.55,1.62,8.65,.14,.12,.14,CU);f.box(-3+i*.55+.14,1.66,8.65,.2,.02,.03,DK)}f.box(-.6,1.9,11.2,5.6,.06,.35,DK);f.box(-.6,2.3,11.2,5.6,.06,.35,DK);for(let i=0;i<16;i++)f.box(-3.2+i*.34,1.99+(i%2)*.4,11.2,.12,.14,.12,i%3?WHT:CU);for(const u of[-2,1])f.man(u,9.35,-Math.PI/2,{an:A.SERVE,...EMP,top:0x3b1f12});register(f,2.1,8.45);
    menu(f,-.6,11.3,2.68,0,-1,4.6,.5,[['KÖPÜKLÜ KAHVE · türk kahvesi · dibek · menengiç',1,'#ffe2b8']],'#2a160c',.5);const T=[[-3.6,2],[-3.4,4.6],[-1.9,6.2],[2.6,2.2],[2.7,4.8],[4.6,3.4],[5.2,6.2],[-5.6,3.6],[-5.8,6.4],[5.4,9.2],[0,5]];for(const[u,v]of T){if(!c(u,v))continue;f.box(u,.767,v,.5,.012,.5,[.62,.10,.10,7],.78);table(f,u,v,{w:.75,d:.75,c:[.45,.26,.14,6],cc:[.55,.14,.12,7],leg:DK,sit:.8,food:.4})}
    for(let i=0;i<8;i++){const u=-4.5+i*1.4,v=2+((i*3)%5)*1.3;if(c(u,v))lamp(f,u,v,2.25,[.22,.26,.22],pick([[1,.55,.20,9],[.95,.30,.25,9],[.35,.70,.85,9]]),.6)}for(let i=0;i<3;i++)f.man(.6+i*.7,7.4-.2*i,Math.PI/2,{an:pick([A.IDLE,A.PHONE])})}});
}
