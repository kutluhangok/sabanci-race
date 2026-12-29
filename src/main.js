// Oyun akışı: açılış ve ana döngü. Parçalar src/game/ altında
import './css/telefon.css';import './oyun/oyun.css';import './css/karakter.css';
import {pick,frameTime,weak,card} from './goruntu/advice.js';
import {SPECS} from './car/physics.js';
import {U,clamp,VIEW} from './core.js';
import {PHONE} from './device.js';
import {binekKare} from './game/binek.js';
import {hideNear,camera} from './game/camera.js';
import {karakterAc,karakterKapat} from './game/character.js';
import {hasarAyar,sync,tuneOf} from './game/cars.js';
import {ekran,goYazi,menuBasla,menuEnter,menuGeri,yeniden} from './game/anamenu.js';
import {UZAK} from './net.js';
import {menu,roam} from './game/flow.js';
import {devamAdim} from './game/devam.js';
import {hud} from './game/hud.js';
import {key,tc,tcMode,pause} from './game/input.js';
import {kol,yolTitre} from './game/kol.js';
import {kornaAdim} from './game/korna.js';
import {studyStep,exam,oyun,examEnd,karne,yaris} from './game/minigames.js';
import {mesajKur,mesajStep} from './game/mesaj.js';
import {ride,netState,parkAg,tags} from './game/multi.js';
import {ayarAc,skorAc,panelKapat} from './game/paneller.js';
import {footInput} from './game/onfoot.js';
import {tekerBak} from './game/teker.js';
import {gorevAdim} from './gorev/oyunda.js';
import {golgeYenile,isikAyar,dyn,render,adapt,sigdir,AD,applySky,derle,applyQuality,refresh,warm} from './game/quality.js';
import {showResults,record,ghost} from './game/race.js';
import {gpsTo,showMap,teleport,mapOpen} from './game/roam.js';
import {rehberAdim} from './game/rehber.js';
import {rk} from './game/route.js';
import {ekranKayit} from './game/modkayit.js';
import {setup} from './game/setup.js';
import {stilAdim} from './game/stil.js';
import {world,step,effects} from './game/sim.js';
import {trafikKur} from './game/trafik.js';
import {zamanAdim,zamanSifirla} from './game/zaman.js';
import {yikKare} from './game/yikim.js';
import {D,lec,S,park,opt,foot,ui,snd,ski,smoke,planes,cam,w,net,skor,G,scene,QUAL,lamp,raid,who,DEV,Q,PL,store,M,saveOpt,post,loading,ren} from './game/state.js';
import {BPM,STATIONS} from './ses/music.js';
import {spec} from './car/tune.js';
import {galeriMenu,galeriSecti} from './game/galeri.js';
import {BAY} from './world/garage.js';

