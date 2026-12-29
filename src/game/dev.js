// Yalnız geliştirme (?dev): konsoldan ve otomatik testten kullanılan window.G
import {HAREKET} from '../karakter/anim.js';
import {KLIP} from '../karakter/mocap.js';
import {U,VIEW} from '../core.js';
import {BPM} from '../ses/music.js';
import {cepAc} from './phone.js';
import {guvenlik,kovala} from './guvenlik.js';
import {postalar} from './posta.js';
import {KOV,TARGETS} from '../world/raid.js';
import {PLACES,WASH} from '../world/landmarks.js';
import {camera,hideNear} from './camera.js';
import {sync} from './cars.js';
import {start,menu} from './flow.js';
import {karakterAc,karakterKapat,yerles} from './character.js';
import {giydir,ilk} from '../karakter/karakter.js';
import {tuneStart,tuneEnd} from './garage.js';
import {hud} from './hud.js';
import {oyun,mini,karne,exam,examStart,examEnd,study,studyStep} from './minigames.js';
import {board,unboard,friendCar,paxOf,netState,ride,tags} from './multi.js';
import {summon,getOut,yayaBasla} from './onfoot.js';
import {onRoad,safeSpot,fits,respawn} from './places.js';
import {render,dyn,ayna} from './quality.js';
import {record,ghost} from './race.js';
import {showMap,teleport,act,radio,gpsTo,mapOpen,wash} from './roam.js';
import {world,step,effects} from './sim.js';
import {AY} from '../ayar.js';
import {HAVA} from '../car/physics.js';
import {git,panel} from './kol.js';
import {ayarAc,skorAc,panelKapat} from './paneller.js';
import {rehber} from './rehber.js';
import {motor} from '../gorev/calisan.js';
import {stil,yerler,stilKayit} from './stil.js';
import {trafikKur,trafikte} from './trafik.js';
import {zaman,zamanAtla,zamanAdim} from './zaman.js';
import {yikKare} from './yikim.js';
import {yikim,skor,DEV,M,opt,ui,ski,planes,lec,store,D,S,park,snd,w,foot,raid,net,kc,keys,cam,scene,ren,post,cube,nav,col,G,QUAL,Q,smoke} from './state.js';
import * as THREE from 'three';

