// Kampüste bulunan bisiklet ve kaykaylar: durakları, binip inme, çizim. Sürüş karakter/binek.js, duruş karakter/binek-durus.js.
// Para istemez. Bırakılan yerde durur; sahipsiz kalıp oyuncudan uzaklaşınca durağına döner. Her araca tek kişi biner:
// arkadaş binince en yakın araç onun olur (sahip), inince bıraktığı yerde yeniden açılır. Ağ iletisi yoktur, gelen duruştan anlaşılır.
import {A} from '../world/durus.js';
import {say} from '../device.js';
import {TUR,kadans,sahipSec} from '../karakter/binek.js';
import {yatma} from '../karakter/binek-durus.js';
import {YASLAN,bisiklet,kaykay} from '../world/binek-model.js';
import {D,G,S,foot,net,opt,post,scene,ski,snd,ui,w,wOut} from './state.js';

/** duraklar: x doğu, y kuzey, a sahnedeki açı. Bisiklet noktanın kendisinde, kaykay 1,1 m yanında */
export const DURAK=[
 [-373.6,-220.8,2.09], // Ana kapı
 [125,126.8,5.5], // B2 Yurdu
 [75.2,40.1,3.67], // Üniversite Merkezi
 [-78.9,-145.8,.79], // Bilgi Merkezi
 [-261.4,319,.52], // Göl
 [58.6,-59.8,1.57], // FENS
 [297.2,109,3.93], // Yurtlar
 [-174.7,90.1,0], // Göbek
 [250,27,0], // Çeşmeli meydan
 [-276.1,242.1,0]]; // Spor Merkezi
const RENK=[0xb3202a,0x1d4f9c,0x2e7d4f,0xd9a21b,0x22252a,0x7a3fa0,0xd4622a,0x1f8a8a];
const yap=(tur,renk)=>{const m=(tur==='bisiklet'?bisiklet:kaykay)(renk);m.g.visible=false;m.g.rotation.order='YZX';scene.add(m.g);return m};
export const BINEK=DURAK.flatMap(([x,y,a],i)=>['bisiklet','kaykay'].map((tur,k)=>{const e={x:x-Math.sin(a)*k*1.1,z:-y+Math.cos(a)*k*1.1,a};return{tur,renk:RENK[(i+k*3)%RENK.length],ev:e,...e,y:null,v:0,don:0,bos:0}}));
const UZAK=110,GERI=70,SURE=60; // çizim uzaklığı; durağa dönmesi için uzaklık (m) ve sahipsiz süre (sn)
const kota=b=>{const c=Math.cos(b.a),s=Math.sin(b.a),h=(x,z)=>G.surface(x,z,-1,wOut).y;b.y=h(b.x,b.z);b.eg=Math.atan((h(b.x+c*.5,b.z+s*.5)-h(b.x-c*.5,b.z-s*.5)));return b.y};
for(const b of BINEK)w.spots.acts.add(Object.defineProperties({r:1.9,binek:b,t:TUR[b.tur].e+' bin',ok:()=>!b.sahip&&foot.on&&!foot.bk&&!foot.air&&!S.pas&&!ski.on&&b.y!==null,fn:()=>bin(b)},{x:{get:()=>b.x},y:{get:()=>-b.z},h:{get:()=>b.y??0}}));

export function bin(b){b.bx=b.x;b.bz=b.z;b.bt=D.time;foot.bin(b);post.first=true;snd.foot(0,.8);ui.msg(TUR[b.tur].ad,b.tur==='bisiklet'?say('W: pedal · A D: dön · S: fren · Shift: hızlan · F: in','Çubuğu ileri it: pedal. Yana: dön. Geri: fren'):say('W: it · A D: dön · S: fren · Shift: hızlan · F: in','Çubuğu ileri it: hızlan. Yana: dön. Geri: fren'),3.4)}
/** in; hızlıyken olmaz. zorla: başka bir iş (ışınlanma, oyun) oyuncuyu alıyor */
export function in_(zorla){const b=foot.bk;if(!b)return false;if(!zorla&&b.v>TUR[b.tur].inis){ui.msg('Önce yavaşla','',1.4);return false}foot.inBin();kota(b);b.bos=0;snd.foot(0,.7);return true}
let uy=-9;foot.engel=n=>{if(n==='oda'&&D.time-uy>4){uy=D.time;ui.msg('İçeri '+(foot.bk?.tur==='kaykay'?'kaykayla':'bisikletle')+' girilmez',say('F: in','İn düğmesine dokun'),2)}};
/** durak yerleri ilk hâline (yeni oyun, mod değişimi) */
export function binekSifir(){if(foot.bk)foot.inBin();for(const b of BINEK)Object.assign(b,b.ev,{v:0,don:0,bos:0,y:null,sahip:null});for(const e of S.cars)if(e.net)e.net.bt=undefined}
const birak=b=>{b.sahip=null;b.v=b.bos=0;kota(b)},araci=q=>BINEK.find(b=>b.sahip===q);
/** arkadaş bindi. Aynı aracı ikiniz birden aldıysanız odada önce gelenin olur. İlk görüşte zaten biniyorsa nereden aldığı bilinmez, en yakın araç sayılır */
function aldi(q,tur,x,z){const ilk=q.bt===undefined,b=sahipSec(BINEK,tur,x,z,ilk?1e9:8,b=>b!==foot.bk?b:!ilk&&D.time-b.bt<1.5?{x:b.bx,z:b.bz}:null);if(!b)return;if(b===foot.bk){if(q.i>net.slot)return;in_(true);ui.msg((tur==='kaykay'?'Kaykayı ':'Bisikleti ')+q.n+' aldı','',2)}b.sahip=q}

