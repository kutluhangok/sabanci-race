// Fasshane: batı yarısındaki kapalı bölüm, siyah-ahşap küçük kafe
import {tavlaMasa} from '../spor.js';
import {edge} from './ortak.js';
import {A} from '../people.js';

export function plan(m,G,{door,fin}){
  const a=.27,c=Math.cos(a),s=Math.sin(a),at=(u,v)=>[21.2+u*c-v*s,-143.8+u*s+v*c],Q=[at(.05,-7.3),at(.05,7.3),at(-5.35,7.3),at(-5.35,-7.3)],e=edge(Q,0),R={name:'Fasshane',H:3.6,shop:1};R.y=G.h(25.2,143.8)+.04;door(R,e,7.3,2.2,2.6,{ramp:.6});R.front=[[e,.2,e.l-.2]];R.P=Q;R.at=at;fin('fass',R)
}

export function insa(E,rooms,K){
  const{shop,chair,table,lamp,board,buy,showcase,register,espresso,pick,EMP,CUP,SAND}=K,{C}=E;
  shop('fass',{floor:[.48,.31,.19,1],wall:[.86,.83,.77,0],ceil:[.10,.10,.105,0],front:{cl:[.05,.05,.055,4],base:.3},n:12,fill(S,f){const DK=[.10,.10,.105,0],WD=[.52,.33,.18,6];f.quad(S.w,[7.2,5.3],[-7.2,5.3],0,3.6,[.45,.19,.11,4]);showcase(f,-6.4,-1.8,3.5,{c:WD,items:'pasta',top:[.08,.08,.085,2]});f.box(-4.1,.5,5.0,4.6,1,.5,DK);espresso(f,-3,4.95,1.02);espresso(f,-4.8,4.95,1.02);register(f,-2.2,3.55);for(const z of[1.9,2.35]){f.box(-4.1,z,5.12,4.4,.05,.3,WD);for(let i=0;i<14;i++)f.box(-6+i*.29,z+.10,5.12,.13,.17,.13,pick([[.85,.85,.82,8],[.35,.18,.08,7],[.10,.10,.11,8],[.75,.5,.2,7]]))}
    f.sign('FASSHANE',2.8,5.24,2.3,0,-1,3.4,.7,{fg:'#ffb23a',em:0});board(S,f,-4.1,5.24,2.95,0,-1,4.6,1.12,[['KAHVE',['Nitro Cold Brew','Cold Brew','Espresso','Latte','Filtre Kahve']],['SANDVİÇ',['Tavuklu Peri Peri','Bacon N\' More','Humus & Falafel Burrito','Tavuklu Quesadilla','Cemitaaa']],['MUTFAK',['Chicken Katsu Curry','Kıymalı Lazanya','Penne Arabiata','Karides Pizza','Caprese Salata']]],{bg:'#0d0d0f',ac:'#ffb23a'});{const N=[.55,.56,.58,8];f.box(-6.15,1.42,3.5,.30,.74,.30,N);f.box(-6.15,1.86,3.5,.34,.14,.34,[.05,.05,.055,8]);f.box(-6.15,1.50,3.30,.05,.22,.10,[.06,.05,.05,8]);f.box(-6.15,1.63,3.26,.035,.12,.035,[.9,.65,.2,8]);f.sign('NITRO',-6.15,3.34,1.22,0,-1,.28,.12,{bg:'#0d0d0f',fg:'#ffb23a',em:.6})}buy(f,-3.4,2.5,'FASSHANE',[['Nitro Cold Brew',CUP],['Tavuklu Peri Peri Sandviç',SAND],['Bacon N\' More Sandviç',SAND],['Latte',CUP]],3);f.man(-3.6,4.25,-Math.PI/2,{an:A.SERVE,...EMP,top:0x141416});f.man(-5.6,4.25,-Math.PI/2,{an:A.SERVE,...EMP,top:0x141416});for(const[u,v]of[[2.6,1.4],[4.6,1.4],[6.3,1.5],[3.0,3.8],[5.4,3.9],[-5,1.3],[-3,1.3]])table(f,u,v,{w:.65,d:.65,c:WD,cc:[.16,.16,.17,8],sit:.75});for(let i=0;i<8;i++)lamp(f,-6.2+i*1.75,2.2,2.5,[.12,.16,.12],[1,.70,.35,9],1.05);f.man(-1.4,2.5,Math.PI/2+.4,{an:A.PHONE});f.man(-2.2,2.4,Math.PI/2,{an:A.CROSS});tavlaMasa(S,f,C,chair)}});
}
