// Gösteri Merkezi
import * as THREE from 'three';
import {lerp,clamp} from '../../core.js';
import {prism} from '../landmarks.js';
import {clean} from '../buildings.js';
import {inset,nearEdge,im,RB,mk,M4,Qt,V3,S3,EU} from './ortak.js';
import {A,FL as PF} from '../people.js';

export function plan(m,G,{B,door,fin}){
  // ön cam, revaktaki dokuz taş ayağın arkasındadır (blender/sabanci-gosteri-merkezi.blend): taban önden 80 cm içeri alınır, iki kapı orta iki gözde
  const T=clean(B(null,'show').o),o=nearEdge(T,-302.5,157.5),Q=T.map(p=>Math.abs((p[0]-o.a[0])*o.n[0]+(p[1]-o.a[1])*o.n[1])<.1?[p[0]-o.n[0]*.8,p[1]-o.n[1]*.8]:p),f=nearEdge(Q,-302.5,157.5),S={name:'Gösteri Merkezi',H:9.2,goz:f.l/8};for(const k of[3.5,4.5])door(S,f,S.goz*k,5.5,5.42,{main:k<4,ramp:4});S.P=inset(Q,.32);S.e=f;const fr=f;S.fy=(x,y)=>{const u=(x-fr.a[0])*fr.u[0]+(y-fr.a[1])*fr.u[1]-fr.l/2,v=-(x-fr.a[0])*fr.u[1]+(y-fr.a[1])*fr.u[0];return Math.abs(u)<19.6&&v>15.2?v<46?S.y-3.1*clamp((v-17)/27,0,1):v<58.6?S.y-2.05:S.y:S.y};fin('sgm',S)
}

