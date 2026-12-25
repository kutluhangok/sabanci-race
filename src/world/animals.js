// Kampüs kedileri ve göl kıyısındaki kazlar. Hepsi burada modellenir; yaklaşınca tepki verirler.
import * as THREE from 'three';
import {rng,lerp,clamp,inPoly,U} from '../core.js';
import {Loft,loftMat} from './loft.js';
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),S=new THREE.Vector3(),E=new THREE.Euler(0,0,0,'YXZ'),O={};
/** örneklenmiş çizim havuzu: her karede yalnız görünenler yazılır */
class Pool{constructor(scene,geo,n){const m=this.m=new THREE.InstancedMesh(geo,loftMat(),n);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.userData.dyn=1;m.count=0;this.n=0;this.cap=n;scene.add(m)}
  add(x,y,z,a,s,rx=0,rz=0){if(this.n>=this.cap)return;this.m.setMatrixAt(this.n++,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,a,rz)),S.setScalar(s)))}
  end(){this.m.count=this.n;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=true;this.n=0}}

// ------------------------------------------------------------------ kedi
const W=[.86,.83,.78],nz=(x,y,z)=>Math.sin(x*31+z*17)+Math.sin(y*37-x*13+2)+Math.sin(z*43+y*19);
const FUR={tekir:(x,y,z)=>{const s=Math.sin(x*74+Math.abs(z)*18+y*22);return s>.45?[.13,.095,.065]:y<.05?[.50,.43,.35]:[.36,.29,.21]},
  sarman:(x,y,z)=>y<.045||x>.075&&Math.abs(z)<.03&&y<.24?W:Math.sin(x*66+y*26)>.3?[.50,.19,.045]:[.68,.33,.10],
  siyah:()=>[.018,.017,.018],pamuk:()=>[.88,.86,.82],
  alaca:(x,y,z)=>{const n=nz(x*.7,y*.7,z*.7+1);return y<.07?W:n>.55?[.62,.27,.07]:n<-.45?[.03,.028,.028]:W},
  smokin:(x,y,z)=>y<.05||x>.07&&Math.abs(z)<.035&&y<.27?W:[.022,.021,.024],duman:(x,y)=>y<.04?[.42,.43,.45]:[.20,.21,.235]};
