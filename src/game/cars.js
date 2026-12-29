// Araçlar: oluşturma, dizilme, modeli fiziğe uydurma
import {icKur} from '../car/arac-ici.js';
import {hasarKur} from '../car/hasar.js';
import {buildCar,hasarCiz} from '../car/model.js';
import {Car,SPECS} from '../car/physics.js';
import {diskYenile} from '../car/teker.js';
import {temasHava} from '../car/temas.js';
import {decode,spec} from '../car/tune.js';
import {START} from '../world/track.js';
import {scene,store,G,QUAL,opt,D,E,S,park,cam} from './state.js';

const YER={};
export function drop(e){e.v.group.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type!=='BufferGeometry')o.geometry.dispose()});scene.remove(e.v.group)}
export const tuneOf=k=>decode(store.get('tune_'+k,''));
export function entry(key,color,plate,name,hero,tune=hero?tuneOf(key):null){const phys=new Car(tune?spec(SPECS[key],tune):SPECS[key],G),v=buildCar({kind:SPECS[key].kind||'coupe',color:SPECS[key].kind?SPECS[key].color:color,plateText:plate,hero,tune});if(hero)icKur(v,SPECS[key].kind||'coupe',SPECS[key]);v.u.uCubeOn.value=hero&&QUAL[opt.quality].cube?1:0;v.group.userData.dyn=1;v.group.traverse(o=>o.userData.dyn=1);scene.add(v.group);if(opt.hasar)hasarKur(phys);phys.oyuncu=hero?1:0;return{p:phys,v,name,key,hero,color,plate,laps:0,prog:0,lapT:0,times:[],done:false,cp:0}}
export function gridPos(e,i){const p=D.T.pos(START-6.6-i*8,i%2?1.7:-1.7);e.p.T=D.T;e.p.hint=-1;e.p.place(p.x,p.z,Math.atan2(p.tz,p.tx));e.s=START-6.6-i*8;e.prog=-6.6-i*8;e.laps=0;e.times=[];e.lapT=0;e.done=false;e.cp=0;e.wrong=0}
/** "Görsel hasar" ayarı değişti */
export function hasarAyar(){park.hasar=!!opt.hasar;for(const e of S.cars){if(opt.hasar)hasarKur(e.p,e.hero&&opt.mode==='free'?store.get('hasar_'+e.key,''):'');else{e.p.has=null;e.p.hasN++}sync(e,0)}if(!opt.hasar)for(const l of park.L)if(l.has){l.has=null;if(l.p)l.p.has=null;scene.userData.parked.tazele(l)}}
/** rakip araçlar: günlük bir araç seçilince güç/ağırlık oranı en yakın üç günlük araç */
export function rivals(k){const s=SPECS[k];if(!s.kind)return['poyraz','karaca','sahmeran'];const q=x=>Math.log(SPECS[x].hp/SPECS[x].m)+SPECS[x].mu*2,a=q(k);return Object.keys(SPECS).filter(x=>SPECS[x].kind&&x!==k).sort((x,y)=>Math.abs(q(x)-a)-Math.abs(q(y)-a)).slice(0,3)}
export function sync(e,ex){const p=e.p,g=e.v.group,x=p.x+p.wvx*ex,z=p.z+p.wvz*ex;g.position.set(x,p.y+p.vv*ex*(p.air?1:.9),z);E.set(-Math.atan(p.gr),-(p.psi+p.r*ex),Math.atan(p.gp),'YZX');g.quaternion.setFromEuler(E);temasHava(e.v.temas,p.air?Math.max(0,g.position.y-G.surface(x,z,-1,YER).y):0);e.v.chassis.rotation.set(-p.roll,0,-p.pitch);e.v.chassis.position.y=.01-Math.abs(p.roll)*.05-e.v.low;
  e.v.wheels.forEach((q,i)=>{q.st.rotation.y=i<2?-p.steer:0;q.sp.rotation.z=-(i<2?p.fspin:p.spin)*1;});diskYenile(e.v,p.vx,p.hb,cam.position.distanceToSquared(g.position)<3600);if(e.hero)e.v.u.uDirt.value=e.dirt||0;if(p.hasN!==e.v.hn){e.v.hn=p.hasN;hasarCiz(e.v,p.has)}e.v.u.uBrake.value=p.brk>.08||p.hb?1:0;e.v.u.uHead.value=opt.sky==='day'?.12:1}