export function insa(E,rooms,K){
  const{deck,decks,pick,jig,r,EMP,STEEL,BLK,WHT}=K,{col}=E;
  const R=rooms.sgm,S=new RB(E,R),e=R.e,f=S.fr(...e.at(e.l/2,0),e.ang),W=S.w,hw=e.l/2-.35,MB=[.84,.80,.72,2],PN=[.66,.36,.15,6],RED=[.50,.02,.03,7];R.D=62;R.dolu=1;R.rot=e.ang;const far=Math.max(...R.P.map(p=>(p[0]-e.a[0])*-e.u[1]+(p[1]-e.a[1])*e.u[0]))-.1;
    S.shell({wall:WHT,H:9.2,temel:2,win:(i,q)=>q.u[0]*e.u[0]+q.u[1]*e.u[1]>.99?[0,1,2,5,6,7].map(k=>[R.goz*k+.43,R.goz*(k+1)-1.07,.15,5.42]):[],mull:1.7});
    // kapıların üst camı; içerisi çizilmediği uzaklıkta camların yerinde karanlık durur
    for(const d of R.doors){const u=d.t-e.l/2;f.out(u,3.15,.32,d.w,.14,.16,[.85,.85,.84,8]);f.glass(u,4.3,.32,d.w,2.2,.012,[1,1,1,0]);for(const s of[-1,1])f.out(u+s*.95,4.3,.32,.06,2.2,.1,[.85,.85,.84,8])}
    for(let k=0;k<8;k++)f.quad(S.dk,[R.goz*k-e.l/2+.7,.36],[R.goz*(k+1)-e.l/2-.7,.36],0,5.5,[1,1,1,0]);
    S.slab(R.P,0,MB,true,[[f.at(-19.6,15.2),f.at(19.6,15.2),f.at(19.6,58.6),f.at(-19.6,58.6)]]);for(const v of[3.2,11])f.box(0,.01,v,hw*2-8,.02,.7,[.10,.09,.09,2]);for(const u of[-14,0,14])f.box(u,.012,7,.7,.02,7.2,[.10,.09,.09,2]);
    S.slab([f.at(-hw,.3),f.at(hw,.3),f.at(hw,15),f.at(-hw,15)],9.15,[.95,.95,.94,0],false);
    // fuaye arka duvarı: ahşap kaplama, salon kapıları
    const door2=[[-11.5,-9.1],[9.1,11.5]];{let c=-hw;for(const[a,b]of[...door2,[hw,hw]]){f.quad(W,[a,14.9],[c,14.9],0,9.2,PN);f.wall([c,14.9],[a,14.9]);f.wall([c,15.3],[a,15.3]);if(b>a){f.quad(W,[b,14.9],[a,14.9],2.7,9.2,PN);f.box((a+b)/2,2.75,15.1,b-a,.12,.5,[.35,.18,.08,6]);for(const u of[a,b])f.box(u,1.35,15.1,.12,2.7,.5,[.35,.18,.08,6])}c=b}}
    f.sign('SABANCI GÖSTERİ MERKEZİ',0,14.86,3.35,0,-1,9,.62,{fg:'#f3e7cf'});for(const u of[-16,16])f.sign('SAHNEDE',u,14.86,1.9,0,-1,1.5,2.1,{bg:'#101114',lines:[['BU GECE',1,'#ffd23a'],['HIPHOP',1.3,'#ff4fa0'],['GECESİ',1.3,'#ffffff']],em:.8});
    // beyaz kolonlar (siyah kaideli), kavisli beyaz galeri ve merdiven
    for(let i=0;i<9;i++){const u=-24+i*6;for(const v of[2.4,9.6]){if(v<3&&i===4)continue;const q=f.at(u,v);prism(W,q[0],q[1],R.y,R.y+.5,.46,.46,18,0,[.03,.03,.035,2]);prism(W,q[0],q[1],R.y+.5,R.y+9.2,.38,.38,18,0,[.95,.95,.94,0]);col.circle(q[0],-q[1],.44);f.shade(u,v,1.7,1.7)}}
    const zb=4.3,gx=u=>9.3+1.5*Math.sin(u*.21);{const n=52;for(let i=0;i<n;i++){const u0=lerp(-hw,hw,i/n),u1=lerp(-hw,hw,(i+1)/n),v0=gx(u0),v1=gx(u1),q=(u,v,z)=>{const p=f.at(u,v);return[p[0],R.y+z,-p[1]]};W.quad(q(u0,v0,zb),q(u1,v1,zb),q(u1,14.9,zb),q(u0,14.9,zb),[0,1,0],[[u0,v0],[u1,v1],[u1,15],[u0,15]],MB);W.quad(q(u1,v1,zb-.4),q(u0,v0,zb-.4),q(u0,14.9,zb-.4),q(u1,14.9,zb-.4),[0,-1,0],[[u1,v1],[u0,v0],[u0,15],[u1,15]],[.94,.94,.93,0]);const nn=f.n(0,-1);W.quad(q(u0,v0,zb-.9),q(u1,v1,zb-.9),q(u1,v1,zb+.25),q(u0,v0,zb+.25),[nn[0],0,-nn[1]],[[u0,0],[u1,0],[u1,1.1],[u0,1.1]],[.97,.97,.96,0]);W.quad(q(u1,v1,zb-.9),q(u0,v0,zb-.9),q(u0,v0+.5,zb-.4),q(u1,v1+.5,zb-.4),[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],[.9,.9,.89,0]);const l=Math.hypot(u1-u0,v1-v0),ra=Math.atan2(v1-v0,u1-u0);if(u1<-22.6||u0>-18.6)for(const z of[.6,.85,1.1])f.box((u0+u1)/2,zb+z,(v0+v1)/2+.08,l+.02,.045,.045,STEEL,ra);if(u1<-22.6||u0>-18.6){f.box(u0,zb+.7,v0+.08,.045,.85,.045,STEEL);f.wall([u0,v0+.05],[u1,v1+.05],{y0:R.y+zb-.2,y1:R.y+zb+2.4,low:1})}}
      deck(f,-hw,7,hw,14.9,zb);const D=decks[decks.length-1],I=D.in;D.in=(x,y)=>{if(!I(x,y))return false;const c=Math.cos(f.a),s=Math.sin(f.a),u=(x-f.x)*c+(y-f.y)*s,v=-(x-f.x)*s+(y-f.y)*c;return v>gx(u)};
      // merdiven: camın yanından galeriye
      const s0=-7.5,s1=-20.6,vs=gx(-20.6)-1.15;for(let i=0;i<24;i++){const u=lerp(s0,s1,(i+.5)/24),z=zb*(i+1)/24;f.box(u,z-.06,vs,.6,.08,2.2,[.12,.11,.11,2]);f.box(u,z-.25,vs,.57,.32,2.0,[.96,.96,.95,0]);for(const s of[-1,1]){f.box(u,z+.5,vs+s*1.08,.04,1,.04,STEEL);f.box(u,z+1,vs+s*1.08,.60,.05,.05,STEEL,0)}}f.box(-20.9,zb-.05,vs+.9,2.4,.1,2.2,[.96,.96,.95,0]);deck(f,s1,vs-1.1,s0,vs+1.1,u=>zb*clamp((s0-u)/(s0-s1),0,1));deck(f,-22.2,vs-1.1,s1,vs+2.6,zb);for(const s of[-1,1])f.wall([s0,vs+s*1.12],[s1,vs+s*1.12],{y0:R.y-.2,y1:R.y+zb+1.5,low:1})}
    // tavandan sarkan kuş sürüsü
    for(let i=0;i<150;i++){const t=i/150,u=-22+44*t+jig(.6),v=5.6+1.9*Math.sin(t*9)+jig(.5),z=7.1+.9*Math.sin(t*13)+jig(.3);f.box(u,z,v,.34,.012,.13,[.07,.07,.08,7],jig(1.5));f.box(u+.1,z+.05,v,.2,.012,.10,[.07,.07,.08,7],jig(1.5))}
    for(let i=0;i<12;i++)for(const v of[4.6,12.6])f.box(-24+i*4.4,v>10?zb-.42:9.12,v,.4,.03,.4,[1,.94,.84,9]);
    f.box(19,.55,12.6,5,1.1,.8,PN);f.box(19,1.12,12.6,5.2,.05,.95,[.05,.05,.05,2]);f.solid(16.5,12.2,21.5,13);f.sign('GİŞE',19,12.17,.65,0,-1,1.4,.4,{fg:'#f3e7cf'});f.man(19,13.6,-Math.PI/2,{an:A.SERVE,...EMP});
    for(const[u,v]of[[-6,6],[4.5,7.2],[14,5.4],[-15,6.5]])for(let i=0;i<3;i++){const a=i*2.1+u;f.man(u+Math.cos(a)*.8,v+Math.sin(a)*.8,a+Math.PI,{an:pick([A.IDLE,A.CROSS,A.DRINK])})}
    // salon: eğimli zemin, kırmızı koltuklar, sahne, balkon
    const TH=9.95,TS=8.9/* salon ve sahne tavanı: dıştaki dalgalı çatının alt kenarını aşmaz */,fl=v=>-3.1*clamp((v-17)/27,0,1);{const q=(u,v,z)=>{const p=f.at(u,v);return[p[0],R.y+z,-p[1]]};for(const[a,b]of[[15.2,17],[17,44],[44,46]])W.quad(q(-19.6,a,fl(a)),q(19.6,a,fl(a)),q(19.6,b,fl(b)),q(-19.6,b,fl(b)),[0,1,0],[[-19.6,a],[19.6,a],[19.6,b],[-19.6,b]],[.13,.13,.15,3]);
      W.quad(q(-19.6,46,-2.05),q(19.6,46,-2.05),q(19.6,58.6,-2.05),q(-19.6,58.6,-2.05),[0,1,0],[[-19.6,46],[19.6,46],[19.6,58],[-19.6,58]],[.66,.44,.22,1]);f.quad(W,[-19.6,46],[19.6,46],-3.1,-2.05,[.42,.23,.10,6]);
      for(const s of[-1,1]){const u=s*19.6;for(let k=0;k<16;k++){const a=15.3+k*2.8,b=Math.min(a+2.8,58.6),c=k%3===2?[.80,.76,.68,11]:PN;f.quad(W,s>0?[u,b]:[u,a],s>0?[u,a]:[u,b],-3.2,a>47?TS:TH,c);if(k<10&&k%3!==2)f.box(u-s*.12,2.1+fl(a),a+1.4,.10,.3,.16,[1,.85,.6,9])}f.wall([u,15.3],[u,58.6])}
      f.quad(W,[-19.6,58.6],[19.6,58.6],-3,TS,[.05,.05,.055,0]);f.wall([-19.6,58.6],[19.6,58.6]);
      f.quad(W,[19.6,15.22],[-19.6,15.22],9.1,TH,PN);
      // sahne ağzı ve kadife perde
      for(const s of[-1,1]){f.box(s*16,2.5,47.2,7.2,10.8,.5,PN);f.box(s*12.4,2.2,47.4,.4,8.6,.7,[.45,.24,.10,6])}f.box(0,7.55,47.2,39,4.7,.5,PN);for(let i=0;i<46;i++){const u=-12.2+i*.543,o=i%2;if(Math.abs(u)<9.4)continue;f.box(u,1.6,50+(o?.10:0),.55,7.4,.3,o?[.42,.012,.02,7]:[.26,.008,.012,7])}
      // salondan sahneye iki yanda merdiven; ağzın iki yanındaki panolar geçirmez
      for(const s of[-1,1]){const m=s*11,rh=.21,rd=.32,top=-2.05;f.wall([s*12.3,47.2],[s*19.6,47.2]);for(let k=1;k<5;k++){const v=46-(k-.5)*rd,h=top-k*rh;f.box(m,(h-3.1)/2-.02,v,1.7,h+3.1-.04,rd,[.42,.23,.10,6]);f.box(m,h-.02,v,1.7,.04,rd+.02,[.66,.44,.22,1]);f.box(m,h+.004,v-rd/2+.02,1.6,.012,.03,[1,.85,.55,9]);for(const q of[-.85,.85])f.wall([m+q,v-rd/2],[m+q,v+rd/2],{low:1,y0:R.y-3.2,y1:R.y+h-.47})}deck(f,m-.85,46-5*rd,m+.85,46,(u,v)=>top-rh/2-(46-v)/rd*rh)}
      // arka perde: ışıklı yazı ve şeritler
      f.box(0,1.7,57.9,24,7.6,.2,[.03,.015,.05,0]);for(let i=0;i<31;i++){const h=.5+3.9*Math.abs(Math.sin(i*1.7)*Math.cos(i*.43)),c=[[1,.18,.55,9],[.55,.2,1,9],[.1,.65,1,9]][i%3];f.box(-9+i*.6,-.1+h/2,57.72,.36,h,.04,c)}for(let i=0;i<17;i++){const c=[[1,.15,.5,9],[.35,.2,1,9],[.1,.6,1,9]][i%3];f.box(-11.6+i*1.45,-1.2,57.6,.10,1.5,.08,c)}for(let i=0;i<24;i++)f.box(-12+i*1.04,-2.12,45.96,.8,.07,.05,[[1,.5,.8,9],[.6,.5,1,9]][i%2]);f.wall([-12.4,57.4],[12.4,57.4]);
      // tavan yelkenleri ve ışık köprüsü
      for(const[a,b,z]of[[15.2,47.4,TH],[47.4,58.6,TS]])S.slab([f.at(-19.6,a),f.at(19.6,a),f.at(19.6,b),f.at(-19.6,b)],z,[.16,.15,.15,0],false);for(let k=0;k<5;k++)for(let i=0;i<7;i++){const u=-16.8+i*5.6,v=22+k*5;f.box(u,9.4-.22*Math.abs(i-3)-.1*k,v,5.2,.12,3.4,[.93,.86,.82,0])}for(let k=0;k<4;k++){f.box(0,9.0,24.5+k*5,34,.08,.08,BLK);for(let i=0;i<12;i++){f.box(-16+i*2.9,8.8,24.5+k*5,.2,.3,.24,BLK);f.box(-16+i*2.9,8.64,24.5+k*5,.15,.02,.15,[1,.88,.66,9])}}
      // balkon
      const bz=4.6;f.box(0,bz-.35,20.2,39.2,.7,9.6,[.45,.05,.05,0]);f.quad(W,[-19.6,24.96],[19.6,24.96].map((v,i)=>i?v:v),0,0,PN);f.box(0,bz+.35,25,39.2,1.5,.25,PN);for(let k=0;k<4;k++)f.box(0,bz+.25+k*.5,22.6-k*2,39.2,.5+k*.0,2,[.13,.13,.15,3]);for(let i=0;i<9;i++)f.box(-16+i*4,bz-.72,20,.4,.03,.4,[1,.9,.75,9]);
      // koltuklar
      const sg=mk(b=>{b(0,.42,0,.50,.10,.46,RED);b(-.24,.74,0,.10,.72,.50,RED);for(const z of[-.27,.27])b(-.02,.42,z,.46,.30,.045,[.20,.10,.05,6])}),pos=[];const row=(v,z,a,b)=>{for(let u=a;u<=b;u+=.56)pos.push([u,v,z])};for(let v=19.2;v<43.4;v+=1.05){const z=fl(v);row(v,z,-17.8,-11.2);row(v,z,-9.6,9.6);row(v,z,11.4,17.9)}for(let k=0;k<4;k++){const z=bz+.5+k*.5,v=22.7-k*2;row(v,z,-17.8,-8);row(v,z,-6.4,6.4);row(v,z,8,17.9)}
      const me=new THREE.InstancedMesh(sg,im(),pos.length),ra=e.ang+Math.PI/2;pos.forEach(([u,v,z],i)=>{const p=f.at(u,v);Qt.setFromEuler(EU.set(0,ra,0));me.setMatrixAt(i,M4.compose(V3.set(p[0],R.y+z,-p[1]),Qt,S3))});me.receiveShadow=true;me.userData.dyn=1;me.computeBoundingSphere();S.g.add(me);
      for(let v=19.2;v<43.4;v+=2.1)for(const[a,b]of[[-18.1,-10.9],[-9.9,9.9],[11.1,18.2]])f.wall([a,v],[b,v],{low:1,y0:R.y-6,y1:R.y+2.4});
      for(const q of pos){if(r()>.90)continue;const k=r(),st=k<.10&&q[2]<.2;f.man(q[0]+.02,q[1]+(st?.14:.05),Math.PI/2+jig(.12),{an:st?(k<.05?A.HANDS:A.SWAY):k>.93?A.SITCUP:A.SIT,up:q[2],lit:1,deep:1,seyrek:1,no:PF.BAG|PF.PACK|PF.SKIRT})}
      for(let i=0;i<34;i++){const a=i<17?-1:1,u=a*(1.6+r()*7.6),v=44.2+r()*1.2;f.man(u,v,Math.PI/2+jig(.2),{an:pick([A.HANDS,A.BOUNCE,A.HANDS,A.SWAY]),up:-3.1,lit:1,deep:1,seyrek:1,no:PF.BAG|PF.PACK})}
      // kadın hiphop ekibi: aynı sayıda, sahne ışığında
      const OUT={fem:1,up:-2.05,lit:1,no:PF.BAG|PF.PACK|PF.PUFF|PF.SKIRT|PF.GLASS|PF.CUP},HT=[0xf2f0ea,0xc9242e,0x111114,0xf2b705,0x5a2fb0],HB=[0x15161a,0x3a3f33,0x6c86a6,0x15161a,0x8f8468];[[-6,47.9],[-3,47.4],[0,47.1],[3,47.4],[6,47.9],[-7.4,50],[-4.5,49.6],[-1.5,49.3],[1.5,49.3],[4.5,49.6],[7.4,50],[-3,51.6],[0,51.4],[3,51.6]].forEach(([u,v],i)=>f.man(u,v,-Math.PI/2,{...OUT,an:i%5===3?A.BOUNCE:A.HIPHOP,top:HT[i%5],bot:HB[(i*2+1)%5],flags:i%3===0?PF.CAP|PF.PRINT:i%3===1?PF.HOOD|PF.SLEEVE:PF.CHAIN|PF.PRINT}));
      // sahne ışıkları
      const L=[],yb=f.a-Math.PI/2;for(let i=0;i<9;i++){const p=f.at(-14+i*3.5,44.5);L.push({p:[p[0],R.y+8.5,-p[1]],ph:i*1.3,ty:0,yaw:yb,off:0,w0:.10,w1:1.3,L:26})}for(let i=0;i<8;i++){const p=f.at(-9.8+i*2.8,56.8);L.push({p:[p[0],R.y-1.4,-p[1]],ph:i*.9,ty:0,yaw:yb,off:0,w0:.08,w1:1.2,L:24})}const bm=E.mkBeams?.(L);if(bm)S.g.add(bm)}
    S.done();E.sounds.push({x:f.at(0,48)[0],y:f.at(0,48)[1],k:'hiphop',v:1.05,R:18,n:90,room:R})
}