/** karakter denetim tablosu: her öğe [seçim, dönüş açısı, 'h' yüz | 'b' boy | 'u' üst | 'a' ayak]; menüde çağrılır, sonucu ekranı kaplayan tuvale çizer */
function kadro(L,sut=6,en=250,boy=360){D.paused=true;let c=document.getElementById('kadro');if(!c){c=document.createElement('canvas');c.id='kadro';c.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#333';document.body.append(c)}c.width=sut*en;c.height=Math.ceil(L.length/sut)*boy;const g=c.getContext('2d'),p=foot.p,Y=2.38,dx=Math.cos(Y),dz=-Math.sin(Y);
  L.forEach(([sec,a=.25,f='b'],i)=>{giydir(p,{...ilk(),...sec});yerles();p.a=p.ca=Y+a;const[R,h]={b:[4.3,.95],h:[1.35,1.62],u:[2.1,1.25],a:[1.25,.12],s:[2.1,1.25]}[f];cam.fov=32;cam.position.set(p.x+dx*R,p.y+h*p.sc+.08,p.z+dz*R);cam.lookAt(p.x,p.y+h*p.sc,p.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();VIEW.set(cam,true);U.uCam.value.copy(cam.position);w.crowd.last=null;w.crowd.update(0,cam.position,[]);post.first=true;for(let k=0;k<3;k++)render(1/60);
    const s=ren.domElement,H=s.height,W=H*en/boy;g.drawImage(s,(s.width-W)/2,0,W,H,(i%sut)*en,(i/sut|0)*boy,en,boy)})}
/** hareket denetimi: her öğe {hr,an,v,f,isir,s: saniye, a: açı, y: kadraj, vy} bir karede, zaman ilerletilerek çizilir */
function film(L,sut=8,en=195,boy=250){D.paused=true;let c=document.getElementById('kadro');if(!c){c=document.createElement('canvas');c.id='kadro';c.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#333';document.body.append(c)}c.width=sut*en;c.height=Math.ceil(L.length/sut)*boy;const g=c.getContext('2d'),p=foot.p,Y=2.38,dx=Math.cos(Y),dz=-Math.sin(Y);yerles();const x0=p.x,z0=p.z,b0=U.uBeat.value;
  L.forEach((o,i)=>{const n=Math.round((o.s||0)*60)+45;const fb=o.l?(giydir(p,{...ilk(),...o.l}),p.f):foot.base;p.S=null;for(let k=0;k<n;k++){const o2=k>=45;p.x=p.hx=x0;p.z=p.hz=z0;p.a=p.ca=Y+(o.a??.6);p.hiz=o.v||0;p.adim=undefined;p.hr=o2?o.hr||0:0;p.an=o2&&o.an!==undefined?o.an:o.v>3?9:o.v?13:0;p.f=fb|(o.f||0);p.kal=o.f?o.kal??1:undefined;p.tel=!!o.tel;p.isir=o2&&o.isir?1:0;p.bak=null;U.uBeat.value=(o.b||0)+Math.max(0,k-45)/60*2;w.crowd.H.canlandir(w.crowd.L,1/60);if(p.S&&o.vy)p.S.vy=o.vy}
    const R=o.y==='u'?2.3:o.y==='b'?2.6:4.6,h=o.y==='u'?1.3:o.y==='b'?.62:.95;cam.fov=30;cam.position.set(p.x+dx*R,p.y+h+.08,p.z+dz*R);cam.lookAt(p.x,p.y+h,p.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();VIEW.set(cam,true);U.uCam.value.copy(cam.position);w.crowd.last=null;w.crowd.fill(cam.position.x,cam.position.z);post.first=true;for(let k=0;k<2;k++)render(1/60);const s=ren.domElement,H=s.height,W=H*en/boy;g.drawImage(s,(s.width-W)/2,0,W,H,(i%sut)*en,(i/sut|0)*boy,en,boy);g.fillStyle='#fff';g.font='12px Arial';g.fillText(o.n||'',(i%sut)*en+5,(i/sut|0)*boy+14)});U.uBeat.value=b0}
if(DEV){window.G={KOV,guvenlik,kovala,postalar,cepAc,smoke,yikim,rehber,motor,stil,yerler,stilKayit,film,HAREKET,KLIP,skor,trafikKur,trafikte,zaman,zamanAtla,zamanAdim,ayarAc,skorAc,panelKapat,AY,HAVA,kolGez:git,panel,karakterAc,karakterKapat,kadro,M,quality:async q=>{opt.quality=q;ui.sync();await ui.on.change('quality')},perf:async o=>(await import('../goruntu/perf.js')).run(window.G,o),oyun,mini,karne,exam,examStart,examEnd,ski,planes,lec,study,tuneStart,tuneEnd,board,unboard,friendCar,paxOf,store,ui,showMap,teleport,act,summon,radio,get music(){return D.music},S,park,D,snd,w,foot,raid,net,TARGETS,world,netState,getOut,kc,keys,get T(){return D.T},cam,scene,ren,post,opt,U,THREE,start,menu,get line(){return D.line},cube,nav,col,get rcol(){return D.rcol},gpsTo,mapOpen,wash,hud,PLACES,WASH,onRoad,safeSpot,fits,respawn,get scale(){return D.scale},get avg(){return D.frameAvg},
  /** görüntüsüz ilerlet ve tek kare çiz (otomatik test) */
  sim(sec,kare=6){const n=Math.round(sec*60);for(let i=0;i<n;i++){D.time+=1/60;S.t+=1/60;U.uTime.value=D.time;world(1/60);if(net.play)net.tick(1/60,netState);if(S.state==='count'){S.state='race';S.raceT=0}for(let k=0;k<4;k++)step(1/240);park.kare(1/60);yikKare(1/60);w.forest.fell(1/60);w.rooms.update(1/60,cam.position,S.pcars);w.spots.update(1/60,cam,S.pcars);if(foot.on&&!S.pas)foot.step(1/60,S.fi||{f:0,s:0},S.pcars,null);ski.step(1/60,ski.on?S.fi||{f:0,s:0}:{f:0,s:0},null,null);if(ski.on)ski.carry(foot);ride();studyStep(1/60);planes.update(1/60,cam,null,false);S.cars.forEach(e=>sync(e,0));record();ghost();camera(1/60,0);hideNear();cam.updateMatrixWorld();if(n-i<200)effects(1/60)}VIEW.set(cam,true);U.uCam.value.copy(cam.position);G.lod(cam.position);scene.userData.parked.update(cam.position);w.lite?.update(cam,true);w.crowd.last=null;w.crowd.update(0,cam.position,[]);w.forest.update(cam,true,QUAL[opt.quality].q);U.uBeat.value=D.time*BPM/60;for(let i=0;i<kare;i++)render(1/60);hud();tags();return{s:S.me.s|0,v:(S.me.p.speed*3.6)|0,lap:S.me.laps,calls:ren.info.render.calls,tris:ren.info.render.triangles}},
  freeze(v=true){D.paused=v},look(dx,dy,dz,tx=0,ty=.6,tz=0,fov=50){D.paused=true;const g=S.me.v.group;const p=new THREE.Vector3(dx,dy,dz).applyQuaternion(g.quaternion).add(g.position);cam.position.copy(p);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(new THREE.Vector3(tx,ty,tz).applyQuaternion(g.quaternion).add(g.position));cam.updateMatrixWorld();VIEW.set(cam,true);w.lite?.update(cam,true);U.uCam.value.copy(p);G.lod(p);scene.userData.parked.update(p,true);w.forest.update(cam,true);post.first=true;for(let i=0;i<6;i++)render(.016)},
  /** haritada (x,y kuzey yukarı) bir noktadan diğerine bak */
  view(x,y,h,tx,ty,th=2,fov=55){D.paused=true;const p=new THREE.Vector3(x,G.h(x,-y)+h,-y);cam.position.copy(p);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(tx,G.h(tx,-ty)+th,-ty);cam.updateMatrixWorld();VIEW.set(cam,true);w.lite?.update(cam,true);U.uCam.value.copy(p);G.lod(p);scene.userData.parked.update(p,true);w.forest.update(cam,true);w.crowd.here=w.rooms.at(cam.position.x,-cam.position.z,cam.position.y-.9);w.crowd.last=null;w.rooms.update(0,cam.position,[]);w.spots.update(0,cam,[]);post.first=true;for(let i=0;i<6;i++)render(.016);return ren.info.render.calls+' çizim '+(ren.info.render.triangles/1e6).toFixed(2)+' M üçgen'},
  /** bir odanın içinden bak: konumlar kapıya göre (u: kapı boyunca, v: içeri) ya da dünya koordinatı; yükseklik oda zemininden */
  room(id,u,v,h,tu,tv,th,fov=66,world=false){D.paused=true;const R=w.rooms.rooms.find(r=>r.id===id),d=R.doors[0]||R,at=(a,b)=>world?[a,b]:d.e.at(d.t+a,b),p=at(u,v),q=at(tu,tv);cam.position.set(p[0],R.y+h,-p[1]);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(q[0],R.y+th,-q[1]);cam.updateMatrixWorld();VIEW.set(cam,true);w.lite?.update(cam,true);U.uCam.value.copy(cam.position);G.lod(cam.position);scene.userData.parked.update(cam.position,true);w.forest.update(cam,true);w.crowd.here=w.rooms.at(cam.position.x,-cam.position.z,cam.position.y-.9);w.crowd.last=null;w.rooms.update(0,cam.position,[]);w.spots.update(0,cam,[]);post.first=true;for(let i=0;i<6;i++)render(.016);return ren.info.render.calls+' çizim '+(ren.info.render.triangles/1e6).toFixed(2)+' M'},
  dyn,ayna,
  bench(n=40){const gl=ren.getContext(),px=new Uint8Array(4),t=performance.now();for(let i=0;i<n;i++){render(1/60)}gl.readPixels(0,0,1,1,6408,5121,px);return((performance.now()-t)/n).toFixed(2)+' ms/kare '+D.RW+'x'+D.RH}};
  if(Q.has('go')){await start()}
  // ?dev&bak=x,y,X,Y: gezinti (x,y) noktasında yaya başlar, (X,Y) noktasına bakar (npm run bina açar)
  if(Q.has('bak')){const[x,y,X,Y]=Q.get('bak').split(',').map(Number);opt.mode='free';await start();yayaBasla(['',x,y,Math.atan2(y-Y,X-x)])}window.READY=1;if(Q.has('perf'))window.G.perf()}
