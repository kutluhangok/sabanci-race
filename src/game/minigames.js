// Sınav, ders çalışma ve mini oyunlar
import {U} from '../core.js';
import {Exam} from '../oyun/exam.js';
import {BPM} from '../ses/music.js';
import {Balik} from '../oyun/balik.js';
import {Basket} from '../oyun/basket.js';
import {Dans} from '../oyun/dans.js';
import {Kim,Es,OY} from '../oyun/es.js';
import {Drip} from '../oyun/drip.js';
import {Ip} from '../oyun/ip.js';
import {ALET,Gym} from '../oyun/gym.js';
import {Kafa} from '../oyun/kafa.js';
import {Kahve} from '../oyun/kahve.js';
import {Kayit} from '../oyun/kayit.js';
import {Kaynak} from '../oyun/kaynak.js';
import {kaynaklar} from '../oyun/kaynak-mekan.js';
import {kulupMekan} from '../oyun/kulup-mekan.js';
import {Kutu} from '../oyun/kutu.js';
import {Manti} from '../oyun/manti.js';
import {mekanlar} from '../oyun/mekan.js';
import {DERS,Oyun,transkript} from '../oyun/oyun.js';
import {Panel} from '../oyun/panel.js';
import {Penalti} from '../oyun/penalti.js';
import {Proje} from '../oyun/proje.js';
import '../oyun/skor-yaris.css';import {Lobi,SKOR,Yaris} from '../oyun/skor-yaris.js';
import {Tavla} from '../oyun/tavla.js';
import {Tepsi} from '../oyun/tepsi.js';
import {Toren} from '../oyun/toren.js';
import {Yer} from '../oyun/yer.js';
import {PLACES} from '../world/landmarks.js';
import {A as AN} from '../world/people.js';
import {tunel} from '../world/tunel.js';
import {zipline} from '../world/zipline.js';
import {motor} from '../gorev/calisan.js';
import {gorevOyun} from '../gorev/oyunda.js';
import {dersPara} from './galeri.js';
import {tc,pause} from './input.js';
import {titre} from './kol.js';
import {unlock,lock,getOut} from './onfoot.js';
import {gpsTo} from './roam.js';
import {in_} from './binek.js';
import {ui,snd,D,foot,store,lec,kc,S,seen,scene,w,opt,post,net,keys,ski,M} from './state.js';
import * as THREE from 'three';

