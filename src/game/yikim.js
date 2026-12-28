// Yıkılan eşyaların oyundaki karşılığı: ses, kıvılcım, toz, sarsıntı, sönen lamba, birlikte oyun ve yerine dönüş (hesap: car/yikim.js)
import {clamp} from '../core.js';
import {PHONE} from '../device.js';
import {Tane} from '../stil/stil-efekt.js';
import {titre} from './kol.js';
import {tozKaldir} from './parcaciklar.js';
import {stilCarp} from './stil.js';
import {D,S,cam,foot,net,ren,scene,snd,w,yikim} from './state.js';
const SES={lamba:'direkKoptu',kure:'direkKoptu',kamera:'direkKoptu',bank:'esyaVurdu',bariyer:'esyaVurdu',cit:'telCit'},DUSUS={bank:'esyaVurdu',bariyer:'esyaVurdu',cit:'telCit'},SARI={r:1,g:.62,b:.22},kiv=new Tane(scene,PHONE?60:140),R=()=>Math.random()-.5;
const kivilcim=(x,y,z,vx,vz,n)=>{for(let i=0;i<n;i++)kiv.at(x+R()*.3,y+R()*.25,z+R()*.3,vx*(.3+Math.random()*.5)+R()*5,.6+Math.random()*3.4,vz*(.3+Math.random()*.5)+R()*5,SARI,.55+Math.random()*.4,-9)};
yikim.olay=(ad,o,{car,v,dv=0,x=o.x,z=o.z})=>{const uz=Math.hypot(x-cam.position.x,z-cam.position.z);if(uz>110)return;const me=!!car&&car===S.me.p&&!foot.on,g=me?1:.7/(1+uz/14),T=o.f?.T,vx=o.vx||0,vz=o.vz||0;
  if(ad==='dustu'){if(v<1.5)return;snd.cal(DUSUS[o.tur]||'sacDustu',{siddet:g*clamp(v/9,.12,1),perde:.92+Math.random()*.16});if(v>3.5&&uz<70){const y=o.y+.1;if(T?.metal&&G2(x,z))kivilcim(x,y,z,vx*.3,vz*.3,4);tozKaldir(x,y,z,vx*.2,vz*.2,.14)}return}
  if(ad==='egildi'){snd.cal('direkEgildi',{siddet:g*clamp(v/11,.3,1)});if(me)kivilcim(car.x+(o.x-car.x)*.8,o.y+.5,car.z+(o.z-car.z)*.8,0,0,6);return}
  snd.cal(SES[o.tur]||'levhaKoptu',{siddet:g*clamp(.35+v/26,0,1),perde:.94+Math.random()*.12});if(me&&dv>.8)snd.hit(clamp(dv/7,.15,1),1);
  if(uz<80){if(o.tur!=='cit'&&T?.metal)kivilcim(x,o.y+.45,z,vx,vz,Math.min(26,5+dv*4|0));for(let i=0;i<3;i++)tozKaldir(o.x+R(),o.y+.1,o.z+R(),vx*.3,vz*.3,.2)}
  if(me){stilCarp(dv*1.5);D.shake=Math.min(1,D.shake+clamp(.06+dv*.09,0,.6));titre(clamp(.15+dv*.13,0,1),90+Math.min(200,dv*40))}};
const G2=(x,z)=>w.ground.surface(x,z,0,GO).m<2,GO={}; // kıvılcım yalnız sert zeminde
yikim.isik=(o,k)=>scene.userData.lamba.yak(o.no,k,ren);
/** birlikte oyun: benim ekranımda yıkılanlar kare sonunda tek iletide gider */
const bekle=new Set();yikim.yay=o=>{if(net.play)bekle.add(o)};
export const yikYolla=L=>{L=L.filter(o=>o.f||o.e);for(let i=0;i<L.length;i+=40)net.send({t:'yik',L:L.slice(i,i+40).map(yikim.satir)})};
export function yikAg(){if(!bekle.size)return;if(net.play)yikYolla([...bekle]);bekle.clear()}
const gorunur=(x,z)=>{const e=cam.matrixWorld.elements,dx=x-cam.position.x,dz=z-cam.position.z,d=Math.hypot(dx,dz);return d<12||d<260&&-(dx*e[8]+dz*e[10])/(d*Math.hypot(e[8],e[10])||1)>.35};
const yakin=(x,z)=>{if((x-cam.position.x)**2+(z-cam.position.z)**2<300)return true;for(const c of S.pcars||[])if((c.x-x)**2+(c.z-z)**2<625)return true;return false};
export function yikKare(dt){kiv.adim(dt,D.RH*1.25,w.sky.K.far>0?1:0);if(yikim.A.length)yikim.kare(dt,{cars:S.pcars,gorunur,yakin})}
