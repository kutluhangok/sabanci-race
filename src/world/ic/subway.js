// Subway: yeşil-sarı, sandviç hattı
import {inPoly} from '../../core.js';
import {clean,convex} from '../buildings.js';
import {inset,nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,cut,fin,cuts}){
  const P=clean(B('Subway').o),e=nearEdge(P,16.4,-299.8),f=nearEdge(P,20.8,-298.5),R={name:'Subway',H:2.56,shop:1};door(R,e,e.l/2,1.9,2.4,{main:1,ramp:1.6});R.front=[[f,.4,f.l],[e,0,e.l-.35]];for(const[x,a,b]of R.front)cut(R,x,a,b,2.5);R.P=inset(P,.28);for(const c of convex(R.P))cuts.push({P:c,y0:R.y-.6,y1:R.y+2.54});fin('subway',R);
}

export function insa(E,rooms,K){
  const{shop,table,board,buy,showcase,register,pick,EMP,SAND}=K;
  shop('subway',{floor:[.62,.56,.46,2],wall:[.88,.86,.74,0],front:{cl:[.03,.22,.11,4],bc:[.04,.30,.15,4]},n:8,fill(S,f,R){const GR=[.03,.33,.16,0],YL=[.92,.66,.05,0];const c=(u,v)=>{const p=f.at(u,v);return inPoly(p[0],p[1],R.P)};
    showcase(f,-7.0,-1.6,4.7,{c:GR,items:'sub',top:[.90,.90,.88,2]});f.box(-4.3,.95,4.31,5.4,.14,.02,YL);board(S,f,-4.4,6.62,1.98,0,-1,5.3,.94,[['SANDVİÇLER',['Tavuk Teriyaki','Hindi Füme','Ton Balıklı','Köfteli']],['15 CM / 30 CM',['Et ve Peynir','Sebzeli','Tavuk Göğsü','İtalyan']],['YANINDA',['Kurabiye','Cips','İçecek','Çorba']]],{bg:'#0b4a28',ac:'#ffd21f'});buy(f,-3,3.55,'Subway',[['Tavuk teriyaki sandviç',SAND],['Ton balıklı sandviç',SAND],['Hindi füme sandviç',SAND]],2.5);for(const u of[-5.6,-3])f.man(u,5.55,-Math.PI/2,{an:A.SERVE,...EMP,top:0x0f6b3a,flags:PF.CAP});register(f,-1.9,4.75);
    f.box(-7.1,1.0,2.4,.7,2,.8,[.10,.35,.18,8]);f.box(-6.73,1.2,2.4,.02,1.3,.7,[.7,.9,1,9]);f.circ(-7.1,2.4,.5);for(const[u,v]of[[-4.6,1.7],[-2.2,2.4],[1.3,2.2],[1.2,4.4]])if(c(u,v))table(f,u,v,{w:.7,d:.7,c:[.86,.78,.55,0],cc:YL,sit:.7});for(let i=0;i<3;i++)f.man(-2.2-i*.75,3.65,Math.PI/2,{an:pick([A.IDLE,A.PHONE,A.CROSS])});for(let i=0;i<4;i++)for(const v of[2,4.4])f.box(-6+i*2.3,2.72,v,1.0,.03,.25,[1,.96,.86,9])}});
}