function cat(fur,pose,eye=[.55,.62,.10]){const L=new Loft(),c=FUR[fur],PK=[.62,.33,.31],head=(x,y,tilt=0)=>{const sw=()=>[4,.012];
    L.ball(x,y,0,.056,.050,.054,(a,b,d)=>c(a-.02,b,d),{seg:14,n:9,sway:sw});L.ball(x+.043,y-.016,0,.024,.020,.027,c===FUR.siyah||c===FUR.duman?c:(a,b,d)=>c===FUR.tekir?[.55,.49,.42]:W,{seg:9,n:5,sway:sw});L.ball(x+.066,y-.009,0,.006,.005,.008,PK,{seg:6,n:4,sway:sw});
    for(const s of[1,-1]){L.tube([[x-.004,y+.028,s*.029,.021,.013],[x-.004,y+.048,s*.035,.014,.009],[x-.002,y+.066,s*.039,.002,.002]],(a,b,d)=>c(a,b,d),{seg:7,sway:sw});L.tube([[x+.007,y+.034,s*.030,.012,.004],[x+.004,y+.057,s*.037,.002,.002]],PK,{seg:5,sway:sw});L.ball(x+.043,y+.011,s*.022,.010,.010,.010,eye,{seg:7,n:5,sway:sw});L.ball(x+.0505,y+.011,s*.0235,.004,.009,.0045,[.005,.005,.005,.2],{seg:5,n:4,sway:sw});
      for(let k=0;k<3;k++)L.tube([[x+.052,y-.016,s*.020,.0007,.0007],[x+.050,y-.012+k*.008-.008,s*.085,.0004,.0004]],[.8,.8,.8],{seg:3,sway:sw})}};
  if(pose==='sit'){L.tube([[-.135,.045,0,.045,.040],[-.10,.075,0,.082,.070],[-.04,.125,0,.080,.085],[.02,.190,0,.062,.075],[.055,.250,0,.046,.050],[.075,.300,0,.040,.036]],c,{seg:14});
    for(const s of[1,-1]){L.ball(-.055,.062,s*.055,.075,.058,.038,c,{seg:10});L.ball(.035,.014,s*.068,.040,.014,.018,c,{seg:8,n:5});L.tube([[.050,.215,s*.030,.026,.026],[.070,.120,s*.028,.018,.018],[.072,.030,s*.027,.015,.015]],c,{seg:8});L.ball(.084,.012,s*.027,.028,.013,.017,c,{seg:8,n:5})}
    L.tube([[-.13,.035,0,.020,.018],[-.17,.025,.05,.017,.016],[-.13,.020,.115,.016,.015],[-.04,.018,.135,.015,.014],[.03,.018,.115,.010,.010]],c,{seg:8,sway:(x,y,z)=>[1,clamp((x+.05)*.12,0,.012)]});head(.095,.345)}
  else if(pose==='loaf'){L.tube([[-.20,.060,0,.030,.030],[-.16,.075,0,.075,.066],[-.06,.088,0,.090,.082],[.05,.086,0,.082,.080],[.12,.090,0,.060,.062],[.155,.115,0,.040,.040]],c,{seg:14});for(const s of[1,-1]){L.ball(-.09,.050,s*.060,.075,.050,.034,c,{seg:10});L.ball(.135,.016,s*.030,.040,.016,.020,c,{seg:8,n:5})}
    L.tube([[-.19,.045,0,.020,.020],[-.21,.024,.06,.017,.017],[-.15,.018,.115,.016,.015],[-.05,.016,.128,.014,.013],[.02,.016,.115,.008,.008]],c,{seg:8,sway:(x)=>[1,clamp((x+.08)*.14,0,.014)]});head(.185,.158)}
  else{L.tube([[-.185,.205,0,.034,.036],[-.14,.205,0,.056,.060],[-.05,.205,0,.056,.062],[.05,.212,0,.054,.064],[.11,.225,0,.044,.050],[.155,.250,0,.034,.036]],c,{seg:14});
    for(const[x,z,k]of[[.085,.030,2],[.085,-.030,3],[-.135,.034,3],[-.135,-.034,2]]){const sw=(a,y)=>[k,clamp((.20-y)*.32,0,.07)],b=x<0?-.012:0;L.tube([[x,.215,z,.026,.036],[x+b,.120,z,.017,.021],[x-b*.5,.030,z,.013,.014]],c,{seg:8,sway:sw});L.ball(x+.014,.012,z,.026,.013,.016,c,{seg:7,n:5,sway:sw})}
    L.tube([[-.185,.222,0,.018,.018],[-.245,.275,0,.016,.016],[-.262,.350,0,.015,.015],[-.240,.415,0,.013,.013],[-.215,.445,0,.006,.006]],c,{seg:8,sway:(x,y)=>[1,clamp((y-.25)*.22,0,.05)]});head(.200,.285)}
  return L.build()}

// ------------------------------------------------------------------ kaz
function goose(grey,pose){const L=new Loft(),OR=[.88,.34,.03,.5],B=grey?(x,y)=>x<-.30?[.70,.68,.64]:y<.30?[.50,.45,.39]:Math.sin(x*70+y*30)>.55?[.30,.255,.205]:[.165,.135,.105]:(x,y,z)=>[.90,.89,.86],N=grey?(x,y)=>Math.sin(y*120)>.4?[.20,.165,.13]:[.27,.225,.18]:[.92,.91,.88],BK=grey?[.80,.36,.12,.5]:OR,low=pose==='sit'?-.20:0;
  L.tube([[-.40,.455+low,0,.020,.010],[-.32,.430+low,0,.080,.045],[-.20,.395+low,0,.130,.105],[-.04,.375+low,0,.155,.140],[.12,.385+low,0,.140,.135],[.22,.415+low,0,.095,.105],[.27,.455+low,0,.055,.060]],B,{seg:16});
  for(const s of[1,-1]){L.tube([[.12,.42+low,s*.125,.018,.060],[-.05,.425+low,s*.150,.022,.095],[-.24,.440+low,s*.110,.016,.060],[-.40,.462+low,s*.050,.006,.016]],grey?(x,y)=>Math.sin(x*95)>.5?[.36,.31,.25]:[.13,.105,.08]:[.84,.83,.80],{seg:9});
    if(pose!=='sit'){const k=s>0?2:3,sw=(a,y)=>[pose==='walk'?k:0,clamp((.27-y)*.22,0,.06)];L.tube([[-.02,.29,s*.065,.022,.024],[-.01,.16,s*.065,.011,.012],[-.015,.02,s*.065,.010,.011]],BK,{seg:7,sway:sw});L.plate([[-.045,.012,s*.065],[.075,.010,s*.065-.045],[.095,.010,s*.065],[.075,.010,s*.065+.045]],BK);for(let i=0;i<8;i++)L.w[L.w.length-16+i*2]=pose==='walk'?k:0,L.w[L.w.length-15+i*2]=.055}}
  const hd=(x,y,dy=0)=>{const sw=()=>[4,.018];L.ball(x,y,0,.054,.036,.030,N,{seg:10,sway:sw});const e=[x+.030,y-.004,0,.020,.018],m=[x+.075,y-.012+dy*.5,0,.014,.010],t=[x+.105,y-.018+dy,0,.007,.004];L.tube([e,m,t],BK,{seg:8,sway:sw});if(!grey)L.ball(x+.036,y+.018,0,.018,.014,.013,OR,{seg:7,n:4,sway:sw});for(const s of[1,-1])L.ball(x+.018,y+.010,s*.026,.006,.006,.005,[.01,.01,.012,.15],{seg:5,n:4,sway:sw})};
  if(pose==='graze'){L.tube([[.20,.40,0,.075,.085],[.30,.395,0,.045,.050],[.385,.320,0,.034,.036],[.430,.210,0,.030,.031],[.450,.110,0,.028,.028]],N,{seg:10});L.ball(.462,.068,0,.034,.052,.030,N,{seg:9});L.tube([[.470,.045,0,.018,.018],[.490,.014,0,.010,.008]],BK,{seg:7})}
  else{L.tube([[.18,.42+low,0,.080,.090],[.27,.49+low,0,.048,.052],[.305,.60+low,0,.034,.036],[.295,.71+low,0,.030,.031],[.300,.775+low,0,.029,.030]],N,{seg:10,sway:(x,y)=>[4,clamp((y-.55-low)*.08,0,.018)]});hd(.322,.800+low)}
  return L.build()}

