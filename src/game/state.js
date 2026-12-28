// Paylaşılan her şey: ayarlar, sahne, yüklenen dünya, oyun durumu (S, D). Diğer dosyalardan hiçbirini almaz
import {Sound} from '../ses/audio.js';
import {Colliders,SPECS} from '../car/physics.js';
import {clamp} from '../core.js';
import {PHONE} from '../device.js';
import {Skids,LiveCube} from '../goruntu/fx.js';
import {Parcacik} from '../goruntu/parcacik.js';
import {Lecture} from '../oyun/lecture.js';
import {STATIONS} from '../ses/music.js';
import {Nav} from '../nav.js';
import {Net} from '../net.js';
import {Planes} from '../world/plane.js';
import {Post} from '../goruntu/post.js';
import {Raid} from '../world/raid.js';
import {Ski} from '../world/ski.js';
import {UI} from '../ui.js';
import {Walker} from '../karakter/walk.js';
import {ayarYukle} from '../ayar.js';
import {store} from '../kayit.js';
import {HAYAT} from '../kilit.js';
import {Skor} from '../skor.js';
import {Hava} from '../world/hava.js';
import {foodRoutes} from '../world/gidis.js';
import {loadWorld} from '../world/index.js';
import * as THREE from 'three';

export const Q=new URLSearchParams(location.search),DEV=Q.has('dev');
export {store};
ayarYukle(store);export const skor=new Skor(store);
export const opt=Object.assign({mode:'race',car:'sahmeran',sky:'day',diff:1,quality:1,haze:1,isik:1,akis:1,hava:2,trafik:1,hasar:1,stil:1,arac:0,cam:0,laps:3,eleme:0,route:0,yer:0,yaya:0,odaKayit:0},store.get('opt',{}));for(const k of['mode','car','sky'])if(Q.has(k))opt[k]=Q.get(k);if(Q.has('route'))opt.route=+Q.get('route');if(Q.has('laps'))opt.laps=+Q.get('laps');if(Q.has('quality'))opt.quality=+Q.get('quality');if(/^#[A-Za-z]{4,5}$/.test(location.hash))opt.mode='net';
// bozuk ya da eski bir kayıt oyunu açılmaz hâle getirmesin
if(!SPECS[opt.car])opt.car='sahmeran';if(!['day','sunset','night'].includes(opt.sky))opt.sky='day';if(!['race','time','free','net'].includes(opt.mode))opt.mode='race';if(![0,1,2].includes(opt.quality))opt.quality=1;
if(!HAYAT)opt.odaKayit=0; // odada Kampüs hayatı'nı seçmiş oyuncu kilit varken Sandbox'a döner
// oda yalnız davet bağlantısıyla ya da ?mode=net ile kendiliğinden açılır; geçen seferden kalan oda ayarı dört modla başlar
if(opt.mode==='net'&&Q.get('mode')!=='net'&&!/^#[A-Za-z]{4,5}$/.test(location.hash))opt.mode='free';
// ar: park etmiş araç tam / sade / en sade gövde sınırları (m), ki: insan ayrıntısı, li: küçük nesnelerin görünme mesafesi, sb: sabit gölgeler yalnız hazır haritadan
export const QUAL=[{ar:[36,60,260],ki:.65,li:1.1,sb:1,px:.85,mp:.7,grass:.3,sm:1024,far:40,q:.7,cube:0,ms:2},{ar:[40,85,420],ki:.9,li:2,sb:0,px:1.1,mp:1.25,grass:.7,sm:1536,far:60,q:.8,cube:3,ms:2},{ar:[60,150,520],ki:1.25,li:3.5,sb:0,px:1.6,mp:2.1,grass:1,sm:2048,far:120,q:1.1,cube:1,ms:4}];
// telefon: gölge yalnız araç ve insanlar için, yansıma küpü yok, mx en çok kaç piksel çizileceği
if(PHONE)QUAL.splice(0,3,{ar:[22,60,240],ki:1,li:0.75,sb:1,px:1.15,grass:.09,sm:512,far:24,q:.34,cube:0,ms:2,mx:5e5},{ar:[22,60,240],ki:1,li:1,sb:1,px:1.5,grass:.17,sm:1024,far:34,q:.42,cube:0,ms:2,mx:8e5},{ar:[22,60,240],ki:1,li:1.25,sb:1,px:2,grass:.30,sm:1024,far:46,q:.6,cube:0,ms:4,mx:13e5});
/** birden çok dosyanın değiştirdiği durum: import edilen değişkene atama yapılamadığı için tek nesnede durur */
export const D={scale:1,tier:0,RW:1,RH:1,last:performance.now(),acc:0,time:0,shake:0,fovS:62,orbit:0,frameAvg:16,lowered:0,ghostRec:[],hafta:null,/* davet bağlantısıyla geldi: kurucunun yanında başlar */davet:/^#[A-Za-z]{4,5}$/.test(location.hash)?1:0,mod:'',yerEski:null,/* Sandbox açıkken öbür modların havası (modkayit.js havaMod) */havaEski:null,paused:false,/* hata bildirilirken döngü durur (src/hata) */dur:false,music:null,T:undefined,line:undefined,rcol:new Colliders(),rkey:'',shadowsDirty:false,S_ex:null,MG:0,freeing:0,hidden:0,station:clamp(store.get('radio',0)|0,-1,STATIONS.length-1)};
export const canvas=document.getElementById('c'),ui=new UI(opt,store);
export const ren=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.info.autoReset=false;ren.setPixelRatio(1);
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.14,9000),post=new Post(ren);scene.add(cam);

/** yükleme çubuğu; aşama süreleri performans testi için işaretlenir (src/goruntu/perf.js) */
export const loading=(a,b)=>{performance.mark('acilis:'+b);window.HATA?.ilerledi();ui.load(a,b)};
export const w=await loadWorld(ren,scene,opt.sky,loading),G=w.ground,M=w.map,col=w.col;
loading(.85,'Işık hesaplanıyor');await new Promise(r=>setTimeout(r));
w.forest.bakeImpostors(ren);export const skids=new Skids(scene),smoke=new Parcacik(scene),cube=new LiveCube(ren),snd=new Sound(),nav=new Nav(M,G.far,G.south),foot=new Walker(w),raid=new Raid(scene,w,nav),net=new Net(),ski=new Ski(w,scene),planes=new Planes(scene),lec=new Lecture(w,ui,snd);net.play=false;Object.assign(w.spots.E,{foot,snd});w.hava=new Hava(scene,w.sky);M.routes.push(...foodRoutes(M,G,nav,w.yemek));opt.route=clamp(opt.route|0,0,M.routes.length-1);
/** park etmiş araçların itilebilir hâli */
export const park=scene.userData.parked.park;
/** yıkılan direk, levha, bariyer ve eşyalar (car/yikim.js) */
export const yikim=scene.userData.yikim;
export const PL=()=>store.get('plate','34 SU 1999');export const isFree=()=>opt.mode==='free'||opt.mode==='net',saveOpt=()=>{if(D.havaEski)store.set('hava',opt.hava);store.set('opt',net.play?{...opt,mode:'net'}:D.hafta?{...opt,...D.hafta.eski}:{...opt,...D.yerEski,...D.havaEski})};
export const lamp=new THREE.SpotLight(0xfff0d8,0,85,.52,.6,1.35);scene.add(lamp,lamp.target);
export const LIV=[0x0f5e3a,0xe9e9e6,0x3d1f66],NAMES=['Alper','Mete','Onat'];
export const S={state:'menu',cars:[],t:0},camP=new THREE.Vector3(),camD=new THREE.Vector3(1,0,0);
export const keys={};
/** oyuncunun bulunduğu yer: araç ya da yaya */
export const who=()=>S.pas?S.pas.p:foot.on?{x:foot.x,z:foot.z,y:foot.y,psi:foot.a,speed:foot.speed,wvx:foot.vx,wvz:foot.vz,walk:1}:S.me.p;
/** adı değişen ya da kalkan yerler: eski kayıttaki keşifler yeni adıyla sayılır */
const YENIAD={'Sabancı Odeon':'Amfi Tiyatro',Konteyner:'Containerlar','AmfiBank (AB)':null};
const yerOku=()=>store.get('seen',[]).map(n=>n in YENIAD?YENIAD[n]:n).filter(Boolean);
export const seen=new Set(yerOku());
export const bulgu=new Set(store.get('bulgu',[]));
// mod değişince keşifler yeniden okunur, eldeki yiyecek öteki moda geçmez
store.modda(()=>{for(const[s,L]of[[seen,yerOku()],[bulgu,store.get('bulgu',[])]]){s.clear();for(const q of L)s.add(q)}foot.item=null});
// bu oyuncunun kurduğu odanın kalıcı kimliği: oda kodu her seferinde değişir, odadaki Kampüs hayatı kaydı bununla bulunur
net.odaBen=store.get('odaKim','');if(!/^[0-9a-z]{12}$/.test(net.odaBen)){net.odaBen=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');store.set('odaKim',net.odaBen)}
export const E=new THREE.Euler(0,0,0,'YZX');
export const kc={};

export const wOut={x:0,z:0};