/** E: yakındaki şeyi kullan */
export const exam=new Exam(ui,snd,(r,done)=>{if(!done){D.S_ex=0;foot.pl=null;ui.msg('Sınavdan çıktın','Bu sayılmaz',1.8);return}const q=store.get('sinav',{n:0,g:0});q.n++;if(r.ok)q.g++;store.set('sinav',q);oyun.note('sinav',r.s)});
export function examStart(){if(D.S_ex||lobiAc('sinav'))return;lec.stop();study(null);for(const k in kc)kc[k]=0;D.S_ex=1;unlock();D.music?.hush(true);exam.start()}
export function examEnd(){D.S_ex=0;exam.stop();foot.pl=null;D.music?.hush(false);yaris.kapandi();if(foot.on&&S.state==='race'&&!D.paused)lock()}
// --- mini oyunlar
export const oyun=new Oyun({ui,snd,store,tohum:k=>yaris.tohum(k),odul:(id,s,g)=>{yaris.bitti(id,s);gorevOyun(id,s);return dersPara(id,DERS.find(d=>d[0]===id)?.[2]||'Ders',s,g)},titre,gor:n=>seen.has(n),foot,scene,crowd:w.crowd,sinif:w.spots.E.sinif,mz:()=>{if(opt.mode==='free')gpsTo(PLACES.findIndex(p=>p[0]==='Amfi Tiyatro'))},unlock:()=>unlock(),cut:()=>{post.first=true;w.forest.last=null},beat:()=>U.uBeat.value,bps:()=>(D.music?.cur?.d.tr?.bpm||BPM)/60,after:()=>{D.MG=0;yaris.kapandi();if(foot.on&&S.state==='race'&&!D.paused)lock()}});
for(const[k,C]of Object.entries({kayit:Kayit,kafa:Kafa,kahve:Kahve,dans:Dans,penalti:Penalti,balik:Balik,tepsi:Tepsi,kutu:Kutu,yer:Yer,proje:Proje,toren:Toren,kim:Kim,lobi:Lobi,tavla:Tavla,basket:Basket,gym:Gym,kaynak:Kaynak,panel:Panel,drip:Drip,manti:Manti,ip:Ip}))oyun.add(k,C);
export function mini(id,arg){if(oyun.on&&(oyun.id==='kim'||oyun.id==='lobi'))oyun.close(true);if(oyun.on||D.S_ex||S.state!=='race'||D.paused||S.pz||S.map||id!=='lobi'&&lobiAc(id,arg))return;const es2=!arg?.ag&&!arg?.bot&&OY.includes(id)&&net.play&&net.peers.size;lec.stop();study(null);for(const k in kc)kc[k]=0;for(const k in keys)keys[k]=0;tc?.release();D.MG=1;foot.vx=foot.vz=0;if(es2)es.sor(id,arg);else oyun.open(id,arg)}
// --- odadakilerle aynı oyun (skor-yaris.js): sekiz oyunda skor yarışı, Yer kapma'da ortak salon
const yerler=id=>w.spots.acts.L.filter(a=>a.mg===id);let gec=null;
/** oyunu haritadaki yerinden başlat, lobiye uğramadan; oyuncu E'ye basmış gibi olur */
const basla=(id,yer)=>{const a=yerler(id)[yer]||yerler(id)[0];if(!a)return false;in_(true);if(!foot.on)getOut();if(!foot.on)return false;/* çağrılan oyuncu, arkadaşının yanına, oyunun yerine gelir */if(Math.hypot(foot.x-a.x,foot.z+a.y)>12){Object.assign(foot,{x:a.x,z:-a.y,y:a.h??w.ground.surface(a.x,-a.y,0,{}).y,vx:0,vz:0,vy:0,air:0,cy:undefined});foot.put();oyun.cut()}gec=id;try{a.fn({foot,ui,snd,S,store,music:D.music,lec,study,exam:examStart,oyun:mini})}finally{gec=null}return oyun.on||!!D.S_ex};
/** odadayken yarışılabilen oyun önce lobiyi açar */
function lobiAc(id,arg){if(gec===id||!SKOR.includes(id)||!yaris.odada||S.state!=='race'||D.paused)return false;if(oyun.on)return true;const L=yerler(id),yer=Math.max(0,arg?.ilk?ALET.indexOf(arg.ilk):typeof arg==='string'?L.findIndex(a=>(arg==='studyo')===a.t.startsWith('aynanın')):0);yaris.ac(id,yer);return true}
export const yaris=new Yaris({net,ui,cal:s=>snd.cal(s),baslat:basla,uygun:()=>es.uygun()||S.state==='race'&&opt.mode==='free'&&!D.paused&&!S.pz&&!S.map&&!motor.is&&(oyun.on?!!oyun.res&&!oyun.arg?.ag:!!D.S_ex&&!!exam.fin),kapat:()=>{if(D.S_ex)examEnd();oyun.close(true)},lobi:L=>{mini('lobi',{yaris,L,tek:()=>{const{id,yer}=L;yaris.L=null;oyun.close(true);basla(id,yer)}});if(!(oyun.on&&oyun.id==='lobi'))yaris.birak()},in:()=>{if(!foot.on)getOut();if(!foot.on)ui.msg('Önce arabayı durdur','',2);return foot.on},lobiKapa:()=>{if(oyun.on&&oyun.id==='lobi')oyun.close(true)},sor:(i,yazi,kabul,ret)=>{if(es.gel)return false;es.goster({i,kabul,ret},yazi);return true},sorKapa:i=>{if(es.gel?.i===i&&es.gel.kabul)es.kapat()},ayrildi:i=>{if(oyun.on&&!oyun.res)oyun.g?.ayril?.(i)}});
exam.tohum=k=>yaris.tohum(k);oyun.yaris=yaris;
export const es=new Es({net,oyun,mini,yaris,veri:(id,i)=>id==='penalti'?w.kale(i):id==='basket'?w.rooms.rooms.find(r=>r.id==='sport').basket:{},uygun:()=>S.state==='race'&&opt.mode==='free'&&!oyun.on&&!D.S_ex&&!motor.is&&!S.pz&&!S.map&&!S.pas&&!S.tune&&!ski.on,in:()=>{if(!foot.on)getOut();return foot.on}});net.cb.mg=m=>es.al(m);oyun.yine=(id,arg)=>{const p=net.peers.get(arg.ag.i);D.MG=0;mini(id,{...arg,ag:null,bot:0});if(p&&oyun.id==='kim')oyun.g.cagir(p)};
export function karne(v=true){const r=ui.q('#mg');if(!v){r.hidden=true;r.replaceChildren();return}transkript(r,oyun.karne,{seen,kapat:()=>karne(false),git:S.state==='race'&&opt.mode==='free'?n=>{karne(false);pause(false);gpsTo(PLACES.findIndex(p=>p[0]===n))}:null})}
mekanlar(w,M,{mezun:()=>oyun.karne.mezun,iz:k=>store.set(k,1),oyun:mini,gorev:id=>motor.isBasla(id),mesgul:()=>!!motor.is||oyun.on,hiz:()=>S.me.p.speed});
w.spots.E.haber=(a,b)=>ui.msg(a,b,2.6);
kulupMekan(w,{oyun:mini,mesgul:()=>!!motor.is||oyun.on,kombin:t=>{store.set('karakter',t);net.g=t;net.hi(ui.name())}});
tunel(w,{scene,foot,snd,ui,kes:()=>{post.first=true}});
zipline(w,{scene,foot,snd,kes:()=>{post.first=true},de:(a,b)=>ui.msg(a,b,2.6)});
kaynaklar(w,{oyun:mini,mesgul:()=>!!motor.is||oyun.on,snd});
for(const[n,d]of[['keydown',true],['keyup',false]])addEventListener(n,e=>{if(!oyun.on||D.paused||S.pz)return;if(oyun.key(e,d)&&d){e.preventDefault();e.stopImmediatePropagation()}},true);
/** sınavdayken bütün tuşlar kağıda gider */
addEventListener('keydown',e=>{if(!D.S_ex||D.paused)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const k=/^[a-dA-D]$/.test(e.key)?e.key.toUpperCase():/^Key[A-D]$/.test(e.code)&&!/^[a-z]$/i.test(e.key)?e.code[3]:null;if(exam.fin){if(e.code==='KeyE'||e.code==='Enter')exam.start();else if(e.code==='Escape'||e.code==='KeyF')examEnd();return}if(e.code==='Escape'){examEnd();return}if(k)exam.key(k);else if(/^Key|^Digit/.test(e.code)&&exam.k?.trap)exam.key(k||'X')},true);