const M=new Map(); // sahibi (binek ya da oyuncu) -> örgü
const orgu=(k,tur,renk)=>{let m=M.get(k);if(!m||m.tur!==tur||m.renk!==renk){if(m)scene.remove(m.g);M.set(k,m={...yap(tur,renk),tur,renk})}return m};
const BOY=.915; // yatma ekseninin yüksekliği: kişi de kalçasından yatar
function koy(m,x,y,z,a,egim,yat,o){const g=m.g,s=Math.sin(yat);g.visible=true;g.rotation.set(yat,-a,egim);const c=Math.cos(a),q=Math.sin(a);g.position.set(x+q*s*BOY,y+BOY*(1-Math.cos(yat)),z-c*s*BOY);m.kur(o)}
let it=0;
export function binekKare(dt){const gez=opt.mode==='free'&&S.state!=='menu',cx=foot.on?foot.x:S.me?.p.x??0,cz=foot.on?foot.z:S.me?.p.z??0;
  if(foot.bk&&(!foot.on||foot.ride||S.pas||!gez||D.MG||D.S_ex))in_(true);
  const AR=[];for(const e of S.cars){const q=e.net;if(!q)continue;const p=e.kisi,tur=!gez||!p||p.hide?null:p.an===A.BISIKLET?'bisiklet':p.an===A.KAYKAY||p.an===A.ITIS?'kaykay':null;let b=araci(q);if(b&&b.tur!==tur){birak(b);b=null}if(p){if(tur&&q.bt!==tur){aldi(q,tur,p.x,p.z);b=araci(q)}q.bt=tur;if(b)Object.assign(b,{x:p.x,z:p.z,a:-p.a});if(!p.hide)AR.push(p)}}
  for(const b of BINEK)if(b.sahip&&!S.cars.some(e=>e.net===b.sahip))birak(b);
  for(const b of BINEK){const m=M.get(b);if(!gez||b.sahip){if(m)m.g.visible=false;continue}const d=Math.hypot(b.x-cx,b.z-cz);
    if(foot.bk===b){const p=foot.p,o=orgu(b,b.tur,b.renk);if(foot.first){o.g.visible=b.tur==='bisiklet'}const e=egimi(foot.x,foot.z,b.a);b.eg=(b.eg||0)+(e-(b.eg||0))*Math.min(1,dt*9);koy(o,foot.x,foot.y,foot.z,b.a,foot.air?0:b.eg,b.tur==='bisiklet'?yatma(p):yatma(p)*.5,{don:b.don,pedal:(p.S?.ph||0)*Math.PI*2,dir:(b.r||0)*.28/(1+b.v*.35)});
      if(b.it){const t=p.S?.kt||0;if(p.an===A.ITIS&&(t/.95|0)!==it){it=t/.95|0;snd.foot(foot.m,.5)}}continue}
    if(d>UZAK){if(m)m.g.visible=false;if(b.y===null)continue}else{if(b.y===null)kota(b);koy(orgu(b,b.tur,b.renk),b.x,b.y,b.z,b.a,b.eg||0,0,{don:b.don});const o=M.get(b);o.g.rotation.x=YASLAN[b.tur]}
    if(b.x!==b.ev.x||b.z!==b.ev.z){b.bos+=dt;if(b.bos>SURE&&d>GERI&&!AR.some(p=>Math.hypot(b.x-p.x,b.z-p.z)<GERI))Object.assign(b,b.ev,{don:0,bos:0,y:null})}}
  // odadaki arkadaşlar
  for(const e of S.cars){const q=e.net;if(!q)continue;const p=e.kisi,tur=p?q.bt:null,m=M.get(q);if(!tur){if(m)m.g.visible=false;continue}
    const X=Math.hypot(p.x-cx,p.z-cz);if(X>UZAK*1.4){if(m)m.g.visible=false;continue}const o=orgu(q,tur,araci(q)?.renk??RENK[q.i%RENK.length]),a=-p.a;q.don=(q.don||0)+(p.S?.v||0)*dt/.33;koy(o,p.x,p.y-TUR[tur].y,p.z,a,egimi(p.x,p.z,a),yatma(p)*(tur==='kaykay'?.5:1),{don:q.don,pedal:(p.S?.ph||0)*Math.PI*2})}
  for(const[k,m]of M)if(k.ev===undefined&&!S.cars.some(e=>e.net===k)){scene.remove(m.g);M.delete(k)}}
const egimi=(x,z,a)=>{const c=Math.cos(a)*.5,s=Math.sin(a)*.5;return Math.atan(G.surface(x+c,z+s,-1,wOut).y-G.surface(x-c,z-s,-1,wOut).y)};
/** arkadaşın pedalı: hızlanırken ya da sabit giderken döner */
export function pedalla(a,dt,v){if(a.an!==A.BISIKLET){a.adim=undefined;return}a.adim=(a.adim||0)+(v>=(a.ov||0)-dt*1.5?kadans(v)*dt:0);a.ov=v}
