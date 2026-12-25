// Başlat, menüye dön
import {PHONE,APP,say} from '../device.js';
import {Music} from '../music.js';
import {full} from '../touch.js';
import {netState} from './multi.js';
import {unlock} from './onfoot.js';
import {setup} from './setup.js';
import {zamanSifirla} from './zaman.js';
import {opt,net,ui,PL,store,snd,NAMES,D,w,saveOpt,S,cam} from './state.js';

export function roam(){opt.mode='free';begin()}

export async function start(){if(PHONE&&!APP)full();if(opt.mode==='net'){if(!net.on&&!await net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,''))){ui.net(net);return}net.play=true;opt.mode='free'}begin()}
export function begin(){snd.start(NAMES.length).then(()=>{snd.mute(false);if(!D.music){D.music=new Music(snd.ctx,snd.muz,w.spots.sounds);return D.music.start()}}).catch(e=>console.warn('ses yok',e));saveOpt();S.pz=false;unlock();ui.show('hud',opt.mode);const rb=D.rkey;setup(false);if(rb!==D.rkey||D.shadowsDirty){D.shadowsDirty=false;w.sky.bakeFar(w.forest)}S.map=false;ui.map(null);S.state=opt.mode==='free'?'race':'count';zamanSifirla();w.hava.ayarla(opt.hava,true);S.raceT=0;S.cn=null;S.t=0;S.cy=undefined;D.paused=false;ui.pause(false);if(opt.mode==='free')net.play?ui.msg('Birlikte gezinti',net.host?say('Esc: yarış başlat','Yarış başlatmak için duraklat düğmesine dokun'):'Yarışı kurucu başlatır: '+net.hostName,4):ui.msg('Serbest gezinti',say('M: harita','Harita için sol üste dokun'),3)}
export function menu(){unlock();S.state='menu';if(net.play){net.send({t:'s',d:[Math.round(performance.now()),...netState().map(v=>Math.round(v*100)/100)]});net.play=false;opt.mode='net';ui.tags([])}S.pz=false;D.paused=false;D.rakip=null;snd.mute(true);ui.pause(false);setup(true);ui.show('menu');ui.net(net);cam.fov=42}
