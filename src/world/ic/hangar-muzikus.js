// Hangar: Muzikus akustik gecesi
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';
const WARM=[1,.72,.38,9];

export function plan(m,G,{B,door,cut,fin}){
  const P=clean(B('Hangar').o),e=nearEdge(P,7.5,-343.4),R={name:'Hangar · Muzikus',H:3.1,shop:1};door(R,e,6.6,2.6,2.5,{main:1,ramp:1.6});R.front=[[e,5.1,8.1]];cut(R,e,5.1,8.1,2.65,-.6);R.P=[e.at(.35,.3),e.at(13.2,.3),e.at(13.2,10.2),e.at(.35,10.2)];fin('muz',R)
}

export function insa(E,rooms,K){
  const{deck,shop,gsign,buy,pick,jig,BLK,CUP}=K;
  shop('muz',{floor:[.34,.33,.31,0],wall:[.30,.31,.32,8],ceil:[.11,.11,.115,0],front:{cl:[.05,.05,.055,4],bc:[.05,.05,.055,4],step:1.5},n:5,fill(S,f,R,d){const PA=[.58,.42,.26,6],RUG=[[.45,.09,.08,3],[.10,.20,.34,3],[.50,.34,.12,3]];R.D=30;
    gsign(S,d,'MUZİKUS · akustik gece',2.86,2.8,.34,{bg:'#1c1410',fg:'#ffd9a0',em:.7},d.t,-.25);
    for(let i=0;i<13;i++)f.box(-6.0+i*1.0,1.5,10.12,.06,3,.08,[.20,.21,.22,8]);
    // alçak sahne, halılar, perde ışıkları
    f.box(1.0,.13,8.4,5.6,.26,2.9,PA);f.box(1.0,.268,8.3,3.8,.012,2.2,RUG[0]);f.box(1.0,1.65,9.95,6.4,2.7,.06,[.16,.05,.05,7]);f.sign('MUZİKUS',1.0,9.9,2.15,0,-1,3.4,.72,{fg:'#ffd9a0'});for(let i=0;i<9;i++)for(let k=0;k<5;k++)f.box(-2+i*.75,.6+k*.5+.12*((i+k)%2),9.88,.03,.04,.03,WARM);deck(f,-1.8,6.95,3.8,9.85,.26);for(const u of[-1.4,3.4])f.circ(u,7.3,.18);
    const stool=(u,v,h=0,c=PA)=>{f.box(u,h+.42,v,.36,.05,.36,c);for(const a of[-.13,.13])for(const b of[-.13,.13])f.box(u+a,h+.2,v+b,.03,.40,.03,BLK)};
    const gtr=(u,v,h)=>{f.box(u-.05,h+.80,v-.27,.40,.32,.10,[.72,.42,.16,6]);f.box(u-.05,h+.80,v-.325,.13,.13,.01,[.05,.03,.02,0]);f.box(u+.42,h+.94,v-.27,.62,.055,.04,[.20,.11,.06,6]);f.box(u+.78,h+1.02,v-.27,.14,.09,.03,[.12,.07,.04,6])};
    const N={no:PF.BAG|PF.PACK|PF.SKIRT|PF.CUP|PF.PHONES,h:R.y+.26};for(const[u,g,x]of[[-.6,1,{flags:PF.CAP}],[1.0,1,{fem:1}],[2.6,0,{}]]){stool(u,8.3,.26);f.man(u,8.28,-Math.PI/2,{an:A.SIT,up:.27,...x,no:N.no});if(g)gtr(u,8.3,.26);f.box(u+.38,.95,7.62,.025,1.35,.025,BLK);f.box(u+.30,1.62,7.66,.18,.03,.03,BLK);f.box(u+.20,1.62,7.70,.05,.05,.12,[.25,.25,.26,8])}f.box(2.6,.50,7.95,.34,.46,.34,[.66,.45,.24,6]);
    for(const u of[-1.4,3.4]){f.box(u,.85,7.3,.34,.62,.32,BLK);f.box(u,.25,7.3,.05,.6,.05,BLK)}
    // yirmi dinleyici: palet sedirler, puflar, arkada ayakta duranlar
    f.box(1,.006,4.6,6.6,.012,3.2,RUG[1]);const pal=(u,v,w)=>{for(let k=0;k<3;k++)f.box(u,.08+k*.14,v,w,.10,.72,PA);f.box(u,.44,v,w-.06,.08,.66,pick([[.62,.55,.42,7],[.45,.12,.10,7],[.18,.30,.36,7]]));f.shade(u,v,w+.6,1.3);f.solid(u-w/2,v-.36,u+w/2,v+.36,{y0:R.y-1,y1:R.y+.6})};
    pal(-1.0,5.4,2.6);pal(2.9,5.4,2.6);pal(-1.2,3.7,2.6);pal(3.0,3.7,2.6);for(const[v,U]of[[5.42,[-1.8,-1.0,-.2,2.1,2.9,3.7]],[3.72,[-2.0,-1.2,-.4,2.2,3.0,3.8]]])for(const u of U)f.man(u,v,Math.PI/2+jig(.25),{an:pick([A.SIT,A.SITCUP,A.SITCUP]),up:.03});for(const[u,v,a,an]of[[-4.6,5.0,1.1,A.SWAY],[-5.0,3.6,.9,A.DRINK],[-4.2,2.6,1.0,A.SWAY],[5.6,4.4,2.1,A.DRINK],[5.4,2.9,2.0,A.SWAY],[4.7,1.7,1.9,A.CROSS],[1.2,2.0,1.57,A.SWAY],[-1.6,1.9,1.5,A.DRINK]])f.man(u,v,a,{an});
    // çay köşesi, lambalar, ampul dizileri
    f.box(-5.3,.5,8.6,1.6,1.0,.6,PA);f.box(-5.3,1.02,8.6,1.7,.05,.7,[.20,.12,.07,6]);f.box(-5.6,1.28,8.6,.30,.46,.30,[.75,.45,.20,8]);for(let i=0;i<5;i++)f.box(-5.1+i*.13,1.10,8.5,.06,.10,.06,[.60,.15,.05,8]);f.solid(-6.1,8.3,-4.5,8.9);buy(f,-5.2,7.7,'Muzikus çay köşesi',[['Çay',CUP],['Sıcak çikolata',CUP]],1.6);for(let i=0;i<3;i++){const v=2.4+i*2.3;for(let k=0;k<17;k++){const t=k/16;f.box(-6.0+t*12.2,2.92-.42*Math.sin(Math.PI*t),v,.07,.10,.07,WARM)}}for(const[u,v]of[[-3.0,7.6],[5.2,7.4]]){f.box(u,.8,v,.04,1.6,.04,BLK);f.box(u,1.68,v,.34,.30,.34,WARM)}for(const[u,v]of[[-3.1,4.6],[.95,3.9],[5.0,5.4]]){f.box(u,.22,v,.4,.44,.4,PA);f.box(u,.50,v,.07,.10,.07,WARM)}
    const p=f.at(1,8);E.sounds.push({x:p[0],y:p[1],h:R.y,k:'muzikus',v:.80,R:8,n:0,room:R,akis:1})}});
}
