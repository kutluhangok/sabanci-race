// Başlat, menüye dön
import {PHONE,APP,say} from '../device.js';
import {Music} from '../ses/music.js';
import {full} from '../touch.js';
import {kapat} from './bag.js';
import {menuEkran} from './anamenu.js';
import {oyunKayit} from './modkayit.js';
import {devamKoy,devamYaz} from './devam.js';
import {haftaKapat} from './hafta.js';
import {bildirimKapat,davetKapat} from './mesaj.js';
import {gorevGizle,gorevKapat} from '../gorev/oyunda.js';
import {netState} from './multi.js';
import {unlock,yayaBasla} from './onfoot.js';
import {cepKapat} from './phone.js';
import {rehber} from './rehber.js';
import {sohbetKapat} from './sohbet.js';
import {setup} from './setup.js';
import {zamanSifirla} from './zaman.js';
import {opt,net,ui,PL,store,snd,NAMES,D,w,saveOpt,S,cam} from './state.js';

export function roam(){opt.mode='free';begin()}

export async function start(){if(PHONE&&!APP)full();if(opt.mode==='net'){if(!net.on&&!await net.open(ui.name(),opt.car,PL(),store.get('tune_'+opt.car,''))){ui.net(net);return}for(let i=0;i<15&&opt.odaKayit&&!net.oda;i++)await new Promise(r=>setTimeout(r,100));net.play=true;opt.mode='free'}begin()}
/** d: kaldığın yer kaydı (devam.js); verilmezse seçilen başlangıç yerinden */
export function begin(d=null){oyunKayit();snd.start(NAMES.length).then(()=>{snd.mute(false);if(!D.music){D.music=new Music(snd.ctx,snd.muz,w.spots.sounds);return D.music.start()}}).catch(e=>console.warn('ses yok',e));saveOpt();S.pz=false;unlock();gorevGizle();ui.show('hud',opt.mode);const rb=D.rkey;setup(false);if(rb!==D.rkey||D.shadowsDirty){D.shadowsDirty=false;w.sky.bakeFar(w.forest)}S.map=false;ui.map(null);kapat();cepKapat();S.state=opt.mode==='free'?'race':'count';zamanSifirla();w.hava.ayarla(opt.hava,true);S.raceT=0;S.cn=null;S.t=0;S.cy=undefined;D.paused=false;ui.pause(false);if(D.mod==='mini')return;if(opt.mode==='free'&&!d)net.play?ui.msg('Birlikte gezinti',net.host?say('Esc: yarış başlat','Yarış başlatmak için duraklat düğmesine dokun'):'Yarışı kurucu başlatır: '+net.hostName,4):rehber.simdi({gez:true,yaya:!!opt.yaya})||ui.msg(D.mod==='hayat'?'Kampüs hayatı':'Serbest gezinti',opt.yaya?say('M: harita · T: arabanı getir','Harita için sol üste dokun, araban için Arabam düğmesine'):say('M: harita','Harita için sol üste dokun'),3);if(d)devamKoy(d);else if(opt.mode==='free'&&opt.yaya)yayaBasla()}
export function menu(){devamYaz();S.map=false;ui.map(null);sohbetKapat();unlock();S.state='menu';davetKapat();gorevKapat();haftaKapat();bildirimKapat();cepKapat();if(net.play){net.send({t:'s',d:[Math.round(performance.now()),...netState().map(v=>Math.round(v*100)/100)]});net.play=false;opt.mode='net';ui.tags([])}S.pz=false;D.paused=false;D.rakip=null;snd.mute(true);ui.pause(false);setup(true);ui.show('menu');menuEkran();cam.fov=42}
