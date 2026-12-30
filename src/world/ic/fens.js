// FENS giriş katı: hol, koridor, fizik laboratuvarı ve kuantum dersinin yapıldığı derslik
import {icerde,yeniBilgi} from '../yeni.js';
import * as THREE from 'three';
import {canvasTex} from '../../core.js';
import {clean} from '../buildings.js';
import {nearEdge} from './ortak.js';
import {A,FL as PF} from '../people.js';
const U0=-19.6,U1=22,V1=18.1/* avlu cephesi 18,2'de: daha derin olursa tuğlaları içeri girer */,CL={u0:-13.4,u1:3.2,v0:9.8};
export function plan(m,G,{door,cut,fin}){const P=clean(m.buildings.find(b=>b.n==='FENS').o),e0=nearEdge(P,53.1,-64.5),gal=!!yeniBilgi(m.buildings.findIndex(b=>b.n==='FENS')),/* yeni cephede zemin kat 3,2 m geride, kapı iki sütunun ortasında */e=gal?icerde(e0,3.2):e0,t=gal?33.2:30.4,R={name:'FENS',H:3.3,gal};door(R,e,t,4.2,2.7,{main:1,ramp:2.4});R.front=[[e,t-3.4,t+3.4]];cut(R,e,t-3.4,t+3.4,3.2,-1);R.P=[e.at(t+U0,.3),e.at(t+U1,.3),e.at(t+U1,V1),e.at(t+U0,V1)];R.e=e;fin('fens',R)}
/** tebeşirle çizilmiş gibi tahta */
function chalk(g,W,H){const r=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(77);g.fillStyle='#17322b';g.fillRect(0,0,W,H);for(let i=0;i<90;i++){g.fillStyle=`rgba(210,225,215,${.008+.02*r()})`;g.beginPath();g.ellipse(r()*W,r()*H,60+r()*260,12+r()*50,r()*3,0,7);g.fill()}
  const wob=(x,y)=>[x+(r()-.5)*2.4,y+(r()-.5)*2.4],ln=(P,c='#e9efe6',w=4.2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();P.forEach((p,i)=>{const q=wob(...p);i?g.lineTo(...q):g.moveTo(...q)});g.stroke()},bx=(x,y,w,h,c)=>ln([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],c),ar=(x,y,X,Y,c)=>{ln([[x,y],[X,Y]],c);const a=Math.atan2(Y-y,X-x);for(const s of[-.45,.45])ln([[X,Y],[X-20*Math.cos(a+s),Y-20*Math.sin(a+s)]],c)},tx=(t,x,y,s,c='#e9efe6',al='left')=>{g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.font=`${s}px "Bradley Hand","Marker Felt","Comic Sans MS",cursive`;g.fillText(t,x,y)};
  const Y='#f3e08a',B='#9fd0ff',R='#ffb1a0';tx('Superposition',60,70,64,Y);ln([[58,108],[430,112]],Y);tx('Color:  black | white',60,170,44);tx('Hardness:  hard | soft',60,232,44);
  bx(90,310,170,130);tx('Color',175,375,44,'#e9efe6','center');ar(20,375,86,375);ar(262,345,360,318);tx('50% W',372,312,40);ar(262,405,360,440);tx('50% B',372,444,40);
  bx(560,310,170,130,B);tx('Hard?',645,375,44,B,'center');ar(490,318,556,360);ar(732,345,830,318,B);tx('50% H',842,312,40,B);ar(732,405,830,440,B);tx('50% S',842,444,40,B);
  bx(1010,310,170,130);tx('Color',1095,375,44,'#e9efe6','center');ar(950,318,1006,360);ar(1182,345,1270,318,R);ar(1182,405,1270,440,R);tx('? ?',1290,378,62,R);
  tx('|white⟩ = 1/√2 ( |hard⟩ + |soft⟩ )',720,92,58);tx('|black⟩ = 1/√2 ( |hard⟩ − |soft⟩ )',720,176,58);
  tx('iħ ∂ψ/∂t = Ĥ ψ',70,560,74,Y);tx('Δx Δp ≥ ħ/2',70,660,62);ln([[660,640],[1180,640]]);ln([[700,690],[700,520]]);{const P=[];for(let i=0;i<=80;i++){const x=i/80;P.push([700+x*460,615-70*Math.exp(-Math.pow((x-.5)*4.2,2))*Math.cos(x*48)])}ln(P,B,4)}tx('ψ(x)',1200,600,50,B);tx('P = |ψ|²',1240,670,50,R);
  bx(1420,520,330,170,Y);tx('not H, not S,',1440,565,42,Y);tx('not both, not neither',1440,620,34,Y);tx('→ superposition',1440,666,38,Y)}
