// McDonald's: güney yolu üzerinde kendi başına duran yapı
import {stand,bagimsiz} from './bagimsiz.js';
import {A,FL as PF} from '../people.js';
const LIT=[1,.95,.86,9],WARM=[1,.72,.38,9],FL=4;

export function plan(m,G,{door,fin}){
  const S=G.south?.d;if(S)stand(G,{door,fin},'mcd',"McDonald's",S.mcd.c,S.mcd.a,26,13,3.3,0,{door:13,front:[[0,1.2,24.8],[1,1,7],[3,6,12]]});
}

export function insa(E,rooms,K){
  const{shop,iwall,table,lamp,plant,board,art,buy,register,pick,jig,EMP,STEEL,BLK,CUP,BGR,BAG}=K,{col}=E,{hull,win,out,scooter}=bagimsiz(E,K);
  if(rooms.mcd){const RED=[.72,.03,.03,0],YL=[1,.72,.02,0],GR=[.17,.17,.18,FL],SL=[.44,.27,.14,FL],T=[.93,.92,.89,0],BG='#c8141a',GO='#ffc20e';
    shop('mcd',{floor:[.60,.58,.55,2],wall:[.80,.77,.71,0],ceil:[.90,.89,.87,10],front:{cl:[.06,.06,.065,4],bc:[.10,.10,.11,4],step:2.1},n:26,fill(S,f,R,d){
      hull(S,R,4.3,GR);const e0=f.at(0,0);
      // üst kütle: ahşap çıtalı kutu, kırmızı düşey levha, saçak
      f.out(3.6,5.75,5.2,18.6,2.9,9.8,GR);for(let i=0;i<44;i++)f.out(-5.4+i*.42,5.75,.24,.13,2.7,.10,SL);f.out(3.6,7.24,5.2,18.9,.12,10.1,[.10,.10,.11,FL]);for(const u of[-1.6,3.6,8.8])win(S,f,u,u+3.2,4.95,6.6,.17);for(const u of[-1.6,3.6,8.8])f.out(u+1.6,4.88,.2,3.4,.10,.22,[.08,.08,.085,FL]);
      f.out(-7.6,4.6,.1,3.4,9.4,.55,[.70,.02,.025,FL]);f.out(0,3.08,-1.15,11,.20,2.7,[.70,.02,.025,FL]);f.out(0,2.96,-1.15,10.7,.05,2.4,[.92,.91,.88,FL]);for(const u of[-5,5])f.out(u,1.45,-2.25,.12,3.1,.12,[.20,.20,.21,FL]);for(const u of[-5,5]){const p=f.at(u,-2.25);col.circle(p[0],-p[1],.14)}
      const N=d.n;const gs=(t,u,v,z,w,h,o,n=N)=>{const p=f.at(u,v);E.signs.add(t,[p[0],R.y+z,p[1]],n,w,h,o)};
      gs('M',-7.6,-.20,6.9,2.7,2.5,{fg:GO,bg:BG,font:'900',em:1.1,pad:0});gs("McDonald's",3.6,-.06,4.55,6.4,.74,{fg:'#ffffff',bg:'#1b1b1d',em:.9});gs('24 SAAT AÇIK',0,-2.53,3.08,2.6,.18,{fg:GO,bg:BG,em:.8});
      // totem
      {const p=f.at(-16.2,-3.5),y=E.ground.h(p[0],-p[1]),g=S.fr(p[0],p[1],f.a,y);g.out(0,4.6,0,.55,9.4,.55,[.70,.02,.025,FL]);g.out(0,9.9,0,3.3,3.0,.50,[.70,.02,.025,FL]);g.out(0,7.6,0,3.3,.9,.42,GR);col.circle(p[0],-p[1],.5);for(const s of[-1,1]){const n=f.n(0,s),q=g.at(0,s*.27),w=g.at(0,s*.23);E.signs.add('M',[q[0],y+9.9,q[1]],n,3.1,2.8,{fg:GO,bg:BG,font:'900',em:1.3,pad:0});E.signs.add("McDonald's",[w[0],y+7.6,w[1]],n,3.1,.74,{fg:'#fff',bg:'#1b1b1d',em:1})}}
      for(let i=0;i<4;i++)scooter(S,f,8.2+i*1.1,-2.0,-Math.PI/2+.12,[.95,.62,.02,FL]);out(f,7.2,-2.6,-1.4,{an:A.PHONE,top:0xb3121a,flags:PF.CAP,no:EMP.no});out(f,-3.2,-3.6,.4,{an:A.DRINK});out(f,-2.3,-3.3,3.4,{an:A.IDLE});
      // içeri: ahşap zeminli oturma alanları
      f.box(-9.1,.006,6.4,6.9,.012,12.2,[.50,.36,.23,1]);f.box(9.4,.006,6.4,6.3,.012,12.2,[.50,.36,.23,1]);
      iwall(S,f,[-5.6,7.9],[-5.6,12.68],3.3,[.74,.60,.42,6]);iwall(S,f,[6.1,7.9],[6.1,12.68],3.3,[.74,.60,.42,6]);
      // tezgâh, kasalar, menü ekranları
      f.box(.25,.52,7.9,11.6,1.04,.72,[.72,.55,.35,6]);f.box(.25,1.06,7.9,11.7,.06,.86,[.93,.92,.90,2]);f.box(.25,.10,7.52,11.5,.10,.03,YL);f.solid(-5.6,7.5,6.1,8.3,{y0:R.y-1,y1:R.y+1.3});for(const u of[-3.6,-.6,2.4])register(f,u,7.95,1.09);
      f.box(.25,2.66,8.30,11.6,1.16,.10,[.05,.05,.055,8]);const MB=[[['BURGERLER',['Big Mac','Double Cheeseburger','Cheeseburger','McChicken']]],[['MENÜLER',['Big Mac Menü','McChicken Menü','Double Menü','Köfteburger Menü']]],[['YANINDA',['Patates Kızartması','Soğan Halkası','Tavuk Parçaları','Elmalı Turta']]],[['İÇECEK & TATLI',['Kola','Ayran','Filtre Kahve','Dondurma']]]];MB.forEach((L,i)=>board(S,f,-4.1+i*2.9,8.22,2.66,0,-1,2.72,1.04,L,{bg:i%2?'#2a1512':'#1a1a1c',ac:GO,em:.95}));
      f.sign('',5.2,7.44,1.9,0,-1,.01,.01,{});
      // mutfak: çelik tezgâhlar, fritöz, ızgara, sıcak raf
      iwall(S,f,[-5.55,12.5],[6.05,12.5],3.3,[.86,.86,.84,14]);f.box(-3.4,.45,11.9,3.6,.9,.9,STEEL);for(let i=0;i<3;i++){f.box(-4.5+i*1.1,.92,11.8,.8,.05,.6,[.30,.16,.05,8]);f.box(-4.5+i*1.1,1.18,12.05,.5,.05,.35,STEEL)}f.box(1.2,.45,11.9,4,.9,.9,STEEL);f.box(1.2,.93,11.85,3.4,.04,.7,[.08,.08,.085,8]);for(let i=0;i<14;i++)f.box(-.3+(i%7)*.5,.97,11.65+(i>6)*.32,.20,.04,.20,[.28,.12,.05,7],i);f.box(-1.2,2.25,11.9,9.4,.55,1.1,STEEL);for(const u of[-4,-1.4,1.2,3.8])f.box(u,1.96,11.9,.9,.03,.3,LIT);
      f.box(.2,1.35,9.7,5,.05,.6,STEEL);f.box(.2,1.75,9.7,5,.05,.6,STEEL);for(const u of[-2.3,2.7])f.box(u,.9,9.7,.06,1.8,.6,STEEL);for(let i=0;i<20;i++)f.box(-2+(i%10)*.46,(i<10?1.42:1.82),9.65,.24,.10,.22,pick([[.80,.12,.06,0],[.95,.72,.10,0],[.20,.45,.22,0],[.9,.88,.82,0]]),jig(.2));for(const u of[-1.9,.2,2.3])f.box(u,2.02,9.7,1.2,.03,.3,WARM);
      const st=(u,v,a,o={})=>f.man(u,v,a,{an:A.SERVE,...EMP,top:0x1b1b1d,bot:0x1b1b1d,flags:PF.CAP,...o});for(const u of[-3.6,-.6,2.4])st(u,8.75,-Math.PI/2);st(-3.6,11.2,Math.PI/2);st(1.2,11.2,Math.PI/2);st(.4,9.05,Math.PI/2);
      // sipariş hazır ekranı ve dijital kiosklar
      f.sign('',7.5,7.86,2.3,0,-1,2.0,1.1,{bg:'#0f1012',lines:[['HAZIRLANIYOR   HAZIR',.5,GO],['142  145      138',.9,'#ffffff'],['143  146      139',.9,'#7fe08a']],em:1});f.box(7.5,2.3,7.94,2.1,1.2,.10,BLK);f.box(7.5,2.95,7.94,.05,.7,.05,BLK);iwall(S,f,[6.15,8],[9.2,8],3.3,[.74,.60,.42,6]);iwall(S,f,[9.2,8],[9.2,12.68],3.3,[.74,.60,.42,6],[[1.4,2.4]],2.1);f.sign('WC',9.12+.16,9.0,2.35,1,0,.5,.24,{bg:'#1b1b1d',em:.4});
      for(const u of[-4.4,-3.1,2.9,4.2]){f.box(u,.9,4.7,.62,1.8,.20,[.07,.07,.075,8]);f.box(u,.04,4.7,.8,.08,.6,[.07,.07,.075,8]);f.solid(u-.33,4.55,u+.33,4.85);for(const s of[-1,1]){f.sign('',u,4.7+s*.108,1.15,0,s,.54,.98,{bg:s<0?BG:'#fff6df',lines:[['M',1.6,GO],['SİPARİŞ VER',.42,s<0?'#ffffff':BG],['Big Mac Menü',.36,s<0?'#ffe7a8':'#333333'],['Cheeseburger',.36,s<0?'#ffe7a8':'#333333'],['McChicken',.36,s<0?'#ffe7a8':'#333333'],['öğrenciye özel',.3,GO]],em:.95});f.box(u,.52,4.7+s*.11,.18,.12,.02,[.3,.31,.33,8])}}
      const IT=[['Big Mac',BGR],['Cheeseburger',BGR],['Double Cheeseburger',BGR],['McChicken',BGR],['Kola',CUP],['Paket servis',BAG]];buy(f,-.6,6.7,"McDonald's",IT,2.6);for(const u of[-3.75,3.55])buy(f,u,3.9,"McDonald's kiosk",IT,1.15);
      for(const[u,v,a,an]of[[-.6,6.9,1.57,A.IDLE],[-.5,6.0,1.5,A.PHONE],[2.4,6.8,1.6,A.CROSS],[-4.4,4.0,1.57,A.PHONE],[2.9,3.9,1.57,A.IDLE],[6.8,6.6,1.4,A.CROSS],[7.8,6.3,1.8,A.PHONE],[-.2,2.2,1.57,A.WALK]])f.man(u,v,a,{an});
      // oturma: duvar boyu sedirler, dörtlü masalar, pencere barı
      const TC=[.80,.62,.40,6],CC=[[.70,.05,.04,8],[.12,.12,.13,8],[.92,.62,.05,8]];for(const[u,v]of[[-10.9,2.2],[-8,2.2],[-10.9,5.0],[-8,5.0],[-10.9,7.8],[-8,7.8],[-10.9,10.8],[-8,10.8],[8.2,2.2],[11.1,2.2],[8.2,4.9],[11.1,5.2],[11.2,8.2],[11.2,11]])table(f,u,v,{w:1.25,d:.75,c:TC,cc:pick(CC),n:4,sit:.62,food:.7});for(const v of[3.6,6.4,9.3])f.box(-12.45,.55,v,.35,1.1,2.4,[.55,.06,.05,7]);
      for(let i=0;i<4;i++)art(S,f,-12.64,2.2+i*2.9,2.0,1,0,1.7,1.2,i*3+1);f.sign("i'm lovin' it".replace("i'm lovin' it",'afiyet olsun'),-9.1,12.64,2.1,0,-1,4,.6,{fg:'#c8141a'});for(let i=0;i<9;i++){const u=-11+i*2.75;lamp(f,u,2.35,2.6,[.30,.18,.30],i%2?WARM:LIT,.85)}for(let i=0;i<6;i++)f.box(-7+i*2.8,3.27,6.2,1.3,.03,.3,LIT);
      for(const u of[-6.2,6.6]){f.box(u,.6,1.0,.9,1.2,.55,[.30,.30,.31,0]);f.box(u,1.24,1.0,.95,.06,.6,TC);f.solid(u-.45,.7,u+.45,1.3)}plant(f,-12.1,1.0,1.1);plant(f,12.1,1.0,1.1)}});
    // otopark: kapıya bakan park yerleri
    {const R=rooms.mcd,e=R.e,sf=(x,y)=>E.ground.surface(x,-y,0,{});for(const[t,v,k,c]of[[3.5,-17.2,'hatch',0xe8e8e6],[6.4,-17.2,'sedan',0x2a2c30],[15.2,-17.2,'sedan',0x7a1214],[18.1,-17.2,'hatch',0x1d3d73]]){const p=e.at(t,v);if(sf(...p).m!==undefined)E.cars.push([p[0],p[1],e.ang-Math.PI/2,k,c])}}
  }
}