function frame(now){
  requestAnimationFrame(frame);if(tc){tcMode();tc.yenir(foot.on&&foot.item?.kal>0&&!foot.cep)}tekerBak();let dt=(now-D.last)/1000;D.last=now;if(dt<=0)return;kol(Math.min(dt,.05),key,kolGeri);if(D.don||D.dur)return;if(D.paused){D.music?.hush(true);lec.hold(true);return}D.music?.hush(!!oyun.g?.video);lec.hold(false);const real=dt;dt=Math.min(dt,.05);D.time+=dt;U.uTime.value=D.time;S.t+=dt;world(dt);if(S.state==='race'&&opt.mode==='free'){lec.update(dt,foot);studyStep(dt);if(D.S_ex)exam.step(dt);oyun.step(dt);yaris.adim(dt);gorevAdim(dt);mesajStep(dt);devamAdim(dt)}
  if(S.state==='count'){const n=3-Math.floor(S.t-1);if(S.t>1&&n!==S.cn){S.cn=n;if(n>0){ui.count(n);snd.cal('sayim')}else{ui.count(0);snd.cal('basla');S.state='race';S.raceT=0}}}
  if(S.state==='finish'){S.fin+=dt;if(S.fin>3.2&&!S.results)showResults()}
  D.acc+=dt;const H=1/240;let it=0;while(D.acc>=H&&it++<16){step(H);D.acc-=H}if(it>16)D.acc=0;
  if(foot.on&&!S.pas)foot.step(dt,footInput(),S.pcars,snd);if(S.state!=='menu')ski.step(dt,ski.on?footInput():{f:0,s:0},snd,smoke);if(ski.on){ski.carry(foot);if((ski.nt=(ski.nt||0)+1)%12===0)ski.near=!!ski.land()}ride();binekKare(dt);planes.update(dt,cam,S.state==='menu'?null:snd,!!w.crowd.here);
  park.kare(dt);yikKare(dt);hideNear();S.cars.forEach(e=>{if(e.ai&&!e.hero&&opt.mode!=='free'){const g=S.me.prog-e.prog;e.ai.rubber=clamp(1+g*.00055,.93,1.055)}sync(e,e.net?0:D.acc)});record();ghost();{const x=cam.position.x,z=cam.position.z;camera(dt,D.acc);cam.updateMatrixWorld();const ic=!!w.crowd.here,h=S.state!=='menu'&&Math.hypot(cam.position.x-x,cam.position.z-z)<5?1/dt:0;zamanAdim(dt);w.hava.adim(dt,{cam,vx:(cam.position.x-x)*h,vz:(cam.position.z-z)*h,ic,fizik:!net.play,gez:opt.mode==='free'&&S.state!=='menu'});snd.yagmur(S.state==='menu'?0:w.hava.r,ic||!foot.on&&opt.cam===1)}effects(dt);stilAdim(dt);yolTitre(dt);kornaAdim(dt);if(net.on&&net.play)net.tick(dt,netState);parkAg(dt);
  VIEW.set(cam);U.uCam.value.copy(cam.position);G.lod(cam.position);scene.userData.parked.update(cam.position);w.lite?.update(cam);golgeYenile();w.forest.fell(dt);w.forest.update(cam,false,QUAL[opt.quality].q);U.uBeat.value=D.music?.beat()??D.time*BPM/60;{const h=w.rooms.update(dt,cam.position,S.pcars);if(h)snd.hit(.12+.05*h)}w.ayna(foot);w.crowd.hedef=foot.on&&!S.pas&&S.state!=='menu'?foot:null;w.spots.update(dt,cam,S.pcars);{const h=w.rooms.at(cam.position.x,-cam.position.z,cam.position.y-.9);if(w.crowd.here!==h){w.crowd.here=h;w.crowd.last=null}if(D.music)D.music.here=h}D.music?.radio(D.station<0||S.state==='menu'?null:STATIONS[D.station][0]);D.music?.update(cam,S.me&&S.state!=='menu'?{in:!foot.on||!!S.pas||!!D.kulak,d:Math.hypot(S.me.p.x-cam.position.x,S.me.p.z-cam.position.z)}:null);
  if(w.sky.K.far>0){const g=(S.pas||S.me).v.group,q=S.me.p,dc=Math.hypot(q.x-BAY.x,q.z-BAY.z),K=w.sky.K,
    // tek ışığımız var: garajın önündeyken tavan lambası olur, yoksa farlar
    gl=!S.pas&&(S.tune||Math.hypot(cam.position.x-BAY.x,cam.position.z-BAY.z)<45&&(dc>35||dc<4&&q.speed<1));lamp.angle=gl?1.28:.52;lamp.intensity=gl?K.garaj:K.far;
    if(gl){const y=G.h(BAY.x,BAY.z);lamp.position.set(BAY.x+Math.cos(BAY.psi)*1.3,y+2.95,BAY.z+Math.sin(BAY.psi)*1.3);lamp.target.position.set(BAY.x-Math.cos(BAY.psi)*.6,y,BAY.z-Math.sin(BAY.psi)*.6)}
    else{lamp.position.set(2.1,.75,0).applyQuaternion(g.quaternion).add(g.position);lamp.target.position.set(22,-.6,0).applyQuaternion(g.quaternion).add(g.position)}}
  snd.update(ski.on?ski:S.me.p,yakin(),cam,foot.on&&!ski.on);snd.siren(raid.on&&raid.siren&&S.state!=='menu'?raid.p:null,cam);
  if(!oyun.full){dyn.begin();render(dt);dyn.end()}if(S.state!=='menu'){if(!oyun.full)hud();tags();rehberAdim(dt);if(S.map===true&&net.play&&(S.mt=(S.mt||0)+1)%8===0){ui.mp.me=who();ui.drawMap()}}
  // uyarlanabilir çözünürlük
  if(PHONE)adapt(real);else if(dyn.ok){if((!DEV||Q.has('adapt'))&&dyn.update(real,D.time))sigdir()}else if(real<.2){D.frameAvg+=(real*1000-D.frameAvg)*.03;if(!DEV||Q.has('adapt')){if((S.adj=(S.adj||0)+real)>2.5){if(D.frameAvg>20.5&&(D.scale>.62||AD.f)&&D.time>AD.t){S.adj=0;D.lowered=D.time;if(AD.f&&D.frameAvg>AD.f*.92){D.scale=AD.s;AD.f=0;AD.t=D.time+120;sigdir()} // küçültmek işe yaramadı: sınır oyunda değil (30 Hz ekran, yansıtma), netliği geri ver
    else{AD.f=D.scale>.62?D.frameAvg:0;AD.s=AD.f?D.scale:AD.s;if(AD.f){D.scale=Math.max(.6,D.scale*.78);sigdir()}}}else if(D.frameAvg<=20.5&&AD.f)AD.f=0;else if(D.frameAvg<17.2&&D.scale<1&&D.time-D.lowered>25){D.scale=Math.min(1,D.scale*1.07);S.adj=0;sigdir()}}}}
}
/** sesi duyulacak araçlar: en yakındakiler */
const yakin=()=>{const L=S.cars.filter(e=>e!==S.me),n=snd.ai?.length||3;return(L.length>n?L.map(e=>[(e.p.x-cam.position.x)**2+(e.p.z-cam.position.z)**2,e]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]):L).map(e=>e.p)};
/** oyun kolunda B: açık ekrandan çık */
function kolGeri(p){if(panelKapat())return;if(p.id==='pause')pause(false);else if(p.id==='map')mapOpen(false);else if(p.id==='tun'||p.id==='cep'||p.id==='cnt')key('Escape');else if(p.id==='mg'){if(oyun.on)oyun.close();else karne(false)}else if(p.id==='kar')karakterKapat(false);else if(p.id==='plk')ui.plateDone();else if(p.id==='res')menu();else if(p.id==='menu')menuGeri()}
ui.on={...ui.on,galeri:galeriMenu,ayarlar:ayarAc,siralama:skorAc,karakter:karakterAc,exam:k=>{if(D.S_ex)exam.key(k)},examGo:v=>{if(!D.S_ex)return;if(v)exam.start();else examEnd()},spec:k=>spec(SPECS[k],tuneOf(k)),start:menuBasla,enter:menuEnter,goYazi,menu,share:ne=>net.share(ne),odaKur:()=>{net.close();net.yeni=true;net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,'')).then(()=>ui.net(net))},odaCik:()=>net.cik(),code:t=>{net.oda='';net.key=String(t).toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,'')).then(()=>ui.net(net))},dest:i=>{gpsTo(i);showMap()},mark:(x,y)=>{gpsTo(null,x,y);showMap()},tele:teleport,plate:t=>{net.hi(undefined,undefined,t);if(S.state==='menu')setup(true)},mapClose:()=>mapOpen(false),karne:()=>karne(),routes:M.routes,rk,resume:()=>pause(false),restart:()=>{if(!net.play)yeniden();else if(net.host)net.send({t:'race',r:opt.route,l:opt.laps,e:opt.eleme})},race:(r,l)=>net.send({t:'race',r,l,e:opt.eleme}),roam,rename:n=>{store.set('name',n);net.hi(n)},change:async k=>{if(D.don&&k==='sky')return;if(k==='car')galeriSecti();saveOpt();if(k==='odaKayit'){ekranKayit('oda');setup(true);return}if(k==='laps'||k==='arac'||k==='yer'||k==='yaya'||k==='stil')return;if(k==='hava'){w.hava.ayarla(opt.hava,S.state==='menu');return}if(k==='trafik'){trafikKur();return}if(k==='hasar'){hasarAyar();return}if(k==='akis'){zamanSifirla();return}if(k==='route')D.rakip=null;if(k==='mode'){if(opt.mode==='net')net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,''));else net.close()}if(k==='car')net.hi(undefined,opt.car,undefined,store.get('tune_'+opt.car,''));if(k==='car'||k==='route'||k==='mode')setup(true);if(k==='sky'){ui.busy(true);await new Promise(r=>setTimeout(r,30));await applySky();if(PHONE)await derle();ui.busy(false);w.forest.last=null;zamanSifirla()}if(k==='haze'){w.sky.setHaze(opt.haze);post.first=true}if(k==='isik'){isikAyar();post.first=true}if(k==='quality'){applyQuality();S.me.v.u.uCubeOn.value=QUAL[opt.quality].cube?1:0;post.first=true;await refresh()}if(D.paused){w.hava.adim(0,{cam,fizik:!net.play});render(.016)}}};
/** davet bağlantısı: oda açıldıysa düğmeye basmadan gir. Bu arada başka ekrana geçen oyuncu rahatsız edilmez */
async function davetGir(){if(!await net.soz||S.state!=='menu'||ekran()!=='oda'){D.davet=0;return}for(let i=0;i<20&&!net.peers.size&&net.L.length>1;i++)await new Promise(r=>setTimeout(r,100));if(S.state==='menu'&&ekran()==='oda')menuBasla()}
/* uyuyan sunucu oyun yüklenirken uyansın */if(UZAK)fetch(UZAK+'/',{mode:'no-cors'}).catch(()=>{});
addEventListener('online',()=>skor.tekrar());
mesajKur();if(opt.mode==='net')net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,''));applyQuality();w.hava.ayarla(opt.hava,true);setup(true);S.pcars=[S.me.p];VIEW.set(cam,true);w.forest.update(cam,true);scene.userData.parked.update(cam.position,true);await applySky();if(PHONE){loading(.97,'Son rötuşlar');await new Promise(r=>setTimeout(r,30));await derle()}else{loading(.97,'Son hazırlık');await new Promise(r=>setTimeout(r));warm()}loading(1,'Hazır');menu();window.HATA?.acildi();if(D.davet)davetGir();store.sorun(()=>ui.msg('Kayıt yazılamıyor','Sayfa kapanırsa ilerlemen silinir',7));if(!PHONE&&!store.get('oneri',0)&&(!DEV||Q.has('oneri'))){camera(0,0);cam.updateMatrixWorld();const q=pick(frameTime(ren,()=>render(.016)),opt.quality),z=weak(card(ren));if(q!==null||z)ui.advice(q,z)}D.last=performance.now();requestAnimationFrame(frame);
if(DEV)await import('./game/dev.js');
