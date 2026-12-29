// Pizza Bulls: kırmızı duvar, taş fırın, boğa logosu yerine kendi çizimimiz
import {inPoly} from '../../core.js';
import {clean} from '../buildings.js';
import {inset,nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,cut,fin}){
  const Q=clean(B(null,'pizza').o),w=nearEdge(Q,18,-312),S={name:'Pizza Bulls',H:3.0,shop:1};door(S,w,w.l/2-1.6,2,2.45,{main:1,ramp:1.6});S.front=[[w,.6,w.l-.6]];cut(S,w,.6,w.l-.6,2.7);S.P=inset(Q,.28);fin('pizza',S)
}

export function insa(E,rooms,K){
  const{shop,table,lamp,board,buy,showcase,register,EMP,STEEL,BLK,CAN,PIZ}=K;
  shop('pizza',{floor:[.36,.35,.34,2],wall:[.55,.05,.05,0],front:{cl:[.05,.05,.055,4],bc:[.45,.04,.05,4]},n:10,fill(S,f,R){const RD=[.62,.03,.04,0];const e=R.doors[0].e;showcase(f,-3.4,.8,5.3,{c:RD,items:'food',top:[.10,.10,.10,2]});f.box(-1.2,1.0,7.4,2.2,1.7,1.0,STEEL);f.box(-1.2,1.15,6.88,1.6,.5,.04,BLK);f.box(-1.2,1.1,6.86,1.3,.25,.03,[1,.45,.10,9]);f.man(-2.4,6.2,-Math.PI/2,{an:A.SERVE,...EMP,top:0xb3121a,flags:PF.CAP});f.man(0,6.2,-Math.PI/2,{an:A.SERVE,...EMP,top:0xb3121a,flags:PF.CAP});register(f,.4,5.35);
    board(S,f,-1.1,7.9,2.36,0,-1,4.7,1.1,[['PİZZALAR',['Margarita','Karışık','Sucuklu','Pepperoni','Dört Peynirli','Anadolu']],['ÖZEL',['New York','Chicago','Boston','Miami','Houston','Orlando']],['ÖZEL',['Los Angeles','Seattle','Dallas','Kentucky','Ali Baba','Hindi Tandır']],['YANINDA',['Çıtır Tavuk','Pat Bulls','Elma Dilim Patates','Sufle','Kola','Ayran']]],{bg:'#1a0b0b',ac:'#ffd21f'});buy(f,-1.2,4.1,'Pizza Bulls',[['Karışık pizza',PIZ],['Sucuklu pizza',PIZ],['Margarita pizza',PIZ],['New York pizza',PIZ],['Kola',CAN]],2.6);for(const[u,v]of[[-3.4,1.6],[-3.4,3.5],[2.6,1.6],[2.6,3.7],[2.7,6.0]]){const p=f.at(u,v);if(inPoly(p[0],p[1],inset(R.P,.6)))table(f,u,v,{w:.8,d:.8,c:[.10,.10,.105,8],cc:RD,sit:.75,food:1})}for(let i=0;i<4;i++)f.box(3.35,.12+i*.06,4.9,.45,.05,.45,[.85,.80,.70,7],.1*i);for(let i=0;i<5;i++)lamp(f,-3.5+i*1.7,3,2.2,[.28,.18,.28],[1,.7,.35,9],.75);f.man(-.4,4.2,Math.PI/2,{an:A.PHONE});f.man(-1.2,4.0,Math.PI/2,{an:A.IDLE})}});
}
