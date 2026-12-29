// Subway: yeşil-sarı, sandviç hattı
import {inPoly} from '../../core.js';
import {clean,convex} from '../buildings.js';
import {inset,nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,cut,fin,cuts}){
  const P=clean(B('Subway').o),e=nearEdge(P,15.4,-304),R={name:'Subway',H:3,shop:1};/* kapı Pizza Bulls ile aynı yöne, batıdaki meydana açılır */door(R,e,e.l/2+1.2,2,2.45,{main:1,ramp:1.6});R.front=[[e,.5,e.l-.5]];cut(R,e,.5,e.l-.5,2.7);R.P=inset(P,.28);for(const c of convex(R.P))cuts.push({P:c,y0:R.y-.6,y1:R.y+2.98});fin('subway',R);
}

export function insa(E,rooms,K){
  const{shop,table,board,buy,showcase,register,pick,EMP,SAND}=K;
  shop('subway',{floor:[.62,.56,.46,2],wall:[.88,.86,.74,0],front:{cl:[.03,.22,.11,4],bc:[.04,.30,.15,4]},n:8,fill(S,f,R){const GR=[.03,.33,.16,0],YL=[.92,.66,.05,0];const c=(u,v)=>{const p=f.at(u,v);return inPoly(p[0],p[1],R.P)};
    // u: kapıdan güneye (-4.6..2.3), v: içeri (0..8.9)
    showcase(f,-3.6,1.2,6.0,{c:GR,items:'sub',top:[.90,.90,.88,2]});f.box(-1.2,.95,5.61,4.8,.14,.02,YL);f.box(-1.4,.45,8.45,5.2,.9,.55,[.82,.82,.80,2]);for(let i=0;i<4;i++)f.box(-3.4+i*1.25,1.02,8.45,.62,.22,.38,[[.10,.35,.18,8],[.62,.63,.65,8]][i%2]);
    board(S,f,-1.3,8.68,2.12,0,-1,5.4,.98,[['SANDVİÇLER',['Tavuk Teriyaki','Hindi Füme','Ton Balıklı','Köfteli']],['15 CM / 30 CM',['Et ve Peynir','Sebzeli','Tavuk Göğsü','İtalyan']],['YANINDA',['Kurabiye','Cips','İçecek','Çorba']]],{bg:'#0b4a28',ac:'#ffd21f'});buy(f,-1.2,4.85,'Subway',[['Tavuk teriyaki sandviç',SAND],['Ton balıklı sandviç',SAND],['Hindi füme sandviç',SAND]],2.5);for(const u of[-2.6,-.2])f.man(u,7.1,-Math.PI/2,{an:A.SERVE,...EMP,top:0x0f6b3a,flags:PF.CAP});register(f,.8,6.05);
    f.box(1.85,1.0,5.0,.7,2,.8,[.10,.35,.18,8]);f.box(1.48,1.2,5.0,.02,1.3,.7,[.7,.9,1,9]);f.circ(1.85,5.0,.5);for(const[u,v]of[[-3.7,1.5],[-3.7,3.6],[-1.9,2.2],[1.7,2.9]])if(c(u,v))table(f,u,v,{w:.7,d:.7,c:[.86,.78,.55,0],cc:YL,sit:.7});for(let i=0;i<3;i++)f.man(.75-i*.12,5.1-i*.8,Math.PI/2,{an:pick([A.IDLE,A.PHONE,A.CROSS])});for(let i=0;i<3;i++)for(const v of[2,4.6,7.2])f.box(-3.4+i*2.3,2.96,v,1.0,.03,.25,[1,.96,.86,9])}});
}
