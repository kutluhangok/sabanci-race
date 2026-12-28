// Öğrenci Birliği: dışarıdan yalnız kapı görünür, RadyoSU DJ Stüdyosu içerideki ikinci bölmede
import {prism} from '../landmarks.js';
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {ardaKur} from '../arda.js';
import {A,FL as PF} from '../people.js';
const LIT=[1,.95,.86,9];

export function plan(m,G,{door,cut,fin}){
  const P=clean(m.buildings.find(b=>b.s==='uc'&&b.o.length>14).o),e=nearEdge(P,153,-48.8),R={name:'Öğrenci Birliği',H:3.2,shop:1};door(R,e,6,2.1,2.5,{main:1,ramp:1.6});R.front=[[e,4.8,7.2]];R.P=[e.at(4.2,.3),e.at(15.8,.3),e.at(15.8,12.1),e.at(4.2,12.1)];cut(R,e,4.8,7.2,2.75,-.8);fin('djs',R)
}

export function insa(E,rooms,K){
  const{shop,gsign,iwall,table,sofa,lamp,plant,pick,OAK,STEEL,BLK,WHT}=K;
  shop('djs',{floor:[.62,.58,.52,2],wall:[.88,.86,.81,0],ceil:[.90,.90,.88,10],front:{cl:[.10,.10,.105,4],bc:[.10,.10,.105,4],step:1.3},n:6,fill(S,f0,R,d){const DU=4.3,DV=5.0,FM=[.10,.10,.12,7],LEDS=[[.15,.35,1,9],[1,.12,.45,9],[.55,.2,1,9]],V=4.7,H=3.2;
    gsign(S,d,'Öğrenci Birliği',2.92,1.5,.24,{bg:'#0a2f8f',fg:'#ffffff',em:.4},d.t,-.60);
    {const f=f0;iwall(S,f,[-1.8,V+.35],[9.8,V+.35],H,[.10,.11,.14,6],[[7.4,8.5]],2.15);f.box(-1.76,1.2,2.6,.04,2.0,3.6,[.10,.20,.45,7]);for(let i=0;i<9;i++)f.box(-1.72,.8+(i%3)*.6,1.4+(i/3|0)*1.1,.02,.45,.34,pick([[.95,.93,.88,0],[.95,.75,.15,0],[.85,.25,.2,0],[.3,.6,.8,0]]),0);
      sofa(f,3.4,1.0,Math.PI/2,2.2,[.10,.20,.45,7]);f.man(3.0,1.05,Math.PI/2,{an:A.SITCUP});f.man(3.9,1.05,Math.PI/2,{an:A.SIT});table(f,7.4,1.5,{w:1.2,d:.7,c:OAK,cc:[.10,.20,.45,8],n:4,sit:.6});f.man(1.0,3.3,.4,{an:A.CROSS});f.man(1.9,3.7,3.5,{an:A.DRINK});plant(f,9.2,.9,1.05);for(const u of[0,3.4,6.8])f.box(u,H-.02,2.5,1.2,.03,.4,LIT);
      f.sign('RadyoSU DJ Stüdyosu',7.95,V+.27,2.46,0,-1,2.5,.32,{bg:'#0a2f8f',fg:'#ffffff',em:.8});f.sign('YAYINDA',9.1,V+.27,1.75,0,-1,1.0,.26,{bg:'#c0101a',fg:'#ffffff',em:1.6});f.sign('102.4',9.1,V+.27,1.4,0,-1,.7,.26,{fg:'#ffd23a'});ardaKur(E,f,R)}
    const f=S.fr(...f0.at(0,V),f0.a);f.box(4,.006,3.95,11.5,.012,6.7,[.20,.13,.09,1]);
    for(let i=0;i<9;i++)for(let j=0;j<3;j++)f.box(-1.1+i*1.25,.75+j*.92,7.34,1.1,.80,.08+.05*((i+j)%2),(i+j)%3===0?[.10,.16,.42,7]:FM);for(const u of[-1.74,9.74])for(let j=0;j<3;j++)for(let i=0;i<4;i++)f.box(u,.75+j*.92,1.6+i*1.4,.08,.80,1.2,(i+j)%3===1?[.10,.16,.42,7]:FM);f.box(4,H-.03,3.95,11.5,.03,6.7,[.05,.05,.055,0]);
    f.box(4,3.10,7.18,11.2,.05,.05,LEDS[0]);f.box(-1.62,3.10,3.9,.05,.05,6.6,LEDS[1]);f.box(9.62,3.10,3.9,.05,.05,6.6,LEDS[1]);f.box(DU,.04,DV-.47,3.5,.05,.05,LEDS[2]);
    f.sign('RadyoSU 102.4',DU,7.18,2.55,0,-1,4.2,.52,{bg:'#0a2f8f',fg:'#ffffff',em:1.2});f.sign('YAYINDA',8.4,7.18,2.5,0,-1,1.2,.34,{bg:'#c0101a',fg:'#ffffff',em:1.6});
    f.box(DU,.48,DV,3.4,.96,.75,[.09,.09,.10,6]);f.box(DU,.98,DV,3.5,.05,.85,[.16,.16,.17,8]);f.solid(DU-1.75,DV-.42,DU+1.75,DV+.42,{y0:R.y-1,y1:R.y+1.3});f.shade(DU,DV,4.2,1.6);
    for(const s of[-1,1]){const t=DU+s*1.3,c=DU+s*.62;f.box(t,1.04,DV,.45,.08,.38,[.70,.71,.73,8]);const p=f.at(t-.04,DV);prism(S.w,p[0],p[1],R.y+1.08,R.y+1.10,.165,.165,20,0,[.02,.02,.022,8]);prism(S.w,p[0],p[1],R.y+1.10,R.y+1.105,.05,.05,14,0,s>0?[.85,.2,.1,0]:[.9,.75,.1,0]);f.box(t+.17,1.12,DV+.02,.02,.03,.26,STEEL,.25);f.box(c,1.05,DV,.33,.10,.42,[.05,.05,.055,8]);const q=f.at(c,DV-.05);prism(S.w,q[0],q[1],R.y+1.10,R.y+1.115,.11,.11,18,0,[.35,.36,.38,8]);f.box(c,1.13,DV+.14,.2,.06,.10,[.20,.55,.95,9]);f.box(c-.10,1.105,DV-.18,.03,.01,.03,[.1,.9,.3,9])}
    f.box(DU,1.06,DV,.34,.12,.42,[.07,.07,.08,8]);for(let i=0;i<4;i++){for(let j=0;j<4;j++)f.box(DU-.12+i*.08,1.13,DV+.14-j*.06,.025,.03,.025,[.8,.8,.82,8]);f.box(DU-.12+i*.08,1.125,DV-.13,.02,.02,.05,LEDS[i%3])}f.box(DU,1.17,DV+.36,.40,.26,.02,BLK);f.box(DU,1.17,DV+.375,.36,.22,.01,[.30,.45,.80,9]);
    for(const s of[-1,1]){f.box(DU+s*2.35,.55,DV+.1,.06,1.1,.06,BLK);f.box(DU+s*2.35,1.32,DV+.1,.32,.48,.34,[.05,.05,.055,8]);f.box(DU+s*2.35,1.24,DV+.28,.20,.20,.02,[.85,.75,.15,0]);f.box(DU+s*2.35,1.44,DV+.28,.08,.08,.02,[.2,.2,.22,8]);f.solid(DU+s*2.35-.2,DV-.1,DU+s*2.35+.2,DV+.3)}
    f.box(8.9,.8,3.6,.75,.06,2.4,[.09,.09,.10,6]);f.box(8.9,.4,2.5,.7,.8,.06,BLK);f.box(8.9,.4,4.7,.7,.8,.06,BLK);for(let i=0;i<2;i++){f.box(8.85,.88+i*.34,3.6,.34,.08,1.5-i*.4,[.10,.10,.12,8]);for(let j=0;j<22-i*6;j++)f.box(8.74,.93+i*.34,2.92+i*.2+j*.062,.13,.015,.05,j%7===1||j%7===4?BLK:WHT);for(let j=0;j<10;j++)f.box(8.95,.94+i*.34,3+i*.2+j*.12,.03,.03,.03,pick([[.9,.3,.1,9],[.3,.9,.4,9],[.85,.85,.85,8]]))}f.box(9.35,1.45,3.6,.3,1.2,1.7,BLK);for(let j=0;j<6;j++)f.box(9.19,1.0+j*.19,3.6,.01,.14,1.5,j%2?[.25,.26,.28,8]:[.10,.30,.55,9]);f.solid(8.5,2.3,9.7,4.9);
    f.box(-.9,1.0,6.6,1.4,2,.4,[.30,.19,.11,6]);for(let z=0;z<4;z++)for(let i=0;i<34;i++)f.box(-1.55+i*.039,.30+z*.48,6.42,.022,.32,.30,pick([[.75,.12,.1,0],[.1,.25,.5,0],[.9,.88,.82,0],[.85,.6,.12,0],[.1,.35,.25,0],[.05,.05,.06,0]]));f.solid(-1.7,6.3,-.1,7);
    sofa(f,1.3,2.0,Math.PI/2,2.0,[.42,.05,.09,7]);f.man(1.0,2.05,Math.PI/2,{an:A.SITCUP});f.man(7.4,4.4,2.6,{an:A.CROSS});f.man(3.1,3.2,Math.PI/2,{an:A.BOUNCE});f.man(DU+1.0,DV+1.15,-Math.PI/2,{an:A.BOUNCE,flags:PF.CAP});for(let i=0;i<5;i++)lamp(f,.2+i*2,2.4,2.78,[.14,.10,.14],i%2?[.5,.35,1,9]:[.25,.45,1,9],.35);
    // çalınabilen set: E ile tür değişir, parça o an başlar
    const GN=[['hardgroove','Hardgroove'],['proper','Proper techno'],['sert','Berlin techno'],['baile','Baile funk'],['dnb','Drum and bass'],['electro','Electro'],['garage','UK garage'],['acid','Acid'],['house','House']],p=f.at(DU,DV),sr={x:p[0],y:p[1],h:R.y,k:'hardgroove',v:.95,R:8,n:0,room:R,akis:1};E.sounds.push(sr);let gi=0,on=0;const a=f.at(DU-.35,DV+.95);E.acts.add({x:a[0],y:a[1],h:R.y,r:1.5,t:()=>on?'sıradaki tür: '+GN[(gi+1)%GN.length][1]:'DJ setini çal',fn:({foot,ui,music})=>{if(on)gi=(gi+1)%GN.length;on=1;sr.k=GN[gi][0];const dk=music?.ready?music.deck(sr.k):null;if(dk?.used)dk.skip();if(dk)dk.used=1;foot.play(A.DJ,600,-(f.a-Math.PI/2));ui.msg(GN[gi][1],dk?.name||'DJ sensin',2.4)}})}});
}