const NAMES=['Tarçın','Pamuk','Zeytin','Duman','Limon','Boncuk','Köfte','Simit','Minnoş','Karamel','Gece','Fıstık','Çakıl','Badem','Şeker','Pati'];
/** kedilerin sevdiği köşeler: [x,y,tür] */
const SPOTS=[[-46,-181,'tekir'],[143,-31,'sarman'],[74,20,'alaca'],[238,38,'smokin'],[137,136,'siyah'],[86,-3,'pamuk'],[-81,-131,'duman'],[-84,-138,'tekir'],[-272,326,'sarman'],[-366,-186,'smokin'],[-404,1161,'alaca'],[33,-152,'tekir'],[347,4,'duman'],[-268,379,'siyah'],[270,18,'sarman'],[64,34,'pamuk']];

export function buildAnimals(E0){const{scene,ground:G,col,acts,tick,rooms,C}=E0,r=rng(5150);
  // --- kediler
  const kinds=[...new Set(SPOTS.map(s=>s[2]))],pool={};for(const k of kinds)for(const p of['sit','loaf','walk'])pool[k+p]=new Pool(scene,cat(k,p,k==='pamuk'?[.12,.35,.62]:k==='siyah'||k==='duman'?[.75,.55,.05]:[.42,.55,.10]),3);
  const free=(x,y)=>{if(rooms.at(x,y))return false;const q={x,z:-y,y:G.surface(x,-y,0,O).y};if(O.m===0)return false;const y0=q.y;col.walk(q,.35);if(Math.hypot(q.x-x,q.z+y)>.02)return false;if(C.L.some(p=>!p.dyn&&Math.hypot(p.x-x,p.z+y)<.7))return false;return Math.abs(G.surface(x+.5,-y,0,O).y-y0)<.25&&Math.abs(G.surface(x,-y+.5,0,O).y-y0)<.25};
  const cats=[];SPOTS.forEach(([X,Y,k],i)=>{for(let t=0;t<60;t++){const R=t*.12,a=r()*6.28,x=X+Math.cos(a)*R,y=Y+Math.sin(a)*R;if(!free(x,y))continue;const c={x,z:-y,hx:x,hz:-y,y:G.surface(x,-y,0,{}).y,a:r()*6.28,k,p:i%3===2?'loaf':'sit',mv:i%3===0,t:3+r()*8,s:.92+.22*r(),n:NAMES[i%NAMES.length],pet:0};cats.push(c);
      c.act=acts.add({x,y,h:c.y,r:1.45,t:()=>c.n+' adlı kediyi sev',ok:()=>c.pet<=0,fn:({foot,ui,snd,store})=>{c.pet=5;if(c.p==='walk')c.p='sit';c.a=Math.atan2(-(foot.z-c.z),foot.x-c.x);foot.a=Math.atan2(c.z-foot.z,c.x-foot.x);snd.purr();const L=new Set(store.get('kedi',[])),nw=!L.has(c.n);L.add(c.n);store.set('kedi',[...L]);ui.msg(c.n,nw?`Mırrr… Sevdiğin kediler: ${L.size}/${cats.length}`:'Mırrr…',2.2)}});break}});
  // --- kazlar: gölün kıyısında öbekler, birkaçı suda
  const L=G.lakes.find(l=>l.big),geese=[],gp={};for(const g of[0,1])for(const p of['stand','walk','graze','sit'])gp[g+p]=new Pool(scene,goose(!!g,p),26);
  const inL=(x,z)=>inPoly(x,z,L.P);
  for(const[X,Y,n,g]of[[-262,214,6,0],[-243,120,5,1],[-243,350,5,0],[-116,356,6,1],[-107,232,5,0],[-196,392,5,1]]){let m=0;for(let t=0;t<400&&m<n;t++){const R=1+t*.035,a=r()*6.28,x=X+Math.cos(a)*R,y=Y+Math.sin(a)*R,w=inL(x,-y);if(w?m>n-3||geese.filter(q=>q.w&&q.X===X).length>1:false)continue;if(w){let near=1e9;for(const p of L.P)near=Math.min(near,Math.hypot(p[0]-x,p[1]+y));if(near<3)continue}else{G.surface(x,-y,0,O);if(O.m!==2||!free(x,y))continue}
      if(geese.some(q=>Math.hypot(q.x-x,q.z+y)<.85))continue;geese.push({x,z:-y,hx:x,hz:-y,X,w,g:r()<.82?g:1-g,a:r()*6.28,p:w?'sit':r()<.45?'graze':r()<.2?'sit':'stand',t:r()*8,s:.94+.16*r(),vx:0,vz:0,fl:0});m++}}
  // suda yüzenler
  for(const[X,Y,n,g]of[[-222,178,4,0],[-168,372,5,1],[-140,214,3,0]])for(let i=0;i<n;i++){const a=i*2.4,x=X+Math.cos(a)*(.8+i*.7),y=Y+Math.sin(a)*(.8+i*.7);if(inL(x,-y))geese.push({x,z:-y,hx:x,hz:-y,X,w:true,g:i%4?g:1-g,a:r()*6.28,p:'sit',t:r()*8,s:.94+.16*r(),vx:0,vz:0,fl:0})}
  let cry=0;const yOf=q=>{const w=inL(q.x,q.z);q.w=w;return w?L.y+.0:G.surface(q.x,q.z,0,O).y};
  tick.push((dt,cam,cars)=>{const cx=cam.position.x,cz=cam.position.z,F=E0.foot;cry-=dt;
    for(const c of cats){const d=Math.hypot(c.x-cx,c.z-cz);if(d>120)continue;if(dt){c.pet-=dt;c.t-=dt;
        if(c.mv&&c.pet<=0){if(c.p!=='walk'&&c.t<=0){const a=r()*6.28,R=1+r()*2.6;c.tx=c.hx+Math.cos(a)*R;c.tz=c.hz+Math.sin(a)*R;let ok=1;for(let k=1;k<6;k++)if(!free(lerp(c.x,c.tx,k/5),-lerp(c.z,c.tz,k/5)))ok=0;c.t=4;if(ok)c.p='walk'}
          else if(c.p==='walk'){const dx=c.tx-c.x,dz=c.tz-c.z,l=Math.hypot(dx,dz);if(l<.06||F&&Math.hypot(F.x-c.x,F.z-c.z)<1.3){c.p=r()<.7?'sit':'loaf';c.t=6+r()*12}else{const w=Math.atan2(-dz,dx);c.a+=Math.atan2(Math.sin(w-c.a),Math.cos(w-c.a))*Math.min(1,dt*6);c.x+=dx/l*dt*.42;c.z+=dz/l*dt*.42;c.y=G.surface(c.x,c.z,0,O).y;c.act.x=c.x;c.act.y=-c.z;c.act.h=c.y}}}}
      pool[c.k+c.p].add(c.x,c.y,c.z,c.a,c.s)}
    for(const k in pool)pool[k].end();
    for(const q of geese){if((q.x-cx)**2+(q.z-cz)**2>48400)continue;
      if(dt&&q.kov){// peşinde: uzak kalınca kanat açar, dönüşü yavaştır, gagalayınca bir an durur
        const K=q.kov,dx=K.x-q.x,dz=K.z-q.z,d=Math.hypot(dx,dz)||1;K.bek-=dt;K.uc=lerp(K.uc,d>9?1:0,Math.min(1,dt*3));let t=Math.atan2(-dz,dx);for(const o of geese)if(o!==q&&o.kov){const ex=q.x-o.x,ez=q.z-o.z,e=Math.hypot(ex,ez);if(e<1.3&&e>.01){q.x+=ex/e*(1.3-e)*dt*3;q.z+=ez/e*(1.3-e)*dt*3}}
        const w=Math.atan2(Math.sin(t-q.a),Math.cos(t-q.a));q.a+=clamp(w,-dt*K.don,dt*K.don);const v=K.bek>0?0:K.v*(1+.6*K.uc)*(Math.abs(w)>1.5?.55:1);q.x+=Math.cos(q.a)*v*dt;q.z-=Math.sin(q.a)*v*dt;q.y=lerp(q.y??0,yOf(q),1)+K.uc*(.9+.12*Math.sin(U.uTime.value*9+q.hx));q.p=v>.1?'walk':'stand';if(cry<=0&&E0.snd){cry=.5+r()*.8;E0.snd.honk(q,cam)}
        gp[q.g+q.p].add(q.x,q.y,q.z,q.a,q.s*1.08,Math.sin(U.uTime.value*(12+8*K.uc)+q.hx)*(.13+.22*K.uc),0);continue}
      if(dt){q.t-=dt;let fx=0,fz=0;const run=(x,z,R,k)=>{const dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz);if(d<R&&d>1e-3){fx+=dx/d*k;fz+=dz/d*k;q.fl=1.6}};if(F&&F.on)run(F.x,F.z,F.ride?7:3.4,1);for(const c of cars)if(c.speed>.8||c.kor)run(c.x,c.z,c.kor?17:7,2);q.fl-=dt;
        if(fx||fz){const l=Math.hypot(fx,fz),v=q.w?1.5:1.35*Math.min(1.8,l);q.vx=fx/l*v;q.vz=fz/l*v;if(cry<=0&&E0.snd){cry=1.6+r()*2.5;E0.snd.honk(q,cam)}}
        else if(q.fl<=0){const dx=q.hx-q.x,dz=q.hz-q.z,l=Math.hypot(dx,dz);if(l>1.2){q.vx=dx/l*.42;q.vz=dz/l*.42}else if(q.t<=0){q.t=5+r()*10;const a=r()*6.28,k=r();q.vx=q.vz=0;if(q.w){q.vx=Math.cos(a)*.22;q.vz=Math.sin(a)*.22}else if(k<.35){q.vx=Math.cos(a)*.3;q.vz=Math.sin(a)*.3;q.t=1.6}else q.p=k<.75?'graze':k<.85?'sit':'stand'}}
        const v=Math.hypot(q.vx,q.vz);if(v>.05){const nx=q.x+q.vx*dt,nz=q.z+q.vz*dt,w=inL(nx,nz);if(!w&&(G.surface(nx,nz,0,O).m===0||Math.abs(O.y-(q.y??O.y))>.35)){q.vx=q.vz=0}else{q.x=nx;q.z=nz}const t=Math.atan2(-q.vz,q.vx);if(v>.05&&(q.vx||q.vz))q.a+=Math.atan2(Math.sin(t-q.a),Math.cos(t-q.a))*Math.min(1,dt*5);if(!q.w&&(q.vx||q.vz))q.p='walk'}else if(q.p==='walk')q.p='stand'}
      q.y=yOf(q);const s=q.w?0:q.p==='walk'?Math.sin(U.uTime.value*8.5+q.hx)*.09:0,b=q.w?Math.sin(U.uTime.value*1.3+q.hx*3)*.012:0;gp[q.g+(q.w?'sit':q.p==='walk'?'walk':q.p)].add(q.x,q.y+(q.w?-.075+b:0),q.z,q.a,q.s,s,0)}
    for(const k in gp)gp[k].end()});
  /** oyuncuya çok yaklaşılan kara kazı; yoksa null */
  const dibinde=(x,z,R=1.8)=>geese.find(q=>!q.w&&!q.kov&&(q.x-x)**2+(q.z-z)**2<R*R)||null;
  return{cats,geese,dibinde,
    /** x,z yakınındaki n kazı kovalamaya kaldır */
    kovala(x,z,n,o){const S=geese.filter(q=>!q.w&&Math.hypot(q.x-x,q.z-z)<30).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n);S.forEach((q,i)=>q.kov={x,z,v:3.6,don:2.3-.18*i,uc:0,bek:.5+i*.25,...o});return S},
    dur(){for(const q of geese)if(q.kov){q.kov=null;q.fl=0;q.t=0;q.vx=q.vz=0}}}}
