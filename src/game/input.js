// Klavye, oyun kolu, dokunmatik ve duraklatma
import {kod} from '../ayar.js';
import {Direksiyon} from '../car/girdi.js';
import {PHONE} from '../device.js';
import {blessAudio} from '../ses/music.js';
import {Touch} from '../touch.js';
import {cantaAc} from './bag.js';
import {bakCevir,bakTut} from './bakis.js';
import {tuneEnd} from './garage.js';
import {kolBul} from './kol.js';
import {oyun,karne} from './minigames.js';
import {getOut,summon,unlock,lock} from './onfoot.js';
import {fotoTus} from './foto.js';
import {cepTus} from './phone.js';
import {tekerAc,tekerAcik,kapa,tekerDugme} from './teker.js';
import {yazAc} from './sohbet.js';
import {respawn} from './places.js';
import {mapOpen,act,radio} from './roam.js';
import {S,foot,post,opt,saveOpt,D,snd,kc,keys,DEV,net,ui,ski,NAMES,lec,canvas} from './state.js';

// --- girdi
const map={ArrowUp:'up',KeyW:'up',ArrowDown:'dn',KeyS:'dn',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'hb',KeyC:'back',KeyH:'kor'};
/** bir kez basılan tuşların işi; dokunmatik düğmeler de bunu çağırır */
export function key(c){if(S.map===4){fotoTus(c);return snd.vol>0}if(S.state==='race'||S.state==='count'){if(c==='KeyF')getOut();if(c==='KeyV'&&foot.on&&!S.pas){foot.first=!foot.first;foot.put();post.first=true}else if(c==='KeyV'){opt.cam=(opt.cam+1)%3;saveOpt()}if(c==='KeyR'&&S.state==='race')respawn();if(c==='Escape'&&tekerAcik())kapa(false);else if(c==='KeyG'&&foot.on&&!S.pas&&!S.map)tekerAc();else if(c==='KeyG'||c==='KeyM')mapOpen(!S.map);else if(c==='KeyX')cepTus();else if(c==='KeyB')cantaAc(S.map!==2);else if(c==='KeyE')S.map===2?cantaAc(false):act();else if(c==='KeyT')summon();else if(c==='KeyQ'&&(!foot.on||S.pas))radio();else if(c==='Escape'||c==='KeyP'){if(S.tune)tuneEnd(false);else if(S.map)mapOpen(false);else pause(!(D.paused||S.pz))}}if(c==='KeyN'){snd.kis=!snd.kis;snd.mute(D.paused||S.state==='menu')}return snd.vol>0}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const c=kod(e.code);kc[c]=1;if(map[c]){keys[map[c]]=1;if(S.state!=='menu'&&!D.paused)e.preventDefault()}if(e.repeat)return;if(/Enter$/.test(c)){if(S.state==='race'||S.state==='count'){if(!/^(BUTTON|A)$/.test(e.target.tagName)){e.preventDefault();yazAc()}}return}key(c)});
addEventListener('keyup',e=>{const c=kod(e.code);kc[c]=0;if(c==='KeyG')kapa(true);if(map[c])keys[map[c]]=0});addEventListener('blur',()=>{kapa(false);for(const k in keys)keys[k]=0;for(const k in kc)kc[k]=0;if(S.state==='race'&&!DEV&&!S.map&&!net.play&&!oyun.g?.video/* YouTube oynatıcısına tıklandı */)pause(true)});
/** telefon: dokunmatik katman hangi durumda hangi düğmeleri göstersin */
export const tc=ui.tc=PHONE?new Touch(ui,{key,yaz:yazAc,look:(x,y)=>foot.on&&!S.pas||ski.on?foot.turn(x*.0062,y*.0048):bakCevir(x*.0075,y*.006),tut:bakTut,isir:()=>foot.isir(),teker:tekerDugme}):null;
export const tcMode=()=>{tc.r.classList.toggle('bin',!!foot.bk);tc.mode(S.state==='menu'||S.map||S.pz||D.paused||S.tune||S.wash||S.results||D.S_ex||D.MG?'':S.pas?'pas':ski.on?'ski':foot.on?'foot':'car',opt.mode==='free')};
if(!PHONE)canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();window.HATA?.goster('cizim')});
// masaüstü: tarayıcı sesi ya da çalan parçayı durdurduysa ilk tuşta, ilk tıklamada geri gelir (Safari yalnız o anda izin verir)
if(!PHONE)for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(D.paused)return;const c=snd.ctx;if(c&&c.state!=='running')c.resume().catch(()=>{});D.music?.uyan()},{capture:true,passive:true});
if(PHONE){// ses ilk dokunuşta açılır; telefon kilitlenince ya da başka uygulamaya geçince susar
  const wake=()=>{snd.unlock(NAMES.length);lec.bless();blessAudio()};for(const n of['pointerup','touchend','click'])addEventListener(n,wake,{capture:true,passive:true});
  let wl=null;const awake=()=>{if(S.state!=='menu'&&!wl)navigator.wakeLock?.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>wl=null)}).catch(()=>{})};addEventListener('pointerup',awake,{passive:true}); // yalnız https'te var
  document.addEventListener('visibilitychange',()=>{if(document.hidden){tc.release();if(!net.play&&!S.map&&!oyun.g?.video)pause(true);snd.ctx?.suspend();D.hidden=performance.now()}else{D.last=performance.now();snd.ctx?.resume()}});
  ui.on.dik=v=>{if(v){tc.release();if(!net.play&&!S.map)pause(true)}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ui.lostView()})}
const dir=new Direksiyon;let dirP=null;
export function input(p,dt){if(dirP!==p||S.tune||S.pz||S.map){dir.sifirla();dirP=p}if(S.tune){p.in.steer=p.in.thr=p.in.brk=0;p.in.hb=1;return}if(S.pz||S.map){p.in.steer=p.in.thr=0;p.in.brk=p.vx>1?.35:0;p.in.hb=p.speed<1;return}let tus=(keys.r?1:0)-(keys.l?1:0),kol=0,dok=0,th=keys.up?1:0,br=keys.dn?1:0,hb=!!keys.hb;const g=kolBul();if(g){const x=g.axes[0]||0;if(Math.abs(x)>.08){kol=Math.sign(x)*Math.pow((Math.abs(x)-.08)/.92,1.4);tus=0}th=Math.max(th,g.buttons[7]?.value||0);br=Math.max(br,g.buttons[6]?.value||0);hb=hb||g.buttons[0]?.pressed;}if(tc){dok=tc.steer;th=Math.max(th,tc.gas?1:0);br=Math.max(br,tc.brk?1:0);hb=hb||tc.hb}p.in.steer=dir.adim(dt,{tus,kol,dok},p);p.in.thr=th;p.in.brk=br;p.in.hb=hb}
export function pause(v){if(S.state!=='race'&&S.state!=='count')return;if(!oyun.on)karne(false);if(S.tune)tuneEnd(false);if(net.play){S.pz=v;if(v)unlock();else if(foot.on&&!S.pas)lock();ui.pause(v,net);return}D.paused=v;if(v)unlock();else if(foot.on)lock();snd.mute(v);ui.pause(v);D.last=performance.now()}
