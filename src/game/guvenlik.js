// Güvenliği oyuna bağlar: neyi gördüğü, kovalamacanın başlaması, ekrandaki şerit, yakalanınca telefona gelen tutanak. Kurallar src/tutanak.js, araç src/world/raid.js
import '../css/guvenlik.css';
import {bakiye,islem} from '../para.js';
import {yazi} from '../saat.js';
import {PHONE} from '../device.js';
import {motor} from '../gorev/calisan.js';
import {SUC,Sinir,cezaKes} from '../tutanak.js';
import {GATEP,PLACES} from '../world/landmarks.js';
import {titre} from './kol.js';
import {bildir} from './mesaj.js';
import {konu,postaEkle,postalar} from './posta.js';
import {saat} from './zaman.js';
import {D,PL,S,col,foot,opt,raid,ski,snd,store,ui,who} from './state.js';

const sinir=new Sinir(),GOZ=42,KULUBE=24;let suc=[],enHiz=0,vurT=0,el=null,yaz=null,son=null,sonT=0;
export const guvenlik={sinir,get suc(){return suc},get kovaliyor(){return raid.ph===20}};
const arabada=()=>!foot.on&&!S.pas&&!ski.on;
/** k: suç; peşindeyken yeni suç tutanağa eklenir */
export function kovala(k,kapidan=false){if(raid.ph===20){if(!suc.includes(k))suc.push(k);return}
  suc=[k];enHiz=k==='hiz'?sinir.enHiz:0;son=null;raid.me=who();raid.chase(!kapidan);snd.cal('dikkat');titre(.5,200)}
/** devriye aracı ya da kapıdaki kulübe görüyor mu */
function goruyor(p){if(raid.on&&raid.ph!==20){const d=Math.hypot(raid.p.x-p.x,raid.p.z-p.z);if(d<GOZ&&col.ray(raid.p.x,raid.p.z,p.x,p.z,p.y+.9)>=1)return'arac'}return Math.hypot(GATEP.x-p.x,-GATEP.y-p.z)<KULUBE?'kulube':null}
/** sim.js: oyuncunun aracı güvenlik aracına değdi; h: çarpma hızı. Bize o çarptıysa sayılmaz */
export function guvenlikCarp(h){const p=S.me.p,q=raid.p,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1,ben=(p.wvx*dx+p.wvz*dz)/d,o=-(q.wvx*dx+q.wvz*dz)/d;if(opt.mode!=='free'||S.state!=='race'||!arabada()||h<2||ben<2||ben<o||vurT>0)return;vurT=3;kovala('carpma')}
/** her karede; ev: raid.update'in bildirdiği olay */
export function guvenlikAdim(dt,ev){const p=S.me.p;vurT=Math.max(0,vurT-dt);
  if(ev==='yakaladi')tutanak();else if(ev==='kactin')kactin();
  if(raid.ph===20){if(arabada())enHiz=Math.max(enHiz,p.speed*3.6)}
  else{const mesgul=!!(motor.is||D.MG||D.S_ex||S.tune||S.wash)||!arabada(),kay=p.speed>7&&Math.abs(Math.atan2(p.vy,Math.abs(p.vx)))>.32,ilgi=p.speed>13||kay||p.kor>0,g=!mesgul&&ilgi?goruyor(p):null;
    const r=sinir.adim(dt,{gor:!!g,hiz:p.speed*3.6,drift:kay,korna:p.kor>.4});if(r==='uyari')snd.cal('uyari');else if(r)kovala(r,g==='kulube')}
  serit(dt)}
const kisa=()=>({kac:0,sure:0,tutanak:0,...store.get('guvenlik',{})});
function bitti(){sinir.sifir();sinir.sus=9;sonT=2.6}
function kactin(){const k=kisa(),t=Math.round(raid.kov.t),r=t>k.sure;store.set('guvenlik',{...k,kac:k.kac+1,sure:Math.max(k.sure,t)});son=['İzini kaybettirdin',`${t} sn kaçtın`+(r&&k.kac?', rekor':''),'iyi'];snd.cal('odul');bitti()}
function yer(){const p=who();return PLACES.filter(q=>!q[4]&&!q[5]).map(q=>[q[0],Math.hypot(p.x-q[1],-p.z-q[2])]).sort((a,b)=>a[1]-b[1])[0][0]}
function tutanak(){const k=kisa();if(raid.kov.t>25&&!suc.includes('kacmak'))suc.push('kacmak');const{L,top}=cezaKes(suc,enHiz),kesilen=store.serbest?0:Math.min(top,Math.max(0,bakiye(store))),n=SUC[suc[0]][2],o=saat(),t=new Date();
  if(kesilen)islem(store,'Tutanak cezası',-kesilen);const m={no:(postalar()[0]?.no||0)+1,L,top,kesilen,serbest:store.serbest?1:0,plaka:PL(),yer:yer(),hiz:suc.includes('hiz')?Math.round(enHiz):0,gun:t.toLocaleDateString('tr',{day:'numeric',month:'long'}),saat:o==null?t.toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'}):yazi(o),not:n[Math.floor(Math.random()*n.length)]};
  store.set('guvenlik',{...k,tutanak:k.tutanak+1});postaEkle(m);son=['Yakalandın','Tutanak telefonuna geldi','kotu'];snd.cal('hata');titre(.6,260);bitti();setTimeout(()=>{if(S.state!=='menu')bildir('Kampüs Güvenliği',konu(m),'Posta')},1400)}
/** üst ortadaki ince şerit: önce uyarı (sinir dolar), sonra kovalamaca (iz boşalır), en son sonuç */
function kur(){el=document.createElement('div');el.id='gvn';el.hidden=true;el.innerHTML='<i class="tp"></i><div><b></b><span></span></div><em></em><u><s></s></u>';ui.q('#hud').append(el);const b=el.querySelector('b'),a=el.querySelector('span'),m=el.querySelector('em'),c=el.querySelector('s');let e='';
  yaz=(sinif,x,y,z,k)=>{if(e!==sinif){e=sinif;el.className=sinif+(PHONE?' kisa':'')}for(const[q,t]of[[b,x],[a,y],[m,z]])if(q.textContent!==t)q.textContent=t;c.style.transform=`scaleX(${k.toFixed(3)})`}}
function serit(dt){if(sonT>0)sonT-=dt;const kov=raid.ph===20,uy=!kov&&sinir.v>.18&&sinir.uyardi,go=kov||uy||sonT>0&&son;if(!go){if(el&&!el.hidden)el.hidden=true;return}if(!el)kur();if(el.hidden)el.hidden=false;
  if(kov){const K=raid.kov,p=who(),d=Math.hypot(raid.p.x-p.x,raid.p.z-p.z);yaz('kov'+(K.tut>.25?' yak':''),'Güvenlik peşinde',K.tut>.25?'Yetişiyor, hızlan!':K.iz<.45?'İzini kaybediyor':SUC[suc[0]]?.[1]+', kaç!',Math.round(d)+' m',K.iz)}
  else if(sonT>0&&son)yaz(son[2],son[0],son[1],'',0);else{const n=sinir.neden();yaz('uy','Güvenlik sana bakıyor',n==='hiz'?`Yavaşla, sınır 50`:n==='drift'?'Drifti bırak':'Kornayı bırak',n==='hiz'?Math.round(S.me.p.speed*3.6)+' km/s':'',sinir.v)}}
/** oyun baştan kurulunca */
export function guvenlikSifir(){sinir.sifir();suc=[];son=null;sonT=0;if(el)el.hidden=true}
