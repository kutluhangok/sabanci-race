// Akademi Gurme: güney yolu üzerinde kendi başına duran yapı
import {prism} from '../landmarks.js';
import {stand,bagimsiz} from './bagimsiz.js';
import {A,FL as PF} from '../people.js';
const WARM=[1,.72,.38,9],FL=4,PL=2;

export function plan(m,G,{door,fin}){
  const S=G.south?.d;if(S)stand(G,{door,fin},'ak','Akademi Gurme',S.ak.c,S.ak.a,28,12,3.6,-3,{door:14,front:[[0,.8,27.2],[1,.8,6],[3,6,11.2]]});
}

export function insa(E,rooms,K){
  const{shop,iwall,table,lamp,plant,board,art,buy,showcase,register,pick,jig,EMP,STEEL,BLK,CUP,CAN,SAND,BGR,BAG}=K,{col}=E,{hull,out}=bagimsiz(E,K);
  if(rooms.ak){const WD=[.50,.32,.18,6],AN=[.12,.125,.13,FL],CR=[.90,.86,.78,PL],GD='#e9c98a';
    shop('ak',{floor:[.70,.66,.59,2],wall:[.88,.84,.76,0],ceil:[.62,.45,.29,6],front:{cl:[.07,.07,.075,4],bc:[.20,.19,.18,4],step:2.3},n:28,fill(S,f,R,d){
      hull(S,R,4.55,CR);f.out(0,4.2,-1.35,28.6,.32,3.1,AN);f.out(0,4.02,-1.35,28.3,.05,2.9,[.52,.35,.20,FL]);for(const u of[-13.6,-6.8,-2.4,2.4,6.8,13.6]){f.out(u,2.0,-2.65,.18,4.2,.18,AN);const p=f.at(u,-2.65);col.circle(p[0],-p[1],.16)}for(let i=0;i<13;i++)f.out(-13.2+i*2.2,3.98,-1.3,.18,.04,.18,[1,.95,.8,FL]);
      f.out(0,5.35,.2,15.5,1.3,.16,AN);{const p=f.at(0,.08);E.signs.add('AKADEMİ GURME',[p[0],R.y+5.35,p[1]],d.n,14.6,1.12,{fg:'#e6e4de',bg:'#1d1e20',font:'700',em:.9,ls:.08})}
      // teras: saksılar, çitler, şemsiyeli masalar
      for(const u of[-11.5,-7.6,7.6,11.5]){const p=f.at(u,-5.3);if(E.ground.surface(p[0],-p[1],0,{}).y>-1e3)E.cafe(p[0],p[1],[.72,.68,.60],3)}for(let i=0;i<9;i++){const u=-13+i*3.25;if(Math.abs(u)<2.2)continue;f.out(u,.32,-7.3,2.3,.62,.6,[.30,.29,.28,FL]);f.out(u,.86,-7.3,2.15,.55,.5,[.10,.24,.08,FL]);const a=f.at(u-1.15,-7.3),b=f.at(u+1.15,-7.3);col.seg(a[0],-a[1],b[0],-b[1])}
      out(f,-1.6,-3.8,1.2,{an:A.PHONE});out(f,1.8,-4.6,2.0,{an:A.IDLE});out(f,2.7,-4.2,3.4,{an:A.DRINK});
      // yemek hattı
      showcase(f,-12.8,-3.4,8.3,{c:WD,items:'food',top:[.10,.10,.105,2]});for(let i=0;i<7;i++){f.box(-12+i*1.3,1.12,8.1,.9,.06,.42,STEEL);f.box(-12+i*1.3,1.16,8.1,.78,.05,.34,pick([[.62,.20,.05,7],[.80,.55,.18,7],[.25,.42,.12,7],[.85,.80,.65,7],[.45,.20,.08,7]]))}f.box(-8.1,2.35,8.3,9.6,.10,.7,[.10,.10,.105,8]);for(let i=0;i<7;i++)f.box(-12+i*1.3,2.28,8.3,.5,.04,.22,WARM);for(const u of[-12.8,-3.4])f.box(u,1.7,8.3,.06,1.3,.06,BLK);
      f.box(-8.1,.5,10.9,9.4,1.0,.8,STEEL);f.box(-8.1,2.55,10.9,9.4,.6,1.0,STEEL);f.box(-10.4,1.05,10.8,2.6,.08,.6,[.08,.07,.07,8]);f.box(-10.4,1.1,10.8,2.4,.03,.5,[1,.30,.05,9]);for(let i=0;i<9;i++)f.box(-11.4+i*.25,1.16,10.8,.14,.05,.42,[.38,.16,.07,7],.1);iwall(S,f,[-13.7,11.5],[-3.0,11.5],3.6,[.82,.80,.76,14]);iwall(S,f,[-3,8.7],[-3,11.68],3.6,[.52,.35,.21,6]);
      board(S,f,-8.1,11.38,2.95,0,-1,8.6,.95,[['IZGARA',['Köfte','Tavuk Şiş','Adana']],['EV YEMEĞİ',['Mercimek Çorbası','Karnıyarık','Pilav']],['BURGER',['Gurme Burger','Cheeseburger','Tavuk Burger']],['TATLI & ÇAY',['Sütlaç','Künefe','Demleme Çay']]],{bg:'#1a1613',ac:GD,fg:'#f3ebdc'});
      const st=(u,v,a,o={})=>f.man(u,v,a,{an:A.SERVE,...EMP,top:0xf0efea,bot:0x1d1e20,flags:PF.CAP,...o});for(const u of[-11.6,-8.6,-5.2])st(u,9.3,-Math.PI/2);st(-10.4,10.1,Math.PI/2);
      const IT=[['Gurme Burger',BGR],['Tavuk Burger',BGR],['Köfte Ekmek',SAND],['Ayran',CAN],['Demleme Çay',CUP],['Paket Servis',BAG]];buy(f,-6.6,7.1,'Akademi Gurme',IT,3.2);for(let i=0;i<5;i++)f.man(-10.6+i*1.5,7.25,1.57+jig(.3),{an:pick([A.IDLE,A.PHONE,A.CROSS])});
      // kasa, tatlı dolabı ve çay ocağı
      showcase(f,3.6,7.4,8.6,{c:WD,items:'pasta'});register(f,8.3,8.6,1.08);f.box(8.4,.52,8.6,1.7,1.04,.7,WD);f.solid(7.5,8.2,9.3,9);f.box(5.6,1.0,11.1,4.2,.9,.6,WD);for(const u of[4.4,5.2]){const p=f.at(u,11.0);prism(S.w,p[0],p[1],R.y+1.46,R.y+1.95,.19,.15,14,0,[.72,.42,.20,8]);prism(S.w,p[0],p[1],R.y+1.95,R.y+2.15,.12,.10,12,0,[.85,.85,.86,8])}for(let i=0;i<12;i++)f.box(6+(i%6)*.16,1.50+(i>5)*.12,11.0,.06,.09,.06,[.55,.12,.04,8]);st(8.3,9.4,-Math.PI/2,{flags:0});st(5.4,10.2,Math.PI/2,{flags:0});buy(f,6.6,7.4,'Akademi Gurme',[['Demleme Çay',CUP],['Türk Kahvesi',CUP],['Sütlaç',CUP]],1.9);
      f.sign('AKADEMİ GURME',5.8,11.66,2.75,0,-1,5.4,.6,{fg:'#4a2f1a'});
      const TC=[.42,.27,.16,1];for(const[u,v]of[[-12,1.7],[-9.2,1.7],[-6.4,1.7],[-3.6,1.7],[3.6,1.7],[6.4,1.7],[9.2,1.7],[12,1.7],[-12,4.6],[-9.2,4.6],[-6.4,4.6],[-3.6,4.6],[3.6,4.6],[6.4,4.6],[9.2,4.6],[12,4.6],[12,7.6],[12,10.3]])table(f,u,v,{w:1.3,d:.8,c:TC,cc:pick([[.20,.30,.24,7],[.52,.34,.20,6]]),n:4,sit:.58,food:.75});for(const[u,v]of[[-13.2,6.4],[13.2,.9],[-1.8,.9],[1.8,.9],[2.4,11]])plant(f,u,v,1.25);
      for(let i=0;i<8;i++)for(const v of[1.7,4.6])lamp(f,-12+i*3.43,2.45,v,[.34,.20,.34],WARM,.95);for(let i=0;i<3;i++)art(S,f,13.64,2.2+i*3.1,2.1,-1,0,1.7,1.2,i*2+4);f.man(1,3.2,1.6,{an:A.WALK});st(-1.6,3.6,.3,{flags:0,an:A.WALK})}})}
}
