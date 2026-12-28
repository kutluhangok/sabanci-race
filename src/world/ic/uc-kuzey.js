// Üniversite Merkezi kuzey kanadı: batıdaki sütunlu geçitten girilen koridor, sağda Akbank, solun sonunda Şok Market
import {clean} from '../buildings.js';
import {bakiye,tl} from '../../para.js';
import {edge,nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';

/** iç duvarın geçide bakan yüzü bina kenarından 7,9 m içeride (blender/universite-merkezi-2.blend); SOK: Şok Market'in kapıya doğru kaydığı metre */
const GECIT=7.9,SOK=3.45;
export function plan(m,G,{door,cut,fin}){
  const P=clean(m.buildings.find(b=>b.s==='uc'&&b.o.length<=14).o),k=nearEdge(P,80.5,40.1),e=edge([k.at(0,GECIT),k.at(k.l,GECIT)],0),R={name:'Üniversite Merkezi',H:3.3,shop:1};door(R,e,20.3,2.6,2.6,{main:1,ramp:2.2});R.front=[[e,17.7,22.9],[e,2.9,8.5],[e,10.5,14],[e,24.8,30.1]];R.P=[e.at(2.35,.3),e.at(32.7,.3),e.at(32.7,15.4),e.at(2.35,15.4)];cut(R,e,17.7,22.9,3.2,-1);for(const[a,b]of R.front.slice(1).map(q=>[q[1],q[2]]))cut(R,e,a,b,3.2,0);fin('uc2',R)
}

export function insa(E,rooms,K){
  const{shop,gsign,iwall,plant,buy,register,pick,jig,EMP,STEEL,BLK,CREAM,CAN,SAND,BAG}=K;
  shop('uc2',{floor:[.80,.74,.63,2],wall:CREAM,ceil:[.95,.95,.94,10],front:{cl:[.30,.31,.33,4],bc:[.62,.58,.50,4],step:1.8},n:20,fill(S,f,R,d){const H=3.3,W1=CREAM,DO=[.62,.36,.18,6],g=S.fr(...f.at(SOK,0),d.e.ang);/* g: Şok Market'in ekseni */
    iwall(S,f,[2.6,.3],[2.6,6.6],H,W1,[[1.6,4.8]],2.6);iwall(S,f,[2.6,6.6],[12.4,6.6],H,W1);iwall(S,f,[-2.6,.3],[-2.6,6.6],H,W1);iwall(S,f,[-2.6,6.6],[SOK-9.5,6.6],H,W1);iwall(S,f,[SOK-9.5,10.4],[12.4,10.4],H,W1);iwall(S,g,[-9.5,.3],[-9.5,15.4],H,W1,[[6.55,9.9]],2.6);
    // koridor: kapılar, pano, bank, tavan ışıkları
    for(const[u,v,s,t]of[[-4.6,6.66,1,'1012'],[5.2,6.66,1,'1006'],[9.6,6.66,1,'1004'],[-3.8,10.34,-1,'1011'],[-.6,10.34,-1,'1009'],[4.6,10.34,-1,'1007'],[9.4,10.34,-1,'1005']]){f.box(u,1.06,v,.96,2.12,.07,DO);f.box(u,2.15,v,1.10,.08,.12,[.55,.56,.57,8]);for(const q of[-.52,.52])f.box(u+q,1.06,v,.07,2.14,.12,[.55,.56,.57,8]);f.box(u+.36,1.02,v+s*.07,.14,.03,.06,STEEL);f.sign(t,u+.82,v+s*.05,1.62,0,s,.30,.14,{bg:'#14306e'})}
    f.box(1.9,1.55,10.32,1.9,1.1,.05,[.62,.42,.25,6]);for(let i=0;i<9;i++)f.box(1.15+(i%5)*.38,1.32+(i/5|0)*.45,10.28,.28,.36,.01,pick([[.9,.9,.88,0],[.85,.3,.2,0],[.2,.45,.7,0],[.95,.8,.3,0],[.3,.6,.4,0]]),jig(.04));
    for(const u of[-4.6,-1.5,1.6,4.7,7.8,10.9])f.box(u,H-.02,8.5,.58,.03,.58,[1,.98,.94,9]);for(const v of[1.8,4.8])f.box(0,H-.02,v,.58,.03,.58,[1,.98,.94,9]);for(const u of[8]){f.box(u,.42,10,1.5,.08,.42,DO);f.box(u,.2,10,1.2,.4,.3,STEEL);f.solid(u-.75,9.78,u+.75,10.3)}plant(f,-2.05,1,1.1);plant(f,-2.05,5.9,1.1);plant(f,11.8,9.8,1.2);
    f.man(-1.4,8,.2,{an:A.CROSS});f.man(-.5,8.2,Math.PI,{an:A.PHONE});f.man(6.6,7.8,Math.PI,{an:A.WALK});f.man(-4.9,9.4,-1.2,{an:A.PHONE});f.man(8.2,9.98,-Math.PI/2,{an:A.SITCUP});
    f.sign('',0,10.28,2.75,0,-1,3.6,.40,{bg:'#14306e',lines:[['‹ ŞOK MARKET      AKBANK ›',1,'#ffffff']],em:.5});
    // Akbank: kapının hemen sağında
    f.sign('AKBANK',2.50,3.5,2.86,-1,0,2.9,.46,{bg:'#d8101c',fg:'#ffffff',em:.8});for(const v of[1.05,5.75])f.glass(2.6,1.3,v,.02,2.4,.9,[1,1,1,0]);S.slab([f.at(2.7,.3),f.at(12.4,.3),f.at(12.4,6.5),f.at(2.7,6.5)],.012,[.62,.63,.64,2]);
    for(let i=0;i<3;i++){const v=1.1+i*1.15;f.box(12.0,1.0,v,.7,2.0,.95,[.75,.05,.07,8]);f.box(11.62,1.35,v,.05,.42,.52,BLK);f.box(11.59,1.36,v,.02,.34,.42,[.25,.45,.75,9]);f.box(11.55,.98,v,.18,.05,.5,STEEL);f.box(11.62,1.78,v,.04,.2,.8,[.95,.95,.94,0])}f.sign('ATM',11.60,2.25,2.3,-1,0,1.2,.34,{bg:'#d8101c',em:.6});f.solid(11.5,.4,12.4,4.1);
    f.box(7.6,.55,5.3,5,1.1,.6,[.93,.93,.92,0]);f.box(7.6,1.12,5.3,5.1,.05,.75,[.75,.05,.07,2]);f.solid(5.1,4.9,10.1,5.7,{y0:R.y-1,y1:R.y+1.4});for(const u of[6.2,9]){f.glass(u,1.6,5.05,1.6,.9,.012,[1,1,1,0]);register(f,u,5.4,1.12);f.man(u,6.1,-Math.PI/2,{an:A.SERVE,...EMP,top:0x23262e})}f.sign('AKBANK',7.6,6.52,2.4,0,-1,3.2,.6,{fg:'#d8101c'});for(let i=0;i<4;i++){f.box(4.4+i*.62,.44,1.0,.5,.06,.5,[.75,.05,.07,7]);f.box(4.4+i*.62,.75,.76,.5,.5,.05,[.75,.05,.07,7]);f.box(4.4+i*.62,.2,1.0,.05,.42,.05,STEEL)}f.man(5.05,1.05,Math.PI/2,{an:A.SITCUP});f.man(6.2,4.2,Math.PI/2,{an:A.CROSS});f.man(10.7,2.25,0,{an:A.PHONE});for(const u of[5,8.5,11])f.box(u,H-.02,3.2,1.2,.03,.3,[1,.98,.94,9]);
    {const a=f.at(10.7,1.1);E.acts.add({x:a[0],y:a[1],h:R.y,r:1.5,t:'bakiyene bak',fn:({ui,store})=>ui.msg(tl(bakiye(store)),'Hesap hareketlerin telefonunda, Banka uygulamasında',2.8)})}
    // Şok Market
    g.sign('ŞOK MARKET',-9.40,8.45,2.90,1,0,3.4,.52,{bg:'#ffd400',fg:'#d8101c',em:.9});S.slab([g.at(-21.4,.3),g.at(-9.6,.3),g.at(-9.6,15.4),g.at(-21.4,15.4)],.012,[.88,.88,.87,2]);const KP=[[.90,.70,.05,7],[.80,.10,.08,7],[.10,.50,.20,7],[.60,.20,.60,7],[.95,.45,.05,7],[.15,.35,.75,7],[.92,.92,.9,7]];
    g.box(-15.5,2.98,15.3,11.8,.35,.05,[.95,.75,.02,0]);g.box(-21.3,2.98,7.8,.05,.35,15,[.95,.75,.02,0]);g.box(-9.62,2.98,7.8,.05,.35,15,[.95,.75,.02,0]);g.sign('HER GÜN UCUZ',-15.5,15.24,2.98,0,-1,4,.28,{fg:'#d8101c'});
    // raf koridorları
    // Ürünlerin çoğu tükenmiş: kalan(a,b,c,p) yer yer birkaç ürün bırakır (rastgele sırayı bozmaz)
    const kalan=(a,b,c,p)=>{const q=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return q-Math.floor(q)<p},bos=(u,v,z,nu,nv,w=.62)=>f.sign('TÜKENDİ',u,v,z,nu,nv,w,.17,{bg:'#fff8dc',fg:'#c2160f'});
    for(const u of[-18.6,-16.2,-13.8]){g.box(u,.08,9.6,.9,.16,7.2,[.30,.30,.32,8]);g.box(u,.9,9.6,.04,1.7,7.2,[.90,.90,.90,8]);for(const s of[-1,1])for(let z=0;z<4;z++){g.box(u+s*.23,.18+z*.42,9.6,.42,.03,7.2,[.90,.90,.90,8]);g.box(u+s*.45,.16+z*.42,9.6,.02,.05,7.2,[.95,.78,.05,0]);let k=pick(KP);for(let j=0;j<26;j++){if(j%4===0)k=pick(KP);if(!(kalan(u*s,z,j/4|0,.2)&&kalan(u*s,z,j,.62)))continue;g.box(u+s*.25,.35+z*.42,6.15+j*.275,.20,.26+.06*((j/4|0)%2),.21,k)}}for(const s of[-1,1])for(let z=1;z<4;z++)for(let q=0;q<3;q++)if((z+q+(s>0?1:0))%2)bos(u+s*.465,6.9+q*2.5+(z%2)*.4,.165+z*.42,s,0,.46);g.solid(u-.48,6,u+.48,13.2);g.shade(u,9.6,1.8,8)}
    // soğutucular ve manav
    for(let i=0;i<8;i++){const u=-20.6+i*1.25;g.box(u,1.05,15.1,1.2,2.1,.12,[.95,.95,.95,0]);g.box(u,2.15,14.85,1.22,.2,.7,[.95,.75,.02,0]);g.box(u,2.02,14.6,1.1,.04,.05,[.9,.96,1,9]);for(const s of[-.6,.6])g.box(u+s,1.05,14.8,.03,2.1,.6,BLK);for(let z=0;z<5;z++){g.box(u,.18+z*.37,14.8,1.16,.02,.5,STEEL);const k=pick(KP);for(let j=0;j<8;j++){const c=j%3?k:pick(KP);if(kalan(i,z,j,.13))g.box(u-.48+j*.137,.31+z*.37,14.72,.08,.22,.08,c)}}if(i%2)bos(u,14.50,1.42,0,-1);g.glass(u,1.08,14.52,1.16,1.85,.012,[1,1,1,0])}g.wall([-21.3,14.45],[-10.6,14.45]);
    for(let i=0;i<4;i++)for(let z=0;z<2;z++){const v=2+i*1.15,G2=[[.75,.10,.06,7],[.95,.55,.08,7],[.25,.50,.12,7],[.90,.80,.15,7],[.55,.12,.25,7]][(i+z)%5];g.box(-20.8+z*.1,.45+z*.45,v,.8-z*.2,.3,1.05,[.20,.42,.24,0]);for(let j=0;j<14;j++){const a=jig(.28),b=jig(.42);if(j<(i===2?3:i===1&&z?1:0))g.box(-20.8+a,.66+z*.45,v+b,.11,.10,.11,G2,j)}if(!z&&i!==2)bos(-20.36,v,.46,1,0)}g.solid(-21.3,1.4,-20.3,6.1);
    // kasalar
    for(const v of[2.2,4.4]){g.box(-12.2,.45,v,2.6,.9,.62,[.90,.90,.89,0]);g.box(-12.5,.92,v,1.8,.04,.42,BLK);g.box(-12.2,.75,v-.32,2.6,.12,.02,[.95,.75,.02,0]);register(g,-11.2,v,.93);g.solid(-13.5,v-.32,-10.9,v+.32,{y0:R.y-1,y1:R.y+1.2});g.man(-11.4,v+.72,-Math.PI/2,{an:A.SERVE,...EMP,top:0xd8101c})}for(let i=0;i<4;i++)g.box(-10.2,.12+i*.10,1.0,.5,.10,.36,[.85,.08,.08,8]);buy(g,-12.6,3.3,'Şok Market',[['Market poşeti',BAG],['Su',CAN],['Enerji içeceği',CAN],['Simit',PF.SIMIT],['Cips',BAG]],2.8).yok=['Su','Enerji içeceği','Simit','Cips'];f.sign('',-15.5,14.47,2.51,0,-1,3.4,.5,{bg:'#ffffff',lines:[['Stoklarımız tükenmiştir',1,'#c2160f'],['yeni ürün: yarın sabah',.7,'#222222']]});for(const[u,v]of[[-17.4,6.6],[-15,12.3]]){f.box(u,.2,v,.5,.4,.36,[.66,.50,.32,6],.4);f.box(u+.1,.42,v-.22,.46,.02,.18,[.70,.54,.35,6],.4)}{const a=g.at(-15,7.8);E.acts.add({x:a[0],y:a[1],h:R.y,r:3.4,n:'Şok Market',yok:['Çikolata'],items:[['Çikolata',SAND],['Soda',CAN],['Market poşeti',BAG]]})}
    g.man(-13.3,3.3,.2,{an:A.CROSS});g.man(-17.4,8.5,Math.PI,{an:A.IDLE});g.man(-15,11,0,{an:A.PHONE});g.man(-19.6,13,Math.PI/2,{an:A.IDLE});g.man(-12.6,9.4,2.4,{an:A.WALK});for(const u of[-19.5,-17.3,-15,-12.4])for(const v of[3,7.5,12])g.box(u,H-.03,v,.25,.04,2.6,[.95,.98,1,9]);
    gsign(S,d,'ÜNİVERSİTE MERKEZİ',3.05,4,.34,{fg:'#4b1411'})}});
}
