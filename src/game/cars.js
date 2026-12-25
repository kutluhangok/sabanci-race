// Araçlar: oluşturma, dizilme, modeli fiziğe uydurma
import {buildCar} from '../car/model.js';
import {Car,SPECS} from '../car/physics.js';
import {decode,spec} from '../tune.js';
import {START} from '../world/track.js';
import {scene,store,G,QUAL,opt,D,E} from './state.js';

export function drop(e){e.v.group.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type!=='BufferGeometry')o.geometry.dispose()});scene.remove(e.v.group)}
export const tuneOf=k=>decode(store.get('tune_'+k,''));
export function entry(key,color,plate,name,hero,tune=hero?tuneOf(key):null){const phys=new Car(tune?spec(SPECS[key],tune):SPECS[key],G),v=buildCar({kind:SPECS[key].kind||'coupe',color:SPECS[key].kind?SPECS[key].color:color,plateText:plate,hero,tune});v.u.uCubeOn.value=hero&&QUAL[opt.quality].cube?1:0;v.group.userData.dyn=1;v.group.traverse(o=>o.userData.dyn=1);scene.add(v.group);return{p:phys,v,name,key,hero,color,plate,laps:0,prog:0,lapT:0,times:[],done:false,cp:0}}
export function gridPos(e,i){const p=D.T.pos(START-6.6-i*8,i%2?1.7:-1.7);e.p.T=D.T;e.p.hint=-1;e.p.place(p.x,p.z,Math.atan2(p.tz,p.tx));e.s=START-6.6-i*8;e.prog=-6.6-i*8;e.laps=0;e.times=[];e.lapT=0;e.done=false;e.cp=0;e.wrong=0}
/** rakip araçlar: günlük bir araç seçilince güç/ağırlık oranı en yakın üç günlük araç */
export function rivals(k){const s=SPECS[k];if(!s.kind)return['poyraz','karaca','sahmeran'];const q=x=>Math.log(SPECS[x].hp/SPECS[x].m)+SPECS[x].mu*2,a=q(k);return Object.keys(SPECS).filter(x=>SPECS[x].kind&&x!==k).sort((x,y)=>Math.abs(q(x)-a)-Math.abs(q(y)-a)).slice(0,3)}
export function sync(e,ex){const p=e.p,g=e.v.group,x=p.x+p.wvx*ex,z=p.z+p.wvz*ex;g.position.set(x,p.y+p.vv*ex*(p.air?1:.9),z);E.set(-Math.atan(p.gr),-(p.psi+p.r*ex),Math.atan(p.gp),'YZX');g.quaternion.setFromEuler(E);e.v.chassis.rotation.set(-p.roll,0,-p.pitch);e.v.chassis.position.y=.01-Math.abs(p.roll)*.05-e.v.low;
  e.v.wheels.forEach((q,i)=>{q.st.rotation.y=i<2?-p.steer:0;q.sp.rotation.z=-(i<2?p.fspin:p.spin)*1;});if(e.hero)e.v.u.uDirt.value=e.dirt||0;e.v.u.uBrake.value=p.brk>.08||p.hb?1:0;e.v.u.uHead.value=opt.sky==='day'?.12:1}
