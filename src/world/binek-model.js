// Sürülen bisiklet ve kaykayın örgüsü. Boru ve levhalardan kurulur, dosya indirmez. +x ileri, y yerden yükseklik.
import * as THREE from 'three';
import {Loft,loftMat} from './loft.js';
import {BIS} from '../karakter/binek-durus.js';
const KA=[.035,.035,.04,.75],CE=[.62,.63,.65,.28],LA=[.03,.03,.032,.92],AG=[.40,.22,.10,.6];
const halka=(L,r,t,col,n=22)=>{const R=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;R.push([Math.cos(a)*r,Math.sin(a)*r,0,t,t])}return L.tube(R,col,{seg:6})};
const boru=(L,a,b,r,c)=>L.tube([[...a,r,r],[...b,r,r]],c,{seg:8});
const G={};const geo=(k,f)=>G[k]??=(()=>{const L=new Loft();f(L);return L.build()})(),yeni=(k,f)=>{const m=new THREE.Mesh(geo(k,f),loftMat());m.castShadow=true;m.receiveShadow=true;m.userData.dyn=1;return m};
function teker(L){halka(L,BIS.r-.018,.018,LA);halka(L,BIS.r-.042,.009,CE);L.tube([[0,0,-.045,.022,.022],[0,0,.045,.022,.022]],CE,{seg:8});for(let i=0;i<12;i++){const a=i/12*Math.PI*2,s=i%2?.03:-.03;boru(L,[0,0,s],[Math.cos(a)*(BIS.r-.045),Math.sin(a)*(BIS.r-.045),0],.0022,CE)}}
/** dönen: {g, kur(p)}: p {don: teker açısı, pedal: açı, dir: gidon} */
export function bisiklet(renk){const[r,g,b]=new THREE.Color(renk).toArray(),C=[r,g,b,.32],B=BIS,k=new THREE.Group(),or=[B.gx,B.gy,0],se=[B.sele[0]+.02,B.sele[1]-.12,0],bo=[.34,.80,0],bu=[.375,.68,0];
  k.add(yeni('bk'+renk,L=>{boru(L,or,se,.016,C);boru(L,or,bu,.020,C);boru(L,[se[0]+.012,se[1]-.05,0],bo,.017,C);boru(L,bu,bo,.021,C);for(const s of[-1,1]){boru(L,[or[0],or[1],s*.03],[B.arka,B.r,s*.055],.010,C);boru(L,[se[0]+.01,se[1]-.05,s*.02],[B.arka,B.r,s*.055],.008,C)}
    boru(L,se,[B.sele[0],B.sele[1],0],.013,CE);L.tube([[B.sele[0]-.14,B.sele[1]+.02,0,.075,.020],[B.sele[0]-.06,B.sele[1]+.02,0,.080,.026],[B.sele[0]+.05,B.sele[1]+.018,0,.035,.022],[B.sele[0]+.13,B.sele[1]+.012,0,.018,.014]],KA,{seg:12});
    halka2(L,[or[0],or[1],.052],.075,.006,KA);for(const y of[1,-1])boru(L,[or[0],or[1]+.072*y,.052],[B.arka,B.r+.034*y,.052],.0035,KA)}));
  // ön taraf: maşa, gidon ve ön teker birlikte döner
  const o=new THREE.Group(),T=yeni('bt',teker),A=yeni('bt',teker),P=yeni('bp',L=>{for(const s of[0,1]){const y=s?-1:1,z=s?.085:-.085,q=[y*B.kol,0,z];boru(L,[0,0,z],q,.009,CE);L.box(q[0],q[1],z*1.65,.085,.018,.085,KA)}boru(L,[0,0,-.085],[0,0,.085],.013,CE)}),ped=P;
  o.position.set(B.on-.045,B.r,0);const eg=yeni('bo'+renk,L=>{const u=[bu[0]-o.position.x,bu[1]-B.r-.02,0],v=[bo[0]-o.position.x-.01,bo[1]-B.r+.05,0];for(const s of[-1,1])boru(L,[.045,0,s*.055],[u[0],u[1],s*.04],.011,C);boru(L,[u[0],u[1],-.045],[u[0],u[1],.045],.014,C);boru(L,u,v,.013,CE);
    const h=[B.gid[0]-o.position.x,B.gid[1]-B.r,0],m=[h[0]+.03,h[1]-.02,0];boru(L,v,m,.012,CE);L.tube([[h[0]-.02,h[1],-.29,.011,.011],[h[0],h[1],-.17,.011,.011],[m[0],m[1],-.05,.012,.012],[m[0],m[1],.05,.012,.012],[h[0],h[1],.17,.011,.011],[h[0]-.02,h[1],.29,.011,.011]],CE,{seg:8});for(const s of[-1,1])L.tube([[h[0]-.02,h[1],s*.30,.017,.017],[h[0]-.005,h[1],s*.19,.017,.017]],KA,{seg:8});L.box(m[0]+.05,m[1]-.03,0,.03,.045,.05,[.9,.9,.85,.3])});
  T.position.set(.045,0,0);o.add(eg,T);A.position.set(B.arka,B.r,0);ped.position.set(or[0],or[1],0);k.add(o,A,ped);return{g:k,kur({don=0,pedal=0,dir=0}){T.rotation.z=A.rotation.z=-don;ped.rotation.z=-pedal;o.rotation.y=-dir}}}
function halka2(L,[x,y,z],r,t,c,n=16){const R=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;R.push([x+Math.cos(a)*r,y+Math.sin(a)*r,z,t,t])}L.tube(R,c,{seg:5})}
export function kaykay(renk){const[r,g,b]=new THREE.Color(renk).toArray(),k=new THREE.Group();
  k.add(yeni('kk'+renk,L=>{const Y=.092,S=[[-.40,.045,.055],[-.37,.030,.085],[-.31,.010,.100],[-.25,0,.102],[.25,0,.102],[.31,.010,.100],[.37,.030,.085],[.40,.045,.055]];L.tube(S.map(([x,y,w])=>[x,Y+y,0,w,.007]),(x,y,z)=>[r,g,b,.45],{seg:14,pw:.5});L.tube(S.map(([x,y,w])=>[x,Y+y+.0065,0,w*.97,.0025]),KA,{seg:14,pw:.5});L.tube(S.map(([x,y,w])=>[x,Y+y-.004,0,w*.985,.004]),AG,{seg:14,pw:.5});
    for(const x of[-.22,.22]){L.box(x,.074,0,.075,.018,.055,CE);boru(L,[x,.052,-.085],[x,.052,.085],.009,CE)}}));
  const T=[];for(const x of[-.22,.22])for(const z of[-.085,.085]){const t=yeni('kt',L=>{L.tube([[0,0,-.018,.024,.024],[0,0,-.012,.029,.029],[0,0,.012,.029,.029],[0,0,.018,.024,.024]],[.86,.82,.70,.5],{seg:12});L.box(.017,0,.019,.008,.008,.003,KA)});t.position.set(x,.029,z);k.add(t);T.push(t)}
  return{g:k,kur({don=0}){for(const t of T)t.rotation.z=-don*11}}}
/** park hâlinde yana yaslanma açısı */
export const YASLAN={bisiklet:.13,kaykay:0};
