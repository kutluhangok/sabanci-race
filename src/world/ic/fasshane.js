// Fasshane: FASS'ın güneydoğu köşesindeki kafe ve önündeki teras (docs/raporlar/89-fasshane.md)
import {tavlaMasa} from '../spor.js';
import {edge} from './ortak.js';
import {icerde} from '../yeni.js';
import {A} from '../people.js';

/** FASS'ın doğu ve güney duvarı; t doğu duvarı boyunca güneydoğu köşesinden kuzeye, d duvardan dışarı */
const DOGU=edge([[17.7,-153.5],[-4.9,-78.7]],0),GUNEY=edge([[-54.5,-175.3],[17.7,-153.5]],0),KAPI=10,ORTA=8,CAM=icerde(DOGU,.1)/* camlar ve kapı duvardan 10 cm içeride */;
export const teras=(t,d)=>DOGU.at(t,-d);
/** Terasın yerleşimi. Masalar, saksılar ve şemsiyeler blender/fasshane.blend içinde aynı yerdedir: biri değişirse öbürü de değişir.
 *  masa: [t,d], uzun kenarı duvara dik; cit: servi sırası [t0,d0,t1,d1]; saksi: içinde servi olan yeşil saksıların sırası [t0,t1], d 12,5'te */
export const TERAS={masa:[[14.6,2.6],[12,2.6],[14.4,5.6],[11.9,5.6],[7.4,2.6],[4.8,2.6],[2.2,2.6],[7.2,5.6],[4.6,5.6],[2.2,5.6]],cit:[[17,1,17,6.8],[17,7.4,17,12.6],[.6,1,.6,6.4]],saksi:[[11.3,16.4],[1.5,5.6]],saksiD:12.5,agac:[12.9,10.4]};

export function plan(m,G,{door,cut,fin}){
  const e=CAM,R={name:'Fasshane',H:3.6,shop:1};door(R,e,KAPI,1.5,2.1,{ramp:.6,main:1});
  R.front=[[e,1.55,7.25],[e,9.25,14.95]];cut(R,e,1.55,7.25,2.2,.5);cut(R,e,9.25,10.75,2.2,-1);cut(R,e,10.75,14.95,2.2,.5);cut(R,GUNEY,GUNEY.l-7,GUNEY.l-1.5,2.44,.74,.35);
  R.P=[e.at(.4,.07),e.at(15.6,.07),e.at(15.6,7.4),e.at(.4,7.4)];R.at=(u,v)=>e.at(ORTA+u,v);R.tavla=e.at(ORTA+3.0,5.35);fin('fass',R)
}