// --- Bilgi Merkezi'nde ders çalışma
const SUBJ=[['MATH 101','Limit sorularını'],['NS 101','Laboratuvar raporunu'],['CS 201','Bağlı listeleri'],['SPS 101','Okuma parçasını'],['PHYS 113','Hareket denklemlerini'],['IF 100','Python döngülerini'],['ECON 201','Arz talep grafiğini']],STEPS=['açtın.','ilk kez okudun, kahve iyi gelirdi.','yarıladın. Telefonu ters çevirmen iyi fikirdi.','çözmeye başladın.','bitirdin, bir sonrakine geçtin.','anlatacak kadar öğrendin.'];
let kit=null;
export function study(q,say){const s=S.study;if(!q){if(!s)return;S.study=null;if(kit)kit.visible=false;ui.say(null);if(foot.pl)foot.pl=null;const T=Math.round((store.get('calisma',0)+s.t));store.set('calisma',T);if(say||s.t>4)ui.msg('Çalışma bitti',T<60?`${T} saniye`:`Toplam ${Math.floor(T/60)} dk ${T%60} sn çalıştın`,2.4);return}
  lec.stop();if(!kit){kit=new THREE.Mesh(w.spots.kit,q.R.loose.me.ch.me.material);kit.castShadow=true;kit.userData.dyn=1;scene.add(kit)}const c=Math.cos(q.a),d=Math.sin(q.a);kit.position.set(q.x+c*.60,q.h+.765,-(q.y+d*.60));kit.rotation.y=q.a;kit.visible=true;foot.x=q.x;foot.z=-q.y;foot.yaw=-q.a;foot.pitch=.42;foot.play(AN.SIT,36000,-q.a);foot.y=q.h;foot.put();S.study={t:0,s:SUBJ[Math.random()*SUBJ.length|0],n:-1}}
export function studyStep(dt){const s=S.study;if(!s)return;if(!foot.on||foot.pl?.an!==AN.SIT){study(null);return}s.t+=dt;const n=Math.floor(s.t/11),sec=Math.floor(s.t);if(sec!==s.sec){s.sec=sec;ui.say(`${s.s[0]} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`,s.s[1]+' '+STEPS[n%STEPS.length])}if(n!==s.n){if(s.n>=0&&n%STEPS.length===0){s.s=SUBJ[Math.random()*SUBJ.length|0];snd.cal('gecis')}s.n=n}}
