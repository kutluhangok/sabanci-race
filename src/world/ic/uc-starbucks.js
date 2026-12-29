// Starbucks: Üniversite Merkezi'nin doğu kanadında uzun, dar dükkân; yeşil vurgular, koyu ahşap bar
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{door,cut,fin,rooms}){
  const P=clean(m.buildings.find(b=>b.s==='uc'&&b.o.length>14).o),e=nearEdge(P,146.9,-6.5),R={name:'Starbucks',H:3.35,shop:1};door(R,e,8.6,2.2,2.6,{main:1,ramp:1.6});R.link={t0:12.26,t1:14.86};R.front=[[e,.7,16.4]];rooms.dine.zb=R.y-rooms.dine.y;R.P=[e.at(.6,.3),e.at(16.5,.3),e.at(16.5,5.3),e.at(.6,5.3)];cut(R,e,.7,16.4,3.2);fin('sbux',R);
}

export function insa(E,rooms,K){
  const{shop,table,sofa,lamp,plant,board,buy,showcase,register,espresso,pick,jig,EMP,STEEL,CUP,SAND}=K;
  shop('sbux',{win:(i,e)=>e.l>12&&Math.abs(e.n[0]*rooms.sbux.doors[0].n[0]+e.n[1]*rooms.sbux.doors[0].n[1]+1)<.02?[[16.5-14.86,16.5-12.26,0,2.35,3]]:[],floor:[.34,.23,.15,1],wall:[.80,.74,.64,0],front:{cl:[.03,.09,.06,4],bc:[.05,.14,.09,4]},n:16,fill(S,f){const DK=[.20,.12,.07,6],GR=[.02,.20,.12,0];
    for(const[a,b,z]of[[7.7,6.26,0],[3.66,-7.9,0],[6.26,3.66,2.35]])f.quad(S.w,[a,5.2],[b,5.2],z,3.3,[.24,.15,.09,6]);showcase(f,-7.2,-1.2,3.3,{c:DK,items:'pasta'});f.box(-4.2,1.0,4.9,6,.9,.5,DK);espresso(f,-2.4,4.8,1.45);espresso(f,-4.2,4.8,1.45);f.box(-6.2,1.8,4.9,1.2,.7,.4,STEEL);register(f,-1.7,3.35);board(S,f,-4.35,5.12,2.6,0,-1,6.2,1.15,[['SICAK',['Caffè Latte','Americano','Filtre Kahve','Caramel Macchiato','White Chocolate Mocha']],['SOĞUK',['Ice Americano','Cold Brew','Iced Latte','Caramel Frappuccino','Toffee Nut Frappuccino']],['ÇAY',['Chai Tea Latte','Matcha Latte','Demleme Çay','Bitki Çayı','Sıcak Çikolata']],['YİYECEK',['Hindi Füme Jambonlu Sandviç','Peynirli Bagel','Kruvasan','Muffin','Cheesecake']]],{bg:'#1b2a1c',ac:'#ffffff',fg:'#e6d9bb'});buy(f,-2,2.4,'Starbucks',[['Ice Americano',CUP],['Hindi füme jambonlu sandviç',SAND],['Caffè Latte',CUP],['Cold Brew',CUP]],2.8);
    f.man(-2.2,4.1,-Math.PI/2,{an:A.SERVE,...EMP,top:0x0c4a30,flags:PF.CAP});f.man(-5,4.1,-Math.PI/2,{an:A.SERVE,...EMP,top:0x0c4a30});for(let i=0;i<3;i++)f.man(-1.6+jig(.2),2.4-i*.8,Math.PI/2,{an:pick([A.IDLE,A.PHONE,A.CROSS])});
    for(const u of[2.1,4.0,5.9])table(f,u,1.35,{w:.65,d:.65,c:DK,cc:[.42,.27,.15,6],sit:.85});sofa(f,2.4,4.6,-Math.PI/2,1.7,[.10,.24,.16,7]);f.man(2.4,4.55,-Math.PI/2,{an:A.SITCUP});f.box(2.4,.42,3.4,.7,.05,.7,DK);f.shade(2.4,3.4,1.1,1.1);for(let i=0;i<7;i++)lamp(f,-7+i*2.2,2.2,2.35,[.30,.16,.30],[1,.78,.45,9],.8);
    f.sign('YEMEKHANE',4.96,5.14,2.98,0,-1,2.2,.32,{fg:'#14301f'});f.sign('',2.2,5.14,2.0,0,-1,2.3,1.1,{bg:'#0b3d28',lines:[['KAHVE',1.5,'#e8dcc0'],['taze kavrulur',.7,'#e8dcc0']]});plant(f,7.2,.8,1.1)}});
}