export function insa(E,rooms,K){
  const{shop,chair,table,lamp,board,buy,showcase,register,espresso,pick,EMP,CUP,SAND}=K,{C}=E,DUV=[.55,.58,.60,0],BEYAZ=[.86,.87,.88,4],KIR=[.62,.05,.06,8];
  shop('fass',{floor:[.27,.25,.24,0],wall:DUV,ceil:[.10,.10,.105,0],front:{cl:BEYAZ,bc:[.55,.58,.60,4],base:.5,h:2.32,step:1.4},win:(i,e)=>i===3?[[.5,6,.77,2.42]]:[],n:12,fill(S,_,R){
    // f: odanın ortası (t 8), g: tezgâhın olduğu arka duvar
    const f=S.fr(...CAM.at(ORTA,0),CAM.ang),g=S.fr(...DOGU.at(ORTA,2.15),DOGU.ang),DK=[.10,.10,.105,0],WD=[.52,.33,.18,6];
    // camların üstü, yatay kayıtlar ve kapının dışa katlanmış kanadı
    for(const[a,b]of[[1.55,7.25],[9.25,14.95]])f.box((a+b)/2-ORTA,2.88,.03,b-a,1.44,.06,DUV);
    for(const[a,b]of[[1.55,7.25],[10.75,14.95]]){for(const z of[1.05,1.6])f.out((a+b)/2-ORTA,z,.05,b-a,.06,.1,BEYAZ);f.out((a+b)/2-ORTA,.5,-.05,b-a,.05,.16,BEYAZ)}
    for(const[u,z,w,h]of[[.88,.06,.75,.09],[.88,2.06,.75,.09],[.54,1.06,.08,2.05],[1.22,1.06,.08,2.05]])f.out(u-.12,z,-.34,w,h,.05,BEYAZ);f.glass(.76,1.06,-.34,.62,1.9,.012,[1,1,1,0]);
    // güney penceresi
    {const w=S.fr(...GUNEY.at(GUNEY.l-4.25,0),GUNEY.ang);for(let i=0;i<=4;i++)w.out(-2.75+i*1.375,1.6,.08,.07,1.66,.1,BEYAZ);for(const z of[.8,1.33,1.87,2.4])w.out(0,z,.08,5.5,.07,.1,BEYAZ);w.glass(0,1.6,.08,5.5,1.6,.012,[1,1,1,0]);w.quad(S.dk,[-2.75,.45],[2.75,.45],.77,2.42,[1,1,1,0]);
      for(const z of[.72,2.47])w.box(0,z,.2,5.7,.1,.4,DUV);for(const u of[-2.8,2.8])w.box(u,1.6,.2,.1,1.7,.4,DUV)}
    // tabela: Street View'da ayağın üstünde, yazısı bardaktaki gibi iki renk
    for(const[t,s,o]of[[7.98,'FASS',{bg:'#0d0d0f',fg:'#ffffff'}],[8.52,'HANE',{bg:'#f4f4f2',fg:'#0d0d0f'}]]){const p=DOGU.at(t,-.17);E.signs.add(s,[p[0],R.y+2.62,p[1]],DOGU.n,.54,.3,{...o,em:.35})}
    // yolun kenarındaki pano (ayakları blender/fasshane.blend içinde)
    {const p=teras(9.8,12.9),h=E.ground.h(p[0],-p[1])+.98;for(const s of[-1,1])E.signs.add('FASSHANE',[p[0]+CAM.u[0]*.035*s,h,p[1]+CAM.u[1]*.035*s],[CAM.u[0]*s,CAM.u[1]*s],.6,.62,{bg:'#f4f4f2',lines:[['FASSHANE',1,'#0d0d0f'],['kahve · sandviç',.6,'#7a1f16']],em:.1})}
    g.quad(S.w,[7.2,5.3],[-7.2,5.3],0,3.6,[.45,.19,.11,4]);showcase(g,-6.4,-1.8,3.5,{c:WD,items:'pasta',top:[.08,.08,.085,2]});g.box(-4.1,.5,5.0,4.6,1,.5,DK);espresso(g,-3,4.95,1.02);espresso(g,-4.8,4.95,1.02);register(g,-2.2,3.55);for(const z of[1.9,2.35]){g.box(-4.1,z,5.12,4.4,.05,.3,WD);for(let i=0;i<14;i++)g.box(-6+i*.29,z+.10,5.12,.13,.17,.13,pick([[.85,.85,.82,8],[.35,.18,.08,7],[.10,.10,.11,8],[.75,.5,.2,7]]))}
    g.sign('FASSHANE',2.8,5.24,2.3,0,-1,3.4,.7,{fg:'#ffb23a',em:0});board(S,g,-4.1,5.24,2.95,0,-1,4.6,1.12,[['KAHVE',['Nitro Cold Brew','Cold Brew','Espresso','Latte','Filtre Kahve']],['SANDVİÇ',['Tavuklu Peri Peri','Bacon N\' More','Humus & Falafel Burrito','Tavuklu Quesadilla','Cemitaaa']],['MUTFAK',['Chicken Katsu Curry','Kıymalı Lazanya','Penne Arabiata','Karides Pizza','Caprese Salata']]],{bg:'#0d0d0f',ac:'#ffb23a'});{const N=[.55,.56,.58,8];g.box(-6.15,1.42,3.5,.30,.74,.30,N);g.box(-6.15,1.86,3.5,.34,.14,.34,[.05,.05,.055,8]);g.box(-6.15,1.50,3.30,.05,.22,.10,[.06,.05,.05,8]);g.box(-6.15,1.63,3.26,.035,.12,.035,[.9,.65,.2,8]);g.sign('NITRO',-6.15,3.34,1.22,0,-1,.28,.12,{bg:'#0d0d0f',fg:'#ffb23a',em:.6})}
    buy(g,-3.4,2.5,'FASSHANE',[['Nitro Cold Brew',CUP],['Tavuklu Peri Peri Sandviç',SAND],['Bacon N\' More Sandviç',SAND],['Latte',CUP]],3);g.man(-3.6,4.25,-Math.PI/2,{an:A.SERVE,...EMP,top:0x141416});g.man(-5.6,4.25,-Math.PI/2,{an:A.SERVE,...EMP,top:0x141416});
    for(const[u,v]of[[-6.3,1.4],[-4.2,1.4],[-2.1,1.4],[4.5,1.4],[6.3,3.4],[5.9,6.0],[-.2,1.4]])table(f,u,v,{w:.65,d:.65,c:WD,cc:KIR,sit:.75});for(let i=0;i<8;i++)lamp(f,-6.2+i*1.75,2.2,2.5,[.12,.16,.12],[1,.70,.35,9],1.05);
    // tavana asılı havalandırma boruları (2025 fotoğrafı)
    for(const v of[1.2,4.6])f.box(0,3.28,v,14.6,.3,.34,[.42,.43,.44,8]);for(const u of[-4.6,1.4,5.6])f.box(u,3.28,2.9,.26,.24,3.2,[.36,.37,.38,8]);
    g.man(-1.4,2.5,Math.PI/2+.4,{an:A.PHONE});g.man(-2.2,2.4,Math.PI/2,{an:A.CROSS});tavlaMasa(S,S.fr(...DOGU.at(ORTA+2.25,1.85),DOGU.ang),C,chair)}});
}