/** gerçek binadan (2017 fotoğrafları): bej taş zemin, kırık beyaz duvar, turuncu kahve kapı, gri çelik kasa, lacivert levha */
const ZEMIN=[.82,.68,.47,2],DUVAR=[.90,.88,.82,0],ETEK=[.56,.46,.34,2],KAPI=[.66,.33,.11,6],KASA=[.47,.49,.51,8],LACI=[.07,.12,.30,0],YANGIN=[.62,.03,.05,8];
const HALI=[.40,.40,.38,3],VINIL=[.74,.72,.67,0],AMFI=[.34,.36,.37,0],SANDALYE=[.20,.26,.35,0],ONLUK=[.66,.36,.13,6],SARI=[.88,.66,.04,0],BEYAZ=[.90,.90,.88,8];
/** tavandaki yuvarlak menfez */
const menfez=(f,H,u,v)=>{f.box(u,H-.012,v,.62,.02,.62,[.70,.68,.63,0]);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;f.box(u+Math.cos(a)*.17,H-.028,v+Math.sin(a)*.17,.19,.012,.03,[.08,.08,.08,0],a)}};
/** arka duvardaki beyaz tahta */
const beyazTahta=(f,u,w)=>{f.box(u,1.62,V1-.05,w+.08,1.30,.03,KASA);f.box(u,1.62,V1-.075,w,1.22,.02,[.95,.95,.94,8]);f.box(u,.97,V1-.10,w,.03,.08,KASA)};
/** laboratuvar tezgâhı: beyaz dolap, sarı kulplar, üstünde raf ve ışık, iki tabure */
const tezgah=(f,u,v,LIT)=>{
  f.box(u,.86,v,2.7,.06,1.0,BEYAZ);for(const q of[-.95,.95]){f.box(u+q,.45,v,.76,.76,.86,BEYAZ);f.box(u+q,.04,v,.70,.08,.80,[.30,.31,.32,2]);for(const s of[-1,1])for(const z of[.79,.56,.33])f.box(u+q,z,v+s*.437,.68,.035,.014,SARI)}
  for(const q of[-1.22,1.22])f.box(u+q,1.36,v,.05,.94,.08,[.62,.64,.62,8]);f.box(u,1.44,v,2.4,.17,.05,SARI);f.box(u,1.60,v,2.5,.03,.36,[.78,.82,.80,8]);f.box(u,1.80,v,2.5,.05,.24,BEYAZ);f.box(u,1.77,v,2.3,.012,.14,LIT);
  // mikroskop
  f.box(u+1.0,.90,v+.22,.16,.03,.22,[.08,.08,.09,8]);f.box(u+1.0,1.02,v+.14,.05,.24,.05,[.86,.86,.84,8]);f.box(u+1.0,1.14,v+.22,.06,.06,.22,[.08,.08,.09,8]);
  for(const s of[-1,1]){const c=s>0?[.04,.16,.30,7]:[.42,.04,.08,7];for(const a of[0,Math.PI/4])f.box(u+s*.12,.60,v+s*.74,.32,.07,.32,c,a);f.box(u+s*.12,.32,v+s*.74,.05,.52,.05,KASA);for(const a of[0,Math.PI/2])f.box(u+s*.12,.04,v+s*.74,.44,.03,.05,[.05,.05,.055,8],a)}
};
/** holün ve koridorun duvarındaki eşya; u koridor boyunca, v içeri, s duvarın baktığı yön (+1 içeri) */
function esya(f,R,H,LIT){
  // tavanda spotlar, holde yuvarlak boşluk ve menfez
  const spot=(u,v)=>{for(const a of[0,Math.PI/4])f.box(u,H-.012-a*.004,v,.2,.02,.2,LIT,a)};for(let u=-18;u<=21;u+=2.6)spot(u,8.4);for(const u of[-4.6,4.6])for(const v of[1.6,5.4])spot(u,v);
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2;f.box(Math.cos(a)*1.75,H-.03,3.7+Math.sin(a)*1.75,.09,.05,.41,[.33,.31,.27,0],a)}
  menfez(f,H,0,1.35);
  // yangın dolapları
  for(const u of[-14.9,15.4]){f.box(u,1.32,CL.v0-.10,1.0,1.55,.16,YANGIN);f.box(u,1.32,CL.v0-.185,.012,1.5,.012,[.30,.02,.03,8]);for(const q of[-.09,.09])f.box(u+q,1.3,CL.v0-.20,.03,.16,.03,KASA);f.sign('YANGIN',u,CL.v0-.19,1.88,0,-1,.62,.16,{fg:'#ffffff'})}
  // sebil, damacanalar, çöp kutuları
  f.box(8.75,.62,CL.v0-.24,.36,1.24,.36,[.80,.84,.88,8]);f.box(8.75,.62,CL.v0-.425,.30,.5,.01,[.22,.42,.66,8]);f.box(8.75,1.42,CL.v0-.24,.27,.36,.27,[.16,.42,.72,8]);
  for(let i=0;i<6;i++){const u=9.3+i*.31;f.box(u,.17,CL.v0-.22,.26,.34,.26,[.15,.40,.70,8]);f.box(u,.375,CL.v0-.22,.14,.08,.14,[.24,.52,.80,8])}
  f.solid(8.5,CL.v0-.45,11.1,CL.v0,{y0:R.y-1,y1:R.y+1.6});
  const cop=(u,v,c)=>{f.box(u,.50,v,.46,.82,.50,c);f.box(u,.94,v,.52,.07,.58,c.map((k,i)=>i<3?k*.7:k));f.solid(u-.25,v-.28,u+.25,v+.28,{y0:R.y-1,y1:R.y+1.1})};cop(-12.0,7.42,[.24,.26,.28,2]);cop(20.6,7.42,[.10,.24,.52,2]);
  // giriş duvarında petekler, cam bölmede sarı uyarı şeritleri, kapı üstünde çıkış levhası
  for(const u of[-5.4,5.4]){f.box(u,.42,.47,1.15,.56,.12,[.88,.88,.86,2]);for(let i=0;i<7;i++)f.box(u-.48+i*.16,.42,.535,.03,.50,.012,[.74,.74,.72,2])}
  for(const u of[-2.75,2.75])for(const z of[.98,1.42])f.box(u,z,.17,1.15,.06,.02,[.86,.74,.06,0]);
  f.sign('ÇIKIŞ',0,.36,2.86,0,1,.8,.22,{bg:'#0f7a3d',fg:'#ffffff',em:.7});
}
export function insa(E,rooms,K){const{shop,gsign,iwall,chair,table,sofa,plant,board,art,buy,pick,jig,r,EMP,WOOD,OAK,STEEL,BLK,WHT,CREAM,CUP,CAN,SAND}=K,LIT=[1,.97,.90,9];
  shop('fens',{floor:ZEMIN,wall:DUVAR,ceil:[.91,.90,.87,10],front:{cl:[.40,.41,.42,8],bc:[.40,.41,.42,8],step:1.7},skirt:ETEK,n:20,fill(S,f,R,d){const H=R.H,GY=[.52,.54,.57,0],DR=[.46,.28,.14,6];R.D=40;R.lv=[];
    // dış giriş: beton saçak ve sütunlar
    const CO=[.80,.78,.73,4];if(R.gal)gsign(S,d,'FENS',2.94,1.8,.2,{fg:'#f2efe6'},d.t,-.06);else{f.out(0,3.16,-1.5,8.2,.26,3.2,CO);for(const u of[-3.7,3.7]){f.out(u,1.2,-2.7,.42,3.9,.42,CO);const p=f.at(u,-2.7);E.col.circle(p[0],-p[1],.3)}gsign(S,d,'FENS',3.16,2.4,.24,{fg:'#4b1411'},d.t,-3.13)}
    // duvarlar: hol, koridor, derslik, laboratuvar
    iwall(S,f,[-6.6,.35],[-6.6,7],H,DUVAR);iwall(S,f,[6.6,.35],[6.6,7],H,DUVAR);iwall(S,f,[U0,7],[-6.6,7],H,DUVAR);iwall(S,f,[6.6,7],[U1,7],H,DUVAR,[[3.2,9.6]],2.35);
    iwall(S,f,[U0,CL.v0],[U1,CL.v0],H,DUVAR,[[CL.u1-U0-1.75,CL.u1-U0-.55],[5.8-U0,7.0-U0]],2.2);iwall(S,f,[CL.u0,CL.v0],[CL.u0,V1],H,DUVAR);iwall(S,f,[CL.u1,CL.v0],[CL.u1,V1],H,DUVAR);
    for(const v of[7.07,CL.v0-.07])for(const[a,b]of v<8?[[U0,-6.6],[6.6,9.8],[16.2,U1]]:[[U0,CL.u1-1.75],[CL.u1-.55,5.8],[7.0,U1]])f.box((a+b)/2,.055,v,b-a,.11,.03,ETEK);
    for(const u of[-6.53,6.53])f.box(u,.055,3.68,.03,.11,6.6,ETEK);esya(f,R,H,LIT);
    // hol: danışma, koltuklar, ekran, maket dolabı
    f.box(-4.7,.55,3.6,.8,1.1,3.2,DR);f.box(-4.7,1.12,3.6,.95,.05,3.4,[.15,.15,.16,2]);f.solid(-5.2,1.9,-4.2,5.3,{y0:R.y-1,y1:R.y+1.3});f.sign('DANIŞMA',-4.24,3.6,.62,1,0,1.8,.32,{fg:'#f2efe6'});f.man(-5.6,3.3,0,{an:A.SERVE,...EMP});sofa(f,5.6,2.6,Math.PI,2.1,[.10,.24,.44,7]);sofa(f,5.6,5.2,Math.PI,2.1,[.10,.24,.44,7]);f.man(5.55,2.2,Math.PI,{an:A.SITCUP});f.man(5.55,5.5,Math.PI,{an:A.SIT});
    f.sign('',-6.52,3.6,2.05,1,0,3.6,1.15,{bg:'#0e2b52',lines:[['FENS',1.4,'#ffffff'],['Mühendislik ve Doğa Bilimleri Fakültesi',.42,'#a9c8ef']],em:.8});f.sign('',6.52,3.9,2.15,-1,0,3.2,1.05,{bg:'#10151b',lines:[['BUGÜN',.55,'#ffd23a'],['Quantum Physics I  ·  FENS G062',.5,'#ffffff'],['Fizik Lab  ·  FENS G035',.5,'#ffffff']],em:.9});
    // robot kolu maketi
    f.box(0,.45,5.9,1.6,.9,.8,WHT);f.box(0,.92,5.9,1.7,.04,.9,BLK);f.glass(0,1.45,5.9,1.6,1.0,.8,[1,1,1,0]);f.box(-.2,1.02,5.9,.30,.16,.30,BLK);f.box(-.2,1.24,5.9,.12,.32,.12,[.92,.42,.03,8]);f.box(.03,1.40,5.9,.48,.10,.10,[.92,.42,.03,8]);f.box(.28,1.28,5.9,.08,.26,.08,STEEL);f.solid(-.85,5.45,.85,6.35);f.sign('ROBOTİK KULÜBÜ',0,5.45,.55,0,-1,1.3,.2,{bg:'#e2570c',em:.4});
    plant(f,-5.9,6.3,1.4);plant(f,5.9,6.3,1.4);plant(f,-3.6,.9,1.1);plant(f,3.6,.9,1.1);f.man(1.9,3.3,2.4,{an:A.DRINK});f.man(1.0,4.0,-.7,{an:A.IDLE});f.man(-1.6,2.2,1.2,{an:A.WALK});
    // koridor: dolaplar, kapılar, panolar, otomat, banklar
    const dr=(u,v,s,t)=>{f.box(u,1.08,v,1.0,2.16,.07,KAPI);for(const q of[-.57,.57])f.box(u+q,1.12,v,.14,2.24,.16,KASA);f.box(u,2.2,v,1.28,.12,.16,KASA);f.box(u+.38,1.05,v+s*.06,.14,.03,.05,STEEL);f.box(u+.08,.34,v+s*.04,.62,.42,.012,[.62,.60,.56,8]);f.sign(t,u+.98,v+s*.045,1.62,0,s,.44,.28,{bg:'#1a2c66',em:.2});f.box(u+.98,1.22,v+s*.03,.08,.15,.04,BLK)};
    dr(-9,7.05,1,'G011');dr(-13,7.05,1,'G013');dr(-17,7.05,1,'G015');dr(18.4,7.05,1,'G037');dr(-16.6,CL.v0-.05,-1,'G060');dr(12.0,CL.v0-.05,-1,'G066');dr(18.0,CL.v0-.05,-1,'G068');f.sign('G064',7.38,CL.v0-.06,1.75,0,-1,.55,.28,{bg:'#0e2b52',em:.6});f.sign('SINAV SALONU',6.4,CL.v0-.06,2.62,0,-1,2.2,.30,{bg:'#b3200f',fg:'#ffffff',em:.8});f.sign('G062',CL.u1-.18,CL.v0-.06,1.75,0,-1,.55,.28,{bg:'#c8451a',em:.6});f.sign('QUANTUM PHYSICS I',CL.u1-1.15,CL.v0-.06,2.62,0,-1,2.7,.30,{bg:'#0e2b52',fg:'#ffffff',em:.8});
    f.box(-10.8,.98,7.42,.95,1.95,.72,[.70,.04,.05,8]);f.glass(-10.8,1.12,7.80,.80,1.45,.01,[1,1,1,0]);for(let i=0;i<20;i++)f.box(-11.1+(i%5)*.15,.62+(i/5|0)*.32,7.74,.09,.18,.06,pick([[.8,.1,.08,8],[.95,.75,.05,8],[.1,.35,.75,8],[.1,.5,.2,8]]));f.solid(-11.35,7,-10.25,7.85);buy(f,-10.8,8.3,'Otomat',[['Su',CAN],['Çikolata',SAND],['Kola',CAN]],1.5);
    for(const u of[-6,3.4,17]){f.box(u,.44,7.42,2.2,.07,.45,OAK);for(const q of[-.9,.9])f.box(u+q,.21,7.42,.07,.42,.40,BLK);f.shade(u,7.42,2.7,.9);f.solid(u-1.1,7.1,u+1.1,7.6,{low:1,y0:R.y-1,y1:R.y+.8})}f.man(-6.5,7.45,Math.PI/2,{an:A.SIT});f.man(3.9,7.45,Math.PI/2,{an:A.SITCUP});f.man(8.2,8.5,.1,{an:A.WALK});f.man(-14.4,8.6,Math.PI,{an:A.WALK});f.man(14.9,8.9,1.9,{an:A.PHONE});f.man(14.2,8.3,.4,{an:A.CROSS});
    for(const[u,t,b]of[[-8.2,'IEEE ÖĞRENCİ KOLU','#0b4c8c'],[-2.2,'FİZİK KULÜBÜ','#6b1d5a'],[-4.4,'STAJ FUARI','#c8451a']]){f.box(u,1.62,CL.v0-.05,1.96,1.16,.05,LACI);f.box(u,1.62,CL.v0-.08,1.84,1.04,.02,[.25,.27,.31,3]);f.sign(t,u-.28,CL.v0-.10,1.80,0,-1,1.1,.52,{bg:b,em:.3});f.box(u+.62,1.72,CL.v0-.095,.42,.60,.01,[.86,.85,.80,0]);f.box(u+.62,1.86,CL.v0-.102,.34,.20,.006,[.20,.42,.62,0]);f.box(u-.5,1.29,CL.v0-.095,.5,.30,.01,[.88,.82,.62,0]);f.box(u+.12,1.29,CL.v0-.095,.36,.30,.01,[.80,.83,.86,0])}for(const[u,k]of[[20.2,3],[-19,5]])art(S,f,u,CL.v0-.07,1.75,0,-1,.9,1.2,k);
    // fizik laboratuvarı: camın arkasında
    f.box(13,.5,7,6.4,1.0,.12,[.80,.80,.78,0]);f.glass(13,1.68,7,6.4,1.35,.012,[1,1,1,0]);for(const u of[9.8,12,14,16.2])f.box(u,1.68,7,.06,1.36,.10,BLK);f.wall([9.8,7],[16.2,7]);f.sign('FİZİK LABORATUVARI · G035',13,7.08,2.62,0,1,3.6,.30,{bg:'#0e2b52',em:.8});for(const[u,v]of[[10,2.6],[14,2.6],[10,5],[14,5]]){tezgah(f,u,v,LIT);f.box(u-.8,1.05,v,.5,.34,.34,[.75,.76,.74,8]);f.box(u-.8,1.07,v+.18,.24,.18,.01,[.2,.95,.45,9]);f.box(u+.2,.96,v,.9,.05,.06,[.15,.15,.16,8]);for(let k=0;k<4;k++)f.box(u-.1+k*.25,1.04,v,.03,.18,.10,pick([STEEL,[.8,.1,.1,9],[.2,.4,.9,8]]));f.shade(u,v,3.2,1.5)}f.man(10.3,3.4,-Math.PI/2,{an:A.SERVE,...EMP,top:0xf0f0ee});f.man(13.6,5.75,-Math.PI/2,{an:A.SERVE,...EMP,top:0xf0f0ee});f.man(14.8,3.5,-2,{an:A.CROSS,...EMP,top:0xf0f0ee});for(const u of[10,14])f.box(u,H-.03,3.6,2.2,.04,.3,LIT);f.box((6.6+U1)/2,.008,3.75,U1-6.7,.016,6.3,[.86,.86,.83,0]);menfez(f,H,12,3.6);f.box(U1-.05,1.62,3.7,.03,1.30,2.9,KASA);f.box(U1-.075,1.62,3.7,.02,1.22,2.82,[.95,.95,.94,8]);
    // derslik
    const cv=(CL.v0+V1)/2,cu=(CL.u0+CL.u1)/2;f.box(cu,.008,cv,CL.u1-CL.u0-.1,.016,V1-CL.v0-.1,HALI);beyazTahta(f,-6.2,4.4);menfez(f,H,-7.6,cv);menfez(f,H,-.4,cv);
    {const w=6.4,h=w*725/1800,t=canvasTex(1800,725,chalk),q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.95,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.30})),p=f.at(CL.u0+.13,cv-.3),n=f.n(1,0);q.position.set(p[0],R.y+1.86,-p[1]);q.rotation.y=Math.atan2(n[0],-n[1]);q.updateMatrix();q.matrixAutoUpdate=false;S.g.add(q);const zt=1.86+h/2,zb=1.86-h/2;for(const z of[zt+.04,zb-.04])f.box(CL.u0+.10,z,cv-.3,.09,.08,w+.16,OAK);for(const s of[-1,1])f.box(CL.u0+.10,1.86,cv-.3+s*(w/2+.04),.09,h+.1,.08,OAK);f.box(CL.u0+.18,zb-.07,cv-.3,.16,.03,w,OAK);for(let i=0;i<6;i++)f.box(CL.u0+.2,zb-.045,cv-2.6+i*.8,.02,.02,.09,i%3===1?[.95,.85,.4,0]:WHT);f.box(CL.u0+.2,zb-.03,cv+1.9,.07,.05,.18,[.2,.2,.22,7])}
    f.box(-11.0,.76,16.7,.75,.05,1.7,OAK);f.box(-11.0,.38,16.0,.65,.72,.06,OAK);f.box(-11.0,.38,17.4,.65,.72,.06,OAK);f.box(-10.68,.45,16.7,.05,.6,1.4,OAK);f.box(-11.1,.90,16.5,.03,.24,.34,[.7,.71,.73,8]);f.box(-10.98,.79,16.5,.24,.02,.34,[.7,.71,.73,8]);f.box(-11.05,.83,17.15,.07,.10,.07,WHT);f.solid(-11.4,15.8,-10.6,17.6,{low:1,y0:R.y-1,y1:R.y+1});
    // hoca
    f.man(-11.0,13.3,.12,{an:A.IDLE,fem:false,top:0x2c4a6b,bot:0x23252a,flags:PF.SLEEVE,no:PF.SKIRT|PF.CAP|PF.HOOD|PF.PUFF|PF.PRINT|PF.BAG|PF.PACK|PF.CUP|PF.CHAIN|PF.GLASS|PF.STRIPE,fixed:1,deep:1});
    // sıralar: 5 sıra, 3 blok, 30 sandalye; 10 öğrenci
    const seats=[],TK=new Set([1,3,6,8,10,13,15,18,22,25]);let k=0;for(let i=0;i<5;i++)for(const v of[11.2,13.9,16.6]){const u=-8.4+i*1.85;f.box(u,.74,v,.55,.04,1.75,[.86,.84,.78,0]);f.box(u,.70,v,.45,.04,1.6,BLK);f.box(u-.25,.44,v,.03,.60,1.72,ONLUK);for(const s of[-1,1])f.box(u,.35,v+s*.78,.45,.70,.05,STEEL);f.shade(u+.2,v,1.6,2.3);f.solid(u-.27,v-.87,u+.27,v+.87,{low:1,y0:R.y-1,y1:R.y+.9});
      for(const s of[-.43,.43]){const a=Math.PI,q=[u+.60,v+s];chair(f,q[0],q[1],a,AMFI,BLK);if(TK.has(k)){f.man(q[0]+.02,q[1],a+jig(.10),{an:A.SIT,deep:1,no:PF.BAG|PF.PACK|PF.SKIRT|PF.CAP});f.box(u+.02,.775,q[1],.30,.02,.24,WHT,jig(.15));if(k%3===0){f.box(u-.12,.88,q[1],.02,.22,.32,[.65,.66,.68,8]);f.box(u-.105,.88,q[1],.01,.19,.29,[.5,.7,.95,9]);f.box(u+.03,.775,q[1],.22,.025,.32,[.65,.66,.68,8])}else f.box(u+.05,.79,q[1]+.17,.13,.012,.012,[.1,.2,.7,8])}else seats.push(q);k++}}
    for(const u of[-9.5,-5.8,-2.1,1.4])for(const v of[12.6,16.8])f.box(u,H-.03,v,1.5,.04,.32,LIT);f.box(-6,H-.22,cv,.34,.14,.42,WHT);f.sign('SESSİZ OLALIM, DERS VAR',CL.u1-.06,16.2,1.9,-1,0,2.2,.34,{bg:'#c8451a',em:.35});f.box(CL.u1-.08,2.5,13.4,.05,.34,.34,WHT);f.box(CL.u1-.11,2.55,13.4,.01,.12,.02,BLK);f.box(CL.u1-.11,2.5,13.45,.01,.02,.10,BLK);
    for(const q of seats){const p=f.at(q[0]+.35,q[1]);E.acts.add({x:p[0],y:p[1],h:R.y,r:.85,t:'otur ve dersi dinle',fn:({foot,lec})=>{const s=f.at(q[0]+.02,q[1]);foot.x=s[0];foot.z=-s[1];foot.yaw=-(f.a+Math.PI);foot.pitch=-.02;foot.play(A.SIT,3600,-(f.a+Math.PI));foot.y=R.y;foot.put();lec.start('kuantum')}})}
    // sınav salonu: tek kişilik sıralar, gözetmenler
    {const X0=CL.u1,cv=(CL.v0+V1)/2;f.box((X0+U1)/2,.008,cv,U1-X0-.1,.016,V1-CL.v0-.1,VINIL);beyazTahta(f,11.4,4.4);menfez(f,H,8.2,cv);menfez(f,H,16.8,cv);f.sign('',U1-.10,cv,1.95,-1,0,4.6,1.7,{bg:'#17322b',lines:[['FINAL',1.25,'#f3e08a'],['Telefonlar kapalı · Çantalar öne',.55,'#e9efe6'],['Süre: 60 dakika',.55,'#ffb1a0']],em:.35});for(const s of[-1,1]){f.box(U1-.08,1.95+s*.89,cv,.08,.08,4.76,OAK);f.box(U1-.08,1.95,cv+s*2.34,.08,1.7,.08,OAK)}
      f.box(U1-1.9,.76,cv+2.6,.75,.05,1.7,OAK);f.box(U1-1.9,.38,cv+2.6,.6,.74,1.5,[.62,.45,.26,6]);for(let i=0;i<5;i++)f.box(U1-1.95,.80+i*.012,cv+2.3,.30,.012,.22,WHT,i*.05);f.solid(U1-2.3,cv+1.7,U1-1.5,cv+3.5,{low:1,y0:R.y-1,y1:R.y+1});
      const GZ={...EMP,fixed:1,deep:1};f.man(U1-2.4,cv-.6,Math.PI,{an:A.CROSS,...GZ,fem:1,top:0x2b3350,bot:0x1b1c20});f.man(7.3,V1-.9,-.7,{an:A.CROSS,...GZ,fem:0,top:0x5a4a3c,bot:0x23252a});
      const free=[],EM=new Set([2,6,12,17]);let n=0;for(let i=0;i<5;i++)for(const v of[11.0,13.0,15.0,17.0]){const u=9.6+i*1.95,q=[u-.60,v];f.box(u,.74,v,.52,.04,.78,[.86,.84,.78,0]);for(const s of[-1,1])f.box(u,.36,v+s*.34,.42,.72,.04,STEEL);chair(f,q[0],q[1],0,SANDALYE,STEEL);f.shade(u-.2,v,1.4,1.1);f.solid(u-.26,v-.39,u+.26,v+.39,{low:1,y0:R.y-1,y1:R.y+.9});f.box(u-.02,.770,v,.30,.008,.22,WHT,jig(.12));f.box(u+.05,.782,v+.19,.13,.012,.012,[.1,.2,.7,8]);if(EM.has(n))free.push(q);else f.man(q[0]-.02,q[1],jig(.08),{an:A.SIT,deep:1,no:PF.BAG|PF.PACK|PF.SKIRT|PF.CAP});n++}
      for(const u of[6,10.5,15,19.5])for(const v of[12.6,16.8])f.box(u,H-.03,v,1.5,.04,.32,LIT);
      for(const q of free){const p=f.at(q[0]-.35,q[1]);E.acts.add({x:p[0],y:p[1],h:R.y,r:.95,t:'otur ve sınava gir',fn:({foot,exam})=>{const s=f.at(q[0]-.02,q[1]);foot.x=s[0];foot.z=-s[1];foot.yaw=-f.a;foot.pitch=.16;foot.play(A.SIT,3600,-f.a);foot.y=R.y;foot.put();exam()}})}}
    const ca=Math.cos(f.a),sa=Math.sin(f.a);(E.lec??={}).kuantum={room:R,in:(x,y)=>{const u=(x-f.x)*ca+(y-f.y)*sa,v=-(x-f.x)*sa+(y-f.y)*ca;return u>CL.u0&&u<CL.u1&&v>CL.v0}}}})}
